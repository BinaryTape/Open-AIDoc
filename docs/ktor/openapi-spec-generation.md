[//]: # (title: OpenAPI 规范生成)

<show-structure for="chapter" depth="2"/>
<secondary-label ref="server-feature"/>

<var name="artifact_name" value="ktor-server-routing-openapi"/>
<var name="ktor_version_catalog_name" value="ktorLibs.server.routingOpenapi"/>
<var name="package_name" value="io.ktor.server.routing.openapi"/>

<tldr>
<p>
<b>所需依赖项</b>：<code>io.ktor:%artifact_name%</code>
</p>
<p>
<b>代码示例</b>：
<a href="https://github.com/ktorio/ktor-documentation/tree/main/codeSnippets/snippets/openapi-spec-gen">
    openapi-spec-gen
</a>,
<a href="https://github.com/ktorio/ktor-documentation/tree/main/codeSnippets/snippets/openapi-spec-gen-maven">
    openapi-spec-gen-maven
</a>
</p>
</tldr>

Ktor 支持在运行时从一个或多个文档源构建 OpenAPI 规范。

该功能通过以下方式提供：
* OpenAPI 编译器扩展（包含在 Ktor Gradle 插件中），在编译时分析路由代码，并生成在运行时注册 OpenAPI 元数据的 Kotlin 代码。
* 路由注解运行时 API，可在正在运行的应用程序中直接将 OpenAPI 元数据附加到路由上。

你可以使用其中一种或两种，并将其与 [OpenAPI](server-openapi.md) 和 [SwaggerUI](server-swagger-ui.md) 插件结合使用，以提供交互式 API 文档。

> OpenAPI Gradle 扩展需要 Kotlin 2.2.20。使用其他版本可能会导致编译错误。
>
{style="note"}

## 添加依赖项 {id="add-dependencies"}

* 要启用 OpenAPI 元数据生成，请在项目中应用 Ktor 编译器插件。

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

    与 Gradle 不同，Maven 不提供对 Ktor 编译器插件的内置集成。要启用 OpenAPI 规范生成，你需要手动配置编译器插件。

    1. 应用 Ktor Maven 插件（运行和打包应用程序所必需）：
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
    2. 编译器插件必须以 JAR 文件形式提供。添加以下配置以自动下载并将其复制到稳定的位置：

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
  
    3. 配置 Kotlin 编译器：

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

* 要使用运行时路由注解，请将 `%artifact_name%` 构件添加到你的构建脚本中：

  <Tabs group="languages">
      <TabItem title="Gradle (Kotlin)" group-key="kotlin">
          <code-block lang="Kotlin" code="              implementation(%ktor_version_catalog_name%)"/>
          <note>
              上述代码片段使用 <a href="server-dependencies.topic#using-version-catalog">Ktor 版本目录</a>来指定 Ktor 依赖项。
          </note>
      </TabItem>
      <TabItem title="Gradle (Groovy)" group-key="groovy">
          <code-block lang="Groovy" code="              implementation %ktor_version_catalog_name%"/>
          <note>
              上述代码片段使用 <a href="server-dependencies.topic#using-version-catalog">Ktor 版本目录</a>来指定 Ktor 依赖项。
          </note>
      </TabItem>
      <TabItem title="Maven" group-key="maven">
          <code-block lang="XML" code="              &lt;dependency&gt;&#10;                  &lt;groupId&gt;io.ktor&lt;/groupId&gt;&#10;                  &lt;artifactId&gt;%artifact_name%-jvm&lt;/artifactId&gt;&#10;                  &lt;version&gt;${ktor_version}&lt;/version&gt;&#10;              &lt;/dependency&gt;"/>
      </TabItem>
  </Tabs>

## 配置 OpenAPI 编译器扩展 {id="configure-the-extension"}

OpenAPI 编译器扩展控制如何在编译时收集路由元数据。它本身并不定义最终的 OpenAPI 文档。

在编译期间，该插件会生成 Kotlin 代码，利用 OpenAPI 运行时 API 注册从路由声明、代码模式和注释派生的元数据。

常规 OpenAPI 信息——例如 API 标题、版本、服务器、安全方案以及详细 Schema——是在运行时[生成规范时](#generate-and-serve-the-specification)提供的。

要配置编译器插件扩展，请在 <Path>build.gradle.kts</Path> 文件中的 `ktor` 扩展内使用 `openApi {}` 块：

```kotlin
ktor {
    openApi {
        enabled = true
        codeInferenceEnabled = true
        onlyCommented = false
    }
}
```

### 配置选项 {id="configuration-options"}

<deflist>
<def>
<title><code>enabled</code></title>
启用或禁用 OpenAPI 路由注解代码生成。默认为 <code>false</code>。
</def>
<def>
<title><code>codeInferenceEnabled</code></title>
控制编译器是否尝试从路由代码中推断 OpenAPI 元数据。默认为 <code>true</code>。如果推断产生了错误结果，或者你更倾向于使用注解显式定义元数据，请禁用此选项。有关更多详细信息，请参阅<a href="#code-inference">代码推断规则</a>。
</def>
<def>
<title><code>onlyCommented</code></title>
将元数据生成限制为包含注释注解的路由。默认为 <code>false</code>，意味着除显式标记为 <code>@ignore</code> 的调用外，所有路由调用都会被处理。
</def>
</deflist>

### 路由结构分析 {id="routing-structure-analysis"}

Ktor 编译器插件分析你的服务器路由 DSL，以确定 API 的结构形态。该分析仅基于路由声明，不会检查路由处理程序的内容。

以下内容会从路由 API 树中的选择器自动推断出来：
- 合并后的路径（例如 `/api/v1/users/{id}`）。
- HTTP 方法（如 `GET` 和 `POST`）。
- 路径参数。

```kotlin
routing {
    route("/api/v1") {
        get("/users") { }
        get("/users/{id}") { }
        post("/users") { }
    }
}
```

由于请求参数、请求体和响应都是在路由 lambda 表达式内部处理的，因此编译器仅凭路由结构无法推断出完整的 OpenAPI 描述。为了丰富生成的元数据，Ktor 支持基于常见请求处理模式的[注解](#annotate-routes)和[自动推断](#code-inference)。

### 代码推断 {id="code-inference"}

启用代码推断后，编译器插件会识别常见的 Ktor 用法模式，并自动生成等效的运行时注解。

下表总结了支持的推断规则：

| 规则                | 描述                                                    | 输入                                                                       | 输出（来自 annotate 作用域）                                             |
|---------------------|----------------------------------------------------------------|----------------------------------------------------------------------------|--------------------------------------------------------------------------|
| Request Body        | 从 `ContentNegotiation` 读取中提供请求体 Schema               | `call.receive<T>()`                                                        | `requestBody { schema = jsonSchema<T>() }`                               |
| Response Body       | 从 `ContentNegotiation` 写入中提供响应体 Schema               | `call.respond<T>()`                                                        | `responses { HttpStatusCode.OK { schema = jsonSchema<T>() } }`           |
| Response Headers    | 包含响应的自定义标头                                           | `call.response.header("X-Foo", "Bar")`                                     | `responses { HttpStatusCode.OK { headers { header("X-Foo", "Bar") } } }` |
| Path Parameters     | 查找路径参数引用                                               | `call.parameters["id"]`                                                    | `parameters { path("id") }`                                              |
| Query Parameters    | 查找查询参数引用                                               | `call.queryParameters["name"]`                                             | `parameters { query("name") }`                                           |
| Request Headers     | 查找请求标头引用                                               | `call.request.headers["X-Foo"]`                                            | `parameters { header("X-Foo") }`                                         |
| Resource API routes | 推断 Resources 路由 API 的调用结构                             | `call.get<List> { /**/ }; @Resource("/list") class List(val name: String)` | `parameters { query("name") }`                                           |

推断会尽可能跟踪提取出的函数，并尝试为典型的请求和响应流程生成一致的文档。

#### 禁用端点的推断 {id="disable-inference-for-an-endpoint"}

如果推断为特定端点生成了不正确的元数据，你可以通过添加 `ignore` 标记将其排除：

```kotlin
// ignore!
get("/comments") {
    // ...
}
```

## 注解路由 {id="annotate-routes"}

为了丰富规范内容，Ktor 支持两种注解路由的方式：

- [基于注释的注解](#comment-annotations)，由编译器插件进行分析。
- [运行时路由注解](#runtime-route-annotations)，使用 `.describe {}` DSL 定义。

你可以使用其中一种方法，也可以将两者结合使用。

### 基于注释的路由注解 {id="comment-annotations"}

基于注释的注解提供了无法从代码中推断出的元数据，并能与现有路由无缝集成。

元数据的定义方式为：在行首放置关键字，后接冒号（`:`）及其值。

你可以直接将注释附加到路由声明上：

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

#### 格式设置规则 {id="formatting-rules"}

- 关键字必须出现在行首。
- 冒号（`:`）用于分隔关键字与其值。
- 复数形式（例如 `Tags`、`Responses`）允许进行分组定义。
- 也支持单数形式（例如 `Tag`、`Response`）。
- 顶级项目符号（`-`）是可选的，仅影响格式设置。

以下变体是等效的：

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

#### 支持的注释字段 {id="supported-comment-fields"}

| 标记            | 格式                                            | 描述                             |
|----------------|-------------------------------------------------|----------------------------------|
| `Tag`          | `Tag: name`                                     | 将端点归类到某个标签下           |
| `Path`         | `Path: [Type] name description`                 | 路径参数                         |
| `Query`        | `Query: [Type] name description`                | 查询参数                         |
| `Header`       | `Header: [Type] name description`               | 标头参数                         |
| `Cookie`       | `Cookie: [Type] name description`               | Cookie 参数                      |
| `Body`         | `Body: contentType [Type] description`          | 请求体                           |
| `Response`     | `Response: code contentType [Type] description` | 响应定义                         |
| `Deprecated`   | `Deprecated: reason`                            | 将端点标记为已弃用               |
| `Description`  | `Description: text`                             | 详细描述                         |
| `Security`     | `Security: scheme`                              | 安全要求                         |
| `ExternalDocs` | `ExternalDocs: href`                            | 外部文档链接                     |

### 运行时路由注解 {id="runtime-route-annotations"}

<primary-label ref="experimental"/>

在编译时分析不足的情况下（例如使用动态路由、拦截器或条件逻辑时），你可以使用 `.describe {}` 扩展函数在运行时直接将 OpenAPI 操作元数据附加到路由上。

每个被注解的路由都定义了一个 OpenAPI [Operation 对象](https://swagger.io/specification/#operation-object)，它在生成的 OpenAPI 规范中表示单个 HTTP 操作（例如 `GET /users`）。该元数据在运行时附加到路由树上，并由 OpenAPI 和 Swagger UI 插件使用。

`.describe {}` DSL 直接映射到 OpenAPI 规范。属性名称和结构对应为 Operation 对象定义的字段，包括参数、请求体、响应、安全要求、服务器、回调以及规范扩展（`x-*`）。

运行时路由注解 API 处于实验性阶段，需要使用 `@OptIn(ExperimentalKtorApi::class)` 进行选择加入：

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

> 有关可用字段的完整列表，请参阅 [OpenAPI 规范](https://swagger.io/specification/#operation-object)。
>
{style="tip"}

运行时注解会与编译器生成以及基于注释的元数据进行合并。当同一个 OpenAPI 字段由多个源定义时，运行时注解提供的值具有[最高优先级](#metadata-precedence)。

## 从 OpenAPI 规范中隐藏路由 {id="hide-routes-from-the-openapi-specification"}

要从生成的 OpenAPI 文档中排除某个路由及其子路由，请使用 `Route.hide()` 函数：

```kotlin
@OptIn(ExperimentalKtorApi::class)
get("/routes") {
    // ....
}.hide()
```

这对于不应发布的内部、管理或诊断端点非常有用，包括用于[生成 OpenAPI 规范](#assemble-and-serve-the-specification)本身的路由。

OpenAPI 和 Swagger UI 插件会自动调用 `.hide()`，因此它们的路由会从生成的文档中排除。

## Schema 推断 {id="schema-inference"}

构建 OpenAPI 规范时，Ktor 会自动为请求和响应类型生成 JSON Schema。默认情况下，Schema 是根据数据类上的 `kotlinx-serialization` 描述符从类型引用中推断出来的。这样无需额外工作即可记录大多数通用数据模型。

### 使用注解自定义 Schema {id="customize-schemas-with-annotations"}

你可以通过向数据类添加 [`@JsonSchema`](https://api.ktor.io/ktor-openapi-schema/io.ktor.openapi/-json-schema/index.html) 注解来覆盖自动生成的 JSON Schema 字段。这允许你添加描述、将属性标记为必需等：

```kotlin
@JsonSchema.Description("Represents a news article")
data class Article(
    val title: String,
    val content: String
)
```

### 使用基于反射的 Schema 推断 {id="use-reflection-based-schema-inference"}

对于使用 Jackson 或 Gson 代替 `kotlinx-serialization` 的项目，你可以使用基于反射的 Schema 推断。为此，请在 OpenAPI 或 SwaggerUI 插件的 `Routing` 源中设置 `schemaInference` 字段：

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

### 自定义反射行为 {id="customize-reflection-behavior"}

你可以提供自定义的 `SchemaReflectionAdapter`，以处理未直接受支持的注解或命名约定。

`SchemaReflectionAdapter` 是 `ReflectionJsonSchemaInference` 的一个字段，允许你覆盖默认行为，例如属性名称、忽略的字段或为 null 性规则。

例如，你可以自定义行为以支持 Gson 的 `@SerializedName` 注解：

```kotlin
ReflectionJsonSchemaInference(object : SchemaReflectionAdapter {
    override fun getName(type: KType): String? {
        return (type.classifier as? KClass<*>)?.let {
            findAnnotations(SerializedName::class)?.value ?: it.simpleName
        }
    }
})
```

### 提供自定义 Schema {id="custom-schemas"}

如果自动 Schema 推断或注解无法满足需求，你可以使用 [`JsonSchema`](https://api.ktor.io/ktor-openapi-schema/io.ktor.openapi/-json-schema/index.html) 类手动构建 JSON Schema。

这使你能够显式定义所有受支持的 Schema 属性，例如类型、格式、嵌套结构，或用于类元组数组定义的高级构造（如 `prefixItems`）。

有关可用属性的完整列表，请参阅 [`JsonSchema` API 文档](https://api.ktor.io/ktor-openapi-schema/io.ktor.openapi/-json-schema/index.html)。

## 生成并提供规范服务 {id="generate-and-serve-the-specification"}

OpenAPI 规范是在运行时根据运行时路由注解以及编译器插件生成的元数据组装而成的。

你可以通过以下方式公开该规范：

- [手动组装并提供 OpenAPI 文档](#assemble-and-serve-the-specification)。
- 使用 [OpenAPI](server-openapi.md) 或 [SwaggerUI](server-swagger-ui.md) 插件提供规范及交互式文档。

### 组装并提供规范 {id="assemble-and-serve-the-specification"}

要在运行时组装完整的 OpenAPI 文档，请创建一个 `OpenApiDoc` 实例，并提供应包含在规范中的路由。

该文档由编译器生成的元数据以及路由树中的运行时路由注解组装而成。生成的 `OpenApiDoc` 实例始终反映应用程序的当前状态。

通常，你在路由处理程序中构造该文档并直接将其作为响应返回：

```kotlin

        get("/docs.json") {
            val doc = OpenApiDoc(info = OpenApiInfo("My API", "1.0")) + call.application.routingRoot.descendants()
            call.respond(doc)
```

在此示例中，OpenAPI 文档使用 [`ContentNegotiation`](server-serialization.md) 插件进行序列化。这假定已安装 JSON 序列化器（例如 `kotlinx.serialization`）。

无需额外的构建或生成步骤。下次请求规范时，对路由或注解的更改将自动反映出来。

> 如果你希望显式进行序列化或避免依赖 `ContentNegotiation`，可以手动对文档进行编码并响应 JSON：
> 
> ```kotlin
> call.respondText(
>   Json.encodeToString(docs),
>   ContentType.Application.Json
> )
>```
>
{style="note"}

### 提供交互式文档 {id="serve-interactive-documentation"}

要通过交互式 UI 公开 OpenAPI 规范，请使用 [OpenAPI](server-openapi.md) 和 [Swagger UI](server-swagger-ui.md) 插件。

这两个插件均在运行时组装规范，并可以直接从路由树中读取元数据。它们的区别在于文档的呈现方式：
- OpenAPI 插件在服务器端渲染文档，并提供预生成的 HTML。
- Swagger UI 插件以 JSON 或 YAML 格式提供 OpenAPI 规范，并使用 Swagger UI 在浏览器中呈现 UI。

```kotlin
// 提供 OpenAPI UI
openAPI("/openApi")

// 提供 Swagger UI
swaggerUI("/swaggerUI") {
    info = OpenApiInfo("My API", "1.0")
    source = OpenApiDocSource.Routing(
        contentType = ContentType.Application.Json,
    )
}
```

### 元数据优先级 {id="metadata-precedence"}

最终的 OpenAPI 规范是在运行时通过合并来自多个源的元数据组装而成的。

以下源按顺序依次应用：

1. 编译器生成的元数据，包括：
    - [路由结构分析](#routing-structure-analysis)
    - [代码推断](#code-inference)
2. [基于注释的路由注解](#comment-annotations)
3. [运行时路由注解](#runtime-route-annotations)

当同一个 OpenAPI 字段由多个源定义时，运行时注解提供的值优先于基于注释的注解和编译器生成的元数据。

未被显式覆盖的元数据将被保留并合并到最终文档中。