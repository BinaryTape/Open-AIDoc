# 測試

若要使用測試支援類別，請匯入擴充套件程式庫：

```kotlin
testImplementation("io.coil-kt.coil3:coil-test:3.7.0")
```

`coil-test` 包含一個 `FakeImageLoaderEngine`，可將其新增至你的 `ImageLoader` 中，用以攔截所有傳入的 `ImageRequest` 並回傳自訂的 `ImageResult`。這在測試時非常實用，因為它能讓圖片載入變成同步（從主執行緒執行）且結果一致。透過使用 `FakeImageLoaderEngine`，`ImageLoader` 將免除通常載入圖片時所需的所有記憶體快取、執行緒切換、磁碟／網路 I/O 擷取以及圖片解碼。以下為範例：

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

`ColorImage` 在測試中非常有用，因為它可以根據設定的寬度／高度繪製一個著色方塊，或是使用顏色填滿畫布，而且它在所有平台上均受到支援。

這個策略非常適合與 [Paparazzi](https://github.com/cashapp/paparazzi) 搭配使用，無需實體裝置或模擬器即可對 UI 進行螢幕截圖測試：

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
        // 將顯示紅色方塊。
        paparazzi.snapshot {
            AsyncImage(
                model = "https://example.com/image.jpg",
                contentDescription = null,
            )
        }
    }

    @Test
    fun testContentComposeGreen() {
        // 將顯示綠色方塊。
        paparazzi.snapshot {
            AsyncImage(
                model = "https://www.example.com/test.png",
                contentDescription = null,
            )
        }
    }

    @Test
    fun testContentComposeBlue() {
        // 將顯示藍色方塊。
        paparazzi.snapshot {
            AsyncImage(
                model = "https://www.example.com/default.png",
                contentDescription = null,
            )
        }
    }
}
```