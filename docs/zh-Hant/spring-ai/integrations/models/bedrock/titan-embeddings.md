# Titan Embeddings

提供 Bedrock Titan 嵌入模型。
[Amazon Titan](https://aws.amazon.com/bedrock/titan/) 基礎模型 (FM) 透過完全託管的 API，為客戶提供廣泛的高效能圖片、多模態嵌入向量以及文字模型選擇。
Amazon Titan 模型由 AWS 建立並在大規模資料集上預先訓練，使其成為強大且通用的模型，旨在支援各種使用案例，同時也支援負責任的 AI 使用方式。
您可以直接原樣使用它們，或使用您自己的資料進行私有自訂。

::: info
Bedrock Titan Embedding 支援文字與圖片嵌入。
:::

::: info
Bedrock Titan Embedding 不支援批次嵌入。
:::

[AWS Bedrock Titan 模型頁面](https://aws.amazon.com/bedrock/titan/)與 [Amazon Bedrock 使用者指南](https://docs.aws.amazon.com/bedrock/latest/userguide/what-is-bedrock.html)包含如何使用 AWS 託管模型的詳細資訊。

## 先決條件 {#_prerequisites}

有關設定 API 存取權限的資訊，請參閱 [Amazon Bedrock 上的 Spring AI 文件](./index.md)。

### 新增儲存庫與 BOM {#_add_repositories_and_bom}

Spring AI 構件已發佈至 Maven Central 與 Spring 快照儲存庫。
請參閱[構件儲存庫](../../../get-started/project-setup.md#artifact-repositories)章節，將這些儲存庫新增至您的建置系統中。

為了協助進行相依性管理，Spring AI 提供了 BOM（物料清單），以確保在整個專案中使用一致的 Spring AI 版本。
請參閱[相依性管理](../../../get-started/project-setup.md#dependency-management)章節，將 Spring AI BOM 新增至您的建置系統中。

## 自動設定 {#_auto_configuration}

將 `spring-ai-starter-model-bedrock` 相依性新增至專案的 Maven `pom.xml` 檔案：

```xml
<dependency>
  <groupId>org.springframework.ai</groupId>
  <artifactId>spring-ai-starter-model-bedrock</artifactId>
</dependency>
```

或新增至 Gradle `build.gradle` 建置檔案中：

```gradle
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-model-bedrock'
}
```

::: tip
請參閱[相依性管理](../../../get-started/project-setup.md#dependency-management)章節，將 Spring AI BOM 新增至您的建置檔案中。
:::

### 啟用 Titan 嵌入支援 {#_enable_titan_embedding_support}

Titan 嵌入模型預設為啟用狀態，並與同一 starter 中的 Cohere 嵌入模型一同提供。
若只要使用 Titan 模型，請在應用程式設定中將 `spring.ai.model.embedding` 屬性設定為 `bedrock-titan`：

```properties
spring.ai.model.embedding=bedrock-titan
```

或者，您可以使用 Spring 運算式語言 (SpEL) 來參照環境變數：

```yaml
# 在 application.yml 中
spring:
  ai:
    model:
      embedding: ${AI_MODEL_EMBEDDING}
```

```bash
# 在您的環境或 .env 檔案中
export AI_MODEL_EMBEDDING=bedrock-titan
```

您也可以在啟動應用程式時使用 Java 系統屬性來設定此屬性：

```shell
java -Dspring.ai.model.embedding=bedrock-titan -jar your-application.jar
```

### 嵌入屬性 {#_embedding_properties}

前綴 `spring.ai.bedrock.aws` 是用來設定與 AWS Bedrock 連線的屬性前綴。

| 屬性 | 說明 | 預設值 |
| --- | --- | --- |
| spring.ai.bedrock.aws.region | 要使用的 AWS 區域。 | us-east-1 |
| spring.ai.bedrock.aws.access-key | AWS 存取金鑰。 | - |
| spring.ai.bedrock.aws.secret-key | AWS 秘密金鑰。 | - |
| spring.ai.bedrock.aws.profile.name | AWS 設定檔名稱。 | - |
| spring.ai.bedrock.aws.profile.credentials-path | AWS 憑據檔案路徑。 | - |
| spring.ai.bedrock.aws.profile.configuration-path | AWS 設定檔路徑。 | - |

::: info
嵌入自動設定的啟用與停用現在已透過前綴為 `spring.ai.model.embedding` 的頂層屬性進行設定。

若要啟用：spring.ai.model.embedding=bedrock-titan（預設為啟用）

若要停用：spring.ai.model.embedding=none（或任何不符合 bedrock-titan 的值）

進行此變更是為了允許設定多個模型。
:::

前綴 `spring.ai.bedrock.titan.embedding`（定義於 `BedrockTitanEmbeddingProperties` 中）是用來設定 Titan 嵌入模型實作的屬性前綴。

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

啟用或停用 Titan 嵌入支援

</td>
<td>

bedrock-titan

</td>
</tr>
<tr>
<td>

spring.ai.bedrock.titan.embedding.model

</td>
<td>

要使用的模型 ID。有關支援的模型，請參閱 `TitanEmbeddingBedrockApi.TitanEmbeddingModel` 列舉。

</td>
<td>

amazon.titan-embed-image-v1

</td>
</tr>
<tr>
<td>

spring.ai.bedrock.titan.embedding.input-type

</td>
<td>

輸入的傳送方式：`IMAGE`（Base64 編碼的圖片）或 `TEXT`。將其設為 `TEXT` 以嵌入文字。

</td>
<td>

IMAGE

</td>
</tr>
</tbody>
</table>

支援的值為：`amazon.titan-embed-image-v1`、`amazon.titan-embed-text-v1` 與 `amazon.titan-embed-text-v2:0`。
模型 ID 的值也可以在 [AWS Bedrock 基礎模型 ID 文件](https://docs.aws.amazon.com/bedrock/latest/userguide/model-ids-arns.html)中找到。

## 執行階段選項 {#embedding-options}

[BedrockTitanEmbeddingOptions.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-bedrock/src/main/java/org/springframework/ai/bedrock/titan/BedrockTitanEmbeddingOptions.java) 提供了模型設定，例如 `input-type`。
在啟動時，預設輸入類型是透過 `BedrockTitanEmbeddingModel#withInputType(…)` 方法或 `spring.ai.bedrock.titan.embedding.input-type` 屬性來設定。

在執行時，您可以透過在 `EmbeddingRequest` 呼叫中新增特定於請求的新選項，來覆寫預設選項。
例如，要覆寫特定請求的預設輸入類型：

```java
EmbeddingResponse embeddingResponse = embeddingModel.call(
    new EmbeddingRequest(List.of("Hello World", "World is big and salvation is near"),
        BedrockTitanEmbeddingOptions.builder()
        .inputType(InputType.TEXT)
        .build()));
```

## 範例控制器 {#_sample_controller}

[建立](https://start.spring.io/)一個新的 Spring Boot 專案，並將 `spring-ai-starter-model-bedrock` 新增至您的 pom（或 gradle）相依性中。

在 `src/main/resources` 目錄下新增 `application.properties` 檔案，以啟用並設定 Titan 嵌入模型：

```
spring.ai.bedrock.aws.region=eu-central-1
spring.ai.bedrock.aws.access-key=${AWS_ACCESS_KEY_ID}
spring.ai.bedrock.aws.secret-key=${AWS_SECRET_ACCESS_KEY}

spring.ai.model.embedding=bedrock-titan
spring.ai.bedrock.titan.embedding.model=amazon.titan-embed-text-v2:0
spring.ai.bedrock.titan.embedding.input-type=text
```

::: tip
將 `regions`、`access-key` 和 `secret-key` 替換為您的 AWS 憑據。
:::

這將會建立一個您可以插入至類別中的 `EmbeddingController` 實作。
以下是一個使用聊天模型進行文字產生的簡單 `@Controller` 類別範例。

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

## 手動設定 {#_manual_configuration}

[BedrockTitanEmbeddingModel](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-bedrock/src/main/java/org/springframework/ai/bedrock/titan/BedrockTitanEmbeddingModel.java) 實作了 `EmbeddingModel`，並使用[底層 TitanEmbeddingBedrockApi 用戶端](#low-level-api)連線至 Bedrock Titan 服務。

將 `spring-ai-bedrock` 相依性新增至專案的 Maven `pom.xml` 檔案：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-bedrock</artifactId>
</dependency>
```

或新增至 Gradle `build.gradle` 建置檔案中：

```gradle
dependencies {
    implementation 'org.springframework.ai:spring-ai-bedrock'
}
```

::: tip
請參閱[相依性管理](../../../get-started/project-setup.md#dependency-management)章節，將 Spring AI BOM 新增至您的建置檔案中。
:::

接著，建立一個 [BedrockTitanEmbeddingModel](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-bedrock/src/main/java/org/springframework/ai/bedrock/titan/BedrockTitanEmbeddingModel.java) 並將其用於文字嵌入：

```java
var titanEmbeddingApi = new TitanEmbeddingBedrockApi(
	TitanEmbeddingModel.TITAN_EMBED_TEXT_V2.id(), Region.US_EAST_1.id(), Duration.ofMinutes(1));

var embeddingModel = new BedrockTitanEmbeddingModel(titanEmbeddingApi, ObservationRegistry.NOOP);

EmbeddingResponse embeddingResponse = embeddingModel
	.embedForResponse(List.of("Hello World")); // 每個輸入文字發送一次 Bedrock 呼叫
```

## 底層 TitanEmbeddingBedrockApi 用戶端 {#low-level-api}

[TitanEmbeddingBedrockApi](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-bedrock/src/main/java/org/springframework/ai/bedrock/titan/api/TitanEmbeddingBedrockApi.java) 是建構在 AWS Bedrock [Titan 嵌入模型](https://docs.aws.amazon.com/bedrock/latest/userguide/titan-multiemb-models.html)之上的輕量級 Java 用戶端。

下列類別圖說明了 TitanEmbeddingBedrockApi 介面與建置組塊：

![bedrock titan embedding low level api](/spring-ai/bedrock/bedrock-titan-embedding-low-level-api.jpg)

`TitanEmbeddingBedrockApi` 支援 `amazon.titan-embed-image-v1`、`amazon.titan-embed-text-v1` 以及 `amazon.titan-embed-text-v2:0` 模型。
每個請求計算一個嵌入向量：Titan API 不支援批次嵌入，因此 `BedrockTitanEmbeddingModel` 會針對每個輸入各發送一個請求。

以下是以程式碼方式使用該 API 的簡單範例：

```java
TitanEmbeddingBedrockApi titanEmbedApi = new TitanEmbeddingBedrockApi(
		TitanEmbeddingModel.TITAN_EMBED_TEXT_V2.id(), Region.US_EAST_1.id(), Duration.ofMinutes(1));

TitanEmbeddingRequest request = TitanEmbeddingRequest.builder()
	.inputText("I like to eat apples.")
	.build();

TitanEmbeddingResponse response = titanEmbedApi.embedding(request);
```

若要嵌入圖片，您需要將其轉換為 `base64` 格式：

```java
TitanEmbeddingBedrockApi titanEmbedApi = new TitanEmbeddingBedrockApi(
		TitanEmbeddingModel.TITAN_EMBED_IMAGE_V1.id(), Region.US_EAST_1.id(), Duration.ofMinutes(1));

byte[] image = new DefaultResourceLoader()
	.getResource("classpath:/spring_framework.png")
	.getContentAsByteArray();

TitanEmbeddingRequest request = TitanEmbeddingRequest.builder()
	.inputImage(Base64.getEncoder().encodeToString(image))
	.build();

TitanEmbeddingResponse response = titanEmbedApi.embedding(request);
```