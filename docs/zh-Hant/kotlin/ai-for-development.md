[//]: # (title: Kotlin 開發的 AI 工具)
<web-summary>藉由 AI 提升你的 Kotlin 開發效率，並了解如何使用 AI Assistant、Junie、JetBrains Air、Kotlin AI 技能、編碼 agent 以及 IDE 整合來撰寫、測試、審查和重構程式碼。</web-summary>

AI 驅動的工具可以協助處理許多 Kotlin 開發任務。它們能夠產生並解釋程式碼、實作功能、建立測試、審查變更、重構既有程式碼，以及自動化重複執行的開發任務。

Kotlin 生態系統包含用於互動式開發、AI agent 以及大規模 agent 協調調度的工具。根據你的工作流程，你可以：

* [](#develop-in-the-ide)：直接在 IntelliJ IDEA 和 Android Studio 等 IDE 中使用 AI 功能。
* [與 AI agent 協作](#use-ai-agents)：選擇像 Junie 或第三方 agent 的 AI agent，並透過 Kotlin AI 技能增強其 Kotlin 專業能力。
* [管理並擴展 AI 開發](#manage-ai-agents)：協調互動式與自動化的 agent 工作流程。

```mermaid
graph LR
    DefineTask["**定義任務**
        AI agent"]
    Guide["**引導 AI 工具**
        Kotlin AI 技能"]
    Connect["**連線至 IDE**
        ACP, MCP 伺服器"]
    Implement["**開發**
        AI agent"]
    Review["**審查與調整**
        AI agent"]
    Automate["**自動化與管理**
        JetBrains Air"]

    DefineTask --> Guide --> Connect --> Implement --> Review --> Automate

    classDef largeNode font-size:18px;
    class DefineTask,Guide,Connect,Implement,Review,Automate largeNode;
```

本頁面將說明各工具之間的差異，以及它們如何在工作流程的不同階段為你帶來助益。

## 在 IDE 中開發 {id="develop-in-the-ide"}

IDE 能夠直接在你的開發環境中提供由 AI 驅動的功能。你可以在不離開 IDE 的情況下撰寫、修改和審查 Kotlin 程式碼。

### IDE 中的 Air {id="air-in-ides"}

[Air in IDEs](https://www.jetbrains.com/air/ides/) 是一個外掛程式，可在 JetBrains IDE 中提供與編碼 agent 協同工作的環境。使用它可以在多個專案中啟動 agent 工作階段、追蹤其進度，並運用程式碼導覽和檢查等 IDE 功能來審查變更。你可以在 diff 上發表評論，並要求 agent 修改其工作成果。

Air 允許你連線到本機安裝的相容 agent，或從 [ACP 登錄庫](https://agentclientprotocol.com/get-started/registry) 中選取 agent。你也可以在本機執行任務，或透過 [Air Teams](https://air.jetbrains.cloud/) 將耗時較長的任務委派給雲端 agent。

進一步了解 [JetBrains IDE 中的 Air](https://www.jetbrains.com/air/ides/)。

### AI Assistant {id="ai-assistant"}

[AI Assistant](https://plugins.jetbrains.com/plugin/22282-jetbrains-ai-assistant) 在 JetBrains IDE（例如 [IntelliJ IDEA](https://www.jetbrains.com/idea/download/)）以及 [Android Studio](https://developer.android.com/studio) 中直接提供 AI 輔助。你可以在希望掌控每處變更的互動式開發任務中使用它。

AI Assistant 提供：

* 存取 AI agent 的功能，包括 [Junie](https://www.jetbrains.com/junie/)、Claude Code、OpenAI Codex，以及任何支援 Agent Client Protocol 的第三方 agent。
* 使用雲端代管模型（如 Gemini、GPT 和 Claude）以及你自己的本機模型進行感知上下文的 AI 對話。
* AI 輔助的程式碼補全和後續編輯建議。

進一步了解 [AI Assistant 與 JetBrains IDE 的整合](https://www.jetbrains.com/help/ai-assistant/about-ai-assistant.html)。

## 使用 AI agent {id="use-ai-agents"}

與互動式 AI 助理相比，AI agent 可以在較少直接指引的情況下執行開發任務。例如，它們可以探索專案、規劃實作步驟、修改多個檔案，或執行指令和測試。

> 如果你不確定該使用哪款 AI agent，請查看 [Kotlin Benchmark](https://kotlinlang.org/benchmark/)，比較不同 agent 在 Kotlin 開發任務上的表現。
> 
{style="tip"}

### Air Gateway {id="air-gateway"}

[Air Gateway](https://www.jetbrains.com/air/gateway/) 是一款命令列工具，可透過 JetBrains 帳戶並使用 JetBrains AI 點數來執行終端 agent（例如 Claude Code、Codex 和 Junie CLI）。你的 agent 可以保持其既有的終端工作流程，同時可透過 JetBrains Console 集中管理對 agent 和模型的存取。

進一步了解 [Air Gateway](https://www.jetbrains.com/air/gateway/)。

### Air Context {id="air-context"}

[Air Context](https://www.jetbrains.com/air/context/) 是一項具備命令列介面的程式碼庫索引服務，可建立儲存庫的語意索引，讓編碼 agent 能夠尋找相關的程式碼、API、相依性、測試和實作模式。

當 agent 需要探索龐大的程式碼庫或尋找現有的實作與專案慣例時，即可使用 Air Context。它整合了支援的 agent（包括 Claude Code、Codex CLI 和 Junie CLI），並且可以從 IDE 和其他支援的編輯器中使用。

進一步了解 [Air Context](https://www.jetbrains.com/air/context/)。

### Junie {id="junie"}

[Junie](https://junie.jetbrains.com/) 是 JetBrains 的 AI agent。你可以在 [JetBrains IDE 和 Android Studio 中](https://plugins.jetbrains.com/plugin/26104-junie-the-ai-coding-agent-by-jetbrains)、[從終端機](https://junie.jetbrains.com/docs/junie-cli.html)，或在 CI/CD 管線中以 [headless 模式](https://junie.jetbrains.com/docs/junie-headless.html) 使用 Junie。你也可以將 Junie 整合到你的 [GitHub 工作流程](https://junie.jetbrains.com/docs/junie-on-github.html) 中。

Junie 專為需要超越單一程式碼建議或對話回覆的任務而設計。對於涉及多個檔案或需要規劃與執行的開發任務，均可使用 Junie。你可以要求它實作功能、跨多個檔案更新程式碼、加入測試或執行維護工作。

當 Junie 在 IDE 中執行時，它還可以使用 IDE 的功能，例如專案索引、程式碼導覽、檢查、重構作業、偵錯以及感知框架的專案分析。

進一步了解 [Junie](https://junie.jetbrains.com/docs/get-started-with-junie.html)。

### 第三方 AI agent {id="third-party-ai-agents"}

許多第三方 AI 開發工具都支援 Kotlin。它們以 IDE 擴充套件、獨立編輯器、命令列工具和雲端開發環境的形式提供。例如：

* GitHub Copilot
* Google Gemini
* Claude Code
* OpenAI Codex

如果第三方工具符合你偏好的開發環境，或提供適合你工作流程的功能，你可以選用該工具。其中許多工具都支援 Kotlin 程式碼產生、解釋、測試建立和重構。

你可以獨立使用第三方工具，也可以透過 ACP 將相容的 agent 連線到 JetBrains IDE。

### MCP 伺服器 {id="mcp-servers"}

Model Context Protocol (MCP) 將 AI 模型與外部資料來源、工具和系統連接起來。JetBrains 維護了多個 MCP 伺服器，可讓你的 Kotlin 體驗更具生產力：

* [JetBrains IDE MCP 伺服器](https://plugins.jetbrains.com/plugin/26071-mcp-server) 公開了 IDE 的各項功能。透過該伺服器，AI agent 可以使用專案索引、程式碼導覽、重構、檢查和建置執行等 IDE 功能。這讓 agent 能更深入了解你的 Kotlin 專案，並提供更有效率的方式來產生和評估程式碼。
* [MCP Kotlin SDK](kotlin-ai-apps-development-overview.md#model-context-protocol-mcp-kotlin-sdk) 是一個 Kotlin Multiplatform 實作。它可協助你使用 Kotlin 建立 AI 驅動的應用程式，並與跨 JVM、WebAssembly 和 iOS 的 LLM 介面整合。
* 對於 Kotlin Multiplatform 專案，[klibs.io MCP 伺服器](https://github.com/JetBrains/klibs-io/blob/master/integrations/mcp/README.md) 有助於 agent 存取可用多平台程式庫的目錄，從而更有效率地尋找既有的解決方案。
* 對於 Compose Multiplatform 專案，[Compose Hot Reload MCP 伺服器](https://kotlinlang.org/docs/multiplatform/compose-hot-reload.html#mcp-server-for-ai-agents) 允許 agent 直接與支援重新載入的應用程式互動：觸發重新載入、截取螢幕截圖、讀取語意樹等等。

### Kotlin AI 技能 {id="kotlin-ai-skills"}

Kotlin AI 技能是可重複使用的指示，用於引導 AI agent 完成 Kotlin 開發任務。它們有助於 agent 更穩定一致地執行這些任務。

當你想要引導 agent 遵循慣用 Kotlin 模式、Kotlin 編碼慣例以及專案特有的預期時，請使用 Kotlin AI 技能。技能可協助 AI agent 執行各項任務，例如撰寫 Kotlin 程式碼、解釋語言特性、產生文件、建立測試、審查程式碼或套用遷移指引。

Kotlin AI 技能可與不同的 agent 及工作流程搭配使用，包括基於 IDE 的 agent、命令列 agent 以及支援可重複使用指示的外部 AI 工具。

進一步了解 [](kotlin-ai-skills.md)。

### Kotlin 專屬驗收準則 {id="kotlin-specific-acceptance-criteria"}

尤其是 Kotlin Multiplatform 專案相當複雜，容易使 agent 遺漏整個專案結構以及特定變更所帶來的影響。

為了協助 agent，你可以將以下範例納入一般 ([AGENTS.md](https://agents.md/)) 或特定任務的成功準則中：

* 在引入變更後，只要有目標平台專屬的測試可用，就執行該測試。
* 在認定任務完成之前，先驗證所有已設定的 KMP 目標皆能成功建置。
* 審查實作中是否有平台專屬 API 洩漏至通用程式碼中，以避免 agent（或開發者）日後在通用程式碼中誤用這些 API。

## 管理 AI agent {id="manage-ai-agents"}

開發團隊可能需要多個 AI agent 來自動化週期性任務、監控 agent 活動，或在決定採用之前評估不同的工具。以下工具支援超越單次編碼工作階段的 AI 輔助開發。

### Air Teams {id="air-teams"}

[Air Teams](https://www.jetbrains.com/air/) 讓團隊能夠在共用專案和專用雲端環境中針對 agent 任務進行協作。團隊可以為每個專案設定機器資源、網路存取、變數和機密資訊，並連線 MCP 伺服器，讓團隊成員和 agent 可以使用相同的外部工具。

當你的專案需要共用的 agent 環境和工作階段以進行協作與審查時，請使用 Air Teams。

進一步了解 [Air Teams](https://www.jetbrains.com/air/) 或[存取 Air Teams](https://air.jetbrains.cloud/)。

### Air Governance {id="air-governance"}

[Air Governance](https://www.jetbrains.com/air/governance/) 為 AI 輔助及 agent 驅動的開發提供組織層級的管控。管理員可以控制開發人員能夠使用哪些 agent、模型和 MCP 伺服器，並設定 AI 點數上限。各項政策可以套用至整個組織，也可以針對特定團隊或個人進行客製化。使用量分析能協助你了解團隊正在使用哪些工具，以及該在何處進行投資。

當你的組織需要跨不同的 AI 工具和提供商來管理存取權限與成本時，請使用 Air Governance。你可以使用 JetBrains AI，也可以提供貴組織的供應商 API 金鑰，同時集中管理使用情況。

進一步了解 [Air Governance](https://www.jetbrains.com/air/governance/)。