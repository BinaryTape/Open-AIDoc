---
title: "決策模型"
---

# 決策模型 {#_title}

應用程式中的許多決策只有一組小且已知的可能結果：是或否、少數幾個類別之一，或是量表上的一個等級。
你可以向對話模型提問，但它會以自由文字回應，且你必須自行將該文字轉換為可靠的是或否。
決策模型專為這類決策而生。
你描述可能的結果，模型會挑選其中一個，並告訴你每個結果的可能性有多大。

這使得決策模型非常適合用於分類，例如依主題對客戶訊息進行分類，並將各訊息傳送給合適的團隊。
它們也很適合作為護欄（guardrails），例如在提示詞注入（prompt injection）到達對話模型之前將其攔截，或是找出檢索到的文件不支援的對話回答。
它們還能協助處理日常業務邏輯，例如查明客戶是否回報產品損壞，或是客戶的滿意度如何。

對於相同的問題，決策模型通常比對話模型更快且更便宜。
它會回報每個結果的可能性，因此你的應用程式可以決定模型必須達到多高的確定程度，才能根據回答採取行動。

決策模型仍然是機器學習模型，而不是規則引擎：其回答並非確定性的，而且可能會出錯。
針對每個決策，請思考當回答錯誤時會發生什麼事。
當出錯的代價很高時，請讓人員檢查該回答或使用安全的預設值。

## 快速入門 {#_quick_start}

