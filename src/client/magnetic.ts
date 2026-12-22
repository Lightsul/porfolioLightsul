import { hasFinePointer, prefersReducedMotion } from './motion';

const triggerDistance = 40;
const horizontalPull = 0.12;
const verticalPull = 0.2;

export function mountMagnetic(button: HTMLElement): void {
  if (!hasFinePointer() || prefersReducedMotion()) {
    return;
  }

  document.addEventListener('pointermove', (event) => {
    const box = button.getBoundingClientRect();
    const offsetX = event.clientX - box.left - box.width / 2;
    const offsetY = event.clientY - box.top - box.height / 2;
    const isNear =
      Math.abs(offsetX) < box.width / 2 + triggerDistance &&
      Math.abs(offsetY) < box.height / 2 + triggerDistance;

    if (isNear) {
      button.style.transform = `translate(${offsetX * horizontalPull}px, ${offsetY * verticalPull}px)`;
    } else {
      button.style.transform = '';
    }
  });

  // Le pointeur quitte la page : on remet le bouton en place
  document.documentElement.addEventListener('pointerleave', () => {
    button.style.transform = '';
  });
}
