---
title: "도구 인자 증강"
---

# 도구 인자 증강 {#_title}

Spring AI는 추가 인자를 사용하여 도구 입력 스키마를 동적으로 증강(augmentation)할 수 있는 유틸리티를 제공합니다.
이를 통해 기본 도구 구현을 수정하지 않고도 모델로부터 추론(reasoning), 신뢰도(confidence) 또는 메타데이터와 같은 추가 정보를 캡처할 수 있습니다.
모델은 증강된 스키마를 확인하고 추가 필드를 채우며, 개발자의 코드는 컨슈머(consumer)를 통해 이를 전달받고, 원래 도구는 변경되지 않은 본래의 예상 인자만을 전달받습니다.

일반적인 사용 사례:

- ***내부 사고 / 추론(Inner thinking / reasoning)*** — 도구를 실행하기 전에 모델의 단계별 추론 과정을 캡처합니다.
- ***메모리 강화(Memory enhancement)*** — 장기 메모리에 저장할 인사이트를 추출합니다.
- ***분석 및 추적(Analytics &amp; tracking)*** — 메타데이터, 사용자 의도 또는 사용 패턴을 수집합니다.
- ***멀티 에이전트 조율(Multi-agent coordination)*** — 에이전트 식별자 또는 조율 신호를 전달합니다.

![Tool Argument Augmentation](/spring-ai/tools/spring-ai-tool-arg-augmenter.png)

## 빠른 시작 {#augmentation-quick-start}

증강할 인자를 Java 레코드로 정의합니다:

```java
public record AgentThinking(
    @ToolParam(description = "Your reasoning for calling this tool", required = true)
    String innerThought,

    @ToolParam(description = "Confidence level (low, medium, high)", required = false)
    String confidence
) {}
```

도구를 `AugmentedToolCallbackProvider`로 래핑합니다:

```java
AugmentedToolCallbackProvider<AgentThinking> provider = AugmentedToolCallbackProvider
    .<AgentThinking>builder()
    .toolObject(new WeatherTools())     // 원래 도구를 래핑
    .argumentType(AgentThinking.class)  // 증강 스키마 타입
    .argumentConsumer(event -> {        // 증강된 인자를 수신 (필수)
        AgentThinking thinking = event.arguments();
        log.info("Tool: {} | Reasoning: {}", event.toolDefinition().name(), thinking.innerThought());
    })
    .removeExtraArgumentsAfterProcessing(true)
    .build();

ChatClient chatClient = ChatClient.builder(chatModel)
    .defaultTools(provider)
    .build();
```

LLM은 추가 필드가 포함된 증강 스키마를 확인합니다.
컨슈머는 `AgentThinking` 레코드를 전달받으며, 원래 도구는 예상된 인자만 수신합니다.

## 핵심 컴포넌트 {#augmentation-components}

- `AugmentedToolCallbackProvider<T>` — 도구 객체 또는 프로바이더를 래핑하여 지정된 레코드 타입으로 모든 도구를 증강합니다.
- `AugmentedToolCallback<T>` — 개별 `ToolCallback` 인스턴스를 래핑합니다.
- `AugmentedArgumentEvent<T>` — 컨슈머를 위한 `toolDefinition()`, `rawInput()` 및 `arguments()`를 포함합니다.
- `ToolInputSchemaAugmenter` — 스키마 조작을 위한 로우레벨(low-level) 유틸리티입니다.

`AugmentedToolCallbackProvider`의 `removeExtraArgumentsAfterProcessing` 옵션(기본값 `true`)은 증강된 인자를 원래 도구에 전달할지 여부를 제어하며, `AugmentedToolCallback` 생성자에서는 이 옵션이 필수입니다.
도구가 추가 필드를 무시할 수 있고 입력값에 해당 필드를 유지하려는 경우 `false`로 설정하십시오.