[//]: # (title: 管理本機資源環境)
<web-summary>了解如何在 Compose Multiplatform 應用程式中，於執行時期變更資源所使用的語言地區、佈景主題以及螢幕密度。</web-summary>

<show-structure depth="2"/>

你可能需要管理應用程式內的設定，以便讓使用者自訂他們的體驗，例如變更語言或佈景主題。
若要動態更新應用程式的資源環境，你可以設定應用程式所使用的以下資源相關設定：

* [語言地區（語言和地區）](#locale)
* [佈景主題](#theme)
* [解析度密度](#density)

在以下範例中，每項設定都由一個變數（例如 `customAppLocale`）所控制，並透過 `AppEnvironment()` 可組合項來套用。
如果你需要同時使用多個設定，請[將它們合併在單一 `AppEnvironment()` 可組合項中](#combine-the-settings)。

## 語言地區 {id="locale"}

各個平台處理語言和地區等語言地區 (locale) 設定的方式各不相同。
在[通用公開 API](https://youtrack.jetbrains.com/issue/CMP-4197) 實作完成之前，作為臨時變通方案，
你需要在共用程式碼中定義一個通用入口點。
接著，使用平台專屬的 API 為每個平台提供對應的宣告：

* **Android**：[`Configuration.setLocale()`](https://developer.android.com/reference/android/content/res/Configuration#setLocale(java.util.Locale))
* **iOS**：[`NSLocale.preferredLanguages`](https://developer.apple.com/documentation/foundation/nslocale/preferredlanguages)
* **桌面 (desktop)**：[`Locale.getDefault()`](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Locale.html#getDefault())
* **Web**：[`window.navigator.languages`](https://developer.mozilla.org/en-US/docs/Web/API/Navigator/languages)

在通用原始碼集中，使用 `expect` 關鍵字定義預期的 `LocalAppLocale` 物件。
語言地區是以 [BCP 47](https://www.rfc-editor.org/info/bcp47) 語言標籤來指定，例如 `es`、`es-ES` 或 `zh-Hans`。
將 `customAppLocale` 設為 `null` 即可使用系統語言地區：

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

在應用程式中的每個平台上實作 `Provider()` 函式。
它會變更平台語言地區設定，並透過 CompositionLocal 將所選的語言地區提供給內容，
以便 Compose 使用新的語言地區重新組合內容。

> 預期類別與實際類別 (Expected and actual classes) 目前處於 Beta 階段，因此使用時編譯器會回報警告。
> 若要隱藏此警告，請依照[預期類別與實際類別](multiplatform-expect-actual.md#expected-and-actual-classes)中所述，使用 `-Xexpect-actual-classes` 編譯器選項。
>
{style="note"}

### Android {id="android"}

在 Android 原始碼集中，新增提供帶有所選語言地區之 `LocalConfiguration` 和 `LocalContext` 的 `actual` 實作：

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
        // 為讀取 `Locale.getDefault()` 的程式碼更新語言地區
        Locale.setDefault(new)

        // 為 Compose 程式碼更新語言地區；Compose 會從 `LocalConfiguration` 讀取
        val localizedConfiguration = remember(configuration, new) {
            Configuration(configuration).apply { setLocale(new) }
        }
        
        // 為來自 `res` 目錄的 Android 資源更新語言地區
        // 這些資源是透過 `LocalContext` 載入的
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

> 對於正式環境的 Android 應用程式，建議考慮使用[個別應用程式語言偏好設定 API](https://developer.android.com/guide/topics/resources/app-languages)。
>
{style="note"}

### iOS {id="ios"}

在 iOS 原始碼集中，新增修改 `NSLocale.preferredLanguages` 的 `actual` 實作：
 
```kotlin
actual object LocalAppLocale {
    private const val LANG_KEY = "AppleLanguages"
    private val LocalAppLocale = staticCompositionLocalOf { NSLocale.preferredLanguages.first() as String }
    actual val current: String
        @Composable get() = LocalAppLocale.current

    @Composable
    actual fun Provider(value: String?, content: @Composable () -> Unit) {
        // 更新 iOS 在 `NSLocale.preferredLanguages` 中回報的應用程式語言
        if (value == null) {
            NSUserDefaults.standardUserDefaults.removeObjectForKey(LANG_KEY)
        } else {
            NSUserDefaults.standardUserDefaults.setObject(arrayListOf(value), LANG_KEY)
        }

        // 重新讀取語言地區，讓 `null` 可以解析為目前的系統語言地區
        val new = NSLocale.preferredLanguages.first() as String
        CompositionLocalProvider(LocalAppLocale provides new) {
            content()
        }
    }
}
```

### 桌面 {id="desktop"}

在桌面原始碼集中，新增使用 `Locale.getDefault()` 來更新 JVM 預設語言地區的 `actual` 實作：

```kotlin
actual object LocalAppLocale {
    private var default: Locale? = null
    private val LocalAppLocale = staticCompositionLocalOf { Locale.getDefault().toLanguageTag() }
    actual val current: String
        @Composable get() = LocalAppLocale.current

    @Composable
    actual fun Provider(value: String?, content: @Composable () -> Unit) {
        // 在首次覆寫前儲存系統語言地區，以便 `null` 時能將其還原
        if (default == null) {
            default = Locale.getDefault()
        }
        val new = when(value) {
            null -> default!!
            else -> Locale.forLanguageTag(value.replace('_', '-'))
        }

        // 為讀取 `Locale.getDefault()` 的程式碼更新語言地區
        Locale.setDefault(new)
        CompositionLocalProvider(LocalAppLocale provides new.toLanguageTag()) {
            content()
        }
    }
}
```

### Web {id="web"}

對於 Web 平台，可繞過 `window.navigator.languages` 屬性的唯讀限制，來引入自訂的語言地區邏輯。
請將以下實作新增至 `webMain`/`wasmJsMain` 原始碼集中：

```kotlin
actual object LocalAppLocale {
    private val LocalAppLocale = staticCompositionLocalOf { Locale.current }
    actual val current: String
        @Composable get() = LocalAppLocale.current.toString()

    @Composable
    actual fun Provider(value: String?, content: @Composable () -> Unit) {
        // 更新瀏覽器在 `navigator.languages` 中回報的語言地區
        updateCustomLocale(value?.replace('_', '-'))
        CompositionLocalProvider(LocalAppLocale provides Locale.current) {
            content()
        }
    }
}

// 設定 `index.html` 中覆寫的 `navigator.languages` 所傳回的值，
// 並發送 `languagechange` 事件，讓 Compose 重新讀取瀏覽器的語言地區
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

> 從 Compose Multiplatform 1.13.0 開始，若僅設定 `window.__customLocale` 而未發送 `languagechange` 事件，
> 將不再變更語言地區。
> 如果你使用的是此變通方案的舊版本，請依上述方式進行更新。
>
{style="warning"}

在瀏覽器的 `index.html` 中，於載入應用程式指令碼之前加入以下程式碼，以便讓應用程式讀取覆寫後的 `navigator.languages` 屬性：

```html    
<html lang="en">
    <head>
        <meta charset="UTF-8">
        ...
        <script>
            // 儲存原始唯讀屬性，以便新的 getter 能備援回退至瀏覽器語言
            var currentLanguagesImplementation = Object.getOwnPropertyDescriptor(Navigator.prototype, "languages");

            // 傳回應用程式設定的自訂語言地區，若無則傳回瀏覽器語言
            var newLanguagesImplementation = Object.assign({}, currentLanguagesImplementation, {
                get: function () {
                    if (window.__customLocale) {
                        return [window.__customLocale];
                    } else {
                        return currentLanguagesImplementation.get.apply(this);
                    }
                }
            });
    
            // 為每個 navigator 物件替換該屬性
            Object.defineProperty(Navigator.prototype, "languages", newLanguagesImplementation)
        </script>
        ...
    </head>
    <body>
        <script src="webApp.js"></script>
    </body>
</html>
```

### 在應用程式中實作變更語言地區 {id="implement-changing-the-locale-in-the-app"}

若要變更語言地區，請將語言標籤指派給 `customAppLocale` 變數，例如從設定畫面中指派：

```kotlin
Button(onClick = { customAppLocale = "de" }) {
    Text("Deutsch")
}
```

## 佈景主題 {id="theme"}

Compose Multiplatform 透過 `isSystemInDarkTheme()` 來定義目前的佈景主題。
各平台處理佈景主題的方式互不相同：

* Android 透過以下按位運算來定義佈景主題：
  `Resources.getConfiguration().uiMode and Configuration.UI_MODE_NIGHT_MASK`。
* iOS、桌面和 Web 平台未提供用於覆寫佈景主題的公開 API。
  下方的變通方案依賴內部的 `LocalSystemTheme` 屬性。

在通用公開 API 實作完成之前，作為臨時變通方案，你可以使用 `expect`/`actual` 機制來處理這種差異，以管理平台專屬的佈景主題自訂設定：

在共用程式碼中，使用 `expect` 關鍵字定義預期的 `LocalAppTheme` 物件：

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

在 Android 原始碼集中，新增使用 `LocalConfiguration` API 的 `actual` 實作：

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

### iOS、桌面與 Web {id="theme-ios-desktop-web"}

在 iOS、桌面和 Web 原始碼集中，新增直接修改 `LocalSystemTheme` 的 `actual` 實作：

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

若要變更應用程式的解析度 `Density`，你可以使用所有平台皆支援的通用 `LocalDensity` API：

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

當 `customAppDensity` 為 `null` 時，`AppEnvironment()` 會傳遞它所接收到的 `LocalDensity` 值。
除非你在組合階層中較高層處覆寫了 `LocalDensity`，否則這就是系統密度。

## 合併設定 {id="combine-the-settings"}

上述各節均分別定義了自己的 `AppEnvironment()` 可組合項。
如果你在同一個專案中需要多項設定，請不要複製所有這些定義，因為它們會彼此衝突。
相反地，請定義單一提供所有值的 `AppEnvironment()` 可組合項：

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

將應用程式的內容包裹在 `AppEnvironment()` 中以套用這些設定：

```kotlin
@Composable
fun App() {
    AppEnvironment {
        // 你的應用程式內容
    }
}
```

## 後續步驟 {id="what-s-next"}

* 取得關於[資源限定詞](compose-multiplatform-resources-setup.md#qualifiers)的更多詳細資訊。
* 了解如何[將資源在地化](compose-localize-strings.md)。