import { useState, useEffect, useCallback, useRef } from 'react';
import { useProjectStore } from '../store/useProjectStore';
import { parseGpx } from '../utils/gpxParser';
import { exifToGeojson, MAX_PHOTO_BATCH } from '../utils/exifToGeojson';
import { parseKml } from '../utils/kmlParser';
import { parseGeoJson } from '../utils/geojsonParser';
import { geojsonToImport, type ImportBundle, type ImportResult } from '../utils/geojsonImport';
import { planPhotoAdoption } from '../utils/photoAdoption';
import { stripJsonCodeFence } from '../utils/pasteJsonInput';
import { migrateProject } from '../utils/migrateProject';
import { autoFetchPhotos, AutoFetchAbortError, type FetchReport } from '../utils/autoFetchPhotos';
import type { Project } from '../models/types';
import type { ExifStats } from '../utils/exifToGeojson';
import { t } from '../../i18n';
import './ImportWizard.css';

const MAX_BG_SIZE = 10 * 1024 * 1024;
const MAX_PROJECT_SIZE = 20 * 1024 * 1024;

interface ImportWizardProps {
  onClose: () => void;
  onLoadImage: (file: File) => void;
  /** Deep-link target: open with the photos card or the AI paste panel focused. */
  section?: 'photos' | 'paste';
}

const AI_PROMPT_TEMPLATE = `請幫我製作 TrailPaint 路線地圖的 JSON 檔案。

我的行程：
[在這裡描述你的景點和路線]

JSON 格式要求：
{
  "version": 2,
  "name": "行程名稱",
  "center": [緯度, 經度],
  "zoom": 14,
  "spots": [
    { "id": "s1", "latlng": [緯度, 經度], "num": 1, "title": "景點名", "desc": "描述", "photo": null, "photo_query": "中文關鍵字|English keywords", "iconId": "pin", "cardOffset": { "x": 0, "y": -60 }, "takenAt": "2026-04-18T09:00:00" }
  ],
  "routes": [
    { "id": "r1", "name": "路線名", "pts": [[緯度,經度], ...中間路徑點...], "color": "orange", "elevations": null }
  ]
}

iconId 選項：leaf(植物), flower(花), tree(樹), bird(鳥), water(水), rock(岩石), toilet(廁所), bus(站牌), rest(休憩), food(餐廳), beer(酒吧), hotspring(溫泉), mall(商城), cinema(電影院), bike(腳踏車), parking(停車), sun(觀景), camera(拍照), warning(注意), info(說明), pin(標記)
color 選項：orange, blue, green, red, purple
座標請用真實 GPS 座標（可用 Google Maps 查）。每個景點的 cardOffset 請設不同的 x 值（如 80, -100, 90, -80）避免卡片重疊。

photo_query 給「AI 匯入 + 自動補圖」功能使用：請為每個景點產生中英雙語搜尋關鍵字（以 | 分隔），優先使用該景點在 Wikimedia Commons 上的常見命名（例：「台北101|Taipei 101」、「七星山|Qixingshan」、「敘利亞安提阿|Antioch Syria」）。冷門地點若不確定可留空字串 ""。

takenAt（選填）：多日行程請為每個景點填 ISO 時間（如 "2026-04-18T09:00:00"，同一天的景點填同一天不同時段）。TrailPaint 的「連結景點」會依日期自動每天畫一條路線；單日行程可省略。`;

async function copyToClipboard(text: string): Promise<boolean> {
  if (navigator.clipboard?.write) {
    try {
      await navigator.clipboard.write([
        new ClipboardItem({ 'text/plain': new Blob([text], { type: 'text/plain' }) }),
      ]);
      return true;
    } catch { /* fall through */ }
  }
  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch { /* fall through */ }
  }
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

type SubView = 'main' | 'photoPreview' | 'autoFetchProgress' | 'autoFetchCancelled' | 'autoFetchReport';

interface PhotoPreviewState {
  files: File[];
  stats: ExifStats;
  bundle: ImportBundle;
}

interface AutoFetchProgressState {
  current: number;
  total: number;
  title: string;
}

