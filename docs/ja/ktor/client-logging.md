[//]: # (title: Ktor Client でのロギング)

<show-structure for="chapter" depth="2"/>
<primary-label ref="client-plugin"/>

<tldr>
<p>
<b>必要な依存関係</b>: <code>io.ktor:ktor-client-logging</code>
</p>
<p>
    <b>コード例</b>:
    <a href="https://github.com/ktorio/ktor-documentation/tree/main/codeSnippets/snippets/client-logging">client-logging</a>,
    <a href="https://github.com/ktorio/ktor-documentation/tree/main/codeSnippets/snippets/client-logging-body-filter">client-logging-body-filter</a>
    <a href="https://github.com/ktorio/ktor-documentation/tree/main/codeSnippets/snippets/client-logging-kermit">client-logging-kermit</a>
</p>
</tldr>

ロギングは、重要なイベント、エラー、または情報メッセージを記録することによって、プログラムの動作を追跡し、問題を診断するための手段です。

Ktor は、[Logging](https://api.ktor.io/ktor-client-logging/io.ktor.client.plugins.logging/-logging) プラグインを使用して HTTP 呼び出しをログに記録する機能を提供します。このプラグインは出力を [ロガー](#choose_logger) に書き込みます。ロガーはターゲットプラットフォームに応じて選択することも、独自の実装に置き換えることもできます。

> サーバー側では、Ktor はアプリケーションのロギング用に [Logging](server-logging.md) プラグインを、クライアントリクエストのログ記録用に [CallLogging](server-call-logging.md) プラグインを提供しています。

## 依存関係の追加 {id="add_dependencies"}

`Logging` プラグインを使用するには、ビルドスクリプトに次のアーティファクトを含めます。

  <var name="artifact_name" value="ktor-client-logging"/>
  <var name="ktor_version_catalog_name" value="ktorLibs.client.logging"/>
  <Tabs group="languages">
      <TabItem title="Gradle (Kotlin)" group-key="kotlin">
          <code-block lang="Kotlin" code="              implementation(%ktor_version_catalog_name%)"/>
          <note>
              上記のコードスニペットでは、Ktor の依存関係を指定するために <a href="server-dependencies.topic#using-version-catalog">Ktor バージョンカタログ</a> を使用しています。
          </note>
      </TabItem>
      <TabItem title="Gradle (Groovy)" group-key="groovy">
          <code-block lang="Groovy" code="              implementation %ktor_version_catalog_name%"/>
          <note>
              上記のコードスニペットでは、Ktor の依存関係を指定するために <a href="server-dependencies.topic#using-version-catalog">Ktor バージョンカタログ</a> を使用しています。
          </note>
      </TabItem>
      <TabItem title="Maven" group-key="maven">
          <code-block lang="XML" code="              &lt;dependency&gt;&#10;                  &lt;groupId&gt;io.ktor&lt;/groupId&gt;&#10;                  &lt;artifactId&gt;%artifact_name%-jvm&lt;/artifactId&gt;&#10;                  &lt;version&gt;${ktor_version}&lt;/version&gt;&#10;              &lt;/dependency&gt;"/>
      </TabItem>
  </Tabs>
  <tip>
      Ktor クライアントに必要なアーティファクトの詳細については、<Links href="client-dependencies.md" summary="Learn how to add client dependencies to an existing project.">クライアントの依存関係の追加</Links> を参照してください。
  </tip>

ターゲットプラットフォームおよび使用する [ロガー](#choose_logger) によっては、以下で説明するようにロギング実装も必要になる場合があります。

### JVM {id="jvm"}

<snippet id="jvm-logging">
  <p>
    <a href="client-engines.md#jvm">JVM</a> では、Ktor はロギングの抽象化レイヤーとして Simple Logging Facade for Java（<a href="https://www.slf4j.org/">SLF4J</a>）を使用します。SLF4J はロギング API を基盤となるロギング実装から分離し、アプリケーションの要件に最も適したロギングフレームワークを統合できるようにします。一般的な選択肢には <a href="https://logback.qos.ch/">Logback</a> や <a href="https://logging.apache.org/log4j">Log4j</a> があります。フレームワークが提供されていない場合、SLF4J はデフォルトで no-operation (NOP) 実装になり、実質的にロギングが無効になります。
  </p>

  <p>
    デフォルトのロガーを使用する場合は、ログ出力を確認するために、<a href="https://logback.qos.ch/">Logback</a> などの SLF4J 実装を含むアーティファクトを追加してください:
  </p>
  <var name="group_id" value="ch.qos.logback"/>
  <var name="artifact_name" value="logback-classic"/>
  <var name="version" value="logback_version"/>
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
</snippet>

### Android、Native、JavaScript、および Wasm {id="other_platforms"}

追加の依存関係は必要ありません。Android では、[`Logger.ANDROID`](#choose_logger) ロガーを使用して Logcat にメッセージを出力します。Native、JavaScript、および Wasm ターゲットでは、デフォルトのロガーがメッセージを標準出力に出力します。

## Logging のインストール {id="install_plugin"}

`Logging` をインストールするには、[クライアント設定ブロック](client-create-and-configure.md#configure-client) 内の `install` 関数に渡します:

```kotlin
import io.ktor.client.*
import io.ktor.client.engine.cio.*
import io.ktor.client.plugins.logging.*
//...
val client = HttpClient(CIO) {
    install(Logging)
}
```

## Logging の設定 {id="configure_plugin"}

`Logging` プラグインの設定は [`LoggingConfig`](https://api.ktor.io/ktor-client-logging/io.ktor.client.plugins.logging/-logging-config) クラスによって提供され、以下のプロパティと関数が含まれています:

`logger`
: ログメッセージを受け取る [`Logger`](#choose_logger) インスタンスを指定します。デフォルトは `Logger.DEFAULT` です。

`level`
: ログに記録する情報量を指定します。デフォルトは `LogLevel.HEADERS` です。利用可能なレベルは以下のとおりです:
  * `LogLevel.NONE` はロギングを無効にします。
  * `LogLevel.INFO` はリクエストメソッド、URL、およびレスポンスステータスをログに記録します。
  * `LogLevel.HEADERS` は `INFO` データに加え、リクエストとレスポンスのヘッダーをログに記録します。
  * `LogLevel.BODY` は `INFO` データに加え、リクエストとレスポンスのボディをログに記録します。
  * `LogLevel.ALL` は上記のすべてをログに記録します。

`format`
: 出力形式を指定します。`LoggingFormat.Default` は Ktor のフォーマットを使用し、`LoggingFormat.OkHttp` は [OkHttp logging interceptor](https://github.com/square/okhttp/tree/master/okhttp-logging-interceptor) のフォーマットを使用します。OkHttp から移行する場合、後者の方が馴染みがあるかもしれません。`bodyFilter` を有効にするには OkHttp フォーマットが必要です。

`filter()`
: 指定された述語に一致するリクエストのみをログに記録します。以下の例では、`ktor.io` に対するリクエストのみがログに出力されます。

`sanitizeHeader()`
: 機密性の高いヘッダーの値をプレースホルダーに置き換えて、ログに公開されないようにします。デフォルトのプレースホルダーは `***` です。以下の例では、`Authorization` ヘッダーの値がサニタイズされます。

`bodyFilter`
: ボディのロギングが有効になっている場合に、リクエストおよびレスポンスボディをどのようにログに表示するかを決定する [`LogBodyFilter`](https://api.ktor.io/ktor-client-logging/io.ktor.client.plugins.logging/-log-body-filter/) を指定します。これを使用して、たとえば大きなボディを切り詰めたり、機密データを隠蔽したりできます。このフィルターは、`format` が `LoggingFormat.OkHttp` に設定されている場合にのみ適用されます。詳細については、[ログに記録されるボディのフィルタリング](#body_filter) を参照してください。

以下の例は、設定のサンプルを示しています:

```kotlin
package com.example

import io.ktor.client.*
import io.ktor.client.engine.cio.*
import io.ktor.client.plugins.logging.*
import io.ktor.client.request.*
import io.ktor.client.statement.*
import io.ktor.http.*
import kotlinx.coroutines.runBlocking

fun main() {
    runBlocking {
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

        val response1: HttpResponse = client.get("https://ktor.io/")
        val response2: HttpResponse = client.get("https://jetbrains.com/")
    }
}
```

> 完全な例については、[client-logging](https://github.com/ktorio/ktor-documentation/tree/main/codeSnippets/snippets/client-logging) を参照してください。
>
{style="tip"}

### ロガーの選択 {id="choose_logger"}

Ktor は以下の組み込みロガーを提供しています:

| ロガー             | 説明                                                                                                                                                                                          |
|------------------|----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| `Logger.DEFAULT` | デフォルトのロガー。JVM では [SLF4J](#jvm) に委譲し、`INFO` レベルでメッセージをログに記録します。その他のプラットフォームでは、`Logger.SIMPLE` のように動作します。                                         |
| `Logger.SIMPLE`  | `println()` を使用して標準出力にメッセージを出力します。                                                                                                                                      |
| `Logger.ANDROID` | JVM で利用可能。Android では、SLF4J 実装が見つからない場合は Logcat にメッセージを出力し、見つかった場合は SLF4J に出力します。また、Android の最大ログエントリ長を超えるメッセージを分割します。 |
| `Logger.EMPTY`   | すべてのメッセージを破棄します。これはテストで役立ちます。                                                                                                                                      |

たとえば、Android で HTTP 呼び出しを Logcat にログ記録するには、次のように `logger` プロパティを設定します:

```kotlin
install(Logging) {
    logger = Logger.ANDROID
}
```

### カスタムロガーの使用 {id="custom_logger"}

Ktor のログメッセージを別のロギングライブラリにルーティングするには、`Logger` インスタンスを作成して `log()` 関数をオーバーライドします。これは、すべてのターゲットで単一のマルチプラットフォームロギングライブラリを使用できる [マルチプラットフォームプロジェクト](client-create-multiplatform-application.md) で便利です。

以下の例は、[Kermit](https://github.com/touchlab/Kermit) マルチプラットフォームロギングライブラリを使用して HTTP 呼び出しをログに記録する方法を示しています。Ktor と Kermit の両方が `Logger` 型を定義しているため、Kermit のロガーはエイリアスを付けてインポートされています:

```kotlin
import co.touchlab.kermit.Logger as KermitLogger

fun main() {
    runBlocking {
        val kermit = KermitLogger.withTag("HTTP Client")
        val client = HttpClient(CIO) {
            install(Logging) {
                logger = object : Logger {
                    override fun log(message: String) {
                        kermit.v { message }
                    }
                }
                level = LogLevel.HEADERS
            }
        }

        val response: HttpResponse = client.get("https://ktor.io/")
    }
}
```

> 完全な例については、[client-logging-kermit](https://github.com/ktorio/ktor-documentation/tree/main/codeSnippets/snippets/client-logging-kermit) を参照してください。
>
{style="tip"}

### ログに記録されるボディのフィルタリング {id="body_filter"}

ボディのロギングが有効になっている場合、カスタムの `bodyFilter` を提供することで、どのリクエストおよびレスポンスボディをログに記録するか、またそれらがログにどのように表示されるかを制御できます。これは、たとえばバイナリコンテンツのスキップ、大きなペイロードの切り詰め、機密データの墨消し（マスキング）などに役立ちます。

> `bodyFilter` プロパティは、`format` が `LoggingFormat.OkHttp` に設定されている場合にのみ有効になります。デフォルトの `LoggingFormat.Default` フォーマットでは、フィルターは無視され、バイナリコンテンツを含め、ボディはフィルタリングされずにテキストとしてログに記録されます。
>
{style="note"}

フィルターを作成するには、以下のいずれかのインターフェースを実装します:

* [`LogBodyFilter`](https://api.ktor.io/ktor-client-logging/io.ktor.client.plugins.logging/-log-body-filter/): `filterRequest()` および `filterResponse()` 関数でリクエストボディとレスポンスボディを個別に処理します。両方の関数はリクエスト URL も受け取ります。
* [`CommonLogBodyFilter`](https://api.ktor.io/ktor-client-logging/io.ktor.client.plugins.logging/-common-log-body-filter/): リクエストとレスポンスの両方に同じロジックを適用します。これは関数型インターフェースであるため、コンテンツ長、コンテンツタイプ、ヘッダー、および `ByteReadChannel` としてのボディを受け取るラムダを使用して作成できます。

フィルターは、ログに書き込まれる内容を定義する [`BodyFilterResult`](https://api.ktor.io/ktor-client-logging/io.ktor.client.plugins.logging/-body-filter-result/) を返します:

`BodyFilterResult.BufferContent`
: 指定された文字セットでデコードされた、提供されたバッファのコンテンツをログに記録します。切り詰められたり墨消しされたりした変更後のボディをログに記録するには、変更されたコンテンツを含むバッファを渡します。

`BodyFilterResult.Skip`
: ボディをログから除外します。オプションの理由とバイトサイズがログ行に含まれます（例: `<-- END HTTP (68ms, unsupported body omitted)`）。

`BodyFilterResult.Empty`
: ボディを空としてログに記録します（例: `<-- END HTTP (68ms, 0-byte body)`）。

以下の例では、`text/*` コンテンツタイプのボディのみをログに記録し、他のすべてのボディを除外します:

```kotlin
install(Logging) {
    logger = Logger.SIMPLE
    level = LogLevel.ALL
    format = LoggingFormat.OkHttp
    bodyFilter = CommonLogBodyFilter { _, contentType, _, body ->
        when (contentType?.contentType) {
            "text" -> BodyFilterResult.BufferContent(body.readBuffer(), Charsets.UTF_8)
            else -> BodyFilterResult.Skip("unsupported")
        }
    }
}
```

> 完全な例については、[client-logging-body-filter](https://github.com/ktorio/ktor-documentation/tree/main/codeSnippets/snippets/client-logging-body-filter) を参照してください。
>
{style="tip"}