# Langfuse 익스포터

Koog는 관측 가능성(observability) 데이터의 개방형 표준인 [OpenTelemetry](https://opentelemetry.io/)를 사용하여 에이전트 트레이스를 내보냅니다.
이러한 트레이스를 [Langfuse](https://langfuse.com/)로 전송하기 위해 Koog에는 별도의 수동 계측(manual instrumentation)이 필요 없는 내장 OpenTelemetry 익스포터가 포함되어 있습니다.

연결이 완료되면 Langfuse의 [OpenTelemetry 지원](https://langfuse.com/integrations/native/opentelemetry)을 통해 에이전트가 LLM, 도구, 외부 API와 상호 작용하는 방식을 시각화하고 분석하며 디버깅할 수 있습니다.

---

## 설정 방법 {id="setup-instructions"}

1. [설치 가이드](https://langfuse.com/docs/get-started#create-new-project-in-langfuse)를 참조하여 Langfuse 프로젝트를 생성합니다.
2. [Organization Settings > API Keys](https://langfuse.com/faq/all/where-are-langfuse-api-keys)에서 `public key`와 `secret key`를 가져옵니다.
3. [`addLangfuseExporter()`](api:agents-features-opentelemetry::ai.koog.agents.features.opentelemetry.integration.langfuse.addLangfuseExporter)의 매개변수로 전달하거나 환경 변수를 통해 host, public key, secret key를 제공합니다:

```bash
   export LANGFUSE_HOST="https://cloud.langfuse.com"
   export LANGFUSE_PUBLIC_KEY="<your-public-key>"
   export LANGFUSE_SECRET_KEY="<your-secret-key>"
```
<!--- KNIT example-langfuse-exporter-01.txt -->

## 구성 {id="configuration"}

**OpenTelemetry 기능**을 설치하고 [`addLangfuseExporter()`](api:agents-features-opentelemetry::ai.koog.agents.features.opentelemetry.integration.langfuse.addLangfuseExporter)를 호출하여 Langfuse 내보내기를 활성화합니다.

### 기본 예제 {id="basic-example"}

=== "Kotlin"

    <!--- INCLUDE
    import ai.koog.agents.core.agent.AIAgent
    import ai.koog.agents.features.opentelemetry.feature.OpenTelemetry
    import ai.koog.agents.features.opentelemetry.integration.langfuse.addLangfuseExporter
    import ai.koog.prompt.executor.clients.openai.OpenAIModels
    import ai.koog.prompt.executor.llms.all.simpleOpenAIExecutor
    import kotlinx.coroutines.runBlocking
    val promptExecutor = simpleOpenAIExecutor("openai-api-key")
    -->
    ```kotlin
    fun main() = runBlocking {
        val agent = AIAgent(
            promptExecutor = promptExecutor,
            llmModel = OpenAIModels.Chat.GPT4oMini,
            systemPrompt = "You are a code assistant. Provide concise code examples."
        ) {
            install(OpenTelemetry) {
                addLangfuseExporter()
            }
        }
    
        println("Running agent with Langfuse tracing")
    
        val result = agent.run("Tell me a joke about programming")
        println("Result: $result\nSee traces on the Langfuse instance")
    }
    ```
    <!--- KNIT example-langfuse-exporter-01.kt -->

=== "Java"

    <!--- INCLUDE
    import ai.koog.agents.core.agent.AIAgent;
    import ai.koog.agents.features.opentelemetry.feature.OpenTelemetry;
    import ai.koog.agents.features.opentelemetry.integration.langfuse.LangfuseKt;
    import ai.koog.prompt.executor.clients.openai.OpenAIModels;
    import ai.koog.prompt.executor.model.PromptExecutor;
    public class exampleLangfuseExporterJava01 {
        static PromptExecutor promptExecutor = PromptExecutor.builder()
            .openAI("openai-api-key")
            .build();
    -->
    <!--- SUFFIX
    }
    -->
    ```java
    public static void main(String[] args) {
        var agent = AIAgent.builder()
            .promptExecutor(promptExecutor)
            .llmModel(OpenAIModels.Chat.GPT4oMini)
            .systemPrompt("You are a code assistant. Provide concise code examples.")
            .install(OpenTelemetry.Feature, config ->
                LangfuseKt.addLangfuseExporter(config)
            )
            .build();

        System.out.println("Running agent with Langfuse tracing");

        var result = agent.run("Tell me a joke about programming");
        System.out.println("Result: " + result + "\nSee traces on the Langfuse instance");
    }
    ```
    <!--- KNIT exampleLangfuseExporterJava01.java -->

## 트레이스 속성 {id="trace-attributes"}

Koog가 에이전트 활동을 Langfuse로 전송할 때, LLM 호출이나 도구 실행과 같은 개별 작업 기록인 일련의 *스팬(span)* 형태로 전송합니다. 관련된 스팬들은 처음부터 끝까지의 완전한 에이전트 실행을 나타내는 하나의 *트레이스(trace)*로 그룹화됩니다.

[`addLangfuseExporter()`](api:agents-features-opentelemetry::ai.koog.agents.features.opentelemetry.integration.langfuse.addLangfuseExporter)는 각 트레이스의 루트에 첨부되는 키-값 쌍의 목록인 `traceAttributes` 매개변수를 받습니다. 이를 통해 세션, 환경, 태그와 같은 Langfuse 고유 기능을 활성화하여 Langfuse UI에서 트레이스를 쉽게 필터링하고 그룹화할 수 있습니다.

지원되는 전체 속성 목록은 [Langfuse OpenTelemetry 문서](https://langfuse.com/integrations/native/opentelemetry#trace-level-attributes)를 참조하세요.

주로 사용되는 공통 속성:

- **Session ID** (`langfuse.session.id`): 집계된 메트릭, 비용 분석 및 채점을 위해 관련 트레이스를 그룹화합니다.
- **Environment** (`langfuse.environment`): 프로덕션 트레이스를 개발 및 스테이징 환경과 격리합니다.
- **Tags** (`langfuse.trace.tags`): 기능 이름, 실험 ID 또는 고객 세그먼트 등으로 트레이스에 라벨을 지정합니다(문자열 배열).

### 세션 및 태그 사용 예제 {id="example-with-session-and-tags"}

=== "Kotlin"

    <!--- INCLUDE
    import ai.koog.agents.core.agent.AIAgent
    import ai.koog.agents.features.opentelemetry.attribute.CustomAttribute
    import ai.koog.agents.features.opentelemetry.feature.OpenTelemetry
    import ai.koog.agents.features.opentelemetry.integration.langfuse.addLangfuseExporter
    import ai.koog.prompt.executor.clients.openai.OpenAIModels
    import ai.koog.prompt.executor.llms.all.simpleOpenAIExecutor
    import kotlinx.coroutines.runBlocking
    import java.util.UUID
    val promptExecutor = simpleOpenAIExecutor("openai-api-key")
    -->
    ```kotlin
    fun main() = runBlocking {
        val sessionId = UUID.randomUUID().toString()
    
        val agent = AIAgent(
            promptExecutor = promptExecutor,
            llmModel = OpenAIModels.Chat.GPT4oMini,
            systemPrompt = "You are a helpful assistant."
        ) {
            install(OpenTelemetry) {
                addLangfuseExporter(
                    traceAttributes = listOf(
                        CustomAttribute("langfuse.session.id", sessionId),
                        CustomAttribute("langfuse.trace.tags", listOf("chat", "kotlin", "production"))
                    )
                )
            }
        }
    
        println("Running agent with Langfuse tracing")

        // 동일한 세션 ID를 가진 여러 실행은 Langfuse에서 함께 그룹화됩니다
        agent.run("What is Kotlin?")
        agent.run("Show me a coroutine example")
    }
    ```
    <!--- KNIT example-langfuse-exporter-02.kt -->

=== "Java"

    !!! note
        기반 Kotlin 함수가 값 클래스(value class)인 [`kotlin.time.Duration`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.time/-duration/) 매개변수를 포함하고 있어, 해당 매개변수 뒤에 오는 매개변수를 포함한 모든 오버로드에서 JVM 이름 맹글링(JVM-name mangling)이 발생하기 때문에 Java에서 `traceAttributes`를 설정하는 것은 현재 지원되지 않습니다. `traceAttributes`가 필요한 경우 위의 Kotlin 예제를 사용하세요.

## 추적되는 항목 {id="what-gets-traced"}

Langfuse 익스포터는 Koog의 일반 OpenTelemetry 연동과 동일한 활동을 캡처합니다.
또한 Langfuse에서 [에이전트 그래프(Agent Graphs)](https://langfuse.com/docs/observability/features/agent-graphs)를 표시하는 데 필요한 스팬 속성도 캡처합니다.

캡처되는 스팬의 전체 목록 및 LLM 프롬프트와 응답 내용을 포함하는 방법은 [추적되는 항목](index.md#what-gets-traced)을 참조하세요.

Langfuse에서 시각화하면 트레이스가 다음과 같이 표시됩니다:
![Langfuse traces](../../img/opentelemetry-langfuse-exporter-light.png#only-light)
![Langfuse traces](../../img/opentelemetry-langfuse-exporter-dark.png#only-dark)

Langfuse OpenTelemetry 추적에 대한 자세한 내용은 다음을 참조하세요:  
[Langfuse OpenTelemetry 문서](https://langfuse.com/integrations/native/opentelemetry#opentelemetry-endpoint).

### Langfuse v4 {id="langfuse-v4"}

Langfuse v4는 관찰(observation) 중심입니다. 필터링 및 평가는 관찰 단위로 실행되며, 실행(run)의 요청과 응답은 트레이스의 루트 관찰에서 읽어옵니다. 익스포터는 추가 설정 없이도 이 데이터 모델을 지원합니다:

- 모든 요청에는 `x-langfuse-ingestion-version: 4` 헤더가 포함되므로, Langfuse는 지연이 발생하는 기존 레거시 경로 대신 실시간 v4 경로로 스팬을 처리합니다. 이전 버전의 자체 호스팅(self-hosted) Langfuse는 이 헤더를 무시합니다.
- 각 트레이스의 루트 관찰(`create_agent` 스팬)은 전체 실행의 입력과 출력을 `langfuse.observation.input` 및 `langfuse.observation.output`으로 전달하므로 루트를 대상으로 하는 관찰 수준의 평가자(evaluator)가 데이터를 읽을 수 있습니다. 두 값 모두 `gen_ai.prompt` 및 `gen_ai.completion`과 동일한 메시지 형태를 사용합니다.
- 모든 노드 및 서브그래프 관찰은 자체적으로 Langfuse가 읽지 못하는 Koog 전용 `koog.node.*` 및 `koog.subgraph.*` 속성에서 복사된 입력과 출력을 `langfuse.observation.input` 및 `langfuse.observation.output`으로 전달합니다. 상세(verbose) 모드가 켜져 있지 않으면 이 값들은 마스킹됩니다.
- 모든 관찰은 해당 에이전트 실행의 세션으로 확인(resolve)됩니다. Langfuse는 부모로부터 상속받지 않고 각 관찰의 세션을 개별적으로 확인합니다. Koog 스팬은 GenAI 시맨틱 규약(semantic conventions)에서 정의된 모든 위치에 실행 ID로 설정된 `gen_ai.conversation.id`를 전달하지만, 여기에는 `create_agent`가 제외되므로 익스포터는 대신 해당 루트 관찰에 `langfuse.session.id`를 설정합니다. `langfuse.session.id` 트레이스 속성은 모든 관찰에서 실행 ID보다 우선 적용(override)됩니다.

결과를 확인할 때 알아두면 좋은 두 가지 Langfuse 규약은 다음과 같습니다:

- Langfuse는 집계된 에이전트 사용량이 중복 계산되지 않도록 모든 `invoke_agent` 관찰에서 모델(model), 사용량(usage), 비용(cost)을 무시합니다. 실행의 토큰 수와 비용은 `chat` 생성(generation)에서 읽어옵니다.
- 트레이스 이름은 기본적으로 루트 관찰의 이름인 `create_agent <agent id>`로 대체(fallback)됩니다. 이를 재정의(override)하려면 `langfuse.trace.name` 트레이스 속성을 전달하세요.

---

## 문제 해결 {id="troubleshooting"}

- **트레이스가 없음**: `LANGFUSE_HOST`, `LANGFUSE_PUBLIC_KEY`, `LANGFUSE_SECRET_KEY`가 설정되어 있는지, 그리고 키 쌍이 올바른 프로젝트에 속해 있는지 확인하세요.
- **연결 문제**: 자체 호스팅(self-hosted) Langfuse를 실행 중인 경우, 사용 중인 환경에서 `LANGFUSE_HOST`에 접근 가능한지 확인하세요.

일반적인 문제 해결 방법은 [문제 해결](index.md#troubleshooting)을 참조하세요.