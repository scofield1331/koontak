export type NamedEntries = Record<string, string>; // { "Evoice 1123 fee": "25.01" }
export type CapitalData = Record<string, number> & {
  type: 'capital'
};
export type ExpenseData = Record<string, number | NamedEntries> & {
  type: 'expense'
};

export interface MoneyBoardOptions {
  capital: CapitalData;
  expense: ExpenseData;
  onSave?: (capital: CapitalData, expense: ExpenseData) => void;
}

type Side = "capital" | "expense";
type Mode = "update" | "transfer";
type LineField = "name" | "amount";
type CapitalRow = [label: string, key: string] | null;
type ExpenseRow =
  | [label: string, key: string, hasNamedEntries?: boolean]
  | null;

interface Line {
  original: string | null; // saved name, null for a new line
  name: string;
  amount: string;
}

  // [label, key]; null = empty row
  const capitalRows: CapitalRow[] = [
    ["employee", "CashBankEmployee"],
    ["sales", "CashBankSales"],
    ["expense", "CashBankExpense"],
    ["purchase", "CashBankPurchase"],
    ["Cash", "CashBankCash"],
    ["Amazon", "CashHoldAmazon"],
    ["ebay", "CashHoldEbay"],
    ["etsy", "CashHoldEtsy"],
    ["paypal", "CashHoldBODi"],
    ["Holistic", "CashHoldHolistic1"],
    ["Holistic", "CashHoldHolistic2"],
  ];
  // [label, key, hasNamedEntries]
  const expenseRows: ExpenseRow[] = [
    ["Production", "ProductionCost"],
    ["programer", "ProgrammerCost"],
    ["Sales", "ShopClerkCost"],
    ["Tax Fee", "TaxCost"],
    ["Designer", "DesignerCost"],
    ["Job Ads", "JobAdsCost"],
    ["Rent", "RentCost"],
    ["Electric", "HydroCost"],
    ["Heat", "HeatCost"],
    ["Water", "WaterCost"],
    ["Insurance", "InsurLiabilityCost"],
    ["Commnication", "CommunicationCost", true],
    ["Marketing", "MarketingCost", true],
    ["Furnitures", "FurnituresCost", true],
    ["Divers", "DiversCost", true],
    ["Investment", "InvestmentCost", true],
    ["Equipment", "EquipmentCost", true],
    ["alibaba", "AlibabaCost"],
    ["trafa", "TrafaCost"],
    ["ups C391", "UpsC391Cost"],
    ["ups 286A", "Ups286ACost"],
    ["dhl", "DhlCost"],
  ];

