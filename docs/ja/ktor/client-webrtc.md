[//]: # (title: WebRTCクライアント)

<show-structure for="chapter" depth="2"/>
<primary-label ref="experimental"/>

<var name="artifact_name" value="ktor-client-webrtc"/>
<var name="ktor_version_catalog_name" value="ktorLibs.client.webrtc"/>
<tldr>
    <p>
        <b>必須依存関係</b>: <code>io.ktor:%artifact_name%</code>
    </p>
    <p>
        <b>サポートされているプラットフォーム</b>: JS/Wasm、Android、iOS、JVM
    </p>   
    <p>
        <b>コード例</b>: <a href="https://github.com/ktorio/ktor-chat/">ktor-chat</a>
    </p>
</tldr>
<link-summary>
    WebRTCクライアントにより、マルチプラットフォームプロジェクトでリアルタイムのピアツーピア通信が可能になります。
</link-summary>

Web Real-Time Communication（WebRTC）は、ブラウザやネイティブアプリでリアルタイムのピアツーピア通信を行うための一連の標準規格およびAPIです。

KtorのWebRTCクライアントにより、マルチプラットフォームプロジェクトでリアルタイムのピアツーピア通信が可能になります。WebRTCを使用すると、次のような機能を構築できます。

* ビデオ通話および音声通話
* マルチプレイヤーゲーム
* ホワイトボードやエディタなどのコラボレーションアプリケーション
* クライアント間の低遅延データ交換

## 依存関係の追加 {id="add-dependencies"}

`WebRtcClient`を使用するには、ビルドスクリプトに`%artifact_name%`アーティファクトを含める必要があります。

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

## クライアントの作成 {id="create-a-client"}

`WebRtcClient`を作成する際は、ターゲットプラットフォームに基づいてエンジンを選択します。

* JS/Wasm: `JsWebRtc`は、ブラウザの[WebRTC](https://developer.mozilla.org/en-US/docs/Web/API/WebRTC_API)および[Media Capture and Streams](https://developer.mozilla.org/en-US/docs/Web/API/Media_Capture_and_Streams_API) APIを使用します。
* Android: `AndroidWebRtc`は、事前コンパイルされた[Stream WebRTC library for Android](https://github.com/GetStream/webrtc-android)およびAndroidメディアAPIを使用します。
* iOS: `IosWebRtc`は、[WebRTC SDK](https://github.com/webrtc-sdk)およびネイティブの[AVFoundation](https://developer.apple.com/documentation/avfoundation)フレームワークを使用します。
* JVM: `JvmWebRtc`は、[webrtc-java](https://github.com/devopvoid/webrtc-java)によって提供されるネイティブWebRTCバインディングを使用します。

その後、`HttpClient`と同様にプラットフォーム固有の設定を指定できます。[ICE](#ice)が正しく動作するにはSTUN/TURNサーバーが必要です。[coturn](https://github.com/coturn/coturn)などの既存のソリューションを使用できます。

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
    context = appContext // 必須: Androidコンテキストを指定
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

## 接続の作成とSDPネゴシエーション {id="create-a-connection-and-negotiate-sdp"}

`WebRtcClient`を作成した後の次のステップは、ピア接続を作成することです。
ピア接続は、2つのクライアント間のリアルタイム通信を管理するコアオブジェクトです。

接続を確立するために、WebRTCはSession Description Protocol（SDP）を使用します。これには3つのステップが含まれます。

1. 一方のピア（発信側 / caller）がオファー（offer）を作成します。
2. もう一方のピア（着信側 / callee）がアンサー（answer）で応答します。
3. 両方のピアが互いの記述（Description）を適用してセットアップを完了します。

```kotlin
// 発信側が接続とオファーを作成
val caller = jsClient.createPeerConnection()
val offer = caller.createOffer()
caller.setLocalDescription(offer)
// シグナリング機構を介してリモートピアにoffer.sdpを送信

// 着信側がオファーを受信してアンサーを作成
val callee = jsClient.createPeerConnection()
callee.setRemoteDescription(
    WebRtc.SessionDescription(WebRtc.SessionDescriptionType.OFFER, remoteOfferSdp)
)
val answer = callee.createAnswer()
callee.setLocalDescription(answer)
// シグナリングを介して発信側にanswer.sdpを返送

// 発信側がアンサーを適用
caller.setRemoteDescription(
    WebRtc.SessionDescription(WebRtc.SessionDescriptionType.ANSWER, remoteAnswerSdp)
)
```

## ICE candidateの交換 {id="ice"}

SDPネゴシエーションが完了した後も、ピアはネットワークを越えて接続する方法を見つける必要があります。[Interactive Connectivity Establishment（ICE）](https://en.wikipedia.org/wiki/Interactive_Connectivity_Establishment)により、ピア同士が相互のネットワークパスを発見できるようになります。

* 各ピアは自身のICE candidateを収集します。
* これらのcandidateは、選択したシグナリングチャネルを通じて相手ピアに送信する必要があります。
* 両方のピアが互いのcandidateを追加すると、接続が確立できます。

```kotlin
// ローカルのcandidateを収集して送信
scope.launch {
    caller.iceCandidates.collect { candidate ->
        // リモートピアにcandidate.candidate、candidate.sdpMid、candidate.sdpMLineIndexを送信
    }
}

// リモートのcandidateを受信して追加
callee.addIceCandidate(WebRtc.IceCandidate(candidateString, sdpMid, sdpMLineIndex))

// 任意で、すべてのcandidateが収集されるまで待機
callee.awaitIceGatheringComplete()
```

> Ktorはシグナリングを提供しません。オファー、アンサー、およびICE candidateの交換には、WebSocket、HTTP、またはその他のトランスポートを使用してください。
> 
{style="note"}

## データチャネルの使用 {id="use-a-data-channel"}

WebRTCはデータチャネルをサポートしており、ピア間で任意のメッセージを交換できます。これはチャット、マルチプレイヤーゲーム、コラボレーションツール、またはクライアント間の低遅延メッセージングに役立ちます。

### チャネルの作成 {id="creating-a-channel"}

一方の側でチャネルを作成するには、`.createDataChannel()`メソッドを使用します。

```kotlin
val channel = caller.createDataChannel("chat")
```

その後、もう一方の側でデータチャネルのイベントをリッスンできます。

```kotlin
scope.launch {
    callee.dataChannelEvents.collect { event ->
        when (event) {
            is DataChannelEvent.Open -> println("Channel opened: ${event.channel}")
            is DataChannelEvent.Closing -> println("Channel closing: ${event.channel}")
            is DataChannelEvent.Closed -> println("Channel closed: ${event.channel}")
            is DataChannelEvent.BufferedAmountLow ->
                println("Buffered amount is low: ${event.channel}")
            is DataChannelEvent.Error ->
                println("Channel error: ${event.reason}")
        }
    }
}
```

`DataChannelEvent`は以下のイベントを表すことができます。

* `Open`: チャネルのデータの送受信準備が完了しました。
* `Closing`: チャネルのクローズが開始されました。
* `Closed`: チャネルがクローズされました。
* `BufferedAmountLow`: バッファリングされた送信データの量が`bufferedAmountLowThreshold`以下に減少しました。
* `Error`: チャネルでエラーが発生しました。このイベントはJVMでは送出されません。送信失敗時は代わりに`WebRtc.IOException`がスローされます。

`BufferedAmountLow`を受信するには、チャネルにしきい値を設定します。

```kotlin
channel.setBufferedAmountLowThreshold(16 * 1024)
```

### メッセージの送信と受信 {id="sending-and-receiving-messages"}

チャネルは、Kotlin開発者におなじみの`Channel`のようなAPIを使用します。

```kotlin
// メッセージを送信
scope.launch { channel.send("hello") }

// メッセージを受信
scope.launch { println("received: " + channel.receiveText()) }
```

## メディアトラックの追加と監視 {id="add-and-observe-media-tracks"}

データチャネルに加えて、WebRTCは音声とビデオのメディアトラックをサポートしています。これにより、ビデオ通話や画面共有などのアプリケーションを構築できます。

### ローカルトラックの作成 {id="creating-local-tracks"}

ローカルデバイス（マイク、カメラ）からオーディオトラックまたはビデオトラックを要求できます。

```kotlin
val audio = rtcClient.createAudioTrack {
    echoCancellation = true
}
val video = rtcClient.createVideoTrack {
    width = 1280
    height = 720
}

val pc = jsClient.createPeerConnection()
pc.addTrack(audio)
pc.addTrack(video)
```

メディアのキャプチャはプラットフォーム固有です。

* Webでは、`navigator.mediaDevices.getUserMedia`を使用します。
* Androidでは、Camera2 APIを使用します。カメラとマイクのパーミッションは別途要求する必要があります。
* iOSでは、AVFoundation APIを使用します。必要なパーミッションも別途要求する必要があります。
* JVMでは、[webrtc-java](https://github.com/devopvoid/webrtc-java)を使用してシステムのカメラとマイクにアクセスします。OSがユーザーにパーミッションを求めるプロンプトを表示する場合があります。

クライアントは、指定された制約に基づいて最適なメディアデバイスを選択します。適切なデバイスが利用できない場合は、`WebRtcMedia.DeviceException`をスローします。

> `WebRtcClient`、`WebRtcPeerConnection`、`WebRtcMedia.Track`、およびその他のインターフェースは`AutoCloseable`を実装しています。リソースが不要になったら、`close()`関数を呼び出して解放してください。
> 
{style="note"}

### リモートトラックの受信 {id="receiving-remote-tracks"}

リモートのメディアトラックをリッスンすることもできます。

```kotlin
scope.launch {
    pc.trackEvents.collect { event ->
        when (event) {
            is TrackEvent.Add -> println("Remote track added: ${event.track.id}")
            is TrackEvent.Remove -> println("Remote track removed: ${event.track.id}")
        }
    }
}
```

## プラットフォーム固有のロジック {id="platform-specific-logic"}

このAPIは高レベルの抽象化を提供しますが、プラットフォーム固有のAPIへのアクセスが必要となるユースケースもあります。基盤となる実装を取得するには、`.getNative()`拡張関数を使用できます。iOSの`WebRTC-SDK` CocoaPodを除き、プラットフォーム固有のライブラリは推移的ライブラリとして公開されています。

<Tabs group="platform" id="platform-specific-logic-tabs">
<TabItem title="JS/Wasm" group-key="js-wasm">

```kotlin
// DOM APIは`kotlin-wrappers`からインポートされます

val videoTrack = rtcClient.createVideoTrack()
val jsStream = MediaStream().apply {
    val nativeTrack: MediaStreamTrack = videoTrack.getNative()
    addTrack(nativeTrack)
}

// ビデオのレンダリングを開始
val videoElement = document.createElement("video") as HTMLVideoElement
videoElement.srcObject = jsStream
videoElement.autoplay = true

// ビデオのレンダリングを停止
videoElement.srcObject = null
```

</TabItem>
<TabItem title="Android" group-key="android">

```kotlin
val eglBase = org.webrtc.EglBase.create() // アプリ内で一意である必要があります

val videoTrack = rtcClient.createVideoTrack()
val nativeTrack: org.webrtc.VideoTrack = videoTrack.getNative()

// 受信ビデオフレームをレンダリングするためのサーフェスを作成
val renderer = org.webrtc.SurfaceViewRenderer()
renderer.init(eglBase.eglBaseContext, null)

// ビデオのレンダリングを開始
videoTrack.addSink(renderer)

// ビデオのレンダリングを停止
videoTrack.removeSink(renderer)
renderer.release()
```

</TabItem>

<TabItem title="iOS" group-key="ios">

```kotlin
val videoTrack = rtcClient.createVideoTrack()
val nativeTrack: RTCVideoTrack = videoTrack.getNative()

// 受信ビデオフレームをレンダリングするためのサーフェスを作成
val videoView = RTCMTLVideoView() // iOS UIKit View

// ビデオのレンダリングを開始
nativeTrack.addRenderer(videoView)

// ビデオのレンダリングを停止
nativeTrack.removeRenderer(videoView)
```

`WebRTC-SDK` APIを使用するには、手動でインストールする必要があります。

```kotlin
// build.gradle.kts
kotlin {
    cocoapods {
        pod("WebRTC-SDK") {
            version = "137.7151.04" // またはそれ以降
            // デフォルトのモジュール名は`WebRTC-SDK`です。利便性のために変更できます
            moduleName = "WebRTC"
            packageName = "WebRTC"
        }
    }
}
```

</TabItem>

<TabItem title="JVM" group-key="jvm">

```kotlin
val videoTrack = rtcClient.createVideoTrack()
val nativeTrack: dev.onvoid.webrtc.media.video.VideoTrack = videoTrack.getNative()

// 組み込みのビデオビューはありません。sinkをアタッチし、
// Swing、JavaFX、Compose、またはその他のUIツールキットでフレームをレンダリングします。
nativeTrack.addSink { frame ->
    // frame.bufferをUIに描画し、その後frame.release()を実行
}
```

</TabItem>
</Tabs>

```kotlin
// Android、iOS、JVMでは、`getNative()`を使用せずにオーディオトラックの再生を開始/停止できます
// ブラウザでは、引き続き<audio/>要素を作成する必要があります。

val audio = rtcClient.createAudioTrack()
// オーディオの再生を開始
audio.enable(true)
// オーディオの再生を停止
audio.enable(false)
```

> これらのスニペットはCompose Multiplatformで使用できますが、そのライフサイクルは考慮されていません。完全な統合については、[Ktor Chat](https://github.com/ktorio/ktor-chat)の例を参照してください。
> 
{style="note"}

## 制限事項 {id="limitations"}

WebRTCクライアントは実験的（experimental）であり、以下の制限事項があります。

* **シグナリング:** シグナリングは含まれていません。WebSocketやHTTPなどを使用して別途実装する必要があります。
* **プラットフォームのサポート:** クライアントはJavaScript/Wasm、Android、iOS、およびJVMデスクトップをサポートしています。Kotlin/Nativeのサポートは将来のリリースで予定されています。
* **パーミッション:** パーミッションはアプリケーション側で処理する必要があります。ブラウザはマイクやカメラへのアクセス時にユーザーにプロンプトを表示します。AndroidおよびiOSでは実行時パーミッションの要求が必要です。JVMでは、カメラおよびマイクへのアクセスはオペレーティングシステムレベルで許可されます。
* **JVMの制限事項:** Candidateのプリフェッチはサポートされていません。`iceCandidatePoolSize`は`0`にするか省略する必要があります。`facingMode`、`aspectRatio`、`resizeMode`のビデオ制約はサポートされておらず、設定すると例外がスローされます。`DataChannelEvent.Error`は送出されません。
* **メディア機能:** 基本的なオーディオおよびビデオトラックのみがサポートされています。画面共有、デバイス選択、サイマルキャスト（simulcast）、高度なRTP機能はまだ利用できません。
* **接続統計:** 統計情報は利用可能ですが、プラットフォームによって異なり、統一されたスキーマには従っていません。