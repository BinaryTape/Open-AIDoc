[//]: # (title: LDAP)

<show-structure for="chapter" depth="2"/>

<tldr>
<p>
<b>所需依赖项</b>：<code>io.ktor:ktor-server-auth</code>，<code>io.ktor:ktor-server-auth-ldap</code>
</p>
<var name="example_name" value="auth-ldap"/>

<p>
    <b>代码示例</b>：
    <a href="https://github.com/ktorio/ktor-documentation/tree/main/codeSnippets/snippets/%example_name%">
        %example_name%
    </a>
</p>

<p>
    <b><Links href="server-native.md" summary="Ktor 支持 Kotlin/Native，允许您在没有额外运行时或虚拟机的情况下运行服务器。">Native 服务器</Links>支持</b>：✖️
</p>

</tldr>

LDAP 是一种用于与各种可存储用户信息的目录服务进行交互的协议。Ktor 允许你使用 [basic](server-basic-auth.md)、[digest](server-digest-auth.md) 或 [form-based](server-form-based-auth.md) 身份验证方案对 LDAP 用户进行身份验证。

> 你可以在 [Ktor Server 中的身份验证与授权](server-auth.md)章节中获取有关 Ktor 身份验证与授权的常规信息。

## 添加依赖项 {id="add_dependencies"}
要启用 `LDAP` 身份验证，你需要在构建脚本中包含 `ktor-server-auth` 与 `ktor-server-auth-ldap` 工件：

<Tabs group="languages">
    <TabItem title="Gradle (Kotlin)" group-key="kotlin">
        <code-block lang="Kotlin" title="Sample" code="            implementation(&quot;io.ktor:ktor-server-auth:$ktor_version&quot;)&#10;            implementation(&quot;io.ktor:ktor-server-auth-ldap:$ktor_version&quot;)"/>
    </TabItem>
    <TabItem title="Gradle (Groovy)" group-key="groovy">
        <code-block lang="Groovy" title="Sample" code="            implementation &quot;io.ktor:ktor-server-auth:$ktor_version&quot;&#10;            implementation &quot;io.ktor:ktor-server-auth-ldap:$ktor_version&quot;"/>
    </TabItem>
    <TabItem title="Maven" group-key="maven">
        <code-block lang="XML" title="Sample" code="&lt;dependency&gt;&#10;&lt;groupId&gt;io.ktor&lt;/groupId&gt;&#10;&lt;artifactId&gt;ktor-server-auth&lt;/artifactId&gt;&#10;&lt;version&gt;${ktor_version}&lt;/version&gt;&#10;&lt;/dependency&gt;&#10;&lt;dependency&gt;&#10;&lt;groupId&gt;io.ktor&lt;/groupId&gt;&#10;&lt;artifactId&gt;ktor-server-auth-ldap&lt;/artifactId&gt;&#10;&lt;version&gt;${ktor_version}&lt;/version&gt;&#10;&lt;/dependency&gt;"/>
   </TabItem>
</Tabs>

## 配置 LDAP {id="configure"}

### 第 1 步：选择身份验证提供程序 {id="choose-auth"}

要对 LDAP 用户进行身份验证，首先需要选择一个身份验证提供程序来进行用户名和密码验证。在 Ktor 中，[basic](server-basic-auth.md)、[digest](server-digest-auth.md) 或 [form-based](server-form-based-auth.md) 提供程序均可用于此目的。例如，要使用 `basic` 身份验证提供程序，请在 `install` 块内调用 [basic](https://api.ktor.io/ktor-server-auth/io.ktor.server.auth/basic.html) 函数。

```kotlin
import io.ktor.server.application.*
import io.ktor.server.auth.*
import io.ktor.server.auth.ldap.*
//...
install(Authentication) {
    basic {
        validate { credentials ->
            // 验证 LDAP 用户
        }
    }
}
```

`validate` 函数将用于检查用户凭据。
 

### 第 2 步：验证 LDAP 用户 {id="authenticate"}

要验证 LDAP 用户，你需要调用 [ldapAuthenticate](https://api.ktor.io/ktor-server-auth-ldap/io.ktor.server.auth.ldap/ldap-authenticate.html) 函数。该函数接受 [UserPasswordCredential](https://api.ktor.io/ktor-server-auth/io.ktor.server.auth/-user-password-credential/index.html) 并根据指定的 LDAP 服务器对其进行验证。

<Tabs group="auth-dsl">
<TabItem title="Classic" group-key="classic">

```kotlin
install(Authentication) {
    basic("auth-ldap") {
        validate { credentials ->
            val url = "ldap://0.0.0.0:389"
            val userDNFormat = "cn=%s,dc=ktor,dc=io"
            ldapAuthenticate(credentials, url, userDNFormat)
        }
    }
}
```

在身份验证成功时，`validate` 函数会返回 [UserIdPrincipal](https://api.ktor.io/ktor-server-auth/io.ktor.server.auth/-user-id-principal/index.html)；若身份验证失败，则返回 `null`。

可选地，你还可以为已验证的用户添加额外的验证。

```kotlin
install(Authentication) {
    basic("auth-ldap") {
        validate { credentials ->
            val url = "ldap://localhost:389"
            val userDNFormat = "cn=%s,dc=ktor,dc=io"
            ldapAuthenticate(credentials, url, userDNFormat) {
                if (it.name == it.password) {
                    UserIdPrincipal(it.name)
                } else {
                    null
                }
            }
        }
    }
}
```

</TabItem>
<TabItem title="Type-safe" group-key="typed">

<note>
    <p>
        类型安全身份验证方案 API 属于实验性功能。可能随时被弃用或更改。需要显式选用（Opt-in）。更多详情请参阅
        <a href="server-typed-auth.md#prerequisites">类型安全身份验证文档</a>。
    </p>
</note>

目前没有专门针对 LDAP 的类型安全身份验证方案。请在类型安全的 [`basic`](server-basic-auth.md)、[`digest`](server-digest-auth.md) 或 [`form`](server-form-based-auth.md) 方案的 `validate` 代码块内调用 `ldapAuthenticate`。

向 `ldapAuthenticate` 传递一个代码块以返回自定义的 principal 类型：

```kotlin
data class User(val name: String)

val ldapAuth = basic<User>("auth-ldap") {
    validate { credentials ->
        val url = "ldap://0.0.0.0:389"
        val userDNFormat = "cn=%s,dc=ktor,dc=io"
        ldapAuthenticate(credentials, url, userDNFormat) {
            User(it.name)
        }
    }
}
```

该代码块还允许你为已通过身份验证的用户添加校验：

```kotlin
val ldapAuth = basic<User>("auth-ldap") {
    validate { credentials ->
        val url = "ldap://localhost:389"
        val userDNFormat = "cn=%s,dc=ktor,dc=io"
        ldapAuthenticate(credentials, url, userDNFormat) {
            if (it.name == it.password) {
                User(it.name)
            } else {
                null
            }
        }
    }
}
```

完整的 API 请参阅[类型安全身份验证](server-typed-auth.md)。

</TabItem>
</Tabs>

### 第 3 步：保护特定资源 {id="authenticate-route"}

<Tabs group="auth-dsl">
<TabItem title="Classic" group-key="classic">

配置好 LDAP 之后，你可以在应用程序中使用 **[authenticate](server-auth.md#authenticate-route)** 函数保护特定资源。在身份验证成功的情况下，可以在路由处理程序中使用 `call.principal` 函数检索已验证的 [UserIdPrincipal](https://api.ktor.io/ktor-server-auth/io.ktor.server.auth/-user-id-principal/index.html)，并获取已验证用户的名称。

```kotlin
routing {
    authenticate("auth-ldap") {
        get("/") {
            val user = call.principal<UserIdPrincipal>()
            call.respondText("Hello, ${user?.name}!")
        }
    }
}
```

</TabItem>
<TabItem title="Type-safe" group-key="typed">

将方案传递给 `authenticateWith()`。在该代码块内部，`call.principal` 即为自定义的 principal 类型，且绝不会为 `null`，因此不需要进行转换或 null 检查：

```kotlin
routing {
    authenticateWith(ldapAuth) {
        get("/") {
            call.respondText("Hello, ${call.principal.name}!")
        }
    }
}
```

</TabItem>
</Tabs>

你可以在此处找到完整的可运行示例：[auth-ldap](https://github.com/ktorio/ktor-documentation/tree/main/codeSnippets/snippets/auth-ldap)。

> 请注意，当前的 LDAP 实现是同步的。