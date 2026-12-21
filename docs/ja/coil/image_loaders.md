# Image Loader

`ImageLoader` は、[`ImageRequest`](image_requests.md) を実行する[サービスオブジェクト](https://publicobject.com/2019/06/10/value-objects-service-objects-and-glue/)です。キャッシュ、データの取得、画像のデコード、リクエスト管理、メモリ管理などを処理します。

Coil は、単一の `ImageLoader` を作成してアプリ全体で共有する場合に最高のパフォーマンスを発揮します。これは、各 `ImageLoader` が独自のメモリキャッシュ、ディスクキャッシュ、および `OkHttpClient` を保持しているためです。

## シングルトン {id="singleton"}

デフォルトの `io.coil-kt.coil3:coil` アーティファクトには、シングルトンの `ImageLoader` が付属しています。Coil はこの `ImageLoader` を遅延作成します。これはいくつかの方法で設定できます。

```kotlin
// setSafe メソッドは、すでに作成された既存のイメージローダーを
// 上書きしないことを保証します。
SingletonImageLoader.setSafe {
    ImageLoader.Builder(context)
        .crossfade(true)
        .build()
}

// Compose Multiplatform アプリで便利な、
// SingletonImageLoader.setSafe のエイリアスです。
setSingletonImageLoaderFactory { context ->
    ImageLoader.Builder(context)
        .crossfade(true)
        .build()
}

// テストでのみ使用してください。このメソッドを複数回呼び出すと、
// 複数のイメージローダーが作成されます。
SingletonImageLoader.setUnsafe {
    ImageLoader.Builder(context)
        .crossfade(true)
        .build()
}

// Android では、Application クラスに SingletonImageLoader.Factory を実装して、
// シングルトンのイメージローダーを作成させることができます。
class CustomApplication : SingletonImageLoader.Factory {
    override fun newImageLoader(context: Context): ImageLoader {
        return ImageLoader.Builder(context)
            .crossfade(true)
            .build()
    }
}
```

**いずれの場合も、アプリの起動時に上記の方法ができるだけ早く呼び出されるようにしてください（例: `Application.onCreate` 内、またはアプリが単一の `Activity` のみの場合は `MainActivity.onCreate` 内など）。**

## 依存性の注入（Dependency injection） {id="dependency-injection"}

より規模の大きいアプリである場合や、独自の `ImageLoader` を管理したい場合は、`io.coil-kt.coil3:coil` の代わりに `io.coil-kt.coil3:coil-core` に依存させることができます。

この方法をとることで、テスト用（fake）の `ImageLoader` のライフサイクルのスコープ設定がはるかに簡単になり、全体としてテストが容易になります。

## キャッシュ {id="caching"}

各 `ImageLoader` は、最近デコードされた `Bitmap` のメモリキャッシュと、インターネットから読み込まれた画像のディスクキャッシュを保持します。どちらも `ImageLoader` の作成時に設定できます。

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

メモリキャッシュやディスクキャッシュ内のアイテムには、画像の読み込み後に `ImageResult` で返されるキーを使用してアクセスできます。`ImageResult` は、`ImageLoader.execute`、または `ImageRequest.Listener.onSuccess` や `ImageRequest.Listener.onError` によって返されます。

### メモリキャッシュのサイズ {id="memory-cache-size"}

Android では、メモリキャッシュのデフォルトの最大サイズはアプリの利用可能メモリの 20%（`ActivityManager.memoryClass`、またはアプリが `android:largeHeap` を設定している場合は `ActivityManager.largeMemoryClass`）であり、低 RAM デバイスでは 15% です。これらの値はデバイスのヒープサイズに応じて大きくなるため、一度に少数の画像しか表示しないアプリでは、代わりに `MemoryCache.Builder.maxSizeBytes` を使用して固定サイズを設定できます。

メモリキャッシュは、最大サイズに達するまで最近読み込まれた画像への強参照（strong reference）を保持します。また、キャッシュから削除されたものの、他の場所（例: `ImageView` や `AsyncImage` など）でまだ参照されている画像への弱参照（weak reference）も保持します。これらの弱参照はキャッシュサイズにはカウントされません。Coil は Bitmap をリサイクルしません。メモリキャッシュから画像を削除すると、他から参照されなくなった時点でガベージコレクタによって解放されます。

### バックグラウンド時のメモリ使用量の削減 {id="reducing-memory-usage-in-the-background"}

Android では、`memoryCacheMaxSizePercentWhileInBackground` を使用して、アプリの UI が非表示になっている間のメモリキャッシュの最大サイズを削減できます。

```kotlin
val imageLoader = ImageLoader.Builder(context)
    // アプリがバックグラウンドにある間、メモリキャッシュの強参照を解放します。
    .memoryCacheMaxSizePercentWhileInBackground(0.0)
    .build()
```

`0.0` は最も多くのメモリを解放します。`0.25` のような小さな値を指定すると、最近使用された少数の画像がメモリ内に保持されるため、アプリにすばやく戻った場合にそれらを再度デコードする必要がなくなります。アプリのアクティビティのいずれかが開始されると元の最大サイズに復元され、アプリが `TRIM_MEMORY_BACKGROUND` を受信した場合はメモリキャッシュがクリアされます。