[//]: # (title: OpenID Connect)

<show-structure for="chapter" depth="2"/>
<primary-label ref="experimental"/>

<var name="artifact_name" value="ktor-server-auth-oidc"/>
<var name="ktor_version_catalog_name" value="ktorLibs.server.auth.oidc"/>

<tldr>
<p>
<b>必須の依存関係</b>: <code>io.ktor:%artifact_name%</code>
</p>

<p>
    <b><Links href="server-native.md" summary="Ktor supports Kotlin/Native and allows you to run a server without an additional runtime or virtual machine.">ネイティブサーバー</Links>のサポート</b>: ✖️
</p>

</tldr>

<link-summary>
OpenID Connectプラグインを使用すると、プロバイダーのディスカバリードキュメントを利用して、発行者（issuer）のURLからトークンの検証やブラウザログインを設定できます。
</link-summary>

[OpenID Connect](https://openid.net/developers/how-connect-works/) (OIDC) は、OAuth 2.0の上に構築されたアイデンティティレイヤーです。
OAuth 2.0が認可の委譲のためのフレームワークを提供するのに対し、OIDCはクライアントがエンドユーザーの身元を検証できるようにすることで認証機能を追加します。アイデンティティ情報はIDトークンとして提供されます。

`Oidc` プラグインは、以下の典型的なシナリオをサポートします。

* **APIの保護。** 保護されたルートへのアクセスを許可する前に、OpenID Connectプロバイダーによって発行されたトークンを検証します。詳細については、[OpenID Connectリソースサーバー](server-oidc-resource-server.md)を参照してください。
* **ユーザーのサインイン。** 認証のためにユーザーをOpenID Connectプロバイダーへリダイレクトし、サインイン後のコールバックを処理します。詳細については、[OpenID Connectブラウザログイン](server-oidc-browser-login.md)を参照してください。

どちらのシナリオも、プロバイダーの発行者URL（issuer URL）から始まります。プラグインはプロバイダーのディスカバリードキュメントを読み取り、エンドポイント、署名鍵、およびサポートされているアルゴリズムを自動的に特定します。

<note>
    <p>
        OpenID Connectプラグインは実験的（experimental）であり、JVMでのみ利用可能で、<code>@OptIn(ExperimentalKtorApi::class)</code> が必要です。このプラグインは、Kotlinコンテキストパラメーターを必要とする<Links href="server-typed-auth.md" summary="The type-safe authentication scheme API binds the principal type to the route, so you can read a non-null principal without
casts or null checks.">型安全な認証API</Links>を使用しています。
    </p>
</note>

## 依存関係の追加 {id="add_dependencies"}

`Oidc` プラグインを使用するには、ビルドスクリプトに `%artifact_name%` アーティファクトを追加します。

<Tabs group="languages">
    <TabItem title="Gradle (Kotlin)" group-key="kotlin">
        <code-block lang="Kotlin" code="            implementation(%ktor_version_catalog_name%)"/>
        <note>
            上記のスニペットでは、Ktorの依存関係を指定するために<a href="server-dependencies.topic#using-version-catalog">Ktorバージョンカタログ</a>を使用しています。
        </note>
    </TabItem>
    <TabItem title="Gradle (Groovy)" group-key="groovy">
        <code-block lang="Groovy" code="            implementation %ktor_version_catalog_name%"/>
        <note>
            上記のスニペットでは、Ktorの依存関係を指定するために<a href="server-dependencies.topic#using-version-catalog">Ktorバージョンカタログ</a>を使用しています。
        </note>
    </TabItem>
    <TabItem title="Maven" group-key="maven">
        <code-block lang="XML" code="            &lt;dependency&gt;&#10;                &lt;groupId&gt;io.ktor&lt;/groupId&gt;&#10;                &lt;artifactId&gt;%artifact_name%-jvm&lt;/artifactId&gt;&#10;                &lt;version&gt;${ktor_version}&lt;/version&gt;&#10;            &lt;/dependency&gt;"/>
    </TabItem>
</Tabs>

> このアーティファクトはJVMでのみ利用可能です。
> 
{style="note"}

## アイデンティティプロバイダーの登録 {id="register"}

`Oidc` プラグインをインストールし、発行者ごとにアイデンティティプロバイダーを登録します。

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

`identityProvider()` 関数はディスカバリードキュメントを取得してからリターンするため、[中断アプリケーションモジュール (suspend application module)](server-modules.md#concurrent-modules) などのサスペンド関数内から呼び出す必要があります。

プロバイダー名は、生成されるルートパスや認証スキーム名で使用されます。プロバイダー名には小文字の英字、数字、およびハイフンで区切られたセグメントを含める必要があります。たとえば、`google` や `my-idp` は有効な名前ですが、`Google` や `my_idp` は無効です。

各プロバイダーの名前と発行者（issuer）は一意でなければなりません。同じ名前または発行者を複数回登録すると、`IllegalArgumentException` がスローされます。

`identityProvider()` 関数は `OidcProvider` を返します。これを使用してルートを保護します。設定内容に応じて、プロバイダーは `authenticateWith()` で使用できる最大3つの認証スキームを公開します。

| 設定方法                       | スキーム                       | 保護対象                              |
|--------------------------------|--------------------------------|---------------------------------------|
| `bearer { }`                   | `provider.jwtBearer`           | JWTアクセストークンを受信するAPI      |
| `bearer { introspection { } }` | `provider.introspectionBearer` | 不透明な（opaque）アクセストークンを受信するAPI |
| `oauth { }`                    | `provider.session`             | ブラウザログインの背後にあるルート    |

設定されていないスキームを読み取ろうとすると、`IllegalStateException` がスローされます。例外メッセージには、そのスキームを有効にするために必要な設定ブロックが示されます。

> 詳細については、[OpenID Connectリソースサーバー](server-oidc-resource-server.md)および[OpenID Connectブラウザログイン](server-oidc-browser-login.md)を参照してください。
> 
{style="tip"}

## ディスカバリーの仕組み {id="discovery"}

プラグインは `<issuer>/.well-known/openid-configuration` を取得し、そこからプロバイダーのエンドポイントと署名鍵を読み取ります。認可エンドポイント、トークンエンドポイント、またはJWKS URLを手動で設定する必要はありません。

ディスカバリードキュメント内の `issuer` の値は、末尾のスラッシュを含め、設定した `issuer` と完全に一致している必要があります。この比較はセキュリティチェックであるため、プラグインはいずれの値も正規化しません。

最初のリクエストの後、プラグインは `discoveryRefreshInterval` で指定された間隔（デフォルトは15分）でドキュメントを再読み込みします。これにより、アプリケーションを再起動することなく鍵のローテーションを反映できます。

```kotlin
val oidc = install(Oidc) {
    discoveryRefreshInterval = 15.minutes
    initialDiscoveryAttempts = 3
    initialDiscoveryRetryDelay = 5.seconds
}
```

定期的なディスカバリーのリフレッシュを無効にするには、`discoveryRefreshInterval` を `Duration.ZERO` に設定します。

## ディスカバリー障害の処理 {id="discovery-errors"}

ディスカバリーの障害は、[アプリケーション起動時](#discovery-errors-startup)と[アプリケーション実行中](#discovery-errors-runtime)で異なる方法で処理されます。

### 起動時 {id="discovery-errors-startup"}

最初のディスカバリーリクエストが失敗した場合、`identityProvider()` は `OidcDiscoveryException` をスローします。例外はモジュール関数から抜け出し、アプリケーションは起動しません。

デフォルトでは、プラグインは1回だけディスカバリーを試行します。起動時にプロバイダーが一時的に利用できない可能性がある場合は、試行回数を増やしてください。

```kotlin
val oidc = install(Oidc) {
    initialDiscoveryAttempts = 5
    initialDiscoveryRetryDelay = 3.seconds
}
```

リトライはネットワークエラーおよびHTTPエラーに適用されます。発行者の不一致や、必要なエンドポイントが欠落しているディスカバリードキュメントなど、設定エラーには適用されません。これらのエラーが発生した場合は、すぐに `IllegalArgumentException` で失敗します。

### 実行中 {id="discovery-errors-runtime"}

定期的なリフレッシュが失敗した場合、プラグインは直前に取得されたディスカバリードキュメントを引き続き使用します。そして `discoveryRefreshFailureDelay`（デフォルトは1分）の経過後にリトライし、成功するまでリトライを続けます。

リフレッシュの失敗はデフォルトではログに記録されません。これを監視するには、`OidcMetadataRefreshFailed` イベントをサブスクライブします。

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

## 静的メタデータの設定 {id="static-metadata"}

プロバイダーのエンドポイントが事前に分かっている場合や、テスト用に静的な設定が必要な場合は、`metadata` プロパティを使用します。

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

`metadata` を設定すると、最初のディスカバリーリクエストがスキップされ、そのプロバイダーに対する定期的なディスカバリーのリフレッシュが無効になります。この場合、鍵のローテーション後も含めて、メタデータを最新の状態に保つ責任はアプリケーション側にあります。

静的ドキュメント内の発行者も、設定された `issuer` と一致している必要があります。また、JWKSエンドポイントには引き続きHTTP経由でアクセスされます。テスト中にこのリクエストを回避する方法については、[外部プロバイダーなしでのテスト](#testing)を参照してください。

## トークンの種類 {id="tokens"}

各認証[スキーム](#register)は特定のプリンシパル型を生成するため、ルートは自身が何を保持しているかを常に把握できます。

| スキーム                       | プリンシパル             | 取得元                                  |
|--------------------------------|--------------------------|-----------------------------------------|
| `provider.session`             | `OidcToken.Id`           | ブラウザログイン                        |
| `provider.jwtBearer`           | `OidcToken.Access`       | ローカルで検証されたJWTアクセストークン |
| `provider.introspectionBearer` | `OidcToken.Introspected` | プロバイダーによって確認されたアクセストークン |

`OidcToken.Id` と `OidcToken.Access` は、未加工のJWTクレームのための `claims` と、`subject`、`name`、`email` などの正規化されたユーザーフィールドのための `userInfo` を公開します。`OidcToken.Introspected` は代わりに `introspection` を公開します。

## トークンのアプリケーションプリンシパルへのマッピング {id="map-principal"}

ルートは多くの場合、OIDCトークンではなくアプリケーション固有のプリンシパルを扱います。`.mapPrincipal()` 関数を使用して、アプリケーション独自の型を生成する新しい認証スキームを作成できます。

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

`null` を返すとリクエストは拒否されます。この動作を利用して、対応するアプリケーションアカウントが既に存在しない場合に、有効なトークンであってもリクエストを拒否することができます。

プリンシパルのマッピングは、OAuthのコールバック中ではなく、スキームがルートを認証する際に実行されます。たとえば、サインイン済みのユーザーが後からデータベースから削除された場合、有効なアプリケーションセッションが保持され続けるのではなく、次のリクエスト時に拒否されます。

## 設定ファイルからの構成 {id="config-file"}

クライアントシークレットはソースコードではなく設定ファイルに保存します。たとえば、<Path>application.yaml</Path> ファイルでは次のように記述します。

```yaml
ktor:
  oidc:
    google:
      issuer: "https://accounts.google.com"
      clientId: "$GOOGLE_CLIENT_ID"
      clientSecret: "$GOOGLE_CLIENT_SECRET"
      scopes: ["openid", "profile", "email"]
```

`$GOOGLE_CLIENT_ID` と `$GOOGLE_CLIENT_SECRET` は環境変数を参照します。

> 設定ファイルの取り扱いの詳細については、[ファイルによる構成 (Configuration in a file)](server-configuration-file.topic) を参照してください。
> 
{style="tip"}

その後、設定を `OidcEnvConfig` として読み取ることができます。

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

プラグインはこの設定を自動的には読み込みません。`OidcEnvConfig` は値を読み取るための便利な型です。どこから値を取得し、どのように適用するかはアプリケーション側で決定します。

## トークン検証の設定 {id="jwt-config"}

トークンがどのように検証されるかを設定するには、`jwt {}` ブロックを使用します。デフォルト値は安全に設定されているため、必要な場合にのみ変更してください。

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

* `clockSkew` は、`exp` および `nbf` に適用される許容誤差（リーウェイ）を指定します。デフォルトは60秒です。
* `allowedAlgorithms` は、受け入れられる署名アルゴリズムを制限します。このオプションが設定されていない場合、IDトークンはディスカバリードキュメントで告知されているアルゴリズムにフォールバックします。指定できるのはRSAおよびECアルゴリズムのみです。
* `jwkCache` および `jwkRateLimit` は、JWKSエンドポイントへの問い合わせ頻度を制御します。レート制限はデフォルトで有効になっており、1分あたり10リクエストです。制限を超えた場合、トークンを拒否するのではなく `OidcSigningKeyUnavailableException` でリクエストが失敗します。予想されるキャッシュミスのピークトラフィックに対応できるように制限を設定してください。詳細については、[サーバー側の検証失敗の処理](server-oidc-resource-server.md#errors-500)を参照してください。

`none` アルゴリズムおよびすべてのHMACアルゴリズム（`HS256`、`HS384`、`HS512`）は、設定に関係なく常に拒否されます。サードパーティによって発行されたトークンを検証する手段として、共有シークレットは安全ではありません。

`jwkProviderFactory` を `jwkCache` や `jwkRateLimit` と組み合わせることはできません。カスタムのJWKプロバイダーファクトリを提供する場合は、アプリケーション側でキャッシュの管理を行う必要があります。

## 外部プロバイダーなしでのテスト {id="testing"}

`OpenIdTestKeys` はメモリ内キーペアを生成し、そのキーで署名されたトークンを発行します。これを静的メタデータと組み合わせることで、ネットワーク呼び出しを行うことなく、実際の発行者、オーディエンス、アルゴリズム、署名のチェックを実行する完全なOIDCセットアップを構築できます。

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

`jwt(keys)` 関数は、メモリ内の公開鍵を使用するように検証ツールを設定し、許可されるアルゴリズムを制限するため、JWKSリクエストは行われません。

アクセストークンの作成には `keys.accessToken { }` を、IDトークンには `keys.idToken(subject) { }` を使用します。どちらも `issuer`、`audience`、`expiresAt`、およびカスタムの `claim()` 値を受け入れます。

EC署名をテストするには、`rsa()` 関数の代わりに `OpenIdTestKeys.ec()` 関数を使用します。

## 本番環境向けのセキュリティ設定の確認 {id="production"}

プラグインは以下のデフォルトセキュリティ設定を適用します。

* すべてのログインでPKCEが有効になり、`S256` が使用されます。
* 認可状態（authorization state）は、有効期間10分のAES-256-GCM暗号化Cookieに保存されます。
* セッションCookieは `HttpOnly` かつ `SameSite=Lax` であり、開発モード以外では `Secure` です。
* プラグインによって生成されたルートに対してCSRF保護が有効になります。
* すべてのIDトークンで `nonce` と `at_hash` がチェックされます。

本番環境にデプロイする前に、以下の設定を確認してください。

| 設定                           | デフォルト                   | 変更すべき理由                                                                                  |
|--------------------------------|------------------------------|-------------------------------------------------------------------------------------------------|
| `oauth { stateEncryptionKey }` | プロセスごとに新しいランダム鍵 | 再起動時に進行中のログインが中断され、複数インスタンス間でも失敗します                         |
| `sessions { storage }`         | `SessionStorageMemory()`     | 再起動時にセッションが失われ、複数インスタンス間で共有されません                               |
| `bearer { audience }`          | —                            | OAuthの `clientId` を含めてはなりません。[クライアントIDをaudienceとして再利用しない](server-oidc-resource-server.md#audience-overlap) を参照してください |
| `initialDiscoveryAttempts`     | `1`                          | プロバイダーからの応答が1回遅延しただけで、アプリケーションの起動が妨げられる可能性があります |
| `jwt { clockSkew }`            | `60.seconds`                 | クロックが厳密に同期されている場合は、この値を小さくします                                     |
| `discoveryRefreshInterval`     | `15.minutes`                 | プロバイダーが頻繁に鍵をローテーションする場合は、間隔を短くします                             |
| `codeChallengeMethod`          | `S256`                       | PKCEを有効のままにしてください                                                                  |
| `sessions { csrfProtection }`  | `originMatchesHost()`        | CSRF保護を有効のままにしてください                                                              |

プラグインは、最初の3つの設定がこれらのデフォルト値を使用している場合、起動時に警告をログに出力します。本番環境では、これらの警告をエラーとして扱うことを検討してください。

## 実装されている仕様 {id="specs"}

プラグインは、認可コードフローおよびその機能で使用される関連仕様を実装しています。

* [OpenID Connect Core 1.0](https://openid.net/specs/openid-connect-core-1_0.html) — `nonce`、`azp`、`at_hash` を含むIDトークンの検証
* [OpenID Connect Discovery 1.0](https://openid.net/specs/openid-connect-discovery-1_0.html) — [ディスカバリーの仕組み](#discovery)
* [RP-Initiated Logout 1.0](https://openid.net/specs/openid-connect-rpinitiated-1_0.html) — [ユーザーのサインアウト](server-oidc-browser-login.md#logout)
* [RFC 6749](https://www.rfc-editor.org/rfc/rfc6749) §4.1 — 認可コードフロー
* [RFC 6750](https://www.rfc-editor.org/rfc/rfc6750) — ベアラートークンと `WWW-Authenticate` チャレンジ
* [RFC 7636](https://www.rfc-editor.org/rfc/rfc7636) — [PKCE](server-oidc-browser-login.md#pkce)
* [RFC 7662](https://www.rfc-editor.org/rfc/rfc7662) — [トークンイントロスペクション (token introspection)](server-oidc-resource-server.md#introspection)
* [RFC 8707](https://www.rfc-editor.org/rfc/rfc8707) — [リソースインジケーター (resource indicators)](server-oidc-browser-login.md#resource-indicators)
* [RFC 9207](https://www.rfc-editor.org/rfc/rfc9207) — `iss` 認可レスポンスパラメーター
* [RFC 9728](https://www.rfc-editor.org/rfc/rfc9728) — [保護対象リソースメタデータ (protected resource metadata)](server-oidc-resource-server.md#protected-resource)

## 制限事項 {id="limitations"}

* プラグインはJVMでのみ利用可能です。
* APIは実験的（experimental）であり、変更される可能性があります。
* 認可コードフローのみがサポートされています。インプリシット（implicit）フローおよびハイブリッド（hybrid）フローはサポートされていません。
* PKCEは `S256` に固定されています。カスタムのチャレンジ方法は拒否されます。
* 暗号化された（JWE）UserInfoレスポンスはサポートされていません。
* IDトークンを返さないログインコールバックはサポートされていません。OIDCを実装していないプロバイダーに対してアクセストークンのみのログインを行う場合は、[`oauth`](server-oauth.md) プロバイダーを使用してください。
* イントロスペクションエンドポイントはディスカバリーから読み取られません。明示的に設定する必要があります。