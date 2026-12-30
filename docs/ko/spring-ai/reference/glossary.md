---
title: "용어집"
---

# 용어집 {#_title}

- **Advisor**

  모델 호출을 감싸 요청과 응답을 변경할 수 있는 인터셉터(interceptor)입니다.
  Advisor는 메모리, 검색, 도구 호출과 같은 반복적인 패턴을 구현합니다.
  [Advisors](../advisors/index.md)를 참고하세요.

- **Agent**

  보통 작업이 완료될 때까지 루프 내에서 도구를 호출하여, 모델이 다음에 수행할 작업을 스스로 결정하는 애플리케이션입니다.
  [Agents](../agents/index.md)를 참고하세요.

- **Agent harness**

  'Agent = Model + Harness'에서 모델을 제외한 에이전트의 모든 요소입니다. 루프, 도구, 컨텍스트 및 메모리 관리, 각 호출 전후의 검사 등이 포함됩니다.
  `ChatClient` 기반으로 구축된 에이전트의 경우 클라이언트의 어드바이저 체인(advisor chain)이 핵심 뼈대이며, [`ModelGraphAgent`](../agents/graph.md#model-graph-agent)의 경우에는 그래프가 그 역할을 합니다.
  [The Agent Harness](../agents/index.md#agent-harness)를 참고하세요.

- **ChatClient**

  채팅 모델에 프롬프트를 전송하고 응답을 읽기 위한 Fluent API입니다.
  [ChatClient](../chatclient/index.md)를 참고하세요.

- **Chat model**

  메시지 목록을 받아 응답을 생성하는 모델입니다.
  [Chat Models](../models/chat.md)를 참고하세요.

- **Compaction**

  이전 메시지를 요약하는 등의 방식을 통해 긴 대화를 축약하여 컨텍스트 윈도우(context window) 크기에 맞추는 작업입니다.
  [Compaction](../memory/session/compaction.md)을 참고하세요.

- **Context window**

  입력과 생성된 출력을 모두 포함하여, 모델이 한 번의 요청에서 처리할 수 있는 최대 토큰 수입니다.

- **Document**

  메타데이터가 포함된 콘텐츠 조각으로, 벡터 스토어에 저장되고 검색되는 기본 단위입니다.
  [ETL Pipeline](../rag/etl/index.md)을 참고하세요.

- **Embedding**

  유사한 콘텐츠가 유사한 벡터를 갖도록 콘텐츠의 의미를 표현한 숫자 벡터입니다.
  [Embedding Models](../models/embeddings.md)를 참고하세요.

- **ETL pipeline**

  문서를 읽고 변환하여 벡터 스토어에 저장하는 프로세스입니다.
  [ETL Pipeline](../rag/etl/index.md)을 참고하세요.

- **Evaluator**

  관련성이나 사실적 정확성 등을 기준으로 모델 응답을 평가하고 점수를 매기는 컴포넌트입니다.
  [Evaluators](../evaluation/evaluators.md)를 참고하세요.

- **Guardrail**

  콘텐츠가 모델이나 사용자에게 도달하기 전에 수행하는 검사입니다.
  [Guardrails](../resilience/guardrails.md)를 참고하세요.

- **Metadata filter**

  메타데이터가 일치하는 문서로 유사도 검색 대상을 제한하는 이식 가능한 표현식입니다.
  [Metadata Filters](../rag/vector-store/filters.md)를 참고하세요.

- **Model Context Protocol (MCP)**

  AI 애플리케이션이 외부 도구, 리소스, 프롬프트에 표준화된 방식으로 연결할 수 있도록 지원하는 개방형 프로토콜입니다.
  [Model Context Protocol](../mcp/index.md)을 참고하세요.

- **Multimodality**

  텍스트, 이미지, 오디오, 비디오 등 둘 이상의 입력 유형을 처리할 수 있는 모델의 능력입니다.
  [Multimodality](../multimodality.md)를 참고하세요.

- **Prompt**

  시스템, 사용자, 어시스턴트와 같은 역할을 가진 하나 이상의 메시지로 구성되어 모델에 전달되는 입력입니다.
  [Prompts and Templates](../prompts/index.md)를 참고하세요.

- **Prompt template**

  런타임에 채워지는 플레이스홀더(placeholder)를 포함하는 프롬프트입니다.
  [Prompts and Templates](../prompts/index.md)를 참고하세요.

- **Retrieval augmented generation (RAG)**

  자체 데이터에서 관련 콘텐츠를 검색하여 프롬프트에 추가함으로써, 모델이 이를 바탕으로 답변할 수 있도록 하는 기법입니다.
  [Retrieval Augmented Generation](../rag/index.md)을 참고하세요.

- **Session**

  이벤트의 추가 전용(append-only) 로그로 보관되는 단일 대화의 저장된 기록입니다.
  [Session API](../memory/session/index.md)를 참고하세요.

- **Structured output**

  자유 텍스트(free text)로 반환되는 대신 Java 타입으로 매핑되는 모델 출력입니다.
  [Structured Output](../structured-output/index.md)을 참고하세요.

- **Token**

  모델이 텍스트를 읽고 쓰는 기본 단위입니다.
  제공업체는 토큰 단위로 한도와 비용을 측정합니다.
  [AI Concepts](../concepts.md)를 참고하세요.

- **Tool calling**

  모델이 애플리케이션에 함수 실행을 요청하고 그 결과를 반환받는 메커니즘입니다.
  [Tool Calling](../tools/index.md)을 참고하세요.

- **Vector store**

  임베딩을 저장하고 쿼리와 가장 유사한 항목을 찾는 데이터베이스입니다.
  [Vector Store API](../rag/vector-store/index.md)를 참고하세요.