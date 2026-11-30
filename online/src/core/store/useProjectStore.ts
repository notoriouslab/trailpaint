import { create } from 'zustand';
import { temporal } from 'zundo';
import type { Project, Spot, Mode, OverlaySetting, MusicSetting } from '../models/types';
import { DEFAULT_CARD_OFFSET, DEFAULT_CENTER, DEFAULT_ZOOM } from '../models/types';
import { migrateProject } from '../utils/migrateProject';
import { exportProjectWithJsonLd } from '../utils/jsonLdExport';
import type { Route } from '../models/routes';
import { ROUTE_COLORS } from '../models/routes';
import { groupSpotsForRoutes } from '../utils/connectSpots';
import { reverseGeocode } from '../utils/reverseGeocode';
import { fetchElevations } from '../utils/elevationApi';
import { t } from '../../i18n';

import type { GpxData } from '../utils/gpxParser';
import type { ImportResult } from '../utils/geojsonImport';
import { computeBoundingBoxCenter, renumberSpots, sameProjectIgnoringView, spreadNewSpotOffsets } from './storeHelpers';
import { compressImage } from '../hooks/useImageCompress';
import { enqueueGeocode } from '../utils/geocodeQueue';

export type BaseMode = 'map' | 'image';

interface ProjectState {
  project: Project;
  selectedSpotId: string | null;
  selectedRouteId: string | null;
  sidebarOpen: boolean;
  /** 017 D4: desktop list column (search + lists) collapse state. */
  listColumnOpen: boolean;
  mode: Mode;
  currentDrawing: [number, number][];
  pendingFlyTo: { center: [number, number]; zoom: number } | null;
  baseMode: BaseMode;
  bgImage: string | null;       // data URL of uploaded background image
  bgImageSize: { w: number; h: number } | null;

  // Spot actions
  addSpot: (latlng: [number, number], title?: string) => void;
  updateSpot: (id: string, patch: Partial<Spot>) => void;
  removeSpot: (id: string) => void;
  swapSpots: (index: number, direction: 'up' | 'down') => void;
  reorderSpots: (fromIndex: number, toIndex: number) => void;
  setSelectedSpot: (id: string | null) => void;

  // Route actions
  addDrawingPoint: (latlng: [number, number]) => void;
  connectSpotsAsRoute: () => void;
  finishRoute: () => void;
  cancelDrawing: () => void;
  addRoute: (route: Route) => void;
  updateRoutePt: (routeId: string, ptIndex: number, latlng: [number, number]) => void;
  deleteRoutePt: (routeId: string, ptIndex: number) => void;
  deleteRoute: (id: string) => void;
  setRouteColor: (id: string, color: string) => void;
  setRouteName: (id: string, name: string) => void;
  toggleRouteVisibility: (id: string) => void;
  setSelectedRoute: (id: string | null) => void;
  fetchRouteElevation: (id: string) => Promise<void>;

  // GPX
  importGpx: (data: GpxData) => void;

  // POI (EXIF / KML / GeoJSON — 010 D6)
  importPOIs: (result: ImportResult) => Promise<void>;

  // UI
  setMode: (mode: Mode) => void;
  setSidebarOpen: (open: boolean) => void;
  setListColumnOpen: (open: boolean) => void;
  setMapView: (center: [number, number], zoom: number) => void;
  setProjectName: (name: string) => void;
  /** 037 D6: Player opening view; undefined removes the field (= flat). */
  setStartView: (v: '3d' | undefined) => void;
  clearPendingFlyTo: () => void;

  // Background image
  setBackgroundImage: (dataUrl: string, width: number, height: number) => void;
  clearBackgroundImage: () => void;

  // Basemap, Overlay & Music
  setBasemapId: (id: string) => void;
  setOverlay: (overlay: OverlaySetting | null) => void;
  setMusic: (music: MusicSetting | null) => void;

  // Settings
  handDrawn: boolean;
  watermark: boolean;
  toggleHandDrawn: () => void;
  toggleWatermark: () => void;

  // Persistence
  exportJSON: () => string;
  importJSON: (json: string) => void;
}

function renumber(spots: Spot[]): Spot[] {
  return spots.map((s, i) => ({ ...s, num: i + 1 }));
}

