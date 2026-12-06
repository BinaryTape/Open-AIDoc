[//]: # (title: WebGL 상호 운용성)
<primary-label ref="Experimental"/>

<web-summary>
   Compose Multiplatform에서 WebGL을 사용하는 방법을 알아보세요.
   WebGL 콘텐츠를 텍스처에 렌더링하고, Compose UI와 함께 표시하며, 웹 앱에서 JavaScript WebGL 렌더러를 통합할 수 있습니다.
</web-summary>

<tldr>
    웹 앱의 Compose UI에 WebGL 그래픽을 포함할 수 있습니다. Compose가 제공하는 WebGL 컨텍스트를 사용하여 텍스처에 렌더링한 다음,
    다른 UI 요소와 함께 표시할 수 있습니다.
</tldr>

[WebGL](https://developer.mozilla.org/en-US/docs/Web/API/WebGL_API)은 하드웨어 가속 2D 및 3D 그래픽을 렌더링하기 위한 브라우저 API입니다. Compose Multiplatform 앱에서는 다음과 같은 용도로 WebGL을 활용할 수 있습니다.

* [커스텀 그래픽](#render-a-webgl-texture): 도형, 애니메이션 또는 셰이더 효과를 렌더링합니다.
* [JavaScript 렌더러](#integrate-a-javascript-webgl-renderer): 기존 JavaScript WebGL 렌더러를 통합하여 3D 씬(scene)이나 애니메이션 캐릭터를 표시합니다.

이외에도 Compose 컨트롤 및 오버레이와 함께 비디오 프레임을 표시하거나, 브라우저가 지원하는 경우 [HTML-in-Canvas](https://developer.chrome.com/docs/web-platform/html-in-canvas) API를 통해 HTML 콘텐츠를 텍스처로 사용하는 등의 사용 사례가 있습니다.

## WebGL 텍스처 렌더링 {id="render-a-webgl-texture"}

`WebGLRenderTarget` 클래스를 사용하면 WebGL로 텍스처에 그림을 그리고 `Painter` 객체를 통해 그 결과를 Compose에 표시할 수 있습니다.
WebGL 텍스처를 렌더링하려면 다음과 같이 하세요.

1. `rememberWebGLRenderTarget()`을 사용하여 `WebGLRenderTarget` 인스턴스를 생성합니다.
   픽셀 단위의 `IntSize` 또는 밀도 독립적 픽셀(density-independent pixels) 단위의 `DpSize`를 사용하여 텍스처 크기를 지정합니다.
2. `target.render()` 블록 내에서 타깃의 `webGLContext`를 사용하여 그립니다.
3. 결과를 표시하기 위해 `target.painter`를 `Image()` 컴포저블에 전달합니다.

이 API는 Kotlin/Wasm과 Kotlin/JS 웹 타깃 모두에서 작동합니다. 다음 예제는 각 애니메이션 프레임마다 텍스처를 업데이트하여 맥동하는(pulsing) 색상을 생성하고 이를 `Image()` 컴포저블 내에 표시합니다. 이 코드를 `wasmJsMain` 또는 `jsMain` 소스 세트나 공통 `webMain` 소스 세트에 추가하고, UI에서 `ColorPulse()`를 호출하세요.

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
                        // Fills the texture with the pulse color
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

## JavaScript WebGL 렌더러 통합 {id="integrate-a-javascript-webgl-renderer"}

[three.js](https://threejs.org/)와 같은 기존 JavaScript WebGL 렌더러를 사용하여 Compose UI용 콘텐츠를 그릴 수 있습니다.
렌더러는 Compose와 WebGL 컨텍스트를 공유하며 타깃의 프레임버퍼(framebuffer)에 렌더링합니다.
`WebGLRenderTarget`과 함께 렌더러를 사용하려면 다음과 같이 하세요.

1. 대상 웹 타깃의 JavaScript 상호 운용성([Kotlin/Wasm](https://kotlinlang.org/docs/wasm-js-interop.html) 또는 [Kotlin/JS](https://kotlinlang.org/docs/js-interop.html))을 사용하여 해당 라이브러리의 Kotlin 바인딩을 정의합니다.
2. 타깃의 `htmlCanvas` 및 `webGLContext`로 렌더러를 초기화합니다.
   캔버스 크기와 컨텍스트 수명 주기는 Compose가 관리하도록 합니다.
3. `target.render()` 블록 내에서 `target.framebuffer`에 그립니다.
   렌더러가 그래픽 상태를 캐시하는 경우, 그리기 전에 해당 캐시를 초기화(reset)해야 합니다.
   예를 들어, three.js는 이를 위한 `renderer.resetState()`를 제공합니다.
4. 렌더러를 소유한 컴포저블에서 `DisposableEffect()`를 사용하여 컴포저블이 컴포지션(composition)을 벗어날 때 렌더러 리소스를 해제합니다.
   정리 작업으로 인해 공유된 WebGL 컨텍스트가 수정되는 경우, 이후에 `target.markGLStateStale()`을 호출하세요.

다음 예제는 초기화된 three.js 렌더러를 사용하여 프레임을 그립니다.
여기서 `target`은 `WebGLRenderTarget`이며, `renderer`, `scene`, `camera`는 three.js 객체입니다.
`threeTarget`은 three.js용 렌더 타깃이며, 그 크기는 `target.size`와 일치합니다.

```kotlin
target.render {
    renderer.resetState()
    renderer.setRenderTargetFramebuffer(threeTarget, target.framebuffer)
    renderer.setRenderTarget(threeTarget)
    try {
        renderer.render(scene, camera)
    } finally {
        // Restores the default framebuffer for Compose
        renderer.setRenderTarget(null)
    }
}
```

동일한 컴포저블 내에서 렌더러를 정리합니다.

```kotlin
DisposableEffect(renderer, target) {
    onDispose {
        renderer.dispose()
        target.markGLStateStale()
    }
}
```