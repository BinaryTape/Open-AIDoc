---
title: "기여 가이드라인"
---

# 기여 가이드라인 {#_title}

## 코드 포맷팅 및 Javadoc {#_code_formatting_and_javadoc}

PR을 제출하기 전에 소스를 포맷팅하고 Javadoc을 확인하세요:

```
./mvnw process-sources
./mvnw javadoc:javadoc
```

로컬 빌드 시에도 소스가 자동으로 포맷팅됩니다.
코드 스타일 및 기타 빌드 명령어는 [CONTRIBUTING.md](https://github.com/spring-projects/spring-ai/blob/main/CONTRIBUTING.md)를 참고하세요.

## 새로운 AI 모델 구현 기여하기 {#_contributing_a_new_ai_model_implementation}

이 섹션에서는 새로운 AI 모델 구현을 기여하기 위한 단계를 설명합니다.
AI 모델은 텍스트 입력을 텍스트 출력으로 변환하는 챗 모델부터 텍스트 설명에서 이미지를 생성하는 텍스트-투-이미지(text-to-image) 모델에 이르기까지 매우 다양하며, 입력과 출력 또한 각양각색입니다.
복잡한 모델의 경우 텍스트, 이미지, 비디오를 조합하여 혼합 미디어 출력을 생성하는 등 여러 유형의 입출력을 함께 처리할 수도 있습니다.

새로운 모델을 기여하려면 다음 단계를 따르세요:

1. **로우레벨 클라이언트 API 클래스 생성**: 해당 AI 모델에 적합한 기존 Java 클라이언트가 없는 경우, 로우레벨(low-level) 클라이언트 API 클래스를 개발해야 합니다. 이는 대개 `MistralAiApi` 클래스와 유사하게 Spring Framework의 `RestClient` 클래스를 활용하여 구현합니다.
2. **모델 구현체 생성**
   클라이언트가 [Generic Model API](../models/generic-model.md)를 준수하도록 구현하세요.
   모델의 입출력이 지원된다면 기존의 요청 및 응답 클래스를 사용하세요.
   지원되지 않는다면 Generic Model API를 위한 새 클래스를 작성하고 새 Java 패키지를 구성하세요.
   기본적으로 개인정보가 포함될 수 있는 프롬프트, 완료(completion) 결과 또는 기타 콘텐츠는 로깅하지 마세요.
3. **자동 설정(Auto-Configuration) 및 Spring Boot Starter 구현**: 이 단계에서는 Spring Boot 애플리케이션에서 새 모델을 쉽게 인스턴스화할 수 있도록 필요한 자동 설정과 Spring Boot Starter를 생성합니다.
4. **테스트 작성**: 모든 새 클래스에는 포괄적인 테스트가 함께 제공되어야 합니다. 기존 테스트를 참고하면 테스트의 구조를 잡고 구현하는 데 유용한 기준이 될 수 있습니다.
5. **기여 내용 문서화**: 작성하는 문서가 기존 형식을 따르도록 하세요. 권장 구조와 서식의 예시는 [Open AI Chat 문서](../integrations/models/openai/chat.md)를 참고하세요.

이 가이드라인을 준수함으로써 공통 구현 및 문서화 패턴을 유지하는 동시에 프레임워크가 지원하는 모델의 범위를 대폭 확장할 수 있습니다.