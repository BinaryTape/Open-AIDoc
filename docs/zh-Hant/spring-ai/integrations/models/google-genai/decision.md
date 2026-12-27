# Google GenAI 決策模型 (Decision Models)

Spring AI 透過 [Decision Models](../../../models/decision.md) API 支援 [Gemini Decisions API](https://aistudio.google.com/docs/decisions-api)。
決策模型會從一組已知的可能結果中選取一個結果（例如：是或否、少數幾個類別中的一個，或量表上的等級），並告訴你每個結果的可能性。

`GoogleGenAiDecisionModel` 透過 [Google GenAI Java SDK](https://github.com/googleapis/java-genai) 使用 Decisions API，這是一個獨立於內容產生的端點。
在預設情況下，它使用 `gemini-decision-1` 模型。
該模型會針對文字、圖片、音訊、影片和 PDF 文件做出決策，且不產生任何文字，因此僅對輸入 token 計費。

::: info
Decisions API 僅由 Gemini Developer API 提供。
它無法透過 Vertex AI 使用，因此該決策模型接受 API 金鑰，且沒有 Vertex AI 設定。
:::

## 必要條件 {#_prerequisites}

1. 在 [Google AI Studio API Keys 頁面](https://aistudio.google.com/app/apikey)建立 API 金鑰。
2. 將 Spring AI Google GenAI decision starter 新增至你的專案中，如[自動配置](#auto-configuration)中所述。

## 自動配置 {#auto-configuration}

Spring AI 為 Google GenAI 決策模型提供了 Spring Boot 自動配置。
若要啟用它，請將以下相依性新增至你的 Maven `pom.xml` 或 Gradle `build.gradle` 建置檔案中：

::: code-group

```xml [Maven]
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-google-genai-decision</artifactId>
</dependency>
```

```groovy [Gradle]
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-model-google-genai-decision'
}
```

:::

::: tip
請參閱[相依性管理](../../../get-started/project-setup.md#dependency-management)章節，將 Spring AI BOM 新增至你的建置檔案中。
:::

### 決策屬性 {#decision-properties}

::: info
`spring.ai.model.decision` 屬性可用於啟用和停用決策自動配置。

若要啟用它，請設定 `spring.ai.model.decision=google-genai`（此為預設值）。

若要停用它，請設定 `spring.ai.model.decision=none`，或除 `google-genai` 以外的任何值。
:::

前綴 `spring.ai.google.genai.decision` 是用於設定 Google GenAI 決策模型及其連線的屬性前綴。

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

啟用 Google GenAI 決策模型。

</td>
<td>

`google-genai`

</td>
</tr>
<tr>
<td>

spring.ai.google.genai.decision.api-key

</td>
<td>

Gemini Developer API 的 API 金鑰。此為必要項。

</td>
<td>

-

</td>
</tr>
<tr>
<td>

spring.ai.google.genai.decision.timeout

</td>
<td>

每次請求嘗試的逾時時間。

</td>
<td>

`120s`

</td>
</tr>
<tr>
<td>

spring.ai.google.genai.decision.model

</td>
<td>

要使用的決策模型名稱。

</td>
<td>

`gemini-decision-1`

</td>
</tr>
</tbody>
</table>

::: info
決策模型擁有自己的連線。
它不會使用聊天模型的 `spring.ai.google.genai.api-key` 屬性。
:::

::: tip
你可以透過 `DecisionPrompt` 的[執行階段選項](#decision-options)來變更單次呼叫的 `spring.ai.google.genai.decision.model` 屬性。
:::

## 執行階段選項 {#decision-options}

`GoogleGenAiDecisionOptions` 保存決策呼叫的設定，即模型名稱。
在啟動時，模型會使用 `spring.ai.google.genai.decision.model` 屬性。
你可以透過在提示詞上設定選項來變更單次呼叫的設定：

```java
DecisionResponse response = googleGenAiDecisionModel.call(DecisionPrompt.builder()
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
    .options(GoogleGenAiDecisionOptions.builder()
        .model("gemini-decision-1")
        .build())
    .build());

boolean defect = response.getYesNo("defect").isYes();
String topic = response.getChoice("topic").getValue();
int satisfaction = response.getScore("satisfaction").getNearestLevel();
```

通用的 `DecisionOptions` 也同樣適用。

## 支援的特性 {#_supported_features}

| 特性 | 支援 | 備註 |
| --- | --- | --- |
| 文字輸入 | 是 |  |
| 帶有媒體的文字 | 是 | 圖片、音訊、影片和 PDF 文件，可作為內嵌資料或 URL。請參閱[請求對應](#request-mapping)。 |
| 欄位輸入 | 是 | 以文字形式發送。 |
| 對話輸入 | 是 | 以文字形式發送。工具呼叫和工具結果會以文字形式發送，推論過程則不會。 |
| 機率 | 是 | 適用於所有三種問題。 |
| 信心度 | 是 | 適用於選擇題和評分題的回答。 |
| 拒絕處理 | 是 | 針對整個請求，而非單一問題。請參閱[被封鎖的請求](#blocked-requests)。 |
| 回應 ID | 否 | API 未返回此項。 |

## 請求對應 {#request-mapping}

每個問題都會成為請求中 `questions` 的一個項目。

| Spring AI 問題 | Gemini 問題類型 | 備註 |
| --- | --- | --- |
| `YesNoQuestion` | `noul` | `whenYes` 和 `whenNo` 會作為 `true_description` 和 `false_description` 準則發送。 |
| `ChoiceQuestion` | `choice` | 每個選項連同其說明一起發送。API 接受 2 到 255 個選項。 |
| `ScoreQuestion` | `score` | 每個等級都會以單一文字 `label: description` 發送，因為 API 沒有為等級提供獨立的說明欄位。API 接受 2 到 255 個等級。 |

API 透過最多 64 個字母、數字、底線和連字號組成的索引鍵來識別問題。
符合規範的問題名稱（例如 `is_spam`）將直接用作索引鍵。
任何其他名稱（例如 `is it spam?`）都會在產生的索引鍵下發送，而回傳的答案則會對應至你提供的名稱。
模型絕不會看到這些索引鍵，因此名稱不會改變答案。

僅由文字組成的輸入會以字串形式發送。
任何其他輸入都會依序作為內容區塊清單發送：

- 對於 `DecisionInput.content(…)`：其內容部分；
- 對於 `DecisionInput.fields(…)`：每個欄位佔一行，格式為 `name: value`，其中的 Map 和 List 則轉為 JSON。
  包含內容部分的欄位會變成 `name:` 行，後隨這些部分；
- 對於 `DecisionInput.conversation(…)`：每則訊息的內容都顯示在以訊息角色開頭的行上，因為 API 不接受對話歷史紀錄。
  工具呼叫和工具結果會成為額外的行，媒體則會轉換為其出現位置的區塊。

推論部分不會被發送。
支援的內容部分為 `TextPart` 和 `MediaPart`。

`Media` 會根據其 MIME 類型轉換為 `image`、`audio`、`video` 或 `document` 區塊。
唯一支援的文件類型是 `application/pdf`。
包含位元組資料的 `Media` 會以 base64 資料內嵌發送。
包含 URL 的 `Media` 會作為參考發送，API 接受 Gemini Files API 的 URI 以及公開或簽名的 HTTPS URL。

```java
Media invoice = new Media(Media.Format.DOC_PDF, new ClassPathResource("invoice.pdf"));

DecisionResponse response = decisionModel.call(
        DecisionInput.content(TextPart.of("An invoice from a supplier: "), MediaPart.of(invoice)),
        Map.of("overdue", YesNoQuestion.of("Is the invoice past its due date?")));
```

## 回應對應 {#response-mapping}

`noul` 回答轉換為 `YesNoAnswer`，`choice` 回答轉換為 `ChoiceAnswer`，而 `score` 回答轉換為 `ScoreAnswer`。

API 回報的選項機率會依照選項名稱排序。
Spring AI 則會依照你宣告選項的順序傳回它們。

Token 使用量來自回應主體。
API 不會產生任何文字，因此輸出 token 始終為零。
API 不會傳回回應 ID 和模型名稱，因此元資料中沒有 ID，且其模型即為當初請求的模型。

### 被封鎖的請求 {#blocked-requests}

API 的安全篩選器會封鎖整個請求。
被封鎖的請求不會導致呼叫失敗。
相反地，提示詞中的每個問題都會獲得一個 `RefusalAnswer`，且 `getReason()` 會傳回 API 給出的原因，例如 `safety: Request blocked due to safety violations`。

```java
if (response.isRefused("defect")) {
    String reason = response.getAnswer("defect", RefusalAnswer.class).getReason();
}
```

API 的任何其他錯誤都會被擲出。
逾時、速率限制或伺服器錯誤會作為 `TransientAiException` 擲出。
任何其他錯誤（例如無效請求）都會作為 `NonTransientAiException` 擲出，並帶有 API 的訊息。
由於連線失敗或超過逾時時間而未收到答案的請求，也會作為 `TransientAiException` 擲出。

## 逾時與重試 {#_timeouts_and_retries}

預設情況下，請求的每次嘗試逾時時間為 120 秒。
你可以透過 `spring.ai.google.genai.decision.timeout` 屬性或連線詳細資訊中的 `timeout` 進行變更。
在該時間內未獲得答案的嘗試將會失敗，且不會再次重試。

`GoogleGenAiDecisionModel` 本身不會進行重試。
Google GenAI SDK 的用戶端會針對 API 回應為逾時、速率限制或伺服器錯誤的請求進行重試，預設最多嘗試五次。
若要變更此行為，請自行建置用戶端（如[手動配置](#manual-configuration)中所述），並設定其 `HttpOptions` 的 `retryOptions`。

## 可觀測性 {#_observability}

Spring AI 將這些呼叫作為 `decision` 操作進行觀測，並以 `google_genai` 作為 `gen_ai.system` 索引鍵。
請參閱[決策模型可觀測性](../../../observability/index.md#_decision_model)。

## 控制器範例 {#_sample_controller}

Starter 會建立一個 `DecisionModel` Bean，你可以將其注入到你的類別中。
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

## 手動配置 {#manual-configuration}

如果你不使用 Spring Boot，可以自行配置 `GoogleGenAiDecisionModel`。
將 `spring-ai-google-genai-decision` 相依性新增至你的 Maven `pom.xml` 或 Gradle `build.gradle` 建置檔案中：

::: code-group

```xml [Maven]
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-google-genai-decision</artifactId>
</dependency>
```

```groovy [Gradle]
dependencies {
    implementation 'org.springframework.ai:spring-ai-google-genai-decision'
}
```

:::

::: tip
請參閱[相依性管理](../../../get-started/project-setup.md#dependency-management)章節，將 Spring AI BOM 新增至你的建置檔案中。
:::

然後建立一個 `GoogleGenAiDecisionModel`，並用它來對客戶訊息進行分類：

```java
GoogleGenAiDecisionModel decisionModel = GoogleGenAiDecisionModel.builder()
    .connectionDetails(GoogleGenAiDecisionConnectionDetails.builder()
        .apiKey(System.getenv("GOOGLE_API_KEY"))
        .build())
    .build();

DecisionResponse response = decisionModel.call("Where is my order? I ordered it two weeks ago.",
        Map.of("topic", ChoiceQuestion.of("What is the message about?",
                "delivery", "product", "account", "other")));
```

若要進一步控制連線（例如重試或 Proxy），請為連線詳細資訊提供你自己建置的 Google GenAI SDK 用戶端。
SDK 不會在此類用戶端上設定逾時時間，因此請自行設定一個：

```java
Client client = Client.builder()
    .apiKey(System.getenv("GOOGLE_API_KEY"))
    .httpOptions(HttpOptions.builder()
        .timeout(30_000)
        .retryOptions(HttpRetryOptions.builder().attempts(2).build())
        .build())
    .build();

GoogleGenAiDecisionModel decisionModel = GoogleGenAiDecisionModel.builder()
    .connectionDetails(GoogleGenAiDecisionConnectionDetails.builder().client(client).build())
    .build();
```

無論用戶端在其其他呼叫中使用哪個版本，決策模型都會請求 API 的 `v1beta` 版本。
你可以透過連線詳細資訊中的 `apiVersion` 來變更它。

在 Spring Boot 中，你自己定義的 `GoogleGenAiDecisionConnectionDetails` Bean 將會取代自動配置的連線。

## 範例程式碼 {#_example_code}

`GoogleGenAiDecisionModelIT` 測試包含更多關於如何使用 Google GenAI 決策模型的範例。