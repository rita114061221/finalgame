# Skills 查核與本次使用方式

2026-12-14 查核。閱讀本機已安裝技能與使用者指定的 GitHub 原始文件；沒有執行來源儲存庫的下載腳本，也沒有安裝第三方執行檔。

| 使用者名稱 | 真正名稱／來源 | 本機狀態與採用方式 |
| --- | --- | --- |
| OpenAI Game Studio | 插件 `game-studio` 0.1.2；入口 Skill `game-studio` | 未全域安裝。讀取官方 plugin.json 與 SKILL.md，採用既有遊戲的 Shared 工作路線；依使用者要求維持原引擎 |
| web-game-foundations | OpenAI Game Studio 的同名 Skill | 未全域安裝。閱讀原文，分開可存檔資料、動畫、DOM overlays、音訊及診斷 |
| game-ui-frontend | OpenAI Game Studio 的同名 Skill | 未全域安裝。閱讀原文，採用奇幻材質、清楚階層、雙頁／單頁與 reduced-motion |
| sprite-pipeline | OpenAI Game Studio 的同名 Skill | 未全域安裝。閱讀原文，沿用同模型、固定鏡頭與錨點；檢視所有箱蓋分鏡。沒有重新產生主角 |
| game-playtest | OpenAI Game Studio 的同名 Skill | 未全域安裝。閱讀原文，以現有 Playwright 測實際操作、截圖及跨裝置版面 |
| build-game-audio-feedback | MengTo/Skills 的同名 Skill | 未全域安裝。閱讀原文，採用首次互動解鎖、音量／靜音、聲部上限、音訊釋放及視覺替代回饋 |
| dt-sdlc／sdlc／game-design | 本機既有技能 | 沿用既定需求、角色、玩法與風格，記錄變更、回歸與交付界線；不重開玩法競賽，不聲稱已有學生試玩證據 |
| blender-toolkit | 本機 SKILL.md 存在，Toolkit WebSocket 外掛未安裝 | 使用既有 Blender 5.3 官方啟動器與原生 Python，確實建模／渲染；未聲稱連上未安裝外掛 |

## 來源與安全界線

- 官方來源：[openai/plugins Game Studio](https://github.com/openai/plugins/tree/31d70cc1dabdeb08f4e12e9b2209de4d262e7f96/plugins/game-studio)，查核 commit `31d70cc1dabdeb08f4e12e9b2209de4d262e7f96`。plugin.json 列作者 OpenAI、授權 MIT；其宣告技能位置為 `./skills/`。
- 社群來源：[MengTo/Skills game-development](https://github.com/MengTo/Skills/tree/f83641b8d988b3fb63e20365fd3d47d9cb29dbb7/agent-skills/game-development)，查核 commit `f83641b8d988b3fb63e20365fd3d47d9cb29dbb7`。它不是 OpenAI 官方插件。此次只讀 audio Skill 文字，不執行外部程式、不引入套件或錄音。
- 本機安裝清單沒有上述六個新項目；原文僅暫存於已被 Git 忽略的 `.tools/skill-audit/`。本次是讀取並應用指引，不宣稱已完成全域插件安裝。沒有把技能完整原文再散布到遊戲中。
- 已檢查內建 `skill-installer` 安裝方式：可用其 `install-skill-from-github.py --repo <owner/repo> --path <skill path> --ref <commit>` 安裝到使用者技能目錄；需要可用的 Python 與網路，避免覆蓋現有同名目錄。安裝後在後續回合載入。整個 Game Studio 插件與單一 Skill 是不同的安裝範圍。
- 本次不需要擴大到全域安裝或啟用額外 MCP 服務，現有程式與本機 Blender／Playwright 足以實作。此查核是來源與所讀指引範圍的檢查，不是整個第三方儲存庫的安全認證。

## 可重製素材

`scripts/build_interactions.py` 是本專案新寫的 Blender 腳本，未下載第三方模型／材質。輸出 `assets/interactions/chest.blend`、9 個開箱分鏡、7 個電子元件 PNG、4 個房間開蓋圖層。由相同鏡頭投影所有動畫姿態後取聯集決定取景，避免箱蓋裁切。房間配置與主角圖不變。

所有新增聲音由 `js/audio.js` 以 Web Audio oscillator／noise 合成，不需外部音檔授權。保留原本使用者提供的圖片與字型使用方式。
