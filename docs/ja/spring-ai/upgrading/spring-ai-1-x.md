# 1.0 および 1.1 へのアップグレード

## 1.1.0-RC1 へのアップグレード {#upgrading-to-1-1-0-RC1}

### 破壊的変更 {#_breaking_changes}

#### Text-to-Speech (TTS) API の移行 {#_text_to_speech_tts_api_migration}

OpenAI Text-to-Speech 実装は、プロバイダー固有のクラスから共有インターフェースへと移行されました。
これにより、複数の TTS プロバイダー（OpenAI、ElevenLabs、および将来のプロバイダー）間で動作するポータブルなコードを記述できるようになります。

##### 削除されたクラス {#_removed_classes}

以下の非推奨クラスが `org.springframework.ai.openai.audio.speech` パッケージから削除されました。

- `SpeechModel` → `TextToSpeechModel`（`org.springframework.ai.audio.tts`）を使用
- `StreamingSpeechModel` → `StreamingTextToSpeechModel`（`org.springframework.ai.audio.tts`）を使用
- `SpeechPrompt` → `TextToSpeechPrompt`（`org.springframework.ai.audio.tts`）を使用
- `SpeechResponse` → `TextToSpeechResponse`（`org.springframework.ai.audio.tts`）を使用
- `SpeechMessage` → `TextToSpeechMessage`（`org.springframework.ai.audio.tts`）を使用
- `Speech`（`org.springframework.ai.openai.audio.speech` 内）→ `Speech`（`org.springframework.ai.audio.tts`）を使用

さらに、他の TTS プロバイダーとの一貫性を保つため、すべての OpenAI TTS コンポーネントにおいて `speed` パラメーターの型が `Float` から `Double` に変更されました。

##### 移行手順 {#_migration_steps}

1. ***インポートの更新***: `org.springframework.ai.openai.audio.speech.**` からのすべてのインポートを `org.springframework.ai.audio.tts.**` に置き換えます。
2. ***型の参照の更新***: 古いクラス名が出現する箇所をすべて新しいクラス名に置き換えます。

   ```text
   Find:    SpeechModel
   Replace: TextToSpeechModel

   Find:    StreamingSpeechModel
   Replace: StreamingTextToSpeechModel

   Find:    SpeechPrompt
   Replace: TextToSpeechPrompt

   Find:    SpeechResponse
   Replace: TextToSpeechResponse

   Find:    SpeechMessage
   Replace: TextToSpeechMessage
   ```

3. ***speed パラメーターの更新***: `Float` から `Double` に変更します。

   ```text
   Find:    .speed(1.0f)
   Replace: .speed(1.0)

   Find:    Float speed
   Replace: Double speed
   ```

4. ***依存性注入（Dependency Injection）の更新***: `SpeechModel` を注入している場合は、`TextToSpeechModel` に更新します。

   ```java
   // Before
   public MyService(SpeechModel speechModel) { ... }

   // After
   public MyService(TextToSpeechModel textToSpeechModel) { ... }
   ```

##### メリット {#_benefits}

- ***ポータビリティ***: 一度コードを書けば、OpenAI、ElevenLabs、その他の TTS プロバイダー間を簡単に切り替え可能
- ***一貫性***: ChatModel やその他の Spring AI 抽象化と同じパターン
- ***型安全性***: 適切なインターフェース実装による型階層の改善
- ***将来性***: 新しい TTS プロバイダーが追加されても、既存のコードでそのまま動作

##### 追加リソース {#_additional_resources}

詳細なコード例を含む包括的な移行ガイドについては、以下を参照してください。

