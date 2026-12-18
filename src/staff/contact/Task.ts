declare const $: { param(data: object): string }; // jQuery is still loaded; used only to serialize POST bodies for PHP

type TaskData = { html: string };

type TaskProps = {
  staffName: string;
  task: TaskData; // response.task
  refreshMs?: number;
};

type TaskState = {
  task: TaskData;
  timer: number | undefined;
};

const REFRESH_URL = "../staff/staff-template.php?action=refreshTask";
const UPDATE_URL = "../staff/staff-template.php?action=updateWork";

async function post(url: string, data: object) {
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: $.param(data),
  });
  return res.json();
}

// jQuery's .data() parsed JSON in data-* attributes; dataset does not
const readData = (v = "") => (/^[{[]/.test(v) ? JSON.parse(v) : v);

export function Task(props: TaskProps) {
  const { staffName, refreshMs = 300000 } = props;

  const state: TaskState = {
    task: props.task,
    timer: undefined,
  };

  const root = document.createElement("div");
  root.className = "task-panel";

  // ---------- render ----------
  function render() {
    root.innerHTML = state.task.html;
  }

  // ---------- refresh ----------
  async function refresh() {
    const res = await post(REFRESH_URL, { staff: staffName });
    if (!res.success) return;
    state.task = res.task;
    render();
  }

  // ---------- toggle a step between inprogress and done ----------
  root.addEventListener("click", async (e) => {
    const des = (e.target as HTMLElement).closest<HTMLElement>(".des");
    if (!des) return;

    const status = (des.getAttribute("status") ?? "").toLowerCase();
    const next = status === "inprogress" ? "Done" : "Inprogress";
    const taskEl = des.closest<HTMLElement>(".task");

    const res = await post(UPDATE_URL, {
      staff: staffName,
      task: readData(taskEl?.dataset.task),
      index: des.getAttribute("index"),
      status: next,
    });
    if (!res.success) return;

    des.classList.remove(status);
    des.classList.add(next.toLowerCase());
    des.setAttribute("status", next.toLowerCase());
  });

  // ---------- auto refresh every 5 minutes ----------
  state.timer = window.setInterval(() => {
    if (!root.isConnected) return; // not in the page (yet), skip
    refresh();
  }, refreshMs);

  render();
  return Object.assign(root, { refresh }); // lets the tab call root.refresh()
}
