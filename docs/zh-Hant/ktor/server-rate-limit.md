[//]: # (title: 速率限制)

<show-structure for="chapter" depth="4"/>
<primary-label ref="server-plugin"/>

<var name="plugin_name" value="RateLimit"/>
<var name="package_name" value="io.ktor.server.plugins.ratelimit"/>
<var name="artifact_name" value="ktor-server-rate-limit"/>
<var name="ktor_version_catalog_name" value="ktorLibs.server.rateLimit"/>
<var name="plugin_api_link" value="https://api.ktor.io/ktor-server-rate-limit/io.ktor.server.plugins.ratelimit/-rate-limit.html"/>

<tldr>
<p>
<b>必要相依性</b>：<code>io.ktor:%artifact_name%</code>
</p>
<var name="example_name" value="rate-limit"/>

<p>
    <b>程式碼範例</b>：
    <a href="https://github.com/ktorio/ktor-documentation/tree/main/codeSnippets/snippets/%example_name%">
        %example_name%
    </a>
</p>

<p>
    <b><Links href="server-native.md" summary="Ktor 支援 Kotlin/Native，並允許你在沒有額外執行階段或虛擬機的情況下執行伺服器。">原生伺服器</Links> 支援</b>：✅
</p>

</tldr>

<link-summary>
%plugin_name% 可限制用戶端在一段時間內能發出的請求數量。
</link-summary>

[`%plugin_name%`](%plugin_api_link%) 外掛程式允許你限制用戶端在指定時間內可以發出的 [請求](server-requests.md) 數量。

Ktor 提供數種設定速率限制的方法：

* 將速率限制全域套用至整個應用程式，或針對特定 [資源](server-routing.md) 設定不同的限制。
* 根據 [請求鍵 (request key)](#request-key) 套用速率限制，例如 [IP 位址](#client-ip)、[API 金鑰](#api-key) 或 [存取權杖](#access-token)。

## 新增相依性 {id="add_dependencies"}

<p>
    若要使用 <code>%plugin_name%</code>，請將 <code>%artifact_name%</code> 產物新增至建置指令碼中：
</p>

<Tabs group="languages">
    <TabItem title="Gradle (Kotlin)" group-key="kotlin">
        <code-block lang="Kotlin" code="            implementation(%ktor_version_catalog_name%)"/>
        <note>
            上述程式碼片段使用 <a href="server-dependencies.topic#using-version-catalog">
            Ktor version catalog</a> 來指定 Ktor 相依性。
        </note>
    </TabItem>
    <TabItem title="Gradle (Groovy)" group-key="groovy">
        <code-block lang="Groovy" code="            implementation %ktor_version_catalog_name%"/>
        <note>
            上述程式碼片段使用 <a href="server-dependencies.topic#using-version-catalog">
            Ktor version catalog</a> 來指定 Ktor 相依性。
        </note>
    </TabItem>
    <TabItem title="Maven" group-key="maven">
        <code-block lang="XML" code="            &lt;dependency&gt;&#10;                &lt;groupId&gt;io.ktor&lt;/groupId&gt;&#10;                &lt;artifactId&gt;%artifact_name%-jvm&lt;/artifactId&gt;&#10;                &lt;version&gt;${ktor_version}&lt;/version&gt;&#10;            &lt;/dependency&gt;"/>
    </TabItem>
</Tabs>

## 安裝 %plugin_name% {id="install_plugin"}

<p>
    若要將 <code>%plugin_name%</code> 外掛程式<a href="server-plugins.md#install">安裝</a>至應用程式中，請將其傳遞給指定 <Links href="server-modules.md" summary="模組允許你透過群組化路由來建構應用程式。">模組</Links> 中的 <code>install</code> 函式。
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

## 設定 %plugin_name% {id="configure"}

### 總覽 {id="overview"}

Ktor 使用權杖桶 (token bucket) 演算法進行速率限制，其運作方式如下：
1. 建立一個具有指定容量的桶，該容量定義了可用權杖的數量。
2. 每個傳入的請求都會從桶中消耗一個權杖：
   * 如果剩餘容量足夠，伺服器會處理該請求，並在回應中包含以下標頭：
     * `X-RateLimit-Limit`：桶的容量。
     * `X-RateLimit-Remaining`：桶中剩餘的權杖數量。
     * `X-RateLimit-Reset`：以秒為單位的 UTC 時間戳記，指定桶何時會重新補充。
   * 如果容量不足，伺服器會回傳 `429 Too Many Requests` 回應以拒絕請求。該回應包含 `Retry-After` 標頭，指出用戶端在發送另一個請求前應等待的秒數。
3. 經過指定的補充週期後，桶會重新補充權杖。

### 註冊速率限制器 {id="register"}

你可以將速率限制全域套用至整個應用程式，或是為特定路由註冊速率限制器：

* 若要全域套用速率限制，請呼叫 `global()` 函式並設定速率限制器：

   ```kotlin
   install(RateLimit) {
       global {
           rateLimiter(limit = 5, refillPeriod = 60.seconds)
       }
   }
   ```

* 若要為特定路由設定速率限制，請使用 `register()` 函式註冊速率限制器：

   ```kotlin
   install(RateLimit) {
       register {
           rateLimiter(limit = 5, refillPeriod = 60.seconds)
       }
   }
   ```

上述範例顯示了 `%plugin_name%` 外掛程式所需的最基本設定。
如果使用 `register()`，你還需要將已註冊的速率限制器套用至 [特定路由](#rate-limiting-scope)。

### 設定速率限制 {id="configure-rate-limiting"}

你可以使用以下選項來設定速率限制器。

#### 為速率限制器命名 {id="name-a-rate-limiter"}

使用 `register()` 函式為速率限制器指定名稱。接著便可以將具名的速率限制器套用至 [特定路由](#rate-limiting-scope)：

```kotlin
    install(RateLimit) {
        register(RateLimitName("protected")) {
            // ...
        }
    }
```

#### 設定限制與補充週期 {id="set-the-limit-and-refill-period"}

使用 `rateLimiter()` 函式來設定桶容量與補充週期：

* `limit` 指定可用權杖的數量。
* `refillPeriod` 指定重新補充桶的頻率。

以下範例允許每分鐘最多 30 個請求：

```kotlin
register(RateLimitName("protected")) {
    rateLimiter(limit = 30, refillPeriod = 60.seconds)
}
```

#### 依鍵區分請求 {id="request-key"}

使用 `requestKey()` 函式為每個請求傳回一個鍵。具有不同鍵的請求將擁有獨立的速率限制。預設情況下，所有請求共用同一個桶。

> 請確保請求鍵具備合適的 `equals` 與 `hashCode` 實作。
> 
{style="note"}

##### 查詢參數 {id="query-parameter"}

以下範例使用 `login` [查詢參數](server-requests.md#query_parameters) 來區分不同使用者：

```kotlin
register(RateLimitName("protected")) {
    requestKey { applicationCall ->
        applicationCall.request.queryParameters["login"]!!
    }
}
```

##### 用戶端 IP 位址 {id="client-ip"}

若要對每個用戶端 IP 位址套用獨立的速率限制，請使用
[`call.request.origin.remoteHost`](https://api.ktor.io/ktor-http/io.ktor.http/-request-connection-point/remote-host.html)
作為請求鍵：

```kotlin
register(RateLimitName("per-ip")) {
    rateLimiter(limit = 5, refillPeriod = 60.seconds)
    requestKey { call ->
        call.request.origin.remoteHost
    }
}
```

如果應用程式在代理伺服器或負載平衡器之後執行，請設定 [Forwarded headers](server-forward-headers.md) 外掛程式，以便讓 `origin.remoteHost` 代表原始用戶端位址而非代理伺服器。

##### API 金鑰標頭 {id="api-key"}

若要透過標頭中傳送的 API 金鑰進行請求速率限制，請從 `requestKey()` 回傳該標頭的值：

```kotlin
register(RateLimitName("per-api-key")) {
    rateLimiter(limit = 5, refillPeriod = 60.seconds)
    requestKey { call ->
        call.request.headers["X-Api-Key"] ?: "anonymous"
    }
}
```

你也可以將此方法與 [API 金鑰驗證](server-api-key-auth.md) 結合，並使用通過驗證的 principal 作為請求鍵，而非使用原始標頭值。

##### 存取權杖或 Bearer 權杖 {id="access-token"}

若要對每個 Bearer 權杖套用獨立的速率限制，請從 `Authorization` 標頭中回傳原始權杖作為請求鍵：

```kotlin
requestKey { call ->
    call.request.authorization()?.removePrefix("Bearer ") ?: "anonymous"
}
```

當請求經過驗證時，建議優先使用 [驗證 principal](#rate-limit-authenticated-users) 作為請求鍵，以便對每個通過驗證的身分套用獨立的速率限制。

#### 對已驗證的使用者進行速率限制 {id="rate-limit-authenticated-users"}

你可以使用驗證 principal 作為請求鍵，以對每個通過驗證的使用者套用速率限制。

將 `rateLimit()` 巢狀置於 `authenticate()` 內，然後從 `requestKey()` 存取 principal：

```kotlin
install(Authentication) {
    basic("auth") { validate { UserIdPrincipal(it.name) } }
}
install(RateLimit) {
    register(RateLimitName("per-user")) {
        rateLimiter(limit = 10, refillPeriod = 60.seconds)
        requestKey { call.principal<UserIdPrincipal>()?.name ?: "anonymous" }
    }
}

routing {
    authenticate("auth") {
        rateLimit(RateLimitName("per-user")) {
            get("/api") { call.respondText("OK") }
        }
    }
}
```

#### 設定請求權重 {id="set-the-request-weight"}

使用 `requestWeight()` 函式指定每個請求消耗多少權杖。該函式會接收 application call 與請求鍵。

在以下範例中，帶有 `jetbrains` 鍵的請求會消耗一個權杖，而所有其他請求則會消耗兩個權杖：

```kotlin
register(RateLimitName("protected")) {
    requestKey { applicationCall ->
        applicationCall.request.queryParameters["login"]!!
    }
    requestWeight { applicationCall, key ->
        when (key) {
            "jetbrains" -> 1
            else -> 2
        }
    }
}
```

#### 自訂回應 {id="customize-the-response"}

使用 `modifyResponse()` 函式可在套用速率限制時自訂回應。

例如，你可以新增自訂的速率限制標頭：

```kotlin
register(RateLimitName("protected")) {
    modifyResponse { applicationCall, state ->
        applicationCall.response.header("X-RateLimit-Custom-Header", "Some value")
    }
}
```

### 定義速率限制範圍 {id="rate-limiting-scope"}

設定好速率限制器後，你可以使用 `rateLimit()` 函式將其套用至特定路由。

#### 套用預設速率限制器 {id="apply-the-default-rate-limiter"}

使用未指定名稱的 `rateLimit()` 函式來套用預設註冊的速率限制器：

```kotlin
routing {
    rateLimit {
        get("/") {
            val requestsLeft = call.response.headers["X-RateLimit-Remaining"]
            call.respondText("Welcome to the home page! $requestsLeft requests left.")
        }
    }
}
```

#### 套用具名速率限制器 {id="apply-a-named-rate-limiter"}

將 `RateLimitName` 傳遞給 `rateLimit()` 函式以套用 [具名速率限制器](#configure-rate-limiting)：

```kotlin
routing {
    rateLimit(RateLimitName("protected")) {
        get("/protected-api") {
            val requestsLeft = call.response.headers["X-RateLimit-Remaining"]
            val login = call.request.queryParameters["login"]
            call.respondText("Welcome to protected API, $login! $requestsLeft requests left.")
        }
    }
}
```

## 範例 {id="example"}

以下範例示範如何對不同路由套用不同的速率限制器。
它設定了：

* 首頁的預設速率限制器。
* 公開 API 的具名公用速率限制器。
* 使用請求鍵與權重的具名受保護速率限制器。
* 依據用戶端 IP 以及 `X-Api-Key` 標頭為鍵的具名速率限制器。
* [`StatusPages`](server-status-pages.md) 外掛程式，用以自訂因 `429 Too Many Requests` 回應而被拒絕的請求回應。

```kotlin
package com.example

import io.ktor.http.*
import io.ktor.server.application.*
import io.ktor.server.plugins.*
import io.ktor.server.plugins.ratelimit.*
import io.ktor.server.plugins.statuspages.*
import io.ktor.server.response.*
import io.ktor.server.routing.*
import kotlin.time.Duration.Companion.seconds

fun main(args: Array<String>): Unit = io.ktor.server.netty.EngineMain.main(args)

fun Application.module() {
    install(RateLimit) {
        register {
            rateLimiter(limit = 5, refillPeriod = 60.seconds)
        }
        register(RateLimitName("public")) {
            rateLimiter(limit = 10, refillPeriod = 60.seconds)
        }
        register(RateLimitName("protected")) {
            rateLimiter(limit = 30, refillPeriod = 60.seconds)
            requestKey { applicationCall ->
                applicationCall.request.queryParameters["login"]!!
            }
            requestWeight { applicationCall, key ->
                when (key) {
                    "jetbrains" -> 1
                    else -> 2
                }
            }
        }
        register(RateLimitName("per-ip")) {
            rateLimiter(limit = 5, refillPeriod = 60.seconds)
            requestKey { call ->
                call.request.origin.remoteHost
            }
        }
        register(RateLimitName("per-api-key")) {
            rateLimiter(limit = 5, refillPeriod = 60.seconds)
            requestKey { call ->
                call.request.headers["X-Api-Key"] ?: "anonymous"
            }
        }
    }
    install(StatusPages) {
        status(HttpStatusCode.TooManyRequests) { call, status ->
            val retryAfter = call.response.headers["Retry-After"]
            call.respondText(text = "429: Too many requests. Wait for $retryAfter seconds.", status = status)
        }
    }
    routing {
        rateLimit {
            get("/") {
                val requestsLeft = call.response.headers["X-RateLimit-Remaining"]
                call.respondText("Welcome to the home page! $requestsLeft requests left.")
            }
        }
        rateLimit(RateLimitName("public")) {
            get("/public-api") {
                val requestsLeft = call.response.headers["X-RateLimit-Remaining"]
                call.respondText("Welcome to public API! $requestsLeft requests left.")
            }
        }
        rateLimit(RateLimitName("protected")) {
            get("/protected-api") {
                val requestsLeft = call.response.headers["X-RateLimit-Remaining"]
                val login = call.request.queryParameters["login"]
                call.respondText("Welcome to protected API, $login! $requestsLeft requests left.")
            }
        }
        rateLimit(RateLimitName("per-ip")) {
            get("/ip-api") {
                val requestsLeft = call.response.headers["X-RateLimit-Remaining"]
                val clientHost = call.request.origin.remoteHost
                call.respondText("Welcome to IP API, $clientHost! $requestsLeft requests left.")
            }
        }
        rateLimit(RateLimitName("per-api-key")) {
            get("/keyed-api") {
                val requestsLeft = call.response.headers["X-RateLimit-Remaining"]
                val apiKey = call.request.headers["X-Api-Key"] ?: "anonymous"
                call.respondText("Welcome to keyed API, $apiKey! $requestsLeft requests left.")
            }
        }
    }
}

```

> 如需完整範例，請參閱 [rate-limit](https://github.com/ktorio/ktor-documentation/tree/main/codeSnippets/snippets/rate-limit)。
>
{style="tip"}