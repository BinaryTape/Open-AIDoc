[//]: # (title: Kotlin %kotlinEapVersion% 的新功能)

<primary-label ref="eap"/>

<show-structure depth="1"/>

<web-summary>閱讀 Kotlin 早期體驗預覽 (Early Access Preview) 版本資訊，並在最新實驗性 Kotlin 功能正式發布前搶先體驗。</web-summary>

_[發布日期：%kotlinEapReleaseDate%](eap.md#build-details)_

> 本文件並未涵蓋早期體驗預覽 (EAP) 版本的所有功能，
> 而是著重介紹一些重大改進。
>
> 請在 [GitHub 變更記錄](https://github.com/JetBrains/kotlin/releases/tag/v%kotlinEapVersion%) 中查看完整的變更清單。
>
{style="note"}

Kotlin %kotlinEapVersion% 現已發布！以下是此 EAP 版本的一些詳細資訊：

* **語言**：[在所有平台上支援明確的 `inline` value class](#language-support-for-explicit-inline-value-classes)。
* **Kotlin Multiplatform**：[JVM 目標通用程式碼的增量編譯預設啟用](#kotlin-multiplatform-incremental-compilation-of-common-code-for-jvm-targets)。
* **Kotlin/JS**：[支援 Gradle Isolated Projects 的全新 npm 相依性解析](#kotlin-js-new-npm-dependency-resolution-to-support-gradle-isolated-projects)。
* **Kotlin 編譯器**：[Java 原始碼解析的全新預設實作](#kotlin-compiler-changes-to-java-source-resolution)。
* **Maven**：[用於配置 Kotlin 編譯器外掛程式的全新實驗性 DSL](#maven-new-dsl-for-compiler-plugins)。

> 如需有關 Kotlin 發布週期的資訊，請參閱 [Kotlin 發布流程](releases.md)。
>
{style="tip"}

## 更新至 Kotlin %kotlinEapVersion% {id="update-to-kotlin-kotlineapversion"}

最新版本的 Kotlin 已包含在最新版本的 [IntelliJ IDEA](https://www.jetbrains.com/idea/download/)
與 [Android Studio](https://developer.android.com/studio) 中。

若要更新至新的 Kotlin 版本，請確保您的 IDE 已更新至最新版本，並在組建指令碼中將 [Kotlin 版本變更](releases.md#update-to-a-new-kotlin-version)
為 %kotlinEapVersion%。

## 語言：支援明確的 inline value class {id="language-support-for-explicit-inline-value-classes"}
<primary-label ref="beta"/>
<secondary-label ref="language"/>

Kotlin %kotlinEapVersion% 支援在通用程式碼及所有平台上使用明確的 `inline` value class。
[inline value class](inline-classes.md) 仍然嚴格只包裝一個底層屬性。

當您啟用 [full value classes](https://blog.jetbrains.com/kotlin/2026/12/value-classes-in-kotlin-2-5-0-and-beyond/) 時，
未帶有 `inline` 修飾詞的 `value class` 宣告會被宣告為 full value class，即使它僅包含一個屬性。
若要保留現有的 inline 行為，請明確將該類別宣告為 `inline`。這在 JVM 二進位、
序列化以及平台匯出邊界上非常重要，因為它會影響值的呈現方式。

您不需要變更現有的 `@JvmInline value class` 宣告，它們會繼續運作並保持 inline。
在多平台程式碼中，`expect` 與對應的 `actual` 宣告必須明確在該 value class
是 inline 還是 full 上達成一致。

當 Kotlin %kotlinEapVersion% 推斷 value class 因僅有一個屬性而為 inline 時，預設會針對宣告回報警告。
漸進模式 (Progressive mode) 則會改為回報錯誤。我們計畫在 Kotlin 2.6.0 中
預設將此診斷視為錯誤。

如需遷移詳細資訊，請參閱 [KEEP-0468](https://github.com/Kotlin/KEEP/blob/main/proposals/KEEP-0468-inline-value-classes.md#migration)。

## Kotlin Multiplatform：JVM 目標通用程式碼的增量編譯 {id="kotlin-multiplatform-incremental-compilation-of-common-code-for-jvm-targets"}
<secondary-label ref="multiplatform"/>

[Kotlin 2.5.0](whatsnew25.md#incremental-compilation-of-common-code-for-jvm-targets) 針對同一模組內以 JVM 為目標的通用程式碼引入了實驗性增量編譯。

Kotlin %kotlinEapVersion% 現在預設啟用此功能。對 `commonMain` 的變更只會重新編譯受影響的檔案，
同時產生與全新組建相同的結果。通用程式碼將繼續僅解析對 `commonMain` 可見的宣告。
若要停用，請在您的 `gradle.properties` 檔案中加入以下屬性：

```properties
kotlin.jvm.enableIncrementalCompilationOfCommonSources=false
```

如果遇到任何問題，請回報至 [YouTrack](https://kotl.in/issue)。

## Kotlin/JS：支援 Gradle Isolated Projects 的全新 npm 相依性解析 {id="kotlin-js-new-npm-dependency-resolution-to-support-gradle-isolated-projects"}
<primary-label ref="experimental-opt-in"/>
<secondary-label ref="js"/>

Kotlin %kotlinEapVersion% 重新實作了 npm 相依性的解析與安裝，讓每個專案都能貢獻各自的相依性。

先前，Kotlin Gradle 外掛程式解析和安裝 npm 相依性的方式與
Gradle 的 [Isolated Projects](https://docs.gradle.org/current/userguide/isolated_projects.html) 功能不相容。透過全新的
相依性解析架構，Kotlin 專案現在可以受惠於 Isolated Projects 所提供的配置時間與快取改進。

新實作目前以預覽版形式提供。若要進行試用，請先在
您的 `settings.gradle.kts` 檔案中套用 Kotlin 生態系統設定外掛程式：

```kotlin
plugins {
    id("org.jetbrains.kotlin.ecosystem") version "%kotlinEapVersion%"
}
```

接著在您的 `gradle.properties` 檔案中啟用 [Node.js 工具鏈佈建](js-project-setup.md#node-js-toolchain-provisioning) 以及全新的 npm
相依性解析：

```properties
kotlin.js.nodeJsToolchainMode=download
kotlin.npmIsolatedProjectsSupport=Preview
```

新實作需要進行一些遷移步驟：

* 此模式目前不支援 Yarn 封裝管理員。Kotlin Gradle 外掛程式會自動切換至
  npm 並產生新的 `package-lock.json` 檔案，其中可能包含不同的相依性版本。

  > 在從 Yarn 切換到 npm 之前，請執行 `./gradlew clean` 或手動刪除專案根目錄下的 `build/` 目錄。
  > 否則，npm 可能會根據殘留的 `node_modules` 目錄建立出與位置相關的 `package-lock.json` 檔案，
  > 這可能導致相依性安裝失敗。如需更多資訊，請參閱 [KT-88943](https://youtrack.jetbrains.com/issue/KT-88943)。
  >
  > {style="warning"}

* 升級鎖定檔案的任務已變更。執行 `kotlinUpgradePackageLock` 任務即可同時為
  `js` 與 `wasmJs` 目標升級鎖定檔案。

歡迎在 [YouTrack](https://youtrack.jetbrains.com/issue/KT-90504) 中向我們提供您的回饋。

## Kotlin 編譯器：Java 原始碼解析的變更 {id="kotlin-compiler-changes-to-java-source-resolution"}
<secondary-label ref="compiler"/>

Kotlin %kotlinEapVersion% 引入了用於解析 Java 原始碼的全新實作。
此實作預設為啟用，可略微提升 Kotlin-Java 混合模組的編譯效能。

如果您在新的 Java 原始碼解析中遇到問題，可以在組建檔案中新增以下編譯器選項
以切換回先前的實作：

<tabs group="build-system">
<tab title="Gradle" group-key="gradle">

```kotlin
// build.gradle(.kts)
kotlin {
    compilerOptions {
        freeCompilerArgs.add("-Xjava-direct=false")
    }
}
```

</tab>
<tab title="Maven" group-key="maven">

```xml
<!-- pom.xml -->
<build>
    <plugins>
        <plugin>
            <groupId>org.jetbrains.kotlin</groupId>
            <artifactId>kotlin-maven-plugin</artifactId>
            <configuration>
                <args>
                    <arg>-Xjava-direct=false</arg>
                </args>
            </configuration>
        </plugin>
    </plugins>
</build>
```

</tab>
</tabs>

歡迎在 [YouTrack](https://youtrack.jetbrains.com/issue/KT-90115) 中分享您的回饋並回報任何問題。

## Maven：用於編譯器外掛程式的全新 DSL {id="maven-new-dsl-for-compiler-plugins"}
<primary-label ref="experimental-general"/>
<secondary-label ref="maven"/>

Kotlin %kotlinEapVersion% 大幅簡化了 Kotlin Maven 編譯器外掛程式的套用流程。現在，
Kotlin 專屬編譯器外掛程式（例如 all-open、no-arg、SAM-with-receiver、Lombok、Power-assert、
serialization 以及 DataFrame）的配置均統一在 Kotlin Maven 外掛程式下：

* 您不再需要為每個 Kotlin 編譯器外掛程式宣告 `kotlin-maven-*` 相依性。Kotlin Maven 外掛程式
  會代為解析。
* 每個編譯器外掛程式現在都擁有專屬的配置區塊與具型別選項，而非通用的字串選項。
  配置此類區塊時，Kotlin Maven 外掛程式會自動將該外掛程式套用至相應的 Kotlin
  編譯作業。

例如，請查看針對 `all-open` 和 `no-arg` 外掛程式結合 Spring 與 JPA 預設的單行配置，
或是自訂註解的 `all-open` 新配置：

```xml
<build>
    <plugins>
        <plugin>
            <groupId>org.jetbrains.kotlin</groupId>
            <artifactId>kotlin-maven-plugin</artifactId>
            <configuration>
                <!-- 透過 Spring 預設啟用 all-open -->
                <spring/>
                <!-- 將 JPA 預設同時套用至 no-arg 與 all-open -->
                <jpa/>
                <!-- 使用自訂註解與可選預設啟用 all-open -->
                <allOpen>
                    <annotations>
                        <annotation>com.example.OpenForProxying</annotation>
                    </annotations>
                    <presets>
                        <preset>quarkus</preset>
                    </presets>
                </allOpen>
            </configuration>
        </plugin>
    </plugins>
</build>
```

先前的配置方式（需要為每個 Kotlin 編譯器外掛程式新增 `kotlin-maven-*` 相依性、
在 `<compilerPlugins>` 區段中列出外掛程式，並在 `<pluginOptions>` 區段中傳遞其設定）仍可照常使用。
第三方編譯器外掛程式仍採用相同的配置方式。

我們建議在多模組 Maven 專案中移除舊有的 `kotlin-maven-*` 外掛程式相依性。這有助於改善
編譯效能：當 `kotlin-maven-plugin` 在多個模組中使用同一組相依性時，它能夠
共享編譯器類別載入器快取。

歡迎在 [YouTrack](https://youtrack.jetbrains.com/issue/KT-88545) 中向我們提供您的回饋。