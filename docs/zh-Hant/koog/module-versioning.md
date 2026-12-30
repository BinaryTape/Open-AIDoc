# 版本控制

Koog 遵循[語意化版本](https://semver.org/)（Semantic Versioning），格式為 `X.Y.Z`（例如 `1.5.0`）。

本架構具備 API 穩定性：一旦公開 API 發佈後，除非提升主要版本，否則不會產生破壞性變更。

## 版本組成 {id="version-components"}

| 組成 | 名稱 | 格式 | 含義 |
|-----------|---------|--------|---------|
| `X`       | Major（主要） | `X.y.z` | 對現有 API 的破壞性變更 |
| `Y`       | Minor（次要） | `x.Y.z` | 新增 API 與棄用標記；所有現有 API 仍可繼續運作 |
| `Z`       | Bugfix（錯誤修正） | `x.y.Z` | 僅包含錯誤修正；不變更 API |

### 主要版本 (`X`) {id="major-x"}

- 可能會對現有 API 引入破壞性變更。
- 舊有 API 可能會被移除。
- 將提供遷移指南。
- 最多每年發佈一次。

### 次要版本 (`Y`) {id="minor-y"}

- 可能會新增 API。
- 可能會棄用現有 API（並提供替代方案），但已棄用的 API 仍可正常運作。
- 無破壞性變更 — 針對上一版次要版本編譯的所有程式碼，仍可繼續編譯與運作。
- 最多每月發佈一次。

### 錯誤修正版本 (`Z`) {id="bugfix-z"}

- 僅包含錯誤修正。
- 不進行 API 的新增、移除或棄用。
- 最多每週發佈一次。

## 棄用政策 {id="deprecation-policy"}

在次要版本 (`Y`) 中棄用的 API 至少會保留至下一個主要版本 (`X`)。
棄用警告中會指出建議的替代方案。

## 穩定模組與 Beta 模組 {id="stable-and-beta-modules"}

部分模組被視為實驗性質，並使用 `-beta` 版本後綴發佈（例如 `1.5.0-beta`），而非標準的 `X.Y.Z`。模組處於 Beta 狀態的原因可能包括：

- **外部整合** — 底層的 LLM 提供者 API 或外部架構（例如 Spring AI）本身可能不穩定，或者可能經常或預期發生變更。
- **實驗性功能** — 該功能領域仍在探索中，API 設計可能會持續演進（例如 GOAP 規劃策略）。
- **實驗性通訊協定** — 該模組實作了本身尚未穩定的通訊協定（例如 A2A、Kotlin MCP）。

儘管我們盡全力保持 Beta 模組的穩定性，但在次要版本之間仍可能發生某些 API 變更。Beta 變更不會影響任何穩定模組。

版本為 `X.Y.Z` 的穩定模組始終與版本為 `X.Y.Z-beta` 的 Beta 模組相容（反之亦然）。所有模組皆可同步更新。

### 聚合模組 {id="umbrella-modules"}

| 模組 | 版本 | 內容 |
|--------|--------------|----------|
| `koog-agents` | `1.5.0` | 所有穩定模組（遞移）— 建議的起始點 |
| `koog-agents-additions` | `1.5.0-beta` | 大多數 Beta／實驗性模組（獨立的外部整合除外） |

### 模組版本 {id="module-versions"}

=== "穩定模組 (`1.5.0`)"
    
    | 模組 | 版本 |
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

=== "Beta 模組 (`1.5.0-beta`)"
    
    | 模組 | 版本 |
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