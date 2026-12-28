/**
 * Makes a link end at its section while the page is still settling.
 *
 * For about two seconds after load, pinned sections re-measure. That moves the
 * target and cuts smooth scrolling off partway: "Recruiter" stopped up to
 * 3,100 px short (measured 2026-12-28). So whenever scrolling has been still for
 * a moment, put the target back in place. Stops when the reader takes over or
 * the time is up. Returns the stop function.
 */
export function followTarget(target: HTMLElement, ms: number, now = true): () => void {
  const STILL_MS = 150;
  const started = performance.now();
  let y = window.scrollY;
  let movedAt = now ? -Infinity : started;
  const inputs = ["wheel", "touchstart", "pointerdown", "keydown"] as const;
  const stop = () => {
    cancelAnimationFrame(frame);
    for (const type of inputs) window.removeEventListener(type, stop);
  };
  const step = () => {
    const t = performance.now();
    if (window.scrollY !== y) { y = window.scrollY; movedAt = t; }
    if (t - movedAt >= STILL_MS) {
      target.scrollIntoView({ block: "start", behavior: "instant" });
      y = window.scrollY;
    }
    if (t - started < ms) frame = requestAnimationFrame(step);
    else stop();
  };
  let frame = requestAnimationFrame(step);
  for (const type of inputs) window.addEventListener(type, stop, { passive: true });
  return stop;
}
