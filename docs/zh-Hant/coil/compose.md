# Compose

若要新增對 [Compose UI](https://www.jetbrains.com/compose-multiplatform/) 的支援，請匯入擴充程式庫：

```kotlin
implementation("io.coil-kt.coil3:coil-compose:3.7.0")
```

接著使用 `AsyncImage` composable 來載入並顯示圖片：

```kotlin
AsyncImage(
    model = "https://example.com/image.jpg",
    contentDescription = null,
)
```

`model` 可以是 `ImageRequest.data` 的值，或者是 `ImageRequest` 本身。`contentDescription` 則設定無障礙服務（accessibility services）用來描述此圖片代表內容的文字。

## AsyncImage {id="asyncimage"}

`AsyncImage` 是一個非同步執行圖片請求並轉譯結果的 composable。它支援與標準 `Image` composable 相同的引數，此外還支援設定 `placeholder`/`error`/`fallback` painter 以及 `onLoading`/`onSuccess`/`onError` 回呼函式。以下是一個載入圖片時帶有圓形裁剪、淡入淡出（crossfade）並設定占位符號的範例：

```kotlin
AsyncImage(
    model = ImageRequest.Builder(LocalContext.current)
        .data("https://example.com/image.jpg")
        .crossfade(true)
        .build(),
    placeholder = painterResource(R.drawable.placeholder),
    contentDescription = stringResource(R.string.description),
    contentScale = ContentScale.Crop,
    modifier = Modifier.clip(CircleShape),
)
```

**何時使用此函式：**

在多數情況下建議優先使用 `AsyncImage`。它會根據 composable 的條件約束與提供的 `ContentScale`，正確判斷載入圖片應使用的尺寸。

## rememberAsyncImagePainter {id="rememberasyncimagepainter"}

在內部實作中，`AsyncImage` 與 `SubcomposeAsyncImage` 會使用 `rememberAsyncImagePainter` 來載入 `model`。如果你需要的是 `Painter` 而不是 composable，可以使用 `rememberAsyncImagePainter` 來載入圖片：

```kotlin
val painter = rememberAsyncImagePainter("https://example.com/image.jpg")
```

`rememberAsyncImagePainter` 比 `AsyncImage` 和 `SubcomposeAsyncImage` 更有彈性，但有一些缺點（請見下方說明）。

**何時使用此函式：**

如果你需要的是 `Painter` 而非 composable，或者需要觀察 `AsyncImagePainter.state` 並據此繪製不同的 composable，又或者需要使用 `AsyncImagePainter.restart` 手動重新啟動圖片請求時，此函式非常實用。

此函式的主要缺點是它不會偵測圖片在螢幕上載入時的尺寸，而是始終以原始尺寸載入圖片。你可以傳入自訂的 `SizeResolver` 或使用 `rememberConstraintsSizeResolver`（這正是 `AsyncImage` 內部所使用的做法）來解決此問題。範例：

```kotlin
val sizeResolver = rememberConstraintsSizeResolver()
val painter = rememberAsyncImagePainter(
    model = ImageRequest.Builder(LocalPlatformContext.current)
        .data("https://example.com/image.jpg")
        .size(sizeResolver)
        .build(),
)

Image(
    painter = painter,
    contentDescription = null,
    modifier = Modifier.then(sizeResolver),
)
```

另一個缺點是，使用 `rememberAsyncImagePainter` 時，首次組合（composition）的 `AsyncImagePainter.state` 一律為 `AsyncImagePainter.State.Empty`——即使該圖片已存在於記憶體快取中且會在第一影格中繪製也是如此。

## SubcomposeAsyncImage {id="subcomposeasyncimage"}

`SubcomposeAsyncImage` 是 `AsyncImage` 的變體，它使用子組合（subcomposition）來為 `AsyncImagePainter` 的各個狀態提供插槽 API（slot API），而非使用 `Painter`。範例如下：

```kotlin
SubcomposeAsyncImage(
    model = "https://example.com/image.jpg",
    loading = {
        CircularProgressIndicator()
    },
    contentDescription = stringResource(R.string.description),
)
```

此外，你可以使用它的 `content` 引數與用於轉譯當前狀態的 `SubcomposeAsyncImageContent` 來處理更複雜的邏輯：

```kotlin
SubcomposeAsyncImage(
    model = "https://example.com/image.jpg",
    contentDescription = stringResource(R.string.description)
) {
    val state by painter.state.collectAsState()
    if (state is AsyncImagePainter.State.Success) {
        SubcomposeAsyncImageContent()
    } else {
        CircularProgressIndicator()
    }
}
```

!!! Note
    子組合的速度比一般組合慢，因此這個 composable 可能不適合用於 UI 中對效能要求嚴苛的部分（例如 `LazyList`）。

**何時使用此函式：**

一般而言，如果你需要觀察 `AsyncImagePainter.state`，建議優先使用 `rememberAsyncImagePainter` 而非此函式，因為它不使用子組合。

具體來說，只有當你需要觀察 `AsyncImagePainter.state`，且無法像 `rememberAsyncImagePainter` 那樣容許在首次組合與第一影格中呈現 `Empty` 狀態時，此函式才有用。`SubcomposeAsyncImage` 透過子組合來取得圖片的條件約束，因此其 `AsyncImagePainter.state` 能立即保持最新狀態。

## 觀察 AsyncImagePainter.state {id="observing-asyncimagepainterstate"}

```kotlin
val painter = rememberAsyncImagePainter("https://example.com/image.jpg")
val state by painter.state.collectAsState()

when (state) {
    is AsyncImagePainter.State.Empty,
    is AsyncImagePainter.State.Loading -> {
        CircularProgressIndicator()
    }
    is AsyncImagePainter.State.Success -> {
        Image(
            painter = painter,
            contentDescription = stringResource(R.string.description)
        )
    }
    is AsyncImagePainter.State.Error -> {
        // 顯示某些錯誤 UI。
    }
}
```

## 轉場效果 {id="transitions"}

你可以使用 `ImageRequest.Builder.crossfade` 來啟用內建的淡入淡出轉場效果：

```kotlin
AsyncImage(
    model = ImageRequest.Builder(LocalContext.current)
        .data("https://example.com/image.jpg")
        .crossfade(true)
        .build(),
    contentDescription = null,
)
```

自訂的 [`Transition`](/coil/api/coil-core/coil3.transition/-transition) 無法與 `AsyncImage`、`SubcomposeAsyncImage` 或 `rememberAsyncImagePainter` 搭配使用，因為它們需要 `View` 參照。`CrossfadeTransition` 則因內部特殊支援而能正常運作。

話雖如此，在 Compose 中仍可透過觀察 `AsyncImagePainter.state` 來建立自訂轉場效果：

```kotlin
val painter = rememberAsyncImagePainter("https://example.com/image.jpg")

val state = painter.state.collectAsState().value
if (state is AsyncImagePainter.State.Success && state.result.dataSource != DataSource.MEMORY_CACHE) {
    // 執行轉場動畫。
}

Image(
    painter = painter,
    contentDescription = stringResource(R.string.description),
)
```

請參閱 [Compose AnimatedContent](/coil/recipes#compose-animatedcontent) 以取得完整的 `AnimatedContent` 範例。

## 預覽 {id="previews"}

`AsyncImage`/`rememberAsyncImagePainter`/`SubcomposeAsyncImage` 在 Android Studio 中的預覽行為由 `LocalAsyncImagePreviewHandler` 控制。預設情況下，它會嘗試在預覽環境內照常執行請求。但由於預覽環境中停用了網路連線，因此網路 URL 一律會載入失敗。

你可以像這樣覆寫預覽行為：

```kotlin
val previewHandler = AsyncImagePreviewHandler {
    ColorImage(Color.Red.toArgb())
}

CompositionLocalProvider(LocalAsyncImagePreviewHandler provides previewHandler) {
    AsyncImage(
        model = "https://example.com/image.jpg",
        contentDescription = null,
    )
}
```

這對於在相同預覽環境下執行的 [AndroidX Compose Preview Screenshot Testing 程式庫](https://developer.android.com/studio/preview/compose-screenshot-testing) 來說也相當有用。

## Compose Multiplatform 資源 {id="compose-multiplatform-resources"}

Coil 支援透過將 `Res.getUri` 作為 `model` 參數來載入 [Compose Multiplatform Resources](https://www.jetbrains.com/help/kotlin-multiplatform-dev/compose-multiplatform-resources.html)。範例如下：

```kotlin
AsyncImage(
    model = Res.getUri("drawable/sample.jpg"),
    contentDescription = null,
)
```

!!! Note
    Coil 不支援 `Res.drawable.image` 及其他編譯期安全的參照。你必須改用 `Res.getUri("drawable/image")`。[追蹤此 issue 以獲取最新進展](https://github.com/coil-kt/coil/issues/2812)。