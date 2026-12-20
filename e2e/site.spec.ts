import { expect, test, type ConsoleMessage, type Page } from '@playwright/test';

const ROUTES = ['/', '/projets/esteban', '/projets/hack4impact', '/projets/ce-site', '/page-inexistante'];

function collectConsole(page: Page) {
  const problems: string[] = [];
  page.on('console', (m: ConsoleMessage) => {
    if (m.type() === 'error' || m.type() === 'warning') problems.push(`${m.type()}: ${m.text()}`);
  });
  page.on('pageerror', (e) => problems.push(`pageerror: ${e.message}`));
  return problems;
}

/** Saute l'intro iris pour les tests qui ne la concernent pas. */
async function skipIntro(page: Page) {
  await page.addInitScript(() => {
    try {
      sessionStorage.setItem('intro-seen', '1');
    } catch {
      /* ignore */
    }
  });
}

test.describe('sécurité', () => {
  test('headers de production servis', async ({ request }) => {
    const res = await request.get('/');
    const h = res.headers();
    expect(h['content-security-policy']).toContain("script-src 'self'");
    expect(h['content-security-policy']).not.toMatch(/unsafe-(inline|eval)/);
    expect(h['x-frame-options']).toBe('DENY');
    expect(h['x-content-type-options']).toBe('nosniff');
    expect(h['strict-transport-security']).toContain('max-age=63072000');
    expect(h['cross-origin-opener-policy']).toBe('same-origin');
  });

  for (const route of ROUTES) {
    test(`aucune erreur console ni violation CSP sur ${route}`, async ({ page }) => {
      const problems = collectConsole(page);
      await page.goto(route);
      await page.waitForTimeout(2200); // laisse l'intro et les animations se jouer
      await page.mouse.wheel(0, 4000);
      await page.waitForTimeout(600);
      expect(problems).toEqual([]);
    });
  }

  test('aucune requête vers un tiers, aucun cookie, stockage limité', async ({ page, baseURL }) => {
    const origins = new Set<string>();
    page.on('request', (r) => {
      const u = new URL(r.url());
      if (u.protocol.startsWith('http')) origins.add(u.origin);
    });
    await page.goto('/');
    await page.waitForTimeout(2000);
    expect([...origins]).toEqual([new URL(baseURL ?? '').origin]);
    expect(await page.evaluate(() => document.cookie)).toBe('');
    expect(await page.evaluate(() => Object.keys(sessionStorage))).toEqual(['intro-seen']);
    expect(await page.evaluate(() => Object.keys(localStorage))).toEqual([]);
  });

  test('liens externes avec rel="noopener noreferrer"', async ({ page }) => {
    await skipIntro(page);
    await page.goto('/');
    const rels = await page.locator('a[target="_blank"]').evaluateAll((as) => as.map((a) => a.getAttribute('rel')));
    expect(rels.length).toBeGreaterThan(0);
    for (const rel of rels) expect(rel).toBe('noopener noreferrer');
  });

  test("le courriel n'est pas dans le DOM avant le clic", async ({ page }) => {
    await skipIntro(page);
    await page.goto('/');
    expect(await page.content()).not.toMatch(/[a-z0-9.]+@gmail\.com/i);
  });
});

