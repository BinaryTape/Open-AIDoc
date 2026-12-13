# SVG

SVGサポートを追加するには、拡張ライブラリをインポートします:

```kotlin
implementation("io.coil-kt.coil3:coil-svg:3.7.0")
```

設定はこれだけです！`ImageLoader` が自動的に SVG を検出してデコードします。Coil はファイルの先頭 1 KB 内にある `<svg ` マーカーを検索することで SVG を検出します。これにより、ほとんどのケースがカバーされます。SVG が自動的に検出されない場合は、リクエストに対して明示的に `Decoder` を設定できます:

```kotlin
imageView.load("/path/to/svg") {
    decoderFactory { result, options, _ -> SvgDecoder(result.source, options) }
}
```

オプションとして、`ImageLoader` の構築時にコンポーネントレジストリへ手動でデコーダーを追加することもできます:

```kotlin
val imageLoader = ImageLoader.Builder(context)
    .components {
        add(SvgDecoder.Factory())
    }
    .build()
```