import { registry } from "@/service/Registry";
import { Recipe } from "@/Object/Recipe";
import { Step } from "@/Object/Step";
import { createTotalRowElement } from "./TotalRow";
import { calculateTotal } from "./Utils";
import { Modal } from "./ImageUploader/modal";
import "./ImageUploader/ImageUploaderModal.css";
import { List } from "./List";
import { load } from "./Request";
import { PurchaseButton } from "./PurchaseButton";
import $ from "jquery";
if (!window.Component) {
  const modal = Modal();
  document.body.append(modal);
  window.Service = { Registry: registry };
  window.Model = { Recipe, Step };
  window.Component = { createTotalRowElement, ImageUploaderModal: modal, PurchaseButton };
  window.Utils = { calculateTotal };
}
$(document).ready(async () => {
  const list = List();
  document.getElementById("left").append(list);
  const response = await load();

  response.recipes = _.sortBy(response.recipes, function (element) {
    return element.RecipeFormat + element.RecipeName;
  });
  list.update(response.recipes);
  window.recipesListModel.load(response);
});