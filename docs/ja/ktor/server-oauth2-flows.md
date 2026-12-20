[//]: # (title: OAuth 2.0 フロー)

<show-structure for="chapter" depth="2"/>
<primary-label ref="experimental"/>

<var name="artifact_name" value="ktor-server-auth"/>

<tldr>
<p>
<b>必要な依存関係</b>: <code>io.ktor:%artifact_name%</code>, <code>io.ktor:ktor-server-sessions</code>
</p>
</tldr>

<link-summary>
型付きOAuth 2.0フローは、独自のログインおよびコールバックルートをインストールし、型付きセッションを通じてユーザーのサインイン状態を維持できます。
</link-summary>

Ktorは、[型安全な認証スキームAPI](server-typed-auth.md)の一部として2つの型付きOAuth 2.0フローを提供します:

* `oauth2Session` はユーザーをサインインさせ、セッションを保存し、アプリケーションのルートを保護するためのスキームを提供します。特別な理由がない限り、こちらを使用してください。
* `oauth2` はユーザーをサインインさせ、コールバックでトークンを渡します。後続のルートは保護しません。

フローは `authenticateWith()` に渡すスキームではありません。ルーティングに `install()` する値であり、ログインルートとコールバックルートを自動的に作成します。

<note>
    <p>
        型安全な認証スキームAPIは実験的（experimental）です。いつでも廃止または変更される可能性があります。
        オプトインが必要です。詳細については、
        <a href="server-typed-auth.md#prerequisites">型安全な認証のドキュメント</a>を参照してください。
    </p>
</note>

> このトピックでは型付きAPIを扱います。従来の `oauth` プロバイダーについては、[OAuth](server-oauth.md)を参照してください。
>
{style="note"}

## フローの仕組み {id="flow"}

1. ユーザーがログインパスにアクセスします。KtorはユーザーをOAuthプロバイダーにリダイレクトします。
2. ユーザーがプロバイダーで要求された権限を承認します。
3. プロバイダーが認可コード（authorization code）を伴ってコールバックパスにリダイレクトします。
4. Ktorがコードをアクセストークンと交換します。
5. `oauth2Session` の場合、Ktorはセッションを保存してプリンシパルを解決し、その後コールバックハンドラーを実行します。

## oauth2Session でユーザーをサインインさせる {id="oauth2-session"}

フローはプロバイダーのトークンエンドポイントを呼び出すために [HttpClient](client-create-and-configure.md) を必要とするため、`io.ktor:ktor-client-cio` などのクライアントエンジン依存関係も追加してください。

ルートが処理するプリンシパルと、呼び出し元のためにKtorが保存するセッションの2つの型を宣言します。

```kotlin
data class User(val id: String, val email: String)
data class UserSession(val accessToken: String)
```

次にフローを作成します。型引数の順序に注意してください。プリンシパルが先で、セッションが2番目です。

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

`sessions` ブロックには2つの役割があります:

* `sessionCreator` は、トークンレスポンスを保存したいセッションに変換します。トークン交換の直後に1回実行されます。
* `validate` は、保存されたセッションをプリンシパルに変換します。保護されたルートへのリクエストごとに実行されます。

両方とも必須です。

フローをインストールし、`flow.session` でルートを保護します:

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

`install()` はログインルートを作成し、コールバックルートを作成し、セッションスキーム用の [Sessions](server-sessions.md) プラグインをインストールします。自分で `Sessions` をインストールする必要はありません。

保護されたルート内では、`call.principal` が `User` となり、`call.session` が `UserSession` となります。セッションで実行できるすべての操作については、[型安全なセッション認証](server-typed-session-auth.md)を参照してください。

## 保護されたルートはリダイレクトしない {id="redirects"}

フローが自動的に作成するルート（ログインパスおよびコールバックパス）は、未認証の訪問者をOAuthプロバイダーにリダイレクトします。一方、`authenticateWith(flow.session)` で保護されたルートは**リダイレクトしません**。有効なセッションがないリクエストには `401 Unauthorized` が返されます。

ユーザーをプロバイダーに誘導する方法は2つあります:

* サインインページから `loginPath` にリンクする。
* セッションが存在しない場合に独自にリダイレクトする:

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

## サインインの失敗を処理する {id="errors"}

2つのハンドラーが、サインインが失敗する2通りの状況をカバーします。

フローの `onUnauthorized` は、ユーザーが同意を拒否した場合、トークン交換に失敗した場合、`sessionCreator` または `validate` が `null` を返した場合などのOAuthエラーを処理します:

```kotlin
val googleAuth = oauth2Session<User, UserSession>("google") {
    // ...
    onUnauthorized = { cause ->
        call.respondRedirect("/login?error=${cause}")
    }
}
```

## 複数のプロバイダーを使用する {id="provider-lookup"}

リクエストごとにプロバイダーを選択するには、`settings` の代わりに `providerLookup` を設定します。このブロックはルーティングコンテキストで実行されるため、パス、クエリパラメータ、またはヘッダーを読み取ることができます:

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

`settings` または `providerLookup` のいずれか一方のみを設定してください（両方は設定できません）。

## セッションなしでサインインする {id="oauth2"}

サインイン後に独自のJWTを発行する場合など、Ktorで後続のルートを保護する必要がない場合は `oauth2` を使用します。コールバックハンドラーはトークンレスポンスを受け取ります:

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

ここには `flow.session` が存在しないため、`authenticateWith()` に渡すものはありません。[`jwt`](server-jwt.md) などの別のスキームでルートを保護してください。

## セキュリティに関する注意事項 {id="security"}

* `clientSecret` をソース管理に含めないようにしてください。環境変数または[設定ファイル](server-configuration-file.topic)から読み取ります。
* コールバックは新しく生成されたセッションIDの下にセッションを保存し、コールバックリクエストとともに届いたセッションIDはすべて破棄します。これによりセッション固定攻撃（Session Fixation）を防止します。
* デフォルトのセッショントランスポートはセッションデータをサーバー上に保持し、IDのみをクライアントに送信します。値渡し（by-value）のトランスポートに切り替える場合は、トランスフォーマーを追加してください。[トランスポートの選択](server-typed-session-auth.md#transport)を参照してください。

## 次のステップ {id="next"}

* [型安全な認証](server-typed-auth.md)では、ロール、オプションの認証、およびAPIのその他の機能について説明しています。
* [型安全なセッション認証](server-typed-session-auth.md)では、セッション、トランスポート、およびユーザーのサインアウトについて説明しています。
* [OpenID Connect](server-oidc.md)では、OpenID Connect発行者（issuer）URLからこれらのフローを自動的に構成します。