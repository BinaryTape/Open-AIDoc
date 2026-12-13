# PostgresML 嵌入向量 (Embeddings)

Spring AI 支援 PostgresML 文字嵌入向量模型。

嵌入向量是文字的數值化表示。
它們用於將詞彙和句子表示為向量（即數字陣列）。
嵌入向量可用於尋找相似的文字片段（透過距離度量比較數值向量的相似度），也可以用作其他機器學習模型的輸入特徵，因為大多數演算法無法直接使用文字。

許多預先訓練好的 LLM（大型語言模型）皆可用於在 PostgresML 中從文字產生嵌入向量。
你可以在 Hugging Face 上瀏覽所有可用的[模型](https://huggingface.co/models?library=sentence-transformers)以尋找最佳解決方案。

## 新增儲存庫與 BOM {#_add_repositories_and_bom}

Spring AI 構件已發佈於 Maven Central 和 Spring Snapshot 儲存庫。
請參閱[構件儲存庫](../../getting-started.md#artifact-repositories)章節，將這些儲存庫新增至你的建構系統。

為了協助相依性管理，Spring AI 提供了 BOM（物料清單，Bill of Materials），以確保整個專案中使用一致的 Spring AI 版本。請參閱[相依性管理](../../getting-started.md#dependency-management)章節，將 Spring AI BOM 新增至你的建構系統。

## 自動配置 {#_auto_configuration}

::: info
Spring AI 自動配置與 Starter 模組的構件名稱發生了重大變更。
詳情請參閱[升級說明](https://docs.spring.io/spring-ai/reference/upgrade-notes.html)。
:::

Spring AI 為 PostgresML 嵌入模型提供了 Spring Boot 自動配置。
若要啟用，請將以下相依性新增至專案的 Maven `pom.xml` 檔案中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-postgresml-embedding</artifactId>
</dependency>
```

或新增至你的 Gradle `build.gradle` 建構檔案中：

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-model-postgresml-embedding'
}
```

::: tip
請參閱[相依性管理](../../getting-started.md#dependency-management)章節，將 Spring AI BOM 新增至你的建構檔案中。
:::

使用 `spring.ai.postgresml.embedding.*` 屬性來配置你的 `PostgresMlEmbeddingModel`。

### 嵌入屬性 {#_embedding_properties}

::: info
啟用與停用嵌入自動配置現在是透過前綴為 `spring.ai.model.embedding` 的頂層屬性進行配置。

若要啟用：spring.ai.model.embedding=postgresml（預設已啟用）

若要停用：spring.ai.model.embedding=none（或任何不符合 postgresml 的值）

此變更是為了允許配置多個模型。
:::

前綴 `spring.ai.postgresml.embedding` 是用於配置 PostgresML 嵌入向量之 `EmbeddingModel` 實作的屬性前綴。

<table>
<tbody>
<tr>
<td>

屬性

</td>
<td>

說明

</td>
<td>

預設值

</td>
</tr>
<tr>
<td>

spring.ai.postgresml.embedding.enabled（已移除且不再有效）

</td>
<td>

啟用 PostgresML 嵌入模型。

</td>
<td>

true

</td>
</tr>
<tr>
<td>

spring.ai.model.embedding

</td>
<td>

啟用 PostgresML 嵌入模型。

</td>
<td>

postgresml

</td>
</tr>
<tr>
<td>

spring.ai.postgresml.embedding.create-extension

</td>
<td>

執行 SQL 'CREATE EXTENSION IF NOT EXISTS pgml' 以啟用擴充套件

</td>
<td>

false

</td>
</tr>
<tr>
<td>

spring.ai.postgresml.embedding.transformer

</td>
<td>

用於嵌入向量的 Hugging Face transformer 模型。

</td>
<td>

distilbert-base-uncased

</td>
</tr>
<tr>
<td>

spring.ai.postgresml.embedding.kwargs

</td>
<td>

額外的 transformer 特定選項。

</td>
<td>

空 Map

</td>
</tr>
<tr>
<td>

spring.ai.postgresml.embedding.vector-type

</td>
<td>

用於嵌入向量的 PostgresML 向量型別。支援兩個選項：`PG_ARRAY` 和 `PG_VECTOR`。

</td>
<td>

PG_ARRAY

</td>
</tr>
<tr>
<td>

spring.ai.postgresml.embedding.metadata-mode

</td>
<td>

文件元資料聚合模式

</td>
<td>

EMBED

</td>
</tr>
</tbody>
</table>

::: tip
所有以 `spring.ai.postgresml.embedding` 為前綴的屬性，皆可在執行期透過向 `EmbeddingRequest` 呼叫中新增請求專屬的[執行期選項](#embedding-options)來覆寫。
:::

## 執行期選項 {#embedding-options}

使用 [PostgresMlEmbeddingOptions.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-openai/src/main/java/org/springframework/ai/postgresml/PostgresMlEmbeddingOptions.java) 來為 `PostgresMlEmbeddingModel` 配置選項，例如要使用的模型等。

啟動時，你可以將 `PostgresMlEmbeddingOptions` 傳遞給 `PostgresMlEmbeddingModel` 建構函式，以配置所有嵌入請求所使用的預設選項。

在執行期，你可以在 `EmbeddingRequest` 中使用 `PostgresMlEmbeddingOptions` 來覆寫預設選項。

例如，覆寫特定請求的預設模型名稱：

```java

EmbeddingResponse embeddingResponse = embeddingModel.call(
    new EmbeddingRequest(List.of("Hello World", "World is big and salvation is near"),
            PostgresMlEmbeddingOptions.builder()
                .transformer("intfloat/e5-small")
                .vectorType(VectorType.PG_ARRAY)
                .kwargs(Map.of("device", "gpu"))
                .build()));
```

## 控制器範例 {#_sample_controller}

這將建立一個可注入至你的類別中的 `EmbeddingModel` 實作。
以下是使用 `EmbeddingModel` 實作的簡單 `@Controller` 類別範例。

```application.properties
spring.ai.postgresml.embedding.transformer=distilbert-base-uncased
spring.ai.postgresml.embedding.vector-type=PG_ARRAY
spring.ai.postgresml.embedding.metadata-mode=EMBED
spring.ai.postgresml.embedding.kwargs.device=cpu
```

```java
@RestController
public class EmbeddingController {

    private final EmbeddingModel embeddingModel;

    @Autowired
    public EmbeddingController(EmbeddingModel embeddingModel) {
        this.embeddingModel = embeddingModel;
    }

    @GetMapping("/ai/embedding")
    public Map embed(@RequestParam(value = "message", defaultValue = "Tell me a joke") String message) {
        EmbeddingResponse embeddingResponse = this.embeddingModel.embedForResponse(List.of(message));
        return Map.of("embedding", embeddingResponse);
    }
}
```

## 手動配置 {#_manual_configuration}

除了使用 Spring Boot 自動配置之外，你也可以手動建立 `PostgresMlEmbeddingModel`。
為此，請將 `spring-ai-postgresml` 相依性新增至專案的 Maven `pom.xml` 檔案中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-postgresml</artifactId>
</dependency>
```

或新增至你的 Gradle `build.gradle` 建構檔案中：

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-postgresml'
}
```

::: tip
請參閱[相依性管理](../../getting-started.md#dependency-management)章節，將 Spring AI BOM 新增至你的建構檔案中。
:::

接下來，建立一個 `PostgresMlEmbeddingModel` 執行個體，並使用它來計算兩段輸入文字之間的相似度：

```java
var jdbcTemplate = new JdbcTemplate(dataSource); // 你的 postgresml 資料來源

PostgresMlEmbeddingModel embeddingModel = new PostgresMlEmbeddingModel(this.jdbcTemplate,
        PostgresMlEmbeddingOptions.builder()
            .transformer("distilbert-base-uncased") // huggingface transformer 模型名稱。
            .vectorType(VectorType.PG_VECTOR) // PostgreSQL 中的向量型別。
            .kwargs(Map.of("device", "cpu")) // 選用引數。
            .metadataMode(MetadataMode.EMBED) // 文件元資料模式。
            .build());

embeddingModel.afterPropertiesSet(); // 初始化 jdbc 範本與資料庫。

EmbeddingResponse embeddingResponse = this.embeddingModel
	.embedForResponse(List.of("Hello World", "World is big and salvation is near"));
```

::: info
手動建立時，必須在設定屬性之後且在使用用戶端之前呼叫 `afterPropertiesSet()`。
將 PostgresMlEmbeddingModel 建立為 `@Bean` 會更加方便（也是建議的做法）。
這樣你就不需要手動呼叫 `afterPropertiesSet()`：
:::

```java
@Bean
public EmbeddingModel embeddingModel(JdbcTemplate jdbcTemplate) {
    return new PostgresMlEmbeddingModel(jdbcTemplate,
        PostgresMlEmbeddingOptions.builder()
             ....
            .build());
}
```