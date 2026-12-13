# OpenAI 決策模型

Spring AI 透過 [Decision Models](./decision.md) API 支援 [OpenAI Decisions API](https://developers.openai.com/api/reference/resources/decisions/methods/create)。
決策模型會從已知的一組可能結果中選出一個結果（例如「是」或「否」、少數幾個類別之一，或量表上的某個等級），並告訴你每個結果的可能性。

`OpenAiDecisionModel` 使用 Decisions API，這是一個獨立於 Chat Completions 的端點。
預設情況下，它使用 `gpt-6-luna` 模型。

## 先決條件 {#_prerequisites}

1. 建立 OpenAI 帳戶並取得 API 金鑰。
   你可以在 [OpenAI 註冊頁面](https://platform.openai.com/signup) 註冊，並在 [API Keys 頁面](https://platform.openai.com/account/api-keys) 建立 API 金鑰。
2. 將 Spring AI OpenAI starter 新增到你的專案中，如 [自動配置](#auto-configuration) 中所述。

## 自動配置 {#auto-configuration}

Spring AI 為 OpenAI 決策模型提供了 Spring Boot 自動配置。
若要啟用它，請將以下相依性新增至你的 Maven `pom.xml` 或 Gradle `build.gradle` 組建檔案中：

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
請參閱 [相依性管理](../../getting-started.md#dependency-management) 章節，將 Spring AI BOM 新增至你的組建檔案中。
:::

如果你的應用程式不使用決策模型，可以使用 `spring.ai.model.decision=none` 關閉其自動配置，如 [決策屬性](#decision-properties) 中所述。

### 連線屬性 {#_connection_properties}

前綴 `spring.ai.openai` 是用來配置與 OpenAI 連線的屬性前綴。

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

用於請求的組織（若有）。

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

empty

</td>
</tr>
<tr>
<td>

spring.ai.openai.connection-pool-metrics-enabled

</td>
<td>

是否為 OkHttp 用戶端啟用連線集區指標。

</td>
<td>

`false`

</td>
</tr>
</tbody>
</table>

### 決策屬性 {#decision-properties}

::: info
`spring.ai.model.decision` 屬性可啟用和停用決策自動配置。

若要啟用它，請設定 `spring.ai.model.decision=openai`（此為預設值）。

若要停用它，請設定 `spring.ai.model.decision=none` 或 `openai` 以外的任何值。
:::

前綴 `spring.ai.openai.decision` 是用來配置 OpenAI 決策模型的屬性前綴。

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

用於請求的組織（若有）。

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

終端使用者的穩定識別碼，會傳送給 OpenAI 以協助偵測濫用行為。

</td>
<td>

-

</td>
</tr>
</tbody>
</table>

::: info
設定 `spring.ai.openai.decision.base-url`、`spring.ai.openai.decision.api-key` 和 `spring.ai.openai.decision.organization-id` 屬性時，其優先級高於通用的 `spring.ai.openai` 屬性。
當你針對不同模型使用不同的 OpenAI 帳戶時，這會非常有用。
:::

::: tip
你可以透過 `DecisionPrompt` 的 [執行時期選項](#decision-options)，在單次呼叫中變更 `spring.ai.openai.decision.model` 和 `spring.ai.openai.decision.safety-identifier` 屬性。
:::

## 執行時期選項 {#decision-options}

`OpenAiDecisionOptions` 保存了決策呼叫的設定。
在啟動時，模型會使用 `spring.ai.openai.decision` 屬性的設定。
你可以透過在 prompt 上設定選項，針對單次呼叫變更其中的某些設定：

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

如果你只變更模型，使用具可移植性的 `DecisionOptions` 也可以。

在 prompt 上，你可以設定 `model`、`safetyIdentifier`、`timeout`、`customHeaders` 和 `deploymentName`。
其他設定（例如 `baseUrl`、`apiKey`、`organizationId`、`maxRetries` 和 `proxy`）是在建置模型時用來配置用戶端的，因此對 prompt 無效。

::: info
`deploymentName` 以及 Microsoft Foundry 和 GitHub Models 的設定是為了與其他 OpenAI 模型保持一致性而存在的。
請查看這些平台的文件，以確認它們是否提供 Decisions API。
:::

## 支援的功能 {#_supported_features}

| 功能 | 支援 | 說明 |
| --- | --- | --- |
| 文字輸入 | 是 |  |
| 文字附加圖片 | 是 | 僅支援圖片，且僅限內嵌資料形式，不支援代管的 URL。請參閱 [請求對應](#request-mapping)。 |
| 欄位輸入 | 是 |  |
| 對話輸入 | 是 | 工具呼叫與工具結果會作為文字傳送，不包含推理（reasoning）內容。 |
| 機率 | 是 | 適用於所有三種問題類型。 |
| 信賴度 | 是 | 適用於選擇題和評分題答案。 |
| 拒絕回答 | 是 | OpenAI 可以拒絕回答某個問題，但仍回答其他問題。 |
| 回應 ID | 是 | `x-request-id` 標頭中的請求 ID。 |

## 請求對應 {#request-mapping}

每個問題都會以該問題的名稱作為鍵，成為請求中 `questions` 的一個項目。

| Spring AI 問題 | OpenAI 問題類型 | 說明 |
| --- | --- | --- |
| `YesNoQuestion` | `predicate` | 該 API 沒有用於評判標準的欄位。設定後，`whenYes` 和 `whenNo` 會被新增至指示中，格式為 `Answer "yes" if: …` 和 `Answer "no" if: …` 行。 |
| `ChoiceQuestion` | `choice` | 每個選項都會成為一個 choice，並包含其值與說明。當選項無法涵蓋所有輸入時，OpenAI 建議提供一個備援選項（例如 `other`）。 |
| `ScoreQuestion` | `score` | 每個等級都會成為一個 level，並包含其標籤與說明。 |

僅由文字構成的輸入會以字串形式傳送。
任何其他輸入均作為單一 user 訊息傳送，依序由以下部分組成：

- 對於 `DecisionInput.content(…)`：其內容部分；
- 對於 `DecisionInput.fields(…)`：每個欄位對應一個文字部分，格式為 `name: value`，Map 和 List 會以 JSON 呈現。包含內容部分的欄位會變成 `name:` 文字部分，後續緊接這些部分；
- 對於 `DecisionInput.conversation(…)`：每則訊息的角色之後的各個訊息部分。工具呼叫與工具結果會變成額外的文字行，圖片則會在其出現的位置轉換為圖片部分。

推理（Reasoning）部分不會被傳送。
支援的內容部分為 `TextPart` 和 `MediaPart`，且唯一支援的媒體為圖片。

Decisions API 僅接受內嵌 base64 資料 URL 格式的圖片，不接受代管的 URL。
請以位元組（bytes）或 `Resource` 形式提供圖片，例如 `MediaPart.of(new Media(MimeTypeUtils.IMAGE_PNG, new ClassPathResource("photo.png")))`。
包含代管 URL 的 `Media` 將會被拒絕。

## 回應對應 {#response-mapping}

`predicate` 回答會轉換為 `YesNoAnswer`，`choice` 回答會轉換為 `ChoiceAnswer`，而 `score` 回答會轉換為 `ScoreAnswer`。
被拒絕回答的問題會取得 `RefusalAnswer`。

作答的模型以及 token 使用量來自回應主體。
使用量包含快取與快取寫入的輸入 token。

Decisions API 在回應主體中不會傳回 id。
相反地，Spring AI 會將 `x-request-id` 標頭中的請求 ID 記錄為回應的 ID。
你可以從 `response.getMetadata().getId()` 以及 `gen_ai.response.id` 觀察鍵取得該 ID。
當你針對特定決策與 OpenAI 聯絡時，請使用此 ID。

## 可觀察性 {#_observability}

Spring AI 將這些呼叫作為 `decision` 操作進行觀察，並以 `openai` 作為 `gen_ai.system` 鍵。
請參閱 [決策模型可觀察性](../../observability/index.md#_decision_model)。

## Controller 範例 {#_sample_controller}

Starter 會建立一個可注入至類別中的 `DecisionModel` Bean。
以下是一個簡單的 `@RestController`，它使用該模型來分類客戶訊息：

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

如果你沒有使用 Spring Boot，可以自行配置 `OpenAiDecisionModel`。
請將 `spring-ai-openai` 相依性新增至你的 Maven `pom.xml` 或 Gradle `build.gradle` 組建檔案中：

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
請參閱 [相依性管理](../../getting-started.md#dependency-management) 章節，將 Spring AI BOM 新增至你的組建檔案中。
:::

接著建立一個 `OpenAiDecisionModel`，並使用它來分類客戶訊息：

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

Spring AI 底層使用官方的 `openai-java` SDK，並透過 `SpringAiOpenAiHttpClient.Builder` 所建構的自訂 OkHttp 用戶端來配置其 HTTP 傳輸。
你可以透過暴露一個或多個 `OpenAiHttpClientBuilderCustomizer` Bean，在底層的 `OkHttpClient` 建立之前攔截該 Builder。
每個 Customizer 都會接收到所有 OpenAI 模型（chat、embedding、image、audio、moderation）所使用的同一個 Builder，因此自訂設定會統一套用。

```java
@FunctionalInterface
public interface OpenAiHttpClientBuilderCustomizer {
    void customize(SpringAiOpenAiHttpClient.Builder builder);
}
```

常見的使用案例包括：

- 註冊 OkHttp `Interceptor` 執行個體（身分驗證、傳播標頭、自訂記錄）；
- 替換排程器 `ExecutorService`（例如，將非同步 I/O 路由至虛擬執行緒）；
- 配置 Builder 所公開的 Proxy、SSL、主機名稱驗證或連線集區大小。

當存在多個 Customizer 時，它們會依照 `@Order` / `Ordered` 順序套用在 Spring AI 自帶的預設值之後，因此使用者程式碼具有最高優先級。

透過 `OpenAi*Model.Builder` 手動組裝模型時，也可以使用相同的掛鉤：

```java
var chatModel = OpenAiChatModel.builder()
    .options(OpenAiChatOptions.builder().model("gpt-4o").build())
    .httpClientBuilderCustomizer(myCustomizer)
    .build();
```

## 範例程式碼 {#_example_code}

`OpenAiDecisionModelIT` 測試中包含了更多關於如何使用 OpenAI 決策模型的範例。