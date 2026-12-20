/**
 * Seul usage du stockage navigateur sur le site : se souvenir, pour la session,
 * que l'intro « iris » a déjà été vue. Tout accès est protégé : en navigation privée
 * ou avec le stockage bloqué, on rejoue simplement l'intro, sans erreur.
 */
const KEY = 'intro-seen';

export function hasSeenIntro(): boolean {
  try {
    return window.sessionStorage.getItem(KEY) === '1';
  } catch {
    return false;
  }
}

export function markIntroSeen(): void {
  try {
    window.sessionStorage.setItem(KEY, '1');
  } catch {
    /* stockage indisponible : sans conséquence */
  }
}
