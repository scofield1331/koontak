import { Modal } from "bootstrap";
type BadCustomerRequest = {
  fileName: string;
  OrderDate: string;
  Name: string;
  Street: string;
  Zipcode: string;
  Email: string;
  Phone: string;
  Note: string;
};
type BadCustomer = {
  Email: string;
  Phone: string;
  Name: string;
  Street: string;
  Zipcode: string;
  Note: string;
  BadStatus?: {
    color: string;
  };
};
type BadModalState = {
  badCustomerRequest: BadCustomerRequest | null;
  element: HTMLElement | null;
};
interface BadModal extends HTMLDivElement {
  load: (badCustomer: BadCustomerRequest, element: HTMLElement) => void;
  open: () => void;
}
export function BadModal() {
  const state: BadModalState = {
    badCustomerRequest: null,
    element: null,
  };
  const div = document.createElement("div") as BadModal;
  div.className = "bs-scope";
  div.innerHTML = /* HTML */ ` <div
    class="modal fade bs-scope"
    id="badModal"
    tabindex="-1"
    aria-labelledby="visitedModalLabel"
    aria-hidden="true"
  >
    <div class="modal-dialog modal-lg">
      <div class="modal-content">
        <div class="modal-body overflow-auto"></div>
      </div>
    </div>
  </div>`;
  const modal =
    Modal.getInstance(div.querySelector(".modal") as HTMLElement) ||
    new Modal(div.querySelector(".modal") as HTMLElement);
  const modalBody = div.querySelector(".modal-body") as HTMLDivElement;
  let nameInput: HTMLInputElement,
    streetInput: HTMLInputElement,
    zipcodeInput: HTMLInputElement,
    noteInput: HTMLInputElement,
    emailInput: HTMLInputElement,
    phoneInput: HTMLInputElement;
  div.open = () => {
    modal.show();
  };
  div.load = async (
    badCustomerRequest: BadCustomerRequest,
    element: HTMLElement,
  ) => {
    state.badCustomerRequest = badCustomerRequest;
    state.element = element;
    modalBody.innerHTML = "";
    const response = await fetchBadCustomers(badCustomerRequest);
    if (!response.success) {
      alert(response.error);
    }
    modalBody.append(
      Table(response.badCustomer, response.badCustomers, handleSaveClick),
    );
    nameInput = div.querySelector("[name=name]") as HTMLInputElement;
    streetInput = div.querySelector("[name=street]") as HTMLInputElement;
    zipcodeInput = div.querySelector("[name=zipcode]") as HTMLInputElement;
    emailInput = div.querySelector("[name=email]") as HTMLInputElement;
    phoneInput = div.querySelector("[name=phone]") as HTMLInputElement;
    noteInput = div.querySelector("[name=note]") as HTMLInputElement;
  };
  const handleSaveClick = async () => {
    if (state.badCustomerRequest === null) {
      alert("request invalid");
      return;
    }
    const request: BadCustomerRequest = state.badCustomerRequest;
    request.Name = nameInput.value;
    request.Street = streetInput.value;
    request.Zipcode = zipcodeInput.value;
    request.Email = emailInput.value;
    request.Phone = phoneInput.value;
    request.Note = noteInput.value;
    modal.hide();
    console.log("hide", modal);
    const response = await addBadCustomer(request);
    if (!response.success) {
      alert(response.error);
    }
    if (state.element === null) {
      return;
    }
    state.element
      .querySelector(".addresses-col")
      ?.setAttribute("class", "col addresses-col error");
  };
  return div;
}
async function addBadCustomer(request: BadCustomerRequest) {
  const response = await fetch(
    "../retail/customer-template.php?action=addToBadCustomer",
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(request),
    },
  );
  return response.json();
}
async function fetchBadCustomers(badCustomer: BadCustomerRequest) {
  const response = await fetch(
    "../retail/customer-template.php?action=searchBadCustomer",
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(badCustomer),
    },
  );
  return response.json();
}
function Table(
  pageCustomer: BadCustomer,
  jsonCustomers: BadCustomer[],
  handleSaveClick: () => void,
) {
  const table = document.createElement("table");
  table.className = "table table-bordered border-dark align-middle mb-3";
  table.innerHTML = /* HTML */ `
    <thead>
      <tr>
        <th class="p-0" style="width:12%">
          <button
            type="button"
            class="btn btn-primary btn-sm w-100 rounded-0 fw-normal save"
          >
            ADD
          </button>
        </th>
        <th>page</th>
        ${jsonCustomers
          .map((c) => {
            return `<th class="${c.BadStatus?.color}">json</th>`;
          })
          .join("")}
      </tr>
    </thead>
    <tbody>
      <tr>
        <th scope="row" class="fw-normal">Name</th>
        <td class="p-0">
          <input
            type="text"
            name="name"
            value="${pageCustomer.Name}"
            class="form-control form-control-sm rounded-0 border-0 text-primary"
          />
        </td>
        ${jsonCustomers
          .map((c) => {
            return `<td class="${c.BadStatus?.color}">${c.Name}</td>`;
          })
          .join("")}
      </tr>
      <tr>
        <th scope="row" class="fw-normal">Street</th>
        <td class="p-0">
          <input
            type="text"
            name="street"
            value="${pageCustomer.Street}"
            class="form-control form-control-sm rounded-0 border-0 text-primary"
          />
        </td>
        ${jsonCustomers
          .map((c) => {
            return `<td class="${c.BadStatus?.color}">${c.Street}</td>`;
          })
          .join("")}
      </tr>
      <tr>
        <th scope="row" class="fw-normal">Zipcode</th>
        <td class="p-0">
          <input
            type="text"
            name="zipcode"
            value="${pageCustomer.Zipcode}"
            class="form-control form-control-sm rounded-0 border-0 text-primary"
          />
        </td>
        ${jsonCustomers
          .map((c) => {
            return `<td class="${c.BadStatus?.color}">${c.Zipcode}</td>`;
          })
          .join("")}
      </tr>
      <tr>
        <th scope="row" class="fw-normal">email</th>
        <td class="p-0">
          <input
            type="email"
            name="email"
            value="${pageCustomer.Email}"
            class="form-control form-control-sm rounded-0 border-0 text-primary"
          />
        </td>
        ${jsonCustomers
          .map((c) => {
            return `<td class="${c.BadStatus?.color}">${c.Email}</td>`;
          })
          .join("")}
      </tr>
      <tr>
        <th scope="row" class="fw-normal">phone</th>
        <td class="p-0">
          <input
            type="tel"
            name="phone"
            value="${pageCustomer.Phone}"
            class="form-control form-control-sm rounded-0 border-0 text-primary"
          />
        </td>
        ${jsonCustomers
          .map((c) => {
            return `<td class="${c.BadStatus?.color}">${c.Phone}</td>`;
          })
          .join("")}
      </tr>
      <tr>
        <th scope="row" class="fw-normal">note</th>
        <td class="p-0">
          <input
            type="text"
            name="note"
            value="${pageCustomer.Note}"
            class="form-control form-control-sm rounded-0 border-0 text-primary"
          />
        </td>
        ${jsonCustomers
          .map((c) => {
            return `<td class="${c.BadStatus?.color}">${c.Note}</td>`;
          })
          .join("")}
      </tr>
    </tbody>
  `;
  table.querySelector(".save")?.addEventListener("click", (e) => {
    handleSaveClick();
  });
  return table;
}
