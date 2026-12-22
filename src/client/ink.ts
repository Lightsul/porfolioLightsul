import { prefersReducedMotion } from './motion';

const registeredClass = 'is-registered';
const registerDelay = 900;

export function mountInk(root: HTMLElement): void {
  root.classList.remove(registeredClass);

  if (prefersReducedMotion()) {
    root.classList.add(registeredClass);
    return;
  }

  setTimeout(() => root.classList.add(registeredClass), registerDelay);

  root.addEventListener('pointerenter', () => root.classList.remove(registeredClass));
  root.addEventListener('pointerleave', () => root.classList.add(registeredClass));
}
