[//]: # (title: OpenAPI)

<primary-label ref="server-plugin"/>

<var name="artifact_name" value="ktor-server-openapi"/>
<var name="ktor_version_catalog_name" value="ktorLibs.server.openapi"/>
<var name="package_name" value="io.ktor.server.plugins.openapi"/>
<var name="plugin_api_link" value="https://api.ktor.io/ktor-server-openapi/io.ktor.server.plugins.openapi/open-a-p-i.html"/>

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
    <b><Links href="server-native.md" summary="Ktor supports Kotlin/Native and allows you to run a server without an additional runtime or virtual machine.">ネイティブサーバー</Links>のサポート</b>: ✖️
</p>

</tldr>

<link-summary>
OpenAPI プラグインを使用すると、プロジェクト用の OpenAPI ドキュメントを生成できます。
</link-summary>

Ktor を使用すると、OpenAPI 仕様（OpenAPI specification）に基づいて OpenAPI ドキュメントを提供できます。

OpenAPI 仕様は、次のいずれかの方法で提供できます。

* [既存の YAML または JSON ファイルを提供する](#static-openapi-file)。
* [OpenAPI コンパイラー拡張機能とランタイム API を使用して、実行時に仕様を生成する](#generate-runtime-openapi-metadata)。

どちらの場合も、OpenAPI プラグインがサーバー上で仕様を組み立て、ドキュメントを HTML としてレンダリングします。

## 依存関係の追加 {id="add_dependencies"}

* OpenAPI ドキュメントを提供するには、ビルドスクリプトに `%artifact_name%` アーティファクトを追加する必要があります。

  <Tabs group="languages">
      <TabItem title="Gradle (Kotlin)" group-key="kotlin">
          <code-block lang="Kotlin" code="              implementation(%ktor_version_catalog_name%)"/>
          <note>
              上記のコードスニペットでは、Ktor の依存関係を指定するために <a href="server-dependencies.topic#using-version-catalog">
              Ktor バージョンカタログ</a> を使用しています。
          </note>
      </TabItem>
      <TabItem title="Gradle (Groovy)" group-key="groovy">
          <code-block lang="Groovy" code="              implementation %ktor_version_catalog_name%"/>
          <note>
              上記のコードスニペットでは、Ktor の依存関係を指定するために <a href="server-dependencies.topic#using-version-catalog">
              Ktor バージョンカタログ</a> を使用しています。
          </note>
      </TabItem>
      <TabItem title="Maven" group-key="maven">
          <code-block lang="XML" code="              &lt;dependency&gt;&#10;                  &lt;groupId&gt;io.ktor&lt;/groupId&gt;&#10;                  &lt;artifactId&gt;%artifact_name%-jvm&lt;/artifactId&gt;&#10;                  &lt;version&gt;${ktor_version}&lt;/version&gt;&#10;              &lt;/dependency&gt;"/>
      </TabItem>
  </Tabs>

* 必要に応じて、[コードジェネレーター](https://github.com/swagger-api/swagger-codegen-generators)をカスタマイズしたい場合は、`swagger-codegen-generators` 依存関係を追加します。

  <var name="group_id" value="io.swagger.codegen.v3"/>
  <var name="artifact_name" value="swagger-codegen-generators"/>
  <var name="version" value="swagger_codegen_version"/>
  <Tabs group="languages">
      <TabItem title="Gradle (Kotlin)" group-key="kotlin">
          <code-block lang="Kotlin" code="              implementation(&quot;%group_id%:%artifact_name%:$%version%&quot;)"/>
      </TabItem>
      <TabItem title="Gradle (Groovy)" group-key="groovy">
          <code-block lang="Groovy" code="              implementation &quot;%group_id%:%artifact_name%:$%version%&quot;"/>
      </TabItem>
      <TabItem title="Maven" group-key="maven">
          <code-block lang="XML" code="              &lt;dependency&gt;&#10;                  &lt;groupId&gt;%group_id%&lt;/groupId&gt;&#10;                  &lt;artifactId&gt;%artifact_name%&lt;/artifactId&gt;&#10;                  &lt;version&gt;${%version%}&lt;/version&gt;&#10;              &lt;/dependency&gt;"/>
      </TabItem>
  </Tabs>

  `$swagger_codegen_version` は、`swagger-codegen-generators` アーティファクトの必要なバージョン（例: `%swagger_codegen_version%`）に置き換えることができます。

## 静的 OpenAPI ファイルの使用 {id="static-openapi-file"}

既存の仕様から OpenAPI ドキュメントを提供するには、OpenAPI ドキュメントへのパスを指定して [`openAPI()`](%plugin_api_link%) 関数を使用します。

次の例では、`openapi` パスに `GET` エンドポイントを作成し、指定された OpenAPI 仕様ファイルから Swagger UI をレンダリングします。

```kotlin
import io.ktor.server.plugins.openapi.*

// ...
routing {
    openAPI(path="openapi", swaggerFile = "openapi/documentation.yaml")
}
```

プラグインはまずアプリケーションのリソース内で仕様を検索します。見つからない場合は、`java.io.File` を使用してファイルシステムからの読み込みを試みます。

## ランタイム OpenAPI メタデータの生成 {id="generate-runtime-openapi-metadata"}

静的ファイルに依存する代わりに、OpenAPI コンパイラープラグインとルートアノテーションによって生成されたメタデータを使用して、実行時に OpenAPI 仕様を生成できます。

このモードでは、OpenAPI プラグインはルーティングツリーから直接仕様を組み立てます。

```kotlin
 openAPI(path = "openapi") {
    info = OpenApiInfo("My API", "1.0")
    source = OpenApiDocSource.Routing {
        routingRoot.descendants()
    }
}
```

これにより、アプリケーションの現在の状態を反映した、生成された OpenAPI ドキュメントに `/openapi` パスでアクセスできます。

> OpenAPI コンパイラー拡張機能およびランタイム API の詳細については、[OpenAPI 仕様の生成](openapi-spec-generation.md)を参照してください。
> 
{style="tip"}

## OpenAPI の設定 {id="configure-openapi"}

`openAPI {}` 設定ブロックを使用すると、生成される OpenAPI ドキュメントや、Ktor がドキュメントをレンダリングする方法を設定できます。

### ドキュメントメタデータの設定 {id="configure-document-metadata"}

トップレベルの OpenAPI メタデータは、設定ブロック内で直接定義できます。

例えば、`info` を使用して一般的な API 情報を指定し、`tag()` を使用してタグとその説明を定義します。

```kotlin
openAPI("openapi") {
    info = OpenApiInfo("Books API from routes", "1.0.0")
    tag(
        name = "Books",
        description = "Operations on books"
    )
}
```

また、サーバー、セキュリティ要件、再利用可能なコンポーネント、外部ドキュメント、仕様拡張機能など、その他のトップレベルの OpenAPI プロパティも設定できます。

> 利用可能なすべてのオプションについては、[`OpenAPIConfig`](https://api.ktor.io/ktor-server-openapi/io.ktor.server.plugins.openapi/-open-a-p-i-config/index.html) API リファレンスを参照してください。
>
{style="tip"}

### ドキュメントレンダラーの設定 {id="configure-the-document-renderer"}

デフォルトでは、ドキュメントは `StaticHtml2Codegen` を使用してレンダリングされます。

別のレンダラーを使用するには、`codegen` プロパティに代入します。

```kotlin
routing {
    openAPI(path="openapi", swaggerFile = "openapi/documentation.yaml") {
        codegen = StaticHtmlCodegen()
    }
}
```

> `StaticHtmlCodegen` および `StaticHtml2Codegen` は OpenAPI 3.0.x ドキュメントのみをサポートしています。OpenAPI 3.1 ドキュメントで使用すると、不完全または不正確な HTML が生成される可能性があります。OpenAPI 3.1 の場合は、Swagger UI 5.x とともに [`swaggerUI()`](server-swagger-ui.md) 関数を使用してください。OpenAPI プラグインの HTML レンダラーを引き続き使用する必要がある場合は、仕様を OpenAPI 3.0.3 のままにしておいてください。
>
{style="note"}