const AIR_DENSITY = 1.2;
const DRAG_AREA = 0.12;
const ROLLING_RESISTANCE = 0.005;
const MASS_KG = 300;
const GRAVITY = 9.81;
const BATTERY_WH = 5000;

// Modèle simplifié : traînée de l'air plus résistance au roulement
export function estimateRangeKm(speedKmh: number): number {
  const speed = speedKmh / 3.6;
  const airPower = 0.5 * AIR_DENSITY * DRAG_AREA * speed ** 3;
  const rollingPower = ROLLING_RESISTANCE * MASS_KG * GRAVITY * speed;
  const power = airPower + rollingPower;
  const rangeKm = (BATTERY_WH / power) * speed * 3.6;

  return Math.round(rangeKm);
}
