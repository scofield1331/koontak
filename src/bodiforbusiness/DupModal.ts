interface DupModal extends HTMLDialogElement {
  show: () => void;
  fetch: () => void;
}
type Store = {
  name: string;
  customers: string[];
};
type DupModalState = {
  list: Store[];
};
export function createDupModal(htmlElementOrder: HTMLElement, fromStore: string, FromFileName: string) {
  const state: DupModalState = {
    list: [],
  };
  const modal = document.createElement("dialog") as DupModal;
  modal.id = "dup-modal";
  modal.className = "sc-modal";
  modal.innerHTML = /* HTML */ ` <form
    method="dialog"
    class="sc-form"
    id="sc-form"
  >
    <h2 id="sc-title">Choose store and customer</h2>

    <label class="sc-field">
      <span>Store</span>
      <select class="store" required>
        <option value="">Select a store</option>
      </select>
    </label>

    <label class="sc-field">
      <span>Customer</span>
      <select class="customer" required>
        <option value="">Select a customer</option>
      </select>
    </label>

    <div class="sc-actions">
      <button type="button" class="sc-cancel">Cancel</button>
      <button type="submit" class="sc-confirm">Confirm</button>
    </div>
  </form>`;
  const cancel = modal.querySelector(".sc-cancel");
  const confirm = modal.querySelector(".sc-confirm");
  const storeSelector = modal.querySelector(".store") as HTMLSelectElement;
  const customerSelector = modal.querySelector(
    ".customer",
  ) as HTMLSelectElement;
  storeSelector.addEventListener("change", (e) => {
    updateCustomerSelector((e.target as HTMLSelectElement).value);
  });
  const updateCustomerSelector = (customerName: string) => {
    for (const store of state.list) {
      if (store.name == customerName) {
        customerSelector.innerHTML = "";
        store.customers.forEach((customer) => {
          const option = new Option(customer, customer);
          customerSelector.append(option);
        });
        break;
      }
    }
  };
  cancel?.addEventListener("click", (e) => {
    modal.close();
  });
  confirm?.addEventListener("click", () => {
    const store = storeSelector.value;
    const customer = customerSelector.value;
    (window as any).retailOrderListModel.DublicateOrder(htmlElementOrder, store, customer);
  });
  modal.show = () => {
    document.body.append(modal);
    modal.showModal();
  };
  modal.fetch = async () => {
    const json = await getStoreList();
    if (json.success) {
      state.list = json.list;
      storeSelector.innerHTML = "";
      state.list.forEach((store) => {
        const option = new Option(store.name, store.name);
        storeSelector.append(option);
      });
      storeSelector.value = fromStore;
      updateCustomerSelector(storeSelector.value);
      customerSelector.value = FromFileName;
    } else {
      alert(json.error);
    }
  };
  return modal;
}

export async function getStoreList() {
  const rs = await fetch(
    "../bodiforbusiness/retail/order-template.php?action=getStoreList",
  );
  const json = rs.json();
  return json;
}
