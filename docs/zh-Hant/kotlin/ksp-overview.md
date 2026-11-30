[//]: # (title: Kotlin Symbol Processing API)

<web-summary>了解什麼是 Kotlin Symbol Processing (KSP)、KSP 如何在編譯期間執行符號處理器以產生程式碼，以及有哪些熱門程式庫支援 KSP。</web-summary>

Kotlin Symbol Processing (KSP) 是一個用於 Kotlin 原始碼產生的架構。透過 KSP API，你可以建立用於檢查原始碼靜態資訊並從中產生新程式碼的處理器。最常見的使用案例是基於[註解](annotations.md)產生程式碼。

KSP 旨在簡化輕量級編譯器外掛程式的建立。使用 KSP 建構的編譯器外掛程式稱為「符號處理器」（symbol processor），簡稱「處理器」（processor）。KSP 定義完善的 API 隱藏了編譯器的變更，因此你不需要花費太多心力來維護處理器。然而，這種做法也有其權衡。例如，以 KSP 為基礎的處理器無法檢查運算式或陳述式，而且無法修改原始碼。

以 KSP 為基礎的處理器的典型使用案例包括：

* 相依注入（[Dagger](https://dagger.dev/dev-guide/ksp)）
* 序列化（[Moshi](https://github.com/square/moshi)）
* 資料庫管理（[Room](https://developer.android.com/training/data-storage/room)）

若要了解如何建立你的第一個 KSP 處理器，請參閱 [KSP 快速入門](ksp-quickstart.md)。

## 需求 {id="requirements"}

最新的 KSP 版本 %kspVersion% 支援以下相依性版本：

| 相依性 | 支援的版本 |
| --------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Kotlin Gradle 外掛程式 (KGP) | 2.3.20–2.4.x |
| Android Gradle 外掛程式 (AGP) | 8.13.0 或更新版本 |
| Gradle | 8.13 或更新版本。對於 Android 專案，另請查看 [AGP 與 Gradle 相容性表格](https://developer.android.com/build/releases/about-agp#updating-gradle)。 |
| JDK | 17 或更新版本 |

## KSP 在編譯期間如何運作 {id="how-ksp-works-during-compilation"}

KSP 根據 [Kotlin 語法](https://kotlinlang.org/grammar/)將 Kotlin 原始碼表示為符號的階層結構。接著，處理器會使用這些符號來檢查類別、函式、屬性以及型別等宣告。

> KSP 對宣告與型別資訊建立模型，但不會讓處理器存取運算式或函式主體。
>
{style="note"}

KSP 融入編譯流程的方式如下：

1. KSP 載入處理器並執行它們。
2. 處理器使用 KSP 分析原始碼及其相依性。它們會檢查符號與型別，並產生新檔案（例如原始碼檔案與資源）。重要的是，它們無法修改現有檔案。
3. Kotlin 編譯器將原始原始碼與產生的程式碼一同進行編譯。

若要進一步了解 KSP，請觀看此影片：

<video src="https://www.youtube.com/v/bv-VyGM3HCY" title="Kotlin Symbol Processing (KSP)"/>

## KSP 如何執行處理器 {id="how-ksp-runs-a-processor"}

KSP 使用 `SymbolProcessorProvider` 的實作作為建立 `SymbolProcessor` 執行個體的入口點：

```kotlin
interface SymbolProcessorProvider {
    fun create(environment: SymbolProcessorEnvironment): SymbolProcessor
}
```

`SymbolProcessor` 介面包含處理邏輯。KSP 會呼叫 `process()` 函式並提供 `Resolver`，處理器可透過它存取原始碼中的符號：

```kotlin
interface SymbolProcessor {
    fun process(resolver: Resolver): List<KSAnnotated>
    fun finish() {}
    fun onError() {}
}
```

有關如何實作與註冊處理器的逐步指南，請參閱 [KSP 快速入門](ksp-quickstart.md)。

## 支援的程式庫 {id="supported-libraries"}

下表列出了熱門程式庫及其對 KSP 的不同支援階段：

| 程式庫 | 狀態 |
| ---------------- | -------------------------------------------------------------------------------------------------------------------------- |
| Room 2.x | [官方支援](https://developer.android.com/jetpack/androidx/releases/room#declaring_dependencies) |
| Room 3.x | [官方支援，需要 KSP](https://developer.android.com/jetpack/androidx/releases/room3#declaring_dependencies) |
| Moshi | [官方支援](https://github.com/square/moshi#codegen) |
| RxHttp | [官方支援](https://github.com/liujingxing/rxhttp#required) |
| Kotshi | [官方支援](https://github.com/ansman/kotshi#download) |
| Lyricist | [官方支援](https://github.com/adrielcafe/lyricist#import-to-your-project) |
| Lich SavedState | [官方支援](https://github.com/line/lich/tree/master/savedstate#set-up) |
| gRPC Dekorator | [官方支援](https://github.com/mottljan/grpc-dekorator#installation) |
| EasyAdapter | [官方支援](https://github.com/AmrDeveloper/EasyAdapter/blob/master/docs/install.md) |
| Glide | [官方支援](https://bumptech.github.io/glide/doc/download-setup.html#kotlin---ksp) |
| Micronaut | [官方支援](https://docs.micronaut.io/5.2.x/core/#core-ksp) |
| Epoxy | [官方支援](https://github.com/airbnb/epoxy#kotlin-with-ksp-recommended) |
| Paris | [官方支援](https://github.com/airbnb/paris#installation) |
| Auto Dagger | [官方支援](https://auto-dagger.ansman.se/latest/getting-started/#installation) |
| SealedX | [官方支援](https://github.com/skydoves/sealedx#1-enable-ksp-in-your-module) |
| Ktorfit | [官方支援](https://foso.github.io/Ktorfit/installation/#gradle-plugins) |
| Mockative | [官方支援](https://github.com/mockative/mockative#installation-for-multiplatform-projects) |
| Kotest | [官方支援](https://kotest.io/docs/framework/project-setup.html) |
| Dagger | [官方支援](https://dagger.dev/dev-guide/ksp) |
| Hilt | [官方支援](https://dagger.dev/dev-guide/ksp) |
| DeepLinkDispatch | [官方支援](https://github.com/airbnb/DeepLinkDispatch#ksp) |
| Motif | [Alpha](https://github.com/uber/motif/blob/main/CHANGELOG.md#040-alpha01) |
| Auto Factory | [尚未支援](https://github.com/google/auto/issues/982) |
| Koin Annotations | [KSP 處理器已棄用，改用 Koin Compiler Plugin](https://insert-koin.io/docs/setup/annotations-ksp/) |

## 另請參閱 {id="see-also"}

* 了解如何[將處理器新增至專案或建立你自己的處理器](ksp-quickstart.md)。
* 了解 [KSP 如何將原始碼表示為符號，以及何時解析型別](ksp-kotlin-model.md)。
* 了解如何[在 Kotlin Multiplatform 專案中使用 KSP](ksp-multiplatform.md)。
* 尋找 [Java 註解處理 API 的 KSP 對應項目](ksp-reference.md)。
* 了解如何[將註解處理器從 kapt 遷移至 KSP](ksp-kapt-migration.md)。
* 探索 KSP 存儲庫中的[範例專案](https://github.com/google/ksp/tree/main/examples)。