/**
 * Live scroll values, written once per scroll update by SmoothScroll.
 *
 * Deliberately a mutable object + listener set rather than React state:
 * per-frame consumers (progress bar, nav, the WebGL scene's useFrame) read
 * or subscribe without causing React re-renders.
 */
export interface ScrollSnapshot {
  /** Pixels scrolled from the top. */
  y: number;
  /** 0 → 1 across the whole document. */
  progress: number;
  /** Pixels per second; signed. */
  velocity: number;
  /** 1 = down, -1 = up. */
  direction: 1 | -1;
}

type Listener = (state: Readonly<ScrollSnapshot>) => void;

export const scrollState: ScrollSnapshot = { y: 0, progress: 0, velocity: 0, direction: 1 };

const listeners = new Set<Listener>();

export function updateScrollState(next: ScrollSnapshot) {
  Object.assign(scrollState, next);
  listeners.forEach((listener) => listener(scrollState));
}

/** Subscribe to scroll updates. Fires immediately with the current state. */
export function subscribeScroll(listener: Listener): () => void {
  listeners.add(listener);
  listener(scrollState);
  return () => {
    listeners.delete(listener);
  };
}
