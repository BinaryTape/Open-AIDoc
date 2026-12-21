[//]: # (title: OAuth)

<show-structure for="chapter" depth="2"/>
<primary-label ref="server-plugin"/>

<var name="plugin_name" value="OAuth"/>
<var name="artifact_name" value="ktor-server-auth"/>
<var name="ktor_version_catalog_name" value="ktorLibs.server.auth"/>

<tldr>
<p>
<b>必須の依存関係</b>: <code>io.ktor:%artifact_name%</code>
</p>
<var name="example_name" value="auth-oauth-google"/>

<p>
    <b>コード例</b>:
    <a href="https://github.com/ktorio/ktor-documentation/tree/main/codeSnippets/snippets/%example_name%">
        %example_name%
    </a>
</p>

<p>
    <b><Links href="server-native.md" summary="Ktor supports Kotlin/Native and allows you to run a server without an additional runtime or virtual machine.">Native サーバー</Links>のサポート</b>: ✅
</p>

</tldr>

[OAuth](https://oauth.net/) は、アクセスの委譲（access delegation）のためのオープンスタンダードです。OAuth を使用すると、Google、Facebook、Twitter などの外部プロバイダーを利用してアプリケーションのユーザーを認可できます。

`oauth` プロバイダーは認可コードフロー（authorization code flow）をサポートしています。OAuth のパラメータを1箇所で設定するだけで、Ktor が必要なパラメータを付与して指定された認可サーバーへ自動的にリクエストを送信します。

> Ktor における認証と認可に関する一般的な情報については、[Ktor Server での認証と認可](server-auth.md)セクションを参照してください。

> Ktor は型付けされた OAuth 2.0 フローも提供しています。名前付きプロバイダーを設定する代わりに、フローの値を作成してインストールするだけで、Ktor がログインおよびコールバック用のルートを自動的に作成します。また、`oauth2Session` フローを使用すると、サインイン後にアプリケーションのルートを保護するためのスキームも利用できます。詳細は [OAuth 2.0 フロー](server-oauth2-flows.md)を参照してください。
>
{style="tip"}

> プロバイダーが OpenID Connect をサポートしている場合は、`Oidc` プラグインを使用するとさらに便利です。プロバイダーのディスカバリードキュメントを読み込むため、認可エンドポイント、トークンエンドポイント、JWKS エンドポイントの代わりに発行者（issuer）の URL を設定するだけで済み、PKCE、ID トークンの検証、セッション、ログアウトが自動的に処理されます。詳細は [OpenID Connect](server-oidc.md) を参照してください。
>
{style="tip"}

## 依存関係の追加 {id="add_dependencies"}

<p>
    <code>%plugin_name%</code> を使用するには、ビルドスクリプトに <code>%artifact_name%</code> アーティファクトを追加します。
</p>

<Tabs group="languages">
    <TabItem title="Gradle (Kotlin)" group-key="kotlin">
        <code-block lang="Kotlin" code="            implementation(%ktor_version_catalog_name%)"/>
        <note>
            上記のコードスニペットでは、Ktor の依存関係を指定するために <a href="server-dependencies.topic#using-version-catalog">Ktor バージョンカタログ</a> を使用しています。
        </note>
    </TabItem>
    <TabItem title="Gradle (Groovy)" group-key="groovy">
        <code-block lang="Groovy" code="            implementation %ktor_version_catalog_name%"/>
        <note>
            上記のコードスニペットでは、Ktor の依存関係を指定するために <a href="server-dependencies.topic#using-version-catalog">Ktor バージョンカタログ</a> を使用しています。
        </note>
    </TabItem>
    <TabItem title="Maven" group-key="maven">
        <code-block lang="XML" code="            &lt;dependency&gt;&#10;                &lt;groupId&gt;io.ktor&lt;/groupId&gt;&#10;                &lt;artifactId&gt;%artifact_name%-jvm&lt;/artifactId&gt;&#10;                &lt;version&gt;${ktor_version}&lt;/version&gt;&#10;            &lt;/dependency&gt;"/>
    </TabItem>
</Tabs>

## Sessions プラグインのインストール {id="install-the-sessions-plugin"}

クライアントが保護されたリソースにアクセスするたびに認可を要求するのを避けるため、認可成功時にアクセストークンをセッションに保存できます。
その後、保護されたルートのハンドラー内で現在のセッションからアクセストークンを取得し、それを使用してリソースをリクエストできます。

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

## OAuth 認可フロー {id="flow"}

Ktor アプリケーションにおける OAuth 認可フローは次のようになります。

1. ユーザーが Ktor アプリケーションのログインページを開きます。
2. Ktor は特定のプロバイダーの認可ページへの自動リダイレクトを行い、必要な[パラメータ](#configure-oauth-provider)を渡します。
    * 選択したプロバイダーの API にアクセスするために使用されるクライアント ID。
    * 認可完了後に開かれる Ktor アプリケーションのページを指定するコールバック（リダイレクト）URL。
    * Ktor アプリケーションが必要とするサードパーティリソースのスコープ。
    * アクセストークンを取得するために使用されるグラントタイプ（Authorization Code）。
    * CSRF 攻撃の緩和およびユーザーのリダイレクトに使用される `state` パラメータ。
    * 特定のプロバイダーに固有のオプションパラメータ。
3. 認可ページには、Ktor アプリケーションが必要とするパーミッションレベルを示す同意画面が表示されます。これらのパーミッションは、[ステップ 2: OAuth プロバイダーの設定](#configure-oauth-provider)で設定した指定スコープによって決まります。
4. ユーザーが要求されたパーミッションを承認すると、認可サーバーは指定されたリダイレクト URL にリダイレクトし、認可コードを送信します。
5. Ktor は、以下のパラメータを含めて指定されたアクセストークン URL に対して自動的にもう一度リクエストを送信します。
    * 認可コード。
    * クライアント ID とクライアントシークレット。

   認可サーバーはアクセストークンを返して応答します。
6. これにより、クライアントはこのトークンを使用して選択したプロバイダーの必要なサービスにリクエストを送信できるようになります。多くの場合、トークンは `Bearer` スキームを使用して `Authorization` ヘッダーで送信されます。
7. サービスはトークンを検証し、そのスコープを認可に使用して、要求されたデータを返します。

## OAuth のインストール {id="install"}

`oauth` 認証プロバイダーをインストールするには、`install` ブロック内で [oauth](https://api.ktor.io/ktor-server-auth/io.ktor.server.auth/oauth.html) 関数を呼び出します。オプションで[プロバイダー名を指定](server-auth.md#provider-name)することもできます。
例えば、"auth-oauth-google" という名前で `oauth` プロバイダーをインストールする場合は以下のようになります。

```kotlin
import io.ktor.server.application.*
import io.ktor.server.auth.*

fun Application.main(
    httpClient: HttpClient = applicationHttpClient
) {
    install(Authentication) {
        oauth("auth-oauth-google") {
            // OAuth 認証を設定
            urlProvider = { "http://localhost:8080/callback" }
            client = httpClient
        }
    }
}
```

## OAuth の設定 {id="configure-oauth"}

このセクションでは、Google を使用してアプリケーションのユーザーを認可するための `oauth` プロバイダーの設定方法を説明します。
実行可能な完全なサンプルについては、[auth-oauth-google](https://github.com/ktorio/ktor-documentation/tree/main/codeSnippets/snippets/auth-oauth-google) を参照してください。

### 前提条件: 認可クレデンシャルの作成 {id="authorization-credentials"}

Google API にアクセスするには、Google Cloud Console で認可クレデンシャルを作成する必要があります。

1. Google Cloud Console の [認証情報](https://console.cloud.google.com/apis/credentials) ページを開きます。
2. **認証情報を作成** をクリックし、`OAuth クライアント ID` を選択します。
3. ドロップダウンから `ウェブ アプリケーション` を選択します。
4. 以下の設定を指定します。
    * **承認済みの JavaScript 生成元**: `http://localhost:8080`
    * **承認済みのリダイレクト URI**: `http://localhost:8080/callback`
      Ktor では、認可完了時に開かれるリダイレクトルートを指定するために [urlProvider](#configure-oauth-provider) プロパティが使用されます。

5. **作成** をクリックします。
6. 表示されたダイアログで、作成されたクライアント ID とクライアントシークレットをコピーします。これらは `oauth` プロバイダーの設定で使用します。

### ステップ 1: HTTP クライアントの作成 {id="create-http-client"}

`oauth` プロバイダーを設定する前に、サーバーが OAuth サーバーにリクエストを送信するために使用する [HttpClient](client-create-and-configure.md) を作成する必要があります。[API へのリクエスト後](#request-api)に受信した JSON データをデシリアライズするには、JSON シリアライザーを備えた [ContentNegotiation](client-serialization.md) クライアントプラグインが必要です。

```kotlin
val applicationHttpClient = HttpClient(CIO) {
    install(ContentNegotiation) {
        json(Json {
            ignoreUnknownKeys = true
        })
    }
}
```

サーバーの[テスト](server-testing.md)で別のクライアントインスタンスを作成できるように、クライアントインスタンスは `main` [モジュール関数](server-modules.md)に渡されます。

```kotlin
fun Application.main(
    httpClient: HttpClient = applicationHttpClient
) {
}
```

### ステップ 2: OAuth プロバイダーの設定 {id="configure-oauth-provider"}

以下のコードスニペットは、`auth-oauth-google` という名前で `oauth` プロバイダーを作成および設定する方法を示しています。
固定の OAuth 設定を持つプロバイダーには、`settings` プロパティを使用します。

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
        // OAuth 認証を設定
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
                    // 新しい state とリダイレクト URL を保存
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

* `urlProvider` は、認可が完了したときに呼び出される[リダイレクトルート](#redirect-route)を指定します。
  > このルートが [**承認済みのリダイレクト URI**](#authorization-credentials) のリストに追加されていることを確認してください。
* `settings` プロパティは、プロバイダーの静的な OAuth 設定を指定します。これらの設定は [OAuthServerSettings](https://api.ktor.io/ktor-server-auth/io.ktor.server.auth/-o-auth-server-settings/index.html) クラスによって表され、Ktor が OAuth サーバーに対して自動リクエストを送信できるようにします。静的なプロバイダー設定の場合は、`providerLookup` よりも `settings` を優先して使用してください。これにより、Ktor は生成される [OpenAPI 仕様](openapi-spec-generation.md)のメタデータを推論できるようにもなります。
* `fallback` プロパティは、リダイレクトまたはカスタムレスポンスで応答することにより、OAuth フローのエラーを処理します。
* `client` プロパティは、Ktor が OAuth サーバーへのリクエスト送信に使用する [HttpClient](#create-http-client) を指定します。

> 特定の呼び出しに対して動的に OAuth 設定を解決するための `providerLookup` プロパティも引き続きサポートされています。テナント固有のクレデンシャルやエンドポイントなど、プロバイダーの設定がリクエストデータに依存する場合に使用してください。

### ステップ 3: ログインルートの追加 {id="login-route"}

`oauth` プロバイダーを設定したら、`oauth` プロバイダーの名前を受け取る `authenticate` 関数の内部に[保護されたログインルートを作成](server-auth.md#authenticate-route)する必要があります。Ktor がこのルートへのリクエストを受信すると、[settings](#configure-oauth-provider) で定義された `authorizeUrl` へ自動的にリダイレクトされます。

```kotlin
routing {
    authenticate("auth-oauth-google") {
        get("/login") {
            // 'authorizeUrl' に自動的にリダイレクト
        }
    }
}
```

ユーザーには、Ktor アプリケーションが必要とするパーミッションレベルを示す認可ページが表示されます。これらのパーミッションは、[settings](#configure-oauth-provider) で指定された `defaultScopes` に依存します。

### ステップ 4: リダイレクトルートの追加 {id="redirect-route"}

ログインルートとは別に、[ステップ 2: OAuth プロバイダーの設定](#configure-oauth-provider)で指定した `urlProvider` 用のリダイレクトルートを作成する必要があります。

このルート内では、`call.principal` 関数を使用して [OAuthAccessTokenResponse](https://api.ktor.io/ktor-server-auth/io.ktor.server.auth/-o-auth-access-token-response/index.html) オブジェクトを取得できます。`OAuthAccessTokenResponse` を使用すると、トークンや OAuth サーバーから返されたその他のパラメータにアクセスできます。

```kotlin
    routing {
        authenticate("auth-oauth-google") {
            get("/login") {
                // 'authorizeUrl' に自動的にリダイレクト
            }

            get("/callback") {
                val currentPrincipal:
                    OAuthAccessTokenResponse.OAuth2? =
                        call.principal()
                // 認可前に URL が見つからなかった場合は home にリダイレクト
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

この例では、トークンを受信した後に以下のアクションが実行されます。

* トークンが [Session](server-sessions.md) に保存され、他のルート内からそのコンテンツにアクセスできるようになります。
* ユーザーは、Google API へのリクエストが行われる次のルートにリダイレクトされます。
* リクエストされたルートが見つからない場合、ユーザーは `/home` ルートにリダイレクトされます。

### ステップ 5: API へのリクエスト送信 {id="request-api"}

[リダイレクトルート](#redirect-route)内でトークンを受信してセッションに保存したら、このトークンを使用して外部 API へのリクエストを送信できます。以下のコードスニペットは、[HttpClient](#create-http-client) を使用してそのようなリクエストを送信し、`Authorization` ヘッダーにこのトークンを含めて送信することでユーザー情報を取得する方法を示しています。

リクエストを送信してレスポンスボディを返す `getPersonalGreeting` という新しい関数を作成します。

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

その後、ユーザー情報を取得するために `get` ルート内でこの関数を呼び出すことができます。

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

実行可能な完全なサンプルについては、[auth-oauth-google](https://github.com/ktorio/ktor-documentation/tree/main/codeSnippets/snippets/auth-oauth-google) を参照してください。