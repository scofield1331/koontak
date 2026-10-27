import { Registry } from "@/service/Registry";
import { Recipe } from "@/Object/Recipe";
import { Step } from "@/Object/Step";
import { createTotalRowElement } from "./TotalRow";
import { calculateTotal } from "./Utils";
import { Modal } from "./ImageUploader/modal";
import "./ImageUploader/ImageUploaderModal.css";
if (!window.Component) {
  const modal = Modal();
  document.body.append(modal);
  window.Service = { Registry: new Registry() };
  window.Model = { Recipe, Step };
  window.Component = { createTotalRowElement, ImageUploaderModal: modal };
  window.Utils = { calculateTotal };
}
