import { PurchaseImages } from "./images";
import { BakeryProduct } from "@/Object/BakeryProduct";
import { CollectionImages } from "./CollectionImages";
import { RecipePanel } from "./recipe";
import "./images.css";
window.purchase = {
  component: { Images: PurchaseImages, CollectionImages: CollectionImages, RecipePanel },
  model: { BakeryProduct },
};
