# 버전 관리

Koog는 `X.Y.Z` 형식(예: `1.5.0`)의 [시맨틱 버저닝(Semantic Versioning)](https://semver.org/)을 따릅니다.

이 프레임워크는 API 안정성을 보장합니다. 퍼블릭 API가 한 번 릴리스되면 메이저 버전 업데이트 없이는 호환성이 깨지지 않습니다.

## 버전 구성 요소 {id="version-components"}

| 구성 요소 | 이름 | 형식 | 의미 |
|-----------|---------|--------|---------|
| `X`       | 메이저(Major) | `X.y.z` | 기존 API에 대한 호환성을 깨뜨리는 변경(Breaking changes) |
| `Y`       | 마이너(Minor) | `x.Y.z` | 새로운 API 추가 및 지원 중단(deprecations), 기존의 모든 API는 계속 동작함 |
| `Z`       | 버그픽스(Bugfix) | `x.y.Z` | 버그 수정만 포함, API 변경 없음 |

### 메이저 (`X`) {id="major-x"}

- 기존 API에 호환성을 깨뜨리는 변경이 도입될 수 있습니다.
- 이전 API가 제거될 수 있습니다.
- 마이그레이션 가이드가 제공됩니다.
- 최대 1년에 한 번 릴리스됩니다.

### 마이너 (`Y`) {id="minor-y"}

- 새로운 API가 추가될 수 있습니다.
- 기존 API의 지원이 중단될 수 있지만(대체 수단 제공), 지원 중단된 API도 계속 동작합니다.
- 호환성을 깨뜨리는 변경 없음 — 이전 마이너 버전을 대상으로 컴파일된 모든 코드는 계속 컴파일되고 동작합니다.
- 최대 한 달에 한 번 릴리스됩니다.

### 버그픽스 (`Z`) {id="bugfix-z"}

- 버그 수정만 포함됩니다.
- API 추가, 제거 또는 지원 중단이 없습니다.
- 최대 일주일에 한 번 릴리스됩니다.

## 지원 중단 정책 {id="deprecation-policy"}

마이너 릴리스(`Y`)에서 지원 중단된(deprecated) API는 최소한 다음 메이저 릴리스(`X`)까지 계속 사용할 수 있습니다.
지원 중단 경고에 권장 대체 API가 안내됩니다.

## 안정 및 베타 모듈 {id="stable-and-beta-modules"}

일부 모듈은 실험적인 것으로 간주되어 표준 `X.Y.Z` 대신 `-beta` 버전 접미사(예: `1.5.0-beta`)가 붙어 배포됩니다. 모듈이 베타 상태인 데에는 다음과 같은 이유가 있을 수 있습니다.

- **외부 연동(External integrations)** — 기반이 되는 LLM 제공자 API 또는 외부 프레임워크(예: Spring AI) 자체가 불안정하거나 빈번한 변경이 예상되는 경우.
- **실험적 기능(Experimental functionality)** — 해당 기능 영역을 아직 탐색 중이며 API 형태가 변경될 수 있는 경우(예: GOAP 계획 전략).
- **실험적 프로토콜(Experimental protocols)** — 모듈이 아직 자체적으로 안정화되지 않은 프로토콜을 구현하는 경우(예: A2A, Kotlin MCP).

베타 모듈을 안정적으로 유지하기 위해 최선을 다하고 있지만, 마이너 릴리스 간에 일부 API 변경이 발생할 수 있습니다. 베타 모듈의 변경 사항은 안정(stable) 모듈에 영향을 미치지 않습니다.

`X.Y.Z` 버전의 안정 모듈은 항상 `X.Y.Z-beta` 버전의 베타 모듈과 호환됩니다(역의 경우도 마찬가지입니다). 모든 모듈은 동기화하여 함께 업데이트할 수 있습니다.

### 엄브렐러 모듈 {id="umbrella-modules"}

| 모듈 | 버전 | 내용 |
|--------|--------------|----------|
| `koog-agents` | `1.5.0`      | 모든 안정 모듈(전이적 의존성) — 권장 시작 지점 |
| `koog-agents-additions` | `1.5.0-beta` | 대부분의 베타/실험적 모듈 (독립형 외부 연동 제외) |

### 모듈 버전 {id="module-versions"}

=== "안정 모듈 (`1.5.0`)"
    
    | 모듈 | 버전 |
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

=== "베타 모듈 (`1.5.0-beta`)"
    
    | 모듈 | 버전 |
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