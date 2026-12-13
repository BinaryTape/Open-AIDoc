# Cohere Embeddings

提供 Bedrock Cohere 嵌入模型。
將生成式 AI 功能整合至關鍵應用程式與工作流程中，以改善業務成果。

[AWS Bedrock Cohere 模型頁面](https://aws.amazon.com/bedrock/cohere-command-embed/)與 [Amazon Bedrock 使用者指南](https://docs.aws.amazon.com/bedrock/latest/userguide/what-is-bedrock.html)包含有關如何使用 AWS 代管模型的詳細資訊。

## 先決條件 {#_prerequisites}

有關設定 API 存取權限的說明，請參閱 [Amazon Bedrock 上的 Spring AI 文件](../bedrock.md)。

### 新增存儲庫與 BOM {#_add_repositories_and_bom}

Spring AI 構件發佈於 Maven Central 和 Spring Snapshot 存儲庫中。
請參閱[構件倉庫](../../getting-started.md#artifact-repositories)章節，將這些存儲庫新增至您的建構系統。

為了協助進行相依性管理，Spring AI 提供了一份 BOM（物料清單），以確保整個專案中使用一致的 Spring AI 版本。請參閱[相依性管理](../../getting-started.md#dependency-management)章節，將 Spring AI BOM 新增至您的建構系統。

## 自動配置 {#_auto_configuration}

::: info
Spring AI 自動配置與 starter 模組的構件名稱發生了重大變更。
若要了解更多資訊，請參閱[升級說明](https://docs.spring.io/spring-ai/reference/upgrade-notes.html)。
:::

將 `spring-ai-starter-model-bedrock` 相依性新增至專案的 Maven `pom.xml` 檔案中：

```xml
<dependency>
  <groupId>org.springframework.ai</groupId>
  <artifactId>spring-ai-starter-model-bedrock</artifactId>
</dependency>
```

或新增至您的 Gradle `build.gradle` 建置檔案中：

```gradle
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-model-bedrock'
}
```

::: tip
請參閱[相依性管理](../../getting-started.md#dependency-management)章節，將 Spring AI BOM 新增至您的建置檔案中。
:::

### 啟用 Cohere 嵌入支援 {#_enable_cohere_embedding_support}

預設情況下，Cohere 嵌入模型處於停用狀態。
若要啟用它，請在應用程式配置中將 `spring.ai.model.embedding` 屬性設定為 `bedrock-cohere`：

```properties
spring.ai.model.embedding=bedrock-cohere
```

或者，您可以使用 Spring 運算式語言（SpEL）來參照環境變數：

```yaml
# 在 application.yml 中
spring:
  ai:
    model:
      embedding: ${AI_MODEL_EMBEDDING}
```

```bash
# 在您的環境或 .env 檔案中
export AI_MODEL_EMBEDDING=bedrock-cohere
```

您也可以在啟動應用程式時使用 Java 系統屬性來設定此屬性：

```shell
java -Dspring.ai.model.embedding=bedrock-cohere -jar your-application.jar
```

### 嵌入屬性 {#_embedding_properties}

前綴 `spring.ai.bedrock.aws` 是用來配置與 AWS Bedrock 連線的屬性前綴。

| 屬性 | 說明 | 預設值 |
| --- | --- | --- |
| spring.ai.bedrock.aws.region | 要使用的 AWS 區域。 | us-east-1 |
| spring.ai.bedrock.aws.access-key | AWS 存取金鑰。 | - |
| spring.ai.bedrock.aws.secret-key | AWS 秘密金鑰。 | - |
| spring.ai.bedrock.aws.profile.name | AWS 設定檔名稱。 | - |
| spring.ai.bedrock.aws.profile.credentials-path | AWS 憑證檔案路徑。 | - |
| spring.ai.bedrock.aws.profile.configuration-path | AWS 設定檔案路徑。 | - |

::: info
嵌入自動配置的啟用與停用現在透過前綴為 `spring.ai.model.embedding` 的頂層屬性來配置。

若要啟用，設定 spring.ai.model.embedding=bedrock-cohere（預設已啟用）

若要停用，設定 spring.ai.model.embedding=none（或任何不符合 bedrock-cohere 的值）

進行此變更是為了允許配置多個模型。
:::

前綴 `spring.ai.bedrock.cohere.embedding`（定義於 `BedrockCohereEmbeddingProperties`）是用於配置 Cohere 嵌入模型實作的屬性前綴。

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

spring.ai.model.embedding

</td>
<td>

啟用或停用對 Cohere 的支援

</td>
<td>

bedrock-cohere

</td>
</tr>
<tr>
<td>

spring.ai.bedrock.cohere.embedding.enabled (已移除且不再有效)

</td>
<td>

啟用或停用對 Cohere 的支援

</td>
<td>

false

</td>
</tr>
<tr>
<td>

spring.ai.bedrock.cohere.embedding.model

</td>
<td>

要使用的模型 ID。有關支援的模型，請參閱 [CohereEmbeddingModel](https://github.com/spring-projects/spring-ai/blob/056b95a00efa5b014a1f488329fbd07a46c02378/models/spring-ai-bedrock/src/main/java/org/springframework/ai/bedrock/cohere/api/CohereEmbeddingBedrockApi.java#L150)。

</td>
<td>

cohere.embed-multilingual-v3

</td>
</tr>
<tr>
<td>

spring.ai.bedrock.cohere.embedding.input-type

</td>
<td>

在開頭附加特殊 token 以區分各種類型。您不應將不同類型混在一起，除非是為了搜尋與檢索而混合類型。在此情況下，請使用 search_document 類型對語料庫進行嵌入，並使用 search_query 類型對查詢進行嵌入。

</td>
<td>

SEARCH_DOCUMENT

</td>
</tr>
<tr>
<td>

spring.ai.bedrock.cohere.embedding.truncate

</td>
<td>

指定 API 如何處理超過最大 token 長度的輸入。如果指定 LEFT 或 RIGHT，模型會捨棄輸入，直到剩餘輸入剛好達到該模型的最大輸入 token 長度。

</td>
<td>

NONE

</td>
</tr>
</tbody>
</table>

::: info
透過 Amazon Bedrock 存取 Cohere 時，截斷（truncating）功能無法使用。這是 Amazon Bedrock 的問題。Spring AI 類別 `BedrockCohereEmbeddingModel` 會截斷至 2048 個字元長度，這是該模型支援的上限。
:::

有關其他模型 ID，請參閱 [CohereEmbeddingModel](https://github.com/spring-projects/spring-ai/blob/056b95a00efa5b014a1f488329fbd07a46c02378/models/spring-ai-bedrock/src/main/java/org/springframework/ai/bedrock/cohere/api/CohereEmbeddingBedrockApi.java#L150)。
支援的值為：`cohere.embed-multilingual-v3` 和 `cohere.embed-english-v3`。
模型 ID 值也可以在 [AWS Bedrock 基礎模型 ID 文件](https://docs.aws.amazon.com/bedrock/latest/userguide/model-ids-arns.html)中找到。

::: tip
所有以前綴 `spring.ai.bedrock.cohere.embedding` 開頭的屬性，都可以在執行階段透過將特定於請求的[執行階段選項](#embedding-options)新增至 `EmbeddingRequest` 呼叫來覆寫。
:::

## 執行階段選項 {#embedding-options}

[BedrockCohereEmbeddingOptions.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-bedrock/src/main/java/org/springframework/ai/bedrock/cohere/BedrockCohereEmbeddingOptions.java) 提供模型配置，例如 `input-type` 或 `truncate`。

啟動時，可以使用 `BedrockCohereEmbeddingModel(api, options)` 建構函式或 `spring.ai.bedrock.cohere.embedding.*` 屬性來配置預設選項。

在執行階段，您可以透過向 `EmbeddingRequest` 呼叫新增特定於請求的新選項來覆寫預設選項。
例如，為特定請求覆寫預設輸入類型：

```java
EmbeddingResponse embeddingResponse = embeddingModel.call(
    new EmbeddingRequest(List.of("Hello World", "World is big and salvation is near"),
        BedrockCohereEmbeddingOptions.builder()
        .inputType(InputType.SEARCH_DOCUMENT)
        .build()));
```

## 範例控制器 {#_sample_controller}

[建立](https://start.spring.io/)一個新的 Spring Boot 專案，並將 `spring-ai-starter-model-bedrock` 新增至您的 pom（或 gradle）相依性中。

在 `src/main/resources` 目錄下新增 `application.properties` 檔案，以啟用並配置 Cohere 嵌入模型：

```
spring.ai.bedrock.aws.region=eu-central-1
spring.ai.bedrock.aws.access-key=${AWS_ACCESS_KEY_ID}
spring.ai.bedrock.aws.secret-key=${AWS_SECRET_ACCESS_KEY}

spring.ai.model.embedding=bedrock-cohere
spring.ai.bedrock.cohere.embedding.input-type=search-document
```

::: tip
請將 `regions`、`access-key` 和 `secret-key` 替換為您的 AWS 憑據。
:::

這將建立一個您可以注入至類別中的 `BedrockCohereEmbeddingModel` 實作。
以下是一個使用聊天模型進行文字生成的簡單 `@Controller` 類別範例。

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

[BedrockCohereEmbeddingModel](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-bedrock/src/main/java/org/springframework/ai/bedrock/cohere/BedrockCohereEmbeddingModel.java) 實作了 `EmbeddingModel`，並使用[低階 CohereEmbeddingBedrockApi 用戶端](#low-level-api)連線至 Bedrock Cohere 服務。

將 `spring-ai-bedrock` 相依性新增至專案的 Maven `pom.xml` 檔案中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-bedrock</artifactId>
</dependency>
```

或新增至您的 Gradle `build.gradle` 建置檔案中：

```gradle
dependencies {
    implementation 'org.springframework.ai:spring-ai-bedrock'
}
```

::: tip
請參閱[相依性管理](../../getting-started.md#dependency-management)章節，將 Spring AI BOM 新增至您的建置檔案中。
:::

接下來，建立一個 [BedrockCohereEmbeddingModel](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-bedrock/src/main/java/org/springframework/ai/bedrock/cohere/BedrockCohereEmbeddingModel.java) 並將其用於文字嵌入：

```java
var cohereEmbeddingApi =new CohereEmbeddingBedrockApi(
		CohereEmbeddingModel.COHERE_EMBED_MULTILINGUAL_V1.id(),
		EnvironmentVariableCredentialsProvider.create(), Region.US_EAST_1.id(), new JsonMapper());

var embeddingModel = new BedrockCohereEmbeddingModel(this.cohereEmbeddingApi);

EmbeddingResponse embeddingResponse = this.embeddingModel
	.embedForResponse(List.of("Hello World", "World is big and salvation is near"));
```

## 低階 CohereEmbeddingBedrockApi 用戶端 {#low-level-api}

[CohereEmbeddingBedrockApi](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-bedrock/src/main/java/org/springframework/ai/bedrock/cohere/api/CohereEmbeddingBedrockApi.java) 是建構在 AWS Bedrock [Cohere Command 模型](https://docs.aws.amazon.com/bedrock/latest/userguide/model-parameters-cohere-command.html)之上的輕量級 Java 用戶端。

以下類別圖說明了 CohereEmbeddingBedrockApi 介面和構建元件：

![bedrock cohere embedding low level api](/spring-ai/bedrock/bedrock-cohere-embedding-low-level-api.jpg)

CohereEmbeddingBedrockApi 支援 `cohere.embed-english-v3` 和 `cohere.embed-multilingual-v3` 模型，用於單一和批次嵌入計算。

以下是以程式設計方式使用該 API 的簡單程式碼片段：

```java
CohereEmbeddingBedrockApi api = new CohereEmbeddingBedrockApi(
		CohereEmbeddingModel.COHERE_EMBED_MULTILINGUAL_V1.id(),
		EnvironmentVariableCredentialsProvider.create(),
		Region.US_EAST_1.id(), new JsonMapper());

CohereEmbeddingRequest request = new CohereEmbeddingRequest(
		List.of("I like to eat apples", "I like to eat oranges"),
		CohereEmbeddingRequest.InputType.search_document,
		CohereEmbeddingRequest.Truncate.NONE);

CohereEmbeddingResponse response = this.api.embedding(this.request);
```