# 네트워크 이미지

기본적으로 Coil 3.x에는 네트워크로부터 이미지를 로드하는 기능이 포함되어 있지 않습니다. 이는 자체 네트워킹 솔루션을 사용하려 하거나 네트워크 URL 지원이 필요하지 않은 사용자(예: 디스크에서만 이미지를 로드하는 경우)에게 대규모 네트워킹 의존성을 강제하지 않기 위함입니다.

네트워크에서 이미지를 가져오는 지원을 추가하려면 **다음 중 하나만** 가져오기(import) 하세요:

```kotlin
implementation("io.coil-kt.coil3:coil-network-okhttp:3.7.0") // Android/JVM에서만 사용 가능합니다.
implementation("io.coil-kt.coil3:coil-network-ktor2:3.7.0")
implementation("io.coil-kt.coil3:coil-network-ktor3:3.7.0")
implementation("io.coil-kt.coil3:coil-network-httpengine:3.7.0") // Android API 34+ 또는 S SDK Extension 7+ 이상이 필요합니다.
```

OkHttp나 HttpEngine을 사용하는 경우 이것으로 충분합니다. 의존성을 추가하면 `https://example.com/image.jpg`와 같은 네트워크 URL이 자동으로 지원됩니다. Ktor를 사용하는 경우에는 각 플랫폼에 맞는 엔진을 추가해야 합니다(아래 내용 참조).

## Ktor 네트워크 엔진 {id="ktor-network-engines"}

`coil-network-ktor2` 또는 `coil-network-ktor3`에 의존하는 경우, 각 플랫폼에 맞는 Ktor 엔진을 추가해야 합니다. [Ktor의 기본 엔진 아티팩트](https://ktor.io/docs/client-engines.html#default-engines)를 의존성에 추가할 수 있습니다.

사용자 지정 네트워킹 라이브러리를 사용하려는 경우, `io.coil-kt.coil3:coil-network-core`를 가져와 `NetworkClient`를 구현한 뒤, `ImageLoader`에 커스텀 `NetworkClient`가 포함된 `NetworkFetcher`를 등록할 수 있습니다.

## 커스텀 OkHttpClient 사용하기 {id="using-a-custom-okhttpclient"}

`io.coil-kt.coil3:coil-network-okhttp`를 사용하는 경우, `ImageLoader`를 생성할 때 커스텀 `OkHttpClient`를 지정할 수 있습니다:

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
    이미 빌드된 `OkHttpClient`가 있는 경우, [`newBuilder()`](https://lysine.dev/okhttp/5.x/okhttp/okhttp3/-ok-http-client/#customize-your-client-with-newbuilder)를 사용하여 원본과 리소스를 공유하는 새 클라이언트를 빌드하세요.

## ImageLoader와 함께 HttpEngine 사용하기 {id="using-httpengine-with-an-imageloader"}

`HttpEngine`은 Android API 34 이상, 그리고 S SDK Extension 7 이상이 적용된 API 31~33에서 사용할 수 있습니다. 이를 사용하려면 `coil-network-httpengine`을 추가하고 `ImageLoader`에 해당 페처(fetcher)를 등록하세요.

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

네트워크 페처를 수동으로 등록하지 않으면, Coil의 서비스 로더(ServiceLoader)가 OkHttp, Ktor 3, Ktor 2, HttpEngine 순서로 사용 가능한 첫 번째 네트워크 클라이언트를 선택합니다.

## Cache-Control 지원 {id="cache-control-support"}

기본적으로 Coil 3.x는 `Cache-Control` 헤더를 준수하지 않으며 응답을 항상 디스크 캐시에 저장합니다.

`io.coil-kt.coil3:coil-network-cache-control`에는 `NetworkFetcher`가 네트워크 응답의 [`Cache-Control` 헤더](https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Cache-Control)를 준수하도록 보장하는 `CacheStrategy` 구현이 포함되어 있습니다.

`NetworkFetcher`에 `CacheControlCacheStrategy`를 전달한 다음, 커스텀 `NetworkFetcher`를 `ImageLoader`에 등록하세요:

```kotlin
OkHttpNetworkFetcherFactory(
    cacheStrategy = { CacheControlCacheStrategy() },
)
```

!!! Note
    Android API 레벨 25 이하를 지원하려면 `coreLibraryDesugaring`을 활성화해야 합니다. 활성화 방법은 [이 문서](https://developer.android.com/studio/write/java8-support#library-desugaring)를 참조하세요.

#### 헤더 {id="headers"}

이미지 요청에 헤더를 추가하는 방법은 두 가지가 있습니다. 단일 요청에 대해 헤더를 설정할 수 있습니다:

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

또는 `ImageLoader`에서 실행되는 모든 요청에 헤더를 설정하는 OkHttp [`Interceptor`](https://lysine.dev/okhttp/interceptors/)를 생성할 수 있습니다:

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