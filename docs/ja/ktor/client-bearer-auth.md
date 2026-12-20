[//]: # (title: Ktor Client における Bearer 認証)

<show-structure for="chapter" depth="3"/>

<tldr>
<p>
<b>必要な依存関係</b>: <code>io.ktor:ktor-client-auth</code>
</p>
<var name="example_name" value="client-auth-oauth-google"/>

<p>
    <b>コード例</b>:
    <a href="https://github.com/ktorio/ktor-documentation/tree/main/codeSnippets/snippets/%example_name%">
        %example_name%
    </a>
</p>

</tldr>

Bearer 認証では、_bearer token_（ベアラートークン）と呼ばれるセキュリティトークンを使用します。これらのトークンは、Google、Facebook、X などの外部プロバイダーを通じてユーザーを認可するための OAuth 2.0 フローで一般的に使用されます。

OAuth プロセスの詳細については、[Ktor サーバーのドキュメントの OAuth 認可フローセクション](server-oauth.md#flow)を参照してください。

> サーバー側では、Ktor は Bearer 認証を処理するための [Authentication](server-bearer-auth.md) プラグインを提供しています。

## 依存関係の追加 {id="add_dependencies"}

認証を有効にするには、ビルドスクリプトに `ktor-client-auth` アーティファクトを含めます。

<var name="artifact_name" value="ktor-client-auth"/>
<var name="ktor_version_catalog_name" value="ktorLibs.client.auth"/>

<Tabs group="languages">
    <TabItem title="Gradle (Kotlin)" group-key="kotlin">
        <code-block lang="Kotlin" code="            implementation(%ktor_version_catalog_name%)"/>
        <note>
            上記のコードスニペットでは、Ktor の依存関係を指定するために <a href="server-dependencies.topic#using-version-catalog">
            Ktor バージョンカタログ</a> を使用しています。
        </note>
    </TabItem>
    <TabItem title="Gradle (Groovy)" group-key="groovy">
        <code-block lang="Groovy" code="            implementation %ktor_version_catalog_name%"/>
        <note>
            上記のコードスニペットでは、Ktor の依存関係を指定するために <a href="server-dependencies.topic#using-version-catalog">
            Ktor バージョンカタログ</a> を使用しています。
        </note>
    </TabItem>
    <TabItem title="Maven" group-key="maven">
        <code-block lang="XML" code="            &lt;dependency&gt;&#10;                &lt;groupId&gt;io.ktor&lt;/groupId&gt;&#10;                &lt;artifactId&gt;%artifact_name%-jvm&lt;/artifactId&gt;&#10;                &lt;version&gt;${ktor_version}&lt;/version&gt;&#10;            &lt;/dependency&gt;"/>
    </TabItem>
</Tabs>

<tip>
    Ktor クライアントに必要なアーティファクトの詳細については、<Links href="client-dependencies.md" summary="Learn how to add client dependencies to an existing project.">クライアント依存関係の追加</Links> を参照してください。
</tip>

## Bearer 認証の設定 {id="configure"}

Ktor クライアントを使用すると、`Bearer` スキームを使用して `Authorization` ヘッダーでトークンを送信できます。また、トークンの有効期限が切れたときにトークンをリフレッシュするロジックを定義することもできます。

Bearer 認証を設定するには、`Auth` プラグインをインストールし、`bearer` プロバイダーを設定します。

```kotlin
import io.ktor.client.*
import io.ktor.client.engine.cio.*
import io.ktor.client.plugins.auth.*
//...
val client = HttpClient(CIO) {
   install(Auth) {
      bearer {
         // Configure bearer authentication
      }
   }
}
```

### トークンの読み込み {id="load-tokens"}

`loadTokens {}` コールバックを使用して、初期のアクセストークンおよびリフレッシュトークンを提供します。通常、このコールバックはローカルストレージからキャッシュされたトークンを読み込み、それらを `BearerTokens` インスタンスとして返します。

```kotlin
install(Auth) {
   bearer {
       loadTokens {
           // Load tokens from a local storage and return them as the 'BearerTokens' instance
           BearerTokens("abc123", "xyz111")
       }
   }
}
```

この例では、クライアントは `Authorization` ヘッダーで `abc123` アクセストークンを送信します。

```HTTP
GET http://localhost:8080/
Authorization: Bearer abc123
```

### トークンのリフレッシュ {id="refresh-tokens"}

`refreshTokens {}` コールバックを使用して、現在のアクセストークンが無効になったときにクライアントが新しいトークンを取得する方法を定義します。

```kotlin
install(Auth) {
   bearer {
       // Load tokens ...
       refreshTokens { // this: RefreshTokensParams
           // Refresh tokens and return them as the 'BearerTokens' instance
           BearerTokens("def456", "xyz111")
       }
   }
}
```
   
リフレッシュプロセスは次のように動作します。
   
1. クライアントが無効なアクセストークンを使用して保護されたリソースにリクエストを送信します。
2. リソースサーバーが `401 Unauthorized` レスポンスを返します。
3. クライアントが自動的に `refreshTokens {}` コールバックを呼び出し、新しいトークンを取得します。
4. クライアントが新しいトークンを使用して保護されたリソースへのリクエストを再試行します。

複数のリクエストが同時に `401 Unauthorized` で失敗した場合、クライアントはトークンのリフレッシュを一度だけ実行します。`401` レスポンスを受信した最初のリクエストが `refreshTokens {}` コールバックをトリガーします。他のリクエストはリフレッシュ操作が完了するのを待機し、その後新しいトークンで再試行されます。

> [複数のプロバイダー](client-auth.md#realm)がインストールされている場合、レスポンスに `WWW-Authenticate` ヘッダーが含まれている必要があります。
> クライアントに認証プロバイダーが1つだけインストールされている場合、Ktor は `WWW-Authenticate` ヘッダーが見つからない場合や異なるスキームを指定している場合でも、`401 Unauthorized` レスポンスに対してそのプロバイダーを試行します。
>
{style="tip"}

### 401 を待たずに認証情報を送信 {id="send-credentials-without-waiting-for-401"}

デフォルトでは、クライアントは `401 Unauthorized` レスポンスを受信した後にのみ認証情報を送信します。

`sendWithoutRequest {}` コールバック関数を使用すると、この動作をオーバーライドできます。このコールバックは、クライアントがリクエストを送信する前に認証情報を付加すべきかどうかを決定します。

例えば、以下の設定では、Google API にアクセスする際に常にトークンを送信します。

```kotlin
install(Auth) {
   bearer {
       // Load and refresh tokens ...
       sendWithoutRequest { request ->
           request.url.host == "www.googleapis.com"
       }
   }
}
```

### トークンのキャッシュ {id="cache-tokens"}

`cacheTokens` プロパティを使用して、リクエスト間で Bearer トークンをキャッシュするかどうかを制御します。

キャッシュが無効になっている場合、クライアントはリクエストごとに `loadTokens {}` 関数を呼び出します。
   
```kotlin
install(Auth) {
    bearer {
        cacheTokens = false   // Reloads tokens for every request
        loadTokens {
            loadDynamicTokens()
        }
    }
}
```

キャッシュを無効にすることは、トークンが頻繁に変更される場合に役立ちます。
   
> プログラムによってキャッシュされた認証情報をクリアする詳細については、一般的な[トークンのキャッシュとキャッシュ制御](client-auth.md#token-caching)のドキュメントを参照してください。
> 
{style="tip"}

## 例: Bearer 認証を使用した Google API へのアクセス {id="example-oauth-google"}

この例では、認証と認可に [OAuth 2.0 プロトコル](https://developers.google.com/identity/protocols/oauth2)を使用する Google API で Bearer 認証を使用する方法を説明します。

サンプルアプリケーションの [client-auth-oauth-google](https://github.com/ktorio/ktor-documentation/tree/main/codeSnippets/snippets/client-auth-oauth-google) は、ユーザーの Google プロファイル情報を取得します。

### クライアント認証情報の取得 {id="google-client-credentials"}

Google API にアクセスするには、まず OAuth クライアント認証情報を取得する必要があります。

1. Google アカウントを作成するか、ログインします。
2. [Google Cloud Console](https://console.cloud.google.com/apis/credentials) を開きます。
3. `Android` アプリケーションタイプで `OAuth クライアント ID` を作成します。このクライアント ID を使用して[認可グラント](#step1)を取得します。

### OAuth 認可フロー {id="oauth-flow"}

OAuth 認可フローは以下のステップで構成されます。

1. クライアントがリソースオーナーに[認可リクエスト](#step1)を送信します。
2. リソースオーナーが[認可コードを返します](#step2)。
3. クライアントが認可サーバーに[認可コードを送信します](#step3)。
4. 認可サーバーが[アクセストークンとリフレッシュトークンを返します](#step4)。
5. クライアントが[アクセストークンを使用してリソースサーバーにリクエストを送信します](#step5)。
6. リソースサーバーが[保護されたリソースを返します](#step6)。
7. アクセストークンの有効期限が切れた後、クライアントが[期限切れのトークンでリクエストを送信します](#step7)。
8. リソースサーバーが [401 Unauthorized で応答します](#step8)。
9. クライアントが認可サーバーに[リフレッシュトークンを送信します](#step9)。
10. 認可サーバーが[新しいアクセストークンとリフレッシュトークンを返します](#step10)。
11. クライアントが[新しいアクセストークンを使用してリソースサーバーに新しいリクエストを送信します](#step11)。
12. リソースサーバーが[保護されたリソースを返します](#step12)。

以降のセクションでは、Ktor クライアントが各ステップをどのように実装するかを説明します。

#### 認可リクエスト {id="step1"}

まず、必要な権限を要求するために使用される認可 URL を構築します。これは、必要なクエリパラメータを追加することで行います。

```kotlin
val authorizationUrlQuery = parameters {
    append("client_id", System.getenv("GOOGLE_CLIENT_ID"))
    append("scope", "https://www.googleapis.com/auth/userinfo.profile")
    append("response_type", "code")
    append("redirect_uri", "http://127.0.0.1:8080")
    append("access_type", "offline")
}.formUrlEncode()
println("https://accounts.google.com/o/oauth2/auth?$authorizationUrlQuery")
println("Open a link above, get the authorization code, insert it below, and press Enter.")
```

- `client_id`: Google API へのアクセスに使用される [OAuth クライアント ID](#google-client-credentials)。
- `scope`: アプリケーションによって要求される権限。この場合は、ユーザーのプロファイルに関する情報です。
- `response_type`: アクセストークンを取得するために使用されるグラントタイプ。認可コードを取得するために `"code"` に設定します。
- `redirect_uri`: `http://127.0.0.1:8080` という値は、認可コードを取得するために _Loopback IP address_（ループバック IP アドレス）フローが使用されることを示します。
   > この URL を使用して認可コードを受信するには、アプリケーションがローカル Web サーバーでリッスンしている必要があります。
   > たとえば、[Ktor サーバー](server-create-and-configure.topic)を使用してクエリパラメータとして認可コードを取得できます。
- `access_type`: ユーザーがブラウザにいない場合でもアプリケーションがアクセストークンをリフレッシュできるように、`offline` に設定します。

#### 認可グラント（コード） {id="step2"}

アクセスを許可した後、ブラウザは認可コードを返します。そのコードをコピーして変数に保存します。

```kotlin
val authorizationCode = readln()
```

#### 認可コードとトークンの交換 {id="step3"}

次に、認可コードをトークンと交換します。これを行うには、クライアントを作成し、JSON シリアライザーを指定して [`ContentNegotiation`](client-serialization.md) プラグインをインストールします。

```kotlin
val client = HttpClient(CIO) {
    install(ContentNegotiation) {
        json()
    }
}
```

このシリアライザーは、Google OAuth トークンエンドポイントから受信したトークンをデシリアライズするために必要です。

作成したクライアントを使用して、認可コードおよびその他の必要なオプションを[フォームパラメータ](client-requests.md#form_parameters)としてトークンエンドポイントに渡します。

```kotlin
val tokenInfo: TokenInfo = client.submitForm(
    url = "https://accounts.google.com/o/oauth2/token",
    formParameters = parameters {
        append("grant_type", "authorization_code")
        append("code", authorizationCode)
        append("client_id", System.getenv("GOOGLE_CLIENT_ID"))
        append("client_secret", System.getenv("GOOGLE_CLIENT_SECRET"))
        append("redirect_uri", "http://127.0.0.1:8080")
    }
).body()
```

トークンエンドポイントは、クライアントが `TokenInfo` インスタンスにデシリアライズする JSON レスポンスを返します。`TokenInfo` クラスは次のようになります。

```kotlin
import kotlinx.serialization.*

@Serializable
data class TokenInfo(
    @SerialName("access_token") val accessToken: String,
    @SerialName("expires_in") val expiresIn: Int,
    @SerialName("refresh_token") val refreshToken: String? = null,
    val scope: String,
    @SerialName("token_type") val tokenType: String,
    @SerialName("id_token") val idToken: String,
)
```

#### トークンの保存 {id="step4"}

トークンを受信したら、`loadTokens {}` および `refreshTokens {}` コールバックに提供できるように保存します。この例では、ストレージは `BearerTokens` の可変リスト（mutable list）です。

```kotlin
        val bearerTokenStorage = mutableListOf<BearerTokens>()

        bearerTokenStorage.add(BearerTokens(tokenInfo.accessToken, tokenInfo.refreshToken!!))
```

> トークンストレージはクライアントの設定内で使用されるため、[クライアントの初期化](#step3)の前に作成してください。
>
{style="note"}

#### 有効なトークンを使用したリクエストの送信 {id="step5"}

有効なトークンが利用可能になったので、クライアントは保護された Google API にリクエストを送信してユーザー情報を取得できます。

その前に、Bearer 認証を使用するようにクライアントを設定します。

```kotlin
        val client = HttpClient(CIO) {
            install(ContentNegotiation) {
                json()
            }

            install(Auth) {
                bearer {
                    loadTokens {
                        bearerTokenStorage.last()
                    }
                    sendWithoutRequest { request ->
                        request.url.host == "www.googleapis.com"
                    }
                }
            }
        }
```

以下の設定が指定されています。

* `loadTokens` コールバックは、[ストレージ](#step4)からトークンを取得します。
* `sendWithoutRequest {}` コールバックは、Google API の呼び出し時に `401 Unauthorized` レスポンスを待たずにアクセストークンを送信します。

このクライアントを使用して、保護されたリソースにリクエストを行えるようになります。

```kotlin
while (true) {
    println("Make a request? Type 'yes' and press Enter to proceed.")
    when (readln()) {
        "yes" -> {
            val response: HttpResponse = client.get("https://www.googleapis.com/oauth2/v2/userinfo")
            try {
                val userInfo: UserInfo = response.body()
                println("Hello, ${userInfo.name}!")
            } catch (e: Exception) {
                val errorInfo: ErrorInfo = response.body()
                println(errorInfo.error.message)
            }
        }
        else -> return@runBlocking
    }
}
```

#### 保護されたリソースへのアクセス {id="step6"}

リソースサーバーは、ユーザーに関する情報を JSON 形式で返します。レスポンスを `UserInfo` クラスインスタンスにデシリアライズし、個別の挨拶を表示できます。

```kotlin
val userInfo: UserInfo = response.body()
println("Hello, ${userInfo.name}!")
```

`UserInfo` クラスは次のようになります。

```kotlin
import kotlinx.serialization.*

@Serializable
data class UserInfo(
    val id: String,
    val name: String,
    @SerialName("given_name") val givenName: String,
    @SerialName("family_name") val familyName: String,
    val picture: String,
    val locale: String
)
```

#### 期限切れトークンでのリクエスト {id="step7"}

ある時点で、クライアントは[ステップ 5](#step5)からのリクエストを繰り返しますが、アクセストークンの有効期限が切れています。

#### 401 Unauthorized レスポンス {id="step8"}

トークンが無効になると、リソースサーバーは `401 Unauthorized` レスポンスを返します。その後、クライアントは新しいトークンの取得を担当する `refreshTokens {}` コールバックを呼び出します。

> `401 Unauthorized` レスポンスは、エラーの詳細を含む JSON データを返します。これは[レスポンスの受信時に処理](#step12)する必要があります。
>
{style="tip"}

#### アクセストークンのリフレッシュ {id="step9"}

新しいアクセストークンを取得するには、トークンエンドポイントに別のリクエストを送信するように `refreshTokens {}` コールバックを設定します。今回は、`authorization_code` の代わりに `refresh_token` グラントタイプを使用します。

```kotlin
install(Auth) {
    bearer {
        refreshTokens {
            val refreshTokenInfo: TokenInfo = client.submitForm(
                url = "https://accounts.google.com/o/oauth2/token",
                formParameters = parameters {
                    append("grant_type", "refresh_token")
                    append("client_id", System.getenv("GOOGLE_CLIENT_ID"))
                    append("refresh_token", oldTokens?.refreshToken ?: "")
                }
            ) { markAsRefreshTokenRequest() }.body()
        }
    }
}
```

`refreshTokens {}` コールバックはレシーバーとして `RefreshTokensParams` を使用し、以下の設定にアクセスできます。

* フォームパラメータの送信に使用できる `client` インスタンス。
* `oldTokens` プロパティは、リフレッシュトークンにアクセスしてトークンエンドポイントに送信するために使用されます。
* `HttpRequestBuilder.markAsRefreshTokenRequest()` 関数は、リクエストをトークンリフレッシュリクエストとしてマークします。このようにマークされたリクエストは、認証の再試行メカニズムから除外されます。これにより、リフレッシュリクエスト自体が `401 Unauthorized` で失敗した場合にクライアントがトークンのリフレッシュを再度試行することを防ぎ、無限リフレッシュループを回避します。

#### リフレッシュされたトークンの保存 {id="step10"}

新しいトークンを受信したら、それらを[トークンストレージ](#step4)に保存します。これにより、`refreshTokens {}` コールバックは次のようになります。

```kotlin
refreshTokens {
    val refreshTokenInfo: TokenInfo = client.submitForm(
        url = "https://accounts.google.com/o/oauth2/token",
        formParameters = parameters {
            append("grant_type", "refresh_token")
            append("client_id", System.getenv("GOOGLE_CLIENT_ID"))
            append("refresh_token", oldTokens?.refreshToken ?: "")
        }
    ) { markAsRefreshTokenRequest() }.body()
    bearerTokenStorage.add(BearerTokens(refreshTokenInfo.accessToken, oldTokens?.refreshToken!!))
    bearerTokenStorage.last()
}
```

#### 新しいトークンでのリクエスト {id="step11"}

リフレッシュされたアクセストークンが保存されたことで、保護されたリソースへの次のリクエストは成功するはずです。
```kotlin
val response: HttpResponse = client.get("https://www.googleapis.com/oauth2/v2/userinfo")
```

#### API エラーの処理 {id="step12"}

[`401 Unauthorized` レスポンス](#step8)はエラー詳細を含む JSON データを返すため、エラーレスポンスを `ErrorInfo` オブジェクトとして読み取るようにサンプルを更新します。

```kotlin
val response: HttpResponse = client.get("https://www.googleapis.com/oauth2/v2/userinfo")
try {
    val userInfo: UserInfo = response.body()
    println("Hello, ${userInfo.name}!")
} catch (e: Exception) {
    val errorInfo: ErrorInfo = response.body()
    println(errorInfo.error.message)
}
```

`ErrorInfo` クラスは次のように定義されます。

```kotlin
import kotlinx.serialization.*

@Serializable
data class ErrorInfo(val error: ErrorDetails)

@Serializable
data class ErrorDetails(
    val code: Int,
    val message: String,
    val status: String,
)
```

> 完全な例については、[client-auth-oauth-google](https://github.com/ktorio/ktor-documentation/tree/main/codeSnippets/snippets/client-auth-oauth-google) を参照してください。
> 
{style="tip"}