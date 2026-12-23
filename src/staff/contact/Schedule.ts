import { getTotalPurchase } from "./Shopping";
interface Row extends HTMLTableRowElement {
  getName: () => TimeName;
  getCell: (index: number) => Cell;
}
interface FooterRow extends HTMLTableRowElement {}
interface Cell extends HTMLTableCellElement {
  update: (time: string) => void;
  getTime: () => number;
}
type ScheduleState = {
  rows: Row[];
  index: number;
};
type RowState = {
  cells: Cell[];
};
type Day = (typeof daysOfWeek)[number];
type TimeName = (typeof timeName)[number];

export type Item = {
  OrderProduct: string;
  OrderProductID: string;
  OrderProductSKU: string;
  OrderFormat: string;
  OrderAttribute: string;
  OrderShipWeight: string;
  OrderQuantity: string;
  OrderPrice: string;
  OrderCost: string;
  OrderFeePacking: string;
};
type Order = {
  OrderItems: Item[];
};
declare const $: { param(data: object): string }; // jQuery is still loaded; used only to serialize POST bodies for PHP

export type Week = Partial<Record<`${Day}${TimeName}`, string>> & {
  Date: string;
  Staff: string;
  PaidTotal: string;
  Order: Order[];
  Wage?: string | number;
  HourTotal?: string;
  PaidDate?: string;
  payment: string;
};

const SAVE_URL = "../staff/staff-template.php?action=save";
const PAID_URL = "../staff/staff-template.php?action=saveDate";
const DEFAULT_TIME = "2:00";

