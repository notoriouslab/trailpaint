/**
 * MapToast — passive listener for overlay-load-failed notifications.
 *
 * Hardened against external spoofing: the event goes through a module-private
 * listener set (overlayLoadFailed.ts), not a window event any script could fire.
 *
 * Auto-hides after 4s. Excluded from captureMap exports via `.map-toast`
 * filter (it's a transient notification, not map content).
 */

import { useEffect, useRef, useState } from 'react';
import { t } from '../i18n';
import { subscribeOverlayLoadFailed } from './overlayLoadFailed';

const TOAST_DURATION_MS = 4000;

export default function MapToast() {
  const [msg, setMsg] = useState('');
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const handler = () => {
      setMsg(t('overlay.loadFailed'));
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => setMsg(''), TOAST_DURATION_MS);
    };
    const unsubscribe = subscribeOverlayLoadFailed(handler);
    return () => {
      unsubscribe();
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  if (!msg) return null;
  return (
    <div className="map-toast" role="status" aria-live="polite">
      {msg}
    </div>
  );
}
