# 社区维护的集成

本页面上的集成均在 Spring AI 仓库之外维护。
其自身文档是安装与配置的权威依据。

| 集成 | 提供功能 | 文档 |
| --- | --- | --- |
| Quixotic AI Jinfer | 在 JVM 内部运行的 Chat、embedding、文本转语音、转录和决策模型 | [Quixotic AI Jinfer](../models/jinfer/index.md) |
| jitLLM | 通过 TornadoVM 在 JVM 内部的 CPU 或 GPU（CUDA、OpenCL、Metal）上运行 GGUF 模型的 Chat 模型 | [jitLLM](../models/jitllm/index.md) |
| Oracle Cloud Infrastructure Generative AI | Chat 和 embedding 模型 | [Spring Cloud Oracle](https://github.com/oracle/spring-cloud-oracle/tree/main/spring-ai-oracle) |
| Azure Cosmos DB | 向量存储 | [Azure Cosmos DB for Spring AI](https://azurecosmosdb.github.io/spring-ai/docs/index.html) |
| Spring AI Agent Utils | Agent 工具、Agent Skills、长期记忆、子 Agent 以及沙箱化执行 | [Spring AI Agent Utils](../../agents/agent-utils.md) |
| MCP Security | 适用于 MCP 服务器和客户端的 OAuth 2.0 与 API 密钥安全性 | [MCP Security](../../mcp/security.md) |
| <a id="a2a"></a>Spring AI A2A | 将基于 `ChatClient` 构建的 Spring AI agent 公开为 [Agent2Agent (A2A) 协议](https://a2a-protocol.org/)的服务器 | [spring-ai-a2a](https://github.com/spring-ai-community/spring-ai-a2a) |
| <a id="acp"></a>ACP Spring Boot Autoconfiguration | 为 [Agent Client Protocol (ACP)](https://agentclientprotocol.com) Java SDK 自动配置客户端、agent 和传输通道 | [acp-autoconfig](https://github.com/spring-ai-community/acp-autoconfig) |
| <a id="acp-harness-client"></a>Spring AI ACP Harness Client | 为支持 ACP 的编码 agent（例如 Goose、Codex 和 OpenCode）提供统一的编程模型和配置 | [spring-ai-acp-harness-client](https://spring-ai-community.github.io/spring-ai-acp-harness-client/) |
| <a id="decision-extensions"></a>Spring AI Decision Extensions | 基于 [`DecisionModel`](../../models/decision.md) API 构建的模型裁判 (Model-as-a-judge)、自我优化 (self-refine) 与护栏 (guardrail) advisor，以及各种模式 | [Building on Decision Models](../../models/decision.md#decision-extensions) |
| <a id="session-extensions"></a>Spring AI Session Extensions | [会话记忆](../../memory/session/index.md)插件：为每个会话提供轮次状态 (turn status)，以及保存在会话日志中并可在任何实例上恢复的工具调用确认 | [spring-ai-session-extensions](https://spring-ai-community.github.io/spring-ai-session-extensions/latest-snapshot/) |
| <a id="agentcore"></a>Spring AI AgentCore | 适用于 Spring AI 的 Amazon Bedrock AgentCore：运行时端点、身份、记忆、浏览器、代码解释器等 | [spring-ai-agentcore](https://github.com/spring-ai-community/spring-ai-agentcore) |

本部分之外有关社区维护项目的页面在导航中均标记为“(Community)”。
每个项目的主页均以“Community-maintained”（社区维护）提示开头，并链接到该项目自身的文档和问题跟踪器。

## 支持与安全性 {#community-support}

社区项目通过核心项目之外的集成和功能对 Spring AI 进行了扩展，其中许多都非常值得使用。
它们由各自的作者维护，而非 Spring AI 团队，并适用不同的条款：

- **支持。** 它们不受 Spring AI [支持策略](https://spring.io/support-policy)或商业支持的涵盖，且 Spring AI BOM 不管理其版本。
- **安全性。** 它们不属于 [Spring 安全策略](https://spring.io/security-policy)的范围：每个项目自行按照各自的时间表处理漏洞报告、修复与披露。
- **版本。** 每个项目都遵循其自有的发布计划和版本管理；0.x 版本在不同发布版本之间可能会更改其 API。
- **兼容性。** 每个发布版本针对特定的 Spring AI 版本：在升级其中任何一方之前，请查阅相应项目的文档。

在生产环境中使用社区项目之前，请像对待任何其他第三方依赖项一样对其进行评估：其发布历史、问题跟踪器的活跃程度，以及其处理安全报告的方式。