[//]: # (title: OpenID Connectブラウザログイン)

<show-structure for="chapter" depth="2"/>
<primary-label ref="experimental"/>

<var name="artifact_name" value="ktor-server-auth-oidc"/>

<tldr>
<p>
<b>必要な依存関係</b>: <code>io.ktor:%artifact_name%</code>
</p>

<p>
    <b><Links href="server-native.md" summary="KtorはKotlin/Nativeをサポートしており、追加のランタイムや仮想マシンなしでサーバーを実行できます。">Nativeサーバー</Links>のサポート</b>: ✖️
</p>

</tldr>

<link-summary>
OpenID Connectプロバイダーを介してユーザーをサインインさせます。このプラグインはログインおよびコールバックのルートを作成し、セッションによってユーザーのサインイン状態を維持します。
</link-summary>

このトピックでは、OpenID Connectを使用してブラウザからユーザーをサインインさせ、セッションを管理し、ログアウトやトークンのリフレッシュを処理する方法について説明します。

> OpenID Connectプロバイダーによって発行されたトークンを検証する方法については、[OpenID Connectリソースサーバー](server-oidc-resource-server.md)を参照してください。
> 
> ディスカバリやプラグインのセットアップについては、[OpenID Connect](server-oidc.md)を参照してください。
> 
{style="tip"}

<note>
    <p>
        OpenID Connectプラグインは試験的（experimental）であり、JVMでのみ利用可能で、<code>@OptIn(ExperimentalKtorApi::class)</code> が必要です。このプラグインは、Kotlinコンテキストパラメーターを必要とする<Links href="server-typed-auth.md" summary="型安全な認証スキームAPIはプリンシパルの型をルートにバインドするため、キャストやnullチェックを行わずに非nullのプリンシパルを読み取ることができます。">型安全な認証API</Links>を使用します。
    </p>
</note>

## フローの仕組み {id="flow"}

1. ユーザーが `/oidc/{name}/login` を開きます。
2. Ktorは `state`、`nonce`、およびPKCEチャレンジを付与して、ユーザーをプロバイダーへリダイレクトします。
3. ユーザーはプロバイダーでサインインし、要求されたスコープを承認します。
4. プロバイダーは認可コード（authorization code）を付与して、ユーザーを `/oidc/{name}/callback` へ送り返します。
5. Ktorは認可コードをトークンと交換し、IDトークンを検証して、セッションを保存します。
6. `onAuthenticated` ハンドラーが実行されます。

プラグインは以下のルートを作成します。

| ルート                   | メソッド | 作成タイミング              |
|-------------------------|--------|---------------------------|
| `/oidc/{name}/login`    | `GET`  | 常に                      |
| `/oidc/{name}/callback` | `GET`  | 常に                      |
| `/oidc/{name}/logout`   | `POST` | `logout()` を呼び出したとき  |
| `/oidc/{name}/refresh`  | `POST` | `refresh()` を呼び出したとき |

コールバックルートを、許可されたリダイレクトURIとしてプロバイダーに登録してください。

## ユーザーをサインインさせる {id="oauth"}

サインインの成功を処理するには、OAuthクレデンシャルを設定し、`onAuthenticated` ハンドラーを使用します。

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

`onAuthenticated` ハンドラーは、セッションが保存された後、成功したコールバックの最後に1回実行されます。
このハンドラーがない場合、成功したログインは `200 OK` と空のボディで応答します。

`scopes` プロパティのデフォルト値は `listOf("openid", "profile", "email")` です。値を代入するとデフォルトのリストに追加されるのではなく置き換えられます。また、結果のリストには `openid` が含まれている必要があります。

```kotlin
oauth {
    clientId = System.getenv("GOOGLE_CLIENT_ID")
    clientSecret = System.getenv("GOOGLE_CLIENT_SECRET")
    scopes = listOf("openid", "email", "calendar.read")
}
```

プロバイダーがIDトークンに含めていないクレームを取得するには、`fetchUserInfo = true` を設定します。これにより、ログインごとにUserInfoエンドポイントへのリクエストが追加されます。

> クライアントシークレットはソースコードの外や設定ファイルに保存してください。詳細については、[設定ファイルからの構成](server-oidc.md#config-file)を参照してください。
>
{style="tip"}

## ルートをカスタマイズする {id="paths"}

生成されるすべてのパスをカスタマイズできます。`loginUri` および `redirectUri` プロパティは `URLBuilder` ブロックを受け取り、`logout()` および `refresh()` は `path` を受け取ります。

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

`redirectUri` プロパティは、プロバイダーに登録されたリダイレクトURIと一致している必要があります。この値を変更した場合は、登録されているリダイレクトURIも更新してください。

これらのビルダーはいずれもクエリパラメーターをサポートしていません。クエリパラメーターを含むパスはプラグインによって拒否されます。

## セッションでルートを保護する {id="session"}

`provider.session` スキームは、既存のセッションを持つユーザーを認証します。ブロック内では、`call.principal` は `OidcToken.Id` になります。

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

OIDCトークンの代わりにアプリケーション固有のプリンシパルを扱うには、`mapPrincipal()` を使用してスキームをマッピングします。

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

> 詳細については、[トークンをアプリケーションプリンシパルにマッピングする](server-oidc.md#map-principal)を参照してください。
> 
{style="tip"}

## セッションを設定する {id="sessions"}

セッションはデフォルトで有効になっています。クッキー名やセッションストレージを設定するには、`sessions { }` ブロックを使用します。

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

クッキー名のデフォルトは `{PROVIDER_NAME}_SESSION` です。プラグインは開発モード以外では `HttpOnly`、`SameSite=Lax`、`Secure` を設定します。これらの設定を上書きするのは、必要な場合のみにしてください。

トランスポートは常に `SessionTransportType.CookieId` であり、変更できません。ブラウザにはセッションIDのみが送信されます。IDトークン、アクセストークン、リフレッシュトークンはサーバー側の `storage` に保持されます。

セッションストレージのデフォルトは `SessionStorageMemory()` ですが、これはアプリケーションの再起動時にすべてのセッションが失われ、インスタンス間でセッションが共有されません。本番環境にデプロイする前に、永続化ストレージまたは共有ストレージを設定してください。

> セッションの操作に関する詳細については、[セッション](server-sessions.md)を参照してください。
> 
{style="tip"}

## CSRFから保護する {id="csrf"}

プラグインによって生成されるルートは、オリジンチェックによって保護されています。

```kotlin
sessions {
    csrfProtection {
        originMatchesHost()
    }
}
```

この保護はデフォルトで有効になっているため、変更が必要な場合のみこのブロックを設定してください。

`disableCsrfProtection()` 関数を使用してCSRF保護を無効にすることもできます。ただし、ログアウトおよびリフレッシュのルートはセッションクッキーを含むブラウザからの `POST` リクエストを受け入れるため、これらのルートはCSRFから保護された状態を維持する必要があります。

## ユーザーをサインアウトさせる {id="logout"}

ユーザーをサインアウトさせるには、`logout()` 関数を使用します。

```kotlin
oauth {
    clientId = System.getenv("GOOGLE_CLIENT_ID")
    clientSecret = System.getenv("GOOGLE_CLIENT_SECRET")
    logout(
        postLogoutRedirectUri = { path("signed-out") }
    )
}
```

`/oidc/google/logout` への `POST` リクエストはセッションをクリアし、`303 See Other` で応答して、ユーザーをプロバイダーの `end_session_endpoint` にリダイレクトします。

プロバイダーは、ディスカバリドキュメントで `end_session_endpoint` を公開している必要があります。Ktorはルート登録時にこれをチェックするため、このエンドポイントを持たないプロバイダーを使用していると、サインアウト時ではなくアプリケーションの起動時に失敗します。プロバイダーがこのエンドポイントをサポートしていない場合は、`logout()` を呼び出す代わりにセッションを直接クリアしてください。

リダイレクトする代わりに独自のロジックを実行したりカスタムレスポンスを提供したりするには、ハンドラーを渡します。

```kotlin
logout {
    call.respondRedirect("/goodbye")
}
```

サインアウトしても、プロバイダー側でリフレッシュトークンが取り消されるわけではありません。

## セッションの鮮度を保つ（トークンリフレッシュ） {id="refresh"}

IDトークンには有効期限があります。デフォルトでは、プラグインはトークンをリフレッシュしません。トークンが `exp` の値を超えるとセッションはクリアされ、ユーザーは再度サインインする必要があります。

トークンを自動的にリフレッシュするには、リフレッシュ戦略（strategy）を設定します。

```kotlin
sessions {
    tokenRefreshStrategy = OidcTokenRefreshStrategy.Auto(
        beforeExpiry = 30.seconds
    )
}
```

リフレッシュされたトークンは、既存のトークンと同じ `sub` 値を持っている必要があります。そうでない場合、リフレッシュされたトークンは破棄されます。

自動リフレッシュには `OidcTokenRefreshStrategy.Auto` を使用します。カスタムのリフレッシュ動作には `OidcTokenRefreshStrategy.Custom` を使用します。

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

既存のセッションを維持するには `token` を、保存されたセッションを置き換えるには新しい `OidcToken.Id` を、リフレッシュされたトークンが利用できない場合は `null` を返します。コールバックが `null` を返すか例外をスローした場合、セッションは現在のトークンが有効である間は利用可能なまま維持され、期限切れになるとクリアされます。セッションを即座に終了させたい場合は、代わりに[Sessions](server-sessions.md)プラグインを使用してセッションをクリアしてください。

コールバックはセッションスキームで認証されたリクエストごとに実行されるため、処理は軽量に保ってください。時計を直接読み取る代わりに `now` パラメーターを使用することで、リクエスト内のすべての時刻比較で同じ値が使用されるようになります。

`now` パラメーターおよび `claims.expiresAt` は試験的な `kotlin.time.Instant` です。これらを比較する戦略では、プラグインが必要とするオプトインに加えて `@OptIn(ExperimentalTime::class)` が必要です。

オンデマンドでリフレッシュするためのルートを追加することもできます。

```kotlin
oauth {
    clientId = System.getenv("GOOGLE_CLIENT_ID")
    clientSecret = System.getenv("GOOGLE_CLIENT_SECRET")
    refresh()
}
```

`/oidc/google/refresh` への `POST` リクエストは、成功時には `200 OK` で応答し、セッションをリフレッシュできない場合は `401 Unauthorized` で応答します。`401` レスポンスの場合、既存のセッションはトークンが期限切れになるまで変更されません。

### トークンを手動でリフレッシュする {id="manual-refresh"}

スケジュールされたジョブやダウンストリームAPIを呼び出す前のリフレッシュなど、生成されたリフレッシュルートを使用しない場合は、プロバイダーの `refreshToken()` 関数を呼び出します。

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

`OidcTokenRefreshResult` は未加工のトークンレスポンス（`accessToken`、`refreshToken`、`expiresIn`、`tokenType`、`scope`）を保持します。プロバイダーがIDトークンを返さない場合、`idToken` プロパティは null になるため、セッションを保存する前に確認してください。

プロバイダーはリフレッシュ中に以下の例外をスローすることがあります。
* プロバイダーがリクエストを拒否した場合: `ResponseException`
* 返されたトークンの検証に失敗した場合: `OidcTokenRejectedException`
* IDトークンを検証できない場合: `OidcSigningKeyUnavailableException`。詳細については、[サーバー側の検証失敗を処理する](server-oidc-resource-server.md#errors-500)を参照してください。

同じリフレッシュトークンによる並行呼び出しは、プロバイダーへの単一のリクエストを共有します。結果は `tokenRefreshCacheTtl` の間再利用されるため、追加の同期処理は不要です。

> `exp` クレームのないIDトークンは、期限切れとして扱われることもリフレッシュされることもありません。セッションはクッキーが有効である限り有効なままとなります。
>
{style="note"}

## セッションなしでサインインする {id="no-session"}

独自のセッションを管理している場合や独自のトークンを発行している場合は、プラグインのセッションサポートを無効にできます。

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

セッションが無効化されている場合、`onAuthenticated` は必須です。このモードでは、`provider.session`、`logout()`、および `refresh()` 関数は使用できません。

## 複数のプロバイダーを使用する {id="multiple"}

発行者（issuer）ごとに1つのIDプロバイダーを登録します。各プロバイダーは独自のルート、クッキー、認証スキームを持ちます。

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

上記の例では、ログインページは `/oidc/google/login` と `/oidc/github-idp/login` にリンクします。いずれのプロバイダーでも同じルートを認証できるようにするには、両方を共通のプリンシパル型にマッピングし、`authenticateWithAnyOf()` 関数を使用します。

## スコープ付きトークンをリクエストする {id="resource-indicators"}

特定のAPIのアクセストークンをリクエストするには、`resourceIndicators` プロパティ（[RFC 8707](https://www.rfc-editor.org/rfc/rfc8707)）を使用します。

```kotlin
oauth {
    clientId = System.getenv("GOOGLE_CLIENT_ID")
    clientSecret = System.getenv("GOOGLE_CLIENT_SECRET")
    resourceIndicators = listOf("https://api.example.com")
}
```

この値は、APIが[保護対象リソースのメタデータ](server-oidc-resource-server.md#protected-resource)で公開している識別子と一致する必要があります。

## PKCEについて理解する {id="pkce"}

認可コードはユーザーのブラウザを経由して返されるため、管理外のソフトウェアを通過します。同じURLスキーム用に登録された悪意のあるアプリやロギングプロキシなど、他のアプリケーションがコードを取得し、それをトークンと交換しようとする可能性があります。

PKCE（[RFC 7636](https://www.rfc-editor.org/rfc/rfc7636)）は、追加のシークレットなしで認可コードが使用されるのを防ぎます。ユーザーをリダイレクトする前に、Ktorは_verifier（検証コード）_ と呼ばれるランダムなシークレットを生成し、そのSHA-256ハッシュである _challenge（チャレンジ）_ のみをプロバイダーに送信します。その後Ktorがコードを交換する際にverifierを提示し、プロバイダーはそれが保存していたchallengeのハッシュと一致するかどうかを検証します。

verifierは認可リクエスト中にプロバイダーへ送信されず、ブラウザのスクリプトからも読み取ることはできません。Ktorは、プラグインが設定するAES-256-GCM暗号化クッキー内に `state` や `nonce` の値と一緒に保存するため、ブラウザは鍵を持たない暗号文のみを保持します。クッキーの復号には `stateEncryptionKey` が必要です。

KtorはすべてのログインでPKCEを使用します。`codeChallengeMethod` のデフォルトは `CodeChallengeMethod.S256` であり、`S256` のみがサポートされています。カスタムのチャレンジメソッドは拒否されます。verifierはそのクッキーに保存されるため、ログインには[制限時間](#errors-state)があります。

## サインインエラーを処理する {id="errors"}

### ログインの失敗に応答する {id="errors-handler"}

コールバックを完了できない場合、`onAuthenticationFailed` ハンドラーが実行されます。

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

ハンドラーは例外ではなく `AuthenticationFailedCause` を受け取ります。`AuthenticationFailedCause.Error` は、失敗に関する詳細を含む `message` を提供します。

ハンドラーがない場合、失敗したログインは `401 Unauthorized` と空のボディで応答します。ブラウザアプリケーションの場合、ユーザーをログインルートにリダイレクトして新しい認証フローを開始させることができます。

ハンドラーは何らかのレスポンスを生成する必要があります。レスポンスを生成しない場合、Ktorは失敗時に登録されたチャレンジにフォールバックするか、チャレンジが利用できない場合は `401 Unauthorized` で応答します。

トークンエンドポイントが認可コードを `invalid_grant` として拒否した場合（コードの期限が切れているか、すでに使用されている場合に発生します）、フォールバックとしてプロバイダーへのリダイレクトが登録されます。ハンドラーが応答しない場合、ログインフローが最初からやり直されます。

フローの再開は、例えばユーザーがコールバックページをリロードして同じコードを再利用しようとした場合などに役立ちます。ただし、これが繰り返されるリスクがあります。クライアントシークレットが間違っている場合や、システムクロックによってコードが期限切れに見える場合など、すべての認可コードが失敗するような状況では、`invalid_grant` レスポンスが繰り返されてリダイレクトループが発生する可能性があります。

フォールバックのリダイレクトを防ぐには、ハンドラー内で応答を返してください。再試行を1回だけ許可する場合は、再試行がすでに行われたかどうかを追跡します。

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

有効期間の短いクッキーにより、再試行がすでに行われたかどうかが記録されます。2回目の失敗時には再度リダイレクトする代わりにエラーを返します。クッキーはそのエラー時にクリアされ、次のログインに影響しないよう2分後に自動的に期限切れになります。

### ログインの制限時間は10分間 {id="errors-state"}

`state`、`nonce`、およびPKCE verifierは、10分で期限切れになる暗号化されたクッキーに保存されます。これは変更できません。

ログインページを開いたまま離席し、1時間後に戻ってきたユーザーはコールバックで失敗します。また、`stateEncryptionKey` を設定していない限り、ログインの進行中にアプリケーションが再起動した場合も同様に失敗します。

```kotlin
oauth {
    clientId = System.getenv("GOOGLE_CLIENT_ID")
    clientSecret = System.getenv("GOOGLE_CLIENT_SECRET")
    stateEncryptionKey = OidcStateEncryptionKey.of(stateKey)
}
```

キーは正確に32バイトである必要があります。明示的なキーがない場合、プラグインはプロセスごとに新しいキーを生成します。その結果、アプリケーションの再起動後に進行中のログインは失敗し、ロードバランサー背後にあるインスタンス間で継続することもできません。すでに進行中のログインフローを無効化せずにキーを変更するには、`OidcStateEncryptionKey.rotating(current, previous)` を使用できます。

期限切れのログインと偽造されたコールバックは同じ失敗を生成するため、ハンドラー側で両者を区別することはできません。これが、デフォルトの動作がログインルートへのリダイレクトになっている理由です。

### 認証失敗の原因 {id="errors-causes"}

| 原因                                   | 主な理由                                                                        |
|----------------------------------------|---------------------------------------------------------------------------------|
| プロバイダーが `error=` を返した        | ユーザーが同意を拒否した                                                        |
| stateクッキーが見つからない、または期限切れ | 10分の制限時間が経過した、または `stateEncryptionKey` なしで再起動した         |
| stateクッキーを復号できない             | 偽造されたコールバック、またはキーがローテーションされた                         |
| `iss` の不一致または欠落                | プロバイダー間の取り違え（[RFC 9207](https://www.rfc-editor.org/rfc/rfc9207)） |
| `nonce` の不一致                       | リプレイされたIDトークン                                                        |
| `at_hash` の不一致                     | IDトークンがアクセストークンと一致しない                                        |
| レスポンスに `id_token` が含まれていない| プロバイダーがOIDCフローを実行していない                                        |
| IDトークンの検証に失敗した              | 署名、issuer、audience、`exp`、`iat`、`azp`、または `sub`                       |
| トークンエンドポイントがエラーを返した  | 期限切れまたは再利用された認可コード                                            |

### プロバイダーの可用性エラーを処理する {id="errors-500"}

一部の障害は `onAuthenticationFailed` に到達せず、代わりに `500 Internal Server Error` として現れます。詳細については、[サーバー側の検証失敗を処理する](server-oidc-resource-server.md#errors-500)を参照してください。

これは、自動トークンリフレッシュ中に発生することがあります。`OidcTokenRefreshStrategy.Auto` を使用している場合、通常のリクエストを処理している最中にリフレッシュが実行されます。そのため、プロバイダーが利用できない場合、リクエストは `500` レスポンスで失敗する可能性があります。

セッションがどうなるかは、リフレッシュが失敗した理由によって異なります。

| 失敗内容                                        | セッション                                   | 結果                                                              |
|-------------------------------------------------|----------------------------------------------|-------------------------------------------------------------------|
| リフレッシュされたトークンが無効                | クリアされる                                 | `401` となりクッキーが削除される。セッションの回復は不可能         |
| プロバイダーに接続できない、またはエラーを返した | すでに期限切れでない限り維持される           | 例外が伝播するため `500`                                          |
| レスポンスにIDトークンがない、または `sub` が変更された | まだ有効な間は維持され、期限切れになるとクリア | 古いトークンが期限切れになるまでは動作する                        |

セッションがクリアされた後、次の保護されたリクエストは未認証となり、ユーザーは再度サインインする必要があります。

> ディスカバリ、セッションセキュリティのデフォルト設定、およびテストの詳細については、[OpenID Connect](server-oidc.md)を参照してください。
> 
> APIでのトークン検証については、[OpenID Connectリソースサーバー](server-oidc-resource-server.md)を参照してください。
> 
> セッションストレージとクッキーの設定については、[セッション](server-sessions.md)を参照してください。
> 
{style="tip"}