interface AutoFetchCancelledState {
  project: Project;
  report: FetchReport;
  processed: number;
  total: number;
}

export default function ImportWizard({ onClose, onLoadImage, section }: ImportWizardProps) {
  const importJSON = useProjectStore((s) => s.importJSON);
  const importGpx = useProjectStore((s) => s.importGpx);
  const importPOIs = useProjectStore((s) => s.importPOIs);
  const [toast, setToast] = useState('');
  const [schemaOpen, setSchemaOpen] = useState(false);
  const [subView, setSubView] = useState<SubView>('main');
  const [preview, setPreview] = useState<PhotoPreviewState | null>(null);
  const [pasteOpen, setPasteOpen] = useState(section === 'paste');
  const sectionRef = useRef<HTMLDivElement | null>(null);

  // Deep-link: scroll the targeted section into view on open (photos card is
  // at the top so this mostly matters for 'paste' on small screens).
  useEffect(() => {
    if (section) sectionRef.current?.scrollIntoView({ block: 'start' });
  }, [section]);
  const [pasteText, setPasteText] = useState('');
  const [pasteError, setPasteError] = useState('');
  const [autoFetchChecked, setAutoFetchChecked] = useState(false);
  const [autoFetchProgress, setAutoFetchProgress] = useState<AutoFetchProgressState | null>(null);
  const [autoFetchCancelled, setAutoFetchCancelled] = useState<AutoFetchCancelledState | null>(null);
  const [autoFetchReport, setAutoFetchReport] = useState<{ project: Project; report: FetchReport } | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(''), 2000);
  }, []);

  // Close on Escape
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const handleUploadBg = useCallback(() => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.onchange = () => {
      const file = input.files?.[0];
      if (!file) return;
      if (file.size > MAX_BG_SIZE) {
        alert(t('bg.tooLarge'));
        return;
      }
      onLoadImage(file);
      onClose();
    };
    input.click();
  }, [onClose, onLoadImage]);

  const handleLoadJson = useCallback(() => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = async () => {
      const file = input.files?.[0];
      if (!file) return;
      if (file.size > MAX_PROJECT_SIZE) {
        alert(t('import.tooLarge'));
        return;
      }
      try {
        const text = await file.text();
        importJSON(text);
        onClose();
      } catch {
        alert(t('import.failed'));
      }
    };
    input.click();
  }, [importJSON, onClose]);

  const runImport = useCallback(async (bundle: ImportBundle) => {
    const state = useProjectStore.getState();
    const result = geojsonToImport(bundle, {
      startingSpotNum: state.project.spots.length,
      startingRouteColorIdx: state.project.routes.length,
      mapCenter: state.project.center,
    });
    if (result.spots.length === 0 && result.routes.length === 0) {
      alert(t('import.noFeaturesImported'));
      return false;
    }
    if (result.unsupportedCount && result.unsupportedCount > 0) {
      showToast(t('import.unsupportedFeatures').replace('{count}', String(result.unsupportedCount)));
    }

    // Let close-proximity photos adopt existing photo-less spots (30m radius).
    // Merges are invisible to KML/GeoJSON import since those bundles carry no
    // spotPhotoMap — plan.adoptions stays empty there.
    const plan = planPhotoAdoption(
      result.spots,
      result.spotPhotoMap ?? new Map(),
      state.project.spots,
    );
    const mergedPhotoMap = new Map<string, File>();
    for (const a of plan.adoptions) mergedPhotoMap.set(a.spotId, a.photoFile);
    for (const [id, file] of plan.remainingPhotoMap) mergedPhotoMap.set(id, file);
    const merged: ImportResult = {
      ...result,
      spots: plan.remainingSpots,
      spotPhotoMap: mergedPhotoMap.size > 0 ? mergedPhotoMap : undefined,
    };

    await importPOIs(merged);

    if (plan.adoptions.length > 0) {
      showToast(
        t('import.photoAdopt.summary')
          .replace('{adopted}', String(plan.adoptions.length))
          .replace('{added}', String(plan.remainingSpots.length)),
      );
    }
    return true;
  }, [importPOIs, showToast]);

  const handleImportPhotos = useCallback(() => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.multiple = true;
    input.onchange = async () => {
      const all = Array.from(input.files ?? []);
      if (all.length === 0) return;
      const files = all.slice(0, MAX_PHOTO_BATCH);
      const overLimit = all.length > MAX_PHOTO_BATCH;
      try {
        const state = useProjectStore.getState();
        const bundle = await exifToGeojson(files, state.project.center);
        setPreview({ files, stats: bundle.stats, bundle });
        setSubView('photoPreview');
        if (overLimit) {
          showToast(
            t('import.photoBatchLimit').replace(/\{limit\}/g, String(MAX_PHOTO_BATCH)),
          );
        }
      } catch {
        alert(t('import.failed'));
      }
    };
    input.click();
  }, [showToast]);

  const handleConfirmPhotos = useCallback(async () => {
    if (!preview) return;
    const ok = await runImport(preview.bundle);
    if (ok) onClose();
  }, [preview, runImport, onClose]);

  const handleBackFromPreview = useCallback(() => {
    setSubView('main');
    setPreview(null);
  }, []);

  const handleImportKmlGeojson = useCallback(() => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.kml,.geojson,.json';
    input.onchange = async () => {
      const file = input.files?.[0];
      if (!file) return;
      if (file.size > MAX_PROJECT_SIZE) {
        alert(t('import.tooLarge'));
        return;
      }
      const isKml = file.name.toLowerCase().endsWith('.kml');
      try {
        const text = await file.text();
        const bundle = isKml ? parseKml(text) : parseGeoJson(text);
        const ok = await runImport(bundle);
        if (ok) onClose();
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        const errKey = isKml ? 'import.kmlParseError' : 'import.geojsonParseError';
        alert(`${t(errKey)}: ${msg}`);
      }
    };
    input.click();
  }, [runImport, onClose]);

  const handleImportGpx = useCallback(() => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.gpx';
    input.onchange = async () => {
      const file = input.files?.[0];
      if (!file) return;
      if (file.size > MAX_PROJECT_SIZE) {
        alert(t('import.tooLarge'));
        return;
      }
      try {
        const text = await file.text();
        const data = parseGpx(text);
        importGpx(data);
        onClose();
      } catch (err) {
        alert(`${t('gpx.importFailed')}: ${err instanceof Error ? err.message : String(err)}`);
      }
    };
    input.click();
  }, [importGpx, onClose]);

  const handleCopyPrompt = useCallback(async () => {
    const ok = await copyToClipboard(AI_PROMPT_TEMPLATE);
    if (ok) showToast(t('import.ai.promptCopied'));
  }, [showToast]);

  const handleOpenPaste = useCallback(() => {
    setPasteOpen(true);
    setPasteError('');
  }, []);

  const handleCancelPaste = useCallback(() => {
    setPasteOpen(false);
    setPasteText('');
    setPasteError('');
    setAutoFetchChecked(false);
  }, []);

  /** 貼 JSON 後智能預設：有任一 spot 帶 photo_query 就預設勾「自動補圖」 */
  const handlePasteTextChange = useCallback((e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const text = e.target.value;
    setPasteText(text);
    // 只在非空且沒手動勾選時偵測一次；勾過之後尊重用戶選擇
    if (text.length > 50 && text.length < 100000 && !autoFetchChecked) {
      try {
        const parsed = JSON.parse(stripJsonCodeFence(text));
        const hasQuery = Array.isArray(parsed?.spots)
          && parsed.spots.some((s: { photo_query?: unknown }) => typeof s?.photo_query === 'string' && s.photo_query.trim());
        if (hasQuery) setAutoFetchChecked(true);
      } catch { /* 貼一半或無效 JSON 不處理 */ }
    }
  }, [autoFetchChecked]);

  const handleStartAutoFetch = useCallback(async (project: Project) => {
    const ac = new AbortController();
    abortRef.current = ac;
    setPasteOpen(false);
    setAutoFetchProgress({ current: 0, total: project.spots.length, title: '' });
    setSubView('autoFetchProgress');
    try {
      const result = await autoFetchPhotos(
        project,
        (current, total, title) => setAutoFetchProgress({ current, total, title }),
        ac.signal,
      );
      setAutoFetchReport(result);
      setSubView('autoFetchReport');
    } catch (err) {
      if (err instanceof AutoFetchAbortError) {
        setAutoFetchCancelled({
          project: err.partial.project,
          report: err.partial.report,
          processed: err.partial.processed,
          total: project.spots.length,
        });
        setSubView('autoFetchCancelled');
      } else {
        setPasteError(t('import.failed'));
        setSubView('main');
        setPasteOpen(true);
      }
    } finally {
      abortRef.current = null;
    }
  }, []);

  const handleAbortAutoFetch = useCallback(() => {
    abortRef.current?.abort();
  }, []);

  const handleLoadAutoFetchResult = useCallback(() => {
    const data = autoFetchReport?.project ?? autoFetchCancelled?.project;
    if (!data) return;
    importJSON(JSON.stringify(data));
    onClose();
  }, [autoFetchReport, autoFetchCancelled, importJSON, onClose]);

  const handleDiscardAutoFetch = useCallback(() => {
    onClose();
  }, [onClose]);

  const handlePasteImport = useCallback(() => {
    const raw = pasteText.trim();
    if (!raw) {
      setPasteError(t('import.ai.pasteJsonEmpty'));
      return;
    }
    if (raw.length > MAX_PROJECT_SIZE) {
      setPasteError(t('import.tooLarge'));
      return;
    }
    const cleaned = stripJsonCodeFence(raw);
    // Auto-fetch 路徑：parse + migrate 後交給 autoFetchPhotos pipeline
    if (autoFetchChecked) {
      let project: Project;
      try {
        project = migrateProject(JSON.parse(cleaned));
      } catch (e) {
        setPasteError(e instanceof SyntaxError ? t('import.ai.errorParse') : t('import.ai.errorSchema'));
        return;
      }
      void handleStartAutoFetch(project);
      return;
    }
    // 直接匯入路徑：走現有 importJSON（無連網）
    try {
      importJSON(cleaned);
      onClose();
    } catch {
      setPasteError(t('import.failed'));
    }
  }, [pasteText, autoFetchChecked, handleStartAutoFetch, importJSON, onClose]);

  const [dragOver, setDragOver] = useState(false);

  const handleWizardDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (!file) return;
    if (file.type.startsWith('image/')) {
      if (file.size > MAX_BG_SIZE) { alert(t('bg.tooLarge')); return; }
      onLoadImage(file);
      onClose();
    } else if (file.name.endsWith('.json')) {
      if (file.size > MAX_PROJECT_SIZE) { alert(t('import.tooLarge')); return; }
      file.text().then((text) => { importJSON(text); onClose(); }).catch(() => alert(t('import.failed')));
    } else if (file.name.endsWith('.gpx')) {
      if (file.size > MAX_PROJECT_SIZE) { alert(t('import.tooLarge')); return; }
      file.text().then((text) => { importGpx(parseGpx(text)); onClose(); }).catch((err) => alert(`${t('gpx.importFailed')}: ${err instanceof Error ? err.message : String(err)}`));
    }
  }, [importGpx, importJSON, onClose, onLoadImage]);

  const handleWizardDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(true);
  }, []);

  const handleWizardDragLeave = useCallback(() => {
    setDragOver(false);
  }, []);

  return (
    <div className="import-wizard__backdrop" onClick={onClose}>
      <div
        className={`import-wizard${dragOver ? ' import-wizard--drag-over' : ''}`}
        onClick={(e) => e.stopPropagation()}
        onDrop={handleWizardDrop}
        onDragOver={handleWizardDragOver}
        onDragLeave={handleWizardDragLeave}
      >
        {/* Header */}
        <div className="import-wizard__header">
          <h2>{t('import.title')}</h2>
          <button className="import-wizard__close" onClick={onClose}>✕</button>
        </div>

        <div className="import-wizard__body">
          {subView === 'autoFetchProgress' && autoFetchProgress ? (
            <div className="import-wizard__autofetch">
              <h3>{t('import.ai.progressTitle')}</h3>
              <p className="import-wizard__autofetch-current">
                {t('import.ai.progressLine')
                  .replace('{current}', String(autoFetchProgress.current))
                  .replace('{total}', String(autoFetchProgress.total))}
                <br />📷 {autoFetchProgress.title}
              </p>
              <div className="import-wizard__autofetch-bar">
                <div
                  className="import-wizard__autofetch-bar-fill"
                  style={{ width: `${(autoFetchProgress.current / Math.max(1, autoFetchProgress.total)) * 100}%` }}
                />
              </div>
              <button className="import-wizard__paste-cancel" onClick={handleAbortAutoFetch}>
                {t('import.ai.progressCancel')}
              </button>
            </div>
          ) : subView === 'autoFetchCancelled' && autoFetchCancelled ? (
            <div className="import-wizard__autofetch">
              <h3>{t('import.ai.cancelledTitle')}</h3>
              <p>
                {t('import.ai.cancelledDesc')
                  .replace('{processed}', String(autoFetchCancelled.processed))
                  .replace('{total}', String(autoFetchCancelled.total))}
              </p>
              <div className="import-wizard__paste-actions">
                <button
                  className="import-wizard__paste-cancel"
                  onClick={handleDiscardAutoFetch}
                >
                  {t('import.ai.cancelledDiscard')}
                </button>
                <button
                  className="import-wizard__paste-import"
                  onClick={handleLoadAutoFetchResult}
                >
                  {t('import.ai.cancelledLoadPartial')}
                </button>
              </div>
            </div>
          ) : subView === 'autoFetchReport' && autoFetchReport ? (
            <div className="import-wizard__autofetch">
              <h3>{t('import.ai.reportTitle')}</h3>
              <p>
                ✅ {t('import.ai.reportFound').replace('{count}', String(autoFetchReport.report.found))}
                {autoFetchReport.report.missed.length > 0 && (
                  <>
                    {' · '}
                    ⚠️ {t('import.ai.reportMissed').replace('{count}', String(autoFetchReport.report.missed.length))}
                  </>
                )}
              </p>
              {autoFetchReport.report.missed.length > 0 && (
                <ul className="import-wizard__autofetch-missed">
                  {autoFetchReport.report.missed.map((m) => (
                    <li key={m.spotId} className="import-wizard__autofetch-missed-item">
                      <strong>{m.title}</strong>
                      <br />
                      {m.query
                        ? (
                          <>
                            {t('import.ai.reportSuggestion')}{' '}
                            <a
                              href={`https://commons.wikimedia.org/w/index.php?search=${encodeURIComponent(m.query)}&profile=advanced&fulltext=1&ns6=1`}
                              target="_blank"
                              rel="noopener noreferrer"
                            >
                              {m.query}
                            </a>
                          </>
                        )
                        : t('import.ai.reportNoQuery')}
                    </li>
                  ))}
                </ul>
              )}
              <div className="import-wizard__paste-actions">
                <button
                  className="import-wizard__paste-import"
                  onClick={handleLoadAutoFetchResult}
                >
                  {t('import.ai.reportDone')}
                </button>
              </div>
            </div>
          ) : subView === 'photoPreview' && preview ? (
            <PhotoPreview
              state={preview}
              onConfirm={handleConfirmPhotos}
              onBack={handleBackFromPreview}
            />
          ) : (
          <>
          {/* Primary: the two high-frequency imports (photos, AI JSON) */}
          <div
            ref={section === 'photos' ? sectionRef : undefined}
            className="import-wizard__primary"
          >
            <button
              className={`import-wizard__card import-wizard__card--hero${section === 'photos' ? ' import-wizard__card--focus' : ''}`}
              onClick={handleImportPhotos}
            >
              <span className="import-wizard__card-icon">📸</span>
              <span className="import-wizard__card-title">{t('import.importPhotos')}</span>
              <span className="import-wizard__card-desc">{t('import.importPhotosDesc')}</span>
            </button>
          </div>

          {/* AI teaching section */}
          <div
            ref={section === 'paste' ? sectionRef : undefined}
            className={`import-wizard__ai${section === 'paste' ? ' import-wizard__ai--focus' : ''}`}
          >
            <h3>{t('import.ai.title')}</h3>
            <p>{t('import.ai.desc')}</p>
            <div className="import-wizard__ai-actions">
              <button className="import-wizard__ai-btn" onClick={handleCopyPrompt}>
                📋 {t('import.ai.copyPrompt')}
              </button>
              <button className="import-wizard__ai-btn" onClick={handleOpenPaste}>
                📥 {t('import.ai.pasteJson')}
              </button>
            </div>

            {pasteOpen && (
              <div className="import-wizard__paste-panel">
                <textarea
                  className="import-wizard__paste-textarea"
                  value={pasteText}
                  onChange={handlePasteTextChange}
                  placeholder={t('import.ai.pasteJsonPlaceholder')}
                  autoFocus
                  autoCorrect="off"
                  autoCapitalize="off"
                  spellCheck={false}
                />
                {pasteError && (
                  <div className="import-wizard__paste-error">{pasteError}</div>
                )}
                <label className="import-wizard__paste-autofetch">
                  <input
                    type="checkbox"
                    checked={autoFetchChecked}
                    onChange={(e) => setAutoFetchChecked(e.target.checked)}
                  />
                  <span>✨ {t('import.ai.autoFetchCheckbox')}</span>
                </label>
                <div className="import-wizard__paste-privacy">
                  {autoFetchChecked ? t('import.ai.autoFetchNote') : t('import.ai.pasteJsonPrivacy')}
                </div>
                <div className="import-wizard__paste-actions">
                  <button
                    className="import-wizard__paste-cancel"
                    onClick={handleCancelPaste}
                  >
                    {t('import.ai.pasteJsonCancel')}
                  </button>
                  <button
                    className="import-wizard__paste-import"
                    onClick={handlePasteImport}
                  >
                    {autoFetchChecked ? `✨ ${t('import.ai.autoFetchStart')}` : t('import.ai.pasteJsonImport')}
                  </button>
                </div>
              </div>
            )}

            {/* Collapsible JSON schema */}
            <button
              className="import-wizard__schema-toggle"
              onClick={() => setSchemaOpen(!schemaOpen)}
            >
              {schemaOpen ? '▼' : '▶'} {t('import.ai.schemaTitle')}
            </button>
            {schemaOpen && (
              <div className="import-wizard__schema">
                <pre>{`{
  "version": 2,
  "name": "行程名稱",
  "center": [緯度, 經度],
  "zoom": 14,
  "spots": [{
    "id": "s1",
    "latlng": [緯度, 經度],
    "num": 1,
    "title": "景點名",
    "desc": "描述",
    "photo": null,
    "iconId": "pin",
    "cardOffset": { "x": 0, "y": -60 }
  }],
  "routes": [{
    "id": "r1",
    "name": "路線名",
    "pts": [[lat, lng], ...],
    "color": "orange",
    "elevations": null
  }]
}`}</pre>
                <div className="import-wizard__schema-icons">
                  <strong>iconId：</strong>
                  🌿leaf 🌸flower 🌳tree 🐦bird 💧water 🪨rock 🚻toilet 🚌bus 🪑rest 🍽️food 🍺beer ♨️hotspring 🏢mall 🎬cinema 🚲bike 🅿️parking 🌅sun 📸camera ⚠️warning ℹ️info 📍pin
                </div>
                <div className="import-wizard__schema-colors">
                  <strong>color：</strong>
                  <span style={{ color: '#e05a1a' }}>orange</span>{' · '}
                  <span style={{ color: '#2563eb' }}>blue</span>{' · '}
                  <span style={{ color: '#16a34a' }}>green</span>{' · '}
                  <span style={{ color: '#dc2626' }}>red</span>{' · '}
                  <span style={{ color: '#9333ea' }}>purple</span>
                </div>
              </div>
            )}
          </div>

          {/* Low-frequency formats, collapsed by default */}
          <details className="import-wizard__more">
            <summary>{t('import.moreFormats')}</summary>
            <div className="import-wizard__cards">
              <button className="import-wizard__card" onClick={handleImportKmlGeojson}>
                <span className="import-wizard__card-icon">🌐</span>
                <span className="import-wizard__card-title">{t('import.importKmlGeojson')}</span>
                <span className="import-wizard__card-desc">{t('import.importKmlGeojsonDesc')}</span>
              </button>
              <button className="import-wizard__card" onClick={handleImportGpx}>
                <span className="import-wizard__card-icon">📥</span>
                <span className="import-wizard__card-title">{t('import.importGpx')}</span>
                <span className="import-wizard__card-desc">{t('import.importGpxDesc')}</span>
              </button>
              <button className="import-wizard__card" onClick={handleUploadBg}>
                <span className="import-wizard__card-icon">🗺️</span>
                <span className="import-wizard__card-title">{t('import.uploadBg')}</span>
                <span className="import-wizard__card-desc">{t('import.uploadBgDesc')}</span>
              </button>
              <button className="import-wizard__card" onClick={handleLoadJson}>
                <span className="import-wizard__card-icon">📂</span>
                <span className="import-wizard__card-title">{t('import.loadJson')}</span>
                <span className="import-wizard__card-desc">{t('import.loadJsonDesc')}</span>
              </button>
            </div>
            <div className="import-wizard__hint">{t('import.dragHint')}</div>
          </details>
          </>
          )}
        </div>

        {/* Toast */}
        {toast && <div className="import-wizard__toast">{toast}</div>}
      </div>
    </div>
  );
}

