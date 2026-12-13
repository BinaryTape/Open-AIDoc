# Ollama 決策模型

透過 [Ollama](https://ollama.com/)，你可以在自己的電腦上執行決策模型，並透過 [Decision Models](./decision.md) API 使用它們。
決策模型會從一組已知的可能結果中挑選一個結果（例如「是」或「否」、少數幾種類別之一，或某個等級量度），並告訴你每個結果的可能性。

`OllamaDecisionModel` 透過 [`spring-ai-systemone`](./systemone-decision.md) 模組的 `SystemOneClient` 來使用 Ollama 的 [決策 (decision)](https://docs.ollama.com/capabilities/decision) 端點 `/v1/systemone`。
此端點與交談 (chat) 端點分開，只有具備 `decision` 能力的模型才能使用它。

## 先決條件 {#_prerequisites}

你需要存取 Ollama 執行個體，例如：

- 在你的電腦上[下載並安裝 Ollama](https://ollama.com/download)。
- [使用 Testcontainers 執行 Ollama](../testcontainers.md)。

決策端點需要較新版本的 Ollama。
我們建議使用 Ollama 0.40.4 或更新版本。

從 Ollama 模型庫提取你想要使用的決策模型：

```shellscript
ollama pull d1-omni:600m
```

若要檢查模型是否支援決策，請執行 `ollama show <model-name>`：其能力 (capabilities) 應包含 `decision`。

Spring AI 也可以在啟動時為你提取模型，詳見[自動提取模型](#auto-pulling-models)。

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
請參閱[相依性管理](../../getting-started.md#dependency-management)小節，將 Spring AI BOM 新增至你的建置檔案。
:::

該 starter 包含決策模型所需的 `spring-ai-systemone` 模組。
如果你的應用程式不使用決策模型，可以使用 `spring.ai.model.decision=none` 關閉其自動配置，詳見[決策屬性](#decision-properties)。

### 連線屬性 {#_connection_properties}

前綴 `spring.ai.ollama` 是用來配置 Ollama 連線的屬性前綴。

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

決策模型會將請求發送至與交談和嵌入模型相同的 Ollama 伺服器。
Ollama 不需要 API 金鑰，因此自動配置會為 `SystemOneClient` 提供一個占位金鑰。

以下屬性用於配置 Ollama 初始化以及[自動提取模型](#auto-pulling-models)。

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

是否在啟動時提取模型，以及提取方式。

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

等待模型提取的超時時間。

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

提取模型的最大重試次數。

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

除了透過 `spring.ai.ollama.decision.model` 設定的模型之外，其他要提取的決策模型。

</td>
<td>

`[]`

</td>
</tr>
</tbody>
</table>

### 決策屬性 {#decision-properties}

::: info
`spring.ai.model.decision` 屬性可用於啟用和停用決策自動配置。

若要啟用，請設定 `spring.ai.model.decision=ollama`（此為預設值）。

若要停用，請設定 `spring.ai.model.decision=none`，或除 `ollama` 之外的任何值。
:::

前綴 `spring.ai.ollama.decision` 是用來配置 Ollama 決策模型的屬性前綴。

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
你可以使用 `DecisionPrompt` 的[執行階段選項](#decision-options)來為單次呼叫變更 `spring.ai.ollama.decision.model` 屬性。
:::

## 執行階段選項 {#decision-options}

`OllamaDecisionOptions` 保存決策呼叫的設定。
在啟動時，模型會使用 `spring.ai.ollama.decision` 屬性的設定。
你可以透過在提示詞上設定選項來變更單次呼叫的設定：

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

模型名稱是唯一的設定，因此可攜式的 `DecisionOptions` 也可以運作。

::: tip
小型決策模型（例如 `d1-omni:600m`）非常依賴選項的說明。
請根據每個選項涵蓋的情況來描述它們，如同 `topic` 選項所做的那樣。
:::

## 自動提取模型 {#auto-pulling-models}

當模型在你的 Ollama 執行個體中不存在時，Spring AI 可以自動提取模型。
其策略、超時時間和最大重試次數與[交談模型](../chat/ollama-chat.md#auto-pulling-models)相同。

你可以在啟動時提取更多決策模型，例如在執行階段選擇的模型：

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

若要僅將提取策略套用至其他類型的模型，請從初始化中排除決策模型：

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
下載模型可能需要很長時間，因此我們不建議在生產環境中使用自動提取。
相反地，請事先下載你需要的模型。
:::

## 支援的功能 {#_supported_features}

| 功能 | 支援 | 說明 |
| --- | --- | --- |
| 文字輸入 | 是 |  |
| 帶有圖片的文字 | 否 | Ollama 僅對文字進行決策，因此輸入中包含圖片會導致呼叫失敗。 |
| 欄位輸入 | 是 | 當欄位順序改變時，模型的回答可能會有所不同，因此請使用 `LinkedHashMap`。 |
| 對話輸入 | 是 | 工具呼叫與工具結果會被發送，推論過程則不會。 |
| 機率 | 是 | 適用於所有三種問題。 |
| 信賴度 | 是 | 適用於選擇題和評分題的回答。信賴度為 `0` 可能代表伺服器未回報任何信賴度。 |
| 拒絕 | 否 |  |
| 回應 ID | 否 | `response.getMetadata().getId()` 為 `null`。 |

## 請求與回應對應 {#_request_and_response_mapping}

Ollama 提供 System One 協定服務，且 `OllamaDecisionModel` 以與 System One 整合相同的方式對應請求與回應。
請參閱 System One 頁面上的[請求對應](./systemone-decision.md#request-mapping)和[回應對應](./systemone-decision.md#response-mapping)。

## 可觀測性 {#_observability}

Spring AI 將這些呼叫觀測為 `decision` 操作，並以 `ollama` 作為 `gen_ai.system` 鍵。
請參閱[決策模型可觀測性](../../observability/index.md#_decision_model)。

## 範例控制器 {#_sample_controller}

該 starter 會建立一個 `DecisionModel` bean，你可以將其注入到你的類別中。
以下是一個簡單的 `@RestController`，使用它來對客戶訊息進行分類：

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

## 手動配置 {#_manual_configuration}

如果你不使用 Spring Boot，可以自行配置 `OllamaDecisionModel`。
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
請參閱[相依性管理](../../getting-started.md#dependency-management)小節，將 Spring AI BOM 新增至你的建置檔案。
:::

該模型需要針對同一個 Ollama 伺服器的兩個用戶端：

- `OllamaApi`：用於提取模型；
- `SystemOneClient`：用於發送決策。

Ollama 不需要 API 金鑰，但 `SystemOneClient` 需要一個金鑰，因此請給它任何非空的值。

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

當選項中未設定模型時，模型會使用 `d1-omni:600m`。

## 範例程式碼 {#_example_code}

`OllamaDecisionModelIT` 測試包含更多如何使用 Ollama 決策模型的範例。