# 版本控制

Koog 遵循[语义化版本控制 (Semantic Versioning)](https://semver.org/)，采用 `X.Y.Z` 格式（例如 `1.4.0`）。

该框架具有 API 稳定性：公开 API 一旦发布，除非提升主要版本，否则绝不会引入破坏性变更。

## 版本组成部分 {id="version-components"}

| 组件 | 名称 | 格式 | 含义 |
|-----------|---------|--------|---------|
| `X`       | Major   | `X.y.z` | 对现有 API 的破坏性变更 |
| `Y`       | Minor   | `x.Y.z` | 新增 API 与弃用；所有现有 API 继续正常工作 |
| `Z`       | Bugfix  | `x.y.Z` | 仅包含错误修复；无 API 变更 |

### 主要版本 (`X`) {id="major-x"}

- 可能会对现有 API 引入破坏性变更。
- 旧 API 可能会被移除。
- 将提供迁移指南。
- 最多每年发布一次。

### 次要版本 (`Y`) {id="minor-y"}

- 可能会添加新 API。
- 可能会弃用现有 API（同时提供替代方案），但已弃用的 API 仍可正常使用。
- 无破坏性变更——所有针对先前次要版本编译的代码均可继续编译和运行。
- 最多每月发布一次。

### 错误修复版本 (`Z`) {id="bugfix-z"}

- 仅包含错误修复。
- 不会新增、移除或弃用任何 API。
- 最多每周发布一次。

## 弃用策略 {id="deprecation-policy"}

在次要版本 (`Y`) 中弃用的 API 将至少保留至下一个主要版本 (`X`)。
弃用警告中将标明建议的替代方案。

## 稳定模块与 Beta 模块 {id="stable-and-beta-modules"}

部分模块被视为实验性模块，并使用 `-beta` 版本后缀（例如 `1.4.0-beta`）发布，而非标准的 `X.Y.Z`。模块处于 Beta 状态可能有以下几个原因之一：

- **外部集成**——底层的 LLM 提供商 API 或外部框架（例如 Spring AI）本身可能不稳定，或者可能会发生频繁或预期的变更。
- **实验性功能**——该功能领域仍在探索中，API 形态可能会发生演进（例如 GOAP 规划策略）。
- **实验性协议**——该模块实现的协议本身尚未稳定（例如 A2A、Kotlin MCP）。

尽管已尽全力保持 Beta 模块的稳定性，但在各个次要版本之间仍可能发生某些 API 变更。Beta 模块的变更不会影响任何稳定模块。

版本为 `X.Y.Z` 的稳定模块始终与版本为 `X.Y.Z-beta` 的 Beta 模块兼容（反之亦然）。所有模块均可同步更新。

### 聚合模块 {id="umbrella-modules"}

| 模块 | 版本 | 内容 |
|--------|--------------|----------|
| `koog-agents` | `1.4.0`      | 所有稳定模块（传递依赖）——推荐的入门起点 |
| `koog-agents-additions` | `1.4.0-beta` | 大多数 Beta/实验性模块（独立外部集成除外） |

### 模块版本 {id="module-versions"}

=== "稳定模块 (`1.4.0`)"
    
    | Module | Version |
    |--------|---------|
    | `agents` | `1.4.0` |
    | `agents-core` | `1.4.0` |
    | `agents-features` | `1.4.0` |
    | `agents-features-chat-history-jdbc` | `1.4.0` |
    | `agents-features-chat-memory-sql` | `1.4.0` |
    | `agents-features-event-handler` | `1.4.0` |
    | `agents-features-memory` | `1.4.0` |
    | `agents-features-opentelemetry` | `1.4.0` |
    | `agents-features-persistence-jdbc` | `1.4.0` |
    | `agents-features-snapshot` | `1.4.0` |
    | `agents-features-sql` | `1.4.0` |
    | `agents-features-tokenizer` | `1.4.0` |
    | `agents-features-trace` | `1.4.0` |
    | `agents-mcp-metadata` | `1.4.0` |
    | `agents-test` | `1.4.0` |
    | `agents-tools` | `1.4.0` |
    | `agents-utils` | `1.4.0` |
    | `embeddings` | `1.4.0` |
    | `embeddings-base` | `1.4.0` |
    | `embeddings-llm` | `1.4.0` |
    | `http-client` | `1.4.0` |
    | `http-client-core` | `1.4.0` |
    | `http-client-java` | `1.4.0` |
    | `http-client-ktor` | `1.4.0` |
    | `http-client-okhttp` | `1.4.0` |
    | `http-client-test` | `1.4.0` |
    | `koog-agents` | `1.4.0` |
    | `koog-spring-ai` | `1.4.0` |
    | `prompt` | `1.4.0` |
    | `prompt-cache` | `1.4.0` |
    | `prompt-cache-files` | `1.4.0` |
    | `prompt-cache-model` | `1.4.0` |
    | `prompt-executor` | `1.4.0` |
    | `prompt-executor-anthropic-client` | `1.4.0` |
    | `prompt-executor-bedrock-client` | `1.4.0` |
    | `prompt-executor-cached` | `1.4.0` |
    | `prompt-executor-clients` | `1.4.0` |
    | `prompt-executor-model` | `1.4.0` |
    | `prompt-executor-ollama-client` | `1.4.0` |
    | `prompt-executor-openai-client` | `1.4.0` |
    | `prompt-executor-openai-client-base` | `1.4.0` |
    | `prompt-executor-openrouter-client` | `1.4.0` |
    | `prompt-llm` | `1.4.0` |
    | `prompt-markdown` | `1.4.0` |
    | `prompt-model` | `1.4.0` |
    | `prompt-processor` | `1.4.0` |
    | `prompt-structure` | `1.4.0` |
    | `prompt-tokenizer` | `1.4.0` |
    | `prompt-xml` | `1.4.0` |
    | `rag-base` | `1.4.0` |
    | `serialization` | `1.4.0` |
    | `serialization-core` | `1.4.0` |
    | `serialization-jackson` | `1.4.0` |
    | `serialization-test` | `1.4.0` |
    | `test-tck` | `1.4.0` |
    | `test-utils` | `1.4.0` |
    | `utils` | `1.4.0` |

=== "Beta 模块 (`1.4.0-beta`)"
    
    | Module | Version |
    |--------|---------|
    | `a2a-client` | `1.4.0-beta` |
    | `a2a-core` | `1.4.0-beta` |
    | `a2a-server` | `1.4.0-beta` |
    | `a2a-test` | `1.4.0-beta` |
    | `a2a-test-server-tck` | `1.4.0-beta` |
    | `a2a-transport-client-jsonrpc-http` | `1.4.0-beta` |
    | `a2a-transport-core-jsonrpc` | `1.4.0-beta` |
    | `a2a-transport-server-jsonrpc-http` | `1.4.0-beta` |
    | `agents-ext` | `1.4.0-beta` |
    | `agents-features-a2a-client` | `1.4.0-beta` |
    | `agents-features-a2a-core` | `1.4.0-beta` |
    | `agents-features-a2a-server` | `1.4.0-beta` |
    | `agents-features-acp` | `1.4.0-beta` |
    | `agents-features-chat-history-aws` | `1.4.0-beta` |
    | `agents-features-longterm-memory` | `1.4.0-beta` |
    | `agents-features-longterm-memory-aws` | `1.4.0-beta` |
    | `agents-mcp` | `1.4.0-beta` |
    | `agents-mcp-server` | `1.4.0-beta` |
    | `agents-planner` | `1.4.0-beta` |
    | `koog-agents-additions` | `1.4.0-beta` |
    | `koog-ktor` | `1.4.0-beta` |
    | `koog-spring-ai-common` | `1.4.0-beta` |
    | `koog-spring-ai-starter-chat-memory` | `1.4.0-beta` |
    | `koog-spring-ai-starter-model-chat` | `1.4.0-beta` |
    | `koog-spring-ai-starter-model-embedding` | `1.4.0-beta` |
    | `koog-spring-ai-starter-vector-store` | `1.4.0-beta` |
    | `koog-spring-boot-starter` | `1.4.0-beta` |
    | `prompt-cache-redis` | `1.4.0-beta` |
    | `prompt-executor-dashscope-client` | `1.4.0-beta` |
    | `prompt-executor-deepseek-client` | `1.4.0-beta` |
    | `prompt-executor-google-client` | `1.4.0-beta` |
    | `prompt-executor-litert-client` | `1.4.0-beta` |
    | `prompt-executor-llms-all` | `1.4.0-beta` |
    | `prompt-executor-mistralai-client` | `1.4.0-beta` |
    | `rag-vector` | `1.4.0-beta` |