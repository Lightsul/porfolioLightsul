import { prefersReducedMotion } from '../motion';
import { find } from './dom';

const pixelsPerFrame = 3.2;
const directionSample = 3;
const minimumPoints = 3;

export function mount(root: HTMLElement): void {
  const area = find<SVGSVGElement>(root, 'svg');
  const line = find<SVGPathElement>(area, '.robot-line');
  const robot = find<SVGGElement>(area, '.robot');
  let frameId = 0;
  let drawnPoints: string[] | null = null;

  function placeRobot(distance: number): void {
    const length = line.getTotalLength();
    const position = line.getPointAtLength(distance);
    const ahead = line.getPointAtLength(Math.min(length, distance + directionSample));
    const behind = line.getPointAtLength(Math.max(0, distance - directionSample));
    const angle = Math.atan2(ahead.y - behind.y, ahead.x - behind.x) * (180 / Math.PI);

    robot.setAttribute('transform', `translate(${position.x} ${position.y}) rotate(${angle})`);
  }

  function followLine(): void {
    cancelAnimationFrame(frameId);

    if (prefersReducedMotion()) {
      placeRobot(line.getTotalLength());
      return;
    }

    let distance = 0;

    function step(): void {
      // La démo a quitté la page : on arrête d'animer pour rien
      if (!area.isConnected) {
        return;
      }

      distance += pixelsPerFrame;
      placeRobot(distance);

      if (distance < line.getTotalLength()) {
        frameId = requestAnimationFrame(step);
      }
    }

    step();
  }

  function setDefaultLine(): void {
    const width = area.clientWidth;
    const curve = `C${width * 0.3} 210 ${width * 0.25} 50 ${width * 0.5} 70`;
    const smoothCurve = `S${width * 0.7} 240 ${width - 40} 90`;

    line.setAttribute('d', `M30 210${curve}${smoothCurve}`);
  }

  function pointerPosition(event: PointerEvent): string {
    const box = area.getBoundingClientRect();
    const x = Math.round(event.clientX - box.left);
    const y = Math.round(event.clientY - box.top);

    return `${x} ${y}`;
  }

  area.addEventListener('pointerdown', (event) => {
    area.setPointerCapture(event.pointerId);
    cancelAnimationFrame(frameId);
    drawnPoints = [pointerPosition(event)];
  });

  area.addEventListener('pointermove', (event) => {
    if (!drawnPoints) {
      return;
    }

    drawnPoints.push(pointerPosition(event));
    line.setAttribute('d', `M${drawnPoints.join('L')}`);
  });

  area.addEventListener('pointerup', () => {
    if (drawnPoints && drawnPoints.length > minimumPoints) {
      followLine();
    }

    drawnPoints = null;
  });

  find<HTMLButtonElement>(root, '[data-replay]').addEventListener('click', followLine);

  setDefaultLine();
  followLine();
}
