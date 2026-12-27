# Spring AI란 무엇인가

Spring AI는 Spring으로 AI 기반 애플리케이션을 구축하기 위한 애플리케이션 프레임워크입니다.
AI 모델, 벡터 저장소, 도구에 대한 이식 가능한 추상화를 제공하므로 작성한 코드가 특정 제공자에 종속되지 않습니다.

::: info
Spring AI는 AI 통합의 근본적인 과제, 즉 엔터프라이즈 데이터 및 API를 AI 모델과 연결하는 문제를 해결합니다.
:::

![Spring AI가 애플리케이션을 AI 모델에 연결합니다](/spring-ai/spring-ai-overview.svg)

Spring AI는 애플리케이션과 모델 사이에 위치합니다.
한 방향으로는 프롬프트, 문서, 대화 메모리 등 모델에 필요한 컨텍스트를 제공합니다.
다른 방향으로는 모델의 작업 결과를 애플리케이션으로 가져와 Java 타입의 응답으로 변환하거나 자체 메서드 및 서비스 호출로 연결합니다.

## 구축할 수 있는 것 {#_what_you_can_build}

- [ChatClient](./chatclient/index.md) 및 [세션 메모리](./memory/session/index.md)를 사용하여 대화를 이어가는 **어시스턴트 및 채팅 애플리케이션**.
- [검색 증강 생성(RAG)](./rag/index.md) 및 [벡터 저장소](./integrations/vector-stores/index.md)를 활용한 **자체 문서 기반의 질의응답 시스템**.
- 모델이 Java 메서드를 [도구](./tools/index.md)로 호출하거나 [Model Context Protocol](./mcp/index.md)을 통해 외부 시스템에 접근하도록 하고, 중요한 작업에는 [사람의 승인](./tools/confirmation.md)을 거치도록 하는 **행동을 수행하는 [에이전트](./agents/index.md)**.
- [구조화된 출력](./structured-output/index.md)을 통해 모델 출력을 Java 타입으로 매핑하여 **단순한 텍스트가 아닌 데이터를 반환하는 애플리케이션**.
- [멀티모달 입력](./multimodality.md)과 [이미지 및 오디오 모델 API](./models/index.md)를 사용하는 **보고 듣고 말하는 애플리케이션**.

## 빌딩 블록 {#_building_blocks}

