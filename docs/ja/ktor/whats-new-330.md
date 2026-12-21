[//]: # (title: Ktor 3.3.0 の新機能)

<show-structure for="chapter,procedure" depth="2"/>

_[リリース日: 2025年9月11日](releases.md#release-details)_

Ktor 3.3.0 では、サーバー、クライアント、およびツール全体にわたって新機能が提供されます。この機能リリースの主なハイライトは以下のとおりです:

* [静的リソース向けのカスタムフォールバックメカニズム](#custom-fallback)
* [OpenAPI 仕様の生成](#openapi-spec-gen)
* [HTTP/2 cleartext (h2c) のサポート](#http2-h2c-support)
* [実験的な WebRTC クライアント](#webrtc-client)

## Ktor Server {id="ktor-server"}

### 静的リソース向けのカスタムフォールバック {id="custom-fallback"}

Ktor 3.3.0 では、静的コンテンツ向けに新しい `fallback()` 関数が導入され、リクエストされたリソースが見つからない場合のカスタム動作を定義できるようになりました。

常に同じフォールバックファイルを提供する `default()` とは異なり、`fallback()` では元のリクエストパスおよび現在の `ApplicationCall` にアクセスできます。これを利用して、リダイレクト、カスタムステータスコードの返却、または動的な別ファイルの提供が可能です。

カスタムフォールバック動作を定義するには、`staticFiles()`、`staticResources()`、`staticZip()`、または `staticFileSystem()` 内で `fallback()` 関数を使用します:

```kotlin
staticFiles("/files", File("textFiles")) {
    fallback { requestedPath, call ->
        when {
            requestedPath.endsWith(".php") -> call.respondRedirect("/static/index.html") // 絶対パス
            requestedPath.endsWith(".kt") -> call.respondRedirect("Default.kt") // 相対パス
            requestedPath.endsWith(".xml") -> call.respond(HttpStatusCode.Gone)
            else -> call.respondFile(File("files/index.html"))
        }
    }
}
```

### 静的コンテンツ向けの LastModified および Etag ヘッダー {id="lastmodified-and-etag-headers-for-static-content"}

Ktor 3.3.0 では、静的リソースに対する `ETag` および `LastModified` ヘッダーのサポートが導入されました。[`ConditionalHeaders`](server-conditional-headers.md) プラグインがインストールされている場合、条件付きヘッダーを処理して、前回の要求から変更されていないコンテンツの本文（body）送信を回避できます:

```kotlin
staticFiles("/filesWithEtagAndLastModified", File("files")) {
    etag { resource -> EntityTagVersion("etag") }
    lastModified { resource -> GMTDate() }
}
```

値は各リソースに基づいて動的に計算され、レスポンスに適用されます。

また、定義済みのプロバイダーを使用して、例えばリソースコンテンツの SHA-256 ハッシュを用いた強い `ETag`（strong ETag）を生成することもできます:

```kotlin
staticFiles("/filesWithStrongGeneratedEtag", File("files")) {
    etag(ETagProvider.StrongSha256)
}
```

### 開発モードの自動リロードにおける制限 {id="development-mode-auto-reload-limitations"}

Ktor 3.2.0 で導入された [suspend モジュール関数のサポート](whats-new-320.md#suspendable-module-functions) により、ブロッキングなモジュール参照を使用しているアプリケーションで自動リロードが機能しなくなるリグレッションが発生しました。

このリグレッションは 3.3.0 でも残っており、自動リロードは引き続き `suspend` 関数モジュールおよび設定参照でのみ動作します。

サポートされているモジュール宣言の例:

```kotlin
// サポート対象 — suspend 関数の参照
embeddedServer(Netty, port = 8080, module = Application::mySuspendModule)

// サポート対象 — 設定の参照 (application.conf / application.yaml)
ktor {
    application {
        modules = [ com.example.ApplicationKt.mySuspendModule ]
    }
}
```

将来のリリースでブロッキング関数参照のサポートを復元する予定です。それまでは、`development` モードでは `suspend` モジュールまたは設定参照を使用してください。

### HTTP/2 cleartext (h2c) のサポート {id="http2-h2c-support"}

Ktor 3.3.0 では、Netty エンジン向けに HTTP/2 over cleartext (h2c) のサポートが導入され、TLS 暗号化なしでの HTTP/2 通信が可能になりました。
この設定は通常、ローカルテストやプライベートネットワークなどの信頼できる環境で使用されます。

h2c を有効にするには、エンジン設定で `enableH2c` フラグを true に設定します。
詳細については、[TLS なしの HTTP/2](server-http2.md#http2-without-tls) を参照してください。

## Ktor Client {id="ktor-client"}

### SSE レスポンスボディバッファ {id="sse-response-body-buffer"}

これまでは、SSE エラーの発生後に `response.bodyAsText()` を呼び出そうとすると、二重消費（double-consume）の問題により失敗していました。

Ktor 3.3.0 では設定可能な診断用バッファが導入され、デバッグやエラー処理のために処理済みの SSE データをキャプチャできるようになりました。

このバッファは、[SSE プラグイン](client-server-sent-events.topic) のインストール時にグローバルに設定できます:

```kotlin
install(SSE) {
    bufferPolicy = SSEBufferPolicy.LastEvents(10)
}
```

または呼び出しごとに設定できます:

```kotlin
client.sse(url, { bufferPolicy(SSEBufferPolicy.All) }) {
    // …
}
```

SSE ストリームが消費されると、クライアントは（ネットワークから再読み込みすることなく）処理済みデータのスナップショットをインメモリバッファに保持します。エラーが発生した場合は、ロギングや診断のために安全に `response?.bodyAsText()` を呼び出すことができます。

詳細については、[レスポンスのバッファリング](client-server-sent-events.topic#response-buffering) を参照してください。

### WebRTC クライアント {id="webrtc-client"}

本リリースでは、マルチプラットフォームプロジェクトにおけるピアツーピア（P2P）リアルタイム通信のための、実験的な WebRTC クライアントサポートが導入されます。

WebRTC は、ビデオ通話、マルチプレイヤーゲーム、コラボレーションツールなどのアプリケーションを実現します。本リリースにより、統一された Kotlin API を使用してピア接続を確立し、JavaScript/Wasm および Android ターゲット間でデータチャネルをやり取りできるようになりました。iOS、JVM デスクトップ、Native などの追加ターゲットは、今後のリリースで予定されています。

`HttpClient` と同様に、プラットフォームに応じたエンジンを選択して設定を指定することで、`WebRtcClient` を作成できます:

<Tabs group="platform" id="create-webrtc-client">
<TabItem title="JS/Wasm" group-key="js-wasm">

```kotlin
val jsClient = WebRtcClient(JsWebRtc) {
    defaultConnectionConfig = {
        iceServers = listOf(WebRtc.IceServer("stun:stun.l.google.com:19302"))
    }
}
```

</TabItem>
<TabItem title="Android" group-key="android">

```kotlin
val androidClient = WebRtcClient(AndroidWebRtc) {
    context = appContext // 必須: Android コンテキストを指定
    defaultConnectionConfig = {
        iceServers = listOf(WebRtc.IceServer("stun:stun.l.google.com:19302"))
    }
}
```

</TabItem>

<TabItem title="iOS" group-key="ios">

```kotlin
val iosClient = WebRtcClient(IosWebRtc) {
    // 同じ設定、追加のコンテキストは不要
}
```

</TabItem>

<TabItem title="JVM" group-key="jvm">

```kotlin
val jvmClient = WebRtcClient(JvmWebRtc) {
    defaultConnectionConfig = {
        iceServers = listOf(WebRtc.IceServer("stun:stun.l.google.com:19302"))
    }
}
```

</TabItem>
</Tabs>

作成後、クライアントは Interactive Connectivity Establishment (ICE) を使用してピアツーピア接続を確立できます。ネゴシエーションが完了すると、ピア同士でデータチャネルを開いてメッセージを交換できます。

```kotlin
val connection = client.createPeerConnection()

// リモート ICE candidate を追加（シグナリングチャネル経由で受信）
connection.addIceCandidate(WebRtc.IceCandidate(candidateString, sdpMid, sdpMLineIndex))

// すべてのローカル candidate の収集が完了するまで待機
connection.awaitIceGatheringComplete()

// 着信データチャネルイベントをリッスン
connection.dataChannelEvents.collect { event ->
   when (event) {
     is Open -> println("Another peer opened a chanel: ${event.channel}")
     is Closed -> println("Data channel is closed")
     is Closing, is BufferedAmountLow, is Error -> println(event)
   }
}

// チャネルを作成してメッセージを送受信
val channel = connection.createDataChannel("chat")
channel.send("hello")
val answer = channel.receiveText()
```

使用方法および制限事項の詳細については、[WebRTC クライアント](client-webrtc.md) のドキュメントを参照してください。

### OkHttp のバージョン更新 {id="updated-okhttp-version"}

Ktor 3.3.0 では、Ktor クライアントの `OkHttp` エンジンが OkHttp 5.1.0（以前は 4.12.0）にアップグレードされました。このメジャーバージョンの引き上げにより、OkHttp と直接やり取りするプロジェクトで API の変更が生じる可能性があります。該当するプロジェクトでは互換性を確認してください。

### 統一された OkHttp SSE セッション {id="unified-okhttp-sse-session"}

OkHttp エンジンは、以前導入された `OkHttpSSESession` に代わり、Server-Sent Events (SSE) の標準 API を使用するようになりました。
この変更により、すべてのクライアントエンジン間で SSE の処理が統一され、OkHttp 固有の実装による制限が解消されます。

## Gradle プラグイン {id="gradle-plugin"}

### OpenAPI 仕様の生成 {id="openapi-spec-gen"}
<primary-label ref="experimental"/>

Ktor 3.3.0 では、Gradle プラグインとコンパイラプラグインを介した実験的な OpenAPI 生成機能が導入されました。これにより、ビルド時にアプリケーションコードから直接 OpenAPI 仕様を生成できます。

以下の機能を提供します:
- Ktor のルート定義を解析し、ネストされたルート、ローカル拡張、およびリソースパスをマージする。
- 先行する KDoc アノテーションを解析して、以下を含む OpenAPI メタデータを提供する:
    - パス、クエリ、ヘッダー、Cookie、およびボディパラメータ
    - レスポンスコードと型
    - セキュリティ、説明、非推奨情報、および外部ドキュメントへのリンク
- `call.receive()` および `call.respond()` からリクエストボディとレスポンスボディを推論する。

#### OpenAPI 仕様の生成 {id="generate-the-openapi-specification"}

Ktor のルートと KDoc アノテーションから OpenAPI 仕様ファイルを生成するには、次のコマンドを使用します:

```shell
./gradlew buildOpenApi
```

#### 仕様の提供 {id="serve-the-specification"}

生成された仕様を実行時に利用可能にするには、[OpenAPI](server-openapi.md) または [SwaggerUI](server-swagger-ui.md) プラグインを使用できます。

次の例では、OpenAPI エンドポイントで生成された仕様ファイルを提供します:

```kotlin
routing {
    openAPI("/docs", swaggerFile = "openapi/generated.json")
}
```

この機能の詳細については、[OpenAPI 仕様の生成](openapi-spec-generation.md) を参照してください。

## Shared {id="shared"}

### Jetty のバージョン更新 {id="updated-jetty-version"}

Jetty サーバーおよびクライアントエンジンが Jetty 12 を使用するようにアップグレードされました。ほとんどのアプリケーションにおいて、このアップグレードは完全な後方互換性がありますが、クライアントおよびサーバーのコードは内部で更新された Jetty API を利用するようになります。

プロジェクトで Jetty API を直接使用している場合は、破壊的変更があることに注意してください。詳細については、[公式の Jetty 移行ガイド](https://jetty.org/docs/jetty/12.1/programming-guide/migration/11-to-12.html) を参照してください。