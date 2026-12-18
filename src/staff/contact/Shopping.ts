import { Week, Item } from "./Schedule";
declare const $: { param(data: object): string };
declare class UpdateLog {
  addLogs(action: object, meta: object): void;
}

type Calculation = {
  calculateCost: (product: any, variation: any) => number;
  getFeePacking: (product: any, variation: any) => number;
};
type ShoppingProps = {
  weeks: Week[]; // weeks[0] = current week
  products: any[]; // productsData: [{ label, value: { product, inventory, itemData } }]
  contact: unknown; // staffcontact
  cal: Calculation; // calculateCost, getFeePacking
  onSaved?: (week: Week, index: number) => void; // lets Schedule refresh itself
  currency?: string;
};

type ShoppingState = {
  index: number;
  product: any | null; // product picked in the form
  attrs: Map<string, { sku: string; shipweight: string }>;
  cost: string;
  fee: string;
};

const SAVE_URL = "../staff/staff-template.php?action=saveItems";
const PRICE_URL = "../staff/staff-template.php?action=getPrice";
const SKU_URL = "../retail/order-template.php?action=getProductBySKU";
async function post(url: string, data: object) {
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: $.param(data),
  });
  return res.json();
}

const isSKU = (v: string) =>
  v.length >= 5 && (/^-?\d+$/.test(v) || v[4] === ".");

