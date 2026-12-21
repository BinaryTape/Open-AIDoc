[//]: # (title: Ktorのリリース)

<show-structure for="chapter" depth="2"/>

Ktorは[セマンティックバージョニング（Semantic Versioning）](https://semver.org/)を採用しています。

- _メジャーバージョン_ (x.0.0): 下位互換性のないAPI変更を含みます。
- _マイナーバージョン_ (x.y.0): 下位互換性のある新機能を提供します。
- _パッチバージョン_ (x.y.z): 下位互換性のあるバグ修正を含みます。

各メジャーおよびマイナーリリースでは、正式リリース前に新機能をお試しいただけるよう、複数のプレビュー（EAP）バージョンも提供しています。詳細については、[Early Access Program](https://ktor.io/eap/)を参照してください。

## Gradleプラグイン {id="gradle"}

[Gradle Ktorプラグイン](https://github.com/ktorio/ktor-build-plugins)は、フレームワークと同じリリースサイクルで提供されます。
すべてのプラグインリリースは、[Gradle Plugin Portal](https://plugins.gradle.org/plugin/io.ktor.plugin)で確認できます。

## IntelliJ Ultimateプラグイン {id="intellij"}

[IntelliJ Ktorプラグイン](https://www.jetbrains.com/help/idea/ktor.html)は、Ktorフレームワークとは独立してリリースされ、[IntelliJ IDEA Ultimate](https://www.jetbrains.com/idea/download/other.html)と同じリリースサイクルを採用しています。

### 新しいリリースへのアップデート {id="update"}

IntelliJ Ktorプラグインを使用すると、Ktorプロジェクトを最新バージョンに移行できます。
詳細は、[Migrate projects](https://www.jetbrains.com/help/idea/ktor.html#migrate)セクションを参照してください。

## リリース詳細 {id="release-details"}

次の表は、最新のKtorリリースの詳細を示しています。

<table>

<tr>
<td>バージョン</td><td>リリース日</td><td>主な変更点</td>
</tr>

<tr>
<td>3.6.3</td><td>2026年12月17日</td><td>
<p>
NettyにおけるHTTP/2およびHTTP/3のヘッダー処理、ルーティングパフォーマンス、I/O書き込みの改善に加え、認証、304およびHEADレスポンスの処理、リクエストのキャンセル、WebSockets、SSE、プラットフォーム固有のエンジンに関する幅広い問題を修正したパッチリリースです。
</p>
<var name="version" value="3.6.3"/>

<p>
    <a href="https://github.com/ktorio/ktor/releases/tag/%version%">GitHubで変更履歴を確認</a>
</p>

</td>
</tr>

<tr>
<td>3.6.2</td><td>2026年11月25日</td><td>
<p>
クライアントとサーバーの両方にわたる複数のバグ修正を含み、接続処理、WebSocketの挙動、HTTPレスポンス処理、レート制限、エンジン固有のネットワーキングを改善したパッチリリースです。
</p>
<var name="version" value="3.6.2"/>

<p>
    <a href="https://github.com/ktorio/ktor/releases/tag/%version%">GitHubで変更履歴を確認</a>
</p>

</td>
</tr>

<tr>
<td>3.6.1</td><td>2026年10月30日</td><td>
<p>
接続管理、リクエストのキャンセル、ストリーミング、WebSockets、プラットフォーム固有のエンジンに関するさまざまな問題を修正するとともに、ルーティング、HTTP準拠性、リソース処理の改善をもたらしたパッチリリースです。
</p>
<var name="version" value="3.6.1"/>

<p>
    <a href="https://github.com/ktorio/ktor/releases/tag/%version%">GitHubで変更履歴を確認</a>
</p>

</td>
</tr>

<tr>
<td>3.6.0</td><td>2026年9月17日</td><td>
<p>
Netty向けの試験的なHTTP/3サポート、Kotlin Multiplatform向けのデフォルトクライアントエンジン、JVM WebRTCサポートの追加、その他クライアントとサーバー全体にわたる各種機能および改善を含むマイナーリリースです。
</p>
詳細については、<Links href="whats-new-360.md" summary="">Ktor 3.6.0の新機能</Links>を参照してください。
<var name="version" value="3.6.0"/>

<p>
    <a href="https://github.com/ktorio/ktor/releases/tag/%version%">GitHubで変更履歴を確認</a>
</p>

</td>
</tr>

<tr>
<td>3.5.2</td><td>2026年8月4日</td><td>
<p>
安定性とパフォーマンスに焦点を当てたパッチリリースで、強化されたレート制限サポート、テキスト処理パフォーマンスの回復、I/O処理、OpenAPI、設定に関する問題の修正が含まれています。
</p>
<var name="version" value="3.5.2"/>

<p>
    <a href="https://github.com/ktorio/ktor/releases/tag/%version%">GitHubで変更履歴を確認</a>
</p>

</td>
</tr>

<tr>
<td>3.5.1</td><td>2026年6月26日</td><td>
<p>
OpenAPIプラグインの改善、認証に関するKDocドキュメントの拡充、Kotlin 2.4コンパイラ互換性、HTTPおよびキャッシュの挙動、認証、WebRTCの安定性、JVM/Darwin/Android/Windowsにわたるプラットフォーム固有の問題を網羅する幅広いバグ修正を含むパッチリリースです。
</p>
<var name="version" value="3.5.1"/>

<p>
    <a href="https://github.com/ktorio/ktor/releases/tag/%version%">GitHubで変更履歴を確認</a>
</p>

</td>
</tr>

<tr>
<td>3.5.0</td><td>2026年5月15日</td><td>
<p>
RFC 7616 Digest認証のサポート、OkHttpおよびApache5用のカスタムDNSリゾルバー設定、リクエストパラメータのヘルパー関数の導入、その他設定、セッション、JavaScript互換性に関する改善を含むマイナーリリースです。
詳細については、<Links href="whats-new-350.md" summary="">Ktor 3.5.0の新機能</Links>を参照してください。
</p>
<var name="version" value="3.5.0"/>

<p>
    <a href="https://github.com/ktorio/ktor/releases/tag/%version%">GitHubで変更履歴を確認</a>
</p>

</td>
</tr>

<tr>
<td>3.4.3</td><td>2026年4月22日</td><td>
<p>
安定性に焦点を当てたパッチリリースで、OpenAPIスキーマ推論、クライアントエンジンのライフサイクル問題、いくつかの並行処理およびプラットフォーム固有のバグに対する修正が含まれています。
</p>
<var name="version" value="3.4.3"/>

<p>
    <a href="https://github.com/ktorio/ktor/releases/tag/%version%">GitHubで変更履歴を確認</a>
</p>

</td>
</tr>

<tr>
<td>3.4.2</td><td>2026年3月27日</td><td>
<p>
アロケーションの最適化とWebSocketの修正によりクライアントとエンジンのパフォーマンスを向上させるとともに、OpenAPI、ロギング、GraalVM互換性、Netty、Darwin、依存性注入（DI）、圧縮、証明書ピニング、Kotlin/Nativeにわたる広範な問題に対処したパッチリリースです。
</p>
<var name="version" value="3.4.2"/>

<p>
    <a href="https://github.com/ktorio/ktor/releases/tag/%version%">GitHubで変更履歴を確認</a>
</p>

</td>
</tr>

<tr>
<td>3.4.1</td><td>2026年3月4日</td><td>
<p>
<a href="whats-new-340.md#use-engine-dispatcher">3.4.0で導入されたFlow不変条件エラーの解決</a>や、適切な<code>StreamResetException</code>の伝播の復旧など、重要なリグレッション修正を含むパッチリリースです。また、パフォーマンスの改善、OpenAPIの強化、エンジンとプラットフォーム全体にわたる複数の安定性修正も含まれています。
</p>
<var name="version" value="3.4.1"/>

<p>
    <a href="https://github.com/ktorio/ktor/releases/tag/%version%">GitHubで変更履歴を確認</a>
</p>

</td>
</tr>

<tr>
<td>3.4.0</td><td>2026年1月23日</td><td>
<p>
ランタイム生成のOpenAPI仕様、ZstdおよびJackson 3のサポート、OkHttp向けの全二重ストリーミング（Duplex streaming）の導入、そしてフレームワーク全体の信頼性を強化する数十件のバグ修正を含むマイナーリリースです。
</p>
<var name="version" value="3.4.0"/>

<p>
    <a href="https://github.com/ktorio/ktor/releases/tag/%version%">GitHubで変更履歴を確認</a>
</p>

</td>
</tr>

<tr>
<td>3.3.3</td><td>2025年11月26日</td><td>
<p>
Jetty Clientにおける平文通信上のHTTP/2（h2c）サポートの追加、ロギングとOpenAPI生成の改善、エンジン、SSE処理、二重レスポンス、HTTP/2ヘッダー、クライアントキャッシュのバグ修正を含むパッチリリースです。
</p>
<var name="version" value="3.3.3"/>

<p>
    <a href="https://github.com/ktorio/ktor/releases/tag/%version%">GitHubで変更履歴を確認</a>
</p>

</td>
</tr>

<tr>
<td>3.3.2</td><td>2025年11月5日</td><td>
<p>
Darwin向けのSOCKSプロキシサポートの追加、WebRTCクライアントターゲットとJavaプロキシ処理の改善、HTTPリトライ、OpenAPI、キャッシュ、Android上でのNettyに関する複数の問題修正を含むパッチリリースです。
</p>
<var name="version" value="3.3.2"/>

<p>
    <a href="https://github.com/ktorio/ktor/releases/tag/%version%">GitHubで変更履歴を確認</a>
</p>

</td>
</tr>

<tr>
<td>3.3.1</td><td>2025年10月8日</td><td>
<p>
Kotlinを2.2.20にアップデートし、Content-Lengthのパースエラー、<code>ClientSSESession</code>のシリアライザー欠落、Nettyの設定およびシャットダウンに関するバグなど複数の問題を修正したほか、bootJar内での静的リソース提供のサポートを追加したパッチリリースです。
</p>
<var name="version" value="3.3.1"/>

<p>
    <a href="https://github.com/ktorio/ktor/releases/tag/%version%">GitHubで変更履歴を確認</a>
</p>

</td>
</tr>

<tr>
<td>3.3.0</td><td>2025年9月11日</td><td>
<p>
試験的なOpenAPI生成プレビュー、静的コンテンツ処理の改善、AndroidおよびJS/Wasm向けWebRTCクライアント、Jetty、OkHttp、Kotlin 2.2へのアップグレードなどの主要機能を含むマイナーリリースです。詳細については、<Links href="whats-new-330.md" summary="">Ktor 3.3.0の新機能</Links>を参照してください。
</p>
<var name="version" value="3.3.0"/>

<p>
    <a href="https://github.com/ktorio/ktor/releases/tag/%version%">GitHubで変更履歴を確認</a>
</p>

</td>
</tr>

<tr>
<td>3.2.3</td><td>2025年7月29日</td><td>
<p>
YAML設定処理、DI解決、Wasm/JSの安定性の改善に加え、マルチパートのパース、CIOの<code>100 Continue</code>レスポンスのフォーマット、<code>ByteReadChannel</code>における無限読み込みループ、サーバーのシャットダウン問題の修正を含むパッチリリースです。
</p>
<var name="version" value="3.2.3"/>

<p>
    <a href="https://github.com/ktorio/ktor/releases/tag/%version%">GitHubで変更履歴を確認</a>
</p>

</td>
</tr>

<tr>
<td>3.2.2</td><td>2025年7月14日</td><td>
<p>
SSEフィールドのシリアライズ順序を改善し、CORSプリフライト処理、テストアプリケーションのストリーミング、設定のデシリアライズのバグ、wasmJsおよびDarwinターゲットに影響を与えていた3.2.1からのリグレッションを含む各プラットフォームでのヘッダー欠落など、複数の問題を解決したパッチリリースです。
</p>
<var name="version" value="3.2.2"/>

<p>
    <a href="https://github.com/ktorio/ktor/releases/tag/%version%">GitHubで変更履歴を確認</a>
</p>

</td>
</tr>

<tr>
<td>3.2.1</td><td>2025年7月4日</td><td>
<p>
Time API、テンプレートエンジン、パブリッシングの改善に加え、プラグインの挙動、Netty、OkHttp、および3.2.0で発生した起動時の問題に対する重大なバグ修正を含むパッチリリースです。
</p>
<var name="version" value="3.2.1"/>

<p>
    <a href="https://github.com/ktorio/ktor/releases/tag/%version%">GitHubで変更履歴を確認</a>
</p>

</td>
</tr>

<tr>
<td>3.2.0</td><td>2025年6月12日</td><td>
<p>
型安全な設定のデシリアライズ、新しい依存性注入（DI）およびHTMXモジュール、Gradleバージョンカタログのサポート、suspendモジュールのサポートを導入したマイナーリリースです。詳細については、<Links href="whats-new-320.md" summary="">Ktor 3.2.0の新機能</Links>を参照してください。
</p>
<var name="version" value="3.2.0"/>

<p>
    <a href="https://github.com/ktorio/ktor/releases/tag/%version%">GitHubで変更履歴を確認</a>
</p>

</td>
</tr>

<tr>
<td>3.1.3</td><td>2025年5月5日</td><td><p>
バイト操作の高速化やマルチパート処理などのパフォーマンス向上、トークンリフレッシュ処理の安全性向上を含むパッチリリースです。また、メトリクスにおけるメモリ問題の修正、ヘッダー動作の改善、WebSockets、OkHttp、Apache5、Nettyにわたるバグ修正に加え、Kotlin 2.1.0をサポートするためのJTEアップデートも行われています。
</p>
<var name="version" value="3.1.3"/>

<p>
    <a href="https://github.com/ktorio/ktor/releases/tag/%version%">GitHubで変更履歴を確認</a>
</p>

</td>
</tr>

<tr>
<td>3.1.2</td><td>2025年3月27日</td><td><p>
Kotlinを2.1.20にアップデートし、Base64デコード、認証トークンのクリア、Androidサーバーの起動エラー、WebSocketヘッダーのフォーマット、SSEセッションのキャンセルなど、さまざまな問題を修正したパッチリリースです。
</p>
<var name="version" value="3.1.2"/>

<p>
    <a href="https://github.com/ktorio/ktor/releases/tag/%version%">GitHubで変更履歴を確認</a>
</p>

</td>
</tr>

<tr>
<td>3.1.1</td><td>2025年2月24日</td><td><p>
ロギングの改善とWebSocketのタイムアウト処理の修正を行ったパッチリリースです。HTTPキャッシュの不整合、フォームデータのコピーエラー、gzip処理のクラッシュ、セグメントプールの破損を引き起こす並行処理の問題など、複数のバグを修正しています。
</p>
<var name="version" value="3.1.1"/>

<p>
    <a href="https://github.com/ktorio/ktor/releases/tag/%version%">GitHubで変更履歴を確認</a>
</p>

</td>
</tr>

<tr>
<td>3.1.0</td><td>2025年2月11日</td><td><p>
各種SSE機能、CIOエンジンの拡張、WebSocketサポートを導入したマイナーリリースです。バイトチャネル処理、HTTPリクエストの失敗、並行処理の問題に関連する重大なバグを修正しつつ、プラットフォーム互換性、ロギング、認証を強化しています。
</p>
<var name="version" value="3.1.0"/>

<p>
    <a href="https://github.com/ktorio/ktor/releases/tag/%version%">GitHubで変更履歴を確認</a>
</p>

</td>
</tr>

<tr>
<td>3.0.3</td><td>2024年12月18日</td><td><p>
<code>browserProductionWebpack</code>のビルドエラー、gzip圧縮されたコンテンツの処理、<code>FormFieldLimit</code>設定の上書き修正など、各種バグ修正を含むパッチリリースです。また、コアのパフォーマンス改善と適切なテストアプリケーションのシャットダウンも含まれています。
</p>
<var name="version" value="3.0.3"/>

<p>
    <a href="https://github.com/ktorio/ktor/releases/tag/%version%">GitHubで変更履歴を確認</a>
</p>

</td>
</tr>

<tr>
<td>3.0.2</td><td>2024年12月4日</td><td><p>
レスポンスの破損、ボディの切り捨て、接続処理、不正なヘッダーに関連する複数のバグ修正に対処し、バイナリエンコーディングサポートの拡張とAndroid向けのパフォーマンス向上を行ったパッチリリースです。
</p>
<var name="version" value="3.0.2"/>

<p>
    <a href="https://github.com/ktorio/ktor/releases/tag/%version%">GitHubで変更履歴を確認</a>
</p>

</td>
</tr>

<tr>
<td>2.3.13</td><td>2024年11月20日</td><td><p>
バグ修正、セキュリティパッチ、改善を含み、<code>watchosDeviceArm64</code>ターゲットのサポートを追加したパッチリリースです。
</p>
<var name="version" value="2.3.13"/>

<p>
    <a href="https://github.com/ktorio/ktor/releases/tag/%version%">GitHubで変更履歴を確認</a>
</p>

</td>
</tr>

<tr>
<td>3.0.1</td><td>2024年10月29日</td><td><p>
クライアントおよびサーバーのロギングの改善と各種バグ修正を含むパッチリリースです。
</p>
<var name="version" value="3.0.1"/>

<p>
    <a href="https://github.com/ktorio/ktor/releases/tag/%version%">GitHubで変更履歴を確認</a>
</p>

</td>
</tr>

<tr>
<td>3.0.0</td><td>2024年10月9日</td><td><p>
Android Nativeターゲットのサポート追加など、改善とバグ修正を含むメジャーリリースです。
破壊的変更の詳細については、<Links href="migrating-3.md" summary="">移行ガイド</Links>を参照してください。
</p>
<var name="version" value="3.0.0"/>

<p>
    <a href="https://github.com/ktorio/ktor/releases/tag/%version%">GitHubで変更履歴を確認</a>
</p>

</td>
</tr>

<tr>
<td>3.0.0-rc-2</td><td>2024年10月2日</td><td><p>
破壊的変更を伴う各種改善、バグ修正、XMLのマルチプラットフォームサポートなどの新機能を含むメジャーリリース候補版（RC）です。
</p>
<var name="version" value="3.0.0-rc-2"/>

<p>
    <a href="https://github.com/ktorio/ktor/releases/tag/%version%">GitHubで変更履歴を確認</a>
</p>

</td>
</tr>

<tr>
<td>3.0.0-rc-1</td><td>2024年9月9日</td><td><p>
大幅な改善とバグ修正を含むメジャーリリース候補版（RC）です。このアップデートにより下位互換性が強化され、拡張された<code>staticZip</code>サポートが提供されます。
</p>
<var name="version" value="3.0.0-rc-1"/>

<p>
    <a href="https://github.com/ktorio/ktor/releases/tag/%version%">GitHubで変更履歴を確認</a>
</p>

</td>
</tr>

<tr>
<td>3.0.0-beta-2</td><td>2024年7月15日</td><td><p>
SSEサポートの改善やKotlin/Wasm用Ktorクライアントなど、各種改善とバグ修正を含むメジャープレリリースバージョンです。
</p>
<var name="version" value="3.0.0-beta-2"/>

<p>
    <a href="https://github.com/ktorio/ktor/releases/tag/%version%">GitHubで変更履歴を確認</a>
</p>

</td>
</tr>

<tr>
<td>2.3.12</td><td>2024年6月20日</td><td><p>
Ktor CoreおよびKtor Serverのバグ修正、NettyおよびOpenAPIのバージョン更新を含むパッチリリースです。
</p>
<var name="version" value="2.3.12"/>

<p>
    <a href="https://github.com/ktorio/ktor/releases/tag/%version%">GitHubで変更履歴を確認</a>
</p>

</td>
</tr>

<tr>
<td>2.3.11</td><td>2024年5月9日</td><td><p>
Test Clientのエンジンへのソケットタイムアウト適用に関するバグ修正を含むパッチリリースです。
</p>
<var name="version" value="2.3.11"/>

<p>
    <a href="https://github.com/ktorio/ktor/releases/tag/%version%">GitHubで変更履歴を確認</a>
</p>

</td>
</tr>

<tr>
<td>2.3.10</td><td>2024年4月8日</td><td><p>
CallLoggingおよびSSEサーバープラグインに関する各種バグ修正、Androidクライアントのロギング改善などを含むパッチリリースです。
</p>
<var name="version" value="2.3.10"/>

<p>
    <a href="https://github.com/ktorio/ktor/releases/tag/%version%">GitHubで変更履歴を確認</a>
</p>

</td>
</tr>

<tr>
<td>2.3.9</td><td>2024年3月4日</td><td><p>
ContentNegotiationクライアントプラグインのバグ修正や、HTTP経由でのセキュアクッキー送信のサポート追加を含むパッチリリースです。
</p>
<var name="version" value="2.3.9"/>

<p>
    <a href="https://github.com/ktorio/ktor/releases/tag/%version%">GitHubで変更履歴を確認</a>
</p>

</td>
</tr>

<tr>
<td>2.3.8</td><td>2024年1月31日</td><td><p>
URLBuilder、CORS、WebSocketプラグインに関する各種バグ修正を含むパッチリリースです。
</p>
<var name="version" value="2.3.8"/>

<p>
    <a href="https://github.com/ktorio/ktor/releases/tag/%version%">GitHubで変更履歴を確認</a>
</p>

</td>
</tr>

<tr>
<td>2.3.7</td><td>2023年12月7日</td><td>
<p>
ContentNegotiation、WebSockets、Native Serverのメモリ使用量に関するバグ修正を含むパッチリリースです。
</p>
<var name="version" value="2.3.7"/>

<p>
    <a href="https://github.com/ktorio/ktor/releases/tag/%version%">GitHubで変更履歴を確認</a>
</p>

</td>
</tr>

<tr>
<td>3.0.0-beta-1</td><td>2023年11月23日</td><td>
<p>
クライアントおよびサーバーのSSEサポートなど、各種改善とバグ修正を含むメジャープレリリースバージョンです。
</p>
<var name="version" value="3.0.0-beta-1"/>

<p>
    <a href="https://github.com/ktorio/ktor/releases/tag/%version%">GitHubで変更履歴を確認</a>
</p>

</td>
</tr>

<tr>
<td>2.3.6</td><td>2023年11月7日</td><td>
<p>
2.3.5で発生した破壊的変更への修正およびその他の各種バグ修正を含むパッチリリースです。
</p>
<var name="version" value="2.3.6"/>

<p>
    <a href="https://github.com/ktorio/ktor/releases/tag/%version%">GitHubで変更履歴を確認</a>
</p>

</td>
</tr>

<tr>
<td>2.3.5</td><td>2023年10月5日</td><td>
<p>
DarwinおよびApache5エンジン設定の修正を含むパッチリリースです。
</p>
<var name="version" value="2.3.5"/>

<p>
    <a href="https://github.com/ktorio/ktor/releases/tag/%version%">GitHubで変更履歴を確認</a>
</p>

</td>
</tr>

<tr>
<td>2.3.4</td><td>2023年8月31日</td><td>
<p>
HTTP CookieヘッダーおよびNoTransformationFoundExceptionエラーに関するバグ修正を含むパッチリリースです。
</p>
<var name="version" value="2.3.4"/>

<p>
    <a href="https://github.com/ktorio/ktor/releases/tag/%version%">GitHubで変更履歴を確認</a>
</p>

</td>
</tr>

<tr>
<td>2.3.3</td><td>2023年8月1日</td><td>
<p>
<code>linuxArm64</code>向けのクライアントおよびサーバーのサポート追加と、各種バグ修正を含むパッチリリースです。
</p>
<var name="version" value="2.3.3"/>

<p>
    <a href="https://github.com/ktorio/ktor/releases/tag/%version%">GitHubで変更履歴を確認</a>
</p>

</td>
</tr>

<tr>
<td>2.3.2</td><td>2023年6月28日</td><td>
<p>
Kotlinバージョンを<code>1.8.22</code>へアップグレードし、各種バグ修正を行ったパッチリリースです。
</p>
<var name="version" value="2.3.2"/>

<p>
    <a href="https://github.com/ktorio/ktor/releases/tag/%version%">GitHubで変更履歴を確認</a>
</p>

</td>
</tr>

<tr>
<td>2.3.1</td><td>2023年5月31日</td><td>
<p>
サーバー設定の改善と各種バグ修正を含むパッチリリースです。
</p>
<var name="version" value="2.3.1"/>

<p>
    <a href="https://github.com/ktorio/ktor/releases/tag/%version%">GitHubで変更履歴を確認</a>
</p>

</td>
</tr>

<tr>
<td>2.3.0</td><td>2023年4月19日</td><td>
<p>
複数設定ファイルのサポート、ルーティングにおける正規表現パターンの追加などを含む機能リリースです。
</p>
<var name="version" value="2.3.0"/>

<p>
    <a href="https://github.com/ktorio/ktor/releases/tag/%version%">GitHubで変更履歴を確認</a>
</p>

</td>
</tr>

<tr>
<td>2.2.4</td><td>2023年2月28日</td><td>
<p>
HTTPクライアント、ルーティング、ContentNegotiationに関する各種バグ修正を含むパッチリリースです。
</p>
<var name="version" value="2.2.4"/>

<p>
    <a href="https://github.com/ktorio/ktor/releases/tag/%version%">GitHubで変更履歴を確認</a>
</p>

</td>
</tr>

<tr>
<td>2.2.3</td><td>2023年1月31日</td><td>
<p>
OAuth2のマルチプラットフォーム機能や各種バグ修正を含むパッチリリースです。
</p>
<var name="version" value="2.2.3"/>

<p>
    <a href="https://github.com/ktorio/ktor/releases/tag/%version%">GitHubで変更履歴を確認</a>
</p>

</td>
</tr>

<tr>
<td>2.2.2</td><td>2023年1月3日</td><td>
<p>
<code>2.2.1</code>のバグ修正、Swaggerプラグインの改善と修正などを含むパッチリリースです。
</p>
<var name="version" value="2.2.2"/>

<p>
    <a href="https://github.com/ktorio/ktor/releases/tag/%version%">GitHubで変更履歴を確認</a>
</p>

</td>
</tr>

<tr>
<td>2.2.1</td><td>2022年12月7日</td><td>
<p>
<code>2.2.0</code>で発生した<code>java.lang.NoClassDefFoundError: kotlinx/atomicfu/AtomicFU</code>エラーに対するパッチリリースです。
</p>
<var name="version" value="2.2.1"/>

<p>
    <a href="https://github.com/ktorio/ktor/releases/tag/%version%">GitHubで変更履歴を確認</a>
</p>

</td>
</tr>

<tr>
<td>2.2.0</td><td>2022年12月7日</td><td>
<p>
Swagger UIのホスティング、新しいプラグインAPI、Sessionsのマルチプラットフォームサポートなど、多数の新機能を含むリリースです。
詳細については、<Links href="migration-to-22x.md" summary="">2.0.xから2.2.xへの移行</Links>ガイドを参照してください。
</p>
<var name="version" value="2.2.0"/>

<p>
    <a href="https://github.com/ktorio/ktor/releases/tag/%version%">GitHubで変更履歴を確認</a>
</p>

</td>
</tr>

<tr>
<td>2.1.3</td><td>2022年10月26日</td><td>
<p>
各種バグ修正を含むパッチリリースです。
</p>
<var name="version" value="2.1.3"/>

<p>
    <a href="https://github.com/ktorio/ktor/releases/tag/%version%">GitHubで変更履歴を確認</a>
</p>

</td>
</tr>

<tr>
<td>2.1.2</td><td>2022年9月29日</td><td>
<p>
ルーティング、テストエンジン、Ktorクライアントにおけるバグ修正を含むパッチリリースです。
</p>
<var name="version" value="2.1.2"/>

<p>
    <a href="https://github.com/ktorio/ktor/releases/tag/%version%">GitHubで変更履歴を確認</a>
</p>

</td>
</tr>

<tr>
<td>2.1.1</td><td>2022年9月6日</td><td>
<p>
Ktorクライアントおよびサーバーにおける各種バグ修正を含むパッチリリースです。
</p>
<var name="version" value="2.1.1"/>

<p>
    <a href="https://github.com/ktorio/ktor/releases/tag/%version%">GitHubで変更履歴を確認</a>
</p>

</td>
</tr>

<tr>
<td>2.1.0</td><td>2022年8月11日</td><td>
<p>
YAML設定のサポートを追加し、その他の各種改善やバグ修正を行ったマイナーリリースです。
</p>
<var name="version" value="2.1.0"/>

<p>
    <a href="https://github.com/ktorio/ktor/releases/tag/%version%">GitHubで変更履歴を確認</a>
</p>

</td>
</tr>

<tr>
<td>2.0.3</td><td>2022年6月28日</td><td>
<p>
バグ修正を含み、<code>kotlinx.coroutines</code>のバージョンを<code>1.6.2</code>にアップグレードしたパッチリリースです。
</p>
<var name="version" value="2.0.3"/>

<p>
    <a href="https://github.com/ktorio/ktor/releases/tag/%version%">GitHubで変更履歴を確認</a>
</p>

</td>
</tr>

<tr>
<td>2.0.2</td><td>2022年5月27日</td><td>
<p>
各種改善、バグ修正、依存関係のバージョンアップグレードを含むパッチリリースです。
</p>
<var name="version" value="2.0.2"/>

<p>
    <a href="https://github.com/ktorio/ktor/releases/tag/%version%">GitHubで変更履歴を確認</a>
</p>

</td>
</tr>

<tr>
<td>2.0.1</td><td>2022年4月28日</td><td>
<p>
各種バグ修正を行い、Kotlinのバージョンを<code>1.6.21</code>に更新したパッチリリースです。
</p>
<var name="version" value="2.0.1"/>

<p>
    <a href="https://github.com/ktorio/ktor/releases/tag/%version%">GitHubで変更履歴を確認</a>
</p>

</td>
</tr>

<tr>
<td>2.0.0</td><td>2022年4月11日</td><td>
<p>
APIドキュメントの更新とさまざまな新機能を含むメジャーリリースです。破壊的変更の詳細や<code>1.x.x</code>からの移行方法については、<Links href="migration-to-20x.md" summary="">移行ガイド</Links>を参照してください。
</p>
<var name="version" value="2.0.0"/>

<p>
    <a href="https://github.com/ktorio/ktor/releases/tag/%version%">GitHubで変更履歴を確認</a>
</p>

</td>
</tr>

<tr>
<td>1.6.8</td><td>2022年3月15日</td><td>
<p>
依存関係のバージョンアップグレードを含むパッチリリースです。
</p>
<var name="version" value="1.6.8"/>

<p>
    <a href="https://github.com/ktorio/ktor/releases/tag/%version%">GitHubで変更履歴を確認</a>
</p>

</td>
</tr>

</table>