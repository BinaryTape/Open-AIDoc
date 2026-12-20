[//]: # (title: 失敗したリクエストのリトライ)

<show-structure for="chapter" depth="2"/>
<primary-label ref="client-plugin"/>

<tldr>
<var name="example_name" value="client-retry"/>

<p>
    <b>コード例</b>:
    <a href="https://github.com/ktorio/ktor-documentation/tree/main/codeSnippets/snippets/%example_name%">
        %example_name%
    </a>
</p>

</tldr>

<link-summary>
HttpRequestRetry プラグインを使用すると、失敗したリクエストに対するリトライポリシーを設定できます。
</link-summary>

デフォルトでは、Ktor クライアントはネットワークエラーやサーバーエラーが原因で失敗した[リクエスト](client-requests.md)をリトライしません。
[HttpRequestRetry](https://api.ktor.io/ktor-client-core/io.ktor.client.plugins/-http-request-retry) プラグインを使用すると、失敗したリクエストに対するリトライポリシーをさまざまな方法で設定できます。リトライ回数の指定、リクエストをリトライする条件の設定、リトライ前のリクエストの変更などが可能です。

## 依存関係の追加 {id="add_dependencies"}
`HttpRequestRetry` には [ktor-client-core](client-dependencies.md) アーティファクトのみが必要であり、特定の依存関係は必要ありません。

## HttpRequestRetry のインストール {id="install_plugin"}

`HttpRequestRetry` をインストールするには、[クライアント設定ブロック](client-create-and-configure.md#configure-client)内で `install` 関数に渡します。
```kotlin
import io.ktor.client.*
import io.ktor.client.engine.cio.*
import io.ktor.client.plugins.*
//...
val client = HttpClient(CIO) {
    install(HttpRequestRetry)
}
```

[`HttpTimeout`](client-timeout.md) プラグインがインストールされている場合、タイムアウトに対するリトライを設定できるようにするために、`HttpRequestRetry` を先にインストールする必要があります。

```kotlin
val client = HttpClient(CIO) {
    install(HttpRequestRetry) // HttpTimeout の前にインストールする必要があります
    install(HttpTimeout) {
       // ...
     }
}
```

## HttpRequestRetry の設定 {id="configure_retry"}

### 基本的なリトライ設定 {id="basic_config"}

以下の[実行可能なサンプル](https://github.com/ktorio/ktor-documentation/tree/main/codeSnippets/snippets/client-retry)は、基本的なリトライポリシーを設定する方法を示しています。

```kotlin
val client = HttpClient(CIO) {
    install(HttpRequestRetry) {
        retryOnServerErrors(maxRetries = 5)
        exponentialDelay()
    }
}
```

* `retryOnServerErrors` 関数は、サーバーから `5xx` レスポンスを受信した場合にリクエストのリトライを有効にし、リトライ回数を指定します。
* `exponentialDelay` は、エクスポネンシャルバックオフ（指数バックオフ）アルゴリズムを使用して計算される、リトライ間の指数遅延を指定します。

サポートされている設定オプションの詳細については、[HttpRequestRetryConfig](https://api.ktor.io/ktor-client-core/io.ktor.client.plugins/-http-request-retry-config) を参照してください。

### リトライ条件の設定 {id="conditions"}

リクエストをリトライする条件を設定したり、遅延ロジックを指定したりできる設定もあります。

```kotlin
install(HttpRequestRetry) {
    maxRetries = 5
    retryIf { request, response ->
        !response.status.isSuccess()
    }
    retryOnExceptionIf { request, cause -> 
        cause is NetworkError 
    }
    delayMillis { retry -> 
        retry * 3000L 
    } // 3秒、6秒、9秒などの間隔でリトライ
}
```

### リトライ前のリクエストの変更 {id="modify"}

リトライ前にリクエストを変更する必要がある場合は、`modifyRequest` を使用します。

```kotlin
install(HttpRequestRetry) {
    // リトライ条件
    modifyRequest { request ->
        request.headers.append("x-retry-count", retryCount.toString())
    }
}
```