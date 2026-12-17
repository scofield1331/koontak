import { Images } from "@/Bakery/images";
import { searchProduct, updateProduct } from "./init";

export class PurchaseImages extends Images {
  constructor(id, { page }) {
    super(id, { page });
    this.baseUrl = "../Bakery/";
  }
  triggerChangeEvent() {
    clearTimeout(this.updateTimeout);
    this.updateTimeout = setTimeout(() => {
      this.updateProduct();
    }, 500);
  }
  updateProduct() {
    const item = this.page.getProduct();
    let log = {
      category: item.category,
      product: item.Product,
      datetime: moment().format("YYYY-MM-DD HH:mm:ss"),
      replace: 1,
      change: {
        Images: this.get(),
      },
    };
    $.ajax({
      method: "POST",
      dataType: "json",
      url: this.baseUrl + "/dispatcher.php?action=update",
      contentType: "application/json",
      data: JSON.stringify(log),
    }).then(async (rs) => {
      if (rs.success) {
        const product = await searchProduct(item.Product);
        product.Images = this.get();
        updateProduct(product);
        if (rs.Product && rs.Product != log.product) {
          this.page.getProduct().Product = rs.Product;
        }
      } else {
        alert(rs.error);
      }
    });
  }
}
