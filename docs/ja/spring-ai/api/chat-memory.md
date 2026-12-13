# チャットメモリ（Chat Memory）

::: warning
`ChatMemory` API、そのリポジトリ、`MessageChatMemoryAdvisor`、およびそれらの自動構成は 2.1.0 以降非推奨となっており、3.0.0 で削除される予定です。
代わりに [セッションメモリ](./session.md) を使用してください。[セッションメモリへの移行](#chat-memory-migration) でそれぞれの対応関係を説明しています。
Cassandra、Neo4j、MongoDB、Redis 向けのセッションストア、および HSQLDB、Oracle、SQLite 向けのセッション方言（dialect）は、非推奨のモジュールが削除される 3.0.0 より前に提供される予定です。
なお、`VectorStoreChatMemoryAdvisor` は非推奨ではありません。
:::

大規模言語モデル（LLM）はステートレスであり、以前の対話に関する情報を保持しません。これは、複数のやり取りにわたってコンテキストや状態を維持したい場合に制限となることがあります。これに対処するため、Spring AI は LLM との複数の対話間で情報を保存・取得できるチャットメモリ機能を提供しています。

`ChatMemory` の抽象化により、さまざまなユースケースをサポートする各種メモリタイプを実装できます。メッセージの基盤となるストレージは `ChatMemoryRepository` によって処理され、その唯一の責務はメッセージの保存と取得です。どのメッセージを保持し、いつ削除するかを決定するのは `ChatMemory` 実装の役割です。戦略の例としては、最新の N 件のメッセージを保持する、一定期間メッセージを保持する、特定のトークン制限までメッセージを保持する、などが挙げられます。

メモリタイプを選択する前に、チャットメモリ（Chat Memory）とチャット履歴（Chat History）の違いを理解しておくことが不可欠です。

- **チャットメモリ（Chat Memory）**: 大規模言語モデルが会話全体を通じて文脈認識を維持するために保持し、使用する情報。
- **チャット履歴（Chat History）**: ユーザーとモデルの間で交わされたすべてのメッセージを含む、会話全体の履歴。

`ChatMemory` の抽象化は、*チャットメモリ* を管理するために設計されています。これにより、現在の会話コンテキストに関連するメッセージを保存および取得できます。ただし、*チャット履歴* の保存には最適ではありません。やり取りされたすべてのメッセージの完全な記録を維持する必要がある場合は、完全なチャット履歴の効率的な保存と取得のために Spring Data に依存するなど、別のアプローチの使用を検討してください。

## クイックスタート {#_quick_start}

Spring AI は、アプリケーションで直接使用できる `ChatMemory` Bean を自動構成します。デフォルトでは、メッセージを保存するためにインメモリリポジトリ（`InMemoryChatMemoryRepository`）を使用し、会話履歴を管理するために `MessageWindowChatMemory` 実装を使用します。別のリポジトリ（Cassandra、JDBC、Neo4j など）がすでに構成されている場合、Spring AI は代わりにそれを使用します。

```java
@Autowired
ChatMemory chatMemory;
```

以降のセクションでは、Spring AI で利用可能なさまざまなメモリタイプとリポジトリについて詳しく説明します。

## 会話 ID の使用 {#_working_with_conversation_ids}

すべてのチャットメモリ操作は、会話 ID（conversation ID）をキーとします。
`ChatMemory` および `ChatMemoryRepository` の抽象化は、この識別子を使用して読み取り、追加、削除の対象となる会話を決定するため、常に明示的に指定する必要があります。

会話 ID は、会話のスコープを決定する唯一の要素です。
メッセージは指定されたまさにその会話 ID に対して保存および取得されるため、これらの ID をどのように割り当てるかによって、やり取りをグループ化するか個別に保持するかが決まります。

マルチユーザーアプリケーションでは、各ユーザーのメッセージがそれぞれの会話内に留まるように、ユーザーごと（および 1 人のユーザーが複数持てる場合は会話ごと）に会話 ID を一意にしてください。
一般的なアプローチは、固定値や共有値を使用するのではなく、現在のユーザーまたはセッションからサーバー上で ID を導出することです。

```java
// 各ユーザーのメッセージが個別の会話に保持されるように、
// 現在のユーザー/セッションから会話 ID を構築します。
String conversationId = currentUser.getId() + ":" + httpSession.getId();

chatClient.prompt()
    .user(userInput)
    .advisors(a -> a.param(ChatMemory.CONVERSATION_ID, conversationId))
    .call()
    .content();
```

アプリケーションの規模が拡大しても会話を整理された状態に保つためのいくつかのプラクティスを以下に示します。

- ユーザーごとに、また 1 人のユーザーが複数の会話を保持できる場合は会話ごとに個別の会話 ID を割り当てます。
- ユーザー間で固定値を再利用するのではなく、ユーザーまたはセッションからサーバー上で会話 ID を導出します。
- 会話の一覧表示や削除を行う場合は、すべての会話 ID 全体を対象とするのではなく、現在のユーザーに属する会話 ID を対象として操作します。

## メモリタイプ {#_memory_types}

`ChatMemory` の抽象化により、さまざまなユースケースに適した各種メモリタイプを実装できます。メモリタイプの選択は、アプリケーションのパフォーマンスと動作に大きな影響を与える可能性があります。このセクションでは、Spring AI が提供する組み込みのメモリタイプとその特徴について説明します。

### メッセージウィンドウチャットメモリ {#_message_window_chat_memory}

`MessageWindowChatMemory` は、指定された最大サイズまでのメッセージのスライディングウィンドウを維持します。メッセージ数が最大数を超えると、`SystemMessage` インスタンスを常に保持しながら、古いメッセージがエビクション（破棄）されます。デフォルトのウィンドウサイズは 20 メッセージです。

```java
MessageWindowChatMemory memory = MessageWindowChatMemory.builder()
    .maxMessages(10)
    .build();
```

これは、Spring AI が `ChatMemory` Bean を自動構成する際に使用されるデフォルトのメッセージタイプです。

#### ターン境界でのエビクション {#_turn_boundary_eviction}

エビクションが必要な場合、`MessageWindowChatMemory` はターンの途中で切断するのではなく、常にターン全体を削除します。*ターン* は `UserMessage` から始まり、次の `UserMessage` までの以降のすべてのアシスタントの返答、ツール呼び出し、およびツールレスポンスを含みます。元のエビクションポイントがユーザー以外のメッセージ（例えば、ツール呼び出しのやり取りの途中にあるアシスタントの返答など）に該当する場合、保持されるウィンドウが常に完全なターンから始まるように、切断位置が次の `UserMessage` まで進められます。

これは、`maxMessages` が保存されるメッセージ数の*上限*であることを意味します。次のターン境界を見つけるために調整（スナップ）が必要な場合、実際のメッセージ数はこれより多少少なくなることがあります。

::: info
`maxMessages` が 1 つの完全なターンよりも小さい場合（例えば、複数ステップのツール呼び出しのやり取りがウィンドウサイズを超える場合）、新しい `UserMessage` が追加されるまで、システムメッセージ以外のすべてのメッセージがエビクションされる可能性があります。ユースケースにおける代表的なターンを少なくとも 1 つ保持できるように、`maxMessages` には十分なサイズを設定してください。
:::

## メモリストレージ {#_memory_storage}

Spring AI は、チャットメモリを保存するための `ChatMemoryRepository` 抽象化を提供しています。このセクションでは、Spring AI が提供する組み込みのリポジトリとその使用方法について説明しますが、必要に応じて独自のリポジトリを実装することもできます。

### インメモリリポジトリ {#_in_memory_repository}

`InMemoryChatMemoryRepository` は、`ConcurrentHashMap` を使用してメッセージをメモリ内に保存します。

デフォルトでは、他のリポジトリが構成されていない場合、Spring AI はアプリケーションで直接使用できる `InMemoryChatMemoryRepository` タイプの `ChatMemoryRepository` Bean を自動構成します。

```java
@Autowired
ChatMemoryRepository chatMemoryRepository;
```

`InMemoryChatMemoryRepository` を手動で作成したい場合は、次のように行えます。

```java
ChatMemoryRepository repository = new InMemoryChatMemoryRepository();
```

### JdbcChatMemoryRepository {#_jdbcchatmemoryrepository}

`JdbcChatMemoryRepository` は、JDBC を使用してリレーショナルデータベースにメッセージを保存する組み込み実装です。複数のデータベースをそのままサポートしており、チャットメモリの永続ストレージを必要とするアプリケーションに適しています。

メッセージは昇順（古いものから新しいものへ）で取得されます。これは LLM の会話履歴に期待される形式です。順序は、会話内での各メッセージの位置を記録する `sequence_id` カラムによって維持されます。また、各メッセージは作成日時である `timestamp` も保存し、アプリケーションがメッセージの作成日時を表示できるように、メッセージのメタデータ内の `JdbcChatMemoryRepository.CONVERSATION_TS` キーに `java.time.Instant` として公開されます。

::: warning
**`JdbcChatMemoryRepository` はツール呼び出しメッセージをサポートしていません。**
ツール呼び出しを含む `AssistantMessage` インスタンスおよび `ToolResponseMessage` インスタンスは保存時に通知なく除外され、取得された会話履歴には表示されません。
アプリケーションでツール呼び出しを使用する場合は、すべてのメッセージタイプを永続化する [JDBC セッションリポジトリ](./session/jdbc.md) を備えた [セッションメモリ](./session.md) を使用してください。
:::

まず、プロジェクトに次の依存関係を追加します。

::: code-group

```xml [Maven]
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-chat-memory-repository-jdbc</artifactId>
</dependency>
```

```groovy [Gradle]
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-model-chat-memory-repository-jdbc'
}
```

:::

Spring AI は、アプリケーションで直接使用できる `JdbcChatMemoryRepository` の自動構成を提供します。

```java
@Autowired
JdbcChatMemoryRepository chatMemoryRepository;

ChatMemory chatMemory = MessageWindowChatMemory.builder()
    .chatMemoryRepository(chatMemoryRepository)
    .maxMessages(10)
    .build();
```

`JdbcChatMemoryRepository` を手動で作成したい場合は、`JdbcTemplate` インスタンスと `JdbcChatMemoryRepositoryDialect` を指定して作成できます。

```java
ChatMemoryRepository chatMemoryRepository = JdbcChatMemoryRepository.builder()
    .jdbcTemplate(jdbcTemplate)
    .dialect(new PostgresChatMemoryRepositoryDialect())
    .build();

ChatMemory chatMemory = MessageWindowChatMemory.builder()
    .chatMemoryRepository(chatMemoryRepository)
    .maxMessages(10)
    .build();
```

#### メッセージのタイムスタンプの読み取り {#_reading_message_timestamps}

保存された各メッセージには、作成日時が記録されます。タイムスタンプは、メッセージメタデータの `JdbcChatMemoryRepository.CONVERSATION_TS` キーの下に `java.time.Instant` として格納されており、UI でメッセージ時刻を表示する際に役立ちます。

```java
List<Message> messages = chatMemory.get(conversationId);
for (Message message : messages) {
    Instant createdAt = (Instant) message.getMetadata().get(JdbcChatMemoryRepository.CONVERSATION_TS);
}
```

タイムスタンプは会話が再保存されたときにも保持されるため、メッセージはその会話が存在する限り元の作成日時を保持します。

#### サポートされているデータベースと言語（Dialect）の抽象化 {#_supported_databases_and_dialect_abstraction}

Spring AI は、方言（dialect）の抽象化を介して複数のリレーショナルデータベースをサポートしています。標準でサポートされているデータベースは以下のとおりです。

- PostgreSQL
- MySQL / MariaDB
- SQL Server
- HSQLDB
- Oracle Database

`JdbcChatMemoryRepositoryDialect.from(DataSource)` を使用すると、JDBC URL から適切な方言を自動検出できます。`JdbcChatMemoryRepositoryDialect` インターフェースを実装することで、他のデータベースのサポートを拡張できます。

#### 構成プロパティ {#_configuration_properties}

<table>
<tbody>
<tr>
<td>

プロパティ

</td>
<td>

説明

</td>
<td>

デフォルト値

</td>
</tr>
<tr>
<td>

`spring.ai.chat.memory.repository.jdbc.initialize-schema`

</td>
<td>

スキーマを初期化するタイミングを制御します。設定値: `embedded` (デフォルト), `always`, `never`。

</td>
<td>

`embedded`

</td>
</tr>
<tr>
<td>

`spring.ai.chat.memory.repository.jdbc.schema`

</td>
<td>

初期化に使用するスキーマスクリプトの場所。`classpath:` URL とプラットフォームプレースホルダーをサポートします。

</td>
<td>

`classpath:org/springframework/ai/chat/memory/repository/jdbc/schema-@@platform@@.sql`

</td>
</tr>
<tr>
<td>

`spring.ai.chat.memory.repository.jdbc.platform`

</td>
<td>

@@platform@@ プレースホルダーが使用されている場合に、初期化スクリプトで使用するプラットフォーム。

</td>
<td>

*auto-detected*

</td>
</tr>
</tbody>
</table>

#### スキーマの初期化 {#_schema_initialization}

自動構成により、起動時にデータベース固有の SQL スクリプトを使用して `SPRING_AI_CHAT_MEMORY` テーブルが自動的に作成されます。デフォルトでは、スキーマの初期化は組み込みデータベース（H2、HSQL、Derby など）に対してのみ実行されます。

::: info
2.0.0 以降、スキーマには（メッセージメタデータを介して公開されるようになった既存の `timestamp` カラムに加えて）メッセージの順序を決定する `sequence_id` カラムが追加されています。既存のアプリケーションをアップグレードするには新しいカラムを追加する必要があります。移行手順については [アップグレードノート](../upgrade-notes.md) を参照してください。
:::

スキーマの初期化は、`spring.ai.chat.memory.repository.jdbc.initialize-schema` プロパティを使用して制御できます。

```properties
spring.ai.chat.memory.repository.jdbc.initialize-schema=embedded # 組み込み DB のみ（デフォルト）
spring.ai.chat.memory.repository.jdbc.initialize-schema=always   # 常に初期化
spring.ai.chat.memory.repository.jdbc.initialize-schema=never    # 初期化しない（Flyway/Liquibase を使用する場合に便利）
```

スキーマスクリプトの場所をオーバーライドするには、次のように設定します。

```properties
spring.ai.chat.memory.repository.jdbc.schema=classpath:/custom/path/schema-mysql.sql
```

#### 方言（Dialect）の拡張 {#_extending_dialects}

新しいデータベースのサポートを追加するには、`JdbcChatMemoryRepositoryDialect` インターフェースを実装し、メッセージの選択、挿入、および削除のための SQL を提供します。その後、カスタム方言をリポジトリビルダーに渡すことができます。

```java
ChatMemoryRepository chatMemoryRepository = JdbcChatMemoryRepository.builder()
    .jdbcTemplate(jdbcTemplate)
    .dialect(new MyCustomDbDialect())
    .build();
```

### CassandraChatMemoryRepository {#_cassandrachatmemoryrepository}

`CassandraChatMemoryRepository` は Apache Cassandra を使用してメッセージを保存します。これは、特に可用性、耐久性、拡張性を重視し、TTL（Time-to-Live: 生存時間）機能を活用する場合など、チャットメモリの永続ストレージを必要とするアプリケーションに適しています。

`CassandraChatMemoryRepository` は時系列スキーマを備えており、過去のすべてのチャットウィンドウの記録を保持するため、ガバナンスや監査に役立ちます。TTL には、例えば 3 年などの値を設定することが推奨されます。

メッセージはタイムスタンプの昇順（古いものから新しいものへ）で取得されます。これは LLM の会話履歴に期待される形式です。

`CassandraChatMemoryRepository` を使用するには、まずプロジェクトに依存関係を追加します。

::: code-group

```xml [Maven]
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-chat-memory-repository-cassandra</artifactId>
</dependency>
```

```groovy [Gradle]
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-model-chat-memory-repository-cassandra'
}
```

:::

Spring AI は、アプリケーションで直接使用できる `CassandraChatMemoryRepository` の自動構成を提供します。

```java
@Autowired
CassandraChatMemoryRepository chatMemoryRepository;

ChatMemory chatMemory = MessageWindowChatMemory.builder()
    .chatMemoryRepository(chatMemoryRepository)
    .maxMessages(10)
    .build();
```

`CassandraChatMemoryRepository` を手動で作成したい場合は、`CassandraChatMemoryRepositoryConfig` インスタンスを指定して作成できます。

```java
ChatMemoryRepository chatMemoryRepository = CassandraChatMemoryRepository
    .create(CassandraChatMemoryRepositoryConfig.builder().withCqlSession(cqlSession));

ChatMemory chatMemory = MessageWindowChatMemory.builder()
    .chatMemoryRepository(chatMemoryRepository)
    .maxMessages(10)
    .build();
```

#### 構成プロパティ {#_configuration_properties_2}

<table>
<tbody>
<tr>
<td>

プロパティ

</td>
<td>

説明

</td>
<td>

デフォルト値

</td>
</tr>
<tr>
<td>

`spring.cassandra.contactPoints`

</td>
<td>

クラスタ検出を開始するためのホスト

</td>
<td>

`127.0.0.1`

</td>
</tr>
<tr>
<td>

`spring.cassandra.port`

</td>
<td>

接続先の Cassandra ネイティブプロトコルポート

</td>
<td>

`9042`

</td>
</tr>
<tr>
<td>

`spring.cassandra.localDatacenter`

</td>
<td>

接続先の Cassandra データセンター

</td>
<td>

`datacenter1`

</td>
</tr>
<tr>
<td>

`spring.ai.chat.memory.cassandra.time-to-live`

</td>
<td>

Cassandra に書き込まれるメッセージの有効期限（TTL）

</td>
<td>

</td>
</tr>
<tr>
<td>

`spring.ai.chat.memory.cassandra.keyspace`

</td>
<td>

Cassandra キースペース

</td>
<td>

`springframework`

</td>
</tr>
<tr>
<td>

`spring.ai.chat.memory.cassandra.messages-column`

</td>
<td>

メッセージ用の Cassandra カラム名

</td>
<td>

`springframework`

</td>
</tr>
<tr>
<td>

`spring.ai.chat.memory.cassandra.table`

</td>
<td>

Cassandra テーブル

</td>
<td>

`ai_chat_memory`

</td>
</tr>
<tr>
<td>

`spring.ai.chat.memory.cassandra.initialize-schema`

</td>
<td>

起動時にスキーマを初期化するかどうか。

</td>
<td>

`true`

</td>
</tr>
</tbody>
</table>

#### スキーマの初期化 {#_schema_initialization_2}

自動構成により、`ai_chat_memory` テーブルが自動的に作成されます。

プロパティ `spring.ai.chat.memory.repository.cassandra.initialize-schema` を `false` に設定することで、スキーマの初期化を無効にできます。

::: warning
**`CassandraChatMemoryRepository` はツール呼び出しメッセージをサポートしていません。**
ツール呼び出しを含む `AssistantMessage` インスタンスおよび `ToolResponseMessage` インスタンスは保存時に通知なく除外され、取得された会話履歴には表示されません。
アプリケーションでツール呼び出しを使用する場合は、すべてのメッセージタイプを永続化する [JDBC セッションリポジトリ](./session/jdbc.md) を備えた [セッションメモリ](./session.md) を使用してください。
:::

### Neo4j ChatMemoryRepository {#_neo4j_chatmemoryrepository}

`Neo4jChatMemoryRepository` は、Neo4j を使用してチャットメッセージをプロパティグラフデータベース内のノードおよびリレーションシップとして保存する組み込み実装です。チャットメモリの永続化に Neo4j のグラフ機能を活用したいアプリケーションに適しています。

メッセージはメッセージインデックスの昇順（古いものから新しいものへ）で取得されます。これは LLM の会話履歴に期待される形式です。

まず、プロジェクトに次の依存関係を追加します。

::: code-group

```xml [Maven]
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-chat-memory-repository-neo4j</artifactId>
</dependency>
```

```groovy [Gradle]
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-model-chat-memory-repository-neo4j'
}
```

:::

Spring AI は、アプリケーションで直接使用できる `Neo4jChatMemoryRepository` の自動構成を提供します。

```java
@Autowired
Neo4jChatMemoryRepository chatMemoryRepository;

ChatMemory chatMemory = MessageWindowChatMemory.builder()
    .chatMemoryRepository(chatMemoryRepository)
    .maxMessages(10)
    .build();
```

`Neo4jChatMemoryRepository` を手動で作成したい場合は、Neo4j の `Driver` インスタンスを指定して作成できます。

```java
ChatMemoryRepository chatMemoryRepository = Neo4jChatMemoryRepository.builder()
    .driver(driver)
    .build();

ChatMemory chatMemory = MessageWindowChatMemory.builder()
    .chatMemoryRepository(chatMemoryRepository)
    .maxMessages(10)
    .build();
```

#### 構成プロパティ {#_configuration_properties_3}

<table>
<tbody>
<tr>
<td>

プロパティ

</td>
<td>

説明

</td>
<td>

デフォルト値

</td>
</tr>
<tr>
<td>

`spring.ai.chat.memory.repository.neo4j.session-label`

</td>
<td>

会話セッションを保存するノードのラベル

</td>
<td>

`Session`

</td>
</tr>
<tr>
<td>

`spring.ai.chat.memory.repository.neo4j.message-label`

</td>
<td>

メッセージを保存するノードのラベル

</td>
<td>

`Message`

</td>
</tr>
<tr>
<td>

`spring.ai.chat.memory.repository.neo4j.tool-call-label`

</td>
<td>

ツール呼び出しを保存するノードのラベル（Assistant メッセージ内など）

</td>
<td>

`ToolCall`

</td>
</tr>
<tr>
<td>

`spring.ai.chat.memory.repository.neo4j.metadata-label`

</td>
<td>

メッセージのメタデータを保存するノードのラベル

</td>
<td>

`Metadata`

</td>
</tr>
<tr>
<td>

`spring.ai.chat.memory.repository.neo4j.tool-response-label`

</td>
<td>

ツールレスポンスを保存するノードのラベル

</td>
<td>

`ToolResponse`

</td>
</tr>
<tr>
<td>

`spring.ai.chat.memory.repository.neo4j.media-label`

</td>
<td>

メッセージに関連付けられたメディアを保存するノードのラベル

</td>
<td>

`Media`

</td>
</tr>
</tbody>
</table>

::: info
ラベルの値は有効な Neo4j 識別子である必要があります。つまり、文字またはアンダースコアで始まり、文字、数字、またはアンダースコアのみを含める必要があります。
これらの要件を満たさない値を指定すると、アプリケーション起動時に `IllegalArgumentException` がスローされます。
:::

#### インデックスの初期化 {#_index_initialization}

Neo4j リポジトリは、パフォーマンスを最適化するために会話 ID とメッセージインデックスのインデックスが作成されていることを自動的に確認します。カスタムラベルを使用する場合、それらのラベルに対してもインデックスが作成されます。スキーマの初期化は不要ですが、Neo4j インスタンスにアプリケーションからアクセスできることを確認してください。

### CosmosDBChatMemoryRepository {#_cosmosdbchatmemoryrepository}

`CosmosDBChatMemoryRepository` チャットメモリリポジトリのサポートは、Azure Cosmos DB チームによってメンテナンスされている外部モジュールとして利用可能です。詳細については、[関連ドキュメント](https://azurecosmosdb.github.io/spring-ai/docs/chat-memory.html) を参照してください。

### MongoChatMemoryRepository {#_mongochatmemoryrepository}

`MongoChatMemoryRepository` は、MongoDB を使用してメッセージを保存する組み込み実装です。チャットメモリの永続化に柔軟なドキュメント指向データベースを必要とするアプリケーションに適しています。

メッセージはタイムスタンプの昇順（古いものから新しいものへ）で取得されます。これは LLM の会話履歴に期待される形式です。この順序付けは、すべてのチャットメモリリポジトリ実装で一貫しています。

::: warning
**`MongoChatMemoryRepository` はツール呼び出しメッセージをサポートしていません。**
ツール呼び出しを含む `AssistantMessage` インスタンスおよび `ToolResponseMessage` インスタンスは保存時に通知なく除外され、取得された会話履歴には表示されません。
アプリケーションでツール呼び出しを使用する場合は、すべてのメッセージタイプを永続化する [JDBC セッションリポジトリ](./session/jdbc.md) を備えた [セッションメモリ](./session.md) を使用してください。
:::

まず、プロジェクトに次の依存関係を追加します。

::: code-group

```xml [Maven]
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-chat-memory-repository-mongodb</artifactId>
</dependency>
```

```groovy [Gradle]
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-model-chat-memory-repository-mongodb'
}
```

:::

Spring AI は、アプリケーションで直接使用できる `MongoChatMemoryRepository` の自動構成を提供します。

```java
@Autowired
MongoChatMemoryRepository chatMemoryRepository;

ChatMemory chatMemory = MessageWindowChatMemory.builder()
    .chatMemoryRepository(chatMemoryRepository)
    .maxMessages(10)
    .build();
```

`MongoChatMemoryRepository` を手動で作成したい場合は、`MongoTemplate` インスタンスを指定して作成できます。

```java
ChatMemoryRepository chatMemoryRepository = MongoChatMemoryRepository.builder()
    .mongoTemplate(mongoTemplate)
    .build();

ChatMemory chatMemory = MessageWindowChatMemory.builder()
    .chatMemoryRepository(chatMemoryRepository)
    .maxMessages(10)
    .build();
```

#### 構成プロパティ {#_configuration_properties_4}

<table>
<tbody>
<tr>
<td>

プロパティ

</td>
<td>

説明

</td>
<td>

デフォルト値

</td>
</tr>
<tr>
<td>

`spring.ai.chat.memory.repository.mongo.create-indices`

</td>
<td>

起動時にインデックスを自動的に作成または再作成するかどうか。注: TTL 値を変更すると、TTL インデックスが削除されて再作成されます。

</td>
<td>

`false`

</td>
</tr>
<tr>
<td>

`spring.ai.chat.memory.repository.mongo.ttl`

</td>
<td>

MongoDB に書き込まれるメッセージの有効期限（TTL、秒単位）。設定されていない場合、メッセージは無期限に保存されます。

</td>
<td>

`0`

</td>
</tr>
</tbody>
</table>

#### コレクションの初期化 {#_collection_initialization}

自動構成により、まだ存在しない場合は起動時に `ai_chat_memory` コレクションが自動的に作成されます。

### RedisChatMemoryRepository {#_redischatmemoryrepository}

`RedisChatMemoryRepository` は、Redis Stack（Redis Query Engine および RedisJSON を含む）を使用してチャットメッセージを保存する組み込み実装です。
オプションの TTL（有効期限）サポートおよび高度なクエリ機能を備えた、高パフォーマンスかつ低レイテンシのチャットメモリ永続化を必要とするアプリケーションに適しています。

このリポジトリはメッセージを JSON ドキュメントとして保存し、効率的なクエリのために検索インデックスを作成します。
また、コンテンツ、タイプ、時間範囲、およびメタデータによるメッセージ検索を行うための `AdvancedRedisChatMemoryRepository` インターフェースを通じて、拡張クエリ機能も提供します。

メッセージはタイムスタンプの昇順（古いものから新しいものへ）で取得されます。これは LLM の会話履歴に期待される形式です。

まず、プロジェクトに次の依存関係を追加します。

::: code-group

```xml [Maven]
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-chat-memory-repository-redis</artifactId>
</dependency>
```

```groovy [Gradle]
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-model-chat-memory-repository-redis'
}
```

:::

Spring AI は、アプリケーションで直接使用できる `RedisChatMemoryRepository` の自動構成を提供します。

```java
@Autowired
RedisChatMemoryRepository chatMemoryRepository;

ChatMemory chatMemory = MessageWindowChatMemory.builder()
    .chatMemoryRepository(chatMemoryRepository)
    .maxMessages(10)
    .build();
```

`RedisChatMemoryRepository` を手動で作成したい場合は、`RedisClient` クライアントを指定して作成できます。

```java
RedisClient jedisClient = RedisClient.builder().hostAndPort("localhost", 6379).build();

ChatMemoryRepository chatMemoryRepository = RedisChatMemoryRepository.builder()
    .jedisClient(jedisClient)
    .indexName("my-chat-index")
    .keyPrefix("my-chat:")
    .timeToLive(Duration.ofHours(24))
    .build();

ChatMemory chatMemory = MessageWindowChatMemory.builder()
    .chatMemoryRepository(chatMemoryRepository)
    .maxMessages(10)
    .build();
```

#### 構成プロパティ {#_configuration_properties_5}

<table>
<tbody>
<tr>
<td>

プロパティ

</td>
<td>

説明

</td>
<td>

デフォルト値

</td>
</tr>
<tr>
<td>

`spring.ai.chat.memory.repository.redis.host`

</td>
<td>

Redis サーバーホスト

</td>
<td>

`localhost`

</td>
</tr>
<tr>
<td>

`spring.ai.chat.memory.repository.redis.port`

</td>
<td>

Redis サーバーポート

</td>
<td>

`6379`

</td>
</tr>
<tr>
<td>

`spring.ai.chat.memory.repository.redis.username`

</td>
<td>

Redis ACL ユーザー名

</td>
<td>

*none*

</td>
</tr>
<tr>
<td>

`spring.ai.chat.memory.repository.redis.password`

</td>
<td>

Redis サーバーパスワード

</td>
<td>

*none*

</td>
</tr>
<tr>
<td>

`spring.ai.chat.memory.repository.redis.index-name`

</td>
<td>

Redis 検索インデックスの名前

</td>
<td>

`chat-memory-idx`

</td>
</tr>
<tr>
<td>

`spring.ai.chat.memory.repository.redis.key-prefix`

</td>
<td>

チャットメモリエントリのキープレフィックス

</td>
<td>

`chat-memory:`

</td>
</tr>
<tr>
<td>

`spring.ai.chat.memory.repository.redis.time-to-live`

</td>
<td>

チャットメモリエントリの有効期限（TTL、例: `24h`、`30d`）

</td>
<td>

*no expiration*

</td>
</tr>
<tr>
<td>

`spring.ai.chat.memory.repository.redis.initialize-schema`

</td>
<td>

起動時に Redis スキーマを初期化するかどうか

</td>
<td>

`true`

</td>
</tr>
<tr>
<td>

`spring.ai.chat.memory.repository.redis.max-conversation-ids`

</td>
<td>

返却する会話 ID の最大数

</td>
<td>

`1000`

</td>
</tr>
<tr>
<td>

`spring.ai.chat.memory.repository.redis.max-messages-per-conversation`

</td>
<td>

会話ごとに返却するメッセージの最大数

</td>
<td>

`1000`

</td>
</tr>
</tbody>
</table>

#### 高度なクエリ機能 {#_advanced_querying}

`RedisChatMemoryRepository` は `AdvancedRedisChatMemoryRepository` も実装しており、拡張クエリ機能を提供します。

```java
// 高度な機能にアクセスするためにキャストする
AdvancedRedisChatMemoryRepository advancedRepo = (AdvancedRedisChatMemoryRepository) chatMemoryRepository;

// すべての会話からタイプ別にメッセージを検索
List<MessageWithConversation> userMessages = advancedRepo.findByType(MessageType.USER, 100);

// 特定のコンテンツを含むメッセージを検索
List<MessageWithConversation> results = advancedRepo.findByContent("Spring AI", 50);

// 時間範囲内のメッセージを検索
List<MessageWithConversation> recentMessages = advancedRepo.findByTimeRange(
    conversationId,
    Instant.now().minus(Duration.ofHours(1)),
    Instant.now(),
    100
);

// メタデータによってメッセージを検索
List<MessageWithConversation> priorityMessages = advancedRepo.findByMetadata("priority", "high", 50);

// カスタム Redis クエリを実行
List<MessageWithConversation> customResults = advancedRepo.executeQuery("@type:USER @content:Redis", 100);
```

#### メタデータフィールドのインデックス作成 {#_metadata_field_indexing}

カスタムメタデータフィールドでの効率的なクエリを有効にするには、メタデータフィールドの定義を設定できます。

```properties
spring.ai.chat.memory.repository.redis.metadata-fields[0].name=priority
spring.ai.chat.memory.repository.redis.metadata-fields[0].type=tag
spring.ai.chat.memory.repository.redis.metadata-fields[1].name=score
spring.ai.chat.memory.repository.redis.metadata-fields[1].type=numeric
spring.ai.chat.memory.repository.redis.metadata-fields[2].name=category
spring.ai.chat.memory.repository.redis.metadata-fields[2].type=tag
```

サポートされているフィールドタイプは、`tag`（完全一致フィルタリング用）、`text`（全文検索用）、および `numeric`（範囲クエリ用）です。

#### スキーマの初期化 {#_schema_initialization_3}

自動構成により、まだ存在しない場合は起動時に Redis 検索インデックスが自動的に作成されます。
この動作は、`spring.ai.chat.memory.repository.redis.initialize-schema=false` を設定することで無効にできます。

#### 要件 {#_requirements}

- Redis Stack 7.0 以上（Redis Query Engine および RedisJSON モジュールを含む）
- Jedis クライアントライブラリ（依存関係として含まれます）

## Chat Client におけるメモリ {#_memory_in_chat_client}

ChatClient API を使用する場合、複数のやり取りにわたって会話コンテキストを維持するために `ChatMemory` 実装を提供できます。

Spring AI は、ニーズに基づいて `ChatClient` のメモリ動作を構成するために使用できるいくつかの組み込み Advisor を提供しています。

::: warning
現在、ツール呼び出しを実行する際に大規模言語モデルとやり取りされる中間メッセージはメモリに保存されません。これは現在の実装の制限事項であり、将来のリリースで対応される予定です。これらのメッセージを保存する必要がある場合は、[ユーザー制御のツール実行](./tools.md#user-controlled-tool-execution) の手順を参照してください。
:::

- `MessageChatMemoryAdvisor`: 提供された `ChatMemory` 実装を使用して会話メモリを管理するアドバイザー。対話ごとにメモリから会話履歴を取得し、メッセージのコレクションとしてプロンプトに含めます。
- `VectorStoreChatMemoryAdvisor`: 提供された `VectorStore` 実装を使用して会話メモリを管理するアドバイザー。対話ごとにベクターストアから会話履歴を取得し、プレーンテキストとしてシステムメッセージに追加します。

例えば、`MessageChatMemoryAdvisor` で `MessageWindowChatMemory` を使用したい場合は、次のように構成できます。

```java
ChatMemory chatMemory = MessageWindowChatMemory.builder().build();

ChatClient chatClient = ChatClient.builder(chatModel)
    .defaultAdvisors(MessageChatMemoryAdvisor.builder(chatMemory).build())
    .build();
```

`ChatClient` への呼び出しを実行すると、メモリは `MessageChatMemoryAdvisor` によって自動的に管理されます。指定された会話 ID に基づいて、メモリから会話履歴が取得されます。

::: warning
`ChatMemory.CONVERSATION_ID` パラメータは、すべてのメモリアドバイザーで**必須**です。このパラメータを省略した呼び出しは、実行時に `IllegalArgumentException` をスローします。デフォルトの会話 ID は存在しません。
:::

```java
String conversationId = "007";

chatClient.prompt()
    .user("Do I have license to code?")
    .advisors(a -> a.param(ChatMemory.CONVERSATION_ID, conversationId))
    .call()
    .content();
```

### VectorStoreChatMemoryAdvisor {#_vectorstorechatmemoryadvisor}

#### カスタムテンプレート {#_custom_template}

`VectorStoreChatMemoryAdvisor` は、デフォルトのテンプレートを使用して、取得した会話メモリでシステムメッセージを拡張（augment）します。`.promptTemplate()` ビルダーメソッドを介して独自の `PromptTemplate` オブジェクトを提供することで、この動作をカスタマイズできます。

::: info
ここで提供される `PromptTemplate` は、アドバイザーが取得したメモリをシステムメッセージとどのようにマージするかをカスタマイズします。これは、`ChatClient` 自体に（`.templateRenderer()` を使用して）`TemplateRenderer` を構成することとは異なります。後者は、アドバイザーが実行される**前**の初期のユーザー/システムプロンプトコンテンツのレンダリングに影響します。クライアントレベルのテンプレートレンダリングの詳細については、[ChatClient Prompt Templates](./chatclient.md#_prompt_templates) を参照してください。
:::

カスタム `PromptTemplate` では、任意の `TemplateRenderer` 実装を使用できます（デフォルトでは、[StringTemplate](https://www.stringtemplate.org/) エンジンに基づく `StPromptTemplate` を使用します）。重要な要件として、テンプレートには次の 2 つのプレースホルダーが含まれている必要があります。

- 元のシステムメッセージを受け取るための `instructions` プレースホルダー。
- 取得した会話メモリを受け取るための `long_term_memory` プレースホルダー。

## Chat Model におけるメモリ {#_memory_in_chat_model}

`ChatClient` の代わりに `ChatModel` を直接操作する場合は、メモリを明示的に管理できます。

```java
// メモリインスタンスを作成
ChatMemory chatMemory = MessageWindowChatMemory.builder().build();
String conversationId = "007";

// 1 回目のやり取り
UserMessage userMessage1 = new UserMessage("My name is James Bond");
chatMemory.add(conversationId, userMessage1);
ChatResponse response1 = chatModel.call(new Prompt(chatMemory.get(conversationId)));
chatMemory.add(conversationId, response1.getResult().getOutput());

// 2 回目のやり取り
UserMessage userMessage2 = new UserMessage("What is my name?");
chatMemory.add(conversationId, userMessage2);
ChatResponse response2 = chatModel.call(new Prompt(chatMemory.get(conversationId)));
chatMemory.add(conversationId, response2.getResult().getOutput());

// レスポンスには "James Bond" が含まれます
```

## セッションメモリへの移行 {#chat-memory-migration}

[セッションメモリ](./session.md) は `ChatMemory` API を置き換えるものです。
セッションは会話を一連の追加専用（append-only）イベントログとして保持し、プロンプトはそのビューから構築されるため、ウィンドウ処理やコンパクションによって発言内容が失われたり、ターンが途中で分割されたりすることはありません。

| チャットメモリ | セッションメモリ |
| --- | --- |
| `MessageChatMemoryAdvisor.builder(chatMemory)` | `SessionAdvisors.builder(sessionService)`（`spring-ai-session-advisor` より） |
| `ChatMemory.CONVERSATION_ID` | `MemoryAdvisor.CONVERSATION_ID`（同じキー）、または `SessionAdvisors.session(conversationId)` |
| `MessageWindowChatMemory`、`maxMessages` | メモリアドバイザー上のウィンドウ、`EventFilter.lastN`、または [コンパクション](./session/compaction.md) |
| `chatMemory.get(id)`、`add(id, messages)`、`clear(id)` | `sessionService.getActiveMessages(id)`、`appendMessage(id, message)`、`delete(id)`（最初にセッションを作成: `findOrCreate`） |
| `ChatMemoryRepository`、`InMemoryChatMemoryRepository` | `SessionRepository`、`InMemorySessionRepository` |
| `JdbcChatMemoryRepository`、`spring-ai-starter-model-chat-memory-repository-jdbc` | `JdbcSessionRepository`、`spring-ai-starter-model-session-jdbc`: PostgreSQL、MySQL、MariaDB、Microsoft SQL Server、および H2 |
| Cassandra、Neo4j、MongoDB、Redis リポジトリ。HSQLDB、Oracle、SQLite 方言 | 現時点ではセッションに対応するものは未提供。これらモジュールが削除される 3.0.0 より前に計画されています。それまでは、ストアは `SessionRepository` を実装して `spring-ai-test` の `AbstractSessionRepositoryContractTests` で検証し、方言は `JdbcSessionRepositoryDialect` を実装します。 |

コンテキストキーは同じままであるため、`ChatMemory.CONVERSATION_ID` を設定するリクエストはそのままセッションアドバイザーに届きます。

```java
// 移行前
ChatClient chatClient = ChatClient.builder(chatModel)
    .defaultAdvisors(MessageChatMemoryAdvisor.builder(chatMemory).build())
    .build();

// 移行後
ChatClient chatClient = ChatClient.builder(chatModel)
    .defaultAdvisors(SessionAdvisors.builder(sessionService).build())
    .build();

chatClient.prompt()
    .user("Hello")
    .advisors(SessionAdvisors.session(conversationId))
    .call()
    .content();
```

クラスパスに `spring-ai-starter-model-session-jdbc` がある場合、`SessionService` はアプリケーションの `DataSource` 上で自動構成されます。

2 つのストア間でテーブルは共有されません。`SPRING_AI_CHAT_MEMORY` に保持されている会話は、セッションメモリからは読み取られません。