# はじめに

## Compose UI {id="compose-ui"}

一般的なCompose UIプロジェクトでは、以下をインポートします：

```kotlin
implementation("io.coil-kt.coil3:coil-compose:3.6.3")
implementation("io.coil-kt.coil3:coil-network-okhttp:3.6.3")
```

インポート後は、`AsyncImage` を使用してネットワークから画像を読み込むことができます：

```kotlin
AsyncImage(
    model = "https://example.com/image.jpg",
    contentDescription = null,
)
```

!!! Note
    OkHttpはAndroidとデスクトップJVMをサポートしています。iOSやWebも対象とする共有ネットワークコードについては、[Ktor network engines](network.md#ktor-network-engines)を参照してください。

## Android Views {id="android-views"}

Compose UIの代わりにAndroid Viewsを使用する場合は、以下をインポートします：

```kotlin
implementation("io.coil-kt.coil3:coil:3.6.3")
implementation("io.coil-kt.coil3:coil-network-okhttp:3.6.3")
```

インポート後は、`ImageView.load` 拡張関数を使用してネットワークから画像を読み込むことができます：

```kotlin
imageView.load("https://example.com/image.jpg")
```

## シングルトンImageLoaderの設定 {id="configuring-the-singleton-imageloader"}

デフォルトで、Coilにはシングルトンの `ImageLoader` が含まれています。`ImageLoader` は、渡された `ImageRequest` のフェッチ、デコード、キャッシュ、および結果の返却を実行します。`ImageLoader` を手動で設定する必要はありません。設定しない場合、Coilはデフォルト設定でシングルトンの `ImageLoader` を作成します。

設定方法はいくつかあります（**いずれか1つのみを選択してください**）：

- アプリのエントリポイント（アプリのルート `@Composable`）付近で `setSingletonImageLoaderFactory` を呼び出します。**これはCompose Multiplatformアプリに最適です。**

```kotlin
setSingletonImageLoaderFactory { context ->
    ImageLoader.Builder(context)
        .crossfade(true)
        .build()
}
```

- Androidの [`Application`](https://developer.android.com/reference/android/app/Application) で `SingletonImageLoader.Factory` を実装します。**これはAndroidアプリに最適です。**

```kotlin
class CustomApplication : Application(), SingletonImageLoader.Factory {
    override fun newImageLoader(context: Context): ImageLoader {
        return ImageLoader.Builder(context)
            .crossfade(true)
            .build()
    }
}
```

- アプリのエントリポイント付近（例：Androidの `Application.onCreate` 内）で `SingletonImageLoader.setSafe` を呼び出します。これが最も柔軟な方法です。

```kotlin
SingletonImageLoader.setSafe { context ->
    ImageLoader.Builder(context)
        .crossfade(true)
        .build()
}
```

!!! Note
    Coilに依存するライブラリを作成している場合は、シングルトンの `ImageLoader` を取得または設定しては**いけません**。代わりに `io.coil-kt.coil3:coil-core` に依存させ、独自の `ImageLoader` を作成して手動で受け渡す必要があります。ライブラリ内でシングルトンの `ImageLoader` を設定すると、そのライブラリを使用するアプリ側もCoilを使用していた場合、アプリ側で設定された `ImageLoader` を上書きしてしまう可能性があります。

## Images {id="images"}

マルチプラットフォームの描画をサポートするため、Coil 3.xでは独自の `coil3.Image` クラスを使用します。これはAndroidの `Drawable` を置き換えるものですが、完全な相互運用性を備えています：

```kotlin
val drawable = image.asDrawable(resources)
val image = drawable.asImage()
```

また、Coilは `coil3.Bitmap` クラスも定義しています。これはAndroidでは `android.graphics.Bitmap`、非Androidプラットフォームでは `org.jetbrains.skia.Bitmap` の型エイリアスです：

```kotlin
val bitmap = image.toBitmap()
val image = bitmap.asImage()
```

さらに、Compose UIの `Painter` クラスとも相互運用可能です。この拡張関数を使用するには、`coil-compose-core` アーティファクトをインポートする必要があります：

```kotlin
val painter = image.asPainter(LocalPlatformContext.current)
```

!!! Note
    `Painter` はコンポジションの内部でしか描画できないのに対し、`Image` は任意の `Canvas` 上で描画できる必要があるため、`Painter` を `Image` に変換することはできません。

## アーティファクト {id="artifacts"}

以下は、Coilが `mavenCentral()` に公開している主なアーティファクトの一覧です：

* `io.coil-kt.coil3:coil`: `io.coil-kt.coil3:coil-core` に依存するデフォルトのアーティファクトです。シングルトンの `ImageLoader` と関連する拡張関数が含まれています。
* `io.coil-kt.coil3:coil-core`: `io.coil-kt.coil3:coil` のサブセットであり、シングルトンの `ImageLoader` や関連する拡張関数は**含まれていません**。
* `io.coil-kt.coil3:coil-compose`: `io.coil-kt.coil3:coil` および `io.coil-kt.coil3:coil-compose-core` に依存するデフォルトの [Compose UI](https://www.jetbrains.com/compose-multiplatform/) アーティファクトです。シングルトンの `ImageLoader` を使用する `AsyncImage`、`rememberAsyncImagePainter`、`SubcomposeAsyncImage` のオーバーロードが含まれています。
* `io.coil-kt.coil3:coil-compose-core`: `io.coil-kt.coil3:coil-compose` のサブセットであり、シングルトンの `ImageLoader` に依存する関数は含まれていません。
* `io.coil-kt.coil3:coil-network-okhttp`: [OkHttp](https://github.com/square/okhttp) を使用してネットワークから画像を取得するためのサポートが含まれています。
* `io.coil-kt.coil3:coil-network-ktor2`: [Ktor 2](https://github.com/ktorio/ktor) を使用してネットワークから画像を取得するためのサポートが含まれています。
* `io.coil-kt.coil3:coil-network-ktor3`: [Ktor 3](https://github.com/ktorio/ktor) を使用してネットワークから画像を取得するためのサポートが含まれています。
* `io.coil-kt.coil3:coil-network-httpengine`: Androidの [HttpEngine](https://developer.android.com/reference/android/net/http/HttpEngine) を使用してネットワークから画像を取得するためのサポートが含まれています。Android API 34以上、またはAndroid API 31〜33ではS SDK Extension 7以上が必要です。
* `io.coil-kt.coil3:coil-network-cache-control`: ネットワークから画像を取得する際に [`Cache-Control` ヘッダー](https://developer.mozilla.org/ja/docs/Web/HTTP/Headers/Cache-Control) を尊重するためのサポートが含まれています。
* `io.coil-kt.coil3:coil-gif`: GIFのデコードをサポートする2つの[デコーダー](/coil/api/coil-core/coil3.decode/-decoder)が含まれています。詳細は [GIFs](gifs.md) を参照してください。
* `io.coil-kt.coil3:coil-svg`: SVGのデコードをサポートする[デコーダー](/coil/api/coil-core/coil3.decode/-decoder)が含まれています。詳細は [SVGs](svgs.md) を参照してください。
* `io.coil-kt.coil3:coil-video`: [Androidでサポートされているすべての動画フォーマット](https://developer.android.com/guide/topics/media/media-formats#video-codecs)からフレームをデコードするための[デコーダー](/coil/api/coil-core/coil3.decode/-decoder)が含まれています。詳細は [videos](videos.md) を参照してください。
* `io.coil-kt.coil3:coil-test`: テストをサポートするクラスが含まれています。詳細は [testing](testing.md) を参照してください。
* `io.coil-kt.coil3:coil-bom`: [BOM (Bill of Materials)](https://docs.gradle.org/7.2/userguide/platforms.html#sub:bom_import) が含まれています。`coil-bom` をインポートすることで、バージョンを指定せずに他のCoilアーティファクトに依存できるようになります。