import { WebLinkModal } from "./WebLinkModal";

(window as any).collection = {};
(window as any).collection = {
  components: {
    WebLinkModal: WebLinkModal(),
  },
};
document.body.append((window as any).collection.components.WebLinkModal);
