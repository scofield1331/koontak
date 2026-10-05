import { createOrderListElement } from "./list.js";
import { Order } from "@/Object/Order.js";
import { getExclusiveProduct, soundAlert } from "./Service.js";
import { createStaffSelector } from "./staff.ts";
import {
  calculateProfit,
  getTax,
  getDefaultStaff,
  setDefaultStaff,
} from "./Utils.js";
import { registry } from "@/Service/Registry.js";
import { PricePanel } from "./pricePanel";
import "./price-panel.css";
window.shopOrder = {};
window.shopOrder.components = {
  createOrderListElement,
  staffSelector: createStaffSelector(),
  pricePanel: new PricePanel(),
};
window.shopOrder.models = { Order };
window.shopOrder.services = {
  getExclusiveProduct,
  soundAlert,
  calculateProfit,
  getTax,
  registry,
  getDefaultStaff,
  setDefaultStaff,
};
