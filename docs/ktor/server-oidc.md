[//]: # (title: OpenID Connect)

<show-structure for="chapter" depth="2"/>
<primary-label ref="experimental"/>

<var name="artifact_name" value="ktor-server-auth-oidc"/>
<var name="ktor_version_catalog_name" value="ktorLibs.server.auth.oidc"/>

<tldr>
<p>
<b>必需的依赖项</b>：<code>io.ktor:%artifact_name%</code>
</p>

<p>
    <b><Links href="server-native.md" summary="Ktor 支持 Kotlin/Native，允许您在没有额外运行时或虚拟机的情况下运行服务器。">原生服务器</Links>支持</b>：✖️
</p>

</tldr>

<link-summary>
OpenID Connect 插件允许您使用提供商的 discovery 文档，通过颁发者 URL 配置令牌验证与浏览器登录。
</link-summary>

[OpenID Connect](https://openid.net/developers/how-connect-works/) (OIDC) 是构建在 OAuth 2.0 之上的身份层。
OAuth 2.0 提供了委托授权的框架，而 OIDC 则通过允许客户端验证最终用户的身份来添加身份验证功能。它在 ID 令牌中提供身份信息。

`Oidc` 插件支持以下典型场景：

* **保护 API。** 在允许访问受保护路由之前，验证由 OpenID Connect 提供商颁发的令牌。有关更多信息，请参阅 [OpenID Connect 资源服务器](server-oidc-resource-server.md)。
* **登录用户。** 将用户重定向到 OpenID Connect 提供商进行身份验证，并处理登录后的回调。有关更多信息，请参阅 [OpenID Connect 浏览器登录](server-oidc-browser-login.md)。

这两种场景均始于提供商的颁发者 URL。插件会读取提供商的 discovery 文档，并解析出端点、签名密钥以及受支持的算法。

<note>
    <p>
        OpenID Connect 插件属于实验性功能，仅在 JVM 上可用，并且需要
        <code>@OptIn(ExperimentalKtorApi::class)</code>。它使用了
        <Links href="server-typed-auth.md" summary="类型安全身份验证方案 API 将主体类型绑定到路由，因此您无需进行类型转换或 null 检查即可读取非 null 主体。">类型安全身份验证 API</Links>，该 API 需要 Kotlin 上下文形参。
    </p>
</note>

## 添加依赖项 {id="add_dependencies"}

要使用 `Oidc` 插件，请将 `%artifact_name%` 工件添加到您的构建脚本中：

<Tabs group="languages">
    <TabItem title="Gradle (Kotlin)" group-key="kotlin">
        <code-block lang="Kotlin" code="            implementation(%ktor_version_catalog_name%)"/>
        <note>
            上述代码片段使用 <a href="server-dependencies.topic#using-version-catalog">
            Ktor 版本目录</a>来指定 Ktor 依赖项。
        </note>
    </TabItem>
    <TabItem title="Gradle (Groovy)" group-key="groovy">
        <code-block lang="Groovy" code="            implementation %ktor_version_catalog_name%"/>
        <note>
            上述代码片段使用 <a href="server-dependencies.topic#using-version-catalog">
            Ktor 版本目录</a>来指定 Ktor 依赖项。
        </note>
    </TabItem>
    <TabItem title="Maven" group-key="maven">
        <code-block lang="XML" code="            &lt;dependency&gt;&#10;                &lt;groupId&gt;io.ktor&lt;/groupId&gt;&#10;                &lt;artifactId&gt;%artifact_name%-jvm&lt;/artifactId&gt;&#10;                &lt;version&gt;${ktor_version}&lt;/version&gt;&#10;            &lt;/dependency&gt;"/>
    </TabItem>
</Tabs>

> 此工件仅适用于 JVM。
> 
{style="note"}

## 注册身份提供商 {id="register"}

安装 `Oidc` 插件并为每个颁发者注册一个身份提供商：

```kotlin
suspend fun Application.module() {
    val oidc = install(Oidc)

    val google = oidc.identityProvider("google") {
        issuer = "https://accounts.google.com"
        bearer {
            audience = setOf("my-api")
        }
    }
}
```

`identityProvider()` 函数在返回之前会检索 discovery 文档，因此必须从挂起函数（例如[挂起应用程序模块](server-modules.md#concurrent-modules)）中调用它。

提供商名称用于生成的路由路径和身份验证方案名称中。它必须包含小写字母、数字以及连字符分隔的分段。例如，`google` 和 `my-idp` 是有效名称，而 `Google` 和 `my_idp` 则不是。

每个提供商名称和颁发者必须唯一。多次注册相同的名称或颁发者会抛出 `IllegalArgumentException`。

`identityProvider()` 函数返回一个 `OidcProvider`，用于保护路由。根据其配置，该提供商最多会公开三个身份验证方案以配合 `authenticateWith()` 使用：

| 配置项 | 方案 | 保护目标 |
|--------------------------------|--------------------------------|---------------------------------------|
| `bearer { }`                   | `provider.jwtBearer`           | 接收 JWT 访问令牌的 API |
| `bearer { introspection { } }` | `provider.introspectionBearer` | 接收不透明访问令牌的 API |
| `oauth { }`                    | `provider.session`             | 浏览器登录背后的路由 |

读取未配置的方案会抛出 `IllegalStateException`。异常消息会指明启用该方案所需的配置块。

> 有关更多详细信息，请参阅 [OpenID Connect 资源服务器](server-oidc-resource-server.md)与 [OpenID Connect 浏览器登录](server-oidc-browser-login.md)。
> 
{style="tip"}

## Discovery 的工作原理 {id="discovery"}

插件会检索 `<issuer>/.well-known/openid-configuration`，然后从中读取提供商端点和签名密钥。您无需手动配置授权端点、令牌端点或 JWKS URL。

discovery 文档中的 `issuer` 值必须与您配置的 `issuer` 完全匹配，包括任何尾随斜杠。此比对是一项安全检查，因此插件不会对任何一方的值进行规范化。

在初始请求之后，插件会按照 `discoveryRefreshInterval` 指定的时间间隔重新读取该文档，默认值为 15 分钟。这使得密钥轮换无需重启即可反映到您的应用程序中：

```kotlin
val oidc = install(Oidc) {
    discoveryRefreshInterval = 15.minutes
    initialDiscoveryAttempts = 3
    initialDiscoveryRetryDelay = 5.seconds
}
```

要禁用定期的 discovery 刷新，请将 `discoveryRefreshInterval` 设置为 `Duration.ZERO`。

## 处理 discovery 失败 {id="discovery-errors"}

Discovery 失败在[应用程序启动期间](#discovery-errors-startup)与[应用程序运行期间](#discovery-errors-runtime)有不同的处理方式。

### 启动时 {id="discovery-errors-startup"}

如果初始 discovery 请求失败，`identityProvider()` 会抛出 `OidcDiscoveryException`。该异常会跳出模块函数，且应用程序不会启动。

默认情况下，插件会进行一次 discovery 尝试。如果您的提供商在启动期间可能暂时不可用，请增加尝试次数：

```kotlin
val oidc = install(Oidc) {
    initialDiscoveryAttempts = 5
    initialDiscoveryRetryDelay = 3.seconds
}
```

重试仅适用于网络和 HTTP 错误。它们不适用于配置错误，例如颁发者不匹配，或 discovery 文档缺少必需的端点。遇到这些错误时会立即失败并抛出 `IllegalArgumentException`。

### 运行时 {id="discovery-errors-runtime"}

如果定期刷新失败，插件将继续使用最近一次检索到的 discovery 文档。它会在 `discoveryRefreshFailureDelay`（默认值为一分钟）后重试，并持续重试直到成功。

默认情况下不会记录刷新失败日志。若要对其进行监控，请订阅 `OidcMetadataRefreshFailed` 事件：

```kotlin
monitor.subscribe(OidcMetadataRefreshFailed) { failure ->
    log.warn(
        "OIDC refresh failed for {} ({} in a row)",
        failure.provider.name,
        failure.consecutiveFailures,
        failure.cause
    )
}
```

## 配置静态元数据 {id="static-metadata"}

如果预先已知提供商端点，或者您在测试中需要静态配置，请使用 `metadata` 属性：

```kotlin
val provider = oidc.identityProvider("static") {
    issuer = issuerUrl
    metadata = OpenIdProviderMetadata(
        issuer = issuerUrl,
        authorizationEndpoint = "$issuerUrl/authorize",
        tokenEndpoint = "$issuerUrl/token",
        jwksUri = "$issuerUrl/jwks",
    )
}
```

设置 `metadata` 会跳过初始 discovery 请求，并禁用该提供商的定期 discovery 刷新。届时您的应用程序将负责保持元数据的最新状态，包括在密钥轮换之后。

静态文档中的颁发者仍必须与配置的 `issuer` 匹配。JWKS 端点仍会通过 HTTP 进行访问。要在测试期间避免该请求，请参阅[在没有外部提供商的情况下进行测试](#testing)。

## 令牌类型 {id="tokens"}

每个身份验证[方案](#register)都会生成特定的主体类型，因此路由始终知道它持有的是什么：

| 方案 | 主体 | 来源 |
|--------------------------------|--------------------------|-----------------------------------------|
| `provider.session`             | `OidcToken.Id`           | 浏览器登录 |
| `provider.jwtBearer`           | `OidcToken.Access`       | 本地验证的 JWT 访问令牌 |
| `provider.introspectionBearer` | `OidcToken.Introspected` | 由提供商检查的访问令牌 |

`OidcToken.Id` 和 `OidcToken.Access` 公开了用于获取原始 JWT 声明的 `claims`，以及用于获取规范化用户字段（例如 `subject`、`name` 和 `email`）的 `userInfo`。`OidcToken.Introspected` 则公开了 `introspection`。

## 将令牌映射到应用程序主体 {id="map-principal"}

路由通常使用特定于应用程序的主体，而不是 OIDC 令牌。使用 `.mapPrincipal()` 函数可以创建一个生成您应用程序类型的全新身份验证方案：

```kotlin
data class AppUser(val id: String, val email: String?)

val apiAuth = google.jwtBearer.mapPrincipal { token ->
    val id = token.claims.subject ?: return@mapPrincipal null
    AppUser(id, token.userInfo?.email)
}

routing {
    authenticateWith(apiAuth) {
        get("/me") {
            call.respond(call.principal.id)
        }
    }
}
```

返回 `null` 会拒绝该请求。当对应的应用程序账户已不存在时，您可以使用此行为来拒绝有效令牌。

主体映射在方案对路由进行身份验证时运行，而不是在 OAuth 回调期间运行。例如，如果已登录的用户稍后从您的数据库中被删除，则该用户将在下一次请求时被拒绝，而不是保留有效的应用程序会话。

## 从配置文件进行配置 {id="config-file"}

将客户端凭据存储在配置文件中，而不是源代码中。例如，在您的 <Path>application.yaml</Path> 文件中：

```yaml
ktor:
  oidc:
    google:
      issuer: "https://accounts.google.com"
      clientId: "$GOOGLE_CLIENT_ID"
      clientSecret: "$GOOGLE_CLIENT_SECRET"
      scopes: ["openid", "profile", "email"]
```

`$GOOGLE_CLIENT_ID` 和 `$GOOGLE_CLIENT_SECRET` 引用环境变量。

> 有关使用配置文件的更多信息，请参阅[在文件中配置](server-configuration-file.topic)。
> 
{style="tip"}

随后您可以将该配置读取为 `OidcEnvConfig`：

```kotlin
val env = environment.config
    .property("ktor.oidc.google")
    .getAs<OidcEnvConfig>()

val google = oidc.identityProvider("google") {
    issuer = env.issuer
    oauth {
        clientId = env.clientId
        clientSecret = env.clientSecret
        scopes = env.scopes
    }
}
```

插件不会自动加载此配置。`OidcEnvConfig` 只是用于读取这些值的便利类型。您的应用程序负责决定这些值的来源以及如何应用它们。

## 配置令牌验证 {id="jwt-config"}

使用 `jwt {}` 块来配置令牌的验证方式。默认设置已经足够安全，因此仅在需要时进行更改：

```kotlin
oidc.identityProvider("google") {
    issuer = "https://accounts.google.com"
    jwt {
        clockSkew = 30.seconds
        allowedAlgorithms = setOf(
            SignatureAlgorithm.RSA_SHA_256
        )
        jwkCache(maxEntries = 10, duration = 1.hours)
        jwkRateLimit(bucketSize = 10)
    }
}
```

* `clockSkew` 指定应用于 `exp` 和 `nbf` 的时间偏差容差。默认值为 60 秒。
* `allowedAlgorithms` 限制接受哪些签名算法。未设置此选项时，ID 令牌会回退到 discovery 文档所公布的算法。只能指定 RSA 和 EC 算法。
* `jwkCache` 和 `jwkRateLimit` 控制查询 JWKS 端点的频率。默认情况下启用了速率限制，为每分钟 10 次请求。如果超出限制，请求将失败并抛出 `OidcSigningKeyUnavailableException`，而不是直接拒绝令牌。请配置该限制以满足预期的缓存未命中流量峰值。有关更多信息，请参阅[处理服务器端验证失败](server-oidc-resource-server.md#errors-500)。

无论如何配置，`none` 算法和所有 HMAC 算法（`HS256`、`HS384`、`HS512`）始终会被拒绝。使用共享密钥来验证第三方颁发的令牌是不安全的。

`jwkProviderFactory` 不能与 `jwkCache` 或 `jwkRateLimit` 结合使用。如果您提供了自定义的 JWK 提供程序工厂，则应用程序需要自行负责缓存。

## 在没有外部提供商的情况下进行测试 {id="testing"}

`OpenIdTestKeys` 会生成内存中的密钥对，并颁发使用该密钥签名的令牌。结合静态元数据，这为您提供了一个完全无需网络调用的完整 OIDC 设置，同时仍能执行真实的颁发者、受众、算法和签名检查：

```kotlin
@Test
fun `rejects a token for another audience`() = testApplication {
    val issuerUrl = "https://test-issuer"
    val keys = OpenIdTestKeys.rsa(
        issuer = issuerUrl,
        audience = "my-api"
    )

    application {
        val oidc = install(Oidc)
        val provider = oidc.identityProvider("test") {
            issuer = issuerUrl
            metadata = OpenIdProviderMetadata(
                issuer = issuerUrl,
                authorizationEndpoint = "$issuerUrl/authorize",
                tokenEndpoint = "$issuerUrl/token",
                jwksUri = "$issuerUrl/jwks",
            )
            jwt(keys)
            bearer { audience = setOf("my-api") }
        }

        routing {
            authenticateWith(provider.jwtBearer) {
                get("/protected") {
                    call.respondText(call.principal.value)
                }
            }
        }
    }

    val token = keys.accessToken {
        subject = "user-1"
        audience = "some-other-api"
    }

    val response = client.get("/protected") {
        bearerAuth(token)
    }

    assertEquals(HttpStatusCode.Unauthorized, response.status)
}
```

`jwt(keys)` 函数将验证器配置为使用内存中的公钥并限制允许的算法，因此不会发出 JWKS 请求。

使用 `keys.accessToken { }` 创建访问令牌，使用 `keys.idToken(subject) { }` 创建 ID 令牌。两者均接受 `issuer`、`audience`、`expiresAt` 以及自定义的 `claim()` 值。

要测试 EC 签名，请使用 `OpenIdTestKeys.ec()` 函数代替 `rsa()` 函数。

## 审查生产环境的安全设置 {id="production"}

插件应用了以下安全默认值：

* 每次登录都启用 PKCE 并使用 `S256`。
* 授权状态存储在具有 10 分钟有效期的 AES-256-GCM 加密 Cookie 中。
* 会话 Cookie 具有 `HttpOnly` 和 `SameSite=Lax` 属性，且在开发模式之外具有 `Secure` 属性。
* 为插件生成的路由启用了 CSRF 防护。
* 对每个 ID 令牌都会检查 `nonce` 和 `at_hash`。

在部署到生产环境之前，请审查以下设置：

| 设置 | 默认值 | 为什么要更改 |
|--------------------------------|------------------------------|-------------------------------------------------------------------------------------------------|
| `oauth { stateEncryptionKey }` | 每个进程一个全新的随机密钥 | 正在进行的登录会在重启时中断，并在跨实例时失败 |
| `sessions { storage }`         | `SessionStorageMemory()`     | 会话在重启时会丢失，且不会在实例之间共享 |
| `bearer { audience }`          | —                            | 绝对不能包含您的 OAuth `clientId`。请参阅[不要将客户端 ID 重用为受众](server-oidc-resource-server.md#audience-overlap) |
| `initialDiscoveryAttempts`     | `1`                          | 提供商单次缓慢的响应就可能导致您的应用程序无法启动 |
| `jwt { clockSkew }`            | `60.seconds`                 | 如果您的时钟已高度同步，请调低该值 |
| `discoveryRefreshInterval`     | `15.minutes`                 | 如果您的提供商频繁轮换密钥，请缩短该间隔 |
| `codeChallengeMethod`          | `S256`                       | 保持 PKCE 处于启用状态 |
| `sessions { csrfProtection }`  | `originMatchesHost()`        | 保持 CSRF 防护处于启用状态 |

当使用这些默认值时，插件会在启动时针对前三个设置记录警告。在生产环境中，请考虑将这些警告视为错误。

## 已实现的规范 {id="specs"}

插件实现了授权码流程及其功能所使用的相关规范：

* [OpenID Connect Core 1.0](https://openid.net/specs/openid-connect-core-1_0.html) — ID 令牌验证，包括 `nonce`、`azp` 和 `at_hash`
* [OpenID Connect Discovery 1.0](https://openid.net/specs/openid-connect-discovery-1_0.html) — [Discovery 的工作原理](#discovery)
* [RP-Initiated Logout 1.0](https://openid.net/specs/openid-connect-rpinitiated-1_0.html) — [注销用户](server-oidc-browser-login.md#logout)
* [RFC 6749](https://www.rfc-editor.org/rfc/rfc6749) §4.1 — 授权码流程
* [RFC 6750](https://www.rfc-editor.org/rfc/rfc6750) — Bearer 令牌与 `WWW-Authenticate` 质询
* [RFC 7636](https://www.rfc-editor.org/rfc/rfc7636) — [PKCE](server-oidc-browser-login.md#pkce)
* [RFC 7662](https://www.rfc-editor.org/rfc/rfc7662) — [令牌自省](server-oidc-resource-server.md#introspection)
* [RFC 8707](https://www.rfc-editor.org/rfc/rfc8707) — [资源指示符](server-oidc-browser-login.md#resource-indicators)
* [RFC 9207](https://www.rfc-editor.org/rfc/rfc9207) — `iss` 授权响应参数
* [RFC 9728](https://www.rfc-editor.org/rfc/rfc9728) — [受保护资源元数据](server-oidc-resource-server.md#protected-resource)

## 限制 {id="limitations"}

* 该插件仅适用于 JVM。
* 该 API 是实验性的，可能会发生变化。
* 仅支持授权码流程。不支持隐式流程和混合流程。
* PKCE 固定为 `S256`。自定义质询方法会被拒绝。
* 不支持加密的（JWE）UserInfo 响应。
* 不支持未返回 ID 令牌的登录回调。对于针对未实现 OIDC 的提供商仅使用访问令牌登录的情况，请使用 [`oauth`](server-oauth.md) 提供程序。
* 自省端点不会从 discovery 中读取。您必须显式对其进行配置。