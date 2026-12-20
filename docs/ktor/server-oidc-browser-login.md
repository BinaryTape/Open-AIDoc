[//]: # (title: OpenID Connect 浏览器登录)

<show-structure for="chapter" depth="2"/>
<primary-label ref="experimental"/>

<var name="artifact_name" value="ktor-server-auth-oidc"/>

<tldr>
<p>
<b>所需依赖项</b>：<code>io.ktor:%artifact_name%</code>
</p>

<p>
    <b><Links href="server-native.md" summary="Ktor 支持 Kotlin/Native，允许您在没有额外运行时或虚拟机的情况下运行服务器。">原生服务器</Links>支持</b>：✖️
</p>

</tldr>

<link-summary>
通过 OpenID Connect 提供商让用户登录。该插件会创建登录和回调路由，并通过会话保持用户的登录状态。
</link-summary>

本主题介绍如何使用 OpenID Connect 通过浏览器让用户登录、管理其会话，以及处理注销和令牌刷新。

> 要验证 OpenID Connect 提供商签发的令牌，请参阅[OpenID Connect 资源服务器](server-oidc-resource-server.md)。
> 
> 有关发现机制和插件设置，请参阅 [OpenID Connect](server-oidc.md)。
> 
{style="tip"}

<note>
    <p>
        OpenID Connect 插件属于实验性功能，仅在 JVM 上可用，且需要
        <code>@OptIn(ExperimentalKtorApi::class)</code>。它使用了
        <Links href="server-typed-auth.md" summary="类型安全身份验证方案 API 将主体类型绑定到路由，因此无需类型转换或 null 检查即可读取非 null 主体。">类型安全身份验证 API</Links>，该 API 需要 Kotlin 上下文形参。
    </p>
</note>

## 流程如何工作 {id="flow"}

1. 用户打开 `/oidc/{name}/login`。
2. Ktor 将用户重定向到提供商，附带 `state`、`nonce` 和 PKCE 质询。
3. 用户在提供商处登录并批准请求的 scope。
4. 提供商携带授权码将用户带回 `/oidc/{name}/callback`。
5. Ktor 使用授权码换取令牌，验证 ID 令牌，并存储会话。
6. `onAuthenticated` 处理程序运行。

该插件会创建以下路由：

| 路由                    | 方法   | 创建时机                  |
|-------------------------|--------|---------------------------|
| `/oidc/{name}/login`    | `GET`  | 始终                      |
| `/oidc/{name}/callback` | `GET`  | 始终                      |
| `/oidc/{name}/logout`   | `POST` | 当您调用 `logout()` 时    |
| `/oidc/{name}/refresh`  | `POST` | 当您调用 `refresh()` 时   |

在您的提供商中将该回调路由注册为允许的重定向 URI。

## 登录用户 {id="oauth"}

要处理成功的登录，请配置 OAuth 凭据并使用 `onAuthenticated` 处理程序：

```kotlin
suspend fun Application.module() {
    val oidc = install(Oidc)

    val google = oidc.identityProvider("google") {
        issuer = "https://accounts.google.com"
        oauth {
            clientId = System.getenv("GOOGLE_CLIENT_ID")
            clientSecret = System.getenv("GOOGLE_CLIENT_SECRET")
            onAuthenticated { idToken ->
                val subject = idToken.userInfo.subject
                userService.recordLogin(subject)
                call.respondRedirect("/dashboard")
            }
        }
    }
}
```

`onAuthenticated` 处理程序在成功回调的末尾运行一次，此时会话已经存储。如果没有此处理程序，成功的登录将响应 `200 OK` 且响应体为空。

`scopes` 属性默认为 `listOf("openid", "profile", "email")`。为其赋值会替换默认列表而不是追加，并且生成的列表必须仍然包含 `openid`：

```kotlin
oauth {
    clientId = System.getenv("GOOGLE_CLIENT_ID")
    clientSecret = System.getenv("GOOGLE_CLIENT_SECRET")
    scopes = listOf("openid", "email", "calendar.read")
}
```

将 `fetchUserInfo = true` 设置为可检索提供商未包含在 ID 令牌中的声明（claims）。这会在每次登录时向 UserInfo 端点发送一个请求。

> 请将客户端密钥存储在源代码之外的配置文件中。有关详细信息，请参阅[通过配置文件进行配置](server-oidc.md#config-file)。
>
{style="tip"}

## 自定义路由 {id="paths"}

您可以自定义所有生成的路径。`loginUri` 和 `redirectUri` 属性接受一个 `URLBuilder` 代码块，而 `logout()` 和 `refresh()` 则接受一个 `path`：

```kotlin
oauth {
    clientId = System.getenv("GOOGLE_CLIENT_ID")
    clientSecret = System.getenv("GOOGLE_CLIENT_SECRET")
    loginUri = { path("auth", "google", "signin") }
    redirectUri = { path("auth", "google", "callback") }
    logout(path = "/auth/google/signout")
    refresh(path = "/auth/google/renew")
}
```

`redirectUri` 属性必须与在提供商处注册的重定向 URI 匹配。更改此值时，请更新注册的重定向 URI。

这些构建器均不支持查询参数。插件会拒绝包含查询参数的路径。

## 使用会话保护路由 {id="session"}

`provider.session` 方案使用现有会话对用户进行身份验证。在代码块内，`call.principal` 为 `OidcToken.Id`：

```kotlin
routing {
    authenticateWith(google.session) {
        get("/dashboard") {
            val user = call.principal.userInfo
            call.respondText("Hello ${user.name}")
        }
    }
}
```

若要使用应用程序特定的主体代替 OIDC 令牌，请使用 `mapPrincipal()` 映射该方案：

```kotlin
data class AppUser(val id: String, val email: String?)

val sessionAuth = google.session.mapPrincipal { token ->
    val info = token.userInfo
    userService.find(info.subject) ?: AppUser(
        id = info.subject,
        email = info.email
    )
}
```

> 要了解更多信息，请参阅[将令牌映射到应用程序主体](server-oidc.md#map-principal)。
> 
{style="tip"}

## 配置会话 {id="sessions"}

会话默认启用。使用 `sessions { }` 代码块配置 Cookie 名称或会话存储：

```kotlin
oauth {
    clientId = System.getenv("GOOGLE_CLIENT_ID")
    clientSecret = System.getenv("GOOGLE_CLIENT_SECRET")
    sessions {
        name = "GOOGLE_SESSION"
        storage = directorySessionStorage(
            File("build/.sessions")
        )
        cookie {
            cookie.path = "/"
            cookie.maxAgeInSeconds = 3600
        }
    }
}
```

Cookie 名称默认为 `{PROVIDER_NAME}_SESSION`。在非开发模式下，插件会设置 `HttpOnly`、`SameSite=Lax` 和 `Secure`。仅在必要时重写这些设置。

传输类型始终为 `SessionTransportType.CookieId` 且无法更改。仅将会话 ID 发送到浏览器。ID 令牌、访问令牌和刷新令牌保留在服务端的 `storage` 中。

会话存储默认为 `SessionStorageMemory()`，当应用程序重启时它会丢失所有会话，且不会在实例之间共享会话。在部署到生产环境之前，请配置持久化存储或共享存储。

> 有关使用会话的详细信息，请参阅[会话](server-sessions.md)。
> 
{style="tip"}

## 防范 CSRF {id="csrf"}

插件生成的路由受到来源检查（origin checks）的保护：

```kotlin
sessions {
    csrfProtection {
        originMatchesHost()
    }
}
```

此保护默认启用，因此仅在需要修改时才配置此代码块。

您可以使用 `disableCsrfProtection()` 函数禁用 CSRF 防护。但是，注销和刷新路由接受来自包含会话 Cookie 的浏览器的 `POST` 请求，因此这些路由应保持 CSRF 防护。

## 登出用户 {id="logout"}

要让用户登出，请使用 `logout()` 函数：

```kotlin
oauth {
    clientId = System.getenv("GOOGLE_CLIENT_ID")
    clientSecret = System.getenv("GOOGLE_CLIENT_SECRET")
    logout(
        postLogoutRedirectUri = { path("signed-out") }
    )
}
```

向 `/oidc/google/logout` 发送 `POST` 请求会清除会话并返回 `303 See Other` 响应，将用户重定向到提供商的 `end_session_endpoint`。

提供商必须在其发现文档中公布 `end_session_endpoint`。Ktor 会在注册路由时对此进行检查，因此如果提供商没有该端点，您的应用程序将启动失败，而不是在登出时失败。如果您的提供商不支持此端点，请直接清除会话，而不是调用 `logout()`。

传递一个处理程序以运行额外逻辑或提供自定义响应，而不是直接重定向：

```kotlin
logout {
    call.respondRedirect("/goodbye")
}
```

登出操作不会吊销提供商处的刷新令牌。

## 保持会话最新 {id="refresh"}

ID 令牌会过期。默认情况下，插件不会自动刷新它们。一旦令牌超过其 `exp` 值，会话将被清除，用户必须重新登录。

要自动刷新令牌，请配置刷新策略：

```kotlin
sessions {
    tokenRefreshStrategy = OidcTokenRefreshStrategy.Auto(
        beforeExpiry = 30.seconds
    )
}
```

刷新后的令牌必须具有与现有令牌相同的 `sub` 值。否则，刷新后的令牌将被丢弃。

对于自动刷新，请使用 `OidcTokenRefreshStrategy.Auto`。对于自定义刷新行为，请使用 `OidcTokenRefreshStrategy.Custom`：

```kotlin
sessions {
    val custom = OidcTokenRefreshStrategy.Custom { provider, token, now ->
        val expiresAt = token.claims.expiresAt
        val stale = expiresAt != null && expiresAt <= now + 5.minutes
        val refreshToken = token.refreshToken
        if (stale && refreshToken != null) {
            provider.refreshToken(refreshToken).idToken
        } else {
            token
        }
    }
    tokenRefreshStrategy = custom
}
```

返回 `token` 可保留现有会话，返回新的 `OidcToken.Id` 可替换存储的会话，当没有可用的刷新令牌时返回 `null`。如果回调返回 `null` 或抛出异常，只要当前令牌有效，会话就保持可用，并在过期后被清除。若要立即结束会话，请使用 [Sessions](server-sessions.md) 插件清除它。

该回调会在通过会话方案进行身份验证的每个请求中运行，因此请保持其逻辑轻量。使用 `now` 形参而不是直接读取时钟，以便请求内的所有时间比较都使用相同的值。

`now` 形参和 `claims.expiresAt` 为 `kotlin.time.Instant` 类型，属于实验性功能。除了插件所需的选择加入（opt-in）之外，比较它们的策略还需要 `@OptIn(ExperimentalTime::class)`。

您还可以添加一个用于按需刷新的路由：

```kotlin
oauth {
    clientId = System.getenv("GOOGLE_CLIENT_ID")
    clientSecret = System.getenv("GOOGLE_CLIENT_SECRET")
    refresh()
}
```

向 `/oidc/google/refresh` 发送 `POST` 请求在成功时响应 `200 OK`，在会话无法刷新时响应 `401 Unauthorized`。在收到 `401` 响应时，现有会话将保持不变，直到其令牌过期。

### 手动刷新令牌 {id="manual-refresh"}

对于不使用生成的刷新路由的情况（例如计划作业，或在调用下游 API 之前进行刷新），请在提供商上调用 `refreshToken()` 函数：

```kotlin
val refreshToken = call.principal.refreshToken
if (refreshToken != null) {
    val result = google.refreshToken(refreshToken)
    val newIdToken = result.idToken
    if (newIdToken != null) {
        call.session = newIdToken
    }
}
```

`OidcTokenRefreshResult` 携带原始令牌响应：`accessToken`、`refreshToken`、`expiresIn`、`tokenType` 和 `scope`。当提供商未返回 ID 令牌时，`idToken` 属性为 null，因此在存储会话前请先进行检查。

提供商在刷新期间可能会抛出以下异常：
* 当提供商拒绝请求时抛出 `ResponseException`。
* 当返回的令牌未通过验证时抛出 `OidcTokenRejectedException`。
* 当无法验证 ID 令牌时抛出 `OidcSigningKeyUnavailableException`。有关详细信息，请参阅[处理服务端验证失败](server-oidc-resource-server.md#errors-500)。

使用相同刷新令牌的并发调用将共享向提供商发起的单一请求。其结果会在 `tokenRefreshCacheTtl` 期间复用，因此不需要额外的同步。

> 不包含 `exp` 声明的 ID 令牌永远不会被视为已过期或被刷新。只要 Cookie 有效，会话就会一直有效。
>
{style="note"}

## 不使用会话进行登录 {id="no-session"}

如果您自行管理会话或签发自己的令牌，可以禁用插件的会话支持：

```kotlin
oauth {
    clientId = System.getenv("GOOGLE_CLIENT_ID")
    clientSecret = System.getenv("GOOGLE_CLIENT_SECRET")
    disableSessions()
    onAuthenticated { idToken ->
        val token = myTokenService.issue(idToken.userInfo)
        call.respondText(token)
    }
}
```

当禁用会话时，`onAuthenticated` 是必需的。在此模式下，`provider.session`、`logout()` 和 `refresh()` 函数均不可用。

## 使用多个提供商 {id="multiple"}

为每个签发者注册一个身份提供商。每个提供商都有自己的路由、Cookie 和身份验证方案：

```kotlin
val google = oidc.identityProvider("google") {
    issuer = "https://accounts.google.com"
    oauth {
        clientId = System.getenv("GOOGLE_CLIENT_ID")
        clientSecret = System.getenv("GOOGLE_CLIENT_SECRET")
    }
}

val github = oidc.identityProvider("github-idp") {
    issuer = "https://idp.example.com"
    oauth {
        clientId = System.getenv("IDP_CLIENT_ID")
        clientSecret = System.getenv("IDP_CLIENT_SECRET")
    }
}
```

在上述示例中，登录页面分别链接到 `/oidc/google/login` 和 `/oidc/github-idp/login`。要允许任意一个提供商对同一路由进行身份验证，请将两者都映射到共享的主体类型，并使用 `authenticateWithAnyOf()` 函数。

## 请求限定作用域的令牌 {id="resource-indicators"}

使用 `resourceIndicators` 属性（[RFC 8707](https://www.rfc-editor.org/rfc/rfc8707)）为特定 API 请求访问令牌：

```kotlin
oauth {
    clientId = System.getenv("GOOGLE_CLIENT_ID")
    clientSecret = System.getenv("GOOGLE_CLIENT_SECRET")
    resourceIndicators = listOf("https://api.example.com")
}
```

该值应与 API 在其[受保护资源元数据](server-oidc-resource-server.md#protected-resource)中发布的标识符相匹配。

## 理解 PKCE {id="pkce"}

授权码通过用户的浏览器返回，并经过不受您控制的软件。其他应用程序（例如为相同 URL 方案注册的恶意应用或日志代理）可能会获取该授权码并尝试将其兑换为令牌。

PKCE（[RFC 7636](https://www.rfc-editor.org/rfc/rfc7636)）可以防止授权码在没有额外密钥的情况下被使用。在重定向用户之前，Ktor 会生成一个名为 *verifier* 的随机密钥，并且仅将其 SHA-256 哈希值（即 *challenge*）发送给提供商。当 Ktor 稍后换取令牌时，它会提供该 verifier，提供商则会验证其哈希值是否与所存储的 challenge 相匹配。

在授权请求期间，verifier 不会发送给提供商，并且无法被浏览器脚本读取。Ktor 将其与 `state` 和 `nonce` 值一起存储在插件设置的 AES-256-GCM 加密 Cookie 中，因此浏览器仅持有它没有密钥的密文。解密该 Cookie 需要您的 `stateEncryptionKey`。

Ktor 在每次登录中都会使用 PKCE。`codeChallengeMethod` 默认为 `CodeChallengeMethod.S256`，且仅支持 `S256`。自定义的质询方法会被拒绝。由于 verifier 存储在该 Cookie 中，因此登录有[时间限制](#errors-state)。

## 处理登录错误 {id="errors"}

### 响应失败的登录 {id="errors-handler"}

当回调无法完成时，`onAuthenticationFailed` 处理程序会运行：

```kotlin
oauth {
    clientId = System.getenv("GOOGLE_CLIENT_ID")
    clientSecret = System.getenv("GOOGLE_CLIENT_SECRET")
    onAuthenticationFailed { cause ->
        val reason = (cause as? AuthenticationFailedCause.Error)
            ?.message
        call.application.log.info("Login failed: $reason")
        call.respondRedirect("/oidc/google/login")
    }
}
```

该处理程序接收的是 `AuthenticationFailedCause`，而不是异常。`AuthenticationFailedCause.Error` 提供了包含失败详细信息的 `message`。

如果没有处理程序，失败的登录将响应 `401 Unauthorized` 且响应体为空。对于浏览器应用程序，您可以将用户重定向到登录路由以启动新的身份验证流程。

该处理程序应该生成一个响应。如果不生成响应，Ktor 将回退到失败所注册的质询，或者在没有质询可用时响应 `401 Unauthorized`。

当令牌端点将授权码作为 `invalid_grant` 拒绝时（这发生在授权码已过期或已被使用时），重定向回提供商将被注册为后备方案。如果处理程序没有响应，登录流程将重新开始。

重新启动流程在某些情况下很有用，例如当用户重新加载回调页面并尝试重用相同的授权码时。但其风险在于可能会循环重试。重复的 invalid_grant 响应可能会造成重定向死循环。当每个授权码都失败时，就可能发生这种情况，例如因为客户端密钥不正确，或者系统时钟导致授权码看似已过期。

为防止后备重定向，请在处理程序内部生成响应。若要仅允许一次重试，请跟踪是否已经发生过重试：

```kotlin
onAuthenticationFailed { cause ->
    val retried =
        call.request.cookies["oidc_retry"] != null
    if (cause is OAuth2InvalidGrantError && !retried) {
        call.response.cookies.append(
            name = "oidc_retry",
            value = "1",
            maxAge = 120,
            path = "/",
            httpOnly = true
        )
        call.respondRedirect("/oidc/google/login")
    } else {
        call.response.cookies.append(
            name = "oidc_retry",
            value = "",
            maxAge = 0,
            path = "/"
        )
        call.application.log.warn("Login failed: $cause")
        call.respond(HttpStatusCode.Unauthorized)
    }
}
```

一个短期 Cookie 会记录是否已经发生过重试。第二次失败将返回错误而不是再次重定向。发生该错误时会清除此 Cookie，并在两分钟后自动过期，从而不会影响下一次登录。

### 登录时间窗口为 10 分钟 {id="errors-state"}

`state`、`nonce` 和 PKCE verifier 保存在一个加密 Cookie 中，该 Cookie 将在 10 分钟后过期。此设置不可配置。

如果用户打开登录页面，走开后一小时再回来，则回调会失败。如果用户登录正在进行时应用程序发生重启，同样也会失败，除非您配置了 `stateEncryptionKey`：

```kotlin
oauth {
    clientId = System.getenv("GOOGLE_CLIENT_ID")
    clientSecret = System.getenv("GOOGLE_CLIENT_SECRET")
    stateEncryptionKey = OidcStateEncryptionKey.of(stateKey)
}
```

密钥长度必须正好是 32 字节。如果没有显式密钥，插件会为每个进程生成一个新密钥。因此，在应用程序重启后，正在进行的登录将会失败，并且无法跨负载均衡器后面的多个实例继续进行。您可以使用 `OidcStateEncryptionKey.rotating(current, previous)` 来轮换密钥，而不会使已经在进行中的登录流程失效。

过期的登录和伪造的回调会产生相同的失败，因此处理程序无法区分它们。这就是为什么默认重定向回登录路由的原因。

### 身份验证失败原因 {id="errors-causes"}

| 原因                                   | 典型原因                                                                        |
|----------------------------------------|---------------------------------------------------------------------------------|
| 提供商返回了 `error=`                  | 用户拒绝授权                                                                    |
| state Cookie 缺失或已过期              | 超过了 10 分钟的时间窗口，或者在没有 `stateEncryptionKey` 的情况下发生了重启    |
| state Cookie 无法解密                  | 伪造的回调，或者轮换了密钥                                                      |
| `iss` 不匹配或缺失                     | 提供商之间的混淆（[RFC 9207](https://www.rfc-editor.org/rfc/rfc9207)）          |
| `nonce` 不匹配                         | 重放的 ID 令牌                                                                  |
| `at_hash` 不匹配                       | ID 令牌与访问令牌不匹配                                                          |
| 响应中不包含 `id_token`                | 提供商运行的不是 OIDC 流程                                                      |
| ID 令牌验证失败                        | 签名、签发者、受众、`exp`、`iat`、`azp` 或 `sub`                                |
| 令牌端点返回错误                       | 授权码已过期或已被重复使用                                                      |

### 处理提供商可用性错误 {id="errors-500"}

某些失败永远不会到达 `onAuthenticationFailed`，而是表现为 `500 Internal Server Error`。有关详细信息，请参阅[处理服务端验证失败](server-oidc-resource-server.md#errors-500)。

这可能会在自动令牌刷新期间发生。使用 `OidcTokenRefreshStrategy.Auto` 时，刷新会在处理常规请求期间运行。因此，如果提供商不可用，请求可能会失败并返回 `500` 响应。

会话的处理方式取决于刷新失败的原因：

| 失败情况                                        | 会话                                         | 结果                                                              |
|-------------------------------------------------|----------------------------------------------|-------------------------------------------------------------------|
| 刷新后的令牌无效                                | 已清除                                       | `401`，且 Cookie 被移除。该会话永远无法恢复                       |
| 提供商无法连接或返回错误                        | 保留，除非已过期                             | 异常向上抛出，因此返回 `500`                                      |
| 响应中没有 ID 令牌，或 `sub` 发生更改           | 在仍然有效时保留，一旦过期则清除             | 在旧令牌过期前正常工作                                            |

清除会话后，下一个受保护的请求将未经身份验证，用户必须重新登录。

> 要了解有关发现机制、会话安全默认设置和测试的更多信息，请参阅 [OpenID Connect](server-oidc.md)。
> 
> 要了解如何在 API 中验证令牌，请参阅[OpenID Connect 资源服务器](server-oidc-resource-server.md)。
> 
> 有关会话存储和 Cookie 配置，请参阅[会话](server-sessions.md)。
> 
{style="tip"}