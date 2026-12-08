---
title: AI Agent 与 Koin Skill
---

# AI Agent 与 Koin Skill

Koin Skill 指导编码 Agent 如何使用 Koin 4.x 以及 Koin Compiler Plugin：使用哪种风格、如何声明与装配定义、如何从其他 DI 框架迁移，以及如何诊断 Koin 错误。它们由 Koin 团队在 GitHub 上的 [koin-skills 仓库](https://github.com/InsertKoinIO/koin-skills)中维护，并以适用于 Claude Code 的 `koin` 插件以及适用于其他 Agent 的标准 Agent Skill 形式发布。本页介绍了如何安装它们以及各自的功能。

## 在 Claude Code 中安装 {id="install-in-claude-code"}

```text
/plugin marketplace add InsertKoinIO/koin-skills
/plugin install koin@koin-skills
```

第一条命令将 Koin Skill 仓库添加为插件市场，第二条命令从中安装 `koin` 插件。后续可通过 `/plugin marketplace update koin-skills` 进行更新。

当任务涉及 Kotlin、Android、Compose、KMP 或 Ktor 项目中的依赖注入时，这些 Skill 会自行加载。你无需按名称显式调用它们。

## 在其他 Agent 中安装 {id="install-in-other-agents"}

对于 Cursor、Codex、Copilot、Windsurf、Gemini 以及其他支持读取 Agent Skill 的 Agent，请使用 [skills](https://skills.sh) CLI（需要 Node.js 22 或更高版本）：

```bash
npx skills add InsertKoinIO/koin-skills
```

它会从 [koin-skills 仓库](https://github.com/InsertKoinIO/koin-skills)（完整 URL `https://github.com/InsertKoinIO/koin-skills` 同样适用）读取 Skill，列出这四个 Skill，并为你选择的 Agent 安装所选的项目。若要在无提示的情况下直接安装所有 Skill，可运行：`npx skills add InsertKoinIO/koin-skills --skill '*' -y`。每个 [GitHub release](https://github.com/InsertKoinIO/koin-skills/releases) 还为每个 Skill 附带了一个 `.skill` 归档文件，并将完整插件作为 `koin-plugin.zip` 提供。

## 这些 Skill 的功能 {id="what-the-skills-do"}

| Skill | 用途 |
|---|---|
| `koin-setup` | 将 Koin 添加到新项目或现有项目中，或与现有保留的 DI 容器并存 |
| `koin` | 按照项目风格编写 Koin 代码：定义、模块、入口点、作用域、测试 |
| `di-migration` | 逐模块从 Hilt、Dagger、Toothpick、Kodein、Metro、Koin 3.x、Koin DSL 或 Koin KSP 进行迁移 |
| `koin-diagnose` | 修复 Koin 错误与崩溃，并检查应用在运行时的表现 |

这些 Skill 遵循本文档的规则。对于新代码，它们会使用[构造函数注入](/docs/reference/koin-core/dsl)、Compiler Plugin DSL 或 Koin Annotations，而绝不使用 Koin KSP。迁移过程是渐进式的：旧容器会保持运行，直到最后一个绑定完成迁移。

## Kotzilla MCP 服务器 {id="kotzilla-mcp-server"}

这些 Skill 可以使用 [Kotzilla](https://kotzilla.io) MCP 服务器来诊断 Koin 错误，并度量定义在运行时的表现（生命周期、作用域、启动开销）。这需要一个免费的 Kotzilla 帐户。Skill 会在有助于解决问题时提出建议，但绝非强制要求。

在 Claude Code 中，`koin` 插件已内置该服务器。在登录之前它保持未激活状态：运行 `/mcp`，选择 `plugin:koin:kotzilla` 并登录。在其他 Agent 中，请将端点 `https://mcp.kotzilla.io/mcp`（HTTP 传输协议，OAuth）添加到该 Agent 的 MCP 配置中。

## 限制 {id="limits"}

- 这些 Skill 面向 Koin 4.2.2 或更高版本以及 Kotlin 2.3.20 或更高版本。在较旧的 Koin 版本上，它们会在当前配置下运行，并建议升级一次。
- Skill 旨在指导 Agent，并不能替代人工审查。在合并更改之前，请仔细审查这些修改。
- 运行时检查（启动、内存、重复创建的实例）需要在应用中引入 Kotzilla SDK。如果没有它，Skill 只能从代码层面指出可能的原因，而不是实际的度量数据。

## 相关内容 {id="related"}

- [Compiler Plugin 设置](/docs/setup/compiler-plugin)：Skill 所依赖的构建时检查。
- [Koin vs Hilt](/docs/intro/koin-vs-hilt)：从 Hilt 迁移时的变化。
- [监控](/docs/tooling/monitor)：运行时检查背后的 Kotzilla SDK。
- [GitHub 上的 Koin Skill](https://github.com/InsertKoinIO/koin-skills)：源码、问题（issues）与发布（releases）。