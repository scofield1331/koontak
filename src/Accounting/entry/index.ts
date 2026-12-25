import { CapitalData, EntryPanel, ExpenseData } from "./EntryPanel";
import "./entry.css";

fetch("../Accounting/dispatcher.php?action=load")
  .then((response) => response.json())
  .then((result) => {
    if (result.success) {
      const capital = result.capital;
      capital.type = "capital";
      const expense = result.expense;
      expense.type = "expense";
      EntryPanel(document.getElementById("entry")!, {
        capital,
        expense,
        onSave: async function (capital, expense) {
          // send to PHP here: monthly-capital.json and monthly-expense.json
          const result = await save(capital, expense);
          if (!result.success) {
            alert(result.error);
          }
        },
      });
    } else {
      alert(result.error);
    }
  });
async function save(capital: CapitalData, expense: ExpenseData) {
  const response = await fetch("../Accounting/dispatcher.php?action=save", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify({ capital, expense }),
  });
  if (!response.ok) {
    throw new Error("Save failed: HTTP " + response.status);
  }

  return response.json();
}
