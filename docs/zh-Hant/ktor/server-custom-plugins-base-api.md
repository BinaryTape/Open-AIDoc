[//]: # (title: 自訂外掛程式 - Base API)

<show-structure for="chapter" depth="2"/>

<tldr>
<var name="example_name" value="custom-plugin-base-api"/>

<p>
    <b>程式碼範例</b>：
    <a href="https://github.com/ktorio/ktor-documentation/tree/main/codeSnippets/snippets/%example_name%">
        %example_name%
    </a>
</p>

</tldr>

Ktor 提供了用於開發自訂[外掛程式](server-plugins.md)的 Base API，以在多個應用程式之間實作可重複使用的功能。

Base API 讓你可以攔截不同的[管線](#pipelines)階段，並在請求與回應處理中新增自訂邏輯。例如，你可以攔截 `Monitoring` 階段來記錄傳入的請求或收集指標。

## 建立外掛程式 {id="create"}

若要使用 Base API 建立自訂外掛程式：

1. 建立外掛程式類別，並[宣告 companion object](#create-companion) 以實作外掛程式介面。
2. 在 companion object 中[實作](#implement) `key` 屬性與 `install()` 函式。
3. 提供[外掛程式配置](#plugin-configuration)。
4. 透過攔截所需的管線階段來[處理呼叫](#call-handling)。
5. [安裝外掛程式](#install)。

### 建立 companion object {id="create-companion"}

自訂外掛程式的類別必須具有實作下列其中一個介面的 companion object：

* 用於應用程式層級外掛程式的 [`BaseApplicationPlugin`](https://api.ktor.io/ktor-server-core/io.ktor.server.application/-base-application-plugin/index.html)。
* 用於[安裝在特定路由上](server-plugins.md#install-route)的外掛程式的 [`BaseRouteScopedPlugin`](https://api.ktor.io/ktor-server-core/io.ktor.server.application/-base-route-scoped-plugin/index.html)。

`BaseApplicationPlugin` 介面接受以下型別參數：

* 外掛程式支援的管線型別。
* 外掛程式的[配置型別](#plugin-configuration)。
* 外掛程式執行個體型別。

```kotlin
class CustomHeader() {
    companion object Plugin : BaseApplicationPlugin<ApplicationCallPipeline, Configuration, CustomHeader> {
        // ...
    }
}
```

### 實作 'key' 屬性與 'install()' 函式 {id="implement"}

實作 `BaseApplicationPlugin` 的 companion object 必須定義以下內容：

* `key` 屬性用於識別外掛程式。Ktor 會將外掛程式執行個體儲存在應用程式的屬性中，並使用此鍵來存取外掛程式執行個體。
* `install()` 函式用於配置外掛程式。在此函式中，攔截所需的管線階段並傳回外掛程式執行個體。[處理呼叫](#call-handling)小節展示了如何攔截管線階段。

```kotlin
class CustomHeader() {
    companion object Plugin : BaseApplicationPlugin<ApplicationCallPipeline, Configuration, CustomHeader> {
        override val key = AttributeKey<CustomHeader>("CustomHeader")
        override fun install(pipeline: ApplicationCallPipeline, configure: Configuration.() -> Unit): CustomHeader {
            val plugin = CustomHeader()
            // Intercept a pipeline ...
            return plugin
        }
    }
}
```

### 處理呼叫 {id="call-handling"}

在自訂外掛程式中，你可以透過攔截[現有的管線階段](#pipelines)或新定義的階段來處理請求與回應。例如，[Authentication](server-auth.md) 外掛程式會在預設管線中新增 `Authenticate` 與 `Challenge` 自訂階段。

攔截特定階段可讓你在呼叫處理的特定階段中進行存取：

* `ApplicationCallPipeline.Monitoring`：將此階段用於請求記錄、指標、追蹤以及類似的監控任務。
* `ApplicationCallPipeline.Plugins`：使用此階段來處理呼叫或修改回應參數，例如附加自訂標頭。
* `ApplicationReceivePipeline.Transform` 與 `ApplicationSendPipeline.Transform`：使用這些階段來存取並[轉換](#transform)從用戶端接收或傳送至用戶端的資料。

下列範例攔截了 `ApplicationCallPipeline.Plugins` 階段，並在每個回應中附加自訂標頭：

```kotlin
class CustomHeader() {
    companion object Plugin : BaseApplicationPlugin<ApplicationCallPipeline, Configuration, CustomHeader> {
        override val key = AttributeKey<CustomHeader>("CustomHeader")
        override fun install(pipeline: ApplicationCallPipeline, configure: Configuration.() -> Unit): CustomHeader {
            val plugin = CustomHeader()
            pipeline.intercept(ApplicationCallPipeline.Plugins) {
                call.response.header("X-Custom-Header", "Hello, world!")
            }
            return plugin
        }
    }
}
```

在此範例中，標頭名稱與值是硬編碼的。為了讓外掛程式可重複使用，請[提供配置](#plugin-configuration)，讓使用者可以指定標頭名稱與值。

> 自訂外掛程式可以在不同的處理常式之間共享與呼叫關聯的值。若要了解更多，請參閱[共享呼叫狀態](server-custom-plugins.md#call-state)。
>
{style="tip"}

### 提供外掛程式配置 {id="plugin-configuration"}

[上一節](#call-handling)展示了如何建立一個在每個回應附加預定義自訂標頭的外掛程式。為了使此外掛程式可重複使用，請定義一個配置，讓使用者可以指定標頭名稱與值。

首先，在外掛程式類別中定義一個配置類別：

```kotlin
class Configuration {
    var headerName = "Custom-Header-Name"
    var headerValue = "Default value"
}
```

你可以在外掛程式安裝期間更新外掛程式配置屬性。如果外掛程式在攔截器中使用這些值，請將它們儲存在 `install()` 函式內的區域變數中：

```kotlin
class CustomHeader(configuration: Configuration) {
    private val name = configuration.headerName
    private val value = configuration.headerValue

    class Configuration {
        var headerName = "Custom-Header-Name"
        var headerValue = "Default value"
    }
}
```

然後，在 `install()` 函式中讀取該配置並使用其屬性：

```kotlin
class CustomHeader(configuration: Configuration) {
    private val name = configuration.headerName
    private val value = configuration.headerValue

    class Configuration {
        var headerName = "Custom-Header-Name"
        var headerValue = "Default value"
    }

    companion object Plugin : BaseApplicationPlugin<ApplicationCallPipeline, Configuration, CustomHeader> {
        override val key = AttributeKey<CustomHeader>("CustomHeader")
        override fun install(pipeline: ApplicationCallPipeline, configure: Configuration.() -> Unit): CustomHeader {
            val configuration = Configuration().apply(configure)
            val plugin = CustomHeader(configuration)
            pipeline.intercept(ApplicationCallPipeline.Plugins) {
                call.response.header(plugin.name, plugin.value)
            }
            return plugin
        }
    }
}
```

### 安裝外掛程式 {id="install"}

若要將自訂外掛程式[安裝](server-plugins.md#install)至你的應用程式，請呼叫 `Application.install()` 函式並傳入所需的[配置](#plugin-configuration)參數：

```kotlin
install(CustomHeader) {
    headerName = "X-Custom-Header"
    headerValue = "Hello, world!"
}
```

## 範例 {id="examples"}

以下範例展示了使用 Base API 建置的數個自訂外掛程式。

> 如需完整且可執行的專案，請參閱 [custom-plugin-base-api](https://github.com/ktorio/ktor-documentation/blob/%ktor_version%/codeSnippets/snippets/custom-plugin-base-api)。
>
{style="tip"}

### 請求記錄 {id="request-logging"}

下列範例建立了一個記錄傳入請求的自訂外掛程式：

```kotlin
package com.example.plugins

import io.ktor.serialization.*
import io.ktor.server.application.*
import io.ktor.server.plugins.*
import io.ktor.util.*

class RequestLogging {
    companion object Plugin : BaseApplicationPlugin<ApplicationCallPipeline, Configuration, RequestLogging> {
        override val key = AttributeKey<RequestLogging>("RequestLogging")
        override fun install(pipeline: ApplicationCallPipeline, configure: Configuration.() -> Unit): RequestLogging {
            val plugin = RequestLogging()
            pipeline.intercept(ApplicationCallPipeline.Monitoring) {
                call.request.origin.apply {
                    println("Request URL: $scheme://$localHost:$localPort$uri")
                }
            }
            return plugin
        }
    }
}

```

### 自訂標頭 {id="custom-header"}

下列範例建立了一個在每個回應附加自訂標頭的外掛程式：

```kotlin
package com.example.plugins

import io.ktor.server.application.*
import io.ktor.server.response.*
import io.ktor.util.*

class CustomHeader(configuration: Configuration) {
    private val name = configuration.headerName
    private val value = configuration.headerValue

    class Configuration {
        var headerName = "Custom-Header-Name"
        var headerValue = "Default value"
    }

    companion object Plugin : BaseApplicationPlugin<ApplicationCallPipeline, Configuration, CustomHeader> {
        override val key = AttributeKey<CustomHeader>("CustomHeader")
        override fun install(pipeline: ApplicationCallPipeline, configure: Configuration.() -> Unit): CustomHeader {
            val configuration = Configuration().apply(configure)
            val plugin = CustomHeader(configuration)
            pipeline.intercept(ApplicationCallPipeline.Plugins) {
                call.response.header(plugin.name, plugin.value)
            }
            return plugin
        }
    }
}

```

### 主體轉換 {id="transform"}

下列範例建立了一個轉換請求與回應主體的外掛程式：

```kotlin
package com.example.plugins

import io.ktor.serialization.*
import io.ktor.server.application.*
import io.ktor.server.request.*
import io.ktor.server.response.*
import io.ktor.util.*
import io.ktor.utils.io.*

class DataTransformation {
    companion object Plugin : BaseApplicationPlugin<ApplicationCallPipeline, Configuration, DataTransformation> {
        override val key = AttributeKey<DataTransformation>("DataTransformation")
        override fun install(pipeline: ApplicationCallPipeline, configure: Configuration.() -> Unit): DataTransformation {
            val plugin = DataTransformation()
            pipeline.receivePipeline.intercept(ApplicationReceivePipeline.Transform) { data ->
                val newValue = (data as ByteReadChannel).readLine()?.toInt()?.plus(1)
                if (newValue != null) {
                    proceedWith(newValue)
                }
            }
            pipeline.sendPipeline.intercept(ApplicationSendPipeline.Transform) { data ->
                if (subject is Int) {
                    val newValue = data.toString().toInt() + 1
                    proceedWith(newValue.toString())
                }
            }
            return plugin
        }
    }
}

```

## 管線 {id="pipelines"}

Ktor 中的 [`Pipeline`](https://api.ktor.io/ktor-utils/io.ktor.util.pipeline/-pipeline/index.html) 是攔截器的集合，分為一個或多個有序階段。每個攔截器都可以在請求處理繼續之前和之後執行自訂邏輯。

[`ApplicationCallPipeline`](https://api.ktor.io/ktor-server-core/io.ktor.server.application/-application-call-pipeline/index.html) 負責執行應用程式呼叫。它定義了以下階段：

* `Setup`：準備呼叫及其屬性以進行處理。
* `Monitoring`：追蹤呼叫。將此階段用於請求記錄、指標、錯誤處理及類似任務。
* `Plugins`：處理呼叫。大多數外掛程式會攔截此階段。
* `Call`：完成呼叫。
* `Fallback`：處理未被較早階段處理的呼叫。

## 管線階段與新 API 處理常式的對應 {id="mapping"}

你可以使用簡化的[自訂外掛程式 API](server-custom-plugins.md) 來建立自訂外掛程式。在大多數情況下，此 API 不需要直接了解 Ktor 內部概念（例如管線和階段）。相反地，它為[請求與回應處理](server-custom-plugins.md#call-handling)的不同階段提供了如 `onCall()`、`onCallReceive()` 和 `onCallRespond()` 等處理常式。

下表顯示了 Base API 管線階段如何對應到簡化的 API 處理常式：

| Base API                               | New API                                                             |
|----------------------------------------|---------------------------------------------------------------------|
| before `ApplicationCallPipeline.Setup` | [`on(CallFailed)`](server-custom-plugins.md#other)                  |
| `ApplicationCallPipeline.Setup`        | [`on(CallSetup)`](server-custom-plugins.md#other)                   |
| `ApplicationCallPipeline.Plugins`      | [`onCall()`](server-custom-plugins.md#on-call)                      |
| `ApplicationCallPipeline.Call`         | [`onCallValidators()`](server-custom-plugins.md#on-call-validators) |
| `ApplicationReceivePipeline.Transform` | [`onCallReceive()`](server-custom-plugins.md#on-call-receive)       |
| `ApplicationSendPipeline.Transform`    | [`onCallRespond()`](server-custom-plugins.md#on-call-respond)       |
| `ApplicationSendPipeline.After`        | [`on(ResponseBodyReadyForSend)`](server-custom-plugins.md#other)    |
| `ApplicationSendPipeline.Engine`       | [`on(ResponseSent)`](server-custom-plugins.md#other)                |
| after `Authentication.ChallengePhase`  | [`on(AuthenticationChecked)`](server-custom-plugins.md#other)       |