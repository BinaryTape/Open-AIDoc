---
title: AI 에이전트와 Koin Skills
---

# AI 에이전트와 Koin Skills

Koin skills는 Claude Code, Cursor, Codex, Copilot 및 기타 코딩 에이전트가 공식 문서의 가이드에 맞게 Koin 코드를 작성하도록 학습시킵니다. Koin 팀은 GitHub의 [koin-skills 저장소](https://github.com/InsertKoinIO/koin-skills)에서 이를 관리하고 있습니다. 이 페이지에서는 설치 방법과 각 스킬의 기능에 대해 설명합니다.

## Claude Code에 설치하기 {id="install-in-claude-code"}

```text
/plugin marketplace add InsertKoinIO/koin-skills
/plugin install koin@koin-skills
```

첫 번째 명령어는 Koin skills 저장소를 플러그인 마켓플레이스로 추가하고, 두 번째 명령어는 해당 마켓플레이스에서 `koin` 플러그인을 설치합니다. 나중에 업데이트하려면 `/plugin marketplace update koin-skills`를 실행하세요.

Kotlin, Android, Compose, KMP 또는 Ktor 프로젝트에서 의존성 주입(dependency injection)과 관련된 작업을 수행할 때 스킬이 자동으로 로드됩니다. 스킬을 직접 이름으로 호출할 필요가 없습니다.

## 기타 에이전트에 설치하기 {id="install-in-other-agents"}

Cursor, Codex, Copilot, Windsurf, Gemini 등 에이전트 스킬(agent skills)을 지원하는 다른 에이전트의 경우, [skills](https://skills.sh) CLI(Node.js 22 이상)를 사용하세요:

```bash
npx skills add InsertKoinIO/koin-skills
```

CLI가 4가지 스킬 목록을 표시하며, 선택한 에이전트에 대해 원하는 스킬을 골라 설치할 수 있습니다. 프롬프트 확인 없이 모두 설치하려면 다음과 같이 실행합니다:

```bash
npx skills add InsertKoinIO/koin-skills --skill '*' -y
```

`InsertKoinIO/koin-skills` 대신 전체 URL인 `https://github.com/InsertKoinIO/koin-skills`를 사용할 수도 있습니다. 각 [GitHub 릴리스](https://github.com/InsertKoinIO/koin-skills/releases)에는 스킬별 `.skill` 아카이브와 전체 플러그인이 포함된 `koin-plugin.zip`도 함께 제공됩니다.

## 스킬의 기능 {id="what-the-skills-do"}

- `koin-setup`: 신규 또는 기존 프로젝트에 Koin을 추가하거나, 기존에 유지 중인 DI 컨테이너와 함께 사용할 수 있도록 추가합니다.
- `koin`: 프로젝트 스타일에 맞게 Koin 코드를 작성합니다(정의, 모듈, 진입점, 스코프, 테스트).
- `di-migration`: Hilt, Dagger, Toothpick, Kodein, Metro, Koin 3.x, Koin DSL 또는 Koin KSP로부터 모듈 단위로 마이그레이션합니다.
- `koin-diagnose`: Koin 오류 및 충돌을 수정하고, 런타임에서 앱이 어떻게 동작하는지 점검합니다.

이 스킬들은 본 문서의 규칙을 준수합니다. [생성자 주입(constructor injection)](/docs/reference/koin-core/dsl), Compiler Plugin DSL 또는 Koin Annotations를 사용하며, 새로운 코드에는 Koin KSP를 절대 사용하지 않습니다. 마이그레이션은 점진적으로 진행되어, 마지막 바인딩이 이전될 때까지 기존 컨테이너가 계속 동작합니다.

## Kotzilla MCP 서버 {id="kotzilla-mcp-server"}

스킬은 [Kotzilla](https://kotzilla.io) MCP 서버를 활용하여 Koin 오류를 진단하고 런타임에서 정의(definition)가 어떻게 동작하는지(수명 주기, 스코프, 시작 비용) 측정할 수 있습니다. 이를 사용하려면 무료 Kotzilla 계정이 필요합니다. 스킬은 도움이 될 때 이를 제안할 뿐 필수로 요구하지는 않습니다.

Claude Code에서는 `koin` 플러그인에 해당 서버가 포함되어 있습니다. 로그인하기 전까지는 비활성 상태로 유지됩니다. `/mcp`를 실행하고 `plugin:koin:kotzilla`를 선택한 후 로그인하세요. 다른 에이전트의 경우, 에이전트의 MCP 설정에 엔드포인트 `https://mcp.kotzilla.io/mcp` (HTTP transport, OAuth)를 추가하세요.

## 제한 사항 {id="limits"}

- 이 스킬들은 Kotlin 2.3.20 이상 및 Koin 4.2.2 이상을 대상으로 합니다. 이전 버전의 Koin에서는 현재 설정 내에서 동작하며 업그레이드를 한 번 제안합니다.
- 스킬은 에이전트를 가이드할 뿐, 코드 리뷰를 대체하지 않습니다. 변경 사항을 병합(merge)하기 전에 반드시 검토하세요.
- 런타임 점검(시작 시점, 메모리, 인스턴스 중복 생성 등)을 수행하려면 앱에 Kotzilla SDK가 포함되어 있어야 합니다. SDK가 없으면 스킬은 측정값 대신 코드를 기반으로 발생 가능한 원인을 제시합니다.

## 관련 문서 {id="related"}

- [Compiler Plugin 설정](/docs/setup/compiler-plugin): 스킬이 의존하는 빌드 타임 검사입니다.
- [Koin vs Hilt](/docs/intro/koin-vs-hilt): Hilt에서 마이그레이션할 때 변경되는 사항입니다.
- [모니터링](/docs/tooling/monitor): 런타임 점검을 뒷받침하는 Kotzilla SDK입니다.
- [GitHub의 Koin skills](https://github.com/InsertKoinIO/koin-skills): 소스 코드, 이슈 및 릴리스입니다.