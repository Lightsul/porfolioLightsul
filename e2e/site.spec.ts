import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { fr } from '../src/content/fr';
import { listPages } from '../src/render/routes';

const pages = listPages('http://localhost:4173').filter((entry) => entry.path !== '/404.html');
const mobileWidth = 390;
const minimumTouchSize = 44;

function findDemoPath(demo: string): string {
  const project = fr.projects.find((candidate) => candidate.demo === demo);

  return `/projets/${project?.slug}/`;
}

// Les démos ne se montent qu'une fois visibles : on s'y rend avant d'agir
async function openDemo(page: Page, demo: string) {
  await page.goto(findDemoPath(demo));

  const stage = page.locator(`[data-demo="${demo}"]`);

  await stage.scrollIntoViewIfNeeded();

  return stage;
}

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

test('galerie vide affiche le message', async ({ page }) => {
  const problems = collectConsole(page);

  await page.goto('/galerie/');

  // Ce test ne vaut que tant que photos.generated.json est vide
  test.skip((await page.locator('.photo-button').count()) > 0, 'la galerie a des photos');

  await expect(page.getByText('Les photos arrivent bientôt.')).toBeVisible();
  await expect(page.locator('main img')).toHaveCount(0);
  await expect(page.locator('dialog')).toHaveCount(0);
  expect(problems).toEqual([]);
});

test('un clic ouvre la photo en grand', async ({ page }) => {
  await page.goto('/galerie/');

  const thumbnail = page.locator('.photo-button').first();

  // La galerie est vide tant que photos.generated.json l'est
  test.skip((await thumbnail.count()) === 0, 'aucune photo dans la galerie');

  await thumbnail.click();
  await expect(page.locator('dialog')).toBeVisible();

  await page.keyboard.press('Escape');
  await expect(page.locator('dialog')).toBeHidden();
  await expect(thumbnail).toBeFocused();
});

test("le parcours suit l'ordre du contenu", async ({ page }) => {
  const problems = collectConsole(page);

  await page.goto('/parcours/');

  const expected = fr.timeline.map((entry) => entry.organization);

  await expect(page.locator('ol.timeline .timeline-organization')).toHaveText(expected);
  expect(problems).toEqual([]);
});

test.describe('sécurité et accessibilité', () => {
  test('headers de production servis', async ({ request }) => {
    const response = await request.get('/');
    const headers = response.headers();

    expect(headers['content-security-policy']).toContain("script-src 'self'");
    expect(headers['content-security-policy']).not.toMatch(/unsafe-(inline|eval)/);
    expect(headers['x-frame-options']).toBe('DENY');
    expect(headers['x-content-type-options']).toBe('nosniff');
    expect(headers['strict-transport-security']).toContain('max-age=63072000');
    expect(headers['cross-origin-opener-policy']).toBe('same-origin');
  });

  for (const entry of pages) {
    test(`aucune erreur console ni violation CSP sur ${entry.path}`, async ({ page }) => {
      const problems = collectConsole(page);

      await page.goto(entry.path);
      await page.mouse.wheel(0, 4000);
      await page.waitForTimeout(600);

      expect(problems).toEqual([]);
    });

    test(`aucune violation d'accessibilité grave sur ${entry.path}`, async ({ page }) => {
      await page.goto(entry.path);
      await page.mouse.wheel(0, 4000);
      await page.waitForTimeout(600);

      const results = await new AxeBuilder({ page }).analyze();
      const serious = results.violations.filter(
        (violation) => violation.impact === 'serious' || violation.impact === 'critical',
      );

      const summary = serious.map((violation) => {
        const targets = violation.nodes.map((node) => node.target.join(' '));

        return `${violation.id}: ${targets.join(', ')}`;
      });

      expect(summary).toEqual([]);
    });
  }

  test('une adresse inconnue renvoie 404', async ({ request }) => {
    const response = await request.get('/page-inexistante/');

    expect(response.status()).toBe(404);
  });
});

