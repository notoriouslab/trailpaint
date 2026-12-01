import { useState, useEffect, useRef, useCallback } from 'react';
import { useProjectStore } from '../store/useProjectStore';
import { renderExportCanvas, type ExportFormat, type CapturedMap } from '../utils/exportRenderer';
import { createBackendShare, encodeCoverJpeg, withTimeout, COVER_TIMEOUT_MS } from '../utils/shareLink';
import { isDioramaEligible, wantsDioramaCover } from '../../diorama/extent';
import { hasWebGL2 } from '../../diorama/webgl';
import { buildProjectEmbedHtml } from '../utils/embedCode';
import { t } from '../../i18n';
import type { CameraAction } from '../../diorama/exportShot';
import { useDioramaExport, type ExportView } from '../hooks/useDioramaExport';
import ChipGroup from './ChipGroup';
import './ExportWizard.css';

interface ExportWizardProps {
  baseImage: CapturedMap | null;
  onClose: () => void;
  onAdjust: (dx: number, dy: number, dZoom: number) => Promise<CapturedMap>;
  onCapture: () => Promise<void>;
  onSave: () => void;
  onOpenImportWizard: () => void;
  onExportGeojson: () => void;
  onExportKml: () => void;
}

type WizardTab = 'image' | 'backup' | 'interop';
const WIZARD_TABS: WizardTab[] = ['image', 'backup', 'interop'];

const FORMATS: ExportFormat[] = ['full', '1:1', '9:16'];
const VIEWS: ExportView[] = ['flat', '3d'];
const LABEL_CHOICES = [true, false] as const;

/** Copy text to clipboard with iOS Safari fallback */
async function copyToClipboard(text: string): Promise<boolean> {
  // Try ClipboardItem API (better iOS PWA support)
  if (navigator.clipboard?.write) {
    try {
      await navigator.clipboard.write([
        new ClipboardItem({ 'text/plain': new Blob([text], { type: 'text/plain' }) }),
      ]);
      return true;
    } catch { /* fall through */ }
  }
  // Try writeText
  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch { /* fall through */ }
  }
  // Fallback: hidden textarea + execCommand
  const ta = document.createElement('textarea');
  ta.value = text;
  ta.style.cssText = 'position:fixed;opacity:0;left:-9999px';
  document.body.appendChild(ta);
  ta.focus();
  ta.setSelectionRange(0, text.length);
  const ok = document.execCommand('copy');
  document.body.removeChild(ta);
  return ok;
}

// Type-safe i18n label lookups (no unsafe casts)
const FORMAT_LABEL: Record<ExportFormat, () => string> = {
  'full': () => t('export.format.full'),
  '1:1': () => t('export.format.1:1'),
  '9:16': () => t('export.format.9:16'),
};

