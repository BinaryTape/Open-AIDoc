# 메트릭 레퍼런스 (Metrics Reference)

이 페이지에서는 Spring AI의 관찰(Observation)을 통해 생성되는 메트릭을 Prometheus에 표시되는 이름과 함께 설명합니다.
관찰 및 해당 키에 대한 설명은 [관찰 가능성(Observability)](./index.md)을 참조하세요.

## 관찰이 메트릭으로 변환되는 방식 {#_how_observations_become_metrics}

Spring Boot는 모든 관찰에 대해 두 개의 타이머를 기록합니다.

- 완료된 작업을 위한 관찰 이름을 가진 타이머.
  관찰의 각 로우 카디널리티(low-cardinality) 키에 대한 태그를 가지며, 작업에 성공한 경우 `none`, 예외가 발생한 경우 예외 클래스 이름을 가진 `error` 태그를 포함합니다.
- 아직 실행 중인 작업을 위한 관찰 이름 뒤에 `.active`가 붙은 긴 작업 타이머(Long task timer).

Prometheus는 이름의 점(`.`)을 밑줄(`_`)로 바꾸고 단위와 접미사를 추가합니다.
`gen_ai.client.operation` 관찰의 경우 시리즈는 다음과 같습니다.

| 시리즈 | 의미 |
| --- | --- |
| `gen_ai_client_operation_seconds_count` | 완료된 작업 수 |
| `gen_ai_client_operation_seconds_sum` | 완료된 작업의 총 소요 시간 |
| `gen_ai_client_operation_seconds_max` | 최근 시간 윈도우 내에서 가장 오래 걸린 완료 작업 시간 |
| `gen_ai_client_operation_active_seconds_count` | 현재 실행 중인 작업 수 |
| `gen_ai_client_operation_active_seconds_sum` | 현재까지 실행 중인 작업들에 소요된 시간 |
| `gen_ai_client_operation_active_seconds_max` | 현재까지 가장 오래 실행 중인 작업에 소요된 시간 |

다른 관찰들도 동일한 패턴을 따릅니다.
다른 레지스트리는 고유한 방식으로 시리즈 이름을 지정합니다. 예를 들어 OTLP를 사용하는 경우 타이머는 관찰의 이름을 그대로 유지합니다.

## 타이머 {#_timers}

| 시리즈 접두사 | 기록 대상 | 태그 (`error` 제외) |
| --- | --- | --- |
| `spring_ai_chat_client` | `ChatClient` 호출, `call()` 및 `stream()` | `gen_ai_operation_name` (`framework`), `gen_ai_system` (`spring_ai`), `spring_ai_kind` (`chat_client`), `spring_ai_chat_client_stream` |
| `spring_ai_advisor` | `ChatClient` 호출의 각 어드바이저(호출하는 하위 어드바이저 포함) | `gen_ai_operation_name` (`framework`), `gen_ai_system` (`spring_ai`), `spring_ai_kind` (`advisor`), `spring_ai_advisor_name` |
| `gen_ai_client_operation` | Chat, Embedding, Image, Text-to-speech, Transcription, Decision 모델 호출 | `gen_ai_operation_name` (`chat`, `embedding`, `image`, `text_to_speech`, `transcription` 또는 `decision`), `gen_ai_system` (프로바이더, 예: `openai`), `gen_ai_request_model`, 그리고 chat/embedding/decision 모델을 위한 `gen_ai_response_model` |
| `spring_ai_tool` | 툴(Tool) 호출 | `gen_ai_operation_name` (`execute_tool`), `gen_ai_system` (`spring_ai`), `spring_ai_kind` (`tool_call`), `spring_ai_tool_definition_name`, `spring_ai_tool_type` |
| `db_vector_client_operation` | 벡터 스토어(Vector store) 작업 | `db_operation_name` (`add`, `upsert`, `delete` 또는 `query`), `db_system` (스토어 이름, 예: `pg_vector`), `spring_ai_kind` (`vector_store`) |

타이머는 [트레이스](./index.md#_the_trace_of_a_chatclient_call)의 스팬처럼 중첩됩니다.
하나의 호출에 대한 `spring_ai_chat_client` 타이머에는 해당 어드바이저들의 실행 시간이 포함되며, 각 `spring_ai_advisor` 타이머에는 호출하는 하위 어드바이저의 시간뿐 아니라 그 내부의 모델 호출 및 툴 호출 시간도 포함됩니다.
모델에서 소요된 시간만 측정하려면 `gen_ai_client_operation`을 사용하세요.

## 토큰 사용량 {#_token_usage}

모델 호출은 프로바이더가 보고한 토큰 수만큼 `gen_ai.client.token.usage` 카운터를 증가시키며, Prometheus에는 `gen_ai_client_token_usage_total`로 내보내집니다.

| 태그 | 의미 |
| --- | --- |
| `gen_ai_token_type` | 프롬프트 토큰은 `input`, 완성(completion) 토큰은 `output`, 둘 다 포함하는 경우 `total` |
| `gen_ai_operation_name`, `gen_ai_system`, `gen_ai_request_model`, `gen_ai_response_model` | `gen_ai_client_operation` 타이머와 동일한 모델 호출의 로우 카디널리티 키 |

호출 시 토큰 사용량을 보고하지 않는 프로바이더의 경우 카운터에 아무것도 추가되지 않습니다.
`input`과 `output`을 합산하거나 `total`만 사용해야 하며, 세 가지 모두를 합산해서는 안 됩니다.

## 예제 쿼리 {#_example_queries}

모델 및 토큰 유형별 분당 토큰 수:

```promql
sum by (gen_ai_request_model, gen_ai_token_type) (
  rate(gen_ai_client_token_usage_total{gen_ai_token_type!="total"}[5m])
) * 60
```

프로바이더별 Chat 모델 호출 평균 소요 시간:

```promql
sum by (gen_ai_system) (rate(gen_ai_client_operation_seconds_sum{gen_ai_operation_name="chat"}[5m]))
/
sum by (gen_ai_system) (rate(gen_ai_client_operation_seconds_count{gen_ai_operation_name="chat"}[5m]))
```

툴별 실패한 툴 호출 비율:

```promql
sum by (spring_ai_tool_definition_name) (rate(spring_ai_tool_seconds_count{error!="none"}[5m]))
/
sum by (spring_ai_tool_definition_name) (rate(spring_ai_tool_seconds_count[5m]))
```

현재 진행 중인 모델 호출 수:

```promql
sum by (gen_ai_system) (gen_ai_client_operation_active_seconds_count)
```

백분위수(Percentile)를 계산하려면 히스토그램 버킷이 필요하지만, Spring Boot는 기본적으로 이를 발행하지 않습니다.
속성 설정을 통해 타이머에 대한 히스토그램 버킷을 활성화할 수 있습니다.

```properties
management.metrics.distribution.percentiles-histogram.gen_ai.client.operation=true
```

설정 후 모델 호출 소요 시간의 95번째 백분위수(p95)는 다음과 같이 쿼리할 수 있습니다.

```promql
histogram_quantile(0.95,
  sum by (le, gen_ai_system) (rate(gen_ai_client_operation_seconds_bucket[5m])))
```

## 참고 자료 {#_references}

- [Spring Boot Metrics](https://docs.spring.io/spring-boot/reference/actuator/metrics.html)
- [Micrometer: Naming Meters](https://docs.micrometer.io/micrometer/reference/concepts/naming.html)
- [OpenTelemetry Semantic Conventions for Generative AI](https://opentelemetry.io/docs/specs/semconv/gen-ai/)