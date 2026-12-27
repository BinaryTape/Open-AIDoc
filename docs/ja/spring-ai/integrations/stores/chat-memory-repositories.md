# チャットメモリーリポジトリ (Chat Memory Repositories)

::: warning
`ChatMemory` APIおよびそのリポジトリは 2.1.0 以降非推奨となっており、3.0.0 で削除される予定です。
代わりに [セッションメモリー](../../memory/session/index.md) を使用してください。[セッションメモリーへの移行](../../upgrading/session-memory.md) にて、両者のマッピングについて説明しています。
セッションメモリーには [JDBC ストア](./session-jdbc.md) が用意されています。また、非推奨のリポジトリが削除される 3.0.0 までに、Cassandra、Neo4j、MongoDB、Redis 向けのセッションストアも計画されています。
:::

Spring AI は、チャットメモリーを保存するための `ChatMemoryRepository` 抽象化を提供しています。
このセクションでは、Spring AI が提供する組み込みのリポジトリとその使用方法について説明しますが、必要に応じて独自のリポジトリを実装することも可能です。

## インメモリーリポジトリ {#_in_memory_repository}

`InMemoryChatMemoryRepository` は、`ConcurrentHashMap` を使用してメッセージをメモリー内に保存します。

デフォルトでは、他のリポジトリが設定されていない場合、Spring AI はアプリケーションで直接使用できる `InMemoryChatMemoryRepository` 型の `ChatMemoryRepository` Bean を自動構成します。

```java
@Autowired
ChatMemoryRepository chatMemoryRepository;
```

`InMemoryChatMemoryRepository` を手動で作成したい場合は、以下のように行えます。

```java
ChatMemoryRepository repository = new InMemoryChatMemoryRepository();
```

## JdbcChatMemoryRepository {#_jdbcchatmemoryrepository}

`JdbcChatMemoryRepository` は、JDBC を使用してリレーショナルデータベースにメッセージを保存する組み込みの実装です。
複数のデータベースをすぐに使える状態でサポートしており、チャットメモリーの永続的なストレージを必要とするアプリケーションに適しています。

メッセージは昇順（最も古いものから最新のものへ）で取得されます。これは、LLM の会話履歴で想定される形式です。
順序は、会話内での各メッセージの位置を記録する `sequence_id` カラムによって維持されます。
また、各メッセージには作成日時の `timestamp` も保存され、アプリケーション側でメッセージの作成日時を表示できるように、メッセージメタデータ内の `JdbcChatMemoryRepository.CONVERSATION_TS` キーに `java.time.Instant` として公開されます。

::: warning
**`JdbcChatMemoryRepository` はツール呼び出しメッセージをサポートしていません。**
ツール呼び出しを含む `AssistantMessage` インスタンスおよび `ToolResponseMessage` インスタンスは保存時に通知なく除外（フィルタリング）され、取得された会話履歴には表示されません。
アプリケーションでツール呼び出しを使用する場合は、すべてのメッセージタイプを永続化する [JDBC セッションリポジトリ](./session-jdbc.md) を備えた [セッションメモリー](../../memory/session/index.md) を使用してください。
:::

まず、プロジェクトに以下の依存関係を追加します。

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

Spring AI は `JdbcChatMemoryRepository` の自動構成を提供しており、アプリケーションで直接使用できます。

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

### メッセージのタイムスタンプの読み取り {#_reading_message_timestamps}

保存された各メッセージには、作成された日時が記録されます。
タイムスタンプは、メッセージメタデータ内の `JdbcChatMemoryRepository.CONVERSATION_TS` キーから `java.time.Instant` として取得できるため、UI でメッセージの時刻を表示する際に役立ちます。

```java
List<Message> messages = chatMemory.get(conversationId);
for (Message message : messages) {
    Instant createdAt = (Instant) message.getMetadata().get(JdbcChatMemoryRepository.CONVERSATION_TS);
}
```

会話が再度保存されてもタイムスタンプは保持されるため、メッセージはその会話が存在する限り元の作成日時を維持します。

### サポートされているデータベースと言語（方言 / Dialect）の抽象化 {#_supported_databases_and_dialect_abstraction}

