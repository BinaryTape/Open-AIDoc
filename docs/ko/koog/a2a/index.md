---
status: beta
---

# A2A 프로토콜

--8<-- "versioning-snippets.md:beta"

이 페이지는 A2A(Agent-to-Agent) 프로토콜과 Koog 에이전트 프레임워크(agentic framework)에서의 구현에 대한 개요를 제공합니다.

## A2A 프로토콜이란 무엇인가요? {id="what-is-the-a2a-protocol"}

A2A(Agent-to-Agent) 프로토콜은 AI 에이전트가 서로 상호작용하고 클라이언트 애플리케이션과 통신할 수 있도록 지원하는 표준화된 통신 프로토콜입니다.
일관되고 상호 운용 가능한 에이전트 통신을 가능하게 하는 메서드, 메시지 포맷, 동작 세트를 정의합니다.
A2A 프로토콜에 대한 자세한 정보 및 세부 사양은 공식 [A2A Protocol 웹사이트](https://a2a-protocol.org/latest/)를 참조하세요.

## 핵심 개념 {id="key-concepts"}

- **에이전트 카드(Agent card)**: 이름, 스킬, 역량, 지원하는 프로토콜 인터페이스, 보안 요구사항 등 에이전트를 설명하는 JSON 문서입니다. 클라이언트는 일반적으로 잘 알려진 경로인 `/.well-known/agent-card.json`에서 이 카드를 가져와 에이전트를 검색(discover)합니다.
- **메시지(Message)**: 클라이언트와 에이전트 간의 단일 턴(turn) 통신입니다. 역할(role: user 또는 agent)과 텍스트, 파일, 구조화된 데이터 등 하나 이상의 파트(part)를 갖습니다.
- **태스크(Task)**: 에이전트가 시간 경과에 따라 추적하는 작업 단위입니다. 태스크는 여러 상태로 구성된 라이프사이클을 거칩니다. 일부 상태는 종료 상태(completed, failed, canceled, rejected)이고, 일부는 에이전트가 클라이언트를 기다리는 중단 상태(input required, auth required)입니다.
- **아티팩트(Artifact)**: 문서나 파일 등 에이전트가 태스크에 대해 생성하는 출력물입니다. 아티팩트는 여러 파트로 구성됩니다.
- **컨텍스트(Context)**: 관련된 메시지와 태스크들을 하나의 대화로 그룹화하는 식별자입니다.
- **결과 가져오기(Getting results)**: 클라이언트는 메시지를 전송하고 결과를 기다리거나, 메시지를 전송하고 업데이트 스트림을 수신하거나, 태스크가 변경될 때 호출될 푸시 알림 엔드포인트를 등록할 수 있습니다.
- **익스텐션(Extensions)**: 에이전트가 카드에 선언하고 클라이언트가 요청별로 활성화하는 선택적 프로토콜 추가 기능입니다.
- **테넌트(Tenants)**: 하나의 서버에서 격리된 여러 에이전트 및 태스크 세트를 호스팅할 수 있도록 하는 선택적 스코프(scope)입니다.

## Koog의 A2A 구현 방식 {id="how-koog-implements-a2a"}

Koog는 두 개의 레이어를 제공합니다.

- **A2A SDK**는 A2A 프로토콜을 위한 클라이언트 및 서버 라이브러리입니다. Koog 에이전트와 독립적으로 사용할 수 있습니다.
    - [A2A 서버](server/index.md)는 A2A 프로토콜을 구현하는 엔드포인트를 노출하는 에이전트 또는 에이전트 시스템입니다. 클라이언트로부터 요청을 수신하고, 태스크를 처리하며, 결과 또는 상태 업데이트를 반환합니다.
    - [A2A 클라이언트](client/index.md)는 A2A 서버와 통신을 시작하는 클라이언트 애플리케이션 또는 에이전트입니다.
- **Koog 연동(Koog integration)**은 A2A와 Koog 에이전트의 연동을 단순화하는 에이전트 기능(feature) 및 변환기(converter) 세트입니다. [A2A Koog 연동](a2a-koog-integration.md)을 참조하세요.

### 모듈 {id="modules"}

**중요**: A2A 의존성은 `koog-agents` 메타 의존성에 기본적으로 포함되어 있지 **않습니다**.
필요한 A2A 모듈을 프로젝트에 명시적으로 추가해야 합니다.

| 모듈                                      | 용도                                                                                                 |
|-------------------------------------------|------------------------------------------------------------------------------------------------------|
| `a2a-core`                                | 프로토콜 모델, 오류 및 전송 인터페이스입니다. 클라이언트 및 서버 모듈에 포함되어 있습니다.           |
| `a2a-client`                              | A2A 클라이언트 및 에이전트 카드 리졸버입니다.                                                        |
| `a2a-server`                              | A2A 서버, `AgentExecutor` 인터페이스 및 인메모리 스토리지입니다.                                     |
| `a2a-transport-core-jsonrpc`              | HTTP 프레임워크와 무관한 공통 JSON-RPC 클라이언트 및 서버 전송 로직입니다. Ktor 대신 Spring과 같은 다른 프레임워크에서 자체 전송을 구현하는 데 사용합니다. HTTP JSON-RPC 전송 모듈에 포함되어 있습니다. |
| `a2a-transport-client-jsonrpc-http`       | HTTP JSON-RPC 클라이언트 전송(Ktor client)입니다.                                                    |
| `a2a-transport-server-jsonrpc-http`       | HTTP JSON-RPC 서버 전송 및 Ktor 라우트(Ktor server)입니다.                                           |
| `agents-features-a2a-server`              | 에이전트가 자신이 처리 중인 A2A 요청에 접근할 수 있도록 해주는 Koog 에이전트 기능입니다.              |
| `agents-features-a2a-client`              | 에이전트가 원격 에이전트의 A2A 클라이언트에 접근할 수 있도록 해주는 Koog 에이전트 기능입니다.         |
| `agents-features-a2a-core`                | A2A 메시지와 Koog 메시지 간의 변환기입니다. 두 기능 모듈에 포함되어 있습니다.                        |

최소한의 서버와 클라이언트를 빌드하려면 [시작하기](getting-started.md)를 참조하세요.

각 사용 사례별 의존성 블록은 [A2A 서버](server/index.md#dependencies), [A2A 클라이언트](client/index.md#dependencies), [A2A Koog 연동](a2a-koog-integration.md#dependencies) 페이지를 참조하세요.

## 프로토콜 버전 {id="protocol-versions"}

Koog는 두 가지 버전의 A2A 프로토콜을 지원합니다. 서로 다른 아티팩트와 패키지를 사용하므로 의존성 및 import 구문에서 구별할 수 있습니다.

| 버전    | 상태       | 아티팩트                                           | 패키지                                       | 문서                                               |
|---------|------------|----------------------------------------------------|----------------------------------------------|----------------------------------------------------|
| 1.0     | Current    | `a2a-*`, `agents-features-a2a-*`                   | `ai.koog.a2a`, `ai.koog.agents.a2a`          | [시작하기](getting-started.md), [A2A 서버](server/index.md), [A2A 클라이언트](client/index.md), [A2A Koog 연동](a2a-koog-integration.md) |
| 0.3     | Deprecated | `a2a-v0_3-*`, `agents-features-a2a-v0_3-*`         | `ai.koog.a2a.v0_3`, `ai.koog.agents.a2a.v0_3` | [A2A 0.3 SDK](v0_3/index.md), [0.3에서 마이그레이션](migration-from-v0_3.md) |

두 버전은 네트워크를 통해 상호 통신할 수 없습니다. 1.0 서버는 0.3 요청에 대해 "지원되지 않는 버전(version not supported)" 오류(`-32009`)로 응답하며, 1.0 클라이언트는 0.3 서버를 호출할 수 없습니다.
애플리케이션을 0.3에서 1.0으로 전환하거나 당분간 0.3을 계속 사용하려면 [0.3에서 마이그레이션](migration-from-v0_3.md)을 참조하세요.

## 예제 {id="examples"}

더 많은 예제는 [예제 코드](https://github.com/JetBrains/koog/tree/develop/examples/simple-examples/src/main/kotlin/ai/koog/agents/example/a2a)를 확인하세요.