[//]: # (title: WebGL相互運用性)
<primary-label ref="Experimental"/>

<web-summary>
   Compose MultiplatformでWebGLを使用する方法を学びます：
   WebGLコンテンツをテクスチャに描画し、Compose UIと並べて表示したり、WebアプリにJavaScriptのWebGLレンダラーを統合したりできます。
</web-summary>

<tldr>
    WebアプリのCompose UI内にWebGLグラフィックスを含めることができます。Composeが提供するWebGLコンテキストを使用してテクスチャに描画し、
    他のUI要素と一緒に表示します。
</tldr>

[WebGL](https://developer.mozilla.org/ja/docs/Web/API/WebGL_API)は、ハードウェアアクセラレーションを活用した2Dおよび3DグラフィックスをレンダリングするためのブラウザAPIです。Compose Multiplatformアプリでは、以下の用途に使用できます：

* [カスタムグラフィックス](#render-a-webgl-texture): 図形、アニメーション、またはシェーダーエフェクトの描画。
* [JavaScriptレンダラー](#integrate-a-javascript-webgl-renderer): 既存のJavaScript WebGLレンダラーを統合して、3Dシーンやアニメーションキャラクターを表示。

その他のユースケースとして、Composeのコントロールやオーバーレイと並べて動画フレームを表示したり、ブラウザがサポートしている場合に[HTML-in-Canvas](https://developer.chrome.com/docs/web-platform/html-in-canvas) APIを通じてHTMLコンテンツをテクスチャとして試したりすることも含まれます。

## WebGLテクスチャをレンダリングする {id="render-a-webgl-texture"}

`WebGLRenderTarget` クラスを使用すると、WebGLを使ってテクスチャに描画し、その結果を `Painter` オブジェクトを通じてComposeに表示できます。
WebGLテクスチャをレンダリングする手順は以下のとおりです：

1. `rememberWebGLRenderTarget()` を使って `WebGLRenderTarget` インスタンスを作成します。
   テクスチャのサイズは、ピクセル単位の `IntSize`
   または密度非依存ピクセル単位の `DpSize` を使用して指定します。
2. `target.render()` ブロック内で、ターゲットの `webGLContext` を使って描画します。
3. 結果を表示するために、`target.painter` を `Image()` コンポーザブルに渡します。

このAPIは、Kotlin/WasmとKotlin/JSの両方のWebターゲットで動作します。次の例では、各アニメーションフレームでテクスチャを更新して色が明滅する（パルス）ようなエフェクトを生成し、それを `Image()` コンポーザブル内に表示します。これを `wasmJsMain` または `jsMain` ソースセット、あるいは共通の `webMain` ソースセットに追加し、UIから `ColorPulse()` を呼び出してください：

```kotlin
import androidx.compose.foundation.Image
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.withFrameNanos
import androidx.compose.ui.ExperimentalComposeUiApi
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.platform.webgl.rememberWebGLRenderTarget
import androidx.compose.ui.unit.IntSize
import androidx.compose.ui.unit.dp
import kotlin.math.sin
import org.khronos.webgl.WebGLRenderingContext

@OptIn(ExperimentalComposeUiApi::class)
@Composable
fun ColorPulse() {
    val target = rememberWebGLRenderTarget(IntSize(64, 64))

    if (target == null) {
        Text("WebGL rendering is unavailable")
        return
    }

    LaunchedEffect(target) {
        var phase = 0f
        var previousFrameTimeNanos = 0L

        while (true) {
            withFrameNanos { frameTimeNanos ->
                target.render {
                    val deltaNanos = if (previousFrameTimeNanos == 0L) {
                        0L
                    } else {
                        frameTimeNanos - previousFrameTimeNanos
                    }
                    previousFrameTimeNanos = frameTimeNanos
                    phase += deltaNanos / 1_000_000_000f * 1.5f
                    val level = sin(phase) * 0.5f + 0.5f

                    with(target.webGLContext) {
                        // テクスチャをパルスカラーで塗りつぶす
                        disable(WebGLRenderingContext.SCISSOR_TEST)
                        clearColor(0.15f * level, 0.55f * level, level, level)
                        clear(WebGLRenderingContext.COLOR_BUFFER_BIT)
                    }
                }
            }
        }
    }

    Image(
        painter = target.painter,
        contentDescription = "Pulsing blue WebGL texture",
        modifier = Modifier.size(200.dp).clip(RoundedCornerShape(16.dp))
    )
}
```

## JavaScript WebGLレンダラーを統合する {id="integrate-a-javascript-webgl-renderer"}

[three.js](https://threejs.org/) などの既存のJavaScript WebGLレンダラーを使用して、Compose UI用のコンテンツを描画できます。
レンダラーはComposeとWebGLコンテキストを共有し、ターゲットのフレームバッファに描画します。
`WebGLRenderTarget` でレンダラーを使用する手順は以下のとおりです：

1. 対象のWebターゲットに応じて、JavaScript相互運用機能（[Kotlin/Wasm](https://kotlinlang.org/docs/wasm-js-interop.html) または [Kotlin/JS](https://kotlinlang.org/docs/js-interop.html)）を使用してライブラリ用のKotlinバインディングを定義します。
2. ターゲットの `htmlCanvas` と `webGLContext` を使ってレンダラーを初期化します。
   キャンバスのサイズとコンテキストのライフタイムの管理はComposeに任せます。
3. `target.render()` ブロック内で `target.framebuffer` に描画します。
   レンダラーがグラフィックス状態をキャッシュしている場合は、描画する前にそのキャッシュをリセットしてください。
   例えば、three.jsではこの目的のために `renderer.resetState()` が提供されています。
4. レンダラーを保持するコンポーザブル内で `DisposableEffect()` を使用し、コンポーザブルがコンポジションから離脱するときにレンダラーのリソースを解放します。
   クリーンアップ処理によって共有WebGLコンテキストが変更される場合は、その後に `target.markGLStateStale()` を呼び出します。

以下の例は、初期化されたthree.jsレンダラーを使用してフレームを描画します。
ここで、`target` は `WebGLRenderTarget` です。`renderer`、`scene`、`camera` はthree.jsのオブジェクトです。
`threeTarget` はthree.js用のレンダーターゲットであり、そのサイズは `target.size` と一致します。

```kotlin
target.render {
    renderer.resetState()
    renderer.setRenderTargetFramebuffer(threeTarget, target.framebuffer)
    renderer.setRenderTarget(threeTarget)
    try {
        renderer.render(scene, camera)
    } finally {
        // Compose用のデフォルトフレームバッファを復元する
        renderer.setRenderTarget(null)
    }
}
```

同じコンポーザブル内でレンダラーをクリーンアップします：

```kotlin
DisposableEffect(renderer, target) {
    onDispose {
        renderer.dispose()
        target.markGLStateStale()
    }
}
```