Spring AI は、Dialect の抽象化を介して複数のリレーショナルデータベースをサポートしています。
標準で以下のデータベースがサポートされています。

- PostgreSQL
- MySQL / MariaDB
- SQL Server
- HSQLDB
- Oracle Database
- H2
- SQLite

`JdbcChatMemoryRepositoryDialect.from(DataSource)` は、JDBC メタデータ内のデータベース製品名から Dialect を検出します。
自動構成でもこれが使用され、Dialect を設定しない場合はビルダーでも同様に使用されます。
上記の一覧にないデータベース、または製品名が読み取れないデータベースには PostgreSQL の Dialect が適用されるため、そのようなデータベースを使用する場合は明示的に Dialect を設定してください。
`JdbcChatMemoryRepositoryDialect` インターフェースを実装することで、他のデータベースへのサポートを拡張できます。

### 構成プロパティ {#_configuration_properties}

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

スキーマを初期化するタイミングを制御します。設定値: `embedded` (デフォルト)、`always`、`never`。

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

初期化に使用するスキーマスクリプトの場所。`classpath:` URL およびプラットフォームのプレースホルダーをサポートします。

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

*自動検出 (auto-detected)*

</td>
</tr>
</tbody>
</table>

### スキーマの初期化 {#_schema_initialization}

自動構成により、起動時にデータベース固有のベンダー別 SQL スクリプトを使用して `SPRING_AI_CHAT_MEMORY` テーブルが自動的に作成されます。
デフォルトでは、スキーマの初期化は組み込みデータベース（H2、HSQL、Derby など）に対してのみ実行されます。

::: info
2.0.0 以降、スキーマにはメッセージの順序を決定する `sequence_id` カラムが、既存の `timestamp` カラム（メッセージメタデータを介して公開されるようになりました）とともに追加されました。
既存のアプリケーションをアップグレードするには、この新しいカラムを追加する必要があります。移行手順については [アップグレードノート](../../upgrading/index.md) を参照してください。
:::

スキーマの初期化は、`spring.ai.chat.memory.repository.jdbc.initialize-schema` プロパティを使用して制御できます。

```properties
spring.ai.chat.memory.repository.jdbc.initialize-schema=embedded # 組み込みDBのみ（デフォルト）
spring.ai.chat.memory.repository.jdbc.initialize-schema=always   # 常に初期化する
spring.ai.chat.memory.repository.jdbc.initialize-schema=never    # 初期化しない（Flyway/Liquibase と併用する場合に便利）
```

スキーマスクリプトの場所を上書きするには、以下を使用します。

```properties
spring.ai.chat.memory.repository.jdbc.schema=classpath:/custom/path/schema-mysql.sql
```

### 方言 (Dialect) の拡張 {#_extending_dialects}

新しいデータベースのサポートを追加するには、`JdbcChatMemoryRepositoryDialect` インターフェースを実装し、メッセージの検索、挿入、および削除を行う SQL を提供します。
作成したカスタム Dialect は、リポジトリビルダーに渡すことができます。

```java
ChatMemoryRepository chatMemoryRepository = JdbcChatMemoryRepository.builder()
    .jdbcTemplate(jdbcTemplate)
    .dialect(new MyCustomDbDialect())
    .build();
```

## CassandraChatMemoryRepository {#_cassandrachatmemoryrepository}

`CassandraChatMemoryRepository` は Apache Cassandra を使用してメッセージを保存します。
チャットメモリーの永続的なストレージを必要とするアプリケーション、特に可用性、耐久性、スケーラビリティが求められる場合や、Time-to-Live (TTL) 機能を活用する場合に適しています。

`CassandraChatMemoryRepository` は時系列スキーマを採用しており、過去のすべてのチャットウィンドウの記録を保持するため、ガバナンスや監査に役立ちます。
TTL には例えば 3 年などの値を設定することをお勧めします。

メッセージはタイムスタンプの昇順（最も古いものから最新のものへ）で取得されます。これは、LLM の会話履歴で想定される形式です。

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

