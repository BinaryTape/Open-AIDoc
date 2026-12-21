[//]: # (title: 文字與字元集)

<tip>
    本說明主題正在開發中，未來將會更新。
</tip>

<primary-label ref="client-plugin"/>

此外掛程式可讓你處理請求與回應中的純文字內容：使用已註冊的字元集填入 `Accept` 標頭、根據 `ContentType` 字元集為請求內文編碼，以及為回應內文解碼。

## 配置 {id="configuration"}

如果在配置或 HTTP 呼叫屬性中未指定任何配置，預設會使用 `Charsets.UTF_8`。

```kotlin
val client = HttpClient(HttpClientEngine) {
    Charsets {
        // 允許使用 `UTF_8`。
        register(Charsets.UTF_8)

        // 允許使用品質為 0.1 的 `ISO_8859_1`。
        register(Charsets.ISO_8859_1, quality=0.1f)
        
        // 指定傳送請求時使用的 Charset（若請求標頭中沒有字元集）。
        sendCharset = ...

        // 指定接收回應時使用的 Charset（若回應標頭中沒有字元集）。
        responseCharsetFallback = ...
    }
}
```