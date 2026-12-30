# Spring AI Agent Utils

::: info コミュニティ管理
Spring AI Agent Utils は、Spring AI プロジェクト外でコミュニティによって管理されており、独自のスケジュールでリリースされています。
正確な情報については[公式ドキュメント](https://spring-ai-community.github.io/spring-ai-agent-utils/latest/)を参照してください。質問や問題の報告は[イシュートラッカー](https://github.com/spring-ai-community/spring-ai-agent-utils/issues)で行われています。
すべてのコミュニティプロジェクトと同様に、Spring AI のサポートおよびセキュリティポリシーの対象外です。[サポートとセキュリティ](../integrations/community/index.md#community-support)を参照してください。
:::

[Spring AI Agent Utils](https://spring-ai-community.github.io/spring-ai-agent-utils/latest/) は、Spring AI を使用してエージェントを構築するための既成ツールおよびアドバイザーのライブラリです。
Claude Code などのコーディングエージェントの機能を Java アプリケーションにもたらします。

- ファイル操作、コード検索、シェルおよび Web ツール、ならびにモデルが作業を計画および追跡できるようにするタスクリスト。
- [Agent Skills](#_agent_skills): タスクで必要になった場合にのみモデルが読み込む指示、スクリプト、参照ファイル。
- [ユーザーへの質問](#_questions_to_the_user): モデルが作業中にユーザーに問いかける機能。
- [長期メモリ](#_long_term_memory): 会話をまたいでファクトを保持し、バックグラウンドでそれらを統合する機能。
- サンドボックス化された実行環境、および[ループの制御](#_stopping_and_observing_the_loop): 実行中のエージェントの停止と各ツール呼び出しの監視。

[最小限のコーディングエージェント](#_a_minimal_coding_agent)では、これらをわずか数行で組み合わせます。

Spring AI は、[エージェント](./index.md)で説明されているように、エージェントの構成要素を提供します。
Agent Utils はこれらを基盤として構築されています。そのツールは通常の Spring AI ツールであり、アドバイザーは通常の `ChatClient` アドバイザーです。
Agent Utils は `ChatClient` とともに構築およびテストされています。

## 依存関係の追加 {#_add_the_dependency}

BOM（Bill of Materials）をインポートし、必要なモジュールを追加します。
[ドキュメント](https://spring-ai-community.github.io/spring-ai-agent-utils/latest/)に記載されているとおり、使用している Spring AI バージョンをサポートする Agent Utils リリースを `spring-ai-agent-utils.version` に設定します。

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

| モジュール | 内容 |
| --- | --- |
| `spring-ai-agent-utils` | ツール、アドバイザー、Agent Skills、および長期メモリ。 |
| `spring-ai-agent-utils-docker-cli` | Docker コンテナ内でシェルコマンドを実行する実行バックエンド。 |

Agent Utils の各リリースは、特定の Spring AI バージョンに対してビルドされています。

## 提供される機能 {#_what_it_provides}

| 機能 | クラス | 用途 |
| --- | --- | --- |
| ファイルおよびコード検索 | [`FileSystemTools`](https://spring-ai-community.github.io/spring-ai-agent-utils/latest/tools/FileSystemTools/), [`GrepTool`](https://spring-ai-community.github.io/spring-ai-agent-utils/latest/tools/GrepTool/), [`GlobTool`](https://spring-ai-community.github.io/spring-ai-agent-utils/latest/tools/GlobTool/) | モデルによるファイルの読み書き、編集、ならびにファイルおよびテキストの検索を可能にします。 |
| シェル | [`ShellTools`](https://spring-ai-community.github.io/spring-ai-agent-utils/latest/tools/ShellTools/) | モデルによるコマンドの実行（バックグラウンド実行を含む）を可能にします。 |
| Web | [`SmartWebFetchTool`](https://spring-ai-community.github.io/spring-ai-agent-utils/latest/tools/SmartWebFetchTool/), [`BraveWebSearchTool`](https://spring-ai-community.github.io/spring-ai-agent-utils/latest/tools/BraveWebSearchTool/) | Web ページの取得と要約、および Brave Search API を使用した Web 検索を行います。 |
| 環境コンテキスト | [`AgentEnvironment`](https://spring-ai-community.github.io/spring-ai-agent-utils/latest/tools/AgentEnvironment/) | 環境やプロジェクトの Git ステータスに関する情報をシステムプロンプトに追加します。 |
| ユーザーへの質問 | [`AskUserQuestionTool`](https://spring-ai-community.github.io/spring-ai-agent-utils/latest/tools/AskUserQuestionTool/) | モデルが作業中にユーザーへ選択式の質問を行えるようにします。 |
| タスクリスト | [`TodoWriteTool`](https://spring-ai-community.github.io/spring-ai-agent-utils/latest/tools/TodoWriteTool/) | モデルがタスクを一連のステップとして計画し、進捗を追跡できるようにします。 |
| Agent Skills | [`SkillsTool`](https://spring-ai-community.github.io/spring-ai-agent-utils/latest/tools/SkillsTool/) | タスクで必要になった場合にのみモデルが読み込む指示、スクリプト、参照ファイルを提供します。 |
| 長期メモリ | [`AutoMemoryTools`](https://spring-ai-community.github.io/spring-ai-agent-utils/latest/tools/AutoMemoryTools/), [`AutoMemoryToolsAdvisor`](https://spring-ai-community.github.io/spring-ai-agent-utils/latest/tools/AutoMemoryToolsAdvisor/), [`AutoDreamService`](https://spring-ai-community.github.io/spring-ai-agent-utils/latest/tools/AutoDreamService/), [`AutoDreamAdvisor`](https://spring-ai-community.github.io/spring-ai-agent-utils/latest/tools/AutoDreamAdvisor/) | 会話をまたいでファクトを保持し、バックグラウンドでそれらを統合します。 |
| サンドボックス化された実行 | [`Workspace`, `ExecBackend`](https://spring-ai-community.github.io/spring-ai-agent-utils/latest/tools/WorkspaceAndExecSPI/), [`DockerCliExecBackend`](https://spring-ai-community.github.io/spring-ai-agent-utils/latest/tools/DockerCliExecBackend/) | ファイルツールを特定ディレクトリに制限し、コンテナ内でシェルコマンドを実行します。 |
| ループ制御 | [`InterruptAdvisor`](https://spring-ai-community.github.io/spring-ai-agent-utils/latest/tools/InterruptAdvisor/), [`ToolCallListener`](https://spring-ai-community.github.io/spring-ai-agent-utils/latest/tools/ToolCallListener/) | 実行中のエージェントを停止し、すべてのツール呼び出しを監視します。 |

## 最小限のコーディングエージェント {#_a_minimal_coding_agent}

以下のエージェントは、1 つのプロジェクトのファイルを検索、読み取り、変更し、コマンドを実行して、タスクリストを維持できます。
同じツールを使用して、`ChatClient` または [`ModelGraphAgent`](./graph.md#model-graph-agent) で構築されます。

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

`Workspace` は、ファイルツールおよび検索ツールをプロジェクトディレクトリ内に制限します。
`ShellTools` の作業ディレクトリはコマンドが開始される場所を設定するだけであり、コマンドが他のファイルにアクセスすることを防ぐわけではありません。

::: warning
シェルツールおよびファイルツールを使用すると、モデルはアプリケーションを実行しているマシン上で操作を行うことができます。
[`DockerCliExecBackend`](https://spring-ai-community.github.io/spring-ai-agent-utils/latest/tools/DockerCliExecBackend/) を使用してコンテナ内でコマンドを実行し、人による承認が必要な影響を及ぼすツールについては[ツール呼び出しの確認](../tools/confirmation.md)の利用を検討してください。
`ModelGraphAgent` はまだツール呼び出しの確認をサポートしておらず、確認を求めずに `requiresConfirmation` とマークされたツールを実行します。
:::

リクエスト間で会話を維持するには、`ChatClient` に[セッションメモリ](../memory/session/index.md)を追加するか、エージェントに [`SessionFeature`](./foundations.md#built-in-features) を追加します。
[コードエージェントデモ](https://github.com/spring-ai-community/spring-ai-agent-utils/tree/main/examples/code-agent-demo)は、すべてのツールを備えた完全なコーディングアシスタントです。

## Agent Skills {#_agent_skills}

[Agent Skills](https://agentskills.io) は、エージェントが必要なときに読み込む指示、スクリプト、参照ファイルをパッケージ化するためのオープンフォーマットです。
スキルは `SKILL.md` ファイルを含むディレクトリであり、YAML フロントマターに名前と説明が記述され、その後に指示が続きます。
また、スクリプトや参照ファイルを含めることもできます。
モデルには名前と説明のみが表示され、タスクが一致したときにスキルが読み込まれます。
Agent Utils では、[Anthropic API のスキル](../integrations/models/anthropic/skills-and-web-search.md)とは異なり、Agent Skills はあらゆるモデルで動作します。

```java
ChatClient chatClient = chatClientBuilder
    .defaultTools(SkillsTool.builder()
        .addSkillsDirectory("skills")
        .build())
    .build();
```

`SkillsTool` は `ToolCallback` を構築します。`ModelGraphAgent` の場合は `toolCallbacks(..)` に渡します。

Agent Skills はクラスパスや JAR 依存関係から読み込むこともできます。[SkillsTool](https://spring-ai-community.github.io/spring-ai-agent-utils/latest/tools/SkillsTool/) を参照してください。

## 長期メモリ {#_long_term_memory}

[セッションメモリ](../memory/session/index.md)は 1 回の会話を保持します。
`AutoMemoryTools` は、ユーザーの好みやプロジェクトに関する決定事項などのファクトを、ディレクトリ内のファイルとして会話をまたいで保持します。
モデルは、メモリファイルの作成、編集、削除を行うツールを使用して、何を記憶するかを決定します。

`AutoMemoryToolsAdvisor` は、すべてのリクエストにメモリツールとそれらを使用するための指示を追加します。

```java
ChatClient chatClient = chatClientBuilder
    .defaultAdvisors(AutoMemoryToolsAdvisor.builder()
        .memoriesRootDirectory("/home/user/.agent/memories")
        .build())
    .build();
```

`AutoDreamService` と `AutoDreamAdvisor` は、レスポンスが返された後にバックグラウンドでメモリを統合します。

## ユーザーへの質問 {#_questions_to_the_user}

`AskUserQuestionTool` を使用すると、モデルが作業中にユーザーへ選択式の質問を行えるようになります。たとえば、作業を進める前に 2 つのアプローチのどちらかを選択してもらう場合などです。
アプリケーションは質問を表示し、`QuestionHandler` を使用して回答を返します。

```java
AskUserQuestionTool askUserQuestionTool = AskUserQuestionTool.builder()
    .questionHandler(questions -> askTheUser(questions))  // 質問をキーとする回答
    .build();

ChatClient chatClient = chatClientBuilder
    .defaultTools(askUserQuestionTool)
    .build();
```

各質問にはヘッダーと選択肢があり、複数の選択肢を受け入れることができます。
`CommandLineQuestionHandler` はコンソール上で質問を行います。
詳細については [AskUserQuestionTool](https://spring-ai-community.github.io/spring-ai-agent-utils/latest/tools/AskUserQuestionTool/) を参照してください。

## ループの停止と監視 {#_stopping_and_observing_the_loop}

`ChatClient` の[ツール呼び出しループ](../tools/loop.md)は、モデルが最終回答を生成するまで実行されます。
`InterruptAdvisor` は、ループ内のモデルリクエストごとに事前にシグナルをチェックするため、停止ボタン、期限、予算などによってループを終了させることができます。

```java
AtomicBoolean interrupted = new AtomicBoolean();

ChatClient chatClient = chatClientBuilder
    .defaultAdvisors(InterruptAdvisor.builder().interruptSignal(interrupted::get).build())
    .build();
```

シグナルがセットされると、呼び出しは `TurnInterruptedException` で終了します。

`ToolCallListener` は、監査ログの書き込みやユーザーインターフェースへの進捗状況のストリーミングなどの目的で、すべてのツール呼び出しを監視します。
また、失敗したツール呼び出しをモデルに報告するか再スローするかを決定します。

## サンプル {#_examples}

プロジェクトの[サンプル](https://github.com/spring-ai-community/spring-ai-agent-utils/tree/main/examples)には、コーディングエージェント、Agent Skills、長期メモリ、タスクリスト、ユーザーへの質問などが含まれています。