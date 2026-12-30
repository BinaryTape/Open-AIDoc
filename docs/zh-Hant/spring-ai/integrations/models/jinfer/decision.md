# Quixotic AI 決策模型

[jinfer](https://github.com/qxoticai/qxotic/tree/main/jinfer) 是來自 [Quixotic AI](https://qxotic.ai) 專案的純 JVM 推論引擎。
它透過 [決策模型](../../../models/decision.md) API 在應用程式的 JVM 內執行 GGUF 決策模型，無需 API 金鑰或外部服務。
決策模型會從一組已知的可能結果中選出一個結果（例如是或否、幾個類別之一，或評分量表上的某個級別），並告訴您每個結果的可能性。

`JinferDecisionModel` 在模型的一次前向傳播（forward pass）中回答呼叫中的所有問題，無需生成文字。

::: info
jinfer Spring AI 整合是由 Quixotic AI 專案維護的外部模組，並非 Spring AI 存儲庫的一部分。
其產物以 `com.qxotic` 群組發佈到 Maven Central。
有關最新詳細資訊，請參閱 [jinfer Spring AI README](https://github.com/qxoticai/qxotic/tree/main/jinfer/jinfer-spring-ai)。
:::

## 先決條件 {#_prerequisites}

- 與 [Quixotic AI Chat](./chat.md#_prerequisites) 相同的 Java 25、JVM 旗標與 Spring Boot 需求。
- 類別路徑（classpath）上的決策模型系列：

  <table>
  <tbody>
  <tr>
  <td>

  模型

  </td>
  <td>

  輸入

  </td>
  <td>

  構件

  </td>
  </tr>
  <tr>
  <td>

  [Liquid AI d1](https://huggingface.co/LiquidAI/d1-2B-GGUF)

  </td>
  <td>

  文字、影像與影片

  </td>
  <td>

  `jinfer-lfm3`

  </td>
  </tr>
  <tr>
  <td>

  [Liquid AI d1-Omni](https://huggingface.co/LiquidAI/d1-Omni-2B-GGUF)

  </td>
  <td>

  文字、影像、影片與音訊

  </td>
  <td>

  `jinfer-lfm3`

  </td>
  </tr>
  <tr>
  <td>

  [vLLM Semantic Router d3](https://huggingface.co/ggml-org/vllm-d3-mini-GGUF)（edge、lite、nano 與 mini）

  </td>
  <td>

  文字與影像

  </td>
  <td>

  `jinfer-qwen35`

  </td>
  </tr>
  </tbody>
  </table>

模型可設定為本機 `.gguf` 路徑或[模型參考](./chat.md#_model_references)（例如 `LiquidAI/d1-2B-GGUF:Q8_0`）。
當應用程式啟動時，或者當您自行建置模型時，將會下載模型參考並將其快取。
不需要 API 金鑰或外部服務。

## 自動設定 {#_auto_configuration}

加入 jinfer Spring Boot starter 與決策模型系列。
如 [Quixotic AI Chat](./chat.md#_auto_configuration) 所示匯入兩個 BOM。

::: code-group

```xml [Maven]
<dependency>
    <groupId>com.qxotic</groupId>
    <artifactId>jinfer-spring-ai-spring-boot-starter</artifactId>
</dependency>
<dependency>
    <groupId>com.qxotic</groupId>
    <artifactId>jinfer-lfm3</artifactId>
</dependency>
```

```groovy [Gradle]
dependencies {
    implementation 'com.qxotic:jinfer-spring-ai-spring-boot-starter'
    implementation 'com.qxotic:jinfer-lfm3'
}
```

:::

### 決策屬性 {#decision-properties}

::: info
`spring.ai.model.decision` 屬性用於啟用和停用決策自動設定。

若要啟用它，請設定 `spring.ai.model.decision=jinfer`。
與嵌入相同，僅設定 `spring.ai.jinfer.decision.model` 並不會啟用它。

若要停用它，請保持未設定 `spring.ai.model.decision` 或將其設定為任何其他值（例如 `none`）。
:::

前綴 `spring.ai.jinfer.decision` 是用於設定 jinfer 決策模型的屬性前綴。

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

spring.ai.model.decision

</td>
<td>

啟用 jinfer 決策模型。請設定為 `jinfer`。

</td>
<td>

-

</td>
</tr>
<tr>
<td>

spring.ai.jinfer.decision.model

</td>
<td>

**必填。** 決策模型的本機 GGUF 路徑或模型參考。

</td>
<td>

-

</td>
</tr>
<tr>
<td>

spring.ai.jinfer.decision.companions.media

</td>
<td>

模型的多元模態投影器（`mmproj`），以路徑或模型參考形式提供。影像、影片和音訊輸入必備。

</td>
<td>

-

</td>
</tr>
<tr>
<td>

spring.ai.jinfer.decision.context-capacity

</td>
<td>

輸入及其問題的上限（以 Token 為單位），其中每行媒體嵌入計為一個 Token。`0` 表示使用 4096，或者在模型的最大上下文長度較小時使用該長度。`-1` 表示使用模型的最大上下文長度。大於模型最大值的值將在啟動時失敗。

</td>
<td>

`0`

</td>
</tr>
<tr>
<td>

spring.ai.jinfer.decision.independent

</td>
<td>

回答呼叫中的每個問題，如同它是單獨提出的一樣。請參閱[一次呼叫中的多個問題](#independent-questions)。

</td>
<td>

`false`

</td>
</tr>
</tbody>
</table>

Liquid AI d1 的配置及其用於影像和影片輸入的投影器如下所示：

```yaml
spring:
  ai:
    model:
      decision: jinfer
    jinfer:
      decision:
        model: LiquidAI/d1-2B-GGUF:Q8_0
        companions:
          media: LiquidAI/d1-2B-GGUF/mmproj-d1-2B-F16.gguf
```

除非應用程式定義了自己的 `DecisionModel` Bean，否則自動設定會建立一個 `JinferDecisionModel` Bean。
Spring 會在應用程式關閉時關閉該 Bean，這將釋放模型權重。
若要變更影片訊框的取樣方式，請宣告一個 `VideoSampler` Bean。

## 執行時選項 {#_runtime_options}

`JinferDecisionModel` 沒有選項類別。
模型、上下文容量與 `independent` 設定在建置模型時即已固定。

系統支援可移植的 `DecisionOptions`，但如果 `model` 選項與載入的模型不同，則會拋出 `UnsupportedOperationException` 失敗，因為每個 `JinferDecisionModel` 都繫結到一個 GGUF 檔案。
載入模型的名稱為其檔案名稱，例如 `d1-2B-Q8_0.gguf`。

## 一次呼叫中的多個問題 {#independent-questions}

預設情況下，呼叫中的多個問題會依照模型被訓練處理多個問題的方式來接收。
d1 與 d1-Omni 會為一次呼叫中的所有問題讀取輸入一次，這比每個問題個別呼叫一次要快上數倍。
作為交換，這些問題彼此之間並非相互隔離，因此答案可能會隨呼叫中的其他問題而改變。

設定 `spring.ai.jinfer.decision.independent=true`，或在建構器（builder）上呼叫 `independent(true)`，即可獨立回答每個問題，如同單獨提問一樣。
d3 未經過同時讀取多個問題的訓練，因此無論哪種方式，它都會單獨回答每個問題。

## 支援的功能 {#_supported_features}

| 功能 | 支援 | 備註 |
| --- | --- | --- |
| 文字輸入 | 是 |  |
| 包含媒體的文字 | 是 | d1 讀取影像與影片，d1-Omni 還讀取音訊，而 d3 讀取影像。必須設定 `media` companion。影片須以本機檔案形式提供，在 `new Media(mimeType, uri)` 中使用 `file:` URI：內嵌影片位元組與遠端 URL 將會失敗。影片訊框使用 `ffmpeg` 進行取樣，該工具必須存在於 `PATH` 中。 |
| 欄位輸入 | 是 | 欄位會以 JSON 形式傳送給模型（這是 d1 訓練時的形式），因此請使用 `LinkedHashMap` 來保持它們的順序。包含內容部分的欄位會作為其文字傳送，並且其媒體會加入到輸入中。僅包含媒體的欄位會作為其媒體類型（例如 `image`）傳送。 |
| 對話輸入 | 是 | 對話會作為 `{"messages": […]}` 逐字稿傳送，如同 System One 整合傳送的方式。工具呼叫和工具結果會被傳送，推理（reasoning）則不會。包含媒體的訊息將因 `UnsupportedOperationException` 而失敗，因此請改用 `content(…)` 傳遞媒體。 |
| 機率 | 是 | 適用於所有三種問題。 |
| 信心度 | 是 | 適用於選擇題與評分答案：最可能選項或級別的機率。 |
| 拒絕 | 否 |  |
| 回應 ID | 否 | `response.getMetadata().getId()` 為 `null`。 |
| 模型名稱 | 是 | 載入的 GGUF 檔案名稱，若模型是從您程式碼載入的權重建置而成，則為 `null`。 |
| Token 使用量 | 是 | 輸入 Token 是該呼叫讀取的 Token，其中每行媒體嵌入計為一個 Token。決策不生成任何文字，因此輸出 Token 為 `0`。 |

`ChoiceAnswer` 會選取最可能的選項；當多個選項的可能性相同時，選取列出的第一個。
`ScoreAnswer` 的 `getValue()` 是預期級別，即以機率加權的平均級別。

例如，要詢問客戶隨訊息傳送的相片：

```java
Media photo = new Media(MimeTypeUtils.IMAGE_JPEG, new FileSystemResource("parcel.jpg"));

DecisionResponse response = decisionModel.call(DecisionPrompt.builder()
    .content(TextPart.of("The parcel arrived like this. Can I get a refund?"),
            MediaPart.of(photo))
    .question("damaged", YesNoQuestion.of("Is the parcel damaged?"))
    .build());
```

## 可觀測性 {#_observability}

Spring AI 將呼叫觀察為 `decision` 操作，以 `jinfer` 作為 `gen_ai.system` 鍵，並以載入的 GGUF 檔案名稱作為 `gen_ai.request.model` 鍵。
自動設定會使用應用程式的 `ObservationRegistry` 與可選的 `DecisionModelObservationConvention` Bean。
當您自行建置模型時，請在 builder 上使用 `observationRegistry(…)` 與 `observationConvention(…)` 傳入它們。
請參閱[決策模型可觀測性](../../../observability/index.md#_decision_model)。

## 並行與資源 {#_concurrency_and_resources}

`JinferDecisionModel` 一次處理一個呼叫：並行呼叫會在公平佇列中等待。
若需平行呼叫，請建置多個執行個體。
若要在它們之間共用權重，請使用 `Models.loadDecisionModel(path, arena, companions)` 將模型一次載入到由您的程式碼管理的 arena 中，並使用 `model(loaded)` 建置每個執行個體。
在關閉 arena 之前，請先關閉這些執行個體。

`close()` 會等待進行中的呼叫完成，然後釋放該執行個體所載入的模型狀態與權重。
後續呼叫將失敗並拋出 `IllegalStateException`。

## 範例控制器 {#_sample_controller}

Starter 會建立一個可注入至類別中的 `DecisionModel` Bean。
以下是一個使用它來對客戶訊息進行分類整理的簡單 `@RestController`：

```java
@RestController
public class DecisionController {

    private final DecisionModel decisionModel;

    public DecisionController(DecisionModel decisionModel) {
        this.decisionModel = decisionModel;
    }

    @GetMapping("/ai/decision")
    public Map<String, Object> triage(@RequestParam(value = "message",
            defaultValue = "Where is my order? I ordered it two weeks ago.") String message) {
        DecisionResponse response = this.decisionModel.call(DecisionPrompt.builder()
            .text(message)
            .question("defect", YesNoQuestion.of("Does the customer report a defect?"))
            .question("topic", ChoiceQuestion.of("What is the message about?",
                    "delivery", "product", "account", "other"))
            .build());
        return Map.of("defect", response.getYesNo("defect").isYes(),
                "topic", response.getChoice("topic").getValue());
    }

}
```

## 手動設定 {#_manual_configuration}

若要在不使用 Spring Boot 自動設定的情況下使用 jinfer，請將 starter 替換為 `com.qxotic:jinfer-spring-ai`，並保留 BOM 和模型系列：

::: code-group

```xml [Maven]
<dependency>
    <groupId>com.qxotic</groupId>
    <artifactId>jinfer-spring-ai</artifactId>
</dependency>
<dependency>
    <groupId>com.qxotic</groupId>
    <artifactId>jinfer-lfm3</artifactId>
</dependency>
```

```groovy [Gradle]
dependencies {
    implementation 'com.qxotic:jinfer-spring-ai'
    implementation 'com.qxotic:jinfer-lfm3'
}
```

:::

接著建置模型：

```java
try (var decisionModel = JinferDecisionModel.builder()
        // or .modelPath(Path.of("d1-2B-Q8_0.gguf"))
        .model("LiquidAI/d1-2B-GGUF:Q8_0")
        // the projector, for images and video
        .companion("media", "LiquidAI/d1-2B-GGUF/mmproj-d1-2B-F16.gguf")
        .build()) {

    DecisionResponse response = decisionModel.call(DecisionPrompt.builder()
        .text("My new headphones arrived yesterday, but the left side doesn't work. Can I get my money back?")
        .question("defect", YesNoQuestion.builder()
            .text("Does the customer report a defect?")
            .whenYes("Part of the item does not work as it should")
            .whenNo("The item works, and the message is about something else")
            .build())
        .question("topic", ChoiceQuestion.builder()
            .text("What is the message about?")
            .option("delivery", "Where an order is, or when it will arrive")
            .option("product", "A problem with an item the customer received")
            .option("account", "Login, address or payment details")
            .option("other", "None of the above")
            .build())
        .question("satisfaction", ScoreQuestion.of("How satisfied is the customer?", "unhappy", "neutral", "happy"))
        .build());

    boolean defect = response.getYesNo("defect").isYes();
    String topic = response.getChoice("topic").getValue();
    int satisfaction = response.getScore("satisfaction").getNearestLevel();
}
```

當您自行建置模型時，您的應用程式將擁有該模型：請使用 try-with-resources 或在關閉時將其關閉。
使用 `companionPath(capability, path)` 設定本機 companion 檔案。

## 相關頁面 {#_related_pages}

- [Quixotic AI Chat](./chat.md)
- [Quixotic AI Embeddings and Reranking](./embeddings.md)
- [Decision Model API](../../../models/decision.md)