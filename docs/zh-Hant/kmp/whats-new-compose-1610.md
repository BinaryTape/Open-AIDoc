[//]: # (title: Compose Multiplatform 1.6.10 新功能)

以下是此功能版本的重點特色：

* [破壞性變更：新的 Compose 編譯器 Gradle 外掛程式](#breaking-change-new-compose-compiler-gradle-plugin)
* [支援具有 Compose Multiplatform 資源的多模組專案](#support-for-multimodule-projects-with-compose-multiplatform-resources)
* [實驗性導覽程式庫](#experimental-navigation-library)
* [具有實驗性通用 ViewModel 的 Lifecycle 程式庫](#lifecycle-library)
* [已知問題：MissingResourceException](#known-issue-missingresourceexception)

請在 [GitHub](https://github.com/JetBrains/compose-multiplatform/blob/master/CHANGELOG.md#1610-may-2024) 上查看此版本的完整變更清單。

## 相依性 {id="dependencies"}

* Gradle 外掛程式 `org.jetbrains.compose`，版本 1.6.10。基於 Jetpack Compose 程式庫：
  * [Compiler 1.5.14](https://developer.android.com/jetpack/androidx/releases/compose-compiler#1.5.14)
  * [Runtime 1.6.7](https://developer.android.com/jetpack/androidx/releases/compose-runtime#1.6.7)
  * [UI 1.6.7](https://developer.android.com/jetpack/androidx/releases/compose-ui#1.6.7)
  * [Foundation 1.6.7](https://developer.android.com/jetpack/androidx/releases/compose-foundation#1.6.7)
  * [Material 1.6.7](https://developer.android.com/jetpack/androidx/releases/compose-material#1.6.7)
  * [Material3 1.2.1](https://developer.android.com/jetpack/androidx/releases/compose-material3#1.2.1)
* Lifecycle 程式庫 `org.jetbrains.androidx.lifecycle:lifecycle-*:2.8.0`。基於 [Jetpack Lifecycle 2.8.0](https://developer.android.com/jetpack/androidx/releases/lifecycle#2.8.0)。
* 導覽程式庫 `org.jetbrains.androidx.navigation:navigation-*:2.7.0-alpha07`。基於 [Jetpack Navigation 2.7.7](https://developer.android.com/jetpack/androidx/releases/navigation#2.7.7)。

## 破壞性變更：新的 Compose 編譯器 Gradle 外掛程式 {id="breaking-change-new-compose-compiler-gradle-plugin"}

從 Kotlin 2.0.0 開始，Compose Multiplatform 需要新的 Compose 編譯器 Gradle 外掛程式
([`org.jetbrains.kotlin.plugin.compose`](https://plugins.gradle.org/plugin/org.jetbrains.kotlin.plugin.compose))。

## 跨平台 {id="across-platforms"}

### 資源 {id="resources"}

#### 穩定的資源程式庫 {id="stable-resource-library"}

[資源程式庫 API](compose-multiplatform-resources.md) 的大部分內容現在已被視為穩定版。

#### 支援具有 Compose Multiplatform 資源的多模組專案 {id="support-for-multimodule-projects-with-compose-multiplatform-resources"}

從 Compose Multiplatform 1.6.10 開始，
您可以將資源存儲在任何 Gradle 模組和任何原始碼集中，也可以發佈包含資源的專案與程式庫。

若要啟用多模組支援，請將您的專案更新至 Kotlin 2.0.0 或更新版本，以及 Gradle 7.6 或更新版本。

#### 多平台資源的設定 DSL {id="configuration-dsl-for-multiplatform-resources"}

您現在可以在專案中微調 `Res` 類別的產生：修改該類別的修飾符 (modality) 和指派的套件，以及選擇產生條件：一律產生 (always)、從不產生 (never)，或僅在明確相依於資源程式庫時產生。

詳情請參閱[文件章節](compose-multiplatform-resources-usage.md#customizing-accessor-class-generation)。

#### 用於產生資源 URI 的公開函式 {id="public-function-for-generating-resource-uri"}

新的 `getUri()` 函式允許您將資源的平台相依 URI 傳遞給外部程式庫，以便它們能直接存取該檔案。
詳情請參閱[文件](compose-multiplatform-resources-usage.md#accessing-multiplatform-resources-from-external-libraries)。

#### 字串資源的複數形式 {id="plurals-for-string-resources"}

您現在可以與其他多平台字串資源一起定義複數形式（數量字串）。
詳情請參閱[文件](compose-multiplatform-resources-usage.md#plurals)。

#### 支援三字母語言代碼 {id="support-three-letter-locales"}

[語言限定詞](compose-multiplatform-resources-setup.md#language-and-regional-qualifiers)現在支援地區設定的 alpha-3 (ISO 639-2) 代碼。

#### 適用於圖片與字型的實驗性位元組陣列函式 {id="experimental-byte-array-functions-for-images-and-fonts"}

您可以試用兩個允許將字型和圖片作為位元組陣列擷取的函式：
`getDrawableResourceBytes()` 與 `getFontResourceBytes()`。
這些函式旨在協助從第三方程式庫存取多平台資源。

詳情請參閱 [Pull Request](https://github.com/JetBrains/compose-multiplatform/pull/4651)。

### 實驗性導覽程式庫 {id="experimental-navigation-library"}

基於 Jetpack Compose 的通用導覽程式庫現已提供使用。
詳情請參閱[文件](compose-navigation-routing.md)。

此版本的主要限制：
* 尚不支援[深層連結 (Deep links)](https://developer.android.com/guide/navigation/design/deep-link)（處理或依循連結）。
* [BackHandler](https://developer.android.com/develop/ui/compose/libraries#handling_the_system_back_button) 函式與[預測性返回手勢](https://developer.android.com/guide/navigation/custom-back/predictive-back-gesture)僅在 Android 上支援。

### Lifecycle 程式庫 {id="lifecycle-library"}

基於 Jetpack Lifecycle 的通用生命週期程式庫現已推出，詳情請參閱[文件](compose-lifecycle.md)。

該程式庫主要是為了支援通用導覽功能而引入，但它也提供了實驗性的跨平台 `ViewModel` 實作，並包含您可以在專案中實作的通用 `LifecycleOwner` 介面。

Compose Multiplatform 還提供了通用的 `ViewModelStoreOwner` 實作。

### 支援 Kotlin 2.0.0 {id="support-for-kotlin-2-0-0"}

Kotlin 2.0.0 與適用於 Compose 編譯器的新 Gradle 外掛程式一同推出。
若要在最新編譯器版本中使用 Compose Multiplatform，請將 [`org.jetbrains.kotlin.plugin.compose`](https://plugins.gradle.org/plugin/org.jetbrains.kotlin.plugin.compose) 外掛程式套用至專案中的模組。

## 桌面端 {id="desktop"}

### BasicTextField2 的基本支援 {id="basic-support-of-basictextfield2"}

桌面端目標現在基礎支援 `BasicTextField2` Compose 元件。
如果您的專案絕對需要它，或者想要進行測試，可以使用它，但請記住可能存在未涵蓋的邊緣情況。
例如，`BasicTextField2` 目前不支援輸入法 (IME) 事件，因此您將無法使用中文、日文或韓文的虛擬鍵盤。

對該元件的完整支援以及對其他平台的支援預計將在 Compose Multiplatform 1.7.0 版本中推出。

### DialogWindow 的 alwaysOnTop 旗標 {id="alwaysontop-flag-for-dialogwindow"}

為了避免對話方塊視窗被覆蓋，您現在可以在 `DialogWindow` 可組合項中使用 `alwaysOnTop` 旗標。

詳情請參閱 [Pull Request](https://github.com/JetBrains/compose-multiplatform-core/pull/1120)。

## iOS {id="ios"}

### 無障礙功能支援改善 {id="accessibility-support-improvements"}

在此版本中：

* 對話方塊與快顯視窗已妥善與無障礙功能整合，
* 使用 `UIKitView` 和 `UIKitViewController` 建立的互通檢視現在可由無障礙服務存取，
* 無障礙 API 支援 `LiveRegion` 語意，
* 支援[無障礙捲動](https://github.com/JetBrains/compose-multiplatform-core/pull/1169)，
* 支援 `HapticFeedback`。

### iOS 17 及更高版本的選取容器放大鏡 {id="selection-container-magnifier-for-ios-17-and-higher"}

iOS 上的 Compose Multiplatform 選取容器現在模擬了原生放大鏡工具。

![文字放大鏡處於啟用狀態的 iPhone 聊天應用程式螢幕截圖](compose-1610-ios-magnifier.png){width=390}

### 用於 Dialog 置中的軟體鍵盤邊距 (Inset) {id="software-keyboard-inset-for-dialog-centering"}

`Dialog` 可組合項的行為現在與 Android 保持一致：當螢幕上出現軟體鍵盤時，對話方塊會在考量應用程式視窗有效高度的情況下置中。
您可以使用 `DialogProperties.useSoftwareKeyboardInset` 屬性來停用此行為。

## Web {id="web"}

### Kotlin/Wasm 支援進入 Alpha 階段 {id="kotlin-wasm-support-in-alpha"}

實驗性的 Compose Multiplatform for Web 現已進入 Alpha 階段：

* 大多數 Web 功能與 Compose Multiplatform for Desktop 保持一致。
* 團隊致力於推動 Web 平台正式發布。
* 下一步是對大多數元件進行徹底的瀏覽器適配。

請按照[第一個應用程式教學](quickstart.md)查看如何設定並執行包含共用 UI 程式碼的 Web 應用程式。

### 基本 IME 鍵盤支援 {id="basic-ime-keyboard-support"}

Compose Multiplatform 的 Web 目標現在具備對虛擬 (IME) 鍵盤的基本支援。

## Gradle 外掛程式 {id="gradle-plugin"}

### 可修改 macOS 最低版本 {id="possibility-to-modify-the-macos-minimum-version"}

在先前的版本中，若未包含 Intel 版本，就無法將 macOS 應用程式上傳至 App Store。
現在，您可以在平台專屬的 Compose Multiplatform 選項中為您的應用程式設定 macOS 最低版本：

```kotlin
compose.desktop {
    application {
        nativeDistributions {
            macOS {
                minimumSystemVersion = "12.0"
            }
        }
    }
}
```

詳情請參閱 [Pull Request](https://github.com/JetBrains/compose-multiplatform/pull/4271)。

### 支援透過 Proguard 建立 Uber JAR 的選項 {id="option-to-create-uber-jars-with-proguard-support"}

您現在可以使用 ProGuard Gradle 任務建立 uber JAR（包含應用程式及其所有相依性 JAR 的複合套件）。

詳情請參閱[縮減與混淆](compose-native-distribution.md#minification-and-obfuscation)指南。

### 已知問題：MissingResourceException {id="known-issue-missingresourceexception"}

從 Kotlin 1.9.x 切換到 2.0.0（或反向切換）後，您可能會遇到 `org.jetbrains.compose.resources.MissingResourceException: Missing resource with path: ...` 錯誤。
若要解決此問題，請刪除專案中的所有 `build` 目錄。
這包括位於專案根目錄和模組目錄中的目錄。