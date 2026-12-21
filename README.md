# Tokyo 2027 Training - V1.4.1

本版本更新重點：
1. 課表更新為 2026/12/21 開始，到 2027/03/07 東京馬。
2. 整合 6 張肌力規劃：Day A 下肢器械、Day B 上肢負重、Day C 跑者專項、核心穩定與足弓、重量進階 / 膝蓋管理原則。
3. 固定週三為教練課 / 間歇，週日為長距離 LSD。
4. 保留雨備課表、疲勞版課表、Today 狀態、RPE、分享卡。
5. 解鎖 Race 與 Course 頁面：加入東京馬賽道重點與破四配速計畫。


## V1.4.1 歷史訓練紀錄相容性
- `data/history.json` 保留原 V1.3.5.2 的 2026/10/12～12/20 共 52 堂舊課表。
- Calendar 可點選這些日期，看到以前的課表與勾選（完成紀錄仍在同一支手機 localStorage）。
- 2026/12/21～2027/03/07 仍以新版 `data/training.json` 為準。
- 首頁 Phase 進度、Training Record 本週／本月統計、Tokyo Journey 僅計算新版正式課表，不把歷史課表的完成次數重複納入。
- 課表及存檔原本就以 `YYYY-MM-DD` 日期作為索引；此更新不更改 storage.js 或 localStorage key。
- 請不要按 Reset，也不要清除 Safari 網站資料，否則先前打勾資料會遺失。
- 本次程式包也包含原本的粉紅 TOKYO 2027 App icon 設定，避免覆蓋 GitHub 檔案時圖示被移除。
