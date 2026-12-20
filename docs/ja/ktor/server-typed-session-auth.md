[//]: # (title: 型安全なセッション認証)

<show-structure for="chapter" depth="2"/>
<primary-label ref="experimental"/>

<var name="artifact_name" value="ktor-server-auth"/>

<tldr>
<p>
<b>必要な依存関係</b>: <code>io.ktor:%artifact_name%</code>, <code>io.ktor:ktor-server-sessions</code>
</p>
</tldr>

<link-summary>
型安全認証スキーム API の session スキームは、ルートに非 null のプリンシパルと、保存されたセッションへの読み書きアクセスを提供します。
</link-summary>

`session` スキームは、[型安全認証スキーム API](server-typed-auth.md) の一部です。これは、名前付きプロバイダーの [セッション認証](server-session-auth.md) では一体となっていた 2 つの概念を分離します。

* **セッション**は、アクセストークンやユーザー ID など、呼び出し元のために保存する値です。
* **プリンシパル**は、完全なユーザーレコードなど、ルートハンドラーが実際に処理で使用するオブジェクトです。

保護されたルート内では、`call.session` で保存されたセッションを取得でき、`call.principal` でプリンシパルを取得できます。どちらも非 null であり、正しく型付けされています。

<note>
    <p>
        型安全認証スキーム API は実験的（experimental）です。いつでも廃止または変更される可能性があります。
        オプトインが必要です。詳細については、
        <a href="server-typed-auth.md#prerequisites">型安全認証のドキュメント</a>を参照してください。
    </p>
</note>

## セッションスキームの作成 {id="create-scheme"}

`session<S, P>()` ファクトリは、1 番目の型引数にセッション型、2 番目にプリンシパル型を取ります。`validate` ブロックはセッションをプリンシパルに変換するか、セッションを拒否するために `null` を返します。

デフォルトでは、有効なセッションを持たないリクエストは `401 Unauthorized` を受け取ります。ブラウザアプリケーションの場合、代わりに呼び出し元をサインインページにリダイレクトできます。レスポンスを変更するには、`onUnauthorized` ハンドラーを設定します。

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

`authenticateWith()` に渡されたハンドラーは、そのルートにおいてこの設定をオーバーライドします。完全な優先順位については、[失敗の処理](server-typed-auth.md#failures) を参照してください。

## トランスポートの選択 {id="transport"}

`transport` プロパティは、セッションがクライアントとサーバー間でどのように送受信されるかを制御します。

| トランスポート                       | クライアントが保持するもの              | セッションデータの保存場所             |
|---------------------------------|------------------------------------|--------------------------------------|
| `SessionTransportType.CookieId` | クッキー内のセッション ID           | サーバー上（`SessionStorage` 内）     |
| `SessionTransportType.HeaderId` | ヘッダー内のセッション ID           | サーバー上（`SessionStorage` 内）     |
| `SessionTransportType.Cookie`   | クッキー内のシリアライズされたセッション | クライアント上                        |
| `SessionTransportType.Header`   | ヘッダー内のシリアライズされたセッション | クライアント上                        |

デフォルトはインメモリストレージに基づく `CookieId` であり、セッションデータをサーバー上に保持します。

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

`SessionStorageMemory` は再起動時にすべてのデータを失い、インスタンス間で共有されないため、ローカル開発に適しています。本番環境では、`directorySessionStorage()` などの永続ストレージや、独自の `SessionStorage` 実装を使用してください。

> `Cookie` および `Header` トランスポートは、セッションの値をクライアントに送信します。その値は呼び出し元のアイデンティティであるため、保護されていない場合、クライアントはそれを偽造して誰としてでもサインインできてしまいます。値渡し（by-value）のトランスポートを使用する場合は、`SessionTransportTransformerEncrypt` などのトランスフォーマーを追加してください。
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

## Sessions プラグインのインストール {id="install-sessions"}

セッションスキームは [Sessions](server-sessions.md) プラグインを通じてセッションを読み取るため、ルートがスキームを使用する前にプラグインをインストールしておく必要があります。スキームを `install()` に渡すと、Ktor は設定されたトランスポートを適用します。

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

単一のルートサブツリーにインストールすることもできます。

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

`Sessions` を独自に設定する場合は、設定ブロック内で `applyTransport()` を呼び出し、スキームとプラグインの間で名前、型、トランスポートを一致させます。

```kotlin
install(Sessions) {
    sessionAuth.applyTransport()
    cookie<OtherSession>("other-session")
}
```

プラグインが見つからない場合、またはスキームの名前とセッション型に一致するプロバイダーがない場合、スキームは起動時に失敗します。

## セッションの読み取りと変更 {id="read-write"}

セッションスキームによって保護されたルート内では、`call.session` は読み書き可能なプロパティになります。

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

同じブロック内では、以下のアクセサーが利用可能です。

| アクセサー                 | 目的                                                                    |
|--------------------------|----------------------------------------------------------------------------|
| `call.session`           | セッションの読み取りまたは置換を行います。                                             |
| `call.updateSession { }` | セッションを読み取り、変更を適用し、結果を保存して返します。 |
| `call.clearSession()`    | セッションを削除し、呼び出し元をサインアウトさせます。                           |

新しい値が以前の値に依存する場合は、`updateSession` を使用します。

```kotlin
post("/increment") {
    val updated = call.updateSession {
        it.copy(visits = it.visits + 1)
    }
    call.respondText("Visits: ${updated.visits}")
}
```

`authenticateWithOptional()` 内では、セッションがまったく存在しない可能性があるため、`call.session` は使用できません。代わりに `call.sessionOrNull` を使用してください。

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

## ユーザーのサインインとサインアウト {id="login-logout"}

スキーム上の `setSession()` および `clearSession()` は、そのスキームで保護されているかどうかに関わらず、任意のルートで動作します。

サインインは、スキームで保護されていないルートに配置すべきです。呼び出し元はまだセッションを持っていないため、保護されたルートではハンドラーが実行される前にリクエストが拒否されてしまいます。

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

## 認証中のセッションの更新 {id="transform-session"}

`validate` が実行される前の認証の一環として、保存されたセッションを変更するには `transformSession` を使用します。これは、有効期限付きトークンを保持するセッションで便利です。

このリクエストで使用するセッションを返すか、拒否する場合は `null` を返します。Ktor は、返された値が入力された値と異なる場合にのみ、セッションを書き戻します。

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

## CSRF 保護の追加 {id="csrf"}

クッキートランスポートは、他のサイトから開始されたリクエストも含め、すべてのリクエストで自動的にセッションを送信します。このスキームが保護するルートに [CSRF](https://api.ktor.io/ktor-server/ktor-server-plugins/ktor-server-csrf/io.ktor.server.plugins.csrf/-c-s-r-f.html) プラグインをインストールするには、`csrfProtection {}` ブロックを使用します。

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

> ロール、オプショナル認証、およびその他の API の詳細については、[型安全な認証](server-typed-auth.md) を参照してください。
> 
> `Sessions` プラグインの使い方の詳細については、[Sessions](server-sessions.md) を参照してください。
> 
{style="tip"}