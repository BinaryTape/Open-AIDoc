# 開始使用

## Compose UI {id="compose-ui"}

一般的 Compose UI 專案通常需要匯入：

```kotlin
implementation("io.coil-kt.coil3:coil-compose:3.7.0")
implementation("io.coil-kt.coil3:coil-network-okhttp:3.7.0")
```

匯入完成後，你就可以使用 `AsyncImage` 從網路載入圖片：

```kotlin
AsyncImage(
    model = "https://example.com/image.jpg",
    contentDescription = null,
)
```

!!! Note
    OkHttp 支援 Android 和桌面版 JVM。針對同時以 iOS 或 Web 為目標的共用網路程式碼，請參閱 [Ktor 網路引擎](network.md#ktor-network-engines)。

## Android Views {id="android-views"}

如果你使用 Android Views 而非 Compose UI，請匯入：

```kotlin
implementation("io.coil-kt.coil3:coil:3.7.0")
implementation("io.coil-kt.coil3:coil-network-okhttp:3.7.0")
```

匯入完成後，你就可以使用 `ImageView.load` 擴充函式從網路載入圖片：

```kotlin
imageView.load("https://example.com/image.jpg")
```

## 配置 Singleton ImageLoader {id="configuring-the-singleton-imageloader"}

預設情況下，Coil 包含一個 Singleton `ImageLoader`。`ImageLoader` 透過擷取、解碼、快取並傳回結果來執行傳入的 `ImageRequest`。你不需要手動配置 `ImageLoader`；如果你未進行配置，Coil 將使用預設配置建立 Singleton `ImageLoader`。

你可以透過多種方式配置它（**僅擇一即可**）：

- 在應用程式的入口點附近（應用程式的根 `@Composable`）呼叫 `setSingletonImageLoaderFactory`。**這最適合 Compose Multiplatform 應用程式。**

```kotlin
setSingletonImageLoaderFactory { context ->
    ImageLoader.Builder(context)
        .crossfade(true)
        .build()
}
```

- 在 Android 中於 [`Application`](https://developer.android.com/reference/android/app/Application) 上實作 `SingletonImageLoader.Factory`。**這最適合 Android 應用程式。**

```kotlin
class CustomApplication : Application(), SingletonImageLoader.Factory {
    override fun newImageLoader(context: Context): ImageLoader {
        return ImageLoader.Builder(context)
            .crossfade(true)
            .build()
    }
}
```

- 在應用程式的入口點附近呼叫 `SingletonImageLoader.setSafe`（例如 Android 上的 `Application.onCreate`）。這是最具彈性的做法。

```kotlin
SingletonImageLoader.setSafe { context ->
    ImageLoader.Builder(context)
        .crossfade(true)
        .build()
}
```

!!! Note
    如果你正在編寫一個相依於 Coil 的程式庫，**不應該**取得/設定 Singleton `ImageLoader`。相反地，你應該相依於 `io.coil-kt.coil3:coil-core`，建立自己的 `ImageLoader` 並手動傳遞。如果你在程式庫中設定了 Singleton `ImageLoader`，且使用你程式庫的應用程式也使用了 Coil，這可能會覆寫應用程式所設定的 `ImageLoader`。

## 圖片 (Images) {id="images"}

為了支援多平台算繪，Coil 3.x 使用了自訂的 `coil3.Image` 類別。它取代了 Android 的 `Drawable`，但與其完全互通：

```kotlin
val drawable = image.asDrawable(resources)
val image = drawable.asImage()
```

Coil 還定義了 `coil3.Bitmap` 類別，它是 Android 上 `android.graphics.Bitmap` 或非 Android 平台上 `org.jetbrains.skia.Bitmap` 的型別別名：

```kotlin
val bitmap = image.toBitmap()
val image = bitmap.asImage()
```

它也與 Compose UI 的 `Painter` 類別互通。此擴充函式需要匯入 `coil-compose-core` 構件：

```kotlin
val painter = image.asPainter(LocalPlatformContext.current)
```

!!! Note
    `Painter` 無法轉換為 `Image`，因為 Painter 只能在 Composition 內部算繪，而 `Image` 必須能夠在任何 `Canvas` 上算繪。

## 構件 (Artifacts) {id="artifacts"}

以下是 Coil 發佈至 `mavenCentral()` 的主要構件清單：

* `io.coil-kt.coil3:coil`：預設構件，相依於 `io.coil-kt.coil3:coil-core`。包含 Singleton `ImageLoader` 及相關的擴充函式。
* `io.coil-kt.coil3:coil-core`：`io.coil-kt.coil3:coil` 的子集，**不包含** Singleton `ImageLoader` 及相關的擴充函式。
* `io.coil-kt.coil3:coil-compose`：預設的 [Compose UI](https://www.jetbrains.com/compose-multiplatform/) 構件，相依於 `io.coil-kt.coil3:coil` 與 `io.coil-kt.coil3:coil-compose-core`。包含使用 Singleton `ImageLoader` 的 `AsyncImage`、`rememberAsyncImagePainter` 和 `SubcomposeAsyncImage` 多載。
* `io.coil-kt.coil3:coil-compose-core`：`io.coil-kt.coil3:coil-compose` 的子集，不包含相依於 Singleton `ImageLoader` 的函式。
* `io.coil-kt.coil3:coil-network-core`：提供用於整合自訂網路程式庫的 `NetworkClient` 與 `NetworkFetcher`。請參閱[網路圖片](network.md)。
* `io.coil-kt.coil3:coil-network-okhttp`：包含使用 [OkHttp](https://github.com/square/okhttp) 從網路擷取圖片的支援。
* `io.coil-kt.coil3:coil-network-ktor2`：包含使用 [Ktor 2](https://github.com/ktorio/ktor) 從網路擷取圖片的支援。
* `io.coil-kt.coil3:coil-network-ktor3`：包含使用 [Ktor 3](https://github.com/ktorio/ktor) 從網路擷取圖片的支援。
* `io.coil-kt.coil3:coil-network-httpengine`：包含使用 Android 的 [HttpEngine](https://developer.android.com/reference/android/net/http/HttpEngine) 從網路擷取圖片的支援。需要 Android API 34 或更高版本，或在 Android API 31–33 上具備 S SDK Extension 7 或更高版本。
* `io.coil-kt.coil3:coil-network-cache-control`：包含從網路擷取圖片時遵循 [`Cache-Control` 標頭](https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Cache-Control)的支援。
* `io.coil-kt.coil3:coil-gif`：包含兩個[解碼器](/coil/api/coil-core/coil3.decode/-decoder)以支援解碼 GIF。詳情請參閱 [GIF](gifs.md)。
* `io.coil-kt.coil3:coil-svg`：包含一個[解碼器](/coil/api/coil-core/coil3.decode/-decoder)以支援解碼 SVG。詳情請參閱 [SVG](svgs.md)。
* `io.coil-kt.coil3:coil-video`：包含一個[解碼器](/coil/api/coil-core/coil3.decode/-decoder)以支援從 [Android 支援的任何影片格式](https://developer.android.com/guide/topics/media/media-formats#video-codecs)中解碼影格。詳情請參閱[影片](videos.md)。
* `io.coil-kt.coil3:coil-test`：包含支援測試的類別。詳情請參閱[測試](testing.md)。
* `io.coil-kt.coil3:coil-lint`：提供 Coil 的 Android Lint 檢查。`coil-core` 的 Android 變體會自動打包這些檢查。
* `io.coil-kt.coil3:coil-bom`：包含[物料清單 (Bill of Materials)](https://docs.gradle.org/7.2/userguide/platforms.html#sub:bom_import)。匯入 `coil-bom` 可讓你無需指定版本即可相依於其他 Coil 構件。
* `io.coil-kt.coil3:coil-version-catalog`：為 Coil 程式庫提供型別安全的 Gradle 相依性別名。可在 `settings.gradle` 或 `settings.gradle.kts` 中匯入。請參閱 [Gradle 版本目錄 (version catalogs)](https://docs.gradle.org/current/userguide/version_catalogs.html)。