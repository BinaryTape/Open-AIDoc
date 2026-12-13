---
title: "アップグレードノート"
---

# アップグレードノート {#_title}

## 2.1.0 へのアップグレード {#upgrading-to-2-1-0}

### ディシジョンモデル {#_decision_models}

#### 新機能: `DecisionModel` API {#_new_decisionmodel_api}

`org.springframework.ai.decision` に追加された新しい `DecisionModel` API は、Yes/No、複数カテゴリのいずれか、スケール上のレベルといった既知の結果セットの中から選択し、各結果の可能性（尤度）をレポートします。
他のモデル API と同様の構成に従っており、`DecisionPrompt` を入力すると `DecisionResponse` が出力され、`DecisionOptions` で呼び出しを調整します。
3 つの実装が利用可能です。

- `OpenAiDecisionModel`: OpenAI Decisions API をバックエンドとし、OpenAI スターターによって `spring.ai.openai.decision` 配下に自動構成されます。
  [OpenAI Decision Models](./api/decision/openai-decision.md) を参照してください。
- `OllamaDecisionModel`: `spring-ai-systemone` の `SystemOneClient` を介して Ollama の `/v1/systemone` エンドポイントをバックエンドとし、Ollama スターターによって `spring.ai.ollama.decision` 配下に自動構成されます。デフォルトモデルは `d1-omni:600m` で、起動時にディシジョンモデルをプルするための `spring.ai.ollama.init.decision` が用意されています。
  [Ollama Decision Models](./api/decision/ollama-decision.md) を参照してください。
- `SystemOneDecisionModel`: `/v1/systemone` エンドポイント向けに設計されており、`spring-ai-systemone` モジュール内のプロトコルの `SystemOneClient` を備え、TypeSafe、Laya、llmman、Ollama、およびその他の互換推論サービスで使用できます。`spring-ai-starter-model-systemone` スターターによって `spring.ai.systemone` 配下に自動構成されます。
  [System One Decision Models](./api/decision/systemone-decision.md) を参照してください。

ディシジョンモデルは `decision` オペレーション名でオブザーブ（監視）され、新しい `spring-ai-autoconfigure-model-decision-observation` モジュールによりトークン使用量のメトリクスが追加されます。
[Decision Models](./api/decision.md) を参照してください。

### メッセージパーツ {#_message_parts}

#### 新機能: `AssistantMessage` および `UserMessage` での順序付き `MessagePart` コンテンツ {#_new_ordered_messagepart_content_on_assistantmessage_and_usermessage}

