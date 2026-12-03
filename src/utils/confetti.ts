import confetti from 'canvas-confetti';

const ROMANTIC_COLORS = ['#B83B52', '#E5A09B', '#F4C2B8', '#D97B6C', '#E6B86A'];

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function getHeartShape(): confetti.Shape | undefined {
  try {
    if (typeof confetti.shapeFromPath === 'function') {
      return confetti.shapeFromPath({
        path: 'M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z',
      });
    }
  } catch {
    return undefined;
  }
  return undefined;
}

export function fireRomanticBurst(): void {
  if (prefersReducedMotion()) return;
  const heart = getHeartShape();
  const shapes: confetti.Shape[] = heart ? [heart, 'circle'] : ['circle', 'square'];

  confetti({
    particleCount: 55,
    spread: 68,
    origin: { y: 0.62 },
    colors: ROMANTIC_COLORS,
    shapes,
    scalar: 1.05,
  });
}

export function fireGrandCelebration(): void {
  if (prefersReducedMotion()) return;
  const heart = getHeartShape();
  const shapes: confetti.Shape[] = heart ? [heart, 'circle'] : ['circle', 'square'];

  confetti({
    particleCount: 65,
    angle: 60,
    spread: 58,
    origin: { x: 0.15, y: 0.65 },
    colors: ROMANTIC_COLORS,
    shapes,
    scalar: 1.1,
  });

  confetti({
    particleCount: 65,
    angle: 120,
    spread: 58,
    origin: { x: 0.85, y: 0.65 },
    colors: ROMANTIC_COLORS,
    shapes,
    scalar: 1.1,
  });
}
