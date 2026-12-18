type Tab = {
  name: string;
  render: () => HTMLElement;
};

export function TabPanel(tabs: Tab[], initial = tabs[0]?.name) {
  const panel = document.createElement("div");
  panel.className = "tab-panel";
  panel.innerHTML = /* HTML */ `<nav class="tab-nav"></nav>
    <section class="tab-content"></section>`;

  const nav = panel.querySelector(".tab-nav") as HTMLElement;
  const content = panel.querySelector(".tab-content") as HTMLElement;

  const buttons = new Map<string, HTMLButtonElement>();
  const views = new Map<string, HTMLElement>();

  function select(name: string) {
    buttons.forEach((btn, n) => btn.classList.toggle("active", n === name));
    views.forEach((view, n) => (view.hidden = n !== name));
  }

  tabs.forEach((tab) => {
    const btn = document.createElement("button");
    btn.textContent = tab.name;
    btn.onclick = () => select(tab.name);
    nav.append(btn);
    buttons.set(tab.name, btn);

    const view = tab.render();
    content.append(view);
    views.set(tab.name, view);
  });
  if (initial) {
    select(initial);
  }
  return panel;
}
