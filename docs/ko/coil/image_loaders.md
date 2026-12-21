# Image Loaders

`ImageLoader`는 [`ImageRequest`](image_requests.md)를 실행하는 [서비스 객체(service object)](https://publicobject.com/2019/06/10/value-objects-service-objects-and-glue/)입니다. 캐싱, 데이터 가져오기, 이미지 디코딩, 요청 관리, 메모리 관리 등을 처리합니다.

Coil은 단일 `ImageLoader`를 생성하여 앱 전체에서 공유할 때 최상의 성능을 발휘합니다. 각 `ImageLoader`마다 고유한 메모리 캐시, 디스크 캐시, `OkHttpClient`를 가지고 있기 때문입니다.

## 싱글톤(Singleton) {id="singleton"}

기본 아티팩트인 `io.coil-kt.coil3:coil`은 싱글톤 `ImageLoader`를 함께 제공합니다. Coil은 이 `ImageLoader`를 지연 생성(lazily)합니다. 다음과 같은 여러 방법으로 설정할 수 있습니다.

```kotlin
// setSafe 메서드는 이미 생성된 기존 이미지 로더를 
// 덮어쓰지 않도록 보장합니다.
SingletonImageLoader.setSafe {
    ImageLoader.Builder(context)
        .crossfade(true)
        .build()
}

// Compose Multiplatform 앱에서 유용하게 사용할 수 있는
// SingletonImageLoader.setSafe의 별칭입니다.
setSingletonImageLoaderFactory { context ->
    ImageLoader.Builder(context)
        .crossfade(true)
        .build()
}

// 테스트에서만 사용해야 합니다. 이 메서드를
// 여러 번 호출하면 이미지 로더가 중복 생성됩니다.
SingletonImageLoader.setUnsafe {
    ImageLoader.Builder(context)
        .crossfade(true)
        .build()
}

// Android에서는 Application 클래스에 SingletonImageLoader.Factory를 구현하여
// 싱글톤 이미지 로더를 생성하도록 할 수 있습니다.
class CustomApplication : SingletonImageLoader.Factory {
    override fun newImageLoader(context: Context): ImageLoader {
        return ImageLoader.Builder(context)
            .crossfade(true)
            .build()
    }
}
```

**어떤 경우든 위 메서드들은 앱이 시작될 때 최대한 빨리 호출되어야 합니다(즉, `Application.onCreate` 내부나 단일 `Activity` 앱인 경우 `MainActivity.onCreate` 내부에서 호출).**

## 의존성 주입(Dependency injection) {id="dependency-injection"}

앱 규모가 더 크거나 자체적으로 `ImageLoader`를 직접 관리하고 싶다면 `io.coil-kt.coil3:coil` 대신 `io.coil-kt.coil3:coil-core`에 의존하도록 설정할 수 있습니다.

이 방식을 사용하면 테스트용 가짜(fake) `ImageLoader`의 수명 주기(lifecycle) 범위를 지정하기가 훨씬 수월해져 전반적인 테스트가 더 쉬워집니다.

## 캐싱(Caching) {id="caching"}

각 `ImageLoader`는 최근에 디코딩된 `Bitmap`을 보관하는 메모리 캐시와 인터넷에서 로드된 이미지를 보관하는 디스크 캐시를 유지합니다. 두 캐시 모두 `ImageLoader`를 생성할 때 설정할 수 있습니다.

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

메모리 및 디스크 캐시의 항목은 이미지 로드가 완료된 후 `ImageResult`로 반환되는 키를 사용하여 접근할 수 있습니다. `ImageResult`는 `ImageLoader.execute`나 `ImageRequest.Listener.onSuccess` 및 `ImageRequest.Listener.onError`에서 반환됩니다.

### 메모리 캐시 크기 {id="memory-cache-size"}

Android에서 메모리 캐시의 기본 최대 크기는 앱 사용 가능 메모리의 20%(`ActivityManager.memoryClass`, 앱에 `android:largeHeap`이 설정된 경우 `ActivityManager.largeMemoryClass`)이며, 저사양 RAM 기기에서는 15%입니다. 이 값은 기기의 힙 크기에 비례하여 증가하므로, 한 번에 몇 개의 이미지만 표시하는 앱의 경우 `MemoryCache.Builder.maxSizeBytes`를 사용하여 고정된 크기를 대신 설정할 수 있습니다.

메모리 캐시는 최대 크기에 도달할 때까지 최근에 로드된 이미지에 대한 강한 참조(strong reference)를 유지합니다. 또한 캐시에서 제거되었지만 다른 곳(예: `ImageView` 또는 `AsyncImage`)에서 여전히 참조되고 있는 이미지에 대해서는 약한 참조(weak reference)를 유지합니다. 이러한 약한 참조는 캐시 크기 계산에 포함되지 않습니다. Coil은 비트맵을 재활용하지 않습니다. 메모리 캐시에서 이미지를 제거하면 더 이상 다른 곳에서 참조되지 않을 때 가비지 컬렉터(garbage collector)가 해당 메모리를 해제합니다.

### 백그라운드에서 메모리 사용량 줄이기 {id="reducing-memory-usage-in-the-background"}

Android에서는 `memoryCacheMaxSizePercentWhileInBackground`를 사용하여 앱의 UI가 보이지 않는 동안 메모리 캐시의 최대 크기를 줄일 수 있습니다.

```kotlin
val imageLoader = ImageLoader.Builder(context)
    // 앱이 백그라운드에 있는 동안 메모리 캐시의 강한 참조를 해제합니다.
    .memoryCacheMaxSizePercentWhileInBackground(0.0)
    .build()
```

`0.0`으로 설정하면 가장 많은 메모리가 확보됩니다. `0.25`와 같은 작은 값을 설정하면 최근에 사용된 몇 개의 이미지를 메모리에 유지하므로, 앱으로 빠르게 복귀했을 때 해당 이미지를 다시 디코딩할 필요가 없습니다. 앱의 액티비티 중 하나가 시작되면 원래의 최대 크기로 복원되며, 앱이 `TRIM_MEMORY_BACKGROUND` 신호를 수신하면 메모리 캐시가 지워집니다.