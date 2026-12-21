[//]: # (title: Swagger UI)

<primary-label ref="server-plugin"/>

<var name="artifact_name" value="ktor-server-swagger"/>
<var name="ktor_version_catalog_name" value="ktorLibs.server.swagger"/>
<var name="package_name" value="io.ktor.server.plugins.swagger"/>
<var name="plugin_api_link" value="https://api.ktor.io/ktor-server-swagger/io.ktor.server.plugins.swagger/swagger-u-i.html"/>

<tldr>
<p>
<b>必要相依性</b>：<code>io.ktor:%artifact_name%</code>
</p>
<var name="example_name" value="json-kotlinx-openapi"/>

<p>
    <b>程式碼範例</b>：
    <a href="https://github.com/ktorio/ktor-documentation/tree/main/codeSnippets/snippets/%example_name%">
        %example_name%
    </a>
</p>

<p>
    <b><Links href="server-native.md" summary="Ktor 支援 Kotlin/Native，可讓您在沒有額外執行階段或虛擬機的情況下執行伺服器。">原生伺服器</Links> 支援</b>：✖️
</p>

</tldr>

<link-summary>
SwaggerUI 外掛程式可讓您為專案產生 Swagger UI。
</link-summary>

Ktor 允許您根據 OpenAPI 規格為專案產生並提供 Swagger UI。
透過 Swagger UI，您可以直接在瀏覽器中視覺化並與 API 端點互動。

您可以透過以下任一方式提供 OpenAPI 規格：

* [提供現有的 YAML 或 JSON 檔案](#static-openapi-file)。
* [在執行階段使用 OpenAPI 編譯器擴充套件和執行階段 API 產生規格](#generate-runtime-openapi-metadata)。

## 新增相依性 {id="add_dependencies"}

提供 Swagger UI 需要在建置指令碼中新增 `%artifact_name%` 構件：

<Tabs group="languages">
    <TabItem title="Gradle (Kotlin)" group-key="kotlin">
        <code-block lang="Kotlin" code="            implementation(%ktor_version_catalog_name%)"/>
        <note>
            上述程式碼片段使用 <a href="server-dependencies.topic#using-version-catalog">
            Ktor 版本目錄</a>來指定 Ktor 相依性。
        </note>
    </TabItem>
    <TabItem title="Gradle (Groovy)" group-key="groovy">
        <code-block lang="Groovy" code="            implementation %ktor_version_catalog_name%"/>
        <note>
            上述程式碼片段使用 <a href="server-dependencies.topic#using-version-catalog">
            Ktor 版本目錄</a>來指定 Ktor 相依性。
        </note>
    </TabItem>
    <TabItem title="Maven" group-key="maven">
        <code-block lang="XML" code="            &lt;dependency&gt;&#10;                &lt;groupId&gt;io.ktor&lt;/groupId&gt;&#10;                &lt;artifactId&gt;%artifact_name%-jvm&lt;/artifactId&gt;&#10;                &lt;version&gt;${ktor_version}&lt;/version&gt;&#10;            &lt;/dependency&gt;"/>
    </TabItem>
</Tabs>

## 使用靜態 OpenAPI 檔案 {id="static-openapi-file"}

若要從現有的 OpenAPI 規格檔案提供 Swagger UI，請使用 [`swaggerUI()`](%plugin_api_link%) 函式並指定檔案位置。

以下範例在 `swagger` 路徑建立一個 `GET` 端點，並從提供的 OpenAPI 規格檔案轉譯 Swagger UI：

```kotlin
import io.ktor.server.plugins.swagger.*

// ...
routing {
    swaggerUI(path = "swagger", swaggerFile = "openapi/documentation.yaml")
}
```

外掛程式會優先在應用程式資源中尋找規格。若找不到，則會嘗試使用 `java.io.File` 從檔案系統載入。

## 在執行階段產生 OpenAPI 元資料 {id="generate-runtime-openapi-metadata"}

除了依賴靜態檔案，您也可以在執行階段使用 OpenAPI 編譯器外掛程式和路由註解所產生的元資料來產生 OpenAPI 規格：

```kotlin
swaggerUI("/swaggerUI") {
    info = OpenApiInfo("My API", "1.0")
    source = OpenApiDocSource.Routing(ContentType.Application.Json) {
        routingRoot.descendants()
    }
}
```

如此一來，您便可以在 `/swaggerUI` 路徑存取產生的 OpenAPI 文件，以反映應用程式的目前狀態。

> 如需更多關於 OpenAPI 編譯器擴充套件和執行階段 API 的資訊，請參閱 [OpenAPI 規格產生](openapi-spec-generation.md)。
>
{style="tip"}

## 設定 Swagger UI {id="configure-swagger-ui"}

`swaggerUI {}` 設定區塊可讓您設定 OpenAPI 文件並自訂 Swagger UI。

### 設定文件元資料 {id="configure-document-metadata"}

您可以直接在設定區塊中定義頂層 OpenAPI 元資料。

例如，使用 `info` 指定一般 API 資訊，並使用 `tag()` 定義標籤及其說明：

```kotlin
swaggerUI("/swagger") {
    info = OpenApiInfo("Books API from routes", "1.0.0")
    tag(
        name = "Books",
        description = "Operations on books"
    )
}
```
您也可以設定其他頂層 OpenAPI 屬性，例如伺服器、安全性需求、可重複使用的組件、外部文件和規格擴充功能。

> 如需可用選項的完整清單，請參閱 [`SwaggerConfig`](https://api.ktor.io/ktor-server-swagger/io.ktor.server.plugins.swagger/-swagger-config/index.html)
> API 參考。
> 
{style="tip"}

### 設定 Swagger UI 版本 {id="configure-the-swagger-ui-version"}

預設情況下，Ktor 使用預先定義的 Swagger UI 版本。若要使用不同的版本，請設定 `version` 屬性：

```kotlin
routing {
    swaggerUI(path = "swagger", swaggerFile = "openapi/documentation.yaml") {
        version = "5.31.0"
    }
}
```

> OpenAPI 3.1.x 文件需要 Swagger UI 5.x，而 Swagger UI 4.x 僅支援 OpenAPI 3.0.x。
>
{style="note"}

## 設定 CORS {id="configure-cors"}

為確保 Swagger UI 能正確存取您的 API 端點，您需要先設定[跨來源資源共用 (CORS)](server-cors.md)。

以下範例套用了下列 CORS 設定：
* `anyHost` 允許來自任何主機的跨來源請求。
* `allowHeader` 允許用於[內容協商](server-serialization.md)的 `Content-Type` 用戶端標頭。

```kotlin
install(CORS) {
    anyHost()
    allowHeader(HttpHeaders.ContentType)
}
```