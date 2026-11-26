interface WebLinkModal extends HTMLDivElement {
  updateLink: (links: string[]) => void;
  getValue: () => string[];
}
interface Link extends HTMLDivElement {
  getValue: () => string;
}
type WebLinkModalState = {
  links: Link[];
};
export function WebLinkModal() {
  const state: WebLinkModalState = {
    links: [],
  };
  const e = document.createElement("div") as WebLinkModal;
  e.innerHTML = /* HTML */ `
    <div
      class="modal fade"
      id="WebLinkModal"
      tabindex="-1"
      aria-labelledby="WebLinkModalLabel"
      aria-hidden="true"
    >
      <div class="modal-dialog">
        <div class="modal-content">
          <div class="modal-header">
            <h1 class="modal-title fs-5" id="WebLinkModalLabel">
              add Web Link
            </h1>
            <button
              type="button"
              class="btn-close"
              data-bs-dismiss="modal"
              aria-label="Close"
            ></button>
          </div>
          <div class="modal-body"></div>
          <div class="modal-footer">
            <button
              type="button"
              class="btn btn-secondary"
              data-bs-dismiss="modal"
            >
              Close
            </button>
            <button type="button" class="btn btn-primary save">Add</button>
          </div>
        </div>
      </div>
    </div>
  `;
  const modalBody = e.querySelector(".modal-body") as HTMLDivElement;
  const saveBtn = e.querySelector(".save") as HTMLButtonElement;
  e.updateLink = (links: string[]) => {
    if (!Array.isArray(links)) links = [];
    modalBody.innerHTML = "";
    state.links = [];
    links.forEach((link) => {
      const linkEl = Link(link);
      state.links.push(linkEl);
      modalBody.append(linkEl);
    });
    const emptyLink = Link("");
    modalBody.append(emptyLink);
    state.links.push(emptyLink);
  };
  e.getValue = () => {
    console.log(state.links);
    return state.links
      .map((link) => {
        return link.getValue();
      })
      .filter((link) => link.trim() != "");
  };
  saveBtn.addEventListener("click", () => {
    const links = e.getValue();
    console.log("save", links);
    e.updateLink(links);
    e.dispatchEvent(new CustomEvent("save", { detail: { links } }));
  });
  return e;
}

function Link(link: string) {
  const state = {
    link: link,
  };
  const div = document.createElement("div") as Link;
  div.className = "d-flex mb-1";
  div.innerHTML = /* HTML */ `
    <input type="text" class="form-control weblink-input" value="${link}" />
    <a href="${link}" target="_blank" class="btn btn-default">Link</a>
  `;
  const input = div.querySelector("input") as HTMLInputElement;
  const a = div.querySelector("a") as HTMLAnchorElement;

  input.addEventListener("change", (e) => {
    const value = input.value;
    a.setAttribute("href", value);
    state.link = value;
  });
  div.getValue = () => state.link;
  return div;
}
