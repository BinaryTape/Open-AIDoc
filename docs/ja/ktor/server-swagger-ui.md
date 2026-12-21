[//]: # (title: Swagger UI)

<primary-label ref="server-plugin"/>

<var name="artifact_name" value="ktor-server-swagger"/>
<var name="ktor_version_catalog_name" value="ktorLibs.server.swagger"/>
<var name="package_name" value="io.ktor.server.plugins.swagger"/>
<var name="plugin_api_link" value="https://api.ktor.io/ktor-server-swagger/io.ktor.server.plugins.swagger/swagger-u-i.html"/>

<tldr>
<p>
<b>必要な依存関係</b>: <code>io.ktor:%artifact_name%</code>
</p>
<var name="example_name" value="json-kotlinx-openapi"/>

<p>
    <b>コード例</b>:
    <a href="https://github.com/ktorio/ktor-documentation/tree/main/codeSnippets/snippets/%example_name%">
        %example_name%
    </a>
</p>

<p>
    <b><Links href="server-native.md" summary="Ktor は Kotlin/Native をサポートしており、追加のランタイムや仮想マシンなしでサーバーを実行できます。">ネイティブサーバー</Links>のサポート</b>: ✖️
</p>

</tldr>

<link-summary>
SwaggerUI プラグインを使用すると、プロジェクト用の Swagger UI を生成できます。
</link-summary>

Ktor を使用すると、OpenAPI 仕様に基づいてプロジェクト用の Swagger UI を生成してホストできます。
Swagger UI を使用すれば、ブラウザから直接 API エンドポイントを可視化し、対話的に操作できます。

OpenAPI 仕様は、次のいずれかの方法で提供できます。

* [既存の YAML または JSON ファイルをホストする](#static-openapi-file)。
* [OpenAPI コンパイラー拡張機能とランタイム API を使用して実行時に仕様を生成する](#generate-runtime-openapi-metadata)。

## 依存関係の追加 {id="add_dependencies"}

Swagger UI をホストするには、ビルドスクリプトに `%artifact_name%` アーティファクトを追加する必要があります。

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

## 静的 OpenAPI ファイルの使用 {id="static-openapi-file"}

既存の OpenAPI 仕様ファイルから Swagger UI をホストするには、[`swaggerUI()`](%plugin_api_link%) 関数を使用してファイルの場所を指定します。

次の例では、`swagger` パスに `GET` エンドポイントを作成し、提供された OpenAPI 仕様ファイルから Swagger UI をレンダリングします。

```kotlin
import io.ktor.server.plugins.swagger.*

// ...
routing {
    swaggerUI(path = "swagger", swaggerFile = "openapi/documentation.yaml")
}
```

プラグインはまずアプリケーションリソースから仕様を探します。見つからない場合は、`java.io.File` を使用してファイルシステムからの読み込みを試みます。

## ランタイム OpenAPI メタデータの生成 {id="generate-runtime-openapi-metadata"}

静的ファイルに依存する代わりに、OpenAPI コンパイラープラグインとルートアノテーションによって生成されるメタデータを使用して、実行時に OpenAPI 仕様を生成できます。

```kotlin
swaggerUI("/swaggerUI") {
    info = OpenApiInfo("My API", "1.0")
    source = OpenApiDocSource.Routing(ContentType.Application.Json) {
        routingRoot.descendants()
    }
}
```

これにより、アプリケーションの現在の状態を反映した、生成された OpenAPI ドキュメントに `/swaggerUI` パスでアクセスできるようになります。

> OpenAPI コンパイラー拡張機能およびランタイム API の詳細については、[OpenAPI 仕様の生成](openapi-spec-generation.md)を参照してください。
>
{style="tip"}

## Swagger UI の設定 {id="configure-swagger-ui"}

`swaggerUI {}` 設定ブロックを使用すると、OpenAPI ドキュメントの設定や Swagger UI のカスタマイズを行うことができます。

### ドキュメントメタデータの設定 {id="configure-document-metadata"}

設定ブロック内でトップレベルの OpenAPI メタデータを直接定義できます。

例えば、一般的な API 情報を指定するには `info` を、タグとその説明を定義するには `tag()` を使用します。

```kotlin
swaggerUI("/swagger") {
    info = OpenApiInfo("Books API from routes", "1.0.0")
    tag(
        name = "Books",
        description = "Operations on books"
    )
}
```
また、サーバー、セキュリティ要件、再利用可能なコンポーネント、外部ドキュメント、仕様拡張など、他のトップレベル OpenAPI プロパティを設定することも可能です。

> 利用可能なすべてのオプションについては、[`SwaggerConfig`](https://api.ktor.io/ktor-server-swagger/io.ktor.server.plugins.swagger/-swagger-config/index.html) API リファレンスを参照してください。
> 
{style="tip"}

### Swagger UI バージョンの設定 {id="configure-the-swagger-ui-version"}

デフォルトでは、Ktor は事前定義された Swagger UI バージョンを使用します。別のバージョンを使用するには、`version` プロパティを設定します。

```kotlin
routing {
    swaggerUI(path = "swagger", swaggerFile = "openapi/documentation.yaml") {
        version = "5.31.0"
    }
}
```

> OpenAPI 3.1.x ドキュメントには Swagger UI 5.x が必要です。Swagger UI 4.x は OpenAPI 3.0.x のみをサポートしています。
>
{style="note"}

## CORS の設定 {id="configure-cors"}

Swagger UI が API エンドポイントに正しくアクセスできるようにするには、まず [クロスオリジンリソース共有（CORS）](server-cors.md) を設定する必要があります。

以下の例では、次の CORS 設定を適用しています。
* `anyHost` は、任意のホストからのクロスオリジンリクエストを有効にします。
* `allowHeader` は、[コンテンツネゴシエーション](server-serialization.md) で使用される `Content-Type` クライアントヘッダーを許可します。

```kotlin
install(CORS) {
    anyHost()
    allowHeader(HttpHeaders.ContentType)
}
```