# Spring AI API

## 소개 {#_introduction}

Spring AI API는 광범위한 기능을 제공합니다.
각 주요 기능은 전용 섹션에서 자세히 다룹니다.
전체적인 개요를 파악할 수 있도록 다음과 같은 주요 기능을 제공합니다.

### AI Model API {#_ai_model_api}

`Chat`, `Text to Image`, `Audio Transcription`, `Text to Speech`, `Embedding` 모델에 대해 여러 AI 제공업체 간에 이식 가능한 `Model API`를 제공합니다.
`synchronous` 및 `stream` API 옵션을 모두 지원합니다.
하위 레벨로 내려가 모델 고유의 기능에 접근하는 것도 지원합니다.

![Model hierarchy](/spring-ai/model-hierarchy.jpg)

OpenAI, Microsoft, Amazon, Google, Amazon Bedrock 등의 AI 모델을 지원합니다.

![spring ai chat completions clients](/spring-ai/spring-ai-chat-completions-clients.jpg)

### Vector Store API {#_vector_store_api}

여러 제공업체 간에 이식 가능한 `Vector Store API`를 제공하며, 마찬가지로 이식성을 갖춘 새로운 `SQL-like metadata filter API`가 포함되어 있습니다. 다양한 벡터 데이터베이스를 지원합니다.

### Tool Calling API {#_tool_calling_api}

Spring AI를 사용하면 AI 모델이 `@Tool` 어노테이션이 달린 메서드나 POJO `java.util.Function` 객체 형태로 여러분의 서비스를 손쉽게 호출할 수 있습니다.

![The main sequence of actions for tool calling](/spring-ai/tools/tool-calling-01.jpg)

Spring AI [Tool Calling](./tools.md) 문서를 확인해 보세요.

### ChatClient API {#_chatclient_api}

[ChatClient API](./chatclient.md)는 Spring 개발자에게 익숙하며 `WebClient`나 `RestClient`와 유사한, AI 모델과의 통신을 위한 플루언트 API(fluent API)를 제공합니다.

### Advisors API {#_advisors_api}

[Advisors API](./advisors.md)는 반복적으로 사용되는 생성형 AI 패턴을 캡슐화하고, 대규모 언어 모델(LLM)과 주고받는 데이터를 변환하며, 다양한 모델 및 사용 사례(예: 메모리, 도구 호출, RAG) 전반에 걸친 이식성을 제공합니다.

### MCP (Model Context Protocol) {#_mcp_model_context_protocol}

[MCP (Model Context Protocol)](./mcp/mcp-overview.md) - MCP 서버를 활용하거나 Spring 기반 서비스를 AI 생태계에 노출하는 AI 애플리케이션 구축을 위한 매끄러운 통합을 제공합니다.

### Auto Configuration {#_auto_configuration}

AI 모델 및 벡터 저장소를 위한 Spring Boot 자동 구성(Auto Configuration) 및 스타터(Starters)를 제공합니다.

### ETL Data Engineering {#_etl_data_engineering}

데이터 엔지니어링을 위한 ETL 프레임워크입니다. 데이터를 벡터 데이터베이스에 로드하는 기반을 제공하며, 데이터를 AI 모델로 가져와 응답에 반영할 수 있도록 돕는 RAG(검색 증강 생성, Retrieval Augmented Generation) 패턴 구현을 지원합니다.

![etl pipeline](/spring-ai/etl-pipeline.jpg)

## 피드백 및 기여 {#_feedback_and_contributions}

피드백을 보내시려면 프로젝트의 [GitHub discussions](https://github.com/spring-projects/spring-ai/discussions)를 방문해 주세요.