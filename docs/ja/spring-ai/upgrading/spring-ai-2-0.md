# 2.0 へのアップグレード

## 2.0.3 へのアップグレード {#upgrading-to-2-0-3}

### キャッシュを使用したプロンプトトークン使用量 {#_prompt_token_usage_with_caching}

Anthropic および Bedrock Converse は、同期レスポンスとストリーミングレスポンスの両方において、`Usage.getPromptTokens()` および `gen_ai.usage.input_tokens` 観測属性（observation attribute）にキャッシュ読み取りトークンとキャッシュ書き込みトークンを含めるようになりました。
以前は、これらの値にはキャッシュされていない入力トークンのみがカウントされていました。
Anthropic の `Usage.getTotalTokens()` にもキャッシュされた入力トークンが含まれます。Bedrock のプロバイダーから報告される合計にはすでにこれらが含まれています。
独立したキャッシュ読み取りおよびキャッシュ書き込みの使用量フィールドは引き続き利用可能です。
以前の動作を補正するために、アプリケーション側でプロンプトトークン数にキャッシュトークンを手動で加算していた場合は、二重カウントを避けるためにその調整を削除してください。

### TikaDocumentReader のテキスト抽出制限 {#_tikadocumentreader_text_extraction_limit}

`TikaDocumentReader` は、ドキュメントから最大 `TikaDocumentReader.DEFAULT_MAX_CHARACTERS`（10,000,000）文字を抽出するようになりました。
以前はドキュメント全体がメモリに抽出されていたため、読み取りによって使用されるメモリはドキュメントのサイズによってのみ制限されていました。

#### 影響 {#_impact}

テキストが 10,000,000 文字を超えるドキュメントを読み取ると、`Document` を返す代わりに `IllegalStateException` がスローされるようになりました。
これはテキスト約数千ページ分に相当するため、一般的なドキュメントには影響しません。

`ContentHandler` を受け取るコンストラクターは、ハンドラーが独自の書き込み制限を制御し続けるため影響を受けません。

#### 移行 {#_migration}

より大きなドキュメントを読み取るには明示的な制限値を渡すか、以前の動作に戻すには `-1` を渡してください。
抽出されたテキストはメモリ内に保持されるため、制限を無効にすることは信頼できるソースからのドキュメントに対してのみ安全です。

```java
// 変更前
new TikaDocumentReader(resource, ExtractedTextFormatter.defaults());

// 変更後、最大 50,000,000 文字のドキュメントを読み取る場合
new TikaDocumentReader(resource, 50_000_000, ExtractedTextFormatter.defaults());

// 変更後、制限なしの場合
new TikaDocumentReader(resource, -1, ExtractedTextFormatter.defaults());
```

### Typesense ベクターストアのフィルター値のエスケープ強化 {#_typesense_vector_store_filter_value_escaping_hardened}

`TypesenseFilterExpressionConverter` はフィルター値を JSON としてシリアライズしなくなりました。
`filter_by` の文法は JSON ではありません。バッククォートのみが文字列リテラルを区切り、二重引用符（ダブルクォート）は区切り文字としてではなく値の一部としてマッチされます。
値はバッククォートリテラルとして出力されるようになり、バッククォートを含む値は拒否され、`java.util.Date` の値はエポックミリ秒として出力されます。

#### 影響 {#_impact_2}

- 文字列値のフィルターに対して生成される `filter_by` 文字列のフォーマットが変更され、値が二重引用符ではなくバッククォートで区切られるようになりました。

```
# 変更前
metadata.country: "BG"

# 変更後
metadata.country: `BG`
```

Typesense は、バッククォート、二重引用符、丸括弧、角括弧、カンマ、`&&`、または `||` を含まない値に対しては両方の形式を同一に評価するため、ほとんどのアプリケーションでは通信フォーマット以外の動作の変更はありません。
これらの文字のいずれかを含む値は、この変更前は誤ってマッチされていました。
* リテラルのバッククォート文字を含むフィルター値は、変換時に `IllegalArgumentException` で拒否されるようになりました。
Typesense の `filter_by` パーサーには埋め込まれたバッククォートのエスケープメカニズムがないため、そのような値を安全に表現することはできず、この変更前からも信頼性がありませんでした。
* `Number`、`Boolean`、`Date` のいずれでもない値は、`String#valueOf` で変換され、バッククォートリテラルとして出力されます。
以前は、そのような値は JSON シリアライズされ、二重引用符で囲まれていました。
例えば、enum のフィルター値は、`metadata.day: "MONDAY"` の代わりに ``metadata.day: `MONDAY` `` を生成するようになりました。
* `java.util.Date` のフィルター値はエポックミリ秒として出力されるようになり、Typesense クライアントがそれらを保存する際のリプレゼンテーションと一致するようになりました。

```
# 変更前
metadata.activationDate: "1970-01-01T00:00:02.000Z"

# 変更後
metadata.activationDate: 2000
```

保存されている値は数値であるのに対し、フィルターは引用符で囲まれた文字列と比較されていたため、この変更前は日付フィルターがいかなるドキュメントにもマッチしませんでした。

#### 移行 {#_migration_2}

アプリケーションが以下に該当しない限り、コードの変更は必要ありません。

- テストなどで、`TypesenseFilterExpressionConverter#convertExpression()` によって生成される厳密な文字列をアサートしている場合。
  期待値をバッククォート区切りのフォーマットに更新してください。
- Typesense を利用したベクターストアに対して、バッククォート文字を含むメタデータ値を `SearchRequest.filterExpression()` に渡している場合。
  そのような値は受け入れられなくなったため、バッククォートを削除または置換してください。
- 以前の壊れていた日付フィルタリングを回避するために、例えば `Date` の代わりに数値をエポックミリ秒として渡すなどの回避策をとっていた場合。
  そのようなフィルターは引き続き動作し、今後は `Date` 値を直接渡すこともできます。

## 2.0.2 へのアップグレード {#upgrading-to-2-0-2}

### Text-to-Speech および Transcription モデルのオブザベーション（Observations） {#_observations_for_text_to_speech_and_transcription_models}

OpenAI の text-to-speech および transcription モデル、ElevenLabs の text-to-speech モデル、Stability AI の画像モデルは、`ObservationRegistry` が利用可能な場合にオブザベーションをレポートするようになりました（`gen_ai.operation.name` が `text_to_speech`、`transcription`、または `image` に設定された `gen_ai.client.operation`）。
レジストリを持つアプリケーションでは、それらの呼び出しに対して新しいメトリクスシリーズとスパンが表示されます。
コンテンツロギングハンドラーはデフォルトでオフになっています。[Observability](../observability/index.md) を参照してください。

### Neo4j チャットメモリリポジトリ {#_neo4j_chat_memory_repository}

#### 古いインデックスが正しいプロパティインデックスに置き換えられました {#_stale_indexes_replaced_with_correct_property_indexes}

`Neo4jChatMemoryRepositoryConfig` によって作成されたインデックスは誤ったノードプロパティを参照していたため常に空であり、会話のルックアップのたびに完全なラベルスキャンにフォールバックしていました。

##### 影響 {#_impact_3}

既存のデプロイメントには、どのノードも持たないプロパティをインデックス付けした 2 つの古いインデックスが存在します。

- `Session.conversationId` 上の `session_conversation_id_index`（リポジトリは `Session.id` をクエリします）
- `Message.index` 上の `message_index_index`（リポジトリは `Message.idx` で並べ替えます）

起動時に、正しいプロパティを持つ 2 つの新しいインデックスが作成されます。

- `Session.id` 上の `session_id_index`
- `Message.idx` 上の `message_idx_index`

##### 移行 {#_migration_3}

古いインデックスは害はありませんが、容量を浪費します。
アップグレード後に手動で削除してください。

```cypher
DROP INDEX session_conversation_id_index IF EXISTS;
DROP INDEX message_index_index IF EXISTS;
```

### `SemanticCacheAdvisor` に対するスコープリゾルバーの必須化 {#_mandatory_scope_resolver_for_semanticcacheadvisor}

