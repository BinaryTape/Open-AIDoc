---
status: deprecated
---

# A2A 0.3 SDK

--8<-- "a2a-snippets.md:v0_3-deprecated"

--8<-- "versioning-snippets.md:beta"

Koog 包含 A2A（Agent-to-Agent）协议 0.3 版本的冻结实现，作为独立的 `a2a-v0_3-*` 和 `agents-features-a2a-v0_3-*` 模块发布。
保留该版本是为了让现有应用程序在迁移到当前 A2A SDK 的过程中仍能继续运行。
0.3 SDK 已被弃用，不再接收任何新功能。

要迁移到当前 SDK，请参阅[从 0.3 迁移](../migration-from-v0_3.md)。
有关协议本身的信息，请参阅 [A2A 概览](../index.md)。

## 0.3 SDK 有何不同 {id="what-is-different-in-the-03-sdk"}

- 软件包为 `ai.koog.a2a.v0_3.*` 和 `ai.koog.agents.a2a.v0_3.*`。
- 构件为 `a2a-v0_3-*` 和 `agents-features-a2a-v0_3-*`。
- Koog 消息元数据键为 `a2a_0_3_metadata`。
- 本节中的文档页面介绍了 0.3 版本的 API。其中的代码段会随文档构建一起编译，并已抑制弃用警告。

## 文档 {id="documentation"}

- [A2A 服务器](a2a-server.md)：通过 A2A 协议公开智能体。
- [A2A 客户端](a2a-client.md)：与符合 A2A 规范的智能体通信。
- [A2A 与 Koog 集成](a2a-koog-integration.md)：将 Koog 智能体作为 A2A 服务器公开，并将 Koog 智能体连接到其他 A2A 智能体。

有关可运行的示例，请参阅 [0.3 示例](https://github.com/JetBrains/koog/tree/develop/examples/simple-examples/src/main/kotlin/ai/koog/agents/example/a2a/v0_3)。
它们的 Gradle 运行任务带有 `V0_3` 后缀，例如 `runExampleSimpleJokeAgentServerV0_3`。