test.describe('petit écran', () => {
  test.use({ viewport: { width: mobileWidth, height: 800 } });

  for (const path of ['/', '/projets/nova/', '/galerie/']) {
    test(`aucun débordement horizontal à 390 px sur ${path}`, async ({ page }) => {
      await page.goto(path);

      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );

      expect(overflow).toBeLessThanOrEqual(0);
    });
  }

  for (const path of ['/parcours/', '/en/parcours/']) {
    test(`à 390 px, le lien de la page courante est visible sur ${path}`, async ({ page }) => {
      await page.goto(path);

      const box = await page.locator('.site-nav a[aria-current="page"]').boundingBox();

      if (!box) {
        throw new Error('Lien de la page courante introuvable');
      }

      expect(box.x).toBeGreaterThanOrEqual(0);
      expect(box.x + box.width).toBeLessThanOrEqual(mobileWidth);
      expect(box.height).toBeGreaterThanOrEqual(minimumTouchSize);

      const languageBox = await page.locator('.site-header .language-link').boundingBox();

      expect(languageBox?.height).toBeGreaterThanOrEqual(minimumTouchSize);
    });
  }
});

test('le lien de langue mène à la page jumelle', async ({ page }) => {
  await page.goto('/projets/nova/');
  await page.locator('.site-header .language-link').click();
  await expect(page).toHaveURL('/en/projets/nova/');

  await page.locator('.site-header .language-link').click();
  await expect(page).toHaveURL('/projets/nova/');
});

test.describe('mouvement réduit', () => {
  test.use({ reducedMotion: 'reduce' });

  test('la démo NOVA répond tout de suite', async ({ page }) => {
    const stage = await openDemo(page, 'nova');
    const firstAnswer = fr.ui.demos.nova.questions[0]?.answer ?? '';

    await stage.locator('.questions button').first().click();

    const answer = stage.locator('.answers > div:not([hidden])');

    await expect(answer.locator('.answer-text')).toHaveText(firstAnswer);
    await expect(answer.locator('blockquote')).toBeVisible();
    await expect(answer.locator('.verified')).toBeVisible();
  });

  test("l'encre rouge du portrait est en place", async ({ page }) => {
    await page.goto('/');

    await expect(page.locator('[data-ink]')).toHaveClass(/is-registered/);

    const transform = await page
      .locator('[data-ink] .plate.red')
      .evaluate((plate) => getComputedStyle(plate).transform);

    expect(transform).toBe('none');
  });
});

test.describe('démos', () => {
  test('la voiture suit le curseur', async ({ page }) => {
    const stage = await openDemo(page, 'car');

    await stage.locator('input').fill('110');

    await expect(stage.locator('[data-range]')).toHaveText('220');
  });

  test('le reçu revient à la première étape après 4 clics', async ({ page }) => {
    const stage = await openDemo(page, 'receipt');
    const button = stage.locator('[data-next]');
    const firstLabel = await button.textContent();

    for (let click = 0; click < 4; click += 1) {
      await button.click();
    }

    await expect(button).toHaveText(firstLabel ?? '');
    await expect(stage.locator('li.is-done')).toHaveCount(1);
  });

  test('le deuxième bouton des loyers affiche 2,3', async ({ page }) => {
    const stage = await openDemo(page, 'rents');

    await stage.locator('.toggle button').nth(1).click();

    await expect(stage.locator('output')).toHaveText('2,3');
  });

  test('un clic sur le kiosque retire une unité au stock', async ({ page }) => {
    const stage = await openDemo(page, 'kiosk');
    const snack = stage.locator('.snacks button').first();
    const counter = snack.locator('b');
    const before = Number(await counter.textContent());

    await snack.click();

    await expect(counter).toHaveText(String(before - 1));
  });

  test('tracer une ligne fait bouger le robot', async ({ page }) => {
    const stage = await openDemo(page, 'robot');
    const area = stage.locator('svg.drawing-area');
    const robot = stage.locator('.robot');
    const box = await area.boundingBox();
    const before = await robot.getAttribute('transform');

    if (!box) {
      throw new Error('Zone de dessin introuvable');
    }

    await page.mouse.move(box.x + 40, box.y + 40);
    await page.mouse.down();
    await page.mouse.move(box.x + 120, box.y + 100, { steps: 5 });
    await page.mouse.move(box.x + 200, box.y + 60, { steps: 5 });
    await page.mouse.up();

    await expect.poll(() => robot.getAttribute('transform')).not.toBe(before);
  });
});
