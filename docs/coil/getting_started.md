# 开始使用

## Compose UI {id="compose-ui"}

典型的 Compose UI 项目通常需要导入：

```kotlin
implementation("io.coil-kt.coil3:coil-compose:3.7.0")
implementation("io.coil-kt.coil3:coil-network-okhttp:3.7.0")
```

导入后，您可以使用 `AsyncImage` 从网络加载图片：

```kotlin
AsyncImage(
    model = "https://example.com/image.jpg",
    contentDescription = null,
)
```

!!! Note
    OkHttp 支持 Android 与桌面 JVM。如需编写同样面向 iOS 或 Web 的共享网络代码，请参阅 [Ktor network engines](network.md#ktor-network-engines)。

## Android Views {id="android-views"}

如果您使用的是 Android Views 而非 Compose UI，请导入：

```kotlin
implementation("io.coil-kt.coil3:coil:3.7.0")
implementation("io.coil-kt.coil3:coil-network-okhttp:3.7.0")
```

导入后，您可以使用 `ImageView.load` 扩展函数从网络加载图片：

```kotlin
imageView.load("https://example.com/image.jpg")
```

## 配置单例 ImageLoader {id="configuring-the-singleton-imageloader"}

默认情况下，Coil 包含一个单例 `ImageLoader`。`ImageLoader` 通过获取、解码、缓存并返回结果来执行传入的 `ImageRequest`。您无需专门配置 `ImageLoader`；如果不配置，Coil 将使用默认配置创建单例 `ImageLoader`。

您可以通过多种方式进行配置（**仅选择其中一种**）：

- 在应用程序的入口点附近（即应用程序的根 `@Composable`）调用 `setSingletonImageLoaderFactory`。**这最适合 Compose Multiplatform 应用程序。**

```kotlin
setSingletonImageLoaderFactory { context ->
    ImageLoader.Builder(context)
        .crossfade(true)
        .build()
}
```

- 在 Android 中的 [`Application`](https://developer.android.com/reference/android/app/Application) 上实现 `SingletonImageLoader.Factory`。**这最适合 Android 应用程序。**

```kotlin
class CustomApplication : Application(), SingletonImageLoader.Factory {
    override fun newImageLoader(context: Context): ImageLoader {
        return ImageLoader.Builder(context)
            .crossfade(true)
            .build()
    }
}
```

- 在应用程序的入口点附近调用 `SingletonImageLoader.setSafe`（例如在 Android 的 `Application.onCreate` 中）。这种方式最为灵活。

```kotlin
SingletonImageLoader.setSafe { context ->
    ImageLoader.Builder(context)
        .crossfade(true)
        .build()
}
```

!!! Note
    如果您正在编写依赖 Coil 的库，则**不应**获取/设置单例 `ImageLoader`。相反，您应该依赖 `io.coil-kt.coil3:coil-core`，创建您自己的 `ImageLoader`，并手动进行传递。如果您在库中设置了单例 `ImageLoader`，当使用该库的应用程序也使用 Coil 时，可能会覆盖该应用程序设置的 `ImageLoader`。

## 图片 {id="images"}

为了支持多平台渲染，Coil 3.x 使用了自定义的 `coil3.Image` 类。它取代了 Android 的 `Drawable`，但与其完全互操作：

```kotlin
val drawable = image.asDrawable(resources)
val image = drawable.asImage()
```

Coil 还定义了一个 `coil3.Bitmap` 类，它是 Android 上的 `android.graphics.Bitmap` 或非 Android 平台上的 `org.jetbrains.skia.Bitmap` 的类型别名：

```kotlin
val bitmap = image.toBitmap()
val image = bitmap.asImage()
```

它还可以与 Compose UI 的 `Painter` 类互操作。此扩展函数需要导入 `coil-compose-core` 构件：

```kotlin
val painter = image.asPainter(LocalPlatformContext.current)
```

!!! Note
    `Painter` 无法转换为 `Image`，因为 painter 只能在组合（composition）内渲染，而 `Image` 必须能够在任何 `Canvas` 上渲染。

## 构件 {id="artifacts"}

以下是 Coil 发布到 `mavenCentral()` 的主要构件列表：

* `io.coil-kt.coil3:coil`：默认构件，依赖于 `io.coil-kt.coil3:coil-core`。包含单例 `ImageLoader` 及相关的扩展函数。
* `io.coil-kt.coil3:coil-core`：`io.coil-kt.coil3:coil` 的子集，**不包含**单例 `ImageLoader` 及相关扩展函数。
* `io.coil-kt.coil3:coil-compose`：默认的 [Compose UI](https://www.jetbrains.com/compose-multiplatform/) 构件，依赖于 `io.coil-kt.coil3:coil` 和 `io.coil-kt.coil3:coil-compose-core`。包含使用单例 `ImageLoader` 的 `AsyncImage`、`rememberAsyncImagePainter` 和 `SubcomposeAsyncImage` 的重载版本。
* `io.coil-kt.coil3:coil-compose-core`：`io.coil-kt.coil3:coil-compose` 的子集，不包含依赖单例 `ImageLoader` 的函数。
* `io.coil-kt.coil3:coil-network-core` 提供用于集成自定义网络库的 `NetworkClient` 与 `NetworkFetcher`。请参阅 [Network Images](network.md)。
* `io.coil-kt.coil3:coil-network-okhttp`：包含使用 [OkHttp](https://github.com/square/okhttp) 从网络获取图片的支持。
* `io.coil-kt.coil3:coil-network-ktor2`：包含使用 [Ktor 2](https://github.com/ktorio/ktor) 从网络获取图片的支持。
* `io.coil-kt.coil3:coil-network-ktor3`：包含使用 [Ktor 3](https://github.com/ktorio/ktor) 从网络获取图片的支持。
* `io.coil-kt.coil3:coil-network-httpengine`：包含使用 Android 的 [HttpEngine](https://developer.android.com/reference/android/net/http/HttpEngine) 从网络获取图片的支持。需要 Android API 34 或更高版本，或在 Android API 31–33 上需要 S SDK Extension 7 或更高版本。
* `io.coil-kt.coil3:coil-network-cache-control`：包含在从网络获取图片时遵循 [`Cache-Control` 标头](https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Cache-Control) 的支持。
* `io.coil-kt.coil3:coil-gif`：包含两个[解码器](/coil/api/coil-core/coil3.decode/-decoder)以支持解码 GIF。详细信息请参阅 [GIFs](gifs.md)。
* `io.coil-kt.coil3:coil-svg`：包含一个[解码器](/coil/api/coil-core/coil3.decode/-decoder)以支持解码 SVG。详细信息请参阅 [SVGs](svgs.md)。
* `io.coil-kt.coil3:coil-video`：包含一个[解码器](/coil/api/coil-core/coil3.decode/-decoder)以支持从 [Android 支持的任何视频格式](https://developer.android.com/guide/topics/media/media-formats#video-codecs)中解码帧。详细信息请参阅 [videos](videos.md)。
* `io.coil-kt.coil3:coil-test`：包含用于支持测试的类。详细信息请参阅 [testing](testing.md)。
* `io.coil-kt.coil3:coil-lint` 提供 Coil 的 Android lint 检查。`coil-core` 的 Android 变体已自动捆绑这些检查。
* `io.coil-kt.coil3:coil-bom`：包含一个[物料清单 (BOM)](https://docs.gradle.org/7.2/userguide/platforms.html#sub:bom_import)。导入 `coil-bom` 允许您依赖其他 Coil 构件而无需指定版本。
* `io.coil-kt.coil3:coil-version-catalog` 为 Coil 库提供类型安全的 Gradle 依赖别名。请在 `settings.gradle` 或 `settings.gradle.kts` 中导入它。请参阅 [Gradle version catalogs](https://docs.gradle.org/current/userguide/version_catalogs.html)。