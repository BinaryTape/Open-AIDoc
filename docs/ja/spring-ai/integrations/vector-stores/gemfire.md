# GemFire Vector Store

このセクションでは、ドキュメントの埋め込み（embedding）を保存し、類似度検索を実行するための `GemFireVectorStore` のセットアップ手順を説明します。

[GemFire](https://tanzu.vmware.com/gemfire) は、極めて高速に読み書き処理を実行する分散インメモリKey-Valueストアです。
高可用性を持つ並行メッセージキュー、継続的な可用性、そしてダウンタイムなしに動的にスケール可能なイベント駆動型アーキテクチャを提供します。
高性能なリアルタイムアプリケーションをサポートするためにデータサイズの要件が増加しても、GemFire は容易にリニア（線形）にスケールできます。

[GemFire VectorDB](https://docs.vmware.com/en/VMware-GemFire-VectorDB/1.0/gemfire-vectordb/overview.html) は GemFire の機能を拡張し、ベクトルの保存、取得、類似度検索を効率的に実行する汎用的なベクトルデータベースとして機能します。

## 前提条件 {#_prerequisites}

1. GemFire VectorDB 拡張機能が有効になっている GemFire クラスター

   - [GemFire VectorDB 拡張機能のインストール](https://docs.vmware.com/en/VMware-GemFire-VectorDB/1.0/gemfire-vectordb/install.html)

2. ドキュメントの埋め込みを計算するための `EmbeddingModel` Bean。
   詳細については、[EmbeddingModel](../../models/embeddings.md#available-implementations) セクションを参照してください。
   ローカルマシン上で実行する選択肢として、[ONNX](../models/transformers.md) と all-MiniLM-L6-v2 Sentence Transformers があります。

## 自動設定 {#_auto_configuration}

プロジェクトの Maven ビルドファイル `pom.xml` に GemFire VectorStore Spring Boot starter を追加します。

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-vector-store-gemfire</artifactId>
</dependency>
```

または Gradle の `build.gradle` ファイルに追加します。

```xml
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-vector-store-gemfire'
}
```

### 設定プロパティ {#_configuration_properties}

Spring Boot の設定で以下のプロパティを使用して、`GemFireVectorStore` をさらに細かく構成できます。

| プロパティ | デフォルト値 |
| --- | --- |
| `spring.ai.vectorstore.gemfire.host` | localhost |
| `spring.ai.vectorstore.gemfire.port` | 8080 |
| `spring.ai.vectorstore.gemfire.initialize-schema` | `false` |
| `spring.ai.vectorstore.gemfire.index-name` | spring-ai-gemfire-index |
| `spring.ai.vectorstore.gemfire.beam-width` | 100 |
| `spring.ai.vectorstore.gemfire.max-connections` | 16 |
| `spring.ai.vectorstore.gemfire.vector-similarity-function` | COSINE |
| `spring.ai.vectorstore.gemfire.fields` | [] |
| `spring.ai.vectorstore.gemfire.buckets` | 0 |
| `spring.ai.vectorstore.gemfire.username` | null |
| `spring.ai.vectorstore.gemfire.password` | null |
| `spring.ai.vectorstore.gemfire.token` | null |

## 手動設定 {#_manual_configuration}

Spring Boot の自動設定を使用せず、`GemFireVectorStore` のみを使用する場合は、プロジェクトの Maven `pom.xml` に以下の依存関係を追加します。

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-gemfire-store</artifactId>
</dependency>
```

Gradle ユーザーの場合は、`GemFireVectorStore` のみを使用するために `build.gradle` ファイルの dependencies ブロックに以下を追加します。

```text
dependencies {
    implementation 'org.springframework.ai:spring-ai-gemfire-store'
}
```

## 使用方法 {#_usage}

以下は、自動設定を使用する代わりに `GemFireVectorStore` のインスタンスを作成するサンプルです。

```java
@Bean
public GemFireVectorStore vectorStore(EmbeddingModel embeddingModel) {
    return GemFireVectorStore.builder(embeddingModel)
        .host("localhost")
        .port(7071)
        .username("my-user-name")
        .password("my-password")
        .indexName("my-vector-index")
        .fields(new String[] {"country", "year", "activationDate"}) // オプション: メタデータフィルタリング用のフィールド
        .initializeSchema(true)
        .build();
}
```

::: info
デフォルト設定では、`localhost:8080` の GemFire クラスターに接続します。
:::

- アプリケーション内でいくつかのドキュメントを作成します。

```java
List<Document> documents = List.of(
   new Document("Spring AI rocks!! Spring AI rocks!! Spring AI rocks!! Spring AI rocks!! Spring AI rocks!!", Map.of("country", "UK", "year", 2020)),
   new Document("The World is Big and Salvation Lurks Around the Corner", Map.of()),
   new Document("You walk forward facing the past and you turn back toward the future.", Map.of("country", "NL", "year", 2023)));
```

- ドキュメントをベクトルストアに追加します。

```java
vectorStore.add(documents);
```

- 類似度検索を使用してドキュメントを取得します。

```java
List<Document> results = vectorStore.similaritySearch(
   SearchRequest.builder().query("Spring").topK(5).build());
```

これにより、"Spring AI rocks!!" というテキストを含むドキュメントが取得されます。

類似度しきい値（similarity threshold）を使用して結果の件数を制限することもできます。

```java
List<Document> results = vectorStore.similaritySearch(
   SearchRequest.builder().query("Spring").topK(5)
      .similarityThreshold(0.5d).build());
```

## メタデータフィルタリング {#_metadata_filtering}

GemFire VectorStore でも、汎用的でポータブルな[メタデータフィルター](../../rag/vector-store/filters.md)を活用できます。

たとえば、テキスト表現言語を使用できます。

```java
vectorStore.similaritySearch(SearchRequest.builder()
        .query("The World")
        .topK(5)
        .similarityThreshold(0.7)
        .filterExpression("country == 'BG' && year >= 2020").build());
```

または、`Filter.Expression` DSL を使用してプログラムで記述することもできます。

```java
FilterExpressionBuilder b = new FilterExpressionBuilder();

vectorStore.similaritySearch(SearchRequest.builder()
        .query("The World")
        .topK(5)
        .similarityThreshold(0.7)
        .filterExpression(b.and(
                b.eq("country", "BG"),
                b.gte("year", 2020)).build()).build());
```

::: info
これらの（ポータブルな）フィルター式は、GemFire VectorDB 独自のクエリ形式に自動的に変換されます。
:::

たとえば、以下のポータブルなフィルター式は、

```sql
country == 'BG' && year >= 2020
```

GemFire VectorDB 独自のフィルター形式へと変換されます。

```text
country:BG AND year:[2020 TO *]
```

GemFire VectorStore は、幅広いフィルター操作をサポートしています。

- ***等価（Equality）***: `country == 'BG'` → `country:BG`
- ***不等価（Inequality）***: `city != 'Sofia'` → `city: NOT Sofia`
- ***より大きい（Greater Than）***: `year > 2020` → `year:{2020 TO *]`
- ***以上（Greater Than or Equal）***: `year >= 2020` → `year:[2020 TO *]`
- ***より小さい（Less Than）***: `year < 2025` → `year:[* TO 2025}`
- ***以下（Less Than or Equal）***: `year <= 2025` → `year:[* TO 2025]`
- ***IN***: `country in ['BG', 'NL']` → `country:(BG OR NL)`
- ***NOT IN***: `country nin ['BG', 'NL']` → `NOT country:(BG OR NL)`
- ***AND/OR***: 条件を結合するための論理演算子
- ***グループ化（Grouping）***: 複雑な式には括弧を使用
- ***日付フィルタリング（Date Filtering）***: ISO 8601 形式の日付値（例: `2024-01-07T14:29:12Z`）

::: warning
GemFire VectorStore でメタデータフィルタリングを使用するには、ベクトルストアの作成時にフィルタリング対象のメタデータフィールドを指定する必要があります。
これは、ビルダーの `fields` パラメーターを使用して設定します。

```java
GemFireVectorStore.builder(embeddingModel)
    .fields(new String[] {"country", "year", "activationDate"})
    .build();
```

または、設定プロパティを介して指定します。

```properties
spring.ai.vectorstore.gemfire.fields=country,year,activationDate
```
:::