[//]: # (title: 型別安全的 session 驗證)

<show-structure for="chapter" depth="2"/>
<primary-label ref="experimental"/>

<var name="artifact_name" value="ktor-server-auth"/>

<tldr>
<p>
<b>必要相依性</b>: <code>io.ktor:%artifact_name%</code>, <code>io.ktor:ktor-server-sessions</code>
</p>
</tldr>

<link-summary>
型別安全驗證 scheme API 的 session scheme 為路由提供了非 null 的 principal，以及對所儲存 session 的讀寫存取權限。
</link-summary>

`session` scheme 是[型別安全驗證 scheme API](server-typed-auth.md) 的一部分。它將具名提供者 [session 驗證](server-session-auth.md)整合在一起的兩件事區分開來：

* **session** 是你為呼叫者儲存的值，例如存取權杖或使用者 ID。
* **principal** 是你的路由處理常式所處理的內容，例如完整的使用者記錄。

在受保護的路由內，`call.session` 提供你所儲存的 session，而 `call.principal` 則提供 principal。兩者皆為非 null 且具備正確的型別。

<note>
    <p>
        型別安全驗證 scheme API 為實驗功能。它可能隨時被移除或變更。需要明確選擇加入 (Opt-in)。若要了解更多詳細資訊，請參閱
        <a href="server-typed-auth.md#prerequisites">型別安全驗證文件</a>。
    </p>
</note>

## 建立 session scheme {id="create-scheme"}

`session<S, P>()` 工廠函式第一個參數接受 session 型別，第二個參數接受 principal 型別。`validate` 區塊會將 session 轉換為 principal，或回傳 `null` 以拒絕該 session。

預設情況下，沒有有效 session 的請求會收到 `401 Unauthorized`。對於瀏覽器應用程式，你可以改為將呼叫者重新導向至登入頁面。設定 `onUnauthorized` 處理常式以變更回應：

```kotlin
data class UserSession(val userId: String)
data class User(val id: String, val email: String)

val sessionAuth = session<UserSession, User>("auth-session") {
    validate { session ->
        userRepository.findById(session.userId)
    }
    onUnauthorized = {
        call.respondRedirect("/login")
    }
}
```

傳遞給 `authenticateWith()` 的處理常式會針對該路由覆寫此處理常式。如需完整的順序，請參閱[處理失敗情況](server-typed-auth.md#failures)。

## 選擇傳輸方式 {id="transport"}

`transport` 屬性控制 session 如何在用戶端與伺服器之間傳遞：

| 傳輸方式 | 用戶端保存的內容 | Session 資料存放位置 |
|---------------------------------|------------------------------------|--------------------------------------|
| `SessionTransportType.CookieId` | Cookie 中的 session ID | 位於伺服器上的 `SessionStorage` 中 |
| `SessionTransportType.HeaderId` | 標頭中的 session ID | 位於伺服器上的 `SessionStorage` 中 |
| `SessionTransportType.Cookie` | Cookie 中序列化後的 session | 位於用戶端 |
| `SessionTransportType.Header` | 標頭中序列化後的 session | 位於用戶端 |

預設為由記憶體內部儲存支援的 `CookieId`，它將 session 資料保留在伺服器上：

```kotlin
val storage = SessionStorageMemory()

val sessionAuth = session<UserSession, User>("auth-session") {
    transport = SessionTransportType.CookieId(storage) {
        cookie.path = "/"
        cookie.maxAgeInSeconds = 3600
        cookie.httpOnly = true
    }
    validate { session ->
        userRepository.findById(session.userId)
    }
}
```

`SessionStorageMemory` 在重新啟動時會遺失所有內容，且不會在執行個體之間共用，因此適合用於本機開發。在正式環境中，請使用持久化儲存，例如 `directorySessionStorage()`，或是你自己的 `SessionStorage` 實作。

> `Cookie` 和 `Header` 傳輸方式會將 session 值傳送給用戶端。該值即為呼叫者的識別身分，因此若缺乏保護，用戶端便可能加以偽造並冒充任何人登入。如果你使用傳值傳輸方式，請加入轉換器，例如 `SessionTransportTransformerEncrypt`：
> ```kotlin
> val transformer = SessionTransportTransformerEncrypt(
>     encryptKey, 
>     signKey
> )
> transport = SessionTransportType.Cookie {
>     transform(transformer)
> }
> ```
>
{style="warning"}

## 安裝 Sessions 外掛程式 {id="install-sessions"}

session scheme 透過 [Sessions](server-sessions.md) 外掛程式讀取 session，因此在任何路由使用該 scheme 之前，必須先安裝此外掛程式。將 scheme 傳遞至 `install()`，Ktor 就會套用你所配置的傳輸方式：

```kotlin
fun Application.module() {
    install(sessionAuth)

    routing {
        authenticateWith(sessionAuth) {
            get("/profile") {
                call.respondText(call.principal.email)
            }
        }
    }
}
```

你也可以將它安裝在單一路由子樹狀結構上：

```kotlin
routing {
    route("/app") {
        install(sessionAuth)

        authenticateWith(sessionAuth) {
            get("/profile") { /* ... */ }
        }
    }
}
```

如果你自行配置 `Sessions`，請在配置區塊內呼叫 `applyTransport()`，以便讓 scheme 與外掛程式在名稱、型別與傳輸方式上保持一致：

```kotlin
install(Sessions) {
    sessionAuth.applyTransport()
    cookie<OtherSession>("other-session")
}
```

如果缺少此外掛程式，或者外掛程式中沒有符合該 scheme 名稱與 session 型別的提供者，則該 scheme 在啟動時將會失敗。

## 讀取與修改 session {id="read-write"}

在受 session scheme 保護的路由內，`call.session` 是一個可讀寫的屬性：

```kotlin
routing {
    authenticateWith(sessionAuth) {
        get("/profile") {
            val session = call.session
            call.respondText("Signed in as ${session.userId}")
        }

        post("/switch-team") {
            val teamId = call.receiveText()
            call.session = call.session.copy(teamId = teamId)
            call.respondText("Switched")
        }
    }
}
```

以下存取器可在同一個區塊中使用：

| 存取器 | 用途 |
|--------------------------|----------------------------------------------------------------------------|
| `call.session` | 讀取或替換 session。 |
| `call.updateSession { }` | 讀取 session、套用你的變更、儲存結果並將其回傳。 |
| `call.clearSession()` | 移除 session，這會將呼叫者登出。 |

當新值相依於舊值時，請使用 `updateSession`：

```kotlin
post("/increment") {
    val updated = call.updateSession {
        it.copy(visits = it.visits + 1)
    }
    call.respondText("Visits: ${updated.visits}")
}
```

在 `authenticateWithOptional()` 內部可能完全沒有 session，因此無法使用 `call.session`。請改用 `call.sessionOrNull`：

```kotlin
routing {
    authenticateWithOptional(sessionAuth) {
        get("/greeting") {
            val message = when (call.sessionOrNull) {
                null -> "Hello, guest"
                else -> "Welcome back"
            }
            call.respondText(message)
        }
    }
}
```

## 為使用者執行登入與登出 {id="login-logout"}

scheme 上的 `setSession()` 與 `clearSession()` 可在任何路由上運作，無論該路由是否受到該 scheme 的保護。

登入邏輯應當放在未受該 scheme 保護的路由上。由於呼叫者此時尚未擁有 session，因此受保護的路由會在你的處理常式執行之前就拒絕該請求：

```kotlin
routing {
    post("/login") {
        val credentials = call.receive<LoginRequest>()
        val user = userRepository.authenticate(credentials)
            ?: return@post call.respond(
                HttpStatusCode.Unauthorized
            )

        sessionAuth.setSession(UserSession(userId = user.id))
        call.respondText("Signed in")
    }

    post("/logout") {
        sessionAuth.clearSession()
        call.respondText("Signed out")
    }
}
```

## 在驗證期間更新 session {id="transform-session"}

在驗證過程中、`validate` 執行之前，使用 `transformSession` 來變更儲存的 session。這對於攜帶有時效權杖的 session 很有用。

回傳用於此請求的 session，或回傳 `null` 以拒絕該請求。Ktor 僅在你回傳的值與傳入的值不同時，才會將 session 寫回：

```kotlin
val sessionAuth = session<UserSession, User>("auth-session") {
    transformSession { session ->
        if (session.expiresAt > Clock.System.now()) {
            session
        } else {
            tokenService.refresh(session.refreshToken)
        }
    }
    validate { session ->
        userRepository.findById(session.userId)
    }
}
```

## 新增 CSRF 保護 {id="csrf"}

Cookie 傳輸方式會在每次請求時自動傳送 session，包括由其他網站發起的請求。使用 `csrfProtection {}` 區塊為此 scheme 所保護的路由安裝 [CSRF](https://api.ktor.io/ktor-server/ktor-server-plugins/ktor-server-csrf/io.ktor.server.plugins.csrf/-c-s-r-f.html) 外掛程式：

```kotlin
val sessionAuth = session<UserSession, User>("auth-session") {
    csrfProtection {
        allowOrigin("https://app.example.com")
        originMatchesHost()
    }
    validate { session ->
        userRepository.findById(session.userId)
    }
}
```

> 若要了解更多關於角色、可選驗證以及 API 其他部分的資訊，請參閱[型別安全驗證](server-typed-auth.md)。
> 
> 如需使用 `Sessions` 外掛程式的更多詳細資訊，請參閱 [Sessions](server-sessions.md)。
> 
{style="tip"}