export function Shopping(props: ShoppingProps) {
  const {
    weeks,
    products,
    contact,
    cal,
    onSaved,
    currency = "$",
  } = props;

  const state: ShoppingState = {
    index: 0,
    product: null,
    attrs: new Map(),
    cost: "",
    fee: "",
  };

  const root = document.createElement("div");
  root.className = "shopping-panel";
  root.innerHTML = /* HTML */ ` <div class="shopping-head">
      <a href="#" class="prev">&lt;&lt;&lt;</a>
      <span class="date"></span>
      <a href="#" class="next">&gt;&gt;&gt;</a>
    </div>
    <div>Shopping: <span class="total"></span></div>
    <form class="add-form">
      <input
        name="product"
        list="shopping-products"
        placeholder="Name"
        autocomplete="off"
      />
      <datalist id="shopping-products"></datalist>
      <select name="attribute">
        <option>4oz</option>
      </select>
      <input name="price" placeholder="Price" size="5" />
      <input name="quantity" placeholder="Quantity" size="5" />
      <button>Add</button>
      <img
        class="loader"
        src="../images/loading-circle.gif"
        width="25"
        hidden
      />
    </form>
    <div class="items"></div>`;

  const $ = <T extends HTMLElement>(sel: string) =>
    root.querySelector(sel) as T;
  const form = $<HTMLFormElement>(".add-form");
  const nameInput = $<HTMLInputElement>("[name=product]");
  const attrSelect = $<HTMLSelectElement>("[name=attribute]");
  const priceInput = $<HTMLInputElement>("[name=price]");
  const qtyInput = $<HTMLInputElement>("[name=quantity]");
  const loader = $<HTMLElement>(".loader");
  const list = $<HTMLElement>(".items");

  // datalist replaces jQuery UI autocomplete
  $<HTMLDataListElement>("datalist").append(
    ...products.map((p) => new Option(p.label)),
  );

  const week = () => {
    if (weeks[state.index] === undefined) {
      throw new Error(`index ${state.index} not found`);
    }
    return weeks[state.index] as Week;
  };
  const itemsOf = (w: Week): Item[] =>
    (w.Order?.[0]?.OrderItems ?? []).filter((i: Item) => i.OrderProduct !== "");

  // ---------- render ----------
  function render() {
    const w = week();
    $<HTMLElement>(".date").textContent = w.Date;
    $<HTMLElement>(".total").textContent = `-${getTotalPurchase(w)}${currency}`;
    list.replaceChildren(...itemsOf(w).map((item, i) => ItemRow(item, i)));
  }

  function ItemRow(item: Item, i: number) {
    const row = document.createElement("div");
    row.className = "item";

    const field = (
      key: "OrderProduct" | "OrderAttribute" | "OrderPrice" | "OrderQuantity",
    ) => {
      const input = document.createElement("input");
      input.value =
        key === "OrderPrice"
          ? parseFloat(item.OrderPrice) > 0
            ? parseFloat(item.OrderPrice).toFixed(2)
            : "0.00"
          : item[key];
      input.onchange = () => {
        const items = itemsOf(week());
        if (items[i]) {
          items[i][key] = input.value;
          save(items);
        }
      };
      return input;
    };

    const remove = document.createElement("button");
    remove.type = "button";
    remove.textContent = "×";
    remove.onclick = () => {
      if (!confirm("Do you want to remove this item?")) return;
      save(itemsOf(week()).filter((_, n) => n !== i));
    };

    const total =
      (parseFloat(item.OrderPrice) || 0) *
      (parseFloat(item.OrderQuantity) || 0);
    const sum = document.createElement("span");
    sum.textContent = `$${total.toFixed(2)}`;

    row.append(
      field("OrderProduct"),
      field("OrderAttribute"),
      field("OrderPrice"),
      field("OrderQuantity"),
      sum,
      remove,
    );
    return row;
  }

  // ---------- save ----------
  async function save(items: Item[]) {
    const w = week();
    const res = await post(SAVE_URL, {
      contact,
      staff: w.Staff,
      OrderDate: w.Date,
      Items: items,
    });
    if (!res.success) return;
    weeks[state.index] = res.data;
    render();
    onSaved?.(res.data, state.index);
  }

  const addItem = (item: Item) => save([...itemsOf(week()), item]);

  // ---------- add form ----------
  function resetForm() {
    form.reset();
    state.product = null;
    state.cost = state.fee = "";
    attrSelect.replaceChildren(new Option("4oz"));
    nameInput.focus();
  }

  function selectProduct(p: any) {
    state.product = p;
    state.attrs.clear();
    attrSelect.replaceChildren();

    const order = ["shop", "customer", "recipe"];
    const rank = (r: any) => {
      const i = order.indexOf(r.StockLocation.toLowerCase());
      return i < 0 ? order.length : i;
    };
    const retails = Object.keys(p.itemData.Retail)
      .filter((sku) => !["bulk", "recipe"].includes(sku.toLowerCase()))
      .map((sku) => ({ ...p.itemData.Retail[sku], SKU: sku }))
      .sort((a, b) => rank(a) - rank(b));

    const label = (r: any) => `${r.RetailSize}${r.RetailUnit}`;
    // default: last OZ size, else last LB size (same as before)
    const defaultAttr =
      retails
        .filter((r) => r.StockRetail === "OZ")
        .map(label)
        .pop() ??
      retails
        .filter((r) => r.StockRetail === "LB")
        .map(label)
        .pop() ??
      "";

    retails.forEach((r) => {
      if (!r.SKU || !r.RetailSize || !r.RetailUnit) return;
      const attr = label(r);
      state.attrs.set(attr, { sku: r.SKU, shipweight: r.ShipWeight });
      const opt = new Option(attr, attr);
      opt.selected = attr === defaultAttr || (!defaultAttr && attr === "4oz");
      attrSelect.append(opt);
    });
    loadPrice();
  }

  async function loadPrice() {
    const p = state.product;
    console.log('loadprice', p);
    if (!p) return;
    const res = await post(PRICE_URL, {
      data: {
        attribute: attrSelect.value,
        product: p.product,
        inventory: p.inventory,
      },
    });
    if (!res.success) return alert(res.err);
    const fee = cal.getFeePacking(res.product.inventory, res.sizeData);
    const cost = cal.calculateCost(res.product, res.sizeData) + fee;
    qtyInput.value = "1";
    priceInput.value = state.cost = cost.toFixed(2);
    state.fee = fee.toFixed(2);
  }

  // typing a SKU (e.g. "Juic.Acai.Berry.Powd.4oz" or digits) adds it straight away
  async function addBySKU(sku: string) {
    loader.hidden = false;
    const res = await post(SKU_URL, { OrderProductSKU: sku });
    loader.hidden = true;
    if (!res.success) return;
    const fee = cal.getFeePacking(res.product.inventory, res.sizeData);
    const cost = cal.calculateCost(res.product, res.sizeData) + fee;
    await addItem({ 
      OrderProduct: res.product.Product,
      OrderProductID: "",
      OrderProductSKU: sku,
      OrderFormat: res.product.inventory,
      OrderAttribute: res.attribute,
      OrderShipWeight: res.shipweight,
      OrderQuantity: "1",
      OrderPrice: String(cost),
      OrderCost: String(cost),
      OrderFeePacking: String(fee),
    });
    resetForm();
  }

  nameInput.addEventListener("input", () => {
    const v = nameInput.value;
    loader.hidden = true;
    const match = products.find((p) => p.label === v);
    if (match) selectProduct(match.value);
    else if (isSKU(v)) addBySKU(v);
  });

  attrSelect.addEventListener("change", loadPrice);

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const attr = state.attrs.get(attrSelect.value);
    const item: Item = {
      OrderProduct: nameInput.value,
      OrderProductID: "",
      OrderProductSKU: attr?.sku ?? "",
      OrderFormat: state.product?.inventory ?? "",
      OrderAttribute: attrSelect.value,
      OrderShipWeight: attr?.shipweight ?? "",
      OrderQuantity: qtyInput.value,
      OrderPrice: priceInput.value,
      OrderCost: state.cost,
      OrderFeePacking: state.fee,
    };
    new UpdateLog().addLogs(
      {
        reduceFromRetail: {
          OrderQuantity: item.OrderQuantity,
          productSKU: item.OrderProductSKU,
          store: "BodiShop",
        },
      },
      { category: item.OrderFormat, Product: item.OrderProduct },
    );
    addItem(item);
    resetForm();
  });

  // ---------- week navigation ----------
  $<HTMLElement>(".prev").onclick = (e) => {
    e.preventDefault();
    if (state.index + 1 < weeks.length) {
      state.index++;
      render();
    }
  };
  $<HTMLElement>(".next").onclick = (e) => {
    e.preventDefault();
    if (state.index > 0) {
      state.index--;
      render();
    }
  };

  render();
  return root;
}

function getTotalPurchase(data: any): number {
    if (data.Order && data.Order[0] && data.Order[0].OrderTotal) {
        return data.Order[0].OrderTotal;
    }
    return 0;
}