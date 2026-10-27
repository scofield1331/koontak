import { createDupModal } from "./DupModal";
import './dup-modal.css'
import "@/retail/scope.scss";
import { modal, visitedPagePanel } from "@/retail/panel";
import { registry } from "@/service/Registry";

if ((window as any).bodiforbusiness === undefined) {
  import(/* webpackMode: "eager" */ "bootstrap/js/dist/modal");
  const visitedModal = modal();
  document.body.append(visitedModal);
  const bodiforbusiness = { component: { createDupModal, visitedPagePanel, visitedModal } };
  (window as any).bodiforbusiness = bodiforbusiness;
  registry.register('vistedModal', visitedModal);
}
