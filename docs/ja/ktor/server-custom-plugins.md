[//]: # (title: カスタムサーバープラグイン)

<show-structure for="chapter" depth="2"/>

<tldr>
<var name="example_name" value="custom-plugin"/>

<p>
    <b>コード例</b>:
    <a href="https://github.com/ktorio/ktor-documentation/tree/main/codeSnippets/snippets/%example_name%">
        %example_name%
    </a>
</p>

</tldr>

<link-summary>
独自のカスタムプラグインを作成する方法を学びます。
</link-summary>

Ktorでは、独自のカスタム[プラグイン](server-plugins.md)を作成できます。一般に、このAPIを使用するにあたり、パイプラインやフェーズといったKtorの内部概念を理解している必要はありません。代わりに、`onCall()`、`onCallReceive()`、`onCallRespond()`などのハンドラーを使用して、[リクエストおよびレスポンス処理](#call-handling)のさまざまなステージにアクセスします。

## 最初のプラグインの作成とインストール {id="first-plugin"}

このセクションでは、最初のプラグインを作成してインストールする方法を学びます。

[新規Ktorプロジェクトの作成、オープン、実行](server-create-a-new-project.topic)チュートリアルで作成したアプリケーションを開始プロジェクトとして使用できます。

1. プラグインを作成するには、[`createApplicationPlugin()`](https://api.ktor.io/ktor-server-core/io.ktor.server.application/create-application-plugin.html)関数を呼び出し、プラグイン名を指定します。

   ```kotlin
   import io.ktor.server.application.*
   
   val SimplePlugin = createApplicationPlugin(name = "SimplePlugin") {
       println("SimplePlugin is installed!")
   }
   ```

   この関数は、アプリケーションにインストール可能な`ApplicationPlugin`インスタンスを返します。
   
   > [`createRouteScopedPlugin()`](https://api.ktor.io/ktor-server-core/io.ktor.server.application/create-route-scoped-plugin.html)関数を使用して、[特定のルートにインストール](server-plugins.md#install-route)できるプラグインを作成することもできます。
   >
   {style="tip"}

2. [プラグインをインストール](server-plugins.md#install)するには、アプリケーションの初期化コード内で、作成した`ApplicationPlugin`インスタンスを`Application.install()`関数に渡します。

   ```kotlin
   fun Application.module() {
       install(SimplePlugin)
   }
   ```

3. アプリケーションを[実行](server-run.md)し、コンソール出力にプラグインのメッセージが表示されることを確認します。

   ```Bash
   2021-10-14 14:54:08.269 [main] INFO  Application - Autoreload is disabled because the development mode is off.
   SimplePlugin is installed!
   2021-10-14 14:54:08.900 [main] INFO  Application - Responding at http://0.0.0.0:8080
   ```

> 完全な例については、[SimplePlugin.kt](https://github.com/ktorio/ktor-documentation/blob/%ktor_version%/codeSnippets/snippets/custom-plugin/src/main/kotlin/com/example/plugins/SimplePlugin.kt)を参照してください。
> 
{style="tip"}

## コールの処理 {id="call-handling"}

カスタムプラグインでは、コールのさまざまなステージへのアクセスを提供する一連のハンドラーを使用して、[リクエストの処理](server-requests.md)や[レスポンスの処理](server-responses.md)を行うことができます。

* [`onCall()`](#on-call): リクエストやレスポンスの情報へのアクセスや、ヘッダーなどのレスポンスパラメータの変更を行うことができます。
* [`onCallValidators()`](#on-call-validators): コールの検証を実行できます。ルートスコープのプラグインの場合、バリデータはルートのネスト順に従って実行されます。
* [`onCallReceive()`](#on-call-receive): クライアントから受信したデータを変換できます。
* [`onCallRespond()`](#on-call-respond): クライアントへ送信する前にデータを変換できます。
* [`on()`](#other): コール処理の他のステージや、コール中に発生した例外に対する特定のフックを処理できます。

また、`call.attributes`を使用してハンドラー間で[コールの状態を共有](#call-state)することもできます。

### `onCall()` {id="on-call"}

`onCall()`ハンドラーは、ラムダ引数として`ApplicationCall`を受け取ります。これにより、リクエストやレスポンスの情報にアクセスしたり、[カスタムヘッダーの追加](#custom-header)などレスポンスパラメータを変更したりすることができます。

リクエストまたはレスポンスのボディを変換するには、[`onCallReceive()`](#on-call-receive)および[`onCallRespond()`](#on-call-respond)を使用します。

#### 例 1: リクエストのロギング {id="request-logging"}

次の例では、`onCall()`を使用して受信リクエストのURLをログ出力するプラグインを作成します。

```kotlin
val RequestLoggingPlugin = createApplicationPlugin(name = "RequestLoggingPlugin") {
    onCall { call ->
        call.request.origin.apply {
            println("Request URL: $scheme://$localHost:$localPort$uri")
        }
    }
}
```

このプラグインをインストールすると、リクエストされたURLがコンソールに出力されます。

```Bash
Request URL: http://0.0.0.0:8080/
Request URL: http://0.0.0.0:8080/index
```

#### 例 2: カスタムヘッダーの追加 {id="custom-header"}

次の例では、各レスポンスにカスタムヘッダーを追加するプラグインを作成します。

```kotlin
val CustomHeaderPlugin = createApplicationPlugin(name = "CustomHeaderPlugin") {
    onCall { call ->
        call.response.headers.append("X-Custom-Header", "Hello, world!")
    }
}
```

生成されるレスポンスには、カスタムヘッダーが含まれます。

```HTTP
HTTP/1.1 200 OK
X-Custom-Header: Hello, world!
```

この例では、ヘッダー名と値がハードコードされています。これらを設定可能にするには、[プラグイン設定](#plugin-configuration)を提供します。

### `onCallReceive()` {id="on-call-receive"}

`onCallReceive()`ハンドラーを使用すると、クライアントから受信したデータを変換できます。ハンドラー内で`transformBody()`を呼び出すことで、リクエストボディが`call.receive()`に渡される前に変換します。

クライアントが`text/plain`ボディとして`10`を含む次の`POST`リクエストを送信するとします。

```HTTP
POST http://localhost:8080/transform-data
Content-Type: text/plain

10

```

この[ボディを整数値として受信](server-requests.md#objects)するには、`POST`リクエスト用のルートハンドラーを作成し、`Int`パラメータを指定して`call.receive()`を呼び出す必要があります。

```kotlin
post("/transform-data") {
    val data = call.receive<Int>()
}
```

以下のプラグインは、ボディを整数値として受信し、それに`1`を加算します。

```kotlin
val DataTransformationPlugin = createApplicationPlugin(name = "DataTransformationPlugin") {
    onCallReceive { call ->
        transformBody { data ->
            if (requestedType?.type == Int::class) {
                val line = data.readLine() ?: "1"
                line.toInt() + 1
            } else {
                data
            }
        }
    }
}
```

上記の例では:

* `TransformBodyContext`が[ラムダレシーバー](https://kotlinlang.org/docs/scope-functions.html#context-object-this-or-it)です。その`requestedType`プロパティには、`call.receive()`によって要求された型に関する情報が含まれています。
* `data`引数には、現在のリクエストボディが含まれます。この場合は[`ByteReadChannel`](https://api.ktor.io/ktor-io/io.ktor.utils.io/-byte-read-channel/index.html)であり、`ByteReadChannel.readLine()`でその内容を読み取ります。
* 要求された型が`Int`の場合、プラグインは受信した値を整数に変換して`1`を加算し、変換後の値を返します。それ以外の場合は、ボディを変更せずにそのまま返します。

> 完全な例については、[DataTransformationPlugin.kt](https://github.com/ktorio/ktor-documentation/blob/%ktor_version%/codeSnippets/snippets/custom-plugin/src/main/kotlin/com/example/plugins/DataTransformationPlugin.kt)を参照してください。
>
{style="tip"}

### `onCallRespond()` {id="on-call-respond"}

`onCallRespond()`ハンドラーを使用すると、クライアントに送信される前にデータを変換できます。
このハンドラーは、ルートハンドラーで`call.respond`関数が呼び出されたときに実行されます。

例えば、次のルートを考えてみます。

```kotlin
post("/transform-data") {
    val data = call.receive<Int>()
    call.respond(data)
}
```

`call.respond`を呼び出すと`onCallRespond()`がトリガーされ、クライアントに送信されるデータを変換できるようになります。

`onCallRespond()`内では、`transformBody()`を使用してレスポンスボディを変換します。次の例では、整数のレスポンスに`1`を加算し、文字列に変換します。

```kotlin
onCallRespond { call ->
    transformBody { data ->
        if (data is Int) {
            (data + 1).toString()
        } else {
            data
        }
    }
}
```

> 完全な例については、[DataTransformationPlugin.kt](https://github.com/ktorio/ktor-documentation/blob/%ktor_version%/codeSnippets/snippets/custom-plugin/src/main/kotlin/com/example/plugins/DataTransformationPlugin.kt)を参照してください。
>
{style="tip"}

### `onCallValidators()` {id="on-call-validators"}

`onCallValidators()`ハンドラーを使用すると、受信コールごとに検証を実行できます。

ネストされたルートに複数のバリデータが適用されている場合、親ルートのバリデータは子ルートのバリデータよりも先に実行されます。これにより、認証されたプリンシパルなど、ルート階層のより前の段階で生成された情報をバリデータで使用できます。

例えば、以下のルートスコープのプラグインは、認証ルートによって提供されたプリンシパルにアクセスできます。

```kotlin
val UserValidationPlugin = createRouteScopedPlugin("UserValidationPlugin") {
    onCallValidators { call ->
        val principal = call.principal<UserIdPrincipal>()

        if (principal != null) {
            call.application.log.info("Validating request for ${principal.name}")
        }
    }
}
```

認証後に実行されるよう、認証ルート内にこのプラグインをインストールします。

```kotlin
routing {
    authenticate("auth") {
        install(UserValidationPlugin)
        get("/api") {
            call.respondText("OK")
        }
    }
}
```

ルートスコープの検証順序が重要な場合は、`onCallValidators()`を使用してください。他のバリデータに依存しない一般的なリクエストおよびレスポンスの処理には、代わりに`onCall()`を使用します。

### その他の便利なハンドラー {id="other"}

上記で説明したコールハンドラーに加えて、Ktorはコール処理の他のステージを処理するためのフックセットを提供しています。特定の`Hook`に対するハンドラーを登録するには、`on()`関数を使用します。

利用可能なフックには以下が含まれます。

- `CallSetup`: コール処理の開始時に呼び出されます。
- `ResponseBodyReadyForSend`: レスポンスボディがすべての変換を経て、送信準備が整った後に呼び出されます。
- `ResponseSent`: レスポンスがクライアントへ正常に送信された後に呼び出されます。
- `CallFailed`: コール処理が例外で失敗したときに呼び出されます。
- [`AuthenticationChecked`](https://api.ktor.io/ktor-server-auth/io.ktor.server.auth/-authentication-checked/index.html): [認証](server-auth.md)クレデンシャルがチェックされた後に呼び出されます。このフックを使用して認可（authorization）を実装できます。例については、[custom-plugin-authorization](https://github.com/ktorio/ktor-documentation/blob/%ktor_version%/codeSnippets/snippets/custom-plugin-authorization)を参照してください。

次の例では、`CallSetup`フックを処理します。

```kotlin
on(CallSetup) { call->
    // ...
}
```

> `MonitoringEvent`を使用して、アプリケーションの起動やシャットダウンなどの[アプリケーションイベントを処理](#handle-app-events)することもできます。
> 
{style="tip"}

### コール状態の共有 {id="call-state"}

カスタムプラグインでは、異なるハンドラー間でコールに関連付けられた値を共有できます。
これらの値は、一意の`AttributeKey`を使用して`call.attributes`コレクションに保存されます。

次の例では、`onCall()`が呼び出された時刻を保存し、リクエストボディが読み取られるまでの遅延時間を計算するために`onCallReceive()`でそれを使用します。

```kotlin
val DataTransformationBenchmarkPlugin = createApplicationPlugin(name = "DataTransformationBenchmarkPlugin") {
    val onCallTimeKey = AttributeKey<Long>("onCallTimeKey")
    onCall { call ->
        val onCallTime = System.currentTimeMillis()
        call.attributes.put(onCallTimeKey, onCallTime)
    }

    onCallReceive { call ->
        val onCallTime = call.attributes[onCallTimeKey]
        val onCallReceiveTime = System.currentTimeMillis()
        println("Read body delay (ms): ${onCallReceiveTime - onCallTime}")
    }
}
```

`POST`リクエストを送信すると、プラグインはコンソールに遅延時間を出力します。

```Bash
Request URL: http://localhost:8080/transform-data
Read body delay (ms): 52
```

> 完全な例については、[DataTransformationBenchmarkPlugin.kt](https://github.com/ktorio/ktor-documentation/blob/%ktor_version%/codeSnippets/snippets/custom-plugin/src/main/kotlin/com/example/plugins/DataTransformationBenchmarkPlugin.kt)を参照してください。
>
{style="tip"}

> コール属性には[ルートハンドラー](server-requests.md#request_information)からもアクセスできます。
> 
{style="tip"}

## アプリケーションイベントの処理 {id="handle-app-events"}

[`on()`](#other)ハンドラーにより、`MonitoringEvent`フックを使用してアプリケーションのライフサイクルに関連するイベントを処理できます。

Ktorは、`on()`ハンドラーに対して以下の[事前定義イベント](server-events.md#predefined-events)を提供しています。

- `ApplicationStarting`
- `ApplicationStarted`
- `ApplicationStopPreparing`
- `ApplicationStopping`
- `ApplicationStopped`

次の例では、`ApplicationStopped`イベントを使用してアプリケーションのシャットダウンを処理します。

```kotlin
package com.example.plugins

import io.ktor.events.EventDefinition
import io.ktor.http.*
import io.ktor.server.application.*
import io.ktor.server.application.hooks.*

val ApplicationMonitoringPlugin = createApplicationPlugin(name = "ApplicationMonitoringPlugin") {
    on(MonitoringEvent(ApplicationStarted)) { application ->
        application.log.info("Server is started")
    }
    on(MonitoringEvent(ApplicationStopped)) { application ->
        application.log.info("Server is stopped")
        // リソースを解放し、イベントの購読を解除
        application.monitor.unsubscribe(ApplicationStarted) {}
        application.monitor.unsubscribe(ApplicationStopped) {}
    }
    on(ResponseSent) { call ->
        if (call.response.status() == HttpStatusCode.NotFound) {
            this@createApplicationPlugin.application.monitor.raise(NotFoundEvent, call)
        }
    }
}

val NotFoundEvent: EventDefinition<ApplicationCall> = EventDefinition()

```

このアプローチは、接続の切断、バックグラウンドタスクの停止、バッファリングされたデータのフラッシュなど、プラグインが保持するリソースのクリーンアップに役立ちます。

## プラグイン設定の提供 {id="plugin-configuration"}

[カスタムヘッダー](#custom-header)の例では、各レスポンスに事前定義されたヘッダーを追加するプラグインを作成しました。
このプラグインを再利用可能にするには、ユーザーがヘッダーの名前と値を指定できる設定を定義します。

1. 設定クラスを定義します。

   ```kotlin
   class PluginConfiguration {
       var headerName: String = "Custom-Header-Name"
       var headerValue: String = "Default value"
   }
   ```

2. 設定クラスの参照を`createApplicationPlugin()`に渡します。

   ```kotlin
   val CustomHeaderPlugin = createApplicationPlugin(
       name = "CustomHeaderPlugin",
       createConfiguration = ::PluginConfiguration
   ) {
       val headerName = pluginConfig.headerName
       val headerValue = pluginConfig.headerValue
       pluginConfig.apply {
           onCall { call ->
               call.response.headers.append(headerName, headerValue)
           }
       }
   }
   ```

   プラグインの設定プロパティは、プラグインのインストール中に変更可能です。プラグインがこれらの値をハンドラー内で使用する場合は、プラグイン本体内のローカル変数に格納してください。

3. プラグインをインストールして設定します。

   ```kotlin
   install(CustomHeaderPlugin) {
       headerName = "X-Custom-Header"
       headerValue = "Hello, world!"
   }
   ```

> 完全な例については、[CustomHeaderPlugin.kt](https://github.com/ktorio/ktor-documentation/blob/%ktor_version%/codeSnippets/snippets/custom-plugin/src/main/kotlin/com/example/plugins/CustomHeaderPlugin.kt)を参照してください。
>
{style="tip"}

### ファイルでの設定 {id="configuration-file"}

Ktorは、[設定ファイル](server-create-and-configure.topic#engine-main)からプラグイン設定を読み込むことができます。

次の例は、ファイルから`CustomHeaderPlugin`を設定する方法を示しています。

1. `application.conf`または`application.yaml`ファイルに、プラグイン設定を含む新しいグループを追加します。

   <Tabs group="config">
   <TabItem title="application.conf" group-key="hocon">

   ```shell
   http {
       custom_header {
           header_name = X-Another-Custom-Header
           header_value = Some value
       }
   }
   ```

   </TabItem>
   <TabItem title="application.yaml" group-key="yaml">

   ```yaml
   http:
     custom_header:
       header_name: X-Another-Custom-Header
       header_value: Some value
   ```

   </TabItem>
   </Tabs>

   この例では、プラグイン設定は`http.custom_header`グループに格納されています。

2. 設定ファイルのプロパティにアクセスするには、設定クラスのコンストラクタに`ApplicationConfig`を渡します。
   `tryGetString()`関数は、指定されたプロパティの値を返します。

   ```kotlin
   class CustomHeaderConfiguration(config: ApplicationConfig) {
       var headerName: String = config.tryGetString("header_name") ?: "Custom-Header-Name"
       var headerValue: String = config.tryGetString("header_value") ?: "Default value"
   }
   ```

3. `createApplicationPlugin()`関数の`configurationPath`パラメータに`http.custom_header`値を割り当てます。

   ```kotlin
   val CustomHeaderPluginConfigurable = createApplicationPlugin(
       name = "CustomHeaderPluginConfigurable",
       configurationPath = "http.custom_header",
       createConfiguration = ::CustomHeaderConfiguration
   ) {
       val headerName = pluginConfig.headerName
       val headerValue = pluginConfig.headerValue
       pluginConfig.apply {
           onCall { call ->
               call.response.headers.append(headerName, headerValue)
           }
       }
   }
   ```

> 完全な例については、[CustomHeaderPluginConfigurable.kt](https://github.com/ktorio/ktor-documentation/blob/%ktor_version%/codeSnippets/snippets/custom-plugin/src/main/kotlin/com/example/plugins/CustomHeaderPluginConfigurable.kt)を参照してください。
>
{style="tip"}

## アプリケーション設定へのアクセス {id="app-settings"}

カスタムプラグインは、プラグイン本体からアプリケーションレベルの設定にアクセスできます。これは、プラグインの動作がサーバー構成や環境に依存する場合に役立ちます。

### 構成 {id="config"}

サーバーの構成にアクセスするには、`applicationConfig`プロパティを使用します。このプロパティは[`ApplicationConfig`](https://api.ktor.io/ktor-server-core/io.ktor.server.config/-application-config/index.html)インスタンスを返します。

次の例では、サーバーで使用されているホストとポートを読み取ります。

```kotlin
val SimplePlugin = createApplicationPlugin(name = "SimplePlugin") {
   val host = applicationConfig?.host
   val port = applicationConfig?.port
   println("Listening on $host:$port")
}
```

### 環境 {id="environment"}

アプリケーションの環境にアクセスするには、`environment`プロパティを使用します。例えば、[開発モード](server-development-mode.topic)が有効になっているかどうかを確認できます。

```kotlin
val SimplePlugin = createApplicationPlugin(name = "SimplePlugin") {
   val isDevMode = environment?.developmentMode
   onCall { call ->
      if (isDevMode == true) {
         println("handling request ${call.request.uri}")
      }
   }
}
```

## その他 {id="misc"}

### プラグイン状態の保持 {id="plugin-state"}

プラグインは、プラグイン本体で値をキャプチャし、ハンドラーラムダからそれらを使用することで状態を保持できます。

プラグインは複数のコールを同時に処理できるため、共有される可変状態はコンカレントコレクションやアトミック型などのスレッドセーフな構造に格納してください。

```kotlin
val SimplePlugin = createApplicationPlugin(name = "SimplePlugin") {
   val activeRequests = AtomicInteger(0)
   onCall {
      activeRequests.incrementAndGet()
   }
   onCallRespond {
      activeRequests.decrementAndGet()
   }
}
```

### データベース {id="databases"}

#### 中断型データベース API の使用 {id="use-suspending-database-apis"}

カスタムプラグインのすべてのハンドラーは中断関数（suspending function）です。つまり、ハンドラーから中断型のデータベースAPIを直接呼び出すことができます。

特定のコールにスコープされたリソースは必ず解放してください。例えば、[`on(ResponseSent)`](#other)を使用して、レスポンスが送信された後にリソースをクリーンアップできます。

#### ブロッキングデータベース API の使用 {id="use-blocking-database-apis"}

Ktorはコルーチンを使用しているため、ブロッキングを伴うデータベース呼び出しをデフォルトのコルーチンディスパッチャーで実行すべきではありません。ブロッキング呼び出しはスレッドを占有し、他のコルーチンの進行を妨げる可能性があります。

ブロッキングデータベースAPIを呼び出すには、ブロッキング処理用に別の[`CoroutineContext`](https://kotlinlang.org/docs/coroutine-context-and-dispatchers.html)を作成します。

```kotlin
val databaseContext = Dispatchers.IO
```

その後、各ブロッキングデータベース呼び出しを`withContext()`でラップします。

```kotlin
onCall {
   withContext(databaseContext) {
       database.access(...) // データベースへの呼び出し
   }
}
```