[//]: # (title: Ktor Client 中基于 OpenTelemetry 的分布式跟踪)

<show-structure for="chapter" depth="2"/>
<primary-label ref="client-plugin"/>
<var name="plugin_name" value="KtorClientTelemetry"/>

<tldr>
<p>
<b>必需依赖项</b>：<code>io.opentelemetry.instrumentation:opentelemetry-ktor-3.0</code>
</p>
<var name="example_name" value="opentelemetry"/>

<p>
    <b>代码示例</b>：
    <a href="https://github.com/ktorio/ktor-documentation/tree/main/codeSnippets/snippets/%example_name%">
        %example_name%
    </a>
</p>

</tldr>

Ktor 集成了 [OpenTelemetry](https://opentelemetry.io/) —— 一个用于收集跟踪、指标和日志等遥测数据的开源可观测性框架。它提供了一种标准化的方式来对应用程序进行插桩，并将数据导出到诸如 Grafana 或 Jaeger 之类的监控和可观测性工具中。

`%plugin_name%` 插件允许您自动跟踪传出的 HTTP 请求。它捕获请求方法、URL 和状态码等元数据，并在各服务之间传播跟踪上下文。您还可以自定义 span 属性或使用您自己的 OpenTelemetry 配置。

> 在服务器端，OpenTelemetry 提供了 [KtorServerTelemetry](server-opentelemetry.md) 插件，用于对传入服务器的 HTTP 请求进行插桩。

## 添加依赖项 {id="add_dependencies"}

<p>
    要使用 <code>%plugin_name%</code>，请将 <code>opentelemetry-ktor-3.0</code> 构件添加到您的构建脚本中：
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

## 配置 OpenTelemetry {id="configure-otel"}

在 Ktor 应用程序中安装 `%plugin_name%` 插件之前，您需要配置并初始化一个 `OpenTelemetry` 实例。该实例负责管理遥测数据，包括跟踪和指标。

### 自动配置 {id="automatic-configuration"}

配置 OpenTelemetry 的一种常用方法是使用 [`AutoConfiguredOpenTelemetrySdk`](https://javadoc.io/doc/io.opentelemetry/opentelemetry-sdk-extension-autoconfigure/latest/io/opentelemetry/sdk/autoconfigure/AutoConfiguredOpenTelemetrySdk.html)。它通过根据系统属性和环境变量自动配置导出器和资源，简化了设置过程。

您仍然可以自定义自动检测到的配置 —— 例如，添加 `service.name` 资源属性：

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

### 编程式配置 {id="programmatic-configuration"}

如果希望在代码中定义导出器、处理器和传播器，而不是依赖基于环境的配置，可以使用 [`OpenTelemetrySdk`](https://javadoc.io/doc/io.opentelemetry/opentelemetry-sdk/latest/io/opentelemetry/sdk/OpenTelemetrySdk.html)。

以下示例展示了如何以编程方式通过 OTLP 导出器、span 处理器以及跟踪上下文传播器来配置 OpenTelemetry：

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

如果您需要对遥测设置进行完全控制，或者部署环境无法依赖自动配置时，请使用此方法。

> 欲了解更多信息，请参阅 [OpenTelemetry SDK 组件文档](https://opentelemetry.io/docs/languages/java/sdk/#sdk-components)。
>
{style="tip"}

## 安装 %plugin_name% {id="install_plugin"}

要安装 `%plugin_name%` 插件，请在[客户端配置块](client-create-and-configure.md#configure-client)中将其传递给 `install` 函数，并设置[已配置的 `OpenTelemetry` 实例](#configure-otel)：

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

## 配置跟踪 {id="configure-tracing"}

您可以自定义 Ktor 客户端针对传出 HTTP 调用记录和导出 OpenTelemetry span 的方式。下列选项允许您调整跟踪哪些请求、如何命名 span、span 包含哪些属性、捕获哪些标头以及如何确定 span 类型（span kind）。

> 欲了解关于这些概念的更多信息，请参阅 [OpenTelemetry 跟踪文档](https://opentelemetry.io/docs/concepts/signals/traces/)。

### 跟踪其他 HTTP 方法 {id="config-known-methods"}

默认情况下，该插件会跟踪标准 HTTP 方法（`GET`、`POST`、`PUT` 等）。若要跟踪其他或自定义方法，请配置 `knownMethods` 属性：

```kotlin
install(%plugin_name%) {
    // ...
    knownMethods(HttpMethod.DefaultMethods + CUSTOM_METHOD)
}
```

### 捕获请求头 {id="config-request-headers"}

要将特定的 HTTP 请求标头包含为 span 属性，请使用 `capturedRequestHeaders` 属性：

```kotlin
install(%plugin_name%) {
    // ...
    capturedRequestHeaders(HttpHeaders.UserAgent)
}
```

### 捕获响应头 {id="capture-response-headers"}

要将特定的 HTTP 响应标头捕获为 span 属性，请使用 `capturedResponseHeaders` 属性：

```kotlin
install(%plugin_name%) {
    // ...
    capturedResponseHeaders(HttpHeaders.ContentType, CUSTOM_HEADER)
}
```

#### 添加自定义属性 {id="config-custom-attributes"}

要在 span 开始或结束时附加自定义属性，请使用 `attributesExtractor` 属性：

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

## 后续步骤 {id="next-steps"}

安装并配置好 %plugin_name% 后，您可以通过向同样启用了遥测的服务（例如使用 [`KtorServerTelemetry`](server-opentelemetry.md) 的服务）发送请求，来验证 span 是否已成功创建并传播。在诸如 [Jaeger](https://www.jaegertracing.io/)、[Zipkin](https://zipkin.io/) 或 [Grafana Tempo](https://grafana.com/oss/tempo/) 等可观测性后端中查看跟踪的两端，即可确认分布式跟踪是否端到端正常工作。