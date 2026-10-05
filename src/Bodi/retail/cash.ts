export type CashButtonState = {
  status: 'paid' | 'unpaid',
  price: number,
}
interface CashButton extends HTMLDivElement {
  update: (state: CashButtonState) => void;
  getCashInput: () => number | undefined;
}
export function CashButton() {
  const state: CashButtonState = {
    status: 'unpaid',
    price: 0
  }
  const e = document.createElement("div") as CashButton;
  e.className = "orderDetailsWidth center total btn";
  e.innerHTML = /* HTML */ ` <div class="red-bold" style="font-size: 27px">Cash</div>
    <input class="cash-input">`;
  const cashInput = e.querySelector('.cash-input') as HTMLInputElement;

  cashInput.addEventListener('focus', () => cashInput.select());
  e.addEventListener('click', e => {
    e.preventDefault();
    if ((e.target as HTMLElement).tagName === 'INPUT') return;
    if (state.status == 'unpaid') {
      (window as any).retailOrderListModel.onBtnUnpaidClick(e, 'cash');
    }
  })
  e.update = (newState: CashButtonState) => {
    Object.assign(state, newState);
    if (state.status == 'paid') {
      e.classList.add('btn-paid');
    } else {
      e.classList.remove('btn-paid');
    }
  }
  e.getCashInput = () => {
    if (!cashInput?.value) return undefined;
    const value = Number(cashInput?.value);
    return isNaN(value) ? undefined : value;
  }
  return e;
}
