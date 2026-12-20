[//]: # (title: 工作階段 (Sessions))

<show-structure for="chapter" depth="2"/>
<primary-label ref="server-plugin"/>

<var name="plugin_name" value="Sessions"/>
<var name="package_name" value="io.ktor.server.sessions"/>
<var name="artifact_name" value="ktor-server-sessions"/>
<var name="ktor_version_catalog_name" value="ktorLibs.server.sessions"/>

<tldr>
<p>
<b>必要相依性</b>：<code>io.ktor:%artifact_name%</code>
</p>
<p><b>程式碼範例</b>：
<a href="https://github.com/ktorio/ktor-documentation/tree/main/codeSnippets/snippets/session-cookie-client">session-cookie-client</a>、
<a href="https://github.com/ktorio/ktor-documentation/tree/main/codeSnippets/snippets/session-cookie-server">session-cookie-server</a>、
<a href="https://github.com/ktorio/ktor-documentation/tree/main/codeSnippets/snippets/session-header-server">session-header-server</a>
</p>

<p>
    <b><Links href="server-native.md" summary="Ktor 支援 Kotlin/Native，可讓您在無需額外執行階段或虛擬機器的情況下執行伺服器。">Native 伺服器</Links>支援</b>：✅
</p>

</tldr>

<link-summary>
Sessions 外掛程式提供了一種在不同 HTTP 請求之間持久化資料的機制。
</link-summary>

[%plugin_name%](https://api.ktor.io/ktor-server-sessions/io.ktor.server.sessions/-sessions.html) 外掛程式提供了一種在不同 HTTP 請求之間持久化資料的機制。常見的使用案例包括儲存已登入使用者的 ID、購物車內容，或在用戶端保留使用者偏好設定。在 Ktor 中，您可以透過 Cookie 或自訂標頭來實作工作階段、選擇將工作階段資料儲存在伺服器端還是傳遞至用戶端、對工作階段資料進行簽章與加密等。

在本篇內容中，我們將介紹如何安裝 `%plugin_name%` 外掛程式、進行設定，以及如何在[路由處理常式](server-routing.md#define_route)中存取工作階段資料。

## 新增相依性 {id="add_dependencies"}
若要啟用對工作階段的支援，您需要在建置指令碼中引入 `%artifact_name%` 構件：

<Tabs group="languages">
    <TabItem title="Gradle (Kotlin)" group-key="kotlin">
        <code-block lang="Kotlin" code="            implementation(%ktor_version_catalog_name%)"/>
        <note>
            上述程式碼片段使用 <a href="server-dependencies.topic#using-version-catalog">
            Ktor 版本目錄 (Version Catalog)</a> 來指定 Ktor 相依性。
        </note>
    </TabItem>
    <TabItem title="Gradle (Groovy)" group-key="groovy">
        <code-block lang="Groovy" code="            implementation %ktor_version_catalog_name%"/>
        <note>
            上述程式碼片段使用 <a href="server-dependencies.topic#using-version-catalog">
            Ktor 版本目錄 (Version Catalog)</a> 來指定 Ktor 相依性。
        </note>
    </TabItem>
    <TabItem title="Maven" group-key="maven">
        <code-block lang="XML" code="            &lt;dependency&gt;&#10;                &lt;groupId&gt;io.ktor&lt;/groupId&gt;&#10;                &lt;artifactId&gt;%artifact_name%-jvm&lt;/artifactId&gt;&#10;                &lt;version&gt;${ktor_version}&lt;/version&gt;&#10;            &lt;/dependency&gt;"/>
    </TabItem>
</Tabs>

## 安裝 Sessions {id="install_plugin"}

<p>
    若要將 <code>%plugin_name%</code> 外掛程式<a href="server-plugins.md#install">安裝</a>至應用程式中，
    請在指定的 <Links href="server-modules.md" summary="模組允許您透過分組路由來組織應用程式結構。">模組</Links>中將其傳遞給 <code>install</code> 函式。
    以下範例示範如何安裝 <code>%plugin_name%</code>：
</p>
<list>
    <li>
        在 <code>embeddedServer()</code> 函式呼叫中。
    </li>
    <li>
        在 <code>Application</code> 類別明確定義的 <code>module()</code> 擴充函式中。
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
    <code>%plugin_name%</code> 外掛程式也可以<a href="server-plugins.md#install-route">安裝至特定路由</a>。
    如果您需要為不同的應用程式資源套用不同的 <code>%plugin_name%</code> 設定，這將非常有用。
</p>

## 工作階段設定概觀 {id="configuration_overview"}
若要設定 `%plugin_name%` 外掛程式，您需要執行以下步驟：
1. *[建立資料類別](#data_class)*：在設定工作階段之前，您需要建立一個用於儲存工作階段資料的[資料類別 (data class)](https://kotlinlang.org/docs/data-classes.html)。
2. *[選擇伺服器與用戶端之間傳遞資料的方式](#cookie_header)*：使用 Cookie 或自訂標頭。Cookie 較適合單純的 HTML 應用程式，而自訂標頭則主要用於 API。
3. *[選擇儲存工作階段有效負載的位置](#client_server)*：在用戶端或伺服器端。您可以透過 Cookie/標頭值將序列化的工作階段資料傳遞給用戶端，或者將有效負載儲存在伺服器端並僅傳遞工作階段識別項。

   如果您想將工作階段有效負載儲存在伺服器上，您可以*[選擇儲存方式](#storages)*：儲存在伺服器記憶體中或資料夾中。您也可以實作自訂儲存機制來保存工作階段資料。
4. *[保護工作階段資料](#protect_session)*：若要保護傳遞給用戶端的機密工作階段資料，您需要對工作階段的有效負載進行簽章和加密。

設定完 `%plugin_name%` 後，您便可以在[路由處理常式](server-routing.md#define_route)內部[取得與設定工作階段資料](#use_sessions)。

## 建立資料類別 {id="data_class"}

在設定工作階段之前，您需要建立一個用於儲存工作階段資料的[資料類別](https://kotlinlang.org/docs/data-classes.html)。
例如，下方的 `UserSession` 類別將用於儲存工作階段識別碼 (ID) 以及頁面瀏覽次數：

```kotlin
@Serializable
data class UserSession(val id: String, val count: Int)
```

如果您打算使用多個工作階段，則需要建立多個資料類別。

## 傳遞工作階段資料：Cookie 與標頭 {id="cookie_header"}

### Cookie {id="cookie"}
若要使用 Cookie 傳遞工作階段資料，請在 `install(Sessions)` 區塊內呼叫帶有指定名稱與資料類別的 `cookie` 函式：
```kotlin
install(Sessions) {
    cookie<UserSession>("user_session")
}
```
在上述範例中，工作階段資料將透過加入至 `Set-Cookie` 標頭的 `user_session` 屬性傳遞給用戶端。您可以透過在 `cookie` 區塊內部傳入設定來調整其他 Cookie 屬性。例如，下方的程式碼片段展示了如何指定 Cookie 的路徑與到期時間：

```kotlin
install(Sessions) {
    cookie<UserSession>("user_session") {
        cookie.path = "/"
        cookie.maxAgeInSeconds = 10
    }
}
```

如果所需的屬性沒有明確公開，請使用 `extensions` 屬性。例如，您可以透過以下方式傳遞 `SameSite` 屬性：
```kotlin
install(Sessions) {
    cookie<UserSession>("user_session") {
        cookie.extensions["SameSite"] = "lax"
    }
}
```
若要進一步了解可用的設定項目，請參閱 [CookieConfiguration](https://api.ktor.io/ktor-server-sessions/io.ktor.server.sessions/-cookie-configuration/index.html)。

> 在將應用程式[部署](server-deployment.md)至正式環境之前，請確保將 `secure` 屬性設定為 `true`。這將強制僅透過[安全連線](server-ssl.md)傳輸 Cookie，以防止工作階段資料受到 HTTPS 降級攻擊。
>
{type="warning"}

### 標頭 {id="header"}
若要使用自訂標頭傳遞工作階段資料，請在 `install(Sessions)` 區塊內呼叫帶有指定名稱與資料類別的 `header` 函式：

```kotlin
install(Sessions) {
    header<CartSession>("cart_session")
}
```

在上述範例中，工作階段資料將透過 `cart_session` 自訂標頭傳遞給用戶端。
在用戶端，您需要在每個請求中附加此標頭以取得工作階段資料。

> 如果您使用 [CORS](server-cors.md) 外掛程式來處理跨來源請求，請將您的自訂標頭新增至 `CORS` 設定中，如下所示：
> ```kotlin
> install(CORS) {
>     allowHeader("cart_session")
>     exposeHeader("cart_session")
> }
> ```

### 僅在修改時傳送工作階段資料 {id="send_only_if_modified"}

預設情況下，即使工作階段資料沒有變更，Ktor 也會在每個回應中傳送工作階段資料。

若要僅在工作階段資料遭到修改時才傳送，請在工作階段設定中啟用 `sendOnlyIfModified` 旗標：

```kotlin
install(Sessions) {
    cookie<MySession>("SESSION") {
        sendOnlyIfModified = true
    }
}
```

此選項適用於基於 [Cookie](#cookie) 與基於[標頭](#header)的工作階段。

## 儲存工作階段有效負載：用戶端與伺服器 {id="client_server"}

在 Ktor 中，您可以透過兩種方式管理工作階段資料：
- _在用戶端與伺服器之間傳遞工作階段資料_。
   
  如果僅將工作階段名稱傳遞給 [cookie 或 header](#cookie_header) 函式，工作階段資料將會在用戶端與伺服器之間來回傳遞。在這種情況下，您需要對工作階段的有效負載進行[簽章與加密](#protect_session)，以保護傳遞給用戶端的機密工作階段資料。
- _在伺服器上儲存工作階段資料，並僅在用戶端與伺服器之間傳遞工作階段 ID_。
   
  在這種情況下，您可以選擇在伺服器端[儲存有效負載的位置](#storages)。例如，您可以將工作階段資料儲存在記憶體中、指定的資料夾中，或者實作您自己的自訂儲存機制。

## 在伺服器上儲存工作階段有效負載 {id="storages"}

Ktor 允許您在[伺服器端](#client_server)儲存工作階段資料，並且僅在伺服器與用戶端之間傳遞工作階段 ID。在此情況下，您可以選擇在伺服器上保存有效負載的位置。

### 記憶體內儲存 {id="in_memory_storage"}
[SessionStorageMemory](https://api.ktor.io/ktor-server-sessions/io.ktor.server.sessions/-session-storage-memory/index.html) 允許將工作階段的內容儲存在記憶體中。此儲存空間會在伺服器執行期間保留資料，並在伺服器停止後捨棄資訊。例如，您可以將 Cookie 儲存在伺服器記憶體中，如下所示：

```kotlin
cookie<CartSession>("cart_session", SessionStorageMemory()) {
}
```

您可以在此處找到完整範例：[session-cookie-server](https://github.com/ktorio/ktor-documentation/tree/main/codeSnippets/snippets/session-cookie-server)。

> 請注意，`SessionStorageMemory` 僅供開發階段使用。

### 目錄儲存 {id="directory_storage"}

[directorySessionStorage](https://api.ktor.io/ktor-server-sessions/io.ktor.server.sessions/directory-session-storage.html) 可用於將工作階段資料儲存在指定目錄下的檔案中。例如，若要將工作階段資料儲存在 `build/.sessions` 目錄下的檔案中，請透過以下方式建立 `directorySessionStorage`：
```kotlin
header<CartSession>("cart_session", directorySessionStorage(File("build/.sessions"))) {
}
```

您可以在此處找到完整範例：[session-header-server](https://github.com/ktorio/ktor-documentation/tree/main/codeSnippets/snippets/session-header-server)。

### 自訂儲存 {id="custom_storage"}

Ktor 提供了 [SessionStorage](https://api.ktor.io/ktor-server-sessions/io.ktor.server.sessions/-session-storage/index.html) 介面，讓您可以實作自訂儲存機制。
```kotlin
interface SessionStorage {
    suspend fun invalidate(id: String)
    suspend fun write(id: String, value: String)
    suspend fun read(id: String): String
}
```
這三個函式都是[掛起函式 (suspending functions)](https://kotlinlang.org/docs/composing-suspending-functions.html)。您可以參考 [SessionStorageMemory](https://github.com/ktorio/ktor/blob/main/ktor-server/ktor-server-plugins/ktor-server-sessions/common/src/io/ktor/server/sessions/SessionStorageMemory.kt) 的實作方式。

## 保護工作階段資料 {id="protect_session"}

### 對工作階段資料進行簽章 {id="sign_session"}

為工作階段資料簽章可以防止工作階段內容遭到竄改，但使用者仍然可以看到這些內容。
若要為工作階段簽章，請將簽章金鑰傳入 `SessionTransportTransformerMessageAuthentication` 建構函式，並將此執行個體傳遞給 `transform` 函式：

```kotlin
install(Sessions) {
    val secretSignKey = "6819b57a326945c1968f45236589".hexToByteArray()
    cookie<CartSession>("cart_session", SessionStorageMemory()) {
        cookie.path = "/"
        transform(SessionTransportTransformerMessageAuthentication(secretSignKey))
    }
}
```

`SessionTransportTransformerMessageAuthentication` 預設使用 `HmacSHA256` 作為身分驗證演算法，此設定可以變更。

### 對工作階段資料進行簽章與加密 {id="sign_encrypt_session"}

對工作階段資料進行簽章與加密可以同時防止他人讀取與修改工作階段的內容。
若要為工作階段進行簽章與加密，請將加密/簽章金鑰傳入 `SessionTransportTransformerEncrypt` 建構函式，並將此執行個體傳遞給 `transform` 函式：

```kotlin
install(Sessions) {
    val secretEncryptKey = "00112233445566778899aabbccddeeff".hexToByteArray()
    val secretSignKey = "6819b57a326945c1968f45236589".hexToByteArray()
    cookie<UserSession>("user_session") {
        cookie.path = "/"
        cookie.maxAgeInSeconds = 10
        transform(SessionTransportTransformerEncrypt(secretEncryptKey, secretSignKey))
    }
}
```

> 請注意，Ktor `3.0.0` 版本中[更新了加密方法](migrating-3.md#session-encryption-method-update)。如果您是從較早版本進行遷移，請使用 `SessionTransportTransformerEncrypt` 建構函式中的 `backwardCompatibleRead` 屬性，以確保與現有工作階段相容。
>
{style="note"}

預設情況下，`SessionTransportTransformerEncrypt` 使用 `AES` 與 `HmacSHA256` 演算法，此設定可以變更。

> 請注意，簽章/加密金鑰不應直接寫在程式碼中。您可以在[設定檔](server-configuration-file.topic#configuration-file-overview)中使用自訂群組來儲存簽章/加密金鑰，並使用[環境變數](server-configuration-file.topic#environment-variables)對其進行初始化。
>
{type="warning"}

## 取得與設定工作階段內容 {id="use_sessions"}
若要為特定[路由](server-routing.md)設定工作階段內容，請使用 `call.sessions` 屬性。`set` 方法可讓您建立新的工作階段執行個體：

```kotlin
get("/login") {
    call.sessions.set(UserSession(id = "123abc", count = 0))
    call.respondRedirect("/user")
}
```

若要取得工作階段內容，您可以呼叫 `get` 並將其中一個已註冊的工作階段型別作為型別參數傳入：

```kotlin
get("/user") {
    val userSession = call.sessions.get<UserSession>()
    if (userSession != null) {
}
```

若要修改工作階段（例如增加計數器），您需要呼叫資料類別的 `copy` 方法：

```kotlin
get("/user") {
    val userSession = call.sessions.get<UserSession>()
    if (userSession != null) {
        call.sessions.set(userSession.copy(count = userSession.count + 1))
        call.respondText("Session ID is ${userSession.id}. Reload count is ${userSession.count}.")
    } else {
        call.respondText("Session doesn't exist or is expired.")
    }
}
```

當您因任何原因需要清除工作階段時（例如使用者登出），請呼叫 `clear` 函式：

```kotlin
get("/logout") {
    call.sessions.clear<UserSession>()
    call.respondRedirect("/user")
}
```

您可以在此處找到完整範例：[session-cookie-client](https://github.com/ktorio/ktor-documentation/tree/main/codeSnippets/snippets/session-cookie-client)。

## 延遲工作階段檢索 {id="deferred-session-retrieval"}

預設情況下，對於每個包含工作階段的請求，無論該路由是否實際需要，Ktor 都會嘗試從儲存空間中讀取工作階段。這種行為可能會造成不必要的額外開銷——特別是在使用自訂工作階段儲存機制的應用程式中。

您可以透過啟用 `io.ktor.server.sessions.deferred` 系統屬性來延遲載入工作階段：

```kotlin
System.setProperty("io.ktor.server.sessions.deferred", "true")
```

## 範例 {id="examples"}

下方的可執行範例示範了如何使用 `%plugin_name%` 外掛程式：

- [session-cookie-client](https://github.com/ktorio/ktor-documentation/tree/main/codeSnippets/snippets/session-cookie-client) 展示了如何使用 [Cookie](#cookie) 將[已簽章且已加密](#sign_encrypt_session)的工作階段有效負載傳遞給[用戶端](#client_server)。
- [session-cookie-server](https://github.com/ktorio/ktor-documentation/tree/main/codeSnippets/snippets/session-cookie-server) 展示了如何將工作階段有效負載保存在[伺服器記憶體](#in_memory_storage)中，並使用 [Cookie](#cookie) 將[已簽章](#sign_session)的工作階段 ID 傳遞給用戶端。
- [session-header-server](https://github.com/ktorio/ktor-documentation/tree/main/codeSnippets/snippets/session-header-server) 展示了如何將工作階段有效負載保存在伺服器的[目錄儲存空間](#directory_storage)中，並使用[自訂標頭](#header)將[已簽章](#sign_session)的工作階段 ID 傳遞給用戶端。