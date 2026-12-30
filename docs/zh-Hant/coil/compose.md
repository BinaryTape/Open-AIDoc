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

`model` 可以是 `ImageRequest.data` 的值，或者是 `ImageRequest` 本身。`contentDescription` 則用於設定無障礙服務所使用的文字，以描述該圖片所代表的內容。

## AsyncImage {id="asyncimage"}

`AsyncImage` 是一個非同步執行圖片請求並轉譯結果的 composable。它支援與標準 `Image` composable 相同的引數，此外還支援設定 `placeholder`/`error`/`fallback` painter 以及 `onLoading`/`onSuccess`/`onError` 回呼。以下範例展示了如何載入帶有圓形裁切、淡入淡出效果並設定佔位符號的圖片：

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

在大多數情況下，建議優先使用 `AsyncImage`。它會根據 composable 的約束條件以及所提供的 `ContentScale`，正確判斷載入圖片應具備的大小。

## rememberAsyncImagePainter {id="rememberasyncimagepainter"}

在內部實作中，`AsyncImage` 與 `SubcomposeAsyncImage` 均使用 `rememberAsyncImagePainter` 來載入 `model`。如果您需要的是 `Painter` 而非 composable，可以使用 `rememberAsyncImagePainter` 來載入圖片：

```kotlin
val painter = rememberAsyncImagePainter("https://example.com/image.jpg")
```

`rememberAsyncImagePainter` 比 `AsyncImage` 和 `SubcomposeAsyncImage` 更具彈性，但也有一些缺點（請參閱下方說明）。

**何時使用此函式：**

當您需要 `Painter` 而非 composable、需要觀察 `AsyncImagePainter.state` 並依據狀態繪製不同的 composable，或是需要使用 `AsyncImagePainter.restart` 手動重啟圖片請求時，此函式非常實用。

與 `AsyncImage` 不同，`rememberAsyncImagePainter` 不會從 composable 的螢幕約束推論請求大小。如果您未在請求上設定大小，預設為 `Size.ORIGINAL`。若要根據版面配置約束來決定圖片大小，請如下所示使用 `rememberConstraintsSizeResolver`。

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

另一個缺點是，使用 `rememberAsyncImagePainter` 時，首次 composition 的 `AsyncImagePainter.state` 將一律為 `AsyncImagePainter.State.Empty`——即使該圖片已存在於記憶體快取中且會在第一影格繪製。

## SubcomposeAsyncImage {id="subcomposeasyncimage"}

`SubcomposeAsyncImage` 是 `AsyncImage` 的變形，它使用 subcomposition（子組合）為 `AsyncImagePainter` 的各種狀態提供插槽 API (slot API)，而非使用 `Painter`。以下是一個範例：

```kotlin
SubcomposeAsyncImage(
    model = "https://example.com/image.jpg",
    loading = {
        CircularProgressIndicator()
    },
    contentDescription = stringResource(R.string.description),
)
```

此外，您可以透過其 `content` 引數與用於轉譯目前狀態的 `SubcomposeAsyncImageContent` 來實現更複雜的邏輯：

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
    Subcomposition 比一般的 composition 慢，因此此 composable 可能不適合用於 UI 中對效能要求極高的部分（例如 `LazyList`）。

**何時使用此函式：**

一般而言，如果您需要觀察 `AsyncImagePainter.state`，建議優先使用 `rememberAsyncImagePainter` 而非此函式，因為它不會使用 subcomposition。

具體來說，僅當您需要觀察 `AsyncImagePainter.state`，且無法像 `rememberAsyncImagePainter` 那樣容許在首次 composition 與第一影格為 `Empty` 時，此函式才適用。`SubcomposeAsyncImage` 使用 subcomposition 來取得圖片的約束條件，因此其 `AsyncImagePainter.state` 能立即維持在最新狀態。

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
        // 顯示錯誤 UI。
    }
}
```

## 轉場 (Transitions) {id="transitions"}

您可以使用 `ImageRequest.Builder.crossfade` 啟用內建的淡入淡出 (crossfade) 轉場：

```kotlin
AsyncImage(
    model = ImageRequest.Builder(LocalContext.current)
        .data("https://example.com/image.jpg")
        .crossfade(true)
        .build(),
    contentDescription = null,
)
```

自訂 [`Transition`](/coil/api/coil-core/coil3.transition/-transition) 無法與 `AsyncImage`、`SubcomposeAsyncImage` 或 `rememberAsyncImagePainter` 搭配使用，因為它們需要 `View` 的參照。而 `CrossfadeTransition` 則因內部特殊支援而可正常運作。

話雖如此，仍可透過觀察 `AsyncImagePainter.state` 在 Compose 中建立自訂轉場：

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

有關完整的 `AnimatedContent` 範例，請參閱 [Compose AnimatedContent](/coil/recipes#compose-animatedcontent)。

## 預覽 {id="previews"}

Android Studio 對於 `AsyncImage`/`rememberAsyncImagePainter`/`SubcomposeAsyncImage` 的預覽行為由 `LocalAsyncImagePreviewHandler` 控制。預設情況下，它會嘗試在預覽環境內正常執行請求。由於預覽環境中停用了網路存取，因此網路 URL 將一律失敗。

您可以像這樣覆寫預覽行為：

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

這對於在相同預覽環境中執行的 [AndroidX Compose 預覽螢幕截圖測試程式庫 (Compose Preview Screenshot Testing library)](https://developer.android.com/studio/preview/compose-screenshot-testing) 也很有用。

## Compose Multiplatform 資源 {id="compose-multiplatform-resources"}

Coil 支援使用 `Res.getUri` 作為 `model` 參數來載入 [Compose Multiplatform Resources](https://www.jetbrains.com/help/kotlin-multiplatform-dev/compose-multiplatform-resources.html)。範例如下：

```kotlin
AsyncImage(
    model = Res.getUri("drawable/sample.jpg"),
    contentDescription = null,
)
```

!!! Note
    Coil 不支援 `Res.drawable.image` 和其他編譯期安全參照。您必須改為使用 `Res.getUri("drawable/image")`。[關注此問題以獲取最新動態](https://github.com/coil-kt/coil/issues/2812)。