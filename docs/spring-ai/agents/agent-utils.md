# Spring AI Agent Utils

::: info 社区维护
Spring AI Agent Utils 由社区在 Spring AI 项目之外独立维护，并按其自身的发布计划进行发布。
其[文档](https://spring-ai-community.github.io/spring-ai-agent-utils/latest/)为权威来源，疑问与问题请提交至其[问题跟踪器](https://github.com/spring-ai-community/spring-ai-agent-utils/issues)。
与所有社区项目一样，它不受 Spring AI 支持与安全策略的保护：请参阅[支持与安全](../integrations/community/index.md#community-support)。
:::

[Spring AI Agent Utils](https://spring-ai-community.github.io/spring-ai-agent-utils/latest/) 是一个开箱即用的工具和 Advisor 库，用于使用 Spring AI 构建 Agent。
它将诸如 Claude Code 等编码 Agent 的功能引入 Java 应用程序：

- 文件、代码搜索、Shell 与 Web 工具，以及让模型能够规划并跟踪其工作的任务列表。
- [Agent 技能 (Agent Skills)](#_agent_skills)：仅在任务需要时才由模型加载的指令、脚本和参考文件。
- [向用户提问](#_questions_to_the_user)：模型在工作过程中向用户提出的问题。
- [长期记忆](#_long_term_memory)：跨会话保留事实并在后台进行整合。
- 沙箱化执行，以及[对循环的控制](#_stopping_and_observing_the_loop)：停止运行中的 Agent 并观察每次工具调用。

[极简编码 Agent](#_a_minimal_coding_agent) 仅用几行代码就能将它们组合在一起。

Spring AI 提供了构建 Agent 的基础构件，详见 [Agents](./index.md)。
Agent Utils 基于这些构件构建：其工具是普通的 Spring AI 工具，其 Advisor 是普通的 `ChatClient` Advisor。
Agent Utils 基于 `ChatClient` 构建并完成测试。

## 添加依赖项 {#_add_the_dependency}

导入 BOM（物料清单），然后添加所需的模块。
将 `spring-ai-agent-utils.version` 设置为支持你所用 Spring AI 版本的 Agent Utils 版本，具体参见其[文档](https://spring-ai-community.github.io/spring-ai-agent-utils/latest/)中的列表：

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

| 模块 | 内容 |
| --- | --- |
| `spring-ai-agent-utils` | 工具、Advisor、Agent 技能与长期记忆。 |
| `spring-ai-agent-utils-docker-cli` | 在 Docker 容器中运行 Shell 命令的执行后端。 |

每个 Agent Utils 版本都是针对特定的 Spring AI 版本构建的。

## 提供的功能 {#_what_it_provides}

| 功能 | 类 | 用途 |
| --- | --- | --- |
| 文件与代码搜索 | [`FileSystemTools`](https://spring-ai-community.github.io/spring-ai-agent-utils/latest/tools/FileSystemTools/)、[`GrepTool`](https://spring-ai-community.github.io/spring-ai-agent-utils/latest/tools/GrepTool/)、[`GlobTool`](https://spring-ai-community.github.io/spring-ai-agent-utils/latest/tools/GlobTool/) | 让模型读取、写入和编辑文件，以及查找文件和文本。 |
| Shell | [`ShellTools`](https://spring-ai-community.github.io/spring-ai-agent-utils/latest/tools/ShellTools/) | 让模型运行命令，包括在后台运行。 |
| Web | [`SmartWebFetchTool`](https://spring-ai-community.github.io/spring-ai-agent-utils/latest/tools/SmartWebFetchTool/)、[`BraveWebSearchTool`](https://spring-ai-community.github.io/spring-ai-agent-utils/latest/tools/BraveWebSearchTool/) | 获取并总结网页，以及使用 Brave Search API 进行网络搜索。 |
| 环境上下文 | [`AgentEnvironment`](https://spring-ai-community.github.io/spring-ai-agent-utils/latest/tools/AgentEnvironment/) | 将有关环境以及项目的 Git 状态信息添加到系统提示词中。 |
| 向用户提问 | [`AskUserQuestionTool`](https://spring-ai-community.github.io/spring-ai-agent-utils/latest/tools/AskUserQuestionTool/) | 让模型在工作时向用户提出单选/多选题。 |
| 任务列表 | [`TodoWriteTool`](https://spring-ai-community.github.io/spring-ai-agent-utils/latest/tools/TodoWriteTool/) | 让模型将任务规划为步骤列表并跟踪其进度。 |
| Agent 技能 | [`SkillsTool`](https://spring-ai-community.github.io/spring-ai-agent-utils/latest/tools/SkillsTool/) | 为模型提供仅在任务需要时才加载的指令、脚本和参考文件。 |
| 长期记忆 | [`AutoMemoryTools`](https://spring-ai-community.github.io/spring-ai-agent-utils/latest/tools/AutoMemoryTools/)、[`AutoMemoryToolsAdvisor`](https://spring-ai-community.github.io/spring-ai-agent-utils/latest/tools/AutoMemoryToolsAdvisor/)、[`AutoDreamService`](https://spring-ai-community.github.io/spring-ai-agent-utils/latest/tools/AutoDreamService/)、[`AutoDreamAdvisor`](https://spring-ai-community.github.io/spring-ai-agent-utils/latest/tools/AutoDreamAdvisor/) | 跨会话保留事实，并在后台进行整合。 |
| 沙箱化执行 | [`Workspace`、`ExecBackend`](https://spring-ai-community.github.io/spring-ai-agent-utils/latest/tools/WorkspaceAndExecSPI/)、[`DockerCliExecBackend`](https://spring-ai-community.github.io/spring-ai-agent-utils/latest/tools/DockerCliExecBackend/) | 将文件工具限制在指定目录中，并在容器中运行 Shell 命令。 |
| 循环控制 | [`InterruptAdvisor`](https://spring-ai-community.github.io/spring-ai-agent-utils/latest/tools/InterruptAdvisor/)、[`ToolCallListener`](https://spring-ai-community.github.io/spring-ai-agent-utils/latest/tools/ToolCallListener/) | 停止正在运行的 Agent，并观察每次工具调用。 |

## 极简编码 Agent {#_a_minimal_coding_agent}

以下 Agent 可以搜索、读取和修改单个项目的文件，运行命令，并维护任务列表。
它可以通过 `ChatClient` 或具有相同工具的 [`ModelGraphAgent`](./graph.md#model-graph-agent) 来构建：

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

`Workspace` 将文件和搜索工具限制在项目目录中。
`ShellTools` 的工作目录仅设置命令启动的位置，并不能阻止命令访问其他文件。

::: warning
Shell 和文件工具允许模型在运行应用程序的计算机上执行操作。
请使用 [`DockerCliExecBackend`](https://spring-ai-community.github.io/spring-ai-agent-utils/latest/tools/DockerCliExecBackend/) 在容器中运行命令，对于需要人工审批效果的工具，请考虑使用[工具调用确认](../tools/confirmation.md)。
当前 `ModelGraphAgent` 尚不支持工具调用确认：它会在不询问的情况下直接运行标记为 `requiresConfirmation` 的工具。
:::

要在多个请求之间保持会话，请向 `ChatClient` 添加[会话记忆](../memory/session/index.md)，或向 Agent 添加 [`SessionFeature`](./foundations.md#built-in-features)。
[代码 Agent 演示 (code agent demo)](https://github.com/spring-ai-community/spring-ai-agent-utils/tree/main/examples/code-agent-demo) 是一个包含所有工具的完整编码助手。

## Agent 技能 {#_agent_skills}

[Agent Skills](https://agentskills.io) 是一种开放格式，用于打包指令、脚本和参考文件，以供 Agent 在需要时加载。
一项技能是一个包含 `SKILL.md` 文件的目录：在 YAML front matter 中包含名称和描述，后面跟着指令。
它还可以包含脚本和参考文件。
模型仅能看到名称和描述，并在任务与之匹配时加载该技能。
在 Agent Utils 中，Agent 技能可以与任何模型配合使用，这与 [Anthropic API 的技能](../integrations/models/anthropic/skills-and-web-search.md)不同。

```java
ChatClient chatClient = chatClientBuilder
    .defaultTools(SkillsTool.builder()
        .addSkillsDirectory("skills")
        .build())
    .build();
```

`SkillsTool` 构建了一个 `ToolCallback`：对于 `ModelGraphAgent`，请将其传递给 `toolCallbacks(..)`。

Agent 技能也可以从类路径 (classpath) 和 JAR 依赖项中加载，详见 [SkillsTool](https://spring-ai-community.github.io/spring-ai-agent-utils/latest/tools/SkillsTool/)。

## 长期记忆 {#_long_term_memory}

[会话记忆](../memory/session/index.md)保留单次对话。
`AutoMemoryTools` 跨会话保留事实（例如用户的偏好或关于项目的决策），并将其作为文件保存在目录中。
模型决定要记住什么，并使用工具来创建、编辑和删除记忆文件。

`AutoMemoryToolsAdvisor` 会向每个请求添加记忆工具及其使用说明：

```java
ChatClient chatClient = chatClientBuilder
    .defaultAdvisors(AutoMemoryToolsAdvisor.builder()
        .memoriesRootDirectory("/home/user/.agent/memories")
        .build())
    .build();
```

`AutoDreamService` 和 `AutoDreamAdvisor` 会在返回响应后于后台整合记忆。

## 向用户提问 {#_questions_to_the_user}

`AskUserQuestionTool` 允许模型在工作时向用户提出单选/多选题，例如在继续执行之前在两种方案之间做出选择。
应用程序显示这些问题，并通过 `QuestionHandler` 返回答案：

```java
AskUserQuestionTool askUserQuestionTool = AskUserQuestionTool.builder()
    .questionHandler(questions -> askTheUser(questions))  // the answers, keyed by question
    .build();

ChatClient chatClient = chatClientBuilder
    .defaultTools(askUserQuestionTool)
    .build();
```

每个问题都有标题和选项，并且可以接受多个选项。
`CommandLineQuestionHandler` 会在控制台上提出问题。
详见 [AskUserQuestionTool](https://spring-ai-community.github.io/spring-ai-agent-utils/latest/tools/AskUserQuestionTool/)。

## 停止与观察循环 {#_stopping_and_observing_the_loop}

`ChatClient` 的[工具调用循环](../tools/loop.md)会一直运行，直到模型生成最终答案。
`InterruptAdvisor` 会在循环中的每次模型请求之前检查信号，以便停止按钮、截止时间或预算限制可以终止该循环：

```java
AtomicBoolean interrupted = new AtomicBoolean();

ChatClient chatClient = chatClientBuilder
    .defaultAdvisors(InterruptAdvisor.builder().interruptSignal(interrupted::get).build())
    .build();
```

当设置该信号时，调用将以抛出 `TurnInterruptedException` 结束。

`ToolCallListener` 观察每次工具调用，例如写入审计日志或将进度流式传输至用户界面。
它还决定是将失败的工具调用报告给模型还是重新抛出异常。

## 示例 {#_examples}

该项目的[示例](https://github.com/spring-ai-community/spring-ai-agent-utils/tree/main/examples)包含编码 Agent、Agent 技能、长期记忆、任务列表以及向用户提问。