Spring AI は、アプリケーションで直接使用できる `CassandraChatMemoryRepository` の自動構成を提供しています。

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
    .create(CassandraChatMemoryRepositoryConfig.builder().withCqlSession(cqlSession).build());

ChatMemory chatMemory = MessageWindowChatMemory.builder()
    .chatMemoryRepository(chatMemoryRepository)
    .maxMessages(10)
    .build();
```

### 構成プロパティ {#_configuration_properties_2}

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

`spring.cassandra.contact-points`

</td>
<td>

クラスター検出を開始するためのホスト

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

`spring.cassandra.local-datacenter`

</td>
<td>

接続先の Cassandra データセンター

</td>
<td>

</td>
</tr>
<tr>
<td>

`spring.ai.chat.memory.repository.cassandra.time-to-live`

</td>
<td>

Cassandra に書き込まれるメッセージの Time-to-Live (TTL)。`Duration` 形式で指定（例: `1095d`）

</td>
<td>

*期限なし (no expiration)*

</td>
</tr>
<tr>
<td>

`spring.ai.chat.memory.repository.cassandra.keyspace`

</td>
<td>

Cassandra のキースペース

</td>
<td>

`springframework`

</td>
</tr>
<tr>
<td>

`spring.ai.chat.memory.repository.cassandra.messages-column`

</td>
<td>

メッセージ用の Cassandra カラム名

</td>
<td>

`messages`

</td>
</tr>
<tr>
<td>

`spring.ai.chat.memory.repository.cassandra.table`

</td>
<td>

Cassandra のテーブル

</td>
<td>

`ai_chat_memory`

</td>
</tr>
<tr>
<td>

`spring.ai.chat.memory.repository.cassandra.initialize-schema`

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

### スキーマの初期化 {#_schema_initialization_2}

自動構成により、`ai_chat_memory` テーブルが自動的に作成されます。

プロパティ `spring.ai.chat.memory.repository.cassandra.initialize-schema` を `false` に設定することで、スキーマの初期化を無効にできます。

::: warning
**`CassandraChatMemoryRepository` はツール呼び出しメッセージをサポートしていません。**
ツール呼び出しを含む `AssistantMessage` インスタンスおよび `ToolResponseMessage` インスタンスは保存時に通知なく除外（フィルタリング）され、取得された会話履歴には表示されません。
アプリケーションでツール呼び出しを使用する場合は、すべてのメッセージタイプを永続化する [JDBC セッションリポジトリ](./session-jdbc.md) を備えた [セッションメモリー](../../memory/session/index.md) を使用してください。
:::

## Neo4j ChatMemoryRepository {#_neo4j_chatmemoryrepository}

`Neo4jChatMemoryRepository` は、プロパティグラフデータベース内のノードとリレーションシップとしてチャットメッセージを保存するために Neo4j を使用する組み込みの実装です。
チャットメモリーの永続化に Neo4j のグラフ機能を活用したいアプリケーションに適しています。

メッセージはメッセージインデックスの昇順（最も古いものから最新のものへ）で取得されます。これは、LLM の会話履歴で想定される形式です。

まず、プロジェクトに以下の依存関係を追加します。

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

Spring AI は、アプリケーションで直接使用できる `Neo4jChatMemoryRepository` の自動構成を提供しています。

```java
@Autowired
Neo4jChatMemoryRepository chatMemoryRepository;

ChatMemory chatMemory = MessageWindowChatMemory.builder()
    .chatMemoryRepository(chatMemoryRepository)
    .maxMessages(10)
    .build();
```

`Neo4jChatMemoryRepository` を手動で作成したい場合は、Neo4j の `Driver` インスタンスを使用して構築された `Neo4jChatMemoryRepositoryConfig` を指定して作成できます。

```java
ChatMemoryRepository chatMemoryRepository = new Neo4jChatMemoryRepository(
    Neo4jChatMemoryRepositoryConfig.builder()
        .withDriver(driver)
        .build());

ChatMemory chatMemory = MessageWindowChatMemory.builder()
    .chatMemoryRepository(chatMemoryRepository)
    .maxMessages(10)
    .build();
