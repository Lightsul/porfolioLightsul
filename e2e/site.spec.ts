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

test('la page Projets liste les 7 projets', async ({ page }) => {
  const problems = collectConsole(page);

  await page.goto('/projets/');

  const projectLinks = page.locator('main a[href^="/projets/"]:not([href="/projets/ce-site/"])');

  await expect(projectLinks).toHaveCount(7);
  await expect(page.locator('main a[href="/projets/ce-site/"]')).toHaveCount(1);
  await expect(page.locator('[data-demo]')).toHaveCount(0);
  expect(problems).toEqual([]);
});

test('chaque page de projet a sa démo et mène au suivant', async ({ page }) => {
  const problems = collectConsole(page);
  const slugs = [
    'esteban',
    'hack4impact',
    'nova',
    'loyers',
    'robot-inf1900',
    'kiosque-polyphoto',
    'gestes',
  ];

  for (const [index, slug] of slugs.entries()) {
    const nextSlug = slugs[(index + 1) % slugs.length];

    await page.goto(`/projets/${slug}/`);

    await expect(page.locator('[data-demo]')).toHaveCount(1);
    await expect(page.locator('[data-next-project]')).toHaveAttribute(
      'href',
      `/projets/${nextSlug}/`,
    );
  }

  expect(problems).toEqual([]);
});

test('la page Ce site renvoie vers SECURITY.md et le README', async ({ page }) => {
  const problems = collectConsole(page);

  await page.goto('/en/projets/ce-site/');

  await expect(page.locator('main a[href$="/blob/main/SECURITY.md"]')).toHaveCount(1);
  await expect(page.locator('main a[href$="#readme"]')).toHaveCount(1);
  expect(problems).toEqual([]);
});
