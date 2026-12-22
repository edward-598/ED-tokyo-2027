# TOKYO 2027 — V1.4.4｜交通與行前準備

這版以 V1.4.3 為基礎，保留原本的 Today、Training、Race、Course 及原本課表與訓練紀錄儲存方式。

## 新版功能
- 底部分頁新增「交通」，放在 Course 旁邊。
- 3/5 EXPO 領號碼布：東京站 → 新橋 → 百合海鷗線 → 東京國際展示場南展示棟。
- 3/7 比賽日：Tosei Hotel Cocone Ueno Okachimachi → 上野御徒町站 → 大江戶線 → 都廳前站。
- 3/7 賽後：終點寄物領取 → 東京站 → 山手線 → 御徒町站 → 飯店。
- 每個區塊都有交通步驟、預估移動時間、Google Maps 連結與攜帶物品勾選清單。
- 交通清單的儲存鍵：`tokyo2027-transit-checks-v1`，和訓練紀錄的 `tokyo2027-completions-v1` 完全獨立。

## 來源與未定資訊
- 官方參賽規定：https://www.marathon.tokyo/en/participants/guideline/
- 官方 FAQ：https://www.marathon.tokyo/en/faq/
- EXPO：https://www.marathon.tokyo/en/expo/
- 東京國際展示場交通：https://www.bigsight.jp/english/visitor/access/
- 東京都交通局：https://www.kotsu.metro.tokyo.jp/eng/subway_stations/ueno-okachimachi.html
- 2027 起點 Gate、寄物領取位置與實際封路動線，需依預計 2027 年 2 月中旬公布的 Runner Handbook 補足。

## 上傳 GitHub
1. 將本資料夾**內的檔案與資料夾**放到 GitHub Pages Repo 的根目錄（不要多包一層資料夾）。
2. 覆蓋同名檔案，包含：`index.html`、`js/app.js`、`css/styles.css`、`sw.js`。
3. 新增：`data/transit.json`；原本 `data/history.json`、`data/training.json` 保留。
4. Commit 後重新整理網站，底部應出現 5 個分頁。
5. 保留原本已經能看到勾選紀錄的 iPhone 主畫面 App，不要清除網站資料，也不要按 Reset。


## V1.4.5｜上野御徒町站 3D 動線示意
在「交通 > 比賽日飯店前往起點」區塊新增可在手機旋轉與縮放的 Canvas 3D 概念模型，顯示地面入口、地下大廳和 E09 月台的抽象樓層結構。
純 JavaScript 渲染，不需要 CDN、Three.js 或連線。
**模型不是依實際車站圖建造**；轉乘、站內方向及無障礙資訊仍以都營交通局官方站內圖和現場標示為準。
本版本完全不修改訓練儲存鍵、完成紀錄、交通清單儲存鍵。
