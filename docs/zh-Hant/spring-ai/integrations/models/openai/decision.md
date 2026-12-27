# OpenAI Decision 模型

Spring AI 透過 [Decision Models](../../../models/decision.md) API 支援 [OpenAI Decisions API](https://developers.openai.com/api/reference/resources/decisions/methods/create)。
決策模型會從一組已知的可能結果中選取一個結果（例如「是」或「否」、數個類別之一，或量表上的等級），並告訴你每個結果的可能性。

`OpenAiDecisionModel` 使用 Decisions API，這是一個與聊天補全 (chat completions) 分開的端點。
預設情況下，它使用 `gpt-6-luna` 模型。

## 先決條件 {#_prerequisites}

1. 建立 OpenAI 帳戶並取得 API 金鑰。
   你可以在 [OpenAI 註冊頁面](https://platform.openai.com/signup)註冊，並在 [API Keys 頁面](https://platform.openai.com/account/api-keys)建立 API 金鑰。
2. 將 Spring AI OpenAI starter 新增至你的專案中，如[自動配置](#auto-configuration)中所述。

## 自動配置 {#auto-configuration}

Spring AI 為 OpenAI 決策模型提供 Spring Boot 自動配置。
若要啟用它，請將以下相依性新增至你的 Maven `pom.xml` 或 Gradle `build.gradle` 建置檔案中：

::: code-group

```xml [Maven]
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-openai</artifactId>
</dependency>
```

```groovy [Gradle]
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-model-openai'
}
```

:::

::: tip
請參閱[相依性管理](../../../get-started/project-setup.md#dependency-management)小節，以將 Spring AI BOM 新增至你的建置檔案中。
:::

如果你的應用程式不使用決策模型，可以使用 `spring.ai.model.decision=none` 關閉其自動配置，如[決策屬性](#decision-properties)中所述。

### 連線屬性 {#_connection_properties}

前綴 `spring.ai.openai` 是用來設定與 OpenAI 連線的屬性前綴。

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

spring.ai.openai.base-url

</td>
<td>

要連線的 URL。

</td>
<td>

`https://api.openai.com`

</td>
</tr>
<tr>
<td>

spring.ai.openai.api-key

</td>
<td>

API 金鑰。

</td>
<td>

-

</td>
</tr>
<tr>
<td>

spring.ai.openai.organization-id

</td>
<td>

請求所使用的組織（若有）。

</td>
<td>

-

</td>
</tr>
<tr>
<td>

spring.ai.openai.timeout

</td>
<td>

OpenAI 用戶端的請求逾時時間。

</td>
<td>

`60s`

</td>
</tr>
<tr>
<td>

spring.ai.openai.max-retries

</td>
<td>

OpenAI 用戶端的重試次數上限。

</td>
<td>

`3`

</td>
</tr>
<tr>
<td>

spring.ai.openai.proxy

</td>
<td>

OpenAI 用戶端的 Proxy 設定。

</td>
<td>

-

</td>
</tr>
<tr>
<td>

spring.ai.openai.custom-headers

</td>
<td>

要新增至 OpenAI 用戶端請求的自訂 HTTP 標頭。

</td>
<td>

空白

</td>
</tr>
<tr>
<td>

spring.ai.openai.connection-pool-metrics-enabled

</td>
<td>

是否為 OkHttp 用戶端啟用連線池指標。

</td>
<td>

`false`

</td>
</tr>
</tbody>
</table>

### 決策屬性 {#decision-properties}

::: info
`spring.ai.model.decision` 屬性用於啟用和停用決策自動配置。

若要啟用，請設定 `spring.ai.model.decision=openai`（此為預設值）。

若要停用，請設定 `spring.ai.model.decision=none`，或除 `openai` 以外的任何值。
:::

前綴 `spring.ai.openai.decision` 是用來設定 OpenAI 決策模型的屬性前綴。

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

啟用 OpenAI 決策模型。

</td>
<td>

`openai`

</td>
</tr>
<tr>
<td>

spring.ai.openai.decision.base-url

</td>
<td>

要連線的 URL。

</td>
<td>

`https://api.openai.com`

</td>
</tr>
<tr>
<td>

spring.ai.openai.decision.api-key

</td>
<td>

API 金鑰。

</td>
<td>

-

</td>
</tr>
<tr>
<td>

spring.ai.openai.decision.organization-id

</td>
<td>

請求所使用的組織（若有）。

</td>
<td>

-

</td>
</tr>
<tr>
<td>

spring.ai.openai.decision.model

</td>
<td>

要使用的決策模型名稱。

</td>
<td>

`gpt-6-luna`

</td>
</tr>
<tr>
<td>

spring.ai.openai.decision.safety-identifier

</td>
<td>

終端使用者的穩定識別碼，發送給 OpenAI 以協助偵測濫用行為。

</td>
<td>

-

</td>
</tr>
</tbody>
</table>

::: info
設定 `spring.ai.openai.decision.base-url`、`spring.ai.openai.decision.api-key` 和 `spring.ai.openai.decision.organization-id` 屬性時，其優先級高於通用的 `spring.ai.openai` 屬性。
這在針對不同模型使用不同 OpenAI 帳戶時非常有用。
:::

::: tip
你可以透過 `DecisionPrompt` 的[執行期選項](#decision-options)，針對單次呼叫修改 `spring.ai.openai.decision.model` 和 `spring.ai.openai.decision.safety-identifier` 屬性。
:::

## 執行期選項 {#decision-options}

`OpenAiDecisionOptions` 保存決策呼叫的設定。
在啟動時，模型會使用 `spring.ai.openai.decision` 屬性的設定。
你可以透過在 Prompt 上設定選項，針對單次呼叫修改其中某些設定：

```java
DecisionResponse response = openAiDecisionModel.call(DecisionPrompt.builder()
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
    .options(OpenAiDecisionOptions.builder()
        .model("gpt-6-luna")
        .safetyIdentifier("user-12345")
        .build())
    .build());

boolean defect = response.getYesNo("defect").isYes();
String topic = response.getChoice("topic").getValue();
int satisfaction = response.getScore("satisfaction").getNearestLevel();
```

當你僅更改模型時，具可移植性的 `DecisionOptions` 也同樣有效。

在 Prompt 上，你可以設定 `model`、`safetyIdentifier`、`timeout`、`customHeaders` 和 `deploymentName`。
其他設定（例如 `baseUrl`、`apiKey`、`organizationId`、`maxRetries` 和 `proxy`）是在建構模型時設定用戶端，因此它們對 Prompt 沒有作用。

::: info
`deploymentName` 以及 Microsoft Foundry 和 GitHub Models 設定的存在是為了與其他 OpenAI 模型保持一致。
請查看這些平台的文件，以確認它們是否提供 Decisions API。
:::

## 支援的功能 {#_supported_features}

| 功能 | 支援 | 備註 |
| --- | --- | --- |
| 文字輸入 | 是 |  |
| 包含圖片的文字 | 是 | 僅限圖片，且僅能作為內嵌資料，不能作為託管的 URL。請參閱[請求對應](#request-mapping)。 |
| 欄位輸入 | 是 |  |
| 對話輸入 | 是 | 工具呼叫與工具結果會作為文字傳送，推理過程則不會。 |
| 機率 | 是 | 適用於所有三種問題類型。 |
| 信心度 | 是 | 適用於選擇題 (choice) 和評分題 (score) 的答案。 |
| 拒絕回答 | 是 | OpenAI 可以拒絕回答某個問題，但仍回答其他問題。 |
| 回應 ID | 是 | `x-request-id` 標頭的請求 ID。 |

## 請求對應 {#request-mapping}

每個問題都會以該問題的名稱作為鍵，成為請求中 `questions` 的一個條目。

| Spring AI 問題 | OpenAI 問題型別 | 備註 |
| --- | --- | --- |
| `YesNoQuestion` | `predicate` | 該 API 沒有用於條件標準 (criteria) 的欄位。設定後，`whenYes` 和 `whenNo` 會作為 `Answer "yes" if: …` 和 `Answer "no" if: …` 行新增至指示中。 |
| `ChoiceQuestion` | `choice` | 每個選項都會成為一個選項 (choice)，並帶有其值和描述。OpenAI 建議在選項無法涵蓋所有輸入時，提供一個備援選項，例如 `other`。 |
| `ScoreQuestion` | `score` | 每個等級都會成為一個層級 (level)，並帶有其標籤和描述。 |

僅由文字組成的輸入將以字串形式傳送。
任何其他輸入將作為單一使用者訊息傳送，由以下部分依序組成：

- 對於 `DecisionInput.content(…)`：其內容部分；
- 對於 `DecisionInput.fields(…)`：每個欄位一個文字部分，格式為 `name: value`，其中 Map 和 List 則轉為 JSON。
  包含內容部分的欄位會成為 `name:` 文字部分，後面跟著這些部分；
- 對於 `DecisionInput.conversation(…)`：每則訊息的各個部分，置於該訊息的角色之後。
  工具呼叫和工具結果會成為額外的文字行，圖片則會成為出現在相應位置的圖片部分。

推理部分不會被傳送。
支援的內容部分為 `TextPart` 和 `MediaPart`，且唯一支援的媒體為圖片。

Decisions API 僅接受 Base64 內嵌資料 URL 形式的圖片，不接受託管的 URL。
請以位元組或 `Resource` 形式提供圖片，例如 `MediaPart.of(new Media(MimeTypeUtils.IMAGE_PNG, new ClassPathResource("photo.png")))`。
包含託管 URL 的 `Media` 將會被拒絕。

## 回應對應 {#response-mapping}

`predicate` 答案會轉換為 `YesNoAnswer`，`choice` 答案會轉換為 `ChoiceAnswer`，而 `score` 答案會轉換為 `ScoreAnswer`。
被拒絕回答的問題會收到 `RefusalAnswer`。

負責回答的模型與 Token 使用量來自回應主體 (response body)。
使用量包含快取及快取寫入的輸入 Token。

Decisions API 不會在回應主體中傳回 ID。
相反地，Spring AI 會將 `x-request-id` 標頭的請求 ID 記錄為回應的 ID。
你可以從 `response.getMetadata().getId()` 以及 `gen_ai.response.id` 觀察鍵中取得它。
當你向 OpenAI 洽詢有關決策的問題時，請使用此 ID。

## 可觀測性 {#_observability}

Spring AI 將這些呼叫視為 `decision` 操作進行觀察，並以 `openai` 作為 `gen_ai.system` 鍵。
請參閱[決策模型可觀測性](../../../observability/index.md#_decision_model)。

## 範例控制器 {#_sample_controller}

該 starter 會建立一個 `DecisionModel` Bean，你可以將其注入到你的類別中。
以下是一個簡單的 `@RestController`，使用它來對客戶訊息進行分流分類：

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

如果你不使用 Spring Boot，可以自行設定 `OpenAiDecisionModel`。
將 `spring-ai-openai` 相依性新增至你的 Maven `pom.xml` 或 Gradle `build.gradle` 建置檔案中：

::: code-group

```xml [Maven]
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-openai</artifactId>
</dependency>
```

```groovy [Gradle]
dependencies {
    implementation 'org.springframework.ai:spring-ai-openai'
}
```

:::

::: tip
請參閱[相依性管理](../../../get-started/project-setup.md#dependency-management)小節，以將 Spring AI BOM 新增至你的建置檔案中。
:::

然後建立 `OpenAiDecisionModel`，並使用它來對客戶訊息進行分類：

```java
OpenAiDecisionModel decisionModel = OpenAiDecisionModel.builder()
    .options(OpenAiDecisionOptions.builder()
        .apiKey(System.getenv("OPENAI_API_KEY"))
        .model("gpt-6-luna")
        .build())
    .build();

DecisionResponse response = decisionModel.call("Where is my order? I ordered it two weeks ago.",
        Map.of("topic", ChoiceQuestion.of("What is the message about?",
                "delivery", "product", "account", "other")));
```

## 自訂 HTTP 用戶端 {#_customizing_the_http_client}

Spring AI 底層使用官方的 `openai-java` SDK，並透過 `SpringAiOpenAiHttpClient.Builder` 建構的自訂 OkHttp 用戶端來設定其 HTTP 傳輸。
你可以在底層 `OkHttpClient` 建立之前，透過公開一個或多個 `OpenAiHttpClientBuilderCustomizer` Bean 來攔截該建構器。
每個客製化工具都會收到每個 OpenAI 模型（chat、embedding、image、audio、moderation）所使用的相同建構器，因此自訂設定會統一套用。

```java
@FunctionalInterface
public interface OpenAiHttpClientBuilderCustomizer {
    void customize(SpringAiOpenAiHttpClient.Builder builder);
}
```

典型的使用案例包括：

- 註冊 OkHttp `Interceptor` 執行個體（驗證、傳播標頭、自訂記錄）；
- 替換調度器 `ExecutorService`（例如，將非同步 I/O 導向至虛擬執行緒）；
- 設定建構器所公開的 Proxy、SSL、主機名稱驗證或連線池大小。

當存在多個客製化工具時，它們會按照 `@Order` / `Ordered` 的順序，在 Spring AI 自身的預設值之後套用，因此使用者程式碼具有最高優先級。

在透過 `OpenAi*Model.Builder` 手動組裝模型時，同一個掛鉤也可用：

```java
var chatModel = OpenAiChatModel.builder()
    .options(OpenAiChatOptions.builder().model("gpt-4o").build())
    .httpClientBuilderCustomizer(myCustomizer)
    .build();
```

## 範例程式碼 {#_example_code}

`OpenAiDecisionModelIT` 測試包含更多關於如何使用 OpenAI 決策模型的範例。