test.describe('parcours', () => {
  test('un seul h1, sections et navigation', async ({ page, isMobile }) => {
    await skipIntro(page);
    await page.goto('/');
    await expect(page.locator('h1')).toHaveCount(1);
    for (const id of ['projets', 'parcours', 'photo', 'contact']) await expect(page.locator(`#${id}`)).toBeAttached();
    if (!isMobile) {
      await page.getByRole('navigation').getByRole('link', { name: /Parcours|Experience/ }).click();
      await expect(page.locator('#parcours')).toBeInViewport({ ratio: 0.1 });
    }
  });

  test('bascule FR / EN et attribut lang', async ({ page }) => {
    await skipIntro(page);
    await page.goto('/');
    const start = await page.evaluate(() => document.documentElement.lang);
    await page.getByRole('button', { name: /Switch to English|Passer en français/ }).click();
    const after = await page.evaluate(() => document.documentElement.lang);
    expect(after).not.toBe(start);
  });

  test('étude de cas et 404', async ({ page }) => {
    await skipIntro(page);
    await page.goto('/projets/hack4impact');
    await expect(page.locator('h1')).toContainText('Hack4Impact');
    await page.goto('/projets/nimporte-quoi');
    await expect(page.locator('h1')).toContainText(/Hors champ|Out of frame/);
  });

  test('onglet ouvert avant un déploiement : les études de cas marchent encore', async ({ page }) => {
    await skipIntro(page);
    await page.goto('/');
    // Après un déploiement, les anciens fichiers hachés n'existent plus.
    await page.route('**/assets/*.js', (r) => r.fulfill({ status: 404 }));
    await page.locator('a[href="/projets/esteban"]').first().click();
    await expect(page.locator('h1')).toContainText('Esteban');
  });

  test("le logo ramène en haut de l'accueil", async ({ page }) => {
    await skipIntro(page);
    await page.goto('/projets/hack4impact');
    await expect(page.locator('h1')).toBeVisible();
    await page.evaluate(() => window.scrollTo(0, 1500));
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(1000);
    await page.locator('header a[href="/"]').click();
    await expect(page.locator('#hero-title')).toBeAttached();
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
  });

  test('une ancre mal formée ne casse pas la page', async ({ page }) => {
    const problems = collectConsole(page);
    await skipIntro(page);
    await page.goto('/#%');
    await page.waitForTimeout(300); // le défilement vers l'ancre part après 60 ms
    await expect(page.locator('h1')).toBeVisible();
    expect(problems).toEqual([]);
  });

  test('titres de page : étude de cas (avec ou sans barre finale) et 404', async ({ page }) => {
    await skipIntro(page);
    for (const path of ['/projets/hack4impact', '/projets/hack4impact/']) {
      await page.goto(path);
      await expect(page).toHaveTitle(/Hack4Impact/);
    }
    for (const path of ['/page-inexistante', '/projets/robot-inf1900']) {
      await page.goto(path);
      await expect(page).toHaveTitle(/Hors champ|Out of frame/);
    }
  });

  test.describe('en anglais', () => {
    test.use({ locale: 'en-CA' });
    test("libellés d'accessibilité traduits", async ({ page }) => {
      await skipIntro(page);
      await page.goto('/');
      await expect(page.getByRole('navigation', { name: 'Main navigation' })).toBeAttached();
      await expect(page.getByRole('group', { name: 'Filters' })).toBeAttached();
    });
  });

  test('lightbox au clavier', async ({ page }) => {
    await skipIntro(page);
    await page.goto('/');
    const first = page.locator('[data-photo]').first();
    await first.scrollIntoViewIfNeeded();
    await first.click();
    const dialog = page.locator('dialog[open]');
    await expect(dialog).toBeVisible();
    await expect(dialog).toContainText('01 /');
    await page.keyboard.press('ArrowRight');
    await expect(dialog).toContainText('02 /');
    await page.keyboard.press('Escape');
    await expect(page.locator('dialog[open]')).toHaveCount(0);
  });

  test('« retour » avec la lightbox ouverte : la page défile encore', async ({ page }) => {
    await skipIntro(page);
    await page.goto('/projets/esteban');
    await page.locator('article a[href="/#projets"]').click();
    const first = page.locator('[data-photo]').first();
    await first.scrollIntoViewIfNeeded();
    await first.click();
    await expect(page.locator('dialog[open]')).toBeVisible();
    await page.goBack();
    await expect(page.locator('h1')).toContainText('Esteban');
    await expect(page.locator('html')).not.toHaveClass(/lenis-stopped/);
    expect(await page.evaluate(() => document.documentElement.style.overflow)).toBe('');
  });

  test("le panneau d'infos de la lightbox défile sur petit écran", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 700 });
    await skipIntro(page);
    await page.goto('/');
    const first = page.locator('[data-photo]').first();
    await first.scrollIntoViewIfNeeded();
    await first.click();
    const panel = page.locator('dialog[open] aside');
    await panel.hover();
    await page.mouse.wheel(0, 200);
    await expect.poll(() => panel.evaluate((el) => el.scrollTop)).toBeGreaterThan(0);
  });

  test('pas de défilement horizontal', async ({ page }) => {
    await skipIntro(page);
    await page.goto('/');
    await page.waitForTimeout(800);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow).toBeLessThanOrEqual(0);
  });
});

test.describe('mouvement réduit', () => {
  test.use({ reducedMotion: 'reduce' });

  test("pas d'intro iris et accroche visible", async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('button', { name: /^(Passer|Skip) →$/ })).toHaveCount(0);
    await expect(page.locator('#photo-title')).toBeAttached();
  });
});
