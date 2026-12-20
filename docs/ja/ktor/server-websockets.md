[//]: # (title: Ktor ServerにおけるWebSockets)

<show-structure for="chapter" depth="2"/>
<primary-label ref="server-plugin"/>

<var name="plugin_name" value="WebSockets"/>
<var name="package_name" value="io.ktor.server.websocket"/>
<var name="artifact_name" value="ktor-server-websockets"/>
<var name="ktor_version_catalog_name" value="ktorLibs.server.websockets"/>

<tldr>
<p>
<b>必要な依存関係</b>: <code>io.ktor:%artifact_name%</code>
</p>
<var name="example_name" value="server-websockets"/>

<p>
    <b>コード例</b>:
    <a href="https://github.com/ktorio/ktor-documentation/tree/main/codeSnippets/snippets/%example_name%">
        %example_name%
    </a>
</p>

<p>
    <b><Links href="server-native.md" summary="Ktor supports Kotlin/Native and allows you to run a server without an additional runtime or virtual machine.">Nativeサーバー</Links>のサポート</b>: ✅
</p>

</tldr>

<link-summary>
WebSocketsプラグインを使用すると、サーバーとクライアント間で双方向の通信セッションを作成できます。
</link-summary>

<snippet id="websockets-description">

WebSocketは、単一のTCP接続を介してユーザーのブラウザとサーバー間で全二重通信セッションを提供するプロトコルです。サーバーとの間でリアルタイムのデータ転送が必要なアプリケーションを作成する場合に特に役立ちます。

Ktorは、サーバー側とクライアント側の両方でWebSocketプロトコルをサポートしています。

</snippet>

Ktorでは以下のことが可能です：

* フレームサイズやping周期などの基本的なWebSocket設定を構成する。
* サーバーとクライアント間でメッセージをやり取りするためのWebSocketセッションを処理する。
* WebSocket拡張機能を追加する。例えば、[Deflate](server-websocket-deflate.md)拡張機能を使用したり、[カスタム拡張機能](server-websocket-extensions.md)を実装したりできます。

> クライアント側でのWebSocketサポートについては、[WebSocketsクライアントプラグイン](client-websockets.topic)を参照してください。

> 単方向の通信セッションについては、[Server-Sent Events (SSE)](server-server-sent-events.topic)の使用を検討してください。SSEは、サーバーからクライアントへイベントベースの更新を送信する必要がある場合に特に役立ちます。
>
{style="note"}

## 依存関係の追加 {id="add_dependencies"}

<p>
    <code>%plugin_name%</code>を使用するには、ビルドスクリプトに<code>%artifact_name%</code>アーティファクトを追加します：
</p>

<Tabs group="languages">
    <TabItem title="Gradle (Kotlin)" group-key="kotlin">
        <code-block lang="Kotlin" code="            implementation(%ktor_version_catalog_name%)"/>
        <note>
            上記のコードスニペットでは、Ktorの依存関係を指定するために<a href="server-dependencies.topic#using-version-catalog">Ktorバージョンカタログ</a>を使用しています。
        </note>
    </TabItem>
    <TabItem title="Gradle (Groovy)" group-key="groovy">
        <code-block lang="Groovy" code="            implementation %ktor_version_catalog_name%"/>
        <note>
            上記のコードスニペットでは、Ktorの依存関係を指定するために<a href="server-dependencies.topic#using-version-catalog">Ktorバージョンカタログ</a>を使用しています。
        </note>
    </TabItem>
    <TabItem title="Maven" group-key="maven">
        <code-block lang="XML" code="            &lt;dependency&gt;&#10;                &lt;groupId&gt;io.ktor&lt;/groupId&gt;&#10;                &lt;artifactId&gt;%artifact_name%-jvm&lt;/artifactId&gt;&#10;                &lt;version&gt;${ktor_version}&lt;/version&gt;&#10;            &lt;/dependency&gt;"/>
    </TabItem>
</Tabs>

## WebSocketsのインストール {id="install_plugin"}

<p>
    アプリケーションに<code>%plugin_name%</code>プラグインを<a href="server-plugins.md#install">インストール</a>するには、指定された<Links href="server-modules.md" summary="Modules allow you to structure your application by grouping routes.">モジュール</Links>内の<code>install</code>関数に渡します。
    以下の例は、<code>%plugin_name%</code>をインストールする方法を示しています：
</p>
<list>
    <li>
        <code>embeddedServer()</code>関数呼び出し内。
    </li>
    <li>
        <code>Application</code>クラスに明示的に定義された<code>module()</code>拡張関数内。
    </li>
</list>
<Tabs>
    <TabItem title="embeddedServer">
        <code-block lang="kotlin" code="            import io.ktor.server.engine.*&#10;            import io.ktor.server.netty.*&#10;            import io.ktor.server.application.*&#10;            import %package_name%.*&#10;&#10;            fun main() {&#10;                embeddedServer(Netty, port = 8080) {&#10;                    install(%plugin_name%)&#10;                    // ...&#10;                }.start(wait = true)&#10;            }"/>
    </TabItem>
    <TabItem title="module">
        <code-block lang="kotlin" code="            import io.ktor.server.application.*&#10;            import %package_name%.*&#10;            // ...&#10;            fun Application.module() {&#10;                install(%plugin_name%)&#10;                // ...&#10;            }"/>
    </TabItem>
</Tabs>

## WebSocketsの設定 {id="configure"}

オプションとして、[WebSocketOptions](https://api.ktor.io/ktor-server-websockets/io.ktor.server.websocket/-web-sockets/-web-socket-options/index.html)を渡すことで、`install`ブロック内でプラグインを設定できます：

* `pingPeriod`プロパティを使用して、pingの間隔を指定します。
* `timeout`プロパティを使用して、接続がクローズされるまでのタイムアウトを設定します。
* `maxFrameSize`プロパティを使用して、送受信可能な最大フレームサイズを設定します。
* `masking`プロパティを使用して、マスキングが有効かどうかを指定します。
* `contentConverter`プロパティを使用して、シリアライズ/デシリアライズ用のコンバーターを設定します。

```kotlin
install(WebSockets) {
    pingPeriod = 15.seconds
    timeout = 15.seconds
    maxFrameSize = Long.MAX_VALUE
    masking = false
}
```

## WebSocketセッションの処理 {id="handle-sessions"}

### APIの概要 {id="api-overview"}

`WebSockets`プラグインをインストールして設定したら、WebSocketセッションを処理するエンドポイントを定義できます。サーバー上にWebSocketエンドポイントを定義するには、[routing](server-routing.md#define_route)ブロック内で`webSocket`関数を呼び出します：

```kotlin
routing { 
    webSocket("/echo") {
       // WebSocketセッションの処理
    }
}
```

この例では、[デフォルト設定](server-configuration-file.topic)が使用されている場合、サーバーは`ws://localhost:8080/echo`へのWebSocketリクエストを受け入れます。

`webSocket`ブロック内では、[DefaultWebSocketServerSession](https://api.ktor.io/ktor-server-websockets/io.ktor.server.websocket/-default-web-socket-server-session/index.html)クラスで表されるWebSocketセッションのハンドラーを定義します。ブロック内では以下の関数およびプロパティを利用できます：

* `send`関数を使用して、テキストコンテンツをクライアントに送信します。
* `incoming`および`outgoing`プロパティを使用して、WebSocketフレームを受信および送信するためのチャネルにアクセスします。フレームは`Frame`クラスで表されます。
* `close`関数を使用して、指定された理由を含むcloseフレームを送信します。

セッションを処理する際、例えば以下のようにフレームタイプを確認できます：

* `Frame.Text`はテキストフレームです。このフレームタイプでは、`Frame.Text.readText()`を使用してその内容を読み取ることができます。
* `Frame.Binary`はバイナリフレームです。このタイプでは、`Frame.Binary.readBytes()`を使用してその内容を読み取ることができます。

> `incoming`チャネルには、ping/pongやcloseフレームなどの制御フレームは含まれないことに注意してください。制御フレームを処理し、断片化されたフレームを再構成するには、[webSocketRaw](https://api.ktor.io/ktor-server-websockets/io.ktor.server.websocket/web-socket-raw.html)関数を使用してWebSocketセッションを処理してください。
>
{style="note"}

> クライアントに関する情報（クライアントのIPアドレスなど）を取得するには、`call`プロパティを使用します。[リクエストの一般情報](server-requests.md#request_information)について参照してください。

以下では、このAPIを使用する例を見ていきます。

### 例: 単一セッションの処理 {id="handle-single-session"}

以下の例は、1つのクライアントとのセッションを処理する`echo` WebSocketエンドポイントを作成する方法を示しています：

```kotlin
routing {
    webSocket("/echo") {
        send("Please enter your name")
        for (frame in incoming) {
            frame as? Frame.Text ?: continue
            val receivedText = frame.readText()
            if (receivedText.equals("bye", ignoreCase = true)) {
                close(CloseReason(CloseReason.Codes.NORMAL, "Client said BYE"))
            } else {
                send(Frame.Text("Hi, $receivedText!"))
            }
        }
    }
}
```

完全なサンプルについては、[server-websockets](https://github.com/ktorio/ktor-documentation/tree/main/codeSnippets/snippets/server-websockets)を参照してください。

### 例: 複数セッションの処理 {id="handle-multiple-session"}

複数のWebSocketセッションを効率的に管理し、ブロードキャストを処理するには、Kotlinの[`SharedFlow`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines.flow/-shared-flow/)を利用できます。このアプローチにより、WebSocket通信を管理するためのスケーラブルで並行処理に適した方法が提供されます。このパターンの実装方法は以下のとおりです：

1. メッセージをブロードキャストするための`SharedFlow`を定義します：

```kotlin
val messageResponseFlow = MutableSharedFlow<MessageResponse>()
val sharedFlow = messageResponseFlow.asSharedFlow()
```

2. WebSocketルート内で、ブロードキャストとメッセージ処理のロジックを実装します：

```kotlin

        webSocket("/ws") {
            send("You are connected to WebSocket!")

            val job = launch {
                sharedFlow.collect { message ->
                    send(message.message)
                }
            }

            runCatching {
                incoming.consumeEach { frame ->
                    if (frame is Frame.Text) {
                        val receivedText = frame.readText()
                        val messageResponse = MessageResponse(receivedText)
                        messageResponseFlow.emit(messageResponse)
                    }
                }
            }.onFailure { exception ->
                println("WebSocket exception: ${exception.localizedMessage}")
            }.also {
                job.cancel()
            }
        }
```

`runCatching`ブロックは受信したメッセージを処理し、それを`SharedFlow`にemit（送出）します。これにより、すべてのコレクターにブロードキャストされます。

このパターンを使用することで、個々の接続を手動で追跡することなく、複数のWebSocketセッションを効率的に管理できます。このアプローチは、多くの同時WebSocket接続を持つアプリケーションに対しても適切にスケールし、メッセージのブロードキャストを処理するためのクリーンでリアクティブな方法を提供します。

完全なサンプルについては、[server-websockets-sharedflow](https://github.com/ktorio/ktor-documentation/tree/main/codeSnippets/snippets/server-websockets-sharedflow)を参照してください。

## WebSocket APIとKtor {id="websocket-api"}

[WebSocket APIの標準イベント](https://developer.mozilla.org/en-US/docs/Web/API/WebSockets_API)は、Ktorでは次のようにマッピングされます：

* `onConnect`はブロックの開始時に発生します。
* `onMessage`は、メッセージの読み取りが成功した後（例えば、`incoming.receive()`を使用したり、`for(frame in incoming)`による中断可能なイテレーションを使用したりした場合）に発生します。
* `onClose`は、`incoming`チャネルがクローズされたときに発生します。これにより中断されたイテレーションが完了するか、メッセージを受信しようとしたときに`ClosedReceiveChannelException`がスローされます。
* `onError`はその他の例外に相当します。

`onClose`と`onError`の両方で、`closeReason`プロパティが設定されます。

以下の例では、例外（`ClosedReceiveChannelException`またはその他の例外）が発生した場合にのみ、無限ループから抜けます：

```kotlin
webSocket("/echo") {
    println("onConnect")
    try {
        for (frame in incoming){
            val text = (frame as Frame.Text).readText()
            println("onMessage")
            received += text
            outgoing.send(Frame.Text(text))
        }
    } catch (e: ClosedReceiveChannelException) {
        println("onClose ${closeReason.await()}")
    } catch (e: Throwable) {
        println("onError ${closeReason.await()}")
        e.printStackTrace()
    }
}
```