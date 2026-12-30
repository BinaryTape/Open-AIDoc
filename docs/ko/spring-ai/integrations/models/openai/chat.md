# OpenAI Chat

Spring AI는 업계를 선도하는 텍스트 생성 모델과 임베딩(embeddings)을 통해 AI 기반 텍스트 생성에 대한 관심을 불러일으키는 데 결정적인 역할을 한 ChatGPT 개발사인 OpenAI의 다양한 AI 언어 모델을 지원합니다.

::: info
Spring AI는 모든 OpenAI 모델에 공식 `openai-java` SDK를 사용합니다.
Spring AI OpenAI 클라이언트를 사용하던 이전 버전에서 업그레이드하는 경우 [OpenAI Java SDK 전환](../../../upgrading/spring-ai-2-0.md#_openai_java_sdk_transition)을 참고하세요.
문제 발생 시 [Spring AI GitHub Issues](https://github.com/spring-projects/spring-ai/issues)에 리포트해 주세요.
:::

## 사전 준비 사항 {#_prerequisites}

ChatGPT 모델에 접근하려면 OpenAI에서 API를 생성해야 합니다.

[OpenAI 가입 페이지](https://platform.openai.com/signup)에서 계정을 생성하고 [API 키 페이지](https://platform.openai.com/account/api-keys)에서 토큰을 생성하세요.

Spring AI 프로젝트는 openai.com에서 발급받은 `API Key` 값으로 설정해야 하는 `spring.ai.openai.api-key`라는 구성 속성을 정의합니다.

이 구성 속성은 `application.properties` 파일에 설정할 수 있습니다:

```properties
spring.ai.openai.api-key=<your-openai-api-key>
```

API 키와 같은 민감한 정보를 다룰 때 보안을 강화하려면 Spring Expression Language (SpEL)를 사용하여 커스텀 환경 변수를 참조할 수 있습니다:

```yaml
# application.yml에서
spring:
  ai:
    openai:
      api-key: ${OPENAI_API_KEY}
```

```bash
# 환경 또는 .env 파일에서
export OPENAI_API_KEY=<your-openai-api-key>
```

애플리케이션 코드에서 프로그래밍 방식으로 이 구성을 설정할 수도 있습니다:

```java
// 안전한 소스 또는 환경 변수에서 API 키 조회
String apiKey = System.getenv("OPENAI_API_KEY");
```

### 연결 세부 정보 {#_connection_details}

베이스 URL과 API 키는 `OpenAiConnectionDetails` 타입의 Spring Boot `ConnectionDetails` 빈을 통해 확인(resolve)됩니다.
기본적으로 이 빈은 `spring.ai.openai.base-url` 및 `spring.ai.openai.api-key` 속성을 기반으로 동작합니다.
컨테이너에서 실행 중인 OpenAI 호환 모델 서버(예: Testcontainers 또는 Docker Compose 사용)를 대상으로 개발하거나 테스트하려면 컨테이너를 가리키는 고유한 `OpenAiConnectionDetails` 빈을 선언하세요.
이 빈은 해당 두 속성보다 우선 적용되지만, `spring.ai.openai.chat.base-url` 및 `spring.ai.openai.chat.api-key`와 같은 모델 수준의 재정의(override)가 여전히 가장 높은 우선순위를 갖습니다.

```java
@TestConfiguration(proxyBeanMethods = false)
class OpenAiContainerConfiguration {

    @Bean
    OpenAiConnectionDetails openAiConnectionDetails(GenericContainer<?> modelServer) {
        return new OpenAiConnectionDetails() {

            @Override
            public String getBaseUrl() {
                return "http://" + modelServer.getHost() + ":" + modelServer.getFirstMappedPort() + "/v1";
            }

            @Override
            public String getApiKey() {
                return "";
            }

        };
    }

}
```

빈(empty) API 키는 인증을 비활성화하며, 이는 대부분의 로컬 OpenAI 호환 서버에서 기대하는 동작입니다.

### 저장소 및 BOM 추가 {#_add_repositories_and_bom}

Spring AI 아티팩트는 Maven Central 및 Spring Snapshot 저장소에 배포됩니다.
빌드 시스템에 이러한 저장소를 추가하려면 [아티팩트 저장소](../../../get-started/project-setup.md#artifact-repositories) 섹션을 참고하세요.

의존성 관리를 돕기 위해 Spring AI는 전체 프로젝트에서 일관된 Spring AI 버전을 사용하도록 보장하는 BOM(bill of materials)을 제공합니다.
빌드 시스템에 Spring AI BOM을 추가하려면 [의존성 관리](../../../get-started/project-setup.md#dependency-management) 섹션을 참고하세요.

## 자동 구성 {#_auto_configuration}

Spring AI는 OpenAI Chat Client를 위한 Spring Boot 자동 구성을 제공합니다.
이를 활성화하려면 프로젝트의 Maven `pom.xml` 또는 Gradle `build.gradle` 빌드 파일에 다음 의존성을 추가하세요:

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
빌드 파일에 Spring AI BOM을 추가하려면 [의존성 관리](../../../get-started/project-setup.md#dependency-management) 섹션을 참고하세요.
:::

### Chat 속성 {#_chat_properties}

#### 재시도 속성 {#_retry_properties}

OpenAI 모듈은 `spring.ai.retry` 속성을 사용하지 않습니다.
OpenAI Java SDK가 실패한 요청을 직접 재시도합니다. 모든 OpenAI 모델에 적용하려면 `spring.ai.openai.max-retries`(기본값 `3`)를 설정하고, 이 모델에만 적용하려면 `spring.ai.openai.chat.max-retries`를 설정하세요.
Spring AI 재시도를 사용하는 제공자에 대해서는 [재시도(Retry)](../../../resilience/retry.md)를 참고하세요.

#### 연결 속성 {#_connection_properties}

`spring.ai.openai` 접두사는 OpenAI에 연결하기 위한 속성 접두사로 사용됩니다.

| 속성 | 설명 | 기본값 |
| --- | --- | --- |
| spring.ai.openai.base-url | 연결할 URL | [api.openai.com](https://api.openai.com) |
| spring.ai.openai.api-key | API 키 | - |
| spring.ai.openai.organization-id | 선택 사항으로, API 요청에 사용할 조직(organization)을 지정할 수 있습니다. | - |
| spring.ai.openai.timeout | OpenAI 클라이언트의 요청 타임아웃입니다. | 60초 |
| spring.ai.openai.max-retries | OpenAI 클라이언트의 최대 재시도 횟수입니다. | 3 |
| spring.ai.openai.proxy | OpenAI 클라이언트의 프록시 설정입니다. | - |
| spring.ai.openai.custom-headers | OpenAI 클라이언트 요청에 추가할 커스텀 HTTP 헤더입니다. | empty |
| spring.ai.openai.connection-pool-metrics-enabled | 기본 OkHttp 클라이언트의 커넥션 풀 메트릭 활성화 여부입니다. | false |

::: tip
여러 조직에 속해 있거나 (또는 레거시 사용자 API 키를 통해 프로젝트에 접근하는) 사용자의 경우, API 요청에 사용할 조직 및 프로젝트를 선택적으로 지정할 수 있습니다.
이러한 API 요청의 사용량은 지정된 조직 및 프로젝트의 사용량으로 집계됩니다.
:::

#### User-Agent 헤더 {#_user_agent_header}

Spring AI는 OpenAI로 보내는 모든 요청에 `User-Agent: spring-ai` 헤더를 자동으로 전송합니다.
이는 OpenAI가 분석 및 지원 목적으로 Spring AI에서 발생한 요청을 식별하는 데 도움이 됩니다.
이 헤더는 자동으로 전송되므로 Spring AI 사용자가 별도로 설정할 필요가 없습니다.

OpenAI 호환 서비스를 구축하는 API 제공자라면 서버로 들어오는 요청의 `User-Agent` HTTP 헤더를 읽어 Spring AI 사용량을 추적할 수 있습니다.

#### 구성 속성 {#_configuration_properties}

::: info
챗 자동 구성의 활성화 및 비활성화는 이제 `spring.ai.model.chat` 접두사를 가진 최상위 속성을 통해 구성됩니다.

활성화하려면: spring.ai.model.chat=openai (기본적으로 활성화되어 있습니다)

비활성화하려면: spring.ai.model.chat=none (또는 openai와 일치하지 않는 임의의 값)

이 변경 사항은 여러 모델을 구성할 수 있도록 지원하기 위한 것입니다.
:::

`spring.ai.openai.chat` 접두사는 OpenAI용 챗 모델 구현체를 구성할 수 있는 속성 접두사입니다.

| 속성 | 설명 | 기본값 |
| --- | --- | --- |
| spring.ai.model.chat | OpenAI 챗 모델 활성화 여부입니다. | openai |
| spring.ai.openai.chat.api | `ChatModel` 빈이 사용하는 OpenAI 엔드포인트입니다. `chat-completions`는 `OpenAiChatModel`을 생성하고, `responses`는 `OpenAiResponsesChatModel`을 생성합니다([Responses API](./responses.md) 참조). | `chat-completions` |
| spring.ai.openai.chat.base-url | 챗 전용 URL을 제공하기 위한 `spring.ai.openai.base-url` 속성의 선택적 재정의입니다. | - |
| spring.ai.openai.chat.api-key | 챗 전용 API 키를 제공하기 위한 `spring.ai.openai.api-key`의 선택적 재정의입니다. | - |
| spring.ai.openai.chat.organization-id | 선택 사항으로, API 요청에 사용할 조직을 지정할 수 있습니다. | - |
| spring.ai.openai.chat.model | 사용할 OpenAI 챗 모델의 이름입니다. `gpt-5.4-mini`, `gpt-5.4`, `gpt-6-luna` 등의 모델 중에서 선택할 수 있습니다. 자세한 내용은 [모델](https://platform.openai.com/docs/models) 페이지를 참고하세요. | `gpt-5.4-mini` |
| spring.ai.openai.chat.temperature | 생성된 완성문의 창의성을 제어하는 샘플링 온도입니다. 값이 높을수록 출력이 더 무작위해지고, 낮을수록 더 집중되고 결정론적인 결과가 생성됩니다. 두 설정 간의 상호작용을 예측하기 어렵기 때문에 동일한 완성 요청에 대해 `temperature`와 `top_p`를 동시에 수정하는 것은 권장하지 않습니다. | - |
| spring.ai.openai.chat.frequency-penalty | -2.0에서 2.0 사이의 숫자입니다. 양수 값은 텍스트에 이미 등장한 빈도에 따라 새 토큰에 페널티를 부여하여, 모델이 동일한 문장을 그대로 반복할 가능성을 줄입니다. | - |
| spring.ai.openai.chat.logit-bias | 완성문에 지정된 토큰이 나타날 확률을 수정합니다. | - |
| spring.ai.openai.chat.logprobs | 출력 토큰의 로그 확률(log probability) 반환 여부입니다. | - |
| spring.ai.openai.chat.top-logprobs | 각 토큰 위치에서 반환할 가장 유력한 토큰 수(0~20 사이)로, 각각 로그 확률을 포함합니다. `logprobs=true`가 필요합니다. | - |
| spring.ai.openai.chat.max-tokens | 챗 완성에서 생성할 최대 토큰 수입니다. 입력 토큰과 생성된 토큰의 총 길이는 모델의 컨텍스트 길이에 의해 제한됩니다. OpenAI는 `max-completion-tokens`를 권장하며 이 속성을 지원 중단(deprecated)했습니다. **추론(reasoning) 모델에는 사용할 수 없습니다**. **maxCompletionTokens와 상호 배타적**이며 둘 다 설정하면 API 오류가 발생합니다. | - |
| spring.ai.openai.chat.max-completion-tokens | 표시되는 출력 토큰과 추론 토큰을 포함하여 완성에 생성할 수 있는 토큰 수의 상한선입니다. 현재 GPT-5 및 GPT-6 모델을 포함한 **추론 모델에 필수적**입니다. **maxTokens와 상호 배타적**이며 둘 다 설정하면 API 오류가 발생합니다. | - |
| spring.ai.openai.chat.n | 각 입력 메시지에 대해 생성할 챗 완성 선택지(choice)의 수입니다. 모든 선택지에서 생성된 토큰 수를 기준으로 비용이 청구됩니다. 비용을 최소화하려면 `n`을 1로 유지하세요. | - |
| spring.ai.openai.chat.store | 이 챗 완성 요청의 출력을 모델 평가 등에 사용하기 위해 저장할지 여부입니다. | - |
| spring.ai.openai.chat.metadata | 챗 완성 대시보드에서 완성을 필터링하는 데 사용되는 개발자 정의 태그 및 값입니다. | empty map |
| spring.ai.openai.chat.output-modalities | 이 요청에 대해 모델이 생성하기를 원하는 출력 타입입니다. 대부분의 모델은 텍스트 생성이 가능하며 이것이 기본값입니다. `gpt-audio-1.5` 모델은 오디오 생성에도 사용할 수 있습니다. 이 모델이 텍스트와 오디오 응답을 모두 생성하도록 요청하려면 `text`, `audio`를 사용할 수 있습니다. 스트리밍에서는 지원되지 않습니다. | - |
| spring.ai.openai.chat.output-audio | 오디오 생성을 위한 오디오 파라미터입니다. `output-modalities: audio`로 오디오 출력을 요청할 때 필수입니다. `gpt-audio-1.5` 모델이 필요하며 스트리밍 완성에서는 지원되지 않습니다. | - |
| spring.ai.openai.chat.presence-penalty | -2.0에서 2.0 사이의 숫자입니다. 양수 값은 텍스트에 해당 토큰이 지금까지 나타났는지 여부에 따라 새 토큰에 페널티를 부여하여, 모델이 새로운 주제에 대해 이야기할 가능성을 높입니다. | - |
| spring.ai.openai.chat.response-format.type | `JSON_OBJECT` 타입은 모델이 생성하는 메시지가 유효한 JSON임을 보장하는 JSON 모드를 활성화합니다. `JSON_SCHEMA` 타입은 모델이 제공된 JSON 스키마와 일치하도록 보장하는 [Structured Outputs](https://platform.openai.com/docs/guides/structured-outputs)를 활성화합니다. `JSON_SCHEMA` 타입은 `response-format.json-schema` 속성도 함께 설정해야 합니다. | - |
| spring.ai.openai.chat.response-format.json-schema | 응답 형식 JSON 스키마입니다. `response-format.type=JSON_SCHEMA`인 경우에만 적용됩니다. | - |
| spring.ai.openai.chat.response-format.strict | 응답 형식 JSON 스키마 준수 엄격성입니다. `response-format.type=JSON_SCHEMA`인 경우에만 적용됩니다. | `true` |
| spring.ai.openai.chat.seed | 이 기능은 베타(Beta) 상태입니다. 지정할 경우 시스템은 동일한 시드와 파라미터를 사용한 반복 요청이 동일한 결과를 반환하도록 결정론적으로 샘플링하기 위해 최선을 다합니다. | - |
| spring.ai.openai.chat.stop | API가 추가 토큰 생성을 중단하는 최대 4개의 시퀀스입니다. | - |
| spring.ai.openai.chat.stream-options.include-usage | 스트리밍 응답에 토큰 사용량을 보고할지 여부입니다. `stream-options` 속성이 설정되지 않은 경우 스트리밍 요청에 사용량이 포함되며, 하나라도 설정되면 설정되지 않은 플래그는 `false`로 처리됩니다. | - |
| spring.ai.openai.chat.stream-options.include-obfuscation | 스트리밍 응답에 OpenAI가 페이로드 크기를 정규화하기 위해 추가하는 난독화(obfuscation) 필드를 포함할지 여부입니다. | - |
| spring.ai.openai.chat.top-p | 온도 샘플링의 대안인 핵 샘플링(nucleus sampling)으로, 모델이 `top_p` 확률 질량을 가진 토큰의 결과를 고려합니다. 따라서 0.1은 상위 10%의 확률 질량을 구성하는 토큰만 고려됨을 의미합니다. 일반적으로 이것 또는 `temperature` 중 하나만 수정하고 둘 다 수정하지 않는 것을 권장합니다. | - |
| spring.ai.openai.chat.tool-choice | 모델이 호출할 함수를 제어합니다(호출할 함수가 있는 경우). `none`은 모델이 함수를 호출하지 않고 대신 메시지를 생성함을 의미합니다. `auto`는 모델이 메시지 생성과 함수 호출 중에서 선택할 수 있음을 의미합니다. `{"type: "function", "function": {"name": "my_function"}}`을 통해 특정 함수를 지정하면 모델이 해당 함수를 강제로 호출하도록 합니다. 함수가 없으면 `none`이 기본값이며, 함수가 있으면 `auto`가 기본값입니다. | - |
| spring.ai.openai.chat.user | 최종 사용자를 나타내는 고유 식별자로, OpenAI가 오남용을 모니터링하고 감지하는 데 도움이 될 수 있습니다. | - |
| spring.ai.openai.chat.parallel-tool-calls | 도구 사용 중 [병렬 함수 호출(parallel function calling)](https://developers.openai.com/api/docs/guides/function-calling#parallel-function-calling) 활성화 여부입니다. | - |
| spring.ai.openai.chat.reasoning-effort | 이를 지원하는 모델의 추론 노력(reasoning effort)을 제어합니다. 이 값은 OpenAI Chat Completions API로 전달되며, 선택한 모델이 지원하는 값만 사용해야 합니다. 추론이 활성화되었을 때 함수 도구를 지원하지 않는 모델의 경우 이를 `none`으로 설정하거나 호환되는 API/모델 조합을 사용하세요. | - |
| spring.ai.openai.chat.verbosity | GPT-5와 같이 이를 지원하는 모델에 대해 응답의 상세 수준을 제한합니다: `low`, `medium`, `high`. | - |
| spring.ai.openai.chat.prompt-cache-key | 유사한 요청에 대한 캐시 적중률을 최적화하기 위해 OpenAI에서 사용하는 캐시 키입니다. 지연 시간을 줄이고 비용을 절감합니다. 캐싱 목적으로 사용되던 사용 중단된 `user` 필드를 대체합니다. [자세히 알아보기](https://platform.openai.com/docs/guides/prompt-caching). | - |
| spring.ai.openai.chat.custom-headers | 챗 완성 요청에 추가할 선택적 HTTP 헤더입니다. `api-key`를 재정의하려면 `Authorization` 헤더 키를 사용해야 하며, 키 값 앞에 `Bearer ` 접두사를 붙여야 합니다. | - |
| spring.ai.openai.chat.service-tier | 요청을 처리하는 데 사용되는 [처리 유형(processing type)](https://platform.openai.com/docs/api-reference/responses/create#responses_create-service_tier)을 지정합니다. | - |
| spring.ai.openai.chat.extra-body | 요청에 포함할 추가 파라미터입니다. JSON 요청의 최상위 레벨로 평탄화(flatten)되는 모든 키-값 쌍을 허용합니다. 표준 OpenAI API 이상의 파라미터를 지원하는 OpenAI 호환 서버(vLLM, Ollama 등)와 함께 사용하도록 고안되었습니다. 공식 OpenAI API는 알 수 없는 파라미터를 400 오류와 함께 거부합니다. 자세한 내용은 [OpenAI 호환 서버에서 추가 파라미터 사용](../openai-compatible/index.md)을 참고하세요. | - |
| spring.ai.openai.chat.replay-reasoning-content | 이전 어시스턴트 메시지의 추론 콘텐츠를 다음 요청의 `reasoning_content` 속성으로 다시 전송할지 여부입니다. DeepSeek의 thinking 모드와 같은 OpenAI 호환 추론 엔드포인트는 이 속성을 요구하며 속성이 없으면 요청을 거부하는 반면, Groq와 같은 엔드포인트는 속성 자체를 거부합니다. 후자의 경우 `false`로 설정하세요. 기본값은 존재할 때마다 재생(replay)하는 것입니다. | - |

::: info
OpenAI 호환 API를 노출하는 로컬 Docker Model Runner를 사용하는 경우, 서버가 요구한다면 베이스 URL 뒤에 `/v1`을 추가해야 할 수 있습니다.
예를 들면 `http://localhost:12434/engines` 대신 `spring.ai.openai.chat.base-url=http://localhost:12434/engines/v1`과 같이 설정합니다.
:::

::: info
기본값인 `gpt-5.4-mini`를 포함한 GPT-5.2 및 GPT-5.4 모델은 추론 노력이 기본값인 `none`일 때만 `temperature`, `top-p`, `logprobs`를 허용합니다.
다른 추론 노력이 지정된 상태에서 이들을 설정하면 요청이 실패합니다.
GPT-6.2 모델은 이를 지원하지 않으며, `gpt-5`, `gpt-5-mini`, `gpt-5-nano`도 지원하지 않습니다.
다른 모델의 경우 [OpenAI 모델](https://developers.openai.com/api/docs/models) 목록의 해당 모델 페이지를 참고하세요.
:::

::: info
`ChatModel` 및 `EmbeddingModel` 구현체에 대해 공통 속성인 `spring.ai.openai.base-url` 및 `spring.ai.openai.api-key`를 재정의할 수 있습니다.
`spring.ai.openai.chat.base-url` 및 `spring.ai.openai.chat.api-key` 속성이 설정되어 있으면 공통 속성보다 우선 적용됩니다.
이는 모델 및 모델 엔드포인트마다 서로 다른 OpenAI 계정을 사용하려는 경우에 유용합니다.
:::

::: tip
`spring.ai.openai.chat` 접두사가 붙은 모든 속성은 `Prompt` 호출 시 요청별 [런타임 옵션](#chat-options)을 추가하여 런타임에 재정의할 수 있습니다.
:::

### 토큰 제한 파라미터: 모델별 사용법 {#_token_limit_parameters_model_specific_usage}

OpenAI는 토큰 생성 제한을 제어하기 위해 상호 배타적인 두 가지 파라미터를 제공합니다:

| 파라미터 | 사용 사례 | 호환 모델 |
| --- | --- | --- |
| `maxTokens` | OpenAI에서 지원 중단됨; 추론 모델에는 사용 불가 | 이전 모델 및 `max_completion_tokens`를 허용하지 않는 OpenAI 호환 서버 |
| `maxCompletionTokens` | 추론 모델 | gpt-5.4-mini, gpt-5.4, gpt-6-luna와 같은 최신 모델 |

::: warning
이 파라미터들은 ***상호 배타적***입니다.
둘 다 설정하면 OpenAI에서 API 오류가 발생합니다.
:::

#### 사용 예시 {#_usage_examples}

***추론 모델인 최신 모델의 경우:***

```java
ChatResponse response = chatModel.call(
    new Prompt(
        "Solve this complex math problem step by step: ...",
        OpenAiChatOptions.builder()
            .model("gpt-5.4-mini")
            .maxCompletionTokens(1000)  // 추론 모델에는 maxCompletionTokens 사용
        .build()
    ));
```

`maxTokens`는 `max_completion_tokens`를 허용하지 않는 모델이나 OpenAI 호환 서버에서만 사용하세요.

***빌더 패턴 검증:***
`OpenAiChatOptions` 빌더는 둘 다 유지하지 않습니다. 둘 중 어느 것이 먼저 설정되든 상관없이 `maxCompletionTokens`가 우선합니다:

```java
// maxCompletionTokens가 maxTokens를 지우고 경고를 로깅합니다
OpenAiChatOptions options = OpenAiChatOptions.builder()
    .maxTokens(100)
    .maxCompletionTokens(200)
    .build();

// maxCompletionTokens가 설정되면 maxTokens는 경고와 함께 무시됩니다
OpenAiChatOptions sameOptions = OpenAiChatOptions.builder()
    .maxCompletionTokens(200)
    .maxTokens(100)
    .build();

// 둘 다: maxTokens = null, maxCompletionTokens = 200
```

## 런타임 옵션 {#chat-options}

[OpenAiChatOptions.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-openai/src/main/java/org/springframework/ai/openai/OpenAiChatOptions.java) 클래스는 사용할 모델, temperature, frequency penalty 등과 같은 모델 구성을 제공합니다.

시작 시 기본 옵션은 `OpenAiChatModel.builder().options(…)` 또는 `spring.ai.openai.chat.*` 속성을 통해 구성할 수 있습니다.

런타임에는 `Prompt` 호출 시 요청별 새 옵션을 추가하여 기본 옵션을 재정의할 수 있습니다.
예를 들어 특정 요청에 대해 기본 모델과 temperature를 재정의하려면 다음과 같이 작성합니다:

```java
ChatResponse response = chatModel.call(
    new Prompt(
        "Generate the names of 5 famous pirates.",
        OpenAiChatOptions.builder()
            .model("gpt-5.4-mini")
        .build()
    ));
```

::: tip
모델별 전용 [OpenAiChatOptions](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-openai/src/main/java/org/springframework/ai/openai/OpenAiChatOptions.java) 외에도, [ChatOptions#builder()](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/chat/prompt/DefaultChatOptionsBuilder.java)로 생성된 범용 [ChatOptions](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/chat/prompt/ChatOptions.java) 인스턴스를 사용할 수 있습니다.
:::

## 속도 제한 메타데이터 {#_rate_limit_metadata}

OpenAI는 [속도 제한 응답 헤더](https://developers.openai.com/api/docs/guides/rate-limits/#rate-limits-in-headers)를 통해 현재 요청 및 토큰 예산을 보고합니다.
Spring AI는 해당 헤더의 값으로 채워진 `OpenAiRateLimit`를 반환하는 표준 `ChatResponseMetadata#getRateLimit()` 접근자를 통해 이를 제공합니다.

```java
ChatResponse response = chatModel.call(prompt);

RateLimit rateLimit = response.getMetadata().getRateLimit();
rateLimit.getRequestsLimit();      // 전체 요청 상한
rateLimit.getRequestsRemaining();  // 현재 윈도우에 남은 요청 수
rateLimit.getRequestsReset();      // 요청 윈도우가 재설정될 때까지의 시간

rateLimit.getTokensLimit();        // 전체 토큰 상한
rateLimit.getTokensRemaining();    // 현재 윈도우에 남은 토큰 수
rateLimit.getTokensReset();        // 토큰 윈도우가 재설정될 때까지의 시간
```

응답에 속도 제한 헤더가 포함되어 있지 않으면 `getRateLimit()`는 대신 `EmptyRateLimit` 인스턴스를 반환합니다.

::: info
속도 제한 메타데이터는 `call(Prompt)` 호출 시에만 채워집니다.
`stream(Prompt)`에서 이를 읽으려면 전체 스트림 동안 워커 스레드를 점유하는 SDK의 블로킹 스트리밍 응답이 필요하므로, `stream(Prompt)`는 `EmptyRateLimit`를 보고합니다.
:::

## 도구 호출 {#_tool_calling}

`OpenAiChatModel`은 도구 호출을 지원합니다.
모델은 도구 실행을 요청할 수 있지만 도구를 직접 실행하지는 않으며, Spring AI가 실행을 처리합니다.

대부분의 애플리케이션에서는 자동 등록되는 `ToolCallingAdvisor`와 함께 `ChatClient`를 사용하세요. [도구 호출](../../../tools/index.md)을 참고하세요.
루프를 직접 제어하는 저수준(low-level) 제어가 필요한 경우 [ChatModel 도구 호출](../../../tools/chatmodel.md)을 참고하세요.

## 멀티모달 {#_multimodal}

멀티모달(Multimodality)은 텍스트, 이미지, 오디오 및 기타 데이터 형식을 포함한 다양한 소스의 정보를 동시에 이해하고 처리하는 모델의 능력을 의미합니다.
OpenAI는 텍스트, 비전(vision), 오디오 입력 모달리티를 지원합니다.

### 비전 {#_vision}

`gpt-5.4-mini`와 같은 최신 OpenAI 챗 모델은 이미지 입력을 허용합니다.
자세한 내용은 [Vision](https://platform.openai.com/docs/guides/vision) 가이드를 참고하세요.

OpenAI [User Message API](https://platform.openai.com/docs/api-reference/chat/create#chat-create-messages)는 메시지와 함께 base64로 인코딩된 이미지 또는 이미지 URL 목록을 포함할 수 있습니다.
Spring AI의 [Message](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/chat/messages/Message.java) 인터페이스는 [Media](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-commons/src/main/java/org/springframework/ai/content/Media.java) 타입을 도입하여 멀티모달 AI 모델을 지원합니다.
이 타입은 원시 미디어 데이터에 대해 Spring의 `org.springframework.util.MimeType` 및 `org.springframework.core.io.Resource`를 활용하여 메시지의 미디어 첨부 파일에 관한 데이터와 세부 정보를 포함합니다.

아래는 `gpt-4o` 모델을 사용하여 사용자 텍스트와 이미지를 결합하는 방법을 보여주는 [OpenAiChatModelIT.java](https://github.com/spring-projects/spring-ai/blob/c9a3e66f90187ce7eae7eb78c462ec622685de6c/models/spring-ai-openai/src/test/java/org/springframework/ai/openai/chat/OpenAiChatModelIT.java#L293)에서 발췌한 코드 예시입니다.

::: code-group

```java [MediaPart]
var imageResource = new ClassPathResource("/multimodal.test.png");

var userMessage = UserMessage.builder()
    .part(TextPart.of("Explain what do you see on this picture?"))
    .part(MediaPart.of(new Media(MimeTypeUtils.IMAGE_PNG, imageResource)))
    .build();

ChatResponse response = chatModel.call(new Prompt(userMessage,
        OpenAiChatOptions.builder().model("gpt-5.4-mini").build()));
```

```java [media(…)]
var imageResource = new ClassPathResource("/multimodal.test.png");

var userMessage = UserMessage.builder()
    .text("Explain what do you see on this picture?")
    .media(new Media(MimeTypeUtils.IMAGE_PNG, imageResource))
    .build();

ChatResponse response = chatModel.call(new Prompt(userMessage,
        OpenAiChatOptions.builder().model("gpt-5.4-mini").build()));
```

:::

사용자 메시지의 콘텐츠 파트는 [메시지 파트](../../../models/chat.md#message-parts) 순서대로 전송되므로 텍스트와 이미지가 서로 교차(interleave)될 수 있습니다.
`UserMessage.builder().part(TextPart.of("Look at ")).part(MediaPart.of(image)).part(TextPart.of("this."))`로 빌드된 메시지는 텍스트, 이미지, 텍스트 순으로 모델에 전달됩니다.
생성자나 `text(…)` 및 `media(…)` 세터로 빌드된 메시지는 텍스트 다음 미디어 순서를 유지합니다.

또는 이미지 URL을 사용하는 방식도 동일합니다:

::: code-group

```java [MediaPart]
var userMessage = UserMessage.builder()
    .part(TextPart.of("Explain what do you see on this picture?"))
    .part(MediaPart.of(new Media(MimeTypeUtils.IMAGE_PNG,
            URI.create("https://docs.spring.io/spring-ai/reference/_images/multimodal.test.png"))))
    .build();

ChatResponse response = chatModel.call(new Prompt(userMessage,
        OpenAiChatOptions.builder().model("gpt-5.4-mini").build()));
```

```java [media(…)]
var userMessage = UserMessage.builder()
    .text("Explain what do you see on this picture?")
    .media(new Media(MimeTypeUtils.IMAGE_PNG,
            URI.create("https://docs.spring.io/spring-ai/reference/_images/multimodal.test.png")))
    .build();

ChatResponse response = chatModel.call(new Prompt(userMessage,
        OpenAiChatOptions.builder().model("gpt-5.4-mini").build()));
```

:::

::: tip
여러 이미지를 전달할 수도 있습니다.
:::

이 예시는 모델이 `multimodal.test.png` 이미지를 입력으로 받아:

![Multimodal Test Image](/spring-ai/multimodal.test.png)

"Explain what do you see on this picture?"라는 텍스트 메시지와 함께 다음과 같은 응답을 생성하는 것을 보여줍니다:

```text
This is an image of a fruit bowl with a simple design. The bowl is made of metal with curved wire edges that
create an open structure, allowing the fruit to be visible from all angles. Inside the bowl, there are two
yellow bananas resting on top of what appears to be a red apple. The bananas are slightly overripe, as
indicated by the brown spots on their peels. The bowl has a metal ring at the top, likely to serve as a handle
for carrying. The bowl is placed on a flat surface with a neutral-colored background that provides a clear
view of the fruit inside.
```

### 오디오 {#_audio}

입력 오디오 멀티모달 지원을 제공하는 OpenAI 모델로는 `gpt-audio-1.5`가 있습니다.
자세한 내용은 [Audio](https://platform.openai.com/docs/guides/audio) 가이드를 참고하세요.

OpenAI [User Message API](https://platform.openai.com/docs/api-reference/chat/create#chat-create-messages)는 메시지와 함께 base64로 인코딩된 오디오 파일 목록을 포함할 수 있습니다.
Spring AI의 [Message](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/chat/messages/Message.java) 인터페이스는 [Media](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-commons/src/main/java/org/springframework/ai/content/Media.java) 타입을 도입하여 멀티모달 AI 모델을 지원합니다.
이 타입은 원시 미디어 데이터에 대해 Spring의 `org.springframework.util.MimeType` 및 `org.springframework.core.io.Resource`를 활용하여 메시지의 미디어 첨부 파일에 관한 데이터와 세부 정보를 포함합니다.
현재 OpenAI는 `audio/mp3` 및 `audio/wav` 미디어 타입만 지원합니다.

아래는 `gpt-audio-1.5` 모델을 사용하여 사용자 텍스트와 오디오 파일을 결합하는 방법을 보여주는 [OpenAiChatModelIT.java](https://github.com/spring-projects/spring-ai/blob/c9a3e66f90187ce7eae7eb78c462ec622685de6c/models/spring-ai-openai/src/test/java/org/springframework/ai/openai/chat/OpenAiChatModelIT.java#L442)에서 발췌한 코드 예시입니다.

::: code-group

```java [MediaPart]
var audioResource = new ClassPathResource("speech1.mp3");

var userMessage = UserMessage.builder()
    .part(TextPart.of("What is this recording about?"))
    .part(MediaPart.of(new Media(MimeTypeUtils.parseMimeType("audio/mp3"), audioResource)))
    .build();

ChatResponse response = chatModel.call(new Prompt(List.of(userMessage),
        OpenAiChatOptions.builder().model("gpt-audio-1.5").build()));
```

```java [media(…)]
var audioResource = new ClassPathResource("speech1.mp3");

var userMessage = UserMessage.builder()
    .text("What is this recording about?")
    .media(new Media(MimeTypeUtils.parseMimeType("audio/mp3"), audioResource))
    .build();

ChatResponse response = chatModel.call(new Prompt(List.of(userMessage),
        OpenAiChatOptions.builder().model("gpt-audio-1.5").build()));
```

:::

::: tip
여러 오디오 파일을 전달할 수도 있습니다.
:::

### 오디오 출력 {#_output_audio}

입력 오디오 멀티모달 지원을 제공하는 OpenAI 모델로는 `gpt-audio-1.5`가 있습니다.
자세한 내용은 [Audio](https://platform.openai.com/docs/guides/audio) 가이드를 참고하세요.

OpenAI [Assistant Message API](https://platform.openai.com/docs/api-reference/chat/create#chat-create-messages)는 메시지와 함께 base64로 인코딩된 오디오 파일 목록을 포함할 수 있습니다.
Spring AI의 [Message](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/chat/messages/Message.java) 인터페이스는 [Media](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-commons/src/main/java/org/springframework/ai/content/Media.java) 타입을 도입하여 멀티모달 AI 모델을 지원합니다.
이 타입은 원시 미디어 데이터에 대해 Spring의 `org.springframework.util.MimeType` 및 `org.springframework.core.io.Resource`를 활용하여 메시지의 미디어 첨부 파일에 관한 데이터와 세부 정보를 포함합니다.
현재 OpenAI는 `audio/mp3` 및 `audio/wav` 오디오 타입만 지원합니다.

아래는 `gpt-audio-1.5` 모델을 사용하여 사용자 텍스트와 함께 오디오 바이트 배열 응답을 처리하는 코드 예시입니다:

```java
var userMessage = new UserMessage("Tell me joke about Spring Framework");

ChatResponse response = chatModel.call(new Prompt(List.of(userMessage),
        OpenAiChatOptions.builder()
            .model("gpt-audio-1.5")
            .outputModalities(List.of("text", "audio"))
            .outputAudio(new AudioParameters(Voice.ALLOY, AudioResponseFormat.WAV))
            .build()));

String text = response.getResult().getOutput().getText(); // 오디오 트랜스크립트

byte[] waveAudio = response.getResult().getOutput().getMedia().get(0).getDataAsByteArray(); // 오디오 데이터
```

오디오 출력을 생성하려면 `OpenAiChatOptions`에 `audio` 모달리티를 지정해야 합니다.
`AudioParameters` 클래스는 오디오 출력을 위한 음성(voice) 및 오디오 형식을 제공합니다.

## 메시지 파트 {#message-parts}

응답의 각 선택지(choice)는 `Generation`이며, 해당 `AssistantMessage`는 순서가 지정된 [메시지 파트](../../../models/chat.md#message-parts)로 선택지를 보관합니다:

| Chat Completions 필드 | 메시지 파트 |
| --- | --- |
| `reasoning_content` 또는 `reasoning` (OpenAI 호환 서버 전용) | 페이로드가 없고 추론 텍스트가 포함된 `ReasoningPart` |
| `content` | `TextPart` |
| `function` 도구 호출 | `ToolCallPart`. 도구 호출의 추가 필드가 있는 경우 해당 필드는 `OpaquePayload`가 됩니다([OpenAI 호환 제공자를 위한 도구 호출 추가 속성](../openai-compatible/index.md#tool-call-additional-properties) 참조). |
| `audio` | `MediaPart` |

각 파트는 추론(reasoning), 텍스트(text), 도구 호출(tool calls), 오디오(audio) 순서를 따릅니다.
콘텐츠가 없는 선택지에는 `TextPart`가 없지만, `getText()`는 이전과 마찬가지로 빈 문자열을 반환합니다.

어시스턴트 메시지가 다시 전송될 때, API에는 파트들을 교차(interleave)할 방법이 없으므로 해당 파트들은 단일 Chat Completions 메시지로 결합(fold)됩니다:

- 텍스트 파트들은 `content`로 결합됩니다.
- 추론 파트들은 다른 제공자가 일부 파트에 서명한 경우(예: Anthropic thinking) 추론이 전송되지 않거나 재생이 꺼져 있지 않은 한([다중 턴 대화에서 추론 콘텐츠 재생](../openai-compatible/index.md#replay-reasoning-content) 참조) `reasoning_content`로 결합됩니다.
- `ToolCallPart`들은 추가 필드가 복원된 상태로 `tool_calls`가 됩니다.
- 미디어 및 기타 파트는 전송되지 않습니다.

::: info
페이로드가 없는 추론 파트는 모든 제공자에 다시 재생할 수 있으므로, 다른 챗 모델이 서명 없이 생성한 추론은 히스토리가 `OpenAiChatModel`로 재생될 때 `reasoning_content`로 전송됩니다.
Responses 호환 서버 뒤에 있는 `gpt-oss`와 같은 오픈 가중치 모델이 반환하는 것처럼 암호화된 콘텐츠가 포함되지 않은 추론 항목을 가진 `OpenAiResponsesChatModel` 턴의 추론 텍스트가 이에 해당합니다.
대상 서버가 해당 필드를 거부하는 경우 `replayReasoningContent`를 `false`로 설정하세요([다중 턴 대화에서 추론 콘텐츠 재생](../openai-compatible/index.md#replay-reasoning-content) 참조).
:::

스트리밍 시 각 청크의 추론 및 텍스트 델타는 합성된 인덱스가 부여된 부분 파트(partial part)이므로, `MessageAggregator`가 하나의 `ReasoningPart`와 하나의 `TextPart`로 재구성합니다.
도구 호출이 스트리밍되는 동안 각 인수 델타는 부분 `ToolCallPart`로 즉시 도착하지만, 이는 표시용일 뿐 도구 호출이 아닙니다([스트리밍 도구 호출 인수](../../../tools/loop.md#streaming-tool-call-arguments) 참조).
모델이 도구 호출 생성을 완료하면 추가 청크가 해당 델타와 동일한 인덱스에서 완전한 `ToolCallPart`로 전달하며, 오직 이들만 `getToolCalls()`에 의해 반환됩니다.

## 구조화된 출력 {#_structured_outputs}

OpenAI는 모델이 제공된 `JSON Schema`를 엄격히 준수하는 응답을 생성하도록 보장하는 커스텀 [Structured Outputs](https://platform.openai.com/docs/guides/structured-outputs) API를 제공합니다.
기존 Spring AI의 모델 독립적인 [구조화된 출력](../../../structured-output/index.md) 외에도, 이러한 API는 향상된 제어 기능과 정밀도를 제공합니다.

::: info
현재 OpenAI는 [JSON 스키마 언어 하위 집합](https://developers.openai.com/api/docs/guides/structured-outputs#supported-schemas) 형식을 지원합니다.
:::

### 구성 {#_configuration}

Spring AI를 사용하면 `OpenAiChatOptions` 빌더를 사용하여 프로그래밍 방식으로 또는 애플리케이션 속성을 통해 원하는 응답 형식을 구성할 수 있습니다.

#### Chat Options 빌더 사용 {#_using_the_chat_options_builder}

아래와 같이 `OpenAiChatOptions` 빌더를 사용하여 프로그래밍 방식으로 응답 형식을 설정할 수 있습니다:

```java
String jsonSchema = """
        {
            "type": "object",
            "properties": {
                "steps": {
                    "type": "array",
                    "items": {
                        "type": "object",
                        "properties": {
                            "explanation": { "type": "string" },
                            "output": { "type": "string" }
                        },
                        "required": ["explanation", "output"],
                        "additionalProperties": false
                    }
                },
                "final_answer": { "type": "string" }
            },
            "required": ["steps", "final_answer"],
            "additionalProperties": false
        }
        """;

Prompt prompt = new Prompt("how can I solve 8x + 7 = -23",
        OpenAiChatOptions.builder()
            .model("gpt-5.4-mini")
            .responseFormat(ResponseFormat.builder()
                .type(ResponseFormat.Type.JSON_SCHEMA)
                .jsonSchema(jsonSchema)
                .build())
            .build());

ChatResponse response = openAiChatModel.call(prompt);
```

::: info
OpenAI의 [JSON 스키마 언어 하위 집합](https://developers.openai.com/api/docs/guides/structured-outputs#supported-schemas) 형식을 준수해야 합니다.
:::

#### BeanOutputConverter 유틸리티와 연동 {#_integrating_with_beanoutputconverter_utilities}

기존 [BeanOutputConverter](../../../structured-output/converters.md#_bean_output_converter) 유틸리티를 활용하여 도메인 객체로부터 JSON 스키마를 자동으로 생성하고, 나중에 구조화된 응답을 도메인별 인스턴스로 변환할 수 있습니다:

::: code-group

```java [Java]
record MathReasoning(
    @JsonProperty(required = true, value = "steps") Steps steps,
    @JsonProperty(required = true, value = "final_answer") String finalAnswer) {

    record Steps(
        @JsonProperty(required = true, value = "items") Items[] items) {

        record Items(
            @JsonProperty(required = true, value = "explanation") String explanation,
            @JsonProperty(required = true, value = "output") String output) {
        }
    }
}

var outputConverter = new BeanOutputConverter<>(MathReasoning.class);

var jsonSchema = outputConverter.getJsonSchema();

Prompt prompt = new Prompt("how can I solve 8x + 7 = -23",
        OpenAiChatOptions.builder()
            .model("gpt-5.4-mini")
            .responseFormat(ResponseFormat.builder()
                .type(ResponseFormat.Type.JSON_SCHEMA)
                .jsonSchema(jsonSchema)
                .build())
            .build());

ChatResponse response = openAiChatModel.call(prompt);
String content = response.getResult().getOutput().getText();

MathReasoning mathReasoning = outputConverter.convert(content);
```

```kotlin [Kotlin]
data class MathReasoning(
	val steps: Steps,
	@get:JsonProperty(value = "final_answer") val finalAnswer: String) {

	data class Steps(val items: Array<Items>) {

		data class Items(
			val explanation: String,
			val output: String)
	}
}

val outputConverter = BeanOutputConverter(MathReasoning::class.java)

val jsonSchema = outputConverter.jsonSchema;

val prompt = Prompt("how can I solve 8x + 7 = -23",
	OpenAiChatOptions.builder()
		.model("gpt-5.4-mini")
		.responseFormat(ResponseFormat.builder()
			.type(ResponseFormat.Type.JSON_SCHEMA)
			.jsonSchema(jsonSchema)
			.build())
		.build())

val response = openAiChatModel.call(prompt)
val content = response.getResult().getOutput().getText()

val mathReasoning = outputConverter.convert(content)
```

:::

::: info
JSON 스키마에서는 선택 사항이지만, 구조화된 응답이 올바르게 작동하려면 OpenAI에서 필수(required) 필드를 [의무화](https://developers.openai.com/api/docs/guides/structured-outputs#all-fields-must-be-required)하고 있습니다.
Kotlin 리플렉션은 타입의 null 허용 여부(nullability)와 파라미터의 기본값을 기반으로 어떤 속성이 필수인지 유추하므로, 대부분의 사용 사례에서 `@get:JsonProperty(required = true)`가 필요하지 않습니다.
속성 이름을 커스터마이즈할 때는 `@get:JsonProperty(value = "custom_name")`이 유용할 수 있습니다.
이 `@get:` 구문을 사용하여 관련 getter에 어노테이션이 생성되도록 하세요. [관련 문서](https://kotlinlang.org/docs/annotations.html#annotation-use-site-targets)를 참고하세요.
:::

#### 애플리케이션 속성을 통한 구성 {#_configuring_via_application_properties}

또는 OpenAI 자동 구성을 사용할 때 다음 애플리케이션 속성을 통해 원하는 응답 형식을 구성할 수 있습니다:

```application.properties
spring.ai.openai.api-key=YOUR_API_KEY
spring.ai.openai.chat.model=gpt-5.4-mini

spring.ai.openai.chat.response-format.type=JSON_SCHEMA
spring.ai.openai.chat.response-format.json-schema={"type":"object","properties":{"steps":{"type":"array","items":{"type":"object","properties":{"explanation":{"type":"string"},"output":{"type":"string"}},"required":["explanation","output"],"additionalProperties":false}},"final_answer":{"type":"string"}},"required":["steps","final_answer"],"additionalProperties":false}
spring.ai.openai.chat.response-format.strict=true
```

## 샘플 컨트롤러 {#_sample_controller}

새로운 Spring Boot 프로젝트를 [생성](https://start.spring.io/)하고 pom(또는 gradle) 의존성에 `spring-ai-starter-model-openai`를 추가합니다.

OpenAI 챗 모델을 활성화하고 구성하려면 `src/main/resources` 디렉터리 아래에 `application.properties` 파일을 추가합니다:

```application.properties
spring.ai.openai.api-key=YOUR_API_KEY
spring.ai.openai.chat.model=gpt-5.4-mini
```

::: tip
`api-key`를 본인의 OpenAI 인증 정보로 교체하세요.
:::

이렇게 하면 클래스에 주입할 수 있는 `OpenAiChatModel` 구현체가 생성됩니다.
다음은 텍스트 생성에 챗 모델을 사용하는 간단한 `@RestController` 클래스의 예시입니다.

```java
@RestController
public class ChatController {

    private final OpenAiChatModel chatModel;

    @Autowired
    public ChatController(OpenAiChatModel chatModel) {
        this.chatModel = chatModel;
    }

    @GetMapping("/ai/generate")
    public Map<String,String> generate(@RequestParam(value = "message", defaultValue = "Tell me a joke") String message) {
        return Map.of("generation", this.chatModel.call(message));
    }

    @GetMapping("/ai/generateStream")
	public Flux<ChatResponse> generateStream(@RequestParam(value = "message", defaultValue = "Tell me a joke") String message) {
        Prompt prompt = new Prompt(new UserMessage(message));
        return this.chatModel.stream(prompt);
    }
}
```

## 수동 구성 {#_manual_configuration}

[OpenAiChatModel](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-openai/src/main/java/org/springframework/ai/openai/OpenAiChatModel.java)은 `ChatModel` 및 `StreamingChatModel`을 구현하며 공식 OpenAI Java SDK를 사용하여 OpenAI 서비스에 연결합니다.

프로젝트의 Maven `pom.xml` 파일에 `spring-ai-openai` 의존성을 추가합니다:

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-openai</artifactId>
</dependency>
```

또는 Gradle `build.gradle` 빌드 파일에 추가합니다.

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-openai'
}
```

::: tip
빌드 파일에 Spring AI BOM을 추가하려면 [의존성 관리](../../../get-started/project-setup.md#dependency-management) 섹션을 참고하세요.
:::

다음으로 `OpenAiChatModel`을 생성하고 이를 텍스트 생성에 사용합니다:

```java
var chatModel = OpenAiChatModel.builder()
    .options(OpenAiChatOptions.builder()
        .apiKey(System.getenv("OPENAI_API_KEY"))
        .model("gpt-5.4-mini")
        .maxCompletionTokens(200)
        .build())
    .build();

ChatResponse response = this.chatModel.call(
    new Prompt("Generate the names of 5 famous pirates."));

// 또는 스트리밍 응답 사용 시
Flux<ChatResponse> response = this.chatModel.stream(
    new Prompt("Generate the names of 5 famous pirates."));
```

`OpenAiChatOptions`는 챗 요청에 대한 구성 정보를 제공합니다.
`OpenAiChatOptions.Builder`는 챗 구성을 위한 유연한(fluent) 옵션 빌더입니다.

## API 키 관리 {#_api_key_management}

Spring AI는 `ApiKey` 인터페이스와 그 구현체를 통해 유연한 API 키 관리를 제공합니다.
기본 구현체인 `SimpleApiKey`는 대부분의 사용 사례에 적합하지만, 더 복잡한 시나리오를 위한 커스텀 구현체를 생성할 수도 있습니다.

### 기본 구성 {#_default_configuration}

기본적으로 Spring Boot 자동 구성은 `spring.ai.openai.api-key` 속성을 사용하여 API 키 빈을 생성합니다:

```properties
spring.ai.openai.api-key=your-api-key-here
```

### 커스텀 API 키 구성 {#_custom_api_key_configuration}

빌더 패턴을 사용하여 자체 `ApiKey` 구현체로 `OpenAiChatModel`의 커스텀 인스턴스를 생성할 수 있습니다:

```java
ApiKey customApiKey = new ApiKey() {
    @Override
    public String getValue() {
        // API 키 조회를 위한 커스텀 로직
        return "your-api-key-here";
    }
};

// 커스텀 API 키로 챗 모델 생성
OpenAiChatModel chatModel = OpenAiChatModel.builder()
    .options(OpenAiChatOptions.builder()
        .apiKey(customApiKey.getValue())
        .build())
    .build();
// 커스텀 챗 모델을 사용하여 ChatClient 빌드
ChatClient openAiChatClient = ChatClient.builder(chatModel).build();
```

이는 다음과 같은 경우에 유용합니다:

- 안전한 키 저장소에서 API 키를 조회해야 하는 경우
- API 키를 동적으로 순환(rotate)해야 하는 경우
- 커스텀 API 키 선택 로직을 구현해야 하는 경우

## 관찰 가능성 {#_observability}

Spring AI는 모든 OpenAI 호출에 대해 두 가지 계층에서 Micrometer 관찰(observation)을 생성합니다:

- ***챗 모델 계층(Chat-model layer).*** `gen_ai.client.operation` 관찰은 `OpenAiChatModel.call(…)` 또는 `.stream(…)`에 대한 모든 호출을 래핑하며, 요청 파라미터, 응답 메타데이터, 토큰 사용량을 포함합니다.
  전체 태그 및 메트릭 목록은 [관찰 가능성 참고 자료](../../../observability/index.md)를 확인하세요.
- ***HTTP 계층(HTTP layer).*** `okhttp.requests` 관찰은 OpenAI API에 대한 모든 HTTP 시도를 래핑하며 HTTP 메서드, URI, 상태 코드 및 예외 태그를 포함합니다.
  각 요청은 모든 다운스트림 서비스(AI 게이트웨이, OpenAI 호환 추론 서버, 프록시)로 네트워크 상에 `traceparent`를 전파합니다.

`spring-boot-starter-actuator`와 트레이싱 브리지(`micrometer-tracing-bridge-otel` 또는 `micrometer-tracing-bridge-brave`)가 포함된 Spring Boot 애플리케이션에서는 별도의 활성화 설정(opt-in) 없이 두 계층이 모두 자동으로 연결됩니다.
Spring Boot 애플리케이션이 아닌 경우 `OpenAiChatModel.builder()`에 `ObservationRegistry`를 전달하세요:

```java
OpenAiChatModel chatModel = OpenAiChatModel.builder()
    .options(...)
    .observationRegistry(observationRegistry)
    .build();
```

### 커넥션 풀 메트릭 (선택 사항) {#_connection_pool_metrics_opt_in}

Spring AI는 추가적으로 OkHttp 커넥션 풀 게이지(`state=active|idle` 및 `client.kind=sync|async`를 가진 `okhttp.pool.connection.count`)를 애플리케이션의 `MeterRegistry`에 바인딩할 수 있습니다.
이는 보조 텔레메트리(telemetry)로 용량 튜닝에는 유용하지만 트레이싱이나 요청별 지연 시간 측정에는 필수적이지 않으므로 기본적으로 비활성화되어 있습니다.

Spring Boot 애플리케이션에서 이를 활성화하려면 다음과 같이 설정합니다:

```properties
spring.ai.openai.chat.connection-pool-metrics-enabled=true
```

Spring Boot 애플리케이션이 아닌 경우 레지스트리를 빌더에 직접 전달하세요. 레지스트리가 제공되면 게이지가 바인딩됩니다:

```java
OpenAiChatModel chatModel = OpenAiChatModel.builder()
    .options(...)
    .observationRegistry(observationRegistry)
    .meterRegistry(meterRegistry)
    .build();
```

### HTTP 디스패처 익스큐터(고급) {#_http_dispatcher_executor_advanced}

기본적으로 Spring AI는 SDK의 기본 동작을 복제하여 플랫폼 스레드의 언바운디드(unbounded) 풀인 OkHttp 디스패처의 익스큐터를 관리합니다.
HTTP 동시성이 높은 워크로드의 경우 또는 Java 21 이상의 가상 스레드(virtual threads)를 활용하려면 고유한 `ExecutorService`를 제공할 수 있습니다:

```java
OpenAiChatModel chatModel = OpenAiChatModel.builder()
    .options(...)
    .httpClientBuilderCustomizer(httpClient -> httpClient
        .dispatcherExecutorService(Executors.newVirtualThreadPerTaskExecutor()))
    .build();
```

동일한 익스큐터가 동기 및 비동기(스트리밍) 클라이언트를 모두 지원합니다.
직접 익스큐터를 제공하는 경우 해당 수명 주기는 사용자가 관리해야 하며, Spring AI는 이에 대해 `shutdown()`을 호출하지 않습니다.
생략하면 내부 익스큐터가 자동으로 생성되고 정리됩니다.

::: warning
***스트리밍 HTTP 관찰은 챗 모델 관찰 아래에 부모-자식 관계로 묶이지 않습니다***

동기식 호출의 경우 `okhttp.requests` 스팬(span)이 `gen_ai.client.operation` 스팬 아래에 올바르게 중첩되어 전체 트레이스 트리가 예상대로 형성됩니다.

스트리밍 호출의 경우 `okhttp.requests` 스팬이 실행되어 레지스트리에 기록되고, 타이머가 `MeterRegistry`에 기록되며, 아웃바운드 요청에 `traceparent`가 계속 전파되지만, 해당 스팬은 챗 모델 스팬 아래에 중첩되지 ***않습니다***.
이는 OpenAI SDK의 비동기 스트리밍 구현체가 Spring AI의 HTTP 클라이언트를 호출하기 전에 `ForkJoinPool.commonPool()`로 이동하여, 그 경계에서 호출 스레드의 관찰 컨텍스트를 잃어버리기 때문입니다.
Spring AI는 HTTP 클라이언트 래퍼 내에서 해당 컨텍스트를 복구할 수 없습니다.

트레이싱 UI에서 스트리밍 HTTP 스팬을 부모 챗 모델 스팬과 연관 지어야 하는 경우, 호스트가 `api.openai.com`인 스팬 이름 `okhttp.requests`로 필터링한 후 트레이스 ID 또는 타임스탬프 범위로 해당 `gen_ai.client.operation` 스팬과 조인(join)하세요.
스트리밍에 대한 내장 부모 연결 기능은 상위(upstream) OpenAI Java SDK에서 개선을 추진 중입니다.
:::

## HTTP 클라이언트 커스터마이징 {#_customizing_the_http_client}

Spring AI는 내부적으로 공식 `openai-java` SDK를 사용하며, `SpringAiOpenAiHttpClient.Builder`로 빌드된 커스텀 OkHttp 클라이언트로 HTTP 전송을 구성합니다.
하나 이상의 `OpenAiHttpClientBuilderCustomizer` 빈을 노출하여 기본 `OkHttpClient`가 생성되기 전에 해당 빌더를 가로챌 수 있습니다.
각 커스터마이저는 모든 OpenAI 모델(chat, embedding, image, audio, moderation)에서 사용하는 동일한 빌더를 전달받으므로 커스터마이징이 균일하게 적용됩니다.

```java
@FunctionalInterface
public interface OpenAiHttpClientBuilderCustomizer {
    void customize(SpringAiOpenAiHttpClient.Builder builder);
}
```

일반적인 사용 사례는 다음과 같습니다:

- OkHttp `Interceptor` 인스턴스 등록 (인증, 전파 헤더, 커스텀 로깅)
- 디스패처 `ExecutorService` 교체 (예: 비동기 I/O를 가상 스레드로 라우팅)
- 프록시, SSL, 호스트 이름 검증 설정 또는 빌더에 노출된 커넥션 풀 크기 조정

여러 커스터마이저가 존재하는 경우 Spring AI 자체 기본값 이후에 `@Order` / `Ordered` 순서대로 적용되므로 사용자 코드가 우선합니다.

`OpenAi*Model.Builder`를 통해 모델을 수동으로 연결할 때도 동일한 훅(hook)을 사용할 수 있습니다:

```java
var chatModel = OpenAiChatModel.builder()
    .options(OpenAiChatOptions.builder().model("gpt-4o").build())
    .httpClientBuilderCustomizer(myCustomizer)
    .build();
```