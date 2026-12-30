---
title: "決策模型"
---

# 決策模型 {#_title}

應用程式中的許多決策都只有一組數量較小且已知的可能結果：是或否、少數幾個類別之一，或是評級量表上的某個等級。
你可以詢問對話模型（chat model），但它會以自由文本（free text）回答，而你必須自行將該文本轉換為可靠的是或否。
決策模型（decision model）正是為這類決策量身打造。
你描述可能的結果，模型會選出其中一個，並告訴你每個結果發生的可能性。

這使得決策模型非常適合用於分類，例如依主題對客戶訊息進行分類，並將每則訊息傳送給合適的團隊。
它們也非常適合用作護欄（guardrails），例如在提示詞注入（prompt injection）到達對話模型之前將其攔截，或是找出檢索到的文件所不支援的對話回答。
它們還能協助處理日常業務邏輯，例如判斷客戶是否回報產品故障，或評估客戶的滿意度。

決策模型通常比被問及相同問題的對話模型更快且更便宜。
它會回報每個結果的可能性，因此你的應用程式可以決定模型在根據答案採取行動之前需要具備多少確定性。

決策模型仍然是機器學習模型，而非規則引擎：它的答案不是確定性的，且可能會出錯。
對於每個決策，請思考當答案錯誤時會發生什麼事。
當錯誤代價高昂時，請讓人工審查答案或使用安全預設值。

## 快速入門 {#_quick_start}

