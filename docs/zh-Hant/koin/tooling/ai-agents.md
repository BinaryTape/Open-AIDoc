---
title: AI Agents 與 Koin Skills
---

# AI Agents 與 Koin Skills

Koin skills 教導編碼代理（coding agent）如何搭配使用 Koin 4.x 和 Koin Compiler Plugin：該使用哪種風格、如何宣告與連接定義、如何從其他 DI 架構進行遷移，以及如何診斷 Koin 錯誤。它們由 Koin 團隊維護於 GitHub 上的 [koin-skills 存儲庫](https://github.com/InsertKoinIO/koin-skills)，並發布為適用於 Claude Code 的 `koin` 外掛程式，以及適用於其他代理的標準 agent skills。本頁面將介紹如何安裝它們以及各自的功能。

## 在 Claude Code 中安裝 {id="install-in-claude-code"}

```text
/plugin marketplace add InsertKoinIO/koin-skills
/plugin install koin@koin-skills
```

第一個指令將 Koin skills 存儲庫新增為外掛程式市集，第二個指令從中安裝 `koin` 外掛程式。後續可使用 `/plugin marketplace update koin-skills` 進行更新。

當任務涉及 Kotlin、Android、Compose、KMP 或 Ktor 專案中的相依注入時，這些 skills 會自動載入。你無需透過名稱明確呼叫它們。

## 在其他代理中安裝 {id="install-in-other-agents"}

對於 Cursor、Codex、Copilot、Windsurf、Gemini 以及其他支援讀取 agent skills 的代理，請使用 [skills](https://skills.sh) CLI（需要 Node.js 22 或更新版本）：

```bash
npx skills add InsertKoinIO/koin-skills
```

它會從 [koin-skills 存儲庫](https://github.com/InsertKoinIO/koin-skills) 讀取 skills（完整網址 `https://github.com/InsertKoinIO/koin-skills` 亦可使用），列出四個 skills，並為你選取的代理安裝你所挑選的項目。若要在無提示的情況下安裝所有 skills，可執行：`npx skills add InsertKoinIO/koin-skills --skill '*' -y`。每個 [GitHub 版本發布](https://github.com/InsertKoinIO/koin-skills/releases) 也為每個 skill 附加了一個 `.skill` 封存檔，並將完整外掛程式提供為 `koin-plugin.zip`。

## 這些 skills 的功用 {id="what-the-skills-do"}

| Skill | 用途 |
|---|---|
| `koin-setup` | 將 Koin 新增至全新或現有專案，或與保留的 DI 容器並存 |
| `koin` | 依專案風格編寫 Koin 程式碼：定義、模組、進入點、作用域、測試 |
| `di-migration` | 逐模組從 Hilt、Dagger、Toothpick、Kodein、Metro、Koin 3.x、Koin DSL 或 Koin KSP 進行遷移 |
| `koin-diagnose` | 修復 Koin 錯誤與當機問題，並檢查應用程式在執行時期的行為 |

這些 skills 遵循本文件的規則。它們使用[建構函式注入](/docs/reference/koin-core/dsl)、Compiler Plugin DSL 或 Koin Annotations，且針對新程式碼絕不使用 Koin KSP。遷移是漸進式的：舊容器會持續運作，直到最後一個繫結遷移完成為止。

## Kotzilla MCP Server {id="kotzilla-mcp-server"}

這些 skills 可以使用 [Kotzilla](https://kotzilla.io) MCP Server 來診斷 Koin 錯誤，並測量定義在執行時期的行為（生命週期、作用域、啟動成本）。這需要一個免費的 Kotzilla 帳號。Skills 會在有助益時建議使用，但絕不強制要求。

在 Claude Code 中，`koin` 外掛程式已內建該伺服器。在登入前它會保持非使用狀態：執行 `/mcp`，選取 `plugin:koin:kotzilla` 並登入。在其他代理中，請將端點 `https://mcp.kotzilla.io/mcp`（HTTP 傳輸，OAuth）新增至代理的 MCP 配置中。

## 限制 {id="limits"}

- 這些 skills 以 Koin 4.2.2 或更新版本搭配 Kotlin 2.3.20 或更新版本為目標。在較舊的 Koin 版本上，它們會在目前的設定下運作，並提出一次升級建議。
- 這些 skills 用於引導代理，並不能取代審查。在合併變更前請務必檢視變更內容。
- 執行時期檢查（啟動、記憶體、重複建立的執行個體）需要在應用程式中加入 Kotzilla SDK。若未加入，skills 僅會從程式碼層面指出可能的原因，而非實際測量數據。

## 相關資源 {id="related"}

- [Compiler Plugin 設定](/docs/setup/compiler-plugin)：skills 所依賴的建置期檢查。
- [Koin vs Hilt](/docs/intro/koin-vs-hilt)：從 Hilt 遷移時的改變。
- [Monitoring](/docs/tooling/monitor)：執行時期檢查背後的 Kotzilla SDK。
- [GitHub 上的 Koin skills](https://github.com/InsertKoinIO/koin-skills)：原始碼、問題與版本發布。