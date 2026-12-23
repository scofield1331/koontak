import { Schedule } from "./Schedule";
import { TabPanel } from "./TabPanel";
import { Shopping } from "./Shopping";
import { Task } from "./Task";
import { Rating } from "./Rating";
import { Bonus } from "./Bonus";
import './schedule.css';
if (!(window as any).staff?.contact) {
  (window as any).staff = {};
  (window as any).staff.contact = {
    component: {
      Schedule,
      Shopping,
      Task,
      Rating,
      Bonus,
      TabPanel
    },
  };
}
