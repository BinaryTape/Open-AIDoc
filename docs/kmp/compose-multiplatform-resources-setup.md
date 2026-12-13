[//]: # (title: 多平台资源的设置与配置)
<web-summary>了解如何设置 Compose Multiplatform 项目以使用 Compose Multiplatform 资源。</web-summary>

<show-structure depth="3"/>

要正确配置项目以使用多平台资源：

1. 添加库依赖项。
2. 为每类资源创建必要的目录。
3. 为带限定符的资源创建附加目录（例如，用于深色 UI 主题的不同图像或本地化字符串）。

## 构建脚本与目录设置 {id="build-script-and-directory-setup"}

要在多平台项目中访问资源，请添加库依赖项并在项目目录中组织文件：

1. 在计划放置资源的模块（例如 `shared`）的 `build.gradle.kts` 文件中，向 `commonMain` 源集添加依赖项：

   ```kotlin
   kotlin {
       //...
       sourceSets {
           commonMain.dependencies {
               implementation("org.jetbrains.compose.components:components-resources:%org.jetbrains.compose%")
           }
       }
   }
   ```

2. 在要添加资源的源集目录（本例中为 `commonMain`）中新建名为 `composeResources` 的目录：

   ![Compose 资源项目结构](compose-resources-structure.png){width=250}

3. 根据以下规则组织 `composeResources` 目录结构：

   * 图像应放置在 `drawable` 目录中。
     Compose Multiplatform 支持光栅化图像（JPEG、PNG、BMP 和 WebP）、矢量 Android XML 图像（不含对 Android 资源的引用），以及在除 Android 之外的所有平台上支持 SVG 图像。
     
     请将 SVG 图像放置在未针对 Android 编译的源集的 `drawable` 目录中。
     如果将 SVG 图像放置在 `commonMain` 中，项目可以正常构建，但应用在 Android 上运行时会出现故障。
   * 字体应放置在 `font` 目录中。
   * 字符串应放置在 `values` 目录中。
   * 其他文件应放置在 `files` 目录中，可以使用任何你认为合适的文件夹层次结构。

### 自定义资源目录 {id="custom-resource-directories"}

在 `build.gradle.kts` 文件的 `compose.resources {}` 代码块中，你可以为每个源集指定自定义资源目录。
自定义目录会替换该源集默认的 `composeResources` 目录。

自定义目录应遵循与默认 `composeResources` 相同的文件夹结构：
使用 `drawable` 子目录存放图像，使用 `font` 子目录存放字体，依此类推。

要指定自定义资源目录，请指向特定的项目文件夹：

```kotlin
compose.resources {
    customDirectory(
        sourceSetName = "jvmMain",
        directoryProvider = provider { layout.projectDirectory.dir("desktopResources") }
    )
}
```

你还可以配置一个由 Gradle 任务填充的文件夹，例如包含下载文件的文件夹。
该任务会在处理源集的资源之前自动运行：

```kotlin
abstract class DownloadRemoteFiles : DefaultTask() {

    @get:OutputDirectory
    abstract val outputDir: DirectoryProperty

    @TaskAction
    fun run() { /* your code for downloading files into outputDir */ }
}

compose.resources {
    customDirectory(
        sourceSetName = "iosMain",
        directoryProvider = tasks.register<DownloadRemoteFiles>("downloadedRemoteFiles") {
            outputDir.set(layout.buildDirectory.dir("downloadedRemoteFiles"))
        }.flatMap { it.outputDir }
    )
}
```
{initial-collapse-state="collapsed" collapsible="true"  collapsed-title="directoryProvider = tasks.register<DownloadRemoteFiles>"}

有关自定义资源访问的更多信息，请参阅[访问与使用](compose-multiplatform-resources-usage.md#customizing-accessor-class-generation)。

### Android 库目标中的资源 {id="resources-in-an-android-library-target"}

要在 Android 库目标中包含多平台资源，请在 `kotlin.android {}` 代码块中启用 Android 资源：

```kotlin
kotlin {
    android {
        androidResources.enable = true
    }
}
```

无论此设置如何，都会生成 `Res` 类和资源访问器，并且项目在没有该设置的情况下也可以编译。
但是，如果禁用此选项，资源将不会打包到 Android 构建工件中，在运行时访问资源会抛出 `MissingResourceException`。

## 自定义 Web 资源路径 {id="custom-web-resource-paths"}

你可以使用 `configureWebResources()` 函数为 Web 资源设置自定义路径。
这是来自 `org.jetbrains.compose.resources` 软件包的运行时 Kotlin 函数。
请在 Web 应用程序的 `main()` 函数中、进行首次组合（Composition）之前调用它。

```kotlin
// 将资源映射到应用程序专用路径
configureWebResources {
    resourcePathMapping { path -> "/myApp/resources/$path" }
}

// 将资源映射到外部 CDN
configureWebResources {
    resourcePathMapping { path -> "https://mycdn.com/myApp/res/$path" }
}
```

`resourcePathMapping` lambda 表达式接收资源的完整内部路径，例如 `composeResources/<Res 类的包名>/files/myDir/someFile.bin`，并返回从中加载资源的路径或 URL。
默认映射为 `path -> "./$path"`。

浏览器从返回的路径加载资源的方式与在 HTML 中访问链接的方式相同：

* 以 `/` 开头的路径从域名根目录解析。
* 绝对 URL（以 `http://` 或 `https://` 开头）按原样使用。
  将其用于托管在外部网域或 CDN 上的资源。
* 任何其他值（例如 `./my-resources/`）都相对于当前页面的目录进行解析。

> `configureWebResources()` 会将映射应用于所有模块的资源，且每次调用都会替换之前的映射。
> 要恢复默认行为，请显式设置：`configureWebResources { resourcePathMapping { path -> "./$path" } }`。
> 
{style="note"}

## 限定符 {id="qualifiers"}

有时，根据环境（例如语言环境、屏幕密度或界面主题），同一资源应以不同的方式呈现。
为此，该库提供了专门的限定符。

> 了解如何在[管理本地资源环境](compose-resource-environment.md)教程中处理与资源相关的设置。
>
{style="tip"}

除 `files` 目录中的原始文件外，所有资源类型均支持限定符。
使用连字符（`-`）将限定符添加到目录名称中：

![多平台资源中的限定符](compose-resources-qualifiers.png){width=250}

该库按优先级顺序支持以下限定符：[语言](#language-and-regional-qualifiers)（包括区域和文字）、[主题](#theme-qualifier)和[密度](#density-qualifier)。

不同类型的限定符可以组合使用。
例如，`drawable-en-rUS-mdpi-dark` 表示适用于美国英语区域、适配 160 DPI 屏幕且处于深色主题下的图像。

当查找与代码请求的限定符相匹配的资源时，Compose Multiplatform 遵循以下规则：
* 如果没有与请求的语言或主题匹配的资源，则改用默认资源（不带限定符）。
  对于具有多种文字的语言，请参阅[针对具有多种文字的语言的回退](#fallback-for-languages-with-multiple-scripts)。
* 如果没有与请求的密度匹配的资源，Compose Multiplatform 将查找[具有最接近密度值的资源](#density-qualifier)。
  如果不存在指定密度的资源，Compose 将使用默认资源。
* 资源会按照限定符的优先级顺序进行筛选，直到只剩下一个资源为止。

  例如，如果只有一个资源与请求的语言匹配，即使其主题或密度限定符不匹配，也会使用该资源。
  如果项目中仅包含 `drawable` 和 `drawable-en-rUS-mdpi-dark` 目录，则处于美式英语语言环境且使用浅色主题的设备将获取 `drawable-en-rUS-mdpi-dark` 中的图像。

### 语言与区域限定符 {id="language-and-regional-qualifiers"}

你可以组合使用语言和区域限定符：

* 语言由双字母（ISO 639-1）或三字母（ISO 639-2）[语言代码](https://www.loc.gov/standards/iso639-2/php/code_list.php)定义。
* 你可以在语言代码中添加双字母 [ISO 3166-1-alpha-2](https://en.wikipedia.org/wiki/ISO_3166-1_alpha-2) 区域代码。
  区域代码必须带有小写字母 `r` 前缀，例如：`drawable-es-rMX`。
* 限定符必须与平台报告的语言代码匹配，而平台通常报告双字母代码。
  同一语言的双字母和三字母代码互不相关：例如，设置为墨西哥西班牙语的设备报告 `es-MX`，因此该设备永远不会选取 `drawable-spa-rMX` 中的资源。
* 语言和区域代码区分大小写。

要指定文字（Script）或任何其他 [BCP 47](https://www.rfc-editor.org/info/bcp47) 子标记，请使用 `b+` 前缀，并将所有后续子标记连字符（`-`）替换为 `+` 符号，例如：`values-b+zh+Hans` 和 `values-b+zh+Hant`。

三位数字区域代码使用相同的语法，例如用于拉美西班牙语的 `values-b+es+419`。
使用 `r` 前缀的形式（如 `values-es-r419`）无法正确解析。

> 欲详细了解如何处理特定于区域的格式，请参阅[本地化](compose-regional-format.md)。
>
{style="tip"}

#### 针对具有多种文字的语言的回退 {id="fallback-for-languages-with-multiple-scripts"}

平台通常报告不含文字（Script）的语言环境：例如 `zh` 或 `zh-CN`，而不是 `zh-Hans` 或 `zh-Hant`。
这在 Android、桌面和 Web 上经常发生。
特别是浏览器，通常会将中文语言环境报告为 `zh-CN` 或 `zh-TW`。

带有文字限定符的目录（如 `values-b+zh+Hans`）可以匹配同一语言的不带文字的请求。
结果取决于该语言拥有多少个特定文字的目录：

* 如果只有一个，例如 `values-b+zh+Hans`，它将用于无文字请求（如 `zh`）。
* 如果有多个，例如 `values-b+zh+Hans` 和 `values-b+zh+Hant`，它们都会与 `zh` 匹配，库将无法从中选取。
  在这种情况下，不会使用默认资源（不带限定符）。
  相反，应用会抛出带有 `Resource with ID='...' has more than one file` 消息的 `IllegalStateException`。

为了避免出现该异常，请为拥有多个特定文字目录的每种语言添加一个不带文字的目录。
这样，无文字请求（如 `zh` 或 `zh-CN`）将使用此目录，而带有文字的请求（如 `zh-Hans`）将使用特定文字的目录：

```
commonMain/composeResources/
├── values/                 # 默认资源
├── values-zh/              # 适用于不带文字的 `zh` 的资源
├── values-b+zh+Hans/
└── values-b+zh+Hant/
```

### 主题限定符 {id="theme-qualifier"}

你可以添加 `light` 或 `dark` 限定符。
Compose Multiplatform 随后会根据当前系统主题选择所需的资源。

### 密度限定符 {id="density-qualifier"}

你可以使用以下密度限定符：

* `ldpi` – 120 DPI，0.75 倍密度
* `mdpi` – 160 DPI，1 倍密度
* `hdpi` – 240 DPI，1.5 倍密度
* `xhdpi` – 320 DPI，2 倍密度
* `xxhdpi` – 480 DPI，3 倍密度
* `xxxhdpi` – 640 DPI，4 倍密度

资源的选择取决于系统定义的屏幕密度。

如果没有对应特定密度的资源，该库会先寻找最接近的较高密度，再寻找最接近的较低密度，最后才会使用默认资源（不带限定符）。
例如，在仅包含 `drawable`、`drawable-mdpi` 和 `drawable-xxhdpi` 目录的 1.5 倍屏幕上，Compose 将使用 `drawable-xxhdpi` 目录中的图像。

## 发布 {id="publication"}

从 Compose Multiplatform 1.6.10 开始，所有必要的资源都包含在发布的 Maven 构建工件中。

要启用此功能，你的项目需要使用 Kotlin 2.0.0 或更新版本，以及 Gradle 7.6 或更新版本。

## 后续步骤 {id="what-s-next"}

* 在[在应用中使用多平台资源](compose-multiplatform-resources-usage.md)页面中，了解如何访问已配置的资源以及如何自定义默认生成的访问器。
* 查看官方[演示项目](https://github.com/JetBrains/compose-multiplatform/tree/master/components/resources/demo)，了解如何在面向 iOS、Android 和桌面的 Compose Multiplatform 项目中处理资源。