```

### 構成プロパティ {#_configuration_properties_3}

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

ツール呼び出しを保存するノードのラベル（Assistant Message 内など）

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

メッセージメタデータを保存するノードのラベル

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
ラベルの値は有効な Neo4j 識別子である必要があります。つまり、文字またはアンダースコアで始まり、文字、数字、またはアンダースコアのみを含めることができます。
これらの要件を満たさない値を指定すると、アプリケーションの起動時に `IllegalArgumentException` がスローされます。
:::

### インデックスの初期化 {#_index_initialization}

Neo4j リポジトリは、パフォーマンスを最適化するために、会話 ID とメッセージインデックスのインデックスが作成されていることを自動的に保証します。
カスタムラベルを使用している場合、それらのラベルに対してもインデックスが作成されます。
スキーマの初期化は不要ですが、Neo4j インスタンスにアプリケーションからアクセスできることを確認しておく必要があります。

## CosmosDBChatMemoryRepository {#_cosmosdbchatmemoryrepository}

`CosmosDBChatMemoryRepository` チャットメモリーリポジトリのサポートは、Azure Cosmos DB チームによってメンテナンスされている外部モジュールとして利用可能です。
詳細については、[関連ドキュメント](https://azurecosmosdb.github.io/spring-ai/docs/chat-memory.html) を参照してください。

## MongoChatMemoryRepository {#_mongochatmemoryrepository}

`MongoChatMemoryRepository` は、メッセージを保存するために MongoDB を使用する組み込みの実装です。
チャットメモリーの永続化に柔軟なドキュメント指向データベースを必要とするアプリケーションに適しています。

メッセージはタイムスタンプの昇順（最も古いものから最新のものへ）で取得されます。これは、LLM の会話履歴で想定される形式です。
この順序は、すべてのチャットメモリーリポジトリの実装で一貫しています。

::: warning
**`MongoChatMemoryRepository` はツール呼び出しメッセージをサポートしていません。**
ツール呼び出しを含む `AssistantMessage` インスタンスおよび `ToolResponseMessage` インスタンスは保存時に通知なく除外（フィルタリング）され、取得された会話履歴には表示されません。
アプリケーションでツール呼び出しを使用する場合は、すべてのメッセージタイプを永続化する [JDBC セッションリポジトリ](./session-jdbc.md) を備えた [セッションメモリー](../../memory/session/index.md) を使用してください。
:::

まず、プロジェクトに以下の依存関係を追加します。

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

Spring AI は、アプリケーションで直接使用できる `MongoChatMemoryRepository` の自動構成を提供しています。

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

### 構成プロパティ {#_configuration_properties_4}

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

起動時にインデックスを作成するかどうか。TTL 値を変更すると、TTL インデックスが削除され、再作成されます。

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

MongoDB に書き込まれるメッセージの Time-to-Live (TTL)。`Duration` 形式で指定（例: `30d`）。TTL インデックスを介してのみ有効になるため、`create-indices=true` が必要です。`0` を指定するとメッセージは無期限に保存されます。

</td>
<td>

`0`

</td>
</tr>
</tbody>
</table>

### コレクションの初期化 {#_collection_initialization}

メッセージは `ai_chat_memory` コレクションに保存され、このコレクションは MongoDB への初回の書き込み時に作成されます。
`spring.ai.chat.memory.repository.mongo.create-indices=true` を設定すると、自動構成によって起動時に `conversationId` と `timestamp` のインデックスが作成され、`ttl` が設定されている場合は `timestamp` の TTL インデックスも作成されます。

## RedisChatMemoryRepository {#_redischatmemoryrepository}

::: warning
`RedisChatMemoryRepository`、`AdvancedRedisChatMemoryRepository`、およびそれらの自動構成は 2.1.0 以降非推奨となっており、3.0.0 で削除される予定です。
現時点では Redis 向けのセッションストアはありませんが、このモジュールが削除される 3.0.0 までに計画されています。
:::

`RedisChatMemoryRepository` は、Redis Stack（Redis Query Engine および RedisJSON を含む）を使用してチャットメッセージを保存する組み込みの実装です。
オプションの TTL (Time-to-Live) サポートと高度なクエリ機能を備え、チャットメモリーの高性能で低レイテンシーな永続化を必要とするアプリケーションに適しています。

このリポジトリはメッセージを JSON ドキュメントとして保存し、効率的なクエリのために検索インデックスを作成します。
また、コンテンツ、タイプ、時間範囲、およびメタデータによってメッセージを検索するための `AdvancedRedisChatMemoryRepository` インターフェースを介した拡張クエリ機能も提供します。

メッセージはタイムスタンプの昇順（最も古いものから最新のものへ）で取得されます。これは、LLM の会話履歴で想定される形式です。

まず、プロジェクトに以下の依存関係を追加します。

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

Spring AI は、アプリケーションで直接使用できる `RedisChatMemoryRepository` の自動構成を提供しています。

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

### 構成プロパティ {#_configuration_properties_5}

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

Redis サーバーのホスト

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

Redis サーバーのポート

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

Redis ACL のユーザー名

</td>
<td>

*なし (none)*

</td>
</tr>
<tr>
<td>

`spring.ai.chat.memory.repository.redis.password`

</td>
<td>

Redis サーバーのパスワード

</td>
<td>

*なし (none)*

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

チャットメモリーエントリーのキープレフィックス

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

チャットメモリーエントリーの有効期間 (TTL)（例: `24h`、`30d`）

</td>
<td>

*期限なし (no expiration)*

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

1 つの会話あたりに返却するメッセージの最大数

</td>
<td>

`1000`

</td>
</tr>
</tbody>
</table>

### 高度なクエリ {#_advanced_querying}

`RedisChatMemoryRepository` は `AdvancedRedisChatMemoryRepository` も実装しており、拡張クエリ機能を提供します。

```java
// 高度な機能にアクセスするためにキャストする
AdvancedRedisChatMemoryRepository advancedRepo = (AdvancedRedisChatMemoryRepository) chatMemoryRepository;

