# バージョニング

Koogは、`X.Y.Z`（例: `1.5.0`）形式の[セマンティック バージョニング](https://semver.org/)（Semantic Versioning）に従います。

本フレームワークはAPIの安定性を重視しており、一度公開されたAPIは、メジャーバージョンの引き上げなしに破壊的変更が加えられることはありません。

## バージョンの構成要素 {id="version-components"}

| コンポーネント | 名称 | 形式 | 意味 |
|-----------|---------|--------|---------|
| `X`       | メジャー | `X.y.z` | 既存APIに対する破壊的変更 |
| `Y`       | マイナー | `x.Y.z` | 新しいAPIの追加および非推奨化。既存のすべてのAPIは引き続き動作 |
| `Z`       | バグ修正 | `x.y.Z` | バグ修正のみ。APIの変更なし |

### メジャー（`X`） {id="major-x"}

- 既存のAPIに対する破壊的変更を導入する場合があります。
- 古いAPIが削除される場合があります。
- 移行ガイドが提供されます。
- リリース頻度は最大で年1回です。

### マイナー（`Y`） {id="minor-y"}

- 新しいAPIを追加する場合があります。
- 既存のAPIを非推奨にする場合があります（代替手段が提供されます）。ただし、非推奨となったAPIも引き続き動作します。
- 破壊的変更はありません — 前のマイナーバージョンでコンパイルできていたコードはすべて、引き続きコンパイルおよび動作します。
- リリース頻度は最大で月1回です。

### バグ修正（`Z`） {id="bugfix-z"}

- バグ修正のみを含みます。
- APIの追加、削除、非推奨化はありません。
- リリース頻度は最大で週1回です。

## 非推奨ポリシー {id="deprecation-policy"}

マイナーリリース（`Y`）で非推奨となったAPIは、少なくとも次のメジャーリリース（`X`）まで利用可能な状態が維持されます。
非推奨警告には、推奨される代替手段が記載されます。

## 安定版モジュールとベータ版モジュール {id="stable-and-beta-modules"}

一部のモジュールは実験的（experimental）とみなされ、標準の `X.Y.Z` ではなく `-beta` バージョンサフィックス（例: `1.5.0-beta`）を付けて公開されます。モジュールがベータ版とされる理由には、以下のいずれかがあります。

- **外部連携（External integrations）** — 基盤となるLLMプロバイダーのAPIや外部フレームワーク（例: Spring AI）自体が不安定であるか、頻繁な変更や想定される変更の対象となっている場合。
- **実験的機能（Experimental functionality）** — 機能領域がまだ模索段階にあり、APIの形状が進化する可能性がある場合（例: GOAPプランニング戦略）。
- **実験的プロトコル（Experimental protocols）** — モジュールが実装しているプロトコル自体がまだ安定していない場合（例: A2A、Kotlin MCP）。

ベータ版モジュールの安定性を維持するよう最大限の努力が払われていますが、マイナーリリース間で一部のAPI変更が発生する可能性があります。ベータ版での変更が安定版モジュールに影響を与えることはありません。

バージョン `X.Y.Z` の安定版モジュールは、バージョン `X.Y.Z-beta` のベータ版モジュールと常に互換性があります（その逆も同様です）。すべてのモジュールを同期して更新できます。

### アンブレラモジュール {id="umbrella-modules"}

| モジュール | バージョン | 内容 |
|--------|--------------|----------|
| `koog-agents` | `1.5.0` | すべての安定版モジュール（推移的依存関係を含む） — 推奨される導入ポイント |
| `koog-agents-additions` | `1.5.0-beta` | ほとんどのベータ/実験的モジュール（独立した外部連携モジュールを除く） |

### モジュールバージョン一覧 {id="module-versions"}

=== "安定版モジュール (`1.5.0`)"
    
    | モジュール | バージョン |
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

=== "ベータ版モジュール (`1.5.0-beta`)"
    
    | モジュール | バージョン |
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