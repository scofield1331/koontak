interface ImageUploaderModal extends HTMLDivElement {
  show: () => void;
  close: () => void;
  setConnectedElement: (el: HTMLElement) => void;
}
interface Image extends HTMLDivElement {}
type ModalState = {
  images: string[];
  loaded: boolean;
  connectedElement: HTMLElement | false;
};
type HandleImageSelect = (image: string) => void;
type ImageResult = {
  success: boolean;
  images: string[];
  error?: string;
};
export function Modal() {
  const state: ModalState = {
    images: [],
    loaded: false,
    connectedElement: false,
  };
  const modal = document.createElement("div") as ImageUploaderModal;
  modal.id = "ImageUploaderModal";
  modal.innerHTML = /* HTML */ `
    <dialog id="im-modal" aria-labelledby="im-title">
      <div class="im-head">
        <strong id="im-title"
          >Images
          <button class="reload">reload</button>
        </strong>
        <button type="button" class="im-close" aria-label="Close">
          &times;
        </button>
      </div>

      <div class="im-body" id="im-drop">
        <label class="im-upload"
          >upload new
          <input type="file" id="im-file" accept="image/*" hidden />
        </label>
        <div class="image-grid list"></div>
      </div>
    </dialog>
  `;
  const closeBtn = modal.querySelector(".im-close") as HTMLButtonElement;
  const reloadBtn = modal.querySelector(".reload") as HTMLButtonElement;
  const dialog = modal.querySelector("dialog") as HTMLDialogElement;
  const list = modal.querySelector(".list") as HTMLDivElement;
  const inputElement = modal.querySelector(
    'input[type="file"]',
  ) as HTMLInputElement;
  const updateList = () => {
    state.images.forEach((image) => {
      const img = Image(image, handleImageSelect);
      list.append(img);
    });
  };
  const fetchImage = async () => {
    list.innerHTML = 'loading..';
    const response = await fetch(
      "../Recipes/recipe-template.php?action=getImageList",
    );
    list.innerHTML = '';
    const result: ImageResult = await response.json();
    if (result.success) {
      state.images = result.images;
      state.loaded = true;
      updateList();
    } else {
      alert(result.error);
    }
  };
  const handleImageSelect: HandleImageSelect = (image: string) => {
    if (state.connectedElement) {
      (state.connectedElement.querySelector('[name=image]') as HTMLInputElement).value = image;
      (state.connectedElement.querySelector('[name=ItemUpdate]') as HTMLButtonElement).dispatchEvent(new Event('click'));
    } else {
      alert('invalid connected element');
    }
    modal.close();
  }
  inputElement.addEventListener("change", async (e) => {
    const file = (e.target as HTMLInputElement).files?.[0];
    if (file) {
      inputElement.disabled = true;
      const res = await uploadImage(file);
      inputElement.disabled = false;
      if (res.success) {
        state.images.unshift(res.image);
        list.prepend(Image(res.image, handleImageSelect));
      } else {
        alert(res.error);
      }
    }
  });
  reloadBtn.addEventListener("click", (e) => {
    fetchImage();
  });
  closeBtn.addEventListener("click", (e) => {
    modal.close();
  });
  modal.show = () => {
    console.log("test", dialog);
    dialog.showModal();
    if (!state.loaded) {
      fetchImage();
    }
  };
  modal.close = () => {
    dialog.close();
  };
  modal.setConnectedElement = (el: HTMLElement) => {
    state.connectedElement = el;
  }
  return modal;
}

function Image(image: string, handleImageSelect: HandleImageSelect) {
  const state = {
    image: image,
  };
  const e = document.createElement("div") as Image;
  e.className = "image-item";
  e.innerHTML = /* HTML */ `
    <img src="../images/Recipe/${image}" />
    <button type="button" class="delete-btn" title="Delete">x</button>
  `;
  const deleteBtn = e.querySelector(".delete-btn") as HTMLButtonElement;
  const deleteImage = async () => {
    const response = await fetch(
      "../Recipes/recipe-template.php?action=deleteImage",
      {
        method: "POST",
        body: JSON.stringify({
          filename: state.image,
        }),
      },
    );
    return response.json();
  };
  deleteBtn.addEventListener("click", async (event) => {
    deleteBtn.disabled = true;
    event.stopPropagation();
    const rs = await deleteImage();
    deleteBtn.disabled = false;
    if (rs.success) {
      e.remove();
    } else {
      alert(rs.error);
    }
  });
  e.addEventListener("dblclick", (event) => {
    handleImageSelect(state.image);
  });
  return e;
}

async function uploadImage(file: File) {
  if (!file) {
    alert("file invalid");
    return;
  }

  const formData = new FormData();
  formData.append("image", file);
  try {
    const response = await fetch(
      "../Recipes/recipe-template.php?action=uploadImage",
      {
        method: "POST",
        body: formData,
      },
    );

    const result = await response.json();
    return result;
  } catch (err) {
    console.error("Upload error:", err);
  }
}
