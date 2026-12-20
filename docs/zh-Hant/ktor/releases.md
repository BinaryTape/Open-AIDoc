[//]: # (title: Ktor 發行版本)

<show-structure for="chapter" depth="2"/>

Ktor 遵循[語意化版本 (Semantic Versioning)](https://semver.org/)：

- _主要版本_ (x.0.0) 包含不相容的 API 變更。
- _次要版本_ (x.y.0) 提供向後相容的新功能。
- _修補版本_ (x.y.z) 包含向後相容的修正。

對於每個主要和次要版本，我們還會提供數個預覽 (EAP) 版本，以便你在新功能發行前搶先試用。若要了解更多詳細資訊，請參閱[早期體驗體計劃](https://ktor.io/eap/)。

## Gradle 外掛程式 {id="gradle"}

[Gradle Ktor 外掛程式](https://github.com/ktorio/ktor-build-plugins)與該架構採用相同的發行週期。
你可以在 [Gradle Plugin Portal](https://plugins.gradle.org/plugin/io.ktor.plugin) 上找到所有外掛程式的發行版本。

## IntelliJ Ultimate 外掛程式 {id="intellij"}

[IntelliJ Ktor 外掛程式](https://www.jetbrains.com/help/idea/ktor.html)獨立於 Ktor 架構發行，並採用與 [IntelliJ IDEA Ultimate](https://www.jetbrains.com/idea/download/other.html) 相同的發行週期。

### 更新至新版本 {id="update"}

IntelliJ Ktor 外掛程式允許你將 Ktor 專案遷移至最新版本。
你可以從[遷移專案](https://www.jetbrains.com/help/idea/ktor.html#migrate)小節進一步了解。

## 版本詳細資訊 {id="release-details"}

下表列出了最新 Ktor 發行版本的詳細資訊。

<table>

<tr>
<td>版本</td><td>發行日期</td><td>重點摘要</td>
</tr>

<tr>
<td>3.6.3</td><td>2026 年 12 月 17 日</td><td>
<p>
這是一個修補版本，改善了 Netty 中 HTTP/2 和 HTTP/3 的標頭處理、路由效能與 I/O 寫入，並修復了身分驗證、304 和 HEAD 回應處理、請求取消、WebSockets、SSE 以及特定平台引擎的大量問題。
</p>
<var name="version" value="3.6.3"/>

<p>
    <a href="https://github.com/ktorio/ktor/releases/tag/%version%">在 GitHub 上查看變更日誌</a>
</p>

</td>
</tr>

<tr>
<td>3.6.2</td><td>2026 年 11 月 25 日</td><td>
<p>
這是一個修補版本，包含用戶端與伺服器端的多項錯誤修正，改善了連線處理、WebSocket 行為、HTTP 回應處理、速率限制以及特定引擎的網路連線。
</p>
<var name="version" value="3.6.2"/>

<p>
    <a href="https://github.com/ktorio/ktor/releases/tag/%version%">在 GitHub 上查看變更日誌</a>
</p>

</td>
</tr>

<tr>
<td>3.6.1</td><td>2026 年 10 月 30 日</td><td>
<p>
這是一個修補版本，修復了連線管理、請求取消、串流、WebSockets 和特定平台引擎的各種問題，同時對路由、HTTP 合規性與資源處理帶來了改善。
</p>
<var name="version" value="3.6.1"/>

<p>
    <a href="https://github.com/ktorio/ktor/releases/tag/%version%">在 GitHub 上查看變更日誌</a>
</p>

</td>
</tr>

<tr>
<td>3.6.0</td><td>2026 年 9 月 17 日</td><td>
<p>
這是一個次要版本，新增了對 Netty 的實驗性 HTTP/3 支援、Kotlin Multiplatform 的預設用戶端引擎、JVM WebRTC 支援，以及用戶端與伺服器端的其他功能與改善。
</p>
若要了解更多詳細資訊，請參閱 <Links href="whats-new-360.md" summary="">Ktor 3.6.0 新功能</Links>。
<var name="version" value="3.6.0"/>

<p>
    <a href="https://github.com/ktorio/ktor/releases/tag/%version%">在 GitHub 上查看變更日誌</a>
</p>

</td>
</tr>

<tr>
<td>3.5.2</td><td>2026 年 8 月 4 日</td><td>
<p>
這是一個專注於穩定性與效能的修補版本，增強了速率限制支援，恢復了文字處理效能，並修復了 I/O 處理、OpenAPI 和設定問題。
</p>
<var name="version" value="3.5.2"/>

<p>
    <a href="https://github.com/ktorio/ktor/releases/tag/%version%">在 GitHub 上查看變更日誌</a>
</p>

</td>
</tr>

<tr>
<td>3.5.1</td><td>2026 年 6 月 26 日</td><td>
<p>
這是一個修補版本，包含 OpenAPI 外掛程式改善、擴充的身分驗證 KDoc 文件，以及涵蓋 Kotlin 2.4 編譯器相容性、HTTP 與快取行為、身分驗證、WebRTC 穩定性，以及跨 JVM、Darwin、Android 和 Windows 的特定平台問題等多種錯誤修正。
</p>
<var name="version" value="3.5.1"/>

<p>
    <a href="https://github.com/ktorio/ktor/releases/tag/%version%">在 GitHub 上查看變更日誌</a>
</p>

</td>
</tr>

<tr>
<td>3.5.0</td><td>2026 年 5 月 15 日</td><td>
<p>
這是一個次要版本，引入了 RFC 7616 Digest 身分驗證支援、OkHttp 和 Apache5 的自訂 DNS 解析器設定、請求參數輔助函式，以及涵蓋設定、工作階段與 JavaScript 相容性的其他改善。
若要了解更多詳細資訊，請參閱 <Links href="whats-new-350.md" summary="">Ktor 3.5.0 新功能</Links>。
</p>
<var name="version" value="3.5.0"/>

<p>
    <a href="https://github.com/ktorio/ktor/releases/tag/%version%">在 GitHub 上查看變更日誌</a>
</p>

</td>
</tr>

<tr>
<td>3.4.3</td><td>2026 年 4 月 22 日</td><td>
<p>
這是一個專注於穩定性的修補版本，修復了 OpenAPI 架構推論、用戶端引擎生命週期問題，以及數個並行與特定平台的錯誤。
</p>
<var name="version" value="3.4.3"/>

<p>
    <a href="https://github.com/ktorio/ktor/releases/tag/%version%">在 GitHub 上查看變更日誌</a>
</p>

</td>
</tr>

<tr>
<td>3.4.2</td><td>2026 年 3 月 27 日</td><td>
<p>
這是一個修補版本，透過記憶體分配最佳化與 WebSocket 修正改善了用戶端與引擎效能，並解決了涉及 OpenAPI、記錄、GraalVM 相容性、Netty、Darwin、相依注入、壓縮、憑證鎖定 (certificate pinning) 和 Kotlin/Native 的廣泛問題。
</p>
<var name="version" value="3.4.2"/>

<p>
    <a href="https://github.com/ktorio/ktor/releases/tag/%version%">在 GitHub 上查看變更日誌</a>
</p>

</td>
</tr>

<tr>
<td>3.4.1</td><td>2026 年 3 月 4 日</td><td>
<p>
這是一個修補版本，包含重要的迴歸修正，包括解決了 <a href="whats-new-340.md#use-engine-dispatcher">3.4.0 中引入的 Flow 不變性錯誤</a>，並恢復了正確的 <code>StreamResetException</code> 傳播。它還包含了效能改善、OpenAPI 增強功能，以及跨引擎與平台的多項穩定性修正。
</p>
<var name="version" value="3.4.1"/>

<p>
    <a href="https://github.com/ktorio/ktor/releases/tag/%version%">在 GitHub 上查看變更日誌</a>
</p>

</td>
</tr>

<tr>
<td>3.4.0</td><td>2026 年 1 月 23 日</td><td>
<p>
這是一個次要版本，引入了執行階段產生的 OpenAPI 規格、Zstd 和 Jackson 3 支援、OkHttp 的全雙工串流，以及數十項增強整個架構可靠性的錯誤修正。
</p>
<var name="version" value="3.4.0"/>

<p>
    <a href="https://github.com/ktorio/ktor/releases/tag/%version%">在 GitHub 上查看變更日誌</a>
</p>

</td>
</tr>

<tr>
<td>3.3.3</td><td>2025 年 11 月 26 日</td><td>
<p>
這是一個修補版本，為 Jetty Client 新增了 HTTP/2 明文傳輸 (h2c) 支援，改善了記錄與 OpenAPI 產生，並修復了引擎、SSE 處理、重複回應、HTTP/2 標頭和用戶端快取中的錯誤。
</p>
<var name="version" value="3.3.3"/>

<p>
    <a href="https://github.com/ktorio/ktor/releases/tag/%version%">在 GitHub 上查看變更日誌</a>
</p>

</td>
</tr>

<tr>
<td>3.3.2</td><td>2025 年 11 月 5 日</td><td>
<p>
這是一個修補版本，為 Darwin 新增了 SOCKS Proxy 支援，微調了 WebRTC 用戶端目標與 Java Proxy 處理，並修復了 HTTP 重試、OpenAPI、快取以及 Android 上的 Netty 的多個問題。
</p>
<var name="version" value="3.3.2"/>

<p>
    <a href="https://github.com/ktorio/ktor/releases/tag/%version%">在 GitHub 上查看變更日誌</a>
</p>

</td>
</tr>

<tr>
<td>3.3.1</td><td>2025 年 10 月 8 日</td><td>
<p>
這是一個修補版本，將 Kotlin 更新至 2.2.20，並修復了數個問題，包括 Content-Length 剖析錯誤、<code>ClientSSESession</code> 遺失序列化器、Netty 設定與關閉錯誤，並新增了對在 bootJar 中提供靜態資源的支援。
</p>
<var name="version" value="3.3.1"/>

<p>
    <a href="https://github.com/ktorio/ktor/releases/tag/%version%">在 GitHub 上查看變更日誌</a>
</p>

</td>
</tr>

<tr>
<td>3.3.0</td><td>2025 年 9 月 11 日</td><td>
<p>
這是一個次要版本，引入了實驗性 OpenAPI 產生預覽、改進的靜態內容處理、適用於 Android 與 JS/Wasm 的 WebRTC 用戶端等主要功能，並升級至 Jetty、OkHttp 和 Kotlin 2.2。若要了解更多資訊，請參閱 <Links href="whats-new-330.md" summary="">Ktor 3.3.0 新功能</Links>。
</p>
<var name="version" value="3.3.0"/>

<p>
    <a href="https://github.com/ktorio/ktor/releases/tag/%version%">在 GitHub 上查看變更日誌</a>
</p>

</td>
</tr>

<tr>
<td>3.2.3</td><td>2025 年 7 月 29 日</td><td>
<p>
這是一個修補版本，對 YAML 設定處理、相依注入解析與 Wasm/JS 穩定性進行了改善，並修復了 multipart 剖析、CIO <code>100 Continue</code> 回應格式化、<code>ByteReadChannel</code> 中的無窮讀取迴圈以及伺服器關閉問題。
</p>
<var name="version" value="3.2.3"/>

<p>
    <a href="https://github.com/ktorio/ktor/releases/tag/%version%">在 GitHub 上查看變更日誌</a>
</p>

</td>
</tr>

<tr>
<td>3.2.2</td><td>2025 年 7 月 14 日</td><td>
<p>
這是一個修補版本，改善了 SSE 欄位序列化順序，並解決了數個問題，包括 CORS 預檢處理、測試應用程式串流、設定反序列化錯誤，以及跨平台遺失標頭（包含影響 wasmJs 與 Darwin 目標的 3.2.1 迴歸問題）。
</p>
<var name="version" value="3.2.2"/>

<p>
    <a href="https://github.com/ktorio/ktor/releases/tag/%version%">在 GitHub 上查看變更日誌</a>
</p>

</td>
</tr>

<tr>
<td>3.2.1</td><td>2025 年 7 月 4 日</td><td>
<p>
這是一個修補版本，包含對時間 API、範本製作與發布的改善，以及針對外掛程式行為、Netty、OkHttp 和 3.2.0 中引入的啟動問題之重大錯誤修正。
</p>
<var name="version" value="3.2.1"/>

<p>
    <a href="https://github.com/ktorio/ktor/releases/tag/%version%">在 GitHub 上查看變更日誌</a>
</p>

</td>
</tr>

<tr>
<td>3.2.0</td><td>2025 年 6 月 12 日</td><td>
<p>
這是一個次要版本，引入了具型別設定反序列化、全新相依注入與 HTMX 模組、Gradle version catalog 支援以及 suspend 模組支援。若要了解更多資訊，請參閱 <Links href="whats-new-320.md" summary="">Ktor 3.2.0 新功能</Links>。
</p>
<var name="version" value="3.2.0"/>

<p>
    <a href="https://github.com/ktorio/ktor/releases/tag/%version%">在 GitHub 上查看變更日誌</a>
</p>

</td>
</tr>

<tr>
<td>3.1.3</td><td>2025 年 5 月 5 日</td><td><p>
這是一個修補版本，包含效能改善（例如更快的位元組操作與 multipart 處理）以及更安全的身分驗證權杖重新整理處理。它還修復了指標中的記憶體問題、改善了標頭行為，解決了 WebSockets、OkHttp、Apache5 與 Netty 的錯誤，並更新 JTE 以支援 Kotlin 2.1.0。
</p>
<var name="version" value="3.1.3"/>

<p>
    <a href="https://github.com/ktorio/ktor/releases/tag/%version%">在 GitHub 上查看變更日誌</a>
</p>

</td>
</tr>

<tr>
<td>3.1.2</td><td>2025 年 3 月 27 日</td><td><p>
這是一個修補版本，將 Kotlin 更新至 2.1.20 並修復了各種問題，包括 Base64 解碼、驗證權杖清除、Android 伺服器啟動錯誤、WebSocket 標頭格式化以及 SSE 工作階段取消。
</p>
<var name="version" value="3.1.2"/>

<p>
    <a href="https://github.com/ktorio/ktor/releases/tag/%version%">在 GitHub 上查看變更日誌</a>
</p>

</td>
</tr>

<tr>
<td>3.1.1</td><td>2025 年 2 月 24 日</td><td><p>
這是一個修補版本，改善了記錄功能並修復了 WebSocket 逾時處理。它修復了多個錯誤，包括 HTTP 快取不一致、表單資料複製錯誤、gzip 處理當機，以及導致區段集區損毀的並行問題。
</p>
<var name="version" value="3.1.1"/>

<p>
    <a href="https://github.com/ktorio/ktor/releases/tag/%version%">在 GitHub 上查看變更日誌</a>
</p>

</td>
</tr>

<tr>
<td>3.1.0</td><td>2025 年 2 月 11 日</td><td><p>
這是一個次要版本，引入了各種 SSE 功能並擴展了 CIO 引擎與 WebSocket 支援。它增強了平台相容性、記錄和身分驗證，同時修復了與位元組通道處理、HTTP 請求失敗以及並行問題相關的重大錯誤。
</p>
<var name="version" value="3.1.0"/>

<p>
    <a href="https://github.com/ktorio/ktor/releases/tag/%version%">在 GitHub 上查看變更日誌</a>
</p>

</td>
</tr>

<tr>
<td>3.0.3</td><td>2024 年 12 月 18 日</td><td><p>
這是一個修補版本，包含各種錯誤修正，包括修復 <code>browserProductionWebpack</code> 中的建置錯誤、gzip 壓縮內容處理，以及 <code>FormFieldLimit</code> 設定覆寫問題。此版本還包含核心效能改善與測試應用程式的正確關閉。
</p>
<var name="version" value="3.0.3"/>

<p>
    <a href="https://github.com/ktorio/ktor/releases/tag/%version%">在 GitHub 上查看變更日誌</a>
</p>

</td>
</tr>

<tr>
<td>3.0.2</td><td>2024 年 12 月 4 日</td><td><p>
這是一個修補版本，解決了與回應損毀、本文截斷、連線處理以及錯誤標頭相關的多個錯誤，並擴展了二進位編碼支援以及針對 Android 的效能增強。
</p>
<var name="version" value="3.0.2"/>

<p>
    <a href="https://github.com/ktorio/ktor/releases/tag/%version%">在 GitHub 上查看變更日誌</a>
</p>

</td>
</tr>

<tr>
<td>2.3.13</td><td>2024 年 11 月 20 日</td><td><p>
這是一個修補版本，包含錯誤修正、安全性修補程式與改善，包括新增對 <code>watchosDeviceArm64</code> 目標的支援。
</p>
<var name="version" value="2.3.13"/>

<p>
    <a href="https://github.com/ktorio/ktor/releases/tag/%version%">在 GitHub 上查看變更日誌</a>
</p>

</td>
</tr>

<tr>
<td>3.0.1</td><td>2024 年 10 月 29 日</td><td><p>
這是一個修補版本，包含用戶端與伺服器端記錄的改善，以及各種錯誤修正。
</p>
<var name="version" value="3.0.1"/>

<p>
    <a href="https://github.com/ktorio/ktor/releases/tag/%version%">在 GitHub 上查看變更日誌</a>
</p>

</td>
</tr>

<tr>
<td>3.0.0</td><td>2024 年 10 月 9 日</td><td><p>
這是一個主要版本，包含改善與錯誤修正，包括新增對 Android Native 目標的支援。
若要了解破壞性變更的詳細資訊，請參閱<Links href="migrating-3.md" summary="">遷移指南</Links>。
</p>
<var name="version" value="3.0.0"/>

<p>
    <a href="https://github.com/ktorio/ktor/releases/tag/%version%">在 GitHub 上查看變更日誌</a>
</p>

</td>
</tr>

<tr>
<td>3.0.0-rc-2</td><td>2024 年 10 月 2 日</td><td><p>
這是一個包含破壞性變更的各種改善、錯誤修正與新功能（例如 XML 的多平台支援）的主要發行候選版本。
</p>
<var name="version" value="3.0.0-rc-2"/>

<p>
    <a href="https://github.com/ktorio/ktor/releases/tag/%version%">在 GitHub 上查看變更日誌</a>
</p>

</td>
</tr>

<tr>
<td>3.0.0-rc-1</td><td>2024 年 9 月 9 日</td><td><p>
這是一個包含重大改善與錯誤修正的主要發行候選版本。此更新增強了向後相容性，並具備擴充的 <code>staticZip</code> 支援。
</p>
<var name="version" value="3.0.0-rc-1"/>

<p>
    <a href="https://github.com/ktorio/ktor/releases/tag/%version%">在 GitHub 上查看變更日誌</a>
</p>

</td>
</tr>

<tr>
<td>3.0.0-beta-2</td><td>2024 年 7 月 15 日</td><td><p>
這是一個包含各種改善與錯誤修正的主要發行前預覽版本，包括 SSE 支援改善以及適用於 Kotlin/Wasm 的 Ktor 用戶端。
</p>
<var name="version" value="3.0.0-beta-2"/>

<p>
    <a href="https://github.com/ktorio/ktor/releases/tag/%version%">在 GitHub 上查看變更日誌</a>
</p>

</td>
</tr>

<tr>
<td>2.3.12</td><td>2024 年 6 月 20 日</td><td><p>
這是一個修補版本，包含 Ktor Core 和 Ktor Server 中的錯誤修正，以及 Netty 和 OpenAPI 的版本更新。
</p>
<var name="version" value="2.3.12"/>

<p>
    <a href="https://github.com/ktorio/ktor/releases/tag/%version%">在 GitHub 上查看變更日誌</a>
</p>

</td>
</tr>

<tr>
<td>2.3.11</td><td>2024 年 5 月 9 日</td><td><p>
這是一個修補版本，包含針對測試用戶端引擎套用通訊端逾時的錯誤修正。
</p>
<var name="version" value="2.3.11"/>

<p>
    <a href="https://github.com/ktorio/ktor/releases/tag/%version%">在 GitHub 上查看變更日誌</a>
</p>

</td>
</tr>

<tr>
<td>2.3.10</td><td>2024 年 4 月 8 日</td><td><p>
這是一個修補版本，包含 CallLogging 和 SSE 伺服器外掛程式的各種錯誤修正、改進的 Android 用戶端記錄等。
</p>
<var name="version" value="2.3.10"/>

<p>
    <a href="https://github.com/ktorio/ktor/releases/tag/%version%">在 GitHub 上查看變更日誌</a>
</p>

</td>
</tr>

<tr>
<td>2.3.9</td><td>2024 年 3 月 4 日</td><td><p>
這是一個修補版本，包含 ContentNegotiation 用戶端外掛程式的錯誤修正，並新增了透過 HTTP 傳送安全 Cookie 的支援。
</p>
<var name="version" value="2.3.9"/>

<p>
    <a href="https://github.com/ktorio/ktor/releases/tag/%version%">在 GitHub 上查看變更日誌</a>
</p>

</td>
</tr>

<tr>
<td>2.3.8</td><td>2024 年 1 月 31 日</td><td><p>
這是一個修補版本，包含 URLBuilder、CORS 和 WebSocket 外掛程式的各種錯誤修正。
</p>
<var name="version" value="2.3.8"/>

<p>
    <a href="https://github.com/ktorio/ktor/releases/tag/%version%">在 GitHub 上查看變更日誌</a>
</p>

</td>
</tr>

<tr>
<td>2.3.7</td><td>2023 年 12 月 7 日</td><td>
<p>
這是一個修補版本，包含 ContentNegotiation、WebSockets 中的錯誤修正，以及 Native Server 中的記憶體使用量問題修復。
</p>
<var name="version" value="2.3.7"/>

<p>
    <a href="https://github.com/ktorio/ktor/releases/tag/%version%">在 GitHub 上查看變更日誌</a>
</p>

</td>
</tr>

<tr>
<td>3.0.0-beta-1</td><td>2023 年 11 月 23 日</td><td>
<p>
這是一個包含各種改善與錯誤修正的主要發行前預覽版本，包括用戶端與伺服器端的 SSE 支援。
</p>
<var name="version" value="3.0.0-beta-1"/>

<p>
    <a href="https://github.com/ktorio/ktor/releases/tag/%version%">在 GitHub 上查看變更日誌</a>
</p>

</td>
</tr>

<tr>
<td>2.3.6</td><td>2023 年 11 月 7 日</td><td>
<p>
這是一個修補版本，包含針對 2.3.5 中重大變更的修正以及各種其他錯誤修正。
</p>
<var name="version" value="2.3.6"/>

<p>
    <a href="https://github.com/ktorio/ktor/releases/tag/%version%">在 GitHub 上查看變更日誌</a>
</p>

</td>
</tr>

<tr>
<td>2.3.5</td><td>2023 年 10 月 5 日</td><td>
<p>
這是一個修補版本，包含 Darwin 和 Apache5 引擎設定中的修正。
</p>
<var name="version" value="2.3.5"/>

<p>
    <a href="https://github.com/ktorio/ktor/releases/tag/%version%">在 GitHub 上查看變更日誌</a>
</p>

</td>
</tr>

<tr>
<td>2.3.4</td><td>2023 年 8 月 31 日</td><td>
<p>
這是一個修補版本，包含 HTTP Cookie 標頭和 NoTransformationFoundException 錯誤的修正。
</p>
<var name="version" value="2.3.4"/>

<p>
    <a href="https://github.com/ktorio/ktor/releases/tag/%version%">在 GitHub 上查看變更日誌</a>
</p>

</td>
</tr>

<tr>
<td>2.3.3</td><td>2023 年 8 月 1 日</td><td>
<p>
這是一個修補版本，包含用戶端與伺服器端對 <code>linuxArm64</code> 的支援以及各種錯誤修正。
</p>
<var name="version" value="2.3.3"/>

<p>
    <a href="https://github.com/ktorio/ktor/releases/tag/%version%">在 GitHub 上查看變更日誌</a>
</p>

</td>
</tr>

<tr>
<td>2.3.2</td><td>2023 年 6 月 28 日</td><td>
<p>
這是一個修補版本，將 Kotlin 版本升級至 <code>1.8.22</code> 並包含各種錯誤修正。
</p>
<var name="version" value="2.3.2"/>

<p>
    <a href="https://github.com/ktorio/ktor/releases/tag/%version%">在 GitHub 上查看變更日誌</a>
</p>

</td>
</tr>

<tr>
<td>2.3.1</td><td>2023 年 5 月 31 日</td><td>
<p>
這是一個修補版本，包含伺服器設定的改善以及各種錯誤修正。
</p>
<var name="version" value="2.3.1"/>

<p>
    <a href="https://github.com/ktorio/ktor/releases/tag/%version%">在 GitHub 上查看變更日誌</a>
</p>

</td>
</tr>

<tr>
<td>2.3.0</td><td>2023 年 4 月 19 日</td><td>
<p>
這是一個功能發行版本，新增了對多個設定檔、Routing 中正規表示式模式的支援等。
</p>
<var name="version" value="2.3.0"/>

<p>
    <a href="https://github.com/ktorio/ktor/releases/tag/%version%">在 GitHub 上查看變更日誌</a>
</p>

</td>
</tr>

<tr>
<td>2.2.4</td><td>2023 年 2 月 28 日</td><td>
<p>
這是一個修補版本，包含 HTTP 用戶端、Routing 和 ContentNegotiation 中的各種錯誤修正。
</p>
<var name="version" value="2.2.4"/>

<p>
    <a href="https://github.com/ktorio/ktor/releases/tag/%version%">在 GitHub 上查看變更日誌</a>
</p>

</td>
</tr>

<tr>
<td>2.2.3</td><td>2023 年 1 月 31 日</td><td>
<p>
這是一個修補版本，包含 OAuth2 的多平台功能以及各種錯誤修正。
</p>
<var name="version" value="2.2.3"/>

<p>
    <a href="https://github.com/ktorio/ktor/releases/tag/%version%">在 GitHub 上查看變更日誌</a>
</p>

</td>
</tr>

<tr>
<td>2.2.2</td><td>2023 年 1 月 3 日</td><td>
<p>
這是一個修補版本，包含 <code>2.2.1</code> 的錯誤修正、Swagger 外掛程式中的改善與修正等。
</p>
<var name="version" value="2.2.2"/>

<p>
    <a href="https://github.com/ktorio/ktor/releases/tag/%version%">在 GitHub 上查看變更日誌</a>
</p>

</td>
</tr>

<tr>
<td>2.2.1</td><td>2022 年 12 月 7 日</td><td>
<p>
這是一個修補版本，用於解決 <code>2.2.0</code> 中的 <code>java.lang.NoClassDefFoundError: kotlinx/atomicfu/AtomicFU</code> 錯誤。
</p>
<var name="version" value="2.2.1"/>

<p>
    <a href="https://github.com/ktorio/ktor/releases/tag/%version%">在 GitHub 上查看變更日誌</a>
</p>

</td>
</tr>

<tr>
<td>2.2.0</td><td>2022 年 12 月 7 日</td><td>
<p>
這是一個多功能發行版本，包含 Swagger UI 代管、全新外掛程式 API、Sessions 的多平台支援等。若要了解更多資訊，請參閱<Links href="migration-to-22x.md" summary="">從 2.0.x 遷移至 2.2.x</Links>指南。
</p>
<var name="version" value="2.2.0"/>

<p>
    <a href="https://github.com/ktorio/ktor/releases/tag/%version%">在 GitHub 上查看變更日誌</a>
</p>

</td>
</tr>

<tr>
<td>2.1.3</td><td>2022 年 10 月 26 日</td><td>
<p>
這是一個包含各種錯誤修正的修補版本。
</p>
<var name="version" value="2.1.3"/>

<p>
    <a href="https://github.com/ktorio/ktor/releases/tag/%version%">在 GitHub 上查看變更日誌</a>
</p>

</td>
</tr>

<tr>
<td>2.1.2</td><td>2022 年 9 月 29 日</td><td>
<p>
這是一個修補版本，包含 Routing、Testing 引擎和 Ktor 用戶端中的錯誤修正。
</p>
<var name="version" value="2.1.2"/>

<p>
    <a href="https://github.com/ktorio/ktor/releases/tag/%version%">在 GitHub 上查看變更日誌</a>
</p>

</td>
</tr>

<tr>
<td>2.1.1</td><td>2022 年 9 月 6 日</td><td>
<p>
這是一個修補版本，包含 Ktor 用戶端與伺服器端的各種錯誤修正。
</p>
<var name="version" value="2.1.1"/>

<p>
    <a href="https://github.com/ktorio/ktor/releases/tag/%version%">在 GitHub 上查看變更日誌</a>
</p>

</td>
</tr>

<tr>
<td>2.1.0</td><td>2022 年 8 月 11 日</td><td>
<p>
這是一個次要版本，新增了對 YAML 設定的支援以及各種其他改善與錯誤修正。
</p>
<var name="version" value="2.1.0"/>

<p>
    <a href="https://github.com/ktorio/ktor/releases/tag/%version%">在 GitHub 上查看變更日誌</a>
</p>

</td>
</tr>

<tr>
<td>2.0.3</td><td>2022 年 6 月 28 日</td><td>
<p>
這是一個修補版本，包含錯誤修正並將 <code>kotlinx.coroutines</code> 版本升級至 <code>1.6.2</code>。
</p>
<var name="version" value="2.0.3"/>

<p>
    <a href="https://github.com/ktorio/ktor/releases/tag/%version%">在 GitHub 上查看變更日誌</a>
</p>

</td>
</tr>

<tr>
<td>2.0.2</td><td>2022 年 5 月 27 日</td><td>
<p>
這是一個修補版本，包含各種改善、錯誤修正與相依性版本升級。
</p>
<var name="version" value="2.0.2"/>

<p>
    <a href="https://github.com/ktorio/ktor/releases/tag/%version%">在 GitHub 上查看變更日誌</a>
</p>

</td>
</tr>

<tr>
<td>2.0.1</td><td>2022 年 4 月 28 日</td><td>
<p>
這是一個修補版本，包含各種錯誤修正並將 Kotlin 版本更新至 <code>1.6.21</code>。
</p>
<var name="version" value="2.0.1"/>

<p>
    <a href="https://github.com/ktorio/ktor/releases/tag/%version%">在 GitHub 上查看變更日誌</a>
</p>

</td>
</tr>

<tr>
<td>2.0.0</td><td>2022 年 4 月 11 日</td><td>
<p>
這是一個主要版本，包含更新的 API 文件與多項新功能。若要了解破壞性變更以及如何從 <code>1.x.x</code> 遷移的詳細資訊，請參閱<Links href="migration-to-20x.md" summary="">遷移指南</Links>。
</p>
<var name="version" value="2.0.0"/>

<p>
    <a href="https://github.com/ktorio/ktor/releases/tag/%version%">在 GitHub 上查看變更日誌</a>
</p>

</td>
</tr>

<tr>
<td>1.6.8</td><td>2022 年 3 月 15 日</td><td>
<p>
這是一個包含相依性版本升級的修補版本。
</p>
<var name="version" value="1.6.8"/>

<p>
    <a href="https://github.com/ktorio/ktor/releases/tag/%version%">在 GitHub 上查看變更日誌</a>
</p>

</td>
</tr>

</table>