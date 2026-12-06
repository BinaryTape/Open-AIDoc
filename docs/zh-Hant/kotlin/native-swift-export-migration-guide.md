[//]: # (title: 從 Objective-C interop 遷移至 Swift export)
<primary-label ref="beta"/>

以往，Kotlin 程式碼只能透過 [Objective-C 框架](native-objc-interop.md)間接提供給 Swift 使用。
而 [Swift export](native-swift-export.md) 則會直接從你的 Kotlin 原始碼產生真正的 Swift API，中間不再需要 Objective-C 層。

本指南比較了這兩種方法，並說明如何將現有的 Kotlin Multiplatform 專案從 Objective-C 框架遷移至 Swift export：

1. [將 Gradle 組建](#update-the-gradle-configuration)從 `binaries.framework {}` 切換至 `export { swift {} }` 區塊。
2. [將 Xcode 專案](#update-the-xcode-project)切換為直接整合或 Swift package 整合。
3. [準備匯出的 Kotlin API](#prepare-the-kotlin-api)，以控制 Swift export 公開哪些 public 宣告與相依性。
4. [重寫 Swift 程式碼](#update-the-swift-code)，因為幾乎每個 Kotlin 宣告在 Swift 中的形式都有所不同。

> 探索已設定 Swift export 的[公開範例專案](https://github.com/Kotlin/swift-export-sample)。
>
{style="tip"}

## 檢查需求 {id="check-the-requirements"}

Swift export 目前處於 [Beta](components-stability.md#stability-levels-explained) 階段，且具備比 Objective-C 互通性更嚴格的需求。在開始遷移之前，請先檢查所有需求：

| 需求 | 詳細資訊 |
|------------------------|------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| Kotlin | 2.5.0 或更新版本。編譯器外掛程式與 KSP 處理器的版本必須與該 Kotlin 版本相容。較早版本使用的是已棄用的 `swiftExport {}` DSL。 |
| 建置工具 | Gradle 8.14 或更新版本；若專案包含 Android 目標，則需要 Android Gradle 外掛程式 8.8.2 或更新版本。 |
| 部署目標 | iOS 18.0、macOS 15.0、tvOS 18.0 或 watchOS 11.0 及更新版本。產生的並行支援依賴較新的 Apple 執行階段 API，若部署目標版本較低，組建將會失敗。 |
| Xcode | Xcode 16 或更新版本，且 `ENABLE_USER_SCRIPT_SANDBOXING` 必須設為 `NO`。 |
| Xcode 整合類型 | 不支援 [CocoaPods 整合](https://kotlinlang.org/docs/multiplatform/multiplatform-cocoapods-overview.html)。在遷移之前，請先將專案改為 [Swift package 整合](https://kotlinlang.org/docs/multiplatform/multiplatform-spm-export.html)或[直接整合](https://kotlinlang.org/docs/multiplatform/multiplatform-direct-integration.html)。 |

如果你的專案目前無法滿足上述其中一項需求（例如應用程式必須支援舊版 iOS），請延後遷移，切勿只套用一部分。

> Swift export 與 Objective-C interop 可以共存於同一個 Gradle 模組中，但請勿將兩者同時連結至同一個 Xcode 目標，否則會嵌入兩個 Kotlin 執行階段。如果你的專案有多個 Apple 目標，請逐一進行遷移。
>
{style="note"}

## 檢視你目前的設定 {id="review-your-current-setup"}

在進行任何變更之前，請先收集專案的以下資訊：

* Apple 應用程式所使用的 umbrella Kotlin 模組、框架的 `baseName`，以及 `export()` 中列出的相依性。
* 連結該框架的 Xcode 專案與目標，以及它們的建置階段（build phases）和建置設定，還有它們使用的整合類型：直接整合、CocoaPods，或是由自訂 XCFramework 設定產生的 Swift package。
* 參與 Objective-C 匯出的 Kotlin 相依性與編譯器外掛程式，特別是 [SKIE](https://skie.touchlab.co/) 與 KMP-NativeCoroutines。
* 專用於 Objective-C interop 的 Kotlin 註解：`@ObjCName`、`@HiddenFromObjC`、`@ShouldRefineInSwift` 與 `@Throws`，以及 KMP-NativeCoroutines 的註解（如 `@NativeCoroutines`）。
* 在 Swift 程式碼中使用的 Objective-C 慣用語法：`FooKt.` 檔案 facade、`KotlinInt` 與其他包裝型別、`companion`、`doCopy()`、completion handler，以及如 `onEnum(of:)` 等 SKIE 幫助程式。

在開始之前請先建置一次專案，以確保後續發生的任何失敗都能明確歸因於本次遷移。

## 更新 Gradle 設定 {id="update-the-gradle-configuration"}

將 umbrella 模組中的框架宣告替換為 `kotlin {}` 擴充中的 `export {}` 區塊：

<compare first-title="變更前" second-title="變更後">
    <code-block lang="kotlin">
        kotlin {
            listOf(iosArm64(), iosSimulatorArm64()).forEach {
                it.binaries.framework {
                    baseName = "Shared"
                    isStatic = true
                    export(project(":models"))
                }
            }
        }
    </code-block>
    <code-block lang="kotlin">
        kotlin {
            iosArm64()
            iosSimulatorArm64()
            export {
                swift {
                    // 保留此模組的原有框架名稱；匯出的相依項會有各自的 Swift 模組名稱
                    moduleName = "Shared"
                    // 從產生的 Swift 程式碼中移除套件前綴
                    rootPackage = "com.example.shared"
                    // 為此模組啟用 Xcode 整合
                    xcodeIntegration {
                        // 選用：覆寫匯出相依項的選項
                        configure(project(":models")) {
                            moduleName = "Models"
                            rootPackage = "com.example.models"
                        }
                    }
                }
            }
            sourceSets {
                commonMain.dependencies {
                    // 直接 api 相依項會被完整匯出
                    api(project(":models"))
                }
            }
        }
    </code-block>
</compare>

每個匯出的 Gradle 專案都會獲得自己的 Swift 模組。保留舊的框架名稱僅能維持該模組宣告的匯入路徑不變。在多模組應用程式中，還必須將匯出相依項中宣告的匯入路徑更新為其新的模組名稱。

重寫組建檔案時，請記住以下差異：

* Swift export 會建置自己的靜態程式庫，因此不再需要 `binaries.framework {}` 區塊。除非有其他使用者仍依賴 Objective-C 框架，否則請將其移除。`baseName`、`isStatic`、`export()`、`transitiveExport` 以及 `linkerOpts` 選項對 Swift export 均無效果。
* 不再有 `export()` 清單。直接的 `api` 相依項會被完整匯出，而 `implementation` 與傳遞相依項則僅匯出從公開匯出 API 可存取到的部分。可在 `xcodeIntegration {}` 或 `swiftPackageIntegration {}` 區塊內使用 `configure()` 函式來覆寫相依項的選項，或使用 `SwiftExportVisibility.HIDDEN` 將其排除。
* umbrella 模組必須宣告其使用的整合方式。`xcodeIntegration()` 會為直接整合註冊 `embedSwiftExportForXcode` 任務，而 `swiftPackageIntegration()` 則會為 Swift package 整合註冊 `export<BuildType>SwiftPackage` 任務。若未宣告其中之一，就不會註冊任何整合任務。若不同的取用端需要不同的輸出，也可以兩者皆宣告。
* 切勿將 `export { swift {} }` 區塊與已棄用的 `swiftExport {}` 區塊混用，這會導致組建錯誤。`rootPackage` 對應舊 DSL 中所使用的 `flattenPackage`。
* 編譯器引數屬於常規的 `compilerOptions {}` 區塊。不需要 `-Xexport-kdoc` 引數，因為 KDoc 註解在預設情況下就會匯出。

### 移除與 Objective-C 相關的工具 {id="remove-the-tooling-related-to-objective-c"}

大部分用於繞過 Objective-C interop 限制的工具，在 Swift export 中都有對應的替代方案：

<deflist type="medium">
    <def title="CocoaPods 外掛程式">
        <p>移除 <code>kotlin("native.cocoapods")</code> 外掛程式與 <code>cocoapods {}</code> 區塊，並從 <code>Podfile</code> 中移除該 pod。Swift export 不支援 CocoaPods，因此在遷移之前，請先將專案改為本機 Swift package 作為獨立步驟，接著再使用 Swift package 整合。</p>
    </def>
    <def title="SKIE">
        <p>移除外掛程式與 <code>skie {}</code> 區塊。Swift export 原生涵蓋了 SKIE 的主要功能：sealed 階層結構透過 <code>sealedType()</code> 函式轉換為 Swift 的 <code>enum</code> 型別、暫停函式轉換為 <code>async</code> 函式，而 flow 則轉換為 <code>AsyncSequence</code>。</p>
    </def>
    <def title="KMP-NativeCoroutines">
        <p>在遷移期間，讓 Gradle 外掛程式、KSP 處理器及其註解維持在 Swift export 相容模式。這樣可以保持現有 Swift 呼叫點正常運作，並產生較小的 diff。等到呼叫點直接使用產生的 Swift export API 後，隨後再進行清理。</p>
    </def>
    <def title="XCFramework 與 Swift package 發布">
        <p>使用 <code>swift {}</code> 區塊中的 <code>swiftPackageIntegration()</code> 函式（即內建的 Swift package 整合）來取代自訂的 XCFramework 發布、KMMBridge 或 <code>multiplatform-swiftpackage</code> 外掛程式。</p>
    </def>
    <def title="殘留的 Gradle 屬性">
        <p>移除諸如 <code>kotlin.native.cocoapods.&#42;</code> 以及特定於 SKIE 的屬性。</p>
    </def>
</deflist>

當相依性圖形中包含 `kotlinx.coroutines` 時，Swift export 中的協同程式支援會自動啟用。

## 更新 Xcode 專案 {id="update-the-xcode-project"}

Swift export 支援兩種整合類型，Xcode 的變更取決於你選擇的方式：

* [直接整合](#migrate-to-the-direct-integration)會保留 **Run Script** 建置階段，在每次建置時呼叫 Gradle。
* [Swift package 整合](#migrate-to-the-swift-package-integration)會產生本機 Swift package，由 Xcode 專案作為套件相依項取用。

請根據你的 Xcode 專案目前取用 Kotlin 程式碼的方式來選擇 Swift export 整合類型：

<deflist type="medium">
    <def title="直接整合">
        <p>繼續使用直接整合。這是最貼近你目前設定的方式，因此遷移僅會影響 run script 階段與建置設定。</p>
    </def>
    <def title="CocoaPods">
        <p>CocoaPods 已被棄用且不受 Swift export 支援。請先將專案從 CocoaPods 遷移至本機 Swift package，然後再遷移至 Swift export。請勿同時進行這兩項操作：每個步驟修改的是專案的不同部分。</p>
        <p>遷移完成後，從 <code>Podfile</code> 中移除該 pod。</p>
    </def>
    <def title="XCFramework">
        <p>首先將你的 XCFramework 包裝在 Swift package 中以建立遠端整合，接著切換至 Swift export。你也可以同時進行這兩者，因為 Swift export 內建的 Swift package 產生功能可取代你的自訂封裝。</p>
        <p>遷移完成後，從 Xcode 專案中移除自訂的 XCFramework 相依項。</p>
    </def>
</deflist>

### 遷移至直接整合 {id="migrate-to-the-direct-integration"}

針對連結 Kotlin 框架的每個應用程式或擴充套件目標：

1. 在 **Build Phases** 標籤頁中，將 **Run Script** 階段中的 `embedAndSignAppleFrameworkForXcode` 任務替換為 `embedSwiftExportForXcode` 任務：

   ```bash
   cd "$SRCROOT/.."
   ./gradlew :shared:embedSwiftExportForXcode
   ```

   該階段仍必須在 **Compile Sources** 階段之前執行。
2. 更新 `Debug` 與 `Release` 兩種組態中的建置設定：

   | 設定 | 值 |
   |---------------------------------|-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
   | `IPHONEOS_DEPLOYMENT_TARGET` | `18.0` 或更新版本。針對其他平台，請使用對應的設定：macOS 為 `15.0`、tvOS 為 `18.0`、watchOS 為 `11.0`。同時也請調高本機 `Package.swift` 檔案中的 `platforms` 選項。 |
   | `ENABLE_USER_SCRIPT_SANDBOXING` | `NO` |
   | `OTHER_LDFLAGS` | 移除 `-framework <baseName>` 旗標。產生的程式庫會自動連結（autolinked）。僅在連結失敗時才加入系統程式庫，例如 `-lsqlite3`。 |
   | `FRAMEWORK_SEARCH_PATHS` | 移除指向 Kotlin 模組之 `build/xcode-frameworks` 目錄的路徑。 |

3. 當專案中不再有任何地方使用 SKIE 時，即可移除 SKIE Swift package。在專案使用相容模式期間，你可以保留 KMP-NativeCoroutines 套件，稍後在完成相應清理之後再將其移除。

組建產物會輸出至 `BUILT_PRODUCTS_DIR` 目錄：包含 `lib<Module>.a` 靜態程式庫、每個匯出模組各一個 `.swiftmodule` 檔案，以及 `KotlinRuntime`、`KotlinRuntimeSupport` 和 `KotlinCoroutineSupport` 模組。

> 在直接整合模式下，只有在 Xcode 環境變數可用時才會註冊 Swift export 任務。請透過 Xcode 或 `xcodebuild` 建置專案，而非直接叫用 Gradle。
>
{style="note"}

### 遷移至 Swift package 整合 {id="migrate-to-the-swift-package-integration"}

Swift export 可以產生本機 Swift package，而不依賴建置階段。
在 `swift {}` 區塊中加入 `swiftPackageIntegration()` 呼叫：

```kotlin
export {
    swift {
        moduleName = "Shared"

        swiftPackageIntegration {
            // 選用：預設為模組的 SwiftPackage 目錄
            outputDirectory = layout.projectDirectory.dir("SwiftPackage")
        }
    }
}
```

接著更新 Xcode 專案：

1. 使用對應所需建置類型的匯出任務來產生套件：

   ```bash
   ./gradlew :shared:exportReleaseSwiftPackage
   ```

   與直接整合不同，此任務不需要 Xcode 環境，因此你可以從命令列或 CI 執行它。每次修改 Kotlin 程式碼後，都需要重新執行此任務。
2. 在 Xcode 中，移除 **Run Script** 階段以及 pod 或 XCFramework 相依項，然後選擇 **File** | **Add Package Dependencies** | **Add Local**，並選取輸出目錄中對應建置類型的子目錄，例如 `SwiftPackage/Debug`。將 `<Module>Library` 產物連結至應用程式目標。

   如果應用程式已有 `Package.swift` 清單，請直接在其中宣告相依項：

   ```swift
   dependencies: [
       .package(name: "Shared", path: "../shared/SwiftPackage/Release")
   ],
   targets: [
       .target(name: "App", dependencies: [.product(name: "SharedLibrary", package: "Shared")])
   ]
   ```

3. 依照[直接整合](#migrate-to-the-direct-integration)中所述，更新部署目標與 `OTHER_LDFLAGS` 建置設定。
4. 當專案中不再有任何地方使用 SKIE 時，即可移除 SKIE Swift package。在專案使用相容模式期間，你可以保留 KMP-NativeCoroutines 套件，稍後在完成相應清理之後再將其移除。

這兩種整合方式是獨立設定的，因此若同時保留兩者，在 `swiftPackageIntegration {}` 區塊中也必須重複設定針對各個相依項的 `configure()` 覆寫。

> 請將相依項指向建置類型的子目錄，而非輸出目錄本身。匯出任務會刪除該子目錄中無法識別的檔案，因此請勿在其中放置自己的任何內容，並將其排除於版本控制之外。所有 Apple 目標都必須匯出相同的模組集合。
>
{style="warning"}

## 準備 Kotlin API {id="prepare-the-kotlin-api"}

每個匯出的 Gradle 專案都可以在 Gradle 組建檔案中定義自己的 `export.swift {}` 區塊，以設定 `moduleName` 與 `rootPackage`。請利用這些設定來命名匯出的模組；否則 Swift export 會從 Gradle 座標衍生出冗長的模組名稱。

Swift export 會匯出所有匯出模組的 public 宣告，以及相依項中可從這些宣告存取到的部分。直接的 `api` 相依項會被完整匯出。對於諸如 `kotlinx.coroutines`、SQLDelight、Koin 和 `kotlinx.serialization` 等常用程式庫，完整匯出往往會導致組建失敗或速度極慢，因此請勿將它們作為 Swift 所取用模組的直接 `api` 相依項。建議先建立一個精簡的 umbrella 模組，僅公開面向應用程式的 API，並避免在公開簽章中暴露程式庫型別。

與 Objective-C interop 相同，Swift export 不會剔除 Swift 從未參照的宣告。龐大的 public API 表面會導致組建緩慢、產生大量程式碼以及混亂的 Swift API，因此縮減其體積非常值得：

* 將 Swift 從未呼叫的程式碼設為 `internal`：相依注入模組、HTTP 用戶端、repository 實作、mapper 以及工具擴充函式。
* 考慮在匯出的模組中啟用 `explicitApi()`，以確保每個 public 宣告都是經過深思熟慮的選擇，並具有明確的傳回型別。
* 考慮將第三方程式庫型別排除在 public 簽章之外。公開帶有頂層工廠函式的介面並將實作保持為 `internal`、使用 `internal` 建構函式，並在面向 Swift 的入口點傳回 `Unit` 或你自己的型別。
* 保持 umbrella 模組的精簡：常用程式庫優先使用 `implementation`，並公開你自己的介面、工廠函式、資料型別以及 `StateFlow` 或 `Flow` 屬性，而非程式庫型別。如果應用程式確實需要某個相依項型別，請在 Swift 中明確匯入該產生的相依項模組。
* 將僅在內部使用的相依項標記為 `implementation`，而非 `api`。如果它們的型別仍洩漏到匯出的 public API 中，可以使用 `xcodeIntegration { configure(libs.example, SwiftExportVisibility.HIDDEN) }` 來隱藏該相依項。隱藏的模組會被轉譯為淺層宣告，因此既不會破壞組建，也不會污染 Swift API。

> 匯出 Kotlin 模組中的可見度變更會影響所有取用該模組的平台。修改可見度後，除了 Apple 目標之外，請務必重新建置其他 Kotlin Multiplatform 目標（例如 Android 或 JVM）。
>
{style="note"}

### 在 Swift 中使用 Kotlin 類別 {id="use-kotlin-classes-from-swift"}

Kotlin 的 final 類別會產生為 Swift 的 final 類別；同時也支援 `open` 與 `abstract` 類別：它們會產生為 Swift 的 `open` 類別，並可在 Swift 中進行子類別化（subclassed）。實作 Kotlin 介面或繼承 Kotlin 類別的 Swift 類別，必須直接或透過產生的 Kotlin 類別繼承自 `KotlinBase`。由於產生的 `<Module>.swift` 檔案在匯入 `KotlinRuntime` 時未使用 `@_exported`，因此請在每個直接參照 `KotlinBase` 的 Swift 檔案中加入明確的 `import KotlinRuntime`。

請覆寫 Swift 需要自訂的每個 `open` Kotlin 成員。特別是，遺漏 abstract 成員的覆寫雖然能編譯成功，但在執行期可能會失敗，因此在驗證期間請務必測試每個 Swift 子類別。

### 調整不支援的建構 {id="adjust-unsupported-constructs"}

某些 Kotlin 建構無法良好轉譯，使用它們的宣告要麼在產生的 Swift 程式碼中遺失，要麼會導致組建中斷。請更新你的 Kotlin 程式碼：

| Kotlin 模式 | 問題 | 處理方式 |
|-----------------------------------------------------------------------------------------------------------------------------------|-----------------------------------------------------------------|---------------------------------------------------------------------------------------------------|
| `MutableList`、`MutableSet` 與 `MutableMap` 參數 | 不支援可變集合型別 | 使用唯讀的 `List`、`Set` 與 `Map` 參數 |
| 繼承自 `List`、`Set` 或 `Map` 的自訂型別 | 產生的 bridge 可編譯，但 Swift 無法具現化該型別 | 公開包裝型別，或使用唯讀集合超型別 |
| 以具體型別引數的泛型類別作為型別的參數（例如 `Box<String>`） | 該函式不會被匯出 | 採用上界（upper bound）或星號投影（star projection），或是引入非泛型包裝型別 |
| 面向 Swift 的 API 中的泛型類別、介面與 sealed 階層結構 | 型別引數會被抹除，導致 Swift 程式碼中充斥著轉換 | 公開在 Kotlin 中映射好的非泛型包裝函式/型別，例如 sealed 的 `ProfileState` 階層結構或 `ProfileRepository` 介面 |
| 預設引數值 | 不會被匯出 | 為 Swift 呼叫形式新增明確的多載或次要建構函式 |
| 帶有 `reified` 型別參數的 `inline fun` | 不會被匯出 | 新增帶有 `KClass` 參數的變體版本 |
| `protected` 成員 | 在 Swift（包括 Swift 子類別）中不可見 | 將它們改為 public，或新增 public 存取子 |
| 命名與 [NSObject](https://developer.apple.com/documentation/objectivec/nsobject-swift.class) 成員相同（例如 `hash` 或 `description`）的宣告 | 會從匯出中丟棄，因為 Swift 會將其解析為繼承自 `NSObject` 的成員（[KT-90497](https://youtrack.jetbrains.com/issue/KT-90497)） | 在 Kotlin 中將其重新命名，或使用 `@ObjCName(swiftName = "...")` |
| 命名與 Swift 和 SwiftUI 型別相同（例如 `Shape`、`Color` 或 `Result`）的宣告 | 在同時匯入 SwiftUI 或 Foundation 的 Swift 檔案中會產生歧義 | 在 Kotlin 中將其重新命名，或在 Swift 中使用模組名稱進行限定限定 |
| 非暫停函式擲出的例外 | 傳播至 Swift 時會終止應用程式 | 為函式標註 `@Throws` 註解 |

你也可以移除那些僅為 Objective-C interop 存在的變通做法：
* 僅為強制將型別納入產生的標頭而使用的 `@Throws` 函式。
* 僅為修復 Objective-C 名稱重整（name mangling）的 `@ObjCName` 註解。
* 僅為避免 `doInit` 前綴的重新命名。

`@HiddenFromObjC` 仍可用於在 Swift export 中隱藏宣告，而 `@ObjCName(swiftName = "...")` 仍可用於為其重新命名。

## 更新 Swift 程式碼 {id="update-the-swift-code"}

建置專案，接著逐一檔案解決編譯器錯誤。
先套用機械性的變更（例如匯入、檔案 facade 以及包裝型別），然後再處理語意上的變更（例如協同程式與 sealed 階層結構）。

### 名稱與命名空間 {id="names-and-namespaces"}

| Objective-C interop | Swift export |
|-----------------------------------------|-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| `import shared` | 取用 umbrella 模組宣告使用 `import Shared`。每個匯出的 Gradle 模組都有自己的 Swift 模組名稱，因此請匯入包含你所使用宣告的模組。在使用了 `KotlinBase` 的檔案中加入 `import KotlinRuntime`。產生的模組會匯入執行階段模組，但不會將其重新匯出至你的 Swift 檔案 |
| 適用於任何套件的 `Item` | 僅適用於 `rootPackage` 中的宣告使用 `Item`；否則使用 `packageName.Declaration` 或 `ExportedKotlinPackages.packageName.Declaration` |
| `PlatformKt.platformName()` | 根套件中使用 `platformName()`；其他套件中使用 `packageName.platformName()` |
| `UiStateSuccess` | 巢狀型別保持巢狀結構，改為 `UiState.Success` |
| `doInit()`、`doCopy()`、`doSomething()` | 原始的 Kotlin 名稱：`init()`、`copy()`、`something()` |
| `MyObject()` | `MyObject.shared` |
| `Foo.companion.bar` | `Foo.Companion.shared.bar` |

### 型別與函式 {id="types-and-functions"}

| Objective-C interop | Swift export |
|----------------------------------------------------------------|-------------------------------------------------------------------------|
| `KotlinInt(value: 1)`、`[KotlinInt]`、`KotlinBoolean(bool: b)` | `Int32(1)`、`[Int32]`、`b`。可選值依原樣傳遞，例如 `Int32?` |
| `KotlinUnit()`、`KotlinNothing` | `()`、`Never` |
| `NSString`、`NSNumber`、`NSArray` 與 `NSDictionary` 包裝函式/型別 | 原生 Swift 數值/型別 |
| `MyEnum.entryOne`、`.name`、`.ordinal`、`values()` | `MyEnum.ENTRY_ONE`（使用完全相同的 Kotlin 名稱）、`.description`、`.rawValue`、`allCases` |
| `Box<NSString>(value:)`、`Repository<User>` | 產生的 `Box(value:)` 與 `Repository` 型別是非泛型的，讀取被抹除的值時需要使用 `as!` 轉換 |
| 多載時使用 `f(param_: 2.0)` | 使用真實參數標籤 `f(param: 2.0 as Float)` |
| `a.plus(other: b)`、`a.get(index: i)` | `a + b`、`a[i]` |
| 適用於任何套件的 `receiver.extensionFunction()` | 根套件擴充使用 `receiver.extensionFunction()`；其他套件使用 `pkg.extensionFunction(receiver)` |
| `catch let error as NSError` | `catch let error as MyKotlinException`，因為 `kotlin.Throwable` 符合 `Swift.Error` |

### 協同程式 {id="coroutines"}

暫停函式不再具有 completion handler 變體版本。產生的 Swift export API 直接原生支援它們，無需第三方增強程式庫。如果你將 KMP-NativeCoroutines 保留在 Swift export 相容模式下，現有的 KMP-NativeCoroutines 呼叫點在遷移期間仍可正常運作。你可以逐步將它們遷移至直接形式：

```swift
// 變更前，使用 Objective-C completion handler
repository.loadItem(id: 1) { item, error in /* ... */ }

// 變更前，使用 KMP-NativeCoroutines
let item = try await asyncFunction(for: repository.loadItem(id: 1))

// 變更後
Task {
    do {
        let item = try await repository.loadItem(id: 1)
    } catch is CancellationError {
        // Swift task 已被取消，這也會同時取消協同程式
    } catch {
        print(error)
    }
}
```

Flow 會轉換為帶有型別元素的 `AsyncSequence` 執行個體，且 `StateFlow` 的目前值可透過 `value` 屬性取得。與暫停函式相同，可逐步將 KMP-NativeCoroutines 的 flow 呼叫點遷移至以下直接形式：

```swift
// 變更前，使用 Objective-C collector
try await repository.numbers().collect(collector: NumberCollector())

// 變更前，使用 SKIE
for await value in repository.numbers() { print(value) }

// 變更後
for try await value in repository.numbers().asAsyncSequence() { print(value) }

let current = viewModel.state.value
```

### Sealed 階層結構 {id="sealed-hierarchies"}

將長串的 `as?` 轉換以及 SKIE 的 `onEnum(of:)` 函式替換為 `sealedType()` 函式，該函式會傳回 Swift `enum` 並支援詳盡的（exhaustive）`switch` 陳述式：

```swift
// 變更前
if let success = state as? UiStateSuccess {
    // ...
} else if let error = state as? UiStateError {
    // ...
}

// 變更後
switch state.sealedType() {
    case .success(let success): print(success.value.items)
    case .error(let error): print(error.value.message)
    case .loading: break
}
```

請注意 `value` 屬性：每個 enum case 都會包裝對應的 Kotlin 執行個體。

泛型 sealed 介面沒有 `sealedType()` 函式。你可以選擇保留針對巢狀 Swift 名稱的轉換，或是從 Kotlin 公開非泛型階層結構。

## 驗證遷移 {id="verify-the-migration"}

完成遷移步驟後，請檢查各項功能是否如預期運作。有些問題只有在執行期才會顯現，因此單純編譯專案是不夠的。驗證遷移的步驟如下：

1. 透過 Xcode 或 `xcodebuild` 建置專案，並檢視有關永遠失敗或無效果之型別轉換的警告，因為這些警告通常預示著執行期當機。若使用 Swift package 整合，請先重新執行 `export<BuildType>SwiftPackage` 任務，以確保套件反映出最新的 Kotlin 程式碼。
2. 在模擬器中執行應用程式，並逐一測試所有接觸到 Kotlin 程式碼的畫面。特別留意未覆寫的 abstract 成員、失敗的 `as!` 轉換，以及未宣告的 Kotlin 例外。
3. 建置其他取用該框架的 Apple 目標，以及 Android 與 JVM 目標。Kotlin 程式碼中的可見度變更同樣會影響到它們。

### 疑難排解 {id="troubleshooting"}

| 問題 | 解決方案 |
|----------------------------------------------------------------------------------------|--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| `Task 'embedSwiftExportForXcode' not found` | 在該模組的 `export { swift {} }` 區塊中加入 `xcodeIntegration()`。 |
| 組建失敗，因為 `swiftExport {}` 與 `export { swift {} }` 區塊發生衝突 | 移除已棄用的 `swiftExport {}` 區塊。 |
| `Swift export needs IPHONEOS_DEPLOYMENT_TARGET to be 18.0 or newer` | 調高 Xcode 目標的部署目標版本。 |
| 兩個匯出的模組解析出相同的 Swift 模組名稱 | 使用 `configure(dependency) { moduleName = "..." }` 為其中之一重新命名。 |
| 在你自己模組中產生的 Kotlin bridge 編譯失敗 | 某個宣告使用了不受支援的建構。調整該 Kotlin 簽章或隱藏該宣告。歡迎向 [YouTrack](https://kotl.in/issue) 回報此類情況，以協助我們修復。 |
| 在某相依項產生的程式碼中組建失敗 | 使用 `configure(dependency, SwiftExportVisibility.HIDDEN)` 隱藏該相依項，並僅從你自己的模組公開 Swift 程式碼所需的包裝函式/型別。 |
| 產生的 Swift 程式碼中遺漏某個宣告，或被標記為不可用 | 根據[限制清單](native-swift-export-setup.md#current-limitations)檢查 Kotlin 簽章並進行調整。 |
| 模組的某個函式在執行期失敗並出現嚴重錯誤（fatal error） | 該宣告參照了來自隱藏相依項的型別。請將其替換為不暴露該型別的包裝型別。 |
| Swift export 背景工作程序（worker）記憶體不足 | 縮減匯出 API 的表面積，或使用 Gradle 屬性 `kotlin.native.swiftExportWorkerJvmArgs=-Xmx4g` 調高記憶體上限。預設 worker 堆積為 `-Xmx1g`。 |
| Swift package 匯出失敗，因為 Apple 目標匯出了不同的模組集合 | 統一所有 Apple 目標之間匯出的模組，因為 Swift package 只能擁有單一模組集合。 |

## 下一步 {id="what-s-next"}

* [為你的專案設定 Swift export](native-swift-export-setup.md)
* [了解 Kotlin 宣告如何對應至 Swift](native-swift-export-mappings.md)
* [與 Objective-C interop 對應進行比較](native-objc-interop.md#mappings)
* [進一步了解 Swift package 匯出設定](https://kotlinlang.org/docs/multiplatform/multiplatform-spm-export.html)
* [探索已設定 Swift export 的範例專案](https://github.com/Kotlin/swift-export-sample)