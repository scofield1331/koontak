const LABEL_FIELDS = ["Title", "Serving", "Usage", "Ingredient", "Nutritional"];

function renderLabelRow(sku, variation) {
  const checks = variation.Check ?? {};

  const cells = LABEL_FIELDS.map(
    (name) => `
      <td><input
        type="checkbox"
        ${checks[name] ? "checked" : ""}
        data-name="${name}"
        value="1"
      ></td>`
  ).join("");

  return `
    <tr sku="${sku}">
      <td>${sku}</td>${cells}
    </tr>`;
}

export function StickerOption(product) {
  let skus = window.RetailHelper.sortSku(product.Retail);
  const rows = skus
    .map((sku) => {
      const variation = product.Retail[sku];
      return renderLabelRow(sku, variation);
    })
    .join("");

  return `
    <div style="padding: 1rem 0; overflow-x: auto;">
      <table class="label-table">
        <thead>
          <tr>
            <th>Variation</th>
            <th>Title</th>
            <th>Serving</th>
            <th>Usage</th>
            <th>Ingredient</th>
            <th>Nutritional</th>
          </tr>
        </thead>
        <tbody>${rows}</tbody>
      </table>
    </div>`;
}
