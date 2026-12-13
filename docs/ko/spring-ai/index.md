---
title: "소개"
---

# 소개 {#_title}

![Integration Problem](/spring-ai/spring_ai_logo_with_text.svg)

`Spring AI` 프로젝트는 불필요한 복잡성 없이 인공지능(AI) 기능을 통합한 애플리케이션 개발을 간소화하는 것을 목표로 합니다.

이 프로젝트는 LangChain 및 LlamaIndex와 같은 주목할 만한 Python 프로젝트에서 영감을 얻었지만, Spring AI가 해당 프로젝트들을 단순히 그대로 포팅한 것은 아닙니다.
이 프로젝트는 차세대 생성형 AI 애플리케이션이 Python 개발자만을 위한 것이 아니라 다양한 프로그래밍 언어 전반에 걸쳐 보편화될 것이라는 신념을 바탕으로 시작되었습니다.

::: info
Spring AI는 AI 통합의 핵심 과제인 `엔터프라이즈 데이터 및 API를 AI 모델과 연결하기`를 해결합니다.
:::

![Interactive](/spring-ai/spring-ai-integration-diagram-3.svg)

Spring AI는 AI 애플리케이션 개발의 기반이 되는 추상화 계층을 제공합니다.
이러한 추상화에는 여러 구현체가 있어, 최소한의 코드 변경만으로 컴포넌트를 손쉽게 교체할 수 있습니다.

Spring AI는 다음과 같은 기능을 제공합니다:

- 채팅(Chat), 텍스트-이미지 변환(Text-to-Image), 임베딩(Embedding) 모델 전반에서 다양한 AI 제공자를 아우르는 이식 가능한(Portable) API 지원. 동기식 및 스트리밍 API 옵션을 모두 지원하며, 특정 모델 전용 기능에도 접근할 수 있습니다.
- Anthropic, OpenAI, Microsoft, Amazon, Google, Ollama 등 모든 주요 [AI 모델 제공자](./api/index.md) 지원. 지원되는 모델 유형은 다음과 같습니다:

  - [채팅 완성(Chat Completion)](./api/chatmodel.md)
  - [임베딩(Embedding)](./api/embeddings.md)
  - [텍스트-이미지 변환(Text to Image)](./api/imageclient.md)
  - [오디오 전사(Audio Transcription)](./api/audio/transcriptions.md)
  - [텍스트-음성 변환(Text to Speech)](./api/audio/speech.md)
  - [콘텐츠 검토(Moderation)](./api/moderation.md)

- [구조화된 출력(Structured Outputs)](./api/structured-output.md) - AI 모델 출력을 POJO로 매핑.
- Apache Cassandra, Azure Vector Search, Chroma, Elasticsearch, GemFire, MariaDB, Milvus, MongoDB Atlas, Neo4j, OpenSearch, Oracle, PostgreSQL/PGVector, Pinecone, Qdrant, Redis, Typesense, Weaviate 등 모든 주요 [벡터 데이터베이스 제공자](./api/vectordbs.md) 지원.
- 새로운 SQL 스타일의 메타데이터 필터 API를 포함하여 벡터 스토어 제공업체 전반에서 사용 가능한 이식성 높은 API.
- [도구/함수 호출(Tools/Function Calling)](./api/tools.md) - 모델이 클라이언트 측 도구 및 함수의 실행을 요청할 수 있도록 하여, 필요에 따라 실시간 정보에 접근하고 작업을 수행할 수 있도록 지원.
- [관측 가능성(Observability)](./observability/index.md) - AI 관련 작업에 대한 인사이트 제공.
- 데이터 엔지니어링을 위한 문서 수집 [ETL 프레임워크](./api/etl-pipeline.md).
- [AI 모델 평가(AI Model Evaluation)](./api/testing.md) - 생성된 콘텐츠를 평가하고 환각(Hallucination) 현상으로 인한 응답을 방지할 수 있도록 돕는 유틸리티.
- [MCP (Model Context Protocol)](./api/mcp/mcp-overview.md) - MCP 서버를 활용하거나 Spring 기반 서비스를 AI 생태계에 노출하는 AI 애플리케이션 구축을 위한 원활한 통합 지원.
- AI 모델 및 벡터 스토어를 위한 Spring Boot 자동 구성(Auto Configuration) 및 스타터(Starter).
- [ChatClient API](./api/chatclient.md) - WebClient 및 RestClient API와 관용적으로 유사한, AI 채팅 모델과의 통신을 위한 Fluent API.
- [Advisors API](./api/advisors.md) - 반복되는 생성형 AI 패턴을 캡슐화하고, 거대 언어 모델(LLM)과 주고받는 데이터를 변환하며, 다양한 모델과 사용 사례 전반에 걸친 이식성을 제공.
- [채팅 대화 메모리(Chat Conversation Memory)](./api/chatclient.md#_chat_memory) 및 [검색 증강 생성(RAG, Retrieval Augmented Generation)](./api/chatclient.md#_retrieval_augmented_generation) 지원.

이러한 기능 세트를 통해 "문서 기반 Q&amp;A" 또는 "문서 기반 채팅"과 같은 일반적인 사용 사례를 구현할 수 있습니다.

[개념(Concepts) 섹션](./concepts.md)에서는 AI 개념과 이들이 Spring AI에서 어떻게 표현되는지에 대한 전반적인 개요를 제공합니다.

[시작하기(Getting Started)](./getting-started.md) 섹션에서는 첫 번째 AI 애플리케이션을 생성하는 방법을 안내합니다.
이후 섹션에서는 코드 중심의 접근 방식으로 각 컴포넌트와 일반적인 사용 사례를 자세히 살펴봅니다.