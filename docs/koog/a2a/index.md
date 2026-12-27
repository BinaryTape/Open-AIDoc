---
status: beta
---

# A2A 协议

--8<-- "versioning-snippets.md:beta"

本页面概述了 A2A（Agent-to-Agent，智能体间）协议及其在 Koog 智能体框架中的实现。

## 什么是 A2A 协议？ {id="what-is-the-a2a-protocol"}

A2A（Agent-to-Agent）协议是一种标准化通信协议，使 AI 智能体能够彼此交互以及与客户端应用程序交互。
它定义了一组方法、消息格式和行为，以实现一致且可互操作的智能体通信。
有关 A2A 协议的更多信息和详细规范，请参阅官方 [A2A 协议网站](https://a2a-protocol.org/latest/)。

## 核心概念 {id="key-concepts"}

- **智能体卡片 (Agent card)**：描述智能体的 JSON 文档，包含其名称、技能、能力、支持的协议接口以及安全要求。客户端通过获取智能体卡片来发现智能体，通常从已知路径 `/.well-known/agent-card.json` 获取。
- **消息 (Message)**：客户端与智能体之间单轮次的通信。它包含角色（用户或智能体）以及一个或多个部分（part），例如文本、文件或结构化数据。
- **任务 (Task)**：智能体随时间持续跟踪的工作单元。任务会经历其状态生命周期。某些状态是终态（已完成、失败、已取消、已拒绝），某些状态是中断态，即智能体等待客户端响应（需要输入、需要身份验证）。
- **工件 (Artifact)**：智能体为任务生成的输出，例如文档或文件。工件由多个部分组成。
- **上下文 (Context)**：将相关消息和任务归组到同一个会话中的标识符。
- **获取结果 (Getting results)**：客户端可以发送消息并等待结果、发送消息并接收更新流，或者注册一个推送通知端点以便在任务发生变更时被调用。
- **扩展程序 (Extensions)**：可选的协议扩展功能，由智能体在其卡片中声明，并由客户端按请求激活。
- **租户 (Tenants)**：一种可选的作用域，允许单台服务器托管多组相互隔离的智能体和任务。

## Koog 如何实现 A2A {id="how-koog-implements-a2a"}

Koog 提供了两个层级：

- **A2A SDK** 是用于 A2A 协议的客户端和服务器库。它可以独立于 Koog 智能体使用。
    - [A2A 服务器](server/index.md)是公开了实现 A2A 协议端点的智能体或智能体系统。它接收来自客户端的请求，处理任务，并返回结果或状态更新。
    - [A2A 客户端](client/index.md)是向 A2A 服务器发起通信的客户端应用程序或智能体。
- **Koog 集成**是一组智能体特性与转换器，简化了 A2A 与 Koog 智能体的集成。请参阅 [A2A Koog 集成](a2a-koog-integration.md)。

### 模块 {id="modules"}

**重要提示**：A2A 依赖项**未**默认包含在 `koog-agents` 元依赖项中。
您必须显式将所需的 A2A 模块添加到项目中。

| 模块                                      | 用途                                                                                                  |
|-------------------------------------------|------------------------------------------------------------------------------------------------------|
| `a2a-core`                                | 协议模型、错误和传输接口。由客户端和服务器模块包含。                                                    |
| `a2a-client`                              | A2A 客户端与智能体卡片解析器。                                                                        |
| `a2a-server`                              | A2A 服务器、`AgentExecutor` 接口以及内存存储。                                                       |
| `a2a-transport-core-jsonrpc`              | 通用 JSON-RPC 客户端与服务器传输逻辑，独立于 HTTP 框架。可用于在其他框架（例如使用 Spring 代替 Ktor）上实现您自己的传输。由 HTTP JSON-RPC 传输模块包含。 |
| `a2a-transport-client-jsonrpc-http`       | HTTP JSON-RPC 客户端传输（Ktor 客户端）。                                                             |
| `a2a-transport-server-jsonrpc-http`       | HTTP JSON-RPC 服务器传输与 Ktor 路由（Ktor 服务器）。                                                 |
| `agents-features-a2a-server`              | Koog 智能体特性，使智能体能够访问其正在处理的 A2A 请求。                                              |
| `agents-features-a2a-client`              | Koog 智能体特性，使智能体能够访问远程智能体的 A2A 客户端。                                              |
| `agents-features-a2a-core`                | A2A 消息与 Koog 消息之间的转换器。由上述两个特性模块包含。                                            |

要构建最简服务器和客户端，请参阅[快速入门指南](getting-started.md)。

有关各用例的依赖项代码块，请参阅 [A2A 服务器](server/index.md#dependencies)、[A2A 客户端](client/index.md#dependencies) 以及 [A2A Koog 集成](a2a-koog-integration.md#dependencies) 页面。

## 协议版本 {id="protocol-versions"}

Koog 支持 A2A 协议的两个版本。它们使用不同的构建工件和软件包，因此可以在您的依赖项和导入中区分开来。

| 版本 | 状态     | 构建工件                                           | 软件包                                       | 文档                                               |
|---------|------------|----------------------------------------------------|----------------------------------------------|----------------------------------------------------|
| 1.0     | 当前版本   | `a2a-*`, `agents-features-a2a-*`                   | `ai.koog.a2a`, `ai.koog.agents.a2a`          | [快速入门指南](getting-started.md)、[A2A 服务器](server/index.md)、[A2A 客户端](client/index.md)、[A2A Koog 集成](a2a-koog-integration.md) |
| 0.3     | 已弃用     | `a2a-v0_3-*`, `agents-features-a2a-v0_3-*`         | `ai.koog.a2a.v0_3`, `ai.koog.agents.a2a.v0_3` | [A2A 0.3 SDK](v0_3/index.md)、[从 0.3 迁移](migration-from-v0_3.md) |

这两个版本在网络通信上互不兼容：1.0 服务器对 0.3 请求会响应“版本不受支持 (version not supported)”错误（`-32009`），而 1.0 客户端无法调用 0.3 服务器。
要将应用程序从 0.3 迁移到 1.0，或暂时继续使用 0.3，请参阅[从 0.3 迁移](migration-from-v0_3.md)。

## 示例 {id="examples"}

有关更多示例，请参阅[示例代码](https://github.com/JetBrains/koog/tree/develop/examples/simple-examples/src/main/kotlin/ai/koog/agents/example/a2a)。