---
title: "내장 Advisor"
---

# 내장 Advisor {#_title}

Spring AI는 다음과 같은 Advisor를 기본으로 제공합니다.
각 Advisor는 해당 기능을 구현하는 문서 페이지에 자세히 설명되어 있습니다.

| Advisor | 모듈 | 기본 순서 | 수행하는 작업 |
| --- | --- | --- | --- |
| `SimpleLoggerAdvisor` | `spring-ai-client-chat` | `0` | `ChatClient` 호출의 요청과 응답을 로깅합니다. [ChatClient의 Advisor 및 메모리](../chatclient/advisors.md)를 참고하세요. |
| `SafeGuardAdvisor` | `spring-ai-client-chat` | `0` | 사용자 입력에 민감한 단어 목록 중 하나가 포함되어 있으면 모델 호출을 차단합니다. [가드레일(Guardrails)](../resilience/guardrails.md)을 참고하세요. |
| `StructuredOutputValidationAdvisor` | `spring-ai-client-chat` | `LOWEST_PRECEDENCE - 2000` | 모델 출력을 기대되는 스키마와 비교하여 검증하고, 일치하지 않으면 재시도합니다. [스키마 검증 및 자체 수정](../structured-output/validation.md)을 참고하세요. |
| `ToolCallingAdvisor` | `spring-ai-client-chat` | `HIGHEST_PRECEDENCE + 300` | 도구 호출 루프를 실행합니다. [ToolCallingAdvisor](../tools/tool-calling-advisor.md)를 참고하세요. |
| `ToolSearchToolCallingAdvisor` | `spring-ai-tool-search-advisor` | `HIGHEST_PRECEDENCE + 300` | 모든 요청마다 전체 도구를 전달받는 대신, 모델이 필요에 따라 도구를 탐색할 수 있도록 해주는 도구 호출 Advisor입니다. [도구 검색](../tools/tool-search.md)을 참고하세요. |
| `SessionMemoryAdvisor`, `SessionTurnAdvisor` | `spring-ai-session-advisor` | `HIGHEST_PRECEDENCE + 1000` 및 `+ 200` | `ChatClient` 호출을 [세션 메모리](../memory/session/index.md)에 연결합니다. [ChatClient 연동](../memory/session/chat-client.md)을 참고하세요. |
| `MessageChatMemoryAdvisor` | `spring-ai-client-chat` | `HIGHEST_PRECEDENCE + 200` | `ChatMemory`의 대화 기록을 프롬프트에 추가합니다. 지원 중단(deprecated)된 [Chat Memory](../memory/chat-memory.md) API의 일부입니다. |
| `VectorStoreChatMemoryAdvisor` | `spring-ai-vector-store-advisor` | `HIGHEST_PRECEDENCE + 200` | 벡터 스토어에 대화 메모리를 저장하고 조회합니다. [Chat Memory](../memory/chat-memory.md)를 참고하세요. |
| `QuestionAnswerAdvisor` | `spring-ai-vector-store-advisor` | `0` | 벡터 스토어에서 문서를 검색하여 프롬프트에 추가합니다. [검색 증강 생성(Retrieval Augmented Generation)](../rag/index.md)을 참고하세요. |
| `RetrievalAugmentationAdvisor` | `spring-ai-rag` | `0` | 조합 가능한 모듈을 통해 검색 증강 생성을 구현합니다. [모듈형 RAG(Modular RAG)](../rag/modules.md)를 참고하세요. |
| `SemanticCacheAdvisor` | `spring-ai-redis-semantic-cache` | `HIGHEST_PRECEDENCE + 200` | 이전에 의미상 유사한 질문에 답변한 적이 있는 경우 캐시된 응답을 반환합니다. [시맨틱 캐싱(Semantic Caching)](../rag/semantic-cache.md)을 참고하세요. |

체인은 항상 챗 모델로 요청을 전송하는 `LOWEST_PRECEDENCE` 순서의 `ChatModelCallAdvisor` 또는 `ChatModelStreamAdvisor`로 끝납니다.
`ChatClient`가 이 Advisor들과 `ToolCallingAdvisor`를 자동으로 추가해 줍니다. 자세한 내용은 [Advisor 체인](./index.md#_the_advisor_chain)을 참고하세요.
모든 내장 Advisor는 빌더나 생성자를 통해 순서를 변경할 수 있습니다.

직접 Advisor를 작성하는 방법은 [Advisor 작성하기](./custom.md)를 참고하세요.