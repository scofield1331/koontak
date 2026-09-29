import Sortable, { SortableEvent } from "sortablejs";
import { createTaskCard, Task, TaskElement, HandleTaskClick } from "./task";
import { loading } from "./index";
import { DateTime } from "luxon";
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
  add: (taskEl: TaskElement, index?: number) => void;
  delete: (taskEl: TaskElement) => void;
  clear: () => void;
  getTask: () => TaskElement[];
}
type HandleTaskMove = (
  cell: CellElement,
  taskEl: TaskElement,
  event: SortableEvent,
) => void;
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
};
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
  const grid = document.createElement("div") as GridElement;
  grid.className = "grid";
  grid.innerHTML = /* HTML */ `
    <div class="prev">
      <template id="prev"></template>
    </div>
    <template id="table"></template>
    <div class="next">
      <template id="next"></template>
    </div>
  `;
  const table = document.createElement("table");
  table.className = "schedule";
  table.innerHTML = /* HTML */ `
    <thead>
      <tr></tr>
    </thead>
    <tbody></tbody>
  `;
  grid.querySelector("#table")?.replaceWith(table);
  const handleTaskMove: HandleTaskMove = async (
    cell: CellElement,
    taskEl: TaskElement,
    event: SortableEvent,
  ) => {
    const rowid = cell.getRowId();
    const date = cell.getColId();
    const row = findRow(rowid, rows);
    if (!row) return;
    let time = "";
    if (event.newIndex === undefined) {
      alert("new index is undefined");
      return;
    }
    if (event.newIndex > 0) {
      const lasupdate = (
        (event.target as CellElement).getTask()[
          event.newIndex - 1
        ] as TaskElement
      ).getTask().lastUpdate;
      const dt = DateTime.fromSQL(lasupdate);
      time = dt.plus({ seconds: 1 }).toFormat("HH:mm:ss");
    } else {
      time = row?.start;
    }
    const taskList: updateTask[] = [];
    taskList.push({
      task: taskEl,
      datetime: `${date} ${time}`,
    });
    shiftTask(
      taskList,
      Array.from(event.target.children).slice(
        event.newIndex + 1,
      ) as TaskElement[],
      time,
      row?.end,
    );
    grid.showLoading();
    const response = await updateTaskDate(taskList);
    grid.hideLoading();
    if (response.success) {
      taskList.forEach((record) => {
        const taskEl = record.task;
        const task = taskEl.getTask();
        task.lastUpdate = record.datetime;
        taskEl.update();
      });
      cell.add(taskEl, event.newIndex);
      console.log(cell, cell.getTask());
    }
  };
  rows.forEach((row) => {
    const rowElement = createRow(row, columns, handleTaskMove);
    state.rows[row.key] = rowElement;
    grid.querySelector("tbody")?.append(rowElement);
  });
  const prevBtn = createPrevButton();
  const nextBtn = createNextButton();
  grid.querySelector("#prev")?.replaceWith(prevBtn);
  console.log(grid.querySelector("#next"), nextBtn);
  grid.querySelector("#next")?.replaceWith(nextBtn);

  prevBtn.addEventListener("click", (e) => handlePrevClick());
  nextBtn.addEventListener("click", (e) => handleNextClick());

  grid.getRow = (rowid: string) => state.rows[rowid];
  grid.distributeTask = (tasks: Task[]) =>
    distributeTask(grid, tasks, rows, handleTaskClick, handleDateTimeUpdate);
  grid.clear = () => {
    for (const rowKey in state.rows) {
      const row = state.rows[rowKey];
      row?.clear();
    }
  };
  grid.updateHeader = (columns: Column[]) => {
    grid.querySelectorAll("th").forEach((th) => th.remove());
    const headers = columns.map((column) => {
      const th = document.createElement("th");
      th.innerHTML = /* HTML */ `
        <span class="day-name">${column.label}</span
        ><span class="day-date">${column.key}</span>
      `;
      return th;
    });
    table.querySelector("thead tr")?.append(...headers);
    for (const rowKey in state.rows) {
      const row = state.rows[rowKey];
      row?.updateColumns(columns);
    }
  };
  grid.showLoading = () => {
    grid.classList.add("is-loading");
  };
  grid.hideLoading = () => {
    loading.remove();
    grid.classList.remove("is-loading");
  };
  return grid;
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
    state.cells.forEach((cell) => cell.clear());
  };
  return tr;
}

