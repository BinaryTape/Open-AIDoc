[//]: # (title: 在專案中設定 Swift 匯出)
<primary-label ref="beta"/>

若要設定 Swift 匯出，請使用組建檔案中的 `export { swift {} }` DSL。它描述了模組如何匯出至 Swift，例如 Swift 模組名稱和收合規則（collapse rule）。請使用 `@OptIn(ExperimentalSwiftExportDsl::class)` 來選擇加入（opt in）該 DSL。

你可以透過兩種方式將 Swift 匯出產出連接至 Xcode：

* 透過 [Xcode 直接整合](#direct-integration)：Gradle 會作為 Xcode 組建的組建階段（build phase）執行，並將產生的 Swift 模組放入應用程式的組建目錄中。
* 透過 [Swift 套件產生](#swift-package-generation)：Gradle 會產生一個獨立的 Swift 套件，你可以將其作為相依性新增至 Xcode 專案或其他 Swift 套件中，無需在 Xcode 中設定單獨的組建階段。

> 你也可以複製（clone）我們已設定好 Swift 匯出的[公開範例](https://github.com/Kotlin/swift-export-sample)。
> 其中包含組態範例、可運作的套件取用端（package consumer）以及已知限制。
>
{style="tip"}

## 直接整合 {id="direct-integration"}

將 iOS 架構連接至 Xcode 專案的[直接整合方式](https://kotlinlang.org/docs/multiplatform/multiplatform-direct-integration.html)，是使用 IntelliJ IDEA 中的 Kotlin Multiplatform 外掛程式或透過 [Web 精靈](https://kmp.jetbrains.com/)建立 Kotlin Multiplatform 專案時的標準組態。

### 設定 Kotlin 專案 {id="configure-kotlin-project"}

若要直接與 Xcode 整合，請設定共用模組的 `build.gradle.kts` 檔案。該檔案必須呼叫 `xcodeIntegration()` 以啟用 Xcode 作為 Swift 匯出的取用端，並透過以下方式設定整合：

* 註冊 Xcode 在 **Run Script** 組建階段中執行的 [`embedSwiftExportForXcode` 任務](#configure-xcode-project)。
* 新增 Gradle 組態與任務，以解析匯出圖（export graph）、為該模組及其相依性產生 Swift 程式碼，並針對 Xcode 進行編譯。

已宣告匯出模組的相依性會自動匯出：

* 直接的 `api` 相依性會完整匯出，這表示其整個公開 API 介面在 Swift 中皆可使用。
* 直接的 `implementation` 相依性以及傳遞性相依性（transitive dependencies）會遞移匯出，這表示只有洩漏至匯出模組公開 API 中的 API 才能在 Swift 中使用。

你可以使用專案中的以下組建檔案作為設定 Swift 匯出的起點：

```kotlin
// subproject/build.gradle.kts
import org.jetbrains.kotlin.gradle.swiftexport.ExperimentalSwiftExportDsl

kotlin {

    iosArm64()
    iosSimulatorArm64()

    // This configuration is used when exporting ":subproject"
    // as a dependency of ":shared"
    export {
        @OptIn(ExperimentalSwiftExportDsl::class)
        swift {
            // Sets the root module name
            moduleName = "Subproject"

            // Sets the collapse rule
            // Removes package prefix from generated Swift code
            rootPackage = "com.subproject.library"
        }
    }
}
```

```kotlin
// shared/build.gradle.kts
import org.jetbrains.kotlin.gradle.swiftexport.ExperimentalSwiftExportDsl

kotlin {

    iosArm64()
    iosSimulatorArm64()

    export {
        @OptIn(ExperimentalSwiftExportDsl::class)
        swift {
            // Sets the root module name
            moduleName = "Shared"

            // Sets the collapse rule
            // Removes package prefix from generated Swift code
            rootPackage = "com.example.sandbox"

            // Enables Xcode integration for this module
            xcodeIntegration {
                // Configures external module export
                configure(libs.utils) {
                    // Optional: overrides the exported module name
                    moduleName = "Utils"
                    // Optional: overrides the collapse rule of the exported dependency
                    rootPackage = "com.example.utils"
                }
            }
        }
    }

    sourceSets {
        commonMain {
            dependencies {
                // These dependencies are automatically
                // included in Swift export
                api(project(":subproject"))
                api(libs.utils)
            }
        }
    }
}
```

直接整合會自動產生所有必要檔案，包含 `swiftmodule` 檔案、靜態 `.a` 程式庫、標頭檔（header file）以及 `modulemap` 檔案，並將它們複製到 Xcode 的組建目錄中。

你可以透過兩種方式覆寫已匯出相依性的預設 `moduleName` 和 `rootPackage` 值：

* 在該相依性自身的組建檔案之 `export { swift {} }` 區塊中。
* 在取用該相依性的模組組建檔案中，透過 `xcodeIntegration {}` 區塊內的 `configure()` 函式。該函式接受專案相依性、外部相依性以及版本目錄存取器（version catalog accessors）。

若同時存在多個值，Swift 匯出將依下列順序套用第一個可用的值：

1. 取用模組在 `xcodeIntegration {}` 區塊中所設定的值。
2. 該相依性在自身組建檔案中所宣告的值。
3. 衍生自該相依性座標（coordinates）的預設值。

相依性所宣告的組態是可發佈的：若程式庫作者提供了該程式庫的選項覆寫，Gradle 會在 Swift 匯出期間自動取用並套用這些覆寫。在 `xcodeIntegration {}` 區塊中宣告的覆寫僅適用於本機組建，絕不會被發佈。

> 如果你為不屬於匯出圖的相依性呼叫 `configure()`，或者有兩個已匯出的相依性具有相同的 Swift 模組名稱，組建將會失敗。
>
{style="warning"}

### 設定 Xcode 專案 {id="configure-xcode-project"}

若要設定 Xcode 將 Swift 匯出整合至你的專案中：

1. 在 Xcode 中開啟專案設定。
2. 在 **Build Phases** 標籤頁中，找到包含 `embedAndSignAppleFrameworkForXcode` 任務的 **Run Script** 階段。
3. 在 run script 階段中，將指令碼取代為 `embedSwiftExportForXcode` 任務。
   參考[上述範例](#configure-kotlin-project)：

   ```bash
   ./gradlew :shared:embedSwiftExportForXcode
   ```

   ![新增 Swift 匯出指令碼](xcode-swift-export-run-script-phase.png){width=700}

4. 組建專案。

組建將在輸出目錄中產生 Swift 模組。

## Swift 套件產生 {id="swift-package-generation"}

作為直接整合的替代方案，Swift 匯出可以產生一個包含 Swift API 原始碼、橋接與執行階段標頭，以及內含已編譯 Kotlin 程式庫之 XCFramework 的 Swift 套件。

在這種情況下，你可以直接在 Xcode 專案中取用該 Swift 套件。
Xcode 會編譯 Swift 原始碼，不需要另外設定 Gradle 組建階段。
請在安裝有 Xcode 的 macOS 上產生該套件，並將 iOS 應用程式的部署目標設定為 **iOS 18.0** 或更高版本。

在你的共用模組中，啟用 `swiftPackageIntegration` 來取代[直接整合](#configure-kotlin-project)所使用的 `xcodeIntegration`。
若是從直接整合切換過來，也請從 Xcode 中移除 `embedSwiftExportForXcode` 執行指令碼：

```kotlin
// shared/build.gradle.kts
import org.jetbrains.kotlin.gradle.swiftexport.ExperimentalSwiftExportDsl

kotlin {
    iosArm64()
    iosSimulatorArm64()

    export {
        @OptIn(ExperimentalSwiftExportDsl::class)
        swift {
            moduleName = "Shared"
            rootPackage = "com.example.sandbox"

            swiftPackageIntegration {
                // Optional: specify the package output directory 
                outputDirectory.set(
                    layout.projectDirectory.dir("SwiftPackage")
                )
            }
        }
    }
}
```

`outputDirectory` 為選用項目，預設為模組組建指令碼旁的 `SwiftPackage` 目錄。
該套件會包含已設定的 Apple 目標，在此範例中為 iOS 裝置與模擬器。
若要自訂相依性匯出，請將 `configure()` 呼叫放在 `swiftPackageIntegration` 內部，如同直接整合範例中的做法。

範例流程：

1. 在 `shared/src/commonMain/kotlin/Greeting.kt` 中宣告一個函式：

    ```kotlin
    package com.example.sandbox
    
    fun greeting(): String = "Hello from Kotlin"
    ```

2. 針對你所需的 Kotlin 二進位組態執行匯出任務：

    ```bash
    # 產生 shared/SwiftPackage/Debug
    ./gradlew :shared:exportDebugSwiftPackage
    
    # 產生 shared/SwiftPackage/Release
    ./gradlew :shared:exportReleaseSwiftPackage
    ```

3. 在 Xcode 中，選擇 **File | Add Package Dependencies | Add Local** 並選取 `shared/SwiftPackage/Debug` 或
   `shared/SwiftPackage/Release`（而非它們的父目錄）。

4. 將 **SharedLibrary** 產品新增至你的應用程式目標中。其名稱為設定的 `moduleName` 後接 `Library`。
   Swift 中的 `import` 則僅需使用 `Shared`。

5. 匯入模組並從 Swift 呼叫匯出的函式。
   套件已在 `rootPackage` 中指定，因此你可以直接呼叫 `greeting()`：

    ```swift
    import Shared
    
    print(greeting())
    ```

變更 Kotlin 程式碼或匯出組態時，請重新執行匯出任務，然後重新組建應用程式。
切換 Xcode 的組建組態並不會切換套件目錄：相依於 `Debug` 仍會使用 Debug 版本的 Kotlin 二進位檔。需要 Release 二進位檔時，請選擇 `Release` 套件。

Swift 套件產生的已知問題：

* 目前不支援透過 `swiftPMDependencies` 匯入的相依性。
* 如果 SwiftUI 預覽在搭配產生的套件時發生崩潰，請嘗試 **Editor | Canvas | Use Legacy Previews Execution**，或將套件產品設為動態（參閱 [KT-91412](https://youtrack.jetbrains.com/issue/KT-91412)）。

## 目前限制 {id="current-limitations"}

Swift 匯出的一般已知問題：

* Swift 匯出 DSL 沒有用於傳遞編譯器引數的 API（包括連結任務的引數）。請改為在 `compilerOptions {}` 區塊中的「模組層級」設定所需選項。如果你的專案需要透過 Swift 匯出 DSL 傳遞編譯器引數，請在 [YouTrack](https://kotl.in/issue) 中描述你的使用案例。
* 使用需要選擇加入的宣告時，請在匯出模組的 Gradle 組建檔案中新增明確的 `optIn` 編譯器選項。例如，針對 `kotlinx.datetime` 程式庫：

  ```kotlin
  export {
      swift {
          moduleName = "Shared"

          xcodeIntegration {
              configure("org.jetbrains.kotlinx:kotlinx-datetime:%dateTimeVersion%") {
                  moduleName = "KotlinDateTime"
                  rootPackage = "kotlinx.datetime"
              }
          }
      }
  }

  // 在模組層級新增單獨的 opt-in 區塊
  compilerOptions {
      optIn.add("kotlin.time.ExperimentalTime")
  }
  ```

## 接續閱讀 {id="what-s-next"}

* [查看 Kotlin 宣告如何對應至 Swift](native-swift-export-mappings.md)
* [從 Objective-C 互通遷移至 Swift 匯出](native-swift-export-migration-guide.md)
* [進一步了解 iOS 整合方法](https://kotlinlang.org/docs/multiplatform/multiplatform-ios-integration-overview.html)