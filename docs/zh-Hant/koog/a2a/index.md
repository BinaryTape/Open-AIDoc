---
status: beta
---

# A2A 通訊協定

--8<-- "versioning-snippets.md:beta"

本頁概述 A2A (Agent-to-Agent) 通訊協定及其在 Koog agentic 架構中的實作。

## 什麼是 A2A 通訊協定？ {id="what-is-the-a2a-protocol"}

A2A (Agent-to-Agent) 通訊協定是一種標準化通訊協定，讓 AI Agent 之間以及與用戶端應用程式之間能夠互相互動。
它定義了一組方法、訊息格式與行為，以實現具一致性且可互通的 Agent 通訊。
若要取得更多資訊以及 A2A 通訊協定的詳細規格，請參閱官方 [A2A Protocol 網站](https://a2a-protocol.org/latest/)。

## 核心概念 {id="key-concepts"}

- **Agent card**：一種 JSON 文件，用於描述 Agent：其名稱、技能、功能、支援的通訊協定介面以及安全需求。用戶端通常會透過從知名路徑 `/.well-known/agent-card.json` 擷取其 card 來探索 Agent。
- **Message**：用戶端與 Agent 之間的單一輪次通訊。它具有角色（user 或 agent）以及一個或多個部分（part），例如文字、檔案或結構化資料。
- **Task**：Agent 隨時間推移所追蹤的工作單元。任務會在生命週期的各個狀態之間轉換。某些狀態為終止狀態（completed、failed、canceled、rejected），有些則為中斷狀態，此時 Agent 會等待用戶端（input required、auth required）。
- **Artifact**：Agent 為任務所產生的輸出成果，例如文件或檔案。成果由多個部分組成。
- **Context**：將相關訊息與任務分組到同一個對話中的識別碼。
- **Getting results**：用戶端可以傳送訊息並等待結果、傳送訊息並接收更新串流，或是註冊一個推播通知端點，以便在任務變更時收到呼叫。
- **Extensions**：選用的通訊協定附加功能，Agent 會在 card 中宣告，用戶端則依每個請求啟用。
- **Tenants**：選用的作用域，允許一台伺服器代管多個各自隔離的 Agent 與任務集合。

## Koog 如何實作 A2A {id="how-koog-implements-a2a"}

Koog 提供兩個層級：

- **A2A SDK** 是 A2A 通訊協定的用戶端與伺服器程式庫。它可以脫離 Koog Agent 獨立使用。
    - [A2A 伺服器](server/index.md) 是一個實作 A2A 通訊協定並公開端點的 Agent 或 agentic 系統。它接收來自用戶端的請求、處理任務，並傳回結果或狀態更新。
    - [A2A 用戶端](client/index.md) 則是發起與 A2A 伺服器通訊的用戶端應用程式或 Agent。
- **Koog 整合**是一組 Agent 功能與轉換器，可簡化 A2A 與 Koog Agent 的整合。請參閱 [A2A Koog 整合](a2a-koog-integration.md)。

### 模組 {id="modules"}

**重要**：`koog-agents` 元相依性中預設**未**包含 A2A 相依性。
您必須明確將所需的 A2A 模組新增至專案中。

| 模組 | 用途 |
|---|---|
| `a2a-core` | 通訊協定模型、錯誤與傳輸介面。由用戶端與伺服器模組包含。 |
| `a2a-client` | A2A 用戶端與 Agent card 解析器。 |
| `a2a-server` | A2A 伺服器、`AgentExecutor` 介面與記憶體內存儲。 |
| `a2a-transport-core-jsonrpc` | 通用的 JSON-RPC 用戶端與伺服器傳輸邏輯，與 HTTP 架構無關。可用於在不同的架構（例如使用 Spring 代替 Ktor）上實作您自己的傳輸機制。由 HTTP JSON-RPC 傳輸模組包含。 |
| `a2a-transport-client-jsonrpc-http` | HTTP JSON-RPC 用戶端傳輸（Ktor client）。 |
| `a2a-transport-server-jsonrpc-http` | HTTP JSON-RPC 伺服器傳輸與 Ktor 路由（Ktor server）。 |
| `agents-features-a2a-server` | Koog Agent 功能，讓 Agent 能夠存取其正在處理的 A2A 請求。 |
| `agents-features-a2a-client` | Koog Agent 功能，讓 Agent 能夠存取遠端 Agent 的 A2A 用戶端。 |
| `agents-features-a2a-core` | A2A 訊息與 Koog 訊息之間的轉換器。由兩個功能模組包含。 |

若要建置最小化的伺服器與用戶端，請參閱[快速入門](getting-started.md)。

關於各使用案例的相依性區塊，請參閱 [A2A 伺服器](server/index.md#dependencies)、[A2A 用戶端](client/index.md#dependencies) 及 [A2A Koog 整合](a2a-koog-integration.md#dependencies) 頁面。

## 通訊協定版本 {id="protocol-versions"}

Koog 支援兩種版本的 A2A 通訊協定。它們使用不同的構件與套件，因此可以在相依性與匯入中加以區分。

| 版本 | 狀態 | 構件 | 套件 | 文件 |
|---|---|---|---|---|
| 1.0 | 當前 | `a2a-*`, `agents-features-a2a-*` | `ai.koog.a2a`, `ai.koog.agents.a2a` | [快速入門](getting-started.md)、[A2A 伺服器](server/index.md)、[A2A 用戶端](client/index.md)、[A2A Koog 整合](a2a-koog-integration.md) |
| 0.3 | 已棄用 | `a2a-v0_3-*`, `agents-features-a2a-v0_3-*` | `ai.koog.a2a.v0_3`, `ai.koog.agents.a2a.v0_3` | [A2A 0.3 SDK](v0_3/index.md)、[從 0.3 遷移](migration-from-v0_3.md) |

這兩個版本無法在連線上直接互通：1.0 伺服器會以「不支援的版本」（version not supported）錯誤（`-32009`）回應 0.3 請求，且 1.0 用戶端無法呼叫 0.3 伺服器。
若要將應用程式從 0.3 遷移至 1.0，或暫時繼續使用 0.3，請參閱[從 0.3 遷移](migration-from-v0_3.md)。

## 範例 {id="examples"}

如需更多範例，請參閱[範例專案](https://github.com/JetBrains/koog/tree/develop/examples/simple-examples/src/main/kotlin/ai/koog/agents/example/a2a)