function createCell(row: Row, column: Column, handleTaskMove: HandleTaskMove) {
  const state: CellState = {
    row: row,
    column: column,
    tasks: [],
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
      handleTaskMove(cell, taskCard, evt);
    },
    onUpdate: function (evt) {
      const cell = evt.target as CellElement;
      const taskCard = evt.item as TaskElement;
      const item = cell.getTask().splice(evt.oldIndex as number, 1);
      cell.getTask().splice(evt.newIndex as number, 0, ...item);
      console.log("move", cell.getTask());
      handleTaskMove(cell, taskCard, evt);
    },
  });
  td.getRowId = () => state.row.key;
  td.getColId = () => state.column.key;
  td.updateColumn = (column: Column) => {
    state.column = column;
  };
  td.add = (taskEl: TaskElement, index?: number) => {
    const i = state.tasks.findIndex((task) => task == taskEl);
    if (i !== -1) {
      state.tasks.splice(i, 1);
    }
    if (index !== undefined && index < state.tasks.length) {
      state.tasks[index]?.before(taskEl);
      state.tasks.splice(index, 0, taskEl);
    } else {
      state.tasks.push(taskEl);
      td.append(taskEl);
    }
  };
  td.delete = (taskEl: TaskElement) => {
    const i = state.tasks.findIndex((task) => task == taskEl);
    if (i !== -1) {
      state.tasks.splice(i, 1);
    }
  };
  td.sort = () => {
    state.tasks.sort((a, b) =>
      a.getTask().lastUpdate.localeCompare(b.getTask().lastUpdate),
    );
    td.innerHTML = "";
    td.append(...state.tasks);
  };
  td.clear = () => {
    td.innerHTML = "";
    state.tasks.length = 0;
  };
  td.getTask = () => state.tasks;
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
export async function updateTaskDate(
  taskList: updateTask[],
  action = "updateTaskDate",
) {
  const payload = taskList.map((updateTask) => {
    const task = updateTask.task.getTask();
    return {
      folder: task.store,
      customerId: task.id,
      date: task.date,
      lastUpdate: updateTask.datetime,
    };
  });
  const response = await fetch(`../Tasks/task-template.php?action=${action}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });
  const json = response.json();
  json.then((rs) => {
    if (!rs.success) {
      alert(rs.error);
    }
  });
  return json;
}
type updateTask = {
  task: TaskElement;
  datetime: string;
};
function shiftTask(
  taskList: updateTask[],
  taskEls: TaskElement[],
  time: string,
  threshold: string,
) {
  if (!taskEls.length) return;
  if (time >= threshold) return;
  let firstmatch = -1;
  let nextTime;
  for (let i = 0; i < taskEls.length; i++) {
    const taskEl = taskEls[i] as TaskElement;
    const task = taskEl.getTask();
    const dt = DateTime.fromSQL(task.lastUpdate);
    const lastUpdateTime = dt.toFormat("HH:mm:ss");
    if (lastUpdateTime == time) {
      if (firstmatch === -1) {
        firstmatch = i;
      }
      const datetime = dt.plus({ seconds: 1 }).toFormat("yyyy-MM-dd HH:mm:ss");
      nextTime = dt.plus({ seconds: 1 }).toFormat("HH:mm:ss");
      taskList.push({
        task: taskEl,
        datetime: datetime,
      });
      break;
    }
  }
  if (firstmatch !== -1 && nextTime) {
    shiftTask(taskList, taskEls.slice(firstmatch + 1), nextTime, threshold);
  }
}
