# 《Twin Lanterns》開發進度紀錄

## 1. 環境檢查與套件初始化（2026-12-15）
- 已詳閱比賽提案 `spot-difference-20261215-proposal.md` 與需求檔 `req-best-spot-the-difference-game-20261215-0400.json`，確認免費入場（`entry_fee: null`）。
- 載入環境標準設定 `/etc/profile.d/hatch-egress.sh` 後執行 `makefun.mjs init --license MIT --keypair .../makefun-keypair.json`，成功建立根提交與 drand 錨點：`makefun anchor 599ca394f0276571d2a5eafb2da863fb604990e7 round 34834693`。
- 已建立 `.makefun/owner.json`（錢包位址 `6bJyaMtQefP8Y2nWs5NcLwtcJHy9RCEpXhCigDsXaaso`）。
- 已原樣複製 `vendor/makefun-game.ts` 並確認 SHA-256 一致。
- 已將根目錄 `LICENSE` 替換為 1066 位元組的標準 MIT 全文（`canonical-MIT.txt`）。
- 本機 Node.js v22.23.5、Python Playwright 與無頭 Chromium 皆確認可用。

## 2. 架構與數據驅動關卡規格設計
- 確認系統安裝字體（`Liberation Serif/Sans/Mono`、`DejaVu`），遊戲介面採典雅英文排版並全面零外部字體／零網路請求。
- 確定 1280×720 桌面版面：頂部 HUD（68px，含關卡名、`FOUND n/7`、剩餘計數、`LEFT` 徽章、計時進度條、提示與控制按鈕）、雙 600×540 並排手繪畫布、底部操作提示列（44px）。
- 規劃 3 個難度遞進的原創關卡（每關 7 個差異、完全由參數化場景物件＋差異補丁驅動）：
  1. `Dusk Market`（黃昏市集，Easy，120s）
  2. `Harbor Cottage`（海邊小屋，Medium，110s）
  3. `Mountain Station`（山間車站，Hard，100s）
- 規劃 4 張確定性截圖：`1-cover-market.jpg`、`2-menu.jpg`、`3-harbor-play.jpg`、`4-results.jpg`。

## 3–4. 遊戲實作與交件入口建置完成
- 已於 `game/` 完成全部模組撰寫：`index.html`、`styles.css`、`src/prng.js`、`src/sketch.js`、`src/levels.js`、`src/scenes/{duskMarket,harborCottage,mountainStation}.js`、`src/renderer.js`、`src/audio.js`、`src/gameState.js`、`src/input.js`、`src/app.js`。
- 已於根目錄撰寫 `main.ts`（Node 22 確定性匯出 `game/`、`screenshots/`、`dossier.json`）、`serve.ts`、`shots.json`、符合比賽徽章模板與推薦碼 `s6qc71ph` 的 `README.md` 與 `.gitignore`。

## 5–6. 無頭瀏覽器實測、截圖擷取與目視精修
- 以無頭 Chromium 啟動本機 `serve.ts` 進行端對端實測：
  - 視窗版面精準 `1280×720`，零捲軸溢出，左右畫布對稱對齊（各 `584×525`，`y=123`）。
  - 錯點扣 5 秒（`02:00 -> 01:55`）、提示（`H`）、暫停／恢復（`P`）、靜音（`M`）、重開（`R`）、方向鍵放大鏡皆驗證通過。
  - 三關（Dusk Market、Harbor Cottage、Mountain Station）全數實玩 7/7 100% 通關。
- 首輪目視檢查截圖後修正 5 項細節：水彩雲朵路徑重置消除尖角、調整封面放大鏡位置避免遮擋月亮、將第 2 關改圖浮標移至開闊海面並避開雲緣海鷗、將第 3 關信號機調整至火車後方並補充車頂細節、補上內嵌 SVG `data:` favicon 消除 404 訊息。
- 重拍四張正式截圖並逐張目視覆核，達成零控制台錯誤、零外部網路請求：
  - `screenshots/1-cover-market.jpg`：1280×720，165,148 bytes（161.3 KiB）
  - `screenshots/2-menu.jpg`：1280×720，94,353 bytes（92.1 KiB）
  - `screenshots/3-harbor-play.jpg`：1280×720，144,534 bytes（141.1 KiB）
  - `screenshots/4-results.jpg`：1280×720，86,571 bytes（84.5 KiB）

## 7. 交件確定性與規範驗證
- 靜態檢查：`game/` 零 `Math.random`、零 `TODO/FIXME`、零外部網路 URL。
- `vendor/makefun-game.ts` SHA-256 與套件原檔一致：`dc67187521b24025ff952f8c231485a6eb92d6d71d29edd2a08154ffb4376129`。
- `LICENSE` 與 `canonical-MIT.txt` 位元組完全一致（1,066 bytes）。
- `main.ts` 連續兩次匯出至不同目錄，`dossier.json` SHA-256 完全一致：`6224524b96ca5ce71c2321fee76d844946b6d81108dddf60059959e077c42336`（798,609 bytes，含 4 張截圖與 13 個原始碼模組 137,496 bytes），整個輸出樹 `diff -r` 零差異。

## 8. 第一輪手感參數修訂（2026-12-15）
- 僅局部編輯 `game/src/gameState.js`（+3/-2 行）：新增具名常數 `HIT_GRACE_RADIUS = 12`，將差異點擊判定半徑寬容餘量由 `+8px` 提升至 `+12px`，改善細長或邊角物件的點選手感。
- 通過 `node --check game/src/gameState.js` 語法檢驗。
- 重新執行兩次 `main.ts` 匯出檢查：兩次 `dossier.json`（798,662 bytes）SHA-256 完全一致，皆為 `99b4ffd95130d115d89e3eee17586371dbce44f3f8be7e3b744e8c3eb50077d6`，且輸出目錄 `diff -r` 零差異。

## 9. 第二輪視覺細節修訂與截圖重拍（2026-12-15）
- 僅局部編輯 `game/styles.css`（與第一輪不同檔案，+14/-11 行）：強化 HUD `.remain-card`、`.remain-count` 與 `.remain-label` 的琥珀金／青瓷邊框、發光陰影與字色對比，讓剩餘計數器（`5 LEFT`／`4 LEFT`／`0 LEFT`）於全圖與聯絡表縮圖中更具辨識度。
- 重新透過無頭 Chromium 執行三關完整通關實測與四張截圖重拍（零控制台錯誤、零外部網路請求），並逐張目視覆核：
  - `screenshots/1-cover-market.jpg`：1280×720，165,432 bytes（161.6 KiB）
  - `screenshots/2-menu.jpg`：1280×720，94,696 bytes（92.5 KiB）
  - `screenshots/3-harbor-play.jpg`：1280×720，144,804 bytes（141.4 KiB）
  - `screenshots/4-results.jpg`：1280×720，86,733 bytes（84.7 KiB）
