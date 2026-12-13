[//]: # (title: 在应用中使用多平台资源)
<web-summary>了解如何在 Compose Multiplatform 中访问图像、字符串、字体和原始文件，以及如何将资源传递给其他库。</web-summary>

<show-structure depth="2"/>

在[为项目设置好资源](compose-multiplatform-resources-setup.md)之后，构建项目以生成提供资源访问功能的特殊 `Res` 类。
如需重新生成 `Res` 类及所有资源访问器，请再次构建项目或在 IDE 中重新导入项目。

之后，你可以使用生成的类从代码或外部库中访问配置的多平台资源。

继续阅读以详细了解以下主题：

* [导入生成的 `Res` 类和访问器](#importing-the-generated-class)。
* [自定义访问器类生成](#customizing-accessor-class-generation)：如何将其设为 public、重命名、分配给特定软件包，或控制其生成时机。
* 处理特定资源类型：[图像](#images)、[图标](#icons)、[字符串](#strings)、[字体](#fonts)、[原始文件](#raw-files)。
* [访问通过字符串 ID 映射的资源](#generated-maps-for-resources-and-string-ids)。
* [将多平台资源用作 Android asset](#compose-multiplatform-resources-as-android-assets)。
* 处理 Web 专属资源：
  * 利用浏览器功能和预加载 API [预加载资源](compose-web-resources.md#preloading-of-resources-for-web-targets)。
  * 针对缺失字符的[自动字体回退](compose-web-resources.md#automatic-font-fallback)。
  * [缓存 Web 资源](compose-web-resources.md#caching-web-resources)。
* 处理外部资源：
  [来自外部库](#accessing-multiplatform-resources-from-external-libraries)、
  [远程文件](#remote-files)以及
  [Java 资源](#using-java-resources)。

## 导入生成的类 {id="importing-the-generated-class"}

要使用准备好的资源，请导入生成的类，例如：

```kotlin
import project.shared.generated.resources.Res
import project.shared.generated.resources.example_image
```

此处：
* `project` 是项目的名称。
* `shared` 是放置资源目录的模块。
* `Res` 是所生成类的默认名称。
* `example_image` 是 `composeResources/drawable` 目录中的图像文件名（例如 `example_image.png`）。

除 `Res` 和资源访问器外，该软件包还包含用于通过字符串 ID 访问资源的[生成映射](#generated-maps-for-resources-and-string-ids)，例如 `allDrawableResources`。

## 自定义访问器类生成 {id="customizing-accessor-class-generation"}

你可以使用 Gradle 设置来自定义生成的类。

在 `build.gradle.kts` 文件的 `compose.resources {}` 代码块中，你可以指定多项设置来影响为项目生成类的方式：

```kotlin
compose.resources {
    publicResClass = true
    packageOfResClass = "me.sample.library.resources"
    nameOfResClass = "MyRes"
    generateResClass = always
}
```

* `publicResClass` – 如果为 `true`，则将生成的类设为 public。
  默认情况下，它是 [internal](https://kotlinlang.org/docs/visibility-modifiers.html)。
* `packageOfResClass` – 将生成的类分配到指定软件包。
  默认情况下，Compose Multiplatform 会将该类分配到 `{group name}.{module name}.generated.resources` 软件包。
* `nameOfResClass` – 更改生成的类的名称。
  默认名称为 `Res`。
* `generateResClass` – 控制何时生成该类：
  * `auto` – 默认值；仅当当前项目显式包含对资源库的 `implementation` 或 `api` 依赖项时才生成该类。
  * `always` – 无条件生成该类。
    当资源库仅通过传递依赖项可用时，这可能会很有用。
  * `never` – 禁用类的生成。

## 资源使用 {id="resource-usage"}

### 图像 {id="images"}

你可以将 drawable 资源作为简单图像、光栅化图像或 XML 矢量图形进行访问。
除 Android **以外**的所有平台均支持 SVG 图像。

> 如果将 SVG 图像放置在 `commonMain` 中，项目可以针对 Android 构建，但应用在运行时会抛出附带 `Android platform doesn't support SVG format` 消息的 `IllegalStateException`。
> 
> 请将 SVG 图像放置在未针对 Android 编译的源集的 `composeResources/drawable` 目录中，例如[示例项目](https://github.com/JetBrains/compose-multiplatform/tree/master/components/resources/demo)中的自定义 `nonAndroidMain` 源集。
>
{style="note"}

* 要将 drawable 资源作为 `Painter` 图像访问，请使用 `painterResource()` 函数：

  ```kotlin
  @Composable
  fun painterResource(resource: DrawableResource): Painter {...}
  ```
  
  例如：

  ```kotlin
  Image(
      painter = painterResource(Res.drawable.my_image),
      contentDescription = null
  )
  ```

  * `painterResource()` 在除 Web 以外的所有目标平台上都是同步执行的。
    对于 Web 目标平台，它在首次组合时返回一个空的 `Painter`，并在随后的重组中替换为已加载的图像。

    从 Compose Multiplatform 1.13.0 开始，你可以调用实验性 `awaitPendingResourceStateLoads()` 挂起函数以等待所有待处理的异步资源加载完成（例如在屏幕截图测试中）。失败或取消的加载也会被视为已完成。

  * `painterResource()` 会针对光栅化图像格式（如 `.png`、`.jpg`、`.bmp`、`.webp`）加载 `BitmapPainter`，或针对 Android XML 矢量 drawable 格式加载 `VectorPainter`。

    XML 矢量 drawable 的格式与 [Android 矢量 drawable](https://developer.android.com/reference/android/graphics/drawable/VectorDrawable) 相同，区别在于它们不支持对 Android 资源的外部引用。

* 要将 drawable 资源作为 `ImageBitmap` 光栅化图像访问，请使用 `imageResource()` 函数：

  ```kotlin
  @Composable
  fun imageResource(resource: DrawableResource): ImageBitmap {...}
  ```

  例如：

  ```kotlin
  Image(
      bitmap = imageResource(Res.drawable.my_image),
      contentDescription = null
  )
  ```
  
* 要将 drawable 资源作为 `ImageVector` XML 矢量图形访问，请使用 `vectorResource()` 函数：

  ```kotlin
  @Composable
  fun vectorResource(resource: DrawableResource): ImageVector {...}
  ```

  例如：

  ```kotlin
  Image(
      imageVector = vectorResource(Res.drawable.ic_sample_icon),
      contentDescription = null
  )
  ```

#### 在画布上绘制图像 {id="drawing-images-on-a-canvas"}

若要自行绘制资源图像而不是使用 `Image()` 可组合项进行显示，请将其作为 `ImageBitmap` 或 `ImageVector` 加载，并在 `DrawScope` 中使用：

* 要绘制 `ImageBitmap`，请使用 `DrawScope.drawImage()`。
* 要绘制 `ImageVector`，请使用 `rememberVectorPainter()` 创建一个 `Painter` 并调用 `Painter.draw()`。

在 `DrawScope` 中以像素为单位指定偏移量和尺寸：

```kotlin
import androidx.compose.foundation.Canvas
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.drawscope.translate
import androidx.compose.ui.graphics.vector.rememberVectorPainter

val myImageRaster = imageResource(Res.drawable.my_image_raster)
val myImageVectorPainter = rememberVectorPainter(vectorResource(Res.drawable.my_image_vector))

Canvas(modifier = Modifier.fillMaxSize()) {
    // 在 lambda 内部，`this` 是 `DrawScope` 的实例，
    // 它提供了 `drawImage()` 和 `translate()`
    drawImage(image = myImageRaster, topLeft = Offset(20f, 20f))
    translate(left = 20f, top = myImageRaster.height + 40f) {
        // `Painter.draw()` 函数同时使用
        // `DrawScope` 和 `Painter` 作为接收者
        with(myImageVectorPainter) {
            draw(Size(200f, 200f))
        }
    }
}
```

### 图标 {id="icons"}

你可以使用 Material Symbols 库中的矢量 Android XML 图标：

1. 打开 [Google Fonts 图标](https://fonts.google.com/icons)库，选择一个图标，转到 Android 标签页，然后点击 **Download**。

2. 将下载的 XML 图标文件添加到多平台资源的 `drawable` 目录中。

3. 打开 XML 图标文件并将 `android:fillColor` 设置为 `#000000`。
   Compose Multiplatform 仅支持十六进制颜色值；引用 Android 资源（例如 `@android:color/white`）会导致应用崩溃并报错 `java.lang.IllegalArgumentException: Invalid color value`。

   Compose Multiplatform 还会忽略 `android:tint` 特性。
   若要调整图标颜色，请按如下所示使用 `Image.colorFilter` 参数。

   <compare>
        <code-block lang="xml" code="            &lt;vector xmlns:android=&quot;...&quot;&#10;                android:width=&quot;24dp&quot;&#10;                android:height=&quot;24dp&quot;&#10;                android:viewportWidth=&quot;960&quot;&#10;                android:viewportHeight=&quot;960&quot;&#10;                android:tint=&quot;?attr/colorControlNormal&quot;&gt;&#10;                &lt;path&#10;                    android:fillColor=&quot;@android:color/white&quot;&#10;                    android:pathData=&quot;...&quot;/&gt;&#10;            &lt;/vector&gt;"/>
        <code-block lang="xml" code="            &lt;vector xmlns:android=&quot;...&quot;&#10;                android:width=&quot;24dp&quot;&#10;                android:height=&quot;24dp&quot;&#10;                android:viewportWidth=&quot;960&quot;&#10;                android:viewportHeight=&quot;960&quot;&gt;&#10;   &#10;                &lt;path&#10;                    android:fillColor=&quot;#000000&quot;&#10;                    android:pathData=&quot;...&quot;/&gt;&#10;            &lt;/vector&gt;"/>
   </compare>
   
4. 构建项目以生成资源访问器，或让 [Kotlin Multiplatform IDE 插件](https://plugins.jetbrains.com/plugin/14936-kotlin-multiplatform)自动进行处理。

以下示例演示了如何在 Compose Multiplatform 代码中访问图标并使用 `colorFilter` 参数调整颜色：

```kotlin
Image(
    painter = painterResource(Res.drawable.ic_sample_icon),
    contentDescription = "Sample icon",
    modifier = Modifier.size(24.dp),
    colorFilter = ColorFilter.tint(Color.Blue)
)
```

### 字符串 {id="strings"}

将所有字符串资源存储在 `composeResources/values` 目录下的 XML 文件中。
系统会为每个文件中的每一项生成一个静态访问器。

要了解如何为不同语言区域本地化字符串，请参阅[本地化字符串指南](compose-localize-strings.md)。

#### 简单字符串 {id="simple-strings"}

要存储简单字符串，请在 XML 中添加 `<string>` 元素：

```XML
<resources>
    <string name="app_name">My awesome app</string>
    <string name="title">Some title</string>
</resources>
```

要将字符串资源作为 `String` 获取，请使用以下代码：

<Tabs>
<TabItem title= "来自可组合项代码">

```kotlin
@Composable
fun stringResource(resource: StringResource): String {...}

@Composable
fun stringResource(resource: StringResource, vararg formatArgs: Any): String {...}
```

例如：

```kotlin
Text(stringResource(Res.string.app_name))
```

</TabItem>
<TabItem title= "来自非可组合项代码">

```kotlin
suspend fun getString(resource: StringResource): String

suspend fun getString(resource: StringResource, vararg formatArgs: Any): String
```

例如：

```kotlin
coroutineScope.launch {
    val appName = getString(Res.string.app_name)
}
```

</TabItem>
</Tabs>

你可以在字符串资源中使用特殊符号：

* `\n` – 换行符
* `\t` – 制表符
* `\uXXXX` – 指定的 Unicode 字符

你无需像[在 Android 字符串中](https://developer.android.com/guide/topics/resources/string-resource#escaping_quotes)那样转义像“@”或“?”这样的 XML 特殊字符。 

> 在安装了 [Kotlin Multiplatform 插件](https://plugins.jetbrains.com/plugin/14936-kotlin-multiplatform)的 IDE 中，你可以使用类似 Emmet 的简写语法直接在 XML 文件中添加字符串资源、字符串数组和复数。
> 
> 在 `strings.xml` 中键入缩写并按 **Tab 键**将其展开为字符串标签：
> * `test` → `<string name="test"></string>`
> * `test{Example}` 或 `s.test{Example}` → `<string name="test">Example</string>`
>
{style="tip"}

#### 字符串模板 {id="string-templates"}

目前，实参对字符串资源提供了基础支持。
创建模板时，使用 `%<number>` 格式在字符串中放置实参，并包含 `$d` 或 `$s` 后缀以指示它是变量占位符而非纯文本。
例如：

```XML
<resources>
    <string name="str_template">Hello, %2$s! You have %1$d new messages.</string>
</resources>
```

创建并导入字符串模板资源后，你可以在按正确顺序传递占位符实参的同时引用它：

```kotlin
Text(stringResource(Res.string.str_template, 100, "User_name"))
```

`$s` 和 `$d` 后缀之间没有区别，且不支持其他后缀。
你可以在资源字符串中放置 `%1$s` 占位符，并用它来显示小数，例如：

```XML
<resources>
    <string name="price">Price: %1$s</string>
</resources>
```

```kotlin
Text(stringResource(Res.string.price, 100.1f))
// "Price: 100.1"
```

> 在安装了 [Kotlin Multiplatform 插件](https://plugins.jetbrains.com/plugin/14936-kotlin-multiplatform)的 IDE 中，无需手动输入占位符 `%1$s` 或 `%2$d`，你可以使用内联数字快捷键。
> 例如，在字符串值中键入 `1` 或 `1s` 时，它会展开为 `%1$s`。
> 同样，键入 `2d` 时，它会展开为 `%2$d`。
> 
{style="tip"}

#### 字符串数组 {id="string-arrays"}

你可以将相关字符串分组到数组中，并自动将其作为 `List<String>` 对象进行访问：

```XML
<resources>
    <string name="app_name">My awesome app</string>
    <string name="title">Some title</string>
    <string-array name="str_arr">
        <item>item \u2605</item>
        <item>item \u2318</item>
        <item>item \u00BD</item>
    </string-array>
</resources>
```

要获取对应的列表，请使用以下代码：

<Tabs>
<TabItem title= "来自可组合项代码">

```kotlin
@Composable
fun stringArrayResource(resource: StringArrayResource): List<String> {...}
```

例如：

```kotlin
val arr = stringArrayResource(Res.array.str_arr)
if (arr.isNotEmpty()) Text(arr[0])
```

</TabItem>
<TabItem title= "来自非可组合项代码">

```kotlin
suspend fun getStringArray(resource: StringArrayResource): List<String>
```

例如：

```kotlin
coroutineScope.launch {
    val items = getStringArray(Res.array.str_arr)
}
```

</TabItem>
</Tabs>

> 在安装了 [Kotlin Multiplatform 插件](https://plugins.jetbrains.com/plugin/14936-kotlin-multiplatform)的 IDE 中，你可以使用类似 Emmet 的语法快速定义字符串数组。
> 使用 `string-array`、`sa` 或 `>` 运算符生成空数组模板。
> 对于具有预定义条目数和初始文本的命名数组，键入 `test>2{Hello}` 并按 **Tab 键**：
> ```xml
> <string-array name="test">
>    <item>Hello</item>
>    <item>Hello</item>
> </string-array>
> ```
>
{style="tip"}

#### 复数 {id="plurals"}

当 UI 显示某事物的数量时，你可能希望为同一事物的不同数量支持符合语法的单复数搭配（如 one _book_、many _books_ 等），而无需在代码中创建毫无关联的字符串。

Compose Multiplatform 中的概念和基础实现与 Android 上的数量字符串相同。
有关在项目中使用复数的最佳做法和细节，请参阅 [Android 文档](https://developer.android.com/guide/topics/resources/string-resource#Plurals)。

* 支持的变体包括 `zero`、`one`、`two`、`few`、`many` 和 `other`。
  注意，并非每种语言都会考虑所有变体：例如在英语中，`zero` 会被忽略，因为除了 1 以外，它与任何其他复数形式相同。
  请依赖语言专家来了解该语言实际要求的区分规则。
* 如果不影响用户体验，通常可以通过使用与数量无关的中性表述（例如“Books: 1”）来避免使用数量字符串。

要定义复数，请在 `composeResources/values` 目录下的任意 `.xml` 文件中添加 `<plurals>` 元素。
`plurals` 集合是通过 name 特性引用的简单资源（并非 XML 文件的名称）。
因此，你可以在一个 XML 文件的一个 `<resources>` 元素下将 `plurals` 资源与其他简单资源组合在一起：

```xml
<resources>
    <string name="app_name">My awesome app</string>
    <string name="title">Some title</string>
    <plurals name="new_message">
        <item quantity="one">%1$d new message</item>
        <item quantity="other">%1$d new messages</item>
    </plurals>
</resources>
```

要将复数作为 `String` 访问，请使用以下代码：

<Tabs>
<TabItem title= "来自可组合项代码">

```kotlin
@Composable
// `quantity` 用于选择语法形式
fun pluralStringResource(resource: PluralStringResource, quantity: Int): String {...}

@Composable
// `formatArgs` 用于设置替换 `%1$d` 占位符的实际值
fun pluralStringResource(resource: PluralStringResource, quantity: Int, vararg formatArgs: Any): String {...}
```

例如：

```kotlin
Text(pluralStringResource(Res.plurals.new_message, 1, 1))
```

</TabItem>
<TabItem title= "来自非可组合项代码">

```kotlin
// `quantity` 用于选择语法形式
suspend fun getPluralString(resource: PluralStringResource, quantity: Int): String

// `formatArgs` 用于设置替换 `%1$d` 占位符的实际值
suspend fun getPluralString(resource: PluralStringResource, quantity: Int, vararg formatArgs: Any): String
```

例如：

```kotlin
coroutineScope.launch {
    val message = getPluralString(Res.plurals.new_message, 1, 1)
}
```

</TabItem>
</Tabs>

> 在安装了 [Kotlin Multiplatform 插件](https://plugins.jetbrains.com/plugin/14936-kotlin-multiplatform)的 IDE 中，你可以使用类似 Emmet 的语法来生成复数资源。
> 例如，使用 `plurals`、`p` 或 `:` 生成默认的空字符串模板。
> 
> 如果你在 `values-en/strings.xml` 中操作，IDE 会自动检测语言区域、所需的数量形式，以及英语只需要 `one` 和 `other`。
> 键入 `p.test` 或 `plurals.test` 并按 **Tab 键**即可将缩写展开为 `plurals` 代码块：
> ```xml
> <plurals name="test">
>     <item quantity="one"></item>
>     <item quantity="other"></item>
> </plurals>
> ```
>
{style="tip"}

#### 非可组合项代码中针对特定环境的字符串 {id="environment-specific-strings-in-non-composable-code"}

即使在非可组合项代码中，你也可以根据系统环境加载不同的字符串资源。
`getString()`、`getStringArray()` 和 `getPluralString()` 函数提供了将 `ResourceEnvironment` 作为第一个形参的重载。

要获取环境，请使用以下函数之一：

* `getSystemResourceEnvironment()` 基于当前系统设置返回环境：

  ```kotlin
  coroutineScope.launch {
      val appName = getString(getSystemResourceEnvironment(), Res.string.app_name)
  }
  ```

  `getString()`、`getStringArray()` 和 `getPluralString()` 默认使用此函数。

* `rememberResourceEnvironment()` 返回当前组合的环境，包括[在应用中重写](compose-resource-environment.md)的设置。
  它是一个可组合函数，因此请在可组合项代码中调用它并将结果传递给非可组合项代码（例如协程）：

  ```kotlin
  val environment = rememberResourceEnvironment()

  LaunchedEffect(environment) {
      val appName = getString(environment, Res.string.app_name)
  }
  ```

### 字体 {id="fonts"}

将自定义字体存储在 `composeResources/font` 目录中。
Compose Multiplatform 在所有平台上均支持 TTF、OTF、TTC 以及可变字体格式。

WOFF 和 WOFF2 可在 Web 和 iOS 上使用。
在桌面端上，支持情况取决于运行该应用的操作系统，而不是你构建的目标平台：在 macOS 上可用的 WOFF 或 WOFF2 字体可能无法在 Windows 或 Linux 上加载。
当某种字体格式不受支持时，Compose Multiplatform 不会报错，而是会使用默认字体。

要将字体作为 `Font` 类型加载，请使用 `Font()` 可组合函数：

```kotlin
@Composable
fun Font(
    resource: FontResource,
    weight: FontWeight = FontWeight.Normal,
    style: FontStyle = FontStyle.Normal,
    variationSettings: FontVariation.Settings = FontVariation.Settings(weight, style)
): Font
```

例如：

```kotlin
@Composable
private fun InterTypography(): Typography {
    val interFont = FontFamily(
        Font(Res.font.Inter_24pt_Regular, FontWeight.Normal),
        Font(Res.font.Inter_24pt_SemiBold, FontWeight.Bold),
    )

    return with(MaterialTheme.typography) {
        copy(
            titleLarge = titleLarge.copy(fontFamily = interFont, fontWeight = FontWeight.Bold),
            bodyLarge = bodyLarge.copy(fontFamily = interFont, fontWeight = FontWeight.Normal),
            // 以相同方式将字体系列应用于其他文本样式
        )
    }
}
```

> 由于 `Font()` 是一个可组合函数，因此必须在组合内部调用它。
> 请在 `@Composable` 函数内部创建使用 `Font()` 的 `FontFamily`、`TextStyle` 和 `Typography` 对象。
>
{style="note"}

Emoji 和阿拉伯文字等特殊字符通过[自动字体回退](compose-web-resources.md#automatic-font-fallback)在 Web 目标平台上自动获得支持，该机制会按需下载所需的 Noto 字体。

如果你需要完全控制所使用的字体，请捆绑特定字体并使用[预加载 API](compose-web-resources.md#preload-resources-using-the-compose-multiplatform-preload-api)手动注册该字体。

### 原始文件 {id="raw-files"}

要将任何原始文件作为字节数组加载，请使用 `Res.readBytes(path)` 函数：

```kotlin
suspend fun readBytes(path: String): ByteArray
```

你可以将原始文件放置在 `composeResources/files` 目录中，并在其中创建任意层次结构。

例如，要访问原始文件，请使用以下代码：

<Tabs>
<TabItem title= "来自可组合项代码">

```kotlin
var bytes by remember {
    mutableStateOf(ByteArray(0))
}
LaunchedEffect(Unit) {
    bytes = Res.readBytes("files/myDir/someFile.bin")
}
Text(bytes.decodeToString())
```

</TabItem>
<TabItem title= "来自非可组合项代码">

```kotlin
coroutineScope.launch {
    val bytes = Res.readBytes("files/myDir/someFile.bin")
}
```

</TabItem>
</Tabs>

#### 将字节数组转换为图像 {id="convert-byte-arrays-into-images"}

如果你正在读取的文件是位图（JPEG、PNG、BMP、WEBP）或 XML 矢量图像，可以使用 `decodeToImageBitmap()` 或 `decodeToImageVector()` 函数将它们转换为适用于 `Image()` 可组合项的图像对象。

按照[原始文件](#raw-files)部分中所示访问原始文件，然后将结果传递给可组合项。
在解码字节数组之前，请确保其已加载完成：解码空的字节数组会抛出异常。

```kotlin
var bytesBitmap by remember { mutableStateOf(ByteArray(0)) }
var bytesVector by remember { mutableStateOf(ByteArray(0)) }
LaunchedEffect(Unit) {
    bytesBitmap = Res.readBytes("files/example.png")
    bytesVector = Res.readBytes("files/example.xml")
}

if (bytesBitmap.isNotEmpty()) {
    Image(bytesBitmap.decodeToImageBitmap(), null)
}

if (bytesVector.isNotEmpty()) {
    Image(bytesVector.decodeToImageVector(LocalDensity.current), null)
}
```

除 Android 以外的所有平台上，你还可以将 SVG 文件转换为 `Painter` 对象：

```kotlin
var bytesSvg by remember { mutableStateOf(ByteArray(0)) }
LaunchedEffect(Unit) {
    bytesSvg = Res.readBytes("files/example.svg")
}
if (bytesSvg.isNotEmpty()) {
    Image(bytesSvg.decodeToSvgPainter(LocalDensity.current), null)
}
```

`decodeToSvgPainter()` 函数在 `commonMain` 中不可用，因为它在 Android 上不存在。
请从不针对 Android 编译的源集中调用它，或者使用 `expect`/`actual` 机制。

### 针对资源和字符串 ID 生成的映射 {id="generated-maps-for-resources-and-string-ids"}

为了便于访问，Compose Multiplatform 还会将资源文件名映射到字符串 ID：

```kotlin
val Res.allDrawableResources: Map<String, DrawableResource>
val Res.allStringResources: Map<String, StringResource>
val Res.allStringArrayResources: Map<String, StringArrayResource>
val Res.allPluralStringResources: Map<String, PluralStringResource>
val Res.allFontResources: Map<String, FontResource>
```

Compose Multiplatform 不会为原始文件生成映射。

将映射的资源传递给可组合项的示例：

```kotlin
import project.shared.generated.resources.allDrawableResources
// ...

// 键是不含扩展名的文件名，连字符被替换为下划线：
// 例如，可以通过 `compose_multiplatform` 键访问 `compose-multiplatform.xml`。
//
// 对于字符串、字符串数组和复数，键是 `name` 特性的值。
Res.allDrawableResources["compose_multiplatform"]?.let { resource ->
    Image(painterResource(resource), null)
}
```

Compose Multiplatform 将映射生成为与 `Res` 类位于同一软件包中的扩展属性。
请显式导入这些映射。

这些映射具有与 `Res` 类相同的可见性，因此除非将 [`publicResClass`](#customizing-accessor-class-generation) 设置为 `true`，否则它们是 internal 的。

### 将 Compose Multiplatform 资源用作 Android asset {id="compose-multiplatform-resources-as-android-assets"}

所有多平台资源都会打包到 Android asset 中。
这使得 Android Studio 能够为 Android 源集中的 Compose Multiplatform 可组合项生成预览。

> Android Studio 预览功能仅适用于 Android 源集中的可组合项。
> 它们还需要与你的 Compose Multiplatform 版本[兼容](compose-compatibility-and-versioning.md)的 Android Gradle 插件版本。
>
{style="warning"}

将多平台资源用作 Android asset 还可以实现从 Android 上的 WebView 和媒体播放器组件直接进行访问，因为可以通过简单路径访问资源，例如 `Res.getUri("files/index.html")`。

以下是 Android 可组合项显示包含资源图像链接的资源 HTML 页面的示例：

```kotlin
// androidMain/kotlin/com/example/webview/ResourceWebView.kt
@Composable
@Preview
fun ResourceWebView() {
    MaterialTheme {
        val uri = Res.getUri("files/webview/index.html")

        // 在 AndroidView 内添加 WebView，布局设为全屏。
        AndroidView(factory = {
            WebView(it).apply {
                layoutParams = ViewGroup.LayoutParams(
                    ViewGroup.LayoutParams.MATCH_PARENT,
                    ViewGroup.LayoutParams.MATCH_PARENT
                )
            }
        }, update = {
            it.loadUrl(uri)
        })
    }
}
```
{initial-collapse-state="collapsed" collapsible="true"  collapsed-title="AndroidView(factory = { WebView(it).apply"}

该示例配合以下简单的 HTML 文件使用：

```html
<html>
<header>
    <title>
        Cat Resource
    </title>
</header>
<body>
    <img src="cat.jpg">
</body>
</html>
```
{initial-collapse-state="collapsed" collapsible="true"  collapsed-title="<title>Cat Resource</title>"}

本示例中的两个资源文件均位于 `commonMain` 源集中：

![composeResources 目录的文件结构](compose-resources-android-webview.png){width="230"}

## 与其他库和资源的交互 {id="interaction-with-other-libraries-and-resources"}

### 从外部库访问多平台资源 {id="accessing-multiplatform-resources-from-external-libraries"}

如果你希望使用项目中包含的其他库来处理多平台资源，可以将资源文件的平台特定 URI 传递给这些其他 API。
要获取平台特定 URI，请将资源的工程路径传递给 `Res.getUri()` 函数：

```kotlin
val uri = Res.getUri("files/myDir/someFile.bin")
```

URI 的格式取决于平台：

| 平台 | URI 示例 |
|---|---|
| Android | `file:///android_asset/composeResources/<package of the Res class>/files/myDir/someFile.bin` |
| Desktop | 在打包的应用中为 `jar:file:/<path to the application JAR>!/composeResources/<package of the Res class>/files/myDir/someFile.bin`，或 </br> 当资源未打包到 JAR 中时（例如在测试中）为 `file:/<path to the resources directory>/composeResources/<package of the Res class>/files/myDir/someFile.bin` |
| iOS | `file:///<path to the application bundle>/compose-resources/composeResources/<package of the Res class>/files/myDir/someFile.bin` |
| Web | `<page origin><page path>./composeResources/<package of the Res class>/files/myDir/someFile.bin`，或你的[自定义路径映射](compose-multiplatform-resources-setup.md#custom-web-resource-paths)生成的 URL |

在 Web 上，`Res.getUri()` 会原样添加当前页面的路径。
如果页面 URL 以文件名结尾（例如 `https://example.com/index.html`），使用默认路径映射得出的结果将不是有效的资源 URL：`https://example.com/index.html./composeResources/...`。
在这种情况下，要获取有效 URL，请使用以 `/` 或 `http` 开头的[自定义路径映射](compose-multiplatform-resources-setup.md#custom-web-resource-paths)。

在桌面端上，`jar:` URI 指向应用 JAR 内部的文件。
JAR 内部的文件无法作为常规文件打开（例如使用 `java.io.File`），但你可以使用 `java.net.URI(uri).toURL().openStream()` 将其作为 URL 读取。
如果某个库需要文件路径，请先使用 `Res.readBytes()` 读取资源并将其写入文件。

如果资源不存在，`Res.getUri()` 在 Android 和桌面端上会抛出 `MissingResourceException`。
在 iOS 和 Web 上，不会检查路径，即使资源缺失，该函数也会返回 URI。
若要在 iOS 和 Web 上检查资源是否存在，请使用相同路径调用 `Res.readBytes()`：如果资源缺失，它会抛出 `MissingResourceException`。

针对 Android 专属用例，多平台资源也会[打包为 Android asset](#compose-multiplatform-resources-as-android-assets)。

### 远程文件 {id="remote-files"}

在资源库的上下文中，只有属于应用程序一部分的文件才被视为资源。

你可以使用专门的库通过其 URL 从互联网加载远程文件：

* [Compose ImageLoader](https://github.com/qdsfdhvh/compose-imageloader)
* [Kamel](https://github.com/Kamel-Media/Kamel)
* [Ktor 客户端](https://ktor.io/)

如果你自行下载或读取图像的字节，可以使用资源库的[解码函数](#convert-byte-arrays-into-images)将它们转换为图像。
有关在桌面端应用程序中从网络加载图像的示例，请参阅[在 Compose Multiplatform for Desktop 中使用图像](compose-desktop-images.md#loading-images-from-the-file-system-or-the-network)教程。

### 使用 Java 资源 {id="using-java-resources"}

虽然可以在 Compose Multiplatform 中使用 Java 资源，但它们无法利用该框架提供的扩展功能：生成的访问器、多模块支持、本地化等。
建议完全过渡到多平台资源库以释放这些潜力。

该实现使用了仅限 JVM 的 API，因此请将其放置在桌面端 (JVM) 源集中：

```kotlin
import androidx.compose.runtime.Composable
import androidx.compose.runtime.remember
import androidx.compose.ui.graphics.painter.BitmapPainter
import androidx.compose.ui.graphics.painter.Painter
import androidx.compose.ui.graphics.vector.rememberVectorPainter
import androidx.compose.ui.platform.LocalDensity
import org.jetbrains.compose.resources.decodeToImageBitmap
import org.jetbrains.compose.resources.decodeToImageVector
import org.jetbrains.compose.resources.decodeToSvgPainter

@Composable
internal fun painterResource(
    resourcePath: String
): Painter = when (resourcePath.substringAfterLast(".")) {
    "svg" -> rememberSvgResource(resourcePath)
    "xml" -> rememberVectorXmlResource(resourcePath)
    else -> rememberBitmapResource(resourcePath)
}

@Composable
internal fun rememberBitmapResource(path: String): Painter {
    return remember(path) { BitmapPainter(readResourceBytes(path).decodeToImageBitmap()) }
}

@Composable
internal fun rememberVectorXmlResource(path: String): Painter {
    val density = LocalDensity.current
    val imageVector = remember(density, path) { readResourceBytes(path).decodeToImageVector(density) }
    return rememberVectorPainter(imageVector)
}

@Composable
internal fun rememberSvgResource(path: String): Painter {
    val density = LocalDensity.current
    return remember(density, path) { readResourceBytes(path).decodeToSvgPainter(density) }
}

private object ResourceLoader
private fun readResourceBytes(resourcePath: String): ByteArray =
    ResourceLoader.javaClass.classLoader.getResourceAsStream(resourcePath)
        ?.use { it.readAllBytes() }
        ?: error("Resource not found: $resourcePath")
```
{initial-collapse-state="collapsed" collapsible="true" collapsed-title="internal fun painterResource(resourcePath: String): Painter"}

> `painterResource(String)` 函数与 `org.jetbrains.compose.resources.painterResource()` 同名。
> 请检查文件中的导入语句，以确保调用的是预期的函数。
>
{style="note"}

## 后续步骤 {id="what-s-next"}

* 查阅官方[示例项目](https://github.com/JetBrains/compose-multiplatform/tree/master/components/resources/demo)，了解如何在面向 iOS、Android 和桌面端的 Compose Multiplatform 项目中处理资源。
* 了解如何管理应用程序的[资源环境](compose-resource-environment.md)，例如应用内的主题和语言。