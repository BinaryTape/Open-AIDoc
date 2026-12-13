[//]: # (title: 遷移至 Dokka Gradle 外掛程式 v2)

> 只有在您目前使用 DGPv1 並希望遷移至 DGPv2 時，此頁面才與您相關。從 Dokka 2.1.0 開始，DGP v2 已預設啟用。
> 如果您使用的是 Dokka 2.1.0 或更新版本，
> 可以跳過此頁面並直接前往 [Dokka Gradle 文件](dokka-gradle.md)。
>
{style="note"}

Dokka Gradle 外掛程式 (DGP) 是一套用於為使用 Gradle 建置的 Kotlin 專案產生完整 API 文件的工具。

DGP 可順暢處理 Kotlin 的 KDoc 註解與 Java 的 Javadoc 註解，從中擷取資訊並以 [HTML 或 Javadoc](#select-documentation-output-format) 格式建立結構化文件。

Dokka Gradle 外掛程式 v2 模式已預設啟用，並遵循 Gradle 最佳實務：

* 採用 Gradle 型別，進而帶來更佳的效能。
* 使用直覺的頂層 DSL 配置取代低階的基於任務（task-based）的設定，簡化了建置指令碼並提高其可讀性。
* 採用更具宣告性的文件聚合方式，讓多專案文件的管理更為輕鬆。
* 使用型別安全的外掛程式配置，提升建置指令碼的可靠性與可維護性。
* 完全支援 Gradle [組態快取](https://docs.gradle.org/current/userguide/configuration_cache.html)與[建置快取](https://docs.gradle.org/current/userguide/build_cache.html)，從而提升效能並簡化建置工作。

請閱讀本指南，進一步了解從 DGP v1 模式變更並遷移至 v2 模式的相關資訊。

## 開始之前 {id="before-you-start"}

在開始遷移之前，請完成以下步驟。

### 驗證支援的版本 {id="verify-supported-versions"}

請確保您的專案符合最低版本需求：

| **工具** | **版本** |
|-----------------------------------------------------------------------------------|---------------|
| [Gradle](https://docs.gradle.org/current/userguide/upgrading_version_8.html) | 7.6 或更高 |
| [Android Gradle plugin](https://developer.android.com/build/agp-upgrade-assistant) | 7.0 或更高 |
| [Kotlin Gradle plugin](https://kotlinlang.org/docs/gradle-configure-project.html) | 1.9 或更高 |

### 啟用 DGP v2 {id="enable-dgp-v2"}

在專案的 `build.gradle.kts` 檔案中的 `plugins {}` 區塊內，將 Dokka 版本更新為 %dokkaVersion%：

```kotlin
plugins {
    kotlin("jvm") version "2.1.10"
    id("org.jetbrains.dokka") version "%dokkaVersion%"
}
```

或者，
您也可以使用[版本目錄](https://docs.gradle.org/current/userguide/platforms.html#sub:version-catalog)來啟用 Dokka Gradle 外掛程式 v2。

> 預設情況下，DGP v2 會產生 HTML 格式的文件。若要產生 Javadoc，或是同時產生 HTML 與 Javadoc 兩種格式，
> 請新增對應的外掛程式。關於外掛程式的更多資訊，請參閱[選取文件輸出格式](#select-documentation-output-format)。
>
{style="tip"}

### 啟用遷移幫助程式 {id="enable-migration-helpers"}

在專案的 `gradle.properties` 檔案中，設定以下 Gradle 屬性以啟用包含輔助程式的 DGP v2：

```text
org.jetbrains.dokka.experimental.gradle.pluginMode=V2EnabledWithHelpers
```

> 如果您的專案沒有 `gradle.properties` 檔案，請在專案的根目錄中建立一個。
>
{style="tip"}

此屬性會啟用帶有遷移幫助程式的 DGP v2 外掛程式。當建置指令碼引用了 DGP v1 中存在但在 DGP v2 中已無法使用的任務時，這些幫助程式可防止編譯錯誤。

> 遷移幫助程式不會主動協助進行遷移。它們的作用僅是在您過渡到新 API 的過程中，防止建置指令碼中斷故障。
>
{style="note"}

完成遷移後，請[停用遷移幫助程式](#set-the-opt-in-flag)。

### 將專案與 Gradle 同步 {id="sync-your-project-with-gradle"}

啟用 DGP v2 和遷移幫助程式後，
請將專案與 Gradle 同步以確保 DGP v2 已正確套用：

* 如果使用 IntelliJ IDEA，請點擊 Gradle 工具視窗中的 **Reload All Gradle Projects** ![重新載入按鈕](gradle-reload-button.png){width=30}{type="joined"} 按鈕。
* 如果使用 Android Studio，請選取 **File** | **Sync Project with Gradle Files**。

## 遷移您的專案 {id="migrate-your-project"}

將 Dokka Gradle 外掛程式更新至 v2 後，請依照適用於您專案的遷移步驟進行。

### 調整配置選項 {id="adjust-configuration-options"}

DGP v2 在 [Gradle 配置選項](dokka-gradle-configuration-options.md)中引入了一些變更。在 `build.gradle.kts` 檔案中，請根據您的專案設定調整配置選項。

#### DGP v2 中的頂層 DSL 配置 {id="top-level-dsl-configuration-in-dgp-v2"}

將 DGP v1 的配置語法替換為 DGP v2 的頂層 `dokka {}` DSL 配置：

DGP v1 中的配置：

```kotlin
tasks.withType<DokkaTask>().configureEach {
    suppressInheritedMembers.set(true)
    failOnWarning.set(true)
    dokkaSourceSets {
        named("main") {
            moduleName.set("Project Name")
            includes.from("README.md")
            sourceLink {
                localDirectory.set(file("src/main/kotlin"))
                remoteUrl.set(URL("https://example.com/src"))
                remoteLineSuffix.set("#L")
            }
        }
    }
}

tasks.dokkaHtml {
    pluginConfiguration<DokkaBase, DokkaBaseConfiguration> {
        customStyleSheets.set(listOf("styles.css"))
        customAssets.set(listOf("logo.png"))
        footerMessage.set("(c) Your Company")
    }
}
```

DGP v2 中的配置：

`build.gradle.kts` 檔案的語法與一般 `.kt` 檔案（例如用於自訂 Gradle 外掛程式的檔案）不同，因為 Gradle 的 Kotlin DSL 使用了型別安全的存取器。

<tabs group="dokka-configuration">
<tab title="Gradle Kotlin DSL" group-key="kotlin">

```kotlin
// build.gradle.kts

dokka {
    moduleName.set("Project Name")
    dokkaPublications.html {
        suppressInheritedMembers.set(true)
        failOnWarning.set(true)
    }
    dokkaSourceSets.main {
        includes.from("README.md")
        sourceLink {
            localDirectory.set(file("src/main/kotlin"))
            remoteUrl("https://example.com/src")
            remoteLineSuffix.set("#L")
        }
    }
    pluginsConfiguration.html {
        customStyleSheets.from("styles.css")
        customAssets.from("logo.png")
        footerMessage.set("(c) Your Company")
    }
}
```

</tab>
<tab title="Kotlin custom plugin" group-key="kotlin custom">

```kotlin
// CustomPlugin.kt

import org.gradle.api.Plugin
import org.gradle.api.Project
import org.jetbrains.dokka.gradle.DokkaExtension
import org.jetbrains.dokka.gradle.engine.plugins.DokkaHtmlPluginParameters

abstract class CustomPlugin : Plugin<Project> {
    override fun apply(project: Project) {
        project.plugins.apply("org.jetbrains.dokka")

        project.extensions.configure(DokkaExtension::class.java) { dokka ->

            dokka.dokkaPublications.named("html") { publication ->
                publication.suppressInheritedMembers.set(true)
                publication.failOnWarning.set(true)
            }

            dokka.dokkaSourceSets.named("main") { dss ->
                dss.includes.from("README.md")
                dss.sourceLink {
                    it.localDirectory.set(project.file("src/main/kotlin"))
                    it.remoteUrl("https://example.com/src")
                    it.remoteLineSuffix.set("#L")
                }
            }

            dokka.pluginsConfiguration.named("html", DokkaHtmlPluginParameters::class.java) { html ->
                html.customStyleSheets.from("styles.css")
                html.customAssets.from("logo.png")
                html.footerMessage.set("(c) Your Company")
            }
        }
    }
}
```

</tab>
</tabs>

#### 可見性設定 {id="visibility-settings"}

將 `documentedVisibilities` 屬性從 `Visibility.PUBLIC` 修改為 `VisibilityModifier.Public`。

DGP v1 中的配置：

```kotlin
import org.jetbrains.dokka.DokkaConfiguration.Visibility

// ...
documentedVisibilities.set(
    setOf(Visibility.PUBLIC)
) 
```

DGP v2 中的配置：

```kotlin
import org.jetbrains.dokka.gradle.engine.parameters.VisibilityModifier

// ...
documentedVisibilities.set(
    setOf(VisibilityModifier.Public)
)

// OR

documentedVisibilities(VisibilityModifier.Public)
```

此外，也可以使用 DGP v2 的[公用程式函式](https://github.com/Kotlin/dokka/blob/v2.3.1/dokka-runners/dokka-gradle-plugin/src/main/kotlin/engine/parameters/HasConfigurableVisibilityModifiers.kt#L14-L16)來新增要記錄的可見性：

```kotlin
fun documentedVisibilities(vararg visibilities: VisibilityModifier): Unit =
    documentedVisibilities.set(visibilities.asList()) 
```

#### 原始碼連結 {id="source-links"}

配置原始碼連結，以便從產生的文件巡覽至遠端存放庫中對應的原始碼。
請使用 `dokkaSourceSets.main{}` 區塊進行此配置。

DGP v1 中的配置：

```kotlin
tasks.withType<DokkaTask>().configureEach {
    dokkaSourceSets {
        named("main") {
            sourceLink {
                localDirectory.set(file("src/main/kotlin"))
                remoteUrl.set(URL("https://github.com/your-repo"))
                remoteLineSuffix.set("#L")
            }
        }
    }
}
```

DGP v2 中的配置：

`build.gradle.kts` 檔案的語法與一般 `.kt` 檔案（例如用於自訂 Gradle 外掛程式的檔案）不同，因為 Gradle 的 Kotlin DSL 使用了型別安全的存取器。

<tabs group="dokka-configuration">
<tab title="Gradle Kotlin DSL" group-key="kotlin">

```kotlin
// build.gradle.kts

dokka {
    dokkaSourceSets.main {
        sourceLink {
            localDirectory.set(file("src/main/kotlin"))
            remoteUrl("https://github.com/your-repo")
            remoteLineSuffix.set("#L")
        }
    }
}
```

</tab>
<tab title="Kotlin custom plugin" group-key="kotlin custom">

```kotlin
// CustomPlugin.kt

import org.gradle.api.Plugin
import org.gradle.api.Project
import org.jetbrains.dokka.gradle.DokkaExtension

abstract class CustomPlugin : Plugin<Project> {
    override fun apply(project: Project) {
        project.plugins.apply("org.jetbrains.dokka")
        project.extensions.configure(DokkaExtension::class.java) { dokka ->
            dokka.dokkaSourceSets.named("main") { dss ->
                dss.includes.from("README.md")
                dss.sourceLink {
                    it.localDirectory.set(project.file("src/main/kotlin"))
                    it.remoteUrl("https://example.com/src")
                    it.remoteLineSuffix.set("#L")
                }
            }
        }
    }
}
```

</tab>
</tabs>

由於原始碼連結配置有所[變更](https://docs.gradle.org/current/userguide/upgrading_version_8.html#deprecated_invalid_url_decoding)，
請使用 `URI` 類別取代 `URL` 來指定遠端 URL。

DGP v1 中的配置：

```kotlin
remoteUrl.set(URL("https://github.com/your-repo"))
```

DGP v2 中的配置：

```kotlin
remoteUrl.set(URI("https://github.com/your-repo"))

// or

remoteUrl("https://github.com/your-repo")
```

此外，DGP v2 提供了兩個用於設定 URL 的[公用程式函式](https://github.com/Kotlin/dokka/blob/220922378e6c68eb148fda2ec80528a1b81478c9/dokka-runners/dokka-gradle-plugin/src/main/kotlin/engine/parameters/DokkaSourceLinkSpec.kt#L82-L96)：

```kotlin
fun remoteUrl(@Language("http-url-reference") value: String): Unit =
    remoteUrl.set(URI(value))

// and

fun remoteUrl(value: Provider<String>): Unit =
    remoteUrl.set(value.map(::URI))
```

#### 外部文件連結 {id="external-documentation-links"}

使用 `register()` 方法來註冊每個外部文件連結。
`externalDocumentationLinks` API 遵循 Gradle DSL 慣例使用此方法。

DGP v1 中的配置：

```kotlin
tasks.dokkaHtml {
    dokkaSourceSets {
        configureEach {
            externalDocumentationLink {
                url = URL("https://example.com/docs/")
                packageListUrl = File("/path/to/package-list").toURI().toURL()
            }
        }
    }
}
```

DGP v2 中的配置：

```kotlin
dokka {
    dokkaSourceSets.configureEach {
        externalDocumentationLinks.register("example-docs") {
            url("https://example.com/docs/")
            packageListUrl("https://example.com/docs/package-list")
        }
    }
}
```

#### 自訂資產 {id="custom-assets"}

請將 [`customAssets`](dokka-html.md#customize-assets) 屬性搭配檔案集合 [(`FileCollection`)](https://docs.gradle.org/8.10/userguide/lazy_configuration.html#working_with_files_in_lazy_properties) 使用，而非清單 (`var List<File>`)。

DGP v1 中的配置：

```kotlin
customAssets = listOf(file("example.png"), file("example2.png"))
```

DGP v2 中的配置：

```kotlin
customAssets.from("example.png", "example2.png")
```

#### 輸出目錄 {id="output-directory"}

使用 `dokka {}` 區塊來指定產生的 Dokka 文件的輸出目錄。

DGP v1 中的配置：

```kotlin
tasks.dokkaHtml {
    outputDirectory.set(layout.buildDirectory.dir("dokkaDir"))
}
```

DGP v2 中的配置：

```kotlin
dokka {
    dokkaPublications.html {
        outputDirectory.set(layout.buildDirectory.dir("dokkaDir"))
    }
}
```

#### 其他檔案的輸出目錄 {id="output-directory-for-additional-files"}

在 `dokka {}` 區塊內為單一模組與多模組專案指定輸出目錄並包含其他檔案。

在 DGP v2 中，單一模組與多模組專案的配置已統一。
您不再需要分別配置 `dokkaHtml` 與 `dokkaHtmlMultiModule` 任務，而是在 `dokka {}` 區塊內的 `dokkaPublications.html {}` 中指定設定。

對於多模組專案，請在根專案的配置中設定輸出目錄並包含其他檔案（例如 `README.md`）。

DGP v1 中的配置：

```kotlin
tasks.dokkaHtmlMultiModule {
    outputDirectory.set(rootDir.resolve("docs/api/0.x"))
    includes.from(project.layout.projectDirectory.file("README.md"))
}
```

DGP v2 中的配置：

`build.gradle.kts` 檔案的語法與一般 `.kt` 檔案（例如用於自訂 Gradle 外掛程式的檔案）不同，因為 Gradle 的 Kotlin DSL 使用了型別安全的存取器。

<tabs group="dokka-configuration">
<tab title="Gradle Kotlin DSL" group-key="kotlin">

```kotlin
// build.gradle.kts

dokka {
    dokkaPublications.html {
        outputDirectory.set(rootDir.resolve("docs/api/0.x"))
        includes.from(project.layout.projectDirectory.file("README.md"))
    }
}
```

</tab>
<tab title="Kotlin custom plugin" group-key="kotlin custom">

```kotlin
// CustomPlugin.kt

import org.gradle.api.Plugin
import org.gradle.api.Project
import org.jetbrains.dokka.gradle.DokkaExtension

abstract class CustomPlugin : Plugin<Project> {
    override fun apply(project: Project) {
        project.plugins.apply("org.jetbrains.dokka")
        project.extensions.configure(DokkaExtension::class.java) { dokka ->
            dokka.dokkaPublications.named("html") { html ->
                html.outputDirectory.set(project.rootDir.resolve("docs/api/0.x"))
                html.includes.from(project.layout.projectDirectory.file("README.md"))
            }
        }
    }
}
```

</tab>
</tabs>

### 配置 Dokka 外掛程式 {id="configure-dokka-plugins"}

使用 JSON 配置內建 Dokka 外掛程式的方式已被棄用，改為採用型別安全 DSL。此變更改善了與 Gradle 增量建置系統的相容性，並改進了任務輸入的追蹤。

DGP v1 中的配置：

在 DGP v1 中，Dokka 外掛程式是使用 JSON 手動配置的。這種做法在 Gradle 最新狀態檢查（up-to-date checks）的[任務輸入註冊](https://docs.gradle.org/current/userguide/incremental_build.html)上會引發問題。

以下是針對 [Dokka Versioning plugin](https://kotl.in/dokka-versioning-plugin) 採用基於 JSON 配置（已棄用）的範例：

```kotlin
tasks.dokkaHtmlMultiModule {
    pluginsMapConfiguration.set(
        mapOf(
            "org.jetbrains.dokka.versioning.VersioningPlugin" to """
                { "version": "1.2", "olderVersionsDir": "$projectDir/dokka-docs" }
                """.trimIndent()
        )
    )
}
```

DGP v2 中的配置：

在 DGP v2 中，Dokka 外掛程式是使用型別安全 DSL 進行配置的。若要以型別安全的方式配置 Dokka 外掛程式，請使用 `pluginsConfiguration{}` 區塊：

```kotlin
dokka {
    pluginsConfiguration {
        versioning {
            version.set("1.2")
            olderVersionsDir.set(projectDir.resolve("dokka-docs"))
        }
    }
}
```

關於 DGP v2 配置的範例，請參閱 [Dokka 的版本控制外掛程式](https://github.com/Kotlin/dokka/tree/master/examples/gradle-v2/versioning-multimodule-example)。

DGP v2 允許您透過[配置自訂外掛程式](https://github.com/Kotlin/dokka/blob/ae3840edb4e4afd7b3e3768a5fddfe8ec0e08f31/examples/gradle-v2/custom-dokka-plugin-example/demo-library/build.gradle.kts)來擴充其功能。自訂外掛程式可對文件產生流程提供額外的處理或修改。

### 跨子專案共用 Dokka 配置 {id="share-dokka-configuration-across-subprojects"}

DGP v2 不再建議使用 `subprojects {}` 或 `allprojects {}` 來跨子專案共用配置。在未來的 Gradle 版本中，使用這些方法將[導致錯誤](https://docs.gradle.org/current/userguide/isolated_projects.html)。

請依照下列步驟，在[具備現有慣例外掛程式](#multi-module-projects-with-convention-plugins)或[沒有慣例外掛程式](#multi-module-projects-without-convention-plugins)的多模組專案中正確共用 Dokka 配置。

共用 Dokka 配置後，您可以將來自多個子專案的文件聚合為單一輸出。更多資訊請參閱[更新多模組專案中的文件聚合](#update-documentation-aggregation-in-multi-module-projects)。

> 多模組專案範例請參閱 [Dokka GitHub 存儲庫](https://github.com/Kotlin/dokka/tree/master/examples/gradle-v2/multimodule-example)。
>
{style="tip"}

#### 沒有慣例外掛程式的多模組專案 {id="multi-module-projects-without-convention-plugins"}

如果您的專案未使用慣例外掛程式，您仍可透過直接配置每個子專案來共用 Dokka 配置。這需要在每個子專案的 `build.gradle.kts` 檔案中手動設定共用配置。雖然這種方法較不集中，但它免去了建立慣例外掛程式等額外設定的需求。

另外，若您的專案使用慣例外掛程式，您也可以在 `buildSrc` 目錄中建立慣例外掛程式，然後將該外掛程式套用至子專案，藉此在多模組專案中共用 Dokka 配置。

##### 設定 buildSrc 目錄 {id="set-up-the-buildsrc-directory"}

1. 在專案根目錄中建立一個 `buildSrc` 目錄，其中包含兩個檔案：

   * `settings.gradle.kts`
   * `build.gradle.kts`

2. 在 `buildSrc/settings.gradle.kts` 檔案中新增以下程式碼片段：

   ```kotlin
   rootProject.name = "buildSrc"
   ```

3. 在 `buildSrc/build.gradle.kts` 檔案中新增以下程式碼片段：

    ```kotlin
    plugins {
        `kotlin-dsl`
    }
    
    repositories {
        mavenCentral()
        gradlePluginPortal()
    }
    
    dependencies {
        implementation("org.jetbrains.dokka:dokka-gradle-plugin:%dokkaVersion%")
    }   
    ```

##### 設定 Dokka 慣例外掛程式 {id="set-up-the-dokka-convention-plugin"}

設定好 `buildSrc` 目錄後：

1. 建立 `buildSrc/src/main/kotlin/dokka-convention.gradle.kts` 檔案以存放[慣例外掛程式](https://docs.gradle.org/current/userguide/custom_plugins.html#sec:convention_plugins)。
2. 在 `dokka-convention.gradle.kts` 檔案中新增以下程式碼片段：

    ```kotlin
    plugins {
        id("org.jetbrains.dokka") 
    }

    dokka {
        // 共用配置置於此處
    }
    ```

   您需要在 `dokka {}` 區塊內新增所有子專案通用的共用 Dokka [配置](#adjust-configuration-options)。
   此外，您無需指定 Dokka 版本，該版本已在 `buildSrc/build.gradle.kts` 檔案中設定。

##### 將慣例外掛程式套用至您的子專案 {id="apply-the-convention-plugin-to-your-subprojects"}

透過將 Dokka 慣例外掛程式新增至每個子專案的 `build.gradle.kts` 檔案中，將其套用至各子專案：

```kotlin
plugins {
    id("dokka-convention")
}
```

#### 包含慣例外掛程式的多模組專案 {id="multi-module-projects-with-convention-plugins"}

如果您已有慣例外掛程式，請遵循 [Gradle 文件](https://docs.gradle.org/current/userguide/custom_plugins.html#sec:convention_plugins)建立專用的 Dokka 慣例外掛程式。

接著，按照步驟[設定 Dokka 慣例外掛程式](#set-up-the-dokka-convention-plugin)並[將其套用至各子專案](#apply-the-convention-plugin-to-your-subprojects)。

### 更新多模組專案中的文件聚合 {id="update-documentation-aggregation-in-multi-module-projects"}

Dokka 可以將多個子專案的文件聚合為單一輸出或發佈成品。

如[前文所述](#apply-the-convention-plugin-to-your-subprojects)，在聚合文件之前，請先將 Dokka 外掛程式套用至所有可記錄文件的子專案。

DGP v2 中的聚合使用 `dependencies {}` 區塊而非任務，且可新增在任何 `build.gradle.kts` 檔案中。

在 DGP v1 中，聚合是隱式建立在根專案中的。若要在 DGP v2 中重現此行為，請在根專案的 `build.gradle.kts` 檔案中新增 `dependencies {}` 區塊。

DGP v1 中的聚合：

```kotlin
    tasks.dokkaHtmlMultiModule {
        // ...
    }
```

DGP v2 中的聚合：

```kotlin
dependencies {
    dokka(project(":some-subproject:"))
    dokka(project(":another-subproject:"))
}
```

### 變更聚合文件的目錄 {id="change-directory-of-aggregated-documentation"}

當 DGP 聚合子專案時，每個子專案在聚合文件內都會有自己的子目錄。

在 DGP v2 中，聚合機制已更新以更符合 Gradle 慣例。
DGP v2 現在會保留完整的子專案目錄路徑，以避免在任何位置聚合文件時發生衝突。

DGP v1 中的聚合目錄：

在 DGP v1 中，聚合文件被放置在收合的目錄結構中。
例如，假設有一個專案在 `:turbo-lib` 進行聚合，且具有巢狀子專案 `:turbo-lib:maths`，
產生的文件會被放置在：

```text
turbo-lib/build/dokka/html/maths/
```

DGP v2 中的聚合目錄：

DGP v2 透過保留完整的專案結構來確保每個子專案擁有唯一的目錄。相同的聚合文件現在遵循以下結構：

```text
turbo-lib/build/dokka/html/turbo-lib/maths/
```

這項變更可防止同名的子專案發生衝突。但是，由於目錄結構已變更，外部連結可能會過期，並可能導致 `404` 錯誤。

#### 還原為 DGP v1 目錄行為 {id="revert-to-the-dgp-v1-directory-behavior"}

如果您的專案相依於 DGP v1 所使用的目錄結構，您可以透過手動指定子專案目錄來還原此行為。
在每個子專案的 `build.gradle.kts` 檔案中新增以下配置：

```kotlin
// /turbo-lib/maths/build.gradle.kts

plugins {
    id("org.jetbrains.dokka")
}

dokka {
    // 覆寫子專案目錄以符合 V1 結構
    modulePath.set("maths")
}
```

### 使用更新的任務產生文件 {id="generate-documentation-with-the-updated-task"}

DGP v2 重新命名了用於產生 API 文件的 Gradle 任務。

DGP v1 中的任務：

```text
./gradlew dokkaHtml

// or

./gradlew dokkaHtmlMultiModule
```

DGP v2 中的任務：

```text
./gradlew :dokkaGenerate
```

`dokkaGenerate` 任務會在 `build/dokka/` 目錄中產生 API 文件。

在 DGP v2 版本中，`dokkaGenerate` 任務名稱同時適用於單一模組和多模組專案。您可以使用不同的任務來產生 HTML、Javadoc 或同時產生 HTML 與 Javadoc 輸出。更多資訊請參閱[選取文件輸出格式](#select-documentation-output-format)。

### 選取文件輸出格式 {id="select-documentation-output-format"}

> Javadoc 輸出格式處於 [Alpha](https://kotlinlang.org/docs/components-stability.html#stability-levels-explained) 階段。
> 使用時可能會遇到錯誤與遷移問題。無法保證能成功與接受 Javadoc 作為輸入的工具整合。使用風險請自行承擔。
>
{style="warning"}

DGP v2 的預設輸出格式為 HTML。然而，您可以選擇產生 HTML、Javadoc 或同時產生兩種格式的 API 文件：

1. 在專案的 `build.gradle.kts` 檔案的 `plugins {}` 區塊中加入對應的外掛程式 `id`：

   ```kotlin
   plugins {
       // 產生 HTML 文件
       id("org.jetbrains.dokka") version "%dokkaVersion%"

       // 產生 Javadoc 文件
       id("org.jetbrains.dokka-javadoc") version "%dokkaVersion%"

       // 同時保留兩個外掛程式 ID 即可產生兩種格式
   }
   ```

2. 執行對應的 Gradle 任務。

以下是各格式對應的外掛程式 `id` 與 Gradle 任務清單：

| | **HTML** | **Javadoc** | **兩者皆產生** |
|-------------|--------------------------------|-------------------------------------|-----------------------------------|
| 外掛程式 `id` | `id("org.jetbrains.dokka")` | `id("org.jetbrains.dokka-javadoc")` | 同時使用 HTML 與 Javadoc 外掛程式 |
| Gradle 任務 | `./gradlew :dokkaGeneratePublicationHtml` | `./gradlew :dokkaGeneratePublicationJavadoc` | `./gradlew :dokkaGenerate` |

> `dokkaGenerate` 任務會根據已套用的外掛程式產生所有可用格式的文件。
> 如果同時套用了 HTML 與 Javadoc 外掛程式，您可以透過執行 `dokkaGeneratePublicationHtml` 任務來選擇僅產生 HTML，
> 或執行 `dokkaGeneratePublicationJavadoc` 任務來選擇僅產生 Javadoc。
> 
{style="tip"}

如果您使用的是 IntelliJ IDEA，您可能會看到 `dokkaGenerateHtml` Gradle 任務。
此任務僅為 `dokkaGeneratePublicationHtml` 的別名，兩項任務執行的操作完全相同。

### 處理棄用與移除項目 {id="address-deprecations-and-removals"}

* **輸出格式支援：** DGP v2 僅支援 HTML 與 Javadoc 輸出。Markdown 和 Jekyll 等實驗性格式已不再支援。
* **收集器任務：** `DokkaCollectorTask` 已被移除。現在您需要為每個子專案分別產生文件，然後在必要時[聚合文件](#update-documentation-aggregation-in-multi-module-projects)。

## 完成遷移 {id="finalize-your-migration"}

完成專案遷移後，請執行以下步驟以完成收尾並提升效能。

### 設定選擇加入（opt-in）旗標 {id="set-the-opt-in-flag"}

遷移成功後，在專案的 `gradle.properties` 檔案中設定以下不含幫助程式的選擇加入旗標：

```text
org.jetbrains.dokka.experimental.gradle.pluginMode=V2Enabled
```

如果您已經移除了對 DGP v1 中存在但在 DGP v2 中不再可用的 Gradle 任務的引用，
就不應再看到與其相關的編譯錯誤。

### 啟用建置快取與組態快取 {id="enable-build-cache-and-configuration-cache"}

DGP v2 現已支援 Gradle 建置快取與組態快取，進一步提升建置效能。

* 若要啟用建置快取，請遵循 [Gradle 建置快取文件](https://docs.gradle.org/current/userguide/build_cache.html#sec:build_cache_enable)中的說明。
* 若要啟用組態快取，請遵循 [Gradle 組態快取文件](https://docs.gradle.org/current/userguide/configuration_cache.html#config_cache:usage:enable )中的說明。

## 後續步驟 {id="what-s-next"}

* [探索更多 DGP v2 專案範例](https://github.com/Kotlin/dokka/tree/master/examples/gradle-v2)。
* [開始使用 Dokka](dokka-get-started.md)。
* [進一步了解 Dokka 外掛程式](dokka-plugins.md)。