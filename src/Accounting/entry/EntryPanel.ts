export type NamedEntries = Record<string, EntryRecord | EntryRecord[]>;
export type CapitalData = Record<string, number> & {
  type: "capital";
};
export type ExpenseData = Record<string, number | NamedEntries> & {
  type: "expense";
};

export interface MoneyBoardOptions {
  capital: CapitalData;
  expense: ExpenseData;
  onSave?: (capital: CapitalData, expense: ExpenseData) => void;
}

import { EntryField, escapeHtml, sumEntries } from "./entry-field";
import type { EntryMode, EntryRecord, LineField } from "./entry-field";

type Side = "capital" | "expense";
type CapitalRow = [label: string, key: string] | null;
type ExpenseRow =
  | [label: string, key: string, hasNamedEntries?: boolean]
  | null;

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
  ["Refund", "RefundCost"],
  ["Tax Fee", "TaxCost", true],
  ["Retail", "RetailCost"],
  ["Promo", "PromoCost"],
  ["Delivery", "DeliveryCost"],
  ["Product", "ProductCost"],
  ["Packaging", "PackagingCost"],
  ["Service", "ServiceCost"],
  ["Designer", "DesignerCost"],
  ["Job Ads", "JobAdsCost", true],
  ["Rent", "RentCost", true],
  ["Electric", "HydroCost", true],
  ["Heat", "HeatCost", true],
  ["Water", "WaterCost", true],
  ["Insurance", "InsurLiabilityCost", true],
  ["Commnication", "CommunicationCost", true],
  ["Marketing", "MarketingCost", true],
  ["Equipment", "EquipmentCost", true],
  ["Furnitures", "FurnituresCost", true],
  ["Divers", "DiversCost", true],
  ["Member Benefit", "MemberBenefitCost"],
  ["Investment", "InvestmentCost", true],
  ["Investment Ratio", "InvestmentRatioCost"],
  ["Equipment Ratio", "EquipmentRatioCost"],
  ["Investment Transfer", "InvestmentTransferCost"],
  ["Equipment Transfer", "EquipmentTransferCost"],
  ["Asset Loan", "AssetLoanCost"],
  ["Asset Fund", "AssetFundCost"],
  ["Internet", "InternetCost", true],
  ["Software", "SoftwareCost", true],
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
  const payFields:ExpenseRow[] = Object.keys(expense).filter((key: string) => key.includes('Pay')).map(key => {
    return [key.replaceAll('Pay', ''), key];
  });
  expenseRows.unshift(...payFields);
  console.log('pay', expenseRows);
  function round(value: number): number {
    return Math.round(value * 100) / 100;
  }

  function fieldTotal(value: number | NamedEntries | undefined): number {
    if (typeof value === "object") return sumEntries(value);
    return Number(value || 0);
  }

  function grandTotal(data: CapitalData | ExpenseData): number {
    const fields: (string | null)[] =
      data.type === "capital" ? getCapitalFields() : getExpenseFields();
    return round(
      Object.entries(data)
        .filter(function (entry) {
          return fields.includes(entry[0]);
        })
        .reduce(function (sum: number, entry) {
          return sum + fieldTotal(entry[1] as number | NamedEntries);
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

  // unsaved input of single fields: typed[key] = text
  let typed: Record<string, string> = {};

  const fields: Record<string, ReturnType<typeof EntryField>> = {};
  expenseRows.forEach(function (row) {
    if (row && row[2]) {
      const key = row[1];
      fields[key] = EntryField(key, function () {
        return getEntries(key);
      });
    }
  });

  function amountInput(
    side: Side,
    key: string,
    value: number | NamedEntries | undefined,
  ): string {
    return /* HTML */ `<input
      type="number"
      step="0.01"
      data-side="${side}"
      data-key="${key}"
      value="${escapeHtml(typed[key] || "")}"
      placeholder="${value === undefined ? "" : fieldTotal(value)}"
      aria-label="${key}"
    />`;
  }

  function render(): void {
    const capitalTotal = grandTotal(capital);
    const expenseTotal = grandTotal(expense);
    let dataContent = "";
    for (let i = 0; i < expenseRows.length; i++) {
      const left = capitalRows[i];
      const right = expenseRows[i];
      let names = "";
      let values = "";

      const field = right ? fields[right[1]] : undefined;

      if (field) {
        names = field.renderNames();
        values = field.renderValues();
      } else if (right) {
        values = amountInput("expense", right[1], expense[right[1]]);
      }

      dataContent += /* HTML */ `
        <tr>
          <td class="left">${left ? left[0] : ""}</td>
          <td class="num">
            ${left ? amountInput("capital", left[1], capital[left[1]]) : ""}
          </td>
          <td class="right">${right ? right[0] : ""}</td>
          <td class="names">${names}</td>
          <td class="num">${values}</td>
        </tr>
      `;
    }
    let html = /* HTML */ `
      <table class="mb">
        <thead>
          <tr>
            <td class="left">THIS WEEK</td>
            <td class="week" colspan="4">
              ${round(capitalTotal - expenseTotal)}
            </td>
          </tr>
          <tr>
            <td class="btn-cell">
              <button type="button" data-action="update">UPDATE</button>
            </td>
            <td class="num"><b>${capitalTotal}</b></td>
            <td></td>
            <td></td>
            <td class="num">${-expenseTotal}</td>
          </tr>
          <tr>
            <td class="btn-cell">
              <button type="button" data-action="transfer">TRANSFER</button>
            </td>
            <td class="num"></td>
            <td></td>
            <td></td>
            <td class="num"></td>
          </tr>
        </thead>
        ${dataContent}
      </table>
    `;

    root.innerHTML = `${html}`;
  }

  function save(): void {
    if (options.onSave)
      options.onSave(structuredClone(capital), structuredClone(expense));
  }

  function findLine(
    key: string,
    index: number,
    field: LineField,
  ): HTMLInputElement {
    return find(
      `[data-line="${key}"][data-index="${index}"][data-field="${field}"]`,
    );
  }

  // mode "update" replaces the value, "transfer" adds to it
  function apply(mode: EntryMode): void {
    // check every field before changing anything
    for (const [key, field] of Object.entries(fields)) {
      const error = field.validate();
      if (error) {
        field.setInput(error.index, error.field, "");
        const input = findLine(key, error.index, error.field);
        input.value = "";
        input.placeholder = error.message;
        input.focus();
        return;
      }
    }

    for (const [key, field] of Object.entries(fields)) {
      const entries = field.build(mode);
      if (expense[key] !== undefined || Object.keys(entries).length > 0) {
        expense[key] = entries;
      }
      field.reset();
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

  function removeLine(key: string, index: number): void {
    const changed = fields[key]?.removeLine(index);
    render();
    if (changed) save();
  }

  root.addEventListener("input", function (event) {
    const input = event.target as HTMLInputElement;
    const key = input.dataset.key;
    const line = input.dataset.line;
    const index = Number(input.dataset.index);
    const field = input.dataset.field as LineField;
    if (key) typed[key] = input.value;
    const entry = line ? fields[line] : undefined;
    if (entry && entry.setInput(index, field, input.value)) {
      // append the next blank line without re-rendering, so focus stays put
      const row = input.closest("tr")!;
      const names = row.querySelector("td.names")!;
      const next = entry.count() - 1;
      names.insertAdjacentHTML("beforeend", entry.renderNameRow(next));
      names.nextElementSibling!.insertAdjacentHTML(
        "beforeend",
        entry.renderValueRow(next),
      );
    }
  });

  root.addEventListener("click", function (event) {
    const button = (event.target as HTMLElement).closest("button");
    if (!button) return;
    if (button.dataset.action) apply(button.dataset.action as EntryMode);
    if (button.dataset.remove)
      removeLine(button.dataset.remove, Number(button.dataset.index));
  });

  render();
}
