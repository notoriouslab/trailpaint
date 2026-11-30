# TrailPaint 路小繪

[中文](README.md) | [English](README.en.md)

**旅の写真を入れるだけで、物語る手描き地図ができあがります。**

無料・オープンソース・登録不要。データはあなたのブラウザから出ません。

[![Version](https://img.shields.io/badge/version-1.14.0-orange.svg)](https://github.com/notoriouslab/trailpaint/releases)
[![License: GPL-3.0](https://img.shields.io/badge/License-GPL%20v3-blue.svg)](LICENSE)
[![PWA Ready](https://img.shields.io/badge/PWA-ready-5a0fc8.svg)](https://trailpaint.org/features/install/)
[![i18n](https://img.shields.io/badge/i18n-中文%20%7C%20EN%20%7C%20日本語-green.svg)](https://trailpaint.org/app/)

### **[▶ 今すぐ使う](https://trailpaint.org/app/)** · **[作品を見る](https://trailpaint.org/stories/)**

![九份老街から金瓜石へ：手描きの立体地形にルート、番号付きのスポット標柱、写真と説明のカード](./examples/player-jiufen-3d.jpg)

---

## ほかの地図ツールにない 4 つのこと

### 📷 写真を入れて 1 分で地図に

旅の写真を 20 枚選ぶと、GPS からスポットを置き、撮影時刻順に並べ、地名も補います。数日の旅は 1 クリックで 1 日 1 本のルートに。写真の整理が面倒なら、旅程を ChatGPT / Claude に説明して、生成された JSON を貼るだけでも作れます。

![完成した地図：台北・士林区の 8 スポット](./examples/trailpaint-01.jpg)

### 🧊 ワンクリックで立体に

プレーヤーで「立体」を押すと、ルートが回せる手描き地形の上に乗ります。森・川・建物が自動で生え、地名・山の標高・鉄道も表示。朝もやや夕暮れの光にも切り替えられます。立体の画面は画像や絵はがきとしても書き出せます。

| 平面 | 立体 |
|---|---|
| ![大安森林公園：平面](./examples/player-daanpark-2d.jpg) | ![大安森林公園：立体](./examples/player-daanpark-3d.jpg) |

### ⏱ タイムラインで百年をさかのぼる

中央研究院の歴史地図（台湾 1897〜1993 年、前漢から清までの中国、ローマ帝国）を重ね、スライダーを動かせば時代が切り替わり、スポットは年代に合わせて現れます。各スポットはワンクリックで絵はがきにもなります。

<img src="./examples/postcard-mackay-1897.jpg" width="420" alt="マカイ宣教師の台湾での足跡の絵はがき：1897 年の地図、スポット写真と説明">

### 📍 タップ一つで現地の名前に

スポットを選ぶと、名前欄の下に 60 m 以内の OpenStreetMap の名前付き地点が並びます。タップすれば名前とアイコンをそのまま適用。検索結果が英語名でも、地図を適当にタップした場所でも、すぐ現地の名前にできます。

![付近の地点候補：検索結果は英語の Dadaocheng Wharf、タップで 大稻埕碼頭 に](./examples/editor-nearby.jpg)

---

## 30 秒ではじめる

[trailpaint.org/app/](https://trailpaint.org/app/) を開いて、3 つから選ぶだけ：

<img src="./examples/mobile-start.jpg" width="300" alt="スタート画面の 3 枚のカード">

1. **写真をインポート**：GPS で自動配置
2. **AI の JSON を貼る**：プロンプトを ChatGPT / Claude にコピー
3. **地図から始める**：タップでスポット追加、まずはサンプルでも

できあがったら「エクスポート」で：**Instagram 正方形・ストーリー画像** · **短縮 URL** · **ウェブに埋め込める自動ツアープレーヤー** · **GPX / KML / GeoJSON**

---

## みんなの作品

- **[台湾の宣教師の足跡](https://trailpaint.org/stories/)**：マカイ、バークレーのルートを 1897 年の地図に重ねて
- **[シルクロード 2000 年](https://trailpaint.org/stories/)**：張騫・玄奘・マルコ・ポーロ、同じ回廊の三つの足跡
- **[大安森林公園](https://trailpaint.org/taiwan/)**：ひとつの街区の百年、田んぼから公園まで
- **[おでかけ](https://trailpaint.org/examples/)**：登山道・古道・親子散歩、ダウンロードして自分の旅に

ほかは [ストーリーマップ](https://trailpaint.org/stories/)、[台湾百年](https://trailpaint.org/taiwan/) へ。教会学校やデボーションでの使い方は [`/church/`](https://trailpaint.org/church/)。

---

## 安心して使える理由

| | |
|---|---|
| 🔐 **データは手元に** | アカウントもサーバーのデータベースもなし。プロジェクトはブラウザに保存 |
| 📴 **オフライン対応** | PWA としてスマホにインストール可能 |
| 🆓 **ずっと無料** | GPL-3.0 のオープンソース、課金なし |
| 🌏 **三言語** | 中文・English・日本語を自動判定 |

<details>
<summary><b>すべての機能と形式</b></summary>

**インポート**：写真（EXIF、iPhone HEIC 対応）、GPX、KML（Google マイマップ）、GeoJSON、`.trailpaint` バックアップ、スクリーンショットを背景地図に。AI インポートでは Wikimedia Commons からライセンス付き写真を自動取得できます。

**編集**：地点検索、手描き風ルート、手描きの陰影と等高線、ルートごとの非表示、付近の地点候補、元に戻す / やり直し。

**エクスポート**

| 形式 | 用途 |
|------|------|
| PNG 画像 | 1:1 / 9:16 / 4:3 / 元の比率、3 種のフレーム × 2 種のフィルター |
| 短縮 URL | 写真も一緒に共有、プレビューはカバー画像（90 日保存） |
| iframe 埋め込み | WordPress・Notion・Substack にインタラクティブなプレーヤー |
| `.trailpaint` | プロジェクト全体のバックアップ |
| GeoJSON / KML | geojson.io・Google マイマップ・Google Earth（地理情報のみ） |

**AI スタイル変換**：エクスポート時にプロンプト（和風手描き / 宝の地図 / ゆるいカートゥーン / ミニマル線画）をコピーし、ChatGPT / Gemini にイラストとして描き直してもらえます。

**Story Player**：自動ツアー（写真・説明カード・BGM・全画面）、立体表示、年代スライダー（歴史地図 16 枚）、複数ストーリーのまとめ、スポットごとの絵はがき。

詳しくは [trailpaint.org/features/](https://trailpaint.org/features/)。

</details>

<details>
<summary><b>技術と開発</b></summary>

| レイヤー | 技術 |
|------|------|
| フロントエンド | Vite + React 19 + TypeScript 5（strict） |
| 地図 | Leaflet + protomaps-leaflet。Protomaps ベクター / OSM / OpenTopoMap / Esri 衛星 |
| 立体 | WebGL2 で自作した地形・樹木・建物の描画、AWS Terrain Tiles の標高 |
| 状態管理 | Zustand + zundo |
| 入出力 | exifr + ExifReader、@tmcw/togeojson、html-to-image + Canvas |
| 地理サービス | Photon（主）+ Nominatim（予備）+ Open-Meteo（標高） |
| 歴史地図 | 中央研究院 [gis.sinica.edu.tw](https://gis.sinica.edu.tw) タイル |
| 共有 | Cloudflare Workers + KV（唯一のサーバー部分、短縮 URL のみ保存） |
| PWA | vite-plugin-pwa + Workbox |

```bash
cd online
npm install
npm run dev        # 開発サーバー（:5173）
npm run build      # ../app/ にビルド
npm test           # vitest
```

Cloudflare Worker のコードは [`cloudflare/`](./cloudflare/)。AI / エージェント連携：[`llms.txt`](https://trailpaint.org/llms.txt) · [`agent-card.json`](https://trailpaint.org/.well-known/agent-card.json) · [プロジェクト JSON Schema](https://trailpaint.org/schemas/project-v3.schema.json)

</details>

---

## 貢献と共有

バグ報告（再現手順つき）、機能提案、PR を歓迎します。気に入った地図ができたら、`.trailpaint` ファイルと物語を添えて [Issue](https://github.com/notoriouslab/trailpaint/issues) へ。良い作品は [ストーリーマップ](https://trailpaint.org/stories/) に掲載します。

**免責事項**：TrailPaint はルートの記録・共有ツールで、ナビアプリではありません。距離や標高は推定値なので、屋外では現地の状況に従ってください。

**ライセンス**：[GPL-3.0](LICENSE)。自由に使用・改変・派生でき、派生物も同じくオープンソースで公開が必要です。

*TrailPaint 路小繪の原型は、台北霊糧堂致福益人学苑の公園エコツアーと自然ガイドのニーズから生まれました。🌿*
