[//]: # (title: WebGL との相互運用性)
<primary-label ref="EAP"/>

<web-summary>
   Compose Multiplatform で WebGL を使用する方法を学びます。WebGL コンテンツをテクスチャに描画して Compose UI と並べて表示する方法や、Web アプリで JavaScript WebGL レンダラーを統合する方法について説明します。
</web-summary>

[//]: # (TODO After release change label to Experimental) 

<tldr>
    Web アプリの Compose UI に WebGL グラフィックスを含めることができます。Compose が提供する WebGL コンテキストを使用してテクスチャに描画し、他の UI 要素と並べて表示できます。
</tldr>

[WebGL](https://developer.mozilla.org/ja/docs/Web/API/WebGL_API) は、ハードウェアアクセラレーションを活用した 2D および 3D グラフィックスを描画するためのブラウザ API です。Compose Multiplatform アプリでは、以下の用途に使用できます。

* [カスタムグラフィックス](#render-a-webgl-texture): 図形、アニメーション、またはシェーダーエフェクトの描画。
* [JavaScript レンダラー](#integrate-a-javascript-webgl-renderer): 既存の JavaScript WebGL レンダラーを統合して、3D シーンやアニメーション化されたキャラクターの表示。

その他のユースケースとしては、Compose のコントロールやオーバーレイと並べてビデオフレームを表示することや、ブラウザがサポートしている場合に [HTML-in-Canvas](https://developer.chrome.com/docs/web-platform/html-in-canvas) API を介して HTML コンテンツをテクスチャとして扱う試みなどが挙げられます。

## WebGL テクスチャを描画する {id="render-a-webgl-texture"}

`WebGLRenderTarget` クラスを使用すると、WebGL でテクスチャに描画し、その結果を `Painter` オブジェクトを介して Compose 内に表示できます。
WebGL テクスチャを描画する手順は以下のとおりです。

1. `rememberWebGLRenderTarget()` を使用して `WebGLRenderTarget` インスタンスを作成します。テクスチャのサイズは、ピクセル単位の `IntSize`、または密度非依存ピクセル単位の `DpSize` で指定します。
2. `target.render()` ブロック内で、ターゲットの `webGLContext` を使用して描画します。
3. `target.painter` を `Image()` コンポーザブルに渡して、結果を表示します。

この API は、Kotlin/Wasm と Kotlin/JS の両方の Web ターゲットで動作します。次の例では、アニメーションフレームごとにテクスチャを更新して色が変化するパルス効果を生成し、それを `Image()` コンポーザブル内に表示します。これを `wasmJsMain` または `jsMain` ソースセット、あるいは共通の `webMain` ソースセットに追加し、UI から `ColorPulse()` を呼び出します。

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

## JavaScript WebGL レンダラーを統合する {id="integrate-a-javascript-webgl-renderer"}

[three.js](https://threejs.org/) などの既存の JavaScript WebGL レンダラーを使用して、Compose UI 用のコンテンツを描画できます。
レンダラーは Compose と WebGL コンテキストを共有し、ターゲットのフレームバッファに描画します。
`WebGLRenderTarget` でレンダラーを使用するには、以下のようにします。

1. Web ターゲットに応じた JavaScript 相互運用機能（[Kotlin/Wasm](https://kotlinlang.org/docs/wasm-js-interop.html) または [Kotlin/JS](https://kotlinlang.org/docs/js-interop.html)）を使用して、ライブラリの Kotlin バインディングを定義します。
2. ターゲットの `htmlCanvas` と `webGLContext` を使用してレンダラーを初期化します。キャンバスのサイズとコンテキストのライフタイムの管理は Compose に任せます。
3. `target.render()` ブロック内で `target.framebuffer` に描画します。レンダラーがグラフィックス状態をキャッシュしている場合は、描画前にそのキャッシュをリセットします。たとえば、three.js はこの目的のために `renderer.resetState()` を提供しています。
4. レンダラーを保持するコンポーザブル内で `DisposableEffect()` を使用し、コンポーザブルがコンポジションから破棄される際にレンダラーのリソースを解放します。クリーンアップ処理によって共有 WebGL コンテキストが変更される場合は、その後に `target.markGLStateStale()` を呼び出します。

以下の例では、初期化済みの three.js レンダラーを使用してフレームを描画します。
ここで、`target` は `WebGLRenderTarget`、`renderer`、`scene`、`camera` は three.js のオブジェクト、`threeTarget` は three.js のレンダーターゲットであり、その寸法は `target.size` と一致します。

```kotlin
target.render {
    renderer.resetState()
    renderer.setRenderTargetFramebuffer(threeTarget, target.framebuffer)
    renderer.setRenderTarget(threeTarget)
    try {
        renderer.render(scene, camera)
    } finally {
        // Compose 用のデフォルトフレームバッファを復元する
        renderer.setRenderTarget(null)
    }
}
```

同じコンポーザブル内でレンダラーをクリーンアップします。

```kotlin
DisposableEffect(renderer, target) {
    onDispose {
        renderer.dispose()
        target.markGLStateStale()
    }
}
```