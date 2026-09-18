import { loading, Staff } from ".";
import { TaskElement } from "./task";
interface Modal extends HTMLDivElement {
  showLoading: () => void;
  hide: () => void;
  update: (html: string) => void;
  setTask: (task: TaskElement) => void;
  getTask: () => TaskElement | null;
}
type modalState = {
  currentTask: TaskElement | null;
};
export function createModal() {
  const state: modalState = {
    currentTask: null,
  };
  const div = document.createElement("div") as Modal;
  div.hidden = true;
  div.innerHTML = /* HTML */ ` <div class="task-modal-overlay" hidden>
    <div class="task-modal">
      <button type="button" class="task-modal-close" aria-label="Close">
        ×
      </button>
      <div id="detail" class="task-content view"></div>
    </div>
  </div>`;
  const contentEl = div.querySelector(".task-content") as HTMLDivElement;
  const closeBtn = div.querySelector("button") as HTMLButtonElement;
  closeBtn.addEventListener("click", (e) => {
    div.hide();
  });
  div.addEventListener("click", (e) => {
    if (!div.querySelector(".task-modal")?.contains(e.target as Node)) {
      div.hide();
    }
  });
  div.showLoading = () => {
    div.hidden = false;
    contentEl.innerHTML = "";
    contentEl.append(loading);
  };
  div.hide = () => {
    div.hidden = true;
    state.currentTask = null;
  };
  div.setTask = (taskEl: TaskElement) => {
    state.currentTask = taskEl;
  };
  div.getTask = () => {
    return state.currentTask;
  };
  div.update = (html: string) => {
    contentEl.innerHTML = html;
  };
  return div;
}

export function createStaffElement(staffs: Staff[]) {
  const e = document.createElement("select");
  e.name = "staff";
  e.innerHTML = /* HTML */ ` <option value="">---</option>
    ${staffs
      .map(
        (staff) =>
          /* HTML */ `<option value="${staff.password}">${staff.name}</option>`,
      )
      .join("")}`;
  return e;
}
