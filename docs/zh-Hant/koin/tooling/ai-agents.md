---
title: AI Agent 與 Koin 技能
---

# AI Agent 與 Koin 技能

Koin 技能教導 Claude Code、Cursor、Codex、Copilot 及其他編碼 Agent 按照本文件的方式撰寫 Koin。Koin 團隊在 GitHub 上的 [koin-skills 存儲庫](https://github.com/InsertKoinIO/koin-skills) 中維護這些技能。本頁面介紹如何安裝它們以及各自的功能。

## 在 Claude Code 中安裝 {id="install-in-claude-code"}

```text
/plugin marketplace add InsertKoinIO/koin-skills
/plugin install koin@koin-skills
```

第一個指令將 Koin 技能存儲庫新增為外掛程式市集，第二個指令從中安裝 `koin` 外掛程式。日後可使用 `/plugin marketplace update koin-skills` 進行更新。

當任務涉及 Kotlin、Android、Compose、KMP 或 Ktor 專案中的相依注入時，這些技能會自動載入。你不需要依名稱呼叫它們。

## 在其他 Agent 中安裝 {id="install-in-other-agents"}

對於 Cursor、Codex、Copilot、Windsurf、Gemini 以及其他支援讀取 Agent 技能的代理工具，請使用 [skills](https://skills.sh) CLI（Node.js 22 或更高版本）：

```bash
npx skills add InsertKoinIO/koin-skills
```

該 CLI 會列出這四項技能，並為你選定的 Agent 安裝所選的技能。若要略過提示直接安裝所有技能：

```bash
npx skills add InsertKoinIO/koin-skills --skill '*' -y
```

亦可使用完整 URL `https://github.com/InsertKoinIO/koin-skills` 代替 `InsertKoinIO/koin-skills`。每個 [GitHub release](https://github.com/InsertKoinIO/koin-skills/releases) 也為每個技能隨附一個 `.skill` 封存檔，並將完整外掛程式打包為 `koin-plugin.zip`。

## 技能功能介紹 {id="what-the-skills-do"}

- `koin-setup`：將 Koin 新增至新專案或現有專案，或與你現有的 DI 容器並存。
- `koin`：以專案的風格撰寫 Koin 程式碼（定義、模組、入口點、作用域、測試）。
- `di-migration`：逐個模組從 Hilt、Dagger、Toothpick、Kodein、Metro、Koin 3.x、Koin DSL 或 Koin KSP 進行遷移。
- `koin-diagnose`：修復 Koin 錯誤與當機問題，並檢查應用程式在執行時的行為表現。

這些技能遵循本文件的規則。它們使用[建構函式注入](/docs/reference/koin-core/dsl)、Compiler Plugin DSL 或 Koin Annotations，且對於新程式碼絕不使用 Koin KSP。遷移過程是漸進式的：舊容器會持續運作，直到最後一個繫結遷移完成為止。

## Kotzilla MCP 伺服器 {id="kotzilla-mcp-server"}

這些技能可使用 [Kotzilla](https://kotzilla.io) MCP 伺服器來診斷 Koin 錯誤，並測量定義在執行時的行為（生命週期、作用域、啟動成本）。這需要一個免費的 Kotzilla 帳戶。這些技能會在有幫助時提出建議，但絕非強制要求。

在 Claude Code 中，`koin` 外掛程式已內建該伺服器。在登入前它會保持未啟用狀態：執行 `/mcp`，選取 `plugin:koin:kotzilla` 並登入。在其他 Agent 中，請將端點 `https://mcp.kotzilla.io/mcp`（HTTP 傳輸、OAuth）新增至 Agent 的 MCP 配置中。

## 限制 {id="limits"}

- 這些技能以 Koin 4.2.2 或更新版本搭配 Kotlin 2.3.20 或更新版本為目標。在舊版 Koin 上，它們會在目前的設定下運作，並提出一次升級建議。
- 這些技能負責引導 Agent，但無法取代人工審查。在合併變更之前，請務必先檢閱程式碼。
- 執行時檢查（啟動、記憶體、重複建立的執行個體）需要在應用程式中安裝 Kotzilla SDK。如果沒有它，這些技能只會從程式碼指出可能的原因，而非實際的測量結果。

## 相關內容 {id="related"}

- [Compiler Plugin setup](/docs/setup/compiler-plugin)：技能所依賴的建置期檢查。
- [Koin vs Hilt](/docs/intro/koin-vs-hilt)：從 Hilt 遷移時有哪些變化。
- [Monitoring](/docs/tooling/monitor)：執行時檢查背後的 Kotzilla SDK。
- [GitHub 上的 Koin skills](https://github.com/InsertKoinIO/koin-skills)：原始碼、問題與版本發佈。