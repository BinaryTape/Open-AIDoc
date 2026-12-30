# Compose

要添加对 [Compose UI](https://www.jetbrains.com/compose-multiplatform/) 的支持，请导入扩展库：

```kotlin
implementation("io.coil-kt.coil3:coil-compose:3.7.0")
```

然后使用 `AsyncImage` 可组合项加载并显示图片：

```kotlin
AsyncImage(
    model = "https://example.com/image.jpg",
    contentDescription = null,
)
```

`model` 可以是 `ImageRequest.data` 的值，也可以是 `ImageRequest` 本身。`contentDescription` 用于设置无障碍服务所使用的文本，以描述该图片表示的内容。

## AsyncImage {id="asyncimage"}

`AsyncImage` 是一个异步执行图片请求并渲染结果的可组合项。它支持与标准 `Image` 可组合项相同的实参，此外，它还支持设置 `placeholder`/`error`/`fallback` painter 以及 `onLoading`/`onSuccess`/`onError` 回调。以下是一个使用圆形裁剪、淡入淡出并设置占位符加载图片的示例：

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

**何时使用此函数：**

在大多数情况下建议优先使用 `AsyncImage`。它能根据可组合项的约束和提供的 `ContentScale` 正确确定图片加载的尺寸。

## rememberAsyncImagePainter {id="rememberasyncimagepainter"}

在内部，`AsyncImage` 和 `SubcomposeAsyncImage` 都会使用 `rememberAsyncImagePainter` 来加载 `model`。如果你需要的是 `Painter` 而不是可组合项，可以使用 `rememberAsyncImagePainter` 来加载图片：

```kotlin
val painter = rememberAsyncImagePainter("https://example.com/image.jpg")
```

`rememberAsyncImagePainter` 比 `AsyncImage` 和 `SubcomposeAsyncImage` 更灵活，但也有几个缺点（见下文）。

**何时使用此函数：**

如果你需要 `Painter` 而不是可组合项，或者需要观察 `AsyncImagePainter.state` 并据此绘制不同的可组合项，亦或是需要使用 `AsyncImagePainter.restart` 手动重新启动图片请求时，此函数非常有用。

与 `AsyncImage` 不同，`rememberAsyncImagePainter` 不会从可组合项的屏幕约束中推断请求尺寸。如果你未在请求中设置尺寸，它将默认为 `Size.ORIGINAL`。要根据布局约束调整图片尺寸，请使用 `rememberConstraintsSizeResolver`，如下所示：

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

另一个缺点是，使用 `rememberAsyncImagePainter` 时，在首次组合（composition）中 `AsyncImagePainter.state` 始终为 `AsyncImagePainter.State.Empty` —— 即使图片已存在于内存缓存中且会在第一帧绘制。

## SubcomposeAsyncImage {id="subcomposeasyncimage"}

`SubcomposeAsyncImage` 是 `AsyncImage` 的一个变体，它使用子组合（subcomposition）为 `AsyncImagePainter` 的状态提供插槽 API（slot API），而不是使用 `Painter`。以下是一个示例：

```kotlin
SubcomposeAsyncImage(
    model = "https://example.com/image.jpg",
    loading = {
        CircularProgressIndicator()
    },
    contentDescription = stringResource(R.string.description),
)
```

此外，你还可以使用其 `content` 实参和用于渲染当前状态的 `SubcomposeAsyncImageContent` 来实现更复杂的逻辑：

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
    子组合比常规组合更慢，因此此可组合项可能不适合 UI 中对性能要求极高的部分（例如 `LazyList`）。

**何时使用此函数：**

通常情况下，如果需要观察 `AsyncImagePainter.state`，建议优先使用 `rememberAsyncImagePainter` 而不是此函数，因为前者不使用子组合。

具体来说，仅当你需要观察 `AsyncImagePainter.state`，且不能像使用 `rememberAsyncImagePainter` 那样允许其在首次组合和第一帧中为 `Empty` 时，此函数才有用。`SubcomposeAsyncImage` 使用子组合来获取图片的约束，因此其 `AsyncImagePainter.state` 会立即保持最新。

## 观察 AsyncImagePainter.state {id="observing-asyncimagepainterstate"}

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
        // 显示一些错误 UI。
    }
}
```

## 过渡 (Transitions) {id="transitions"}

你可以使用 `ImageRequest.Builder.crossfade` 启用内置的淡入淡出过渡：

```kotlin
AsyncImage(
    model = ImageRequest.Builder(LocalContext.current)
        .data("https://example.com/image.jpg")
        .crossfade(true)
        .build(),
    contentDescription = null,
)
```

自定义 [`Transition`](/coil/api/coil-core/coil3.transition/-transition) 无法与 `AsyncImage`、`SubcomposeAsyncImage` 或 `rememberAsyncImagePainter` 一起使用，因为它们需要 `View` 引用。`CrossfadeTransition` 之所以可用是因为有特殊的内部支持。

话虽如此，在 Compose 中仍然可以通过观察 `AsyncImagePainter.state` 来创建自定义过渡效果：

```kotlin
val painter = rememberAsyncImagePainter("https://example.com/image.jpg")

val state = painter.state.collectAsState().value
if (state is AsyncImagePainter.State.Success && state.result.dataSource != DataSource.MEMORY_CACHE) {
    // 执行过渡动画。
}

Image(
    painter = painter,
    contentDescription = stringResource(R.string.description),
)
```

有关完整的 `AnimatedContent` 示例，请参阅 [Compose AnimatedContent](/coil/recipes#compose-animatedcontent)。

## 预览 (Previews) {id="previews"}

`AsyncImage`/`rememberAsyncImagePainter`/`SubcomposeAsyncImage` 在 Android Studio 中的预览行为由 `LocalAsyncImagePreviewHandler` 控制。默认情况下，它将尝试在预览环境中正常执行请求。由于预览环境中禁用了网络访问，因此网络 URL 请求始终会失败。

你可以像这样重写预览行为：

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

这对于在同一预览环境中执行的 [AndroidX Compose 预览屏幕截图测试库](https://developer.android.com/studio/preview/compose-screenshot-testing)也很有用。

## Compose Multiplatform 资源 {id="compose-multiplatform-resources"}

Coil 支持通过将 `Res.getUri` 用作 `model` 形参来加载 [Compose Multiplatform 资源](https://www.jetbrains.com/help/kotlin-multiplatform-dev/compose-multiplatform-resources.html)。示例：

```kotlin
AsyncImage(
    model = Res.getUri("drawable/sample.jpg"),
    contentDescription = null,
)
```

!!! Note
    Coil 不支持 `Res.drawable.image` 及其他编译安全的引用方式。你必须改用 `Res.getUri("drawable/image")`。[关注此问题以获取最新动态](https://github.com/coil-kt/coil/issues/2812)。