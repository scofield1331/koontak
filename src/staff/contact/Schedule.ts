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
}
export type Week = Partial<Record<`${Day}${TimeName}`, string>> & {
  Date: string;
  Staff: string;
  PaidTotal: string;
  Order: Order[]
};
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
export function Schedule(currentWeek: Week) {
  console.log(currentWeek);
  const state: ScheduleState = {
    rows: [],
  };
  const schedule = document.createElement("table");
  schedule.className = "schedule";
  schedule.innerHTML = /* HTML */ `<thead>
      <tr>
        <th>26h</th>
        <th colspan="5">
          <a href="?week=2026-12-13">&lt;&lt;&lt;</a> ${currentWeek.Date}
          <a href="?week=2026-12-27">&gt;&gt;&gt;</a>
        </th>
        <th class="total">${parseFloat(currentWeek.PaidTotal).toFixed(2)}$</th>
      </tr>
      <tr>
        <th>Mon</th>
        <th>Tue</th>
        <th>Wed</th>
        <th>Thu</th>
        <th>Fri</th>
        <th>Sat</th>
        <th>Sun</th>
      </tr>
    </thead>
    <tbody></tbody>
    <tfoot></tfoot>`;
  const tbody = schedule.querySelector("tbody") as HTMLTableSectionElement;
  const tfoot = schedule.querySelector("tfoot") as HTMLTableSectionElement;
  timeName.forEach((name, i) => {
    state.rows[i] = Row(name, currentWeek);
    tbody.append(state.rows[i]);
  });
  tfoot.append(FooterRow(state.rows));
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
  const tr = document.createElement("tr") as FooterRow;
  daysOfWeek.forEach((name, i) => {
    const td = document.createElement('td');
    const timeTotal = rows.reduce((total, row) => {
      return total + row.getCell(i).getTime();
    }, 0)
    const timeString = timeToString(timeTotal);
    td.innerHTML = timeString;
    tr.append(td);
  })
  return tr;
}
function Cell(row: Row, name: Day, currentWeek: Week) {
  const state = {
    second: 0
  }
  const td = document.createElement("td") as Cell;
  td.className = "slot";
  const timeName = row.getName();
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
