[//]: # (title: OpenAPI仕様の生成)

<show-structure for="chapter" depth="2"/>
<secondary-label ref="server-feature"/>

<var name="artifact_name" value="ktor-server-routing-openapi"/>
<var name="ktor_version_catalog_name" value="ktorLibs.server.routingOpenapi"/>
<var name="package_name" value="io.ktor.server.routing.openapi"/>

<tldr>
<p>
<b>必要な依存関係</b>: <code>io.ktor:%artifact_name%</code>
</p>
<p>
<b>コード例</b>:
<a href="https://github.com/ktorio/ktor-documentation/tree/main/codeSnippets/snippets/openapi-spec-gen">
    openapi-spec-gen
</a>,
<a href="https://github.com/ktorio/ktor-documentation/tree/main/codeSnippets/snippets/openapi-spec-gen-maven">
    openapi-spec-gen-maven
</a>
</p>
</tldr>

Ktorは、1つ以上のドキュメントソースから実行時にOpenAPI仕様を構築する機能を提供します。

この機能は以下を通じて利用できます。
* OpenAPIコンパイラ拡張（Ktor Gradleプラグインに含まれる）：コンパイル時にルーティングコードを解析し、実行時にOpenAPIメタデータを登録するKotlinコードを生成します。
* ルーティングアノテーションランタイムAPI：実行中のアプリケーション内でルートに直接OpenAPIメタデータをアタッチします。

これらのいずれか、または両方を使用し、[OpenAPI](server-openapi.md)プラグインや[SwaggerUI](server-swagger-ui.md)プラグインと組み合わせることで、インタラクティブなAPIドキュメントを提供できます。

> OpenAPI Gradle拡張にはKotlin 2.2.20が必要です。他のバージョンを使用すると、コンパイルエラーが発生する可能性があります。
>
{style="note"}

## 依存関係の追加 {id="add-dependencies"}

* OpenAPIメタデータの生成を有効にするには、Ktorコンパイラプラグインをプロジェクトに適用します。

  <Tabs group="languages">
    <TabItem title="Gradle (Kotlin)" group-key="kotlin" id="add-ktor-plugin-gradle-kotlin">

    ```kotlin
    plugins {
        id("io.ktor.plugin") version "%ktor_version%"
    }
    ```

    </TabItem>
    <TabItem title="Gradle (Groovy)" group-key="groovy" id="add-ktor-plugin-gradle-groovy">

    ```groovy
    plugins {
        id 'io.ktor.plugin' version "%ktor_version%"
    }
    ```

    </TabItem>
    <TabItem title="Maven" group-key="maven" id="add-ktor-plugin-maven">

    Gradleとは異なり、MavenはKtorコンパイラプラグインの組み込み統合を提供していません。OpenAPI仕様の生成を有効にするには、コンパイラプラグインを手動で設定する必要があります。

    1. Ktor Mavenプラグインを適用します（アプリケーションの実行とパッケージ化に必要です）：
       ```xml
       <build>
           <plugins>
               <plugin>
                   <groupId>io.ktor</groupId>
                   <artifactId>ktor-maven-plugin</artifactId>
                   <version>%ktor_version%</version>
               </plugin>
           </plugins>
       </build>
       ```
    2. コンパイラプラグインはJARファイルとして利用可能である必要があります。これを自動的にダウンロードし、安定した場所にコピーするために以下の設定を追加します：

       ```xml
       <plugin>
           <groupId>org.apache.maven.plugins</groupId>
           <artifactId>maven-dependency-plugin</artifactId>
           <version>3.9.0</version>
           <executions>
               <execution>
                   <id>copy-ktor-compiler-plugin</id>
                   <phase>generate-sources</phase>
                   <goals>
                       <goal>copy</goal>
                   </goals>
                   <configuration>
                       <artifactItems>
                           <artifactItem>
                               <groupId>io.ktor</groupId>
                               <artifactId>ktor-compiler-plugin</artifactId>
                               <version>%ktor_version%</version>
                               <outputDirectory>${project.build.directory}/kotlin-plugins</outputDirectory>
                               <destFileName>ktor-compiler-plugin.jar</destFileName>
                           </artifactItem>
                       </artifactItems>
                   </configuration>
               </execution>
           </executions>
       </plugin>
       ```
  
    3. Kotlinコンパイラを設定します：

       ```xml
       <plugin>
           <groupId>org.jetbrains.kotlin</groupId>
           <artifactId>kotlin-maven-plugin</artifactId>
           <version>%kotlin_version%</version>

           <configuration>
               <jvmTarget>21</jvmTarget>

               <compilerPlugins>
                   <plugin>kotlinx-serialization</plugin>
               </compilerPlugins>

               <args>
                   <arg>-Xplugin=${project.build.directory}/kotlin-plugins/ktor-compiler-plugin.jar</arg>

                   <arg>-P</arg>
                   <arg>plugin:io.ktor.ktor-compiler-plugin:openApiEnabled=true</arg>

                   <arg>-P</arg>
                   <arg>plugin:io.ktor.ktor-compiler-plugin:openApiCodeInference=true</arg>

                   <arg>-P</arg>
                   <arg>plugin:io.ktor.ktor-compiler-plugin:openApiOnlyCommented=false</arg>
               </args>
           </configuration>

           <dependencies>
               <dependency>
                   <groupId>io.ktor</groupId>
                   <artifactId>ktor-compiler-plugin</artifactId>
                   <version>%ktor_version%</version>
               </dependency>
               <dependency>
                   <groupId>org.jetbrains.kotlin</groupId>
                   <artifactId>kotlin-maven-serialization</artifactId>
                   <version>${kotlin_version}</version>
               </dependency>
           </dependencies>
           <executions>
               <execution>
                   <id>compile</id>
                   <phase>compile</phase>
                   <goals>
                       <goal>compile</goal>
                   </goals>
               </execution>
               <execution>
                   <id>test-compile</id>
                   <phase>test-compile</phase>
                   <goals>
                       <goal>test-compile</goal>
                   </goals>
               </execution>
           </executions>
       </plugin>
       ```
  
   </TabItem>
  </Tabs>

* ランタイムルーティングアノテーションを使用するには、ビルドスクリプトに `%artifact_name%` アーティファクトを追加します：

  <Tabs group="languages">
      <TabItem title="Gradle (Kotlin)" group-key="kotlin">
          <code-block lang="Kotlin" code="              implementation(%ktor_version_catalog_name%)"/>
          <note>
              上記のコードスニペットでは、Ktorの依存関係を指定するために<a href="server-dependencies.topic#using-version-catalog">Ktorバージョンカタログ</a>を使用しています。
          </note>
      </TabItem>
      <TabItem title="Gradle (Groovy)" group-key="groovy">
          <code-block lang="Groovy" code="              implementation %ktor_version_catalog_name%"/>
          <note>
              上記のコードスニペットでは、Ktorの依存関係を指定するために<a href="server-dependencies.topic#using-version-catalog">Ktorバージョンカタログ</a>を使用しています。
          </note>
      </TabItem>
      <TabItem title="Maven" group-key="maven">
          <code-block lang="XML" code="              &lt;dependency&gt;&#10;                  &lt;groupId&gt;io.ktor&lt;/groupId&gt;&#10;                  &lt;artifactId&gt;%artifact_name%-jvm&lt;/artifactId&gt;&#10;                  &lt;version&gt;${ktor_version}&lt;/version&gt;&#10;              &lt;/dependency&gt;"/>
      </TabItem>
  </Tabs>

## OpenAPIコンパイラ拡張の設定 {id="configure-the-extension"}

OpenAPIコンパイラ拡張は、コンパイル時にルーティングメタデータを収集する方法を制御します。最終的なOpenAPIドキュメント自体を定義するものではありません。

コンパイル中にプラグインは、ルーティング宣言、コードパターン、コメントから導出されたメタデータを登録するために、OpenAPIランタイムAPIを使用するKotlinコードを生成します。

APIのタイトル、バージョン、サーバー、セキュリティスキーム、詳細なスキーマなどの一般的なOpenAPI情報は、[仕様が生成されるとき](#generate-and-serve-the-specification)に実行時に提供されます。

コンパイラプラグイン拡張を設定するには、<Path>build.gradle.kts</Path>ファイルの`ktor`拡張ブロック内で`openApi {}`ブロックを使用します：

```kotlin
ktor {
    openApi {
        enabled = true
        codeInferenceEnabled = true
        onlyCommented = false
    }
}
```

### 設定オプション {id="configuration-options"}

<deflist>
<def>
<title><code>enabled</code></title>
OpenAPIルートアノテーションのコード生成を有効または無効にします。デフォルトは<code>false</code>です。
</def>
<def>
<title><code>codeInferenceEnabled</code></title>
コンパイラがルーティングコードからOpenAPIメタデータを推論しようとするかどうかを制御します。デフォルトは<code>true</code>です。推論によって不正確な結果が生成される場合や、アノテーションを使用してメタデータを明示的に定義したい場合は、このオプションを無効にしてください。詳細については、<a href="#code-inference">コード推論ルール</a>を参照してください。
</def>
<def>
<title><code>onlyCommented</code></title>
メタデータ生成を、コメントアノテーションを含むルートのみに制限します。デフォルトは<code>false</code>で、<code>@ignore</code>で明示的にマークされたものを除き、すべてのルーティング呼び出しが処理されます。
</def>
</deflist>

### ルーティング構造の解析 {id="routing-structure-analysis"}

Ktorコンパイラプラグインは、サーバーのルーティングDSLを解析して、APIの構造的な形状を決定します。この解析はルート宣言のみに基づいて行われ、ルートハンドラーの内部は検査しません。

ルーティングAPIツリー内のセレクターから、以下が自動的に推論されます：
- マージされたパス（例: `/api/v1/users/{id}`）
- HTTPメソッド（`GET`や`POST`など）
- パスパラメータ

```kotlin
routing {
    route("/api/v1") {
        get("/users") { }
        get("/users/{id}") { }
        post("/users") { }
    }
}
```

リクエストパラメータ、ボディ、レスポンスはルートラムダの内部で処理されるため、コンパイラはルーティング構造だけから完全なOpenAPI記述を推論することはできません。生成されるメタデータを充実させるために、Ktorは一般的なリクエスト処理パターンに基づく[アノテーション](#annotate-routes)および[自動推論](#code-inference)をサポートしています。

### コード推論 {id="code-inference"}

コード推論が有効な場合、コンパイラプラグインは一般的なKtorの使用パターンを認識し、同等のランタイムアノテーションを自動的に生成します。

サポートされている推論ルールの概要は以下の表のとおりです：

| ルール | 説明 | 入力 | 出力 (annotateスコープ内) |
|---------------------|----------------------------------------------------------------|----------------------------------------------------------------------------|--------------------------------------------------------------------------|
| Request Body | `ContentNegotiation` の読み取りからリクエストボディのスキーマを提供 | `call.receive<T>()` | `requestBody { schema = jsonSchema<T>() }` |
| Response Body | `ContentNegotiation` の書き込みからレスポンスボディのスキーマを提供 | `call.respond<T>()` | `responses { HttpStatusCode.OK { schema = jsonSchema<T>() } }` |
| Response Headers | レスポンス用のカスタムヘッダーを含める | `call.response.header("X-Foo", "Bar")` | `responses { HttpStatusCode.OK { headers { header("X-Foo", "Bar") } } }` |
| Path Parameters | パスパラメータの参照を検出 | `call.parameters["id"]` | `parameters { path("id") }` |
| Query Parameters | クエリパラメータの参照を検出 | `call.queryParameters["name"]` | `parameters { query("name") }` |
| Request Headers | リクエストヘッダーの参照を検出 | `call.request.headers["X-Foo"]` | `parameters { header("X-Foo") }` |
| Resource API routes | ResourcesルーティングAPIの呼び出し構造を推論 | `call.get<List> { /**/ }; @Resource("/list") class List(val name: String)` | `parameters { query("name") }` |

推論は可能な限り抽出された関数も追跡し、典型的なリクエストおよびレスポンスフローに対して一貫したドキュメントの生成を試みます。

#### エンドポイントの推論を無効にする {id="disable-inference-for-an-endpoint"}

特定のエンドポイントで推論によって不正確なメタデータが生成される場合は、`ignore`マーカーを追加して除外できます：

```kotlin
// ignore!
get("/comments") {
    // ...
}
```

## ルートにアノテーションを付ける {id="annotate-routes"}

仕様を充実させるために、Ktorはルートにアノテーションを付ける2つの方法をサポートしています：

- コンパイラプラグインによって解析される[コメントベースのアノテーション](#comment-annotations)
- `.describe {}` DSLを使用して定義される[ランタイムルーティングアノテーション](#runtime-route-annotations)

どちらか一方を使用することも、両方を組み合わせることもできます。

### コメントベースのルートアノテーション {id="comment-annotations"}

コメントベースのアノテーションは、コードから推論できないメタデータを提供し、既存のルートとシームレスに統合できます。

メタデータは、行の先頭にキーワードを配置し、コロン（`:`）と値を続けることで定義します。

ルート宣言に直接コメントを付けることができます：

```kotlin
/**
 * Get a single user by ID.
 *
 * Path: id [ULong] the ID of the user
 *
 * Responses:
 *   – 400 The ID parameter is malformatted or missing.
 *   – 404 The user for the given ID does not exist.
 *   – 200 [User] The user found with the given ID.
 */
get("/{id}") {
    val id = call.parameters["id"]?.toULongOrNull()
        ?: return@get call.respond(HttpStatusCode.BadRequest)
    val user = list.find { it.id == id }
        ?: return@get call.respond(HttpStatusCode.NotFound)
    call.respond(user)
}
```

#### フォーマットルール {id="formatting-rules"}

- キーワードは行の先頭になければなりません。
- コロン（`:`）でキーワードとその値を区切ります。
- 複数形（例: `Tags`、`Responses`）を使用すると、グループ化された定義が可能です。
- 単数形（例: `Tag`、`Response`）もサポートされています。
- トップレベルの箇条書き（`-`）は任意であり、フォーマットにのみ影響します。

以下のバリエーションは同等です：

```kotlin
/**
 * Tag: widgets
 * 
 * Tags:
 *   - widgets
 * 
 * - Tags:
 *  - widgets
 */
```

#### サポートされているコメントフィールド {id="supported-comment-fields"}

| タグ | フォーマット | 説明 |
|----------------|-------------------------------------------------|----------------------------------|
| `Tag` | `Tag: name` | エンドポイントをタグでグループ化 |
| `Path` | `Path: [Type] name description` | パスパラメータ |
| `Query` | `Query: [Type] name description` | クエリパラメータ |
| `Header` | `Header: [Type] name description` | ヘッダーパラメータ |
| `Cookie` | `Cookie: [Type] name description` | Cookieパラメータ |
| `Body` | `Body: contentType [Type] description` | リクエストボディ |
| `Response` | `Response: code contentType [Type] description` | レスポンス定義 |
| `Deprecated` | `Deprecated: reason` | エンドポイントを非推奨としてマーク |
| `Description` | `Description: text` | 詳細な説明 |
| `Security` | `Security: scheme` | セキュリティ要件 |
| `ExternalDocs` | `ExternalDocs: href` | 外部ドキュメントへのリンク |

### ランタイムルーティングアノテーション {id="runtime-route-annotations"}

<primary-label ref="experimental"/>

動的ルーティング、インターセプター、条件分岐ロジックを使用している場合など、コンパイル時の解析が不十分な場合は、`.describe {}` 拡張関数を使用して実行時にルートへ直接OpenAPIの操作（Operation）メタデータをアタッチできます。

アノテーションが付けられた各ルートは、生成されるOpenAPI仕様における単一のHTTP操作（例: `GET /users`）を表すOpenAPIの[Operationオブジェクト](https://swagger.io/specification/#operation-object)を定義します。メタデータは実行時にルーティングツリーへアタッチされ、OpenAPIプラグインおよびSwagger UIプラグインによって利用されます。

`.describe {}` DSLはOpenAPI仕様に直接マッピングされます。プロパティ名と構造は、パラメータ、リクエストボディ、レスポンス、セキュリティ要件、サーバー、コールバック、仕様拡張（`x-*`）など、Operationオブジェクトに対して定義されているフィールドに対応しています。

ランタイムルーティングアノテーションAPIは実験的（Experimental）であり、`@OptIn(ExperimentalKtorApi::class)` を使用したオプトインが必要です：

```kotlin
                @OptIn(ExperimentalKtorApi::class)
                get("/users") {
                    val query = call.parameters["q"]
                    val result = if (query != null) {
                        list.filter {it.name.contains(query, ignoreCase = true)  }
                    } else {
                        list
                    }

                    call.respond(result)
                }.describe {
                    summary = "Get users"
                    description = "Retrieves a list of users."
                    parameters {
                        query("q") {
                            description = "An encoded query"
                            required = false
                        }
                    }
                    responses {
                        HttpStatusCode.OK {
                            description = "A list of users"
                            schema = jsonSchema<List<User>>()
                        }
                        HttpStatusCode.BadRequest {
                            description = "Invalid query"
                            ContentType.Text.Plain()
                        }
                    }
                }
```

> 利用可能なフィールドの完全なリストについては、[OpenAPI仕様](https://swagger.io/specification/#operation-object)を参照してください。
>
{style="tip"}

ランタイムアノテーションは、コンパイラによって生成されたメタデータおよびコメントベースのメタデータとマージされます。同じOpenAPIフィールドが複数のソースで定義されている場合、ランタイムアノテーションによって提供された値が[優先](#metadata-precedence)されます。

## OpenAPI仕様からルートを非表示にする {id="hide-routes-from-the-openapi-specification"}

生成されるOpenAPIドキュメントからルートおよびその子ルートを除外するには、`Route.hide()` 関数を使用します：

```kotlin
@OptIn(ExperimentalKtorApi::class)
get("/routes") {
    // ....
}.hide()
```

これは、公開すべきではない内部、管理用、診断用のエンドポイントや、[OpenAPI仕様を生成](#assemble-and-serve-the-specification)するために使用されるルート自体を除外するのに便利です。

OpenAPIプラグインおよびSwagger UIプラグインは自動的に `.hide()` を呼び出すため、それらのルートは結果のドキュメントから除外されます。

## スキーマ推論 {id="schema-inference"}

Ktorは、OpenAPI仕様を構築する際に、リクエストおよびレスポンス型のJSONスキーマを自動的に生成します。デフォルトでは、データクラス上の `kotlinx-serialization` ディスクリプタを使用し、型の参照からスキーマが推論されます。これにより、余分な手間をかけずに一般的なデータモデルのほとんどをドキュメント化できます。

### アノテーションによるスキーマのカスタマイズ {id="customize-schemas-with-annotations"}

データクラスに [`@JsonSchema`](https://api.ktor.io/ktor-openapi-schema/io.ktor.openapi/-json-schema/index.html) アノテーションを追加することで、自動生成されたJSONスキーマのフィールドをオーバーライドできます。これにより、説明を追加したり、プロパティを必須としてマークしたりできます：

```kotlin
@JsonSchema.Description("Represents a news article")
data class Article(
    val title: String,
    val content: String
)
```

### リフレクションベースのスキーマ推論の使用 {id="use-reflection-based-schema-inference"}

`kotlinx-serialization` の代わりにJacksonやGsonを使用しているプロジェクトでは、リフレクションベースのスキーマ推論を使用できます。これを行うには、OpenAPIまたはSwaggerUIプラグインの `Routing` ソースで `schemaInference` フィールドを設定します：

```kotlin
openAPI("docs") {
    outputPath = "docs/routes"
    info = OpenApiInfo("Books API from routes", "1.0.0")
    source = OpenApiDocSource.Routing(
        contentType = ContentType.Application.Json,
        schemaInference = ReflectionJsonSchemaInference.Default,
    )
}
```

### リフレクション動作のカスタマイズ {id="customize-reflection-behavior"}

直接サポートされていないアノテーションや命名規則を処理するために、カスタムの `SchemaReflectionAdapter` を提供できます。

`SchemaReflectionAdapter` は `ReflectionJsonSchemaInference` のフィールドであり、プロパティ名、無視されるフィールド、null許容性のルールなどのデフォルトの動作をオーバーライドできます。

例えば、Gsonの `@SerializedName` アノテーションをサポートするように動作をカスタマイズできます：

```kotlin
ReflectionJsonSchemaInference(object : SchemaReflectionAdapter {
    override fun getName(type: KType): String? {
        return (type.classifier as? KClass<*>)?.let {
            findAnnotations(SerializedName::class)?.value ?: it.simpleName
        }
    }
})
```

### カスタムスキーマの提供 {id="custom-schemas"}

自動スキーマ推論やアノテーションでは不十分な場合は、[`JsonSchema`](https://api.ktor.io/ktor-openapi-schema/io.ktor.openapi/-json-schema/index.html) クラスを使用して手動でJSONスキーマを構築できます。

これにより、型、フォーマット、ネストした構造、またはタプル風の配列定義用の `prefixItems` などの高度な構造など、サポートされているすべてのスキーマプロパティを明示的に定義できます。

利用可能なプロパティの完全なリストについては、[`JsonSchema` APIドキュメント](https://api.ktor.io/ktor-openapi-schema/io.ktor.openapi/-json-schema/index.html)を参照してください。

## 仕様の生成と配信 {id="generate-and-serve-the-specification"}

OpenAPI仕様は、ランタイムルーティングアノテーションとコンパイラプラグインによって生成されたメタデータから実行時に組み立てられます。

仕様は以下の方法で公開できます：

- [OpenAPIドキュメントを手動で組み立てて配信する](#assemble-and-serve-the-specification)。
- [OpenAPI](server-openapi.md)プラグインまたは[SwaggerUI](server-swagger-ui.md)プラグインを使用して仕様とインタラクティブなドキュメントを配信する。

### 仕様の組み立てと配信 {id="assemble-and-serve-the-specification"}

実行時に完全なOpenAPIドキュメントを組み立てるには、`OpenApiDoc` インスタンスを作成し、仕様に含めるルートを提供します。

ドキュメントは、コンパイラによって生成されたメタデータと、ルーティングツリーのランタイムルーティングアノテーションから組み立てられます。結果として得られる `OpenApiDoc` インスタンスには、常にアプリケーションの現在の状態が反映されます。

通常、ルートハンドラー内からドキュメントを構築し、それを直接レスポンスとして返します：

```kotlin

        get("/docs.json") {
            val doc = OpenApiDoc(info = OpenApiInfo("My API", "1.0")) + call.application.routingRoot.descendants()
            call.respond(doc)
```

この例では、OpenAPIドキュメントは[`ContentNegotiation`](server-serialization.md)プラグインを使用してシリアライズされます。これは、JSONシリアライザー（例: `kotlinx.serialization`）がインストールされていることを前提としています。

追加のビルドや生成ステップは必要ありません。ルートやアノテーションへの変更は、次回仕様がリクエストされたときに自動的に反映されます。

> シリアライズを明示的に行いたい場合や、`ContentNegotiation` への依存を避けたい場合は、ドキュメントを手動でエンコードしてJSONをレスポンスとして返すことができます：
> 
> ```kotlin
> call.respondText(
>   Json.encodeToString(docs),
>   ContentType.Application.Json
> )
>```
>
{style="note"}

### インタラクティブなドキュメントの配信 {id="serve-interactive-documentation"}

インタラクティブなUIを介してOpenAPI仕様を公開するには、[OpenAPI](server-openapi.md)プラグインおよび[Swagger UI](server-swagger-ui.md)プラグインを使用します。

どちらのプラグインも実行時に仕様を組み立て、ルーティングツリーからメタデータを直接読み取ることができます。
ドキュメントのレンダリング方法が異なります：
- OpenAPIプラグインは、サーバー側でドキュメントをレンダリングし、事前生成されたHTMLを配信します。
- Swagger UIプラグインは、OpenAPI仕様をJSONまたはYAMLとして配信し、Swagger UIを使用してブラウザ側でUIをレンダリングします。

```kotlin
// OpenAPI UIを配信
openAPI("/openApi")

// Swagger UIを配信
swaggerUI("/swaggerUI") {
    info = OpenApiInfo("My API", "1.0")
    source = OpenApiDocSource.Routing(
        contentType = ContentType.Application.Json,
    )
}
```

### メタデータの優先順位 {id="metadata-precedence"}

最終的なOpenAPI仕様は、複数のソースから提供されたメタデータをマージすることで実行時に組み立てられます。

以下のソースが順に適用されます：

1. コンパイラ生成メタデータ（以下を含む）：
    - [ルーティング構造の解析](#routing-structure-analysis)
    - [コード推論](#code-inference)
2. [コメントベースのルートアノテーション](#comment-annotations)
3. [ランタイムルーティングアノテーション](#runtime-route-annotations)

同じOpenAPIフィールドが複数のソースで定義されている場合、ランタイムアノテーションによって提供された値が、コメントベースのアノテーションおよびコンパイラ生成メタデータよりも優先されます。

明示的にオーバーライドされていないメタデータは保持され、最終ドキュメントにマージされます。