選擇其中一個[可用實作](#available-implementations)並新增其 Spring Boot starter。
試用決策模型最快的方法是 Ollama。
它在你的電腦本機上執行，不需要 API 金鑰。
安裝 Ollama 0.40.4 或更高版本，啟動它，並將 Spring AI Ollama starter 新增到你的專案中：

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
請參閱[相依性管理](../get-started/project-setup.md#dependency-management)章節，將 Spring AI BOM 新增至你的組建檔案中。
:::

接著拉取 `d1-omni:600m`，這是 Ollama 整合的預設決策模型：

```shellscript
ollama pull d1-omni:600m
```

Spring AI 也可以在啟動時為你自動拉取模型，只需設定 `spring.ai.ollama.init.pull-model-strategy=when_missing`。
詳細資訊請參閱[自動拉取模型](../integrations/models/ollama/decision.md#auto-pulling-models)。

該 starter 會建立一個 `DecisionModel` bean。
將其注入並向其提問：

```java
@Service
class SupportTriage {

    private final DecisionModel decisionModel;

    SupportTriage(DecisionModel decisionModel) {
        this.decisionModel = decisionModel;
    }

    void triage() {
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

}
```

此 prompt 針對客戶訊息提出了三個具名問題，每種類型各一個。
回應中每個問題都會有一個對應的答案。
本頁的其餘部分將說明各個部分，而各個提供者（provider）頁面也會使用相同的範例。

下圖展示了範例的整體流程：包含輸入與三個問題的 prompt、包含模型回報之每個可能結果機率的答案，以及程式碼從每個答案中讀取的內容。
機率數值以及程式碼對結果的操作僅為範例。

![客服分流範例：一個輸入、三個問題、一次決策模型呼叫、三個附帶機率的答案，以及程式碼從中讀取的內容](/spring-ai/decision/decision-triage-example.svg)

## 提出問題 {#_asking_questions}

`DecisionPrompt` 包含輸入內容、針對該內容提出的問題，以及（可選的）呼叫設定。

![Prompt 結構](/spring-ai/decision/decision-request-classes.svg)

當你只有一段文字和一兩個問題時，使用 `call(String, Map)` 更簡短，因為你不需要建構完整的 prompt：

```java
DecisionResponse response = decisionModel.call("Where is my order? I ordered it two weeks ago.",
        Map.of("topic", ChoiceQuestion.of("What is the message about?",
                "delivery", "product", "account", "other")));
```

### 問題類型 {#_questions}

問題共有三種類型，且每個提供者都支援這三種。

| 問題 | 詢問內容 | 答案 |
| --- | --- | --- |
| `YesNoQuestion` | 某件事是否屬實。可選的 `whenYes` 和 `whenNo` 條件說明了何種情況算作是（yes），何種情況算作否（no）。 | `YesNoAnswer`，包含為是的機率。 |
| `ChoiceQuestion` | 提供選項中哪一個符合輸入內容。每個選項都有名稱，以及（可選的）描述。 | `ChoiceAnswer`，包含選定的選項，以及當提供者有回報時各個選項的機率。 |
| `ScoreQuestion` | 有序量表中的哪一個等級符合輸入內容，例如 `unhappy`、`neutral`、`happy`。每個等級都有標籤，以及（可選的）描述。 | `ScoreAnswer`，包含預期等級，以及當提供者有回報時各等級的機率。 |

`DecisionQuestion` 和 `DecisionAnswer` 為密封介面（sealed interfaces）。
針對問題或答案進行 `switch` 可以涵蓋所有類型，且編譯器會檢查是否有遺漏。

以下技巧可協助你取得更可靠的答案：

- 根據程式碼下一步要執行的操作來挑選問題類型。
  當程式碼有兩條分支路徑時使用 `YesNoQuestion`，有多條路徑時使用 `ChoiceQuestion`，需要等級（例如優先順序）時使用 `ScoreQuestion`。
- 當單一名稱可能有多種解讀方式時，請新增描述。
  在範例中，單獨使用 `product` 選項可能代表關於產品的任何問題，因此其描述說明了它是指客戶收到的商品有問題。
  `whenYes` 與 `whenNo` 條件對 yes/no 問題也扮演相同的角色。
- 提出多個具體狹窄的問題，而非一個寬泛的問題。
  提供者會在同一次呼叫中針對相同的輸入回答所有問題，因此增加第三個問題的成本遠低於發起第三次呼叫，且每個答案都會保留各自的門檻值。
- 僅傳送決策所需的內容。
  簡短的訊息或少數幾個相關欄位，比完整的客戶記錄或漫長的對話能提供更明確的答案。
- 在正式依賴問題之前，請先使用真實輸入進行測試，包括難以決策的邊界輸入。
  如果機率持續接近 `0.5`，或是分散在多個選項之間，請修改措辭並重試。

答案返回的順序與問題相同。
`Map.of(…)` 是無序的，因此當順序對你很重要時，請逐一將問題新增至 builder 中，或使用 `LinkedHashMap`。

### 輸入內容 {#_inputs}

輸入內容即為問題所圍繞的主題。
`DecisionInput` 提供三種輸入方式，而 `DecisionPrompt` builder 為每種輸入都提供了對應的方法。

| 輸入 | 適用情境 |
| --- | --- |
| `text(String)` | 純文字，例如客戶訊息。對於包含圖片的文字，請使用 `content(MessagePart...)`。它接受與對話訊息相同的內容部分，例如接在 `TextPart` 後面的 `MediaPart`。 |
| `fields(Map)` | 由具名欄位組成的輸入，例如客戶訊息搭配有關客戶訂單的數值。模型會取得每個值及其名稱，因此它知道每個值的含義。值可以是字串、數值、布林值、null、Map 和 List。頂層欄位也可以包含內容部分，例如圖片。請使用 `LinkedHashMap` 來保持欄位順序。 |
| `conversation(List<Message>)` | 對話內容，由 `ChatModel` 所接受的相同 `Message` 型別組成。可用於檢查對話互動，例如最後一個助手的回答是否正確。 |

對於任何類型的輸入，`call(DecisionInput, Map)` 的運作方式都與 `call(String, Map)` 相同：

```java
Map<String, Object> customer = new LinkedHashMap<>();
customer.put("message", "This is the third time my order arrives late.");
customer.put("orders", 12);
customer.put("late_deliveries", 3);

DecisionResponse repeated = decisionModel.call(DecisionInput.fields(customer),
        Map.of("repeated", YesNoQuestion.of("Does the customer say that the problem happened before?")));

// 預期結果：no，因為助手談論的是送達日期，而不是退貨問題
DecisionResponse answered = decisionModel.call(
        DecisionInput.conversation(List.of(
            new UserMessage("Can I return the headphones?"),
            new AssistantMessage("Your order will arrive on Friday."))),
        Map.of("answered", YesNoQuestion.of("Does the last assistant message answer the user's question?")));
```

並非每個提供者都支援每種類型的輸入或內容部分（例如圖片）。
詳細資訊請參閱提供者頁面。

### 選項 {#_options}

`DecisionOptions` 包含呼叫的設定，例如要使用的模型。
在 prompt 上進行設定，可在單次呼叫中變更模型的預設設定。
例如，使用 Ollama 時，你可以在單次呼叫中使用較大的模型：

```java
DecisionPrompt prompt = DecisionPrompt.builder()
    .text("Where is my order? I ordered it two weeks ago.")
    .question("topic", ChoiceQuestion.of("What is the message about?",
            "delivery", "product", "account", "other"))
    .options(DecisionOptions.builder().model("d1-omni:2b").build())
    .build();
```

選項是不可變的（immutable）。
`mutate()` 會返回一個以當前數值為起點的 builder，而 `combineWith(…)` 會在 builder 上設定另一個 builder 所設定的值。
模型就是透過這種方式將其預設設定與 prompt 的設定結合：prompt 的設定僅會修改其明確設定的項目，而模型的預設設定則套用於其餘部分。
每個提供者都有自己的 options 類別並提供更多設定，詳細資訊請參閱其各自的頁面。

## 讀取答案 {#_reading_answers}

`DecisionResponse` 包含每個問題的答案，以及該次呼叫的元資料。

![回應結構](/spring-ai/decision/decision-response-classes.svg)

透過問題名稱並使用對應其類型的特定方法來取得答案：`getYesNo(name)`、`getChoice(name)` 或 `getScore(name)`。
`getAnswer(name, Class)` 則適用於任何類型的答案。
`hasAnswer(name)` 用於判斷回應是否包含該問題的答案（包含拒絕回答的情況）。

### Yes/No 答案 {#_yesno_answers}

`YesNoAnswer` 透過 `getProbability()` 提供為是的機率。
當該機率至少為 `0.5` 時，`isYes()` 會回答 yes。
透過 `isYes(double)`，你可以自訂門檻值：

```java
// 僅在模型非常確定時才自動建立維修工單
boolean defect = response.getYesNo("defect").isYes(0.9);
```

### 選擇題答案 {#_choice_answers}

`ChoiceAnswer` 透過 `getValue()` 提供選定的選項。
當提供者有回報時，它還會包含每個選項的機率：

- `getProbability()`：選定選項的機率；
- `getProbability(option)`：任意選項的機率；
- `getRankedOptions()`：所有選項按可能性從高到低排列。

如果選定選項的機率僅略高於第二個選項，則表示訊息不夠明確。
在這種情況下，由人工處理可能會更好。

即使沒有任何選項符合，`ChoiceAnswer` 也一定會指出一個選項。
當「以上皆非」是一個實際可能的結果時，請在該選擇題旁邊將其作為 `YesNoQuestion` 一併提問。

### 評分答案 {#_score_answers}

`ScoreAnswer` 提供三種讀取結果的方式：

- `getNearestLevel()`：最有可能等級的位置，從 `0` 開始。
  建議使用此方法來執行後續操作。
  如果兩個等級的可能性相同，它將返回較接近預期等級的那一個。
- `getValue()`：預期等級，即由機率加權的平均等級。
  它是介於 `0` 與等級總數減一之間的十進位數值。
  例如，`1.5` 表示模型的判斷介於第二個與第三個等級之間。
- `getRoundedLevel()`：預期等級四捨五入至最近的等級。

當提供者有回報時，`getProbabilities()` 也會包含每個等級的機率。
若未提供，或所有機率均不高於零，則 `getNearestLevel()` 會返回與 `getRoundedLevel()` 相同的等級。

預期等級可能是模型認為不太可能的等級：

```java
// 在 unhappy、neutral、happy 等級上的機率分別為 0.5、0、0.5
ScoreAnswer satisfaction = response.getScore("satisfaction");
satisfaction.getNearestLevel();  // 0, unhappy: 與 happy 可能性相同且同樣接近 1.0，因此由第一個勝出
satisfaction.getValue();         // 1.0, 機率加權的平均等級
satisfaction.getRoundedLevel();  // 1, neutral, 但其本身的機率為 0
```

### 機率與信賴度 {#_probabilities_and_confidence}

機率是模型賦予每個可能結果的值。
它們不能保證答案一定是正確的。
你也不能跨模型比較機率，或在措辭不同的問題之間進行比較。
請透過在應用程式的真實範例上測試模型來選擇門檻值，並在更換模型時重新進行測試。

`ChoiceAnswer` 和 `ScoreAnswer` 還具有 `getConfidence()`。
這是提供者自身對整個答案確定程度的估計值，介於 `0` 與 `1` 之間。
當提供者未回報此值時，該值為 `null`。

### 拒絕回答 {#_refusals}

提供者可以拒絕回答某個問題，同時仍然回答其他問題。
該問題會收到 `RefusalAnswer`，且 `response.isRefused(name)` 會針對該問題返回 `true`。
各種類型的特定方法（例如 `getYesNo(name)`）針對被拒絕的問題會拋出 `IllegalStateException`。
拒絕回答並不會導致整個呼叫失敗。

### 元資料 {#_metadata}

`response.getMetadata()` 包含該次呼叫的權杖使用量（token usage）。
當提供者有回報時，它還會包含回應 ID 以及回答該問題的模型。

## 可用實作 {#available-implementations}

- [Google GenAI 決策模型](../integrations/models/google-genai/decision.md)
- [Ollama 決策模型](../integrations/models/ollama/decision.md)
- [OpenAI 決策模型](../integrations/models/openai/decision.md)
- [Quixotic AI 決策模型](../integrations/models/jinfer/decision.md)，用於本機 JVM 內推論
- [System One 決策模型](../integrations/models/systemone.md)，適用於 TypeSafe、Laya、llmman 與 Ollama

## 可觀察性 {#_observability}

Spring AI 觀察決策模型呼叫的方式與觀察其他模型呼叫的方式相同。
它使用 `gen_ai.client.operation` 觀察項目，並使用 `decision` 操作名稱。
請參閱[決策模型可觀察性](../observability/index.md#_decision_model)。

## 在 Spring AI 中的使用 {#_usage_in_spring_ai}

其他 Spring AI 功能也會使用決策模型。

- 在 [RAG 管線](../rag/index.md)中，[`DecisionDocumentReranker`](../rag/modules.md#_decisiondocumentreranker) 透過詢問每份文件是否能回答查詢，來對檢索到的文件進行重新排序。
  [`DecisionDocumentFilter`](../rag/modules.md#_decisiondocumentfilter) 則會在文件傳入 prompt 之前，檢查是否存在提示詞注入、矛盾之處以及相關性。
- 在[工具搜尋](../tools/tool-search.md)中，[`DecisionToolIndex`](../tools/tool-search.md#decision-tool-index) 會挑選能夠處理請求的工具，或回報沒有任何工具可處理。

## 基於決策模型的建構 {#decision-extensions}

::: tip 社群：Spring AI Decision Extensions
[Spring AI Decision Extensions](https://spring-ai-community.github.io/spring-ai-decision-extensions/latest-snapshot/) 是一個由社群維護的程式庫，建構在 `DecisionModel` API 之上。
它僅相依於該 API，因此可與任何現有的可用實作搭配使用。
:::

| 建構組件 | 功能說明 |
| --- | --- |
| [`DecisionJudge`](https://spring-ai-community.github.io/spring-ai-decision-extensions/latest-snapshot/judge/DecisionJudge/) | 由狹窄具體標準組成的模型評審（model-as-a-judge），每項標準都有專屬門檻值，全部在一次呼叫中完成回答。[`DecisionEvaluator`](https://spring-ai-community.github.io/spring-ai-decision-extensions/latest-snapshot/judge/DecisionEvaluator/) 將其包裝在 [`Evaluator`](../evaluation/evaluators.md) 介面之後。 |
| [`DecisionSelfRefineAdvisor`](https://spring-ai-community.github.io/spring-ai-decision-extensions/latest-snapshot/self-refine/DecisionSelfRefineAdvisor/) | 一個 Advisor，可評審每個對話回應，並在回應未達標準時以缺陷作為回饋再次呼叫模型。 |
| [`DecisionGuardrailAdvisor`](https://spring-ai-community.github.io/spring-ai-decision-extensions/latest-snapshot/guardrails/DecisionGuardrailAdvisor/) | 根據一組危害標準篩查使用者訊息和回覆的 Advisor，每段文字進行一次決策呼叫。 |
| [`DecisionConfidenceGate`](https://spring-ai-community.github.io/spring-ai-decision-extensions/latest-snapshot/patterns/DecisionConfidenceGate/)、[`DecisionConsistency`](https://spring-ai-community.github.io/spring-ai-decision-extensions/latest-snapshot/patterns/DecisionConsistency/)、[`DecisionCompositeScore`](https://spring-ai-community.github.io/spring-ai-decision-extensions/latest-snapshot/patterns/DecisionCompositeScore/) | 根據答案採取行動的模式：是否採取行動、確認或呈報；答案在多次呼叫之間的差異程度；以及將多個評分加權綜合為單一分數。 |
| [`DecisionChatModel`](https://spring-ai-community.github.io/spring-ai-decision-extensions/latest-snapshot/chat/DecisionChatModel/) | 封裝在 `ChatModel` 介面之後的決策模型，讓 `ChatClient.entity(…)` 能傳回型別化分類結果。專案將其標記為實驗功能。 |
| [`StubDecisionModel`](https://spring-ai-community.github.io/spring-ai-decision-extensions/latest-snapshot/testing/StubDecisionModel/) | 指令碼化的虛設常式決策模型，用於在沒有提供者的情況下測試評審器和護欄。 |

以下 `ChatClient` 會篩查使用者訊息、根據兩項標準評審每個回答，當回答未達標準時再次呼叫模型，並篩查最終回覆：

```java
DecisionJudge judge = DecisionJudge.builder(decisionModel)
    .score("helpfulness", ScoreQuestion.builder()
            .text("How well does `assistant_answer` address `user_question`?")
            .level("Terrible: irrelevant or off-topic")
            .level("Mostly unhelpful: misses the main point")
            .level("Mostly helpful: minor gaps")
            .level("Excellent: fully and correctly addressed")
            .build(), 2.0)
    .yesNo("is_plausible", YesNoQuestion.builder()
            .text("Are the values in `assistant_answer` physically plausible?")
            .whenNo("Contains an impossible or absurd value")
            .build(), 0.7)
    .build();

ChatClient chatClient = ChatClient.builder(chatModel)
    .defaultAdvisors(
            DecisionGuardrailAdvisor.input(decisionModel),
            DecisionSelfRefineAdvisor.builder().judge(judge).maxRepeatAttempts(3).build(),
            DecisionGuardrailAdvisor.output(decisionModel))
    .build();
```

當至少有一半的機率落在第三個等級（`2.0`）或以上時，`helpfulness` 標準便算通過；而當為是的機率至少為 `0.7` 時，`is_plausible` 便算通過。
有關安裝與設定的詳細資訊，請參閱[專案文件](https://spring-ai-community.github.io/spring-ai-decision-extensions/latest-snapshot/)。