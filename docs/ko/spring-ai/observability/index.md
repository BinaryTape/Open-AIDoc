# 관찰 가능성 (Observability)

Spring AI는 모든 AI 작업에 대해 [Micrometer 관찰(Micrometer observation)](https://docs.micrometer.io/micrometer/reference/observation.html)을 기록합니다.
Spring Boot는 각 관찰을 타이머 메트릭으로 변환하며, 추적(tracing)이 활성화되어 있을 때는 스팬(span)으로 변환합니다.
모델 호출 시에는 사용된 토큰 수도 함께 계산합니다.

## 관찰 대상 {#_what_is_observed}

| 컴포넌트 | 관찰 이름 | 로깅하거나 내보낼 수 있는 내용 |
| --- | --- | --- |
| [ChatClient](#_chat_client) | `spring.ai.chat.client` | 프롬프트 및 완성(completion) |
| [Advisors](#_chat_client_advisors) | `spring.ai.advisor`, 어드바이저당 하나 | 없음 |
| [Chat](#_chat_model), [embedding](#_embeddingmodel), [image](#_image_model), [text-to-speech](#_text_to_speech_model), [transcription](#_transcription_model) 및 [decision](#_decision_model) 모델 | `gen_ai.client.operation`, `gen_ai.operation.name` 키로 구분됨 | 채팅 프롬프트 및 완성, 이미지 프롬프트, 텍스트 음성 변환(text-to-speech) 텍스트, 텍스트 변환 결과(transcript) |
| [Tool calls](#_tool_calling) | `spring.ai.tool` | 도구 호출 인수(arguments) 및 결과 |
| [Vector stores](#_vector_stores) | `db.vector.client.operation` | 쿼리 응답 |

모델 호출은 `gen_ai.client.token.usage` 카운터도 증가시킵니다.
[메트릭 레퍼런스](./metrics.md)에는 이러한 관찰을 통해 Prometheus에서 생성되는 시계열 목록이 정리되어 있습니다.

각 관찰에는 메트릭의 태그와 스팬의 속성이 되는 낮은 카디널리티 키(low-cardinality keys), 그리고 스팬의 속성으로만 사용되는 높은 카디널리티 키(high-cardinality keys)가 포함됩니다.
프롬프트, 완성, 도구 인수 및 기타 콘텐츠는 크기가 클 수 있고 개인 데이터를 포함할 수 있으므로 기본적으로 기록되지 않습니다.
아래 각 섹션에 설명된 프로퍼티를 통해 이러한 콘텐츠의 로깅을 활성화할 수 있습니다.

## ChatClient 호출의 트레이스(Trace) {#_the_trace_of_a_chatclient_call}

`ChatClient` 호출은 [어드바이저 체인](../advisors/index.md)이며, 트레이스에는 이 체인이 표시됩니다.
`spring.ai.chat.client` 스팬에는 각 어드바이저에 대해 하나의 `spring.ai.advisor` 스팬이 포함되어 있으며, 어드바이저가 실행되는 순서대로 중첩됩니다.
모델 호출은 마지막 어드바이저인 `ChatModelCallAdvisor` 내부의 `gen_ai.client.operation` 스팬입니다.

다음 트레이스는 [`QuestionAnswerAdvisor`](../rag/index.md#_questionansweradvisor)와 하나의 도구 호출이 포함된 호출 예시입니다.
`ToolCallingAdvisor` 이후의 어드바이저는 도구 루프의 각 라운드마다 한 번씩 실행되므로, 벡터 저장소 쿼리와 모델 호출이 두 번 나타납니다.

![ChatClient 호출의 스팬](/spring-ai/spring-ai-trace.svg)

## 메트릭 및 추적 활성화 {#_enabling_metrics_and_tracing}

Spring AI는 `ObservationRegistry`를 사용할 수 있게 되는 즉시 관찰을 생성합니다.
레지스트리와 메트릭을 가져오려면 Spring Boot Actuator를 추가하고, 스팬을 가져오려면 exporter가 포함된 추적 브리지(tracing bridge)를 추가하세요.

```xml
<dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-actuator</artifactId>
</dependency>

<!-- /actuator/prometheus 경로의 Prometheus 형식 메트릭 -->
<dependency>
    <groupId>io.micrometer</groupId>
    <artifactId>micrometer-registry-prometheus</artifactId>
</dependency>

<!-- OpenTelemetry (OTLP)를 통한 트레이스 및 메트릭 -->
<dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-opentelemetry</artifactId>
</dependency>
```

exporter 및 설정에 대한 자세한 내용은 [Spring Boot 메트릭](https://docs.spring.io/spring-boot/reference/actuator/metrics.html) 및 [Spring Boot 추적](https://docs.spring.io/spring-boot/reference/actuator/tracing.html)을 참고하세요.
Spring Boot는 기본적으로 트레이스를 10% 비율로 샘플링합니다. 개발 중에 모든 호출을 확인하려면 `management.tracing.sampling.probability=1.0`으로 설정하세요.

::: tip
관찰의 키를 변경하려면 해당 규칙 유형의 빈(예: `ChatModelObservationConvention`) 또는 `ObservationFilter`를 정의하세요.
:::

## Chat Client {#_chat_client}

`spring.ai.chat.client` 관찰은 ChatClient의 `call()` 또는 `stream()` 작업이 호출될 때 기록됩니다.
이 관찰은 호출을 수행하는 데 걸린 시간을 측정하고 관련 추적 정보를 전파합니다.

**낮은 카디널리티 키 (Low Cardinality Keys)**

<table>
<thead>
<tr>
<th>

이름

</th>
<th>

설명

</th>
</tr>
</thead>
<tbody>
<tr>
<td>

`gen_ai.operation.name`

</td>
<td>

항상 `framework`입니다.

</td>
</tr>
<tr>
<td>

`gen_ai.system`

</td>
<td>

항상 `spring_ai`입니다.

</td>
</tr>
<tr>
<td>

`spring.ai.chat.client.stream`

</td>
<td>

채팅 모델 응답의 스트림 여부 - `true 또는 false`

</td>
</tr>
<tr>
<td>

`spring.ai.kind`

</td>
<td>

Spring AI의 프레임워크 API 종류: `chat_client`.

</td>
</tr>
</tbody>
</table>

**높은 카디널리티 키 (High Cardinality Keys)**

<table>
<tbody>
<tr>
<td>

이름

</td>
<td>

설명

</td>
</tr>
<tr>
<td>

`spring.ai.chat.client.advisors`

</td>
<td>

설정된 채팅 클라이언트 어드바이저 목록입니다.

</td>
</tr>
<tr>
<td>

`spring.ai.chat.client.conversation.id`

</td>
<td>

대화 식별자: 채팅 메모리의 conversation id 또는 세션 메모리의 session id입니다.

</td>
</tr>
<tr>
<td>

`spring.ai.chat.client.tool.names`

</td>
<td>

채팅 클라이언트에 전달된 도구의 이름들입니다.

</td>
</tr>
</tbody>
</table>

### 프롬프트 및 완성 데이터 {#_prompt_and_completion_data}

`ChatClient`의 프롬프트 및 완성 데이터는 일반적으로 크기가 크고 민감한 정보가 포함되어 있을 수 있습니다.
이러한 이유로 기본적으로 내보내지지 않습니다.

Spring AI는 디버깅 및 문제 해결을 지원하기 위해 프롬프트 및 완성 데이터의 로깅을 지원합니다.

| 프로퍼티 | 설명 | 기본값 |
| --- | --- | --- |
| `spring.ai.chat.client.observations.log-prompt` | 채팅 클라이언트 프롬프트 내용의 로깅 여부. | `false` |
| `spring.ai.chat.client.observations.log-completion` | 채팅 클라이언트 완성 내용의 로깅 여부. | `false` |

::: warning
채팅 클라이언트의 프롬프트 및 완성 데이터 로깅을 활성화하면 민감한 정보나 개인정보가 노출될 위험이 있습니다.
주의해서 사용하시기 바랍니다!
:::

### Chat Client 어드바이저 {#_chat_client_advisors}

`spring.ai.advisor` 관찰은 어드바이저가 실행될 때 기록됩니다.
어드바이저에서 소요된 시간(내부 어드바이저에서 소요된 시간 포함)을 측정하고 관련 추적 정보를 전파합니다.

**낮은 카디널리티 키 (Low Cardinality Keys)**

<table>
<thead>
<tr>
<th>

이름

</th>
<th>

설명

</th>
</tr>
</thead>
<tbody>
<tr>
<td>

`gen_ai.operation.name`

</td>
<td>

항상 `framework`입니다.

</td>
</tr>
<tr>
<td>

`gen_ai.system`

</td>
<td>

항상 `spring_ai`입니다.

</td>
</tr>
<tr>
<td>

`spring.ai.advisor.name`

</td>
<td>

어드바이저의 이름입니다.

</td>
</tr>
<tr>
<td>

`spring.ai.kind`

</td>
<td>

Spring AI의 프레임워크 API 종류: `advisor`.

</td>
</tr>
</tbody>
</table>

**높은 카디널리티 키 (High Cardinality Keys)**

<table>
<thead>
<tr>
<th>

이름

</th>
<th>

설명

</th>
</tr>
</thead>
<tbody>
<tr>
<td>

`spring.ai.advisor.order`

</td>
<td>

어드바이저 체인 내 어드바이저의 순서입니다.

</td>
</tr>
</tbody>
</table>

## Chat Model {#_chat_model}

::: info
OpenAI와 Anthropic 채팅 모델 모두 HTTP 계층 관찰(채팅 모델 계층 + HTTP 계층)을 내보내며(***do*** emit), OpenAI 스트리밍 호출과 관련된 한 가지 제한 사항이 있습니다.
HTTP 계층 관찰은 HTTP 메서드, URI, 상태 코드를 포함하며 네트워크를 통해 다운스트림 서비스(AI 게이트웨이, 프록시, OpenAI 호환 추론 서버)로 `traceparent`를 전파합니다.

동기식 호출 및 Anthropic 스트리밍 호출의 경우, `okhttp.requests` 스팬이 `gen_ai.client.operation` 스팬 아래에 올바르게 중첩됩니다.
반면 OpenAI 스트리밍 호출의 경우 HTTP 스팬은 기록되지만 채팅 모델 스팬의 하위로 속하지 ***않습니다***. SDK의 비동기 스트리밍 경로가 Spring AI의 HTTP 클라이언트를 호출하기 전에 `ForkJoinPool.commonPool()`로 이동하면서 해당 경계에서 호출 스레드의 관찰 컨텍스트가 유실되기 때문입니다.

자세한 내용은 [OpenAI 채팅 문서](../integrations/models/openai/chat.md#_observability) 및 [Anthropic 채팅 문서](../integrations/models/anthropic/chat.md#_observability)를 참고하세요.
:::

`gen_ai.client.operation` 관찰은 ChatModel의 `call` 또는 `stream` 메서드를 호출할 때 기록됩니다.
메서드 완료에 소요된 시간을 측정하고 관련 추적 정보를 전파합니다.

::: warning
`gen_ai.client.token.usage` 메트릭은 단일 모델 호출에서 사용된 입력 및 출력 토큰 수를 측정합니다.
:::

**낮은 카디널리티 키 (Low Cardinality Keys)**

<table>
<thead>
<tr>
<th>

이름

</th>
<th>

설명

</th>
</tr>
</thead>
<tbody>
<tr>
<td>

`gen_ai.operation.name`

</td>
<td>

수행 중인 작업의 이름입니다.

</td>
</tr>
<tr>
<td>

`gen_ai.system`

</td>
<td>

클라이언트 계측(instrumentation)에 의해 식별된 모델 제공자입니다.

</td>
</tr>
<tr>
<td>

`gen_ai.request.model`

</td>
<td>

요청 대상 모델의 이름입니다.

</td>
</tr>
<tr>
<td>

`gen_ai.response.model`

</td>
<td>

응답을 생성한 모델의 이름입니다.

</td>
</tr>
</tbody>
</table>

**높은 카디널리티 키 (High Cardinality Keys)**

<table>
<thead>
<tr>
<th>

이름

</th>
<th>

설명

</th>
</tr>
</thead>
<tbody>
<tr>
<td>

`gen_ai.request.frequency_penalty`

</td>
<td>

모델 요청에 대한 빈도 페널티(frequency penalty) 설정입니다.

</td>
</tr>
<tr>
<td>

`gen_ai.request.max_tokens`

</td>
<td>

요청에 대해 모델이 생성하는 최대 토큰 수입니다.

</td>
</tr>
<tr>
<td>

`gen_ai.request.presence_penalty`

</td>
<td>

모델 요청에 대한 존재 페널티(presence penalty) 설정입니다.

</td>
</tr>
<tr>
<td>

`gen_ai.request.stop_sequences`

</td>
<td>

모델이 추가 토큰 생성을 중단하는 데 사용할 시퀀스 목록입니다.

</td>
</tr>
<tr>
<td>

`gen_ai.request.stream`

</td>
<td>

요청이 스트리밍 모드로 이루어졌는지 여부입니다. `true`일 때만 존재합니다.

</td>
</tr>
<tr>
<td>

`gen_ai.request.temperature`

</td>
<td>

모델 요청에 대한 온도(temperature) 설정입니다.

</td>
</tr>
<tr>
<td>

`gen_ai.request.top_k`

</td>
<td>

모델 요청에 대한 top_k 샘플링 설정입니다.

</td>
</tr>
<tr>
<td>

`gen_ai.request.top_p`

</td>
<td>

모델 요청에 대한 top_p 샘플링 설정입니다.

</td>
</tr>
<tr>
<td>

`gen_ai.response.finish_reasons`

</td>
<td>

수신된 각 생성 결과에 대응하여 모델이 토큰 생성을 중단한 이유입니다.

</td>
</tr>
<tr>
<td>

`gen_ai.response.id`

</td>
<td>

AI 응답의 고유 식별자입니다.

</td>
</tr>
<tr>
<td>

`gen_ai.usage.cache_creation.input_tokens`

</td>
<td>

제공자 관리형 캐시에 기록된 입력 토큰 수입니다.

</td>
</tr>
<tr>
<td>

`gen_ai.usage.cache_read.input_tokens`

</td>
<td>

제공자 관리형 캐시로부터 제공된 입력 토큰 수입니다.

</td>
</tr>
<tr>
<td>

`gen_ai.usage.input_tokens`

</td>
<td>

모델 입력(프롬프트)에 사용된 토큰 수입니다.

</td>
</tr>
<tr>
<td>

`gen_ai.usage.output_tokens`

</td>
<td>

모델 출력(완성)에 사용된 토큰 수입니다.

</td>
</tr>
<tr>
<td>

`gen_ai.usage.total_tokens`

</td>
<td>

모델 교환에서 사용된 총 토큰 수입니다.

</td>
</tr>
<tr>
<td>

`spring.ai.model.request.tool.names`

</td>
<td>

요청 시 모델에 제공된 도구 정의 목록입니다.

</td>
</tr>
</tbody>
</table>

::: info
사용자 토큰 측정을 위해 위 표에는 관찰 트레이스에 표시되는 값들이 나열되어 있습니다.
`ChatModel`에서 제공하는 메트릭 이름 `gen_ai.client.token.usage`를 사용하세요.
:::

### 채팅 프롬프트 및 완성 데이터 {#_chat_prompt_and_completion_data}

채팅 프롬프트 및 완성 데이터는 일반적으로 크기가 크고 민감한 정보가 포함되어 있을 수 있습니다.
이러한 이유로 기본적으로 내보내지지 않습니다.

Spring AI는 문제 해결에 유용한 채팅 프롬프트 및 완성 데이터 로깅을 지원합니다.
추적이 활성화된 경우 로그에 트레이스 정보가 포함되어 상관관계 파악이 용이해집니다.

| 프로퍼티 | 설명 | 기본값 |
| --- | --- | --- |
| `spring.ai.chat.observations.log-prompt` | 프롬프트 내용 로깅 여부. `true` 또는 `false` | `false` |
| `spring.ai.chat.observations.log-completion` | 완성 내용 로깅 여부. `true` 또는 `false` | `false` |
| `spring.ai.chat.observations.include-error-logging` | 관찰에 오류 로깅 포함 여부. `true` 또는 `false` | `false` |

::: warning
채팅 프롬프트 및 완성 데이터 로깅을 활성화하면 민감한 정보나 개인정보가 노출될 위험이 있습니다.
주의해서 사용하시기 바랍니다!
:::

## 도구 호출 (Tool Calling) {#_tool_calling}

`spring.ai.tool` 관찰은 채팅 모델 상호작용의 맥락에서 도구 호출을 수행할 때 기록됩니다.
도구 호출 완료에 소요된 시간을 측정하고 관련 추적 정보를 전파합니다.

**낮은 카디널리티 키 (Low Cardinality Keys)**

<table>
<thead>
<tr>
<th>

이름

</th>
<th>

설명

</th>
</tr>
</thead>
<tbody>
<tr>
<td>

`gen_ai.operation.name`

</td>
<td>

수행 중인 작업의 이름입니다. 항상 `execute_tool`입니다.

</td>
</tr>
<tr>
<td>

`gen_ai.system`

</td>
<td>

작업을 담당하는 제공자입니다. 항상 `spring_ai`입니다.

</td>
</tr>
<tr>
<td>

`spring.ai.kind`

</td>
<td>

Spring AI가 수행하는 작업의 종류입니다. 항상 `tool_call`입니다.

</td>
</tr>
<tr>
<td>

`spring.ai.tool.definition.name`

</td>
<td>

도구의 이름입니다.

</td>
</tr>
<tr>
<td>

`spring.ai.tool.type`

</td>
<td>

도구의 유형입니다. 기본값은 `function`입니다.

</td>
</tr>
</tbody>
</table>

**높은 카디널리티 키 (High Cardinality Keys)**

<table>
<tbody>
<tr>
<td>

이름

</td>
<td>

설명

</td>
</tr>
<tr>
<td>

`spring.ai.tool.definition.description`

</td>
<td>

도구에 대한 설명입니다.

</td>
</tr>
<tr>
<td>

`spring.ai.tool.definition.schema`

</td>
<td>

도구를 호출하는 데 사용되는 파라미터의 스키마입니다.

</td>
</tr>
<tr>
<td>

`spring.ai.tool.call.id`

</td>
<td>

채팅 모델에 의해 식별된 도구 호출의 ID입니다.

</td>
</tr>
<tr>
<td>

`spring.ai.tool.call.arguments`

</td>
<td>

도구 호출에 전달된 입력 인수입니다. (활성화된 경우에만 해당)

</td>
</tr>
<tr>
<td>

`spring.ai.tool.call.result`

</td>
<td>

도구 호출 실행 결과입니다. (활성화된 경우에만 해당)

</td>
</tr>
</tbody>
</table>

### 도구 호출 인수 및 결과 데이터 {#_tool_call_arguments_and_result_data}

도구 호출의 입력 인수와 결과는 잠재적으로 민감할 수 있으므로 기본적으로 내보내지지 않습니다.

Spring AI는 도구 호출 인수 및 결과 데이터를 스팬 속성으로 내보내는 기능을 지원합니다.

| 프로퍼티 | 설명 | 기본값 |
| --- | --- | --- |
| `spring.ai.tools.observations.include-content` | 관찰에 도구 호출 콘텐츠 포함 여부. `true` 또는 `false` | `false` |

::: warning
관찰에 도구 호출 인수 및 결과 포함을 활성화하면 민감한 정보나 개인정보가 노출될 위험이 있습니다.
주의해서 사용하시기 바랍니다!
:::

## EmbeddingModel {#_embeddingmodel}

::: info
Google GenAI, Mistral AI, Ollama, OpenAI, Transformers (ONNX) 및 Google Vertex AI의 `EmbeddingModel` 구현체가 관찰을 기록합니다.
:::

`gen_ai.client.operation` 관찰은 임베딩 모델 메서드 호출 시 기록됩니다.
메서드 완료에 소요된 시간을 측정하고 관련 추적 정보를 전파합니다.

::: warning
`gen_ai.client.token.usage` 메트릭은 단일 모델 호출에서 사용된 입력 및 출력 토큰 수를 측정합니다.
:::

**낮은 카디널리티 키 (Low Cardinality Keys)**

<table>
<thead>
<tr>
<th>

이름

</th>
<th>

설명

</th>
</tr>
</thead>
<tbody>
<tr>
<td>

`gen_ai.operation.name`

</td>
<td>

수행 중인 작업의 이름입니다.

</td>
</tr>
<tr>
<td>

`gen_ai.system`

</td>
<td>

클라이언트 계측(instrumentation)에 의해 식별된 모델 제공자입니다.

</td>
</tr>
<tr>
<td>

`gen_ai.request.model`

</td>
<td>

요청 대상 모델의 이름입니다.

</td>
</tr>
<tr>
<td>

`gen_ai.response.model`

</td>
<td>

응답을 생성한 모델의 이름입니다.

</td>
</tr>
</tbody>
</table>

**높은 카디널리티 키 (High Cardinality Keys)**

<table>
<thead>
<tr>
<th>

이름

</th>
<th>

설명

</th>
</tr>
</thead>
<tbody>
<tr>
<td>

`gen_ai.request.embedding.dimensions`

</td>
<td>

결과로 생성된 출력 임베딩의 차원 수입니다.

</td>
</tr>
<tr>
<td>

`gen_ai.usage.input_tokens`

</td>
<td>

모델 입력에 사용된 토큰 수입니다.

</td>
</tr>
<tr>
<td>

`gen_ai.usage.total_tokens`

</td>
<td>

모델 교환에서 사용된 총 토큰 수입니다.

</td>
</tr>
</tbody>
</table>

::: info
사용자 토큰 측정을 위해 위 표에는 관찰 트레이스에 표시되는 값들이 나열되어 있습니다.
`EmbeddingModel`에서 제공하는 메트릭 이름 `gen_ai.client.token.usage`를 사용하세요.
:::

## Image Model {#_image_model}

::: info
Google GenAI, OpenAI 및 Stability AI의 `ImageModel` 구현체가 관찰을 기록합니다.
:::

`gen_ai.client.operation` 관찰은 이미지 모델 메서드 호출 시 기록됩니다.
메서드 완료에 소요된 시간을 측정하고 관련 추적 정보를 전파합니다.

::: warning
`gen_ai.client.token.usage` 메트릭은 단일 모델 호출에서 사용된 입력 및 출력 토큰 수를 측정합니다.
:::

**낮은 카디널리티 키 (Low Cardinality Keys)**

<table>
<thead>
<tr>
<th>

이름

</th>
<th>

설명

</th>
</tr>
</thead>
<tbody>
<tr>
<td>

`gen_ai.operation.name`

</td>
<td>

수행 중인 작업의 이름입니다.

</td>
</tr>
<tr>
<td>

`gen_ai.system`

</td>
<td>

클라이언트 계측(instrumentation)에 의해 식별된 모델 제공자입니다.

</td>
</tr>
<tr>
<td>

`gen_ai.request.model`

</td>
<td>

요청 대상 모델의 이름입니다.

</td>
</tr>
</tbody>
</table>

**높은 카디널리티 키 (High Cardinality Keys)**

<table>
<thead>
<tr>
<th>

이름

</th>
<th>

설명

</th>
</tr>
</thead>
<tbody>
<tr>
<td>

`gen_ai.request.image.response_format`

</td>
<td>

생성된 이미지가 반환되는 형식입니다.

</td>
</tr>
<tr>
<td>

`gen_ai.request.image.size`

</td>
<td>

생성할 이미지의 크기입니다(예: `1024x1024`).

</td>
</tr>
<tr>
<td>

`gen_ai.request.image.style`

</td>
<td>

생성할 이미지의 스타일입니다.

</td>
</tr>
<tr>
<td>

`gen_ai.usage.input_tokens`

</td>
<td>

모델 입력에 사용된 토큰 수입니다.

</td>
</tr>
<tr>
<td>

`gen_ai.usage.output_tokens`

</td>
<td>

모델 출력에 사용된 토큰 수입니다.

</td>
</tr>
<tr>
<td>

`gen_ai.usage.total_tokens`

</td>
<td>

모델 교환에서 사용된 총 토큰 수입니다.

</td>
</tr>
</tbody>
</table>

### 이미지 프롬프트 데이터 {#_image_prompt_data}

이미지 프롬프트 데이터는 일반적으로 크기가 크고 민감한 정보가 포함되어 있을 수 있습니다.
이러한 이유로 기본적으로 내보내지지 않습니다.

Spring AI는 문제 해결에 유용한 이미지 프롬프트 데이터 로깅을 지원합니다.
추적이 활성화된 경우 로그에 트레이스 정보가 포함되어 상관관계 파악이 용이해집니다.

| 프로퍼티 | 설명 | 기본값 |
| --- | --- | --- |
| `spring.ai.image.observations.log-prompt` | 이미지 프롬프트 내용 로깅 여부. `true` 또는 `false` | `false` |

::: warning
이미지 프롬프트 데이터 로깅을 활성화하면 민감한 정보나 개인정보가 노출될 위험이 있습니다.
주의해서 사용하시기 바랍니다!
:::

## Text-to-Speech Model {#_text_to_speech_model}

::: info
관찰 가능성(Observability) 기능은 현재 OpenAI, ElevenLabs, Google GenAI AI 모델 제공자의 `TextToSpeechModel` 구현체에 대해서만 지원됩니다.
:::

`gen_ai.client.operation` 관찰은 텍스트 음성 변환 모델의 `call` 및 `stream` 메서드 호출 모두에서 기록됩니다(스트림 호출은 구독 시점부터 스트림 종료 시점까지 하나의 관찰로 기록됨).
메서드 완료에 소요된 시간을 측정하고 관련 추적 정보를 전파합니다.

::: warning
`gen_ai.client.token.usage` 메트릭은 단일 모델 호출에서 사용된 입력 및 출력 토큰 수를 측정합니다.
:::

**낮은 카디널리티 키 (Low Cardinality Keys)**

<table>
<thead>
<tr>
<th>

이름

</th>
<th>

설명

</th>
</tr>
</thead>
<tbody>
<tr>
<td>

`gen_ai.operation.name`

</td>
<td>

수행 중인 작업의 이름: `text_to_speech`.

</td>
</tr>
<tr>
<td>

`gen_ai.system`

</td>
<td>

클라이언트 계측(instrumentation)에 의해 식별된 모델 제공자입니다.

</td>
</tr>
<tr>
<td>

`gen_ai.request.model`

</td>
<td>

요청 대상 모델의 이름입니다.

</td>
</tr>
</tbody>
</table>

**높은 카디널리티 키 (High Cardinality Keys)**

<table>
<thead>
<tr>
<th>

이름

</th>
<th>

설명

</th>
</tr>
</thead>
<tbody>
<tr>
<td>

`gen_ai.request.audio.voice`

</td>
<td>

음성을 합성할 목소리입니다.

</td>
</tr>
<tr>
<td>

`gen_ai.request.audio.response_format`

</td>
<td>

합성된 오디오가 반환되는 형식입니다.

</td>
</tr>
<tr>
<td>

`gen_ai.request.audio.speed`

</td>
<td>

합성된 음성의 속도입니다.

</td>
</tr>
<tr>
<td>

`gen_ai.request.stream`

</td>
<td>

요청이 스트리밍 모드로 이루어졌는지 여부입니다. `true`일 때만 존재합니다.

</td>
</tr>
</tbody>
</table>

### 텍스트 음성 변환 텍스트 데이터 {#_text_to_speech_text_data}

모델에 제공되는 텍스트에는 민감한 정보가 포함되어 있을 수 있으므로 기본적으로 내보내지지 않습니다.
반환되는 오디오는 절대 내보내지지 않습니다.

Spring AI는 문제 해결에 유용한 텍스트 로깅을 지원합니다.
추적이 활성화된 경우 로그에 트레이스 정보가 포함되어 상관관계 파악이 용이해집니다.

| 프로퍼티 | 설명 | 기본값 |
| --- | --- | --- |
| `spring.ai.audio.speech.observations.log-text` | 텍스트 음성 변환 모델에 전달된 텍스트 로깅 여부. `true` 또는 `false` | `false` |

::: warning
텍스트 음성 변환 텍스트 로깅을 활성화하면 민감한 정보나 개인정보가 노출될 위험이 있습니다.
주의해서 사용하시기 바랍니다!
:::

## Transcription Model {#_transcription_model}

::: info
관찰 가능성(Observability) 기능은 현재 OpenAI, Google GenAI AI 모델 제공자의 `TranscriptionModel` 구현체에 대해서만 지원됩니다.
:::

`gen_ai.client.operation` 관찰은 텍스트 변환(transcription) 모델의 `call` 및 `stream` 메서드 호출 모두에서 기록됩니다.
메서드 완료에 소요된 시간을 측정하고 관련 추적 정보를 전파합니다.

::: warning
`gen_ai.client.token.usage` 메트릭은 단일 모델 호출에서 사용된 입력 및 출력 토큰 수를 측정합니다.
:::

**낮은 카디널리티 키 (Low Cardinality Keys)**

<table>
<thead>
<tr>
<th>

이름

</th>
<th>

설명

</th>
</tr>
</thead>
<tbody>
<tr>
<td>

`gen_ai.operation.name`

</td>
<td>

수행 중인 작업의 이름: `transcription`.

</td>
</tr>
<tr>
<td>

`gen_ai.system`

</td>
<td>

클라이언트 계측(instrumentation)에 의해 식별된 모델 제공자입니다.

</td>
</tr>
<tr>
<td>

`gen_ai.request.model`

</td>
<td>

요청 대상 모델의 이름입니다.

</td>
</tr>
</tbody>
</table>

**높은 카디널리티 키 (High Cardinality Keys)**

<table>
<thead>
<tr>
<th>

이름

</th>
<th>

설명

</th>
</tr>
</thead>
<tbody>
<tr>
<td>

`gen_ai.request.stream`

</td>
<td>

요청이 스트리밍 모드로 이루어졌는지 여부입니다. `true`일 때만 존재합니다.

</td>
</tr>
</tbody>
</table>

모델에 제공되는 오디오는 설명되지 않으며(이름이 호출자의 로컬 경로일 수 있음), 모델이 한 번만 소비하는 스트림일 수 있으므로 관찰 핸들러가 절대 읽지 않습니다.

### 텍스트 변환 결과 데이터 {#_transcript_data}

텍스트 변환 모델이 반환하는 텍스트 결과(transcript)는 일반적으로 개인 데이터에 해당하므로 기본적으로 내보내지지 않습니다.

Spring AI는 문제 해결에 유용한 텍스트 변환 결과 로깅을 지원합니다.
추적이 활성화된 경우 로그에 트레이스 정보가 포함되어 상관관계 파악이 용이해집니다.

| 프로퍼티 | 설명 | 기본값 |
| --- | --- | --- |
| `spring.ai.audio.transcription.observations.log-transcript` | 텍스트 변환 모델이 반환한 텍스트 결과 로깅 여부. `true` 또는 `false` | `false` |

::: warning
텍스트 변환 결과 로깅을 활성화하면 민감한 정보나 개인정보가 노출될 위험이 있습니다.
주의해서 사용하시기 바랍니다!
:::

## Decision Model {#_decision_model}

`gen_ai.client.operation` 관찰은 `decision` 작업 이름과 함께 판단(decision) 모델 메서드 호출 시 기록됩니다.
메서드 완료에 소요된 시간을 측정하고 관련 추적 정보를 전파합니다.
여러 질문이 포함된 요청도 하나의 작업으로 처리되며, 해당 소요 시간과 토큰 사용량이 한 번 기록됩니다.
판단 요청에는 생성 파라미터가 포함되지 않으므로 아무것도 기록되지 않습니다.

**낮은 카디널리티 키 (Low Cardinality Keys)**

<table>
<thead>
<tr>
<th>

이름

</th>
<th>

설명

</th>
</tr>
</thead>
<tbody>
<tr>
<td>

`gen_ai.operation.name`

</td>
<td>

수행 중인 작업의 이름으로, 항상 `decision`입니다.

</td>
</tr>
<tr>
<td>

`gen_ai.system`

</td>
<td>

클라이언트 계측(instrumentation)에 의해 식별된 모델 제공자입니다.

</td>
</tr>
<tr>
<td>

`gen_ai.request.model`

</td>
<td>

요청 대상 모델의 이름입니다.

</td>
</tr>
<tr>
<td>

`gen_ai.response.model`

</td>
<td>

응답을 생성한 모델의 이름입니다.

</td>
</tr>
</tbody>
</table>

**높은 카디널리티 키 (High Cardinality Keys)**

<table>
<thead>
<tr>
<th>

이름

</th>
<th>

설명

</th>
</tr>
</thead>
<tbody>
<tr>
<td>

`gen_ai.response.id`

</td>
<td>

제공자가 보고한 경우 AI 응답의 고유 식별자입니다.

</td>
</tr>
<tr>
<td>

`gen_ai.usage.input_tokens`

</td>
<td>

모델 입력에 사용된 토큰 수입니다.

</td>
</tr>
<tr>
<td>

`gen_ai.usage.output_tokens`

</td>
<td>

모델 출력에 사용된 토큰 수입니다.

</td>
</tr>
<tr>
<td>

`gen_ai.usage.total_tokens`

</td>
<td>

모델 교환에서 사용된 총 토큰 수입니다.

</td>
</tr>
</tbody>
</table>

## Vector Stores {#_vector_stores}

[Amazon Bedrock Knowledge Base](../integrations/vector-stores/bedrock-knowledge-base.md) 저장소를 제외한 Spring AI의 모든 벡터 저장소 구현체는 Micrometer를 통해 메트릭 및 분산 추적 데이터를 제공하도록 계측되어 있습니다.

`db.vector.client.operation` 관찰은 Vector Store와 상호작용할 때 기록됩니다.
`query`, `add`, `upsert`, `delete` 작업에 소요된 시간을 측정하고 관련 추적 정보를 전파합니다.

**낮은 카디널리티 키 (Low Cardinality Keys)**

<table>
<thead>
<tr>
<th>

이름

</th>
<th>

설명

</th>
</tr>
</thead>
<tbody>
<tr>
<td>

`db.operation.name`

</td>
<td>

실행 중인 작업 또는 명령어의 이름입니다. `add`, `upsert`, `delete`, `query` 중 하나입니다.

</td>
</tr>
<tr>
<td>

`db.system`

</td>
<td>

클라이언트 계측에 의해 식별된 데이터베이스 관리 시스템(DBMS) 제품입니다. `VectorStoreProvider`의 값 중 하나입니다: `azure`, `cassandra`, `chroma`, `couchbase`, `elasticsearch`, `gemfire`, `mariadb`, `milvus`, `mongodb`, `neo4j`, `opensearch`, `oracle`, `pg_vector`, `pinecone`, `qdrant`, `redis`, `s3_vector`, `simple`, `typesense`, `weaviate`.

</td>
</tr>
<tr>
<td>

`spring.ai.kind`

</td>
<td>

Spring AI의 프레임워크 API 종류: `vector_store`.

</td>
</tr>
</tbody>
</table>

**높은 카디널리티 키 (High Cardinality Keys)**

<table>
<thead>
<tr>
<th>

이름

</th>
<th>

설명

</th>
</tr>
</thead>
<tbody>
<tr>
<td>

`db.collection.name`

</td>
<td>

데이터베이스 내 컬렉션(테이블, 컨테이너)의 이름입니다.

</td>
</tr>
<tr>
<td>

`db.namespace`

</td>
<td>

서버 주소와 포트 내에서 정규화된(fully qualified) 데이터베이스 이름입니다.

</td>
</tr>
<tr>
<td>

`db.search.similarity_metric`

</td>
<td>

유사도 검색에 사용된 메트릭입니다.

</td>
</tr>
<tr>
<td>

`db.vector.dimension_count`

</td>
<td>

벡터의 차원 수입니다.

</td>
</tr>
<tr>
<td>

`db.vector.field_name`

</td>
<td>

벡터 필드의 이름입니다(예: 필드명).

</td>
</tr>
<tr>
<td>

`db.vector.query.content`

</td>
<td>

실행 중인 검색 쿼리의 내용입니다.

</td>
</tr>
<tr>
<td>

`db.vector.query.filter`

</td>
<td>

검색 쿼리에 사용된 메타데이터 필터입니다.

</td>
</tr>
<tr>
<td>

`db.vector.query.similarity_threshold`

</td>
<td>

모든 검색 점수를 허용하는 유사도 임계값(similarity threshold)입니다. 임계값이 0.0이면 모든 유사도를 허용하거나 유사도 임계값 필터링을 비활성화함을 의미합니다. 임계값이 1.0이면 정확히 일치해야 함을 의미합니다.

</td>
</tr>
<tr>
<td>

`db.vector.query.top_k`

</td>
<td>

쿼리에 의해 반환되는 가장 유사한 상위 k개의 벡터입니다.

</td>
</tr>
</tbody>
</table>

### 응답 데이터 {#_response_data}

벡터 검색 응답 데이터는 일반적으로 크기가 크고 민감한 정보가 포함되어 있을 수 있습니다.
이러한 이유로 기본적으로 내보내지지 않습니다.

Spring AI는 문제 해결에 유용하도록 쿼리가 반환한 문서를 `INFO` 레벨로 로깅하는 기능을 지원합니다.
문서는 로그에만 기록되며, 관찰에는 절대 추가되지 않습니다.
추적이 활성화된 경우 로그에 트레이스 정보가 포함되어 상관관계 파악이 용이해집니다.

| 프로퍼티 | 설명 | 기본값 |
| --- | --- | --- |
| `spring.ai.vectorstore.observations.log-query-response` | 벡터 저장소 쿼리 응답 내용 로깅 여부. `true` 또는 `false` | `false` |

::: warning
벡터 검색 응답 데이터 로깅을 활성화하면 민감한 정보나 개인정보가 노출될 위험이 있습니다.
주의해서 사용하시기 바랍니다!
:::

## 관련 항목 {#_in_this_section}

- [메트릭 레퍼런스 (Metrics Reference)](./metrics.md)