function getCapitalFields() {
  return capitalRows.map((row) => row && row[1]);
}
function getExpenseFields() {
  return expenseRows.map((row) => row && row[1]);
}
export function EntryPanel(
  root: HTMLElement,
  options: MoneyBoardOptions,
): void {
  const capital: CapitalData = structuredClone(options.capital);
  const expense: ExpenseData = structuredClone(options.expense);

  function round(value: number): number {
    return Math.round(value * 100) / 100;
  }

  function fieldTotal(value: number | NamedEntries | undefined): number {
    if (typeof value === "object") {
      return round(
        Object.values(value).reduce(function (sum: number, item: string) {
          return sum + Number(item);
        }, 0),
      );
    }
    return Number(value || 0);
  }

function grandTotal(data: CapitalData | ExpenseData): number {
    console.log(Object.entries(data));
    const fields =
      data.type == "capital" ? getCapitalFields() : getExpenseFields();
    return round(
      Object.entries(data)
        .filter((entry: [string, number | NamedEntries]) => {
          fields.includes(entry[0]);
        })
        .reduce(function (sum: number, value: [string, number | NamedEntries]) {
          console.log("test", fields, value[0], fieldTotal(value[1]));
          return sum + fieldTotal(value[1]);
        }, 0),
    );
  }
  

  function getEntries(key: string): NamedEntries {
    const value = expense[key];
    return typeof value === "object" ? value : {};
  }

  function find(selector: string): HTMLInputElement {
    return root.querySelector<HTMLInputElement>(selector)!;
  }

  function escapeHtml(text: string | number): string {
    return String(text)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/"/g, "&quot;");
  }

  // what is in the inputs but not saved yet
  let typed: Record<string, string> = {}; // single fields: typed[key] = text
  const lines: Record<string, Line[]> = {}; // multiple fields: lines[key] = [{ original, name, amount }]

  function loadLines(key: string): void {
    lines[key] = Object.keys(getEntries(key)).map(function (name): Line {
      return { original: name, name: name, amount: "" };
    });
  }

  expenseRows.forEach(function (row) {
    if (row && row[2]) loadLines(row[1]);
  });
  function amountInput(
    side: Side,
    key: string,
    value: number | NamedEntries | undefined,
  ): string {
    return (
      '<input type="number" step="0.01" data-side="' +
      side +
      '" data-key="' +
      key +
      '" value="' +
      escapeHtml(typed[key] || "") +
      '" placeholder="' +
      (value === undefined ? "" : fieldTotal(value)) +
      '" aria-label="' +
      key +
      '">'
    );
  }

  function nameCells(key: string): string {
    const inputs = lines[key]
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

  function valueCells(key: string): string {
    const entries = getEntries(key);
    const inputs = lines[key]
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
      <div class="line total">${fieldTotal(entries)}</div>
      ${inputs}
    `;
  }
  function render(): void {
    const capitalTotal = grandTotal(capital);
    const expenseTotal = grandTotal(expense);

    let html = /* HTML */ `
    <table class="mb">
      <tr>
        <td class="left">THIS WEEK</td>
        <td class="week" colspan="4">${round(capitalTotal - expenseTotal)}</td>
      </tr>
      <tr>
        <td class="btn-cell"><button type="button" data-action="update">UPDATE</button></td>
        <td class="num"><b>${capitalTotal}</b></td>
        <td></td>
        <td></td>
        <td class="num">${-expenseTotal}</td>
      </tr>
      <tr>
        <td class="btn-cell"><button type="button" data-action="transfer">TRANSFER</button></td>
        <td class="num"></td>
        <td></td>
        <td></td>
        <td class="num"></td>
      </tr>
  `;

    for (let i = 0; i < expenseRows.length; i++) {
      const left = capitalRows[i];
      const right = expenseRows[i];
      const multiple = right && right[2];
      let names = "";
      let values = "";

      if (multiple) {
        names = nameCells(right[1]);
        values = valueCells(right[1]);
      } else if (right) {
        values = amountInput("expense", right[1], expense[right[1]]);
      }

      html += /* HTML */ `
      <tr>
        <td class="left">${left ? left[0] : ""}</td>
        <td class="num">${left ? amountInput("capital", left[1], capital[left[1]]) : ""}</td>
        <td class="right">${right ? right[0] : ""}</td>
        <td class="names">${names}</td>
        <td class="num">${values}</td>
      </tr>
    `;
    }

    root.innerHTML = `${html}</table>`;
  }

  function save(): void {
    if (options.onSave)
      options.onSave(structuredClone(capital), structuredClone(expense));
  }

  function showError(
    key: string,
    index: number,
    field: LineField,
    message: string,
  ): void {
    const input = find(
      '[data-line="' +
        key +
        '"][data-index="' +
        index +
        '"][data-field="' +
        field +
        '"]',
    );
    input.value = "";
    lines[key][index][field] = "";
    input.placeholder = message;
    input.focus();
  }

  // mode "update" replaces the value, "transfer" adds to it
  function apply(mode: Mode): void {
    const nextEntries: Record<string, NamedEntries> = {};

    // check every line before changing anything
    for (const key in lines) {
      const used = new Set<string>();
      const result: [name: string, value: string][] = [];
      for (let i = 0; i < lines[key].length; i++) {
        const line = lines[key][i];
        const name = line.name.trim();
        if (line.original === null && !name && line.amount === "") continue;
        if (!name) return showError(key, i, "name", "enter a name");
        if (used.has(name))
          return showError(key, i, "name", "name already used");
        if (line.original === null && line.amount === "")
          return showError(key, i, "amount", "amount?");
        used.add(name);

        let value =
          line.original === null ? 0 : Number(getEntries(key)[line.original]);
        if (line.amount !== "") {
          value =
            mode === "transfer"
              ? value + Number(line.amount)
              : Number(line.amount);
        }
        result.push([name, value.toFixed(2)]);
      }
      nextEntries[key] = Object.fromEntries(result);
    }

    for (const key in lines) {
      if (
        expense[key] !== undefined ||
        Object.keys(nextEntries[key]).length > 0
      ) {
        expense[key] = nextEntries[key];
      }
      loadLines(key);
    }

    root
      .querySelectorAll<HTMLInputElement>("input[data-key]")
      .forEach(function (input) {
        if (input.value === "") return;
        const data: ExpenseData | CapitalData =
          input.dataset.side === "capital" ? capital : expense;
        const key = input.dataset.key!;
        const old = Number(data[key] || 0);
        const amount = Number(input.value);
        data[key] = round(mode === "transfer" ? old + amount : amount);
      });

    typed = {};
    render();
    save();
  }

  function addLine(key: string): void {
    lines[key].push({ original: null, name: "", amount: "" });
    render();
    find(
      '[data-line="' +
        key +
        '"][data-index="' +
        (lines[key].length - 1) +
        '"][data-field="name"]',
    ).focus();
  }

  function removeLine(key: string, index: number): void {
    const line = lines[key][index];
    const saved = line.original !== null;
    if (saved && !confirm('Remove "' + line.original + '"?')) return;
    if (saved) delete getEntries(key)[line.original!];
    lines[key].splice(index, 1);
    render();
    if (saved) save();
  }

  root.addEventListener("input", function (event) {
    const input = event.target as HTMLInputElement;
    const key = input.dataset.key;
    const line = input.dataset.line;
    const index = Number(input.dataset.index);
    const field = input.dataset.field as LineField;
    if (key) typed[key] = input.value;
    if (line) lines[line][index][field] = input.value;
  });

  root.addEventListener("click", function (event) {
    const button = (event.target as HTMLElement).closest("button");
    if (!button) return;
    if (button.dataset.action) apply(button.dataset.action as Mode);
    if (button.dataset.add) addLine(button.dataset.add);
    if (button.dataset.remove)
      removeLine(button.dataset.remove, Number(button.dataset.index));
  });

  render();
}
