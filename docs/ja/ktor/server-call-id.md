[//]: # (title: Ktor Server でのリクエストの追跡)

<show-structure for="chapter" depth="2"/>
<primary-label ref="server-plugin"/>

<var name="artifact_name" value="ktor-server-call-id"/>
<var name="ktor_version_catalog_name" value="ktorLibs.server.callId"/>
<var name="package_name" value="io.ktor.server.plugins.callid"/>
<var name="plugin_name" value="CallId"/>

<tldr>
<p>
<b>必要な依存関係</b>: <code>io.ktor:%artifact_name%</code>
</p>
<var name="example_name" value="call-id"/>

<p>
    <b>コード例</b>:
    <a href="https://github.com/ktorio/ktor-documentation/tree/main/codeSnippets/snippets/%example_name%">
        %example_name%
    </a>
</p>

<p>
    <b><Links href="server-native.md" summary="Ktor は Kotlin/Native をサポートしており、追加のランタイムや仮想マシンなしでサーバーを実行できます。">Native サーバー</Links>のサポート</b>: ✅
</p>

</tldr>

<link-summary>
%plugin_name% サーバープラグインを使用すると、一意のコール ID を使用してクライアントリクエストを追跡できます。
</link-summary>

[%plugin_name%](https://api.ktor.io/ktor-server-call-id/io.ktor.server.plugins.callid/-call-id.html) プラグインを使用すると、一意のリクエスト ID またはコール ID を使用してクライアントリクエストをエンドツーエンドで追跡できます。通常、Ktor でコール ID を扱う流れは以下のようになります:
1. まず、以下のいずれかの方法で特定のリクエストのコール ID を取得する必要があります:
   * リバースプロキシ（Nginx など）やクラウドプロバイダー（[Heroku](heroku.md) など）が、特定のヘッダー（例: `X-Request-Id`）にコール ID を付加する場合があります。この場合、Ktor でコール ID を[取得](#retrieve)できます。
   * コール ID が付いていないリクエストが届いた場合は、Ktor サーバー上で[生成](#generate)できます。
2. 次に、Ktor は事前定義されたディクショナリ（辞書）を使用して、取得/生成されたコール ID を[検証](#verify)します。また、独自の条件を指定してコール ID を検証することもできます。
3. 最後に、特定のヘッダー（例: `X-Request-Id`）でクライアントにコール ID を[送信](#send)できます。

`%plugin_name%` を [CallLogging](server-call-logging.md) と併用すると、MDC コンテキストに[コール ID を設定](#put-call-id-mdc)し、各リクエストのコール ID を表示するようにロガーを設定することで、呼び出しのトラブルシューティングに役立ちます。

> クライアント側では、Ktor はクライアントリクエストを追跡するための [CallId](client-call-id.md) プラグインを提供しています。

## 依存関係の追加 {id="add_dependencies"}

<p>
    <code>%plugin_name%</code> を使用するには、ビルドスクリプトに <code>%artifact_name%</code> アーティファクトを追加します:
</p>

<Tabs group="languages">
    <TabItem title="Gradle (Kotlin)" group-key="kotlin">
        <code-block lang="Kotlin" code="            implementation(%ktor_version_catalog_name%)"/>
        <note>
            上記のコードスニペットでは、Ktor の依存関係を指定するために <a href="server-dependencies.topic#using-version-catalog">
            Ktor バージョンカタログ</a> を使用しています。
        </note>
    </TabItem>
    <TabItem title="Gradle (Groovy)" group-key="groovy">
        <code-block lang="Groovy" code="            implementation %ktor_version_catalog_name%"/>
        <note>
            上記のコードスニペットでは、Ktor の依存関係を指定するために <a href="server-dependencies.topic#using-version-catalog">
            Ktor バージョンカタログ</a> を使用しています。
        </note>
    </TabItem>
    <TabItem title="Maven" group-key="maven">
        <code-block lang="XML" code="            &lt;dependency&gt;&#10;                &lt;groupId&gt;io.ktor&lt;/groupId&gt;&#10;                &lt;artifactId&gt;%artifact_name%-jvm&lt;/artifactId&gt;&#10;                &lt;version&gt;${ktor_version}&lt;/version&gt;&#10;            &lt;/dependency&gt;"/>
    </TabItem>
</Tabs>

## %plugin_name% のインストール {id="install_plugin"}

<p>
    アプリケーションに <code>%plugin_name%</code> プラグインを<a href="server-plugins.md#install">インストール</a>するには、
    指定された<Links href="server-modules.md" summary="モジュールを使用すると、ルートをグループ化してアプリケーションを構造化できます。">モジュール</Links>内の <code>install</code> 関数に渡します。
    以下の例は、<code>%plugin_name%</code> をインストールする方法を示しています:
</p>
<list>
    <li>
        <code>embeddedServer()</code> 関数呼び出し内。
    </li>
    <li>
        <code>Application</code> クラスの明示的に定義された <code>module()</code> 拡張関数内。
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

## %plugin_name% の設定 {id="configure"}

### コール ID の取得 {id="retrieve"}

`%plugin_name%` はコール ID を取得するためのいくつかの方法を提供しています:

* 指定されたヘッダーからコール ID を取得するには、`retrieveFromHeader` 関数を使用します。例:
   ```kotlin
   install(CallId) {
       retrieveFromHeader(HttpHeaders.XRequestId)
   }
   ```
   また、`header` 関数を使用して、同じヘッダーで[コール ID の取得と送信](#send)を行うこともできます。

* 必要に応じて、`ApplicationCall` からコール ID を取得することもできます:
   ```kotlin
   install(CallId) {
       retrieve { call ->
           call.request.header(HttpHeaders.XRequestId)
       }
   }
   ```
取得されたすべてのコール ID は、デフォルトのディクショナリを使用して[検証](#verify)される点に注意してください。

### コール ID の生成 {id="generate"}

受信リクエストにコール ID が含まれていない場合、`generate` 関数を使用して生成できます:
* 以下の例は、事前定義されたディクショナリから特定の長さのコール ID を生成する方法を示しています:
   ```kotlin
   install(CallId) {
       generate(10, "abcde12345")
   }
   ```
* 以下の例では、`generate` 関数がコール ID を生成するためのブロックを受け取ります:
   ```kotlin
   install(CallId) {
       val counter = atomic(0)
       generate {
           "generated-call-id-${counter.getAndIncrement()}"
       }
   }
   ```

### コール ID の検証 {id="verify"}

[取得](#retrieve)/[生成](#generate)されたすべてのコール ID は、デフォルトのディクショナリを使用して検証されます。デフォルトのディクショナリは以下のようになっています:

```kotlin
CALL_ID_DEFAULT_DICTIONARY: String = "abcdefghijklmnopqrstuvwxyz0123456789+/=-"
```
これは、大文字を含むコール ID は検証に失敗することを意味します。必要に応じて、`verify` 関数を使用してより緩やかなルールを適用できます:

```kotlin
install(CallId) {
    verify { callId: String ->
        callId.isNotEmpty()
    }
}
```

完全なコード例はこちらで確認できます: [call-id](https://github.com/ktorio/ktor-documentation/tree/main/codeSnippets/snippets/call-id)。

### クライアントへのコール ID の送信 {id="send"}

コール ID を[取得](#retrieve)/[生成](#generate)した後、クライアントに送信できます:

* `header` 関数を使用すると、[コール ID の取得](#retrieve)と同じヘッダーでの送信を同時に行えます:

   ```kotlin
   install(CallId) {
       header(HttpHeaders.XRequestId)
   }
   ```

  完全なコード例はこちらで確認できます: [call-id](https://github.com/ktorio/ktor-documentation/tree/main/codeSnippets/snippets/call-id)。

* `replyToHeader` 関数は、指定されたヘッダーでコール ID を送信します:
   ```kotlin
   install(CallId) {
       replyToHeader(HttpHeaders.XRequestId)
   }
   ```

* 必要に応じて、`ApplicationCall` を使用して[レスポンス](server-responses.md)内でコール ID を送信することもできます:
   ```kotlin
   reply { call, callId ->
       call.response.header(HttpHeaders.XRequestId, callId)
   }
   ```

## MDC へのコール ID の設定 {id="put-call-id-mdc"}

`%plugin_name%` を [CallLogging](server-call-logging.md) と併用すると、コール ID を MDC コンテキストに設定し、各リクエストのコール ID を表示するようにロガーを設定することで、呼び出しのトラブルシューティングに役立ちます。これを行うには、`CallLogging` の設定ブロック内で `callIdMdc` 関数を呼び出し、MDC コンテキストに配置するキー名を指定します:

```kotlin
install(CallLogging) {
    callIdMdc("call-id")
}
```

このキーを[ロガー設定](server-logging.md#configure-logger)に渡すことで、ログにコール ID を表示できます。たとえば、`logback.xml` ファイルは次のようになります:
```
<appender name="STDOUT" class="ch.qos.logback.core.ConsoleAppender">
    <encoder>
        <pattern>%d{YYYY-MM-dd HH:mm:ss.SSS} [%thread] %X{call-id} %-5level %logger{36} - %msg%n</pattern>
    </encoder>
</appender>
```

完全なコード例はこちらで確認できます: [call-id](https://github.com/ktorio/ktor-documentation/tree/main/codeSnippets/snippets/call-id)。