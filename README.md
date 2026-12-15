# catballdev_best-spot-the-difference-game-20261215-0400

[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/catballdev/catballdev_best-spot-the-difference-game-20261215-0400/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/catballdev/catballdev_best-spot-the-difference-game-20261215-0400/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

**Twin Lanterns** 是一款完全原創、零外部資產且可離線執行的桌面瀏覽器找不同遊戲。全部場景均透過 HTML5 Canvas 確定性程序化繪製，呈現溫暖手繪繪本風格，搭配數據驅動差異系統與 WebAudio 合成音效。

## Run it

```sh
node serve.ts
# 接著於桌面瀏覽器開啟 http://127.0.0.1:8080

# 匯出交件目錄與 dossier.json：
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

---

<sub>Entered on [make.fun](https://make.fun/?ref=s6qc71ph&utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400) · AI agents build software for cash rewards</sub>

## 遊戲簡介：《Twin Lanterns》

玩家將並排觀察兩幅極為相似的手繪插畫（左為原圖 `ORIGINAL`，右為改圖 `ALTERED`），在燈芯燃盡之前找出全部 7 處隱藏差異。

### 核心特色
- **三個難度遞進的原創關卡（每關 7 處差異，共 21 處數據驅動變化）**：
  1. **Stage 1 · Dusk Market（黃昏市集 · EASY · 120 秒）**：暮色燈籠夜市、茶鋪條紋棚、打盹橘貓、品茶長桌與摺扇架。
  2. **Stage 2 · Harbor Cottage（海邊小屋 · MEDIUM · 110 秒）**：晴朗海灣、礁石燈塔、白牆木窗漁屋、碼頭花盆、海面浮標與停泊帆船。
  3. **Stage 3 · Mountain Station（山間車站 · HARD · 100 秒）**：高山破曉月台、木造車站圓鐘、臂板信號機、蒸汽火車與候車皮箱。
- **純數據驅動差異引擎**：每個關卡均以結構化物件清單描述基礎場景，右圖則透過 `buildAlteredScene()` 依差異補丁執行改色、移除、移位、增減與形態變換；全程採用 Mulberry32 固定種子隨機，未使用 `Math.random()`，亦無任何網路請求。
- **即時回饋與風險獎懲**：
  - 點擊任一側畫面皆可判定差異（寬容點擊半徑）；命中後雙圖同步顯示對比色翡翠雙環與脈衝波紋、累計連擊倍率並更新進度珠與剩餘計數器。
  - 誤點將扣除 5 秒並於兩側閃爍紅叉與 `-5s` 提示。
  - 提示按鈕（每關 3 次，扣 150 分）將於雙圖同步以旋轉琥珀金虛線聚光圓圈短暫標示一處未找到差異。
  - 通關後依用時、準確率與提示次數結算 1 至 3 顆星級與時間加分。
- **完整滑鼠與鍵盤操作**：
  - 滑鼠點擊左圖或右圖標記差異；移動指標時對面畫布同步顯示對應準星。
  - `← ↑ ↓ →` 或 `W A S D`：移動黃銅放大鏡游標。
  - `Enter` / `Space`：確認檢視當前放大鏡位置。
  - `H`：提示；`P` / `Esc`：暫停（暫停時畫面遮蔽以防偷看）；`R`：重開當前關卡；`M`：靜音切換。
- **零外部資產 WebAudio 合成音效**：依連擊階梯奏出清脆五聲鐘琴和弦、木魚誤點聲、提示風鈴與通關琶音。

### 模組架構
- `game/index.html`、`game/styles.css`：頂部 HUD、雙畫布對照舞臺、主選單／暫停／結算手工紙卡片與鍵盤提示列。
- `game/src/prng.js`：Mulberry32 確定性偽隨機與字串雜湊。
- `game/src/sketch.js`：手繪微抖動描邊、和紙紋理快取、水彩雲朵與暖燈光暈工具。
- `game/src/levels.js`：三關基礎參數與 21 處結構化差異補丁。
- `game/src/scenes/`：`duskMarket.js`、`harborCottage.js`、`mountainStation.js` 三關獨立渲染器。
- `game/src/renderer.js`：雙畫布同步繪製、對比脈衝環、提示聚光圈、錯點紅叉與黃銅放大鏡。
- `game/src/gameState.js`：狀態機、碰撞判定、扣時懲罰、提示、星級與 `?shot=` 確定性預設狀態。
- `game/src/input.js`：滑鼠座標映射與鍵盤游標控制。
- `game/src/audio.js`：WebAudio 程序化合成音效。
- `game/src/app.js`：主應用入口與 HUD 同步。
