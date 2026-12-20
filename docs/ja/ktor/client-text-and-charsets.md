[//]: # (title: テキストと文字セット（Charsets）)

<tip>
    このヘルプトピックは開発中であり、将来更新される予定です。
</tip>

<primary-label ref="client-plugin"/>

このプラグインを使用すると、リクエストおよびレスポンス内のプレーンテキストコンテンツを処理できます。登録された文字セット（charsets）を `Accept` ヘッダーに入力し、`ContentType` の文字セットに従ってリクエストボディをエンコードし、レスポンスボディをデコードします。

## 設定 {id="configuration"}

設定（Configuration）または HTTP 呼び出しのプロパティで何も設定されていない場合は、デフォルトで `Charsets.UTF_8` が使用されます。

```kotlin
val client = HttpClient(HttpClientEngine) {
    Charsets {
        // `UTF_8` の使用を許可します。
        register(Charsets.UTF_8)

        // 品質係数（quality）0.1 で `ISO_8859_1` の使用を許可します。
        register(Charsets.ISO_8859_1, quality=0.1f)
        
        // リクエストの送信に使用する Charset を指定します（リクエストヘッダーに charset がない場合）。
        sendCharset = ...

        // レスポンスの受信に使用する Charset を指定します（レスポンスヘッダーに charset がない場合）。
        responseCharsetFallback = ...
    }
}
```