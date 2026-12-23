import { renderExpirationDatPanel } from "./ExpirationDatePanel";
// import { renderMarkupOptionPanel } from "./MarkupOptionPanel";
import { DecryptCardModal } from "./TextViewModal";
import { createStateManager } from "./AddressStatePanel";
import "@/shared/scope.scss";
const decryptCardModal = DecryptCardModal();
window.settingPage = {
  component: { decryptCardModal },
};
document.body.append(decryptCardModal);
fetch("../setting/setting-template.php?action=load")
  .then((res) => res.json())
  .then((data) => {
    window.inventoryListModel.load(data);
    renderExpirationDatPanel(data.setting, data.formats);
    const addressStates = data.addressStates;
    window.settingPage.component.stateManager = createStateManager(document.getElementById("AddressStatePanel"), {
      data: addressStates,
    });
  });
