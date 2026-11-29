[//]: # (title: WebGL 互通性)
<primary-label ref="EAP"/>

<web-summary>
   了解如何將 WebGL 與 Compose Multiplatform 搭配使用：
   將 WebGL 內容繪製到紋理中、與 Compose UI 一同顯示，並在 Web 應用程式中整合 JavaScript WebGL 渲染器。
</web-summary>

[//]: # (TODO After release change label to Experimental) 

<tldr>
    你可以在 Web 應用程式的 Compose UI 中納入 WebGL 圖形。使用 Compose 提供的 WebGL 上下文繪製到紋理中，
    然後將其與其他 UI 元素一同顯示。
</tldr>

[WebGL](https://developer.mozilla.org/en-US/docs/Web/API/WebGL_API) 是一個用於渲染硬體加速 2D 與 3D 圖形的瀏覽器 API。在 Compose Multiplatform 應用程式中，你可以將其用於：

* [自訂圖形](#render-a-webgl-texture)：繪製形狀、動畫或著色器效果。
* [JavaScript 渲染器](#integrate-a-javascript-webgl-renderer)：整合現有的 JavaScript WebGL 渲染器以顯示 3D 場景或動畫角色。

其他使用案例包括在 Compose 控制項和疊加層旁顯示影片畫格，
或在瀏覽器支援的情況下，透過 [HTML-in-Canvas](https://developer.chrome.com/docs/web-platform/html-in-canvas)
API 將 HTML 內容作為紋理進行實驗。

## 渲染 WebGL 紋理 {id="render-a-webgl-texture"}

`WebGLRenderTarget` 類別可讓你使用 WebGL 繪製到紋理中，並透過 `Painter` 物件在 Compose 中顯示結果。
若要渲染 WebGL 紋理：

1. 使用 `rememberWebGLRenderTarget()` 建立 `WebGLRenderTarget` 執行個體。
   使用像素單位的 `IntSize`
   或密度無關像素單位的 `DpSize` 指定紋理大小。
2. 在 `target.render()` 區塊中使用目標的 `webGLContext` 進行繪製。
3. 將 `target.painter` 傳遞給 `Image()` 可組合項以顯示結果。

此 API 同時適用於 Kotlin/Wasm 與 Kotlin/JS Web 目標。以下範例在每個動畫畫格上更新紋理以產生脈衝色彩，並將其顯示在 `Image()` 可組合項內。請將其新增至 `wasmJsMain` 或 `jsMain` 原始碼集，
或共用的 `webMain` 原始碼集中，並從你的 UI 呼叫 `ColorPulse()`：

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
                        // 以脈衝顏色填滿紋理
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

## 整合 JavaScript WebGL 渲染器 {id="integrate-a-javascript-webgl-renderer"}

你可以使用現有的 JavaScript WebGL 渲染器（例如 [three.js](https://threejs.org/)）為 Compose UI 繪製內容。
該渲染器會與 Compose 共享 WebGL 上下文，並繪製到目標的 framebuffer 中。
若要將渲染器與 `WebGLRenderTarget` 搭配使用：

1. 針對你的 Web 目標使用 JavaScript 互通性來為程式庫定義 Kotlin 繫結：
   [Kotlin/Wasm](https://kotlinlang.org/docs/wasm-js-interop.html) 或
   [Kotlin/JS](https://kotlinlang.org/docs/js-interop.html)。
2. 使用目標的 `htmlCanvas` 和 `webGLContext` 初始化渲染器。
   讓 Compose 管理畫布大小和上下文的生命週期。
3. 在 `target.render()` 區塊內繪製到 `target.framebuffer` 中。
   如果渲染器會快取圖形狀態，請在繪製前重設該快取。
   例如，three.js 為此提供了 `renderer.resetState()`。
4. 在擁有該渲染器的可組合項中，使用 `DisposableEffect()` 在可組合項離開組合時釋放渲染器的資源。
   如果清理作業修改了共享的 WebGL 上下文，請在之後呼叫 `target.markGLStateStale()`。

以下範例使用已初始化的 three.js 渲染器繪製畫格。
在此範例中，`target` 是一個 `WebGLRenderTarget`；`renderer`、`scene` 和 `camera` 是你的 three.js 物件；
`threeTarget` 是 three.js 的渲染目標，其尺寸與 `target.size` 相符。

```kotlin
target.render {
    renderer.resetState()
    renderer.setRenderTargetFramebuffer(threeTarget, target.framebuffer)
    renderer.setRenderTarget(threeTarget)
    try {
        renderer.render(scene, camera)
    } finally {
        // 還原 Compose 的預設 framebuffer
        renderer.setRenderTarget(null)
    }
}
```

在同一個可組合項中清理渲染器：

```kotlin
DisposableEffect(renderer, target) {
    onDispose {
        renderer.dispose()
        target.markGLStateStale()
    }
}
```