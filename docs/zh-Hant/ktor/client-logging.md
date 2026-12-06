[//]: # (title: Ktor Client 中的記錄)

<show-structure for="chapter" depth="2"/>
<primary-label ref="client-plugin"/>

<tldr>
<p>
<b>必要相依性</b>：<code>io.ktor:ktor-client-logging</code>
</p>
<p>
    <b>程式碼範例</b>：
    <a href="https://github.com/ktorio/ktor-documentation/tree/main/codeSnippets/snippets/client-logging">client-logging</a>、
    <a href="https://github.com/ktorio/ktor-documentation/tree/main/codeSnippets/snippets/client-logging-body-filter">client-logging-body-filter</a>、
    <a href="https://github.com/ktorio/ktor-documentation/tree/main/codeSnippets/snippets/client-logging-kermit">client-logging-kermit</a>
</p>
</tldr>

記錄（Logging）是一種透過記錄重要事件、錯誤或資訊性訊息，來追蹤程式正在執行的操作並診斷問題的方式。

Ktor 提供了使用 [Logging](https://api.ktor.io/ktor-client-logging/io.ktor.client.plugins.logging/-logging) 外掛程式記錄 HTTP 呼叫的功能。該外掛程式會將其輸出寫入 [記錄器（logger）](#choose_logger)，你可以根據目標平台選擇記錄器，或替換為自訂的實作。

> 在伺服器端，Ktor 提供了用於應用程式記錄的 [Logging](server-logging.md) 外掛程式，以及用於記錄用戶端請求的 [CallLogging](server-call-logging.md) 外掛程式。

## 新增相依性 {id="add_dependencies"}

若要使用 `Logging` 外掛程式，請在建置指令碼中包含以下構件：

  <var name="artifact_name" value="ktor-client-logging"/>
  <var name="ktor_version_catalog_name" value="ktorLibs.client.logging"/>
  <Tabs group="languages">
      <TabItem title="Gradle (Kotlin)" group-key="kotlin">
          <code-block lang="Kotlin" code="              implementation(%ktor_version_catalog_name%)"/>
          <note>
              上述程式碼片段使用 <a href="server-dependencies.topic#using-version-catalog">Ktor version catalog</a> 來指定 Ktor 相依性。
          </note>
      </TabItem>
      <TabItem title="Gradle (Groovy)" group-key="groovy">
          <code-block lang="Groovy" code="              implementation %ktor_version_catalog_name%"/>
          <note>
              上述程式碼片段使用 <a href="server-dependencies.topic#using-version-catalog">Ktor version catalog</a> 來指定 Ktor 相依性。
          </note>
      </TabItem>
      <TabItem title="Maven" group-key="maven">
          <code-block lang="XML" code="              &lt;dependency&gt;&#10;                  &lt;groupId&gt;io.ktor&lt;/groupId&gt;&#10;                  &lt;artifactId&gt;%artifact_name%-jvm&lt;/artifactId&gt;&#10;                  &lt;version&gt;${ktor_version}&lt;/version&gt;&#10;              &lt;/dependency&gt;"/>
      </TabItem>
  </Tabs>
  <tip>
      若要進一步了解 Ktor 用戶端所需的構件，請參閱<Links href="client-dependencies.md" summary="了解如何將用戶端相依性新增至現有專案。">新增用戶端相依性</Links>。
  </tip>

視你的目標平台與所使用的[記錄器](#choose_logger)而定，你可能還需要一個記錄實作，如下所述。

### JVM {id="jvm"}

<snippet id="jvm-logging">
  <p>
    在 <a href="client-engines.md#jvm">JVM</a> 上，Ktor 使用 Simple Logging Facade for Java
    （<a href="https://www.slf4j.org/">SLF4J</a>）作為記錄的抽象層。SLF4J 將記錄 API 與底層記錄實作分離，讓你能夠整合最符合應用程式需求的記錄架構。
    常見的選擇包括 <a href="https://logback.qos.ch/">Logback</a> 或
    <a href="https://logging.apache.org/log4j">Log4j</a>。如果未提供任何架構，SLF4J 將預設為無操作（NOP）實作，這實質上會停用記錄功能。
  </p>

  <p>
    如果你使用預設記錄器，請包含含有 SLF4J 實作的構件，例如 <a href="https://logback.qos.ch/">Logback</a>，以查看日誌輸出：
  </p>
  <var name="group_id" value="ch.qos.logback"/>
  <var name="artifact_name" value="logback-classic"/>
  <var name="version" value="logback_version"/>
  <Tabs group="languages">
      <TabItem title="Gradle (Kotlin)" group-key="kotlin">
          <code-block lang="Kotlin" code="              implementation(&quot;%group_id%:%artifact_name%:$%version%&quot;)"/>
      </TabItem>
      <TabItem title="Gradle (Groovy)" group-key="groovy">
          <code-block lang="Groovy" code="              implementation &quot;%group_id%:%artifact_name%:$%version%&quot;"/>
      </TabItem>
      <TabItem title="Maven" group-key="maven">
          <code-block lang="XML" code="              &lt;dependency&gt;&#10;                  &lt;groupId&gt;%group_id%&lt;/groupId&gt;&#10;                  &lt;artifactId&gt;%artifact_name%&lt;/artifactId&gt;&#10;                  &lt;version&gt;${%version%}&lt;/version&gt;&#10;              &lt;/dependency&gt;"/>
      </TabItem>
  </Tabs>
</snippet>

### Android、Native、JavaScript 和 Wasm {id="other_platforms"}

不需要其他額外的相依性。在 Android 上，使用 [`Logger.ANDROID`](#choose_logger) 記錄器將訊息寫入 Logcat。在 Native、JavaScript 和 Wasm 目標上，預設記錄器會將訊息輸出至標準輸出。

## 安裝 Logging {id="install_plugin"}

若要安裝 `Logging`，請在[用戶端設定區塊](client-create-and-configure.md#configure-client)中將其傳遞給 `install` 函式：

```kotlin
import io.ktor.client.*
import io.ktor.client.engine.cio.*
import io.ktor.client.plugins.logging.*
//...
val client = HttpClient(CIO) {
    install(Logging)
}
```

## 設定 Logging {id="configure_plugin"}

`Logging` 外掛程式的設定由 [`LoggingConfig`](https://api.ktor.io/ktor-client-logging/io.ktor.client.plugins.logging/-logging-config) 類別提供，其中包含以下屬性與函式：

`logger`
: 指定接收日誌訊息的 [`Logger`](#choose_logger) 執行個體。預設為 `Logger.DEFAULT`。

`level`
: 指定要記錄的資訊量。預設為 `LogLevel.HEADERS`。可用的層級為：
  * `LogLevel.NONE` 停用記錄。
  * `LogLevel.INFO` 記錄請求方法、URL 以及回應狀態。
  * `LogLevel.HEADERS` 記錄 `INFO` 資料以及請求與回應標頭。
  * `LogLevel.BODY` 記錄 `INFO` 資料以及請求與回應主體。
  * `LogLevel.ALL` 記錄上述所有內容。

`format`
: 指定輸出格式。`LoggingFormat.Default` 使用 Ktor 格式，而 `LoggingFormat.OkHttp` 使用 [OkHttp 記錄攔截器](https://github.com/square/okhttp/tree/master/okhttp-logging-interceptor)的格式，如果你是從 OkHttp 遷移過來的，可能會對此更加熟悉。必須使用 OkHttp 格式，`bodyFilter` 才會生效。

`filter()`
: 僅記錄符合指定述詞的請求。在以下範例中，只有發送至 `ktor.io` 的請求才會記入日誌。

`sanitizeHeader()`
: 使用占位符號替換敏感標頭的值，以避免在日誌中洩露。預設占位符號為 `***`。在以下範例中，`Authorization` 標頭的值會被清理遮蔽。

`bodyFilter`
: 指定一個 [`LogBodyFilter`](https://api.ktor.io/ktor-client-logging/io.ktor.client.plugins.logging/-log-body-filter/)，用於在啟用主體記錄時，決定請求與回應主體在日誌中的呈現方式。舉例來說，你可以用它來截斷過長的主體或隱藏敏感資料。該篩選器僅在 `format` 設定為 `LoggingFormat.OkHttp` 時套用。如需詳細資訊，請參閱[篩選記錄的主體](#body_filter)。

以下範例展示了示範設定：

```kotlin
package com.example

import io.ktor.client.*
import io.ktor.client.engine.cio.*
import io.ktor.client.plugins.logging.*
import io.ktor.client.request.*
import io.ktor.client.statement.*
import io.ktor.http.*
import kotlinx.coroutines.runBlocking

fun main() {
    runBlocking {
        val client = HttpClient(CIO) {
            install(Logging) {
                logger = Logger.DEFAULT
                level = LogLevel.HEADERS
                filter { request ->
                    request.url.host.contains("ktor.io")
                }
                sanitizeHeader { header -> header == HttpHeaders.Authorization }
            }
        }

        val response1: HttpResponse = client.get("https://ktor.io/")
        val response2: HttpResponse = client.get("https://jetbrains.com/")
    }
}
```

> 如需完整範例，請參閱 [client-logging](https://github.com/ktorio/ktor-documentation/tree/main/codeSnippets/snippets/client-logging)。
>
{style="tip"}

### 選擇記錄器 {id="choose_logger"}

Ktor 提供了以下內建記錄器：

| 記錄器 | 說明 |
|---|---|
| `Logger.DEFAULT` | 預設記錄器。在 JVM 上，它委派給 [SLF4J](#jvm) 並在 `INFO` 層級記錄訊息。在其他平台上，其行為與 `Logger.SIMPLE` 相同。 |
| `Logger.SIMPLE` | 使用 `println()` 將訊息列印至標準輸出。 |
| `Logger.ANDROID` | 在 JVM 上可用。在 Android 上，若找不到 SLF4J 實作，它會將訊息寫入 Logcat，否則寫入 SLF4J。它還會將超過 Android 最大日誌項目長度的訊息進行分割。 |
| `Logger.EMPTY` | 捨棄所有訊息。這在測試中很有用。 |

例如，要在 Android 上將 HTTP 呼叫記錄到 Logcat，請按如下方式設定 `logger` 屬性：

```kotlin
install(Logging) {
    logger = Logger.ANDROID
}
```

### 使用自訂記錄器 {id="custom_logger"}

若要將 Ktor 的日誌訊息轉發至另一個記錄程式庫，請建立一個 `Logger` 執行個體並覆寫 `log()` 函式。這在[多平台專案](client-create-multiplatform-application.md)中非常有用，你可以在所有目標平台上使用單一多平台記錄程式庫。

以下範例展示如何使用 [Kermit](https://github.com/touchlab/Kermit) 多平台記錄程式庫來記錄 HTTP 呼叫。由於 Ktor 和 Kermit 都定義了 `Logger` 型別，因此 Kermit 記錄器以別名匯入：

```kotlin
import co.touchlab.kermit.Logger as KermitLogger

fun main() {
    runBlocking {
        val kermit = KermitLogger.withTag("HTTP Client")
        val client = HttpClient(CIO) {
            install(Logging) {
                logger = object : Logger {
                    override fun log(message: String) {
                        kermit.v { message }
                    }
                }
                level = LogLevel.HEADERS
            }
        }

        val response: HttpResponse = client.get("https://ktor.io/")
    }
}
```

> 如需完整範例，請參閱 [client-logging-kermit](https://github.com/ktorio/ktor-documentation/tree/main/codeSnippets/snippets/client-logging-kermit)。
>
{style="tip"}

### 篩選記錄的主體 {id="body_filter"}

啟用主體記錄後，你可以透過提供自訂的 `bodyFilter` 來控制要記錄哪些請求與回應主體，以及它們在日誌中的呈現方式。例如，這在略過二進制內容、截斷大型負載或遮蔽敏感資料時非常有用。

> `bodyFilter` 屬性僅在 `format` 設定為 `LoggingFormat.OkHttp` 時生效。使用預設的 `LoggingFormat.Default` 格式時，該篩選器會被忽略，主體（包含二進制內容）將以文字形式未經篩選地直接記錄。
>
{style="note"}

若要建立篩選器，請實作以下介面之一：

* [`LogBodyFilter`](https://api.ktor.io/ktor-client-logging/io.ktor.client.plugins.logging/-log-body-filter/)：在 `filterRequest()` 和 `filterResponse()` 函式中分別處理請求與回應主體。這兩個函式也會接收請求 URL。
* [`CommonLogBodyFilter`](https://api.ktor.io/ktor-client-logging/io.ktor.client.plugins.logging/-common-log-body-filter/)：將相同的邏輯套用於請求與回應。這是一個函式型介面，因此你可以使用一個接收 content length、content type、標頭以及作為 `ByteReadChannel` 的主體的 Lambda 運算式來建立它。

該篩選器會傳回一個 [`BodyFilterResult`](https://api.ktor.io/ktor-client-logging/io.ktor.client.plugins.logging/-body-filter-result/)，用於定義寫入日誌的內容：

`BodyFilterResult.BufferContent`
: 記錄所提供緩衝區的內容，並使用指定的字元集進行解碼。若要記錄修改後的主體版本（例如截斷或遮蔽後的內容），請傳遞包含修改內容的緩衝區。

`BodyFilterResult.Skip`
: 從日誌中省略主體。日誌行中會包含可選的原因與位元組大小，例如 `<-- END HTTP (68ms, unsupported body omitted)`。

`BodyFilterResult.Empty`
: 將主體記錄為空白，例如 `<-- END HTTP (68ms, 0-byte body)`。

以下範例僅記錄內容類型為 `text/*` 的主體，並省略所有其他主體：

```kotlin
install(Logging) {
    logger = Logger.SIMPLE
    level = LogLevel.ALL
    format = LoggingFormat.OkHttp
    bodyFilter = CommonLogBodyFilter { _, contentType, _, body ->
        when (contentType?.contentType) {
            "text" -> BodyFilterResult.BufferContent(body.readBuffer(), Charsets.UTF_8)
            else -> BodyFilterResult.Skip("unsupported")
        }
    }
}
```

> 如需完整範例，請參閱 [client-logging-body-filter](https://github.com/ktorio/ktor-documentation/tree/main/codeSnippets/snippets/client-logging-body-filter)。
>
{style="tip"}