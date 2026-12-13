# Ollama 嵌入 (Embeddings)

透過 [Ollama](https://ollama.ai/)，你可以在本機執行各種 [AI 模型](https://ollama.com/search?c=embedding) 並從中產生嵌入向量 (embeddings)。
嵌入向量是由浮點數構成的向量（清單）。
兩個向量之間的距離用於衡量它們的關聯性。
距離較小表示關聯性高，距離較大則表示關聯性低。

`OllamaEmbeddingModel` 實作運用了 Ollama 的 [Embeddings API](https://github.com/ollama/ollama/blob/main/docs/api.md#generate-embeddings) 端點。

## 先決條件 {#_prerequisites}

你首先需要存取 Ollama 執行個體。有幾種方式可供選擇，包括：

- 在本機電腦上下載並[安裝 Ollama](https://ollama.com/download)。
- 透過 Testcontainers 設定並[執行 Ollama](../testcontainers.md)。

你可以從 [Ollama 模型庫](https://ollama.com/search?c=embedding) 拉取要在應用程式中使用的模型：

```shellscript
ollama pull <model-name>
```

你也可以拉取數以千計的免費 [GGUF Hugging Face 模型](https://huggingface.co/models?library=gguf&amp;sort=trending)：

```shellscript
ollama pull hf.co/<username>/<model-repository>
```

或者，你也可以啟用自動下載所需模型的選項：[自動拉取模型](#auto-pulling-models)。

## 自動配置 {#_auto_configuration}

::: info
Spring AI 自動配置與 Starter 模組的構件名稱已發生重大變更。
如需更多資訊，請參閱[升級說明](https://docs.spring.io/spring-ai/reference/upgrade-notes.html)。
:::

Spring AI 為 Ollama 嵌入模型提供了 Spring Boot 自動配置。
若要啟用，請將以下相依性新增至 Maven 的 `pom.xml` 或 Gradle 的 `build.gradle` 建置檔案中：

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
請參閱[相依性管理](../../getting-started.md#dependency-management)章節，將 Spring AI BOM 新增至你的建置檔案中。
Spring AI 構件已發布至 Maven Central 與 Spring Snapshot 存儲庫。
請參閱「存儲庫」章節以將這些存儲庫新增至你的建置系統中。
:::

### 基本屬性 {#_base_properties}

前綴 `spring.ai.ollama` 是用來設定與 Ollama 連線的屬性前綴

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

等待模型拉取的超時時間。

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

是否在初始化任務中包含此類型的模型。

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

除了透過預設屬性設定的模型外，還要初始化的額外模型。

</td>
<td>

`[]`

</td>
</tr>
</tbody>
</table>

### 嵌入屬性 {#_embedding_properties}

::: info
啟用與停用嵌入自動配置現在改由頂層屬性前綴 `spring.ai.model.embedding` 進行設定。

若要啟用：spring.ai.model.embedding=ollama（預設為啟用）

若要停用：spring.ai.model.embedding=none（或任何不符合 ollama 的值）

此變更是為了支援多模型的設定。
:::

前綴 `spring.ai.ollama.embedding` 是用來設定 Ollama 嵌入模型的屬性前綴。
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

spring.ai.ollama.embedding.enabled（已移除且不再有效）

</td>
<td>

啟用 Ollama 嵌入模型的自動配置。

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

啟用 Ollama 嵌入模型的自動配置。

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
你可以使用專用的[嵌入模型](https://ollama.com/search?c=embedding)類型

</td>
<td>

mxbai-embed-large

</td>
</tr>
<tr>
<td>

spring.ai.ollama.embedding.keep_alive

</td>
<td>

控制模型在請求完成後保留在記憶體中的時間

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

將每個輸入的結尾截斷以符合上下文長度。若設為 false 且超過上下文長度時將傳回錯誤。

</td>
<td>

true

</td>
</tr>
</tbody>
</table>

其餘的 `options` 屬性基於 [Ollama 有效參數與值](https://github.com/ollama/ollama/blob/main/docs/modelfile.md#valid-parameters-and-values) 以及 [Ollama Types](https://github.com/ollama/ollama/blob/main/api/types.go)。預設值則基於：[Ollama 類型預設值](https://github.com/ollama/ollama/blob/b538dc3858014f94b099730a592751a5454cab0a/api/types.go#L364)。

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

spring.ai.ollama.embedding.numa

</td>
<td>

是否使用 NUMA。

</td>
<td>

false

</td>
</tr>
<tr>
<td>

spring.ai.ollama.embedding.num-ctx

</td>
<td>

設定用於產生下一個 Token 的上下文視窗大小。

</td>
<td>

2048

</td>
</tr>
<tr>
<td>

spring.ai.ollama.embedding.num-batch

</td>
<td>

提示詞處理的最大批次大小。

</td>
<td>

512

</td>
</tr>
<tr>
<td>

spring.ai.ollama.embedding.num-gpu

</td>
<td>

傳送至 GPU 的層數。在 macOS 上預設為 1 以啟用 Metal 支援，0 則為停用。此處的 1 表示應動態設定 NumGPU

</td>
<td>

-1

</td>
</tr>
<tr>
<td>

spring.ai.ollama.embedding.main-gpu

</td>
<td>

使用多個 GPU 時，此選項可控制哪一個 GPU 用於處理小型張量（對這些張量而言，將計算分散到所有 GPU 上的開銷並不划算）。該 GPU 將使用略多的 VRAM 來儲存暫存結果的暫存緩衝區。

</td>
<td>

0

</td>
</tr>
<tr>
<td>

spring.ai.ollama.embedding.low-vram

</td>
<td>

-

</td>
<td>

false

</td>
</tr>
<tr>
<td>

spring.ai.ollama.embedding.f16-kv

</td>
<td>

-

</td>
<td>

true

</td>
</tr>
<tr>
<td>

spring.ai.ollama.embedding.logits-all

</td>
<td>

傳回所有 Token 的 Logits，而不僅僅是最後一個。若要讓補全功能傳回 logprobs，此項必須設為 true。

</td>
<td>

-

</td>
</tr>
<tr>
<td>

spring.ai.ollama.embedding.vocab-only

</td>
<td>

僅載入詞彙表，不載入權重。

</td>
<td>

-

</td>
</tr>
<tr>
<td>

spring.ai.ollama.embedding.use-mmap

</td>
<td>

預設情況下，模型會對應到記憶體中，這允許系統根據需要僅載入模型中必要的部分。但是，如果模型大於你的總 RAM 容量，或者系統可用記憶體不足，使用 mmap 可能會增加換頁（pageouts）的風險，對效能產生負面影響。停用 mmap 會導致載入時間變慢，但如果你未使用 mlock，則可能會減少換頁。請注意，如果模型大於總 RAM 容量，關閉 mmap 將導致模型完全無法載入。

</td>
<td>

null

</td>
</tr>
<tr>
<td>

spring.ai.ollama.embedding.use-mlock

</td>
<td>

將模型鎖定在記憶體中，防止其在記憶體對應時被置換（swap out）。這可以提升效能，但會犧牲記憶體對應的一些優勢，因為執行時需要更多 RAM，且當模型載入到 RAM 時可能會減慢載入時間。

</td>
<td>

false

</td>
</tr>
<tr>
<td>

spring.ai.ollama.embedding.num-thread

</td>
<td>

設定計算期間使用的執行緒數量。預設情況下，Ollama 會自動偵測以達到最佳效能。建議將此值設為系統擁有的實體 CPU 核心數（而非邏輯核心數）。0 = 由執行時期決定

</td>
<td>

0

</td>
</tr>
<tr>
<td>

spring.ai.ollama.embedding.num-keep

</td>
<td>

-

</td>
<td>

4

</td>
</tr>
<tr>
<td>

spring.ai.ollama.embedding.seed

</td>
<td>

設定用於產生的隨機數種子。將其設為特定數字將使模型針對相同的提示詞產生相同的文字。

</td>
<td>

-1

</td>
</tr>
<tr>
<td>

spring.ai.ollama.embedding.num-predict

</td>
<td>

產生文字時預測的最大 Token 數量。（-1 = 無限產生，-2 = 填滿上下文）

</td>
<td>

-1

</td>
</tr>
<tr>
<td>

spring.ai.ollama.embedding.top-k

</td>
<td>

降低產生無意義內容的機率。較高的值（例如 100）會產生更多樣化的回答，而較低的值（例如 10）會更保守。

</td>
<td>

40

</td>
</tr>
<tr>
<td>

spring.ai.ollama.embedding.top-p

</td>
<td>

與 top-k 搭配使用。較高的值（例如 0.95）將產生更多樣化的文字，而較低的值（例如 0.5）將產生更聚焦且保守的文字。

</td>
<td>

0.9

</td>
</tr>
<tr>
<td>

spring.ai.ollama.embedding.min-p

</td>
<td>

top_p 的替代方案，旨在確保品質與多樣性之間的平衡。參數 p 代表候選 Token 相對於最高機率 Token 的最小機率比例。例如，當 p=0.05 且最高機率的 Token 機率為 0.9 時，數值小於 0.045 的 Logits 將被過濾掉。

</td>
<td>

0.0

</td>
</tr>
<tr>
<td>

spring.ai.ollama.embedding.tfs-z

</td>
<td>

無尾採樣（Tail-free sampling）用於減少低機率 Token 對輸出的影響。較高的值（例如 2.0）會進一步減少其影響，而數值 1.0 則會停用此設定。

</td>
<td>

1.0

</td>
</tr>
<tr>
<td>

spring.ai.ollama.embedding.typical-p

</td>
<td>

-

</td>
<td>

1.0

</td>
</tr>
<tr>
<td>

spring.ai.ollama.embedding.repeat-last-n

</td>
<td>

設定模型回溯多遠的距離以防止重複。（預設：64，0 = 停用，-1 = num_ctx）

</td>
<td>

64

</td>
</tr>
<tr>
<td>

spring.ai.ollama.embedding.temperature

</td>
<td>

模型的溫度值。提高溫度值會使模型回答得更有創意。

</td>
<td>

0.8

</td>
</tr>
<tr>
<td>

spring.ai.ollama.embedding.repeat-penalty

</td>
<td>

設定懲罰重複的強度。較高的值（例如 1.5）會更強烈地懲罰重複，而較低的值（例如 0.9）則較為寬鬆。

</td>
<td>

1.1

</td>
</tr>
<tr>
<td>

spring.ai.ollama.embedding.presence-penalty

</td>
<td>

-

</td>
<td>

0.0

</td>
</tr>
<tr>
<td>

spring.ai.ollama.embedding.frequency-penalty

</td>
<td>

-

</td>
<td>

0.0

</td>
</tr>
<tr>
<td>

spring.ai.ollama.embedding.mirostat

</td>
<td>

啟用 Mirostat 採樣以控制困惑度（Perplexity）。（預設：0，0 = 停用，1 = Mirostat，2 = Mirostat 2.0）

</td>
<td>

0

</td>
</tr>
<tr>
<td>

spring.ai.ollama.embedding.mirostat-tau

</td>
<td>

控制輸出連貫性與多樣性之間的平衡。較低的值會產生更聚焦且連貫的文字。

</td>
<td>

5.0

</td>
</tr>
<tr>
<td>

spring.ai.ollama.embedding.mirostat-eta

</td>
<td>

影響演算法對已產生文字反饋的回應速度。較低的學習率會導致調整速度較慢，而較高的學習率會使演算法回應更靈敏。

</td>
<td>

0.1

</td>
</tr>
<tr>
<td>

spring.ai.ollama.embedding.penalize-newline

</td>
<td>

-

</td>
<td>

true

</td>
</tr>
<tr>
<td>

spring.ai.ollama.embedding.stop

</td>
<td>

設定要使用的停止序列（stop sequences）。當遇到此模式時，LLM 將停止產生文字並傳回。可以在 modelfile 中指定多個獨立的 stop 參數來設定多個停止模式。

</td>
<td>

-

</td>
</tr>
<tr>
<td>

spring.ai.ollama.embedding.functions

</td>
<td>

透過名稱識別的函式清單，用於在單一提示詞請求中啟用函式呼叫（Function Calling）。具有這些名稱的函式必須存在於 toolCallbacks 註冊表中。

</td>
<td>

-

</td>
</tr>
</tbody>
</table>

::: tip
所有以 `spring.ai.ollama.embedding` 為前綴的屬性，都可以在執行時期透過在 `EmbeddingRequest` 呼叫中新增特定請求的[執行時期選項](#embedding-options)來覆寫。
:::

## 執行時期選項 {#embedding-options}

[OllamaEmbeddingOptions.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-ollama/src/main/java/org/springframework/ai/ollama/api/OllamaEmbeddingOptions.java) 提供了 Ollama 設定，例如要使用的模型、低階 GPU 與 CPU 調優等。

::: warning
`OllamaOptions` 類別已被棄用。請改為對聊天模型使用 `OllamaChatOptions`，對嵌入模型使用 `OllamaEmbeddingOptions`。新類別提供了型別安全且特定於模型的設定選項。
:::

預設選項也可以使用 `spring.ai.ollama.embedding` 屬性進行設定。

在啟動時，使用 `OllamaEmbeddingModel(OllamaApi ollamaApi, OllamaEmbeddingOptions options)` 來設定所有嵌入請求所使用的預設選項。
在執行時期，你可以使用 `OllamaEmbeddingOptions` 執行個體作為 `EmbeddingRequest` 的一部分來覆寫預設選項。

例如，針對特定請求覆寫預設模型名稱：

```java
EmbeddingResponse embeddingResponse = embeddingModel.call(
    new EmbeddingRequest(List.of("Hello World", "World is big and salvation is near"),
        OllamaEmbeddingOptions.builder()
            .model("Different-Embedding-Model-Deployment-Name"))
            .truncates(false)
            .build());
```

## 自動拉取模型 {#auto-pulling-models}

當模型在你的 Ollama 執行個體中不可用時，Spring AI Ollama 可以自動拉取模型。
這項功能在開發與測試以及將應用程式部署到新環境時特別實用。

::: tip
你也可以依名稱拉取數千個免費的 [GGUF Hugging Face 模型](https://huggingface.co/models?library=gguf&amp;sort=trending)。
:::

模型拉取策略共有三種：

- `always`（定義於 `PullModelStrategy.ALWAYS`）：一律拉取模型，即使模型已存在。適合用來確保使用的是最新版本的模型。
- `when_missing`（定義於 `PullModelStrategy.WHEN_MISSING`）：僅在模型不存在時才拉取。這可能會導致使用較舊版本的模型。
- `never`（定義於 `PullModelStrategy.NEVER`）：絕不自動拉取模型。

::: danger
由於下載模型可能會產生延遲，因此不建議在生產環境中使用自動拉取。建議改為評估並提前預先下載所需的模型。
:::

所有透過設定屬性與預設選項定義的模型，都可以在啟動時自動拉取。
你可以使用設定屬性來設定拉取策略、逾時時間與最大重試次數：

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
在 Ollama 中所有指定的模型準備就緒之前，應用程式不會完成初始化。取決於模型大小與網際網路連線速度，這可能會顯著減慢應用程式的啟動時間。
:::

你可以在啟動時初始化額外的模型，這對於在執行時期動態使用的模型非常實用：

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

如果你希望僅對特定類型的模型套用拉取策略，可以從初始化任務中排除嵌入模型：

```yaml
spring:
  ai:
    ollama:
      init:
        pull-model-strategy: always
        embedding:
          include: false
```

此設定會將拉取策略套用至除嵌入模型以外的所有模型。

## HuggingFace 模型 {#_huggingface_models}

Ollama 開箱即可存取所有 [GGUF Hugging Face](https://huggingface.co/models?library=gguf&amp;sort=trending) 嵌入模型。
你可以依名稱拉取這些模型中的任何一個：`ollama pull hf.co/<username>/<model-repository>`，或設定自動拉取策略：[自動拉取模型](#auto-pulling-models)：

```
spring.ai.ollama.embedding.model=hf.co/mixedbread-ai/mxbai-embed-large-v1
spring.ai.ollama.init.pull-model-strategy=always
```

- `spring.ai.ollama.embedding.model`：指定要使用的 [Hugging Face GGUF 模型](https://huggingface.co/models?library=gguf&amp;sort=trending)。
- `spring.ai.ollama.init.pull-model-strategy=always`：（可選）在啟動時啟用自動模型拉取。
  在生產環境中，你應該預先下載模型以避免延遲：`ollama pull hf.co/mixedbread-ai/mxbai-embed-large-v1`。

## 控制器範例 {#_sample_controller}

這將建立一個可以注入到你的類別中的 `EmbeddingModel` 實作。
以下是一個使用 `EmbeddingModel` 實作的簡單 `@Controller` 類別範例。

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

如果你未使用 Spring Boot，可以手動設定 `OllamaEmbeddingModel`。
為此，請將 spring-ai-ollama 相依性新增至專案的 Maven pom.xml 或 Gradle `build.gradle` 建置檔案中：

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
請參閱[相依性管理](../../getting-started.md#dependency-management)章節，將 Spring AI BOM 新增至你的建置檔案中。
:::

::: info
`spring-ai-ollama` 相依性同時也提供了對 `OllamaChatModel` 的存取。
有關 `OllamaChatModel` 的更多資訊，請參閱 [Ollama 聊天用戶端](../chat/ollama-chat.html)章節。
:::

接著，建立一個 `OllamaEmbeddingModel` 執行個體，並使用專用的 `chroma/all-minilm-l6-v2-f32` 嵌入模型來計算兩個輸入文字的嵌入向量：

```java
var ollamaApi = OllamaApi.builder().build();

var embeddingModel = new OllamaEmbeddingModel(this.ollamaApi,
        OllamaEmbeddingOptions.builder()
			.model(OllamaModel.MISTRAL.id())
            .build());

EmbeddingResponse embeddingResponse = this.embeddingModel.call(
    new EmbeddingRequest(List.of("Hello World", "World is big and salvation is near"),
        OllamaEmbeddingOptions.builder()
            .model("chroma/all-minilm-l6-v2-f32"))
            .truncate(false)
            .build());
```

`OllamaEmbeddingOptions` 提供了所有嵌入請求的設定資訊。