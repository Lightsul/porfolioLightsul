import { find } from './dom';
import { estimateRangeKm } from './car-model';

export function mount(root: HTMLElement): void {
  const slider = find<HTMLInputElement>(root, 'input');
  const range = find<HTMLElement>(root, '[data-range]');
  const label = find<HTMLElement>(root, '[data-speed-label]');
  const template = label.dataset.template ?? '';
  const roadSeconds = Number(slider.dataset.roadSeconds);

  function update(): void {
    const speed = Number(slider.value);

    range.textContent = String(estimateRangeKm(speed));
    label.textContent = template.replace('{speed}', slider.value);
    root.style.setProperty('--road-duration', `${roadSeconds / speed}s`);
  }

  slider.addEventListener('input', update);
  update();
}
