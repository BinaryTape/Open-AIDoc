[//]: # (title: Ktor Client 中的 Logging)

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

日誌記錄是一種透過記錄重要事件、錯誤或資訊訊息，來追蹤程式正在做什麼並診斷問題的方式。

Ktor 提供使用 [Logging](https://api.ktor.io/ktor-client-logging/io.ktor.client.plugins.logging/-logging) 外掛程式來記錄 HTTP 呼叫的功能。該外掛程式將其輸出寫入 [logger](#choose_logger)，你可以根據目標平台進行選擇，或替換為你自己的實作。

> 在伺服器端，Ktor 提供了用於應用程式日誌記錄的 [Logging](server-logging.md) 外掛程式，以及用於記錄用戶端請求的 [CallLogging](server-call-logging.md) 外掛程式。

## 新增相依性 {id="add_dependencies"}

若要使用 `Logging` 外掛程式，請在組建指令碼中包含以下構件：

  <var name="artifact_name" value="ktor-client-logging"/>
  <var name="ktor_version_catalog_name" value="ktorLibs.client.logging"/>
  <Tabs group="languages">
      <TabItem title="Gradle (Kotlin)" group-key="kotlin">
          <code-block lang="Kotlin" code="              implementation(%ktor_version_catalog_name%)"/>
          <note>
              上述程式碼片段使用 <a href="server-dependencies.topic#using-version-catalog">
              Ktor version catalog</a> 來指定 Ktor 相依性。
          </note>
      </TabItem>
      <TabItem title="Gradle (Groovy)" group-key="groovy">
          <code-block lang="Groovy" code="              implementation %ktor_version_catalog_name%"/>
          <note>
              上述程式碼片段使用 <a href="server-dependencies.topic#using-version-catalog">
              Ktor version catalog</a> 來指定 Ktor 相依性。
          </note>
      </TabItem>
      <TabItem title="Maven" group-key="maven">
          <code-block lang="XML" code="              &lt;dependency&gt;&#10;                  &lt;groupId&gt;io.ktor&lt;/groupId&gt;&#10;                  &lt;artifactId&gt;%artifact_name%-jvm&lt;/artifactId&gt;&#10;                  &lt;version&gt;${ktor_version}&lt;/version&gt;&#10;              &lt;/dependency&gt;"/>
      </TabItem>
  </Tabs>
  <tip>
      若要進一步了解 Ktor 用戶端所需的構件，請參閱 <Links href="client-dependencies.md" summary="了解如何將用戶端相依性新增至現有專案。">新增用戶端相依性</Links>。
  </tip>

視你的目標平台和你所使用的 [logger](#choose_logger) 而定，你可能還需要一個記錄實作，如下所述。

### JVM {id="jvm"}

<snippet id="jvm-logging">
  <p>
    在 <a href="client-engines.md#jvm">JVM</a> 上，Ktor 使用 Simple Logging Facade for Java
    （<a href="https://www.slf4j.org/">SLF4J</a>）作為日誌記錄的抽象層。SLF4J 將記錄 API 與底層記錄實作分離，
    讓你可以整合最符合應用程式需求的日誌架構。
    常見的選擇包括 <a href="https://logback.qos.ch/">Logback</a> 或
    <a href="https://logging.apache.org/log4j">Log4j</a>。如果未提供架構，SLF4J 將預設為無操作（NOP）實作，這實質上會停用日誌記錄。
  </p>

  <p>
    如果你使用預設的 logger，請包含帶有 SLF4J 實作的構件（例如 <a href="https://logback.qos.ch/">Logback</a>）以查看記錄輸出：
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

不需要額外的相依性。在 Android 上，使用 [`Logger.ANDROID`](#choose_logger) logger 將訊息寫入 Logcat。在 Native、JavaScript 和 Wasm 目標上，預設 logger 會將訊息印出至標準輸出。

## 安裝 Logging {id="install_plugin"}

若要安裝 `Logging`，請將其傳入[用戶端設定區塊](client-create-and-configure.md#configure-client)內的 `install` 函式：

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

`Logging` 外掛程式設定由 [`LoggingConfig`](https://api.ktor.io/ktor-client-logging/io.ktor.client.plugins.logging/-logging-config) 類別提供，其中包含以下屬性和函式：

`logger`
: 指定接收日誌訊息的 [`Logger`](#choose_logger) 執行個體。預設為 `Logger.DEFAULT`。

`level`
: 指定記錄資訊的詳細程度。預設為 `LogLevel.HEADERS`。可用層級如下：
  * `LogLevel.NONE` 停用記錄。
  * `LogLevel.INFO` 記錄請求方法與 URL，以及回應狀態。
  * `LogLevel.HEADERS` 記錄 `INFO` 資料以及請求與回應標頭。
  * `LogLevel.BODY` 記錄 `INFO` 資料以及請求與回應主體。
  * `LogLevel.ALL` 記錄上述所有內容。

`format`
: 指定輸出格式。`LoggingFormat.Default` 使用 Ktor 格式，而 `LoggingFormat.OkHttp` 則使用 [OkHttp logging interceptor](https://github.com/square/okhttp/tree/master/okhttp-logging-interceptor) 的格式，如果你是從 OkHttp 遷移過來的，這可能會更熟悉。必須使用 OkHttp 格式，`bodyFilter` 才能生效。

`filter()`
: 僅記錄符合指定述詞的請求。在下方範例中，只有發送至 `ktor.io` 的請求才會被記錄。

`sanitizeHeader()`
: 將敏感標頭的值替換為占位符號，以避免將其暴露在日誌中。預設占位符號為 `***`。在下方範例中，`Authorization` 標頭的值會被清理。

`bodyFilter`
: 指定一個 [`LogBodyFilter`](https://api.ktor.io/ktor-client-logging/io.ktor.client.plugins.logging/-log-body-filter/)，用於在啟用主體記錄時決定請求和回應主體如何顯示在記錄中。例如，你可以使用它來截斷過大的主體或隱藏敏感資料。僅當 `format` 設定為 `LoggingFormat.OkHttp` 時，才會套用此篩選器。如需詳細資訊，請參閱[篩選記錄的主體](#body_filter)。

下方範例顯示了一個組態範例：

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

> 如需完整範例，
> 請參閱 [client-logging](https://github.com/ktorio/ktor-documentation/tree/main/codeSnippets/snippets/client-logging)。
>
{style="tip"}

### 選擇 logger {id="choose_logger"}

Ktor 提供以下內建 logger：

| Logger           | 描述                                                                                                                                                                                          |
|------------------|----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| `Logger.DEFAULT` | 預設 logger。在 JVM 上，它委託給 [SLF4J](#jvm) 並以 `INFO` 層級記錄訊息。在其他平台上，其行為類似於 `Logger.SIMPLE`。                                                                         |
| `Logger.SIMPLE`  | 使用 `println()` 將訊息印出至標準輸出。                                                                                                                                                      |
| `Logger.ANDROID` | 在 JVM 上可用。在 Android 上，如果未找到 SLF4J 實作，它會將訊息寫入 Logcat，否則寫入 SLF4J。它還會分割超出 Android 最大記錄項目長度的訊息。                                                 |
| `Logger.EMPTY`   | 捨棄所有訊息。這在測試中很有用。                                                                                                                                                              |

例如，若要在 Android 上將 HTTP 呼叫記錄到 Logcat，請如下設定 `logger` 屬性：

```kotlin
install(Logging) {
    logger = Logger.ANDROID
}
```

### 使用自訂 logger {id="custom_logger"}

若要將 Ktor 的日誌訊息路由至另一個記錄程式庫，請建立一個 `Logger` 執行個體並覆寫 `log()` 函式。這在[多平台專案](client-create-multiplatform-application.md)中非常有用，你可以在所有目標中使用單一多平台記錄程式庫。

下方範例展示如何使用 [Kermit](https://github.com/touchlab/Kermit) 多平台記錄程式庫來記錄 HTTP 呼叫。由於 Ktor 和 Kermit 都定義了 `Logger` 型別，因此 Kermit logger 是使用別名匯入的：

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

> 如需完整範例，
> 請參閱 [client-logging-kermit](https://github.com/ktorio/ktor-documentation/tree/main/codeSnippets/snippets/client-logging-kermit)。
>
{style="tip"}

### 篩選記錄的主體 {id="body_filter"}

啟用主體記錄後，你可以透過提供自訂 `bodyFilter` 來控制要記錄哪些請求與回應主體，以及它們在記錄中的顯示方式。這在例如跳過二進位內容、截斷大型負載或遮蔽敏感資料時非常有用。

> `bodyFilter` 屬性僅在 `format` 設定為 `LoggingFormat.OkHttp` 時生效。在使用預設的 `LoggingFormat.Default` 格式時，篩選器會被忽略，主體會未經篩選直接以文字形式記錄，包含二進位內容。
>
{style="note"}

若要建立篩選器，請實作以下介面之一：

* [`LogBodyFilter`](https://api.ktor.io/ktor-client-logging/io.ktor.client.plugins.logging/-log-body-filter/)，用於在 `filterRequest()` 和 `filterResponse()` 函式中分別處理請求與回應主體。這兩個函式也都會接收請求 URL。
* [`CommonLogBodyFilter`](https://api.ktor.io/ktor-client-logging/io.ktor.client.plugins.logging/-common-log-body-filter/)，用於將相同的邏輯同時套用至請求與回應。這是一個函式介面，因此你可以使用一個接收內容長度、內容類型、標頭以及作為 `ByteReadChannel` 的主體的 Lambda 來建立它。

此篩選器會傳回一個 [`BodyFilterResult`](https://api.ktor.io/ktor-client-logging/io.ktor.client.plugins.logging/-body-filter-result/)，定義要寫入日誌的內容：

`BodyFilterResult.BufferContent`
: 記錄所提供緩衝區的內容，並使用指定的字元集進行解碼。若要記錄修改後的主體版本（例如截斷或遮蔽後的內容），請傳入包含修改後內容的緩衝區。

`BodyFilterResult.Skip`
: 從記錄中省略主體。選填的原因和位元組大小會包含在日誌行中，例如 `<-- END HTTP (68ms, unsupported body omitted)`。

`BodyFilterResult.Empty`
: 將主體記錄為空，例如 `<-- END HTTP (68ms, 0-byte body)`。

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

> 如需完整範例，
> 請參閱 [client-logging-body-filter](https://github.com/ktorio/ktor-documentation/tree/main/codeSnippets/snippets/client-logging-body-filter)。
>
{style="tip"}