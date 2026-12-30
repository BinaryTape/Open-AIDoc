# 커뮤니티 유지 관리 통합

이 페이지의 통합은 Spring AI 저장소 외부에서 유지 관리됩니다.
설정 및 구성에 대한 가장 정확한 기준(source of truth)은 각 프로젝트 자체의 문서입니다.

| 통합 | 제공 기능 | 문서 |
| --- | --- | --- |
| Quixotic AI Jinfer | JVM 내부에서 실행되는 채팅, 임베딩, 텍스트 음성 변환(TTS), 음성 텍스트 변환(STT) 및 의사 결정(decision) 모델 | [Quixotic AI Jinfer](../models/jinfer/index.md) |
| jitLLM | TornadoVM을 통해 JVM 내부의 CPU 또는 GPU(CUDA, OpenCL, Metal)에서 GGUF 모델을 실행하는 채팅 모델 | [jitLLM](../models/jitllm/index.md) |
| Oracle Cloud Infrastructure Generative AI | 채팅 및 임베딩 모델 | [Spring Cloud Oracle](https://github.com/oracle/spring-cloud-oracle/tree/main/spring-ai-oracle) |
| Azure Cosmos DB | 벡터 저장소 | [Azure Cosmos DB for Spring AI](https://azurecosmosdb.github.io/spring-ai/docs/index.html) |
| Spring AI Agent Utils | 에이전트 도구, 에이전트 스킬, 장기 메모리, 하위 에이전트 및 샌드박스 실행 | [Spring AI Agent Utils](../../agents/agent-utils.md) |
| MCP Security | MCP 서버 및 클라이언트를 위한 OAuth 2.0 및 API 키 보안 | [MCP Security](../../mcp/security.md) |
| <a id="a2a"></a>Spring AI A2A | `ChatClient` 기반으로 구축된 Spring AI 에이전트를 [Agent2Agent (A2A) 프로토콜](https://a2a-protocol.org/) 서버로 노출 | [spring-ai-a2a](https://github.com/spring-ai-community/spring-ai-a2a) |
| <a id="acp"></a>ACP Spring Boot Autoconfiguration | [Agent Client Protocol (ACP)](https://agentclientprotocol.com) Java SDK를 위한 자동 구성(auto-configured) 클라이언트, 에이전트 및 트랜스포트 | [acp-autoconfig](https://github.com/spring-ai-community/acp-autoconfig) |
| <a id="acp-harness-client"></a>Spring AI ACP Harness Client | Goose, Codex, OpenCode와 같이 ACP를 지원하는 코딩 에이전트를 위한 단일 프로그래밍 모델 및 구성 | [spring-ai-acp-harness-client](https://spring-ai-community.github.io/spring-ai-acp-harness-client/) |
| <a id="decision-extensions"></a>Spring AI Decision Extensions | Model-as-a-judge, self-refine 및 가드레일 어드바이저(guardrail advisors), 그리고 [`DecisionModel`](../../models/decision.md) API를 기반으로 구축된 패턴 | [Building on Decision Models](../../models/decision.md#decision-extensions) |
| <a id="session-extensions"></a>Spring AI Session Extensions | [세션 메모리](../../memory/session/index.md)용 애드온: 각 세션별 턴 상태(turn status), 세션 로그에 보관되어 인스턴스에 상관없이 재개 가능한 도구 호출 확인(tool call confirmations) | [spring-ai-session-extensions](https://spring-ai-community.github.io/spring-ai-session-extensions/latest-snapshot/) |
| <a id="agentcore"></a>Spring AI AgentCore | Spring AI를 위한 Amazon Bedrock AgentCore: 런타임 엔드포인트, 아이덴티티, 메모리, 브라우저, 코드 인터프리터 등 | [spring-ai-agentcore](https://github.com/spring-ai-community/spring-ai-agentcore) |

이 섹션 외부에 있는 커뮤니티 유지 관리 프로젝트 관련 페이지는 탐색 메뉴에 "(Community)"로 표시됩니다.
각 프로젝트의 메인 페이지는 프로젝트 자체 문서 및 이슈 트래커로 연결되는 "Community-maintained" 안내 문구로 시작합니다.

## 지원 및 보안 {#community-support}

커뮤니티 프로젝트는 핵심 프로젝트를 넘어 통합과 기능을 통해 Spring AI를 확장하며, 그중 다수는 충분히 활용할 가치가 있습니다.
이러한 프로젝트는 Spring AI 팀이 아닌 각 작성자가 유지 관리하며, 다음과 같이 서로 다른 조건이 적용됩니다:

- **지원.** Spring AI [지원 정책](https://spring.io/support-policy)이나 상용 지원의 적용을 받지 않으며, Spring AI BOM에서 해당 버전을 관리하지 않습니다.
- **보안.** [Spring 보안 정책](https://spring.io/security-policy)의 적용 대상이 아닙니다. 각 프로젝트는 자체 일정에 따라 취약점 보고, 패치 및 공개를 직접 처리합니다.
- **버전.** 각 프로젝트는 자체 릴리스 일정과 버전 관리 방식을 따릅니다. 0.x 버전의 경우 릴리스 간에 API가 변경될 수 있습니다.
- **호환성.** 각 릴리스는 특정 Spring AI 버전을 대상으로 합니다. 둘 중 하나를 업그레이드하기 전에 해당 프로젝트의 문서를 확인하세요.

프로덕션 환경에서 커뮤니티 프로젝트를 사용하기 전에 다른 서드파티 의존성과 마찬가지로 릴리스 이력, 이슈 트래커의 활성도, 보안 보고 처리 방식 등을 면밀히 검토하시기 바랍니다.