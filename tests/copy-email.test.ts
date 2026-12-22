import { describe, expect, it, vi } from 'vitest';
import { copyOrOpenMail } from '../src/client/copy-email';
import { assembleEmail } from '../src/lib/email';

describe('copyOrOpenMail', () => {
  it('le courriel ouvre mailto si le presse-papiers échoue', async () => {
    const writeText = vi.fn().mockRejectedValue(new Error('refusé'));
    const openUrl = vi.fn();

    const result = await copyOrOpenMail(writeText, openUrl);

    expect(result).toBe('opened');
    expect(openUrl).toHaveBeenCalledWith('mailto:' + assembleEmail());
  });

  it('le courriel est copié sans ouvrir mailto quand le presse-papiers marche', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    const openUrl = vi.fn();

    const result = await copyOrOpenMail(writeText, openUrl);

    expect(result).toBe('copied');
    expect(writeText).toHaveBeenCalledWith(assembleEmail());
    expect(openUrl).not.toHaveBeenCalled();
  });
});
