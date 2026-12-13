# 관찰 가능성(Observability)

Spring AI는 Spring 생태계의 관찰 가능성(observability) 기능을 기반으로 구축되어 AI 관련 작업에 대한 인사이트를 제공합니다. 핵심 컴포넌트인 `ChatClient`(`Advisor` 포함), `ChatModel`, `EmbeddingModel`, `ImageModel`, `VectorStore`에 대한 메트릭(metrics) 및 트레이싱(tracing) 기능을 제공합니다.

애플리케이션에서 메트릭 및 트레이싱 지원을 활성화하는 방법은 [Spring Boot Metrics](https://docs.spring.io/spring-boot/reference/actuator/metrics.html) 및 [Spring Boot Tracing](https://docs.spring.io/spring-boot/reference/actuator/tracing.html) 문서를 참조하세요.

::: info
카디널리티가 낮은 키(Low-cardinality keys)는 메트릭과 트레이스 모두에 추가되며, 카디널리티가 높은 키(High-cardinality keys)는 트레이스에만 추가됩니다.
:::

## Chat Client {#_chat_client}

`spring.ai.chat.client` 관찰(observation) 데이터는 ChatClient의 `call()` 또는 `stream()` 작업이 호출될 때 기록됩니다.
이 데이터는 호출 수행에 걸린 시간을 측정하고 관련 트레이싱 정보를 전파합니다.

**Low Cardinality Keys**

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

항상 `framework`.

</td>
</tr>
<tr>
<td>

`gen_ai.system`

</td>
<td>

항상 `spring_ai`.

</td>
</tr>
<tr>
<td>

`spring.ai.chat.client.stream`

</td>
<td>

챗 모델 응답의 스트림 여부 - `true 또는 false`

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

**High Cardinality Keys**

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

구성된 챗 클라이언트 어드바이저(advisors) 목록.

</td>
</tr>
<tr>
<td>

`spring.ai.chat.client.conversation.id`

</td>
<td>

챗 메모리(chat memory)를 사용할 때의 대화 식별자.

</td>
</tr>
<tr>
<td>

`spring.ai.chat.client.tool.names`

</td>
<td>

챗 클라이언트에 전달된 툴 이름 목록.

</td>
</tr>
</tbody>
</table>

### 프롬프트 및 완성 데이터 {#_prompt_and_completion_data}

`ChatClient`의 프롬프트 및 완성(completion) 데이터는 일반적으로 크기가 크고 민감한 정보를 포함할 수 있습니다.
이러한 이유로 기본적으로는 내보내지(export) 않습니다.

Spring AI는 디버깅과 문제 해결을 돕기 위해 프롬프트 및 완성 데이터 로깅을 지원합니다.

| 프로퍼티 | 설명 | 기본값 |
| --- | --- | --- |
| `spring.ai.chat.client.observations.log-prompt` | 챗 클라이언트 프롬프트 내용을 로깅할지 여부. | `false` |
| `spring.ai.chat.client.observations.log-completion` | 챗 클라이언트 완성 내용을 로깅할지 여부. | `false` |

::: warning
챗 클라이언트의 프롬프트 및 완성 데이터 로깅을 활성화하면 민감한 정보나 개인정보가 노출될 위험이 있습니다. 주의하시기 바랍니다!
:::

### Chat Client 어드바이저 {#_chat_client_advisors}

`spring.ai.advisor` 관찰 데이터는 어드바이저가 실행될 때 기록됩니다.
어드바이저 내에서 소요된 시간(내부 어드바이저에서 소요된 시간 포함)을 측정하고 관련 트레이싱 정보를 전파합니다.

**Low Cardinality Keys**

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

항상 `framework`.

</td>
</tr>
<tr>
<td>

`gen_ai.system`

</td>
<td>

항상 `spring_ai`.

</td>
</tr>
<tr>
<td>

`spring.ai.advisor.name`

</td>
<td>

어드바이저의 이름.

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

**High Cardinality Keys**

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

어드바이저 체인 내 어드바이저 순서.

</td>
</tr>
</tbody>
</table>

## Chat Model {#_chat_model}

::: info
OpenAI와 Anthropic 챗 모델 모두 HTTP 계층 관찰 데이터를 ***실제로*** 방출합니다(챗 모델 계층 + HTTP 계층). 단, OpenAI 스트리밍 호출에 특정한 한 가지 제한 사항이 있습니다.
HTTP 계층 관찰 데이터는 HTTP 메서드, URI, 상태 코드를 전달하며, 다운스트림 서비스(AI 게이트웨이, 프록시, OpenAI 호환 추론 서버)로 네트워크를 통해 `traceparent`를 전파합니다.

동기 호출 및 Anthropic 스트리밍 호출의 경우, `okhttp.requests` 스팬(span)이 `gen_ai.client.operation` 스팬 아래에 올바르게 중첩됩니다.
OpenAI 스트리밍 호출의 경우, HTTP 스팬이 기록되기는 하지만 챗 모델 스팬의 하위 스팬으로 지정되지는 ***않습니다***. SDK의 비동기 스트리밍 경로가 Spring AI의 HTTP 클라이언트를 호출하기 전에 `ForkJoinPool.commonPool()`로 이동하면서 해당 경계에서 호출 스레드의 관찰 컨텍스트를 유실하기 때문입니다.

자세한 내용은 [OpenAI 챗 문서](../api/chat/openai-chat.md#_observability) 및 [Anthropic 챗 문서](../api/chat/anthropic-chat.md#_observability)를 참조하세요.
:::

`gen_ai.client.operation` 관찰 데이터는 ChatModel의 `call` 또는 `stream` 메서드를 호출할 때 기록됩니다.
메서드 완료까지 소요된 시간을 측정하고 관련 트레이싱 정보를 전파합니다.

::: warning
`gen_ai.client.token.usage` 메트릭은 단일 모델 호출에서 사용된 입력 및 출력 토큰 수를 측정합니다.
:::

**Low Cardinality Keys**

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

수행 중인 작업의 이름.

</td>
</tr>
<tr>
<td>

`gen_ai.system`

</td>
<td>

클라이언트 계측(instrumentation)에 의해 식별된 모델 제공자(provider).

</td>
</tr>
<tr>
<td>

`gen_ai.request.model`

</td>
<td>

요청 대상 모델의 이름.

</td>
</tr>
<tr>
<td>

`gen_ai.response.model`

</td>
<td>

응답을 생성한 모델의 이름.

</td>
</tr>
</tbody>
</table>

**High Cardinality Keys**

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

모델 요청에 대한 빈도 페널티(frequency penalty) 설정.

</td>
</tr>
<tr>
<td>

`gen_ai.request.max_tokens`

</td>
<td>

모델이 요청에 대해 생성할 최대 토큰 수.

</td>
</tr>
<tr>
<td>

`gen_ai.request.presence_penalty`

</td>
<td>

모델 요청에 대한 프레즌스 페널티(presence penalty) 설정.

</td>
</tr>
<tr>
<td>

`gen_ai.request.stop_sequences`

</td>
<td>

모델이 추가 토큰 생성을 중단하는 데 사용할 시퀀스 목록.

</td>
</tr>
<tr>
<td>

`gen_ai.request.stream`

</td>
<td>

요청이 스트리밍 모드로 이루어졌는지 여부. `true`인 경우에만 표시됩니다.

</td>
</tr>
<tr>
<td>

`gen_ai.request.temperature`

</td>
<td>

모델 요청에 대한 온도(temperature) 설정.

</td>
</tr>
<tr>
<td>

`gen_ai.request.top_k`

</td>
<td>

모델 요청에 대한 top_k 샘플링 설정.

</td>
</tr>
<tr>
<td>

`gen_ai.request.top_p`

</td>
<td>

모델 요청에 대한 top_p 샘플링 설정.

</td>
</tr>
<tr>
<td>

`gen_ai.response.finish_reasons`

</td>
<td>

수신된 각 생성 결과에 대응하여 모델이 토큰 생성을 중단한 이유.

</td>
</tr>
<tr>
<td>

`gen_ai.response.id`

</td>
<td>

AI 응답의 고유 식별자.

</td>
</tr>
<tr>
<td>

`gen_ai.usage.cache_creation.input_tokens`

</td>
<td>

제공자가 관리하는 캐시에 기록된 입력 토큰 수.

</td>
</tr>
<tr>
<td>

`gen_ai.usage.cache_read.input_tokens`

</td>
<td>

제공자가 관리하는 캐시에서 제공된 입력 토큰 수.

</td>
</tr>
<tr>
<td>

`gen_ai.usage.input_tokens`

</td>
<td>

모델 입력(프롬프트)에 사용된 토큰 수.

</td>
</tr>
<tr>
<td>

`gen_ai.usage.output_tokens`

</td>
<td>

모델 출력(완성)에 사용된 토큰 수.

</td>
</tr>
<tr>
<td>

`gen_ai.usage.total_tokens`

</td>
<td>

모델 상호작용에 사용된 총 토큰 수.

</td>
</tr>
<tr>
<td>

`spring.ai.model.request.tool.names`

</td>
<td>

요청 시 모델에 제공된 툴 정의 목록.

</td>
</tr>
</tbody>
</table>

::: info
사용자 토큰 측정을 위한 관찰 트레이스에 포함되는 값들은 위 표에 나열되어 있습니다.
`ChatModel`에서 제공하는 `gen_ai.client.token.usage` 메트릭 이름을 사용하세요.
:::

### 챗 프롬프트 및 완성 데이터 {#_chat_prompt_and_completion_data}

챗 프롬프트 및 완성 데이터는 일반적으로 크기가 크고 민감한 정보를 포함할 수 있습니다.
이러한 이유로 기본적으로는 내보내지 않습니다.

Spring AI는 문제 해결 시 유용한 챗 프롬프트 및 완성 데이터 로깅을 지원합니다. 트레이싱을 사용할 수 있는 경우, 더 나은 상관관계 분석을 위해 로그에 트레이스 정보가 포함됩니다.

| 프로퍼티 | 설명 | 기본값 |
| --- | --- | --- |
| `spring.ai.chat.observations.log-prompt` | 프롬프트 내용 로깅 여부. `true` 또는 `false` | `false` |
| `spring.ai.chat.observations.log-completion` | 완성 내용 로깅 여부. `true` 또는 `false` | `false` |
| `spring.ai.chat.observations.include-error-logging` | 관찰 데이터에 에러 로깅 포함 여부. `true` 또는 `false` | `false` |

::: warning
챗 프롬프트 및 완성 데이터 로깅을 활성화하면 민감한 정보나 개인정보가 노출될 위험이 있습니다. 주의하시기 바랍니다!
:::

## 툴 호출(Tool Calling) {#_tool_calling}

`spring.ai.tool` 관찰 데이터는 챗 모델 상호작용 컨텍스트에서 툴 호출(tool calling)을 수행할 때 기록됩니다. 툴 호출 완료에 소요된 시간을 측정하고 관련 트레이싱 정보를 전파합니다.

**Low Cardinality Keys**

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

수행 중인 작업의 이름. 항상 `execute_tool`입니다.

</td>
</tr>
<tr>
<td>

`gen_ai.system`

</td>
<td>

해당 작업을 담당하는 제공자. 항상 `spring_ai`입니다.

</td>
</tr>
<tr>
<td>

`spring.ai.kind`

</td>
<td>

Spring AI가 수행한 작업의 종류. 항상 `tool_call`입니다.

</td>
</tr>
<tr>
<td>

`spring.ai.tool.definition.name`

</td>
<td>

툴의 이름.

</td>
</tr>
<tr>
<td>

`spring.ai.tool.type`

</td>
<td>

툴의 타입. 기본값은 `function`입니다.

</td>
</tr>
</tbody>
</table>

**High Cardinality Keys**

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

툴에 대한 설명.

</td>
</tr>
<tr>
<td>

`spring.ai.tool.definition.schema`

</td>
<td>

툴을 호출하는 데 사용되는 매개변수의 스키마.

</td>
</tr>
<tr>
<td>

`spring.ai.tool.call.id`

</td>
<td>

챗 모델이 식별한 툴 호출 ID.

</td>
</tr>
<tr>
<td>

`spring.ai.tool.call.arguments`

</td>
<td>

툴 호출에 전달된 입력 인자. (활성화된 경우에만 해당)

</td>
</tr>
<tr>
<td>

`spring.ai.tool.call.result`

</td>
<td>

툴 호출 실행 결과. (활성화된 경우에만 해당)

</td>
</tr>
</tbody>
</table>

### 툴 호출 인자 및 결과 데이터 {#_tool_call_arguments_and_result_data}

툴 호출의 입력 인자와 결과는 잠재적으로 민감할 수 있으므로 기본적으로 내보내지 않습니다.

Spring AI는 툴 호출 인자 및 결과 데이터를 스팬 속성(span attributes)으로 내보내는 기능을 지원합니다.

| 프로퍼티 | 설명 | 기본값 |
| --- | --- | --- |
| `spring.ai.tools.observations.include-content` | 관찰 데이터에 툴 호출 내용을 포함할지 여부. `true` 또는 `false` | `false` |

::: warning
관찰 데이터에 툴 호출 인자 및 결과를 포함하도록 설정하면 민감한 정보나 개인정보가 노출될 위험이 있습니다. 주의하시기 바랍니다!
:::

## EmbeddingModel {#_embeddingmodel}

::: info
관찰 가능성 기능은 현재 Mistral AI, Ollama, OpenAI와 같은 AI 모델 제공자의 `EmbeddingModel` 구현체에서만 지원됩니다.
향후 릴리스에서 추가적인 AI 모델 제공자가 지원될 예정입니다.
:::

`gen_ai.client.operation` 관찰 데이터는 임베딩 모델 메서드 호출 시 기록됩니다.
메서드 완료까지 소요된 시간을 측정하고 관련 트레이싱 정보를 전파합니다.

::: warning
`gen_ai.client.token.usage` 메트릭은 단일 모델 호출에서 사용된 입력 및 출력 토큰 수를 측정합니다.
:::

**Low Cardinality Keys**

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

수행 중인 작업의 이름.

</td>
</tr>
<tr>
<td>

`gen_ai.system`

</td>
<td>

클라이언트 계측에 의해 식별된 모델 제공자.

</td>
</tr>
<tr>
<td>

`gen_ai.request.model`

</td>
<td>

요청 대상 모델의 이름.

</td>
</tr>
<tr>
<td>

`gen_ai.response.model`

</td>
<td>

응답을 생성한 모델의 이름.

</td>
</tr>
</tbody>
</table>

**High Cardinality Keys**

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

결과 출력 임베딩이 가지는 차원 수.

</td>
</tr>
<tr>
<td>

`gen_ai.usage.input_tokens`

</td>
<td>

모델 입력에 사용된 토큰 수.

</td>
</tr>
<tr>
<td>

`gen_ai.usage.total_tokens`

</td>
<td>

모델 상호작용에 사용된 총 토큰 수.

</td>
</tr>
</tbody>
</table>

::: info
사용자 토큰 측정을 위한 관찰 트레이스에 포함되는 값들은 위 표에 나열되어 있습니다.
`EmbeddingModel`에서 제공하는 `gen_ai.client.token.usage` 메트릭 이름을 사용하세요.
:::

## Image Model {#_image_model}

::: info
관찰 가능성 기능은 현재 OpenAI, Stability AI와 같은 AI 모델 제공자의 `ImageModel` 구현체에서만 지원됩니다.
향후 릴리스에서 추가적인 AI 모델 제공자가 지원될 예정입니다.
:::

`gen_ai.client.operation` 관찰 데이터는 이미지 모델 메서드 호출 시 기록됩니다.
메서드 완료까지 소요된 시간을 측정하고 관련 트레이싱 정보를 전파합니다.

::: warning
`gen_ai.client.token.usage` 메트릭은 단일 모델 호출에서 사용된 입력 및 출력 토큰 수를 측정합니다.
:::

**Low Cardinality Keys**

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

수행 중인 작업의 이름.

</td>
</tr>
<tr>
<td>

`gen_ai.system`

</td>
<td>

클라이언트 계측에 의해 식별된 모델 제공자.

</td>
</tr>
<tr>
<td>

`gen_ai.request.model`

</td>
<td>

요청 대상 모델의 이름.

</td>
</tr>
</tbody>
</table>

**High Cardinality Keys**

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

생성된 이미지가 반환되는 형식.

</td>
</tr>
<tr>
<td>

`gen_ai.request.image.size`

</td>
<td>

생성할 이미지의 크기(예: `1024x1024`).

</td>
</tr>
<tr>
<td>

`gen_ai.request.image.style`

</td>
<td>

생성할 이미지의 스타일.

</td>
</tr>
<tr>
<td>

`gen_ai.usage.input_tokens`

</td>
<td>

모델 입력에 사용된 토큰 수.

</td>
</tr>
<tr>
<td>

`gen_ai.usage.output_tokens`

</td>
<td>

모델 출력에 사용된 토큰 수.

</td>
</tr>
<tr>
<td>

`gen_ai.usage.total_tokens`

</td>
<td>

모델 상호작용에 사용된 총 토큰 수.

</td>
</tr>
</tbody>
</table>

### 이미지 프롬프트 데이터 {#_image_prompt_data}

이미지 프롬프트 데이터는 일반적으로 크기가 크고 민감한 정보를 포함할 수 있습니다.
이러한 이유로 기본적으로는 내보내지 않습니다.

Spring AI는 문제 해결 시 유용한 이미지 프롬프트 데이터 로깅을 지원합니다. 트레이싱을 사용할 수 있는 경우, 더 나은 상관관계 분석을 위해 로그에 트레이스 정보가 포함됩니다.

| 프로퍼티 | 설명 | 기본값 |
| --- | --- | --- |
| `spring.ai.image.observations.log-prompt` | 이미지 프롬프트 내용 로깅 여부. `true` 또는 `false` | `false` |

::: warning
이미지 프롬프트 데이터 로깅을 활성화하면 민감한 정보나 개인정보가 노출될 위험이 있습니다. 주의하시기 바랍니다!
:::

## 음성 합성 모델(Text-to-Speech Model) {#_text_to_speech_model}

::: info
관찰 가능성 기능은 현재 OpenAI, ElevenLabs, Google GenAI와 같은 AI 모델 제공자의 `TextToSpeechModel` 구현체에서만 지원됩니다.
:::

`gen_ai.client.operation` 관찰 데이터는 음성 합성(text-to-speech) 모델 메서드 호출(`call` 및 `stream` 모두) 시 기록됩니다(스트리밍 호출의 경우 구독 시작부터 스트림 종료까지 하나의 관찰 데이터로 기록됨).
메서드 완료까지 소요된 시간을 측정하고 관련 트레이싱 정보를 전파합니다.

::: warning
`gen_ai.client.token.usage` 메트릭은 단일 모델 호출에서 사용된 입력 및 출력 토큰 수를 측정합니다.
:::

**Low Cardinality Keys**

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

클라이언트 계측에 의해 식별된 모델 제공자.

</td>
</tr>
<tr>
<td>

`gen_ai.request.model`

</td>
<td>

요청 대상 모델의 이름.

</td>
</tr>
</tbody>
</table>

**High Cardinality Keys**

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

음성 합성에 사용할 음성(voice).

</td>
</tr>
<tr>
<td>

`gen_ai.request.audio.response_format`

</td>
<td>

합성된 오디오가 반환되는 형식.

</td>
</tr>
<tr>
<td>

`gen_ai.request.audio.speed`

</td>
<td>

합성된 음성의 속도.

</td>
</tr>
<tr>
<td>

`gen_ai.request.stream`

</td>
<td>

요청이 스트리밍 모드로 이루어졌는지 여부. `true`인 경우에만 표시됩니다.

</td>
</tr>
</tbody>
</table>

### 음성 합성 텍스트 데이터 {#_text_to_speech_text_data}

모델에 전달된 텍스트는 민감한 정보를 포함할 수 있으므로 기본적으로 내보내지 않습니다.
반환되는 오디오는 절대로 내보내지지 않습니다.

Spring AI는 문제 해결 시 유용한 텍스트 로깅을 지원합니다.
트레이싱을 사용할 수 있는 경우, 더 나은 상관관계 분석을 위해 로그에 트레이스 정보가 포함됩니다.

| 프로퍼티 | 설명 | 기본값 |
| --- | --- | --- |
| `spring.ai.audio.speech.observations.log-text` | 음성 합성 모델에 전달된 텍스트 로깅 여부. `true` 또는 `false` | `false` |

::: warning
음성 합성 텍스트 로깅을 활성화하면 민감한 정보나 개인정보가 노출될 위험이 있습니다. 주의하시기 바랍니다!
:::

## 전사 모델(Transcription Model) {#_transcription_model}

::: info
관찰 가능성 기능은 현재 OpenAI, Google GenAI와 같은 AI 모델 제공자의 `TranscriptionModel` 구현체에서만 지원됩니다.
:::

`gen_ai.client.operation` 관찰 데이터는 전사(음성 인식) 모델 메서드 호출(`call` 및 `stream` 모두) 시 기록됩니다.
메서드 완료까지 소요된 시간을 측정하고 관련 트레이싱 정보를 전파합니다.

::: warning
`gen_ai.client.token.usage` 메트릭은 단일 모델 호출에서 사용된 입력 및 출력 토큰 수를 측정합니다.
:::

**Low Cardinality Keys**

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

클라이언트 계측에 의해 식별된 모델 제공자.

</td>
</tr>
<tr>
<td>

`gen_ai.request.model`

</td>
<td>

요청 대상 모델의 이름.

</td>
</tr>
</tbody>
</table>

**High Cardinality Keys**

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

요청이 스트리밍 모드로 이루어졌는지 여부. `true`인 경우에만 표시됩니다.

</td>
</tr>
</tbody>
</table>

모델에 제공된 오디오는 설명되지 않으며(이름이 호출자 머신의 경로일 수 있음), 모델이 단 한 번만 소비하는 스트림일 수 있으므로 관찰 핸들러가 절대 읽지 않습니다.

### 전사 데이터 {#_transcript_data}

전사 모델이 반환하는 텍스트(transcript)는 기본적으로 개인 데이터에 해당하므로 기본적으로 내보내지 않습니다.

Spring AI는 문제 해결 시 유용한 전사 텍스트 로깅을 지원합니다.
트레이싱을 사용할 수 있는 경우, 더 나은 상관관계 분석을 위해 로그에 트레이스 정보가 포함됩니다.

| 프로퍼티 | 설명 | 기본값 |
| --- | --- | --- |
| `spring.ai.audio.transcription.observations.log-transcript` | 전사 모델이 반환한 텍스트 로깅 여부. `true` 또는 `false` | `false` |

::: warning
전사 텍스트 로깅을 활성화하면 민감한 정보나 개인정보가 노출될 위험이 있습니다. 주의하시기 바랍니다!
:::

## 디시전 모델(Decision Model) {#_decision_model}

`gen_ai.client.operation` 관찰 데이터는 디시전 모델 메서드 호출 시 `decision` 작업 이름으로 기록됩니다.
메서드 완료까지 소요된 시간을 측정하고 관련 트레이싱 정보를 전파합니다.
여러 질문이 포함된 요청도 하나의 작업으로 처리되어, 소요 시간과 토큰 사용량이 한 번만 기록됩니다.
디시전 요청에는 생성 파라미터가 포함되지 않으므로 아무것도 기록되지 않습니다.

**Low Cardinality Keys**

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

수행 중인 작업의 이름으로, 항상 `decision`.

</td>
</tr>
<tr>
<td>

`gen_ai.system`

</td>
<td>

클라이언트 계측에 의해 식별된 모델 제공자.

</td>
</tr>
<tr>
<td>

`gen_ai.request.model`

</td>
<td>

요청 대상 모델의 이름.

</td>
</tr>
<tr>
<td>

`gen_ai.response.model`

</td>
<td>

응답을 생성한 모델의 이름.

</td>
</tr>
</tbody>
</table>

**High Cardinality Keys**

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

제공자가 보고한 경우의 AI 응답 고유 식별자.

</td>
</tr>
<tr>
<td>

`gen_ai.usage.input_tokens`

</td>
<td>

모델 입력에 사용된 토큰 수.

</td>
</tr>
<tr>
<td>

`gen_ai.usage.output_tokens`

</td>
<td>

모델 출력에 사용된 토큰 수.

</td>
</tr>
<tr>
<td>

`gen_ai.usage.total_tokens`

</td>
<td>

모델 상호작용에 사용된 총 토큰 수.

</td>
</tr>
</tbody>
</table>

## 벡터 저장소(Vector Stores) {#_vector_stores}

Spring AI의 모든 벡터 저장소 구현체는 Micrometer를 통해 메트릭 및 분산 트레이싱 데이터를 제공하도록 계측되어 있습니다.

`db.vector.client.operation` 관찰 데이터는 벡터 저장소와 상호작용할 때 기록됩니다.
`query`, `add`, `upsert`, `delete` 작업에 소요된 시간을 측정하고 관련 트레이싱 정보를 전파합니다.

**Low Cardinality Keys**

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

실행 중인 작업 또는 명령의 이름. `add`, `upsert`, `delete`, `query` 중 하나.

</td>
</tr>
<tr>
<td>

`db.system`

</td>
<td>

클라이언트 계측에 의해 식별된 데이터베이스 관리 시스템(DBMS) 제품. `pg_vector`, `azure`, `cassandra`, `chroma`, `elasticsearch`, `milvus`, `neo4j`, `opensearch`, `qdrant`, `redis`, `typesense`, `weaviate`, `pinecone`, `oracle`, `mongodb`, `gemfire`, `simple` 중 하나.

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

**High Cardinality Keys**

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

데이터베이스 내의 컬렉션(테이블, 컨테이너) 이름.

</td>
</tr>
<tr>
<td>

`db.namespace`

</td>
<td>

서버 주소와 포트 내에서 완전히 정규화된 데이터베이스 이름.

</td>
</tr>
<tr>
<td>

`db.search.similarity_metric`

</td>
<td>

유사도 검색에 사용된 메트릭.

</td>
</tr>
<tr>
<td>

`db.vector.dimension_count`

</td>
<td>

벡터의 차원 수.

</td>
</tr>
<tr>
<td>

`db.vector.field_name`

</td>
<td>

벡터의 필드 이름(예: 필드명).

</td>
</tr>
<tr>
<td>

`db.vector.query.content`

</td>
<td>

실행 중인 검색 쿼리의 내용.

</td>
</tr>
<tr>
<td>

`db.vector.query.filter`

</td>
<td>

검색 쿼리에 사용된 메타데이터 필터.

</td>
</tr>
<tr>
<td>

`db.vector.query.response.documents`

</td>
<td>

유사도 검색 쿼리에서 반환된 문서 목록. 선택 사항.

</td>
</tr>
<tr>
<td>

`db.vector.query.similarity_threshold`

</td>
<td>

모든 검색 점수를 수용하는 유사도 임계값. 임계값 0.0은 모든 유사도를 허용하거나 유사도 임계값 필터링을 비활성화함을 의미합니다. 임계값 1.0은 완전 일치가 필요함을 의미합니다.

</td>
</tr>
<tr>
<td>

`db.vector.query.top_k`

</td>
<td>

쿼리에 의해 반환된 가장 유사한 상위 k개의 벡터.

</td>
</tr>
</tbody>
</table>

### 응답 데이터 {#_response_data}

벡터 검색 응답 데이터는 일반적으로 크기가 크고 민감한 정보를 포함할 수 있습니다.
이러한 이유로 기본적으로는 내보내지 않습니다.

Spring AI는 문제 해결 시 유용한 벡터 검색 응답 데이터 로깅을 지원합니다. 트레이싱을 사용할 수 있는 경우, 더 나은 상관관계 분석을 위해 로그에 트레이스 정보가 포함됩니다.

| 프로퍼티 | 설명 | 기본값 |
| --- | --- | --- |
| `spring.ai.vectorstore.observations.log-query-response` | 벡터 저장소 쿼리 응답 내용 로깅 여부. `true` 또는 `false` | `false` |

::: warning
벡터 검색 응답 데이터 로깅을 활성화하면 민감한 정보나 개인정보가 노출될 위험이 있습니다. 주의하시기 바랍니다!
:::

## 추가 메트릭 레퍼런스 {#_more_metrics_reference}

이 섹션에서는 Spring AI 컴포넌트가 방출하며 Prometheus에 표시되는 메트릭을 설명합니다.

### 메트릭 명명 규칙 {#_metric_naming_conventions}

Spring AI는 Micrometer를 사용합니다. 기본 메트릭 이름은 점을 사용하며(예: `gen_ai.client.operation`), Prometheus는 이를 밑줄과 표준 접미사를 붙여 내보냅니다.

- ***Timers*** → `<base>_seconds_count`, `<base>_seconds_sum`, `<base>_seconds_max`, 및 (지원되는 경우) `<base>_active_count`
- ***Counters*** → `<base>_total` (단조 증가)

::: info
다음은 기본 메트릭 이름이 Prometheus 시계열로 어떻게 확장되는지 보여줍니다.

| 기본 메트릭 이름 | 내보내진 시계열 |
| --- | --- |
| `gen_ai.client.operation` | `gen_ai_client_operation_seconds_count`<br> `gen_ai_client_operation_seconds_sum`<br> `gen_ai_client_operation_seconds_max`<br> `gen_ai_client_operation_active_count` |
| `db.vector.client.operation` | `db_vector_client_operation_seconds_count`<br> `db_vector_client_operation_seconds_sum`<br> `db_vector_client_operation_seconds_max`<br> `db_vector_client_operation_active_count` |
:::

#### 참고 자료 {#_references}

- OpenTelemetry — [Semantic Conventions for Generative AI (overview)](https://opentelemetry.io/docs/specs/semconv/gen-ai/)
- Micrometer — [Naming Meters](https://docs.micrometer.io/micrometer/reference/concepts/naming.html)

### Chat Client 메트릭 {#_chat_client_metrics}

| 메트릭 이름 | 타입 | 단위 | 설명 |
| --- | --- | --- | --- |
| `gen_ai_chat_client_operation_seconds_sum` | Timer | seconds | ChatClient 작업(call/stream)에 소요된 총 시간 |
| `gen_ai_chat_client_operation_seconds_count` | Counter | count | 완료된 ChatClient 작업 수 |
| `gen_ai_chat_client_operation_seconds_max` | Gauge | seconds | 관찰된 ChatClient 작업의 최대 소요 시간 |
| `gen_ai_chat_client_operation_active_count` | Gauge | count | 현재 처리 중(in-flight)인 ChatClient 작업 수 |

**Active vs Completed**: `***active_count`는 현재 처리 중인 호출을 나타내며, `_seconds***` 시리즈는 완료된 호출만을 반영합니다.

### Chat Model 메트릭 (모델 제공자 실행) {#_chat_model_metrics_model_provider_execution}

| 메트릭 이름 | 타입 | 단위 | 설명 |
| --- | --- | --- | --- |
| `gen_ai_client_operation_seconds_sum` | Timer | seconds | 챗 모델 작업 실행에 소요된 총 시간 |
| `gen_ai_client_operation_seconds_count` | Counter | count | 완료된 챗 모델 작업 수 |
| `gen_ai_client_operation_seconds_max` | Gauge | seconds | 관찰된 챗 모델 작업의 최대 소요 시간 |
| `gen_ai_client_operation_active_count` | Gauge | count | 현재 처리 중인 챗 모델 작업 수 |

#### 토큰 사용량 {#_token_usage}

| 메트릭 이름 | 타입 | 단위 | 설명 |
| --- | --- | --- | --- |
| `gen_ai_client_token_usage_total` | Counter | tokens | 토큰 유형별 라벨이 지정된 총 소비 토큰 수 |

#### 라벨 {#_labels}

| 라벨 | 의미 |
| --- | --- |
| `gen_ai_token_type=input` | 모델로 전송된 프롬프트 토큰 |
| `gen_ai_token_type=output` | 모델이 반환한 완성 토큰 |
| `gen_ai_token_type=total` | 입력 + 출력 |

### Vector Store 메트릭 {#_vector_store_metrics}

| 메트릭 이름 | 타입 | 단위 | 설명 |
| --- | --- | --- | --- |
| `db_vector_client_operation_seconds_sum` | Timer | seconds | 벡터 저장소 작업(add/upsert/delete/query)에 소요된 총 시간 |
| `db_vector_client_operation_seconds_count` | Counter | count | 완료된 벡터 저장소 작업 수 |
| `db_vector_client_operation_seconds_max` | Gauge | seconds | 관찰된 벡터 저장소 작업의 최대 소요 시간 |
| `db_vector_client_operation_active_count` | Gauge | count | 현재 처리 중인 벡터 저장소 작업 수 |

#### 라벨 {#_labels_2}

| 라벨 | 의미 |
| --- | --- |
| `db_operation_name` | 작업 유형 (`add`, `upsert`, `delete`, `query`) |
| `db_system` | 벡터 DB/제공자 (`redis`, `chroma`, `pgvector`, …) |
| `spring_ai_kind` | `vector_store` |

### Active와 Completed의 이해 {#_understanding_active_vs_completed}

- ***Active (`*_active_count`)*** — 진행 중인 작업에 대한 순간 게이지(동시성/부하).
- ***Completed (`*_seconds_sum|count|max`)*** — 완료된 작업에 대한 통계:
- `_seconds_sum / _seconds_count` → 평균 지연 시간(average latency)
- `_seconds_max` → 마지막 스크랩 이후의 최고치(high-water mark, 레지스트리 동작에 따라 달라질 수 있음)