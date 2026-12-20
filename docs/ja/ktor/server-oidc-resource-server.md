[//]: # (title: OpenID Connect リソースサーバー)

<show-structure for="chapter" depth="2"/>
<primary-label ref="experimental"/>

<var name="artifact_name" value="ktor-server-auth-oidc"/>

<tldr>
<p>
<b>必要な依存関係</b>: <code>io.ktor:%artifact_name%</code>
</p>

<p>
    <b><Links href="server-native.md" summary="Ktor supports Kotlin/Native and allows you to run a server without an additional runtime or virtual machine.">Native サーバー</Links>のサポート</b>: ✖️
</p>

</tldr>

<link-summary>
OpenID Connect プロバイダーによって発行されたアクセストークンを、JWT としてローカルで、またはトークンイントロスペクションを通じて検証します。
</link-summary>

リソースサーバーは、外部（他者）が発行したトークンを受け付ける API です。ログインページを提供したり、ブラウザセッションを使用したりすることはありません。クライアントがアクセストークンを送信し、サーバーは保護されたリソースへのアクセスを許可する前にそのトークンを検証します。

> ブラウザでのサインインについては、[OpenID Connect ブラウザログイン](server-oidc-browser-login.md)を参照してください。
> 
> ディスカバリー、トークンタイプ、プラグインのセットアップについては、[OpenID Connect](server-oidc.md)を参照してください。
> 
{style="tip"}

<note>
    <p>
        OpenID Connect プラグインは実験的（experimental）機能であり、JVM でのみ利用可能で、<code>@OptIn(ExperimentalKtorApi::class)</code> が必要です。このプラグインは <Links href="server-typed-auth.md" summary="The type-safe authentication scheme API binds the principal type to the route, so you can read a non-null principal without
casts or null checks.">型安全な認証 API</Links> を使用しており、これには Kotlin のコンテキストパラメータが必要です。
    </p>
</note>

## JWT アクセストークンの検証 {id="jwt-bearer"}

多くのプロバイダーは、署名付き JSON Web Token (JWT) としてアクセストークンを発行します。API が想定するオーディエンス（audience）を設定し、`provider.jwtBearer` でルートを保護します。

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

`audience` プロパティは必須であり、空にしてはいけません。これはプロバイダー側で API を識別するもので、通常は OAuth クライアント ID とは異なります。

プラグインは `Authorization: Bearer` ヘッダーからトークンを読み取り、プロバイダーの JWKS エンドポイントから署名鍵を取得して、署名、発行者（issuer）、オーディエンス（audience）、有効期限（expiry）を検証します。

## 不透明なトークン（Opaque Token）の検証 {id="introspection"}

すべてのプロバイダーが JWT を発行するわけではありません。*Opaque*（不透明な）トークンは、判読可能なコンテンツを持たないランダムな文字列であるため、サーバー側でローカルに検証することはできません。これは意図的なトレードオフです。Opaque トークンは傍受されても何も漏洩せず、使用するたびにプロバイダーへ問い合わせが行われるため、即座に取り消して無効化することができます。一方、JWT は有効期限が切れるまで有効なままになります。

Opaque トークンを検証するために、サーバーは [RFC 7662](https://www.rfc-editor.org/rfc/rfc7662) で定義されている*トークンイントロスペクション（token introspection）*を使用します。サーバーはトークンをイントロスペクションエンドポイントに送信して自身を認証し、トークンがアクティブであるかどうかや、サブジェクト、スコープ、クライアント、有効期限などの関連メタデータを示すレスポンスを受け取ります。

`introspection { }` ブロックを追加し、`provider.introspectionBearer` を使用します。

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

イントロスペクションエンドポイントは OpenID Connect のディスカバリードキュメントには含まれていないため、プロバイダーのドキュメントに従って明示的に設定してください。上の例では、外部の `issuer` プロパティが `introspection { }` ブロック内からは参照できないため、発行者 URL をローカル変数に格納しています。

`clientId` および `clientSecret` プロパティは、ユーザーではなく API 自身をプロバイダーに対して識別するためのものです。イントロスペクションは特権的な操作であるため、多くのプロバイダーではイントロスペクションの実行を許可された個別のクライアントが必要になります。

デフォルトでは、プラグインは HTTP Basic 認証を使用します。代わりにフォームの本文（form body）で認証情報を送信するには、`authMethod = ClientAuthenticationMethod.ClientSecretPost` を設定します。

トークンは、レスポンスに `active: true` が含まれ、その audience が設定済みの `audience` と交差（一致）し、返されたすべての `iss`、`exp`、`nbf` の値が有効な場合にのみ受け入れられます。

イントロスペクションは認証の試行ごとにネットワークリクエストを必要とし、プロバイダーの可用性に依存します。プロバイダーが JWT を発行する場合は [JWT の検証](#jwt-bearer)を優先し、発行しない場合や、レイテンシよりも即座の失効が重要な場合にイントロスペクションを使用してください。

## 別の場所からトークンを読み取る {id="token-extractor"}

デフォルトでは、プラグインは `Authorization` ヘッダーからトークンを読み取ります。別の場所から読み取るには、カスタムエクストラクターを設定します。

```kotlin
bearer {
    audience = setOf("https://api.example.com")
    tokenExtractor = { call.request.cookies["access_token"] }
}
```

トークンが存在しない場合は `null` を返します。その場合、リクエストは未認証として失敗します。

## 保護されたリソースのメタデータの公開 {id="protected-resource"}

[RFC 9728](https://www.rfc-editor.org/rfc/rfc9728) を使用すると、クライアントにあらかじめ認証サーバーを設定しておく代わりに、API が信頼している認可サーバーをクライアント側で検出（discover）できるようになります。これはマシンツーマシン（M2M）クライアントや MCP サーバーに役立ちます。

プラグインのインストール時に保護されたリソースのメタデータを設定します。

```kotlin
val oidc = install(Oidc) {
    protectedResource("https://api.example.com") {
        resourceName = "Orders API"
    }
}
```

これにより、`/.well-known/oauth-protected-resource` でドキュメントが提供されます。プラグインは登録されたプロバイダーから以下の値を導出します。

* `authorizationServers` — `bearer { }` ブロックを持つすべてのプロバイダーの発行者（issuer）。
* `scopesSupported` — それらのプロバイダーが要求するスコープ。
* `bearerMethodsSupported` — プロバイダーが標準の認可ヘッダーを読み取る場合は `header`。

導出された値を上書きするには、これらのプロパティのいずれかを明示的に設定します。

保護されたリソースを設定すると、チャレンジも変更されます。拒否されたリクエストには、`WWW-Authenticate: Bearer` ヘッダーの代わりにメタデータドキュメントへのポインタが含まれるようになります。

```http
WWW-Authenticate: Bearer resource_metadata="https://api.example.com/.well-known/oauth-protected-resource"
```

## 認証エラーの処理 {id="errors"}

### 認証エラーレスポンス {id="errors-response"}

拒否されたトークンは、`WWW-Authenticate: Bearer` ヘッダーを伴う `401 Unauthorized` を生成します。

このチャレンジには `error`、`error_description`、`realm` パラメータは含まれません。その結果、クライアントはトークンの欠落と有効期限切れ、あるいは不正な署名と誤ったオーディエンスを区別できません。拒否されたトークンの診断に関する詳細は、[トークンが拒否された理由を確認する](#errors-logging)を参照してください。

以下の条件で `401 Unauthorized` が発生します。

| 原因 | 備考 |
|----------------------------------------------------|----------------------------------------------------|
| トークンがない、または `Authorization` ヘッダーの形式が不正 |                                                    |
| 不正な署名 |                                                    |
| 誤った発行者または誤ったオーディエンス |                                                    |
| 有効期限切れのトークン | `clockSkew` の許容時間後 |
| `none`、`HS256`、`HS384`、または `HS512` アルゴリズム | 常に拒否 |
| `allowedAlgorithms` 以外のアルゴリズム |                                                    |
| 未知の `kid` | 取得した JWKS ドキュメント内に鍵が存在しない |
| イントロスペクションが `active: false` を返した |                                                    |
| イントロスペクションが誤った、または期限切れのオーディエンスを返した |                                                    |

未知の `kid` は、取得した JWKS ドキュメントに存在しない鍵をトークンが参照していることを示し、結果として `401 Unauthorized` になります。

### サーバー側の検証エラーの処理 {id="errors-500"}

障害の中には、トークン自体が無効であると確定することなく、プラグインがトークンの検証を完了できなくなるものがあります。これらの障害は `500 Internal Server Error` となります。

| 障害 | 例外 |
|----------------------------------------------------|----------------------------------------------------|
| JWKS エンドポイントに到達できない | `OidcSigningKeyUnavailableException` |
| JWKS ドキュメントを解析できない | `OidcSigningKeyUnavailableException` |
| JWKS リクエストのレート制限に達した | `OidcSigningKeyUnavailableException` |
| イントロスペクションエンドポイントに到達できないか、2xx 以外のステータスで応答した | `ResponseException`、`IOException`、またはデシリアライズエラー |
| `fetchUserInfo` リクエストがトランスポートレベルで失敗した | 同上 |
| セッショントークンのリフレッシュがトランスポートレベルで失敗した | 同上。[サインインエラーの処理](server-oidc-browser-login.md#errors)を参照 |

したがって、アイデンティティプロバイダーの停止により、認証リクエストが `500 Internal Server Error` で失敗する可能性があります。

JWK リクエストのレート制限はデフォルトで有効になっており、これも署名鍵の検索失敗の原因となることがあります。鍵の検索は1分あたり10回のリクエストに制限されており、キャッシュに存在しない kid の検索はこの制限にカウントされます。鍵ローテーション時など、これまで見られなかった鍵で署名されたトークンが急増すると、制限に達する可能性があります。

制限を増やすには、`jwkRateLimit` を設定します。

```kotlin
jwt { 
    jwkRateLimit(bucketSize = 60)
}
```

より適切なレスポンスを返すには、[`StatusPages`](server-status-pages.md) プラグインをインストールします。

```kotlin
install(StatusPages) {
    exception<OidcSigningKeyUnavailableException> { call, cause ->
        val log = call.application.log
        log.error("Signing key unavailable", cause)
        call.respond(HttpStatusCode.ServiceUnavailable)
    }
}
```

`503 Service Unavailable` は、アイデンティティプロバイダーが回復した後にリクエストが成功する可能性があることを示します。

専用の例外タイプが用意されているのは署名鍵の失敗のみであり、このようにグローバルに捕捉する価値があるのもこれだけです。残りのエラーは `ResponseException` や `IOException` として浮上しますが、これらは他の [HTTP クライアント](client-create-and-configure.md)の操作でも使用されます。無関係な障害がプロバイダーの停止として報告されるのを防ぐため、これらの例外タイプをグローバルに処理することは避けてください。それらを発生させる操作の近くで処理するか、`500 Internal Server Error` になることを許容してください。

### トークンが拒否された理由を確認する {id="errors-logging"}

トークンの拒否に関する詳細は `TRACE` レベルでログに記録されます。これを有効にするには、プラグインパッケージのログ設定を行います。Logback の場合、通常 <Path>src/main/resources/logback.xml</Path> に配置されている <Path>logback.xml</Path> に以下を追加します。

```xml

<configuration>
    <logger name="io.ktor.server.auth.oidc" level="TRACE"/>
</configuration>
```

各プロバイダーは `io.ktor.server.auth.oidc.OidcProvider[<name>]` の下でログを出力するため、他のノイズを出さずに単一のプロバイダーのログレベルのみを引き上げることができます。

ログメッセージにより、失敗した検証チェックが特定されます（例: `JWT algorithm HS256 is not accepted` や `JWT kid abc123 does not match any JWK`）。

### 401 レスポンスのカスタマイズ {id="errors-custom"}

`bearer {}` 設定には認証失敗ハンドラーは用意されていません。レスポンスをカスタマイズするには、保護されたルートに `onUnauthorized` ハンドラーを設定します。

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

ルートレベルのハンドラーは、`WWW-Authenticate` ヘッダーを含め、組み込みのレスポンスを完全に置き換えます。[保護されたリソースのメタデータ](#protected-resource)を設定していた場合、`resource_metadata` パラメータも削除されます。クライアントがこのヘッダーに依存している場合は、明示的にヘッダーを追加してください。

複数の認証スキームを受け付けるルートには、`authenticateWithAnyOf(..., onUnauthorized = ...)` を使用します。

### クライアント ID をオーディエンスとして再利用しない {id="audience-overlap"}

`bearer { audience }` に `oauth { }` ブロックの `clientId` が含まれている場合、プロバイダーが `token_use` や `typ` クレームを付与していない限り、ログイン用に発行された ID トークンが API のアクセストークンとして通ってしまう可能性があります。すべてのプロバイダーがこのクレームを付与するわけではありません。

API には独自のリソース識別子（resource identifier）を割り当ててください。

```kotlin
oidc.identityProvider("auth0") {
    issuer = "https://my-tenant.auth0.com"
    bearer {
        // ログイン用のクライアント ID ではなく、リソース識別子
        audience = setOf("https://api.example.com")
    }
    oauth {
        clientId = "web-client"
        clientSecret = System.getenv("WEB_CLIENT_SECRET")
    }
}
```

プラグインは、API のオーディエンスと OAuth クライアント ID の重複を検出すると、起動時に警告ログを出力します。

> ディスカバリー、トークン検証設定、テストについて詳しくは、[OpenID Connect](server-oidc.md)を参照してください。
> 
> 同じプロバイダーを使用したブラウザでのサインインについては、[OpenID Connect ブラウザログイン](server-oidc-browser-login.md)を参照してください。
> 
{style="tip"}