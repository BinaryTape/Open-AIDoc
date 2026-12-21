---
status: beta
---

# 基於 LLM 的規劃器

--8<-- "versioning-snippets.md:beta"

基於 LLM 的規劃器使用 LLM 來產生與評估計畫。
它們運作於基於字串的狀態，並透過 LLM 請求來執行步驟。
基於字串的狀態意味著代理狀態為單一字串。
在每個步驟中，代理接受一個初始狀態字串，並傳回最終狀態字串作為結果。

??? note "先決條件"

    --8<-- "quickstart-snippets.md:prerequisites"

    --8<-- "quickstart-snippets.md:dependencies"

    --8<-- "quickstart-snippets.md:api-key"

    本頁中的範例均假設您已設定 `OPENAI_API_KEY` 環境變數。

Koog 提供了兩種簡易的規劃器：

- [SimpleLLMPlanner](https://api.koog.ai/agents/agents-planner/ai.koog.agents.planner.llm/-simple-l-l-m-planner/index.html)
  僅在最一開始產生一次計畫，接著遵循該計畫直至完成。
  若要納入重新規劃功能，請繼承 `SimpleLLMPlanner` 並覆寫 `assessPlan` 方法，
  指出代理何時應該重新規劃。
- [SimpleLLMWithCriticPlanner](https://api.koog.ai/agents/agents-planner/ai.koog.agents.planner.llm/-simple-l-l-m-with-critic-planner/index.html)
  實作了 `assessPlan` 方法，該方法會透過 LLM 請求使用 LLM 來檢查計畫的有效性，
  並評估代理是否應該重新規劃。

下列範例示範如何使用 `SimpleLLMPlanner` 建立簡易的規劃器代理：

=== "Kotlin"

    <!--- INCLUDE
    import ai.koog.agents.core.agent.config.AIAgentConfig
    import ai.koog.agents.core.planner.AIAgentPlannerStrategy
    import ai.koog.agents.core.planner.PlannerAIAgent
    import ai.koog.agents.planner.llm.SimpleLLMPlanner
    import ai.koog.prompt.dsl.prompt
    import ai.koog.prompt.executor.clients.openai.OpenAIModels
    import ai.koog.prompt.executor.llms.all.simpleOpenAIExecutor
    import kotlinx.coroutines.runBlocking
    -->
    ```kotlin
    // 建立規劃器
    val planner = SimpleLLMPlanner()

    // 將其包裝在規劃器策略中
    val strategy = AIAgentPlannerStrategy(
        name = "simple-planner",
        planner = planner
    )

    // 設定代理
    val agentConfig = AIAgentConfig(
        prompt = prompt("planner") {
            system("You are a helpful planning assistant.")
        },
        model = OpenAIModels.Chat.GPT4o,
        maxAgentIterations = 50
    )

    // 建立規劃器代理
    val agent = PlannerAIAgent(
        promptExecutor = simpleOpenAIExecutor(System.getenv("OPENAI_API_KEY")),
        strategy = strategy,
        agentConfig = agentConfig
    )

    suspend fun main() {
        // 執行帶有任務的代理
        val result = agent.run("Create a plan to organize a team meeting")
        println(result)
    }
    ```
    <!--- KNIT example-llm-based-planners-01.kt -->

=== "Java"

    <!--- INCLUDE
    import ai.koog.agents.core.agent.AIAgent;
    import ai.koog.agents.core.planner.AIAgentPlannerStrategy;
    import ai.koog.agents.planner.Planners;
    import ai.koog.prompt.executor.clients.openai.OpenAIModels;
    import ai.koog.prompt.executor.model.PromptExecutor;
    class exampleLLMBasedPlanner01 {
        public static void main(String[] args) {
    -->
    <!--- SUFFIX
        }
    }
    -->
    ```java
    // 使用基於 LLM 的規劃器建立規劃器策略
    AIAgentPlannerStrategy<String, String> strategy =
        Planners.llmBased("simple-planner")
            .build();

    // 建立 OpenAI 執行器
    var promptExecutor = PromptExecutor.builder()
        .openAI("OPENAI_API_KEY")
        .build();

    // 使用 AIAgent builder 建立規劃器代理
    AIAgent<String, String> agent = AIAgent.builder()
        .plannerStrategy(strategy)
        .promptExecutor(promptExecutor)
        .llmModel(OpenAIModels.Chat.GPT4o)
        .systemPrompt("You are a helpful planning assistant.")
        .maxIterations(50)
        .build();

    // 執行帶有任務的代理
    String result = agent.run("Create a plan to organize a team meeting");
    System.out.println(result);
    ```
     <!--- KNIT exampleLLMBasedPlannerJava01.java -->

## 後續步驟 {id="next-steps"}

- 深入了解 [GOAP 代理](goap-agents.md)