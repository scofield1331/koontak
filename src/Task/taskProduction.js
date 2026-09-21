import { updateTaskDate } from "./table";
class Task {
  staffs;
  assignStaff;
  constructor(modal) {
    this.modal = modal;
    this.url = "../Tasks/task-template.php";
    this.status = ["Check", "Todo", "Inprogress", "Pending", "Done"];
  }
  updateOrder(response) {
    $(".view").html(response.html);
  }
  setEvent() {
    $(".items").on("click", ".item", (e) => {
      let customerID = $(e.currentTarget).attr("customerID");
      let folder = $(e.currentTarget).attr("folder");
      let date = $(e.currentTarget).find(".date").attr("value");
      $.ajax({
        method: "POST",
        dataType: "json",
        url: this.url,
        data: {
          action: "loadOrder",
          data: {
            folder: folder,
            customerID: customerID,
            date: date,
          },
        },
      }).done((response) => {
        if (response.success) {
          this.updateOrder(response);
        } else {
          alert(response.error);
        }
      });
    });
    $(".content").on("click", ".print", (e) => {
      $("#printForm").submit();
    });
    $(".view").on("click", ".print-ingredient", (e) => {
      let row = $(e.target).closest(".item");
      let product = row.attr("product");
      let category = row.attr("category");
      let sku = row.attr("sku");
      let form = $("#printIngredientsTableFrm");
      form.find("[name=product]").val(product);
      form.find("[name=category]").val(category);
      form.find("[name=sku]").val(sku);
      form.submit();
    });
    $(".view").on("click", ".print-image", (e) => {
      let src = $(e.currentTarget).attr("src");
      console.log(src);
      let html =
        "<html>" +
        "<body  style ='-webkit-print-color-adjust:exact;'>" +
        '<img src="' +
        src +
        '" onload="javascript:window.print();window.close()"/>' +
        "</body>";
      let win = window.open("about:blank", "_blank");
      win.document.write(html);
    });
  }
  searchStaff(name) {
    return this.staffs.find((staff) => {
      return staff.name == name;
    });
  }
}
export class TaskProduction extends Task {
  constructor(modal, grid) {
    super(modal);
    this.grid = grid;
    this.url = "../Tasks/task-template.php?page=production";
  }
  updateOrder(response) {
    $(".view").html(response.html);
    let staff = this.searchStaff(response.OrderStaff);
    $(".view .order .staffs").html(this.assignStaff.clone().val(""));
    $(".view .order-date-input").Zebra_DatePicker({
      default_position: "below",
      onSelect: async (formatDate, yyyymmdd, jsDate) => {
        const taskElement = this.modal.getTask();
        if (taskElement) {
          const task = taskElement.getTask();
          const date = yyyymmdd;
          const time =
            (this.modal.querySelector(".order-time-input").value ?? "09:00") +
            ":00";
          this.grid.showLoading();
          const response = await updateTaskDate(
            [
              {
                task: taskElement,
                datetime: `${date} ${time}`,
              },
            ],
            "updateTaskDateFromDatePicker",
          );
          this.grid.hideLoading();
          if (response.success) {
            this.modal.querySelector(".order-date").innerHTML = date;
            task.lastUpdate = response.lastUpdate;
            taskElement.update();
            taskElement.move();
          } else {
            alert(response.error);
          }
        }
      },
    });
    this.modal
      .querySelector(".OrderTimeLabel")
      .addEventListener("click", async (e) => {
        this.modal.querySelector(".order-time-input").value = "09:00";
      });
    this.modal
      .querySelector("clock-timepicker")
      .addEventListener("change", async (e) => {
        const taskElement = this.modal.getTask();
        if (taskElement) {
          const task = taskElement.getTask();
          const date = $(".order-date-input").val();
          const time = `${e.target.value ?? "09:00"}:00`;
          const response = await updateTaskDate(
            [
              {
                task: taskElement,
                datetime: `${date} ${time}`,
              },
            ],
            "updateTaskDateFromDatePicker",
          );
          if (response.success) {
            this.modal.querySelector(".order-time").innerHTML = e.target.value;
            task.lastUpdate = `${date} ${time}`;
            taskElement.update();
            taskElement.move();
          } else {
            alert(response.error);
          }
        }
      });
  }
  updateStaff(response) {
    let order = $(
      `.items .item[folder="${response.folder}"][customerID="${response.customerID}"][date="${response.date}"]`,
    );
    order.find(".staff").html(response.staff);
    order.attr("class", "item " + response.status);
  }
  checkStaff() {
    let staffSelect = $(".order [name=staff]");
    let staffPwd = staffSelect.val();
    if (!staffPwd) {
      return false;
    }
    return true;
  }
  setEvent() {
    super.setEvent();
    const view = $(".view");
    view.on("change", ".order-date-input", (e) => {
      console.log(e.target.value);
    });
    view.on("input", ".order-time-input", (e) => {
      console.log(e.target.value);
    });
    document.querySelector(".view").addEventListener(
      "click",
      (e) => {
        if (!this.checkStaff()) {
          if ($(e.target).is("button.staff-required")) {
            e.stopPropagation();
            alert("enter your name before start");
          }
        }
      },
      true, // <-- useCapture = true
    );
    view.on("change", ".order [name=staff]", (e) => {
      let staffSelect = $(e.target);
      let staffPwd = staffSelect.val();
      let staffName = staffSelect.find("option:selected").text();
      let order = staffSelect.closest(".order");
      let customerID = order.attr("customerID");
      let folder = order.attr("folder");
      let OrderDate = order.attr("date");
      $.ajax({
        method: "POST",
        dataType: "json",
        url: this.url,
        data: {
          action: "assignStaff",
          data: {
            folder: folder,
            customerID: customerID,
            date: OrderDate,
            staff: {
              name: staffName,
              password: staffPwd,
            },
          },
        },
      }).done((response) => {
        if (response.success) {
          this.updateStaff(response);
          const taskElement = this.modal.getTask();
          if (taskElement) {
            const task = taskElement.getTask();
            task.staff = staffName;
            task.status = response.status;
            taskElement.update();
          }
        } else {
          alert(response.error);
        }
      });
    });
    $(".view").on("click", ".recipe", (e) => {
      e.preventDefault();
      let href = $(e.currentTarget).data("href");
      let preparation = $(e.target)
        .closest(".item")
        .find("[name=preparation]")
        .val();
      let quantity = $(e.target)
        .closest(".item")
        .find("[name=OrderQuantity]")
        .val();
      let url = `${href}&preparation=${preparation}&quantity=${quantity}`;
      window.open(url, "_blank");
    });
    $(".view").on("change", "[name=OrderQuantity]", (e) => {
      let order = $(".view .order");
      let productName = $(e.target).closest(".item").attr("product");
      let quantity = $(e.target).val();
      let customerID = order.attr("customerID");
      let folder = order.attr("folder");
      let date = order.attr("date");
      $.ajax({
        method: "POST",
        dataType: "json",
        url: this.url,
        data: {
          action: "updateQuantity",
          data: {
            folder: folder,
            customerID: customerID,
            date: date,
            productName: productName,
            quantity: quantity,
          },
        },
      }).done((response) => {
        if (!response.success) {
          alert(response.error);
        }
      });
    });
    view.on("click", ".print-packingslip", (e) => {
      e.preventDefault();
      let order = $(".view .order");
      let customerID = order.attr("customerID");
      let folder = order.attr("folder");
      let date = order.attr("date");
      let address = order.attr("address");
      let form = $("#printPackingSlipForm");
      form.find("[name=store]").val(folder);
      form.find("[name=filename]").val(customerID);
      form.find("[name=date]").val(date);
      form.find("[name=address]").val(address);
      $("#printPackingSlipForm").submit();
    });
    view.on("click", ".print-sticker-bulk", (e) => {
      e.preventDefault();
      let order = $(".view .order");
      let customerID = order.attr("customerID");
      let folder = order.attr("folder");
      let date = order.attr("date");
      let address = order.attr("address");
      let form = $("#printStickerBulkForm");
      form.find("[name=folder]").val(folder);
      form.find("[name=customerID]").val(customerID);
      form.find("[name=date]").val(date);
      $("#printStickerBulkForm").submit();
    });
  }
}
