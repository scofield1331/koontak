import { registry } from "@/Service/Registry.js";
export function getColor(status) {
  var colorCss = "";
  if (status == "Ordered") {
    colorCss = "blue-bg";
  } else if (
    status == "Missingmail" ||
    status == "Returning" ||
    status == "Pending"
  ) {
    colorCss = "red-bg";
  } else if (status == "Shipped") {
    colorCss = "green-bg";
  } else if (status == "Cart") {
    colorCss = "orange-bg";
  } else if (status == "Delivered") {
    colorCss = "gray-bg";
  } else if (status == "Event") {
    colorCss = "purple-bg";
  }
  return colorCss;
}

export function getTotalPrice(orders) {
  return orders.reduce((total, order) => {
    const price = parseFloat(order.Order?.OrderPaid);
    return total + (isNaN(price) ? 0 : price);
  }, 0);
}

function findProductAndVariation(sku, products) {
  for (let p = 0; p < products.length; p++) {
    const product = products[p];
    const skus = Object.keys(product.Retail);
    if (skus.includes(sku)) {
      return { product, variation: product.Retail[sku] };
    }
  }
  return { product: null, variation: null };
}
export function calculateProfit({ order, products }) {
  const calculator = registry.get("calulator");
  const items = order.OrderItems;
  let totalProfit = 0;
  items.forEach((item) => {
    const OrderQuantity = parseFloat(item.OrderQuantity);
    const { product, variation } = findProductAndVariation(
      item.OrderProductSKU,
      products,
    );
    if (product === null) {
      return;
    }
    let retailBodi = calculator.calculateRetailBodiNutritions(
      product,
      variation,
    );
    let markuppromo = calculator.calculateMarkupUniversal(
      "promo",
      "bodishop",
      product,
      variation,
    );
    let markupexpense = calculator.calculateMarkupUniversal(
      "expense",
      "bodishop",
      product,
      variation,
    );
    let markupprofit = calculator.calculateMarkupUniversal(
      "profit",
      "bodishop",
      product,
      variation,
    );
    let markupworker = calculator.calculateMarkupUniversal(
      "worker",
      "bodishop",
      product,
      variation,
    );
    let profit;
    if (variation.RetailUnitPrice == FIX_PRICE) {
      profit = variation.RetailMarkup - retailBodi;
    } else {
      profit = markupworker + markupexpense + markuppromo + markupprofit;
    }
    if (isNaN(profit)) profit = 0;
    profit = Math.round(profit * 100) / 100;
    totalProfit += profit * OrderQuantity;
  });

  return totalProfit;
}
export function getTax(category) {
  if (["Accessories", "Herbal_Incense", "Personal_Care"].includes(category)) {
    return 0.08;
  } else {
    return 0;
  }
}
export function getDefaultStaff() {
  try {
    const raw = localStorage.getItem("bodishoporder_staff");
    const data = raw ? JSON.parse(raw) : null;
    if (data.date !== getDate()) {
      return "Alan";
    } else {
      return data.staff;
    }
  } catch (e) {
    return "Alan";
  }
}
export function setDefaultStaff(staff) {
  try {
    localStorage.setItem("bodishoporder_staff", JSON.stringify({
      date: getDate(),
      staff: staff,
    }));
  } catch (e) {
    console.log(e);
  }
}

function getDate() {
  const now = new Date();
  const dd = String(now.getDate()).padStart(2, "0");
  const mm = String(now.getMonth() + 1).padStart(2, "0"); // months are 0-indexed
  const yyyy = now.getFullYear();
  return `${yyyy}-${mm}-${dd}`;
}
