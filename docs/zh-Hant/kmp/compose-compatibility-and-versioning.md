[//]: # (title: 相容性與版本)

Compose Multiplatform 的發行版本與 Kotlin 及 Jetpack Compose 的發布彼此獨立。本頁面包含有關 Compose Multiplatform 發行版本、Compose 發布週期以及元件相容性的資訊。
有關支援的 IDE 版本詳細資訊，請參閱[建議的 IDE 與程式碼編輯器](recommended-ides.md)。

由於 Compose Multiplatform 建構於 Kotlin Multiplatform 之上，因此它也會受到[Kotlin Multiplatform 相容性指南](multiplatform-compatibility-guide.md)中所列出的 Kotlin Multiplatform Gradle 外掛程式、Gradle、Android Gradle 外掛程式以及 Xcode 版本相容性的影響。

## 支援的平台 {id="supported-platforms"}

Compose Multiplatform %org.jetbrains.compose% 支援以下平台：

| 平台 | 最低版本 |
|----------|------------------------------------------------------------------------------------------------------|
| Android  | Android 5.0 (API level 21)                                                                           |
| iOS      | iOS 14                                                                                               |
| macOS    | macOS 13 arm64                                                                                       |
| Windows  | Windows 10 (x86-64, arm64)                                                                           |
| Linux    | Ubuntu 20.04 (x86-64, arm64)                                                                         |
| Web      | 具備 [WasmGC 支援](https://kotlinlang.org/docs/wasm-configuration.html#browser-versions)的瀏覽器 |

> 所有 Compose Multiplatform 發行版本僅支援 64 位元平台。
> 
{style="note"}

## Kotlin 相容性 {id="kotlin-compatibility"}

最新版的 Compose Multiplatform 始終與最新版本的 Kotlin 相容。
無需手動對齊它們的版本。
請記住，使用任一產品的 EAP 版本可能仍存在不穩定性。

Compose Multiplatform 要求套用的 Compose Compiler Gradle 外掛程式版本必須與 Kotlin Multiplatform 外掛程式相同。
詳情請參閱[遷移 Compose Multiplatform 專案](compose-compiler.md#migrating-a-compose-multiplatform-project)。

從 Compose Multiplatform 1.8.0 開始，該 UI 架構已完全過渡至 K2 編譯器。
若要使用最新的 Compose Multiplatform 發行版本：

 * 您的專案請至少使用 Kotlin 2.1.0，
 * 僅相依於使用至少 Kotlin 2.1.0 編譯的 Compose Multiplatform 程式庫，
 * 針對以 iOS 和 Web 等支援正迅速演進的平台為目標的專案，請升級至 Kotlin **2.2.20**。
 
作為在所有相依性更新之前解決回溯相容性問題的變通方法，您可以在 Gradle 建置檔中使用 [`disableNativeCache`](multiplatform-dsl-reference.md#binaries) DSL 來關閉 Gradle 快取。這將確保與較舊程式庫的相容性，但會增加編譯時間。

## Compose Multiplatform 桌面發行版本的限制 {id="limitations-of-compose-multiplatform-for-desktop-releases"}

由於 [Skia](https://skia.org/) 繫結中使用的記憶體管理機制，桌面版 Compose Multiplatform 僅支援 JDK 11 或更新版本。

此外：
* 由於 [`jpackage`](https://docs.oracle.com/en/java/javase/17/docs/specs/man/jpackage.html) 的限制，打包原生發行版本僅支援 JDK 17 或更新版本。
* 在 macOS 上切換鍵盤配置時，OpenJDK 11.0.12 存在一個已知的[問題](https://github.com/JetBrains/compose-multiplatform/issues/940)。此問題在 OpenJDK 11.0.15 中無法重現。

## Jetpack Compose 與 Compose Multiplatform 發布週期 {id="jetpack-compose-and-compose-multiplatform-release-cycles"}

Compose Multiplatform 與 Google 開發的 Android 架構 [Jetpack Compose](https://developer.android.com/jetpack/compose) 共用大量程式碼。我們將 Compose Multiplatform 的發布週期與 Jetpack Compose 的發布週期保持一致，以確保共用程式碼經過充分測試且穩定。

當 Jetpack Compose 發布新版本時，我們會：

1. 以該發布 commit 作為下一個 [Compose Multiplatform](https://github.com/JetBrains/androidx) 版本的基礎。
2. 新增對新平台特性的支援。
3. 穩定所有平台。
4. 發布新版本的 Compose Multiplatform。

Compose Multiplatform 發行與 Jetpack Compose 發布之間的時間間隔通常為 1–3 個月。

### Compose Multiplatform 的開發版本 {id="development-versions-of-compose-multiplatform"}

Compose Multiplatform 編譯器外掛程式的開發版本（例如 `1.8.2+dev2544`）沒有固定的組建時程，用於在正式發行版本之間測試更新。

這些組建版本無法在 [Maven Central](https://central.sonatype.com/) 取得。若要存取它們，請在您的存儲庫清單中加入以下這行：

```kotlin
maven("https://redirector.kotlinlang.org/maven/compose-dev")
```

### 使用的 Jetpack Compose 構件 {id="jetpack-compose-artifacts-used"}

當您為 Android 建置應用程式時，Compose Multiplatform 會使用 Google 發布的構件。

下表列出了各個 Compose Multiplatform 版本所使用的 Jetpack Compose 構件版本：

| Compose Multiplatform 版本 | Jetpack Compose 版本 |
|-----------------------------------------------------------------------------------|-------------------------|
| [1.13.0](https://github.com/JetBrains/compose-multiplatform/releases/tag/v1.13.0) | 1.13.0                  |
| [1.12.2](https://github.com/JetBrains/compose-multiplatform/releases/tag/v1.12.2) | 1.12.1                  |
| [1.11.1](https://github.com/JetBrains/compose-multiplatform/releases/tag/v1.11.1) | 1.11.2                  |
| [1.10.3](https://github.com/JetBrains/compose-multiplatform/releases/tag/v1.10.3) | 1.10.5                  |
| [1.9.3](https://github.com/JetBrains/compose-multiplatform/releases/tag/v1.9.3)   | 1.9.4                   |
| [1.8.2](https://github.com/JetBrains/compose-multiplatform/releases/tag/v1.8.2)   | 1.8.2                   |
| [1.7.3](https://github.com/JetBrains/compose-multiplatform/releases/tag/v1.7.3)   | 1.7.6                   |
| [1.7.1](https://github.com/JetBrains/compose-multiplatform/releases/tag/v1.7.1)   | 1.7.5                   |
| [1.7.0](https://github.com/JetBrains/compose-multiplatform/releases/tag/v1.7.0)   | 1.7.1                   |
| [1.6.11](https://github.com/JetBrains/compose-multiplatform/releases/tag/v1.6.11) | 1.6.7                   |
| [1.6.10](https://github.com/JetBrains/compose-multiplatform/releases/tag/v1.6.10) | 1.6.7                   |
| [1.6.2](https://github.com/JetBrains/compose-multiplatform/releases/tag/v1.6.2)   | 1.6.4                   |   
| [1.6.1](https://github.com/JetBrains/compose-multiplatform/releases/tag/v1.6.1)   | 1.6.3                   |
| [1.6.0](https://github.com/JetBrains/compose-multiplatform/releases/tag/v1.6.0)   | 1.6.1                   |
| [1.5.12](https://github.com/JetBrains/compose-multiplatform/releases/tag/v1.5.12) | 1.5.4                   |
| [1.5.11](https://github.com/JetBrains/compose-multiplatform/releases/tag/v1.5.11) | 1.5.4                   |
| [1.5.10](https://github.com/JetBrains/compose-multiplatform/releases/tag/v1.5.10) | 1.5.4                   |
| [1.5.1](https://github.com/JetBrains/compose-multiplatform/releases/tag/v1.5.1)   | 1.5.0                   |
| [1.5.0](https://github.com/JetBrains/compose-multiplatform/releases/tag/v1.5.0)   | 1.5.0                   |
| [1.4.3](https://github.com/JetBrains/compose-multiplatform/releases/tag/v1.4.3)   | 1.4.3                   |
| [1.4.1](https://github.com/JetBrains/compose-multiplatform/releases/tag/v1.4.1)   | 1.4.3                   |
| [1.4.0](https://github.com/JetBrains/compose-multiplatform/releases/tag/v1.4.0)   | 1.4.0                   |
| [1.3.1](https://github.com/JetBrains/compose-multiplatform/releases/tag/v1.3.1)   | 1.3.3                   |
| [1.3.0](https://github.com/JetBrains/compose-multiplatform/releases/tag/v1.3.0)   | 1.3.3                   |
| [1.2.1](https://github.com/JetBrains/compose-multiplatform/releases/tag/v1.2.1)   | 1.2.1                   |
| [1.2.0](https://github.com/JetBrains/compose-multiplatform/releases/tag/v1.2.0)   | 1.2.1                   |
| [1.1.1](https://github.com/JetBrains/compose-multiplatform/releases/tag/v1.1.1)   | 1.1.0                   |
| [1.1.0](https://github.com/JetBrains/compose-multiplatform/releases/tag/v1.1.0)   | 1.1.0                   |
| [1.0.1](https://github.com/JetBrains/compose-multiplatform/releases/tag/v1.0.1)   | 1.1.0-beta02            |
| [1.0.0](https://github.com/JetBrains/compose-multiplatform/releases/tag/v1.0.0)   | 1.1.0-beta02            |