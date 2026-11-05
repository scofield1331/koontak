import "./scope.scss";
import { modal, visitedPagePanel } from "./panel";
import { registry } from "@/service/Registry";
import { BadModal } from "./BadModal";

if ((window as any).orderonline === undefined) {
  const visitedModal = modal();
  const badModal = BadModal();
  document.body.append(visitedModal);
  document.body.append(badModal);
  const orderonline = { component: { visitedPagePanel, visitedModal, badModal } };
  (window as any).orderonline = orderonline;
  registry.register("vistedModal", visitedModal);
}
