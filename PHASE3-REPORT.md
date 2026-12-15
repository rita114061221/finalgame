# 第一人稱能源機房原型

獨立分支 `feature/first-person-prototype`，以第二階段 `e420942` 為起點。原型入口為 `/prototype3d/index.html`，使用自己的 `arcane-prototype3d-v1` 存檔。第一、二階段的接線判定、研究手冊與 Audio Manager 已有可用模組，本次直接整合這些功能。

已發布至 [第一人稱能源機房](https://rita114061221.github.io/finalgame/prototype3d/)。Pages 部署環境額外允許 `feature/first-person-prototype` 分支，這個分支的部署流程會擷取 main 的既有 2D 網站，再加入原型。線上首頁內容與原 main 版本比對一致，換行格式不同。[發布紀錄](https://github.com/rita114061221/finalgame/actions/runs/49593364274) · [線上實測畫面](docs/phase3/online.png)

## 遊玩與操作

開箱後，靠近箱緣、低頭瞄準元件，逐一拾取。到書架拿起研究手冊，讀取北牆控制紀錄，再前往工作桌接線。將 5V 接到任一 P 孔、GND 接到任一 N 孔，通過測試後返回房間，啟動核心並親自走到門前離開。

- 桌機使用 WASD 移動，滑鼠轉向，E 互動，ESC 暫停。拖曳畫面也能轉向。
- 觸控使用左側搖桿、右側滑動區及「互動」按鈕。設定可關閉鏡頭晃動，調整畫質、總音量、環境音量、音效音量與靜音。
- 維修時鏡頭移至工作桌上方，顯示原有工作桌。隨時開啟手冊或返回探索，導線與位置會保留。

## 新增及修改檔案

| 檔案 | 功能 |
| --- | --- |
| `prototype3d/index.html`、`style.css` | 原型入口、準星、觸控控制、道具、設定及訊息介面 |
| `prototype3d/main.js` | 模型載入、射線互動、箱蓋與護手動畫、視角切換、獨立進度、核心與出口、空間音效 |
| `prototype3d/controls.js` | 第一人稱視角、搖桿、慣性、正規化移動及圓形角色碰撞 |
| `prototype3d/materials.js` | 自製小尺寸表面材質，增加木紋與金屬、石材顆粒 |
| `prototype3d/build_scene.py`、`assets/energy-room.blend` | 可重新產生的 Blender 房間來源與匯出程序 |
| `prototype3d/assets/*.glb` | 能源機房、箱蓋、五件元件、護手模型 |
| `prototype3d/vendor/`、`utils/`、`package*.json` | 固定版本 Three.js 0.183.2、GLTFLoader 及其必要依賴 |
| `scripts/package-prototype3d.mjs`、`.github/workflows/pages.yml` | 將目前 main 網站與獨立原型組成發布包；原型的共用模組放進自己的 runtime 目錄 |
| `tests/prototype3d.test.js`、`browser-tests/prototype3d.spec.js` | 碰撞、完整流程、滑鼠鎖定與觸控驗證 |
| `docs/phase3/` | 效能量測與四種尺寸的瀏覽器截圖 |

## 模型、素材與 Skills

房間、箱蓋、Arduino、麵包板、LED、電阻、跳線與銀灰護手均由本專案 Blender 程式建立。模型包括牆、頂、地板、窗、書架、門及可操作設備。箱內另以程式建立托盤，方便站立視角拾取。原角色頭像及手冊插圖沿用前兩階段素材。音效使用既有程序合成系統，核心另加位置與距離衰減的聲源。

Three.js 採 MIT 授權，授權檔保留在 `prototype3d/vendor/LICENSE`。GLB 模型合計約 1.67 MB，未使用外部壓縮解碼服務。建模參照 Blender Toolkit 與 Blender Three.js Export 技能，以本機 Blender 官方啟動器完成實際建模、合併與 GLB 匯出。Toolkit 的即時連線外掛仍未安裝。

## 實際驗證

- Node 共 30 項通過，涵蓋原有電路、四房進度、存檔及新增 3D 碰撞。大位移也不能穿越牆壁、桌子、核心或箱子。
- 桌機、平板及手機尺寸的 Chrome 各完成一次能源室完整流程，使用實際移動、瞄準與接線操作。五件拾取、筆記、工作桌、核心及出口均通過，重新載入仍保有道具與接線。
- 另外三項 Chrome 操作測試通過。桌機測滑鼠鎖定，平板及手機使用瀏覽器觸控事件測搖桿與滑動轉向，三者皆驗證暫停、畫質、關閉晃動及靜音控制。
- 發布包能載入 GLB 與工作模組。發布包的原 2D 首頁雜湊與 main 版本一致。
- GitHub Pages 上的桌機完整流程另通過一次，涵蓋拾取、筆記、接線、核心、出口及重新載入，共七項瀏覽器驗證。

## 效能

下表在同一台 Windows 開發電腦，以無介面 Chrome、低畫質及不同視窗／裝置模擬量測。每種設定觀察六秒，包含向前移動。這些數據用來確認渲染量與尺寸差異，實體裝置效能仍待量測。[原始數據](docs/phase3/performance.json)

| 模擬設定 | 視窗尺寸 | 影格時間中位數 | 繪圖次數 | 可見三角形 |
| --- | --- | --- | --- | --- |
| 桌機 | 1440 × 1000 | 16.7 ms | 47 | 18,156 |
| Chromebook 尺寸 | 1366 × 768 | 16.7 ms | 47 | 18,156 |
| iPad | 810 × 1080 | 16.7 ms | 41 | 17,496 |
| Pixel | 412 × 839 | 16.6 ms | 23 | 16,044 |

## 尚待完成與後續擴充

- 實體 Chromebook、iOS、Android 及 Safari 尚待測試。尚無長時間熱降頻、學生暈眩或教室操作的量測資料。
- 護手目前使用低至中面數模型與程序位移動畫。更細緻的指節握持、持書姿勢與蒙皮動畫可在下一階段製作。
- 房間採簡化材質與少量即時光源，尚未製作完整烘焙光照或正式美術材質。只有核心聲源具有連續位置衰減，其餘音景沿用環境聲混音。
- 後續擴充可先把房間模型、碰撞與互動座標整理成房間資料，再移植圖書館；沿用同一套手冊、道具、音效與工作桌接口。每增加一房都應先跑通探索、接線與出口，再調整視覺細節。
