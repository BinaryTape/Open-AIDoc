[//]: # (title: Ktor Client의 콘텐츠 협상 및 직렬화)

<show-structure for="chapter" depth="3"/>
<primary-label ref="client-plugin"/>

<var name="plugin_name" value="ContentNegotiation"/>
<var name="artifact_name" value="ktor-client-content-negotiation"/>
<var name="ktor_version_catalog_name" value="ktorLibs.client.contentNegotiation"/>

<tldr>
<p>
<b>필수 의존성</b>: <code>io.ktor:%artifact_name%</code>, <code>kotlinx.serialization</code>
</p>
<var name="example_name" value="client-json-kotlinx"/>

<p>
    <b>코드 예제</b>:
    <a href="https://github.com/ktorio/ktor-documentation/tree/main/codeSnippets/snippets/%example_name%">
        %example_name%
    </a>
</p>

</tldr>

<link-summary>
ContentNegotiation 플러그인은 클라이언트와 서버 간의 미디어 타입을 협상하고, 요청을 전송하고 응답을 수신할 때 특정 형식으로 콘텐츠를 직렬화/역직렬화하는 두 가지 주요 목적으로 사용됩니다.
</link-summary>

[`ContentNegotiation`](https://api.ktor.io/ktor-client-content-negotiation/io.ktor.client.plugins.contentnegotiation/-content-negotiation)
플러그인은 두 가지 주요 용도로 사용됩니다:
* `Accept` 및 `Content-Type` 헤더를 사용하여 클라이언트와 서버 간의 미디어 타입을 협상합니다.
* 지원되는 형식으로 [요청](client-requests.md) 본문을 직렬화(serializing)하고 [응답](client-responses.md) 본문을 역직렬화(deserializing)합니다. Ktor는 JSON, XML, CBOR 및 ProtoBuf에 대한 내장 지원을 제공합니다.

> 서버 환경의 경우, Ktor는 콘텐츠 직렬화 및 역직렬화를 위해 [`ContentNegotiation`](server-serialization.md) 플러그인을 제공합니다.
>
{style="tip"}

## 의존성 추가 {id="add_dependencies"}

### 콘텐츠 협상 {id="add_content_negotiation_dependency"}

<p>
    <code>%plugin_name%</code>을 사용하려면 빌드 스크립트에 <code>%artifact_name%</code> 아티팩트를 추가하세요:
</p>

<Tabs group="languages">
    <TabItem title="Gradle (Kotlin)" group-key="kotlin">
        <code-block lang="Kotlin" code="            implementation(%ktor_version_catalog_name%)"/>
        <note>
            위 코드 스니펫은 Ktor 의존성을 지정하기 위해 <a href="server-dependencies.topic#using-version-catalog">
            Ktor 버전 카탈로그</a>를 사용합니다.
        </note>
    </TabItem>
    <TabItem title="Gradle (Groovy)" group-key="groovy">
        <code-block lang="Groovy" code="            implementation %ktor_version_catalog_name%"/>
        <note>
            위 코드 스니펫은 Ktor 의존성을 지정하기 위해 <a href="server-dependencies.topic#using-version-catalog">
            Ktor 버전 카탈로그</a>를 사용합니다.
        </note>
    </TabItem>
    <TabItem title="Maven" group-key="maven">
        <code-block lang="XML" code="            &lt;dependency&gt;&#10;                &lt;groupId&gt;io.ktor&lt;/groupId&gt;&#10;                &lt;artifactId&gt;%artifact_name%-jvm&lt;/artifactId&gt;&#10;                &lt;version&gt;${ktor_version}&lt;/version&gt;&#10;            &lt;/dependency&gt;"/>
    </TabItem>
</Tabs>

### 직렬화 {id="serialization_dependency"}

특정 형식의 직렬화기(Serializer)를 사용하려면 추가 아티팩트가 필요합니다. 포함된 아티팩트에 따라 Ktor가 기본 직렬화기를 자동으로 선택합니다. 필요한 경우 직렬화기를 명시적으로 [지정하고 구성](#configure_serializer)할 수 있습니다.

`kotlinx.serialization` 변환기(converter)를 사용하기 전에 Kotlin 직렬화 플러그인을 추가하세요:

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

JSON 데이터를 직렬화 및 역직렬화하려면 프로젝트에 다음 아티팩트 중 하나를 추가하세요:

<Tabs group="json-libraries">
<TabItem title="kotlinx.serialization" group-key="kotlinx">

`kotlinx.serialization`을 사용하려면 빌드 스크립트에 `ktor-serialization-kotlinx-json` 아티팩트를 추가하세요:

<var name="artifact_name" value="ktor-serialization-kotlinx-json"/>
<var name="ktor_version_catalog_name" value="ktorLibs.serialization.kotlinx.json"/>

<Tabs group="languages">
    <TabItem title="Gradle (Kotlin)" group-key="kotlin">
        <code-block lang="Kotlin" code="            implementation(%ktor_version_catalog_name%)"/>
        <note>
            위 코드 스니펫은 Ktor 의존성을 지정하기 위해 <a href="server-dependencies.topic#using-version-catalog">
            Ktor 버전 카탈로그</a>를 사용합니다.
        </note>
    </TabItem>
    <TabItem title="Gradle (Groovy)" group-key="groovy">
        <code-block lang="Groovy" code="            implementation %ktor_version_catalog_name%"/>
        <note>
            위 코드 스니펫은 Ktor 의존성을 지정하기 위해 <a href="server-dependencies.topic#using-version-catalog">
            Ktor 버전 카탈로그</a>를 사용합니다.
        </note>
    </TabItem>
    <TabItem title="Maven" group-key="maven">
        <code-block lang="XML" code="            &lt;dependency&gt;&#10;                &lt;groupId&gt;io.ktor&lt;/groupId&gt;&#10;                &lt;artifactId&gt;%artifact_name%-jvm&lt;/artifactId&gt;&#10;                &lt;version&gt;${ktor_version}&lt;/version&gt;&#10;            &lt;/dependency&gt;"/>
    </TabItem>
</Tabs>

</TabItem>
<TabItem title="Gson" group-key="gson">

Gson을 사용하려면 빌드 스크립트에 `ktor-serialization-gson` 아티팩트를 추가하세요:

<var name="artifact_name" value="ktor-serialization-gson"/>
<var name="ktor_version_catalog_name" value="ktorLibs.serialization.gson"/>

<Tabs group="languages">
    <TabItem title="Gradle (Kotlin)" group-key="kotlin">
        <code-block lang="Kotlin" code="            implementation(%ktor_version_catalog_name%)"/>
        <note>
            위 코드 스니펫은 Ktor 의존성을 지정하기 위해 <a href="server-dependencies.topic#using-version-catalog">
            Ktor 버전 카탈로그</a>를 사용합니다.
        </note>
    </TabItem>
    <TabItem title="Gradle (Groovy)" group-key="groovy">
        <code-block lang="Groovy" code="            implementation %ktor_version_catalog_name%"/>
        <note>
            위 코드 스니펫은 Ktor 의존성을 지정하기 위해 <a href="server-dependencies.topic#using-version-catalog">
            Ktor 버전 카탈로그</a>를 사용합니다.
        </note>
    </TabItem>
    <TabItem title="Maven" group-key="maven">
        <code-block lang="XML" code="            &lt;dependency&gt;&#10;                &lt;groupId&gt;io.ktor&lt;/groupId&gt;&#10;                &lt;artifactId&gt;%artifact_name%-jvm&lt;/artifactId&gt;&#10;                &lt;version&gt;${ktor_version}&lt;/version&gt;&#10;            &lt;/dependency&gt;"/>
    </TabItem>
</Tabs>

</TabItem>
<TabItem title="Jackson" group-key="jackson">

Jackson을 사용하려면 빌드 스크립트에 `ktor-serialization-jackson` 아티팩트를 추가하세요:

<var name="artifact_name" value="ktor-serialization-jackson"/>
<var name="ktor_version_catalog_name" value="ktorLibs.serialization.jackson"/>

<Tabs group="languages">
    <TabItem title="Gradle (Kotlin)" group-key="kotlin">
        <code-block lang="Kotlin" code="            implementation(%ktor_version_catalog_name%)"/>
        <note>
            위 코드 스니펫은 Ktor 의존성을 지정하기 위해 <a href="server-dependencies.topic#using-version-catalog">
            Ktor 버전 카탈로그</a>를 사용합니다.
        </note>
    </TabItem>
    <TabItem title="Gradle (Groovy)" group-key="groovy">
        <code-block lang="Groovy" code="            implementation %ktor_version_catalog_name%"/>
        <note>
            위 코드 스니펫은 Ktor 의존성을 지정하기 위해 <a href="server-dependencies.topic#using-version-catalog">
            Ktor 버전 카탈로그</a>를 사용합니다.
        </note>
    </TabItem>
    <TabItem title="Maven" group-key="maven">
        <code-block lang="XML" code="            &lt;dependency&gt;&#10;                &lt;groupId&gt;io.ktor&lt;/groupId&gt;&#10;                &lt;artifactId&gt;%artifact_name%-jvm&lt;/artifactId&gt;&#10;                &lt;version&gt;${ktor_version}&lt;/version&gt;&#10;            &lt;/dependency&gt;"/>
    </TabItem>
</Tabs>

</TabItem>
</Tabs>

#### XML {id="add_xml_dependency"}

XML을 직렬화 및 역직렬화하려면 빌드 스크립트에 `ktor-serialization-kotlinx-xml` 아티팩트를 추가하세요:

<var name="artifact_name" value="ktor-serialization-kotlinx-xml"/>
<var name="ktor_version_catalog_name" value="ktorLibs.serialization.kotlinx.xml"/>

<Tabs group="languages">
    <TabItem title="Gradle (Kotlin)" group-key="kotlin">
        <code-block lang="Kotlin" code="            implementation(%ktor_version_catalog_name%)"/>
        <note>
            위 코드 스니펫은 Ktor 의존성을 지정하기 위해 <a href="server-dependencies.topic#using-version-catalog">
            Ktor 버전 카탈로그</a>를 사용합니다.
        </note>
    </TabItem>
    <TabItem title="Gradle (Groovy)" group-key="groovy">
        <code-block lang="Groovy" code="            implementation %ktor_version_catalog_name%"/>
        <note>
            위 코드 스니펫은 Ktor 의존성을 지정하기 위해 <a href="server-dependencies.topic#using-version-catalog">
            Ktor 버전 카탈로그</a>를 사용합니다.
        </note>
    </TabItem>
    <TabItem title="Maven" group-key="maven">
        <code-block lang="XML" code="            &lt;dependency&gt;&#10;                &lt;groupId&gt;io.ktor&lt;/groupId&gt;&#10;                &lt;artifactId&gt;%artifact_name%-jvm&lt;/artifactId&gt;&#10;                &lt;version&gt;${ktor_version}&lt;/version&gt;&#10;            &lt;/dependency&gt;"/>
    </TabItem>
</Tabs>

#### CBOR {id="add_cbor_dependency"}

CBOR을 직렬화 및 역직렬화하려면 빌드 스크립트에 `ktor-serialization-kotlinx-cbor` 아티팩트를 추가하세요:

<var name="artifact_name" value="ktor-serialization-kotlinx-cbor"/>
<var name="ktor_version_catalog_name" value="ktorLibs.serialization.kotlinx.cbor"/>

<Tabs group="languages">
    <TabItem title="Gradle (Kotlin)" group-key="kotlin">
        <code-block lang="Kotlin" code="            implementation(%ktor_version_catalog_name%)"/>
        <note>
            위 코드 스니펫은 Ktor 의존성을 지정하기 위해 <a href="server-dependencies.topic#using-version-catalog">
            Ktor 버전 카탈로그</a>를 사용합니다.
        </note>
    </TabItem>
    <TabItem title="Gradle (Groovy)" group-key="groovy">
        <code-block lang="Groovy" code="            implementation %ktor_version_catalog_name%"/>
        <note>
            위 코드 스니펫은 Ktor 의존성을 지정하기 위해 <a href="server-dependencies.topic#using-version-catalog">
            Ktor 버전 카탈로그</a>를 사용합니다.
        </note>
    </TabItem>
    <TabItem title="Maven" group-key="maven">
        <code-block lang="XML" code="            &lt;dependency&gt;&#10;                &lt;groupId&gt;io.ktor&lt;/groupId&gt;&#10;                &lt;artifactId&gt;%artifact_name%-jvm&lt;/artifactId&gt;&#10;                &lt;version&gt;${ktor_version}&lt;/version&gt;&#10;            &lt;/dependency&gt;"/>
    </TabItem>
</Tabs>

#### ProtoBuf {id="add_protobuf_dependency"}

ProtoBuf를 직렬화 및 역직렬화하려면 빌드 스크립트에 `ktor-serialization-kotlinx-protobuf` 아티팩트를 추가하세요:

<var name="artifact_name" value="ktor-serialization-kotlinx-protobuf"/>
<var name="ktor_version_catalog_name" value="ktorLibs.serialization.kotlinx.protobuf"/>

<Tabs group="languages">
    <TabItem title="Gradle (Kotlin)" group-key="kotlin">
        <code-block lang="Kotlin" code="            implementation(%ktor_version_catalog_name%)"/>
        <note>
            위 코드 스니펫은 Ktor 의존성을 지정하기 위해 <a href="server-dependencies.topic#using-version-catalog">
            Ktor 버전 카탈로그</a>를 사용합니다.
        </note>
    </TabItem>
    <TabItem title="Gradle (Groovy)" group-key="groovy">
        <code-block lang="Groovy" code="            implementation %ktor_version_catalog_name%"/>
        <note>
            위 코드 스니펫은 Ktor 의존성을 지정하기 위해 <a href="server-dependencies.topic#using-version-catalog">
            Ktor 버전 카탈로그</a>를 사용합니다.
        </note>
    </TabItem>
    <TabItem title="Maven" group-key="maven">
        <code-block lang="XML" code="            &lt;dependency&gt;&#10;                &lt;groupId&gt;io.ktor&lt;/groupId&gt;&#10;                &lt;artifactId&gt;%artifact_name%-jvm&lt;/artifactId&gt;&#10;                &lt;version&gt;${ktor_version}&lt;/version&gt;&#10;            &lt;/dependency&gt;"/>
    </TabItem>
</Tabs>

<tip>
    Ktor 클라이언트에 필요한 아티팩트에 대한 자세한 내용은 <Links href="client-dependencies.md" summary="Learn how to add client dependencies to an existing project.">클라이언트 의존성 추가</Links>를 참고하세요.
</tip>

## `ContentNegotiation` 설치 {id="install_plugin"}

`ContentNegotiation` 플러그인을 설치하려면 [클라이언트 구성 블록](client-create-and-configure.md#configure-client)에서 이를 `install()` 함수에 전달합니다:

```kotlin
val client = HttpClient(CIO) {
    install(ContentNegotiation)
}
```

그런 다음 필요한 JSON 직렬화기를 [구성](#configure_serializer)할 수 있습니다.

## 직렬화기 구성 {id="configure_serializer"}

### JSON 직렬화기 {id="register_json"}

<Tabs group="json-libraries">
<TabItem title="kotlinx.serialization" group-key="kotlinx">

애플리케이션에 JSON 직렬화기를 등록하려면 `json()` 함수를 호출합니다:

```kotlin
import io.ktor.client.plugins.contentnegotiation.*
import io.ktor.serialization.kotlinx.json.*

val client = HttpClient(CIO) {
    install(ContentNegotiation) {
        json()
    }
}
```

JSON 직렬화를 커스터마이징하려면 `json()` 생성자에 `Json` 구성을 전달합니다:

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

사용 가능한 구성 옵션은 [`JsonBuilder`](https://kotlinlang.org/api/kotlinx.serialization/kotlinx-serialization-json/kotlinx.serialization.json/-json-builder/)를 참고하세요.

> 전체 예제는 [client-json-kotlinx](https://github.com/ktorio/ktor-documentation/tree/main/codeSnippets/snippets/client-json-kotlinx)를 참고하세요.
>
{style="tip"}

</TabItem>
<TabItem title="Gson" group-key="gson">

애플리케이션에 Gson 직렬화기를 등록하려면 [`gson()`](https://api.ktor.io/ktor-serialization-gson/io.ktor.serialization.gson/gson.html) 함수를 호출합니다:

```kotlin
import io.ktor.client.plugins.contentnegotiation.*
import io.ktor.serialization.gson.*

val client = HttpClient(CIO) {
    install(ContentNegotiation) {
        gson()
    }
}
```

Gson 직렬화를 커스터마이징하려면 `gson()` 함수에 구성 블록을 전달합니다. 사용 가능한 구성 옵션은 [`GsonBuilder`](https://www.javadoc.io/doc/com.google.code.gson/gson/latest/com.google.gson/com/google/gson/GsonBuilder.html)를 참고하세요.

</TabItem>
<TabItem title="Jackson" group-key="jackson">

애플리케이션에 Jackson 직렬화기를 등록하려면 [`jackson()`](https://api.ktor.io/ktor-serialization-jackson/io.ktor.serialization.jackson/jackson.html) 함수를 호출합니다:

```kotlin
import io.ktor.client.plugins.contentnegotiation.*
import io.ktor.serialization.jackson.*

val client = HttpClient(CIO) {
    install(ContentNegotiation) {
        jackson()
    }
}
```

Jackson 직렬화를 커스터마이징하려면 [`ObjectMapper`](https://fasterxml.github.io/jackson-databind/javadoc/2.17.2/com/fasterxml/jackson/databind/ObjectMapper.html)에서 제공하는 설정을 사용하세요:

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

### XML 직렬화기 {id="register_xml"}

애플리케이션에 XML 직렬화기를 등록하려면 `xml()` 함수를 호출합니다:

```kotlin
import io.ktor.client.plugins.contentnegotiation.*
import io.ktor.serialization.kotlinx.xml.*

val client = HttpClient(CIO) {
    install(ContentNegotiation) {
        xml()
    }
}
```

XML 직렬화를 커스터마이징하려면 필요한 옵션을 `xml()` 함수에 전달합니다:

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

### CBOR 직렬화기 {id="register_cbor"}

애플리케이션에 CBOR 직렬화기를 등록하려면 `cbor()` 함수를 호출합니다:

```kotlin
import io.ktor.client.plugins.contentnegotiation.*
import io.ktor.serialization.kotlinx.cbor.*

val client = HttpClient(CIO) {
    install(ContentNegotiation) {
        cbor()
    }
}
```

CBOR 직렬화를 커스터마이징하려면 `cbor()` 생성자에 `Cbor` 구성을 전달합니다:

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

사용 가능한 구성 옵션은 [`CborBuilder`](https://kotlinlang.org/api/kotlinx.serialization/kotlinx-serialization-cbor/kotlinx.serialization.cbor/-cbor-builder/)를 참고하세요.

### ProtoBuf 직렬화기 {id="register_protobuf"}

애플리케이션에 ProtoBuf 직렬화기를 등록하려면 `protobuf()` 함수를 호출합니다:

```kotlin
import io.ktor.client.plugins.contentnegotiation.*
import io.ktor.serialization.kotlinx.protobuf.*

val client = HttpClient(CIO) {
    install(ContentNegotiation) {
        protobuf()
    }
}
```

ProtoBuf 직렬화를 커스터마이징하려면 `protobuf()` 함수에 `ProtoBuf` 구성을 전달합니다:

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

사용 가능한 옵션은 [`ProtoBufBuilder`](https://kotlinlang.org/api/kotlinx.serialization/kotlinx-serialization-protobuf/kotlinx.serialization.protobuf/-proto-buf-builder/)를 참고하세요.

## `Accept` 헤더 구성 {id="configure_accept_header"}

기본적으로 `ContentNegotiation` 플러그인은 나가는 요청의 `Accept` 헤더에 등록된 콘텐츠 타입을 추가합니다.

`Accept` 헤더를 명시적으로 설정하고 플러그인이 등록된 콘텐츠 타입을 추가하지 않도록 하려면, `acceptHeaderMergeStrategy` 속성을 `ContentTypeMergeStrategy.SkipIfPresent`로 설정하세요:

```kotlin
val client = HttpClient(CIO) {
    install(ContentNegotiation) {
        register(ContentType.Application.Json, noOpJsonConverter)
        acceptHeaderMergeStrategy = ContentTypeMergeStrategy.SkipIfPresent
    }
}
```

`SkipIfPresent`를 사용하면 플러그인이 기존 `Accept` 헤더를 유지합니다. 요청에 `Accept` 헤더가 없는 경우 플러그인은 평소처럼 등록된 콘텐츠 타입을 추가합니다.

## 데이터 전송 및 수신 {id="receive_send_data"}

### 데이터 클래스 생성 {id="create_data_class"}

다음 예제에서는 클라이언트가 주고받는 데이터를 나타내기 위해 `Customer` 데이터 클래스를 사용합니다:

```kotlin
data class Customer(val id: Int, val firstName: String, val lastName: String)
```

`kotlinx.serialization`을 사용하는 경우 클래스에 `@Serializable` 애너테이션을 추가하세요:

```kotlin
@Serializable
data class Customer(val id: Int, val firstName: String, val lastName: String)
```

kotlinx.serialization 라이브러리에서는 다음 타입에 대한 직렬화/역직렬화를 지원합니다:

- [내장 클래스](https://github.com/Kotlin/kotlinx.serialization/blob/master/docs/builtin-classes.md)
- [Sequences](https://kotlinlang.org/docs/sequences.html)의 역직렬화
- [Flows](https://kotlinlang.org/docs/flow.html)의 직렬화

### 데이터 전송 {id="send_data"}

[요청](client-requests.md) 본문에 [클래스 인스턴스](#create_data_class)를 전송하려면 `setBody()` 함수를 사용하여 이 인스턴스를 지정하고 `contentType()` 함수를 사용하여 콘텐츠 타입을 설정합니다.

다음 예제는 `Customer` 객체를 JSON으로 전송합니다:

```kotlin
val response: HttpResponse = client.post("http://localhost:8080/customer") {
    contentType(ContentType.Application.Json)
    setBody(Customer(3, "Jet", "Brains"))
}
```

`ContentNegotiation` 플러그인은 구성된 직렬화기를 사용하여 요청 본문을 지정된 형식으로 변환합니다.

등록된 다른 형식으로 데이터를 전송하려면 `ContentType.Application.Xml` 또는 `ContentType.Application.Cbor`와 같이 해당하는 콘텐츠 타입을 지정하세요.

### 데이터 수신 {id="receive_data"}

서버가 지원되는 콘텐츠 타입의 [응답](client-responses.md)을 반환하면, `ContentNegotiation` 플러그인이 응답 본문을 예상되는 타입으로 역직렬화할 수 있습니다.

예를 들어, JSON 응답을 `Customer` 객체로 역직렬화하려면 `body()` 함수를 호출합니다:

```kotlin
val customer: Customer = client.get("http://localhost:8080/customer/3").body()
```

> 전체 예제는 [client-json-kotlinx](https://github.com/ktorio/ktor-documentation/tree/main/codeSnippets/snippets/client-json-kotlinx)를 참고하세요.
>
{style="tip"}