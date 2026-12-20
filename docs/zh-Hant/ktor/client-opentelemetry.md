[//]: # (title: 在 Ktor Client 中使用 OpenTelemetry 進行分散式追蹤)

<show-structure for="chapter" depth="2"/>
<primary-label ref="client-plugin"/>
<var name="plugin_name" value="KtorClientTelemetry"/>

<tldr>
<p>
<b>必要相依性</b>：<code>io.opentelemetry.instrumentation:opentelemetry-ktor-3.0</code>
</p>
<var name="example_name" value="opentelemetry"/>

<p>
    <b>程式碼範例</b>：
    <a href="https://github.com/ktorio/ktor-documentation/tree/main/codeSnippets/snippets/%example_name%">
        %example_name%
    </a>
</p>

</tldr>

Ktor 與 [OpenTelemetry](https://opentelemetry.io/) 整合——這是一個開源的可觀測性架構，用於收集追蹤（traces）、指標（metrics）和記錄（logs）等遙測資料。它提供了一種標準方法來對應用程式進行插樁（instrumentation），並將資料匯出到 Grafana 或 Jaeger 等監控和可觀測性工具。

`%plugin_name%` 外掛程式可讓您自動追蹤外發的 HTTP 請求。它會擷取如方法（method）、URL 和狀態碼等元資料，並跨服務傳播追蹤上下文。您還可以自訂 span 屬性或使用自己的 OpenTelemetry 設定。

> 在伺服器端，OpenTelemetry 提供了 [KtorServerTelemetry](server-opentelemetry.md) 外掛程式，用於對傳入伺服器的 HTTP 請求進行插樁檢測。

## 新增相依性 {id="add_dependencies"}

<p>
    若要使用 <code>%plugin_name%</code>，請將 <code>opentelemetry-ktor-3.0</code> 產物新增至您的建置指令碼中：
</p>

<Tabs group="languages">
    <TabItem title="Gradle (Kotlin)" group-key="kotlin">
        <code-block lang="Kotlin" code="            implementation(&quot;io.opentelemetry.instrumentation:opentelemetry-ktor-3.0:%opentelemetry_version%&quot;)"/>
    </TabItem>
    <TabItem title="Gradle (Groovy)" group-key="groovy">
        <code-block lang="Groovy" code="            implementation &quot;io.opentelemetry.instrumentation:opentelemetry-ktor-3.0:%opentelemetry_version%&quot;"/>
    </TabItem>
    <TabItem title="Maven" group-key="maven">
        <code-block lang="XML" code="             &lt;dependencies&gt;&#10;              &lt;dependency&gt;&#10;                &lt;groupId&gt;io.opentelemetry.instrumentation&lt;/groupId&gt;&#10;                &lt;artifactId&gt;opentelemetry-ktor-3.0&lt;/artifactId&gt;&#10;                &lt;version&gt;%opentelemetry_version%&lt;/version&gt;&#10;              &lt;/dependency&gt;&#10;            &lt;/dependencies&gt;"/>
    </TabItem>
</Tabs>

## 設定 OpenTelemetry {id="configure-otel"}

在 Ktor 應用程式中安裝 `%plugin_name%` 外掛程式之前，您需要設定並初始化一個 `OpenTelemetry` 執行個體。此執行個體負責管理遙測資料，包括追蹤和指標。

### 自動設定 {id="automatic-configuration"}

設定 OpenTelemetry 的常用方法是使用
[`AutoConfiguredOpenTelemetrySdk`](https://javadoc.io/doc/io.opentelemetry/opentelemetry-sdk-extension-autoconfigure/latest/io/opentelemetry/sdk/autoconfigure/AutoConfiguredOpenTelemetrySdk.html)。
這可以透過依據系統屬性和環境變數自動設定匯出器（exporters）與資源（resources），從而簡化設定流程。

您仍然可以自訂自動偵測到的設定——例如，新增一個 `service.name` 資源屬性：

```kotlin
package com.example

import io.opentelemetry.api.OpenTelemetry
import io.opentelemetry.sdk.autoconfigure.AutoConfiguredOpenTelemetrySdk
import io.opentelemetry.semconv.ServiceAttributes

fun getOpenTelemetry(serviceName: String): OpenTelemetry {

    return AutoConfiguredOpenTelemetrySdk.builder().addResourceCustomizer { oldResource, _ ->
        oldResource.toBuilder()
            .putAll(oldResource.attributes)
            .put(ServiceAttributes.SERVICE_NAME, serviceName)
            .build()
    }.build().openTelemetrySdk
}

```

### 程式化設定 {id="programmatic-configuration"}

若要在程式碼中定義匯出器、處理器（processors）和傳播器（propagators），而不是依賴基於環境的設定，您可以使用 [`OpenTelemetrySdk`](https://javadoc.io/doc/io.opentelemetry/opentelemetry-sdk/latest/io/opentelemetry/sdk/OpenTelemetrySdk.html)。

以下範例展示如何以程式設計方式使用 OTLP 匯出器、span 處理器和追蹤上下文傳播器來設定 OpenTelemetry：

```kotlin
import io.opentelemetry.api.OpenTelemetry
import io.opentelemetry.api.trace.propagation.W3CTraceContextPropagator
import io.opentelemetry.context.propagation.ContextPropagators
import io.opentelemetry.exporter.otlp.trace.OtlpGrpcSpanExporter
import io.opentelemetry.sdk.OpenTelemetrySdk
import io.opentelemetry.sdk.trace.SdkTracerProvider
import io.opentelemetry.sdk.trace.export.BatchSpanProcessor

fun configureOpenTelemetry(): OpenTelemetry {
    val spanExporter = OtlpGrpcSpanExporter.builder()
        .setEndpoint("http://localhost:4317")
        .build()

    val tracerProvider = SdkTracerProvider.builder()
        .addSpanProcessor(BatchSpanProcessor.builder(spanExporter).build())
        .build()

    return OpenTelemetrySdk.builder()
        .setTracerProvider(tracerProvider)
        .setPropagators(ContextPropagators.create(W3CTraceContextPropagator.getInstance()))
        .buildAndRegisterGlobal()
}
```

如果您需要完全控制遙測設定，或者部署環境無法依賴自動設定時，請使用此方法。

> 如需更多資訊，請參閱
> [OpenTelemetry SDK 元件文件](https://opentelemetry.io/docs/languages/java/sdk/#sdk-components)。
>
{style="tip"}

## 安裝 %plugin_name% {id="install_plugin"}

若要安裝 `%plugin_name%` 外掛程式，請將其傳入[用戶端配置區塊](client-create-and-configure.md#configure-client)內的 `install` 函式，並設定[已配置的 `OpenTelemetry` 執行個體](#configure-otel)：

```kotlin
import io.ktor.client.*
import io.ktor.client.engine.cio.*
import io.ktor.client.plugins.auth.*
//...

val client = HttpClient(CIO) {
    val openTelemetry = getOpenTelemetry(serviceName = "opentelemetry-ktor-client")

    install(%plugin_name%) {
        setOpenTelemetry(openTelemetry)
    }
}
```

## 設定追蹤 {id="configure-tracing"}

您可以自訂 Ktor 用戶端如何針對外發的 HTTP 呼叫記錄與匯出 OpenTelemetry span。下列選項可讓您調整要追蹤哪些請求、span 的命名方式、包含哪些屬性、擷取哪些標頭，以及如何確定 span 類型。

> 如需這些概念的更多資訊，請參閱
> [OpenTelemetry 追蹤文件](https://opentelemetry.io/docs/concepts/signals/traces/)。

### 追蹤其他 HTTP 方法 {id="config-known-methods"}

預設情況下，該外掛程式會追蹤標準 HTTP 方法（`GET`、`POST`、`PUT` 等）。若要追蹤其他或自訂方法，請設定 `knownMethods` 屬性：

```kotlin
install(%plugin_name%) {
    // ...
    knownMethods(HttpMethod.DefaultMethods + CUSTOM_METHOD)
}
```

### 擷取請求標頭 {id="config-request-headers"}

若要將特定的 HTTP 請求標頭納入為 span 屬性，請使用 `capturedRequestHeaders` 屬性：

```kotlin
install(%plugin_name%) {
    // ...
    capturedRequestHeaders(HttpHeaders.UserAgent)
}
```

### 擷取回應標頭 {id="capture-response-headers"}

若要將特定的 HTTP 回應標頭擷取為 span 屬性，請使用 `capturedResponseHeaders` 屬性：

```kotlin
install(%plugin_name%) {
    // ...
    capturedResponseHeaders(HttpHeaders.ContentType, CUSTOM_HEADER)
}
```

#### 新增自訂屬性 {id="config-custom-attributes"}

若要在 span 的開始或結束時附加自訂屬性，請使用 `attributesExtractor` 屬性：

```kotlin
install(%plugin_name%) {
    // ...
    attributesExtractor {
        onStart {
            attributes.put("start-time", System.currentTimeMillis())
        }
        onEnd {
            attributes.put("end-time", Instant.now().toEpochMilli())
        }
    }
}
```

## 後續步驟 {id="next-steps"}

安裝並設定好 %plugin_name% 之後，您可以透過向同時啟用了遙測的服務（例如使用 [`KtorServerTelemetry`](server-opentelemetry.md) 的服務）發送請求，來驗證 span 是否正在建立與傳播。在如 [Jaeger](https://www.jaegertracing.io/)、[Zipkin](https://zipkin.io/) 或 [Grafana Tempo](https://grafana.com/oss/tempo/) 等可觀測性後端中檢視追蹤的兩端，將可確認分散式追蹤是否正常進行端到端運作。