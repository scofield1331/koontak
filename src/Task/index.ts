import { CellElement, createScheduleGrid, findRowId, GridElement } from "./table";
import "./TasksContainer.css";
import { Task, TaskElement } from "./task";
import { createModal, createStaffElement } from "./modal";
import { TaskProduction } from "./taskProduction";

type DateInWeek = {
  key: string;
  label: string;
};
export type Staff = {
  name: string;
  password: string;
};
type Week = {
  dates: DateInWeek[];
  tasks: Task[];
};
type loadSuccessResponse = {
  success: true;
  staffs: Staff[];
  tasks: Task[];
};
type errorResponse = {
  success: false;
  error: string;
};
type loadResponse = loadSuccessResponse | errorResponse;
const url = "../Tasks/task-template.php";
const dates: DateInWeek[] = getWeekDates().map((date) => ({
  key: toDateKey(date),
  label: getDayLabel(date),
}));
const weeks: Week[] = [{ dates, tasks: [] }];
let currentWeek = 0;
const timeSlots = [
  { key: "1", start: "09:00:00", end: "10:59:59", label: "Morning" },
  { key: "2", start: "11:00:00", end: "12:59:59", label: "Midday" },
  { key: "3", start: "13:00:00", end: "14:59:59", label: "Afternoon" },
  { key: "4", start: "15:00:00", end: "17:00:00", label: "Evening" },
];

async function load(week: Week): Promise<loadResponse> {
  return new Promise((resolve, reject) => {
    $.ajax({
      method: "POST",
      dataType: "json",
      url: "../Tasks/task-template.php",
      data: {
        action: "load",
        from: week.dates[0]?.key,
        to: week.dates[week.dates.length - 1]?.key,
      },
      success: (data) => resolve(data),
      error: (xhr, status, err) => reject(err),
    });
  });
}
const modal = createModal();

