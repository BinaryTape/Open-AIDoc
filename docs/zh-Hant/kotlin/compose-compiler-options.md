[//]: # (title: Compose 編譯器選項 DSL)

Compose 編譯器 Gradle 外掛程式提供了一個 DSL，用於設定各種編譯器選項。
你可以在套用該外掛程式的模組中的 `build.gradle.kts` 檔案內，透過 `composeCompiler {}` 區塊來設定編譯器。

你可以指定兩種類型的選項：

* 一般編譯器設定，可根據任何指定專案的需求予以啟用或停用。
* 功能旗標（Feature flags），用於啟用或停用最終會成為基準功能一部分的新功能和實驗功能。

你可以在 Compose 編譯器 Gradle 外掛程式 API 參考中找到[可用的一般設定清單](https://kotlinlang.org/api/kotlin-gradle-plugin/compose-compiler-gradle-plugin/org.jetbrains.kotlin.compose.compiler.gradle/-compose-compiler-gradle-plugin-extension/)與[支援的功能旗標清單](https://kotlinlang.org/api/kotlin-gradle-plugin/compose-compiler-gradle-plugin/org.jetbrains.kotlin.compose.compiler.gradle/-compose-feature-flag/-companion/)。

以下是一個配置範例：

```kotlin
composeCompiler {
    includeSourceInformation = true

    featureFlags = setOf(
        ComposeFeatureFlag.PausableComposition.disabled(),
        ComposeFeatureFlag.OptimizeNonSkippingGroups
    )
}
```

> Gradle 外掛程式為數個在 Kotlin 2.0 之前只能手動指定的 Compose 編譯器選項提供了預設值。
> 例如，如果你使用 `freeCompilerArgs` 設定了其中任何一個選項，Gradle 將回報重複選項錯誤。
>
{style="warning"}

## 功能旗標的目的與用法 {id="purpose-and-use-of-feature-flags"}

功能旗標被整理為一組獨立的選項，以盡量減少隨著新旗標的不斷推出與棄用而對最上層屬性造成的變更。

若要啟用預設停用的功能旗標，請在集合中指定它，例如：

```kotlin
featureFlags = setOf(ComposeFeatureFlag.OptimizeNonSkippingGroups)
```

若要停用預設啟用的功能旗標，請對其呼叫 `disabled()` 函式，例如：

```kotlin
featureFlags = setOf(ComposeFeatureFlag.PausableComposition.disabled())
```

如果你是直接設定 Compose 編譯器，請使用以下語法將功能旗標傳遞給它：

```none
-P plugin:androidx.compose.compiler.plugins.kotlin:featureFlag=<flag name>
```

請參閱 Compose 編譯器 Gradle 外掛程式 API 參考中的[支援的功能旗標清單](https://kotlinlang.org/api/kotlin-gradle-plugin/compose-compiler-gradle-plugin/org.jetbrains.kotlin.compose.compiler.gradle/-compose-feature-flag/-companion/)。