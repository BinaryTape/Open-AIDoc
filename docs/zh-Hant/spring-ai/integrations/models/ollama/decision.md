# Ollama 決策模型

透過 [Ollama](https://ollama.com/)，你可以在自己的電腦上執行決策模型，並透過 [Decision Models](../../../models/decision.md) API 使用它們。
決策模型會從一組已知的可能結果中選出一個結果（例如是或否、幾個類別之一，或是量表上的一個等級），並告訴你每個結果的可能性。

`OllamaDecisionModel` 透過 [`spring-ai-systemone`](../systemone.md) 模組的 `SystemOneClient` 來使用 Ollama [決策 (decision)](https://docs.ollama.com/capabilities/decision) 端點 `/v1/systemone`。
此端點與交談 (chat) 是分開的，只有具備 `decision` 功能的模型才能使用。

## 前提條件 {#_prerequisites}

你需要存取 Ollama 執行個體，例如：

- 在你的電腦上[下載並安裝 Ollama](https://ollama.com/download)。
- [使用 Testcontainers 執行 Ollama](../../../evaluation/testcontainers.md)。

決策端點需要較新版本的 Ollama。
我們建議使用 Ollama 0.40.4 或更新版本。

從 Ollama 模型庫拉取你想要使用的決策模型：

```shellscript
ollama pull d1-omni:600m
```

若要檢查模型是否支援決策，請執行 `ollama show <model-name>`：其功能 (capabilities) 應包含 `decision`。

Spring AI 也可以在啟動時為你拉取模型，如[自動拉取模型](#auto-pulling-models)中所述。

## 自動配置 {#_auto_configuration}

Spring AI 為 Ollama 決策模型提供了 Spring Boot 自動配置。
若要啟用它，請將以下相依性新增至你的 Maven `pom.xml` 或 Gradle `build.gradle` 建置檔案中：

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
請參閱[相依性管理](../../../get-started/project-setup.md#dependency-management)章節，將 Spring AI BOM 新增至你的建置檔案中。
:::

該 starter 包含決策模型所需的 `spring-ai-systemone` 模組。
如果你的應用程式不使用決策模型，可以使用 `spring.ai.model.decision=none` 關閉其自動配置，詳見[決策屬性](#decision-properties)。

### 連線屬性 {#_connection_properties}

前綴 `spring.ai.ollama` 是用於設定與 Ollama 連線的屬性前綴。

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

Ollama 伺服器的基礎 URL。

</td>
<td>

`http://localhost:11434`

</td>
</tr>
</tbody>
</table>

決策模型會將其請求傳送至與交談模型及嵌入模型相同的 Ollama 伺服器。
Ollama 不需要 API 金鑰，因此自動配置會為 `SystemOneClient` 提供一個占位符號金鑰。

以下屬性用於設定 Ollama 初始化以及[自動拉取模型](#auto-pulling-models)。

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

是否在啟動時拉取模型，以及如何拉取。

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

等待拉取模型的時長。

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

拉取模型的最大重試次數。

</td>
<td>

`0`

</td>
</tr>
<tr>
<td>

spring.ai.ollama.init.decision.include

</td>
<td>

是否在初始化中包含決策模型。

</td>
<td>

`true`

</td>
</tr>
<tr>
<td>

spring.ai.ollama.init.decision.additional-models

</td>
<td>

除了透過 `spring.ai.ollama.decision.model` 設定的模型之外，要拉取的其他決策模型。

</td>
<td>

`[]`

</td>
</tr>
</tbody>
</table>

### 決策屬性 {#decision-properties}

::: info
`spring.ai.model.decision` 屬性用於啟用和停用決策自動配置。

若要啟用，請設定 `spring.ai.model.decision=ollama`（此為預設值）。

若要停用，請設定 `spring.ai.model.decision=none`，或除 `ollama` 以外的任何值。
:::

前綴 `spring.ai.ollama.decision` 是用於設定 Ollama 決策模型的屬性前綴。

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

啟用 Ollama 決策模型。

</td>
<td>

`ollama`

</td>
</tr>
<tr>
<td>

spring.ai.ollama.decision.model

</td>
<td>

要使用的決策模型名稱。

</td>
<td>

`d1-omni:600m`

</td>
</tr>
</tbody>
</table>

::: tip
你可以透過 `DecisionPrompt` 的[執行階段選項](#decision-options)，針對單次呼叫變更 `spring.ai.ollama.decision.model` 屬性。
:::

## 執行階段選項 {#decision-options}

`OllamaDecisionOptions` 存放決策呼叫的設定。
在啟動時，模型會使用 `spring.ai.ollama.decision` 屬性的設定。
你可以透過在提示詞上設定選項，針對單次呼叫進行變更：

```java
DecisionResponse response = ollamaDecisionModel.call(DecisionPrompt.builder()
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
    .options(OllamaDecisionOptions.builder()
        .model("d1-omni:2b")
        .build())
    .build());

boolean defect = response.getYesNo("defect").isYes();
String topic = response.getChoice("topic").getValue();
int satisfaction = response.getScore("satisfaction").getNearestLevel();
```

模型名稱是唯一的設定，因此通用的 `DecisionOptions` 也同樣適用。

::: tip
小型決策模型（如 `d1-omni:600m`）高度依賴選項的描述。
如同 `topic` 選項那樣，請根據每個選項所涵蓋的情境來描述它。
:::

## 自動拉取模型 {#auto-pulling-models}

當模型在你的 Ollama 執行個體中不存在時，Spring AI 可以自動拉取模型。
策略、逾時時間與最大重試次數與[交談模型](./chat.md#auto-pulling-models)相同。

你可以在啟動時拉取更多決策模型，例如在執行階段選擇的模型：

```yaml
spring:
  ai:
    ollama:
      init:
        pull-model-strategy: when_missing
        decision:
          additional-models:
            - d1-omni:2b
```

若要僅將拉取策略套用至其他類型的模型，請在初始化中排除決策模型：

```yaml
spring:
  ai:
    ollama:
      init:
        pull-model-strategy: always
        decision:
          include: false
```

::: danger
下載模型可能需要很長時間，因此我們不建議在生產環境中使用自動拉取。
相反地，請提前下載所需的模型。
:::

## 支援的功能 {#_supported_features}

| 功能 | 支援 | 備註 |
| --- | --- | --- |
| 文字輸入 | 是 |  |
| 包含圖像的文字 | 否 | Ollama 僅對文字進行決策，因此輸入中包含圖像會導致呼叫失敗。 |
| 欄位輸入 | 是 | 當欄位順序改變時，模型的回答可能會有所不同，因此請使用 `LinkedHashMap`。 |
| 對話輸入 | 是 | 工具呼叫與工具結果會被傳送，推理過程 (reasoning) 則不會。 |
| 機率 | 是 | 適用於所有三種問題。 |
| 信賴度 | 是 | 適用於選擇題與評分題回答。信賴度為 `0` 可能代表伺服器未回報。 |
| 拒絕 (Refusals) | 否 |  |
| 回應 ID | 否 | `response.getMetadata().getId()` 為 `null`。 |

## 請求與回應對應 {#_request_and_response_mapping}

Ollama 提供 System One 協定服務，且 `OllamaDecisionModel` 對應請求與回應的方式與 System One 整合相同。
請參閱 System One 頁面上的[請求對應](../systemone.md#request-mapping)與[回應對應](../systemone.md#response-mapping)。

## 可觀測性 {#_observability}

Spring AI 將呼叫觀測為 `decision` 操作，並以 `ollama` 作為 `gen_ai.system` 金鑰。
請參閱[決策模型可觀測性](../../../observability/index.md#_decision_model)。

## 範例控制器 {#_sample_controller}

該 starter 會建立一個你可以注入到類別中的 `DecisionModel` Bean。
以下是一個使用它來對客戶訊息進行分類的簡單 `@RestController`：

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

如果你不使用 Spring Boot，可以自行設定 `OllamaDecisionModel`。
將 `spring-ai-ollama` 相依性新增至你的 Maven `pom.xml` 或 Gradle `build.gradle` 建置檔案中：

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
請參閱[相依性管理](../../../get-started/project-setup.md#dependency-management)章節，將 Spring AI BOM 新增至你的建置檔案中。
:::

該模型需要針對同一個 Ollama 伺服器建立兩個用戶端：

- 一個 `OllamaApi`，用於拉取模型；
- 一個 `SystemOneClient`，用於傳送決策。

Ollama 不需要 API 金鑰，但 `SystemOneClient` 需要，因此可以提供任意非空值。

```java
OllamaApi ollamaApi = OllamaApi.builder().build();

SystemOneClient systemOneClient = SystemOneClient.builder()
    .baseUrl("http://localhost:11434")
    .apiKey("ollama")
    .build();

OllamaDecisionModel decisionModel = OllamaDecisionModel.builder()
    .ollamaApi(ollamaApi)
    .systemOneClient(systemOneClient)
    .decisionOptions(OllamaDecisionOptions.builder()
        .model("d1-omni:600m")
        .build())
    .build();

DecisionResponse response = decisionModel.call("Where is my order? I ordered it two weeks ago.",
        Map.of("topic", ChoiceQuestion.of("What is the message about?",
                "delivery", "product", "account", "other")));
```

當選項中未設定模型時，模型會預設使用 `d1-omni:600m`。

## 範例程式碼 {#_example_code}

`OllamaDecisionModelIT` 測試包含更多如何使用 Ollama 決策模型的範例。