# OpenTelemetry 지원

이 페이지에서는 AI 에이전트를 추적(tracing)하고 모니터링하기 위해 Koog 에이전트 프레임워크에서 제공하는 OpenTelemetry 지원에 대해 자세히 설명합니다.

## 개요 {id="overview"}

OpenTelemetry는 애플리케이션에서 텔레메트리 데이터(트레이스)를 생성, 수집 및 내보내기 위한 도구를 제공하는 관측 가능성(observability) 프레임워크입니다. Koog OpenTelemetry 기능을 사용하면 AI 에이전트를 계측(instrumentation)하여 다음과 같은 작업에 도움이 되는 텔레메트리 데이터를 수집할 수 있습니다.

- 에이전트 성능 및 동작 모니터링
- 복잡한 에이전트 워크플로의 문제 디버깅
- 에이전트 실행 흐름 시각화
- LLM 호출 및 도구 사용 추적
- 에이전트 동작 패턴 분석

## OpenTelemetry 핵심 개념 {id="key-opentelemetry-concepts"}

- **Spans(스팬)**: 스팬은 분산 트레이스 내에서 작업 또는 연산의 개별 단위를 나타냅니다. 에이전트 실행, 함수 호출, LLM 호출 또는 도구 호출과 같은 애플리케이션 내 특정 작업의 시작과 끝을 나타냅니다.
- **Attributes(속성)**: 속성은 스팬과 같은 텔레메트리 관련 항목에 대한 메타데이터를 제공합니다. 키-값 쌍으로 표현됩니다.
- **Events(이벤트)**: 이벤트는 스팬의 수명 주기 동안 발생한 주목할 만한 특정 시점(스팬 관련 이벤트)을 나타냅니다.
- **Exporters(익스포터)**: 익스포터는 수집된 텔레메트리 데이터를 다양한 백엔드 또는 대상으로 전송하는 역할을 담당하는 컴포넌트입니다.
- **Collectors(컬렉터)**: 컬렉터는 텔레메트리 데이터를 수신, 처리 및 내보냅니다. 애플리케이션과 관측 가능성 백엔드 사이에서 중개자 역할을 합니다.
- **Samplers(샘플러)**: 샘플러는 샘플링 전략을 기반으로 트레이스를 기록할지 여부를 결정합니다. 텔레메트리 데이터의 양을 관리하는 데 사용됩니다.
- **Resources(리소스)**: 리소스는 텔레메트리 데이터를 생성하는 엔터티를 나타냅니다. 리소스에 대한 정보를 제공하는 키-값 쌍인 리소스 속성으로 식별됩니다.

Koog의 OpenTelemetry 기능은 다음과 같은 다양한 에이전트 이벤트에 대해 스팬을 자동으로 생성합니다.

- 에이전트 실행 시작 및 종료
- 노드 실행
- LLM 호출
- 도구 호출

## 설치 {id="installation"}

Koog에서 OpenTelemetry를 사용하려면 에이전트에 OpenTelemetry 기능을 추가하세요.

=== "Kotlin"

    <!--- INCLUDE
    import ai.koog.agents.core.agent.AIAgent
    import ai.koog.agents.features.opentelemetry.feature.OpenTelemetry
    import ai.koog.prompt.executor.clients.openai.OpenAIModels
    import ai.koog.prompt.executor.llms.all.simpleOpenAIExecutor
    val promptExecutor = simpleOpenAIExecutor("openai-api-key")
    -->
    ```kotlin
    val agent = AIAgent(
        promptExecutor = promptExecutor,
        llmModel = OpenAIModels.Chat.GPT4o,
        systemPrompt = "You are a helpful assistant.",
        installFeatures = {
            install(OpenTelemetry) {
                // 여기에 설정 옵션 작성
            }
        }
    )
    ```
    <!--- KNIT example-opentelemetry-support-01.kt -->

=== "Java"

    <!--- INCLUDE
    import ai.koog.agents.core.agent.AIAgent;
    import ai.koog.agents.features.opentelemetry.feature.OpenTelemetry;
    import ai.koog.prompt.executor.clients.openai.OpenAIModels;
    import ai.koog.prompt.executor.model.PromptExecutor;
    public class exampleOpentelemetrySupportJava01 {
        public static void main(String[] args) {
            var promptExecutor = PromptExecutor.builder()
                .openAI("openai-api-key")
                .build();
    -->
    <!--- SUFFIX
        }
    }
    -->
    ```java
    var agent = AIAgent.builder()
        .promptExecutor(promptExecutor)
        .llmModel(OpenAIModels.Chat.GPT4o)
        .systemPrompt("You are a helpful assistant.")
        .install(OpenTelemetry.Feature, config -> {
            // 여기에 설정 옵션 작성
        })
        .build();
    ```
    <!--- KNIT exampleOpentelemetrySupportJava01.java -->

## 설정 {id="configuration"}

### 기본 설정 {id="basic-configuration"}

에이전트에서 OpenTelemetry 기능을 구성할 때 설정하는 사용 가능한 프로퍼티 전체 목록은 다음과 같습니다.

| 이름 | 데이터 타입 | 기본값 | 설명 |
|------------------|-----------|------------------------------|------------------------------------------------------------------------------|
| `serviceName`    | `String`  | `ai.koog`                    | 계측 대상 서비스의 이름입니다. |
| `serviceVersion` | `String`  | 현재 Koog 라이브러리 버전 | 계측 대상 서비스의 버전입니다. |
| `isVerbose`      | `Boolean` | `false`                      | OpenTelemetry 구성 디버깅을 위한 상세(verbose) 로깅 활성화 여부입니다. |
| `tracer`         | `Tracer`  |                              | 스팬을 생성하는 데 사용되는 OpenTelemetry tracer 인스턴스입니다. |

!!! note
`tracer` 프로퍼티는 접근 가능한 public 프로퍼티이지만, 사용자가 제공한 익스포터 및 리소스 속성을 기반으로 자동 구성됩니다.

`OpenTelemetryConfig` 클래스에는 다양한 설정 항목과 관련된 동작을 나타내는 메서드도 포함되어 있습니다. 다음은 기본 설정 항목으로 OpenTelemetry 기능을 설치하는 예시입니다.

=== "Kotlin"

    <!--- INCLUDE
    import ai.koog.agents.core.agent.AIAgent
    import ai.koog.agents.features.opentelemetry.feature.OpenTelemetry
    import ai.koog.prompt.executor.clients.openai.OpenAIModels
    import ai.koog.prompt.executor.llms.all.simpleOpenAIExecutor
    import io.opentelemetry.exporter.logging.LoggingSpanExporter
    val promptExecutor = simpleOpenAIExecutor("openai-api-key")
    val agent = AIAgent(
        promptExecutor = promptExecutor,
        llmModel = OpenAIModels.Chat.GPT4o,
        systemPrompt = "You are a helpful assistant."
    ) {
    -->
    <!--- SUFFIX
    }
    -->
    ```kotlin
    install(OpenTelemetry) {
        // 서비스 설정 지정
        setServiceInfo("my-agent-service", "1.0.0")
        
        // Logging 익스포터 추가
        addSpanExporter(LoggingSpanExporter.create())
    }
    ```
    <!--- KNIT example-opentelemetry-support-02.kt -->

=== "Java"

    <!--- INCLUDE
    import ai.koog.agents.core.agent.AIAgent;
    import ai.koog.agents.features.opentelemetry.feature.OpenTelemetry;
    import ai.koog.prompt.executor.clients.openai.OpenAIModels;
    import ai.koog.prompt.executor.model.PromptExecutor;
    import io.opentelemetry.exporter.logging.LoggingSpanExporter;
    public class exampleOpentelemetrySupportJava02 {
        public static void main(String[] args) {
            var promptExecutor = PromptExecutor.builder()
                .openAI("openai-api-key")
                .build();
            
            var agent = AIAgent.builder()
                .promptExecutor(promptExecutor)
                .llmModel(OpenAIModels.Chat.GPT4o)
                .systemPrompt("You are a helpful assistant.")
                .
    -->
    <!--- SUFFIX
                .build();
        }
    }
    -->
    ```java
    install(OpenTelemetry.Feature, config -> {
        // 서비스 설정 지정
        config.setServiceInfo("my-agent-service", "1.0.0");

        // Logging 익스포터 추가
        config.addSpanExporter(LoggingSpanExporter.create());
    })
    ```
    <!--- KNIT exampleOpentelemetrySupportJava02.java -->

