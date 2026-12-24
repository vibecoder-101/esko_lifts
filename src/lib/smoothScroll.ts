import type Lenis from 'lenis';

/**
 * Single shared handle on the page's Lenis instance, so the intro can hold the
 * page still and components can scroll to a position without prop drilling.
 */
let instance: Lenis | null = null;
let locked = false;

// Every page opens at the top; don't let a reload restore a mid-page position.
window.history.scrollRestoration = 'manual';

export function registerLenis(lenis: Lenis | null) {
  instance = lenis;
  if (locked) instance?.stop();
}

export function setScrollLocked(next: boolean) {
  locked = next;
  document.documentElement.classList.toggle('scroll-locked', next);
  if (next) instance?.stop();
  else instance?.start();
}

export function scrollToY(y: number, { immediate = false } = {}) {
  if (instance) instance.scrollTo(y, { immediate, force: true });
  else window.scrollTo({ top: y, behavior: 'instant' });
}
