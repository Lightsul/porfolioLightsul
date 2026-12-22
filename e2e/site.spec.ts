import { expect, test, type Page } from '@playwright/test';

function collectConsole(page: Page): string[] {
  const problems: string[] = [];

  page.on('console', (message) => {
    if (message.type() === 'error' || message.type() === 'warning') {
      problems.push(`${message.type()}: ${message.text()}`);
    }
  });
  page.on('pageerror', (error) => problems.push(`pageerror: ${error.message}`));

  return problems;
}

test("l'accueil montre les sections dans l'ordre", async ({ page }) => {
  const problems = collectConsole(page);

  await page.goto('/');

  const titles = await page.locator('main h2').allTextContents();

  expect(titles).toEqual([
    'En ce moment',
    'Hackathon CodeML 2026',
    'Autres projets',
    'Hors du code',
    'On se parle ?',
  ]);
  expect(problems).toEqual([]);
});

test('le courriel est copié', async ({ page, context }) => {
  const problems = collectConsole(page);

  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/');

  const button = page.locator('#contact [data-copy-email]');

  await button.scrollIntoViewIfNeeded();
  await button.click();

  await expect(button).toHaveText('Courriel copié ✓');

  const copiedText = await page.evaluate(() => navigator.clipboard.readText());

  expect(copiedText).toContain('@');
  expect(problems).toEqual([]);
});
