import { CashButton, CashButtonState } from "./cash";

type PricePanelProps = CashButtonState & {};
interface PricePanel extends HTMLDivElement {
  update: (props: PricePanelProps) => void;
  getCashInput: () => number | undefined;
}
export function PricePanel() {
  const div = document.createElement("div") as PricePanel;
  div.id = "price-panel";
  div.className = "row no-wrap";
  div.innerHTML = /* HTML */ `
    <div class="OrderPaid">$0.00</div>
    <div class="row d-flex">
      <div class="orderDetailsWidth priceShow center total btn btnUnpaid btn-card">
        <div class="blue-bold" style="font-size: 27px;">Card</div>
      </div>
      <template id="CashButton"></template>
    </div>
  </div>`;
  const cashButton = CashButton();
  const cardButton = div.querySelector(".btn-card");
  div.querySelector("#CashButton")?.replaceWith(cashButton);

  div.update = (prop) => {
    cashButton.update(prop);
    if (prop.status == "paid") {
      cardButton?.classList.add("btn-paid");
    } else {
      cardButton?.classList.remove("btn-paid");
    }
  };
  div.getCashInput = () => {
    return cashButton.getCashInput();
  }
  return div;
}
