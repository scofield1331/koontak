import { openDB } from "idb";

let open = true;
const dbPromise = openDB("koontak", 2, {
  upgrade(db) {
    const store = db.createObjectStore("products", { keyPath: "Product" });
    store.createIndex("category", "category");
    db.createObjectStore("categories", { keyPath: "value" });
  },
  terminated() {
    open = false;
    confirmReload();
  },
});
async function saveAll(products: any, categories: any) {
  const db = await dbPromise;
  const tx = db.transaction(["products", "categories"], "readwrite");

  for (const item of products) tx.objectStore("products").put(item);
  for (const cat of categories) tx.objectStore("categories").put(cat);
  await tx.done;
}
export async function init() {
  const db = await dbPromise;

  // 1. Read local copy: instant, no network
  const cachedProducts = await db.getAll("products");
  const cachedCategories = await db.getAll("categories");
  if (cachedProducts.length && cachedCategories.length) {
    const res = await fetch(
      `../manager/products-template.php?action=load&Invflag=0&Settingflag=1`,
    );
    const result = await res.json();
    result.products = cachedProducts;
    result.categories = cachedCategories;
    return result;
  }

  // 2. Sync in the background
  // If the local DB is empty, do a full load

  const res = await fetch(
    `../manager/products-template.php?action=load&Invflag=1&Settingflag=1`,
  );
  const response = await res.json();
  response.categories = [];
  let products: any[] = [];
  response.inventories.forEach((inventory: { format: string; data: any[] }) => {
    let data = inventory.data;
    response.categories.push({ value: inventory.format.replace(/-/g, " ") });
    if (!Array.isArray(data)) return;
    data.forEach((item, index) => {
      ((item.category = inventory.format),
        (item.inventory = inventory.format),
        (item.index = index));
    });
    products = products.concat(data);
  });
  response.products = products;
  if (products.length) {
    await saveAll(products, response.categories);
  }
  return response;
}
export async function searchProduct(name: string) {
  if (open) {
    const db = await dbPromise;
    const p = await db.get("products", name);
    if (p === undefined) {
      confirmReload();
    }
    return p;
  } else {
    confirmReload();
  }
}
export async function updateProduct(product: any) {
  if (open) {
    const db = await dbPromise;
    await db.put("products", product);
  } else {
    confirmReload();
  }
}
export async function deleteProduct(name: string) {
  if (open) {
    const db = await dbPromise;
    await db.delete("products", name);
  } else {
    confirmReload();
  }
}
export async function clearProduct() {
  if (open) {
    const db = await dbPromise;
    await db.clear("products");
    await db.clear("categories");
  }
}
function confirmReload() {
  if (confirm("cached is deleted, reload?")) {
    document.getElementById("Reload")?.click();
  } else {
    throw new Error("cached removed");
  }
}
