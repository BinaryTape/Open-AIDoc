[//]: # (title: OAuth)

<show-structure for="chapter" depth="2"/>
<primary-label ref="server-plugin"/>

<var name="plugin_name" value="OAuth"/>
<var name="artifact_name" value="ktor-server-auth"/>
<var name="ktor_version_catalog_name" value="ktorLibs.server.auth"/>

<tldr>
<p>
<b>必需依赖项</b>：<code>io.ktor:%artifact_name%</code>
</p>
<var name="example_name" value="auth-oauth-google"/>

<p>
    <b>代码示例</b>：
    <a href="https://github.com/ktorio/ktor-documentation/tree/main/codeSnippets/snippets/%example_name%">
        %example_name%
    </a>
</p>

<p>
    <b><Links href="server-native.md" summary="Ktor 支持 Kotlin/Native，允许你在没有额外运行时或虚拟机的情况下运行服务器。">Native 服务器</Links>支持</b>：✅
</p>

</tldr>

[OAuth](https://oauth.net/) 是一种用于访问委托的开放标准。OAuth 可用于借助外部提供商（例如 Google、Facebook、Twitter 等）对应用程序的用户进行授权。

`oauth` 提供程序支持授权码流程。你可以在一个地方集中配置 OAuth 形参，Ktor 将自动使用必要的形参向指定的授权服务器发起请求。

> 你可以在 [Ktor Server 中的身份验证与授权](server-auth.md)章节中获取关于 Ktor 身份验证和授权的常规信息。

> Ktor 还提供了类型化的 OAuth 2.0 流程。无需配置具名提供程序，你只需创建一个流程值并安装它，Ktor 便会为你自动创建登录与回调路由。`oauth2Session` 流程还提供了一种在登录后保护应用程序路由的方案。请参阅 [OAuth 2.0 流程](server-oauth2-flows.md)。
>
{style="tip"}

> 如果你的提供商支持 OpenID Connect，可以使用功能更为完善的 `Oidc` 插件。它会读取提供商的发现文档，因此你只需配置颁发者 URL，而无需手动配置授权、令牌和 JWKS 端点，并且它还会为你处理 PKCE、ID 令牌验证、会话以及注销操作。请参阅 [OpenID Connect](server-oidc.md)。
>
{style="tip"}

## 添加依赖项 {id="add_dependencies"}

<p>
    要使用 <code>%plugin_name%</code>，请将 <code>%artifact_name%</code> 工件添加到构建脚本中：
</p>

<Tabs group="languages">
    <TabItem title="Gradle (Kotlin)" group-key="kotlin">
        <code-block lang="Kotlin" code="            implementation(%ktor_version_catalog_name%)"/>
        <note>
            上面的代码片段使用 <a href="server-dependencies.topic#using-version-catalog">
            Ktor 版本目录</a> 来指定 Ktor 依赖项。
        </note>
    </TabItem>
    <TabItem title="Gradle (Groovy)" group-key="groovy">
        <code-block lang="Groovy" code="            implementation %ktor_version_catalog_name%"/>
        <note>
            上面的代码片段使用 <a href="server-dependencies.topic#using-version-catalog">
            Ktor 版本目录</a> 来指定 Ktor 依赖项。
        </note>
    </TabItem>
    <TabItem title="Maven" group-key="maven">
        <code-block lang="XML" code="            &lt;dependency&gt;&#10;                &lt;groupId&gt;io.ktor&lt;/groupId&gt;&#10;                &lt;artifactId&gt;%artifact_name%-jvm&lt;/artifactId&gt;&#10;                &lt;version&gt;${ktor_version}&lt;/version&gt;&#10;            &lt;/dependency&gt;"/>
    </TabItem>
</Tabs>

## 安装 Sessions 插件 {id="install-the-sessions-plugin"}

为了避免客户端每次尝试访问受保护资源时都要请求授权，你可以在授权成功后将访问令牌存储在会话中。
然后，你可以在受保护路由的处理程序内从当前会话中检索访问令牌，并使用它来请求资源。

```kotlin
import io.ktor.server.sessions.*

fun Application.main(
    httpClient: HttpClient = applicationHttpClient
) {
    install(Sessions) {
        cookie<UserSession>("user_session")
    }
}

@Serializable
data class UserSession(val state: String, val token: String)
```

## OAuth 授权流程 {id="flow"}

Ktor 应用程序中的 OAuth 授权流程如下所示：

1. 用户打开 Ktor 应用程序中的登录页面。
2. Ktor 自动重定向到特定提供商的授权页面，并传递必要的[形参](#configure-oauth-provider)：
    * 用于访问所选提供商 API 的客户端 ID。
    * 回调或重定向 URL，用于指定在授权完成后打开的 Ktor 应用程序页面。
    * Ktor 应用程序所需的第三方资源作用域。
    * 用于获取访问令牌的授权类型（授权码）。
    * 用于防御 CSRF 攻击并重定向用户的 `state` 形参。
    * 特定提供商专用的可选形参。
3. 授权页面显示一个许可协议屏幕，展示 Ktor 应用程序所需的权限级别。这些权限取决于[步骤 2：配置 OAuth 提供程序](#configure-oauth-provider)中配置的指定作用域。
4. 如果用户批准了请求的权限，授权服务器将重定向回指定的重定向 URL，并发送授权码。
5. Ktor 向指定的访问令牌 URL 再次发起自动请求，其中包含以下形参：
    * 授权码。
    * 客户端 ID 和客户端密钥。

   授权服务器通过返回访问令牌进行响应。
6. 然后，客户端可以使用此令牌向所选提供商的对应服务发起请求。在大多数情况下，令牌将通过 `Authorization` 标头使用 `Bearer` 模式发送。
7. 服务验证令牌，使用其作用域进行授权，并返回请求的数据。

## 安装 OAuth {id="install"}

要安装 `oauth` 身份验证提供程序，请在 `install` 块内调用 [oauth](https://api.ktor.io/ktor-server-auth/io.ktor.server.auth/oauth.html) 函数。你也可以选择[指定提供程序名称](server-auth.md#provider-name)。
例如，安装名为“auth-oauth-google”的 `oauth` 提供程序，代码如下所示：

```kotlin
import io.ktor.server.application.*
import io.ktor.server.auth.*

fun Application.main(
    httpClient: HttpClient = applicationHttpClient
) {
    install(Authentication) {
        oauth("auth-oauth-google") {
            // 配置 oauth 身份验证
            urlProvider = { "http://localhost:8080/callback" }
            client = httpClient
        }
    }
}
```

## 配置 OAuth {id="configure-oauth"}

本节演示如何配置 `oauth` 提供程序，以便使用 Google 对应用程序的用户进行授权。
如需查看完整的可运行示例，请参阅 [auth-oauth-google](https://github.com/ktorio/ktor-documentation/tree/main/codeSnippets/snippets/auth-oauth-google)。

### 先决条件：创建授权凭据 {id="authorization-credentials"}

要访问 Google API，你需要在 Google Cloud Console 中创建授权凭据。

1. 打开 Google Cloud Console 中的 [Credentials](https://console.cloud.google.com/apis/credentials)（凭据）页面。
2. 点击 **CREATE CREDENTIALS**（创建凭据）并选择 `OAuth client ID`。
3. 从下拉菜单中选择 `Web application`。
4. 指定以下设置：
    * **已获授权的 JavaScript 来源**：`http://localhost:8080`。
    * **已获授权的重定向 URI**：`http://localhost:8080/callback`。
      在 Ktor 中，[urlProvider](#configure-oauth-provider) 属性用于指定授权完成后打开的重定向路由。

5. 点击 **CREATE**（创建）。
6. 在调出的对话框中，复制生成的客户端 ID 和客户端密钥，它们将用于配置 `oauth` 提供程序。

### 步骤 1：创建 HTTP 客户端 {id="create-http-client"}

在配置 `oauth` 提供程序之前，你需要创建 [HttpClient](client-create-and-configure.md)，服务器将使用它来向 OAuth 服务器发起请求。[在向 API 发起请求后](#request-api)，需要带有 JSON 序列化器的 [ContentNegotiation](client-serialization.md) 客户端插件来反序列化接收到的 JSON 数据。

```kotlin
val applicationHttpClient = HttpClient(CIO) {
    install(ContentNegotiation) {
        json(Json {
            ignoreUnknownKeys = true
        })
    }
}
```

客户端实例被传递给 `main` [模块函数](server-modules.md)，以便在服务器[测试](server-testing.md)中创建单独的客户端实例。

```kotlin
fun Application.main(
    httpClient: HttpClient = applicationHttpClient
) {
}
```

### 步骤 2：配置 OAuth 提供程序 {id="configure-oauth-provider"}

下面的代码片段展示了如何创建并配置名为 `auth-oauth-google` 的 `oauth` 提供程序。
对于具有固定 OAuth 设置的提供程序，请使用 `settings` 属性。

```kotlin
val googleAuthorizeUrl =
    "https://accounts.google.com/o/oauth2/auth"
val googleTokenUrl =
    "https://accounts.google.com/o/oauth2/token"
val profileScope =
    "https://www.googleapis.com/auth/userinfo.profile"
val googleClientId =
    System.getenv("GOOGLE_CLIENT_ID").orEmpty()
val googleClientSecret =
    System.getenv("GOOGLE_CLIENT_SECRET").orEmpty()
val redirects = ConcurrentMap<String, String>()
install(Authentication) {
    oauth("auth-oauth-google") {
        // 配置 oauth 身份验证
        urlProvider = { "http://localhost:8080/callback" }
        settings = OAuthServerSettings.OAuth2ServerSettings(
                name = "google",
                authorizeUrl = googleAuthorizeUrl,
                accessTokenUrl = googleTokenUrl,
                requestMethod = HttpMethod.Post,
                clientId = googleClientId,
                clientSecret = googleClientSecret,
                defaultScopes = listOf(profileScope),
                extraAuthParameters =
                    listOf("access_type" to "offline"),
                onStateCreated = { call, state ->
                    // 保存带有重定向 url 的新 state
                    val query = call.request.queryParameters
                    query["redirectUrl"]?.let {
                        redirects[state] = it
                    }
                }
            )
        fallback = { cause ->
            if (cause is OAuth2RedirectError) {
                respondRedirect("/login-after-fallback")
            } else {
                respond(
                    HttpStatusCode.Forbidden,
                    cause.message
                )
            }
        }
        client = httpClient
    }
}
```

* `urlProvider` 指定在授权完成后调用的[重定向路由](#redirect-route)。
  > 确保此路由已添加到[**已获授权的重定向 URI**](#authorization-credentials)列表中。
* `settings` 属性为提供程序指定静态 OAuth 设置。这些设置由 [OAuthServerSettings](https://api.ktor.io/ktor-server-auth/io.ktor.server.auth/-o-auth-server-settings/index.html) 类表示，并允许 Ktor 向 OAuth 服务器发起自动请求。对于静态提供程序配置，推荐优先使用 `settings` 而不是 `providerLookup`，因为这还允许 Ktor 为生成的 [OpenAPI 规范](openapi-spec-generation.md)推断元数据。
* `fallback` 属性通过重定向或自定义响应来处理 OAuth 流程错误。
* `client` 属性指定 Ktor 用于向 OAuth 服务器发起请求的 [HttpClient](#create-http-client)。

> 仍支持使用 `providerLookup` 属性为特定调用动态解析 OAuth 设置。当提供程序配置依赖于请求数据时（例如租户专用的凭据或端点），请使用该属性。

### 步骤 3：添加登录路由 {id="login-route"}

配置好 `oauth` 提供程序后，你需要在接受 `oauth` 提供程序名称的 `authenticate` 函数内[创建受保护的登录路由](server-auth.md#authenticate-route)。当 Ktor 接收到针对该路由的请求时，它将自动重定向到[设置](#configure-oauth-provider)中定义的 `authorizeUrl`。

```kotlin
routing {
    authenticate("auth-oauth-google") {
        get("/login") {
            // 自动重定向到 'authorizeUrl'
        }
    }
}
```

用户将看到带有 Ktor 应用程序所需权限级别的授权页面。这些权限取决于[设置](#configure-oauth-provider)中指定的 `defaultScopes`。

### 步骤 4：添加重定向路由 {id="redirect-route"}

除了登录路由之外，你还需要为 `urlProvider` 创建重定向路由，如[步骤 2：配置 OAuth 提供程序](#configure-oauth-provider)中所指定。

在该路由内，你可以使用 `call.principal` 函数检索 [OAuthAccessTokenResponse](https://api.ktor.io/ktor-server-auth/io.ktor.server.auth/-o-auth-access-token-response/index.html) 对象。通过 `OAuthAccessTokenResponse`，你可以访问令牌以及 OAuth 服务器返回的其他形参。

```kotlin
    routing {
        authenticate("auth-oauth-google") {
            get("/login") {
                // 自动重定向到 'authorizeUrl'
            }

            get("/callback") {
                val currentPrincipal:
                    OAuthAccessTokenResponse.OAuth2? =
                        call.principal()
                // 如果在授权之前未找到 url，则重定向到主页
                currentPrincipal?.let { principal ->
                    principal.state?.let { state ->
                        val session = UserSession(
                            state,
                            principal.accessToken
                        )
                        call.sessions.set(session)
                        redirects.remove(state)?.let { url ->
                            call.respondRedirect(url)
                            return@get
                        }
                    }
                }
                call.respondRedirect("/home")
            }
        }
    }
```

在此示例中，接收到令牌后会执行以下操作：

* 将令牌保存在[会话](server-sessions.md)中，其内容可以在其他路由内访问。
* 用户被重定向到下一个路由，并在该路由中向 Google API 发起请求。
* 如果未找到请求的路由，用户将被重定向到 `/home` 路由。

### 步骤 5：向 API 发起请求 {id="request-api"}

在[重定向路由](#redirect-route)中获取令牌并将其保存到会话后，你便可以使用该令牌向外部 API 发起请求。下面的代码片段演示了如何使用 [HttpClient](#create-http-client) 发起此类请求，并通过在 `Authorization` 标头中发送此令牌来获取用户信息。

创建一个名为 `getPersonalGreeting` 的新函数，用于发起请求并返回响应体：

```kotlin
private suspend fun getPersonalGreeting(
    httpClient: HttpClient,
    userSession: UserSession
): UserInfo = httpClient.get(
    "https://www.googleapis.com/oauth2/v2/userinfo"
) {
    headers {
        val bearer = "Bearer ${userSession.token}"
        append(HttpHeaders.Authorization, bearer)
    }
}.body()
```

然后，你可以在 `get` 路由中调用该函数来检索用户信息：

```kotlin
get("/{path}") {
    val userSession: UserSession? = getSession(call)
    if (userSession != null) {
        val userInfo: UserInfo =
            getPersonalGreeting(httpClient, userSession)
        call.respondText("Hello, ${userInfo.name}!")
    }
}
```

如需查看完整的可运行示例，请参阅 [auth-oauth-google](https://github.com/ktorio/ktor-documentation/tree/main/codeSnippets/snippets/auth-oauth-google)。