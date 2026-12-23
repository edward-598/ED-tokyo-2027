# Tokyo 2027 Training · V1.5.2

## 修正重點
- 增加可辨識版本號（頁面標題 v1.5.2、3D 標題 V1.5.2）與 3D 控制器啟動狀態。
- 更新 app.js/styles.css 的版本化 URL 與 Service Worker 快取版本，減少混用舊程式。
- 保留節點與步驟卡功能。
- 不修改 `js/storage.js`、`data/training.json`、`data/history.json`、`data/transit.json`，不會在程式中清除既有 localStorage。

## 更新方式
ZIP 內的檔案直接放在 GitHub Pages 的發佈目錄根層（與 index.html 同層），不要多包一層資料夾。
更新後先檢查頁面標題是否出現 v1.5.2、3D 區塊是否出現「控制器已啟動 · V1.5.2」。
若標題版本仍舊，請檢查 GitHub Pages 實際發佈分支／目錄。