挑選其中一個[可用的實作](#available-implementations)並新增其 Spring Boot starter。
嘗試決策模型最快的方法是 Ollama。
它在你的本機電腦上執行，不需要 API 金鑰。
安裝 Ollama 0.40.4 或更新版本，啟動它，並將 Spring AI Ollama starter 新增至你的專案：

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
請參閱[相依性管理](../getting-started.md#dependency-management)章節，將 Spring AI BOM 新增至你的組建檔案中。
:::

接著拉取 `d1-omni:600m`，這是 Ollama 整合的預設決策模型：

```shellscript
ollama pull d1-omni:600m
```

Spring AI 也可以在啟動時透過 `spring.ai.ollama.init.pull-model-strategy=when_missing` 為你拉取模型。
詳情請參閱[自動拉取模型](./decision/ollama-decision.md#auto-pulling-models)。

該 starter 會建立一個 `DecisionModel` bean。
注入它並向它提問：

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

該提示詞針對客戶訊息提出了三個具名問題，每種類型各一個。
回應中包含每個問題的一個答案。
本頁其餘部分將說明各個組成部分，且提供者頁面也會使用相同的範例。

## 提問 {#_asking_questions}

`DecisionPrompt` 包含輸入、針對該輸入提出的問題，以及（選填的）呼叫設定。

![提示詞](/spring-ai/decision/decision-request-classes.svg)

當你只有文字以及一到兩個問題時，`call(String, Map)` 更加簡潔，因為你不需要建構提示詞：

```java
DecisionResponse response = decisionModel.call("Where is my order? I ordered it two weeks ago.",
        Map.of("topic", ChoiceQuestion.of("What is the message about?",
                "delivery", "product", "account", "other")));
```

### 問題 {#_questions}

共有三種問題類型，且每個提供者都支援這三種。

| 問題 | 詢問內容 | 答案 |
| --- | --- | --- |
| `YesNoQuestion` | 某事是否為真。選填的 `whenYes` 和 `whenNo` 準則說明了什麼情況算「是」，什麼情況算「否」。 | `YesNoAnswer`，包含為「是」的機率。 |
| `ChoiceQuestion` | 提供選項中哪一個符合輸入。每個選項都有名稱，且可選填說明。 | `ChoiceAnswer`，包含所選選項，以及（當提供者有回報時）每個選項的機率。 |
| `ScoreQuestion` | 有序量表中的哪一個等級符合輸入，例如 `unhappy`、`neutral`、`happy`。每個等級都有標籤，且可選填說明。 | `ScoreAnswer`，包含預期等級，以及（當提供者有回報時）每個等級的機率。 |

`DecisionQuestion` 與 `DecisionAnswer` 是密封介面（sealed interface）。
針對問題或答案進行 `switch` 可以涵蓋所有類型，且編譯器會檢查是否有遺漏。

以下提示可協助你獲得更可靠的答案：

- 根據程式碼後續要執行的操作來挑選問題類型。
  當程式碼採取兩條路徑之一時使用 `YesNoQuestion`，當採取多條路徑之一時使用 `ChoiceQuestion`，當需要等級（例如優先順序）時使用 `ScoreQuestion`。
- 當單一名稱可能有多種解讀方式時，請新增說明。
  在範例中，單獨的 `product` 選項可能代表任何有關產品的問題，因此其說明指明這是關於客戶收到的商品有問題。
  `whenYes` 與 `whenNo` 準則對是/否問題也扮演相同的作用。
- 提出數個狹義的問題，而不是一個寬泛的問題。
  提供者會在一次呼叫中針對相同的輸入回答每個問題，因此第三個問題的開銷遠低於第三次呼叫，而且每個答案都能保有各自的門檻值。
- 僅傳送決策所需的內容。
  相較於整筆客戶記錄或冗長的對話，簡短的訊息或少數幾個相關欄位能提供更明確的答案。
- 在依賴這些問題之前，請先使用真實的輸入進行測試，包含難以決策的輸入。
  如果機率持續接近 `0.5`，或是分散在多個選項中，請調整措辭並再次嘗試。

答案傳回的順序與問題相同。
`Map.of(…)` 沒有順序保證，因此當順序對你很重要時，請逐一將問題新增至 builder，或使用 `LinkedHashMap`。

### 輸入 {#_inputs}

輸入即為問題所探討的內容。
`DecisionInput` 提供了三種輸入類型，且 `DecisionPrompt` builder 為每種類型都提供了一個方法。

| 輸入 | 適用情境 |
| --- | --- |
| `text(String)` | 純文字，例如客戶訊息。對於包含圖片的文字，請使用 `content(MessagePart…)`。它接受與對話訊息相同的內容部分，例如 `TextPart` 後接 `MediaPart`。 |
| `fields(Map)` | 由具名欄位組成的輸入，例如客戶訊息連同有關客戶訂單數量的數字。模型會取得每個值及其名稱，因此知道每個值所代表的意義。值可以是字串、數值、布林值、null、Map 和 List。頂層欄位也可以包含內容部分，例如圖片。請使用 `LinkedHashMap` 來保持欄位順序。 |
| `conversation(List<Message>)` | 對話，由 `ChatModel` 所接受的相同 `Message` 型別組成。用它來檢查對話交流，例如最後一個助理回答是否正確。 |

對於任何形式的輸入，`call(DecisionInput, Map)` 的運作方式都與 `call(String, Map)` 相同：

```java
Map<String, Object> customer = new LinkedHashMap<>();
customer.put("message", "This is the third time my order arrives late.");
customer.put("orders", 12);
customer.put("late_deliveries", 3);

DecisionResponse repeated = decisionModel.call(DecisionInput.fields(customer),
        Map.of("repeated", YesNoQuestion.of("Does the customer say that the problem happened before?")));

// 預期：否，因為助理談論的是送達日期，而非退貨
DecisionResponse answered = decisionModel.call(
        DecisionInput.conversation(List.of(
            new UserMessage("Can I return the headphones?"),
            new AssistantMessage("Your order will arrive on Friday."))),
        Map.of("answered", YesNoQuestion.of("Does the last assistant message answer the user's question?")));
```

並非所有提供者都支援每種輸入或內容部分（例如圖片）。
詳情請參閱提供者頁面。

### 選項 {#_options}

`DecisionOptions` 包含呼叫的設定，例如要使用的模型。
在提示詞上設定它可以變更該次呼叫的模型預設設定。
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
`mutate()` 會傳回一個從其值起始的 builder，而 `combineWith(…)` 則會將另一個 builder 所設定的值套用至目前 builder。
這就是模型將其預設設定與提示詞設定合併的方式：提示詞的設定僅會修改其明確指定的項目，其餘則套用模型的預設設定。
每個提供者都有自己的 options 類別，提供更多設定，詳見各自的頁面。

## 讀取答案 {#_reading_answers}

`DecisionResponse` 包含每個問題的一個答案，以及該次呼叫的元資料。

![回應](/spring-ai/decision/decision-response-classes.svg)

透過問題名稱以及對應類型的方法來取得答案：`getYesNo(name)`、`getChoice(name)` 或 `getScore(name)`。
`getAnswer(name, Class)` 可對任何類型的答案執行相同的操作。
`hasAnswer(name)` 會指出回應中是否包含某問題的答案（包含拒絕回答）。

### 是/否答案 {#_yesno_answers}

`YesNoAnswer` 透過 `getProbability()` 提供為「是」的機率。
當該機率至少為 `0.5` 時，`isYes()` 會回答「是」。
透過 `isYes(double)`，你可以自訂門檻值：

```java
// 僅在模型非常確定時才自動建立維修單
boolean defect = response.getYesNo("defect").isYes(0.9);
```

### 選擇題答案 {#_choice_answers}

`ChoiceAnswer` 透過 `getValue()` 提供所選取的選項。
當提供者有回報時，它還會包含每個選項的機率：

- 所選選項的 `getProbability()`；
- 任一選項的 `getProbability(option)`；
- 所有選項的 `getRankedOptions()`，依可能性由高到低排序。

如果所選選項的可能性僅略高於第二個選項，則表示該訊息不夠明確。
在這種情況下，人工處理可能會更好。

即使所有選項都不符合，`ChoiceAnswer` 始終會指定一個選項。
當「以上皆非」是可能出現的真實結果時，請在選擇題旁邊以 `YesNoQuestion` 進行提問。

### 評分答案 {#_score_answers}

`ScoreAnswer` 提供了三種讀取結果的方式：

- `getNearestLevel()`：最可能等級的位置，從 `0` 開始。
  建議使用此方法來採取相應行動。
  如果兩個等級的可能性相同，它會傳回較接近預期等級的那一個。
- `getValue()`：預期等級，即依機率加權的平均等級。
  它是介於 `0` 與等級總數減一之間的十進位數值。
  例如，`1.5` 代表模型在第二個與第三個等級之間難以抉擇。
- `getRoundedLevel()`：四捨五入至最接近等級的預期等級。

當提供者有回報時，`getProbabilities()` 也會包含每個等級的機率。
若沒有這些資訊，或是沒有任何機率大於零，`getNearestLevel()` 傳回的等級將與 `getRoundedLevel()` 相同。

預期等級可能是模型認為不太可能的等級：

```java
// 在 unhappy、neutral、happy 等級上的機率分別為 0.5, 0, 0.5
ScoreAnswer satisfaction = response.getScore("satisfaction");
satisfaction.getNearestLevel();  // 0, unhappy: 與 happy 機率相同且距離 1.0 同樣近，因此取第一個
satisfaction.getValue();         // 1.0，依機率加權的平均等級
satisfaction.getRoundedLevel();  // 1, neutral，其機率完全為 0
```

### 機率與信賴度 {#_probabilities_and_confidence}

機率是模型賦予每個可能結果的值。
它們並不保證答案是正確的。
你也不能跨模型或跨不同措辭的問題來比較這些機率。
請透過在應用程式的實際範例上測試模型來選定你的門檻值，並在更換模型時重新進行測試。

`ChoiceAnswer` 與 `ScoreAnswer` 還提供了 `getConfidence()`。
它是提供者自身對整個答案確定程度的估計值，介於 `0` 與 `1` 之間。
當提供者未回報時，此值為 `null`。

### 拒絕回答 {#_refusals}

提供者可以拒絕回答某個問題，但仍回答其他問題。
該問題會獲得一個 `RefusalAnswer`，且 `response.isRefused(name)` 會對其傳回 `true`。
各類型的方法（例如 `getYesNo(name)`）針對被拒絕的問題會拋出 `IllegalStateException`。
拒絕回答並不會導致整個呼叫失敗。

### 元資料 {#_metadata}

`response.getMetadata()` 包含該次呼叫的 token 使用量。
當提供者有回報時，它還會包含回應 ID 與進行回答的模型。

## 可用的實作 {#available-implementations}

- [Ollama 決策模型](./decision/ollama-decision.md)
- [OpenAI 決策模型](./decision/openai-decision.md)
- [System One 決策模型](./decision/systemone-decision.md)，適用於 TypeSafe、Laya、llmman 與 Ollama

## 可觀測性 {#_observability}

Spring AI 觀察決策模型呼叫的方式與觀察其他模型的呼叫相同。
它使用 `gen_ai.client.operation` 觀測指標（observation），並帶有 `decision` 操作名稱。
請參閱[決策模型可觀測性](../observability/index.md#_decision_model)。

## 在 Spring AI 中的用法 {#_usage_in_spring_ai}

其他 Spring AI 功能也會使用決策模型。

- 在 [RAG 管線](./retrieval-augmented-generation.md)中，[`DecisionDocumentReranker`](./retrieval-augmented-generation.md#_decisiondocumentreranker) 透過詢問每份文件是否能回答查詢，來對檢索到的文件進行重新排序。
  [`DecisionDocumentFilter`](./retrieval-augmented-generation.md#_decisiondocumentfilter) 在文件傳入提示詞之前，檢查它們是否存在提示詞注入、矛盾之處以及相關性。
- 在[工具搜尋](./tools/tool-search-tool.md)中，[`DecisionToolIndex`](./tools/tool-search-tool.md#decision-tool-index) 會挑選能夠處理請求的工具，或者回報沒有工具可以處理。