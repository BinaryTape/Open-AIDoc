---
title: "기여 가이드라인"
---

# 기여 가이드라인 {#_title}

## 코드 포맷팅 및 Javadoc {#_code_formatting_and_javadoc}

PR을 제출하기 전에 다음 명령어를 실행하여 올바른 포맷팅 및 Javadoc 처리가 이루어지도록 해주세요.

```
./mvnw spring-javaformat:apply javadoc:javadoc -Pjavadoc
```

`-Pjavadoc`은 개발 중 빌드 시간이 길어지는 것을 방지하기 위해 Javadoc 처리를 활성화하는 프로필입니다.

## 새로운 AI 모델 구현 기여하기 {#_contributing_a_new_ai_model_implementation}

이 섹션에서는 새로운 AI 모델 구현을 기여하기 위한 단계를 설명합니다.
AI 모델은 텍스트 입력을 텍스트 출력으로 변환하는 채팅 모델부터 텍스트 설명에서 이미지를 생성하는 텍스트-투-이미지(text-to-image) 모델에 이르기까지 입력과 출력이 매우 다양합니다.
복잡한 모델의 경우 텍스트, 이미지, 비디오를 결합하여 복합 미디어 출력을 생성하는 등 여러 유형의 입출력을 함께 처리하기도 합니다.

새로운 모델을 기여하려면 다음 단계를 따르세요.

1. **로우 레벨 클라이언트 API 클래스 생성**: 해당 AI 모델에 적합한 기존 Java 클라이언트가 없는 경우, 로우 레벨(low-level) 클라이언트 API 클래스를 개발해야 합니다. 이는 주로 `MistralAiApi` 클래스와 유사하게 Spring Framework의 `RestClient` 클래스를 활용하는 작업을 포함합니다.
2. **모델 구현체 생성**
   클라이언트가 [Generic Model API](https://docs.spring.io/spring-ai/reference/api/generic-model.html)를 준수하도록 구현합니다.
   모델의 입력과 출력이 이미 지원되는 유형이라면 기존 요청(request) 및 응답(response) 클래스를 사용하세요.
   지원되지 않는다면 Generic Model API를 위한 새 클래스를 생성하고 새 Java 패키지를 구성하세요.
   개인식별정보(PII)를 로깅할 때는 [`PII_MARKER`](https://github.com/spring-projects/spring-ai/tree/main/spring-ai-core/src/main/java/org/springframework/ai/util/LoggingMarkers.java) Slf4j 마커로 표시해야 합니다.
3. **자동 구성(Auto-Configuration) 및 Spring Boot Starter 구현**: 이 단계에서는 Spring Boot 애플리케이션에서 새 모델을 쉽게 인스턴스화할 수 있도록 필요한 자동 구성과 Spring Boot Starter를 생성합니다.
4. **테스트 작성**: 모든 새 클래스에는 포괄적인 테스트가 수반되어야 합니다. 기존 테스트 코드를 참고하면 테스트 구조화 및 구현에 유용한 레퍼런스가 될 수 있습니다.
5. **기여 내용 문서화**: 문서가 기존 형식을 따르도록 작성하세요. 권장되는 구조 및 포맷의 예시는 [Open AI Chat 문서](https://docs.spring.io/spring-ai/reference/api/chat/openai-chat.html)를 참조하세요.

이 가이드라인을 준수함으로써 공통 구현 및 문서화 패턴을 따르면서 프레임워크가 지원하는 모델의 범위를 대폭 확장할 수 있습니다.