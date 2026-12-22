import { find } from './dom';

export function mount(root: HTMLElement): void {
  const title = find<HTMLElement>(root, '.big');
  const button = find<HTMLButtonElement>(root, '[data-next]');
  const steps = Array.from(root.querySelectorAll<HTMLElement>('li'));
  let current = 0;

  function show(): void {
    const step = steps[current];

    title.textContent = step?.dataset.title ?? '';
    button.textContent = step?.dataset.button ?? '';

    steps.forEach((item, index) => {
      item.classList.toggle('is-done', index <= current);
    });
  }

  button.addEventListener('click', () => {
    current = (current + 1) % steps.length;
    show();
  });
}
