type CashButtonState = {
  status: 'paid' | 'unpaid',
  price: number,
}
interface CashButton extends HTMLDivElement {
  update: (state: CashButtonState) => void;
}
export function CashButton() {
  const state: CashButtonState = {
    status: 'unpaid',
    price: 0
  }
  const e = document.createElement("div") as CashButton;
  e.className = "orderDetailsWidth center total btn";
  e.innerHTML = /* HTML */ ` <div class="blue-bold">Cash</div>
    <div class="unpaid"><span class="OrderPaid">$0.00</span></div>`;
  const costEl = e.querySelector('.OrderPaid') as HTMLSpanElement;

  e.addEventListener('click', e => {
    if (state.status == 'unpaid') {
      (window as any).retailOrderListModel.onBtnUnpaidClick(e, 'cash');
    }
  })
  e.update = (newState: CashButtonState) => {
    Object.assign(state, newState);
    if (state.status == 'paid') {
      e.classList.add('paid');
    } else {
      e.classList.remove('paid');
    }
    costEl.innerHTML = `$${state.price.toFixed(2)}`;
  }
  return e;
}
