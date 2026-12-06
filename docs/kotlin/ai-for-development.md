[//]: # (title: 用于 Kotlin 开发的 AI 工具)
<web-summary>借助 AI 提升 Kotlin 开发效率，并了解如何使用 AI Assistant、Junie、JetBrains Air、Kotlin AI skills、编码代理和 IDE 集成来编写、测试、审查和重构代码。</web-summary>

基于 AI 的工具可以协助处理许多 Kotlin 开发任务。它们能够生成并解释代码、实现功能、创建测试、审查更改、重构现有代码，以及自动执行周期性的开发任务。

Kotlin 生态系统包含用于交互式开发、AI 代理和大规模代理编排的工具。根据你的工作流，你可以：

* [](#develop-in-the-ide)：直接在 IntelliJ IDEA 和 Android Studio 等 IDE 中使用 AI 功能。
* [使用 AI 代理](#use-ai-agents)：选择诸如 Junie 或第三方代理等 AI 代理，并通过 Kotlin AI skills 提升其 Kotlin 专业能力。
* [管理和扩展 AI 开发](#manage-ai-agents)：协调交互式和自动化的代理工作流。

```mermaid
graph LR
    DefineTask["**定义任务**
        AI 代理"]
    Guide["**引导 AI 工具**
        Kotlin AI skills"]
    Connect["**连接到 IDE**
        ACP、MCP 服务器"]
    Implement["**开发**
        AI 代理"]
    Review["**审查与优化**
        AI 代理"]
    Automate["**自动化与管理**
        JetBrains Air"]

    DefineTask --> Guide --> Connect --> Implement --> Review --> Automate

    classDef largeNode font-size:18px;
    class DefineTask,Guide,Connect,Implement,Review,Automate largeNode;
```

本页将介绍这些工具之间的差异，以及它们如何在工作流的不同阶段为你提供帮助。

## 在 IDE 中开发 {id="develop-in-the-ide"}

IDE 可以在你的开发环境中直接提供基于 AI 的功能。无需离开 IDE，你即可编写、修改和审查 Kotlin 代码。

### Air in IDEs {id="air-in-ides"}

[Air in IDEs](https://www.jetbrains.com/air/ides/) 是一款插件，可在 JetBrains IDE 中提供与编码代理协作的环境。使用它可以跨项目启动代理会话、跟踪其进度，并通过代码导航和检查等 IDE 功能审查更改。你可以对差异发表评论，并要求代理修改其工作。

Air 允许你连接本地计算机上安装的兼容代理，或从 [ACP 注册表](https://agentclientprotocol.com/get-started/registry)中选择代理。你还可以在本地运行任务，或者通过 [Air Teams](https://air.jetbrains.cloud/) 将耗时更长的任务委托给云端代理。

详细了解 [JetBrains IDE 中的 Air](https://www.jetbrains.com/air/ides/)。

### AI Assistant {id="ai-assistant"}

[AI Assistant](https://plugins.jetbrains.com/plugin/22282-jetbrains-ai-assistant) 在 JetBrains IDE（如 [IntelliJ IDEA](https://www.jetbrains.com/idea/download/)）以及 [Android Studio](https://developer.android.com/studio) 中直接提供基于 AI 的协助。你可以将其用于需要对每处更改保持掌控的交互式开发任务。

AI Assistant 提供：

* 访问 AI 代理，包括 [Junie](https://www.jetbrains.com/junie/)、Claude Code、OpenAI Codex 以及任何支持 Agent Client Protocol 的第三方代理。
* 使用云端托管模型（如 Gemini、GPT 和 Claude）以及你自己的本地模型的上下文感知 AI 聊天。
* AI 辅助的代码补全和下一步编辑建议。

详细了解 [AI Assistant 与 JetBrains IDE 的集成](https://www.jetbrains.com/help/ai-assistant/about-ai-assistant.html)。

## 使用 AI 代理 {id="use-ai-agents"}

相比交互式 AI 助手，AI 代理可以在较少直接指导的情况下执行开发任务。例如，它们可以探索项目、规划实现步骤、修改多个文件，或运行命令和测试。

> 如果你不确定要使用哪种 AI 代理，请查看 [Kotlin 基准测试](https://kotlinlang.org/benchmark/)，以比较不同代理在 Kotlin 开发任务中的表现。
> 
{style="tip"}

### Air Gateway {id="air-gateway"}

[Air Gateway](https://www.jetbrains.com/air/gateway/) 是一个命令行工具，用于通过 JetBrains 帐户使用 JetBrains AI 点数运行终端代理（如 Claude Code、Codex 和 Junie CLI）。你的代理可以保持现有的终端工作流，同时代理和模型的访问权限可以通过 JetBrains Console 集中管理。

详细了解 [Air Gateway](https://www.jetbrains.com/air/gateway/)。

### Air Context {id="air-context"}

[Air Context](https://www.jetbrains.com/air/context/) 是一项带有命令行界面的代码库索引服务，它可以构建仓库的语义索引，以便编码代理能够查找相关的代码、API、依赖项、测试和实现模式。

当代理需要探索大型代码库或查找现有实现和项目约定时，可以使用 Air Context。它集成了受支持的代理（包括 Claude Code、Codex CLI 和 Junie CLI），并可从 IDE 和其他受支持的编辑器中使用。

详细了解 [Air Context](https://www.jetbrains.com/air/context/)。

### Junie {id="junie"}

[Junie](https://junie.jetbrains.com/) 是由 JetBrains 开发的 AI 代理。你可以[在 JetBrains IDE 和 Android Studio 中](https://plugins.jetbrains.com/plugin/26104-junie-the-ai-coding-agent-by-jetbrains)、[在终端中](https://junie.jetbrains.com/docs/junie-cli.html)，或在 CI/CD 流水线中[以无界面模式](https://junie.jetbrains.com/docs/junie-headless.html)使用 Junie。你还可以将 Junie 集成到你的 [GitHub 工作流](https://junie.jetbrains.com/docs/junie-on-github.html)中。

Junie 专为不仅需要单次代码建议或聊天响应的任务而设计。可将 Junie 用于涉及多个文件或需要规划和执行的开发任务。你可以让它实现功能、跨多个文件更新代码、添加测试或执行维护工作。

当 Junie 在 IDE 中运行时，它还可以利用 IDE 的各项功能，例如项目索引、代码导航、检查、重构、调试以及感知框架的项目分析。

详细了解 [Junie](https://junie.jetbrains.com/docs/get-started-with-junie.html)。

### 第三方 AI 代理 {id="third-party-ai-agents"}

许多第三方 AI 开发工具都支持 Kotlin。它们以 IDE 扩展程序、独立编辑器、命令行工具以及基于云的开发环境等形式提供。例如：

* GitHub Copilot
* Google Gemini
* Claude Code
* OpenAI Codex

如果第三方工具符合你偏好的开发环境，或者提供了适合你工作流的功能，你可以选择使用它们。这些工具中有许多都支持 Kotlin 代码生成、代码解释、测试创建和重构。

你可以独立使用第三方工具，也可以通过 ACP 将兼容的代理连接到 JetBrains IDE。

### MCP 服务器 {id="mcp-servers"}

模型上下文协议（Model Context Protocol，MCP）将 AI 模型连接到外部数据源、工具和系统。JetBrains 维护了多个 MCP 服务器，能够让你的 Kotlin 开发体验更加高效：

* [JetBrains IDE MCP 服务器](https://plugins.jetbrains.com/plugin/26071-mcp-server)公开了 IDE 功能。通过该服务器，AI 代理可以使用项目索引、代码导航、重构、检查和构建执行等 IDE 功能。这使代理能够更好地理解你的 Kotlin 项目，并以更高效的方式生成和评估代码。
* [MCP Kotlin SDK](kotlin-ai-apps-development-overview.md#model-context-protocol-mcp-kotlin-sdk) 是一个 Kotlin Multiplatform 实现。它可以帮助你用 Kotlin 构建基于 AI 的应用程序，并在 JVM、WebAssembly 和 iOS 之间与各种 LLM 界面进行集成。
* 对于 Kotlin Multiplatform 项目，[klibs.io MCP 服务器](https://github.com/JetBrains/klibs-io/blob/master/integrations/mcp/README.md)可帮助代理访问可用多平台库的目录，从而更高效地寻找现有解决方案。
* 对于 Compose Multiplatform 项目，[Compose 热重载 MCP 服务器](https://kotlinlang.org/docs/multiplatform/compose-hot-reload.html#mcp-server-for-ai-agents)允许代理直接与支持热重载的应用进行交互：触发重载、截取屏幕截图、读取语义树等。

### Kotlin AI skills {id="kotlin-ai-skills"}

Kotlin AI skills 是可复用的指令集，用于引导 AI 代理完成 Kotlin 开发任务。它们有助于代理更加一致地执行这些任务。

当你希望引导代理遵循符合习惯的 Kotlin 模式、Kotlin 编码约定以及特定于项目的预期时，可以使用 Kotlin AI skills。Skills 有助于 AI 代理执行诸如编写 Kotlin 代码、解释语言功能、生成文档、创建测试、审查代码或应用迁移指南等任务。

Kotlin AI skills 可用于不同的代理和工作流，包括基于 IDE 的代理、命令行代理以及支持可复用指令的外部 AI 工具。

详细了解 [](kotlin-ai-skills.md)。

### Kotlin 特定的验收准则 {id="kotlin-specific-acceptance-criteria"}

尤其是 Kotlin Multiplatform 项目，其复杂度足以让代理失去对整个项目结构以及特定更改所带来后果的掌控。

为了帮助代理，你可以将以下示例作为通用（[AGENTS.md](https://agents.md/)）或特定任务的成功准则：

* 引入更改后，只要有针对特定目标的测试可用，就运行这些测试。
* 在将任务视为已完成之前，验证所有已配置的 KMP 目标均已成功构建。
* 审查实现中是否存在泄漏到通用代码中的平台特定 API，以避免代理（或开发者）以后在通用代码中意外使用这些 API。

## 管理 AI 代理 {id="manage-ai-agents"}

开发团队可能需要多个 AI 代理来自动化执行常规任务、监控代理活动，或在决定采用之前评估不同的工具。以下工具可在单个编码会话之外支持 AI 辅助开发。

### Air Teams {id="air-teams"}

[Air Teams](https://www.jetbrains.com/air/) 让团队能够在共享项目和专用云环境中协作完成代理任务。团队可以为每个项目配置机器资源、网络访问、变量和机密，并连接 MCP 服务器，以便团队成员和代理能够使用相同的外部工具。

当你的项目需要共享的代理环境和会话来进行协作与审查时，请使用 Air Teams。

详细了解 [Air Teams](https://www.jetbrains.com/air/) 或[访问 Air Teams](https://air.jetbrains.cloud/)。

### Air Governance {id="air-governance"}

[Air Governance](https://www.jetbrains.com/air/governance/) 为 AI 辅助和代理驱动的开发提供组织级别的管控。管理员可以控制开发者可以使用哪些代理、模型和 MCP 服务器，并设置 AI 点数上限。策略可以在全组织范围内应用，也可以针对特定团队或个人量身定制。使用情况分析有助于你了解团队正在使用哪些工具以及应在何处进行投入。

当你的组织需要跨不同的 AI 工具和提供商管理访问权限与成本时，请使用 Air Governance。你可以使用 JetBrains AI，也可以提供你组织的供应商 API 密钥，同时对使用情况进行集中管理。

详细了解 [Air Governance](https://www.jetbrains.com/air/governance/)。