async function post(url: string, data: object) {
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: $.param(data),
  });
  return res.json();
}
const daysOfWeek = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
] as const;
const timeName = ["Start", "Pause", "PauseEnd", "End"] as const;
const timeframe = {
  Start: {
    start: "9:00",
    end: "11:00",
  },
  Pause: {
    start: "11:00",
    end: "13:00",
  },
  PauseEnd: {
    start: "13:00",
    end: "15:00",
  },
  End: {
    start: "15:00",
    end: "17:00",
  },
};
export function Schedule(weeks: Week[]) {
  const state: ScheduleState = {
    rows: [],
    index: 0,
  };
  const week = () => weeks[state.index]!; // always read the current week through this
  const schedule = document.createElement("table") as HTMLTableElement & {
    refresh: () => void;
    getWeek: () => Week;
    update: (w: Week) => void;
  };
  schedule.className = "schedule";
  schedule.innerHTML = /* HTML */ `<thead>
      <tr>
        <th class="hours"></th>
        <th colspan="6">
          <a href="#" class="prev">&lt;&lt;&lt;</a>
          <span class="date"></span>
          <a href="#" class="next">&gt;&gt;&gt;</a>
        </th>
        <td>Shopping: <span class="shopping"></span></td>
      </tr>
      <tr>
        ${daysOfWeek
          .map((d) => `<th class="day" data-day="${d}">${d.slice(0, 3)}</th>`)
          .join("")}
        <th class="total"></th>
      </tr>
    </thead>
    <tbody></tbody>
    <tfoot></tfoot>`;
  const tbody = schedule.querySelector("tbody") as HTMLTableSectionElement;
  const tfoot = schedule.querySelector("tfoot") as HTMLTableSectionElement;
  const hoursEl = schedule.querySelector(".hours") as HTMLElement;
  const dateEl = schedule.querySelector(".date") as HTMLElement;
  const totalEl = schedule.querySelector(".total") as HTMLElement;
  const shoppingEl = schedule.querySelector(".shopping") as HTMLElement;

  timeName.forEach((name, i) => {
    state.rows[i] = Row(name, week());
    tbody.append(state.rows[i]!);
  });

  // ---------- render: push the current week into the existing cells ----------
  function render() {
    const w = week();
    const shopping = getTotalPurchase(w);
    state.rows.forEach((row) => {
      daysOfWeek.forEach((day, i) => {
        row.getCell(i).update(w[`${day}${row.getName()}`] ?? "");
      });
    });
    tfoot.replaceChildren(FooterRow(state.rows));
    dateEl.textContent = w.Date;
    hoursEl.textContent = `${w.HourTotal ?? 0}h`;
    const payment = Number(w.HourTotal) * Number(w.Wage);
    totalEl.textContent = `${(Math.round(payment * 100) / 100).toFixed(2)}$`;
    shoppingEl.textContent = `-${shopping}$`;
    totalEl.classList.toggle("paid", !!w.PaidDate);
  }

  // ---------- week navigation ----------
  function go(step: 1 | -1) {
    const next = state.index + step;
    if (next < 0 || next >= weeks.length) return;
    state.index = next;
    render();
  }

  // ---------- save ----------
  async function save(changes: Partial<Week>, day: Day, extra: object = {}) {
    const index = state.index; // the user may page away before the response arrives
    const res = await post(SAVE_URL, {
      ...weeks[index],
      ...changes,
      currentDay: day,
      ...extra,
    });
    if (!res.success) return;
    Object.assign(weeks[index]!, res.staff);
    if (index === state.index) render();
  }

  const setSlot = (day: Day, name: TimeName, time: string) =>
    save({ [`${day}${name}`]: time }, day);

  function setWholeDay(day: Day) {
    const i = daysOfWeek.indexOf(day);
    const seconds = state.rows.reduce(
      (t, row) => t + row.getCell(i).getTime(),
      0,
    );
    const prevPaid = (
      (seconds / 3600) *
      (parseFloat(String(week().Wage)) || 0)
    ).toFixed(2);

    openDayModal(week(), day, (times) => {
      const changes = Object.fromEntries(
        timeName.map((n, k) => [`${day}${n}`, times[k] ?? "00:00"]),
      );
      save(changes, day, { PrevPaidAmount: prevPaid });
    });
  }

  async function markPaid() {
    totalEl.classList.add("paid");
    const res = await post(PAID_URL, { staff: week() });
    if (!res.success) {
      totalEl.classList.remove("paid");
      alert(res.err);
    }
  }

  // ---------- one delegated listener for everything ----------
  schedule.addEventListener("click", (e) => {
    const target = e.target as HTMLElement;

    if (target.closest("a.prev")) {
      e.preventDefault();
      return go(1); // older week
    }
    if (target.closest("a.next")) {
      e.preventDefault();
      return go(-1); // newer week
    }

    const th = target.closest<HTMLElement>("th.day");
    if (th) return setWholeDay(th.dataset.day as Day);

    if (target.closest(".total")) return markPaid();

    const td = target.closest<Cell>("td.slot");
    if (!td) return;
    const day = td.dataset.day as Day;
    const name = td.dataset.time as TimeName;

    if (td.getTime() <= 0) {
      setSlot(day, name, DEFAULT_TIME);
    } else {
      openAdjust(td.getTime(), (time) => setSlot(day, name, time));
    }
  });

  schedule.refresh = render; // so other tabs can ask Schedule to redraw
  schedule.getWeek = week;
  schedule.update = (w: Week) => {
    const week = weeks.find((x) => x.Date === w.Date);
    if (week) Object.assign(week, w);
  };
  render();
  return schedule;
}
function Row(name: TimeName, currentWeek: Week) {
  const state: RowState = {
    cells: [],
  };
  const tr = document.createElement("tr") as Row;
  tr.getName = () => name;
  tr.getCell = (index: number) => {
    if (!state.cells[index]) {
      throw new Error(`cell ${index} not found in row ${name}`);
    }
    return state.cells[index];
  };
  daysOfWeek.forEach((name, i) => {
    state.cells[i] = Cell(tr, name, currentWeek);
    tr.append(state.cells[i]);
  });
  return tr;
}
function FooterRow(rows: Row[]) {
  let timeTotal = 0;
  const tr = document.createElement("tr") as FooterRow;
  daysOfWeek.forEach((name, i) => {
    const td = document.createElement("td");
    const colTimeTotal = rows.reduce((total, row) => {
      return total + row.getCell(i).getTime();
    }, 0);
    timeTotal += colTimeTotal;
    const timeString = timeToString(colTimeTotal);
    td.innerHTML = timeString;
    tr.append(td);
  });
  const td = document.createElement("td");
  td.className = "hour-total";
  td.innerHTML = `Total hour: ${timeToString(timeTotal)}`;
  tr.append(td);
  return tr;
}
function Cell(row: Row, name: Day, currentWeek: Week) {
  const state = {
    second: 0,
  };
  const td = document.createElement("td") as Cell;
  td.className = "slot";
  const timeName = row.getName();
  td.dataset.day = name;
  td.dataset.time = timeName;
  const key = `${name}${timeName}` as const;
  td.update = (time: string) => {
    td.className = "slot";
    td.innerHTML = "";
    state.second = 0;
    const timeStart = timeframe[timeName].start;
    const timeEnd = timeframe[timeName].end;
    let displayedStart = timeStart;
    let displayedEnd = timeEnd;
    if (time != "") {
      let second = getTime(time);
      if (second === false) return;
      state.second = second;
      if (second <= 0) {
        td.classList.add("off");
      } else {
        if (second == 7200) {
          td.classList.add("ok");
        } else {
          td.classList.add("modified");
          if (second < 7200) {
            let start = getTime(timeStart) as number;
            start += 7200 - second;
            displayedStart = timeToString(start);
          } else {
            let end = getTime(timeEnd) as number;
            end += second - 7200;
            displayedEnd = timeToString(end);
          }
        }
        td.innerHTML = `${displayedStart} - ${displayedEnd}`;
      }
    }
  };
  td.getTime = () => state.second;
  if (currentWeek[key]) {
    td.update(currentWeek[key]);
  }
  return td;
}
function getTime(time: string | undefined): false | number {
  const match = /^(\d{1,2}):(\d{2})$/.exec(time ?? "");
  if (!match) return false;
  const [, h, m] = match;
  return Number(h) * 3600 + Number(m) * 60;
}
function timeToString(time: number): string {
  if (time <= 0) return "";
  let hour = Math.floor(time / 3600);
  let min = Math.floor((time - hour * 3600) / 60);
  const m = (min < 10 ? "0" : "") + min;
  return `${hour}:${m}`;
}
function openAdjust(currentSeconds: number, onApply: (time: string) => void) {
  let minutes = 0;
  const dlg = document.createElement("dialog");
  dlg.className = "schedule-modal";
  dlg.innerHTML = /* HTML */ ` <button data-add="5">5 mins</button>
    <button data-add="10">10 mins</button>
    <button data-add="30">30 mins</button>
    <button data-add="60">60 mins</button>
    <button data-add="120" class="plus">+2 hrs</button>
    <button data-action="workoff" class="minus">-2hrs (workoff)</button>
    <div class="sum">Total: [<span>0:00</span>]</div>
    <button data-action="reduce" class="minus">Reduce</button>
    <button data-action="addup" class="plus">Addup</button>`;
  const sum = dlg.querySelector(".sum span") as HTMLElement;

  const close = () => {
    dlg.close();
    dlg.remove();
  };

  dlg.addEventListener("click", (e) => {
    const target = e.target as HTMLElement;
    if (target === dlg) return close(); // click on the backdrop

    const btn = target.closest("button");
    if (!btn) return;

    if (btn.dataset.add) {
      minutes += Number(btn.dataset.add);
      sum.textContent = timeToString(minutes * 60) || "0:00";
      return;
    }

    switch (btn.dataset.action) {
      case "workoff":
        onApply("00:00");
        break;
      case "reduce":
        if (minutes) onApply(timeToString(currentSeconds - minutes * 60));
        break;
      case "addup":
        if (minutes) onApply(timeToString(currentSeconds + minutes * 60));
        break;
    }
    close();
  });

  document.body.append(dlg);
  dlg.showModal();
}
function openDayModal(
  week: Week,
  day: Day,
  onApply: (times: string[]) => void,
) {
  const dlg = document.createElement("dialog");
  dlg.className = "day-modal";
  dlg.innerHTML = /* HTML */ ` <form method="dialog">
    <table>
      <tr>
        <td></td>
        <td>Hour</td>
        <td>Minute</td>
      </tr>
      <tr>
        <td>Start time</td>
        <td><input name="sh" type="number" min="0" max="23" value="9" /></td>
        <td><input name="sm" type="number" min="0" max="59" value="0" /></td>
      </tr>
      <tr>
        <td>End time</td>
        <td><input name="eh" type="number" min="0" max="23" value="17" /></td>
        <td><input name="em" type="number" min="0" max="59" value="0" /></td>
      </tr>
    </table>
    <button type="submit">calculate</button>
  </form>`;

  const form = dlg.querySelector("form") as HTMLFormElement;
  const sh = form.elements.namedItem("sh") as HTMLInputElement;
  const sm = form.elements.namedItem("sm") as HTMLInputElement;
  const eh = form.elements.namedItem("eh") as HTMLInputElement;
  const em = form.elements.namedItem("em") as HTMLInputElement;
  const num = (name: string) =>
    Number((form.elements.namedItem(name) as HTMLInputElement).value);

  const close = () => {
    dlg.close();
    dlg.remove();
  };
  form.addEventListener("input", (e) => {
    const input = e.target as HTMLElement;
    if (input instanceof HTMLInputElement) clampInput(input);
  });
  function addPasteEvent(hourEl: HTMLInputElement, minEl: HTMLInputElement) {
    hourEl.addEventListener("paste", (e) => {
      const text = e.clipboardData?.getData("text").trim() ?? "";
      const match = /(\d{1,2}):(\d{2})/.exec(text);
      if (!match) return; // not a time, let the normal paste happen
      e.preventDefault();
      hourEl.value = match[1]!;
      minEl.value = match[2]!;
      minEl.focus();
    });
  }
  addPasteEvent(sh, sm);
  addPasteEvent(eh, em);
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const start = num("sh") * 3600 + num("sm") * 60;
    const end = num("eh") * 3600 + num("em") * 60;
    if ([start, end].some((n) => Number.isNaN(n))) return;

    let remaining = end - start;
    if (remaining < 0) remaining += 86400; // crosses midnight

    // const times = timeName.map((_, i) => {
    //   const last = i === timeName.length - 1;
    //   const seconds = last ? remaining : Math.min(remaining, 7200);
    //   remaining -= seconds;
    //   return timeToString(seconds) || "00:00";
    // });
    const time = getTime(week[`${day}Start`]);
    const timeBefore = time !== false ? time : 0;
    remaining += timeBefore;
    const times = [timeToString(remaining), week[`${day}Pause`] ?? '00:00', week[`${day}PauseEnd`] ?? '00:00', week[`${day}End`] ?? '00:00'];
    onApply(times);
    close();
  });

  dlg.addEventListener("click", (e) => {
    if (e.target === dlg) close(); // click on the backdrop
  });

  document.body.append(dlg);
  dlg.showModal();
}
function clampInput(input: HTMLInputElement) {
  const min = Number(input.min);
  const max = Number(input.max);
  const val = parseInt(input.value.replace(/\D+/g, ""), 10);
  if (Number.isNaN(val)) {
    input.value = "";
    return;
  }
  input.value = String(Math.min(max, Math.max(min, val)));
}
