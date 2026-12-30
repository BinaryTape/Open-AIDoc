# 2.1 へのアップグレード

## 2.1.1 へのアップグレード {#upgrading-to-2-1-1}

### Google GenAI Java SDK 2.x {#_google_genai_java_sdk_2_x}

Google GenAI モジュールは、[Google GenAI Java SDK](https://github.com/googleapis/java-genai) のバージョン 1.x からバージョン 2.x を使用するようになりました。
SDK のバージョン 2.7.0 以降が必要です。

#### 影響 {#_impact}

- SDK は、API キーで認証する Gemini Developer API クライアントのリクエストを、`v1beta` ではなく API の `v1` バージョンに送信するようになりました。
  `v1` バージョンは安定版であり、提供される機能は少なくなっています。
  執筆時点では、function calling や JSON 出力は拒絶され、コンテキストキャッシング、プレビューモデル、`-latest` モデルエイリアスは `v1beta` でのみ提供されます。
- Spring AI が Gemini Developer API 向けに構築するクライアント（自動設定されるチャットクライアント、および埋め込み、画像、テキスト読み上げ、文字起こしの接続詳細のクライアント）は、引き続き `v1beta` を使用します。
  これらについては何も変更されず、独自のバージョンを維持する Vertex AI についても変更はありません。
  SDK の `GOOGLE_GENAI_API_VERSION` 環境変数が設定されている場合、これらのクライアントは指定されたバージョンを使用します。
  SDK はその変数を Vertex AI のものを含むすべてのクライアントに適用し、指定されたバージョンをそのまま使用します。
  Gemini Developer API には `v1beta` を、Vertex AI には `v1beta1` を選択する `beta` という値を指定することをお勧めします。
- 独自に構築した `Client` は、デフォルトで `v1` になります。
  以下の変更を行わない場合、ツールを使用するチャット呼び出しは `Function calling is not enabled for api version v1` で失敗し、プレビューモデルへの呼び出しは `404` で失敗します。

#### 移行手順 {#_migration}

Gemini Developer API 向けに独自に構築するクライアントに API バージョンを設定してください。

```java
// 変更前
Client genAiClient = Client.builder()
    .apiKey(System.getenv("GOOGLE_API_KEY"))
    .build();

// 変更後
Client genAiClient = Client.builder()
    .apiKey(System.getenv("GOOGLE_API_KEY"))
    .httpOptions(HttpOptions.builder().apiVersion("v1beta").build())
    .build();
```

SDK の `GOOGLE_GENAI_API_VERSION=beta` 環境変数も、これらのクライアントに対して同じ効果を持ちます。

### Markdown ドキュメントリーダー {#_markdown_document_reader}

#### 変更点: `String` コンストラクターが単一のリソースを読み込むように変更 {#_changed_the_string_constructors_read_a_single_resource}

`MarkdownDocumentReader` の `String` コンストラクターは、他のドキュメントリーダーと同様に、`PathMatchingResourcePatternResolver` の代わりに `DefaultResourceLoader` を使用して場所を解決するようになりました。

##### 影響 {#_impact_2}

- `classpath:docs/guide.md` のようなパターンのない場所は、従来どおり読み込まれます。
- `classpath:docs/**.md` や `classpath**:` で始まる場所などのパターンを含む場所は、`IllegalArgumentException` で拒否されます。

##### 移行手順 {#_migration_2}

パターンに一致するすべてのリソースを読み込むには、`ResourcePatternResolver` を使用してリソースを解決し、`List<Resource>` を受け取るコンストラクターに渡してください。

```java
// 変更前
MarkdownDocumentReader reader = new MarkdownDocumentReader("classpath:docs/*.md", config);

// 変更後
Resource[] resources = new PathMatchingResourcePatternResolver().getResources("classpath:docs/*.md");
MarkdownDocumentReader reader = new MarkdownDocumentReader(List.of(resources), config);
```

### Redis Vector Store の `searchByText` フィルター値のエスケープ {#_redis_vector_store_searchbytext_filter_values_escaped}

`RedisVectorStore.searchByText` に渡されるフィルター式が `field == 'value'` の形式である場合、値は常にリテラルとして照合されるように、RediSearch の TAG 句に配置される前にエスケープされるようになりました。

#### 影響 {#_impact_3}

以前は、`-`、`.`、`@`、`:` などの文字を含む値は、手動でエスケープしない限り RediSearch の構文エラーを引き起こしていました。
手動でエスケープされた値は 2 回エスケープされるようになり、ドキュメントに一致しなくなります。
たとえば、`tenant == 'tenant\-a'` は `tenant-a` ではなく、リテラルのタグ値 `tenant\-a` に一致するようになります。

また、値内の `|` や `*` などの RediSearch クエリ構文も解釈されなくなりました。

#### 移行手順 {#_migration_3}

`field == 'value'` フィルター式の値から手動エスケープを削除してください。

```java
// 変更前
vectorStore.searchByText("query", "content", 10, "tenant == 'tenant\\-a'");

// 変更後
vectorStore.searchByText("query", "content", 10, "tenant == 'tenant-a'");
```

RediSearch クエリ構文を使用するには、`==` の省略構文を使用せずに未加工の（raw）クエリ句（例: `@tenant:{tenant\-a | tenant\-b}`）を直接渡してください。
未加工のクエリ句はそのままクエリに追加されるため、信頼できない入力を含めてはなりません。

## 2.1.0 へのアップグレード {#upgrading-to-2-1-0}

### Spring Boot 4.2 {#_spring_boot_4_2}

Spring AI 2.1 は Spring Boot 4.2 上に構築されており、Spring AI 2.0 は Spring Boot 4.1 上に構築されていました。
Spring AI 2.1 と合わせて、アプリケーションを Spring Boot 4.2 にアップグレードしてください。

### 2.1 の新機能 {#_new_in_2_1}

以下の機能が新しく追加され、移行作業は不要です。

- `VectorStore.upsert(…)` は、自身で計算した埋め込みとともにドキュメントを書き込み、同じ ID を持つドキュメントを置き換えます。
  [ユーザー指定の埋め込みの書き込み](../rag/vector-store/index.md#writing-precomputed-embeddings) を参照してください。
- `VectorStoreRetriever.similaritySearch(float[], SearchRequest)` は、ストアの埋め込みモデルを使用せずに、自身で計算したクエリ埋め込みを使用して検索します。
  [ユーザー指定のクエリ埋め込みによる検索](../rag/vector-store/index.md#searching-with-precomputed-embeddings) を参照してください。
- セッションメモリは、ツール呼び出しを含む会話をイベントログとして保持し、会話が増大した際に圧縮します。
  これは非推奨となった `ChatMemory` API を置き換えるものです。[Chat Memory](#_chat_memory) および [セッションメモリ](../memory/session/index.md) を参照してください。
- ツール呼び出しの確認（Tool call confirmation）は、ツール呼び出しが実行される前にユーザーが承認できるように、ツール呼び出しループを一時停止します。
  [ツール呼び出しの確認](../tools/confirmation.md) を参照してください。
- `OpenAiResponsesChatModel` は、`OpenAiChatModel` の Chat Completions API に加えて、OpenAI Responses API をサポートします。
  [OpenAI Responses API](../integrations/models/openai/responses.md) を参照してください。
- `DecisionModel` は新しいモデル API であり、次のセクションで説明します。

### ディシジョンモデル（Decision Models） {#_decision_models}

#### 新機能: `DecisionModel` API {#_new_decisionmodel_api}

`org.springframework.ai.decision` に新しく追加された `DecisionModel` API は、「はい」または「いいえ」、複数のカテゴリの 1 つ、スケール上のレベルなど、既知の結果セットの中から選択を行い、各結果の確からしさをレポートします。
これは他のモデル API の設計に準拠しています。`DecisionPrompt` を入力し、`DecisionResponse` が出力され、`DecisionOptions` で呼び出しを調整します。
3 つの実装が利用可能です。

- `OpenAiDecisionModel`: OpenAI Decisions API をバックエンドとし、OpenAI スターターによって `spring.ai.openai.decision` 配下に自動設定されます。
  [OpenAI ディシジョンモデル](../integrations/models/openai/decision.md) を参照してください。
- `OllamaDecisionModel`: `spring-ai-systemone` の `SystemOneClient` を介して Ollama の `/v1/systemone` エンドポイントをバックエンドとし、Ollama スターターによって `spring.ai.ollama.decision` 配下に自動設定されます。デフォルトモデルは `d1-omni:600m` で、起動時にディシジョンモデルをプルするための `spring.ai.ollama.init.decision` が提供されます。
  [Ollama ディシジョンモデル](../integrations/models/ollama/decision.md) を参照してください。
- `SystemOneDecisionModel`: `/v1/systemone` エンドポイント向けに設計され、`spring-ai-systemone` モジュール内のプロトコルの `SystemOneClient` を備え、TypeSafe、Laya、llmman、Ollama、およびその他の互換性のある推論サービスで使用可能であり、`spring-ai-starter-model-systemone` スターターによって `spring.ai.systemone` 配下に自動設定されます。
  [System One ディシジョンモデル](../integrations/models/systemone.md) を参照してください。

ディシジョンモデルは `decision` 操作名でオブザーバビリティ（観察可能性）が提供され、新しい `spring-ai-autoconfigure-model-decision-observation` モジュールによってトークン使用量のメトリクスが追加されます。
[ディシジョンモデル](../models/decision.md) を参照してください。

### メッセージパーツ（Message Parts） {#_message_parts}

#### 新機能: `AssistantMessage` および `UserMessage` の順序付き `MessagePart` コンテンツ {#_new_ordered_messagepart_content_on_assistantmessage_and_usermessage}

`AssistantMessage` と `UserMessage` は、コンテンツを順序付きの `MessagePart` エントリ（`TextPart`、`ReasoningPart`、`ToolCallPart`、`ToolResultPart`、`MediaPart`、`UnknownPart`）のリストとして保持するようになり、`getParts()` を通じてアクセスできるようになりました。
`getText()`、`getMedia()`、`getToolCalls()`、および新しい `getReasoning()` は、これらのパーツに対するビューです。
[メッセージパーツ](../models/chat.md#message-parts) を参照してください。

##### 影響 {#_impact_4}

コンストラクターと既存のビルダーメソッドは引き続き機能し、テキスト、ツール呼び出し、メディアの順序でパーツを生成するため、コードの変更は必要ありません。

- `getMedia()` および `getToolCalls()` は変更不可能なリスト（unmodifiable list）を返します。返されたリストを変更するのではなく、ビルダーを通じてメディアやツール呼び出しを追加してください。
- 両方のメッセージタイプの `equals()` と `hashCode()` はパーツを比較するようになったため、メディアが等価性の判定に関与するようになりました。`Media` は ID、MIME タイプ、データに対する値の等価性を獲得しました（名前はデフォルトでランダムな値になるため除外されます）。
- パーツを持っているがテキストパーツがないメッセージは、空のテキストを持ちます。`getText()` が `null` になるのは、パーツが一切存在しないメッセージのみです。
- たとえば `mutate()` によって返されたパーツも保持するビルダーでは、従来のセッターはパーツを追加するのではなく、そのタイプのパーツをインプレースで置き換えます。`content(…)` はテキストパーツを、`toolCalls(…)` はツール呼び出しパーツを、`media(…)` はメディアパーツを置き換え、`ToolResponseMessage` では `responses(…)` がツール結果パーツを置き換えます。
  既存のテキストパーツを保持し、パーツの末尾に新しいテキストパーツを追加するには、代わりに `part(TextPart.of(…))` を使用してください。

##### 非推奨 {#_deprecated}

以下は、1 つのリリース期間中は引き続き書き込みまたは受け入れが可能ですが、その後に削除されます。

- AbstractMessage のすべてのサブクラスの protected な `textContent` フィールドは保持されますが、`getText()` 経由でアクセスする必要があります。
- `AssistantMessage` および `UserMessage` の protected な `media` フィールドは、それを読み取るサブクラスのために保持されます。
- `ToolResponseMessage` の protected な `responses` フィールドは、それを読み取るサブクラスのために保持されます。

#### 新機能: パーツのストリーミングコントラクト {#_new_streaming_contract_for_parts}

ストリーミングされたチャンクには、インデックス付きの部分パーツ（`StreamingParts`）とレスポンス ID が含まれ、`MessageAggregator` がそれらから完全なパーツを再構築します。
`getText()` のみを読み取る生の `ChatModel.stream()` サブスクライバーは、テキストの差分を以前とまったく同じように確認できます。
推論（Reasoning）の差分は、テキストを `ReasoningPart` に含めて伝達するようになりました。

##### 影響 {#_impact_5}

ストリーミングされたチャンクのテキストが `null` になることは決してないため、`map(AssistantMessage::getText).collect(Collectors.joining())` は引き続き機能します。
API がツール呼び出しの引数をストリーミングするチャットモデル（Anthropic、OpenAI Chat Completions および Responses、Bedrock Converse、DeepSeek）は、完全な呼び出しが従来どおり一度届く前に、部分的な `ToolCallPart` を保持するチャンクとして各引数の差分を発行します。
部分的な `ToolCallPart` は完全なツール呼び出しではありません。`getToolCalls()` および `hasToolCalls()` はこれをスキップするため、それに対して何も実行されず、`MessageAggregator` もスキップするため、チャットメモリがそれを永続化することはありません。
UI で進行中の呼び出しを表示できるように、`ChatClient` はこれらのチャンクをパススルーします。テキストは含まれていないため、`.stream().content()` に影響はありません。
[ツール呼び出し引数のストリーミング](../tools/loop.md#streaming-tool-call-arguments) を参照してください。

2.1.0-M1 および 2.1.0-RC1 では、`MessageAggregator` は部分的な `ToolCallPart` の引数をその呼び出しに追加していました。
現在はそれらをスキップするようになったため、ツール呼び出しを部分的な `ToolCallPart` としてのみストリーミングするカスタムチャットモデルは、そのツール呼び出しを含まないメッセージに集約されます。
そのようなカスタムチャットモデルは、組み込みのチャットモデルと同様に、その差分と同じインデックスで完全な `ToolCallPart` も発行する必要があります。

### Anthropic {#_anthropic}

#### 変更点: Anthropic Java SDK 3.x {#_changed_anthropic_java_sdk_3_x}

Anthropic モジュールは、Java SDK `3.8.0` および API バージョン `2026-10-21` を使用するようになりました。
モデルのデフォルト値およびリクエストオプションから、明示的なデフォルト値を含め、`temperature`、`topP`、`topK` を削除してください。
`spring.ai.anthropic.chat.temperature`、`spring.ai.anthropic.chat.top-p`、`spring.ai.anthropic.chat.top-k`（レガシーな `.options` エイリアスを含む）を削除してください。
残された Java メソッドおよび Boot プロパティは `2.1.0` 以降非推奨となっています。レガシーなエイリアスは `2.0.0` 以降非推奨のままです。
モデルのデフォルト値やリクエストオプションに含まれるサンプリング値は破棄され、`WARN` メッセージがログに出力されます。

API キーは、`X-Api-Key` の代わりに `Authorization: Bearer` を使用するようになりました。
以前のヘッダーに依存しているプロキシ、インターセプター、およびヘッダーの許可リストを更新してください。
詳細は [Anthropic Java SDK 3.x 移行](./anthropic-sdk.md#anthropic-sdk-3) を参照してください。

#### 変更点: 思考（Thinking）は単一の Generation の `ReasoningPart` として返却 {#_changed_thinking_is_returned_as_reasoningparts_of_a_single_generation}

`AnthropicChatModel` は、レスポンスのすべてのコンテンツブロックをブロック順に 1 つの `MessagePart` にマッピングします。思考および秘匿された思考（redacted thinking）は、ペイロードに署名または秘匿されたブロックデータを保持する `ReasoningPart` になり、Spring AI がまだモデル化していないブロック（サーバーツール使用、サーバーツール結果、コンテナアップロード）は破棄されずに `UnknownPart` になります。
アシスタントメッセージはパーツ順に Anthropic にリプレイされるため、署名付きの思考ブロックはそれが根拠となったツール呼び出しの直前に留まり、サーバーツールのブロックは届いた際と同じ JSON として送り返されます。別のプロバイダーによって生成された推論および `UnknownPart` はリプレイされません。
[レスポンス構造](../integrations/models/anthropic/chat.md#_response_structure) を参照してください。

##### 影響 {#_impact_6}

- 非ストリーミングレスポンスは単一の `Generation` を持ちます。独立した思考および秘匿された思考の Generation はなくなりました。
  推論は `getResult().getOutput().getReasoning()` から読み取ってください。
- パッケージプライベートな `AnthropicChatModel.AnthropicAssistantMessage` は、`anthropicThinkingContents` メタデータエントリとともに削除されました。
  以前のバージョンによって書き込まれたチャットメモリから復元されたメッセージは、リプレイ時に思考ブロックが失われます。
- `signature` および `data` メタデータキーは、非ストリーミングレスポンスに設定されなくなりました。
- 秘匿された思考の `ReasoningPart` にはテキストがありません。そのペイロードの種類（kind）は `AnthropicChatModel.PAYLOAD_REDACTED_THINKING` です。

##### 非推奨 {#_deprecated_2}

ストリーミングされたチャンクは、1 つのリリース期間中は引き続き `thinking` (`AnthropicChatModel.THINKING_METADATA_KEY`)、`thinkingText` (`AnthropicChatModel.THINKING_TEXT_METADATA_KEY`)、`signature`、`data` のメタデータキーを保持します。代わりにチャンクのパーツを読み取ってください。

### Google GenAI {#_google_genai}

#### 変更点: 候補ごとに 1 つの `Generation`、順序付きメッセージパーツを使用 {#_changed_one_generation_per_candidate_with_ordered_message_parts}

`GoogleGenAiChatModel` は、レスポンス候補（candidate）ごとに 1 つの `Generation` を返すようになりました。そのメッセージは、Gemini のパーツを順序どおりに保持します。思考は `ReasoningPart`、テキストは `TextPart`、関数呼び出しは `ToolCallPart`、インラインデータは `MediaPart`、サーバー側ツール呼び出しおよびレスポンス、実行可能コード、コード実行結果、ファイルデータは `UnknownPart` として保持されます。
各思考の署名は、それを保持していたパーツの `OpaquePayload` であり、同じパーツ上でリプレイされます。
[メッセージパーツ](../integrations/models/google-genai/chat.md#message-parts) を参照してください。

##### 影響 {#_impact_7}

- `includeThoughts` が有効な場合でも、思考は `isThought` メタデータキーでフラグ付けされた個別の Generation ではなくなり、関数呼び出しの候補が思考、ツール呼び出し、回答の Generation に分割されることはなくなりました。
  `getResult()` は候補全体となるため、`ChatClient…content()` は最初の思考ではなく回答を返します。
  思考を読み取るには `AssistantMessage.getReasoning()` を使用してください。
- 同じ候補内で関数呼び出しの前にあるテキストは、メッセージテキストの一部となります。
- サーバー側のツールパーツ、実行可能コード、コード実行結果は、メッセージがリプレイされる際に破棄されず、Gemini に送り返されます。
- ストリーミングされたチャンクには、上記のストリーミングコントラクトで説明されているように、レスポンス ID とインデックス付きの部分パーツが含まれます。

##### 移行手順 {#_migration_4}

`getResults()` を反復処理し、`isThought` メタデータキーでフィルタリングするコードを置き換えてください。

```java
// 変更前
List<String> thoughts = response.getResults().stream()
    .filter(g -> Boolean.TRUE.equals(g.getOutput().getMetadata().get("isThought")))
    .map(g -> g.getOutput().getText())
    .toList();

// 変更後
List<String> thoughts = response.getResult().getOutput().getReasoning().stream()
    .map(ReasoningPart::text)
    .toList();
```

##### 削除された項目 {#_removed}

- 2.0.x 系列で追加された `GoogleGenAiChatModel.THOUGHT_METADATA_KEY` およびそれが指定していた `isThought` メタデータキーは削除されました。
  このキーを引き続き保持しているアシスタントメッセージ（たとえば、2.0.x で書き込まれたチャットメモリから復元されたメッセージなど）は、Gemini に対してもはや思考としてリプレイされません。そのテキストはプレーンテキストとして送信され、Gemini はそれを受け入れます。

##### 非推奨 {#_deprecated_3}

- `thoughtSignatures` メッセージメタデータリストは引き続き書き込まれ、パーツに署名が含まれていないメッセージの署名をリプレイするために使用されますが、パーツのペイロードが信頼できる唯一の情報源（Source of Truth）となります。

### OpenAI Chat Completions {#_openai_chat_completions}

#### 変更点: `OpenAiChatModel` はメッセージパーツからメッセージを構築 {#_changed_openaichatmodel_builds_its_messages_from_message_parts}

`OpenAiChatModel` は、Chat Completions レスポンスの各 choice を順序付きメッセージパーツにマッピングします。OpenAI 互換サーバーの `reasoning_content`（または `reasoning`）フィールドは `ReasoningPart` に、コンテンツは `TextPart` に、各関数ツール呼び出しは `ToolCallPart` に、オーディオ出力は `MediaPart` になります。
サーバーがツール呼び出しで返す追加フィールド（`extra_content` 内の Gemini 思考署名など）は、その `ToolCallPart` の `OpaquePayload`（プロバイダー: `OpenAiChatModel.CHAT_COMPLETIONS_PROVIDER`、種類: `OpenAiChatModel.PAYLOAD_TOOL_CALL_ADDITIONAL_PROPERTIES`）になります。
アシスタントメッセージはそのパーツからリプレイされ、ユーザーメッセージパーツはその順序で送信されるため、テキストとメディアを交互に配置できます。
[メッセージパーツ](../integrations/models/openai/chat.md#message-parts) を参照してください。

##### 影響 {#_impact_8}

- ツール呼び出しのみの choice は、空の `TextPart` を保持しなくなりました。`getText()` は引き続き空文字列を返します。
- ペイロードを持たない推論パーツは、別のチャットモデルによって生成されたもの（たとえば、Responses 互換サーバーの背後にある `gpt-oss` など、暗号化されたコンテンツを持たない推論アイテムに対して `OpenAiResponsesChatModel` が返す推論テキストなど）を含め、`reasoning_content` としてリプレイされます。
  別のプロバイダーによって署名された推論はリプレイされず、一部を保持するメッセージの推論もリプレイされません。
  `reasoning_content` を拒否するサーバーの場合は、`replayReasoningContent` を `false` に設定してください。
- ストリーミングされたチャンクには、上記のストリーミングコントラクトで説明されているように、インデックス付きの部分推論パーツおよびテキストパーツが含まれます。
- 1 つのターンのツール呼び出し差分と並行して、またはその後にサーバーがストリーミングするテキストは、最初のフラグメントに切り詰められなくなりました。

##### 非推奨 {#_deprecated_4}

以下のメッセージメタデータキーは引き続き書き込まれ、パーツに値が含まれていない場合のリプレイ時に読み取られます（1 つのリリース期間）。代わりにパーツを読み取ってください。

- `reasoningContent`: `AssistantMessage.getReasoning()` を使用してください。
  ストリーミングされたチャンク上では、差分ではなく、それまでに累積された推論を保持します。
- `openai.tool_calls.additional_properties`: `ToolCallPart` のペイロードを使用してください。

#### 変更点: API で定義されていない Finish Reason の保持 {#_changed_a_finish_reason_that_the_api_does_not_define_is_kept}

OpenAI 互換プロバイダーは、`eos` など、OpenAI API で定義されていない finish reason を送信する場合があります。
以前の `OpenAiChatModel` はこれに対して `null` を報告していました。
`ChatGenerationMetadata.getFinishReason()` は、送信されたとおりの値を返すようになりました。
API で定義されている finish reason は、従来どおり `STOP` などの名前で報告されます。

### DeepSeek {#_deepseek}

#### 変更点: `DeepSeekChatModel` はメッセージパーツからメッセージを構築 {#_changed_deepseekchatmodel_builds_its_messages_from_message_parts}

`DeepSeekChatModel` は、各 choice を順序付きメッセージパーツにマッピングします。`reasoning_content` は `ReasoningPart` に、コンテンツは `TextPart` に、各ツール呼び出しは `ToolCallPart` になります。
アシスタントメッセージはそのパーツからリプレイされ、チャットのプレフィックス補完フラグは新しい `DeepSeekChatModel.PREFIX_METADATA_KEY` (`deepseek.prefix`) メタデータエントリになるため、プレーンな `AssistantMessage` で両方を保持できます。
[メッセージパーツ](../integrations/models/deepseek.md#message-parts) を参照してください。

##### 影響 {#_impact_9}

- ツール呼び出しのみの choice は、空の `TextPart` を保持しなくなりました。`getText()` は空文字列を返します。
- コンテンツを一切持たない choice は、`null` ではなく空のテキストを持ちます。
- ストリーミングレスポンスで推論が保持されるようになりました。集約されたメッセージは `ReasoningPart` を保持し、DeepSeek のドキュメントがツールを含むリクエストのすべてのアシスタントメッセージに対して思考モードで要求する `reasoning_content` としてリプレイされます。
- 過去のアシスタントメッセージ（ストリーミングされたものを含む）の推論は、ツールを持たないリクエストでも `reasoning_content` として送信されます（API 側では無視されます）。
- ツール呼び出しと同じストリーミングチャンク内で送信される推論（DeepSeek は通常ツール呼び出しの前にストリーミングします）は、最後のフラグメントに切り詰められなくなりました。
- プレフィックスフラグは、プロンプトの最後のメッセージでのみ考慮されます。

##### 非推奨 {#_deprecated_5}

`DeepSeekAssistantMessage` は削除予定として非推奨になりました。
`DeepSeekChatModel` は引き続きこれを返すため、既存のキャストは動作し続け、そのアクセサーはプレーンな `AssistantMessage` の状態に対するビューとして機能します。

- `getReasoningContent()` は `ReasoningPart` のテキストを結合し、ビルダーの `reasoningContent(…)` はそれらを置き換えます。代わりに `AssistantMessage.getReasoning()` を使用してください。
  `setReasoningContent(…)` は不変なパーツを変更できません。`getReasoningContent()` が返す内容およびリプレイされる内容をオーバーライドし、`copy()` または `mutate()` によってそのオーバーライドが新しいメッセージの推論パーツに変換されます。
- `getPrefix()`、`setPrefix(…)`、およびビルダーの `prefix(…)` は、`DeepSeekChatModel.PREFIX_METADATA_KEY` メタデータエントリを読み書きします。代わりにそのエントリを設定してください。

##### 削除された項目 {#_removed_2}

2.0.0 以降非推奨だった `DeepSeekAssistantMessage.prefixAssistantMessage(…)` ファクトリメソッドは削除されました。

##### 移行手順 {#_migration_5}

```java
// 変更前
String reasoning = ((DeepSeekAssistantMessage) response.getResult().getOutput()).getReasoningContent();
Message prefix = DeepSeekAssistantMessage.builder().content("```python\n").prefix(true).build();

// 変更後
List<ReasoningPart> reasoning = response.getResult().getOutput().getReasoning();
Message prefix = AssistantMessage.builder()
	.content("```python\n")
	.properties(Map.of(DeepSeekChatModel.PREFIX_METADATA_KEY, true))
	.build();
```

プレフィックスメッセージの推論コンテンツを `ReasoningPart` として追加します（例: `AssistantMessage.builder().part(ReasoningPart.of(…))`）。

#### 変更点: `DeepSeekChatModel` のストリーミングは `DeepSeekApi.chatCompletionStreamRaw` を経由 {#_changed_deepseekchatmodel_streams_through_deepseekapi_chatcompletionstreamraw}

`DeepSeekChatModel` は、ツール呼び出し引数の差分をストリーミングできるように、サーバーが送信したチャンクをそのまま返す新しい `DeepSeekApi.chatCompletionStreamRaw` を介してストリーミングするようになりました。
`DeepSeekApi.chatCompletionStream` は引き続きツール呼び出しのチャンクをマージしますが、`DeepSeekChatModel` からは使用されなくなりました。

##### 影響 {#_impact_10}

`chatCompletionStream` をオーバーライドする `DeepSeekApi` のサブクラスは、`DeepSeekChatModel` から呼び出されなくなります。
`chatCompletionStream` のみをスタブしているテストモックは、`chatCompletionStreamRaw` から `null` を返し、ストリーミングは `NullPointerException` で失敗します。

##### 移行手順 {#_migration_6}

`chatCompletionStream` の代わりに `chatCompletionStreamRaw` をオーバーライドまたはスタブしてください。

### OpenAI サービス接続 {#_openai_service_connections}

#### 新機能: `OpenAiConnectionDetails` {#_new_openaiconnectiondetails}

OpenAI の自動設定は、Spring Boot の `ConnectionDetails` Bean である `OpenAiConnectionDetails` を介してベース URL と API キーを解決するようになりました。
デフォルトでは、この Bean は `spring.ai.openai.base-url` プロパティおよび `spring.ai.openai.api-key` プロパティによってサポートされるため、既存の設定は引き続き機能します。
独自の `OpenAiConnectionDetails` Bean を宣言すると、これら 2 つのプロパティよりも優先されますが、`spring.ai.openai.chat.base-url` や `spring.ai.openai.chat.api-key` などのモデルレベルのオーバーライドは引き続き最優先されます。
これは、Testcontainers や Docker Compose などを介して、コンテナ内で実行されている OpenAI 互換サーバーに OpenAI モデルを向けるためのフックとなります。
[接続の詳細](../integrations/models/openai/chat.md#_connection_details) を参照してください。

### Bedrock Converse {#_bedrock_converse}

#### 変更点: レスポンスは順序付き `MessagePart` の単一の Generation に {#_changed_a_response_is_a_single_generation_of_ordered_messageparts}

`BedrockProxyChatModel` は、レスポンスのすべてのコンテンツブロックをブロック順に 1 つの `MessagePart` にマッピングします。テキストは `TextPart` に、ツール使用は `ToolCallPart` に、署名付きまたは秘匿された推論は、ペイロードに署名または Base64 エンコードされた秘匿コンテンツを保持する `ReasoningPart` になります。
アシスタントメッセージはパーツ順に Bedrock にリプレイされ、`UserMessage` のパーツはその順序で送信されるため、テキストとメディアを交互に配置できます。
ストリーミングレスポンスは、以前は破棄されていた推論を保持するようになったため、拡張思考（extended thinking）を伴うストリーミングツールループもその推論をリプレイします。
[推論](../integrations/models/bedrock/converse.md#_reasoning) を参照してください。

##### 影響 {#_impact_11}

- 非ストリーミングレスポンスは単一の `Generation` を持ちます。
  複数のテキストブロックを持つレスポンス、またはテキストとツール使用を含むレスポンスは、以前はテキストブロックごとに 1 つの Generation と、ツール呼び出し用の 1 つの Generation を生成していました。結合されたテキストは `getResult().getOutput().getText()` から、ツール呼び出しは `getResult().getOutput().getToolCalls()` から読み取ってください。
- パッケージプライベートな `BedrockAssistantMessage` および `BedrockReasoningContent` は削除されました。
  推論は `getResult().getOutput().getReasoning()` から読み取ってください。
- 署名なしで返された推論（たとえば OpenAI gpt-oss モデルによるものなど）は、その `ReasoningPart` の `provider` 属性（`MessagePart.PROVIDER_ATTRIBUTE`）が `bedrock` に設定されている場合にのみリプレイされます。そのため、会話履歴がパーツ属性なしで保存または再構築された場合は失われます。別のプロバイダーによって生成された署名なし推論はリプレイされません。
- ストリーミングされたテキストの差分は、インデックス付きの部分 `TextPart` にテキストを保持するようになりました。各チャンクの `getText()` は以前と同じ差分を返します。
- ストリームは、推論の差分、推論の署名、および秘匿された推論のための追加チャンクを発行するようになりました。
  これらは空の `getText()` を持ち、ツール呼び出しを含まないため、チャンクをカウントしたり、すべてのチャンクを回答テキストとして扱ったりするコードはこれらを認識します。

#### `BedrockChatOptions.requestParameters` の型を `Map<String, Object>` に拡張 {#_bedrockchatoptions_requestparameters_widened_to_map}

`BedrockChatOptions.requestParameters`（およびそれに対応する Spring Boot プロパティの `BedrockConverseProxyChatProperties.requestParameters`）は、`Map<String, String>` から `Map<String, Object>` に拡張されました。
これにより、値としてネストされたマップやリストを使用できるようになり、Bedrock Converse の `additionalModelRequestFields` を介して渡される Anthropic の `output_config` のような構造化されたプロバイダー固有のフィールドに必要となります。

##### 影響 {#_impact_12}

これは、この API に割り当てられた、またはこの API から読み取られる明示的に型付けされた `Map<String, String>` 変数を保持する呼び出し元にとって、ソースレベルでの破壊的変更となります。
インラインのマップリテラルや、すでに `Map<String, Object>`（または `var`）を使用している呼び出し元には影響ありません。

##### 移行手順 {#_migration_7}

明示的に型付けされた `Map<String, String>` 変数を `Map<String, Object>` に変更してください。

```java
// 変更前
Map<String, String> params = Map.of("anthropic_version", "bedrock-2023-05-31");
BedrockChatOptions options = BedrockChatOptions.builder()
    .requestParameters(params)
    .build();

// 変更後
Map<String, Object> params = Map.of("anthropic_version", "bedrock-2023-05-31");
BedrockChatOptions options = BedrockChatOptions.builder()
    .requestParameters(params)
    .build();
```

ネストされた値がサポートされるようになりました。

```java
BedrockChatOptions options = BedrockChatOptions.builder()
    .requestParameters(Map.of("output_config", Map.of("effort", "low")))
    .build();
```

```yaml
spring:
  ai:
    bedrock:
      converse:
        chat:
          request-parameters:
            output_config:
              effort: low
            anthropic_version: bedrock-2023-05-31
```

::: info
マップのキーはリテラルとしてバインドされます。プロバイダーの正確なフィールド名（例: `output-config` ではなく `output_config`）を使用してください。
:::

### Mistral AI {#_mistral_ai}

#### 変更点: `MistralAiChatModel` はメッセージパーツからメッセージを構築 {#_changed_mistralaichatmodel_builds_its_messages_from_message_parts}

`MistralAiChatModel` は、レスポンスのすべてのコンテンツチャンクをチャンク順に 1 つの `MessagePart` にマッピングします。思考は `ReasoningPart` に、テキストは `TextPart` に、引用参照や画像チャンクは `UnknownPart` になり、ツール呼び出しが `ToolCallPart` として続きます。
Mistral の推論やその他の Mistral チャンクを保持するアシスタントメッセージは、パーツ順にコンテンツチャンクとしてリプレイされるため、Mistral が推奨するように、推論モデルはその思考を取り戻します。
メディアを含む `UserMessage` のパーツはその順序で送信されるため、テキストと画像を交互に配置できます。
[推論コンテンツ](../integrations/models/mistral-ai/chat.md#_reasoning_content) を参照してください。

##### 影響 {#_impact_13}

- `getText()` は、区切り文字なしでレスポンスのテキストチャンクを結合します。以前はプラットフォームの改行文字で結合していたため、引用の前後でテキストが分割されていました。
- ストリーミングされたチャンクは、`ChatResponseMetadata` 内にレスポンス ID とモデルを常に保持するようになりました。利用状況（usage）がないチャンクは空の usage を報告します。
- 推論は、その `ReasoningPart` の `provider` 属性（`MessagePart.PROVIDER_ATTRIBUTE`）が `mistral_ai` に設定されている場合にのみリプレイされるため、パーツ属性なしで会話履歴が保存または再構築された場合は失われます。
- 推論パーツを持たないアシスタントメッセージ（以前のバージョンで構築されたものなど）は、`thinking_content` メタデータキー配下の思考が思考チャンクとしてリプレイされます。以前のバージョンでは思考を送り返すことはありませんでした。
- メディアを含む `UserMessage` は、テキストがない場合に空のテキストチャンクを送信しなくなりました。
- `MistralAiApi.ChatCompletionMessage.ThinkChunk` に `signature` コンポーネントが追加されました。レコードパターンでこれを分解（deconstruct）するコードには、コンポーネントを追加する必要があります。

##### 非推奨 {#_deprecated_6}

- `MistralAiChatModel.THINKING_CONTENT_METADATA`: 推論は `getResult().getOutput().getReasoning()` から読み取ってください。
  このメタデータエントリは引き続き書き込まれますが、リプレイ時には推論パーツを持たないアシスタントメッセージからのみ読み取られます。

### Ollama {#_ollama}

#### 変更点: `OllamaChatModel` はメッセージパーツからメッセージを構築 {#_changed_ollamachatmodel_builds_its_messages_from_message_parts}

`OllamaChatModel` は、レスポンスメッセージを順序付きメッセージパーツにマッピングします。思考は `ReasoningPart`、コンテンツは `TextPart`、各ツール呼び出しは `ToolCallPart` の順になります。
推論パーツを持つアシスタントメッセージはその思考とともに Ollama に送り返されるため、思考モデルはツール呼び出しループの各ラウンドなどにわたって過去の推論を確認できます。
以前のバージョンでは思考を送り返していませんでした。
[思考モード（推論）](../integrations/models/ollama/chat.md#_thinking_mode_reasoning) を参照してください。

##### 影響 {#_impact_14}

- 思考は `getResult().getOutput().getReasoning()` で読み取ります。
- 思考やコンテンツが空の場合はパーツが生成されないため、ツール呼び出しを含むレスポンスでは、ツールの前に空のテキストパーツが存在しなくなります。
  ストリームの最終チャンクなど、パーツを一切持たないメッセージは、引き続き空のテキストを持ちます。
- ストリーム内では、思考とコンテンツの差分はストリームインデックスを持つ部分パーツとなり、`MessageAggregator` がそれらを完全なパーツに結合します。
  Ollama が全体を一括でストリーミングするツール呼び出しは、完全なパーツになります。
- Ollama は単一の思考フィールドを持つため、複数の推論パーツは改行で結合されて送り返されます。
  別のプロバイダーが署名または暗号化した推論など、ペイロードを持つ推論パーツは Ollama に送信されません。

##### 非推奨 {#_deprecated_7}

- メッセージメタデータおよび生成メタデータの `thinking` エントリ: 思考は `getResult().getOutput().getReasoning()` から読み取ってください。
  このエントリは引き続き書き込まれますが、リプレイ時には以前のバージョンによって保存されたような推論パーツを持たないアシスタントメッセージからのみ読み取られます。

### ベクターストア（Vector Stores） {#_vector_stores}

#### 変更点: ベクトルのサイズは埋め込みモデルではなくストアから取得 {#_changed_the_vector_size_comes_from_the_store_not_from_the_embedding_model}

`upsert` およびクエリ埋め込みによる検索をサポートするベクターストアは、各ベクトルを送信する前にインデックスの次元幅と照合します。
ストアはその次元幅を設定された `dimensions` から取得するか、既存のインデックス、テーブル、コレクションから取得します。
インデックスを自身で作成する場合にのみ、埋め込みモデルに問い合わせます。
`QdrantVectorStore` と `RedisVectorStore` に `dimensions` ビルダーオプションと、`spring.ai.vectorstore.qdrant.dimensions` および `spring.ai.vectorstore.redis.dimensions` プロパティが追加されました。
[ユーザー指定の埋め込みの書き込み](../rag/vector-store/index.md#writing-precomputed-embeddings) を参照してください。

##### 影響 {#_impact_15}

- 既存のインデックスに `upsert` で書き込むアプリケーション、または `dimensions` を設定しているアプリケーションは、次元幅を調べるために埋め込みモデルを呼び出しません。
- `PgVectorStore` は、起動時に埋め込みモデルに問い合わせる前に既存のテーブルを検索し、プレーンな `vector` として宣言されたカラムはチェックしません。
- `ElasticsearchVectorStore` は、インデックスのマッピングを読み取れない場合に設定された `dimensions` を使用します。
- 次元幅を読み取れない場合、幅は不明のままとなり、次の呼び出し時に再度読み取られます。データベースはサイズの異なるベクトルを拒絶します。
  `RedisVectorStore` は代わりに書き込みを拒否します。これは、Redis がエラーなしでサイズの異なるベクトルを保存し、二度と検出できなくなるためです。
- オブザベーション（メトリクス収集）では、次元幅が不明な場合は dimension タグが除外されます。

#### 変更点: 空の `upsert` は何も行わない {#_changed_an_empty_upsert_does_nothing}

`upsert` は 2.1 の新機能です。
2.1.0-M1 では、空のリストによる `upsert` もストアに到達していました。
組み込みのストアと同様に `AbstractObservationVectorStore` を継承するストアは、空のリストに対してデータベースの呼び出しやオブザベーションを行うことなく、即座に戻るようになりました。
これは `upsert` をサポートしていないストアにも当てはまり、空でないリストに対してのみ `UnsupportedOperationException` をスローします。

### ETL パイプライン {#_etl_pipeline}

#### 新機能: `TokenTextSplitter` におけるオプトインのチャンクオーバーラップ {#_new_opt_in_chunk_overlap_in_tokentextsplitter}

`TokenTextSplitter.builder().withChunkOverlap(int)` は、各チャンクがその前のチャンクの最後のトークンから始まるように設定できるため、チャンク境界付近のテキストが少なくとも 1 つのチャンク内で完全な形で現れるようになります。
[チャンクオーバーラップ](../rag/etl/transformers.md#_chunk_overlap) を参照してください。

##### 影響 {#_impact_16}

- デフォルトのオーバーラップは `0` であるため、オーバーラップのないスプリッターは以前と同じチャンクを生成します。
- オーバーラップは 0 以上、かつチャンクサイズ未満である必要があります。
- `doSplit(String, int)` をオーバーライドするサブクラスはアルゴリズム全体を置き換えるため、新しい `doSplit(String, int, int)` を呼び出さない限りオーバーラップは適用されません。

### PgVector ストア {#_pgvector_store}

#### `PgVectorStore` での `distance` 予約メタデータキー {#_distance_is_a_reserved_metadata_key_in_pgvectorstore}

`PgVectorStore` は、計算された類似度距離（similarity distance）を `distance` キー（`DocumentMetadata.DISTANCE` 経由）で返却される各ドキュメントのメタデータに書き込みます。
以前は、保存されたドキュメントの独自のメタデータにすでに `distance` キーが含まれていた場合、計算された値で暗黙的に上書きされていました。
これが修正され、保存された値が保持されるようになり、競合が検出された場合には警告がログに出力されるようになりました。

##### 影響 {#_impact_17}

ドキュメントがドメイン固有のデータ（例: 地理的距離など）のために `distance` という名前のフィールドを保存している場合、類似度検索後もその値が維持されるようになりました。
影響を受けるドキュメントごとに、`WARN` レベルのログエントリが出力されます。

```text
Skipping computed similarity distance for document <id> because its metadata already contains a 'distance' key
```

計算された類似度スコアは、メタデータキーが書き込まれたかどうかに関係なく、引き続き `Document.getScore()` 経由で取得できます。

##### 移行手順 {#_migration_8}

`document.getMetadata().get("distance")` から計算された類似度距離を読み取ることに依存している場合は、代わりに常に設定され `1.0 - distance`（値が高いほど類似度が高い）を返す `document.getScore()` に切り替えてください。
ドキュメントでドメイン固有のデータに `distance` を使用している場合は、競合と警告を回避するために、そのフィールドの名前変更を検討してください。

### チャットクライアント（Chat Client） {#_chat_client}

#### 新機能: 終了理由カテゴリ（Finish Reason Categories） {#_new_finish_reason_categories}

`ChatGenerationMetadata.getFinishReasonCategory()` は、プロバイダーの finish reason を `FinishReasonCategory`（`COMPLETED`、`TRUNCATED`、`TOOL_CALL`、`FILTERED`、`OTHER`、`UNSPECIFIED`）にマッピングし、`ChatResponse.hasFinishReasonCategory(…)` はレスポンスのすべての Generation をチェックします。
`getFinishReason()` は引き続きプロバイダーが使用する名前を返します。
Spring AI のチャットモデルは、独自の finish reason を分類します。
カスタム `ChatModel` は、`ChatGenerationMetadata.builder().finishReasonCategory(…)` を使用して同様の処理を行うことができます。
これが設定されていない場合、カテゴリは生の finish reason から導出されます。
[終了理由カテゴリ](../chatclient/responses.md#finish-reason-categories) を参照してください。

#### 変更点: `entity(…)` は変換できないフィルター済みレスポンスに対して `ContentFilteredException` をスロー {#_changed_entity_throws_a_contentfilteredexception_for_a_filtered_response_it_cannot_convert}

`entity(…)` が変換する Generation が `FILTERED` カテゴリで終了し（例: `content_filter`、`refusal`、`guardrail_intervened`、`SAFETY` など）、そのテキストが空であるか変換できない場合、`entity(…)` は `ContentFilteredException` をスローします。
同じケースにおいて、`responseEntity(…)` はエンティティを `null` としてレスポンスを返します。

##### 影響 {#_impact_18}

- 変換可能なフィルター済みレスポンスは、従来どおり返されます。
- 以前は、`entity(…)` はコンバーターのパースエラーで失敗するか、レスポンスにテキストがない場合に `null` を返していました。
  フィルター済みレスポンスに対してパースエラーをキャッチしたり `null` を処理したりしていたコードは、`ContentFilteredException` を受け取るようになります。
  パースエラーはその原因（cause）となります。
- 以前は、`responseEntity(…)` はパースエラーで失敗していました。
  今後は `null` エンティティを返すようになります。
- `content()`、`chatResponse()`、およびストリーミングは変更ありません。

##### 移行手順 {#_migration_9}

フィルター済みレスポンスを処理すべき場所で `ContentFilteredException` をキャッチしてください。
これには finish reason、プロバイダーが返したテキスト、およびレスポンスが含まれます。

#### 変更点: `StructuredOutputValidationAdvisor` はフィルター済みレスポンスを再試行しない {#_changed_structuredoutputvalidationadvisor_does_not_repeat_a_filtered_response}

レスポンスが検証に失敗し、かつ `FILTERED` カテゴリで終了した場合、アドバイザーはモデルに再問い合わせすることなくそのレスポンスを返します。
以前は、検証エラーを伴うリクエストを最大 `maxRepeatAttempts` 回まで繰り返していましたが、各試行とも同じように停止されていました。

### チャットメモリ（Chat Memory） {#_chat_memory}

#### 非推奨: セッションメモリの採用に伴い `ChatMemory` を非推奨化 {#_deprecated_chatmemory_in_favor_of_session_memory}

`ChatMemory` API（`ChatMemory`、`MessageWindowChatMemory`、`ChatMemoryRepository`、`InMemoryChatMemoryRepository`）、`MessageChatMemoryAdvisor`、JDBC、Cassandra、Neo4j、MongoDB、Redis のチャットメモリリポジトリおよびそれらの自動設定は、3.0.0 での削除に向けて非推奨となりました。
これらは [セッションメモリ](../memory/session/index.md) に置き換えられます。[セッションメモリへの移行](./session-memory.md) で相互のマッピングについて説明しています。
Cassandra、Neo4j、MongoDB、Redis のセッションストア、および HSQLDB、Oracle、SQL Server、SQLite のセッションダイアレクトは、非推奨モジュールが削除される 3.0.0 より前に提供される予定です。

##### 影響 {#_impact_19}

実行時には何も変更されません。非推奨となった型は 3.0.0 まで引き続き機能します。

- 会話キーは、`ChatMemory.CONVERSATION_ID` と同じ値を持つ `MemoryAdvisor.CONVERSATION_ID` に移動したため、リクエストはチャットメモリとセッションアドバイザーの両方に到達します。
- `getConversationId(context)` は `BaseChatMemoryAdvisor` から `MemoryAdvisor` に引き上げられました。`BaseChatMemoryAdvisor` がこれを継承するため、その実装を変更する必要はありません。
- `VectorStoreChatMemoryAdvisor` は非推奨ではありません。

### アドバイザー（Advisors） {#_advisors}

#### 変更点: ガードレールによる拒絶（Guardrail Refusals）のマーク付け {#_changed_guardrail_refusals_are_marked}

`SafeGuardAdvisor` の失敗レスポンスは、`GuardrailRefusal.FINISH_REASON` の finish reason（`guardrailRefusal`）を伴い、ガードレールによる拒絶としてマークされるようになりました。
`GuardrailRefusal.isRefusal(chatResponse)` でこのような返答をモデルの回答と判別でき、独自のガードレールアドバイザー内で `GuardrailRefusal.generation(text)` を使用して構築できます。
[アドバイザー](../advisors/index.md) を参照してください。

##### 影響 {#_impact_20}

失敗レスポンスのテキスト、ならびに `content()`、`chatResponse()`、`stream()` の結果は以前と同じです。

- `ChatClient.entity(…)` は、以前は失敗レスポンスを出力コンバーターに渡していた箇所で、拒絶情報を含む `GuardrailRefusalException` をスローするようになりました。
  これは `ContentFilteredException` です。
  デフォルトの JSON コンバーターではその変換が失敗していたため、例外の型が変わります。
  `ListOutputConverter` などのプレーンテキストを受け入れるコンバーターでは、以前は変換された失敗レスポンスが返されていましたが、今後は例外がスローされます。
- `ChatClient.responseEntity(…)` は、変換の代わりに `null` エンティティを持つレスポンスを返します。
- `StructuredOutputValidationAdvisor` は、検証を行ったりモデルに再問い合わせしたりすることなく、拒絶をそのまま返します。
- `SemanticCacheAdvisor` は拒絶をキャッシュしません。
- 以前は失敗レスポンスに finish reason がありませんでした。
  ストリームでは、`BaseAdvisor` をベースに構築されたアドバイザーは finish reason を持つレスポンスに対して `after` ステップを実行するため、チェーン内で `SafeGuardAdvisor` より前にあるアドバイザーは、通常の呼び出しですでにそうであったように、拒絶に対してそれを実行するようになります。

##### 移行手順 {#_migration_10}

チェーンに `SafeGuardAdvisor` が含まれている場合は、`entity(…)` の周りで `GuardrailRefusalException` をキャッチし、`getRefusal()` で拒絶内容を読み取ってください。
例外を発生させずに拒絶を取得するには、`responseEntity(…)` を使用してください。

### モダン MCP サーバー {#_modern_mcp_server}

#### 変更点: コンバージョン（Completions）は各プロンプトまたはテンプレートに所属 {#upgrading-modern-mcp-completions}

Spring AI 2.1.0-RC2 では、モダン MCP サーバー（`spring.ai.mcp.server.protocol=MODERN`）は独立した `List<SyncCompletionRegistration>` Bean および `McpSyncCompletionRepository` から補完（completions）を提供していました。
これらは両方とも削除され、補完は各プロンプトまたはリソーステンプレートに属するようになりました。
[Completions](../mcp/server/modern.md#_completions) を参照してください。

##### 移行手順 {#_migration_11}

- プログラムによる補完を、プロンプトまたはテンプレート上の `withCompletionHandler` に移動してください。
- `SyncResourceTemplateRegistration` は、SDK の `McpSyncResourceTemplate` を保持するようになりました。
  その `of(…)` ファクトリは変更されていませんが、アクセサーは `template()` となり、その `definition()` が以前 `resourceTemplate()` が返していた `ResourceTemplate` になります。また、正規コンストラクターは SDK のテンプレートを受け取ります。