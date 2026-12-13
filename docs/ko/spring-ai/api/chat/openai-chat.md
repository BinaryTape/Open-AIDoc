# OpenAI Chat

Spring AI는 ChatGPT를 개발한 OpenAI의 다양한 AI 언어 모델을 지원합니다. OpenAI는 업계 최고 수준의 텍스트 생성 모델과 임베딩(embedding)을 선보이며 AI 기반 텍스트 생성에 대한 관심을 불러일으키는 데 중추적인 역할을 해왔습니다.

::: info
버전 `2.0.0-M5`부터 Spring AI는 모든 OpenAI 모델의 내부 구현에 공식 `openai-java` SDK를 사용합니다. 이 전환은 매끄럽게 이루어질 예정이며, 기존의 OpenAI API 프로퍼티 및 빌더 사용자에게 발생하는 하위 호환성 문제(breaking changes)는 없습니다. 문제를 발견하면 [Spring AI GitHub Issues](https://github.com/spring-projects/spring-ai/issues)로 제보해 주시기 바랍니다.
:::

## 사전 준비 사항 {#_prerequisites}

ChatGPT 모델에 접근하려면 OpenAI에서 API를 생성해야 합니다.

[OpenAI 회원가입 페이지](https://platform.openai.com/signup)에서 계정을 생성하고, [API Keys 페이지](https://platform.openai.com/account/api-keys)에서 토큰을 생성하세요.

Spring AI 프로젝트에는 openai.com에서 발급받은 `API Key` 값으로 설정해야 하는 `spring.ai.openai.api-key`라는 설정 프로퍼티가 정의되어 있습니다.

이 설정 프로퍼티는 `application.properties` 파일에 설정할 수 있습니다.

```properties
spring.ai.openai.api-key=<your-openai-api-key>
```

API 키와 같은 민감한 정보를 다룰 때 보안을 강화하기 위해 Spring Expression Language(SpEL)를 사용하여 커스텀 환경 변수를 참조할 수 있습니다.

```yaml
# application.yml
spring:
  ai:
    openai:
      api-key: ${OPENAI_API_KEY}
```

```bash
# 환경 변수 또는 .env 파일
export OPENAI_API_KEY=<your-openai-api-key>
```

애플리케이션 코드에서 프로그래밍 방식으로 이 설정을 지정할 수도 있습니다.

```java
// 안전한 소스 또는 환경 변수에서 API 키 조회
String apiKey = System.getenv("OPENAI_API_KEY");
```

### 연결 세부 정보 {#_connection_details}

기본 URL(Base URL)과 API 키는 `OpenAiConnectionDetails` 타입의 Spring Boot `ConnectionDetails` 빈을 통해 확인됩니다.
기본적으로 이 빈은 `spring.ai.openai.base-url` 및 `spring.ai.openai.api-key` 프로퍼티를 기반으로 동작합니다.
컨테이너에서 실행 중인 OpenAI 호환 모델 서버(예: Testcontainers 또는 Docker Compose 사용)를 대상으로 개발하거나 테스트하려면 해당 컨테이너를 가리키는 고유한 `OpenAiConnectionDetails` 빈을 선언하세요. 이 빈은 해당 두 프로퍼티보다 우선 적용되지만, `spring.ai.openai.chat.base-url` 및 `spring.ai.openai.chat.api-key`와 같은 모델 레벨의 오버라이드 설정이 여전히 최우선으로 적용됩니다.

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

빈 API 키는 대부분의 로컬 OpenAI 호환 서버가 요구하는 대로 인증을 비활성화합니다.

### 리포지토리 및 BOM 추가 {#_add_repositories_and_bom}

Spring AI 아티팩트는 Maven Central 및 Spring Snapshot 리포지토리에 배포됩니다.
빌드 시스템에 이러한 리포지토리를 추가하려면 [아티팩트 리포지토리(Artifact Repositories)](../../getting-started.md#artifact-repositories) 섹션을 참조하세요.

의존성 관리를 돕기 위해 Spring AI는 전체 프로젝트에서 일관된 버전의 Spring AI를 사용할 수 있도록 BOM(Bill of Materials)을 제공합니다. 빌드 시스템에 Spring AI BOM을 추가하려면 [의존성 관리(Dependency Management)](../../getting-started.md#dependency-management) 섹션을 참조하세요.

## 자동 설정(Auto-configuration) {#_auto_configuration}

::: info
Spring AI 자동 설정 및 스타터 모듈의 아티팩트 이름에 중요한 변경 사항이 있었습니다.
자세한 내용은 [업그레이드 노트](https://docs.spring.io/spring-ai/reference/upgrade-notes.html)를 참조하세요.
:::

Spring AI는 OpenAI Chat Client를 위한 Spring Boot 자동 설정을 제공합니다.
이를 활성화하려면 프로젝트의 Maven `pom.xml` 또는 Gradle `build.gradle` 빌드 파일에 다음 의존성을 추가하세요.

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
빌드 파일에 Spring AI BOM을 추가하려면 [의존성 관리(Dependency Management)](../../getting-started.md#dependency-management) 섹션을 참조하세요.
:::

### Chat 프로퍼티 {#_chat_properties}

#### 재시도(Retry) 프로퍼티 {#_retry_properties}

`spring.ai.retry` 접두사는 OpenAI 채팅 모델의 재시도 메커니즘을 구성하는 데 사용되는 프로퍼티 접두사입니다.

| 프로퍼티 | 설명 | 기본값 |
| --- | --- | --- |
| spring.ai.retry.max-attempts | 최대 재시도 횟수. | 10 |
| spring.ai.retry.backoff.initial-interval | 지수 백오프(exponential backoff) 정책의 초기 대기 시간. | 2 sec. |
| spring.ai.retry.backoff.multiplier | 백오프 간격 배수. | 5 |
| spring.ai.retry.backoff.max-interval | 최대 백오프 시간. | 3 min. |
| spring.ai.retry.on-client-errors | false인 경우 NonTransientAiException을 발생시키며, `4xx` 클라이언트 에러 코드에 대해 재시도를 시도하지 않음 | false |
| spring.ai.retry.exclude-on-http-codes | 재시도를 트리거하지 않아야 하는 HTTP 상태 코드 목록 (예: NonTransientAiException 발생). | empty |
| spring.ai.retry.on-http-codes | 재시도를 트리거해야 하는 HTTP 상태 코드 목록 (예: TransientAiException 발생). | empty |

#### 연결(Connection) 프로퍼티 {#_connection_properties}

`spring.ai.openai` 접두사는 OpenAI에 연결하는 데 사용되는 프로퍼티 접두사입니다.

| 프로퍼티 | 설명 | 기본값 |
| --- | --- | --- |
| spring.ai.openai.base-url | 연결할 URL | [api.openai.com](https://api.openai.com) |
| spring.ai.openai.api-key | API 키 | - |
| spring.ai.openai.organization-id | 선택 사항으로, API 요청에 사용할 조직(organization)을 지정할 수 있습니다. | - |
| spring.ai.openai.project-id | 선택 사항으로, API 요청에 사용할 프로젝트를 지정할 수 있습니다. | - |
| spring.ai.openai.timeout | OpenAI 클라이언트의 요청 타임아웃. | 60 sec. |
| spring.ai.openai.max-retries | OpenAI 클라이언트의 최대 재시도 횟수. | 3 |
| spring.ai.openai.proxy | OpenAI 클라이언트의 프록시 설정. | - |
| spring.ai.openai.custom-headers | OpenAI 클라이언트 요청에 추가할 커스텀 HTTP 헤더. | empty |
| spring.ai.openai.connection-pool-metrics-enabled | 내부 OkHttp 클라이언트의 커넥션 풀 메트릭 활성화 여부. | false |

::: tip
여러 조직에 속해 있거나 레거시 사용자 API 키를 통해 프로젝트에 접근하는 사용자는 API 요청에 사용할 조직 및 프로젝트를 선택적으로 지정할 수 있습니다.
해당 API 요청으로 인한 사용량은 지정된 조직 및 프로젝트의 사용량으로 집계됩니다.
:::

#### User-Agent 헤더 {#_user_agent_header}

Spring AI는 OpenAI로 전송되는 모든 요청에 `User-Agent: spring-ai` 헤더를 자동으로 전송합니다.
이를 통해 OpenAI는 분석 및 지원 목적으로 Spring AI에서 발생한 요청을 식별할 수 있습니다.
이 헤더는 자동으로 전송되며 Spring AI 사용자의 별도 설정이 필요하지 않습니다.

OpenAI 호환 서비스를 구축하는 API 제공자라면 서버의 인바운드 요청에서 `User-Agent` HTTP 헤더를 읽어 Spring AI 사용량을 추적할 수 있습니다.

#### 구성 프로퍼티(Configuration Properties) {#_configuration_properties}

::: info
채팅 자동 설정의 활성화 및 비활성화는 이제 `spring.ai.model.chat` 접두사를 사용하는 최상위 프로퍼티를 통해 구성됩니다.

활성화하려면: spring.ai.model.chat=openai (기본적으로 활성화되어 있음)

비활성화하려면: spring.ai.model.chat=none (또는 openai와 일치하지 않는 임의의 값)

이 변경 사항은 다중 모델 구성을 지원하기 위해 적용되었습니다.
:::

`spring.ai.openai.chat` 접두사는 OpenAI의 채팅 모델 구현을 구성하는 데 사용되는 프로퍼티 접두사입니다.

| 프로퍼티 | 설명 | 기본값 |
| --- | --- | --- |
| spring.ai.openai.chat.enabled (제거되었으며 더 이상 유효하지 않음) | OpenAI 채팅 모델 활성화. | true |
| spring.ai.model.chat | OpenAI 채팅 모델 활성화. | openai |
| spring.ai.openai.chat.base-url | 채팅 전용 URL을 제공하기 위한 `spring.ai.openai.base-url` 프로퍼티의 선택적 오버라이드. | - |
| spring.ai.openai.chat.api-key | 채팅 전용 API 키를 제공하기 위한 `spring.ai.openai.api-key`의 선택적 오버라이드. | - |
| spring.ai.openai.chat.organization-id | 선택 사항으로, API 요청에 사용할 조직을 지정할 수 있습니다. | - |
| spring.ai.openai.chat.project-id | 선택 사항으로, API 요청에 사용할 프로젝트를 지정할 수 있습니다. | - |
| spring.ai.openai.chat.model | 사용할 OpenAI 채팅 모델의 이름입니다. `gpt-5-mini`, `gpt-4o`, `gpt-4o-mini`, `gpt-4-turbo` 등의 모델 중에서 선택할 수 있습니다. 자세한 내용은 [models](https://platform.openai.com/docs/models) 페이지를 참조하세요. | `gpt-5-mini` |
| spring.ai.openai.chat.temperature | 생성된 응답의 창의성을 제어하는 샘플링 온도(sampling temperature)입니다. 값이 높을수록 출력이 더욱 무작위적이 되고, 값이 낮을수록 결과가 집중적이고 결정론적(deterministic)이 됩니다. 동일한 완성 요청에서 `temperature`와 `top_p`를 함께 수정하는 것은 두 설정 간의 상호작용을 예측하기 어렵기 때문에 권장되지 않습니다. | 0.8 |
| spring.ai.openai.chat.frequency-penalty | -2.0에서 2.0 사이의 숫자입니다. 양수 값은 지금까지 텍스트에 나타난 기존 빈도를 기반으로 새 토큰에 페널티를 부여하여, 모델이 동일한 줄을 그대로 반복할 가능성을 줄입니다. | 0.0f |
| spring.ai.openai.chat.logit-bias | 완성 결과에 지정된 토큰이 나타날 확률을 수정합니다. | - |
| spring.ai.openai.chat.max-tokens | 채팅 완성에서 생성할 최대 토큰 수입니다. 입력 토큰과 생성된 토큰의 총 길이는 모델의 컨텍스트 길이에 의해 제한됩니다. **추론(reasoning) 모델이 아닌 경우에 사용** (예: gpt-4o, gpt-3.5-turbo). **추론 모델에는 사용할 수 없음** (예: o1, o3, o4-mini 시리즈). **maxCompletionTokens와 상호 배타적임** - 둘 다 설정하면 API 에러가 발생합니다. | - |
| spring.ai.openai.chat.max-completion-tokens | 완성에 대해 생성될 수 있는 토큰 수의 상한선이며, 가시적인 출력 토큰과 추론 토큰을 포함합니다. **추론 모델에 필수** (예: o1, o3, o4-mini 시리즈). **비추론 모델에는 사용할 수 없음** (예: gpt-4o, gpt-3.5-turbo). **maxTokens와 상호 배타적임** - 둘 다 설정하면 API 에러가 발생합니다. | - |
| spring.ai.openai.chat.n | 각 입력 메시지에 대해 생성할 채팅 완성 선택지의 수입니다. 모든 선택지에 걸쳐 생성된 토큰 수를 기준으로 요금이 청구되므로 주의하세요. 비용을 최소화하려면 `n`을 1로 유지하세요. | 1 |
| spring.ai.openai.chat.store | 모델 학습 등에 사용하기 위해 이 채팅 완성 요청의 출력을 저장할지 여부 | false |
| spring.ai.openai.chat.metadata | 채팅 완성 대시보드에서 완성을 필터링하는 데 사용되는 개발자 정의 태그 및 값 | empty map |
| spring.ai.openai.chat.output-modalities | 이 요청에 대해 모델이 생성하기를 원하는 출력 타입입니다. 대부분의 모델은 텍스트 생성이 가능하며 이것이 기본값입니다. `gpt-audio` 모델은 오디오 생성에도 사용할 수 있습니다. 이 모델에 텍스트 및 오디오 응답을 모두 생성하도록 요청하려면 `text`, `audio`를 사용할 수 있습니다. 스트리밍에서는 지원되지 않습니다. | - |
| spring.ai.openai.chat.output-audio | 오디오 생성을 위한 오디오 매개변수입니다. `output-modalities`: `audio`로 오디오 출력을 요청할 때 필수입니다. `gpt-audio` 모델이 필요하며 스트리밍 완성에서는 지원되지 않습니다. | - |
| spring.ai.openai.chat.presence-penalty | -2.0에서 2.0 사이의 숫자입니다. 양수 값은 지금까지 텍스트에 나타났는지 여부에 따라 새 토큰에 페널티를 부여하여, 모델이 새로운 주제에 대해 이야기할 가능성을 높입니다. | - |
| spring.ai.openai.chat.response-format.type | `GPT-4o`, `GPT-4o mini`, `GPT-4 Turbo` 및 `gpt-3.5-turbo-1106` 이후의 모든 `GPT-3.5 Turbo` 모델과 호환됩니다. `JSON_OBJECT` 타입은 모델이 유효한 JSON을 생성하도록 보장하는 JSON 모드를 활성화합니다. `JSON_SCHEMA` 타입은 모델이 제공된 JSON 스키마와 일치하도록 보장하는 [구조화된 출력(Structured Outputs)](https://platform.openai.com/docs/guides/structured-outputs)을 활성화합니다. JSON_SCHEMA 타입은 `responseFormat.schema` 프로퍼티도 함께 설정해야 합니다. | - |
| spring.ai.openai.chat.response-format.name | 응답 형식 스키마 이름. `responseFormat.type=JSON_SCHEMA`인 경우에만 적용 가능 | custom_schema |
| spring.ai.openai.chat.response-format.schema | 응답 형식 JSON 스키마. `responseFormat.type=JSON_SCHEMA`인 경우에만 적용 가능 | - |
| spring.ai.openai.chat.response-format.strict | 응답 형식 JSON 스키마 준수 엄격성. `responseFormat.type=JSON_SCHEMA`인 경우에만 적용 가능 | - |
| spring.ai.openai.chat.seed | 이 기능은 베타(Beta) 버전입니다. 지정된 경우 시스템은 동일한 시드와 매개변수로 반복된 요청이 동일한 결과를 반환하도록 결정론적으로 샘플링하기 위해 최선을 다합니다. | - |
| spring.ai.openai.chat.stop | API가 추가 토큰 생성을 중단하게 되는 최대 4개의 시퀀스. | - |
| spring.ai.openai.chat.top-p | 온도를 사용한 샘플링의 대안인 핵 샘플링(nucleus sampling)으로, 모델이 `top_p` 확률 질량을 가진 토큰의 결과를 고려합니다. 따라서 0.1은 상위 10% 확률 질량을 구성하는 토큰만 고려됨을 의미합니다. 일반적으로 이 값이나 `temperature` 중 하나만 수정하고 둘 다 수정하지 않는 것을 권장합니다. | - |
| spring.ai.openai.chat.tools | 모델이 호출할 수 있는 도구 목록입니다. 현재는 도구로서 함수(function)만 지원됩니다. 모델이 JSON 입력을 생성할 수 있는 함수 목록을 제공하는 데 사용합니다. | - |
| spring.ai.openai.chat.tool-choice | 모델이 호출하는 함수(있는 경우)를 제어합니다. `none`은 모델이 함수를 호출하지 않고 대신 메시지를 생성함을 의미합니다. `auto`는 모델이 메시지 생성과 함수 호출 중에서 선택할 수 있음을 의미합니다. `{"type: "function", "function": {"name": "my_function"}}`을 통해 특정 함수를 지정하면 모델이 해당 함수를 강제로 호출하도록 합니다. 함수가 없는 경우 `none`이 기본값입니다. 함수가 있는 경우 `auto`가 기본값입니다. | - |
| spring.ai.openai.chat.user | 최종 사용자를 나타내는 고유 식별자로, OpenAI가 오남용을 모니터링하고 감지하는 데 도움이 될 수 있습니다. | - |
| spring.ai.openai.chat.stream-usage | (스트리밍 전용) 전체 요청에 대한 토큰 사용량 통계가 포함된 청크를 추가하려면 설정합니다. 이 청크의 `choices` 필드는 빈 배열이며 다른 모든 청크에도 usage 필드가 포함되지만 null 값을 가집니다. | false |
| spring.ai.openai.chat.parallel-tool-calls | 도구 사용 중 [병렬 함수 호출(parallel function calling)](https://platform.openai.com/docs/guides/function-calling/parallel-function-calling)을 활성화할지 여부. | true |
| spring.ai.openai.chat.reasoning-effort | 이를 지원하는 모델의 추론 노력을 제어합니다. 이 값은 OpenAI Chat Completions API로 전달되며, 선택한 모델에서 지원하는 값만 사용해야 합니다. 추론이 활성화되었을 때 함수 도구를 지원하지 않는 모델의 경우 이를 `none`으로 설정하거나 호환되는 API/모델 조합을 사용하세요. | - |
| spring.ai.openai.chat.prompt-cache-key | 유사한 요청에 대한 캐시 적중률을 최적화하기 위해 OpenAI에서 사용하는 캐시 키입니다. 지연 시간을 개선하고 비용을 절감합니다. 캐싱 목적으로 사용되던 지원 중단된 `user` 필드를 대체합니다. [자세히 알아보기](https://platform.openai.com/docs/guides/prompt-caching). | - |
| spring.ai.openai.chat.safety-identifier | OpenAI가 사용 정책을 위반하는 사용자를 감지하는 데 도움이 되는 안정적인 식별자입니다. 해시된 값이어야 합니다(예: 해시된 사용자 이름 또는 이메일). 안전 추적을 위해 사용되던 지원 중단된 `user` 필드를 대체합니다. [자세히 알아보기](https://platform.openai.com/docs/guides/safety-best-practices#safety-identifiers). | - |
| spring.ai.openai.chat.http-headers | 채팅 완성 요청에 추가할 선택적 HTTP 헤더. `api-key`를 재정의하려면 `Authorization` 헤더 키를 사용해야 하며, 키 값 앞에 `Bearer ` 접두사를 붙여야 합니다. | - |
| spring.ai.openai.chat.tool-callbacks | ChatModel에 등록할 도구 콜백(Tool Callbacks). | - |
| spring.ai.openai.chat.service-tier | 요청 처리에 사용되는 [처리 유형(processing type)](https://platform.openai.com/docs/api-reference/responses/create#responses_create-service_tier)을 지정합니다. | - |
| spring.ai.openai.chat.extra-body | 요청에 포함할 추가 매개변수입니다. JSON 요청의 최상위 레벨로 평탄화(flatten)되는 모든 키-값 쌍을 허용합니다. 표준 OpenAI API를 넘어선 매개변수를 지원하는 OpenAI 호환 서버(vLLM, Ollama 등)와 함께 사용하기 위한 것입니다. 공식 OpenAI API는 알 수 없는 매개변수를 400 에러로 거부합니다. 자세한 내용은 [OpenAI 호환 서버에서 추가 매개변수 사용하기](#openai-compatible-servers)를 참조하세요. | - |
| spring.ai.openai.chat.replay-reasoning-content | 이전 어시스턴트 메시지의 추론 콘텐츠를 다음 요청의 `reasoning_content` 프로퍼티로 다시 보낼지 여부입니다. DeepSeek의 thinking mode와 같은 OpenAI 호환 추론 엔드포인트는 이 프로퍼티를 요구하며 이 프로퍼티가 없으면 요청을 거부하는 반면, Groq와 같은 다른 엔드포인트는 프로퍼티 자체를 거부합니다. 후자의 경우 `false`로 설정하세요. 기본값은 존재할 때마다 다시 전달(replay)하는 것입니다. | - |

::: info
OpenAI 호환 API를 노출하는 로컬 Docker Model Runner를 사용하는 경우, 서버에서 요구한다면 기본 URL 뒤에 `/v1`을 추가해야 할 수 있습니다.
예를 들면 `http://localhost:12434/engines` 대신 `spring.ai.openai.chat.base-url=http://localhost:12434/engines/v1`과 같이 지정합니다.
:::

::: info
`gpt-5`, `gpt-5-mini`, `gpt-5-nano`와 같은 GPT-5 모델을 사용할 때는 `temperature` 매개변수가 지원되지 않습니다.
이러한 모델은 추론에 최적화되어 있으며 온도를 사용하지 않습니다.
온도 값을 지정하면 에러가 발생합니다.
반면 `gpt-5-chat`과 같은 대화형 모델은 `temperature` 매개변수를 지원합니다.
:::

::: info
`ChatModel` 및 `EmbeddingModel` 구현체에 대해 공통 `spring.ai.openai.base-url` 및 `spring.ai.openai.api-key`를 재정의할 수 있습니다.
`spring.ai.openai.chat.base-url` 및 `spring.ai.openai.chat.api-key` 프로퍼티가 설정된 경우 공통 프로퍼티보다 우선합니다.
이는 서로 다른 모델 및 모델 엔드포인트에 대해 서로 다른 OpenAI 계정을 사용하려는 경우에 유용합니다.
:::

::: tip
`spring.ai.openai.chat`으로 시작하는 모든 프로퍼티는 `Prompt` 호출 시 요청별 [런타임 옵션](#chat-options)을 추가하여 런타임에 오버라이드할 수 있습니다.
:::

### 토큰 제한 매개변수: 모델별 사용법 {#_token_limit_parameters_model_specific_usage}

OpenAI는 토큰 생성 제한을 제어하기 위해 상호 배타적인 두 가지 매개변수를 제공합니다.

| 매개변수 | 사용 사례 | 호환 모델 |
| --- | --- | --- |
| `maxTokens` | 비추론 모델 | gpt-4o, gpt-4o-mini, gpt-4-turbo, gpt-3.5-turbo |
| `maxCompletionTokens` | 추론 모델 | o1, o1-mini, o1-preview, o3, o4-mini 시리즈 |

::: warning
이 매개변수들은 ***상호 배타적***입니다. 둘 다 설정하면 OpenAI에서 API 에러가 반환됩니다.
:::

#### 사용 예시 {#_usage_examples}

***비추론 모델의 경우 (gpt-4o, gpt-3.5-turbo):***

```java
ChatResponse response = chatModel.call(
    new Prompt(
        "Explain quantum computing in simple terms.",
        OpenAiChatOptions.builder()
            .model("gpt-4o")
            .maxTokens(150)  // 비추론 모델에는 maxTokens 사용
        .build()
    ));
```

***추론 모델의 경우 (o1, o3 시리즈):***

```java
ChatResponse response = chatModel.call(
    new Prompt(
        "Solve this complex math problem step by step: ...",
        OpenAiChatOptions.builder()
            .model("o1-preview")
            .maxCompletionTokens(1000)  // 추론 모델에는 maxCompletionTokens 사용
        .build()
    ));
```

***빌더 패턴 유효성 검사:***
OpenAI ChatOptions 빌더는 "마지막 설정 우선(last-set-wins)" 방식으로 상호 배타성을 자동으로 적용합니다.

```java
// 이 코드는 자동으로 maxTokens를 지우고 maxCompletionTokens를 사용합니다.
OpenAiChatOptions options = OpenAiChatOptions.builder()
    .maxTokens(100)           // 먼저 설정
    .maxCompletionTokens(200) // maxTokens를 지우고 경고를 로깅함
    .build();

// 결과: maxTokens = null, maxCompletionTokens = 200
```

## 런타임 옵션 {#chat-options}

[OpenAiChatOptions.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-openai/src/main/java/org/springframework/ai/openai/OpenAiChatOptions.java) 클래스는 사용할 모델, 온도, 빈도 페널티 등과 같은 모델 구성을 제공합니다.

시작 시 기본 옵션은 `OpenAiChatModel(api, options)` 생성자 또는 `spring.ai.openai.chat.*` 프로퍼티를 통해 구성할 수 있습니다.

런타임에는 `Prompt` 호출 시 요청별 새 옵션을 추가하여 기본 옵션을 재정의할 수 있습니다.
예를 들어 특정 요청에 대해 기본 모델과 온도를 오버라이드하려면 다음과 같이 합니다.

```java
ChatResponse response = chatModel.call(
    new Prompt(
        "Generate the names of 5 famous pirates.",
        OpenAiChatOptions.builder()
            .model("gpt-4o")
            .temperature(0.4)
        .build()
    ));
```

::: tip
모델별 [OpenAiChatOptions](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-openai/src/main/java/org/springframework/ai/openai/OpenAiChatOptions.java) 외에도, [ChatOptions#builder()](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/chat/prompt/DefaultChatOptionsBuilder.java)로 생성된 범용 [ChatOptions](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/chat/prompt/ChatOptions.java) 인스턴스를 사용할 수 있습니다.
:::

## 속도 제한 메타데이터(Rate Limit Metadata) {#_rate_limit_metadata}

OpenAI는 [속도 제한 응답 헤더(rate limit response headers)](https://developers.openai.com/api/docs/guides/rate-limits/#rate-limits-in-headers)를 통해 현재 요청 및 토큰 예산을 보고합니다.
Spring AI는 이러한 헤더로부터 생성된 `OpenAiRateLimit`을 반환하는 표준 `ChatResponseMetadata#getRateLimit()` 접근자를 통해 이를 노출합니다.

```java
ChatResponse response = chatModel.call(prompt);

RateLimit rateLimit = response.getMetadata().getRateLimit();
rateLimit.getRequestsLimit();      // 전체 요청 한도
rateLimit.getRequestsRemaining();  // 현재 윈도우에 남은 요청 수
rateLimit.getRequestsReset();      // 요청 윈도우가 재설정될 때까지 남은 시간

rateLimit.getTokensLimit();        // 전체 토큰 한도
rateLimit.getTokensRemaining();    // 현재 윈도우에 남은 토큰 수
rateLimit.getTokensReset();        // 토큰 윈도우가 재설정될 때까지 남은 시간
```

응답에 속도 제한 헤더가 포함되어 있지 않으면 `getRateLimit()`은 대신 `EmptyRateLimit` 인스턴스를 반환합니다.

::: info
속도 제한 메타데이터는 `call(Prompt)`에서만 채워집니다.
`stream(Prompt)`에서 이를 읽으려면 SDK의 블로킹 스트리밍 응답이 필요하므로 전체 스트림 동안 워커 스레드를 점유하게 됩니다. 따라서 `stream(Prompt)`는 `EmptyRateLimit`을 보고합니다.
:::

## 도구 호출(Tool Calling) {#_tool_calling}

`OpenAiChatModel`은 도구 호출(tool calling)을 지원합니다. 모델은 도구 실행을 요청할 수 있지만 도구 자체를 직접 실행하지는 않으며, Spring AI가 실행을 처리합니다.

대부분의 애플리케이션에서는 자동 등록되는 `ToolCallingAdvisor`와 함께 `ChatClient`를 사용하세요([도구 호출](../tools.md) 참조). 루프를 직접 구동하는 저수준 제어가 필요한 경우 [ChatModel 도구 호출](../tools/chatmodel-tool-calling.md)을 참조하세요.

## 멀티모달(Multimodal) {#_multimodal}

멀티모달리티(Multimodality)는 텍스트, 이미지, 오디오 및 기타 데이터 형식을 포함한 다양한 소스의 정보를 모델이 동시에 이해하고 처리할 수 있는 능력을 말합니다.
OpenAI는 텍스트, 시각(vision), 오디오 입력 방식을 지원합니다.

### 시각(Vision) {#_vision}

시각 멀티모달 지원을 제공하는 OpenAI 모델에는 `gpt-4`, `gpt-4o`, `gpt-4o-mini` 등이 있습니다.
자세한 내용은 [Vision](https://platform.openai.com/docs/guides/vision) 가이드를 참조하세요.

OpenAI [User Message API](https://platform.openai.com/docs/api-reference/chat/create#chat-create-messages)는 base64로 인코딩된 이미지 또는 이미지 URL 목록을 메시지와 함께 통합할 수 있습니다.
Spring AI의 [Message](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/chat/messages/Message.java) 인터페이스는 [Media](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-commons/src/main/java/org/springframework/ai/content/Media.java) 타입을 도입하여 멀티모달 AI 모델을 지원합니다.
이 타입은 원시 미디어 데이터에 대해 Spring의 `org.springframework.util.MimeType`과 `org.springframework.core.io.Resource`를 활용하여 메시지의 미디어 첨부 파일에 대한 데이터와 세부 정보를 포함합니다.

다음은 `gpt-4o` 모델을 사용하여 사용자 텍스트와 이미지를 결합하는 방법을 보여주는 [OpenAiChatModelIT.java](https://github.com/spring-projects/spring-ai/blob/c9a3e66f90187ce7eae7eb78c462ec622685de6c/models/spring-ai-openai/src/test/java/org/springframework/ai/openai/chat/OpenAiChatModelIT.java#L293)에서 발췌한 코드 예시입니다.

```java
var imageResource = new ClassPathResource("/multimodal.test.png");

var userMessage = new UserMessage("Explain what do you see on this picture?",
        new Media(MimeTypeUtils.IMAGE_PNG, this.imageResource));

ChatResponse response = chatModel.call(new Prompt(this.userMessage,
        OpenAiChatOptions.builder().model("gpt-4o").build()));
```

사용자 메시지의 콘텐츠 파트는 해당 [메시지 파트](../chatmodel.md#message-parts)의 순서대로 전송되므로 텍스트와 이미지가 번갈아 나타날 수 있습니다.
`UserMessage.builder().part(TextPart.of("Look at ")).part(MediaPart.of(image)).part(TextPart.of("this."))`로 빌드된 메시지는 모델에 텍스트, 이미지, 텍스트 순으로 전달됩니다.
생성자나 `text(…)` 및 `media(…)` 설정자를 사용하여 빌드된 메시지는 텍스트 다음 미디어 순서를 유지합니다.

::: tip
2024년 6월 17일부터 GPT_4_VISION_PREVIEW는 해당 모델의 기존 사용자에게만 계속 제공됩니다. 기존 사용자가 아닌 경우 GPT_4_O 또는 GPT_4_TURBO 모델을 사용하세요. 자세한 내용은 [여기](https://platform.openai.com/docs/deprecations/2024-06-06-gpt-4-32k-and-vision-preview-models)를 참조하세요.
:::

또는 `gpt-4o` 모델을 사용하여 이미지 URL을 전달하는 방식도 가능합니다.

```java
var userMessage = new UserMessage("Explain what do you see on this picture?",
        new Media(MimeTypeUtils.IMAGE_PNG,
                URI.create("https://docs.spring.io/spring-ai/reference/_images/multimodal.test.png")));

ChatResponse response = chatModel.call(new Prompt(this.userMessage,
        OpenAiChatOptions.builder().model("gpt-4o").build()));
```

::: tip
여러 이미지를 전달할 수도 있습니다.
:::

이 예시는 모델이 `multimodal.test.png` 이미지를 입력으로 받는 모습을 보여줍니다.

![Multimodal Test Image](/spring-ai/multimodal.test.png)

"Explain what do you see on this picture?"라는 텍스트 메시지와 함께 다음과 같은 응답을 생성합니다.

```text
This is an image of a fruit bowl with a simple design. The bowl is made of metal with curved wire edges that
create an open structure, allowing the fruit to be visible from all angles. Inside the bowl, there are two
yellow bananas resting on top of what appears to be a red apple. The bananas are slightly overripe, as
indicated by the brown spots on their peels. The bowl has a metal ring at the top, likely to serve as a handle
for carrying. The bowl is placed on a flat surface with a neutral-colored background that provides a clear
view of the fruit inside.
```

### 오디오(Audio) {#_audio}

입력 오디오 멀티모달 지원을 제공하는 OpenAI 모델에는 `gpt-audio`가 있습니다.
자세한 내용은 [Audio](https://platform.openai.com/docs/guides/audio) 가이드를 참조하세요.

OpenAI [User Message API](https://platform.openai.com/docs/api-reference/chat/create#chat-create-messages)는 base64로 인코딩된 오디오 파일 목록을 메시지와 함께 통합할 수 있습니다.
Spring AI의 [Message](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/chat/messages/Message.java) 인터페이스는 [Media](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-commons/src/main/java/org/springframework/ai/content/Media.java) 타입을 도입하여 멀티모달 AI 모델을 지원합니다.
이 타입은 원시 미디어 데이터에 대해 Spring의 `org.springframework.util.MimeType`과 `org.springframework.core.io.Resource`를 활용하여 메시지의 미디어 첨부 파일에 대한 데이터와 세부 정보를 포함합니다.
현재 OpenAI는 `audio/mp3` 및 `audio/wav` 미디어 타입만 지원합니다.

다음은 `gpt-audio` 모델을 사용하여 사용자 텍스트와 오디오 파일을 결합하는 방법을 보여주는 [OpenAiChatModelIT.java](https://github.com/spring-projects/spring-ai/blob/c9a3e66f90187ce7eae7eb78c462ec622685de6c/models/spring-ai-openai/src/test/java/org/springframework/ai/openai/chat/OpenAiChatModelIT.java#L442)에서 발췌한 코드 예시입니다.

```java
var audioResource = new ClassPathResource("speech1.mp3");

var userMessage = new UserMessage("What is this recording about?",
        List.of(new Media(MimeTypeUtils.parseMimeType("audio/mp3"), audioResource)));

ChatResponse response = chatModel.call(new Prompt(List.of(userMessage),
        OpenAiChatOptions.builder().model("gpt-audio").build()));
```

::: tip
여러 오디오 파일을 전달할 수도 있습니다.
:::

### 출력 오디오(Output Audio) {#_output_audio}

입력 오디오 멀티모달 지원을 제공하는 OpenAI 모델에는 `gpt-audio`가 포함됩니다.
자세한 내용은 [Audio](https://platform.openai.com/docs/guides/audio) 가이드를 참조하세요.

OpenAI [Assistant Message API](https://platform.openai.com/docs/api-reference/chat/create#chat-create-messages)는 base64로 인코딩된 오디오 파일 목록을 메시지와 함께 포함할 수 있습니다.
Spring AI의 [Message](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/chat/messages/Message.java) 인터페이스는 [Media](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-commons/src/main/java/org/springframework/ai/content/Media.java) 타입을 도입하여 멀티모달 AI 모델을 지원합니다.
이 타입은 원시 미디어 데이터에 대해 Spring의 `org.springframework.util.MimeType`과 `org.springframework.core.io.Resource`를 활용하여 메시지의 미디어 첨부 파일에 대한 데이터와 세부 정보를 포함합니다.
현재 OpenAI는 `audio/mp3` 및 `audio/wav` 오디오 타입만 지원합니다.

다음은 `gpt-audio` 모델을 사용하여 오디오 바이트 배열과 함께 사용자 텍스트를 응답받는 코드 예시입니다.

```java
var userMessage = new UserMessage("Tell me joke about Spring Framework");

ChatResponse response = chatModel.call(new Prompt(List.of(userMessage),
        OpenAiChatOptions.builder()
            .model("gpt-audio")
            .outputModalities(List.of("text", "audio"))
            .outputAudio(new AudioParameters(Voice.ALLOY, AudioResponseFormat.WAV))
            .build()));

String text = response.getResult().getOutput().getText(); // 오디오 트랜스크립트(텍스트 변환 결과)

byte[] waveAudio = response.getResult().getOutput().getMedia().get(0).getDataAsByteArray(); // 오디오 데이터
```

오디오 출력을 생성하려면 `OpenAiChatOptions`에서 `audio` 양식(modality)을 지정해야 합니다.
`AudioParameters` 클래스는 오디오 출력을 위한 음성(voice) 및 오디오 형식을 제공합니다.

## 메시지 파트(Message Parts) {#message-parts}

응답의 각 선택지(choice)는 `Generation`이며, 이 객체의 `AssistantMessage`는 선택지를 순서가 지정된 [메시지 파트](../chatmodel.md#message-parts)로 보유합니다.

| Chat Completions 필드 | 메시지 파트 |
| --- | --- |
| `reasoning_content` 또는 `reasoning` (OpenAI 호환 서버 전용) | 페이로드가 없고 추론 텍스트를 포함하는 `ReasoningPart` |
| `content` | `TextPart` |
| `function` 도구 호출 | `ToolCallPart`. 도구 호출의 추가 필드(있는 경우)는 해당 객체의 `OpaquePayload`가 됨 ([OpenAI 호환 제공자의 도구 호출 추가 프로퍼티](#tool-call-additional-properties) 참조) |
| `audio` | `MediaPart` |

파트들은 추론, 텍스트, 도구 호출, 오디오 순서를 따릅니다.
콘텐츠가 없는 선택지에는 `TextPart`가 없지만, 이전과 동일하게 `getText()`는 여전히 빈 문자열을 반환합니다.

어시스턴트 메시지를 다시 전송할 때 API는 파트들을 교차 배치(interleave)할 방법이 없기 때문에 단일 Chat Completions 메시지로 합쳐집니다.

- 텍스트 파트들은 `content`로 결합됩니다.
- 추론 파트들은 `reasoning_content`로 결합됩니다. 단, 다른 제공자가 일부 파트에 서명한 경우(예: Anthropic thinking)에는 추론이 전송되지 않으며, 리플레이가 비활성화된 경우도 전송되지 않습니다([멀티턴 대화에서 추론 콘텐츠 리플레이](#replay-reasoning-content) 참조).
- ``ToolCallPart`는 추가 필드가 복원된 `tool_calls``가 됩니다.
- 미디어 및 기타 파트는 전송되지 않습니다.

::: info
페이로드가 없는 추론 파트는 모든 제공자에게 다시 전달할 수 있으므로, 다른 채팅 모델이 서명 없이 생성한 추론은 히스토리가 `OpenAiChatModel`로 리플레이될 때 `reasoning_content`로 전송됩니다.
예를 들어 Responses 호환 서버 뒤에 있는 `gpt-oss`와 같은 오픈 가중치 모델이 반환하는 것처럼, 추론 항목에 암호화된 콘텐츠가 포함되지 않은 `OpenAiResponsesChatModel` 턴의 추론 텍스트가 이에 해당합니다.
대상 서버가 해당 필드를 거부하는 경우 `replayReasoningContent`를 `false`로 설정하세요([멀티턴 대화에서 추론 콘텐츠 리플레이](#replay-reasoning-content) 참조).
:::

스트리밍할 때 각 청크의 추론 및 텍스트 델타(delta)는 합성된 인덱스가 부여된 부분 파트(partial parts)이므로, `MessageAggregator`가 하나의 `ReasoningPart`와 하나의 `TextPart`로 재구성합니다.
도구 호출이 스트리밍되는 동안 각 인자 델타는 부분 `ToolCallPart`로 즉시 도착하지만, 이는 표시용일 뿐 도구 호출 자체가 아닙니다([도구 호출 인자 스트리밍](../tools.md#streaming-tool-call-arguments) 참조).
모델이 도구 호출을 마치면 하나의 추가 청크가 해당 델타와 동일한 인덱스에 완전한 ``ToolCallPart`로 전달되며, `getToolCalls()``는 오직 이 파트들만 반환합니다.

## 구조화된 출력(Structured Outputs) {#_structured_outputs}

OpenAI는 모델이 제공된 `JSON Schema`에 엄격하게 부합하는 응답을 생성하도록 보장하는 커스텀 [구조화된 출력(Structured Outputs)](https://platform.openai.com/docs/guides/structured-outputs) API를 제공합니다.
이 API는 기존 Spring AI의 모델 독립적인 [구조화된 출력](../structured-output.md) 기능에 더해 향상된 제어력과 정밀도를 제공합니다.

::: info
현재 OpenAI는 [JSON Schema 언어의 서브셋](https://platform.openai.com/docs/guides/structured-outputs/supported-schemas) 형식을 지원합니다.
:::

### 설정 {#_configuration}

Spring AI를 사용하면 `OpenAiChatOptions` 빌더를 사용하여 프로그래밍 방식으로 응답 형식을 구성하거나 애플리케이션 프로퍼티를 통해 구성할 수 있습니다.

#### Chat Options 빌더 사용 {#_using_the_chat_options_builder}

아래와 같이 `OpenAiChatOptions` 빌더를 사용하여 프로그래밍 방식으로 응답 형식을 설정할 수 있습니다.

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
            .model(ChatModel.GPT_4_O_MINI)
            .responseFormat(new ResponseFormat(ResponseFormat.Type.JSON_SCHEMA, this.jsonSchema))
            .build());

ChatResponse response = this.openAiChatModel.call(this.prompt);
```

::: info
OpenAI가 지원하는 [JSON Schema 언어 서브셋](https://platform.openai.com/docs/guides/structured-outputs/supported-schemas) 형식을 준수해야 합니다.
:::

#### BeanOutputConverter 유틸리티와 통합 {#_integrating_with_beanoutputconverter_utilities}

기존 [BeanOutputConverter](../structured-output/converters.md#_bean_output_converter) 유틸리티를 활용하여 도메인 객체로부터 JSON Schema를 자동으로 생성하고, 나중에 구조화된 응답을 도메인 전용 인스턴스로 변환할 수 있습니다.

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

var jsonSchema = this.outputConverter.getJsonSchema();

Prompt prompt = new Prompt("how can I solve 8x + 7 = -23",
        OpenAiChatOptions.builder()
            .model(ChatModel.GPT_4_O_MINI)
            .responseFormat(new ResponseFormat(ResponseFormat.Type.JSON_SCHEMA, this.jsonSchema))
            .build());

ChatResponse response = this.openAiChatModel.call(this.prompt);
String content = this.response.getResult().getOutput().getText();

MathReasoning mathReasoning = this.outputConverter.convert(this.content);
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
		.model(ChatModel.GPT_4_O_MINI)
		.responseFormat(ResponseFormat(ResponseFormat.Type.JSON_SCHEMA, jsonSchema))
		.build())

val response = openAiChatModel.call(prompt)
val content = response.getResult().getOutput().getText()

val mathReasoning = outputConverter.convert(content)
```

:::

::: info
JSON Schema에서는 선택 사항이지만, OpenAI는 구조화된 응답이 올바르게 작동하도록 필수 필드를 [강제](https://platform.openai.com/docs/guides/structured-outputs/all-fields-must-be-required#all-fields-must-be-required)합니다. 타입의 null 허용 여부(nullability) 및 매개변수의 기본값을 기반으로 어떤 프로퍼티가 필수인지 유추하기 위해 Kotlin 리플렉션이 사용되므로, 대부분의 사용 사례에서 `@get:JsonProperty(required = true)`는 필요하지 않습니다. 프로퍼티 이름을 커스터마이징할 때는 `@get:JsonProperty(value = "custom_name")`이 유용할 수 있습니다. 이 `@get:` 구문을 사용하여 관련 getter에 애노테이션이 생성되도록 하세요. [관련 문서](https://kotlinlang.org/docs/annotations.html#annotation-use-site-targets)를 참조하시기 바랍니다.
:::

#### 애플리케이션 프로퍼티를 통한 구성 {#_configuring_via_application_properties}

또는 OpenAI 자동 설정을 사용할 때 다음 애플리케이션 프로퍼티를 통해 원하는 응답 형식을 구성할 수 있습니다.

```application.properties
spring.ai.openai.api-key=YOUR_API_KEY
spring.ai.openai.chat.model=gpt-4o-mini

spring.ai.openai.chat.response-format.type=JSON_SCHEMA
spring.ai.openai.chat.response-format.name=MySchemaName
spring.ai.openai.chat.response-format.schema={"type":"object","properties":{"steps":{"type":"array","items":{"type":"object","properties":{"explanation":{"type":"string"},"output":{"type":"string"}},"required":["explanation","output"],"additionalProperties":false}},"final_answer":{"type":"string"}},"required":["steps","final_answer"],"additionalProperties":false}
spring.ai.openai.chat.response-format.strict=true
```

## 샘플 컨트롤러 {#_sample_controller}

새 Spring Boot 프로젝트를 [생성](https://start.spring.io/)하고 pom(또는 gradle) 의존성에 `spring-ai-starter-model-openai`를 추가합니다.

`src/main/resources` 디렉터리 아래에 `application.properties` 파일을 추가하여 OpenAi 채팅 모델을 활성화하고 구성합니다.

```application.properties
spring.ai.openai.api-key=YOUR_API_KEY
spring.ai.openai.chat.model=gpt-4o
spring.ai.openai.chat.temperature=0.7
```

::: tip
`api-key`를 실제 OpenAI 인증 정보로 바꾸세요.
:::

이렇게 하면 클래스에 주입할 수 있는 `OpenAiChatModel` 구현체가 생성됩니다.
다음은 텍스트 생성을 위해 채팅 모델을 사용하는 간단한 `@RestController` 클래스의 예시입니다.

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

## 수동 구성(Manual Configuration) {#_manual_configuration}

[OpenAiChatModel](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-openai/src/main/java/org/springframework/ai/openai/OpenAiChatModel.java)은 `ChatModel` 및 `StreamingChatModel`을 구현하며 [저수준 API](#low-level-api)를 사용하여 OpenAI 서비스에 연결합니다.

프로젝트의 Maven `pom.xml` 파일에 `spring-ai-openai` 의존성을 추가하세요.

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
빌드 파일에 Spring AI BOM을 추가하려면 [의존성 관리(Dependency Management)](../../getting-started.md#dependency-management) 섹션을 참조하세요.
:::

그런 다음 `OpenAiChatModel`을 생성하고 텍스트 생성에 사용합니다.

```java
var chatModel = OpenAiChatModel.builder()
    .options(OpenAiChatOptions.builder()
        .apiKey(System.getenv("OPENAI_API_KEY"))
        .model("gpt-4o-mini")
        .temperature(0.4)
        .maxTokens(200)
        .build())
    .build();

ChatResponse response = this.chatModel.call(
    new Prompt("Generate the names of 5 famous pirates."));

// 또는 스트리밍 응답 사용 시
Flux<ChatResponse> response = this.chatModel.stream(
    new Prompt("Generate the names of 5 famous pirates."));
```

`OpenAiChatOptions`는 채팅 요청에 대한 설정 정보를 제공합니다.
`OpenAiChatOptions.Builder`는 채팅 설정을 위한 유연한 플루언트(fluent) 옵션 빌더입니다.

## API 키 관리 {#_api_key_management}

Spring AI는 `ApiKey` 인터페이스와 그 구현체를 통해 유연한 API 키 관리를 제공합니다. 기본 구현체인 `SimpleApiKey`는 대부분의 사용 사례에 적합하지만, 보다 복잡한 시나리오를 위해 커스텀 구현체를 생성할 수도 있습니다.

### 기본 구성 {#_default_configuration}

기본적으로 Spring Boot 자동 설정은 `spring.ai.openai.api-key` 프로퍼티를 사용하여 API 키 빈을 생성합니다.

```properties
spring.ai.openai.api-key=your-api-key-here
```

### 커스텀 API 키 구성 {#_custom_api_key_configuration}

빌더 패턴을 사용하여 고유한 `ApiKey` 구현체를 가진 `OpenAiChatModel`의 커스텀 인스턴스를 생성할 수 있습니다.

```java
ApiKey customApiKey = new ApiKey() {
    @Override
    public String getValue() {
        // API 키를 검색하는 커스텀 로직
        return "your-api-key-here";
    }
};

// 커스텀 API 키를 사용하여 채팅 모델 생성
OpenAiChatModel chatModel = OpenAiChatModel.builder()
    .options(OpenAiChatOptions.builder()
        .apiKey(customApiKey.getValue())
        .build())
    .build();
// 커스텀 채팅 모델을 사용하여 ChatClient 빌드
ChatClient openAiChatClient = ChatClient.builder(chatModel).build();
```

이는 다음과 같은 작업이 필요할 때 유용합니다.

- 보안 키 저장소(key store)에서 API 키 조회
- API 키 동적 교체(rotation)
- 커스텀 API 키 선택 로직 구현

## 관측 가능성(Observability) {#_observability}

Spring AI는 모든 OpenAI 호출에 대해 두 계층에서 Micrometer 관측(observation)을 발생시킵니다.

- ***채팅 모델 계층(Chat-model layer).*** `gen_ai.client.operation` 관측이 `OpenAiChatModel.call(…)` 또는 `.stream(…)`에 대한 모든 호출을 감싸며, 요청 매개변수, 응답 메타데이터, 토큰 사용량을 전달합니다. 태그 및 메트릭의 전체 세트는 [관측 가능성 참조 문서](../../observability/index.md)를 확인하세요.
- ***HTTP 계층(HTTP layer).*** `okhttp.requests` 관측이 OpenAI API에 대한 모든 HTTP 시도를 감싸며, HTTP 메서드, URI, 상태 코드 및 예외 태그를 전달합니다. 또한 각 요청은 다운스트림 서비스(AI 게이트웨이, OpenAI 호환 추론 서버, 프록시)로 네트워크 상에서 `traceparent`를 전파합니다.

`spring-boot-starter-actuator`와 트레이싱 브리지(`micrometer-tracing-bridge-otel` 또는 `micrometer-tracing-bridge-brave`)가 있는 Spring Boot 애플리케이션에서는 별도의 활성화 설정 없이 두 계층이 모두 자동으로 연결됩니다.
Boot 애플리케이션이 아닌 경우 `OpenAiChatModel.builder()`에 `ObservationRegistry`를 전달하세요.

```java
OpenAiChatModel chatModel = OpenAiChatModel.builder()
    .options(...)
    .observationRegistry(observationRegistry)
    .build();
```

### 커넥션 풀 메트릭 (선택 사항) {#_connection_pool_metrics_opt_in}

Spring AI는 추가로 OkHttp 커넥션 풀 게이지(`okhttp.pool.connection.count`, `state=active|idle` 및 `client.kind=sync|async` 태그 포함)를 애플리케이션의 `MeterRegistry`에 바인딩할 수 있습니다.
이러한 메트릭은 보조 텔레메트리(용량 튜닝에 유용하지만 트레이싱이나 요청별 지연 시간 측정에는 필요하지 않음)이므로 기본적으로 비활성화되어 있습니다.

Spring Boot 애플리케이션에서 이를 활성화하려면 다음과 같이 설정합니다.

```properties
spring.ai.openai.chat.connection-pool-metrics-enabled=true
```

Boot 애플리케이션이 아닌 경우 빌더에 `MeterRegistry`를 직접 전달하세요. 레지스트리가 제공되면 게이지가 바인딩됩니다.

```java
OpenAiChatModel chatModel = OpenAiChatModel.builder()
    .options(...)
    .observationRegistry(observationRegistry)
    .meterRegistry(meterRegistry)
    .build();
```

### HTTP 디스패처 실행기 (고급) {#_http_dispatcher_executor_advanced}

기본적으로 Spring AI는 OkHttp 디스패처의 실행기(executor)를 관리합니다. 이는 SDK의 기본 동작을 복제한 무제한 플랫폼 스레드 풀입니다.
높은 HTTP 동시성을 갖는 워크로드이거나 Java 21+ 가상 스레드(virtual threads)의 이점을 활용하려면 고유한 `ExecutorService`를 제공할 수 있습니다.

```java
OpenAiChatModel chatModel = OpenAiChatModel.builder()
    .options(...)
    .dispatcherExecutor(Executors.newVirtualThreadPerTaskExecutor())
    .build();
```

동일한 실행기가 동기 및 비동기(스트리밍) 클라이언트를 모두 지원합니다.
고유한 실행기를 제공하는 경우 해당 생명주기는 사용자가 관리하게 되며, Spring AI는 이에 대해 절대 `shutdown()`을 호출하지 않습니다.
생략할 경우 내부 실행기가 자동으로 생성되고 정리됩니다.

::: warning
***스트리밍 HTTP 관측은 채팅 모델 관측 아래에 부모로 지정되지 않음***

동기 호출의 경우 `okhttp.requests` 스팬(span)이 `gen_ai.client.operation` 스팬 아래에 올바르게 중첩되어 전체 트레이스 트리가 예상대로 형성됩니다.

스트리밍 호출의 경우 `okhttp.requests` 스팬이 실행되어 레지스트리에 기록되고 타이머가 `MeterRegistry`에 기록되며 아웃바운드 요청에 `traceparent`가 여전히 전파되지만, 해당 스팬은 채팅 모델 스팬 아래에 중첩되지 ***않습니다***.
이는 OpenAI SDK의 비동기 스트리밍 구현이 Spring AI의 HTTP 클라이언트를 호출하기 전에 `ForkJoinPool.commonPool()`로 이동하여 해당 경계에서 호출 스레드의 관측 컨텍스트를 유실하기 때문입니다.
Spring AI는 HTTP 클라이언트 래퍼 내에서 이 컨텍스트를 복구할 수 없습니다.

트레이싱 UI에서 스트리밍 HTTP 스팬과 부모 채팅 모델 스팬을 연관지어야 하는 경우, 호스트가 `api.openai.com`인 스팬 이름 `okhttp.requests`로 필터링하고 트레이스 ID 또는 타임스탬프 범위를 기준으로 해당 `gen_ai.client.operation` 스팬과 조인하세요.
스트리밍을 위한 기본 제공 부모 연결 기능은 상위 OpenAI Java SDK에서 개선 작업이 진행 중입니다.
:::

## HTTP 클라이언트 커스터마이징 {#_customizing_the_http_client}

Spring AI는 내부적으로 공식 `openai-java` SDK를 사용하며, `SpringAiOpenAiHttpClient.Builder`로 빌드된 커스텀 OkHttp 클라이언트를 통해 HTTP 전송을 구성합니다.
하나 이상의 `OpenAiHttpClientBuilderCustomizer` 빈을 노출하여 기본 `OkHttpClient`가 생성되기 전에 해당 빌더를 가로챌 수 있습니다.
각 커스터마이저는 모든 OpenAI 모델(chat, embedding, image, audio, moderation)에서 사용하는 것과 동일한 빌더를 전달받으므로 커스터마이징이 균일하게 적용됩니다.

```java
@FunctionalInterface
public interface OpenAiHttpClientBuilderCustomizer {
    void customize(SpringAiOpenAiHttpClient.Builder builder);
}
```

일반적인 사용 사례는 다음과 같습니다.

- OkHttp `Interceptor` 인스턴스 등록 (인증, 전파 헤더, 커스텀 로깅)
- 디스패처 `ExecutorService` 교체 (예: 가상 스레드를 통해 비동기 I/O 라우팅)
- 프록시, SSL, 호스트 이름 검증 또는 빌더에 의해 노출된 커넥션 풀 크기 조정 구성

여러 커스터마이저가 존재하는 경우 Spring AI 자체 기본값 이후에 `@Order` / `Ordered` 순서대로 적용되므로 사용자 코드가 우선권을 갖습니다.

`OpenAi*Model.Builder`를 통해 모델을 수동으로 연결할 때도 동일한 훅을 사용할 수 있습니다.

```java
var chatModel = OpenAiChatModel.builder()
    .options(OpenAiChatOptions.builder().model("gpt-4o").build())
    .httpClientBuilderCustomizer(myCustomizer)
    .build();
```

## OpenAI 호환 서버에서 추가 매개변수 사용하기 {#openai-compatible-servers}

vLLM, Ollama 등과 같은 OpenAI 호환 추론 서버는 OpenAI의 표준 API에 정의된 것 이상의 추가 매개변수를 지원하는 경우가 많습니다.
예를 들어 이러한 서버는 공식 OpenAI API가 인식하지 못하는 `top_k`, `repetition_penalty` 또는 기타 샘플링 제어 매개변수를 허용할 수 있습니다.

`extraBody` 옵션을 사용하면 이러한 서버에 임의의 매개변수를 전달할 수 있습니다.
`extraBody`에 제공된 모든 키-값 쌍은 JSON 요청의 최상위 레벨에 포함되므로, Spring AI의 OpenAI 클라이언트를 사용하면서 서버별 고유 기능을 활용할 수 있습니다.

::: warning
`extraBody` 매개변수는 공식 OpenAI API가 아닌 OpenAI 호환 서버와 함께 사용하기 위한 것입니다.
공식 OpenAI API는 엄격한 유효성 검사를 적용하며 인식할 수 없는 필드가 발견되면 HTTP 400 에러(`"Unknown parameter: 'extra_body'"`)를 반환합니다.

공식 OpenAI API와 통신하는 경우 `extraBody` 매개변수를 ***절대로*** 채워서는 안 됩니다.

또한 `extraBody` Map은 직렬화 시 JSON 요청의 최상위 레벨로 평탄화되도록 설계되었습니다. 따라서 `extraBody(Map.of("custom_flag", true))`를 설정하면 공식 SDK의 동작과 일치하게 JSON 페이로드의 루트에 `{"custom_flag": true}`가 생성됩니다.
:::

### 프로퍼티를 통한 구성 {#_configuration_with_properties}

Spring Boot 프로퍼티를 사용하여 추가 매개변수를 구성할 수 있습니다.
`spring.ai.openai.chat.extra-body` 아래의 각 프로퍼티는 요청의 최상위 매개변수가 됩니다.

```properties
spring.ai.openai.base-url=http://localhost:8000
spring.ai.openai.chat.model=meta-llama/Llama-3-8B-Instruct
spring.ai.openai.chat.temperature=0.7
spring.ai.openai.chat.extra-body.top_k=50
spring.ai.openai.chat.extra-body.repetition_penalty=1.1
```

이 구성은 다음과 같은 JSON 요청을 생성합니다.

```json
{
  "model": "meta-llama/Llama-3-8B-Instruct",
  "temperature": 0.7,
  "top_k": 50,
  "repetition_penalty": 1.1,
  "messages": [...]
}
```

### 빌더를 통한 런타임 구성 {#_runtime_configuration_with_builder}

옵션 빌더를 사용하여 런타임에 추가 매개변수를 지정할 수도 있습니다.

```java
ChatResponse response = chatModel.call(
    new Prompt(
        "Tell me a creative story",
        OpenAiChatOptions.builder()
            .model("meta-llama/Llama-3-8B-Instruct")
            .temperature(0.7)
            .extraBody(Map.of(
                "top_k", 50,
                "repetition_penalty", 1.1,
                "frequency_penalty", 0.5
            ))
            .build()
    ));
```

### 예시: vLLM 서버 {#_example_vllm_server}

Llama 모델과 함께 vLLM을 실행할 때 vLLM 전용 샘플링 매개변수를 사용할 수 있습니다.

```properties
spring.ai.openai.base-url=http://localhost:8000
spring.ai.openai.chat.model=meta-llama/Llama-3-70B-Instruct
spring.ai.openai.chat.extra-body.top_k=40
spring.ai.openai.chat.extra-body.top_p=0.95
spring.ai.openai.chat.extra-body.repetition_penalty=1.05
spring.ai.openai.chat.extra-body.min_p=0.05
```

지원되는 샘플링 매개변수의 전체 목록은 [vLLM 문서](https://docs.vllm.ai/en/latest/)를 참조하세요.

### 예시: Ollama 서버 {#_example_ollama_server}

OpenAI 호환 엔드포인트를 통해 Ollama를 사용할 때 Ollama 전용 매개변수를 전달할 수 있습니다.

```java
OpenAiChatOptions options = OpenAiChatOptions.builder()
    .model("llama3.2")
    .extraBody(Map.of(
        "num_predict", 100,
        "top_k", 40,
        "repeat_penalty", 1.1
    ))
    .build();

ChatResponse response = chatModel.call(new Prompt("Generate text", options));
```

사용 가능한 매개변수는 [Ollama API 문서](https://github.com/ollama/ollama/blob/main/docs/api.md)를 참조하세요.

::: info
`extraBody` 매개변수는 모든 `Map<String, Object>`를 허용하므로 대상 서버가 지원하는 모든 매개변수를 전달할 수 있습니다.
Spring AI는 이러한 매개변수의 유효성을 검사하지 않으며 서버로 직접 전달합니다.
이 설계는 다양한 OpenAI 호환 구현체와 작업할 때 최대의 유연성을 제공합니다.
:::

### 추론 모델의 추론 콘텐츠 {#_reasoning_content_from_reasoning_models}

추론 모델을 지원하는 일부 OpenAI 호환 서버(예: DeepSeek R1, 추론 파서가 포함된 vLLM)는 API 응답의 `reasoning_content` 필드를 통해 모델의 내부 사고 과정(chain of thought)을 노출합니다.
이 필드에는 모델이 최종 답변에 도달하기 위해 사용한 단계별 추론 과정이 포함되어 있습니다.

Spring AI는 이 필드를 `AssistantMessage`의 `ReasoningPart`로 매핑하며, 이는 `getReasoning()`을 통해 접근할 수 있습니다.
동일한 텍스트가 `AssistantMessage` 메타데이터의 `reasoningContent` 키에도 기록됩니다.
해당 메타데이터 키는 지원 중단(deprecated)되었으며 향후 릴리스에서 제거될 예정입니다. 새 코드는 파트들을 읽도록 작성해야 합니다.

::: warning
***`reasoning_content` 가용성에 대한 중요한 차이점:***

- ***OpenAI 호환 서버*** (DeepSeek, vLLM): Chat Completions API 응답에 `reasoning_content`를 노출함 ✅
- ***공식 OpenAI 모델*** (GPT-5, o1, o3): Chat Completions API 응답에 추론 텍스트를 노출하지 ***않음*** ❌

공식 OpenAI 추론 모델은 Chat Completions API를 사용할 때 사고 과정 콘텐츠를 숨깁니다.
사용량 통계에서 `reasoning_tokens` 수치만 노출할 뿐입니다.
공식 OpenAI 모델에서 추론 요약을 가져오려면 [`OpenAiResponsesChatModel`](./openai-responses-chat.md)을 통해 OpenAI의 Responses API를 사용하세요.
이 엔드포인트는 GPT-5.4 이상에서 도구 호출과 함께 추론을 지원하는 유일한 엔드포인트이기도 합니다.

***대체 동작:*** 서버에서 `reasoning_content`가 제공되지 않는 경우(예: 공식 OpenAI Chat Completions), `getReasoning()`은 비어 있고 더 이상 사용되지 않는 `reasoningContent` 메타데이터 필드는 빈 문자열이 됩니다.
:::

#### 추론 콘텐츠 접근 {#_accessing_reasoning_content}

호환되는 서버를 사용할 때 메시지 파트에서 추론 콘텐츠에 접근할 수 있습니다.

***ChatModel 직접 사용:***

```java
// DeepSeek R1 또는 추론 모델이 있는 vLLM을 사용하도록 구성
ChatResponse response = chatModel.call(
    new Prompt("Which number is larger: 9.11 or 9.8?")
);

// 어시스턴트 메시지 가져오기
AssistantMessage message = response.getResult().getOutput();

// 파트에서 추론 콘텐츠에 접근
for (ReasoningPart reasoning : message.getReasoning()) {
    System.out.println("Model's reasoning process:");
    System.out.println(reasoning.text());
}

// 최종 답변은 일반 텍스트에 포함되어 있음
System.out.println("\nFinal answer:");
System.out.println(message.getText());
```

***ChatClient 사용:***

```java
ChatClient chatClient = ChatClient.create(chatModel);

String result = chatClient.prompt()
    .user("Which number is larger: 9.11 or 9.8?")
    .call()
    .chatResponse()
    .getResult()
    .getOutput()
    .getText();

// ChatClient로 추론 콘텐츠에 접근하려면 전체 응답을 조회
ChatResponse response = chatClient.prompt()
    .user("Which number is larger: 9.11 or 9.8?")
    .call()
    .chatResponse();

AssistantMessage message = response.getResult().getOutput();
List<ReasoningPart> reasoning = message.getReasoning();
```

어시스턴트 메시지가 이후 요청의 히스토리에 포함될 때, 그 추론 파트는 `reasoning_content`로 다시 전송됩니다. 이는 DeepSeek가 thinking mode에서 어시스턴트 도구 호출 메시지에 요구하는 사항입니다.

#### 추론 콘텐츠 스트리밍 {#_streaming_reasoning_content}

스트리밍할 때 각 청크는 추론 델타를 부분 `ReasoningPart`로, 텍스트 델타를 부분 `TextPart`로 전달하므로 도착하는 대로 덧붙일 수 있습니다.

```java
Flux<ChatResponse> responseFlux = chatModel.stream(
    new Prompt("Solve this logic puzzle...")
);

StringBuilder reasoning = new StringBuilder();
StringBuilder answer = new StringBuilder();

responseFlux.subscribe(chunk -> {
    AssistantMessage message = chunk.getResult().getOutput();

    // 추론 델타 누적
    for (ReasoningPart part : message.getReasoning()) {
        reasoning.append(part.text());
    }

    // 최종 답변 누적
    answer.append(message.getText());
});
```

`ChatClient` 또는 `MessageAggregator`에 의해 생성된 집계 응답에는 완전한 `ReasoningPart` 다음에 완전한 `TextPart`가 포함됩니다.

::: info
스트리밍 청크의 지원 중단된 `reasoningContent` 메타데이터 키는 델타가 아니라 지금까지 누적된 추론을 담고 있으므로 이를 직접 덧붙여서는 안 됩니다.
이 키는 마지막 값 우선(last-wins) 메타데이터 집계를 통해 완전한 텍스트를 얻을 수 있도록 단일 릴리스 동안 유지됩니다.
:::

#### 예시: DeepSeek R1 {#_example_deepseek_r1}

DeepSeek R1은 내부 추론 과정을 노출하는 추론 모델입니다.

```properties
spring.ai.openai.api-key=${DEEPSEEK_API_KEY}
spring.ai.openai.base-url=https://api.deepseek.com
spring.ai.openai.chat.model=deepseek-reasoner
```

DeepSeek R1에 요청을 보내면 응답에 추론 콘텐츠(모델의 사고 과정)와 최종 답변이 모두 포함됩니다.

추론 모델에 대한 자세한 내용은 [DeepSeek API 문서](https://api-docs.deepseek.com/guides/reasoning_model)를 참조하세요.

#### 예시: 추론 파서가 있는 vLLM {#_example_vllm_with_reasoning_parser}

vLLM은 추론 파서와 함께 구성될 때 추론 모델을 지원합니다.

```bash
vllm serve deepseek-ai/DeepSeek-R1-Distill-Qwen-1.5B \
    --enable-reasoning \
    --reasoning-parser deepseek_r1
```

```properties
spring.ai.openai.base-url=http://localhost:8000
spring.ai.openai.chat.model=deepseek-ai/DeepSeek-R1-Distill-Qwen-1.5B
```

지원되는 추론 모델 및 파서는 [vLLM 추론 출력 문서](https://docs.vllm.ai/en/latest/features/reasoning_outputs.html)를 참조하세요.

::: info
`reasoning_content`의 가용성은 전적으로 사용 중인 추론 서버에 따라 달라집니다.
추론 기능이 있는 모델을 사용하더라도 모든 OpenAI 호환 서버가 추론 콘텐츠를 노출하는 것은 아닙니다.
응답에서 어떤 필드를 사용할 수 있는지 확인하려면 항상 서버의 API 문서를 참조하세요.
:::

#### 멀티턴 대화에서 추론 콘텐츠 리플레이 {#replay-reasoning-content}

추론을 포함하는 어시스턴트 메시지가 후속 요청에 포함될 때, Spring AI는 해당 추론을 다음 요청의 `reasoning_content` 프로퍼티로 리플레이합니다(어떤 추론 파트가 리플레이되는지는 [메시지 파트](#message-parts) 참조).
DeepSeek의 thinking mode와 같은 일부 OpenAI 호환 추론 엔드포인트는 이를 요구하며 프로퍼티가 누락된 경우 HTTP 400을 반환합니다.
반면 Groq와 같은 다른 엔드포인트는 이 프로퍼티를 완전히 거부합니다.

`spring.ai.openai.chat.replay-reasoning-content`(또는 `OpenAiChatOptions.replayReasoningContent`)를 사용하여 이 동작을 제어할 수 있습니다.
설정하지 않은 경우(기본값) 콘텐츠가 존재할 때마다 리플레이됩니다.
리플레이를 억제하려면 `false`로 설정하세요.

```properties
# 추론 콘텐츠 리플레이 비활성화 (예: Groq의 경우)
spring.ai.openai.chat.replay-reasoning-content=false
```

또는 옵션을 통해 요청별로 설정할 수 있습니다.

```java
OpenAiChatOptions options = OpenAiChatOptions.builder()
    .replayReasoningContent(false)
    .build();

ChatResponse response = chatModel.call(new Prompt(messages, options));
```

### OpenAI 호환 제공자의 도구 호출 추가 프로퍼티 {#tool-call-additional-properties}

일부 OpenAI 호환 제공자는 응답의 도구 호출 객체에 추가 필드를 첨부합니다.
대표적인 예로 멀티턴 도구 호출에 필요한 `thought_signature` 필드를 반환하는 Google Gemini의 OpenAI 호환 엔드포인트가 있습니다.

```json
{
  "tool_calls": [
    {
      "id": "call_1",
      "type": "function",
      "function": { "name": "get_weather", "arguments": "{\"location\":\"Seoul\"}" },
      "extra_content": { "google": { "thought_signature": "..." } }
    }
  ]
}
```

후속 요청에 이러한 제공자 전용 필드가 없으면 일부 모델은 도구 호출 히스토리를 거부합니다.

Spring AI는 제공자 응답의 도구 호출 객체에 있는 모든 추가 필드를 자동으로 캡처하고, 어시스턴트 메시지가 후속 요청에 포함될 때 이를 있는 그대로 리플레이합니다.
별도의 설정은 필요하지 않으며, 블로킹 및 스트리밍 흐름 모두에서 투명하게 동작합니다.

추가 필드는 제공자가 `OpenAiChatModel.CHAT_COMPLETIONS_PROVIDER`이고 종류(kind)가 `OpenAiChatModel.PAYLOAD_TOOL_CALL_ADDITIONAL_PROPERTIES`인 해당 `ToolCallPart`의 `OpaquePayload`에 JSON 객체 문자열로 저장되므로 메시지 파트와 함께 유지됩니다.

```java
AssistantMessage message = response.getResult().getOutput();
for (MessagePart part : message.getParts()) {
    if (part instanceof ToolCallPart toolCallPart && toolCallPart.payload() != null
            && OpenAiChatModel.CHAT_COMPLETIONS_PROVIDER.equals(toolCallPart.payload().provider())) {
        String extraFields = toolCallPart.payload().data(); // {"extra_content":{"google":{...}}}
    }
}
```

단일 릴리스 동안 이 값들은 도구 호출 ID에서 동일한 JSON 문자열로의 맵인 `openai.tool_calls.additional_properties` 메시지 메타데이터 키에도 기록됩니다.
해당 키는 지원 중단되었습니다. 리플레이 시 파트 페이로드가 먼저 사용되며, 이전 버전에서 작성된 챗 메모리로부터 복원된 것과 같이 해당 페이로드가 없는 도구 호출 파트에 대해서만 메타데이터 맵을 읽습니다.

::: info
이는 도구 호출 객체 자체의 추가 필드에만 적용됩니다.
중첩된 `function` 객체 내부의 추가 필드는 보존되지 않습니다.
:::