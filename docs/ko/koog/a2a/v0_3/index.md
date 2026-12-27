---
status: deprecated
---

# A2A 0.3 SDK

--8<-- "a2a-snippets.md:v0_3-deprecated"

--8<-- "versioning-snippets.md:beta"

Koog에는 별도의 `a2a-v0_3-*` 및 `agents-features-a2a-v0_3-*` 모듈로 배포된 A2A(Agent-to-Agent) 프로토콜 버전 0.3의 고정된(frozen) 구현체가 포함되어 있습니다.
이는 기존 애플리케이션이 현재 A2A SDK로 마이그레이션하는 동안에도 계속해서 작동할 수 있도록 유지되고 있습니다.
0.3 SDK는 지원 중단(deprecated)되었으며 새로운 기능이 추가되지 않습니다.

현재 SDK로 마이그레이션하려면 [0.3에서 마이그레이션하기](../migration-from-v0_3.md)를 참고하세요.
프로토콜 자체에 대한 내용은 [A2A 개요](../index.md)를 참고하세요.

## 0.3 SDK에서 달라진 점 {id="what-is-different-in-the-03-sdk"}

- 패키지는 `ai.koog.a2a.v0_3.*` 및 `ai.koog.agents.a2a.v0_3.*`입니다.
- 아티팩트는 `a2a-v0_3-*` 및 `agents-features-a2a-v0_3-*`입니다.
- Koog 메시지 메타데이터 키는 `a2a_0_3_metadata`입니다.
- 이 섹션의 문서 페이지들은 0.3 API를 설명합니다. 해당 코드 스니펫들은 지원 중단(deprecation) 경고가 억제된 상태로 문서 빌드와 함께 컴파일됩니다.

## 문서 {id="documentation"}

- [A2A 서버](a2a-server.md): A2A 프로토콜을 통해 에이전트를 노출합니다.
- [A2A 클라이언트](a2a-client.md): A2A 규격을 준수하는 에이전트와 통신합니다.
- [A2A 및 Koog 연동](a2a-koog-integration.md): Koog 에이전트를 A2A 서버로 노출하고 Koog 에이전트를 다른 A2A 에이전트에 연결합니다.

실행 가능한 예제는 [0.3 예제](https://github.com/JetBrains/koog/tree/develop/examples/simple-examples/src/main/kotlin/ai/koog/agents/example/a2a/v0_3)를 참고하세요.
해당 예제의 Gradle 실행 태스크에는 예를 들어 `runExampleSimpleJokeAgentServerV0_3`과 같이 `V0_3` 접미사가 붙습니다.