사용 가능한 메서드에 대한 자세한 내용은 아래 섹션을 참조하세요.

#### setServiceInfo {id="setserviceinfo"}

이름과 버전을 포함한 서비스 정보를 설정합니다. 다음 인수를 받습니다.

| 이름 | 데이터 타입 | 필수 여부 | 기본값 | 설명 |
|--------------------|-----------|----------|---------------|-------------------------------------------------------------|
| `serviceName`      | String    | 예 | | 계측 대상 서비스의 이름입니다. |
| `serviceVersion`   | String    | 예 | | 계측 대상 서비스의 버전입니다. |

#### addSpanExporter {id="addspanexporter"}

외부 시스템으로 텔레메트리 데이터를 전송하기 위한 스팬 익스포터를 추가합니다. 다음 인수를 받습니다.

| 이름 | 데이터 타입 | 필수 여부 | 기본값 | 설명 |
|------------|----------------|----------|---------------|-------------------------------------------------------------------------------|
| `exporter` | `SpanExporter` | 예 | | 커스텀 스팬 익스포터 목록에 추가할 `SpanExporter` 인스턴스입니다. |

Kotlin SDK(`io.opentelemetry.kotlin.tracing.export.SpanExporter`)와 Java SDK(`io.opentelemetry.sdk.trace.export.SpanExporter`) 익스포터가 모두 지원됩니다. Java SDK 익스포터는 호환성 브리지를 통해 자동으로 변환됩니다.

