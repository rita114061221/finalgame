# 電路密室：魔導機械騎士

繁體中文、無建置步驟的 HTML/CSS/JavaScript 教育遊戲。執行 `npm start` 後開啟 http://127.0.0.1:4173 。ES modules 需要 HTTP 伺服器，請勿直接用 file:// 開啟。

## 操作

- A/D、左右方向鍵移動；Shift 奔跑；E 互動。手機使用虛擬按鈕。
- 先閱讀筆記、到元件箱取物，再接近維修桌。點選兩個接腳連線；元件欄先放置本關元件。
- 電源、LED、被動蜂鳴器、HC-SR04 依序解鎖。最後把測距滑桿調到 20 cm 以內，再到機械門離開。
- 錯誤可反覆修正；三階段提示不會直接代替接線。進度存在瀏覽器 localStorage，重新冒險會重設。

## 模組

`js/scene.js`：角色與場景控制。`js/workshop.js`：工作桌互動。`js/circuit.js`：導通網路與元件規則。`js/levels.js`：教學內容。`js/audio.js`：Web Audio 原創合成音效。`js/main.js`：進度、評量與 UI。

電路使用 union-find 建立導線與麵包板導通網路；電阻與 LED 不視為零電阻導線。接受電阻置於 LED 前後、反接電阻兩端、任意等效麵包板轉接。本版是指定元件的理想連通模型，不計算任意阻抗網路、電流大小、電池內阻或元件損壞。UNO 程式已預設；感測距離是可操作模擬輸入，不存取裝置鏡頭。

## 美術與 Blender

角色及背景來自使用者提供的「素材」資料夾。角色分鏡在 Canvas 擷取並去除接近白色背景，左右移動使用鏡像。四種表情使用同一角色表情參考圖。

魔導能源核心由 Blender 5.3 真正建模、Cycles 渲染。可編輯來源：`assets/arcane-core.blend`；遊戲實際引用：`assets/arcane-core.png`；重建腳本：`scripts/create_core.py`。Store 版可使用 `blender-launcher.exe --background --python <腳本絕對路徑>` 執行。沒有使用未安裝的 Toolkit WebSocket 外掛；依 Blender 技能的建模、材質與保存流程，以本機命令列執行。

Noto Sans TC / Noto Serif TC 從 Google Fonts 載入，網路不可用時回退系統字型。音樂與聲音為程式合成，不使用第三方音檔。

## 驗證與部署

`npm test` 執行電路回歸測試。GitHub Actions `.github/workflows/pages.yml` 在 main 推送後測試並部署靜態檔案。儲存庫 Settings → Pages 必須選擇 GitHub Actions。部署檔案不含 Blender 原始檔，但儲存庫保留原始檔供修改。

沒有登入、追蹤、後端或學生個資蒐集。公開發布範圍為使用者指定 GitHub 儲存庫。回滾方式：在 Git 中 revert 對應版本並推送，重新觸發 Pages。部署狀態以 GitHub Actions 與網站 HTTP 結果為準。

## 技能與證據

DT-SDLC：依使用者完整需求進入 continuous 模式；保留狀態與驗證紀錄。Game Design：使用者已選定密室 RPG 與視覺方向，因此直接實作，不虛構候選競賽、使用者核准或學生實測結果。Blender Toolkit：確認實際安裝，使用本機 Blender 生成並整合素材。Sites：採用模組化靜態網頁流程，依使用者指定改用 GitHub Pages 主機。

本版學習設計屬 Hypothesis；尚未實施學生遊玩測試，首次接線正確率僅為遊戲內測試紀錄。
