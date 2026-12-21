[//]: # (title: Ktor 3.3.0 新功能)

<show-structure for="chapter,procedure" depth="2"/>

_[發布日期：2025 年 9 月 11 日](releases.md#release-details)_

Ktor 3.3.0 在伺服器、用戶端與工具方面帶來了全新功能。以下是此特性版本的主要亮點：

* [靜態資源的自訂備援機制](#custom-fallback)
* [OpenAPI 規格產生](#openapi-spec-gen)
* [HTTP/2 明文 (h2c) 支援](#http2-h2c-support)
* [實驗性 WebRTC 用戶端](#webrtc-client)

## Ktor Server {id="ktor-server"}

### 靜態資源的自訂備援 {id="custom-fallback"}

Ktor 3.3.0 為靜態內容引入了全新的 `fallback()` 函式，允許你在找不到請求的資源時自訂處理行為。

與總是提供相同備援檔案的 `default()` 不同，`fallback()` 允許你存取最初請求的路徑以及目前的 `ApplicationCall`。你可以利用它來進行重新導向、回傳自訂狀態碼，或是動態提供不同的檔案。

若要定義自訂備援行為，請在 `staticFiles()`、`staticResources()`、`staticZip()` 或 `staticFileSystem()` 中使用 `fallback()` 函式：

```kotlin
staticFiles("/files", File("textFiles")) {
    fallback { requestedPath, call ->
        when {
            requestedPath.endsWith(".php") -> call.respondRedirect("/static/index.html") // absolute path
            requestedPath.endsWith(".kt") -> call.respondRedirect("Default.kt") // relative path
            requestedPath.endsWith(".xml") -> call.respond(HttpStatusCode.Gone)
            else -> call.respondFile(File("files/index.html"))
        }
    }
}
```

### 靜態內容的 LastModified 與 Etag 標頭 {id="lastmodified-and-etag-headers-for-static-content"}

Ktor 3.3.0 引入了對靜態資源 `ETag` 和 `LastModified` 標頭的支援。當安裝了 [`ConditionalHeaders`](server-conditional-headers.md) 外掛程式時，你可以處理條件式標頭，以避免在內容自上次請求以來未發生變更時重新傳送內容主體：

```kotlin
staticFiles("/filesWithEtagAndLastModified", File("files")) {
    etag { resource -> EntityTagVersion("etag") }
    lastModified { resource -> GMTDate() }
}
```

這些值會根據各個資源動態計算並套用至回應中。

你也可以使用預先定義的提供者，例如使用資源內容的 SHA‑256 雜湊來產生強 `ETag`：

```kotlin
staticFiles("/filesWithStrongGeneratedEtag", File("files")) {
    etag(ETagProvider.StrongSha256)
}
```

### 開發模式自動重新載入限制 {id="development-mode-auto-reload-limitations"}

在 Ktor 3.2.0 中引入的[掛起模組函式支援](whats-new-320.md#suspendable-module-functions)導致了一個回歸問題，使得使用阻塞模組參照的應用程式無法正常運作自動重新載入。

此回歸問題在 3.3.0 中仍然存在，自動重新載入功能目前僅適用於 `suspend` 函式模組與設定檔參照。

支援的模組宣告範例：

```kotlin
// Supported — suspend function reference
embeddedServer(Netty, port = 8080, module = Application::mySuspendModule)

// Supported — configuration reference (application.conf / application.yaml)
ktor {
    application {
        modules = [ com.example.ApplicationKt.mySuspendModule ]
    }
}
```

我們計劃在未來的版本中恢復對阻塞函式參照的支援。在此之前，建議在 `development` 模式下優先使用 `suspend` 模組或設定檔參照。

### HTTP/2 明文 (h2c) 支援 {id="http2-h2c-support"}

Ktor 3.3.0 在 Netty 引擎中引入了對 HTTP/2 明文 (h2c) 的支援，允許在不使用 TLS 加密的情況下進行 HTTP/2 通訊。
此設定通常用於受信任的環境，例如本機測試或內部私有網路。

若要啟用 h2c，請在引擎設定中將 `enableH2c` 標記設定為 true。
如需更多資訊，請參閱 [HTTP/2 without TLS](server-http2.md#http2-without-tls)。

## Ktor Client {id="ktor-client"}

### SSE 回應主體緩衝區 {id="sse-response-body-buffer"}

在此之前，若在 SSE 發生錯誤後嘗試呼叫 `response.bodyAsText()`，會因為重複讀取（double-consume）問題而導致失敗。

Ktor 3.3.0 引入了可配置的診斷緩衝區，允許你擷取已處理的 SSE 資料以進行偵錯和錯誤處理。

你可以在安裝 [SSE 外掛程式](client-server-sent-events.topic)時進行全域緩衝區配置：

```kotlin
install(SSE) {
    bufferPolicy = SSEBufferPolicy.LastEvents(10)
}
```

或者針對單次呼叫進行配置：

```kotlin
client.sse(url, { bufferPolicy(SSEBufferPolicy.All) }) {
    // …
}
```

當 SSE 串流被讀取時，用戶端會在記憶體緩衝區中保留已處理資料的快照（無需從網路重新讀取）。如果發生錯誤，你可以安全地呼叫 `response?.bodyAsText()` 以進行記錄或診斷。

如需更多資訊，請參閱 [Response buffering](client-server-sent-events.topic#response-buffering)。

### WebRTC 用戶端 {id="webrtc-client"}

此版本在多平台專案中引入了實驗性的 WebRTC 用戶端支援，用於點對點（peer-to-peer）即時通訊。

WebRTC 可支援視訊通話、多人遊戲以及協作工具等應用程式。在此版本中，你現在可以使用統一的 Kotlin API 在 JavaScript/Wasm 和 Android 目標平台之間建立點對點連線並交換資料通道。其他目標平台（如 iOS、JVM 桌面版和 Native）計劃在未來版本中提供支援。

你可以透過為你的平台選擇引擎並提供配置來建立 `WebRtcClient`，這與 `HttpClient` 類似：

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
    context = appContext // Required: provide Android context
    defaultConnectionConfig = {
        iceServers = listOf(WebRtc.IceServer("stun:stun.l.google.com:19302"))
    }
}
```

</TabItem>

<TabItem title="iOS" group-key="ios">

```kotlin
val iosClient = WebRtcClient(IosWebRtc) {
    // the same configuration, no extra context needed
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

建立完成後，用戶端可以使用互動式連線建立（ICE）建立點對點連線。
協商完成後，節點之間可以開啟資料通道並交換訊息。

```kotlin
val connection = client.createPeerConnection()

// Add a remote ICE candidate (received via your signaling channel)
connection.addIceCandidate(WebRtc.IceCandidate(candidateString, sdpMid, sdpMLineIndex))

// Wait until all local candidates are gathered
connection.awaitIceGatheringComplete()

// Listen for incoming data channel events
connection.dataChannelEvents.collect { event ->
   when (event) {
     is Open -> println("Another peer opened a chanel: ${event.channel}")
     is Closed -> println("Data channel is closed")
     is Closing, is BufferedAmountLow, is Error -> println(event)
   }
}

// Create a channel and send/receive messages
val channel = connection.createDataChannel("chat")
channel.send("hello")
val answer = channel.receiveText()
```

有關使用方式與限制的詳細資訊，請參閱 [WebRTC client](client-webrtc.md) 文件。

### 更新 OkHttp 版本 {id="updated-okhttp-version"}

在 Ktor 3.3.0 中，Ktor 用戶端的 `OkHttp` 引擎已升級使用 OkHttp 5.1.0（先前為 4.12.0）。此主要版本升級可能會為直接與 OkHttp 互動的專案帶來 API 變更。此類專案應進行相容性確認。

### 統一的 OkHttp SSE 工作階段 {id="unified-okhttp-sse-session"}

OkHttp 引擎現在使用伺服器傳送事件（SSE）的標準 API，取代先前引入的 `OkHttpSSESession`。
此變更統一了所有用戶端引擎的 SSE 處理方式，並解決了 OkHttp 特定實作帶來的限制。

## Gradle 外掛程式 {id="gradle-plugin"}

### OpenAPI 規格產生 {id="openapi-spec-gen"}
<primary-label ref="experimental"/>

Ktor 3.3.0 透過 Gradle 外掛程式與編譯器外掛程式引入了實驗性的 OpenAPI 產生功能。這允許你在組建時直接從應用程式程式碼產生 OpenAPI 規格。

它提供了以下功能：
- 分析 Ktor 路由定義，並合併巢狀路由、區域擴充與資源路徑。
- 剖析前置的 KDoc 註解以提供 OpenAPI 元資料，包含：
    - 路徑、查詢、標頭、Cookie 與主體參數
    - 回應碼與型別
    - 安全性、描述、棄用資訊以及外部文件連結
- 從 `call.receive()` 與 `call.respond()` 推論請求與回應主體。

#### 產生 OpenAPI 規格 {id="generate-the-openapi-specification"}

若要從你的 Ktor 路由與 KDoc 註解產生 OpenAPI 規格檔案，請使用以下指令：

```shell
./gradlew buildOpenApi
```

#### 提供規格服務 {id="serve-the-specification"}

若要在執行階段提供產生的規格，你可以使用 [OpenAPI](server-openapi.md) 或 [SwaggerUI](server-swagger-ui.md) 外掛程式。

以下範例在 OpenAPI 端點提供產生的規格檔案：

```kotlin
routing {
    openAPI("/docs", swaggerFile = "openapi/generated.json")
}
```

如需有關此功能的更多詳細資訊，請參閱 [OpenAPI specification generation](openapi-spec-generation.md)。

## 共用 {id="shared"}

### 更新 Jetty 版本 {id="updated-jetty-version"}

Jetty 伺服器與用戶端引擎已升級使用 Jetty 12。對於大多數應用程式而言，此升級完全向後相容，但用戶端與伺服器程式碼現在在內部利用了更新後的 Jetty API。

如果你的專案直接使用 Jetty API，請注意這會帶來破壞性變更（breaking changes）。如需更多詳細資訊，請參閱[官方 Jetty 遷移指南](https://jetty.org/docs/jetty/12.1/programming-guide/migration/11-to-12.html)。