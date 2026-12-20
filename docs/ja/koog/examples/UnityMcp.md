# Unity + Koog: Kotlinエージェントからゲームを動かす

[:material-github: GitHubで開く](
https://github.com/JetBrains/koog/blob/develop/examples/notebooks/UnityMcp.ipynb
){ .md-button .md-button--primary }
[:material-download: .ipynb をダウンロード](
https://raw.githubusercontent.com/JetBrains/koog/develop/examples/notebooks/UnityMcp.ipynb
){ .md-button }

このノートブックでは、Model Context Protocol (MCP) を使用して、KoogでUnityに対応したAIエージェントを構築する手順を説明します。Unity MCPサーバーに接続し、ツールを検出し、LLMによる計画立案を行い、開いているシーンに対してアクションを実行します。

> 前提条件
> - Unity-MCPサーバープラグインがインストールされたUnityプロジェクト
> - JDK 17以上
> - `OPENAI_API_KEY` 環境変数に設定されたOpenAI APIキー

```kotlin
%useLatestDescriptors
%use koog

```

```kotlin
lateinit var process: Process

```

## 1) OpenAI APIキーの指定 {id="1-provide-your-openai-api-key"}
シークレット情報をノートブックに直接記載しないようにするため、APIキーは `OPENAI_API_KEY` 環境変数から読み込みます。

```kotlin
val token = System.getenv("OPENAI_API_KEY") ?: error("OPENAI_API_KEY environment variable not set")
val executor = simpleOpenAIExecutor(token)
```

## 2) Unityエージェントの設定 {id="2-configure-the-unity-agent"}
Unity用の簡潔なシステムプロンプトとエージェント設定を定義します。

```kotlin
val agentConfig = AIAgentConfig(
    prompt = prompt("cook_agent_system_prompt") {
        system {
            "You are a Unity assistant. You can execute different tasks by interacting with tools from the Unity engine."
        }
    },
    model = OpenAIModels.Chat.GPT4o,
    maxAgentIterations = 1000
)
```

```kotlin

```

## 3) Unity MCPサーバーの起動 {id="3-start-the-unity-mcp-server"}
UnityプロジェクトのディレクトリからUnity MCPサーバーを起動し、stdio経由で接続します。

```kotlin
// https://github.com/IvanMurzak/Unity-MCP
val pathToUnityProject = "path/to/unity/project"
val process = ProcessBuilder(
    "$pathToUnityProject/com.ivanmurzak.unity.mcp.server/bin~/Release/net9.0/com.IvanMurzak.Unity.MCP.Server",
    "60606"
).start()
```

## 4) Koogからの接続とエージェントの実行 {id="4-connect-from-koog-and-run-the-agent"}
Unity MCPサーバーからツールを検出し、小規模な計画優先（plan-first）戦略を構築して、開いているシーンを変更するためのツールのみを使用するエージェントを実行します。

```kotlin
import kotlinx.coroutines.runBlocking

runBlocking {
    // MCPサーバーのツールを使用してToolRegistryを作成
    val toolRegistry = McpToolRegistryProvider.fromTransport(
        transport = McpToolRegistryProvider.defaultStdioTransport(process)
    )

    toolRegistry.tools.forEach {
        println(it.name)
        println(it.descriptor)
    }

    val strategy = strategy<String, String>("unity_interaction") {
        val nodePlanIngredients by nodeLLMRequest(allowToolCalls = false)
        val interactionWithUnity by subgraphWithTask<String, String>(
            // 計画に基づいて作業
            tools = toolRegistry.tools,
        ) { input ->
            "Start interacting with Unity according to the plan: $input"
        }

        edge(
            nodeStart forwardTo nodePlanIngredients transformed {
                "Create detailed plan for " + agentInput + "" +
                    "using the following tools: ${toolRegistry.tools.joinToString("\n") {
                        it.name + "\ndescription:" + it.descriptor
                    }}"
            }
        )
        edge(nodePlanIngredients forwardTo interactionWithUnity onAssistantMessage { true })
        edge(interactionWithUnity forwardTo nodeFinish)
    }

    val agent = AIAgent(
        promptExecutor = executor,
        strategy = strategy,
        agentConfig = agentConfig,
        toolRegistry = toolRegistry,
        installFeatures = {
            install(Tracing)

            install(EventHandler) {
                onAgentStarting { eventContext ->
                    println("OnAgentStarting first (strategy: ${strategy.name})")
                }

                onAgentStarting { eventContext ->
                    println("OnAgentStarting second (strategy: ${strategy.name})")
                }

                onAgentCompleted { eventContext ->
                    println(
                        "OnAgentCompleted (agent id: ${eventContext.agent.id}, result: ${eventContext.result})"
                    )
                }
            }
        }
    )

    val result = agent.run(
        " extend current opened scene for the towerdefence game. " +
            "Add more placements for the towers, change the path for the enemies"
    )

    result
}
```

## 5) MCPプロセスの終了 {id="5-shut-down-the-mcp-process"}
実行の終了時には、必ず外部のUnity MCPサーバープロセスをクリーンアップしてください。

```kotlin
// Unity MCPプロセスを終了
process.destroy()
```