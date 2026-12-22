export function mountGalleryDialog(root: HTMLElement): void {
  const dialog = root.querySelector<HTMLDialogElement>('[data-photo-dialog]');

  if (!dialog) {
    return;
  }

  const image = dialog.querySelector<HTMLImageElement>('.photo-dialog-image');
  const title = dialog.querySelector<HTMLElement>('.photo-dialog-title');
  const settings = dialog.querySelector<HTMLElement>('.photo-dialog-settings');
  const closeButton = dialog.querySelector<HTMLButtonElement>('[data-photo-close]');

  if (!image || !title || !settings || !closeButton) {
    return;
  }

  let openedFrom: HTMLButtonElement | null = null;

  const openPhoto = (button: HTMLButtonElement): void => {
    const data = button.dataset;

    image.src = data.photoSrc ?? '';
    image.srcset = data.photoSrcset ?? '';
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
