# バージョニング

Koogは、`X.Y.Z`形式（例: `1.4.0`）の[セマンティック バージョニング](https://semver.org/)に準拠しています。

当フレームワークはAPIの安定性を重視しています。公開APIが一度リリースされると、メジャーバージョンの更新なしに破壊的変更が行われることはありません。

## バージョンの構成要素 {id="version-components"}

| コンポーネント | 名前 | フォーマット | 意味 |
|-----------|---------|--------|---------|
| `X`       | メジャー | `X.y.z` | 既存APIに対する破壊的変更 |
| `Y`       | マイナー | `x.Y.z` | 新しいAPIの追加および非推奨化。既存のAPIはすべて引き続き動作 |
| `Z`       | バグフィックス | `x.y.Z` | バグ修正のみ。APIの変更なし |

### メジャー (`X`) {id="major-x"}

- 既存APIに対する破壊的変更が含まれる可能性があります。
- 古いAPIが削除される可能性があります。
- 移行ガイドが提供されます。
- リリース頻度は最大で年に1回です。

### マイナー (`Y`) {id="minor-y"}

- 新しいAPIが追加される可能性があります。
- 既存APIが非推奨になる可能性がありますが（代替手段が提供されます）、非推奨となったAPIも引き続き機能します。
- 破壊的変更はありません — 前のマイナーバージョンに対してコンパイルできていたコードは、すべて引き続きコンパイルされ動作します。
- リリース頻度は最大で月に1回です。

### バグフィックス (`Z`) {id="bugfix-z"}

- バグ修正のみが含まれます。
- APIの追加、削除、非推奨化はありません。
- リリース頻度は最大で週に1回です。

## 非推奨（Deprecation）ポリシー {id="deprecation-policy"}

マイナーリリース（`Y`）で非推奨となったAPIは、少なくとも次のメジャーリリース（`X`）までは引き続き利用可能です。
非推奨の警告では、推奨される代替手段が示されます。

## 安定版およびベータ版モジュール {id="stable-and-beta-modules"}

一部のモジュールは実験的（experimental）とみなされ、標準の `X.Y.Z` ではなく `-beta` バージョンサフィックス（例: `1.4.0-beta`）を付与して公開されます。モジュールがベータ版となる理由は、主に以下のいずれかです。

- **外部連携（External integrations）** — 基盤となるLLMプロバイダーのAPIや外部フレームワーク（例: Spring AI）自体が不安定であるか、頻繁または今後予想される変更の対象である場合。
- **実験的機能（Experimental functionality）** — 機能領域がまだ検討段階にあり、APIの設計が変わる可能性がある場合（例: GOAPプランニング戦略）。
- **実験的プロトコル（Experimental protocols）** — プロトコル自体がまだ安定していないものをモジュールが実装している場合（例: A2A、Kotlin MCP）。

ベータモジュールの安定性を維持するために最大限の努力が払われていますが、マイナーリリース間で一部のAPI変更が発生する可能性があります。ベータ版での変更が安定版モジュールに影響を与えることはありません。

バージョン `X.Y.Z` の安定版モジュールは、バージョン `X.Y.Z-beta` のベータモジュールと常に互換性があります（その逆も同様です）。すべてのモジュールは同期してアップデートできます。

### アンブレラモジュール {id="umbrella-modules"}

| モジュール | バージョン | 内容 |
|--------|--------------|----------|
| `koog-agents` | `1.4.0` | すべての安定版モジュール（推移的依存関係） — 推奨のエントリーポイント |
| `koog-agents-additions` | `1.4.0-beta` | ほとんどのベータ/実験的モジュール（独立した外部連携を除く） |

### モジュールバージョン {id="module-versions"}

=== "安定版モジュール (`1.4.0`)"
    
    | モジュール | バージョン |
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

=== "ベータ版モジュール (`1.4.0-beta`)"
    
    | モジュール | バージョン |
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