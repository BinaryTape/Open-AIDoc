[//]: # (title: アプリケーションのモニタリング)

<show-structure for="chapter" depth="2"/>

<tldr>
<var name="example_name" value="events"/>

<p>
    <b>コード例</b>:
    <a href="https://github.com/ktorio/ktor-documentation/tree/main/codeSnippets/snippets/%example_name%">
        %example_name%
    </a>
</p>

</tldr>

Ktorは、イベントを使用してサーバーアプリケーションをモニタリングする機能を提供します。
アプリケーションのライフサイクル（アプリケーションの起動、停止など）に関連する事前定義されたイベントを処理したり、カスタムイベントを使用して特定のケースを処理したりできます。また、[MonitoringEvent](server-custom-plugins.md#handle-app-events) フックを使用してカスタムプラグインのイベントを処理することもできます。

## イベント定義 {id="event-definition"}

各イベントは [EventDefinition](https://api.ktor.io/ktor-events/io.ktor.events/-event-definition/index.html) クラスのインスタンスによって表されます。このクラスには、イベントに渡される値の型を指定する型パラメーター `T` があります。この値には、[イベントハンドラー](#handle-events-application) 内でラムダ引数としてアクセスできます。例えば、[事前定義されたイベント](#predefined-events) のほとんどは `Application` をパラメーターとして受け取るため、イベントハンドラー内からアプリケーションのプロパティにアクセスできます。

[カスタムイベント](#custom-events) では、そのイベントに必要な型パラメーターを渡すことができます。
以下のコードスニペットは、`ApplicationCall` インスタンスを受け取るカスタムの `NotFoundEvent` を作成する方法を示しています。

```kotlin
val NotFoundEvent: EventDefinition<ApplicationCall> = EventDefinition()
```

[カスタムイベント](#custom-events) セクションでは、サーバーがリソースに対して `404 Not Found` ステータスコードを返したときに、カスタムプラグインでこのイベントを発行する方法を示します。

### 事前定義されたアプリケーションイベント {id="predefined-events"}

Ktorは、アプリケーションのライフサイクルに関連する以下の事前定義されたイベントを提供しています。

- [ApplicationStarting](https://api.ktor.io/ktor-server-core/io.ktor.server.application/-application-starting.html)
- [ApplicationStarted](https://api.ktor.io/ktor-server-core/io.ktor.server.application/-application-started.html)
- [ServerReady](https://api.ktor.io/ktor-server-core/io.ktor.server.application/-server-ready.html)
- [ApplicationStopPreparing](https://api.ktor.io/ktor-server-core/io.ktor.server.application/-application-stop-preparing.html)
- [ApplicationStopping](https://api.ktor.io/ktor-server-core/io.ktor.server.application/-application-stopping.html)
- [ApplicationStopped](https://api.ktor.io/ktor-server-core/io.ktor.server.application/-application-stopped.html)

例えば、`ApplicationStopped` イベントを購読して、アプリケーションのリソースを解放できます。

## アプリケーションでのイベント処理 {id="handle-events-application"}

指定した `Application` インスタンスのイベントを処理するには、`monitor` プロパティを使用します。
このプロパティは、アプリケーションイベントを処理するための以下の関数を公開している [Events](https://api.ktor.io/ktor-events/io.ktor.events/-events/index.html) インスタンスへのアクセスを提供します。

- `subscribe`: [EventDefinition](#event-definition) で指定されたイベントを購読します。
- `unsubscribe`: [EventDefinition](#event-definition) で指定されたイベントの購読を解除します。
- `raise`: [EventDefinition](#event-definition) で指定されたイベントを指定された値で発行します。
  > [カスタムイベント](#custom-events) セクションでは、カスタムイベントを発行する方法を説明しています。

`subscribe` / `unsubscribe` 関数は、ラムダ引数として `T` の値を受け取る `EventDefinition` インスタンスを受け入れます。
以下の例は、`ApplicationStarted` イベントを購読し、イベントハンドラー内でメッセージを[ログ記録](server-logging.md)する方法を示しています。

```kotlin
fun Application.module() {
    monitor.subscribe(ApplicationStarted) { application ->
        application.environment.log.info("Server is started")
    }
}
```

次の例では、`ApplicationStopped` イベントを処理する方法を示しています。

```kotlin
fun Application.module() {
    monitor.subscribe(ApplicationStopped) { application ->
        application.environment.log.info("Server is stopped")
        // リソースを解放し、イベントの購読を解除する
        monitor.unsubscribe(ApplicationStarted) {}
        monitor.unsubscribe(ApplicationStopped) {}
    }
}
```

完全な例については、[events](https://github.com/ktorio/ktor-documentation/tree/main/codeSnippets/snippets/events) を参照してください。

## カスタムプラグインでのイベント処理 {id="handle-events-plugin"}

`MonitoringEvent` フックを使用して、[カスタムプラグイン](server-custom-plugins.md#handle-app-events) でイベントを処理できます。
以下の例は、`ApplicationMonitoringPlugin` プラグインを作成し、`ApplicationStarted` イベントと `ApplicationStopped` イベントを処理する方法を示しています。

```kotlin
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
        // リソースを解放し、イベントの購読を解除する
        application.monitor.unsubscribe(ApplicationStarted) {}
        application.monitor.unsubscribe(ApplicationStopped) {}
    }
}
```

完全な例は [events](https://github.com/ktorio/ktor-documentation/tree/main/codeSnippets/snippets/events) にあります。

## カスタムイベント {id="custom-events"}

このセクションでは、サーバーがリソースに対して `404 Not Found` ステータスコードを返したときに発行されるカスタムイベントを作成する方法を見ていきます。

1. まず、[イベント定義](#event-definition) を作成する必要があります。
   以下のコードスニペットは、`ApplicationCall` をパラメーターとして受け取るカスタムの `NotFoundEvent` イベントを作成する方法を示しています。

   ```kotlin
   val NotFoundEvent: EventDefinition<ApplicationCall> = EventDefinition()
   ```
2. イベントを発行するには、`Events.raise` 関数を呼び出します。以下のサンプルは、呼び出しのステータスコードが `404` の場合に、新しく作成したイベントを発行する `ResponseSent` [フック](server-custom-plugins.md#other) を処理する方法を示しています。

   ```kotlin
   import io.ktor.events.EventDefinition
   import io.ktor.http.*
   import io.ktor.server.application.*
   import io.ktor.server.application.hooks.*
   
   val ApplicationMonitoringPlugin = createApplicationPlugin(name = "ApplicationMonitoringPlugin") {
       on(ResponseSent) { call ->
           if (call.response.status() == HttpStatusCode.NotFound) {
               this@createApplicationPlugin.application.monitor.raise(NotFoundEvent, call)
           }
       }
   }
   ```
3. 作成したイベントをアプリケーションで処理するには、プラグインを[インストール](server-plugins.md#install)します。

   ```kotlin
   fun Application.module() {
       install(ApplicationMonitoringPlugin)
   }
   ```

4. 次に、`Events.subscribe` を使用してイベントを購読します。

   ```kotlin
   fun Application.module() {
       install(ApplicationMonitoringPlugin)
       monitor.subscribe(NotFoundEvent) { call ->
           log.info("No page was found for the URI: ${call.request.uri}")
       }
   }
   ```

完全な例については、[events](https://github.com/ktorio/ktor-documentation/tree/main/codeSnippets/snippets/events) を参照してください。