# Ollama 嵌入 (Embeddings)

透過 [Ollama](https://ollama.ai/)，您可以在本機執行各種 [AI 模型](https://ollama.com/search?c=embedding)並從中產生嵌入向量 (embeddings)。
嵌入向量是由浮點數組成的向量（清單）。
兩個向量之間的距離衡量了它們的相關性。
較小的距離表示高度相關，而較大的距離則表示相關性較低。

`OllamaEmbeddingModel` 實作利用了 Ollama 的 [Embeddings API](https://github.com/ollama/ollama/blob/main/docs/api.md#generate-embeddings) 端點。

## 先決條件 {#_prerequisites}

您首先需要存取 Ollama 執行個體。
有幾種方式，包含以下項目：

- 在您的本機電腦上[下載並安裝 Ollama](https://ollama.com/download)。
- 透過 Testcontainers [配置並執行 Ollama](../../../evaluation/testcontainers.md)。

您可以從 [Ollama 模型庫](https://ollama.com/search?c=embedding)拉取要在應用程式中使用的模型：

```shellscript
ollama pull <model-name>
```

您也可以拉取數以千計免費的 [GGUF Hugging Face 模型](https://huggingface.co/models?library=gguf&amp;sort=trending)：

```shellscript
ollama pull hf.co/<username>/<model-repository>
```

或者，您可以啟用自動下載所需模型的選項：[自動拉取模型](#auto-pulling-models)。

## 自動配置 {#_auto_configuration}

Spring AI 為 Ollama 嵌入模型提供了 Spring Boot 自動配置。
若要啟用它，請將以下相依性新增至您的 Maven `pom.xml` 或 Gradle `build.gradle` 建置檔案中：

::: code-group

```xml [Maven]
<dependency>
   <groupId>org.springframework.ai</groupId>
   <artifactId>spring-ai-starter-model-ollama</artifactId>
</dependency>
```

```groovy [Gradle]
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-model-ollama'
}
```

:::

::: tip
請參閱[相依性管理](../../../get-started/project-setup.md#dependency-management)小節，將 Spring AI BOM 新增至您的建置檔案中。
Spring AI 構件發佈在 Maven Central 與 Spring Snapshot 存儲庫中。
請參閱存儲庫小節，將這些存儲庫新增至您的建構系統中。
:::

### 基本屬性 {#_base_properties}

前綴 `spring.ai.ollama` 是用於配置與 Ollama 連線的屬性前綴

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

spring.ai.ollama.base-url

</td>
<td>

Ollama API 伺服器執行的基底 URL。

</td>
<td>

`http://localhost:11434`

</td>
</tr>
</tbody>
</table>

以下是用於初始化 Ollama 整合以及[自動拉取模型](#auto-pulling-models)的屬性。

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

spring.ai.ollama.init.pull-model-strategy

</td>
<td>

是否在啟動時拉取模型以及拉取方式。

</td>
<td>

`never`

</td>
</tr>
<tr>
<td>

spring.ai.ollama.init.timeout

</td>
<td>

等待模型拉取的逾時時間。

</td>
<td>

`5m`

</td>
</tr>
<tr>
<td>

spring.ai.ollama.init.max-retries

</td>
<td>

模型拉取操作的最大重試次數。

</td>
<td>

`0`

</td>
</tr>
<tr>
<td>

spring.ai.ollama.init.embedding.include

</td>
<td>

在初始化任務中包含此類型的模型。

</td>
<td>

`true`

</td>
</tr>
<tr>
<td>

spring.ai.ollama.init.embedding.additional-models

</td>
<td>

除了透過預設屬性配置的模型之外，要額外初始化的模型。

</td>
<td>

`[]`

</td>
</tr>
</tbody>
</table>

### 嵌入屬性 {#_embedding_properties}

::: info
啟用與停用嵌入自動配置現在是透過前綴為 `spring.ai.model.embedding` 的頂層屬性進行配置。

若要啟用：`spring.ai.model.embedding=ollama`（預設為啟用）

若要停用：`spring.ai.model.embedding=none`（或任何不符合 ollama 的值）

進行此變更是為了支援多個模型的配置。
:::

前綴 `spring.ai.ollama.embedding` 是配置 Ollama 嵌入模型的屬性前綴。
它包含 Ollama 請求（進階）參數，例如 `model`、`keep-alive` 和 `truncate`，以及 Ollama 模型屬性。

以下是 Ollama 嵌入模型的進階請求參數：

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

啟用 Ollama 嵌入模型自動配置。

</td>
<td>

ollama

</td>
</tr>
<tr>
<td>

spring.ai.ollama.embedding.model

</td>
<td>

要使用的[受支援模型](https://github.com/ollama/ollama?tab=readme-ov-file#model-library)名稱。
您可以使用專用的[嵌入模型](https://ollama.com/search?c=embedding)類型

</td>
<td>

mxbai-embed-large

</td>
</tr>
<tr>
<td>

spring.ai.ollama.embedding.keep-alive

</td>
<td>

控制請求完成後模型保留在記憶體中的時間

</td>
<td>

5m

</td>
</tr>
<tr>
<td>

spring.ai.ollama.embedding.truncate

</td>
<td>

截斷每個輸入的結尾以符合上下文長度。若為 false 且超過上下文長度則傳回錯誤。

</td>
<td>

true

</td>
</tr>
</tbody>
</table>

::: tip
所有以前綴 `spring.ai.ollama.embedding` 開頭的屬性，皆可以在執行階段透過將特定請求的[執行階段選項](#embedding-options)新增至 `EmbeddingRequest` 呼叫來進行覆寫。
:::

## 執行階段選項 {#embedding-options}

[OllamaEmbeddingOptions.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-ollama/src/main/java/org/springframework/ai/ollama/api/OllamaEmbeddingOptions.java) 提供了 Ollama 配置，例如要使用的模型、底層 GPU 和 CPU 微調等。

::: warning
`OllamaOptions` 類別已被移除。
對話模型請使用 `OllamaChatOptions`，嵌入模型請使用 `OllamaEmbeddingOptions`。
:::

預設選項也可以使用 `spring.ai.ollama.embedding` 屬性來配置。

在啟動時，使用 `OllamaEmbeddingModel.builder().options(…)` 來配置所有嵌入請求所使用的預設選項。
在執行階段，您可以使用 `OllamaEmbeddingOptions` 執行個體作為 `EmbeddingRequest` 的一部分來覆寫預設選項。

例如，針對特定請求覆寫預設模型名稱：

```java
EmbeddingResponse embeddingResponse = embeddingModel.call(
    new EmbeddingRequest(List.of("Hello World", "World is big and salvation is near"),
        OllamaEmbeddingOptions.builder()
            .model("Different-Embedding-Model-Deployment-Name")
            .truncate(false)
            .build()));
```

## 自動拉取模型 {#auto-pulling-models}

當您的 Ollama 執行個體中不存在模型時，Spring AI Ollama 可以自動拉取模型。
此功能對於開發和測試，以及將應用程式部署到新環境特別有用。

::: tip
您也可以依名稱拉取數以千計免費的 [GGUF Hugging Face 模型](https://huggingface.co/models?library=gguf&amp;sort=trending)。
:::

拉取模型有三種策略：

- `always`（定義於 `PullModelStrategy.ALWAYS`）：一律拉取模型，即使該模型已存在。適用於確保您使用的是最新版本的模型。
- `when_missing`（定義於 `PullModelStrategy.WHEN_MISSING`）：僅在模型尚不存在時才拉取模型。這可能會導致使用較舊版本的模型。
- `never`（定義於 `PullModelStrategy.NEVER`）：絕不自動拉取模型。

::: danger
由於下載模型時可能產生延遲，因此不建議在生產環境中使用自動拉取。
相反地，建議事先評估並預先下載所需的模型。
:::

所有透過配置屬性和預設選項定義的模型都可以在啟動時自動拉取。
您可以使用配置屬性來配置拉取策略、逾時時間以及最大重試次數：

```yaml
spring:
  ai:
    ollama:
      init:
        pull-model-strategy: always
        timeout: 60s
        max-retries: 1
```

::: danger
在所有指定的模型於 Ollama 中就緒之前，應用程式不會完成其初始化。
視模型大小和網路連線速度而定，這可能會大幅拉長應用程式的啟動時間。
:::

您可以在啟動時初始化額外的模型，這對於在執行階段動態使用的模型非常有用：

```yaml
spring:
  ai:
    ollama:
      init:
        pull-model-strategy: always
        embedding:
          additional-models:
            - mxbai-embed-large
            - nomic-embed-text
```

如果您只想將拉取策略套用至特定類型的模型，可以從初始化任務中排除嵌入模型：

```yaml
spring:
  ai:
    ollama:
      init:
        pull-model-strategy: always
        embedding:
          include: false
```

此配置會將拉取策略套用至除嵌入模型以外的所有模型。

## HuggingFace 模型 {#_huggingface_models}

Ollama 開箱即用支援所有 [GGUF Hugging Face](https://huggingface.co/models?library=gguf&amp;sort=trending) 嵌入模型。
您可以透過名稱拉取這些模型中的任何一個：`ollama pull hf.co/<username>/<model-repository>`，或配置自動拉取策略：[自動拉取模型](#auto-pulling-models)：

```
spring.ai.ollama.embedding.model=hf.co/mixedbread-ai/mxbai-embed-large-v1
spring.ai.ollama.init.pull-model-strategy=always
```

- `spring.ai.ollama.embedding.model`：指定要使用的 [Hugging Face GGUF 模型](https://huggingface.co/models?library=gguf&amp;sort=trending)。
- `spring.ai.ollama.init.pull-model-strategy=always`：（選用）在啟動時啟用自動模型拉取。
  對於正式環境，您應該預先下載模型以避免延遲：`ollama pull hf.co/mixedbread-ai/mxbai-embed-large-v1`。

## 控制器範例 {#_sample_controller}

這將建立一個您可以注入至類別中的 `EmbeddingModel` 實作。
以下是使用 `EmbeddingModel` 實作的簡易 `@Controller` 類別範例。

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

如果您沒有使用 Spring Boot，可以手動配置 `OllamaEmbeddingModel`。
為此，請將 `spring-ai-ollama` 相依性新增至專案的 Maven `pom.xml` 或 Gradle `build.gradle` 建置檔案中：

::: code-group

```xml [Maven]
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-ollama</artifactId>
</dependency>
```

```groovy [Gradle]
dependencies {
    implementation 'org.springframework.ai:spring-ai-ollama'
}
```

:::

::: tip
請參閱[相依性管理](../../../get-started/project-setup.md#dependency-management)小節，將 Spring AI BOM 新增至您的建置檔案中。
:::

::: info
`spring-ai-ollama` 相依性同時也提供了對 `OllamaChatModel` 的存取功能。
有關 `OllamaChatModel` 的詳細資訊，請參閱 [Ollama Chat Client](./chat.md) 小節。
:::

接下來，建立一個 `OllamaEmbeddingModel` 執行個體，並使用專用的 `chroma/all-minilm-l6-v2-f32` 嵌入模型計算兩段輸入文字的嵌入向量：

```java
var ollamaApi = OllamaApi.builder().build();

var embeddingModel = OllamaEmbeddingModel.builder()
    .ollamaApi(ollamaApi)
    .options(OllamaEmbeddingOptions.builder()
        .model("chroma/all-minilm-l6-v2-f32")
        .build())
    .build();

EmbeddingResponse embeddingResponse = embeddingModel.call(
    new EmbeddingRequest(List.of("Hello World", "World is big and salvation is near"),
        OllamaEmbeddingOptions.builder()
            .model("chroma/all-minilm-l6-v2-f32")
            .truncate(false)
            .build()));
```

`OllamaEmbeddingOptions` 為所有嵌入請求提供配置資訊。