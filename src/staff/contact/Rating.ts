type RateMap = Record<string, [number | string, number | string]>;

type RatingProps = {
  rate: RateMap; // staffcontact.Rate
};

type RatingState = {
  rate: RateMap;
  total: number;
};

const toInt = (v: number | string) => parseInt(String(v)) || 0;

export function Rating(props: RatingProps) {
  const state: RatingState = {
    rate: props.rate ?? {},
    total: 0,
  };

  const root = document.createElement("div");
  root.className = "rating-panel";
  root.innerHTML = /* HTML */ `<div>Experience &amp; Productivity</div>
    <div class="total"></div>
    <table>
      <thead>
        <tr>
          <th></th>
          <th class="bonus-title">Task<br />Learn</th>
          <th class="bonus-title">Task<br />Monthly</th>
        </tr>
      </thead>
      <tbody></tbody>
    </table>`;

  const totalEl = root.querySelector(".total") as HTMLElement;
  const tbody = root.querySelector("tbody") as HTMLTableSectionElement;

  function Row(name: string, learn: number | string, monthly: number | string) {
    const tr = document.createElement("tr");
    const cells = [name, learn, monthly].map((text, i) => {
      const td = document.createElement("td");
      td.textContent = String(text);
      if (i > 0) td.className = i === 1 ? "learn" : "monthly";
      return td;
    });
    tr.append(...cells);
    return tr;
  }

  function render() {
    const entries = Object.entries(state.rate);
    state.total = entries.reduce((sum, [, [learn, monthly]]) => sum + toInt(learn) + toInt(monthly), 0);
    totalEl.textContent = String(state.total);
    tbody.replaceChildren(...entries.map(([name, [learn, monthly]]) => Row(name, learn, monthly)));
  }

  render();
  return root;
}