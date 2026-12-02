# 驗證紀錄

2026-12-02 執行 `node --test tests/*.test.js`：18 項通過、0 失敗。

## 電路判定

17 項測試涵蓋四關標準解、麵包板 a–e / f–j 與電源軌導通、隔離溝槽、電氣等效接法、電阻放在 LED 前後、電阻兩端互換、LED 反接、缺少電阻、電阻旁路、供電與訊號短路、蜂鳴器供電錯誤與缺少接地、超音波 Trig/Echo 接反、感測接腳短接、訊號被固定到電源或接地、未放置元件。

## 遊戲流程

happy-dom 整合測試實際操作按鈕與鍵盤事件，經角色移動進入工作桌，依關卡收集元件、移除錯線、連接接腳，測試成功後解鎖下一關；第四關修改測距滑桿並觸發機關，走至出口通關，再複習並重新開始。驗證完成數、錯誤次數及提示次數。

Canvas、AudioContext、計時器由測試替身提供。因此本測試不驗證真實瀏覽器繪圖、音質、觸控手勢、字型載入或畫面對比。瀏覽器連線不可用，真實手機、平板及桌面視覺驗收尚待完成。

## Blender 素材

Microsoft Store Blender 5.3 透過官方 blender-launcher.exe 背景執行 `scripts/create_core.py`。成功產出 `assets/arcane-core.blend` 與 `assets/arcane-core.png`，已檢視 PNG，遊戲場景直接引用該 PNG。

## 需求對照

| 範圍 | 實作 | 證據 |
|---|---|---|
| 移動、探索、收集 | js/scene.js、js/main.js | DOM 整合測試 |
| 接線、移除、分層提示 | js/workshop.js | DOM 整合測試與電路測試 |
| 等效電路與故障回饋 | js/circuit.js | 17 項回歸測試 |
| 四關、出口、複習、重玩 | js/main.js、js/levels.js | DOM 整合測試 |
| Blender 素材 | scripts/create_core.py、assets/ | .blend 與渲染 PNG |
| 音效、動畫、響應式 | js/audio.js、js/scene.js、style.css | 已實作；真實瀏覽器視覺與聲音待驗收 |
| 部署 | .github/workflows/pages.yml | 以 GitHub Actions 結果與 HTTP 回應確認 |
