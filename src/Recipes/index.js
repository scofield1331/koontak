import { Registry } from "@/service/Registry";
import { Recipe } from "@/Object/Recipe";
import { Step } from "@/Object/Step";
import { createTotalRowElement } from "./TotalRow";
import { calculateTotal } from "./Utils";
import { Modal } from "./ImageUploader/modal";
import "./ImageUploader/ImageUploaderModal.css";
import { List } from "./List";
import { load } from "./Request";
if (!window.Component) {
  const modal = Modal();
  document.body.append(modal);
  window.Service = { Registry: new Registry() };
  window.Model = { Recipe, Step };
  window.Component = { createTotalRowElement, ImageUploaderModal: modal };
  window.Utils = { calculateTotal };
}

$(document).ready(async () => {
  const list = List();
  document.getElementById("left").append(list);
  const response = await load();
  console.log(response);

  response.recipes = _.sortBy(response.recipes, function (element) {
    return element.RecipeFormat + element.RecipeName;
  });
  list.update(response.recipes);
  window.recipesListModel.load(response);
});
