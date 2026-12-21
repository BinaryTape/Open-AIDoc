[//]: # (title: Ktor 3.4.0 的最新变化)

<show-structure for="chapter,procedure" depth="2"/>

_[发布日期：2026 年 1 月 23 日](releases.md#release-details)_

Ktor 3.4.0 在服务器、客户端和工具方面带来了广泛的增强。以下是此功能版本的重点更新：

* [Zstd 压缩支持](#zstd-compression-support)
* [HTTP 请求生命周期](#http-request-lifecycle)
* [运行时 OpenAPI 路由注解](#runtime-openapi-route-annotations)
* [OkHttp 的双工流式传输](#duplex-streaming-for-okhttp)

## Ktor Server {id="ktor-server"}

### 用于错误处理的 OAuth 回退 {id="oauth-fallback-for-error-handling"}

Ktor 3.4.0 为 [OAuth](server-oauth.md) 身份验证提供程序引入了新的 [`fallback()`](https://api.ktor.io/ktor-server-auth/io.ktor.server.auth/-o-auth-authentication-provider/-config/fallback.html) 函数。
当 OAuth 流程因 `AuthenticationFailedCause.Error` 失败时（例如令牌交换失败、网络问题或响应解析错误），将调用该回退。

在此之前，您可能在受 OAuth 保护的路由上使用 `authenticate(optional = true)` 来绕过 OAuth 失败。
然而，可选身份验证仅在未提供凭据时隐藏质询，并不能涵盖实际的 OAuth 错误。

新的 `fallback()` 函数为处理这些场景提供了专用机制。如果回退未处理该调用，Ktor 将返回 `401 Unauthorized`。

要配置回退，请在 `oauth` 代码块内对其进行定义：

```kotlin
install(Authentication) {
    oauth("login") {
        client = ...
        urlProvider = ...
        settings = ...
        fallback = { cause ->
            if (cause is OAuth2RedirectError) {
                respondRedirect("/login-after-fallback")
            } else {
                respond(HttpStatusCode.Forbidden, cause.message)
            }
        }
    }
}
```

### 静态 OAuth 提供程序设置 {id="static-oauth-provider-settings"}

Ktor 3.4.0 为 [OAuth](server-oauth.md) 身份验证提供程序引入了 `settings` 属性。可以使用它直接在 `oauth` 代码块中配置静态 OAuth 提供程序设置。对于静态提供程序配置，建议优先使用 `settings` 而非 `providerLookup`，因为它允许 Ktor 为生成的 [OpenAPI 规范](openapi-spec-generation.md)推断元数据。

`providerLookup` 属性仍可用于为特定调用动态解析 OAuth 设置。

### Zstd 压缩支持 {id="zstd-compression-support"}

[Compression](server-compression.md) 插件现已支持 [Zstd](https://github.com/facebook/zstd) 压缩。

`Zstd` 是一种快速压缩算法，具有高压缩比和短压缩时间，并具备可配置的压缩级别。

要启用该功能，请将 `ktor-server-compression-zstd` 依赖项添加到项目中：
```kotlin
implementation("io.ktor:ktor-server-compression-zstd:$ktor_version")
```

然后，在 `install(Compression) {}` 代码块中使用所需配置调用 `zstd()` 函数：

```kotlin
install(Compression) {
    gzip()
    deflate()
    zstd(level = 3)
    identity()
}
```

### 配置文件中的 SSL 信任存储设置 {id="ssl-trust-store-settings-in-a-configuration-file"}

Ktor 现在允许您使用应用程序配置文件为服务器配置额外的 [SSL 设置](server-ssl.md#config-file)。您可以直接在配置中指定信任存储、其对应的密码以及启用的 TLS 协议列表。

您可以在 `ktor.security.ssl` 部分下定义这些设置：

```kotlin
// application.conf
ktor {
    security {
        ssl {
            // ...
            trustStore = truststore.jks
            trustStorePassword = foobar
            enabledProtocols = ["TLSv1.2", "TLSv1.3"]
        }
    }
}
```

在上述代码中：
- `trustStore` – 包含受信任证书的信任存储文件的路径。
- `trustStorePassword` – 信任存储的密码。
- `enabledProtocols` – 允许的 TLS 协议列表。

### 用于部分响应的 HTML 片段 {id="html-fragments-for-partial-responses"}

Ktor 现在提供了新的 [`.respondHtmlFragment()`](https://api.ktor.io/ktor-server-html-builder/io.ktor.server.html/respond-html-fragment.html) 函数，用于发送部分 HTML 响应。这在生成不需要完整 `<html>` 文档的标记时非常有用，例如使用 HTMX 等工具进行动态 UI 更新。

新 API 是 [HTML DSL](server-html-dsl.md) 插件的一部分，允许您返回以任意元素为根的 HTML：

```kotlin
get("/books.html") {
    call.respondHtmlFragment {
        div("books") {
            for (book in library.books()) {
                bookItem()
            }
        }
    }
}
```

### HTTP 请求生命周期 {id="http-request-lifecycle"}

全新的 [`HttpRequestLifecycle` 插件](server-http-request-lifecycle.md)允许您在客户端断开连接时取消正在进行的 HTTP 请求。
这在客户端断开连接时，需要取消长时间运行或资源密集型请求的在途 HTTP 请求时非常有用。

通过安装 `HttpRequestLifecycle` 插件并设置 `cancelCallOnClose = true` 来启用此功能：

```kotlin
install(HttpRequestLifecycle) {
    cancelCallOnClose = true
}

routing {
    get("/long-process") {
        try {
            while (isActive) {
                delay(10_000)
                logger.info("Very important work.")
            }
            call.respond("Completed")
        } catch (e: CancellationException) {
            logger.info("Cleaning up resources.")
        }
    }
}
```

当客户端断开连接时，处理该请求的协程将被取消，结构化并发将负责清理所有资源。由该请求启动的任何 `launch` 或 `async` 协程也会被取消。
目前仅 `Netty` 和 `CIO` 引擎支持该功能。

### 使用资源进行响应的新方法 {id="new-method-to-respond-with-a-resource"}

新的 [`call.respondResource()`](server-responses.md#resource) 方法与 [`call.respondFile()`](server-responses.md#file) 的工作方式类似，但它接受资源而非文件作为响应内容。

要提供类路径中的单个资源，请使用 `call.respondResource()` 并指定资源路径：

```kotlin
routing {
    get("/resource") {
        call.respondResource("public/index.html")
    }
}
```

### 运行时 OpenAPI 路由注解 {id="runtime-openapi-route-annotations"}

<primary-label ref="experimental"/>

Ktor 3.4.0 引入了 `ktor-server-routing-openapi` 模块，允许您使用运行时注解直接向路由附加 OpenAPI 元数据。这些注解在运行时应用于路由并成为路由树的一部分，从而可供 OpenAPI 相关的工具使用。

该 API 为实验性功能，需要使用 `@OptIn(ExperimentalKtorApi::class)` 显式声明接受。

要在运行时向路由添加元数据，请使用 `.describe {}` 扩展函数：

```kotlin
@OptIn(ExperimentalKtorApi::class)
get("/messages") {
    val query = call.parameters["q"]?.let(::parseQuery)
    call.respond(messageRepository.getMessages(query))
}.describe {
    parameters {
        query("q") {
            description = "An encoded query"
            required = false
        }
    }
    responses {
        HttpStatusCode.OK {
            description = "A list of messages"
            schema = jsonSchema<List<Message>>()
            extension("x-sample-message", testMessage)
        }
        HttpStatusCode.BadRequest {
            description = "Invalid query"
            ContentType.Text.Plain()
        }
    }
    summary = "get messages"
    description = "Retrieves a list of messages."
}
```

您可以将此 API 作为独立的扩展使用，也可以与 Ktor 的 OpenAPI 编译器插件结合使用以自动生成这些调用。[OpenAPI](server-openapi.md) 和 [SwaggerUI](server-swagger-ui.md) 插件在构建 OpenAPI 规范时也会读取此元数据。

> 在 Ktor 3.4.0 中，`SwaggerUI` 和 `OpenAPI` 插件现在需要 `ktor-server-routing-openapi` 依赖项。
> 这不是预期的重大破坏性变更，将在 3.4.1 版本中修复。
> 如果您使用了其中任何一个插件，请手动添加该依赖项以避免运行时错误。
> 
{style="warning"}

有关更多详细信息和示例，请参阅[运行时路由注解](openapi-spec-generation.md#runtime-route-annotations)。

### API Key 身份验证 {id="api-key-authentication"}

全新的 [API Key 身份验证插件](server-api-key-auth.md)允许您使用每个请求传递的共享密钥（通常在 HTTP 标头中）来保护服务器路由。

`apiKey` 提供程序与 Ktor 的[身份验证插件](server-auth.md)集成，可让您使用自定义逻辑验证传入的 API 密钥、自定义标头名称，并使用标准的 `authenticate` 代码块保护特定路由：

```kotlin
install(Authentication) {
    apiKey("my-api-key") {
        validate { apiKey ->
            if (apiKey == "secret-key") {
                UserIdPrincipal(apiKey)
            } else {
                null
            }
        }
    }
}

routing {
    authenticate {
        get("/") {
            val principal = call.principal<UserIdPrincipal>()!!
            call.respondText("Key: ${principal.key}")
        }
    }
}
```
API Key 身份验证可用于服务间通信以及轻量级身份验证机制即可满足需求的其他场景。

有关更多详细信息和配置选项，请参阅 [API Key 身份验证](server-api-key-auth.md)。

## Core {id="core"}

### 多标头解析 {id="multiple-header-parsing"}

新的 [`Headers.getSplitValues()`](https://api.ktor.io/ktor-http/io.ktor.http/get-split-values.html) 函数简化了处理单行中包含多个值的标头的操作。

`getSplitValues()` 函数返回给定标头的所有值，并使用指定的分隔符（默认为 `,`）对其进行拆分：

```kotlin
val headers = headers {
    append("X-Multi-Header", "1, 2")
    append("X-Multi-Header", "3")
}

val splitValues = headers.getSplitValues("X-Multi-Header")!!
// ["1", "2", "3"]
```
默认情况下，双引号字符串内的分隔符会被忽略，但您可以通过设置 `splitInsideQuotes = true` 来更改此行为：

```kotlin
val headers = headers {
    append("X-Multi-Header", """a,"b,c",d""")
}

val forceSplit = headers.getSplitValues("X-Quoted", splitInsideQuotes = true)
// ["a", "\"b", "c\"", "d"]
```

## Ktor Client {id="ktor-client"}

### 身份验证令牌缓存控制 {id="authentication-token-cache-control"}

在 Ktor 3.4.0 之前，使用 [Basic](client-basic-auth.md) 和 [Bearer 身份验证](client-bearer-auth.md)提供程序的应用程序在用户注销或更新其身份验证数据后，可能会继续发送过时的令牌或凭据。发生这种情况是因为每个提供程序都会通过负责存储已加载身份验证令牌的内部组件，在内部缓存 `loadTokens()` 函数的结果，并且该缓存在被手动清除之前一直有效。

Ktor 3.4.0 引入了新的函数和配置选项，让您可以显式且便捷地控制令牌缓存行为。

#### 访问和清除身份验证令牌 {id="accessing-and-clearing-authentication-tokens"}

您现在可以直接从客户端访问身份验证提供程序，并在需要时清除其缓存的令牌。

要清除特定提供程序的令牌，请使用 `.clearToken()` 函数：

```kotlin
val provider = client.authProvider<BearerAuthProvider>()
provider?.clearToken()
```

检索所有身份验证提供程序：

```kotlin
val providers = client.authProviders
```

要清除所有支持令牌清除的提供程序（目前为 Basic 和 Bearer）中的缓存令牌，请使用 `HttpClient.clearAuthTokens()` 函数：

```kotlin
// 注销时清除所有缓存的身份验证令牌
fun logout() {
    client.clearAuthTokens()
    storage.deleteTokens()
}

// 更新凭据时清除缓存的身份验证令牌
fun updateCredentials(new: Credentials) {
    storage.save(new)
    client.clearAuthTokens()  // 强制重新加载
}
```

#### 配置令牌缓存行为 {id="configuring-token-cache-behavior"}

Basic 和 Bearer 身份验证提供程序中都添加了新的 `cacheTokens` 配置选项。这允许您控制是否应在请求之间缓存令牌或凭据。

例如，当动态提供凭据时，您可以禁用缓存：

```kotlin
basic {
    cacheTokens = false  // 每次请求时加载凭据
    credentials {
        getCurrentUserCredentials()
    }
}
```

当身份验证数据频繁更改或必须始终反映最新状态时，禁用缓存尤其有用。

### OkHttp 的双工流式传输 {id="duplex-streaming-for-okhttp"}

OkHttp 客户端引擎现已支持双工流式传输，使客户端能够同时发送请求正文数据和接收响应数据。

与必须在响应开始之前完整发送请求正文的常规 HTTP 调用不同，双工模式支持双向流式传输，允许客户端并发发送和接收数据。

双工流式传输适用于 HTTP/2 连接，可以使用 `OkHttpConfig` 中的新属性 `duplexStreamingEnabled` 进行启用：

```kotlin
val client = HttpClient(OkHttp) {
    engine {
        duplexStreamingEnabled = true
        config {
            protocols(listOf(Protocol.H2_PRIOR_KNOWLEDGE))
        }
    }
}
```

### Apache5 连接管理器配置 {id="apache5-connection-manager-configuration"}

Apache5 引擎现在支持使用新的 [`configureConnectionManager {}`](https://api.ktor.io/ktor-client-apache5/io.ktor.client.engine.apache5/-apache5-engine-config/configure-connection-manager.html) 函数直接配置连接管理器。

推荐使用这种方法，而不是之前使用 `customizeClient { setConnectionManager(...) }` 的方式。使用 `customizeClient` 会替换 Ktor 管理的连接管理器，从而可能会绕过引擎设置、超时以及其他内部配置。

<compare>

```kotlin
val client = HttpClient(Apache5) {
    engine {
        customizeClient {
            setConnectionManager(
                PoolingAsyncClientConnectionManagerBuilder.create()
                    .setMaxConnTotal(10_000)
                    .setMaxConnPerRoute(1_000)
                    .build()
            )
        }
    }
}
```

```kotlin
val client = HttpClient(Apache5) {
    engine {
        configureConnectionManager {
            setMaxConnTotal(10_000)
            setMaxConnPerRoute(1_000)
        }
    }
}
```

</compare>

新的 `configureConnectionManager {}` 函数在保持 Ktor 控制权的同时，允许您调整诸如每条路由的最大连接数 (`maxConnPerRoute`) 和总最大连接数 (`maxConnTotal`) 等参数。

### 原生客户端引擎的调度器配置 {id="dispatcher-configuration-for-native-client-engines"}

原生 HTTP 客户端引擎（`Curl`、`Darwin` 和 `WinHttp`）现在遵循配置的引擎调度器，并默认使用 `Dispatchers.IO`。

`dispatcher` 属性在客户端引擎配置中一直可用，但原生引擎之前忽略了它，并且始终使用 `Dispatchers.Unconfined`。通过此更改，原生引擎将使用配置的调度器，并在未指定时默认使用 `Dispatchers.IO`，从而使其行为与其他 Ktor 客户端引擎保持一致。

您可以按如下方式显式配置调度器：

```kotlin
val client = HttpClient(Curl) {
    engine {
        dispatcher = Dispatchers.IO
    }
}
```
### 使用引擎调度器执行 HttpStatement {id="use-engine-dispatcher"}

> 在 Ktor 3.4.1 中，该行为在 JVM 上是可选的（需手动开启），以保持向后兼容性，因为默认启用它可能会破坏一些在内部使用 Ktor 的库。
> 要启用它，请将 `io.ktor.client.statement.useEngineDispatcher` JVM 系统属性设置为 `true`：
>  ```shell
>  -Dio.ktor.client.statement.useEngineDispatcher=true
>  ```
> 该选项将在未来的版本中成为默认设置，因此我们建议尽早开启。
>
{style="warning"}

`HttpStatement.execute {}` 和 `HttpStatement.body {}` 代码块现在在 HTTP 引擎的调度器上运行，而不是在调用者的协程上下文中。
这可以防止从主线程调用这些代码块时发生意外阻塞。

之前，用户必须使用 `withContext` 手动切换调度器，以避免在 I/O 操作期间（例如将流式响应写入文件）卡顿 UI。通过此更改，Ktor 会自动将这些代码块调度到引擎的协程上下文：

<compare>

```kotlin
client.prepareGet("https://httpbin.org/bytes/$fileSize").execute { httpResponse ->
    withContext(Dispatchers.IO) {
        val channel: ByteReadChannel = httpResponse.body()
        // 处理并写入数据
    }
}
```

```kotlin
client.prepareGet("https://httpbin.org/bytes/$fileSize").execute { httpResponse ->
    val channel: ByteReadChannel = httpResponse.body()
    // 处理并写入数据
}
```
</compare>

### 插件和默认请求配置替换 {id="plugin-and-default-request-configuration-replacement"}

Ktor 客户端配置现在提供了在运行时替换现有设置的更多控制。

#### 替换插件配置 {id="replace-plugin-configuration"}

新的 [`installOrReplace()`](https://api.ktor.io/ktor-client-core/io.ktor.client/-http-client-config/install-or-replace.html) 函数用于安装客户端插件，或者在插件已安装的情况下替换其现有配置。当您需要重新配置插件而无需先手动移除它时，这非常有用。

```kotlin
val client = HttpClient {
    installOrReplace(ContentNegotiation) {
        json()
    }
}
```

在上述示例中，如果 `ContentNegotiation` 已安装，其配置将被替换为代码块中提供的新配置。

#### 替换默认请求配置 {id="replace-default-request-configuration"}

[`defaultRequest()`](https://api.ktor.io/ktor-client-core/io.ktor.client.plugins/default-request.html) 函数现在接受一个可选的 `replace` 形参（默认为 `false`）。当设置为 `true` 时，新配置将替换之前定义的任何默认请求设置，而不是与它们合并。

```kotlin
val client = HttpClient {
    defaultRequest(replace = true) {
        // ...
    }
}
```

这允许您在组合或复用客户端设置时，显式重写先前的默认请求配置。

### 针对 `js` 和 `wasmJs` 目标的共享源集支持 {id="shared-source-set-support-for-js-and-wasmjs-targets"}

Ktor 现在在多平台项目中支持 [Kotlin 的共享 `web` 源集](https://kotlinlang.org/docs/whatsnew2220.html#shared-source-set-for-js-and-wasmjs-targets)，允许您在 `js` 和 `wasmJs` 目标之间共享 Ktor 依赖项。这使得在 JavaScript 和 Wasm/JS 之间共享特定于 Web 的客户端代码（例如 HTTP 客户端和引擎）变得更加容易。

在您的
<Path>build.gradle.kts</Path>
文件中，可以在 `webMain` 源集中声明 Ktor 依赖项：

```kotlin
kotlin {
    sourceSets {
        webMain.dependencies {
            implementation("io.ktor:ktor-client-js:%ktor_version%")
        }
    }
}
```

随后您就可以使用同时适用于 `js` 和 `wasmJs` 目标的 API：

```kotlin
// src/webMain/kotlin/Main.kt

actual fun createClient(): HttpClient = HttpClient(Js)
```

## I/O {id="i-o"}

### 将字节从 `ByteReadChannel` 流式传输到 `RawSink` {id="stream-bytes-from-a-bytereadchannel-to-a-rawsink"}

您现在可以使用新的 [`ByteReadChannel.readTo()`](https://api.ktor.io/ktor-io/io.ktor.utils.io/read-to.html) 函数从通道读取字节并直接写入指定的 `RawSink`。该函数简化了对大型响应或文件下载的处理，无需中间缓冲区或手动复制。

以下示例下载一个文件并将其写入新的本地文件：

```kotlin
val client = HttpClient(CIO)
val file = File.createTempFile("files", "index")
val stream = file.outputStream().asSink()
val fileSize = 100 * 1024 * 1024

runBlocking {
    client.prepareGet("https://httpbin.org/bytes/$fileSize").execute { httpResponse ->
        val channel: ByteReadChannel = httpResponse.body()
        channel.readTo(stream)
    }
}

println("A file saved to ${file.path}")

```

## Gradle 插件 {id="gradle-plugin"}

### OpenAPI 编译器扩展 {id="openapi-compiler-extension"}

此前，OpenAPI 编译器插件在构建时生成完整的静态 OpenAPI 文档。在 Ktor 3.4.0 中，它改为生成在运行时提供 OpenAPI 元数据的代码，这些元数据在提供规范服务时由 [OpenAPI](server-openapi.md) 和 [Swagger UI](server-swagger-ui.md) 插件使用。

专用的 `buildOpenApi` Gradle 任务已被移除。编译器插件现在在常规构建过程中自动应用，对路由或注解的更改会直接反映在正在运行的服务器中，无需任何额外的生成步骤。

#### 配置 {id="configuration"}

配置仍通过 `ktor` Gradle 扩展中的 `openApi {}` 代码块完成。但是，用于定义全局 OpenAPI 元数据的属性（例如 `title`、`version`、`description` 和 `target`）已被弃用并会被忽略。

全局 OpenAPI 元数据现在是在运行时定义和解析的，而不是在编译期间。

编译器扩展配置现在仅限于控制如何推断和收集元数据的功能选项。

对于从 Ktor 3.3.0 实验性预览版迁移的用户，配置变更如下：

<compare>

```kotlin
// build.gradle.kts
ktor {
    @OptIn(OpenApiPreview::class)
    openApi {
        target = project.layout.projectDirectory.file("api.json")
        title = "OpenAPI example"
        version = "2.1"
        summary = "This is a sample API"
    }
}
```

```kotlin
// build.gradle.kts
ktor {
    openApi {
        // 编译器插件的全局控制
        enabled = true
        // 启用和禁用根据调用处理程序代码推断详细信息
        codeInferenceEnabled = true
        // 切换是分析所有路由还是仅分析带有注释的路由
        onlyCommented = false
    }
}
```

</compare>