import { PurchaseImages } from "./images";
import { BakeryProduct } from "@/Object/BakeryProduct";
import { CollectionImages } from "./CollectionImages";
import { RecipePanel } from "./recipe";
import { init, searchProduct, updateProduct, deleteProduct, clearProduct } from "./init";
import { RetailForm } from "./retailform";
import { registry } from "@/service/Registry";
import { StickerOption } from "./StickerOption";
import "./images.css";
window.purchase = {
  component: { Images: PurchaseImages, CollectionImages: CollectionImages, RecipePanel, RetailForm, StickerOption },
  model: { BakeryProduct },
  services: { init, searchProduct, updateProduct, deleteProduct, clearProduct, registry },
};
