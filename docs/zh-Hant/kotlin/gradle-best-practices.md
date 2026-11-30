[//]: # (title: Gradle 最佳實務)

[Gradle](https://docs.gradle.org/current/userguide/userguide.html) 是一個被許多 Kotlin 專案用來自動化與管理建置流程的建構系統。

充分發揮 Gradle 的優勢至關重要，能協助你減少管理與等待組建的時間，將更多時間專注於撰寫程式碼。在此，我們提供了一套最佳實務，分為兩大關鍵面向：專案的**組織**與**最佳化**。

## 組織 {id="organize"}

本節重點在於建構你的 Gradle 專案結構，以提升清晰度、可維護性與可擴充性。

### 使用 Kotlin DSL {id="use-kotlin-dsl"}

使用 Kotlin DSL 取代傳統的 Groovy DSL。你不僅不需要額外學習另一種語言，還能獲得嚴格型別所帶來的好處。嚴格型別讓 IDE 能夠為重構和自動補全提供更好的支援，進而提高開發效率。

在 [Gradle 的 Kotlin DSL 入門指南](https://docs.gradle.org/current/userguide/kotlin_dsl.html)中了解更多資訊。

閱讀 Gradle 關於 Kotlin DSL 成為 Gradle 組建預設選項的[部落格文章](https://blog.gradle.org/kotlin-dsl-is-now-the-default-for-new-gradle-builds)。

### 使用版本目錄 {id="use-a-version-catalog"}

在 `libs.versions.toml` 檔案中使用版本目錄（version catalog）來集中管理相依性。這讓你能跨專案一致地定義並重複使用版本、程式庫以及外掛程式。

```toml
[versions]
kotlinxCoroutines = "%coroutinesVersion%"

[libraries]
kotlinxCoroutines = { module = "org.jetbrains.kotlinx:kotlinx-coroutines-core", version.ref = "kotlinxCoroutines" }
```

將以下相依性新增至你的 `build.gradle.kts` 檔案中：

```kotlin
dependencies {
    implementation(libs.kotlinxCoroutines)
}
```

在 Gradle 關於[相依性管理基礎](https://docs.gradle.org/current/userguide/dependency_management_basics.html#version_catalog)的文件中了解更多。

### 使用慣例外掛程式 {id="use-convention-plugins"}

<primary-label ref="advanced"/>

使用慣例外掛程式來封裝並在多個組建檔案之間重複使用通用的組建邏輯。將共享的組態移至外掛程式中有助於簡化並模組化你的組建指令碼。

雖然初始設定可能會花費一些時間，但一旦完成，維護與新增組建邏輯就會變得非常輕鬆。

在 Gradle 關於[慣例外掛程式](https://docs.gradle.org/current/userguide/plugins.html#sec:convention_plugins)的文件中了解更多。

## 最佳化 {id="optimize"}

本節提供了增強 Gradle 組建效能與效率的策略。

### 使用本機組建快取 {id="use-local-build-cache"}

使用本機組建快取，透過重複利用其他組建所產生的輸出成果來節省時間。組建快取可以擷取你先前已建立過的任何早期組建輸出。

在 Gradle 關於[組建快取](https://docs.gradle.org/current/userguide/build_cache.html)的文件中了解更多。

### 使用組態快取 {id="use-configuration-cache"}

> 組態快取尚未支援所有 Gradle 核心外掛程式。如需最新資訊，請參閱 Gradle 的[受支援外掛程式清單](https://docs.gradle.org/current/userguide/configuration_cache_status.html#config_cache:plugins:core)。
>
{style="note"}

使用組態快取快取組態階段的結果並在後續組建中重複使用，以顯著提升組建效能。若 Gradle 偵測到組建組態或相關相依性沒有任何變更，它就會略過組態階段。

組態快取還能讓單一專案內的獨立任務並行執行，從而進一步提升組建效能。此外，它還會隱式啟用 `org.gradle.parallel` 屬性，允許跨不同專案的任務[並行執行](https://docs.gradle.org/current/userguide/performance.html#sec:enable_parallel_execution)。

在 [Gradle 文件](https://docs.gradle.org/current/userguide/configuration_cache.html)中了解更多關於組態快取的資訊。

### 改善多目標的組建時間 {id="improve-build-times-for-multiple-targets"}

當你的多平台專案包含多個目標時，像 `build` 和 `assemble` 這類任務可能會針對每個目標多次編譯相同的程式碼，進而拉長編譯時間。

如果你正積極開發與測試某個特定平台，請改為執行相對應的 `linkDebug*` 任務。

如需詳細資訊，請參閱[改善編譯時間的提示](native-improving-compilation-time.md#gradle-configuration)。

### 從 kapt 遷移至 KSP {id="migrate-from-kapt-to-ksp"}

如果你正在使用的程式庫依賴於 [kapt](kapt.md) 編譯器外掛程式，請檢查是否能改為使用 [Kotlin 符號處理 (KSP) API](ksp-overview.md)。KSP API 透過縮短註解處理時間來提升組建效能。KSP 比 kapt 更快且更有效率，因為它直接處理原始碼，而無需產生中介的 Java 虛設常式。

有關遷移步驟的指引，請參閱[遷移指南](ksp-kapt-migration.md)。

### 使用模組化 {id="use-modularization"}

<primary-label ref="advanced"/>

> 模組化僅對中型到大型專案有益。對於基於微服務架構的專案，它不會帶來優勢。
>
{style="note"}

使用模組化的專案結構來提高組建速度並更輕鬆地進行並行開發。將你的專案劃分為一個根專案與一個或多個子專案。如果變更僅影響其中一個子專案，Gradle 只會重新建置該特定子專案。

```none
.
└── root-project/
    ├── settings.gradle.kts
    ├── app subproject/
    │   └── build.gradle.kts
    └── lib subproject/
        └── build.gradle.kts
```

在 Gradle 關於[使用 Gradle 組織專案結構](https://docs.gradle.org/current/userguide/multi_project_builds.html)的文件中了解更多。

### 設定 CI/CD {id="set-up-ci-cd"}
<primary-label ref="advanced"/>

設定 CI/CD 流程，透過增量組建與快取相依性來顯著縮短組建時間。新增持久化儲存或使用遠端組建快取即可體會到這些好處。這個過程不一定很耗時，因為某些提供商（例如 [GitHub](https://github.com/features/actions)）幾乎提供了開箱即用的服務。

探索 Gradle 社群關於[在持續整合系統中使用 Gradle](https://cookbook.gradle.org/ci/) 的指南。

### 使用遠端組建快取 {id="use-remote-build-cache"}
<primary-label ref="advanced"/>

就像[本機組建快取](#use-local-build-cache)一樣，遠端組建快取透過重複利用其他組建的輸出成果來幫助你節省時間。它可以從任何人先前執行過的任何早期組建中擷取任務輸出，而不僅僅是最後一次組建。

遠端組建快取使用快取伺服器在各個組建之間共享任務輸出。例如，在包含 CI/CD 伺服器的開發環境中，該伺服器上的所有組建都會將結果填入遠端快取。當你檢出 main 分支開始開發新功能時，就能立即存取增量組建。

請記住，較慢的網路連線可能會導致傳輸快取結果的時間比在本機執行任務還要慢。

在 Gradle 關於[組建快取](https://docs.gradle.org/current/userguide/build_cache.html)的文件中了解更多。