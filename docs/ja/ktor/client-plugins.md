[//]: # (title: クライアントプラグイン)

<link-summary>
ロギング、シリアライゼーション、認可などの一般的な機能を追加するためのクライアントプラグインの使用方法を学びます。
</link-summary>

多くのアプリケーションでは、[ロギング](client-logging.md)、[シリアライゼーション](client-serialization.md)、[認可](client-auth.md)など、コアアプリケーションロジックに含まれない共通機能が必要になります。Ktorでは、これらの機能はクライアント_プラグイン_によって提供されます。

## プラグインの依存関係の追加 {id="plugin-dependency"}

一部のプラグインには追加の[依存関係](client-dependencies.md)が必要です。例えば、[Logging](client-logging.md)プラグインを使用するには、ビルドスクリプトに `ktor-client-logging` アーティファクトを追加する必要があります。

<var name="artifact_name" value="ktor-client-logging"/>
<var name="ktor_version_catalog_name" value="ktorLibs.client.logging"/>

<Tabs group="languages">
    <TabItem title="Gradle (Kotlin)" group-key="kotlin">
        <code-block lang="Kotlin" code="            implementation(%ktor_version_catalog_name%)"/>
        <note>
            上記のコードスニペットでは、Ktorの依存関係を指定するために<a href="server-dependencies.topic#using-version-catalog">
            Ktorバージョンカタログ</a>を使用しています。
        </note>
    </TabItem>
    <TabItem title="Gradle (Groovy)" group-key="groovy">
        <code-block lang="Groovy" code="            implementation %ktor_version_catalog_name%"/>
        <note>
            上記のコードスニペットでは、Ktorの依存関係を指定するために<a href="server-dependencies.topic#using-version-catalog">
            Ktorバージョンカタログ</a>を使用しています。
        </note>
    </TabItem>
    <TabItem title="Maven" group-key="maven">
        <code-block lang="XML" code="            &lt;dependency&gt;&#10;                &lt;groupId&gt;io.ktor&lt;/groupId&gt;&#10;                &lt;artifactId&gt;%artifact_name%-jvm&lt;/artifactId&gt;&#10;                &lt;version&gt;${ktor_version}&lt;/version&gt;&#10;            &lt;/dependency&gt;"/>
    </TabItem>
</Tabs>

各プラグインのドキュメントには、必要な依存関係が記載されています。

## プラグインのインストール {id="install"}

プラグインをインストールするには、[クライアント構成ブロック](client-create-and-configure.md#configure-client)内の `install()` 関数に渡します。

例えば、`Logging` プラグインのインストールは次のようになります。

```kotlin
import io.ktor.client.*
import io.ktor.client.engine.cio.*
import io.ktor.client.plugins.logging.*

val client = HttpClient(CIO) {
    install(Logging)
}
```

### プラグインのインストールまたは置換 {id="install_or_replace"}

共有クライアント構成コードなどによって、プラグインが既にインストールされている場合があります。そのような場合、`installOrReplace()` 関数を使用してその構成を置き換えることができます。

```kotlin
val client = HttpClient(CIO) {
    installOrReplace(ContentNegotiation) {
        // ...
    }
}
```

この関数は、プラグインが存在しない場合はインストールし、既にインストールされている場合はその既存の構成を置き換えます。

## プラグインの設定 {id="configure_plugin"}

ほとんどのプラグインは、`install` ブロック内で設定できる構成オプションを公開しています。

例えば、[`Logging`](client-logging.md) プラグインでは、ロガー、ログレベル、ログメッセージをフィルタリングする条件を指定できます。

```kotlin
val client = HttpClient(CIO) {
    install(Logging) {
        logger = Logger.DEFAULT
        level = LogLevel.HEADERS
        filter { request ->
            request.url.host.contains("ktor.io")
        }
        sanitizeHeader { header -> header == HttpHeaders.Authorization }
    }
}
```

## カスタムプラグインの作成 {id="custom"}

既存のプラグインが要件を満たさない場合は、独自のカスタムクライアントプラグインを作成できます。カスタムプラグインを使用すると、リクエストやレスポンスをインターセプトし、再利用可能な動作を実装できます。

詳細については、[カスタムクライアントプラグイン](client-custom-plugins.md)を参照してください。