- [OpenAI TTS 移行ガイド](./text-to-speech.md)
- [プロバイダーに依存しない TTS コードの記述](../models/audio/speech.md#_writing_provider_agnostic_code)

## 1.0.0-SNAPSHOT へのアップグレード {#upgrading-to-1-0-0-snapshot}

### 概要 {#_overview}

1.0.0-SNAPSHOT バージョンには、アーティファクト ID、パッケージ名、モジュール構造に対する大幅な変更が含まれています。
このセクションでは、SNAPSHOT バージョンの使用に特化したガイダンスを提供します。

### スナップショットリポジトリの追加 {#_add_snapshot_repositories}

1.0.0-SNAPSHOT バージョンを使用するには、ビルドファイルにスナップショットリポジトリを追加する必要があります。
詳細な手順については、「Getting Started」ガイドの [スナップショット - スナップショットリポジトリの追加](../get-started/project-setup.md#_snapshots_add_snapshot_repositories) セクションを参照してください。

### 依存関係管理の更新 {#_update_dependency_management}

ビルド設定で Spring AI BOM のバージョンを `1.0.0-SNAPSHOT` に更新します。
依存関係管理の設定手順の詳細については、「Getting Started」ガイドの [依存関係管理](../get-started/project-setup.md#dependency-management) セクションを参照してください。

### アーティファクト ID、パッケージ、モジュールの変更点 {#_artifact_id_package_and_module_changes}

1.0.0-SNAPSHOT には、アーティファクト ID、パッケージ名、モジュール構造への変更が含まれています。

詳細については以下を参照してください。
- [共通のアーティファクト ID の変更点](./archive.md#common-artifact-id-changes)
- [共通のパッケージの変更点](./archive.md#common-package-changes)
- [共通のモジュール構造](./archive.md#common-module-structure)

## 1.0.0-RC1 へのアップグレード {#upgrading-to-1-0-0-RC1}

OpenRewrite レシピを使用することで、1.0.0-RC1 へのアップグレードプロセスを自動化できます。
このレシピは、このバージョンに必要なコード変更の多くを適用するのに役立ちます。
レシピおよび使用手順については、[Arconia Spring AI Migrations](https://github.com/arconia-io/arconia-migrations/blob/main/docs/spring-ai.md) を参照してください。

### 破壊的変更 {#_breaking_changes_2}

#### Chat Client と Advisor {#_chat_client_and_advisors}

エンドユーザーのコードに影響を与える主な変更点は以下のとおりです。

- `VectorStoreChatMemoryAdvisor` において:

  - 定数 `CHAT_MEMORY_RETRIEVE_SIZE_KEY` が `TOP_K` に名前変更されました。
  - 定数 `DEFAULT_CHAT_MEMORY_RESPONSE_SIZE`（値: 100）が `DEFAULT_TOP_K` に名前変更され、新しいデフォルト値は 20 になりました。

- 定数 `CHAT_MEMORY_CONVERSATION_ID_KEY` が `CONVERSATION_ID` に名前変更され、`AbstractChatMemoryAdvisor` から `ChatMemory` インターフェースに移動しました。
  `org.springframework.ai.chat.memory.ChatMemory.CONVERSATION_ID` を使用するようにインポートを更新してください。

##### Advisor 内の自己完結型テンプレート {#_self_contained_templates_in_advisors}

プロンプト拡張を行う組み込み Advisor が、自己完結型のテンプレートを使用するように更新されました。
これにより、各 Advisor が他の Advisor のテンプレート処理やプロンプト決定に影響を与えたり影響を受けたりすることなく、テンプレート処理を実行できるようになります。

**以下の Advisor にカスタムテンプレートを提供していた場合は、想定されるすべてのプレースホルダーが含まれていることを確認して更新する必要があります。**

- `QuestionAnswerAdvisor` は、以下のプレースホルダーを含むテンプレートを想定しています（詳細は [詳細](../rag/index.md#_questionansweradvisor) を参照）。

  - ユーザーの質問を受け取る `query` プレースホルダー。
  - 取得されたコンテキストを受け取る `question_answer_context` プレースホルダー。

- `VectorStoreChatMemoryAdvisor` は、以下のプレースホルダーを含むテンプレートを想定しています（詳細は [詳細](../memory/chat-memory.md#_vectorstorechatmemoryadvisor) を参照）。

  - 元のシステムメッセージを受け取る `instructions` プレースホルダー。
  - 取得された会話メモリを受け取る `long_term_memory` プレースホルダー。

#### オブザーバビリティ {#_observability}

- トレースの代わりにロギングを使用するようにコンテンツのオブザベーションをリファクタリング ([ca843e8](https://github.com/spring-projects/spring-ai/commit/ca843e85887aa1da6300c77550c379c103500897))

  - コンテンツオブザベーションフィルターをロギングハンドラーに置き換え
  - 目的をより明確に反映するように構成プロパティの名前を変更:

    - `include-prompt` → `log-prompt`
    - `include-completion` → `log-completion`
    - `include-query-response` → `log-query-response`

  - トレース対応のロギング用に `TracingAwareLoggingObservationHandler` を追加
  - `micrometer-tracing-bridge-otel` を `micrometer-tracing` に置き換え
  - イベントベースのトレースを削除し、直接ロギングに変更
  - OTel SDK への直接の依存関係を削除
  - オブザベーションプロパティ（`ChatClientBuilderProperties`、`ChatObservationProperties`、`ImageObservationProperties` 内）で `includePrompt` を `logPrompt` に名前変更

#### Chat Memory リポジトリモジュールおよび自動構成の名前変更 {#_chat_memory_repository_module_and_autoconfiguration_renaming}

コードベース全体でリポジトリ（repository）のサフィックスを追加することで、Chat Memory コンポーネントの名前付けパターンを標準化しました。
この変更は Cassandra、JDBC、および Neo4j の実装に影響し、わかりやすさ向上のためにアーティファクト ID、Java パッケージ名、およびクラス名が変更されます。

#### アーティファクト ID {#_artifact_ids}

すべてのメモリ関連アーティファクトが一貫したパターンに従うようになりました。

- `spring-ai-model-chat-memory-**` → `spring-ai-model-chat-memory-repository-**`
- `spring-ai-autoconfigure-model-chat-memory-**` → `spring-ai-autoconfigure-model-chat-memory-repository-**`
- `spring-ai-starter-model-chat-memory-**` → `spring-ai-starter-model-chat-memory-repository-**`

#### Java パッケージ {#_java_packages}

- パッケージパスに `.repository.` セグメントが含まれるようになりました
- 例: `org.springframework.ai.chat.memory.jdbc` → `org.springframework.ai.chat.memory.repository.jdbc`

#### 構成クラス {#_configuration_classes}

- メインの自動構成クラスで `Repository` サフィックスが使用されるようになりました
- 例: `JdbcChatMemoryAutoConfiguration` → `JdbcChatMemoryRepositoryAutoConfiguration`

#### プロパティ {#_properties}

- 構成プロパティが `spring.ai.chat.memory.<storage>…` から `spring.ai.chat.memory.repository.<storage>…` に名前変更されました

***必要な移行作業:***
- 新しいアーティファクト ID を使用するように Maven/Gradle の依存関係を更新します。
- 古いパッケージ名やクラス名を使用していたインポート、クラス参照、構成を更新します。

#### Message Aggregator のリファクタリング {#_message_aggregator_refactoring}

##### 変更点 {#_changes}

- `MessageAggregator` クラスが、`spring-ai-client-chat` モジュールの `org.springframework.ai.chat.model` パッケージから `spring-ai-model` モジュール（同パッケージ名）へ移動しました
- `MessageAggregator` から `aggregateChatClientResponse` メソッドが削除され、`org.springframework.ai.chat.client` パッケージの新しいクラス `ChatClientMessageAggregator` に移動しました

##### 移行ガイド {#_migration_guide}

`MessageAggregator` の `aggregateChatClientResponse` メソッドを直接使用していた場合は、代わりに新しい `ChatClientMessageAggregator` クラスを使用する必要があります。

```java
// Before
new MessageAggregator().aggregateChatClientResponse(chatClientResponses, aggregationHandler);

// After
new ChatClientMessageAggregator().aggregateChatClientResponse(chatClientResponses, aggregationHandler);
```

適切なインポートの追加を忘れないでください。

```java
import org.springframework.ai.chat.client.ChatClientMessageAggregator;
```

#### Watson {#_watson}

Watson AI モデルは、より新しいチャット生成モデルが利用可能になったことで旧式とみなされるようになった従来のテキスト生成に基づいていたため、削除されました。
Spring AI の将来のバージョンで Watson が再び登場することが期待されます。

#### MoonShot および QianFan {#_moonshot_and_qianfan}

Moonshot と Qianfan は、中国国外からアクセスできないため削除されました。
これらは Spring AI Community リポジトリに移動されました。

#### 削除されたベクターストア {#_removed_vector_store}

- HanaDB ベクターストアの自動構成を削除 ([f3b4624](https://github.com/spring-projects/spring-ai/commit/f3b46244942c5072c2e2fa89e62cde71c61bbf25))

#### メモリ管理 {#_memory_management}

- CassandraChatMemory 実装を削除 ([11e3c8f](https://github.com/spring-projects/spring-ai/commit/11e3c8f9a6636d77f203968b83625d3e5694c408))
- Chat Memory Advisor の階層を簡素化し、非推奨 API を削除 ([848a3fd](https://github.com/spring-projects/spring-ai/commit/848a3fd31fadd07c9ba77f6dc30425389d095e9a))
- JdbcChatMemory の非推奨要素を削除 ([356a68f](https://github.com/spring-projects/spring-ai/commit/356a68f15eea07a040bd27c66442472fc55e6475))
- わかりやすさ向上のため Chat Memory リポジトリのアーティファクトをリファクタリング ([2d517ee](https://github.com/spring-projects/spring-ai/commit/2d517eec5cd7ce5f88149b876ed57a06ad353e11))
- わかりやすさ向上のため Chat Memory リポジトリの自動構成および Spring Boot Starter をリファクタリング ([f6dba1b](https://github.com/spring-projects/spring-ai/commit/f6dba1bf083d847cdc07888ba62746683e3d61bb))

#### メッセージおよびテンプレート API {#_message_and_template_apis}

- 非推奨の UserMessage コンストラクターを削除 ([06edee4](https://github.com/spring-projects/spring-ai/commit/06edee406978d172a1f87f4c7b255282f9d55e4c))
- 非推奨の PromptTemplate コンストラクターを削除 ([722c77e](https://github.com/spring-projects/spring-ai/commit/722c77e812f3f3ea40cf2258056fcf1578b15c62))
- Media から非推奨のメソッドを削除 ([228ef10](https://github.com/spring-projects/spring-ai/commit/228ef10bfbfe279d7d09f2a7ba166db873372118))
- StTemplateRenderer をリファクタリング: supportStFunctions を validateStFunctions に名前変更 ([0e15197](https://github.com/spring-projects/spring-ai/commit/0e15197298c0848b78a746f3d740191e6a6aee7a))
- 移動後に残っていた TemplateRender インターフェースを削除 ([52675d8](https://github.com/spring-projects/spring-ai/commit/52675d854ccecbc702cec24c4f070520eca64938))

#### 追加のクライアント API の変更 {#_additional_client_api_changes}

- ChatClient および Advisor 内の非推奨要素を削除 ([4fe74d8](https://github.com/spring-projects/spring-ai/commit/4fe74d886e26d52abf6f2f5545264d422a0be4b2))
- OllamaApi および AnthropicApi から非推奨要素を削除 ([46be898](https://github.com/spring-projects/spring-ai/commit/46be8987d6bc385bf74b9296aa4308c7a8658d2f))

#### パッケージ構造の変更 {#_package_structure_changes}

- spring-ai-model 内のパッケージ間の循環依存を解消 ([ebfa5b9](https://github.com/spring-projects/spring-ai/commit/ebfa5b9b2cc2ab0d20e25dc6128c4b1c9c327f89))
- MessageAggregator を spring-ai-model モジュールに移動 ([54e5c07](https://github.com/spring-projects/spring-ai/commit/54e5c07428909ceec248e3bbd71e2df4b0812e49))

#### 依存関係 {#_dependencies}

- spring-ai-openai で未使用の json-path 依存関係を削除 ([9de13d1](https://github.com/spring-projects/spring-ai/commit/9de13d1b2fdb67219dc7afbf319ade789784f2b9))

### 動作の変更 {#_behavior_changes}

#### Azure OpenAI {#_azure_openai}

- クリーンな自動構成を備えた Azure OpenAI 向けの Entra ID によるアイデンティティ管理を追加 ([3dc86d3](https://github.com/spring-projects/spring-ai/commit/3dc86d33ce90ebd68ec3997a0eb4704ab7774e99))

### 一般的なクリーンアップ {#_general_cleanup}

- コード内の非推奨要素をすべて削除 ([76bee8c](https://github.com/spring-projects/spring-ai/commit/76bee8ceb2854839f93a6c52876f50bb24219355)) および ([b6ce7f3](https://github.com/spring-projects/spring-ai/commit/b6ce7f3e4a7aafe6b9031043f63813dde6e73605))