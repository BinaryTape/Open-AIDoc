# 網路圖片

預設情況下，Coil 3.x 不包含從網路載入圖片的支援。這是為了避免向想要使用自己的網路解決方案、或不需要網路 URL 支援（例如：僅從磁碟載入圖片）的使用者強制引入龐大的網路相依性。

若要新增從網路擷取圖片的支援，請**僅匯入以下其中一項**：

```kotlin
implementation("io.coil-kt.coil3:coil-network-okhttp:3.7.0") // 僅在 Android/JVM 上可用。
implementation("io.coil-kt.coil3:coil-network-ktor2:3.7.0")
implementation("io.coil-kt.coil3:coil-network-ktor3:3.7.0")
implementation("io.coil-kt.coil3:coil-network-httpengine:3.7.0") // 需要 Android API 34+ 或 S SDK Extension 7+。
```

如果您使用 OkHttp 或 HttpEngine，這樣就完成了。匯入之後，將會自動支援像 `https://example.com/image.jpg` 這樣的網路 URL。如果您使用 Ktor，則需要為各個平台新增受支援的引擎（請參見下文）。

## Ktor 網路引擎 {id="ktor-network-engines"}

如果您相依於 `coil-network-ktor2` 或 `coil-network-ktor3`，請為每個平台新增一個 Ktor 引擎。您可以相依於 [Ktor 的預設引擎構件](https://ktor.io/docs/client-engines.html#default-engines)。

如果您想使用自訂的網路程式庫，可以匯入 `io.coil-kt.coil3:coil-network-core`，實作 `NetworkClient`，並在您的 `ImageLoader` 中使用自訂的 `NetworkClient` 註冊 `NetworkFetcher`。

## 使用自訂的 OkHttpClient {id="using-a-custom-okhttpclient"}

如果您使用 `io.coil-kt.coil3:coil-network-okhttp`，您可以在建立 `ImageLoader` 時指定自訂的 `OkHttpClient`：

```kotlin
val imageLoader = ImageLoader.Builder(context)
    .components {
        add(
            OkHttpNetworkFetcherFactory(
                callFactory = {
                    OkHttpClient()
                }
            )
        )
    }
    .build()
```

!!! Note
    如果您已經建置了一個 `OkHttpClient`，請使用 [`newBuilder()`](https://lysine.dev/okhttp/5.x/okhttp/okhttp3/-ok-http-client/#customize-your-client-with-newbuilder) 來建置一個與原始用戶端共用資源的新用戶端。

## 在 ImageLoader 中使用 HttpEngine {id="using-httpengine-with-an-imageloader"}

`HttpEngine` 適用於 Android API 34 及更新版本，以及包含 S SDK Extension 7 或更新版本的 API 31–33。若要使用它，請新增 `coil-network-httpengine` 並在您的 `ImageLoader` 中註冊其擷取器：

```kotlin
import coil3.ImageLoader
import coil3.network.httpengine.HttpEngineNetworkFetcherFactory
import coil3.network.httpengine.isHttpEngineAvailable
import coil3.util.CoilUtils

val imageLoader = ImageLoader.Builder(context)
    .components {
        if (CoilUtils.isHttpEngineAvailable()) {
            add(HttpEngineNetworkFetcherFactory())
        }
    }
    .build()
```

如果您沒有手動註冊網路擷取器，Coil 的服務載入器（service loader）會依 OkHttp、Ktor 3、Ktor 2 以及 HttpEngine 的順序挑選第一個可用的網路用戶端。

## Cache-Control 支援 {id="cache-control-support"}

預設情況下，Coil 3.x 不會遵循 `Cache-Control` 標頭，且一律將回應儲存至其磁碟快取中。

`io.coil-kt.coil3:coil-network-cache-control` 包含一個 `CacheStrategy` 實作，可確保 `NetworkFetcher` 遵循網路回應的 [`Cache-Control` 標頭](https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Cache-Control)。

將 `CacheControlCacheStrategy` 傳遞給您的 `NetworkFetcher`，然後在您的 `ImageLoader` 中註冊該自訂的 `NetworkFetcher`：

```kotlin
OkHttpNetworkFetcherFactory(
    cacheStrategy = { CacheControlCacheStrategy() },
)
```

!!! Note
    您需要啟用 `coreLibraryDesugaring` 才能支援 Android API 層級 25 或以下版本。請遵循[此處的文件](https://developer.android.com/studio/write/java8-support#library-desugaring)以啟用它。

#### 標頭 {id="headers"}

可以透過以下兩種方式之一將標頭新增至您的圖片請求中。您可以為單一請求設定標頭：

```kotlin
val headers = NetworkHeaders.Builder()
    .set("Cache-Control", "no-cache")
    .build()
val request = ImageRequest.Builder(context)
    .data("https://example.com/image.jpg")
    .httpHeaders(headers)
    .target(imageView)
    .build()
imageLoader.execute(request)
```

或者，您可以建立一個 OkHttp [`Interceptor`](https://lysine.dev/okhttp/interceptors/)，為您的 `ImageLoader` 所執行的每個請求設定標頭：

```kotlin
class RequestHeaderInterceptor(
    private val name: String,
    private val value: String,
) : Interceptor {

    override fun intercept(chain: Interceptor.Chain): Response {
        val request = chain.request().newBuilder()
            .header(name, value)
            .build()
        return chain.proceed(request)
    }
}

val imageLoader = ImageLoader.Builder(context)
    .components {
        add(
            OkHttpNetworkFetcherFactory(
                callFactory = {
                    OkHttpClient.Builder()
                        .addNetworkInterceptor(RequestHeaderInterceptor("Cache-Control", "no-cache"))
                        .build()
                },
            )
        )
    }
    .build()
```