# 提示工程模式 (Prompt Engineering Patterns)

以詳盡的 [Prompt Engineering Guide](https://www.kaggle.com/whitepaper-prompt-engineering) 為基礎，實作提示工程（Prompt Engineering）技術。
該指南涵蓋了高效提示工程的理論、原則與模式，而本文將展示如何使用 Spring AI 流暢的 [ChatClient API](../chatclient.md) 將這些概念轉換為可執行的 Java 程式碼。
本文中使用的示範原始碼可在以下位置取得：[Prompt Engineering Patterns Examples](https://github.com/spring-projects/spring-ai-examples/tree/main/prompt-engineering/prompt-engineering-patterns)。

## 1. 配置 {#_1_configuration}

配置章節概述了如何使用 Spring AI 設定和微調您的大型語言模型 (LLM)。
內容涵蓋為您的使用案例選擇合適的 LLM 提供者，以及配置用於控制模型輸出品質、風格和格式的重要生成參數。

### LLM 提供者選擇 {#_llm_provider_selection}

在進行提示工程時，首先要選擇一個模型。
Spring AI 支援[多種 LLM 提供者](./comparison.md)（例如 OpenAI、Anthropic、Google GenAI、AWS Bedrock、Ollama 等），讓您無需更改應用程式程式碼即可切換提供者——只需更新您的配置即可。
只需加入所選 starter 的相依性 `spring-ai-starter-model-<MODEL-PROVIDER-NAME>`。
例如，啟用 Anthropic Claude API 的方式如下：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-anthropic</artifactId>
</dependency>
```

您可以像這樣指定 LLM 模型名稱：

```java
.options(ChatOptions.builder()
        .model("claude-sonnet-4-6")  // Use Anthropic's Claude model
        .build())
```

有關啟用各個模型的詳細資訊，請參閱[參考文件](../chatmodel.md)。

### LLM 輸出配置 {#_llm_output_configuration}

![chat options flow](https://docs.spring.io/spring-ai/reference/_images/chat-options-flow.jpg)

在深入研究提示工程技術之前，了解如何配置 LLM 的輸出行為至關重要。Spring AI 提供了多個配置選項，讓您可以透過 [ChatOptions](../chatmodel.md#_chat_options) 建構器控制生成的各個方面。

所有配置都可以透過程式設計方式套用（如下方範例所示），也可以在啟動時透過 Spring application properties 進行設定。

#### Temperature {#_temperature}

Temperature 控制模型回應的隨機性或「創造力」。

- **較低的值 (0.0-0.3)**：輸出更具確定性、更集中。適合事實性問題、分類或對一致性要求極高的任務。
- **中等值 (0.4-0.7)**：在確定性與創造力之間取得平衡。適用於一般使用案例。
- **較高的值 (0.8-1.0)**：回應更具創意、多樣化，且可能帶來驚喜。適合創意寫作、腦力激盪或產生多樣化選項。

```java
.options(ChatOptions.builder()
        .temperature(0.1)  // Very deterministic output
        .build())
```

了解 temperature 對提示工程至關重要，因為不同的技術適用不同的 temperature 設定。

#### 輸出長度 (MaxTokens) {#_output_length_maxtokens}

`maxTokens` 參數限制模型在回應中可以產生的 token（字詞片段）數量。

- **低值 (5-25)**：適用於單詞、簡短片語或分類標籤。
- **中等值 (50-500)**：適用於段落或簡短說明。
- **高值 (1000+)**：適用於長篇內容、故事或複雜解釋。

```java
.options(ChatOptions.builder()
        .maxTokens(250)  // Medium-length response
        .build())
```

設定適當的輸出長度非常重要，能確保您獲得完整的回應，避免不必要的冗長。

#### 取樣控制 (Top-K 與 Top-P) {#_sampling_controls_top_k_and_top_p}

這些參數讓您在生成過程中精細控制 token 的選擇過程。

- **Top-K**：將 token 選擇限制在機率最高的前 K 個 token。較高的值（例如 40-50）會引入更多多樣性。
- **Top-P (核取樣，nucleus sampling)**：從累積機率超過 P 的最小 token 集合中動態選擇。常見值如 0.8-0.95。

```java
.options(ChatOptions.builder()
        .topK(40)      // Consider only the top 40 tokens
        .topP(0.8)     // Sample from tokens that cover 80% of probability mass
        .build())
```

這些取樣控制項與 temperature 協同工作，以塑造回應的特性。

#### 結構化回應格式 {#_structured_response_format}

除了純文字回應（使用 `.content()`）之外，Spring AI 還能使用 `.entity()` 方法輕鬆將 LLM 回應直接對應到 Java 物件。

```java
enum Sentiment {
    POSITIVE, NEUTRAL, NEGATIVE
}

Sentiment result = chatClient.prompt("...")
        .call()
        .entity(Sentiment.class);
```

當此功能與指示模型傳回結構化資料的系統提示結合使用時特別強大。

#### 特定模型選項 {#_model_specific_options}

雖然通用的 `ChatOptions` 在不同的 LLM 提供者之間提供了統一的介面，但 Spring AI 還提供了特定於各模型的選項類別，以公開提供者專屬的功能與配置。這些模型特定選項允許您充分利用每個 LLM 提供者的獨特功能。

```java
// Using OpenAI-specific options
OpenAiChatOptions openAiOptions = OpenAiChatOptions.builder()
        .model("gpt-4o")
        .temperature(0.2)
        .frequencyPenalty(0.5)      // OpenAI-specific parameter
        .presencePenalty(0.3)       // OpenAI-specific parameter
        .responseFormat(new ResponseFormat("json_object"))  // OpenAI-specific JSON mode
        .seed(42)                   // OpenAI-specific deterministic generation
        .build();

String result = chatClient.prompt("...")
        .options(openAiOptions)
        .call()
        .content();

// Using Anthropic-specific options
AnthropicChatOptions anthropicOptions = AnthropicChatOptions.builder()
        .model("claude-sonnet-4-6")
        .thinkingEnabled(1000)                              // Anthropic-specific thinking configuration
        .build();

String result = chatClient.prompt("...")
        .options(anthropicOptions)
        .call()
        .content();
```

每個模型提供者都有自己的聊天選項實作（例如 `OpenAiChatOptions`、`AnthropicChatOptions`、`MistralAiChatOptions`），在實作通用介面的同時公開提供者特有的參數。這種方式賦予了您彈性：若需要跨提供者相容性，可使用通用選項；若需要存取特定提供者的獨特功能，則可使用模型專屬選項。

請注意，當使用特定於模型的選項時，程式碼將與該特定提供者繫結，進而降低可移植性。這是在存取提供者專屬進階功能與維持應用程式提供者獨立性之間的一種權衡。

## 2. 提示工程技術 {#_2_prompt_engineering_techniques}

以下各小節實作了指南中的特定提示工程技術。
透過遵循「提示工程」指南與這些具體實作，您將全面了解不僅有哪些提示工程技術可用，還能學會如何在正式環境的 Java 應用程式中有效實作它們。

### 2.1 零樣本提示 (Zero-Shot Prompting) {#_2_1_zero_shot_prompting}

零樣本提示是指在不提供任何範例的情況下要求 AI 執行任務。這種方法測試了模型從頭開始理解並執行指令的能力。大型語言模型在龐大的文本語料庫上進行訓練，使它們無需明確示範即可理解「翻譯」、「摘要」或「分類」等任務的含義。

零樣本非常適合模型在訓練期間可能看過類似範例的直接任務，以及希望最小化提示長度的情境。然而，效能可能會因任務複雜度以及指令設計的好壞而有所不同。

```java
// Implementation of Section 2.1: General prompting / zero shot (page 15)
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
                    .temperature(0.1)
                    .maxTokens(5)
                    .build())
            .call()
            .entity(Sentiment.class);

    System.out.println("Output: " + reviewSentiment);
}
```

這個範例示範了如何在不提供範例的情況下對電影評論的情感進行分類。請注意較低的 temperature (0.1) 可獲得更具確定性的結果，並且透過 `.entity(Sentiment.class)` 直接對應到 Java 列舉。

**參考資料：** Brown, T. B., et al. (2020). "Language Models are Few-Shot Learners." arXiv:2005.14165. [https://arxiv.org/abs/2005.14165](https://arxiv.org/abs/2005.14165)

### 2.2 單樣本與少樣本提示 (One-Shot &amp; Few-Shot Prompting) {#_2_2_one_shot_few_shot_prompting}

少樣本提示為模型提供一個或多個範例以引導其回應，對於需要特定輸出格式的任務特別有用。透過向模型展示所需「輸入-輸出」對的範例，模型可以在不進行明確參數更新的情況下學習模式並將其套用到新的輸入中。

單樣本提供單一範例，在提供範例成本高昂或模式相對簡單時非常實用。少樣本則使用多個範例（通常為 3-5 個），以協助模型更好地理解較複雜任務中的模式，或說明正確輸出的不同變體。

````java
// Implementation of Section 2.2: One-shot & few-shot (page 16)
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
                    .temperature(0.1)
                    .maxTokens(250)
                    .build())
            .call()
            .content();
}
````

少樣本提示對於需要特定格式設定、處理邊緣情況，或是沒有範例時任務定義可能模稜兩可的情況特別有效。範例的品質和多樣性會顯著影響表現成果。

**參考資料：** Brown, T. B., et al. (2020). "Language Models are Few-Shot Learners." arXiv:2005.14165. [https://arxiv.org/abs/2005.14165](https://arxiv.org/abs/2005.14165)

### 2.3 系統、上下文與角色提示 (System, contextual and role prompting) {#_2_3_system_contextual_and_role_prompting}

#### 系統提示 (System Prompting) {#_system_prompting}

系統提示為語言模型設定了整體背景與目的，定義了模型應該做什麼的「整體大局」。它為模型的回應建立了行為框架、約束條件以及高層次目標，與特定的使用者查詢區分開來。

系統提示在整個對話過程中扮演著持久「使命宣言」的角色，讓您能夠設定全域參數，例如輸出格式、語氣、道德邊界或角色定義。與專注於特定任務的使用者提示不同，系統提示構建了所有使用者提示應如何被解讀的框架。

```java
// Implementation of Section 2.3.1: System prompting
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
                    .temperature(1.0)
                    .topK(40)
                    .topP(0.8)
                    .maxTokens(5)
                    .build())
            .call()
            .content();
}
```

當系統提示與 Spring AI 的實體對應功能相結合時尤其強大：

```java
// Implementation of Section 2.3.1: System prompting with JSON output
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

