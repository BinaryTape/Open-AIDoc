[//]: # (title: Ktor Server 中的 Bearer 认证)

<show-structure for="chapter" depth="2"/>

<var name="artifact_name" value="ktor-server-auth"/>
<var name="ktor_version_catalog_name" value="ktorLibs.server.auth"/>

<tldr>
<p>
<b>所需依赖项</b>：<code>io.ktor:%artifact_name%</code>
</p>
<var name="example_name" value="auth-bearer"/>

<p>
    <b>代码示例</b>：
    <a href="https://github.com/ktorio/ktor-documentation/tree/main/codeSnippets/snippets/%example_name%">
        %example_name%
    </a>
</p>

<p>
    <b><Links href="server-native.md" summary="Ktor 支持 Kotlin/Native，允许您在无需额外运行时或虚拟机的情况下运行服务器。">原生服务器</Links>支持</b>：✅
</p>

</tldr>

Bearer 认证方案是用于访问控制和认证的 [HTTP 框架](https://developer.mozilla.org/en-US/docs/Web/HTTP/Authentication)的一部分。该方案涉及被称为 bearer 令牌的安全令牌。Bearer 认证方案可用作 [OAuth](server-oauth.md) 或 [JWT](server-jwt.md) 的一部分，但您也可以提供自定义逻辑来对 bearer 令牌进行授权。

您可以在 [Ktor Server 中的认证与授权](server-auth.md)章节中获取关于 Ktor 认证的总体信息。

> Bearer 认证应仅通过 [HTTPS/TLS](server-ssl.md) 使用。

## 添加依赖项 {id="add_dependencies"}
要启用 `bearer` 认证，您需要在构建脚本中包含 `%artifact_name%` 构件：

<Tabs group="languages">
    <TabItem title="Gradle (Kotlin)" group-key="kotlin">
        <code-block lang="Kotlin" code="            implementation(%ktor_version_catalog_name%)"/>
        <note>
            上述代码段使用 <a href="server-dependencies.topic#using-version-catalog">
            Ktor 版本目录</a>指定 Ktor 依赖项。
        </note>
    </TabItem>
    <TabItem title="Gradle (Groovy)" group-key="groovy">
        <code-block lang="Groovy" code="            implementation %ktor_version_catalog_name%"/>
        <note>
            上述代码段使用 <a href="server-dependencies.topic#using-version-catalog">
            Ktor 版本目录</a>指定 Ktor 依赖项。
        </note>
    </TabItem>
    <TabItem title="Maven" group-key="maven">
        <code-block lang="XML" code="            &lt;dependency&gt;&#10;                &lt;groupId&gt;io.ktor&lt;/groupId&gt;&#10;                &lt;artifactId&gt;%artifact_name%-jvm&lt;/artifactId&gt;&#10;                &lt;version&gt;${ktor_version}&lt;/version&gt;&#10;            &lt;/dependency&gt;"/>
    </TabItem>
</Tabs>

## Bearer 认证流程 {id="flow"}

通常，Bearer 认证流程如下所示：

1. 在用户成功认证并授权访问后，服务器向客户端返回一个访问令牌。
2. 客户端可以使用 `Bearer` 方案在 `Authorization` 请求头中携带令牌，向受保护的资源发出请求。
   ```HTTP
   GET http://localhost:8080/
   Authorization: Bearer abc123
   
   
   ```
3. 服务器接收请求并[验证](#configure)令牌。
4. 验证通过后，服务器返回受保护资源的内容作为响应。

## 安装 bearer 认证 {id="install"}
要安装 `bearer` 认证提供程序，请在 `install` 代码块内调用 [bearer](https://api.ktor.io/ktor-server-auth/io.ktor.server.auth/bearer.html) 函数：

```kotlin
import io.ktor.server.application.*
import io.ktor.server.auth.*
// ...
install(Authentication) {
    bearer {
        // 配置 bearer 认证
    }
}
```

您可以选择指定一个[提供程序名称](server-auth.md#provider-name)，用于[认证指定的路由](#authenticate-route)。

## 配置 bearer 认证 {id="configure"}

要大致了解如何在 Ktor 中配置不同的认证提供程序，请参阅[配置认证](server-auth.md#configure)。在本节中，我们将了解 `bearer` 认证提供程序的具体配置。

### 步骤 1：配置 bearer 提供程序 {id="configure-provider"}

<Tabs group="auth-dsl">
<TabItem title="传统" group-key="classic">

`bearer` 认证提供程序通过 [BearerAuthenticationProvider.Configuration](https://api.ktor.io/ktor-server-auth/io.ktor.server.auth/-bearer-authentication-provider/-config/index.html) 类公开其设置。在以下示例中，指定了以下设置：
* `realm` 属性设置要在 `WWW-Authenticate` 请求头中传递的 realm。
* `authenticate` 函数检查客户端发送的令牌，在认证成功时返回 `UserIdPrincipal`，在认证失败时返回 `null`。

```kotlin
install(Authentication) {
    bearer("auth-bearer") {
        realm = "Access to the '/' path"
        authenticate { tokenCredential ->
            if (tokenCredential.token == "abc123") {
                UserIdPrincipal("jetbrains")
            } else {
                null
            }
        }
    }
}
```

</TabItem>
<TabItem title="类型安全" group-key="typed">

<note>
    <p>
        类型安全认证方案 API 是一项实验性功能。它可能随时被废弃或更改。
        使用时需要选择加入（Opt-in）。有关更多详细信息，请参阅
        <a href="server-typed-auth.md#prerequisites">类型安全认证文档</a>。
    </p>
</note>

`bearer()` 函数为您选择的主体（Principal）类型创建方案。此处不需要 `install(Authentication)` 步骤：该方案是一个直接传递给需要它的路由的值。

```kotlin
data class User(val name: String)

val bearerAuth = bearer<User>("auth-bearer") {
    realm = "Access to the '/' path"
    validate { tokenCredential ->
        if (tokenCredential.token == "abc123") {
            User("jetbrains")
        } else {
            null
        }
    }
}
```

请注意名称的变化：传统提供程序使用 `authenticate`，而类型安全方案与其他类型安全方案一样使用 `validate`。它会返回您的主体类型，或者在认证失败时返回 `null`。

您还可以设置 `authHeader` 以从 `Authorization` 请求头以外的位置读取令牌，以及设置 `authSchemes` 以接受 `Bearer` 以外的方案。如需查看完整的 API，请参阅[类型安全认证](server-typed-auth.md)。

</TabItem>
</Tabs>

### 步骤 2：保护特定资源 {id="authenticate-route"}

<Tabs group="auth-dsl">
<TabItem title="传统" group-key="classic">

配置好 `bearer` 提供程序后，您可以使用 **[authenticate](server-auth.md#authenticate-route)** 函数保护应用程序中的特定资源。在认证成功的情况下，您可以在路由处理程序内部使用 `call.principal` 函数检索已认证的 [UserIdPrincipal](https://api.ktor.io/ktor-server-auth/io.ktor.server.auth/-user-id-principal/index.html)，并获取已认证用户的名称。

```kotlin
routing {
    authenticate("auth-bearer") {
        get("/") {
            val user = call.principal<UserIdPrincipal>()
            call.respondText("Hello, ${user?.name}!")
        }
    }
}
```

</TabItem>
<TabItem title="类型安全" group-key="typed">

将该方案传递给 `authenticateWith()`。在代码块内部，`call.principal` 即为您的主体类型且绝不会为 `null`，因此不需要进行转换或 null 检查：

```kotlin
routing {
    authenticateWith(bearerAuth) {
        get("/") {
            call.respondText("Hello, ${call.principal.name}!")
        }
    }
}
```

</TabItem>
</Tabs>