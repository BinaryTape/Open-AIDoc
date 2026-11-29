[//]: # (title: Ktor 發行版本)

<show-structure for="chapter" depth="2"/>

Ktor 遵循[語意化版本（Semantic Versioning）](https://semver.org/)規範：

- **主要版本** (x.0.0) 包含不相容的 API 變更。
- **次要版本** (x.y.0) 提供回溯相容的新功能。
- **修訂版本** (x.y.z) 包含回溯相容的修正。

針對每個主要與次要發行版本，我們也會發佈數個預覽版本（EAP），以便您在正式釋出前搶先體驗新功能。如需更多詳細資訊，請參閱[早期體驗計劃（Early Access Program）](https://ktor.io/eap/)。

## Gradle 外掛程式 {id="gradle"}

[Gradle Ktor 外掛程式](https://github.com/ktorio/ktor-build-plugins)與此架構採用相同的發布週期。
您可以在 [Gradle Plugin Portal](https://plugins.gradle.org/plugin/io.ktor.plugin) 上找到所有外掛程式的發行版本。

## IntelliJ Ultimate 外掛程式 {id="intellij"}

[IntelliJ Ktor 外掛程式](https://www.jetbrains.com/help/idea/ktor.html)獨立於 Ktor 架構進行發佈，
並使用與 [IntelliJ IDEA Ultimate](https://www.jetbrains.com/idea/download/other.html) 相同的發佈週期。

### 更新至新版本 {id="update"}

IntelliJ Ktor 外掛程式可讓您將 Ktor 專案遷移至最新版本。
您可以從[遷移專案](https://www.jetbrains.com/help/idea/ktor.html#migrate)章節了解更多資訊。

## 版本詳細資訊 {id="release-details"}

下表列出了最新 Ktor 發行版本的詳細資訊。

<table>

<tr>
<td>版本</td><td>發行日期</td><td>重點摘要</td>
</tr>

<tr>
<td>3.6.2</td><td>2026 年 11 月 25 日</td><td>
<p>
修訂版本，包含針對用戶端與伺服器端的多項錯誤修正，改善了連線處理、WebSocket 行為、HTTP 回應處理、速率限制（rate limiting）以及特定引擎的網路連線能力。
</p>
<var name="version" value="3.6.2"/>

<p>
    <a href="https://github.com/ktorio/ktor/releases/tag/%version%">在 GitHub 上查看變更記錄</a>
</p>

</td>
</tr>

<tr>
<td>3.6.1</td><td>2026 年 10 月 30 日</td><td>
<p>
修訂版本，修復了連線管理、請求取消、串流、WebSocket 和平台專屬引擎的各項問題，同時改進了路由、HTTP 規範合規性以及資源處理。
</p>
<var name="version" value="3.6.1"/>

<p>
    <a href="https://github.com/ktorio/ktor/releases/tag/%version%">在 GitHub 上查看變更記錄</a>
</p>

</td>
</tr>

<tr>
<td>3.6.0</td><td>2026 年 9 月 17 日</td><td>
<p>
次要版本，為 Netty 新增了實驗性的 HTTP/3 支援、針對 Kotlin Multiplatform 新增預設用戶端引擎、JVM WebRTC 支援，以及橫跨用戶端與伺服器端的其他功能與改進。
</p>
如需更多詳細資訊，請參閱 <Links href="whats-new-360.md" summary="">Ktor 3.6.0 的新功能</Links>。
<var name="version" value="3.6.0"/>

<p>
    <a href="https://github.com/ktorio/ktor/releases/tag/%version%">在 GitHub 上查看變更記錄</a>
</p>

</td>
</tr>

<tr>
<td>3.5.2</td><td>2026 年 8 月 4 日</td><td>
<p>
專注於穩定性與效能的修訂版本，增強了速率限制支援、恢復了文字處理效能，並修復了 I/O 處理、OpenAPI 及配置問題。
</p>
<var name="version" value="3.5.2"/>

<p>
    <a href="https://github.com/ktorio/ktor/releases/tag/%version%">在 GitHub 上查看變更記錄</a>
</p>

</td>
</tr>

<tr>
<td>3.5.1</td><td>2026 年 6 月 26 日</td><td>
<p>
修訂版本，包含 OpenAPI 外掛程式的改進、擴充驗證相關的 KDoc 文件，以及涵蓋 Kotlin 2.4 編譯器相容性、HTTP 與快取行為、驗證、WebRTC 穩定性，以及 JVM、Darwin、Android 和 Windows 各平台專屬問題的廣泛錯誤修正。
</p>
<var name="version" value="3.5.1"/>

<p>
    <a href="https://github.com/ktorio/ktor/releases/tag/%version%">在 GitHub 上查看變更記錄</a>
</p>

</td>
</tr>

<tr>
<td>3.5.0</td><td>2026 年 5 月 15 日</td><td>
<p>
次要版本，引入了 RFC 7616 Digest 驗證支援、OkHttp 與 Apache5 的自訂 DNS 解析器配置、請求參數輔助函式，以及配置、工作階段和 JavaScript 相容性方面的其他改進。
如需更多詳細資訊，請參閱 <Links href="whats-new-350.md" summary="">Ktor 3.5.0 的新功能</Links>。
</p>
<var name="version" value="3.5.0"/>

<p>
    <a href="https://github.com/ktorio/ktor/releases/tag/%version%">在 GitHub 上查看變更記錄</a>
</p>

</td>
</tr>

<tr>
<td>3.4.3</td><td>2026 年 4 月 22 日</td><td>
<p>
專注於穩定性的修訂版本，修正了 OpenAPI 架構推論、用戶端引擎生命週期問題，以及數個並行與平台專屬錯誤。
</p>
<var name="version" value="3.4.3"/>

<p>
    <a href="https://github.com/ktorio/ktor/releases/tag/%version%">在 GitHub 上查看變更記錄</a>
</p>

</td>
</tr>

<tr>
<td>3.4.2</td><td>2026 年 3 月 27 日</td><td>
<p>
修訂版本，透過記憶體分配最佳化與 WebSocket 修正提升了用戶端與引擎的效能，並解決了涉及 OpenAPI、記錄、GraalVM 相容性、Netty、Darwin、相依注入、壓縮、憑證鎖定（certificate pinning）和 Kotlin/Native 的廣泛問題。
</p>
<var name="version" value="3.4.2"/>

<p>
    <a href="https://github.com/ktorio/ktor/releases/tag/%version%">在 GitHub 上查看變更記錄</a>
</p>

</td>
</tr>

<tr>
<td>3.4.1</td><td>2026 年 3 月 4 日</td><td>
<p>
包含重要迴歸修正的修訂版本，解決了
<a href="whats-new-340.md#use-engine-dispatcher">3.4.0 中引入的 Flow 不變性錯誤</a>，並恢復了正確的
<code>StreamResetException</code> 傳遞。該版本還包含了效能提升、OpenAPI 增強，以及跨引擎與跨平台的多項穩定性修正。
</p>
<var name="version" value="3.4.1"/>

<p>
    <a href="https://github.com/ktorio/ktor/releases/tag/%version%">在 GitHub 上查看變更記錄</a>
</p>

</td>
</tr>

<tr>
<td>3.4.0</td><td>2026 年 1 月 23 日</td><td>
<p>
次要版本，引入了執行時期產生的 OpenAPI 規格、Zstd 和 Jackson 3 支援、OkHttp 的雙工串流（duplex streaming），以及強化整個架構可靠性的數十項錯誤修正。
</p>
<var name="version" value="3.4.0"/>

<p>
    <a href="https://github.com/ktorio/ktor/releases/tag/%version%">在 GitHub 上查看變更記錄</a>
</p>

</td>
</tr>

<tr>
<td>3.3.3</td><td>2025 年 11 月 26 日</td><td>
<p>
修訂版本，在 Jetty Client 上新增了明文 HTTP/2（h2c）支援、改善了記錄與 OpenAPI 產生功能，並修正了引擎、SSE 處理、重複回應、HTTP/2 標頭以及用戶端快取中的錯誤。
</p>
<var name="version" value="3.3.3"/>

<p>
    <a href="https://github.com/ktorio/ktor/releases/tag/%version%">在 GitHub 上查看變更記錄</a>
</p>

</td>
</tr>

<tr>
<td>3.3.2</td><td>2025 年 11 月 5 日</td><td>
<p>
修訂版本，為 Darwin 新增了 SOCKS 代理支援、改進了 WebRTC 用戶端目標平台和 Java 代理處理，並修復了 HTTP 重試、OpenAPI、快取以及 Android 上的 Netty 等多項問題。
</p>
<var name="version" value="3.3.2"/>

<p>
    <a href="https://github.com/ktorio/ktor/releases/tag/%version%">在 GitHub 上查看變更記錄</a>
</p>

</td>
</tr>

<tr>
<td>3.3.1</td><td>2025 年 10 月 8 日</td><td>
<p>
修訂版本，將 Kotlin 更新至 2.2.20，並修正了多項問題，包括 Content-Length 剖析錯誤、<code>ClientSSESession</code> 缺少序列化器、Netty 配置與關閉問題，並新增了在 bootJar 中提供靜態資源的支援。
</p>
<var name="version" value="3.3.1"/>

<p>
    <a href="https://github.com/ktorio/ktor/releases/tag/%version%">在 GitHub 上查看變更記錄</a>
</p>

</td>
</tr>

<tr>
<td>3.3.0</td><td>2025 年 9 月 11 日</td><td>
<p>
次要版本，引入了實驗性 OpenAPI 產生預覽、改進的靜態內容處理、適用於 Android 與 JS/Wasm 的 WebRTC 用戶端等重大功能，並升級了 Jetty、OkHttp 以及 Kotlin 2.2。如需詳細資訊，請參閱 <Links href="whats-new-330.md" summary="">Ktor 3.3.0 的新功能</Links>。
</p>
<var name="version" value="3.3.0"/>

<p>
    <a href="https://github.com/ktorio/ktor/releases/tag/%version%">在 GitHub 上查看變更記錄</a>
</p>

</td>
</tr>

<tr>
<td>3.2.3</td><td>2025 年 7 月 29 日</td><td>
<p>
修訂版本，改善了 YAML 設定處理、相依注入解析以及 Wasm/JS 的穩定性，並修復了多部分（multipart）剖析、CIO <code>100 Continue</code> 回應格式化、<code>ByteReadChannel</code> 中的無窮讀取迴圈以及伺服器關閉問題。
</p>
<var name="version" value="3.2.3"/>

<p>
    <a href="https://github.com/ktorio/ktor/releases/tag/%version%">在 GitHub 上查看變更記錄</a>
</p>

</td>
</tr>

<tr>
<td>3.2.2</td><td>2025 年 7 月 14 日</td><td>
<p>
修訂版本，改善了 SSE 欄位序列化順序，並解決了 CORS preflight 處理、測試應用程式串流、設定反序列化錯誤，以及各平台缺少標頭等數個問題——包括 3.2.1 中影響 wasmJs 與 Darwin 目標的迴歸問題。
</p>
<var name="version" value="3.2.2"/>

<p>
    <a href="https://github.com/ktorio/ktor/releases/tag/%version%">在 GitHub 上查看變更記錄</a>
</p>

</td>
</tr>

<tr>
<td>3.2.1</td><td>2025 年 7 月 4 日</td><td>
<p>
修訂版本，改善了時間 API、範本製作（templating）與發佈功能，並針對 3.2.0 中引入的外掛程式行為、Netty、OkHttp 和啟動問題進行了重大錯誤修正。
</p>
<var name="version" value="3.2.1"/>

<p>
    <a href="https://github.com/ktorio/ktor/releases/tag/%version%">在 GitHub 上查看變更記錄</a>
</p>

</td>
</tr>

<tr>
<td>3.2.0</td><td>2025 年 6 月 12 日</td><td>
<p>
次要版本，引入了具型別的設定反序列化、全新相依注入與 HTMX 模組、Gradle version catalog 支援以及 suspend 模組支援。如需詳細資訊，請參閱 <Links href="whats-new-320.md" summary="">Ktor 3.2.0 的新功能</Links>。
</p>
<var name="version" value="3.2.0"/>

<p>
    <a href="https://github.com/ktorio/ktor/releases/tag/%version%">在 GitHub 上查看變更記錄</a>
</p>

</td>
</tr>

<tr>
<td>3.1.3</td><td>2025 年 5 月 5 日</td><td><p>
修訂版本，包含多項效能提升（例如更快的位元組操作與多部分處理），以及更安全的權杖重新整理機制。它還修復了指標中的記憶體問題、改善了標頭行為、解決了 WebSockets、OkHttp、Apache5 和 Netty 的錯誤，並更新了 JTE 以支援 Kotlin 2.1.0。
</p>
<var name="version" value="3.1.3"/>

<p>
    <a href="https://github.com/ktorio/ktor/releases/tag/%version%">在 GitHub 上查看變更記錄</a>
</p>

</td>
</tr>

<tr>
<td>3.1.2</td><td>2025 年 3 月 27 日</td><td><p>
修訂版本，將 Kotlin 更新至 2.1.20，並修正了多項問題，包括 Base64 解碼、驗證權杖清除、Android 伺服器啟動錯誤、WebSocket 標頭格式化以及 SSE 工作階段取消。
</p>
<var name="version" value="3.1.2"/>

<p>
    <a href="https://github.com/ktorio/ktor/releases/tag/%version%">在 GitHub 上查看變更記錄</a>
</p>

</td>
</tr>

<tr>
<td>3.1.1</td><td>2025 年 2 月 24 日</td><td><p>
修訂版本，改進了記錄並修正了 WebSocket 逾時處理。此外也修正了多個錯誤，包括 HTTP 快取不一致、表單資料複製錯誤、gzip 處理當機，以及導致區段池（segment pool）損毀的並行問題。
</p>
<var name="version" value="3.1.1"/>

<p>
    <a href="https://github.com/ktorio/ktor/releases/tag/%version%">在 GitHub 上查看變更記錄</a>
</p>

</td>
</tr>

<tr>
<td>3.1.0</td><td>2025 年 2 月 11 日</td><td><p>
次要版本，引入了多項 SSE 功能，並擴充了 CIO 引擎與 WebSocket 支援。此版本提升了平台相容性、記錄和驗證機制，同時修復了與位元組通道處理、HTTP 請求失敗以及並行問題相關的重大錯誤。
</p>
<var name="version" value="3.1.0"/>

<p>
    <a href="https://github.com/ktorio/ktor/releases/tag/%version%">在 GitHub 上查看變更記錄</a>
</p>

</td>
</tr>

<tr>
<td>3.0.3</td><td>2024 年 12 月 18 日</td><td><p>
包含多項錯誤修正的修訂版本，修復了 <code>browserProductionWebpack</code> 的組建錯誤、gzip 壓縮內容處理，以及 <code>FormFieldLimit</code> 設定覆寫問題。此版本還包含核心效能提升與正確的測試應用程式關閉機制。
</p>
<var name="version" value="3.0.3"/>

<p>
    <a href="https://github.com/ktorio/ktor/releases/tag/%version%">在 GitHub 上查看變更記錄</a>
</p>

</td>
</tr>

<tr>
<td>3.0.2</td><td>2024 年 12 月 4 日</td><td><p>
修訂版本，解決了與回應損毀、主體截斷、連線處理以及標頭不正確相關的多個錯誤修正，同時為 Android 擴充了二進位編碼支援並提升了效能。
</p>
<var name="version" value="3.0.2"/>

<p>
    <a href="https://github.com/ktorio/ktor/releases/tag/%version%">在 GitHub 上查看變更記錄</a>
</p>

</td>
</tr>

<tr>
<td>2.3.13</td><td>2024 年 11 月 20 日</td><td><p>
包含錯誤修正、安全性修補程式與改進的修訂版本，新增了對 <code>watchosDeviceArm64</code> 目標的支援。
</p>
<var name="version" value="2.3.13"/>

<p>
    <a href="https://github.com/ktorio/ktor/releases/tag/%version%">在 GitHub 上查看變更記錄</a>
</p>

</td>
</tr>

<tr>
<td>3.0.1</td><td>2024 年 10 月 29 日</td><td><p>
修訂版本，包含用戶端與伺服器端記錄的改進，以及多項錯誤修正。
</p>
<var name="version" value="3.0.1"/>

<p>
    <a href="https://github.com/ktorio/ktor/releases/tag/%version%">在 GitHub 上查看變更記錄</a>
</p>

</td>
</tr>

<tr>
<td>3.0.0</td><td>2024 年 10 月 9 日</td><td><p>
包含多項改進與錯誤修正的主要版本，新增了對 Android Native 目標的支援。
如需重大變更（breaking changes）的更多資訊，請參閱<Links href="migrating-3.md" summary="">遷移指南</Links>。
</p>
<var name="version" value="3.0.0"/>

<p>
    <a href="https://github.com/ktorio/ktor/releases/tag/%version%">在 GitHub 上查看變更記錄</a>
</p>

</td>
</tr>

<tr>
<td>3.0.0-rc-2</td><td>2024 年 10 月 2 日</td><td><p>
包含重大變更的各項改進、錯誤修正和功能的候選發布版（RC），例如對 XML 的多平台支援。
</p>
<var name="version" value="3.0.0-rc-2"/>

<p>
    <a href="https://github.com/ktorio/ktor/releases/tag/%version%">在 GitHub 上查看變更記錄</a>
</p>

</td>
</tr>

<tr>
<td>3.0.0-rc-1</td><td>2024 年 9 月 9 日</td><td><p>
包含重大改進與錯誤修正的候選發布版（RC）。此更新增強了回溯相容性，並具備擴充的 <code>staticZip</code> 支援。
</p>
<var name="version" value="3.0.0-rc-1"/>

<p>
    <a href="https://github.com/ktorio/ktor/releases/tag/%version%">在 GitHub 上查看變更記錄</a>
</p>

</td>
</tr>

<tr>
<td>3.0.0-beta-2</td><td>2024 年 7 月 15 日</td><td><p>
包含多項改進與錯誤修正的重大預覽版本（pre-release），包括 SSE 支援改進以及適用於 Kotlin/Wasm 的 Ktor 用戶端。
</p>
<var name="version" value="3.0.0-beta-2"/>

<p>
    <a href="https://github.com/ktorio/ktor/releases/tag/%version%">在 GitHub 上查看變更記錄</a>
</p>

</td>
</tr>

<tr>
<td>2.3.12</td><td>2024 年 6 月 20 日</td><td><p>
修訂版本，包含 Ktor Core 與 Ktor Server 中的錯誤修正，以及 Netty 與 OpenAPI 的版本更新。
</p>
<var name="version" value="2.3.12"/>

<p>
    <a href="https://github.com/ktorio/ktor/releases/tag/%version%">在 GitHub 上查看變更記錄</a>
</p>

</td>
</tr>

<tr>
<td>2.3.11</td><td>2024 年 5 月 9 日</td><td><p>
修訂版本，包含針對 Test Client 引擎套用通訊端逾時（socket timeout）的錯誤修正。
</p>
<var name="version" value="2.3.11"/>

<p>
    <a href="https://github.com/ktorio/ktor/releases/tag/%version%">在 GitHub 上查看變更記錄</a>
</p>

</td>
</tr>

<tr>
<td>2.3.10</td><td>2024 年 4 月 8 日</td><td><p>
修訂版本，包含針對 CallLogging 與 SSE 伺服器端外掛程式的多項錯誤修正、改進的 Android 用戶端記錄等等。
</p>
<var name="version" value="2.3.10"/>

<p>
    <a href="https://github.com/ktorio/ktor/releases/tag/%version%">在 GitHub 上查看變更記錄</a>
</p>

</td>
</tr>

<tr>
<td>2.3.9</td><td>2024 年 3 月 4 日</td><td><p>
修訂版本，包含針對 ContentNegotiation 用戶端外掛程式的錯誤修正，以及新增對透過 HTTP 傳送安全 Cookie 的支援。
</p>
<var name="version" value="2.3.9"/>

<p>
    <a href="https://github.com/ktorio/ktor/releases/tag/%version%">在 GitHub 上查看變更記錄</a>
</p>

</td>
</tr>

<tr>
<td>2.3.8</td><td>2024 年 1 月 31 日</td><td><p>
修訂版本，包含 URLBuilder、CORS 和 WebSocket 外掛程式的多項錯誤修正。
</p>
<var name="version" value="2.3.8"/>

<p>
    <a href="https://github.com/ktorio/ktor/releases/tag/%version%">在 GitHub 上查看變更記錄</a>
</p>

</td>
</tr>

<tr>
<td>2.3.7</td><td>2023 年 12 月 7 日</td><td>
<p>
修訂版本，包含 ContentNegotiation、WebSockets 中的錯誤修正，以及 Native Server 記憶體使用量的改善。
</p>
<var name="version" value="2.3.7"/>

<p>
    <a href="https://github.com/ktorio/ktor/releases/tag/%version%">在 GitHub 上查看變更記錄</a>
</p>

</td>
</tr>

<tr>
<td>3.0.0-beta-1</td><td>2023 年 11 月 23 日</td><td>
<p>
包含多項改進與錯誤修正的重大預覽版本，包括用戶端與伺服器端對 SSE 的支援。
</p>
<var name="version" value="3.0.0-beta-1"/>

<p>
    <a href="https://github.com/ktorio/ktor/releases/tag/%version%">在 GitHub 上查看變更記錄</a>
</p>

</td>
</tr>

<tr>
<td>2.3.6</td><td>2023 年 11 月 7 日</td><td>
<p>
修訂版本，包含針對 2.3.5 中重大變更的修復以及其他多項錯誤修正。
</p>
<var name="version" value="2.3.6"/>

<p>
    <a href="https://github.com/ktorio/ktor/releases/tag/%version%">在 GitHub 上查看變更記錄</a>
</p>

</td>
</tr>

<tr>
<td>2.3.5</td><td>2023 年 10 月 5 日</td><td>
<p>
修訂版本，包含 Darwin 與 Apache5 引擎設定的修正。
</p>
<var name="version" value="2.3.5"/>

<p>
    <a href="https://github.com/ktorio/ktor/releases/tag/%version%">在 GitHub 上查看變更記錄</a>
</p>

</td>
</tr>

<tr>
<td>2.3.4</td><td>2023 年 8 月 31 日</td><td>
<p>
修訂版本，包含 HTTP Cookie 標頭與 NoTransformationFoundException 錯誤的修正。
</p>
<var name="version" value="2.3.4"/>

<p>
    <a href="https://github.com/ktorio/ktor/releases/tag/%version%">在 GitHub 上查看變更記錄</a>
</p>

</td>
</tr>

<tr>
<td>2.3.3</td><td>2023 年 8 月 1 日</td><td>
<p>
修訂版本，新增了用戶端與伺服器端對 <code>linuxArm64</code> 的支援，並包含多項錯誤修正。
</p>
<var name="version" value="2.3.3"/>

<p>
    <a href="https://github.com/ktorio/ktor/releases/tag/%version%">在 GitHub 上查看變更記錄</a>
</p>

</td>
</tr>

<tr>
<td>2.3.2</td><td>2023 年 6 月 28 日</td><td>
<p>
修訂版本，將 Kotlin 版本升級至 <code>1.8.22</code> 並包含多項錯誤修正。
</p>
<var name="version" value="2.3.2"/>

<p>
    <a href="https://github.com/ktorio/ktor/releases/tag/%version%">在 GitHub 上查看變更記錄</a>
</p>

</td>
</tr>

<tr>
<td>2.3.1</td><td>2023 年 5 月 31 日</td><td>
<p>
修訂版本，包含伺服器端配置的改進與多項錯誤修正。
</p>
<var name="version" value="2.3.1"/>

<p>
    <a href="https://github.com/ktorio/ktor/releases/tag/%version%">在 GitHub 上查看變更記錄</a>
</p>

</td>
</tr>

<tr>
<td>2.3.0</td><td>2023 年 4 月 19 日</td><td>
<p>
功能發行版本，新增了對多個配置檔案的支援、Routing 中的正規表示式模式等功能。
</p>
<var name="version" value="2.3.0"/>

<p>
    <a href="https://github.com/ktorio/ktor/releases/tag/%version%">在 GitHub 上查看變更記錄</a>
</p>

</td>
</tr>

<tr>
<td>2.2.4</td><td>2023 年 2 月 28 日</td><td>
<p>
修訂版本，包含 HTTP 用戶端、Routing 和 ContentNegotiation 中的多項錯誤修正。
</p>
<var name="version" value="2.2.4"/>

<p>
    <a href="https://github.com/ktorio/ktor/releases/tag/%version%">在 GitHub 上查看變更記錄</a>
</p>

</td>
</tr>

<tr>
<td>2.2.3</td><td>2023 年 1 月 31 日</td><td>
<p>
修訂版本，包含 OAuth2 的多平台功能與多項錯誤修正。
</p>
<var name="version" value="2.2.3"/>

<p>
    <a href="https://github.com/ktorio/ktor/releases/tag/%version%">在 GitHub 上查看變更記錄</a>
</p>

</td>
</tr>

<tr>
<td>2.2.2</td><td>2023 年 1 月 3 日</td><td>
<p>
修訂版本，包含針對 <code>2.2.1</code> 的錯誤修正、Swagger 外掛程式的改進與修正等。
</p>
<var name="version" value="2.2.2"/>

<p>
    <a href="https://github.com/ktorio/ktor/releases/tag/%version%">在 GitHub 上查看變更記錄</a>
</p>

</td>
</tr>

<tr>
<td>2.2.1</td><td>2022 年 12 月 7 日</td><td>
<p>
針對 <code>2.2.0</code> 中 <code>java.lang.NoClassDefFoundError: kotlinx/atomicfu/AtomicFU</code> 錯誤的修訂版本。
</p>
<var name="version" value="2.2.1"/>

<p>
    <a href="https://github.com/ktorio/ktor/releases/tag/%version%">在 GitHub 上查看變更記錄</a>
</p>

</td>
</tr>

<tr>
<td>2.2.0</td><td>2022 年 12 月 7 日</td><td>
<p>
包含多項新功能的發行版本，包括 Swagger UI 代管、全新外掛程式 API、Sessions 的多平台支援等。
如需詳細資訊，請參閱<Links href="migration-to-22x.md" summary="">從 2.0.x 遷移至 2.2.x</Links>指南。
</p>
<var name="version" value="2.2.0"/>

<p>
    <a href="https://github.com/ktorio/ktor/releases/tag/%version%">在 GitHub 上查看變更記錄</a>
</p>

</td>
</tr>

<tr>
<td>2.1.3</td><td>2022 年 10 月 26 日</td><td>
<p>
包含多項錯誤修正的修訂版本。
</p>
<var name="version" value="2.1.3"/>

<p>
    <a href="https://github.com/ktorio/ktor/releases/tag/%version%">在 GitHub 上查看變更記錄</a>
</p>

</td>
</tr>

<tr>
<td>2.1.2</td><td>2022 年 9 月 29 日</td><td>
<p>
修訂版本，包含 Routing、Testing 引擎和 Ktor 用戶端中的錯誤修正。
</p>
<var name="version" value="2.1.2"/>

<p>
    <a href="https://github.com/ktorio/ktor/releases/tag/%version%">在 GitHub 上查看變更記錄</a>
</p>

</td>
</tr>

<tr>
<td>2.1.1</td><td>2022 年 9 月 6 日</td><td>
<p>
修訂版本，包含 Ktor 用戶端與伺服器端的多項錯誤修正。
</p>
<var name="version" value="2.1.1"/>

<p>
    <a href="https://github.com/ktorio/ktor/releases/tag/%version%">在 GitHub 上查看變更記錄</a>
</p>

</td>
</tr>

<tr>
<td>2.1.0</td><td>2022 年 8 月 11 日</td><td>
<p>
次要版本，新增對 YAML 設定的支援以及其他多項改進與錯誤修正。
</p>
<var name="version" value="2.1.0"/>

<p>
    <a href="https://github.com/ktorio/ktor/releases/tag/%version%">在 GitHub 上查看變更記錄</a>
</p>

</td>
</tr>

<tr>
<td>2.0.3</td><td>2022 年 6 月 28 日</td><td>
<p>
修訂版本，包含錯誤修正並將 <code>kotlinx.coroutines</code> 版本升級至 <code>1.6.2</code>。
</p>
<var name="version" value="2.0.3"/>

<p>
    <a href="https://github.com/ktorio/ktor/releases/tag/%version%">在 GitHub 上查看變更記錄</a>
</p>

</td>
</tr>

<tr>
<td>2.0.2</td><td>2022 年 5 月 27 日</td><td>
<p>
修訂版本，包含多項改進、錯誤修正以及相依性版本升級。
</p>
<var name="version" value="2.0.2"/>

<p>
    <a href="https://github.com/ktorio/ktor/releases/tag/%version%">在 GitHub 上查看變更記錄</a>
</p>

</td>
</tr>

<tr>
<td>2.0.1</td><td>2022 年 4 月 28 日</td><td>
<p>
修訂版本，包含多項錯誤修正並將 Kotlin 版本更新至 <code>1.6.21</code>。
</p>
<var name="version" value="2.0.1"/>

<p>
    <a href="https://github.com/ktorio/ktor/releases/tag/%version%">在 GitHub 上查看變更記錄</a>
</p>

</td>
</tr>

<tr>
<td>2.0.0</td><td>2022 年 4 月 11 日</td><td>
<p>
更新了 API 說明文件並帶來多項新功能的主要版本。如需關於重大變更以及如何從 <code>1.x.x</code> 遷移的更多資訊，請參閱<Links href="migration-to-20x.md" summary="">遷移指南</Links>。
</p>
<var name="version" value="2.0.0"/>

<p>
    <a href="https://github.com/ktorio/ktor/releases/tag/%version%">在 GitHub 上查看變更記錄</a>
</p>

</td>
</tr>

<tr>
<td>1.6.8</td><td>2022 年 3 月 15 日</td><td>
<p>
包含相依性版本升級的修訂版本。
</p>
<var name="version" value="1.6.8"/>

<p>
    <a href="https://github.com/ktorio/ktor/releases/tag/%version%">在 GitHub 上查看變更記錄</a>
</p>

</td>
</tr>

</table>