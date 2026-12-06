---
title: AI 에이전트와 Koin 스킬
---

# AI 에이전트와 Koin 스킬

Koin 스킬은 코딩 에이전트에게 Koin 4.x 및 Koin Compiler Plugin을 다루는 방법(어떤 스타일을 사용해야 하는지, 정의를 선언하고 연결하는 방법, 다른 DI 프레임워크에서 마이그레이션하는 방법, Koin 오류를 진단하는 방법 등)을 가르쳐 줍니다. 이 스킬들은 Koin 팀이 GitHub의 [koin-skills 저장소](https://github.com/InsertKoinIO/koin-skills)에서 직접 관리하며, Claude Code용 `koin` 플러그인 및 기타 에이전트를 위한 표준 에이전트 스킬로 배포됩니다. 이 페이지에서는 스킬 설치 방법과 각 스킬의 역할을 설명합니다.

## Claude Code에 설치하기 {id="install-in-claude-code"}

```text
/plugin marketplace add InsertKoinIO/koin-skills
/plugin install koin@koin-skills
```

첫 번째 명령은 Koin 스킬 저장소를 플러그인 마켓플레이스로 추가하고, 두 번째 명령은 해당 마켓플레이스에서 `koin` 플러그인을 설치합니다. 나중에 업데이트하려면 `/plugin marketplace update koin-skills`를 실행하세요.

Kotlin, Android, Compose, KMP 또는 Ktor 프로젝트에서 의존성 주입과 관련된 작업을 진행할 때 스킬이 자동으로 로드됩니다. 스킬을 직접 이름으로 호출할 필요가 없습니다.

## 기타 에이전트에 설치하기 {id="install-in-other-agents"}

Cursor, Codex, Copilot, Windsurf, Gemini 등 에이전트 스킬을 지원하는 기타 에이전트에서는 [skills](https://skills.sh) CLI(Node.js 22 이상)를 사용하세요:

```bash
npx skills add InsertKoinIO/koin-skills
```

이 명령은 [koin-skills 저장소](https://github.com/InsertKoinIO/koin-skills)(전체 URL인 `https://github.com/InsertKoinIO/koin-skills`도 가능)에서 스킬을 읽어와 4가지 스킬 목록을 표시하고, 선택한 에이전트에 지정한 스킬을 설치합니다. 프롬프트 없이 모두 설치하려면 `npx skills add InsertKoinIO/koin-skills --skill '*' -y`를 실행하세요. 각 [GitHub 릴리스](https://github.com/InsertKoinIO/koin-skills/releases)에는 스킬별 `.skill` 아카이브와 전체 플러그인인 `koin-plugin.zip` 파일도 첨부되어 있습니다.

## 각 스킬의 역할 {id="what-the-skills-do"}

| 스킬 | 용도 |
|---|---|
| `koin-setup` | 신규 또는 기존 프로젝트에 Koin을 추가하거나, 기존에 유지 중인 DI 컨테이너와 함께 사용 |
| `koin` | 프로젝트 스타일에 맞는 Koin 코드 작성: 정의, 모듈, 진입점, 스코프, 테스트 |
| `di-migration` | Hilt, Dagger, Toothpick, Kodein, Metro, Koin 3.x, Koin DSL 또는 Koin KSP에서 모듈 단위로 마이그레이션 |
| `koin-diagnose` | Koin 오류 및 비정상 종료(크래시) 수정, 앱의 런타임 동작 확인 |

이 스킬들은 본 문서의 규칙을 준수합니다. [생성자 주입](/docs/reference/koin-core/dsl), 컴파일러 플러그인 DSL 또는 Koin Annotations를 사용하며, 새로운 코드에는 Koin KSP를 절대 사용하지 않습니다. 마이그레이션은 점진적으로 진행되어 마지막 바인딩이 이전될 때까지 기존 컨테이너가 계속 유지됩니다.

## Kotzilla MCP 서버 {id="kotzilla-mcp-server"}

이 스킬들은 [Kotzilla](https://kotzilla.io) MCP 서버를 활용하여 Koin 오류를 진단하고 런타임에서 정의의 동작(수명 주기, 스코프, 시작 비용)을 측정할 수 있습니다. 무료 Kotzilla 계정이 필요합니다. 스킬은 도움이 되는 상황에 이를 제안하지만, 필수로 요구하지는 않습니다.

Claude Code에서는 `koin` 플러그인에 해당 서버가 포함되어 있습니다. 로그인하기 전까지는 비활성 상태로 유지됩니다. `/mcp`를 실행하고 `plugin:koin:kotzilla`를 선택한 후 로그인하세요. 다른 에이전트에서는 에이전트의 MCP 구성에 `https://mcp.kotzilla.io/mcp` 엔드포인트(HTTP 전송, OAuth)를 추가하세요.

## 제한 사항 {id="limits"}

- 이 스킬들은 Kotlin 2.3.20 이상 및 Koin 4.2.2 이상을 대상으로 합니다. 이전 버전의 Koin에서는 현재 설정 내에서 동작하며 업그레이드를 한 차례 제안합니다.
- 스킬은 에이전트를 안내하는 도구일 뿐 코드 리뷰를 대체할 수 없습니다. 병합하기 전에 변경 사항을 직접 검토하세요.
- 런타임 검사(시작, 메모리, 인스턴스 중복 생성 등)를 수행하려면 앱에 Kotzilla SDK가 포함되어 있어야 합니다. SDK가 없으면 스킬은 측정값 대신 코드 분석을 바탕으로 유력한 원인을 제시합니다.

## 관련 문서 {id="related"}

- [컴파일러 플러그인 설정](/docs/setup/compiler-plugin): 스킬이 의존하는 빌드 타임 검사.
- [Koin vs Hilt](/docs/intro/koin-vs-hilt): Hilt에서 마이그레이션할 때 변경되는 점.
- [모니터링](/docs/tooling/monitor): 런타임 검사를 지원하는 Kotzilla SDK.
- [GitHub의 Koin skills](https://github.com/InsertKoinIO/koin-skills): 소스 코드, 이슈 및 릴리스.