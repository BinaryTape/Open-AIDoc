[//]: # (title: WebGL 互操作性)
<primary-label ref="EAP"/>

<web-summary>
   了解如何在 Compose Multiplatform 中使用 WebGL：
   将 WebGL 内容绘制到纹理中，与 Compose UI 一同显示，并在 Web 应用中集成 JavaScript WebGL 渲染器。
</web-summary>

[//]: # (TODO After release change label to Experimental) 

<tldr>
    你可以在 Web 应用的 Compose UI 中包含 WebGL 图形。使用 Compose 提供的 WebGL 上下文绘制到纹理中，
    然后将其与其他 UI 元素一同显示。
</tldr>

[WebGL](https://developer.mozilla.org/en-US/docs/Web/API/WebGL_API) 是一种用于渲染硬件加速 2D 和 3D 图形的浏览器 API。在 Compose Multiplatform 应用中，你可以将其用于：

* [自定义图形](#render-a-webgl-texture)：绘制形状、动画或着色器效果。
* [JavaScript 渲染器](#integrate-a-javascript-webgl-renderer)：集成现有的 JavaScript WebGL 渲染器以显示 3D 场景或动画角色。

其他用例包括与 Compose 控件和浮层一同显示视频帧，或者在浏览器支持的情况下，通过 [HTML-in-Canvas](https://developer.chrome.com/docs/web-platform/html-in-canvas) API 尝试将 HTML 内容用作纹理。

## 渲染 WebGL 纹理 {id="render-a-webgl-texture"}

`WebGLRenderTarget` 类允许你使用 WebGL 绘制到纹理中，并通过 `Painter` 对象在 Compose 中显示结果。
若要渲染 WebGL 纹理：

1. 使用 `rememberWebGLRenderTarget()` 创建一个 `WebGLRenderTarget` 实例。
   使用像素为单位的 `IntSize`
   或密度无关像素为单位的 `DpSize` 指定纹理大小。
2. 在 `target.render()` 代码块中，使用 target 的 `webGLContext` 进行绘制。
3. 将 `target.painter` 传递给 `Image()` composable 以显示结果。

该 API 同时适用于 Kotlin/Wasm 和 Kotlin/JS Web 目标。以下示例在每个动画帧上更新纹理以产生脉动色彩，并将其显示在 `Image()` composable 中。将其添加到 `wasmJsMain` 或 `jsMain` 源集，或共享的 `webMain` 源集中，然后在你的 UI 中调用 `ColorPulse()`：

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
                        // 用脉动色彩填充纹理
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

## 集成 JavaScript WebGL 渲染器 {id="integrate-a-javascript-webgl-renderer"}

你可以使用现有的 JavaScript WebGL 渲染器（例如 [three.js](https://threejs.org/)）为你的 Compose UI 绘制内容。
该渲染器与 Compose 共享 WebGL 上下文，并绘制到 target 的帧缓冲区中。
若要将渲染器与 `WebGLRenderTarget` 结合使用：

1. 使用适合你的 Web 目标的 JavaScript 互操作性为库定义 Kotlin 绑定：
   [Kotlin/Wasm](https://kotlinlang.org/docs/wasm-js-interop.html) 或
   [Kotlin/JS](https://kotlinlang.org/docs/js-interop.html)。
2. 使用 target 的 `htmlCanvas` 和 `webGLContext` 初始化渲染器。
   让 Compose 管理画布大小和上下文生命周期。
3. 在 `target.render()` 代码块中绘制到 `target.framebuffer`。
   如果渲染器缓存了图形状态，请在绘制前重置该缓存。
   例如，three.js 为此提供了 `renderer.resetState()`。
4. 在拥有该渲染器的 composable 中，使用 `DisposableEffect()` 在 composable 离开组合 (composition) 时释放渲染器的资源。
   如果清理操作修改了共享的 WebGL 上下文，请在此后调用 `target.markGLStateStale()`。

以下示例使用已初始化的 three.js 渲染器绘制一帧。
在此处，`target` 是一个 `WebGLRenderTarget`；`renderer`、`scene` 和 `camera` 是你的 three.js 对象；
`threeTarget` 是 three.js 的渲染目标，其尺寸与 `target.size` 匹配。

```kotlin
target.render {
    renderer.resetState()
    renderer.setRenderTargetFramebuffer(threeTarget, target.framebuffer)
    renderer.setRenderTarget(threeTarget)
    try {
        renderer.render(scene, camera)
    } finally {
        // 恢复 Compose 的默认帧缓冲区
        renderer.setRenderTarget(null)
    }
}
```

在同一个 composable 中清理渲染器：

```kotlin
DisposableEffect(renderer, target) {
    onDispose {
        renderer.dispose()
        target.markGLStateStale()
    }
}
```