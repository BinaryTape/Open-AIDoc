# Spring AI Agent Utils

::: info 社群維護
Spring AI Agent Utils 由社群在 Spring AI 專案之外獨立維護，並依其自身的排程發佈。
其[官方文件](https://spring-ai-community.github.io/spring-ai-agent-utils/latest/)為權威資訊來源，若有疑問與問題請回報至其 [問題追蹤器 (issue tracker)](https://github.com/spring-ai-community/spring-ai-agent-utils/issues)。
如同所有社群專案，它不受 Spring AI 支援與安全政策涵蓋：請參閱[支援與安全](../integrations/community/index.md#community-support)。
:::

[Spring AI Agent Utils](https://spring-ai-community.github.io/spring-ai-agent-utils/latest/) 是一個立即可用的工具與 Advisor 程式庫，用於搭配 Spring AI 建置 Agent。
它為 Java 應用程式帶來了類似 Claude Code 等編碼 Agent 的強大功能：

- 檔案、程式碼搜尋、Shell 與 Web 工具，以及可讓模型規劃並追蹤其工作的任務清單。
- [Agent Skills](#_agent_skills)：僅在任務需要時，模型才會載入的指示、指令碼與參考檔案。
- [向使用者提問](#_questions_to_the_user)：模型在工作過程中向使用者主動提出的問題。
- [長期記憶](#_long_term_memory)：跨工作階段保留事實，並在背景進行彙整整合。
- 沙盒化執行與[迴圈控制](#_stopping_and_observing_the_loop)：停止正在執行的 Agent 並觀察每次工具呼叫。

[極簡編碼 Agent](#_a_minimal_coding_agent) 僅需幾行程式碼即可將它們組合在一起。

正如 [Agents](./index.md) 中所述，Spring AI 提供了 Agent 的基礎構建區塊。
Agent Utils 則在此基礎上進一步擴展：其工具均為一般的 Spring AI 工具，其 Advisor 也都是標準的 `ChatClient` Advisor。
Agent Utils 專門針對 `ChatClient` 進行建置與測試。

## 新增相依性 {#_add_the_dependency}

匯入物料清單 (BOM)，接著新增您所需的模組。
將 `spring-ai-agent-utils.version` 設定為支援您的 Spring AI 版本的 Agent Utils 發佈版本，如其[文件](https://spring-ai-community.github.io/spring-ai-agent-utils/latest/)中所列：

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

| 模組 | 內容 |
| --- | --- |
| `spring-ai-agent-utils` | 各種工具、Advisor、Agent Skills 以及長期記憶。 |
| `spring-ai-agent-utils-docker-cli` | 在 Docker 容器內執行 Shell 指令的執行後端。 |

每個 Agent Utils 版本都是針對特定 Spring AI 版本建置的。

## 提供的功能 {#_what_it_provides}

| 功能 | 類別 | 用途 |
| --- | --- | --- |
| 檔案與程式碼搜尋 | [`FileSystemTools`](https://spring-ai-community.github.io/spring-ai-agent-utils/latest/tools/FileSystemTools/), [`GrepTool`](https://spring-ai-community.github.io/spring-ai-agent-utils/latest/tools/GrepTool/), [`GlobTool`](https://spring-ai-community.github.io/spring-ai-agent-utils/latest/tools/GlobTool/) | 讓模型讀取、寫入與編輯檔案，以及尋找檔案與文字。 |
| Shell | [`ShellTools`](https://spring-ai-community.github.io/spring-ai-agent-utils/latest/tools/ShellTools/) | 讓模型執行指令，亦支援背景執行。 |
| Web | [`SmartWebFetchTool`](https://spring-ai-community.github.io/spring-ai-agent-utils/latest/tools/SmartWebFetchTool/), [`BraveWebSearchTool`](https://spring-ai-community.github.io/spring-ai-agent-utils/latest/tools/BraveWebSearchTool/) | 擷取並摘要網頁，以及透過 Brave Search API 搜尋網路。 |
| 環境上下文 | [`AgentEnvironment`](https://spring-ai-community.github.io/spring-ai-agent-utils/latest/tools/AgentEnvironment/) | 將環境相關資訊及專案的 Git 狀態新增至系統提示詞 (System Prompt) 中。 |
| 向使用者提問 | [`AskUserQuestionTool`](https://spring-ai-community.github.io/spring-ai-agent-utils/latest/tools/AskUserQuestionTool/) | 讓模型在工作時向使用者提出單選或多選問題。 |
| 任務清單 | [`TodoWriteTool`](https://spring-ai-community.github.io/spring-ai-agent-utils/latest/tools/TodoWriteTool/) | 讓模型將任務規劃為步驟清單並追蹤其進度。 |
| Agent Skills | [`SkillsTool`](https://spring-ai-community.github.io/spring-ai-agent-utils/latest/tools/SkillsTool/) | 提供指示、指令碼與參考檔案給模型，模型僅在任務需要時才會載入。 |
| 長期記憶 | [`AutoMemoryTools`](https://spring-ai-community.github.io/spring-ai-agent-utils/latest/tools/AutoMemoryTools/), [`AutoMemoryToolsAdvisor`](https://spring-ai-community.github.io/spring-ai-agent-utils/latest/tools/AutoMemoryToolsAdvisor/), [`AutoDreamService`](https://spring-ai-community.github.io/spring-ai-agent-utils/latest/tools/AutoDreamService/), [`AutoDreamAdvisor`](https://spring-ai-community.github.io/spring-ai-agent-utils/latest/tools/AutoDreamAdvisor/) | 跨工作階段保留事實，並在背景進行彙整整合。 |
| 沙盒化執行 | [`Workspace`, `ExecBackend`](https://spring-ai-community.github.io/spring-ai-agent-utils/latest/tools/WorkspaceAndExecSPI/), [`DockerCliExecBackend`](https://spring-ai-community.github.io/spring-ai-agent-utils/latest/tools/DockerCliExecBackend/) | 將檔案工具限制在特定目錄內，並在容器中執行 Shell 指令。 |
| 迴圈控制 | [`InterruptAdvisor`](https://spring-ai-community.github.io/spring-ai-agent-utils/latest/tools/InterruptAdvisor/), [`ToolCallListener`](https://spring-ai-community.github.io/spring-ai-agent-utils/latest/tools/ToolCallListener/) | 停止正在執行的 Agent，並監聽每次工具呼叫。 |

## 極簡編碼 Agent {#_a_minimal_coding_agent}

以下 Agent 可以搜尋、讀取與修改單一專案的檔案、執行指令，並維護任務清單。
它可以透過 `ChatClient` 或 [`ModelGraphAgent`](./graph.md#model-graph-agent) 來建置，兩者使用相同的工具：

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

`Workspace` 將檔案與搜尋工具限制在專案目錄內。
`ShellTools` 的工作目錄僅設定指令啟動的位置，並不能阻止指令存取其他檔案。

::: warning 警告
Shell 與檔案工具允許模型在執行應用程式的機器上進行操作。
請使用 [`DockerCliExecBackend`](https://spring-ai-community.github.io/spring-ai-agent-utils/latest/tools/DockerCliExecBackend/) 在容器中執行指令，並考慮對需要人工核准影響的工具使用[工具呼叫確認](../tools/confirmation.md)。
`ModelGraphAgent` 目前尚未支援工具呼叫確認：它會直接執行標記為 `requiresConfirmation` 的工具而不會詢問。
:::

若要跨請求保留對話，請在 `ChatClient` 中加入[工作階段記憶體](../memory/session/index.md)，或為 Agent 加入 [`SessionFeature`](./foundations.md#built-in-features)。
[程式碼 Agent 示範 (code agent demo)](https://github.com/spring-ai-community/spring-ai-agent-utils/tree/main/examples/code-agent-demo) 是一個包含所有工具的完整編碼小幫手。

## Agent Skills {#_agent_skills}

[Agent Skills](https://agentskills.io) 是一種開放格式，用於打包 Agent 在需要時才載入的指示、指令碼與參考檔案。
一個 Skill 是一個包含 `SKILL.md` 檔案的目錄：在 YAML Frontmatter 中包含名稱與描述，後隨具體指示。
它還可以包含指令碼與參考檔案。
模型僅會看到名稱與描述，並在任務相符時載入該 Skill。
在 Agent Utils 中，Agent Skills 適用於任何模型，這與 [Anthropic API 的 Skills](../integrations/models/anthropic/skills-and-web-search.md) 不同。

```java
ChatClient chatClient = chatClientBuilder
    .defaultTools(SkillsTool.builder()
        .addSkillsDirectory("skills")
        .build())
    .build();
```

`SkillsTool` 會建置一個 `ToolCallback`：若使用 `ModelGraphAgent`，請將其傳遞給 `toolCallbacks(..)`。

Agent Skills 也可以從類別路徑 (classpath) 與 JAR 相依項中載入，請參閱 [SkillsTool](https://spring-ai-community.github.io/spring-ai-agent-utils/latest/tools/SkillsTool/)。

## 長期記憶 {#_long_term_memory}

[工作階段記憶體](../memory/session/index.md)用於保留單次對話。
`AutoMemoryTools` 則以目錄中的檔案形式，跨工作階段保留事實，例如使用者的偏好或關於專案的決策。
模型決定要記住什麼內容，並使用工具來建立、編輯與刪除記憶檔案。

`AutoMemoryToolsAdvisor` 會在每個請求中新增記憶工具以及使用這些工具的指示：

```java
ChatClient chatClient = chatClientBuilder
    .defaultAdvisors(AutoMemoryToolsAdvisor.builder()
        .memoriesRootDirectory("/home/user/.agent/memories")
        .build())
    .build();
```

`AutoDreamService` 與 `AutoDreamAdvisor` 會在回傳回應後，於背景整理彙總這些記憶。

## 向使用者提問 {#_questions_to_the_user}

`AskUserQuestionTool` 允許模型在工作時向使用者提出單選或多選問題，例如在繼續深入之前在兩種方法之間做出選擇。
應用程式透過 `QuestionHandler` 顯示問題並傳回答案：

```java
AskUserQuestionTool askUserQuestionTool = AskUserQuestionTool.builder()
    .questionHandler(questions -> askTheUser(questions))  // 答案，以問題為鍵 (key)
    .build();

ChatClient chatClient = chatClientBuilder
    .defaultTools(askUserQuestionTool)
    .build();
```

每個問題都有標題與選項，並且可以接受選取多個選項。
`CommandLineQuestionHandler` 可以在主控台提出問題。
請參閱 [AskUserQuestionTool](https://spring-ai-community.github.io/spring-ai-agent-utils/latest/tools/AskUserQuestionTool/)。

## 停止與監聽迴圈 {#_stopping_and_observing_the_loop}

`ChatClient` 的[工具呼叫迴圈](../tools/loop.md)會持續執行，直到模型產出最終答案為止。
`InterruptAdvisor` 會在迴圈中每次向模型發送請求前檢查訊號，因此可透過停止按鈕、逾時時限或預算限制來結束它：

```java
AtomicBoolean interrupted = new AtomicBoolean();

ChatClient chatClient = chatClientBuilder
    .defaultAdvisors(InterruptAdvisor.builder().interruptSignal(interrupted::get).build())
    .build();
```

當訊號被觸發設定時，呼叫將以拋出 `TurnInterruptedException` 結束。

`ToolCallListener` 可監聽每次工具呼叫，例如用於寫入稽核記錄或將進度串流傳輸至使用者介面。
它還決定了失敗的工具呼叫是回報給模型還是重新拋出。

## 範例 {#_examples}

此專案的[範例](https://github.com/spring-ai-community/spring-ai-agent-utils/tree/main/examples)包含編碼 Agent、Agent Skills、長期記憶、任務清單以及向使用者提問。