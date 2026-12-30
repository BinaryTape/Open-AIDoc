# Anthropicモジュールの公式Java SDKへの移行

`2.0.0-M3` において、`spring-ai-anthropic` は独自に作成していた `RestClient` / `WebClient` 実装を置き換え、公式の `com.anthropic:anthropic-java` SDK をベースに書き直されました。
以前の `AnthropicApi` クラスは、47個のネストされたDTOレコードを含む2,300行のファイルでした。

新しいモジュールは、並行したAPIではなく、SDKに対する薄いアダプターとなっています。
Spring AIの価値は、独自の抽象化（`ChatModel`、`ChatClient`、アドバイザー、可観測性、自動設定）と、プロバイダー間で共通して動作する機能にあります。
SDKがすでに関心事をカバーしている部分（キャッシュ制御のモデリング、ストリーミング、レート制限の処理）については、従来のモジュールのラッパーを維持するのではなく廃止したため、アプリケーションはSDKの型を直接使用するようになりました。
これにより、公開APIの対象範囲を小さく保ち、Anthropicが新しいSDKリリースを提供する際の乖離を防ぎます。

Maven座標、`spring-ai-starter-model-anthropic` Bootスターター、および `spring.ai.anthropic.*` 設定プロパティはすべて変更ありません。
`ChatClient` APIも変更ありません。
`ChatModel.call(Prompt)` および `ChatModel.stream(Prompt)` はそのシグネチャを維持しています。
`AnthropicChatOptions` は既存のすべてのフィールドを保持しつつ、スキル、Web検索、サービスティア、推論地域（inference geo）、構造化出力のための新しいフィールドが追加されています。

## Anthropic Java SDK 3.x {#anthropic-sdk-3}

Spring AIは、APIバージョン `2026-10-21` を持つAnthropic Java SDK `3.8.0` を使用するようになりました。
このアップグレードに伴う追加の依存関係のバージョン変更は不要です。

明示的なデフォルト値を含め、Javaの設定およびプロンプトオプションから `temperature`、`topP`、`topK` を削除してください。
対応する `spring.ai.anthropic.chat.temperature`、`spring.ai.anthropic.chat.top-p`、`spring.ai.anthropic.chat.top-k` プロパティ（レガシーな `.options` エイリアスを含む）も削除してください。
JavaメソッドおよびBootプロパティは互換性のために保持され、非推奨（deprecated）となっています。
モデルのデフォルトとして設定されているか、リクエストのオーバーライドとして設定されているかにかかわらず、null以外のサンプリング値は破棄され、APIには送信されません。
モデル構築時およびそれらの値を含む各リクエストの実行時に、破棄された値を一覧表示する `WARN` メッセージがログに出力されます。
拡張思考（extended thinking）において、`temperature(1.0)` の設定は不要になりました。

APIキーは、`X-Api-Key` の代わりに `Authorization: Bearer` ヘッダーを使用するようになりました。
以前のヘッダーに依存しているプロキシ、リクエストインターセプター、およびヘッダーの許可リスト（allowlist）を更新してください。
認証をオーバーライドするカスタムインターセプターは、`Authorization` を置き換える必要があります。

SDKを直接呼び出す場合は、`OfBlockParams` に対応するメソッドの代わりに `addUserMessageOfContentBlockParams` および `addAssistantMessageOfContentBlockParams` を使用する必要があります。
`MessageParam` はロール固有のメッセージ型の直和（union）になり、そのコンテンツアクセサーは `contentBlockParams`、`asContentBlockParams`、`isContentBlockParams` を使用します。
`HttpRequest.body()`、および名前が変更された `RequestOptions.timeout()` と `RequestOptions.followRedirects()` アクセサーは `Optional` を返します。
`HttpRequest` ビルダーにはベースURLが必要です。

