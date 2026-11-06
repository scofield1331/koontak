type Recipe = {
  RecipeFormat: string;
  RecipeName: string;
};
interface List extends HTMLDivElement {
  update: (list: Recipe[]) => void;
}
interface Item extends HTMLDivElement {
  getFormat: () => string;
  getRecipeName: () => string;
}
export function List() {
  const list = document.createElement("div") as List;
  list.className = "recipe-list overflow-auto";
  list.update = (recipes: Recipe[]) => {
    recipes.forEach((recipe, index) => {
      list.append(Item(recipe, index));
    });
  };
  return list;
}

function Item(recipe: Recipe, index: number) {
  const state = {
    recipe: recipe,
    index: index,
  };
  const item = document.createElement("div") as Item;
  item.className = `recipe-item row-${recipe.RecipeFormat} cursor-pointer`;
  item.innerHTML = /* HTML */ `
    <div class="p-1 border">${recipe.RecipeFormat} - ${recipe.RecipeName}</div>
  `;
  item.getFormat = () => state.recipe.RecipeFormat;
  item.getRecipeName = () => state.recipe.RecipeName;
  item.addEventListener("click", (e) => {
    (window as any).recipesListModel.render(state.index);
  });
  return item;
}
