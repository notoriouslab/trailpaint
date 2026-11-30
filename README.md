# TrailPaint 路小繪

[English](README.en.md) | [日本語](README.ja.md)

**把旅途照片丟進來，得到一張會說故事的手繪地圖。**

免費、開源、免註冊，資料只留在你的瀏覽器。

[![Version](https://img.shields.io/badge/version-1.14.0-orange.svg)](https://github.com/notoriouslab/trailpaint/releases)
[![License: GPL-3.0](https://img.shields.io/badge/License-GPL%20v3-blue.svg)](LICENSE)
[![PWA Ready](https://img.shields.io/badge/PWA-ready-5a0fc8.svg)](https://trailpaint.org/features/install/)
[![i18n](https://img.shields.io/badge/i18n-中文%20%7C%20EN%20%7C%20日本語-green.svg)](https://trailpaint.org/app/)

### **[▶ 立即使用](https://trailpaint.org/app/)** · **[看作品](https://trailpaint.org/stories/)**

![九份老街到金瓜石：路線放上立體手繪地形，景點立竿標號，點開看照片與說明](./examples/player-jiufen-3d.jpg)

---

## 四件事，讓它和一般地圖工具不一樣

### 📷 照片丟進來，一分鐘成圖

選 20 張旅途照片，自動讀 GPS 落點、照拍攝時間排順序、補上地名。多日行程一鍵每天一條路線。不想自己整理？把行程描述給 ChatGPT / Claude，貼回產生的 JSON 也行。

![台北士林區 8 個景點的成品地圖](./examples/trailpaint-01.jpg)

### 🧊 一鍵變立體

播放器按「立體」，路線就放上可以轉的手繪地形：樹林、河流、建築自動長出來，標好地名、山峰高度與鐵道，還能切清晨薄霧或黃昏光線。立體畫面也能匯出成圖片或做成明信片。

| 平面 | 立體 |
|---|---|
| ![大安森林公園：平面](./examples/player-daanpark-2d.jpg) | ![大安森林公園：立體](./examples/player-daanpark-3d.jpg) |

### ⏱ 拉時間軸，穿越一百年

疊上中研院歷史地圖（1897 日治臺灣堡圖到 1993、西漢到清的中國、羅馬帝國），拖動時間軸就換年代，景點依年份浮現。每個景點還能一鍵做成明信片。

<img src="./examples/postcard-mackay-1897.jpg" width="420" alt="馬偕在台足跡明信片：1897 年日治地圖、景點照片與說明">

### 📍 點一下，換成在地名稱

選取景點時，名稱欄下方列出 60 公尺內 OpenStreetMap 上有名字的地點，點一下就套用名稱與圖示。搜尋到的是英文名、或只是在地圖上隨手點的位置，都能馬上換成在地名稱。

![附近地點建議：搜尋結果是英文 Dadaocheng Wharf，點一下換成大稻埕碼頭](./examples/editor-nearby.jpg)

---

## 30 秒開始

打開 [trailpaint.org/app/](https://trailpaint.org/app/)，三選一：

<img src="./examples/mobile-start.jpg" width="300" alt="開始畫面的三張卡">

1. **匯入照片**：GPS 自動落點
2. **貼上 AI JSON**：複製提示詞給 ChatGPT / Claude
3. **從地圖開始**：點地圖加景點，或先開範例試玩

做完按「匯出」，拿到：**IG 方圖或限動圖** · **短網址** · **可嵌入網頁的自動導覽播放器** · **GPX / KML / GeoJSON**

---

## 看看別人做了什麼

- **[台灣宣教士腳蹤](https://trailpaint.org/stories/)**：馬偕、巴克禮的在台路線，疊 1897 日治地圖
- **[絲路 2000 年](https://trailpaint.org/stories/)**：張騫、玄奘、馬可波羅，同一條走廊三段足跡
- **[大安森林公園](https://trailpaint.org/taiwan/)**：同一個街廓的一百年，從稻田、眷村到公園
- **[出門走走](https://trailpaint.org/examples/)**：登山步道、古道、親子散步，下載路線改成自己的行程

更多在 [故事地圖](https://trailpaint.org/stories/)、[台灣百年](https://trailpaint.org/taiwan/)。教會主日學與靈修的用法見 [`/church/`](https://trailpaint.org/church/)。

---

## 為什麼可以放心用

| | |
|---|---|
| 🔐 **資料不離開你** | 沒有帳號、沒有後端資料庫，專案存在你的瀏覽器 |
| 📴 **可離線** | PWA，可安裝到手機桌面 |
| 🆓 **完全免費** | GPL-3.0 開源，沒有付費牆 |
| 🌏 **三語介面** | 中文、English、日本語自動偵測 |

<details>
<summary><b>完整功能與格式</b></summary>

**匯入**：照片（EXIF，含 iPhone HEIC）、GPX、KML（Google My Maps）、GeoJSON、`.trailpaint` 備份檔、截圖當底圖。AI 匯入可勾選從 Wikimedia Commons 自動補授權照片。

**編輯**：搜尋地點、手繪風路線、手繪山影與等高線、路線個別隱藏、附近地點建議、undo / redo。

**匯出**

| 形式 | 用途 |
|------|------|
| PNG 圖片 | 1:1 / 9:16 / 4:3 / 原始比例；3 種邊框 × 2 種濾鏡 |
| 短網址 | 照片跟著走，分享預覽自動用封面（保存 90 天） |
| iframe 嵌入 | WordPress、Notion、Substack 裡的互動播放器 |
| `.trailpaint` | 完整專案備份 |
| GeoJSON / KML | geojson.io、Google My Maps、Google Earth（只含地理結構） |

**AI 風格化**：匯出時可複製提示詞（日系手繪 / 藏寶圖 / 療癒卡通 / 極簡線條），把圖丟給 ChatGPT / Gemini 重畫成插畫。

**Story Player**：自動導覽（照片、說明卡、背景音樂、全螢幕）、立體視角、年代滑桿（16 張歷史底圖）、多故事合輯、每景點明信片。

更詳細的說明在 [trailpaint.org/features/](https://trailpaint.org/features/)。

</details>

<details>
<summary><b>技術與開發</b></summary>

| 層級 | 技術 |
|------|------|
| 前端 | Vite + React 19 + TypeScript 5（strict） |
| 地圖 | Leaflet + protomaps-leaflet；Protomaps 向量 / OSM / OpenTopoMap / Esri 衛星 |
| 立體 | WebGL2 自寫地形、樹木與建築渲染；AWS Terrain Tiles 高程 |
| 狀態 | Zustand + zundo |
| 匯入匯出 | exifr + ExifReader、@tmcw/togeojson、html-to-image + Canvas |
| 地理服務 | Photon（主）+ Nominatim（備援）+ Open-Meteo（海拔） |
| 歷史地圖 | 中研院 [gis.sinica.edu.tw](https://gis.sinica.edu.tw) 圖磚 |
| 分享 | Cloudflare Workers + KV（唯一的伺服器元件，只存短網址） |
| PWA | vite-plugin-pwa + Workbox |

```bash
cd online
npm install
npm run dev        # 開發伺服器（:5173）
npm run build      # 打包到 ../app/
npm test           # vitest
```

Cloudflare Worker 程式碼在 [`cloudflare/`](./cloudflare/)。AI / Agent 整合：[`llms.txt`](https://trailpaint.org/llms.txt) · [`agent-card.json`](https://trailpaint.org/.well-known/agent-card.json) · [專案 JSON Schema](https://trailpaint.org/schemas/project-v3.schema.json)

</details>

---

## 貢獻與分享

歡迎回報 Bug（附重現步驟）、提功能建議或送 PR。做了滿意的地圖？開 [Issue](https://github.com/notoriouslab/trailpaint/issues) 附上 `.trailpaint` 檔與故事，好作品會放上 [故事地圖](https://trailpaint.org/stories/)。

**免責聲明**：TrailPaint 是路線記錄與分享工具，不是導航軟體。距離、海拔為自動推算，戶外活動請以現場狀況為準。

**授權**：[GPL-3.0](LICENSE)，可自由使用、修改與衍生，衍生作品須同樣開源。

*路小繪的原型來自台北靈糧堂致福益人學苑的公園生態探索與戶外生態導覽需求。🌿*
