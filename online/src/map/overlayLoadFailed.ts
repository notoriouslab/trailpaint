/**
 * Overlay-load-failed notifications, kept in a module-private listener set so
 * only code in this bundle can raise them: previously a string window event,
 * which any script (including iframes sharing the page) could fire.
 * Separate from MapToast.tsx so that file exports components only (fast refresh).
 */
type Listener = () => void;
const listeners = new Set<Listener>();

/** Subscribe to overlay-load-failed events. Returns an unsubscribe fn. */
export function subscribeOverlayLoadFailed(fn: Listener): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

/**
 * Fire all subscribed overlay-load-failed listeners. Module-internal — caller
 * must import this function (compile-time gate) instead of guessing an event name.
 */
export function dispatchOverlayLoadFailed(): void {
  // Snapshot to avoid mutation during iteration if a listener unsubscribes itself.
  for (const fn of [...listeners]) fn();
}
