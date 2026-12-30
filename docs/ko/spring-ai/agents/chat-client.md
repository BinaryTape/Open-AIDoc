# ChatClient를 활용한 에이전트

[`ChatClient`](../chatclient/index.md)는 Spring AI의 안정적인 플루언트 API(fluent API)이자 그 자체로 하나의 에이전트입니다. [`도구 호출 루프(tool calling loop)`](../tools/loop.md)를 통해 모델이 작업이 완료될 때까지 도구를 호출할 수 있도록 지원하며, 어드바이저(advisor)들은 에이전트의 [하네스(harness)](./index.md#agent-harness)를 구성합니다.

`ChatClient` 기반으로 구축된 에이전트의 경우, 하네스의 핵심 뼈대는 클라이언트의 [어드바이저 체인(advisor chain)](../advisors/index.md)입니다.
모든 호출은 이 체인을 거치며, 마지막 어드바이저만이 모델을 호출합니다. 그 외의 모든 어드바이저는 하네스의 일부입니다.
또한 이 체인은 도구, MCP 서버, 세션 저장소, 벡터 저장소 등 하네스 외부에 존재하는 요소들과 하네스를 연결합니다.

![Agent = Model + Harness: the advisor chain of a ChatClient and what it calls form the harness, and the chat model is outside it](/spring-ai/spring-ai-agent-harness.svg)

따라서 `ChatClient` 기반으로 에이전트를 구축한다는 것은 적절한 어드바이저와 도구를 선택하는 것을 의미합니다.
다음 표는 하네스의 역할(책임)이 Spring AI에 어떻게 매핑되는지 보여줍니다.

| 하네스 역할 | Spring AI에서의 구현 |
| --- | --- |
| 루프 (The loop) | `ToolCallingAdvisor`에 의해 실행되는 [도구 호출 루프](../tools/loop.md)는 모델이 도구를 요청하지 않고 응답을 반환할 때까지, 모델이 요청한 도구를 실행하고 그 결과를 다시 모델로 전달합니다. |
| 도구 (Tools) | Java 메서드로 정의된 [도구](../tools/defining.md) 및 MCP 서버에서 제공하는 [MCP 도구](../tools/mcp.md)입니다. 에이전트에 도구가 많을 때는 [도구 검색](../tools/tool-search.md)을 통해 프롬프트 크기를 작게 유지합니다. |
| 컨텍스트 및 메모리 (Context and memory) | [세션 메모리](../memory/session/index.md)는 여러 요청에 걸쳐 도구 호출을 포함한 대화 내용을 유지하고, 대화가 길어지면 [압축](../memory/session/compaction.md)하며, 모델이 이를 [검색](../memory/session/recall.md)할 수 있도록 지원합니다. |
| 훅 (Hooks) | 설정된 순서에 따라 매 호출 전후 또는 루프의 각 라운드 전후에 실행되는 [사용자 정의 어드바이저](../advisors/custom.md)입니다. |
| 권한 (Permissions) | [도구 호출 확인](../tools/confirmation.md)을 통해 루프를 일시 중지하여 사용자가 도구 호출을 승인할 수 있도록 합니다. 커뮤니티의 [세션 확장(Session Extensions)](../integrations/community/index.md#session-extensions)에 포함된 턴 어드바이저(turn advisor)를 사용하면, 일시 중지 상태가 세션에 유지되어 영속적인 세션 저장소를 통한 재시작 후에도 모든 인스턴스에서 재개할 수 있습니다. |
| 가드레일 및 검증 (Guardrails and verification) | [가드레일](../resilience/guardrails.md)은 `SafeGuardAdvisor`로 입력을 검사하거나 판단/모더레이션 모델을 사용해 입력과 답변을 검사합니다. [스키마 검증](../structured-output/validation.md)은 답변이 지정된 스키마와 일치하지 않을 때 모델을 다시 호출합니다. 스키마 검증의 기반 메커니즘인 [재귀적 어드바이저](../advisors/recursive.md)를 활용하여 자체 교정 루프를 구현할 수도 있습니다. |
| 단계 간 인계 (Hand-off between steps) | [구조화된 출력](../structured-output/index.md)을 통해 한 단계에서 다음 단계로 타입이 지정된 데이터를 전달할 수 있습니다. |
| 기록 (Recording) | [관측 가능성(Observability)](../observability/index.md): 각 어드바이저와 각 도구 호출은 호출 트레이스(trace) 내의 스팬(span)으로 기록됩니다. |
| 에이전트 스킬, 파일 시스템, 셸, 샌드박스, 사용자 질문, 장기 메모리 | **커뮤니티:** [Spring AI Agent Utils](./agent-utils.md). |

또한 `ChatClient`는 다른 에이전트와 조합하여 사용할 수 있습니다.

- 모든 `Agent<I, O>`를 도구로 호출할 수 있습니다. 자세한 내용은 [도구로서의 에이전트](./subagents.md#subagents-as-tools)를 참고하세요.
- `ChatClientAgent`는 이를 `Agent<String, O>`로 노출하여 그래프의 한 단계로 실행하거나([GraphAgent](./subagents.md#graph-agent) 참고), A2A 에이전트로 실행할 수 있도록 합니다([A2A](./protocols.md#a2a) 참고).