import { find } from './dom';

export function mount(root: HTMLElement): void {
  const buttons = root.querySelectorAll<HTMLButtonElement>('.snacks button');

  buttons.forEach((button) => {
    const counter = find<HTMLElement>(button, 'b');
    const initialStock = Number(button.dataset.stock);

    button.addEventListener('click', () => {
      const stock = Number(counter.textContent);
      const nextStock = stock > 0 ? stock - 1 : initialStock;

      counter.textContent = String(nextStock);
    });
  });
}
