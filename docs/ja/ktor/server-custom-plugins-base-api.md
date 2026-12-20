[//]: # (title: カスタムプラグイン - ベース API)

<show-structure for="chapter" depth="2"/>

<tldr>
<var name="example_name" value="custom-plugin-base-api"/>

<p>
    <b>コード例</b>:
    <a href="https://github.com/ktorio/ktor-documentation/tree/main/codeSnippets/snippets/%example_name%">
        %example_name%
    </a>
</p>

</tldr>

Ktor は、複数のアプリケーション間で再利用可能な機能を実装するカスタム[プラグイン](server-plugins.md)を開発するためのベース API を提供しています。

ベース API を使用すると、さまざまな[パイプライン](#pipelines)フェーズをインターセプトし、リクエストとレスポンスの処理にカスタムロジックを追加できます。例えば、`Monitoring` フェーズをインターセプトして受信リクエストのログを記録したり、メトリクスを収集したりできます。

## プラグインの作成 {id="create"}

ベース API を使用してカスタムプラグインを作成するには、以下の手順を行います。

1. プラグインクラスを作成し、プラグインインターフェースを実装する[コンパニオンオブジェクトを宣言](#create-companion)します。
2. コンパニオンオブジェクト内に `key` プロパティと `install()` 関数を[実装](#implement)します。
3. [プラグインの設定](#plugin-configuration)を提供します。
4. 必要なパイプラインフェーズをインターセプトして[呼び出しを処理](#call-handling)します。
5. [プラグインをインストール](#install)します。

### コンパニオンオブジェクトの作成 {id="create-companion"}

カスタムプラグインのクラスには、以下のいずれかのインターフェースを実装するコンパニオンオブジェクトが必要です。

* アプリケーションレベルのプラグイン用の [`BaseApplicationPlugin`](https://api.ktor.io/ktor-server-core/io.ktor.server.application/-base-application-plugin/index.html)。
* [特定のルートにインストールされる](server-plugins.md#install-route)プラグイン用の [`BaseRouteScopedPlugin`](https://api.ktor.io/ktor-server-core/io.ktor.server.application/-base-route-scoped-plugin/index.html)。

`BaseApplicationPlugin` インターフェースは、以下の型パラメーターを受け取ります。

* プラグインがサポートするパイプラインの型。
* プラグインの[設定の型](#plugin-configuration)。
* プラグインインスタンスの型。

```kotlin
class CustomHeader() {
    companion object Plugin : BaseApplicationPlugin<ApplicationCallPipeline, Configuration, CustomHeader> {
        // ...
    }
}
```

### 'key' プロパティと 'install()' 関数の実装 {id="implement"}

`BaseApplicationPlugin` を実装するコンパニオンオブジェクトは、以下を定義する必要があります。

* `key` プロパティはプラグインを識別します。Ktor はプラグインインスタンスをアプリケーションの属性（attributes）に保存し、このキーを使用してプラグインインスタンスにアクセスします。
* `install()` 関数はプラグインを設定します。この関数内で必要なパイプラインフェーズをインターセプトし、プラグインインスタンスを返します。[呼び出しの処理](#call-handling)セクションでは、パイプラインフェーズをインターセプトする方法を説明しています。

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

### 呼び出しの処理 {id="call-handling"}

カスタムプラグインでは、[既存のパイプラインフェーズ](#pipelines)または新しく定義されたフェーズをインターセプトすることで、リクエストとレスポンスを処理できます。例えば、[Authentication](server-auth.md) プラグインは、デフォルトのパイプラインに `Authenticate` と `Challenge` のカスタムフェーズを追加します。

特定のフェーズをインターセプトすることで、呼び出し処理の特定のステージにアクセスできます。

* `ApplicationCallPipeline.Monitoring`: リクエストのログ記録、メトリクス、トレーシング、および同様の監視タスクにこのフェーズを使用します。
* `ApplicationCallPipeline.Plugins`: 呼び出しの処理や、カスタムヘッダーの追加などのレスポンスパラメーターの変更にこのフェーズを使用します。
* `ApplicationReceivePipeline.Transform` および `ApplicationSendPipeline.Transform`: クライアントから受信したデータやクライアントに送信するデータへのアクセスおよび[変換](#transform)にこれらのフェーズを使用します。

次の例では、`ApplicationCallPipeline.Plugins` フェーズをインターセプトし、各レスポンスにカスタムヘッダーを追加します。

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

この例では、ヘッダー名と値がハードコードされています。プラグインを再利用可能にするには、ユーザーがヘッダー名と値を指定できるように[設定を提供](#plugin-configuration)します。

> カスタムプラグインは、呼び出しに関連付けられた値を異なるハンドラー間で共有できます。詳細については、[呼び出し状態の共有](server-custom-plugins.md#call-state)を参照してください。
>
{style="tip"}

### プラグイン設定の提供 {id="plugin-configuration"}

[前のセクション](#call-handling)では、事前に定義されたカスタムヘッダーを各レスポンスに追加するプラグインの作成方法を説明しました。このプラグインを再利用可能にするには、ユーザーがヘッダー名と値を指定できるように設定を定義します。

まず、プラグインクラス内に設定クラスを定義します。

```kotlin
class Configuration {
    var headerName = "Custom-Header-Name"
    var headerValue = "Default value"
}
```

プラグインのインストール中にプラグインの設定プロパティを更新できます。プラグインがこれらの値をインターセプターで使用する場合は、`install()` 関数内のローカル変数に格納します。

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

次に、`install()` 関数内で設定を読み取り、そのプロパティを使用します。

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

### プラグインのインストール {id="install"}

カスタムプラグインをアプリケーションに[インストール](server-plugins.md#install)するには、`Application.install()` 関数を呼び出し、必要な[設定](#plugin-configuration)パラメーターを渡します。

```kotlin
install(CustomHeader) {
    headerName = "X-Custom-Header"
    headerValue = "Hello, world!"
}
```

## 例 {id="examples"}

以下の例は、ベース API を使用して構築されたいくつかのカスタムプラグインを示しています。

> 実行可能な完全なプロジェクトについては、[custom-plugin-base-api](https://github.com/ktorio/ktor-documentation/blob/%ktor_version%/codeSnippets/snippets/custom-plugin-base-api) を参照してください。
>
{style="tip"}

### リクエストのロギング {id="request-logging"}

次の例では、受信リクエストをログに記録するカスタムプラグインを作成します。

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

### カスタムヘッダー {id="custom-header"}

次の例では、各レスポンスにカスタムヘッダーを追加するプラグインを作成します。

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

### ボディの変換 {id="transform"}

次の例では、リクエストおよびレスポンスのボディを変換するプラグインを作成します。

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

## パイプライン {id="pipelines"}

Ktor における [`Pipeline`](https://api.ktor.io/ktor-utils/io.ktor.util.pipeline/-pipeline/index.html) は、1つ以上の順序付けられたフェーズにグループ化されたインターセプターのコレクションです。各インターセプターは、リクエスト処理の継続前後にカスタムロジックを実行できます。

[`ApplicationCallPipeline`](https://api.ktor.io/ktor-server-core/io.ktor.server.application/-application-call-pipeline/index.html) は、アプリケーションの呼び出しを実行します。以下のフェーズを定義しています。

* `Setup`: 呼び出しとその属性を処理のために準備します。
* `Monitoring`: 呼び出しをトレースします。このフェーズは、リクエストのログ記録、メトリクス、エラー処理、および同様のタスクに使用します。
* `Plugins`: 呼び出しを処理します。ほとんどのプラグインはこのフェーズをインターセプトします。
* `Call`: 呼び出しを完了します。
* `Fallback`: 以前のフェーズで処理されなかった呼び出しを処理します。

## パイプラインフェーズと新しい API ハンドラーのマッピング {id="mapping"}

簡素化された[カスタムプラグイン API](server-custom-plugins.md) を使用してカスタムプラグインを作成できます。ほとんどの場合、この API ではパイプラインやフェーズといった Ktor の内部概念に関する直接的な知識は必要ありません。代わりに、[リクエストとレスポンスの処理](server-custom-plugins.md#call-handling)のさまざまなステージに対応する `onCall()`、`onCallReceive()`、`onCallRespond()` などのハンドラーが提供されます。

次の表は、ベース API のパイプラインフェーズが簡素化された API ハンドラーにどのようにマッピングされるかを示しています。

| ベース API                               | 新しい API                                                          |
|----------------------------------------|---------------------------------------------------------------------|
| `ApplicationCallPipeline.Setup` の前   | [`on(CallFailed)`](server-custom-plugins.md#other)                  |
| `ApplicationCallPipeline.Setup`        | [`on(CallSetup)`](server-custom-plugins.md#other)                   |
| `ApplicationCallPipeline.Plugins`      | [`onCall()`](server-custom-plugins.md#on-call)                      |
| `ApplicationCallPipeline.Call`         | [`onCallValidators()`](server-custom-plugins.md#on-call-validators) |
| `ApplicationReceivePipeline.Transform` | [`onCallReceive()`](server-custom-plugins.md#on-call-receive)       |
| `ApplicationSendPipeline.Transform`    | [`onCallRespond()`](server-custom-plugins.md#on-call-respond)       |
| `ApplicationSendPipeline.After`        | [`on(ResponseBodyReadyForSend)`](server-custom-plugins.md#other)    |
| `ApplicationSendPipeline.Engine`       | [`on(ResponseSent)`](server-custom-plugins.md#other)                |
| `Authentication.ChallengePhase` の後   | [`on(AuthenticationChecked)`](server-custom-plugins.md#other)       |