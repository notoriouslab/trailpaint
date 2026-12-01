# 匯出 Export

> TrailPaint 匯出功能 reference：PNG 多比例插畫（IG / 限動 / 原比例）、.trailpaint 備份、GeoJSON / KML 互通、Cloudflare 短網址分享、Player 嵌入碼。

URL: https://trailpaint.org/features/export/
Parent: https://trailpaint.org/features/
Language: zh-TW

統一的 ExportWizard 入口，三 tab 分類：圖片、備份、互通分享。分享連結與嵌入碼在互通分享 tab。

![ExportWizard 圖片 tab 截圖](https://trailpaint.org/examples/export-wizard-image.jpg)

## 圖片 Tab — PNG 插畫

匯出手繪風 PNG 地圖插畫。

### 比例選項

- **原比例**：跟目前地圖視窗比例一致
- **1:1（IG feed）**：Instagram 方形貼文
- **9:16（限動）**：Instagram / Facebook Story、TikTok

### 邊框

固定為紙感手繪邊框：淡米色紙邊、微微抖動的手繪框線與四角圓點。

### 選用項目

- 統計資訊覆蓋（總距離、時間、景點數）
- 固定 DPR 2x 匯出（iOS 自動降級為 1x 避免 canvas 上限）

### 立體視角

「視角」選「立體」，把路線放上手繪地形再匯出（與播放器的立體視角相同）。方向鍵改成左右轉 30°、調整俯角，＋－ 拉近拉遠；另可選光線（白天、清晨薄霧、黃昏）與是否顯示地名、山峰。比例、邊框、浮水印都照常可用。路線範圍太大、裝置不支援 WebGL2、或用截圖當底圖時無法選立體，選項下方會說明原因。

![匯出視窗選立體：九份金瓜石的手繪地形與景點標籤](https://trailpaint.org/examples/export-wizard-3d.jpg)

## 互通分享 Tab — 分享連結 Share Link

![ExportWizard 分享按鈕位置](https://trailpaint.org/examples/export-wizard-backup.jpg)

按「複製分享連結」會：

1. 前端 deflate 壓縮完整專案（含照片）成 base64 hash
2. POST 到 `https://trailpaint.org/api/s`（Cloudflare Worker + KV）
3. Worker 產 12 字元隨機 ID，存 KV（保存 180 天，每次開啟重新計算），回傳 `https://trailpaint.org/s/<id>`
4. 複製到剪貼簿；Safari 透過 ClipboardItem + pending promise pattern 突破 user gesture 限制

**社交媒體預覽**：貼到 LINE / Facebook / Threads / X / Slack 時自動顯示：

- og:title：專案名稱
- og:image：第一個有照片的景點（無照片時 fallback 品牌預覽圖）

**立體封面**：分享按鈕上方可勾「故事模式從立體開始」（與編輯器立體預覽是同一個設定）。勾選後預覽圖改成 1200×630 立體封面：中間是立體場景，左欄是故事名稱與景點數、年代、距離或爬升，右欄是第一張景點照片。收到連結的人打開也是立體開場。只在路線範圍適合立體時出現這個選項。

**降級鏈**：後端失敗時自動退回長 hash URL（`/app/#share=...`）。

## 備份 Tab — .trailpaint 完整專案檔

![ExportWizard 備份 tab](https://trailpaint.org/examples/export-wizard-backup.jpg)

下載一個 `.trailpaint.json` 檔，內含：

- 全部景點 + 路線 + 照片（base64 data URL）
- 地圖中心 + zoom + 底圖選擇
- 音樂 URL 與自動播放設定
- Schema version（目前 v3），未來版本會自動 migrate

用途：永久備份（分享連結連續 180 天沒人打開就會失效）、跨裝置遷移、版本控管（git 追蹤）。

## 互通 Tab — GeoJSON / KML

![ExportWizard 互通 tab](https://trailpaint.org/examples/export-wizard-interop.jpg)

匯出給其他工具使用的純地理結構（**不含照片**，遵守 open data 邊界）。

- **GeoJSON**：給 [geojson.io](https://geojson.io)、Google Takeout、Mapbox 等
- **KML**：給 [Google My Maps](https://www.google.com/maps/d/)、Google Earth、[Gaia GPS](https://www.gaiagps.com/) 等

## Player 嵌入碼（HTML iframe）

「互通分享」tab 裡的「複製 Player 嵌入碼」產一段 `<iframe>`，可貼到部落格、教會網站、Notion。詳見 [故事地圖](https://trailpaint.org/features/story-mode/)。

[立即試用](https://trailpaint.org/app/) [看故事地圖 →](https://trailpaint.org/features/story-mode/)
