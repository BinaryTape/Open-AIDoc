[//]: # (title: セッション)

<show-structure for="chapter" depth="2"/>
<primary-label ref="server-plugin"/>

<var name="plugin_name" value="Sessions"/>
<var name="package_name" value="io.ktor.server.sessions"/>
<var name="artifact_name" value="ktor-server-sessions"/>
<var name="ktor_version_catalog_name" value="ktorLibs.server.sessions"/>

<tldr>
<p>
<b>必要な依存関係</b>: <code>io.ktor:%artifact_name%</code>
</p>
<p><b>コード例</b>:
<a href="https://github.com/ktorio/ktor-documentation/tree/main/codeSnippets/snippets/session-cookie-client">session-cookie-client</a>,
<a href="https://github.com/ktorio/ktor-documentation/tree/main/codeSnippets/snippets/session-cookie-server">session-cookie-server</a>,
<a href="https://github.com/ktorio/ktor-documentation/tree/main/codeSnippets/snippets/session-header-server">session-header-server</a>
</p>

<p>
    <b><Links href="server-native.md" summary="Ktor supports Kotlin/Native and allows you to run a server without an additional runtime or virtual machine.">ネイティブサーバー</Links>のサポート</b>: ✅
</p>

</tldr>

<link-summary>
Sessionsプラグインは、異なるHTTPリクエスト間でデータを永続化するメカニズムを提供します。
</link-summary>

[%plugin_name%](https://api.ktor.io/ktor-server-sessions/io.ktor.server.sessions/-sessions.html)プラグインは、異なるHTTPリクエスト間でデータを永続化するメカニズムを提供します。典型的なユースケースとしては、ログインしたユーザーのIDの保存、ショッピングカートの中身、クライアント側でのユーザー設定の保持などがあります。Ktorでは、Cookieまたはカスタムヘッダーを使用してセッションを実装でき、セッションデータをサーバー上に保存するかクライアントへ渡すかの選択、セッションデータの署名や暗号化などを行うことができます。

このトピックでは、`%plugin_name%`プラグインをインストールして構成し、[ルートハンドラー](server-routing.md#define_route)内でセッションデータにアクセスする方法について説明します。

## 依存関係の追加 {id="add_dependencies"}
セッションのサポートを有効にするには、ビルドスクリプトに `%artifact_name%` アーティファクトを含める必要があります。

<Tabs group="languages">
    <TabItem title="Gradle (Kotlin)" group-key="kotlin">
        <code-block lang="Kotlin" code="            implementation(%ktor_version_catalog_name%)"/>
        <note>
            上記のコードスニペットでは、Ktorの依存関係を指定するために<a href="server-dependencies.topic#using-version-catalog">Ktorバージョンカタログ</a>を使用しています。
        </note>
    </TabItem>
    <TabItem title="Gradle (Groovy)" group-key="groovy">
        <code-block lang="Groovy" code="            implementation %ktor_version_catalog_name%"/>
        <note>
            上記のコードスニペットでは、Ktorの依存関係を指定するために<a href="server-dependencies.topic#using-version-catalog">Ktorバージョンカタログ</a>を使用しています。
        </note>
    </TabItem>
    <TabItem title="Maven" group-key="maven">
        <code-block lang="XML" code="            &lt;dependency&gt;&#10;                &lt;groupId&gt;io.ktor&lt;/groupId&gt;&#10;                &lt;artifactId&gt;%artifact_name%-jvm&lt;/artifactId&gt;&#10;                &lt;version&gt;${ktor_version}&lt;/version&gt;&#10;            &lt;/dependency&gt;"/>
    </TabItem>
</Tabs>

## Sessionsのインストール {id="install_plugin"}

<p>
    アプリケーションに <code>%plugin_name%</code> プラグインを<a href="server-plugins.md#install">インストール</a>するには、
    指定した<Links href="server-modules.md" summary="Modules allow you to structure your application by grouping routes.">モジュール</Links>内の <code>install</code> 関数に渡します。
    次の例は、<code>%plugin_name%</code> をインストールする方法を示しています。
</p>
<list>
    <li>
        <code>embeddedServer()</code> 関数の呼び出し内。
    </li>
    <li>
        <code>Application</code> クラスに明示的に定義された <code>module()</code> 拡張関数内。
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

<p>
    <code>%plugin_name%</code> プラグインは<a href="server-plugins.md#install-route">特定のルートにインストール</a>することもできます。
    これは、アプリケーションの異なるリソースに対して異なる <code>%plugin_name%</code> 設定が必要な場合に便利です。
</p>

## セッション構成の概要 {id="configuration_overview"}
`%plugin_name%` プラグインを構成するには、以下の手順を実行します。
1. *[データクラスの作成](#data_class)*: セッションを構成する前に、セッションデータを格納するための[データクラス](https://kotlinlang.org/docs/data-classes.html)を作成する必要があります。
2. *[サーバーとクライアント間でデータを渡す方法の選択](#cookie_header)*: Cookieまたはカスタムヘッダーを使用します。CookieはプレーンなHTMLアプリケーションに適しており、カスタムヘッダーはAPI向けです。
3. *[セッションペイロードの保存先の選択](#client_server)*: クライアントまたはサーバーを選択します。シリアライズされたセッションデータをCookie/ヘッダー値を使用してクライアントに渡すか、ペイロードをサーバーに保存してセッション識別子のみを渡すことができます。

   サーバーにセッションペイロードを保存したい場合は、*[保存方法の選択](#storages)*が可能です。サーバーメモリ内またはフォルダー内を選択できます。また、セッションデータを保持するためのカスタムストレージを実装することもできます。
4. *[セッションデータの保護](#protect_session)*: クライアントに渡される機密性の高いセッションデータを保護するために、セッションのペイロードに署名および暗号化を行う必要があります。

`%plugin_name%` を構成した後は、[ルートハンドラー](server-routing.md#define_route)内で[セッションデータの取得と設定](#use_sessions)が行えます。

## データクラスの作成 {id="data_class"}

セッションを構成する前に、セッションデータを格納するための[データクラス](https://kotlinlang.org/docs/data-classes.html)を作成する必要があります。
例えば、以下の `UserSession` クラスはセッションIDとページビュー数を格納するために使用されます。

```kotlin
@Serializable
data class UserSession(val id: String, val count: Int)
```

複数のセッションを使用する場合は、複数のデータクラスを作成する必要があります。

## セッションデータの受け渡し: Cookie vs ヘッダー {id="cookie_header"}

### Cookie {id="cookie"}
Cookieを使用してセッションデータを渡すには、`install(Sessions)` ブロック内で指定された名前とデータクラスを指定して `cookie` 関数を呼び出します。
```kotlin
install(Sessions) {
    cookie<UserSession>("user_session")
}
```
上記の例では、`Set-Cookie` ヘッダーに追加された `user_session` 属性を使用してセッションデータがクライアントに渡されます。`cookie` ブロック内で他のCookie属性を構成することもできます。例えば、以下のコードスニペットはCookieのパスと有効期限を指定する方法を示しています。

```kotlin
install(Sessions) {
    cookie<UserSession>("user_session") {
        cookie.path = "/"
        cookie.maxAgeInSeconds = 10
    }
}
```

必要な属性が明示的に公開されていない場合は、`extensions` プロパティを使用します。例えば、`SameSite` 属性は以下のように渡すことができます。
```kotlin
install(Sessions) {
    cookie<UserSession>("user_session") {
        cookie.extensions["SameSite"] = "lax"
    }
}
```
利用可能な構成設定の詳細については、[CookieConfiguration](https://api.ktor.io/ktor-server-sessions/io.ktor.server.sessions/-cookie-configuration/index.html)を参照してください。

> アプリケーションを本番環境に[デプロイ](server-deployment.md)する前に、`secure` プロパティが `true` に設定されていることを確認してください。これにより、[セキュアな接続](server-ssl.md)経由でのみCookieが転送されるようになり、HTTPSダウングレード攻撃からセッションデータを保護できます。
>
{type="warning"}

### ヘッダー {id="header"}
カスタムヘッダーを使用してセッションデータを渡すには、`install(Sessions)` ブロック内で指定された名前とデータクラスを指定して `header` 関数を呼び出します。

```kotlin
install(Sessions) {
    header<CartSession>("cart_session")
}
```

上記の例では、`cart_session` カスタムヘッダーを使用してセッションデータがクライアントに渡されます。
クライアント側では、セッションデータを取得するために各リクエストにこのヘッダーを付加する必要があります。

> [CORS](server-cors.md) プラグインを使用してクロスオリジンリクエストを処理する場合は、以下のように `CORS` 構成にカスタムヘッダーを追加してください。
> ```kotlin
> install(CORS) {
>     allowHeader("cart_session")
>     exposeHeader("cart_session")
> }
> ```

### 変更された場合のみセッションデータを送信する {id="send_only_if_modified"}

デフォルトでは、Ktorはセッションデータが変更されていない場合でも、すべてのレスポンスでセッションデータを送信します。

変更された場合にのみセッションデータを送信するには、セッション構成で `sendOnlyIfModified` フラグを有効にします。

```kotlin
install(Sessions) {
    cookie<MySession>("SESSION") {
        sendOnlyIfModified = true
    }
}
```

このオプションは、[Cookie](#cookie)ベースと[ヘッダー](#header)ベースの両方のセッションで利用可能です。

## セッションペイロードの保存先: クライアント vs サーバー {id="client_server"}

Ktorでは、セッションデータを次の2つの方法で管理できます。
- _クライアントとサーバー間でセッションデータを受け渡す_。
   
  [cookieまたはheader](#cookie_header)関数にセッション名のみを渡した場合、セッションデータはクライアントとサーバー間で受け渡されます。この場合、クライアントに渡される機密性の高いセッションデータを保護するために、セッションのペイロードに[署名と暗号化](#protect_session)を行う必要があります。
- _サーバー上にセッションデータを保存し、クライアントとサーバー間ではセッションIDのみを受け渡す_。
   
  この場合、サーバー上の[どこにペイロードを保存するか](#storages)を選択できます。例えば、メモリ内、指定されたフォルダー内にセッションデータを保存したり、独自のカスタムストレージを実装したりできます。

## サーバーでのセッションペイロードの保存 {id="storages"}

Ktorでは、セッションデータを[サーバー上に保存](#client_server)し、サーバーとクライアント間ではセッションIDのみを受け渡すことができます。この場合、サーバー上のどこにペイロードを保持するかを選択できます。

### インメモリストレージ {id="in_memory_storage"}
[SessionStorageMemory](https://api.ktor.io/ktor-server-sessions/io.ktor.server.sessions/-session-storage-memory/index.html) を使用すると、セッションのコンテンツをメモリ内に保存できます。このストレージはサーバーの実行中にデータを保持し、サーバーが停止すると情報は破棄されます。例えば、以下のようにサーバーメモリにCookieを保存できます。

```kotlin
cookie<CartSession>("cart_session", SessionStorageMemory()) {
}
```

完全なサンプルはこちらで確認できます: [session-cookie-server](https://github.com/ktorio/ktor-documentation/tree/main/codeSnippets/snippets/session-cookie-server)

> `SessionStorageMemory` は開発目的専用であることに注意してください。

### ディレクトリストレージ {id="directory_storage"}

[directorySessionStorage](https://api.ktor.io/ktor-server-sessions/io.ktor.server.sessions/directory-session-storage.html) を使用して、指定したディレクトリ下のファイルにセッションデータを保存できます。例えば、`build/.sessions` ディレクトリ下のファイルにセッションデータを保存するには、次のように `directorySessionStorage` を作成します。
```kotlin
header<CartSession>("cart_session", directorySessionStorage(File("build/.sessions"))) {
}
```

完全なサンプルはこちらで確認できます: [session-header-server](https://github.com/ktorio/ktor-documentation/tree/main/codeSnippets/snippets/session-header-server)

### カスタムストレージ {id="custom_storage"}

Ktorは、カスタムストレージを実装できる [SessionStorage](https://api.ktor.io/ktor-server-sessions/io.ktor.server.sessions/-session-storage/index.html) インターフェースを提供しています。
```kotlin
interface SessionStorage {
    suspend fun invalidate(id: String)
    suspend fun write(id: String, value: String)
    suspend fun read(id: String): String
}
```
3つの関数はすべて[サスペンディング関数](https://kotlinlang.org/docs/composing-suspending-functions.html)です。[SessionStorageMemory](https://github.com/ktorio/ktor/blob/main/ktor-server/ktor-server-plugins/ktor-server-sessions/common/src/io/ktor/server/sessions/SessionStorageMemory.kt) を参考にすることができます。

## セッションデータの保護 {id="protect_session"}

### セッションデータの署名 {id="sign_session"}

セッションデータに署名すると、セッション内容の改ざんを防ぐことができますが、ユーザーはその内容を閲覧することができます。
セッションに署名するには、署名キーを `SessionTransportTransformerMessageAuthentication` のコンストラクタに渡し、このインスタンスを `transform` 関数に渡します。

```kotlin
install(Sessions) {
    val secretSignKey = "6819b57a326945c1968f45236589".hexToByteArray()
    cookie<CartSession>("cart_session", SessionStorageMemory()) {
        cookie.path = "/"
        transform(SessionTransportTransformerMessageAuthentication(secretSignKey))
    }
}
```

`SessionTransportTransformerMessageAuthentication` はデフォルトの認証アルゴリズムとして `HmacSHA256` を使用しますが、変更することも可能です。

### セッションデータの署名と暗号化 {id="sign_encrypt_session"}

セッションデータの署名と暗号化を行うことで、セッション内容の読み取りと改ざんの両方を防ぎます。
セッションに署名および暗号化を行うには、暗号化/署名キーを `SessionTransportTransformerEncrypt` のコンストラクタに渡し、このインスタンスを `transform` 関数に渡します。

```kotlin
install(Sessions) {
    val secretEncryptKey = "00112233445566778899aabbccddeeff".hexToByteArray()
    val secretSignKey = "6819b57a326945c1968f45236589".hexToByteArray()
    cookie<UserSession>("user_session") {
        cookie.path = "/"
        cookie.maxAgeInSeconds = 10
        transform(SessionTransportTransformerEncrypt(secretEncryptKey, secretSignKey))
    }
}
```

> Ktorバージョン `3.0.0` で[暗号化方式がアップデートされました](migrating-3.md#session-encryption-method-update)。以前のバージョンから移行する場合は、既存のセッションとの互換性を確保するために `SessionTransportTransformerEncrypt` のコンストラクタで `backwardCompatibleRead` プロパティを使用してください。
>
{style="note"}

デフォルトでは、`SessionTransportTransformerEncrypt` は `AES` および `HmacSHA256` アルゴリズムを使用しますが、これらは変更可能です。

> 署名/暗号化キーをコード内に直接記述しないでください。[設定ファイル](server-configuration-file.topic#configuration-file-overview)のカスタムグループを使用して署名/暗号化キーを保持し、[環境変数](server-configuration-file.topic#environment-variables)を使用して初期化することができます。
>
{type="warning"}

## セッション内容の取得と設定 {id="use_sessions"}
特定の[ルート](server-routing.md)でセッション内容を設定するには、`call.sessions` プロパティを使用します。`set` メソッドを使用すると、新しいセッションインスタンスを作成できます。

```kotlin
get("/login") {
    call.sessions.set(UserSession(id = "123abc", count = 0))
    call.respondRedirect("/user")
}
```

セッション内容を取得するには、登録されているセッション型のいずれかを型パラメータとして受け取る `get` を呼び出します。

```kotlin
get("/user") {
    val userSession = call.sessions.get<UserSession>()
    if (userSession != null) {
}
```

セッションを変更する（例えば、カウンターをインクリメントする）には、データクラスの `copy` メソッドを呼び出す必要があります。

```kotlin
get("/user") {
    val userSession = call.sessions.get<UserSession>()
    if (userSession != null) {
        call.sessions.set(userSession.copy(count = userSession.count + 1))
        call.respondText("Session ID is ${userSession.id}. Reload count is ${userSession.count}.")
    } else {
        call.respondText("Session doesn't exist or is expired.")
    }
}
```

何らかの理由でセッションをクリアする必要がある場合（例えば、ユーザーがログアウトしたときなど）は、`clear` 関数を呼び出します。

```kotlin
get("/logout") {
    call.sessions.clear<UserSession>()
    call.respondRedirect("/user")
}
```

完全なサンプルはこちらで確認できます: [session-cookie-client](https://github.com/ktorio/ktor-documentation/tree/main/codeSnippets/snippets/session-cookie-client)

## セッションの遅延取得 {id="deferred-session-retrieval"}

デフォルトでは、Ktorはルートが実際に必要としているかどうかにかかわらず、セッションを含むすべてのリクエストに対してストレージからセッションの読み取りを試みます。この動作は、特にカスタムセッションストレージを使用しているアプリケーションにおいて、不要なオーバーヘッドを引き起こす可能性があります。

`io.ktor.server.sessions.deferred` システムプロパティを有効にすることで、セッションの読み込みを遅延させることができます。

```kotlin
System.setProperty("io.ktor.server.sessions.deferred", "true")
```

## 例 {id="examples"}

以下の実行可能な例は、`%plugin_name%` プラグインの使用方法を示しています。

- [session-cookie-client](https://github.com/ktorio/ktor-documentation/tree/main/codeSnippets/snippets/session-cookie-client): [Cookie](#cookie) を使用して、[署名および暗号化](#sign_encrypt_session)されたセッションペイロードを[クライアント](#client_server)に渡す方法を示します。
- [session-cookie-server](https://github.com/ktorio/ktor-documentation/tree/main/codeSnippets/snippets/session-cookie-server): セッションペイロードを[サーバーメモリ](#in_memory_storage)に保持し、[Cookie](#cookie) を使用して[署名済み](#sign_session)セッションIDをクライアントに渡す方法を示します。
- [session-header-server](https://github.com/ktorio/ktor-documentation/tree/main/codeSnippets/snippets/session-header-server): セッションペイロードをサーバー上の[ディレクトリストレージ](#directory_storage)に保持し、[カスタムヘッダー](#header)を使用して[署名済み](#sign_session)セッションIDをクライアントに渡す方法を示します。