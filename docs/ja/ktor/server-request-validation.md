[//]: # (title: リクエストバリデーション)

<show-structure for="chapter" depth="2"/>
<primary-label ref="server-plugin"/>

<var name="plugin_name" value="RequestValidation"/>
<var name="package_name" value="io.ktor.server.plugins.requestvalidation"/>
<var name="artifact_name" value="ktor-server-request-validation"/>
<var name="ktor_version_catalog_name" value="ktorLibs.server.requestValidation"/>

<tldr>
<p>
<b>必要な依存関係</b>: <code>io.ktor:%artifact_name%</code>
</p>
<var name="example_name" value="request-validation"/>

<p>
    <b>コード例</b>:
    <a href="https://github.com/ktorio/ktor-documentation/tree/main/codeSnippets/snippets/%example_name%">
        %example_name%
    </a>
</p>

<p>
    <b><Links href="server-native.md" summary="Ktor supports Kotlin/Native and allows you to run a server without an additional runtime or virtual machine.">Nativeサーバー</Links>のサポート</b>: ✅
</p>

</tldr>

<link-summary>
%plugin_name% は受信リクエストのボディを検証する機能を提供します。
</link-summary>

[%plugin_name%](https://api.ktor.io/ktor-server-request-validation/io.ktor.server.plugins.requestvalidation/-request-validation.html) プラグインは、受信リクエストのボディを検証する機能を提供します。[シリアライザー](server-serialization.md#configure_serializer)を設定した `ContentNegotiation` プラグインがインストールされている場合は、未加工のリクエストボディ、または指定したリクエストオブジェクトのプロパティを検証できます。リクエストボディのバリデーションに失敗すると、プラグインは `RequestValidationException` を発生させます。これは [StatusPages](server-status-pages.md) プラグインを使用して処理できます。

## 依存関係の追加 {id="add_dependencies"}

<p>
    <code>%plugin_name%</code> を使用するには、ビルドスクリプトに <code>%artifact_name%</code> アーティファクトを追加します。
</p>

<Tabs group="languages">
    <TabItem title="Gradle (Kotlin)" group-key="kotlin">
        <code-block lang="Kotlin" code="            implementation(%ktor_version_catalog_name%)"/>
        <note>
            上記のコードスニペットでは、Ktorの依存関係を指定するために<a href="server-dependencies.topic#using-version-catalog">
            Ktorバージョンカタログ</a>を使用しています。
        </note>
    </TabItem>
    <TabItem title="Gradle (Groovy)" group-key="groovy">
        <code-block lang="Groovy" code="            implementation %ktor_version_catalog_name%"/>
        <note>
            上記のコードスニペットでは、Ktorの依存関係を指定するために<a href="server-dependencies.topic#using-version-catalog">
            Ktorバージョンカタログ</a>を使用しています。
        </note>
    </TabItem>
    <TabItem title="Maven" group-key="maven">
        <code-block lang="XML" code="            &lt;dependency&gt;&#10;                &lt;groupId&gt;io.ktor&lt;/groupId&gt;&#10;                &lt;artifactId&gt;%artifact_name%-jvm&lt;/artifactId&gt;&#10;                &lt;version&gt;${ktor_version}&lt;/version&gt;&#10;            &lt;/dependency&gt;"/>
    </TabItem>
</Tabs>

## %plugin_name% のインストール {id="install_plugin"}

<p>
    <code>%plugin_name%</code> プラグインをアプリケーションに<a href="server-plugins.md#install">インストール</a>するには、
    指定した<Links href="server-modules.md" summary="モジュールを使用すると、ルートをグループ化してアプリケーションを構造化できます。">モジュール</Links>内の <code>install</code> 関数に渡します。
    以下の例は、<code>%plugin_name%</code> をインストールする方法を示しています:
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
    これは、アプリケーションのリソースごとに異なる <code>%plugin_name%</code> の設定が必要な場合に役立ちます。
</p>

## %plugin_name% の設定 {id="configure"}

`%plugin_name%` の設定には、主に次の3つのステップがあります:

1. [ボディコンテンツの受信](#receive-body)
2. [バリデーション関数の設定](#validation-function)
3. [バリデーション例外の処理](#validation-exception)

### 1. ボディの受信 {id="receive-body"}

`%plugin_name%` プラグインは、型パラメータを指定して **[receive](server-requests.md#body_contents)** 関数を呼び出すと、リクエストのボディを検証します。例えば、以下のコードスニペットはボディを `String` 値として受信する方法を示しています:

```kotlin
routing {
    post("/text") {
        val body = call.receive<String>()
        call.respond(body)
    }
}
```

### 2. バリデーション関数の設定 {id="validation-function"}

リクエストボディを検証するには、`validate` 関数を使用します。
この関数は、バリデーション結果の成功または失敗を表す `ValidationResult` オブジェクトを返します。
検証に失敗した結果の場合、**[RequestValidationException](#validation-exception)** が発生します。

`validate` 関数には2つのオーバーロードがあり、2種類の方法でリクエストボディを検証できます:

- 1つ目の `validate` オーバーロードでは、指定した型のオブジェクトとしてリクエストボディにアクセスできます。
   以下の例は、`String` 値を表すリクエストボディを検証する方法を示しています:
   ```kotlin
   install(RequestValidation) {
       validate<String> { bodyText ->
           if (!bodyText.startsWith("Hello"))
               ValidationResult.Invalid("Body text should start with 'Hello'")
           else ValidationResult.Valid
       }
   }
   ```

   特定の[シリアライザー](server-serialization.md#configure_serializer)を設定した `ContentNegotiation` プラグインがインストールされている場合は、オブジェクトのプロパティを検証できます。詳細については、[例: オブジェクトプロパティのバリデーション](#example-object)を参照してください。

- 2つ目の `validate` オーバーロードは `ValidatorBuilder` を受け取り、カスタムのバリデーションルールを提供できます。
   詳細については、[例: バイト配列のバリデーション](#example-byte-array)を参照してください。

### 3. バリデーション例外の処理 {id="validation-exception"}

リクエストのバリデーションに失敗すると、`%plugin_name%` は `RequestValidationException` を発生させます。
この例外により、リクエストボディにアクセスし、そのリクエストに対するすべてのバリデーション失敗の理由を取得できます。

`RequestValidationException` は、以下のように [StatusPages](server-status-pages.md) プラグインを使用して処理できます:

```kotlin
install(StatusPages) {
    exception<RequestValidationException> { call, cause ->
        call.respond(HttpStatusCode.BadRequest, cause.reasons.joinToString())
    }
}
```

完全なコード例はこちらで確認できます: [request-validation](https://github.com/ktorio/ktor-documentation/tree/main/codeSnippets/snippets/request-validation)

## 例: オブジェクトプロパティのバリデーション {id="example-object"}

この例では、`%plugin_name%` プラグインを使用してオブジェクトのプロパティを検証する方法を見ていきます。
サーバーが以下のJSONデータを含む `POST` リクエストを受信すると仮定します:

```HTTP
POST http://0.0.0.0:8080/json
Content-Type: application/json

{
  "id": -1,
  "firstName": "Jet",
  "lastName": "Brains"
}
```

`id` プロパティのバリデーションを追加するには、以下の手順に従います:

1. 上記のJSONオブジェクトを表す `Customer` データクラスを作成します:
   ```kotlin
   @Serializable
   data class Customer(val id: Int, val firstName: String, val lastName: String)
   ```

2. [JSONシリアライザー](server-serialization.md#register_json)を使用して `ContentNegotiation` プラグインをインストールします:
   ```kotlin
   install(ContentNegotiation) {
       json()
   }
   ```

3. サーバー側で以下のように `Customer` オブジェクトを受信します:
   ```kotlin
   post("/json") {
       val customer = call.receive<Customer>()
       call.respond(customer)
   }
   ```
4. `%plugin_name%` プラグインの設定で、`id` プロパティが指定した範囲内に収まっていることを確認するバリデーションを追加します:
   ```kotlin
   install(RequestValidation) {
       validate<Customer> { customer ->
           if (customer.id <= 0)
               ValidationResult.Invalid("A customer ID should be greater than 0")
           else ValidationResult.Valid
       }
   }
   ```
   
   この場合、`id` の値が `0` 以下のときに、`%plugin_name%` は **[RequestValidationException](#validation-exception)** を発生させます。

## 例: バイト配列のバリデーション {id="example-byte-array"}

この例では、バイト配列として受信したリクエストボディを検証する方法を見ていきます。
サーバーが以下のテキストデータを含む `POST` リクエストを受信すると仮定します:

```HTTP
POST http://localhost:8080/array
Content-Type: text/plain

-1
```

データをバイト配列として受信して検証するには、以下の手順を実行します:

1. サーバー側で以下のようにデータを受信します:
   ```kotlin
   post("/array") {
       val body = call.receive<ByteArray>()
       call.respond(String(body))
   }
   ```
2. 受信したデータを検証するために、`ValidatorBuilder` を受け取りカスタムのバリデーションルールを提供できる2つ目の `validate` [関数オーバーロード](#validation-function)を使用します:
   ```kotlin
   install(RequestValidation) {
       validate {
           filter { body ->
               body is ByteArray
           }
           validation { body ->
               check(body is ByteArray)
               val intValue = String(body).toInt()
               if (intValue <= 0)
                   ValidationResult.Invalid("A value should be greater than 0")
               else ValidationResult.Valid
           }
       }
   }
   ```