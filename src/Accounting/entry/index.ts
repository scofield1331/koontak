import { EntryPanel } from "./EntryPanel";
import "./entry.css";

fetch("../Accounting/dispatcher.php?action=load")
  .then((response) => response.json())
  .then((result) => {
    if (result.success) {
      const capital = result.capital;
      capital.type = 'capital';
      const expense = result.expense;
      expense.type = 'expense';
      EntryPanel(document.getElementById("entry")!, {
        capital,
        expense,
        onSave: function (capital, expense) {
          // send to PHP here: monthly-capital.json and monthly-expense.json
          console.log(capital, expense);
        },
      });
    } else {
      alert(result.error);
    }
  });
