declare const $: { param(data: object): string }; // jQuery is still loaded; used only to serialize POST bodies for PHP

type MonthData = {
  month: string;
  monthStartDate: string;
  Hrs: number;
  point?: number;
  profit: number;
  hourRate: number;
};

type MonthlyResponse = {
  success: boolean;
  error?: string;
  PrevMonth: string;
  NextMonth: string;
  taskLearnTotal: number;
  totalHourRate: number[];
  data: MonthData[];
};

type Expense = { Date: string; TotalBonus: number; SharePerHour?: number };

type Contact = { Wage: number | string; Bonus?: Record<string, string | number> };

type BonusProps = {
  file: string; // inventoryListModel.file
  contact: Contact; // staffcontact
  expense: Expense[]; // expenseCalculator.prepare(response.expense)
};

type Column = {
  month: string;
  hours: number;
  point: number;
  profit: number;
  tasksPaid: number; // Hrs * Wage
  bonus: number;
  bonusSaved: boolean;
  shareHour: number;
  profitPerDay: number;
  totalPaid: number;
};

type BonusState = {
  prev: string;
  next: string;
  taskLearnTotal: number;
  columns: Column[];
};

const LOAD_URL = "../staff/staff-template.php?action=loadMonthly";
const SAVE_URL = "../staff/staff-template.php?action=saveBonus";

async function post(url: string, data: object) {
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: $.param(data),
  });
  return res.json();
}

const round2 = (n: number) => Math.round(n * 100) / 100;
const money = (n: number) => `$ ${round2(n).toFixed(2)}`;
const safe = (n: number) => (Number.isFinite(n) ? n : 0);

export function Bonus(props: BonusProps) {
  const { file, contact, expense } = props;
  const wage = parseFloat(String(contact.Wage)) || 0;

  const state: BonusState = {
    prev: "",
    next: "",
    taskLearnTotal: 0,
    columns: [],
  };

  const root = document.createElement("div");
  root.className = "bonus-panel";
  root.innerHTML = /* HTML */ `<table>
    <tbody></tbody>
  </table>`;
  const tbody = root.querySelector("tbody") as HTMLTableSectionElement;

  // ---------- rows: label, color class, and how to draw each month's cell ----------
  type RowDef = {
    label: string;
    tone: string;
    cell: (c: Column) => string | Node;
  };

  function bonusCell(c: Column) {
    const wrap = document.createElement("span");
    wrap.append("$ ");
    const val = document.createElement("span");
    val.className = "save-paid-bonus" + (c.bonusSaved ? " red" : "");
    val.textContent = String(c.bonus);
    val.onclick = () => saveBonus(c, val);
    wrap.append(val);
    return wrap;
  }

  const rows: RowDef[] = [
    { label: "Month", tone: "rose month", cell: (c) => c.month },
    { label: "Hours Per Month", tone: "", cell: (c) => `${c.hours.toFixed(2)}Hrs` },
    { label: "Total hour paid", tone: "", cell: (c) => money(c.tasksPaid) },
    { label: "__", tone: "gap", cell: () => "" },
    { label: "Learning Point", tone: "peach", cell: (c) => String(c.point) },
    { label: "Task Profit", tone: "peach", cell: (c) => `$ ${c.profit}` },
    { label: "Extra Month Bonus", tone: "green", cell: bonusCell },
    { label: "__", tone: "gap", cell: () => "" },
    { label: "Profit Per Day", tone: "blue", cell: (c) => money(c.profitPerDay) },
    { label: "Total Wage Hour", tone: "blue", cell: (c) => `$ ${c.shareHour.toFixed(2)}` },
    { label: "Total Paid + Bonus", tone: "blue", cell: (c) => money(c.totalPaid) },
  ];

  // ---------- render ----------
  function render() {
    const nav = document.createElement("tr");
    nav.className = "rose";
    const td = document.createElement("td");
    td.colSpan = 7;

    const prev = document.createElement("button");
    prev.textContent = "Previous";
    prev.onclick = () => load(state.prev, "Prev");
    const next = document.createElement("button");
    next.textContent = "Next";
    next.onclick = () => load(state.next, "Next");
    td.append(prev, " ", next);
    nav.append(td);

    const body = rows.map((r) => {
      const tr = document.createElement("tr");
      tr.className = r.tone;
      const th = document.createElement("td");
      th.innerHTML = r.label === "__" ? "__" : `<b>${r.label}</b>`;
      tr.append(th);
      state.columns.forEach((c) => {
        const cell = document.createElement("td");
        cell.append(r.cell(c));
        tr.append(cell);
      });
      return tr;
    });

    tbody.replaceChildren(nav, ...body);
  }

  // ---------- load ----------
  function toColumn(m: MonthData, i: number, res: MonthlyResponse): Column {
    const exp = searchExpense(expense, m.monthStartDate);
    const hasShare = exp && typeof exp.SharePerHour !== "undefined";
    const totalBonus = hasShare && exp!.TotalBonus > 0 ? round2(exp!.TotalBonus) : 0;

    const manual = contact.Bonus?.[m.month];
    let bonus = 0;
    if (manual) bonus = parseFloat(String(manual));
    else if (res.totalHourRate[i] !== undefined && res.totalHourRate[i] !== 0) bonus = round2((totalBonus * m.hourRate) / res.totalHourRate[i]);
    bonus = safe(bonus);

    const tasksPaid = m.Hrs * wage;
    return {
      month: m.month,
      hours: m.Hrs,
      point: m.point ? m.point : res.taskLearnTotal,
      profit: m.profit,
      tasksPaid,
      bonus,
      bonusSaved: !!manual,
      shareHour: round2(wage + (bonus > 0 && m.Hrs ? bonus / m.Hrs : 0)),
      profitPerDay: safe(m.profit / (m.Hrs / 8)),
      totalPaid: bonus + tasksPaid,
    };
  }

  async function load(monthlyDate = "", dir = "") {
    const res: MonthlyResponse = await post(LOAD_URL, { file, monthlyDate, NextPrev: dir });
    if (!res.success) return alert(res.error);
    state.prev = res.PrevMonth;
    state.next = res.NextMonth;
    state.taskLearnTotal = res.taskLearnTotal;
    state.columns = res.data.map((m, i) => toColumn(m, i, res));
    render();
  }

  // ---------- save a month's bonus ----------
  async function saveBonus(c: Column, el: HTMLElement) {
    const res = await post(SAVE_URL, {
      file,
      date: c.month,
      point: state.taskLearnTotal,
      value: c.bonus,
    });
    if (!res.success) return alert(res.error);
    c.bonusSaved = true;
    (contact.Bonus ??= {})[c.month] = c.bonus; // keeps it red after paging away and back
    el.classList.add("red");
  }

  load();
  return root;
}
function searchExpense(expenses: Expense[], date: string): Expense | false {
  for (let i = 0; i < expenses.length; i++) {
    const e = expenses[i];
    if (e && e.Date == date) {
      return e;
    }
  }
  return false;
}