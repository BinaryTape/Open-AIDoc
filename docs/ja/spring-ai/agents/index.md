---
title: "エージェント"
---

# エージェント {#_title}

<style>@media (max-width: 640px) { .doc .imageblock.agent-loop { float: none; } }</style>

<a id="agentic-loop"></a>

![エージェントのループ: LLM が推論および計画し、ツールが環境に対して動作し、メモリがコンテキストを保持し、目標が達成されるとループが終了します](/spring-ai/agent-loop.svg)

エージェントとは、モデルが次に何をすべきかを決定するアプリケーションです。ツールを呼び出し、結果を読み取り、タスクが完了するまで処理を継続します。
[Simon Willison の定義](https://simonwillison.net/2025/Sep/18/agents/)では、LLM エージェントは目標を達成するためにツールをループで実行します。

ループの各ステップでは、コンテキストを組み立て、モデルにアクションを選択させ、結果を観察し、次のステップのためのコンテキストを組み立てます。
Spring AI では、頭脳が[チャットモデル](../models/chat.md)、身体がその[ツール](../tools/index.md)および [MCP ツール](../tools/mcp.md)であり、[セッションメモリ](../memory/session/index.md)がリクエスト間でコンテキストを保持します。

<div style="clear: both"></div>

Spring AI はエージェントを構築するための 2 つの方法を提供しており、これらは同じモデル、ツール、MCP クライアント、セッションメモリを共有し、連携して動作します。

- Spring AI の安定した Fluent API である [`ChatClient`](../chatclient/index.md): そのツール呼び出しループと Advisor がエージェントを構成します。[ChatClient によるエージェント](./chat-client.md)を参照してください。
- あらゆる種類のエージェントに対応する型安全な抽象化である `Agent<I, O>`（インキュベーション中、Spring AI 3.0 で計画）: `ModelGraphAgent` はエージェントをグラフとして構築し、`GraphAgent` はエージェントを合成します。[`Agent<I, O>`](./foundations.md) を参照してください。

## エージェントハーネス {#agent-harness}

モデル単体ではテキストを予測するだけです。
それをエージェントに変えるのが、その周囲にある*ハーネス（harness）*です。LangChain の [The Anatomy of an Agent Harness](https://www.langchain.com/blog/the-anatomy-of-an-agent-harness) の言葉を借りれば、「モデル自体ではないすべてのコード、設定、実行ロジック」です。
要約すると、エージェント = モデル + ハーネス です。
ハーネスはループを実行し、モデルにツールを提供し、そのコンテキストとメモリを管理し、入出力をチェックし、何が起きたかを記録します。

Spring AI では、`ChatClient` または `ModelGraphAgent` のいずれかを使用してエージェントのハーネスを構築できます。

|  | `ChatClient` | `ModelGraphAgent` |
| --- | --- | --- |
| ステータス | 安定版（Stable）。 | インキュベーション中（Incubating）、Spring AI 3.0 で計画。 |
| ハーネス | モデルによって駆動される[ツール呼び出しループ](../tools/loop.md)を囲む、クライアントの [Advisor チェーン](../advisors/index.md)。 | モデル呼び出しとツール実行の各々がステップとなり、決定論的なステップや人間による一時停止と並ぶグラフ。 |
| 入出力 | 入力としてのプロンプト、およびテキストまたは型付けされた[構造化出力](../structured-output/index.md)。 | Java レコードや Kotlin のデータクラスのような型付けされた入力と出力（グラフのステップ間を含む）。 |
| 拡張方法 | Advisor。 | グラフのノード、および[機能（features）](./foundations.md#features)。 |
| 耐久性 | [セッションメモリ](../memory/session/index.md)がツール呼び出しを含む会話を保持します。[ツール呼び出しの確認](../tools/confirmation.md)のための停止はセッションに保持され、コミュニティの [Session Extensions](../integrations/community/index.md#session-extensions) のターン Advisor により、永続化セッションリポジトリによる再起動後も含め、任意のインスタンスで再開されます。クラッシュした呼び出しは再開されません。 | [`CheckpointFeature`](./foundations.md#built-in-features) を使用すると、人間による確認のために一時停止した、またはクラッシュした実行は、同一の run id で再度実行された際に最後に完了したステップの後から再開されます（永続的なチェックポイントストアによる再起動後も同様）。 |
| 選択の目安 | アシスタントからコーディングエージェントまで、[ガードレール](../resilience/guardrails.md)のような Advisor や[ツール呼び出しの確認](../tools/confirmation.md)によって拡張された、モデルによってループが駆動されるエージェント向け。 | ステップを制御したいエージェント向け: 必須の最初のステップ、最終回答のチェック、アクションを承認する人間、または各ステージに応じた異なるプロンプトなど。 |
| 詳細情報 | [ChatClient によるエージェント](./chat-client.md) | [グラフとしてのエージェント](./graph.md) |

`ChatClient` は `Agent<I, O>` に置き換えられるわけではありません。エージェントを構築する安定した方法であり続け、`ChatClientAgent` は他のエージェントと合成できるようにそれを `Agent<I, O>` として公開します。
コミュニティによる [Spring AI Agent Utils](./agent-utils.md) ライブラリは、ファイル、シェル、Agent Skills ツールなどの構築済みツールや、`ChatClient` 向けの Advisor を追加します。

## エージェントの合成 {#composing-agents}

エージェントはタスクの一部をサブエージェントに委譲できます。サブエージェントは独自のモデル、ツール、指示を使って動作し、その出力を返します。

- `GraphAgent` は、`ChatClientAgent` でラップされた `ChatClient` の後に `ModelGraphAgent` が続くように、グラフのステップとしてサブエージェントを実行します。ステップの順序が決定的であり、各ステップが型付けされているため、事前にステップが分かっている場合に適しています。[GraphAgent](./subagents.md#graph-agent) を参照してください。
- モデルがいつ委譲するかを決定する場合、`ChatClient` や `ModelGraphAgent` から任意の `Agent<I, O>` をツールとして呼び出すこともできます。[ツールとしてのエージェント](./subagents.md#subagents-as-tools)を参照してください。

エージェントは、オープンプロトコルを通じて他のフレームワークや言語で構築されたエージェントとも連携します。ツール用には MCP、他のエージェント用には A2A、それらを駆動するエディタやコマンドラインクライアント用には ACP を使用します。[プロトコル](./protocols.md)を参照してください。

## ワークフローパターンの例 {#workflow-pattern-examples}

Anthropic の [Building Effective Agents](https://www.anthropic.com/research/building-effective-agents) では、5 つのワークフローパターン（チェーン、ルーティング、並列化、オーケストレーター・ワーカー、エバリュエーター・オプティマイザー）が説明されています。
[ワークフローパターンの例](./patterns.md)では、`ChatClient` を使用してこれらのそれぞれを適用する方法を示しています。
これらの例はパターンを学習するための出発点であり、コードは [spring-ai-examples](https://github.com/spring-projects/spring-ai-examples/tree/main/agentic-patterns) リポジトリにあります。アプリケーションに追加するライブラリではありません。

## 本セクションの内容 {#in-this-section}

- [ChatClient によるエージェント](./chat-client.md)
- [Agent&lt;I, O&gt; (インキュベーション中)](./foundations.md)
- [グラフとしてのエージェント](./graph.md)
- [サブエージェント](./subagents.md)
- [プロトコル](./protocols.md)
- [Agent Utils (コミュニティ)](./agent-utils.md)
- [ワークフローパターンの例](./patterns.md)

## ワークショップ {#_workshops}

AWS は Spring AI を使用して段階的にエージェントを構築する 2 つのワークショップを管理しており、そのうち 1 つは Amazon Bedrock AgentCore を使用しています。
これらは他のワークショップとともに、[サンプルとワークショップ](../resources/samples.md#_workshops)に一覧表示されています。