function createEmptyProject(): Project {
  // No default music URL: Player picks randomly from MUSIC_POOL on mount when
  // project.music is unset. Pinning a single track here would bypass the pool.
  return {
    version: 2,
    name: 'Untitled',
    center: DEFAULT_CENTER,
    zoom: DEFAULT_ZOOM,
    spots: [],
    routes: [],
  };
}

export const useProjectStore = create<ProjectState>()(
  temporal(
  (set, get) => ({
  project: createEmptyProject(),
  selectedSpotId: null,
  selectedRouteId: null,
  sidebarOpen: window.innerWidth > 768,
  listColumnOpen: true,
  mode: 'select' as Mode,
  currentDrawing: [] as [number, number][],
  pendingFlyTo: null as { center: [number, number]; zoom: number } | null,
  baseMode: 'map' as BaseMode,
  bgImage: null as string | null,
  bgImageSize: null as { w: number; h: number } | null,
  handDrawn: true,
  watermark: true,

  // ── Spot actions ──

  addSpot: (latlng, title) => {
    const id = crypto.randomUUID();
    set((s) => {
      const num = s.project.spots.length + 1;
      const spot: Spot = {
        id,
        latlng,
        num,
        title: title || `${t('spot.defaultTitle')} ${num}`,
        desc: '',
        photo: null,
        iconId: 'pin',
        cardOffset: { ...DEFAULT_CARD_OFFSET },
      };
      return {
        project: { ...s.project, spots: [...s.project.spots, spot] },
        selectedSpotId: id,
        selectedRouteId: null,
        mode: 'select',
      };
    });
  },

  updateSpot: (id, patch) =>
    set((s) => ({
      project: {
        ...s.project,
        spots: s.project.spots.map((sp) => {
          if (sp.id !== id) return sp;
          // 010 D5: dragging a pendingLocation spot to a new latlng clears the pending flag
          const clearPending =
            patch.latlng !== undefined && sp.pendingLocation === true
              ? { pendingLocation: false }
              : null;
          return { ...sp, ...patch, ...(clearPending ?? {}) };
        }),
      },
    })),

  removeSpot: (id) =>
    set((s) => ({
      project: {
        ...s.project,
        spots: renumber(s.project.spots.filter((sp) => sp.id !== id)),
      },
      selectedSpotId: s.selectedSpotId === id ? null : s.selectedSpotId,
    })),

  swapSpots: (index, direction) =>
    set((s) => {
      const spots = [...s.project.spots];
      const target = direction === 'up' ? index - 1 : index + 1;
      if (target < 0 || target >= spots.length) return s;
      [spots[index], spots[target]] = [spots[target], spots[index]];
      return { project: { ...s.project, spots: renumber(spots) } };
    }),

  reorderSpots: (fromIndex, toIndex) =>
    set((s) => {
      const spots = [...s.project.spots];
      const [moved] = spots.splice(fromIndex, 1);
      spots.splice(toIndex, 0, moved);
      return { project: { ...s.project, spots: renumber(spots) } };
    }),

  setSelectedSpot: (id) => set({ selectedSpotId: id, selectedRouteId: null }),

  // ── Route actions ──

  addDrawingPoint: (latlng) =>
    set((s) => ({ currentDrawing: [...s.currentDrawing, latlng] })),

  connectSpotsAsRoute: () => {
    const s = get();
    if (s.project.spots.length < 2) return;

    // 018: one route per capture day (spots with takenAt), undated spots as a
    // trailing group; single-group projects behave exactly like before.
    const pointGroups = groupSpotsForRoutes(s.project.spots);
    if (pointGroups.length === 0) return;

    const baseColorIdx = s.project.routes.length;
    const newRoutes: Route[] = pointGroups.map((group, i) => ({
      id: crypto.randomUUID(),
      name: '',
      pts: group.pts,
      color: ROUTE_COLORS[(baseColorIdx + i) % ROUTE_COLORS.length].id,
      elevations: null,
      spotIds: group.spotIds,
    }));

    set({
      project: { ...s.project, routes: [...s.project.routes, ...newRoutes] },
      currentDrawing: [],
      mode: 'select' as Mode,
      selectedRouteId: newRoutes[0].id,
      selectedSpotId: null,
    });

    // Async side effect outside of set(): best-effort naming per route.
    for (const nr of newRoutes) {
      const mid = nr.pts[Math.floor(nr.pts.length / 2)];
      reverseGeocode(mid).then((name) => {
        if (name) {
          const curr = get();
          const r = curr.project.routes.find((r2) => r2.id === nr.id);
          if (r && !r.name) {
            set((s2) => ({
              project: {
                ...s2.project,
                routes: s2.project.routes.map((r2) =>
                  r2.id === nr.id ? { ...r2, name } : r2
                ),
              },
            }));
          }
        }
      }).catch(() => { /* naming is best-effort */ });
    }
  },

  finishRoute: () => {
    const s = get();
    if (s.currentDrawing.length < 2) {
      set({ currentDrawing: [], mode: 'select' as Mode });
      return;
    }
    const colorId = ROUTE_COLORS[s.project.routes.length % ROUTE_COLORS.length].id;
    const routeId = crypto.randomUUID();
    const pts = [...s.currentDrawing];
    const route: Route = {
      id: routeId,
      name: '',
      pts,
      color: colorId,
      elevations: null,
    };

    set({
      project: { ...s.project, routes: [...s.project.routes, route] },
      currentDrawing: [],
      mode: 'select' as Mode,
      selectedRouteId: routeId,
      selectedSpotId: null,
    });

    // Async side effect outside of set()
    const mid = pts[Math.floor(pts.length / 2)];
    reverseGeocode(mid).then((name) => {
      if (name) {
        const curr = get();
        const r = curr.project.routes.find((r) => r.id === routeId);
        if (r && !r.name) {
          set((s2) => ({
            project: {
              ...s2.project,
              routes: s2.project.routes.map((r2) =>
                r2.id === routeId ? { ...r2, name } : r2
              ),
            },
          }));
        }
      }
    }).catch(() => { /* naming is best-effort */ });
  },

  cancelDrawing: () => set({ currentDrawing: [], mode: 'select' }),

  addRoute: (route) =>
    set((s) => ({
      project: { ...s.project, routes: [...s.project.routes, route] },
    })),

  updateRoutePt: (routeId, ptIndex, latlng) =>
    set((s) => ({
      project: {
        ...s.project,
        routes: s.project.routes.map((r) =>
          r.id !== routeId ? r : { ...r, pts: r.pts.map((p, i) => (i === ptIndex ? latlng : p)) }
        ),
      },
    })),

  deleteRoutePt: (routeId, ptIndex) =>
    set((s) => {
      const route = s.project.routes.find((r) => r.id === routeId);
      if (!route) return s;
      const newPts = route.pts.filter((_, i) => i !== ptIndex);
      if (newPts.length < 2) {
        return {
          project: { ...s.project, routes: s.project.routes.filter((r) => r.id !== routeId) },
          selectedRouteId: s.selectedRouteId === routeId ? null : s.selectedRouteId,
        };
      }
      return {
        project: {
          ...s.project,
          routes: s.project.routes.map((r) =>
            r.id !== routeId ? r : { ...r, pts: newPts }
          ),
        },
      };
    }),

  deleteRoute: (id) =>
    set((s) => ({
      project: { ...s.project, routes: s.project.routes.filter((r) => r.id !== id) },
      selectedRouteId: s.selectedRouteId === id ? null : s.selectedRouteId,
    })),

  setRouteColor: (id, color) =>
    set((s) => ({
      project: {
        ...s.project,
        routes: s.project.routes.map((r) =>
          r.id !== id ? r : { ...r, color }
        ),
      },
    })),

  setRouteName: (id, name) =>
    set((s) => ({
      project: {
        ...s.project,
        routes: s.project.routes.map((r) => r.id !== id ? r : { ...r, name }),
      },
    })),

  toggleRouteVisibility: (id) =>
    set((s) => ({
      project: {
        ...s.project,
        routes: s.project.routes.map((r) => r.id !== id ? r : { ...r, hidden: !r.hidden }),
      },
    })),

  setSelectedRoute: (id) => set({ selectedRouteId: id, selectedSpotId: null }),

  fetchRouteElevation: async (id) => {
    if (get().baseMode !== 'map') return; // image-mode coords are pixels, not lat/lng
    const route = get().project.routes.find((r) => r.id === id);
    if (!route || route.elevations) return; // already has elevation
    try {
      const elevations = await fetchElevations(route.pts);
      set((s) => ({
        project: {
          ...s.project,
          routes: s.project.routes.map((r) =>
            r.id !== id ? r : { ...r, elevations }
          ),
        },
      }));
    } catch (err) {
      console.error('Elevation fetch failed:', err);
      alert(t('route.fetchEleFailed'));
    }
  },

  // ── GPX ──

  importGpx: (data) => {
    const s = get();
    const newRoutes: Route[] = data.tracks.map((trackPts, i) => {
      const hasEle = trackPts.some((p) => p.ele !== null);
      return {
        id: crypto.randomUUID(),
        name: '',
        pts: trackPts.map((p) => p.latlng),
        color: ROUTE_COLORS[(s.project.routes.length + i) % ROUTE_COLORS.length].id,
        elevations: hasEle ? trackPts.map((p) => p.ele ?? 0) : null,
      };
    });

    const baseNum = s.project.spots.length;
    const newSpots: Spot[] = data.waypoints.map((wp, i) => ({
      id: crypto.randomUUID(),
      latlng: wp.latlng,
      num: baseNum + i + 1,
      title: wp.name || `${t('spot.defaultTitle')} ${baseNum + i + 1}`,
      desc: '',
      photo: null,
      iconId: 'pin',
      cardOffset: { ...DEFAULT_CARD_OFFSET },
    }));

    const allPts = [
      ...newRoutes.flatMap((r) => r.pts),
      ...newSpots.map((sp) => sp.latlng),
    ];
    let center = s.project.center;
    let zoom = s.project.zoom;
    if (allPts.length > 0) {
      const lats = allPts.map((p) => p[0]);
      const lngs = allPts.map((p) => p[1]);
      center = [
        (Math.min(...lats) + Math.max(...lats)) / 2,
        (Math.min(...lngs) + Math.max(...lngs)) / 2,
      ];
      zoom = 12;
    }

    set({
      project: {
        ...s.project,
        spots: [...s.project.spots, ...newSpots],
        routes: [...s.project.routes, ...newRoutes],
      },
      pendingFlyTo: { center, zoom },
    });

    // Async side effects: reverse geocode route names (outside set)
    for (const route of newRoutes) {
      const mid = route.pts[Math.floor(route.pts.length / 2)];
      reverseGeocode(mid).then((name) => {
        if (name) {
          const curr = get();
          if (curr.project.routes.find((r) => r.id === route.id && !r.name)) {
            set((s2) => ({
              project: {
                ...s2.project,
                routes: s2.project.routes.map((r) =>
                  r.id === route.id ? { ...r, name } : r
                ),
              },
            }));
          }
        }
      }).catch(() => { /* naming is best-effort */ });
    }
  },

  // ── POI import (010 E4) ──

  importPOIs: async (result) => {
    const s = get();
    // Spread newly-imported spots that pile on the same ~100m cell so
    // their cards don't overlap the existing ones. Existing spots are
    // never touched (the user may have positioned them by hand).
    const spreadNew = spreadNewSpotOffsets(s.project.spots, result.spots);
    const combinedSpots = [...s.project.spots, ...spreadNew];
    const combinedRoutes = [...s.project.routes, ...result.routes];
    const allPts: [number, number][] = [
      ...combinedRoutes.flatMap((r) => r.pts),
      ...combinedSpots.map((sp) => sp.latlng),
    ];
    const bbox = computeBoundingBoxCenter(allPts);

    set({
      project: {
        ...s.project,
        spots: renumberSpots(combinedSpots),
        routes: combinedRoutes,
      },
      pendingFlyTo: bbox ?? s.pendingFlyTo,
    });

    // Async photo compression outside set()
    if (result.spotPhotoMap && result.spotPhotoMap.size > 0) {
      for (const [spotId, file] of result.spotPhotoMap) {
        compressImage(file)
          .then((dataUrl) => {
            const curr = get();
            if (curr.project.spots.find((sp) => sp.id === spotId)) {
              set((s2) => ({
                project: {
                  ...s2.project,
                  spots: s2.project.spots.map((sp) =>
                    sp.id === spotId ? { ...sp, photo: dataUrl } : sp
                  ),
                },
              }));
            }
          })
          .catch((err) => {
            // Keep error visible in DevTools for troubleshooting without
            // emitting filename / size (PII-minimising).
            console.error('[importPOIs] compressImage failed:', err);
          });
      }
    }

    // Background reverseGeocode — per spot, queued at 1 req/s with dedup.
    // Skip pendingLocation spots: their coordinate is mapCenter, not the real
    // photo location, so the resolved place name would be misleading.
    // Only auto-geocode photo imports (title matches "MM-DD" from exifToGeojson);
    // KML/GeoJSON imports carry meaningful titles already and must be preserved.
    const TIMESTAMP_TITLE = /^\d{2}-\d{2}$/;
    for (const newSpot of result.spots) {
      if (newSpot.pendingLocation) continue;
      if (!TIMESTAMP_TITLE.test(newSpot.title)) continue;
      enqueueGeocode({
        spotId: newSpot.id,
        latlng: newSpot.latlng,
        originalTitle: newSpot.title,
        onResult: (spotId, placeName, origTitle) => {
          const curr = get();
          const target = curr.project.spots.find((sp) => sp.id === spotId);
          // checkAndSet: only overwrite if user hasn't edited the title.
          // Keep the timestamp prefix + append the resolved place name so a
          // multi-day batch shows "2026-01-21 13:48 曼谷" and "2026-01-22 09:00 清邁".
          if (target && target.title === origTitle) {
            set((s2) => ({
              project: {
                ...s2.project,
                spots: s2.project.spots.map((sp) =>
                  sp.id === spotId ? { ...sp, title: `${origTitle} ${placeName}` } : sp
                ),
              },
            }));
          }
        },
      });
    }
  },

  // ── UI ──

  setMode: (mode) => {
    const s = get();
    if (mode !== 'drawRoute' && s.currentDrawing.length > 0) {
      set({ mode, currentDrawing: [] });
    } else {
      set({ mode });
    }
  },

  setSidebarOpen: (open) => set({ sidebarOpen: open }),
  setListColumnOpen: (open) => set({ listColumnOpen: open }),

  setMapView: (center, zoom) =>
    set((s) => ({ project: { ...s.project, center, zoom } })),

  setProjectName: (name) =>
    set((s) => ({ project: { ...s.project, name } })),

  setStartView: (v) =>
    set((s) => {
      const project = { ...s.project };
      if (v) project.startView = v; else delete project.startView;
      return { project };
    }),

  clearPendingFlyTo: () => set({ pendingFlyTo: null }),

  // ── Background image ──

  setBackgroundImage: (dataUrl, width, height) =>
    set((s) => ({
      baseMode: 'image',
      bgImage: dataUrl,
      bgImageSize: { w: width, h: height },
      selectedSpotId: null,
      selectedRouteId: null,
      currentDrawing: [],
      mode: 'select' as Mode,
      // Clear spots/routes from different coordinate system to prevent data corruption
      project: { ...s.project, spots: [], routes: [] },
    })),

  clearBackgroundImage: () =>
    set((s) => ({
      baseMode: 'map',
      bgImage: null,
      bgImageSize: null,
      currentDrawing: [],
      mode: 'select' as Mode,
      // Clear spots/routes from pixel coordinate system
      project: { ...s.project, spots: [], routes: [] },
    })),

  // ── Basemap & Overlay ──

  setBasemapId: (id) =>
    set((s) => ({ project: { ...s.project, basemapId: id } })),

  setOverlay: (overlay) =>
    set((s) => ({ project: { ...s.project, overlay: overlay ?? undefined } })),

  setMusic: (music) =>
    set((s) => ({ project: { ...s.project, music: music ?? undefined } })),

  // ── Settings ──

  toggleHandDrawn: () => set((s) => ({ handDrawn: !s.handDrawn })),
  toggleWatermark: () => set((s) => ({ watermark: !s.watermark })),

  // ── Persistence ──

  exportJSON: () => exportProjectWithJsonLd(get().project),

  importJSON: (json) => {
    // Defense-in-depth：caller 側（ImportWizard / drop / file-load）各自有 cap，
    // store 作為 SSOT 也要擋，避免未來新 caller 漏檢 → OOM。20MB 與 caller 一致。
    const MAX_JSON_SIZE = 20 * 1024 * 1024;
    if (json.length > MAX_JSON_SIZE) throw new Error('Project too large');
    const raw = JSON.parse(json);
    const data = migrateProject(raw);
    set({
      project: data,
      selectedSpotId: null,
      selectedRouteId: null,
      pendingFlyTo: { center: data.center, zoom: data.zoom },
    });
    // Clear undo history — "undo entire project load" is confusing, not useful
    useProjectStore.temporal.getState().clear();
  },
}),
  {
    partialize: (state) => ({ project: state.project }),
    // map pans and zooms are not undo steps
    equality: (past, current) => sameProjectIgnoringView(past.project, current.project),
    limit: 50,
  },
));
