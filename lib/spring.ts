// A tiny 2D spring for pointer-driven motion (tilt, magnetic CTA).
// Critically damped by default (damping = 2√(k·m)): it settles without
// overshoot, because nothing in the system bounces.
export function createSpring(onUpdate: (x: number, y: number) => void, { stiffness = 170, mass = 1 } = {}) {
  const damping = 2 * Math.sqrt(stiffness * mass);
  let x = 0;
  let y = 0;
  let vx = 0;
  let vy = 0;
  let tx = 0;
  let ty = 0;
  let raf = 0;
  let last = 0;

  const step = (t: number) => {
    const dt = Math.min(0.032, (t - last) / 1000 || 0.016);
    last = t;
    vx += ((-stiffness * (x - tx) - damping * vx) / mass) * dt;
    vy += ((-stiffness * (y - ty) - damping * vy) / mass) * dt;
    x += vx * dt;
    y += vy * dt;
    if (Math.abs(x - tx) < 0.005 && Math.abs(y - ty) < 0.005 && Math.abs(vx) < 0.005 && Math.abs(vy) < 0.005) {
      x = tx;
      y = ty;
      vx = vy = 0;
      raf = 0;
      onUpdate(x, y);
      return;
    }
    onUpdate(x, y);
    raf = requestAnimationFrame(step);
  };

  return {
    set(nx: number, ny: number) {
      tx = nx;
      ty = ny;
      if (!raf) {
        last = performance.now();
        raf = requestAnimationFrame(step);
      }
    },
    stop() {
      cancelAnimationFrame(raf);
      raf = 0;
    },
  };
}