`AssistantMessage` と `UserMessage` は、コンテンツを順序付きの `MessagePart` エントリのリスト（`TextPart`、`ReasoningPart`、`ToolCallPart`、`ToolResultPart`、`MediaPart`、`UnknownPart`）として保持するようになり、`getParts()` 経由で利用できます。
`getText()`、`getMedia()`、`getToolCalls()`、および新しい `getReasoning()` は、これらのパーツに対するビューとなります。
[Message Parts](./api/chatmodel.md#message-parts) を参照してください。

##### 影響 {#_impact}

コンストラクタおよび既存のビルダーメソッドは引き続き機能し、パーツをテキスト、ツール呼び出し、メディアの順序で生成するため、コードの変更は不要です。

- `getMedia()` および `getToolCalls()` は変更不可な（unmodifiable）リストを返します。返されたリストを変更するのではなく、ビルダー経由でメディアやツール呼び出しを追加してください。
- 両方のメッセージタイプの `equals()` および `hashCode()` はパーツを比較するため、メディアも等価性の評価に含まれるようになりました。`Media` は id、MIME タイプ、データに対する値の等価性を獲得しました（名前はデフォルトでランダム値になるため除外されます）。
- パーツが存在するもののテキストパーツがないメッセージの場合、テキストは空（empty）になります。`getText()` が `null` になるのは、パーツが一切存在しないメッセージの場合のみです。
- 例えば `mutate()` によって返されるような、すでにパーツを保持しているビルダーでは、従来のセッターは追加するのではなく、該当するタイプのパーツをインプレースで置き換えます。`content(…)` はテキストパーツを、`toolCalls(…)` はツール呼び出しパーツを、`media(…)` はメディアパーツを、`ToolResponseMessage` の `responses(…)` はツール結果パーツを置き換えます。
  既存のテキストパーツを維持したまま末尾に新しいパーツを追加するには、代わりに `part(TextPart.of(…))` を使用してください。

##### 非推奨 {#_deprecated}

以下は 1 リリース分の間は書き込みまたは受け入れが維持されますが、その後に削除されます。

- AbstractMessage のすべてのサブクラスにおける protected な `textContent` フィールドは維持されますが、`getText()` 経由でアクセスする必要があります。
- `AssistantMessage` および `UserMessage` の protected な `media` フィールド。これを読み取るサブクラスのために維持されます。
- `ToolResponseMessage` の protected な `responses` フィールド。これを読み取るサブクラスのために維持されます。

#### 新機能: パーツのストリーミングコントラクト {#_new_streaming_contract_for_parts}

ストリーミングされるチャンクは、インデックス付きの部分パーツ（`StreamingParts`）とレスポンス ID を保持し、`MessageAggregator` がそれらから完全なパーツを再構築します。
`getText()` のみを読み取る生の `ChatModel.stream()` サブスクライバーは、これまでとまったく同じようにテキストの差分を確認できます。
Reasoning（推論）の差分は、`ReasoningPart` にテキストを保持するようになりました。

##### 影響 {#_impact_2}

ストリーミングされるチャンクのテキストが `null` になることはないため、`map(AssistantMessage::getText).collect(Collectors.joining())` は引き続き機能します。
API がツール呼び出し引数をストリーミングするチャットモデル（Anthropic、OpenAI Chat Completions および Responses、Bedrock Converse、DeepSeek）は、これまでと同様に完全な呼び出しが 1 回到着する前に、部分的な `ToolCallPart` を保持するチャンクとして各引数の差分を発行します。
部分的な `ToolCallPart` は完全なツール呼び出しではありません。`getToolCalls()` や `hasToolCalls()` はこれをスキップするため実行は行われず、`MessageAggregator` もスキップするためチャットメモリに永続化されることはありません。
`ChatClient` は UI が進行中の呼び出しを表示できるようにこれらのチャンクをパススルーします。テキストを含まないため、`.stream().content()` に影響はありません。
[Streaming Tool Call Arguments](./api/tools.md#streaming-tool-call-arguments) を参照してください。

2.1.0-M1 および 2.1.0-RC1 では、`MessageAggregator` は部分的な `ToolCallPart` の引数をその呼び出しに追加していました。
現在はスキップするようになったため、ツール呼び出しを部分的な `ToolCallPart` としてのみストリーミングするカスタムチャットモデルは、そのツール呼び出しを含まないメッセージへと集約されます。
そのようなチャットモデルは、組み込みのチャットモデルと同様に、差分と同じインデックスで完全な `ToolCallPart` も発行する必要があります。

### Anthropic {#_anthropic}

#### 変更: Anthropic Java SDK 3.x {#_changed_anthropic_java_sdk_3_x}

Anthropic モジュールは Java SDK `3.4.0` および API バージョン `2026-10-21` を使用するようになりました。
明示的なデフォルト値を含め、モデルのデフォルトおよびリクエストオプションから `temperature`、`topP`、`topK` を削除してください。
レガシーな `.options` エイリアスを含め、`spring.ai.anthropic.chat.temperature`、`spring.ai.anthropic.chat.top-p`、`spring.ai.anthropic.chat.top-k` を削除してください。
保持されている Java メソッドと Boot プロパティは `2.1.0` から非推奨となりました。レガシーエイリアスは `2.0.0` から引き続き非推奨です。
モデルのデフォルトおよびリクエストオプション内のサンプリング値は破棄され、`WARN` メッセージがログに出力されます。

API キーは `X-Api-Key` の代わりに `Authorization: Bearer` を使用するようになりました。
以前のヘッダーに依存しているプロキシ、インターセプター、ヘッダーの許可リストを更新してください。
詳細については、[Anthropic Java SDK 3.x migration](./api/chat/anthropic-migration.md#anthropic-sdk-3) を参照してください。

#### 変更: Thinking は単一 Generation の `ReasoningPart` として返却 {#_changed_thinking_is_returned_as_reasoningparts_of_a_single_generation}

`AnthropicChatModel` はレスポンスのすべてのコンテンツブロックを、ブロック順に 1 つの `MessagePart` にマッピングします。thinking（思考）および編集済み（redacted）thinking は、シグネチャまたは編集済みブロックデータをペイロードに保持する `ReasoningPart` になり、Spring AI がまだモデル化していないブロック（サーバーツール使用、サーバーツール結果、コンテナアップロード）は破棄されずに `UnknownPart` になります。
アシスタントメッセージはパーツ順に Anthropic にリプレイされるため、署名付きの thinking ブロックはそれが正当化したツール呼び出しの前に留まり、サーバーツールのブロックは到着時と同じ JSON として返送されます。他のプロバイダーによって生成された reasoning および `UnknownPart` はリプレイされません。
[Response Structure](./api/chat/anthropic-chat.md#_response_structure) を参照してください。

##### 影響 {#_impact_3}

- 非ストリーミングレスポンスは単一の `Generation` を持ちます。独立した thinking および redacted thinking の generation はなくなりました。
  reasoning は `getResult().getOutput().getReasoning()` から読み取ってください。
- パッケージプライベートな `AnthropicChatModel.AnthropicAssistantMessage` は、`anthropicThinkingContents` メタデータエントリとともに削除されました。
  以前のバージョンで書き込まれたチャットメモリから復元されたメッセージは、リプレイ時に thinking ブロックを失います。
- 非ストリーミングレスポンスでは `signature` および `data` メタデータキーは設定されなくなりました。
- 編集済み thinking の `ReasoningPart` にはテキストがありません。そのペイロード種別は `AnthropicChatModel.PAYLOAD_REDACTED_THINKING` です。

##### 非推奨 {#_deprecated_2}

ストリーミングされるチャンクは、1 リリースの間は引き続き `thinking`（`AnthropicChatModel.THINKING_METADATA_KEY`）、`thinkingText`（`AnthropicChatModel.THINKING_TEXT_METADATA_KEY`）、`signature`、`data` メタデータキーを保持します。代わりにチャンクのパーツを読み取ってください。

### Google GenAI {#_google_genai}

#### 変更: 候補ごとに 1 つの `Generation`、順序付きメッセージパーツを使用 {#_changed_one_generation_per_candidate_with_ordered_message_parts}

`GoogleGenAiChatModel` はレスポンスの候補（candidate）ごとに 1 つの `Generation` を返すようになりました。そのメッセージは Gemini のパーツを順序どおりに保持します。thoughts（思考）は `ReasoningPart`、テキストは `TextPart`、関数呼び出しは `ToolCallPart`、インラインデータは `MediaPart`、サーバー側のツール呼び出しとレスポンス、実行可能コード、コード実行結果、ファイルデータは `UnknownPart` になります。
各 thought のシグネチャはそれを運んだパーツの `OpaquePayload` であり、同じパーツ上でリプレイされます。
[Message Parts](./api/chat/google-genai-chat.md#message-parts) を参照してください。

##### 影響 {#_impact_4}

- `includeThoughts` が有効な場合でも、thoughts は `isThought` メタデータキーでフラグ付けされた個別の generation ではなくなり、関数呼び出し候補が thought、ツール呼び出し、回答 generation に分割されることもなくなりました。
  `getResult()` は候補全体となるため、`ChatClient…content()` は最初の thought ではなく回答を返します。
  thoughts は `AssistantMessage.getReasoning()` で読み取ってください。
- 同じ候補内で関数呼び出しに先行するテキストは、メッセージテキストの一部となります。
- サーバー側のツールパーツ、実行可能コード、コード実行結果は、破棄されるのではなく、メッセージがリプレイされる際に Gemini に返送されます。
- ストリーミングされるチャンクは、上記のストリーミングコントラクトで説明されているように、レスポンス ID とインデックス付きの部分パーツを保持します。

##### 移行 {#_migration}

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

##### 削除 {#_removed}

- 2.0.x 系列で追加された `GoogleGenAiChatModel.THOUGHT_METADATA_KEY` と、それが指定していた `isThought` メタデータキーは削除されました。
  2.0.x で書き込まれたチャットメモリから復元されたメッセージなど、このキーをまだ保持しているアシスタントメッセージは、Gemini に thought としてリプレイされなくなります。そのテキストはプレーンテキストとして送信され、Gemini はそれを受け入れます。

##### 非推奨 {#_deprecated_3}

- `thoughtSignatures` メッセージメタデータリストは引き続き書き込まれ、パーツがシグネチャを保持していないメッセージのシグネチャをリプレイするために使用されますが、パーツのペイロードが信頼できる唯一の情報源（source of truth）です。

### OpenAI Chat Completions {#_openai_chat_completions}

#### 変更: `OpenAiChatModel` はメッセージパーツからメッセージを構築 {#_changed_openaichatmodel_builds_its_messages_from_message_parts}

`OpenAiChatModel` は Chat Completions レスポンスの各 choice を順序付きメッセージパーツにマッピングします。OpenAI 互換サーバーの `reasoning_content`（または `reasoning`）フィールドは `ReasoningPart` に、コンテンツは `TextPart` に、各関数ツール呼び出しは `ToolCallPart` に、音声出力は `MediaPart` になります。
`extra_content` 内の Gemini thought シグネチャなど、サーバーがツール呼び出しで返す追加フィールドは、その `ToolCallPart` の `OpaquePayload`（プロバイダー: `OpenAiChatModel.CHAT_COMPLETIONS_PROVIDER`、種別: `OpenAiChatModel.PAYLOAD_TOOL_CALL_ADDITIONAL_PROPERTIES`）になります。
アシスタントメッセージはそのパーツからリプレイされ、ユーザーメッセージパーツはその順序どおりに送信されるため、テキストとメディアを交互に配置できます。
[Message Parts](./api/chat/openai-chat.md#message-parts) を参照してください。

##### 影響 {#_impact_5}

- ツール呼び出しのみの choice は、空の `TextPart` を保持しなくなりました。`getText()` は引き続き空文字列を返します。
- ペイロードを持たない reasoning パーツは、`OpenAiResponsesChatModel` が暗号化されたコンテンツを持たない reasoning アイテム（Responses 互換サーバーの背後にある `gpt-oss` などから）に対して返す reasoning テキストなど、他のチャットモデルによって生成されたものを含め、`reasoning_content` としてリプレイされます。
  別のプロバイダーによって署名された reasoning はリプレイされず、それらを保持するメッセージの reasoning も一切リプレイされません。
  `reasoning_content` を拒否するサーバーの場合は、`replayReasoningContent` を `false` に設定してください。
- ストリーミングされるチャンクは、上記のストリーミングコントラクトで説明されているように、インデックス付きの部分 reasoning およびテキストパーツを保持します。
- 1 ターンのツール呼び出しの差分と並行して、またはその後にサーバーがストリーミングするテキストは、最初のフラグメントで切り詰められなくなりました。

##### 非推奨 {#_deprecated_4}

以下のメッセージメタデータキーは、1 リリースの間は引き続き書き込まれ、パーツが値を保持していない場合のリプレイ時に読み取られます。代わりにパーツを読み取ってください。

- `reasoningContent`: `AssistantMessage.getReasoning()` を使用してください。
  ストリーミングチャンク上では、差分ではなくこれまでに蓄積された reasoning が保持されます。
- `openai.tool_calls.additional_properties`: `ToolCallPart` のペイロードを使用してください。

#### 変更: API が定義していない Finish Reason を保持 {#_changed_a_finish_reason_that_the_api_does_not_define_is_kept}

OpenAI 互換プロバイダーは、`eos` など、OpenAI API が定義していない finish reason（終了理由）を送信する場合があります。
以前の `OpenAiChatModel` はこれに対して `null` を報告していました。
`ChatGenerationMetadata.getFinishReason()` は送信された値をそのまま返すようになりました。
API が定義している finish reason については、従来どおり `STOP` などの名前で報告されます。

### DeepSeek {#_deepseek}

#### 変更: `DeepSeekChatModel` はメッセージパーツからメッセージを構築 {#_changed_deepseekchatmodel_builds_its_messages_from_message_parts}

`DeepSeekChatModel` は各 choice を順序付きメッセージパーツにマッピングします。`reasoning_content` は `ReasoningPart` に、コンテンツは `TextPart` に、各ツール呼び出しは `ToolCallPart` になります。
アシスタントメッセージはそのパーツからリプレイされ、チャットのプレフィックス補完フラグは新しい `DeepSeekChatModel.PREFIX_METADATA_KEY`（`deepseek.prefix`）メタデータエントリとなるため、プレーンな `AssistantMessage` で両方を保持できます。
[Message Parts](./api/chat/deepseek-chat.md#message-parts) を参照してください。

##### 影響 {#_impact_6}

- ツール呼び出しのみの choice は、空の `TextPart` を保持しなくなりました。`getText()` は空文字列を返します。
- コンテンツを一切持たない choice は、`null` ではなく空のテキストを持ちます。
- ストリーミングレスポンスで reasoning が保持されるようになりました。集約されたメッセージは `ReasoningPart` を保持し、DeepSeek のドキュメントでツールを伴うリクエストのすべてのアシスタントメッセージに対して思考モードで必須とされている `reasoning_content` としてリプレイされます。
- 以前のアシスタントメッセージ（ストリーミングされたものを含む）の reasoning は、API では無視されるものの、ツールを持たないリクエストでも `reasoning_content` として送信されます。
- ツール呼び出しと同じストリーミングチャンクで送信された reasoning（DeepSeek は通常ツール呼び出しの前にストリーミングします）は、最後のフラグメントで切り詰められなくなりました。
- プレフィックスフラグは、プロンプトの最後のメッセージでのみ受け入れられます。

##### 非推奨 {#_deprecated_5}

`DeepSeekAssistantMessage` は削除に向けて非推奨となりました。
`DeepSeekChatModel` は引き続きこれを返すため、既存のキャストは動作し続け、そのアクセサーはプレーンな `AssistantMessage` の状態に対するビューとなります。

- `getReasoningContent()` は `ReasoningPart` のテキストを結合し、ビルダーの `reasoningContent(…)` はそれらを置き換えます。代わりに `AssistantMessage.getReasoning()` を使用してください。
  `setReasoningContent(…)` は不変パーツを変更できません。`getReasoningContent()` が返す内容とリプレイされる内容をオーバーライドし、`copy()` または `mutate()` はそのオーバーライドを新しいメッセージの reasoning パーツに変換します。
- `getPrefix()`、`setPrefix(…)`、およびビルダーの `prefix(…)` は `DeepSeekChatModel.PREFIX_METADATA_KEY` メタデータエントリの読み書きを行います。代わりにそのエントリを設定してください。

##### 削除 {#_removed_2}

2.0.0 以降非推奨だった `DeepSeekAssistantMessage.prefixAssistantMessage(…)` ファクトリメソッドは削除されました。

##### 移行 {#_migration_2}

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

プレフィックスメッセージの reasoning コンテンツは、例えば `AssistantMessage.builder().part(ReasoningPart.of(…))` などを使用して `ReasoningPart` として追加してください。

#### 変更: `DeepSeekChatModel` は `DeepSeekApi.chatCompletionStreamRaw` を介してストリーミング {#_changed_deepseekchatmodel_streams_through_deepseekapi_chatcompletionstreamraw}

`DeepSeekChatModel` は新しい `DeepSeekApi.chatCompletionStreamRaw` を介してストリーミングを行うようになりました。これにより、サーバーが送信したとおりのチャンクが返されるため、ツール呼び出し引数の差分をストリーミングできます。
`DeepSeekApi.chatCompletionStream` は引き続きツール呼び出しのチャンクをマージしますが、`DeepSeekChatModel` では使用されなくなりました。

##### 影響 {#_impact_7}

`chatCompletionStream` をオーバーライドしている `DeepSeekApi` のサブクラスは、`DeepSeekChatModel` から呼び出されなくなります。
`chatCompletionStream` のみをスタブしているテストモックは `chatCompletionStreamRaw` から `null` を返し、ストリーミングは `NullPointerException` で失敗します。

##### 移行 {#_migration_3}

`chatCompletionStream` の代わりに `chatCompletionStreamRaw` をオーバーライドまたはスタブしてください。

### OpenAI Service Connections {#_openai_service_connections}

#### 新機能: `OpenAiConnectionDetails` {#_new_openaiconnectiondetails}

OpenAI の自動構成は、Spring Boot の `ConnectionDetails` Bean である `OpenAiConnectionDetails` を介してベース URL と API キーを解決するようになりました。
デフォルトでは、この Bean は `spring.ai.openai.base-url` および `spring.ai.openai.api-key` プロパティをバックエンドとするため、既存の設定は引き続き機能します。
独自の `OpenAiConnectionDetails` Bean を宣言するとこれら 2 つのプロパティよりも優先されますが、`spring.ai.openai.chat.base-url` や `spring.ai.openai.chat.api-key` などのモデルレベルのオーバーライドは引き続き最優先されます。
これは、例えば Testcontainers や Docker Compose 経由でコンテナ内で実行されている OpenAI 互換サーバーに OpenAI モデルを向けるためのフックとなります。
[Connection Details](./api/chat/openai-chat.md#_connection_details) を参照してください。

### Bedrock Converse {#_bedrock_converse}

#### 変更: レスポンスは順序付き `MessagePart` の単一 Generation {#_changed_a_response_is_a_single_generation_of_ordered_messageparts}

`BedrockProxyChatModel` はレスポンスのすべてのコンテンツブロックを、ブロック順に 1 つの `MessagePart` にマッピングします。テキストは `TextPart` に、ツール使用は `ToolCallPart` に、署名付きまたは編集済みの reasoning はシグネチャまたは Base64 エンコードされた編集済みコンテンツをペイロードに保持する `ReasoningPart` になります。
アシスタントメッセージはパーツ順に Bedrock にリプレイされ、`UserMessage` のパーツはその順序どおりに送信されるため、テキストとメディアを交互に配置できます。
ストリーミングレスポンスは、以前は破棄されていた reasoning を保持するようになったため、extended thinking を伴うストリーミングツールのループでも reasoning がリプレイされます。
[Reasoning](./api/chat/bedrock-converse.md#_reasoning) を参照してください。

##### 影響 {#_impact_8}

- 非ストリーミングレスポンスは単一の `Generation` を持ちます。
  以前は複数のテキストブロックを持つレスポンス、またはテキストとツール使用を持つレスポンスでは、テキストブロックごとに 1 つの generation に加えてツール呼び出し用に 1 つの generation が生成されていました。結合されたテキストは `getResult().getOutput().getText()` から、ツール呼び出しは `getResult().getOutput().getToolCalls()` から読み取ってください。
- パッケージプライベートな `BedrockAssistantMessage` および `BedrockReasoningContent` は削除されました。
  reasoning は `getResult().getOutput().getReasoning()` から読み取ってください。
- 例えば OpenAI gpt-oss モデルなどによってシグネチャなしで返された reasoning は、その `ReasoningPart` が `bedrock` に設定された `provider` 属性（`MessagePart.PROVIDER_ATTRIBUTE`）を保持している場合にのみリプレイされます。そのため、会話履歴がパーツ属性なしで保存または再構築された場合は失われます。別のプロバイダーによって生成された署名なしの reasoning はリプレイされません。
- ストリーミングされるテキストの差分は、インデックス付きの部分 `TextPart` にテキストを保持するようになりました。各チャンクの `getText()` は以前と同じ差分を返します。
- ストリームは、reasoning の差分、reasoning シグネチャ、および編集済み reasoning 用に追加のチャンクを発行するようになりました。
  これらは空の `getText()` を持ち、ツール呼び出しを含まないため、チャンクをカウントしたり、すべてのチャンクを回答テキストとして扱ったりするコードではそれらが検出されます。

#### `BedrockChatOptions.requestParameters` が `Map<String, Object>` に拡張 {#_bedrockchatoptions_requestparameters_widened_to_map}

`BedrockChatOptions.requestParameters`（およびその Spring Boot プロパティの鏡となる `BedrockConverseProxyChatProperties.requestParameters`）は、`Map<String, String>` から `Map<String, Object>` に拡張されました。
これにより、Bedrock Converse の `additionalModelRequestFields` を介して渡される Anthropic の `output_config` のような、構造化されたプロバイダー固有のフィールドに必要なネストされたマップやリストを値として使用できるようになります。

##### 影響 {#_impact_9}

これは、この API に割り当てられた、またはこの API から読み取られた明示的な型指定の `Map<String, String>` 変数を保持する呼び出し元にとって、ソースレベルの破壊的変更となります。
インラインのマップリテラルや、すでに `Map<String, Object>`（または `var`）を使用している呼び出し元は影響を受けません。

##### 移行 {#_migration_4}

明示的に型指定された `Map<String, String>` 変数を `Map<String, Object>` に変更してください。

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
マップのキーはリテラルとしてバインドされます。プロバイダーの正確なフィールド名を使用してください（例: `output-config` ではなく `output_config`）。
:::

### Mistral AI {#_mistral_ai}

#### 変更: `MistralAiChatModel` はメッセージパーツからメッセージを構築 {#_changed_mistralaichatmodel_builds_its_messages_from_message_parts}

`MistralAiChatModel` はレスポンスのすべてのコンテンツチャンクを、チャンク順に 1 つの `MessagePart` にマッピングします。thinking は `ReasoningPart` に、テキストは `TextPart` に、引用参照や画像チャンクは `UnknownPart` になり、ツール呼び出しは `ToolCallPart` として続きます。
Mistral の reasoning またはその他の Mistral チャンクを保持するアシスタントメッセージは、パーツ順にコンテンツチャンクとしてリプレイされるため、Mistral が推奨するように、reasoning モデルはその thinking を取得し直します。
メディアを含む `UserMessage` のパーツはその順序どおりに送信されるため、テキストと画像を交互に配置できます。
[Reasoning Content](./api/chat/mistralai-chat.md#_reasoning_content) を参照してください。

##### 影響 {#_impact_10}

- `getText()` はレスポンスのテキストチャンクを区切り文字なしで結合します。以前はプラットフォームの改行コードで結合していたため、引用の前後でテキストが分割されていました。
- ストリーミングされるチャンクは、`ChatResponseMetadata` にレスポンス ID とモデルを常に保持するようになりました。使用量のないチャンクは空の使用量を報告します。
- reasoning は、その `ReasoningPart` が `mistral_ai` に設定された `provider` 属性（`MessagePart.PROVIDER_ATTRIBUTE`）を保持している場合にのみリプレイされます。そのため、会話履歴がパーツ属性なしで保存または再構築された場合は失われます。
- 以前のバージョンによって構築されたものなど、reasoning パーツを持たないアシスタントメッセージでは、`thinking_content` メタデータキー配下の thinking が thinking チャンクとしてリプレイされます。以前のバージョンでは thinking は一切返送されませんでした。
- メディアを含む `UserMessage` は、テキストがない場合に空のテキストチャンクを送信しなくなりました。
- `MistralAiApi.ChatCompletionMessage.ThinkChunk` に `signature` コンポーネントが追加されました。レコードパターンでこれを分解（デコンストラクト）するコードには、このコンポーネントを追加する必要があります。

##### 非推奨 {#_deprecated_6}

- `MistralAiChatModel.THINKING_CONTENT_METADATA`: reasoning は `getResult().getOutput().getReasoning()` から読み取ってください。
  このメタデータエントリは引き続き書き込まれますが、リプレイ時には reasoning パーツを持たないアシスタントメッセージからのみ読み取られます。

### PgVector ストア {#_pgvector_store}

#### `distance` は `PgVectorStore` の予約済みメタデータキー {#_distance_is_a_reserved_metadata_key_in_pgvectorstore}

`PgVectorStore` は計算された類似度距離を、返される各ドキュメントのメタデータに `distance` キー（`DocumentMetadata.DISTANCE` 経由）で書き込みます。
以前は、保存されたドキュメントのメタデータ内にすでに `distance` キーが含まれていた場合、計算された値によって暗黙的に上書きされていました。
これは修正され、保存された値が保持されるようになり、衝突が検出された際には警告がログ出力されます。

##### 影響 {#_impact_11}

ドキュメントがドメイン固有のデータ（地理的な距離など）のために `distance` という名前のフィールドを保存している場合、その値は類似度検索後も維持されるようになりました。
影響を受けるドキュメントごとに `WARN` レベルのログエントリが出力されます。

```text
Skipping computed similarity distance for document <id> because its metadata already contains a 'distance' key
```

メタデータキーが書き込まれたかどうかに関係なく、計算された類似度スコアは引き続き `Document.getScore()` 経由で取得できます。

##### 移行 {#_migration_5}

`document.getMetadata().get("distance")` から計算された類似度距離を読み取ることに依存している場合は、代わりに `document.getScore()` に切り替えてください。これは常に設定されており、`1.0 - distance` を返します（高いほど類似度が高いことを意味します）。
ドキュメントでドメイン固有のデータに `distance` を使用している場合は、衝突と警告を回避するためにそのフィールドの名前を変更することを検討してください。

### Chat Client {#_chat_client}

#### 新機能: Finish Reason Categories {#_new_finish_reason_categories}

`ChatGenerationMetadata.getFinishReasonCategory()` はプロバイダーの finish reason を `FinishReasonCategory`（`COMPLETED`、`TRUNCATED`、`TOOL_CALL`、`FILTERED`、`OTHER`、`UNSPECIFIED`）にマッピングし、`ChatResponse.hasFinishReasonCategory(…)` はレスポンスのすべての generation をチェックします。
`getFinishReason()` は引き続きプロバイダーが使用する名前を返します。
Spring AI のチャットモデルは独自の finish reason を分類します。
カスタム `ChatModel` は `ChatGenerationMetadata.builder().finishReasonCategory(…)` を使用して同様の処理を行うことができます。
これが設定されていない場合、カテゴリは生の finish reason から導出されます。
[Finish Reason Categories](./api/chatclient.md#finish-reason-categories) を参照してください。

#### 変更: `entity(…)` は変換できないフィルタリングされたレスポンスに対して `ContentFilteredException` をスロー {#_changed_entity_throws_a_contentfilteredexception_for_a_filtered_response_it_cannot_convert}

`entity(…)` が変換する generation が `FILTERED` カテゴリ（`content_filter`、`refusal`、`guardrail_intervened`、`SAFETY` など）で終了し、そのテキストが空であるか変換できない場合、`entity(…)` は `ContentFilteredException` をスローします。
同じケースにおいて、`responseEntity(…)` はエンティティを `null` としてレスポンスを返します。

##### 影響 {#_impact_12}

- 変換可能なフィルタリングされたレスポンスは、従来どおり返されます。
- 以前は、`entity(…)` はコンバーターのパースエラーで失敗するか、レスポンスにテキストがない場合に `null` を返していました。
  フィルタリングされたレスポンスに対してパースエラーをキャッチしたり `null` を処理したりしていたコードは、`ContentFilteredException` を受け取るようになります。
  パースエラーはその原因（cause）となります。
- 以前は、`responseEntity(…)` はパースエラーで失敗していました。
  現在は `null` エンティティを返すようになりました。
- `content()`、`chatResponse()`、およびストリーミングは変更ありません。

##### 移行 {#_migration_6}

フィルタリングされたレスポンスを処理する必要がある場所で `ContentFilteredException` をキャッチしてください。
これには finish reason、プロバイダーが返したテキスト、およびレスポンスが保持されます。

#### 変更: `StructuredOutputValidationAdvisor` はフィルタリングされたレスポンスを再試行しない {#_changed_structuredoutputvalidationadvisor_does_not_repeat_a_filtered_response}

レスポンスがバリデーションに失敗し、かつ `FILTERED` カテゴリで終了した場合、アドバイザーはモデルに再問い合わせすることなくレスポンスを返します。
以前は、最大 `maxRepeatAttempts` 回までバリデーションエラーを付加してリクエストを再試行していましたが、各試行は同じように停止していました。

### チャットメモリ {#_chat_memory}

#### 非推奨: セッションメモリの採用に伴い `ChatMemory` を非推奨化 {#_deprecated_chatmemory_in_favor_of_session_memory}

`ChatMemory` API（`ChatMemory`、`MessageWindowChatMemory`、`ChatMemoryRepository`、`InMemoryChatMemoryRepository`）、`MessageChatMemoryAdvisor`、JDBC、Cassandra、Neo4j、MongoDB、Redis のチャットメモリリポジトリおよびそれらの自動構成は、3.0.0 での削除に向けて非推奨となりました。
これらは [Session memory](./api/session.md) に置き換えられます。[Migrating to Session Memory](./api/chat-memory.md#chat-memory-migration) に相互のマッピングが記載されています。
非推奨のモジュールが削除される 3.0.0 より前に、Cassandra、Neo4j、MongoDB、Redis 向けのセッションストア、および HSQLDB、Oracle、SQL Server、SQLite 向けのセッションダイアレクトが予定されています。

##### 影響 {#_impact_13}

実行時の動作に変更はありません。非推奨の型は 3.0.0 まで引き続き機能します。

- 会話キーは `MemoryAdvisor.CONVERSATION_ID` に移動し、`ChatMemory.CONVERSATION_ID` と同じ値を持つため、リクエストはチャットメモリとセッションアドバイザーの両方に到達します。
- `getConversationId(context)` は `BaseChatMemoryAdvisor` から `MemoryAdvisor` に引き上げられました。`BaseChatMemoryAdvisor` はこれを継承するため、その実装に変更は不要です。
- `VectorStoreChatMemoryAdvisor` は非推奨ではありません。

### アドバイザー {#_advisors}

#### 変更: ガードレールの拒絶（Refusal）をマーク {#_changed_guardrail_refusals_are_marked}

`SafeGuardAdvisor` の失敗レスポンスは、`GuardrailRefusal.FINISH_REASON` finish reason（`guardrailRefusal`）を伴い、ガードレールによる拒絶（refusal）としてマークされるようになりました。
`GuardrailRefusal.isRefusal(chatResponse)` はモデルの回答とこのような返答を区別し、独自のガードレールアドバイザー内で `GuardrailRefusal.generation(text)` を使用して構築できます。
[Advisors](./api/advisors.md) を参照してください。

##### 影響 {#_impact_14}

失敗レスポンスのテキスト、ならびに `content()`、`chatResponse()`、`stream()` の結果は以前と同じです。

- `ChatClient.entity(…)` は、以前は失敗レスポンスを出力コンバーターに渡していた箇所で、拒絶情報を保持する `GuardrailRefusalException` をスローするようになりました。
  これは `ContentFilteredException` です。
  デフォルトの JSON コンバーターではその変換に失敗していたため、例外の型が変更されます。
  `ListOutputConverter` などのプレーンテキストを受け入れるコンバーターでは、呼び出しによって変換された失敗レスポンスが返されていましたが、現在は例外がスローされます。
- `ChatClient.responseEntity(…)` は、変換結果の代わりに `null` エンティティを持つレスポンスを返します。
- `StructuredOutputValidationAdvisor` は拒絶をそのまま返し、バリデーションを行ったりモデルに再問い合わせしたりすることはありません。
- `SemanticCacheAdvisor` は拒絶をキャッシュしません。
- 以前は失敗レスポンスに finish reason がありませんでした。
  ストリームにおいて、`BaseAdvisor` をベースに構築されたアドバイザーは finish reason を持つレスポンスに対して `after` ステップを実行するため、チェーン内で `SafeGuardAdvisor` より前にあるアドバイザーは、通常の呼び出しですでにそうであったように、拒絶に対してそれを実行するようになりました。

##### 移行 {#_migration_7}

チェーン内に `SafeGuardAdvisor` がある場合は、`entity(…)` の周囲で `GuardrailRefusalException` をキャッチし、`getRefusal()` で拒絶内容を読み取ってください。
例外を発生させずに拒絶を取得するには、`responseEntity(…)` を使用します。

### モダン MCP サーバー {#_modern_mcp_server}

#### 変更: 補完（Completion）はプロンプトまたはテンプレートに所属 {#upgrading-modern-mcp-completions}

Spring AI 2.1.0-RC2 では、モダン MCP サーバー（`spring.ai.mcp.server.protocol=MODERN`）は独立した `List<SyncCompletionRegistration>` Bean および `McpSyncCompletionRepository` から補完を提供していました。
これらは両方とも廃止されました。補完はプロンプトまたはリソーストランスレートに所属するようになりました。
[Completions](./api/mcp/mcp-modern-server-boot-starter-docs.md#_completions) を参照してください。

##### 移行 {#_migration_8}

- プログラムによる補完を、プロンプトまたはテンプレート上の `withCompletionHandler` に移動してください。
- `SyncResourceTemplateRegistration` は SDK の `McpSyncResourceTemplate` を保持するようになりました。
  その `of(…)` ファクトリは変更されていませんが、アクセサーは `template()` となり、その `definition()` は `resourceTemplate()` が返していた `ResourceTemplate` になります。また、カノニカルコンストラクタは SDK テンプレートを受け取ります。

## 2.0.3 へのアップグレード {#upgrading-to-2-0-3}

### キャッシュ利用時のプロンプトトークン使用量 {#_prompt_token_usage_with_caching}

Anthropic および Bedrock Converse は、同期レスポンスとストリーミングレスポンスの両方において、`Usage.getPromptTokens()` および `gen_ai.usage.input_tokens` オブザベーション属性にキャッシュ読み取りトークンとキャッシュ書き込みトークンを含めるようになりました。
以前は、これらの値にはキャッシュされていない入力トークンのみがカウントされていました。
Anthropic の `Usage.getTotalTokens()` にもキャッシュされた入力トークンが含まれます。Bedrock のプロバイダー報告による合計にはすでに含まれています。
個別のキャッシュ読み取りおよびキャッシュ書き込みの使用量フィールドは引き続き利用可能です。
以前の動作を補正するためにアプリケーションでプロンプトトークン数にキャッシュトークンを手動で加算していた場合は、二重カウントを避けるためにその調整を削除してください。

### TikaDocumentReader のテキスト抽出上限 {#_tikadocumentreader_text_extraction_limit}

`TikaDocumentReader` は、ドキュメントから最大 `TikaDocumentReader.DEFAULT_MAX_CHARACTERS`（10,000,000）文字を抽出するようになりました。
以前はドキュメント全体がメモリに抽出されていたため、読み取りによって使用されるメモリはドキュメントのサイズによってのみ制限されていました。

#### 影響 {#_impact_15}

テキストが 10,000,000 文字を超えるドキュメントを読み取ると、`Document` を返す代わりに `IllegalStateException` がスローされるようになりました。
これはテキスト約数千ページ分に相当するため、一般的なドキュメントには影響しません。

`ContentHandler` を受け取るコンストラクタは、ハンドラーが独自の書き込み制限を引き続き制御するため影響を受けません。

#### 移行 {#_migration_9}

より大きなドキュメントを読み取るには明示的な制限を渡すか、以前の動作に戻すには `-1` を渡してください。
抽出されたテキストはメモリ内に保持されるため、制限を無効にすることは信頼できるソースからのドキュメントに対してのみ安全です。

```java
// 変更前
new TikaDocumentReader(resource, ExtractedTextFormatter.defaults());

// 変更後: 最大 50,000,000 文字のドキュメントを読み取る場合
new TikaDocumentReader(resource, 50_000_000, ExtractedTextFormatter.defaults());

// 変更後: 制限なしの場合
new TikaDocumentReader(resource, -1, ExtractedTextFormatter.defaults());
```

### Typesense ベクターストアのフィルター値エスケープの強化 {#_typesense_vector_store_filter_value_escaping_hardened}

`TypesenseFilterExpressionConverter` はフィルター値を JSON としてシリアライズしなくなりました。
`filter_by` の文法は JSON ではありません。バッククォートのみが文字列リテラルを区切り、二重引用符は区切り文字としてではなく値の一部としてマッチングされます。
値はバッククォートリテラルとして発行されるようになり、バッククォートを含む値は拒絶され、`java.util.Date` 値はエポックミリ秒として発行されます。

#### 影響 {#_impact_16}

- 文字列値フィルターに対して生成される `filter_by` 文字列の形式が変更され、値を二重引用符ではなくバッククォートで区切るようになりました。

```
# 変更前
metadata.country: "BG"

# 変更後
metadata.country: `BG`
```

Typesense は、バッククォート、二重引用符、丸括弧、角括弧、カンマ、`&&`、`||` を含まない値に対して両方の形式を同一に評価するため、ほとんどのアプリケーションではワイヤーフォーマット以外の動作変更はありません。
これらの文字のいずれかを含む値は、この変更の前は正しくマッチングされていませんでした。
* リテラルのバッククォート文字を含むフィルター値は、変換時に `IllegalArgumentException` で拒絶されるようになりました。
Typesense の `filter_by` パーサーには埋め込まれたバッククォートのエスケープメカニズムがないため、そのような値を安全に表現することはできず、この変更の前からすでに信頼性がありませんでした。
* `Number`、`Boolean`、`Date` のいずれでもない値は `String#valueOf` で変換され、バッククォートリテラルとして発行されます。
以前はこのような値は JSON シリアライズされていたため、二重引用符で囲まれていました。
例えば、enum フィルター値は `metadata.day: "MONDAY"` の代わりに `` `metadata.day: `MONDAY `` `` ` を生成するようになりました。
* `java.util.Date` フィルター値はエポックミリ秒として発行されるようになり、Typesense クライアントが保存時に使用する表現と一致するようになりました。

```
# 変更前
metadata.activationDate: "1970-01-01T00:00:02.000Z"

# 変更後
metadata.activationDate: 2000
```

日付フィルターは、保存された値が数値であるのに対しフィルターは引用符で囲まれた文字列と比較していたため、この変更前はいかなるドキュメントともマッチングできませんでした。

#### 移行 {#_migration_10}

アプリケーションが以下を行っていない限り、コードの変更は必要ありません。

- 例えばテストなどで `TypesenseFilterExpressionConverter#convertExpression()` によって生成される正確な文字列をアサートしている場合。
  期待値をバッククォート区切りの形式に更新してください。
- Typesense をバックエンドとするベクターストアの `SearchRequest.filterExpression()` にバッククォート文字を含むメタデータ値を渡している場合。
  そのような値は受け入れられなくなったため、バッククォートを削除または置換してください。
- 以前の壊れていた日付フィルタリングを回避するために、例えば `Date` の代わりに数値をエポックミリ秒として渡すような回避策をとっていた場合。
  そのようなフィルターは引き続き動作し、さらに `Date` 値を直接渡せるようになりました。

## 2.0.2 へのアップグレード {#upgrading-to-2-0-2}

### Text-to-Speech および Transcription モデルのオブザベーション {#_observations_for_text_to_speech_and_transcription_models}

OpenAI のテキスト読み上げ（text-to-speech）および文字起こし（transcription）モデル、ElevenLabs のテキスト読み上げモデル、Stability AI の画像モデルは、`ObservationRegistry` が利用可能な場合にオブザベーションをレポートするようになりました（`gen_ai.operation.name` が `text_to_speech`、`transcription`、または `image` に設定された `gen_ai.client.operation`）。
レジストリを持つアプリケーションでは、これらの呼び出しに対する新しいメトリクス系列とスパンが確認できます。
コンテンツログハンドラーはデフォルトでオフになっています。[Observability](./observability/index.md) を参照してください。

### Neo4j チャットメモリリポジトリ {#_neo4j_chat_memory_repository}

#### 古いインデックスを正しいプロパティインデックスに置き換え {#_stale_indexes_replaced_with_correct_property_indexes}

`Neo4jChatMemoryRepositoryConfig` によって作成されたインデックスは誤ったノードプロパティを参照していたため常に空であり、すべての会話の検索がフルラベルスキャンにフォールバックしていました。

##### 影響 {#_impact_17}

既存のデプロイには、どのノードも持たないプロパティをインデックス付けした 2 つの古い（stale）インデックスが存在します。

- `Session.conversationId` 上の `session_conversation_id_index`（リポジトリは `Session.id` をクエリします）
- `Message.index` 上の `message_index_index`（リポジトリは `Message.idx` で順序付けします）

起動時に、正しいプロパティを持つ 2 つの新しいインデックスが作成されます。

- `Session.id` 上の `session_id_index`
- `Message.idx` 上の `message_idx_index`

##### 移行 {#_migration_11}

古いインデックスは無害ですが領域を消費します。
アップグレード後に手動で削除してください。

```cypher
DROP INDEX session_conversation_id_index IF EXISTS;
DROP INDEX message_index_index IF EXISTS;
```

### `SemanticCacheAdvisor` でスコープリゾルバーが必須化 {#_mandatory_scope_resolver_for_semanticcacheadvisor}

`SemanticCacheAdvisor` は、テナントやユーザー識別子など、各リクエストのスコープを返す `SemanticCacheScopeResolver` を必要とするようになりました。
キャッシュされたレスポンスは同じスコープに解決されるリクエスト間でのみ共有されるため、あるユーザー向けに生成されたレスポンスが、同様の質問をした別のユーザーに返されることはなくなりました。
[Cache Scope](./api/vectordbs/redis.md#semantic-cache-scope) を参照してください。

#### 影響 {#_impact_18}

- `SemanticCacheAdvisor` のコンストラクタは第 2 引数として `SemanticCacheScopeResolver` を受け取り、`SemanticCacheAdvisor.Builder.build()` は `scopeResolver` が設定されていない場合に失敗します。
- リゾルバーが `null` または空文字列を返した場合、リクエストはキャッシュをバイパスし、キャッシュからの読み取りや書き込みは行われません。
- 自動構成は、アプリケーションが `SemanticCacheScopeResolver` Bean を定義している場合にのみ `SemanticCacheAdvisor` Bean を登録します。
- スコープがシステムの分離境界としてシステムプロンプトに取って代わります。リゾルバーがスコープ内にシステムプロンプトを含めない限り、異なるシステムプロンプトを持つリクエストであっても、同一スコープ内ではキャッシュされたレスポンスを共有します。
- カスタムの `SemanticCache` 実装はコンテキストハッシュメソッドを実装する必要があります。[SemanticCache インターフェースの変更](#semantic-cache-interface-changes) を参照してください。
- `SemanticCacheAdvisor` は、`SemanticCacheAdvisor.Builder.ttl(Duration)`、または自動構成されたアドバイザー向けには `spring.ai.vectorstore.redis.semantic-cache.ttl` プロパティを通じて、キャッシュされたレスポンスのオプションの生存時間（TTL）を受け入れます。
  これが設定されていない場合、キャッシュされたレスポンスはこれまでと同様に期限切れになりません。
- 各キャッシュエントリとともに保存されるコンテキストハッシュはスコープのハッシュになったため、以前のバージョンによってキャッシュされたエントリは返されなくなります。`SemanticCache.clear()` で削除するか、TTL 付きで保存されていた場合は期限切れになるのをお待ちください。

#### 移行 {#_migration_12}

信頼できるソース（例えば、認証されたプリンシパルからアプリケーションによって設定されたアドバイザーパラメータなど）からスコープを導出するスコープリゾルバーを提供してください。

```java
SemanticCacheAdvisor cacheAdvisor = SemanticCacheAdvisor.builder()
    .cache(semanticCache)
    .scopeResolver(request -> (String) request.context().get("tenantId"))
    .build();

chatClient.prompt()
    .user(question)
    .advisors(a -> a.param("tenantId", tenantId))
    .call();
```

自動構成に依存する場合は、リゾルバーを Bean として宣言してください。

```java
@Bean
SemanticCacheScopeResolver semanticCacheScopeResolver() {
    return request -> (String) request.context().get("tenantId");
}
```

すべてのユーザーで共有され、システムプロンプトによって分離される以前の動作を維持するには、`request -> "shared|" + request.prompt().getSystemMessage().getText()` のように、定数スコープにシステムプロンプトを含めてください。

### `SemanticCache` インターフェースの変更 {#semantic-cache-interface-changes}

`SemanticCacheAdvisor` は、スコープのハッシュをコンテキストハッシュとして `SemanticCache` に渡すことで、キャッシュされたレスポンスを分離します。
`SemanticCache` のコンテキストハッシュメソッドは、以前はコンテキストハッシュを無視するデフォルトメソッドだったため、それらをオーバーライドしなかったカスタム実装ではすべてのスコープ間でキャッシュされたレスポンスが共有されていました。

#### 影響 {#_impact_19}

- `set(String query, ChatResponse response, @Nullable String contextHash)` および `get(String query, @Nullable String contextHash)` は抽象メソッドになりました。
- 新しい抽象メソッド `set(String query, ChatResponse response, @Nullable String contextHash, Duration ttl)` は、指定された生存時間（TTL）の後に期限切れになるキャッシュされたレスポンスを保存します。
  TTL が構成されている場合に `SemanticCacheAdvisor` によって使用されます。
- カスタムの `SemanticCache` 実装は、これらのメソッドを実装するまでコンパイルできなくなります。
  `DefaultSemanticCache` はこれらを実装しています。その TTL バリアントは、基盤となるベクターストアが `RedisVectorStore` であることを要求し、そうでない場合は `UnsupportedOperationException` をスローします。

#### 移行 {#_migration_13}

カスタムの `SemanticCache` 実装でこれら 3 つのメソッドを実装してください。
各エントリとともにコンテキストハッシュを保存し、同じコンテキストハッシュで保存されたエントリのみを返します。

```java
@Override
public void set(String query, ChatResponse response, @Nullable String contextHash) {
    // コンテキストハッシュとともにエントリを保存
}

@Override
public void set(String query, ChatResponse response, @Nullable String contextHash, Duration ttl) {
    // TTL 後に期限切れになるよう、コンテキストハッシュとともにエントリを保存
}

@Override
public Optional<ChatResponse> get(String query, @Nullable String contextHash) {
    // 同じコンテキストハッシュで保存されたエントリのみをマッチング
}
```

コンテキストハッシュを無視したまま `set(String, ChatResponse)` や `get(String)` に委譲しないでください。スコープ間でキャッシュされたレスポンスが共有されてしまいます。

## 2.0.1 へのアップグレード {#upgrading-to-2-0-1}

### Redis チャットメモリリポジトリ自動構成モジュールの名前変更 {#_redis_chat_memory_repository_auto_configuration_module_renaming}

Redis チャットメモリの自動構成モジュールは `spring-ai-autoconfigure-model-chat-memory-repository-redis` に名前が変更されました。

#### 影響 {#_impact_20}

Redis チャットメモリ自動構成モジュールのアーティファクト ID および構成プロパティが変更されました。

- **アーティファクト:** `spring-ai-autoconfigure-model-chat-memory-redis` → `spring-ai-autoconfigure-model-chat-memory-repository-redis`
- **構成プロパティ:** `spring.ai.chat.memory.redis.**` → `spring.ai.chat.memory.repository.redis.**`

#### 移行 {#_migration_14}

- 新しいアーティファクト ID を使用するように Maven/Gradle の依存関係を更新してください。

```xml
<!-- 変更前 -->
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-autoconfigure-model-chat-memory-redis</artifactId>
</dependency>

<!-- 変更後 -->
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-autoconfigure-model-chat-memory-repository-redis</artifactId>
</dependency>
```

- 新しいプレフィックスを使用するように構成プロパティを更新してください。

```properties
# 変更前
spring.ai.chat.memory.redis.*=xxx

# 変更後
spring.ai.chat.memory.repository.redis.*=xxx
```

#### スムーズな移行 {#_smooth_transition}

新しいモジュールは、非推奨となったモジュールからのスムーズな移行を提供します。

- 非推奨の `spring-ai-autoconfigure-model-chat-memory-redis` モジュールは引き続き存在し、推移的依存関係を介して新しいモジュールに依存しているため、既存の依存関係は変更なしで引き続き機能します。
- 非推奨の `RedisChatMemoryProperties`（`spring.ai.chat.memory.redis`）は、すべてのプロパティを現在の `RedisChatMemoryRepositoryProperties`（`spring.ai.chat.memory.repository.redis`）に委譲します。これは本ページの後述にある `.options` の非推奨化で使用されているものと同じ委譲メカニズムであるため、既存のプロパティ設定は引き続き機能します。

::: info
非推奨のモジュールとレガシー構成プレフィックスは、将来のリリースで両方とも削除されます。
:::

### Mistral AI モデレーションカテゴリの再構成 {#_mistral_ai_moderation_categories_restructured}

Mistral AI のモデレーションモデルは `mistral-moderation-2411`（2026年6月30日廃止）から `mistral-moderation-2603` に移行しました。
この移行の一環として、単一の `dangerousAndCriminalContent` カテゴリが `dangerous` と `criminal` という 2 つの異なるカテゴリに分割されました。
また、新しい `jailbreaking` カテゴリも追加されました。

#### 影響 {#_impact_21}

`Categories` および `CategoryScores` の以下のメソッドは非推奨となり、将来のリリースで削除されます。

- `Categories.isDangerousAndCriminalContent()`
- `Categories.Builder.dangerousAndCriminalContent(boolean)`
- `CategoryScores.getDangerousAndCriminalContent()`
- `CategoryScores.Builder.dangerousAndCriminalContent(double)`

#### 移行 {#_migration_15}

非推奨となった `dangerousAndCriminalContent` メソッドの使用箇所を、新しい `criminal` および `dangerous` の同等メソッドに置き換えてください。

```java
// 変更前
boolean flagged = categories.isDangerousAndCriminalContent();
double score = categoryScores.getDangerousAndCriminalContent();

Categories categories = Categories.builder()
    .dangerousAndCriminalContent(true)
    .build();

// 変更後
boolean flagged = categories.isCriminal() || categories.isDangerous();
double score = categoryScores.getCriminal() + categoryScores.getDangerous();

Categories categories = Categories.builder()
    .criminal(true)
    .dangerous(true)
    .build();
```

以前は同等のものがなかった、新しい `jailbreaking` カテゴリをチェックすることもできます。

```java
boolean jailbreakAttempt = categories.isJailbreaking();
double jailbreakScore = categoryScores.getJailbreaking();
```

### Mistral AI チャットモデル列挙型の更新 {#_mistral_ai_chat_model_enumeration_updated}

`MistralAiApi.ChatModel` が Mistral AI の[現在のモデルラインナップ](https://docs.mistral.ai/models/overview#legacy-models)に追従するよう更新されました。いくつかの定数は、Mistral AI がその後廃止したモデルを指していました。

#### 影響 {#_impact_22}

- `ChatModel.MAGISTRAL_MEDIUM`、`ChatModel.MAGISTRAL_SMALL`、`ChatModel.DEVSTRAL`、`ChatModel.OPEN_MISTRAL_NEMO` は削除されました。これらが指していたモデル（`magistral-medium-latest`、`magistral-small-latest`、`devstral-latest`、`open-mistral-nemo`）はすべて廃止日を過ぎているため、これらの定数を参照するコードはコンパイルできなくなります。
- `ChatModel.MISTRAL_SMALL` は `mistral-small-2603` をターゲットにするようになりました（以前は `mistral-small-latest`）。
- `ChatModel.MISTRAL_MEDIUM` は `mistral-medium-3-5` をターゲットにするようになりました（以前は `mistral-medium-latest`）。
- `ChatModel.MISTRAL_LARGE` も `mistral-medium-3-5` をターゲットにするようになりました。Mistral Large は廃止され、Mistral AI は後継として Mistral Medium 3.5 を推奨しています。`MISTRAL_LARGE` は後方互換性のためのエイリアスとしてのみ保持されています。

#### 移行 {#_migration_16}

削除された定数への参照を、サポートされているモデルに置き換えてください。

```java
// 変更前
String model = MistralAiApi.ChatModel.MAGISTRAL_MEDIUM.getValue();

// 変更後
String model = MistralAiApi.ChatModel.MISTRAL_MEDIUM.getValue();
```

Magistral の reasoning（"thinking"）出力に依存していた場合は、代わりに `MISTRAL_SMALL` または `MISTRAL_MEDIUM` とともに `MistralAiApi.ChatCompletionRequest.ReasoningEffort` を使用してください。

### MCP ツール例外処理 {#_mcp_tool_exception_handling}

#### 変更: `@McpTool` の例外処理が `@Tool` を反映するよう変更 {#_changed_mcptool_exception_handling_now_mirrors_tool}

`@McpTool` アノテーションが付与されたサーバーメソッドの例外処理コントラクトが、`@Tool` に合わせて調整されました。
以前は、宣言されたチェック例外、`Error` のサブタイプ、およびプロトコルレベルの `McpError` を含む、`@McpTool` メソッドによってスローされたすべての例外がキャッチされ、モデルに渡されるエラー `CallToolResult` に暗黙的に変換されていました。
2.0.1 からは、例外のディスパッチは `@Tool` で使用されているのと同じ型ベースのルールに従います。

| 例外タイプ | 動作 |
| --- | --- |
| `RuntimeException`（`McpError` 以外） | エラー `CallToolResult` に変換されてモデルに渡される |
| 宣言されたチェック例外 | `UndeclaredThrowableException` として上に伝播 — 致命的失敗となり、モデルには到達しない |
| `Error` サブタイプ | 変更されずに上に伝播 — 致命的失敗 |
| `McpError` | 変更されずに上に伝播 — 致命的失敗（URL elicitation などのプロトコルレベルのシグナル） |

##### 影響 {#_impact_23}

問題を通知するために意図的にチェック例外または `Error` をスローし、その例外がエラーメッセージとしてモデルに伝達されることを期待していた `@McpTool` メソッドは、代わりに例外を伝播させるようになります。

##### 移行 {#_migration_17}

`@McpTool` メソッドがチェック例外または `Error` をスローし、モデルにエラーメッセージを確認させたい場合は、スローする前にメソッド本体でそれを `RuntimeException`（またはそのサブクラス）に変換してください。

```java
// 変更前 — チェック例外は暗黙的にエラー結果に変換されていた
@McpTool(description = "Look up an order")
public String lookupOrder(String orderId) throws NotFoundException {
    throw new NotFoundException("Order not found: " + orderId);
}

// 変更後 — モデルにエラーを伝えるために RuntimeException でラップするか、
//         チェック例外の宣言を削除してそのまま伝播させる
@McpTool(description = "Look up an order")
public String lookupOrder(String orderId) {
    throw new RuntimeException("Order not found: " + orderId); // エラー結果としてモデルに到達する
}
```

チェック例外を致命的な失敗にしたい場合は、変更は不要です。デフォルトですでに `UndeclaredThrowableException` として上に伝播します。

#### 非推奨: `toolCallExceptionClass` コンストラクタパラメータ {#_deprecated_toolcallexceptionclass_constructor_parameter}

以下のクラスの `toolCallExceptionClass` パラメータは非推奨となり、2.1.0 で削除されます。
実行時には無視されます。例外のディスパッチはクラスベースではなく型ベースになりました。

- `SyncMcpToolMethodCallback(ReturnMode, Method, Object, Class<? extends Throwable>)`
- `AsyncMcpToolMethodCallback(ReturnMode, Method, Object, Class<? extends Throwable>)`
- `SyncStatelessMcpToolMethodCallback(ReturnMode, Method, Object, Class<? extends Throwable>)`
- `AsyncStatelessMcpToolMethodCallback(ReturnMode, Method, Object, Class<? extends Throwable>)`
- `AbstractMcpToolProvider.doGetToolCallException()`

##### 移行 {#_migration_18}

3 引数のコンストラクタを使用してください。
`toolCallExceptionClass` 引数は受け入れられますが、もはや何の効果もありません。

```java
// 変更前
new SyncMcpToolMethodCallback(ReturnMode.TEXT, method, provider, Exception.class);

// 変更後
new SyncMcpToolMethodCallback(ReturnMode.TEXT, method, provider);
```

### ツール呼び出し {#_tool_calling}

#### 新機能: ツール呼び出し制限 {#_new_tool_call_limits}

`DefaultToolCallingManager` は、以前は制限がまったくなかったのに対し、1 ターンあたりのツール呼び出しに上限（ツールあたり `DefaultToolCallingManager.DEFAULT_MAX_CALLS_PER_TOOL`（40）、全体で `DEFAULT_MAX_TOTAL_TOOL_CALLS`（150））を設けるようになりました。

これらのデフォルト値は寛大であるため、ほとんどのアプリケーションは気付かないでしょう。正当なワークロードがこれらを超える場合は、`ToolCallingManager.builder().maxCallsPerTool(…)` / `.unlimitedCallsPerTool()`（または `spring.ai.tools.limits.*` プロパティ）を介して制限を引き上げるか無効にしてください。[Tool Call Limits](./api/tools.md#tool-call-limits) を参照してください。

#### 変更: `ToolCallingAdvisor` の使用量はループ全体で累積されるよう変更 {#_changed_toolcallingadvisor_usage_now_accumulated_across_the_loop}

`ToolCallingAdvisor` は、最終的な `ChatClientResponse` 上に最後の呼び出しの `Usage` のみを公開するのではなく、ツール呼び出しループ内のすべての内部モデル呼び出しにわたってトークン使用量を構成するようになりました。ツール呼び出しのやりとりの後に厳密な `Usage`/トークン数をアサートするコードやテストでは、より高い、累積された値が観察されるようになります。API の変更は必要ありません。

### OpenAI {#_openai}

#### 変更: ツール呼び出しの Strict モードのデフォルトが `false` に変更 {#_changed_tool_calling_strict_mode_now_defaults_to_false}

`OpenAiChatModel` はツールのスキーマをデフォルトで `strict(true)` に設定しなくなりました。`JsonSchemaGenerator` は OpenAI の strict モードが要求する null 許容型パターンを使用せず、オプショナルなパラメータを `required` から除外するため、古いデフォルトの下ではオプショナルパラメータを持つツールは OpenAI から 400 エラーで拒絶されていました。

##### 影響 {#_impact_24}

暗黙的な `strict(true)` のデフォルトに依存していたツールは、明示的に要求されない限り non-strict として送信されるようになります。これは OpenAI 独自のスキーマ準拠チェックにのみ影響し、ツールの実行と結果は変更されません。

##### 移行 {#_migration_19}

`OpenAiChatOptions#strict(true)` を介して再度オプトインしてください。有効にすると、オプショナルパラメータは自動的に null 許容型に拡張され、`required` にバックフィルされるため、スキーマは引き続き OpenAI の strict モードのコントラクトを満たします。

```java
OpenAiChatOptions options = OpenAiChatOptions.builder()
    .strict(true)
    .build();
```

#### 変更: `OpenAiAudioSpeechModel` のストリーミングが実際の音声チャンクを発行するよう変更 {#_changed_openaiaudiospeechmodel_streaming_now_emits_real_audio_chunks}

`OpenAiAudioSpeechModel.stream(TextToSpeechPrompt)` は、以前はレスポンス全体をバッファリングし、単一の `Flux` 要素として発行していました。現在は OpenAI に `stream_format=audio` を要求し、チャンクが到着するたびに発行するようになりました。

##### 影響 {#_impact_25}

完全な音声が保持されていることを前提として、`Flux` の最初の要素のみを（`blockFirst()` などで）消費していたコードは、最初のチャンクのみを受け取るようになります。

##### 移行 {#_migration_20}

最初の要素を取得するのではなく、発行されたすべてのチャンクを連結してください。完全な例については、[Bridging a Streaming Response](./api/audio/speech.md#streaming-consume-inputstream) を参照してください。

### TranscriptionModel が StreamingTranscriptionModel を継承 {#_transcriptionmodel_now_extends_streamingtranscriptionmodel}

`TranscriptionModel` は `StreamingTranscriptionModel` を継承するようになり、ストリーミング文字起こしがすべての文字起こしモデルのファーストクラスの機能になりました。

`StreamingTranscriptionModel` は `Flux.error(new UnsupportedOperationException(…))` を返すデフォルトの `stream(AudioTranscriptionPrompt)` 実装を提供するため、`TranscriptionModel` の既存のカスタム実装は変更なしで引き続きコンパイルできます。

#### 影響 {#_impact_26}

`stream()` をオーバーライドしていないカスタム実装でこれを呼び出すと、`UnsupportedOperationException` を発行する `Flux` が返されます。

#### 移行 {#_migration_21}

カスタムの `TranscriptionModel` でストリーミング文字起こしをサポートする必要がある場合は、`stream(AudioTranscriptionPrompt)` メソッドをオーバーライドしてください。
ネイティブなストリーミング実装を提供することも、同期的な `call()` の結果を単一要素の `Flux` でラップすることもできます。

```java
public class CustomTranscriptionModel implements TranscriptionModel {

    @Override
    public AudioTranscriptionResponse call(AudioTranscriptionPrompt prompt) {
        // ...
    }

    @Override
    public Flux<AudioTranscriptionResponse> stream(AudioTranscriptionPrompt prompt) {
        // 同期呼び出しの結果を単一要素の Flux としてラップする
        return Flux.just(call(prompt));
    }
}
```

ストリーミングが不要な場合は、何も対応する必要はありません。デフォルト実装が自動的に継承されます。

### Media Builder: 型付けされた `data()` オーバーロードが `data(Object)` を置換 {#_media_builder_typed_data_overloads_replace_dataobject}

`Media.Builder.data(Object)` は、型付けされたオーバーロード（`data(byte[])`、`data(String)`、`data(URI)`、`data(URL)`、`data(Resource)`）に置き換えられました。

#### 影響 {#_impact_27}

静的型が `Object` である引数を渡して `.data(…)` を呼び出すコードは、一致するオーバーロードが存在しないためコンパイルできなくなります。

#### 移行 {#_migration_22}

`.data(…)` を呼び出す前に具象型へと絞り込んでください。

```java
// 変更前
Object data = getMediaData();
Media.builder().mimeType(mimeType).data(data).build();

// 変更後
Object data = getMediaData();
if (data instanceof byte[] bytes) {
    Media.builder().mimeType(mimeType).data(bytes).build();
}
else if (data instanceof String s) {
    Media.builder().mimeType(mimeType).data(s).build();
}
```

### ツールの解決フォールバックがデフォルトで無効化 {#_tool_resolution_fallback_disabled_by_default}

Bean として登録されているもののリクエストにアタッチされていないツールを解決して実行するフォールバックが、デフォルトで無効になりました。
以前は、モデルがリクエストにアタッチされていないツールのツール呼び出しを返した場合、`DefaultToolCallingManager` はアプリケーション全体の `ToolCallbackResolver`（アプリケーションコンテキスト内のすべての `ToolCallback` Bean をバックエンドとする）にフォールバックし、解決されたツールを実行していました。
2.0.1 からは、`.tools(…)`、`.defaultTools(…)`、または `ToolCallingChatOptions.toolCallbacks(…)` を介してリクエストにアタッチされたツールのみが、そのリクエストに対して実行できるツールとなります。

以前の動作に戻すには、解決フォールバックを再度有効にしてください。

```properties
spring.ai.tools.resolution.fallback.enabled=true
```

`ToolCallingManager` を直接構築する場合は、代わりにビルダーのスイッチを使用してください。

```java
ToolCallingManager toolCallingManager = ToolCallingManager.builder()
    .toolCallbackResolver(toolCallbackResolver)
    .resolutionFallbackEnabled(true) // デフォルトは false
    .build();
```

詳細については、[Tool Resolution](./api/tools.md#tool-resolution) を参照してください。

## 2.0.0 へのアップグレード {#upgrading-to-2-0-0}

このセクションでは、Spring AI 1.1.x から 2.0.0 にアップグレードする際のすべての破壊的変更と移行手順について説明します。

### Advisor {#_advisors_2}

#### `spring-ai-advisors-vector-store` から `spring-ai-vector-store-advisor` への名称変更 {#_spring_ai_advisors_vector_store_renamed_to_spring_ai_vector_store_advisor}

他の Spring AI モジュールの命名規則との整合性を高めるため、`spring-ai-advisors-vector-store` モジュールは `spring-ai-vector-store-advisor` に名称変更されました。

#### 新機能: `ToolSearchToolCallingAdvisor` の自動設定とスターター {#_new_toolsearchtoolcallingadvisor_auto_configuration_and_starter}

Spring Boot の自動設定（`spring-ai-autoconfigure-tool-search-advisor`）と、対応するスターター（`spring-ai-starter-tool-search-advisor`）が利用可能になりました。
有効にすると、自動設定された `ChatClient` 内で `ToolSearchToolCallingAdvisor` がデフォルトの `ToolCallingAdvisor` を置き換え、呼び出しごとに LLM へ送信されるツール定義を（キーワードまたはセマンティック検索によって）最も関連性の高いものだけに制限します。

これを利用するには、スターターを追加してプロパティを設定します。

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-tool-search-advisor</artifactId>
</dependency>
```

```properties
spring.ai.chat.client.tool-search-advisor.enabled=true

# インデックスタイプの選択: regex (デフォルト)、lucene、または vector
spring.ai.chat.client.tool-search-advisor.tool-index-type=regex
```

`regex` インデックスには追加の依存関係は不要です。
`lucene` インデックスには、クラスパス上に `org.apache.lucene:lucene-core` が必要です。
`vector` インデックスには、`VectorStore` Bean（クラスパス上に `spring-ai-vector-store`）が必要です。

#### 変更: `Advisor.DEFAULT_CHAT_MEMORY_PRECEDENCE_ORDER` のデフォルト値 {#_changed_advisor_default_chat_memory_precedence_order_default_value}

`Advisor.DEFAULT_CHAT_MEMORY_PRECEDENCE_ORDER` が `Ordered.HIGHEST_PRECEDENCE + 1000` から `Ordered.HIGHEST_PRECEDENCE + 200` に変更され、メモリアドバイザーのデフォルトの順序が `ToolCallingAdvisor`（`HIGHEST_PRECEDENCE + 300`）の*外側*に配置されるようになりました。

`ToolCallingAdvisor` は、デフォルトでツールの呼び出しイテレーション全体にわたって会話履歴を内部的に管理するようになりました。メモリアドバイザーは最終的なユーザーとアシスタントのやり取りのみを保存し、ツール呼び出しメッセージを `ChatMemoryRepository` に書き込むことはありません。大半のリポジトリ実装はこれらのメッセージタイプをサポートしていないため、これが適切なデフォルトの動作です。

ループの*内側*でメモリが必要な場合（例: `InMemoryChatMemoryRepository` を使用する場合など）は、アドバイザーの順序を明示的に `ToolCallingAdvisor.DEFAULT_ORDER` より上に設定し、`.disableInternalConversationHistory()` を呼び出してください。

```java
var toolCallingAdvisor = ToolCallingAdvisor.builder()
    .disableInternalConversationHistory()
    .build();
var chatMemoryAdvisor = MessageChatMemoryAdvisor.builder(chatMemory)
    .advisorOrder(Ordered.HIGHEST_PRECEDENCE + 400)
    .build();
```

::: tip
2.1.0 以降では、[セッションメモリ](./api/session.md)が `ChatMemory` を置き換えます。セッションメモリはツール呼び出しメッセージを保持し、デフォルトでツールループの内側で実行され、ターンのコンテキストを考慮した会話ビューから各プロンプトを構築します。詳細は[セッションメモリへの移行](./api/chat-memory.md#chat-memory-migration)を参照してください。
:::

### ツール呼び出し（Tool Calling） {#tool-calling-1x-to-2x}

#### 削除: `ToolCallingChatOptions` からの `internalToolExecutionEnabled` の削除 {#_removed_internaltoolexecutionenabled_from_toolcallingchatoptions}

`internalToolExecutionEnabled` オプションは、`ToolCallingChatOptions` およびすべてのプロバイダー固有の `ChatOptions` クラス（例: `OpenAiChatOptions`、`AnthropicChatOptions`）から削除されました。対応する Spring Boot 設定プロパティ `spring.ai.<provider>.chat.internal-tool-execution-enabled` も削除されました。

##### 影響 {#_impact_28}

ユーザー制御によるツール実行を選択するために `.internalToolExecutionEnabled(false)` を設定しているコードはコンパイルできなくなります。
`.internalToolExecutionEnabled(true)` を設定している（明示的に内部ループを有効化している）コードもコンパイルできなくなり、それが意味していた動作も存在しなくなります。モデルごとの内部ツール実行は、すべての `ChatModel` 実装から削除されました。

##### 移行手順 {#_migration_23}

`.internalToolExecutionEnabled(…)` の呼び出しをすべて削除してください。推奨されるアプローチは次のとおりです。

- ***`ChatClient` 経由の `ToolCallingAdvisor`***（推奨）— ツールが存在する場合に自動登録されます。フラグは不要です。
- ***`ChatModel` を直接使用するユーザー制御のループ*** — `ToolCallingAdvisor` を使わずに `ChatModel` を呼び出すだけです。ツール呼び出しは自動的には実行されません。ご自身で `chatResponse.hasToolCalls()` を確認し、`ToolCallingManager` を使ってループを駆動してください。

```java
// 変更前
ChatOptions options = ToolCallingChatOptions.builder()
    .toolCallbacks(ToolCallbacks.from(new MyTools()))
    .internalToolExecutionEnabled(false)   // <-- この行を削除
    .build();

// 変更後
ChatOptions options = ToolCallingChatOptions.builder()
    .toolCallbacks(ToolCallbacks.from(new MyTools()))
    .build();
```

#### 削除: `ToolExecutionEligibilityPredicate` および `DefaultToolExecutionEligibilityPredicate` {#_removed_toolexecutioneligibilitypredicate_and_defaulttoolexecutioneligibilitypredicate}

`ToolExecutionEligibilityPredicate`（2.0.0 以降非推奨）とそのデフォルト実装である `DefaultToolExecutionEligibilityPredicate` が削除されました。これらのインターフェースは、オプションベースのポリシーチェック（`internalToolExecutionEnabled`）とレスポンスチェック（`hasToolCalls()`）を組み合わせたものでした。オプションベースのフラグが廃止されたため、`ChatModel` レベルでの代替手段はありません。

##### 移行手順 {#_migration_24}

ツール実行がトリガーされるタイミングをカスタマイズするために `ToolExecutionEligibilityPredicate` を実装していた場合は、`ToolExecutionEligibilityChecker`（後述）に移行し、それを `ToolCallingAdvisor` に渡してください。

#### 新機能: `ToolCallingAdvisor` の `ToolExecutionEligibilityChecker` {#_new_toolexecutioneligibilitychecker_in_toolcallingadvisor}

ツール呼び出しループがイテレーションするタイミングをカスタマイズするために、`ToolExecutionEligibilityChecker`（`Function<ChatResponse, Boolean>`）を `ToolCallingAdvisor.Builder` に設定できるようになりました。デフォルトは `chatResponse -> chatResponse != null && chatResponse.hasToolCalls()` です。

これは、プロバイダー固有の停止理由（stop-reason）ロジック（例: ツール呼び出しの有無に加えて finish reason もチェックするなど）のための拡張ポイントです。

```java
ToolCallingAdvisor advisor = ToolCallingAdvisor.builder()
    .toolExecutionEligibilityChecker(response ->
        response != null && response.hasToolCalls()
            && !"stop".equals(response.getResult().getMetadata().getFinishReason()))
    .build();
```

Spring Boot ユーザーは `ToolExecutionEligibilityChecker` Bean を定義できます。これは自動設定される `ToolCallingAdvisor.Builder` によって自動的に検出されます。

```java
@Bean
ToolExecutionEligibilityChecker myChecker() {
    return response -> response != null && response.hasToolCalls();
}
```

#### 新機能: `spring.ai.chat.client.tool-calling.enabled` プロパティ {#_new_spring_ai_chat_client_tool_calling_enabled_property}

新しい `spring.ai.chat.client.tool-calling.enabled` プロパティ（デフォルトは `true`）により、自動設定された `ChatClient` によって `ToolCallingAdvisor` が自動登録されるかどうかを制御します。
これを `false` に設定すると、すべての呼び出しで自動ツール実行が無効になります。ツールは定義として AI モデルに送信されたままですが、ツール呼び出しレスポンスは自動的には実行されなくなります。

```properties
spring.ai.chat.client.tool-calling.enabled=false
```

これは、個々の呼び出しごとに `AdvisorParams.toolCallingAdvisorAutoRegister(false)` を使用する代わりのグローバルな設定方法です。

#### 削除: Advisor ビルダーおよび自動設定からの `streamToolCallResponses` の削除 {#_removed_streamtoolcallresponses_from_advisor_builders_and_auto_configuration}

`streamToolCallResponses` オプションは、`ToolCallingAdvisor.Builder`、`ToolCallAdvisor.Builder`、および `ToolSearchToolCallingAdvisor.Builder` と、対応する Spring Boot 自動設定プロパティから削除されました。

- `spring.ai.chat.client.tool-calling.stream-tool-call-responses`
- `spring.ai.chat.client.tool-search-advisor.stream-tool-call-responses`

##### 理由 {#_why}

`streamToolCallResponses=true` の場合、中間のツール呼び出しリクエストのチャンクはダウンストリームにストリーミングされましたが、ペアとなる `ToolResponseMessage`（LLM に送り返されるもの）はストリーミングされませんでした。
それらのチャンクを記録するダウンストリームのメモリアドバイザーは、対応するツールレスポンスなしでツール呼び出しリクエストを受け取ることになり、壊れた会話履歴が生成されていました。
この設計上の欠陥は、`ChatClientResponse` に破壊的変更を加えることなしには修正できないため、このオプションは完全に削除されました。

##### 影響 {#_impact_29}

- アドバイザービルダーで `.streamToolCallResponses(true)` または `.streamToolCallResponses(false)` を呼び出しているコードはコンパイルに失敗します。
- 削除されたプロパティに対する `application.properties` または `application.yml` のエントリは暗黙的に無視されます。

##### 移行手順 {#_migration_25}

ビルダーチェーンから `.streamToolCallResponses(…)` の呼び出しをすべて削除してください。

```java
// 変更前
var advisor = ToolCallingAdvisor.builder()
    .streamToolCallResponses(true)   // <-- この行を削除
    .build();

// 変更後
var advisor = ToolCallingAdvisor.builder().build();
```

`streamToolCallResponses=true` が意図していたユースケースである、ツール呼び出しループの各イテレーションの可視性を得るには、自動登録されるアドバイザーをオプトアウトし、`AdvisorParams.toolCallingAdvisorAutoRegister(false)` を使用して手動でループを駆動してください。

```java
ToolCallingManager toolCallingManager = ToolCallingManager.builder().build();
ToolCallback[] tools = ToolCallbacks.from(new WeatherTools());
ChatOptions chatOptions = ToolCallingChatOptions.builder()
    .toolCallbacks(tools)
    .build();

String question = "What is the weather in Amsterdam and Paris?";
Prompt prompt = new Prompt(List.of(new UserMessage(question)), chatOptions);

ChatClientResponse response = chatClient.prompt()
    .user(question)
    .options(chatOptions)
    .advisors(AdvisorParams.toolCallingAdvisorAutoRegister(false))
    .call()
    .chatClientResponse();

while (response.chatResponse() != null && response.chatResponse().hasToolCalls()) {
    // 実行前にここでツール呼び出しのチャンクを検査または転送
    ToolExecutionResult result = toolCallingManager.executeToolCalls(prompt, response.chatResponse());
    prompt = new Prompt(result.conversationHistory(), chatOptions);
    response = chatClient.prompt()
        .messages(result.conversationHistory())
        .options(chatOptions)
        .advisors(AdvisorParams.toolCallingAdvisorAutoRegister(false))
        .call()
        .chatClientResponse();
}
// ここで最終的な回答を転送または処理
```

ストリーミングパスを含む完全な例については、[ユーザー制御のツール実行 — ChatClient を使用](./api/tools.md#user-controlled-tool-execution)を参照してください。

#### 削除: `ChatModel` 内の内部ツール実行ループ {#_removed_internal_tool_execution_loop_in_chatmodel}

Spring AI 1.x では、すべての `ChatModel` 実装に独自の内部ツール実行ループが含まれていました。ツールを指定して `chatModel.call(prompt)` を呼び出すと、レスポンス内のツール呼び出しが自動的に実行され、モデルが再呼び出しされ、モデルがツール呼び出し以外のレスポンスを生成するまでループしていました。

2.0 では、この内部ループがすべての `ChatModel` 実装（OpenAI、Anthropic、Ollama、DeepSeek、Bedrock、MiniMax、Mistral、Google GenAI）から削除されました。`ChatModel.call(prompt)` および `ChatModel.stream(prompt)` はモデルの生のレスポンスを返すようになり、ツール呼び出しは自動的には実行されません。

##### 影響 {#_impact_30}

ツールを指定して `ChatModel` を直接呼び出し、自動実行に依存していたコードは、ツール呼び出しが実行されずにモデルのツール呼び出しリクエストがそのままレスポンスとして返されるようになります。

##### 移行手順 {#_migration_26}

ほとんどのアプリケーションでは、`ChatClient` に切り替えてください。自動登録される `ToolCallingAdvisor` が代わりにループを実行します。

```java
ChatClient.create(chatModel)
    .prompt(question)
    .tools(new MyTools())
    .call()
    .content();
```

どうしても `ChatModel` を直接必要とする場合（カスタムオーケストレーター、インフラストラクチャコードなど）は、`ToolCallingManager` を使用して手動でループを駆動してください。詳細は [ChatModel のツール呼び出し: 手動でのループ駆動](./api/tools/chatmodel-tool-calling.md#driving-the-loop-manually) を参照してください。

#### 削除: `SpringBeanToolCallbackResolver` および `toolNames()` {#_removed_springbeantoolcallbackresolver_and_toolnames}

プレーンな `Function`/`Supplier`/`Consumer` Bean から名前でツールを解決していた `SpringBeanToolCallbackResolver` と `toolNames()` API が削除されました。ツールは明示的な `ToolCallback` インスタンス、または `@Tool` アノテーションが付与されたオブジェクトとして登録する必要があります。

##### 影響 {#_impact_31}

`Function` Bean を宣言し、`toolNames(…)` 経由で名前によって参照していたコードは、コンパイルまたは名前解決ができなくなります。

##### 移行手順 {#_migration_27}

`ToolCallback` Bean を直接宣言してください（関数スタイルのツールの場合は `FunctionToolCallback.builder()` を使用します）。

```java
// 変更前 (1.x) — 名前で解決されるプレーンな Function Bean
@Bean
@Description("Get the weather in location")
Function<WeatherRequest, WeatherResponse> currentWeather() {
    return weatherService::getWeather;
}
chatClient.prompt().toolNames("currentWeather"); // 存在しなくなりました

// 変更後 (2.0) — 明示的な ToolCallback Bean
@Bean
ToolCallback currentWeather() {
    return FunctionToolCallback.builder("currentWeather", weatherService::getWeather)
        .description("Get the weather in location")
        .inputType(WeatherRequest.class)
        .build();
}

@Autowired ToolCallback currentWeather;

chatClient.prompt()
    .user("What's the weather in Copenhagen?")
    .tools(currentWeather)
    .call()
    .content();
```

メソッドベースのツールは `@Tool` を使用して宣言することもできます。

```java
class WeatherTools {
    @Tool(description = "Get the weather in location")
    WeatherResponse currentWeather(WeatherRequest request) {
        return weatherService.getWeather(request);
    }
}

chatClient.prompt().tools(new WeatherTools()).call().content();
```

#### 名称変更: `ToolCallAdvisor` → `ToolCallingAdvisor` {#_renamed_toolcalladvisor_toolcallingadvisor}

正確性を期すため、再帰的ツール呼び出しアドバイザークラスの名前が変更されました。`ToolCallAdvisor` を直接参照していた場合（たとえば、カスタムインスタンスを登録したり拡張したりしていた場合など）は、参照を `ToolCallingAdvisor` に更新してください。

```java
// 変更前 (1.x)
var advisor = ToolCallAdvisor.builder()...;

// 変更後 (2.0)
var advisor = ToolCallingAdvisor.builder()...;
```

#### 名称変更: `FunctionCallback` API → `ToolCallback` API {#_renamed_functioncallback_api_toolcallback_api}

Spring AI 1.0 では、古い `FunctionCallback` API の後継として `ToolCallback` が導入されました。2.0 では、非推奨となっていた `FunctionCallback` の型とメソッドが完全に削除されました。これにより用語が一貫し、すべて「tools」となり、「functions」という表記はなくなりました。

以前の `FunctionCallback` API をまだ使用していたバージョンからアップグレードする場合:

| 変更前（レガシー） | 変更後（2.0） |
| --- | --- |
| `FunctionCallback` | `ToolCallback` |
| `FunctionCallback.builder().function(name, fn)` | `FunctionToolCallback.builder(name, fn)` |
| `FunctionCallback.builder().method(…)` | `ToolDefinition` を伴う `MethodToolCallback.builder()` |
| `FunctionCallingOptions` | `ToolCallingChatOptions` |
| `FunctionCallingOptions.builder().functionCallbacks(…)` | `ToolCallingChatOptions.builder().toolCallbacks(…)` |
| `ChatClient.Builder#defaultFunctions(…)` | `ChatClient.Builder#defaultTools(…)` |
| `ChatClient.prompt().functions(…)` | `ChatClient.prompt().tools(…)` |

例:

```java
// 変更前 — 関数スタイルのコールバック
FunctionCallback.builder()
    .function("getCurrentWeather", new MockWeatherService())
    .description("Get the weather in location")
    .inputType(MockWeatherService.Request.class)
    .build();

// 変更後 — FunctionToolCallback を介した明示的な ToolCallback
FunctionToolCallback.builder("getCurrentWeather", new MockWeatherService())
    .description("Get the weather in location")
    .inputType(MockWeatherService.Request.class)
    .build();
```

```java
// 変更前 — ビルダー内の defaultFunctions
ChatClient.builder(chatModel)
    .defaultFunctions(
        FunctionCallback.builder()
            .function("WeatherInfo", new MockWeatherService())
            .description("Get the current weather")
            .inputType(MockWeatherService.Request.class)
            .build())
    .build();

// 変更後 — ビルダー内の defaultTools
ChatClient.builder(chatModel)
    .defaultTools(
        FunctionToolCallback.builder("WeatherInfo", new MockWeatherService())
            .description("Get the current weather")
            .inputType(MockWeatherService.Request.class)
            .build())
    .build();
```

```java
// 変更前 — 呼び出しごとの functions()
chatClient.prompt()
    .user("...")
    .functions(callback)
    .call();

// 変更後 — 呼び出しごとの tools()
chatClient.prompt()
    .user("...")
    .tools(callback)
    .call();
```

新しいコードでは、宣言的な `@Tool` アノテーションを使用することを推奨します。詳細は [ツールの定義](./api/tools.md#defining-tools) を参照してください。

### JDBC チャットメモリの `sequence_id` カラム {#_jdbc_chat_memory_sequence_id_column}

`JdbcChatMemoryRepository` スキーマに、会話内のメッセージの順序を決定する `sequence_id BIGINT` カラムが追加されました。以前は `timestamp` カラムによって順序付けが行われていましたが、`TIMESTAMP` の精度はデータベースによって異なります（MySQL や MariaDB ではデフォルトの精度が 1 秒であるため、同じ秒内に保存されたメッセージの順序が非決定的なものになっていました）。専用の整数シーケンスにより、サポートされているすべてのデータベースで同一の順序付けが行われます。

`timestamp` カラムは引き続き保持されます。これはメッセージの作成日時を保存するようになり、メッセージのメタデータ内の `JdbcChatMemoryRepository.CONVERSATION_TS` キー（`java.time.Instant`）として公開されるため、アプリケーションでメッセージの作成日時を表示できます。タイムスタンプは保存をまたいでも保持され、会話を再保存しても既存の各メッセージの元の作成日時は維持されます。

#### 影響 {#_impact_32}

- `SPRING_AI_CHAT_MEMORY` テーブルに `sequence_id` カラム（`BIGINT`、Oracle では `NUMBER(19)`、SQLite では `INTEGER`）と `SPRING_AI_CHAT_MEMORY_CONVERSATION_ID_SEQUENCE_ID_IDX` インデックスが追加されます。`timestamp` カラムとそのインデックスは変更されません。
- メッセージが `sequence_id` で並べ替えられるようになったため、Spring AI 1.x で作成された既存のテーブルが動作するには新しいカラムを追加する必要があります。
- リポジトリから読み取られたメッセージのメタデータに作成タイムスタンプが含まれるようになります。メタデータが異なるため、取得されたメッセージは、コード内で構築されたそれ以外の部分が同一のメッセージと等価（`Message.equals`）ではなくなります。メッセージを値で比較したり、Set や Map でのメッセージの同一性に依存したりしているコードは、この点に留意する必要があります。

#### 移行手順 {#_migration_28}

この変更は追加的なものです。新しいカラムを追加し、既存の会話ごとの順序から値をバックフィルしてください。データは失われず、`timestamp` カラムも影響を受けません。PostgreSQL の場合は以下のようになります。

```sql
ALTER TABLE SPRING_AI_CHAT_MEMORY ADD COLUMN sequence_id BIGINT;

WITH ordered AS (
    SELECT ctid, ROW_NUMBER() OVER (PARTITION BY conversation_id ORDER BY "timestamp") - 1 AS seq
    FROM SPRING_AI_CHAT_MEMORY
)
UPDATE SPRING_AI_CHAT_MEMORY t
SET sequence_id = o.seq
FROM ordered o
WHERE t.ctid = o.ctid;

ALTER TABLE SPRING_AI_CHAT_MEMORY ALTER COLUMN sequence_id SET NOT NULL;

CREATE INDEX SPRING_AI_CHAT_MEMORY_CONVERSATION_ID_SEQUENCE_ID_IDX
ON SPRING_AI_CHAT_MEMORY(conversation_id, sequence_id);
```

識別子のクォートや行識別子の式（上記では `ctid`）は、お使いのデータベースに合わせて調整してください。`ROW_NUMBER() OVER (PARTITION BY conversation_id ORDER BY <timestamp>)` パターンは、サポートされているすべてのエンジンで既存の会話ごとの順序を再現します。あるいは、チャットメモリは永続的な履歴ではなく最近の会話コンテキストを保持するものなので、更新された `schema-<platform>.sql` スクリプトからテーブルをドロップして再作成することもできます。

### Options のイミュータビリティとデフォルト値 {#_options_immutability_and_default_values}

#### Options の厳格なイミュータビリティ（不変性） {#_strict_immutability_for_options}

Options クラス（`ChatOptions`、`EmbeddingOptions` など）は厳格にイミュータブル（不変）になりました。
Options 内のコレクション（`toolCallbacks`、`stopSequences`、`customHeaders` など）は、変更不可能なコレクションとして保存されるようになりました。
さらに、値の不在をより適切に表現するために、空のコレクションではなく null 許容のコレクションが使用されるようになりました。

##### 影響 {#_impact_33}

- options が厳格に不変になったため、`ChatOptions#copy()` および `*Options#fromOptions(*Options)` メソッドは削除されました。
- options のゲッターから返されたコレクションを変更しようとすると、`UnsupportedOperationException` がスローされます。

##### 移行手順 {#_migration_29}

options インスタンスの変更されたコピーを作成するには、`copy()` や `fromOptions()` の代わりに `mutate()` メソッドを使用します。

```java
// 変更前
OllamaChatOptions options = originalOptions.copy();
options.setFoo("...");

// 変更後
OllamaChatOptions options = originalOptions.mutate()
        .foo("...")
        .build();
```

#### Options コンストラクターへのデフォルト値の移動 {#_default_values_moved_to_options_constructors}

options のデフォルト値（デフォルトのモデル名、temperature など）は、`Model` 実装や `*Properties` 設定クラスから、options コンストラクター自体へと移動されました。
`*Properties` クラス内のデフォルト設定プロパティは不要となり、options レベルのデフォルトと一貫性を持たせる必要があるため、削除されました。

##### 影響 {#_impact_34}

- `ChatModel#getDefaultOptions()` は非推奨となり、代わりに `ChatModel#getOptions()` が推奨されます。
- デフォルト値が `*Properties` クラスで重複して定義されなくなりました。

##### 移行手順 {#_migration_30}

モデルのデフォルトオプションを取得する際は、`getDefaultOptions()` の代わりに `getOptions()` を使用してください。

```java
// 変更前
ChatOptions options = chatModel.getDefaultOptions();

// 変更後
ChatOptions options = chatModel.getOptions();
```

#### 設定プロパティのフラット化 {#_configuration_properties_flattening}

上記のチャット設定の変更に基づき、他のすべてのモデル（Embedding、Image、Audio、Moderation、OCR など）の設定プロパティで `.options` プレフィックスが使用されなくなりました。
例えば、以前の `spring.ai.openai.embedding.options.model` は `spring.ai.openai.embedding.model` になりました。
移行をスムーズに行うために、`.options` を含む形式の設定プロパティも非推奨として提供されています。

##### 影響 {#_impact_35}

- `*Properties` クラスの `getOptions()` メソッドは非推奨となりました。
- `*Properties` 内のネストされた `Options` クラスは非推奨となりました。
- `toOptions()` メソッドは、ネストされた `Options` クラスからルートの `*Properties` クラスに移動されました。

##### 移行手順 {#_migration_31}

`application.properties` または `application.yml` を更新して、プロパティキーから `.options` セグメントを削除してください。

```properties
# 変更前
spring.ai.openai.embedding.options.model=text-embedding-3-small

# 変更後
spring.ai.openai.embedding.model=text-embedding-3-small
```

Java コードでは、ルートの properties クラスを直接使用して options にアクセスするか、`toOptions()` を呼び出します。

```java
// 変更前
String model = properties.getOptions().getModel();
OpenAiEmbeddingOptions options = properties.getOptions().toOptions();

// 変更後
String model = properties.getModel();
OpenAiEmbeddingOptions options = properties.toOptions();
```

#### Options ビルダーでの `N()` から `n()` への名称変更 {#_renamed_n_to_n_in_options_builders}

Java の命名規則に合わせるため、さまざまな `*Options` および設定プロパティクラスの `N()` ビルダーメソッドが `n()` に名称変更されました。

##### 影響 {#_impact_36}

- これらのビルダーで `.N(value)` を呼び出している Java コードはコンパイルに失敗します。

##### 移行手順 {#_migration_32}

代わりに `.n(value)` を呼び出すようにコードを更新してください。

```java
// 変更前
OpenAiChatOptions.builder().N(1).build();

// 変更後
OpenAiChatOptions.builder().n(1).build();
```

### Ollama {#_ollama}

#### 名称変更: `spring.ai.ollama.chat.think-option` から `spring.ai.ollama.chat.think` へ {#_renamed_spring_ai_ollama_chat_think_option_to_spring_ai_ollama_chat_think}

設定プロパティ `spring.ai.ollama.chat.think-option` が `spring.ai.ollama.chat.think` に名称変更されました。

これに応じて `application.properties` または `application.yml` を更新してください。

```properties
# 変更前
spring.ai.ollama.chat.think-option=true

# 変更後
spring.ai.ollama.chat.think=true
```

### Minimax 専用サポートの Anthropic サポートへの置き換え {#_minimax_dedicated_support_superseded_by_anthropic_support}

[Minimax 自身による推奨](https://platform.minimax.io/docs/api-reference/text-anthropic-api)に従い、Minimax 専用サポートは削除され、Anthropic サポートを使用する形に変更されました。
代わりに Spring AI の Anthropic サポートを使用し、ベース URL に `\https://api.minimax.io/anthropic` を設定して MiniMax モデルを指定してください。
Embedding はサポートされなくなりました。

### JSON ユーティリティのリファクタリング {#_json_utilities_refactoring}

#### 新機能: `JsonHelper` と更新された `JacksonUtils` {#_new_jsonhelper_and_updated_jacksonutils}

JSON のシリアライズおよびデシリアライズを実行する標準的な方法として、新しい `JsonHelper` クラスが `spring-ai-commons` に導入されました。
インスタンス化が可能でカスタムの `JsonMapper` を受け取ることができるため、ユースケースごとに JSON の動作を簡単にカスタマイズできます。
`JacksonUtils` には、共有の事前設定済み `JsonMapper` インスタンスを返す新しい `getDefaultJsonMapper()` 静的メソッドが追加されました。

`JsonHelper` は、これまで `JsonParser`、`ModelOptionsUtils`、`McpJsonParser` に分散していた JSON 操作を一元化します。
デフォルトコンストラクターは、`JacksonUtils.getDefaultJsonMapper()` からの共有マッパーを使用します。
異なるシリアライズ設定が必要な場合は、カスタムの `JsonMapper` を注入してください。

```java
// デフォルト — JacksonUtils からの共有 JsonMapper を使用
JsonHelper jsonHelper = new JsonHelper();

// カスタム — 独自の JsonMapper を提供
JsonMapper myMapper = JsonMapper.builder()
    .addModule(new JavaTimeModule())
    .build();
JsonHelper customHelper = new JsonHelper(myMapper);
```

#### 非推奨: `JsonParser` {#_deprecated_jsonparser}

`JsonParser`（`org.springframework.ai.util.json` 内）は将来の削除に向けて非推奨となりました。すべてのメソッドは `JsonHelper` に委譲されます。

##### 影響 {#_impact_37}

`JsonParser` のメソッドを呼び出しているコードでは、コンパイル時に非推奨の警告が表示されます。

##### 移行手順 {#_migration_33}

| 変更前 | 変更後 |
| --- | --- |
| `JsonParser.getJsonMapper()` | `JacksonUtils.getDefaultJsonMapper()` |
| `JsonParser.fromJson(json, MyType.class)` | `jsonHelper.fromJson(json, MyType.class)` |
| `JsonParser.fromJson(json, type)` | `jsonHelper.fromJson(json, type)` |
| `JsonParser.toJson(object)` | `jsonHelper.toJson(object)` |
| `JsonParser.toTypedObject(value, type)` | `jsonHelper.convertToTypedObject(value, type)` |

#### 削除: `ModelOptionsUtils` からの JSON メソッドの削除 {#_removed_json_methods_from_modeloptionsutils}

モデルオプションが Jackson に直接依存しなくなったため、`ModelOptionsUtils` の以下のメンバーが削除されました。

| 削除されたメンバー | 代替手段 |
| --- | --- |
| `ModelOptionsUtils.JSON_MAPPER` | `JacksonUtils.getDefaultJsonMapper()` |
| `ModelOptionsUtils.jsonToMap(String)` | `jsonHelper.fromJsonToMap(json)` |
| `ModelOptionsUtils.jsonToObject(String, Class<T>)` | `jsonHelper.fromJson(json, type)` |
| `ModelOptionsUtils.toJsonString(Object)` | `jsonHelper.toJson(object)` |
| `ModelOptionsUtils.toJsonStringPrettyPrinter(Object)` | `JacksonUtils.getDefaultJsonMapper().writerWithDefaultPrettyPrinter().writeValueAsString(object)` |
| `ModelOptionsUtils.getJsonSchema(Type, boolean)` | `JsonSchemaUtils.getJsonSchema(type, toUpperCase)` |
| `ModelOptionsUtils.getJsonSchema(Type)` | `JsonSchemaUtils.getJsonSchema(type)` |
| `ModelOptionsUtils.toUpperCaseTypeValues(ObjectNode)` | `JsonSchemaUtils.toUpperCaseTypeValues(node)` |

##### 影響 {#_impact_38}

削除されたフィールドまたはメソッドを参照しているコードはコンパイルに失敗します。

##### 移行手順 {#_migration_34}

```java
// 変更前
import org.springframework.ai.model.ModelOptionsUtils;

Map<String, Object> map = ModelOptionsUtils.jsonToMap(jsonString);
String json = ModelOptionsUtils.toJsonString(myObject);
JsonMapper mapper = ModelOptionsUtils.JSON_MAPPER;

// 変更後
import org.springframework.ai.util.JsonHelper;
import org.springframework.ai.util.JacksonUtils;

private static final JsonHelper jsonHelper = new JsonHelper();

Map<String, Object> map = jsonHelper.fromJsonToMap(jsonString);
String json = jsonHelper.toJson(myObject);
JsonMapper mapper = JacksonUtils.getDefaultJsonMapper();
```

#### 削除: `McpJsonParser` {#_removed_mcpjsonparser}

`McpJsonParser`（`org.springframework.ai.mcp.annotation.method.tool.utils` 内）は削除されました。
その機能は `JsonHelper` でカバーされるようになりました。

##### 移行手順 {#_migration_35}

| 変更前 | 変更後 |
| --- | --- |
| `McpJsonParser.toMap(object)` | `jsonHelper.convertToMap(object)` |
| `McpJsonParser.fromMap(map, MyType.class)` | `jsonHelper.convertFromMap(map, MyType.class)` |
| `McpJsonParser.fromMap(map, typeReference)` | `jsonHelper.convertFromMap(map, parameterizedTypeReference)` |

### MCP Elicitation API: `TypeReference` から `ParameterizedTypeReference` への置き換え {#_mcp_elicitation_api_typereference_replaced_by_parameterizedtypereference}

`McpAsyncRequestContext` および `McpSyncRequestContext` において、以前は `tools.jackson.core.type.TypeReference<T>` を受け取っていた `elicit(…)` オーバーロードが、`org.springframework.core.ParameterizedTypeReference<T>` を受け取るようになりました。

#### 影響 {#_impact_39}

Jackson の `TypeReference` を使用してこれらのメソッドを呼び出しているコードは、コンパイルに失敗します。

影響を受けるメソッドシグネチャ:

- `McpAsyncRequestContext.elicit(TypeReference<T>)`
- `McpAsyncRequestContext.elicit(Consumer<ElicitationSpec>, TypeReference<T>)`
- `McpSyncRequestContext.elicit(TypeReference<T>)`
- `McpSyncRequestContext.elicit(Consumer<ElicitationSpec>, TypeReference<T>)`

#### 移行手順 {#_migration_36}

Jackson の `TypeReference` 匿名クラスを Spring の `ParameterizedTypeReference` 匿名クラスに置き換えてください。

```java
// 変更前
import tools.jackson.core.type.TypeReference;

Mono<StructuredElicitResult<Map<String, Object>>> result =
    context.elicit(e -> e.message("Please fill in the form"),
        new TypeReference<Map<String, Object>>() {});

// 変更後
import org.springframework.core.ParameterizedTypeReference;

Mono<StructuredElicitResult<Map<String, Object>>> result =
    context.elicit(e -> e.message("Please fill in the form"),
        new ParameterizedTypeReference<Map<String, Object>>() {});
```

同じ変更が `McpSyncRequestContext` にも適用されます。

```java
// 変更前
StructuredElicitResult<Person> result =
    context.elicit(e -> e.message("Provide your details"),
        new TypeReference<Person>() {});

// 変更後
StructuredElicitResult<Person> result =
    context.elicit(e -> e.message("Provide your details"),
        new ParameterizedTypeReference<Person>() {});
```

### Google GenAI Embedding: `GoogleGenAiEmbeddingConnectionDetails` のパッケージ変更 {#_google_genai_embedding_googlegenaiembeddingconnectiondetails_package_change}

`GoogleGenAiEmbeddingConnectionDetails` は、`org.springframework.ai.google.genai` から `org.springframework.ai.google.genai.embedding` に移動されました。

#### 影響 {#_impact_40}

`GoogleGenAiEmbeddingConnectionDetails` を直接インポートしているコードはコンパイルに失敗します。

#### 移行手順 {#_migration_37}

インポート文を更新してください。

```java
// 変更前
import org.springframework.ai.google.genai.GoogleGenAiEmbeddingConnectionDetails;

// 変更後
import org.springframework.ai.google.genai.embedding.GoogleGenAiEmbeddingConnectionDetails;
```

### ChatClient のツール呼び出し {#_chatclient_tool_calling}

#### `ToolCallingAdvisor` の自動登録 {#_automatic_toolcallingadvisor_registration}

`ChatClient` はアドバイザーチェーンに `ToolCallingAdvisor` を常に自動登録するようになったため（明示的に無効化されている場合を除く）、ツールが静的に設定されたか、実行時に別のアドバイザーによって注入されたかに関係なく、モデルから要求されたツール呼び出しは自動的に処理されます。

##### 影響 {#_impact_41}

明示的に `ToolCallingAdvisor` を追加している既存のコードでは、アドバイザーがチェーン内に 2 回（明示的な追加によるものと自動登録によるもの）存在することになります。

##### 移行手順 {#_migration_38}

チェーンから明示的な `ToolCallingAdvisor` を削除し、自動登録に任せてください。カスタム設定が必要な場合は、`ChatClient` の構築時に設定済みの `ToolCallingAdvisor.Builder` を指定するか（[デフォルトの ToolCallingAdvisor のカスタマイズ](./api/chatclient.md#_customizing_the_default_toolcallingadvisor) セクションを参照）、自動登録を無効にしてアドバイザーを手動で登録してください。

```java
// 変更前 — 手動登録
chatClient.prompt("What's the weather?")
    .tools(weatherTool)
    .advisors(ToolCallingAdvisor.builder().build())
    .call().content();

// 変更後 — 自動登録が処理するため、明示的なアドバイザーは不要
chatClient.prompt("What's the weather?")
    .tools(weatherTool)
    .call().content();

// または、完全な制御を維持するために自動登録を明示的に無効化
chatClient.prompt("What's the weather?")
    .tools(weatherTool)
    .advisors(
        AdvisorParams.toolCallingAdvisorAutoRegister(false),
        ToolCallingAdvisor.builder().build()
    )
    .call().content();
```

#### 新機能: `ToolAdvisor` マーカーインターフェース {#_new_tooladvisor_marker_interface}

`ToolAdvisor` マーカーインターフェースが追加されました。`ToolCallingAdvisor` はこれを実装しています。`DefaultChatClient` は、`ToolCallingAdvisor` を自動登録するかどうかを判断するためにこのマーカーをチェックします。チェーン内のいずれかのアドバイザーがすでに `ToolAdvisor` を実装している場合、自動登録はスキップされます。

ツール呼び出しのライフサイクルを管理するカスタムアドバイザーは、重複して `ToolCallingAdvisor` が自動追加されるのを防ぐために `ToolAdvisor` を実装する必要があります。

#### 新機能: `MemoryAdvisor` マーカーインターフェース {#_new_memoryadvisor_marker_interface}

`MemoryAdvisor` マーカーインターフェースが追加されました。`BaseChatMemoryAdvisor` はこれを拡張するようになりました。`DefaultChatClient` はこのマーカーを使用してダウンストリームのメモリアドバイザーを検出し、それが存在する場合は `ToolCallingAdvisor` の内部会話履歴を無効にします。

`BaseChatMemoryAdvisor` を拡張していないものの、ツール呼び出しの自動登録ロジックと統合する必要があるカスタムメモリアドバイザーは、`MemoryAdvisor` を実装する必要があります。

#### 新機能: カスタム `ToolCallingAdvisor` 設定用の `ChatClient.builder()` オーバーロード {#_new_chatclient_builder_overload_for_custom_toolcallingadvisor_configuration}

新しい 5 引数の `ChatClient.builder()` 静的メソッドと、対応する `DefaultChatClientBuilder` コンストラクターが、自動登録時に使用されるアドバイザーを設定するための `ToolCallingAdvisor.Builder<?>` を受け入れるようになりました。

```java
ChatClient chatClient = ChatClient
    .builder(chatModel, observationRegistry, null, null,
            ToolCallingAdvisor.builder().toolCallingManager(myToolCallingManager))
    .build();
```

Spring Boot ユーザーは、代わりに以下のいずれかを使用することをお勧めします。

- `spring.ai.chat.client.tool-calling.advisor-order` を設定して、チェーン内でのアドバイザーの位置を制御する。
- `ToolCallingAdvisor.Builder<?>` Bean を宣言して、自動設定されたビルダーを完全に置き換える（`@ConditionalOnMissingBean` によって抑制されます）。

#### 削除: `ChatClient` 上の `ToolSpec` Consumer API {#_removed_toolspec_consumer_api_on_chatclient}

`tools(Consumer<ToolSpec>)` / `defaultTools(Consumer<ToolSpec>)` API および `ChatClient.ToolSpec` インターフェースが削除されました。`tools(Object…)` / `defaultTools(Object…)` メソッドは、`ToolCallback`、`ToolCallbackProvider`、`@Tool` アノテーション付き POJO インスタンス、およびこれらの型のコレクションや配列を直接受け入れるようになりました。コンテキストは、専用の `toolContext()` / `defaultToolContext()` メソッドを介して個別に設定します。

##### 移行手順 {#_migration_39}

```java
// 変更前
chatClient.prompt()
    .tools(t -> t.callbacks(myCallback).context("tenantId", "acme"))
    .call().content();

// 変更後
chatClient.prompt()
    .tools(myCallback)
    .toolContext(Map.of("tenantId", "acme"))
    .call().content();
```

`ChatClientRequestSpec` の個別の `toolCallbacks()` メソッドおよび `ChatClient.Builder` の `defaultToolCallbacks()` は、`tools(Object…)` / `defaultTools(Object…)` の採用に伴い非推奨となりました。

#### 変更: `MethodToolCallbackProvider` が `IllegalStateException` の代わりに `IllegalArgumentException` をスロー {#_changed_methodtoolcallbackprovider_throws_illegalargumentexception_instead_of_illegalstateexception}

`MethodToolCallbackProvider` は、以下の 2 つのケースにおいて（`IllegalStateException` の代わりに）`IllegalArgumentException` をスローするようになりました。

- ツールオブジェクトに `@Tool` アノテーション付きメソッドが存在しない場合。
- 複数のツールオブジェクトが重複した名前を持つコールバックを生成した場合。

##### 影響 {#_impact_42}

`MethodToolCallbackProvider` から（直接または `ToolCallbacks.from()` 経由で）スローされる `IllegalStateException` をキャッチしているコードは更新する必要があります。

```java
// 変更前
try {
    ToolCallbacks.from(myObject);
}
catch (IllegalStateException e) { ... }

// 変更後
try {
    ToolCallbacks.from(myObject);
}
catch (IllegalArgumentException e) { ... }
```

#### 削除: Spring Bean によるツールの解決（`SpringBeanToolCallbackResolver`） {#_removed_spring_bean_tool_resolution_springbeantoolcallbackresolver}

`SpringBeanToolCallbackResolver`、およびプレーンな `Function` / `Supplier` / `Consumer` Bean を宣言して `toolNames()` で名前によって参照するパターンは削除されました。`toolNames()` メソッドは、すべてのチャットオプションクラスおよび `ChatClient` から削除されました。

##### 移行手順 {#_migration_40}

素の関数型 Bean の代わりに、`ToolCallback` Bean を直接宣言してください。

```java
// 変更前 — 実行時に名前で解決されるプレーンな Function Bean
@Bean
@Description("Get the weather in location")
Function<WeatherRequest, WeatherResponse> currentWeather() {
    return weatherService::getWeather;
}

// 変更後 — 明示的な ToolCallback Bean
@Bean
ToolCallback currentWeather() {
    return FunctionToolCallback.builder("currentWeather", weatherService::getWeather)
        .description("Get the weather in location")
        .inputType(WeatherRequest.class)
        .build();
}
```

その後、`tools()` を使用して Bean を直接登録します。

```java
chatClient.prompt("What's the weather like in Copenhagen?")
    .tools(currentWeather)
    .call().content();
```

または、宣言的アプローチとして `@Tool` アノテーション付きメソッドを使用してください（[Tools API](./api/tools.md) を参照）。

### Cloud Bindings {#_cloud_bindings}

[github.com/spring-cloud/spring-cloud-bindings](https://github.com/spring-cloud/spring-cloud-bindings) との統合を提供していた `spring-ai-spring-cloud-bindings` モジュールは削除されました。

### BeanOutputConverter の JSON Schema 生成 {#_beanoutputconverter_json_schema_generation}

`BeanOutputConverter` は JSON Schema の生成を `JsonSchemaGenerator` に委譲するようになり、構造化出力変換がツール呼び出しで使用される JSON Schema の動作と整合するようになりました。

#### 影響 {#_impact_43}

- プライマリコンストラクターでオプショナルな Kotlin プロパティ（null 許容、またはデフォルト値付きで宣言されたもの）は、JSON Schema の `required` 配列に含まれなくなりました。
- `@JsonProperty(required = false)` でアノテーションされたプロパティ（`required` が指定されていない `@JsonProperty` 宣言を含む）は、必須として扱われなくなりました。
- 生成されるスキーマには、ツール呼び出しで使用されるフォーマット規約に合わせて、プリミティブ型の OpenAPI スタイルの `format` ヒント（例: `int` には `int32`、`long` には `int64`、`LocalDateTime` には `date-time`）が含まれるようになりました。
- `BeanOutputConverter.postProcessSchema(JsonNode)` 拡張ポイントは削除されました。このメソッドをオーバーライドしているカスタムサブクラスはコンパイルに失敗します。

#### 移行手順 {#_migration_41}

JSON Schema の生成をカスタマイズするには、代わりに `BeanOutputConverter.generateSchema()` をオーバーライドしてください。サブクラスは `super.generateSchema()` に委譲することで、デフォルトのスキーマを後処理できます。

```java
// 変更前
class CustomConverter extends BeanOutputConverter<MyType> {

    CustomConverter() {
        super(MyType.class);
    }

    @Override
    protected void postProcessSchema(JsonNode schema) {
        // スキーマを変更
    }
}

// 変更後
class CustomConverter extends BeanOutputConverter<MyType> {

    CustomConverter() {
        super(MyType.class);
    }

    @Override
    protected String generateSchema() {
        String schema = super.generateSchema();
        // スキーマを後処理
        return schema;
    }
}
```

### Azure Cosmos DB サポート {#_azure_cosmos_db_support}

Azure Cosmos DB ベクターストア（`spring-ai-azure-cosmos-db-store`）およびチャットメモミリポジトリ（`spring-ai-model-chat-memory-repository-cosmos-db`）モジュールは、対応する自動設定およびスターターとともに Spring AI プロジェクトから削除されました。

Azure Cosmos DB のサポートは、Azure Cosmos DB チームによってメンテナンスされる外部モジュールとして利用可能になりました。
ドキュメントおよび依存関係の座標については、[azurecosmosdb.github.io/spring-ai/docs/index.html](https://azurecosmosdb.github.io/spring-ai/docs/index.html) を参照してください。

### MCP SDK の破壊的変更: 必須フィールド {#_mcp_sdk_breaking_changes_required_fields}

MCP SDK は、コンパクトレコードコンストラクターの `Assert.notNull()` を通じて、以前はオプショナルだったフィールドを構築時に必須とするよう強制します。

#### 破壊的変更: `CreateMessageResult` — `model` が必須に {#_breaking_createmessageresult_model_now_required}

```java
// 変更前
CreateMessageResult.builder()
    .content(TextContent.builder(response).build())
    .build();

// 変更後
CreateMessageResult.builder(Role.ASSISTANT, response, modelHint)
    .build();
```

#### 破壊的変更: `CreateMessageRequest` — `maxTokens` が必須に {#_breaking_createmessagerequest_maxtokens_now_required}

```java
// 変更前
CreateMessageRequest.builder()
    .messages(messages)
    .build();

// 変更後
CreateMessageRequest.builder(messages, 500)
    .build();
```

#### 非推奨のビルダー API {#_deprecated_builder_apis}

以下の引数なしコンストラクターおよび `builder()` メソッドは非推奨となり、必須引数を事前に要求するファクトリメソッドが推奨されます。

| 非推奨 | 代替手段 |
| --- | --- |
| `new TextContent(text)` | `TextContent.builder(text).build()` |
| `new ReadResourceResult(contents)` | `ReadResourceResult.builder(contents).build()` |
| `new GetPromptResult(description, messages)` | `GetPromptResult.builder(messages).description(description).build()` |
| `new ProgressNotification(token, progress, total, message)` | `ProgressNotification.builder(token, progress).total(total).message(message).build()` |
| `LoggingMessageNotification.builder()` | `LoggingMessageNotification.builder(level, data)` |
| `ElicitRequest.builder()` | `ElicitRequest.builder(message, requestedSchema)` |
| `CallToolRequest.builder()` | `CallToolRequest.builder(name)` |

### 可観測性（Observability） {#_observability}

#### ツール呼び出し（Tool Calling） {#_tool_calling_2}

ツール呼び出し操作に対して生成される observation（オブザベーション）が以下のように変更されました。

- スパン名が `tool_call <tool-name>` ではなく `execute_tool <tool-name>` になりました。
- メトリック/スパン属性 `gen_ai.operation.name` の値が `framework` ではなく `execute_tool` になりました。
- ツールタイプ（例: `function`）を取得するための新しいメトリック/スパン属性 `spring.ai.tool.type` が導入されました。
- チャットモデルによって識別されたツール呼び出し ID を取得するための新しいスパン属性 `spring.ai.tool.call.id` が導入されました。

### 削除されたモジュール {#_removed_modules}

#### `spring-ai-hanadb-store` モジュールの削除 {#_spring_ai_hanadb_store_module_removal}

`spring-ai-hanadb-store` モジュールは Spring AI から***削除***されました。

### チャットメモリアドバイザー: 会話 ID（Conversation ID）が必須に {#_chat_memory_advisors_conversation_id_is_now_required}

組み込みのメモリアドバイザー（`MessageChatMemoryAdvisor` および `VectorStoreChatMemoryAdvisor`）において、会話 ID がオプショナルではなくなりました。
これらのアドバイザーを介したすべての呼び出しで、アドバイザーコンテキストを介して `ChatMemory.CONVERSATION_ID` を指定する必要があります。
値が存在しないか `null` の場合、アドバイザーは即座に `IllegalArgumentException` をスローします。

#### 削除: `ChatMemory.DEFAULT_CONVERSATION_ID` {#_removed_chatmemory_default_conversation_id}

定数 `ChatMemory.DEFAULT_CONVERSATION_ID`（値 `"default"`）は、`ChatMemory` インターフェースから削除されました。

##### 影響 {#_impact_44}

この定数を参照しているコードはコンパイルに失敗します。

##### 移行手順 {#_migration_42}

`ChatMemory.DEFAULT_CONVERSATION_ID` への参照を、明示的な会話 ID 文字列またはセッション/ユーザーコンテキストから取得した値に置き換えてください。

```java
// 変更前
String conversationId = ChatMemory.DEFAULT_CONVERSATION_ID;

// 変更後
String conversationId = "my-conversation-id";
```

#### 削除: メモリアドバイザー上の `.conversationId()` ビルダーメソッド {#_removed_conversationid_builder_method_on_memory_advisors}

`.conversationId(String)` ビルダーメソッドは、`MessageChatMemoryAdvisor.Builder` および `VectorStoreChatMemoryAdvisor.Builder` から削除されました。
構築時にデフォルトの会話 ID を設定することはサポートされなくなりました。

##### 影響 {#_impact_45}

これらのビルダーのいずれかで `.conversationId()` を呼び出しているコードはコンパイルに失敗します。

##### 移行手順 {#_migration_43}

`.conversationId()` ビルダーの呼び出しを削除し、呼び出し時に `ChatMemory.CONVERSATION_ID` を使用してアドバイザーコンテキスト経由で常に会話 ID を指定するようにしてください。

```java
// 変更前
ChatClient chatClient = ChatClient.builder(chatModel)
    .defaultAdvisors(MessageChatMemoryAdvisor.builder(chatMemory)
        .conversationId("my-session")
        .build())
    .build();

chatClient.prompt()
    .user("Hello!")
    .call()
    .content();

// 変更後
ChatClient chatClient = ChatClient.builder(chatModel)
    .defaultAdvisors(MessageChatMemoryAdvisor.builder(chatMemory).build())
    .build();

chatClient.prompt()
    .user("Hello!")
    .advisors(a -> a.param(ChatMemory.CONVERSATION_ID, "my-session"))
    .call()
    .content();
```

#### 変更: `BaseChatMemoryAdvisor.getConversationId()` のシグネチャ {#_changed_basechatmemoryadvisor_getconversationid_signature}

デフォルトメソッド `BaseChatMemoryAdvisor.getConversationId(Map, String)` が `getConversationId(Map)` に置き換えられました。

##### 影響 {#_impact_46}

2 引数の形式をオーバーライドまたは呼び出しているカスタムアドバイザーの実装はコンパイルに失敗します。

##### 移行手順 {#_migration_44}

オーバーライドおよび呼び出し元を単一引数の形式に更新してください。メソッドを呼び出す前に、コンテキストに常に `ChatMemory.CONVERSATION_ID` が含まれていることを確認してください。

```java
// 変更前
String conversationId = getConversationId(context, this.defaultConversationId);

// 変更後
String conversationId = getConversationId(context); // CONVERSATION_ID が不在の場合はスロー
```

### 削除: `PromptChatMemoryAdvisor` {#_removed_promptchatmemoryadvisor}

`PromptChatMemoryAdvisor` は削除されました。代替として `MessageChatMemoryAdvisor` を使用してください。

#### 影響 {#_impact_47}

`PromptChatMemoryAdvisor` をインポートまたは参照しているコードはコンパイルに失敗します。

#### 移行手順 {#_migration_45}

`PromptChatMemoryAdvisor` を `MessageChatMemoryAdvisor` に置き換えてください。ビルダー API は同一です。
`MessageChatMemoryAdvisor` は、システムプロンプトにプレーンテキストとしてメモリを挿入する代わりに、プロンプト内のチャットメッセージとして会話履歴を直接含めます。

```java
// 変更前
ChatClient chatClient = ChatClient.builder(chatModel)
    .defaultAdvisors(PromptChatMemoryAdvisor.builder(chatMemory).build())
    .build();

// 変更後
ChatClient chatClient = ChatClient.builder(chatModel)
    .defaultAdvisors(MessageChatMemoryAdvisor.builder(chatMemory).build())
    .build();
```

### ChatClient の Options で Builder が必須に {#_chatclient_options_now_require_a_builder}

`ChatClient` を使用する場合、`.options()` / `.defaultOptions()` メソッドは、完全にビルドされた `ChatOptions` インスタンスではなく、`ChatOptions.Builder`（またはプロバイダー固有のビルダーのサブタイプ）を受け入れるようになりました。
この変更は、メソッドのジェネリック型制約 `<B extends ChatOptions.Builder<?>>` によってコンパイル時に強制されます。

options ビルダーは最初のアドバイザーが呼び出される前にモデルのデフォルト options とマージされるため、明示的に設定したフィールドのみがデフォルト値をオーバーライドします。

```java
// 変更前 — ビルド済みの ChatOptions インスタンスを渡す（ChatClient ではコンパイルできなくなりました）
ChatOptions opts = AnthropicChatOptions.builder()
    .maxTokens(100)
    .temperature(0.7)
    .build();
String response = chatClient.prompt("Tell me a joke")
    .options(opts)
    .call().content();

// 変更後 — ビルダーを直接渡す
String response = chatClient.prompt("Tell me a joke")
    .options(AnthropicChatOptions.builder()
        .maxTokens(100)
        .temperature(0.7))
    .call().content();
```

::: info
この制限は `ChatClient` にのみ適用されます。`ChatModel.call(Prompt)` を直接呼び出す場合、プロンプトにはモデルが期待する具象型の完全にビルドされた `ChatOptions` インスタンス（*例:* `AnthropicChatModel` の場合は `AnthropicChatOptions`）を含める必要があります。`ChatModel` はオプションをマージ***しません***。`Prompt.getOptions()` が null でない場合はそのまま使用され、`null` の場合はモデル自身のデフォルトオプションが代わりに使用されます。`ChatModel` レベルでの部分的なマージは行われません。
:::

#### パブリック API からの `buildRequestPrompt` の削除 {#_buildrequestprompt_removed_from_public_api}

`buildRequestPrompt` メソッドはパブリック API ではなくなりました。
これは以前誤って公開されていたものであり、private または package-private の可視性に戻されました。

### OpenAI Java SDK への移行 {#_openai_java_sdk_transition}

Spring AI は、`spring-ai-openai` モジュール内のすべての OpenAI モデル（Chat、Embeddings、Image、Audio Speech、Audio Transcription、Moderation）の内部処理に、公式の `openai-java` SDK を使用するようになりました。

この移行はシームレスに行われるはずであり、`spring-ai-openai` モジュールの既存ユーザーに対して***大きな破壊的変更は想定されていません***。
すべてのプロパティ（`spring.ai.openai.*` プレフィックスを持つもの）、ビルダー、オプションは完全に維持されます。既存の `extraBody` 設定パラメータは、`openai-java` SDK 内の基盤となる `additionalBodyProperties` に透過的にマッピングされます。

#### `spring-ai-azure-openai` モジュールの削除 {#_spring_ai_azure_openai_module_removal}

`spring-ai-azure-openai` モジュール（および関連する Spring Boot スターター `spring-ai-starter-model-azure-openai` と自動設定 `spring-ai-autoconfigure-model-azure-openai`）は、Spring AI から***削除***されました。

既存のユーザーは代わりに `spring-ai-openai` モジュール（および関連するスターターと自動設定）を使用し、クラス名（例: `Azure` プレフィックスの削除）および設定プロパティを適宜修正してください。

#### `spring-ai-openai-sdk` モジュールの削除 {#_spring_ai_openai_sdk_module_removal}

`spring-ai-openai-sdk` モジュール（および関連する Spring Boot スターター `spring-ai-starter-model-openai-sdk` と自動設定 `spring-ai-autoconfigure-model-openai-sdk`）は、Spring AI から***削除***されました。

既存のユーザーは代わりに `spring-ai-openai` モジュール（および関連するスターターと自動設定）を使用し、クラス名（例: `Sdk` サフィックスの削除）および設定プロパティを適宜修正してください。

#### `spring-ai-oci-genai` モジュールの削除 {#_spring_ai_oci_genai_module_removal}

関連するモジュールは [github.com/oracle/spring-cloud-oracle/tree/main/spring-ai-oracle](https://github.com/oracle/spring-cloud-oracle/tree/main/spring-ai-oracle) で確認できるようになりました。

### MCP Java SDK が 2.0.0 にアップグレード {#_mcp_java_sdk_upgraded_to_2_0_0}

Spring AI 2.0.0 では、MCP Java SDK が `1.1.x` から `2.0.0` にアップグレードされました。このリリースでは、SDK レベルでいくつかの破壊的変更が導入されており、MCP の型と直接やり取りするアプリケーションに影響を与える可能性があります。

#### サーバーサイドでのツール入力検証のデフォルト有効化 {#_server_side_tool_input_validation_enabled_by_default}

MCP サーバーは、ツールハンドラーを呼び出す前に、ツールの JSON スキーマに照らし合わせて受信したツール引数を検証するようになりました。
検証に失敗すると、`isError=true` とわかりやすいエラーメッセージを含む `CallToolResult` が生成されます。

##### 影響 {#_impact_48}

以前は緩い型付けやツールの引数不足を受け入れていた既存の MCP サーバーは、不適合な引数を送信するクライアントに対して検証エラーを返すようになる可能性があります。

##### 移行手順 {#_migration_46}

ツール定義に正確な JSON スキーマが含まれていること、およびすべてのクライアントが適合する引数を送信していることを確認してください。
検証を無効にして 2.0 より前の動作に戻すには、サーバービルダーで `validateToolInputs(false)` を設定します。

```java
McpServer.sync(transportProvider)
    .validateToolInputs(false)
    .tool(myTool, handler)
    .build();
```

::: info
`@McpTool` アノテーションを使用する場合、Spring AI はメソッドパラメータから JSON スキーマを自動的に生成します。これらのスキーマは組み込みのバリデーターと互換性があり、追加のアクションは不要です。
:::

#### `Tool.inputSchema` が `JsonSchema` から `Map<String, Object>` へ変更 {#_tool_inputschema_changed_from_jsonschema_to_map}

`McpSchema.Tool.inputSchema()`（および `outputSchema()`）は、以前の `JsonSchema` レコードの代わりに `Map<String, Object>` を返すようになりました。
これにより、任意の JSON Schema ダイアレクトキーワード（`$ref`、`unevaluatedProperties`、ベンダー拡張など）が切り落とされることなくラウンドトリップできるようになります。

##### 影響 {#_impact_49}

`tool.inputSchema()` を `JsonSchema` オブジェクトとして使用しているコードはコンパイルに失敗します。

##### 移行手順 {#_migration_47}

`Map<String, Object>` に切り替えてください。

```java
// 変更前
McpSchema.JsonSchema schema = tool.inputSchema();

// 変更後
Map<String, Object> schema = tool.inputSchema();
```

`McpSchema.Tool.Builder` 経由でツールを構築する場合、後方互換性のために非推奨の `inputSchema(JsonSchema)` ヘルパーを引き続き利用できますが、`inputSchema(Map)` または `inputSchema(McpJsonMapper, String)` の使用が推奨されます。

::: info
`@McpTool` アノテーションまたは Spring AI の `SyncMcpToolProvider` / `AsyncMcpToolProvider` を使用しているアプリケーションは影響を受けません。Spring AI がスキーマの生成を内部的に処理します。
:::

#### HTTP クライアントトランスポートからの `Builder.customizeRequest()` の削除 {#_builder_customizerequest_removed_from_http_client_transports}

非推奨となっていた `Builder.customizeRequest()` メソッドが、`HttpClientSseClientTransport.Builder` および `HttpClientStreamableHttpTransport.Builder` から削除されました。

##### 影響 {#_impact_50}

これらのビルダータイプで `.customizeRequest()` を直接呼び出しているコードはコンパイルに失敗します。

##### 移行手順 {#_migration_48}

`customizeRequest()` を `httpRequestCustomizer()`（同期）または `asyncHttpRequestCustomizer()`（非同期）に置き換えてください。

```java
// 変更前
HttpClientSseClientTransport.builder(baseUrl)
    .customizeRequest(req -> req.header("Authorization", "Bearer token"))
    .build();

// 変更後
HttpClientSseClientTransport.builder(baseUrl)
    .httpRequestCustomizer(req -> req.header("Authorization", "Bearer token"))
    .build();
```

::: info
すでに `McpClientCustomizer<B>` API に移行している場合、追加のアクションは必要ありません。
:::

#### シールされた（Sealed）MCP スキーマインターフェースの解除 {#_sealed_mcp_schema_interfaces_removed}

以下のインターフェースは `sealed` ではなくなりました。
`McpSchema.JSONRPCMessage`、`McpSchema.Request`、`McpSchema.Result`、`McpSchema.Notification`、
`McpSchema.ResourceContents`、`McpSchema.CompleteReference`、および `McpSchema.Content`。

##### 影響 {#_impact_51}

網羅性のためにシールされた階層構造に依存していたこれらの型に対する網羅的な `switch` 式は、`default` ブランチがないとコンパイルできなくなります。

##### 移行手順 {#_migration_49}

これらの型に対する網羅的な `switch` に `default` ブランチを追加してください。

```java
// 変更前 (McpSchema.Content が sealed だったため default は不要)
String text = switch (content) {
    case McpSchema.TextContent tc   -> tc.text();
    case McpSchema.ImageContent ic  -> "[image]";
    case McpSchema.EmbeddedResource er -> "[resource]";
};

// 変更後
String text = switch (content) {
    case McpSchema.TextContent tc   -> tc.text();
    case McpSchema.ImageContent ic  -> "[image]";
    case McpSchema.EmbeddedResource er -> "[resource]";
    default -> throw new IllegalArgumentException("Unknown content type: " + content);
};
```

::: info
この変更は、アノテーションまたは Spring AI の上位レベルの抽象化を介して MCP を利用している大半の Spring AI ユーザーには影響しないと考えられます。
:::

### `Usage` における統一されたキャッシュ使用量メトリクス {#_unified_cache_usage_metrics_on_usage}

`org.springframework.ai.chat.metadata.Usage` インターフェースに、2 つのデフォルトメソッド `getCacheReadInputTokens()` および `getCacheWriteInputTokens()` が追加されました。どちらもプロバイダーが値をレポートしない場合は `null` を返します。

Anthropic、Bedrock Converse、OpenAI、Google GenAI がこれらを設定します。Anthropic と Bedrock は読み取り・書き込みの両方向、OpenAI と Google はキャッシュの読み取りのみを設定します。

これらの数値を取得するためにネイティブ型にキャストしたり、プロバイダー固有のメタデータキーを読み取ったりしていたコードは、このインターフェースメソッドに切り替えることができます。例については、[プロンプトキャッシュ使用量メトリクス](./api/usage-handling.md#_prompt_cache_usage_metrics) を参照してください。

### Anthropicモジュール {#_anthropic_module}

`spring-ai-anthropic` は、独自実装の `RestClient` / `WebClient` 実装に代わり、`com.anthropic:anthropic-java` をベースに構築されるようになりました。

ほとんどのアプリケーションにおいて、この変更は透過的です。Mavenアーティファクト、`spring.ai.anthropic.*` の設定、および `AnthropicChatModel` / `AnthropicChatOptions` / `ChatClient` APIは維持されており、`ChatClient` または `ChatModel.call(Prompt)` を経由するコードは更新する必要がありません。

`org.springframework.ai.anthropic.api` からインポートしていたコード、`AnthropicApi` 引数を使用して `AnthropicChatModel` を構築していたコード、または以前の `maxTokens` のデフォルト値に依存していたコードには対応が必要です。

#### 影響 {#_impact_52}

- `org.springframework.ai.anthropic.api.AnthropicApi` およびそのすべてのネストされたレコード型（`ChatCompletionRequest`、`ContentBlock`、`Tool`、`ToolChoice*`、ストリーミングイベントレコード）は削除されました。これらを参照するコードはコンパイルできなくなります。
- パブリックな `AnthropicChatModel(AnthropicApi, AnthropicChatOptions, …)` コンストラクタは削除されました。`AnthropicChatModel.builder()` を使用してください。
- `AnthropicChatOptions#maxTokens` のデフォルト値が `500` から `4096` に変更されました。古い上限に達していたレスポンスはより長く実行されるようになり、それに応じてトークン使用量が増加します。
- `AnthropicCacheOptions`、`AnthropicCacheStrategy`、`AnthropicCacheTtl`、`CacheBreakpointTracker`、および `CacheEligibilityResolver` は、`api`（および `api.utils`）からルートの `org.springframework.ai.anthropic` パッケージに移動しました。
- `AnthropicCacheType`、`StreamHelper`、および `metadata.AnthropicRateLimit` は削除されました。同等のSDK型（`CacheControlEphemeral`、`AsyncStreamResponse<RawMessageStreamEvent>`、`RateLimitException`）が直接使用されます。
- `CitationDocument` は `AnthropicCitationDocument` に名前が変更されました。
- `com.anthropic:anthropic-java` は、推移的依存関係として `com.squareup.okhttp3:okhttp` をクラスパスにもたらします。

#### 移行 {#_migration_50}

移動したキャッシュおよび引用（citation）クラスのインポートを更新します。

| 変更前 | 変更後 |
| --- | --- |
| `org.springframework.ai.anthropic.api.AnthropicCacheOptions` | `org.springframework.ai.anthropic.AnthropicCacheOptions` |
| `org.springframework.ai.anthropic.api.AnthropicCacheStrategy` | `org.springframework.ai.anthropic.AnthropicCacheStrategy` |
| `org.springframework.ai.anthropic.api.AnthropicCacheTtl` | `org.springframework.ai.anthropic.AnthropicCacheTtl` |
| `org.springframework.ai.anthropic.api.utils.CacheBreakpointTracker` | `org.springframework.ai.anthropic.CacheBreakpointTracker` |
| `org.springframework.ai.anthropic.api.utils.CacheEligibilityResolver` | `org.springframework.ai.anthropic.CacheEligibilityResolver` |
| `org.springframework.ai.anthropic.api.CitationDocument` | `org.springframework.ai.anthropic.AnthropicCitationDocument` |

`AnthropicCacheStrategy`（`NONE`、`TOOLS_ONLY`、`SYSTEM_ONLY`、`SYSTEM_AND_TOOLS`、`CONVERSATION_HISTORY`）および `AnthropicCacheTtl`（`FIVE_MINUTES`、`ONE_HOUR`）は同じenum値を保持します。

直接的なコンストラクタの使用をビルダーに置き換えます。

```java
// 変更前
AnthropicApi anthropicApi = new AnthropicApi(apiKey);
AnthropicChatModel chatModel = new AnthropicChatModel(anthropicApi, options);

// 変更後
AnthropicChatModel chatModel = AnthropicChatModel.builder()
    .apiKey(apiKey)
    .defaultOptions(options)
    .build();
```

コストを制限するために `500` トークンのデフォルト値に依存していた場合は、明示的に設定してください。

```java
AnthropicChatOptions.builder()
    .maxTokens(500)
    // ...
    .build();
```

SDKへの直接アクセス、ストリーミングの動作、プロンプトキャッシング、引用、および削除された型などの残りの部分については、[Anthropicモジュールの公式Java SDKへの移行](./api/chat/anthropic-migration.md)で説明しています。

#### 新しいチャットオプション {#_new_chat_options}

`spring-ai-anthropic` には4つの新しいチャットオプションも追加されました。それぞれの完全なリファレンスは[Anthropic Chat](./api/chat/anthropic-chat.md)にあります。主なポイントは以下のとおりです。

| オプション | 追加される機能 |
| --- | --- |
| 思考の表示 (Thinking display) | `thinkingEnabled` / `thinkingAdaptive` ビルダーでの `Display.SUMMARIZED` および `Display.OMITTED`。これにより、Claudeは推論全体を表に出すことなく思考バジェット（thinking budget）を使用できます。 |
| サービスクラス (Service tier) | Anthropicの優先キャパシティクラス向けの `AnthropicServiceTier.AUTO` / `STANDARD_ONLY`。プロパティ: `spring.ai.anthropic.chat.service-tier`。 |
| 組み込みWeb検索 (Built-in web search) | `AnthropicWebSearchTool` により、Claudeはリクエスト中にWebを検索できます。プロパティ: `spring.ai.anthropic.chat.web-search-tool.*` 配下。 |
| 推論地域 (Inference geo) | データレジデンシーのルーティングのための `inferenceGeo("us")` または `inferenceGeo("eu")`。プロパティ: `spring.ai.anthropic.chat.inference-geo`。 |

::: info
`1.1.x`（または `1.0.x`）からアップグレードする場合は、完全な `RestClient` → SDK の移行ガイドである [Anthropicモジュールの公式Java SDKへの移行](./api/chat/anthropic-migration.md) を参照してください。
:::

### MCPアノテーションがSpring AIに移行 {#_mcp_annotations_migrated_into_spring_ai}

`org.springaicommunity:mcp-annotations` 外部ライブラリは、`mcp-annotations` モジュールの依存関係から削除されました。
そのクラス群は、新しいパッケージ構造のもとでSpring AI自体のコンポーネントとなりました。

#### 影響 {#_impact_53}

- すべてのMCPアノテーションおよびプロバイダークラスの完全修飾名が新しくなりました。
- `org.springaicommunity:mcp-annotations` アーティファクトは、Spring AIによって推移的に提供されなくなりました。
- `org.springaicommunity.mcp.*` からインポートしているコードはコンパイルに失敗します。

#### パッケージ名の変更 {#_package_rename}

| 旧パッケージ | 新パッケージ |
| --- | --- |
| `org.springaicommunity.mcp.annotation.*` | `org.springframework.ai.mcp.annotation.*` |
| `org.springaicommunity.mcp.method.*` | `org.springframework.ai.mcp.annotation.method.*` |
| `org.springaicommunity.mcp.provider.*` | `org.springframework.ai.mcp.annotation.provider.*` |

#### 移行 {#_migration_51}

アプリケーションコード内のすべてのインポートを更新します。

```java
// 変更前
import org.springaicommunity.mcp.annotation.McpTool;
import org.springaicommunity.mcp.annotation.McpPrompt;
import org.springaicommunity.mcp.annotation.McpResource;
import org.springaicommunity.mcp.annotation.McpSampling;
import org.springaicommunity.mcp.provider.tool.SyncMcpToolProvider;
import org.springaicommunity.mcp.provider.prompt.AsyncMcpPromptProvider;

// 変更後
import org.springframework.ai.mcp.annotation.McpTool;
import org.springframework.ai.mcp.annotation.McpPrompt;
import org.springframework.ai.mcp.annotation.McpResource;
import org.springframework.ai.mcp.annotation.McpSampling;
import org.springframework.ai.mcp.annotation.provider.tool.SyncMcpToolProvider;
import org.springframework.ai.mcp.annotation.provider.prompt.AsyncMcpPromptProvider;
```

`org.springaicommunity:mcp-annotations` を直接のMavenまたはGradle依存関係として宣言していた場合は削除してください。これらのクラスは、Spring AIの `spring-ai-mcp-annotations` モジュールによって提供されるようになりました。

#### OpenRewriteによる自動移行 {#_automated_migration_with_openrewrite}

提供されているOpenRewriteレシピを使用して、すべてのインポートおよび依存関係の変更を自動化できます。

コマンドラインから [`migrate-to-2-0-0-M3.yaml`](https://github.com/spring-projects/spring-ai/blob/main/src/rewrite/migrate-to-2-0-0-M3.yaml) レシピを適用します。

```shell
mvn org.openrewrite.maven:rewrite-maven-plugin:6.32.0:run \
  -Drewrite.configLocation=https://raw.githubusercontent.com/spring-projects/spring-ai/refs/heads/main/src/rewrite/migrate-to-2-0-0-M3.yaml \
  -Drewrite.activeRecipes=org.springframework.ai.migration.M3MigrateMcpAnnotations \
  -Dmaven.compiler.failOnError=false
```

このレシピは、2つの変更を自動的に実行します。

1. `org.springaicommunity:mcp-annotations` Maven依存関係を***削除***します。
2. `.java` ファイル全体のすべての `import` 文を、新しい `org.springframework.ai.mcp.annotation.*` パッケージを指すように***書き換え***ます。

すべてのM3移行を一度に実行するには、アンブレラレシピを使用してください。[run-all-m3-migrations](#run-all-m3-migrations) を参照してください。

### MCP SpringトランスポートモジュールがSpring AIに移動 {#_mcp_spring_transport_modules_moved_to_spring_ai}

`mcp-spring-webflux` および `mcp-spring-webmvc` トランスポートモジュールは、MCP Java SDKからは提供されなくなりました。Spring AI 2.0以降、これらはSpring AIプロジェクト自体の一部となります。

#### 影響 {#_impact_54}

- 両方のアーティファクトのMavenグループIDが変更されました。
- Spring固有のすべてのトランスポートクラスのJavaパッケージ名が変更されました。
- MCP Java SDKバージョンの要件が `0.18.x` から `1.0.x` に引き上げられました。

#### Maven依存関係のグループIDの変更 {#_maven_dependency_group_id_change}

**変更前**

```xml
<dependency>
    <groupId>io.modelcontextprotocol.sdk</groupId>
    <artifactId>mcp-spring-webflux</artifactId>
</dependency>

<dependency>
    <groupId>io.modelcontextprotocol.sdk</groupId>
    <artifactId>mcp-spring-webmvc</artifactId>
</dependency>
```

**変更後**

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>mcp-spring-webflux</artifactId>
</dependency>

<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>mcp-spring-webmvc</artifactId>
</dependency>
```

::: info
`spring-ai-bom` またはSpring AI MCPスターター（`spring-ai-starter-mcp-server-webflux`、`spring-ai-starter-mcp-server-webmvc`、`spring-ai-starter-mcp-client-webflux`）を使用する場合、***明示的なバージョンは不要です***。BOMが自動的に管理します。
:::

#### Javaパッケージの再配置 {#_java_package_relocation}

すべてのSpring固有のトランスポートクラスが `org.springframework.ai` パッケージに移動しました。

**サーバートランスポート**

| クラス | 旧パッケージ | 新パッケージ |
| --- | --- | --- |
| `WebFluxSseServerTransportProvider` | `io.modelcontextprotocol.server.transport` | `org.springframework.ai.mcp.server.webflux.transport` |
| `WebFluxStreamableServerTransportProvider` | `io.modelcontextprotocol.server.transport` | `org.springframework.ai.mcp.server.webflux.transport` |
| `WebFluxStatelessServerTransport` | `io.modelcontextprotocol.server.transport` | `org.springframework.ai.mcp.server.webflux.transport` |
| `WebMvcSseServerTransportProvider` | `io.modelcontextprotocol.server.transport` | `org.springframework.ai.mcp.server.webmvc.transport` |
| `WebMvcStreamableServerTransportProvider` | `io.modelcontextprotocol.server.transport` | `org.springframework.ai.mcp.server.webmvc.transport` |
| `WebMvcStatelessServerTransport` | `io.modelcontextprotocol.server.transport` | `org.springframework.ai.mcp.server.webmvc.transport` |

**クライアントトランスポート**

| クラス | 旧パッケージ | 新パッケージ |
| --- | --- | --- |
| `WebFluxSseClientTransport` | `io.modelcontextprotocol.client.transport` | `org.springframework.ai.mcp.client.webflux.transport` |
| `WebClientStreamableHttpTransport` | `io.modelcontextprotocol.client.transport` | `org.springframework.ai.mcp.client.webflux.transport` |

#### 移行 {#_migration_52}

Javaのインポートを更新します。

```java
// 変更前
import io.modelcontextprotocol.server.transport.WebFluxSseServerTransportProvider;
import io.modelcontextprotocol.server.transport.WebMvcSseServerTransportProvider;
import io.modelcontextprotocol.client.transport.WebFluxSseClientTransport;
import io.modelcontextprotocol.client.transport.WebClientStreamableHttpTransport;

// 変更後
import org.springframework.ai.mcp.server.webflux.transport.WebFluxSseServerTransportProvider;
import org.springframework.ai.mcp.server.webmvc.transport.WebMvcSseServerTransportProvider;
import org.springframework.ai.mcp.client.webflux.transport.WebFluxSseClientTransport;
import org.springframework.ai.mcp.client.webflux.transport.WebClientStreamableHttpTransport;
```

::: info
Spring AIスターターを介したSpring Bootの自動設定のみに依存している場合、***Javaコードの変更は必要ありません***。上記の説明に従って、`pom.xml`/`build.gradle` の依存関係の座標のみを更新してください。
:::

MCPトランスポートの完全な移行リファレンスについては、[Spring AI 2.0へのアップグレード](./api/mcp/mcp-overview.md#_upgrading_to_spring_ai_2_0) を参照してください。

#### OpenRewriteによる自動移行 {#_automated_migration_with_openrewrite_2}

提供されているOpenRewriteレシピを使用して、すべてのMaven依存関係およびJavaインポートの変更を自動化できます。

```shell
mvn org.openrewrite.maven:rewrite-maven-plugin:6.32.0:run \
  -Drewrite.configLocation=https://raw.githubusercontent.com/spring-projects/spring-ai/refs/heads/main/src/rewrite/migrate-to-2-0-0-M3.yaml \
  -Drewrite.activeRecipes=org.springframework.ai.migration.M3MigrateMcpSpringTransports \
  -Dmaven.compiler.failOnError=false
```

::: warning
プロジェクトが明示的な `<version>` **なし**で（BOMを介して管理されているバージョン）`io.modelcontextprotocol.sdk:mcp-spring-webflux` または `mcp-spring-webmvc` を宣言している場合、Mavenは `pom.xml` の解析を拒否し、レシピは実行されません。
最初にそれらのファイルに事前パッチを適用してから、OpenRewriteを実行してください。
:::

```shell
# ステップ 1 – Mavenがモジュールを読み込めるようにgroupIdを直接修正
find . -name "pom.xml" -print0 \
  | xargs -0 perl -i -0pe \
    's{<groupId>io\.modelcontextprotocol\.sdk</groupId>(\s+)<artifactId>mcp-spring-webflux</artifactId>}{<groupId>org.springframework.ai</groupId>$1<artifactId>mcp-spring-webflux</artifactId>}g;
     s{<groupId>io\.modelcontextprotocol\.sdk</groupId>(\s+)<artifactId>mcp-spring-webmvc</artifactId>}{<groupId>org.springframework.ai</groupId>$1<artifactId>mcp-spring-webmvc</artifactId>}g'

# ステップ 2 – OpenRewriteを実行してJavaのインポートと残りのPOMの変更を移行
mvn org.openrewrite.maven:rewrite-maven-plugin:6.32.0:run \
  -Drewrite.configLocation=https://raw.githubusercontent.com/spring-projects/spring-ai/refs/heads/main/src/rewrite/migrate-to-2-0-0-M3.yaml \
  -Drewrite.activeRecipes=org.springframework.ai.migration.M3MigrateMcpSpringTransports \
  -Dmaven.compiler.failOnError=false
```

すべてのM3移行を一度に実行するには、アンブレラレシピを使用してください。[run-all-m3-migrations](#run-all-m3-migrations) を参照してください。

### MCPクライアントカスタマイザーAPIの統合 {#_mcp_client_customizer_api_consolidated}

`McpAsyncClientCustomizer` および `McpSyncClientCustomizer` は削除され、単一のジェネリックインターフェース `McpClientCustomizer<B>` に置き換えられました。

#### 影響 {#_impact_55}

- `McpAsyncClientCustomizer` は存在しなくなりました。これを実装しているBeanはコンパイルエラーになります。
- `McpSyncClientCustomizer` は存在しなくなりました。これを実装しているBeanはコンパイルエラーになります。
- `McpSyncClientConfigurer` および `McpAsyncClientConfigurer` のコンストラクタは、以前の型固有のリストではなく `List<McpClientCustomizer<…>>` を受け入れるようになりました。
- HttpClientベースのトランスポート自動設定（`SseHttpClientTransportAutoConfiguration`、`StreamableHttpHttpClientTransportAutoConfiguration`）において、SDKレベルの `McpSyncHttpClientRequestCustomizer` および `McpAsyncHttpClientRequestCustomizer` Beanは***適用されなくなりました***。トランスポートレベルのカスタマイズは、それぞれ `McpClientCustomizer<HttpClientSseClientTransport.Builder>` および `McpClientCustomizer<HttpClientStreamableHttpTransport.Builder>` を介して行われるようになります。

#### 移行 {#_migration_53}

カスタマイザーBeanを、必要な仕様（spec）またはビルダー型でパラメーター化された新しいジェネリックインターフェースに置き換えます。

```java
// 変更前
@Bean
public McpSyncClientCustomizer mySyncCustomizer() {
    return (name, spec) -> spec.requestTimeout(Duration.ofSeconds(30));
}

@Bean
public McpAsyncClientCustomizer myAsyncCustomizer() {
    return (name, spec) -> spec.requestTimeout(Duration.ofSeconds(30));
}

// 変更後
@Bean
public McpClientCustomizer<McpClient.SyncSpec> mySyncCustomizer() {
    return (name, spec) -> spec.requestTimeout(Duration.ofSeconds(30));
}

@Bean
public McpClientCustomizer<McpClient.AsyncSpec> myAsyncCustomizer() {
    return (name, spec) -> spec.requestTimeout(Duration.ofSeconds(30));
}
```

HttpClientトランスポートのカスタマイズ（以前は `McpSyncHttpClientRequestCustomizer` / `McpAsyncHttpClientRequestCustomizer` を介して行われていたもの）の場合:

```java
// 変更前
@Bean
public McpSyncHttpClientRequestCustomizer myRequestCustomizer() {
    return requestBuilder -> requestBuilder.header("Authorization", "Bearer token");
}

// 変更後
@Bean
public McpClientCustomizer<HttpClientSseClientTransport.Builder> mySseTransportCustomizer() {
    return (name, builder) -> builder.httpRequestCustomizer(
        req -> req.header("Authorization", "Bearer token")
    );
}
```

#### OpenRewriteによる自動移行 {#_automated_migration_with_openrewrite_3}

提供されているOpenRewriteレシピを使用して、インポートおよび型の変更を自動化できます。

```shell
mvn org.openrewrite.maven:rewrite-maven-plugin:6.32.0:run \
  -Drewrite.configLocation=https://raw.githubusercontent.com/spring-projects/spring-ai/refs/heads/main/src/rewrite/migrate-to-2-0-0-M3.yaml \
  -Drewrite.activeRecipes=org.springframework.ai.migration.M3MigrateMcpClientCustomizer \
  -Dmaven.compiler.failOnError=false
```

このレシピは、以下の変更を自動的に実行します。

1. `McpAsyncClientCustomizer` および `McpSyncClientCustomizer` のインポートを `McpClientCustomizer` に***置き換え***、必要な `import io.modelcontextprotocol.client.McpClient;` を追加します。
2. `implements McpAsyncClientCustomizer` を `implements McpClientCustomizer<McpClient.AsyncSpec>` に***書き換え***ます。
3. `implements McpSyncClientCustomizer` を `implements McpClientCustomizer<McpClient.SyncSpec>` に***書き換え***ます。
4. 残りのすべての使用箇所（戻り値の型、変数宣言、パラメーターの型）を***書き換え***ます。

::: info
`McpSyncHttpClientRequestCustomizer` および `McpAsyncHttpClientRequestCustomizer` Beanは、トランスポートの自動設定によって適用されなくなりました。これらを `McpClientCustomizer<TransportBuilder>` に移行するには、手動のステップが必要です。ターゲットとなるビルダー型は、設定しているトランスポート（SSEかStreamable HTTPか）によって異なります。
:::

すべてのM3移行を一度に実行するには、アンブレラレシピを使用してください。[run-all-m3-migrations](#run-all-m3-migrations) を参照してください。

### MCP WebMvcトランスポートヘッダーが小文字に正規化 {#_mcp_webmvc_transport_headers_normalized_to_lowercase}

`WebMvcSseServerTransportProvider`、`WebMvcStatelessServerTransport`、および `WebMvcStreamableServerTransportProvider` において、`securityValidator.validateHeaders(headers)` に渡される `Map<String, List<String>>` のすべてのヘッダー名が***小文字***に正規化されるようになりました。

以前は、ヘッダー名は元の大文字小文字の混在したHTTPの形式（例: `"Authorization"`、`"Content-Type"`）で渡されていました。今後は常に小文字（例: `"authorization"`、`"content-type"`）になります。

#### 影響 {#_impact_56}

大文字小文字が混在した名前でヘッダーを検索するカスタムの `ServerTransportSecurityValidator` 実装は、エラーを出さずに検索に失敗（silent fail）します。

#### 移行 {#_migration_54}

`ServerTransportSecurityValidator` 内のすべてのヘッダー名検索を、小文字のキーを使用するように更新してください。

```java
// 変更前
public void validateHeaders(Map<String, List<String>> headers) {
    List<String> authHeader = headers.get("Authorization");
    // ...
}

// 変更後
public void validateHeaders(Map<String, List<String>> headers) {
    List<String> authHeader = headers.get("authorization");
    // ...
}
```

### ToolContextから会話履歴を削除 {#_conversation_history_removed_from_toolcontext}

会話履歴は `ToolContext` に自動的に追加されなくなりました。`TOOL_CALL_HISTORY` 定数および `getToolCallHistory()` メソッドは `ToolContext` クラスから削除されました。

#### 影響 {#_impact_57}

- `ToolContext.TOOL_CALL_HISTORY` 定数は存在しなくなりました
- `ToolContext.getToolCallHistory()` メソッドは存在しなくなりました
- 会話履歴は `ToolContext` に自動的に設定されなくなりました

#### なぜこの変更が行われたのか？ {#_why_this_change}

1. ***メモリ効率***: 長い会話における無制限のメモリ増加を防ぐため
2. ***関心の分離***: ツールは会話状態を管理するのではなく、自身のパラメーターに基づいて動作すべきであるため
3. ***アーキテクチャの整合性***: 会話コンテキストはツールの実行ではなくアドバイザーレベルに属するため

#### 移行 {#_migration_55}

アプリケーションで会話履歴の管理が必要な場合は、`ToolCallingAdvisor` を使用してください。

**ToolCallingAdvisorを使用した会話履歴の管理**

```java
ChatClient chatClient = ChatClient.builder()
    .defaultAdvisors(
        ToolCallingAdvisor.builder()
            .conversationHistoryEnabled(true)  // 完全な履歴（デフォルト）
            .build()
    )
    .build();
```

***ToolCallingAdvisorの仕組み:***

`ToolCallingAdvisor` はアドバイザーレベルで会話履歴を管理します。

- ***conversationHistoryEnabled=true***（デフォルト）: 完全な会話履歴が保持され、ツール呼び出しの反復間でLLMに送信されるため、LLMは完全なコンテキストで結果を統合できます。
- ***conversationHistoryEnabled=false***: 最新のツールのレスポンスのみがLLMに送信されます（ChatMemoryアドバイザーが個別に履歴を管理する場合に有用です）。

***重要なポイント:*** 会話履歴はコンテキストを理解しレスポンスを生成するために **LLM** によって使用されるものであり、**ツール** 自体によって使用されるものではありません。ツールは、自身の入力パラメーターと、明示的に提供されたカスタムコンテキストのみを受け取ります。

***ツール内のカスタムコンテキスト:***

アプリケーション固有のカスタムデータをツールに渡すために、引き続き `ToolContext` を使用できます。

**ツールへのカスタムコンテキストの受け渡し**

```java
ChatResponse response = chatClient.prompt()
    .user("What's the weather in SF?")
    .toolContext(Map.of("userId", "user123", "apiKey", "secret"))
    .call()
    .chatResponse();
```

***実行フローの例:***

1. ユーザーが質問: 「サンフランシスコ（SF）とロサンゼルス（LA）の天気は？」
2. LLMがツール呼び出しを要求: `getWeather(SF)` および `getWeather(LA)`
3. ツールは自身のパラメーターのみで実行（会話履歴なし）
4. ToolCallingAdvisorがツールの結果と会話履歴を収集
5. LLMはアドバイザーから会話コンテキストを受け取り、統合して回答: 「SFの天気は72°F、LAの天気は85°Fです」

LLMは、ToolContextを通じてではなく、アドバイザーチェーンを通じて会話全体を把握します。

#### モデル内部メソッドのアクセスレベルがprivateに変更 {#_the_access_level_of_model_internal_methods_changed_to_private}

- モデルクラス内のすべての `internalCall` および `internalStream` メソッドが `private` に変更されました。

##### 影響 {#_impact_58}

- `xxxModel.internalCall` または `xxxModel.internalStream` メソッドを直接呼び出すと、コンパイルに失敗します。

##### 移行 {#_migration_56}

- `xxxModel.internalCall` のすべての呼び出しを `xxxModel.call` に置き換えます。
- `xxxModel.internalStream` のすべての呼び出しを `xxxModel.stream` に置き換えます。

  ```java
  // 変更前
  ChatResponse response = model.internalCall(prompt, previousChatResponse);
  Flux<ChatResponse> responseFlux = model.internalStream(prompt, previousChatResponse);

  // 変更後
  ChatResponse response = model.call(prompt);
  Flux<ChatResponse> responseFlux = model.stream(prompt);
  ```

### OpenSearch依存関係のアップグレード {#_opensearch_dependencies_upgraded}

OpenSearchベクターストアの依存関係が新しいバージョンにアップグレードされました。

- ***OpenSearch Java Client***: `2.23.0` → `3.6.0`
- ***OpenSearch Testcontainers***: `2.0.1` → `4.1.0`

#### 背景 {#_background}

このアップグレードは、HttpClient5（`org.apache.httpcomponents.client5:httpclient5`）バージョン5.6を使用するSpring Boot 4.1.xとの互換性のために必要でした。このバージョンのHttpClientにはgzipコンテンツフォーマッターの破壊的変更が含まれており、OpenSearch Java Clientのアップグレードが必要となりました。詳細については、[OpenSearch Java PR #1851](https://github.com/opensearch-project/opensearch-java/pull/1851) を参照してください。

#### 影響 {#_impact_59}

OpenSearch Java Client 3.xでは、ネイティブのOpenSearchクライアントを直接操作するカスタムコードに影響を与える破壊的なAPI変更が導入されています。

#### 移行 {#_migration_57}

Spring AIの `VectorStore` インターフェースを通じてOpenSearchベクターストアを使用している場合、対応は不要です。アップグレードは透過的です。

***Testcontainersクラスの名前変更***: `OpensearchContainer` → `OpenSearchContainer`（適切なキャメルケースに変更）

Spring AIの内部実装は、これらの変更を自動的に処理するように更新されています。

### AbstractFilterExpressionConverter: doSingleValueがabstractに変更 {#_abstractfilterexpressionconverter_dosinglevalue_is_now_abstract}

`AbstractFilterExpressionConverter`（ベクターストアのフィルター式コンバーターで使用される）において、`doSingleValue(Object value, StringBuilder context)` メソッドが具象メソッドから抽象メソッド（abstract method）に変更されました。`AbstractFilterExpressionConverter` を拡張するカスタムのベクターストア実装は、このメソッドを明示的に実装する必要があります。

#### 影響 {#_impact_60}

- `AbstractFilterExpressionConverter` を拡張し、`doSingleValue()` をオーバーライドしていないカスタムの `FilterExpressionConverter` はコンパイルに失敗します。
- 実装では、単一のフィルター値（String、Number、Boolean、Dateなど）をターゲットの形式に変換し、提供された `StringBuilder` コンテキストに追加する必要があります。

#### 移行 {#_migration_58}

カスタムコンバーターに `doSingleValue(Object value, StringBuilder context)` を実装します。提供されている静的ヘルパーメソッドを使用できます。

- ***JSONベースのフィルター***（例: PostgreSQL JSONPath、Neo4j Cypher、Weaviate）: 適切なクォートとエスケープを行って値をシリアライズするには、`emitJsonValue(Object value, StringBuilder context)` を使用します。
- ***Luceneベースのフィルター***（例: Elasticsearch、OpenSearch、GemFire）: 文字列値には `emitLuceneString(String value, StringBuilder context)` を使用し、その他の型（数値、ブーリアン、日付）はストアのクエリ構文に従って処理します。
- ***その他の形式***: 独自のロジックを実装し、結果を `context` に追加します。

::: info
フレームワークは `doSingleValue` を呼び出す前に値を正規化（例: ISO日付文字列を `Date` に変換）するため、実装にはすでに正規化された値が渡されます。標準フローの外部で式を構築する際に同じ正規化が必要な場合は、静的ヘルパー `normalizeDateString(Object)` を利用できます。
:::

### MongoDB Chat Memoryのメッセージ順序の修正 {#_mongodb_chat_memory_message_ordering_fixed}

`MongoChatMemoryRepository` が修正され、他のすべてのチャットメモリリポジトリ実装と同様に、メッセージが送信された順序（古い順から新しい順）で返されるようになりました。以前は誤って逆順（新しい順から古い順）で返されていたため、LLMの会話フローが損なわれていました。

#### 影響 {#_impact_61}

アプリケーションで `MongoChatMemoryRepository` を使用しており、誤った順序を回避するための回避策（メッセージ取得後に順序を反転するなど）を行っていた場合は、その回避策を削除する必要があります。

##### 移行 {#_migration_59}

MongoDBチャットメモリから取得した後にメッセージの順序を反転させているコードを削除します。

```java
// 変更前（バグの回避策を含む）:
List<Message> messages = chatMemoryRepository.findByConversationId(conversationId);
Collections.reverse(messages); // この回避策を削除

// 変更後（正しい順序）:
List<Message> messages = chatMemoryRepository.findByConversationId(conversationId);
// メッセージが時系列順に正しく並ぶようになります
```

すべてのチャットメモリリポジトリは、LLMの会話履歴として期待される形式である、送信された順序（古い順から新しい順）で一貫してメッセージを返すようになりました。

### 開発時サービス {#_development_time_services}

- MongoDB AtlasのDocker ComposeおよびTestcontainersのサポートが、Spring Boot MongoDBモジュールによってネイティブに提供されるようになりました。この移行は透過的であり、コードの変更は必要ありません。依存関係に関しては、`org.springframework.ai:spring-ai-spring-boot-testcontainers` をインポートする必要はなくなりました。`org.springframework.boot:spring-boot-testcontainers` への依存関係で十分です。

### デフォルトのTemperature設定の削除 {#_default_temperature_configuration_removed}

Spring AIは、チャットモデル自動設定プロパティ用のデフォルトのtemperature値を提供しなくなりました。以前は、Spring AIはほとんどのチャットモデルに対してデフォルトのtemperatureを `0.7` に設定していました。各AIプロバイダーのネイティブのデフォルトtemperatureを使用できるようにするため、このデフォルト値は削除されました。

#### 影響 {#_impact_62}

アプリケーションでtemperature値を明示的に設定せず、Spring AIのデフォルト値である `0.7` に依存していた場合、アップグレード後に動作の違いに気づく可能性があります。実際のデフォルト値は各AIプロバイダーのAPIによって決定されるようになり、以下のように異なる場合があります。

- 一部のプロバイダーのデフォルトは `1.0`
- 一部のプロバイダーのデフォルトは `0.7`
- 一部のプロバイダーにはモデル固有のデフォルトが存在

#### 移行 {#_migration_60}

以前の動作を維持したい場合は、設定で明示的にtemperatureを設定してください。

```properties
# OpenAIの例
spring.ai.openai.chat.temperature=0.7

# Spring AI 2.1.0より前のAnthropicのみ。2.1.0にアップグレードする際は、このプロパティを削除してください。
spring.ai.anthropic.chat.temperature=0.7

# Azure OpenAIの例
spring.ai.azure.openai.chat.temperature=0.7
```

または、リクエスト構築時にプログラムで設定します。

```java
ChatResponse response = chatModel.call(
    new Prompt("Your prompt here",
        OpenAiChatOptions.builder()
            .temperature(0.7)
            .build()));
```

## 1.1.0-RC1 へのアップグレード {#upgrading-to-1-1-0-RC1}

### 破壊的変更 {#_breaking_changes}

#### Text-to-Speech (TTS) API の移行 {#_text_to_speech_tts_api_migration}

OpenAI の Text-to-Speech 実装は、プロバイダー固有のクラスから共有インターフェースへと移行されました。これにより、複数の TTS プロバイダー（OpenAI、ElevenLabs、および将来のプロバイダー）間で動作するポータブルなコードを作成できるようになります。

##### 削除されたクラス {#_removed_classes}

以下の非推奨クラスが `org.springframework.ai.openai.audio.speech` パッケージから削除されました。

- `SpeechModel` → `TextToSpeechModel` を使用（`org.springframework.ai.audio.tts` より）
- `StreamingSpeechModel` → `StreamingTextToSpeechModel` を使用（`org.springframework.ai.audio.tts` より）
- `SpeechPrompt` → `TextToSpeechPrompt` を使用（`org.springframework.ai.audio.tts` より）
- `SpeechResponse` → `TextToSpeechResponse` を使用（`org.springframework.ai.audio.tts` より）
- `SpeechMessage` → `TextToSpeechMessage` を使用（`org.springframework.ai.audio.tts` より）
- `Speech`（`org.springframework.ai.openai.audio.speech` 内） → `Speech` を使用（`org.springframework.ai.audio.tts` より）

さらに、他の TTS プロバイダーとの整合性を保つため、すべての OpenAI TTS コンポーネントにおいて `speed` パラメーターの型が `Float` から `Double` に変更されました。

##### 移行手順 {#_migration_steps}

1. ***インポートの更新***: `org.springframework.ai.openai.audio.speech.**` からのすべてのインポートを `org.springframework.ai.audio.tts.**` に置き換えます。
2. ***型参照の更新***: 古いクラス名をすべて新しいクラス名に置き換えます。

   ```text
   検索:   SpeechModel
   置換:   TextToSpeechModel

   検索:   StreamingSpeechModel
   置換:   StreamingTextToSpeechModel

   検索:   SpeechPrompt
   置換:   TextToSpeechPrompt

   検索:   SpeechResponse
   置換:   TextToSpeechResponse

   検索:   SpeechMessage
   置換:   TextToSpeechMessage
   ```

3. ***speed パラメーターの更新***: `Float` から `Double` に変更します。

   ```text
   検索:   .speed(1.0f)
   置換:   .speed(1.0)

   検索:   Float speed
   置換:   Double speed
   ```

4. ***依存性注入（DI）の更新***: `SpeechModel` を注入している場合は、`TextToSpeechModel` に更新します。

   ```java
   // 変更前
   public MyService(SpeechModel speechModel) { ... }

   // 変更後
   public MyService(TextToSpeechModel textToSpeechModel) { ... }
   ```

##### メリット {#_benefits}

- ***移植性（Portability）***: 一度コードを書けば、OpenAI、ElevenLabs、またはその他の TTS プロバイダーを簡単に切り替え可能
- ***一貫性（Consistency）***: ChatModel やその他の Spring AI 抽象化と同じパターンを採用
- ***型安全性（Type Safety）***: 適切なインターフェース実装による型階層の改善
- ***将来性（Future-Proof）***: 新しい TTS プロバイダーが追加されても、既存のコードで自動的に動作

##### 追加リソース {#_additional_resources}

詳細なコード例を含む包括的な移行ガイドについては、以下を参照してください。

- [OpenAI TTS 移行ガイド](./api/audio/speech/openai-speech.md#_migration_guide)
- [プロバイダーに依存しない TTS コードの記述](./api/audio/speech.md#_writing_provider_agnostic_code)

## 1.0.0-SNAPSHOT へのアップグレード {#upgrading-to-1-0-0-snapshot}

### 概要 {#_overview}

1.0.0-SNAPSHOT バージョンには、アーティファクト ID、パッケージ名、モジュール構造に対する大幅な変更が含まれています。このセクションでは、SNAPSHOT バージョンの使用に特化したガイダンスを提供します。

### スナップショットリポジトリの追加 {#_add_snapshot_repositories}

1.0.0-SNAPSHOT バージョンを使用するには、ビルドファイルにスナップショットリポジトリを追加する必要があります。
詳細な手順については、スタートガイドの [スナップショット - スナップショットリポジトリの追加](./getting-started.md#_snapshots_add_snapshot_repositories) セクションを参照してください。

### 依存関係管理の更新 {#_update_dependency_management}

ビルド設定で Spring AI BOM のバージョンを `1.0.0-SNAPSHOT` に更新します。
依存関係管理の設定に関する詳細な手順については、スタートガイドの [依存関係管理](./getting-started.md#dependency-management) セクションを参照してください。

### アーティファクト ID、パッケージ、モジュールの変更 {#_artifact_id_package_and_module_changes}

1.0.0-SNAPSHOT には、アーティファクト ID、パッケージ名、モジュール構造への変更が含まれています。

詳細については、以下を参照してください。
- [一般的なアーティファクト ID の変更](./upgrade-notes.md#common-artifact-id-changes)
- [一般的なパッケージの変更](./upgrade-notes.md#common-package-changes)
- [一般的なモジュール構造](./upgrade-notes.md#common-module-structure)

## 1.0.0-RC1 へのアップグレード {#upgrading-to-1-0-0-RC1}

OpenRewrite レシピを使用して、1.0.0-RC1 へのアップグレードプロセスを自動化できます。
このレシピは、このバージョンに必要な多くのコード変更を適用するのに役立ちます。
レシピと使用方法については、[Arconia Spring AI Migrations](https://github.com/arconia-io/arconia-migrations/blob/main/docs/spring-ai.md) を参照してください。

### 破壊的変更 {#_breaking_changes_2}

#### Chat Client と Advisor {#_chat_client_and_advisors}

エンドユーザーのコードに影響を与える主な変更点は以下のとおりです。

- `VectorStoreChatMemoryAdvisor` において:

  - 定数 `CHAT_MEMORY_RETRIEVE_SIZE_KEY` が `TOP_K` に名前変更されました。
  - 定数 `DEFAULT_CHAT_MEMORY_RESPONSE_SIZE`（値: 100）が `DEFAULT_TOP_K` に名前変更され、新しいデフォルト値は 20 になりました。

- 定数 `CHAT_MEMORY_CONVERSATION_ID_KEY` が `CONVERSATION_ID` に名前変更され、`AbstractChatMemoryAdvisor` から `ChatMemory` インターフェースに移動されました。`org.springframework.ai.chat.memory.ChatMemory.CONVERSATION_ID` を使用するようにインポートを更新してください。

##### Advisor 内の自己完結型テンプレート {#_self_contained_templates_in_advisors}

プロンプトの拡張を実行する組み込み Advisor が、自己完結型テンプレートを使用するように更新されました。この目的は、各 Advisor が他の Advisor のテンプレート処理やプロンプトの決定に影響を与えたり、影響を受けたりすることなく、テンプレート処理を実行できるようにすることです。

**以下の Advisor にカスタムテンプレートを提供していた場合は、期待されるすべてのプレースホルダーが含まれていることを確認するためにテンプレートを更新する必要があります。**

- `QuestionAnswerAdvisor` は、以下のプレースホルダーを含むテンプレートを期待します（[詳細](./api/retrieval-augmented-generation.md#_questionansweradvisor)を参照）。

  - ユーザーの質問を受け取るための `query` プレースホルダー。
  - 取得したコンテキストを受け取るための `question_answer_context` プレースホルダー。

- `VectorStoreChatMemoryAdvisor` は、以下のプレースホルダーを含むテンプレートを期待します（[詳細](./api/chat-memory.md#_vectorstorechatmemoryadvisor)を参照）。

  - 元のシステムメッセージを受け取るための `instructions` プレースホルダー。
  - 取得した会話メモリを受け取るための `long_term_memory` プレースホルダー。

#### 可観測性（Observability） {#_observability_2}

- コンテンツの監視（observation）をトレースではなくロギングを使用するようにリファクタリングしました（[ca843e8](https://github.com/spring-projects/spring-ai/commit/ca843e85887aa1da6300c77550c379c103500897)）。

  - コンテンツ監視フィルターをロギングハンドラーに置き換え
  - 設定プロパティの名前を目的をより正確に反映するように変更:

    - `include-prompt` → `log-prompt`
    - `include-completion` → `log-completion`
    - `include-query-response` → `log-query-response`

  - トレースを認識したロギングを行うための `TracingAwareLoggingObservationHandler` を追加
  - `micrometer-tracing-bridge-otel` を `micrometer-tracing` に置き換え
  - イベントベースのトレースを廃止し、直接ロギングを採用
  - OTel SDK への直接の依存関係を削除
  - 監視プロパティ（`ChatClientBuilderProperties`、`ChatObservationProperties`、`ImageObservationProperties` 内）で `includePrompt` を `logPrompt` に名前変更

#### Chat Memory Repository モジュールおよび自動構成の名前変更 {#_chat_memory_repository_module_and_autoconfiguration_renaming}

コードベース全体で repository サフィックスを追加することにより、チャットメモリコンポーネントの命名パターンを標準化しました。この変更は Cassandra、JDBC、Neo4j の実装に適用され、明確化のためにアーティファクト ID、Java パッケージ名、クラス名に影響します。

#### アーティファクト ID {#_artifact_ids}

すべてのメモリ関連のアーティファクトは、一貫したパターンに従うようになりました。

- `spring-ai-model-chat-memory-**` → `spring-ai-model-chat-memory-repository-**`
- `spring-ai-autoconfigure-model-chat-memory-**` → `spring-ai-autoconfigure-model-chat-memory-repository-**`
- `spring-ai-starter-model-chat-memory-**` → `spring-ai-starter-model-chat-memory-repository-**`

#### Java パッケージ {#_java_packages}

- パッケージパスに `.repository.` セグメントが含まれるようになりました。
- 例: `org.springframework.ai.chat.memory.jdbc` → `org.springframework.ai.chat.memory.repository.jdbc`

#### 構成クラス {#_configuration_classes}

- 主要な自動構成クラスで `Repository` サフィックスが使用されるようになりました。
- 例: `JdbcChatMemoryAutoConfiguration` → `JdbcChatMemoryRepositoryAutoConfiguration`

#### プロパティ {#_properties}

- 構成プロパティが `spring.ai.chat.memory.<storage>…` から `spring.ai.chat.memory.repository.<storage>…` に名前変更されました。

***必要な移行作業:***
- 新しいアーティファクト ID を使用するように Maven/Gradle の依存関係を更新します。
- 古いパッケージ名やクラス名を使用していたインポート、クラス参照、構成を更新します。

#### Message Aggregator のリファクタリング {#_message_aggregator_refactoring}

##### 変更点 {#_changes}

- `MessageAggregator` クラスが、`spring-ai-client-chat` モジュールの `org.springframework.ai.chat.model` パッケージから、`spring-ai-model` モジュール（同一パッケージ名）に移動しました。
- `aggregateChatClientResponse` メソッドが `MessageAggregator` から削除され、`org.springframework.ai.chat.client` パッケージの新しいクラス `ChatClientMessageAggregator` に移動しました。

##### 移行ガイド {#_migration_guide}

`MessageAggregator` の `aggregateChatClientResponse` メソッドを直接使用していた場合は、代わりに新しい `ChatClientMessageAggregator` クラスを使用する必要があります。

```java
// 変更前
new MessageAggregator().aggregateChatClientResponse(chatClientResponses, aggregationHandler);

// 変更後
new ChatClientMessageAggregator().aggregateChatClientResponse(chatClientResponses, aggregationHandler);
```

適切なインポートを追加することを忘れないでください。

```java
import org.springframework.ai.chat.client.ChatClientMessageAggregator;
```

#### Watson {#_watson}

Watson AI モデルは、新しいチャット生成モデルが利用可能になったことで時代遅れとみなされる古いテキスト生成に基づいていたため、削除されました。
今後のバージョンの Spring AI で Watson が再び登場することが期待されます。

#### MoonShot および QianFan {#_moonshot_and_qianfan}

Moonshot と Qianfan は、中国国外からアクセスできないため削除されました。これらは Spring AI Community リポジトリに移動されました。

#### 削除された Vector Store {#_removed_vector_store}

- HanaDB ベクターストアの自動構成を削除しました（[f3b4624](https://github.com/spring-projects/spring-ai/commit/f3b46244942c5072c2e2fa89e62cde71c61bbf25)）。

#### メモリ管理 {#_memory_management}

- CassandraChatMemory の実装を削除しました（[11e3c8f](https://github.com/spring-projects/spring-ai/commit/11e3c8f9a6636d77f203968b83625d3e5694c408)）。
- チャットメモリアドバイザーの階層を簡素化し、非推奨の API を削除しました（[848a3fd](https://github.com/spring-projects/spring-ai/commit/848a3fd31fadd07c9ba77f6dc30425389d095e9a)）。
- JdbcChatMemory の非推奨要素を削除しました（[356a68f](https://github.com/spring-projects/spring-ai/commit/356a68f15eea07a040bd27c66442472fc55e6475)）。
- わかりやすさのためにチャットメモリリポジトリのアーティファクトをリファクタリングしました（[2d517ee](https://github.com/spring-projects/spring-ai/commit/2d517eec5cd7ce5f88149b876ed57a06ad353e11)）。
- わかりやすさのためにチャットメモリリポジトリの自動構成と Spring Boot Starter をリファクタリングしました（[f6dba1b](https://github.com/spring-projects/spring-ai/commit/f6dba1bf083d847cdc07888ba62746683e3d61bb)）。

#### メッセージおよびテンプレート API {#_message_and_template_apis}

- 非推奨の UserMessage コンストラクターを削除しました（[06edee4](https://github.com/spring-projects/spring-ai/commit/06edee406978d172a1f87f4c7b255282f9d55e4c)）。
- 非推奨の PromptTemplate コンストラクターを削除しました（[722c77e](https://github.com/spring-projects/spring-ai/commit/722c77e812f3f3ea40cf2258056fcf1578b15c62)）。
- Media から非推奨のメソッドを削除しました（[228ef10](https://github.com/spring-projects/spring-ai/commit/228ef10bfbfe279d7d09f2a7ba166db873372118)）。
- StTemplateRenderer をリファクタリング: supportStFunctions を validateStFunctions に名前変更しました（[0e15197](https://github.com/spring-projects/spring-ai/commit/0e15197298c0848b78a746f3d740191e6a6aee7a)）。
- 移動後に残っていた TemplateRender インターフェースを削除しました（[52675d8](https://github.com/spring-projects/spring-ai/commit/52675d854ccecbc702cec24c4f070520eca64938)）。

#### その他のクライアント API の変更 {#_additional_client_api_changes}

- ChatClient および Advisors の非推奨要素を削除しました（[4fe74d8](https://github.com/spring-projects/spring-ai/commit/4fe74d886e26d52abf6f2f5545264d422a0be4b2)）。
- OllamaApi および AnthropicApi から非推奨要素を削除しました（[46be898](https://github.com/spring-projects/spring-ai/commit/46be8987d6bc385bf74b9296aa4308c7a8658d2f)）。

#### パッケージ構造の変更 {#_package_structure_changes}

- spring-ai-model 内のパッケージ間循環依存を削除しました（[ebfa5b9](https://github.com/spring-projects/spring-ai/commit/ebfa5b9b2cc2ab0d20e25dc6128c4b1c9c327f89)）。
- MessageAggregator を spring-ai-model モジュールに移動しました（[54e5c07](https://github.com/spring-projects/spring-ai/commit/54e5c07428909ceec248e3bbd71e2df4b0812e49)）。

#### 依存関係 {#_dependencies}

- spring-ai-openai 内の未使用の json-path 依存関係を削除しました（[9de13d1](https://github.com/spring-projects/spring-ai/commit/9de13d1b2fdb67219dc7afbf319ade789784f2b9)）。

### 動作の変更 {#_behavior_changes}

#### Azure OpenAI {#_azure_openai}

- Azure OpenAI 向けにクリーンな自動構成を備えた Entra ID ID 管理を追加しました（[3dc86d3](https://github.com/spring-projects/spring-ai/commit/3dc86d33ce90ebd68ec3997a0eb4704ab7774e99)）。

### 全般的なクリーンアップ {#_general_cleanup}

- すべてのコードの非推奨要素を削除しました（[76bee8c](https://github.com/spring-projects/spring-ai/commit/76bee8ceb2854839f93a6c52876f50bb24219355) および [b6ce7f3](https://github.com/spring-projects/spring-ai/commit/b6ce7f3e4a7aafe6b9031043f63813dde6e73605)）。

## 1.0.0-M8 へのアップグレード {#upgrading-to-1-0-0-m8}

OpenRewrite レシピを使用して、1.0.0-M8 へのアップグレードプロセスを自動化できます。
このレシピは、このバージョンに必要な多くのコード変更を適用するのに役立ちます。
レシピと使用方法については、[Arconia Spring AI Migrations](https://github.com/arconia-io/arconia-migrations/blob/main/docs/spring-ai.md) を参照してください。

### 破壊的変更 {#_breaking_changes_3}

Spring AI 1.0 M7 から 1.0 M8 にアップグレードする際、以前にツールコールバックを登録していたユーザーは、ツール呼び出し機能がサイレントに失敗する破壊的変更に遭遇しています。これは具体的には、非推奨の `tools()` メソッドを使用していたコードに影響を与えます。

#### 例 {#_example}

M7 では機能していたものの、M8 では期待どおりに動作しなくなったコードの例を以下に示します。

```java
// これは M7 では動作しましたが、M8 では警告なしに失敗します
ChatClient chatClient = new OpenAiChatClient(api)
    .tools(List.of(
        new Tool("get_current_weather", "Get the current weather in a given location",
            new ToolSpecification.ToolParameter("location", "The city and state, e.g. San Francisco, CA", true))
    ))
    .toolCallbacks(List.of(
        new ToolCallback("get_current_weather", (toolName, params) -> {
            // 天気取得ロジック
            return Map.of("temperature", 72, "unit", "fahrenheit", "description", "Sunny");
        })
    ));
```

#### 解決策 {#_solution}

解決策は、非推奨の `tools()` メソッドの代わりに `toolSpecifications()` メソッドを使用することです。

```java
// これは M8 で動作します
ChatClient chatClient = new OpenAiChatClient(api)
    .toolSpecifications(List.of(
        new Tool("get_current_weather", "Get the current weather in a given location",
            new ToolSpecification.ToolParameter("location", "The city and state, e.g. San Francisco, CA", true))
    ))
    .toolCallbacks(List.of(
        new ToolCallback("get_current_weather", (toolName, params) -> {
            // 天気取得ロジック
            return Map.of("temperature", 72, "unit", "fahrenheit", "description", "Sunny");
        })
    ));
```

### 削除された実装と API {#_removed_implementations_and_apis}

#### メモリ管理 {#_memory_management_2}

- CassandraChatMemory の実装を削除しました（[11e3c8f](https://github.com/spring-projects/spring-ai/commit/11e3c8f9a6636d77f203968b83625d3e5694c408)）。
- チャットメモリアドバイザーの階層を簡素化し、非推奨の API を削除しました（[848a3fd](https://github.com/spring-projects/spring-ai/commit/848a3fd31fadd07c9ba77f6dc30425389d095e9a)）。
- JdbcChatMemory の非推奨要素を削除しました（[356a68f](https://github.com/spring-projects/spring-ai/commit/356a68f15eea07a040bd27c66442472fc55e6475)）。
- わかりやすさのためにチャットメモリリポジトリのアーティファクトをリファクタリングしました（[2d517ee](https://github.com/spring-projects/spring-ai/commit/2d517eec5cd7ce5f88149b876ed57a06ad353e11)）。
- わかりやすさのためにチャットメモリリポジトリの自動構成と Spring Boot Starter をリファクタリングしました（[f6dba1b](https://github.com/spring-projects/spring-ai/commit/f6dba1bf083d847cdc07888ba62746683e3d61bb)）。

#### クライアント API {#_client_apis}

- ChatClient および Advisors の非推奨要素を削除しました（[4fe74d8](https://github.com/spring-projects/spring-ai/commit/4fe74d886e26d52abf6f2f5545264d422a0be4b2)）。
- chatclient のツール呼び出しに対する破壊的変更を行いました（[5b7849d](https://github.com/spring-projects/spring-ai/commit/5b7849de088b3c93c7ec894fcaddc85a611a8572)）。
- OllamaApi および AnthropicApi から非推奨要素を削除しました（[46be898](https://github.com/spring-projects/spring-ai/commit/46be8987d6bc385bf74b9296aa4308c7a8658d2f)）。

#### メッセージおよびテンプレート API {#_message_and_template_apis_2}

- 非推奨の UserMessage コンストラクターを削除しました（[06edee4](https://github.com/spring-projects/spring-ai/commit/06edee406978d172a1f87f4c7b255282f9d55e4c)）。
- 非推奨の PromptTemplate コンストラクターを削除しました（[722c77e](https://github.com/spring-projects/spring-ai/commit/722c77e812f3f3ea40cf2258056fcf1578b15c62)）。
- Media から非推奨のメソッドを削除しました（[228ef10](https://github.com/spring-projects/spring-ai/commit/228ef10bfbfe279d7d09f2a7ba166db873372118)）。
- StTemplateRenderer をリファクタリング: supportStFunctions を validateStFunctions に名前変更しました（[0e15197](https://github.com/spring-projects/spring-ai/commit/0e15197298c0848b78a746f3d740191e6a6aee7a)）。
- 移動後に残っていた TemplateRender インターフェースを削除しました（[52675d8](https://github.com/spring-projects/spring-ai/commit/52675d854ccecbc702cec24c4f070520eca64938)）。

#### モデル実装 {#_model_implementations}

- Watson テキスト生成モデルを削除しました（[9e71b16](https://github.com/spring-projects/spring-ai/commit/9e71b163e315199fe7b46495d87a0828a807b88f)）。
- Qianfan のコードを削除しました（[bfcaad7](https://github.com/spring-projects/spring-ai/commit/bfcaad7b5495c5927a62b44169e8713e044c2497)）。
- HanaDB ベクターストアの自動構成を削除しました（[f3b4624](https://github.com/spring-projects/spring-ai/commit/f3b46244942c5072c2e2fa89e62cde71c61bbf25)）。
- OpenAiApi から deepseek オプションを削除しました（[59b36d1](https://github.com/spring-projects/spring-ai/commit/59b36d14dab72d76f2f3d49ce9385a69faaabbba)）。

#### パッケージ構造の変更 {#_package_structure_changes_2}

- spring-ai-model 内のパッケージ間循環依存を削除しました（[ebfa5b9](https://github.com/spring-projects/spring-ai/commit/ebfa5b9b2cc2ab0d20e25dc6128c4b1c9c327f89)）。
- MessageAggregator を spring-ai-model モジュールに移動しました（[54e5c07](https://github.com/spring-projects/spring-ai/commit/54e5c07428909ceec248e3bbd71e2df4b0812e49)）。

#### 依存関係 {#_dependencies_2}

- spring-ai-openai 内の未使用の json-path 依存関係を削除しました（[9de13d1](https://github.com/spring-projects/spring-ai/commit/9de13d1b2fdb67219dc7afbf319ade789784f2b9)）。

### 動作の変更 {#_behavior_changes_2}

#### 可観測性（Observability） {#_observability_3}

- コンテンツの監視をトレースではなくロギングを使用するようにリファクタリングしました（[ca843e8](https://github.com/spring-projects/spring-ai/commit/ca843e85887aa1da6300c77550c379c103500897)）。

  - コンテンツ監視フィルターをロギングハンドラーに置き換え
  - 設定プロパティの名前を目的をより正確に反映するように変更:

    - `include-prompt` → `log-prompt`
    - `include-completion` → `log-completion`
    - `include-query-response` → `log-query-response`

  - トレースを認識したロギングを行うための `TracingAwareLoggingObservationHandler` を追加
  - `micrometer-tracing-bridge-otel` を `micrometer-tracing` に置き換え
  - イベントベースのトレースを廃止し、直接ロギングを採用
  - OTel SDK への直接の依存関係を削除
  - 監視プロパティ（`ChatClientBuilderProperties`、`ChatObservationProperties`、`ImageObservationProperties` 内）で `includePrompt` を `logPrompt` に名前変更

#### Azure OpenAI {#_azure_openai_2}

- Azure OpenAI 向けにクリーンな自動構成を備えた Entra ID ID 管理を追加しました（[3dc86d3](https://github.com/spring-projects/spring-ai/commit/3dc86d33ce90ebd68ec3997a0eb4704ab7774e99)）。

### 全般的なクリーンアップ {#_general_cleanup_2}

- 1.0.0-M8 からすべての非推奨要素を削除しました（[76bee8c](https://github.com/spring-projects/spring-ai/commit/76bee8ceb2854839f93a6c52876f50bb24219355)）。
- 全般的な非推奨要素のクリーンアップを実施しました（[b6ce7f3](https://github.com/spring-projects/spring-ai/commit/b6ce7f3e4a7aafe6b9031043f63813dde6e73605)）。

## 1.0.0-M7 へのアップグレード {#upgrading-to-1-0-0-m7}

### 変更の概要 {#_overview_of_changes}

Spring AI 1.0.0-M7 は、RC1 および GA リリース前の最後のマイルストーンリリースです。最終リリースでも維持される、アーティファクト ID、パッケージ名、モジュール構造に対するいくつかの重要な変更が導入されています。

### アーティファクト ID、パッケージ、モジュールの変更 {#_artifact_id_package_and_module_changes_2}

1.0.0-M7 には、1.0.0-SNAPSHOT と同じ構造変更が含まれています。

詳細については、以下を参照してください。
- [一般的なアーティファクト ID の変更](./upgrade-notes.md#common-artifact-id-changes)
- [一般的なパッケージの変更](./upgrade-notes.md#common-package-changes)
- [一般的なモジュール構造](./upgrade-notes.md#common-module-structure)

### MCP Java SDK の 0.9.0 へのアップグレード {#_mcp_java_sdk_upgrade_to_0_9_0}

Spring AI 1.0.0-M7 では MCP Java SDK バージョン 0.9.0 を使用するようになり、以前のバージョンから大幅な変更が含まれています。アプリケーションで MCP を使用している場合は、これらの変更に対応するためにコードを更新する必要があります。

主な変更点は以下のとおりです。

#### インターフェースの名前変更 {#_interface_renaming}

- `ClientMcpTransport` → `McpClientTransport`
- `ServerMcpTransport` → `McpServerTransport`
- `DefaultMcpSession` → `McpClientSession` または `McpServerSession`
- すべての `*Registration` クラス → `*Specification` クラス

#### サーバー作成の変更 {#_server_creation_changes}

- `ServerMcpTransport` の代わりに `McpServerTransportProvider` を使用

```java
// 変更前
ServerMcpTransport transport = new WebFluxSseServerTransport(objectMapper, "/mcp/message");
var server = McpServer.sync(transport)
    .serverInfo("my-server", "1.0.0")
    .build();

// 変更後
McpServerTransportProvider transportProvider = new WebFluxSseServerTransportProvider(objectMapper, "/mcp/message");
var server = McpServer.sync(transportProvider)
    .serverInfo("my-server", "1.0.0")
    .build();
```

#### ハンドラーシグネチャの変更 {#_handler_signature_changes}

すべてのハンドラーは、第1引数として `exchange` パラメーターを受け取るようになりました。

```java
// 変更前
.tool(calculatorTool, args -> new CallToolResult("Result: " + calculate(args)))

// 変更後
.tool(calculatorTool, (exchange, args) -> new CallToolResult("Result: " + calculate(args)))
```

#### Exchange 経由のクライアント操作 {#_client_interaction_via_exchange}

以前はサーバー上で利用可能だったメソッドは、exchange オブジェクトを介してアクセスするようになりました。

```java
// 変更前
ClientCapabilities capabilities = server.getClientCapabilities();
CreateMessageResult result = server.createMessage(new CreateMessageRequest(...));

// 変更後
ClientCapabilities capabilities = exchange.getClientCapabilities();
CreateMessageResult result = exchange.createMessage(new CreateMessageRequest(...));
```

#### ルート変更ハンドラー {#_roots_change_handlers}

```java
// 変更前
.rootsChangeConsumers(List.of(
    roots -> System.out.println("Roots changed: " + roots)
))

// 変更後
.rootsChangeHandlers(List.of(
    (exchange, roots) -> System.out.println("Roots changed: " + roots)
))
```

MCP コードの完全な移行ガイドについては、[MCP 移行ガイド](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-docs/src/main/antora/modules/ROOT/pages/mcp-migration.adoc) を参照してください。

### モデル自動構成の有効化/無効化 {#_enablingdisabling_model_auto_configuration}

モデルの自動構成を有効化/無効化するための以前の構成プロパティは削除されました。

- `spring.ai.<provider>.chat.enabled`
- `spring.ai.<provider>.embedding.enabled`
- `spring.ai.<provider>.image.enabled`
- `spring.ai.<provider>.moderation.enabled`

デフォルトでは、モデルプロバイダー（例: OpenAI、Ollama）がクラスパス上に見つかると、関連するモデルタイプ（chat、embedding など）に対応する自動構成が有効になります。同じモデルタイプに対して複数のプロバイダーが存在する場合（例: `spring-ai-openai-spring-boot-starter` と `spring-ai-ollama-spring-boot-starter` の両方）、以下のプロパティを使用して**どの**プロバイダーの自動構成をアクティブにするかを選択でき、その特定のモデルタイプに対して他のプロバイダーを事実上無効化できます。

プロバイダーが1つしか存在しない場合でも、特定のモデルタイプの自動構成を完全に無効にするには、対応するプロパティにクラスパス上のどのプロバイダーとも一致しない値（例: `none` または `disabled`）を設定します。

既知のプロバイダー値のリストについては、[`SpringAIModels`](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/model/SpringAIModels.java) 列挙型を参照してください。

- `spring.ai.model.audio.speech=<model-provider|none>`
- `spring.ai.model.audio.transcription=<model-provider|none>`
- `spring.ai.model.chat=<model-provider|none>`
- `spring.ai.model.embedding=<model-provider|none>`
- `spring.ai.model.embedding.multimodal=<model-provider|none>`
- `spring.ai.model.embedding.text=<model-provider|none>`
- `spring.ai.model.image=<model-provider|none>`
- `spring.ai.model.moderation=<model-provider|none>`

### AI を使用したアップグレードの自動化 {#_automating_upgrading_using_ai}

提供されたプロンプトとともに Claude Code CLI ツールを使用して、1.0.0-M7 へのアップグレードプロセスを自動化できます。

1. [Claude Code CLI ツール](https://docs.anthropic.com/en/docs/agents-and-tools/claude-code/overview) をダウンロードします。
2. [update-to-m7.txt](https://github.com/spring-projects/spring-ai/blob/main/src/prompts/update-to-m7.txt) ファイルからプロンプトをコピーします。
3. プロンプトを Claude Code CLI に貼り付けます。
4. AI がプロジェクトを分析し、必要な変更を加えます。

::: info
自動アップグレードプロンプトは現在、アーティファクト ID の変更、パッケージの再配置、モジュール構造の変更に対応していますが、MCP 0.9.0 へのアップグレードに伴う自動変更はまだ含まれていません。MCP を使用している場合は、[MCP Java SDK のアップグレード](./upgrade-notes.md#_mcp_java_sdk_upgrade_to_0_9_0) セクションのガイダンスに従って手動でコードを更新する必要があります。
:::

## バージョン共通の変更点 {#common-sections}

### アーティファクト ID の変更 {#common-artifact-id-changes}

Spring AI starter アーティファクトの命名パターンが変更されました。
以下のパターンに従って依存関係を更新する必要があります。

- Model starter: `spring-ai-{model}-spring-boot-starter` → `spring-ai-starter-model-{model}`
- Vector Store starter: `spring-ai-{store}-store-spring-boot-starter` → `spring-ai-starter-vector-store-{store}`
- MCP starter: `spring-ai-mcp-{type}-spring-boot-starter` → `spring-ai-starter-mcp-{type}`

#### 例 {#_examples}

::: code-group

```xml [Maven]
<!-- 変更前 -->
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-openai-spring-boot-starter</artifactId>
</dependency>

<!-- 変更後 -->
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-openai</artifactId>
</dependency>
```

```groovy [Gradle]
// 変更前
implementation 'org.springframework.ai:spring-ai-openai-spring-boot-starter'
implementation 'org.springframework.ai:spring-ai-redis-store-spring-boot-starter'

// 変更後
implementation 'org.springframework.ai:spring-ai-starter-model-openai'
implementation 'org.springframework.ai:spring-ai-starter-vector-store-redis'
```

:::

#### Spring AI 自動構成アーティファクトの変更 {#_changes_to_spring_ai_autoconfiguration_artifacts}

Spring AI の自動構成は、単一のモノリシックなアーティファクトから、モデル、ベクターストア、その他のコンポーネントごとの個別の自動構成アーティファクトに変更されました。
この変更は、Google Protocol Buffers や Google RPC などの依存ライブラリのバージョン競合による影響を最小限に抑えるために行われました。
自動構成をコンポーネント固有のアーティファクトに分割することで、不要な依存関係の取り込みを回避し、アプリケーションでのバージョン競合のリスクを低減できます。

元のモノリシックなアーティファクトは利用できなくなりました。

```xml
<!-- 利用不可 -->
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-spring-boot-autoconfigure</artifactId>
    <version>${project.version}</version>
</dependency>
```

代わりに、各コンポーネントは以下のパターンに従って独自の自動構成アーティファクトを持つようになりました。

- Model 自動構成: `spring-ai-autoconfigure-model-{model}`
- Vector Store 自動構成: `spring-ai-autoconfigure-vector-store-{store}`
- MCP 自動構成: `spring-ai-autoconfigure-mcp-{type}`

#### 新しい自動構成アーティファクトの例 {#_examples_of_new_autoconfiguration_artifacts}

::: code-group

```xml [Models]
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-autoconfigure-model-openai</artifactId>
</dependency>

<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-autoconfigure-model-anthropic</artifactId>
</dependency>
```

```xml [Vector Stores]
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-autoconfigure-vector-store-redis</artifactId>
</dependency>

<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-autoconfigure-vector-store-pgvector</artifactId>
</dependency>

<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-autoconfigure-vector-store-chroma</artifactId>
</dependency>
```

```xml [MCP]
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-autoconfigure-mcp-client</artifactId>
</dependency>

<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-autoconfigure-mcp-server</artifactId>
</dependency>
```

:::

::: info
ほとんどの場合、これらの自動構成依存関係を明示的に追加する必要はありません。
対応する starter 依存関係を使用する際に推移的に取り込まれます。
:::

### パッケージ名の変更 {#common-package-changes}

IDE のリファクタリング機能を使用することで、新しいパッケージへの移行をスムーズに行えます。

- `KeywordMetadataEnricher` および `SummaryMetadataEnricher` は、`org.springframework.ai.transformer` から `org.springframework.ai.chat.transformer` に移動しました。
- `Content`、`MediaContent`、`Media` は、`org.springframework.ai.model` から `org.springframework.ai.content` に移動しました。

### モジュール構造 {#common-module-structure}

プロジェクトのモジュールおよびアーティファクト構造に大幅な変更が行われました。以前は `spring-ai-core` にすべての主要なインターフェースが含まれていましたが、アプリケーション内の不要な依存関係を減らすために、専門化されたドメインモジュールに分割されました。

![Spring AI Dependencies](/spring-ai/spring-ai-dependencies.png)

#### spring-ai-commons {#_spring_ai_commons}

他の Spring AI モジュールに依存しない基本モジュール。以下を含みます。
- コアドメインモデル（`Document`、`TextSplitter`）
- JSON ユーティリティとリソース処理
- 構造化ロギングと可観測性サポート

#### spring-ai-model {#_spring_ai_model}

AI 機能の抽象化を提供します。
- `ChatModel`、`EmbeddingModel`、`ImageModel` などのインターフェース
- メッセージタイプとプロンプトテンプレート
- ファンクションコーリングフレームワーク（`ToolDefinition`、`ToolCallback`）
- コンテンツフィルタリングと監視サポート

#### spring-ai-vector-store {#_spring_ai_vector_store}

統一されたベクターデータベースの抽象化:
- 類似度検索用の `VectorStore` インターフェース
- SQLライクな式による高度なフィルタリング
- インメモリ用の `SimpleVectorStore`
- エンベディングのバッチ処理サポート

#### spring-ai-client-chat {#_spring_ai_client_chat}

高レベルの対話型 AI API:
- `ChatClient` インターフェース
- `ChatMemory` を介した会話の永続化
- `OutputConverter` によるレスポンス変換
- Advisor ベースのインターセプション
- 同期およびリアクティブストリーミングのサポート

#### spring-ai-vector-store-advisor {#_spring_ai_vector_store_advisor}

RAG のためにチャットとベクターストアを橋渡しします。
- `QuestionAnswerAdvisor`: プロンプトにコンテキストを注入
- `VectorStoreChatMemoryAdvisor`: 会話履歴を保存/取得

#### spring-ai-model-chat-memory-cassandra {#_spring_ai_model_chat_memory_cassandra}

`ChatMemory` 用の Apache Cassandra 永続化:
- `CassandraChatMemory` 実装
- Cassandra の QueryBuilder によるタイプセーフな CQL
==== spring-ai-model-chat-memory-neo4j

チャット会話用の Neo4j グラフデータベース永続化。

#### spring-ai-rag {#_spring_ai_rag}

検索拡張生成（RAG）のための包括的なフレームワーク:
- RAG パイプライン用のモジュラーアーキテクチャ
- メインエントリーポイントとしての `RetrievalAugmentationAdvisor`
- 構成可能なコンポーネントを備えた関数型プログラミング原則

### 依存関係の構造 {#_dependency_structure}

依存関係の階層は次のように要約されます。

- `spring-ai-commons`（基盤）
- `spring-ai-model`（commons に依存）
- `spring-ai-vector-store` および `spring-ai-client-chat`（両方とも model に依存）
- `spring-ai-vector-store-advisor` および `spring-ai-rag`（client-chat と vector-store の両方に依存）
- `spring-ai-model-chat-memory-*` モジュール（client-chat に依存）

### ToolContext の変更 {#common-toolcontext-changes}

`ToolContext` クラスが拡張され、明示的および暗黙的なツールの解決の両方をサポートするようになりました。ツールは以下のようになります。

1. ***明示的に含まれる（Explicitly Included）***: プロンプトで明示的に要求され、モデルへの呼び出しに含まれるツール。
2. ***暗黙的に利用可能（Implicitly Available）***: 実行時の動的解決のために利用可能にされているが、明示的に要求されない限りモデルへの呼び出しには含まれないツール。

1.0.0-M7 以降、ツールはプロンプトで明示的に要求されるか、呼び出しに明示的に含まれている場合にのみ、モデルへの呼び出しに含まれます。

さらに、`ToolContext` クラスは `final` としてマークされ、拡張できなくなりました。元々サブクラス化されることを想定していませんでした。`ToolContext` をインスタンス化する際に、必要なすべてのコンテキストデータを `Map<String, Object>` の形式で追加できます。詳細については、[ドキュメント](https://docs.spring.io/spring-ai/reference/api/tools.html#_tool_context) を確認してください。

## 1.0.0-M6 へのアップグレード {#upgrading-to-1-0-0-m6}

### Usage インターフェースおよび DefaultUsage 実装の変更 {#_changes_to_usage_interface_and_defaultusage_implementation}

`Usage` インターフェースとそのデフォルト実装である `DefaultUsage` に以下の変更が行われました。

1. メソッドの名前変更:

   - `getGenerationTokens()` は `getCompletionTokens()` になりました。

2. 型の変更:

   - `DefaultUsage` 内のすべてのトークン数フィールドが `Long` から `Integer` に変更されました。

     - `promptTokens`
     - `completionTokens`（旧 `generationTokens`）
     - `totalTokens`

#### 必要な対応 {#_required_actions}

- `getGenerationTokens()` へのすべての呼び出しを `getCompletionTokens()` に置き換えます。
- `DefaultUsage` コンストラクターの呼び出しを更新します。

```text
// 旧（M5）
new DefaultUsage(Long promptTokens, Long generationTokens, Long totalTokens)

// 新（M6）
new DefaultUsage(Integer promptTokens, Integer completionTokens, Integer totalTokens)
```

::: info
Usage の処理に関する詳細情報については、[こちら](./api/usage-handling.md) を参照してください。
:::

#### JSON シリアライズ/デシリアライズの変更 {#_json_serdeser_changes}

M6 では `generationTokens` フィールドの JSON デシリアライズの後方互換性が維持されていますが、このフィールドは M7 で削除されます。古いフィールド名を使用している永続化された JSON ドキュメントは、`completionTokens` を使用するように更新する必要があります。

新しい JSON 形式の例:

```json
{
  "promptTokens": 100,
  "completionTokens": 50,
  "totalTokens": 150
}
```

### ツール呼び出しにおける FunctionCallingOptions の使用に関する変更 {#_changes_to_usage_of_functioncallingoptions_for_tool_calling}

各 `ChatModel` インスタンスは、構築時に、モデルの呼び出しに使用されるデフォルトツールを構成するために使用できるオプションの `ChatOptions` または `FunctionCallingOptions` インスタンスを受け入れます。

1.0.0-M6 より前:

- デフォルトの `FunctionCallingOptions` インスタンスの `functions()` メソッドを介して渡されたツールは、その `ChatModel` インスタンスからのモデルへの各呼び出しに含まれていました（実行時オプションによって上書きされる可能性あり）。
- デフォルトの `FunctionCallingOptions` インスタンスの `functionCallbacks()` メソッドを介して渡されたツールは、実行時の動的解決（[ツールの解決](./api/tools.md#tool-resolution)を参照）のためにのみ利用可能とされ、明示的に要求されない限りモデルへの呼び出しには含まれませんでした。

1.0.0-M6 以降:

- デフォルトの `FunctionCallingOptions` インスタンスの `functions()` メソッドまたは `functionCallbacks()` を介して渡されたツールは、同様に処理されるようになりました。つまり、その `ChatModel` インスタンスからのモデルへの各呼び出しに含まれます（実行時オプションによって上書きされる可能性あり）。これにより、モデルへの呼び出しにツールが含まれる方法に一貫性がもたらされ、`functionCallbacks()` と他のすべてのオプションとの間の動作の違いによる混乱を防ぐことができます。

ツールを実行時の動的解決のために利用可能にし、明示的に要求された場合にのみモデルへのチャットリクエストに含めたい場合は、[ツールの解決](./api/tools.md#tool-resolution) で説明されている戦略のいずれかを使用できます。

::: info
1.0.0-M6 では、ツール呼び出しを処理するための新しい API が導入されました。上記で説明したシナリオを除き、すべてのシナリオで古い API の後方互換性が維持されています。古い API は引き続き利用可能ですが、非推奨となっており、1.0.0-M7 で削除される予定です。
:::

### 非推奨の Amazon Bedrock チャットモデルの削除 {#_removal_of_deprecated_amazon_bedrock_chat_models}

1.0.0-M6 以降、Spring AI は Spring AI 内のすべてのチャット会話実装において Amazon Bedrock の Converse API を使用するように移行しました。
Cohere と Titan のエンベディングモデルを除き、すべての Amazon Bedrock チャットモデルが削除されました。

::: info
チャットモデルの使用については、[Bedrock Converse](./api/chat/bedrock-converse.md) のドキュメントを参照してください。
:::

### 依存関係管理に Spring Boot 3.4.2 を使用するための変更 {#_changes_to_use_spring_boot_3_4_2_for_dependency_management}

Spring AI は、依存関係管理に Spring Boot 3.4.2 を使用するように更新されました。Spring Boot 3.4.2 で管理される依存関係については、[こちら](https://github.com/spring-projects/spring-boot/blob/v3.4.2/spring-boot-project/spring-boot-dependencies/build.gradle) を参照してください。

#### 必要な対応 {#_required_actions_2}

- Spring Boot 3.4.2 にアップグレードする場合は、REST クライアントの構成に必要な変更について、必ず [この](https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-3.4-Release-Notes#upgrading-from-spring-boot-33) ドキュメントを参照してください。特に、クラスパス上に HTTP クライアントライブラリがない場合、以前なら `SimpleClientHttpRequestFactory` が使用されていた場所で `JdkClientHttpRequestFactory` が使用される可能性が高くなります。`SimpleClientHttpRequestFactory` を使用するように切り替えるには、`spring.http.client.factory=simple` を設定する必要があります。
- 異なるバージョンの Spring Boot（例えば Spring Boot 3.3.x）を使用していて、特定のバージョンの依存関係が必要な場合は、ビルド構成でオーバーライドできます。

### ベクターストア API の変更 {#_vector_store_api_changes}

バージョン 1.0.0-M6 では、`VectorStore` インターフェースの `delete` メソッドが、`Optional<Boolean>` を返すのではなく void 操作に変更されました。
以前に削除操作の戻り値をチェックしていたコードがある場合は、このチェックを削除する必要があります。
削除に失敗した場合、この操作は例外をスローするようになり、より直接的なエラー処理が提供されます。

#### 1.0.0-M6 より前: {#_before_1_0_0_m6}

```java
Optional<Boolean> result = vectorStore.delete(ids);
if (result.isPresent() && result.get()) {
    // 削除成功の処理
}
```

#### 1.0.0-M6 以降: {#_in_1_0_0_m6_and_later}

```java
vectorStore.delete(ids);
// 例外がスローされなければ削除成功
```

## 1.0.0.M5 へのアップグレード {#_upgrading_to_1_0_0_m5}

- 一貫性を持たせるために Vector Builder がリファクタリングされました。
- 現在の VectorStore 実装のコンストラクターが非推奨になりました。ビルダーパターンを使用してください。
- アーティファクト間での競合を避けるため、VectorStore 実装パッケージが一意のパッケージ名に移動されました（例: `org.springframework.ai.vectorstore` から `org.springframework.ai.pgvector.vectorstore` へ）。

## 1.0.0.RC3 へのアップグレード {#_upgrading_to_1_0_0_rc3}

- ポータブルなチャットオプション（`frequencyPenalty`、`presencePenalty`、`temperature`、`topP`）の型が `Float` から `Double` に変更されました。

## 1.0.0.M2 へのアップグレード {#_upgrading_to_1_0_0_m2}

- 他のベクターストアの命名規則と合わせるため、Chroma Vector Store の構成プレフィックスが `spring.ai.vectorstore.chroma.store` から `spring.ai.vectorstore.chroma` に変更されました。
- スキーマの初期化が可能なベクターストアにおける `initialize-schema` プロパティのデフォルト値が `false` に設定されるようになりました。
  これは、アプリケーション起動時にスキーマが作成されることを期待する場合、サポートされているベクターストアでスキーマの初期化を明示的に有効（オプトイン）にする必要があることを意味します。
  すべてのベクターストアがこのプロパティをサポートしているわけではありません。
  詳細については、該当するベクターストアのドキュメントを参照してください。
  現在 `initialize-schema` プロパティをサポートしていないベクターストアは以下のとおりです。

  1. Pinecone
  2. Weaviate

- Bedrock Jurassic 2 において、チャットオプション `countPenalty`、`frequencyPenalty`、`presencePenalty` が、`countPenaltyOptions`、`frequencyPenaltyOptions`、`presencePenaltyOptions` に名前変更されました。
  さらに、チャットオプション `stopSequences` の型が `String[]` から `List<String>` に変更されました。
- Azure OpenAI において、他のすべての実装との整合性を保つため、チャットオプション `frequencyPenalty` と `presencePenalty` の型が `Double` から `Float` に変更されました。

## 1.0.0.M1 へのアップグレード {#_upgrading_to_1_0_0_m1}

1.0.0 M1 のリリースに向けて、いくつかの破壊的変更を行いました。ご不便をおかけしますが、より良い設計のための変更です。

### ChatClient の変更 {#_chatclient_changes}

大きな変更点として、「古い」`ChatClient` を廃止し、その機能を `ChatModel` に移動しました。「新しい」`ChatClient` は `ChatModel` のインスタンスを受け取るようになりました。これは、Spring エコシステムの他のクライアントクラス（`RestClient`、`WebClient`、`JdbcClient` など）と同様のスタイルで、プロンプトの作成と実行を行う Fluent API をサポートするために行われました。Fluent API の詳細については [JavaDoc](https://docs.spring.io/spring-ai/docs/current/api/) を参照してください。適切なリファレンスドキュメントも近日中に公開予定です。

「古い」`ModelClient` を `Model` に名前変更し、実装クラスも名前変更しました（例: `ImageClient` は `ImageModel` に名前変更）。`Model` 実装は、Spring AI API と基盤となる AI モデル API の間を変換する移植性レイヤーを表します。

あらゆる入力/出力データ型の組み合わせに対する AI モデルクライアントの作成をサポートするインターフェースと基本クラスを含む、新しいパッケージ `model` が追加されました。現時点では、chat および image モデルパッケージがこれを実装しています。エンベディングパッケージも近いうちにこの新しいモデルに更新する予定です。

新しい「ポータブルオプション」デザインパターンを導入しました。異なるチャットベースの AI モデル間で、`ModelCall` における可能な限りの移植性を提供したいと考えました。共通の生成オプションセットが存在し、さらにモデルプロバイダーに固有のオプションが存在します。一種の「ダックタイピング」アプローチが採用されています。model パッケージの `ModelOptions` は、このクラスの実装がモデルのオプションを提供することを示すマーカーインターフェースです。すべてのテキスト→画像 `ImageModel` 実装にわたるポータブルなオプションを定義するサブインターフェースである `ImageOptions` を参照してください。そして、`StabilityAiImageOptions` と `OpenAiImageOptions` が各モデルプロバイダーに固有のオプションを提供します。すべてのオプションクラスは Fluent API ビルダーを介して作成され、すべてポータブルな `ImageModel` API に渡すことができます。これらのオプションデータ型は、`ImageModel` 実装の自動構成/構成プロパティで使用されます。

### アーティファクト名の変更 {#_artifact_name_changes}

POM アーティファクト名が変更されました。
- spring-ai-qdrant → spring-ai-qdrant-store
- spring-ai-cassandra → spring-ai-cassandra-store
- spring-ai-pinecone → spring-ai-pinecone-store
- spring-ai-redis → spring-ai-redis-store
- spring-ai-qdrant → spring-ai-qdrant-store
- spring-ai-gemfire → spring-ai-gemfire-store
- spring-ai-azure-vector-store-spring-boot-starter → spring-ai-azure-store-spring-boot-starter
- spring-ai-redis-spring-boot-starter → spring-ai-starter-vector-store-redis

## 0.8.1 へのアップグレード {#_upgrading_to_0_8_1}

以前の `spring-ai-vertex-ai` は `spring-ai-vertex-ai-palm2` に名前変更され、`spring-ai-vertex-ai-spring-boot-starter` は `spring-ai-vertex-ai-palm2-spring-boot-starter` に名前変更されました。

そのため、以下の依存関係を

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-vertex-ai</artifactId>
</dependency>
```

次のように変更する必要があります。

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-vertex-ai-palm2</artifactId>
</dependency>
```

また、Palm2 モデルに関連する Boot starter は、以下から

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-vertex-ai-spring-boot-starter</artifactId>
</dependency>
```

次のように変更されました。

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-vertex-ai-palm2-spring-boot-starter</artifactId>
</dependency>
```

- クラスの名前変更 (2024年3月1日)

  - VertexAiApi → VertexAiPalm2Api
  - VertexAiClientChat → VertexAiPalm2ChatClient
  - VertexAiEmbeddingClient → VertexAiPalm2EmbeddingClient
  - VertexAiChatOptions → VertexAiPalm2ChatOptions

## 0.8.0 へのアップグレード {#_upgrading_to_0_8_0}

### 2024年1月24日の更新 {#_january_24_2024_update}

- `prompt`、`messages`、`metadata` パッケージを `org.springframework.ai.chat` のサブパッケージに移動しました。
- 新機能として **テキストから画像への生成（text to image）** クライアントが追加されました。クラスは `OpenAiImageModel` および `StabilityAiImageModel` です。使用方法については統合テストを参照してください。ドキュメントも近日公開予定です。
- あらゆる入力/出力データ型の組み合わせに対する AI モデルクライアントの作成をサポートするインターフェースと基本クラスを含む、新しいパッケージ `model` が追加されました。現時点では、chat および image モデルパッケージがこれを実装しています。エンベディングパッケージも近いうちにこの新しいモデルに更新する予定です。
- 新しい「ポータブルオプション」デザインパターンを導入しました。異なるチャットベースの AI モデル間で、`ModelCall` における可能な限りの移植性を提供したいと考えました。共通の生成オプションセットが存在し、さらにモデルプロバイダーに固有のオプションが存在します。一種の「ダックタイピング」アプローチが採用されています。model パッケージの `ModelOptions` は、このクラスの実装がモデルのオプションを提供することを示すマーカーインターフェースです。すべてのテキスト→画像 `ImageModel` 実装にわたるポータブルなオプションを定義するサブインターフェースである `ImageOptions` を参照してください。そして、`StabilityAiImageOptions` と `OpenAiImageOptions` が各モデルプロバイダーに固有のオプションを提供します。すべてのオプションクラスは Fluent API ビルダーを介して作成され、すべてポータブルな `ImageModel` API に渡すことができます。これらのオプションデータ型は、`ImageModel` 実装の自動構成/構成プロパティで使用されます。

### 2024年1月13日の更新 {#_january_13_2024_update}

以下の OpenAI 自動構成チャットプロパティが変更されました。

- `spring.ai.openai.model` から `spring.ai.openai.chat.model` へ。
- `spring.ai.openai.temperature` から `spring.ai.openai.chat.temperature` へ。

OpenAI プロパティに関する更新されたドキュメントについては、[docs.spring.io/spring-ai/reference/api/chat/openai-chat.html](https://docs.spring.io/spring-ai/reference/api/chat/openai-chat.html) を参照してください。

### 2023年12月27日の更新 {#_december_27_2023_update}

SimplePersistentVectorStore と InMemoryVectorStore を SimpleVectorStore に統合
* InMemoryVectorStore を SimpleVectorStore に置き換え

### 2023年12月20日の更新 {#_december_20_2023_update}

Ollama クライアントおよび関連クラスとパッケージ名のリファクタリング

- org.springframework.ai.ollama.client.OllamaClient を org.springframework.ai.ollama.OllamaModelCall に置き換えました。
- OllamaChatClient のメソッドシグネチャが変更されました。
- org.springframework.ai.autoconfigure.ollama.OllamaProperties を org.springframework.ai.model.ollama.autoconfigure.OllamaChatProperties に名前変更し、サフィックスを `spring.ai.ollama.chat` に変更しました。一部のプロパティも変更されています。

### 2023年12月19日の更新 {#_december_19_2023_update}

AiClient および関連クラスとパッケージ名の名前変更

- AiClient を ChatClient に名前変更
- AiResponse を ChatResponse に名前変更
- AiStreamClient を StreamingChatClient に名前変更
- パッケージ org.sf.ai.client を org.sf.ai.chat に名前変更

以下のアーティファクト ID を名前変更

- `transformers-embedding` から `spring-ai-transformers` へ

Maven モジュールをトップレベルディレクトリおよび `embedding-clients` サブディレクトリから、すべて単一の `models` ディレクトリ配下に移動しました。

### 2023年12月1日 {#_december_1_2023}

プロジェクトの Group ID を移行しています。

- **移行前**: `org.springframework.experimental.ai`
- **移行後**: `org.springframework.ai`

アーティファクトは、以下に示すように引き続きスナップショットリポジトリでホストされます。

main ブランチはバージョン `0.8.0-SNAPSHOT` に移行します。
1〜2週間ほど不安定になる見込みです。
最先端の不安定版を避けたい場合は、0.7.1-SNAPSHOT を使用してください。

従来どおり `0.7.1-SNAPSHOT` アーティファクトにアクセスでき、[0.7.1-SNAPSHOT ドキュメント](https://markpollack.github.io/spring-ai-0.7.1/) にも引き続きアクセスできます。

### 0.7.1-SNAPSHOT の依存関係 {#_0_7_1_snapshot_dependencies}

- Azure OpenAI

  ```xml
  <dependency>
      <groupId>org.springframework.experimental.ai</groupId>
      <artifactId>spring-ai-azure-openai-spring-boot-starter</artifactId>
      <version>0.7.1-SNAPSHOT</version>
  </dependency>
  ```

- OpenAI

  ```xml
  <dependency>
      <groupId>org.springframework.experimental.ai</groupId>
      <artifactId>spring-ai-openai-spring-boot-starter</artifactId>
      <version>0.7.1-SNAPSHOT</version>
  </dependency>
  ```