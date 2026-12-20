[//]: # (title: Ktor 3.2.0 の新機能)

<show-structure for="chapter,procedure" depth="2"/>

_[リリース日: 2025年6月12日](releases.md#release-details)_

この機能リリースの主なハイライトは以下のとおりです:

* [バージョンカタログ](#published-version-catalog)
* [依存性の注入](#dependency-injection)
* [ファーストクラスの HTMX サポート](#htmx-integration)
* [中断可能なモジュール関数](#suspendable-module-functions)

## Ktor Server {id="ktor-server"}

### 中断可能なモジュール関数 {id="suspendable-module-functions"}

Ktor 3.2.0 以降、[アプリケーションモジュール](server-modules.md)で中断可能関数（suspendable functions）がサポートされるようになりました。

> suspend モジュールのサポート導入に伴い、開発モードでの自動リロード（auto-reload）はブロッキング関数参照では動作しなくなりました。詳細については、[開発モードの自動リロードのリグレッション](#regression)を参照してください。
>
{style="warning"}

以前は、Ktor モジュール内で非同期関数を追加するには `runBlocking` ブロックが必要であり、サーバー作成時にデッドロックを引き起こす可能性がありました。

```kotlin
fun Application.installEvents() {
    val kubernetesConnection = runBlocking {
        connect(property<KubernetesConfig>("app.events"))
    }
}
```

今後は `suspend` キーワードを使用できるようになり、アプリケーション起動時に非同期コードを実行できます。

```kotlin
suspend fun Application.installEvents() {
    val kubernetesConnection = connect(property<KubernetesConfig>("app.events"))
}
```

#### モジュールの並行読み込み {id="concurrent-module-loading"}

Gradle プロパティに `ktor.application.startup = concurrent` を追加することで、モジュールの並行読み込みを有効化（オプトイン）することもできます。
これにより、すべてのアプリケーションモジュールが個別に起動されるため、あるモジュールが中断（suspend）しても他のモジュールはブロックされません。
これにより、依存性の注入における非シーケンシャル（非順次）な読み込みが可能になり、場合によっては読み込みが高速化されます。

詳細については、[並行モジュール](server-modules.md#concurrent-modules)を参照してください。

### 設定ファイルのデシリアライズ {id="configuration-file-deserialization"}

Ktor 3.2.0 では、`Application` クラスに新しい `.property()` 拡張関数が追加され、型付けされた設定の読み込みが導入されました。構造化された設定セクションを Kotlin のデータクラスに直接デシリアライズできるようになりました。

この機能により設定値へのアクセス方法が簡素化され、ネストされた設定やグループ化された設定を扱う際のボイラープレートが大幅に削減されます。

次の **application.yaml** ファイルを考えてみましょう:

```yaml
database:
   url: "$DATABASE_URL:jdbc:postgresql://localhost:5432/postgres"
   username: "$DATABASE_USER:ktor_admin"
   password: "$DATABASE_PASSWORD:ktor123!"
```

以前は、各設定値を個別に取得する必要がありました。新しい `.property()` 拡張関数を使用すると、設定セクション全体を一度に読み込むことができます:

<compare>
<code-block lang="kotlin" code="data class DatabaseConfig(&#10;    val url: String,&#10;    val username: String,&#10;    val password: String? = null,&#10;)&#10;&#10;fun Application.module() {&#10;  val databaseConfig = DatabaseConfig(&#10;    url = environment.config.property(&quot;database.url&quot;).getString(),&#10;    username = environment.config.property(&quot;database.username&quot;).getString(),&#10;    password = environment.config.property(&quot;database.password&quot;).getString(),&#10;  )&#10;  // use configuration&#10;}"/>
<code-block lang="kotlin" code="@Serializable &#10;data class DatabaseConfig(&#10;    val url: String,&#10;    val username: String,&#10;    val password: String? = null,&#10;)&#10;&#10;fun Application.module() {&#10;  val databaseConfig: DatabaseConfig = property(&quot;database&quot;)&#10;  // use configuration&#10;}"/>
</compare>

この機能は HOCON と YAML の両方の設定フォーマットをサポートし、デシリアライズには `kotlinx.serialization` を使用します。

### `ApplicationTestBuilder` で `client` が設定可能に {id="applicationtestbuilder-has-a-configurable-client"}

Ktor 3.2.0 以降、`ApplicationTestBuilder` クラスの `client` プロパティがミュータブル（変更可能）になりました。以前は読み取り専用でした。
この変更により、独自のテストクライアントを設定し、`ApplicationTestBuilder` クラスが利用可能な場所であればどこでも再利用できるようになります。例えば、拡張関数内からクライアントにアクセスできます:

```kotlin
@Test
fun testRouteAfterAuthorization() = testApplication {
    // Pre-configure the client
    client = createClient {
        install(ContentNegotiation) {
            json()
        }
            
        defaultRequest { 
            contentType(ContentType.Application.Json)
        }
    }

    // Reusable test step extracted into an extension-function
    auth(token = AuthToken("swordfish"))

    val response = client.get("/route")
    assertEquals(OK, response.status)
}

private fun ApplicationTestBuilder.auth(token: AuthToken) {
    val response = client.post("/auth") {
        setBody(token)
    }
    assertEquals(OK, response.status)
}
```

### 依存性の注入 (Dependency injection) {id="dependency-injection"}

Ktor 3.2.0 では依存性の注入（DI: Dependency Injection）サポートが導入され、設定ファイルやアプリケーションコードから直接依存関係を管理および接続することが容易になりました。新しい DI プラグインは依存関係の解決を簡素化し、非同期読み込みをサポートし、自動クリーンアップを提供し、テストとスムーズに統合されます。

<var name="artifact_name" value="ktor-server-di" />
<var name="ktor_version_catalog_name" value="ktorLibs.server.di"/>

DI を使用するには、ビルドスクリプトに `%artifact_name%` アーティファクトを含めます:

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

#### 基本的な依存関係の登録 {id="basic-dependency-registration"}

ラムダ、関数参照、またはコンストラクタ参照を使用して依存関係を登録できます:

```kotlin
dependencies {
  // Lambda-based
  provide<GreetingService> { GreetingServiceImpl() }

  // Function references
  provide<GreetingService>(::GreetingServiceImpl)
  provide(BankServiceImpl::class)
  provide(::createBankTeller)

  // Registering a lambda as a dependency
  provide<() -> GreetingService> { { GreetingServiceImpl() } }
}
```

#### 設定ベースの依存関係の登録 {id="configuration-based-dependency-registration"}

設定ファイル内のクラスパス参照を使用して、宣言的に依存関係を設定できます。これは関数参照とクラス参照の両方をサポートしています:

```yaml
# application.yaml
ktor:
  application:
    dependencies:
      - com.example.RepositoriesKt.provideDatabase
      - com.example.UserRepository
database:
  connectionUrl: postgres://localhost:3037/admin
```

```kotlin
// Repositories.kt
fun provideDatabase(@Property("database.connectionUrl") connectionUrl: String): Database =
  PostgresDatabase(connectionUrl)

class UserRepository(val db: Database) {
  // implementation 
}
```

引数は `@Property` や `@Named` などのアノテーションを通じて自動的に解決されます。

#### 依存関係の解決と注入 {id="dependency-resolution-and-injection"}

##### 依存関係の解決 {id="resolving-dependencies"}

依存関係を解決するには、プロパティ委譲または直接解決を使用できます:

```kotlin
// Using property delegation
val service: GreetingService by dependencies

// Direct resolution
val service = dependencies.resolve<GreetingService>()
```

##### 非同期な依存関係の解決 {id="asynchronous-dependency-resolution"}

非同期読み込みをサポートするために、中断関数（suspending functions）を使用できます:

```kotlin
suspend fun Application.installEvents() {
  val kubernetesConnection = dependencies.resolve() // suspends until provided
}

suspend fun Application.loadEventsConnection() {
  dependencies.provide {
    connect(property<KubernetesConfig>("app.events"))
  }
}
```

DI プラグインは、すべての依存関係の準備が整うまで `resolve()` の呼び出しを自動的に中断します。

##### アプリケーションモジュールへの注入 {id="injecting-into-application-modules"}

モジュールのパラメータを指定することで、アプリケーションモジュールに直接依存関係を注入できます。Ktor は DI コンテナからそれらを解決します:

```yaml
ktor:
  application:
    dependencies:
      - com.example.PrintStreamProviderKt
    modules:
      - com.example.LoggingKt.logging
```

```kotlin
fun Application.logging(printStreamProvider: () -> PrintStream) {
    dependencies {
        provide<Logger> { SimpleLogger(printStreamProvider()) }
    }
}
```

特定のキーを持つ依存関係を注入するには、`@Named` を使用します:

```kotlin
fun Application.userRepository(@Named("mongo") database: Database) {
    // Uses the dependency named "mongo"
}
```

##### プロパティおよび設定の注入 {id="property-and-configuration-injection"}

設定値を直接注入するには `@Property` を使用します:

```yaml
connection:
  domain: api.example.com
  path: /v1
  protocol: https
```

```kotlin
val connection: Connection = application.property("connection")
```

これにより構造化された設定の扱いが簡素化され、プリミティブ型の自動パースがサポートされます。

詳細および高度な使用法については、[依存性の注入](server-dependency-injection.md)を参照してください。

### `testApplication` 内でアプリケーションインスタンスへアクセス {id="access-the-application-instance-in-testapplication"}

`ApplicationTestBuilder.application` プロパティを使用して、`testApplication {}` ブロックから実行中の `Application` インスタンスに直接アクセスできるようになりました。

以前は、`Application` インスタンスはネストされた `application {}` 設定ブロック内でのみ利用可能であったため、テストの後半でアプリケーションを参照することが困難でした。新しい `application` プロパティにより、設定および起動後に同じインスタンスが公開されます。

次の例では、`application` プロパティを使用してプラグインがインストールされたことをアサートしています:

```kotlin
@Test
fun testAccessApplicationInstance() = testApplication {
    // Configures the application
    application {
        install(CORS)
    }

    // Ensures the application is started
    startApplication()

    // Accesses the same Application instance from the test
    val app: Application = application

    assertTrue(app.pluginOrNull(CORS) != null)
}
```

### 開発モードの自動リロードにおけるリグレッション {id="regression"}

中断関数のサポートに伴う副作用として、ブロッキング関数参照（`Application::myModule`）がキャスト時に無名内部クラスにラップされるようになりました。これにより、関数名が安定した参照として保持されなくなるため、自動リロードが機能しなくなります。

つまり、`development` モードでの自動リロードは、suspend 関数モジュールおよび設定参照でのみ機能します:

```kotlin
// Suspend function reference
embeddedServer(Netty, port = 8080, module = Application::mySuspendModule)

// Configuration reference
ktor {
    application {
        modules = [ com.example.ApplicationKt.mySuspendModule ]
    }
}
```

## Ktor Client {id="ktor-client"}

### `SaveBodyPlugin` および `HttpRequestBuilder.skipSavingBody()` の非推奨化 {id="savebodyplugin-and-httprequestbuilder-skipsavingbody-are-deprecated"}

Ktor 3.2.0 より前は、`SaveBodyPlugin` がデフォルトでインストールされていました。これはレスポンスボディ全体をメモリにキャッシュし、複数回アクセスできるようにするものでした。レスポンスボディの保存を回避するには、プラグインを明示的に無効にする必要がありました。

Ktor 3.2.0 以降、`SaveBodyPlugin` は非推奨となり、すべての非ストリーミングリクエストに対してレスポンスボディを自動的に保存する新しい内部プラグインに置き換えられました。これによりリソース管理が改善され、HTTP レスポンスのライフサイクルが簡素化されます。

`HttpRequestBuilder.skipSavingBody()` も非推奨となりました。ボディをキャッシュせずにレスポンスを処理する必要がある場合は、代わりにストリーミングアプローチを使用してください。

<compare first-title="Before" second-title="After">

```kotlin
val file = client.get("/some-file") {
    skipSavingBody()
}.bodyAsChannel()
saveFile(file)
```
```kotlin
client.prepareGet("/some-file").execute { response ->
    saveFile(response.bodyAsChannel())
}
```

</compare>

このアプローチではレスポンスを直接ストリーミングし、ボディがメモリに保存されるのを防ぎます。

### 拡張関数 `.wrapWithContent()` および `.wrap()` の非推奨化 {id="the-wrapwithcontent-and-wrap-extension-functions-are-deprecated"}

Ktor 3.2.0 では、新しい `.replaceResponse()` 関数の導入に伴い、拡張関数 [`.wrapWithContent()`](https://api.ktor.io/ktor-client-core/io.ktor.client.plugins.observer/wrap-with-content.html) および [`.wrap()`](https://api.ktor.io/ktor-client-core/io.ktor.client.plugins.observer/wrap.html) が非推奨となりました。

`.wrapWithContent()` および `.wrap()` 関数は、元のレスポンスボディを 1 回しか読み取れない `ByteReadChannel` に置き換えます。新しいチャンネルを返す関数の代わりに同じチャンネルインスタンスが直接渡された場合、ボディを複数回読み取ると失敗します。最初に読み取ったプラグインがボディを消費してしまうため、レスポンスボディにアクセスする異なるプラグイン間の互換性が損なわれる可能性があります:

```kotlin
// Replaces the body with a channel decoded once from rawContent
val decodedBody = decode(response.rawContent)
val decodedResponse = call.wrapWithContent(decodedBody).response

// The first call returns the body
decodedResponse.bodyAsText()

// Subsequent calls return an empty string
decodedResponse.bodyAsText() 
```

この問題を回避するには、代わりに `.replaceResponse()` 関数を使用してください。
この関数はアクセスごとに新しいチャンネルを返すラムダを受け取るため、他のプラグインとの安全な連携が保証されます:

```kotlin
// Replaces the body with a new decoded channel on each access
call.replaceResponse {
    decode(response.rawContent)
}
```

### 解決された IP アドレスへのアクセス {id="access-resolved-ip-address"}

`io.ktor.network.sockets.InetSocketAddress` インスタンスで新しい `.resolveAddress()` 関数を使用できるようになりました。
この関数により、関連付けられたホストの解決済み生（raw）IP アドレスを取得できます:

```kotlin
val address = InetSocketAddress("sample-proxy-server", 1080)
val rawAddress = address.resolveAddress()
```

解決された IP アドレスを `ByteArray` として返します。アドレスを解決できない場合は `null` を返します。
返される `ByteArray` のサイズは IP バージョンによって異なり、IPv4 アドレスの場合は 4 バイト、IPv6 アドレスの場合は 16 バイトになります。
JS および Wasm プラットフォームでは、`.resolveAddress()` は常に `null` を返します。

### HTTP キャッシュのクリア {id="http-cache-clearing"}

必要に応じてキャッシュされた HTTP レスポンスをクリアするために、[`CacheStorage`](https://api.ktor.io/ktor-client-core/io.ktor.client.plugins.cache.storage/-cache-storage/index.html) の新しいメソッドを使用できるようになりました。

- `.removeAll(url)`: 指定された URL に一致するすべてのキャッシュエントリを削除します。
- `.remove(url, varyKeys)`: 指定された URL と `Vary` キーに一致する特定のキャッシュエントリを削除します。

これらのメソッドにより、キャッシュの無効化や、古くなったキャッシュレスポンスまたは特定のキャッシュレスポンスの管理をより細かく制御できるようになります。

## Shared {id="shared"}

### HTMX の統合 {id="htmx-integration"}

Ktor 3.2.0 では、`hx-get` や `hx-swap` などの HTML 属性を介して動的なインタラクションを可能にするモダンな JavaScript ライブラリである [HTMX](https://htmx.org/) の実験的サポートが導入されました。Ktor の HTMX 統合により、以下が提供されます:

- ヘッダーに基づいて HTMX リクエストを処理する、HTMX を考慮したルーティング。
- Kotlin で HTMX 属性を生成するための HTML DSL 拡張。
- 文字列リテラルを排除するための HTMX ヘッダー定数および値。

Ktor の HTMX サポートは、3 つの実験的モジュールで利用可能です:

| Module             | Description                                |
|--------------------|--------------------------------------------|
| `ktor-htmx`        | コア定義とヘッダー定数 |
| `ktor-htmx-html`   | Kotlin HTML DSL との統合 |
| `ktor-server-htmx` | HTMX 固有のリクエストに対するルーティングサポート |

すべての API には `@ExperimentalKtorApi` のマークが付けられており、`@OptIn(ExperimentalKtorApi::class)` によるオプトインが必要です。
詳細については、[HTMX 統合](htmx-integration.md)を参照してください。

### Unix ドメインソケット {id="unix-domain-sockets"}

3.2.0 では、Ktor クライアントを設定して Unix ドメインソケットに接続したり、Ktor サーバーを設定してそのようなソケットをリッスンしたりできるようになりました。
現在、Unix ドメインソケットは CIO エンジンでのみサポートされています。

サーバー設定の例:

```kotlin
val server = embeddedServer(CIO, configure = {
    unixConnector("/tmp/test-unix-socket-ktor.sock")
}) {
    routing {
        get("/") {
            call.respondText("Hello, Unix socket world!")
        }
    }
}
```

Ktor クライアントを使用してそのソケットに接続する例:

```kotlin
val client = HttpClient(CIO)

val response: HttpResponse = client.get("/") {
    unixSocket("/tmp/test-unix-socket-ktor.sock")
}
```

[デフォルトリクエスト](client-default-request.md#unix-domain-sockets)で Unix ドメインソケットを使用することもできます。

### ヘッダーおよびパラメータ構築用の新しい `.appendAll()` オーバーロード {id="new-appendall-overloads-for-building-headers-and-parameters"}

[`StringValuesBuilder.appendAll()`](https://api.ktor.io/ktor-utils/io.ktor.util/append-all.html) 関数に、`Map` または `vararg Pair` を受け取る新しいオーバーロードが追加されました。これにより、単一の呼び出しで複数の値を追加できるようになり、ヘッダー、URL パラメータ、その他の `StringValues` ベースのコレクションの構築が簡素化されます。

次の例は、これらの新しいオーバーロードを使用する方法を示しています:

```kotlin
val headers = buildHeaders {
    // Using Map
    appendAll(mapOf("foo" to "bar", "baz" to "qux"))
    appendAll(mapOf("test" to listOf("1", "2", "3")))

    // Using vararg Pair
    appendAll("foo" to "bar", "baz" to "qux")
    appendAll("test" to listOf("1", "2", "3"))
}
```

## インフラストラクチャ {id="infrastructure"}

### 公開されたバージョンカタログ {id="published-version-catalog"}

今回のリリースにより、公式に[公開されたバージョンカタログ](server-dependencies.topic#using-version-catalog)を使用して、単一のソースからすべての Ktor 依存関係を管理できるようになりました。これにより、依存関係で Ktor のバージョンを手動で宣言する必要がなくなります。

プロジェクトにカタログを追加するには、**settings.gradle.kts** で Gradle のバージョンカタログを設定し、モジュールの **build.gradle.kts** ファイルでそれを参照します:

<Tabs>
<TabItem title="settings.gradle.kts">

```kotlin
dependencyResolutionManagement {
    versionCatalogs {
        create("ktorLibs") {
            from("io.ktor:ktor-version-catalog:%ktor_version%")
        }
    }
}
```

</TabItem>
<TabItem title="build.gradle.kts">

```kotlin
dependencies {
    implementation(ktorLibs.client.core)
    implementation(ktorLibs.client.cio)
    // ...
}
```

</TabItem>
</Tabs>

## Gradle プラグイン {id="gradle-plugin"}

### 開発モードの有効化 {id="enabling-development-mode"}

Ktor 3.2.0 では、開発モードの有効化が簡単になりました。以前は、開発モードを有効にするには `application` ブロック内での明示的な設定が必要でした。現在は、`ktor.development` プロパティを使用して、動的または明示的に有効化できます:

* プロジェクトプロパティに基づいて開発モードを動的に有効化する。
  ```kotlin
    ktor {
        development = project.ext.has("development")
    }
  ```
* 開発モードを明示的に true に設定する。

    ```kotlin
    ktor {
        development = true
    }
    ```

デフォルトでは、Gradle プロジェクトプロパティまたはシステムプロパティ `io.ktor.development` のいずれかが定義されている場合、`ktor.development` の値は自動的に解決されます。これにより、Gradle CLI フラグを使用して直接開発モードを有効にできます:

```bash
./gradlew run -Pio.ktor.development=true
```