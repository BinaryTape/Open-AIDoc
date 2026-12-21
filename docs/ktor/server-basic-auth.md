[//]: # (title: Ktor Server 中的 Basic 身份验证)

<show-structure for="chapter" depth="2"/>

<var name="artifact_name" value="ktor-server-auth"/>
<var name="ktor_version_catalog_name" value="ktorLibs.server.auth"/>

<tldr>
<p>
<b>所需依赖项</b>：<code>io.ktor:%artifact_name%</code>
</p>
<p>
<b>代码示例</b>：<a href="https://github.com/ktorio/ktor-documentation/tree/main/codeSnippets/snippets/auth-basic">auth-basic</a>、<a href="https://github.com/ktorio/ktor-documentation/tree/main/codeSnippets/snippets/auth-basic-hash-table">auth-basic-hash-table</a>
</p>

<p>
    <b><Links href="server-native.md" summary="Ktor 支持 Kotlin/Native，允许您在无需额外运行时或虚拟机的情况下运行服务器。">Native 服务器</Links>支持</b>：✅
</p>

</tldr>

Basic 身份验证方案是用于访问控制和身份验证的 [HTTP 框架](https://developer.mozilla.org/en-US/docs/Web/HTTP/Authentication)的一部分。在该方案中，用户凭据以使用 Base64 编码的用户名/密码对形式进行传输。

Ktor 允许您使用 basic 身份验证来登录用户并保护特定[路由](server-routing.md)。您可以在 [Ktor Server 中的身份验证与授权](server-auth.md)部分获取有关 Ktor 身份验证的通用信息。

> 鉴于 basic 身份验证以明文形式传递用户名和密码，您需要使用 [HTTPS/TLS](server-ssl.md) 来保护敏感信息。

## 添加依赖项 {id="add_dependencies"}
要启用 `basic` 身份验证，您需要在构建脚本中引入 `%artifact_name%` 工件：

<Tabs group="languages">
    <TabItem title="Gradle (Kotlin)" group-key="kotlin">
        <code-block lang="Kotlin" code="            implementation(%ktor_version_catalog_name%)"/>
        <note>
            上述代码段使用 <a href="server-dependencies.topic#using-version-catalog">
            Ktor 版本目录</a>来指定 Ktor 依赖项。
        </note>
    </TabItem>
    <TabItem title="Gradle (Groovy)" group-key="groovy">
        <code-block lang="Groovy" code="            implementation %ktor_version_catalog_name%"/>
        <note>
            上述代码段使用 <a href="server-dependencies.topic#using-version-catalog">
            Ktor 版本目录</a>来指定 Ktor 依赖项。
        </note>
    </TabItem>
    <TabItem title="Maven" group-key="maven">
        <code-block lang="XML" code="            &lt;dependency&gt;&#10;                &lt;groupId&gt;io.ktor&lt;/groupId&gt;&#10;                &lt;artifactId&gt;%artifact_name%-jvm&lt;/artifactId&gt;&#10;                &lt;version&gt;${ktor_version}&lt;/version&gt;&#10;            &lt;/dependency&gt;"/>
    </TabItem>
</Tabs>

## Basic 身份验证流程 {id="flow"}

basic 身份验证流程如下所示：

1. 客户端向服务器应用程序中的特定[路由](server-routing.md)发出不带 `Authorization` 标头的请求。
2. 服务器向客户端返回 `401`（Unauthorized）响应状态，并使用 `WWW-Authenticate` 响应标头告知其受保护路由采用的是 basic 身份验证方案。典型的 `WWW-Authenticate` 标头如下所示：
   
   ```
   WWW-Authenticate: Basic realm="Access to the '/' path", charset="UTF-8"
   ```
   {style="block"}
   
   在 Ktor 中，您可以在[配置](#configure-provider) `basic` 身份验证提供程序时，使用相应的属性指定 realm 和 charset。

3. 通常，客户端会显示一个登录对话框供用户输入凭据。随后，客户端发出带有 `Authorization` 标头的请求，其中包含使用 Base64 编码的用户名和密码对，例如：
   
   ```
   Authorization: Basic amV0YnJhaW5zOmZvb2Jhcg
   ```
   {style="block"}

4. 服务器[验证](#configure-provider)客户端发送的凭据并返回所请求的内容。

## 安装 basic 身份验证 {id="install"}
要安装 `basic` 身份验证提供程序，请在 `install` 块内调用 [basic](https://api.ktor.io/ktor-server-auth/io.ktor.server.auth/basic.html) 函数：

```kotlin
import io.ktor.server.application.*
import io.ktor.server.auth.*
// ...
install(Authentication) {
    basic {
        // 配置 basic 身份验证
    }
}
```

您可以选择性地指定一个[提供程序名称](server-auth.md#provider-name)，以便用于[验证特定路由的身份](#authenticate-route)。

## 配置 basic 身份验证 {id="configure"}

要大致了解如何在 Ktor 中配置不同的身份验证提供程序，请参阅[配置身份验证](server-auth.md#configure)。在本节中，我们将介绍 `basic` 身份验证提供程序的具体配置。

### 第 1 步：配置 basic 提供程序 {id="configure-provider"}

<Tabs group="auth-dsl">
<TabItem title="命名提供程序" group-key="classic">

`basic` 身份验证提供程序通过 [BasicAuthenticationProvider.Configuration](https://api.ktor.io/ktor-server-auth/io.ktor.server.auth/-basic-authentication-provider/-config/index.html) 类公开其设置。在以下示例中，指定了以下设置：
* `realm` 属性设置要在 `WWW-Authenticate` 标头中传递的 realm。
* `validate` 函数用于验证用户名和密码。

```kotlin
install(Authentication) {
    basic("auth-basic") {
        realm = "Access to the '/' path"
        validate { credentials ->
            val isValid = credentials.name == "jetbrains" &&
                credentials.password == "foobar"
            if (isValid) {
                UserIdPrincipal(credentials.name)
            } else {
                null
            }
        }
    }
}
```
   
`validate` 函数会检查 `UserPasswordCredential`，并在身份验证成功时返回 `UserIdPrincipal`，如果身份验证失败则返回 `null`。
> 您还可以使用 [UserHashedTableAuth](#validate-user-hash) 来验证存储在内存表中（保存用户名和密码哈希）的用户。

</TabItem>
<TabItem title="类型安全" group-key="typed">

<note>
    <p>
        类型安全身份验证方案 API 目前为实验性功能。它可能会随时弃用或更改。
        需要显式声明启用（Opt-in）。有关更多详细信息，请参阅
        <a href="server-typed-auth.md#prerequisites">类型安全身份验证文档</a>。
    </p>
</note>

`basic()` 函数为您选择的主体（principal）类型创建一个方案。该方案无需 `install(Authentication)`
步骤：该方案是一个值，您可以直接将其传递给需要它的路由。

```kotlin
data class User(val name: String)

val basicAuth = basic<User>("auth-basic") {
    realm = "Access to the '/' path"
    validate { credentials ->
        val isValid = credentials.name == "jetbrains" &&
            credentials.password == "foobar"
        if (isValid) User(credentials.name) else null
    }
}
```

`validate` 函数会检查 `UserPasswordCredential` 并返回您的主体类型，如果身份验证失败则返回 `null`。如需完整的 API，请参阅[类型安全身份验证](server-typed-auth.md)。

</TabItem>
</Tabs>

### 第 2 步：保护特定资源 {id="authenticate-route"}

<Tabs group="auth-dsl">
<TabItem title="命名提供程序" group-key="classic">

配置好 `basic` 提供程序后，您可以使用 **[authenticate](server-auth.md#authenticate-route)** 函数保护应用程序中的特定资源。在身份验证成功的情况下，您可以在路由处理程序中使用 `call.principal` 函数检索已通过身份验证的 [UserIdPrincipal](https://api.ktor.io/ktor-server-auth/io.ktor.server.auth/-user-id-principal/index.html)，并获取已验证用户的名称。

```kotlin
routing {
    authenticate("auth-basic") {
        get("/") {
            val user = call.principal<UserIdPrincipal>()
            call.respondText("Hello, ${user?.name}!")
        }
    }
}
```

</TabItem>
<TabItem title="类型安全" group-key="typed">

将该方案传递给 `authenticateWith()`。在该块内部，`call.principal` 即为您的主体类型且绝不会为 `null`，因此不需要进行转换或 null 检查：

```kotlin
routing {
    authenticateWith(basicAuth) {
        get("/") {
            call.respondText("Hello, ${call.principal.name}!")
        }
    }
}
```

</TabItem>
</Tabs>

## 使用 UserHashedTableAuth 进行验证 {id="validate-user-hash"}

Ktor 允许您使用 [UserHashedTableAuth](#validate-user-hash) 来[验证](#configure-provider)存储在内存表中（保存用户名和密码哈希）的用户。这样一来，即使数据源泄露，也不会危及用户的实际密码。

要使用 `UserHashedTableAuth` 验证用户，请按照以下步骤操作：

1. 使用 [getDigestFunction](https://api.ktor.io/ktor-utils/io.ktor.util/get-digest-function.html) 函数创建具有指定算法和盐值提供程序的摘要函数：
   
   ```kotlin
   val digestFunction = getDigestFunction("SHA-256") {
       "ktor${it.length}"
   }
   ```

2. 初始化 `UserHashedTableAuth` 的新实例并指定以下属性：
   * 使用 `table` 属性提供用户名和密码哈希表。
   * 将摘要函数分配给 `digester` 属性。
   
   ```kotlin
   val hashedUserTable = UserHashedTableAuth(
       table = mapOf(
           "jetbrains" to digestFunction("foobar"),
           "admin" to digestFunction("password")
       ),
       digester = digestFunction
   )
   ```
   
3. 在 `validate` 函数中，调用 [UserHashedTableAuth.authenticate](https://api.ktor.io/ktor-server-auth/io.ktor.server.auth/-user-hashed-table-auth/authenticate.html) 函数对用户进行身份验证；如果凭据有效，则返回 `UserIdPrincipal` 实例：

   ```kotlin
   install(Authentication) {
       basic("auth-basic-hashed") {
           realm = "Access to the '/' path"
           validate { credentials ->
               hashedUserTable.authenticate(credentials)
           }
       }
   }
   ```