[//]: # (title: Ktor Clientにおけるコンテンツネゴシエーションとシリアライズ)

<show-structure for="chapter" depth="3"/>
<primary-label ref="client-plugin"/>

<var name="plugin_name" value="ContentNegotiation"/>
<var name="artifact_name" value="ktor-client-content-negotiation"/>
<var name="ktor_version_catalog_name" value="ktorLibs.client.contentNegotiation"/>

<tldr>
<p>
<b>必要な依存関係</b>: <code>io.ktor:%artifact_name%</code>, <code>kotlinx.serialization</code>
</p>
<var name="example_name" value="client-json-kotlinx"/>

<p>
    <b>コード例</b>:
    <a href="https://github.com/ktorio/ktor-documentation/tree/main/codeSnippets/snippets/%example_name%">
        %example_name%
    </a>
</p>

</tldr>

<link-summary>
ContentNegotiationプラグインには主に2つの目的があります: クライアントとサーバー間でのメディアタイプのネゴシエーション、およびリクエスト送信時とレスポンス受信時における特定フォーマットでのコンテンツのシリアライズ/デシリアライズです。
</link-summary>

[`ContentNegotiation`](https://api.ktor.io/ktor-client-content-negotiation/io.ktor.client.plugins.contentnegotiation/-content-negotiation)
プラグインには、主に2つの目的があります:
* `Accept` および `Content-Type` ヘッダーを使用した、クライアントとサーバー間でのメディアタイプのネゴシエーション。
* サポートされているフォーマットでの[リクエスト](client-requests.md)ボディのシリアライズおよび[レスポンス](client-responses.md)ボディのデシリアライズ。Ktorは、JSON、XML、CBOR、ProtoBufの組み込みサポートを提供しています。

> サーバー側では、Ktorはコンテンツのシリアライズおよびデシリアライズ用に [`ContentNegotiation`](server-serialization.md) プラグインを提供しています。
>
{style="tip"}

## 依存関係の追加 {id="add_dependencies"}

### コンテンツネゴシエーション {id="add_content_negotiation_dependency"}

<p>
    <code>%plugin_name%</code> を使用するには、ビルドスクリプトに <code>%artifact_name%</code> アーティファクトを追加します:
</p>

<Tabs group="languages">
    <TabItem title="Gradle (Kotlin)" group-key="kotlin">
        <code-block lang="Kotlin" code="            implementation(%ktor_version_catalog_name%)"/>
        <note>
            上記のコードスニペットでは、Ktorの依存関係を指定するために <a href="server-dependencies.topic#using-version-catalog">
            Ktor バージョンカタログ</a> を使用しています。
        </note>
    </TabItem>
    <TabItem title="Gradle (Groovy)" group-key="groovy">
        <code-block lang="Groovy" code="            implementation %ktor_version_catalog_name%"/>
        <note>
            上記のコードスニペットでは、Ktorの依存関係を指定するために <a href="server-dependencies.topic#using-version-catalog">
            Ktor バージョンカタログ</a> を使用しています。
        </note>
    </TabItem>
    <TabItem title="Maven" group-key="maven">
        <code-block lang="XML" code="            &lt;dependency&gt;&#10;                &lt;groupId&gt;io.ktor&lt;/groupId&gt;&#10;                &lt;artifactId&gt;%artifact_name%-jvm&lt;/artifactId&gt;&#10;                &lt;version&gt;${ktor_version}&lt;/version&gt;&#10;            &lt;/dependency&gt;"/>
    </TabItem>
</Tabs>

### シリアライズ {id="serialization_dependency"}

特定のフォーマット用のシリアライザーには追加のアーティファクトが必要です。含まれているアーティファクトに応じて、Ktorは自動的にデフォルトのシリアライザーを選択します。必要に応じて、シリアライザーを明示的に[指定](#configure_serializer)して設定することもできます。

`kotlinx.serialization` コンバーターを使用する前に、Kotlin serializationプラグインを追加します:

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

JSONデータをシリアライズおよびデシリアライズするには、次のいずれかのアーティファクトをプロジェクトに追加します:

<Tabs group="json-libraries">
<TabItem title="kotlinx.serialization" group-key="kotlinx">

`kotlinx.serialization` を使用するには、ビルドスクリプトに `ktor-serialization-kotlinx-json` アーティファクトを追加します:

<var name="artifact_name" value="ktor-serialization-kotlinx-json"/>
<var name="ktor_version_catalog_name" value="ktorLibs.serialization.kotlinx.json"/>

<Tabs group="languages">
    <TabItem title="Gradle (Kotlin)" group-key="kotlin">
        <code-block lang="Kotlin" code="            implementation(%ktor_version_catalog_name%)"/>
        <note>
            上記のコードスニペットでは、Ktorの依存関係を指定するために <a href="server-dependencies.topic#using-version-catalog">
            Ktor バージョンカタログ</a> を使用しています。
        </note>
    </TabItem>
    <TabItem title="Gradle (Groovy)" group-key="groovy">
        <code-block lang="Groovy" code="            implementation %ktor_version_catalog_name%"/>
        <note>
            上記のコードスニペットでは、Ktorの依存関係を指定するために <a href="server-dependencies.topic#using-version-catalog">
            Ktor バージョンカタログ</a> を使用しています。
        </note>
    </TabItem>
    <TabItem title="Maven" group-key="maven">
        <code-block lang="XML" code="            &lt;dependency&gt;&#10;                &lt;groupId&gt;io.ktor&lt;/groupId&gt;&#10;                &lt;artifactId&gt;%artifact_name%-jvm&lt;/artifactId&gt;&#10;                &lt;version&gt;${ktor_version}&lt;/version&gt;&#10;            &lt;/dependency&gt;"/>
    </TabItem>
</Tabs>

</TabItem>
<TabItem title="Gson" group-key="gson">

Gsonを使用するには、ビルドスクリプトに `ktor-serialization-gson` アーティファクトを追加します:

<var name="artifact_name" value="ktor-serialization-gson"/>
<var name="ktor_version_catalog_name" value="ktorLibs.serialization.gson"/>

<Tabs group="languages">
    <TabItem title="Gradle (Kotlin)" group-key="kotlin">
        <code-block lang="Kotlin" code="            implementation(%ktor_version_catalog_name%)"/>
        <note>
            上記のコードスニペットでは、Ktorの依存関係を指定するために <a href="server-dependencies.topic#using-version-catalog">
            Ktor バージョンカタログ</a> を使用しています。
        </note>
    </TabItem>
    <TabItem title="Gradle (Groovy)" group-key="groovy">
        <code-block lang="Groovy" code="            implementation %ktor_version_catalog_name%"/>
        <note>
            上記のコードスニペットでは、Ktorの依存関係を指定するために <a href="server-dependencies.topic#using-version-catalog">
            Ktor バージョンカタログ</a> を使用しています。
        </note>
    </TabItem>
    <TabItem title="Maven" group-key="maven">
        <code-block lang="XML" code="            &lt;dependency&gt;&#10;                &lt;groupId&gt;io.ktor&lt;/groupId&gt;&#10;                &lt;artifactId&gt;%artifact_name%-jvm&lt;/artifactId&gt;&#10;                &lt;version&gt;${ktor_version}&lt;/version&gt;&#10;            &lt;/dependency&gt;"/>
    </TabItem>
</Tabs>

</TabItem>
<TabItem title="Jackson" group-key="jackson">

Jacksonを使用するには、ビルドスクリプトに `ktor-serialization-jackson` アーティファクトを追加します:

<var name="artifact_name" value="ktor-serialization-jackson"/>
<var name="ktor_version_catalog_name" value="ktorLibs.serialization.jackson"/>

<Tabs group="languages">
    <TabItem title="Gradle (Kotlin)" group-key="kotlin">
        <code-block lang="Kotlin" code="            implementation(%ktor_version_catalog_name%)"/>
        <note>
            上記のコードスニペットでは、Ktorの依存関係を指定するために <a href="server-dependencies.topic#using-version-catalog">
            Ktor バージョンカタログ</a> を使用しています。
        </note>
    </TabItem>
    <TabItem title="Gradle (Groovy)" group-key="groovy">
        <code-block lang="Groovy" code="            implementation %ktor_version_catalog_name%"/>
        <note>
            上記のコードスニペットでは、Ktorの依存関係を指定するために <a href="server-dependencies.topic#using-version-catalog">
            Ktor バージョンカタログ</a> を使用しています。
        </note>
    </TabItem>
    <TabItem title="Maven" group-key="maven">
        <code-block lang="XML" code="            &lt;dependency&gt;&#10;                &lt;groupId&gt;io.ktor&lt;/groupId&gt;&#10;                &lt;artifactId&gt;%artifact_name%-jvm&lt;/artifactId&gt;&#10;                &lt;version&gt;${ktor_version}&lt;/version&gt;&#10;            &lt;/dependency&gt;"/>
    </TabItem>
</Tabs>

</TabItem>
</Tabs>

#### XML {id="add_xml_dependency"}

XMLをシリアライズおよびデシリアライズするには、ビルドスクリプトに `ktor-serialization-kotlinx-xml` アーティファクトを追加します:

<var name="artifact_name" value="ktor-serialization-kotlinx-xml"/>
<var name="ktor_version_catalog_name" value="ktorLibs.serialization.kotlinx.xml"/>

<Tabs group="languages">
    <TabItem title="Gradle (Kotlin)" group-key="kotlin">
        <code-block lang="Kotlin" code="            implementation(%ktor_version_catalog_name%)"/>
        <note>
            上記のコードスニペットでは、Ktorの依存関係を指定するために <a href="server-dependencies.topic#using-version-catalog">
            Ktor バージョンカタログ</a> を使用しています。
        </note>
    </TabItem>
    <TabItem title="Gradle (Groovy)" group-key="groovy">
        <code-block lang="Groovy" code="            implementation %ktor_version_catalog_name%"/>
        <note>
            上記のコードスニペットでは、Ktorの依存関係を指定するために <a href="server-dependencies.topic#using-version-catalog">
            Ktor バージョンカタログ</a> を使用しています。
        </note>
    </TabItem>
    <TabItem title="Maven" group-key="maven">
        <code-block lang="XML" code="            &lt;dependency&gt;&#10;                &lt;groupId&gt;io.ktor&lt;/groupId&gt;&#10;                &lt;artifactId&gt;%artifact_name%-jvm&lt;/artifactId&gt;&#10;                &lt;version&gt;${ktor_version}&lt;/version&gt;&#10;            &lt;/dependency&gt;"/>
    </TabItem>
</Tabs>

#### CBOR {id="add_cbor_dependency"}

CBORをシリアライズおよびデシリアライズするには、ビルドスクリプトに `ktor-serialization-kotlinx-cbor` アーティファクトを追加します:

<var name="artifact_name" value="ktor-serialization-kotlinx-cbor"/>
<var name="ktor_version_catalog_name" value="ktorLibs.serialization.kotlinx.cbor"/>

<Tabs group="languages">
    <TabItem title="Gradle (Kotlin)" group-key="kotlin">
        <code-block lang="Kotlin" code="            implementation(%ktor_version_catalog_name%)"/>
        <note>
            上記のコードスニペットでは、Ktorの依存関係を指定するために <a href="server-dependencies.topic#using-version-catalog">
            Ktor バージョンカタログ</a> を使用しています。
        </note>
    </TabItem>
    <TabItem title="Gradle (Groovy)" group-key="groovy">
        <code-block lang="Groovy" code="            implementation %ktor_version_catalog_name%"/>
        <note>
            上記のコードスニペットでは、Ktorの依存関係を指定するために <a href="server-dependencies.topic#using-version-catalog">
            Ktor バージョンカタログ</a> を使用しています。
        </note>
    </TabItem>
    <TabItem title="Maven" group-key="maven">
        <code-block lang="XML" code="            &lt;dependency&gt;&#10;                &lt;groupId&gt;io.ktor&lt;/groupId&gt;&#10;                &lt;artifactId&gt;%artifact_name%-jvm&lt;/artifactId&gt;&#10;                &lt;version&gt;${ktor_version}&lt;/version&gt;&#10;            &lt;/dependency&gt;"/>
    </TabItem>
</Tabs>

#### ProtoBuf {id="add_protobuf_dependency"}

ProtoBufをシリアライズおよびデシリアライズするには、ビルドスクリプトに `ktor-serialization-kotlinx-protobuf` アーティファクトを追加します:

<var name="artifact_name" value="ktor-serialization-kotlinx-protobuf"/>
<var name="ktor_version_catalog_name" value="ktorLibs.serialization.kotlinx.protobuf"/>

<Tabs group="languages">
    <TabItem title="Gradle (Kotlin)" group-key="kotlin">
        <code-block lang="Kotlin" code="            implementation(%ktor_version_catalog_name%)"/>
        <note>
            上記のコードスニペットでは、Ktorの依存関係を指定するために <a href="server-dependencies.topic#using-version-catalog">
            Ktor バージョンカタログ</a> を使用しています。
        </note>
    </TabItem>
    <TabItem title="Gradle (Groovy)" group-key="groovy">
        <code-block lang="Groovy" code="            implementation %ktor_version_catalog_name%"/>
        <note>
            上記のコードスニペットでは、Ktorの依存関係を指定するために <a href="server-dependencies.topic#using-version-catalog">
            Ktor バージョンカタログ</a> を使用しています。
        </note>
    </TabItem>
    <TabItem title="Maven" group-key="maven">
        <code-block lang="XML" code="            &lt;dependency&gt;&#10;                &lt;groupId&gt;io.ktor&lt;/groupId&gt;&#10;                &lt;artifactId&gt;%artifact_name%-jvm&lt;/artifactId&gt;&#10;                &lt;version&gt;${ktor_version}&lt;/version&gt;&#10;            &lt;/dependency&gt;"/>
    </TabItem>
</Tabs>

<tip>
    Ktorクライアントに必要なアーティファクトの詳細については、<Links href="client-dependencies.md" summary="既存のプロジェクトにクライアントの依存関係を追加する方法を学びます。">クライアントの依存関係の追加</Links>を参照してください。
</tip>

## `ContentNegotiation` のインストール {id="install_plugin"}

`ContentNegotiation` プラグインをインストールするには、[クライアント設定ブロック](client-create-and-configure.md#configure-client)内で `install()` 関数に渡します:

```kotlin
val client = HttpClient(CIO) {
    install(ContentNegotiation)
}
```

その後、必要なJSONシリアライザーを[設定](#configure_serializer)できます。

## シリアライザーの設定 {id="configure_serializer"}

### JSONシリアライザー {id="register_json"}

<Tabs group="json-libraries">
<TabItem title="kotlinx.serialization" group-key="kotlinx">

アプリケーションにJSONシリアライザーを登録するには、`json()` 関数を呼び出します:

```kotlin
import io.ktor.client.plugins.contentnegotiation.*
import io.ktor.serialization.kotlinx.json.*

val client = HttpClient(CIO) {
    install(ContentNegotiation) {
        json()
    }
}
```

JSONシリアライズをカスタマイズするには、`json()` コンストラクターに `Json` 設定を渡します:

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

利用可能な設定オプションについては、[`JsonBuilder`](https://kotlinlang.org/api/kotlinx.serialization/kotlinx-serialization-json/kotlinx.serialization.json/-json-builder/) を参照してください。

> 完全な例については、[client-json-kotlinx](https://github.com/ktorio/ktor-documentation/tree/main/codeSnippets/snippets/client-json-kotlinx) を参照してください。
>
{style="tip"}

</TabItem>
<TabItem title="Gson" group-key="gson">

アプリケーションにGsonシリアライザーを登録するには、[`gson()`](https://api.ktor.io/ktor-serialization-gson/io.ktor.serialization.gson/gson.html) 関数を呼び出します:

```kotlin
import io.ktor.client.plugins.contentnegotiation.*
import io.ktor.serialization.gson.*

val client = HttpClient(CIO) {
    install(ContentNegotiation) {
        gson()
    }
}
```

Gsonシリアライズをカスタマイズするには、`gson()` 関数に設定ブロックを渡します。利用可能な設定オプションについては、[`GsonBuilder`](https://www.javadoc.io/doc/com.google.code.gson/gson/latest/com.google.gson/com/google/gson/GsonBuilder.html) を参照してください。

</TabItem>
<TabItem title="Jackson" group-key="jackson">

アプリケーションにJacksonシリアライザーを登録するには、[`jackson()`](https://api.ktor.io/ktor-serialization-jackson/io.ktor.serialization.jackson/jackson.html) 関数を呼び出します:

```kotlin
import io.ktor.client.plugins.contentnegotiation.*
import io.ktor.serialization.jackson.*

val client = HttpClient(CIO) {
    install(ContentNegotiation) {
        jackson()
    }
}
```

Jacksonシリアライズをカスタマイズするには、[`ObjectMapper`](https://fasterxml.github.io/jackson-databind/javadoc/2.17.2/com/fasterxml/jackson/databind/ObjectMapper.html) が提供する設定を使用します:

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

### XMLシリアライザー {id="register_xml"}

アプリケーションにXMLシリアライザーを登録するには、`xml()` 関数を呼び出します:

```kotlin
import io.ktor.client.plugins.contentnegotiation.*
import io.ktor.serialization.kotlinx.xml.*

val client = HttpClient(CIO) {
    install(ContentNegotiation) {
        xml()
    }
}
```

XMLシリアライズをカスタマイズするには、`xml()` 関数に必要なオプションを渡します:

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

### CBORシリアライザー {id="register_cbor"}

アプリケーションにCBORシリアライザーを登録するには、`cbor()` 関数を呼び出します:

```kotlin
import io.ktor.client.plugins.contentnegotiation.*
import io.ktor.serialization.kotlinx.cbor.*

val client = HttpClient(CIO) {
    install(ContentNegotiation) {
        cbor()
    }
}
```

CBORシリアライズをカスタマイズするには、`cbor()` コンストラクターに `Cbor` 設定を渡します:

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

利用可能な設定オプションについては、[`CborBuilder`](https://kotlinlang.org/api/kotlinx.serialization/kotlinx-serialization-cbor/kotlinx.serialization.cbor/-cbor-builder/) を参照してください。

### ProtoBufシリアライザー {id="register_protobuf"}

アプリケーションにProtoBufシリアライザーを登録するには、`protobuf()` 関数を呼び出します:

```kotlin
import io.ktor.client.plugins.contentnegotiation.*
import io.ktor.serialization.kotlinx.protobuf.*

val client = HttpClient(CIO) {
    install(ContentNegotiation) {
        protobuf()
    }
}
```

ProtoBufシリアライズをカスタマイズするには、`protobuf()` 関数に `ProtoBuf` 設定を渡します:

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

利用可能なオプションについては、[`ProtoBufBuilder`](https://kotlinlang.org/api/kotlinx.serialization/kotlinx-serialization-protobuf/kotlinx.serialization.protobuf/-proto-buf-builder/) を参照してください。

## `Accept` ヘッダーの設定 {id="configure_accept_header"}

デフォルトでは、`ContentNegotiation` プラグインは送信リクエストの `Accept` ヘッダーに登録済みのコンテンツタイプを追加します。

明示的に `Accept` ヘッダーを設定し、プラグインによって登録済みコンテンツタイプが追加されないようにしたい場合は、`acceptHeaderMergeStrategy` プロパティを `ContentTypeMergeStrategy.SkipIfPresent` に設定します:

```kotlin
val client = HttpClient(CIO) {
    install(ContentNegotiation) {
        register(ContentType.Application.Json, noOpJsonConverter)
        acceptHeaderMergeStrategy = ContentTypeMergeStrategy.SkipIfPresent
    }
}
```

`SkipIfPresent` を指定すると、プラグインは既存の `Accept` ヘッダーを保持します。リクエストに `Accept` ヘッダーが含まれていない場合、プラグインは通常どおり登録されたコンテンツタイプを追加します。

## データの送受信 {id="receive_send_data"}

### データクラスの作成 {id="create_data_class"}

以下の例では、クライアントが送受信するデータを表すために `Customer` データクラスを使用しています:

```kotlin
data class Customer(val id: Int, val firstName: String, val lastName: String)
```

`kotlinx.serialization` を使用する場合は、クラスに `@Serializable` アノテーションを付与します:

```kotlin
@Serializable
data class Customer(val id: Int, val firstName: String, val lastName: String)
```

kotlinx.serializationライブラリでは、以下の型のシリアライズ/デシリアライズがサポートされています:

- [組み込みクラス (Builtin classes)](https://github.com/Kotlin/kotlinx.serialization/blob/master/docs/builtin-classes.md)
- [Sequence](https://kotlinlang.org/docs/sequences.html) のデシリアライズ
- [Flow](https://kotlinlang.org/docs/flow.html) のシリアライズ

### データの送信 {id="send_data"}

[リクエスト](client-requests.md)ボディで[クラスのインスタンス](#create_data_class)を送信するには、`setBody()` 関数を使用してこのインスタンスを割り当て、`contentType()` 関数を使用してコンテンツタイプを設定します。

以下の例では、`Customer` オブジェクトをJSONとして送信します:

```kotlin
val response: HttpResponse = client.post("http://localhost:8080/customer") {
    contentType(ContentType.Application.Json)
    setBody(Customer(3, "Jet", "Brains"))
}
```

`ContentNegotiation` プラグインは、設定されたシリアライザーを使用してリクエストボディを指定されたフォーマットに変換します。

別の登録済みフォーマットでデータを送信するには、`ContentType.Application.Xml` や `ContentType.Application.Cbor` など、対応するコンテンツタイプを指定します。

### データの受信 {id="receive_data"}

サーバーがサポートされているコンテンツタイプを含む[レスポンス](client-responses.md)を返した場合、`ContentNegotiation` プラグインはレスポンスボディを期待される型にデシリアライズできます。

例えば、JSONレスポンスを `Customer` オブジェクトにデシリアライズするには、`body()` 関数を呼び出します:

```kotlin
val customer: Customer = client.get("http://localhost:8080/customer/3").body()
```

> 完全な例については、[client-json-kotlinx](https://github.com/ktorio/ktor-documentation/tree/main/codeSnippets/snippets/client-json-kotlinx) を参照してください。
>
{style="tip"}