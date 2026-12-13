# Tool Search Tool

AIエージェントがSlack、GitHub、Jira、MCPサーバーなどのより多くのサービスと接続するにつれて、ツールライブラリは急速に肥大化します。一般的なマルチサーバー環境では、会話が始まる前に50個以上のツールが集約され、容易に***55,000トークン以上***を消費することがあります。また、モデルが類似した名前を持つ30個以上のツールに直面すると、ツールの選択精度も低下します。

`ToolSearchToolCallingAdvisor`は、デフォルトの`ToolCallingAdvisor`を**プログレッシブツール開示（progressive tool disclosure）**パターンの実装に置き換えることでこの問題を解決します。ツールの定義を事前にすべて送信するのではなく、オンデマンドで段階的にモデルへ開示します。OpenAI、Anthropic、Geminiでのベンチマークでは、大規模なツールカタログへのアクセスを維持しつつ***34〜64%のトークン削減***が示されています。測定結果や手法の詳細については、[Smart Tool Selectionのブログ記事](https://spring.io/blog/2025/12/11/spring-ai-tool-search-tools-tzolov)を参照してください。

このページは、このAdvisor、その`ToolIndex`戦略、設定、およびSpring Bootの自動構成（Auto-configuration）に関するリファレンスです。より広範なツール呼び出しアーキテクチャにおけるこのAdvisorの概念的な位置づけについては、[数百のツールへのスケーリング](./tools.md#scaling-to-hundreds-of-tools)を参照してください。

## 動作の仕組み {#how-it-works}

![Tool Search Tool Calling Flow](/spring-ai/tools/spring-ai-tool-search-tool-calling-flow.png)

`ToolSearchToolCallingAdvisor`は`ToolCallingAdvisor`を継承し、ループの初期化およびイテレーションごとのフックをオーバーライドします。ランタイムのフローは以下のとおりです。

1. ***インデックス作成*** — セッション開始時に、登録されているすべてのツールが設定された`ToolIndex`にインデックスされます。***この時点では、モデルにツールの定義は送信されません。***
2. ***初期リクエスト*** — LLMへの最初のリクエストには、組み込みの`toolSearchTool`の定義のみが含まれます。
3. ***検出呼び出し*** — モデルは特定の機能が必要になると、自然言語のクエリを指定して`toolSearchTool`を呼び出します。
4. ***検索と展開*** — `ToolIndex`が一致するツールを検索し、次のイテレーションに向けてそのツールの定義が会話に追加されます。
5. ***ツール呼び出し*** — 関連する定義を受け取ったモデルは、通常のツール呼び出しを発行します。
6. ***ツール実行*** — `ToolCallingManager`が検出されたツールを実行し、その結果を返します。
7. ***レスポンス*** — モデルはツールの実行結果を使用して最終的な回答を生成します。

インデックスされたツールセットはセッションごとにスコープされます（[セッションスコープ](#session-scoping)を参照）。同時並行の会話はそれぞれ隔離されたインデックスを持ちます。

## 使用すべきケース {#when-to-use}

***適しているケース:***

- `ChatClient`に10個以上のツールが登録されている。
- ツールの定義がリクエストごとに10K以上のトークンを消費している。
- 集約されたツールカタログが大規模になるマルチサーバーMCP構成。
- 大規模なツールセットによってツールの選択精度に問題が生じている兆候がある。

***デフォルトの`ToolCallingAdvisor`をそのまま使用すべきケース:***

- ツールライブラリが小規模である（10個未満）。
- すべてのツールがすべてのセッションで頻繁に使用される。
- ツールの定義が非常にコンパクトである（検索のラウンドトリップによるオーバーヘッドがトークン削減のメリットを上回ってしまう）。

## インストール {#installation}

最もシンプルなセットアップには、Spring Boot Starterを使用します（Luceneと自動構成が含まれます）。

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

または、手動設定のためにライブラリを直接使用します。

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

最も簡単な方法は自動構成を利用することです。後述の[Spring Bootの自動構成](#spring-boot-auto-configuration)を参照してください。手動で構成する場合は以下のようになります。

```java
// 1. ToolIndexを設定（セマンティック、キーワード、または正規表現）
@Bean
ToolIndex toolIndex(VectorStore vectorStore) {
    return new VectorToolIndex(vectorStore);
}

// 2. Advisorをビルド
var toolSearchAdvisor = ToolSearchToolCallingAdvisor.builder()
    .toolIndex(toolIndex)
    .maxResults(5)
    .build();

// 3. ChatClientに登録 — ツールはインデックスされますが、事前にLLMへ送信されることはありません
ChatClient chatClient = ChatClient.builder(chatModel)
    .defaultTools(new MyTools())
    .defaultAdvisors(toolSearchAdvisor)
    .build();

// 4. リクエストを実行 — Advisorコンテキスト経由でセッションIDを提供
String answer = chatClient.prompt("Help me plan what to wear today in Amsterdam")
    .advisors(a -> a.param(MemoryAdvisor.CONVERSATION_ID, "user-42-session"))
    .call()
    .content();
```

## セッションスコープ {#session-scoping}

`ToolSearchToolCallingAdvisor`はツールを***セッションごと***にインデックスします。セッションIDによってリクエストがどのツールインデックスを参照するかが決定され、これによりマルチテナントやマルチ会話の分離が可能になります。

呼び出し元は、すべてのリクエストでセッションIDを指定する必要があります。デフォルトでは、Advisorは`MemoryAdvisor.CONVERSATION_ID`キーの下にあるAdvisorコンテキストからセッションIDを読み取ります。

```java
chatClient.prompt()
    .advisors(a -> a.param(MemoryAdvisor.CONVERSATION_ID, "user-42-session"))
    .user("...")
    .call()
    .content();
```

アプリケーションがすでに別のキー（例: `tenantId`や`userId`）でセッション識別子を渡している場合は、`sessionIdKeyName(…)`（または対応するプロパティ）を使用して検索キーを変更してください。

```java
var advisor = ToolSearchToolCallingAdvisor.builder()
    .toolIndex(toolIndex)
    .sessionIdKeyName("tenantId")
    .build();
```

::: info
会話IDを持つメモリAdvisorが設定されている場合（`SessionAdvisors`を使用する標準的なパターン、または非推奨の`MessageChatMemoryAdvisor`）、同じキーがすでにコンテキスト内に存在するため、メモリ設定のおかげでセッションスコープを「追加の手間なしで」利用できます。
:::

## 検索戦略 {#search-strategies}

`ToolIndex`インターフェースは検索の実装を抽象化します。標準で4つの戦略が提供されています。

| 戦略 | 実装 | 最適な用途 |
| --- | --- | --- |
| ***セマンティック (Semantic)*** | `VectorToolIndex` | 自然言語クエリ、あいまい一致、新しい言い回し — 呼び出し元がツールの名前ではなく、必要な機能を言葉で説明する場合 |
| ***キーワード (Keyword)*** | `LuceneToolIndex` | 完全一致の用語マッチング、高速な検索、既知の語彙 |
| ***正規表現 (Regex)*** | `RegexToolIndex` | ツール名のパターン（例: `get_*_data`）。依存関係のない軽量なデフォルト |
| ***デシジョン (Decision)*** | `DecisionToolIndex` | 自然言語のリクエストから適切なツールを選択し、該当するものがない場合は選択しない。`DecisionModel`が必要 |

### `VectorToolIndex`（セマンティック） {#vector-tool-index}

埋め込み（Embedding）ベースの類似度検索を使用します。呼び出し元が必要な機能を自然言語で記述する場合に最適です。

```java
@Bean
ToolIndex vectorToolIndex(VectorStore vectorStore) {
    return new VectorToolIndex(vectorStore);
}
```

`VectorStore` Bean（例: `spring-ai-starter-vector-store-pgvector`経由）が必要です。インデックス作成時にツールの名前と説明がベクトル化され、`toolSearchTool`からのクエリがベクトル化されて上位K件の一致が返されます。

### `LuceneToolIndex`（キーワード） {#lucene-tool-index}

キーワードベースの検索にApache Luceneを使用します。高速で、埋め込みモデルを必要としません。

```java
@Bean
ToolIndex luceneToolIndex() {
    return new LuceneToolIndex();          // デフォルトの最小スコアは0.25
    // return new LuceneToolIndex(0.4f);   // カスタムの最小スコアしきい値
}
```

最小スコアのしきい値を下回るヒットは自動的に除外されます。より厳密に絞り込むにはしきい値を上げ、より許容度を高めるには下げてください。

### `RegexToolIndex`（パターン） {#regex-tool-index}

ツール名に対する正規表現パターンマッチングを使用します。ツール名が厳格な命名規則（例: `get_*`、`***database***`）に従っている場合に役立ちます。追加の依存関係は不要です。

```java
@Bean
ToolIndex regexToolIndex() {
    return new RegexToolIndex();
}
```

明示的な`tool-index-type`が設定されていない場合のデフォルトのインデックスです。

### `DecisionToolIndex`（デシジョン） {#decision-tool-index}

キーワードや埋め込みの一致に頼るのではなく、[デシジョンモデル（Decision Model）](../decision.md)を使用してリクエストに適合するツールを選択します。
リクエストとツールの説明で共通する単語が少ない場合や、間違ったツールを返すくらいなら何も返さない方が良い場合に最適です。

キーワードインデックスやベクトルインデックスは、リクエストを処理できるツールが1つもない場合でも、常に最も類似した一致を返します。
一方、`DecisionToolIndex`は何も返さないことが可能です。
検索ごとに、1回の呼び出しでモデルに以下の2つの質問を投げかけます。

- リクエストに最も適合するツールはどれか？
- リクエストに適合するツールはそもそも存在するか？

2つ目の質問に対するモデルの確信度が適用可能性しきい値（applicability threshold）を下回る場合、検索はツールを返しません。

```java
@Bean
ToolIndex decisionToolIndex(DecisionModel decisionModel) {
    return DecisionToolIndex.builder(decisionModel)
            .applicabilityThreshold(0.5)   // いずれかのツールが適合するというモデルの確信度の基準
            .minimumRelevance(0.0)         // これより低い確率のツールを除外
            .build();
}
```

| ビルダーメソッド | デフォルト | 説明 |
| --- | --- | --- |
| `applicabilityThreshold(double)` | `0.5` | 少なくとも1つのツールが適合するというモデルの確信度の基準。これを下回ると、ツールは返されません。間違ったツールを呼び出すことが何も呼び出さないことよりも深刻な場合は、この値を上げてください。 |
| `minimumRelevance(double)` | `0.0` | ツールが返されるために必要な最低確率。0の場合、モデルが0より大きい確率を割り当てたすべてのツールが返されます。 |
| `options(DecisionOptions)` | モデルのデフォルト | モデル名など、モデルへの各呼び出しで送信されるオプション。 |

返される各ツールには、モデルによって割り当てられた確率が`relevanceScore()`として設定されます。
モデルが選択したツールが最初に来て、その確率が`minimumRelevance`を下回らない限り返されます。
他のツールは確率順に続き、確率が0より大きいもののみが返されます。
そのため、明確なリクエストの場合は、デフォルトで10に設定されている`maxResults`よりも少ないツールが返されることがよくあります。

例えば、「bill Acme Corp for last month（先月分のAcme Corpへの請求書を作成して）」というリクエストは、ツールと共通する単語が1つもなくても`createInvoice`を見つけ出しますが、「what is the capital of Peru（ペルーの首都は何ですか）」というリクエストには何もツールを返しません。

その他の注意点:

- リクエストの`categoryFilter`は、名前または説明にそのカテゴリを含むツールに検索を制限します。一致するツールがない場合は無視されます。
- セッションにツールが1つしかない場合、モデルはそのツールが適合するかどうかのみを尋ねられ、その確率がスコアになります。
- 不明または空のセッションの場合は、モデルを呼び出さずにツールを返しません。
- モデルが回答を拒否した場合、ツールは返されません。

検索のたびに、セッション内のすべてのツールがモデルに送信されます。
これは数十個のツールであればうまく機能しますが、ツールを追加するたびにプロンプトが増大します。
数百個のツールの場合は、まず`VectorToolIndex`などのより安価なインデックスで候補を絞り込み、その絞り込まれたリストから`DecisionToolIndex`に選択させてください。

## 設定 {#configuration}

`ToolSearchToolCallingAdvisor.Builder`は`ToolCallingAdvisor.Builder`を継承しており、検索固有のオプションが追加されています。継承された設定については、[ToolCallingAdvisor ビルダーオプション](./tool-calling-advisor.md#builder-options)を参照してください。

| オプション | 説明 | デフォルト |
| --- | --- | --- |
| `toolIndex(ToolIndex)` | 使用する検索の実装。 | ***必須*** |
| `maxResults(Integer)` | `toolSearchTool`呼び出しごとに返されるツール参照の最大数。`null`の場合、LLMが決定します（組み込みツールの説明では5が推奨されます）。 | `null` |
| `systemMessageSuffix(String)` | `toolSearchTool`の使用方法をモデルに指示するためにシステムメッセージに追加されるカスタムプロンプトサフィックス。 | 組み込みテンプレート（`DEFAULT_SYSTEM_PROMPT_SUFFIX.md`を参照） |
| `referenceToolNameAccumulation(boolean)` | `true`の場合、過去のすべての`toolSearchTool`呼び出しで検出されたツール名が蓄積され、挿入されます。`false`の場合、直近のターンの結果のみが使用されます（そのターン内のすべての並列`toolSearchTool`呼び出しを含みます）。 | `true` |
| `sessionIdKeyName(String)` | 会話/セッションIDを検索するために使用されるAdvisorコンテキストキー。 | `MemoryAdvisor.CONVERSATION_ID` |
| `evictionStrategy(ToolIndexEvictionStrategy)` | セッションツールインデックスをいつ解放するかを決定します。[インデックスのエビクション](#index-eviction)を参照してください。 | `LruEvictionStrategy(1000)` |

## `ToolIndex` API {#tool-index-api}

`ToolIndex`インターフェースおよびその関連型（`ToolSearchRequest`、`ToolSearchResponse`、`ToolReference`）は、`spring-ai-tool-search-tool`モジュールの`org.springframework.ai.tool.toolsearch`配下に配置されています。組み込みの実装（`LuceneToolIndex`、`VectorToolIndex`、`RegexToolIndex`）もこのモジュールに含まれています。

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-tool-search-tool</artifactId>
</dependency>
```

```java
public interface ToolIndex {

    void indexTool(String sessionId, ToolReference toolReference);

    /** デフォルト実装ではindexToolをループします。 */
    void indexTools(String sessionId, List<ToolReference> toolReferences);

    ToolSearchResponse search(ToolSearchRequest request);

    void clearIndex(String sessionId);
}
```

すべての操作は`sessionId`によってスコープされます。ロールベースのフィルタリングを備えたデータベース連携のカタログや、キャッシュされたリモートツールレジストリなど、カスタムの検索戦略が必要な場合は、`ToolIndex`を直接実装してください。

## インデックスのエビクション {#index-eviction}

セッションごとのツールインデックスはメモリを消費します。`ToolIndexEvictionStrategy`は、これらをいつ解放するかを決定します。

デフォルト（`LruEvictionStrategy(1000)`）では、最大1,000個のアクティブセッションが保持され、上限を超えると最も使用頻度の低い（Least Recently Used）セッションがエビクション（破棄）されます。ログアウト時などにセッションを即座に解放するには、`advisor.evictSession(sessionId)`を明示的に呼び出します。

エビクションの評価は各リクエスト時に遅延実行されるため、バックグラウンドスレッドは必要ありません。

5つの組み込み戦略が提供されています。

| 戦略 | 動作 |
| --- | --- |
| `LruEvictionStrategy(maxSessions)` (***デフォルト***) | アクティブなセッション数が`maxSessions`を超えると、最も過去に使用されたセッションをエビクションします。 |
| `NeverEvictStrategy.INSTANCE` | 自動的なエビクションを行いません。`evictSession()`が明示的に呼び出されるまでインデックスは保持されます。 |
| `AlwaysEvictStrategy.INSTANCE` | リクエストごとにセッションのインデックスをクリアし、ターンごとに完全な再インデックスを強制します。テスト時や、リクエストごとにツールセットが変更される場合に便利です。 |
| `TtlEvictionStrategy(duration)` | 最終アクセス時間が指定されたTTLを超えたセッションをエビクションします。 |
| `CompositeEvictionStrategy(strategies…)` | 複数の戦略に委譲します。委譲先の***いずれか***が要求した場合にセッションをエビクションします。 |

```java
// デフォルト: 1000セッションのLRU上限 — 設定は不要
var advisor = ToolSearchToolCallingAdvisor.builder()
    .toolIndex(toolIndex)
    .build();

// 自動エビクションなし — セッションのライフタイムを独自に管理
var advisor = ToolSearchToolCallingAdvisor.builder()
    .toolIndex(toolIndex)
    .evictionStrategy(NeverEvictStrategy.INSTANCE)
    .build();

// 常にエビクション — リクエストごとに再インデックス（テストに便利）
var advisor = ToolSearchToolCallingAdvisor.builder()
    .toolIndex(toolIndex)
    .evictionStrategy(AlwaysEvictStrategy.INSTANCE)
    .build();

// カスタム上限付きのLRU
var advisor = ToolSearchToolCallingAdvisor.builder()
    .toolIndex(toolIndex)
    .evictionStrategy(new LruEvictionStrategy(200))
    .build();

// 30分以上アイドル状態のセッションをエビクション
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

## Spring Bootの自動構成 {#spring-boot-auto-configuration}

`spring-ai-starter-tool-search-advisor`スターターを使用すると、ボイラープレートコードなしでセットアップできます。単一のプロパティで有効化できます。

```properties
spring.ai.chat.client.tool-search-advisor.enabled=true
```

有効化すると、自動構成は以下を行います。

- `ToolCallingAdvisor.Builder<?>`型の`ToolSearchToolCallingAdvisor.Builder` Beanを登録します。デフォルトのビルダーに対する`@ConditionalOnMissingBean`ガードのおかげで、デフォルトの`ToolCallingAdvisor`が透過的に置き換えられます。そのため、`ChatClient`のコードを変更する必要はありません。基盤となる仕組みについては、[カスタムToolAdvisor: 自動構成の統合](./tools.md#custom-tool-advisor-autoconfig)を参照してください。
- アプリケーションが明示的に宣言していない限り、`ToolIndex` Beanを自動登録します。

### `ToolIndex`の自動選択 {#tool-index-auto-selection}

実装を選択するには、`spring.ai.chat.client.tool-search-advisor.tool-index-type`を設定します。

| 値 | 実装 | 必要要件 |
| --- | --- | --- |
| `regex` (***デフォルト***) | `RegexToolIndex` | 追加の依存関係なし |
| `lucene` | `LuceneToolIndex` | クラスパスに`org.apache.lucene:lucene-core`が存在すること（スターターに含まれています） |
| `vector` | `VectorToolIndex` | アプリケーションコンテキストに`VectorStore` Beanが存在すること |
| `decision` | `DecisionToolIndex` | アプリケーションコンテキストに`DecisionModel` Beanが存在すること |

アプリケーションによって宣言されたカスタムの`ToolIndex` Beanは常に優先され、`@ConditionalOnMissingBean`によって自動構成されるものはスキップされます。

### 設定プロパティのリファレンス {#properties-reference}

| プロパティ | 説明 | デフォルト |
| --- | --- | --- |
| `spring.ai.chat.client.tool-search-advisor.enabled` | Advisorを有効化します。`true`の場合、デフォルトの`ToolCallingAdvisor`を置き換えます。 | `false` |
| `spring.ai.chat.client.tool-search-advisor.tool-index-type` | `ToolIndex`の実装: `regex`、`lucene`、`vector`、または`decision`。 | `regex` |
| `spring.ai.chat.client.tool-search-advisor.max-results` | 検索呼び出しごとに返されるツール参照の最大数。`null`の場合は組み込みのデフォルト値を使用します。 | `null` |
| `spring.ai.chat.client.tool-search-advisor.system-message-suffix` | システムメッセージに追加されるカスタムプロンプトサフィックス。`null`の場合は組み込みテンプレートを使用します。 | `null` |
| `spring.ai.chat.client.tool-search-advisor.reference-tool-name-accumulation` | `true`の場合、すべての検索ターンでツール名を蓄積します。`false`の場合、直近のターンのみを保持します（そのターン内のすべての並列呼び出しを含みます）。 | `true` |
| `spring.ai.chat.client.tool-search-advisor.session-id-key-name` | 会話/セッションIDを保持するAdvisorコンテキストキー。 | `chat_memory_conversation_id` |
| `spring.ai.chat.client.tool-search-advisor.advisor-order` | AdvisorチェーンにおけるこのAdvisorの順序。 | `HIGHEST_PRECEDENCE + 300` |
| `spring.ai.chat.client.tool-search-advisor.eviction.lru-max-sessions` | LRUエビクション戦略によって保持されるアクティブセッションの最大数。 | `1000` |
| `spring.ai.chat.client.tool-search-advisor.eviction.ttl` | アイドル状態のセッションのTTL。設定されている場合、複合LRU+TTL戦略が使用されます。`java.time.Duration`文字列（例: `30m`、`1h`）を受け入れます。 | `null` |
| `spring.ai.chat.client.tool-search-advisor.lucene.min-score-threshold` | ヒットとして含めるためのLuceneの最小スコア。`tool-index-type=lucene`の場合に適用されます。 | `0.25` |
| `spring.ai.chat.client.tool-search-advisor.decision.applicability-threshold` | ツールが返される前に、少なくとも1つのツールが適合するというデシジョンモデルの確信度の基準。`tool-index-type=decision`の場合に適用されます。 | `0.5` |
| `spring.ai.chat.client.tool-search-advisor.decision.minimum-relevance` | ツールが返されるために必要な最低確率。`tool-index-type=decision`の場合に適用されます。 | `0.0` |

### 設定例 {#example-configurations}

***カスタムしきい値とTTLエビクションを備えたLucene:***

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

***モデルが適合すると確信した場合にのみツールを返すデシジョンインデックス（`DecisionModel` Beanが必要）:***

```properties
spring.ai.chat.client.tool-search-advisor.enabled=true
spring.ai.chat.client.tool-search-advisor.tool-index-type=decision
spring.ai.chat.client.tool-search-advisor.decision.applicability-threshold=0.7
```

***マルチテナントデプロイ用のカスタムセッションIDキー:***

```properties
spring.ai.chat.client.tool-search-advisor.enabled=true
spring.ai.chat.client.tool-search-advisor.tool-index-type=vector
spring.ai.chat.client.tool-search-advisor.session-id-key-name=tenantId
```

## 関連情報 {#see-also}

- [ツール呼び出し: 数百のツールへのスケーリング](./tools.md#scaling-to-hundreds-of-tools) — 概念的な概要
- [ToolCallingAdvisor](./tool-calling-advisor.md) — 基底クラスおよび継承されるビルダーオプション
- [ツール呼び出しの確認: Tool Search Tool](./tool-call-confirmation.md#tool-search) — 人間の確認が必要な開示されたツールに対する一時停止
- [Smart Tool Selection: 34–64% Token Savings](https://spring.io/blog/2025/12/11/spring-ai-tool-search-tools-tzolov) (2025年12月) — ベンチマークと手法
- [動的ツール検出ガイド](../../guides/dynamic-tool-search.md) — 実践的な実例