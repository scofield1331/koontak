import Sortable, { SortableEvent } from "sortablejs";
import { createTaskCard, Task, TaskElement, HandleTaskClick } from "./task";
import { loading } from "./index";
type Column = {
  key: string;
  label: string;
};
type Row = {
  key: string;
  start: string;
  end: string;
  label: string;
};
export interface GridElement extends HTMLTableElement {
  getRow: (rowId: string) => RowElement | undefined;
  distributeTask: (task: Task[]) => void;
  clear: () => void;
  updateHeader: (Columns: Column[]) => void;
  showLoading: () => void;
  hideLoading: () => void;
}
interface RowElement extends HTMLTableRowElement {
  getCell: (cellId: string) => CellElement | undefined;
  updateColumns: (columns: Column[]) => void;
  clear: () => void;
}
export interface CellElement extends HTMLTableCellElement {
  getRowId: () => string;
  getColId: () => string;
  updateColumn: (Column: Column) => void;
  sort: () => void;
  add: (taskEl: TaskElement) => void;
  delete: (taskEl: TaskElement) => void;
  clear: () => void;
}
type HandleTaskMove = (cell: CellElement, taskEl: TaskElement) => void;
type GridState = {
  rows: Record<string, RowElement>;
};
type RowState = {
  cells: CellElement[];
  columns: Column[];
};
type CellState = {
  row: Row;
  column: Column;
  tasks: TaskElement[];
}
export function createScheduleGrid(
  columns: Column[],
  rows: Row[],
  handlePrevClick: () => void,
  handleNextClick: () => void,
  handleTaskClick: HandleTaskClick,
  handleDateTimeUpdate: (taskEl: TaskElement) => void,
) {
  const state: GridState = {
    rows: {},
  };
  const table = document.createElement("table") as GridElement;
  table.className = "schedule";
  table.innerHTML = /* HTML */ `
    <thead>
      <tr>
        <th class="time-col">
          Time
          <template id="prev"></template>
          <template id="next"></template>
        </th>
      </tr>
    </thead>
    <tbody></tbody>
  `;

  const handleTaskMove: HandleTaskMove = async (
    cell: CellElement,
    taskEl: TaskElement,
  ) => {
    const task = taskEl.getTask();
    const rowid = cell.getRowId();
    const date = cell.getColId();
    const row = findRow(rowid, rows);
    if (!row) return;
    const time = row?.start;
    const response = await updateTaskDate(task, date, time);
    if (response.success) {
      task.lastUpdate = `${date} ${time}`;
      taskEl.update();
    }
  };
  rows.forEach((row) => {
    const rowElement = createRow(row, columns, handleTaskMove);
    state.rows[row.key] = rowElement;
    table.querySelector("tbody")?.append(rowElement);
  });
  const timeCol = table.querySelector(".time-col");
  const prevBtn = createPrevButton();
  const nextBtn = createNextButton();
  table.querySelector("#prev")?.replaceWith(prevBtn);
  table.querySelector("#next")?.replaceWith(nextBtn);

  prevBtn.addEventListener("click", (e) => handlePrevClick());
  nextBtn.addEventListener("click", (e) => handleNextClick());

  table.getRow = (rowid: string) => state.rows[rowid];
  table.distributeTask = (tasks: Task[]) =>
    distributeTask(table, tasks, rows, handleTaskClick, handleDateTimeUpdate);
  table.clear = () => {
    for (const rowKey in state.rows) {
      const row = state.rows[rowKey];
      row?.clear();
    }
  };
  table.updateHeader = (columns: Column[]) => {
    table.querySelectorAll("th:not(:first-child)").forEach((th) => th.remove());
    columns.forEach((column) => {
      const th = document.createElement("th");
      th.innerHTML = /* HTML */ `
        <span class="day-name">${column.label}</span
        ><span class="day-date">${column.key}</span>
      `;
      table.querySelector("thead tr")?.append(th);
    });
    for (const rowKey in state.rows) {
      const row = state.rows[rowKey];
      row?.updateColumns(columns);
    }
  };
  table.showLoading = () => {
    timeCol?.append(loading);
    table.classList.add("is-loading");
  };
  table.hideLoading = () => {
    loading.remove();
    table.classList.remove("is-loading");
  };
  return table;
}
function createRow(
  row: Row,
  columns: Column[],
  handleTaskMove: HandleTaskMove,
) {
  const state: RowState = {
    cells: [],
    columns: columns,
  };
  const tr = document.createElement("tr") as RowElement;
  tr.innerHTML = /* HTML */ ` <td class="time-col">
    ${row.start} - ${row.end}
  </td>`;
  columns.forEach((column) => {
    const cellElement = createCell(row, column, handleTaskMove);
    state.cells.push(cellElement);
    tr.append(cellElement);
  });
  tr.getCell = (cellId: string) => {
    const index = state.columns.findIndex((column) => column.key == cellId);
    return state.cells[index];
  };
  tr.updateColumns = (columns: Column[]) => {
    state.columns = columns;
    columns.forEach((column, i) => {
      state.cells[i]?.updateColumn(column);
    });
  };
  tr.clear = () => {
    state.cells.forEach(cell => cell.clear());
  }
  return tr;
}

