[//]: # (title: LDAP)

<show-structure for="chapter" depth="2"/>

<tldr>
<p>
<b>必要的相依性</b>: <code>io.ktor:ktor-server-auth</code>, <code>io.ktor:ktor-server-auth-ldap</code>
</p>
<var name="example_name" value="auth-ldap"/>

<p>
    <b>程式碼範例</b>:
    <a href="https://github.com/ktorio/ktor-documentation/tree/main/codeSnippets/snippets/%example_name%">
        %example_name%
    </a>
</p>

<p>
    <b><Links href="server-native.md" summary="Ktor 支援 Kotlin/Native，並允許你在沒有額外執行階段或虛擬機的情況下執行伺服器。">原生伺服器</Links>支援</b>: ✖️
</p>

</tldr>

LDAP 是一種用於與可儲存使用者資訊的各種目錄服務協同運作的通訊協定。Ktor 允許你使用 [basic](server-basic-auth.md)、[digest](server-digest-auth.md) 或 [form-based](server-form-based-auth.md) 身分驗證配置來驗證 LDAP 使用者。

> 你可以在 [Ktor Server 中的身分驗證與授權](server-auth.md) 章節中取得關於 Ktor 身分驗證與授權的一般資訊。

## 新增相依性 {id="add_dependencies"}
若要啟用 `LDAP` 身分驗證，你需要在建置指令碼中加入 `ktor-server-auth` 與 `ktor-server-auth-ldap` 產物：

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

## 設定 LDAP {id="configure"}

### 步驟 1：選擇身分驗證提供者 {id="choose-auth"}

若要驗證 LDAP 使用者，你首先需要選擇一個身分驗證提供者以進行使用者名稱與密碼的驗證。在 Ktor 中，可為此使用 [basic](server-basic-auth.md)、[digest](server-digest-auth.md) 或 [form-based](server-form-based-auth.md) 提供者。例如，若要使用 `basic` 身分驗證提供者，請在 `install` 區塊內呼叫 [basic](https://api.ktor.io/ktor-server-auth/io.ktor.server.auth/basic.html) 函式。

```kotlin
import io.ktor.server.application.*
import io.ktor.server.auth.*
import io.ktor.server.auth.ldap.*
//...
install(Authentication) {
    basic {
        validate { credentials ->
            // 驗證 LDAP 使用者
        }
    }
}
```

`validate` 函式將用於檢查使用者憑據。
 

### 步驟 2：驗證 LDAP 使用者 {id="authenticate"}

若要驗證 LDAP 使用者，你需要呼叫 [ldapAuthenticate](https://api.ktor.io/ktor-server-auth-ldap/io.ktor.server.auth.ldap/ldap-authenticate.html) 函式。此函式接受 [UserPasswordCredential](https://api.ktor.io/ktor-server-auth/io.ktor.server.auth/-user-password-credential/index.html)，並向指定的 LDAP 伺服器驗證該憑據。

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

若身分驗證成功，`validate` 函式會回傳 [UserIdPrincipal](https://api.ktor.io/ktor-server-auth/io.ktor.server.auth/-user-id-principal/index.html)，若身分驗證失敗則回傳 `null`。

你也可以選擇為已驗證的使用者新增額外驗證。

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
        型別安全身分驗證配置 API 目前為實驗功能。它可能隨時被移除或變更，需要選擇加入 (Opt-in)。若要了解更多詳細資訊，請參閱
        <a href="server-typed-auth.md#prerequisites">型別安全身分驗證文件</a>。
    </p>
</note>

目前沒有專為 LDAP 設計的型別安全身分驗證配置。請在型別安全的 [`basic`](server-basic-auth.md)、[`digest`](server-digest-auth.md) 或 [`form`](server-form-based-auth.md) 配置的 `validate` 區塊內呼叫 `ldapAuthenticate`。

傳遞一個區塊給 `ldapAuthenticate` 以回傳你自訂的 principal 型別：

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

該區塊也允許你為已驗證的使用者新增驗證：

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

如需完整的 API，請參閱[型別安全身分驗證](server-typed-auth.md)。

</TabItem>
</Tabs>

### 步驟 3：保護特定資源 {id="authenticate-route"}

<Tabs group="auth-dsl">
<TabItem title="Classic" group-key="classic">

設定 LDAP 後，你可以使用 **[authenticate](server-auth.md#authenticate-route)** 函式來保護應用程式中的特定資源。在身分驗證成功的情況下，你可以在路由處理常式內使用 `call.principal` 函式擷取已通過驗證的 [UserIdPrincipal](https://api.ktor.io/ktor-server-auth/io.ktor.server.auth/-user-id-principal/index.html)，並取得已驗證使用者的名稱。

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

將配置傳遞給 `authenticateWith()`。在區塊內，`call.principal` 即為你的 principal 型別且絕不會為 `null`，因此不需要進行轉換或 null 檢查：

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

你可以在此處找到完整的可執行範例：[auth-ldap](https://github.com/ktorio/ktor-documentation/tree/main/codeSnippets/snippets/auth-ldap)。

> 請注意，目前的 LDAP 實作是同步的。