function sanitizeFilename(name: string): string {
  return name.replace(/[/\\:*?"<>|]/g, '_').slice(0, 100) || 'Untitled';
}

const PAN_STEP = 80; // pixels per click

/** 2D pan and zoom per key, in the order of CameraAction. */
const FLAT_STEP: Record<CameraAction, [number, number, number]> = {
  left: [-PAN_STEP, 0, 0],
  right: [PAN_STEP, 0, 0],
  up: [0, -PAN_STEP, 0],
  down: [0, PAN_STEP, 0],
  in: [0, 0, 0.5],
  out: [0, 0, -0.5],
};

export default function ExportWizard({
  baseImage,
  onClose,
  onAdjust,
  onCapture,
  onSave,
  onOpenImportWizard,
  onExportGeojson,
  onExportKml,
}: ExportWizardProps) {
  const spots = useProjectStore((s) => s.project.spots);
  const routes = useProjectStore((s) => s.project.routes);
  const isMapMode = useProjectStore((s) => s.baseMode === 'map');
  const projectName = useProjectStore((s) => s.project.name);
  const showWatermark = useProjectStore((s) => s.watermark);
  const project = useProjectStore((s) => s.project);
  const startView = useProjectStore((s) => s.project.startView);
  const setStartView = useProjectStore((s) => s.setStartView);
  const hasData = spots.length > 0 || routes.length > 0;

  const [activeTab, setActiveTab] = useState<WizardTab>('image');
  const [format, setFormat] = useState<ExportFormat>('full');
  const [downloading, setDownloading] = useState(false);
  const [saving, setSaving] = useState(false);
  // `capturing` = first-time lazy capture when entering image tab;
  // `adjusting` = re-capture after user pan/zoom. Intentionally separate.
  const [capturing, setCapturing] = useState(false);
  const [adjusting, setAdjusting] = useState(false);
  const [toast, setToast] = useState('');

  const previewRef = useRef<HTMLCanvasElement>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(''), 2000);
  }, []);

  // 034 D4: the 3D view has its own state and never touches the 2D capture (baseImage, onCapture, onAdjust)
  const onDioramaFail = useCallback(() => showToast(t('export.view.failed')), [showToast]);
  const d3 = useDioramaExport({ project, isMapMode, format, onFail: onDioramaFail });
  const { view, pad: pad3d } = d3;
  const shown = view === '3d' ? d3.img : baseImage;
  const busy = view === '3d' ? d3.busy : adjusting || capturing;

  const handleAdjust = useCallback(async (dx: number, dy: number, dZoom: number) => {
    if (adjusting) return;
    setAdjusting(true);
    try {
      await onAdjust(dx, dy, dZoom);
    } catch (err) {
      console.error('Adjust failed:', err);
    } finally {
      setAdjusting(false);
    }
  }, [adjusting, onAdjust]);

  // Lazy capture: first time user enters image tab without baseImage,
  // trigger onCapture (which collapses sidebar + panBy + captureMap in App.tsx).
  useEffect(() => {
    if (activeTab !== 'image') return;
    if (view !== 'flat') return;
    if (baseImage) return;
    if (capturing) return;
    setCapturing(true);
    onCapture().finally(() => setCapturing(false));
  }, [activeTab, view, baseImage, capturing, onCapture]);

  const handlePad = useCallback((action: CameraAction) => {
    if (view === '3d') {
      pad3d(action);
      return;
    }
    const [dx, dy, dz] = FLAT_STEP[action];
    void handleAdjust(dx, dy, dz);
  }, [view, pad3d, handleAdjust]);

  // Render preview whenever settings change
  useEffect(() => {
    if (!shown || !previewRef.current) return;

    const canvas = renderExportCanvas(shown, {
      format,
      showWatermark,
      routes,
      showStats: isMapMode,
    });

    // Scale down to fit preview area
    const preview = previewRef.current;
    const maxW = preview.parentElement?.clientWidth ?? 600;
    const maxH = preview.parentElement?.clientHeight ?? 500;
    const scale = Math.min(1, maxW / canvas.width, maxH / canvas.height);

    preview.width = Math.round(canvas.width * scale);
    preview.height = Math.round(canvas.height * scale);

    const ctx = preview.getContext('2d')!;
    ctx.drawImage(canvas, 0, 0, preview.width, preview.height);
  }, [shown, format, showWatermark, routes, isMapMode]);

  // Download at full resolution (always 2x)
  const handleDownload = useCallback(async () => {
    if (!shown) return;

    setDownloading(true);
    await new Promise((r) => setTimeout(r, 50));

    try {
      const canvas = renderExportCanvas(shown, {
        format,
        showWatermark,
        routes,
        showStats: isMapMode,
      });

      const finalUrl = canvas.toDataURL('image/png');
      const link = document.createElement('a');
      const date = new Date().toISOString().slice(0, 10);
      const fmtSuffix = format === 'full' ? '' : `-${format.replace(':', 'x')}`;
      const viewSuffix = view === '3d' ? '-3d' : '';
      link.download = `trailpaint-${sanitizeFilename(projectName)}-${date}${viewSuffix}${fmtSuffix}.png`;
      link.href = finalUrl;
      link.click();
    } catch (err) {
      console.error('Export failed:', err);
      alert(t('export.failed'));
    } finally {
      setDownloading(false);
    }
  }, [shown, view, format, showWatermark, routes, projectName, isMapMode]);

  // 038 D3/D7: shoot the 3D link preview ahead of the click, once per window,
  // as soon as the share pane is open and the story opens in 3D. Kept when the
  // box is unticked (the scene does not change while this window is open).
  const coverRef = useRef<Promise<string | null> | null>(null);
  useEffect(() => {
    const p = useProjectStore.getState().project;
    if (activeTab !== 'interop' || !hasData || coverRef.current) return;
    if (!wantsDioramaCover(p, isMapMode, hasWebGL2())) return;
    coverRef.current = import('../../diorama/exportShot')
      .then((m) => m.shootShareCover(p))
      .then((c) => encodeCoverJpeg(c))
      .catch((err: unknown) => {
        console.warn('[share] 3D cover failed:', err);
        return null;
      });
  }, [activeTab, hasData, isMapMode, startView]);

  // 038 D3: a ref, not just state, so a second click in the same frame cannot start a second backend request
  const sharingRef = useRef(false);
  const [sharing, setSharing] = useState(false);

  const handleCopyShareLink = useCallback(async () => {
    if (sharingRef.current) return;
    sharingRef.current = true;
    setSharing(true);
    // Call the backend exactly once per click and share the Promise across
    // both clipboard paths. Why: calling `createBackendShare` twice (once in
    // the ClipboardItem path, then again in the await fallback) would have
    // the second call hit the WAF rate limit (10 req / 10s per IP), silently
    // degrading to TinyURL or long-hash URL — which is the "short link turns
    // into a long URL" bug Safari hit with photo-heavy projects.
    //
    // Why ClipboardItem with a pending Blob Promise: Safari (desktop + iOS)
    // revokes clipboard permission the moment we `await` — the user gesture
    // is spent. ClipboardItem lets us synchronously enqueue the write inside
    // the gesture and wait for the promise to resolve before the browser
    // actually touches the clipboard. Chrome/Firefox honour this shape too.
    const cover = coverRef.current && wantsDioramaCover(project, isMapMode, hasWebGL2())
      ? withTimeout(coverRef.current, COVER_TIMEOUT_MS)
      : undefined;
    const urlPromise = createBackendShare(project, cover);
    // Unlock once the link is settled (either way), not after the clipboard
    // write: a clipboard write that never settles must not leave the button
    // disabled for good. then(f, f) rather than finally() so a rejection is
    // not re-thrown into an unhandled promise (the try below handles it).
    const unlock = () => {
      sharingRef.current = false;
      setSharing(false);
    };
    urlPromise.then(unlock, unlock);
    try {
      if (typeof ClipboardItem !== 'undefined' && navigator.clipboard?.write) {
        try {
          const blobPromise = urlPromise.then(
            (url) => new Blob([url], { type: 'text/plain' }),
          );
          await navigator.clipboard.write([
            new ClipboardItem({ 'text/plain': blobPromise }),
          ]);
          showToast(t('export.preview.shareCopied'));
          return;
        } catch (err) {
          console.warn('[share] ClipboardItem path failed, falling back:', err);
        }
      }
      const url = await urlPromise;
      const ok = await copyToClipboard(url);
      if (ok) showToast(t('export.preview.shareCopied'));
      else showToast(t('export.preview.shortFailed'));
    } catch (err) {
      console.error('Share link failed:', err);
      showToast(t('export.preview.shortFailed'));
    }
  }, [project, isMapMode, showToast]);

  // Close on Escape
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div className="export-preview__backdrop" onClick={onClose}>
      <div className="export-preview" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="export-preview__header">
          <h2>{t('export.preview.title')}</h2>
          <button className="export-preview__close" onClick={onClose}>✕</button>
        </div>

        {/* Tab bar */}
        <div className="export-preview__tabs" role="tablist">
          {WIZARD_TABS.map((tab) => (
            <button
              key={tab}
              role="tab"
              aria-selected={activeTab === tab}
              className={`export-preview__tab${activeTab === tab ? ' export-preview__tab--active' : ''}`}
              onClick={() => setActiveTab(tab)}
            >
              {t(`export.tab.${tab}`)}
            </button>
          ))}
        </div>

        <div className="export-preview__body">
          {activeTab === 'image' && (
            <>
          {/* Preview area */}
          <div className="export-preview__canvas-wrap">
            {shown && <canvas ref={previewRef} className="export-preview__canvas" />}
            {busy && (
              <div className="export-preview__loading">
                {t(view === '3d' ? 'player.diorama.loading' : 'export.preview.capturing')}
              </div>
            )}
            {/* View adjustment controls */}
            <div className="export-preview__adjust">
              <div className="export-preview__adjust-pad">
                <button className="export-preview__adjust-btn" disabled={!shown || busy} onClick={() => handlePad('up')} title={t('export.adjust.up')}>▲</button>
                <div className="export-preview__adjust-row">
                  <button className="export-preview__adjust-btn" disabled={!shown || busy} onClick={() => handlePad('left')} title={t('export.adjust.left')}>◀</button>
                  <button className="export-preview__adjust-btn" disabled={!shown || busy} onClick={() => handlePad('right')} title={t('export.adjust.right')}>▶</button>
                </div>
                <button className="export-preview__adjust-btn" disabled={!shown || busy} onClick={() => handlePad('down')} title={t('export.adjust.down')}>▼</button>
              </div>
              <div className="export-preview__adjust-zoom">
                <button className="export-preview__adjust-btn" disabled={!shown || busy} onClick={() => handlePad('in')} title={t('export.adjust.zoomIn')}>+</button>
                <button className="export-preview__adjust-btn" disabled={!shown || busy} onClick={() => handlePad('out')} title={t('export.adjust.zoomOut')}>−</button>
              </div>
            </div>
          </div>

          {/* Controls */}
          <div className="export-preview__controls">
            {/* View: 2D or 3D (034 D4) */}
            <ChipGroup<ExportView>
              label={t('export.view.label')}
              options={VIEWS}
              value={view}
              onChange={(v) => (v === '3d' ? void d3.enter() : d3.showFlat())}
              labelOf={(v) => t(`export.view.${v}`)}
              optionDisabled={(v) => v === '3d' && (d3.block !== null || (d3.busy && view !== '3d'))}
              optionTitle={(v) => (v === '3d' && d3.block ? t(`export.view.${d3.block}`) : undefined)}
            >
              {d3.block && <p className="export-preview__view-hint">{t(`export.view.${d3.block}`)}</p>}
            </ChipGroup>

            {/* Format (3D re-shoots on change, so locked while a shot runs) */}
            <ChipGroup
              label={t('export.preview.format')}
              options={FORMATS}
              value={format}
              onChange={setFormat}
              labelOf={(f) => FORMAT_LABEL[f]()}
              disabled={view === '3d' && d3.busy}
            />

            {view === '3d' && d3.lightOrder && (
              <>
                <ChipGroup
                  label={t('export.light.label')}
                  options={d3.lightOrder}
                  value={d3.light}
                  onChange={d3.setLight}
                  labelOf={(id) => t(`player.diorama.light.${id}`)}
                  disabled={d3.busy}
                />
                <ChipGroup
                  label={t('export.labels.label')}
                  options={LABEL_CHOICES}
                  value={d3.showLabels}
                  onChange={d3.setShowLabels}
                  labelOf={(on) => t(on ? 'export.labels.on' : 'export.labels.off')}
                  disabled={d3.busy}
                />
              </>
            )}

            {/* Action buttons */}
            <div className="export-preview__actions">
              <button
                className="export-preview__btn export-preview__btn--primary"
                onClick={handleDownload}
                disabled={downloading || !shown || busy}
              >
                {downloading ? t('export.preview.downloading') : t('export.preview.download')}
              </button>
            </div>
          </div>
            </>
          )}

          {activeTab === 'backup' && (
            <div className="export-preview__tab-pane">
              <button
                className="export-preview__btn export-preview__btn--primary"
                disabled={saving}
                onClick={() => {
                  if (saving) return;
                  setSaving(true);
                  try { onSave(); } finally {
                    setTimeout(() => setSaving(false), 600);
                  }
                }}
              >
                💾 {t('export.backup.saveTitle')}
              </button>
              <p className="export-preview__desc">{t('export.backup.saveDesc')}</p>
              <div className="export-preview__divider" />
              <button
                className="export-preview__btn"
                onClick={() => { onClose(); onOpenImportWizard(); }}
              >
                📂 {t('export.backup.importTitle')}
              </button>
            </div>
          )}

          {activeTab === 'interop' && (
            <div className="export-preview__tab-pane export-preview__tab-pane--interop">
              <div className="export-interop-cols">
                <div className="export-interop-col">
                  <h3 className="export-preview__pane-title">{t('export.interop.geoTitle')}</h3>
                  <p className="export-preview__desc">{t('export.interop.geoDesc')}</p>
                  {hasData ? (
                    <>
                      <button className="export-preview__btn" onClick={onExportGeojson}>
                        🌐 {t('export.interop.geojson')}
                      </button>
                      <button className="export-preview__btn" onClick={onExportKml}>
                        🌐 {t('export.interop.kml')}
                      </button>
                    </>
                  ) : (
                    <div className="export-preview__empty">{t('export.interop.empty')}</div>
                  )}
                </div>
                <div className="export-interop-col">
                  <h3 className="export-preview__pane-title">{t('export.interop.shareTitle')}</h3>
                  <p className="export-preview__desc">{t('export.interop.shareDesc')}</p>
                  {isMapMode && hasData && isDioramaEligible(project, hasWebGL2()) && (
                    <label className="export-preview__start3d">
                      <input
                        type="checkbox"
                        checked={startView === '3d'}
                        onChange={(e) => setStartView(e.target.checked ? '3d' : undefined)}
                      />
                      {t('editor.diorama.startView')}
                    </label>
                  )}
                  <button
                    className="export-preview__btn"
                    onClick={handleCopyShareLink}
                    disabled={!hasData || sharing}
                  >
                    🔗 {sharing ? t('export.preview.sharing') : t('export.preview.shareLink')}
                  </button>
                  <button
                    className="export-preview__btn"
                    disabled={!hasData}
                    onClick={async () => {
                      const project = useProjectStore.getState().project;
                      const embedHtml = buildProjectEmbedHtml(project, window.location.origin);
                      await navigator.clipboard.writeText(embedHtml);
                      showToast(t('export.preview.embedCopied'));
                    }}
                  >
                    📋 {t('export.preview.embedCode')}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Toast */}
        {toast && <div className="export-preview__toast">{toast}</div>}
      </div>
    </div>
  );
}