`SemanticCacheAdvisor` は、テナントやユーザー識別子など、各リクエストのスコープを返す `SemanticCacheScopeResolver` を必須とするようになりました。
キャッシュされたレスポンスは同一のスコープに解決されるリクエスト間でのみ共有されるため、あるユーザー向けに生成されたレスポンスが、同様の質問をした別のユーザーに返されることはなくなりました。
[Cache Scope](../rag/semantic-cache.md#semantic-cache-scope) を参照してください。

#### 影響 {#_impact_4}

- `SemanticCacheAdvisor` のコンストラクターは第 2 引数として `SemanticCacheScopeResolver` を受け取るようになり、`scopeResolver` が設定されていない場合、`SemanticCacheAdvisor.Builder.build()` は失敗します。
- リゾルバーが `null` または空白の文字列を返した場合、リクエストはキャッシュをバイパスします（キャッシュの読み取りも書き込みも行われません）。
- 自動設定（auto-configuration）は、アプリケーションが `SemanticCacheScopeResolver` Bean を定義している場合にのみ `SemanticCacheAdvisor` Bean を登録します。
- スコープがシステムの分離境界としてシステムプロンプトに取って代わります。リゾルバーがスコープにシステムプロンプトを含めない限り、異なるシステムプロンプトを持つリクエストであっても、スコープ内であればキャッシュされたレスポンスが共有されます。
- カスタムの `SemanticCache` 実装は、コンテキストハッシュメソッドを実装する必要があります。[`SemanticCache` インターフェースの変更](#semantic-cache-interface-changes) を参照してください。
- `SemanticCacheAdvisor` は、`SemanticCacheAdvisor.Builder.ttl(Duration)`、または自動設定されたアドバイザーの `spring.ai.vectorstore.redis.semantic-cache.ttl` プロパティを介して、キャッシュされたレスポンスのオプションの TTL（有効期間）を受け入れます。
  これが指定されない場合、従来と同様にキャッシュされたレスポンスの期限は切れません。
- 各キャッシュエントリとともに保存されるコンテキストハッシュがスコープのハッシュになったため、以前のバージョンによってキャッシュされたエントリは返されなくなります。`SemanticCache.clear()` で削除するか、TTL 付きで保存されていた場合は期限切れになるのをお待ちください。

#### 移行 {#_migration_4}

信頼できるソース（例えば、認証されたプリンシパルからアプリケーションによって設定されたアドバイザーパラメーターなど）からスコープを導出するスコープリゾルバーを提供してください。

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

自動設定に依存する場合は、リゾルバーを Bean として宣言します。

```java
@Bean
SemanticCacheScopeResolver semanticCacheScopeResolver() {
    return request -> (String) request.context().get("tenantId");
}
```

すべてのユーザーで共有されシステムプロンプトによって分離される以前の動作を維持するには、`request -> "shared|" + request.prompt().getSystemMessage().getText()` のように、定数スコープにシステムプロンプトを含めます。

### `SemanticCache` インターフェースの変更 {#semantic-cache-interface-changes}

`SemanticCacheAdvisor` は、スコープのハッシュをコンテキストハッシュとして `SemanticCache` に渡すことで、キャッシュされたレスポンスを分離します。
`SemanticCache` のコンテキストハッシュメソッドは以前はコンテキストハッシュを無視するデフォルトメソッドであったため、それらをオーバーライドしなかったカスタム実装では、すべてのスコープ間でキャッシュされたレスポンスが共有されていました。

#### 影響 {#_impact_5}

- `set(String query, ChatResponse response, @Nullable String contextHash)` および `get(String query, @Nullable String contextHash)` は抽象メソッドになりました。
- 新しい抽象メソッド `set(String query, ChatResponse response, @Nullable String contextHash, Duration ttl)` は、指定された有効期間（TTL）の後に期限切れとなるキャッシュされたレスポンスを保存します。
  これは TTL が構成されている場合に `SemanticCacheAdvisor` によって使用されます。
- カスタムの `SemanticCache` 実装は、これらのメソッドを実装するまでコンパイルできなくなります。
  `DefaultSemanticCache` はこれらを実装しています。その TTL バリアントは、基盤となるベクターストアが `RedisVectorStore` であることを要求し、それ以外の場合は `UnsupportedOperationException` をスローします。

#### 移行 {#_migration_5}

カスタム `SemanticCache` 実装で 3 つのメソッドを実装してください。
コンテキストハッシュを各エントリとともに保存し、同じコンテキストハッシュで保存されたエントリのみを返します。

```java
@Override
public void set(String query, ChatResponse response, @Nullable String contextHash) {
    // コンテキストハッシュとともにエントリを保存します
}

@Override
public void set(String query, ChatResponse response, @Nullable String contextHash, Duration ttl) {
    // TTL 後に期限切れとなるよう、コンテキストハッシュとともにエントリを保存します
}

@Override
public Optional<ChatResponse> get(String query, @Nullable String contextHash) {
    // 同じコンテキストハッシュで保存されたエントリのみをマッチさせます
}
```

コンテキストハッシュを無視して `set(String, ChatResponse)` や `get(String)` に委譲しないでください。スコープ間でキャッシュされたレスポンスが共有されてしまいます。

## 2.0.1 へのアップグレード {#upgrading-to-2-0-1}

### Redis チャットメモリリポジトリ自動設定モジュールの名前変更 {#_redis_chat_memory_repository_auto_configuration_module_renaming}

Redis チャットメモリ自動設定モジュールは `spring-ai-autoconfigure-model-chat-memory-repository-redis` に名前が変更されました。

#### 影響 {#_impact_6}

Redis チャットメモリ自動設定モジュールのアーティファクト ID と構成プロパティが変更されました。

- **アーティファクト:** `spring-ai-autoconfigure-model-chat-memory-redis` → `spring-ai-autoconfigure-model-chat-memory-repository-redis`
- **構成プロパティ:** `spring.ai.chat.memory.redis.**` → `spring.ai.chat.memory.repository.redis.**`

#### 移行 {#_migration_6}

- Maven/Gradle の依存関係を更新して、新しいアーティファクト ID を使用するようにしてください。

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

- 構成プロパティを更新して、新しいプレフィックスを使用するようにしてください。

```properties
# 変更前
spring.ai.chat.memory.redis.*=xxx

# 変更後
spring.ai.chat.memory.repository.redis.*=xxx
```

#### スムーズな移行 {#_smooth_transition}

新しいモジュールは、非推奨となったモジュールからのスムーズな移行を提供します。

- 非推奨の `spring-ai-autoconfigure-model-chat-memory-redis` モジュールは引き続き存在し、推移的依存関係を介して新しいモジュールに依存しているため、既存の依存関係は変更なしで機能し続けます。
- 非推奨の `RedisChatMemoryProperties`（`spring.ai.chat.memory.redis`）は、すべてのプロパティを現在の `RedisChatMemoryRepositoryProperties`（`spring.ai.chat.memory.repository.redis`）に委譲します。これは本ページの下部にある `.options` の非推奨化で使用されている委譲メカニズムと同じであるため、既存のプロパティ設定は引き続き機能します。

::: info
非推奨となったモジュールと従来の構成プレフィックスは、将来のリリースで削除される予定です。
:::

### Mistral AI モデレーションカテゴリの再構築 {#_mistral_ai_moderation_categories_restructured}

Mistral AI のモデレーションモデルは、`mistral-moderation-2411`（2026 年 6 月 30 日にリタイア）から `mistral-moderation-2603` に移行しました。
この移行の一環として、単一の `dangerousAndCriminalContent` カテゴリが `dangerous` と `criminal` の 2 つの異なるカテゴリに分割されました。
また、新しい `jailbreaking` カテゴリも追加されました。

#### 影響 {#_impact_7}

`Categories` および `CategoryScores` の以下のメソッドは非推奨となり、将来のリリースで削除される予定です。

- `Categories.isDangerousAndCriminalContent()`
- `Categories.Builder.dangerousAndCriminalContent(boolean)`
- `CategoryScores.getDangerousAndCriminalContent()`
- `CategoryScores.Builder.dangerousAndCriminalContent(double)`

#### 移行 {#_migration_7}

非推奨となった `dangerousAndCriminalContent` メソッドの使用箇所を、新しい `criminal` および `dangerous` に対応するメソッドに置き換えてください。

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

これまでに相当するものがなかった、新しい `jailbreaking` カテゴリを確認することもできます。

```java
boolean jailbreakAttempt = categories.isJailbreaking();
double jailbreakScore = categoryScores.getJailbreaking();
```

### Mistral AI チャットモデル列挙型の更新 {#_mistral_ai_chat_model_enumeration_updated}

`MistralAiApi.ChatModel` は、Mistral AI の[現在のモデルラインナップ](https://docs.mistral.ai/models/overview#legacy-models)に追従するように更新されました。
いくつかの定数は、Mistral AI がリタイアさせたモデルを指していました。

#### 影響 {#_impact_8}

- `ChatModel.MAGISTRAL_MEDIUM`、`ChatModel.MAGISTRAL_SMALL`、`ChatModel.DEVSTRAL`、および `ChatModel.OPEN_MISTRAL_NEMO` は削除されました。
  それらが指していたモデル（`magistral-medium-latest`、`magistral-small-latest`、`devstral-latest`、`open-mistral-nemo`）はすべてリタイア日を過ぎているため、これらの定数を参照するコードはコンパイルできなくなります。
- `ChatModel.MISTRAL_SMALL` は現在 `mistral-small-2603` をターゲットにしています（以前は `mistral-small-latest`）。
- `ChatModel.MISTRAL_MEDIUM` は現在 `mistral-medium-3-5` をターゲットにしています（以前は `mistral-medium-latest`）。
- `ChatModel.MISTRAL_LARGE` も `mistral-medium-3-5` をターゲットにするようになりました。
  Mistral Large はリタイアしており、Mistral AI は後継として Mistral Medium 3.5 を推奨しています。`MISTRAL_LARGE` は下位互換性のためのエイリアスとしてのみ保持されています。

#### 移行 {#_migration_8}

削除された定数への参照を、サポートされているモデルに置き換えてください。

```java
// 変更前
String model = MistralAiApi.ChatModel.MAGISTRAL_MEDIUM.getValue();

// 変更後
String model = MistralAiApi.ChatModel.MISTRAL_MEDIUM.getValue();
```

Magistral の推論（「思考」）出力に依存していた場合は、代わりに `MistralAiApi.ChatCompletionRequest.ReasoningEffort` を `MISTRAL_SMALL` または `MISTRAL_MEDIUM` と組み合わせて使用してください。

### MCP ツール例外処理 {#_mcp_tool_exception_handling}

#### 変更: `@McpTool` の例外処理が `@Tool` と共通化 {#_changed_mcptool_exception_handling_now_mirrors_tool}

`@McpTool` でアノテーションされたサーバーメソッドの例外処理のコントラクトが `@Tool` と統一されました。
以前は、`@McpTool` メソッドによってスローされたすべての例外（宣言されたチェック例外、`Error` のサブタイプ、プロトコルレベルの `McpError` を含む）はキャッチされ、サイレントにエラー `CallToolResult` に変換されてモデルに渡されていました。
2.0.1 からは、例外のディスパッチは `@Tool` で使用されているのと同じ型ベースのルールに従います。

| 例外タイプ | 動作 |
| --- | --- |
| `RuntimeException`（`McpError` 以外） | エラーの `CallToolResult` に変換され、モデルに渡される |
| 宣言されたチェック例外 | `UndeclaredThrowableException` としてバブルアップ（モデルには到達しない致命的エラー） |
| `Error` サブタイプ | 変更されずにそのままバブルアップ（致命的エラー） |
| `McpError` | 変更されずにそのままバブルアップ（URL エリシテーションなどのプロトコルレベルのシグナル、致命的エラー） |

##### 影響 {#_impact_9}

例外がエラーメッセージとしてモデルに伝達されることを期待して、問題を示すために意図的にチェック例外または `Error` をスローしていた `@McpTool` メソッドは、代わりに例外を伝播させるようになります。

##### 移行 {#_migration_9}

`@McpTool` メソッドがチェック例外または `Error` をスローし、モデルにエラーメッセージを認識させたい場合は、メソッド本体でスローする前にそれを `RuntimeException`（またはそのサブクラス）に変換してください。

```java
// 変更前 — チェック例外はサイレントにエラー結果に変換されていた
@McpTool(description = "Look up an order")
public String lookupOrder(String orderId) throws NotFoundException {
    throw new NotFoundException("Order not found: " + orderId);
}

// 変更後 — モデルにエラーを伝えるために RuntimeException でラップするか、
//         チェック例外の宣言を削除してそのまま伝播させる
@McpTool(description = "Look up an order")
public String lookupOrder(String orderId) {
    throw new RuntimeException("Order not found: " + orderId); // エラー結果としてモデルに届く
}
```

チェック例外を致命的なエラーとして扱いたい場合は、変更は必要ありません。デフォルトですでに `UndeclaredThrowableException` としてバブルアップします。

#### 非推奨: `toolCallExceptionClass` コンストラクターパラメーター {#_deprecated_toolcallexceptionclass_constructor_parameter}

以下のクラスの `toolCallExceptionClass` パラメーターは非推奨となり、2.1.0 で削除される予定です。
例外ディスパッチがクラスベースではなく型ベースになったため、実行時には無視されます。

- `SyncMcpToolMethodCallback(ReturnMode, Method, Object, Class<? extends Throwable>)`
- `AsyncMcpToolMethodCallback(ReturnMode, Method, Object, Class<? extends Throwable>)`
- `SyncStatelessMcpToolMethodCallback(ReturnMode, Method, Object, Class<? extends Throwable>)`
- `AsyncStatelessMcpToolMethodCallback(ReturnMode, Method, Object, Class<? extends Throwable>)`
- `AbstractMcpToolProvider.doGetToolCallException()`

##### 移行 {#_migration_10}

3 つの引数を取るコンストラクターを使用してください。
`toolCallExceptionClass` 引数は受け入れられますが、もはや効果はありません。

```java
// 変更前
new SyncMcpToolMethodCallback(ReturnMode.TEXT, method, provider, Exception.class);

// 変更後
new SyncMcpToolMethodCallback(ReturnMode.TEXT, method, provider);
```

### ツール呼び出し（Tool Calling） {#_tool_calling}

#### 新機能: ツール呼び出しの制限 {#_new_tool_call_limits}

`DefaultToolCallingManager` は、以前はまったく制限がなかった 1 ターンあたりのツール呼び出し数に上限を設けるようになりました。ツールごとに `DefaultToolCallingManager.DEFAULT_MAX_CALLS_PER_TOOL`（40）、全体で `DEFAULT_MAX_TOTAL_TOOL_CALLS`（150）です。

これらのデフォルト値は寛大であるため、ほとんどのアプリケーションは気付かないでしょう。
正当なワークロードがこれらを超える場合は、`ToolCallingManager.builder().maxCallsPerTool(…)` / `.unlimitedCallsPerTool()`（または `spring.ai.tools.limits.*` プロパティ）を介して制限を引き上げるか無効化してください。
[Tool Call Limits](../tools/reference.md#tool-call-limits) を参照してください。

#### 変更: `ToolCallingAdvisor` の使用量がループ全体で累積されるように変更 {#_changed_toolcallingadvisor_usage_now_accumulated_across_the_loop}

`ToolCallingAdvisor` は、最後の呼び出しの `Usage` のみを最終的な `ChatClientResponse` に公開するのではなく、ツール呼び出しループ内のすべての内部モデル呼び出しにわたってトークン使用量を合算するようになりました。
ツール呼び出しのやり取りの後に厳密な `Usage`/トークン数をアサートするコードまたはテストでは、より高く、累積された値が確認されるようになります。
API の変更は必要ありません。

### OpenAI {#_openai}

#### 変更: ツール呼び出しの strict モードのデフォルトが `false` に変更 {#_changed_tool_calling_strict_mode_now_defaults_to_false}

`OpenAiChatModel` は、ツールスキーマのデフォルトを `strict(true)` にしなくなりました。
`JsonSchemaGenerator` は、OpenAI の strict モードが要求する nullable 型パターンを使用する代わりに、オプションのパラメーターを `required` から除外するため、オプションのパラメーターを持つツールは古いデフォルトの下では 400 エラーで OpenAI に拒否されていました。

##### 影響 {#_impact_10}

暗黙的な `strict(true)` のデフォルトに依存していたツールは、明示的にリクエストされない限り、non-strict として送信されるようになりました。
これは OpenAI 自身のスキーマ準拠チェックにのみ影響し、ツールの実行と結果は変更されません。

##### 移行 {#_migration_11}

`OpenAiChatOptions#strict(true)` を介して再度オプトインしてください。
有効にすると、スキーマが OpenAI の strict モードのコントラクトを満たし続けるように、オプションのパラメーターが自動的に nullable 型に拡張され、`required` にバックフィルされます。

```java
OpenAiChatOptions options = OpenAiChatOptions.builder()
    .strict(true)
    .build();
```

#### 変更: `OpenAiAudioSpeechModel` のストリーミングが実際の音声チャンクを出力するように変更 {#_changed_openaiaudiospeechmodel_streaming_now_emits_real_audio_chunks}

以前の `OpenAiAudioSpeechModel.stream(TextToSpeechPrompt)` は、レスポンス全体をバッファリングし、単一の `Flux` 要素として出力していました。
現在は OpenAI に `stream_format=audio` をリクエストし、チャンクが届き次第出力します。

##### 影響 {#_impact_11}

完全な音声が含まれていると想定して、（例えば `blockFirst()` を介して）`Flux` の最初の要素のみを消費していたコードは、最初のチャンクのみを受け取るようになります。

##### 移行 {#_migration_12}

最初の要素を取得するのではなく、出力されたすべてのチャンクを連結してください。
完全な例については、[Bridging a Streaming Response](../models/audio/speech.md#streaming-consume-inputstream) を参照してください。

### TranscriptionModel が StreamingTranscriptionModel を継承 {#_transcriptionmodel_now_extends_streamingtranscriptionmodel}

`TranscriptionModel` は `StreamingTranscriptionModel` を継承するようになり、ストリーミング文字起こしがすべての文字起こしモデルのファーストクラスの機能になりました。

`StreamingTranscriptionModel` は `Flux.error(new UnsupportedOperationException(…))` を返すデフォルトの `stream(AudioTranscriptionPrompt)` 実装を提供しているため、`TranscriptionModel` の既存のカスタム実装は変更なしで引き続きコンパイルできます。

#### 影響 {#_impact_12}

それをオーバーライドしていないカスタム実装で `stream()` を呼び出すと、`UnsupportedOperationException` を出力する `Flux` が返されます。

#### 移行 {#_migration_13}

カスタム `TranscriptionModel` がストリーミング文字起こしをサポートする必要がある場合は、`stream(AudioTranscriptionPrompt)` メソッドをオーバーライドしてください。
ネイティブのストリーミング実装を提供するか、同期の `call()` の結果を単一要素の `Flux` にラップすることができます。

```java
public class CustomTranscriptionModel implements TranscriptionModel {

    @Override
    public AudioTranscriptionResponse call(AudioTranscriptionPrompt prompt) {
        // ...
    }

    @Override
    public Flux<AudioTranscriptionResponse> stream(AudioTranscriptionPrompt prompt) {
        // 同期の call の結果を単一要素の Flux としてラップする
        return Flux.just(call(prompt));
    }
}
```

ストリーミングが不要な場合は、何もアクションを起こす必要はありません。デフォルトの実装が自動的に継承されます。

### Media ビルダー: 型付きの `data()` オーバーロードが `data(Object)` を置き換え {#_media_builder_typed_data_overloads_replace_dataobject}

`Media.Builder.data(Object)` は、型付きのオーバーロード（`data(byte[])`、`data(String)`、`data(URI)`、`data(URL)`、および `data(Resource)`）に置き換えられました。

#### 影響 {#_impact_13}

静的型が `Object` である引数を使用して `.data(…)` を呼び出すコードは、一致するオーバーロードが存在しないためコンパイルできなくなります。

#### 移行 {#_migration_14}

`.data(…)` を呼び出す前に、具体的な型に絞り込んでください。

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

### ツール解決フォールバックのデフォルト無効化 {#_tool_resolution_fallback_disabled_by_default}

Bean として登録されているもののリクエストにアタッチされていないツールを解決して実行するフォールバック機能が、デフォルトで無効になりました。
以前は、モデルがリクエストにアタッチされていないツールのツール呼び出しを返した場合、`DefaultToolCallingManager` はアプリケーション全体の `ToolCallbackResolver`（アプリケーションコンテキスト内のすべての `ToolCallback` Bean を利用）にフォールバックし、解決されたツールを実行していました。
2.0.1 からは、リクエストにアタッチされたツール（`.tools(…)`、`.defaultTools(…)`、または `ToolCallingChatOptions.toolCallbacks(…)` 経由）のみが、そのリクエストに対して実行可能なツールとなります。

以前の動作に戻すには、解決フォールバックを再度有効にします。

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

詳細については、[Tool Resolution](../tools/reference.md#tool-resolution) を参照してください。

## 2.0.0 へのアップグレード {#upgrading-to-2-0-0}

このセクションでは、Spring AI 1.1.x から 2.0.0 へアップグレードする際のすべての破壊的変更（breaking changes）と移行手順について説明します。

### アドバイザー {#_advisors}

#### `spring-ai-advisors-vector-store` から `spring-ai-vector-store-advisor` への名前変更 {#_spring_ai_advisors_vector_store_renamed_to_spring_ai_vector_store_advisor}

他の Spring AI モジュールの命名規則とより適切に統一するため、`spring-ai-advisors-vector-store` モジュールは `spring-ai-vector-store-advisor` に名称変更されました。

#### 新機能: `ToolSearchToolCallingAdvisor` の自動設定とスターター {#_new_toolsearchtoolcallingadvisor_auto_configuration_and_starter}

Spring Boot の自動設定 (`spring-ai-autoconfigure-tool-search-advisor`) および対応するスターター (`spring-ai-starter-tool-search-advisor`) が利用可能になりました。
有効にすると、自動設定された `ChatClient` 内のデフォルトの `ToolCallingAdvisor` が `ToolSearchToolCallingAdvisor` に置き換わり、呼び出しごとに LLM に送信されるツール定義が最も関連性の高いものだけに制限されます（キーワード検索またはセマンティック検索経由）。

スターターを追加し、プロパティを設定することでオプトイン（有効化）できます:

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-tool-search-advisor</artifactId>
</dependency>
```

```properties
spring.ai.chat.client.tool-search-advisor.enabled=true

# Choose the index type: regex (default), lucene, or vector
spring.ai.chat.client.tool-search-advisor.tool-index-type=regex
```

`regex` インデックスには追加の依存関係は不要です。
`lucene` インデックスにはクラスパス上に `org.apache.lucene:lucene-core` が必要です。
`vector` インデックスには `VectorStore` Bean（クラスパス上に `spring-ai-vector-store`）が必要です。

#### 変更: `Advisor.DEFAULT_CHAT_MEMORY_PRECEDENCE_ORDER` のデフォルト値 {#_changed_advisor_default_chat_memory_precedence_order_default_value}

`Advisor.DEFAULT_CHAT_MEMORY_PRECEDENCE_ORDER` は `Ordered.HIGHEST_PRECEDENCE + 1000` から `Ordered.HIGHEST_PRECEDENCE + 200` に変更され、メモリアドバイザーのデフォルトの順序が `ToolCallingAdvisor` (`HIGHEST_PRECEDENCE + 300`) の*外側*に配置されるようになりました。

`ToolCallingAdvisor` は、デフォルトでツール呼び出しの反復全体にわたって会話履歴を内部で管理するようになりました。
メモリアドバイザーは最終的なユーザーとアシスタントのやり取りのみを保存し、ツール呼び出しメッセージを `ChatMemoryRepository` に書き込むことはありません。
ほとんどのリポジトリ実装がこれらのメッセージタイプをサポートしていないため、これが適切なデフォルトとなります。

ループの*内側*でメモリが必要な場合（例: `InMemoryChatMemoryRepository` を使用する場合など）は、アドバイザーの順序を明示的に `ToolCallingAdvisor.DEFAULT_ORDER` より上位に設定し、`.disableInternalConversationHistory()` を呼び出してください:

```java
var toolCallingAdvisor = ToolCallingAdvisor.builder()
    .disableInternalConversationHistory()
    .build();
var chatMemoryAdvisor = MessageChatMemoryAdvisor.builder(chatMemory)
    .advisorOrder(Ordered.HIGHEST_PRECEDENCE + 400)
    .build();
```

::: tip
2.1.0 以降、[セッションメモリ](../memory/session/index.md)が `ChatMemory` を置き換えます。ツール呼び出しメッセージを保持し、デフォルトでツールループの内側で実行され、会話のターンを認識したビューから各プロンプトを構築します。
詳細は[セッションメモリへの移行](./session-memory.md)を参照してください。
:::

### ツール呼び出し（Tool Calling） {#tool-calling-1x-to-2x}

#### 削除: `ToolCallingChatOptions` から `internalToolExecutionEnabled` を削除 {#_removed_internaltoolexecutionenabled_from_toolcallingchatoptions}

`internalToolExecutionEnabled` オプションは、`ToolCallingChatOptions` およびすべてのプロバイダー固有の `ChatOptions` クラス（例: `OpenAiChatOptions`、`AnthropicChatOptions`）から削除されました。
対応する Spring Boot 設定プロパティ `spring.ai.<provider>.chat.internal-tool-execution-enabled` も削除されました。

##### 影響 {#_impact_14}

ユーザー制御のツール実行を選択するために `.internalToolExecutionEnabled(false)` を設定していたコードは、コンパイルできなくなります。
`.internalToolExecutionEnabled(true)` を設定（内部ループを明示的に有効化）していたコードもコンパイルできなくなり、それが意味していた動作は存在しなくなりました。モデルごとの内部ツール実行は、すべての `ChatModel` 実装から削除されています。

##### 移行 {#_migration_15}

`.internalToolExecutionEnabled(…)` のすべての呼び出しを削除してください。
推奨されるアプローチは次のとおりです。

- ***`ChatClient` 経由の `ToolCallingAdvisor`***（推奨）— ツールが存在する場合に自動登録されます。フラグは不要です。
- ***`ChatModel` を直接使用したユーザー制御ループ*** — `ToolCallingAdvisor` なしで `ChatModel` を直接呼び出します。
  ツール呼び出しは自動的には実行されません。自身で `chatResponse.hasToolCalls()` をチェックし、`ToolCallingManager` を使用してループを制御してください。

```java
// Before
ChatOptions options = ToolCallingChatOptions.builder()
    .toolCallbacks(ToolCallbacks.from(new MyTools()))
    .internalToolExecutionEnabled(false)   // <-- remove this line
    .build();

// After
ChatOptions options = ToolCallingChatOptions.builder()
    .toolCallbacks(ToolCallbacks.from(new MyTools()))
    .build();
```

#### 削除: `ToolExecutionEligibilityPredicate` および `DefaultToolExecutionEligibilityPredicate` {#_removed_toolexecutioneligibilitypredicate_and_defaulttoolexecutioneligibilitypredicate}

`ToolExecutionEligibilityPredicate`（2.0.0 以降非推奨となっていたもの）とそのデフォルト実装である `DefaultToolExecutionEligibilityPredicate` は削除されました。
これらのインターフェースは、オプションベースのポリシーチェック (`internalToolExecutionEnabled`) とレスポンスチェック (`hasToolCalls()`) を組み合わせたものでした。
オプションベースのフラグが廃止されたため、`ChatModel` レベルでの代替機能はありません。

##### 移行 {#_migration_16}

ツール実行がトリガーされるタイミングをカスタマイズするために `ToolExecutionEligibilityPredicate` を実装していた場合は、`ToolExecutionEligibilityChecker`（下記参照）に移行し、それを `ToolCallingAdvisor` に渡してください。

#### 新機能: `ToolCallingAdvisor` の `ToolExecutionEligibilityChecker` {#_new_toolexecutioneligibilitychecker_in_toolcallingadvisor}

ツール呼び出しループが反復するタイミングをカスタマイズするために、`ToolCallingAdvisor.Builder` に `ToolExecutionEligibilityChecker` (`Function<ChatResponse, Boolean>`) を設定できるようになりました。
デフォルトは `chatResponse -> chatResponse != null && chatResponse.hasToolCalls()` です。

これは、プロバイダー固有の停止理由ロジック（例: ツール呼び出しの有無に加えて finish reason をチェックするなど）の拡張ポイントです:

```java
ToolCallingAdvisor advisor = ToolCallingAdvisor.builder()
    .toolExecutionEligibilityChecker(response ->
        response != null && response.hasToolCalls()
            && !"stop".equals(response.getResult().getMetadata().getFinishReason()))
    .build();
```

Spring Boot ユーザーは `ToolExecutionEligibilityChecker` Bean を提供できます。これは自動設定された `ToolCallingAdvisor.Builder` によって自動的に検出されます:

```java
@Bean
ToolExecutionEligibilityChecker myChecker() {
    return response -> response != null && response.hasToolCalls();
}
```

#### 新機能: `spring.ai.chat.client.tool-calling.enabled` プロパティ {#_new_spring_ai_chat_client_tool_calling_enabled_property}

新しい `spring.ai.chat.client.tool-calling.enabled` プロパティ（デフォルトは `true`）は、自動設定された `ChatClient` によって `ToolCallingAdvisor` が自動登録されるかどうかを制御します。
これを `false` に設定すると、すべての呼び出しで自動ツール実行が無効になります。ツールは定義として AI モデルに送信されますが、ツール呼び出しのレスポンスは自動的に実行されなくなります。

```properties
spring.ai.chat.client.tool-calling.enabled=false
```

これは、個々の呼び出しごとに `AdvisorParams.toolCallingAdvisorAutoRegister(false)` を使用する代わりのグローバルな設定方法です。

#### 削除: アドバイザーのビルダーおよび自動設定からの `streamToolCallResponses` の削除 {#_removed_streamtoolcallresponses_from_advisor_builders_and_auto_configuration}

`streamToolCallResponses` オプションは、`ToolCallingAdvisor.Builder`、`ToolCallAdvisor.Builder`、`ToolSearchToolCallingAdvisor.Builder`、および対応する Spring Boot 自動設定プロパティから削除されました:

- `spring.ai.chat.client.tool-calling.stream-tool-call-responses`
- `spring.ai.chat.client.tool-search-advisor.stream-tool-call-responses`

##### 理由 {#_why}

`streamToolCallResponses=true` の場合、中間のツール呼び出しリクエストのチャンクはダウンストリームにストリーミングされましたが、ペアとなる `ToolResponseMessage`（LLM に送り返されるメッセージ）はストリーミングされませんでした。
これらのチャンクを記録するダウンストリームのメモリアドバイザーは、対応するツールレスポンスのないツール呼び出しリクエストを受け取ることになり、破損した会話履歴が生成されていました。
この設計上の欠陥は `ChatClientResponse` に破壊的変更を加えることなしには修正できないため、このオプションは完全に削除されました。

##### 影響 {#_impact_15}

- アドバイザービルダーで `.streamToolCallResponses(true)` または `.streamToolCallResponses(false)` を呼び出しているコードは、コンパイルに失敗します。
- 削除されたプロパティに関する `application.properties` または `application.yml` の記述は警告なく無視されます。

##### 移行 {#_migration_17}

ビルダーチェーンから `.streamToolCallResponses(…)` のすべての呼び出しを削除してください:

```java
// Before
var advisor = ToolCallingAdvisor.builder()
    .streamToolCallResponses(true)   // <-- remove this line
    .build();

// After
var advisor = ToolCallingAdvisor.builder().build();
```

`streamToolCallResponses=true` が対応しようとしていたユースケースである、ツール呼び出しループの各反復の可視性を得るには、自動登録されたアドバイザーをオプトアウトし、`AdvisorParams.toolCallingAdvisorAutoRegister(false)` を使用して手動でループを駆動してください:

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
    .tools(tools)
    .advisors(AdvisorParams.toolCallingAdvisorAutoRegister(false))
    .call()
    .chatClientResponse();

while (response.chatResponse() != null && response.chatResponse().hasToolCalls()) {
    // inspect or forward the tool-call chunk here before executing
    ToolExecutionResult result = toolCallingManager.executeToolCalls(prompt, response.chatResponse());
    prompt = new Prompt(result.conversationHistory(), chatOptions);
    response = chatClient.prompt()
        .messages(result.conversationHistory())
        .tools(tools)
        .advisors(AdvisorParams.toolCallingAdvisorAutoRegister(false))
        .call()
        .chatClientResponse();
}
// forward or process the final answer here
```

ストリーミングパスを含む完全な例については、[ユーザー制御のツール実行 — ChatClient の利用](../tools/loop.md#user-controlled-tool-execution)を参照してください。

#### 削除: `ChatModel` 内の内部ツール実行ループ {#_removed_internal_tool_execution_loop_in_chatmodel}

Spring AI 1.x では、すべての `ChatModel` 実装に独自の内部ツール実行ループが含まれていました。ツールを指定して `chatModel.call(prompt)` を呼び出すと、レスポンス内のツール呼び出しが実行され、モデルが自動的に再呼び出しされ、モデルがツール呼び出し以外のレスポンスを生成するまでループしていました。

2.0 では、この内部ループがすべての `ChatModel` 実装（OpenAI、Anthropic、Ollama、DeepSeek、Bedrock、MiniMax、Mistral、Google GenAI）から削除されました。
`ChatModel.call(prompt)` および `ChatModel.stream(prompt)` はモデルの生のレスポンスを返すようになり、ツール呼び出しは自動的には実行されません。

##### 影響 {#_impact_16}

ツールを指定して `ChatModel` を直接呼び出し、自動実行に依存していたコードは、実行されずにレスポンス内にモデルのツール呼び出しリクエストをそのまま受け取るようになります。

##### 移行 {#_migration_18}

ほとんどのアプリケーションでは、`ChatClient` に切り替えてください。
自動登録された `ToolCallingAdvisor` が代わりにループを実行します:

```java
ChatClient.create(chatModel)
    .prompt(question)
    .tools(new MyTools())
    .call()
    .content();
```

真に `ChatModel` を直接必要とする場合（カスタムオーケストレーター、インフラストラクチャコードなど）は、`ToolCallingManager` を使用して手動でループを制御してください。
[ChatModel Tool Calling: Driving the Loop Manually](../tools/chatmodel.md#driving-the-loop-manually) を参照してください。

#### 削除: `SpringBeanToolCallbackResolver` および `toolNames()` {#_removed_springbeantoolcallbackresolver_and_toolnames}

単純な `Function`/`Supplier`/`Consumer` Bean から名前でツールを解決していた `SpringBeanToolCallbackResolver` および `toolNames()` API は削除されました。
ツールは明示的な `ToolCallback` インスタンス、または `@Tool` アノテーションが付与されたオブジェクトとして登録する必要があります。

##### 影響 {#_impact_17}

`Function` Bean を宣言し、`toolNames(…)` 経由で名前によって参照していたコードは、コンパイルまたは解決できなくなります。

##### 移行 {#_migration_19}

`ToolCallback` Bean を直接宣言してください（関数スタイルのツールの場合は `FunctionToolCallback.builder()` を使用します）:

```java
// Before (1.x) — bare Function bean resolved by name
@Bean
@Description("Get the weather in location")
Function<WeatherRequest, WeatherResponse> currentWeather() {
    return weatherService::getWeather;
}
chatClient.prompt().toolNames("currentWeather"); // no longer exists

// After (2.0) — explicit ToolCallback bean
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

メソッドベースのツールも `@Tool` を使用して宣言できます:

```java
class WeatherTools {
    @Tool(description = "Get the weather in location")
    WeatherResponse currentWeather(WeatherRequest request) {
        return weatherService.getWeather(request);
    }
}

chatClient.prompt().tools(new WeatherTools()).call().content();
```

#### 名前変更: `ToolCallAdvisor` → `ToolCallingAdvisor` {#_renamed_toolcalladvisor_toolcallingadvisor}

正確性を期すため、再帰的ツール呼び出しアドバイザークラスの名前が変更されました。
`ToolCallAdvisor` を直接参照していた場合（たとえば、カスタムインスタンスの登録や拡張など）、その参照を `ToolCallingAdvisor` に更新してください。

```java
// Before (1.x)
var advisor = ToolCallAdvisor.builder()...;

// After (2.0)
var advisor = ToolCallingAdvisor.builder()...;
```

#### 名前変更: `FunctionCallback` API → `ToolCallback` API {#_renamed_functioncallback_api_toolcallback_api}

Spring AI 1.0 では、従来の `FunctionCallback` API の後継として `ToolCallback` が導入されました。2.0 では、非推奨となっていた `FunctionCallback` 型およびメソッドが完全に削除されました。
これにより、用語が統一され、どこでも「tools」が使われ、「functions」は使われなくなりました。

レガシーな `FunctionCallback` API をまだ使用していたバージョンからアップグレードする場合は、以下のように変更してください:

| 変更前（レガシー） | 変更後（2.0） |
| --- | --- |
| `FunctionCallback` | `ToolCallback` |
| `FunctionCallback.builder().function(name, fn)` | `FunctionToolCallback.builder(name, fn)` |
| `FunctionCallback.builder().method(…)` | `MethodToolCallback.builder()`（`ToolDefinition` を使用） |
| `FunctionCallingOptions` | `ToolCallingChatOptions` |
| `FunctionCallingOptions.builder().functionCallbacks(…)` | `ToolCallingChatOptions.builder().toolCallbacks(…)` |
| `ChatClient.Builder#defaultFunctions(…)` | `ChatClient.Builder#defaultTools(…)` |
| `ChatClient.prompt().functions(…)` | `ChatClient.prompt().tools(…)` |

例:

```java
// Before — function-style callback
FunctionCallback.builder()
    .function("getCurrentWeather", new MockWeatherService())
    .description("Get the weather in location")
    .inputType(MockWeatherService.Request.class)
    .build();

// After — explicit ToolCallback via FunctionToolCallback
FunctionToolCallback.builder("getCurrentWeather", new MockWeatherService())
    .description("Get the weather in location")
    .inputType(MockWeatherService.Request.class)
    .build();
```

```java
// Before — defaultFunctions in builder
ChatClient.builder(chatModel)
    .defaultFunctions(
        FunctionCallback.builder()
            .function("WeatherInfo", new MockWeatherService())
            .description("Get the current weather")
            .inputType(MockWeatherService.Request.class)
            .build())
    .build();

// After — defaultTools in builder
ChatClient.builder(chatModel)
    .defaultTools(
        FunctionToolCallback.builder("WeatherInfo", new MockWeatherService())
            .description("Get the current weather")
            .inputType(MockWeatherService.Request.class)
            .build())
    .build();
```

```java
// Before — per-call functions()
chatClient.prompt()
    .user("...")
    .functions(callback)
    .call();

// After — per-call tools()
chatClient.prompt()
    .user("...")
    .tools(callback)
    .call();
```

新しいコードでは、宣言的な `@Tool` アノテーションを使用することを推奨します。[ツールの定義](../tools/defining.md#defining-tools)を参照してください。

### JDBC チャットメモリの `sequence_id` カラム {#_jdbc_chat_memory_sequence_id_column}

`JdbcChatMemoryRepository` スキーマに、会話内のメッセージの順序を決定する `sequence_id BIGINT` カラムが追加されました。
以前は `timestamp` カラムで順序付けを行っていましたが、`TIMESTAMP` の精度はデータベースによって異なります。MySQL や MariaDB ではデフォルトの精度が 1 秒であるため、同じ 1 秒以内に保存されたメッセージが非決定論的な（順序が不定な）順序で返されていました。
専用の整数シーケンスにより、サポートされているすべてのデータベースで同一の順序付けが行われるようになります。

`timestamp` カラムは保持されます。
メッセージの作成時刻が格納されるようになり、メッセージメタデータの `JdbcChatMemoryRepository.CONVERSATION_TS` キー（`java.time.Instant`）の下で公開されるため、アプリケーションはメッセージが作成された時刻を表示できます。
タイムスタンプは保存処理をまたいでも保持されます。会話を再保存しても、既存の各メッセージの元の作成時刻は維持されます。

#### 影響 {#_impact_18}

- `SPRING_AI_CHAT_MEMORY` テーブルに `sequence_id` カラム（Oracle では `NUMBER(19)`、SQLite では `INTEGER`、その他は `BIGINT`）と `SPRING_AI_CHAT_MEMORY_CONVERSATION_ID_SEQUENCE_ID_IDX` インデックスが追加されます。
  `timestamp` カラムとそのインデックスに変更はありません。
- メッセージが `sequence_id` によって順序付けされるようになったため、Spring AI 1.x で作成された既存のテーブルは、この新しいカラムを追加しないと動作しません。
- リポジトリから読み取られたメッセージのメタデータに作成タイムスタンプが含まれるようになります。
  メタデータが異なるため、取得されたメッセージは、コード内で構築されたそれ以外の部分が同一のメッセージと等価（`Message.equals`）ではなくなります。
  メッセージを値で比較したり、Set や Map でのメッセージの同一性に依存しているコードは、この点に留意する必要があります。

#### 移行 {#_migration_20}

この変更は追加的なものです。新しいカラムを追加し、会話ごとの既存の順序から値をバックフィル（補完）します。
データは失われず、`timestamp` カラムは変更されません。
PostgreSQL の場合:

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

使用するデータベースに合わせて、識別子のクォートや行識別式（上記例の `ctid`）を調整してください。
`ROW_NUMBER() OVER (PARTITION BY conversation_id ORDER BY <timestamp>)` パターンにより、サポートされているすべてのエンジンで会話ごとの既存の順序が再現されます。
あるいは、チャットメモリは永続的な履歴というよりは直近の会話コンテキストを保持するものなので、更新された `schema-<platform>.sql` スクリプトを使用してテーブルをドロップし、再作成することもできます。

### オプションの不変性とデフォルト値 {#_options_immutability_and_default_values}

#### オプションの完全な不変性（Strict Immutability） {#_strict_immutability_for_options}

オプションクラス（`ChatOptions`、`EmbeddingOptions` など）は完全な不変（strictly immutable）になりました。
オプション内のコレクション（`toolCallbacks`、`stopSequences`、`customHeaders` など）は、変更不可なコレクション（unmodifiable collection）として保存されます。
さらに、値が存在しないことをより適切に表すため、空のコレクションではなく null 許容（nullable）のコレクションが使用されるようになりました。

##### 影響 {#_impact_19}

- オプションが完全な不変になったため、`ChatOptions#copy()` および `*Options#fromOptions(*Options)` メソッドは削除されました。
- オプションの getter が返すコレクションを変更しようとすると、`UnsupportedOperationException` がスローされます。

##### 移行 {#_migration_21}

オプションインスタンスの変更されたコピーを作成するには、`copy()` や `fromOptions()` の代わりに `mutate()` メソッドを使用してください:

```java
// Before
OllamaChatOptions options = originalOptions.copy();
options.setFoo("...");

// After
OllamaChatOptions options = originalOptions.mutate()
        .foo("...")
        .build();
```

#### オプションのコンストラクターへのデフォルト値の移動 {#_default_values_moved_to_options_constructors}

オプションのデフォルト値（デフォルトのモデル名、temperature など）は、`Model` 実装や `*Properties` 設定クラスから、オプション自体のコンストラクターに移動されました。
オプションレベルのデフォルト値と一致させるべきであり、不要になったため、`*Properties` クラス内のデフォルト設定プロパティは削除されました。

##### 影響 {#_impact_20}

- `ChatModel#getDefaultOptions()` は非推奨となり、`ChatModel#getOptions()` が推奨されます。
- デフォルト値は `*Properties` クラス内で重複して保持されなくなりました。

##### 移行 {#_migration_22}

モデルのデフォルトオプションを取得する際は、`getDefaultOptions()` の代わりに `getOptions()` を使用してください:

```java
// Before
ChatOptions options = chatModel.getDefaultOptions();

// After
ChatOptions options = chatModel.getOptions();
```

#### 設定プロパティのフラット化 {#_configuration_properties_flattening}

上述のチャット設定の変更に基づき、他のすべてのモデル（Embedding、Image、Audio、Moderation、OCR など）の設定プロパティでも `.options` プレフィックスが使用されなくなりました。
たとえば、従来の `spring.ai.openai.embedding.options.model` は `spring.ai.openai.embedding.model` になりました。
移行をスムーズに行えるよう、`.options` を含むバリアントに対しては非推奨の設定プロパティが提供されています。

##### 影響 {#_impact_21}

- `*Properties` クラスの `getOptions()` メソッドは非推奨となりました。
- `*Properties` 内のネストされた `Options` クラスは非推奨となりました。
- `toOptions()` メソッドは、ネストされた `Options` クラスからルートの `*Properties` クラスに移動されました。

##### 移行 {#_migration_23}

`application.properties` または `application.yml` を更新して、プロパティキーから `.options` のセグメントを削除してください。

```properties
# Before
spring.ai.openai.embedding.options.model=text-embedding-3-small

# After
spring.ai.openai.embedding.model=text-embedding-3-small
```

Java コードでは、オプションへのアクセスや `toOptions()` の呼び出しにルートのプロパティクラスを直接使用してください:

```java
// Before
String model = properties.getOptions().getModel();
OpenAiEmbeddingOptions options = properties.getOptions().toOptions();

// After
String model = properties.getModel();
OpenAiEmbeddingOptions options = properties.toOptions();
```

#### オプションビルダーで `N()` から `n()` への名前変更 {#_renamed_n_to_n_in_options_builders}

Java の命名規則に合わせるため、さまざまな `*Options` および設定プロパティクラスの `N()` ビルダーメソッドが `n()` に名称変更されました。

##### 影響 {#_impact_22}

これらのビルダーで `.N(value)` を呼び出している Java コードはコンパイルに失敗します。

##### 移行 {#_migration_24}

代わりに `.n(value)` を呼び出すようコードを更新してください。

```java
// Before
OpenAiChatOptions.builder().N(1).build();

// After
OpenAiChatOptions.builder().n(1).build();
```

### Ollama {#_ollama}

#### 名前変更: `spring.ai.ollama.chat.think-option` から `spring.ai.ollama.chat.think` へ {#_renamed_spring_ai_ollama_chat_think_option_to_spring_ai_ollama_chat_think}

`spring.ai.ollama.chat.think-option` 設定プロパティは `spring.ai.ollama.chat.think` に変更されました。

それに応じて `application.properties` または `application.yml` を更新してください:

```properties
# Before
spring.ai.ollama.chat.think-option=true

# After
spring.ai.ollama.chat.think=true
```

### MiniMax 専用サポートが Anthropic サポートに統合 {#_minimax_dedicated_support_superseded_by_anthropic_support}

[MiniMax 自体が推奨している](https://platform.minimax.io/docs/api-reference/text-anthropic-api)ように、Anthropic サポートを使用する方針となったため、MiniMax 専用サポートは削除されました。
代わりに Spring AI の Anthropic サポートを使用し、ベース URL に `\https://api.minimax.io/anthropic` を設定して MiniMax モデルを指定してください。
埋め込み（Embeddings）はサポートされなくなりました。

### JSON ユーティリティのリファクタリング {#_json_utilities_refactoring}

#### 新機能: `JsonHelper` と更新された `JacksonUtils` {#_new_jsonhelper_and_updated_jacksonutils}

JSON のシリアライズおよびデシリアライズを実行する標準的な方法として、新しい `JsonHelper` クラスが `spring-ai-commons` に導入されました。
インスタンス化可能でカスタムの `JsonMapper` を受け取ることができるため、ユースケースごとに JSON の動作を簡単にカスタマイズできます。
`JacksonUtils` には、事前に設定された共有の `JsonMapper` インスタンスを返す新しい `getDefaultJsonMapper()` 静的メソッドが追加されました。

`JsonHelper` は、これまで `JsonParser`、`ModelOptionsUtils`、`McpJsonParser` に分散していた JSON 操作を一元化します。
デフォルトのコンストラクターは、`JacksonUtils.getDefaultJsonMapper()` の共有マッパーを使用します。
異なるシリアライズ設定が必要な場合は、カスタムの `JsonMapper` を注入してください:

```java
// Default — uses the shared JsonMapper from JacksonUtils
JsonHelper jsonHelper = new JsonHelper();

// Custom — supply your own JsonMapper
JsonMapper myMapper = JsonMapper.builder()
    .addModule(new JavaTimeModule())
    .build();
JsonHelper customHelper = new JsonHelper(myMapper);
```

#### 非推奨: `JsonParser` {#_deprecated_jsonparser}

`JsonParser`（`org.springframework.ai.util.json` 内）は将来の削除に向けて非推奨となりました。
すべてのメソッドは `JsonHelper` に委譲されるようになりました。

##### 影響 {#_impact_23}

`JsonParser` のメソッドを呼び出しているコードは、コンパイル時に非推奨の警告が表示されます。

##### 移行 {#_migration_25}

| 変更前 | 変更後 |
| --- | --- |
| `JsonParser.getJsonMapper()` | `JacksonUtils.getDefaultJsonMapper()` |
| `JsonParser.fromJson(json, MyType.class)` | `jsonHelper.fromJson(json, MyType.class)` |
| `JsonParser.fromJson(json, type)` | `jsonHelper.fromJson(json, type)` |
| `JsonParser.toJson(object)` | `jsonHelper.toJson(object)` |
| `JsonParser.toTypedObject(value, type)` | `jsonHelper.convertToTypedObject(value, type)` |

#### 削除: `ModelOptionsUtils` からの JSON メソッドの削除 {#_removed_json_methods_from_modeloptionsutils}

モデルオプションが Jackson に直接依存しなくなったため、`ModelOptionsUtils` の以下のメンバーが削除されました。

| 削除されたメンバー | 代替 |
| --- | --- |
| `ModelOptionsUtils.JSON_MAPPER` | `JacksonUtils.getDefaultJsonMapper()` |
| `ModelOptionsUtils.jsonToMap(String)` | `jsonHelper.fromJsonToMap(json)` |
| `ModelOptionsUtils.jsonToObject(String, Class<T>)` | `jsonHelper.fromJson(json, type)` |
| `ModelOptionsUtils.toJsonString(Object)` | `jsonHelper.toJson(object)` |
| `ModelOptionsUtils.toJsonStringPrettyPrinter(Object)` | `JacksonUtils.getDefaultJsonMapper().writerWithDefaultPrettyPrinter().writeValueAsString(object)` |
| `ModelOptionsUtils.getJsonSchema(Type, boolean)` | `JsonSchemaUtils.getJsonSchema(type, toUpperCase)` |
| `ModelOptionsUtils.getJsonSchema(Type)` | `JsonSchemaUtils.getJsonSchema(type)` |
| `ModelOptionsUtils.toUpperCaseTypeValues(ObjectNode)` | `JsonSchemaUtils.toUpperCaseTypeValues(node)` |

##### 影響 {#_impact_24}

削除されたフィールドまたはメソッドを参照しているコードはコンパイルに失敗します。

##### 移行 {#_migration_26}

```java
// Before
import org.springframework.ai.model.ModelOptionsUtils;

Map<String, Object> map = ModelOptionsUtils.jsonToMap(jsonString);
String json = ModelOptionsUtils.toJsonString(myObject);
JsonMapper mapper = ModelOptionsUtils.JSON_MAPPER;

// After
import org.springframework.ai.util.JsonHelper;
import org.springframework.ai.util.JacksonUtils;

private static final JsonHelper jsonHelper = new JsonHelper();

Map<String, Object> map = jsonHelper.fromJsonToMap(jsonString);
String json = jsonHelper.toJson(myObject);
JsonMapper mapper = JacksonUtils.getDefaultJsonMapper();
```

#### 削除: `McpJsonParser` {#_removed_mcpjsonparser}

`McpJsonParser`（`org.springframework.ai.mcp.annotation.method.tool.utils` 内）は削除されました。
その機能は `JsonHelper` によって提供されるようになりました。

##### 移行 {#_migration_27}

| 変更前 | 変更後 |
| --- | --- |
| `McpJsonParser.toMap(object)` | `jsonHelper.convertToMap(object)` |
| `McpJsonParser.fromMap(map, MyType.class)` | `jsonHelper.convertFromMap(map, MyType.class)` |
| `McpJsonParser.fromMap(map, typeReference)` | `jsonHelper.convertFromMap(map, parameterizedTypeReference)` |

### MCP Elicitation API: `TypeReference` から `ParameterizedTypeReference` への置き換え {#_mcp_elicitation_api_typereference_replaced_by_parameterizedtypereference}

`McpAsyncRequestContext` および `McpSyncRequestContext` 内で以前 `tools.jackson.core.type.TypeReference<T>` を受け取っていた `elicit(…)` のオーバーロードは、`org.springframework.core.ParameterizedTypeReference<T>` を受け取るようになりました。

#### 影響 {#_impact_25}

Jackson の `TypeReference` を使用してこれらのメソッドを呼び出しているコードは、コンパイルに失敗します。

影響を受けるメソッドシグネチャ:

- `McpAsyncRequestContext.elicit(TypeReference<T>)`
- `McpAsyncRequestContext.elicit(Consumer<ElicitationSpec>, TypeReference<T>)`
- `McpSyncRequestContext.elicit(TypeReference<T>)`
- `McpSyncRequestContext.elicit(Consumer<ElicitationSpec>, TypeReference<T>)`

#### 移行 {#_migration_28}

Jackson の `TypeReference` 匿名クラスを Spring の `ParameterizedTypeReference` 匿名クラスに置き換えてください:

```java
// Before
import tools.jackson.core.type.TypeReference;

Mono<StructuredElicitResult<Map<String, Object>>> result =
    context.elicit(e -> e.message("Please fill in the form"),
        new TypeReference<Map<String, Object>>() {});

// After
import org.springframework.core.ParameterizedTypeReference;

Mono<StructuredElicitResult<Map<String, Object>>> result =
    context.elicit(e -> e.message("Please fill in the form"),
        new ParameterizedTypeReference<Map<String, Object>>() {});
```

同様の変更が `McpSyncRequestContext` にも適用されます:

```java
// Before
StructuredElicitResult<Person> result =
    context.elicit(e -> e.message("Provide your details"),
        new TypeReference<Person>() {});

// After
StructuredElicitResult<Person> result =
    context.elicit(e -> e.message("Provide your details"),
        new ParameterizedTypeReference<Person>() {});
```

### Google GenAI Embedding: `GoogleGenAiEmbeddingConnectionDetails` のパッケージ変更 {#_google_genai_embedding_googlegenaiembeddingconnectiondetails_package_change}

`GoogleGenAiEmbeddingConnectionDetails` は `org.springframework.ai.google.genai` から `org.springframework.ai.google.genai.embedding` に移動されました。

#### 影響 {#_impact_26}

`GoogleGenAiEmbeddingConnectionDetails` を直接インポートしているコードはコンパイルに失敗します。

#### 移行 {#_migration_29}

import 文を更新してください:

```java
// Before
import org.springframework.ai.google.genai.GoogleGenAiEmbeddingConnectionDetails;

// After
import org.springframework.ai.google.genai.embedding.GoogleGenAiEmbeddingConnectionDetails;
```

### ChatClient のツール呼び出し {#_chatclient_tool_calling}

#### `ToolCallingAdvisor` の自動登録 {#_automatic_toolcallingadvisor_registration}

`ChatClient` は（明示的に無効化されていない限り）常にアドバイザーチェーンに `ToolCallingAdvisor` を自動登録するようになりました。これにより、ツールが静的に設定されているか、実行時に他のアドバイザーによって注入されたかに関係なく、モデルから要求されたツール呼び出しが自動的に処理されます。

##### 影響 {#_impact_27}

すでに `ToolCallingAdvisor` を明示的に追加している既存のコードでは、明示的な追加によるものと自動登録によるものの 2 回、チェーン内にアドバイザーが存在することになります。

##### 移行 {#_migration_30}

チェーンから明示的な `ToolCallingAdvisor` を削除し、自動登録に任せてください。
カスタム設定が必要な場合は、`ChatClient` の構築時に事前設定された `ToolCallingAdvisor.Builder` を提供するか（[デフォルトの ToolCallingAdvisor のカスタマイズ](../chatclient/advisors.md#_customizing_the_default_toolcallingadvisor)セクションを参照）、自動登録を無効にして手動でアドバイザーを登録してください:

```java
// Before — manual registration
chatClient.prompt("What's the weather?")
    .tools(weatherTool)
    .advisors(ToolCallingAdvisor.builder().build())
    .call().content();

// After — auto-registration handles it; no explicit advisor needed
chatClient.prompt("What's the weather?")
    .tools(weatherTool)
    .call().content();

// Or, to keep full control, disable auto-registration explicitly
chatClient.prompt("What's the weather?")
    .tools(weatherTool)
    .advisors(
        AdvisorParams.toolCallingAdvisorAutoRegister(false),
        ToolCallingAdvisor.builder().build()
    )
    .call().content();
```

#### 新機能: `ToolAdvisor` マーカーインターフェース {#_new_tooladvisor_marker_interface}

`ToolAdvisor` マーカーインターフェースが追加されました。
`ToolCallingAdvisor` はこれを実装しています。
`DefaultChatClient` はこのマーカーをチェックして `ToolCallingAdvisor` を自動登録するかどうかを判断します。チェーン内のアドバイザーがすでに `ToolAdvisor` を実装している場合、自動登録はスキップされます。

ツール呼び出しのライフサイクルを制御するカスタムアドバイザーは、重複する `ToolCallingAdvisor` が自動的に追加されるのを防ぐために `ToolAdvisor` を実装する必要があります。

#### 新機能: `MemoryAdvisor` マーカーインターフェース {#_new_memoryadvisor_marker_interface}

`MemoryAdvisor` マーカーインターフェースが追加されました。
`BaseChatMemoryAdvisor` がこれを継承するようになりました。
`DefaultChatClient` はこのマーカーを使用してダウンストリームのメモリアドバイザーを検出し、それが存在する場合は `ToolCallingAdvisor` の内部会話履歴を無効にします。

`BaseChatMemoryAdvisor` を継承していないものの、ツール呼び出し自動登録ロジックと統合する必要があるカスタムメモリアドバイザーは、`MemoryAdvisor` を実装する必要があります。

#### 新機能: カスタム `ToolCallingAdvisor` 設定用の `ChatClient.builder()` オーバーロード {#_new_chatclient_builder_overload_for_custom_toolcallingadvisor_configuration}

新しい 5 引数の `ChatClient.builder()` 静的メソッドと、それに対応する `DefaultChatClientBuilder` コンストラクターは、自動登録時に使用されるアドバイザーを設定するための `ToolCallingAdvisor.Builder<?>` を受け取ります:

```java
ChatClient chatClient = ChatClient
    .builder(chatModel, observationRegistry, null, null,
            ToolCallingAdvisor.builder().toolCallingManager(myToolCallingManager))
    .build();
```

Spring Boot ユーザーは、代わりに以下のいずれかを使用することをお勧めします:

- チェーン内でのアドバイザーの位置を制御するために `spring.ai.chat.client.tool-calling.advisor-order` を設定する。
- 自動設定されたビルダーを完全に置き換えるために `ToolCallingAdvisor.Builder<?>` Bean を宣言する（`@ConditionalOnMissingBean` により抑制されます）。

#### 削除: `ChatClient` の `ToolSpec` Consumer API {#_removed_toolspec_consumer_api_on_chatclient}

`tools(Consumer<ToolSpec>)` / `defaultTools(Consumer<ToolSpec>)` API および `ChatClient.ToolSpec` インターフェースは削除されました。
`tools(Object…)` / `defaultTools(Object…)` メソッドは、`ToolCallback`、`ToolCallbackProvider`、`@Tool` アノテーションが付与された POJO インスタンス、およびこれらの型のコレクションや配列を直接受け入れるようになりました。
コンテキストは、専用の `toolContext()` / `defaultToolContext()` メソッドを介して個別に設定します。

##### 移行 {#_migration_31}

```java
// Before
chatClient.prompt()
    .tools(t -> t.callbacks(myCallback).context("tenantId", "acme"))
    .call().content();

// After
chatClient.prompt()
    .tools(myCallback)
    .toolContext(Map.of("tenantId", "acme"))
    .call().content();
```

`ChatClientRequestSpec` の個別の `toolCallbacks()` メソッドおよび `ChatClient.Builder` の `defaultToolCallbacks()` は非推奨となり、`tools(Object…)` / `defaultTools(Object…)` が推奨されます。

#### 変更: `MethodToolCallbackProvider` が `IllegalStateException` の代わりに `IllegalArgumentException` をスロー {#_changed_methodtoolcallbackprovider_throws_illegalargumentexception_instead_of_illegalstateexception}

`MethodToolCallbackProvider` は、次の 2 つのケースで（`IllegalStateException` の代わりに）`IllegalArgumentException` をスローするようになりました:

- ツールオブジェクトに `@Tool` アノテーション付きのメソッドが存在しない場合。
- 複数のツールオブジェクトが重複した名前のコールバックを生成する場合。

##### 影響 {#_impact_28}

`MethodToolCallbackProvider` から（直接または `ToolCallbacks.from()` 経由で）`IllegalStateException` をキャッチしているコードは更新する必要があります。

```java
// Before
try {
    ToolCallbacks.from(myObject);
}
catch (IllegalStateException e) { ... }

// After
try {
    ToolCallbacks.from(myObject);
}
catch (IllegalArgumentException e) { ... }
```

#### 削除: Spring Bean ツール解決 (`SpringBeanToolCallbackResolver`) {#_removed_spring_bean_tool_resolution_springbeantoolcallbackresolver}

`SpringBeanToolCallbackResolver`、および単純な `Function` / `Supplier` / `Consumer` Bean を宣言して `toolNames()` 経由で名前によって参照するパターンは削除されました。
`toolNames()` メソッドは、すべてのチャットオプションクラスおよび `ChatClient` から削除されました。

##### 移行 {#_migration_32}

生の関数型 Bean の代わりに、`ToolCallback` Bean を直接宣言してください:

```java
// Before — bare Function bean resolved by name at runtime
@Bean
@Description("Get the weather in location")
Function<WeatherRequest, WeatherResponse> currentWeather() {
    return weatherService::getWeather;
}

// After — explicit ToolCallback bean
@Bean
ToolCallback currentWeather() {
    return FunctionToolCallback.builder("currentWeather", weatherService::getWeather)
        .description("Get the weather in location")
        .inputType(WeatherRequest.class)
        .build();
}
```

その後、その Bean を `tools()` に直接登録します:

```java
chatClient.prompt("What's the weather like in Copenhagen?")
    .tools(currentWeather)
    .call().content();
```

あるいは、宣言的なアプローチとして `@Tool` アノテーションが付与されたメソッドを使用してください（[Tools API](../tools/index.md) を参照）。

### クラウドバインディング {#_cloud_bindings}

[github.com/spring-cloud/spring-cloud-bindings](https://github.com/spring-cloud/spring-cloud-bindings) との統合を提供していた `spring-ai-spring-cloud-bindings` モジュールは削除されました。

### BeanOutputConverter の JSON スキーマ生成 {#_beanoutputconverter_json_schema_generation}

`BeanOutputConverter` は JSON スキーマ生成を `JsonSchemaGenerator` に委譲するようになり、構造化出力の変換がツール呼び出しで使用される JSON スキーマの動作と統一されました。

#### 影響 {#_impact_29}

- プライマリコンストラクターでオプショナルな Kotlin プロパティ（null 許容、またはデフォルト値付きで宣言されたもの）は、JSON スキーマの `required` 配列に含まれなくなりました。
- `required` が指定されていない `@JsonProperty` 宣言を含め、`@JsonProperty(required = false)` アノテーションが付与されたプロパティは、必須（required）として扱われなくなりました。
- 生成されるスキーマには、ツール呼び出しで使用されるフォーマット規約に合わせて、プリミティブ型に対する OpenAPI スタイルの `format` ヒント（例: `int` には `int32`、`long` には `int64`、`LocalDateTime` には `date-time`）が含まれるようになりました。
- `BeanOutputConverter.postProcessSchema(JsonNode)` 拡張ポイントは削除されました。
  このメソッドをオーバーライドしているカスタムサブクラスはコンパイルに失敗します。

#### 移行 {#_migration_33}

JSON スキーマ生成をカスタマイズするには、代わりに `BeanOutputConverter.generateSchema()` をオーバーライドしてください。
サブクラスは `super.generateSchema()` に委譲することで、デフォルトのスキーマを後処理できます。

```java
// Before
class CustomConverter extends BeanOutputConverter<MyType> {

    CustomConverter() {
        super(MyType.class);
    }

    @Override
    protected void postProcessSchema(JsonNode schema) {
        // mutate schema
    }
}

// After
class CustomConverter extends BeanOutputConverter<MyType> {

    CustomConverter() {
        super(MyType.class);
    }

    @Override
    protected String generateSchema() {
        String schema = super.generateSchema();
        // post-process schema
        return schema;
    }
}
```

### Azure Cosmos DB サポート {#_azure_cosmos_db_support}

Azure Cosmos DB ベクターストア (`spring-ai-azure-cosmos-db-store`) およびチャットメモリリポジトリ (`spring-ai-model-chat-memory-repository-cosmos-db`) モジュールは、対応する自動設定およびスターターとともに、Spring AI プロジェクトから削除されました。

Azure Cosmos DB サポートは現在、Azure Cosmos DB チームによってメンテナンスされる外部モジュールとして利用可能です。
ドキュメントおよび依存関係の座標については、[azurecosmosdb.github.io/spring-ai/docs/index.html](https://azurecosmosdb.github.io/spring-ai/docs/index.html) を参照してください。

### MCP SDK の破壊的変更: 必須フィールド {#_mcp_sdk_breaking_changes_required_fields}

MCP SDK は、コンパクトレコードコンストラクター内の `Assert.notNull()` により、以前はオプションだったフィールドを構築時に必須として強制するようになりました。

#### 破壊的変更: `CreateMessageResult` — `model` が必須に {#_breaking_createmessageresult_model_now_required}

```java
// Before
CreateMessageResult.builder()
    .content(TextContent.builder(response).build())
    .build();

// After
CreateMessageResult.builder(Role.ASSISTANT, response, modelHint)
    .build();
```

#### 破壊的変更: `CreateMessageRequest` — `maxTokens` が必須に {#_breaking_createmessagerequest_maxtokens_now_required}

```java
// Before
CreateMessageRequest.builder()
    .messages(messages)
    .build();

// After
CreateMessageRequest.builder(messages, 500)
    .build();
```

#### 非推奨のビルダー API {#_deprecated_builder_apis}

以下の引数なしコンストラクターおよび `builder()` メソッドは非推奨となり、必須の引数を事前に要求するファクトリメソッドが推奨されます:

| 非推奨 | 代替 |
| --- | --- |
| `new TextContent(text)` | `TextContent.builder(text).build()` |
| `new ReadResourceResult(contents)` | `ReadResourceResult.builder(contents).build()` |
| `new GetPromptResult(description, messages)` | `GetPromptResult.builder(messages).description(description).build()` |
| `new ProgressNotification(token, progress, total, message)` | `ProgressNotification.builder(token, progress).total(total).message(message).build()` |
| `LoggingMessageNotification.builder()` | `LoggingMessageNotification.builder(level, data)` |
| `ElicitRequest.builder()` | `ElicitRequest.builder(message, requestedSchema)` |
| `CallToolRequest.builder()` | `CallToolRequest.builder(name)` |

### 可観測性（Observability） {#_observability}

#### ツール呼び出し {#_tool_calling_2}

ツール呼び出し操作に対して生成される Observation（観測データ）は次のように変更されました:

- スパン名が `tool_call <tool-name>` ではなく `execute_tool <tool-name>` になりました。
- メトリック/スパン属性 `gen_ai.operation.name` の値が `framework` ではなく `execute_tool` になりました。
- ツールタイプ（例: `function`）を取得するための新しい `spring.ai.tool.type` メトリック/スパン属性が導入されました。
- チャットモデルによって識別されるツール呼び出し ID を取得するための新しい `spring.ai.tool.call.id` スパン属性が導入されました。

### 削除されたモジュール {#_removed_modules}

#### `spring-ai-hanadb-store` モジュールの削除 {#_spring_ai_hanadb_store_module_removal}

`spring-ai-hanadb-store` モジュールは Spring AI から***削除***されました。

### チャットメモリアドバイザー: 会話 ID が必須に {#_chat_memory_advisors_conversation_id_is_now_required}

組み込みメモリアドバイザー（`MessageChatMemoryAdvisor` および `VectorStoreChatMemoryAdvisor`）において、会話 ID はオプションではなくなりました。
これらのアドバイザーを経由するすべての呼び出しでは、アドバイザーコンテキストを介して `ChatMemory.CONVERSATION_ID` を指定する必要があります。
値が存在しないか `null` の場合、アドバイザーは即座に `IllegalArgumentException` をスローします。

#### 削除: `ChatMemory.DEFAULT_CONVERSATION_ID` {#_removed_chatmemory_default_conversation_id}

`ChatMemory` インターフェースから定数 `ChatMemory.DEFAULT_CONVERSATION_ID`（値 `"default"`）が削除されました。

##### 影響 {#_impact_30}

この定数を参照しているコードはコンパイルに失敗します。

##### 移行 {#_migration_34}

`ChatMemory.DEFAULT_CONVERSATION_ID` への参照を、明示的な会話 ID 文字列またはセッション/ユーザーコンテキストから取得した値に置き換えてください。

```java
// Before
String conversationId = ChatMemory.DEFAULT_CONVERSATION_ID;

// After
String conversationId = "my-conversation-id";
```

#### 削除: メモリアドバイザーの `.conversationId()` ビルダーメソッド {#_removed_conversationid_builder_method_on_memory_advisors}

`MessageChatMemoryAdvisor.Builder` および `VectorStoreChatMemoryAdvisor.Builder` から `.conversationId(String)` ビルダーメソッドが削除されました。
構築時にデフォルトの会話 ID を設定することはサポートされなくなりました。

##### 影響 {#_impact_31}

これらのビルダーで `.conversationId()` を呼び出しているコードはコンパイルに失敗します。

##### 移行 {#_migration_35}

`.conversationId()` ビルダーの呼び出しを削除し、呼び出し時に `ChatMemory.CONVERSATION_ID` を使用してアドバイザーコンテキスト経由で常に会話 ID を渡すようにしてください:

```java
// Before
ChatClient chatClient = ChatClient.builder(chatModel)
    .defaultAdvisors(MessageChatMemoryAdvisor.builder(chatMemory)
        .conversationId("my-session")
        .build())
    .build();

chatClient.prompt()
    .user("Hello!")
    .call()
    .content();

// After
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

デフォルトメソッド `BaseChatMemoryAdvisor.getConversationId(Map, String)` は `getConversationId(Map)` に置き換えられました。

##### 影響 {#_impact_32}

2 引数の形式をオーバーライドまたは呼び出しているカスタムアドバイザーの実装は、コンパイルに失敗します。

##### 移行 {#_migration_36}

オーバーライドおよび呼び出し元を単一引数の形式に更新してください。
メソッドを呼び出す前に、コンテキストに常に `ChatMemory.CONVERSATION_ID` が含まれていることを確認してください。

```java
// Before
String conversationId = getConversationId(context, this.defaultConversationId);

// After
String conversationId = getConversationId(context); // throws if CONVERSATION_ID is absent
```

#### 削除: `PromptChatMemoryAdvisor` {#_removed_promptchatmemoryadvisor}

`PromptChatMemoryAdvisor` は削除されました。
代替として `MessageChatMemoryAdvisor` を使用してください。

##### 影響 {#_impact_33}

`PromptChatMemoryAdvisor` をインポートまたは参照しているコードはコンパイルに失敗します。

##### 移行 {#_migration_37}

`PromptChatMemoryAdvisor` を `MessageChatMemoryAdvisor` に置き換えてください。
ビルダー API は同一です。
システムプロンプトにプレーンテキストとしてメモリを注入する代わりに、`MessageChatMemoryAdvisor` は会話履歴をプロンプト内のチャットメッセージとして直接含めます。

```java
// Before
ChatClient chatClient = ChatClient.builder(chatModel)
    .defaultAdvisors(PromptChatMemoryAdvisor.builder(chatMemory).build())
    .build();

// After
ChatClient chatClient = ChatClient.builder(chatModel)
    .defaultAdvisors(MessageChatMemoryAdvisor.builder(chatMemory).build())
    .build();
```

### ChatClient の options にビルダーが必須に {#_chatclient_options_now_require_a_builder}

`ChatClient` を使用する場合、`.options()` / `.defaultOptions()` メソッドは、完全にビルドされた `ChatOptions` インスタンスではなく、`ChatOptions.Builder`（または任意のプロバイダー固有のビルダーサブタイプ）を受け取るようになりました。
この変更は、メソッドのジェネリック型制約 `<B extends ChatOptions.Builder<?>>` によってコンパイル時に強制されます。

オプションビルダーは最初のアドバイザーが呼び出される前にモデルのデフォルトオプションとマージされるため、明示的に設定したフィールドのみがデフォルトを上書きします。

```java
// Before — passing a built ChatOptions instance (no longer compiles with ChatClient)
ChatOptions opts = AnthropicChatOptions.builder()
    .maxTokens(100)
    .temperature(0.7)
    .build();
String response = chatClient.prompt("Tell me a joke")
    .options(opts)
    .call().content();

// After — pass the builder directly
String response = chatClient.prompt("Tell me a joke")
    .options(AnthropicChatOptions.builder()
        .maxTokens(100)
        .temperature(0.7))
    .call().content();
```

::: info
この制限は `ChatClient` にのみ適用されます。
`ChatModel.call(Prompt)` を直接呼び出す場合、プロンプトにはモデルが期待する具象型の完全にビルドされた `ChatOptions` インスタンス（*例:* `AnthropicChatModel` の場合は `AnthropicChatOptions`）を渡す必要があります。
`ChatModel` はオプションをマージ***しません***。`Prompt.getOptions()` が非 null の場合はそのまま使用され、`null` の場合はモデル自身のデフォルトオプションが代わりに使用されます。
`ChatModel` レベルでの部分的なマージは行われません。
:::

#### `buildRequestPrompt` が公開 API から削除 {#_buildrequestprompt_removed_from_public_api}

`buildRequestPrompt` メソッドは公開 API の一部ではなくなりました。
以前は誤って公開されていたものであり、private または package-private の可視性に戻されました。

### OpenAI Java SDK への移行 {#_openai_java_sdk_transition}

Spring AI は、`spring-ai-openai` モジュール内のすべての OpenAI モデル（Chat、Embeddings、Image、Audio Speech、Audio Transcription、Moderation）の内部実装として、公式の `openai-java` SDK を使用するようになりました。

この移行はシームレスであるべきであり、`spring-ai-openai` モジュールの既存ユーザーに対して***大きな破壊的変更は想定されていません***。
すべてのプロパティ（`spring.ai.openai.*` プレフィックス付き）、ビルダー、オプションは完全に維持されます。
既存の `extraBody` 設定パラメータは、`openai-java` SDK 内の基礎となる `additionalBodyProperties` に透過的にマッピングされます。

#### `spring-ai-azure-openai` モジュールの削除 {#_spring_ai_azure_openai_module_removal}

`spring-ai-azure-openai` モジュール（および関連する Spring Boot スターター `spring-ai-starter-model-azure-openai` と自動設定 `spring-ai-autoconfigure-model-azure-openai`）は Spring AI から***削除***されました。

既存のユーザーは、代わりに `spring-ai-openai` モジュール（および関連するスターターと自動設定）を使用し、それに応じてクラス名（例: `Azure` プレフィックスを削除する）や設定プロパティを変更する必要があります。

#### `spring-ai-openai-sdk` モジュールの削除 {#_spring_ai_openai_sdk_module_removal}

`spring-ai-openai-sdk` モジュール（および関連する Spring Boot スターター `spring-ai-starter-model-openai-sdk` と自動設定 `spring-ai-autoconfigure-model-openai-sdk`）は Spring AI から***削除***されました。

既存のユーザーは、代わりに `spring-ai-openai` モジュール（および関連するスターターと自動設定）を使用し、それに応じてクラス名（例: `Sdk` サフィックスを削除する）や設定プロパティを変更する必要があります。

#### `spring-ai-oci-genai` モジュールの削除 {#_spring_ai_oci_genai_module_removal}

関連モジュールは現在 [github.com/oracle/spring-cloud-oracle/tree/main/spring-ai-oracle](https://github.com/oracle/spring-cloud-oracle/tree/main/spring-ai-oracle) に移動しています。

### MCP Java SDK が 2.0.0 にアップグレード {#_mcp_java_sdk_upgraded_to_2_0_0}

Spring AI 2.0.0 では、MCP Java SDK が `1.1.x` から `2.0.0` にアップグレードされました。
このリリースでは SDK レベルでいくつかの破壊的変更が導入されており、MCP 型を直接操作するアプリケーションに影響を与える可能性があります。

#### サーバー側のツール入力バリデーションがデフォルトで有効に {#_server_side_tool_input_validation_enabled_by_default}

MCP サーバーは、ツールハンドラーを呼び出す前に、ツールの JSON スキーマに対して入力されたツール引数を検証するようになりました。
検証に失敗すると、`isError=true` と説明的なエラーメッセージを含む `CallToolResult` が返されます。

##### 影響 {#_impact_34}

以前は緩い型指定の引数や欠落したツール引数を受け入れていた既存の MCP サーバーが、適合しない引数を送信するクライアントに対してバリデーションエラーを返すようになる可能性があります。

##### 移行 {#_migration_38}

ツール定義に正確な JSON スキーマが含まれていること、およびすべてのクライアントが適合する引数を送信していることを確認してください。
バリデーションを無効にして 2.0 未満の動作に戻すには、サーバービルダーで `validateToolInputs(false)` を設定します:

```java
McpServer.sync(transportProvider)
    .validateToolInputs(false)
    .tool(myTool, handler)
    .build();
```

::: info
`@McpTool` アノテーションを使用する場合、Spring AI はメソッドパラメータから自動的に JSON スキーマを生成します。
これらのスキーマは組み込みバリデータと互換性があり、追加の対応は不要です。
:::

#### `Tool.inputSchema` が `JsonSchema` から `Map<String, Object>` に変更 {#_tool_inputschema_changed_from_jsonschema_to_map}

`McpSchema.Tool.inputSchema()`（および `outputSchema()`）は、以前の `JsonSchema` レコードではなく `Map<String, Object>` を返すようになりました。
これにより、任意の JSON スキーマ方言のキーワード（`$ref`、`unevaluatedProperties`、ベンダー拡張など）が切り捨てられることなくラウンドトリップできるようになります。

##### 影響 {#_impact_35}

`tool.inputSchema()` を `JsonSchema` オブジェクトとして使用しているコードはコンパイルに失敗します。

##### 移行 {#_migration_39}

`Map<String, Object>` に切り替えてください:

```java
// Before
McpSchema.JsonSchema schema = tool.inputSchema();

// After
Map<String, Object> schema = tool.inputSchema();
```

`McpSchema.Tool.Builder` 経由でツールを構築する場合、後方互換性のために非推奨の `inputSchema(JsonSchema)` ヘルパーも引き続き利用可能ですが、`inputSchema(Map)` または `inputSchema(McpJsonMapper, String)` の使用が推奨されます。

::: info
`@McpTool` アノテーションまたは Spring AI の `SyncMcpToolProvider` / `AsyncMcpToolProvider` を使用しているアプリケーションは影響を受けません。Spring AI がスキーマ生成を内部で処理します。
:::

#### HTTP クライアントトランスポートから `Builder.customizeRequest()` が削除 {#_builder_customizerequest_removed_from_http_client_transports}

非推奨となっていた `Builder.customizeRequest()` メソッドは、`HttpClientSseClientTransport.Builder` および `HttpClientStreamableHttpTransport.Builder` から削除されました。

##### 影響 {#_impact_36}

これらのビルダー型で `.customizeRequest()` を直接呼び出しているコードはコンパイルに失敗します。

##### 移行 {#_migration_40}

`customizeRequest()` を `httpRequestCustomizer()`（同期）または `asyncHttpRequestCustomizer()`（非同期）に置き換えてください:

```java
// Before
HttpClientSseClientTransport.builder(baseUrl)
    .customizeRequest(req -> req.header("Authorization", "Bearer token"))
    .build();

// After
HttpClientSseClientTransport.builder(baseUrl)
    .httpRequestCustomizer(req -> req.header("Authorization", "Bearer token"))
    .build();
```

::: info
すでに `McpClientCustomizer<B>` API に移行済みの場合は、追加の対応は不要です。
:::

#### シールドされた MCP スキーマインターフェースの解除 {#_sealed_mcp_schema_interfaces_removed}

以下のインターフェースは `sealed` ではなくなりました:
`McpSchema.JSONRPCMessage`、`McpSchema.Request`、`McpSchema.Result`、`McpSchema.Notification`、
`McpSchema.ResourceContents`、`McpSchema.CompleteReference`、`McpSchema.Content`。

##### 影響 {#_impact_37}

完全性をシールド階層に依存していたこれらの型に対する網羅的な `switch` 式は、`default` 分岐がないとコンパイルできなくなります。

##### 移行 {#_migration_41}

これらの型に対する網羅的な `switch` に `default` 分岐を追加してください:

```java
// Before (no default needed when McpSchema.Content was sealed)
String text = switch (content) {
    case McpSchema.TextContent tc   -> tc.text();
    case McpSchema.ImageContent ic  -> "[image]";
    case McpSchema.EmbeddedResource er -> "[resource]";
};

// After
String text = switch (content) {
    case McpSchema.TextContent tc   -> tc.text();
    case McpSchema.ImageContent ic  -> "[image]";
    case McpSchema.EmbeddedResource er -> "[resource]";
    default -> throw new IllegalArgumentException("Unknown content type: " + content);
};
```

::: info
この変更は、アノテーションまたは Spring AI の高レベルな抽象化を通じて MCP を操作するほとんどの Spring AI ユーザーには影響しないと考えられます。
:::

### `Usage` におけるキャッシュ使用量メトリクスの統合 {#_unified_cache_usage_metrics_on_usage}

`org.springframework.ai.chat.metadata.Usage` インターフェースに、2 つのデフォルトメソッド `getCacheReadInputTokens()` と `getCacheWriteInputTokens()` が追加されました。
プロバイダーが値を報告しない場合、両方とも `null` を返します。

Anthropic、Bedrock Converse、OpenAI、Google GenAI がこれらの値を設定します。Anthropic と Bedrock は読み取り・書き込みの両方向、OpenAI と Google はキャッシュの読み取りのみを設定します。

これらの数値を取得するためにネイティブ型にキャストしたり、プロバイダー固有のメタデータキーを読み取っていたコードは、インターフェースのメソッドに切り替えることができます。
例については、[プロンプトキャッシュ使用量メトリクス](../chatclient/response-metadata.md#_prompt_cache_usage_metrics)を参照してください。

### Anthropic モジュール {#_anthropic_module}

`spring-ai-anthropic` は、独自に実装されていた `RestClient` / `WebClient` の実装に代わり、`com.anthropic:anthropic-java` をベースに構築されるようになりました。

ほとんどのアプリケーションにおいて、この変更による影響はありません。
Maven アーティファクト、`spring.ai.anthropic.*` 設定、および `AnthropicChatModel` / `AnthropicChatOptions` / `ChatClient` API は維持されており、`ChatClient` または `ChatModel.call(Prompt)` を経由するコードは更新する必要がありません。

ただし、`org.springframework.ai.anthropic.api` からインポートしていたり、`AnthropicApi` 引数を使用して `AnthropicChatModel` を構築していたり、あるいは従来の `maxTokens` のデフォルト値に依存していたコードには対応が必要です。

#### 影響 {#_impact_38}

- `org.springframework.ai.anthropic.api.AnthropicApi` およびそのすべてのネストされたレコード型（`ChatCompletionRequest`、`ContentBlock`、`Tool`、`ToolChoice*`、ストリーミングイベントのレコード）が削除されました。これらを参照しているコードはコンパイルできません。
- パブリックな `AnthropicChatModel(AnthropicApi, AnthropicChatOptions, …)` コンストラクタが削除されました。代わりに `AnthropicChatModel.builder()` を使用してください。
- `AnthropicChatOptions#maxTokens` のデフォルト値が `500` から `4096` に変更されました。以前の上限に達していたレスポンスはより長く実行されるようになり、それに伴いトークン消費量も増加します。
- `AnthropicCacheOptions`、`AnthropicCacheStrategy`、`AnthropicCacheTtl`、`CacheBreakpointTracker`、および `CacheEligibilityResolver` が、`api`（および `api.utils`）からルートの `org.springframework.ai.anthropic` パッケージに移動しました。
- `AnthropicCacheType`、`StreamHelper`、および `metadata.AnthropicRateLimit` が削除されました。同等の SDK の型（`CacheControlEphemeral`、`AsyncStreamResponse<RawMessageStreamEvent>`、`RateLimitException`）が直接使用されます。
- `CitationDocument` の名前が `AnthropicCitationDocument` に変更されました。
- `com.anthropic:anthropic-java` により、`com.squareup.okhttp3:okhttp` が推移的にクラスパスへ追加されます。

#### 移行 {#_migration_42}

移動したキャッシュおよび引用（Citation）関連クラスのインポートを更新します。

| 変更前 | 変更後 |
| --- | --- |
| `org.springframework.ai.anthropic.api.AnthropicCacheOptions` | `org.springframework.ai.anthropic.AnthropicCacheOptions` |
| `org.springframework.ai.anthropic.api.AnthropicCacheStrategy` | `org.springframework.ai.anthropic.AnthropicCacheStrategy` |
| `org.springframework.ai.anthropic.api.AnthropicCacheTtl` | `org.springframework.ai.anthropic.AnthropicCacheTtl` |
| `org.springframework.ai.anthropic.api.utils.CacheBreakpointTracker` | `org.springframework.ai.anthropic.CacheBreakpointTracker` |
| `org.springframework.ai.anthropic.api.utils.CacheEligibilityResolver` | `org.springframework.ai.anthropic.CacheEligibilityResolver` |
| `org.springframework.ai.anthropic.api.CitationDocument` | `org.springframework.ai.anthropic.AnthropicCitationDocument` |

`AnthropicCacheStrategy`（`NONE`、`TOOLS_ONLY`、`SYSTEM_ONLY`、`SYSTEM_AND_TOOLS`、`CONVERSATION_HISTORY`）および `AnthropicCacheTtl`（`FIVE_MINUTES`、`ONE_HOUR`）は、同じ enum 値を維持しています。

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

コストを抑えるために `500` トークンのデフォルト値に依存していた場合は、明示的に設定してください。

```java
AnthropicChatOptions.builder()
    .maxTokens(500)
    // ...
    .build();
```

SDK の直接アクセス、ストリーミング動作、プロンプトキャッシュ、引用、削除された型など、その他の詳細については [Anthropic モジュールの公式 Java SDK への移行](./anthropic-sdk.md) を参照してください。

#### 新しいチャットオプション {#_new_chat_options}

`spring-ai-anthropic` には、新たに 4 つのチャットオプションも追加されました。
それぞれの完全なリファレンスは [Anthropic Chat](../integrations/models/anthropic/chat.md) に記載されていますが、主なハイライトは以下のとおりです。

| オプション | 追加される機能 |
| --- | --- |
| 思考の表示 (Thinking display) | `thinkingEnabled` / `thinkingAdaptive` ビルダーでの `Display.SUMMARIZED` および `Display.OMITTED`。これにより、Claude は推論の全体を表に出さずに思考バジェット（thinking budget）を使用できます。 |
| サービスクラス (Service tier) | Anthropic の優先キャパシティ層に対応する `AnthropicServiceTier.AUTO` / `STANDARD_ONLY`。プロパティ: `spring.ai.anthropic.chat.service-tier`。 |
| 組み込みウェブ検索 (Built-in web search) | リクエスト中に Claude がウェブを検索できるようにする `AnthropicWebSearchTool`。`spring.ai.anthropic.chat.web-search-tool.*` 以下のプロパティ。 |
| 推論リージョン (Inference geo) | データレジデンシーのルーティングを指定する `inferenceGeo("us")` または `inferenceGeo("eu")`。プロパティ: `spring.ai.anthropic.chat.inference-geo`。 |

::: info
`1.1.x`（または `1.0.x`）からアップグレードする場合は、完全な `RestClient` から SDK への移行ガイドである [Anthropic モジュールの公式 Java SDK への移行](./anthropic-sdk.md) を参照してください。
:::

### MCP アノテーションが Spring AI に移行 {#_mcp_annotations_migrated_into_spring_ai}

`org.springaicommunity:mcp-annotations` 外部ライブラリは、`mcp-annotations` モジュールの依存関係から削除されました。
そのクラス群は、新しいパッケージ構造のもとで Spring AI 自体の一部となりました。

#### 影響 {#_impact_39}

- すべての MCP アノテーションおよびプロバイダークラスの完全修飾名（FQN）が新しくなりました。
- `org.springaicommunity:mcp-annotations` アーティファクトは、Spring AI から推移的に提供されなくなりました。
- `org.springaicommunity.mcp.*` からインポートしているコードはコンパイルエラーになります。

#### パッケージの名前変更 {#_package_rename}

| 旧パッケージ | 新パッケージ |
| --- | --- |
| `org.springaicommunity.mcp.annotation.*` | `org.springframework.ai.mcp.annotation.*` |
| `org.springaicommunity.mcp.method.*` | `org.springframework.ai.mcp.annotation.method.*` |
| `org.springaicommunity.mcp.provider.*` | `org.springframework.ai.mcp.annotation.provider.*` |

#### 移行 {#_migration_43}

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

`org.springaicommunity:mcp-annotations` を Maven または Gradle の直接の依存関係として宣言していた場合は、それを削除してください。これらのクラスは Spring AI の `spring-ai-mcp-annotations` モジュールから提供されるようになりました。

#### OpenRewrite による自動移行 {#_automated_migration_with_openrewrite}

提供されている OpenRewrite レシピを使用することで、すべてのインポートおよび依存関係の変更を自動化できます。

コマンドラインから [`migrate-to-2-0-0-M3.yaml`](https://github.com/spring-projects/spring-ai/blob/main/src/rewrite/migrate-to-2-0-0-M3.yaml) レシピを適用します。

```shell
mvn org.openrewrite.maven:rewrite-maven-plugin:6.32.0:run \
  -Drewrite.configLocation=https://raw.githubusercontent.com/spring-projects/spring-ai/refs/heads/main/src/rewrite/migrate-to-2-0-0-M3.yaml \
  -Drewrite.activeRecipes=org.springframework.ai.migration.M3MigrateMcpAnnotations \
  -Dmaven.compiler.failOnError=false
```

このレシピは、自動的に次の 2 つの変更を実行します。

1. `org.springaicommunity:mcp-annotations` Maven 依存関係を***削除***します。
2. `.java` ファイル全体のすべての `import` 文を***書き換え***、新しい `org.springframework.ai.mcp.annotation.*` パッケージを指すようにします。

すべての M3 移行を一度に実行するには、代わりにアンブレラレシピ `org.springframework.ai.migration.MigrateToSpringAI200M3` をアクティブにしてください。

### MCP Spring トランスポートモジュールが Spring AI に移動 {#_mcp_spring_transport_modules_moved_to_spring_ai}

`mcp-spring-webflux` および `mcp-spring-webmvc` トランスポートモジュールは、MCP Java SDK から提供されなくなりました。
Spring AI 2.0 以降、これらは Spring AI プロジェクト自体の一部となっています。

#### 影響 {#_impact_40}

- 両アーティファクトの Maven グループ ID が変更されました。
- すべての Spring 固有のトランスポートクラスの Java パッケージ名が変更されました。
- MCP Java SDK のバージョン要件が `0.18.x` から `1.0.x` に引き上げられました。

#### Maven 依存関係のグループ ID の変更 {#_maven_dependency_group_id_change}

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
`spring-ai-bom` または Spring AI MCP スターター（`spring-ai-starter-mcp-server-webflux`、`spring-ai-starter-mcp-server-webmvc`、`spring-ai-starter-mcp-client-webflux`）を使用している場合、BOM がバージョンを自動的に管理するため、***明示的なバージョン指定は不要です***。
:::

#### Java パッケージの再配置 {#_java_package_relocation}

Spring 固有のすべてのトランスポートクラスが `org.springframework.ai` パッケージに移動しました。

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

#### 移行 {#_migration_44}

Java のインポートを更新します。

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
Spring AI スターターを介した Spring Boot の自動設定のみに依存している場合、***Java コードの変更は不要です***。
上記のとおり、`pom.xml`/`build.gradle` の依存関係の座標のみを更新してください。
:::

MCP トランスポートの移行に関する完全なリファレンスについては、[Spring AI 2.0 へのアップグレード](./mcp-2-0.md) を参照してください。

#### OpenRewrite による自動移行 {#_automated_migration_with_openrewrite_2}

提供されている OpenRewrite レシピを使用することで、Maven の依存関係および Java のインポートに関するすべての変更を自動化できます。

```shell
mvn org.openrewrite.maven:rewrite-maven-plugin:6.32.0:run \
  -Drewrite.configLocation=https://raw.githubusercontent.com/spring-projects/spring-ai/refs/heads/main/src/rewrite/migrate-to-2-0-0-M3.yaml \
  -Drewrite.activeRecipes=org.springframework.ai.migration.M3MigrateMcpSpringTransports \
  -Dmaven.compiler.failOnError=false
```

::: warning
プロジェクトが `io.modelcontextprotocol.sdk:mcp-spring-webflux` または `mcp-spring-webmvc` を明示的な `<version>` **なし**で宣言している場合（バージョンが BOM 経由で管理されている場合）、Maven は `pom.xml` の解析を拒否し、レシピは実行されません。
まずそれらのファイルに事前パッチを適用してから、OpenRewrite を実行してください。
:::

```shell
# ステップ 1 – Maven がモジュールをロードできるように groupId を直接パッチ適用する
find . -name "pom.xml" -print0 \
  | xargs -0 perl -i -0pe \
    's{<groupId>io\.modelcontextprotocol\.sdk</groupId>(\s+)<artifactId>mcp-spring-webflux</artifactId>}{<groupId>org.springframework.ai</groupId>$1<artifactId>mcp-spring-webflux</artifactId>}g;
     s{<groupId>io\.modelcontextprotocol\.sdk</groupId>(\s+)<artifactId>mcp-spring-webmvc</artifactId>}{<groupId>org.springframework.ai</groupId>$1<artifactId>mcp-spring-webmvc</artifactId>}g'

# ステップ 2 – OpenRewrite を実行して Java のインポートと残りの POM 変更を移行する
mvn org.openrewrite.maven:rewrite-maven-plugin:6.32.0:run \
  -Drewrite.configLocation=https://raw.githubusercontent.com/spring-projects/spring-ai/refs/heads/main/src/rewrite/migrate-to-2-0-0-M3.yaml \
  -Drewrite.activeRecipes=org.springframework.ai.migration.M3MigrateMcpSpringTransports \
  -Dmaven.compiler.failOnError=false
```

すべての M3 移行を一度に実行するには、代わりにアンブレラレシピ `org.springframework.ai.migration.MigrateToSpringAI200M3` をアクティブにしてください。

### MCP クライアントカスタマイザー API の統合 {#_mcp_client_customizer_api_consolidated}

`McpAsyncClientCustomizer` および `McpSyncClientCustomizer` が削除され、単一のジェネリックインターフェース `McpClientCustomizer<B>` に統合されました。

#### 影響 {#_impact_41}

- `McpAsyncClientCustomizer` は存在しなくなりました。これを実装する Bean はコンパイルエラーになります。
- `McpSyncClientCustomizer` は存在しなくなりました。これを実装する Bean はコンパイルエラーになります。
- `McpSyncClientConfigurer` および `McpAsyncClientConfigurer` のコンストラクタは、従来の型固有のリストではなく `List<McpClientCustomizer<…>>` を受け入れるようになりました。
- HttpClient ベースのトランスポート自動設定（`SseHttpClientTransportAutoConfiguration`、`StreamableHttpHttpClientTransportAutoConfiguration`）において、SDK レベルの `McpSyncHttpClientRequestCustomizer` および `McpAsyncHttpClientRequestCustomizer` Bean は***適用されなくなりました***。
  トランスポートレベルのカスタマイズは、それぞれ `McpClientCustomizer<HttpClientSseClientTransport.Builder>` および `McpClientCustomizer<HttpClientStreamableHttpTransport.Builder>` を介して行われるようになります。

#### 移行 {#_migration_45}

カスタマイザー Bean を、必要なスペック（Spec）またはビルダー型でパラメータ化された新しいジェネリックインターフェースに置き換えます。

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

HttpClient トランスポートのカスタマイズ（以前は `McpSyncHttpClientRequestCustomizer` / `McpAsyncHttpClientRequestCustomizer` 経由で行われていたもの）の場合:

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

#### OpenRewrite による自動移行 {#_automated_migration_with_openrewrite_3}

提供されている OpenRewrite レシピを使用することで、インポートと型の変更を自動化できます。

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
4. その他のすべての使用箇所（戻り値の型、変数宣言、パラメータの型）を***書き換え***ます。

::: info
`McpSyncHttpClientRequestCustomizer` および `McpAsyncHttpClientRequestCustomizer` Bean は、トランスポート自動設定によって適用されなくなりました。
これらを `McpClientCustomizer<TransportBuilder>` へ移行するには手動の手順が必要です。ターゲットのビルダー型は、設定しているトランスポート（SSE か Streamable HTTP か）によって異なります。
:::

すべての M3 移行を一度に実行するには、代わりにアンブレラレシピ `org.springframework.ai.migration.MigrateToSpringAI200M3` をアクティブにしてください。

### MCP WebMvc トランスポートヘッダーの小文字への正規化 {#_mcp_webmvc_transport_headers_normalized_to_lowercase}

`WebMvcSseServerTransportProvider`、`WebMvcStatelessServerTransport`、および `WebMvcStreamableServerTransportProvider` において、`securityValidator.validateHeaders(headers)` に渡される `Map<String, List<String>>` のすべてのヘッダー名が***小文字***に正規化されるようになりました。

従来、ヘッダー名は元の HTTP の大文字小文字（例: `"Authorization"`、`"Content-Type"`）のまま渡されていましたが、常に小文字（例: `"authorization"`、`"content-type"`）になります。

#### 影響 {#_impact_42}

大文字小文字が混在した名前でヘッダーを検索するカスタムの `ServerTransportSecurityValidator` 実装では、ヘッダーの検索が暗黙的に失敗します。

#### 移行 {#_migration_46}

`ServerTransportSecurityValidator` 内のすべてのヘッダー名検索を、小文字のキーを使用するように更新します。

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

### ToolContext からの会話履歴の削除 {#_conversation_history_removed_from_toolcontext}

会話履歴が `ToolContext` に自動的に追加されなくなりました。
`TOOL_CALL_HISTORY` 定数および `getToolCallHistory()` メソッドは、`ToolContext` クラスから削除されました。

#### 影響 {#_impact_43}

- `ToolContext.TOOL_CALL_HISTORY` 定数が存在しなくなりました
- `ToolContext.getToolCallHistory()` メソッドが存在しなくなりました
- 会話履歴が `ToolContext` に自動的に設定されなくなりました

#### なぜこの変更が行われたのか？ {#_why_this_change}

1. ***メモリ効率***: 長い会話における際限のないメモリ消費の増大を防ぐため
2. ***関心の分離***: ツールは自身のパラメータに基づいて動作すべきであり、会話の状態を管理すべきではないため
3. ***アーキテクチャの統一***: 会話コンテキストはツールの実行内ではなく、Advisor（アドバイザー）レベルに属するため

#### 移行 {#_migration_47}

アプリケーションで会話履歴の管理が必要な場合は、`ToolCallingAdvisor` を使用してください。

**ToolCallingAdvisor による会話履歴の管理**

```java
ChatClient chatClient = ChatClient.builder()
    .defaultAdvisors(
        ToolCallingAdvisor.builder()
            .conversationHistoryEnabled(true)  // 完全な履歴（デフォルト）
            .build()
    )
    .build();
```

***ToolCallingAdvisor の仕組み:***

`ToolCallingAdvisor` は Advisor レベルで会話履歴を管理します。

- ***conversationHistoryEnabled=true***（デフォルト）: 完全な会話履歴が維持され、ツール呼び出しの反復間で LLM に送信されます。これにより、LLM は完全なコンテキストを考慮して結果を統合できます。
- ***conversationHistoryEnabled=false***: 最新のツールレスポンスのみが LLM に送信されます（ChatMemory アドバイザーが個別に履歴を管理している場合に役立ちます）。

***重要なポイント:*** 会話履歴は、**ツール**自身ではなく、**LLM** がコンテキストを理解しレスポンスを生成するために使用されます。
ツールが受け取るのは、自身の入力パラメータと明示的に提供されたカスタムコンテキストのみです。

***ツール内のカスタムコンテキスト:***

ツールにアプリケーション固有のカスタムデータを渡すための手段として、引き続き `ToolContext` を使用できます。

**ツールへのカスタムコンテキストの引き渡し**

```java
ChatResponse response = chatClient.prompt()
    .user("What's the weather in SF?")
    .toolContext(Map.of("userId", "user123", "apiKey", "secret"))
    .call()
    .chatResponse();
```

***処理の流れの例:***

1. ユーザーが質問: 「サンフランシスコ（SF）とロサンゼルス（LA）の天気は？」
2. LLM がツール呼び出しを要求: `getWeather(SF)` および `getWeather(LA)`
3. ツールは自身のパラメータのみを受け取って実行される（会話履歴は含まれない）
4. ToolCallingAdvisor がツールの実行結果と会話履歴を収集する
5. LLM がアドバイザーから会話コンテキストを受け取り、結果を統合する: 「SF の天気は 72°F、LA の天気は 85°F です」

LLM は ToolContext からではなく、Advisor チェーンを通じて会話全体を把握します。

#### モデル内部メソッドのアクセスレベルが private に変更 {#_the_access_level_of_model_internal_methods_changed_to_private}

- モデルクラス内のすべての `internalCall` および `internalStream` メソッドが `private` に変更されました。

##### 影響 {#_impact_44}

- `xxxModel.internalCall` または `xxxModel.internalStream` メソッドを直接呼び出すコードはコンパイルエラーになります。

##### 移行 {#_migration_48}

- `xxxModel.internalCall` の呼び出しをすべて `xxxModel.call` に置き換えます。
- `xxxModel.internalStream` の呼び出しをすべて `xxxModel.stream` に置き換えます。

  ```java
  // 変更前
  ChatResponse response = model.internalCall(prompt, previousChatResponse);
  Flux<ChatResponse> responseFlux = model.internalStream(prompt, previousChatResponse);

  // 変更後
  ChatResponse response = model.call(prompt);
  Flux<ChatResponse> responseFlux = model.stream(prompt);
  ```

### OpenSearch の依存関係のアップグレード {#_opensearch_dependencies_upgraded}

OpenSearch ベクトルストアの依存関係が新しいバージョンにアップグレードされました。

- ***OpenSearch Java Client***: `2.23.0` → `3.6.0`
- ***OpenSearch Testcontainers***: `2.0.1` → `4.1.0`

#### 背景 {#_background}

このアップグレードは、HttpClient5（`org.apache.httpcomponents.client5:httpclient5`）のバージョン 5.6 を使用する Spring Boot 4.1.x との互換性のために必要でした。
このバージョンの HttpClient には gzip コンテンツフォーマッターに関する互換性を損なう変更（破壊的変更）が含まれており、OpenSearch Java Client のアップグレードが必要となりました。
詳細については、[OpenSearch Java PR #1851](https://github.com/opensearch-project/opensearch-java/pull/1851) を参照してください。

#### 影響 {#_impact_45}

OpenSearch Java Client 3.x では、ネイティブの OpenSearch クライアントと直接やり取りするカスタムコードに影響を与える破壊的な API の変更が導入されています。

#### 移行 {#_migration_49}

Spring AI の `VectorStore` インターフェース経由で OpenSearch ベクトルストアを使用している場合、必要な対応はありません。
アップグレードの影響を受けることなくそのまま利用できます。

***Testcontainers クラス名の変更***: `OpensearchContainer` → `OpenSearchContainer`（適切なキャメルケースに変更）

Spring AI の内部実装は、これらの変更に対応するよう自動的に更新されています。

### AbstractFilterExpressionConverter: doSingleValue が abstract に変更 {#_abstractfilterexpressionconverter_dosinglevalue_is_now_abstract}

`AbstractFilterExpressionConverter`（ベクトルストアのフィルター式コンバーターで使用される）において、メソッド `doSingleValue(Object value, StringBuilder context)` が具象メソッドから抽象メソッドに変更されました。
`AbstractFilterExpressionConverter` を継承するカスタムのベクトルストア実装では、このメソッドを明示的に実装する必要があります。

#### 影響 {#_impact_46}

- `AbstractFilterExpressionConverter` を継承し、`doSingleValue()` をオーバーライドしていないカスタムの `FilterExpressionConverter` はコンパイルエラーになります。
- 実装では、単一のフィルター値（String、Number、Boolean、Date など）をターゲットの形式に変換し、提供された `StringBuilder` コンテキストに追加する必要があります。

#### 移行 {#_migration_50}

カスタムコンバーターで `doSingleValue(Object value, StringBuilder context)` を実装します。
提供されている静的ヘルパーメソッドを使用できます。

- ***JSON ベースのフィルター***（例: PostgreSQL JSONPath、Neo4j Cypher、Weaviate）: 値を適切なクォートとエスケープでシリアライズするために `emitJsonValue(Object value, StringBuilder context)` を使用します。
- ***Lucene ベースのフィルター***（例: Elasticsearch、OpenSearch、GemFire）: 文字列値には `emitLuceneString(String value, StringBuilder context)` を使用し、その他の型（数値、ブール値、日付）はストアのクエリ構文に従って処理します。
- ***その他の形式***: 独自のロジックを実装し、その結果を `context` に追加します。

::: info
フレームワークは `doSingleValue` を呼び出す前に値を正規化（例: ISO 日付文字列を `Date` に変換）するため、実装にはすでに正規化された値が渡されます。
標準のフロー外で式を構築する際に同じ正規化が必要な場合は、静的ヘルパー `normalizeDateString(Object)` を利用できます。
:::

### MongoDB Chat Memory のメッセージ順序の修正 {#_mongodb_chat_memory_message_ordering_fixed}

`MongoChatMemoryRepository` が、他のすべてのチャットメモリリポジトリ実装と同様に、メッセージが送信された順序（古い順から新しい順）で返すように修正されました。
以前は誤って逆順（新しい順から古い順）で返されていたため、LLM の会話の流れが損なわれていました。

#### 影響 {#_impact_47}

アプリケーションで `MongoChatMemoryRepository` を使用し、不正な順序に対する回避策（例: 取得後にメッセージを反転させるなど）を実装していた場合は、その回避策を削除する必要があります。

##### 移行 {#_migration_51}

MongoDB のチャットメモリから取得した後にメッセージの順序を反転させるコードをすべて削除します。

```java
// 変更前（バグに対する回避策あり）:
List<Message> messages = chatMemoryRepository.findByConversationId(conversationId);
Collections.reverse(messages); // この回避策を削除

// 変更後（正しい順序）:
List<Message> messages = chatMemoryRepository.findByConversationId(conversationId);
// メッセージが時系列順に正しく並ぶようになります
```

すべてのチャットメモリリポジトリは、LLM の会話履歴で想定される形式である、送信された順序（古い順から新しい順）で一貫してメッセージを返すようになりました。

### 開発時サービス {#_development_time_services}

- MongoDB Atlas に対する Docker Compose および Testcontainers のサポートは、Spring Boot MongoDB モジュールによってネイティブに提供されるようになりました。
  移行は透過的であり、コードの変更は不要です。
  依存関係に関しては、`org.springframework.ai:spring-ai-spring-boot-testcontainers` をインポートする必要はなくなりました。
  `org.springframework.boot:spring-boot-testcontainers` への依存関係があれば十分です。

### デフォルトの Temperature 設定の削除 {#_default_temperature_configuration_removed}

Spring AI は、チャットモデルの自動設定プロパティに対してデフォルトの temperature 値を提供しなくなりました。
以前は、Spring AI はほとんどのチャットモデルに対してデフォルトの temperature を `0.7` に設定していました。
このデフォルト値は削除され、各 AI プロバイダーネイティブのデフォルト temperature が使用されるようになりました。

#### 影響 {#_impact_48}

アプリケーションで temperature 値を明示的に設定せず、Spring AI のデフォルト値である `0.7` に依存していた場合、アップグレード後に動作の違いに気づく可能性があります。
実際のデフォルト値は各 AI プロバイダーの API によって決定されるようになり、以下のようにプロバイダーごとに異なる場合があります。

- 一部のプロバイダーのデフォルトは `1.0`
- 一部のプロバイダーのデフォルトは `0.7`
- 一部のプロバイダーにはモデル固有のデフォルトが存在

#### 移行 {#_migration_52}

従来の動作を維持したい場合は、設定で明示的に temperature を指定してください。

```properties
# OpenAI の例
spring.ai.openai.chat.temperature=0.7

# Spring AI 2.1.0 より前の Anthropic のみ。2.1.0 にアップグレードする場合はこのプロパティを削除してください。
spring.ai.anthropic.chat.temperature=0.7

# Azure OpenAI の例
spring.ai.azure.openai.chat.temperature=0.7
```

または、リクエスト構築時にプログラムで指定します。

```java
ChatResponse response = chatModel.call(
    new Prompt("Your prompt here",
        OpenAiChatOptions.builder()
            .temperature(0.7)
            .build()));
```