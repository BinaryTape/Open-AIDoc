[//]: # (title: 图像与应用内图标)
<web-summary>了解如何在 Compose Multiplatform 桌面端中显示图像、从文件系统或网络加载图像，以及将图像用作窗口和托盘图标。</web-summary>

与其他平台一样，Compose Multiplatform 桌面端从[多平台资源](compose-multiplatform-resources.md)库加载图像。桌面应用程序还可以通过 JVM API 从文件系统或网络读取图像，并将图像用作窗口和托盘图标。

> 本指南中的示例均为可运行的桌面应用。要尝试运行示例：
> 1. 使用 [Kotlin Multiplatform IDE 插件](https://plugins.jetbrains.com/plugin/14936-kotlin-multiplatform)或[在线向导](https://kmp.jetbrains.com/?android=true&desktop=true&includeTests=false)创建一个 Compose Multiplatform 项目。
> 2. 打开桌面端入口点文件。例如 `desktopApp/src/main/kotlin/com/example/my_desktop_app/main.kt`。
> 3. 将其内容替换为所提供的示例。
>
{style="note" id="desktop-snippets-intro"}

本页中的示例使用了 Kotlin 和 Compose Multiplatform 的徽标。这两个徽标均作为 [Kotlin 品牌资产](https://kotlinlang.org/docs/kotlin-brand-assets.html#kotlin-logo)软件包的一部分提供。

## 显示来自资源的图像 {id="displaying-images-from-resources"}

要显示随应用程序一起打包的图像，请[将其添加到项目的多平台资源中](compose-multiplatform-resources-setup.md)并构建项目以生成资源访问器。通过将访问器传递给 `painterResource()` 来创建 `Painter` 实例，并将生成的 `Painter` 传递给 `Image()` 可组合项：

```kotlin
import androidx.compose.foundation.Image
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.padding
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.DpSize
import androidx.compose.ui.unit.dp
import androidx.compose.ui.window.Window
import androidx.compose.ui.window.WindowState
import androidx.compose.ui.window.application
import org.jetbrains.compose.resources.painterResource
import com.example.composeapp.generated.resources.Res
import com.example.composeapp.generated.resources.kotlin_logo

fun main() = application {
    Window(
        onCloseRequest = ::exitApplication,
        title = "Resource image",
        state = WindowState(size = DpSize(500.dp, 250.dp))
    ) {
        Image(
            painter = painterResource(Res.drawable.kotlin_logo),
            contentDescription = "Kotlin logo",
            modifier = Modifier.fillMaxSize().padding(24.dp)
        )
    }
}
```
{initial-collapse-state="collapsed" collapsible="true" collapsed-title="Image(painter = painterResource(Res.drawable.kotlin_logo)"}

<img src="compose-desktop-images-resource.png" alt="来自多平台资源的图像" width="540"/>

`painterResource()` 支持光栅化图像格式（如 `.png`、`.jpg`、`.bmp` 和 `.webp`）以及 Android XML 矢量 drawable 格式。有关将资源作为 `ImageBitmap` 或 `ImageVector` 值进行访问，以及有关使用图标、字体和字符串的详细信息，请参阅[在应用中使用多平台资源](compose-multiplatform-resources-usage.md)。

> 资源不必存储在公共源集中。任何源集或模块都可以使用自己的 `composeResources` 目录，因此你可以将桌面应用程序专用的图像存储在与桌面端相关代码相邻的位置。
> 
> 要使用在其他模块中声明的资源，请将该模块生成的 `Res` 类设为[公开 (public)](compose-multiplatform-resources-usage.md#customizing-accessor-class-generation)。
>
{style="tip"}

## 从文件系统或网络加载图像 {id="loading-images-from-the-file-system-or-the-network"}

不属于应用程序一部分的图像（由用户选择或在运行时下载的文件）不是资源。可以使用任意 JVM API 读取它们的字节，并使用资源库中的以下函数之一对其进行解码：

| 图像格式 | 解码函数 | 结果 |
|--------------|--------------------------|---------------|
| 位图 | `decodeToImageBitmap()` | `ImageBitmap` |
| XML 矢量图 | `decodeToImageVector()` | `ImageVector` |
| SVG | `decodeToSvgPainter()` | `Painter` |

读取文件或网络响应会阻塞调用线程，因此请务必在 UI 线程之外执行这些操作。

以下示例声明了一个 `AsyncImage()` 可组合项，它在 `Dispatchers.IO` 上下文中加载图像，并在准备就绪后显示该图像：

```kotlin
import androidx.compose.foundation.Image
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.width
import androidx.compose.material.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.produceState
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.painter.BitmapPainter
import androidx.compose.ui.graphics.painter.Painter
import androidx.compose.ui.graphics.vector.rememberVectorPainter
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.unit.DpSize
import androidx.compose.ui.unit.dp
import androidx.compose.ui.window.Window
import androidx.compose.ui.window.WindowState
import androidx.compose.ui.window.application
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import org.jetbrains.compose.resources.decodeToImageBitmap
import org.jetbrains.compose.resources.decodeToImageVector
import org.jetbrains.compose.resources.decodeToSvgPainter
import java.io.File
import java.io.IOException
import java.net.URI

fun main() = application {
    val density = LocalDensity.current
    Window(
        onCloseRequest = ::exitApplication,
        title = "Images from the file system and the network",
        state = WindowState(size = DpSize(380.dp, 480.dp))
    ) {
        Column(
            modifier = Modifier.fillMaxSize().padding(24.dp),
            verticalArrangement = Arrangement.spacedBy(12.dp),
            horizontalAlignment = Alignment.CenterHorizontally
        ) {
            Text("PNG from the file system")
            AsyncImage(
                load = { File("kotlin-logo.png").readBytes().decodeToImageBitmap() },
                painterFor = { remember { BitmapPainter(it) } },
                contentDescription = "Kotlin logo",
                modifier = Modifier.width(260.dp)
            )
            Text("XML vector from the file system")
            AsyncImage(
                load = { File("compose-logo.xml").readBytes().decodeToImageVector(density) },
                painterFor = { rememberVectorPainter(it) },
                contentDescription = "Compose Multiplatform logo",
                contentScale = ContentScale.FillWidth,
                modifier = Modifier.width(100.dp)
            )
            Text("SVG from the network")
            AsyncImage(
                load = { loadBytes(COMPOSE_LOGO_URL).decodeToSvgPainter(density) },
                painterFor = { it },
                contentDescription = "Compose Multiplatform logo",
                contentScale = ContentScale.FillWidth,
                modifier = Modifier.width(100.dp)
            )
        }
    }
}

private const val COMPOSE_LOGO_URL =
    "https://github.com/JetBrains/compose-multiplatform/raw/master/artwork/compose-logo.svg"

fun loadBytes(url: String): ByteArray =
    URI(url).toURL().openStream().use { it.readBytes() }

@Composable
fun <T> AsyncImage(
    load: suspend () -> T,
    painterFor: @Composable (T) -> Painter,
    contentDescription: String,
    modifier: Modifier = Modifier,
    contentScale: ContentScale = ContentScale.Fit
) {
    val image: T? by produceState<T?>(null) {
        value = withContext(Dispatchers.IO) {
            try {
                load()
            } catch (e: IOException) {
                // 除了打印到控制台，你还可以记录该错误
                // 或显示占位图像。
                e.printStackTrace()
                null
            }
        }
    }

    if (image != null) {
        Image(
            painter = painterFor(image!!),
            contentDescription = contentDescription,
            contentScale = contentScale,
            modifier = modifier
        )
    }
}
```
{initial-collapse-state="collapsed" collapsible="true" collapsed-title="fun <T> AsyncImage(load: suspend () -> T, painterFor: @Composable (T) -> Painter"}

<img src="compose-desktop-images-async.png" alt="从文件系统和网络加载的图像" width="420"/>

示例中的文件路径相对于应用程序的工作目录进行解析。

> 除了手动加载远程图像外，你还可以使用[专用图像加载库](compose-multiplatform-resources-usage.md#remote-files)。
>
{style="tip"}

## 设置窗口图标 {id="setting-the-window-icon"}

要将图像用作窗口图标，请将 `Painter` 实例作为 `icon` 形参传递给 `Window()` 可组合项：

```kotlin
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.paint
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.unit.DpSize
import androidx.compose.ui.unit.dp
import androidx.compose.ui.window.Window
import androidx.compose.ui.window.WindowState
import androidx.compose.ui.window.application
import org.jetbrains.compose.resources.painterResource
import com.example.composeapp.generated.resources.Res
import com.example.composeapp.generated.resources.compose_logo

fun main() = application {
    val icon = painterResource(Res.drawable.compose_logo)

    Window(
        onCloseRequest = ::exitApplication,
        title = "Window icon",
        icon = icon,
        state = WindowState(size = DpSize(400.dp, 300.dp))
    ) {
        Box(Modifier.fillMaxSize().paint(icon, contentScale = ContentScale.Fit))
    }
}
```
{initial-collapse-state="collapsed" collapsible="true" collapsed-title="Window(icon = painterResource(Res.drawable.compose_logo)"}

图标的位置取决于操作系统：

* 在 Windows 和 Linux 上，它是窗口及其任务栏项的图标。
* 在 macOS 上，应用程序图标来自于应用程序包 (application bundle)。若要更改 Dock 中的图标，请在[分发配置](compose-native-distribution.md#application-icon)中进行设置。

以下屏幕截图展示了 macOS 上已打包的应用程序。窗口显示传递给 `icon` 形参的相同图像，而 Dock 图标则来自于分发配置中声明的 `.icns` 文件：

<img src="compose-desktop-images-window-icon.png" alt="已打包的应用程序及其 Dock 图标" width="426"/>

### 单窗口应用程序图标 {id="single-window-application-icon"}

`singleWindowApplication()` 函数在组合 (composition) 之外对其 `icon` 形参求值，此时 `painterResource()` 不可用。因此，应使用 `Res.readBytes()`（接收 `composeResources` 目录内的文件路径）读取资源，并将其解码为 `BitmapPainter`：

```kotlin
import androidx.compose.material.Text
import androidx.compose.ui.graphics.painter.BitmapPainter
import androidx.compose.ui.window.singleWindowApplication
import kotlinx.coroutines.runBlocking
import org.jetbrains.compose.resources.decodeToImageBitmap
import com.example.composeapp.generated.resources.Res

fun main() {
    val iconBytes = runBlocking { Res.readBytes("drawable/kotlin-logo.png") }
    val icon = BitmapPainter(iconBytes.decodeToImageBitmap())

    singleWindowApplication(icon = icon, title = "Single window icon") {
        Text("Hello, World!")
    }
}
```
{initial-collapse-state="collapsed" collapsible="true" collapsed-title="val icon = BitmapPainter(iconBytes.decodeToImageBitmap())"}

## 设置托盘图标 {id="setting-the-tray-icon"}

要将图像用作[托盘](compose-desktop-tray.md)图标，请将 `Painter` 实例作为 `icon` 形参传递给 `Tray()` 可组合项：

```kotlin
import androidx.compose.foundation.Image
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.padding
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.DpSize
import androidx.compose.ui.unit.dp
import androidx.compose.ui.window.Tray
import androidx.compose.ui.window.Window
import androidx.compose.ui.window.WindowState
import androidx.compose.ui.window.application
import com.example.composeapp.generated.resources.Res
import com.example.composeapp.generated.resources.compose_logo
import org.jetbrains.compose.resources.painterResource

fun main() = application {
  val icon = painterResource(Res.drawable.compose_logo)

  Tray(
    icon = icon,
    tooltip = "Compose Multiplatform",
    menu = {
      Item("Exit", onClick = ::exitApplication)
    }
  )

  Window(
    onCloseRequest = ::exitApplication,
    title = "Tray icon",
    icon = icon,
    state = WindowState(size = DpSize(400.dp, 300.dp))
  ) {
    Box(modifier = Modifier.fillMaxSize().padding(24.dp)) {
      Image(
        painter = icon,
        contentDescription = "Compose Multiplatform logo",
        modifier = Modifier.fillMaxSize()
      )
    }
  }
}
```

在 macOS 上，托盘图标显示在菜单栏中：

<img src="compose-desktop-images-tray-icon.png" alt="macOS 菜单栏中的托盘图标" width="430"/>

## 后续步骤 {id="what-s-next"}

* 详细了解[多平台资源](compose-multiplatform-resources.md)以及[如何在公共代码中访问它们](compose-multiplatform-resources-usage.md)。
* 了解如何将应用程序图标添加到[系统托盘](compose-desktop-tray.md)。
* 了解如何通过平台专属的应用程序图标[创建原生分发包](compose-native-distribution.md)。
* 探索关于[其他桌面组件](compose-desktop-components.md)的教程。