[//]: # (title: OpenID Connect 資源伺服器)

<show-structure for="chapter" depth="2"/>
<primary-label ref="experimental"/>

<var name="artifact_name" value="ktor-server-auth-oidc"/>

<tldr>
<p>
<b>必要相依性</b>：<code>io.ktor:%artifact_name%</code>
</p>

<p>
    <b><Links href="server-native.md" summary="Ktor 支援 Kotlin/Native，並允許您在無需額外執行階段或虛擬機的情況下執行伺服器。">Native 伺服器</Links> 支援</b>：✖️
</p>

</tldr>

<link-summary>
驗證由 OpenID Connect 提供者簽發的存取權杖（access token），無論是在本機作為 JWT 驗證，或是透過權杖內部檢查（token introspection）。
</link-summary>

資源伺服器是一個接受他人所簽發權杖的 API。它不提供登入頁面，也不使用瀏覽器工作階段。用戶端發送存取權杖，伺服器在允許存取受保護的資源之前對其進行驗證。

> 若要了解瀏覽器登入，請參閱 [OpenID Connect 瀏覽器登入](server-oidc-browser-login.md)。
> 
> 若要了解探索、權杖類型以及外掛程式設定，請參閱 [OpenID Connect](server-oidc.md)。
> 
{style="tip"}

<note>
    <p>
        OpenID Connect 外掛程式為實驗功能，僅適用於 JVM，且需要
        <code>@OptIn(ExperimentalKtorApi::class)</code>。它使用
        <Links href="server-typed-auth.md" summary="型別安全的驗證配置 API 將主體型別繫結至路由，讓您可以讀取非 null 的主體，而無需轉型或 null 檢查。">型別安全驗證 API</Links>，該 API 需要 Kotlin context 參數。
    </p>
</note>

## 驗證 JWT 存取權杖 {id="jwt-bearer"}

許多提供者會將存取權杖簽發為已簽名的 JSON Web Token (JWT)。設定您的 API 所預期的 audience，然後使用 `provider.jwtBearer` 保護路由：

```kotlin
suspend fun Application.module() {
    val oidc = install(Oidc)

    val auth0 = oidc.identityProvider("auth0") {
        issuer = "https://my-tenant.auth0.com"
        bearer {
            audience = setOf("https://api.example.com")
        }
    }

    routing {
        authenticateWith(auth0.jwtBearer) {
            get("/orders") {
                val subject = call.principal.claims.subject
                call.respondText("Hello $subject")
            }
        }
    }
}
```

`audience` 屬性為必填且不得為空。它向提供者標識您的 API，通常與 OAuth 用戶端 ID（client ID）不同。

該外掛程式會從 `Authorization: Bearer` 標頭讀取權杖，從提供者的 JWKS 端點擷取簽署金鑰，並檢查簽章、簽發者（issuer）、對象（audience）與有效期限。

## 驗證不透明權杖 {id="introspection"}

並非所有提供者都會簽發 JWT。不透明（_opaque_）權杖是不含可讀內容的隨機字串，因此您的伺服器無法在本機對其進行驗證。這是一個深思熟慮的取捨：不透明權杖若被攔截不會洩漏任何資訊，且由於每次使用都會向提供者進行諮詢，因此它可以立即被撤銷並停止運作。而 JWT 則在其過期之前始終保持有效。

若要驗證不透明權杖，伺服器會使用由 [RFC 7662](https://www.rfc-editor.org/rfc/rfc7662) 所定義的權杖內部檢查（_token introspection_）。您的伺服器會將權杖發送至內部檢查端點，進行自我驗證，並接收指出該權杖是否處於啟動狀態的回應以及任何相關元資料，例如主體（subject）、範圍（scope）、用戶端與過期時間。

新增一個 `introspection { }` 區塊並使用 `provider.introspectionBearer`：

```kotlin
val auth0Issuer = "https://my-tenant.auth0.com"

val auth0 = oidc.identityProvider("auth0") {
    issuer = auth0Issuer
    bearer {
        audience = setOf("https://api.example.com")
        introspection {
            endpoint = "$auth0Issuer/oauth/introspect"
            clientId = "api-client"
            clientSecret = System.getenv("INTROSPECTION_SECRET")
        }
    }
}

routing {
    authenticateWith(auth0.introspectionBearer) {
        get("/orders") {
            val result = call.principal.introspection
            call.respondText("Hello ${result.username}")
        }
    }
}
```

內部檢查端點並非 OpenID Connect 探索文件的一部分，因此請根據提供者的文件明確設定它。在上述範例中，簽發者 URL 儲存在區域變數中，因為外層的 `issuer` 屬性在 `introspection { }` 區塊內無法存取。

`clientId` 和 `clientSecret` 屬性用於向提供者標識您的 API，而非使用者。內部檢查屬於特權操作，因此大多數提供者都需要一個具備執行該操作權限的獨立用戶端。

預設情況下，該外掛程式使用 HTTP Basic 身份驗證。若改為在表單主體中發送憑據，請設定 `authMethod = ClientAuthenticationMethod.ClientSecretPost`。

僅當回應包含 `active: true`、其 audience 與您設定的 `audience` 有交集，且傳回的任何 `iss`、`exp` 和 `nbf` 值均有效時，權杖才會被接受。

內部檢查每次驗證嘗試都需要發出網路請求，並且取決於提供者的可用性。當您的提供者簽發 JWT 時，建議優先使用 [JWT 驗證](#jwt-bearer)；而在提供者未簽發 JWT，或即時撤銷的重要性高於延遲時，才使用內部檢查。

## 從其他位置讀取權杖 {id="token-extractor"}

預設情況下，該外掛程式從 `Authorization` 標頭讀取權杖。若要從其他位置讀取，請設定自訂擷取器：

```kotlin
bearer {
    audience = setOf("https://api.example.com")
    tokenExtractor = { call.request.cookies["access_token"] }
}
```

當沒有可用的權杖時傳回 `null`。該請求隨後將因未通過身份驗證而失敗。

## 發佈受保護資源元資料 {id="protected-resource"}

[RFC 9728](https://www.rfc-editor.org/rfc/rfc9728) 允許用戶端動態探索您的 API 所信任的授權伺服器，而無需預先進行設定。這對於機器對機器（machine-to-machine）用戶端和 MCP 伺服器非常有用。

在安裝外掛程式時設定受保護資源元資料：

```kotlin
val oidc = install(Oidc) {
    protectedResource("https://api.example.com") {
        resourceName = "Orders API"
    }
}
```

這會在 `/.well-known/oauth-protected-resource` 提供一份文件。該外掛程式會從已註冊的提供者中衍生出以下值：

* `authorizationServers` — 每個擁有 `bearer { }` 區塊之提供者的簽發者。
* `scopesSupported` — 這些提供者所請求的範圍。
* `bearerMethodsSupported` — 當提供者讀取標準授權標頭時為 `header`。

明確設定上述任何屬性皆可覆寫衍生的值。

設定受保護資源也會變更挑戰（challenge）。被拒絕的請求不會傳回 `WWW-Authenticate: Bearer` 標頭，而是包含指向元資料文件的指標：

```http
WWW-Authenticate: Bearer resource_metadata="https://api.example.com/.well-known/oauth-protected-resource"
```

## 處理身份驗證錯誤 {id="errors"}

### 身份驗證錯誤回應 {id="errors-response"}

被拒絕的權杖會產生帶有 `WWW-Authenticate: Bearer` 標頭的 `401 Unauthorized`。

該挑戰不包含 `error`、`error_description` 和 `realm` 參數。因此，用戶端無法區分是缺少權杖還是權杖過期，亦無法區分是簽章錯誤還是 audience 錯誤。關於診斷被拒絕權杖的詳細資訊，請參閱[找出權杖被拒絕的原因](#errors-logging)。

下列情況會產生 `401 Unauthorized`：

| 原因                                              | 備註                                              |
|----------------------------------------------------|----------------------------------------------------|
| 無權杖，或格式錯誤的 `Authorization` 標頭          |                                                    |
| 簽章錯誤                                           |                                                    |
| 簽發者錯誤或 audience 錯誤                         |                                                    |
| 權杖已過期                                         | 超過 `clockSkew` 寬限期後                          |
| `none`、`HS256`、`HS384` 或 `HS512` 演算法         | 一律拒絕                                           |
| 不在 `allowedAlgorithms` 內的演算法                |                                                    |
| 未知的 `kid`                                       | 該金鑰不存在於所擷取的 JWKS 文件中                 |
| 內部檢查傳回 `active: false`                       |                                                    |
| 內部檢查傳回錯誤或過期的 audience                  |                                                    |

未知的 `kid` 表示權杖引用的金鑰不存在於擷取的 JWKS 文件中，因此會導致 `401 Unauthorized`。

### 處理伺服器端驗證失敗 {id="errors-500"}

某些失敗會導致外掛程式無法完成權杖驗證，但並非確定權杖本身無效。這些失敗會導致 `500 Internal Server Error`：

| 失敗狀況                                                                    | 例外                                                          |
|----------------------------------------------------------------------------|----------------------------------------------------------------|
| 無法連線至 JWKS 端點                                                       | `OidcSigningKeyUnavailableException`                           |
| 無法剖析 JWKS 文件                                                         | `OidcSigningKeyUnavailableException`                           |
| JWKS 請求速率限制已用盡                                                    | `OidcSigningKeyUnavailableException`                           |
| 內部檢查端點無法連線或傳回非 2xx 狀態                                      | `ResponseException`、`IOException` 或反序列化錯誤              |
| `fetchUserInfo` 請求在傳輸層失敗                                           | 同上                                                           |
| 工作階段權杖重新整理在傳輸層失敗                                           | 同上。請參閱[處理登入錯誤](server-oidc-browser-login.md#errors) |

因此，身分提供者服務中斷可能會導致已驗證的請求因 `500 Internal Server Error` 而失敗。

JWK 請求速率限制預設處於啟用狀態，也可能導致簽署金鑰查詢失敗。金鑰查詢限制為每分鐘 10 次請求，且查詢快取中不存在的 kid 會計入該限制。突發出現使用先前未見過之金鑰簽署的權杖（例如在金鑰輪換期間），可能會耗盡該限制。

若要增加限制，請設定 `jwkRateLimit`：

```kotlin
jwt { 
    jwkRateLimit(bucketSize = 60)
}
```

若要傳回更合適的回應，請安裝 [`StatusPages`](server-status-pages.md) 外掛程式：

```kotlin
install(StatusPages) {
    exception<OidcSigningKeyUnavailableException> { call, cause ->
        val log = call.application.log
        log.error("Signing key unavailable", cause)
        call.respond(HttpStatusCode.ServiceUnavailable)
    }
}
```

`503 Service Unavailable` 表示該請求可能在身分提供者恢復後成功。

僅有簽署金鑰失敗具有專用的例外型別，而且它是唯一值得像這樣進行全域擷取的例外。其餘的則會以 `ResponseException` 或 `IOException` 形式顯現，這些也用於其他 [HTTP 用戶端](client-create-and-configure.md)操作。請避免全域處理這些例外型別，因為這可能會導致不相關的失敗被誤報為提供者服務中斷。請在可能產生這些例外的操作附近處理它們，或是允許它們產生 `500 Internal Server Error`。

### 找出權杖被拒絕的原因 {id="errors-logging"}

權杖被拒絕的詳細資訊會在 ` TRACE ` 層級記錄。若要啟用它們，請為外掛程式套件設定記錄。使用 Logback 時，請將以下內容新增至 <Path>logback.xml</Path>（通常位於 <Path>src/main/resources/logback.xml</Path>）：

```xml

<configuration>
    <logger name="io.ktor.server.auth.oidc" level="TRACE"/>
</configuration>
```

每個提供者都會在 `io.ktor.server.auth.oidc.OidcProvider[<name>]` 下進行記錄，因此您可以提高單一提供者的層級，而不會受到其餘提供者的雜訊干擾。

記錄訊息會識別未通過的驗證檢查，例如：
`JWT algorithm HS256 is not accepted` 或 `JWT kid abc123 does not match any JWK`。

### 自訂 401 回應 {id="errors-custom"}

`bearer {}` 設定未提供身份驗證失敗處理常式。若要自訂回應，請在受保護的路由上設定 `onUnauthorized` 處理常式：

```kotlin
routing {
    authenticateWith(
        auth0.jwtBearer,
        onUnauthorized = { cause ->
            call.respond(
                HttpStatusCode.Unauthorized,
                mapOf("error" to "invalid_token")
            )
        }
    ) {
        get("/orders") {
            call.respondText("ok")
        }
    }
}
```

路由層級的處理常式會完全取代內建回應，包括 `WWW-Authenticate` 標頭。如果您設定了[受保護資源元資料](#protected-resource)，則 `resource_metadata` 參數也會被移除。如果用戶端相依於該標頭，請明確將其新增。

對於接受多種驗證配置的路由，請使用 `authenticateWithAnyOf(..., onUnauthorized = ...)`。

### 請勿將 client ID 重複用作 audience {id="audience-overlap"}

如果 `bearer { audience }` 包含來自 `oauth { }` 區塊的 `clientId`，則為登入簽發的 ID 權杖可能會被當作您的 API 存取權杖通過驗證，除非提供者使用 `token_use` 或 `typ` 宣告（claim）對其進行標記。並非所有提供者都會這樣做。

請為您的 API 指派專屬的資源識別碼：

```kotlin
oidc.identityProvider("auth0") {
    issuer = "https://my-tenant.auth0.com"
    bearer {
        // 資源識別碼，而非登入 client ID
        audience = setOf("https://api.example.com")
    }
    oauth {
        clientId = "web-client"
        clientSecret = System.getenv("WEB_CLIENT_SECRET")
    }
}
```

當外掛程式在啟動時偵測到 API audience 與 OAuth client ID 之間存在重疊時，會記錄一則警告。

> 若要了解探索、權杖驗證設定與測試，請參閱 [OpenID Connect](server-oidc.md)。
> 
> 若要了解使用相同提供者進行瀏覽器登入，請參閱 [OpenID Connect 瀏覽器登入](server-oidc-browser-login.md)。
> 
{style="tip"}