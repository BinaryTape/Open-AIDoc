# 版本控制

Koog 遵循 [語意化版本 (Semantic Versioning)](https://semver.org/)，格式為 `X.Y.Z`（例如 `1.4.0`）。

此架構具備穩定的 API：公開 API 一旦發布，除非主要版本升級，否則不會產生破壞性變更。

## 版本組成 {id="version-components"}

| 組成部分 | 名稱 | 格式 | 意義 |
|---|---|---|---|
| `X` | 主要版本 | `X.y.z` | 對現有 API 的破壞性變更 |
| `Y` | 次要版本 | `x.Y.z` | 新增 API 與棄用；所有現有 API 仍可繼續運作 |
| `Z` | 錯誤修正 | `x.y.Z` | 僅修復錯誤；無 API 變更 |

### 主要版本 (`X`) {id="major-x"}

- 可能會對現有 API 引入破壞性變更。
- 舊有 API 可能會被移除。
- 將會提供遷移指南。
- 至多每年發布一次。

### 次要版本 (`Y`) {id="minor-y"}

- 可新增 API。
- 可能會棄用現有 API（並提供替代方案），但被棄用的 API 仍可正常運作。
- 無破壞性變更 —— 所有相容於前一次要版本的編譯程式碼仍可繼續編譯與運作。
- 至多每月發布一次。

### 錯誤修正 (`Z`) {id="bugfix-z"}

- 僅包含錯誤修復。
- 不包含任何 API 的新增、移除或棄用。
- 至多每週發布一次。

## 棄用政策 {id="deprecation-policy"}

在次要版本 (`Y`) 中棄用的 API 至少會保留至下一個主要版本 (`X`)。
棄用警告將會指出建議的替代方案。

## 穩定與 Beta 模組 {id="stable-and-beta-modules"}

部分模組被視為實驗性模組，發布時會帶有 `-beta` 版本後綴（例如 `1.4.0-beta`），而非標準的 `X.Y.Z`。模組處於 Beta 階段可能有以下幾種原因：

- **外部整合** —— 底層的 LLM 提供者 API 或外部架構（例如 Spring AI）本身可能不穩定，或是預期會頻繁變更。
- **實驗性功能** —— 該功能領域仍在探索階段，且 API 形貌可能還會演進（例如 GOAP 規劃策略）。
- **實驗性通訊協定** —— 該模組實作了本身尚未穩定的通訊協定（例如 A2A、Kotlin MCP）。

儘管已盡一切努力保持 Beta 模組的穩定性，但在次要版本之間仍可能會出現某些 API 變更。Beta 的變更不會影響任何穩定模組。

版本為 `X.Y.Z` 的穩定模組始終與版本為 `X.Y.Z-beta` 的 Beta 模組相容（反之亦然）。所有模組皆可同步更新。

### 總括模組 (Umbrella Modules) {id="umbrella-modules"}

| 模組 | 版本 | 內容 |
|---|---|---|
| `koog-agents` | `1.4.0` | 所有穩定模組（傳遞性）—— 建議的入門起點 |
| `koog-agents-additions` | `1.4.0-beta` | 大多數 Beta／實驗性模組（獨立的外部整合除外） |

### 模組版本 {id="module-versions"}

=== "穩定模組 (`1.4.0`)"
    
    | 模組 | 版本 |
    |---|---|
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

=== "Beta 模組 (`1.4.0-beta`)"
    
    | 模組 | 版本 |
    |---|---|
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