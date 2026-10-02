import { setDefaultStaff } from "./Utils";

interface StaffSelector extends HTMLDivElement {
  setList: (items: Staff[]) => void;
  getValue: () => string;
  setValue: (value: string) => void;
  getPassword: () => string;
}
type Staff = {
  name: string;
  password: string;
};
export function createStaffSelector() {
  const e = document.createElement("div") as StaffSelector;
  e.className = "staff-selector";

  let selectInput: HTMLSelectElement;
  let staffList: Staff[];
  e.setList = (list: Staff[]) => {
    render(e, list);
    staffList = list;
    selectInput = e.querySelector("select") as HTMLSelectElement;
  };
  e.addEventListener('change', e => {
    setDefaultStaff((e.target as HTMLSelectElement).value);
  })
  e.getValue = () => selectInput.value;
  e.setValue = (value: string) => (selectInput.value = value);
  e.getPassword = () => findPassword(selectInput.value, staffList);
  return e;
}
function findPassword(name: string, list: Staff[]) {
  const staff = list.find((s) => s.name == name);
  if (staff) {
    return staff.password;
  }
  return "";
}
function render(e: StaffSelector, list: Staff[]) {
  e.innerHTML = /* HTML */ `
    <div style="float:left;">Staff</div>
    <div style="float:left; margin-left: 10px;">
      <select name="OrderStaff" style="width: 100px; margin-top: 4px;">
        <option value=""></option>
        ${list
          .map(
            (staff) => `<option value="${staff.name}">${staff.name}</option>`,
          )
          .join("")}
      </select>
    </div>
    <div style="clear:both;"></div>
  `;
}
