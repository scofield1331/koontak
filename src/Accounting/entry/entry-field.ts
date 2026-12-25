import type { NamedEntries } from "./EntryPanel";

export const DEBIT_TYPES = [
  "bank",
  "card",
  "zelle",
  "cash",
  "wire",
  "paypal",
] as const;
export type Debit = (typeof DEBIT_TYPES)[number];

export interface EntryRecord {
  DueDate: string; // "2026-12-23"
  Subject: string;
  Fee: string; // "25.01"
  Debit: Debit;
  Paid: string; // payment date, "" when unpaid
}

export type EntryMode = "update" | "transfer";
export type LineField =
  | "name"
  | "dueDate"
  | "subject"
  | "amount"
  | "debit"
  | "paid";

export interface LineError {
  index: number;
  field: LineField;
  message: string;
}

interface Line {
  original: EntryRecord | null; // saved record, null for a new line
  name: string;
  dueDate: string;
  subject: string;
  amount: string;
  debit: string;
  paid: string;
}

// a name holds one record, or an array when it has several
function toList(value: EntryRecord | EntryRecord[] | undefined): EntryRecord[] {
  if (!value) return [];
  return Array.isArray(value) ? value : [value];
}

export function sumEntries(entries: NamedEntries): number {
  let sum = 0;
  for (const value of Object.values(entries)) {
    for (const record of toList(value)) {
      if (!record.Paid) sum += Number(record.Fee);
    }
  }
  return Math.round(sum * 100) / 100;
}

function toLine(name: string, record: EntryRecord | null): Line {
  return {
    original: record,
    name: name,
    dueDate: record?.DueDate ?? "",
    subject: record?.Subject ?? "",
    amount: "",
    debit: record?.Debit ?? "bank",
    paid: record?.Paid ?? "",
  };
}

export function escapeHtml(text: string | number): string {
  return String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/"/g, "&quot;");
}

export function EntryField(key: string, getEntries: () => NamedEntries) {
  let lines: Line[] = [];

  // rebuild the lines from saved data, dropping unsaved input
  function reset(): void {
    lines = [];
    for (const [name, value] of Object.entries(getEntries())) {
      for (const record of toList(value)) {
        if (!record.Paid) lines.push(toLine(name, record));
      }
    }
    ensureBlank();
  }

  function input(
    index: number,
    field: LineField,
    type: string,
    value: string,
  ): string {
    return /* HTML */ `<input
      type="${type}"
      data-line="${key}"
      data-index="${index}"
      data-field="${field}"
      value="${escapeHtml(value)}"
      placeholder="${field}"
      title="${field}"
      aria-label="${key} ${field}"
    />`;
  }

  function renderNameRow(index: number): string {
    const line = lines[index]!;
    const options = DEBIT_TYPES.map(function (debit) {
      const selected = debit === line.debit ? "selected" : "";
      return `<option ${selected}>${debit}</option>`;
    }).join("");

    return /* HTML */ `
      <div class="line">
        ${input(index, "name", "text", line.name)}
        ${input(index, "subject", "text", line.subject)}
        ${input(index, "dueDate", "date", line.dueDate)}
        <select
          data-line="${key}"
          data-index="${index}"
          data-field="debit"
          title="debit"
          aria-label="${key} debit"
        >
          ${options}
        </select>
        ${input(index, "paid", "date", line.paid)}
        <button
          type="button"
          class="remove"
          data-remove="${key}"
          data-index="${index}"
          aria-label="Remove entry"
        >
          ×
        </button>
      </div>
    `;
  }

  function renderNames(): string {
    const rows = lines.map((_, index) => renderNameRow(index)).join("");
    // empty first line keeps the names level with the total
    return `<div class="line"></div>${rows}`;
  }

  function renderValueRow(index: number): string {
    const line = lines[index]!;
    return /* HTML */ `
      <div class="line">
        <input
          type="number"
          step="0.01"
          data-line="${key}"
          data-index="${index}"
          data-field="amount"
          value="${escapeHtml(line.amount)}"
          placeholder="${escapeHtml(line.original?.Fee ?? "")}"
          title="fee"
          aria-label="${key} fee"
        />
      </div>
    `;
  }

  function renderValues(): string {
    const rows = lines.map((_, index) => renderValueRow(index)).join("");

    return /* HTML */ `
      <div class="line total">${sumEntries(getEntries())}</div>
      ${rows}
    `;
  }

  // returns true when a new blank line was appended
  function setInput(index: number, field: LineField, value: string): boolean {
    const line = lines[index];
    if (line) line[field] = value;
    return ensureBlank();
  }

  // there is always one blank line at the bottom
  function ensureBlank(): boolean {
    const last = lines[lines.length - 1];
    if (last && isBlank(last)) return false;
    lines.push(toLine("", null));
    return true;
  }

  function count(): number {
    return lines.length;
  }

  // returns true when saved data changed
  function removeLine(index: number): boolean {
    const line = lines[index];
    if (!line) return false;
    const record = line.original;
    if (record) {
      const entries = getEntries();
      const name = Object.keys(entries).find(function (item) {
        return toList(entries[item]).includes(record);
      });
      if (name === undefined) return false;
      if (!confirm(`Remove "${name} ${record.Subject}"?`)) return false;
      const rest = toList(entries[name]).filter(function (item) {
        return item !== record;
      });
      if (rest.length === 0) delete entries[name];
      else entries[name] = rest.length === 1 ? rest[0]! : rest;
    }
    lines.splice(index, 1);
    ensureBlank();
    return record !== null;
  }

  function isBlank(line: Line): boolean {
    return (
      line.original === null &&
      !line.name.trim() &&
      !line.subject &&
      line.amount === ""
    );
  }

  function validate(): LineError | null {
    for (const [index, line] of lines.entries()) {
      if (isBlank(line)) continue;
      if (!line.name.trim())
        return { index, field: "name", message: "enter a name" };
      if (line.original === null && line.amount === "") {
        return { index, field: "amount", message: "fee?" };
      }
    }
    return null;
  }

  // the entries as they should be saved; call validate() first
  function build(mode: EntryMode): NamedEntries {
    const groups = new Map<string, EntryRecord[]>();
    // carry over the hidden paid records
    for (const [name, value] of Object.entries(getEntries())) {
      const paid = toList(value).filter(function (record) {
        return Boolean(record.Paid);
      });
      if (paid.length > 0) groups.set(name, paid);
    }
    for (const line of lines) {
      if (isBlank(line)) continue;
      let fee = Number(line.original?.Fee ?? 0);
      if (line.amount !== "") {
        fee =
          mode === "transfer" ? fee + Number(line.amount) : Number(line.amount);
      }
      const name = line.name.trim();
      const list = groups.get(name) ?? [];
      list.push({
        DueDate: line.dueDate,
        Subject: line.subject.trim(),
        Fee: fee.toFixed(2),
        Debit: line.debit as Debit,
        Paid: line.paid,
      });
      groups.set(name, list);
    }

    const result: NamedEntries = {};
    groups.forEach(function (list, name) {
      result[name] = list.length === 1 ? list[0]! : list;
    });
    return result;
  }

  reset();

  return {
    reset,
    renderNames,
    renderValues,
    renderNameRow,
    renderValueRow,
    count,
    setInput,
    removeLine,
    validate,
    build,
  };
}
