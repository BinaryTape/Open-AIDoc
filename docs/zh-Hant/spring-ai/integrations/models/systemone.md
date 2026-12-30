# System One 決策模型

Spring AI 透過 [決策模型 (Decision Models)](../../models/decision.md) API 支援 System One 協定。
決策模型會從一組已知的可能結果中選出一個結果，例如「是」或「否」、少數幾種類別之一，或是量表上的一個等級，並告訴你每個結果發生的可能性。

System One 是 [TypeSafe](https://www.typesafe.ai) 決策模型的 `POST /v1/systemone` 協定。
[Laya](https://github.com/NandhaKishorM/laya)、[llmman](https://llmmanorg.github.io/) 和 [Ollama](https://ollama.com) 也提供此協定服務，因此同一種實作即可適用於這四者。
`SystemOneDecisionModel` 建立在 `SystemOneClient` 之上，後者是包含在 `spring-ai-systemone` 模組中的協定用戶端。

## 先決條件 {#_prerequisites}

1. System One 伺服器，例如：

   - TypeSafe：在 [typesafe.ai](https://www.typesafe.ai) 建立帳號並取得 API 金鑰；
   - Ollama 0.35 或更高版本，搭配決策模型（如 `d1-omni:600m`）。
     我們建議使用 Ollama 0.40.4 或更高版本；
   - Laya，搭配 `laya-serve`；
   - llmman 0.1.497 或更高版本，搭配 `llmman serve`。

2. 如 [自動配置](#auto-configuration) 中所述的 `spring-ai-starter-model-systemone` 相依性，或是用於 [手動配置](#manual-configuration) 的 `spring-ai-systemone` 相依性。

## 自動配置 {#auto-configuration}

Spring AI 為 System One 決策模型提供 Spring Boot 自動配置。
若要啟用它，請將以下相依性新增至你的 Maven `pom.xml` 或 Gradle `build.gradle` 建置檔案中：

::: code-group

```xml [Maven]
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-systemone</artifactId>
</dependency>
```

```groovy [Gradle]
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-model-systemone'
}
```

:::

::: tip
請參閱 [相依性管理](../../get-started/project-setup.md#dependency-management) 章節，將 Spring AI BOM 新增至你的建置檔案中。
:::

自動配置會建立一個 `SystemOneClient` 以及基於其上的 `SystemOneDecisionModel`。
兩者皆為一般 Bean：注入用戶端以呼叫 `listModels()`，並可定義你自己的任一型別 Bean 來取代自動配置的 Bean。

如果你的應用程式不使用決策模型，可以使用 `spring.ai.model.decision=none` 關閉其自動配置，詳見 [決策屬性](#decision-properties) 中的說明。

### 連線屬性 {#_connection_properties}

前綴 `spring.ai.systemone` 是用來設定與 System One 伺服器連線的屬性前綴。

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

spring.ai.systemone.api-key

</td>
<td>

API 金鑰。
自動配置的用戶端為必填項，若缺少則不會建立該用戶端。
當你定義自己的 `SystemOneClient` Bean，或定義帶有其專屬用戶端的 `SystemOneDecisionModel` Bean 時則不需要。

</td>
<td>

-

</td>
</tr>
<tr>
<td>

spring.ai.systemone.base-url

</td>
<td>

API 根路徑。
將其指向 Laya、llmman 或該協定的其他伺服器。

</td>
<td>

`https://api.typesafe.ai`

</td>
</tr>
<tr>
<td>

spring.ai.systemone.timeout

</td>
<td>

每次嘗試的讀取逾時時間。
若未設定，則套用應用程式的 `spring.http.clients.read-timeout`；當用戶端自行建置傳輸層時，預設為 `10s`。

</td>
<td>

-

</td>
</tr>
<tr>
<td>

spring.ai.systemone.retry.max-retries

</td>
<td>

首次嘗試後的重試次數。
`0` 表示停用重試。

</td>
<td>

`2`

</td>
</tr>
<tr>
<td>

spring.ai.systemone.retry.initial-backoff

</td>
<td>

首次等待時間，後續每次重試皆會倍增。

</td>
<td>

`500ms`

</td>
</tr>
<tr>
<td>

spring.ai.systemone.retry.max-backoff

</td>
<td>

單次等待時間的上限。

</td>
<td>

`5s`

</td>
</tr>
<tr>
<td>

spring.ai.systemone.retry.timeout

</td>
<td>

自首次嘗試起經過此時間後，將不再發起後續嘗試。

</td>
<td>

`30s`

</td>
</tr>
</tbody>
</table>

如果應用程式中存在 `RestClient.Builder`，用戶端會透過它發送請求，因此你的 `RestClientCustomizer` Bean 以及 `spring.http.clients` 設定（例如連線逾時、重新導向和 SSL bundle）都會套用。
當你設定 `spring.ai.systemone.timeout` 時，用戶端的請求工廠會根據應用程式的 `ClientHttpRequestFactoryBuilder` 與 `spring.http.clients` 設定重新建置，並套用該讀取逾時時間。
這會覆蓋由 `RestClientCustomizer` 安裝的請求工廠，因此在這種情況下，請保持該屬性未設定，並在你自己的工廠上設定逾時時間。
重試涵蓋連線失敗、請求逾時、速率限制以及伺服器錯誤，且在遇到速率限制時會等待伺服器所要求的時長。
其他模型的 `spring.ai.retry` 屬性不適用於此用戶端。

### 決策屬性 {#decision-properties}

::: info
`spring.ai.model.decision` 屬性用於啟用和停用決策自動配置。

若要啟用它，請設定 `spring.ai.model.decision=systemone`（此為預設值）。

若要停用它，請設定 `spring.ai.model.decision=none`，或設定為除 `systemone` 以外的任何值。
:::

前綴 `spring.ai.systemone.decision` 是用來配置 System One 決策模型的屬性前綴。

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

啟用 System One 決策模型。

</td>
<td>

`systemone`

</td>
</tr>
<tr>
<td>

spring.ai.systemone.decision.model

</td>
<td>

模型名稱或別名。
若未設定，則套用 `SystemOneClient` 的預設模型：自動配置的用戶端為 `jev-latest`，或是你定義的用戶端 Bean 的 `defaultModel(…)`。
Ollama、Laya 和 llmman 沒有 `jev-latest`，因此指向其中之一時請務必設定此項。

</td>
<td>

-

</td>
</tr>
<tr>
<td>

spring.ai.systemone.decision.provider

</td>
<td>

記錄在觀測 (observations) 中的提供者名稱，例如 `laya` 或 `llmman`。

</td>
<td>

`systemone`

</td>
</tr>
</tbody>
</table>

::: info
當類別路徑 (classpath) 中也包含 Ollama 或 OpenAI starter 時，兩者預設都會自動配置各自的決策模型。
請使用 `spring.ai.model.decision` 選擇一個，或在注入點指定限定詞。
:::

::: tip
你可以使用 `DecisionPrompt` 的 [執行期選項](#decision-options) 為單次呼叫變更模型。
:::

## 手動配置 {#manual-configuration}

若不使用 starter，請自行配置 `SystemOneDecisionModel`。
將 `spring-ai-systemone` 相依性新增至你的 Maven `pom.xml` 或 Gradle `build.gradle` 建置檔案中：

::: code-group

```xml [Maven]
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-systemone</artifactId>
</dependency>
```

```groovy [Gradle]
dependencies {
    implementation 'org.springframework.ai:spring-ai-systemone'
}
```

:::

::: tip
請參閱 [相依性管理](../../get-started/project-setup.md#dependency-management) 章節，將 Spring AI BOM 新增至你的建置檔案中。
:::

`SystemOneClient` 保存連線設定：基礎 URL、API 金鑰、預設模型、其建置傳輸層的逾時時間以及重試策略。
模型接收用戶端，並可選擇性接收預設選項與用於觀測的提供者名稱。

```java
SystemOneClient client = SystemOneClient.builder()
    .apiKey(System.getenv("SYSTEMONE_API_KEY"))
    .defaultModel("jev-latest")
    .timeout(Duration.ofSeconds(10))
    .build();

SystemOneDecisionModel decisionModel = SystemOneDecisionModel.builder(client).build();

DecisionResponse response = decisionModel.call("Where is my order? I ordered it two weeks ago.",
        Map.of("topic", ChoiceQuestion.of("What is the message about?",
                "delivery", "product", "account", "other")));
```

API 金鑰為必填項。
基礎 URL 預設為 `https://api.typesafe.ai`，預設模型為 `jev-latest`。

| Builder 方法 | 說明 | 預設值 |
| --- | --- | --- |
| `options(SystemOneDecisionOptions)` | 預設選項。當未設定模型時，使用用戶端的預設模型。 | 用戶端的預設模型 |
| `provider(String)` | 用於觀測的提供者名稱，例如當用戶端指向其中之一時可設為 `ollama`、`laya` 或 `llmman`。 | `systemone` |
| `observationRegistry(ObservationRegistry)` | 觀測呼叫的註冊表 (registry)。 | `ObservationRegistry.NOOP` |
| `observationConvention(DecisionModelObservationConvention)` | 觀測所遵循的慣例。 | 預設慣例 |

## 後端 {#backends}

所有後端都使用相同的協定。
它們的差異在於用戶端指向的位置，以及回應中省略的內容。

| 後端 | 用戶端 | 模型 | 差異 |
| --- | --- | --- | --- |
| TypeSafe Jev | `baseUrl` 為 `https://api.typesafe.ai`（預設值），以及你的 API 金鑰 | `jev-latest`（預設值），或其他 `SystemOneModel` 別名 | 參考實作。它會回報一個請求 ID，該 ID 會成為回應 ID。 |
| Ollama 0.35+ | `baseUrl` 為 `http://localhost:11434`，以及任何非空的 API 金鑰（如 `ollama`） | 你已拉取的模型（如 `d1-omni:600m`）。Ollama 沒有 `jev-latest`，因此請設定 `defaultModel(…)`。 | 無請求 ID。它會拒絕沒有文字的 yes/no 問題。當欄位順序改變時，回答可能會有所不同。它會在第一次呼叫時載入模型，因此請為該次呼叫設定較長的逾時時間。 |
| Laya 0.3.7+ | 你的 `laya-serve` 的 `baseUrl`（如 `http://localhost:8002`），以及其 `LAYA_API_KEY`（若有設定） | Laya 的 checkpoint 名稱（如 `english`）。Laya 會自動路由其他名稱。 | 無請求 ID。輸出 token 始終為 `0`。它一次只處理一個請求。 |
| llmman 0.1.497+ | `baseUrl` 為 `http://127.0.0.1:17434`（`llmman serve` 的預設值），以及其 `LLMMAN_API_KEYS` 之一（若有設定），否則可為任何非空的 API 金鑰（如 `llmman`） | 本機 GGUF 模型（如 `gemma4`）。llmman 沒有 `jev-latest`，因此請設定 `defaultModel(…)`。 | 無請求 ID。輸出 token 始終為 `0`。 |

::: tip
對於 Ollama，[`OllamaDecisionModel`](./ollama/decision.md) 使用相同的協定，並增加了 Spring Boot 自動配置和拉取模型的功能。
:::

由於各後端使用的模型不同，其回答也會有所差異。
當你從一個後端切換至另一個後端時，請重新檢查你的閾值設定。

設定提供者名稱以在觀測中區分不同的後端：

```java
SystemOneClient ollama = SystemOneClient.builder()
    .baseUrl("http://localhost:11434")
    .apiKey("ollama")
    .defaultModel("d1-omni:600m")
    .timeout(Duration.ofSeconds(60))
    .retryTemplate(SystemOneRetryUtils.noRetryTemplate())
    .build();

SystemOneDecisionModel decisionModel = SystemOneDecisionModel.builder(ollama)
    .provider("ollama")
    .build();
```

## 執行期選項 {#decision-options}

`SystemOneDecisionOptions` 包含模型名稱，這是協定中每個請求所接受的唯一設定。
你可以透過在提示詞 (prompt) 上設定選項來為單次呼叫進行變更：

```java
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
    .options(SystemOneDecisionOptions.builder()
        .model("jev-preview")
        .build())
    .build());

boolean defect = response.getYesNo("defect").isYes();
String topic = response.getChoice("topic").getValue();
int satisfaction = response.getScore("satisfaction").getNearestLevel();
```

通用的 `DecisionOptions` 也同樣適用。
逾時時間、重試策略和標頭 (headers) 是 `SystemOneClient` 的設定，並且會套用至每次呼叫。

## 支援的功能 {#_supported_features}

| 功能 | 是否支援 | 備註 |
| --- | --- | --- |
| 文字輸入 | 是 |  |
| 文字與圖片 | 否 | System One 僅針對文字進行決策，因此輸入中包含圖片會導致呼叫失敗。 |
| 欄位輸入 | 是 | 使用 `LinkedHashMap` 以保持欄位的順序。 |
| 對話輸入 | 是 | 會傳送工具呼叫 (tool calls) 與工具結果，但不傳送推理 (reasoning) 內容。 |
| 機率 | 是 | 適用於所有三種問題類型。 |
| 信心度 | 是 | 適用於選擇題 (choice) 和評分題 (score) 的回答。信心度為 `0` 可能代表伺服器未回報此值。 |
| 拒絕 (Refusals) | 否 |  |
| 回應 ID | 取決於後端 | 僅 TypeSafe Jev 會回報。請參閱 [後端](#backends)。 |

## 請求對應 {#request-mapping}

每個問題都會以問題的名稱作為鍵，成為請求中 `questions` 的一個項目。

| Spring AI 問題 | System One 問題 | 備註 |
| --- | --- | --- |
| `YesNoQuestion` | `noul` | 設定時，`whenYes` 和 `whenNo` 會作為 `true` 和 `false` 的準則發送。 |
| `ChoiceQuestion` | `choice` | 每個選項都會成為一個準則，包含選項名稱及其描述或 `null`。 |
| `ScoreQuestion` | `score` | 每個等級都會成為一個準則，從最低到最高：其標籤，或在包含描述時為 `{"label", "description"}` 物件。 |

輸入會成為請求的 `state`：

- 對於 `DecisionInput.text(…)` 或僅由文字部分組成的輸入：以字串表示的文字；
- 對於 `DecisionInput.fields(…)`：一個 JSON 物件，欄位依照 Map 的順序排列。包含內容組件的欄位會轉換為其文字；
- 對於 `DecisionInput.conversation(…)`：一個 `{"messages": […]}` 物件，每則有內容可發送的訊息對應一個項目。每個項目包含訊息的 `role`、以 `content` 表示的文字、以 `tool_calls` 表示的工具呼叫，以及以 `tool_results` 表示的工具結果。如果工具呼叫的引數為 JSON，則會作為巢狀物件發送。

System One 僅對文字進行決策。
輸入中的任何位置出現 `MediaPart` 都會導致呼叫失敗。
在對話中，訊息的推理部分和未知部分不會被發送。
沒有任何可發送內容的訊息（例如僅包含推理的訊息）會被忽略。

## 回應對應 {#response-mapping}

`noul` 回答會轉換為 `YesNoAnswer`。
`choice` 回答會轉換為 `ChoiceAnswer`，包含每個選項的機率以及信心度。
`score` 回答會轉換為 `ScoreAnswer`，包含每個等級的機率以及信心度。

Spring AI 會對照提示詞檢查回答。
如果回答對應的問題未在提示詞中提出，或是回答的型態錯誤，呼叫都會失敗。
如果回答的型態是用戶端無法識別的，呼叫也會失敗。

當伺服器未傳送信心度時，用戶端會回報信心度為 `0`，因此信心度為 `0` 可能代表不存在信心度數值。

產生回答的模型與 token 使用量取自回應主體 (response body)。
當伺服器在 `x-typesafe-request-id` 標頭中傳送請求 ID 時，Spring AI 會將其記錄為回應的 ID。
你可以透過 `response.getMetadata().getId()` 以及 `gen_ai.response.id` 觀測鍵取得它。
Ollama、Laya 和 llmman 不會傳送請求 ID，因此 ID 為 `null`，且觀測中亦無此鍵。

錯誤會以 `SystemOneException` 繼承階層的例外形式呈現，例如 [底層 SystemOneClient](#low-level-api) 中列出的 `SystemOneBadRequestException` 或 `SystemOneRateLimitException`。
它們會在用戶端 `RetryTemplate` 的重試之後擲出。預設情況下，`RetryTemplate` 會對連線失敗、請求逾時、速率限制和伺服器錯誤重試兩次，並在遭遇速率限制時等待伺服器所要求的時長。
有關預設策略，以及自訂策略應使用的述詞 (predicate) 與包裝函式，請參閱 `SystemOneRetryUtils`。

## 底層 SystemOneClient {#low-level-api}

`SystemOneClient` 是決策模型所建置於其上的 `/v1/systemone` 協定用戶端。
搭配 starter 使用時，它是一個標準的 Bean，而 `SystemOneDecisionModel` 是建議的使用方式。
當你需要列出伺服器的模型，或是直接發送原生的協定請求時，可以直接使用該用戶端。

### Builder {#_builder}

| Builder 方法 | 說明 | 預設值 |
| --- | --- | --- |
| `apiKey(String)` | API 金鑰，以 Bearer Token 發送。必填，除非由 `systemOneApi` 提供傳輸層。 | - |
| `apiKey(Supplier<String>)` | 每次請求時進行查詢，因此輪換的金鑰無須重新建置用戶端即可生效。 | - |
| `baseUrl(String)` | API 根路徑。 | `https://api.typesafe.ai` |
| `defaultModel(String)` | 套用於未指定名稱之請求的模型。 | `jev-latest` |
| `timeout(Duration)` | 用戶端建置傳輸層的讀取逾時時間。若由你自行提供傳輸層則不適用。 | `10s` |
| `retryTemplate(RetryTemplate)` | 暫態失敗 (transient failures) 的重試方式。有關預設策略以及自訂策略的建構元件，請參閱 `SystemOneRetryUtils`。 | `SystemOneRetryUtils.defaultRetryTemplate()` |
| `headers(HttpHeaders)` | 每次請求時傳送的標頭。呼叫兩次會傳送兩組標頭。`Authorization`、`Content-Type` 和 `Accept` 會在你的標頭之後由用戶端設定。 | 無 |
| `restClientBuilder(RestClient.Builder)` | 用於衍生 HTTP 用戶端的 builder。它會被複製而非修改，因此你仍能掌控攔截器與可觀測性。 | 用戶端自行建置 |
| `systemOneApi(SystemOneApi)` | 已完全組裝的傳輸層，用以替代所有其他傳輸層設定。 | - |

該用戶端是不可變的 (immutable)，且可在執行緒之間安全共享。

### 發送請求 {#_sending_a_request}

`systemOne` 方法接受以文字、Map、List 或 `JsonContent` 形式呈現的狀態，並以 Map 形式傳入問題。
使用 `SystemOneRequest.builder()` 建置的請求也可以為單次呼叫指定模型：

```java
SystemOneResponse response = client.systemOne(SystemOneRequest.builder()
    .state(JsonContent.object("message", "Help! My payouts have been failing for 3 days."))
    .model("jev-preview")
    .question("is_urgent", Noul.of("Does this convey urgency?"))
    .question("department", Choice.builder()
        .instructions("Which team should handle this?")
        .option("billing", "Payments, invoicing, refunds")
        .option("technical", "Bugs, outages, integrations")
        .build())
    .build());
```

伺服器會依照發送順序讀取狀態、問題與準則，不同的順序可能會改變回答結果。
`Map.of(…)` 不保證順序，因此若內容包含多個鍵，請使用 `JsonContent.object(…)`、builder 的 `question(…)` 呼叫，或是使用 `LinkedHashMap` 進行建置。

### 讀取回答 {#_reading_the_answers}

```java
double urgency = response.noulValue("is_urgent");
String department = response.choiceValue("department");

ChoiceAnswer choice = response.choice("department");
choice.confidence();
choice.probabilityOf("billing");
choice.optionsAbove(0.1); // 高於閾值的選項，可能性最高的排在最前

response.usage().inputTokens();
response.requestId(); // 回報問題時請引用此 ID
```

請求其他型態的回答會擲出 `SystemOneAnswerTypeException`，而請求回應中未包含的名稱則會擲出 `SystemOneMissingAnswerException`。
兩者皆會指出你所請求的名稱以及回應中實際包含的內容。

### 列出模型 {#_listing_the_models}

```java
for (ModelMetadata model : client.listModels()) {
    System.out.printf("%s: %s (%s)%n", model.name(), model.description(), model.releaseDate());
}
```

託管服務的別名位於 `SystemOneModel` 中。
回應會回報別名解析後的具體模型，因此對 `jev-latest` 的請求會傳回鎖定的版本。

### 錯誤 {#_errors}

用戶端的所有失敗均為 `SystemOneException`，會在重試結束後擲出。

| 例外 | 發生時機 |
| --- | --- |
| `SystemOneApiException` | HTTP 錯誤回應。包含 `status()`、未經處理的 `body()`、`requestId()` 以及已剖析的 `errorDetail()`。 |
| `SystemOneBadRequestException`, `SystemOneAuthenticationException`, `SystemOnePermissionDeniedException`, `SystemOneNotFoundException`, `SystemOneUnprocessableEntityException` | 400、401、403、404 或 422 回應。 |
| `SystemOneRateLimitException` | 429 回應。`retryAfter()` 包含伺服器要求的等待時間，預設重試策略會遵循此設定。 |
| `SystemOneInternalServerException` | 5xx 回應。`SystemOneOverloadedException` 是託管服務的非標準 529 回應。 |
| `SystemOneApiConnectionException` | 完全沒有收到 HTTP 回應。當嘗試逾時時則為 `SystemOneApiTimeoutException`。 |
| `SystemOneApiResponseValidationException` | 缺少用戶端所需內容的成功回應，例如主體為空或沒有回答。 |
| `SystemOneAnswerTypeException`, `SystemOneMissingAnswerException` | 當你讀取其他型態的回答或讀取回應中未包含的回答時，在用戶端引發。 |

## 可觀測性 {#_observability}

Spring AI 將呼叫作為 `decision` 操作進行觀測，並將設定的提供者名稱作為 `gen_ai.system` 鍵。
請參閱 [決策模型可觀測性](../../observability/index.md#_decision_model)。

## 範例程式碼 {#_example_code}

`SystemOneDecisionModelIT` 測試會針對 `SYSTEMONE_BASE_URL`、`SYSTEMONE_API_KEY` 和 `SYSTEMONE_MODEL` 環境變數所指向的伺服器執行。
它展示了三種問題類型，以及欄位與對話輸入。