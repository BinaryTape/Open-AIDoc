[//]: # (title: Ktor Client 中的內容協商與序列化)

<show-structure for="chapter" depth="3"/>
<primary-label ref="client-plugin"/>

<var name="plugin_name" value="ContentNegotiation"/>
<var name="artifact_name" value="ktor-client-content-negotiation"/>
<var name="ktor_version_catalog_name" value="ktorLibs.client.contentNegotiation"/>

<tldr>
<p>
<b>必要相依性</b>：<code>io.ktor:%artifact_name%</code>, <code>kotlinx.serialization</code>
</p>
<var name="example_name" value="client-json-kotlinx"/>

<p>
    <b>程式碼範例</b>：
    <a href="https://github.com/ktorio/ktor-documentation/tree/main/codeSnippets/snippets/%example_name%">
        %example_name%
    </a>
</p>

</tldr>

<link-summary>
ContentNegotiation 外掛程式有兩個主要目的：在用戶端與伺服器之間協商媒體類型，以及在發送請求和接收回應時以特定格式序列化/反序列化內容。
</link-summary>

[`ContentNegotiation`](https://api.ktor.io/ktor-client-content-negotiation/io.ktor.client.plugins.contentnegotiation/-content-negotiation)
外掛程式主要有兩個目的：
* 使用 `Accept` 和 `Content-Type` 標頭在用戶端與伺服器之間協商媒體類型。
* 以支援的格式序列化[請求](client-requests.md)主體以及反序列化[回應](client-responses.md)主體。Ktor 提供對 JSON、XML、CBOR 和 ProtoBuf 的內建支援。

> 在伺服器端，Ktor 提供 [`ContentNegotiation`](server-serialization.md) 外掛程式用於序列化與反序列化內容。
>
{style="tip"}

## 新增相依性 {id="add_dependencies"}

### 內容協商 {id="add_content_negotiation_dependency"}

<p>
    若要使用 <code>%plugin_name%</code>，請在您的組建指令碼中新增 <code>%artifact_name%</code> 構件：
</p>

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

### 序列化 {id="serialization_dependency"}

特定格式的序列化程式需要額外的構件。根據包含的構件，Ktor 會自動選擇預設的序列化程式。如有需要，您可以明確[指定序列化程式](#configure_serializer)並進行配置。

在使用 `kotlinx.serialization` 轉換器之前，請新增 Kotlin 序列化外掛程式：

<Tabs group="languages">
    <TabItem title="Gradle (Kotlin)" group-key="kotlin">
        <code-block lang="Kotlin" code="            plugins {&#10;                kotlin(&quot;jvm&quot;) version &quot;%kotlin_version%&quot; // or kotlin(&quot;multiplatform&quot;) or any other kotlin plugin&#10;                kotlin(&quot;plugin.serialization&quot;) version &quot;%kotlin_version%&quot;&#10;            }"/>
    </TabItem>
    <TabItem title="Gradle (Groovy)" group-key="groovy">
        <code-block lang="Groovy" code="            plugins {&#10;                id 'org.jetbrains.kotlin.jvm' version '%kotlin_version%'&#10;                id 'org.jetbrains.kotlin.plugin.serialization' version '%kotlin_version%'&#10;            }"/>
    </TabItem>
    <TabItem title="Maven" group-key="maven">
        <code-block lang="XML" code="            &lt;build&gt;&#10;                &lt;plugins&gt;&#10;                    &lt;plugin&gt;&#10;                        &lt;groupId&gt;org.jetbrains.kotlin&lt;/groupId&gt;&#10;                        &lt;artifactId&gt;kotlin-maven-plugin&lt;/artifactId&gt;&#10;                        &lt;version&gt;%kotlin_version%&lt;/version&gt;&#10;                        &lt;executions&gt;&#10;                            &lt;execution&gt;&#10;                                &lt;id&gt;compile&lt;/id&gt;&#10;                                &lt;phase&gt;compile&lt;/phase&gt;&#10;                                &lt;goals&gt;&#10;                                    &lt;goal&gt;compile&lt;/goal&gt;&#10;                                &lt;/goals&gt;&#10;                            &lt;/execution&gt;&#10;                        &lt;/executions&gt;&#10;                        &lt;configuration&gt;&#10;                            &lt;compilerPlugins&gt;&#10;                                &lt;plugin&gt;kotlinx-serialization&lt;/plugin&gt;&#10;                            &lt;/compilerPlugins&gt;&#10;                        &lt;/configuration&gt;&#10;                        &lt;dependencies&gt;&#10;                            &lt;dependency&gt;&#10;                                &lt;groupId&gt;org.jetbrains.kotlin&lt;/groupId&gt;&#10;                                &lt;artifactId&gt;kotlin-maven-serialization&lt;/artifactId&gt;&#10;                                &lt;version&gt;%kotlin_version%&lt;/version&gt;&#10;                            &lt;/dependency&gt;&#10;                        &lt;/dependencies&gt;&#10;                    &lt;/plugin&gt;&#10;                &lt;/plugins&gt;&#10;            &lt;/build&gt;"/>
    </TabItem>
</Tabs>

#### JSON {id="add_json_dependency"}

若要序列化與反序列化 JSON 資料，請將以下構件之一新增至您的專案中：

<Tabs group="json-libraries">
<TabItem title="kotlinx.serialization" group-key="kotlinx">

若要使用 `kotlinx.serialization`，請在您的組建指令碼中新增 `ktor-serialization-kotlinx-json` 構件：

<var name="artifact_name" value="ktor-serialization-kotlinx-json"/>
<var name="ktor_version_catalog_name" value="ktorLibs.serialization.kotlinx.json"/>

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

</TabItem>
<TabItem title="Gson" group-key="gson">

若要使用 Gson，請在您的組建指令碼中新增 `ktor-serialization-gson` 構件：

<var name="artifact_name" value="ktor-serialization-gson"/>
<var name="ktor_version_catalog_name" value="ktorLibs.serialization.gson"/>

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

</TabItem>
<TabItem title="Jackson" group-key="jackson">

若要使用 Jackson，請在您的組建指令碼中新增 `ktor-serialization-jackson` 構件：

<var name="artifact_name" value="ktor-serialization-jackson"/>
<var name="ktor_version_catalog_name" value="ktorLibs.serialization.jackson"/>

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

</TabItem>
</Tabs>

#### XML {id="add_xml_dependency"}

若要序列化與反序列化 XML，請在您的組建指令碼中新增 `ktor-serialization-kotlinx-xml` 構件：

<var name="artifact_name" value="ktor-serialization-kotlinx-xml"/>
<var name="ktor_version_catalog_name" value="ktorLibs.serialization.kotlinx.xml"/>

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

#### CBOR {id="add_cbor_dependency"}

若要序列化與反序列化 CBOR，請在您的組建指令碼中新增 `ktor-serialization-kotlinx-cbor` 構件：

<var name="artifact_name" value="ktor-serialization-kotlinx-cbor"/>
<var name="ktor_version_catalog_name" value="ktorLibs.serialization.kotlinx.cbor"/>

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

#### ProtoBuf {id="add_protobuf_dependency"}

若要序列化與反序列化 ProtoBuf，請在您的組建指令碼中新增 `ktor-serialization-kotlinx-protobuf` 構件：

<var name="artifact_name" value="ktor-serialization-kotlinx-protobuf"/>
<var name="ktor_version_catalog_name" value="ktorLibs.serialization.kotlinx.protobuf"/>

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

<tip>
    若要進一步了解 Ktor 用戶端所需的構件，請參閱<Links href="client-dependencies.md" summary="了解如何將用戶端相依性新增至現有專案。">新增用戶端相依性</Links>。
</tip>

## 安裝 `ContentNegotiation` {id="install_plugin"}

若要安裝 `ContentNegotiation` 外掛程式，請在[用戶端配置區塊](client-create-and-configure.md#configure-client)中將其傳遞給 `install()` 函式：

```kotlin
val client = HttpClient(CIO) {
    install(ContentNegotiation)
}
```

接著您可以[配置](#configure_serializer)所需的 JSON 序列化程式。

## 配置序列化程式 {id="configure_serializer"}

### JSON 序列化程式 {id="register_json"}

<Tabs group="json-libraries">
<TabItem title="kotlinx.serialization" group-key="kotlinx">

若要在您的應用程式中註冊 JSON 序列化程式，請呼叫 `json()` 函式：

```kotlin
import io.ktor.client.plugins.contentnegotiation.*
import io.ktor.serialization.kotlinx.json.*

val client = HttpClient(CIO) {
    install(ContentNegotiation) {
        json()
    }
}
```

若要自訂 JSON 序列化，請在 `json()` 建構函式中傳入 `Json` 配置：

```kotlin
val client = HttpClient(CIO) {
    install(ContentNegotiation) {
        json(Json {
            prettyPrint = true
            isLenient = true
        })
    }
}
```

有關可用的配置選項，請參閱 [`JsonBuilder`](https://kotlinlang.org/api/kotlinx.serialization/kotlinx-serialization-json/kotlinx.serialization.json/-json-builder/)。

> 如需完整範例，請參閱 [client-json-kotlinx](https://github.com/ktorio/ktor-documentation/tree/main/codeSnippets/snippets/client-json-kotlinx)。
>
{style="tip"}

</TabItem>
<TabItem title="Gson" group-key="gson">

若要在您的應用程式中註冊 Gson 序列化程式，請呼叫 [`gson()`](https://api.ktor.io/ktor-serialization-gson/io.ktor.serialization.gson/gson.html) 函式：

```kotlin
import io.ktor.client.plugins.contentnegotiation.*
import io.ktor.serialization.gson.*

val client = HttpClient(CIO) {
    install(ContentNegotiation) {
        gson()
    }
}
```

若要自訂 Gson 序列化，請傳遞配置區塊給 `gson()` 函式。有關可用的配置選項，請參閱 [`GsonBuilder`](https://www.javadoc.io/doc/com.google.code.gson/gson/latest/com.google.gson/com/google/gson/GsonBuilder.html)。

</TabItem>
<TabItem title="Jackson" group-key="jackson">

若要在您的應用程式中註冊 Jackson 序列化程式，請呼叫 [`jackson()`](https://api.ktor.io/ktor-serialization-jackson/io.ktor.serialization.jackson/jackson.html) 函式：

```kotlin
import io.ktor.client.plugins.contentnegotiation.*
import io.ktor.serialization.jackson.*

val client = HttpClient(CIO) {
    install(ContentNegotiation) {
        jackson()
    }
}
```

若要自訂 Jackson 序列化，請使用 [`ObjectMapper`](https://fasterxml.github.io/jackson-databind/javadoc/2.17.2/com/fasterxml/jackson/databind/ObjectMapper.html) 提供的設定：

```kotlin
import io.ktor.client.plugins.contentnegotiation.*
import io.ktor.serialization.jackson.*
import com.fasterxml.jackson.databind.*
import java.text.DateFormat

val client = HttpClient(CIO) {
    install(ContentNegotiation) {
        jackson {
            enable(SerializationFeature.INDENT_OUTPUT)
            dateFormat = DateFormat.getDateInstance()
        }
    }
}
```

</TabItem>
</Tabs>

### XML 序列化程式 {id="register_xml"}

若要在您的應用程式中註冊 XML 序列化程式，請呼叫 `xml()` 函式：

```kotlin
import io.ktor.client.plugins.contentnegotiation.*
import io.ktor.serialization.kotlinx.xml.*

val client = HttpClient(CIO) {
    install(ContentNegotiation) {
        xml()
    }
}
```

若要自訂 XML 序列化，請將所需選項傳遞給 `xml()` 函式：

```kotlin
import io.ktor.client.plugins.contentnegotiation.*
import io.ktor.serialization.kotlinx.xml.*
import nl.adaptivity.xmlutil.*
import nl.adaptivity.xmlutil.serialization.*

val client = HttpClient(CIO) {
    install(ContentNegotiation) {
        xml(format = XML {
            xmlDeclMode = XmlDeclMode.Charset
        })
    }
}
```

### CBOR 序列化程式 {id="register_cbor"}

若要在您的應用程式中註冊 CBOR 序列化程式，請呼叫 `cbor()` 函式：

```kotlin
import io.ktor.client.plugins.contentnegotiation.*
import io.ktor.serialization.kotlinx.cbor.*

val client = HttpClient(CIO) {
    install(ContentNegotiation) {
        cbor()
    }
}
```

若要自訂 CBOR 序列化，請在 `cbor()` 建構函式中傳入 `Cbor` 配置：

```kotlin
import io.ktor.client.plugins.contentnegotiation.*
import io.ktor.serialization.kotlinx.cbor.*
import kotlinx.serialization.cbor.*

val client = HttpClient(CIO) {
    install(ContentNegotiation) {
        cbor(Cbor {
            ignoreUnknownKeys = true
        })
    }
}
```

有關可用的配置選項，請參閱 [`CborBuilder`](https://kotlinlang.org/api/kotlinx.serialization/kotlinx-serialization-cbor/kotlinx.serialization.cbor/-cbor-builder/)。

### ProtoBuf 序列化程式 {id="register_protobuf"}

若要在您的應用程式中註冊 ProtoBuf 序列化程式，請呼叫 `protobuf()` 函式：

```kotlin
import io.ktor.client.plugins.contentnegotiation.*
import io.ktor.serialization.kotlinx.protobuf.*

val client = HttpClient(CIO) {
    install(ContentNegotiation) {
        protobuf()
    }
}
```

若要自訂 ProtoBuf 序列化，請將 `ProtoBuf` 配置傳遞給 `protobuf()` 函式：

```kotlin
import io.ktor.client.plugins.contentnegotiation.*
import io.ktor.serialization.kotlinx.protobuf.*
import kotlinx.serialization.protobuf.*

val client = HttpClient(CIO) {
    install(ContentNegotiation) {
        protobuf(ProtoBuf {
            encodeDefaults = true
        })
    }
}
```

有關可用的選項，請參閱 [`ProtoBufBuilder`](https://kotlinlang.org/api/kotlinx.serialization/kotlinx-serialization-protobuf/kotlinx.serialization.protobuf/-proto-buf-builder/)。

## 配置 `Accept` 標頭 {id="configure_accept_header"}

預設情況下，`ContentNegotiation` 外掛程式會將已註冊的內容類型新增至傳出請求的 `Accept` 標頭中。

如果您明確設定了 `Accept` 標頭，且不希望外掛程式新增已註冊的內容類型，請將 `acceptHeaderMergeStrategy` 屬性設定為 `ContentTypeMergeStrategy.SkipIfPresent`：

```kotlin
val client = HttpClient(CIO) {
    install(ContentNegotiation) {
        register(ContentType.Application.Json, noOpJsonConverter)
        acceptHeaderMergeStrategy = ContentTypeMergeStrategy.SkipIfPresent
    }
}
```

使用 `SkipIfPresent` 時，外掛程式會保留現有的 `Accept` 標頭。如果請求中不包含 `Accept` 標頭，外掛程式則會照常新增已註冊的內容類型。

## 發送與接收資料 {id="receive_send_data"}

### 建立資料類別 {id="create_data_class"}

下列範例使用 `Customer` 資料類別來表示用戶端發送與接收的資料：

```kotlin
data class Customer(val id: Int, val firstName: String, val lastName: String)
```

如果您使用 `kotlinx.serialization`，請為該類別加上 `@Serializable` 註解：

```kotlin
@Serializable
data class Customer(val id: Int, val firstName: String, val lastName: String)
```

kotlinx.serialization 程式庫支援下列類型的序列化/反序列化：

- [內建類別 (Builtin classes)](https://github.com/Kotlin/kotlinx.serialization/blob/master/docs/builtin-classes.md)
- [Sequence](https://kotlinlang.org/docs/sequences.html) 的反序列化
- [Flow](https://kotlinlang.org/docs/flow.html) 的序列化

### 發送資料 {id="send_data"}

若要在[請求](client-requests.md)主體中發送[類別執行個體](#create_data_class)，請使用 `setBody()` 函式指派該執行個體，並使用 `contentType()` 函式設定內容類型。

以下範例將 `Customer` 物件作為 JSON 發送：

```kotlin
val response: HttpResponse = client.post("http://localhost:8080/customer") {
    contentType(ContentType.Application.Json)
    setBody(Customer(3, "Jet", "Brains"))
}
```

`ContentNegotiation` 外掛程式會使用已配置的序列化程式將請求主體轉換為指定的格式。

若要以其他已註冊的格式發送資料，請指定相應的內容類型，例如 `ContentType.Application.Xml` 或 `ContentType.Application.Cbor`。

### 接收資料 {id="receive_data"}

當伺服器傳回具有支援內容類型的[回應](client-responses.md)時，`ContentNegotiation` 外掛程式可以將回應主體反序列化為預期的型別。

例如，若要將 JSON 回應反序列化為 `Customer` 物件，請呼叫 `body()` 函式：

```kotlin
val customer: Customer = client.get("http://localhost:8080/customer/3").body()
```

> 如需完整範例，請參閱 [client-json-kotlinx](https://github.com/ktorio/ktor-documentation/tree/main/codeSnippets/snippets/client-json-kotlinx)。
>
{style="tip"}