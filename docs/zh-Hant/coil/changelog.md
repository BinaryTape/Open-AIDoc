# 變更記錄 (Changelog)

## [3.7.0] - 2026 年 12 月 8 日 {id="370-december-8-2026"}

- **重要**：將 Android 的最低 SDK 版本提升至 24。([#3579](https://github.com/coil-kt/coil/pull/3579))
- **新增**：新增 `coil-network-httpengine`，支援在 API 34+ 或 S SDK Extension 7+ 上使用 Android 的 `HttpEngine` 載入網路圖片。`HttpEngine` 原生支援 HTTP/2 和 HTTP/3。請參閱 [HttpEngine 設定說明](https://coil-kt.github.io/coil/network/#using-httpengine-with-an-imageloader)。([#3659](https://github.com/coil-kt/coil/pull/3659))
- **新增**：針對非 Compose 的多平台構件，新增對 tvOS 目標（`tvosArm64` 與 `tvosSimulatorArm64`）的支援。([#3694](https://github.com/coil-kt/coil/pull/3694))
- **新增**：以 `io.coil-kt.coil3:coil-version-catalog` 發佈 [Gradle version catalog](https://docs.gradle.org/current/userguide/version_catalogs.html)。([#3574](https://github.com/coil-kt/coil/pull/3574))
- 透過減少像素複製與記憶體分配，並略過已取消請求的處理工作，提升 JS/WASM 上的圖片解碼效能。([#3575](https://github.com/coil-kt/coil/pull/3575), [#3608](https://github.com/coil-kt/coil/pull/3608))
- 修復從 Windows 檔案路徑載入圖片的問題，包含打包在 JAR 中的 Compose Multiplatform 資源。([#3660](https://github.com/coil-kt/coil/pull/3660))
- 讓 Compose 的淡入淡出效果遵循請求的 `maxBitmapSize`，並在 `CrossfadePainter` 中新增 `maxSize` 參數。([#3630](https://github.com/coil-kt/coil/pull/3630))
- 修復弱引用記憶體快取會捨棄現有鍵值對應之較小圖片的問題。([#3522](https://github.com/coil-kt/coil/pull/3522))
- 在 Apple 平台上使用實體記憶體來預估快取大小的可用記憶體。([#3481](https://github.com/coil-kt/coil/pull/3481))
- 修復 Android 上的磁碟快取大小計算，改為使用可用磁碟空間。([#3624](https://github.com/coil-kt/coil/pull/3624))
- 在 JVM 上壓縮 Coil 程式碼時，保留 AtomicFU 的 volatile 欄位。([#3625](https://github.com/coil-kt/coil/pull/3625))
- 將最低支援的 Kotlin 語言版本更新至 2.3。
- 將 Android 編譯 SDK 更新至 37.1。
- 將 Kotlin 更新至 2.5.0。
- 將 Compose Multiplatform 更新至 1.13.0。
- 將 OkHttp 更新至 4.12.1。
- 將 Okio 更新至 3.18.2。
- 將 Skiko 更新至 0.156.1。
- 將 `kotlinx-browser` 更新至 0.6.1。
- 將 `kotlinx-io-okio` 更新至 0.9.3。
- 將 `androidx.annotation` 更新至 1.11.0。
- 將 `androidx.core` 更新至 1.18.0。
- 將 `androidx.lifecycle` 更新至 2.10.0。

## [3.6.3] - 2026 年 9 月 18 日 {id="363-september-18-2026"}

- 修復在使用 Android Gradle Plugin 9.4.0 與 R8 建置時，因 Kotlin 模組名稱元資料中包含無效字元而導致建置失敗的問題。

## [3.6.2] - 2026 年 9 月 4 日 {id="362-september-4-2026"}

- 修復在等待中的請求被取消時，`DeDupeConcurrentRequestStrategy` 會導致該鍵值的請求卡住的問題。([#3566](https://github.com/coil-kt/coil/pull/3566))
- 修復在使用 Compose Multiplatform 1.13 時出現的 JS/WASM 連結錯誤。([#3568](https://github.com/coil-kt/coil/pull/3568))

## [3.6.1] - 2026 年 9 月 1 日 {id="361-september-1-2026"}

- 修復啟用 ES 模組時 JS 建置失敗的問題。([#3558](https://github.com/coil-kt/coil/pull/3558))

## [3.6.0] - 2026 年 8 月 26 日 {id="360-august-26-2026"}

- **新增**：新增對 JS/WASM 載入 `blob:` URL（物件 URL）的支援。([#3504](https://github.com/coil-kt/coil/pull/3504))
- **新增**：新增 `ImageRequest.Builder.allowPartialImage` 與 `ImageLoader.Builder.allowPartialImage`，用以設定 Android 上的 `StaticImageDecoder` 是否接受不完整的圖片。此功能預設為啟用，與 Coil 先前版本的行為一致。([#3494](https://github.com/coil-kt/coil/pull/3494))
- 修復 `AsyncImage` 在使用反轉約束測量時發生當機的問題。([#3470](https://github.com/coil-kt/coil/pull/3470))
- 修復 Compose 的 `filterQuality` 未套用至 Drawable 支援的圖片（包含 GIF）的問題。([#3469](https://github.com/coil-kt/coil/pull/3469))
- 修復 JS/WASM 圖片解碼器的記憶體洩漏問題。([#3503](https://github.com/coil-kt/coil/pull/3503))
- 修復在經 R8 9.0+ 最佳化的組建中，圖片無法透過 `GenericViewTarget` 算繪的問題。([#3518](https://github.com/coil-kt/coil/pull/3518))
- 在 JVM 上改用 `Runtime.maxMemory()` 決定記憶體快取大小上限，不再預設假設可用記憶體為 512 MB。([#3458](https://github.com/coil-kt/coil/pull/3458))
- 將 ProGuard 規則隨附於非 Android 的 JVM 構件中。([#3476](https://github.com/coil-kt/coil/pull/3476))
- 將 Android 編譯 SDK 更新至 37。
- 將 Kotlin 更新至 2.4.10。
- 將 Compose 更新至 1.12.0。
- 將 Okio 更新至 3.18.1。
- 將 Skiko 更新至 0.150.1。
- 將 `kotlinx-io-okio` 更新至 0.9.1。

## [3.5.0] - 2026 年 6 月 10 日 {id="350-june-10-2026"}

自 `3.4.0` 以來的變更：

- **重要**：移除 `iosX64` 與 `macosX64` 目標。([#3386](https://github.com/coil-kt/coil/pull/3386))
- **重要**：將 Android 的最低 SDK 版本提升至 23。([#3283](https://github.com/coil-kt/coil/pull/3283))
- **新增**：在 JS/WASM 上新增快速 WebP 尺寸擷取功能，避免回退至完整的 Skia 解碼。([#3341](https://github.com/coil-kt/coil/pull/3341))
- 移除 `ImageLoader.Builder.memoryCacheMaxSizePercentWhileInBackground` 上的實驗性註解。([#3439](https://github.com/coil-kt/coil/pull/3439))
- 修復 `CacheStrategy` 實作無法重新整理已快取的失敗回應（例如過期的已快取 `404` 回應）的問題。([#3401](https://github.com/coil-kt/coil/pull/3401))
- 在協同程式環境中改為查閱 `ContinuationInterceptor`，而非 `CoroutineDispatcher`。([#3415](https://github.com/coil-kt/coil/pull/3415))
- 將 Android 編譯 SDK 更新至 36。
- 將 Kotlin 語言版本更新至 2.2。
- 將 Kotlin 更新至 2.4.0。
- 將 Compose 更新至 1.11.1。
- 將 Okio 更新至 3.17.0。
- 將 Skiko 更新至 0.144.6。
- 將 `androidx.annotation` 更新至 1.10.0。

自 `3.5.0-beta01` 以來的變更：

- 移除 `ImageLoader.Builder.memoryCacheMaxSizePercentWhileInBackground` 上的實驗性註解。([#3439](https://github.com/coil-kt/coil/pull/3439))
- 在協同程式環境中改為查閱 `ContinuationInterceptor`，而非 `CoroutineDispatcher`。([#3415](https://github.com/coil-kt/coil/pull/3415))
- 將 Kotlin 語言版本更新至 2.2。
- 將 Kotlin 更新至 2.4.0。
- 將 Compose 更新至 1.11.1。
- 將 Skiko 更新至 0.144.6。

## [3.5.0-beta01] - 2026 年 5 月 4 日 {id="350-beta01-may-4-2026"}

- 移除 `iosX64` 與 `macosX64` 目標。([#3386](https://github.com/coil-kt/coil/pull/3386))
- 將 Android 的最低 SDK 版本提升至 23。([#3283](https://github.com/coil-kt/coil/pull/3283))
- 在 JS/WASM 上新增快速 WebP 尺寸擷取功能，避免回退至完整的 Skia 解碼。([#3341](https://github.com/coil-kt/coil/pull/3341))
- 修復 `CacheStrategy` 實作無法重新整理已快取的失敗回應（例如過期的已快取 `404` 回應）的問題。([#3401](https://github.com/coil-kt/coil/pull/3401))
- 將編譯 SDK 更新至 36。
- 將 Kotlin 更新至 2.3.21。
- 將 Compose 更新至 1.11.0-beta03。
- 將 Okio 更新至 3.17.0。
- 將 Skiko 更新至 0.144.5。
- 將 `androidx.annotation` 更新至 1.10.0。

## [3.4.0] - 2026 年 2 月 24 日 {id="340-february-24-2026"}

- **新增**：新增 `ConcurrentRequestStrategy`，支援將相同鍵值的傳輸中網路請求進行合併。([#2995](https://github.com/coil-kt/coil/pull/2995), [#3326](https://github.com/coil-kt/coil/pull/3326))
    - `DeDupeConcurrentRequestStrategy` 可啟用此行為，並讓等待者等待傳輸中網路請求的結果。
        - 此行為為實驗性質，目前預設為停用。
        - 目前請求一律根據其 `diskCacheKey` 進行合併。
    - `OkHttpNetworkFetcherFactory`、`KtorNetworkFetcherFactory` 與 `NetworkFetcher.Factory` 現已接受 `concurrentRequestStrategy`。
- **新增**：在 JS/WASM 上使用 Web Worker 進行圖片解碼，避免阻塞瀏覽器主執行緒。([#3305](https://github.com/coil-kt/coil/pull/3305))
- **新增**：針對非 Compose 的多平台構件，新增對 Linux 原生目標（`linuxX64` 與 `linuxArm64`）的支援。([#3054](https://github.com/coil-kt/coil/pull/3054))
- **新增**：新增僅限 Compose 的 API，以改善後續請求之間的轉場效果。([#3141](https://github.com/coil-kt/coil/pull/3141), [#3175](https://github.com/coil-kt/coil/pull/3175))
    - `ImageRequest.Builder.useExistingImageAsPlaceholder` 支援在未設定占位符號時，從上一張圖片淡入淡出轉場。
    - `ImageRequest.Builder.preferEndFirstIntrinsicSize` 讓 `CrossfadePainter` 優先採用結束繪圖器 (End Painter) 的固有尺寸。
- **新增**：在 `coil-gif` 中新增 `ImageLoader.Builder.repeatCount(Int)`，用以設定全域動態圖片重複播放次數。([#3143](https://github.com/coil-kt/coil/pull/3143))
- **新增**：在 `coil-video` 中新增優先採用內嵌影片縮圖的支援。([#3107](https://github.com/coil-kt/coil/pull/3107))
- **新增**：隨 `coil-core` 發佈 `coil-lint`，並新增 Lint 檢查以攔截 `ImageRequest.Builder` 區塊中誤呼叫 `kotlin.error()` 的情況。([#3304](https://github.com/coil-kt/coil/pull/3304))
- 將 Kotlin 語言版本設定為 2.1。([#3302](https://github.com/coil-kt/coil/pull/3302))
- 讓 `BitmapFetcher` 可在通用程式碼中使用。([#3286](https://github.com/coil-kt/coil/pull/3286))
- 在 Android 上建立單例 `ImageLoader` 時使用 `applicationContext`。([#3246](https://github.com/coil-kt/coil/pull/3246))
- 預設快取符合資格的非 2xx HTTP 回應（例如 `404`），並停止快取不可快取的回應（例如 `500`）。([#3137](https://github.com/coil-kt/coil/pull/3137), [#3139](https://github.com/coil-kt/coil/pull/3139))
- 修復讀取 OkHttp 回應內文時潛在的競爭條件。([#3186](https://github.com/coil-kt/coil/pull/3186))
- 修復 `maxBitmapSize` 邊緣情況，以防止在 Android 上因點陣圖過大而當機。([#3259](https://github.com/coil-kt/coil/pull/3259))
- 將 Kotlin 更新至 2.3.10。
- 將 Compose 更新至 1.9.3。
- 將 Okio 更新至 3.16.4。
- 將 Skiko 更新至 0.9.22.2。
- 將 `kotlinx-io-okio` 更新至 0.9.0。
- 將 `androidx.core` 更新至 1.16.0。
- 將 `androidx.lifecycle` 更新至 2.9.4。
- 將 `androidx.exifinterface` 更新至 1.4.2。

## [3.3.0] - 2025 年 7 月 22 日 {id="330-july-22-2025"}

- **新增**：推出新 API，可在應用程式處於背景時限制 Android 上的 `MemoryCache.maxSize`。
    - 若設定了 `ImageLoader.Builder.memoryCacheMaxSizePercentWhileInBackground`，當應用程式退至背景時，`ImageLoader` 的記憶體快取將被限制為其大小上限的一定百分比。此設定目前預設為停用。
    - 當應用程式退至背景時，圖片將從記憶體快取中被修剪以達到受限的大小上限，但記憶體快取對最近修剪圖片的弱引用不受影響。這表示若該圖片目前仍在其他地方被參照（例如 `AsyncImage`、`ImageView` 等），它仍會存在於記憶體快取中。
    - 此 API 有助於減少背景記憶體使用量、避免應用程式過早被系統終止，並協助減輕使用者裝置的記憶體壓力。
- **新增**：在 `SvgDecoder` 中新增 `Svg.Parser` 引數。
    - 若預設的 SVG 剖析器無法滿足需求，此功能支援使用自訂的 SVG 剖析器。
- 在 `SvgDecoder` 中新增 `density` 引數，以支援提供自訂的密度乘數。
- 新增 `Uri.Builder` 以支援複製與修改 `Uri`。
- 新增 `ImageLoader.Builder.mainCoroutineContext`，以支援在測試中覆寫 Coil 所使用的 `Dispatchers.main.immediate`。
- 修復當動畫結束且 `start` 圖片取消參照時，`CrossfadePainter.intrinsicSize` 會改變的問題。此修正符合 `CrossfadeDrawable` 的行為。
- 修復無法從 Java 存取 `ImageLoaders.executeBlocking` 的問題。
- 在 `coil-network-ktor3` 中使用 `kotlinx.io` 的 Okio 互通模組。
- 將 `kotlinx-datetime` 更新至 `0.7.1`。
    - 此版本包含二進位不相容的變更，僅影響 `coil-network-cache-control` 模組。詳情請參閱[此處](https://github.com/Kotlin/kotlinx-datetime?tab=readme-ov-file#deprecation-of-instant)。
- 將 Kotlin 更新至 2.2.0。
- 將 Compose 更新至 1.8.2。
- 將 Okio 更新至 3.15.0。
- 將 Skiko 更新至 0.9.4.2。

## [3.2.0] - 2025 年 5 月 13 日 {id="320-may-13-2025"}

自 `3.1.0` 以來的變更：

- **重要**：因 Compose `1.8.0` 的需求，`coil-compose` 與 `coil-compose-core` 現已需要 Java 11 位元組碼。有關如何啟用的資訊，請參閱[此處](https://coil-kt.github.io/coil/faq/#how-do-i-target-java-8-or-java-11)。
- 將 `AsyncImagePreviewHandler` 的函式建構函式改為傳回 `AsyncImagePainter.State.Success` 而非 `AsyncImagePainter.State.Loading`。
- 修復 `ConstraintsSizeResolver#size()` 中的取消問題。
- 修復使用 R8 建置時缺少 `PlatformContext` 的警告。
- 修復當傳回預設的 `FakeImageLoaderEngine` 回應時，`FakeImageLoaderEngine` 未設定 `Transition.Factory.NONE` 的問題。
- 移除 `ColorImage` 上的實驗性註解。
- 在 `CacheControlCacheStrategy` 中延遲剖析網路標頭。
- 重構 `CircleCropTransformation` 與 `RoundedCornersTransformation` 以共用通用程式碼。
- 若 `ExifOrientationStrategy` 不是 `RESPECT_PERFORMANCE`，內部會回退至使用 `BitmapFactory`。
- 將 Kotlin 更新至 2.1.20。
- 將 Compose 更新至 1.8.0。
- 將 Okio 更新至 3.11.0。
- 將 Skiko 更新至 0.9.4。
- 將 Coroutines 更新至 1.10.2。
- 將 `accompanist-drawablepainter` 更新至 0.37.3。

自 `3.2.0-rc02` 以來的變更：

- 若 `ExifOrientationStrategy` 不是 `RESPECT_PERFORMANCE`，內部會回退至使用 `BitmapFactory`。
- 將 Compose 更新至 1.8.0。
- 將 `accompanist-drawablepainter` 更新至 0.37.3。

## [3.2.0-rc02] - 2025 年 4 月 26 日 {id="320-rc02-april-26-2025"}

- 修復在非 JVM 目標上使用 `KtorNetworkFetcherFactory` (Ktor 3) 載入圖片時，圖片請求發生 `ClosedByteChannelException` 失敗的問題。

## [3.2.0-rc01] - 2025 年 4 月 24 日 {id="320-rc01-april-24-2025"}

- **重要**：因 Compose `1.8.0` 的需求，`coil-compose` 與 `coil-compose-core` 現已需要 Java 11 位元組碼。有關如何啟用的資訊，請參閱[此處](https://coil-kt.github.io/coil/faq/#how-do-i-target-java-8-or-java-11)。
- 將 `AsyncImagePreviewHandler` 的函式建構函式改為傳回 `AsyncImagePainter.State.Success` 而非 `AsyncImagePainter.State.Loading`。
- 修復 `ConstraintsSizeResolver#size()` 中的取消問題。
- 修復使用 R8 建置時缺少 `PlatformContext` 的警告。
- 修復當傳回預設的 `FakeImageLoaderEngine` 回應時，`FakeImageLoaderEngine` 未設定 `Transition.Factory.NONE` 的問題。
- 移除 `ColorImage` 上的實驗性註解。
- 在 `CacheControlCacheStrategy` 中延遲剖析網路標頭。
- 重構 `CircleCropTransformation` 與 `RoundedCornersTransformation` 以共用通用程式碼。
- 在 `coil-network-ktor2` 與 `coil-network-ktor3` 中使用 `kotlinx.io` 的 Okio 互通模組。
- 將 Kotlin 更新至 2.1.20。
- 將 Compose 更新至 1.8.0-rc01。
- 將 Okio 更新至 3.11.0。
- 將 Skiko 更新至 0.9.4。
- 將 Coroutines 更新至 1.10.2。

## [3.1.0] - 2025 年 2 月 4 日 {id="310-february-4-2025"}

- 改善 `AsyncImage` 效能。
    - 根據 Composable 是具現化還是重複使用，執行階段效能提升了 25% 至 40%。記憶體配置也減少了 35% 至 48%。詳情請見[此處](https://github.com/coil-kt/coil/pull/2795)。
- 新增 `ColorImage` 並棄用 `FakeImage`。
    - `ColorImage` 適用於在測試和預覽中傳回虛擬值。它能解決與 `FakeImage` 相同的使用案例，但更便於在 `coil-core` 中直接存取，而不需要透過 `coil-test`。
- 移除 `coil-compose-core` 對 `Dispatchers.Main.immedate` 的依賴。
    - 這也修復了 `AsyncImagePainter` 在 Paparazzi 和 Roborazzi 螢幕截圖測試中無法同步執行 `ImageRequest` 的情況。
- 新增對格式為 `data:[<mediatype>][;base64],<data>` 的 [data URI](https://www.ietf.org/rfc/rfc2397.txt) 支援。
- 新增 `AnimatedImageDecoder.ENCODED_LOOP_COUNT`，以支援使用 GIF 元資料中編碼的重複播放次數。
- 在 `NetworkRequest` 中新增 `Extras` 以支援自訂擴充。
- 新增 `DiskCache.Builder.cleanupCoroutineContext` 並棄用 `DiskCache.Builder.cleanupDispatcher`。
- 新增 `ImageLoader.Builder.imageDecoderEnabled`，以支援在 API 29 及以上版本中選擇性停用 `android.graphics.ImageDecoder`。
- 若 `ImageRequest` 的資料型別未註冊對應的 `Keyer`，則記錄一條警告。
- 將 `CrossfadePainter` 設為公開 API。
- 在所有多平台目標上支援 `Transformation`。
- 在 `CacheControlCacheStrategy` 中支援將 0 作為 `Expires` 標頭值。
- 修復當 `ContentScale` 在 `None` 與其他值之間切換時，`AsyncImage`/`SubcomposeAsyncImage`/`rememberAsyncImage` 不會發起新 `ImageRequest` 的問題。
- 將 Kotlin 更新至 2.1.10。
    - 注意：若您使用 Kotlin Native，由於 [LLVM 更新](https://kotlinlang.org/docs/whatsnew21.html#llvm-update-from-11-1-0-to-16-0-0) 的緣故，此版本需要使用 Kotlin 2.1.0 或更高版本進行編譯。
- 將 Compose 更新至 1.7.3。
- 將 `androidx.core` 更新至 1.15.0。

## [3.0.4] - 2024 年 11 月 25 日 {id="304-november-25-2024"}

- 修復向量 Drawable 在 Android Studio 預覽中無法算繪的問題。
- 修復尺寸超過 `maxBitmapSize` 的請求可能發生記憶體快取未命中的問題。
- 修復 `FakeImage` 在 Android 上無法算繪的問題。
- 修復當請求的 `Transformation` 發生變更時，若搭配 `AsyncImage`/`rememberAsyncImagePainter`/`SubcomposeAsyncImage` 使用，不會重新發起新圖片請求的問題。
- 修復 `ScaleDrawable` 與 `CrossfadeDrawable` 未遵循色調 (Tint) 狀態的問題。
- 允許 `ImageDecoder` 解碼不完整的圖片來源。此行為與 `BitmapFactory` 一致。
- 修復解碼後未呼叫 `Bitmap.prepareToDraw()` 的問題。
- `SvgDecoder` 對於非點陣化圖片不應傳回 `isSampled = true`。
- 若在 Compose 中無法取得即時主分派器 (Immediate Main Dispatcher)，則回退至 `Dispatchers.Unconfined`。此設定僅用於預覽與測試環境。
- 將 Ktor 2 更新至 `2.3.13`。

## [3.0.3] - 2024 年 11 月 14 日 {id="303-november-14-2024"}

- 修復根據 `ImageView` 的 `ScaleType` 設定 `ImageRequest.scale` 的問題。
- 修復在刪除檔案後，`DiskCache` 未能追蹤項目移除的邊緣情況。
- 在記錄錯誤時將 Throwable 傳遞給 `Logger`。
- 不再將 `kotlin-stdlib-jdk7` 與 `kotlin-stdlib-jdk8` 替換為 `kotlin-stdlib`。

## [3.0.2] - 2024 年 11 月 9 日 {id="302-november-9-2024"}

- 修復在 Android 上使用自訂 `CacheStrategy` 叫用 `OkHttpNetworkFetcherFactory` 時發生當機的問題。
- 修復 `CacheControlCacheStrategy` 計算快取項目存活時間不正確的問題。
- 修復在 API >= 28 上，僅當 `ImageRequest.bitmapConfig` 為 `ARGB_8888` 或 `HARDWARE` 時才會遵循該設定的問題。

## [3.0.1] - 2024 年 11 月 7 日 {id="301-november-7-2024"}

- 修復使用由硬體點陣圖支援的 `BitmapImage` 呼叫 `Image.toBitmap` 時發生當機的問題。
- 修復 `AsyncImageModelEqualityDelegate.Default` 對非 `ImageRequest` 模型進行相等性比對不正確的問題。

## [3.0.0] - 2024 年 11 月 4 日 {id="300-november-4-2024"}

Coil 3.0.0 是 Coil 的下一個主要版本，全面支援 [Compose Multiplatform](https://www.jetbrains.com/compose-multiplatform/)。

[如需了解 3.0.0 的完整改進清單與重要變更，請查看升級指南](https://coil-kt.github.io/coil/upgrading_to_coil3/)。

自 `3.0.0-rc02` 以來的變更：

- 移除剩餘已棄用的方法。

## [3.0.0-rc02] - 2024 年 10 月 28 日 {id="300-rc02-october-28-2024"}

[如需了解 3.x 的完整改進清單與重要變更，請查看升級指南](https://coil-kt.github.io/coil/upgrading_to_coil3/)。自 `3.0.0-rc01` 以來的變更：

- 新增 `BlackholeDecoder`。這簡化了[僅限磁碟快取的預先載入](https://coil-kt.github.io/coil/faq/#how-do-i-preload-an-image)。
- 為 `ConstraintsSizeResolver` 與 `DrawScopeSizeResolver` 新增 `remember` 函式。
- 移除 `AsyncImage` 中的 `EqualityDelegate` 參數。改為透過 `LocalAsyncImageModelEqualityDelegate` 進行設定。
- 修復當父層 Composable 使用 `IntrinsicSize` 時，`AsyncImage` 無法算繪的問題。
- 修復當 `AsyncImagePainter` 沒有子繪圖器時，`AsyncImage` 會填滿可用約束的問題。
- 修復因 `EqualityDelegate` 被忽略而觀察其狀態時，`rememberAsyncImagePainter` 發生無限重組的問題。
- 修復包含特殊字元的 `File`/`Path` 路徑剖析問題。
- 修復在 `VideoFrameDecoder` 中使用自訂 `FileSystem` 實作的問題。
- 將 Ktor 更新至 `3.0.0`。
- 將 `androidx.annotation` 更新至 `1.9.0`。

## [3.0.0-rc01] - 2024 年 10 月 8 日 {id="300-rc01-october-8-2024"}

[如需了解 3.x 的完整改進清單與重要變更，請查看升級指南](https://coil-kt.github.io/coil/upgrading_to_coil3/)。自 `3.0.0-alpha10` 以來的變更：

- **破壞性變更**：預設停用 `addLastModifiedToFileCacheKey`，並允許針對每個請求進行設定。可透過相同的旗標重新啟用此行為。
- **新增**：推出全新的 `coil-network-cache-control` 構件，實作對 [`Cache-Control` 標頭](https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Cache-Control) 的支援。
- **新增**：為 `SvgDecoder.Factory` 新增 `scaleToDensity` 屬性。此屬性可確保具有固有尺寸的 SVG 會乘上裝置的密度（僅在 Android 上支援）。
- 將 `ExifOrientationPolicy` 重新命名為 `ExifOrientationStrategy`。
- 在取得時從 `MemoryCache` 中移除不可共用的圖片。
- 將 `ConstraintsSizeResolver` 設為公開。
- 穩定 `setSingletonImageLoaderFactory`。
- 在 `coil-network-ktor3` 中還原最佳化的 JVM I/O 函式。
- 將 `pdf` 新增至 MIME 類型清單。
- 將編譯 SDK 更新至 35。
- 將 Kotlin 更新至 2.0.20。
- 將 Okio 更新至 3.9.1。

## [3.0.0-alpha10] - 2024 年 8 月 7 日 {id="300-alpha10-august-7-2024"}

- **破壞性變更**：以 `NetworkFetcher` 的 `ConnectivityChecker` 介面取代 `ImageLoader.Builder.networkObserverEnabled`。
    - 若要停用網路觀察程式，請將 `ConnectivityChecker.ONLINE` 傳入 `KtorNetworkFetcherFactory`/`OkHttpNetworkFetcherFactory` 的建構函式中。
- **新增**：支援在所有平台上載入 [Compose Multiplatform 資源](https://www.jetbrains.com/help/kotlin-multiplatform-dev/compose-images-resources.html)。若要載入資源，請使用 `Res.getUri`：

```kotlin
AsyncImage(
    model = Res.getUri("drawable/image.jpg"),
    contentDescription = null,
)
```

- 為 `ImageLoader` 與 `ImageRequest` 新增 `maxBitmapSize` 屬性。
    - 此屬性預設為 4096x4096，為已配置點陣圖的尺寸提供了安全的上限。這有助於避免因意外使用 `Size.ORIGINAL` 載入超大圖片而導致記憶體不足 (OOM) 例外。
- 將 `ExifOrientationPolicy` 轉換為介面，以支援自訂策略。
- 修復 `Uri` 對 Windows 檔案路徑的處理。
- 從 `Image` API 中移除 `@ExperimentalCoilApi`。
- 將 Kotlin 更新至 2.0.10。

## [3.0.0-alpha09] - 2024 年 7 月 23 日 {id="300-alpha09-july-23-2024"}

- **破壞性變更**：將 `io.coil-kt.coil3:coil-network-ktor` 構件重新命名為依賴 Ktor 2.x 的 `io.coil-kt.coil3:coil-network-ktor2`。此外，推出依賴 Ktor 3.x 的 `io.coil-kt.coil3:coil-network-ktor3`。`wasmJs` 支援僅在 Ktor 3.x 中提供。
- **新增**：新增 `AsyncImagePainter.restart()` 以手動重啟圖片請求。
- 從 `NetworkClient` 及相關類別中移除 `@ExperimentalCoilApi`。
- 最佳化 `ImageRequest` 以避免不必要的 `Extras` 與 `Map` 記憶體配置。

## [2.7.0] - 2024 年 7 月 17 日 {id="270-july-17-2024"}

- 微幅最佳化內部協同程式的使用，提升 `ImageLoader.execute`、`AsyncImage`、`SubcomposeAsyncImage` 與 `rememberAsyncImagePainter` 的效能。([#2205](https://github.com/coil-kt/coil/pull/2205))
- 修復分塊回應 (Chunked Responses) 重複發起網路呼叫的問題。([#2363](https://github.com/coil-kt/coil/pull/2363))
- 將 Kotlin 更新至 2.0.0。
- 將 Compose UI 更新至 1.6.8。
- 將 Okio 更新至 3.9.0。

## [3.0.0-alpha08] - 2024 年 7 月 8 日 {id="300-alpha08-july-8-2024"}

- **破壞性變更**：將 `ImageRequest` 與 `ImageLoader` 的 `dispatcher` 方法重新命名為 `coroutineContext`。例如，`ImageRequest.Builder.dispatcher` 現為 `ImageRequest.Builder.coroutineContext`。重新命名是因為該方法現在可接受任何 `CoroutineContext`，不再硬性要求 `Dispatcher`。
- 修復：修復因競爭條件可能發生的 `IllegalStateException: Reading a state that was created after the snapshot was taken or in a snapshot that has not yet been applied`。
    - 注意：此變更重新引入了對 `Dispatchers.Main.immediate` 的軟相依性。因此在 JVM 上應重新加入對 [`kotlinx-coroutines-swing`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-swing/) 的相依性。若未匯入，`ImageRequest` 將無法立即分派，在設定 `ImageRequest.placeholder` 或從記憶體快取解析時會延遲一個訊框 (Frame)。

## [3.0.0-alpha07] - 2024 年 6 月 26 日 {id="300-alpha07-june-26-2024"}

- **破壞性變更**：`AsyncImagePainter` 預設不再等待 `onDraw`，而是改用 `Size.ORIGINAL`。
    - 此修正解決了[與 Roborazzi/Paparazzi 的相容性問題](https://github.com/coil-kt/coil/issues/1910)，整體提升了測試的可靠性。
    - 若要還原為等待 `onDraw` 的行為，請將 `DrawScopeSizeResolver` 設定為您的 `ImageRequest.sizeResolver`。
- **破壞性變更**：重構多平台 `Image` API。值得注意的是，`asCoilImage` 已重新命名為 `asImage`。
- **破壞性變更**：`AsyncImagePainter.state` 已變更為 `StateFlow<AsyncImagePainter.State>`。請使用 `collectAsState` 觀察其值。此變更提升了效能。
- **破壞性變更**：`AsyncImagePainter.imageLoader` 與 `AsyncImagePainter.request` 已合併為 `StateFlow<AsyncImagePainter.Inputs>`。請使用 `collectAsState` 觀察其值。此變更提升了效能。
- **破壞性變更**：移除對 `android.resource://example.package.name/drawable/image` URI 的支援，因為這會阻礙資源壓縮最佳化。
    - 若您仍需要該功能，可以[手動將 `ResourceUriMapper` 包含在您的組件登錄表 (Component Registry) 中](https://github.com/coil-kt/coil/blob/main/coil-core/src/androidInstrumentedTest/kotlin/coil3/map/ResourceUriMapper.kt)。
- **新增**：推出 `AsyncImagePreviewHandler` 以支援控制 `AsyncImagePainter` 的預覽算繪行為。
    - 使用 `LocalAsyncImagePreviewHandler` 覆寫預覽行為。
    - 作為此變更及其他 `coil-compose` 改進的一部分，`AsyncImagePainter` 現在預設會嘗試執行 `ImageRequest`，而非預設顯示 `ImageRequest.placeholder`。在預覽環境中，[使用網路或檔案的請求預期會失敗](https://developer.android.com/develop/ui/compose/tooling/previews#preview-limitations)，但 Android 資源應該可以正常運作。
- **新增**：支援依影格索引 (Frame Index) 擷取影片畫面。([#2183](https://github.com/coil-kt/coil/pull/2183))
- **新增**：支援將 `CoroutineContext` 傳遞給任何 `CoroutineDispatcher` 方法。([#2241](https://github.com/coil-kt/coil/pull/2241))。
- **新增**：在 JS 和 WASM JS 上支援弱引用記憶體快取。
- 在 Compose 中不再分派至 `Dispatchers.Main.immediate`。連帶地，在 JVM 上不再需要匯入 [`kotlinx-coroutines-swing`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-swing/)。
- 在 Compose 中不再呼叫 `async` 也不再建立 Disposable 物件以提升效能（感謝 @mlykotom！）。([#2205](https://github.com/coil-kt/coil/pull/2205))
- 修復將全域 `ImageLoader` Extras 傳遞給 `Options` 的問題。([#2223](https://github.com/coil-kt/coil/pull/2223))
- 修復 `crossfade(false)` 在非 Android 目標上無法運作的問題。
- 修復 VP8X 功能旗標的位元組偏移量 ([#2199](https://github.com/coil-kt/coil/pull/2199))。
- 將非 Android 目標上的 `SvgDecoder` 改為算繪至點陣圖，而非在繪製時才算繪圖片。這提升了效能。
    - 可使用 `SvgDecoder(renderToBitmap)` 控制此行為。
- 將 `ScaleDrawable` 從 `coil-gif` 移至 `coil-core`。
- 將 Kotlin 更新至 2.0.0。
- 將 Compose 更新至 1.6.11。
- 將 Okio 更新至 3.9.0。
- 將 Skiko 更新至 0.8.4。
- [如需了解 3.x 重要變更的完整清單，請查看升級指南。](https://coil-kt.github.io/coil/upgrading_to_coil3/)

## [3.0.0-alpha06] - 2024 年 2 月 29 日 {id="300-alpha06-february-29-2024"}

- 將 Skiko 降級至 0.7.93。
- [如需了解 3.x 重要變更的完整清單，請查看升級指南。](https://coil-kt.github.io/coil/upgrading_to_coil3/)

## [3.0.0-alpha05] - 2024 年 2 月 28 日 {id="300-alpha05-february-28-2024"}

- **新增**：支援 `wasmJs` 目標。
- 建立 `DrawablePainter` 與 `DrawableImage`，以支援在非 Android 平台上繪製非 `Bitmap` 支援的 `Image`。
    - `Image` API 仍屬實驗性質，在 Alpha 版本之間可能會有變動。
- 更新 `ContentPainterModifier` 以實作 `Modifier.Node`。
- 修復：在背景執行緒上延遲註冊組件回呼與網路觀察程式。這修正了通常會在主執行緒上發生的初始化緩慢問題。
- 修復：修復 `ImageRequest` 未採用 `ImageLoader.Builder.placeholder/error/fallback` 的問題。
- 將 Compose 更新至 1.6.0。
- 將 Coroutines 更新至 1.8.0。
- 將 Okio 更新至 3.8.0。
- 將 Skiko 更新至 0.7.94。
- [如需了解 3.x 重要變更的完整清單，請查看升級指南。](https://coil-kt.github.io/coil/upgrading_to_coil3/)

## [2.6.0] - 2024 年 2 月 23 日 {id="260-february-23-2024"}

- 讓 `rememberAsyncImagePainter`、`AsyncImage` 與 `SubcomposeAsyncImage` 具備[可重新啟動與可略過性 (Restartable and Skippable)](https://developer.android.com/jetpack/compose/performance/stability#functions)。除非 Composable 的其中一個引數發生變更，否則不會進行重組，從而提升效能。
    - 在 `rememberAsyncImagePainter`、`AsyncImage` 與 `SubcomposeAsyncImage` 中新增可選的 `modelEqualityDelegate` 引數，以控制 `model` 是否會觸發重組。
- 更新 `ContentPainterModifier` 以實作 `Modifier.Node`。
- 修復：在背景執行緒上延遲註冊組件回呼與網路觀察程式。這修正了通常會在主執行緒上發生的初始化緩慢問題。
- 修復：若 `ImageRequest.listener` 或 `ImageRequest.target` 發生變更，避免在 `rememberAsyncImagePainter`、`AsyncImage` 與 `SubcomposeAsyncImage` 中重複發起新圖片請求。
- 修復：避免在 `AsyncImagePainter` 中重複觀察圖片請求兩次。
- 將 Kotlin 更新至 1.9.22。
- 將 Compose 更新至 1.6.1。
- 將 Okio 更新至 3.8.0。
- 將 `androidx.collection` 更新至 1.4.0。
- 將 `androidx.lifecycle` 更新至 2.7.0。

## [3.0.0-alpha04] - 2024 年 2 月 1 日 {id="300-alpha04-february-1-2024"}

- **破壞性變更**：從 `OkHttpNetworkFetcherFactory` 與 `KtorNetworkFetcherFactory` 的公開 API 中移除 `Lazy`。
- 在 `OkHttpNetworkFetcherFactory` 中改為公開 `Call.Factory`，而非 `OkHttpClient`。
- 將 `NetworkResponseBody` 轉換為包裝 `ByteString` 的形式。
- 將 Compose 降級至 1.5.12。
- [如需了解重要變更的完整清單，請查看升級指南。](https://coil-kt.github.io/coil/upgrading_to_coil3/)

## [3.0.0-alpha03] - 2024 年 1 月 20 日 {id="300-alpha03-january-20-2024"}

- **破壞性變更**：`coil-network` 已重新命名為 `coil-network-ktor`。此外，新增了依賴 OkHttp 且不需要指定 Ktor 引擎的全新 `coil-network-okhttp` 構件。
    - 根據您匯入的構件，您可以手動使用 `KtorNetworkFetcherFactory` 或 `OkHttpNetworkFetcherFactory` 參照 `Fetcher.Factory`。
- 支援在 Apple 平台上載入 `NSUrl`。
- 為 `AsyncImage` 新增 `clipToBounds` 參數。
- [如需了解重要變更的完整清單，請查看升級指南。](https://coil-kt.github.io/coil/upgrading_to_coil3/)

## [3.0.0-alpha02] - 2024 年 1 月 10 日 {id="300-alpha02-january-10-2024"}

- **破壞性變更**：更新了 `coil-gif`、`coil-network`、`coil-svg` 與 `coil-video` 的套件，使其所有類別分別歸屬於 `coil.gif`、`coil.network`、`coil.svg` 和 `coil.video`。這有助於避免與其他構件發生類別名稱衝突。
- **破壞性變更**：`ImageDecoderDecoder` 已重新命名為 `AnimatedImageDecoder`。
- **新增**：`coil-gif`、`coil-network`、`coil-svg` 與 `coil-video` 的組件現在會自動新增至每個 `ImageLoader` 的 `ComponentRegistry`。
    - 明確來說，與 `3.0.0-alpha01` 不同，**您不需要手動將 `NetworkFetcher.Factory()` 新增至 `ComponentRegistry`**。只需匯入 `io.coil-kt.coil3:coil-network:[version]` 與[一個 Ktor 引擎](https://ktor.io/docs/http-client-engines.html#dependencies)即可載入網路圖片。
    - 手動將這些組件新增至 `ComponentRegistry` 也是安全的。任何手動新增的組件其優先順序皆高於自動新增的組件。
    - 若有需要，可以使用 `ImageLoader.Builder.serviceLoaderEnabled(false)` 停用此行為。
- **新增**：在所有平台上支援 `coil-svg`。在 Android 上由 [AndroidSVG](https://bigbadaboom.github.io/androidsvg/) 支援，在非 Android 平台上由 [SVGDOM](https://api.skia.org/classSkSVGDOM.html) 支援。
- Coil 現已在內部使用 Android 的 [`ImageDecoder`](https://developer.android.com/reference/android/graphics/ImageDecoder) API，在直接從檔案、資源或內容 URI 解碼時具有效能優勢。
- 修復：多個 `coil3.Uri` 剖析問題修復。
- [如需了解重要變更的完整清單，請查看升級指南。](https://coil-kt.github.io/coil/upgrading_to_coil3/)

## [3.0.0-alpha01] - 2023 年 12 月 30 日 {id="300-alpha01-december-30-2023"}

- **新增**：支援 [Compose Multiplatform](https://www.jetbrains.com/lp/compose-multiplatform/)。Coil 現在是一個支援 Android、JVM、iOS、macOS 與 Javascript 的 Kotlin Multiplatform 程式庫。
- Coil 的 Maven 座標已更新為 `io.coil-kt.coil3`，其匯入路徑亦更新為 `coil3`。這讓 Coil 3 可以與 Coil 2 並存運作而不會產生二進位相容性問題。例如，`io.coil-kt:coil:[version]` 現為 `io.coil-kt.coil3:coil:[version]`。
- `coil-base` 與 `coil-compose-base` 構件分別重新命名為 `coil-core` 與 `coil-compose-core`，以符合 Coroutines、Ktor 與 AndroidX 所使用的命名慣例。
- [如需了解重要變更的完整清單，請查看升級指南。](https://coil-kt.github.io/coil/upgrading_to_coil3/)

## [2.5.0] - 2023 年 10 月 30 日 {id="250-october-30-2023"}

- **新增**：新增 `MediaDataSourceFetcher.Factory`，以支援在 `coil-video` 中解碼 `MediaDataSource` 實作。([#1795](https://github.com/coil-kt/coil/pull/1795))
- 將 `SHIFT6m` 裝置新增至硬體點陣圖黑名單中。([#1812](https://github.com/coil-kt/coil/pull/1812))
- 修復：防止繪圖器傳回單邊無邊界限制的尺寸。([#1826](https://github.com/coil-kt/coil/pull/1826))
- 修復：當快取的標頭包含非 ASCII 字元時，在 `304 Not Modified` 後磁碟快取載入失敗的問題。([#1839](https://github.com/coil-kt/coil/pull/1839))
- 修復：`FakeImageEngine` 未更新攔截器鏈請求的問題。([#1905](https://github.com/coil-kt/coil/pull/1905))
- 將編譯 SDK 更新至 34。
- 將 Kotlin 更新至 1.9.10。
- 將 Coroutines 更新至 1.7.3。
- 將 `accompanist-drawablepainter` 更新至 0.32.0。
- 將 `androidx.annotation` 更新至 1.7.0。
- 將 `androidx.compose.foundation` 更新至 1.5.4。
- 將 `androidx.core` 更新至 1.12.0。
- 將 `androidx.exifinterface:exifinterface` 更新至 1.3.6。
- 將 `androidx.lifecycle` 更新至 2.6.2。
- 將 `com.squareup.okhttp3` 更新至 4.12.0。
- 將 `com.squareup.okio` 更新至 3.6.0。

## [2.4.0] - 2023 年 5 月 21 日 {id="240-may-21-2023"}

- 將 `DiskCache` 的 `get`/`edit` 重新命名為 `openSnapshot`/`openEditor`。
- 在 `AsyncImagePainter` 中不再自動將 `ColorDrawable` 轉換為 `ColorPainter`。
- 為簡單的 `AsyncImage` 多載加上 `@NonRestartableComposable` 註解。
- 修復：在 `ImageSource` 中延遲呼叫 `Context.cacheDir`。
- 修復：修復發佈 `coil-bom` 的問題。
- 修復：修復停用硬體點陣圖時一律將點陣圖組態設定為 `ARGB_8888` 的問題。
- 將 Kotlin 更新至 1.8.21。
- 將 Coroutines 更新至 1.7.1。
- 將 `accompanist-drawablepainter` 更新至 0.30.1。
- 將 `androidx.compose.foundation` 更新至 1.4.3。
- 將 `androidx.profileinstaller:profileinstaller` 更新至 1.3.1。
- 將 `com.squareup.okhttp3` 更新至 4.11.0。

## [2.3.0] - 2023 年 3 月 25 日 {id="230-march-25-2023"}

- **新增**：推出全新的 `coil-test` 構件，其中包含 `FakeImageLoaderEngine`。此類別可用於寫死圖片載入器的回應，以確保測試中獲得一致且同步（來自主執行緒）的回應。詳情請參閱[此處](https://coil-kt.github.io/coil/testing)。
- **新增**：為 `coil-base`（`coil` 的子模組）與 `coil-compose-base`（`coil-compose` 的子模組）新增[基準設定檔 (Baseline Profiles)](https://developer.android.com/topic/performance/baselineprofiles/overview)。
    - 這提升了 Coil 的執行階段效能，並根據您在應用程式中如何使用 Coil，應可提供[更好的影格時間表現](https://github.com/coil-kt/coil/tree/main/coil-benchmark/benchmark_output.md)。
- 修復：修復剖析包含編碼資料之 `file://` URI 的問題。[#1601](https://github.com/coil-kt/coil/pull/1601)
- 修復：若傳入不存在的目錄，`DiskCache` 現在可正確計算其大小上限。[#1620](https://github.com/coil-kt/coil/pull/1620)
- 將 `Coil.reset` 設為公開 API。[#1506](https://github.com/coil-kt/coil/pull/1506)
- 啟用 Java 預設方法產生。[#1491](https://github.com/coil-kt/coil/pull/1491)
- 將 Kotlin 更新至 1.8.10。
- 將 `accompanist-drawablepainter` 更新至 0.30.0。
- 將 `androidx.annotation` 更新至 1.6.0。
- 將 `androidx.appcompat:appcompat-resources` 更新至 1.6.1。
- 將 `androidx.compose.foundation` 更新至 1.4.0。
- 將 `androidx.core` 更新至 1.9.0。
- 將 `androidx.exifinterface:exifinterface` 更新至 1.3.6。
- 將 `androidx.lifecycle` 更新至 2.6.1。
- 將 `okio` 更新至 3.3.0。

## [2.2.2] - 2022 年 10 月 1 日 {id="222-october-1-2022"}

- 確保在註冊系統回呼之前，圖片載入器已完全初始化。[#1465](https://github.com/coil-kt/coil/pull/1465)
- 在 API 30+ 上的 `VideoFrameDecoder` 中設定偏好的點陣圖組態以避免色帶 (Banding)。[#1487](https://github.com/coil-kt/coil/pull/1487)
- 修復 `FileUriMapper` 中剖析包含 `#` 的路徑時發生的問題。[#1466](https://github.com/coil-kt/coil/pull/1466)
- 修復從磁碟快取讀取帶有非 ASCII 標頭的回應時發生的問題。[#1468](https://github.com/coil-kt/coil/pull/1468)
- 修復解碼 Asset 子資料夾內部影片時發生的問題。[#1489](https://github.com/coil-kt/coil/pull/1489)
- 將 `androidx.annotation` 更新至 1.5.0。

## [2.2.1] - 2022 年 9 月 8 日 {id="221-september-8-2022"}

- 修復：`RoundedCornersTransformation` 現在能正確縮放 `input` 點陣圖。
- 移除對 `kotlin-parcelize` 外掛程式的相依性。
- 將編譯 SDK 更新至 33。
- 將 `androidx.appcompat:appcompat-resources` 降級至 1.4.2 以暫時解決 [#1423](https://github.com/coil-kt/coil/issues/1423) 的問題。

## [2.2.0] - 2022 年 8 月 16 日 {id="220-august-16-2022"}

- **新增**：在 `coil-video` 中新增 `ImageRequest.videoFramePercent`，以支援依影片時間長度的百分比指定影片畫面。
- **新增**：新增 `ExifOrientationPolicy` 以設定 `BitmapFactoryDecoder` 如何處理 EXIF 方向資料。
- 修復：若傳入包含未定義維度的尺寸，`RoundedCornersTransformation` 不再擲出例外。
- 修復：將 GIF 的影格延遲讀取為兩個無正負號位元組，而非一個有正負號位元組。
- 將 Kotlin 更新至 1.7.10。
- 將 Coroutines 更新至 1.6.4。
- 將 Compose 更新至 1.2.1。
- 將 OkHttp 更新至 4.10.0。
- 將 Okio 更新至 3.2.0。
- 將 `accompanist-drawablepainter` 更新至 0.25.1。
- 將 `androidx.annotation` 更新至 1.4.0。
- 將 `androidx.appcompat:appcompat-resources` 更新至 1.5.0。
- 將 `androidx.core` 更新至 1.8.0。

## [2.1.0] - 2022 年 5 月 17 日 {id="210-may-17-2022"}

- **新增**：支援載入 `ByteArray`。([#1202](https://github.com/coil-kt/coil/pull/1202))
- **新增**：支援使用 `ImageRequest.Builder.css` 為 SVG 設定自訂 CSS 規則。([#1210](https://github.com/coil-kt/coil/pull/1210))
- 修復：將 `GenericViewTarget` 的私有方法轉換為 Protected。([#1273](https://github.com/coil-kt/coil/pull/1273))
- 將編譯 SDK 更新至 32。([#1268](https://github.com/coil-kt/coil/pull/1268))

## [2.0.0] - 2022 年 5 月 10 日 {id="200-may-10-2022"}

Coil 2.0.0 是該程式庫的重要重構版本，包含多項破壞性變更。有關如何升級的資訊，請查看[升級指南](https://coil-kt.github.io/coil/upgrading/)。

- **新增**：在 `coil-compose` 中推出 `AsyncImage`。詳情請查看[說明文件](https://coil-kt.github.io/coil/compose/)。

```kotlin
// 從網路顯示圖片。
AsyncImage(
    model = "https://example.com/image.jpg",
    contentDescription = null,
)

// 從網路顯示圖片，並套用占位符號、圓形裁剪與淡入淡出動畫。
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

- **新增**：推出公開的 `DiskCache` API。
    - 使用 `ImageLoader.Builder.diskCache` 與 `DiskCache.Builder` 設定磁碟快取。
    - 在 Coil 2.0 中不應搭配使用 OkHttp 的 `Cache`。詳情請參閱[此處](https://coil-kt.github.io/coil/upgrading_to_coil2/#disk-cache)。
    - 依然支援 `Cache-Control` 及其他快取標頭——但 `Vary` 標頭除外，因為快取僅檢查 URL 是否相符。此外，僅會快取回應碼在 [200..300) 範圍內的回應。
    - 升級至 2.0 時，現有的磁碟快取將會被清空。
- 最低支援的 API 現已提升為 21。
- `ImageRequest` 的預設 `Scale` 現已改為 `Scale.FIT`。
    - 做出此變更旨在讓 `ImageRequest.scale` 與具有預設 `Scale` 的其他類別保持一致。
    - 帶有 `ImageViewTarget` 的請求仍會自動偵測其 `Scale`。
- 重構圖片管線類別：
    - `Mapper`、`Fetcher` 與 `Decoder` 已經過重構以具備更高彈性。
    - `Fetcher.key` 已替換為全新的 `Keyer` 介面。`Keyer` 會從輸入資料建立快取鍵。
    - 新增 `ImageSource`，允許 `Decoder` 直接使用 Okio 的檔案系統 API 讀取 `File`。
- 重構 Jetpack Compose 整合：
    - `rememberImagePainter` 與 `ImagePainter` 分別重新命名為 `rememberAsyncImagePainter` 與 `AsyncImagePainter`。
    - 棄用 `LocalImageLoader`。詳情請查看棄用訊息。
- 停用產生執行階段的非空值斷言。
    - 若您使用 Java，將 null 作為帶有非 null 註解的引數傳遞給函式時，將不再立即擲出 `NullPointerException`。Kotlin 的編譯期空值安全性可防止此情況發生。
    - 此變更讓程式庫的體積更小。
- `Size` 現在由表示寬度與高度的兩個 `Dimension` 值組成。`Dimension` 可以是正像素值或 `Dimension.Undefined`。詳情請參閱[此處](https://coil-kt.github.io/coil/upgrading/#size-refactor)。
- 從程式庫中移除 `BitmapPool` 與 `PoolableViewTarget`。
- 從程式庫中移除 `VideoFrameFileFetcher` 與 `VideoFrameUriFetcher`。請改用支援所有資料來源的 `VideoFrameDecoder`。
- 從程式庫中移除 [`BlurTransformation`](https://github.com/coil-kt/coil/blob/845f39383f332428077c666e3567b954675ce248/coil-core/src/main/java/coil/transform/BlurTransformation.kt) 與 [`GrayscaleTransformation`](https://github.com/coil-kt/coil/blob/845f39383f332428077c666e3567b954675ce248/coil-core/src/main/java/coil/transform/GrayscaleTransformation.kt)。若您有使用需求，可將其程式碼複製到您的專案中。
- 將 `Transition.transition` 改為非暫停函式，因為已不再需要暫停轉場直到其完成。
- 新增對 `bitmapFactoryMaxParallelism` 的支援，用以限制同時進行的 `BitmapFactory` 操作上限。此值預設為 4，可改善 UI 效能。
- 新增對 `interceptorDispatcher`、`fetcherDispatcher`、`decoderDispatcher` 與 `transformationDispatcher` 的支援。
- 新增 `GenericViewTarget` 以處理通用的 `ViewTarget` 邏輯。
- 將 `ByteBuffer` 新增至預設支援的資料型別中。
- `Disposable` 已經過重構並公開基礎 `ImageRequest` 的工作 (Job)。
- 重構 `MemoryCache` API。
- 若 `ImageRequest.fallback` 為 null，則會在 `Target` 上設定 `ImageRequest.error`。
- `Transformation.key` 替換為 `Transformation.cacheKey`。
- 將 Kotlin 更新至 1.6.10。
- 將 Compose 更新至 1.1.1。
- 將 OkHttp 更新至 4.9.3。
- 將 Okio 更新至 3.0.0。

自 `2.0.0-rc03` 以來的變更：
- 將 `Dimension.Original` 轉換為 `Dimension.Undefined`。
    - 此變更略微改變了非像素維度的語意，以修復尺寸系統中的某些邊緣情況（[範例](https://github.com/coil-kt/coil/issues/1246)）。
- 若 ContentScale 為 None，則以 `Size.ORIGINAL` 載入圖片。
- 修復優先套用 `ImageView.load` 的 Builder 引數而非最後套用的問題。
- 修復在回應未修改時未合併 HTTP 標頭的問題。

## [2.0.0-rc03] - 2022 年 4 月 11 日 {id="200-rc03-april-11-2022"}

- 移除 `ScaleResolver` 介面。
- 將 `Size` 建構函式轉換為函式。
- 將 `Dimension.Pixels` 的 `toString` 改為僅輸出其像素值。
- 防止在 `SystemCallbacks.onTrimMemory` 中發生罕見當機。
- 將 Coroutines 更新至 1.6.1。

## [2.0.0-rc02] - 2022 年 3 月 20 日 {id="200-rc02-march-20-2022"}

- 將 `ImageRequest` 的預設尺寸還原為目前螢幕的尺寸，而非 `Size.ORIGINAL`。
- 修復 `DiskCache.Builder` 被標記為實驗性的問題。僅 `DiskCache` 的方法屬於實驗性。
- 修復將圖片載入到單一維度為 `WRAP_CONTENT` 的 `ImageView` 時，會以原始尺寸載入圖片而非縮放以適應受限維度的問題。
- 從 `MemoryCache.Key`、`MemoryCache.Value` 與 `Parameters.Entry` 中移除組件函式 (Component Functions)。

## [2.0.0-rc01] - 2022 年 3 月 2 日 {id="200-rc01-march-2-2022"}

自 `1.4.0` 以來的重要變更：

- 最低支援的 API 現已提升為 21。
- 重構 Jetpack Compose 整合。
    - `rememberImagePainter` 已重新命名為 `rememberAsyncImagePainter`。
    - 新增對 `AsyncImage` 與 `SubcomposeAsyncImage` 的支援。詳情請查看[說明文件](https://coil-kt.github.io/coil/compose/)。
    - 棄用 `LocalImageLoader`。詳情請查看棄用訊息。
- Coil 2.0 擁有自己的磁碟快取實作，不再依賴 OkHttp 進行磁碟快取。
    - 使用 `ImageLoader.Builder.diskCache` 與 `DiskCache.Builder` 設定磁碟快取。
    - 您**不應**在 Coil 2.0 中使用 OkHttp 的 `Cache`，因為如果在向其寫入時執行緒中斷，快取可能會損毀。
    - 依然支援 `Cache-Control` 及其他快取標頭——但 `Vary` 標頭除外，因為快取僅檢查 URL 是否相符。此外，僅會快取回應碼在 [200..300) 範圍內的回應。
    - 升級至 2.0 時，現有的磁碟快取將會被清空。
- `ImageRequest` 的預設 `Scale` 現已改為 `Scale.FIT`。
    - 做出此變更旨在讓 `ImageRequest.scale` 與具有預設 `Scale` 的其他類別保持一致。
    - 帶有 `ImageViewTarget` 的請求仍會自動偵測其 Scale。
- `ImageRequest` 的預設尺寸現已改為 `Size.ORIGINAL`。
- 重構圖片管線類別：
    - `Mapper`、`Fetcher` 與 `Decoder` 已經過重構以具備更高彈性。
    - `Fetcher.key` 已替換為全新的 `Keyer` 介面。`Keyer` 會從輸入資料建立快取鍵。
    - 新增 `ImageSource`，允許 `Decoder` 直接使用 Okio 的檔案系統 API 讀取 `File`。
- 停用產生執行階段的非空值斷言。
    - 若您使用 Java，將 null 作為帶有非 null 註解的參數傳遞給函式時，將不再立即擲出 `NullPointerException`。Kotlin 的編譯期空值安全性可防止此情況發生。
    - 此變更讓程式庫的體積更小。
- `Size` 現在由表示寬度與高度的兩個 `Dimension` 值組成。`Dimension` 可以是正像素值或 `Dimension.Original`。
- 從程式庫中移除 `BitmapPool` 與 `PoolableViewTarget`。
- 從程式庫中移除 `VideoFrameFileFetcher` 與 `VideoFrameUriFetcher`。請改用支援所有資料來源的 `VideoFrameDecoder`。
- 從程式庫中移除 [`BlurTransformation`](https://github.com/coil-kt/coil/blob/845f39383f332428077c666e3567b954675ce248/coil-core/src/main/java/coil/transform/BlurTransformation.kt) 與 [`GrayscaleTransformation`](https://github.com/coil-kt/coil/blob/845f39383f332428077c666e3567b954675ce248/coil-core/src/main/java/coil/transform/GrayscaleTransformation.kt)。若您有使用需求，可將其程式碼複製到您的專案中。
- 將 `Transition.transition` 改為非暫停函式，因為已不再需要暫停轉場直到其完成。
- 新增對 `bitmapFactoryMaxParallelism` 的支援，用以限制同時進行的 `BitmapFactory` 操作上限。此值預設為 4，可改善 UI 效能。
- 新增對 `interceptorDispatcher`、`fetcherDispatcher`、`decoderDispatcher` 與 `transformationDispatcher` 的支援。
- 新增 `GenericViewTarget` 以處理通用的 `ViewTarget` 邏輯。
- 將 `ByteBuffer` 新增至預設支援的資料型別中。
- `Disposable` 已經過重構並公開基礎 `ImageRequest` 的工作 (Job)。
- 重構 `MemoryCache` API。
- 若 `ImageRequest.fallback` 為 null，則會在 `Target` 上設定 `ImageRequest.error`。
- `Transformation.key` 替換為 `Transformation.cacheKey`。
- 將 Kotlin 更新至 1.6.10。
- 將 Compose 更新至 1.1.1。
- 將 OkHttp 更新至 4.9.3。
- 將 Okio 更新至 3.0.0。

自 `2.0.0-alpha09` 以來的變更：

- 移除 `-Xjvm-default=all` 編譯器旗標。
- 修復同時執行多個帶有 must-revalidate/e-tag 的請求時，圖片載入失敗的問題。
- 修復當 `<svg` 標籤後有換行字元時，`DecodeUtils.isSvg` 傳回 false 的問題。
- 讓 `LocalImageLoader.provides` 的棄用訊息更加明確。
- 將 Compose 更新至 1.1.1。
- 將 `accompanist-drawablepainter` 更新至 0.23.1。

## [2.0.0-alpha09] - 2022 年 2 月 16 日 {id="200-alpha09-february-16-2022"}

- 修復 `AsyncImage` 產生無效約束的問題。([#1134](https://github.com/coil-kt/coil/pull/1134))
- 為 `AsyncImagePainter` 新增 `ContentScale` 引數。([#1144](https://github.com/coil-kt/coil/pull/1144))
    - 此引數應設定為與 `Image` 上設定的相同值，以確保圖片能以正確的尺寸載入。
- 新增 `ScaleResolver` 以支援延遲解析 `ImageRequest` 的 `Scale`。([#1134](https://github.com/coil-kt/coil/pull/1134))
    - `ImageRequest.scale` 應替換為 `ImageRequest.scaleResolver.scale()`。
- 將 Compose 更新至 1.1.0。
- 將 `accompanist-drawablepainter` 更新至 0.23.0。
- 將 `androidx.lifecycle` 更新至 2.4.1。

## [2.0.0-alpha08] - 2022 年 2 月 7 日 {id="200-alpha08-february-7-2022"}

- 更新 `DiskCache` 與 `ImageSource` 以使用 Okio 的 `FileSystem` API。([#1115](https://github.com/coil-kt/coil/pull/1115))

## [2.0.0-alpha07] - 2022 年 1 月 30 日 {id="200-alpha07-january-30-2022"}

- 大幅改善 `AsyncImage` 效能，並將 `AsyncImage` 拆分為 `AsyncImage` 與 `SubcomposeAsyncImage`。([#1048](https://github.com/coil-kt/coil/pull/1048))
    - `SubcomposeAsyncImage` 提供 `loading`/`success`/`error`/`content` 插槽 (Slot) API，並使用效能較低的子組合 (Subcomposition)。
    - `AsyncImage` 提供 `placeholder`/`error`/`fallback` 引數以覆寫載入時或請求失敗時繪製的 `Painter`。`AsyncImage` 不使用子組合，效能遠優於 `SubcomposeAsyncImage`。
    - 從 `SubcomposeAsyncImage.content` 中移除 `AsyncImagePainter.State` 引數。如有需要請使用 `painter.state`。
    - 為 `AsyncImage` 與 `SubcomposeAsyncImage` 兩者新增 `onLoading`/`onSuccess`/`onError` 回呼。
- 棄用 `LocalImageLoader`。([#1101](https://github.com/coil-kt/coil/pull/1101))
- 新增對 `ImageRequest.tags` 的支援。([#1066](https://github.com/coil-kt/coil/pull/1066))
- 將 `DecodeUtils` 中的 `isGif`、`isWebP`、`isAnimatedWebP`、`isHeif` 與 `isAnimatedHeif` 移入 coil-gif。將 `isSvg` 新增至 coil-svg。([#1117](https://github.com/coil-kt/coil/pull/1117))
- 將 `FetchResult` 與 `DecodeResult` 轉換為非資料類別 (Non-data Classes)。([#1114](https://github.com/coil-kt/coil/pull/1114))
- 移除未使用的 `DiskCache.Builder` Context 引數。([#1099](https://github.com/coil-kt/coil/pull/1099))
- 修復具有原始尺寸的點陣圖資源縮放問題。([#1072](https://github.com/coil-kt/coil/pull/1072))
- 修復在 `ImageDecoderDecoder` 中關閉 `ImageDecoder` 失敗的問題。([#1109](https://github.com/coil-kt/coil/pull/1109))
- 修復將 Drawable 轉換為點陣圖時縮放不正確的問題。([#1084](https://github.com/coil-kt/coil/pull/1084))
- 將 Compose 更新至 1.1.0-rc03。
- 將 `accompanist-drawablepainter` 更新至 0.22.1-rc。
- 將 `androidx.appcompat:appcompat-resources` 更新至 1.4.1。

## [2.0.0-alpha06] - 2021 年 12 月 24 日 {id="200-alpha06-december-24-2021"}

- 新增 `ImageSource.Metadata` 以支援從 Asset、Resource 及內容 URI 解碼，無需緩衝或產生暫存檔案。([#1060](https://github.com/coil-kt/coil/pull/1060))
- 延遲執行圖片請求，直到 `AsyncImage` 具有大於零的約束條件。([#1028](https://github.com/coil-kt/coil/pull/1028))
- 修復若同時設定了 `loading`、`success` 與 `error` 時，`AsyncImage` 仍使用 `DefaultContent` 的問題。([#1026](https://github.com/coil-kt/coil/pull/1026))
- 使用 AndroidX 的 `LruCache` 取代平台的 `LruCache`。([#1047](https://github.com/coil-kt/coil/pull/1047))
- 將 Kotlin 更新至 1.6.10。
- 將 Coroutines 更新至 1.6.0。
- 將 Compose 更新至 1.1.0-rc01。
- 將 `accompanist-drawablepainter` 更新至 0.22.0-rc。
- 將 `androidx.collection` 更新至 1.2.0。

## [2.0.0-alpha05] - 2021 年 11 月 28 日 {id="200-alpha05-november-28-2021"}

- **重要**：重構 `Size` 以支援任一維度使用圖片的原始尺寸。
    - `Size` 現在由表示寬度與高度的兩個 `Dimension` 值組成。`Dimension` 可以是正像素值或 `Dimension.Original`。
    - 做出此變更是為了在其中一個維度為固定像素值時，能更好地支援未綁定邊界的寬高值（例如 `wrap_content`、`Constraints.Infinity`）。
- 修復：支援 `AsyncImage` 的檢查模式（預覽）。
- 修復：若 `imageLoader.memoryCache` 為 null，`SuccessResult.memoryCacheKey` 應一律為 `null`。
- 將 `ImageLoader`、`SizeResolver` 與 `ViewSizeResolver` 類似建構函式的 `invoke` 函式轉換為頂層函式。
- 將 `CrossfadeDrawable` 的起始與結束 Drawable 設為公開 API。
- 突變 (Mutate) `ImageLoader` 的占位符號/錯誤/備援 Drawable。
- 為 `SuccessResult` 的建構函式新增預設引數。
- 改為依賴 `androidx.collection` 而非 `androidx.collection-ktx`。
- 將 OkHttp 更新至 4.9.3。

## [2.0.0-alpha04] - 2021 年 11 月 22 日 {id="200-alpha04-november-22-2021"}

- **新增**：在 `coil-compose` 中新增 `AsyncImage`。
    - `AsyncImage` 是一個非同步執行 `ImageRequest` 並算繪結果的 Composable。
    - **`AsyncImage` 旨在多數使用案例中取代 `rememberImagePainter`。**
    - 其 API 尚未定案，在 2.0 正式發佈前可能會有變動。
    - 它具有與 `Image` 類似的 API，並支援相同的引數：`Alignment`、`ContentScale`、`alpha`、`ColorFilter` 與 `FilterQuality`。
    - 支援使用 `content`、`loading`、`success` 與 `error` 引數覆寫各個 `AsyncImagePainter` 狀態繪製的內容。
    - 修復了 `rememberImagePainter` 在解析圖片尺寸與縮放方面存在的多項設計缺陷。
    - 使用範例：

```kotlin
// 僅繪製圖片。
AsyncImage(
    model = "https://example.com/image.jpg",
    contentDescription = null, // 請盡量避免傳入 `null`，建議設定為在地化字串。
)

// 繪製圖片並套用圓形裁剪、淡入淡出動畫，同時覆寫 `loading` 狀態。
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

// 繪製圖片並套用圓形裁剪、淡入淡出動畫，同時覆寫所有狀態。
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
        AsyncImageContent() // 繪製圖片。
    }
}
```

- **重要**：將 `ImagePainter` 重新命名為 `AsyncImagePainter`，並將 `rememberImagePainter` 重新命名為 `rememberAsyncImagePainter`。
    - 不再支援 `ExecuteCallback`。若要讓 `AsyncImagePainter` 跳過等待 `onDraw` 呼叫，請改為設定 `ImageRequest.size(OriginalSize)`（或指定任意尺寸）。
    - 為 `rememberAsyncImagePainter` 新增可選的 `FilterQuality` 引數。
- 在 `DiskCache` 中使用協同程式執行清理操作，並新增 `DiskCache.Builder.cleanupDispatcher`。
- 修復使用 `ImageLoader.Builder.placeholder` 設定占位符號時的 Compose 預覽。
- 為 `LocalImageLoader.current` 標註 `@ReadOnlyComposable` 以產生更高效的程式碼。
- 將 Compose 更新至 1.1.0-beta03，並改為依賴 `compose.foundation` 而非 `compose.ui`。
- 將 `androidx.appcompat-resources` 更新至 1.4.0。

## [2.0.0-alpha03] - 2021 年 11 月 12 日 {id="200-alpha03-november-12-2021"}

- 新增在 Android 29+ 上載入音樂縮圖的功能。([#967](https://github.com/coil-kt/coil/pull/967))
- 修復：使用 `context.resources` 載入目前套件的資源。([#968](https://github.com/coil-kt/coil/pull/968))
- 修復：`clear` -> `dispose` 的替換運算式。([#970](https://github.com/coil-kt/coil/pull/970))
- 將 Compose 更新至 1.0.5。
- 將 `accompanist-drawablepainter` 更新至 0.20.2。
- 將 Okio 更新至 3.0.0。
- 將 `androidx.annotation` 更新至 1.3.0。
- 將 `androidx.core` 更新至 1.7.0。
- 將 `androidx.lifecycle` 更新至 2.4.0。
    - 移除對 `lifecycle-common-java8` 的相依性，因其已合併入 `lifecycle-common`。

## [2.0.0-alpha02] - 2021 年 10 月 24 日 {id="200-alpha02-october-24-2021"}

- 新增全新的 `coil-bom` 構件，其中包含 [BOM (Bill of Materials)](https://docs.gradle.org/7.2/userguide/platforms.html#sub:bom_import)。
    - 匯入 `coil-bom` 讓您可以依賴其他 Coil 構件而無需指定版本。
- 修復在使用 `ExecuteCallback.Immediate` 時圖片載入失敗的問題。
- 將 Okio 更新至 3.0.0-alpha.11。
    - 這同時解決了與 Okio 3.0.0-alpha.11 的相容性問題。
- 將 Kotlin 更新至 1.5.31。
- 將 Compose 更新至 1.0.4。

## [2.0.0-alpha01] - 2021 年 10 月 11 日 {id="200-alpha01-october-11-2021"}

Coil 2.0.0 是該程式庫的下一個重大反覆運算版本，具有新功能、效能改進、API 改進以及多項錯誤修復。在 2.0.0 正式版發佈之前，此版本與未來的 Alpha 版本之間可能存在二進位/原始碼不相容的情況。

- **重要**：最低支援的 API 現已提升為 21。
- **重要**：啟用 `-Xjvm-default=all`。
    - 這會產生 Java 8 預設方法，而非使用 Kotlin 預設的介面方法支援。詳情請參閱[此部落格文章](https://blog.jetbrains.com/kotlin/2020/07/kotlin-1-4-m3-generating-default-methods-in-interfaces/)。
    - **您也需要在組建檔案中新增 `-Xjvm-default=all` 或 `-Xjvm-default=all-compatibility`。** 操作方法請參閱[此處](https://coil-kt.github.io/coil/faq/#how-do-i-target-java-8)。
- **重要**：Coil 現已擁有自己的磁碟快取實作，不再依賴 OkHttp 進行磁碟快取。
    - 做出此變更是為了：
        - 更好地支援在解碼圖片時中斷執行緒。這在圖片請求連續快速啟動與停止時能提升效能。
        - 支援公開由 `File` 支援的 `ImageSource`。當 Android API 需要 `File` 來進行解碼（例如 `MediaMetadataRetriever`）時，可避免不必要的複製操作。
        - 支援直接讀寫磁碟快取檔案。
    - 使用 `ImageLoader.Builder.diskCache` 與 `DiskCache.Builder` 設定磁碟快取。
    - 您**不應**在 Coil 2.0 中使用 OkHttp 的 `Cache`，因為如果在寫入快取時被中斷，快取可能會損毀。
    - 依然支援 `Cache-Control` 及其他快取標頭——但 `Vary` 標頭除外，因為快取僅檢查 URL 是否相符。此外，僅會快取回應碼在 [200..300) 範圍內的回應。
    - 快取標頭的支援可透過 `ImageLoader.Builder.respectCacheHeaders` 啟用或停用。
    - 升級至 2.0 時，現有的磁碟快取將會被清空並重建。
- **重要**：`ImageRequest` 的預設 `Scale` 現已改為 `Scale.FIT`。
    - 做出此變更是為了讓 `ImageRequest.scale` 與具有預設 `Scale` 的其他類別保持一致。
    - 帶有 `ImageViewTarget` 的請求仍會自動偵測其 Scale。
- 圖片管線類別的重要變更：
    - `Mapper`、`Fetcher` 與 `Decoder` 已經過重構以具備更高彈性。
    - `Fetcher.key` 已替換為全新的 `Keyer` 介面。`Keyer` 會從輸入資料建立快取鍵。
    - 新增 `ImageSource`，允許 `Decoder` 直接解碼 `File`。
- 從程式庫中移除 `BitmapPool` 與 `PoolableViewTarget`。移除點陣圖池化 (Bitmap Pooling) 的原因如下：
    - 在 API <= 23 上最為有效，但隨著 Android 新版本的推出，其效果已大幅降低。
    - 移除點陣圖池化可讓 Coil 使用不可變點陣圖，這具有效能優勢。
    - 管理點陣圖池會帶來執行階段開銷。
    - 點陣圖池化會對 Coil 的 API 產生設計限制，因為它需要追蹤點陣圖是否符合池化資格。移除點陣圖池化讓 Coil 可以在更多地方公開結果 `Drawable`（例如 `Listener`、`Disposable`）。此外，這也代表 Coil 不必強制清除 `ImageView`，避免造成潛在的[問題](https://github.com/coil-kt/coil/issues/650)。
    - 點陣圖池化[容易出錯](https://github.com/coil-kt/coil/issues/546)。配置新的點陣圖比嘗試重複使用可能仍在使用的點陣圖要安全得多。
- 重構 `MemoryCache` 以提高彈性。
- 停用產生執行階段的非空值斷言。
    - 若您使用 Java，將 null 作為帶有非 null 註解的參數傳遞給函式時，將不再立即擲出 `NullPointerException`。若您使用 Kotlin，基本上沒有任何改變。
    - 此變更讓程式庫的體積更小。
- 從程式庫中移除 `VideoFrameFileFetcher` 與 `VideoFrameUriFetcher`。請改用支援所有資料來源的 `VideoFrameDecoder`。
- 新增對 `bitmapFactoryMaxParallelism` 的支援，用以限制同時進行的 `BitmapFactory` 操作上限。此值預設為 4，可改善 UI 效能。
- 新增對 `interceptorDispatcher`、`fetcherDispatcher`、`decoderDispatcher` 與 `transformationDispatcher` 的支援。
- `Disposable` 已經過重構並公開基礎 `ImageRequest` 的工作 (Job)。
- 將 `Transition.transition` 改為非暫停函式，因為已不再需要暫停轉場直到其完成。
- 新增 `GenericViewTarget` 以處理通用的 `ViewTarget` 邏輯。
- 從程式庫中移除 [`BlurTransformation`](https://github.com/coil-kt/coil/blob/845f39383f332428077c666e3567b954675ce248/coil-core/src/main/java/coil/transform/BlurTransformation.kt) 與 [`GrayscaleTransformation`](https://github.com/coil-kt/coil/blob/845f39383f332428077c666e3567b954675ce248/coil-core/src/main/java/coil/transform/GrayscaleTransformation.kt)。
    - 若您有使用需求，可將其程式碼複製到您的專案中。
- 若 `ImageRequest.fallback` 為 null，則會在 `Target` 上設定 `ImageRequest.error`。
- `Transformation.key` 替換為 `Transformation.cacheKey`。
- `ImageRequest.Listener` 分別在 `onSuccess` 與 `onError` 中傳回 `SuccessResult`/`ErrorResult`。
- 將 `ByteBuffer` 新增至預設支援的資料型別中。
- 從多個類別中移除 `toString` 實作。
- 將 OkHttp 更新至 4.9.2。
- 將 Okio 更新至 3.0.0-alpha.10。

## [1.4.0] - 2021 年 10 月 6 日 {id="140-october-6-2021"}

- **新增**：在 `ImagePainter.State.Success` 與 `ImagePainter.State.Error` 中新增 `ImageResult`。([#887](https://github.com/coil-kt/coil/pull/887))
    - 這對 `ImagePainter.State.Success` 與 `ImagePainter.State.Error` 的簽章是一項二進位不相容的變更，但這些 API 原先就標記為實驗性。
- 僅在 `View.isShown` 為 `true` 時才執行 `CrossfadeTransition`。先前僅會檢查 `View.isVisible`。([#898](https://github.com/coil-kt/coil/pull/898))
- 修復由於四捨五入問題，當縮放倍率略小於 1 時可能發生記憶體快取未命中的問題。([#899](https://github.com/coil-kt/coil/pull/899))
- 將非內嵌的 `ComponentRegistry` 方法設為公開。([#925](https://github.com/coil-kt/coil/pull/925))
- 改為依賴 `accompanist-drawablepainter` 並移除 Coil 自訂的 `DrawablePainter` 實作。([#845](https://github.com/coil-kt/coil/pull/845))
- 移除某個 Java 8 方法的使用，以防範脫糖 (Desugaring) 問題。([#924](https://github.com/coil-kt/coil/pull/924))
- 將 `ImagePainter.ExecuteCallback` 提升為穩定 API。([#927](https://github.com/coil-kt/coil/pull/927))
- 將 compileSdk 更新至 31。
- 將 Kotlin 更新至 1.5.30。
- 將 Coroutines 更新至 1.5.2。
- 將 Compose 更新至 1.0.3。

## [1.3.2] - 2021 年 8 月 4 日 {id="132-august-4-2021"}

- `coil-compose` 現已改為依賴 `compose.ui` 而非 `compose.foundation`。
    - `compose.ui` 是較小的相依項目，因為它是 `compose.foundation` 的子集。
- 將 Jetpack Compose 更新至 1.0.1。
- 將 Kotlin 更新至 1.5.21。
- 將 Coroutines 更新至 1.5.1。
- 將 `androidx.exifinterface:exifinterface` 更新至 1.3.3。

## [1.3.1] - 2021 年 7 月 28 日 {id="131-july-28-2021"}

- 將 Jetpack Compose 更新至 `1.0.0`。熱烈祝賀 Compose 團隊推出[正式穩定版](https://android-developers.googleblog.com/2021/07/jetpack-compose-announcement.html)！
- 將 `androidx.appcompat:appcompat-resources` 更新至 1.3.1。

## [1.3.0] - 2021 年 7 月 10 日 {id="130-july-10-2021"}

- **新增**：新增對 [Jetpack Compose](https://developer.android.com/jetpack/compose) 的支援。該功能基於 [Accompanist](https://github.com/google/accompanist/) 的 Coil 整合，但進行了許多變更。詳情請查看[說明文件](https://coil-kt.github.io/coil/compose/)。
- 新增 `allowConversionToBitmap` 以啟用/停用 `Transformation` 的自動點陣圖轉換。([#775](https://github.com/coil-kt/coil/pull/775))
- 在 `ImageDecoderDecoder` 與 `GifDecoder` 中新增 `enforceMinimumFrameDelay`，以支援在 GIF 影格延遲低於閾值時重寫該延遲。([#783](https://github.com/coil-kt/coil/pull/783))
    - 此功能預設為停用，但在未來的版本中將預設為啟用。
- 新增對啟用/停用 `ImageLoader` 內部網路觀察程式的支援。([#741](https://github.com/coil-kt/coil/pull/741))
- 修復 `BitmapFactoryDecoder` 解碼之點陣圖的密度。([#776](https://github.com/coil-kt/coil/pull/776))
- 修復 Licensee 找不到 Coil 授權 URL 的問題。([#774](https://github.com/coil-kt/coil/pull/774))
- 將 `androidx.core:core-ktx` 更新至 1.6.0。

## [1.2.2] - 2021 年 6 月 4 日 {id="122-june-4-2021"}

- 修復將具有共享狀態的 Drawable 轉換為點陣圖時的競爭條件。([#771](https://github.com/coil-kt/coil/pull/771))
- 修復 `ImageLoader.Builder.fallback` 設定的是 `error` Drawable 而非 `fallback` Drawable 的問題。
- 修復 `ResourceUriFetcher` 傳回不正確資料來源的問題。([#770](https://github.com/coil-kt/coil/pull/770))
- 修復在 API 26 與 27 上檢查無可用檔案描述項的記錄檢查。
- 修復平台向量 Drawable 支援的不正確版本檢查。([#751](https://github.com/coil-kt/coil/pull/751))
- 更新 Kotlin (1.5.10)。
- 更新 Coroutines (1.5.0)。
- 將 `androidx.appcompat:appcompat-resources` 更新至 1.3.0。
- 將 `androidx.core:core-ktx` 更新至 1.5.0。

## [1.2.1] - 2021 年 4 月 27 日 {id="121-april-27-2021"}

- 修復 `VideoFrameUriFetcher` 嘗試處理 http/https URI 的問題。([#734](https://github.com/coil-kt/coil/pull/734))

## [1.2.0] - 2021 年 4 月 12 日 {id="120-april-12-2021"}

- **重要**：在 `SvgDecoder` 中使用 SVG 的檢視邊界 (View Bounds) 來計算其外觀比例。([#688](https://github.com/coil-kt/coil/pull/688))
    - 先前 `SvgDecoder` 是使用 SVG 的 `width`/`height` 元素來決定其外觀比例，但這並未正確遵循 SVG 規範。
    - 若要還原為舊有行為，請在建構 `SvgDecoder` 時設定 `useViewBoundsAsIntrinsicSize = false`。
- **新增**：新增 `VideoFrameDecoder` 以支援從任何來源解碼影片畫面。([#689](https://github.com/coil-kt/coil/pull/689))
- **新增**：支援使用來源內容而非僅透過 MIME 類型自動偵測 SVG。([#654](https://github.com/coil-kt/coil/pull/654))
- **新增**：支援使用 `ImageLoader.newBuilder()` 共享資源。([#653](https://github.com/coil-kt/coil/pull/653))
    - 重點在於，這允許在 `ImageLoader` 執行個體之間共享記憶體快取。
- **新增**：新增透過 `AnimatedTransformation` 支援動態圖片轉換。([#659](https://github.com/coil-kt/coil/pull/659))
- **新增**：新增對動態 Drawable 的開始/結束回呼支援。([#676](https://github.com/coil-kt/coil/pull/676))

---

- 修復 HEIF/HEIC 檔案的 EXIF 資料剖析問題。([#664](https://github.com/coil-kt/coil/pull/664))
- 修復在停用點陣圖池化時未使用 `EmptyBitmapPool` 實作的問題。([#638](https://github.com/coil-kt/coil/pull/638))
    - 在未修復前，點陣圖池化雖仍正常停用，但使用的是較重量級的 `BitmapPool` 實作。
- 修復 `MovieDrawable.getOpacity` 會錯誤傳回透明的情況。([#682](https://github.com/coil-kt/coil/pull/682))
- 防範預設暫存目錄不存在的情況。([#683](https://github.com/coil-kt/coil/pull/683))

---

- 使用 JVM IR 後端進行組建。([#670](https://github.com/coil-kt/coil/pull/670))
- 更新 Kotlin (1.4.32)。
- 更新 Coroutines (1.4.3)。
- 更新 OkHttp (3.12.13)。
- 將 `androidx.lifecycle:lifecycle-common-java8` 更新至 2.3.1。

## [1.1.1] - 2021 年 1 月 11 日 {id="111-january-11-2021"}

- 修復由於協同程式被多次恢復執行，導致 `ViewSizeResolver.size` 可能擲出 `IllegalStateException` 的情況。
- 修復若從主執行緒呼叫 `HttpFetcher` 會永遠阻塞的問題。
    - 強制使用 `ImageRequest.dispatcher(Dispatchers.Main.immediate)` 在主執行緒上執行的請求將會失敗並拋出 `NetworkOnMainThreadException`，除非將 `ImageRequest.networkCachePolicy` 設定為 `CachePolicy.DISABLED` 或 `CachePolicy.WRITE_ONLY`。
- 若影片帶有旋轉元資料，則旋轉來自 `VideoFrameFetcher` 的影片畫面。
- 更新 Kotlin (1.4.21)。
- 更新 Coroutines (1.4.2)。
- 更新 Okio (2.10.0)。
- 更新 `androidx.exifinterface:exifinterface` (1.3.2)。

## [1.1.0] - 2020 年 11 月 24 日 {id="110-november-24-2020"}

- **重要**：將 `CENTER` 與 `MATRIX` 的 `ImageView` 縮放類型變更為解析為 `OriginalSize`。([#587](https://github.com/coil-kt/coil/pull/587))
    - 此變更僅在請求未明確指定尺寸時影響隱式尺寸解析演算法。
    - 做出此變更是為了確保圖片請求的視覺結果與 `ImageView.setImageResource`/`ImageView.setImageURI` 保持一致。若要還原為舊有行為，請在建構請求時設定 `ViewSizeResolver`。
- **重要**：若 View 的版面配置參數為 `WRAP_CONTENT`，則從 `ViewSizeResolver` 傳回螢幕顯示尺寸。([#562](https://github.com/coil-kt/coil/pull/562))
    - 先前僅在 View 已完全完成版面配置時才會傳回螢幕尺寸。此變更讓常見行為更一致且直覺。
- 新增控制 Alpha 預乘 (Pre-multiplication) 的功能。([#569](https://github.com/coil-kt/coil/pull/569))
- 在 `CrossfadeDrawable` 中支援優先採用精確的固有尺寸。([#585](https://github.com/coil-kt/coil/pull/585))
- 檢查包含版本在內的完整 GIF 標頭。([#564](https://github.com/coil-kt/coil/pull/564))
- 新增空點陣圖池的實作。([#561](https://github.com/coil-kt/coil/pull/561))
- 將 `EventListener.Factory` 設為函式介面 (Functional Interface)。([#575](https://github.com/coil-kt/coil/pull/575))
- 穩定 `EventListener`。([#574](https://github.com/coil-kt/coil/pull/574))
- 為 `ImageRequest.Builder.placeholderMemoryCacheKey` 新增 `String` 多載。
- 為 `ViewSizeResolver` 建構函式新增 `@JvmOverloads`。
- 修復：在 `CrossfadeDrawable` 中突變 (Mutate) 起始/結束 Drawable。([#572](https://github.com/coil-kt/coil/pull/572))
- 修復：修復 GIF 第二次載入時無法播放的問題。([#577](https://github.com/coil-kt/coil/pull/534))
- 更新 Kotlin (1.4.20) 並遷移至 `kotlin-parcelize` 外掛程式。
- 更新 Coroutines (1.4.1)。

## [1.0.0] - 2020 年 10 月 22 日 {id="100-october-22-2020"}

自 `0.13.0` 以來的變更：
- 新增 `Context.imageLoader` 擴充函式。([#534](https://github.com/coil-kt/coil/pull/534))
- 新增 `ImageLoader.executeBlocking` 擴充函式。([#537](https://github.com/coil-kt/coil/pull/537))
- 單例圖片載入器被替換時，不要關閉 (Shutdown) 先前的載入器。([#533](https://github.com/coil-kt/coil/pull/533))

自 `1.0.0-rc3` 以來的變更：
- 修復：防範 ActivityManager 缺失/無效的情況。([#541](https://github.com/coil-kt/coil/pull/541))
- 修復：允許 OkHttp 快取不成功的回應。([#551](https://github.com/coil-kt/coil/pull/551))
- 將 Kotlin 更新至 1.4.10。
- 將 Okio 更新至 2.9.0。
- 將 `androidx.exifinterface:exifinterface` 更新至 1.3.1。

## [1.0.0-rc3] - 2020 年 9 月 21 日 {id="100-rc3-september-21-2020"}

- 因不穩定性，還原使用 [`-Xjvm-default=all`](https://blog.jetbrains.com/kotlin/2020/07/kotlin-1-4-m3-generating-default-methods-in-interfaces/) 編譯器旗標。
    - **與先前的候選發佈版本相比，這是一項原始碼相容但二進位不相容的變更。**
- 新增 `Context.imageLoader` 擴充函式。([#534](https://github.com/coil-kt/coil/pull/534))
- 新增 `ImageLoader.executeBlocking` 擴充函式。([#537](https://github.com/coil-kt/coil/pull/537))
- 單例圖片載入器被替換時，不要關閉先前的載入器。([#533](https://github.com/coil-kt/coil/pull/533))
- 更新 AndroidX 相依性：
    - `androidx.exifinterface:exifinterface` -> 1.3.0

## [1.0.0-rc2] - 2020 年 9 月 3 日 {id="100-rc2-september-3-2020"}

- **此版本需要 Kotlin 1.4.0 或以上版本。**
- 包含 [0.13.0](#0130-september-3-2020) 中的所有變更。
- 改為依賴基礎 Kotlin `stdlib` 而非 `stdlib-jdk8`。

## [0.13.0] - 2020 年 9 月 3 日 {id="0130-september-3-2020"}

- **重要**：預設在主執行緒上啟動 Interceptor 鏈。([#513](https://github.com/coil-kt/coil/pull/513))
    - 這在很大程度上還原了 `0.11.0` 及更早版本的行為，即在主執行緒上同步檢查記憶體快取。
    - 若要還原為與 `0.12.0` 相同的行為（在 `ImageRequest.dispatcher` 上檢查記憶體快取），請設定 `ImageLoader.Builder.launchInterceptorChainOnMainThread(false)`。
    - 詳情請參閱 [`launchInterceptorChainOnMainThread`](https://coil-kt.github.io/coil/api/coil-core/coil3/-image-loader/-builder/launch-interceptor-chain-on-main-thread/)。

---

- 修復：修復在處於分離狀態的 Fragment 中對 `ViewTarget` 啟動請求時潛在的記憶體洩漏問題。([#518](https://github.com/coil-kt/coil/pull/518))
- 修復：使用 `ImageRequest.context` 載入資源 URI。([#517](https://github.com/coil-kt/coil/pull/517))
- 修復：修復可能導致後續請求未儲存至磁碟快取的競爭條件。([#510](https://github.com/coil-kt/coil/pull/510))
- 修復：在 API 18 上使用 `blockCountLong` 與 `blockSizeLong`。

---

- 將 `ImageLoaderFactory` 設為 Fun 介面。
- 新增 `ImageLoader.Builder.addLastModifiedToFileCacheKey`，可讓您啟用/停用從 `File` 載入圖片時將最後修改時間戳記新增至記憶體快取鍵中的行為。

---

- 將 Kotlin 更新至 1.4.0。
- 將 Coroutines 更新至 1.3.9。
- 將 Okio 更新至 2.8.0。

## [1.0.0-rc1] - 2020 年 8 月 18 日 {id="100-rc1-august-18-2020"}

- **此版本需要 Kotlin 1.4.0 或以上版本。**
- 將 Kotlin 更新至 1.4.0 並啟用 [`-Xjvm-default=all`](https://blog.jetbrains.com/kotlin/2020/07/kotlin-1-4-m3-generating-default-methods-in-interfaces/)。
    - **[請參閱此處](https://coil-kt.github.io/coil/faq/#how-do-i-target-java-8)以了解如何在組建檔案中啟用 `-Xjvm-default=all`。**
    - 這會為 Kotlin 介面預設方法產生 Java 8 預設方法。
- 移除 0.12.0 中所有現存已棄用的方法。
- 將 Coroutines 更新至 1.3.9。

## [0.12.0] - 2020 年 8 月 18 日 {id="0120-august-18-2020"}

- **破壞性變更**：`LoadRequest` 與 `GetRequest` 已替換為 `ImageRequest`：
    - `ImageLoader.execute(LoadRequest)` -> `ImageLoader.enqueue(ImageRequest)`
    - `ImageLoader.execute(GetRequest)` -> `ImageLoader.execute(ImageRequest)`
    - `ImageRequest` 實作了 `equals`/`hashCode`。
- **破壞性變更**：多個類別進行了重新命名及/或變更套件路徑：
    - `coil.request.RequestResult` -> `coil.request.ImageResult`
    - `coil.request.RequestDisposable` -> `coil.request.Disposable`
    - `coil.bitmappool.BitmapPool` -> `coil.bitmap.BitmapPool`
    - `coil.DefaultRequestOptions` -> `coil.request.DefaultRequestOptions`
- **破壞性變更**：[`SparseIntArraySet`](https://github.com/coil-kt/coil/blob/f52addd039f0195b66f93cb0f1cad59b0832f784/coil-core/src/main/java/coil/collection/SparseIntArraySet.kt) 已從公開 API 中移除。
- **破壞性變更**：`TransitionTarget` 不再實作 `ViewTarget`。
- **破壞性變更**：`ImageRequest.Listener.onSuccess` 的簽章已變更為傳回 `ImageResult.Metadata`，而非僅傳回 `DataSource`。
- **破壞性變更**：移除對 `LoadRequest.aliasKeys` 的支援。此 API 透過直接讀寫記憶體快取能得到更好的處理。

---

- **重要**：記憶體快取中的值不再同步解析（即使是從主執行緒呼叫）。
    - 做出此變更是為了支援在背景分派器上執行 `Interceptor`。
    - 此變更也將更多工作移出主執行緒，進而改善效能。
- **重要**：`Mapper` 現已在背景分派器上執行。連帶地，不再**自動**支援自動點陣圖取樣。若要達到相同效果，請將先前請求的 `MemoryCache.Key` 作為後續請求的 `placeholderMemoryCacheKey`。[請參閱此處以取得範例](https://coil-kt.github.io/coil/recipes#using-a-memory-cache-key-as-a-placeholder)。
    - `placeholderMemoryCacheKey` API 提供了更多彈性，因為您可以「連結」兩個具有不同資料的圖片請求（例如小圖/大圖的不同 URL）。
- **重要**：Coil 的 `ImageView` 擴充函式已從 `coil.api` 套件移至 `coil` 套件。
    - 請使用尋找與取代來重構 `import coil.api.load` -> `import coil.load`。很遺憾，無法使用 Kotlin 的 `ReplaceWith` 功能來取代匯入語句。
- **重要**：若 Drawable 不是同一張圖片，則使用標準淡入淡出。
- **重要**：在 API 24+ 上優先採用不可變點陣圖。
- **重要**：`MeasuredMapper` 已被棄用，改用全新的 `Interceptor` 介面。有關如何將 `MeasuredMapper` 轉換為 `Interceptor` 的範例，請參閱[此處](https://gist.github.com/colinrtwhite/90267704091467451e46b21b95154299)。
    - `Interceptor` 是一個限制較少的 API，允許更廣泛的自訂邏輯。
- **重要**：`ImageRequest.data` 現為非空 (Not Null)。若在未設定資料的情況下建立 `ImageRequest`，其資料將傳回 `NullRequestData`。

---

- **新增**：新增對 `ImageLoader` 的 `MemoryCache` 進行直接讀寫存取的支援。詳情請參閱[說明文件](https://coil-kt.github.io/coil/getting_started/#memory-cache)。
- **新增**：新增對 `Interceptor` 的支援。詳情請參閱[說明文件](https://coil-kt.github.io/coil/image_pipeline/#interceptors)。Coil 的 `Interceptor` 設計深受 [OkHttp](https://github.com/square/okhttp) 的啟發！
- **新增**：新增使用 `ImageLoader.Builder.bitmapPoolingEnabled` 啟用/停用點陣圖池化的功能。
    - 點陣圖池化在 API 23 及以下版本最為有效，但在 API 24 及以上版本中可能仍有助益（透過主動呼叫 `Bitmap.recycle`）。
- **新增**：支援在解碼時中斷執行緒。

---

- 修復 Content-Type 標頭中多個區段的剖析問題。
- 重構點陣圖參照計數以更加穩固。
- 修復 API < 19 裝置上的 WebP 解碼問題。
- 在 EventListener API 中公開 FetchResult 與 DecodeResult。

---

- 使用 SDK 30 進行編譯。
- 將 Coroutines 更新至 1.3.8。
- 將 OkHttp 更新至 3.12.12。
- 將 Okio 更新至 2.7.0。
- 更新 AndroidX 相依性：
    - `androidx.appcompat:appcompat-resources` -> 1.2.0
    - `androidx.core:core-ktx` -> 1.3.1

## [0.11.0] - 2020 年 5 月 14 日 {id="0110-may-14-2020"}

- **破壞性變更**：**此版本移除了所有現存已棄用的函式。**
    - 這讓 Coil 得以移除其 `ContentProvider`，使其在應用程式啟動時不執行任何程式碼。
- **破壞性變更**：將 `SparseIntArraySet.size` 轉換為 val。([#380](https://github.com/coil-kt/coil/pull/380))
- **破壞性變更**：將 `Parameters.count()` 移至擴充函式。([#403](https://github.com/coil-kt/coil/pull/403))
- **破壞性變更**：將 `BitmapPool.maxSize` 改為 Int。([#404](https://github.com/coil-kt/coil/pull/404))

---

- **重要**：將 `ImageLoader.shutdown()` 設為可選呼叫（類似於 `OkHttpClient`）。([#385](https://github.com/coil-kt/coil/pull/385))

---

- 修復：修復 AGP 4.1 相容性問題。([#386](https://github.com/coil-kt/coil/pull/386))
- 修復：修復測量 GONE 狀態 View 的問題。([#397](https://github.com/coil-kt/coil/pull/397))

---

- 將預設記憶體快取大小減少至 20%。([#390](https://github.com/coil-kt/coil/pull/390))
    - 若要還原現有行為，請在建立 `ImageLoader` 時設定 `ImageLoaderBuilder.availableMemoryPercentage(0.25)`。
- 將 Coroutines 更新至 1.3.6。
- 將 OkHttp 更新至 3.12.11。

## [0.10.1] - 2020 年 4 月 26 日 {id="0101-april-26-2020"}

- 修復在 API 23 及以下版本解碼大型 PNG 時發生的 OOM 問題。([#372](https://github.com/coil-kt/coil/pull/372))
    - 這會停用 PNG 檔案的 EXIF 方向解碼。PNG EXIF 方向極少被使用，且讀取 PNG EXIF 資料（即使是空的）需要將整個檔案緩衝到記憶體中，這對效能不利。
- 對 `SparseIntArraySet` 進行了些微的 Java 相容性改進。

---

- 將 Okio 更新至 2.6.0。

## [0.10.0] - 2020 年 4 月 20 日 {id="0100-april-20-2020"}

### 重點摘要 {id="highlights"}

- **此版本棄用了大部分 DSL API，改為直接使用 Builder。** 變更如下所示：

    ```kotlin
    // 0.9.5（舊版）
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

    // 0.10.0（新版）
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

    - 若您使用的是 `io.coil-kt:coil` 構件，可以呼叫 `Coil.execute(request)` 使用單例 `ImageLoader` 執行請求。

- **`ImageLoader` 現在具有弱引用記憶體快取**，當圖片從強引用記憶體快取中逐出後，該快取會追蹤其弱引用。
    - 這代表只要對圖片仍存在強引用，就一定能從 `ImageLoader` 的記憶體快取中傳回該圖片。
    - 一般而言，這應能讓記憶體快取的表現更容易預測，並提升其命中率。
    - 可透過 `ImageLoaderBuilder.trackWeakReferences` 啟用/停用此行為。

- 新增構件 **`io.coil-kt:coil-video`**，用以從影片檔案中解碼特定影格。[詳情請參閱此處](https://coil-kt.github.io/coil/videos/)。

- 新增用於追蹤指標的全新 [EventListener](https://github.com/coil-kt/coil/blob/main/coil-core/src/main/java/coil/EventListener.kt) API。

- 新增 [ImageLoaderFactory](https://github.com/coil-kt/coil/blob/main/coil/src/main/java/coil/ImageLoaderFactory.kt)，可由您的 `Application` 實作以簡化單例初始化。

---

### 完整版本說明 {id="full-release-notes"}

- **重要**：棄用 DSL 語法，改用 Builder 語法。([#267](https://github.com/coil-kt/coil/pull/267))
- **重要**：棄用 `Coil` 與 `ImageLoader` 擴充函式。([#322](https://github.com/coil-kt/coil/pull/322))
- **破壞性變更**：`ImageLoader.execute(GetRequest)` 現改為傳回密封型別 `RequestResult`。([#349](https://github.com/coil-kt/coil/pull/349))
- **破壞性變更**：將 `ExperimentalCoil` 重新命名為 `ExperimentalCoilApi`。從 `@Experimental` 遷移至 `@RequiresOptIn`。([#306](https://github.com/coil-kt/coil/pull/306))
- **破壞性變更**：以 `Logger` 介面取代 `CoilLogger`。([#316](https://github.com/coil-kt/coil/pull/316))
- **破壞性變更**：將 destWidth/destHeight 重新命名為 dstWidth/dstHeight。([#275](https://github.com/coil-kt/coil/pull/275))
- **破壞性變更**：重新排列 `MovieDrawable` 建構函式的參數。([#272](https://github.com/coil-kt/coil/pull/272))
- **破壞性變更**：`Request.Listener` 的方法現在接收完整的 `Request` 物件，而非僅接收其資料。
- **破壞性變更**：`GetRequestBuilder` 的建構函式現已需要 `Context`。
- **破壞性變更**：`Request` 上的多個屬性現已可為 null。
- **行為變更**：預設在快取鍵中包含參數值。([#319](https://github.com/coil-kt/coil/pull/319))
- **行為變更**：稍微微調 `Request.Listener.onStart()` 的呼叫時機，改為在 `Target.onStart()` 之後立即呼叫。([#348](https://github.com/coil-kt/coil/pull/348))

---

- **新增**：新增 `WeakMemoryCache` 實作。([#295](https://github.com/coil-kt/coil/pull/295))
- **新增**：新增 `coil-video` 以支援解碼影片畫面。([#122](https://github.com/coil-kt/coil/pull/122))
- **新增**：推出 [`EventListener`](https://github.com/coil-kt/coil/blob/main/coil-core/src/main/java/coil/EventListener.kt)。([#314](https://github.com/coil-kt/coil/pull/314))
- **新增**：推出 [`ImageLoaderFactory`](https://github.com/coil-kt/coil/blob/main/coil/src/main/java/coil/ImageLoaderFactory.kt)。([#311](https://github.com/coil-kt/coil/pull/311))
- **新增**：在 Android 11 上支援動態 HEIF 圖片序列。([#297](https://github.com/coil-kt/coil/pull/297))
- **新增**：改善 Java 相容性。([#262](https://github.com/coil-kt/coil/pull/262))
- **新增**：支援設定預設的 `CachePolicy`。([#307](https://github.com/coil-kt/coil/pull/307))
- **新增**：支援設定預設的 `Bitmap.Config`。([#342](https://github.com/coil-kt/coil/pull/342))
- **新增**：新增 `ImageLoader.invalidate(key)` 以清除單個記憶體快取項目。([#55](https://github.com/coil-kt/coil/pull/55))
- **新增**：新增偵錯記錄以說明快取圖片未被重複使用的原因。([#346](https://github.com/coil-kt/coil/pull/346))
- **新增**：支援為 Get 請求設定 `error` 與 `fallback` Drawable。

---

- 修復：修復 Transformation 縮小輸入點陣圖尺寸時發生的記憶體快取未命中問題。([#357](https://github.com/coil-kt/coil/pull/357))
- 修復：確保 BlurTransformation 中的半徑低於 RenderScript 的上限值。([#291](https://github.com/coil-kt/coil/pull/291))
- 修復：修復高色彩深度圖片的解碼問題。([#358](https://github.com/coil-kt/coil/pull/358))
- 修復：在 Android 11 及以上版本中停用 `ImageDecoderDecoder` 的當機暫通因應措施。([#298](https://github.com/coil-kt/coil/pull/298))
- 修復：修復在 API 23 之前讀取 EXIF 資料失敗的問題。([#331](https://github.com/coil-kt/coil/pull/331))
- 修復：修復與 Android R SDK 的不相容問題。([#337](https://github.com/coil-kt/coil/pull/337))
- 修復：僅在 `ImageView` 具有相符的 `SizeResolver` 時啟用非精確尺寸。([#344](https://github.com/coil-kt/coil/pull/344))
- 修復：允許快取圖片與請求尺寸最多存在一個像素的偏差。([#360](https://github.com/coil-kt/coil/pull/360))
- 修復：若 View 不可見則略過淡入淡出轉場。([#361](https://github.com/coil-kt/coil/pull/361))

---

- 棄用 `CoilContentProvider`。([#293](https://github.com/coil-kt/coil/pull/293))
- 為多個 `ImageLoader` 方法標註 `@MainThread`。
- 若生命週期當前處於 Started 狀態，避免建立 `LifecycleCoroutineDispatcher`。([#356](https://github.com/coil-kt/coil/pull/356))
- 在 `OriginalSize.toString()` 中使用完整套件名稱。
- 解碼軟體點陣圖時預先分配記憶體。([#354](https://github.com/coil-kt/coil/pull/354))

---

- 將 Kotlin 更新至 1.3.72。
- 將 Coroutines 更新至 1.3.5。
- 將 OkHttp 更新至 3.12.10。
- 將 Okio 更新至 2.5.0。
- 更新 AndroidX 相依性：
    - `androidx.exifinterface:exifinterface` -> 1.2.0

## [0.9.5] - 2020 年 2 月 6 日 {id="095-february-6-2020"}

- 修復：在檢查 View 是否具備硬體加速之前，確保 View 已經掛載 (Attached)。這修復了請求硬體點陣圖時可能未命中記憶體快取的情況。

---

- 更新 AndroidX 相依性：
    - `androidx.core:core-ktx` -> 1.2.0

## [0.9.4] - 2020 年 2 月 3 日 {id="094-february-3-2020"}

- 修復：ImageDecoderDecoder 在進行降採樣時遵循外觀比例。感謝 @zhanghai。

---

- 先前只要快取的組態大於或等於請求中指定的組態，就可以從記憶體快取中傳回點陣圖。例如，若請求 `ARGB_8888` 點陣圖，則可能會從記憶體快取傳回 `RGBA_F16` 點陣圖。現在，快取的組態與請求的組態必須完全相等。
- 將 `CrossfadeDrawable` 與 `CrossfadeTransition` 中的 `scale` 與 `durationMillis` 設為公開。

## [0.9.3] - 2020 年 2 月 1 日 {id="093-february-1-2020"}

- 修復：平移 `ScaleDrawable` 內部的子 Drawable 以確保其居中。
- 修復：修復 GIF 與 SVG 無法完全填滿邊界的問題。

---

- 將 `HttpUrl.get()` 的呼叫延遲至背景執行緒執行。
- 改善 BitmapFactory 傳回 null 點陣圖時的錯誤訊息。
- 將 3 款裝置新增至硬體點陣圖黑名單中。([#264](https://github.com/coil-kt/coil/pull/264))

---

- 更新 AndroidX 相依性：
    - `androidx.lifecycle:lifecycle-common-java8` -> 2.2.0

## [0.9.2] - 2020 年 1 月 19 日 {id="092-january-19-2020"}

- 修復：修復在 API 19 之前解碼 GIF 的問題。感謝 @mario。
- 修復：修復點陣化的向量 Drawable 未標記為已取樣的問題。
- 修復：若 Movie 維度 <= 0 則擲出例外。
- 修復：修復 CrossfadeTransition 未針對記憶體快取事件恢復執行的問題。
- 修復：若不允許，防止向所有目標方法傳回硬體點陣圖。
- 修復：修復 MovieDrawable 未將自身置於其邊界中心的問題。

---

- 從 CrossfadeDrawable 中移除自動縮放功能。
- 將 `BitmapPool.trimMemory` 設為公開。
- 將 AnimatedImageDrawable 包裝在 ScaleDrawable 中以確保其填滿邊界。
- 為 RequestBuilder.setParameter 新增 @JvmOverloads。
- 若 SVG 未設定 ViewBox，則將其 ViewBox 設定為其尺寸大小。
- 將狀態與層級變更傳遞給 CrossfadeDrawable 的子元件。

---

- 將 OkHttp 更新至 3.12.8。

## [0.9.1] - 2019 年 12 月 30 日 {id="091-december-30-2019"}

- 修復：修復呼叫 `LoadRequestBuilder.crossfade(false)` 時發生當機的問題。

## [0.9.0] - 2019 年 12 月 30 日 {id="090-december-30-2019"}

- **破壞性變更**：`Transformation.transform` 現包含一個 `Size` 參數。這是為了支援根據 `Target` 的尺寸來變更輸出 `Bitmap` 尺寸的轉換操作。帶有轉換操作的請求現在也免於[圖片取樣 (Image Sampling)](https://coil-kt.github.io/coil/getting_started/#image-sampling)。
- **破壞性變更**：`Transformation` 現在會套用至任何類型的 `Drawable`。在此之前，若輸入的 `Drawable` 不是 `BitmapDrawable`，則會略過 `Transformation`。現在，`Drawable` 在套用 `Transformation` 之前會先算繪為 `Bitmap`。
- **破壞性變更**：將 `null` 資料傳遞給 `ImageLoader.load` 現已被視為錯誤，並以 `NullRequestDataException` 呼叫 `Target.onError` 與 `Request.Listener.onError`。做出此變更是為了支援在資料為 `null` 時設定 `fallback` Drawable。先前該請求會被直接忽略。
- **破壞性變更**：`RequestDisposable.isDisposed` 現為 `val`。

---

- **新增**：支援自訂轉場。[詳情請參閱此處](https://coil-kt.github.io/coil/transitions/)。由於該 API 仍在醞釀階段，轉場相關功能標記為實驗性。
- **新增**：新增 `RequestDisposable.await` 以支援在 `LoadRequest` 執行期間進行暫停等待。
- **新增**：支援在請求資料為 null 時設定 `fallback` Drawable。
- **新增**：新增 `Precision`。這使得輸出 `Drawable` 的尺寸保持精準，同時為支援縮放的目標（例如 `ImageViewTarget`）啟用縮放最佳化。詳情請參閱[其說明文件](https://github.com/coil-kt/coil/blob/main/coil-core/src/main/java/coil/size/Precision.kt)。
- **新增**：新增 `RequestBuilder.aliasKeys` 以支援比對多個快取鍵。

---

- 修復：讓 RequestDisposable 具備執行緒安全性。
- 修復：`RoundedCornersTransformation` 現在會先裁剪至目標尺寸，然後再進行圓角處理。
- 修復：`CircleCropTransformation` 現在會從中心點進行裁剪。
- 修復：將多款裝置新增至[硬體點陣圖黑名單](https://github.com/coil-kt/coil/blob/main/coil-core/src/main/java/coil/memory/HardwareBitmapService.kt)中。
- 修復：將 Drawable 轉換為 Bitmap 時保留外觀比例。
- 修復：修復在 `Scale.FIT` 下可能發生的記憶體快取未命中問題。
- 修復：確保 Parameters 的反覆運算順序具備確定性。
- 修復：在建立 Parameters 與 ComponentRegistry 時進行防禦性複製。
- 修復：確保 RealBitmapPool 的 maxSize >= 0。
- 修復：若 CrossfadeDrawable 未在執行動畫或已完成，則顯示起始 Drawable。
- 修復：調整 CrossfadeDrawable 以處理具有未定義固有尺寸的子元件。
- 修復：修復 `MovieDrawable` 未正確縮放的問題。

---

- 將 Kotlin 更新至 1.3.61。
- 將 Kotlin Coroutines 更新至 1.3.3。
- 將 Okio 更新至 2.4.3。
- 更新 AndroidX 相依性：
    - `androidx.exifinterface:exifinterface` -> 1.1.0

## [0.8.0] - 2019 年 10 月 22 日 {id="080-october-22-2019"}

- **破壞性變更**：已移除 `SvgDrawable`。現在 SVGs 改由 `SvgDecoder` 預先算繪為 `BitmapDrawable`。這使得 SVGs **在主執行緒上的算繪開銷大幅降低**。此外，`SvgDecoder` 的建構函式現在需要傳入 `Context`。
- **破壞性變更**：`SparseIntArraySet` 擴充函式已移至 `coil.extension` 套件中。

---

- **新增**：支援針對每個請求設定個別的網路標頭。[詳情請參閱此處](https://github.com/coil-kt/coil/pull/120)。
- **新增**：新增全新 `Parameters` API，以支援透過圖片管線傳遞自訂資料。
- **新增**：支援在 RoundedCornersTransformation 中個別設定圓角半徑。感謝 @khatv911。
- **新增**：新增 `ImageView.clear()` 以支援主動釋放資源。
- **新增**：支援從其他套件載入資源。
- **新增**：為 ViewSizeResolver 新增 `subtractPadding` 屬性，用以啟用/停用測量時扣除 View 內距的行為。
- **新增**：改善 HttpUrlFetcher 的 MIME 類型偵測。
- **新增**：為 MovieDrawable 與 CrossfadeDrawable 新增 Animatable2Compat 支援。
- **新增**：新增 `RequestBuilder<*>.repeatCount` 以設定 GIF 的重複播放次數。
- **新增**：在公開 API 中新增 BitmapPool 建立功能。
- **新增**：為 Request.Listener 方法標註 `@MainThread`。

---

- 修復：讓 CoilContentProvider 在測試中可見。
- 修復：在資源快取鍵中納入深色模式 (Night Mode)。
- 修復：透過暫時將來源寫入磁碟，以解決 ImageDecoder 原生當機的問題。
- 修復：正確處理聯絡人顯示相片的 URI。
- 修復：將色調傳遞給 CrossfadeDrawable 的子元件。
- 修復：修復多處未關閉來源的狀況。
- 修復：新增硬體點陣圖實作損毀/不完整的裝置黑名單。

---

- 針對 SDK 29 進行編譯。
- 將 Kotlin Coroutines 更新至 1.3.2。
- 將 OkHttp 更新至 3.12.6。
- 將 Okio 更新至 2.4.1。
- 將 `coil-base` 的 `appcompat-resources` 從 `compileOnly` 改為 `implementation`。

## [0.7.0] - 2019 年 9 月 8 日 {id="070-september-8-2019"}

- **破壞性變更**：`ImageLoaderBuilder.okHttpClient(OkHttpClient.Builder.() -> Unit)` 現改為 `ImageLoaderBuilder.okHttpClient(() -> OkHttpClient)`。初始設定式現在也會在背景執行緒上延遲呼叫。**若您設定了自訂的 `OkHttpClient`，您必須設定 `OkHttpClient.cache` 以啟用磁碟快取。** 若未設定自訂的 `OkHttpClient`，Coil 將建立預設啟用了磁碟快取的 `OkHttpClient`。可使用 `CoilUtils.createDefaultCache(context)` 建立 Coil 的預設快取。例如：

```kotlin
val imageLoader = ImageLoader(context) {
    okHttpClient {
        OkHttpClient.Builder()
            .cache(CoilUtils.createDefaultCache(context))
            .build()
    }
}
```

- **破壞性變更**：`Fetcher.key` 不再具有預設實作。
- **破壞性變更**：先前僅會呼叫第一個適用的 `Mapper`。現在所有適用的 `Mapper` 都會被呼叫。無 API 變更。
- **破壞性變更**：微幅的具名參數重新命名：`url` -> `uri`、`factory` -> `initializer`。

---

- **新增**：推出 `coil-svg` 構件，其中包含支援自動解碼 SVG 的 `SvgDecoder`。由 [AndroidSVG](https://github.com/BigBadaboom/androidsvg) 提供技術支援。感謝 @rharter。
- **新增**：`load(String)` 與 `get(String)` 現在接受任何受支援的 Uri 配置。例如，您現在可以執行 `imageView.load("file:///path/to/file.jpg")`。
- **新增**：重構 ImageLoader 以改用 `Call.Factory` 取代 `OkHttpClient`。這允許使用 `ImageLoaderBuilder.okHttpClient { OkHttpClient() }` 延遲初始化網路資源。感謝 @ZacSweers。
- **新增**：`RequestBuilder.decoder` 可明確為請求指定解碼器。
- **新增**：`ImageLoaderBuilder.allowHardware` 可為 ImageLoader 預設啟用/停用硬體點陣圖。
- **新增**：在 ImageDecoderDecoder 中支援軟體算繪。

---

- 修復：載入向量 Drawable 的多個錯誤。
- 修復：支援 WRAP_CONTENT 的 View 維度。
- 修復：支援剖析超過 8192 位元組的 EXIF 資料。
- 修復：在淡入淡出時不要拉伸具有不同外觀比例的 Drawable。
- 修復：防範網路觀察程式因例外而註冊失敗。
- 修復：修復 MovieDrawable 中的除以零錯誤。感謝 @R12rus。
- 修復：支援巢狀的 Android Asset 檔案。感謝 @JaCzekanski。
- 修復：防範在 Android O 與 O_MR1 上耗盡檔案描述項。
- 修復：停用記憶體快取時不再發生當機。感謝 @hansenji。
- 修復：確保 `Target.cancel` 一律從主執行緒呼叫。

---

- 將 Kotlin 更新至 1.3.50。
- 將 Kotlin Coroutines 更新至 1.3.0。
- 將 OkHttp 更新至 3.12.4。
- 將 Okio 更新至 2.4.0。
- 將 AndroidX 相依性更新至最新穩定版本：
    - `androidx.appcompat:appcompat` -> 1.1.0
    - `androidx.core:core-ktx` -> 1.1.0
    - `androidx.lifecycle:lifecycle-common-java8` -> 2.1.0
- 以 `appcompat-resources` 取代 `appcompat` 作為可選的 `compileOnly` 相依項目。`appcompat-resources` 是一個體積小得多的構件。

## [0.6.1] - 2019 年 8 月 16 日 {id="061-august-16-2019"}

- 新增：為 RequestBuilder 新增 `transformations(List<Transformation>)`。
- 修復：為檔案 URI 的快取鍵新增最後修改日期。
- 修復：確保 View 維度計算結果至少為 1 像素。
- 修復：在影格之間清除 MovieDrawable 的畫布。
- 修復：正確開啟 Asset。

## [0.6.0] - 2019 年 8 月 12 日 {id="060-august-12-2019"}

- 初始發佈。