import { registry } from "@/service/Registry";

const SKIP_SKUS = ["Recipe", "Bulk", "Delivery"];

function renderVariation(product, sku, retail) {
  const unitPrice = retail.RetailUnitPrice ?? "";
  const stock = retail.RetailSize
    ? Math.floor(
        window.Calculation.calculateStockTotal(product, retail.RetailUnit) /
          retail.RetailSize,
      )
    : "";
  const id = `variation-${sku}`;

  return `
    <div class="adjust-form" index="${sku}">
      <div class="field VariationName">
        <input type="text" style="width: 256px;" value="${sku}">
      </div>
      <div class="field number weight">
        <input type="text" class="number toggle-price-change" data-name="ShipWeight" value="${retail.ShipWeight}">
      </div>
      <div class="field stock" style="background-color: #fbfbc7;">
        <span id="TotalStock">${stock}</span>
      </div>
      <div class="field number mbodi">
        <input type="text" class="markupBodi">
      </div>
      <div class="field number retailbodi" style="background-color: #fff;">00.00</div>
      <div class="field number shipfee">
        <span class="ShipCost"></span>
      </div>
      <div class="field number FeeShipping"></div>
      <div class="field number MarkupWorker"></div>
      <div class="field number MarkupExpense"></div>
      <div class="field number MarkupRetailer"></div>
      <div class="field number MarkupPromo"></div>
      <div class="field number markup">
        <input type="text" class="number markup-value RetailMarkup toggle-price-change" data-name="RetailMarkup" value="${retail.RetailMarkup}">
        <select class="RetailUnitPrice toggle-price-change" data-name="RetailUnitPrice" style="width: 25px;">
          <option value="">--</option>
          <option value="percent" ${unitPrice === "percent" ? "selected" : ""}>%</option>
          <option value="retail" ${unitPrice === "retail" ? "selected" : ""}>$</option>
        </select>
        <div class="field number MarkupProfit"></div>
      </div>
      <div class="field number retail" style="background-color: #cad8f9;">00.00</div>
      <div class="field number profit" style="background-color: #d1eab8;"></div>
      <div class="variation-image">
        <label for="${id}">
          <div class="ShowBrowse bg-green">Img</div>
        </label>
        <input class="hidden variationImage" type="file" data-name="Image" id="${id}">
        <div class="image"><img src=""></div>
      </div>
    </div>`;
}

export function RetailForm(product) {
  let skus = window.RetailHelper.sortSku(product.Retail);
  const variations = skus
    .filter((sku) => !SKIP_SKUS.includes(sku))
    .map((sku) => renderVariation(product, sku, product.Retail[sku]))
    .join("");
  return `
    <div class="retail-form">
      <div class="retail-header">
        <div class="cell space"></div>
        <div class="cell print">SKU</div>
        <div class="cell weight">Oz</div>
        <div class="cell stock">Stock</div>
        <div class="cell retailbodi">bodi</div>
        <div class="cell shipfee">Shipfee</div>
        <div class="cell FeeShipping">Box</div>
        <div class="cell MarkupWorker">Worker</div>
        <div class="cell MarkupExpense">Expense</div>
        <div class="cell MarkupRetailer">Retail</div>
        <div class="cell MarkupPromo">Promo</div>
        <div class="cell markup">Markup-Profit</div>
        <div class="cell retail" style="background-color: #e9c9f4;">
          <select name="retail" style="width: 100%">
            <option value="bodishop">BodiShop</option>
            <option value="bodi4life">Bodi4life</option>
            <option value="bodiretailer">Retailer</option>
            <option value="bodi2business">Bodi2business</option>
            <option value="equine">Equine</option>
          </select>
        </div>
        <div class="cell profit" style="background-color: #d1eab8;">Profit</div>
      </div>
      <div class="variations">${variations}</div>
    </div>`;
}
