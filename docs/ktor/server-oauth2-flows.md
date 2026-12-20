[//]: # (title: OAuth 2.0 流程)

<show-structure for="chapter" depth="2"/>
<primary-label ref="experimental"/>

<var name="artifact_name" value="ktor-server-auth"/>

<tldr>
<p>
<b>所需依赖项</b>：<code>io.ktor:%artifact_name%</code>, <code>io.ktor:ktor-server-sessions</code>
</p>
</tldr>

<link-summary>
类型化的 OAuth 2.0 流程会安装自己的登录与回调路由，并可以通过类型化 session 保持用户的登录状态。
</link-summary>

Ktor 在[类型安全的身份验证方案 API](server-typed-auth.md) 中提供了两种类型化 OAuth 2.0 流程：

* `oauth2Session` 会将用户登录，存储 session，并为您提供用于保护应用程序路由的方案。除非有特殊原因，否则建议使用此流程。
* `oauth2` 会将用户登录并在回调中将令牌传递给您。它不会保护后续路由。

流程并不是传递给 `authenticateWith()` 的方案。它是您 `install()` 到路由中的值，并且它会为您创建登录和回调路由。

<note>
    <p>
        类型安全的身份验证方案 API 处于实验阶段。它可能随时被放弃或更改。需要显式选用（Opt-in）。欲了解更多详情，请参阅
        <a href="server-typed-auth.md#prerequisites">类型安全身份验证文档</a>。
    </p>
</note>

> 本主题介绍类型化 API。关于传统的 `oauth` 提供程序，请参阅 [OAuth](server-oauth.md)。
>
{style="note"}

## 流程的工作原理 {id="flow"}

1. 用户访问登录路径。Ktor 将其重定向到 OAuth 提供程序。
2. 用户在提供程序处批准所请求的权限。
3. 提供程序携带授权码重定向回您的回调路径。
4. Ktor 用该授权码换取访问令牌。
5. 对于 `oauth2Session`，Ktor 会存储 session 并解析 principal，然后运行您的回调处理程序。

## 使用 oauth2Session 登录用户 {id="oauth2-session"}

流程需要一个 [HttpClient](client-create-and-configure.md) 来调用提供程序的令牌端点，因此还需要添加一个客户端引擎依赖项，例如 `io.ktor:ktor-client-cio`。

声明两种类型：您的路由所处理的 principal，以及 Ktor 为调用方存储的 session。

```kotlin
data class User(val id: String, val email: String)
data class UserSession(val accessToken: String)
```

然后创建该流程。请注意类型实参的顺序：principal 在前，session 在后。

```kotlin
val googleAuthorizeUrl =
    "https://accounts.google.com/o/oauth2/auth"
val googleTokenUrl = "https://oauth2.googleapis.com/token"
val profileScope =
    "https://www.googleapis.com/auth/userinfo.profile"

val googleAuth = oauth2Session<User, UserSession>("google") {
    client = HttpClient(CIO)
    settings = OAuthServerSettings.OAuth2ServerSettings(
        name = "google",
        authorizeUrl = googleAuthorizeUrl,
        accessTokenUrl = googleTokenUrl,
        requestMethod = HttpMethod.Post,
        clientId = System.getenv("GOOGLE_CLIENT_ID"),
        clientSecret = System.getenv("GOOGLE_CLIENT_SECRET"),
        defaultScopes = listOf(profileScope)
    )
    loginPath = "/login"
    callback("/callback") {
        call.respondRedirect("/profile")
    }
    sessions {
        sessionCreator = { token ->
            UserSession(token.accessToken)
        }
        validate { session ->
            userService.loadUser(session.accessToken)
        }
    }
}
```

`sessions` 块负责两项工作：

* `sessionCreator` 将令牌响应转换为您想要存储的 session。它在完成令牌交换后立即运行一次。
* `validate` 将存储的 session 转换为 principal。它在对受保护路由的每次请求中都会运行。

两者皆为必填项。

安装流程并使用 `flow.session` 保护您的路由：

```kotlin
routing {
    install(googleAuth)

    authenticateWith(googleAuth.session) {
        get("/profile") {
            val user = call.principal
            val session = call.session
            val token = session.accessToken
            call.respondText("${user.email} ($token)")
        }
    }
}
```

`install()` 会创建登录路由、创建回调路由，并为 session 方案安装 [Sessions](server-sessions.md) 插件。您无需自行安装 `Sessions`。

在受保护的路由内部，`call.principal` 是您的 `User`，而 `call.session` 是您的 `UserSession`。有关可以对 session 执行的所有操作，请参阅[类型安全的 session 身份验证](server-typed-session-auth.md)。

## 受保护的路由不会重定向 {id="redirects"}

该流程为您创建的路由（登录路径和回调路径）会将未通过身份验证的访客重定向到 OAuth 提供程序。但使用 `authenticateWith(flow.session)` 保护的路由**不会**这样做。没有有效 session 的请求将收到 `401 Unauthorized`。

您有两种方法将用户引导至提供程序：

* 在您的登录页面中链接到 `loginPath`。
* 当缺少 session 时自行重定向到该处：

  ```kotlin
  val googleAuth = oauth2Session<User, UserSession>("google") {
      // ...
      sessions {
          sessionCreator = { token ->
              UserSession(token.accessToken)
          }
          validate { session ->
              userService.loadUser(session.accessToken)
          }
          onUnauthorized = { call.respondRedirect("/login") }
      }
  }
  ```

## 处理登录失败 {id="errors"}

两个处理程序涵盖了登录失败的两种情况。

流程上的 `onUnauthorized` 用于处理 OAuth 错误，例如用户拒绝授权、令牌交换失败、`sessionCreator` 或 `validate` 返回 `null`：

```kotlin
val googleAuth = oauth2Session<User, UserSession>("google") {
    // ...
    onUnauthorized = { cause ->
        call.respondRedirect("/login?error=${cause}")
    }
}
```

## 使用多个提供程序 {id="provider-lookup"}

设置 `providerLookup` 代替 `settings`，以便按请求选择提供程序。该代码块在路由上下文中运行，因此您可以读取路径、查询形参或请求头：

```kotlin
val socialAuth = oauth2Session<User, UserSession>("social") {
    client = HttpClient(CIO)
    providerLookup = {
        when (call.parameters["provider"]) {
            "google" -> googleSettings
            "github" -> githubSettings
            else -> null
        }
    }
    loginPath = "/login/{provider}"
    callback("/callback/{provider}") {
        call.respondRedirect("/profile")
    }
    sessions {
        sessionCreator = { token ->
            UserSession(token.accessToken)
        }
        validate { session ->
            userService.loadUser(session.accessToken)
        }
    }
}
```

设置 `settings` 或 `providerLookup` 两者之一即可，不要同时设置。

## 不使用 session 登录 {id="oauth2"}

当您不需要 Ktor 保护后续路由时（例如，在登录后签发您自己的 JWT），请使用 `oauth2`。回调处理程序将接收令牌响应：

```kotlin
val githubAuthorizeUrl =
    "https://github.com/login/oauth/authorize"
val githubTokenUrl =
    "https://github.com/login/oauth/access_token"

val githubOAuth = oauth2("github") {
    client = HttpClient(CIO)
    settings = OAuthServerSettings.OAuth2ServerSettings(
        name = "github",
        authorizeUrl = githubAuthorizeUrl,
        accessTokenUrl = githubTokenUrl,
        requestMethod = HttpMethod.Post,
        clientId = System.getenv("GITHUB_CLIENT_ID"),
        clientSecret = System.getenv("GITHUB_CLIENT_SECRET")
    )
    loginPath = "/login"
    callback("/callback") { token ->
        val jwt = tokenService.issueToken(token.accessToken)
        call.respondText(jwt)
    }
}

routing {
    install(githubOAuth)
}
```

此处不存在 `flow.session`，因此没有任何内容可以传递给 `authenticateWith()`。请使用其他方案（例如 [`jwt`](server-jwt.md)）保护您的路由。

## 安全说明 {id="security"}

* 请勿将 `clientSecret` 提交到源代码管理中。应从环境变量或您的[配置文件](server-configuration-file.topic)中读取它。
* 回调会在新生成的 session ID 下存储 session，并丢弃随回调请求传入的任何 session ID。这可以防止会话固定（session fixation）攻击。
* 默认的 session 传输方式将 session 数据保留在服务器上，仅向客户端发送 ID。如果切换到按值传输方式，请添加转换器。请参阅[选择传输方式](server-typed-session-auth.md#transport)。

## 后续步骤 {id="next"}

* [类型安全的身份验证](server-typed-auth.md)介绍了角色、可选身份验证以及 API 的其余部分。
* [类型安全的 session 身份验证](server-typed-session-auth.md)介绍了 session、传输方式以及退出登录。
* [OpenID Connect](server-oidc.md) 根据 OpenID Connect 颁发者 URL 为您配置这些流程。