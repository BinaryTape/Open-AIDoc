# 更新日志

## [3.7.0] - 2026 年 12 月 8 日 {id="370-december-8-2026"}

- **重要**：将 Android 的最低 SDK 版本提升至 24。([#3579](https://github.com/coil-kt/coil/pull/3579))
- **新增**：添加 `coil-network-httpengine`，以支持在 API 34+ 或 S SDK Extension 7+ 上使用 Android 的 `HttpEngine` 加载网络图片。`HttpEngine` 原生支持 HTTP/2 和 HTTP/3。请参阅 [HttpEngine 设置](https://coil-kt.github.io/coil/network/#using-httpengine-with-an-imageloader)。([#3659](https://github.com/coil-kt/coil/pull/3659))
- **新增**：为非 Compose 多平台构件添加对 tvOS 目标（`tvosArm64` 和 `tvosSimulatorArm64`）的支持。([#3694](https://github.com/coil-kt/coil/pull/3694))
- **新增**：以 `io.coil-kt.coil3:coil-version-catalog` 发布 [Gradle 版本目录 (version catalog)](https://docs.gradle.org/current/userguide/version_catalogs.html)。([#3574](https://github.com/coil-kt/coil/pull/3574))
- 通过减少像素复制与内存分配，并跳过已取消请求的处理工作，提高 JS/WASM 上的图片解码性能。([#3575](https://github.com/coil-kt/coil/pull/3575)，[#3608](https://github.com/coil-kt/coil/pull/3608))
- 修复从 Windows 文件路径加载图片的问题，包括打包在 JAR 中的 Compose Multiplatform 资源。([#3660](https://github.com/coil-kt/coil/pull/3660))
- 让 Compose 淡入淡出效果遵循请求的 `maxBitmapSize`，并为 `CrossfadePainter` 添加 `maxSize` 形参。([#3630](https://github.com/coil-kt/coil/pull/3630))
- 修复弱引用内存缓存会丢弃现有键对应较小图片的问题。([#3522](https://github.com/coil-kt/coil/pull/3522))
- 在 Apple 平台上使用物理内存来估算用于计算缓存大小的可用内存。([#3481](https://github.com/coil-kt/coil/pull/3481))
- 修复 Android 上磁盘缓存大小的计算，使其使用可用磁盘空间。([#3624](https://github.com/coil-kt/coil/pull/3624))
- 在 JVM 上对 Coil 进行代码缩减（shrink）时保留 AtomicFU 的 volatile 字段。([#3625](https://github.com/coil-kt/coil/pull/3625))
- 将最低 Kotlin 语言版本更新至 2.3。
- 将 Android 编译 SDK 更新至 37.1。
- 将 Kotlin 更新至 2.5.0。
- 将 Compose Multiplatform 更新至 1.13.0。
- 将 OkHttp 更新至 4.12.1。
- 将 Okio 更新至 3.18.2。
- 将 Skiko 更新至 0.156.1。
- 将 `kotlinx-browser` 更新至 0.6.1。
- 将 `kotlinx-io-okio` 更新至 0.9.3。
- 将 `androidx.annotation` 更新至 1.11.0。
- 将 `androidx.core` 更新至 1.18.0。
- 将 `androidx.lifecycle` 更新至 2.10.0。

## [3.6.3] - 2026 年 9 月 18 日 {id="363-september-18-2026"}

- 修复使用 Android Gradle 插件 9.4.0 和 R8 进行构建时，因 Kotlin 模块名称元数据中包含无效字符而导致失败的问题。

## [3.6.2] - 2026 年 9 月 4 日 {id="362-september-4-2026"}

- 修复若等待中的请求被取消，`DeDupeConcurrentRequestStrategy` 会挂起该键的后续请求的问题。([#3566](https://github.com/coil-kt/coil/pull/3566))
- 修复使用 Compose Multiplatform 1.13 时的 JS/WASM 链接错误。([#3568](https://github.com/coil-kt/coil/pull/3568))

## [3.6.1] - 2026 年 9 月 1 日 {id="361-september-1-2026"}

- 修复启用 ES 模块时 JS 构建失败的问题。([#3558](https://github.com/coil-kt/coil/pull/3558))

## [3.6.0] - 2026 年 8 月 26 日 {id="360-august-26-2026"}

- **新增**：在 JS/WASM 上添加对加载 `blob:` URL（对象 URL）的支持。([#3504](https://github.com/coil-kt/coil/pull/3504))
- **新增**：添加 `ImageRequest.Builder.allowPartialImage` 和 `ImageLoader.Builder.allowPartialImage`，用于配置 Android 上的 `StaticImageDecoder` 是否接受不完整的图片。该选项默认启用，与先前 Coil 版本的行为一致。([#3494](https://github.com/coil-kt/coil/pull/3494))
- 修复 `AsyncImage` 在使用反向约束测量时崩溃的问题。([#3470](https://github.com/coil-kt/coil/pull/3470))
- 修复 Compose `filterQuality` 未应用于基于 Drawable 的图片（包括 GIF）的问题。([#3469](https://github.com/coil-kt/coil/pull/3469))
- 修复 JS/WASM 图片解码器的内存泄漏问题。([#3503](https://github.com/coil-kt/coil/pull/3503))
- 修复在经 R8 9.0+ 优化的构建中，图片无法通过 `GenericViewTarget` 渲染的问题。([#3518](https://github.com/coil-kt/coil/pull/3518))
- 在 JVM 上改用 `Runtime.maxMemory()` 确定最大内存缓存大小，而非假定拥有 512 MB 的可用内存。([#3458](https://github.com/coil-kt/coil/pull/3458))
- 将 ProGuard 规则打包进非 Android JVM 构件中。([#3476](https://github.com/coil-kt/coil/pull/3476))
- 将 Android 编译 SDK 更新至 37。
- 将 Kotlin 更新至 2.4.10。
- 将 Compose 更新至 1.12.0。
- 将 Okio 更新至 3.18.1。
- 将 Skiko 更新至 0.150.1。
- 将 `kotlinx-io-okio` 更新至 0.9.1。

## [3.5.0] - 2026 年 6 月 10 日 {id="350-june-10-2026"}

自 `3.4.0` 以来的变更：

- **重要**：移除 `iosX64` 和 `macosX64` 目标。([#3386](https://github.com/coil-kt/coil/pull/3386))
- **重要**：将 Android 的最低 SDK 版本提升至 23。([#3283](https://github.com/coil-kt/coil/pull/3283))
- **新增**：在 JS/WASM 上添加快速 WebP 尺寸提取功能，以避免回退到完整的 Skia 解码。([#3341](https://github.com/coil-kt/coil/pull/3341))
- 移除 `ImageLoader.Builder.memoryCacheMaxSizePercentWhileInBackground` 上的实验性注解。([#3439](https://github.com/coil-kt/coil/pull/3439))
- 修复 `CacheStrategy` 实现无法刷新已缓存的失败响应（例如已过期的缓存 `404` 响应）的问题。([#3401](https://github.com/coil-kt/coil/pull/3401))
- 在协程上下文中查找 `ContinuationInterceptor`，而非 `CoroutineDispatcher`。([#3415](https://github.com/coil-kt/coil/pull/3415))
- 将 Android 编译 SDK 更新至 36。
- 将 Kotlin 语言版本更新至 2.2。
- 将 Kotlin 更新至 2.4.0。
- 将 Compose 更新至 1.11.1。
- 将 Okio 更新至 3.17.0。
- 将 Skiko 更新至 0.144.6。
- 将 `androidx.annotation` 更新至 1.10.0。

自 `3.5.0-beta01` 以来的变更：

- 移除 `ImageLoader.Builder.memoryCacheMaxSizePercentWhileInBackground` 上的实验性注解。([#3439](https://github.com/coil-kt/coil/pull/3439))
- 在协程上下文中查找 `ContinuationInterceptor`，而非 `CoroutineDispatcher`。([#3415](https://github.com/coil-kt/coil/pull/3415))
- 将 Kotlin 语言版本更新至 2.2。
- 将 Kotlin 更新至 2.4.0。
- 将 Compose 更新至 1.11.1。
- 将 Skiko 更新至 0.144.6。

## [3.5.0-beta01] - 2026 年 5 月 4 日 {id="350-beta01-may-4-2026"}

- 移除 `iosX64` 和 `macosX64` 目标。([#3386](https://github.com/coil-kt/coil/pull/3386))
- 将 Android 的最低 SDK 版本提升至 23。([#3283](https://github.com/coil-kt/coil/pull/3283))
- 在 JS/WASM 上添加快速 WebP 尺寸提取功能，以避免回退到完整的 Skia 解码。([#3341](https://github.com/coil-kt/coil/pull/3341))
- 修复 `CacheStrategy` 实现无法刷新已缓存的失败响应（例如已过期的缓存 `404` 响应）的问题。([#3401](https://github.com/coil-kt/coil/pull/3401))
- 将编译 SDK 更新至 36。
- 将 Kotlin 更新至 2.3.21。
- 将 Compose 更新至 1.11.0-beta03。
- 将 Okio 更新至 3.17.0。
- 将 Skiko 更新至 0.144.5。
- 将 `androidx.annotation` 更新至 1.10.0。

## [3.4.0] - 2026 年 2 月 24 日 {id="340-february-24-2026"}

- **新增**：添加 `ConcurrentRequestStrategy`，以支持合并针对同一键的进行中网络请求。([#2995](https://github.com/coil-kt/coil/pull/2995)，[#3326](https://github.com/coil-kt/coil/pull/3326))
    - `DeDupeConcurrentRequestStrategy` 启用了此行为，并允许等待方等待进行中网络请求的结果。
        - 该行为属于实验性功能，目前默认处于禁用状态。
        - 目前，请求始终根据其 `diskCacheKey` 进行合并。
    - `OkHttpNetworkFetcherFactory`、`KtorNetworkFetcherFactory` 和 `NetworkFetcher.Factory` 现已支持接收 `concurrentRequestStrategy`。
- **新增**：在 JS/WASM 上使用 Web Worker 解码图片，以避免阻塞浏览器主线程。([#3305](https://github.com/coil-kt/coil/pull/3305))
- **新增**：为非 Compose 多平台构件添加对 Linux 原生目标（`linuxX64` 和 `linuxArm64`）的支持。([#3054](https://github.com/coil-kt/coil/pull/3054))
- **新增**：添加仅限 Compose 的 API，以改进后续请求之间的过渡效果。([#3141](https://github.com/coil-kt/coil/pull/3141)，[#3175](https://github.com/coil-kt/coil/pull/3175))
    - `ImageRequest.Builder.useExistingImageAsPlaceholder` 支持在未设置占位图时，将上一张图片用作交叉淡入淡出过渡。
    - `ImageRequest.Builder.preferEndFirstIntrinsicSize` 允许 `CrossfadePainter` 优先使用结束绘制器（end painter）的固有尺寸。
- **新增**：在 `coil-gif` 中添加 `ImageLoader.Builder.repeatCount(Int)`，用于设置全局动图重复播放次数。([#3143](https://github.com/coil-kt/coil/pull/3143))
- **新增**：在 `coil-video` 中添加对优先使用内嵌视频缩略图的支持。([#3107](https://github.com/coil-kt/coil/pull/3107))
- **新增**：随 `coil-core` 一同发布 `coil-lint`，并添加 Lint 检查，用于捕获在 `ImageRequest.Builder` 代码块中意外调用 `kotlin.error()` 的情况。([#3304](https://github.com/coil-kt/coil/pull/3304))
- 将 Kotlin 语言版本设置为 2.1。([#3302](https://github.com/coil-kt/coil/pull/3302))
- 让 `BitmapFetcher` 在公共代码中可用。([#3286](https://github.com/coil-kt/coil/pull/3286))
- 在 Android 上创建单例 `ImageLoader` 时使用 `applicationContext`。([#3246](https://github.com/coil-kt/coil/pull/3246))
- 默认缓存符合条件的非 2xx HTTP 响应（例如 `404`），并不再缓存不可缓存的响应（例如 `500`）。([#3137](https://github.com/coil-kt/coil/pull/3137)，[#3139](https://github.com/coil-kt/coil/pull/3139))
- 修复读取 OkHttp 响应体时潜在的竞态条件。([#3186](https://github.com/coil-kt/coil/pull/3186))
- 修复 `maxBitmapSize` 边缘情况，以防止在 Android 上因位图过大而崩溃。([#3259](https://github.com/coil-kt/coil/pull/3259))
- 将 Kotlin 更新至 2.3.10。
- 将 Compose 更新至 1.9.3。
- 将 Okio 更新至 3.16.4。
- 将 Skiko 更新至 0.9.22.2。
- 将 `kotlinx-io-okio` 更新至 0.9.0。
- 将 `androidx.core` 更新至 1.16.0。
- 将 `androidx.lifecycle` 更新至 2.9.4。
- 将 `androidx.exifinterface` 更新至 1.4.2。

## [3.3.0] - 2025 年 7 月 22 日 {id="330-july-22-2025"}

- **新增**：引入新 API，用于在应用处于后台时限制 Android 上的 `MemoryCache.maxSize`。
    - 若设置了 `ImageLoader.Builder.memoryCacheMaxSizePercentWhileInBackground`，当应用处于后台时，`ImageLoader` 的内存缓存将被限制为其最大容量的指定百分比。该设置目前默认禁用。
    - 应用进入后台时，会从内存缓存中清理图片以达到受限的最大容量，但内存缓存对最近清理图片的弱引用不受影响。这意味着若某张图片当前仍在其他位置被引用（例如 `AsyncImage`、`ImageView` 等），它仍会保留在内存缓存中。
    - 该 API 有助于减少后台内存使用，防止应用被系统过早终止，并帮助减轻用户设备上的内存压力。
- **新增**：为 `SvgDecoder` 添加 `Svg.Parser` 实参。
    - 当默认 SVG 解析器无法满足需求时，可通过此实参使用自定义 SVG 解析器。
- 为 `SvgDecoder` 添加 `density` 实参，支持提供自定义密度倍率。
- 添加 `Uri.Builder`，支持复制和修改 `Uri`。
- 添加 `ImageLoader.Builder.mainCoroutineContext`，支持在测试中覆盖 Coil 对 `Dispatchers.main.immediate` 的使用。
- 修复在动画结束取消引用 `start` 图片时，`CrossfadePainter.intrinsicSize` 发生变化的问题。该修复使其与 `CrossfadeDrawable` 的行为保持一致。
- 修复无法从 Java 访问 `ImageLoaders.executeBlocking` 的问题。
- 在 `coil-network-ktor3` 中使用 `kotlinx.io` 的 Okio 互操作模块。
- 将 `kotlinx-datetime` 更新至 `0.7.1`。
    - 本次发布包含二进制不兼容的变更，仅影响 `coil-network-cache-control` 模块。详情请参阅[此处](https://github.com/Kotlin/kotlinx-datetime?tab=readme-ov-file#deprecation-of-instant)。
- 将 Kotlin 更新至 2.2.0。
- 将 Compose 更新至 1.8.2。
- 将 Okio 更新至 3.15.0。
- 将 Skiko 更新至 0.9.4.2。

## [3.2.0] - 2025 年 5 月 13 日 {id="320-may-13-2025"}

自 `3.1.0` 以来的变更：

- **重要**：由于 Compose `1.8.0` 的要求，`coil-compose` 和 `coil-compose-core` 现要求 Java 11 字节码。有关如何启用的方法，请参阅[此处](https://coil-kt.github.io/coil/faq/#how-do-i-target-java-8-or-java-11)。
- 将 `AsyncImagePreviewHandler` 的函数式构造函数更改为返回 `AsyncImagePainter.State.Success` 而非 `AsyncImagePainter.State.Loading`。
- 修复 `ConstraintsSizeResolver#size()` 中的取消操作。
- 修复使用 R8 构建时缺失 `PlatformContext` 的警告。
- 修复返回默认 `FakeImageLoaderEngine` 响应时，`FakeImageLoaderEngine` 未设置 `Transition.Factory.NONE` 的问题。
- 移除 `ColorImage` 上的实验性注解。
- 在 `CacheControlCacheStrategy` 中延迟解析网络标头。
- 重构 `CircleCropTransformation` 和 `RoundedCornersTransformation` 以共享公共代码。
- 若 `ExifOrientationStrategy` 不是 `RESPECT_PERFORMANCE`，则在内部回退使用 `BitmapFactory`。
- 将 Kotlin 更新至 2.1.20。
- 将 Compose 更新至 1.8.0。
- 将 Okio 更新至 3.11.0。
- 将 Skiko 更新至 0.9.4。
- 将 Coroutines 更新至 1.10.2。
- 将 `accompanist-drawablepainter` 更新至 0.37.3。

自 `3.2.0-rc02` 以来的变更：

- 若 `ExifOrientationStrategy` 不是 `RESPECT_PERFORMANCE`，则在内部回退使用 `BitmapFactory`。
- 将 Compose 更新至 1.8.0。
- 将 `accompanist-drawablepainter` 更新至 0.37.3。

## [3.2.0-rc02] - 2025 年 4 月 26 日 {id="320-rc02-april-26-2025"}

- 修复在非 JVM 目标上使用 `KtorNetworkFetcherFactory` (Ktor 3) 加载图片时，图片请求失败并抛出 `ClosedByteChannelException` 的问题。

## [3.2.0-rc01] - 2025 年 4 月 24 日 {id="320-rc01-april-24-2025"}

- **重要**：由于 Compose `1.8.0` 的要求，`coil-compose` 和 `coil-compose-core` 现要求 Java 11 字节码。有关如何启用的方法，请参阅[此处](https://coil-kt.github.io/coil/faq/#how-do-i-target-java-8-or-java-11)。
- 将 `AsyncImagePreviewHandler` 的函数式构造函数更改为返回 `AsyncImagePainter.State.Success` 而非 `AsyncImagePainter.State.Loading`。
- 修复 `ConstraintsSizeResolver#size()` 中的取消操作。
- 修复使用 R8 构建时缺失 `PlatformContext` 的警告。
- 修复返回默认 `FakeImageLoaderEngine` 响应时，`FakeImageLoaderEngine` 未设置 `Transition.Factory.NONE` 的问题。
- 移除 `ColorImage` 上的实验性注解。
- 在 `CacheControlCacheStrategy` 中延迟解析网络标头。
- 重构 `CircleCropTransformation` 和 `RoundedCornersTransformation` 以共享公共代码。
- 在 `coil-network-ktor2` 和 `coil-network-ktor3` 中使用 `kotlinx.io` 的 Okio 互操作模块。
- 将 Kotlin 更新至 2.1.20。
- 将 Compose 更新至 1.8.0-rc01。
- 将 Okio 更新至 3.11.0。
- 将 Skiko 更新至 0.9.4。
- 将 Coroutines 更新至 1.10.2。

## [3.1.0] - 2025 年 2 月 4 日 {id="310-february-4-2025"}

- 提升 `AsyncImage` 性能。
    - 运行时性能提升了 25% 至 40%（取决于 Composable 是处于实例化还是复用阶段）。内存分配也减少了 35% 至 48%。更多信息请参阅[此处](https://github.com/coil-kt/coil/pull/2795)。
- 添加 `ColorImage` 并弃用 `FakeImage`。
    - `ColorImage` 适用于在测试和预览中返回模拟值。它与 `FakeImage` 满足相同的使用场景，但位于 `coil-core` 中更易获取，而无需依赖 `coil-test`。
- 移除 `coil-compose-core` 对 `Dispatchers.Main.immedate` 的依赖。
    - 这同时修复了在 Paparazzi 和 Roborazzi 屏幕截图测试中，`AsyncImagePainter` 无法同步执行 `ImageRequest` 的问题。
- 添加对格式为 `data:[<mediatype>][;base64],<data>` 的 [Data URI](https://www.ietf.org/rfc/rfc2397.txt) 的支持。
- 添加 `AnimatedImageDecoder.ENCODED_LOOP_COUNT`，以支持使用 GIF 元数据中编码的循环播放次数。
- 为 `NetworkRequest` 添加 `Extras`，以支持自定义扩展。
- 添加 `DiskCache.Builder.cleanupCoroutineContext` 并弃用 `DiskCache.Builder.cleanupDispatcher`。
- 添加 `ImageLoader.Builder.imageDecoderEnabled`，支持在 API 29 及以上版本上有选择地禁用 `android.graphics.ImageDecoder`。
- 当 `ImageRequest` 的数据类型没有注册对应的 `Keyer` 时记录警告日志。
- 将 `CrossfadePainter` 公开为 public。
- 在所有多平台目标上支持 `Transformation`。
- 在 `CacheControlCacheStrategy` 中支持将 0 作为 `Expires` 标头值。
- 修复当 `ContentScale` 在 `None` 与其他值之间切换时，`AsyncImage`/`SubcomposeAsyncImage`/`rememberAsyncImage` 不会发起新 `ImageRequest` 的问题。
- 将 Kotlin 更新至 2.1.10。
    - 注意：如果使用了 Kotlin Native，由于 [LLVM 更新](https://kotlinlang.org/docs/whatsnew21.html#llvm-update-from-11-1-0-to-16-0-0)，本版本要求使用 Kotlin 2.1.0 或更高版本进行编译。
- 将 Compose 更新至 1.7.3。
- 将 `androidx.core` 更新至 1.15.0。

## [3.0.4] - 2024 年 11 月 25 日 {id="304-november-25-2024"}

- 修复矢量 Drawable 无法在 Android Studio 预览中渲染的问题。
- 修复尺寸超过 `maxBitmapSize` 的请求可能发生内存缓存未命中的问题。
- 修复 `FakeImage` 无法在 Android 上渲染的问题。
- 修复当配合 `AsyncImage`/`rememberAsyncImagePainter`/`SubcomposeAsyncImage` 使用时，请求的 `Transformation` 发生改变却未发起新图片请求的问题。
- 修复 `ScaleDrawable` 和 `CrossfadeDrawable` 不遵循色调（tint）状态的问题。
- 允许 `ImageDecoder` 解码不完整的图片源。这与 `BitmapFactory` 中的行为一致。
- 修复解码后未调用 `Bitmap.prepareToDraw()` 的问题。
- `SvgDecoder` 不应对非光栅化图片返回 `isSampled = true`。
- 在即时主分发器不可用时，Compose 中回退使用 `Dispatchers.Unconfined`。此情况仅用于预览/测试环境。
- 将 Ktor 2 更新至 `2.3.13`。

## [3.0.3] - 2024 年 11 月 14 日 {id="303-november-14-2024"}

- 修复根据 `ImageView` 的 `ScaleType` 设置 `ImageRequest.scale` 的问题。
- 修复删除文件后 `DiskCache` 未能跟踪条目移除的边缘情况。
- 记录错误日志时向 `Logger` 传递 Throwable。
- 不再将 `kotlin-stdlib-jdk7` 和 `kotlin-stdlib-jdk8` 替换为 `kotlin-stdlib`。

## [3.0.2] - 2024 年 11 月 9 日 {id="302-november-9-2024"}

- 修复在 Android 上使用自定义 `CacheStrategy` 调用 `OkHttpNetworkFetcherFactory` 时崩溃的问题。
- 修复 `CacheControlCacheStrategy` 计算缓存条目生命周期错误的问题。
- 修复当 API >= 28 时，仅在为 `ARGB_8888` 或 `HARDWARE` 时才遵循 `ImageRequest.bitmapConfig` 的问题。

## [3.0.1] - 2024 年 11 月 7 日 {id="301-november-7-2024"}

- 修复使用基于硬件位图的 `BitmapImage` 调用 `Image.toBitmap` 时崩溃的问题。
- 修复 `AsyncImageModelEqualityDelegate.Default` 对非 `ImageRequest` 模型进行相等性比较错误的问题。

## [3.0.0] - 2024 年 11 月 4 日 {id="300-november-4-2024"}

Coil 3.0.0 是 Coil 的下一个主要版本，全面支持 [Compose Multiplatform](https://www.jetbrains.com/compose-multiplatform/)。

[有关 3.0.0 中改进与重要变更的完整列表，请查看升级指南](https://coil-kt.github.io/coil/upgrading_to_coil3/)。

自 `3.0.0-rc02` 以来的变更：

- 移除剩余的已弃用方法。

## [3.0.0-rc02] - 2024 年 10 月 28 日 {id="300-rc02-october-28-2024"}

[有关 3.x 中改进与重要变更的完整列表，请查看升级指南](https://coil-kt.github.io/coil/upgrading_to_coil3/)。自 `3.0.0-rc01` 以来的变更：

- 添加 `BlackholeDecoder`。此功能简化了[仅磁盘缓存的预加载](https://coil-kt.github.io/coil/faq/#how-do-i-preload-an-image)。
- 为 `ConstraintsSizeResolver` 和 `DrawScopeSizeResolver` 添加 `remember` 函数。
- 移除 `AsyncImage` 中的 `EqualityDelegate` 形参。取而代之的是，应当通过 `LocalAsyncImageModelEqualityDelegate` 进行设置。
- 修复当父级 Composable 使用 `IntrinsicSize` 时 `AsyncImage` 无法渲染的问题。
- 修复当 `AsyncImagePainter` 没有子绘制器时，`AsyncImage` 填满可用约束的问题。
- 修复当观察 `rememberAsyncImagePainter` 的状态时，因 `EqualityDelegate` 被忽略而导致无限重组的问题。
- 修复解析包含特殊字符的 `File`/`Path` 路径的问题。
- 修复在 `VideoFrameDecoder` 中使用自定义 `FileSystem` 实现的问题。
- 将 Ktor 更新至 `3.0.0`。
- 将 `androidx.annotation` 更新至 `1.9.0`。

## [3.0.0-rc01] - 2024 年 10 月 8 日 {id="300-rc01-october-8-2024"}

[有关 3.x 中改进与重要变更的完整列表，请查看升级指南](https://coil-kt.github.io/coil/upgrading_to_coil3/)。自 `3.0.0-alpha10` 以来的变更：

- **破坏性变更**：默认禁用 `addLastModifiedToFileCacheKey`，并允许在各个请求中单独设置。可使用相同的标志重新启用该行为。
- **新增**：引入新的 `coil-network-cache-control` 构件，实现了对 [`Cache-Control` 标头](https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Cache-Control)的支持。
- **新增**：为 `SvgDecoder.Factory` 添加 `scaleToDensity` 属性。该属性可确保具有固有尺寸的 SVG 会乘以设备密度（仅在 Android 上支持）。
- 将 `ExifOrientationPolicy` 重命名为 `ExifOrientationStrategy`。
- 在从 `MemoryCache` 获取时移除不可共享的图片。
- 将 `ConstraintsSizeResolver` 公开为 public。
- 稳定 `setSingletonImageLoaderFactory`。
- 在 `coil-network-ktor3` 中恢复经过优化的 JVM I/O 函数。
- 将 `pdf` 添加至 MIME 类型列表。
- 将编译 SDK 更新至 35。
- 将 Kotlin 更新至 2.0.20。
- 将 Okio 更新至 3.9.1。

## [3.0.0-alpha10] - 2024 年 8 月 7 日 {id="300-alpha10-august-7-2024"}

- **破坏性变更**：使用面向 `NetworkFetcher` 的 `ConnectivityChecker` 接口替代 `ImageLoader.Builder.networkObserverEnabled`。
    - 若要禁用网络观察器，请将 `ConnectivityChecker.ONLINE` 传递给 `KtorNetworkFetcherFactory`/`OkHttpNetworkFetcherFactory` 的构造函数。
- **新增**：支持在所有平台上加载 [Compose Multiplatform 资源](https://www.jetbrains.com/help/kotlin-multiplatform-dev/compose-images-resources.html)。要加载资源，请使用 `Res.getUri`：

```kotlin
AsyncImage(
    model = Res.getUri("drawable/image.jpg"),
    contentDescription = null,
)
```

- 为 `ImageLoader` 和 `ImageRequest` 添加 `maxBitmapSize` 属性。
    - 该属性默认值为 4096x4096，为所分配位图的尺寸提供了安全的上限。这有助于防止意外使用 `Size.ORIGINAL` 加载极大图片而引发内存不足异常。
- 将 `ExifOrientationPolicy` 转换为接口以支持自定义策略。
- 修复 Windows 文件路径的 `Uri` 处理问题。
- 从 `Image` API 中移除 `@ExperimentalCoilApi`。
- 将 Kotlin 更新至 2.0.10。

## [3.0.0-alpha09] - 2024 年 7 月 23 日 {id="300-alpha09-july-23-2024"}

- **破坏性变更**：将 `io.coil-kt.coil3:coil-network-ktor` 构件重命名为 `io.coil-kt.coil3:coil-network-ktor2`（依赖于 Ktor 2.x）。此外，引入依赖于 Ktor 3.x 的 `io.coil-kt.coil3:coil-network-ktor3`。`wasmJs` 支持仅在 Ktor 3.x 中可用。
- **新增**：添加 `AsyncImagePainter.restart()` 以手动重启图片请求。
- 从 `NetworkClient` 及相关类中移除 `@ExperimentalCoilApi`。
- 优化 `ImageRequest` 以避免不必要的 `Extras` 和 `Map` 分配。

## [2.7.0] - 2024 年 7 月 17 日 {id="270-july-17-2024"}

- 轻微优化内部协程用法，以提升 `ImageLoader.execute`、`AsyncImage`、`SubcomposeAsyncImage` 和 `rememberAsyncImagePainter` 的性能。([#2205](https://github.com/coil-kt/coil/pull/2205))
- 修复分块传输响应（chunked responses）重复发起网络调用的问题。([#2363](https://github.com/coil-kt/coil/pull/2363))
- 将 Kotlin 更新至 2.0.0。
- 将 Compose UI 更新至 1.6.8。
- 将 Okio 更新至 3.9.0。

## [3.0.0-alpha08] - 2024 年 7 月 8 日 {id="300-alpha08-july-8-2024"}

- **破坏性变更**：将 `ImageRequest` 和 `ImageLoader` 中的 `dispatcher` 方法重命名为 `coroutineContext`。例如，`ImageRequest.Builder.dispatcher` 现更名为 `ImageRequest.Builder.coroutineContext`。进行此重命名是因为该方法现可接收任意 `CoroutineContext`，不再硬性要求传入 `Dispatcher`。
- 修复：修复可能因竞态条件而发生的 `IllegalStateException: Reading a state that was created after the snapshot was taken or in a snapshot that has not yet been applied`。
    - 注意：此修改重新引入了对 `Dispatchers.Main.immediate` 的软依赖。因此，在 JVM 上应重新添加对 [`kotlinx-coroutines-swing`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-swing/) 的依赖。若未导入该依赖，`ImageRequest` 将无法立即调度，并在设置 `ImageRequest.placeholder` 或从内存缓存解析时产生一帧的延迟。

## [3.0.0-alpha07] - 2024 年 6 月 26 日 {id="300-alpha07-june-26-2024"}

- **破坏性变更**：`AsyncImagePainter` 默认不再等待 `onDraw`，而是直接使用 `Size.ORIGINAL`。
    - 这修复了[与 Roborazzi/Paparazzi 的兼容性问题](https://github.com/coil-kt/coil/issues/1910)，并从整体上提高了测试的可靠性。
    - 若要恢复为等待 `onDraw` 的旧行为，请将 `DrawScopeSizeResolver` 设置为 `ImageRequest.sizeResolver`。
- **破坏性变更**：重构多平台 `Image` API。值得注意的是，`asCoilImage` 已重命名为 `asImage`。
- **破坏性变更**：`AsyncImagePainter.state` 已更改为 `StateFlow<AsyncImagePainter.State>`。使用 `collectAsState` 观察其值。这有助于提高性能。
- **破坏性变更**：`AsyncImagePainter.imageLoader` 和 `AsyncImagePainter.request` 已合并为 `StateFlow<AsyncImagePainter.Inputs>`。使用 `collectAsState` 观察其值。这有助于提高性能。
- **破坏性变更**：移除对 `android.resource://example.package.name/drawable/image` 格式 URI 的支持，因为这会阻碍资源缩减（resource shrinking）优化。
    - 若仍需使用该功能，可以[手动将 `ResourceUriMapper` 添加到组件注册表（component registry）中](https://github.com/coil-kt/coil/blob/main/coil-core/src/androidInstrumentedTest/kotlin/coil3/map/ResourceUriMapper.kt)。
- **新增**：引入 `AsyncImagePreviewHandler`，用于支持控制 `AsyncImagePainter` 的预览渲染行为。
    - 使用 `LocalAsyncImagePreviewHandler` 可覆盖预览行为。
    - 作为此项变更及其他 `coil-compose` 改进的一部分，`AsyncImagePainter` 现在默认尝试执行 `ImageRequest`，而非默认显示 `ImageRequest.placeholder`。[使用网络或文件的请求预计会在预览环境中失败](https://developer.android.com/develop/ui/compose/tooling/previews#preview-limitations)，但 Android 资源应当能正常工作。
- **新增**：支持按帧索引提取视频图像。([#2183](https://github.com/coil-kt/coil/pull/2183))
- **新增**：支持向任意 `CoroutineDispatcher` 方法传递 `CoroutineContext`。([#2241](https://github.com/coil-kt/coil/pull/2241))。
- **新增**：在 JS 和 WASM JS 上支持弱引用内存缓存。
- 在 Compose 中不再分派到 `Dispatchers.Main.immediate`。由此带来的结果是，JVM 上不再需要导入 [`kotlinx-coroutines-swing`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-swing/)。
- 在 Compose 中不再调用 `async` 并创建 disposable，以此提升性能（感谢 @mlykotom！）。([#2205](https://github.com/coil-kt/coil/pull/2205))
- 修复向 `Options` 传递全局 `ImageLoader` extras 的问题。([#2223](https://github.com/coil-kt/coil/pull/2223))
- 修复 `crossfade(false)` 在非 Android 目标上不起作用的问题。
- 修复 VP8X 功能标志字节偏移量。([#2199](https://github.com/coil-kt/coil/pull/2199))
- 将非 Android 目标上的 `SvgDecoder` 改为渲染至位图，而非在绘制时实时渲染图像。这有助于提升性能。
    - 可以通过 `SvgDecoder(renderToBitmap)` 控制此行为。
- 将 `ScaleDrawable` 从 `coil-gif` 移至 `coil-core`。
- 将 Kotlin 更新至 2.0.0。
- 将 Compose 更新至 1.6.11。
- 将 Okio 更新至 3.9.0。
- 将 Skiko 更新至 0.8.4。
- [有关 3.x 中重要变更的完整列表，请查看升级指南。](https://coil-kt.github.io/coil/upgrading_to_coil3/)

## [3.0.0-alpha06] - 2024 年 2 月 29 日 {id="300-alpha06-february-29-2024"}

- 将 Skiko 降级至 0.7.93。
- [有关 3.x 中重要变更的完整列表，请查看升级指南。](https://coil-kt.github.io/coil/upgrading_to_coil3/)

## [3.0.0-alpha05] - 2024 年 2 月 28 日 {id="300-alpha05-february-28-2024"}

- **新增**：支持 `wasmJs` 目标。
- 创建 `DrawablePainter` 和 `DrawableImage`，以支持在非 Android 平台上绘制非 `Bitmap` 支持的 `Image`。
    - `Image` API 仍处于实验性阶段，后续 alpha 版本中可能会有所调整。
- 更新 `ContentPainterModifier` 以实现 `Modifier.Node`。
- 修复：在后台线程上延迟注册组件回调和网络观察器。这修复了通常在主线程上发生且较为缓慢的初始化问题。
- 修复：修复 `ImageRequest` 未使用 `ImageLoader.Builder.placeholder/error/fallback` 的问题。
- 将 Compose 更新至 1.6.0。
- 将 Coroutines 更新至 1.8.0。
- 将 Okio 更新至 3.8.0。
- 将 Skiko 更新至 0.7.94。
- [有关 3.x 中重要变更的完整列表，请查看升级指南。](https://coil-kt.github.io/coil/upgrading_to_coil3/)

## [2.6.0] - 2024 年 2 月 23 日 {id="260-february-23-2024"}

- 让 `rememberAsyncImagePainter`、`AsyncImage` 和 `SubcomposeAsyncImage` 支持[可重启与可跳过（restartable and skippable）](https://developer.android.com/jetpack/compose/performance/stability#functions)。通过避免在 Composable 实参未变时的重组，从而提升性能。
    - 为 `rememberAsyncImagePainter`、`AsyncImage` 和 `SubcomposeAsyncImage` 添加可选的 `modelEqualityDelegate` 实参，用于控制 `model` 是否会触发重组。
- 更新 `ContentPainterModifier` 以实现 `Modifier.Node`。
- 修复：在后台线程上延迟注册组件回调和网络观察器。这修复了通常在主线程上发生且较为缓慢的初始化问题。
- 修复：在 `rememberAsyncImagePainter`、`AsyncImage` 和 `SubcomposeAsyncImage` 中，避免在 `ImageRequest.listener` 或 `ImageRequest.target` 更改时重新发起新的图片请求。
- 修复：在 `AsyncImagePainter` 中不再对图片请求进行重复观察。
- 将 Kotlin 更新至 1.9.22。
- 将 Compose 更新至 1.6.1。
- 将 Okio 更新至 3.8.0。
- 将 `androidx.collection` 更新至 1.4.0。
- 将 `androidx.lifecycle` 更新至 2.7.0。

## [3.0.0-alpha04] - 2024 年 2 月 1 日 {id="300-alpha04-february-1-2024"}

- **破坏性变更**：从 `OkHttpNetworkFetcherFactory` 和 `KtorNetworkFetcherFactory` 的公共 API 中移除 `Lazy`。
- 在 `OkHttpNetworkFetcherFactory` 中公开 `Call.Factory`，而非 `OkHttpClient`。
- 将 `NetworkResponseBody` 改造为包装 `ByteString`。
- 将 Compose 降级至 1.5.12。
- [有关重要变更的完整列表，请查看升级指南。](https://coil-kt.github.io/coil/upgrading_to_coil3/)

## [3.0.0-alpha03] - 2024 年 1 月 20 日 {id="300-alpha03-january-20-2024"}

- **破坏性变更**：`coil-network` 已重命名为 `coil-network-ktor`。此外，新增依赖于 OkHttp 且无需指定 Ktor 引擎的 `coil-network-okhttp` 构件。
    - 根据导入的构件不同，可以通过 `KtorNetworkFetcherFactory` 或 `OkHttpNetworkFetcherFactory` 手动引用 `Fetcher.Factory`。
- 支持在 Apple 平台上加载 `NSUrl`。
- 为 `AsyncImage` 添加 `clipToBounds` 形参。
- [有关重要变更的完整列表，请查看升级指南。](https://coil-kt.github.io/coil/upgrading_to_coil3/)

## [3.0.0-alpha02] - 2024 年 1 月 10 日 {id="300-alpha02-january-10-2024"}

- **破坏性变更**：`coil-gif`、`coil-network`、`coil-svg` 和 `coil-video` 的包结构已更新，其所有类现分别属于 `coil.gif`、`coil.network`、`coil.svg` 和 `coil.video`。这有助于避免与其他构件发生类名冲突。
- **破坏性变更**：`ImageDecoderDecoder` 已重命名为 `AnimatedImageDecoder`。
- **新增**：`coil-gif`、`coil-network`、`coil-svg` 和 `coil-video` 的组件现在会自动添加到每个 `ImageLoader` 的 `ComponentRegistry` 中。
    - 说明：与 `3.0.0-alpha01` 不同，**不再需要手动将 `NetworkFetcher.Factory()` 添加到 `ComponentRegistry`**。只需导入 `io.coil-kt.coil3:coil-network:[version]` 和[某款 Ktor 引擎](https://ktor.io/docs/http-client-engines.html#dependencies)，即可直接加载网络图片。
    - 手动将这些组件添加到 `ComponentRegistry` 同样是安全的。任何手动添加的组件优先级均高于自动添加的组件。
    - 如有需要，可以使用 `ImageLoader.Builder.serviceLoaderEnabled(false)` 禁用此行为。
- **新增**：在所有平台上支持 `coil-svg`。其在 Android 上基于 [AndroidSVG](https://bigbadaboom.github.io/androidsvg/) 实现，在非 Android 平台上基于 [SVGDOM](https://api.skia.org/classSkSVGDOM.html) 实现。
- Coil 现在内部使用 Android 的 [`ImageDecoder`](https://developer.android.com/reference/android/graphics/ImageDecoder) API，这在直接从文件、资源或内容 URI 进行解码时具有性能优势。
- 修复：针对 `coil3.Uri` 解析的多项修复。
- [有关重要变更的完整列表，请查看升级指南。](https://coil-kt.github.io/coil/upgrading_to_coil3/)

## [3.0.0-alpha01] - 2023 年 12 月 30 日 {id="300-alpha01-december-30-2023"}

- **新增**：支持 [Compose Multiplatform](https://www.jetbrains.com/lp/compose-multiplatform/)。Coil 现已成为一款 Kotlin Multiplatform 库，支持 Android、JVM、iOS、macOS 和 JavaScript。
- Coil 的 Maven 坐标已更新为 `io.coil-kt.coil3`，其导入包名更新为 `coil3`。这使得 Coil 3 可以与 Coil 2 并存而不会产生二进制兼容性问题。例如，`io.coil-kt:coil:[version]` 现变为 `io.coil-kt.coil3:coil:[version]`。
- `coil-base` 和 `coil-compose-base` 构件分别重命名为 `coil-core` 和 `coil-compose-core`，以符合 Coroutines、Ktor 和 AndroidX 所采用的命名约定。
- [有关重要变更的完整列表，请查看升级指南。](https://coil-kt.github.io/coil/upgrading_to_coil3/)

## [2.5.0] - 2023 年 10 月 30 日 {id="250-october-30-2023"}

- **新增**：添加 `MediaDataSourceFetcher.Factory`，以支持在 `coil-video` 中解码 `MediaDataSource` 实现。([#1795](https://github.com/coil-kt/coil/pull/1795))
- 将 `SHIFT6m` 设备加入硬件位图黑名单。([#1812](https://github.com/coil-kt/coil/pull/1812))
- 修复：防止绘制器返回带有无界维度的尺寸。([#1826](https://github.com/coil-kt/coil/pull/1826))
- 修复：当缓存标头包含非 ASCII 字符时，在 `304 Not Modified` 后磁盘缓存加载失败的问题。([#1839](https://github.com/coil-kt/coil/pull/1839))
- 修复：`FakeImageEngine` 未更新拦截器链请求的问题。([#1905](https://github.com/coil-kt/coil/pull/1905))
- 将编译 SDK 更新至 34。
- 将 Kotlin 更新至 1.9.10。
- 将 Coroutines 更新至 1.7.3。
- 将 `accompanist-drawablepainter` 更新至 0.32.0。
- 将 `androidx.annotation` 更新至 1.7.0。
- 将 `androidx.compose.foundation` 更新至 1.5.4。
- 将 `androidx.core` 更新至 1.12.0。
- 将 `androidx.exifinterface:exifinterface` 更新至 1.3.6。
- 将 `androidx.lifecycle` 更新至 2.6.2。
- 将 `com.squareup.okhttp3` 更新至 4.12.0。
- 将 `com.squareup.okio` 更新至 3.6.0。

## [2.4.0] - 2023 年 5 月 21 日 {id="240-may-21-2023"}

- 将 `DiskCache` 的 `get`/`edit` 重命名为 `openSnapshot`/`openEditor`。
- 在 `AsyncImagePainter` 中不再自动将 `ColorDrawable` 转换为 `ColorPainter`。
- 为简单的 `AsyncImage` 重载添加 `@NonRestartableComposable` 注解。
- 修复：在 `ImageSource` 中延迟调用 `Context.cacheDir`。
- 修复：修复发布 `coil-bom` 的问题。
- 修复：修复在禁用硬件位图时始终将位图配置设为 `ARGB_8888` 的问题。
- 将 Kotlin 更新至 1.8.21。
- 将 Coroutines 更新至 1.7.1。
- 将 `accompanist-drawablepainter` 更新至 0.30.1。
- 将 `androidx.compose.foundation` 更新至 1.4.3。
- 将 `androidx.profileinstaller:profileinstaller` 更新至 1.3.1。
- 将 `com.squareup.okhttp3` 更新至 4.11.0。

## [2.3.0] - 2023 年 3 月 25 日 {id="230-march-25-2023"}

- **新增**：引入新的 `coil-test` 构件，其中包含 `FakeImageLoaderEngine`。此类适用于对图片加载器响应进行硬编码，以确保测试中能够获得一致且同步（来自主线程）的响应。详情请参阅[此处](https://coil-kt.github.io/coil/testing)。
- **新增**：为 `coil-base`（`coil` 的子模块）和 `coil-compose-base`（`coil-compose` 的子模块）添加[基准配置文件 (baseline profiles)](https://developer.android.com/topic/performance/baselineprofiles/overview)。
    - 这提升了 Coil 的运行时性能，根据 Coil 在应用中的使用方式，应能提供[更出色的帧耗时表现](https://github.com/coil-kt/coil/tree/main/coil-benchmark/benchmark_output.md)。
- 修复：修复解析包含编码数据的 `file://` URI 的问题。[#1601](https://github.com/coil-kt/coil/pull/1601)
- 修复：若传入不存在的目录，`DiskCache` 现可正确计算其最大容量。[#1620](https://github.com/coil-kt/coil/pull/1620)
- 将 `Coil.reset` 设为公共 API。[#1506](https://github.com/coil-kt/coil/pull/1506)
- 启用 Java 默认方法生成。[#1491](https://github.com/coil-kt/coil/pull/1491)
- 将 Kotlin 更新至 1.8.10。
- 将 `accompanist-drawablepainter` 更新至 0.30.0。
- 将 `androidx.annotation` 更新至 1.6.0。
- 将 `androidx.appcompat:appcompat-resources` 更新至 1.6.1。
- 将 `androidx.compose.foundation` 更新至 1.4.0。
- 将 `androidx.core` 更新至 1.9.0。
- 将 `androidx.exifinterface:exifinterface` 更新至 1.3.6。
- 将 `androidx.lifecycle` 更新至 2.6.1。
- 将 `okio` 更新至 3.3.0。

## [2.2.2] - 2022 年 10 月 1 日 {id="222-october-1-2022"}

- 确保图片加载器在注册系统回调前已完全初始化。[#1465](https://github.com/coil-kt/coil/pull/1465)
- 在 API 30+ 上为 `VideoFrameDecoder` 设置偏好的位图配置，以避免产生色带（banding）。[#1487](https://github.com/coil-kt/coil/pull/1487)
- 修复 `FileUriMapper` 中解析包含 `#` 的路径的问题。[#1466](https://github.com/coil-kt/coil/pull/1466)
- 修复从磁盘缓存读取包含非 ASCII 标头的响应时的问题。[#1468](https://github.com/coil-kt/coil/pull/1468)
- 修复解码 asset 子文件夹中的视频时的问题。[#1489](https://github.com/coil-kt/coil/pull/1489)
- 将 `androidx.annotation` 更新至 1.5.0。

## [2.2.1] - 2022 年 9 月 8 日 {id="221-september-8-2022"}

- 修复：`RoundedCornersTransformation` 现已正确缩放 `input` 位图。
- 移除对 `kotlin-parcelize` 插件的依赖。
- 将编译 SDK 更新至 33。
- 将 `androidx.appcompat:appcompat-resources` 降级至 1.4.2 以规避 [#1423](https://github.com/coil-kt/coil/issues/1423)。

## [2.2.0] - 2022 年 8 月 16 日 {id="220-august-16-2022"}

- **新增**：在 `coil-video` 中添加 `ImageRequest.videoFramePercent`，支持将视频帧指定为视频时长的百分比。
- **新增**：添加 `ExifOrientationPolicy`，以配置 `BitmapFactoryDecoder` 如何处理 EXIF 方向数据。
- 修复：在传入未定义维度的尺寸时，`RoundedCornersTransformation` 不再抛出异常。
- 修复：将 GIF 的帧延迟读取为两个无符号字节，而非一个有符号字节。
- 将 Kotlin 更新至 1.7.10。
- 将 Coroutines 更新至 1.6.4。
- 将 Compose 更新至 1.2.1。
- 将 OkHttp 更新至 4.10.0。
- 将 Okio 更新至 3.2.0。
- 将 `accompanist-drawablepainter` 更新至 0.25.1。
- 将 `androidx.annotation` 更新至 1.4.0。
- 将 `androidx.appcompat:appcompat-resources` 更新至 1.5.0。
- 将 `androidx.core` 更新至 1.8.0。

## [2.1.0] - 2022 年 5 月 17 日 {id="210-may-17-2022"}

- **新增**：支持加载 `ByteArray`。([#1202](https://github.com/coil-kt/coil/pull/1202))
- **新增**：支持使用 `ImageRequest.Builder.css` 为 SVG 设置自定义 CSS 规则。([#1210](https://github.com/coil-kt/coil/pull/1210))
- 修复：将 `GenericViewTarget` 的私有方法转换为 protected。([#1273](https://github.com/coil-kt/coil/pull/1273))
- 将编译 SDK 更新至 32。([#1268](https://github.com/coil-kt/coil/pull/1268))

## [2.0.0] - 2022 年 5 月 10 日 {id="200-may-10-2022"}

Coil 2.0.0 是该库的一次重大迭代，包含多项破坏性变更。有关如何升级，请参阅[升级指南](https://coil-kt.github.io/coil/upgrading/)。

- **新增**：在 `coil-compose` 中引入 `AsyncImage`。更多信息请查看[相关文档](https://coil-kt.github.io/coil/compose/)。

```kotlin
// 显示来自网络的图片。
AsyncImage(
    model = "https://example.com/image.jpg",
    contentDescription = null,
)

// 显示来自网络的图片，附带占位图、圆形裁剪和淡入淡出动画。
AsyncImage(
    model = ImageRequest.Builder(LocalContext.current)
        .data("https://example.com/image.jpg")
        .crossfade(true)
        .build(),
    placeholder = painterResource(R.drawable.placeholder),
    contentDescription = stringResource(R.string.description),
    contentScale = ContentScale.Crop,
    modifier = Modifier.clip(CircleShape)
)
```

- **新增**：引入公共 `DiskCache` API。
    - 使用 `ImageLoader.Builder.diskCache` 和 `DiskCache.Builder` 配置磁盘缓存。
    - 在 Coil 2.0 中不应使用 OkHttp 的 `Cache`。详情请参阅[此处](https://coil-kt.github.io/coil/upgrading_to_coil2/#disk-cache)。
    - `Cache-Control` 及其他缓存标头仍受支持——但 `Vary` 标头除外，因为缓存仅检查 URL 是否匹配。此外，仅缓存响应代码在 [200..300) 范围内的响应。
    - 升级至 2.0 时现有的磁盘缓存将被清空。
- 最低支持的 API 现已变更为 21。
- `ImageRequest` 的默认 `Scale` 现变更为 `Scale.FIT`。
    - 做出此项更改是为了让 `ImageRequest.scale` 与其他具有默认 `Scale` 的类保持一致。
    - 带有 `ImageViewTarget` 的请求仍会自动检测其 `Scale`。
- 重构图片处理流水线相关类：
    - 对 `Mapper`、`Fetcher` 和 `Decoder` 进行了重构，以提供更大的灵活性。
    - `Fetcher.key` 已被新的 `Keyer` 接口替代。`Keyer` 负责根据输入数据创建缓存键。
    - 添加 `ImageSource`，允许 `Decoder` 直接使用 Okio 的文件系统 API 读取 `File`。
- 重构 Jetpack Compose 集成：
    - `rememberImagePainter` 和 `ImagePainter` 分别重命名为 `rememberAsyncImagePainter` 和 `AsyncImagePainter`。
    - 弃用 `LocalImageLoader`。请查看弃用信息了解详情。
- 禁用生成运行时非空断言。
    - 若使用 Java，向带有非空注解的形参传递 null 将不再立即抛出 `NullPointerException`。Kotlin 的编译时空安全机制可防止此情况发生。
    - 此变更可减小库的体积。
- `Size` 现由表示其宽度和高度的两个 `Dimension` 值组成。`Dimension` 可以是正像素值或 `Dimension.Undefined`。详情请参阅[此处](https://coil-kt.github.io/coil/upgrading/#size-refactor)。
- 从库中移除了 `BitmapPool` 和 `PoolableViewTarget`。
- 从库中移除了 `VideoFrameFileFetcher` 和 `VideoFrameUriFetcher`。改用支持所有数据源的 `VideoFrameDecoder`。
- 从库中移除了 [`BlurTransformation`](https://github.com/coil-kt/coil/blob/845f39383f332428077c666e3567b954675ce248/coil-core/src/main/java/coil/transform/BlurTransformation.kt) 和 [`GrayscaleTransformation`](https://github.com/coil-kt/coil/blob/845f39383f332428077c666e3567b954675ce248/coil-core/src/main/java/coil/transform/GrayscaleTransformation.kt)。若需使用，可将其代码直接复制到自己的项目中。
- 将 `Transition.transition` 更改为非挂起函数，因为不再需要挂起过渡效果直到其完成。
- 添加对 `bitmapFactoryMaxParallelism` 的支持，以限制正在进行的 `BitmapFactory` 操作的最大数量。该值默认为 4，有助于提升 UI 性能。
- 添加对 `interceptorDispatcher`、`fetcherDispatcher`、`decoderDispatcher` 和 `transformationDispatcher` 的支持。
- 添加 `GenericViewTarget`，用于处理通用的 `ViewTarget` 逻辑。
- 将 `ByteBuffer` 添加至默认支持的数据类型中。
- `Disposable` 经过重构，公开了底层 `ImageRequest` 的 Job。
- 重构 `MemoryCache` API。
- 若 `ImageRequest.fallback` 为 null，现在会将 `ImageRequest.error` 设置给 `Target`。
- `Transformation.key` 替换为 `Transformation.cacheKey`。
- 将 Kotlin 更新至 1.6.10。
- 将 Compose 更新至 1.1.1。
- 将 OkHttp 更新至 4.9.3。
- 将 Okio 更新至 3.0.0。

自 `2.0.0-rc03` 以来的变更：
- 将 `Dimension.Original` 更改为 `Dimension.Undefined`。
    - 这轻微改变了非像素维度的语义，以修复尺寸系统中的一些边缘情况（[示例](https://github.com/coil-kt/coil/issues/1246)）。
- 当 ContentScale 为 None 时，以 `Size.ORIGINAL` 加载图片。
- 修复优先应用 `ImageView.load` 构建器实参而非最后应用的问题。
- 修复响应未修改时未合并 HTTP 标头的问题。

## [2.0.0-rc03] - 2022 年 4 月 11 日 {id="200-rc03-april-11-2022"}

- 移除 `ScaleResolver` 接口。
- 将 `Size` 构造函数更改为函数。
- 将 `Dimension.Pixels` 的 `toString` 修改为仅输出其像素值。
- 防止在 `SystemCallbacks.onTrimMemory` 中发生罕见的崩溃。
- 将 Coroutines 更新至 1.6.1。

## [2.0.0-rc02] - 2022 年 3 月 20 日 {id="200-rc02-march-20-2022"}

- 将 `ImageRequest` 的默认尺寸还原为当前屏幕的尺寸，而非 `Size.ORIGINAL`。
- 修复 `DiskCache.Builder` 被标记为实验性的问题。仅 `DiskCache` 的方法属于实验性内容。
- 修复将图片加载到某个维度为 `WRAP_CONTENT` 的 `ImageView` 时，会以原始尺寸而非适配有界维度进行加载的问题。
- 从 `MemoryCache.Key`、`MemoryCache.Value` 和 `Parameters.Entry` 中移除 component 函数。

## [2.0.0-rc01] - 2022 年 3 月 2 日 {id="200-rc01-march-2-2022"}

自 `1.4.0` 以来的重大变更：

- 最低支持的 API 现已变更为 21。
- 重构 Jetpack Compose 集成。
    - `rememberImagePainter` 已重命名为 `rememberAsyncImagePainter`。
    - 添加对 `AsyncImage` 和 `SubcomposeAsyncImage` 的支持。更多信息请查看[相关文档](https://coil-kt.github.io/coil/compose/)。
    - 弃用 `LocalImageLoader`。请查看弃用信息了解详情。
- Coil 2.0 拥有自己的磁盘缓存实现，不再依赖 OkHttp 进行磁盘缓存。
    - 使用 `ImageLoader.Builder.diskCache` 和 `DiskCache.Builder` 配置磁盘缓存。
    - 在 Coil 2.0 中**不应**使用 OkHttp 的 `Cache`，因为若线程在写入时被中断，缓存可能会损坏。
    - `Cache-Control` 及其他缓存标头仍受支持——但 `Vary` 标头除外，因为缓存仅检查 URL 是否匹配。此外，仅缓存响应代码在 [200..300) 范围内的响应。
    - 升级至 2.0 时现有的磁盘缓存将被清空。
- `ImageRequest` 的默认 `Scale` 现变更为 `Scale.FIT`。
    - 做出此项更改是为了让 `ImageRequest.scale` 与其他具有默认 `Scale` 的类保持一致。
    - 带有 `ImageViewTarget` 的请求仍会自动检测其缩放比例。
- `ImageRequest` 的默认尺寸现已变更为 `Size.ORIGINAL`。
- 重构图片处理流水线相关类：
    - 对 `Mapper`、`Fetcher` 和 `Decoder` 进行了重构，以提供更大的灵活性。
    - `Fetcher.key` 已被新的 `Keyer` 接口替代。`Keyer` 负责根据输入数据创建缓存键。
    - 添加 `ImageSource`，允许 `Decoder` 直接使用 Okio 的文件系统 API 读取 `File`。
- 禁用生成运行时非空断言。
    - 若使用 Java，向带有非空注解的形参传递 null 将不再立即抛出 `NullPointerException`。Kotlin 的编译时空安全机制可防止此情况发生。
    - 此变更可减小库的体积。
- `Size` 现由表示其宽度和高度的两个 `Dimension` 值组成。`Dimension` 可以是正像素值或 `Dimension.Original`。
- 从库中移除了 `BitmapPool` 和 `PoolableViewTarget`。
- 从库中移除了 `VideoFrameFileFetcher` 和 `VideoFrameUriFetcher`。改用支持所有数据源的 `VideoFrameDecoder`。
- 从库中移除了 [`BlurTransformation`](https://github.com/coil-kt/coil/blob/845f39383f332428077c666e3567b954675ce248/coil-core/src/main/java/coil/transform/BlurTransformation.kt) 和 [`GrayscaleTransformation`](https://github.com/coil-kt/coil/blob/845f39383f332428077c666e3567b954675ce248/coil-core/src/main/java/coil/transform/GrayscaleTransformation.kt)。若需使用，可将其代码直接复制到自己的项目中。
- 将 `Transition.transition` 更改为非挂起函数，因为不再需要挂起过渡效果直到其完成。
- 添加对 `bitmapFactoryMaxParallelism` 的支持，以限制正在进行的 `BitmapFactory` 操作的最大数量。该值默认为 4，有助于提升 UI 性能。
- 添加对 `interceptorDispatcher`、`fetcherDispatcher`、`decoderDispatcher` 和 `transformationDispatcher` 的支持。
- 添加 `GenericViewTarget`，用于处理通用的 `ViewTarget` 逻辑。
- 将 `ByteBuffer` 添加至默认支持的数据类型中。
- `Disposable` 经过重构，公开了底层 `ImageRequest` 的 Job。
- 重构 `MemoryCache` API。
- 若 `ImageRequest.fallback` 为 null，现在会将 `ImageRequest.error` 设置给 `Target`。
- `Transformation.key` 替换为 `Transformation.cacheKey`。
- 将 Kotlin 更新至 1.6.10。
- 将 Compose 更新至 1.1.1。
- 将 OkHttp 更新至 4.9.3。
- 将 Okio 更新至 3.0.0。

自 `2.0.0-alpha09` 以来的变更：

- 移除 `-Xjvm-default=all` 编译器标志。
- 修复若并发执行多个包含 must-revalidate/e-tag 的请求时加载图片失败的问题。
- 修复当 `<svg` 标记后存在换行符时，`DecodeUtils.isSvg` 返回 false 的问题。
- 使 `LocalImageLoader.provides` 的弃用信息更加清晰。
- 将 Compose 更新至 1.1.1。
- 将 `accompanist-drawablepainter` 更新至 0.23.1。

## [2.0.0-alpha09] - 2022 年 2 月 16 日 {id="200-alpha09-february-16-2022"}

- 修复 `AsyncImage` 创建无效约束的问题。([#1134](https://github.com/coil-kt/coil/pull/1134))
- 为 `AsyncImagePainter` 添加 `ContentScale` 实参。([#1144](https://github.com/coil-kt/coil/pull/1144))
    - 该参数应设置为与 `Image` 上相同的值，以确保以正确的尺寸加载图片。
- 添加 `ScaleResolver`，以支持为 `ImageRequest` 延迟解析 `Scale`。([#1134](https://github.com/coil-kt/coil/pull/1134))
    - `ImageRequest.scale` 应替换为 `ImageRequest.scaleResolver.scale()`。
- 将 Compose 更新至 1.1.0。
- 将 `accompanist-drawablepainter` 更新至 0.23.0。
- 将 `androidx.lifecycle` 更新至 2.4.1。

## [2.0.0-alpha08] - 2022 年 2 月 7 日 {id="200-alpha08-february-7-2022"}

- 更新 `DiskCache` 和 `ImageSource` 以使用 Okio 的 `FileSystem` API。([#1115](https://github.com/coil-kt/coil/pull/1115))

## [2.0.0-alpha07] - 2022 年 1 月 30 日 {id="200-alpha07-january-30-2022"}

- 显著提升 `AsyncImage` 性能，并将 `AsyncImage` 拆分为 `AsyncImage` 和 `SubcomposeAsyncImage`。([#1048](https://github.com/coil-kt/coil/pull/1048))
    - `SubcomposeAsyncImage` 提供了 `loading`/`success`/`error`/`content` 插槽（slot）API，并使用性能相对较低的子组合（subcomposition）。
    - `AsyncImage` 提供了 `placeholder`/`error`/`fallback` 实参，用于覆盖加载中或请求失败时绘制的 `Painter`。`AsyncImage` 不使用子组合，其性能明显优于 `SubcomposeAsyncImage`。
    - 从 `SubcomposeAsyncImage.content` 中移除 `AsyncImagePainter.State` 实参。如有需要请使用 `painter.state`。
    - 为 `AsyncImage` 和 `SubcomposeAsyncImage` 同时添加 `onLoading`/`onSuccess`/`onError` 回调。
- 弃用 `LocalImageLoader`。([#1101](https://github.com/coil-kt/coil/pull/1101))
- 添加对 `ImageRequest.tags` 的支持。([#1066](https://github.com/coil-kt/coil/pull/1066))
- 将 `DecodeUtils` 中的 `isGif`、`isWebP`、`isAnimatedWebP`、`isHeif` 和 `isAnimatedHeif` 移入 coil-gif。将 `isSvg` 添加至 coil-svg。([#1117](https://github.com/coil-kt/coil/pull/1117))
- 将 `FetchResult` 和 `DecodeResult` 转换为非数据类。([#1114](https://github.com/coil-kt/coil/pull/1114))
- 移除未使用的 `DiskCache.Builder` context 实参。([#1099](https://github.com/coil-kt/coil/pull/1099))
- 修复具有原始尺寸的位图资源的缩放问题。([#1072](https://github.com/coil-kt/coil/pull/1072))
- 修复在 `ImageDecoderDecoder` 中未关闭 `ImageDecoder` 的问题。([#1109](https://github.com/coil-kt/coil/pull/1109))
- 修复将 Drawable 转换为位图时不正确的缩放问题。([#1084](https://github.com/coil-kt/coil/pull/1084))
- 将 Compose 更新至 1.1.0-rc03。
- 将 `accompanist-drawablepainter` 更新至 0.22.1-rc。
- 将 `androidx.appcompat:appcompat-resources` 更新至 1.4.1。

## [2.0.0-alpha06] - 2021 年 12 月 24 日 {id="200-alpha06-december-24-2021"}

- 添加 `ImageSource.Metadata`，支持直接从 asset、资源和内容 URI 进行解码，无需缓冲或临时文件。([#1060](https://github.com/coil-kt/coil/pull/1060))
- 延迟执行图片请求，直至 `AsyncImage` 获得正向约束。([#1028](https://github.com/coil-kt/coil/pull/1028))
- 修复在 `loading`、`success` 和 `error` 均已设置时，`AsyncImage` 仍然使用 `DefaultContent` 的问题。([#1026](https://github.com/coil-kt/coil/pull/1026))
- 使用 androidx `LruCache` 替代平台自带的 `LruCache`。([#1047](https://github.com/coil-kt/coil/pull/1047))
- 将 Kotlin 更新至 1.6.10。
- 将 Coroutines 更新至 1.6.0。
- 将 Compose 更新至 1.1.0-rc01。
- 将 `accompanist-drawablepainter` 更新至 0.22.0-rc。
- 将 `androidx.collection` 更新至 1.2.0。

## [2.0.0-alpha05] - 2021 年 11 月 28 日 {id="200-alpha05-november-28-2021"}

- **重要**：重构 `Size`，以支持在任一维度上使用图片的原始尺寸。
    - `Size` 现由表示其宽度和高度的两个 `Dimension` 值组成。`Dimension` 可以是正像素值或 `Dimension.Original`。
    - 做出此项更改是为了在某一维度为固定像素值时，更好地支持无界宽度/高度值（例如 `wrap_content`、`Constraints.Infinity`）。
- 修复：为 `AsyncImage` 支持检查模式（预览）。
- 修复：若 `imageLoader.memoryCache` 为 null，`SuccessResult.memoryCacheKey` 应始终为 `null`。
- 将 `ImageLoader`、`SizeResolver` 和 `ViewSizeResolver` 类似构造函数的 `invoke` 函数转换为顶层函数。
- 将 `CrossfadeDrawable` 的起始和结束 Drawable 设为公共 API。
- 改变（mutate）`ImageLoader` 的 placeholder/error/fallback Drawable 状态。
- 为 `SuccessResult` 的构造函数添加默认参数。
- 依赖于 `androidx.collection` 而非 `androidx.collection-ktx`。
- 将 OkHttp 更新至 4.9.3。

## [2.0.0-alpha04] - 2021 年 11 月 22 日 {id="200-alpha04-november-22-2021"}

- **新增**：向 `coil-compose` 中添加 `AsyncImage`。
    - `AsyncImage` 是一个异步执行 `ImageRequest` 并渲染结果的 Composable。
    - **`AsyncImage` 旨在绝大多数使用场景下取代 `rememberImagePainter`。**
    - 其 API 尚未最终敲定，在 2.0 正式发布前可能还会发生调整。
    - 它拥有与 `Image` 类似的 API，并支持相同的实参：`Alignment`、`ContentScale`、`alpha`、`ColorFilter` 和 `FilterQuality`。
    - 支持使用 `content`、`loading`、`success` 和 `error` 实参来覆盖每个 `AsyncImagePainter` 状态所绘制的内容。
    - 修复了 `rememberImagePainter` 在解析图片尺寸和缩放时存在的若干设计缺陷。
    - 使用示例：

```kotlin
// 仅绘制图片。
AsyncImage(
    model = "https://example.com/image.jpg",
    contentDescription = null, // 尽量避免设为 `null`，可设为本地化字符串。
)

// 绘制图片，附带圆形裁剪、淡入淡出，并覆盖 `loading` 状态。
AsyncImage(
    model = ImageRequest.Builder(LocalContext.current)
        .data("https://example.com/image.jpg")
        .crossfade(true)
        .build(),
    contentDescription = null,
    modifier = Modifier
        .clip(CircleShape),
    loading = {
        CircularProgressIndicator()
    },
    contentScale = ContentScale.Crop
)

// 绘制图片，附带圆形裁剪、淡入淡出，并覆盖所有状态。
AsyncImage(
    model = ImageRequest.Builder(LocalContext.current)
        .data("https://example.com/image.jpg")
        .crossfade(true)
        .build(),
    contentDescription = null,
    modifier = Modifier
        .clip(CircleShape),
    contentScale = ContentScale.Crop
) { state ->
    if (state is AsyncImagePainter.State.Loading) {
        CircularProgressIndicator()
    } else {
        AsyncImageContent() // 绘制图片。
    }
}
```

- **重要**：将 `ImagePainter` 重命名为 `AsyncImagePainter`，将 `rememberImagePainter` 重命名为 `rememberAsyncImagePainter`。
    - 不再支持 `ExecuteCallback`。若要让 `AsyncImagePainter` 跳过等待调用 `onDraw`，请设置 `ImageRequest.size(OriginalSize)`（或指定任意尺寸）。
    - 为 `rememberAsyncImagePainter` 添加可选的 `FilterQuality` 形参。
- 在 `DiskCache` 中使用协程进行清理操作，并添加 `DiskCache.Builder.cleanupDispatcher`。
- 修复使用 `ImageLoader.Builder.placeholder` 设置的占位图在 Compose 预览中的问题。
- 为 `LocalImageLoader.current` 标注 `@ReadOnlyComposable`，以生成更高效的代码。
- 将 Compose 更新至 1.1.0-beta03，并改用 `compose.foundation` 代替 `compose.ui` 依赖。
- 将 `androidx.appcompat-resources` 更新至 1.4.0。

## [2.0.0-alpha03] - 2021 年 11 月 12 日 {id="200-alpha03-november-12-2021"}

- 添加在 Android 29+ 上加载音乐缩略图的功能。([#967](https://github.com/coil-kt/coil/pull/967))
- 修复：使用 `context.resources` 加载当前软件包的资源。([#968](https://github.com/coil-kt/coil/pull/968))
- 修复：`clear` -> `dispose` 的替换表达式。([#970](https://github.com/coil-kt/coil/pull/970))
- 将 Compose 更新至 1.0.5。
- 将 `accompanist-drawablepainter` 更新至 0.20.2。
- 将 Okio 更新至 3.0.0。
- 将 `androidx.annotation` 更新至 1.3.0。
- 将 `androidx.core` 更新至 1.7.0。
- 将 `androidx.lifecycle` 更新至 2.4.0。
    - 移除对 `lifecycle-common-java8` 的依赖，因其已合并至 `lifecycle-common`。

## [2.0.0-alpha02] - 2021 年 10 月 24 日 {id="200-alpha02-october-24-2021"}

- 新增 `coil-bom` 构件，包含 [BOM（物料清单）](https://docs.gradle.org/7.2/userguide/platforms.html#sub:bom_import)。
    - 导入 `coil-bom` 可以在声明其他 Coil 构件依赖时无需指定版本号。
- 修复使用 `ExecuteCallback.Immediate` 时加载图片失败的问题。
- 将 Okio 更新至 3.0.0-alpha.11。
    - 此更新同时解决了与 Okio 3.0.0-alpha.11 的兼容性问题。
- 将 Kotlin 更新至 1.5.31。
- 将 Compose 更新至 1.0.4。

## [2.0.0-alpha01] - 2021 年 10 月 11 日 {id="200-alpha01-october-11-2021"}

Coil 2.0.0 是该库的下一个重大迭代版本，带来了新功能、性能优化、API 改进及多项错误修复。在 2.0.0 正式发布前，此版本可能与未来的 alpha 版本存在二进制/源码不兼容。

- **重要**：最低支持的 API 现已变更为 21。
- **重要**：启用 `-Xjvm-default=all`。
    - 这将生成 Java 8 默认方法，而非使用 Kotlin 自带的默认接口方法支持。详情请查看[此篇博文](https://blog.jetbrains.com/kotlin/2020/07/kotlin-1-4-m3-generating-default-methods-in-interfaces/)。
    - **需要在构建文件中同样添加 `-Xjvm-default=all` 或 `-Xjvm-default=all-compatibility`。** 具体操作方法请参阅[此处](https://coil-kt.github.io/coil/faq/#how-do-i-target-java-8)。
- **重要**：Coil 现已拥有独立的磁盘缓存实现，不再依赖 OkHttp 进行磁盘缓存。
    - 做出此项更改的原因如下：
        - 更好地支持解码图片时的线程中断。这能提升图片请求在快速连续启动与停止时的性能表现。
        - 支持公开基于 `File` 的 `ImageSource`。这可避免在 Android API 需要 `File` 进行解码（如 `MediaMetadataRetriever`）时不必要的复制操作。
        - 支持直接对磁盘缓存文件进行读写。
    - 使用 `ImageLoader.Builder.diskCache` 和 `DiskCache.Builder` 配置磁盘缓存。
    - 在 Coil 2.0 中**不应**使用 OkHttp 的 `Cache`，因为若在写入时被中断可能会造成缓存损坏。
    - `Cache-Control` 及其他缓存标头仍受支持——但 `Vary` 标头除外，因为缓存仅检查 URL 是否匹配。此外，仅缓存响应代码在 [200..300) 范围内的响应。
    - 可以通过 `ImageLoader.Builder.respectCacheHeaders` 启用或禁用对缓存标头的支持。
    - 升级至 2.0 时，原有的磁盘缓存将被清空并重新构建。
- **重要**：`ImageRequest` 的默认 `Scale` 现变更为 `Scale.FIT`。
    - 做出此项更改是为了让 `ImageRequest.scale` 与其他具有默认 `Scale` 的类保持一致。
    - 带有 `ImageViewTarget` 的请求仍会自动检测其缩放比例。
- 对图片处理流水线相关类的重大重构：
    - 对 `Mapper`、`Fetcher` 和 `Decoder` 进行了重构，以提供更大的灵活性。
    - `Fetcher.key` 已被新的 `Keyer` 接口替代。`Keyer` 负责根据输入数据创建缓存键。
    - 添加 `ImageSource`，允许 `Decoder` 直接解码 `File`。
- 从库中移除了 `BitmapPool` 和 `PoolableViewTarget`。移除位图池化（bitmap pooling）的原因如下：
    - 其在 <= API 23 上最有效，但在更新的 Android 版本中效果已逐渐减弱。
    - 移除位图池化允许 Coil 使用不可变位图，这具有性能优势。
    - 管理位图池会产生运行时开销。
    - 位图池化对 Coil 的 API 造成了设计限制，因为它需要跟踪位图是否符合池化条件。移除位图池化使得 Coil 可以在更多地方公开结果 `Drawable`（例如 `Listener`、`Disposable`）。此外，这也意味着 Coil 无需清空 `ImageView`，而这此前可能会引发[问题](https://github.com/coil-kt/coil/issues/650)。
    - 位图池化[极易出错](https://github.com/coil-kt/coil/issues/546)。分配新位图远比尝试复用可能仍处于使用状态的位图要安全得多。
- 重构 `MemoryCache` 以提供更大的灵活性。
- 禁用生成运行时非空断言。
    - 若使用 Java，向带有非空注解的形参传递 null 将不再立即抛出 `NullPointerException`。若使用 Kotlin，则基本没有变化。
    - 此变更可减小库的体积。
- 从库中移除了 `VideoFrameFileFetcher` 和 `VideoFrameUriFetcher`。改用支持所有数据源的 `VideoFrameDecoder`。
- 添加对 `bitmapFactoryMaxParallelism` 的支持，以限制正在进行的 `BitmapFactory` 操作的最大数量。该值默认为 4，有助于提升 UI 性能。
- 添加对 `interceptorDispatcher`、`fetcherDispatcher`、`decoderDispatcher` 和 `transformationDispatcher` 的支持。
- `Disposable` 经过重构，公开了底层 `ImageRequest` 的 Job。
- 将 `Transition.transition` 更改为非挂起函数，因为不再需要挂起过渡效果直到其完成。
- 添加 `GenericViewTarget`，用于处理通用的 `ViewTarget` 逻辑。
- 从库中移除了 [`BlurTransformation`](https://github.com/coil-kt/coil/blob/845f39383f332428077c666e3567b954675ce248/coil-core/src/main/java/coil/transform/BlurTransformation.kt) 和 [`GrayscaleTransformation`](https://github.com/coil-kt/coil/blob/845f39383f332428077c666e3567b954675ce248/coil-core/src/main/java/coil/transform/GrayscaleTransformation.kt)。
    - 若需使用，可将其代码复制到自己的项目中。
- 若 `ImageRequest.fallback` 为 null，现在会将 `ImageRequest.error` 设置给 `Target`。
- `Transformation.key` 替换为 `Transformation.cacheKey`。
- `ImageRequest.Listener` 现分别在 `onSuccess` 和 `onError` 中返回 `SuccessResult`/`ErrorResult`。
- 将 `ByteBuffer` 添加至默认支持的数据类型中。
- 从若干个类中移除了 `toString` 的实现。
- 将 OkHttp 更新至 4.9.2。
- 将 Okio 更新至 3.0.0-alpha.10。

## [1.4.0] - 2021 年 10 月 6 日 {id="140-october-6-2021"}

- **新增**：为 `ImagePainter.State.Success` 和 `ImagePainter.State.Error` 添加 `ImageResult`。([#887](https://github.com/coil-kt/coil/pull/887))
    - 这属于对 `ImagePainter.State.Success` 和 `ImagePainter.State.Error` 签名的二进制不兼容变更，但这些 API 本身被标记为实验性。
- 仅当 `View.isShown` 为 `true` 时才执行 `CrossfadeTransition`。此前仅检查 `View.isVisible`。([#898](https://github.com/coil-kt/coil/pull/898))
- 修复因舍入问题导致缩放倍率略小于 1 时可能出现的内存缓存未命中的问题。([#899](https://github.com/coil-kt/coil/pull/899))
- 将非内联的 `ComponentRegistry` 方法公开为 public。([#925](https://github.com/coil-kt/coil/pull/925))
- 依赖于 `accompanist-drawablepainter` 并移除 Coil 自定义的 `DrawablePainter` 实现。([#845](https://github.com/coil-kt/coil/pull/845))
- 移除对某 Java 8 方法的使用，以防止脱糖（desugaring）问题。([#924](https://github.com/coil-kt/coil/pull/924))
- 将 `ImagePainter.ExecuteCallback` 提升为稳定 API。([#927](https://github.com/coil-kt/coil/pull/927))
- 将 compileSdk 更新至 31。
- 将 Kotlin 更新至 1.5.30。
- 将 Coroutines 更新至 1.5.2。
- 将 Compose 更新至 1.0.3。

## [1.3.2] - 2021 年 8 月 4 日 {id="132-august-4-2021"}

- `coil-compose` 现依赖于 `compose.ui` 而非 `compose.foundation`。
    - `compose.ui` 是 `compose.foundation` 的子集，体积更小。
- 将 Jetpack Compose 更新至 1.0.1。
- 将 Kotlin 更新至 1.5.21。
- 将 Coroutines 更新至 1.5.1。
- 将 `androidx.exifinterface:exifinterface` 更新至 1.3.3。

## [1.3.1] - 2021 年 7 月 28 日 {id="131-july-28-2021"}

- 将 Jetpack Compose 更新至 `1.0.0`。热烈祝贺 Compose 团队推出[正式版本](https://android-developers.googleblog.com/2021/07/jetpack-compose-announcement.html)！
- 将 `androidx.appcompat:appcompat-resources` 更新至 1.3.1。

## [1.3.0] - 2021 年 7 月 10 日 {id="130-july-10-2021"}

- **新增**：添加对 [Jetpack Compose](https://developer.android.com/jetpack/compose) 的支持。该实现基于 [Accompanist](https://github.com/google/accompanist/) 的 Coil 集成，但包含多处改动。详情请查看[相关文档](https://coil-kt.github.io/coil/compose/)。
- 添加 `allowConversionToBitmap`，以针对 `Transformation` 启用/禁用自动位图转换。([#775](https://github.com/coil-kt/coil/pull/775))
- 在 `ImageDecoderDecoder` 和 `GifDecoder` 中添加 `enforceMinimumFrameDelay`，支持在 GIF 帧延迟低于阈值时重写该延迟。([#783](https://github.com/coil-kt/coil/pull/783))
    - 该选项默认禁用，但会在未来版本中默认启用。
- 添加对启用/禁用 `ImageLoader` 内部网络观察器的支持。([#741](https://github.com/coil-kt/coil/pull/741))
- 修复由 `BitmapFactoryDecoder` 解码的位图密度问题。([#776](https://github.com/coil-kt/coil/pull/776))
- 修复 Licensee 找不到 Coil 许可证 URL 的问题。([#774](https://github.com/coil-kt/coil/pull/774))
- 将 `androidx.core:core-ktx` 更新至 1.6.0。

## [1.2.2] - 2021 年 6 月 4 日 {id="122-june-4-2021"}

- 修复将包含共享状态的 Drawable 转换为位图时的竞态条件。([#771](https://github.com/coil-kt/coil/pull/771))
- 修复 `ImageLoader.Builder.fallback` 设置了 `error` Drawable 而非 `fallback` Drawable 的问题。
- 修复 `ResourceUriFetcher` 返回错误数据源的问题。([#770](https://github.com/coil-kt/coil/pull/770))
- 修复针对 API 26 和 27 上无可用文件描述符的日志检查。
- 修复针对平台矢量 Drawable 支持的错误版本检查。([#751](https://github.com/coil-kt/coil/pull/751))
- 更新 Kotlin (1.5.10)。
- 更新 Coroutines (1.5.0)。
- 将 `androidx.appcompat:appcompat-resources` 更新至 1.3.0。
- 将 `androidx.core:core-ktx` 更新至 1.5.0。

## [1.2.1] - 2021 年 4 月 27 日 {id="121-april-27-2021"}

- 修复 `VideoFrameUriFetcher` 尝试处理 http/https URI 的问题。([#734](https://github.com/coil-kt/coil/pull/734))

## [1.2.0] - 2021 年 4 月 12 日 {id="120-april-12-2021"}

- **重要**：在 `SvgDecoder` 中使用 SVG 的 view bounds 计算其宽高比。([#688](https://github.com/coil-kt/coil/pull/688))
    - 此前，`SvgDecoder` 使用 SVG 的 `width`/`height` 元素来确定宽高比，但这并不完全符合 SVG 规范。
    - 如需恢复旧行为，可以在构建 `SvgDecoder` 时设置 `useViewBoundsAsIntrinsicSize = false`。
- **新增**：添加 `VideoFrameDecoder`，以支持从任意数据源解码视频帧。([#689](https://github.com/coil-kt/coil/pull/689))
- **新增**：支持根据数据源的内容而非仅根据 MIME 类型进行自动 SVG 检测。([#654](https://github.com/coil-kt/coil/pull/654))
- **新增**：支持使用 `ImageLoader.newBuilder()` 共享资源。([#653](https://github.com/coil-kt/coil/pull/653))
    - 重要的是，这使得在各个 `ImageLoader` 实例之间共享内存缓存成为可能。
- **新增**：使用 `AnimatedTransformation` 支持动图变换。([#659](https://github.com/coil-kt/coil/pull/659))
- **新增**：为动画 Drawable 添加 start/end 回调支持。([#676](https://github.com/coil-kt/coil/pull/676))

---

- 修复解析 HEIF/HEIC 文件的 EXIF 数据的问题。([#664](https://github.com/coil-kt/coil/pull/664))
- 修复在禁用位图池化时未采用 `EmptyBitmapPool` 实现的问题。([#638](https://github.com/coil-kt/coil/pull/638))
    - 在修复前，位图池化虽然仍能正确禁用，但使用的是开销更大的 `BitmapPool` 实现。
- 修复 `MovieDrawable.getOpacity` 错误返回透明的情况。([#682](https://github.com/coil-kt/coil/pull/682))
- 防止默认临时目录不存在时出现异常。([#683](https://github.com/coil-kt/coil/pull/683))

---

- 使用 JVM IR 后端构建。([#670](https://github.com/coil-kt/coil/pull/670))
- 更新 Kotlin (1.4.32)。
- 更新 Coroutines (1.4.3)。
- 更新 OkHttp (3.12.13)。
- 将 `androidx.lifecycle:lifecycle-common-java8` 更新至 2.3.1。

## [1.1.1] - 2021 年 1 月 11 日 {id="111-january-11-2021"}

- 修复 `ViewSizeResolver.size` 因多次恢复协程而可能抛出 `IllegalStateException` 的问题。
- 修复从主线程调用时 `HttpFetcher` 永久阻塞的问题。
    - 使用 `ImageRequest.dispatcher(Dispatchers.Main.immediate)` 强制在主线程上执行的请求将因抛出 `NetworkOnMainThreadException` 而失败，除非将 `ImageRequest.networkCachePolicy` 设置为 `CachePolicy.DISABLED` 或 `CachePolicy.WRITE_ONLY`。
- 若视频包含旋转元数据，自动旋转来自 `VideoFrameFetcher` 的视频帧。
- 更新 Kotlin (1.4.21)。
- 更新 Coroutines (1.4.2)。
- 更新 Okio (2.10.0)。
- 更新 `androidx.exifinterface:exifinterface` (1.3.2)。

## [1.1.0] - 2020 年 11 月 24 日 {id="110-november-24-2020"}

- **重要**：修改 `ImageView` 的 `CENTER` 和 `MATRIX` 缩放类型，使其解析为 `OriginalSize`。([#587](https://github.com/coil-kt/coil/pull/587))
    - 此更改仅影响请求未显式指定尺寸时的隐式尺寸解析算法。
    - 做出此更改是为了确保图片请求的显示视觉结果与 `ImageView.setImageResource`/`ImageView.setImageURI` 保持一致。若要恢复旧行为，可以在构建请求时设置 `ViewSizeResolver`。
- **重要**：若视图的布局参数为 `WRAP_CONTENT`，`ViewSizeResolver` 会返回屏幕尺寸。([#562](https://github.com/coil-kt/coil/pull/562))
    - 此前，仅在视图完成完整布局时才会返回屏幕尺寸。此更改使得常规行为更加一致且直观。
- 添加控制 alpha 预乘的功能。([#569](https://github.com/coil-kt/coil/pull/569))
- 在 `CrossfadeDrawable` 中支持优先使用精确的固有尺寸。([#585](https://github.com/coil-kt/coil/pull/585))
- 检查完整的 GIF 文件头（包含版本号）。([#564](https://github.com/coil-kt/coil/pull/564))
- 添加空位图池（empty bitmap pool）实现。([#561](https://github.com/coil-kt/coil/pull/561))
- 使 `EventListener.Factory` 成为函数式接口。([#575](https://github.com/coil-kt/coil/pull/575))
- 稳定 `EventListener`。([#574](https://github.com/coil-kt/coil/pull/574))
- 为 `ImageRequest.Builder.placeholderMemoryCacheKey` 添加 `String` 重载。
- 为 `ViewSizeResolver` 构造函数添加 `@JvmOverloads`。
- 修复：改变（mutate）`CrossfadeDrawable` 中起始/结束 Drawable 的状态。([#572](https://github.com/coil-kt/coil/pull/572))
- 修复：修复 GIF 在二次加载时不播放的问题。([#577](https://github.com/coil-kt/coil/pull/534))
- 更新 Kotlin (1.4.20) 并迁移至 `kotlin-parcelize` 插件。
- 更新 Coroutines (1.4.1)。

## [1.0.0] - 2020 年 10 月 22 日 {id="100-october-22-2020"}

自 `0.13.0` 以来的变更：
- 添加 `Context.imageLoader` 扩展函数。([#534](https://github.com/coil-kt/coil/pull/534))
- 添加 `ImageLoader.executeBlocking` 扩展函数。([#537](https://github.com/coil-kt/coil/pull/537))
- 在单例图片加载器被替换时，不再关闭先前的实例。([#533](https://github.com/coil-kt/coil/pull/533))

自 `1.0.0-rc3` 以来的变更：
- 修复：防止因缺少/无效的 ActivityManager 导致崩溃。([#541](https://github.com/coil-kt/coil/pull/541))
- 修复：允许 OkHttp 缓存失败的响应。([#551](https://github.com/coil-kt/coil/pull/551))
- 将 Kotlin 更新至 1.4.10。
- 将 Okio 更新至 2.9.0。
- 将 `androidx.exifinterface:exifinterface` 更新至 1.3.1。

## [1.0.0-rc3] - 2020 年 9 月 21 日 {id="100-rc3-september-21-2020"}

- 因不稳定问题，撤销使用 [`-Xjvm-default=all`](https://blog.jetbrains.com/kotlin/2020/07/kotlin-1-4-m3-generating-default-methods-in-interfaces/) 编译器标志。
    - **相比先前的候选版本（RC），此更改保持源码兼容，但属于二进制不兼容变更。**
- 添加 `Context.imageLoader` 扩展函数。([#534](https://github.com/coil-kt/coil/pull/534))
- 添加 `ImageLoader.executeBlocking` 扩展函数。([#537](https://github.com/coil-kt/coil/pull/537))
- 在单例图片加载器被替换时，不再关闭先前的实例。([#533](https://github.com/coil-kt/coil/pull/533))
- 更新 AndroidX 依赖项：
    - `androidx.exifinterface:exifinterface` -> 1.3.0

## [1.0.0-rc2] - 2020 年 9 月 3 日 {id="100-rc2-september-3-2020"}

- **此版本要求使用 Kotlin 1.4.0 或更高版本。**
- 包含 [0.13.0](#0130-september-3-2020) 中的所有更改。
- 依赖于基础的 Kotlin `stdlib` 而非 `stdlib-jdk8`。

## [0.13.0] - 2020 年 9 月 3 日 {id="0130-september-3-2020"}

- **重要**：默认在主线程上启动拦截器链（Interceptor chain）。([#513](https://github.com/coil-kt/coil/pull/513))
    - 这在很大程度上恢复了 `0.11.0` 及更早版本的行为（在主线程上同步检查内存缓存）。
    - 若要恢复为与 `0.12.0` 相同的行为（在 `ImageRequest.dispatcher` 上检查内存缓存），请设置 `ImageLoader.Builder.launchInterceptorChainOnMainThread(false)`。
    - 更多信息请参阅 [`launchInterceptorChainOnMainThread`](https://coil-kt.github.io/coil/api/coil-core/coil3/-image-loader/-builder/launch-interceptor-chain-on-main-thread/)。

---

- 修复：修复在已分离（detached）的 Fragment 中针对 `ViewTarget` 启动请求时潜在的内存泄漏问题。([#518](https://github.com/coil-kt/coil/pull/518))
- 修复：使用 `ImageRequest.context` 加载资源 URI。([#517](https://github.com/coil-kt/coil/pull/517))
- 修复：修复可能导致后续请求未保存至磁盘缓存的竞态条件。([#510](https://github.com/coil-kt/coil/pull/510))
- 修复：在 API 18 上使用 `blockCountLong` 和 `blockSizeLong`。

---

- 将 `ImageLoaderFactory` 转换为 fun interface（函数式接口）。
- 添加 `ImageLoader.Builder.addLastModifiedToFileCacheKey`，支持启用/禁用向从 `File` 加载的图片的内存缓存键中添加最后修改时间戳。

---

- 将 Kotlin 更新至 1.4.0。
- 将 Coroutines 更新至 1.3.9。
- 将 Okio 更新至 2.8.0。

## [1.0.0-rc1] - 2020 年 8 月 18 日 {id="100-rc1-august-18-2020"}

- **此版本要求使用 Kotlin 1.4.0 或更高版本。**
- 将 Kotlin 更新至 1.4.0 并启用 [`-Xjvm-default=all`](https://blog.jetbrains.com/kotlin/2020/07/kotlin-1-4-m3-generating-default-methods-in-interfaces/)。
    - **有关如何在构建文件中启用 `-Xjvm-default=all`，[请参阅此处](https://coil-kt.github.io/coil/faq/#how-do-i-target-java-8)。**
    - 这将为 Kotlin 接口的默认方法生成 Java 8 默认方法。
- 移除 0.12.0 中所有已弃用的方法。
- 将 Coroutines 更新至 1.3.9。

## [0.12.0] - 2020 年 8 月 18 日 {id="0120-august-18-2020"}

- **破坏性变更**：使用 `ImageRequest` 替代 `LoadRequest` 和 `GetRequest`：
    - `ImageLoader.execute(LoadRequest)` -> `ImageLoader.enqueue(ImageRequest)`
    - `ImageLoader.execute(GetRequest)` -> `ImageLoader.execute(ImageRequest)`
    - `ImageRequest` 实现了 `equals`/`hashCode`。
- **破坏性变更**：多个类进行了重命名和/或更换了包名：
    - `coil.request.RequestResult` -> `coil.request.ImageResult`
    - `coil.request.RequestDisposable` -> `coil.request.Disposable`
    - `coil.bitmappool.BitmapPool` -> `coil.bitmap.BitmapPool`
    - `coil.DefaultRequestOptions` -> `coil.request.DefaultRequestOptions`
- **破坏性变更**：从公共 API 中移除了 [`SparseIntArraySet`](https://github.com/coil-kt/coil/blob/f52addd039f0195b66f93cb0f1cad59b0832f784/coil-core/src/main/java/coil/collection/SparseIntArraySet.kt)。
- **破坏性变更**：`TransitionTarget` 不再实现 `ViewTarget`。
- **破坏性变更**：`ImageRequest.Listener.onSuccess` 的签名已更改为返回 `ImageResult.Metadata`，而非仅仅返回 `DataSource`。
- **破坏性变更**：移除对 `LoadRequest.aliasKeys` 的支持。此 API 建议改用对内存缓存的直接读写访问来处理。

---

- **重要**：内存缓存中的值不再同步解析（即使从主线程调用）。
    - 做出此更改同样是为了支持在后台分发器上执行 `Interceptor`。
    - 该更改还将更多任务从主线程移出，提升了整体性能。
- **重要**：`Mapper` 现已在后台分发器上执行。附带的影响是，自动位图采样不再**自动**支持。如需达到相同效果，可将前一个请求的 `MemoryCache.Key` 用作后续请求的 `placeholderMemoryCacheKey`。[点此查看示例](https://coil-kt.github.io/coil/recipes#using-a-memory-cache-key-as-a-placeholder)。
    - `placeholderMemoryCacheKey` API 提供了更高的自由度，允许将两个使用不同数据的图片请求进行“关联”（例如大图/小图采用不同的 URL）。
- **重要**：Coil 的 `ImageView` 扩展函数已从 `coil.api` 包移至 `coil` 包。
    - 可使用全局查找替换重构 `import coil.api.load` -> `import coil.load`。由于 Kotlin `ReplaceWith` 功能的局限，无法使用它来替换导入包。
- **重要**：若 Drawable 不是同一图片，则使用标准淡入淡出（crossfade）。
- **重要**：在 API 24+ 上优先使用不可变位图。
- **重要**：`MeasuredMapper` 已被弃用，由全新的 `Interceptor` 接口替代。有关如何将 `MeasuredMapper` 转换为 `Interceptor` 的示例，请参阅[此处](https://gist.github.com/colinrtwhite/90267704091467451e46b21b95154299)。
    - `Interceptor` 是一个约束少得多的 API，支持实现范围更广的自定义逻辑。
- **重要**：`ImageRequest.data` 现为非空。若在创建 `ImageRequest` 时未设置数据，它将返回 `NullRequestData` 作为其数据。

---

- **新增**：添加对直接读写访问 `ImageLoader` 的 `MemoryCache` 的支持。更多信息请查看[相关文档](https://coil-kt.github.io/coil/getting_started/#memory-cache)。
- **新增**：添加对 `Interceptor` 的支持。更多信息请查看[相关文档](https://coil-kt.github.io/coil/image_pipeline/#interceptors)。Coil 的 `Interceptor` 设计深受 [OkHttp](https://github.com/square/okhttp) 的启发！
- **新增**：支持使用 `ImageLoader.Builder.bitmapPoolingEnabled` 启用/禁用位图池化。
    - 位图池化在 API 23 及以下版本中最有效，但在 API 24 及以上版本中依然可能有益（通过尽早调用 `Bitmap.recycle`）。
- **新增**：支持在解码时中断线程。

---

- 修复 content-type 标头中多个分段的解析问题。
- 重构位图引用计数机制，使其更加健壮。
- 修复 API < 19 的设备上的 WebP 解码问题。
- 在 EventListener API 中公开 FetchResult 和 DecodeResult。

---

- 使用 SDK 30 进行编译。
- 将 Coroutines 更新至 1.3.8。
- 将 OkHttp 更新至 3.12.12。
- 将 Okio 更新至 2.7.0。
- 更新 AndroidX 依赖项：
    - `androidx.appcompat:appcompat-resources` -> 1.2.0
    - `androidx.core:core-ktx` -> 1.3.1

## [0.11.0] - 2020 年 5 月 14 日 {id="0110-may-14-2020"}

- **破坏性变更**：**此版本移除了所有现有的已弃用函数。**
    - 这使得可以移除 Coil 的 `ContentProvider`，从而不在应用启动阶段运行任何代码。
- **破坏性变更**：将 `SparseIntArraySet.size` 更改为 val。([#380](https://github.com/coil-kt/coil/pull/380))
- **破坏性变更**：将 `Parameters.count()` 移至扩展函数。([#403](https://github.com/coil-kt/coil/pull/403))
- **破坏性变更**：将 `BitmapPool.maxSize` 变更为 Int。([#404](https://github.com/coil-kt/coil/pull/404))

---

- **重要**：使 `ImageLoader.shutdown()` 变为可选调用（类似于 `OkHttpClient`）。([#385](https://github.com/coil-kt/coil/pull/385))

---

- 修复：修复与 AGP 4.1 的兼容性问题。([#386](https://github.com/coil-kt/coil/pull/386))
- 修复：修复测量 GONE 视图的问题。([#397](https://github.com/coil-kt/coil/pull/397))

---

- 将默认内存缓存大小降至 20%。([#390](https://github.com/coil-kt/coil/pull/390))
    - 若需恢复原有行为，可在创建 `ImageLoader` 时设置 `ImageLoaderBuilder.availableMemoryPercentage(0.25)`。
- 将 Coroutines 更新至 1.3.6。
- 将 OkHttp 更新至 3.12.11。

## [0.10.1] - 2020 年 4 月 26 日 {id="0101-april-26-2020"}

- 修复在 API 23 及以下版本上解码大尺寸 PNG 时发生 OOM 的问题。([#372](https://github.com/coil-kt/coil/pull/372))
    - 这将禁用对 PNG 文件的 EXIF 方向解码。PNG 的 EXIF 方向极少被使用，且读取 PNG 的 EXIF 数据（即便为空）也需要将整个文件缓冲进内存，这对性能十分不利。
- 对 `SparseIntArraySet` 进行小幅 Java 兼容性改进。

---

- 将 Okio 更新至 2.6.0。

## [0.10.0] - 2020 年 4 月 20 日 {id="0100-april-20-2020"}

### 亮点 {id="highlights"}

- **此版本弃用了大部分 DSL API，改用直接使用构建器的方式。** 改动示例如下：

    ```kotlin
    // 0.9.5 (旧版)
    val imageLoader = ImageLoader(context) {
        bitmapPoolPercentage(0.5)
        crossfade(true)
    }

    val disposable = imageLoader.load(context, "https://example.com/image.jpg") {
        target(imageView)
    }

    val drawable = imageLoader.get("https://example.com/image.jpg") {
        size(512, 512)
    }

    // 0.10.0 (新版)
    val imageLoader = ImageLoader.Builder(context)
        .bitmapPoolPercentage(0.5)
        .crossfade(true)
        .build()

    val request = LoadRequest.Builder(context)
        .data("https://example.com/image.jpg")
        .target(imageView)
        .build()
    val disposable = imageLoader.execute(request)

    val request = GetRequest.Builder(context)
        .data("https://example.com/image.jpg")
        .size(512, 512)
        .build()
    val drawable = imageLoader.execute(request).drawable
    ```

    - 若使用的是 `io.coil-kt:coil` 构件，可以调用 `Coil.execute(request)` 使用单例 `ImageLoader` 来执行请求。

- **`ImageLoader` 现拥有弱引用内存缓存**，用于在图片被从强引用内存缓存逐出后，继续跟踪对图片的弱引用。
    - 这意味着只要仍存在对该图片的强引用，从 `ImageLoader` 内存缓存中获取时就始终能命中。
    - 通常这能使内存缓存更具可预测性，并提高命中率。
    - 该行为可通过 `ImageLoaderBuilder.trackWeakReferences` 启用/禁用。

- 添加新构件 **`io.coil-kt:coil-video`**，用于解码视频文件中的特定帧。[点此了解详情](https://coil-kt.github.io/coil/videos/)。

- 添加全新的 [EventListener](https://github.com/coil-kt/coil/blob/main/coil-core/src/main/java/coil/EventListener.kt) API 用于指标监控。

- 添加 [ImageLoaderFactory](https://github.com/coil-kt/coil/blob/main/coil/src/main/java/coil/ImageLoaderFactory.kt)，可由你的 `Application` 实现该接口，以简化单例初始化。

---

### 完整发布说明 {id="full-release-notes"}

- **重要**：弃用 DSL 语法，改用构建器语法。([#267](https://github.com/coil-kt/coil/pull/267))
- **重要**：弃用 `Coil` 和 `ImageLoader` 的扩展函数。([#322](https://github.com/coil-kt/coil/pull/322))
- **破坏性变更**：`ImageLoader.execute(GetRequest)` 返回密封的 `RequestResult` 类型。([#349](https://github.com/coil-kt/coil/pull/349))
- **破坏性变更**：将 `ExperimentalCoil` 重命名为 `ExperimentalCoilApi`。从 `@Experimental` 迁移至 `@RequiresOptIn`。([#306](https://github.com/coil-kt/coil/pull/306))
- **破坏性变更**：使用 `Logger` 接口替代 `CoilLogger`。([#316](https://github.com/coil-kt/coil/pull/316))
- **破坏性变更**：将 destWidth/destHeight 重命名为 dstWidth/dstHeight。([#275](https://github.com/coil-kt/coil/pull/275))
- **破坏性变更**：重新调整 `MovieDrawable` 构造函数的形参顺序。([#272](https://github.com/coil-kt/coil/pull/272))
- **破坏性变更**：`Request.Listener` 的各个方法现在接收完整的 `Request` 对象，而非仅仅是其数据。
- **破坏性变更**：`GetRequestBuilder` 构造函数中现要求传入 `Context`。
- **破坏性变更**：`Request` 上的若干属性现变更为可空。
- **行为变更**：默认在缓存键中包含参数值。([#319](https://github.com/coil-kt/coil/pull/319))
- **行为变更**：微调 `Request.Listener.onStart()` 调用时机，使其在 `Target.onStart()` 之后立即调用。([#348](https://github.com/coil-kt/coil/pull/348))

---

- **新增**：添加 `WeakMemoryCache` 实现。([#295](https://github.com/coil-kt/coil/pull/295))
- **新增**：添加 `coil-video` 以支持解码视频帧。([#122](https://github.com/coil-kt/coil/pull/122))
- **新增**：引入 [`EventListener`](https://github.com/coil-kt/coil/blob/main/coil-core/src/main/java/coil/EventListener.kt)。([#314](https://github.com/coil-kt/coil/pull/314))
- **新增**：引入 [`ImageLoaderFactory`](https://github.com/coil-kt/coil/blob/main/coil/src/main/java/coil/ImageLoaderFactory.kt)。([#311](https://github.com/coil-kt/coil/pull/311))
- **新增**：在 Android 11 上支持动画 HEIF 图像序列。([#297](https://github.com/coil-kt/coil/pull/297))
- **新增**：改进 Java 兼容性。([#262](https://github.com/coil-kt/coil/pull/262))
- **新增**：支持设置默认的 `CachePolicy`。([#307](https://github.com/coil-kt/coil/pull/307))
- **新增**：支持设置默认的 `Bitmap.Config`。([#342](https://github.com/coil-kt/coil/pull/342))
- **新增**：添加 `ImageLoader.invalidate(key)` 以清理单个内存缓存项。([#55](https://github.com/coil-kt/coil/pull/55))
- **新增**：添加调试日志，以解释缓存图片未被复用的原因。([#346](https://github.com/coil-kt/coil/pull/346))
- **新增**：针对 get 请求支持 `error` 和 `fallback` Drawable。

---

- 修复：修复当 Transformation 减小输入位图尺寸时内存缓存未命中的问题。([#357](https://github.com/coil-kt/coil/pull/357))
- 修复：确保 BlurTransformation 中的半径低于 RenderScript 的最大限制。([#291](https://github.com/coil-kt/coil/pull/291))
- 修复：修复高色彩深度图片的解码问题。([#358](https://github.com/coil-kt/coil/pull/358))
- 修复：在 Android 11 及以上版本中禁用针对 `ImageDecoderDecoder` 崩溃的变通方案。([#298](https://github.com/coil-kt/coil/pull/298))
- 修复：修复 pre-API 23 上无法读取 EXIF 数据的问题。([#331](https://github.com/coil-kt/coil/pull/331))
- 修复：修复与 Android R SDK 的不兼容问题。([#337](https://github.com/coil-kt/coil/pull/337))
- 修复：仅在 `ImageView` 具有匹配的 `SizeResolver` 时才启用非精确尺寸。([#344](https://github.com/coil-kt/coil/pull/344))
- 修复：允许缓存图片与请求尺寸之间最多存在一个像素的偏差。([#360](https://github.com/coil-kt/coil/pull/360))
- 修复：若视图不可见则跳过淡入淡出过渡。([#361](https://github.com/coil-kt/coil/pull/361))

---

- 弃用 `CoilContentProvider`。([#293](https://github.com/coil-kt/coil/pull/293))
- 为多个 `ImageLoader` 方法添加 `@MainThread` 注解。
- 若生命周期当前已处于 started 状态，则避免创建 `LifecycleCoroutineDispatcher`。([#356](https://github.com/coil-kt/coil/pull/356))
- 在 `OriginalSize.toString()` 中使用完整包名。
- 解码软件位图时进行预分配。([#354](https://github.com/coil-kt/coil/pull/354))

---

- 将 Kotlin 更新至 1.3.72。
- 将 Coroutines 更新至 1.3.5。
- 将 OkHttp 更新至 3.12.10。
- 将 Okio 更新至 2.5.0。
- 更新 AndroidX 依赖项：
    - `androidx.exifinterface:exifinterface` -> 1.2.0

## [0.9.5] - 2020 年 2 月 6 日 {id="095-february-6-2020"}

- 修复：确保在检查视图是否启用硬件加速之前已附加该视图。这修复了请求硬件位图时可能无法命中内存缓存的情况。

---

- 更新 AndroidX 依赖项：
    - `androidx.core:core-ktx` -> 1.2.0

## [0.9.4] - 2020 年 2 月 3 日 {id="094-february-3-2020"}

- 修复：ImageDecoderDecoder 降采样时遵循宽高比。感谢 @zhanghai。

---

- 此前，只要内存缓存中位图的配置大于或等于请求中指定的配置，就会将其返回。例如，如果请求的是 `ARGB_8888` 位图，可能会从内存缓存中返回 `RGBA_F16` 位图。现在，缓存配置与请求配置必须完全相等。
- 将 `CrossfadeDrawable` 和 `CrossfadeTransition` 中的 `scale` 和 `durationMillis` 设为 public。

## [0.9.3] - 2020 年 2 月 1 日 {id="093-february-1-2020"}

- 修复：在 `ScaleDrawable` 内部平移子 Drawable 以确保其居中。
- 修复：修复 GIF 和 SVG 无法完全填满边界的问题。

---

- 将 `HttpUrl.get()` 的调用延迟至后台线程。
- 改进 BitmapFactory 返回空位图时的错误提示信息。
- 将 3 款设备添加至硬件位图黑名单。([#264](https://github.com/coil-kt/coil/pull/264))

---

- 更新 AndroidX 依赖项：
    - `androidx.lifecycle:lifecycle-common-java8` -> 2.2.0

## [0.9.2] - 2020 年 1 月 19 日 {id="092-january-19-2020"}

- 修复：修复 pre-API 19 上 GIF 的解码问题。感谢 @mario。
- 修复：修复光栅化的矢量 Drawable 未被标记为已采样的问题。
- 修复：若 Movie 维度 <= 0 则抛出异常。
- 修复：修复内存缓存事件未恢复 CrossfadeTransition 的问题。
- 修复：若不允许硬件位图，则防止向所有目标方法返回硬件位图。
- 修复：修复 MovieDrawable 未在其边界居中定位的问题。

---

- 从 CrossfadeDrawable 中移除自动缩放。
- 将 `BitmapPool.trimMemory` 设为 public。
- 将 AnimatedImageDrawable 包装在 ScaleDrawable 中以确保其填满边界。
- 为 RequestBuilder.setParameter 添加 @JvmOverloads。
- 若 SVG 未设置 view box，则将其 view box 设置为其尺寸。
- 将状态和层级变更传递给 CrossfadeDrawable 的子项。

---

- 将 OkHttp 更新至 3.12.8。

## [0.9.1] - 2019 年 12 月 30 日 {id="091-december-30-2019"}

- 修复：修复调用 `LoadRequestBuilder.crossfade(false)` 时的崩溃问题。

## [0.9.0] - 2019 年 12 月 30 日 {id="090-december-30-2019"}

- **破坏性变更**：`Transformation.transform` 现包含 `Size` 形参。此改动旨在支持根据 `Target` 的尺寸更改输出 `Bitmap` 大小的变换。包含变换的请求现在也不受[图片采样](https://coil-kt.github.io/coil/getting_started/#image-sampling)的限制。
- **破坏性变更**：`Transformation` 现已应用于任意类型的 `Drawable`。此前，若输入 `Drawable` 不是 `BitmapDrawable`，则会跳过 `Transformation`。现在，在应用 `Transformation` 之前会将 `Drawable` 渲染为 `Bitmap`。
- **破坏性变更**：向 `ImageLoader.load` 传递 `null` 数据现在将被视为错误，并会携 `NullRequestDataException` 调用 `Target.onError` 和 `Request.Listener.onError`。做出此更改是为了支持在数据为 `null` 时设置 `fallback` Drawable。此前该请求会被静默忽略。
- **破坏性变更**：`RequestDisposable.isDisposed` 现变更为 `val`。

---

- **新增**：支持自定义过渡效果。[详情请参阅此处](https://coil-kt.github.io/coil/transitions/)。因该 API 尚处于孵化阶段，过渡效果被标记为实验性。
- **新增**：添加 `RequestDisposable.await` 以支持在 `LoadRequest` 进行时进行挂起。
- **新增**：支持在请求数据为 null 时设置 `fallback` Drawable。
- **新增**：添加 `Precision`。此配置可在使输出 `Drawable` 的尺寸保持精确的同时，针对支持缩放的目标（例如 `ImageViewTarget`）启用缩放优化。更多信息请参阅[相关文档](https://github.com/coil-kt/coil/blob/main/coil-core/src/main/java/coil/size/Precision.kt)。
- **新增**：添加 `RequestBuilder.aliasKeys` 以支持匹配多个缓存键。

---

- 修复：使 RequestDisposable 线程安全。
- 修复：`RoundedCornersTransformation` 现先裁剪为目标尺寸，然后再进行圆角化。
- 修复：`CircleCropTransformation` 现从中心开始裁剪。
- 修复：向[硬件位图黑名单](https://github.com/coil-kt/coil/blob/main/coil-core/src/main/java/coil/memory/HardwareBitmapService.kt)中添加了多款设备。
- 修复：将 Drawable 转换为位图时保持宽高比。
- 修复：修复使用 `Scale.FIT` 时可能发生内存缓存未命中的问题。
- 修复：确保 Parameters 的遍历顺序是确定性的。
- 修复：在创建 Parameters 和 ComponentRegistry 时进行防御性复制。
- 修复：确保 RealBitmapPool 的 maxSize >= 0。
- 修复：若 CrossfadeDrawable 未在播放动画或未完成，则显示起始 Drawable。
- 修复：调整 CrossfadeDrawable 以适应具有未定义固有尺寸的子项。
- 修复：修复 `MovieDrawable` 缩放不正确的问题。

---

- 将 Kotlin 更新至 1.3.61。
- 将 Kotlin Coroutines 更新至 1.3.3。
- 将 Okio 更新至 2.4.3。
- 更新 AndroidX 依赖项：
    - `androidx.exifinterface:exifinterface` -> 1.1.0

## [0.8.0] - 2019 年 10 月 22 日 {id="080-october-22-2019"}

- **破坏性变更**：`SvgDrawable` 已被移除。取而代之的是，SVG 现由 `SvgDecoder` 预渲染为 `BitmapDrawable`。这使得 SVG **在主线程上的渲染开销显著降低**。同时 `SvgDecoder` 的构造函数现要求传入 `Context`。
- **破坏性变更**：`SparseIntArraySet` 扩展函数移至 `coil.extension` 包。

---

- **新增**：支持按请求单独设置网络标头。[点此了解更多信息](https://github.com/coil-kt/coil/pull/120)。
- **新增**：添加全新的 `Parameters` API，以支持通过图片处理流水线传递自定义数据。
- **新增**：在 RoundedCornersTransformation 中支持单独设置各个角的圆角半径。感谢 @khatv911。
- **新增**：添加 `ImageView.clear()` 以支持主动释放资源。
- **新增**：支持从其他软件包加载资源。
- **新增**：为 ViewSizeResolver 添加 `subtractPadding` 属性，以启用/禁用在测量时减去视图的内边距。
- **新增**：改进 HttpUrlFetcher 的 MIME 类型检测。
- **新增**：为 MovieDrawable 和 CrossfadeDrawable 添加 Animatable2Compat 支持。
- **新增**：添加 `RequestBuilder<*>.repeatCount` 用于设置 GIF 的重复播放次数。
- **新增**：将 BitmapPool 的创建加入公共 API。
- **新增**：为 Request.Listener 方法添加 `@MainThread` 注解。

---

- 修复：使 CoilContentProvider 对测试可见。
- 修复：在资源缓存键中包含深色模式（night mode）。
- 修复：通过将数据源临时写入磁盘来规避 ImageDecoder 原生崩溃。
- 修复：正确处理联系人显示头像的 URI。
- 修复：将色调（tint）传递给 CrossfadeDrawable 的子项。
- 修复：修复多处未关闭数据源的情况。
- 修复：添加硬件位图实现存在缺陷/不完整的设备黑名单。

---

- 针对 SDK 29 进行编译。
- 将 Kotlin Coroutines 更新至 1.3.2。
- 将 OkHttp 更新至 3.12.6。
- 将 Okio 更新至 2.4.1。
- 在 `coil-base` 中将 `appcompat-resources` 从 `compileOnly` 改为 `implementation`。

## [0.7.0] - 2019 年 9 月 8 日 {id="070-september-8-2019"}
- **破坏性变更**：`ImageLoaderBuilder.okHttpClient(OkHttpClient.Builder.() -> Unit)` 现已变更为 `ImageLoaderBuilder.okHttpClient(() -> OkHttpClient)`。该初始值设定项现在也在后台线程上延迟调用。**如果设置了自定义 `OkHttpClient`，必须配置 `OkHttpClient.cache` 以启用磁盘缓存。**如果未设置自定义 `OkHttpClient`，Coil 将创建已启用磁盘缓存的默认 `OkHttpClient`。可以使用 `CoilUtils.createDefaultCache(context)` 创建 Coil 默认缓存，例如：

```kotlin
val imageLoader = ImageLoader(context) {
    okHttpClient {
        OkHttpClient.Builder()
            .cache(CoilUtils.createDefaultCache(context))
            .build()
    }
}
```

- **破坏性变更**：`Fetcher.key` 不再具有默认实现。
- **破坏性变更**：此前仅调用第一个适用的 `Mapper`。现在所有适用的 `Mapper` 均会被调用。无 API 变更。
- **破坏性变更**：小幅调整具名参数名称：`url` -> `uri`，`factory` -> `initializer`。

---

- **新增**：`coil-svg` 构件，包含支持自动解码 SVG 的 `SvgDecoder`。由 [AndroidSVG](https://github.com/BigBadaboom/androidsvg) 提供支持。感谢 @rharter。
- **新增**：`load(String)` 和 `get(String)` 现支持接收所有受支持的 Uri scheme。例如，现在可以执行 `imageView.load("file:///path/to/file.jpg")`。
- **新增**：重构 ImageLoader，使用 `Call.Factory` 替代 `OkHttpClient`。这允许使用 `ImageLoaderBuilder.okHttpClient { OkHttpClient() }` 延迟初始化网络资源。感谢 @ZacSweers。
- **新增**：`RequestBuilder.decoder` 可显式设置请求的解码器。
- **新增**：`ImageLoaderBuilder.allowHardware` 可为 ImageLoader 默认启用/禁用硬件位图。
- **新增**：在 ImageDecoderDecoder 中支持软件渲染。

---

- 修复：修复加载矢量 Drawable 的多个错误。
- 修复：支持 WRAP_CONTENT 视图维度。
- 修复：支持解析超过 8192 字节的 EXIF 数据。
- 修复：在淡入淡出时不再拉伸宽高比不同的 Drawable。
- 修复：防止网络观察器因异常而注册失败。
- 修复：修复 MovieDrawable 中的除以零错误。感谢 @R12rus。
- 修复：支持嵌套的 Android asset 文件。感谢 @JaCzekanski。
- 修复：防止在 Android O 和 O_MR1 上耗尽文件描述符。
- 修复：禁用内存缓存时不再崩溃。感谢 @hansenji。
- 修复：确保 Target.cancel 始终从主线程调用。

---

- 将 Kotlin 更新至 1.3.50。
- 将 Kotlin Coroutines 更新至 1.3.0。
- 将 OkHttp 更新至 3.12.4。
- 将 Okio 更新至 2.4.0。
- 将 AndroidX 依赖项更新至最新稳定版：
    - `androidx.appcompat:appcompat` -> 1.1.0
    - `androidx.core:core-ktx` -> 1.1.0
    - `androidx.lifecycle:lifecycle-common-java8` -> 2.1.0
- 使用 `appcompat-resources` 替换 `appcompat` 作为可选的 `compileOnly` 依赖项。`appcompat-resources` 是一个体积小得多的构件。

## [0.6.1] - 2019 年 8 月 16 日 {id="061-august-16-2019"}
- 新增：为 RequestBuilder 添加 `transformations(List<Transformation>)`。
- 修复：将最后修改日期添加至文件 URI 的缓存键中。
- 修复：确保 View 维度的评估结果至少为 1px。
- 修复：在帧与帧之间清空 MovieDrawable 的 Canvas。
- 修复：正确打开 asset。

## [0.6.0] - 2019 年 8 月 12 日 {id="060-august-12-2019"}
- 首次发布。