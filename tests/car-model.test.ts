import { describe, expect, it } from 'vitest';
import { estimateRangeKm } from '../src/client/demos/car-model';

describe('modèle de la voiture solaire', () => {
  it('donne 429 km à 70 km/h', () => {
    expect(estimateRangeKm(70)).toBe(429);
  });

  it('donne 220 km à 110 km/h', () => {
    expect(estimateRangeKm(110)).toBe(220);
  });

  it('va plus loin quand on roule moins vite', () => {
    expect(estimateRangeKm(40)).toBeGreaterThan(estimateRangeKm(70));
  });
});
