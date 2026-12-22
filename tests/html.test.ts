import { describe, expect, it } from 'vitest';
import { html, raw } from '../src/render/html';

describe('html', () => {
  it('html échappe les valeurs', () => {
    const result = html`<p>${'<b>&"\''}</p>`;

    expect(result.value).toBe('<p>&lt;b&gt;&amp;&quot;&#39;</p>');
  });

  it('html garde le HTML de confiance', () => {
    const result = html`<p>${raw('<b>x</b>')}</p>`;

    expect(result.value).toBe('<p><b>x</b></p>');
  });

  it('html joint les tableaux et ignore les vides', () => {
    const result = html`${['a', html`<i>b</i>`, null, false, undefined, 3]}`;

    expect(result.value).toBe('a<i>b</i>3');
  });
});
