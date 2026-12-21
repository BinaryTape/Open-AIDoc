[//]: # (title: Ktor Serverにおける認証と認可)

<show-structure for="chapter" depth="2"/>
<primary-label ref="server-plugin"/>

<var name="plugin_name" value="Authentication"/>
<var name="package_name" value="io.ktor.server.auth"/>
<var name="artifact_name" value="ktor-server-auth"/>
<var name="ktor_version_catalog_name" value="ktorLibs.server.auth"/>

<tldr>
<p>
<b>必要な依存関係</b>: <code>io.ktor:%artifact_name%</code>
</p>
</tldr>

<link-summary>
Authenticationプラグインは、Ktorにおける認証と認可を処理します。
</link-summary>

Ktorは、認証と認可を処理するための [Authentication](https://api.ktor.io/ktor-server-auth/io.ktor.server.auth/-authentication/index.html) プラグインを提供しています。一般的な使用シナリオとしては、ユーザーのログイン、特定リソースへのアクセス許可、関係者間での情報の安全な送信などがあります。また、`Authentication` を [Sessions](server-sessions.md) と組み合わせて使用することで、リクエスト間でユーザー情報を維持することもできます。

> クライアント側では、Ktorは認証と認可を処理するための [Authentication](client-auth.md) プラグインを提供しています。

## サポートされている認証タイプ {id="supported"}
Ktorは以下の認証および認可スキームをサポートしています。

### HTTP認証 {id="http-auth"}
HTTPは、アクセス制御と認証のための[一般的なフレームワーク](https://developer.mozilla.org/ja/docs/Web/HTTP/Authentication)を提供しています。Ktorでは、以下のHTTP認証スキームを使用できます。
* [Basic](server-basic-auth.md) - `Base64` エンコードを使用してユーザー名とパスワードを提供します。通常、HTTPSと組み合わせて使用しない場合は推奨されません。
* [Digest](server-digest-auth.md) - ユーザー名とパスワードにハッシュ関数を適用することにより、暗号化された形式でユーザー資格情報を通信する認証方式です。
* [Bearer](server-bearer-auth.md) - ベアラートークン（bearer token）と呼ばれるセキュリティトークンを使用する認証スキームです。Bearer認証スキームは [OAuth](server-oauth.md) や [JWT](server-jwt.md) の一部として使用されますが、ベアラートークンを認可するためのカスタムロジックを提供することもできます。
* [API Key](server-api-key-auth.md) - クライアントがヘッダーで秘密鍵を渡すシンプルな認証方式です。

### フォームベース認証 {id="form-auth"}
[フォームベース](server-form-based-auth.md)認証は、[Webフォーム](https://developer.mozilla.org/ja/docs/Learn/Forms)を使用して資格情報を収集し、ユーザーを認証します。

### JSON Web Tokens (JWT) {id="jwt"}
[JSON Web Token](server-jwt.md) は、関係者間で情報をJSONオブジェクトとして安全に送信するためのオープンスタンダードです。認可にJSON Web Tokenを使用できます。ユーザーがログインすると各リクエストにトークンが含まれ、そのトークンで許可されたリソースにユーザーがアクセスできるようになります。Ktorでは、`jwt` 認証を使用してトークンを検証し、トークン内に含まれるクレームを検証できます。

### LDAP {id="ldap"}
[LDAP](server-ldap.md) は、ディレクトリサービスの認証に使用されるオープンなクロスプラットフォームプロトコルです。Ktorは、指定されたLDAPサーバーに対してユーザー資格情報を認証するための [ldapAuthenticate](https://api.ktor.io/ktor-server-auth-ldap/io.ktor.server.auth.ldap/ldap-authenticate.html) 関数を提供しています。

### OAuth {id="oauth"}
[OAuth](server-oauth.md) は、APIへのアクセスを保護するためのオープンスタンダードです。Ktorの `oauth` プロバイダーを使用すると、Google、Facebook、Twitterなどの外部プロバイダーを使用した認証を実装できます。

### OpenID Connect {id="oidc"}

[OpenID Connect](server-oidc.md) は、OAuth 2.0の上にあるIDレイヤーです。`Oidc` プラグインはプロバイダーのディスカバリードキュメントを読み取るため、エンドポイントや署名キーの代わりに発行者（issuer）のURLを設定します。[API](server-oidc-resource-server.md) 内でアクセストークンを検証したり、PKCE、セッション、ログアウトを含む[ブラウザサインイン](server-oidc-browser-login.md)を実行したりできます。

このプラグインは実験的（experimental）であり、JVMでのみ利用可能です。

### セッション {id="sessions"}
[セッション](server-sessions.md)は、異なるHTTPリクエスト間でデータを保持するためのメカニズムを提供します。一般的なユースケースとしては、ログインしたユーザーのIDの保存、ショッピングカートの内容の保持、クライアント側でのユーザー設定の維持などがあります。Ktorでは、すでに関連付けられたセッションを持つユーザーを `session` プロバイダーを使用して認証できます。その方法については、[Ktor Serverにおけるセッション認証](server-session-auth.md)を参照してください。

### カスタム {id="custom"}

Ktorは、認証および認可の動作をカスタマイズする2つの方法を提供しています。

* [カスタム認証プロバイダー](#custom-auth-provider)を使用する。
* [カスタムプラグイン](server-custom-plugins.md)を使用して認可ロジックを実装する。たとえば、`AuthenticationChecked` [フック](server-custom-plugins.md#call-handling)を使用してアクセスを検証できます。詳細については、[custom-plugin-authorization](https://github.com/ktorio/ktor-documentation/blob/%ktor_version%/codeSnippets/snippets/custom-plugin-authorization) のサンプルを参照してください。

## 型安全な認証スキームAPI {id="type-safe"}

<primary-label ref="experimental"/>

Ktorは、スキームをプリンシパル型にバインドする[型安全な認証スキームAPI](server-typed-auth.md)も提供しています。
保護されたルート内では、`call.principal` はプリンシパル型となり、非 `null` であることが保証されるため、キャストやnullチェックは不要です。
このAPIは、オプトインの[ロールチェック](server-typed-auth.md#roles)、[匿名フォールバック](server-typed-auth.md#anonymous)、型付き[セッション](server-typed-session-auth.md)、および [OAuth 2.0フロー](server-oauth2-flows.md)もサポートしています。

> このAPIは、このトピックで説明されている名前付きプロバイダーによるアプローチの代替手段です。
> 両方のAPIを同じアプリケーション内で使用できます。詳細については、[型安全な認証](server-typed-auth.md)を参照してください。
>
{style="note"}

## 依存関係の追加 {id="add_dependencies"}

<p>
    <code>%plugin_name%</code> を使用するには、ビルドスクリプトに <code>%artifact_name%</code> アーティファクトを追加します。
</p>

<Tabs group="languages">
    <TabItem title="Gradle (Kotlin)" group-key="kotlin">
        <code-block lang="Kotlin" code="            implementation(%ktor_version_catalog_name%)"/>
        <note>
            上記のコードスニペットでは、Ktorの依存関係を指定するために <a href="server-dependencies.topic#using-version-catalog">Ktorバージョンカタログ</a> を使用しています。
        </note>
    </TabItem>
    <TabItem title="Gradle (Groovy)" group-key="groovy">
        <code-block lang="Groovy" code="            implementation %ktor_version_catalog_name%"/>
        <note>
            上記のコードスニペットでは、Ktorの依存関係を指定するために <a href="server-dependencies.topic#using-version-catalog">Ktorバージョンカタログ</a> を使用しています。
        </note>
    </TabItem>
    <TabItem title="Maven" group-key="maven">
        <code-block lang="XML" code="            &lt;dependency&gt;&#10;                &lt;groupId&gt;io.ktor&lt;/groupId&gt;&#10;                &lt;artifactId&gt;%artifact_name%-jvm&lt;/artifactId&gt;&#10;                &lt;version&gt;${ktor_version}&lt;/version&gt;&#10;            &lt;/dependency&gt;"/>
    </TabItem>
</Tabs>

なお、[JWT](server-jwt.md) や [LDAP](server-ldap.md) などの一部の認証プロバイダーには、追加のアーティファクトが必要です。

## Authenticationのインストール {id="install"}

<p>
    アプリケーションに <code>%plugin_name%</code> プラグインを<a href="server-plugins.md#install">インストール</a>するには、指定された<Links href="server-modules.md" summary="モジュールを使用すると、ルートをグループ化してアプリケーションを構造化できます。">モジュール</Links>内の <code>install</code> 関数にプラグインを渡します。
    以下の例は、<code>%plugin_name%</code> をインストールする方法を示しています。
</p>
<list>
    <li>
        <code>embeddedServer()</code> 関数呼び出し内でのインストール。
    </li>
    <li>
        <code>Application</code> クラスで明示的に定義された <code>module()</code> 拡張関数内でのインストール。
    </li>
</list>
<Tabs>
    <TabItem title="embeddedServer">
        <code-block lang="kotlin" code="            import io.ktor.server.engine.*&#10;            import io.ktor.server.netty.*&#10;            import io.ktor.server.application.*&#10;            import %package_name%.*&#10;&#10;            fun main() {&#10;                embeddedServer(Netty, port = 8080) {&#10;                    install(%plugin_name%)&#10;                    // ...&#10;                }.start(wait = true)&#10;            }"/>
    </TabItem>
    <TabItem title="module">
        <code-block lang="kotlin" code="            import io.ktor.server.application.*&#10;            import %package_name%.*&#10;            // ...&#10;            fun Application.module() {&#10;                install(%plugin_name%)&#10;                // ...&#10;            }"/>
    </TabItem>
</Tabs>

## Authenticationの設定 {id="configure"}
[Authenticationをインストール](#install)した後は、次のようにして `Authentication` を設定および使用できます。

### ステップ1: 認証プロバイダーの選択 {id="choose-provider"}

[basic](server-basic-auth.md)、[digest](server-digest-auth.md)、[form](server-form-based-auth.md) などの特定の認証プロバイダーを使用するには、`install` ブロック内で対応する関数を呼び出す必要があります。たとえば、Basic認証を使用するには、[`.basic()`](https://api.ktor.io/ktor-server-auth/io.ktor.server.auth/basic.html) 関数を呼び出します。

```kotlin
import io.ktor.server.application.*
import io.ktor.server.auth.*
// ...
install(Authentication) {
    basic {
        // Basic認証の設定
    }
}
```

この関数内で、このプロバイダーに固有の設定を[構成](#configure-provider)できます。

> 組み込みのプロバイダーが要件に合わない場合は、[カスタム認証プロバイダー](#custom-auth-provider)を実装できます。
> 
{style="note"}

### ステップ2: プロバイダー名の指定 {id="provider-name"}

[特定のプロバイダーを使用する](#choose-provider)ための関数では、オプションでプロバイダー名を指定できます。以下のコードサンプルでは、それぞれ `"auth-basic"` および `"auth-form"` という名前で [basic](https://api.ktor.io/ktor-server-auth/io.ktor.server.auth/basic.html) プロバイダーと [form](https://api.ktor.io/ktor-server-auth/io.ktor.server.auth/form.html) プロバイダーをインストールしています。

```kotlin
install(Authentication) {
    basic("auth-basic") {
        // Basic認証の設定
    }
    form("auth-form") {
        // フォーム認証の設定
    }
    // ...
}
```
{disable-links="false"}

これらの名前は、後で異なるプロバイダーを使用して[異なるルートを認証する](#authenticate-route)ために使用できます。
> プロバイダー名は一意である必要があり、名前なしで定義できるプロバイダーは1つだけであることに注意してください。
>
{style="note"}

### ステップ3: プロバイダーの設定 {id="configure-provider"}

各[プロバイダータイプ](#choose-provider)には独自の設定があります。たとえば、[`BasicAuthenticationProvider.Config`](https://api.ktor.io/ktor-server-auth/io.ktor.server.auth/-basic-authentication-provider/-config/index.html) クラスは [`.basic()`](https://api.ktor.io/ktor-server-auth/io.ktor.server.auth/basic.html) 関数用のオプションを提供します。このクラスの主要な関数は [`validate()`](https://api.ktor.io/ktor-server-auth/io.ktor.server.auth/-basic-authentication-provider/-config/validate.html) であり、ユーザー名とパスワードの検証を担当します。次のコード例はその使用法を示しています。

```kotlin
install(Authentication) {
    basic("auth-basic") {
        realm = "Access to the '/' path"
        validate { credentials ->
            val isValid = credentials.name == "jetbrains" &&
                credentials.password == "foobar"
            if (isValid) {
                UserIdPrincipal(credentials.name)
            } else {
                null
            }
        }
    }
}
```

`validate()` 関数がどのように動作するかを理解するために、2つの用語を導入する必要があります。

* _プリンシパル（principal）_ とは、認証可能なエンティティ（ユーザー、コンピューター、サービスなど）のことです。Ktorでは、さまざまな認証プロバイダーが異なるプリンシパルを使用する場合があります。たとえば、`basic`、`digest`、`form` プロバイダーは [`UserIdPrincipal`](https://api.ktor.io/ktor-server-auth/io.ktor.server.auth/-user-id-principal/index.html) を認証しますが、`jwt` プロバイダーは [`JWTPrincipal`](https://api.ktor.io/ktor-server-auth-jwt/io.ktor.server.auth.jwt/-j-w-t-principal/index.html) を検証します。
  > カスタムプリンシパルを作成することもできます。これは以下の場合に役立ちます。
  > - 資格情報をカスタムプリンシパルにマッピングすることで、[ルートハンドラー](#get-principal)内で認証されたプリンシパルに関する追加情報を持つことができます。
  > - [セッション認証](server-session-auth.md)を使用する場合、プリンシパルはセッションデータを格納するデータクラスになることがあります。
* _資格情報（credential）_ とは、サーバーがプリンシパルを認証するための一連のプロパティ（ユーザー/パスワードのペア、APIキーなど）のことです。たとえば、`basic` および `form` プロバイダーはユーザー名とパスワードを検証するために [`UserPasswordCredential`](https://api.ktor.io/ktor-server-auth/io.ktor.server.auth/-user-password-credential/index.html) を使用しますが、`jwt` は [`JWTCredential`](https://api.ktor.io/ktor-server-auth-jwt/io.ktor.server.auth.jwt/-j-w-t-credential/index.html) を検証します。

つまり、`validate()` 関数は指定された資格情報をチェックし、認証に成功した場合はプリンシパルの `Any` を返し、認証に失敗した場合は `null` を返します。

> 特定の条件に基づいて認証をスキップするには、[`skipWhen()`](https://api.ktor.io/ktor-server-auth/io.ktor.server.auth/-authentication-provider/-config/skip-when.html) を使用します。
> たとえば、[セッション](server-sessions.md)が既に存在する場合に `basic` 認証をスキップできます。
> ```kotlin
> basic {
>     skipWhen { call -> call.sessions.get<UserSession>() != null }
> }

### ステップ4: 特定のリソースの保護 {id="authenticate-route"}

最後のステップは、アプリケーション内の特定のリソースを保護することです。これを行うには、[`authenticate()`](https://api.ktor.io/ktor-server-auth/io.ktor.server.auth/authenticate.html) 関数を使用します。この関数は2つのオプションパラメータを受け取ります。

- ネストされたルートの認証に使用される[プロバイダー名](#provider-name)。
  以下のコードスニペットでは、_auth-basic_ という名前のプロバイダーを使用して `/login` および `/orders` ルートを保護しています。
   ```kotlin
   routing {
       authenticate("auth-basic") {
           get("/login") {
               // ...
           }    
           get("/orders") {
               // ...
           }    
       }
       get("/") {
           // ...
       }
   }
   ```
- ネストされた認証プロバイダーを解決するために使用される戦略。
  この戦略は [`AuthenticationStrategy`](https://api.ktor.io/ktor-server-auth/io.ktor.server.auth/-authentication-strategy/index.html) 列挙値によって表されます。

  たとえば、クライアントは `AuthenticationStrategy.Required` 戦略で登録されたすべてのプロバイダーに対して認証データを提供する必要があります。
  以下のコードスニペットでは、[セッション認証](server-session-auth.md)を通過したユーザーのみがBasic認証を使用して `/admin` ルートへのアクセスを試行できます。
   ```kotlin
   routing {
       val required = AuthenticationStrategy.Required
       authenticate("auth-session", strategy = required) {
           get("/hello") {
               // ...
           }
           authenticate("auth-basic", strategy = required) {
               get("/admin") {
                   // ...
               }
           }
       }
   }
   ```

> 完全な例については、[auth-form-session-nested](https://github.com/ktorio/ktor-documentation/tree/main/codeSnippets/snippets/auth-form-session-nested) を参照してください。

### ステップ5: ルートハンドラー内でのプリンシパルの取得 {id="get-principal"}

認証に成功すると、`call.principal()` 関数を使用してルートハンドラー内で認証されたプリンシパルを取得できます。この関数は、[設定された認証プロバイダー](#configure-provider)から返された特定のプリンシパル型を受け取ります。次の例では、`call.principal()` を使用して `UserIdPrincipal` を取得し、認証されたユーザーの名前を取得しています。

```kotlin
routing {
    authenticate("auth-basic") {
        get("/") {
            val user = call.principal<UserIdPrincipal>()
            call.respondText("Hello, ${user?.name}!")
        }
    }
}
```

[セッション認証](server-session-auth.md)を使用する場合、プリンシパルはセッションデータを格納するデータクラスになることがあります。
そのため、このデータクラスを `call.principal()` に渡す必要があります。

```kotlin
authenticate("auth-session") {
    get("/hello") {
        val userSession = call.principal<UserSession>()
    }
}
```

[ネストされた認証プロバイダー](#authenticate-route)の場合、目的のプロバイダーのプリンシパルを取得するために、`call.principal()` に[プロバイダー名](#provider-name)を渡すことができます。

以下の例では、最上位のセッションプロバイダーのプリンシパルを取得するために `"auth-session"` という値を渡しています。

```kotlin
val required = AuthenticationStrategy.Required
authenticate("auth-session", strategy = required) {
    authenticate("auth-basic", strategy = required) {
        get("/admin") {
            val userSession =
                call.principal<UserSession>(
                    "auth-session"
                )
        }
    }
}
```

## カスタム認証プロバイダー {id="custom-auth-provider"}

組み込みのプロバイダーが要件に合わない場合は、[`provider()`](https://api.ktor.io/ktor-server-auth/io.ktor.server.auth/-authentication-config/provider.html) 関数を使用してカスタム認証ロジックを実装します。

```kotlin
provider("custom") {
  authenticate { context ->
    val headers = context.call.request.headers
    val exampleHeader = headers["Example-Header"]
    if (exampleHeader == null) {
      val message = "No example header found"
      val cause = AuthenticationFailedCause.Error(message)
      context.challenge(key = this, cause) { challenge, call ->
        call.respondText("Challenge")
        challenge.complete()
      }
    }
  }
}
```

上記の例では、`provider("custom")` 関数が名前付き認証プロバイダーを登録し、後で `authenticate("custom")` を使用してルートに適用できるようにしています。

プロバイダーの内部では、受信したすべてのリクエストに対して `authenticate {}` ブロックが実行され、コンテキストオブジェクトを通じて認証プロセスを完全に制御できます。これには、現在の呼び出しへのアクセス（`context.call`）や、ヘッダー、パラメータ、またはその他のリクエストデータを検査する機能が含まれます。

[`DynamicProviderConfig`](https://api.ktor.io/ktor-server-auth/io.ktor.server.auth/-dynamic-provider-config/index.html) クラスによって提供されるオプションを使用して、プロバイダーの追加の動作を設定できます。