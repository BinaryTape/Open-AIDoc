---
title: "プロトコル"
---

# プロトコル {#_title}

エージェントが単独で動作することはほとんどありません。
3つのオープンプロトコルによって、エージェントはシステムの他の部分、つまりツール、他のエージェント、および人が作業するエディタやコマンドラインと接続されます。

![エージェントクライアントは複数のエージェントとACPで通信し、エージェント同士はA2Aで通信し、それぞれのMCPサーバーとはMCPで通信する](/spring-ai/spring-ai-agentic-protocols.svg)

| プロトコル | 接続対象 | Spring AI における対応 |
| --- | --- | --- |
| [Model Context Protocol (MCP)](../mcp/index.md) | エージェントとそのツール、リソース、プロンプト。 | Spring AI の一部：プロトコルの両世代に対応する MCP クライアントおよびサーバー。 |
| [Agent2Agent (A2A)](https://a2a-protocol.org/) | エージェントと他のエージェント（構築されているフレームワークや言語を問わない）。 | インキュベーション中：[`Agent<I, O>`](./foundations.md) はリモートの A2A エージェントをエージェントとして呼び出し、`ChatClient` を含む任意のエージェントを A2A エージェントとして公開します。[A2A](#a2a) を参照してください。 |
| [Agent Client Protocol (ACP)](https://agentclientprotocol.com) | エディタまたはコマンドラインクライアントと、それが駆動するエージェント。 | コミュニティプロジェクト：[ACP Spring Boot Autoconfiguration](../integrations/community/index.md#acp) は Spring AI エージェントを ACP サーバーにし、[Spring AI ACP Harness Client](../integrations/community/index.md#acp-harness-client) は Spring アプリケーションから ACP に対応したコーディングエージェントを駆動できるようにします。 |

図中のエージェントは、Spring AI アプリケーションであっても、他のスタックで構築されたエージェントであっても構いません。これらのプロトコルによって、それらの相互連携が可能になります。

## A2A {#a2a}

::: warning インキュベーション中
`Agent<I, O>` およびそれに基づいて構築されたエージェントは、[spring-projects-experimental/spring-ai-agent](https://github.com/spring-projects-experimental/spring-ai-agent) リポジトリでインキュベーション中であり、Spring AI 3.0 の一部となる予定です。
それまでは、独自のスケジュールで `org.springframework.experimental.ai` グループ ID を使用してリリースされます。[依存関係](./foundations.md#dependencies)を参照してください。
それらの API は今後変更される可能性があり、設計に対するフィードバックは [Issue](https://github.com/spring-projects-experimental/spring-ai-agent/issues) にて歓迎しています。
:::

Spring AI は、A2A Java SDK をベースにして、[`Agent<I, O>`](./foundations.md) と A2A エージェントの双方向のマッピングを行います。

### リモートエージェントの呼び出し {#a2a-client}

`spring-ai-agent-a2a-client` モジュールに含まれる `A2ARemoteAgent` は、`AgentCard` のリモートエージェントを、そのカードによって名前と説明が定義された `Agent<I, O>` として公開します。
これはローカルエージェントと並んで、[サブエージェント](./subagents.md)、グラフノード、またはツールとして実行されます。

```java
Agent<Trip, String> planner = A2ARemoteAgent.builder(agentCard)
    .inputType(Trip.class)       // データパートとして送信
    .outputType(String.class)    // タスクのアーティファクトのテキスト
    .build();

Graph<Trip, String> graph = Graph.sequence(AgentNodes.subAgent("plan", planner))
    .then(AgentNodes.subAgent("review", reviewer))
    .build();
```

A2A のタスクは 1 回の実行（run）です。入力を求めるタスクは実行を中断し、実行を再開すると同じタスクに応答が送信されます。これにはトップレベルエージェントでの `CheckpointFeature` が必要です。[Human in the Loop](./foundations.md#human-in-the-loop) を参照してください。

### エージェントの公開 {#a2a-server}

`spring-ai-agent-a2a-server` モジュールに含まれる `ConvertingAgent` および `AgentExecutorAdapter` は、`ChatClientAgent` でラップされた [`ChatClient`](./chat-client.md) を含む任意のエージェントを A2A エージェントとして公開します。

```java
Agent<List<Part<?>>, List<Artifact>> a2aTripPlanner = ConvertingAgent.builder(tripPlanner)  // 任意の Agent<I, O>
    .enable(new CheckpointFeature())                 // 入力を求めるタスクを再開可能にする
    .enable(new SessionFeature(sessionService))      // A2A コンテキスト ID ごとに会話を保持
    .build();

AgentExecutor executor = new AgentExecutorAdapter(a2aTripPlanner);  // A2A SDK のリクエストハンドラーに渡される
```