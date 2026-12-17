# 電路密室：失控的魔導核心

第四階段可從主畫面進入四房冒險、課堂全程或指定單關，也可選擇 3D 能源機房。每次挑戰有獨立的前測、操作紀錄、後測及可下載的個人學習報告。操作說明、評量公式、實際截圖及測試範圍見[第四階段交付報告](PHASE4-REPORT.md)。

第三階段能源機房原型可由 [prototype3d/index.html](prototype3d/index.html) 進入。新增第一人稱移動、3D 開箱、逐件拾取與俯視工作桌。操作、模型來源、跨尺寸實測與待驗證項目見 [第三階段報告](PHASE3-REPORT.md)。

繁體中文、無建置步驟的 HTML/CSS/JavaScript 教育遊戲。執行 `npm start` 後開啟 http://127.0.0.1:4173 。ES modules 需要 HTTP 伺服器，請勿直接用 file:// 開啟。

## 第二階段 · 失落的魔導核心

在標題畫面選擇「課堂模式」或「完整冒險模式」。從地下能源機房醒來，前往圖書館、警報鐘塔與封印大殿，逐步找齊事故紀錄。第一次遊玩可選課堂模式，跟著設備指引讀筆記、取元件、接線。想練習故障判讀，可選完整冒險模式，檢查箱底證物並使用量測台。

每房出口解鎖後可以在任務欄查看修復前後對照，通關後也可重看四房。既有存檔選「繼續」即可接回原本的道具和電路。詳細改動、實測範圍、四房對照截圖見 [第二階段驗收報告](PHASE2-REPORT.md)。

## 第一階段互動體驗（2026-12-14，開發分支）

在 feature/phase1-interactions 分支升級開箱／逐件拾取、四章共用研究手冊及統一 Audio Manager。場景、角色、移動、關卡與電路判定保持相容。靠近箱子後開啟特寫，選取元件查看用途，再按「拾取」；未取完可稍後返回。手冊可由工具袋或維修畫面的「研究筆記」開啟，關閉後保留原接線。右上「設定」可調總音量、背景、音效與靜音。

詳見 [本階段修改與驗收](PHASE1-REPORT.md) 和 [Skills 來源查核](SKILLS-AUDIT.md)。本階段不合併 main，不直接覆蓋目前上線版本。新素材由 scripts/build_interactions.py 以 Blender 重建；存檔 v3 相容舊版整包道具。

## 四房間自由探索（2026-12-09 更新）

現有遊戲已改為四個獨立斜俯視密室：魔導能源室、失落照明室、皇家警報室、古代感應之門。每間房間有不同 Blender 場景、物件配置與出口。角色保留使用者原始圖片，以 WASD／四方向鍵移動，斜向速度正規化；觸控控制盤支援同時按兩個方向。Shift 奔跑，E 或互動按鈕操作附近設備。

每房間先閱讀筆記、取得元件，再前往工作桌。修好只解鎖當前房間的門；角色必須親自走到門前互動，才換房或成功逃脫。返回維修前的位置，並保留道具、計時與接線紀錄。舊版存檔會自動補齊房間位置與筆記欄位。

`js/room-geometry.js` 由 Blender 相機投影產生房間與設備座標；`js/rooms.js` 管理故事與房間資料；`js/movement.js` 處理正規化移動、牆壁和圓形角色碰撞；`js/interactions.js` 處理二維距離；`js/progress.js` 管理修復、門鎖及出口狀態。設備與人物依腳底深度排序，手機鏡頭跟隨角色，不將全房間縮成無法操作的小圖。

房間素材重建：以 Blender 背景模式執行 `scripts/build_rooms.py`，輸出四份 `.blend`、背景、獨立設備圖層和門的開關狀態至 `assets/rooms`。參考方向來自使用者提供的 ROOM 01–04 圖片。部署只包含 PNG，原始 Blender 檔保留在儲存庫。

## 操作

- WASD、上下左右方向鍵移動；Shift 奔跑；E 互動。手機使用四方向控制盤。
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

`npm ci` 安裝開發測試依賴，`npm test` 執行電路、移動、碰撞、門鎖及四房間整合測試。`npx playwright install chromium` 後執行 `npx playwright test`，在桌面、iPad 尺寸及 Pixel 尺寸驗證鍵盤與觸控操作。測試是瀏覽器裝置模擬，並非實體 iPad／Android 硬體驗收。GitHub Actions 在 main 推送後測試並部署靜態檔案；另一個 workflow 保存跨裝置截圖與測試報告。

沒有登入、追蹤、後端或學生個資蒐集。公開發布範圍為使用者指定 GitHub 儲存庫。回滾方式：在 Git 中 revert 對應版本並推送，重新觸發 Pages。部署狀態以 GitHub Actions 與網站 HTTP 結果為準。

## 技能與證據

DT-SDLC：依使用者完整需求進入 continuous 模式；保留狀態與驗證紀錄。Game Design：使用者已選定密室 RPG 與視覺方向，因此直接實作，不虛構候選競賽、使用者核准或學生實測結果。Blender Toolkit：確認實際安裝，使用本機 Blender 生成並整合素材。Sites：採用模組化靜態網頁流程，依使用者指定改用 GitHub Pages 主機。

本版學習設計屬 Hypothesis；尚未實施學生遊玩測試，首次接線正確率僅為遊戲內測試紀錄。
