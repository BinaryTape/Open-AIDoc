[//]: # (title: 管理本地资源环境)
<web-summary>了解如何在 Compose Multiplatform 应用中于运行时更改用于资源的语言区域、主题和屏幕密度。</web-summary>

<show-structure depth="2"/>

你可能需要管理应用内设置，以便用户自定义其体验，例如更改语言或主题。
要动态更新应用程序的资源环境，你可以配置应用程序使用的以下资源相关设置：

* [语言区域（语言与地区）](#locale)
* [主题](#theme)
* [分辨率密度](#density)

在以下示例中，每个设置均由一个变量（例如 `customAppLocale`）控制，并通过 `AppEnvironment()` 可组合项应用。
如果你需要多个设置，请[将它们合并到一个 `AppEnvironment()` 可组合项中](#combine-the-settings)。

## 语言区域 {id="locale"}

各个平台处理语言区域设置（如语言和地区）的方式各不相同。
在实现[通用的公共 API](https://youtrack.jetbrains.com/issue/CMP-4197) 之前，作为临时的变通方案，你需要在共享代码中定义一个公共入口点。
然后，使用特定于平台的 API 为每个平台提供相应的声明：

* **Android**：[`Configuration.setLocale()`](https://developer.android.com/reference/android/content/res/Configuration#setLocale(java.util.Locale))
* **iOS**：[`NSLocale.preferredLanguages`](https://developer.apple.com/documentation/foundation/nslocale/preferredlanguages)
* **桌面**：[`Locale.getDefault()`](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Locale.html#getDefault())
* **Web**：[`window.navigator.languages`](https://developer.mozilla.org/en-US/docs/Web/API/Navigator/languages)

在公共源集中，使用 `expect` 关键字定义预期的 `LocalAppLocale` 对象。
语言区域被指定为 [BCP 47](https://www.rfc-editor.org/info/bcp47) 语言标记，例如 `es`、`es-ES` 或 `zh-Hans`。
将 `customAppLocale` 设置为 `null` 可使用系统语言区域：

```kotlin
var customAppLocale by mutableStateOf<String?>(null)
expect object LocalAppLocale {
    val current: String @Composable get
    @Composable fun Provider(value: String?, content: @Composable () -> Unit)
}

@Composable
fun AppEnvironment(content: @Composable () -> Unit) {
    LocalAppLocale.Provider(customAppLocale) {
        content()
    }
}
```

在你的应用中为每个平台实现 `Provider()` 函数。
它会更改平台语言区域设置，并通过 CompositionLocal 将所选语言区域提供给内容，以便 Compose 使用新的语言区域重组内容。

> 预期类与实际类处于 Beta 阶段，因此编译器在使用它们时会报告警告。
> 要消除该警告，请使用 `-Xexpect-actual-classes` 编译器选项，如[预期类与实际类](multiplatform-expect-actual.md#expected-and-actual-classes)中所述。
>
{style="note"}

### Android {id="android"}

在 Android 源集中，添加使用所选语言区域提供 `LocalConfiguration` 和 `LocalContext` 的 `actual` 实现：

```kotlin
import android.content.ContextWrapper
import android.content.res.Configuration
import android.content.res.Resources
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.remember
import androidx.compose.ui.platform.LocalConfiguration
import androidx.compose.ui.platform.LocalContext
import java.util.Locale

actual object LocalAppLocale {
    actual val current: String
        @Composable get() = LocalConfiguration.current.locales[0].toLanguageTag()

    @Composable
    actual fun Provider(value: String?, content: @Composable () -> Unit) {
        val context = LocalContext.current
        val configuration = LocalConfiguration.current

        val new = when (value) {
            null -> configuration.locales[0]
            else -> Locale.forLanguageTag(value.replace('_', '-'))
        }
        // 更新读取 Locale.getDefault() 的代码所使用的语言区域
        Locale.setDefault(new)

        // 更新 Compose 代码的语言区域；Compose 从 LocalConfiguration 读取
        val localizedConfiguration = remember(configuration, new) {
            Configuration(configuration).apply { setLocale(new) }
        }
        
        // 更新 res 目录中 Android 资源的语言区域
        // 这些资源通过 LocalContext 加载
        val localizedContext = remember(context, localizedConfiguration) {
            object : ContextWrapper(context) {
                private val localizedResources =
                    context.createConfigurationContext(localizedConfiguration).resources

                override fun getResources(): Resources = localizedResources
            }
        }

        CompositionLocalProvider(
            LocalConfiguration provides localizedConfiguration,
            LocalContext provides localizedContext,
        ) {
            content()
        }
    }
}
```

> 对于生产环境中的 Android 应用，请考虑使用[按应用语言偏好设置 API](https://developer.android.com/guide/topics/resources/app-languages)。
>
{style="note"}

### iOS {id="ios"}

在 iOS 源集中，添加修改 `NSLocale.preferredLanguages` 的 `actual` 实现：
 
```kotlin
actual object LocalAppLocale {
    private const val LANG_KEY = "AppleLanguages"
    private val LocalAppLocale = staticCompositionLocalOf { NSLocale.preferredLanguages.first() as String }
    actual val current: String
        @Composable get() = LocalAppLocale.current

    @Composable
    actual fun Provider(value: String?, content: @Composable () -> Unit) {
        // 更新 iOS 在 NSLocale.preferredLanguages 中报告的应用语言
        if (value == null) {
            NSUserDefaults.standardUserDefaults.removeObjectForKey(LANG_KEY)
        } else {
            NSUserDefaults.standardUserDefaults.setObject(arrayListOf(value), LANG_KEY)
        }

        // 重新读取语言区域，使 null 解析为当前系统语言区域
        val new = NSLocale.preferredLanguages.first() as String
        CompositionLocalProvider(LocalAppLocale provides new) {
            content()
        }
    }
}
```

### 桌面 {id="desktop"}

在桌面源集中，添加使用 `Locale.getDefault()` 更新 JVM 默认语言区域的 `actual` 实现：

```kotlin
actual object LocalAppLocale {
    private var default: Locale? = null
    private val LocalAppLocale = staticCompositionLocalOf { Locale.getDefault().toLanguageTag() }
    actual val current: String
        @Composable get() = LocalAppLocale.current

    @Composable
    actual fun Provider(value: String?, content: @Composable () -> Unit) {
        // 在首次替代之前保存系统语言区域，以便 null 可以将其恢复
        if (default == null) {
            default = Locale.getDefault()
        }
        val new = when(value) {
            null -> default!!
            else -> Locale.forLanguageTag(value.replace('_', '-'))
        }

        // 更新读取 Locale.getDefault() 的代码所使用的语言区域
        Locale.setDefault(new)
        CompositionLocalProvider(LocalAppLocale provides new.toLanguageTag()) {
            content()
        }
    }
}
```

### Web {id="web"}

对于 Web 平台，绕过 `window.navigator.languages` 属性的只读限制以引入自定义语言区域逻辑。
将以下实现添加到 `webMain`/`wasmJsMain` 源集中：

```kotlin
actual object LocalAppLocale {
    private val LocalAppLocale = staticCompositionLocalOf { Locale.current }
    actual val current: String
        @Composable get() = LocalAppLocale.current.toString()

    @Composable
    actual fun Provider(value: String?, content: @Composable () -> Unit) {
        // 更新浏览器在 navigator.languages 中报告的语言区域
        updateCustomLocale(value?.replace('_', '-'))
        CompositionLocalProvider(LocalAppLocale provides Locale.current) {
            content()
        }
    }
}

// 设置在 index.html 中重写的 navigator.languages 所返回的值
// 并派发 languagechange 事件，以便 Compose 重新读取浏览器语言区域
@OptIn(ExperimentalWasmJsInterop::class)
private fun updateCustomLocale(value: String?) {
    js(
        """
        if (window.__customLocale !== value) {
            window.__customLocale = value;
            window.dispatchEvent(new Event("languagechange"));
        }
        """
    )
}
```

> 从 Compose Multiplatform 1.13.0 开始，仅设置 `window.__customLocale` 而不派发 `languagechange` 事件将不再更改语言区域。
> 如果你使用的是此变通方案的早期版本，请按上文所示进行更新。
>
{style="warning"}

在浏览器的 `index.html` 中，将以下代码放置在加载应用程序脚本之前，以便应用程序读取被重写的 `navigator.languages` 属性：

```html    
<html lang="en">
    <head>
        <meta charset="UTF-8">
        ...
        <script>
            // 保存原始只读属性，以便新的 getter 可以在需要时回退到浏览器语言
            var currentLanguagesImplementation = Object.getOwnPropertyDescriptor(Navigator.prototype, "languages");

            // 返回应用设置的自定义语言区域，若不存在则返回浏览器语言
            var newLanguagesImplementation = Object.assign({}, currentLanguagesImplementation, {
                get: function () {
                    if (window.__customLocale) {
                        return [window.__customLocale];
                    } else {
                        return currentLanguagesImplementation.get.apply(this);
                    }
                }
            });
    
            // 替换每个 navigator 对象的属性
            Object.defineProperty(Navigator.prototype, "languages", newLanguagesImplementation)
        </script>
        ...
    </head>
    <body>
        <script src="webApp.js"></script>
    </body>
</html>
```

### 在应用中实现更改语言区域 {id="implement-changing-the-locale-in-the-app"}

要更改语言区域，请为 `customAppLocale` 变量分配一个语言标记，例如从设置界面中进行赋值：

```kotlin
Button(onClick = { customAppLocale = "de" }) {
    Text("Deutsch")
}
```

## 主题 {id="theme"}

Compose Multiplatform 通过 `isSystemInDarkTheme()` 定义当前主题。
各平台对主题的处理方式有所不同：

* Android 通过以下按位运算定义主题：
  `Resources.getConfiguration().uiMode and Configuration.UI_MODE_NIGHT_MASK`。
* iOS、桌面和 Web 平台没有提供用于重写主题的公共 API。
  以下变通方案依赖于内部的 `LocalSystemTheme` 属性。

在实现通用的公共 API 之前，作为临时的变通方案，你可以使用 `expect`/`actual` 机制来应对这种差异，以管理特定于平台的主题自定义：

在通用代码中，使用 `expect` 关键字定义预期的 `LocalAppTheme` 对象：

```kotlin
var customAppThemeIsDark by mutableStateOf<Boolean?>(null)
expect object LocalAppTheme {
    val current: Boolean @Composable get
    @Composable infix fun provides(value: Boolean?): ProvidedValue<*>
}

@Composable
fun AppEnvironment(content: @Composable () -> Unit) {
    CompositionLocalProvider(
        LocalAppTheme provides customAppThemeIsDark,
    ) {
        content()
    }
}
```

### Android {id="theme-android"}

在 Android 源集中，添加使用 `LocalConfiguration` API 的 `actual` 实现：

```kotlin
import android.content.res.Configuration
import android.content.res.Configuration.UI_MODE_NIGHT_MASK
import android.content.res.Configuration.UI_MODE_NIGHT_NO
import android.content.res.Configuration.UI_MODE_NIGHT_YES
import androidx.compose.runtime.Composable
import androidx.compose.runtime.ProvidedValue
import androidx.compose.ui.platform.LocalConfiguration

actual object LocalAppTheme {
    actual val current: Boolean
        @Composable get() = (LocalConfiguration.current.uiMode and UI_MODE_NIGHT_MASK) == UI_MODE_NIGHT_YES

    @Composable
    actual infix fun provides(value: Boolean?): ProvidedValue<*> {
        val new = if (value == null) {
            LocalConfiguration.current
        } else {
            Configuration(LocalConfiguration.current).apply {
                uiMode = when (value) {
                    true -> (uiMode and UI_MODE_NIGHT_MASK.inv()) or UI_MODE_NIGHT_YES
                    false -> (uiMode and UI_MODE_NIGHT_MASK.inv()) or UI_MODE_NIGHT_NO
                }
            }
        }
        return LocalConfiguration.provides(new)
    }
}
```

### iOS、桌面与 Web {id="theme-ios-desktop-web"}

在 iOS、桌面和 Web 源集中，添加直接更改 `LocalSystemTheme` 的 `actual` 实现：

```kotlin
import androidx.compose.ui.InternalComposeUiApi
import androidx.compose.ui.LocalSystemTheme
import androidx.compose.ui.SystemTheme

@OptIn(InternalComposeUiApi::class)
actual object LocalAppTheme {
    actual val current: Boolean
        @Composable get() = LocalSystemTheme.current == SystemTheme.Dark

    @Composable
    actual infix fun provides(value: Boolean?): ProvidedValue<*> {
        val new = when(value) {
            true -> SystemTheme.Dark
            false -> SystemTheme.Light
            null -> LocalSystemTheme.current
        }

        return LocalSystemTheme.provides(new)
    }
}
```

## 密度 {id="density"}

要更改应用程序的分辨率 `Density`，你可以使用在所有平台上均受支持的通用 `LocalDensity` API：

```kotlin
var customAppDensity by mutableStateOf<Density?>(null)

@Composable
fun AppEnvironment(content: @Composable () -> Unit) {
    CompositionLocalProvider(
        LocalDensity provides (customAppDensity ?: LocalDensity.current),
    ) {
        content()
    }
}
```

当 `customAppDensity` 为 `null` 时，`AppEnvironment()` 会传递它接收到的 `LocalDensity` 值。
除非你在组合项树的更上层重写了 `LocalDensity`，否则该值就是系统密度。

## 合并设置 {id="combine-the-settings"}

上述每个小节都定义了各自的 `AppEnvironment()` 可组合项。
如果在一个项目中需要多个设置，请不要复制所有这些定义，因为它们会彼此冲突。
相反，应该定义单个提供所有值的 `AppEnvironment()` 可组合项：

```kotlin
@Composable
fun AppEnvironment(content: @Composable () -> Unit) {
    CompositionLocalProvider(
        LocalAppTheme provides customAppThemeIsDark,
        LocalDensity provides (customAppDensity ?: LocalDensity.current),
    ) {
        LocalAppLocale.Provider(customAppLocale) {
            content()
        }
    }
}
```

将应用的内容包装在 `AppEnvironment()` 中以应用这些设置：

```kotlin
@Composable
fun App() {
    AppEnvironment {
        // 你的应用内容
    }
}
```

## 下一步？ {id="what-s-next"}

* 详细了解[资源限定符](compose-multiplatform-resources-setup.md#qualifiers)。
* 了解如何[本地化资源](compose-localize-strings.md)。