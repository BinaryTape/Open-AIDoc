---
status: beta
---

# A2A 0.3 からの移行

--8<-- "versioning-snippets.md:beta"

Koog は A2A プロトコルの2つのバージョンをサポートしています。
現在の SDK はプロトコルバージョン 1.0 を実装しています。
プロトコルバージョン 0.3 を実装する以前の SDK は非推奨（deprecated）となり、独立したアーティファクトおよびパッケージとして凍結されたコピーの状態で保持されています。
そのドキュメントは [A2A 0.3 SDK](v0_3/index.md) セクションにあります。

このページでは、以下の3つの状況について説明します：

* [当面は 0.3 を使い続ける](#keep-03-for-now): 0.3 SDK をそのまま使用し、アーティファクトとインポートのみを更新します。
* [1.0 へ移行する](#move-to-10): 現在の SDK 向けにコードを書き換えます。
* [移行期間中に両方のバージョンを並行稼働させる](#run-both-versions-during-a-transition): 1つのアプリケーションから両バージョンのエージェントを提供または呼び出します。

## 当面は 0.3 を使い続ける {id="keep-03-for-now"}

0.3 SDK は、アーティファクト ID とパッケージが新しくなっただけで、中身は以前と同じコードです。
動作およびワイヤフォーマットに変更はありません。
非推奨となっており、新機能の追加は行われません。

### アーティファクト {id="artifacts"}

0.3 SDK のすべての `a2a-*` および `agents-features-a2a-*` アーティファクトには、`v0_3` という中間文字列（infix）が追加されました。
`a2a-*` および `agents-features-a2a-*` の ID は現在の SDK のものとなり、他の Koog モジュールと同じバージョンが適用されます。

| 0.3 のアーティファクト                         | 現在 (1.0) のアーティファクト         |
|---------------------------------------------|---------------------------------------|
| `a2a-v0_3-core`                             | `a2a-core`                            |
| `a2a-v0_3-client`                           | `a2a-client`                          |
| `a2a-v0_3-server`                           | `a2a-server`                          |
| `a2a-v0_3-transport-core-jsonrpc`           | `a2a-transport-core-jsonrpc`          |
| `a2a-v0_3-transport-client-jsonrpc-http`    | `a2a-transport-client-jsonrpc-http`   |
| `a2a-v0_3-transport-server-jsonrpc-http`    | `a2a-transport-server-jsonrpc-http`   |
| `agents-features-a2a-v0_3-core`             | `agents-features-a2a-core`            |
| `agents-features-a2a-v0_3-client`           | `agents-features-a2a-client`          |
| `agents-features-a2a-v0_3-server`           | `agents-features-a2a-server`          |

たとえば、0.3 のサーバーを使い続けるには、依存関係を以下のように変更します：

```kotlin
dependencies {
    // 変更前: ai.koog:a2a-server および ai.koog:a2a-transport-server-jsonrpc-http
    implementation("ai.koog:a2a-v0_3-server:$koogVersion")
    implementation("ai.koog:a2a-v0_3-transport-server-jsonrpc-http:$koogVersion")
}
```

<!--- CLEAR -->

### パッケージ {id="packages"}

パッケージには `v0_3` セグメントが追加されました。クラス名や関数名に変更はありません。

| 0.3 のパッケージプレフィックス             | 置き換え元                        |
|-------------------------------------------|-----------------------------------|
| `ai.koog.a2a.v0_3`                        | `ai.koog.a2a`                     |
| `ai.koog.agents.a2a.v0_3`                 | `ai.koog.agents.a2a`              |

たとえば、`ai.koog.a2a.server.A2AServer` は `ai.koog.a2a.v0_3.server.A2AServer` になり、
`ai.koog.agents.a2a.server.feature.A2AAgentServer` は
`ai.koog.agents.a2a.v0_3.server.feature.A2AAgentServer` になりました。
インポートを更新すれば、コードは以前と同様にコンパイルされます。

### 非推奨警告 (Deprecation warnings) {id="deprecation-warnings"}

0.3 モジュールのすべての公開宣言（public declarations）には、警告レベルの `@Deprecated` アノテーションと "The Koog A2A 0.3 SDK is deprecated. Migrate to the A2A 1.0 SDK in ai.koog.a2a." というメッセージが付与されています。
1.0 の API は 0.3 API の単なるリネームではないため、このアノテーションには `ReplaceWith` は設定されていません。
違いについては [1.0 へ移行する](#move-to-10) を参照してください。

ビルド設定で警告をエラーとして扱っている場合は、移行するまで非推奨警告を抑制してください。
0.3 のクラスの `import` にも警告が発生しますが、関数に付与した `@Suppress("DEPRECATION")` ではそれをカバーできません。
このアノテーションは、それが付与されている宣言内の使用箇所しかカバーしないためです。
ファイル全体に対して警告を抑制するには、インポートもカバーする `@file:Suppress("DEPRECATION")` を使用します。
これは `package` 行の前に記述してください：

```kotlin
@file:Suppress("DEPRECATION")

package com.example.agents

import ai.koog.a2a.v0_3.client.UrlAgentCardResolver

val resolver = UrlAgentCardResolver("http://localhost:8080")
```
<!--- KNIT example-agent-to-agent-migration-suppress-own-package-01.kt -->

また、0.3 モジュール自体が使用しているコンパイラオプション `-Xwarning-level=DEPRECATION:disabled` を使用して、モジュール全体で警告を無効にすることもできます。

### メッセージメタデータキーと機能ストレージキー {id="message-metadata-key-and-feature-storage-keys"}

1つのクラスパス上で 1.0 モジュールと衝突しないように、0.3 の機能モジュールにおけるいくつかの永続化名が変更されました：

| 名前                                     | 0.3 の値                           | 1.0 の値                         |
|------------------------------------------|------------------------------------|----------------------------------|
| Koog メッセージのメタデータ内の `MessageA2AMetadata` のキー (`MESSAGE_A2A_METADATA_KEY`) | `a2a_0_3_metadata` | `a2a_metadata` |
| `A2AAgentServer` 機能のストレージキー      | `agents-features-a2a-v0_3-server`  | `agents-features-a2a-server`     |
| `A2AAgentClient` 機能のストレージキー      | `agents-features-a2a-v0_3-client`  | `agents-features-a2a-client`     |

メタデータキーは、データベース内のチャット履歴など、A2A メッセージから変換された Koog メッセージを永続化する場合に関係します：

* 0.3 の機能は `a2a_0_3_metadata` のみを読み書きします。
  以前のキー `a2a_metadata` の下に保存されていたメッセージには、0.3 の機能にとっての A2A メタデータが存在しないことになります。
  `getA2AMetadata()` は `null` を返し、`toA2AMessage()` はそのメッセージに新しいランダムな `messageId` を割り当て、`contextId`、`taskId`、`referenceTaskIds`、`extensions`、`metadata` は含まれません。
  メタデータを保持するには、保存されているメッセージ内の古いキーの値を新しいキーにコピーしてください。
* 1.0 の機能は `a2a_metadata` のみを読み書きします。
  1.0 の `MessageA2AMetadata` は 0.3 のものと同じフィールドに加えて、オプションのフィールド `parts` を1つ持っているため、再配置前に 0.3 SDK によって `a2a_metadata` の下に書き込まれた JSON は変更なしでデコードできます。
  `a2a_0_3_metadata` の下にある JSON は 1.0 の機能からは無視されるため、保存されたメッセージを 1.0 に移行する際にキー名を変更してください。

機能ストレージキーは、エージェントパイプラインの内部名です。
これらは、同じエージェントに両方のバージョンの機能をインストールする場合にのみ関係します（キーが異なるためインストール自体は可能です）。

### サンプル {id="examples"}

0.3 のサンプルは、A2A サンプルの
[`v0_3` ディレクトリ](https://github.com/JetBrains/koog/tree/develop/examples/simple-examples/src/main/kotlin/ai/koog/agents/example/a2a/v0_3)
にあります。
それらの Gradle 実行タスクには `V0_3` サフィックスが付いています：

* `runExampleSimpleJokeAgentServerV0_3` および `runExampleSimpleJokeAgentClientV0_3`
* `runExampleAdvancedJokeAgentServerV0_3` および `runExampleAdvancedJokeAgentClientV0_3`

## 1.0 へ移行する {id="move-to-10"}

A2A プロトコルに破壊的変更（breaking change）が加わり、SDK がそのプロトコルに準拠しているため、1.0 SDK は 0.3 SDK とソース互換性がありません。
A2A の型を扱っているすべての箇所を見直す計画を立ててください。
まずは [Getting started](getting-started.md) から始めてください。1.0 API を使用してサーバーとクライアントを構築する方法が説明されています。

### プロトコルの変更点 {id="protocol-changes"}

以下のリストは、SDK ユーザーのコードに影響を与える変更点をカバーしています。
完全なプロトコルについては、[A2A specification, version 1.0.1](https://a2a-protocol.org/v1.0.1/specification/) をお読みください。

* **メソッド名。** JSON-RPC メソッドは操作に基づいて命名されます。

    | 0.3                                    | 1.0                                  |
    |----------------------------------------|--------------------------------------|
    | `message/send`                         | `SendMessage`                        |
    | `message/stream`                       | `SendStreamingMessage`               |
    | `tasks/get`                            | `GetTask`                            |
    | `tasks/cancel`                         | `CancelTask`                         |
    | `tasks/resubscribe`                    | `SubscribeToTask`                    |
    | `tasks/pushNotificationConfig/set`     | `CreateTaskPushNotificationConfig`   |
    | `tasks/pushNotificationConfig/get`     | `GetTaskPushNotificationConfig`      |
    | `tasks/pushNotificationConfig/list`    | `ListTaskPushNotificationConfigs`    |
    | `tasks/pushNotificationConfig/delete`  | `DeleteTaskPushNotificationConfig`   |
    | `agent/getAuthenticatedExtendedCard`   | `GetExtendedAgentCard`               |
    | (なし)                                 | `ListTasks`                          |

* **プロトコルバージョンヘッダー。** すべてのリクエストに `A2A-Version` ヘッダーを含める必要があります。
  このヘッダーがないリクエストは、バージョン 0.3 のリクエストとして扱われます。
  0.3 のヘッダー `X-A2A-Extensions` は `A2A-Extensions` になりました。
* **`kind` ディスクリミネーターの廃止。** メッセージ、タスク、パート、イベントに `kind` フィールドがなくなりました。
  `SendMessage` は `task` または `message` のいずれかのメンバーを持つオブジェクトを返し、すべてのストリームイベントは `task`、`message`、`statusUpdate`、`artifactUpdate` のいずれか1つのメンバーを持つオブジェクトになります。
* **`final` フラグの廃止。** ステータスアップデートにおいて、それが最後であるかどうかは示されなくなりました。
  クライアントはタスクの状態を読み取ります。終端状態（terminal state）はタスクを終了させ、`TASK_STATE_INPUT_REQUIRED` などの中断状態（interrupted state）はタスクを一時停止します。
* **列挙型の値（Enum values）。** タスクの状態とロールは `TASK_STATE_*` および `ROLE_*`（例: `TASK_STATE_COMPLETED` や `ROLE_USER`）となり、各列挙型には `UNSPECIFIED` の値があります。
* **デフォルトでブロッキング。** `SendMessage` は、タスクが終端状態または中断状態に達するまで待機します。
  設定の `blocking` オプションは、逆の意味を持つ `returnImmediately` に置き換えられました。
  `blocking` がない場合、0.3 サーバーはターンの最初のイベントを返していました。
* **ストリーム。** タスクストリームの最初のイベントは `Task` のスナップショットであり、メッセージのみの返答のストリームには1つのメッセージが含まれます。
  `SubscribeToTask` もスナップショットから開始され、終端状態のタスクに対しては拒絶されます。
* **エージェントカード。** `url`、`preferredTransport`、`additionalInterfaces`、`protocolVersion` は `supportedInterfaces` に置き換えられました。各インターフェースが独自の `url`、`protocolBinding`、`protocolVersion`、およびオプションの `tenant` を持ちます。
  `security` は `securityRequirements` になり、`supportsAuthenticatedExtendedCard` は `capabilities.extendedAgentCard` になり、`stateTransitionHistory` は削除されました。
  API キーのスキームでは `in` の代わりに `location` が使用されます。
* **パート。** ファイルパートは `raw`（バイト列）または `url` のいずれかになり、すべてのパートで `filename` と `mediaType` を持つことができます。
* **テナント。** リクエストにはオプションの `tenant` があり、クライアントはカードのエージェントインターフェースからこれを取得します。
* **プッシュ通知。** プッシュ通知設定は `url`、`token`、`authentication` を持つフラットなオブジェクトになり、Webhook はストリームと同じストリームレスポンスオブジェクトを受信します。
* **エラー。** エラーコードはほとんど同じです。
  コード `-32007` は「拡張エージェントカードが構成されていない (extended agent card not configured)」になり、コード `-32008`（拡張機能サポートが必要 (extension support required)）および `-32009`（バージョンがサポートされていない (version not supported)）が新たに追加されました。
  プロトコルのエラーの詳細情報には `ErrorInfo` エントリが含まれます。
  [Errors](errors.md) を参照してください。

### API の対応関係 {id="api-mapping"}

以下の表は、Koog の 0.3 API と 1.0 API の対応を示しています。
0.3 API のクラス名は `ai.koog.a2a.v0_3` パッケージにあります。

#### クライアント {id="client"}

| 0.3                                                                          | 1.0                                                                                                           |
|------------------------------------------------------------------------------|---------------------------------------------------------------------------------------------------------------|
| `A2AClient(transport, agentCardResolver)` を呼び、その後に `connect()`        | `A2AClient(card, transport)`。先にカードを解決（resolve）します。`connect()` はありません。                      |
| `cachedAgentCard()`, `getAgentCard()`                                        | `client.card` がクライアントがバインドされているカードです。新しいカードは `AgentCardResolver` で解決します。   |
| `HttpJSONRPCClientTransport(url = ...)`                                      | `HttpJsonRpcClientTransport(agentInterface)`。インターフェースは `card.supportedInterfaces` から選択します。   |
| `UrlAgentCardResolver(baseUrl, path, httpClient)`                            | `UrlAgentCardResolver(baseUrl, path, baseHttpClient)`（`AutoCloseable` です）。                              |
| `Request(data = params)` および `Response<T>` ラッパー                       | なし。リクエストオブジェクトを直接渡し、結果オブジェクトを直接受け取ります。                                  |
| `MessageSendParams`, `MessageSendConfiguration`                              | `SendMessageRequest`, `SendMessageConfiguration`                                                              |
| `TaskQueryParams(id)`, `TaskIdParams(id)`                                    | `GetTaskRequest(id)`, `CancelTaskRequest(id)`, `SubscribeToTaskRequest(id)`                                   |
| `sendMessage` は `Response<CommunicationEvent>` (`Message` または `Task`) を返す | `sendMessage` は `ResponseEvent` (`Message` または `Task`) を返します。                                         |
| `sendMessageStreaming` は `Flow<Response<Event>>` を返す                     | `sendMessageStreaming` は `Flow<Event>` を返します。                                                          |
| `resubscribeTask`                                                            | `subscribeToTask`                                                                                             |
| `getAuthenticatedExtendedAgentCard`（キャッシュされたカードを置き換える）    | `getExtendedAgentCard`（拡張カードを返し、`card` は変更されずに保持されます）。                                |
| `setTaskPushNotificationConfig`, `listTaskPushNotificationConfig`            | `createTaskPushNotificationConfig`, `listTaskPushNotificationConfigs`                                         |
| (なし)                                                                       | `listTasks`                                                                                                   |
| `A2AClient` は close 可能ではない                                            | `A2AClient` は `AutoCloseable` であり、トランスポートを所有します。`close()` を呼ぶとトランスポートも閉じられます。 |
| `Role.User`, `Role.Agent`                                                    | `Role.ROLE_USER`, `Role.ROLE_AGENT`                                                                           |
| `TaskState.Working`, `Completed`, `InputRequired`, ...                       | `TaskState.TASK_STATE_WORKING`, `TASK_STATE_COMPLETED`, `TASK_STATE_INPUT_REQUIRED`, ...                      |
| `TaskStatusUpdateEvent.final`, `event.kind`                                  | `event.status.state.terminal`。`kind` はありません。イベントはその型でマッチングします。                      |
| `FilePart(FileWithBytes)`, `FilePart(FileWithUri)`                           | `FileBytesPart`, `FileUrlPart`。`filename` と `mediaType` はすべてのパートに存在します。                        |
| 設定で `blocking = true`                                                     | デフォルトになりました。従来のデフォルトの動作にするには `returnImmediately = true` を設定します。              |

1.0 クライアントの詳細については、[A2A client](client/index.md) および [Calls and streaming](client/calls.md) を参照してください。

以下の例は、0.3 クライアントが `Request`、`response.data`、`event.final` を使って行っていたように、メッセージを送信してストリームを読み取る方法を示しています：

<!--- INCLUDE
import ai.koog.a2a.client.A2AClient
import ai.koog.a2a.client.UrlAgentCardResolver
import ai.koog.a2a.model.Message
import ai.koog.a2a.model.Role
import ai.koog.a2a.model.SendMessageRequest
import ai.koog.a2a.model.Task
import ai.koog.a2a.model.TaskStatusUpdateEvent
import ai.koog.a2a.model.TextPart
import ai.koog.a2a.model.TransportProtocol
import ai.koog.a2a.transport.client.jsonrpc.http.HttpJsonRpcClientTransport
import ai.koog.a2a.validation.hasMajorVersion
import kotlin.uuid.ExperimentalUuidApi
import kotlin.uuid.Uuid

-->
```kotlin
@OptIn(ExperimentalUuidApi::class)
suspend fun askAgent(baseUrl: String, text: String) {
    // 0.3: val client = A2AClient(HttpJSONRPCClientTransport(url), UrlAgentCardResolver(baseUrl)); client.connect()
    val card = UrlAgentCardResolver(baseUrl).use { it.resolve() }
    // URL はカードから取得: プロトコルバージョン 1.x の最初の JSON-RPC インターフェースを選択
    val agentInterface = card.supportedInterfaces.first {
        it.protocolBinding == TransportProtocol.JSONRPC && hasMajorVersion(it.protocolVersion, major = 1)
    }
    val transport = HttpJsonRpcClientTransport(agentInterface)

    A2AClient(card, transport).use { client ->
        // 0.3: Request(data = MessageSendParams(Message(role = Role.User, ...)))
        val request = SendMessageRequest(
            message = Message(
                messageId = Uuid.random().toString(),
                role = Role.ROLE_USER,
                parts = listOf(TextPart(text)),
            )
        )

        // 0.3: response.data
        when (val response = client.sendMessage(request)) {
            is Message -> println("Message: ${response.parts}")
            is Task -> println("Task ${response.status.state}")
        }

        // 0.3: Flow<Response<Event>>、最後のアップデートを見つけるために event.final を使用
        client.sendMessageStreaming(request).collect { event ->
            when (event) {
                is Message -> println("Message: ${event.parts}")
                is TaskStatusUpdateEvent -> if (event.status.state.terminal) println("The task is finished")
                else -> Unit
            }
        }
    }
}
```
<!--- KNIT example-agent-to-agent-migration-01.kt -->

#### サーバー {id="server"}

| 0.3                                                                                  | 1.0                                                                                                                           |
|--------------------------------------------------------------------------------------|-------------------------------------------------------------------------------------------------------------------------------|
| `AgentExecutor.execute(RequestContext<MessageSendParams>, SessionEventProcessor)`    | `AgentExecutor.execute(RequestContext<SendMessageRequest>, TurnEventProcessor)`                                               |
| `ai.koog.a2a.v0_3.server.session` パッケージ                                         | `ai.koog.a2a.server.turn` パッケージ                                                                                          |
| `AgentExecutor.cancel(RequestContext<TaskIdParams>, ...)`                            | `AgentExecutor.cancel(RequestContext<CancelTaskRequest>, ...)`                                                                |
| `SessionEventProcessor.sendMessage`, `sendTaskEvent`, `close`                        | `TurnEventProcessor.sendMessage`, `sendTaskEvent`、およびヘルパーの `sendTask`, `sendStatusUpdate`, `sendArtifact`, `agentMessage`。`close` はありません。 |
| `final = true` を指定した最後のステータスアップデート                                  | `sendStatusUpdate` で終端状態または中断状態を送信し、`execute` からリターンします。ターンは `execute` がリターンした時点で終了します。 |
| `taskId = context.taskId` を持つ返信メッセージ                                       | メッセージの返信はタスクの一部ではありません: `taskId = null`（例: `agentMessage(parts, taskId = null)`）。                     |
| `context.messageStorage` (`ContextMessageStorage`), `context.taskStorage`            | 削除されました。`A2AServer` には `messageStorage` パラメータがありません。`context.task` と `context.referencedTasks`、およびオプションの `MessageStorage` ヘルパーを使用してください。[Conversation memory](server/agent-executor.md#conversation-memory) を参照してください。 |
| `A2AServer(agentExecutor, agentCard, ..., messageStorage, ...)`                      | 新しいパラメータ `pushDelivery`、`streamDelivery`、`loadReferencedTasks` を持つ `A2AServer(agentExecutor, agentCard, ...)`。[A2A server](server/index.md#server-parameters) を参照してください。 |
| `TaskStorage`, `PushNotificationConfigStorage` の実装                                | インターフェースが変更されました。カスタムストレージを書き換えてください: [Storage and tenants](server/storage.md) を参照してください。 |
| `AgentCard(protocolVersion, url, preferredTransport, additionalInterfaces, security, supportsAuthenticatedExtendedCard, ...)` | `AgentCard(supportedInterfaces = listOf(AgentInterface(url, protocolBinding, protocolVersion)), securityRequirements, ...)` および `capabilities.extendedAgentCard`。[Agent card](server/index.md#agent-card) を参照してください。 |
| `HttpJSONRPCServerTransport(server).start(engineFactory, port, path, wait, agentCard, agentCardPath)`, `stop()` | スタンドアロンサーバーは削除されました。Ktor アプリケーションにルートをマウントしてください: `a2aJsonRpcTransportRoute` および `a2aAgentCardRoute`。[HTTP transport](server/transport.md) を参照してください。 |
| `transport.transportRoutes(route, path)`                                             | `route.a2aJsonRpcTransportRoute(path, transport, heartbeatPeriod, customizeCallContext)`                                      |
| `A2AConsts.AGENT_CARD_WELL_KNOWN_PATH`                                               | `A2APaths.AGENT_CARD_WELL_KNOWN_PATH`                                                                                         |
| `JSONRPCServerTransport`                                                             | サポートされていない `A2A-Version` の値を拒否する `JsonRpcServerTransport`。                                                 |
| `JSONRPCJson`                                                                        | ワイヤ上の A2A モデル用の `Json` 構成である `A2AJson`。                                                                        |
| `ai.koog.a2a.transport.jsonrpc.A2AMethod`                                            | `ai.koog.a2a.transport.A2AMethod`                                                                                             |
| 認証、拡張機能、シャットダウン: 専用 API なし                                        | [Security](server/security.md)、[HTTP transport](server/transport.md#extensions)、および [Shutdown](server/shutdown.md) を参照してください。 |

1.0 サーバーの詳細については、[A2A server](server/index.md) および [Agent executor](server/agent-executor.md) を参照してください。

以下の例は、1.0 の方法でターンを終了するエグゼキューターと、`transport.start(...)` を置き換える Ktor アプリケーションを示しています：

<!--- INCLUDE
import ai.koog.a2a.consts.A2APaths
import ai.koog.a2a.model.AgentCard
import ai.koog.a2a.model.SendMessageRequest
import ai.koog.a2a.model.TaskState
import ai.koog.a2a.model.TextPart
import ai.koog.a2a.server.A2AServer
import ai.koog.a2a.server.agent.AgentExecutor
import ai.koog.a2a.server.turn.RequestContext
import ai.koog.a2a.server.turn.TurnEventProcessor
import ai.koog.a2a.server.turn.agentMessage
import ai.koog.a2a.server.turn.sendStatusUpdate
import ai.koog.a2a.server.turn.sendTask
import ai.koog.a2a.transport.jsonrpc.JsonRpcServerTransport
import ai.koog.a2a.transport.server.jsonrpc.http.a2aAgentCardRoute
import ai.koog.a2a.transport.server.jsonrpc.http.a2aJsonRpcTransportRoute
import io.ktor.server.application.install
import io.ktor.server.cio.CIO
import io.ktor.server.engine.embeddedServer
import io.ktor.server.routing.routing
import io.ktor.server.sse.SSE

-->
```kotlin
class MigratedAgentExecutor : AgentExecutor {
    override suspend fun execute(
        context: RequestContext<SendMessageRequest>,
        eventProcessor: TurnEventProcessor
    ) {
        // 0.3: sendTaskEvent(TaskStatusUpdateEvent(..., state = Working, final = false))
        eventProcessor.sendTask(TaskState.TASK_STATE_WORKING)

        // 0.3: sendTaskEvent(TaskStatusUpdateEvent(..., state = Completed, final = true))
        eventProcessor.sendStatusUpdate(
            TaskState.TASK_STATE_COMPLETED,
            eventProcessor.agentMessage(listOf(TextPart("Done"))),
        )
    }
}

// 0.3: HttpJSONRPCServerTransport(server).start(CIO, port = 9999, path = "/a2a", wait = true, agentCard = agentCard)
fun startServer(agentCard: AgentCard) {
    val transport = JsonRpcServerTransport(A2AServer(MigratedAgentExecutor(), agentCard))

    embeddedServer(CIO, port = 9999) {
        install(SSE) // ストリーミングに必要

        routing {
            a2aJsonRpcTransportRoute("/a2a", transport)
            a2aAgentCardRoute(A2APaths.AGENT_CARD_WELL_KNOWN_PATH, agentCard)
        }
    }.start(wait = true)
}
```
<!--- KNIT example-agent-to-agent-migration-02.kt -->

#### Koog エージェント機能 {id="koog-agent-features"}

2つの機能の名前、それぞれの `Config`、ならびに `a2aAgentServer()`、`withA2AAgentServer`、`a2aAgentClient()`、`withA2AAgentClient`、`a2aClientOrThrow` アクセサーはそのまま維持されます。
機能ノードは削除されました。

| 0.3                                                                                | 1.0                                                                                                                       |
|------------------------------------------------------------------------------------|---------------------------------------------------------------------------------------------------------------------------|
| `A2AAgentServer(context: RequestContext<MessageSendParams>, eventProcessor: SessionEventProcessor)` | `A2AAgentServer(context: RequestContext<SendMessageRequest>, eventProcessor: TurnEventProcessor)`              |
| `nodeA2ARespondMessage`, `nodeA2ARespondTaskEvent`                                 | 削除されました。`withA2AAgentServer` 内で `eventProcessor.sendMessage`、`sendStatusUpdate`、または `sendArtifact` を呼び出すノードを記述してください。 |
| `nodeA2AMessageStorageSave`, `nodeA2AMessageStorageLoad`, `nodeA2AMessageStorageReplace` | `context.messageStorage` と共に削除されました。エグゼキューター内で `ContextMessageStorage` をバインドし、ノード内で使用してください。 |
| `nodeA2ATaskGet`, `nodeA2ATaskGetAll`, `A2ATaskGetParams`, `A2ATaskGetAllParams`   | 削除されました。`withA2AAgentServer` で `context.task` と `context.referencedTasks` を読み取ってください。                 |
| `A2AAgentClient(a2aClients: Map<String, A2AClient>)`                               | 同様ですが、1.0 の `A2AClient` を使用します。                                                                             |
| 13 個の `nodeA2AClient*` ノード、`A2AClientRequest`、`A2AClientAgentInfo`          | 削除されました。`withA2AAgentClient` 内で `a2aClientOrThrow(agentId)` を呼び出すノードを記述してください。                 |
| `toKoogMessage`, `toA2AMessage`, `toKoogPart`, `toA2APart`                         | 名前は同じです。1.0 のパートマッピングについては [Convert messages](a2a-koog-integration.md#convert-messages) を参照してください。 |
| `a2a_0_3_metadata` の下の `MessageA2AMetadata`                                     | `a2a_metadata` の下の `MessageA2AMetadata`（新しいオプションの `parts` を含む）。[メタデータキー](#message-metadata-key-and-feature-storage-keys) を参照してください。 |

機能自体は意図的に薄く設計されているため、ノードのコードは数行程度で済みます。
削除されたノードを置き換えるノードファクトリについては、[Write your own nodes](a2a-koog-integration.md#write-your-own-nodes) を参照してください。

### ワイヤ互換性 {id="wire-compatibility"}

0.3 SDK と 1.0 SDK は相互に通信できません：

* 1.0 サーバーは、0.3 クライアントからのリクエストに対して「バージョンがサポートされていません (version not supported)」エラー（`-32009`）を返します。
  0.3 クライアントは `A2A-Version` ヘッダーを送信せず、仕様ではこれがバージョン `0.3` として扱われます。サーバーはメソッド名を確認する前にバージョンをチェックするため、`message/send` などの 0.3 のメソッド名に対してもこのエラーが返されます。サーバーが受け付けないバージョンを指定したリクエストに対しても同様です。
* 1.0 のカードには `url` がないため、0.3 クライアントは 1.0 サーバーのカードを読み取ることができません。
* 0.3 のカードには `supportedInterfaces` がないため、1.0 クライアントは 0.3 サーバーのカードを使用できません。
  また、1.0 クライアントは 0.3 サーバーが認識しない `SendMessage` を呼び出します。

`JsonRpcServerTransport` の `supportedVersions` に `0.3` を追加しても、この状況は変わりません。バージョンヘッダーのないリクエストがバージョンチェックを通過できるようになるだけです。

ダウンタイムなしで移行するには、後述のように両方のバージョンを並行して実行し、クライアントを1つずつ移行してください。

## 移行期間中に両方のバージョンを並行稼働させる {id="run-both-versions-during-a-transition"}

異なるアーティファクトとパッケージを使用しているため、両方の SDK を1つのクラスパス上に共存させることができます。
また、0.3 サーバーと 1.0 サーバーは、1つの Ktor アプリケーション内で異なるパス上に並行して実行することも可能です。
これは、1つのアプリケーションで両方のサーバーを実行し、それぞれのバージョンのクライアントからストリーミングを含めて呼び出しを行い、アプリケーションでの `ContentNegotiation` プラグインの有無両方のパターンで検証されています。

以下の点に注意してください：

* **依存関係。** `a2a-server` と `a2a-v0_3-server` など、両バージョンのアーティファクトを追加します。
  0.3 のクラスは `ai.koog.a2a.v0_3` からインポートし、[非推奨警告](#deprecation-warnings) を抑制してください。
* **パス。** 1.0 用に `/a2a`、0.3 用に `/v0_3/agent` など、各トランスポートを独自のパスにマウントします。
  各カードはそれぞれのトランスポートのパスを指すようにします（0.3 カードでは `url`、1.0 カードでは `supportedInterfaces`）。
* **エージェントカード。** ウェルノウンパスである `/.well-known/agent-card.json` で配信できるカードは1つだけです。
  1.0 クライアントはデフォルトでこのパスを探すため、ここには 1.0 カードを配置し、0.3 カードは別のパスで配信します。
  その場合、0.3 クライアントはそのパスを `UrlAgentCardResolver(baseUrl, path)` に渡す必要があります。
  0.3 クライアントがウェルノウンパスにある 1.0 カードを取得すると、読み取りに失敗します。
* **`SSE` プラグイン。** 両方のトランスポートで必要となります。アプリケーション側で1度だけインストールしてください。
* **`ContentNegotiation` プラグイン。** 1.0 のルートではインストールされず、0.3 の `transportRoutes` は自身のルート向けにこれをインストールします。
  アプリケーション自体が `ContentNegotiation` をインストールする場合は、`routing { }` ブロック内でインストールしてください。
  アプリケーションレベルで 0.3 ルートと並んでインストールすると、起動時に `DuplicatePluginException` で失敗します。
* **0.3 カードのルート。** `transportRoutes` はカードを配信しません。`get(...)` などを使用して独自に配信してください。

以下の例では非推奨の 0.3 API を使用しているため、ドキュメントのビルドでは非推奨警告を抑制した状態でコンパイルされます。自身のコードでは、[非推奨警告](#deprecation-warnings) の説明に従って警告を抑制してください。
このコードは、`transport10`、`agentCard10`、`transport03`、および `agentCard03` が [A2A server](server/index.md) および [0.3 ドキュメント](v0_3/a2a-server.md) に記載されている方法で作成されていることを前提としています。

<!--- INCLUDE
import ai.koog.a2a.consts.A2APaths
import ai.koog.a2a.model.AgentCard as AgentCard10
import ai.koog.a2a.transport.jsonrpc.JsonRpcServerTransport
import ai.koog.a2a.transport.server.jsonrpc.http.a2aAgentCardRoute
import ai.koog.a2a.transport.server.jsonrpc.http.a2aJsonRpcTransportRoute
import ai.koog.a2a.v0_3.model.AgentCard
import ai.koog.a2a.v0_3.transport.jsonrpc.model.JSONRPCJson
import ai.koog.a2a.v0_3.transport.server.jsonrpc.http.HttpJSONRPCServerTransport
import io.ktor.http.ContentType
import io.ktor.server.application.install
import io.ktor.server.cio.CIO
import io.ktor.server.engine.embeddedServer
import io.ktor.server.response.respondText
import io.ktor.server.routing.get
import io.ktor.server.routing.route
import io.ktor.server.routing.routing
import io.ktor.server.sse.SSE

val transport10: JsonRpcServerTransport get() = TODO()
val agentCard10: AgentCard10 get() = TODO()
val transport03: HttpJSONRPCServerTransport get() = TODO()
val agentCard03: AgentCard get() = TODO()

fun main() {
-->
<!--- SUFFIX
}
-->
```kotlin
embeddedServer(CIO, port = 8080) {
    install(SSE)

    routing {
        // 1.0: ウェルノウンパスのエンドポイントとカード
        a2aJsonRpcTransportRoute("/a2a", transport10)
        a2aAgentCardRoute(A2APaths.AGENT_CARD_WELL_KNOWN_PATH, agentCard10)

        // 0.3: 別パスのエンドポイントとカード
        route("/v0_3") {
            transport03.transportRoutes(this, "/agent") // HttpJSONRPCServerTransport
            get("/agent-card.json") {
                call.respondText(
                    JSONRPCJson.encodeToString(AgentCard.serializer(), agentCard03),
                    ContentType.Application.Json,
                )
            }
        }
    }
}.start(wait = true)
```
<!--- KNIT example-agent-to-agent-legacy-migration-01.kt -->

これにより、0.3 クライアントは `UrlAgentCardResolver(baseUrl = "http://localhost:8080", path = "/v0_3/agent-card.json")` でカードを読み取ることができ、1.0 クライアントは `UrlAgentCardResolver(baseUrl = "http://localhost:8080")` でカードを読み取ることができます。

最後の 0.3 クライアントが 1.0 に移行したら、0.3 のルートとアーティファクトを削除してください。