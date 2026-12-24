export interface StateItem {
  value: string;
  label: string;
}

export interface StateManagerOptions {
  data?: StateItem[];
  onChange?: (items: StateItem[]) => void;
}

export interface StateManager {
  getData: () => StateItem[];
}

export function createStateManager(
  container: HTMLElement,
  options: StateManagerOptions = {},
): StateManager {
  let items: StateItem[] = (options.data || []).map(copyItem);
  let editingValue: string | null = null; // code of the row being edited, null = adding
  const onChange: (items: StateItem[]) => void =
    options.onChange || function () {};

  const form = createElement("form");
  const valueInput = createInput("Code (e.g. CA)");
  const labelInput = createInput("Name");
  const submitButton = createElement("button", "Add");
  const cancelButton = createButton("Cancel", resetForm);
  const message = createElement("p");
  const table = createElement("table");
  const tbody = createElement("tbody");

  valueInput.maxLength = 2;
  submitButton.type = "submit";
  cancelButton.hidden = true;
  message.setAttribute("role", "alert");

  form.append(valueInput, labelInput, submitButton, cancelButton);
  table.append(tbody);
  container.append(form, message, table);

  form.addEventListener("submit", handleSubmit);
  render();

  function copyItem(item: StateItem): StateItem {
    return { value: item.value, label: item.label };
  }

  function createElement<K extends keyof HTMLElementTagNameMap>(
    tag: K,
    text?: string,
  ): HTMLElementTagNameMap[K] {
    const element = document.createElement(tag);
    if (text) element.textContent = text;
    return element;
  }

  function createInput(placeholder: string): HTMLInputElement {
    const input = createElement("input");
    input.placeholder = placeholder;
    input.setAttribute("aria-label", placeholder);
    return input;
  }

  function createButton(text: string, onClick: () => void): HTMLButtonElement {
    const button = createElement("button", text);
    button.type = "button";
    button.addEventListener("click", onClick);
    return button;
  }

  function handleSubmit(event: Event): void {
    event.preventDefault();

    const item: StateItem = {
      value: valueInput.value.trim().toUpperCase(),
      label: labelInput.value.trim(),
    };

    if (!item.value || !item.label) {
      message.textContent = "Enter both a code and a name.";
      return;
    }

    const isDuplicate = items.some(function (other) {
      return other.value === item.value && other.value !== editingValue;
    });

    if (isDuplicate) {
      message.textContent = "Code " + item.value + " already exists.";
      return;
    }

    if (editingValue === null) {
      items.push(item);
    } else {
      items = items.map(function (other) {
        return other.value === editingValue ? item : other;
      });
    }
    items.sort((a, b) => a.value.localeCompare(b.value));
    resetForm();
    commit();
  }

  function startEdit(item: StateItem): void {
    editingValue = item.value;
    valueInput.value = item.value;
    labelInput.value = item.label;
    submitButton.textContent = "Save";
    cancelButton.hidden = false;
    message.textContent = "";
    labelInput.focus();
  }

  function removeItem(item: StateItem): void {
    if (!window.confirm("Delete " + item.label + "?")) return;

    items = items.filter(function (other) {
      return other.value !== item.value;
    });

    if (editingValue === item.value) resetForm();
    commit();
  }

  function resetForm(): void {
    editingValue = null;
    form.reset();
    submitButton.textContent = "Add";
    cancelButton.hidden = true;
    message.textContent = "";
  }

  function commit(): void {
    render();
    onChange(getData());
  }

  function render(): void {
    const rows = items.map(function (item) {
      const row = createElement("tr");
      const actions = createElement("td");

      actions.append(
        createButton("Edit", function () {
          startEdit(item);
        }),
        createButton("Delete", function () {
          removeItem(item);
        }),
      );
      row.append(
        createElement("td", item.value),
        createElement("td", item.label),
        actions,
      );

      return row;
    });

    tbody.replaceChildren(...rows);
  }

  function getData(): StateItem[] {
    return items.map(copyItem);
  }
  
  return { getData: getData };
}
