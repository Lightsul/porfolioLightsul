import { assembleEmail } from '../lib/email';

const fillDuration = 600;
const copiedDuration = 1800;

export async function copyOrOpenMail(
  writeText: (text: string) => Promise<void>,
  openUrl: (url: string) => void,
): Promise<'copied' | 'opened'> {
  try {
    await writeText(assembleEmail());

    return 'copied';
  } catch {
    openUrl('mailto:' + assembleEmail());

    return 'opened';
  }
}

function openInMailApp(url: string): void {
  window.location.href = url;
}

function wait(milliseconds: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, milliseconds));
}

async function showCopied(button: HTMLButtonElement): Promise<void> {
  const originalText = button.textContent;

  button.classList.add('is-filling');
  await wait(fillDuration);

  button.textContent = button.dataset.copied ?? '';
  await wait(copiedDuration);

  button.textContent = originalText;
  button.classList.remove('is-filling');
}

export function mountCopyEmail(button: HTMLButtonElement): void {
  let isBusy = false;

  button.addEventListener('click', async () => {
    if (isBusy) {
      return;
    }

    isBusy = true;

    const writeText = (text: string) => navigator.clipboard.writeText(text);
    const result = await copyOrOpenMail(writeText, openInMailApp);

    if (result === 'copied') {
      await showCopied(button);
    }

    isBusy = false;
  });
}
