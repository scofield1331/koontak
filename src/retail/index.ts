import "./scope.scss";
import { modal, visitedPagePanel } from "./panel";
import { registry } from "@/service/Registry";

if ((window as any).orderonline === undefined) {
  import(/* webpackMode: "eager" */ "bootstrap/js/dist/modal");
  const visitedModal = modal();
  document.body.append(visitedModal);
  const orderonline = { component: { visitedPagePanel, visitedModal } };
  (window as any).orderonline = orderonline;
  registry.register("vistedModal", visitedModal);
}
