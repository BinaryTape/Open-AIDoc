# Anthropicモジュールの公式Java SDKへの移行

`2.0.0-M3` において、`spring-ai-anthropic` は独自に実装されていた `RestClient` / `WebClient` の実装から、公式の `com.anthropic:anthropic-java` SDK をベースとする形に書き直されました。従来の `AnthropicApi` クラスは、47個のネストされたDTOレコードを含む2,300行のファイルでした。

新しいモジュールは、並行した別個のAPIではなく、SDKに対する薄いアダプターとなっています。Spring AIの真価は、独自の抽象化（`ChatModel`、`ChatClient`、アドバイザー、可観測性（observability）、自動設定）や、各プロバイダー間で共通して動作する機能にあります。SDK側ですでにカバーされている関心事（キャッシュ制御のモデリング、ストリーミング、レートリミット処理）については、従来のモジュールにあったラッパーを引き継ぐことなく廃止し、アプリケーションが直接SDKの型を使用するようにしました。これによりAPIの露出面を小さく保ち、Anthropicが新しいSDKリリースを提供する際の機能の乖離を防ぎます。

Maven座標、`spring-ai-starter-model-anthropic` Bootスターター、および `spring.ai.anthropic.*` 設定プロパティはすべて変更ありません。
`ChatClient` APIも変更ありません。
`ChatModel.call(Prompt)` および `ChatModel.stream(Prompt)` のシグネチャも維持されます。
`AnthropicChatOptions` は既存のすべてのフィールドを保持し、スキル、Web検索、サービスティア、推論地域（inference geo）、構造化出力（structured output）のための新しいフィールドが追加されています。

## Anthropic Java SDK 3.x {#anthropic-sdk-3}

Spring AIは現在、APIバージョン `2026-10-21` を持つAnthropic Java SDK `3.4.0` を使用しています。
このアップグレードに伴う追加の依存関係のバージョン変更は不要です。

Javaの設定およびプロンプトのオプションから、明示的なデフォルト値を含め、`temperature`、`topP`、`topK` を削除してください。
対応する `spring.ai.anthropic.chat.temperature`、`spring.ai.anthropic.chat.top-p`、`spring.ai.anthropic.chat.top-k` プロパティ（レガシーな `.options` エイリアスを含む）も削除してください。
互換性のためにJavaメソッドとBootプロパティは残されており、非推奨（deprecated）となっています。
モデルのデフォルト値として設定されているか、リクエストごとのオーバーライドとして設定されているかにかかわらず、null以外のサンプリング値は破棄され、APIには送信されません。
モデルの構築時およびそれらの値を含むリクエストごとに、破棄された値をリストした `WARN` メッセージがログに出力されます。
Extended thinkingで `temperature(1.0)` の設定が不要になりました。

APIキーは、`X-Api-Key` ではなく `Authorization: Bearer` ヘッダーを使用するようになりました。
従来のヘッダーに依存しているプロキシ、リクエストインターセプター、ヘッダーの許可リストを更新してください。
認証をオーバーライドするカスタムインターセプターは、`Authorization` を置き換える必要があります。

SDKを直接呼び出す場合は、`OfBlockParams` に対応するメソッドの代わりに `addUserMessageOfContentBlockParams` および `addAssistantMessageOfContentBlockParams` を使用する必要があります。
`MessageParam` はロール固有のメッセージ型の共用体（union）となり、そのコンテンツアクセサーには `contentBlockParams`、`asContentBlockParams`、`isContentBlockParams` を使用します。
`HttpRequest.body()` および名前が変更された `RequestOptions.timeout()` と `RequestOptions.followRedirects()` アクセサーは `Optional` を返します。
`HttpRequest` ビルダーにはベースURLが必要です。

