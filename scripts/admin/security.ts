import { timingSafeEqual } from 'node:crypto';

// Refuser tout autre Host bloque une page web qui viserait 127.0.0.1 par un faux nom de domaine
export function isAllowedHost(host: string | undefined, port: number): boolean {
  return host === `127.0.0.1:${port}`;
}

export function hasValidToken(header: string | string[] | undefined, token: string): boolean {
  if (typeof header !== 'string') {
    return false;
  }

  const received = Buffer.from(header);
  const expected = Buffer.from(token);

  if (received.length !== expected.length) {
    return false;
  }

  return timingSafeEqual(received, expected);
}
