---
title: "用語集"
---

# 用語集 {#_title}

- **Advisor**

  モデル呼び出しの前後に配置され、リクエストやレスポンスを変更できるインターセプター。
  Advisor は、メモリ、検索（retrieval）、ツール呼び出しなどの繰り返し発生するパターンを実装します。
  [Advisors](../advisors/index.md) を参照してください。

- **Agent**

  通常、タスクが完了するまでループ内でツールを呼び出すことによって、モデルが次に何をすべきかを決定するアプリケーション。
  [Agents](../agents/index.md) を参照してください。

- **Agent harness**

  モデル以外のエージェントにおけるすべての要素。「Agent = Model + Harness」における、ループ、ツール、コンテキストおよびメモリ管理、各呼び出し前後のチェック機能など。
  `ChatClient` をベースに構築されたエージェントではクライアントの Advisor チェーンがそのバックボーンとなり、[`ModelGraphAgent`](../agents/graph.md#model-graph-agent) ではグラフがバックボーンとなります。
  [The Agent Harness](../agents/index.md#agent-harness) を参照してください。

- **ChatClient**

  チャットモデルにプロンプトを送信し、レスポンスを読み取るための Fluent API。
  [ChatClient](../chatclient/index.md) を参照してください。

- **Chat model**

  メッセージのリストを受け取り、レスポンスを生成するモデル。
  [Chat Models](../models/chat.md) を参照してください。

- **Compaction**

  古いメッセージを要約するなどして、長い会話をコンテキストウィンドウに収まるように縮小すること。
  [Compaction](../memory/session/compaction.md) を参照してください。

- **Context window**

  入力と生成される出力の両方を含め、モデルが1回のリクエストで処理できるトークンの最大数。

- **Document**

  メタデータが付与されたコンテンツの一部であり、ベクトルストアに保存および取得される単位。
  [ETL Pipeline](../rag/etl/index.md) を参照してください。

- **Embedding**

  コンテンツの意味を表現する数値のベクトル。類似したコンテンツは類似したベクトルを持ちます。
  [Embedding Models](../models/embeddings.md) を参照してください。

- **ETL pipeline**

  ドキュメントを読み込み、変換して、ベクトルストアに書き込むプロセス。
  [ETL Pipeline](../rag/etl/index.md) を参照してください。

- **Evaluator**

  関連性や事実の正確性などを対象に、モデルのレスポンスをスコアリングするコンポーネント。
  [Evaluators](../evaluation/evaluators.md) を参照してください。

- **Guardrail**

  モデルまたはユーザーに届く前のコンテンツに対するチェック。
  [Guardrails](../resilience/guardrails.md) を参照してください。

- **Metadata filter**

  メタデータが一致するドキュメントのみに類似度検索を制限するポータブルな式。
  [Metadata Filters](../rag/vector-store/filters.md) を参照してください。

- **Model Context Protocol (MCP)**

  AI アプリケーションが標準化された方法で外部ツール、リソース、プロンプトに接続できるようにするオープンプロトコル。
  [Model Context Protocol](../mcp/index.md) を参照してください。

- **Multimodality**

  テキスト、画像、音声、動画など、複数の種類の入力を処理するモデルの能力。
  [Multimodality](../multimodality.md) を参照してください。

- **Prompt**

  モデルに送信される入力。system、user、assistant などのロールを持つ1つ以上のメッセージで構成されます。
  [Prompts and Templates](../prompts/index.md) を参照してください。

- **Prompt template**

  実行時に値が入力されるプレースホルダーを含むプロンプト。
  [Prompts and Templates](../prompts/index.md) を参照してください。

- **Retrieval augmented generation (RAG)**

  独自のデータから関連するコンテンツを取得してプロンプトに追加し、モデルがそれに基づいて回答できるようにする技術（検索拡張生成）。
  [Retrieval Augmented Generation](../rag/index.md) を参照してください。

- **Session**

  イベントの追記専用（append-only）ログとして保持される、1つの会話の保存された記録。
  [Session API](../memory/session/index.md) を参照してください。

- **Structured output**

  フリーテキストとして返されるのではなく、Java の型にマッピングされたモデル出力。
  [Structured Output](../structured-output/index.md) を参照してください。

- **Token**

  モデルがテキストを読み書きする際の単位。
  プロバイダーは制限やコストをトークン単位で測定します。
  [AI Concepts](../concepts.md) を参照してください。

- **Tool calling**

  モデルがアプリケーションに関数の実行と結果の返却を要求するメカニズム。
  [Tool Calling](../tools/index.md) を参照してください。

- **Vector store**

  埋め込み（embedding）を保存し、クエリに最も類似したエントリを検索するデータベース。
  [Vector Store API](../rag/vector-store/index.md) を参照してください。