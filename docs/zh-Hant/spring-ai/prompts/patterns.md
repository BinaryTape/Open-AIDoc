# 提示工程模式 (Prompt Engineering Patterns)

基於詳盡的 [Prompt Engineering Guide](https://www.kaggle.com/whitepaper-prompt-engineering) 之提示工程技術實際實作。
該指南涵蓋了有效提示工程的理論、原則與模式，而在此我們將展示如何使用 Spring AI 流暢的 [ChatClient API](../chatclient/index.md) 將這些概念轉化為可運作的 Java 程式碼。
本文中使用的示範原始碼可於此處取得：[Prompt Engineering Patterns Examples](https://github.com/spring-projects/spring-ai-examples/tree/main/prompt-engineering/prompt-engineering-patterns)。

## 1. 設定 (Configuration) {#_1_configuration}

設定章節概述了如何使用 Spring AI 設定和調校您的大型語言模型 (LLM)。
內容涵蓋為您的使用案例選擇合適的 LLM 提供者，以及設定用於控制模型輸出品質、風格和格式的重要生成參數。

### LLM 提供者選擇 {#_llm_provider_selection}

在進行提示工程時，您將從選擇模型開始。
Spring AI 支援[多種 LLM 提供者](../integrations/models/comparison.md)（例如 OpenAI、Anthropic、Google GenAI、AWS Bedrock、Ollama 等），讓您無需變更應用程式程式碼即可切換提供者——只需更新您的設定。
只需新增所選的 starter 相依性 `spring-ai-starter-model-<MODEL-PROVIDER-NAME>` 即可。
例如，以下是如何啟用 Anthropic Claude API：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-anthropic</artifactId>
</dependency>
```

您可以像這樣指定 LLM 模型名稱：

```java
.options(ChatOptions.builder()
        .model("claude-sonnet-4-6"))  // 使用 Anthropic 的 Claude 模型
```

在[參考文件](../models/chat.md)中可找到啟用各個模型的詳細資訊。

### LLM 輸出設定 {#_llm_output_configuration}

![chat options flow](https://docs.spring.io/spring-ai/reference/_images/chat-options-flow.jpg)

在我們深入探討提示工程技術之前，瞭解如何設定 LLM 的輸出行為至關重要。
Spring AI 提供了多個設定選項，讓您可以透過 [ChatOptions](../models/chat.md#_chat_options) 建構器控制生成的各個層面。

所有設定都可以透過程式設計方式套用（如下方範例所示），或在啟動時透過 Spring 應用程式屬性套用。

#### 溫度 (Temperature) {#_temperature}

溫度控制模型回應的隨機性或「創造力」。

- **較低的值 (0.0-0.3)**：更具確定性、更專注的回應。
  更適合事實性問題、分類或對一致性要求極高的任務。
- **中等值 (0.4-0.7)**：在確定性與創造力之間取得平衡。
  適合一般使用案例。
- **較高的值 (0.8-1.0)**：更具創造力、更多樣化且可能帶來驚喜的回應。
  更適合創意寫作、腦力激盪或產生多元選項。

```java
.options(ChatOptions.builder()
        .temperature(0.1))  // 極具確定性的輸出
```

瞭解溫度對提示工程至關重要，因為不同的技術適用於不同的溫度設定。

::: info 取樣選項與當前模型
許多當前的模型，尤其是推理模型，會忽略或拒絕 `temperature`、`topK` 和 `topP` 等取樣選項。
例如，Spring AI 的 Anthropic 整合會忽略它們並記錄警告，因為目前的 Anthropic API 不再接受這些選項，且大多數 OpenAI 推理模型僅接受預設溫度。
請在其[提供者頁面](../integrations/models/index.md)上查看您模型的選項。
此頁面上使用 Claude 的範例皆未設定這些選項。
:::

#### 輸出長度 (MaxTokens) {#_output_length_maxtokens}

`maxTokens` 參數限制了模型在回應中可以產生的 Token（詞元）數量上限。

- **較低的值 (5-25)**：適用於單詞、簡短片語或分類標籤。
- **中等值 (50-500)**：適用於段落或簡短說明。
- **較高的值 (1000+)**：適用於長篇內容、故事或複雜解說。

```java
.options(ChatOptions.builder()
        .maxTokens(250))  // 中等長度的回應
```

設定適當的輸出長度非常重要，能確保您獲得完整回應的同時避免不必要的冗長。

#### 取樣控制 (Top-K 與 Top-P) {#_sampling_controls_top_k_and_top_p}

這些參數讓您在生成過程中對 Token 選取流程擁有更細微的控制。

- **Top-K**：將 Token 選取限制在 K 個最可能的下一個 Token 之內。
  較高的值（例如 40-50）會帶來更多多樣性。
- **Top-P (核心取樣，nucleus sampling)**：動態從累積機率超過 P 的最小 Token 集合中選取。常見值如 0.8-0.95。

```java
.options(ChatOptions.builder()
        .topK(40)      // 僅考慮前 40 個 Token
        .topP(0.8))     // 從涵蓋 80% 機率質量的 Token 中取樣
```

這些取樣控制與溫度互相配合，共同塑造回應的特徵。

#### 結構化回應格式 {#_structured_response_format}

除了純文字回應（使用 `.content()`）之外，Spring AI 還能讓您使用 `.entity()` 方法輕鬆將 LLM 回應直接對應到 Java 物件。

```java
enum Sentiment {
    POSITIVE, NEUTRAL, NEGATIVE
}

Sentiment result = chatClient.prompt("...")
        .call()
        .entity(Sentiment.class);
```

當與指示模型回傳結構化資料的系統提示結合使用時，這項功能特別強大。

#### 模型特定選項 {#_model_specific_options}

雖然具可移植性的 `ChatOptions` 在不同 LLM 提供者之間提供了統一的介面，但 Spring AI 也提供了模型特定的選項類別，以公開特定提供者的專屬功能與設定。
這些模型特定選項允許您充分利用每個 LLM 提供者的獨特功能。

```java
// 使用 OpenAI 特定選項
OpenAiChatOptions.Builder openAiOptions = OpenAiChatOptions.builder()
        .model("gpt-5.4-mini")
        .reasoningEffort("low")     // OpenAI 特定參數
        .verbosity("low")           // OpenAI 特定參數
        .responseFormat(ResponseFormat.builder().type(ResponseFormat.Type.JSON_OBJECT).build());  // OpenAI 特定 JSON 模式

String openAiResult = chatClient.prompt("...")
        .options(openAiOptions)
        .call()
        .content();

// 使用 Anthropic 特定選項
AnthropicChatOptions.Builder anthropicOptions = AnthropicChatOptions.builder()
        .model("claude-sonnet-4-6")
        .maxTokens(4096)
        .thinkingEnabled(2048);     // Anthropic 特定的思考預算（至少 1024，低於 maxTokens）

String anthropicResult = chatClient.prompt("...")
        .options(anthropicOptions)
        .call()
        .content();
```

每個模型提供者都有其自己的聊天選項實作（例如 `OpenAiChatOptions`、`AnthropicChatOptions`、`MistralAiChatOptions`），在實作通用介面的同時公開提供者特定參數。
`ChatClient` 透過 `options(…)` 和 `defaultOptions(…)` 將選項作為建構器接收，並為每個請求進行建置。
這種方法為您提供了彈性：在需要跨提供者相容性時使用具可移植性的選項，在需要存取特定提供者的獨特功能時使用模型特定選項。

請注意，使用模型特定選項時，您的程式碼將與該特定提供者綁定，從而降低可移植性。
這是在存取進階的提供者專屬功能與在應用程式中維持提供者獨立性之間的權衡。

## 2. 提示工程技術 {#_2_prompt_engineering_techniques}

以下每個小節皆實作了指南中的特定提示工程技術。
透過遵循「提示工程」指南與這些實作，您將不僅能透徹理解有哪些提示工程技術可用，還能掌握如何在生產環境的 Java 應用程式中有效地實作它們。

### 2.1 零樣本提示 (Zero-Shot Prompting) {#_2_1_zero_shot_prompting}

零樣本提示是指在不提供任何範例的情況下要求 AI 執行任務。
這種方法測試了模型從頭開始理解並執行指令的能力。
大型語言模型在龐大的文字語料庫上進行訓練，使它們能夠在沒有明確示範的情況下理解「翻譯」、「摘要」或「分類」等任務的意涵。

零樣本非常適合模型在訓練期間可能看過類似範例的直觀任務，以及當您希望盡量縮短提示長度時。
然而，效能可能會根據任務複雜度以及指令制定的完善程度而有所不同。

```java
// 實作第 2.1 節：通用提示 / 零樣本 (第 15 頁)
public void pt_zero_shot(ChatClient chatClient) {
    enum Sentiment {
        POSITIVE, NEUTRAL, NEGATIVE
    }

    Sentiment reviewSentiment = chatClient.prompt("""
            Classify movie reviews as POSITIVE, NEUTRAL or NEGATIVE.
            Review: "Her" is a disturbing study revealing the direction
            humanity is headed if AI is allowed to keep evolving,
            unchecked. I wish there were more movies like this masterpiece.
            Sentiment:
            """)
            .options(ChatOptions.builder()
                    .model("claude-sonnet-4-6")
                    .maxTokens(5))
            .call()
            .entity(Sentiment.class);

    System.out.println("Output: " + reviewSentiment);
}
```

此範例展示了如何在不提供範例的情況下對電影評論的情感進行分類。
請注意直接對應到 Java 列舉的 `.entity(Sentiment.class)`。
對於支援的模型，使用較低的溫度（例如 `0.1`）可使分類更具確定性。

**參考文獻：** Brown, T. B., et al. (2020).
"Language Models are Few-Shot Learners." arXiv:2005.14165.
[https://arxiv.org/abs/2005.14165](https://arxiv.org/abs/2005.14165)

### 2.2 單樣本與少樣本提示 (One-Shot &amp; Few-Shot Prompting) {#_2_2_one_shot_few_shot_prompting}

少樣本提示為模型提供一個或多個範例以協助引導其回應，特別適用於需要特定輸出格式的任務。
透過向模型展示所需輸入輸出配對的範例，模型可以在不需要明確參數更新的情況下學習該模式並將其應用於新輸入。

單樣本 (One-shot) 僅提供單一範例，當範例成本較高或模式相對簡單時非常實用。
少樣本 (Few-shot) 則使用多個範例（通常為 3-5 個），以協助模型更好地理解更複雜任務中的模式，或說明正確輸出的不同變化型式。

````java
// 實作第 2.2 節：單樣本與少樣本 (第 16 頁)
public void pt_one_shot_few_shots(ChatClient chatClient) {
    String pizzaOrder = chatClient.prompt("""
            Parse a customer's pizza order into valid JSON

            EXAMPLE 1:
            I want a small pizza with cheese, tomato sauce, and pepperoni.
            JSON Response:
            ```
            {
                "size": "small",
                "type": "normal",
                "ingredients": ["cheese", "tomato sauce", "pepperoni"]
            }
            ```

            EXAMPLE 2:
            Can I get a large pizza with tomato sauce, basil and mozzarella.
            JSON Response:
            ```
            {
                "size": "large",
                "type": "normal",
                "ingredients": ["tomato sauce", "basil", "mozzarella"]
            }
            ```

            Now, I would like a large pizza, with the first half cheese and mozzarella.
            And the other tomato sauce, ham and pineapple.
            """)
            .options(ChatOptions.builder()
                    .model("claude-sonnet-4-6")
                    .maxTokens(250))
            .call()
            .content();
}
````

少樣本提示對於需要特定格式、處理邊緣情況，或是任務定義在沒有範例時可能模稜兩可的情況特別有效。
範例的品質和多樣性會顯著影響效能。

**參考文獻：** Brown, T. B., et al. (2020).
"Language Models are Few-Shot Learners." arXiv:2005.14165.
[https://arxiv.org/abs/2005.14165](https://arxiv.org/abs/2005.14165)

### 2.3 系統、情境與角色提示 (System, contextual and role prompting) {#_2_3_system_contextual_and_role_prompting}

#### 系統提示 (System Prompting) {#_system_prompting}

系統提示為語言模型設定整體上下文與目的，定義模型應執行任務的「宏觀視角」。
它為模型的回應建立行為框架、約束條件以及高階目標，與具體的使用者查詢分開。

系統提示在整個對話中充當持續存在的「任務陳述」，讓您可以設定全域參數，例如輸出格式、語氣、道德邊界或角色定義。
與專注於特定任務的使用者提示不同，系統提示界定了所有使用者提示應如何被解讀。

```java
// 實作第 2.3.1 節：系統提示
public void pt_system_prompting_1(ChatClient chatClient) {
    String movieReview = chatClient
            .prompt()
            .system("Classify movie reviews as positive, neutral or negative. Only return the label in uppercase.")
            .user("""
                    Review: "Her" is a disturbing study revealing the direction
                    humanity is headed if AI is allowed to keep evolving,
                    unchecked. It's so disturbing I couldn't watch it.

                    Sentiment:
                    """)
            .options(ChatOptions.builder()
                    .model("claude-sonnet-4-6")
                    .maxTokens(5))
            .call()
            .content();
}
```

當與 Spring AI 的實體對應功能結合時，系統提示特別強大：

```java
// 實作第 2.3.1 節：帶有 JSON 輸出的系統提示
record MovieReviews(Movie[] movie_reviews) {
    enum Sentiment {
        POSITIVE, NEUTRAL, NEGATIVE
    }

    record Movie(Sentiment sentiment, String name) {
    }
}

MovieReviews movieReviews = chatClient
        .prompt()
        .system("""
                Classify movie reviews as positive, neutral or negative. Return
                valid JSON.
                """)
        .user("""
                Review: "Her" is a disturbing study revealing the direction
                humanity is headed if AI is allowed to keep evolving,
                unchecked. It's so disturbing I couldn't watch it.

                JSON Response:
                """)
        .call()
        .entity(MovieReviews.class);
```

系統提示對於多輪對話特別有價值，可確保跨多次查詢的一致行為，並確立應套用於所有回應的格式限制（如 JSON 輸出）。

**參考文獻：** OpenAI.
(2022).
"System Message." [https://platform.openai.com/docs/guides/chat/introduction](https://platform.openai.com/docs/guides/chat/introduction)

#### 角色提示 (Role Prompting) {#_role_prompting}

角色提示指示模型採用特定的角色或人物設定，這會影響其產生內容的方式。
透過為模型指派特定的身分、專業知識或視角，您可以影響其回應的風格、語氣、深度與架構。

角色提示利用了模型模擬不同專業領域和溝通風格的能力。
常見的角色包括專家（例如「你是一位經驗豐富的資料科學家」）、專業人士（例如「扮演導遊」）或具風格特徵的角色（例如「用莎士比亞的風格進行解釋」）。

```java
// 實作第 2.3.2 節：角色提示
public void pt_role_prompting_1(ChatClient chatClient) {
    String travelSuggestions = chatClient
            .prompt()
            .system("""
                    I want you to act as a travel guide. I will write to you
                    about my location and you will suggest 3 places to visit near
                    me. In some cases, I will also give you the type of places I
                    will visit.
                    """)
            .user("""
                    My suggestion: "I am in Amsterdam and I want to visit only museums."
                    Travel Suggestions:
                    """)
            .call()
            .content();
}
```

角色提示可以搭配風格指令進行強化：

```java
// 實作第 2.3.2 節：帶有風格指令的角色提示
public void pt_role_prompting_2(ChatClient chatClient) {
    String humorousTravelSuggestions = chatClient
            .prompt()
            .system("""
                    I want you to act as a travel guide. I will write to you about
                    my location and you will suggest 3 places to visit near me in
                    a humorous style.
                    """)
            .user("""
                    My suggestion: "I am in Amsterdam and I want to visit only museums."
                    Travel Suggestions:
                    """)
            .call()
            .content();
}
```

此技術對於需要專門領域知識、在所有回應中達到一致語氣，以及與使用者建立更引人入勝且個人化的互動特別有效。

**參考文獻：** Shanahan, M., et al. (2023).
"Role-Play with Large Language Models." arXiv:2305.16367.
[https://arxiv.org/abs/2305.16367](https://arxiv.org/abs/2305.16367)

#### 情境提示 (Contextual Prompting) {#_contextual_prompting}

情境提示透過傳遞內容參數向模型提供額外的背景資訊。
此技術豐富了模型對特定情境的理解，能夠在不弄亂主要指令的情況下產生更相關且量身打造的回應。

透過提供情境資訊，您可以幫助模型理解與當前查詢相關的特定領域、受眾、限制或背景事實。
這能帶來更準確、相關且架構得當的回應。

```java
// 實作第 2.3.3 節：情境提示
public void pt_contextual_prompting(ChatClient chatClient) {
    String articleSuggestions = chatClient
            .prompt()
            .user(u -> u.text("""
                    Suggest 3 topics to write an article about with a few lines of
                    description of what this article should contain.

                    Context: {context}
                    """)
                    .param("context", "You are writing for a blog about retro 80's arcade video games."))
            .call()
            .content();
}
```

Spring AI 透過 `param()` 方法注入情境變數，使情境提示更加簡潔。
當模型需要特定領域知識、根據特定受眾或場景調整回應，以及確保回應符合特定約束或要求時，此技術特別有價值。

**參考文獻：** Liu, P., et al. (2021).
"What Makes Good In-Context Examples for GPT-3?" arXiv:2101.06804.
[https://arxiv.org/abs/2101.06804](https://arxiv.org/abs/2101.06804)

### 2.4 後退提示 (Step-Back Prompting) {#_2_4_step_back_prompting}

後退提示透過先獲取背景知識，將複雜請求分解為更簡單的步驟。
此技術鼓勵模型在處理具體查詢之前，先從當前問題「後退一步」，思考與問題相關的更廣泛情境、基本原則或一般知識。

透過將複雜問題分解為更易於管理的部分並首先確立基礎知識，模型可以針對困難問題提供更準確的回應。

```java
// 實作第 2.4 節：後退提示
public void pt_step_back_prompting(ChatClient.Builder chatClientBuilder) {
    // 為聊天客戶端設定通用選項
    var chatClient = chatClientBuilder
            .defaultOptions(ChatOptions.builder()
                    .model("claude-sonnet-4-6")
                    .maxTokens(1024))
            .build();

    // 首先取得高層次概念
    String stepBack = chatClient
            .prompt("""
                    Based on popular first-person shooter action games, what are
                    5 fictional key settings that contribute to a challenging and
                    engaging level storyline in a first-person shooter video game?
                    """)
            .call()
            .content();

    // 接著在主要任務中使用這些概念
    String story = chatClient
            .prompt()
            .user(u -> u.text("""
                    Write a one paragraph storyline for a new level of a first-
                    person shooter video game that is challenging and engaging.

                    Context: {step-back}
                    """)
                    .param("step-back", stepBack))
            .call()
            .content();
}
```

後退提示對於複雜推理任務、需要專門領域知識的問題，以及當您希望獲得更全面且深思熟慮的回應而非即時答案時特別有效。

**參考文獻：** Zheng, Z., et al. (2023).
"Take a Step Back: Evoking Reasoning via Abstraction in Large Language Models." arXiv:2310.06117.
[https://arxiv.org/abs/2310.06117](https://arxiv.org/abs/2310.06117)

### 2.5 思維鏈 (Chain of Thought, CoT) {#_2_5_chain_of_thought_cot}

思維鏈提示鼓勵模型逐步推導問題，從而提高複雜推理任務的準確性。
透過明確要求模型展示其運算過程或按照邏輯步驟思考問題，您可以顯著提高需要多步推理的任務效能。

CoT 的運作方式是鼓勵模型在產生最終答案之前先產生中間推理步驟，類似於人類解決複雜問題的方式。
這使模型的思考過程明確化，並有助於其得出更準確的結論。

```java
// 實作第 2.5 節：思維鏈 (CoT) - 零樣本方法
public void pt_chain_of_thought_zero_shot(ChatClient chatClient) {
    String output = chatClient
            .prompt("""
                    When I was 3 years old, my partner was 3 times my age. Now,
                    I am 20 years old. How old is my partner?

                    Let's think step by step.
                    """)
            .call()
            .content();
}

// 實作第 2.5 節：思維鏈 (CoT) - 少樣本方法
public void pt_chain_of_thought_singleshot_fewshots(ChatClient chatClient) {
    String output = chatClient
            .prompt("""
                    Q: When my brother was 2 years old, I was double his age. Now
                    I am 40 years old. How old is my brother? Let's think step
                    by step.
                    A: When my brother was 2 years, I was 2 * 2 = 4 years old.
                    That's an age difference of 2 years and I am older. Now I am 40
                    years old, so my brother is 40 - 2 = 38 years old. The answer
                    is 38.
                    Q: When I was 3 years old, my partner was 3 times my age. Now,
                    I am 20 years old. How old is my partner? Let's think step
                    by step.
                    A:
                    """)
            .call()
            .content();
}
```

關鍵詞「讓我們一步一步思考」(Let’s think step by step) 會觸發模型展示其推理過程。
CoT 對於數學問題、邏輯推理任務以及任何需要多步推理的問題特別有價值。
它透過使中間推理顯性化來協助減少錯誤。

**參考文獻：** Wei, J., et al. (2022).
"Chain-of-Thought Prompting Elicits Reasoning in Large Language Models." arXiv:2201.11903.
[https://arxiv.org/abs/2201.11903](https://arxiv.org/abs/2201.11903)

### 2.6 自我一致性 (Self-Consistency) {#_2_6_self_consistency}

自我一致性涉及多次執行模型並彙總結果，以獲得更可靠的答案。
此技術針對同一問題對多種多樣的推理路徑進行取樣，並透過多數表決選出最一致的答案，從而解決 LLM 輸出的變異性問題。

透過使用不同的溫度或取樣設定產生多條推理路徑，然後彙總最終答案，自我一致性提高了複雜推理任務的準確性。
它本質上是一種針對 LLM 輸出的整合方法 (ensemble method)。

```java
// 實作第 2.6 節：自我一致性
public void pt_self_consistency(ChatClient chatClient) {
    String email = """
            Hi,
            I have seen you use Wordpress for your website. A great open
            source content management system. I have used it in the past
            too. It comes with lots of great user plugins. And it's pretty
            easy to set up.
            I did notice a bug in the contact form, which happens when
            you select the name field. See the attached screenshot of me
            entering text in the name field. Notice the JavaScript alert
            box that I inv0k3d.
            But for the rest it's a great website. I enjoy reading it. Feel
            free to leave the bug in the website, because it gives me more
            interesting things to read.
            Cheers,
            Harry the Hacker.
            """;

    record EmailClassification(Classification classification, String reasoning) {
        enum Classification {
            IMPORTANT, NOT_IMPORTANT
        }
    }

    int importantCount = 0;
    int notImportantCount = 0;

    // 使用相同輸入執行模型 5 次
    for (int i = 0; i < 5; i++) {
        EmailClassification output = chatClient
                .prompt()
                .user(u -> u.text("""
                        Email: {email}
                        Classify the above email as IMPORTANT or NOT IMPORTANT. Let's
                        think step by step and explain why.
                        """)
                        .param("email", email))
                .options(ChatOptions.builder()
                        .temperature(1.0))  // 較高的溫度以取得更多變異
                .call()
                .entity(EmailClassification.class);

        // 計算結果
        if (output.classification() == EmailClassification.Classification.IMPORTANT) {
            importantCount++;
        } else {
            notImportantCount++;
        }
    }

    // 透過多數決確定最終分類
    String finalClassification = importantCount > notImportantCount ?
            "IMPORTANT" : "NOT IMPORTANT";
}
```

自我一致性對於重大決策、複雜推理任務，以及當您需要比單一回應更具信心的答案時特別有價值。
其代價是因多次 API 呼叫而增加了計算成本和延遲。

**參考文獻：** Wang, X., et al. (2022).
"Self-Consistency Improves Chain of Thought Reasoning in Language Models." arXiv:2203.11171.
[https://arxiv.org/abs/2203.11171](https://arxiv.org/abs/2203.11171)

### 2.7 思維樹 (Tree of Thoughts, ToT) {#_2_7_tree_of_thoughts_tot}

思維樹 (ToT) 是一種進階推理框架，透過同時探索多條推理路徑來擴充思維鏈。
它將問題解決視為一個搜尋過程，模型在此過程中產生不同的中間步驟、評估其前景，並探索最有希望的路徑。

對於具有多種可能方法或解決方案需要在找到最佳路徑前探索各種替代方案的複雜問題，此技術特別強大。

::: info
原始的「提示工程」指南可能因為 ToT 的複雜性而未提供其實作範例。
以下是一個展示其核心概念的簡化範例。
:::

遊戲求解 ToT 範例：

```java
// 實作第 2.7 節：思維樹 (ToT) - 遊戲求解範例
public void pt_tree_of_thoughts_game(ChatClient chatClient) {
    // 步驟 1：產生多個初始走法
    String initialMoves = chatClient
            .prompt("""
                    You are playing a game of chess. The board is in the starting position.
                    Generate 3 different possible opening moves. For each move:
                    1. Describe the move in algebraic notation
                    2. Explain the strategic thinking behind this move
                    3. Rate the move's strength from 1-10
                    """)
            .options(ChatOptions.builder()
                    .temperature(0.7))
            .call()
            .content();

    // 步驟 2：評估並選出最有希望的走法
    String bestMove = chatClient
            .prompt()
            .user(u -> u.text("""
                    Analyze these opening moves and select the strongest one:
                    {moves}

                    Explain your reasoning step by step, considering:
                    1. Position control
                    2. Development potential
                    3. Long-term strategic advantage

                    Then select the single best move.
                    """).param("moves", initialMoves))
            .call()
            .content();

    // 步驟 3：從最佳走法出發探索未來的棋局狀態
    String gameProjection = chatClient
            .prompt()
            .user(u -> u.text("""
                    Based on this selected opening move:
                    {best_move}

                    Project the next 3 moves for both players. For each potential branch:
                    1. Describe the move and counter-move
                    2. Evaluate the resulting position
                    3. Identify the most promising continuation

                    Finally, determine the most advantageous sequence of moves.
                    """).param("best_move", bestMove))
            .call()
            .content();
}
```

**參考文獻：** Yao, S., et al. (2023).
"Tree of Thoughts: Deliberate Problem Solving with Large Language Models." arXiv:2305.10601.
[https://arxiv.org/abs/2305.10601](https://arxiv.org/abs/2305.10601)

### 2.8 自動提示工程 (Automatic Prompt Engineering, APE) {#_2_8_automatic_prompt_engineering}

自動提示工程使用 AI 來產生並評估備選提示。
這種元技術 (meta-technique) 利用語言模型本身來建立、完善和對比不同提示變體進行基準測試，以找出針對特定任務的最佳表述。

透過系統化地產生和評估提示變體，APE 可以找到比手動工程更有效的提示，特別是在處理複雜任務時。
這是一種利用 AI 來提高自身效能的方法。

```java
// 實作第 2.8 節：自動提示工程
public void pt_automatic_prompt_engineering(ChatClient chatClient) {
    // 產生相同請求的變體
    String orderVariants = chatClient
            .prompt("""
                    We have a band merchandise t-shirt webshop, and to train a
                    chatbot we need various ways to order: "One Metallica t-shirt
                    size S". Generate 10 variants, with the same semantics but keep
                    the same meaning.
                    """)
            .options(ChatOptions.builder()
                    .temperature(1.0))  // 高溫度以發揮創造力
            .call()
            .content();

    // 評估並選出最佳變體
    String output = chatClient
            .prompt()
            .user(u -> u.text("""
                    Please perform BLEU (Bilingual Evaluation Understudy) evaluation on the following variants:
                    ----
                    {variants}
                    ----

                    Select the instruction candidate with the highest evaluation score.
                    """).param("variants", orderVariants))
            .call()
            .content();
}
```

APE 對於最佳化生產系統的提示、解決手動提示工程已達極限的具挑戰性任務，以及大規模系統性地提高提示品質特別有價值。

**參考文獻：** Zhou, Y., et al. (2022). "Large Language Models Are Human-Level Prompt Engineers." arXiv:2211.01910. [https://arxiv.org/abs/2211.01910](https://arxiv.org/abs/2211.01910)

### 2.9 程式碼提示 (Code Prompting) {#_2_9_code_prompting}

程式碼提示是指針對程式碼相關任務的專門技術。
這些技術利用了 LLM 理解與產生程式設計語言的能力，使其能夠撰寫新程式碼、解釋現有程式碼、偵錯問題以及在不同語言之間進行轉譯。

有效的程式碼提示通常涉及明確的規格、適當的情境（程式庫、架構、風格指引），有時還需要類似程式碼的範例。
溫度設定通常較低 (0.1-0.3)，以獲得更具確定性的輸出。

````java
// 實作第 2.9.1 節：用於撰寫程式碼的提示
public void pt_code_prompting_writing_code(ChatClient chatClient) {
    String bashScript = chatClient
            .prompt("""
                    Write a code snippet in Bash, which asks for a folder name.
                    Then it takes the contents of the folder and renames all the
                    files inside by prepending the name draft to the file name.
                    """)
            .options(ChatOptions.builder()
                    .temperature(0.1))  // 確定性程式碼的低溫度
            .call()
            .content();
}

// 實作第 2.9.2 節：用於解釋程式碼的提示
public void pt_code_prompting_explaining_code(ChatClient chatClient) {
    String code = """
            #!/bin/bash
            echo "Enter the folder name: "
            read folder_name
            if [ ! -d "$folder_name" ]; then
            echo "Folder does not exist."
            exit 1
            fi
            files=( "$folder_name"/* )
            for file in "${files[@]}"; do
            new_file_name="draft_$(basename "$file")"
            mv "$file" "$new_file_name"
            done
            echo "Files renamed successfully."
            """;

    String explanation = chatClient
            .prompt()
            .user(u -> u.text("""
                    Explain to me the below Bash code:
                    ```
                    {code}
                    ```
                    """).param("code", code))
            .call()
            .content();
}

// 實作第 2.9.3 節：用於轉譯程式碼的提示
public void pt_code_prompting_translating_code(ChatClient chatClient) {
    String bashCode = """
            #!/bin/bash
            echo "Enter the folder name: "
            read folder_name
            if [ ! -d "$folder_name" ]; then
            echo "Folder does not exist."
            exit 1
            fi
            files=( "$folder_name"/* )
            for file in "${files[@]}"; do
            new_file_name="draft_$(basename "$file")"
            mv "$file" "$new_file_name"
            done
            echo "Files renamed successfully."
            """;

    String pythonCode = chatClient
            .prompt()
            .user(u -> u.text("""
                    Translate the below Bash code to a Python snippet:
                    {code}
                    """).param("code", bashCode))
            .call()
            .content();
}
````

程式碼提示對於自動化程式碼文件撰寫、原型製作、學習程式設計概念以及在程式設計語言之間進行轉譯特別有價值。
透過將其與少樣本提示或思維鏈等技術結合，可以進一步增強其效果。

**參考文獻：** Chen, M., et al. (2021). "Evaluating Large Language Models Trained on Code." arXiv:2107.03374. [https://arxiv.org/abs/2107.03374](https://arxiv.org/abs/2107.03374)

## 結論 {#_conclusion}

Spring AI 提供了一個優雅的 Java API，用於實作所有主要的提示工程技術。
透過將這些技術與 Spring 強大的實體對應和流暢 API 相結合，開發人員可以使用乾淨、可維護的程式碼建置先進的 AI 驅動應用程式。

最有效的方法通常涉及結合多種技術——例如，將系統提示與少樣本範例結合，或將思維鏈與角色提示結合。
Spring AI 靈活的 API 讓這些組合能夠輕鬆實作。

對於生產應用程式，請切記：

1. 使用不同參數（溫度、top-k、top-p）測試提示
2. 考慮在關鍵決策中使用自我一致性
3. 利用 Spring AI 的實體對應來獲得型別安全的回應
4. 使用情境提示提供應用程式專屬的知識

憑藉這些技術與 Spring AI 強大的抽象，您可以建立穩定可靠的 AI 驅動應用程式，並持續交付高品質的結果。

## 參考文獻 {#_references}

1. Brown, T. B., et al. (2020). "Language Models are Few-Shot Learners." arXiv:2005.14165.
2. Wei, J., et al. (2022). "Chain-of-Thought Prompting Elicits Reasoning in Large Language Models." arXiv:2201.11903.
3. Wang, X., et al. (2022). "Self-Consistency Improves Chain of Thought Reasoning in Language Models." arXiv:2203.11171.
4. Yao, S., et al. (2023). "Tree of Thoughts: Deliberate Problem Solving with Large Language Models." arXiv:2305.10601.
5. Zhou, Y., et al. (2022). "Large Language Models Are Human-Level Prompt Engineers." arXiv:2211.01910.
6. Zheng, Z., et al. (2023). "Take a Step Back: Evoking Reasoning via Abstraction in Large Language Models." arXiv:2310.06117.
7. Liu, P., et al. (2021). "What Makes Good In-Context Examples for GPT-3?" arXiv:2101.06804.
8. Shanahan, M., et al. (2023). "Role-Play with Large Language Models." arXiv:2305.16367.
9. Chen, M., et al. (2021). "Evaluating Large Language Models Trained on Code." arXiv:2107.03374.
10. [Spring AI Documentation](../index.md)
11. [ChatClient API Reference](../chatclient/index.md)
12. [Google’s Prompt Engineering Guide](https://www.kaggle.com/whitepaper-prompt-engineering)