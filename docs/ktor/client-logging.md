[//]: # (title: Ktor Client 中的日志记录)

<show-structure for="chapter" depth="2"/>
<primary-label ref="client-plugin"/>

<tldr>
<p>
<b>所需依赖项</b>：<code>io.ktor:ktor-client-logging</code>
</p>
<p>
    <b>代码示例</b>：
    <a href="https://github.com/ktorio/ktor-documentation/tree/main/codeSnippets/snippets/client-logging">client-logging</a>、
    <a href="https://github.com/ktorio/ktor-documentation/tree/main/codeSnippets/snippets/client-logging-body-filter">client-logging-body-filter</a>、
    <a href="https://github.com/ktorio/ktor-documentation/tree/main/codeSnippets/snippets/client-logging-kermit">client-logging-kermit</a>
</p>
</tldr>

日志记录是一种通过记录重要事件、错误或信息性消息来跟踪程序运行状况并诊断问题的方式。

Ktor 提供了使用 [Logging](https://api.ktor.io/ktor-client-logging/io.ktor.client.plugins.logging/-logging) 插件记录 HTTP 调用的功能。该插件将其输出写入 [logger](#choose_logger)，你可以根据目标平台进行选择，也可以替换为你自己的实现。

> 在服务端，Ktor 提供了用于应用程序日志记录的 [Logging](server-logging.md) 插件以及用于记录客户端请求的 [CallLogging](server-call-logging.md) 插件。

## 添加依赖项 {id="add_dependencies"}

要使用 `Logging` 插件，请在构建脚本中包含以下构件：

  <var name="artifact_name" value="ktor-client-logging"/>
  <var name="ktor_version_catalog_name" value="ktorLibs.client.logging"/>
  <Tabs group="languages">
      <TabItem title="Gradle (Kotlin)" group-key="kotlin">
          <code-block lang="Kotlin" code="              implementation(%ktor_version_catalog_name%)"/>
          <note>
              上述代码段使用 <a href="server-dependencies.topic#using-version-catalog">Ktor 版本目录</a> 来指定 Ktor 依赖项。
          </note>
      </TabItem>
      <TabItem title="Gradle (Groovy)" group-key="groovy">
          <code-block lang="Groovy" code="              implementation %ktor_version_catalog_name%"/>
          <note>
              上述代码段使用 <a href="server-dependencies.topic#using-version-catalog">Ktor 版本目录</a> 来指定 Ktor 依赖项。
          </note>
      </TabItem>
      <TabItem title="Maven" group-key="maven">
          <code-block lang="XML" code="              &lt;dependency&gt;&#10;                  &lt;groupId&gt;io.ktor&lt;/groupId&gt;&#10;                  &lt;artifactId&gt;%artifact_name%-jvm&lt;/artifactId&gt;&#10;                  &lt;version&gt;${ktor_version}&lt;/version&gt;&#10;              &lt;/dependency&gt;"/>
      </TabItem>
  </Tabs>
  <tip>
      要详细了解 Ktor 客户端所需的构件，请参阅<Links href="client-dependencies.md" summary="了解如何向现有项目添加客户端依赖项。">添加客户端依赖项</Links>。
  </tip>

取决于你的目标平台以及所使用的 [logger](#choose_logger)，你可能还需要一个日志实现，如下文所述。

### JVM {id="jvm"}

<snippet id="jvm-logging">
  <p>
    在 <a href="client-engines.md#jvm">JVM</a> 上，Ktor 使用 Simple Logging Facade for Java（<a href="https://www.slf4j.org/">SLF4J</a>）作为日志记录的抽象层。SLF4J 将日志 API 与底层日志实现解耦，允许你集成最适合应用程序需求的日志框架。常见的选择包括 <a href="https://logback.qos.ch/">Logback</a> 或 <a href="https://logging.apache.org/log4j">Log4j</a>。如果未提供任何框架，SLF4J 将默认使用无操作（NOP）实现，这在本质上会禁用日志记录。
  </p>

  <p>
    如果使用默认 logger，请包含带有 SLF4J 实现的构件（例如 <a href="https://logback.qos.ch/">Logback</a>），以查看日志输出：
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

### Android、Native、JavaScript 与 Wasm {id="other_platforms"}

无需额外的依赖项。在 Android 上，使用 [`Logger.ANDROID`](#choose_logger) logger 将消息写入 Logcat。在 Native、JavaScript 和 Wasm 目标上，默认 logger 会将消息输出到标准输出。

## 安装 Logging {id="install_plugin"}

要安装 `Logging`，请在[客户端配置块](client-create-and-configure.md#configure-client)内将其传递给 `install` 函数：

```kotlin
import io.ktor.client.*
import io.ktor.client.engine.cio.*
import io.ktor.client.plugins.logging.*
//...
val client = HttpClient(CIO) {
    install(Logging)
}
```

## 配置 Logging {id="configure_plugin"}

`Logging` 插件的配置由 [`LoggingConfig`](https://api.ktor.io/ktor-client-logging/io.ktor.client.plugins.logging/-logging-config) 类提供，该类包含以下属性和函数：

`logger`
: 指定接收日志消息的 [`Logger`](#choose_logger) 实例。默认为 `Logger.DEFAULT`。

`level`
: 指定记录的信息量。默认为 `LogLevel.HEADERS`。可用级别如下：
  * `LogLevel.NONE` 禁用日志记录。
  * `LogLevel.INFO` 记录请求方法和 URL，以及响应状态。
  * `LogLevel.HEADERS` 记录 `INFO` 数据以及请求和响应标头。
  * `LogLevel.BODY` 记录 `INFO` 数据以及请求和响应正文。
  * `LogLevel.ALL` 记录上述所有内容。

`format`
: 指定输出格式。`LoggingFormat.Default` 使用 Ktor 格式，`LoggingFormat.OkHttp` 使用 [OkHttp 日志拦截器](https://github.com/square/okhttp/tree/master/okhttp-logging-interceptor)的格式，如果你是从 OkHttp 迁移过来的，可能会更熟悉该格式。要使 `bodyFilter` 生效，必须使用 OkHttp 格式。

`filter()`
: 仅记录与指定谓词匹配的请求。在下方的示例中，仅记录对 `ktor.io` 发起的请求。

`sanitizeHeader()`
: 将敏感标头的值替换为占位符，以避免将其暴露在日志中。默认占位符为 `***`。在下方的示例中，脱敏了 `Authorization` 标头的值。

`bodyFilter`
: 指定一个 [`LogBodyFilter`](https://api.ktor.io/ktor-client-logging/io.ktor.client.plugins.logging/-log-body-filter/)，在启用正文日志记录时，由它决定请求和响应正文如何在日志中显示。例如，你可以使用它来截断过大的正文或隐藏敏感数据。仅当 `format` 设置为 `LoggingFormat.OkHttp` 时，该过滤器才会生效。有关更多详细信息，请参阅[过滤记录的正文](#body_filter)。

以下示例展示了一个配置范例：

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

> 有关完整示例，请参阅 [client-logging](https://github.com/ktorio/ktor-documentation/tree/main/codeSnippets/snippets/client-logging)。
>
{style="tip"}

### 选择 logger {id="choose_logger"}

Ktor 提供了以下内置 logger：

| Logger           | 描述                                                                                                                                                                                  |
|------------------|----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| `Logger.DEFAULT` | 默认 logger。在 JVM 上，它委托给 [SLF4J](#jvm) 并以 `INFO` 级别记录消息。在其他平台上，其行为类似于 `Logger.SIMPLE`。                                         |
| `Logger.SIMPLE`  | 使用 `println()` 将消息打印到标准输出。                                                                                                                                    |
| `Logger.ANDROID` | 在 JVM 上可用。在 Android 上，如果未找到 SLF4J 实现，则将消息写入 Logcat，否则写入 SLF4J。它还会拆分超过 Android 最大日志条目长度的消息。 |
| `Logger.EMPTY`   | 丢弃所有消息。这在测试中非常有用。                                                                                                                                              |

例如，要在 Android 上将 HTTP 调用记录到 Logcat，请按如下方式设置 `logger` 属性：

```kotlin
install(Logging) {
    logger = Logger.ANDROID
}
```

### 使用自定义 logger {id="custom_logger"}

要将 Ktor 的日志消息路由到另一个日志库，请创建一个 `Logger` 实例并重写 `log()` 函数。这在[多平台项目](client-create-multiplatform-application.md)中非常有用，你可以在所有目标中使用单个多平台日志库。

以下示例展示了如何使用 [Kermit](https://github.com/touchlab/Kermit) 多平台日志库记录 HTTP 调用。由于 Ktor 和 Kermit 都定义了 `Logger` 类型，因此 Kermit logger 使用别名导入：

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

> 有关完整示例，请参阅 [client-logging-kermit](https://github.com/ktorio/ktor-documentation/tree/main/codeSnippets/snippets/client-logging-kermit)。
>
{style="tip"}

### 过滤记录的正文 {id="body_filter"}

当启用正文日志记录时，你可以通过提供自定义的 `bodyFilter` 来控制记录哪些请求和响应正文，以及它们在日志中的呈现方式。例如，这在跳过二进制内容、截断过大载荷或脱敏敏感数据时非常有用。

> `bodyFilter` 属性仅在 `format` 设置为 `LoggingFormat.OkHttp` 时生效。在默认的 `LoggingFormat.Default` 格式下，该过滤器会被忽略，并且正文（包括二进制内容）将以文本形式记录，不做任何过滤。
>
{style="note"}

要创建过滤器，请实现以下接口之一：

* [`LogBodyFilter`](https://api.ktor.io/ktor-client-logging/io.ktor.client.plugins.logging/-log-body-filter/)：在 `filterRequest()` 和 `filterResponse()` 函数中分别处理请求和响应正文。这两个函数还会接收请求 URL。
* [`CommonLogBodyFilter`](https://api.ktor.io/ktor-client-logging/io.ktor.client.plugins.logging/-common-log-body-filter/)：对请求和响应应用相同的逻辑。这是一个函数式接口，因此你可以使用一个接收内容长度、内容类型、标头以及以 `ByteReadChannel` 形式表示的正文的 lambda 表达式来创建它。

该过滤器返回一个 [`BodyFilterResult`](https://api.ktor.io/ktor-client-logging/io.ktor.client.plugins.logging/-body-filter-result/)，用于定义写入日志的内容：

`BodyFilterResult.BufferContent`
: 记录所提供缓冲区的内容，并使用指定的字符集进行解码。若要记录修改后的正文版本（例如截断或脱敏后的内容），请传入包含已修改内容的缓冲区。

`BodyFilterResult.Skip`
: 从日志中忽略该正文。可选的原因和字节大小将包含在日志行中，例如 `<-- END HTTP (68ms, unsupported body omitted)>`。

`BodyFilterResult.Empty`
: 将正文记录为空，例如 `<-- END HTTP (68ms, 0-byte body)>`。

以下示例仅记录内容类型为 `text/*` 的正文，并忽略所有其他正文：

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

> 有关完整示例，请参阅 [client-logging-body-filter](https://github.com/ktorio/ktor-documentation/tree/main/codeSnippets/snippets/client-logging-body-filter)。
>
{style="tip"}