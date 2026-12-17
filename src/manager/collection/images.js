import { CollectionImage } from "./image";
export class Images {
  updateTimeout = 0;
  path = 0;
  constructor(id, options) {
    if (options.page) this.page = options.page;
    this.element = $(`#${id}`);
    this.imageContainer = this.element.find(".product_image");
    this.images = [];
    this.init();
  }
  init() {
    this.element.find(".add").click((e) => {
        e.stopPropagation();
        e.preventDefault();
        this.addImage()
    });

    this.imageContainer.sortable({
      handle: ".move",
      tolerance: "pointer",
      start: (event, ui) => {
        this.oldIndex = ui.item.index();
      },
      update: (event, ui) => {
        let oldIndex = ui.helper;
        this.newIndex = ui.item.index();
        this.refreshSequence();
        this.triggerChangeEvent();
      },
    });
  }
  set(images) {
    this.imageContainer.empty();
    this.images = [];
    if (Array.isArray(images)) {
      images.forEach((arr, index) => {
        if (arr.path > this.path) this.path = arr.path;
        let image = new CollectionImage(this, arr);
        this.images.push(image);
        image.update();
        this.imageContainer.append(image.getElement());
      });
    } else {
      console.log("Images invalid");
    }
  }
  get() {
    let data = this.images.map((image, i) => {
      return image.getData();
    });
    return data;
  }
  addImage() {
    let image = new CollectionImage(this);
    this.path++;
    image.setPath(this.path);
    this.images.push(image);
    this.imageContainer.append(image.getElement());
  }
  triggerChangeEvent() {
    clearTimeout(this.updateTimeout);
    this.updateTimeout = setTimeout(() => {
      let data = this.get();
      this.element.trigger("custom-change", [{ name: "Images", value: data }]);
    }, 500);
  }
  delete(image) {
    this.images = this.images.filter((e) => e !== image);
    this.resetPath();
    // this.refreshSequence();
    this.triggerChangeEvent();
    this.ajaxDelete(image);
  }
  resetPath() {
    let paths = this.images.map((image) => image.getPath());
    this.path = Math.max(...paths);
  }
  ajaxDelete(image) {
    let product = this.page.getProduct();
    var reportFormItem;
    reportFormItem =
      "&ImageDelete=" + image.getPath() + "&Product=" + product.Product;
    $.ajax({
      method: "POST",
      dataType: "json",
      url: "../collection/dispatcher.php?action=imageDelete",
      data: reportFormItem,
    }).done((response) => {
      if (!response.success) {
        alert(response.message);
      }
    });
  }
  upload(image, file) {
    // this.refreshSequence();
    this.triggerChangeEvent();
    return new Promise((resolve) => {
      try {
        let product = this.page.getProduct();
        if (product) {
          let imgForm = new FormData();
          imgForm.append("Product", product.Product);
          imgForm.append(image.getPath(), file);
          $.ajax({
            method: "POST",
            dataType: "json",
            url: "../collection/dispatcher.php?action=saveImage",
            data: imgForm,
            async: true,
            cache: false,
            contentType: false,
            enctype: "multipart/form-data",
            processData: false,
          }).done((response) => {
            resolve(response);
          });
        } else {
          alert("No product selected");
        }
      } catch (error) {
        alert(error.message);
      }
    });
  }
  setActivatedImage(image) {
    this.activatedImage = image;
  }
  refreshSequence() {
    if (this.oldIndex !== undefined && this.newIndex !== undefined) {
      this.images.splice(
        this.newIndex,
        0,
        this.images.splice(this.oldIndex, 1)[0],
      );
      this.oldIndex = undefined;
      this.newIndex = undefined;
    }
    this.images.forEach((image, i) => {
      image.setSequence(i);
    });
    console.log(this.images);
  }
}
