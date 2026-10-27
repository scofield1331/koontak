
import { registry } from "@/service/Registry";
type Order = {
  Order: { OrderRetailer: string, Visited: string[] };
};
export function visitedPagePanel(order: Order) {
  const panel = document.createElement("div");
  panel.className = "bs-scope";
  panel.innerHTML = /* HTML */ `<div class="p-2">
    <button
      type="button"
      class="bg-color-green"
      data-bs-toggle="modal"
      data-bs-target="#visitedModal"
    >
      Visited pages
    </button>
  </div> `;
  panel.querySelector("button")?.addEventListener("click", (e) => {
    const visitedModal = registry.get('vistedModal');
    if (visitedModal) {
      visitedModal.updateList(order);
    }
  });
  return panel;
}

interface VisitedPageModal extends HTMLDivElement {
  updateList: (order: Order) => void;
}
export function modal() {
  const div = document.createElement("div") as VisitedPageModal;
  div.className = "bs-scope";
  div.innerHTML = /* HTML */ ` <div
    class="modal fade bs-scope"
    id="visitedModal"
    tabindex="-1"
    aria-labelledby="visitedModalLabel"
    aria-hidden="true"
  >
    <div class="modal-dialog">
      <div class="modal-content">
        <div class="modal-header">
          <h1 class="modal-title fs-5" id="exampleModalLabel">Visited pages</h1>
          <button
            type="button"
            class="btn-close"
            data-bs-dismiss="modal"
            aria-label="Close"
          ></button>
        </div>
        <div class="modal-body">
            <ul>
            <ul>
        </div>
        <div class="modal-footer">
          <button
            type="button"
            class="btn btn-secondary"
            data-bs-dismiss="modal"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  </div>`;
  const ul = div.querySelector("ul") as HTMLElement;
  div.updateList = (order: Order) => {
    const { Order } = order;
    const { Visited: list } = Order;
    (div.querySelector('.modal-title') as HTMLElement).innerHTML = Order.OrderRetailer ?? '';
    ul.innerHTML = "";
    if (list && list.length) {
      list.forEach((page) => {
        const li = Object.assign(document.createElement("li"), {
          innerHTML: page,
        });
        ul.append(li);
      });
    } else {
      const li = Object.assign(document.createElement("li"), {
        innerHTML: "no data found",
      });
      ul.append(li);
    }
  };
  return div;
}
