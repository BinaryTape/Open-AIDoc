[//]: # (title: Kotlin/Native 支援的目標與主機)

本文件說明 Kotlin/Native 編譯器支援哪些目標與主機。

> 我們可以隨著進展隨時調整支援的目標與主機清單、層級數量及其特性。
>
{style="tip"}

## 目標層級 (Target tiers) {id="target-tiers"}

Kotlin/Native 編譯器支援多種不同的目標，但對它們的支援程度各有不同。
為了釐清這些層級，我們根據編譯器對它們的支援完善程度，將目標劃分為多個層級 (tiers)。

層級表格包含以下欄位：

* **Gradle 目標名稱** 是在 Kotlin Multiplatform Gradle 外掛程式中用於啟用該目標的[目標名稱](https://kotlinlang.org/docs/multiplatform/multiplatform-dsl-reference.html#targets)。
* **目標三元組 (Target triple)** 是遵循[編譯器常用](https://clang.llvm.org/docs/CrossCompilation.html#target-triple)之 `<architecture>-<vendor>-<system>-<abi>` 結構的目標名稱。
* **執行測試** 表示該目標是否允許使用者在 Gradle 和 IDE 中開箱即用地執行測試（請勿與針對目標本身執行的 CI 測試混淆）。
  
  這僅適用於該特定目標的原生主機。例如，您只能在 macOS ARM64 主機上執行 `macosArm64` 和 `iosArm64` 測試。

### Tier 1 {id="tier-1"}

* 該目標會定期在 CI 上進行測試，以確保能夠編譯與執行。
* 我們提供編譯器版本之間的原始碼與[二進位相容性](https://youtrack.jetbrains.com/issue/KT-42293)。

| Gradle 目標名稱         | 目標三元組                    | 執行測試 | 說明                                                          |
|-------------------------|-------------------------------|----------|---------------------------------------------------------------|
| 僅限 Apple macOS 主機： |                               |          |                                                               |
| `macosArm64`            | `aarch64-apple-macos`         | ✅       | 位於 Apple 晶片平台上的 Apple macOS 12.0 及更高版本          |
| `iosSimulatorArm64`     | `aarch64-apple-ios-simulator` | ✅       | 位於 Apple 晶片平台上的 Apple iOS 模擬器 15.0 及更高版本      |
| `iosArm64`              | `aarch64-apple-ios`           |          | 位於 ARM64 平台上的 Apple iOS 與 iPadOS 15.0 及更高版本       |

### Tier 2 {id="tier-2"}

* 該目標會定期在 CI 上進行測試以確保能夠編譯，但可能不會自動測試其能否執行。
* 我們竭力提供編譯器版本之間的原始碼與[二進位相容性](https://youtrack.jetbrains.com/issue/KT-42293)。

| Gradle 目標名稱         | 目標三元組                        | 執行測試 | 說明                                                               |
|-------------------------|-----------------------------------|----------|-------------------------------------------------------------------|
| `linuxX64`              | `x86_64-unknown-linux-gnu`        | ✅       | 位於 x86_64 平台上的 Linux                                        |
| `linuxArm64`            | `aarch64-unknown-linux-gnu`       |          | 位於 ARM64 平台上的 Linux                                         |
| 僅限 Apple macOS 主機： |                                   |          |                                                                   |
| `watchosSimulatorArm64` | `aarch64-apple-watchos-simulator` | ✅       | 位於 Apple 晶片平台上的 Apple watchOS 模擬器 8.0 及更高版本       |
| `watchosArm64`          | `arm64_32-apple-watchos`          |          | 採用 ILP32 資料模型的 ARM64 平台上之 Apple watchOS 8.0 及更高版本 |
| `tvosSimulatorArm64`    | `aarch64-apple-tvos-simulator`    | ✅       | 位於 Apple 晶片平台上的 Apple tvOS 模擬器 15.0 及更高版本        |
| `tvosArm64`             | `aarch64-apple-tvos`              |          | 位於 ARM64 平台上的 Apple tvOS 15.0 及更高版本                    |

### Tier 3 {id="tier-3"}

* 無法保證該目標會在 CI 上進行測試。
* 我們無法保證不同編譯器版本之間的原始碼與二進位相容性，儘管這些目標的此類變更相當罕見。

> Tier 3 目標目前並未處於積極開發狀態，且可能伴隨重大問題。
> 請謹慎使用。
> 
{style="warning"}

| Gradle 目標名稱         | 目標三元組                       | 執行測試 | 說明                                                                                     |
|-------------------------|----------------------------------|----------|------------------------------------------------------------------------------------------|
| `mingwX64`              | `x86_64-pc-windows-gnu`          | ✅       | 使用 [MinGW](https://www.mingw-w64.org) 相容層的 64 位元 Windows 10 及更高版本          |
| 僅限 Apple macOS 主機： |                                  |          |                                                                                          |
| `watchosDeviceArm64`    | `aarch64-apple-watchos`          |          | 位於 ARM64 平台上的 Apple watchOS 8.0 及更高版本                                         |
| `iosX64`                | `x86_64-apple-ios-simulator`     |          | 位於 x86-64 平台上的 Apple iOS 模擬器 15.0 及更高版本                                    |

### 已棄用的目標 {id="deprecated-targets"}

下列目標已被棄用，並預定在未來移除：

| 目標                 | 開始棄用版本      | 說明                                                                  |
|----------------------|-------------------|-----------------------------------------------------------------------|
| `androidNativeArm32` | Kotlin 2.5.0      | 位於 ARM32 平台上的 [Android NDK](https://developer.android.com/ndk)  |
| `androidNativeArm64` | Kotlin 2.5.0      | 位於 ARM64 平台上的 [Android NDK](https://developer.android.com/ndk)  |
| `androidNativeX86`   | Kotlin 2.5.0      | 位於 x86 平台上的 [Android NDK](https://developer.android.com/ndk)    |
| `androidNativeX64`   | Kotlin 2.5.0      | 位於 x86_64 平台上的 [Android NDK](https://developer.android.com/ndk) |
| `watchosArm32`       | Kotlin 2.4.20     | 位於 ARM32 平台上的 Apple watchOS 裝置                                |
| `macosX64`           | Kotlin 2.3.20     | 位於 x86_64 平台上的 Apple macOS                                      |
| `watchosX64`         | Kotlin 2.3.20     | 位於 x86_64 平台上的 Apple watchOS 64 位元模擬器                      |
| `tvosX64`            | Kotlin 2.3.20     | 位於 x86_64 平台上的 Apple tvOS 模擬器                                |
| `linuxArm32Hfp`      | Kotlin 1.8.20     | 位於 ARM32 平台上的 Linux                                             |

### 支援較舊的 Apple 目標版本 {id="supporting-lower-apple-target-versions"}

目前，Apple 目標的預設最低支援版本為：

* iOS 與 tvOS 為 15.0。
* macOS 為 12.0。
* watchOS 為 8.0。

如果您的專案需要支援低於預設值的版本，請在組建檔案中使用 `freeCompilerArgs` 選項：

```kotlin
kotlin {
    targets.withType<org.jetbrains.kotlin.gradle.plugin.mpp.KotlinNativeTarget>().configureEach {
        binaries.configureEach {
            freeCompilerArgs += "-Xoverride-konan-properties=minVersion.ios=14.0"
            freeCompilerArgs += "-Xoverride-konan-properties=minVersion.macos=11.0"
            freeCompilerArgs += "-Xoverride-konan-properties=minVersion.tvos=14.0"
            freeCompilerArgs += "-Xoverride-konan-properties=minVersion.watchos=7.0"
        }
    }
}
```

### 給程式庫作者的建議 {id="for-library-authors"}

我們不建議程式庫作者測試比 Kotlin/Native 編譯器更多的目標，或提供比其更嚴格的保證。在考量原生目標的支援時，您可以採用以下方法：

* 支援來自 Tier 1、2 和 3 的所有目標。
* 定期測試 Tier 1 和 2 中支援開箱即用執行測試的目標。

Kotlin 團隊在官方 Kotlin 程式庫中也採用此方法，例如 [kotlinx.coroutines](coroutines-guide.md) 與 [kotlinx.serialization](serialization.md)。

## 主機 {id="hosts"}

Kotlin/Native 編譯器支援以下主機：

| 主機作業系統                                       | 建置最終二進位檔                               | 產製 `.klib` 產物                                                      |
|----------------------------------------------------|------------------------------------------------|------------------------------------------------------------------------|
| 位於 Apple 晶片 (ARM64) 上的 macOS                 | 任何受支援的目標                               | 任何受支援的目標                                                       |
| 具備 x86_64 架構的 Linux                           | 任何受支援的目標（Apple 目標除外）             | 任何受支援的目標，Apple 目標僅限於沒有 cinterop 相依項的情況           |
| 具備 x86_64 架構的 Windows (MinGW 工具鏈)          | 任何受支援的目標（Apple 目標除外）             | 任何受支援的目標，Apple 目標僅限於沒有 cinterop 相依項的情況           |

> 從 Kotlin 2.5.0 開始，Kotlin/Native 編譯器不再支援採用 Intel 晶片 (x86_64) 的 macOS 作為主機。
> 若要建置 Apple 目標，請使用位於 Apple 晶片 (ARM64) 上的 macOS 主機。若您目前尚無法切換主機，請留在早於 2.5.0 的 Kotlin 版本。
>
{style="note"}

### 建置最終二進位檔 {id="building-final-binaries"}

若要產製最終二進位檔，您只能在「受支援的主機」上針對[受支援的目標](#target-tiers)進行編譯。例如，您無法在 FreeBSD 或執行於 ARM64 架構的 Linux 電腦上執行此操作。

在 Linux 和 Windows 上建置 Apple 目標的最終二進位檔同樣不可行。

### 產製 `.klib` 產物 {id="producing-klib-artifacts"}

一般而言，Kotlin/Native 允許任何「受支援的主機」為受支援的目標產製 `.klib` 產物。

然而，在 Linux 和 Windows 上產製 Apple 目標的產物仍有一些限制。如果您的專案使用了 [cinterop 相依項](native-c-interop.md)（包括 [CocoaPods](https://kotlinlang.org/docs/multiplatform/multiplatform-cocoapods-overview.html)），則必須使用 macOS 主機。

例如，只有在沒有 cinterop 相依項的情況下，您才能在執行於 x86_64 架構的 Windows 電腦上為 `macosArm64` 目標產製 `.klib`。

## 後續步驟 {id="what-s-next"}

* [建置最終原生二進位檔](https://kotlinlang.org/docs/multiplatform/multiplatform-build-native-binaries.html)
* [針對 Apple 目標進行編譯](https://kotlinlang.org/docs/multiplatform/multiplatform-publish-lib-setup.html#compilation-for-apple-targets)