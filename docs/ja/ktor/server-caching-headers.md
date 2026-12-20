[//]: # (title: Caching headers（キャッシュヘッダー）)

<show-structure for="chapter" depth="2"/>
<primary-label ref="server-plugin"/>

<var name="plugin_name" value="CachingHeaders"/>
<var name="package_name" value="io.ktor.server.plugins.cachingheaders"/>
<var name="artifact_name" value="ktor-server-caching-headers"/>
<var name="ktor_version_catalog_name" value="ktorLibs.server.cachingHeaders"/>

<tldr>
<p>
<b>必要な依存関係</b>: <code>io.ktor:%artifact_name%</code>
</p>
<var name="example_name" value="caching-headers"/>

<p>
    <b>コード例</b>:
    <a href="https://github.com/ktorio/ktor-documentation/tree/main/codeSnippets/snippets/%example_name%">
        %example_name%
    </a>
</p>

<p>
    <b><Links href="server-native.md" summary="KtorはKotlin/Nativeをサポートしており、追加のランタイムや仮想マシンなしでサーバーを実行できます。">Nativeサーバー</Links>のサポート</b>: ✅
</p>

</tldr>

[CachingHeaders](https://api.ktor.io/ktor-server-caching-headers/io.ktor.server.plugins.cachingheaders/-caching-headers.html) プラグインは、HTTPキャッシュに使用される `Cache-Control` および `Expires` ヘッダーを設定する機能を追加します。[キャッシュの設定](#configure)は以下の方法で行うことができます:
- 画像、CSS、JavaScriptファイルなど、特定のコンテンツタイプに対して異なるキャッシュ戦略を設定する。
- さまざまなレベルでキャッシュオプションを指定する: アプリケーションレベルでグローバルに、ルートレベルで、または特定の呼び出し（call）に対して。

## 依存関係の追加 {id="add_dependencies"}

<p>
    <code>%plugin_name%</code> を使用するには、ビルドスクリプトに <code>%artifact_name%</code> アーティファクトを追加します:
</p>

<Tabs group="languages">
    <TabItem title="Gradle (Kotlin)" group-key="kotlin">
        <code-block lang="Kotlin" code="            implementation(%ktor_version_catalog_name%)"/>
        <note>
            上記のコードスニペットでは、Ktorの依存関係を指定するために <a href="server-dependencies.topic#using-version-catalog">
            Ktor バージョンカタログ</a> を使用しています。
        </note>
    </TabItem>
    <TabItem title="Gradle (Groovy)" group-key="groovy">
        <code-block lang="Groovy" code="            implementation %ktor_version_catalog_name%"/>
        <note>
            上記のコードスニペットでは、Ktorの依存関係を指定するために <a href="server-dependencies.topic#using-version-catalog">
            Ktor バージョンカタログ</a> を使用しています。
        </note>
    </TabItem>
    <TabItem title="Maven" group-key="maven">
        <code-block lang="XML" code="            &lt;dependency&gt;&#10;                &lt;groupId&gt;io.ktor&lt;/groupId&gt;&#10;                &lt;artifactId&gt;%artifact_name%-jvm&lt;/artifactId&gt;&#10;                &lt;version&gt;${ktor_version}&lt;/version&gt;&#10;            &lt;/dependency&gt;"/>
    </TabItem>
</Tabs>

## %plugin_name% のインストール {id="install_plugin"}

<p>
    アプリケーションに <code>%plugin_name%</code> プラグインを<a href="server-plugins.md#install">インストール</a>するには、
    指定した<Links href="server-modules.md" summary="モジュールを使用すると、ルートをグループ化してアプリケーションを構造化できます。">モジュール</Links>内の <code>install</code> 関数に渡します。
    以下の例は、<code>%plugin_name%</code> をインストールする方法を示しています:
</p>
<list>
    <li>
        <code>embeddedServer()</code> 関数呼び出し内でのインストール。
    </li>
    <li>
        <code>Application</code> クラス上で明示的に定義された <code>module()</code> 拡張関数内でのインストール。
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

`%plugin_name%` をインストールした後、さまざまなコンテンツタイプに対するキャッシュ設定を[構成](#configure)できます。

## キャッシュの設定 {id="configure"}
`%plugin_name%` プラグインを設定するには、特定の `ApplicationCall` およびコンテンツタイプに対して指定したキャッシュオプションを提供する [options](https://api.ktor.io/ktor-server-caching-headers/io.ktor.server.plugins.cachingheaders/-caching-headers-config/options.html) 関数を定義する必要があります。[caching-headers](https://github.com/ktorio/ktor-documentation/tree/main/codeSnippets/snippets/caching-headers) の例にある以下のコードスニペットは、プレーンテキストとHTMLに対して `max-age` オプション付きの `Cache-Control` ヘッダーを追加する方法を示しています:

```kotlin
fun Application.module() {
    routing {
        install(CachingHeaders) {
            options { call, content ->
                when (content.contentType?.withoutParameters()) {
                    ContentType.Text.Plain -> CachingOptions(CacheControl.MaxAge(maxAgeSeconds = 3600))
                    ContentType.Text.Html -> CachingOptions(CacheControl.MaxAge(maxAgeSeconds = 60))
                    else -> null
                }
            }
        }
    }
}
```

[CachingOptions](https://api.ktor.io/ktor-http/io.ktor.http.content/-caching-options/index.html) オブジェクトは、パラメータとして `Cache-Control` および `Expires` ヘッダーの値を受け取ります:

* `cacheControl` パラメータは [CacheControl](https://api.ktor.io/ktor-http/io.ktor.http/-cache-control/index.html) の値を受け取ります。`CacheControl.MaxAge` を使用して `max-age` パラメータと関連する設定（可視性、再検証オプションなど）を指定できます。`CacheControl.NoCache` や `CacheControl.NoStore` を使用してキャッシュを無効化することもできます。
* `expires` パラメータを使用すると、`Expires` ヘッダーを `GMTDate` または `ZonedDateTime` の値として指定できます。

### ルートレベル {id="configure-route"}

プラグインはグローバルだけでなく、[特定のルート](server-plugins.md#install-route)にインストールすることもできます。たとえば、以下の例は `/index` ルートに対して指定したキャッシュヘッダーを追加する方法を示しています:

```kotlin
route("/index") {
    install(CachingHeaders) {
        options { call, content -> CachingOptions(CacheControl.MaxAge(maxAgeSeconds = 1800)) }
    }
    get {
        call.respondText("Index page")
    }
}
```

### 呼び出し（Call）レベル {id="configure-call"}

よりきめ細かなキャッシュ設定が必要な場合は、`ApplicationCall.caching` プロパティを使用して呼び出しレベルでキャッシュオプションを設定できます。以下の例は、ユーザーがログインしているかどうかに応じてキャッシュオプションを設定する方法を示しています:

```kotlin
route("/profile") {
    get {
        val userLoggedIn = true
        if(userLoggedIn) {
            call.caching = CachingOptions(CacheControl.NoStore(CacheControl.Visibility.Private))
            call.respondText("Profile page")
        } else {
            call.caching = CachingOptions(CacheControl.MaxAge(maxAgeSeconds = 900))
            call.respondText("Login page")
        }
    }
}
```

> ユーザーのログイン処理には、[Authentication](server-auth.md) プラグインと [Sessions](server-sessions.md) プラグインを使用できます。