function createCell(row: Row, column: Column, handleTaskMove: HandleTaskMove) {
  const state: CellState = {
    row: row,
    column: column,
    tasks: []
  };
  const td = document.createElement("td") as CellElement;
  td.className = "day-cell";
  Sortable.create(td, {
    group: "schedule", // shared group name lets cards move between any cell
    animation: 150,
    ghostClass: "sortable-ghost",
    chosenClass: "sortable-chosen",
    dragClass: "sortable-drag",
    onAdd: function (evt: SortableEvent) {
      const source = evt.from as CellElement;
      const cell = evt.target as CellElement;
      const taskCard = evt.item as TaskElement;
      source.delete(taskCard);
      cell.add(taskCard);
      handleTaskMove(cell, taskCard);
    },
  });
  td.getRowId = () => state.row.key;
  td.getColId = () => state.column.key;
  td.updateColumn = (column: Column) => {
    state.column = column;
  };
  td.add = (taskEl: TaskElement) => {
    const i = state.tasks.findIndex(task => task == taskEl);
    if (i !== -1) {
      state.tasks.splice(i, 1);
    }
    state.tasks.push(taskEl);
    td.append(taskEl);
  }
  td.delete = (taskEl: TaskElement) => {
    const i = state.tasks.findIndex(task => task == taskEl);
    if (i !== -1) {
      state.tasks.splice(i, 1);
    }
  }
  td.sort = () => {
    state.tasks.sort((a, b) => a.getTask().lastUpdate.localeCompare(b.getTask().lastUpdate));
    td.innerHTML = '';
    td.append(...state.tasks);
  }
  td.clear = () => {
    td.innerHTML = '';
    state.tasks.length = 0;
  }
  return td;
}

function createPrevButton() {
  const button = document.createElement("button");
  button.className = "nav-btn nav-prev";
  button.innerHTML = "←";
  return button;
}
function createNextButton() {
  const button = document.createElement("button");
  button.className = "nav-btn nav-next";
  button.innerHTML = "&rarr;";
  return button;
}

function distributeTask(
  element: GridElement,
  tasks: Task[],
  rows: Row[],
  handleTaskClick: HandleTaskClick,
  handleDateTimeUpdate: (task: TaskElement) => void,
) {
  tasks.forEach((task) => {
    const regex = /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/;
    if (!regex.test(task.lastUpdate)) {
      return;
    }
    const [date, time] = task.lastUpdate.split(" ");
    const rowid = findRowId(time as string, rows);
    if (!rowid) return;
    const row = element.getRow(rowid);
    if (!row) return;
    const cell = row.getCell(date as string);
    if (cell) {
      cell.add(createTaskCard(task, handleTaskClick, handleDateTimeUpdate));
    }
  });
}
function isTimeBetween(time: string, start: string, end: string): boolean {
  return time >= start && time <= end;
}
export function findRowId(time: string, rows: Row[]): string | undefined {
  const row = rows.find((row) => isTimeBetween(time, row.start, row.end));
  return row?.key;
}
function findRow(key: string, rows: Row[]): Row | undefined {
  const row = rows.find((row) => row.key == key);
  return row;
}
export async function updateTaskDate(task: Task, date: string, time: string) {
  const lastUpdate = task.lastUpdate;
  task.lastUpdate = `${date} ${time}`;
  const response = await fetch(
    "../Tasks/task-template.php?action=updateTaskDate",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        folder: task.store,
        customerId: task.id,
        date: task.date,
        lastUpdate: `${date} ${time}`,
      }),
    },
  );
  const json = response.json();
  json.then((rs) => {
    if (!rs.success) {
      alert(rs.error);
    }
  });
  return json;
}
