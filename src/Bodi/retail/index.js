import { createOrderListElement } from "./list.js";
import { Order } from "@/Object/Order.js";
import { getExclusiveProduct, soundAlert } from "./Service.js";
import { createStaffSelector } from "./staff.ts";
import {
  calculateProfit,
  getTax,
  getDefaultStaff,
  setDefaultStaff
} from "./Utils.js";
import { registry } from "@/Service/Registry.js";
import { CashButton } from "./cash";
window.shopOrder = {};
window.shopOrder.components = {
  createOrderListElement,
  staffSelector: createStaffSelector(),
  cashButton: new CashButton(),
};
window.shopOrder.models = { Order };
window.shopOrder.services = {
  getExclusiveProduct,
  soundAlert,
  calculateProfit,
  getTax,
  registry,
  getDefaultStaff,
  setDefaultStaff
};
