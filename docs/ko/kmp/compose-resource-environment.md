[//]: # (title: 로컬 리소스 환경 관리)
<web-summary>Compose Multiplatform 앱에서 리소스에 사용되는 로캘, 테마 및 화면 밀도를 런타임에 변경하는 방법을 알아봅니다.</web-summary>

<show-structure depth="2"/>

언어나 테마 변경과 같이 사용자가 앱 환경을 맞춤 설정할 수 있도록 인앱 설정을 관리해야 할 수 있습니다.
애플리케이션의 리소스 환경을 동적으로 업데이트하려면 앱에서 사용하는 다음과 같은 리소스 관련 설정을 구성할 수 있습니다.

* [로캘(언어 및 지역)](#locale)
* [테마](#theme)
* [해상도 밀도](#density)

아래 예제의 각 설정은 `customAppLocale`과 같은 변수에 의해 제어되며, `AppEnvironment()` 컴포저블을 통해 적용됩니다.
여러 설정이 필요한 경우 [단일 `AppEnvironment()` 컴포저블로 결합](#combine-the-settings)할 수 있습니다.

## 로캘 {id="locale"}

각 플랫폼은 언어 및 지역과 같은 로캘 설정을 서로 다르게 처리합니다.
[공통 공개 API](https://youtrack.jetbrains.com/issue/CMP-4197)가 구현될 때까지의 임시 해결책으로, 공통 코드에 공통 진입점을 정의해야 합니다.
그런 다음 각 플랫폼별 API를 사용하여 해당 플랫폼에 맞는 선언을 제공합니다.

* **Android**: [`Configuration.setLocale()`](https://developer.android.com/reference/android/content/res/Configuration#setLocale(java.util.Locale))
* **iOS**: [`NSLocale.preferredLanguages`](https://developer.apple.com/documentation/foundation/nslocale/preferredlanguages)
* **데스크톱**: [`Locale.getDefault()`](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Locale.html#getDefault())
* **웹**: [`window.navigator.languages`](https://developer.mozilla.org/en-US/docs/Web/API/Navigator/languages)

공통 소스 세트에서 `expect` 키워드를 사용하여 기대되는 `LocalAppLocale` 객체를 정의합니다.
로캘은 `es`, `es-ES`, `zh-Hans`와 같은 [BCP 47](https://www.rfc-editor.org/info/bcp47) 언어 태그로 지정됩니다.
시스템 로캘을 사용하려면 `customAppLocale`을 `null`로 설정합니다.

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

앱의 모든 플랫폼에 대해 `Provider()` 함수를 구현하세요.
이 함수는 플랫폼 로캘 설정을 변경하고 composition locals를 통해 선택한 로캘을 콘텐츠에 제공하므로, Compose는 새 로캘로 콘텐츠를 재구성(recompose)합니다.

> Expected 및 actual 클래스는 베타 상태이므로 컴파일러에서 이를 사용할 때 경고를 보고합니다.
> 경고를 억제하려면 [Expected 및 actual 클래스](multiplatform-expect-actual.md#expected-and-actual-classes)에 설명된 대로 `-Xexpect-actual-classes` 컴파일러 옵션을 사용하세요.
>
{style="note"}

### Android {id="android"}

Android 소스 세트에서 선택한 로캘과 함께 `LocalConfiguration` 및 `LocalContext`를 제공하는 `actual` 구현을 추가합니다.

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
        // `Locale.getDefault()`를 읽는 코드를 위해 로캘을 업데이트합니다
        Locale.setDefault(new)

        // Compose 코드를 위해 로캘을 업데이트합니다. Compose는 `LocalConfiguration`에서 읽어옵니다
        val localizedConfiguration = remember(configuration, new) {
            Configuration(configuration).apply { setLocale(new) }
        }
        
        // `res` 디렉터리의 Android 리소스를 위해 로캘을 업데이트합니다
        // 이러한 리소스는 `LocalContext`를 통해 로드됩니다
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

> 프로덕션 Android 앱의 경우 [앱별 언어 환경설정 API](https://developer.android.com/guide/topics/resources/app-languages)를 고려해 보세요.
>
{style="note"}

### iOS {id="ios"}

iOS 소스 세트에서 `NSLocale.preferredLanguages`를 수정하는 `actual` 구현을 추가합니다.
 
```kotlin
actual object LocalAppLocale {
    private const val LANG_KEY = "AppleLanguages"
    private val LocalAppLocale = staticCompositionLocalOf { NSLocale.preferredLanguages.first() as String }
    actual val current: String
        @Composable get() = LocalAppLocale.current

    @Composable
    actual fun Provider(value: String?, content: @Composable () -> Unit) {
        // iOS가 `NSLocale.preferredLanguages`에 보고하는 앱 언어를 업데이트합니다
        if (value == null) {
            NSUserDefaults.standardUserDefaults.removeObjectForKey(LANG_KEY)
        } else {
            NSUserDefaults.standardUserDefaults.setObject(arrayListOf(value), LANG_KEY)
        }

        // `null`이 현재 시스템 로캘로 해석되도록 로캘을 다시 읽어옵니다
        val new = NSLocale.preferredLanguages.first() as String
        CompositionLocalProvider(LocalAppLocale provides new) {
            content()
        }
    }
}
```

### 데스크톱 {id="desktop"}

데스크톱 소스 세트에서 `Locale.getDefault()`를 사용하여 JVM의 기본 로캘을 업데이트하는 `actual` 구현을 추가합니다.

```kotlin
actual object LocalAppLocale {
    private var default: Locale? = null
    private val LocalAppLocale = staticCompositionLocalOf { Locale.getDefault().toLanguageTag() }
    actual val current: String
        @Composable get() = LocalAppLocale.current

    @Composable
    actual fun Provider(value: String?, content: @Composable () -> Unit) {
        // 첫 번째 오버라이드 전에 시스템 로캘을 저장하여 `null`이 이를 복원할 수 있도록 합니다
        if (default == null) {
            default = Locale.getDefault()
        }
        val new = when(value) {
            null -> default!!
            else -> Locale.forLanguageTag(value.replace('_', '-'))
        }

        // `Locale.getDefault()`를 읽는 코드를 위해 로캘을 업데이트합니다
        Locale.setDefault(new)
        CompositionLocalProvider(LocalAppLocale provides new.toLanguageTag()) {
            content()
        }
    }
}
```

### 웹 {id="web"}

웹 플랫폼의 경우 `window.navigator.languages` 속성의 읽기 전용 제한을 우회하여 커스텀 로캘 로직을 도입합니다.
`webMain`/`wasmJsMain` 소스 세트에 다음 구현을 추가합니다.

```kotlin
actual object LocalAppLocale {
    private val LocalAppLocale = staticCompositionLocalOf { Locale.current }
    actual val current: String
        @Composable get() = LocalAppLocale.current.toString()

    @Composable
    actual fun Provider(value: String?, content: @Composable () -> Unit) {
        // 브라우저가 `navigator.languages`에 보고하는 로캘을 업데이트합니다
        updateCustomLocale(value?.replace('_', '-'))
        CompositionLocalProvider(LocalAppLocale provides Locale.current) {
            content()
        }
    }
}

// `index.html`의 `navigator.languages` 오버라이드에서 반환하는 값을 설정하고
// `languagechange` 이벤트를 전달(dispatch)하여 Compose가 브라우저 로캘을 다시 읽도록 합니다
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

> Compose Multiplatform 1.13.0부터는 `languagechange` 이벤트를 발생시키지 않고 `window.__customLocale`만 설정하면 로캘이 더 이상 변경되지 않습니다.
> 이 우회 방법의 이전 버전을 사용했다면 위와 같이 업데이트하세요.
>
{style="warning"}

브라우저의 `index.html`에서 애플리케이션 스크립트를 로드하기 전에 다음 코드를 배치하여 애플리케이션이 재정의된 `navigator.languages` 속성을 읽도록 합니다.

```html    
<html lang="en">
    <head>
        <meta charset="UTF-8">
        ...
        <script>
            // 새 getter가 브라우저 언어로 fallback할 수 있도록 원래의 읽기 전용 속성을 저장합니다
            var currentLanguagesImplementation = Object.getOwnPropertyDescriptor(Navigator.prototype, "languages");

            // 앱에서 설정한 커스텀 로캘을 반환하거나, 없는 경우 브라우저 언어를 반환합니다
            var newLanguagesImplementation = Object.assign({}, currentLanguagesImplementation, {
                get: function () {
                    if (window.__customLocale) {
                        return [window.__customLocale];
                    } else {
                        return currentLanguagesImplementation.get.apply(this);
                    }
                }
            });
    
            // 모든 navigator 객체에 대해 속성을 대체합니다
            Object.defineProperty(Navigator.prototype, "languages", newLanguagesImplementation)
        </script>
        ...
    </head>
    <body>
        <script src="webApp.js"></script>
    </body>
</html>
```

### 앱에서 로캘 변경 구현하기 {id="implement-changing-the-locale-in-the-app"}

로캘을 변경하려면 설정 화면 등에서 `customAppLocale` 변수에 언어 태그를 할당합니다.

```kotlin
Button(onClick = { customAppLocale = "de" }) {
    Text("Deutsch")
}
```

## 테마 {id="theme"}

Compose Multiplatform은 `isSystemInDarkTheme()`를 통해 현재 테마를 정의합니다.
테마는 플랫폼마다 다르게 처리됩니다.

* Android는 다음과 같은 비트 연산을 통해 테마를 정의합니다:
  `Resources.getConfiguration().uiMode and Configuration.UI_MODE_NIGHT_MASK`.
* iOS, 데스크톱 및 웹 플랫폼은 테마를 재정의하기 위한 공개 API를 제공하지 않습니다.
  아래의 우회 방법은 내부 속성인 `LocalSystemTheme`을 사용합니다.

공통 공개 API가 구현될 때까지의 임시 해결책으로, `expect`/`actual` 메커니즘을 사용하여 플랫폼별 테마 커스터마이징을 처리함으로써 이러한 차이점을 해결할 수 있습니다.

공통 코드에서 `expect` 키워드를 사용하여 기대되는 `LocalAppTheme` 객체를 정의합니다.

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

Android 소스 세트에서 `LocalConfiguration` API를 사용하는 `actual` 구현을 추가합니다.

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

### iOS, 데스크톱 및 웹 {id="theme-ios-desktop-web"}

iOS, 데스크톱 및 웹 소스 세트에서 `LocalSystemTheme`을 직접 변경하는 `actual` 구현을 추가합니다.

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

## 밀도 {id="density"}

애플리케이션의 해상도 `Density`를 변경하려면 모든 플랫폼에서 지원되는 공통 `LocalDensity` API를 사용할 수 있습니다.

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

`customAppDensity`가 `null`일 때 `AppEnvironment()`는 수신한 `LocalDensity` 값을 그대로 전달합니다.
컴포지션 상위에서 `LocalDensity`를 재정의하지 않는 한 이는 시스템 밀도입니다.

## 설정 결합하기 {id="combine-the-settings"}

위의 각 섹션에서는 고유한 `AppEnvironment()` 컴포저블을 정의했습니다.
하나의 프로젝트에 여러 설정이 필요한 경우 서로 충돌하므로 이러한 정의를 모두 복사하지 마세요.
대신 모든 값을 제공하는 단일 `AppEnvironment()` 컴포저블을 정의합니다.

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

설정을 적용하려면 앱의 콘텐츠를 `AppEnvironment()`로 감싸세요.

```kotlin
@Composable
fun App() {
    AppEnvironment {
        // 앱 콘텐츠
    }
}
```

## 다음 단계는? {id="what-s-next"}

* [리소스 한정자(qualifiers)](compose-multiplatform-resources-setup.md#qualifiers)에 대해 자세히 알아보세요.
* [리소스 현지화 방법](compose-localize-strings.md)을 알아보세요.