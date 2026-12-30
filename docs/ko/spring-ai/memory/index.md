---
title: "메모리"
---

# 메모리 {#_title}

대규모 언어 모델(LLM)은 상태를 유지하지 않는(stateless) 특성이 있어 이전 요청을 기억하지 못합니다.
대화를 이어가려면 애플리케이션이 이전 대화 내용을 저장하고, 새로운 요청을 보낼 때마다 관련된 대화 내용을 함께 전송해야 합니다.

Spring AI는 이를 위한 두 가지 API를 제공합니다.

| API | 상태 |
| --- | --- |
| [Session API](./session/index.md) | 권장 API입니다. 세션은 대화를 추가 전용(append-only) 이벤트 로그로 유지하며, 세션 메모리는 이 로그의 뷰(view)로부터 프롬프트를 구성합니다. |
| [Chat Memory](./chat-memory.md) | 2.1.0부터 지원 중단(deprecated)되었으며 3.0.0에서 제거될 예정입니다. [`VectorStoreChatMemoryAdvisor`](./chat-memory.md#_vectorstorechatmemoryadvisor)는 지원 중단되지 않았습니다. |

새로운 애플리케이션에는 세션 메모리를 사용하세요.
이미 `ChatMemory` API를 사용하고 있다면, [세션 메모리로 마이그레이션](../upgrading/session-memory.md)을 통해 두 API 간의 대응 관계를 확인할 수 있습니다.

대화가 영속화(persist)되는 위치는 [세션 및 메모리 저장소](../integrations/stores/index.md)에 설명되어 있습니다.

## 장기 메모리(Long-Term Memory) {#_long_term_memory}

두 API 모두 대화를 유지하는 역할을 합니다.
사용자의 취향과 같이 여러 대화에 걸쳐 사실을 기억하려면, 애플리케이션이 데이터베이스, 벡터 저장소(vector store), 파일 등에 직접 저장해야 합니다.

::: tip 커뮤니티: Spring AI Agent Utils
커뮤니티에서 유지 관리하는 [Spring AI Agent Utils](../agents/agent-utils.md#_long_term_memory) 라이브러리는 도구(tool) 형태로 장기 메모리를 제공합니다. 모델이 무엇을 기억할지 결정하여 파일에 저장하고, 백그라운드에서 이를 정리 및 통합(consolidate)합니다.
:::