function PhotoPreview({
  state,
  onConfirm,
  onBack,
}: {
  state: PhotoPreviewState;
  onConfirm: () => void;
  onBack: () => void;
}) {
  // Build object URLs for thumbnails + revoke on unmount to avoid leaks
  const [urls, setUrls] = useState<string[]>([]);
  const [brokenThumbs, setBrokenThumbs] = useState<Set<number>>(new Set());
  useEffect(() => {
    const next = state.files.map((f) => URL.createObjectURL(f));
    // Object URLs are an external resource with a matching revoke in the
    // cleanup; creating them in render/useMemo would leak or, under StrictMode,
    // be revoked and never recreated.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setUrls(next);
    return () => { next.forEach((u) => URL.revokeObjectURL(u)); };
  }, [state.files]);

  const stats = state.stats;
  const statsText = t('import.photoPreview.stats')
    .replace('{total}', String(stats.total))
    .replace('{withGps}', String(stats.withGps))
    .replace('{pending}', String(stats.withoutGps));

  // Map feature index ↔ file index by photoRef key
  const pendingByRef = new Set(
    state.bundle.featureCollection.features
      .filter((f) => f.properties?.pendingLocation === true)
      .map((f) => f.properties?.photoRef as string),
  );
  const features = state.bundle.featureCollection.features.length;
  const canConfirm = features > 0;

  return (
    <div className="import-wizard__photo-preview">
      <div className="import-wizard__photo-stats">{statsText}</div>
      <div className="import-wizard__photo-grid">
        {state.files.map((file, i) => {
          const photoRef = `${file.name}::${i}`;
          const isPending = pendingByRef.has(photoRef);
          const broken = brokenThumbs.has(i);
          return (
            <div
              key={photoRef}
              className={`import-wizard__photo-thumb${isPending ? ' import-wizard__photo-thumb--pending' : ''}`}
              title={file.name}
            >
              {urls[i] && !broken ? (
                <img
                  src={urls[i]}
                  alt={file.name}
                  onError={() => {
                    // Browsers other than Safari can't decode HEIC via <img>;
                    // fall back to a generic placeholder instead of broken glyph.
                    setBrokenThumbs((s) => {
                      const next = new Set(s);
                      next.add(i);
                      return next;
                    });
                  }}
                />
              ) : (
                <div className="import-wizard__photo-thumb-fallback">📷</div>
              )}
              <span className="import-wizard__photo-badge">
                {isPending ? '❓' : '📍'}
              </span>
            </div>
          );
        })}
      </div>
      <div className="import-wizard__photo-actions">
        <button className="import-wizard__card" onClick={onBack}>
          {t('import.photoPreview.back')}
        </button>
        <button
          className="import-wizard__card import-wizard__card--primary"
          onClick={onConfirm}
          disabled={!canConfirm}
        >
          {t('import.photoPreview.confirm')}
        </button>
      </div>
    </div>
  );
}
