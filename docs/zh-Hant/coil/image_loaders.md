# Image Loader

`ImageLoader` 是負責執行 [`ImageRequest`](image_requests.md) 的[服務物件 (service objects)](https://publicobject.com/2019/06/10/value-objects-service-objects-and-glue/)。它們負責處理快取、資料擷取、圖片解碼、請求管理、記憶體管理等任務。

當你建立單一 `ImageLoader` 並在整個應用程式中共用時，Coil 的效能表現最佳。這是因為每個 `ImageLoader` 都有其專屬的記憶體快取、磁碟快取與 `OkHttpClient`。

## 單例 (Singleton) {id="singleton"}

預設的 `io.coil-kt.coil3:coil` 構件附帶了一個單例 `ImageLoader`。Coil 會延遲載入建立此 `ImageLoader`。它可以透過多種方式進行配置：

```kotlin
// setSafe 方法可確保不會覆寫已建立的現有 Image Loader。
SingletonImageLoader.setSafe {
    ImageLoader.Builder(context)
        .crossfade(true)
        .build()
}

// SingletonImageLoader.setSafe 的別名，適用於 Compose Multiplatform 應用程式。
setSingletonImageLoaderFactory { context ->
    ImageLoader.Builder(context)
        .crossfade(true)
        .build()
}

// 僅應用於測試。如果你多次呼叫此方法，將會建立多個 Image Loader。
SingletonImageLoader.setUnsafe {
    ImageLoader.Builder(context)
        .crossfade(true)
        .build()
}

// 在 Android 上，你可以在 Application 類別中實作 SingletonImageLoader.Factory，使其建立單例 Image Loader。
class CustomApplication : SingletonImageLoader.Factory {
    override fun newImageLoader(context: Context): ImageLoader {
        return ImageLoader.Builder(context)
            .crossfade(true)
            .build()
    }
}
```

**在所有情況下，請確保在應用程式啟動時盡快叫用上述方法（例如在 `Application.onCreate` 內，或者如果應用程式僅為單一 `Activity`，則在 `MainActivity.onCreate` 內呼叫）。**

## 相依注入 {id="dependency-injection"}

如果你的應用程式規模較大，或者希望自行管理 `ImageLoader`，可以依賴 `io.coil-kt.coil3:coil-core` 而非 `io.coil-kt.coil3:coil`。

這種方式可以更容易控制假 (fake) `ImageLoader` 的生命週期範圍，整體上也能讓測試更加輕鬆。

## 快取 {id="caching"}

每個 `ImageLoader` 都會保留最近解碼的 `Bitmap` 的記憶體快取，以及從網際網路載入的任何圖片的磁碟快取。兩者都可以在建立 `ImageLoader` 時進行配置：

```kotlin
val imageLoader = ImageLoader.Builder(context)
    .memoryCache {
        MemoryCache.Builder()
            .maxSizePercent(context, 0.25)
            .build()
    }
    .diskCache {
        DiskCache.Builder()
            .directory(context.cacheDir.resolve("image_cache"))
            .maxSizePercent(0.02)
            .build()
    }
    .build()
```

你可以使用鍵 (key) 來存取記憶體與磁碟快取中的項目，這些鍵會在圖片載入後的 `ImageResult` 中傳回。`ImageResult` 會由 `ImageLoader.execute` 傳回，或是透過 `ImageRequest.Listener.onSuccess` 與 `ImageRequest.Listener.onError` 提供。

### 記憶體快取大小 {id="memory-cache-size"}

在 Android 上，記憶體快取的預設最大大小為應用程式可用記憶體的 20%（`ActivityManager.memoryClass`，若應用程式設定了 `android:largeHeap` 則為 `ActivityManager.largeMemoryClass`），而在低 RAM 裝置上則為 15%。由於這些值會隨著裝置的堆積大小而增長，一次僅顯示少數圖片的應用程式可以改用 `MemoryCache.Builder.maxSizeBytes` 設定固定大小。

記憶體快取會保留最近載入圖片的強烈參考 (strong references)，直到達到其最大大小限制。它也會對已從快取中移除但仍在其他地方被引用的圖片保留弱參考 (weak references)（例如被 `ImageView` 或 `AsyncImage` 引用）。這些弱參考不計入快取大小。Coil 不會主動回收點陣圖 (Bitmap)：從記憶體快取中移除圖片後，一旦沒有其他物件引用它，垃圾收集器便會釋放該圖片。

### 減少背景中的記憶體使用量 {id="reducing-memory-usage-in-the-background"}

在 Android 上，當應用程式的 UI 不可見時，`memoryCacheMaxSizePercentWhileInBackground` 會縮減記憶體快取的最大大小：

```kotlin
val imageLoader = ImageLoader.Builder(context)
    // 當應用程式處於背景時，釋放記憶體快取的強烈參考。
    .memoryCacheMaxSizePercentWhileInBackground(0.0)
    .build()
```

`0.0` 可釋放最多記憶體。較小的值（例如 `0.25`）可在記憶體中保留少數最近使用的圖片，以便在迅速返回應用程式時無需重新解碼。當應用程式的其中一個 Activity 啟動時，會恢復原本的最大大小；若應用程式收到 `TRIM_MEMORY_BACKGROUND`，則會清空記憶體快取。