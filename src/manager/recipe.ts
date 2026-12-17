type Recipe = {
  recipes: string[];
  ingredients: string[];
};
interface RecipePanel extends HTMLDivElement {
  update: (recipe: Recipe) => void;
  fetch: (productName: string) => Promise<Recipe>;
}
export function RecipePanel() {
  const div = document.createElement("div") as RecipePanel;
  div.update = (recipe) => {
    div.innerHTML = /* HTML */ `
      <div>
        Recipes:
        ${recipe.recipes.length
          ? /* HTML */ `<ul>
              ${recipe.recipes.map((v) => `<li>${v}</li>`).join("")}
            </ul>`
          : "None"}
      </div>
      <div>
        ingredients:
        ${recipe.ingredients.length
          ? /* HTML */ `<ul>
              ${recipe.ingredients.map((v) => `<li>${v}</li>`).join("")}
            </ul>`
          : "None"}
      </div>
    `;
  };
  div.fetch = async (productName: string) => {
    div.innerHTML = 'loading...';
    const defaultValue = {
      recipes: [],
      ingredients: [],
    };
    const response = await fetch(
      "../manager/products-template.php?action=findRecipe",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          productName: productName,
        }),
      },
    );
    if (!response.ok) {
      const text = await response.text();
      alert(`HTTP ${response.status}: ${text}`);
      return defaultValue;
    }
    const result = await response.json();
    if (result.success) {
      return result.recipes;
    } else {
      alert(result.error);
      return defaultValue;
    }
  };

  return div;
}
