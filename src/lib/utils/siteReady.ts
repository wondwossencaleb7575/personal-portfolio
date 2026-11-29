/**
 * A one-shot "the site is revealed" signal.
 *
 * The preloader fires it as its curtain lifts; intro animations and the
 * deferred 3D scene wait for it. A tiny module-level emitter is enough —
 * no global state library needed.
 */
type Listener = () => void;

let ready = false;
const listeners = new Set<Listener>();

export function markSiteReady() {
  if (ready) return;
  ready = true;
  listeners.forEach((listener) => listener());
  listeners.clear();
}

export function isSiteReady() {
  return ready;
}

/** Runs `listener` once the site is ready (immediately if it already is). Returns an unsubscribe. */
export function onSiteReady(listener: Listener): () => void {
  if (ready) {
    listener();
    return () => {};
  }
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
