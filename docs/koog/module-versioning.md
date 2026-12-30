# 版本控制

Koog 遵循[语义化版本](https://semver.org/)（Semantic Versioning）规范，版本格式为 `X.Y.Z`（例如 `1.5.0`）。

本框架具有 API 稳定性：公共 API 一旦发布，除非升级主要版本，否则不会对其进行破坏性更改。

## 版本组成部分 {id="version-components"}

| 组成部分 | 名称 | 格式 | 含义 |
|-----------|---------|--------|---------|
| `X` | 主要版本 | `X.y.z` | 对现有 API 引入破坏性更改 |
| `Y` | 次要版本 | `x.Y.z` | 新增 API 及弃用；所有现有 API 继续可用 |
| `Z` | 错误修复 | `x.y.Z` | 仅包含错误修复；无 API 更改 |

### 主要版本 (`X`) {id="major-x"}

- 可能会对现有 API 引入破坏性更改。
- 旧 API 可能会被移除。
- 将提供迁移指南。
- 至多每年发布一次。

### 次要版本 (`Y`) {id="minor-y"}

- 可能会添加新 API。
- 可能会弃用现有 API（并提供替代方案），但已弃用的 API 仍可正常工作。
- 无破坏性更改——针对先前次要版本编译的所有代码都可以继续正常编译和运行。
- 至多每月发布一次。

### 错误修复 (`Z`) {id="bugfix-z"}

- 仅包含错误修复。
- 不添加、移除或弃用任何 API。
- 至多每周发布一次。

## 弃用政策 {id="deprecation-policy"}

在次要版本（`Y`）中被弃用的 API 至少在下一个主要版本（`X`）之前保持可用。
弃用警告将指明建议使用的替代方案。

## 稳定模块与 Beta 模块 {id="stable-and-beta-modules"}

部分模块被视为实验性模块，并使用带有 `-beta` 后缀的版本（例如 `1.5.0-beta`）而非标准的 `X.Y.Z` 进行发布。模块处于 Beta 状态可能出于以下几种原因之一：

- **外部集成**——底层的 LLM 提供商 API 或外部框架（例如 Spring AI）本身可能不稳定，或者可能经常/预期发生更改。
- **实验性功能**——该功能领域仍在探索中，API 形态可能会演进（例如 GOAP 规划策略）。
- **实验性协议**——该模块实现的协议本身尚未稳定（例如 A2A、Kotlin MCP）。

尽管我们会尽一切努力保持 Beta 模块的稳定性，但在不同次要版本之间仍可能会发生部分 API 更改。Beta 模块的更改不会影响任何稳定模块。

版本为 `X.Y.Z` 的稳定模块始终与版本为 `X.Y.Z-beta` 的 Beta 模块兼容（反之亦然）。所有模块均可同步更新。

### 聚合模块 (Umbrella Modules) {id="umbrella-modules"}

| 模块 | 版本 | 内容 |
|--------|--------------|----------|
| `koog-agents` | `1.5.0` | 所有稳定模块（传递引入）——推荐的入门起点 |
| `koog-agents-additions` | `1.5.0-beta` | 大多数 Beta/实验性模块（独立的外部集成除外） |

### 模块版本 {id="module-versions"}

=== "稳定模块 (`1.5.0`)"
    
    | 模块 | 版本 |
    |--------|---------|
    | `agents` | `1.5.0` |
    | `agents-core` | `1.5.0` |
    | `agents-features` | `1.5.0` |
    | `agents-features-chat-history-jdbc` | `1.5.0` |
    | `agents-features-chat-memory-sql` | `1.5.0` |
    | `agents-features-event-handler` | `1.5.0` |
    | `agents-features-memory` | `1.5.0` |
    | `agents-features-opentelemetry` | `1.5.0` |
    | `agents-features-persistence-jdbc` | `1.5.0` |
    | `agents-features-snapshot` | `1.5.0` |
    | `agents-features-sql` | `1.5.0` |
    | `agents-features-tokenizer` | `1.5.0` |
    | `agents-features-trace` | `1.5.0` |
    | `agents-mcp-metadata` | `1.5.0` |
    | `agents-test` | `1.5.0` |
    | `agents-tools` | `1.5.0` |
    | `agents-utils` | `1.5.0` |
    | `embeddings` | `1.5.0` |
    | `embeddings-base` | `1.5.0` |
    | `embeddings-llm` | `1.5.0` |
    | `http-client` | `1.5.0` |
    | `http-client-core` | `1.5.0` |
    | `http-client-java` | `1.5.0` |
    | `http-client-ktor` | `1.5.0` |
    | `http-client-okhttp` | `1.5.0` |
    | `http-client-spring-webclient` | `1.5.0` |
    | `http-client-test` | `1.5.0` |
    | `koog-agents` | `1.5.0` |
    | `koog-spring-ai` | `1.5.0` |
    | `prompt` | `1.5.0` |
    | `prompt-cache` | `1.5.0` |
    | `prompt-cache-files` | `1.5.0` |
    | `prompt-cache-model` | `1.5.0` |
    | `prompt-executor` | `1.5.0` |
    | `prompt-executor-anthropic-client` | `1.5.0` |
    | `prompt-executor-bedrock-client` | `1.5.0` |
    | `prompt-executor-cached` | `1.5.0` |
    | `prompt-executor-clients` | `1.5.0` |
    | `prompt-executor-model` | `1.5.0` |
    | `prompt-executor-ollama-client` | `1.5.0` |
    | `prompt-executor-openai-client` | `1.5.0` |
    | `prompt-executor-openai-client-base` | `1.5.0` |
    | `prompt-executor-openrouter-client` | `1.5.0` |
    | `prompt-llm` | `1.5.0` |
    | `prompt-markdown` | `1.5.0` |
    | `prompt-model` | `1.5.0` |
    | `prompt-processor` | `1.5.0` |
    | `prompt-structure` | `1.5.0` |
    | `prompt-tokenizer` | `1.5.0` |
    | `prompt-xml` | `1.5.0` |
    | `rag-base` | `1.5.0` |
    | `serialization` | `1.5.0` |
    | `serialization-core` | `1.5.0` |
    | `serialization-jackson` | `1.5.0` |
    | `serialization-test` | `1.5.0` |
    | `test-tck` | `1.5.0` |
    | `test-utils` | `1.5.0` |
    | `utils` | `1.5.0` |

=== "Beta 模块 (`1.5.0-beta`)"
    
    | 模块 | 版本 |
    |--------|---------|
    | `a2a-client` | `1.5.0-beta` |
    | `a2a-core` | `1.5.0-beta` |
    | `a2a-server` | `1.5.0-beta` |
    | `a2a-test` | `1.5.0-beta` |
    | `a2a-test-server-tck` | `1.5.0-beta` |
    | `a2a-transport-client-jsonrpc-http` | `1.5.0-beta` |
    | `a2a-transport-core-jsonrpc` | `1.5.0-beta` |
    | `a2a-transport-server-jsonrpc-http` | `1.5.0-beta` |
    | `a2a-v0_3-client` | `1.5.0-beta` |
    | `a2a-v0_3-core` | `1.5.0-beta` |
    | `a2a-v0_3-server` | `1.5.0-beta` |
    | `a2a-v0_3-test` | `1.5.0-beta` |
    | `a2a-v0_3-test-server-tck` | `1.5.0-beta` |
    | `a2a-v0_3-transport-client-jsonrpc-http` | `1.5.0-beta` |
    | `a2a-v0_3-transport-core-jsonrpc` | `1.5.0-beta` |
    | `a2a-v0_3-transport-server-jsonrpc-http` | `1.5.0-beta` |
    | `agents-cli` | `1.5.0-beta` |
    | `agents-ext` | `1.5.0-beta` |
    | `agents-features-a2a-client` | `1.5.0-beta` |
    | `agents-features-a2a-core` | `1.5.0-beta` |
    | `agents-features-a2a-server` | `1.5.0-beta` |
    | `agents-features-a2a-v0_3-client` | `1.5.0-beta` |
    | `agents-features-a2a-v0_3-core` | `1.5.0-beta` |
    | `agents-features-a2a-v0_3-server` | `1.5.0-beta` |
    | `agents-features-acp` | `1.5.0-beta` |
    | `agents-features-chat-history-aws` | `1.5.0-beta` |
    | `agents-features-longterm-memory` | `1.5.0-beta` |
    | `agents-features-longterm-memory-aws` | `1.5.0-beta` |
    | `agents-mcp` | `1.5.0-beta` |
    | `agents-mcp-server` | `1.5.0-beta` |
    | `agents-planner` | `1.5.0-beta` |
    | `koog-agents-additions` | `1.5.0-beta` |
    | `koog-bedrock-agentcore-runtime` | `1.5.0-beta` |
    | `koog-ktor` | `1.5.0-beta` |
    | `koog-spring-ai-common` | `1.5.0-beta` |
    | `koog-spring-ai-starter-chat-memory` | `1.5.0-beta` |
    | `koog-spring-ai-starter-model-chat` | `1.5.0-beta` |
    | `koog-spring-ai-starter-model-embedding` | `1.5.0-beta` |
    | `koog-spring-ai-starter-vector-store` | `1.5.0-beta` |
    | `koog-spring-ai-v2-common` | `1.5.0-beta` |
    | `koog-spring-ai-v2-starter-chat-memory` | `1.5.0-beta` |
    | `koog-spring-ai-v2-starter-model-chat` | `1.5.0-beta` |
    | `koog-spring-ai-v2-starter-model-embedding` | `1.5.0-beta` |
    | `koog-spring-ai-v2-starter-vector-store` | `1.5.0-beta` |
    | `koog-spring-boot-starter` | `1.5.0-beta` |
    | `prompt-cache-redis` | `1.5.0-beta` |
    | `prompt-executor-dashscope-client` | `1.5.0-beta` |
    | `prompt-executor-deepseek-client` | `1.5.0-beta` |
    | `prompt-executor-google-client` | `1.5.0-beta` |
    | `prompt-executor-litert-client` | `1.5.0-beta` |
    | `prompt-executor-llms-all` | `1.5.0-beta` |
    | `prompt-executor-mistralai-client` | `1.5.0-beta` |
    | `rag-vector` | `1.5.0-beta` |
    | `skills` | `1.5.0-beta` |