export class SafeHtml {
  constructor(readonly value: string) {}
}

export function escapeHtml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

export function raw(value: string): SafeHtml {
  return new SafeHtml(value);
}

function renderValue(value: unknown): string {
  if (value === null || value === undefined || value === false) {
    return '';
  }

  if (value instanceof SafeHtml) {
    return value.value;
  }

  if (Array.isArray(value)) {
    return value.map(renderValue).join('');
  }

  return escapeHtml(String(value));
}

export function html(strings: TemplateStringsArray, ...values: unknown[]): SafeHtml {
  let result = '';

  // Il y a une valeur de moins que de morceaux : la dernière vaut undefined, donc vide
  strings.forEach((text, index) => {
    result += text + renderValue(values[index]);
  });

  return new SafeHtml(result);
}
