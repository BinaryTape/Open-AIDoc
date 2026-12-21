# Image Loader

`ImageLoader` 是用于执行 [`ImageRequest`](image_requests.md) 的[服务对象 (service object)](https://publicobject.com/2019/06/10/value-objects-service-objects-and-glue/)。它们负责处理缓存、数据提取、图片解码、请求管理、内存管理等功能。

当你在整个应用中创建并共享同一个 `ImageLoader` 时，Coil 的性能表现最佳。这是因为每个 `ImageLoader` 都有自己独立的内存缓存、磁盘缓存和 `OkHttpClient`。

## 单例 {id="singleton"}

默认的 `io.coil-kt.coil3:coil` 构件附带了一个单例 `ImageLoader`。Coil 会延迟创建该 `ImageLoader`。可以通过多种方式对其进行配置：

```kotlin
// setSafe 方法可确保不会覆盖已创建的现有 ImageLoader。
SingletonImageLoader.setSafe {
    ImageLoader.Builder(context)
        .crossfade(true)
        .build()
}

// SingletonImageLoader.setSafe 的别名，适用于 Compose Multiplatform 应用。
setSingletonImageLoaderFactory { context ->
    ImageLoader.Builder(context)
        .crossfade(true)
        .build()
}

// 仅应在测试中使用。如果多次调用此方法，
// 将会创建多个 ImageLoader。
SingletonImageLoader.setUnsafe {
    ImageLoader.Builder(context)
        .crossfade(true)
        .build()
}

// 在 Android 上，你可以在 Application 类中实现 SingletonImageLoader.Factory，
// 让其负责创建单例 ImageLoader。
class CustomApplication : SingletonImageLoader.Factory {
    override fun newImageLoader(context: Context): ImageLoader {
        return ImageLoader.Builder(context)
            .crossfade(true)
            .build()
    }
}
```

**无论何种情况，请确保在应用启动时尽早调用上述方法（例如，在 `Application.onCreate` 中调用；如果应用只有一个 `Activity`，则在 `MainActivity.onCreate` 中调用）。**

## 依赖注入 {id="dependency-injection"}

如果你拥有一个规模较大的应用，或者想要自行管理 `ImageLoader`，可以依赖 `io.coil-kt.coil3:coil-core` 而非 `io.coil-kt.coil3:coil`。

这种方式使得限定模拟（fake）`ImageLoader` 的生命周期范围变得容易得多，并且总体上会让测试更轻松。

## 缓存 {id="caching"}

每个 `ImageLoader` 都会为最近解码的 `Bitmap` 保留内存缓存，并为从网络加载的所有图片保留磁盘缓存。两者均可在创建 `ImageLoader` 时进行配置：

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

你可以使用键（key）访问内存和磁盘缓存中的项目，这些键在图片加载完成后的 `ImageResult` 中返回。`ImageResult` 会通过 `ImageLoader.execute` 返回，或者在 `ImageRequest.Listener.onSuccess` 和 `ImageRequest.Listener.onError` 中返回。

### 内存缓存大小 {id="memory-cache-size"}

在 Android 上，内存缓存的默认最大大小为应用可用内存的 20%（`ActivityManager.memoryClass`，如果应用设置了 `android:largeHeap` 则为 `ActivityManager.largeMemoryClass`），在低内存设备上为 15%。由于这些值会随设备的堆大小而增长，因此一次仅显示少量图片的应用可以改为使用 `MemoryCache.Builder.maxSizeBytes` 设置固定大小。

内存缓存会保留对最近加载图片的强引用，直至达到其最大容量。它还会对已从缓存中移除但在其他位置仍被引用的图片（例如被 `ImageView` 或 `AsyncImage` 引用）保留弱引用。这些弱引用不计入缓存大小。Coil 不会复用 bitmap：从内存缓存中移除图片后，一旦没有其他地方引用该图片，垃圾回收器就会将其释放。

### 降低后台内存使用情况 {id="reducing-memory-usage-in-the-background"}

在 Android 上，`memoryCacheMaxSizePercentWhileInBackground` 可在应用的 UI 不可见时降低内存缓存的最大大小：

```kotlin
val imageLoader = ImageLoader.Builder(context)
    // 当应用在后台运行时，释放内存缓存的强引用。
    .memoryCacheMaxSizePercentWhileInBackground(0.0)
    .build()
```

`0.0` 可以释放最多的内存。较小的值（例如 `0.25`）可以将少量最近使用的图片保留在内存中，以便在快速返回应用时无需重新对其进行解码。当应用的某个 Activity 启动时，将恢复原始的最大大小；若应用收到 `TRIM_MEMORY_BACKGROUND`，则会清除内存缓存。