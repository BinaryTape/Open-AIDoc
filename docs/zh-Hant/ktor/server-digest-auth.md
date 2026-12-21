[//]: # (title: Ktor Server 中的 Digest 驗證)

<show-structure for="chapter" depth="2"/>

<var name="artifact_name" value="ktor-server-auth"/>
<var name="ktor_version_catalog_name" value="ktorLibs.server.auth"/>

<tldr>
<p>
<b>必要相依性</b>：<code>io.ktor:%artifact_name%</code>
</p>
<var name="example_name" value="auth-digest"/>

<p>
    <b>程式碼範例</b>：
    <a href="https://github.com/ktorio/ktor-documentation/tree/main/codeSnippets/snippets/%example_name%">
        %example_name%
    </a>
</p>

<p>
    <b><Links href="server-native.md" summary="Ktor 支援 Kotlin/Native，可讓您在無需額外執行階段或虛擬機器的情況下執行伺服器。">原生伺服器</Links>支援</b>：✖️
</p>

</tldr>

Digest 驗證機制是用於存取控制與驗證的 [HTTP 架構](https://developer.mozilla.org/en-US/docs/Web/HTTP/Authentication)的一部分。在此機制中，使用者名稱與密碼在透過網路傳送之前，會先經過雜湊函式處理。

Ktor 支援 [RFC 7616](https://datatracker.ietf.org/doc/html/rfc7616)（HTTP 摘要存取驗證），該規格透過現代安全性功能強化了較舊的 RFC 2617，包含更強大的雜湊演算法、保護品質（QoP）選項，以及針對隱私保護的使用者名稱雜湊功能。

Ktor 允許您使用 Digest 驗證來登入使用者並保護特定[路由](server-routing.md)。您可以在 [Ktor Server 中的驗證與授權](server-auth.md)章節取得關於 Ktor 驗證的一般資訊。

> 由於密碼絕不會以純文字形式傳送，Digest 驗證提供了比 [Basic 驗證](server-basic-auth.md)更強的安全性。然而，在正式環境中仍建議使用 [HTTPS/TLS](server-ssl.md)，以增強傳輸層的安全性。

## 新增相依性 {id="add_dependencies"}

若要啟用 `digest` 驗證，您需要在建置指令碼中包含 `%artifact_name%` 產物：

<Tabs group="languages">
    <TabItem title="Gradle (Kotlin)" group-key="kotlin">
        <code-block lang="Kotlin" code="            implementation(%ktor_version_catalog_name%)"/>
        <note>
            上述程式碼片段使用 <a href="server-dependencies.topic#using-version-catalog">
            Ktor 版本目錄 (version catalog)</a> 來指定 Ktor 相依性。
        </note>
    </TabItem>
    <TabItem title="Gradle (Groovy)" group-key="groovy">
        <code-block lang="Groovy" code="            implementation %ktor_version_catalog_name%"/>
        <note>
            上述程式碼片段使用 <a href="server-dependencies.topic#using-version-catalog">
            Ktor 版本目錄 (version catalog)</a> 來指定 Ktor 相依性。
        </note>
    </TabItem>
    <TabItem title="Maven" group-key="maven">
        <code-block lang="XML" code="            &lt;dependency&gt;&#10;                &lt;groupId&gt;io.ktor&lt;/groupId&gt;&#10;                &lt;artifactId&gt;%artifact_name%-jvm&lt;/artifactId&gt;&#10;                &lt;version&gt;${ktor_version}&lt;/version&gt;&#10;            &lt;/dependency&gt;"/>
    </TabItem>
</Tabs>

## Digest 驗證流程 {id="flow"}

Digest 驗證流程如下：

1. 用戶端向伺服器應用程式中的特定[路由](server-routing.md)發出不帶 `Authorization` 標頭的請求。
2. 伺服器向用戶端回應 `401`（Unauthorized）回應狀態，並使用 `WWW-Authenticate` 回應標頭提供資訊，指出該路由受 Digest 驗證機制保護。典型的 `WWW-Authenticate` 標頭如下所示：

   ```
   WWW-Authenticate: Digest
           realm="Access to the '/' path",
           nonce="e4549c0548886bc2",
           algorithm=SHA-512-256,
           qop="auth"
   ```
   {style="block"}

   在 Ktor 中，您可以在[設定](#configure-provider) `digest` 驗證提供者時指定 realm、支援的演算法、保護品質，以及產生 nonce 值的方式。

3. 通常用戶端會顯示登入對話方塊供使用者輸入憑據。接著，用戶端發出帶有下列 `Authorization` 標頭的請求：

   ```
   Authorization: Digest username="jetbrains",
           realm="Access to the '/' path",
           nonce="e4549c0548886bc2",
           uri="/",
           algorithm=SHA-512-256,
           qop=auth,
           nc=00000001,
           cnonce="0a4f113b",
           response="6629fae49393a05397450978507c4ef1"
   ```
   {style="block"}

   `response` 值透過以下方式產生：

    * `HA1 = H(username:realm:password)`，其中 `H` 為所設定的雜湊演算法（例如 SHA-512-256）
   > 此部分[儲存於](#digest-table)伺服器端，Ktor 可用其來驗證使用者憑據。

    * `HA2 = H(method:digestURI)`（適用於 `qop=auth`）或 `HA2 = H(method:digestURI:H(entityBody))`（適用於 `qop=auth-int`）

    * `response = H(HA1:nonce:nc:cnonce:qop:HA2)`

4. 伺服器[驗證](#configure-provider)用戶端傳送的憑據並回應所請求的內容。在啟用 QoP 且驗證成功的情況下，伺服器還會回傳 `Authentication-Info` 標頭以進行相互驗證。

## 安裝 Digest 驗證 {id="install"}

若要安裝 `digest` 驗證提供者，請在 `install` 區塊內呼叫 [digest](https://api.ktor.io/ktor-server-auth/io.ktor.server.auth/digest.html) 函式：

```kotlin
import io.ktor.server.application.*
import io.ktor.server.auth.*
// ...
install(Authentication) {
    digest {
        // 設定 digest 驗證
    }
}
```

您可以選擇指定一個[提供者名稱](server-auth.md#provider-name)，用於[驗證指定路由](#authenticate-route)。

## 設定 Digest 驗證 {id="configure"}

若要對如何在 Ktor 中設定不同的驗證提供者有整體認識，請參閱[設定驗證](server-auth.md#configure)。在本節中，我們將介紹 `digest` 驗證提供者的特定配置細節。

### 步驟 1：選擇雜湊演算法 {id="choose-algorithms"}

Ktor 支援多種用於 Digest 驗證的雜湊演算法。您可以透過 `algorithms` 屬性來設定伺服器接受哪些演算法：

| 演算法           | 常數                               | 安全性等級      | 說明                                            |
|------------------|------------------------------------|-----------------|-------------------------------------------------|
| SHA-512-256      | `DigestAlgorithm.SHA_512_256`      | **推薦**        | 最高安全性，建議用於全新實作                    |
| SHA-512-256-sess | `DigestAlgorithm.SHA_512_256_SESS` | **推薦**        | 工作階段變體 - HA1 中包含用戶端 nonce           |
| SHA-256          | `DigestAlgorithm.SHA_256`          | 良好            | 建議用於正式環境的最低標準                      |
| SHA-256-sess     | `DigestAlgorithm.SHA_256_SESS`     | 良好            | 工作階段變體 - HA1 中包含用戶端 nonce           |
| MD5              | `DigestAlgorithm.MD5`              | **已棄用**      | 僅供回溯相容使用                                |
| MD5-sess         | `DigestAlgorithm.MD5_SESS`         | **已棄用**      | 工作階段變體 - 僅供舊版相容使用                 |

```kotlin
install(Authentication) {
    digest("auth-digest") {
        realm = "Access to the '/' path"
        algorithms = listOf(
            DigestAlgorithm.SHA_512_256,
            DigestAlgorithm.MD5
        )
        // ...
    }
}
```

當設定了多個演算法時，伺服器會傳送多個 `WWW-Authenticate` 標頭，允許用戶端選擇其所支援的最強演算法。

> 預設演算法為 `SHA-512-256` 和 `MD5`（用於與較舊的用戶端保持回溯相容）。

#### 工作階段演算法（-sess 變體） {id="sess-algorithms"}

`-sess` 演算法變體（例如 `SHA-512-256-sess`、`SHA-256-sess`、`MD5-sess`）修改了計算 `HA1` 雜湊的方式。工作階段演算法不會只儲存 `H(username:realm:password)`，而是計算 `H(H(username:realm:password):nonce:cnonce)`，其中 `cnonce` 為用戶端提供的 nonce。

**優點：**

- 工作階段專屬的雜湊可防止預先計算的字典式攻擊
- 單一工作階段的雜湊外洩不會洩漏密碼，也不會危及其他工作階段

**缺點：**

- 伺服器必須為每次驗證請求重新計算雜湊（無法使用預先計算的值）

對於大多數應用程式而言，標準（非工作階段）演算法已足夠，特別是與 SHA-512-256 等強雜湊函式一起使用時。

### 步驟 2：提供包含摘要的使用者資料表 {id="digest-table"}

`digest` 驗證提供者會使用摘要訊息的 `HA1` 部分來驗證使用者憑據，因此您可以提供包含使用者名稱及其對應 `HA1` 雜湊的使用者資料表。

由於不同的演算法會產生不同的雜湊值，您需要針對支援的每種演算法儲存適當的雜湊，或者根據用戶端所請求的演算法動態計算雜湊：

```kotlin
val userPasswords: Map<String, String> = mapOf(
    "jetbrains" to "foobar",
    "admin" to "password"
)

fun computeHash(
    userName: String,
    realm: String,
    password: String,
    algorithm: DigestAlgorithm
): ByteArray =
    algorithm.toDigester()
        .digest("$userName:$realm:$password".toByteArray(UTF_8))
```

### 步驟 3：設定 Digest 提供者 {id="configure-provider"}

<Tabs group="auth-dsl">
<TabItem title="Classic" group-key="classic">

`digest` 驗證提供者透過 [DigestAuthenticationProvider.Config](https://api.ktor.io/ktor-server-auth/io.ktor.server.auth/-digest-authentication-provider/-config/index.html) 類別公開其設定。在以下範例中，指定了下列設定：

* `realm` 屬性設定要在 `WWW-Authenticate` 標頭中傳遞的 realm。
* `algorithms` 屬性指定接受哪些雜湊演算法。
* `digestProvider` 函式針對指定的使用者名稱和演算法獲取摘要的 `HA1` 部分。
* （選用）`validate` 函式可讓您將憑據對應至自訂的 principal。

```kotlin
install(Authentication) {
    digest("auth-digest") {
        realm = myRealm
        // 同時支援現代 SHA-512-256
        // 與舊版 MD5 用戶端
        algorithms = listOf(
            DigestAlgorithm.SHA_512_256,
            DigestAlgorithm.MD5
        )
        digestProvider { userName, realm, algorithm ->
            // 使用請求的演算法
            // 計算 H(username:realm:password)
            userPasswords[userName]?.let { password ->
                computeHash(
                    userName, realm, password, algorithm
                )
            }
        }
        validate { credentials ->
            if (credentials.userName.isNotEmpty()) {
                CustomPrincipal(
                    credentials.userName,
                    credentials.realm
                )
            } else {
                null
            }
        }
    }
}
```

</TabItem>
<TabItem title="Type-safe" group-key="typed">

<note>
    <p>
        型別安全驗證機制 API 為實驗功能。它隨時可能被移除或變更。需要明確選擇啟用（opt-in）。如需更多詳細資訊，請參閱
        <a href="server-typed-auth.md#prerequisites">型別安全驗證文件</a>。
    </p>
</note>

`digest()` 函式會為您選擇的 principal 型別建立一個機制。此方式沒有 `install(Authentication)` 步驟：機制本身就是一個值，您可以將其傳遞給需要它的路由。

```kotlin
data class CustomPrincipal(
    val userName: String,
    val realm: String
)

val digestAuth = digest<CustomPrincipal>("auth-digest") {
    realm = myRealm
    // 同時支援現代 SHA-512-256
    // 與舊版 MD5 用戶端
    algorithms = listOf(
        DigestAlgorithm.SHA_512_256,
        DigestAlgorithm.MD5
    )
    digestProvider { userName, realm, algorithm ->
        // 使用請求的演算法
        // 計算 H(username:realm:password)
        userPasswords[userName]?.let { password ->
            computeHash(userName, realm, password, algorithm)
        }
    }
    validate { credentials ->
        if (credentials.userName.isNotEmpty()) {
            CustomPrincipal(
                credentials.userName,
                credentials.realm
            )
        } else {
            null
        }
    }
}
```

型別安全 `digest()` 函式僅在 JVM 上可用。有關完整 API，請參閱[型別安全驗證](server-typed-auth.md)。

</TabItem>
</Tabs>

`digestProvider` 函式接收三個參數：

- `userName` – 用戶端請求中的使用者名稱
- `realm` - 設定的 realm
- `algorithm` – 用戶端正在使用的雜湊演算法

您應該傳回使用指定演算法計算出的 `HA1` 雜湊，如果找不到使用者則傳回 `null`。

您也可以使用 [nonceManager](https://api.ktor.io/ktor-server-auth/io.ktor.server.auth/-digest-authentication-provider/-config/nonce-manager.html) 屬性來指定如何產生 nonce 值。

### 步驟 4：設定保護品質 {id="configure-qop"}

保護品質（QoP）決定了摘要計算中包含的內容：

- `DigestQop.AUTH` – 僅驗證（預設）。摘要包含請求方法和 URI。
- `DigestQop.AUTH_INT` – 包含完整性保護的驗證。摘要還會包含請求主體，提供防竄改保護。

```kotlin
install(Authentication) {
    digest("auth-digest") {
        realm = "Secure API"
        supportedQop = listOf(
            DigestQop.AUTH,
            DigestQop.AUTH_INT
        )
        // ...
    }
}
```

> 當使用 `auth-int` 時，請求主體會在驗證期間被取用。如果您需要在路由處理函式中存取主體，請安裝 [DoubleReceive](server-double-receive.md) 外掛程式。

### 步驟 5：保護特定資源 {id="authenticate-route"}

<Tabs group="auth-dsl">
<TabItem title="Classic" group-key="classic">

設定 `digest` 提供者後，您可以使用 **[authenticate](server-auth.md#authenticate-route)** 函式來保護應用程式中的特定資源。在驗證成功的情況下，您可以在路由處理函式內使用 `call.principal` 函式擷取已驗證的 [Principal](https://api.ktor.io/ktor-server-auth/io.ktor.server.auth/-principal/index.html)，並取得已驗證使用者的名稱。

```kotlin
routing {
    authenticate("auth-digest") {
        get("/") {
            val user = call.principal<CustomPrincipal>()
            call.respondText("Hello, ${user?.userName}!")
        }
    }
}
```

</TabItem>
<TabItem title="Type-safe" group-key="typed">

將機制傳遞給 `authenticateWith()`。在區塊內，`call.principal` 即為您的 principal 型別，且永遠不會是 `null`，因此無需進行型別轉換或 null 檢查：

```kotlin
routing {
    authenticateWith(digestAuth) {
        get("/") {
            val user = call.principal
            call.respondText("Hello, ${user.userName}!")
        }
    }
}
```

</TabItem>
</Tabs>

## 進階設定 {id="advanced"}

### 使用者雜湊支援 {id="userhash"}

RFC 7616 引入了使用者名稱雜湊（`userhash`）以保護隱私。啟用後，用戶端可以傳送雜湊後的使用者名稱版本，而非純文字使用者名稱。

若要支援使用者名稱雜湊，請設定 `userHashResolver`：

```kotlin
val users = listOf("alice", "bob", "charlie")

install(Authentication) {
    digest("auth-digest") {
        realm = "Private API"
        userHashResolver { userhash, realm, algorithm ->
            // 從雜湊找出實際的使用者名稱
            users.find { username ->
                val digester = algorithm.toDigester()
                val bytes = "$username:$realm".toByteArray()
                hex(digester.digest(bytes)) == userhash
            }
        }
        digestProvider { userName, realm, algorithm ->
            // ...
        }
    }
}
```

當設定了 `userHashResolver` 時，伺服器會在 `WWW-Authenticate` 質詢標頭中宣告 `userhash=true`。

### 嚴格 RFC 7616 模式 {id="strict-mode"}

對於沒有舊版用戶端需求的新應用程式，為了達到最高安全性，請使用 `strictRfc7616Mode()`：

```kotlin
install(Authentication) {
    digest("auth-digest") {
        realm = "Secure Zone"
        strictRfc7616Mode()
        digestProvider { userName, realm, algorithm ->
            // 在嚴格模式下演算法絕不會是 MD5
        }
    }
}
```

嚴格模式會：

- 移除 MD5 演算法（僅允許 SHA-256、SHA-512-256 及其工作階段變體）
- 強制使用 UTF-8 字元集

### UTF-8 字元集支援 {id="charset"}

`digest` 驗證提供者支援針對包含非 ASCII 字元的使用者名稱與密碼使用 UTF-8 字元集：

```kotlin
install(Authentication) {
    digest("auth-digest") {
        realm = "My App"
        charset = Charsets.UTF_8  // 此為預設值
        // ...
    }
}
```

### Authentication-Info 標頭 {id="auth-info"}

在啟用 QoP 且驗證成功的情況下，伺服器會自動傳回包含下列內容的 `Authentication-Info` 標頭：

- `rspauth` - 用於相互驗證的回應驗證值
- `nextnonce` - 供用戶端使用的下一個 nonce
- `qop`、`nc`、`cnonce` - 驗證參數的回顯

這可讓用戶端驗證伺服器的身分（相互驗證）。

## 安全性建議 {id="security"}

1. **使用 SHA-512-256 或 SHA-256** - 避免在正式環境中使用 MD5；它僅為舊版相容性而保留。

2. **使用 `strictRfc7616Mode()`** - 適用於沒有舊版用戶端需求的新應用程式。

3. **實作適當的 nonce 管理** – 在分散式環境中使用自訂的 `NonceManager` 來防止重放攻擊。

4. **考慮使用 `auth-int`** - 當請求主體的完整性對您的應用程式很重要時。

5. **啟用 `userhash`** - 以保護使用者名稱的隱私。

6. **一律使用 HTTPS** – 單靠 Digest 驗證並不會加密流量；在正式環境中請一律使用 TLS。