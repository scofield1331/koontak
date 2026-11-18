import { Product } from "./PurchaseButton";
export async function load() {
  const response = await fetch("../Recipes/recipe-template.php?action=load");
  return response.json();
}

export async function purchase(product: Product) {
  const response = await fetch(
    "../Recipes/recipe-template.php?action=purchase",
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ productName: product.Product, category: product.category }),
    },
  );
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return response.json();
}
