import js from '@eslint/js';
import globals from 'globals';
import tseslint from 'typescript-eslint';

/** APIs interdites : le code est public et la CSP est stricte (voir SECURITY.md). */
const securityRules = {
  'no-eval': 'error',
  'no-implied-eval': 'error',
  'no-new-func': 'error',
  'no-script-url': 'error',
  'no-restricted-syntax': [
    'error',
    {
      selector: 'AssignmentExpression > MemberExpression[property.name=/^(innerHTML|outerHTML)$/]',
      message: 'innerHTML / outerHTML sont interdits (XSS).',
    },
    {
      selector: "CallExpression[callee.property.name='insertAdjacentHTML']",
      message: 'insertAdjacentHTML est interdit (XSS).',
    },
  ],
  'no-restricted-properties': [
    'error',
    { object: 'document', property: 'write', message: 'document.write est interdit.' },
    { object: 'document', property: 'writeln', message: 'document.writeln est interdit.' },
  ],
};

export default tseslint.config(
  { ignores: ['dist', 'node_modules', 'coverage', 'ressources', 'photos-src', 'portrait-src'] },
  js.configs.recommended,
  ...tseslint.configs.strict,
  {
    files: ['src/**/*.ts'],
    rules: securityRules,
  },
  {
    files: ['src/client/**/*.ts'],
    languageOptions: { globals: globals.browser },
  },
  {
    files: ['src/render/**/*.ts'],
    languageOptions: { globals: globals.node },
  },
  {
    files: ['scripts/**/*.ts', 'tests/**/*.ts', '*.config.{ts,js}'],
    languageOptions: { globals: globals.node },
    rules: securityRules,
  },
  {
    // La page de l'outil admin tourne dans le navigateur
    files: ['scripts/admin/public/**/*.js'],
    languageOptions: { globals: globals.browser },
    rules: securityRules,
  },
);