let staffSelect;
export const loading = createLoadingElement();
const grid = createScheduleGrid(
  dates,
  timeSlots,
  handlePrevClick,
  handleNextClick,
  handleTaskClick,
  handleDateTimeUpdate,
);
const taskProduction = new TaskProduction(modal, grid);
$(document).ready(function () {
  document.getElementById("TasksContainer")?.append(modal);
  document.getElementById("TasksContainer")?.append(grid);
  taskProduction.setEvent();
  loadWeek(grid, weeks[currentWeek] as Week);
});
function handlePrevClick() {
  shilfPrevWeek();
}
function handleNextClick() {
  shilfNextWeek();
}
function handleDateTimeUpdate(taskEl: TaskElement) {
  const task = taskEl.getTask();
  const source = taskEl.closest('.day-cell') as CellElement;
  source.delete(taskEl);
  const regex = /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/;
  if (!regex.test(task.lastUpdate)) {
    alert(`date invalid: ${task.lastUpdate}`);
    return;
  }
  const [date, time] = task.lastUpdate.split(" ") as [string, string];
  const datesInWeek = weeks[currentWeek]?.dates as DateInWeek[];
  const monday = datesInWeek[0] as DateInWeek;
  const friday = datesInWeek[datesInWeek.length - 1] as DateInWeek;
  if (monday.key <= date && date <= friday.key) {
    const rowid = findRowId(time as string, timeSlots);
    if (!rowid) return;
    const row = grid.getRow(rowid);
    if (!row) return;
    const cell = row.getCell(date as string);
    if (cell) {
      cell.add(taskEl);
      cell.sort();
    }
  } else {
    taskEl.remove();
    const week = weeks[currentWeek] as Week;
    const i = week.tasks.findIndex((t) => t === task);
    if (i !== undefined) {
      week.tasks.splice(i, 1);
    }
    for (const week of weeks) {
      const monday = week.dates[0] as DateInWeek;
      const friday = week.dates[week.dates.length - 1] as DateInWeek;
      if (monday.key <= date && date <= friday.key) {
        week.tasks.push(task);
        break;
      }
    }
  }
}
function handleTaskClick(taskEl: TaskElement) {
  const task = taskEl.getTask();
  modal.setTask(taskEl);
  modal.showLoading();
  $.ajax({
    method: "POST",
    dataType: "json",
    url: url,
    data: {
      action: "loadOrder",
      data: {
        folder: task.folder,
        customerID: task.id,
        date: task.date,
      },
    },
  }).done((response) => {
    if (response.success) {
      taskProduction.updateOrder(response);
    } else {
      alert(response.error);
    }
  });
}
function updateGrid(grid: GridElement, week: Week) {
  grid.clear();
  grid.updateHeader(week.dates);
  grid.distributeTask(week.tasks);
}
function loadWeek(grid: GridElement, week: Week) {
  grid.showLoading();
  load(week).then((response) => {
    grid.hideLoading();
    if (response.success) {
      if (!taskProduction.staffs) {
        taskProduction.assignStaff = $(createStaffElement(response.staffs));
        taskProduction.staffs = response.staffs;
      }
      week.tasks = response.tasks;
      updateGrid(grid, week);
    } else {
      alert(response.error);
    }
  });
}
function shilfPrevWeek() {
  if (currentWeek == 0) {
    const firstCurrentWeekDate = weeks[currentWeek]?.dates[0];
    if (!firstCurrentWeekDate) {
      throw `No week data at index ${currentWeek}`;
    }
    const prevMonday = parseLocalDate(firstCurrentWeekDate.key);
    prevMonday.setDate(prevMonday.getDate() - 7);
    const dates: DateInWeek[] = getWeekDates(prevMonday).map((date) => ({
      key: toDateKey(date),
      label: getDayLabel(date),
    }));
    weeks.unshift({ dates, tasks: [] });
    loadWeek(grid, weeks[currentWeek] as Week);
  } else {
    currentWeek -= 1;
    const week = weeks[currentWeek];
    if (!week) {
      alert(`week index ${currentWeek} not valid`);
      return;
    }
    updateGrid(grid, week);
  }
}
function shilfNextWeek() {
  if (currentWeek == weeks.length - 1) {
    const firstCurrentWeekDate = weeks[currentWeek]?.dates[0];
    if (!firstCurrentWeekDate) {
      throw `No week data at index ${currentWeek}`;
    }
    const nextMonday = parseLocalDate(firstCurrentWeekDate.key);
    nextMonday.setDate(nextMonday.getDate() + 7);
    const dates: DateInWeek[] = getWeekDates(nextMonday).map((date) => ({
      key: toDateKey(date),
      label: getDayLabel(date),
    }));
    weeks.push({ dates, tasks: [] });
    currentWeek += 1;
    loadWeek(grid, weeks[currentWeek] as Week);
  } else {
    currentWeek += 1;
    const week = weeks[currentWeek];
    if (!week) {
      alert(`week index ${currentWeek} not valid`);
      return;
    }
    updateGrid(grid, week);
  }
}
function parseLocalDate(dateStr: string): Date {
  const [year, month, day] = dateStr.split("-").map(Number);
  return new Date(year as number, (month as number) - 1, day); // month - 1: JS Date months are 0-indexed
}
function getWeekDates(referenceDate: Date = new Date()): Date[] {
  const dayOfWeek = referenceDate.getDay(); // 0 = Sun, 1 = Mon, ..., 6 = Sat

  // Days to subtract to get back to Monday.
  // Sunday (0) is treated as "6 days after Monday" for this purpose.
  const diffToMonday = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;

  const monday = new Date(referenceDate);
  monday.setDate(referenceDate.getDate() + diffToMonday);
  monday.setHours(0, 0, 0, 0);

  const dates: Date[] = [];
  for (let i = 0; i < 5; i++) {
    // Mon..Sat = 6 days
    const d = new Date(monday);
    d.setDate(monday.getDate() + i);
    dates.push(d);
  }

  return dates;
}
function toDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}
function getDayLabel(date: Date): string {
  const labels = [
    "Sunday",
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
  ];
  return labels[date.getDay()] as string;
}

function createLoadingElement() {
  const span = document.createElement("span");
  span.className = "nav-spinner";
  return span;
}