// すべての会話からタイプ別にメッセージを検索する
List<MessageWithConversation> userMessages = advancedRepo.findByType(MessageType.USER, 100);

// 特定のコンテンツを含むメッセージを検索する
List<MessageWithConversation> results = advancedRepo.findByContent("Spring AI", 50);

// 時間範囲内のメッセージを検索する
List<MessageWithConversation> recentMessages = advancedRepo.findByTimeRange(
    conversationId,
    Instant.now().minus(Duration.ofHours(1)),
    Instant.now(),
    100
);

// メタデータによってメッセージを検索する
List<MessageWithConversation> priorityMessages = advancedRepo.findByMetadata("priority", "high", 50);

// カスタム Redis クエリを実行する
List<MessageWithConversation> customResults = advancedRepo.executeQuery("@type:USER @content:Redis", 100);
```

### メタデータフィールドのインデックス作成 {#_metadata_field_indexing}

カスタムメタデータフィールドでの効率的なクエリを可能にするために、メタデータフィールドの定義を構成できます。

```properties
spring.ai.chat.memory.repository.redis.metadata-fields[0].name=priority
spring.ai.chat.memory.repository.redis.metadata-fields[0].type=tag
spring.ai.chat.memory.repository.redis.metadata-fields[1].name=score
spring.ai.chat.memory.repository.redis.metadata-fields[1].type=numeric
spring.ai.chat.memory.repository.redis.metadata-fields[2].name=category
spring.ai.chat.memory.repository.redis.metadata-fields[2].type=tag
```

サポートされているフィールドタイプは、`tag`（完全一致フィルタリング用）、`text`（全文検索用）、および `numeric`（範囲クエリ用）です。

### スキーマの初期化 {#_schema_initialization_3}

自動構成により、起動時に Redis 検索インデックスがまだ存在しない場合は自動的に作成されます。
この動作は、`spring.ai.chat.memory.repository.redis.initialize-schema=false` を設定することで無効にできます。

### 要件 {#_requirements}

- Redis Stack 7.0 以上（Redis Query Engine および RedisJSON モジュールを含む）
- Jedis クライアントライブラリ（依存関係として含まれています）