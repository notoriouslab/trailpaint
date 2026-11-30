# TrailPaint

[中文](README.md) | [日本語](README.ja.md)

**Drop in your trip photos, get a hand-drawn map that tells the story.**

Free, open source, no sign-up. Your data never leaves your browser.

[![Version](https://img.shields.io/badge/version-1.14.1-orange.svg)](https://github.com/notoriouslab/trailpaint/releases)
[![License: GPL-3.0](https://img.shields.io/badge/License-GPL%20v3-blue.svg)](LICENSE)
[![PWA Ready](https://img.shields.io/badge/PWA-ready-5a0fc8.svg)](https://trailpaint.org/features/install/)
[![i18n](https://img.shields.io/badge/i18n-中文%20%7C%20EN%20%7C%20日本語-green.svg)](https://trailpaint.org/app/)

### **[▶ Open the app](https://trailpaint.org/app/)** · **[See examples](https://trailpaint.org/stories/)**

![Jiufen to Jinguashi: the route laid on hand-drawn 3D terrain, numbered spot poles, a spot card with photo and notes](./examples/player-jiufen-3d.jpg)

---

## Four things other map tools don't do

### 📷 Photos in, map out, in a minute

Pick 20 trip photos. TrailPaint reads the GPS, orders spots by capture time and fills in place names. Multi-day trips get one route per day in one click. Rather not sort photos? Describe the trip to ChatGPT / Claude and paste back the JSON it writes.

![Finished map: 8 spots in Shilin, Taipei](./examples/trailpaint-01.jpg)

### 🧊 One click to 3D

Press "3D" in the player and the route sits on hand-drawn terrain you can spin. Trees, rivers and buildings grow in by themselves, with place names, peak heights and railways labelled. Switch to morning mist or dusk light. The 3D view exports as an image or a postcard too.

| Flat | 3D |
|---|---|
| ![Daan Forest Park: flat](./examples/player-daanpark-2d.jpg) | ![Daan Forest Park: 3D](./examples/player-daanpark-3d.jpg) |

### ⏱ Drag the timeline through a century

Overlay historical maps from Academia Sinica (Taiwan 1897 to 1993, China from the Western Han to the Qing, the Roman Empire). Drag the slider to change era; spots fade in by year. Any spot turns into a postcard in one click.

<img src="./examples/postcard-mackay-1897.jpg" width="420" alt="Postcard from Mackay's journeys in Taiwan: 1897 map, spot photo and notes">

### 📍 Tap once for the local name

With a spot selected, the name field lists named OpenStreetMap places within 60 m. Tap one to take its name and icon. A search that returned an English name, or a spot you just tapped on the map, gets its local name right away.

![Nearby suggestions: the search found "Dadaocheng Wharf"; one tap switches it to 大稻埕碼頭](./examples/editor-nearby.jpg)

---

## Start in 30 seconds

Open [trailpaint.org/app/](https://trailpaint.org/app/) and pick one:

<img src="./examples/mobile-start.jpg" width="300" alt="Start screen with three cards">

1. **Import photos**: GPS places the spots
2. **Paste AI JSON**: copy the prompt to ChatGPT / Claude
3. **Start from the map**: tap to add spots, or open a sample first

When you're done, press "Export" for: **Instagram square or story images** · **a short link** · **an embeddable auto-tour player** · **GPX / KML / GeoJSON**

---

## See what others made

- **[Missionaries in Taiwan](https://trailpaint.org/stories/)**: Mackay's and Barclay's routes over an 1897 map
- **[Silk Road, 2000 years](https://trailpaint.org/stories/)**: Zhang Qian, Xuanzang and Marco Polo along one corridor
- **[Daan Forest Park](https://trailpaint.org/taiwan/)**: one city block over a century, from rice fields to a park
- **[Trails & travel](https://trailpaint.org/examples/)**: hikes, old trails and family walks to download and make your own

More in [Story maps](https://trailpaint.org/stories/) and [Taiwan Century](https://trailpaint.org/taiwan/). For Sunday school and devotions, see [`/church/`](https://trailpaint.org/church/).

---

## Why you can trust it

| | |
|---|---|
| 🔐 **Your data stays yours** | No account, no backend database; projects live in your browser |
| 📴 **Works offline** | A PWA you can install on your phone |
| 🆓 **Free for good** | GPL-3.0 open source, no paywall |
| 🌏 **Three languages** | 中文, English and 日本語, detected automatically |

<details>
<summary><b>All features and formats</b></summary>

**Import**: photos (EXIF, including iPhone HEIC), GPX, KML (Google My Maps), GeoJSON, `.trailpaint` backups, screenshots as a base map. AI import can fetch licensed photos from Wikimedia Commons.

**Edit**: place search, hand-drawn routes, hand-drawn hillshade and contours, per-route hiding, nearby place suggestions, undo / redo.

**Export**

| Format | Use |
|------|------|
| PNG image | 1:1 / 9:16 / 4:3 / original; 3 frames × 2 filters |
| Short link | Photos travel with it; the link preview uses the cover (kept 90 days) |
| iframe embed | An interactive player in WordPress, Notion or Substack |
| `.trailpaint` | Full project backup |
| GeoJSON / KML | geojson.io, Google My Maps, Google Earth (geography only) |

**AI restyling**: copy a prompt at export (Japanese hand-drawn / treasure map / cosy cartoon / minimal line) and let ChatGPT / Gemini redraw the image as an illustration.

**Story Player**: auto-tour (photos, spot cards, background music, full screen), 3D view, era slider (16 historical maps), multi-story collections, a postcard per spot.

More at [trailpaint.org/features/](https://trailpaint.org/features/).

</details>

<details>
<summary><b>Tech and development</b></summary>

| Layer | Tech |
|------|------|
| Frontend | Vite + React 19 + TypeScript 5 (strict) |
| Maps | Leaflet + protomaps-leaflet; Protomaps vector / OSM / OpenTopoMap / Esri imagery |
| 3D | Hand-written WebGL2 terrain, tree and building rendering; AWS Terrain Tiles elevation |
| State | Zustand + zundo |
| Import / export | exifr + ExifReader, @tmcw/togeojson, html-to-image + Canvas |
| Geo services | Photon (primary) + Nominatim (fallback) + Open-Meteo (elevation) |
| Historical maps | Academia Sinica [gis.sinica.edu.tw](https://gis.sinica.edu.tw) tiles |
| Sharing | Cloudflare Workers + KV (the only server part; stores short links only) |
| PWA | vite-plugin-pwa + Workbox |

```bash
cd online
npm install
npm run dev        # dev server (:5173)
npm run build      # build to ../app/
npm test           # vitest
```

The Cloudflare Worker lives in [`cloudflare/`](./cloudflare/). AI / agent integration: [`llms.txt`](https://trailpaint.org/llms.txt) · [`agent-card.json`](https://trailpaint.org/.well-known/agent-card.json) · [project JSON Schema](https://trailpaint.org/schemas/project-v3.schema.json)

</details>

---

## Contributing and sharing

Bug reports (with steps to reproduce), ideas and PRs are welcome. Made a map you like? Open an [issue](https://github.com/notoriouslab/trailpaint/issues) with your `.trailpaint` file and its story; good ones go up on [Story maps](https://trailpaint.org/stories/).

**Disclaimer**: TrailPaint records and shares routes; it is not a navigation app. Distance and elevation are estimates, so go by conditions on the ground.

**License**: [GPL-3.0](LICENSE). Use, modify and build on it freely; derivatives must stay open source.

*TrailPaint was inspired by the eco-tour guiding needs of Bread of Life Christian Church Taipei's community college nature walks. 🌿*
