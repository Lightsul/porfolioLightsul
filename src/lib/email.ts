/**
 * Le courriel n'apparaît jamais en clair dans le HTML ni dans le JS livré :
 * il est stocké en fragments inversés et assemblé uniquement au clic.
 * Un test (tests/security.test.ts) vérifie que l'adresse complète est absente de dist/.
 */
const parts = {
  user: ['pro', 'edwinyng'],
  domain: ['com', 'gmail'],
} as const;

export function assembleEmail(): string {
  const user = [...parts.user].reverse().join('.');
  const domain = [...parts.domain].reverse().join('.');
  return `${user}${String.fromCharCode(64)}${domain}`;
}
