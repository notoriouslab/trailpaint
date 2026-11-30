import { useEffect, useCallback, useMemo, useState, useRef } from 'react';
import { isValidSrc } from './isValidSrc';
import { parseDeepLink, resolveFocus, shareBase } from './deepLink';
import { usePlayerStore } from './usePlayerStore';
import { migrateProject } from '../core/utils/migrateProject';
import { decodeShareLink } from '../core/utils/shareLink';
import { loadCompilation, orderCompilationSpots } from '../core/utils/compilations';
import type { Compilation, Project } from '../core/models/types';
import { t } from '../i18n';
import PlayerMap from './PlayerMap';
import SpotListPanel from './SpotListPanel';
import PlaybackControl from './PlaybackControl';
import DioramaToggle from './DioramaToggle';
import DioramaSlot from './DioramaSlot';
import { isDioramaEligible } from '../diorama/extent';
import { hasWebGL2 } from '../diorama/webgl';

/** Compilation id format: kebab-case alphanumerics, prevents path injection. */
function isValidCompilationId(id: string): boolean {
  return /^[a-z0-9][a-z0-9-]{0,63}$/.test(id);
}

export default function PlayerApp() {
  const project = usePlayerStore((s) => s.project);
  const error = usePlayerStore((s) => s.error);
  const loadProject = usePlayerStore((s) => s.loadProject);
  const setError = usePlayerStore((s) => s.setError);
  const setPlaying = usePlayerStore((s) => s.setPlaying);
  const setActiveSpot = usePlayerStore((s) => s.setActiveSpot);
  const setCurrentYear = usePlayerStore((s) => s.setCurrentYear);
  const setShareBase = usePlayerStore((s) => s.setShareBase);
  const loadSeq = usePlayerStore((s) => s.loadSeq);
  // 029 D6: the 3D view is session state for the story loaded at this loadSeq;
  // loading another story returns to 2D without an effect.
  // 037 D7: a story with startView '3d' opens in 3D instead, until the user
  // picks flat for this load (flatSeq); worked out at render, so the 2D map
  // is never built first.
  const [dioramaSeq, setDioramaSeq] = useState<number | null>(null);
  const [flatSeq, setFlatSeq] = useState<number | null>(null);
  const exitDiorama = useCallback(() => {
    setDioramaSeq(null);
    setFlatSeq(loadSeq);
  }, [loadSeq]);

  // URL params
  const [params] = useState(() => new URLSearchParams(window.location.search));
  const isEmbed = params.get('embed') === '1';
  // 037 D7: embeds always open flat
  const wantsStart3d = useMemo(
    () => !isEmbed && project?.startView === '3d' && isDioramaEligible(project, hasWebGL2()),
    [isEmbed, project],
  );
  const diorama = dioramaSeq === loadSeq || (wantsStart3d && flatSeq !== loadSeq);
  // 027: ?spot= / ?year= open the story on one spot at one year (no autoplay).
  const [deepLink] = useState(() => parseDeepLink(params));
  // Only ?src= loads apply a deep link, so only they skip autoplay for one.
  const hasDeepLink = params.has('src') && (deepLink.spot !== null || deepLink.year !== null);
  const autoplay = params.get('autoplay') === '1' && !hasDeepLink;
  const focusTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(focusTimer.current), []);

  // Strip load-time params/hash from the URL once a project is in memory. Keeps
  // the standalone player address bar as clean as the Editor's /s/:id shares —
  // reload returns to the landing drop-zone, matching the #share= flow where
  // the hash is effectively consumed on load. Skipped in embed mode so an
  // iframe reload keeps `?embed=1` and renders the embed shell, not the
  // landing card.
  const cleanUrl = useCallback(() => {
    if (isEmbed) return;
    try {
      window.history.replaceState('', '', window.location.pathname);
    } catch { /* older browsers / sandboxed contexts — leave URL as-is */ }
  }, [isEmbed]);

  // Load project on mount: ?compilation= → ?src= → localStorage → #share=
  useEffect(() => {
    // 0. Check ?compilation= param (multi-segment bundle from catalog.json)
    const compId = params.get('compilation');
    if (compId) {
      if (!isValidCompilationId(compId)) {
        console.warn('Invalid compilation id');
        setError(t('player.error.compilation'));
        return;
      }
      fetch('/stories/catalog.json', { signal: AbortSignal.timeout(30000) })
        .then((r) => {
          if (!r.ok) throw new Error(`HTTP ${r.status}`);
          return r.json();
        })
        .then((catalog: { compilations?: Compilation[] }) => {
          const comp = catalog.compilations?.find((c) => c.id === compId);
          if (!comp) throw new Error('Compilation not found');
          return loadCompilation(comp);
        })
        .then(({ compilation, spots, routes, failedSegments }) => {
          const ordered = orderCompilationSpots(spots, compilation.playback);
          if (ordered.length === 0) {
            setError(t('player.error.compilationEmpty'));
            return;
          }
          const merged: Project = {
            version: 5,
            name: compilation.title,
            center: ordered[0].latlng,
            zoom: 4,
            spots: ordered,
            routes,
          };
          loadProject(merged);
          cleanUrl();
          if (failedSegments.length > 0) {
            console.warn('Compilation partial fail:', failedSegments);
          }
        })
        .catch((e) => {
          const msg = e instanceof Error && e.name === 'TimeoutError'
            ? t('player.error.timeout') : t('player.error.compilation');
          setError(msg);
        });
      return;
    }

    // 1. Check ?src= param (embed mode — fetch same-origin JSON)
    const src = params.get('src');
    if (src) {
      if (!isValidSrc(src)) {
        console.warn('Invalid embed source: only /stories/, /taiwan/ or /examples/routes/ JSON allowed');
        return;
      }
      fetch(src, { signal: AbortSignal.timeout(30000) })
        .then((r) => {
          if (!r.ok) throw new Error(`HTTP ${r.status}`);
          return r.json();
        })
        .then((raw) => {
          const data = migrateProject(raw);
          loadProject(data);
          setShareBase(shareBase(window.location.origin, params, isValidSrc));
          // The year applies before the map mounts, so it opens on that year's
          // map; the spot follows after the same 1s the autoplay waits, so the
          // whole story shows first and then the map flies in.
          const focus = resolveFocus(data, deepLink);
          if (focus.year !== null) setCurrentYear(focus.year);
          const idx = focus.index;
          clearTimeout(focusTimer.current);
          if (idx !== null) focusTimer.current = setTimeout(() => setActiveSpot(idx), 1000);
          cleanUrl();
        })
        .catch((e) => {
          const msg = e instanceof Error && e.name === 'TimeoutError'
            ? t('player.error.timeout') : t('player.error.load');
          setError(msg);
        });
      return;
    }

    // 2. Check localStorage (from Editor "Story Mode" button)
    const stored = localStorage.getItem('trailpaint-player-project');
    if (stored) {
      localStorage.removeItem('trailpaint-player-project');
      try {
        const data = migrateProject(JSON.parse(stored));
        loadProject(data);
        return;
      } catch { /* fall through to hash */ }
    }

    // 3. Check share link. Two sources:
    //    (A) sessionStorage 'tp_share_hash' — primary path for /s/:id backend
    //        shares. Cloudflare Worker stashes the deflate-base64 hash here
    //        and lands on /app/player/?share=ss, sidestepping URL fragment
    //        length caps that break photo-heavy shares (>~300KB).
    //    (B) window.location.hash '#share=...' — direct long-hash URLs
    //        (pre-012 shares, or Worker fallback when sessionStorage blocked).
    //    Consume-and-clear sessionStorage so "← back to editor" lands on an
    //    empty Editor (recipients shouldn't inherit an editable copy).
    let shareHash: string | null = null;
    try {
      const stored = sessionStorage.getItem('tp_share_hash');
      if (stored) {
        sessionStorage.removeItem('tp_share_hash');
        shareHash = '#share=' + stored;
      }
    } catch { /* sessionStorage unavailable (Safari private mode, quota) */ }
    if (!shareHash && window.location.hash.startsWith('#share=')) {
      shareHash = window.location.hash;
    }
    if (shareHash) {
      decodeShareLink(shareHash).then((p) => {
        if (p) {
          loadProject(p);
          cleanUrl();
        } else setError(t('player.error.share'));
      }).catch(() => setError(t('player.error.format')));
      return;
    }

    // 4. Listen for postMessage (embed with full project data including photos)
    if (isEmbed) {
      // Same-origin only: embed HTML lives on the same origin as Player (see Embed Code builder).
      // Rejects third-party iframes trying to inject project data.
      const expectedOrigin = window.location.origin;
      const handler = (e: MessageEvent) => {
        if (e.origin !== expectedOrigin) return;
        if (e.source !== window.parent) return;
        if (e.data?.type !== 'trailpaint-project' || !e.data?.data) return;
        try {
          const data = migrateProject(e.data.data);
          loadProject(data);
        } catch { /* invalid data, ignore */ }
      };
      window.addEventListener('message', handler);
      // Tell parent we're ready — use specific origin, not wildcard
      window.parent.postMessage({ type: 'trailpaint-ready' }, expectedOrigin);
      return () => window.removeEventListener('message', handler);
    }

    // 5. Story-mode cross-tab — three transports Editor may use.
    //    BroadcastChannel is primary for iOS Safari, where `window.opener` can
    //    be null and localStorage has cross-tab ITP isolation. The opener path
    //    stays as legacy fallback for older browsers.
    if (!isEmbed) {
      const expectedOrigin = window.location.origin;
      const cleanups: Array<() => void> = [];

      // 5a. BroadcastChannel: Player broadcasts 'player-ready', Editor posts back
      if (typeof BroadcastChannel === 'function') {
        const channel = new BroadcastChannel('trailpaint-player');
        const onChannel = (ev: MessageEvent) => {
          if (ev.data?.type !== 'project' || !ev.data?.data) return;
          try {
            const data = migrateProject(ev.data.data);
            loadProject(data);
          } catch { /* ignore bad payload */ }
        };
        channel.addEventListener('message', onChannel);
        try { channel.postMessage({ type: 'player-ready' }); } catch { /* noop */ }
        cleanups.push(() => { channel.removeEventListener('message', onChannel); channel.close(); });
      }

      // 5b. window.opener postMessage
      if (window.opener) {
        const openerHandler = (e: MessageEvent) => {
          if (e.origin !== expectedOrigin) return;
          if (e.source !== window.opener) return;
          if (e.data?.type !== 'trailpaint-project' || !e.data?.data) return;
          try {
            const data = migrateProject(e.data.data);
            loadProject(data);
          } catch { /* ignore */ }
        };
        window.addEventListener('message', openerHandler);
        try {
          window.opener.postMessage({ type: 'trailpaint-opener-ready' }, expectedOrigin);
        } catch { /* opener gone — channel path still has a chance */ }
        cleanups.push(() => window.removeEventListener('message', openerHandler));
      }

      if (cleanups.length > 0) {
        return () => cleanups.forEach((c) => c());
      }
    }
  }, [params, loadProject, setError, isEmbed, cleanUrl, deepLink, setShareBase, setCurrentYear, setActiveSpot]);

  // Autoplay: trigger 1s after project loads so FitBounds has time to show
  // the whole route before FlyToActive zooms in on spot 1.
  useEffect(() => {
    if (!autoplay || !project || project.spots.length === 0) return;
    const t = setTimeout(() => setPlaying(true), 1000);
    return () => clearTimeout(t);
  }, [autoplay, project, setPlaying]);

  // Handle file drop / file input
  const handleFile = useCallback((file: File) => {
    if (file.size > 20 * 1024 * 1024) {
      setError(t('player.error.tooLarge'));
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const raw = JSON.parse(reader.result as string);
        const data = migrateProject(raw);
        loadProject(data);
      } catch (e) {
        setError(`${t('player.error.load')}：${e instanceof Error ? e.message : t('player.error.parse')}`);
      }
    };
    reader.onerror = () => setError(t('player.error.read'));
    reader.readAsText(file);
  }, [loadProject, setError]);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  }, [handleFile]);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
  }, []);

  const handleFileInput = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
  }, [handleFile]);

  // No project loaded
  if (!project) {
    // Embed mode: show empty map placeholder (no landing page)
    if (isEmbed) {
      return (
        <div className="player-app">
          <div className="player-embed-empty">
            {error
              ? <span className="player-embed-empty__text">{error}</span>
              : <span className="player-embed-empty__text">{t('player.embed.empty')}</span>}
          </div>
        </div>
      );
    }

    // Standalone mode: full landing page with drop zone
    return (
      <div className="player-app">
        <div
          className="player-landing"
          onDrop={handleDrop}
          onDragOver={handleDragOver}
        >
          <div className="player-landing__card">
            <h1 className="player-landing__title">{t('player.title')}</h1>
            <p className="player-landing__desc">
              {t('player.landing.desc')}
            </p>
            <label className="player-landing__btn">
              {t('player.landing.btn')}
              <input
                type="file"
                accept=".json,.trailpaint.json"
                onChange={handleFileInput}
                hidden
              />
            </label>
            {error && <p className="player-landing__error">{error}</p>}
          </div>
        </div>
      </div>
    );
  }

  // Map view (project loaded)
  return (
    <div className={`player-app${project.layout === 'site' ? ' player-app--site' : ''}`}>
      <div className="player-main">
        <SpotListPanel />
        <div className="player-map-area">
          {diorama ? <DioramaSlot onExit={exitDiorama} /> : <PlayerMap key={loadSeq} />}
          <DioramaToggle
            project={project}
            active={diorama}
            onToggle={() => (diorama ? exitDiorama() : setDioramaSeq(loadSeq))}
          />
        </div>
      </div>
      <PlaybackControl />
    </div>
  );
}