上流の変更点については、[Anthropic API migration guide](https://platform.claude.com/docs/en/api/migration-2026-10-21#java) を参照してください。

## 変更内容 {#_what_changed}

| 領域 | 変更点 |
| --- | --- |
| `AnthropicChatModel` の構築 | パブリックコンストラクターが削除されました。`AnthropicChatModel.builder()` を使用してください。 |
| `org.springframework.ai.anthropic.api.AnthropicApi` およびそのネストされたDTO | 削除されました。APIに直接アクセスする場合は、SDKの `com.anthropic.client.AnthropicClient` を使用してください。 |
| `AnthropicCacheOptions`、`AnthropicCacheStrategy`、`AnthropicCacheTtl`、`CacheBreakpointTracker`、`CacheEligibilityResolver` | `org.springframework.ai.anthropic.api`（および `api.utils`）からルートの `org.springframework.ai.anthropic` パッケージに移動しました。Enum値は変更ありません。 |
| `CitationDocument` | `AnthropicCitationDocument` に名前が変更されました。 |
| `AnthropicCacheType`、`StreamHelper`、`metadata.AnthropicRateLimit` | 直接の代替なしで削除されました。 |
| デフォルトの `maxTokens` | `500` から `4096` に変更されました。 |
| 推移的依存関係 `com.squareup.okhttp3:okhttp` | 新規追加。`com.anthropic:anthropic-java` によって引き込まれます。 |

## `ChatClient` または `ChatModel` のみを使用している場合 {#_if_you_use_only_chatclient_or_chatmodel}

コードが以下のようになっている場合、移行作業は必要ありません:

```java
@Autowired ChatClient.Builder builder;

String response = builder.build()
    .prompt("Tell me a joke")
    .call()
    .content();
```

自動設定によって、新しいSDKベースの実装に接続された `AnthropicChatModel` Beanが生成されます。呼び出し側のコードに影響はありません。

注意すべき唯一の動作変更は、新しいデフォルトの `maxTokens` 値です（[デフォルトの `maxTokens` が4096になりました](#default-max-tokens) を参照）。

## プログラムで `AnthropicChatModel` を構築している場合 {#programmatic-construction}

コンストラクターの直接使用をビルダーに置き換えてください:

```java
// 変更前
AnthropicApi anthropicApi = new AnthropicApi(apiKey);
AnthropicChatModel chatModel = new AnthropicChatModel(anthropicApi,
    AnthropicChatOptions.builder().model("claude-haiku-4-5").maxTokens(2048).build(),
    retryTemplate,
    toolCallingManager);

// 変更後
AnthropicChatModel chatModel = AnthropicChatModel.builder()
    .apiKey(apiKey)
    .defaultOptions(AnthropicChatOptions.builder()
        .model("claude-haiku-4-5")
        .maxTokens(2048)
        .build())
    .toolCallingManager(toolCallingManager)
    .build();
```

ビルダーは `baseUrl`、`timeout`、`maxRetries`、`proxy`、`customHeaders`、`observationRegistry`、および `observationConvention` も受け入れます。
`retryTemplate` ビルダーメソッドはありません。リトライはSDKによって処理されるようになりました（[リトライは `RetryTemplate` ではなくSDKの `maxRetries` を使用します](#retry-behavior) を参照）。

## キャッシュまたは引用（Citation）の型をインポートしていた場合 {#_if_you_imported_cache_or_citation_types}

キャッシュおよび引用のヘルパークラスは、`api`（および `api.utils`）サブパッケージからルートの `org.springframework.ai.anthropic` パッケージに移動しました。
以下のようにインポートを更新してください:

| 旧インポート | 新インポート |
| --- | --- |
| `org.springframework.ai.anthropic.api.AnthropicCacheOptions` | `org.springframework.ai.anthropic.AnthropicCacheOptions` |
| `org.springframework.ai.anthropic.api.AnthropicCacheStrategy` | `org.springframework.ai.anthropic.AnthropicCacheStrategy` |
| `org.springframework.ai.anthropic.api.AnthropicCacheTtl` | `org.springframework.ai.anthropic.AnthropicCacheTtl` |
| `org.springframework.ai.anthropic.api.utils.CacheBreakpointTracker` | `org.springframework.ai.anthropic.CacheBreakpointTracker` |
| `org.springframework.ai.anthropic.api.utils.CacheEligibilityResolver` | `org.springframework.ai.anthropic.CacheEligibilityResolver` |
| `org.springframework.ai.anthropic.api.CitationDocument` | `org.springframework.ai.anthropic.AnthropicCitationDocument` |

`AnthropicCacheStrategy` のEnum値（`NONE`、`TOOLS_ONLY`、`SYSTEM_ONLY`、`SYSTEM_AND_TOOLS`、`CONVERSATION_HISTORY`）および `AnthropicCacheTtl` のEnum値（`FIVE_MINUTES`、`ONE_HOUR`）に変更はありません。
名前が変更された `AnthropicCitationDocument` にも、`plainText(…)`、`pdf(…)`、`customContent(…)` ファクトリメソッドは引き続き存在します。

## `AnthropicApi` を直接使用していた場合 {#_if_you_used_anthropicapi_directly}

`AnthropicApi`、そのネストされたDTOレコード、および `AnthropicCacheType` は削除されました。SDKクライアントの利用を検討する前に、`AnthropicChatModel` で行いたい処理をカバーできるかどうか確認してください。通常はカバー可能であり、フレームワークとの統合も維持されます。

`AnthropicChatModel` は、素の `AnthropicClient` に加えて以下の機能を提供します:

- プロバイダーに依存しないリクエストおよびレスポンスの型（`Prompt`、`ChatResponse`、`Generation`、`Usage`）。アプリケーションコードが `com.anthropic.*` に依存しません。
- `ToolCallback` および `ToolCallingManager` ループと統合されたツール呼び出し（自動マルチターン実行を含む）。
- SDKのコールバックベースの `AsyncStreamResponse` ではなく、Reactorの `Flux<ChatResponse>` としてのストリーミング。
- 戦略モデリング、TTL制御、および4ブレークポイントの強制（`AnthropicCacheOptions`）を備えたプロンプトキャッシュ。
- `ChatResponseMetadata` の配下に公開される4つの位置バリアントを持つ `Citation`。
- `AnthropicChatOptions` のフィールドとしてのスキル、組み込みWeb検索、サービスティア、推論地域、および構造化出力（すべて `spring.ai.anthropic.chat.*` からバインド可能）。
- Spring Bootの自動設定およびMicrometerによる可観測性。
- モデルの上位にある `ChatClient` パイプライン（アドバイザー、メッセージテンプレート、RAG、会話メモリ、構造化出力コンバーター）。
- プロバイダーのポータビリティ: 同じ `ChatClient` コードがOpenAI、Bedrock、Google GenAIなどに対しても動作します。

典型的なチャットの用途では、`AnthropicChatModel.builder()` に切り替えてください（[プログラムで `AnthropicChatModel` を構築している場合](#programmatic-construction) を参照）:

```java
// 変更前
AnthropicApi api = new AnthropicApi(apiKey);
AnthropicApi.ChatCompletionRequest req = new AnthropicApi.ChatCompletionRequest(
    AnthropicApi.ChatModel.CLAUDE_HAIKU_4_5.getValue(),
    List.of(new AnthropicApi.AnthropicMessage(List.of(new AnthropicApi.ContentBlock("hello")), AnthropicApi.Role.USER)),
    null, 1024, null, 0.7, null, null, null, null, false);
ResponseEntity<AnthropicApi.ChatCompletionResponse> resp = api.chatCompletionEntity(req);

// 変更後
AnthropicChatModel chatModel = AnthropicChatModel.builder()
    .apiKey(apiKey)
    .defaultOptions(AnthropicChatOptions.builder()
        .model("claude-haiku-4-5")
        .maxTokens(1024)
        .build())
    .build();
ChatResponse response = chatModel.call(new Prompt("hello"));
```

`AnthropicChatModel` が公開していないAnthropic API機能（ベータエンドポイント、Files API、カスタムスキルのCRUDなど）がどうしても必要な場合は、SDKクライアントを直接使用してください。その場合、フレームワークの管理外となるため、可観測性、プロバイダー非依存性、`ChatClient` パイプラインは利用できなくなります:

```java
import com.anthropic.client.AnthropicClient;
import com.anthropic.client.okhttp.AnthropicOkHttpClient;
import com.anthropic.models.messages.MessageCreateParams;
import com.anthropic.models.messages.Model;

AnthropicClient client = AnthropicOkHttpClient.builder().apiKey(apiKey).build();
MessageCreateParams params = MessageCreateParams.builder()
    .model(Model.CLAUDE_HAIKU_4_5)
    .maxTokens(1024)
    .addUserMessage("hello")
    .build();
com.anthropic.models.messages.Message message = client.messages().create(params);
```

独自実装されていたレコード型には、`com.anthropic.models.messages.*` 配下のSDKに対応する同等の型が存在します:

| 削除された型（旧 `AnthropicApi.*`） | SDKの代替（`com.anthropic.models.messages.*`） |
| --- | --- |
| `ChatCompletionRequest` | `MessageCreateParams` |
| `ChatCompletionResponse` | `Message` |
| `AnthropicMessage` | `MessageParam` |
| `ContentBlock` | `ContentBlock`（シールされた共用体: `TextBlock`、`ToolUseBlock`、`ThinkingBlock`、`RedactedThinkingBlock`、`ServerToolUseBlock`、`WebSearchToolResultBlock`、`ContainerUploadBlock` など） |
| `Tool` | `Tool` |
| `ToolChoiceAuto` / `ToolChoiceAny` / `ToolChoiceTool` / `ToolChoiceNone` | `ToolChoice`（`ToolChoiceAuto`、`ToolChoiceAny`、`ToolChoiceTool`、`ToolChoiceNone` のバリアントを持つシールされた共用体） |
| `Source`（画像 / PDFメディア） | `Base64ImageSource`、`UrlImageSource`、`Base64PdfSource`、`UrlPdfSource` |
| `MessageStartEvent`、`ContentBlockStartEvent`、`ContentBlockDeltaEvent`、`MessageDeltaEvent` など | `RawMessageStreamEvent`（シールされた共用体） |

::: info
`ToolUseBlock.input()` はJSON文字列ではなく、SDKの `JsonValue` を返します。`JsonValue` に対して `.toString()` を呼び出すと、JSONのように見えるJavaマップの構文（`{key=value}`）が生成されますが、これはJSONではありません。実際のJSON文字列を取得するには、`JsonValue.Visitor<T>` で走査するか、Jacksonを介してシリアライズしてください。
:::

## SDK同等機能のために削除されたもの {#_removed_in_favor_of_sdk_equivalents}

これらの型は、SDKがすでに同じ概念を提供しているため削除されました。SDKの型を直接使用してください。

| 削除された型 | 代替 |
| --- | --- |
| `org.springframework.ai.anthropic.api.AnthropicCacheType` | `com.anthropic.models.messages.CacheControlEphemeral`。旧Enumはリテラル値 `ephemeral` のみを保持しており、これはAPIがサポートする唯一のキャッシュ制御タイプでもあります。 |
| `org.springframework.ai.anthropic.api.StreamHelper` | `com.anthropic.core.http.AsyncStreamResponse<RawMessageStreamEvent>`。`StreamHelper` は、従来の `WebClient` ストリーミングパス用の内部SSEマージヘルパーでした。SDKがネイティブにストリームイベントを配信するようになり、Spring AIはそれを内部でReactorの `Flux` にブリッジします。`ChatModel.stream(Prompt)` を呼び出すコードに影響はありません。 |
| `org.springframework.ai.anthropic.metadata.AnthropicRateLimit` | `com.anthropic.errors.RateLimitException`（リトライが枯渇した後にSDKからスローされます）およびSDKのレスポンスオブジェクト上のヘッダー。`ChatResponseMetadata` からレートリミットのメタデータを読み取っていたコードは、例外処理に置き換えてください。 |

## 動作の変更 {#_behavior_changes}

### プロンプトレベルのオプションがモデルのデフォルトとマージされなくなりました {#prompt-option-merging}

以前のモジュールでは、`ModelOptionsUtils.copyToTarget(…)` および `ModelOptionsUtils.merge(…)` を介してプロンプトレベルの `AnthropicChatOptions` をモデルレベルのデフォルト値にマージしていたため、`model` や `stopSequences`、その他の未設定フィールドはモデルのデフォルト値から補完されていました:

```java
// 変更前: maxTokens のみ設定。model と stopSequences はデフォルト値から継承される。
Prompt prompt = new Prompt(
    "Tell me a joke",
    AnthropicChatOptions.builder().maxTokens(2048).build());
chatModel.call(prompt);
```

新しいモジュールはマージを行いません。
プロンプトレベルのオプションインスタンスはそのまま使用されます。プロンプトにオプションがない場合は、モデルのデフォルト値が使用されます。

```java
// 変更後: プロンプトレベルのオプションは「完全」であるか、nullである必要があります。
Prompt prompt = new Prompt(
    "Tell me a joke",
    chatModel.getOptions().mutate().maxTokens(2048).build());
chatModel.call(prompt);
```

これは、[2.0.0-M5へのアップグレード — ChatOptionsの処理](../../upgrade-notes.md#upgrading-to-2-0-0-M5) におけるより広範な変更を、Anthropic向けに先行して導入したものです。
`ChatClient` はモデルに到達する前に独自のマージを実行するため、`ChatClient` を使用している呼び出し元には影響しません。

### デフォルトの `maxTokens` が4096になりました {#default-max-tokens}

`AnthropicChatOptions` の `maxTokens` のデフォルト値が `500` から `4096` になりました。
以前のデフォルト値では日常的にレスポンスが途切れていましたが、新しい値は他のSpring AIチャットモジュールと一致しています。

コストを抑えるために `500` に依存していた場合は、明示的に設定してください:

```properties
spring.ai.anthropic.chat.max-tokens=500
```

### リトライは `RetryTemplate` ではなくSDKの `maxRetries` を使用します {#retry-behavior}

以前のモジュールでは、コンストラクターでSpring Retryの `RetryTemplate` を受け取っていました。
リトライはSDKによって処理されるようになり、`maxRetries`（デフォルトは `2`）を通じて設定されます:

```properties
spring.ai.anthropic.max-retries=5
```

Anthropicモジュール専用に接続されていた `RetryTemplate` Beanは削除できます。
より詳細な制御を行うには、カスタムの `AnthropicSetup` を通じてSDKクライアントを設定してください。

### ストリーミング思考イベント {#_streaming_thinking_events}

（`ChatClient` や `MessageAggregator` に集約させず）素の `Flux<ChatResponse>` ストリームをサブスクライブしている場合に影響する変更が2点あります。

ストリーミングされるすべてのチャンクには、所属するコンテンツブロックのインデックス（`StreamingParts.partIndex`）と、差分（delta）の場合は `StreamingParts.isPartial` が付与された1つの `MessagePart` が含まれるようになりました。
SDKは思考テキストとその署名（signature）を個別のイベントとして配信し、モジュールもその形式で転送します: 思考テキストを含む部分的な ``ReasoningPart`s、次に署名ペイロードのみを含む部分的な `ReasoningPart``、そしてテキスト差分としての部分的な ``TextPart`s です。
`MessageAggregator`` および `ChatClient` の組み込みアグリゲーションは、各ブロックのパートをマージし、ブロック順にメッセージを再構築します。

ストリーミングチャンクの全パターン:

| ブロック | チャンクメッセージの内容 |
| --- | --- |
| 思考テキストの差分 | ブロックインデックスにおける部分的な `ReasoningPart(text)`。`getText()` は空 |
| 思考署名の差分 | テキストが空で `OpaquePayload("anthropic", "signature", …)` を持つ部分的な `ReasoningPart` |
| マスクされた思考ブロック（Redacted thinking block） | テキストがなく `OpaquePayload("anthropic", "redacted_thinking", …)` を持つ完全な `ReasoningPart` |
| サーバーツール使用または結果、コンテナアップロード | ブロックが停止したときに発行される、ブロックJSONを保持する完全な `UnknownPart` |
| テキストの差分 | ブロックインデックスにおける部分的な `TextPart`。`getText()` は差分を返す |
| 最終チャンク（`message_delta`） | 各ブロックインデックスにおける完全な ``ToolCallPart`s、終了理由（finish reason）、使用量（usage）。`getText()`` は空 |
| 同期思考ブロック（非ストリーミング） | メッセージがブロック順に `ReasoningPart`、`TextPart`、`ToolCallPart` を保持する1つの `Generation` |

1つのリリース期間中のみ、思考、署名、マスクされたチャンクには、従来のメタデータキーである `properties.thinking = true`、`properties.thinkingText`、`properties.signature`、`properties.data` も含まれます。
これらは非推奨であり、将来削除される予定です。代わりにパートを読み取ってください。
非ストリーミングレスポンスでは、思考ブロックごとに1つの `Generation` を出力することや、`signature` および `data` メタデータキーを出力することはなくなりました。

### プロンプトキャッシュの変更 {#_prompt_caching_changes}

`AnthropicCacheOptions` を設定している場合に知っておくべき3つの動作:

- **4ブレークポイント制限はAPIではなくSpring AIで適用されます。** Anthropicは1リクエストあたり最大4つのキャッシュブレークポイントを許可しています。以前のモジュールはマーカーをそのまま通し、超過分の拒絶をAPIに任せていました。現在は `CacheBreakpointTracker` がカウントを保持し、4つを超える追加を暗黙的にスキップして、初回のみ `WARN` をログ出力します。上限に達する最も可能性の高いケースは、`SYSTEM_AND_TOOLS` と複数ブロックのシステムキャッシュおよび引用ドキュメントの組み合わせです。以前はAPIエラーで失敗していたリクエストが、キャッシュを減らした状態で成功する可能性があるため、アップグレード後にキャッシュヒット率を確認してください。
- **`AnthropicCacheStrategy.NONE` は「無効」ではなく「未設定」を意味します。** プロンプトレベルで `NONE` を設定すると、モデルのデフォルト値にフォールバックします。モデルのデフォルトでキャッシュが有効になっているときにキャッシュを無効にするには、デフォルトとして `AnthropicCacheOptions.disabled()` を指定した2つ目の `AnthropicChatModel` を構築してください。
- **ツールキャッシュのTTLは `MessageType.SYSTEM` から取得されます。** `resolveToolCacheControl` は、戦略に関係なく `messageTypeTtl(MessageType.SYSTEM)` を参照します。`messageTypeTtl(MessageType.USER, ONE_HOUR)` を設定しても、ツールのキャッシュには効果がありません。

### 引用ドキュメントの整合性がクライアント側で検証されるようになりました {#_citation_document_consistency_is_validated_client_side}

Anthropic APIでは、単一のリクエスト内で引用設定を持つすべての `DocumentBlockParam` が同じ `citations.enabled` 値を共有する必要があります。
`AnthropicChatOptions.validateCitationConsistency()` がこれを強制し、リクエストが送信される前に `IllegalArgumentException` をスローするようになりました。以前のモジュールではAPIがHTTP 400を返していました。
有効と無効の引用ドキュメントが混在していたテストや呼び出し箇所は、ネットワーク呼び出し時ではなくビルド時に失敗するようになります。

## 新たなOkHttpの推移的依存関係 {#_new_okhttp_transitive_dependency}

`com.anthropic:anthropic-java` は `com.squareup.okhttp3:okhttp` を引き込みます。
ほとんどのアプリケーションでは問題になりませんが、厳格な依存関係収束ルールがある場合や、既存のOkHttpのバージョン固定がある場合は、`<dependencyManagement>` エントリが必要になる場合があります。

## 新機能 {#_new_capabilities}

この移行により、Anthropicのいくつかの新機能も有効になります。完全なリファレンスについては [Anthropic Chat](./anthropic-chat.md) を参照してください。

- ネイティブスキル（`AnthropicSkill`、`AnthropicSkillContainer`）。
- 組み込みWeb検索ツール（`AnthropicWebSearchTool`）。
- サービスティアの選択（`AnthropicServiceTier`）。
- データの保存場所を指定する推論地域（`us`、`eu`）。
- `JsonOutputFormat` および `Effort` を介したネイティブ構造化出力（`claude-sonnet-4-6` 以降が必要）。
- Extended thinkingの表示モード（要約 / 省略）。
- 4つの位置バリアントを持つ `Citation` 型（`CHAR_LOCATION`、`PAGE_LOCATION`、`CONTENT_BLOCK_LOCATION`、`WEB_SEARCH_RESULT_LOCATION`）。
- `AbstractAnthropicOptions` のクライアントレベルの `customHeaders` とは区別される、`AnthropicChatOptions#httpHeaders` でのリクエストごとのHTTPヘッダー。`customHeaders` はクライアントに対して一度だけ設定され、すべてのリクエストに適用されます。`httpHeaders` は `Prompt` ごとに設定され、リクエスト構築時にマージされます。リクエストのトレーシング、ベータAPIの切り替え、ルーティングに役立ちます。

## 静かに変化・失敗する点 {#_things_that_fail_silently}

コンパイルエラーへの対応は容易ですが、以下の項目は例外をスローせず、異なる出力を生成します。

- **部分的なプロンプトレベルのオプション。** `new Prompt(text, AnthropicChatOptions.builder().maxTokens(2048).build())` は、モデルのデフォルトから `model` や `stopSequences` などを継承しなくなりました（[プロンプトレベルのオプションがモデルのデフォルトとマージされなくなりました](#prompt-option-merging) を参照）。コンパイルエラーも例外も発生せず、リクエストは異なる値で実行されます。アップグレード後に出力が変化し、`ChatModel` を直接呼び出している場合は、まずここを確認してください。
- アップグレード後にコストが増加した場合は、レスポンスを制限するために従来の `500` トークンの `maxTokens` デフォルト値に依存していなかったか確認してください。
- **4つを超えたキャッシュブレークポイントの破棄。** 複数ブロックのシステムキャッシュとツール、引用ドキュメントを積み重ねると、Anthropicの4ブレークポイントの上限を超える可能性があります。`CacheBreakpointTracker` は超過分をスキップし、一度だけ `WARN` をログ出力します。エラーを出さずにキャッシュヒット率が低下します。
- 古い `org.springframework.ai.anthropic.api.AnthropicCache*` のインポートは、アップグレード後のほとんどのコンパイルエラーの原因となります。プロジェクト全体での検索と置換で修正できます。