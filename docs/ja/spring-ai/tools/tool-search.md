# ツール検索ツール（Tool Search Tool）

AIエージェントがSlack、GitHub、Jira、MCPサーバーなどのより多くのサービスに接続するにつれて、ツールライブラリは急速に増大します。
一般的なマルチサーバー構成では、会話が始まる前であっても簡単に50以上のツールが集約され、***55,000以上のトークン***を消費してしまうことがあります。
また、モデルが類似した名前を持つ30以上のツールに直面すると、ツールの選択精度も低下します。

`ToolSearchToolCallingAdvisor`は、デフォルトの`ToolCallingAdvisor`を**段階的ツール開示（progressive tool disclosure）**パターンの実装に置き換えることで、この問題を解決します。ツールの定義を事前にすべて送信するのではなく、オンデマンドで段階的にモデルへ開示します。
OpenAI、Anthropic、Geminiを対象としたベンチマークでは、大規模なツールカタログへのアクセスを維持しながら***34〜64%のトークン削減***が示されています。測定結果や手法の詳細については、[Smart Tool Selectionのブログ記事](https://spring.io/blog/2025/12/11/spring-ai-tool-search-tools-tzolov)を参照してください。

このページでは、アドバイザー、その`ToolIndex`ストラテジー、設定、およびSpring Boot自動設定に関するリファレンスを提供します。
ツール呼び出しアーキテクチャ全体におけるこのアドバイザーの概念的な位置付けについては、[数百のツールへのスケーリング](./index.md#scaling-to-hundreds-of-tools)を参照してください。

## 動作の仕組み {#how-it-works}

![Tool Search Tool Calling Flow](/spring-ai/tools/spring-ai-tool-search-tool-calling-flow.png)

`ToolSearchToolCallingAdvisor`は`ToolCallingAdvisor`を拡張し、ループの初期化フックおよびイテレーションごとのフックをオーバーライドします。
ランタイムフローは以下のとおりです。

1. ***インデックス作成（Indexing）*** — リクエストのツールは、セッションごとに一度だけ、設定された`ToolIndex`にインデックスされます。ツールのセットが変更された場合にのみ、再インデックスされます。
   ***モデルにはツールの定義は一切送信されません。***
2. ***初期リクエスト（Initial request）*** — LLMへの最初のリクエストには、組み込みの`toolSearchTool`定義のみが含まれます。
3. ***検出呼び出し（Discovery call）*** — モデルが機能を必要とするとき、自然言語クエリを使用して`toolSearchTool`を呼び出します。
4. ***検索と展開（Search & expand）*** — `ToolIndex`が一致するツールを検索し、その定義が次のリクエストのツールセットに追加されます。
5. ***ツール呼び出し（Tool invocation）*** — 関連する定義を受け取ったモデルは、通常のツール呼び出しを発行します。
6. ***ツール実行（Tool execution）*** — `ToolCallingManager`が検出されたツールを実行し、その結果を返します。
7. ***レスポンス（Response）*** — モデルはツールの実行結果を使用して最終的な回答を生成します。

インデックスされたツールセットのスコープはセッション単位です（[セッションスコープ](#session-scoping)を参照）。並行する会話ではインデックスが分離されます。

## 使用すべきタイミング {#when-to-use}

***適しているケース:***

- `ChatClient`に10個以上のツールが登録されている。
- ツールの定義がリクエストごとに10K以上のトークンを消費している。
- 集約されたツールカタログが大規模になるマルチサーバーMCP構成。
- 大規模なツールセットによるツール選択精度の低下が発生している。

***デフォルトの`ToolCallingAdvisor`を使い続けるべきケース:***

- ツールライブラリが小規模（10個未満のツール）。
- すべてのツールが各セッションで頻繁に使用される。
- ツールの定義が非常にコンパクトである（検索のためのラウンドトリップがトークン節約のメリットを上回ってしまう）。

## インストール {#installation}

最もシンプルな構成（Luceneと自動設定を含む）には、Spring Bootスターターを使用します。

::: code-group

```xml [Maven]
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-tool-search-advisor</artifactId>
</dependency>
```

```gradle [Gradle]
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-tool-search-advisor'
}
```

:::

手動で設定する場合は、ライブラリを直接使用します。

::: code-group

```xml [Maven]
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-tool-search-advisor</artifactId>
</dependency>
```

```gradle [Gradle]
dependencies {
    implementation 'org.springframework.ai:spring-ai-tool-search-advisor'
}
```

:::

## クイックスタート {#quick-start}

最も手軽な方法は自動設定を使用することです。後述の[Spring Boot 自動設定](#spring-boot-auto-configuration)を参照してください。
手動で接続する場合は以下のようになります。

```java
// 1. ToolIndexを設定（セマンティック、キーワード、または正規表現）
@Bean
ToolIndex toolIndex(VectorStore vectorStore) {
    return new VectorToolIndex(vectorStore);
}

// 2. アドバイザーを構築
var toolSearchAdvisor = ToolSearchToolCallingAdvisor.builder()
    .toolIndex(toolIndex)
    .maxResults(5)
    .build();

// 3. ChatClientに登録 — ツールはインデックスされますが、事前にLLMへ送信されることはありません
ChatClient chatClient = ChatClient.builder(chatModel)
    .defaultTools(new MyTools())
    .defaultAdvisors(toolSearchAdvisor)
    .build();

// 4. リクエストを実行 — アドバイザーコンテキストを介してセッションIDを提供
String answer = chatClient.prompt("Help me plan what to wear today in Amsterdam")
    .advisors(a -> a.param(MemoryAdvisor.CONVERSATION_ID, "user-42-session"))
    .call()
    .content();
```

## セッションスコープ {#session-scoping}

`ToolSearchToolCallingAdvisor`は、ツールを***セッション単位***でインデックスします。
セッションIDによって、リクエストがどのツールインデックスを参照するかが決定されます。これにより、マルチテナントやマルチ会話の分離が可能になります。

呼び出し元は、すべてのリクエストでセッションIDを提供する必要があります。
デフォルトでは、アドバイザーはアドバイザーコンテキストの`MemoryAdvisor.CONVERSATION_ID`キーからセッションIDを読み取ります。

```java
chatClient.prompt()
    .advisors(a -> a.param(MemoryAdvisor.CONVERSATION_ID, "user-42-session"))
    .user("...")
    .call()
    .content();
```

アプリケーションがすでに別のキー（例: `tenantId`や`userId`）でセッション識別子を渡している場合は、`sessionIdKeyName(…)`（または対応するプロパティ）を使用して参照キーを変更できます。

```java
var advisor = ToolSearchToolCallingAdvisor.builder()
    .toolIndex(toolIndex)
    .sessionIdKeyName("tenantId")
    .build();
```

::: info
会話IDを持つメモリアドバイザー（`SessionAdvisors`を使用する標準パターン、または非推奨の`MessageChatMemoryAdvisor`）が設定されている場合、コンテキストにはすでに同じキーが存在するため、メモリ設定のおかげでセッションスコープを追加設定なしで利用できます。
:::

## 検索ストラテジー {#search-strategies}

`ToolIndex`インターフェースは検索実装を抽象化します。
標準で4つのストラテジーが提供されています。

| ストラテジー | 実装 | 最適な用途 |
| --- | --- | --- |
| ***セマンティック（Semantic）*** | `VectorToolIndex` | 自然言語クエリ、あいまい一致、新しい言い回し — 呼び出し元がツール名ではなく必要なものを説明する場合 |
| ***キーワード（Keyword）*** | `LuceneToolIndex` | 完全一致、高速な取得、既知の語彙 |
| ***正規表現（Regex）*** | `RegexToolIndex` | クエリ内の単語をツール名および説明と照合。依存関係のない軽量なデフォルト |
| ***ディシジョン（Decision）*** | `DecisionToolIndex` | 自然言語リクエストから適切なツールを選択し、該当するものがない場合は選択しない。`DecisionModel`が必要 |

### `VectorToolIndex` (セマンティック) {#vector-tool-index}

埋め込みベースの類似度検索を使用します。
呼び出し元が必要なものを自然言語で説明する場合に最適です。

```java
@Bean
ToolIndex vectorToolIndex(VectorStore vectorStore) {
    return new VectorToolIndex(vectorStore);
}
```

`VectorStore`のBean（例: `spring-ai-starter-vector-store-pgvector`経由など）が必要です。
インデックス作成時にツールの説明が埋め込まれ（名前はメタデータとして保存）、一致するには0.2以上の類似度が必要です。`toolSearchTool`からのクエリが埋め込まれ、上位K件の一致が返されます。

### `LuceneToolIndex` (キーワード) {#lucene-tool-index}

キーワードベースの検索にApache Luceneを使用します。
高速で、埋め込みモデルは不要です。

```java
@Bean
ToolIndex luceneToolIndex() {
    return new LuceneToolIndex();          // デフォルトの最小スコア 0.25
    // return new LuceneToolIndex(0.4f);   // カスタム最小スコア閾値
}
```

最小スコア閾値未満のヒットは通知なく除外されます。
より厳密に絞り込むには閾値を上げ、より寛容にするには閾値を下げます。

### `RegexToolIndex` (パターン) {#regex-tool-index}

検索クエリを単語に分割し、ストップワードを除去した上で、大文字と小文字を区別せずにツール名と説明内の単語を照合します（ツール名の一致の方が高い重み付けがされます）。
追加の依存関係はありません。

```java
@Bean
ToolIndex regexToolIndex() {
    return new RegexToolIndex();
}
```

明示的な`tool-index-type`が設定されていない場合のデフォルトのインデックスです。

### `DecisionToolIndex` (ディシジョン) {#decision-tool-index}

キーワードや埋め込みの照合を行う代わりに、[ディシジョンモデル](../models/decision.md)を使用してリクエストに適合するツールを選択します。
リクエストとツールの説明との間で共有される単語が少ない場合や、間違ったツールを返すよりも何も返さない方がよい場合に最適です。

キーワードインデックスやベクトルインデックスは、リクエストを処理できるツールが1つもない場合でも、常に最も近い一致を返します。
一方、`DecisionToolIndex`は何も返さないことが可能です。
検索ごとに、1回の呼び出しでモデルに2つの質問を行います。

- どのツールがリクエストに最も適合するか？
- リクエストに適合するツールがそもそも存在するか？

モデルが2つ目の質問に対して持つ確信度が適用可能性閾値（applicability threshold）を下回る場合、検索はツールを返しません。

```java
@Bean
ToolIndex decisionToolIndex(DecisionModel decisionModel) {
    return DecisionToolIndex.builder(decisionModel)
            .applicabilityThreshold(0.5)   // 何らかのツールが適合するとモデルが確信している必要がある度合い
            .minimumRelevance(0.0)         // これより低い確率のツールを除外
            .build();
}
```

| ビルダーメソッド | デフォルト | 説明 |
| --- | --- | --- |
| `applicabilityThreshold(double)` | `0.5` | 少なくとも1つのツールが適合するとモデルがどれだけ確信している必要があるか。これを下回ると、ツールは返されません。間違ったツールを呼び出すことが何も呼び出さないことよりも悪い場合に引き上げます。 |
| `minimumRelevance(double)` | `0.0` | ツールが返されるために必要な最低確率。0の場合、モデルが0より大きい確率を割り当てたすべてのツールが返されます。 |
| `options(DecisionOptions)` | モデルのデフォルト | モデル名など、モデルへの各呼び出しで送信されるオプション。 |

返される各ツールには、モデルが付与した確率が`relevanceScore()`として設定されます。
モデルが選択したツールが先頭になり、その確率が`minimumRelevance`を下回らない限り返されます。
他のツールは確率順に続き、確率が0より大きいツールのみが返されます。
そのため、明確なリクエストでは、デフォルトで10である`maxResults`よりも少ないツールが返されることがよくあります。

例えば、「Acme Corpの先月分を請求して」というリクエストは、ツールと単語を共有していなくても`createInvoice`を検索できますが、「ペルーの首都はどこ？」というリクエストではツールは返されません。

注意点がいくつかあります。

- リクエストに`categoryFilter`がある場合、名前または説明にそれが含まれるツールに検索が制限されます。一致するツールがない場合は無視されます。
- セッションにツールが1つしかない場合、モデルにはそのツールが適合するかどうかのみが尋ねられ、その確率がスコアになります。
- 不明または空のセッションの場合、モデルを呼び出さずにツールを返しません。
- モデルが回答を拒否した場合、ツールは返されません。

検索ごとに、セッション内のすべてのツールがモデルに送信されます。
これは数十個のツールではうまく機能しますが、ツールを追加するにつれてプロンプトが肥大化します。
数百個のツールを扱う場合は、まず`VectorToolIndex`などの低コストなインデックスで候補を絞り込み、その候補の中から`DecisionToolIndex`に選択させてください。

## 設定 {#configuration}

`ToolSearchToolCallingAdvisor.Builder`は`ToolCallingAdvisor.Builder`を拡張し、検索固有のオプションを追加します。
継承される設定については、[ToolCallingAdvisor ビルダーオプション](./tool-calling-advisor.md#builder-options)を参照してください。

| オプション | 説明 | デフォルト |
| --- | --- | --- |
| `toolIndex(ToolIndex)` | 使用する検索実装。 | ***必須*** |
| `maxResults(Integer)` | `toolSearchTool`呼び出しごとに返されるツール参照の最大数。`null`の場合、モデルが制限を渡すことができます。モデルが指定しない場合、インデックスは最大10個を返します。 | `null` |
| `systemMessageSuffix(String)` | `toolSearchTool`の使用方法をモデルに指示するためにシステムメッセージに追加されるカスタムプロンプトサフィックス。 | 組み込みテンプレート（`DEFAULT_SYSTEM_PROMPT_SUFFIX.md`を参照） |
| `referenceToolNameAccumulation(boolean)` | `true`の場合、過去のすべての`toolSearchTool`呼び出しで検出されたツール名が累積されて注入されます。`false`の場合、直近のターンの結果のみが使用されます（そのターン内のすべての並行`toolSearchTool`呼び出しを含む）。 | `true` |
| `sessionIdKeyName(String)` | 会話/セッションIDを検索するために使用されるアドバイザーコンテキストキー。 | `MemoryAdvisor.CONVERSATION_ID` |
| `evictionStrategy(ToolIndexEvictionStrategy)` | セッションツールインデックスを解放するタイミングを決定します。[インデックスの退避](#index-eviction)を参照してください。 | `LruEvictionStrategy(1000)` |

## `ToolIndex` API {#tool-index-api}

`ToolIndex`インターフェースおよびその関連タイプ（`ToolSearchRequest`、`ToolSearchResponse`、`ToolReference`）は、`spring-ai-tool-search-tool`モジュールの`org.springframework.ai.tool.toolsearch`配下に配置されています。
組み込みの実装（`LuceneToolIndex`、`VectorToolIndex`、`RegexToolIndex`、`DecisionToolIndex`）もこのモジュールに含まれています。

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-tool-search-tool</artifactId>
</dependency>
```

```java
public interface ToolIndex {

    void indexTool(String sessionId, ToolReference toolReference);

    /** デフォルト実装はindexToolをループします。 */
    default void indexTools(String sessionId, List<ToolReference> toolReferences) { ... }

    ToolSearchResponse search(ToolSearchRequest request);

    void clearIndex(String sessionId);
}
```

すべての操作は`sessionId`によってスコープされます。
カスタムの検索ストラテジー（例えば、ロールベースのフィルタリングを備えたデータベース管理のカタログや、キャッシュされたリモートツールレジストリなど）が必要な場合は、`ToolIndex`を直接実装してください。

## インデックスの退避（Eviction） {#index-eviction}

セッションごとのツールインデックスはメモリを消費します。
`ToolIndexEvictionStrategy`は、それらをいつ解放するかを決定します。

デフォルト（`LruEvictionStrategy(1000)`）では、最大1,000個のアクティブなセッションが保持され、上限を超えると最も使用頻度の低い（LRU）セッションが退避されます。
ログアウト時などにセッションを明示的に解放するには、`advisor.evictSession(sessionId)`を呼び出します。

退避の評価はリクエストごとに遅延評価されるため、バックグラウンドスレッドは不要です。

5つの組み込みストラテジーが用意されています。

| ストラテジー | 動作 |
| --- | --- |
| `LruEvictionStrategy(maxSessions)` (***デフォルト***) | アクティブなセッション数が`maxSessions`を超えると、最も使用頻度の低いセッションを退避します。 |
| `NeverEvictStrategy.INSTANCE` | 自動的に退避しません。`evictSession()`が明示的に呼び出されるまでインデックスは保持されます。 |
| `AlwaysEvictStrategy.INSTANCE` | 各リクエストの前にセッションのインデックスをクリアし、ターンごとに完全な再インデックスを強制します。テスト時や、リクエストごとにツールセットが変更される場合に便利です。 |
| `TtlEvictionStrategy(duration)` | 最終アクセス時間が指定されたTTLを超えたセッションを退避します。 |
| `CompositeEvictionStrategy(strategies…)` | 複数のストラテジーに委任します。いずれかの委任先が要求した場合にセッションを退避します。 |

```java
// デフォルト: 1000セッションのLRU上限 — 設定は不要
var advisor = ToolSearchToolCallingAdvisor.builder()
    .toolIndex(toolIndex)
    .build();

// 退避しない — セッションの有効期間を自分で管理
var advisor = ToolSearchToolCallingAdvisor.builder()
    .toolIndex(toolIndex)
    .evictionStrategy(NeverEvictStrategy.INSTANCE)
    .build();

// 常に退避 — リクエストごとに再インデックス（テストに便利）
var advisor = ToolSearchToolCallingAdvisor.builder()
    .toolIndex(toolIndex)
    .evictionStrategy(AlwaysEvictStrategy.INSTANCE)
    .build();

// カスタム上限を指定したLRU
var advisor = ToolSearchToolCallingAdvisor.builder()
    .toolIndex(toolIndex)
    .evictionStrategy(new LruEvictionStrategy(200))
    .build();

// 30分以上アイドル状態のセッションを退避
var advisor = ToolSearchToolCallingAdvisor.builder()
    .toolIndex(toolIndex)
    .evictionStrategy(new TtlEvictionStrategy(Duration.ofMinutes(30)))
    .build();

// 組み合わせ: TTL + LRU上限
var advisor = ToolSearchToolCallingAdvisor.builder()
    .toolIndex(toolIndex)
    .evictionStrategy(new CompositeEvictionStrategy(
        new TtlEvictionStrategy(Duration.ofMinutes(30)),
        new LruEvictionStrategy(200)))
    .build();
```

## Spring Boot 自動設定 {#spring-boot-auto-configuration}

`spring-ai-starter-tool-search-advisor`スターターを使用すると、ボイラープレートコードなしでセットアップできます。
単一のプロパティで有効化できます。

```properties
spring.ai.chat.client.tool-search-advisor.enabled=true
```

有効にすると、自動設定によって以下が行われます。

- `ToolCallingAdvisor.Builder<?>`型の`ToolSearchToolCallingAdvisor.Builder` Beanを登録します。
  デフォルトビルダーの`@ConditionalOnMissingBean`ガードにより、デフォルトの`ToolCallingAdvisor`が透過的に置き換えられます。そのため、`ChatClient`のコードを変更する必要はありません。
  基盤となるメカニズムについては、[カスタムToolAdvisor: 自動設定の統合](./loop.md#custom-tool-advisor-autoconfig)を参照してください。
- アプリケーションが明示的に宣言していない限り、`ToolIndex` Beanを自動登録します。

### `ToolIndex` の自動選択 {#tool-index-auto-selection}

実装を選択するには、`spring.ai.chat.client.tool-search-advisor.tool-index-type`を設定します。

| 値 | 実装 | 必要要件 |
| --- | --- | --- |
| `regex` (***デフォルト***) | `RegexToolIndex` | 追加の依存関係なし |
| `lucene` | `LuceneToolIndex` | クラスパス上に`org.apache.lucene:lucene-core`が存在すること（スターターに同梱） |
| `vector` | `VectorToolIndex` | アプリケーションコンテキストに`VectorStore` Beanが存在すること |
| `decision` | `DecisionToolIndex` | アプリケーションコンテキストに`DecisionModel` Beanが存在すること |

アプリケーションによって宣言されたカスタム`ToolIndex` Beanは常に優先されます。`@ConditionalOnMissingBean`により、自動設定されたものはスキップされます。

### 設定プロパティリファレンス {#properties-reference}

| プロパティ | 説明 | デフォルト |
| --- | --- | --- |
| `spring.ai.chat.client.tool-search-advisor.enabled` | アドバイザーを有効化します。`true`の場合、デフォルトの`ToolCallingAdvisor`を置き換えます。 | `false` |
| `spring.ai.chat.client.tool-search-advisor.tool-index-type` | `ToolIndex`の実装: `regex`、`lucene`、`vector`、または`decision`。 | `regex` |
| `spring.ai.chat.client.tool-search-advisor.max-results` | 検索呼び出しごとに返されるツール参照の最大数。`null`の場合は組み込みのデフォルト値が使用されます。 | `null` |
| `spring.ai.chat.client.tool-search-advisor.system-message-suffix` | システムメッセージに追加されるカスタムプロンプトサフィックス。`null`の場合は組み込みテンプレートが使用されます。 | `null` |
| `spring.ai.chat.client.tool-search-advisor.reference-tool-name-accumulation` | `true`の場合、すべての検索ターンにわたってツール名を累積します。`false`の場合、直近のターン（その中のすべての並行呼び出しを含む）のみを保持します。 | `true` |
| `spring.ai.chat.client.tool-search-advisor.session-id-key-name` | 会話/セッションIDを保持するアドバイザーコンテキストキー。 | `chat_memory_conversation_id` |
| `spring.ai.chat.client.tool-search-advisor.advisor-order` | アドバイザーチェーンにおけるこのアドバイザーの順序。 | `HIGHEST_PRECEDENCE + 300` |
| `spring.ai.chat.client.tool-search-advisor.eviction.lru-max-sessions` | LRU退避ストラテジーによって保持されるアクティブセッションの最大数。 | `1000` |
| `spring.ai.chat.client.tool-search-advisor.eviction.ttl` | アイドルセッションのTTL。設定すると、LRU+TTLの複合ストラテジーが使用されます。`java.time.Duration`文字列（例: `30m`、`1h`）を受け入れます。 | `null` |
| `spring.ai.chat.client.tool-search-advisor.lucene.min-score-threshold` | ヒットを含めるための最小Luceneスコア。`tool-index-type=lucene`の場合に適用されます。 | `0.25` |
| `spring.ai.chat.client.tool-search-advisor.decision.applicability-threshold` | ツールが返される前に、少なくとも1つのツールが適合するとディシジョンモデルが確信している必要がある度合い。`tool-index-type=decision`の場合に適用されます。 | `0.5` |
| `spring.ai.chat.client.tool-search-advisor.decision.minimum-relevance` | ツールが返されるために必要な最低確率。`tool-index-type=decision`の場合に適用されます。 | `0.0` |

### 設定例 {#example-configurations}

***カスタム閾値とTTL退避を備過したLucene:***

```properties
spring.ai.chat.client.tool-search-advisor.enabled=true
spring.ai.chat.client.tool-search-advisor.tool-index-type=lucene
spring.ai.chat.client.tool-search-advisor.lucene.min-score-threshold=0.4
spring.ai.chat.client.tool-search-advisor.eviction.ttl=30m
```

***ベクトル検索（`VectorStore` Beanが必要）:***

```properties
spring.ai.chat.client.tool-search-advisor.enabled=true
spring.ai.chat.client.tool-search-advisor.tool-index-type=vector
```

***適合するツールがあるとモデルが確信している場合にのみツールを返すディシジョンインデックス（`DecisionModel` Beanが必要）:***

```properties
spring.ai.chat.client.tool-search-advisor.enabled=true
spring.ai.chat.client.tool-search-advisor.tool-index-type=decision
spring.ai.chat.client.tool-search-advisor.decision.applicability-threshold=0.7
```

***マルチテナント展開用のカスタムセッションIDキー:***

```properties
spring.ai.chat.client.tool-search-advisor.enabled=true
spring.ai.chat.client.tool-search-advisor.tool-index-type=vector
spring.ai.chat.client.tool-search-advisor.session-id-key-name=tenantId
```

## 関連情報 {#see-also}

- [ツール呼び出し: 数百のツールへのスケーリング](./index.md#scaling-to-hundreds-of-tools) — 概念の概要
- [ToolCallingAdvisor](./tool-calling-advisor.md) — 基底クラスおよび継承されるビルダーオプション
- [ツール呼び出しの確認: ツール検索ツール](./confirmation.md#tool-search) — 人間の確認が必要な開示されたツールでの一時停止
- [Smart Tool Selection: 34–64% Token Savings](https://spring.io/blog/2025/12/11/spring-ai-tool-search-tools-tzolov) (2025年12月) — ベンチマークと手法
- [動的ツール検出ガイド](./tool-search-guide.md) — 実践例