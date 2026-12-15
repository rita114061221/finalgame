# 《電路密室：失落的魔導核心》第二階段驗收

開發分支 `feature/lost-core-adventure`，起點為第一階段 `d0f55a6`。以 `npm start` 啟動後，在瀏覽器開啟 [本機遊戲](http://127.0.0.1:4173/)。在標題選擇模式開始，或選「繼續」接回原有進度。

## 四房的學習與環境回饋

| 房間與主要機關 | 學生操作 | 修復對場景及下一房的影響 | 實測畫面 |
| --- | --- | --- | --- |
| 地下能源機房 · 運輸升降閘 | 接好 Arduino 的 5V、GND 與麵包板電源軌，親自合上核心繼電器 | 齒輪開始傳動，核心與管線發光，圖書館的索引台取得供電 | [機房對照](docs/phase2/compare-0.png) |
| 失落的地下圖書館 · 書架暗門 | 辨認 LED 極性，將 330 Ω 電阻串入照明迴路 | 吊燈復明，牆刻顯影。讀取索引後，書架滑開，鐘塔檔案可供調查 | [圖書館對照](docs/phase2/compare-1.png) |
| 皇家警報鐘塔 · 隔離閘 | 找出多接的供電線，用 D6 與 GND 驅動被動式蜂鳴器，測試 880 Hz 訊號 | 故障警報解除、鐘擺回復規律，解鎖大殿的感測測試迴路 | [鐘塔對照](docs/phase2/compare-2.png) |
| 古代封印大殿 · 圓形封印門 | 連接 HC-SR04 四腳、移動目標，測試 20 cm 內的反射物 | 地板能源紋路亮起，讀取覆寫紀錄後封印門開啟。走到出口互動才進入逃脫結局 | [大殿對照](docs/phase2/compare-3.png) |

四份事故紀錄從切斷的電線追溯到中央核心的覆寫命令。玩家可在旅程紀錄重讀發現，在任務欄或結算畫面用滑桿重看修復前後的房間。每間房都保留可開箱拾取的實物、維修中可翻閱的筆記與可拆接導線的工作桌。

## 兩種玩法

- **課堂模式**以 10–15 分鐘為設計目標，提供下一個設備的指引與三級接線提示。
- **完整冒險模式**以 18–22 分鐘為設計目標。四間房各有一件箱底證物與一項故障診斷。學生須取得支持判斷的量測讀值，再決定如何排除故障，例如用導通測試找出短接的電源軌，或根據 Echo 的往返時間核對距離。診斷完成後仍須自行完成工作桌接線。

## 修改檔案

| 功能 | 檔案 |
| --- | --- |
| 房間、故事、進度、存檔 | `js/campaign.js`、`js/rooms.js`、`js/progress.js`、`js/main.js` |
| 場景、引導、前後對照、逃脫動畫 | `js/scene.js`、`js/adventure-ui.js`、`js/recovery.js`、`index.html`、`lost-core.css` |
| 道具、箱底證物、手冊、維修提示、鐘塔聲音 | `js/inventory.js`、`js/chest.js`、`js/notebook.js`、`js/workshop.js`、`js/audio.js` |
| Blender 重建與遊戲圖層 | `scripts/build_lost_core.py`、`js/lost-projection.js`、`assets/lost-core/` 下的 24 張 PNG 與投影資料 |
| 測試與部署 | `tests/{campaign,flow,inventory,movement}.test.js`、`browser-tests/{game,phase1,recovery}.spec.js`、`.github/workflows/{pages,browser-tests}.yml` |
| 專案與驗收紀錄 | `README.md`、`project-state.yaml`、`change-log.md`、`decision-log.md`、本報告、`docs/phase2/` |

場景可用原專案的四個 Blender 房間來源檔及 `blender --background --python scripts/build_lost_core.py` 重建。瀏覽器直接載入已輸出的圖層與座標。

## 實際測試

| 測試 | 結果 | 涵蓋內容 |
| --- | --- | --- |
| Node 程式與整合測試 | 29/29 通過 | 等效接線、短路、LED 極性與電阻旁路、蜂鳴器與感測器腳位、移動與碰撞、房間可達性、門鎖、模式差異、舊存檔遷移 |
| Chrome 遊玩與第一階段回歸 | 21/21 通過 | 桌機鍵鼠、平板及手機觸控模擬各自走完兩種模式，共六次四房逃脫。另檢查逐件拾取、筆記不清除導線、背景聲與蜂鳴器的觸發條件 |
| Chrome 修復對照與續玩 | 6/6 通過 | 三種裝置設定皆能操作四房對照、進入逃脫結局，以及接回事故紀錄與聯鎖狀態 |

## 尚待驗證

手機與平板使用 Chrome 裝置模擬。實體 iOS、Android、Safari 及教室互動白板尚待測試。兩種模式的時間為課程設計目標，尚無國高中生實測時長或學習成效資料。建議教師首次試教記錄每房接線時間、使用提示的次數，以及學生如何解釋 LED 限流或 Echo 往返時間。
