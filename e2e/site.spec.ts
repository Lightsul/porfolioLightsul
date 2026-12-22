import { expect, test } from '@playwright/test';

test("l'accueil montre les sections dans l'ordre", async ({ page }) => {
  await page.goto('/');

  const titles = await page.locator('main h2').allTextContents();

  expect(titles).toEqual([
    'En ce moment',
    'Hackathon CodeML 2026',
    'Autres projets',
    'Hors du code',
    'On se parle ?',
  ]);
});

test('le courriel est copié', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/');

  const button = page.locator('#contact [data-copy-email]');

  await button.scrollIntoViewIfNeeded();
  await button.click();

  await expect(button).toHaveText('Courriel copié ✓');

  const copiedText = await page.evaluate(() => navigator.clipboard.readText());

  expect(copiedText).toContain('@');
});