익스포터는 프로덕션 환경에서 OpenTelemetry가 권장하는 기본 방식인 `batchSpanProcessor` 뒤에 등록됩니다. 스팬은 버퍼링되어 워커 스레드에서 플러시되므로 스팬이 종료될 때 에이전트가 네트워크 I/O로 인해 블로킹되지 않습니다. 프로세서를 완전히 제어해야 하는 경우(커스텀 일괄 처리 매개변수, 테스트용 단순 프로세서 또는 복합 프로세서 등)에는 [`addSpanProcessor`](#addspanprocessor)를 대신 사용하세요.

#### addSpanProcessor {id="addspanprocessor"}

[`addSpanExporter`](#addspanexporter)에서 수행하는 `batchSpanProcessor` 래핑을 거치지 않고 `SpanProcessor`를 직접 등록합니다. 팩토리는 `batchSpanProcessor`, `simpleSpanProcessor`, `compositeSpanProcessor`를 제공하는 SDK의 `TraceExportConfigDsl` 스코프 내에서 실행됩니다. 다음 인수를 받습니다.

| 이름 | 데이터 타입 | 필수 여부 | 기본값 | 설명 |
|-----------|------------------------------------------|----------|---------------|--------------------------------------------------------------------------|
| `factory` | `TraceExportConfigDsl.() -> SpanProcessor` | 예 | | 등록할 `SpanProcessor`를 반환하는 람다입니다. |

다음과 같은 경우에 사용합니다.

- 커스텀 일괄 처리 매개변수를 원하는 경우: `addSpanProcessor { batchSpanProcessor(exporter, scheduleDelayMs = 500) }`.
- 스팬이 동기식으로 플러시되도록 하려는 경우(테스트에 유용): `addSpanProcessor { simpleSpanProcessor(exporter) }`.
- 한 번에 여러 프로세서로 팬아웃하려는 경우: `addSpanProcessor { compositeSpanProcessor(p1, p2) }`.

Java SDK 익스포터의 경우 먼저 호환성 패키지의 `toOtelKotlinSpanExporter()`로 래핑해야 합니다.

#### addResourceAttributes {id="addresourceattributes"}

서비스에 대한 추가 컨텍스트를 제공하기 위해 리소스 속성을 추가합니다. 다음 인수를 받습니다.

| 이름 | 데이터 타입 | 필수 여부 | 기본값 | 설명 |
|--------------|--------------------|----------|---------------|------------------------------------------------------------------------|
| `attributes` | `Map<String, Any>` | 예 | | 서비스에 대한 추가 세부 정보를 제공하는 키-값 쌍입니다. 지원되는 값 타입: `String`, `Long`, `Double`, `Boolean`. |

#### setVerbose {id="setverbose"}

상세 로깅을 활성화하거나 비활성화합니다. 다음 인수를 받습니다.

| 이름 | 데이터 타입 | 필수 여부 | 기본값 | 설명 |
|-----------|-----------|----------|---------------|-----------------------------------------------------------------|
| `verbose` | `Boolean` | 예 | `false` | true인 경우 애플리케이션이 더 상세한 텔레메트리 데이터를 수집합니다. |

!!! note

    보안상의 이유로 OpenTelemetry 스팬의 일부 콘텐츠는 기본적으로 마스킹됩니다. 예를 들어 LLM 메시지는 실제 메시지 내용 대신 `HIDDEN:non-empty`로 마스킹됩니다. 전체 콘텐츠를 확인하려면 `verbose` 인수 값을 `true`로 설정하세요.

#### addMetricExporter {id="addmetricexporter"}

외부 시스템으로 메트릭 데이터를 전송하기 위한 메트릭 익스포터를 추가합니다. 다음 인수를 받습니다.

| 이름 | 데이터 타입 | 필수 여부 | 기본값 | 설명 |
|-----------------|------------------|----------|---------------|------------------------------------------------------------------------------|
| `exporter`      | `MetricExporter` | 예 | | 주기적 메트릭 리더에 등록할 `MetricExporter` 인스턴스입니다. |
| `meterInterval` | `Duration`       | 아니요 | `1s` | 메트릭 읽기 주기 간격입니다. `java.time.Duration`으로도 지정할 수 있습니다. |

메트릭 익스포터가 등록되지 않은 경우 메트릭은 비활성화됩니다. 메트릭은 Java OpenTelemetry SDK를 기반으로 하는 JVM 전용 기능입니다. Kotlin Multiplatform SDK 0.2.0에는 아직 메트릭 API가 제공되지 않습니다.

#### addMetricFilter {id="addmetricfilter"}

특정 메트릭 인스트루먼트에 대해 보고되는 속성 키를 제한합니다. 목록에 없는 모든 속성을 삭제하는 OpenTelemetry `View`를 설치합니다. 다음 인수를 받습니다.

| 이름 | 데이터 타입 | 필수 여부 | 기본값 | 설명 |
|-----------------|---------------|----------|---------------|-------------------------------------------------------------|
| `metricName`    | `String`      | 예 | | 필터를 적용할 메트릭 인스트루먼트의 이름입니다. |
| `keysToRetain`  | `Set<String>` | 예 | | 이 메트릭에 대해 유지할 속성 키 목록입니다. |

이를 사용하면 메트릭 자체를 내보내면서도 카디널리티가 높은 속성(예: 요청 식별자)으로 인해 메트릭 백엔드에 부하가 발생하는 것을 방지할 수 있습니다.

### 고급 설정 {id="advanced-configuration"}

더 고급 설정의 경우, 리소스 속성을 커스터마이즈하여 텔레메트리 데이터를 생성하는 프로세스에 대한 정보를 추가할 수도 있습니다.

=== "Kotlin"

    <!--- INCLUDE
    import ai.koog.agents.core.agent.AIAgent
    import ai.koog.agents.features.opentelemetry.feature.OpenTelemetry
    import ai.koog.prompt.executor.clients.openai.OpenAIModels
    import ai.koog.prompt.executor.llms.all.simpleOpenAIExecutor
    import io.opentelemetry.exporter.logging.LoggingSpanExporter
    val promptExecutor = simpleOpenAIExecutor("openai-api-key")
    val agent = AIAgent(
        promptExecutor = promptExecutor,
        llmModel = OpenAIModels.Chat.GPT4o,
        systemPrompt = "You are a helpful assistant."
    ) {
    -->
    <!--- SUFFIX
    }
    -->
    ```kotlin
    install(OpenTelemetry) {
        // 서비스 설정 지정
        setServiceInfo("my-agent-service", "1.0.0")
        
        // Logging 익스포터 추가
        addSpanExporter(LoggingSpanExporter.create())
    
        // 리소스 속성 추가
        addResourceAttributes(mapOf(
            "custom.attribute" to "custom-value")
        )
    }
    ```
    <!--- KNIT example-opentelemetry-support-03.kt -->

=== "Java"

    <!--- INCLUDE
    import ai.koog.agents.core.agent.AIAgent;
    import ai.koog.agents.features.opentelemetry.feature.OpenTelemetry;
    import ai.koog.prompt.executor.clients.openai.OpenAIModels;
    import ai.koog.prompt.executor.model.PromptExecutor;
    import io.opentelemetry.exporter.logging.LoggingSpanExporter;
    import java.util.Map;
    public class exampleOpentelemetrySupportJava03 {
        public static void main(String[] args) {
            var promptExecutor = PromptExecutor.builder()
                .openAI("openai-api-key")
                .build();
            var agent = AIAgent.builder()
                .promptExecutor(promptExecutor)
                .llmModel(OpenAIModels.Chat.GPT4o)
                .systemPrompt("You are a helpful assistant.")
                .
    -->
    <!--- SUFFIX
                .build();
        }
    }
    -->
    ```java
    install(OpenTelemetry.Feature, config -> {
        // 서비스 설정 지정
        config.setServiceInfo("my-agent-service", "1.0.0");

        // Logging 익스포터 추가
        config.addSpanExporter(LoggingSpanExporter.create());

        // 리소스 속성 추가
        config.addResourceAttributes(Map.of(
            "custom.attribute", "custom-value"
        ));
    })
    ```
    <!--- KNIT exampleOpentelemetrySupportJava03.java -->

#### 리소스 속성 {id="resource-attributes"}

리소스 속성은 텔레메트리 데이터를 생성하는 프로세스에 대한 추가 정보를 나타냅니다. Koog에는 기본적으로 설정되는 리소스 속성 세트가 포함되어 있습니다.

- `service.name`
- `service.version`
- `service.instance.time`
- `os.type`
- `os.version`
- `os.arch`

`service.name` 속성의 기본값은 `ai.koog`이며, 기본 `service.version` 값은 현재 사용 중인 Koog 라이브러리 버전입니다.

기본 리소스 속성 외에도 커스텀 속성을 추가할 수 있습니다. Koog의 OpenTelemetry 구성에 커스텀 속성을 추가하려면 키와 값을 인수로 받는 `addResourceAttributes()` 메서드를 사용하세요.

=== "Kotlin"

    <!--- INCLUDE
    import ai.koog.agents.core.agent.AIAgent
    import ai.koog.agents.features.opentelemetry.feature.OpenTelemetry
    import ai.koog.prompt.executor.clients.openai.OpenAIModels
    import ai.koog.prompt.executor.llms.all.simpleOpenAIExecutor
    val promptExecutor = simpleOpenAIExecutor("openai-api-key")
    val agent = AIAgent(
        promptExecutor = promptExecutor,
        llmModel = OpenAIModels.Chat.GPT4o,
        systemPrompt = "You are a helpful assistant.",
        installFeatures = {
            install(OpenTelemetry) {
    -->
    <!--- SUFFIX
            }
        }
    )
    -->
    ```kotlin
    addResourceAttributes(mapOf(
        "custom.attribute" to "custom-value")
    )
    ```
    <!--- KNIT example-opentelemetry-support-04.kt -->

=== "Java"

    <!--- INCLUDE
    import ai.koog.agents.core.agent.AIAgent;
    import ai.koog.agents.features.opentelemetry.feature.OpenTelemetry;
    import ai.koog.prompt.executor.clients.openai.OpenAIModels;
    import ai.koog.prompt.executor.model.PromptExecutor;
    import java.util.Map;
    public class exampleOpentelemetrySupportJava04 {
        public static void main(String[] args) {
            var promptExecutor = PromptExecutor.builder()
                .openAI("openai-api-key")
                .build();
            var agent = AIAgent.builder()
                .promptExecutor(promptExecutor)
                .llmModel(OpenAIModels.Chat.GPT4o)
                .systemPrompt("You are a helpful assistant.")
                .install(OpenTelemetry.Feature, config -> {
    -->
    <!--- SUFFIX
                })
                .build();
        }
    }
    -->
    ```java
    config.addResourceAttributes(Map.of(
        "custom.attribute", "custom-value"
    ));
    ```
    <!--- KNIT exampleOpentelemetrySupportJava04.java -->

## 추적 대상 {id="what-gets-traced"}

OpenTelemetry 기능은 다음과 같은 에이전트 활동을 캡처합니다.

- **에이전트 라이프사이클 이벤트**: 에이전트 시작, 중지, 오류
- **LLM 상호작용**: 프롬프트, 응답, 토큰 사용량, 지연 시간, 실패(LLM 호출에서 예외가 발생하면 스팬에 `ERROR` 상태 및 `error.type`이 표시됨)
- **도구 호출**: 도구 호출에 대한 실행 트레이스
- **시스템 컨텍스트**: 모델 이름, 환경, Koog 버전 등의 메타데이터

기본적으로 민감한 데이터의 노출을 방지하기 위해 내보낸 스팬에서 LLM 프롬프트 및 응답 내용이 마스킹됩니다. 전체 내용을 포함하려면 [`setVerbose(true)`](#setverbose)를 호출하세요.

개별 스팬 유형 및 속성에 대한 자세한 분류는 [스팬 유형 및 속성](#span-types-and-attributes)을 참조하세요.

## 스팬 유형 및 속성 {id="span-types-and-attributes"}

OpenTelemetry 기능은 에이전트의 다양한 작업을 추적하기 위해 여러 유형의 스팬을 자동으로 생성합니다.

- **CreateAgentSpan**: 에이전트를 실행할 때 생성되며, 에이전트가 종료되거나 프로세스가 종료될 때 닫힙니다.
- **InvokeAgentSpan**: 에이전트의 호출을 나타냅니다.
- **StrategySpan**: 에이전트 전략(최상위 실행 흐름)의 실행을 나타냅니다.
- **NodeExecuteSpan**: 에이전트 전략 내 노드의 실행을 나타냅니다. Koog 전용 커스텀 스팬입니다.
- **SubgraphExecuteSpan**: 에이전트 전략 내 서브그래프의 실행을 나타냅니다. Koog 전용 커스텀 스팬입니다.
- **InferenceSpan**: LLM 호출을 나타냅니다.
- **ExecuteToolSpan**: 도구 호출을 나타냅니다.
- **McpClientSpan**: MCP(Model Context Protocol) 클라이언트 작업을 나타냅니다. 이 스팬은 MCP에 대한 OpenTelemetry 시맨틱 컨벤션을 따릅니다.

스팬은 중첩된 계층 구조로 구성됩니다. 스팬 구조의 예는 다음과 같습니다.

```text
CreateAgentSpan
    InvokeAgentSpan
        StrategySpan
            NodeExecuteSpan
                InferenceSpan
            NodeExecuteSpan
                ExecuteToolSpan
            SubgraphExecuteSpan
                NodeExecuteSpan
                    InferenceSpan
```
<!--- KNIT example-opentelemetry-support-01.txt -->

### 스팬 속성 {id="span-attributes"}

스팬 속성은 스팬과 관련된 메타데이터를 제공합니다. 각 스팬은 고유한 속성 세트를 가지며, 일부 스팬에서는 속성이 반복될 수도 있습니다.

Koog는 OpenTelemetry의 [생성형 AI 스팬을 위한 시맨틱 컨벤션(Semantic conventions for generative AI spans)](https://opentelemetry.io/docs/specs/semconv/gen-ai/gen-ai-spans/)을 따르는 사전 정의된 속성 목록을 지원합니다. 예를 들어 컨벤션에서는 일반적으로 스팬의 필수 속성인 `gen_ai.conversation.id`라는 속성을 정의합니다. Koog에서 이 속성의 값은 에이전트 실행을 위한 고유 식별자이며, `agent.run()` 메서드를 호출할 때 자동으로 설정됩니다.

또한 Koog에는 커스텀 Koog 전용 속성도 포함되어 있습니다. 이러한 속성 대부분은 `koog.` 접두사로 구분할 수 있습니다. 사용 가능한 커스텀 속성은 다음과 같습니다.

- `koog.strategy.name`: 에이전트 전략의 이름입니다. 전략은 에이전트의 목적을 설명하는 Koog 관련 엔터티입니다. `StrategySpan` 스팬에서 사용됩니다.
- `koog.node.id`: 실행 중인 노드의 식별자(이름)입니다. `NodeExecuteSpan` 스팬에서 사용됩니다.
- `koog.node.input`: 실행 시작 시 노드에 전달된 입력값입니다. 노드가 시작될 때 `NodeExecuteSpan`에 표시됩니다.
- `koog.node.output`: 완료 시 노드가 생성한 출력값입니다. 노드가 성공적으로 완료되었을 때 `NodeExecuteSpan`에 표시됩니다.
- `koog.subgraph.id`: 실행 중인 서브그래프의 식별자(이름)입니다. `SubgraphExecuteSpan` 스팬에서 사용됩니다.
- `koog.subgraph.input`: 실행 시작 시 서브그래프에 전달된 입력값입니다. 서브그래프가 시작될 때 `SubgraphExecuteSpan`에 표시됩니다.
- `koog.subgraph.output`: 완료 시 서브그래프가 생성한 출력값입니다. 서브그래프가 성공적으로 완료되었을 때 `SubgraphExecuteSpan`에 표시됩니다.
- `koog.moderation.result`: LLM 호출에 대한 조정(moderation) 결과가 있는 경우 JSON으로 인코딩된 결과입니다. 호출에 대해 조정이 수행된 경우에만 `InferenceSpan`에 표시됩니다. OpenTelemetry GenAI 시맨틱 컨벤션에는 조정 속성이 정의되어 있지 않으므로 Koog는 이를 `koog.` 네임스페이스 아래에 게시합니다.

### 메시지 콘텐츠 {id="message-content"}

OpenTelemetry GenAI 시맨틱 컨벤션에 따라 메시지 콘텐츠는 메시지별 이벤트 대신 두 개의 스팬 속성을 통해 `InferenceSpan`에 전달됩니다.

- `gen_ai.input.messages`: 모델로 전송된 메시지(system / user / assistant / tool 역할)의 JSON 배열입니다.
- `gen_ai.output.messages`: 모델이 반환한 메시지의 JSON 배열입니다.

`InvokeAgentSpan`은 전체 실행에 대해 동일한 두 개의 속성을 가집니다. `gen_ai.input.messages`는 실행이 시작될 때 설정된 프롬프트를 유지하고, `gen_ai.output.messages`는 실행을 통해 생성된 어시스턴트 응답을 유지합니다. `gen_ai.usage.input_tokens` 및 `gen_ai.usage.output_tokens` 속성은 해당 응답들의 사용량을 합산합니다.

이전 버전의 Koog에서는 메시지 콘텐츠를 캡처하기 위해 메시지별 OpenTelemetry 이벤트(`gen_ai.system.message`, `gen_ai.user.message`, `gen_ai.assistant.message`, `gen_ai.tool.message`, `gen_ai.choice`)를 방출했습니다. 이러한 이벤트는 OpenTelemetry GenAI 사양에서 제거되었으며 Koog에서도 더 이상 방출되지 않습니다. 인덱싱된 `gen_ai.prompt.{i}.*` / `gen_ai.completion.{i}.*` 형식을 여전히 필요로 하는 백엔드(Langfuse, Weave)는 해당 스팬 어댑터를 통해 이를 계속 수신할 수 있습니다.

## 메트릭 {id="metrics"}

스팬 외에도 OpenTelemetry 기능은 OpenTelemetry의 [GenAI 메트릭을 위한 시맨틱 컨벤션(Semantic conventions for GenAI metrics)](https://opentelemetry.io/docs/specs/semconv/gen-ai/gen-ai-metrics/)을 따르는 메트릭을 내보냅니다. 메트릭은 [addMetricExporter](#addmetricexporter)를 통해 구성된 미터 공급자(meter provider)를 통해 내보내집니다. 등록된 익스포터가 없는 경우 기본적으로 콘솔 `LoggingMetricExporter`가 사용됩니다.

다음 인스트루먼트가 등록됩니다.

| 이름 | 인스트루먼트 | 단위 | 설명 |
|-------------------------------------|------------|---------|-------------------------------------------------------------------------------------------------------------|
| `gen_ai.client.token.usage`         | Histogram  | `{token}` | 각 LLM 호출에 대해 보고되는 토큰 사용량으로, `gen_ai.token.type`(`input`/`output`)에 따라 구분됩니다. |
| `gen_ai.client.operation.duration`  | Histogram  | `s`     | GenAI 작업의 소요 시간입니다(`text_completion`(LLM 호출) 및 `execute_tool`(도구 호출) 모두 해당). |
| `koog.gen_ai.client.tool.call.count`| Counter    | `{call}` | 에이전트가 수행한 도구 호출에 대한 Koog 전용 카운터로, 도구 이름 및 호출 상태로 레이블이 지정됩니다. |

시맨틱 컨벤션의 권장 사항에 따라 명시적인 히스토그램 버킷 경계가 제공됩니다.

- `gen_ai.client.token.usage`: `[1, 4, 16, 64, 256, 1024, 4096, 16384, 65536, 262144, 1048576, 4194304, 16777216, 67108864]`
- `gen_ai.client.operation.duration`: `[0.01, 0.02, 0.04, 0.08, 0.16, 0.32, 0.64, 1.28, 2.56, 5.12, 10.24, 20.48, 40.96, 81.92]`

### gen_ai.provider.name {id="gen_aiprovidername"}

모든 데이터 포인트에는 `gen_ai.provider.name` 속성이 포함됩니다.

- `text_completion` 작업의 경우 값은 LLM 제공자 ID(예: `openai`, `anthropic`)입니다.
- `execute_tool` 작업의 경우 도구 실행이 서드파티 제공자가 아닌 프로세스 내부에서 이루어지므로 값은 `koog`입니다. MCP 도구 실행도 이 값을 유지하며 해당 스팬의 별도 `mcp.*` 속성을 통해 MCP 관련 세부 정보를 표시하므로 도구 메트릭의 카디널리티를 낮게 유지할 수 있습니다.

### error.type {id="errortype"}

`error.type`은 GenAI 시맨틱 컨벤션 요구사항에 따라 실패한 `gen_ai.client.operation.duration` 데이터 포인트에만 설정됩니다. 값은 실패를 유발한 오류의 표준 Java 클래스 이름이므로 예외 계층 구조로 제한되어 메트릭 차원으로 사용하기에 안전합니다.

- `AIAgentError`의 서브클래스 — `execute_tool` 실패 및 도구 유효성 검사 실패 시.
- LLM 클라이언트 또는 에이전트 런타임에서 발생한 모든 `Throwable` — 에이전트 수준의 실패 훅을 통해 드러나는 `text_completion` 실패 시.
- `_OTHER` — 진행 중인 작업이 관련 오류 없이 에이전트 종료 시 플러시될 때의 폴백.

성공한 작업에는 이 속성이 설정되지 않습니다.

### restrictToolNameCardinality {id="restricttoolnamecardinality"}

도구 메트릭에는 `gen_ai.tool.name` 레이블이 지정됩니다. 동적이거나 사용자가 생성한 이름을 가진 도구를 노출하는 경우 도구 이름 카디널리티가 제한 없이 증가할 수 있습니다. 허용 목록(allow-list) 외의 모든 이름을 단일 폴백 값에 매핑하려면 `restrictToolNameCardinality`를 사용하세요.

모든 인스트루먼트 및 속성 키에 적용되는 메트릭별 속성 필터링의 경우 [addMetricFilter](#addmetricfilter)를 사용하세요.

## 익스포터 {id="exporters"}

익스포터는 수집된 텔레메트리 데이터를 OpenTelemetry Collector나 다른 유형의 대상 또는 백엔드 구현으로 전송합니다. 익스포터를 추가하려면 OpenTelemetry 기능을 설치할 때 `addSpanExporter()` 메서드를 사용하세요. 이 메서드는 다음 인수를 받습니다.

| 이름 | 데이터 타입 | 필수 여부 | 기본값 | 설명 |
|------------|--------------|----------|---------|-----------------------------------------------------------------------------|
| `exporter` | SpanExporter | 예 | | 커스텀 스팬 익스포터 목록에 추가할 SpanExporter 인스턴스입니다. |

아래 섹션에서는 가장 일반적으로 사용되는 몇 가지 익스포터에 대한 정보를 제공합니다. Koog는 Kotlin SDK 및 Java SDK 익스포터를 모두 지원합니다. Java SDK 익스포터는 호환성 브리지를 통해 자동으로 변환됩니다.

!!! note
커스텀 익스포터를 구성하지 않으면 Koog는 기본적으로 콘솔 stdout 익스포터를 사용합니다. 이는 로컬 개발 및 디버깅 중에 유용합니다.

### Logging 익스포터 {id="logging-exporter"}

콘솔에 트레이스 정보를 출력하는 로깅 익스포터입니다. `LoggingSpanExporter`(`io.opentelemetry.exporter.logging.LoggingSpanExporter`)는 `opentelemetry-java` SDK의 일부입니다.

이 유형의 내보내기는 개발 및 디버깅 목적으로 유용합니다.

=== "Kotlin"

    <!--- INCLUDE
    import ai.koog.agents.core.agent.AIAgent
    import ai.koog.agents.features.opentelemetry.feature.OpenTelemetry
    import ai.koog.prompt.executor.clients.openai.OpenAIModels
    import ai.koog.prompt.executor.llms.all.simpleOpenAIExecutor
    import io.opentelemetry.exporter.logging.LoggingSpanExporter
    val promptExecutor = simpleOpenAIExecutor("openai-api-key")
    val agent = AIAgent(
        promptExecutor = promptExecutor,
        llmModel = OpenAIModels.Chat.GPT4o,
        systemPrompt = "You are a helpful assistant."
    ) {
    -->
    <!--- SUFFIX
    }
    -->
    ```kotlin
    install(OpenTelemetry) {
        // Logging 익스포터 추가
        addSpanExporter(LoggingSpanExporter.create())
        // 필요에 따라 추가 익스포터 지정
    }
    ```
    <!--- KNIT example-opentelemetry-support-05.kt -->

=== "Java"

    <!--- INCLUDE
    import ai.koog.agents.core.agent.AIAgent;
    import ai.koog.agents.features.opentelemetry.feature.OpenTelemetry;
    import ai.koog.prompt.executor.clients.openai.OpenAIModels;
    import ai.koog.prompt.executor.model.PromptExecutor;
    import io.opentelemetry.exporter.logging.LoggingSpanExporter;
    public class exampleOpentelemetrySupportJava05 {
        public static void main(String[] args) {
            var promptExecutor = PromptExecutor.builder()
                .openAI("openai-api-key")
                .build();
            var agent = AIAgent.builder()
                .promptExecutor(promptExecutor)
                .llmModel(OpenAIModels.Chat.GPT4o)
                .systemPrompt("You are a helpful assistant.")
                .
    -->
    <!--- SUFFIX
                .build();
        }
    }
    -->
    ```java
    install(OpenTelemetry.Feature, config -> {
        // Logging 익스포터 추가
        config.addSpanExporter(LoggingSpanExporter.create());
        // 필요에 따라 추가 익스포터 지정
    })
    ```
    <!--- KNIT exampleOpentelemetrySupportJava05.java -->

### OpenTelemetry HTTP 익스포터 {id="opentelemetry-http-exporter"}

OpenTelemetry HTTP 익스포터(`OtlpHttpSpanExporter`)는 `opentelemetry-java` SDK(`io.opentelemetry.exporter.otlp.http.trace.OtlpHttpSpanExporter`)의 일부이며 HTTP를 통해 스팬 데이터를 백엔드로 전송합니다.

=== "Kotlin"

    <!--- INCLUDE
    import ai.koog.agents.core.agent.AIAgent
    import ai.koog.agents.features.opentelemetry.feature.OpenTelemetry
    import ai.koog.prompt.executor.clients.openai.OpenAIModels
    import ai.koog.prompt.executor.llms.all.simpleOpenAIExecutor
    import io.opentelemetry.exporter.otlp.http.trace.OtlpHttpSpanExporter
    import java.util.concurrent.TimeUnit
    val promptExecutor = simpleOpenAIExecutor("openai-api-key")
    const val AUTH_STRING = ""
    val agent = AIAgent(
        promptExecutor = promptExecutor,
        llmModel = OpenAIModels.Chat.GPT4o,
        systemPrompt = "You are a helpful assistant."
    ) {
    -->
    <!--- SUFFIX
    }
    -->
    ```kotlin
    install(OpenTelemetry) {
        // OpenTelemetry HTTP 익스포터 추가 
        addSpanExporter(
            OtlpHttpSpanExporter.builder()
                // 컬렉터가 내보낸 스팬 일괄 처리를 수행할 때까지 대기하는 최대 시간 설정 
                .setTimeout(30, TimeUnit.SECONDS)
                // 연결할 OpenTelemetry 엔드포인트 설정
                .setEndpoint("http://localhost:3000/api/public/otel/v1/traces")
                // 인증 헤더 추가
                .addHeader("Authorization", "Basic $AUTH_STRING")
                .build()
        )
    }
    ```
    <!--- KNIT example-opentelemetry-support-06.kt -->

=== "Java"

    <!--- INCLUDE
    import ai.koog.agents.core.agent.AIAgent;
    import ai.koog.agents.features.opentelemetry.feature.OpenTelemetry;
    import ai.koog.prompt.executor.clients.openai.OpenAIModels;
    import ai.koog.prompt.executor.model.PromptExecutor;
    import io.opentelemetry.exporter.otlp.http.trace.OtlpHttpSpanExporter;
    import java.util.concurrent.TimeUnit;
    public class exampleOpentelemetrySupportJava06 {
        public static void main(String[] args) {
            var promptExecutor = PromptExecutor.builder()
                .openAI("openai-api-key")
                .build();
            String AUTH_STRING = "";
            var agent = AIAgent.builder()
                .promptExecutor(promptExecutor)
                .llmModel(OpenAIModels.Chat.GPT4o)
                .systemPrompt("You are a helpful assistant.")
                .
    -->
    <!--- SUFFIX
                .build();
        }
    }
    -->
    ```java
    install(OpenTelemetry.Feature, config -> {
        // OpenTelemetry HTTP 익스포터 추가
        config.addSpanExporter(
            OtlpHttpSpanExporter.builder()
                // 컬렉터가 내보낸 스팬 일괄 처리를 수행할 때까지 대기하는 최대 시간 설정
                .setTimeout(30, TimeUnit.SECONDS)
                // 연결할 OpenTelemetry 엔드포인트 설정
                .setEndpoint("http://localhost:3000/api/public/otel/v1/traces")
                // 인증 헤더 추가
                .addHeader("Authorization", "Basic " + AUTH_STRING)
                .build()
        );
    })
    ```
    <!--- KNIT exampleOpentelemetrySupportJava06.java -->

### OpenTelemetry gRPC 익스포터 {id="opentelemetry-grpc-exporter"}

OpenTelemetry gRPC 익스포터(`OtlpGrpcSpanExporter`)는 `opentelemetry-java` SDK(`io.opentelemetry.exporter.otlp.trace.OtlpGrpcSpanExporter`)의 일부입니다. gRPC를 통해 텔레메트리 데이터를 백엔드로 내보내며 데이터를 수신하는 백엔드, 컬렉터 또는 엔드포인트의 호스트와 포트를 정의할 수 있습니다. 기본 포트는 `4317`입니다.

=== "Kotlin"

    <!--- INCLUDE
    import ai.koog.agents.core.agent.AIAgent
    import ai.koog.agents.features.opentelemetry.feature.OpenTelemetry
    import ai.koog.prompt.executor.clients.openai.OpenAIModels
    import ai.koog.prompt.executor.llms.all.simpleOpenAIExecutor
    import io.opentelemetry.exporter.otlp.trace.OtlpGrpcSpanExporter
    val promptExecutor = simpleOpenAIExecutor("openai-api-key")
    val agent = AIAgent(
        promptExecutor = promptExecutor,
        llmModel = OpenAIModels.Chat.GPT4o,
        systemPrompt = "You are a helpful assistant."
    ) {
    -->
    <!--- SUFFIX
    }
    -->
    ```kotlin
    install(OpenTelemetry) {
        // OpenTelemetry gRPC 익스포터 추가 
        addSpanExporter(
            OtlpGrpcSpanExporter.builder()
                // 호스트 및 포트 설정
                .setEndpoint("http://localhost:4317")
                .build()
        )
    }
    ```
    <!--- KNIT example-opentelemetry-support-07.kt -->

=== "Java"

    <!--- INCLUDE
    import ai.koog.agents.core.agent.AIAgent;
    import ai.koog.agents.features.opentelemetry.feature.OpenTelemetry;
    import ai.koog.prompt.executor.clients.openai.OpenAIModels;
    import ai.koog.prompt.executor.model.PromptExecutor;
    import io.opentelemetry.exporter.otlp.trace.OtlpGrpcSpanExporter;
    public class exampleOpentelemetrySupportJava07 {
        public static void main(String[] args) {
            var promptExecutor = PromptExecutor.builder()
                .openAI("openai-api-key")
                .build();
            var agent = AIAgent.builder()
                .promptExecutor(promptExecutor)
                .llmModel(OpenAIModels.Chat.GPT4o)
                .systemPrompt("You are a helpful assistant.")
                .
    -->
    <!--- SUFFIX
                .build();
        }
    }
    -->
    ```java
    install(OpenTelemetry.Feature, config -> {
        // OpenTelemetry gRPC 익스포터 추가
        config.addSpanExporter(
            OtlpGrpcSpanExporter.builder()
                // 호스트 및 포트 설정
                .setEndpoint("http://localhost:4317")
                .build()
        );
    })
    ```
    <!--- KNIT exampleOpentelemetrySupportJava07.java -->

## Langfuse 연동 {id="integration-with-langfuse"}

Langfuse는 LLM/에이전트 워크로드에 대한 트레이스 시각화 및 분석을 제공합니다.

도우미 함수를 사용하여 OpenTelemetry 트레이스를 Langfuse로 직접 내보내도록 Koog를 구성할 수 있습니다.

=== "Kotlin"

    <!--- INCLUDE
    import ai.koog.agents.core.agent.AIAgent
    import ai.koog.agents.features.opentelemetry.feature.OpenTelemetry
    import ai.koog.agents.features.opentelemetry.integration.langfuse.addLangfuseExporter
    import ai.koog.prompt.executor.clients.openai.OpenAIModels
    import ai.koog.prompt.executor.llms.all.simpleOpenAIExecutor 
    val promptExecutor = simpleOpenAIExecutor("openai-api-key")
    val agent = AIAgent(
        promptExecutor = promptExecutor,
        llmModel = OpenAIModels.Chat.GPT4o,
        systemPrompt = "You are a helpful assistant."
    ) {
    -->
    <!--- SUFFIX
    }
    -->
    ```kotlin
    install(OpenTelemetry) {
        addLangfuseExporter(
            langfuseUrl = "https://cloud.langfuse.com",
            langfusePublicKey = "...",
            langfuseSecretKey = "..."
        )
    }
    ```
    <!--- KNIT example-opentelemetry-support-08.kt -->

=== "Java"

    <!--- INCLUDE
    import ai.koog.agents.core.agent.AIAgent;
    import ai.koog.agents.features.opentelemetry.feature.OpenTelemetry;
    import ai.koog.agents.features.opentelemetry.integration.langfuse.LangfuseKt;
    import ai.koog.prompt.executor.clients.openai.OpenAIModels;
    import ai.koog.prompt.executor.model.PromptExecutor;
    public class exampleOpentelemetrySupportJava08 {
        public static void main(String[] args) {
            var promptExecutor = PromptExecutor.builder()
                .openAI("openai-api-key")
                .build();
            var agent = AIAgent.builder()
                .promptExecutor(promptExecutor)
                .llmModel(OpenAIModels.Chat.GPT4o)
                .systemPrompt("You are a helpful assistant.")
                .
    -->
    <!--- SUFFIX
                .build();
        }
    }
    -->
    ```java
    install(OpenTelemetry.Feature, config -> {
        LangfuseKt.addLangfuseExporter(
            config,
            "https://cloud.langfuse.com",
            "...",
            "..."
        );
    })
    ```
    <!--- KNIT exampleOpentelemetrySupportJava08.java -->

Langfuse 연동에 대한 자세한 내용은 [전체 문서](opentelemetry-langfuse-exporter.md)를 참조하세요.

## W&B Weave 연동 {id="integration-with-wb-weave"}

W&B Weave는 LLM/에이전트 워크로드에 대한 트레이스 시각화 및 분석을 제공합니다. 사전 정의된 익스포터를 통해 W&B Weave와의 연동을 구성할 수 있습니다.

=== "Kotlin"

    <!--- INCLUDE
    import ai.koog.agents.core.agent.AIAgent
    import ai.koog.agents.features.opentelemetry.feature.OpenTelemetry
    import ai.koog.prompt.executor.clients.openai.OpenAIModels
    import ai.koog.prompt.executor.llms.all.simpleOpenAIExecutor
    import ai.koog.agents.features.opentelemetry.integration.weave.addWeaveExporter
    val promptExecutor = simpleOpenAIExecutor("openai-api-key")
    val agent = AIAgent(
        promptExecutor = promptExecutor,
        llmModel = OpenAIModels.Chat.GPT4o,
        systemPrompt = "You are a helpful assistant."
    ) {
    -->
    <!--- SUFFIX
    }
    -->
    ```kotlin
    install(OpenTelemetry) {
        addWeaveExporter(
            weaveOtelBaseUrl = "https://trace.wandb.ai",
            weaveEntity = "my-team",
            weaveProjectName = "my-project",
            weaveApiKey = "..."
        )
    }
    ```
    <!--- KNIT example-opentelemetry-support-09.kt -->

=== "Java"

    <!--- INCLUDE
    import ai.koog.agents.core.agent.AIAgent;
    import ai.koog.agents.features.opentelemetry.feature.OpenTelemetry;
    import ai.koog.agents.features.opentelemetry.integration.weave.WeaveKt;
    import ai.koog.prompt.executor.clients.openai.OpenAIModels;
    import ai.koog.prompt.executor.model.PromptExecutor;
    public class exampleOpentelemetrySupportJava09 {
        public static void main(String[] args) {
            var promptExecutor = PromptExecutor.builder()
                .openAI("openai-api-key")
                .build();
            var agent = AIAgent.builder()
                .promptExecutor(promptExecutor)
                .llmModel(OpenAIModels.Chat.GPT4o)
                .systemPrompt("You are a helpful assistant.")
                .
    -->
    <!--- SUFFIX
                .build();
        }
    }
    -->
    ```java
    install(OpenTelemetry.Feature, config -> {
        WeaveKt.addWeaveExporter(
            config,
            "https://trace.wandb.ai",
            "my-team",
            "my-project",
            "..."
        );
    })
    ```
    <!--- KNIT exampleOpentelemetrySupportJava09.java -->

W&B Weave 연동에 대한 자세한 내용은 [전체 문서](opentelemetry-weave-exporter.md)를 참조하세요.

## Datadog 연동 {id="integration-with-datadog"}

Datadog는 클라우드 규모 애플리케이션을 위한 모니터링, 관측 가능성 및 분석 기능을 제공합니다. 사전 정의된 익스포터를 통해 Datadog와의 연동을 구성할 수 있습니다.

=== "Kotlin"

    <!--- INCLUDE
    import ai.koog.agents.core.agent.AIAgent
    import ai.koog.agents.features.opentelemetry.feature.OpenTelemetry
    import ai.koog.agents.features.opentelemetry.integration.datadog.addDatadogExporter
    import ai.koog.prompt.executor.clients.openai.OpenAIModels
    import ai.koog.prompt.executor.llms.all.simpleOpenAIExecutor
    val promptExecutor = simpleOpenAIExecutor("openai-api-key")
    val agent = AIAgent(
        promptExecutor = promptExecutor,
        llmModel = OpenAIModels.Chat.GPT4o,
        systemPrompt = "You are a helpful assistant."
    ) {
    -->
    <!--- SUFFIX
    }
    -->
    ```kotlin
    install(OpenTelemetry) {
        addDatadogExporter(
            datadogApiKey = "...",
            url = "datadoghq.com"
        )
    }
    ```
    <!--- KNIT example-opentelemetry-support-10.kt -->

=== "Java"

    <!--- INCLUDE
    import ai.koog.agents.core.agent.AIAgent;
    import ai.koog.agents.features.opentelemetry.feature.OpenTelemetry;
    import ai.koog.agents.features.opentelemetry.integration.datadog.DatadogKt;
    import ai.koog.prompt.executor.clients.openai.OpenAIModels;
    import ai.koog.prompt.executor.model.PromptExecutor;
    public class exampleOpentelemetrySupportJava10 {
        public static void main(String[] args) {
            var promptExecutor = PromptExecutor.builder()
                .openAI("openai-api-key")
                .build();
            var agent = AIAgent.builder()
                .promptExecutor(promptExecutor)
                .llmModel(OpenAIModels.Chat.GPT4o)
                .systemPrompt("You are a helpful assistant.")
                .
    -->
    <!--- SUFFIX
                .build();
        }
    }
    -->
    ```java
    install(OpenTelemetry.Feature, config -> {
        DatadogKt.addDatadogExporter(
            config,
            "...",           // datadogApiKey
            "datadoghq.com"  // url
        );
    })
    ```
    <!--- KNIT exampleOpentelemetrySupportJava10.java -->

Datadog 연동에 대한 자세한 내용은 [전체 문서](opentelemetry-datadog-exporter.md)를 참조하세요.

## Jaeger 연동 {id="integration-with-jaeger"}

Jaeger는 OpenTelemetry와 함께 동작하는 널리 사용되는 분산 추적 시스템입니다. Koog 저장소의 `examples` 내 `opentelemetry` 디렉터리에는 Koog 에이전트와 함께 Jaeger 및 OpenTelemetry를 사용하는 예제가 포함되어 있습니다.

### 사전 요구사항 {id="prerequisites"}

Koog 및 Jaeger로 OpenTelemetry를 테스트하려면 다음 명령을 실행하여 제공된 `docker-compose.yaml` 파일을 사용해 Jaeger OpenTelemetry 올인원(all-in-one) 프로세스를 시작하세요.

```bash
docker compose up -d
```
<!--- KNIT example-opentelemetry-support-02.txt -->

제공된 Docker Compose YAML 파일에는 다음 내용이 포함되어 있습니다.

```yaml
# docker-compose.yaml
services:
  jaeger-all-in-one:
    image: jaegertracing/all-in-one:1.39
    container_name: jaeger-all-in-one
    environment:
      - COLLECTOR_OTLP_ENABLED=true
    ports:
      - "4317:4317"
      - "16686:16686"
```
<!--- KNIT example-opentelemetry-support-03.txt -->

Jaeger UI에 접근하여 트레이스를 확인하려면 `http://localhost:16686`을 여세요.

### 예제 {id="example"}

Jaeger에서 사용할 텔레메트리 데이터를 내보내기 위해 이 예제에서는 `opentelemetry-java` SDK의 `LoggingSpanExporter`(`io.opentelemetry.exporter.logging.LoggingSpanExporter`) 및 `OtlpGrpcSpanExporter`(`io.opentelemetry.exporter.otlp.trace.OtlpGrpcSpanExporter`)를 사용합니다.

전체 코드 예제는 다음과 같습니다.

=== "Kotlin"

    <!--- INCLUDE
    import ai.koog.agents.core.agent.AIAgent
    import ai.koog.agents.features.opentelemetry.feature.OpenTelemetry
    import ai.koog.utils.io.use
    import ai.koog.prompt.executor.clients.openai.OpenAIModels
    import ai.koog.prompt.executor.llms.all.simpleOpenAIExecutor
    import io.opentelemetry.exporter.logging.LoggingSpanExporter
    import io.opentelemetry.exporter.otlp.trace.OtlpGrpcSpanExporter
    import kotlinx.coroutines.runBlocking
    val promptExecutor = simpleOpenAIExecutor("openai-api-key")
    -->
    <!--- SUFFIX
    --> 
    ```kotlin
    fun main() = runBlocking {
        val agent = AIAgent(
            promptExecutor = promptExecutor,
            llmModel = OpenAIModels.Chat.O4Mini,
            systemPrompt = "You are a code assistant. Provide concise code examples."
        ) {
            install(OpenTelemetry) {
                // 로컬 디버깅을 위한 콘솔 로거 추가
                addSpanExporter(LoggingSpanExporter.create())

                // OpenTelemetry 컬렉터로 트레이스 전송
                addSpanExporter(
                    OtlpGrpcSpanExporter.builder()
                        .setEndpoint("http://localhost:4317")
                        .build()
                )
            }
        }

        agent.use { agent ->
            println("Running the agent with OpenTelemetry tracing...")

            val result = agent.run("Tell me a joke about programming")

            println("Agent run completed with result: '$result'." +
                    "\nCheck Jaeger UI at http://localhost:16686 to view traces")
        }
    }
    ```
    <!--- KNIT example-opentelemetry-support-11.kt -->

=== "Java"

    <!--- INCLUDE
    import ai.koog.agents.core.agent.AIAgent;
    import ai.koog.agents.features.opentelemetry.feature.OpenTelemetry;
    import ai.koog.prompt.executor.clients.openai.OpenAIModels;
    import ai.koog.prompt.executor.model.PromptExecutor;
    import io.opentelemetry.exporter.logging.LoggingSpanExporter;
    import io.opentelemetry.exporter.otlp.trace.OtlpGrpcSpanExporter;
    public class exampleOpentelemetrySupportJava11 {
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
            .llmModel(OpenAIModels.Chat.O4Mini)
            .systemPrompt("You are a code assistant. Provide concise code examples.")
            .install(OpenTelemetry.Feature, config -> {
                // 로컬 디버깅을 위한 콘솔 로거 추가
                config.addSpanExporter(LoggingSpanExporter.create());

                // OpenTelemetry 컬렉터로 트레이스 전송
                config.addSpanExporter(
                    OtlpGrpcSpanExporter.builder()
                        .setEndpoint("http://localhost:4317")
                        .build()
                );
            })
            .build();

        System.out.println("Running the agent with OpenTelemetry tracing...");

        var result = agent.run("Tell me a joke about programming");

        System.out.println(
            "Agent run completed with result: '" + result + "'." +
                "\nCheck Jaeger UI at http://localhost:16686 to view traces"
        );
    }
    ```
    <!--- KNIT exampleOpentelemetrySupportJava11.java -->

## 문제 해결 {id="troubleshooting"}

### 일반적인 문제 {id="common-issues"}

1. **백엔드에 트레이스가 표시되지 않음**
    - 셸에 필수 환경 변수가 모두 설정되고 내보내졌는지 확인합니다.
    - API 키 또는 시크릿이 유효한지, 취소되지 않았는지, 쓰기/트레이스 권한이 있는지 확인합니다.
    - 서비스가 실행 중이고 OpenTelemetry 포트(4317)에 접근할 수 있는지 확인합니다.
    - 올바른 엔드포인트로 익스포터가 구성되었는지 확인합니다.
    - 에이전트 실행 후 몇 초 정도 기다립니다. 트레이스가 즉시 나타나지 않을 수 있습니다.

2. **연결 문제**
    - 환경에서 익스포터의 수집 엔드포인트에 연결할 수 있는지 확인합니다.
    - 아웃바운드 HTTPS 트래픽을 차단하는 방화벽 또는 프록시 설정이 있는지 확인합니다.

3. **스팬 누락 또는 불완전한 트레이스**
    - 에이전트 실행이 성공적으로 완료되었는지 확인합니다.
    - 에이전트 실행 직후 애플리케이션을 너무 빨리 종료하지 않았는지 확인합니다. `addSpanExporter()`로 등록된 익스포터는 약 1초에 한 번씩 내보내는 배치 스팬 프로세서 뒤에서 실행되므로, `agent.run()` 직후 종료되는 프로세스는 마지막 스팬(일반적으로 트레이스 최상위 전체)을 유실합니다.
    - 수명이 짧은 프로세스(스크립트, CLI 도구, 테스트)의 경우 기능 구성에서 `setShutdownOnAgentClose(true)`를 호출하고 에이전트를 닫으세요(예: `agent.use { ... }` 사용). 그러면 에이전트가 닫힐 때 기능이 플러시를 수행하고 SDK를 종료합니다. 또는 실행 후 프로세스를 몇 초 동안 유지하세요.

4. **과도한 수의 스팬**
    - `sampler` 프로퍼티를 구성하여 다른 샘플링 전략을 사용하는 것을 고려하세요.
    - 예를 들어 `Sampler.traceIdRatioBased(0.1)`를 사용하면 트레이스의 10%만 샘플링합니다.

5. **스팬 어댑터가 서로 덮어씀**
    - 현재 OpenTelemetry 에이전트 기능은 여러 스팬 어댑터의 동시 적용을 지원하지 않습니다([KG-265](https://youtrack.jetbrains.com/issue/KG-265/Adding-Weave-exporter-breaks-Langfuse-exporter)).

## MCP(Model Context Protocol) 텔레메트리 지원 {id="mcp-model-context-protocol-telemetry-support"}

Koog는 [MCP를 위한 공식 OpenTelemetry 시맨틱 컨벤션](https://github.com/open-telemetry/semantic-conventions/pull/2083)에 따라 MCP 작업에 대한 종합적인 OpenTelemetry 계측을 제공합니다.

### 개요 {id="overview_1"}

MCP 텔레메트리 지원에는 다음이 포함됩니다.

- MCP 전용 속성으로 도구 실행 스팬의 **자동 보강**
- MCP 클라이언트 작업(tools/call)에 대한 **클라이언트 측 계측**
- 모든 필수, 조건부 필수 및 권장 속성을 준수하는 **완벽한 시맨틱 컨벤션 준수**

### MCP 속성 {id="mcp-attributes"}

MCP 텔레메트리는 OpenTelemetry 시맨틱 컨벤션을 따르며 다음 속성 그룹을 포함합니다.

**필수 속성:**
- `mcp.method.name`: MCP 메서드 이름(예: "tools/call")

**조건부 필수 속성:**
- `gen_ai.tool.name`: 작업에 도구가 관련된 경우
- `gen_ai.prompt.name`: 작업에 프롬프트가 관련된 경우
- `jsonrpc.request.id`: 요청을 실행하는 경우(알림이 아닌 경우)
- `error.type`: 작업이 실패한 경우

**권장 속성:**
- `mcp.session.id`: 세션 식별자
- `mcp.protocol.version`: MCP 프로토콜 버전(예: "2025-06-18")
- `network.transport`: 전송 유형(stdio의 경우 "pipe", HTTP의 경우 "tcp")
- `server.address` 및 `server.port`: 클라이언트 작업 시

### 스팬 명명 규칙 {id="span-naming-convention"}

MCP 스팬은 `{mcp.method.name} {target}` 명명 규칙을 따릅니다.

여기서 `{target}`은 해당되는 경우 도구 이름 또는 프롬프트 이름입니다. 예:
- `"tools/call search"` - 이름이 "search"인 도구 호출

### 모범 사례 {id="best-practices"}

- 세션 추적을 활성화하려면 지속형 MCP 세션으로 작업할 때 **항상 세션 ID를 설정**하세요.
- 완전한 요청 추적을 위해 JSON-RPC 요청의 **요청 ID를 전파**하세요.
- MCP 작업의 성능 병목 현상을 식별하기 위해 **메트릭을 모니터링**하세요.

### 예제: 텔레메트리가 포함된 전체 MCP 클라이언트 {id="example-full-mcp-client-with-telemetry"}

=== "Kotlin"

    <!--- INCLUDE
    import ai.koog.agents.core.agent.AIAgent
    import ai.koog.agents.features.opentelemetry.feature.OpenTelemetry
    import ai.koog.agents.mcp.McpToolRegistryProvider
    import ai.koog.prompt.executor.clients.openai.OpenAIModels
    import ai.koog.prompt.executor.llms.all.simpleOpenAIExecutor
    import ai.koog.utils.io.use
    import io.opentelemetry.exporter.logging.LoggingSpanExporter
    import kotlinx.coroutines.runBlocking
    fun main() {
        runBlocking {
            val promptExecutor = simpleOpenAIExecutor("openai-api-key")
    -->
    <!--- SUFFIX
        }
    }
    -->
    ```kotlin
    // MCP 도구 레지스트리 생성
    val toolRegistry = McpToolRegistryProvider.fromSseUrl("http://localhost:3000")
    
    // OpenTelemetry를 활성화하고 도구 레지스트리를 전달하여 에이전트 생성
    val agent = AIAgent(
        promptExecutor = promptExecutor,
        llmModel = OpenAIModels.Chat.GPT4o,
        systemPrompt = "You are a helpful assistant.",
        toolRegistry = toolRegistry
    ) {
        install(OpenTelemetry) {
            setServiceInfo("mcp-agent-service", "1.0.0")
            addSpanExporter(LoggingSpanExporter.create())
        }
    }
    
    // 에이전트 실행 - MCP 도구 호출이 자동으로 계측됨
    agent.use {
        it.run("Use the search tool to find information")
    }
    ```
    <!--- KNIT example-opentelemetry-support-12.kt -->

이 설정을 사용하면 OpenTelemetry 모범 사례 및 시맨틱 컨벤션에 따라 최소한의 코드 변경만으로 MCP 작업에 대한 완벽한 관측 가능성을 확보할 수 있습니다.