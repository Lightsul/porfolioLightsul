import { find } from './demos/dom';

export function mountGalleryDialog(root: HTMLElement): void {
  const dialog = find<HTMLDialogElement>(root, '[data-photo-dialog]');
  const image = find<HTMLImageElement>(dialog, '.photo-dialog-image');
  const title = find<HTMLElement>(dialog, '.photo-dialog-title');
  const settings = find<HTMLElement>(dialog, '.photo-dialog-settings');
  const closeButton = find<HTMLButtonElement>(dialog, '[data-photo-close]');

  let openedFrom: HTMLButtonElement | null = null;

  const openPhoto = (button: HTMLButtonElement): void => {
    const data = button.dataset;

    image.srcset = data.photoSrcset ?? '';
    image.src = data.photoSrc ?? '';
    image.alt = data.photoAlt ?? '';
    title.textContent = data.photoTitle ?? '';
    settings.textContent = data.photoSettings ?? '';
    openedFrom = button;
    dialog.showModal();
  };

  root.querySelectorAll<HTMLButtonElement>('.photo-button').forEach((button) => {
    button.addEventListener('click', () => openPhoto(button));
  });

  closeButton.addEventListener('click', () => dialog.close());

  // Un clic sur le fond (le dialog lui-même) ferme aussi
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) {
      dialog.close();
    }
  });

  // Safari et Firefox sur Mac ne donnent pas le focus au bouton cliqué : on le rend nous-mêmes
  dialog.addEventListener('close', () => openedFrom?.focus());
}
