[//]: # (title: Micrometer 指標)

<show-structure for="chapter" depth="2"/>
<primary-label ref="server-plugin"/>

[micrometer_jvm_metrics]: https://docs.micrometer.io/micrometer/reference/reference/jvm.html

<var name="package_name" value="io.ktor.server.metrics.micrometer"/>

<tldr>
<p>
<b>必要的相依性</b>：<code>io.ktor:ktor-server-metrics-micrometer</code>
</p>
<var name="example_name" value="micrometer-metrics"/>

<p>
    <b>程式碼範例</b>：
    <a href="https://github.com/ktorio/ktor-documentation/tree/main/codeSnippets/snippets/%example_name%">
        %example_name%
    </a>
</p>

<p>
    <b><Links href="server-native.md" summary="Ktor 支援 Kotlin/Native，並允許您在無需額外執行階段或虛擬機的情況下執行伺服器。">原生伺服器</Links>支援</b>：✖️
</p>

</tldr>

<link-summary>MicrometerMetrics 外掛程式可在您的 Ktor 伺服器應用程式中啟用 Micrometer 指標，並允許您選擇所需的監控系統，例如 Prometheus、JMX、Elastic 等。</link-summary>

[MicrometerMetrics](https://api.ktor.io/ktor-server-metrics-micrometer/io.ktor.server.metrics.micrometer/-micrometer-metrics) 外掛程式可在您的 Ktor 伺服器應用程式中啟用 [Micrometer](https://micrometer.io/docs) 指標，並允許您選擇所需的監控系統，例如 Prometheus、JMX、Elastic 等。預設情況下，Ktor 會公開用於監控 HTTP 請求的指標，以及一組用於[監控 JVM][micrometer_jvm_metrics] 的底層指標。您可以自訂這些指標或建立新指標。

## 新增相依性 {id="add_dependencies"}
若要啟用 `MicrometerMetrics`，您需要在建置指令碼中包含以下構件：
* 新增 `ktor-server-metrics-micrometer` 相依性：

  <var name="artifact_name" value="ktor-server-metrics-micrometer"/>
  <var name="ktor_version_catalog_name" value="ktorLibs.server.metrics.micrometer"/>
  <Tabs group="languages">
      <TabItem title="Gradle (Kotlin)" group-key="kotlin">
          <code-block lang="Kotlin" code="              implementation(%ktor_version_catalog_name%)"/>
          <note>
              上述程式碼片段使用 <a href="server-dependencies.topic#using-version-catalog">
              Ktor 版本目錄 (version catalog)</a> 來指定 Ktor 相依性。
          </note>
      </TabItem>
      <TabItem title="Gradle (Groovy)" group-key="groovy">
          <code-block lang="Groovy" code="              implementation %ktor_version_catalog_name%"/>
          <note>
              上述程式碼片段使用 <a href="server-dependencies.topic#using-version-catalog">
              Ktor 版本目錄 (version catalog)</a> 來指定 Ktor 相依性。
          </note>
      </TabItem>
      <TabItem title="Maven" group-key="maven">
          <code-block lang="XML" code="              &lt;dependency&gt;&#10;                  &lt;groupId&gt;io.ktor&lt;/groupId&gt;&#10;                  &lt;artifactId&gt;%artifact_name%-jvm&lt;/artifactId&gt;&#10;                  &lt;version&gt;${ktor_version}&lt;/version&gt;&#10;              &lt;/dependency&gt;"/>
      </TabItem>
  </Tabs>
  
* 新增監控系統所需的相依性。以下範例展示如何新增 Prometheus 的構件：

  <var name="group_id" value="io.micrometer"/>
  <var name="artifact_name" value="micrometer-registry-prometheus"/>
  <var name="version" value="prometheus_version"/>
  <Tabs group="languages">
      <TabItem title="Gradle (Kotlin)" group-key="kotlin">
          <code-block lang="Kotlin" code="              implementation(&quot;%group_id%:%artifact_name%:$%version%&quot;)"/>
      </TabItem>
      <TabItem title="Gradle (Groovy)" group-key="groovy">
          <code-block lang="Groovy" code="              implementation &quot;%group_id%:%artifact_name%:$%version%&quot;"/>
      </TabItem>
      <TabItem title="Maven" group-key="maven">
          <code-block lang="XML" code="              &lt;dependency&gt;&#10;                  &lt;groupId&gt;%group_id%&lt;/groupId&gt;&#10;                  &lt;artifactId&gt;%artifact_name%&lt;/artifactId&gt;&#10;                  &lt;version&gt;${%version%}&lt;/version&gt;&#10;              &lt;/dependency&gt;"/>
      </TabItem>
  </Tabs>
  
  您可以將 `$prometheus_version` 替換為 `micrometer-registry-prometheus` 構件所需的版本，例如 `%prometheus_version%`。

## 安裝 MicrometerMetrics {id="install_plugin"}

<var name="plugin_name" value="MicrometerMetrics"/>

<p>
    若要將 <code>%plugin_name%</code> 外掛程式<a href="server-plugins.md#install">安裝</a>到您的應用程式中，請將其傳遞給指定的 <Links href="server-modules.md" summary="模組允許您透過將路由分組來組織應用程式架構。">模組</Links> 中的 <code>install</code> 函式。以下範例展示如何安裝 <code>%plugin_name%</code>：
</p>
<list>
    <li>
        在 <code>embeddedServer()</code> 函式呼叫中。
    </li>
    <li>
        在 <code>Application</code> 類別上明確定義的 <code>module()</code> 擴充函式中。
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

### 公開的指標 {id="ktor_metrics"}
Ktor 公開以下用於監控 HTTP 請求的指標：
* `ktor.http.server.requests.active`：計算並行 HTTP 請求數量的 [gauge](https://docs.micrometer.io/micrometer/reference/concepts/gauges.html)。此指標不提供任何標籤。
* `ktor.http.server.requests`：用於測量每個請求時間的 [timer](https://docs.micrometer.io/micrometer/reference/concepts/timers.html)。此指標提供了一組用於監控請求資料的標籤，包括用於所請求 URL 的 `address`、用於 HTTP 方法的 `method`、用於處理請求之 Ktor 路由的 `route` 等。

您可以使用 `metricName` [配置](#configure_metrics)屬性來自訂預設的 `ktor.http.server.requests` 前綴。

> 根據所配置的監控系統，指標名稱可能會有所[不同](https://docs.micrometer.io/micrometer/reference/concepts/naming.html)。

除了 HTTP 指標外，Ktor 還公開了一組用於[監控 JVM](#jvm_metrics) 的指標。

## 建立 registry {id="create_registry"}

安裝 `MicrometerMetrics` 後，您需要為[您的監控系統建立 registry](https://docs.micrometer.io/micrometer/reference/concepts/registry.html) 並將其指派給 `registry` 屬性。在以下範例中，`PrometheusMeterRegistry` 是在 `install` 區塊外部建立的，以便能夠在不同的[路由處理常式](server-routing.md)中重複使用此 registry：

```kotlin
fun Application.module() {
    val appMicrometerRegistry = PrometheusMeterRegistry(PrometheusConfig.DEFAULT)
    install(MicrometerMetrics) {
        registry = appMicrometerRegistry
    }
}
```

## 配置指標 {id="configure_metrics"}

`MicrometerMetrics` 外掛程式提供了各種配置選項，可使用 [MicrometerMetricsConfig](https://api.ktor.io/ktor-server-metrics-micrometer/io.ktor.server.metrics.micrometer/-micrometer-metrics-config/index.html) 進行存取。

### 計時器 (Timers) {id="timers"}
若要自訂每個計時器的標籤，您可以使用針對每個請求呼叫的 `timers` 函式：
```kotlin
install(MicrometerMetrics) {
    // ...
    timers { call, exception ->
        tag("region", call.request.headers["regionId"])
    }
}
```

### 分布統計資訊 {id="distribution_statistics"}
您可以使用 `distributionStatisticConfig` 屬性來配置[分布統計資訊](https://docs.micrometer.io/micrometer/reference/concepts/histogram-quantiles.html)，例如：

```kotlin
install(MicrometerMetrics) {
    distributionStatisticConfig = DistributionStatisticConfig.Builder()
        .percentilesHistogram(true)
        .maximumExpectedValue(Duration.ofSeconds(20).toNanos().toDouble())
        .serviceLevelObjectives(
            Duration.ofMillis(100).toNanos().toDouble(),
            Duration.ofMillis(500).toNanos().toDouble()
        )
        .build()
}
```

### JVM 與系統指標 {id="jvm_metrics"}
除了 [HTTP 指標](#ktor_metrics)之外，Ktor 還公開了一組用於[監控 JVM][micrometer_jvm_metrics] 的指標。您可以使用 `meterBinders` 屬性自訂這些指標的清單，例如：

```kotlin
install(MicrometerMetrics) {
    meterBinders = listOf(
        JvmMemoryMetrics(),
        JvmGcMetrics(),
        ProcessorMetrics()
    )
}
```

您也可以指派一個空清單以完全停用這些指標。

## Prometheus：公開抓取端點 {id="prometheus_endpoint"}
如果您使用 Prometheus 作為監控系統，則需要向 Prometheus 抓取器 (scraper) 公開一個 HTTP 端點。在 Ktor 中，您可以透過以下方式達成：
1. 建立一個專用的[路由](server-routing.md)，用於接收所需位址（以下範例中為 `/metrics`）的 GET 請求。
2. 使用 `call.respond` 將抓取資料傳送給 Prometheus。

   ```kotlin
   fun Application.module() {
       val appMicrometerRegistry = PrometheusMeterRegistry(PrometheusConfig.DEFAULT)
       install(MicrometerMetrics) {
           registry = appMicrometerRegistry
       }
       routing {
           get("/metrics") {
               call.respond(appMicrometerRegistry.scrape())
           }
       }
   }
   ```

   您可以在此處找到完整範例：[micrometer-metrics](https://github.com/ktorio/ktor-documentation/tree/main/codeSnippets/snippets/micrometer-metrics)。