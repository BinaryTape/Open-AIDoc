---
title: "빠른 시작"
---

# 빠른 시작 {#_title}

이 가이드에서는 채팅 모델에 질문을 보내고 답변을 반환하는 간단한 웹 애플리케이션을 빌드합니다.
OpenAI를 사용하며, 마지막에는 동일한 코드를 로컬 모델에서 실행하는 방법도 보여줍니다.

## 프로젝트 생성 {#_generate_the_project}

[start.spring.io](https://start.spring.io/)로 이동하여 **Spring Web** 및 **OpenAI** 의존성을 포함하는 프로젝트를 생성합니다.

대신 기존 프로젝트에 Spring AI를 추가하는 경우, [의존성 관리(Dependency Management)](./project-setup.md#dependency-management)에 설명된 대로 Spring AI BOM을 가져온 후 OpenAI 스타터를 추가합니다:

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

## API 키 추가 {#_add_your_api_key}

OpenAI 계정에서 API 키를 생성하고 이를 환경 변수로 등록합니다:

```shell
export OPENAI_API_KEY=<your key>
```

그런 다음 `src/main/resources/application.properties`에서 이를 참조합니다:

```properties
spring.ai.openai.api-key=${OPENAI_API_KEY}
```

## ChatClient 호출 작성 {#_write_a_chatclient_call}

스타터는 주입할 수 있는 `ChatClient.Builder`를 자동 구성합니다.
`ChatClient`를 빌드하고 사용하는 컨트롤러를 추가합니다:

```java
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
class ChatController {

    private final ChatClient chatClient;

    ChatController(ChatClient.Builder chatClientBuilder) {
        this.chatClient = chatClientBuilder.build();
    }

    @GetMapping("/ai")
    String ask(@RequestParam(defaultValue = "Tell me a joke") String message) {
        return this.chatClient.prompt()
            .user(message)
            .call()
            .content();
    }
}
```

`user` 메서드는 사용자 메시지를 설정하고, `call`은 모델로 요청을 전송하며, `content`는 응답을 `String`으로 반환합니다.

## 실행 및 테스트 {#_run_and_test}

애플리케이션을 실행합니다:

```shell
./mvnw spring-boot:run
```

그런 다음 엔드포인트를 호출합니다:

```shell
curl 'http://localhost:8080/ai?message=Why+is+the+sky+blue'
```

## 로컬 모델에서 실행 {#_run_against_a_local_model}

컨트롤러는 OpenAI에 의존하지 않습니다.
로컬 머신에서 [Ollama](https://ollama.com)가 제공하는 모델을 사용하려면 스타터를 `spring-ai-starter-model-ollama`로 변경하고 API 키 프로퍼티를 모델 이름으로 교체합니다:

```properties
spring.ai.ollama.chat.model=<a model you have pulled>
```

Java 코드는 그대로 유지됩니다.
자세한 내용은 [Ollama Chat](../integrations/models/ollama/chat.md)을 참조하세요.

## 다음 단계 {#_next_steps}

- [ChatClient](../chatclient/index.md): 시스템 프롬프트, 스트리밍 및 응답을 Java 타입으로 매핑하는 방법을 다룹니다.
- [도구 호출(Tool Calling)](../tools/index.md): 모델이 사용자의 Java 메서드를 호출할 수 있도록 합니다.
- [검색 증강 생성(Retrieval Augmented Generation)](../rag/index.md): 자체 문서를 기반으로 질문에 답변합니다.
- [메모리(Memory)](../memory/index.md): 여러 요청에 걸쳐 대화를 유지합니다.
- [모델 제공자 선택(Choosing a Model Provider)](./choose-provider.md): OpenAI의 대안 목록을 확인합니다.