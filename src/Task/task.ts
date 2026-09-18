export type Task = {
  name: string;
  id: string;
  folder: string;
  retailer: string;
  title: string;
  date: string;
  store: string;
  lastUpdate: string;
  status: string;
  staff: string;
};
export interface TaskElement extends HTMLDivElement {
  getTask: () => Task;
  update: () => void;
  move: () => void;
}
export type HandleTaskClick = (task: TaskElement) => void;
export function createTaskCard(
  task: Task,
  handleTaskClick: HandleTaskClick,
  handleDateTimeUpdate: (taskEl: TaskElement) => void,
) {
  var el = document.createElement("div") as TaskElement;
  el.className = `task-card ${task.status}`;
  //task-card Process AddToStock AddToShip AddToShop Ordered StandBy
  const dateEl = createDateElement(task);
  const staffEl = createStaffElement(task);
  el.innerHTML += /* HTML */ `
    <div style="display: flex; justify-content: space-between">
      <template id="date"></template>
      <template id="staff"></template>
    </div>
    <div class="task-title">${task.name}</div>
    <div class="task-title">${task.title}</div>
  `;
  el.querySelector("#date")?.replaceWith(dateEl);
  el.querySelector("#staff")?.replaceWith(staffEl);
  el.getTask = () => task;
  el.update = () => {
    dateEl.innerHTML = task.lastUpdate.split(" ")?.[1] ?? "";
    staffEl.innerHTML = task.staff;
    el.className = `task-card ${task.status}`;
  };
  el.move = () => {
    handleDateTimeUpdate(el);
  };

  el.addEventListener("click", (e) => {
    handleTaskClick(e.currentTarget as TaskElement);
  });
  return el;
}

function createDateElement({ lastUpdate }: { lastUpdate: string }) {
  const e = document.createElement("div");
  e.className = "task-title";
  e.innerHTML = lastUpdate.split(" ")?.[1] ?? "";
  return e;
}

function createStaffElement({ staff }: { staff: string }) {
  const e = document.createElement("div");
  e.className = "task-title";
  e.innerHTML = staff;
  return e;
}
