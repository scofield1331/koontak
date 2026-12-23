import { Modal } from "bootstrap";
interface DecryptCardModal extends HTMLDivElement {
  load: () => void;
  open: () => void;
}
export function DecryptCardModal() {
  const div = document.createElement("div") as DecryptCardModal;
  div.className = "bs-scope";
  div.innerHTML = /* HTML */ ` <div
    class="modal fade bs-scope"
    id="DecryptCardModal"
    tabindex="-1"
    aria-labelledby="DecryptCardModalLabel"
    aria-hidden="true"
  >
    <div class="modal-dialog modal-lg">
      <div class="modal-content">
        <div class="modal-body overflow-auto">
            <textarea class="form-control" rows="20"></textarea>
        </div>
      </div>
    </div>
  </div>`;
  const modal =
    Modal.getInstance(div.querySelector(".modal") as HTMLElement) ||
    new Modal(div.querySelector(".modal") as HTMLElement);
  const textarea = div.querySelector("textarea") as HTMLTextAreaElement;
  div.open = () => {
    modal.show();
    div.load();
  };
  div.load = async () => {
    const content = await fetchDecryptCardText();
    textarea.value = content;
  };
  return div;
}
async function fetchDecryptCardText() {
  const response = await fetch("../setting/decryptcard.txt");
  if (!response.ok) {
    return `HTTP ${response.status}: ${response.statusText}`;
  }

  return response.text();
}
