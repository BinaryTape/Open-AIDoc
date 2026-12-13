# はじめに

## Compose UI {id="compose-ui"}

一般的なCompose UIプロジェクトでは、以下をインポートします:

```kotlin
implementation("io.coil-kt.coil3:coil-compose:3.7.0")
implementation("io.coil-kt.coil3:coil-network-okhttp:3.7.0")
```

インポート後、`AsyncImage` を使用してネットワークから画像を読み込むことができます:

```kotlin
AsyncImage(
    model = "https://example.com/image.jpg",
    contentDescription = null,
)
```

!!! Note
    OkHttpはAndroidおよびデスクトップJVMをサポートしています。iOSやWebもターゲットとする共有ネットワークコードについては、[Ktor network engines](network.md#ktor-network-engines)を参照してください。

## Android Views {id="android-views"}

Compose UIの代わりにAndroid Viewsを使用する場合は、以下をインポートします:

```kotlin
implementation("io.coil-kt.coil3:coil:3.7.0")
implementation("io.coil-kt.coil3:coil-network-okhttp:3.7.0")
```

インポート後、`ImageView.load` 拡張関数を使用してネットワークから画像を読み込むことができます:

```kotlin
imageView.load("https://example.com/image.jpg")
```

## シングルトン ImageLoader の設定 {id="configuring-the-singleton-imageloader"}

デフォルトで、Coilにはシングルトンの `ImageLoader` が含まれています。`ImageLoader` は、フェッチ、デコード、キャッシュを行い、結果を返すことによって、受信した `ImageRequest` を実行します。`ImageLoader` を設定する必要はありません。設定しない場合、Coilはデフォルト設定でシングルトン `ImageLoader` を作成します。

設定方法はいくつかあります（**いずれか1つのみを選択してください**）:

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

- アプリのエントリポイント付近（Androidでは `Application.onCreate` 内など）で `SingletonImageLoader.setSafe` を呼び出します。これが最も柔軟な方法です。

```kotlin
SingletonImageLoader.setSafe { context ->
    ImageLoader.Builder(context)
        .crossfade(true)
        .build()
}
```

!!! Note
    Coilに依存するライブラリを作成している場合は、シングルトンの `ImageLoader` を取得/設定すべきではありません。代わりに `io.coil-kt.coil3:coil-core` に依存し、独自の `ImageLoader` を作成して手動で引き渡す必要があります。ライブラリ内でシングルトン `ImageLoader` を設定すると、そのライブラリを利用するアプリもCoilを使用していた場合に、アプリ側で設定された `ImageLoader` を上書きしてしまう可能性があります。

## 画像 {id="images"}

マルチプラットフォームでのレンダリングをサポートするために、Coil 3.xではカスタムの `coil3.Image` クラスを使用します。これはAndroidの `Drawable` を置き換えるものですが、完全な相互運用性を備えています:

```kotlin
val drawable = image.asDrawable(resources)
val image = drawable.asImage()
```

Coilは `coil3.Bitmap` クラスも定義しており、これはAndroidでは `android.graphics.Bitmap`、非Androidプラットフォームでは `org.jetbrains.skia.Bitmap` の型エイリアスです:

```kotlin
val bitmap = image.toBitmap()
val image = bitmap.asImage()
```

また、Compose UIの `Painter` クラスとも相互運用可能です。この拡張関数を使用するには、`coil-compose-core` アーティファクトをインポートする必要があります:

```kotlin
val painter = image.asPainter(LocalPlatformContext.current)
```

!!! Note
    `Painter` はコンポジション内でのみレンダリングできるのに対し、`Image` は任意の `Canvas` 上でレンダリングできる必要があるため、`Painter` を `Image` に変換することはできません。

## アーティファクト {id="artifacts"}

以下は、Coilが `mavenCentral()` に公開している主なアーティファクトのリストです:

* `io.coil-kt.coil3:coil`: `io.coil-kt.coil3:coil-core` に依存するデフォルトのアーティファクトです。シングルトン `ImageLoader` と関連する拡張関数が含まれています。
* `io.coil-kt.coil3:coil-core`: `io.coil-kt.coil3:coil` のサブセットであり、シングルトン `ImageLoader` や関連する拡張関数は**含まれていません**。
* `io.coil-kt.coil3:coil-compose`: `io.coil-kt.coil3:coil` および `io.coil-kt.coil3:coil-compose-core` に依存するデフォルトの [Compose UI](https://www.jetbrains.com/compose-multiplatform/) アーティファクトです。シングルトン `ImageLoader` を使用する `AsyncImage`、`rememberAsyncImagePainter`、`SubcomposeAsyncImage` のオーバーロードが含まれています。
* `io.coil-kt.coil3:coil-compose-core`: `io.coil-kt.coil3:coil-compose` のサブセットであり、シングルトン `ImageLoader` に依存する関数は含まれていません。
* `io.coil-kt.coil3:coil-network-core`: カスタムネットワークライブラリを統合するための `NetworkClient` および `NetworkFetcher` を提供します。[ネットワーク画像](network.md)を参照してください。
* `io.coil-kt.coil3:coil-network-okhttp`: [OkHttp](https://github.com/square/okhttp) を使用してネットワークから画像を取得するためのサポートが含まれています。
* `io.coil-kt.coil3:coil-network-ktor2`: [Ktor 2](https://github.com/ktorio/ktor) を使用してネットワークから画像を取得するためのサポートが含まれています。
* `io.coil-kt.coil3:coil-network-ktor3`: [Ktor 3](https://github.com/ktorio/ktor) を使用してネットワークから画像を取得するためのサポートが含まれています。
* `io.coil-kt.coil3:coil-network-httpengine`: Androidの [HttpEngine](https://developer.android.com/reference/android/net/http/HttpEngine) を使用してネットワークから画像を取得するためのサポートが含まれています。Android API 34以上、またはAndroid API 31〜33ではS SDK Extension 7以上が必要です。
* `io.coil-kt.coil3:coil-network-cache-control`: ネットワークから画像を取得する際に [`Cache-Control` ヘッダー](https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Cache-Control) を尊重するためのサポートが含まれています。
* `io.coil-kt.coil3:coil-gif`: GIFのデコードをサポートする2つの [デコーダー](/coil/api/coil-core/coil3.decode/-decoder) が含まれています。詳細については [GIF](gifs.md) を参照してください。
* `io.coil-kt.coil3:coil-svg`: SVGのデコードをサポートする [デコーダー](/coil/api/coil-core/coil3.decode/-decoder) が含まれています。詳細については [SVG](svgs.md) を参照してください。
* `io.coil-kt.coil3:coil-video`: [Androidがサポートするすべての動画フォーマット](https://developer.android.com/guide/topics/media/media-formats#video-codecs) からフレームをデコードするための [デコーダー](/coil/api/coil-core/coil3.decode/-decoder) が含まれています。詳細については [動画](videos.md) を参照してください。
* `io.coil-kt.coil3:coil-test`: テストをサポートするクラスが含まれています。詳細については [テスト](testing.md) を参照してください。
* `io.coil-kt.coil3:coil-lint`: CoilのAndroid Lintチェックを提供します。`coil-core` のAndroidバリアントには、これらのチェックが自動的にバンドルされています。
* `io.coil-kt.coil3:coil-bom`: [BOM (Bill of Materials)](https://docs.gradle.org/7.2/userguide/platforms.html#sub:bom_import) が含まれています。`coil-bom` をインポートすることで、バージョンを指定せずに他のCoilアーティファクトに依存できるようになります。
* `io.coil-kt.coil3:coil-version-catalog`: Coilライブラリ向けのタイプセーフなGradle依存関係エイリアスを提供します。`settings.gradle` または `settings.gradle.kts` でインポートします。[Gradle version catalogs](https://docs.gradle.org/current/userguide/version_catalogs.html) を参照してください。