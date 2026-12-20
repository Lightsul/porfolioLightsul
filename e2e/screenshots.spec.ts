import { test } from '@playwright/test';

/** Captures visuelles (lancées seulement avec SHOTS=dossier). */
const dir = process.env.SHOTS;

test.describe('captures', () => {
  test.skip(!dir, 'SHOTS non défini');
  test.use({ locale: 'fr-CA' });

  test('pages', async ({ page }, info) => {
    const p = info.project.name;
    await page.goto('/');
    await page.waitForTimeout(450);
    await page.screenshot({ path: `${dir}/${p}-00-iris.png` });
    await page.waitForTimeout(2600);
    await page.screenshot({ path: `${dir}/${p}-01-hero.png` });

    const shoot = async (selector: string, name: string, extra = 0) => {
      await page.locator(selector).first().scrollIntoViewIfNeeded();
      if (extra) await page.mouse.wheel(0, extra);
      await page.waitForTimeout(1300);
      await page.screenshot({ path: `${dir}/${p}-${name}.png` });
    };
    await shoot('#vision-title', '02-vision');
    await shoot('#projets-title', '03-projets');
    await shoot('#project-robot-inf1900', '04-projets-petits', 200);
    await shoot('#parcours-title', '05-parcours');
    // Séquence terminal → viseur : on se place à des points précis de la progression.
    const at = async (progress: number, name: string) => {
      await page.evaluate((pr) => {
        const el = document.getElementById('photo');
        if (!el) return;
        const top = el.getBoundingClientRect().top + window.scrollY;
        window.scrollTo(0, top + pr * 1.8 * window.innerHeight);
      }, progress);
      await page.waitForTimeout(2600);
      await page.screenshot({ path: `${dir}/${p}-${name}.png` });
    };
    await at(0.12, '06-terminal');
    await at(0.47, '07-viseur');
    await at(0.75, '08-accroche');
    await shoot('[data-photo]', '09-galerie', 200);
    await shoot('#contact-title', '10-contact');
    await page.locator('[data-photo]').first().click();
    await page.waitForTimeout(600);
    await page.screenshot({ path: `${dir}/${p}-11-lightbox.png` });
    await page.keyboard.press('Escape');

    await page.goto('/projets/hack4impact');
    await page.waitForTimeout(900);
    await page.screenshot({ path: `${dir}/${p}-12-h4i.png` });
    await page.goto('/projets/ce-site');
    await page.waitForTimeout(900);
    await page.screenshot({ path: `${dir}/${p}-13-ce-site.png` });
  });
});
