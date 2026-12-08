[//]: # (title: Kotlin Multiplatform 相容性指南)

<show-structure depth="1"/>

本指南總結了你在使用 Kotlin Multiplatform 開發專案時可能會遇到的[不相容變更](https://kotlinlang.org/docs/kotlin-evolution-principles.html#incompatible-changes)。

> 有關 Compose Multiplatform 的資訊，
> 請參閱 [Compose Multiplatform 新功能](https://kotlinlang.org/docs/multiplatform/whats-new-compose.html)
> 以及 [Kotlin 與 Jetpack 相容性](compose-compatibility-and-versioning.md)頁面。
> 
{style="note"}

Kotlin 目前的穩定版本為 %kotlinVersion%。請注意特定變更相對於你專案中使用的 Kotlin 版本的棄用週期，例如：

* 從 Kotlin 1.7.0 升級至 Kotlin 1.9.0 時，請檢查在 [Kotlin 1.9.0](#kotlin-1-9-0-1-9-25) 以及 [Kotlin 1.7.0−1.8.22](#kotlin-1-7-0-1-8-22) 中生效的不相容變更。
* 從 Kotlin 1.9.0 升級至 Kotlin 2.0.0 時，請檢查在 [Kotlin 2.0.0](#kotlin-2-0-0-and-later) 以及 [Kotlin 1.9.0−1.9.25](#kotlin-1-9-0-1-9-25) 中生效的不相容變更。

## 版本相容性 {id="version-compatibility"}

在配置專案時，請檢查特定版本的 Kotlin Multiplatform Gradle 外掛程式（與你專案中的 Kotlin 版本相同）與 Gradle、Xcode 和 Android Gradle 外掛程式版本的相容性：

| Kotlin Multiplatform 外掛程式版本 | Gradle                                | Android Gradle 外掛程式                             | Xcode   |
|-----------------------------------|---------------------------------------|---------------------------------------------------|---------|
| 2.5.0                             | %minGradleVersion%–%maxGradleVersion% | %minAndroidGradleVersion%–%maxAndroidGradleVersion% | %xcode% |
| 2.4.20–2.4.21                     | 7.6.3–9.7.0                           | 8.5.2–9.3.1                                       | 26.4    |
| 2.4.0–2.4.10                      | 7.6.3–9.5.0                           | 8.5.2–9.1.0                                       | 26.4    |
| 2.3.20–2.3.21                     | 7.6.3–9.3.0                           | 8.2.2–9.0.0                                       | 26.0    |
| 2.3.10                            | 7.6.3–9.0.0                           | 8.2.2–9.0.0                                       | 26.0    |
| 2.3.0                             | 7.6.3–9.0.0                           | 8.2.2–8.13.0                                      | 26.0    |
| 2.2.21                            | 7.6.3–8.14                            | 7.3.1–8.11.1                                      | 26.0    |
| 2.2.20                            | 7.6.3–8.14                            | 7.3.1–8.11.1                                      | 16.4    |
| 2.2.0–2.2.10                      | 7.6.3–8.14                            | 7.3.1–8.10.0                                      | 16.3    |
| 2.1.21                            | 7.6.3–8.12.1                          | 7.3.1–8.7.2                                       | 16.3    |
| 2.1.20                            | 7.6.3–8.11                            | 7.4.2–8.7.2                                       | 16.0    |
| 2.1.0–2.1.10                      | 7.6.3–8.10*                           | 7.4.2–8.7.2                                       | 16.0    |
| 2.0.21                            | 7.5–8.8*                              | 7.4.2–8.5                                         | 16.0    |
| 2.0.20                            | 7.5–8.8*                              | 7.4.2–8.5                                         | 15.3    |
| 2.0.0                             | 7.5–8.5                               | 7.4.2–8.3                                         | 15.3    |
| 1.9.20                            | 7.5–8.1.1                             | 7.4.2–8.2                                         | 15.0    |

> *Kotlin 2.0.20–2.0.21 與 Kotlin 2.1.0–2.1.10 完全相容至 Gradle 8.6。
> Gradle 8.7–8.10 也受到支援，但只有一個例外：如果你使用 Kotlin Multiplatform Gradle 外掛程式，
> 在多平台專案中的 JVM 目標呼叫 `withJava()` 函式時可能會看到棄用警告。
> 如需詳細資訊，請參閱[預設建立的 Java 原始碼集](#java-source-sets-created-by-default)。
>
{style="warning"}

## Kotlin 2.0.0 及更新版本 {id="kotlin-2-0-0-and-later"}

本節涵蓋在 Kotlin 2.0.0−%kotlinVersion% 中結束棄用週期並生效的不相容變更。

<a id="android-target-rename"></a>
### 遷移至適用於 Android 目標的 Google 外掛程式 {id="migrate-to-google-s-plugin-for-android-targets"}

**變更了什麼？**

在 Kotlin 2.3.0 之前，我們透過 `com.android.application` 與 `com.android.library` 外掛程式提供對 Android 目標的支援。
這是 Google 的 Android 團隊為 Kotlin Multiplatform 量身打造專用外掛程式期間的過渡解決方案。

最初我們使用 `android` 區塊，但後來轉移至 `androidTarget` 區塊，以便將 `android` 名稱保留給新外掛程式使用。

現在，來自 Android 團隊的 [`com.android.kotlin.multiplatform.library` 外掛程式](https://developer.android.com/kotlin/multiplatform/plugin)
已經推出，你可以將其與原本的 `android` 區塊搭配使用。

Kotlin 2.3.0 在 Kotlin Multiplatform 專案中使用 `androidTarget` 名稱時引入了棄用警告，
而 Kotlin 2.3.10 暫時針對 Android Gradle 外掛程式 (AGP) 8.x 隱藏了該警告。從 Kotlin 2.5.0 開始，
透過 `androidTarget` 區塊直接整合 `com.android.application` 與 `com.android.library` 外掛程式已被無條件棄用，
無論 AGP 版本為何都會回報該警告。

**現在的最佳實務是什麼？**

遷移至新的 `com.android.kotlin.multiplatform.library` 外掛程式。將所有出現的 `androidTarget` 區塊重新命名為 `android`。
有關如何遷移的詳細說明，請參閱 Google 的[遷移指南](https://developer.android.com/kotlin/multiplatform/plugin#migrate)。

**變更何時生效？**

以下是 Kotlin Multiplatform Gradle 外掛程式的棄用週期：

* 1.9.0：在 Kotlin Multiplatform 專案中使用 `android` 名稱時引入棄用警告
* 2.1.0：將此警告提升為錯誤
* 2.2.0：從 Kotlin Multiplatform Gradle 外掛程式中移除 `android` 目標 DSL
* 2.3.0：新的 Android 外掛程式可用；在 Kotlin Multiplatform 專案中使用 `androidTarget` 名稱時引入棄用警告。
* 2.3.10：還原在 Kotlin Multiplatform 專案中使用 `androidTarget` 名稱時的棄用警告。
* 2.5.0：無論 AGP 版本為何，針對透過 `androidTarget` 直接整合 AGP 的做法無條件回報棄用警告

### 棄用位元碼 (bitcode) 嵌入 {id="deprecated-bitcode-embedding"}

**變更了什麼？**

Bitcode 嵌入在 Xcode 14 中已被棄用，並在 Xcode 15 中針對所有 Apple 目標移除。因此，框架配置的 `embedBitcode`
參數，以及命令列引數 `-Xembed-bitcode` 和 `-Xembed-bitcode-marker` 在 Kotlin 中均已棄用。

**現在的最佳實務是什麼？**

如果你仍在使用較早版本的 Xcode，但希望升級至 Kotlin 2.0.20 或更新版本，
請在你的 Xcode 專案中停用 bitcode 嵌入。

**變更何時生效？**

以下是規劃的棄用週期：

* 2.0.20：Kotlin/Native 編譯器不再支援 bitcode 嵌入
* 2.1.0：Kotlin Multiplatform Gradle 外掛程式中的 `embedBitcode` DSL 被棄用並發出警告
* 2.2.0：警告提升為錯誤
* 2.3.0：移除 `embedBitcode` DSL

<a id="java-source-set-created-by-default"></a>
### 預設建立的 Java 原始碼集 {id="java-source-sets-created-by-default"}

**變更了什麼？**

為了使 Kotlin Multiplatform 與 Gradle 的變更保持一致，我們正在逐步淘汰 `jvm` 目標上的 `withJava()` 函式。
`withJava()` 函式透過建立必要的 Java 原始碼集，來實現與 Gradle Java 外掛程式的整合。
從 Kotlin 2.1.20 開始，這些 Java 原始碼集將預設建立；從 Kotlin 2.5.0 開始，呼叫 `withJava()`
會產生編譯錯誤（該 API 僅在 Gradle 8.14 上保持功能，隨後在 Gradle 9.0 中被禁止）。

**現在的最佳實務是什麼？**

以往，你必須明確使用 `withJava()` 函式來建立 `src/jvmMain/java` 與 `src/jvmTest/java` 原始碼集：

```kotlin
kotlin {
    jvm {
        withJava()
    }
}
``` 

現在你可以從建置指令碼中移除 `withJava()` 函式，並將任何現有的 Java 原始碼移動到預設的
JVM 原始碼集目錄：

* 將主要的 Java 原始碼從 `src/main/java` 移動到 `src/jvmMain/java`。
* 將測試的 Java 原始碼從 `src/test/java` 移動到 `src/jvmTest/java`。

此外，Gradle 現在僅在存在 Java 原始碼時才執行 Java 編譯任務，這會觸發以前未曾執行的 JVM 驗證診斷。
如果你為 `KotlinJvmCompile` 任務或在 `compilerOptions` 內部明確配置了不相容的 JVM 目標，此診斷將會失敗。
有關確保 JVM 目標相容性的指導，請參閱[檢查相關編譯任務的 JVM 目標相容性](https://kotlinlang.org/docs/gradle-configure-project.html#check-for-jvm-target-compatibility-of-related-compile-tasks)。

如果你的專案使用的 Gradle 版本高於 8.7，且不依賴 Gradle Java 外掛程式（例如 [Java](https://docs.gradle.org/current/userguide/java_plugin.html)、[Java Library](https://docs.gradle.org/current/userguide/java_library_plugin.html) 或 [Application](https://docs.gradle.org/current/userguide/application_plugin.html)），
也沒有依賴相依於 Gradle Java 外掛程式的第三方 Gradle 外掛程式，則可以移除 `withJava()` 函式。

如果你的專案使用了 [Application](https://docs.gradle.org/current/userguide/application_plugin.html) Gradle Java 外掛程式，
我們建議遷移至[新的實驗性 DSL](https://kotlinlang.org/docs/whatsnew2120.html#kotlin-multiplatform-new-dsl-to-replace-gradle-s-application-plugin)。
從 Gradle 8.7 開始，Application 外掛程式將無法再與 Kotlin Multiplatform Gradle 外掛程式搭配使用。

如果你想在多平台專案中同時使用 Kotlin Multiplatform Gradle 外掛程式與其他適用於 Java 的 Gradle 外掛程式，
請參閱[已棄用的 Kotlin Multiplatform Gradle 外掛程式與 Java 外掛程式相容性](multiplatform-compatibility-guide.md#deprecated-compatibility-with-kotlin-multiplatform-gradle-plugin-and-gradle-java-plugins)。

如果你在 Kotlin 2.1.20 和高於 8.7 的 Gradle 版本中使用 [Java test fixtures](https://docs.gradle.org/current/userguide/java_testing.html#sec:java_test_fixtures) Gradle 外掛程式，
該外掛程式將無法正常運作。請改為升級至已解決此問題的 [Kotlin 2.1.21](https://kotlinlang.org/docs/releases.html#release-details)。

如果你遇到任何問題，請在我們的[問題追蹤器](https://kotl.in/issue)中回報，或在我們的[公開 Slack 頻道](https://kotlinlang.slack.com/archives/C19FD9681)中尋求協助。

**變更何時生效？**

以下是規劃的棄用週期：

* Gradle >8.6：在多平台專案中使用 `withJava()` 函式時，對任何先前的 Kotlin 版本發出棄用警告。
* Gradle 9.0：將此警告提升為錯誤。
* 2.1.20：在搭配任何 Gradle 版本使用 `withJava()` 函式時引入棄用警告。
* 2.5.0：使用 `withJava()` 函式時將此警告提升為錯誤。

<a id="declaring-multiple-targets"></a>
### 宣告多個相似目標 {id="declaring-several-similar-targets"}

**變更了什麼？**

我們不建議在單一 Gradle 專案中宣告多個相似目標。例如：

```kotlin
kotlin {
    jvm("jvmKtor")
    jvm("jvmOkHttp") // 不建議使用，且會產生棄用警告
}
```

一個常見的案例是將兩個相關的程式碼片段放在一起。例如，你可能希望在 `:shared` Gradle 專案中使用
`jvm("jvmKtor")` 和 `jvm("jvmOkHttp")`，以使用 Ktor 或 OkHttp 程式庫實作網路功能：

```kotlin
// shared/build.gradle.kts:
kotlin {
    jvm("jvmKtor") {
        attributes.attribute(/* ... */)
    }
    jvm("jvmOkHttp") {
        attributes.attribute(/* ... */)
    }

    sourceSets {
        val commonMain by getting
        val commonJvmMain by sourceSets.creating {
            dependsOn(commonMain)
            dependencies {
                // 共享相依性
            }
        }
        val jvmKtorMain by getting {
            dependsOn(commonJvmMain)
            dependencies {
                // Ktor 相依性
            }
        }
        val jvmOkHttpMain by getting {
            dependsOn(commonJvmMain)
            dependencies {
                // OkHttp 相依性
            }
        }
    }
}
```

該實作帶來了相當高的配置複雜度：

* 你必須在 `:shared` 端和每個取用端設置 Gradle 屬性。否則，Gradle 無法在這些專案中解析相依性，
  因為沒有額外資訊就無法明確取用端應該接收基於 Ktor 還是基於 OkHttp 的實作。
* 你必須手動設置 `commonJvmMain` 原始碼集。
* 此配置涉及許多低階 Gradle 和 Kotlin Gradle 外掛程式的抽象與 API。

**現在的最佳實務是什麼？**

配置之所以複雜，是因為基於 Ktor 與基於 OkHttp 的實作位於_同一個 Gradle 專案中_。
在許多情況下，可以將這些部分提取到獨立的 Gradle 專案中。
以下是此類重構的大致步驟：

1. 將原專案中重複的兩個目標替換為單一目標。如果這些目標之間有共享的原始碼集，
   請將其原始碼和配置移動到新建立目標的預設原始碼集中：

    ```kotlin
    // shared/build.gradle.kts:
    kotlin {
        jvm()
        
        sourceSets {
            jvmMain {
                // 將 jvmCommonMain 的配置複製到此處
            }
        }
    }
    ```

2. 新增兩個新的 Gradle 專案，通常是透過在 `settings.gradle.kts` 檔案中呼叫 `include` 來完成。例如：

    ```kotlin
    include(":okhttp-impl")
    include(":ktor-impl")
    ```

3. 配置每個新的 Gradle 專案：

    * 通常情況下，你不需要套用 `kotlin("multiplatform")` 外掛程式，因為這些專案僅編譯至單一目標。在此範例中，你可以套用 `kotlin("jvm")`。
    * 將原本特定目標原始碼集的內容移動到各自對應的專案中，例如從 `jvmKtorMain` 移動到 `ktor-impl/src`。
    * 複製原始碼集的配置：相依性、編譯器選項等。
    * 新增從新 Gradle 專案到原專案的相依性。

    ```kotlin
    // ktor-impl/build.gradle.kts:
    plugins {
        kotlin("jvm")
    }
    
    dependencies {
        project(":shared") // 新增對原專案的相依性
        // 將 jvmKtorMain 的相依性複製到此處
    }
    
    kotlin {
        compilerOptions {
            // 將 jvmKtorMain 的編譯器選項複製到此處
        }
    }
    ```

雖然此方法在初始設置時需要較多工作，但它沒有使用 Gradle 和 Kotlin Gradle 外掛程式的任何低階實體，
使得最終的建置更容易使用與維護。

> 很遺憾，我們無法為每種情況提供詳細的遷移步驟。如果上述說明不適用於你的情況，
> 請在此 [YouTrack 問題](https://youtrack.jetbrains.com/issue/KT-59316)中描述你的使用案例。
>
{style="tip"}

**變更何時生效？**

以下是規劃的棄用週期：

* 1.9.20：在 Kotlin Multiplatform 專案中使用多個相似目標時發出棄用警告
* 2.1.0：在此類情況下回報錯誤，但 Kotlin/JS 目標除外；若要了解有關此例外的更多資訊，請參閱 [YouTrack 中的問題](https://youtrack.jetbrains.com/issue/KT-47038/KJS-MPP-Split-JS-target-into-JsBrowser-and-JsNode)

<a id="deprecate-pre-hmpp-dependencies"></a>
### 棄用對以舊版模式發布的多平台程式庫的支援 {id="deprecated-support-of-multiplatform-libraries-published-in-legacy-mode"}

**變更了什麼？**

先前，我們[已在 Kotlin Multiplatform 專案中棄用了舊版模式](#deprecated-gradle-properties-for-hierarchical-structure-support)，
阻止發布「舊版」二進位檔，並鼓勵你將專案遷移至[階層結構](multiplatform-hierarchy.md)。

為了繼續從生態系統中淘汰「舊版」二進位檔，從 Kotlin 1.9.0 開始，也不建議使用舊版程式庫。
如果你的專案使用了對舊版程式庫的相依性，你將會看到以下警告：

```none
The dependency group:artifact:1.0 was published in the legacy mode. Support for such dependencies will be removed in the future
```

**現在的最佳實務是什麼？**

_如果你使用多平台程式庫_，大多數程式庫已經遷移至「階層結構」模式，
因此你只需更新程式庫版本。詳情請參閱各程式庫的說明文件。

如果程式庫尚不支援非舊版二進位檔，你可以聯絡維護人員並告知他們此相容性問題。

_如果你是程式庫作者_，請將 Kotlin Gradle 外掛程式更新至最新版本，並確保你已修正[已棄用的 Gradle 屬性](#deprecated-gradle-properties-for-hierarchical-structure-support)。

Kotlin 團隊非常樂意協助生態系統進行遷移，因此如果你遇到任何問題，請隨時在 [YouTrack 中建立問題](https://kotl.in/issue)。

**變更何時生效？**

以下是規劃的棄用週期：

* 1.9.0：針對舊版程式庫的相依性引入棄用警告
* 2.0.0：將舊版程式庫相依性的警告提升為錯誤
* &gt;2.0.0：移除對舊版程式庫相依性的支援；使用此類相依性可能會導致建置失敗

<a id="deprecate-hmpp-properties"></a>
### 棄用階層結構支援的 Gradle 屬性 {id="deprecated-gradle-properties-for-hierarchical-structure-support"}

**變更了什麼？**

在其演進過程中，Kotlin 逐步引入了對多平台專案中[階層結構](multiplatform-hierarchy.md)的支援，
即在通用原始碼集 `commonMain` 與任何特定平台原始碼集（例如 `jvmMain`）之間建立中繼原始碼集的能力。

在過渡期間，由於工具鏈尚未足夠穩定，因此引入了幾個 Gradle 屬性，允許細微的選擇加入 (opt-in) 和退出 (opt-out)。

自 Kotlin 1.6.20 起，階層專案結構支援已預設啟用。然而，保留這些屬性是為了在出現阻礙性問題時可以選擇退出。
在處理完所有回饋後，我們現在開始完全淘汰這些屬性。

以下屬性現已棄用：

* `kotlin.internal.mpp.hierarchicalStructureByDefault`
* `kotlin.mpp.enableCompatibilityMetadataVariant`
* `kotlin.mpp.hierarchicalStructureSupport`
* `kotlin.mpp.enableGranularSourceSetsMetadata`
* `kotlin.native.enableDependencyPropagation`

**現在的最佳實務是什麼？**

* 從你的 `gradle.properties` 與 `local.properties` 檔案中移除這些屬性。
* 避免在 Gradle 建置指令碼或 Gradle 外掛程式中透過程式設計方式設定它們。
* 如果建置中使用的某些第三方 Gradle 外掛程式設定了已棄用的屬性，請要求該外掛程式維護人員不要設定這些屬性。

由於自 Kotlin 1.6.20 起 Kotlin 工具鏈的預設行為就不包含此類屬性，因此我們預期不會產生任何嚴重影響。
大部分影響會在重新建置專案後立即顯現。

如果你是程式庫作者且希望更加保險，請檢查取用端是否能正常使用你的程式庫。

**變更何時生效？**

以下是規劃的棄用週期：

* 1.8.20：使用已棄用的 Gradle 屬性時回報警告
* 1.9.20：將此警告提升為錯誤
* 2.0.0：移除已棄用的屬性；Kotlin Gradle 外掛程式將忽略它們的使用

在移除這些屬性後若極少數情況下遇到問題，請在 [YouTrack 中建立問題](https://kotl.in/issue)。

<a id="target-presets-deprecation"></a>
### 棄用目標預設 (target presets) API {id="deprecated-target-presets-api"}

**變更了什麼？**

在非常早期的開發階段，Kotlin Multiplatform 引入了用於處理所謂_目標預設 (target presets)_ 的 API。
每個目標預設本質上代表了 Kotlin Multiplatform 目標的工廠。事實證明該 API 在很大程度上是多餘的，
因為像 `jvm()` 或 `iosSimulatorArm64()` 這樣的 DSL 函式涵蓋了相同的使用案例，同時更加直觀且簡潔。

為了減少混淆並提供更明確的準則，Kotlin Gradle 外掛程式的公開 API 中所有與預設相關的 API 現已棄用。
這包括：

* `org.jetbrains.kotlin.gradle.dsl.KotlinMultiplatformExtension` 中的 `presets` 屬性
* `org.jetbrains.kotlin.gradle.plugin.KotlinTargetPreset` 介面及其所有繼承者
* `fromPreset` 多載

**現在的最佳實務是什麼？**

改為使用對應的 [Kotlin 目標](multiplatform-dsl-reference.md#targets)，例如：

<table>
    
<tr>
<td>以前</td>
        <td>現在</td>
</tr>

    
<tr>
<td>
<code-block lang="kotlin" code="kotlin {&#10;    targets {&#10;        fromPreset(presets.iosArm64, 'ios')&#10;    }&#10;}"/>
</td>
<td>
<code-block lang="kotlin" code="kotlin {&#10;    iosArm64()&#10;}"/>
</td>
</tr>

</table>

**變更何時生效？**

以下是規劃的棄用週期：

* 1.9.20：對預設相關 API 的任何使用回報警告
* 2.0.0：將此警告提升為錯誤
* 2.2.0：從 Kotlin Gradle 外掛程式的公開 API 中移除預設相關 API；仍在使用它的原始碼將因「unresolved reference」錯誤而失敗，
  且二進位檔（例如 Gradle 外掛程式）可能會因連結錯誤而失敗，除非針對最新版本的 Kotlin Gradle 外掛程式重新編譯

<a id="target-shortcuts-deprecation"></a>
### 棄用 Apple 目標捷徑 (shortcuts) {id="deprecated-apple-target-shortcuts"}

**變更了什麼？**

我們正在棄用 Kotlin Multiplatform DSL 中的 `ios()`、`watchos()` 與 `tvos()` 目標捷徑。
它們最初設計用於部分建立 Apple 目標的原始碼集階層結構。然而，事實證明它們難以擴展且有時令人困惑。

例如，`ios()` 捷徑同時建立了 `iosArm64` 與 `iosX64` 目標，但未包含在配備 Apple M 晶片的主機上工作時所必需的 `iosSimulatorArm64` 目標。
然而，修改這個捷徑難以實作，且可能會在使用者的現有專案中引起問題。

**現在的最佳實務是什麼？**

Kotlin Gradle 外掛程式現在提供了內建的階層範本。自 Kotlin 1.9.20 起，它預設啟用，
並包含針對常見使用案例預先定義的中繼原始碼集。

你應該指定目標清單，而不是使用捷徑，外掛程式隨後會根據此清單自動設定中繼原始碼集。

例如，如果你的專案中有 `iosArm64` 和 `iosSimulatorArm64` 目標，外掛程式會自動建立
`iosMain` 和 `iosTest` 中繼原始碼集。如果你有 `iosArm64` 和 `macosArm64` 目標，則會建立 `appleMain` 和
`appleTest` 原始碼集。

如需詳細資訊，請參閱[階層專案結構](multiplatform-hierarchy.md)

**變更何時生效？**

以下是規劃的棄用週期：

* 1.9.20：使用 `ios()`、`watchos()` 和 `tvos()` 目標捷徑時回報警告；
  改為預設啟用預設階層範本
* 2.1.0：使用目標捷徑時回報錯誤
* 2.2.0：從 Kotlin Multiplatform Gradle 外掛程式中移除目標捷徑 DSL

### Kotlin 升級後 iOS 框架版本不正確 {id="incorrect-version-of-ios-framework-after-kotlin-upgrade"}

**發生了什麼問題？**

使用直接整合時，Kotlin 程式碼的變更可能不會反映在 Xcode 中的 iOS 應用程式中。
直接整合是透過 `embedAndSignAppleFrameworkForXcode` 任務設定的，該任務將多平台專案中的 iOS 框架連接到 Xcode 中的 iOS 應用程式。

當你在多平台專案中將 Kotlin 版本從 1.9.2x 升級到 2.0.0（或從 2.0.0 降級到 1.9.2x），
然後在 Kotlin 檔案中進行更改並嘗試建置應用程式時，可能會發生這種情況：Xcode 可能會錯誤地使用舊版的 iOS 框架。
因此，這些變更在 Xcode 的 iOS 應用程式中將不可見。

**暫時解決方案是什麼？**

1. 在 Xcode 中，使用 **Product** | **Clean Build Folder** 清理建置目錄。
2. 在終端機中，執行以下指令：

   ```none
   ./gradlew clean
   ```

3. 重新建置應用程式以確保使用新版本的 iOS 框架。

**問題何時會修復？**

我們計劃在 Kotlin 2.0.10 中修復此問題。你可以在[參與 Kotlin 早期體驗預覽 (EAP)](https://kotlinlang.org/docs/eap.html) 部分中檢查是否已提供 Kotlin 2.0.10 的任何預覽版本。

如需詳細資訊，請參閱 [YouTrack 中的對應問題](https://youtrack.jetbrains.com/issue/KT-68257)。

## Kotlin 1.9.0−1.9.25 {id="kotlin-1-9-0-1-9-25"}

本節涵蓋在 Kotlin 1.9.0−1.9.25 中結束棄用週期並生效的不相容變更。

<a id="compilation-source-deprecation"></a>
### 移除了直接將 Kotlin 原始碼集新增至 Kotlin 編譯的 API {initial-collapse-state="collapsed" collapsible="true" id="removed-api-for-adding-kotlin-source-sets-directly-to-the-kotlin-compilation"}

**變更了什麼？**

對 `KotlinCompilation.source` 的存取已被移除。類似以下形式的程式碼將不再受到支援：

```kotlin
kotlin {
    jvm()
    js()
    iosArm64()
    iosSimulatorArm64()
    
    sourceSets {
        val commonMain by getting
        val myCustomIntermediateSourceSet by creating {
            dependsOn(commonMain)
        }
        
        targets["jvm"].compilations["main"].source(myCustomIntermediateSourceSet)
    }
}
```

**現在的最佳實務是什麼？**

若要替換 `KotlinCompilation.source(someSourceSet)`，請使用 `.srcDir()` 函式將你的原始碼直接新增到適當的原始碼集中。
或者，你可以建立一個新的原始碼集，並新增從 `KotlinCompilation` 的預設原始碼集到 `someSourceSet` 的 `dependsOn` 關聯。
你也可以使用[原始碼集慣例 (source set conventions)](https://kotlinlang.org/api/kotlin-gradle-plugin/kotlin-gradle-plugin-api/org.jetbrains.kotlin.gradle.dsl/-kotlin-multiplatform-source-set-conventions/)
直接參照來源，這對 IDE 更加友善，且被認為是最穩健的方法。最後，你可以使用 `KotlinCompilation.defaultSourceSet.dependsOn(someSourceSet)`，
它在所有情況下均可正常運作。

你可以透過以下任一種方式修改上述程式碼：

```kotlin
kotlin {
    jvm()
    js()
    iosArm64()
    iosSimulatorArm64()

    sourceSets {
        val myCustomIntermediateSourceSet by creating {
            // 需要使用 .get() 函式存取 commonMain 原始碼集
            dependsOn(commonMain.get())
        }

        // 選項 1：將你的原始碼直接新增到適當的原始碼集：
        commonMain {
            kotlin.srcDir(layout.projectDirectory.dir("src/commonMain/my-custom-kotlin"))
        }

        // 選項 2：針對預設 Kotlin Multiplatform 目標的 main 和 test 原始碼集，
        // 使用其提供的慣例：
        jvmMain {
            dependsOn(myCustomIntermediateSourceSet)
        }

        // 選項 3：更通用的解決方案。如果你的建置指令碼需要更進階的方法，請使用它：
        targets["jvm"].compilations["main"].defaultSourceSet.dependsOn(myCustomIntermediateSourceSet)
    }
}
```

**變更何時生效？**

以下是棄用週期：

* 1.9.0：在使用 `KotlinCompilation.source` 時引入棄用警告
* 1.9.20：將此警告提升為錯誤
* 2.3.0：從 Kotlin Gradle 外掛程式中移除 `KotlinCompilation.source`，嘗試使用它會在建置指令碼編譯期間導致「unresolved reference」錯誤

<a id="kotlin-js-plugin-deprecation"></a>
### 從 `kotlin-js` Gradle 外掛程式遷移至 `kotlin-multiplatform` Gradle 外掛程式 {initial-collapse-state="collapsed" collapsible="true" id="migration-from-kotlin-js-gradle-plugin-to-kotlin-multiplatform-gradle-plugin"}

**變更了什麼？**

從 Kotlin 1.9.0 開始，`kotlin-js` Gradle 外掛程式已被棄用。
本質上，它重複了帶有 `js()` 目標的 `kotlin-multiplatform` 外掛程式的功能，並在底層共用相同的實作。
這種重疊造成了混淆，並增加了 Kotlin 團隊的維護負擔。
我們鼓勵你改為遷移到帶有 `js()` 目標的 `kotlin-multiplatform` Gradle 外掛程式。

**現在的最佳實務是什麼？**

1. 從專案中移除 `kotlin-js` Gradle 外掛程式，如果你正在使用 `pluginManagement {}` 區塊，請在 `settings.gradle.kts` 檔案中套用 `kotlin-multiplatform`：

   <Tabs>
   <TabItem title="kotlin-js">

   ```kotlin
   // settings.gradle.kts:
   pluginManagement {
       plugins {
           // 移除以下這行：
           kotlin("js") version "1.9.0"
       }
       
       repositories {
           // ...
       }
   }
   ```

   </TabItem>
   <TabItem title="kotlin-multiplatform">

   ```kotlin
   // settings.gradle.kts:
   pluginManagement {
       plugins {
           // 改為新增以下這行：
           kotlin("multiplatform") version "1.9.0"
       }
       
       repositories {
           // ...
       }
   }
   ```

   </TabItem>
   </Tabs>

   如果你使用其他方式套用外掛程式，
   請參閱 [Gradle 文件](https://docs.gradle.org/current/userguide/plugins.html)以獲取遷移說明。

2. 將你的原始檔從同一個目錄下的 `main` 和 `test` 資料夾移動到 `jsMain` 和 `jsTest` 資料夾。
3. 調整相依性宣告：

   * 我們建議使用 `sourceSets {}` 區塊並配置各原始碼集的相依性，
     生產環境相依性使用 `jsMain {}`，測試相依性使用 `jsTest {}`。
     詳情請參閱[新增相依性](multiplatform-add-dependencies.md)。
   * 但是，如果你希望在頂層區塊中宣告相依性，
     請將宣告從 `api("group:artifact:1.0")` 變更為 `add("jsMainApi", "group:artifact:1.0")` 等。

     > 在這種情況下，請確保頂層的 `dependencies {}` 區塊位於 `kotlin {}` 區塊**之後**。否則，你將收到「Configuration not found」錯誤。
     >
     {style="note"}

   你可以透過以下任一種方式修改 `build.gradle.kts` 檔案中的程式碼：

   <Tabs>
   <TabItem title="kotlin-js">

   ```kotlin
   // build.gradle.kts:
   plugins {
       kotlin("js") version "1.9.0"
   }
   
   dependencies {
       testImplementation(kotlin("test"))
       implementation("org.jetbrains.kotlinx:kotlinx-html:0.8.0")
   }
   
   kotlin {
       js {
           // ...
       }
   }
   ```

   </TabItem>
   <TabItem title="kotlin-multiplatform">

   ```kotlin
   // build.gradle.kts:
   plugins {
       kotlin("multiplatform") version "1.9.0"
   }
   
   kotlin {
       js {
           // ...
       }
       
       // 選項 1：在 sourceSets {} 區塊中宣告相依性：
       sourceSets {
           val jsMain by getting {
               dependencies {
                   // 此處不需要 js 前綴，直接從頂層區塊複製貼上即可
                   implementation("org.jetbrains.kotlinx:kotlinx-html:0.8.0")
               }
          }
       }
   }
   
   dependencies {
       // 選項 2：在相依性宣告中新增 js 前綴：
       add("jsTestImplementation", kotlin("test"))
   }
   ```

   </TabItem>
   </Tabs>

4. 在大多數情況下，Kotlin Gradle 外掛程式在 `kotlin {}` 區塊內提供的 DSL 維持不變。但是，
   如果你之前是透過名稱參照低階 Gradle 實體（例如任務和配置），現在需要調整它們，
   通常是加上 `js` 前綴。例如，你可以在名稱 `jsBrowserTest` 下找到 `browserTest` 任務。

**變更何時生效？**

以下是 `kotlin-js` Gradle 外掛程式的棄用週期：

* 1.9.0：使用 `kotlin-js` 外掛程式時產生棄用警告
* 2.4.0：[將警告提升為錯誤](https://youtrack.jetbrains.com/issue/KT-59305)
* 2.5.0：[移除 `kotlin-js` Gradle 外掛程式](https://youtrack.jetbrains.com/issue/KT-85440)

<a id="jvmWithJava-preset-deprecation"></a>
### 棄用 `jvmWithJava` 預設 {initial-collapse-state="collapsed" collapsible="true" id="deprecated-jvmwithjava-preset"}

**變更了什麼？**

`targetPresets.jvmWithJava` 已被棄用，不建議使用。

**現在的最佳實務是什麼？**

改用 `jvm { withJava() }` 目標。請注意，切換到 `jvm { withJava() }` 後，你需要調整
包含 `.java` 原始檔的來源目錄路徑。

例如，如果你使用預設名稱為「jvm」的 `jvm` 目標：

| 以前            | 現在               |
|-----------------|--------------------|
| `src/main/java` | `src/jvmMain/java` |
| `src/test/java` | `src/jvmTest/java` |

**變更何時生效？**

以下是規劃的棄用週期：

* 1.3.40：使用 `targetPresets.jvmWithJava` 時引入警告
* 1.9.20：將此警告提升為錯誤
* &gt;1.9.20：移除 `targetPresets.jvmWithJava` API；嘗試使用它會導致建置指令碼編譯失敗

> 即使整個 `targetPresets` API 已被棄用，`jvmWithJava` 預設仍有不同的棄用時程。
>
{style="note"}

<a id="android-sourceset-layout-v1-deprecation"></a>
### 棄用舊版 Android 原始碼集配置 (layout) {initial-collapse-state="collapsed" collapsible="true" id="deprecated-legacy-android-source-set-layout"}

**變更了什麼？**

自 Kotlin 1.9.0 起，預設使用[新的 Android 原始碼集配置](multiplatform-android-layout.md)。
對舊版配置的支援已棄用，使用 `kotlin.mpp.androidSourceSetLayoutVersion` Gradle 屬性現在會觸發棄用診斷。

**變更何時生效？**

以下是棄用週期：

* <=1.9.0：使用 `kotlin.mpp.androidSourceSetLayoutVersion=1` 時回報警告；可以使用 `kotlin.mpp.androidSourceSetLayoutVersion1.nowarn=true` Gradle 屬性隱藏此警告
* 1.9.20：將此警告提升為錯誤；該錯誤**無法**被隱藏
* 2.4.0：移除對舊版 Android 原始碼集配置的支援，並[移除 `kotlin.mpp.androidSourceSetLayoutVersion=1` Gradle 屬性](https://youtrack.jetbrains.com/issue/KT-82265)

<a id="common-sourceset-with-dependson-deprecation"></a>
### 棄用帶有自訂 `dependsOn` 的 `commonMain` 與 `commonTest` {initial-collapse-state="collapsed" collapsible="true" id="deprecated-commonmain-and-commontest-with-custom-dependson"}

**變更了什麼？**

`commonMain` 與 `commonTest` 原始碼集通常分別代表 `main` 和 `test` 原始碼集階層結構的根節點。
然而，先前可以透過手動配置這些原始碼集的 `dependsOn` 關聯來覆寫這一點。

維護此類配置需要額外的心力以及對多平台建置內部機制的了解。此外，
它還會降低程式碼的可讀性和可重複使用性，因為你必須閱讀特定的建置指令碼才能確定 `commonMain` 是否為 `main` 原始碼集階層結構的根。

因此，現在已棄用在 `commonMain` 與 `commonTest` 上存取 `dependsOn` 的做法。

**現在的最佳實務是什麼？**

假設你需要將使用 `commonMain.dependsOn(customCommonMain)` 的 `customCommonMain` 原始碼集遷移至 1.9.20。
在多數情況下，`customCommonMain` 會參與與 `commonMain` 相同的編譯，因此你可以將 `customCommonMain` 合併到 `commonMain` 中：

1. 將 `customCommonMain` 的原始碼複製到 `commonMain`。
2. 將 `customCommonMain` 的所有相依性新增至 `commonMain`。
3. 將 `customCommonMain` 的所有編譯器選項設定新增至 `commonMain`。

在少數情況下，`customCommonMain` 參與的編譯可能比 `commonMain` 更多。
這種配置需要對建置指令碼進行額外的低階配置。如果你不確定這是否符合你的案例，那很可能就不是。

如果這確實是你的使用案例，請透過將 `customCommonMain` 的原始碼和設定移動到 `commonMain`（反之亦然）來「交換」這兩個原始碼集。

**變更何時生效？**

以下是規劃的棄用週期：

* 1.9.0：在 `commonMain` 中使用 `dependsOn` 時回報警告
* &gt;=1.9.20：在 `commonMain` 或 `commonTest` 中使用 `dependsOn` 時回報錯誤

### 前向宣告 (forward declarations) 的新處理方式 {initial-collapse-state="collapsed" collapsible="true" id="new-approach-to-forward-declarations"}

**變更了什麼？**

JetBrains 團隊改進了 Kotlin 中前向宣告的處理方式，以使其行為更加可預測：

* 你只能使用 `cnames` 或 `objcnames` 套件匯入前向宣告。
* 你需要明確與對應的 C 和 Objective-C 前向宣告進行型別轉換 (cast)。

**現在的最佳實務是什麼？**

* 考慮一個具有 `library.package` 且宣告了 `cstructName` 前向宣告的 C 程式庫。
  以前可以直接使用 `import library.package.cstructName` 從程式庫匯入它。
  現在只能使用專門的前向宣告套件來完成：`import cnames.structs.cstructName`。
  這對於 `objcnames` 也同樣適用。

* 考慮兩個 objcinterop 程式庫：一個使用 `objcnames.protocols.ForwardDeclaredProtocolProtocol`，另一個具有實際定義：

  ```ObjC
  // 第一個 objcinterop 程式庫
  #import <Foundation/Foundation.h>
  
  @protocol ForwardDeclaredProtocol;
  
  NSString* consumeProtocol(id<ForwardDeclaredProtocol> s) {
      return [NSString stringWithUTF8String:"Protocol"];
  }
  ```

  ```ObjC
  // 第二個 objcinterop 程式庫
  // 標頭檔：
  #import <Foundation/Foundation.h>
  @protocol ForwardDeclaredProtocol
  @end
  // 實作：
  @interface ForwardDeclaredProtocolImpl : NSObject <ForwardDeclaredProtocol>
  @end

  id<ForwardDeclaredProtocol> produceProtocol() {
      return [ForwardDeclaredProtocolImpl new];
  }
  ```

  以前可以在它們之間無縫傳遞物件。現在前向宣告需要明確使用 `as` 進行轉換：

  ```kotlin
  // Kotlin 程式碼：
  fun test() {
      consumeProtocol(produceProtocol() as objcnames.protocols.ForwardDeclaredProtocolProtocol)
  }
  ```

  > 你只能從對應的真實類別轉換為 `objcnames.protocols.ForwardDeclaredProtocolProtocol`。
  > 否則會出現錯誤。
  >
  {style="note"}

**變更何時生效？**

從 Kotlin 1.9.20 開始，你必須明確在對應的 C 和 Objective-C 前向宣告之間進行型別轉換。此外，現在只能透過使用專用套件來匯入前向宣告。

## Kotlin 1.7.0−1.8.22 {id="kotlin-1-7-0-1-8-22"}

本節涵蓋在 Kotlin 1.7.0−1.8.22 中結束棄用週期並生效的不相容變更。

<a id="deprecated-compatibility-with-kmp-gradle-plugin-and-gradle-java-plugins"></a>
### 棄用 Kotlin Multiplatform Gradle 外掛程式與 Gradle Java 外掛程式的相容性 {initial-collapse-state="collapsed" collapsible="true" id="deprecated-compatibility-with-kotlin-multiplatform-gradle-plugin-and-gradle-java-plugins"}

**變更了什麼？**

由於 Kotlin Multiplatform Gradle 外掛程式與 Gradle 外掛程式 [Java](https://docs.gradle.org/current/userguide/java_plugin.html)、[Java Library](https://docs.gradle.org/current/userguide/java_library_plugin.html) 及 [Application](https://docs.gradle.org/current/userguide/application_plugin.html) 之間的相容性問題，
當你將這些外掛程式套用到同一個專案時，現在會出現棄用警告。當多平台專案中的另一個 Gradle 外掛程式套用 Gradle Java 外掛程式時，該警告也會出現。例如，[Spring Boot Gradle 外掛程式](https://docs.spring.io/spring-boot/gradle-plugin/index.html)會自動套用 Application 外掛程式。

我們新增此棄用警告是因為 Kotlin Multiplatform 的專案模型與 Gradle 的 Java 生態系統外掛程式之間存在根本上的相容性問題。Gradle 的 Java 生態系統外掛程式目前未考慮到其他外掛程式可能：

* 還會以不同於 Java 生態系統外掛程式的方式發布或針對 JVM 目標進行編譯。
* 在同一個專案中擁有兩個不同的 JVM 目標，例如 JVM 和 Android。
* 具有複雜的多平台專案結構，可能包含多個非 JVM 目標。

遺憾的是，Gradle 目前尚未提供任何 API 來解決這些問題。

我們之前在 Kotlin Multiplatform 中使用了一些通融作法來協助整合 Java 生態系統外掛程式。
然而，這些通融作法從未真正解決相容性問題，且自 Gradle 8.8 發布以來，這些通融作法已不再可行。如需詳細資訊，請參閱我們的 [YouTrack 問題](https://youtrack.jetbrains.com/issue/KT-66542/Gradle-JVM-target-with-withJava-produces-a-deprecation-warning)。

雖然我們尚不清楚該如何確切解決這個相容性問題，但我們承諾繼續在你的 Kotlin Multiplatform 專案中支援某種形式的 Java 原始碼編譯。至少，我們將支援編譯 Java 原始碼，並在你的多平台專案中使用 Gradle 的 [`java-base`](https://docs.gradle.org/current/javadoc/org/gradle/api/plugins/JavaBasePlugin.html) 外掛程式。

**現在的最佳實務是什麼？**

如果你在多平台專案中看到此棄用警告，我們建議你：
1. 確定專案中是否確實需要該 Gradle Java 外掛程式。如果不需要，請考慮將其移除。
2. 檢查該 Gradle Java 外掛程式是否僅用於單一任務。如果是，你或許可以毫不費力地移除該外掛程式。例如，如果該任務使用 Gradle Java 外掛程式來建立 Javadoc JAR 檔案，你可以改為手動定義 Javadoc 任務。

否則，如果你希望在多平台專案中同時使用 Kotlin Multiplatform Gradle 外掛程式與這些適用於 Java 的 Gradle 外掛程式，我們建議你：

1. 在你的 Gradle 專案中建立一個獨立的子專案。
2. 在該獨立子專案中套用適用於 Java 的 Gradle 外掛程式。
3. 在該獨立子專案中，新增對父級多平台專案的相依性。

> 該獨立子專案**不能**是多平台專案，且你只能使用它來設定對多平台專案的相依性。
>
{style="warning"}

例如，你有一個名為 `my-main-project` 的多平台專案，並且想要使用 [Java Library](https://docs.gradle.org/current/userguide/java_library_plugin.html) Gradle 外掛程式。

建立子專案（假設命名為 `subproject-A`）後，你的父專案結構應如下所示：

```text
.
├── build.gradle
├── settings.gradle.kts
├── subproject-A
    └── build.gradle.kts
    └── src
        └── Main.java
```

在子專案的 `build.gradle.kts` 檔案中，於 `plugins {}` 區塊套用 Java Library 外掛程式：

<Tabs group="build-script">
<TabItem title="Kotlin" group-key="kotlin">

```kotlin
plugins {
    id("java-library")
}
```

</TabItem>
<TabItem title="Groovy" group-key="groovy">

```groovy
plugins {
    id('java-library')
}
```

</TabItem>
</Tabs>

在子專案的 `build.gradle.kts` 檔案中，新增對父級多平台專案的相依性：

<Tabs group="build-script">
<TabItem title="Kotlin" group-key="kotlin">

```kotlin
dependencies {
    implementation(project(":my-main-project")) // 你的父級多平台專案名稱
}
```

</TabItem>
<TabItem title="Groovy" group-key="groovy">

```groovy
dependencies {
    implementation project(':my-main-project') // 你的父級多平台專案名稱
}
```

</TabItem>
</Tabs>

現在你的父專案已設定完畢，可以與這兩個外掛程式一起協同運作。

### 自動產生目標的新處理方式 {initial-collapse-state="collapsed" collapsible="true" id="new-approach-to-auto-generated-targets"}

**變更了什麼？**

由 Gradle 自動產生的目標存取子不再適用於 `kotlin.targets {}` 區塊內部。請改用 `findByName("targetName")` 方法。

請注意，此類存取子在 `kotlin.targets {}` 的情況下仍然可用，例如 `kotlin.targets.linuxX64`。

**現在的最佳實務是什麼？**

<table>
    
<tr>
<td>以前</td>
        <td>現在</td>
</tr>

    
<tr>
<td>
<code-block lang="kotlin" code="kotlin {&#10;    targets {&#10;        configure(['windows',&#10;            'linux']) {&#10;        }&#10;    }&#10;}"/>
</td>
<td>
<code-block lang="kotlin" code="kotlin {&#10;    targets {&#10;        configure([findByName('windows'),&#10;            findByName('linux')]) {&#10;        }&#10;    }&#10;}"/>
</td>
</tr>

</table>

**變更何時生效？**

在 Kotlin 1.7.20 中，於 `kotlin.targets {}` 區塊中使用目標存取子時會引入錯誤。

如需詳細資訊，請參閱 [YouTrack 中的對應問題](https://youtrack.jetbrains.com/issue/KT-47047)。

### Gradle 編譯任務輸入與輸出的變更 {initial-collapse-state="collapsed" collapsible="true" id="changes-in-gradle-input-and-output-compile-tasks"}

**變更了什麼？**

Kotlin 編譯任務不再繼承具有 `sourceCompatibility` 與 `targetCompatibility` 輸入的 Gradle `AbstractCompile` 任務，這使得它們在 Kotlin 使用者的指令碼中不可用。

編譯任務中的其他重大變更：

**現在的最佳實務是什麼？**

| 以前                                                                | 現在                                                                                                          |
|---------------------------------------------------------------------|----------------------------------------------------------------------------------------------------------------|
| `SourceTask.stableSources` 輸入不再可用。                           | 改用 `sources` 輸入。此外，`setSource()` 方法仍然可用。                                                        |
| `sourceFilesExtensions` 輸入已被移除。                              | 編譯任務仍實作 `PatternFilterable` 介面。使用其方法來篩選 Kotlin 原始碼。                                     |
| `Gradle destinationDir: File` 輸出已被棄用。                        | 改用 `destinationDirectory: DirectoryProperty` 輸出。                                                          |
| `KotlinCompile` 任務的 `classpath` 屬性已棄用。                     | 所有編譯任務現在使用 `libraries` 輸入作為編譯所需的程式庫清單。                                                 |

**變更何時生效？**

在 Kotlin 1.7.20 中，輸入不可用、輸出被替換，且 `classpath` 屬性被棄用。

如需詳細資訊，請參閱 [YouTrack 中的對應問題](https://youtrack.jetbrains.com/issue/KT-32805)。

### 編譯相依性的新配置名稱 {initial-collapse-state="collapsed" collapsible="true" id="new-configuration-names-for-dependencies-on-the-compilation"}

**變更了什麼？**

由 Kotlin Multiplatform Gradle 外掛程式建立的編譯配置獲得了新名稱。

Kotlin Multiplatform 專案中的目標有兩個預設編譯：`main` 和 `test`。這些編譯各自擁有其預設原始碼集，例如 `jvmMain` 和 `jvmTest`。
以前，測試編譯及其預設原始碼集的配置名稱是相同的，當標記有平台特定屬性的配置被包含在另一個配置中時，這可能會導致名稱衝突問題。

現在，編譯配置新增了額外的 `Compilation` 後綴，而使用舊版硬編碼配置名稱的專案與外掛程式將無法再通過編譯。

對應原始碼集的相依性配置名稱保持不變。

**現在的最佳實務是什麼？**

<table>
    
<tr>
<td></td>
        <td>以前</td>
        <td>現在</td>
</tr>

    
<tr>
<td rowspan="2"><code>jvmMain</code> 編譯的相依性</td>
<td>
<code-block lang="kotlin" code="jvm&lt;Scope&gt;"/>
</td>
<td>
<code-block lang="kotlin" code="jvmCompilation&lt;Scope&gt;"/>
</td>
</tr>

    
<tr>
<td>
<code-block lang="kotlin" code="dependencies {&#10;    add(&quot;jvmImplementation&quot;,&#10;        &quot;foo.bar.baz:1.2.3&quot;)&#10;}"/>
</td>
<td>
<code-block lang="kotlin" code="dependencies {&#10;    add(&quot;jvmCompilationImplementation&quot;,&#10;        &quot;foo.bar.baz:1.2.3&quot;)&#10;}"/>
</td>
</tr>

    
<tr>
<td><code>jvmMain</code> 原始碼集的相依性</td>
<td colspan="2">
<code-block lang="kotlin" code="jvmMain&lt;Scope&gt;"/>
</td>
</tr>

    
<tr>
<td><code>jvmTest</code> 編譯的相依性</td>
<td>
<code-block lang="kotlin" code="jvmTest&lt;Scope&gt;"/>
</td>
<td>
<code-block lang="kotlin" code="jvmTestCompilation&lt;Scope&gt;"/>
</td>
</tr>

    
<tr>
<td><code>jvmTest</code> 原始碼集的相依性</td>
<td colspan="2">
<code-block lang="kotlin" code="jvmTest&lt;Scope&gt;"/>
</td>
</tr>

</table>

可用的作用域為 `Api`、`Implementation`、`CompileOnly` 及 `RuntimeOnly`。

**變更何時生效？**

在 Kotlin 1.8.0 中，在硬編碼字串中使用舊配置名稱時會引入錯誤。

如需詳細資訊，請參閱 [YouTrack 中的對應問題](https://youtrack.jetbrains.com/issue/KT-35916/)。