---
title: AI Agent 与 Koin Skill
---

# AI Agent 与 Koin Skill

Koin skill 可指导 Claude Code、Cursor、Codex、Copilot 及其他编码 agent 按照官方文档的规范编写 Koin 代码。Koin 团队在 GitHub 上的 [koin-skills 仓库](https://github.com/InsertKoinIO/koin-skills)中对其进行维护。本页面将介绍如何安装它们以及各自的具体作用。

## 在 Claude Code 中安装 {id="install-in-claude-code"}

```text
/plugin marketplace add InsertKoinIO/koin-skills
/plugin install koin@koin-skills
```

第一条命令将 Koin skills 仓库添加为插件市场，第二条命令从中安装 `koin` 插件。后续可使用 `/plugin marketplace update koin-skills` 进行更新。

当任务涉及 Kotlin、Android、Compose、KMP 或 Ktor 项目中的依赖注入时，这些 skill 会自动加载。你无需按名称显式调用它们。

## 在其他 agent 中安装 {id="install-in-other-agents"}

对于 Cursor、Codex、Copilot、Windsurf、Gemini 以及其他支持读取 agent skill 的 agent，请使用 [skills](https://skills.sh) CLI（需要 Node.js 22 或更高版本）：

```bash
npx skills add InsertKoinIO/koin-skills
```

该 CLI 会列出这四个 skill，并为你所选的 agent 安装所选的内容。若要在无交互提示的情况下安装全部 skill：

```bash
npx skills add InsertKoinIO/koin-skills --skill '*' -y
```

也可以使用完整 URL `https://github.com/InsertKoinIO/koin-skills` 替代 `InsertKoinIO/koin-skills`。每个 [GitHub 发布版本](https://github.com/InsertKoinIO/koin-skills/releases)还会为每个 skill 提供一个 `.skill` 归档文件，并将完整插件打包为 `koin-plugin.zip`。

## 各 skill 的作用 {id="what-the-skills-do"}

- `koin-setup`：将 Koin 添加到新项目或现有项目中，或者与保留的现有 DI 容器共存。
- `koin`：按照项目的风格编写 Koin 代码（定义、模块、入口点、作用域、测试）。
- `di-migration`：逐个模块从 Hilt、Dagger、Toothpick、Kodein、Metro、Koin 3.x、Koin DSL 或 Koin KSP 迁移。
- `koin-diagnose`：修复 Koin 错误与崩溃，并检查应用在运行时的行为表现。

这些 skill 遵循本文档的规则。它们使用[构造函数注入](/docs/reference/koin-core/dsl)、Compiler Plugin DSL 或 Koin Annotations，并且绝不会在新代码中使用 Koin KSP。迁移过程是渐进式的：旧容器将保持运行，直到最后一个绑定迁移完成。

## Kotzilla MCP 服务器 {id="kotzilla-mcp-server"}

这些 skill 可以使用 [Kotzilla](https://kotzilla.io) MCP 服务器来诊断 Koin 错误并度量定义在运行时的表现（生命周期、作用域、启动开销）。这需要一个免费的 Kotzilla 帐户。skill 会在有所帮助时建议使用它，但绝非强制要求。

在 Claude Code 中，`koin` 插件已内置该服务器。在登录之前它将保持未激活状态：运行 `/mcp`，选择 `plugin:koin:kotzilla` 并登录。在其他 agent 中，请将端点 `https://mcp.kotzilla.io/mcp`（HTTP 传输，OAuth）添加到该 agent 的 MCP 配置中。

## 限制 {id="limits"}

- 这些 skill 适用于 Koin 4.2.2 或更高版本以及 Kotlin 2.3.20 或更高版本。在较旧的 Koin 版本上，它们在当前配置下仍可工作，并会提示升级一次。
- 这些 skill 仅用于引导 agent，并不能取代人工审查。在合并更改之前请仔细阅读代码。
- 运行时检查（启动、内存、重复创建的实例）需要在应用中集成 Kotzilla SDK。如果没有它，skill 只能根据代码指出可能的原因，而无法提供实测数据。

## 相关内容 {id="related"}

- [Compiler Plugin 配置](/docs/setup/compiler-plugin)：skill 所依赖的编译时检查。
- [Koin vs Hilt](/docs/intro/koin-vs-hilt)：从 Hilt 迁移时的变化。
- [监控](/docs/tooling/monitor)：支持运行时检查背后的 Kotzilla SDK。
- [GitHub 上的 Koin skills](https://github.com/InsertKoinIO/koin-skills)：源码、问题与发布版本。