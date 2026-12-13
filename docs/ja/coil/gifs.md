# GIF

**この機能は Android でのみ利用可能です。**

Glide とは異なり、GIF はデフォルトではサポートされていません。ただし、Coil には GIF をサポートするための拡張ライブラリが用意されています。

GIF のサポートを追加するには、拡張ライブラリをインポートします:

```kotlin
implementation("io.coil-kt.coil3:coil-gif:3.7.0")
```

これだけで完了です！`ImageLoader` はファイルヘッダーを使用して GIF を自動的に検出し、正しくデコードします。

任意で、`ImageLoader` の構築時にコンポーネントレジストリへ手動でデコーダーを追加することもできます:

```kotlin
val imageLoader = ImageLoader.Builder(context)
    .components {
        if (SDK_INT >= 28) {
            add(AnimatedImageDecoder.Factory())
        } else {
            add(GifDecoder.Factory())
        }
    }
    .build()
```

GIF の各フレームのピクセルデータを変換（Transform）する方法については、[AnimatedTransformation](/coil/api/coil-gif/coil3.gif/-animated-transformation) を参照してください。

!!! Note
    Coil には、GIF のデコードをサポートする2つの独立したデコーダーが含まれています。`GifDecoder` はすべての API レベルをサポートしていますが、低速です。`AnimatedImageDecoder` は Android の [ImageDecoder](https://developer.android.com/reference/android/graphics/ImageDecoder) API を利用しており、API 28 以降でのみ利用可能です。`AnimatedImageDecoder` は `GifDecoder` よりも高速で、アニメーション WebP 画像やアニメーション HEIF 画像シーケンスのデコードもサポートしています。