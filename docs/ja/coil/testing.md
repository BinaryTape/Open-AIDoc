# テスト

テストサポートクラスを使用するには、拡張ライブラリをインポートします。

```kotlin
testImplementation("io.coil-kt.coil3:coil-test:3.7.0")
```

`coil-test` には `FakeImageLoaderEngine` が含まれており、これを `ImageLoader` に追加することで、すべての受信 `ImageRequest` をインターセプトし、カスタムの `ImageResult` を返すように設定できます。これにより画像の読み込みが（メインスレッドから）同期的かつ一貫したものになるため、テスト時に非常に便利です。`FakeImageLoaderEngine` を使用することで、`ImageLoader` は画像の読み込み時に通常行われるメモリキャッシュ、スレッドの切り替え、ディスク/ネットワーク I/O のフェッチ、および画像のデコードをすべてスキップします。以下に例を示します。

```kotlin
val engine = FakeImageLoaderEngine.Builder()
    .intercept("https://example.com/image.jpg", ColorImage(Color.Red.toArgb()))
    .intercept({ it is String && it.endsWith("test.png") }, ColorImage(Color.Green.toArgb()))
    .default(ColorImage(Color.Blue.toArgb()))
    .build()
val imageLoader = ImageLoader.Builder(context)
    .components { add(engine) }
    .build()
```

`ColorImage` は、幅や高さに応じて色付きのボックスを描画したりキャンバスを単色で塗りつぶしたりでき、すべてのプラットフォームでサポートされているためテストに役立ちます。

このアプローチは、実機やエミュレータを使用せずに UI のスクリーンショットテストを行える [Paparazzi](https://github.com/cashapp/paparazzi) と組み合わせる際にも非常に効果的です。

```kotlin
class PaparazziTest {
    @get:Rule
    val paparazzi = Paparazzi()

    @Before
    fun before() {
        val engine = FakeImageLoaderEngine.Builder()
            .intercept("https://example.com/image.jpg", ColorImage(Color.Red.toArgb()))
            .intercept({ it is String && it.endsWith("test.png") }, ColorImage(Color.Green.toArgb()))
            .default(ColorImage(Color.Blue.toArgb()))
            .build()
        val imageLoader = ImageLoader.Builder(paparazzi.context)
            .components { add(engine) }
            .build()
        SingletonImageLoader.setUnsafe(imageLoader)
    }

    @Test
    fun testContentComposeRed() {
        // 赤いボックスが表示されます。
        paparazzi.snapshot {
            AsyncImage(
                model = "https://example.com/image.jpg",
                contentDescription = null,
            )
        }
    }

    @Test
    fun testContentComposeGreen() {
        // 緑のボックスが表示されます。
        paparazzi.snapshot {
            AsyncImage(
                model = "https://www.example.com/test.png",
                contentDescription = null,
            )
        }
    }

    @Test
    fun testContentComposeBlue() {
        // 青いボックスが表示されます。
        paparazzi.snapshot {
            AsyncImage(
                model = "https://www.example.com/default.png",
                contentDescription = null,
            )
        }
    }
}
```