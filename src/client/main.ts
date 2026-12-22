import '../styles/site.css';
import { mountCopyEmail } from './copy-email';
import { mountGalleryDialog } from './gallery-dialog';
import { mountInk } from './ink';
import { mountMagnetic } from './magnetic';
import { mount as mountCar } from './demos/car';
import { mount as mountKiosk } from './demos/kiosk';
import { mount as mountNova } from './demos/nova';
import { mount as mountReceipt } from './demos/receipt';
import { mount as mountRents } from './demos/rents';
import { mount as mountRobot } from './demos/robot';

const demoMounters: Record<string, (root: HTMLElement) => void> = {
  car: mountCar,
  receipt: mountReceipt,
  nova: mountNova,
  rents: mountRents,
  robot: mountRobot,
  kiosk: mountKiosk,
};

const visibleShare = 0.35;

function mountDemosWhenVisible(): void {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) {
          return;
        }

        const root = entry.target as HTMLElement;
        const mountDemo = demoMounters[root.dataset.demo ?? ''];

        observer.unobserve(root);
        mountDemo?.(root);
      });
    },
    { threshold: visibleShare },
  );

  document.querySelectorAll<HTMLElement>('[data-demo]').forEach((root) => observer.observe(root));
}

document.querySelectorAll<HTMLElement>('[data-ink]').forEach(mountInk);
mountDemosWhenVisible();

document.querySelectorAll<HTMLButtonElement>('[data-copy-email]').forEach((button) => {
  mountCopyEmail(button);
  mountMagnetic(button);
});

document.querySelectorAll<HTMLElement>('[data-gallery-page]').forEach(mountGalleryDialog);