다음 맵은 Spring AI의 구성 요소를 보여줍니다.
녹색 부분은 Spring AI에 속하며, 보라색 부분은 Spring AI의 일부가 되기 전 [spring-projects-experimental](https://github.com/spring-projects-experimental)에서 인큐베이팅 중인 프로젝트이고, 파란색 부분은 [Spring AI Community](https://github.com/spring-ai-community)의 프로젝트입니다.
하늘색 모델 제공자는 제공자가 자체 리포지토리에서 유지 관리하는 [커뮤니티 유지 관리 통합](./integrations/community/index.md)입니다.
각 부분을 선택하면 해당 문서로 이동합니다.

![Spring AI의 빌딩 블록](/spring-ai/spring-ai-project-map.svg)

다음 표는 주요 빌딩 블록에 대해 설명합니다.

| 빌딩 블록 | 역할 |
| --- | --- |
| [ChatClient](./chatclient/index.md) | `WebClient` 및 `RestClient`와 유사한 스타일로, 챗 모델과 대화하기 위한 플루언트(fluent) API입니다. |
| [Model APIs](./models/index.md) | 챗, 임베딩, 이미지, 오디오, 모더레이션(moderation), 의사 결정 모델을 위한 이식 가능한 인터페이스입니다. 챗, 텍스트 음성 변환(TTS), 음성 전사(transcription) 모델은 출력을 스트리밍할 수도 있습니다. |
| [Prompts](./prompts/index.md) | 모델로 전송되는 텍스트를 위한 메시지 및 템플릿입니다. |
| [Advisors](./advisors/index.md) | 메모리, 검색, 도구 호출, 로깅 및 기타 반복되는 패턴을 추가하는 모델 호출 주변의 인터셉터입니다. |
| [Tool calling](./tools/index.md) | 모델이 정보를 가져오거나 작업을 수행하기 위해 `@Tool` 메서드의 실행을 요청할 수 있도록 합니다. 실행 전에 사람이 [도구 호출을 승인](./tools/confirmation.md)할 수 있으며, [도구 검색](./tools/tool-search.md)을 통해 도구가 많을 때도 프롬프트 크기를 작게 유지합니다. |
| [Model Context Protocol](./mcp/index.md) | MCP 서버를 사용하고 Spring 서비스를 AI 생태계에 노출하기 위한 클라이언트 및 서버 지원으로, 2026-07-28 개정판을 포함하여 두 세대의 프로토콜을 모두 지원합니다. |
| [Memory](./memory/index.md) | 여러 요청에 걸쳐 대화를 유지합니다. [세션 메모리](./memory/session/index.md)는 대화를 이벤트 로그로 저장하고, 크기가 커지면 압축하며, 모델이 이를 검색할 수 있도록 합니다. |
| [Retrieval augmented generation](./rag/index.md) | 데이터 수집을 위한 [ETL 파이프라인](./rag/etl/index.md)과 메타데이터 필터가 포함된 이식 가능한 [벡터 저장소 API](./rag/vector-store/index.md)를 통해 데이터를 모델로 가져옵니다. |
| [Structured output](./structured-output/index.md) | 모델 출력을 Java 타입으로 매핑합니다. |
| [Agents](./agents/index.md) | [`ChatClient`](./agents/chat-client.md) 또는 인큐베이팅 중인 [`Agent<I, O>`](./agents/foundations.md) API를 사용하여 모델이 다음에 수행할 작업을 결정하는 애플리케이션으로, 그리고 여러 모델 호출로 이루어진 [워크플로](./agents/patterns.md)로 이러한 블록들을 결합합니다. |
| [Evaluation and testing](./evaluation/index.md) | 생성된 콘텐츠를 평가하고 테스트에서 모델과 저장소를 로컬로 실행하기 위한 유틸리티입니다. |
| [Observability](./observability/index.md) | AI 작업을 위한 메트릭과 트레이스입니다. |
| [Resilience and safety](./resilience/index.md) | 실패한 모델 호출을 재시도하고, 가드레일 및 모더레이션 모델을 사용하여 원치 않는 입력을 차단합니다. |

모델 제공자, 벡터 저장소, MCP 클라이언트 및 서버, 세션 스토리지를 위한 Spring Boot 자동 구성(auto-configuration) 및 스타터(starter)가 제공됩니다.
자세한 내용은 [모듈 및 스타터](./reference/modules.md)를 참조하세요.

## 요구 사항 {#_requirements}

Spring AI는 Java 17 이상 및 Spring Boot 4를 필요로 합니다.
[프로젝트 설정](./get-started/project-setup.md)에서 지원되는 Spring Boot 버전 및 의존성 관리를 확인할 수 있습니다.

## 지원되는 제공자 {#_supported_providers}

Spring AI는 Anthropic, OpenAI, Google, Amazon Bedrock, Mistral AI, Ollama를 비롯한 주요 [모델 제공자](./integrations/models/index.md) 및 광범위한 [벡터 저장소](./integrations/vector-stores/index.md)와 연동됩니다.
각 연동은 동일한 이식 가능한 API를 따르며, 필요한 경우 제공자 전용 옵션도 제공합니다.

커뮤니티에서 유지 관리하는 프로젝트는 사전 제작된 에이전트 도구 및 MCP 보안 기능 등을 통해 Spring AI를 확장합니다.
이러한 프로젝트는 이 문서에서 "(Community)"로 표시되며 [커뮤니티 유지 관리 통합](./integrations/community/index.md)에 나열되어 있습니다.

## 다음 단계 {#_where_to_go_next}

- [빠른 시작](./get-started/quickstart.md)을 통해 몇 분 만에 첫 번째 애플리케이션을 구축해 보세요.
- 다음 튜토리얼을 통해 심화 학습을 진행할 수 있습니다: [문서 기반 대화](./tutorials/rag.md), [모델에 도구 제공하기](./tutorials/tools.md), [세션을 활용한 대화형 앱](./tutorials/sessions.md), [MCP 서버 구축 및 사용](./tutorials/mcp.md).
- [AI 개념](./concepts.md)에서는 API 이면의 핵심 아이디어를 설명합니다.
- [모델 제공자 선택하기](./get-started/choose-provider.md)는 처음에 시작할 모델을 선택하는 데 도움을 줍니다.
- [2.1로 업그레이드](./upgrading/spring-ai-2-1.md)에서는 2.0 이후 변경된 사항을 설명하며, [업그레이드 정보](./upgrading/index.md)에서는 이전 릴리스를 다룹니다.