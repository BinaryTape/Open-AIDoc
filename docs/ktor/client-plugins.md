[//]: # (title: 客户端插件)

<link-summary>
了解如何使用客户端插件添加通用功能，例如日志记录、序列化与授权。
</link-summary>

许多应用程序都需要一些不属于核心应用程序逻辑的通用功能，例如[日志记录](client-logging.md)、[序列化](client-serialization.md)或[授权](client-auth.md)。在 Ktor 中，这些功能由客户端*插件*提供。

## 添加插件依赖项 {id="plugin-dependency"}

某些插件需要额外的[依赖项](client-dependencies.md)。例如，要使用 [Logging](client-logging.md) 插件，你需要在构建脚本中添加 `ktor-client-logging` 构建工件：

<var name="artifact_name" value="ktor-client-logging"/>
<var name="ktor_version_catalog_name" value="ktorLibs.client.logging"/>

<Tabs group="languages">
    <TabItem title="Gradle (Kotlin)" group-key="kotlin">
        <code-block lang="Kotlin" code="            implementation(%ktor_version_catalog_name%)"/>
        <note>
            上述代码段使用 <a href="server-dependencies.topic#using-version-catalog">
            Ktor version catalog</a> 来指定 Ktor 依赖项。
        </note>
    </TabItem>
    <TabItem title="Gradle (Groovy)" group-key="groovy">
        <code-block lang="Groovy" code="            implementation %ktor_version_catalog_name%"/>
        <note>
            上述代码段使用 <a href="server-dependencies.topic#using-version-catalog">
            Ktor version catalog</a> 来指定 Ktor 依赖项。
        </note>
    </TabItem>
    <TabItem title="Maven" group-key="maven">
        <code-block lang="XML" code="            &lt;dependency&gt;&#10;                &lt;groupId&gt;io.ktor&lt;/groupId&gt;&#10;                &lt;artifactId&gt;%artifact_name%-jvm&lt;/artifactId&gt;&#10;                &lt;version&gt;${ktor_version}&lt;/version&gt;&#10;            &lt;/dependency&gt;"/>
    </TabItem>
</Tabs>

每个插件的文档都会指明所需的依赖项。

## 安装插件 {id="install"}

要安装插件，请在[客户端配置块](client-create-and-configure.md#configure-client)中将其传递给 `install()` 函数。

例如，安装 `Logging` 插件的方式如下：

```kotlin
import io.ktor.client.*
import io.ktor.client.engine.cio.*
import io.ktor.client.plugins.logging.*

val client = HttpClient(CIO) {
    install(Logging)
}
```

### 安装或替换插件 {id="install_or_replace"}

在某些情况下，插件可能已经安装——例如由共享客户端配置代码安装。在这些情况下，你可以使用 `installOrReplace()` 函数替换其配置：

```kotlin
val client = HttpClient(CIO) {
    installOrReplace(ContentNegotiation) {
        // ...
    }
}
```

如果插件不存在，此函数会安装该插件；如果插件已经安装，则会替换其现有配置。

## 配置插件 {id="configure_plugin"}

大多数插件都会公开可在 `install` 块内设置的配置选项。

例如，[`Logging`](client-logging.md) 插件允许你指定记录器、日志级别以及用于筛选日志消息的条件：

```kotlin
val client = HttpClient(CIO) {
    install(Logging) {
        logger = Logger.DEFAULT
        level = LogLevel.HEADERS
        filter { request ->
            request.url.host.contains("ktor.io")
        }
        sanitizeHeader { header -> header == HttpHeaders.Authorization }
    }
}
```

## 创建自定义插件 {id="custom"}

如果现有插件无法满足你的需求，你可以创建自己的自定义客户端插件。自定义插件允许你拦截请求与响应并实现可重用的行为。

要了解更多信息，请参阅[自定义客户端插件](client-custom-plugins.md)。