# Spring AI Agent Utils

::: info Community-maintained
Spring AI Agent Utils는 Spring AI 프로젝트 외부에서 커뮤니티에 의해 유지보수되며, 자체 일정에 따라 출시됩니다.
해당 프로젝트의 [문서](https://spring-ai-community.github.io/spring-ai-agent-utils/latest/)가 기준 문서(source of truth)이며, 질문이나 이슈는 [이슈 트래커](https://github.com/spring-ai-community/spring-ai-agent-utils/issues)로 접수해 주시기 바랍니다.
다른 모든 커뮤니티 프로젝트와 마찬가지로 Spring AI의 지원 및 보안 정책이 적용되지 않습니다. 자세한 내용은 [지원 및 보안](../integrations/community/index.md#community-support)을 참고하세요.
:::

[Spring AI Agent Utils](https://spring-ai-community.github.io/spring-ai-agent-utils/latest/)는 Spring AI로 에이전트를 구축하기 위한 기성(ready-made) 도구 및 어드바이저(advisor) 라이브러리입니다.
Claude Code와 같은 코딩 에이전트의 기능을 Java 애플리케이션에서 활용할 수 있도록 지원합니다:

- 모델이 작업을 계획하고 추적할 수 있도록 돕는 파일, 코드 검색, 셸 및 웹 도구와 작업 목록.
- [에이전트 스킬(Agent Skills)](#_agent_skills): 작업에 필요한 경우에만 모델이 로드하는 지침, 스크립트 및 참조 파일.
- [사용자 대상 질문](#_questions_to_the_user): 모델이 작업 중에 사용자에게 묻는 질문.
- [장기 기억(Long-term memory)](#_long_term_memory): 여러 대화에 걸쳐 사실 정보를 보존하고 백그라운드에서 이를 통합.
- 샌드박스 실행 및 [루프 제어](#_stopping_and_observing_the_loop): 실행 중인 에이전트를 중지하고 모든 도구 호출을 관찰.

[최소 코딩 에이전트](#_a_minimal_coding_agent)에서 몇 줄의 코드로 이들을 함께 구성하는 방법을 확인할 수 있습니다.

Spring AI는 [에이전트](./index.md)에 설명된 대로 에이전트의 기본 구성 요소를 제공합니다.
Agent Utils는 이를 기반으로 구축되었습니다. 제공되는 도구는 일반적인 Spring AI 도구이며, 어드바이저는 일반적인 `ChatClient` 어드바이저입니다.
Agent Utils는 `ChatClient`와 함께 빌드되고 테스트되었습니다.

## 의존성 추가하기 {#_add_the_dependency}

BOM(Bill of Materials)을 임포트한 다음 필요한 모듈을 추가합니다.
[문서](https://spring-ai-community.github.io/spring-ai-agent-utils/latest/)에 안내된 대로 사용하는 Spring AI 버전을 지원하는 Agent Utils 릴리스 버전을 `spring-ai-agent-utils.version`에 설정하세요:

```xml
<dependencyManagement>
    <dependencies>
        <dependency>
            <groupId>org.springaicommunity</groupId>
            <artifactId>spring-ai-agent-utils-bom</artifactId>
            <version>${spring-ai-agent-utils.version}</version>
            <type>pom</type>
            <scope>import</scope>
        </dependency>
    </dependencies>
</dependencyManagement>

<dependencies>
    <dependency>
        <groupId>org.springaicommunity</groupId>
        <artifactId>spring-ai-agent-utils</artifactId>
    </dependency>
</dependencies>
```

| 모듈 | 내용 |
| --- | --- |
| `spring-ai-agent-utils` | 도구, 어드바이저, Agent Skills 및 장기 기억. |
| `spring-ai-agent-utils-docker-cli` | Docker 컨테이너 내에서 셸 명령을 실행하는 실행 백엔드. |

각 Agent Utils 릴리스는 특정 Spring AI 버전을 대상으로 빌드됩니다.

## 제공되는 기능 {#_what_it_provides}

| 기능 | 클래스 | 사용 목적 |
| --- | --- | --- |
| 파일 및 코드 검색 | [`FileSystemTools`](https://spring-ai-community.github.io/spring-ai-agent-utils/latest/tools/FileSystemTools/), [`GrepTool`](https://spring-ai-community.github.io/spring-ai-agent-utils/latest/tools/GrepTool/), [`GlobTool`](https://spring-ai-community.github.io/spring-ai-agent-utils/latest/tools/GlobTool/) | 모델이 파일을 읽고, 쓰고, 편집하며 파일과 텍스트를 검색할 수 있도록 합니다. |
| 셸(Shell) | [`ShellTools`](https://spring-ai-community.github.io/spring-ai-agent-utils/latest/tools/ShellTools/) | 모델이 명령을 실행할 수 있도록 하며, 백그라운드 실행도 지원합니다. |
| 웹 | [`SmartWebFetchTool`](https://spring-ai-community.github.io/spring-ai-agent-utils/latest/tools/SmartWebFetchTool/), [`BraveWebSearchTool`](https://spring-ai-community.github.io/spring-ai-agent-utils/latest/tools/BraveWebSearchTool/) | 웹 페이지를 가져와 요약하고, Brave Search API를 사용하여 웹을 검색합니다. |
| 환경 컨텍스트 | [`AgentEnvironment`](https://spring-ai-community.github.io/spring-ai-agent-utils/latest/tools/AgentEnvironment/) | 환경 및 프로젝트의 Git 상태에 관한 정보를 시스템 프롬프트에 추가합니다. |
| 사용자 대상 질문 | [`AskUserQuestionTool`](https://spring-ai-community.github.io/spring-ai-agent-utils/latest/tools/AskUserQuestionTool/) | 모델이 작업 중에 사용자에게 객관식 질문을 할 수 있도록 합니다. |
| 작업 목록 | [`TodoWriteTool`](https://spring-ai-community.github.io/spring-ai-agent-utils/latest/tools/TodoWriteTool/) | 모델이 작업을 단계별 목록으로 계획하고 진행 상황을 추적할 수 있도록 합니다. |
| Agent Skills | [`SkillsTool`](https://spring-ai-community.github.io/spring-ai-agent-utils/latest/tools/SkillsTool/) | 작업에 필요한 경우에만 모델이 로드하는 지침, 스크립트 및 참조 파일을 제공합니다. |
| 장기 기억 | [`AutoMemoryTools`](https://spring-ai-community.github.io/spring-ai-agent-utils/latest/tools/AutoMemoryTools/), [`AutoMemoryToolsAdvisor`](https://spring-ai-community.github.io/spring-ai-agent-utils/latest/tools/AutoMemoryToolsAdvisor/), [`AutoDreamService`](https://spring-ai-community.github.io/spring-ai-agent-utils/latest/tools/AutoDreamService/), [`AutoDreamAdvisor`](https://spring-ai-community.github.io/spring-ai-agent-utils/latest/tools/AutoDreamAdvisor/) | 여러 대화에 걸쳐 사실 정보를 보존하고, 백그라운드에서 이를 통합합니다. |
| 샌드박스 실행 | [`Workspace`, `ExecBackend`](https://spring-ai-community.github.io/spring-ai-agent-utils/latest/tools/WorkspaceAndExecSPI/), [`DockerCliExecBackend`](https://spring-ai-community.github.io/spring-ai-agent-utils/latest/tools/DockerCliExecBackend/) | 파일 도구를 특정 디렉터리로 제한하고, 컨테이너 내에서 셸 명령을 실행합니다. |
| 루프 제어 | [`InterruptAdvisor`](https://spring-ai-community.github.io/spring-ai-agent-utils/latest/tools/InterruptAdvisor/), [`ToolCallListener`](https://spring-ai-community.github.io/spring-ai-agent-utils/latest/tools/ToolCallListener/) | 실행 중인 에이전트를 중지하고, 모든 도구 호출을 관찰합니다. |

## 최소 코딩 에이전트 {#_a_minimal_coding_agent}

다음 에이전트는 단일 프로젝트의 파일을 검색, 읽기, 수정하고 명령을 실행하며 작업 목록을 유지할 수 있습니다.
`ChatClient` 또는 [`ModelGraphAgent`](./graph.md#model-graph-agent)를 사용하여 동일한 도구 구성으로 빌드할 수 있습니다:

::: code-group

```java [ChatClient]
@Bean
ChatClient codingAgent(ChatClient.Builder chatClientBuilder) {
    Path project = Path.of("/workspace/project");
    Workspace workspace = Workspace.local(project);

    return chatClientBuilder
        .defaultSystem("You are a coding assistant for the project in " + project + ".")
        .defaultTools(
            FileSystemTools.builder().workspace(workspace).build(),
            GrepTool.builder().workspace(workspace).build(),
            GlobTool.builder().workspace(workspace).build(),
            ShellTools.builder().workingDirectory(project).build(),
            TodoWriteTool.builder().build())
        .build();
}
```

```java [ModelGraphAgent]
@Bean
Agent<String, String> codingAgent(ChatModel chatModel) {
    Path project = Path.of("/workspace/project");
    Workspace workspace = Workspace.local(project);

    return ModelGraphAgent.builder(ToolCallLoop.create(), chatModel)
        .instructions("You are a coding assistant for the project in " + project + ".")
        .tools(
            FileSystemTools.builder().workspace(workspace).build(),
            GrepTool.builder().workspace(workspace).build(),
            GlobTool.builder().workspace(workspace).build(),
            ShellTools.builder().workingDirectory(project).build(),
            TodoWriteTool.builder().build())
        .build();
}
```

:::

`Workspace`는 파일 및 검색 도구를 프로젝트 디렉터리로 제한합니다.
`ShellTools`의 작업 디렉터리는 명령이 시작되는 위치만 지정할 뿐, 명령이 다른 파일에 접근하는 것까지 방지하지는 않습니다.

::: warning
셸 및 파일 도구를 사용하면 모델이 애플리케이션을 실행하는 머신에서 직접 작업을 수행할 수 있습니다.
[`DockerCliExecBackend`](https://spring-ai-community.github.io/spring-ai-agent-utils/latest/tools/DockerCliExecBackend/)를 사용하여 컨테이너 내부에서 명령을 실행하고, 작업 결과에 사람의 승인이 필요한 도구에는 [도구 호출 확인(Tool Call Confirmation)](../tools/confirmation.md) 적용을 고려하세요.
`ModelGraphAgent`는 아직 도구 호출 확인을 지원하지 않으므로, `requiresConfirmation`으로 표시된 도구도 확인 과정 없이 실행합니다.
:::

요청 간 대화를 유지하려면 `ChatClient`에 [세션 메모리](../memory/session/index.md)를 추가하거나, 에이전트에 [`SessionFeature`](./foundations.md#built-in-features)를 추가하세요.
[코드 에이전트 데모](https://github.com/spring-ai-community/spring-ai-agent-utils/tree/main/examples/code-agent-demo)에서 모든 도구가 포함된 완전한 코딩 어시스턴트 예제를 확인할 수 있습니다.

## 에이전트 스킬 (Agent Skills) {#_agent_skills}

[Agent Skills](https://agentskills.io)는 에이전트가 필요할 때 로드할 수 있도록 지침, 스크립트 및 참조 파일을 패키징하는 오픈 포맷입니다.
스킬은 `SKILL.md` 파일이 포함된 디렉터리입니다. YAML 프론트매터(front matter)의 이름 및 설명과 그 뒤에 이어지는 지침으로 구성됩니다.
스크립트 및 참조 파일도 함께 포함될 수 있습니다.
모델은 이름과 설명만 먼저 확인하며, 작업이 스킬과 일치할 때 해당 스킬을 로드합니다.
[Anthropic API의 스킬](../integrations/models/anthropic/skills-and-web-search.md)과 달리, Agent Utils의 Agent Skills는 모든 모델에서 작동합니다.

```java
ChatClient chatClient = chatClientBuilder
    .defaultTools(SkillsTool.builder()
        .addSkillsDirectory("skills")
        .build())
    .build();
```

`SkillsTool`은 `ToolCallback`을 빌드합니다. `ModelGraphAgent`와 함께 사용할 때는 `toolCallbacks(..)`에 전달하세요.

Agent Skills는 클래스패스(classpath) 및 JAR 의존성에서도 로드할 수 있습니다. 자세한 내용은 [SkillsTool](https://spring-ai-community.github.io/spring-ai-agent-utils/latest/tools/SkillsTool/)을 참조하세요.

## 장기 기억 (Long-Term Memory) {#_long_term_memory}

[세션 메모리](../memory/session/index.md)는 단일 대화를 유지합니다.
`AutoMemoryTools`는 사용자의 선호 사항이나 프로젝트 관련 결정 사항과 같은 대화 간 사실 정보를 디렉터리 내 파일로 보존합니다.
모델은 도구를 사용하여 메모리 파일을 생성, 편집, 삭제하며 무엇을 기억할지 스스로 결정합니다.

`AutoMemoryToolsAdvisor`는 모든 요청에 메모리 도구 및 해당 도구 사용 지침을 추가합니다:

```java
ChatClient chatClient = chatClientBuilder
    .defaultAdvisors(AutoMemoryToolsAdvisor.builder()
        .memoriesRootDirectory("/home/user/.agent/memories")
        .build())
    .build();
```

`AutoDreamService` 및 `AutoDreamAdvisor`는 응답이 반환된 후 백그라운드에서 메모리를 통합(consolidate)합니다.

## 사용자 대상 질문 {#_questions_to_the_user}

`AskUserQuestionTool`을 사용하면 모델이 작업을 진행하는 동안 사용자에게 객관식 질문을 할 수 있습니다(예: 작업을 더 진행하기 전에 두 가지 접근 방식 중 하나를 선택하도록 요청).
애플리케이션은 질문을 표시하고 `QuestionHandler`를 통해 답변을 반환합니다:

```java
AskUserQuestionTool askUserQuestionTool = AskUserQuestionTool.builder()
    .questionHandler(questions -> askTheUser(questions))  // 질문을 키(key)로 하는 답변
    .build();

ChatClient chatClient = chatClientBuilder
    .defaultTools(askUserQuestionTool)
    .build();
```

각 질문에는 헤더와 옵션이 포함되며, 복수 선택을 허용할 수도 있습니다.
`CommandLineQuestionHandler`는 콘솔을 통해 질문을 진행합니다.
자세한 내용은 [AskUserQuestionTool](https://spring-ai-community.github.io/spring-ai-agent-utils/latest/tools/AskUserQuestionTool/)을 참조하세요.

## 루프 중지 및 관찰 {#_stopping_and_observing_the_loop}

`ChatClient`의 [도구 호출 루프(tool calling loop)](../tools/loop.md)는 모델이 최종 답변을 생성할 때까지 실행됩니다.
`InterruptAdvisor`는 루프 내의 모든 모델 요청 전에 신호를 확인하므로, 정지 버튼, 마감 기한 또는 예산 제한 등을 통해 루프를 중지할 수 있습니다:

```java
AtomicBoolean interrupted = new AtomicBoolean();

ChatClient chatClient = chatClientBuilder
    .defaultAdvisors(InterruptAdvisor.builder().interruptSignal(interrupted::get).build())
    .build();
```

신호가 설정되면 호출은 `TurnInterruptedException`을 발생시키며 종료됩니다.

`ToolCallListener`는 모든 도구 호출을 관찰하며, 감사 로그(audit log)를 작성하거나 사용자 인터페이스로 진행 상황을 스트리밍하는 등의 용도로 사용할 수 있습니다.
또한 실패한 도구 호출을 모델에 보고할지, 아니면 예외를 다시 발생(rethrow)시킬지 여부도 결정합니다.

## 예제 {#_examples}

프로젝트의 [예제](https://github.com/spring-ai-community/spring-ai-agent-utils/tree/main/examples)에서 코딩 에이전트, Agent Skills, 장기 기억, 작업 목록, 사용자 대상 질문 등의 샘플 코드를 확인할 수 있습니다.