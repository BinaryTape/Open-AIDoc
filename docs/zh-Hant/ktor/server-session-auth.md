[//]: # (title: Ktor Server 中的工作階段認證)

<show-structure for="chapter" depth="2"/>

<tldr>
<p>
<b>必要相依性</b>：<code>io.ktor:ktor-server-auth</code>、<code>io.ktor:ktor-server-sessions</code>
</p>
<var name="example_name" value="auth-form-session"/>

<p>
    <b>程式碼範例</b>：
    <a href="https://github.com/ktorio/ktor-documentation/tree/main/codeSnippets/snippets/%example_name%">
        %example_name%
    </a>
</p>

<p>
    <b><Links href="server-native.md" summary="Ktor 支援 Kotlin/Native，並允許您在無需額外執行階段或虛擬機的情況下執行伺服器。">Native 伺服器</Links>支援</b>：✖️
</p>

</tldr>

[工作階段 (Session)](server-sessions.md) 提供了一種在不同 HTTP 請求之間保留資料的機制。典型的使用案例包括儲存已登入使用者的 ID、購物車內容，或在用戶端保留使用者偏好設定。

在 Ktor 中，已具有關聯工作階段的使用者可以使用 `session` 提供者進行認證。例如，當使用者首次使用 [Web 表單](server-form-based-auth.md)登入時，您可以將使用者名稱儲存至 Cookie 工作階段中，並在後續請求中使用 `session` 提供者對該使用者進行授權。

> 您可以在 [Ktor Server 中的認證與授權](server-auth.md)章節中取得關於 Ktor 認證與授權的一般資訊。

> Ktor 還提供了型別安全的工作階段認證配置。它為路由處理常式提供非 null 的 principal 以及對已儲存工作階段的讀寫存取權限，並將工作階段型別與 principal 型別分開。請參閱[型別安全的工作階段認證](server-typed-session-auth.md)。
>
{style="tip"}

## 新增相依性 {id="add_dependencies"}
若要啟用 `session` 認證，您需要在組建指令碼中包含以下構件：

* 新增 `ktor-server-sessions` 相依性以使用工作階段：

  <var name="artifact_name" value="ktor-server-sessions"/>
  <var name="ktor_version_catalog_name" value="ktorLibs.server.sessions"/>
  <Tabs group="languages">
      <TabItem title="Gradle (Kotlin)" group-key="kotlin">
          <code-block lang="Kotlin" code="              implementation(%ktor_version_catalog_name%)"/>
          <note>
              上述程式碼片段使用 <a href="server-dependencies.topic#using-version-catalog">
              Ktor 版本目錄</a>來指定 Ktor 相依性。
          </note>
      </TabItem>
      <TabItem title="Gradle (Groovy)" group-key="groovy">
          <code-block lang="Groovy" code="              implementation %ktor_version_catalog_name%"/>
          <note>
              上述程式碼片段使用 <a href="server-dependencies.topic#using-version-catalog">
              Ktor 版本目錄</a>來指定 Ktor 相依性。
          </note>
      </TabItem>
      <TabItem title="Maven" group-key="maven">
          <code-block lang="XML" code="              &lt;dependency&gt;&#10;                  &lt;groupId&gt;io.ktor&lt;/groupId&gt;&#10;                  &lt;artifactId&gt;%artifact_name%-jvm&lt;/artifactId&gt;&#10;                  &lt;version&gt;${ktor_version}&lt;/version&gt;&#10;              &lt;/dependency&gt;"/>
      </TabItem>
  </Tabs>

* 新增 `ktor-server-auth` 相依性以進行認證：

  <var name="artifact_name" value="ktor-server-auth"/>
  <var name="ktor_version_catalog_name" value="ktorLibs.server.auth"/>
  <Tabs group="languages">
      <TabItem title="Gradle (Kotlin)" group-key="kotlin">
          <code-block lang="Kotlin" code="              implementation(%ktor_version_catalog_name%)"/>
          <note>
              上述程式碼片段使用 <a href="server-dependencies.topic#using-version-catalog">
              Ktor 版本目錄</a>來指定 Ktor 相依性。
          </note>
      </TabItem>
      <TabItem title="Gradle (Groovy)" group-key="groovy">
          <code-block lang="Groovy" code="              implementation %ktor_version_catalog_name%"/>
          <note>
              上述程式碼片段使用 <a href="server-dependencies.topic#using-version-catalog">
              Ktor 版本目錄</a>來指定 Ktor 相依性。
          </note>
      </TabItem>
      <TabItem title="Maven" group-key="maven">
          <code-block lang="XML" code="              &lt;dependency&gt;&#10;                  &lt;groupId&gt;io.ktor&lt;/groupId&gt;&#10;                  &lt;artifactId&gt;%artifact_name%-jvm&lt;/artifactId&gt;&#10;                  &lt;version&gt;${ktor_version}&lt;/version&gt;&#10;              &lt;/dependency&gt;"/>
      </TabItem>
  </Tabs>

## 工作階段認證流程 {id="flow"}

使用工作階段的認證流程可能有所不同，取決於您的應用程式如何對使用者進行認證。讓我們看看它在[基於表單的認證](server-form-based-auth.md)中可能呈現的流程：

1. 用戶端向伺服器發送包含 Web 表單資料（包括使用者名稱和密碼）的請求。
2. 伺服器驗證用戶端傳送的憑證，將使用者名稱儲存至 Cookie 工作階段中，並傳回所請求的內容以及包含使用者名稱的 Cookie。
3. 用戶端攜帶 Cookie 向受保護的資源發送後續請求。
4. 根據收到的 Cookie 資料，Ktor 會檢查該使用者是否存在 Cookie 工作階段，並可選擇對收到的工作階段資料執行額外的驗證。在驗證成功的情況下，伺服器將回應所請求的內容。

## 安裝工作階段認證 {id="install"}
若要安裝 `session` 認證提供者，請在 `install` 區塊內呼叫帶有所需工作階段型別的 [session](https://api.ktor.io/ktor-server-auth/io.ktor.server.auth/session.html) 函式：

```kotlin
import io.ktor.server.application.*
import io.ktor.server.auth.*
import io.ktor.server.sessions.*
//...
install(Authentication) {
    session<UserSession> {
        // Configure session authentication
    }
}
```

## 設定工作階段認證 {id="configure"}

本節示範如何透過[基於表單的認證](server-form-based-auth.md)對使用者進行認證、將該使用者的資訊儲存至 Cookie 工作階段，然後在後續請求中使用 `session` 提供者對該使用者進行授權。

> 如需完整範例，請參閱
> [auth-form-session](https://github.com/ktorio/ktor-documentation/tree/main/codeSnippets/snippets/auth-form-session)。

### 步驟 1：建立資料類別 {id="data-class"}

首先，您需要建立一個用於儲存工作階段資料的資料類別：

```kotlin
@Serializable
data class UserSession(val name: String, val count: Int)
```

### 步驟 2：安裝並設定工作階段 {id="install-session"}

建立資料類別後，您需要安裝並設定 `Sessions` 外掛程式。以下範例安裝並設定了具有指定 Cookie 路徑和到期時間的 Cookie 工作階段。

```kotlin
install(Sessions) {
    cookie<UserSession>("user_session") {
        cookie.path = "/"
        cookie.maxAgeInSeconds = 60
    }
}
```

> 若要深入了解設定工作階段的詳細資訊，請參閱[工作階段設定概觀](server-sessions.md#configuration_overview)。

### 步驟 3：設定工作階段認證 {id="configure-session-auth"}

`session` 認證提供者透過 [
`SessionAuthenticationProvider.Config`](https://api.ktor.io/ktor-server-auth/io.ktor.server.auth/-session-authentication-provider/-config/index.html)
類別公開其設定。在以下範例中，指定了下列設定：

* `validate()` 函式會檢查[工作階段執行個體](#data-class)，並在認證成功時傳回 `Any` 型別的 principal。
* `challenge()` 函式指定了認證失敗時執行的操作。例如，您可以重新導向回登入頁面或傳送 [
  `UnauthorizedResponse`](https://api.ktor.io/ktor-server-auth/io.ktor.server.auth/-unauthorized-response/index.html)。

```kotlin
install(Authentication) {
    session<UserSession>("auth-session") {
        validate { session ->
            if(session.name.startsWith("jet")) {
                session
            } else {
                null
            }
        }
        challenge {
            call.respondRedirect("/login")
        }
    }
}
```

### 步驟 4：將使用者資料儲存在工作階段中 {id="save-session"}

若要將已登入使用者的資訊儲存至工作階段，請使用 [
`call.sessions.set()`](server-sessions.md#use_sessions)
函式。

以下範例展示了使用 Web 表單的簡單認證流程：

```kotlin
authenticate("auth-form") {
    post("/login") {
        val principal =
            call.principal<UserIdPrincipal>()
        val userName = principal?.name.toString()
        val session = UserSession(
            name = userName,
            count = 1
        )
        call.sessions.set(session)
        call.respondRedirect("/hello")
    }
}
```

> 有關基於表單的認證流程的更多詳細資訊，請參閱[基於表單的認證](server-form-based-auth.md)說明文件。

### 步驟 5：保護特定資源 {id="authenticate-route"}

設定 `session` 提供者後，您可以使用
[`authenticate()`](server-auth.md#authenticate-route) 函式保護應用程式中的特定資源。

認證成功後，您可以在路由處理常式內使用 `call.principal()` 函式擷取已認證的 principal（在此案例中為 [`UserSession`](#data-class) 執行個體）：

```kotlin
authenticate("auth-session") {
    get("/hello") {
        val userSession = call.principal<UserSession>()
        val next = userSession?.copy(
            count = userSession.count + 1
        )
        call.sessions.set(next)
        call.respondText(
            "Hello, ${userSession?.name}! " +
                "Visit count is ${userSession?.count}."
        )
    }
}
```

> 如需完整範例，請參閱
> [auth-form-session](https://github.com/ktorio/ktor-documentation/tree/main/codeSnippets/snippets/auth-form-session)。