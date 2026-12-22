import { find } from './dom';

const maxPercent = 12;

export function mount(root: HTMLElement): void {
  const buttons = Array.from(root.querySelectorAll<HTMLButtonElement>('.toggle button'));
  const value = find<HTMLElement>(root, 'output');
  const bar = find<HTMLElement>(root, '.bar i');
  const explanation = find<HTMLElement>(root, '.explanation');

  function select(selected: HTMLButtonElement): void {
    const percent = Number(selected.dataset.percent);

    buttons.forEach((button) => button.setAttribute('aria-pressed', String(button === selected)));
    value.textContent = selected.dataset.value ?? '';
    bar.style.width = `${(percent / maxPercent) * 100}%`;
    explanation.textContent = selected.dataset.explanation ?? '';
  }

  buttons.forEach((button) => button.addEventListener('click', () => select(button)));

  const [firstButton] = buttons;

  if (firstButton) {
    select(firstButton);
  }
}
