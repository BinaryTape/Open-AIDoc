[//]: # (title: ローカルリソース環境の管理)
<web-summary>Compose Multiplatform アプリで、リソースに使用されるロケール、テーマ、画面密度を実行時に変更する方法を学びます。</web-summary>

<show-structure depth="2"/>

言語やテーマの変更など、ユーザーが体験をカスタマイズできるようにアプリ内設定を管理する必要がある場合があります。
アプリケーションのリソース環境を動的に更新するために、アプリケーションで使用される以下のリソース関連設定を構成できます。

* [ロケール（言語と地域）](#locale)
* [テーマ](#theme)
* [解像度密度（Density）](#density)

以下の例にある各設定は `customAppLocale` などの変数によって制御され、`AppEnvironment()` コンポーザブルによって適用されます。
複数の設定が必要な場合は、[それらを単一の `AppEnvironment()` コンポーザブルに結合](#combine-the-settings)してください。

## ロケール {id="locale"}

言語や地域などのロケール設定の処理方法は、プラットフォームごとに異なります。
[共通のパブリック API](https://youtrack.jetbrains.com/issue/CMP-4197) が実装されるまでの一時的な回避策として、共有コード内に共通のエントリポイントを定義する必要があります。
その後、プラットフォーム固有の API を使用して、各プラットフォームに対応する宣言を提供します。

* **Android**: [`Configuration.setLocale()`](https://developer.android.com/reference/android/content/res/Configuration#setLocale(java.util.Locale))
* **iOS**: [`NSLocale.preferredLanguages`](https://developer.apple.com/documentation/foundation/nslocale/preferredlanguages)
* **デスクトップ**: [`Locale.getDefault()`](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Locale.html#getDefault())
* **ウェブ**: [`window.navigator.languages`](https://developer.mozilla.org/en-US/docs/Web/API/Navigator/languages)

共通ソースセットで、`expect` キーワードを使用して期待される `LocalAppLocale` オブジェクトを定義します。
ロケールは、`es`、`es-ES`、`zh-Hans` などの [BCP 47](https://www.rfc-editor.org/info/bcp47) 言語タグとして指定されます。
システムロケールを使用するには、`customAppLocale` を `null` に設定します。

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

アプリ内のすべてのプラットフォーム向けに `Provider()` 関数を実装します。
この関数はプラットフォームのロケール設定を変更し、CompositionLocal を通じて選択されたロケールをコンテンツに提供するため、Compose は新しいロケールでコンテンツを再コンポーズします。

> expected クラスと actual クラスはベータ版であるため、コンパイラは使用時に警告を出力します。
> この警告を抑制するには、[expected クラスと actual クラス](multiplatform-expect-actual.md#expected-and-actual-classes) で説明されているように、`-Xexpect-actual-classes` コンパイラオプションを使用してください。
>
{style="note"}

### Android {id="android"}

Android ソースセットに、選択されたロケールを持つ `LocalConfiguration` と `LocalContext` を提供する `actual` 実装を追加します。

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
        // `Locale.getDefault()` を読み取るコードのロケールを更新
        Locale.setDefault(new)

        // Compose コード用のロケールを更新。Compose は `LocalConfiguration` から読み取る
        val localizedConfiguration = remember(configuration, new) {
            Configuration(configuration).apply { setLocale(new) }
        }
        
        // `res` ディレクトリからの Android リソース用のロケールを更新
        // これらのリソースは `LocalContext` 経由でロードされる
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

> 本番環境の Android アプリケーションでは、[アプリごとの言語設定 API](https://developer.android.com/guide/topics/resources/app-languages) の使用を検討してください。
>
{style="note"}

### iOS {id="ios"}

iOS ソースセットに、`NSLocale.preferredLanguages` を変更する `actual` 実装を追加します。
 
```kotlin
actual object LocalAppLocale {
    private const val LANG_KEY = "AppleLanguages"
    private val LocalAppLocale = staticCompositionLocalOf { NSLocale.preferredLanguages.first() as String }
    actual val current: String
        @Composable get() = LocalAppLocale.current

    @Composable
    actual fun Provider(value: String?, content: @Composable () -> Unit) {
        // iOS が `NSLocale.preferredLanguages` で報告するアプリ言語を更新
        if (value == null) {
            NSUserDefaults.standardUserDefaults.removeObjectForKey(LANG_KEY)
        } else {
            NSUserDefaults.standardUserDefaults.setObject(arrayListOf(value), LANG_KEY)
        }

        // ロケールを再度読み取り、`null` が現在のシステムロケールに解決されるようにする
        val new = NSLocale.preferredLanguages.first() as String
        CompositionLocalProvider(LocalAppLocale provides new) {
            content()
        }
    }
}
```

### デスクトップ {id="desktop"}

デスクトップソースセットに、`Locale.getDefault()` を使用して JVM のデフォルトロケールを更新する `actual` 実装を追加します。

```kotlin
actual object LocalAppLocale {
    private var default: Locale? = null
    private val LocalAppLocale = staticCompositionLocalOf { Locale.getDefault().toLanguageTag() }
    actual val current: String
        @Composable get() = LocalAppLocale.current

    @Composable
    actual fun Provider(value: String?, content: @Composable () -> Unit) {
        // 最初の上書きの前にシステムロケールを保存し、`null` で復元できるようにする
        if (default == null) {
            default = Locale.getDefault()
        }
        val new = when(value) {
            null -> default!!
            else -> Locale.forLanguageTag(value.replace('_', '-'))
        }

        // `Locale.getDefault()` を読み取るコードのロケールを更新
        Locale.setDefault(new)
        CompositionLocalProvider(LocalAppLocale provides new.toLanguageTag()) {
            content()
        }
    }
}
```

### ウェブ {id="web"}

ウェブプラットフォームでは、`window.navigator.languages` プロパティの読み取り専用の制限をバイパスして、カスタムロケールロジックを導入します。
`webMain`/`wasmJsMain` ソースセットに以下の実装を追加します。

```kotlin
actual object LocalAppLocale {
    private val LocalAppLocale = staticCompositionLocalOf { Locale.current }
    actual val current: String
        @Composable get() = LocalAppLocale.current.toString()

    @Composable
    actual fun Provider(value: String?, content: @Composable () -> Unit) {
        // ブラウザが `navigator.languages` で報告するロケールを更新
        updateCustomLocale(value?.replace('_', '-'))
        CompositionLocalProvider(LocalAppLocale provides Locale.current) {
            content()
        }
    }
}

// `index.html` の `navigator.languages` のオーバーライドによって返される値を設定し、
// `languagechange` イベントを発火して Compose がブラウザのロケールを再読込できるようにする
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

> Compose Multiplatform 1.13.0 以降では、`languagechange` イベントを発火させずに `window.__customLocale` を設定してもロケールは変更されなくなりました。
> この回避策の以前のバージョンを使用していた場合は、上記のように更新してください。
>
{style="warning"}

ブラウザの `index.html` で、アプリケーションスクリプトを読み込む前に以下のコードを配置し、アプリケーションがオーバーライドされた `navigator.languages` プロパティを読み取れるようにします。

```html    
<html lang="en">
    <head>
        <meta charset="UTF-8">
        ...
        <script>
            // 新しいゲッターがブラウザ言語にフォールバックできるように、元の読み取り専用プロパティを保存
            var currentLanguagesImplementation = Object.getOwnPropertyDescriptor(Navigator.prototype, "languages");

            // アプリによって設定されたカスタムロケールを返す（存在しない場合はブラウザ言語）
            var newLanguagesImplementation = Object.assign({}, currentLanguagesImplementation, {
                get: function () {
                    if (window.__customLocale) {
                        return [window.__customLocale];
                    } else {
                        return currentLanguagesImplementation.get.apply(this);
                    }
                }
            });
    
            // すべての navigator オブジェクトに対してプロパティを置換
            Object.defineProperty(Navigator.prototype, "languages", newLanguagesImplementation)
        </script>
        ...
    </head>
    <body>
        <script src="webApp.js"></script>
    </body>
</html>
```

### アプリ内でのロケール変更の実装 {id="implement-changing-the-locale-in-the-app"}

ロケールを変更するには、設定画面などから `customAppLocale` 変数に言語タグを代入します。

```kotlin
Button(onClick = { customAppLocale = "de" }) {
    Text("Deutsch")
}
```

## テーマ {id="theme"}

Compose Multiplatform は、`isSystemInDarkTheme()` を介して現在のテーマを定義します。
テーマの処理方法はプラットフォームによって異なります。

* Android では、次のビット演算によってテーマが定義されます:
  `Resources.getConfiguration().uiMode and Configuration.UI_MODE_NIGHT_MASK`。
* iOS、デスクトップ、およびウェブプラットフォームには、テーマをオーバーライドするためのパブリック API が用意されていません。
  以下の回避策は、内部プロパティである `LocalSystemTheme` に依存しています。

共通のパブリック API が実装されるまでの一時的な回避策として、`expect`/`actual` メカニズムを使用してこの差異に対処し、プラットフォーム固有のテーマのカスタマイズを管理できます。

共通コードで、`expect` キーワードを使用して期待される `LocalAppTheme` オブジェクトを定義します。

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

Android ソースセットに、`LocalConfiguration` API を使用する `actual` 実装を追加します。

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

### iOS、デスクトップ、ウェブ {id="theme-ios-desktop-web"}

iOS、デスクトップ、およびウェブのソースセットに、`LocalSystemTheme` を直接変更する `actual` 実装を追加します。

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

## 密度（Density） {id="density"}

アプリケーションの解像度 `Density` を変更するには、すべてのプラットフォームでサポートされている共通の `LocalDensity` API を使用できます。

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

`customAppDensity` が `null` の場合、`AppEnvironment()` は受け取った `LocalDensity` の値をそのまま渡します。
コンポジションの上位で `LocalDensity` をオーバーライドしていない限り、これはシステム密度になります。

## 設定の結合 {id="combine-the-settings"}

上記の各セクションでは、それぞれ独自の `AppEnvironment()` コンポーザブルを定義しています。
1 つのプロジェクトで複数の設定が必要な場合、これらすべての定義をそのままコピーすると競合が発生します。
代わりに、すべての値を提供する単一の `AppEnvironment()` コンポーザブルを定義してください。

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

アプリのコンテンツを `AppEnvironment()` でラップして設定を適用します。

```kotlin
@Composable
fun App() {
    AppEnvironment {
        // アプリのコンテンツ
    }
}
```

## 次のステップ {id="what-s-next"}

* [リソース修飾子](compose-multiplatform-resources-setup.md#qualifiers) の詳細を確認する。
* [リソースのローカライズ](compose-localize-strings.md) 方法を学ぶ。