上流の変更点については、[Anthropic API migration guide](https://platform.claude.com/docs/en/api/migration-2026-10-21#java) を参照してください。

## 変更点 {#_what_changed}

| 領域 | 変更点 |
| --- | --- |
| `AnthropicChatModel` の構築 | パブリックコンストラクターが削除されました。`AnthropicChatModel.builder()` を使用してください。 |
| `org.springframework.ai.anthropic.api.AnthropicApi` およびそのネストされたDTO | 削除されました。直接APIにアクセスする場合は、SDKの `com.anthropic.client.AnthropicClient` を使用してください。 |
| `AnthropicCacheOptions`、`AnthropicCacheStrategy`、`AnthropicCacheTtl`、`CacheBreakpointTracker`、`CacheEligibilityResolver` | `org.springframework.ai.anthropic.api`（および `api.utils`）からルートの `org.springframework.ai.anthropic` パッケージに移動しました。Enum値は変更ありません。 |
| `CitationDocument` | `AnthropicCitationDocument` に名前が変更されました。 |
| `AnthropicCacheType`、`StreamHelper`、`metadata.AnthropicRateLimit` | 直接の後継なしで削除されました。 |
| デフォルトの `maxTokens` | `500` から `4096` に変更されました。 |
| 推移的依存関係 `com.squareup.okhttp3:okhttp` | 新規追加。`com.anthropic:anthropic-java` によって取り込まれます。 |

## `ChatClient` または `ChatModel` のみを使用している場合 {#_if_you_use_only_chatclient_or_chatmodel}

コードが以下のようになっている場合、移行作業は不要です:

```java
@Autowired ChatClient.Builder builder;

String response = builder.build()
    .prompt("Tell me a joke")
    .call()
    .content();
```

自動設定により、新しいSDKベースの実装に接続された `AnthropicChatModel` Beanが生成されます。
呼び出し側のコードに影響はありません。

注意すべき唯一の挙動変更は、デフォルトの `maxTokens` の値です（[デフォルトの `maxTokens` が4096に変更](#default-max-tokens) を参照）。

## プログラムで `AnthropicChatModel` を構築している場合 {#programmatic-construction}

コンストラクターの直接呼び出しをビルダーに置き換えてください:

```java
// 変更前
AnthropicApi anthropicApi = new AnthropicApi(apiKey);
AnthropicChatModel chatModel = new AnthropicChatModel(anthropicApi,
    AnthropicChatOptions.builder().model("claude-haiku-4-5").maxTokens(2048).build(),
    retryTemplate,
    toolCallingManager);

// 変更後
AnthropicChatModel chatModel = AnthropicChatModel.builder()
    .options(AnthropicChatOptions.builder()
        .apiKey(apiKey)
        .model("claude-haiku-4-5")
        .maxTokens(2048)
        .build())
    .toolCallingManager(toolCallingManager)
    .build();
```

オプションビルダーは、`baseUrl`、`timeout`、`maxRetries`、`proxy`、`customHeaders` も受け入れます。
モデルビルダーは `observationRegistry` を受け入れ、モデル上の `setObservationConvention(…)` でカスタムの観測規約（observation convention）を設定できます。
ビルダーに `retryTemplate` メソッドはありません。再試行はSDKによって処理されるようになりました（[再試行には `RetryTemplate` ではなくSDKの `maxRetries` を使用](#retry-behavior) を参照）。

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

`AnthropicCacheStrategy` のEnum値（`NONE`、`TOOLS_ONLY`、`SYSTEM_ONLY`、`SYSTEM_AND_TOOLS`、`CONVERSATION_HISTORY`）および `AnthropicCacheTtl` のEnum値（`FIVE_MINUTES`、`ONE_HOUR`）は変更ありません。
名前が変更された `AnthropicCitationDocument` には、引き続き `plainText(…)`、`pdf(…)`、`customContent(…)` ファクトリメソッドが存在します。

## `AnthropicApi` を直接使用していた場合 {#_if_you_used_anthropicapi_directly}

`AnthropicApi`、そのネストされたDTOレコード、および `AnthropicCacheType` は削除されました。
SDKクライアントの利用を検討する前に、行っていた処理が `AnthropicChatModel` でカバーできるかどうかを確認してください。
通常はカバー可能であり、フレームワークの統合機能を維持できます。

`AnthropicChatModel` は、素の `AnthropicClient` に加えて以下の機能を提供します:

- プロバイダーに依存しないリクエストおよびレスポンスの型（`Prompt`、`ChatResponse`、`Generation`、`Usage`）。アプリケーションコードが `com.anthropic.*` に依存しません。
- `ToolCallback` および `ToolCallingManager` ループと統合されたツール呼び出し（自動マルチターン実行を含む）。
- SDKのコールバックベースの `AsyncStreamResponse` ではなく、Reactor `Flux<ChatResponse>` としてのストリーミング。
- 戦略モデリング、TTL制御、および4ブレークポイント制限の強制を備えたプロンプトキャッシング（`AnthropicCacheOptions`）。
- `ChatResponseMetadata` 下に公開される4つの位置バリアントを持つ `Citation`。
- `AnthropicChatOptions` のフィールドとしてのスキル、組み込みWeb検索、サービスティア、推論地域、構造化出力（すべて `spring.ai.anthropic.chat.*` からバインド可能）。
- Spring Bootの自動設定とMicrometerによる観測機能。
- モデルの上位にある `ChatClient` パイプライン（アドバイザー、メッセージテンプレート、RAG、会話履歴、構造化出力コンバーター）。
- プロバイダーの移植性: 同じ `ChatClient` コードがOpenAI、Bedrock、Google GenAIなどに対しても動作します。

一般的なチャットの利用には、`AnthropicChatModel.builder()` に切り替えてください（[プログラムで `AnthropicChatModel` を構築している場合](#programmatic-construction) を参照）:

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
    .options(AnthropicChatOptions.builder()
        .apiKey(apiKey)
        .model("claude-haiku-4-5")
        .maxTokens(1024)
        .build())
    .build();
ChatResponse response = chatModel.call(new Prompt("hello"));
```

`AnthropicChatModel` が公開していないAnthropic API機能（ベータエンドポイント、Files API、カスタムスキルのCRUDなど）がどうしても必要な場合は、SDKクライアントまでレイヤーを下げてください。
その時点ではフレームワークの外側になるため、可観測性、プロバイダー非依存性、`ChatClient` パイプラインは利用できなくなります:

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

独自作成のレコード型には、`com.anthropic.models.messages.*` 配下のSDKに対応するクラスが存在します:

| 削除された型（旧 `AnthropicApi.*`） | SDKの代替（`com.anthropic.models.messages.*`） |
| --- | --- |
| `ChatCompletionRequest` | `MessageCreateParams` |
| `ChatCompletionResponse` | `Message` |
| `AnthropicMessage` | `MessageParam` |
| `ContentBlock` | `ContentBlock`（シールされた直和: `TextBlock`、`ToolUseBlock`、`ThinkingBlock`、`RedactedThinkingBlock`、`ServerToolUseBlock`、`WebSearchToolResultBlock`、`ContainerUploadBlock` など） |
| `Tool` | `Tool` |
| `ToolChoiceAuto` / `ToolChoiceAny` / `ToolChoiceTool` / `ToolChoiceNone` | `ToolChoice`（`ToolChoiceAuto`、`ToolChoiceAny`、`ToolChoiceTool`、`ToolChoiceNone` バリアントを持つシールされた直和） |
| `Source`（画像 / PDFメディア） | `Base64ImageSource`、`UrlImageSource`、`Base64PdfSource`、`UrlPdfSource` |
| `MessageStartEvent`、`ContentBlockStartEvent`、`ContentBlockDeltaEvent`、`MessageDeltaEvent` など | `RawMessageStreamEvent`（シールされた直和） |

::: info
`ToolUseBlock.input()` はJSON文字列ではなく、SDKの `JsonValue` を返します。
`JsonValue` に対して `.toString()` を呼び出すと、JSONのように見えますが実際には異なるJavaのMap構文（`{key=value}`）が生成されます。
実際のJSON文字列を取得するには、`JsonValue.Visitor<T>` を使用してトラバースするか、Jacksonを介してシリアライズしてください。
:::

## SDKの等価機能に伴い削除された型 {#_removed_in_favor_of_sdk_equivalents}

以下の型は、SDKがすでに同じ概念を公開しているため削除されました。
SDKの型を直接使用してください。

| 削除された型 | 代替 |
| --- | --- |
| `org.springframework.ai.anthropic.api.AnthropicCacheType` | `com.anthropic.models.messages.CacheControlEphemeral`。旧Enumはリテラル値 `ephemeral` のみを保持していましたが、これはAPIがサポートする唯一のキャッシュ制御タイプでもあります。 |
| `org.springframework.ai.anthropic.api.StreamHelper` | `com.anthropic.core.http.AsyncStreamResponse<RawMessageStreamEvent>`。`StreamHelper` は、従来の `WebClient` ストリーミングパス向けの内部SSEマージヘルパーでした。SDKは現在ストリームイベントをネイティブに配信し、Spring AIは内部でそれらをReactor `Flux` にブリッジします。`ChatModel.stream(Prompt)` を呼び出すコードに影響はありません。 |
| `org.springframework.ai.anthropic.metadata.AnthropicRateLimit` | `com.anthropic.errors.RateLimitException`（再試行が尽きた後にSDKによってスローされる）、およびSDKのレスポンスオブジェクト上のヘッダー。`ChatResponseMetadata` からレート制限メタデータを読み取っていたコードは、例外処理に置き換えてください。 |

## 動作の変更点 {#_behavior_changes}

### プロンプトレベルのオプションがモデルのデフォルトとマージされなくなった {#prompt-option-merging}

以前のモジュールでは、`ModelOptionsUtils.copyToTarget(…)` および `ModelOptionsUtils.merge(…)` を介してプロンプトレベルの `AnthropicChatOptions` をモデルレベルのデフォルトにマージしていたため、`model`、`stopSequences`、その他の未設定フィールドはモデルのデフォルトから補完されていました:

```java
// 変更前: maxTokens のみ設定。model と stopSequences はデフォルトから継承される。
Prompt prompt = new Prompt(
    "Tell me a joke",
    AnthropicChatOptions.builder().maxTokens(2048).build());
chatModel.call(prompt);
```

新しいモジュールはマージを行いません。
プロンプトレベルのオプションインスタンスはそのまま使用され、プロンプトにオプションがない場合はモデルのデフォルトが使用されます。

```java
// 変更後: プロンプトレベルのオプションは「完全な指定」であるか、null でなければならない。
Prompt prompt = new Prompt(
    "Tell me a joke",
    chatModel.getOptions().mutate().maxTokens(2048).build());
chatModel.call(prompt);
```

これは、[2.0.0-M5へのアップグレード — ChatOptionsの取り扱い](./spring-ai-2-0.md) における広範な変更の前倒し移植（forward port）であり、Anthropic向けに先行して適用されました。
`ChatClient` はモデルに到達する前に独自のマージを実行するため、`ChatClient` を使用している呼び出し元には影響しません。

### デフォルトの `maxTokens` が4096に変更 {#default-max-tokens}

`AnthropicChatOptions` の `maxTokens` のデフォルト値が、`500` から `4096` に変更されました。
以前のデフォルト値では頻繁に応答が途切れていましたが、新しい値は他のSpring AIチャットモジュールと一致しています。

コストを抑えるために `500` に依存していた場合は、明示的に設定してください:

```properties
spring.ai.anthropic.chat.max-tokens=500
```

### 再試行には `RetryTemplate` ではなくSDKの `maxRetries` を使用 {#retry-behavior}

以前のモジュールはコンストラクターでSpring Retryの `RetryTemplate` を受け取っていました。
現在、再試行はSDKによって処理され、`maxRetries`（デフォルトは `2`）によって設定されます:

```properties
spring.ai.anthropic.max-retries=5
```

Anthropicモジュール専用に接続されていた `RetryTemplate` Beanは削除できます。
より詳細な制御を行うには、カスタムの `AnthropicSetup` を介してSDKクライアントを設定してください。

### ストリーミング思考イベント {#_streaming_thinking_events}

生の `Flux<ChatResponse>` ストリームを購読している場合（`ChatClient` や `MessageAggregator` に集約を任せるのではなく）、2つの変更が影響します。

ストリーミングされるチャンクには、所属するコンテンツブロックのインデックス（`StreamingParts.partIndex`）が付与された単一の `MessagePart` が含まれ、デルタの場合は `StreamingParts.isPartial` が設定されるようになりました。
SDKは思考テキストとそのシグネチャを個別のイベントとして配信し、モジュールもその形式で転送します: 思考テキストを含む部分的な `ReasoningPart`、次にシグネチャペイロードのみを含む部分的な `ReasoningPart`、そして部分的な `TextPart` としてのテキストデルタの順です。
`MessageAggregator` および `ChatClient` の組み込み集約機能は、各ブロックのパートをマージし、ブロック順にメッセージを再構築します。

ストリーミングチャンクの全パターン:

| ブロック | チャンクメッセージの内容 |
| --- | --- |
| 思考テキストのデルタ | ブロックインデックスでの部分的な `ReasoningPart(text)`。`getText()` は空 |
| 思考シグネチャのデルタ | 空のテキストと `OpaquePayload("anthropic", "signature", …)` を持つ部分的な `ReasoningPart` |
| マスクされた思考（Redacted thinking）ブロック | テキストなしで `OpaquePayload("anthropic", "redacted_thinking", …)` を持つ完全な `ReasoningPart` |
| サーバーツールの使用または結果、コンテナのアップロード | ブロックのJSONを保持する完全な `UnknownPart`（ブロック停止時に発行） |
| テキストデルタ | ブロックインデックスでの部分的な `TextPart`。`getText()` はデルタを返す |
| 最終チャンク（`message_delta`） | ブロックインデックスでの完全な `ToolCallPart`、終了理由（finish reason）、および使用量。`getText()` は空 |
| 同期思考ブロック（非ストリーミング） | ブロック順に `ReasoningPart`、`TextPart`、`ToolCallPart` を保持する1つの `Generation` |

1つのリリース期間中、思考、シグネチャ、マスクされたチャンクは、以前のメタデータキー `properties.thinking = true`、`properties.thinkingText`、`properties.signature`、`properties.data` も保持します。
これらは非推奨であり、将来削除される予定です。代わりにパート（part）を読み取ってください。
非ストリーミングレスポンスは、思考ブロックごとに1つの `Generation` を発行しなくなり、`signature` および `data` メタデータキーも発行しなくなりました。

### プロンプトキャッシングの変更点 {#_prompt_caching_changes}

`AnthropicCacheOptions` を設定していた場合に知っておくべき3つの挙動:

- **4ブレークポイントの制限はAPIではなくSpring AI側で強制されます。** Anthropicは1リクエストあたり最大4つのキャッシュブレークポイントを許可しています。
  以前のモジュールはマーカーをそのまま通過させ、上限超過時はAPIに拒否させていました。
  `CacheBreakpointTracker` がカウントを保持し、4つを超える追加は警告（`WARN`）を1度ログ出力して暗黙的にスキップするようになりました。
  この上限に達する最も可能性の高いケースは、`SYSTEM_AND_TOOLS` と複数ブロックのシステムキャッシュおよび引用ドキュメントの組み合わせです。
  以前はAPIエラーで失敗していたリクエストが、キャッシュを減らして成功する可能性があるため、アップグレード後にキャッシュヒット率を確認してください。
- **`AnthropicCacheStrategy.NONE` は「無効」ではなく「未設定」を意味します。** プロンプトレベルで `NONE` を設定すると、モデルのデフォルトにフォールバックします。
  モデルのデフォルトでキャッシングが有効になっている場合にオフにするには、デフォルトとして `AnthropicCacheOptions.disabled()` を指定した2つ目の `AnthropicChatModel` を構築してください。
- **ツールキャッシュのTTLは `MessageType.SYSTEM` から取得されます。** `resolveToolCacheControl` は戦略に関係なく `messageTypeTtl(MessageType.SYSTEM)` を検索します。
  `messageTypeTtl(MessageType.USER, ONE_HOUR)` を設定しても、ツールのキャッシングには影響しません。

### 引用ドキュメントの整合性がクライアント側で検証される {#_citation_document_consistency_is_validated_client_side}

Anthropic APIでは、単一リクエスト内で引用設定を持つすべての `DocumentBlockParam` が同じ `citations.enabled` 値を共有する必要があります。
`AnthropicChatOptions.validateCitationConsistency()` がこれを強制し、リクエストが送信される前に `IllegalArgumentException` をスローするようになりました。
以前のモジュールではAPIがHTTP 400を返していました。
有効と無効の引用ドキュメントを混在させていたテストや呼び出し箇所は、ネットワーク呼び出し時ではなくビルド時に失敗するようになります。

## 新しいOkHttp推移的依存関係 {#_new_okhttp_transitive_dependency}

`com.anthropic:anthropic-java` は `com.squareup.okhttp3:okhttp` を取り込みます。
ほとんどのアプリケーションでは問題になりませんが、厳格な依存関係収束（dependency-convergence）ルールがある場合や、既存のOkHttpのバージョン固定がある場合は、`<dependencyManagement>` エントリが必要になる場合があります。

## 新機能 {#_new_capabilities}

この移行により、いくつかのAnthropic機能も有効になります。
完全なリファレンスについては、[Anthropic Chat](../integrations/models/anthropic/chat.md) を参照してください。

- ネイティブスキル（`AnthropicSkill`、`AnthropicSkillContainer`）。
- 組み込みWeb検索ツール（`AnthropicWebSearchTool`）。
- サービスティアの選択（`AnthropicServiceTier`）。
- データレジデンシーのための推論地域（`us`、`eu`）。
- `JsonOutputFormat` および `Effort` によるネイティブ構造化出力（`claude-sonnet-4-6` 以降が必要）。
- 拡張思考の表示モード（要約 / 省略）。
- 4つの位置バリアント（`CHAR_LOCATION`、`PAGE_LOCATION`、`CONTENT_BLOCK_LOCATION`、`WEB_SEARCH_RESULT_LOCATION`）を持つ `Citation` 型。
- `AbstractAnthropicOptions` のクライアントレベルの `customHeaders` とは区別される、`AnthropicChatOptions#httpHeaders` でのリクエストごとのHTTPヘッダー。
  `customHeaders` はクライアントで一度設定されすべてのリクエストに適用されますが、`httpHeaders` は `Prompt` ごとに設定されリクエスト構築時にマージされます。
  リクエストのトレーシング、ベータAPIの切り替え、ルーティングに便利です。

## 暗黙的に失敗する事項 {#_things_that_fail_silently}

コンパイルエラーは簡単に対処できます。
以下の事項は例外をスローせず、代わりに異なる出力を生成します。

- **部分的なプロンプトレベルのオプション。** `new Prompt(text, AnthropicChatOptions.builder().maxTokens(2048).build())` は、モデルのデフォルトから `model` や `stopSequences` などを継承しなくなりました（[プロンプトレベルのオプションがモデルのデフォルトとマージされなくなった](#prompt-option-merging) を参照）。
  コンパイルエラーや例外は発生せず、リクエストは異なる値で実行されます。
  アップグレード後に出力が変化し、`ChatModel` を直接呼び出している場合は、まずここを確認してください。
- アップグレード後にコストが増加した場合は、応答を制限するために以前の `500` トークンの `maxTokens` デフォルト値に依存していなかったか確認してください。
- **4つを超えたキャッシュブレークポイントの破棄。** 複数ブロックのシステムキャッシングをツールや引用ドキュメントと重ねると、Anthropicの4ブレークポイントの上限を超える可能性があります。
  `CacheBreakpointTracker` は超過分をスキップし、一度だけ `WARN` をログ出力します。
  エラーは発生しませんが、キャッシュヒット率が低下します。
- 古い `org.springframework.ai.anthropic.api.AnthropicCache*` のインポートは、アップグレード後のコンパイルエラーの主な原因です。
  プロジェクト全体での検索と置換で解決できます。