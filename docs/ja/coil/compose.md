# Compose

[Compose UI](https://www.jetbrains.com/compose-multiplatform/) のサポートを追加するには、拡張ライブラリをインポートします:

```kotlin
implementation("io.coil-kt.coil3:coil-compose:3.7.0")
```

次に、`AsyncImage` コンポーザブルを使用して画像を読み込み、表示します:

```kotlin
AsyncImage(
    model = "https://example.com/image.jpg",
    contentDescription = null,
)
```

`model` には、`ImageRequest.data` の値、または `ImageRequest` 自体を指定できます。`contentDescription` は、この画像が何を表しているかを説明するためにアクセシビリティサービスによって使用されるテキストを設定します。

## AsyncImage {id="asyncimage"}

`AsyncImage` は、画像リクエストを非同期で実行し、結果をレンダリングするコンポーザブルです。標準の `Image` コンポーザブルと同じ引数をサポートするほか、`placeholder`/`error`/`fallback` の各 Painter や、`onLoading`/`onSuccess`/`onError` コールバックの設定にも対応しています。円形クロップ、クロスフェードを適用し、プレースホルダーを設定して画像を読み込む例を以下に示します:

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

**この関数を使用するタイミング:**

ほとんどのケースでは `AsyncImage` の使用が推奨されます。コンポーザブルの制約と指定された `ContentScale` に基づいて、画像を読み込むべきサイズを正しく決定します。

## rememberAsyncImagePainter {id="rememberasyncimagepainter"}

内部的には、`AsyncImage` と `SubcomposeAsyncImage` は `model` を読み込むために `rememberAsyncImagePainter` を使用しています。コンポーザブルではなく `Painter` が必要な場合は、`rememberAsyncImagePainter` を使用して画像を読み込むことができます:

```kotlin
val painter = rememberAsyncImagePainter("https://example.com/image.jpg")
```

`rememberAsyncImagePainter` は `AsyncImage` や `SubcomposeAsyncImage` よりも柔軟ですが、いくつかの欠点があります（後述）。

**この関数を使用するタイミング:**

コンポーザブルの代わりに `Painter` が必要な場合や、`AsyncImagePainter.state` を監視してそれに基づいて異なるコンポーザブルを描画する必要がある場合、または `AsyncImagePainter.restart` を使用して手動で画像リクエストを再開する必要がある場合に便利です。

`AsyncImage` とは異なり、`rememberAsyncImagePainter` はコンポーザブルの画面上の制約からリクエストサイズを推測しません。リクエストにサイズを設定しない場合、デフォルトで `Size.ORIGINAL` になります。レイアウトの制約から画像のサイズを決定するには、以下のように `rememberConstraintsSizeResolver` を使用します。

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

もう一つの欠点は、`rememberAsyncImagePainter` を使用すると、画像がメモリキャッシュに存在し最初のフレームで描画される場合であっても、最初のコンポジション（composition）において `AsyncImagePainter.state` が常に `AsyncImagePainter.State.Empty` になることです。

## SubcomposeAsyncImage {id="subcomposeasyncimage"}

`SubcomposeAsyncImage` は、`Painter` を使用する代わりに、サブコンポジション（subcomposition）を使用して `AsyncImagePainter` の状態に対するスロット API を提供する `AsyncImage` のバリアントです。以下に例を示します:

```kotlin
SubcomposeAsyncImage(
    model = "https://example.com/image.jpg",
    loading = {
        CircularProgressIndicator()
    },
    contentDescription = stringResource(R.string.description),
)
```

さらに、`content` 引数と、現在の状態を描画する `SubcomposeAsyncImageContent` を使用して、より複雑なロジックを実装することもできます:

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
    サブコンポジションは通常のコンポジションよりも低速であるため、このコンポーザブルは UI のパフォーマンスが重要となる部分（例: `LazyList`）には適さない場合があります。

**この関数を使用するタイミング:**

`AsyncImagePainter.state` を監視する必要がある場合は、サブコンポジションを使用しない `rememberAsyncImagePainter` の方を一般的に優先して使用してください。

具体的には、この関数は `AsyncImagePainter.state` を監視する必要があり、かつ `rememberAsyncImagePainter` のように最初のコンポジションや最初のフレームで `Empty` になってほしくない場合にのみ有用です。`SubcomposeAsyncImage` はサブコンポジションを使用して画像の制約を取得するため、その `AsyncImagePainter.state` は即座に最新の状態になります。

## Observing AsyncImagePainter.state {id="observing-asyncimagepainterstate"}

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
        // Show some error UI.
    }
}
```

## Transitions {id="transitions"}

`ImageRequest.Builder.crossfade` を使用して、組み込みのクロスフェードトランジションを有効にできます:

```kotlin
AsyncImage(
    model = ImageRequest.Builder(LocalContext.current)
        .data("https://example.com/image.jpg")
        .crossfade(true)
        .build(),
    contentDescription = null,
)
```

カスタムの [`Transition`](/coil/api/coil-core/coil3.transition/-transition) は、`View` の参照を必要とするため、`AsyncImage`、`SubcomposeAsyncImage`、または `rememberAsyncImagePainter` では動作しません。`CrossfadeTransition` は、内部的な特別なサポートがあるため動作します。

とはいえ、`AsyncImagePainter.state` を監視することで、Compose 内でカスタムトランジションを作成することが可能です:

```kotlin
val painter = rememberAsyncImagePainter("https://example.com/image.jpg")

val state = painter.state.collectAsState().value
if (state is AsyncImagePainter.State.Success && state.result.dataSource != DataSource.MEMORY_CACHE) {
    // Perform the transition animation.
}

Image(
    painter = painter,
    contentDescription = stringResource(R.string.description),
)
```

完全な `AnimatedContent` の例については、[Compose AnimatedContent](/coil/recipes#compose-animatedcontent) を参照してください。

## Previews {id="previews"}

`AsyncImage`/`rememberAsyncImagePainter`/`SubcomposeAsyncImage` に対する Android Studio のプレビュー動作は、`LocalAsyncImagePreviewHandler` によって制御されます。デフォルトでは、プレビュー環境内で通常どおりリクエストを実行しようとします。プレビュー環境ではネットワークアクセスが無効になっているため、ネットワーク URL は常に失敗します。

プレビューの動作は以下のようにオーバーライドできます:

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

これは、同じプレビュー環境で実行される [AndroidX の Compose Preview Screenshot Testing ライブラリ](https://developer.android.com/studio/preview/compose-screenshot-testing) にも有用です。

## Compose Multiplatform Resources {id="compose-multiplatform-resources"}

Coil は、`model` パラメータとして `Res.getUri` を使用することで、[Compose Multiplatform Resources](https://www.jetbrains.com/help/kotlin-multiplatform-dev/compose-multiplatform-resources.html) の読み込みをサポートしています。例:

```kotlin
AsyncImage(
    model = Res.getUri("drawable/sample.jpg"),
    contentDescription = null,
)
```

!!! Note
    `Res.drawable.image` やその他のコンパイルセーフな参照は、Coil ではサポートされていません。代わりに `Res.getUri("drawable/image")` を使用する必要があります。[最新情報についてはこちらの Issue をご確認ください](https://github.com/coil-kt/coil/issues/2812)。