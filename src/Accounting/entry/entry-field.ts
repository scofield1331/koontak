import type { NamedEntries } from "./EntryPanel";

export type EntryMode = "update" | "transfer";
export type LineField = "name" | "amount";

export interface LineError {
  index: number;
  field: LineField;
  message: string;
}

interface Line {
  original: string | null; // saved name, null for a new line
  name: string;
  amount: string;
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
    lines = Object.keys(getEntries()).map(function (name): Line {
      return { original: name, name: name, amount: "" };
    });
  }

  function total(): number {
    const sum = Object.values(getEntries()).reduce(function (result, item) {
      return result + Number(item);
    }, 0);
    return Math.round(sum * 100) / 100;
  }

  function renderNames(): string {
    const inputs = lines
      .map(function (line, index) {
        return /* HTML */ `
          <div class="line">
            <input
              data-line="${key}"
              data-index="${index}"
              data-field="name"
              value="${escapeHtml(line.name)}"
              placeholder="name"
              aria-label="${key} name"
            />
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
      })
      .join("");

    return /* HTML */ `
      <div class="line">
        <button type="button" class="add" data-add="${key}">+ add</button>
      </div>
      ${inputs}
    `;
  }

  function renderValues(): string {
    const entries = getEntries();
    const inputs = lines
      .map(function (line, index) {
        const saved = line.original === null ? "" : entries[line.original];
        return /* HTML */ `
          <div class="line">
            <input
              type="number"
              step="0.01"
              data-line="${key}"
              data-index="${index}"
              data-field="amount"
              value="${escapeHtml(line.amount)}"
              placeholder="${escapeHtml(saved ?? "")}"
              aria-label="${key} amount"
            />
          </div>
        `;
      })
      .join("");

    return /* HTML */ `
      <div class="line total">${total()}</div>
      ${inputs}
    `;
  }

  function setInput(index: number, field: LineField, value: string): void {
    const line = lines[index];
    if (line) line[field] = value;
  }

  // returns the index of the new line
  function addLine(): number {
    lines.push({ original: null, name: "", amount: "" });
    return lines.length - 1;
  }

  // returns true when saved data changed
  function removeLine(index: number): boolean {
    const line = lines[index];
    if (!line) return false;
    if (line.original !== null) {
      if (!confirm(`Remove "${line.original}"?`)) return false;
      delete getEntries()[line.original];
    }
    lines.splice(index, 1);
    return line.original !== null;
  }

  function isBlank(line: Line): boolean {
    return line.original === null && !line.name.trim() && line.amount === "";
  }

  function validate(): LineError | null {
    const used = new Set<string>();
    for (const [index, line] of lines.entries()) {
      if (isBlank(line)) continue;
      const name = line.name.trim();
      if (!name) return { index, field: "name", message: "enter a name" };
      if (used.has(name))
        return { index, field: "name", message: "name already used" };
      if (line.original === null && line.amount === "") {
        return { index, field: "amount", message: "amount?" };
      }
      used.add(name);
    }
    return null;
  }

  // the entries as they should be saved; call validate() first
  function build(mode: EntryMode): NamedEntries {
    const entries = getEntries();
    const result: NamedEntries = {};
    for (const line of lines) {
      if (isBlank(line)) continue;
      let value = line.original === null ? 0 : Number(entries[line.original]);
      if (line.amount !== "") {
        value =
          mode === "transfer"
            ? value + Number(line.amount)
            : Number(line.amount);
      }
      result[line.name.trim()] = value.toFixed(2);
    }
    return result;
  }

  reset();

  return {
    reset,
    renderNames,
    renderValues,
    setInput,
    addLine,
    removeLine,
    validate,
    build,
  };
}