系統提示對於多輪對話非常有價值，能確保跨多個查詢的一致行為，並確立應套用於所有回應的格式約束（如 JSON 輸出）。

**參考資料：** OpenAI. (2022). "System Message." [https://platform.openai.com/docs/guides/chat/introduction](https://platform.openai.com/docs/guides/chat/introduction)

#### 角色提示 (Role Prompting) {#_role_prompting}

角色提示指示模型採用特定的角色或人物設定（persona），進而影響其產生內容的方式。透過為模型指派特定的身份、專業知識或視角，您可以影響其回應的風格、語氣、深度與闡述架構。

角色提示充分利用了模型模擬不同專業領域和溝通風格的能力。常見角色包括專家（例如「您是一位經驗豐富的資料科學家」）、專業人士（例如「扮演導遊」）或具風格的人物（例如「像莎士比亞一樣解釋」）。

```java
// Implementation of Section 2.3.2: Role prompting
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

角色提示可以搭配風格指令進一步強化：

```java
// Implementation of Section 2.3.2: Role prompting with style instructions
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

這種技術對於特定領域知識、在不同回應間取得一致語氣，以及與使用者建立更具吸引力且個人化的互動特別有效。

**參考資料：** Shanahan, M., et al. (2023). "Role-Play with Large Language Models." arXiv:2305.16367. [https://arxiv.org/abs/2305.16367](https://arxiv.org/abs/2305.16367)

#### 上下文提示 (Contextual Prompting) {#_contextual_prompting}

上下文提示透過傳遞上下文參數為模型提供額外的背景資訊。這項技術豐富了模型對特定情境的理解，能夠產生更具相關性且量身打造的回應，而不會使主要指令變得雜亂。

透過提供上下文資訊，您可以協助模型理解與目前查詢相關的特定領域、受眾、約束條件或背景事實。這能帶來更準確、相關且架構適當的回應。

```java
// Implementation of Section 2.3.3: Contextual prompting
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

Spring AI 透過 `param()` 方法注入上下文變數，使上下文提示變得非常簡潔。當模型需要特定的領域知識、為了特定受眾或場景調整回應，以及確保回應符合特定約束或要求時，這項技術特別有用。

**參考資料：** Liu, P., et al. (2021). "What Makes Good In-Context Examples for GPT-3?" arXiv:2101.06804. [https://arxiv.org/abs/2101.06804](https://arxiv.org/abs/2101.06804)

### 2.4 後退提示 (Step-Back Prompting) {#_2_4_step_back_prompting}

後退提示（Step-Back Prompting）透過先獲取背景知識，將複雜的要求分解為更簡單的步驟。這種技術鼓勵模型先從眼前具體的問題中「後退一步」，在處理具體查詢之前，先思考與問題相關的更廣泛背景、基本原理或常識。

透過將複雜問題分解為更易於管理的部分並先行建立基礎知識，模型能夠針對困難問題提供更準確的回應。

```java
// Implementation of Section 2.4: Step-back prompting
public void pt_step_back_prompting(ChatClient.Builder chatClientBuilder) {
    // Set common options for the chat client
    var chatClient = chatClientBuilder
            .defaultOptions(ChatOptions.builder()
                    .model("claude-sonnet-4-6")
                    .temperature(1.0)
                    .topK(40)
                    .topP(0.8)
                    .maxTokens(1024)
                    .build())
            .build();

    // First get high-level concepts
    String stepBack = chatClient
            .prompt("""
                    Based on popular first-person shooter action games, what are
                    5 fictional key settings that contribute to a challenging and
                    engaging level storyline in a first-person shooter video game?
                    """)
            .call()
            .content();

    // Then use those concepts in the main task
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

後退提示對於複雜的推理任務、需要專業領域知識的問題，以及當您希望獲得更全面、更深思熟慮的回應而非倉促回答時特別有效。

**參考資料：** Zheng, Z., et al. (2023). "Take a Step Back: Evoking Reasoning via Abstraction in Large Language Models." arXiv:2310.06117. [https://arxiv.org/abs/2310.06117](https://arxiv.org/abs/2310.06117)

### 2.5 思維鏈 (Chain of Thought, CoT) {#_2_5_chain_of_thought_cot}

思維鏈（Chain of Thought）提示鼓勵模型針對問題逐步進行推理，進而提高複雜推理任務的準確性。透過明確要求模型展示其推導過程或按邏輯步驟思考問題，您可以大幅提升需要多步驟推理之任務的表現。

CoT 的運作方式是鼓勵模型在得出最終答案之前產生中間推理步驟，類似於人類解決複雜問題的方式。這使得模型的思考過程變得具體明確，有助於其得出更準確的結論。

```java
// Implementation of Section 2.5: Chain of Thought (CoT) - Zero-shot approach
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

// Implementation of Section 2.5: Chain of Thought (CoT) - Few-shot approach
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

關鍵語句「Let’s think step by step（讓我們一步步思考）」能觸發模型展示其推理過程。CoT 對於數學問題、邏輯推理任務以及任何需要多步驟推理的問題都特別有價值。它透過讓中間推理明確化來協助減少錯誤。

**參考資料：** Wei, J., et al. (2022). "Chain-of-Thought Prompting Elicits Reasoning in Large Language Models." arXiv:2201.11903. [https://arxiv.org/abs/2201.11903](https://arxiv.org/abs/2201.11903)

### 2.6 自我一致性 (Self-Consistency) {#_2_6_self_consistency}

自我一致性涉及多次執行模型並匯總結果，以獲得更可靠的答案。這項技術解決了 LLM 輸出的變異性問題，方法是針對同一問題取樣多種不同的推理路徑，並透過多數決選出最一致的答案。

透過使用不同的 temperature 或取樣設定產生多條推理路徑，然後匯總最終答案，自我一致性可以提高複雜推理任務的準確性。這本質上是一種針對 LLM 輸出的集成（ensemble）方法。

```java
// Implementation of Section 2.6: Self-consistency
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

    // Run the model 5 times with the same input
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
                        .temperature(1.0)  // Higher temperature for more variation
                        .build())
                .call()
                .entity(EmailClassification.class);

        // Count results
        if (output.classification() == EmailClassification.Classification.IMPORTANT) {
            importantCount++;
        } else {
            notImportantCount++;
        }
    }

    // Determine the final classification by majority vote
    String finalClassification = importantCount > notImportantCount ?
            "IMPORTANT" : "NOT IMPORTANT";
}
```

自我一致性對於重大決策、複雜推理任務，以及當您需要比單次回應更具信心的答案時特別有價值。其缺點是因多次 API 呼叫而導致計算成本和延遲增加。

**參考資料：** Wang, X., et al. (2022). "Self-Consistency Improves Chain of Thought Reasoning in Language Models." arXiv:2203.11171. [https://arxiv.org/abs/2203.11171](https://arxiv.org/abs/2203.11171)

### 2.7 思維樹 (Tree of Thoughts, ToT) {#_2_7_tree_of_thoughts_tot}

思維樹（Tree of Thoughts, ToT）是一種進階推理框架，它透過同時探索多條推理路徑來擴展思維鏈。它將問題解決視為一個搜尋過程，模型在其中產生不同的中間步驟、評估其潛力，並探索最有前景的路徑。

對於具有多種可能方法的複雜問題，或者需要在找到最佳路徑之前探索各種替代方案的解決方案，該技術特別強大。

::: info
原始的「提示工程」指南沒有提供 ToT 的實作範例，可能是因為其複雜性。下方是一個展示核心概念的簡化範例。
:::

遊戲求解 ToT 範例：

```java
// Implementation of Section 2.7: Tree of Thoughts (ToT) - Game solving example
public void pt_tree_of_thoughts_game(ChatClient chatClient) {
    // Step 1: Generate multiple initial moves
    String initialMoves = chatClient
            .prompt("""
                    You are playing a game of chess. The board is in the starting position.
                    Generate 3 different possible opening moves. For each move:
                    1. Describe the move in algebraic notation
                    2. Explain the strategic thinking behind this move
                    3. Rate the move's strength from 1-10
                    """)
            .options(ChatOptions.builder()
                    .temperature(0.7)
                    .build())
            .call()
            .content();

    // Step 2: Evaluate and select the most promising move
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

    // Step 3: Explore future game states from the best move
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

**參考資料：** Yao, S., et al. (2023). "Tree of Thoughts: Deliberate Problem Solving with Large Language Models." arXiv:2305.10601. [https://arxiv.org/abs/2305.10601](https://arxiv.org/abs/2305.10601)

### 2.8 自動提示工程 (Automatic Prompt Engineering, APE) {#_2_8_automatic_prompt_engineering}

自動提示工程使用 AI 本身來產生並評估備選提示。這種元技術（meta-technique）利用語言模型本身來建立、精煉和基準測試不同的提示變體，以找出針對特定任務的最佳表述。

透過有系統地產生和評估提示變體，APE 可以找到比手動工程更有效的提示，尤其是在面對複雜任務時。這是一種利用 AI 來提升自身效能的方法。

```java
// Implementation of Section 2.8: Automatic Prompt Engineering
public void pt_automatic_prompt_engineering(ChatClient chatClient) {
    // Generate variants of the same request
    String orderVariants = chatClient
            .prompt("""
                    We have a band merchandise t-shirt webshop, and to train a
                    chatbot we need various ways to order: "One Metallica t-shirt
                    size S". Generate 10 variants, with the same semantics but keep
                    the same meaning.
                    """)
            .options(ChatOptions.builder()
                    .temperature(1.0)  // High temperature for creativity
                    .build())
            .call()
            .content();

    // Evaluate and select the best variant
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

APE 對於最佳化正式環境系統的提示、解決手動提示工程遇到瓶頸的棘手任務，以及大規模有系統地提升提示品質特別有價值。

**參考資料：** Zhou, Y., et al. (2022). "Large Language Models Are Human-Level Prompt Engineers." arXiv:2211.01910. [https://arxiv.org/abs/2211.01910](https://arxiv.org/abs/2211.01910)

### 2.9 程式碼提示 (Code Prompting) {#_2_9_code_prompting}

程式碼提示是指針對程式碼相關任務的專門技術。這些技術利用大型語言模型理解和產生程式設計語言的能力，使其能夠撰寫新程式碼、解釋現有程式碼、偵錯問題以及在不同語言之間進行翻譯。

有效的程式碼提示通常涉及明確的規格、適當的上下文（程式庫、架構、風格指南），有時還需要類似程式碼的範例。Temperature 設定通常較低 (0.1-0.3)，以獲得更具確定性的輸出。

````java
// Implementation of Section 2.9.1: Prompts for writing code
public void pt_code_prompting_writing_code(ChatClient chatClient) {
    String bashScript = chatClient
            .prompt("""
                    Write a code snippet in Bash, which asks for a folder name.
                    Then it takes the contents of the folder and renames all the
                    files inside by prepending the name draft to the file name.
                    """)
            .options(ChatOptions.builder()
                    .temperature(0.1)  // Low temperature for deterministic code
                    .build())
            .call()
            .content();
}

// Implementation of Section 2.9.2: Prompts for explaining code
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

// Implementation of Section 2.9.3: Prompts for translating code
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

程式碼提示對於自動化程式碼文件撰寫、原型設計、學習程式設計概念以及程式設計語言間的相互翻譯特別有價值。透過將其與少樣本提示或思維鏈等技術結合，可以進一步提升其成效。

**參考資料：** Chen, M., et al. (2021). "Evaluating Large Language Models Trained on Code." arXiv:2107.03374. [https://arxiv.org/abs/2107.03374](https://arxiv.org/abs/2107.03374)

## 結論 {#_conclusion}

Spring AI 提供了優雅的 Java API，可用於實作所有主要的提示工程技術。透過將這些技術與 Spring 強大的實體對應和流暢 API 相結合，開發人員可以使用簡潔、可維護的程式碼建構尖端的 AI 應用程式。

最有效的方法通常涉及結合多種技術——例如，將系統提示與少樣本範例結合，或將思維鏈與角色提示結合。Spring AI 的靈活 API 讓這些組合的實作變得直觀且簡單。

在正式環境應用中，請切記：

1. 使用不同參數（temperature、top-k、top-p）測試提示
2. 針對關鍵決策考慮採用自我一致性
3. 善用 Spring AI 的實體對應以獲得型別安全的回應
4. 使用上下文提示提供應用程式專屬的知識

藉助這些技術和 Spring AI 強大的抽象層，您可以打造出能持續提供高品質成果且強健穩定的 AI 應用程式。

## 參考資料 {#_references}

1. Brown, T. B., et al. (2020). "Language Models are Few-Shot Learners." arXiv:2005.14165.
2. Wei, J., et al. (2022). "Chain-of-Thought Prompting Elicits Reasoning in Large Language Models." arXiv:2201.11903.
3. Wang, X., et al. (2022). "Self-Consistency Improves Chain of Thought Reasoning in Language Models." arXiv:2203.11171.
4. Yao, S., et al. (2023). "Tree of Thoughts: Deliberate Problem Solving with Large Language Models." arXiv:2305.10601.
5. Zhou, Y., et al. (2022). "Large Language Models Are Human-Level Prompt Engineers." arXiv:2211.01910.
6. Zheng, Z., et al. (2023). "Take a Step Back: Evoking Reasoning via Abstraction in Large Language Models." arXiv:2310.06117.
7. Liu, P., et al. (2021). "What Makes Good In-Context Examples for GPT-3?" arXiv:2101.06804.
8. Shanahan, M., et al. (2023). "Role-Play with Large Language Models." arXiv:2305.16367.
9. Chen, M., et al. (2021). "Evaluating Large Language Models Trained on Code." arXiv:2107.03374.
10. [Spring AI Documentation](https://docs.spring.io/spring-ai/reference/index.html)
11. [ChatClient API Reference](https://docs.spring.io/spring-ai/reference/api/chatclient.html)
12. [Google’s Prompt Engineering Guide](https://www.kaggle.com/whitepaper-prompt-engineering)