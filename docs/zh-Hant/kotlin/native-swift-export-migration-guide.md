[//]: # (title: 從 Objective-C 互通遷移至 Swift export)
<primary-label ref="beta"/>

過去，Kotlin 程式碼僅能透過 [Objective-C 框架](native-objc-interop.md)間接提供給 Swift 使用。
而 [Swift export](native-swift-export.md) 則會直接從你的 Kotlin 原始碼產生真正的 Swift API，因此中間不再存在 Objective-C 層。

本指南比較了這兩種方法，並說明如何將現有的 Kotlin Multiplatform 專案從 Objective-C 框架遷移至 Swift export：

1. [將 Gradle 組建](#update-the-gradle-configuration)從 `binaries.framework {}` 切換至 `export { swift {} }` 區塊。
2. [將 Xcode 專案](#update-the-xcode-project)切換至直接整合或 Swift 套件整合。
3. [準備匯出的 Kotlin API](#prepare-the-kotlin-api)，以控制 Swift export 公開哪些 public 宣告與相依性。
4. [重寫 Swift 程式碼](#update-the-swift-code)，因為幾乎每個 Kotlin 宣告在 Swift 中的對應方式都不同。

> 探索已設定好 Swift export 的[公開範例專案](https://github.com/Kotlin/swift-export-sample)。
>
> 你也可以使用我們[準備好的技能 (skill)](https://github.com/Kotlin/kotlin-agent-skills/blob/main/skills/kotlin-native-swift-export-migration/SKILL.md)，將遷移工作交給你選擇的 AI agent。請注意，AI 的處理結果並非完全可預測。
>
{style="tip"}

## 檢查系統需求 {id="check-the-requirements"}

Swift export 目前處於 [Beta](components-stability.md#stability-levels-explained) 階段，且具備比透過 Objective-C 互通更嚴格的需求。在開始遷移前，請確認滿足所有條件：

| 需求 | 詳細資訊 |
|---|---|
| Kotlin | 2.5.0 或更新版本。編譯器外掛程式與 KSP 處理器的版本必須與該 Kotlin 版本相容。較舊的版本使用的是已棄用的 `swiftExport {}` DSL。 |
| 建置工具 | Gradle 8.14 或更新版本，若你的專案包含 Android 目標，則需要 Android Gradle 外掛程式 8.8.2 或更新版本。 |
| 部署目標 | iOS 18.0、macOS 15.0、tvOS 18.0 或 watchOS 11.0 及更新版本。產生的並行支援依賴較新的 Apple 執行階段 API，若部署目標版本較低，組建將會失敗。 |
| Xcode | Xcode 16 或更新版本，並將 `ENABLE_USER_SCRIPT_SANDBOXING` 設定為 `NO`。 |
| Xcode 整合類型 | 不支援 [CocoaPods 整合](https://kotlinlang.org/docs/multiplatform/multiplatform-cocoapods-overview.html)。在遷移前，請先將專案改為 [Swift 套件整合](https://kotlinlang.org/docs/multiplatform/multiplatform-spm-export.html)或[直接整合](https://kotlinlang.org/docs/multiplatform/multiplatform-direct-integration.html)。 |

若你的專案目前無法滿足上述任一需求（例如應用程式必須支援較舊的 iOS 版本），請暫緩遷移，切勿只進行部分套用。

> Swift export 與 Objective-C 互通可以並存於同一個 Gradle 模組中，但請勿將兩者同時連結至同一個 Xcode 目標，因為這會嵌入兩個 Kotlin 執行階段。如果你的專案有多個 Apple 目標，請一次遷移一個。
>
{style="note"}

## 檢視目前的設定 {id="review-your-current-setup"}

在進行任何變更前，請先收集專案的以下資訊：

* Apple 應用程式所使用的 umbrella Kotlin 模組、框架的 `baseName`，以及在 `export()` 中列出的相依性。
* 連結該框架的 Xcode 專案與目標，連同其組建階段 (build phases) 與組建設定 (build settings)，以及它們使用的整合類型：直接整合、CocoaPods，或是透過自訂 XCFramework 設定產生的 Swift 套件。
* 參與 Objective-C 匯出的 Kotlin 相依性與編譯器外掛程式，特別是 [SKIE](https://skie.touchlab.co/) 與 KMP-NativeCoroutines。
* 專用於 Objective-C 互通的 Kotlin 註解：`@ObjCName`、`@HiddenFromObjC`、`@ShouldRefineInSwift` 和 `@Throws`，以及 KMP-NativeCoroutines 註解（例如 `@NativeCoroutines`）。
* 在 Swift 程式碼中使用的 Objective-C 慣用語：`FooKt.` 檔案外觀 (file facades)、`KotlinInt` 與其他包裝型別、`companion`、`doCopy()`、完成處理常式 (completion handlers)，以及像是 `onEnum(of:)` 的 SKIE 幫助程式。

在開始之前先建置一次專案，以確保後續發生的任何失敗都能明確歸因於遷移過程。

## 更新 Gradle 組態 {id="update-the-gradle-configuration"}

將 umbrella 模組中的框架宣告替換為 `kotlin {}` 擴充套件的 `export {}` 區塊：

<compare first-title="Before" second-title="After">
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
                    // 為此模組保留舊的框架名稱；匯出的相依項具有各自的 Swift 模組名稱
                    moduleName = "Shared"
                    // 從產生的 Swift 程式碼中移除套件前綴
                    rootPackage = "com.example.shared"
                    // 啟用此模組的 Xcode 整合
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
                    // 直接 api 相依項會被完全匯出
                    api(project(":models"))
                }
            }
        }
    </code-block>
</compare>

每個匯出的 Gradle 專案都會獲得自己的 Swift 模組。保留舊的框架名稱只會保留該模組宣告的匯入路徑。在多模組應用程式中，還必須將匯出相依項中宣告的匯入路徑更新為新的模組名稱。

重寫組建檔案時，請記住以下差異：

* Swift export 會建立自己的靜態程式庫，因此不再需要 `binaries.framework {}` 區塊。除非有其他使用者仍依賴 Objective-C 框架，否則請將其移除。`baseName`、`isStatic`、`export()`、`transitiveExport` 和 `linkerOpts` 選項對 Swift export 均無效果。
* 不再有 `export()` 清單。直接 `api` 相依項會完整匯出，而 `implementation` 與傳遞相依項則僅在從匯出的 public API 可到達的範圍內匯出。請在 `xcodeIntegration {}` 或 `swiftPackageIntegration {}` 區塊內使用 `configure()` 函式來覆寫相依項的選項，或使用 `SwiftExportVisibility.HIDDEN` 將其排除。
* umbrella 模組必須宣告其使用的整合方式。`xcodeIntegration()` 會為直接整合註冊 `embedSwiftExportForXcode` 任務，而 `swiftPackageIntegration()` 則會為 Swift 套件整合註冊 `export<BuildType>SwiftPackage` 任務。若未宣告其中之一，就不會註冊任何整合任務。若不同的取用端需要不同的產出物，你可以兩者都宣告。
* 切勿將 `export { swift {} }` 區塊與已棄用的 `swiftExport {}` 區塊混用，這會導致組建錯誤。`rootPackage` 對應舊 DSL 中使用的 `flattenPackage`。
* 編譯器引數屬於常規的 `compilerOptions {}` 區塊。不需要 `-Xexport-kdoc` 引數，因為 KDoc 註解預設會被匯出。

### 移除與 Objective-C 相關的工具 {id="remove-the-tooling-related-to-objective-c"}

大多數用於解決 Objective-C 互通限制的工具，在 Swift export 中都有對應的替代方案：

<deflist type="medium">
    <def title="CocoaPods 外掛程式">
        <p>移除 <code>kotlin("native.cocoapods")</code> 外掛程式與 <code>cocoapods {}</code> 區塊，並從 <code>Podfile</code> 中移除該 pod。Swift export 不支援 CocoaPods，因此在遷移之前，請先將專案改為本機 Swift 套件作為獨立步驟，然後使用 Swift 套件整合。</p>
    </def>
    <def title="SKIE">
        <p>移除外掛程式與 <code>skie {}</code> 區塊。Swift export 原生涵蓋主要的 SKIE 功能：密封階層結構會透過 <code>sealedType()</code> 函式轉換為 Swift <code>enum</code> 型別，掛起函式會轉換為 <code>async</code> 函式，而 flow 則會轉換為 <code>AsyncSequence</code>。</p>
    </def>
    <def title="KMP-NativeCoroutines">
        <p>在遷移期間，將 Gradle 外掛程式、KSP 處理器及其註解保持在 Swift export 相容模式。這能讓現有的 Swift 呼叫點繼續運作，並產生更小的 diff。稍後當呼叫點直接使用產生的 Swift export API 時，你便可以將其清理移除。</p>
    </def>
    <def title="XCFramework 與 Swift 套件發佈">
        <p>將自訂的 XCFramework 發佈機制、KMMBridge 或 <code>multiplatform-swiftpackage</code> 外掛程式替換為 <code>swift {}</code> 區塊中的 <code>swiftPackageIntegration()</code> 函式，這是內建的 Swift 套件整合功能。</p>
    </def>
    <def title="殘留的 Gradle 屬性">
        <p>移除像是 <code>kotlin.native.cocoapods.&#42;</code> 以及 SKIE 專屬的屬性。</p>
    </def>
</deflist>

當相依性關係圖中包含 `kotlinx.coroutines` 時，Swift export 中的協同程式支援會自動啟用。

## 更新 Xcode 專案 {id="update-the-xcode-project"}

Swift export 支援兩種整合類型，Xcode 的變更取決於你選擇的類型：

* [直接整合](#migrate-to-the-direct-integration)會保留一個 **Run Script** 組建階段，在每次組建時呼叫 Gradle。
* [Swift 套件整合](#migrate-to-the-swift-package-integration)會產生一個本機 Swift 套件，讓 Xcode 專案以套件相依性形式取用。

請根據你的 Xcode 專案目前取用 Kotlin 程式碼的方式來選擇 Swift export 整合類型：

<deflist type="medium">
    <def title="直接整合">
        <p>繼續使用直接整合。這是與你目前設定最接近的對等方案，因此遷移只會影響 Run Script 階段與組建設定。</p>
    </def>
    <def title="CocoaPods">
        <p>CocoaPods 已被棄用，且 Swift export 不支援。首先，請將專案從 CocoaPods 遷移至本機 Swift 套件，然後再遷移至 Swift export。請勿同時進行這兩項操作：每個步驟修改的是專案的不同部分。</p>
        <p>遷移完成後，從 <code>Podfile</code> 中移除該 pod。</p>
    </def>
    <def title="XCFramework">
        <p>首先，將你的 XCFramework 包裝進 Swift 套件中以建立遠端整合，然後再切換至 Swift export。你也可以同時進行這兩項操作，因為 Swift export 內建的 Swift 套件產生功能可以直接取代自訂的打包流程。</p>
        <p>遷移完成後，從 Xcode 專案中移除自訂的 XCFramework 相依性。</p>
    </def>
</deflist>

### 遷移至直接整合 {id="migrate-to-the-direct-integration"}

針對每個連結了 Kotlin 框架的應用程式或擴充套件目標：

1. 在 **Build Phases** 索引標籤上，將 **Run Script** 階段中的 `embedAndSignAppleFrameworkForXcode` 任務替換為 `embedSwiftExportForXcode` 任務：

   ```bash
   cd "$SRCROOT/.."
   ./gradlew :shared:embedSwiftExportForXcode
   ```

   該階段仍必須在 **Compile Sources** 階段之前執行。
2. 更新 `Debug` 與 `Release` 組建組態中的組建設定：

   | 設定 | 值 |
   |---|---|
   | `IPHONEOS_DEPLOYMENT_TARGET` | `18.0` 或更新版本。對於其他平台，請使用對應的設定：macOS 為 `15.0`，tvOS 為 `18.0`，watchOS 為 `11.0`。同時也需調高本機 `Package.swift` 檔案中的 `platforms` 選項。 |
   | `ENABLE_USER_SCRIPT_SANDBOXING` | `NO` |
   | `OTHER_LDFLAGS` | 移除 `-framework <baseName>` 旗標。產生的程式庫會自動連結 (autolinked)。僅在連結失敗時新增系統程式庫，例如 `-lsqlite3`。 |
   | `FRAMEWORK_SEARCH_PATHS` | 移除指向 Kotlin 模組的 `build/xcode-frameworks` 目錄路徑。 |

3. 一旦專案中不再有任何程式碼使用 SKIE Swift 套件，即可將其移除。當專案仍在使用 KMP-NativeCoroutines 的 Swift export 相容模式時，你可以保留該套件，並在稍後完成相應的清理後再行移除。

組建輸出產物會存放在 `BUILT_PRODUCTS_DIR` 目錄中：包含 `lib<Module>.a` 靜態程式庫、每個匯出模組各一個 `.swiftmodule` 檔案，以及 `KotlinRuntime`、`KotlinRuntimeSupport` 和 `KotlinCoroutineSupport` 模組。

> 在直接整合模式下，只有在 Xcode 環境變數可用時才會註冊 Swift export 任務。請透過 Xcode 或 `xcodebuild` 來建置專案，而非直接叫用 Gradle。
>
{style="note"}

### 遷移至 Swift 套件整合 {id="migrate-to-the-swift-package-integration"}

Swift export 可以產生本機 Swift 套件，而不需要依賴組建階段。
在 `swift {}` 區塊中新增 `swiftPackageIntegration()` 呼叫：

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

1. 使用符合你所需組建類型的匯出任務來產生套件：

   ```bash
   ./gradlew :shared:exportReleaseSwiftPackage
   ```

   與直接整合不同，此任務不需要 Xcode 環境，因此你可以從命令列或 CI 執行。在 Kotlin 程式碼每次變更後請重新執行此任務。
2. 在 Xcode 中，移除 **Run Script** 階段以及 pod 或 XCFramework 相依性，然後依序選取 **File** | **Add Package Dependencies** | **Add Local**，並選擇輸出目錄中對應組建類型的子目錄（例如 `SwiftPackage/Debug`）。將 `<Module>Library` 產物連結至應用程式目標。

   如果應用程式已經擁有 `Package.swift` 清單檔，請改為在該檔案中宣告相依性：

   ```swift
   dependencies: [
       .package(name: "Shared", path: "../shared/SwiftPackage/Release")
   ],
   targets: [
       .target(name: "App", dependencies: [.product(name: "SharedLibrary", package: "Shared")])
   ]
   ```

3. 依照[直接整合](#migrate-to-the-direct-integration)中所述，更新部署目標與 `OTHER_LDFLAGS` 組建設定。
4. 一旦專案中不再有任何程式碼使用 SKIE Swift 套件，即可將其移除。當專案仍在使用 KMP-NativeCoroutines 的 Swift export 相容模式時，你可以保留該套件，並在稍後完成相應的清理後再行移除。

這兩種整合方式是獨立設定的，因此若你兩者都保留，請在 `swiftPackageIntegration {}` 區塊中重複針對個別相依項進行 `configure()` 覆寫設定。

> 將相依性指向特定組建類型的子目錄，而不是指向輸出目錄本身。匯出任務會刪除該子目錄中未知的檔案，因此請勿在其中放置你自己的檔案，並應將其排除於版本控制之外。所有的 Apple 目標必須匯出相同的模組集合。
>
{style="warning"}

## 準備 Kotlin API {id="prepare-the-kotlin-api"}

每個匯出的 Gradle 專案都可以在 Gradle 組建檔案中定義自己的 `export.swift {}` 區塊來設定 `moduleName` 與 `rootPackage`。請利用這些設定為匯出的模組命名；否則 Swift export 會根據 Gradle 座標推導出冗長的模組名稱。

Swift export 會匯出該模組的所有 public 宣告，以及相依項中可從這些宣告到達的部分。直接 `api` 相依項會被完整匯出。對於常見的程式庫（例如 `kotlinx.coroutines`、SQLDelight、Koin 和 `kotlinx.serialization`），完整匯出通常會導致建置失敗或非常緩慢，因此請勿將它們設為 Swift 所取用模組的直接 `api` 相依項。建議從一個精簡的 umbrella 模組開始，僅公開面向應用程式的 API，並避免在 public 簽章中出現程式庫型別。

與 Objective-C 互通類似，Swift export 不會自動修剪 Swift 從未引用的宣告。過大的 public API 表面積會導致組建變慢、產生大量程式碼以及混亂的 Swift API，因此縮小其規模是非常值得的：

* 將 Swift 從不呼叫的程式碼改為 `internal`：相依性注入模組、HTTP 用戶端、Repository 實作、Mapper 與公用擴充函式。
* 考慮在匯出的模組中啟用 `explicitApi()`，以確保每個 public 宣告都是深思熟慮的選擇，並且具有明確的傳回型別。
* 考慮將第三方程式庫型別排除在 public 簽章之外。公開帶有頂層工廠函式的介面並將實作保持為 `internal`、使用 `internal` 建構函式，以及從面向 Swift 的進入點傳回 `Unit` 或你自己的型別。
* 保持 umbrella 模組輕量：對常見程式庫優先使用 `implementation`，並公開你自己的介面、工廠函式、資料型別與 `StateFlow` 或 `Flow` 屬性，而不是程式庫型別。若應用程式需要相依項中的型別，請在 Swift 中明確匯入該產生的相依性模組。
* 將僅在內部使用的相依項標記為 `implementation`，而非 `api`。如果其型別仍洩漏到匯出的 public API 中，可使用 `xcodeIntegration { configure(libs.example, SwiftExportVisibility.HIDDEN) }` 隱藏該相依項。隱藏的模組會被轉譯為淺層宣告，因此既不會中斷組建，也不會污染 Swift API。

> 匯出的 Kotlin 模組中的可見度變更會影響所有取用該模組的平台。變更可見度後，請重新建置其他 Kotlin Multiplatform 目標（例如 Android 或 JVM）以及 Apple 目標。
>
{style="note"}

### 從 Swift 使用 Kotlin 類別 {id="use-kotlin-classes-from-swift"}

Kotlin 的 `final` 類別會產生為 Swift 的 `final` 類別；同時也支援 `open` 與 `abstract` 類別：它們會產生為 Swift 的 `open` 類別，並可在 Swift 中進行子類別化。實作 Kotlin 介面或繼承 Kotlin 類別的 Swift 類別必須直接或透過產生的 Kotlin 類別繼承自 `KotlinBase`。由於產生的 `<Module>.swift` 檔案在匯入 `KotlinRuntime` 時未使用 `@_exported`，因此請在每個直接參照 `KotlinBase` 的 Swift 檔案中明確加上 `import KotlinRuntime`。

請覆寫所有 Swift 需要自訂的 `open` Kotlin 成員。特別需要注意的是，遺漏抽象成員的覆寫可能可以順利編譯，但在執行階段會發生崩潰，因此在驗證時請徹底測試每個 Swift 子類別。

### 調整不支援的建構 {id="adjust-unsupported-constructs"}

某些 Kotlin 建構無法良好轉譯，使用它們的宣告要麼會從產生的 Swift 程式碼中遺失，要麼會導致組建中斷。請更新你的 Kotlin 程式碼：

| Kotlin 模式 | 問題 | 處理方式 |
|---|---|---|
| `MutableList`、`MutableSet` 和 `MutableMap` 參數 | 不支援可變集合型別 | 使用唯讀的 `List`、`Set` 和 `Map` 參數 |
| 繼承自 `List`、`Set` 或 `Map` 的自訂型別 | 產生的橋接程式碼可以編譯，但 Swift 無法具現化該型別 | 公開包裝型別或使用唯讀集合超型別 |
| 參數型別為帶有具體型別引數的泛型類別，例如 `Box<String>` | 該函式不會被匯出 | 使用上限型別 (upper bound) 或星號投影 (star projection)，或引入非泛型包裝型別 |
| 面向 Swift 的 API 中包含泛型類別、介面與密封階層結構 | 型別引數會被型別抹除，導致 Swift 程式碼充斥著型別轉換 | 公開在 Kotlin 中映射好的非泛型包裝函式，例如密封的 `ProfileState` 階層結構或 `ProfileRepository` 介面 |
| 參數預設值 | 不會被匯出 | 為 Swift 呼叫形式新增明確的多載或次建構函式 |
| 帶有 `reified` 型別參數的 `inline fun` | 不會被匯出 | 新增帶有 `KClass` 參數的變體 |
| `protected` 成員 | 在 Swift 中不可見（包含 Swift 子類別） | 將其改為 public 或新增 public 存取子 |
| 名稱與 [NSObject](https://developer.apple.com/documentation/objectivec/nsobject-swift.class) 成員相同的宣告，例如 `hash` 或 `description` | 會從匯出中丟棄，因為 Swift 會將其解析為繼承的 `NSObject` 成員（[KT-90497](https://youtrack.jetbrains.com/issue/KT-90497)） | 在 Kotlin 中重新命名，或使用 `@ObjCName(swiftName = "...")` |
| 名稱與 Swift 及 SwiftUI 型別相同的宣告，例如 `Shape`、`Color` 或 `Result` | 在同時匯入 SwiftUI 或 Foundation 的 Swift 檔案中會產生歧義 | 在 Kotlin 中重新命名，或在 Swift 中加上模組名稱作為限定詞 |
| 從非掛起函式擲出的例外狀況 | 傳遞至 Swift 時會終止應用程式 | 使用 `@Throws` 為該函式加上註解 |

你也可以移除過去純粹為了 Objective-C 互通而存在的臨時解決方案：
* 僅為了將型別強制加入產生標頭檔中的 `@Throws` 函式。
* 僅用於修正 Objective-C 名稱重整 (mangling) 的 `@ObjCName` 註解。
* 為了避免 `doInit` 前綴而進行的重新命名。

`@HiddenFromObjC` 依然可以在 Swift export 中隱藏宣告，而 `@ObjCName(swiftName = "...")` 也依然可以對它們進行重新命名。

## 更新 Swift 程式碼 {id="update-the-swift-code"}

建置專案，然後逐一檔案處理編譯器錯誤。
先套用機械性的變更（例如匯入路徑、檔案外觀以及包裝型別），然後再處理語意上的變更（例如協同程式與密封階層結構）。

### 名稱與命名空間 {id="names-and-namespaces"}

| Objective-C 互通 | Swift export |
|---|---|
| `import shared` | 對於來自 umbrella 模組的宣告使用 `import Shared`。每個匯出的 Gradle 模組都有自己的 Swift 模組名稱，因此請匯入擁有你所使用宣告的模組。在使用了 `KotlinBase` 的檔案中新增 `import KotlinRuntime`。產生的模組會匯入執行階段模組，但不會重新匯出 (re-export) 至你的 Swift 檔案 |
| 適用於任何套件的 `Item` | 僅適用於 `rootPackage` 中的宣告為 `Item`；否則為 `packageName.Declaration` 或 `ExportedKotlinPackages.packageName.Declaration` |
| `PlatformKt.platformName()` | 位於根套件中為 `platformName()`，否則為 `packageName.platformName()` |
| `UiStateSuccess` | `UiState.Success`，巢狀型別會保持巢狀 |
| `doInit()`, `doCopy()`, `doSomething()` | 原始 Kotlin 名稱：`init()`, `copy()`, `something()` |
| `MyObject()` | `MyObject.shared` |
| `Foo.companion.bar` | `Foo.Companion.shared.bar` |

### 型別與函式 {id="types-and-functions"}

| Objective-C 互通 | Swift export |
|---|---|
| `KotlinInt(value: 1)`, `[KotlinInt]`, `KotlinBoolean(bool: b)` | `Int32(1)`, `[Int32]`, `b`。可選值會原樣傳遞，例如作為 `Int32?` |
| `KotlinUnit()`, `KotlinNothing` | `()`, `Never` |
| `NSString`、`NSNumber`、`NSArray` 和 `NSDictionary` 包裝函式 | 純 Swift 值 |
| `MyEnum.entryOne`, `.name`, `.ordinal`, `values()` | `MyEnum.ENTRY_ONE`（使用完全相同的 Kotlin 名稱）, `.description`, `.rawValue`, `allCases` |
| `Box<NSString>(value:)`, `Repository<User>` | 產生的 `Box(value:)` 與 `Repository` 型別為非泛型，讀取被抹除的值時需使用 `as!` 轉換 |
| 多載的 `f(param_: 2.0)` | 使用真實參數標籤的 `f(param: 2.0 as Float)` |
| `a.plus(other: b)`, `a.get(index: i)` | `a + b`, `a[i]` |
| 適用於任何套件的 `receiver.extensionFunction()` | 根套件擴充為 `receiver.extensionFunction()`，否則為 `pkg.extensionFunction(receiver)` |
| `catch let error as NSError` | `catch let error as MyKotlinException`，因為 `kotlin.Throwable` 符合 `Swift.Error` |

### 協同程式 {id="coroutines"}

掛起函式不再具備完成處理常式 (completion handler) 變體。產生的 Swift export API 直接支援它們，無需第三方增強套件。如果你讓 KMP-NativeCoroutines 維持在 Swift export 相容模式，現有的 KMP-NativeCoroutines 呼叫點在遷移期間仍可繼續運作。你可以逐步將它們遷移至直接形式：

```swift
// 過去，使用 Objective-C 完成處理常式
repository.loadItem(id: 1) { item, error in /* ... */ }

// 過去，使用 KMP-NativeCoroutines
let item = try await asyncFunction(for: repository.loadItem(id: 1))

// 現在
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

Flow 會轉換為帶有具型別元素的 `AsyncSequence` 執行個體，而 `StateFlow` 的當前值可透過 `value` 屬性取得。與掛起函式一樣，你可以逐步將 KMP-NativeCoroutines flow 呼叫點遷移至這些直接形式：

```swift
// 過去，使用 Objective-C collector
try await repository.numbers().collect(collector: NumberCollector())

// 過去，使用 SKIE
for await value in repository.numbers() { print(value) }

// 現在
for try await value in repository.numbers().asAsyncSequence() { print(value) }

let current = viewModel.state.value
```

### 密封階層結構 {id="sealed-hierarchies"}

將一連串的 `as?` 轉換與 SKIE 的 `onEnum(of:)` 函式替換為 `sealedType()` 函式，該函式會傳回 Swift `enum` 並支援窮舉型 `switch` 陳述式：

```swift
// 過去
if let success = state as? UiStateSuccess {
    // ...
} else if let error = state as? UiStateError {
    // ...
}

// 現在
switch state.sealedType() {
    case .success(let success): print(success.value.items)
    case .error(let error): print(error.value.message)
    case .loading: break
}
```

請注意 `value` 屬性：每個 enum case 都包裝了對應的 Kotlin 執行個體。

泛型密封介面不具備 `sealedType()` 函式。你可以保留針對巢狀 Swift 名稱進行的轉換，或者從 Kotlin 公開非泛型階層結構。

## 驗證遷移結果 {id="verify-the-migration"}

完成遷移步驟後，請檢查所有功能是否如預期運作。有些問題只會在執行階段顯現，因此單純編譯專案是不夠的。若要驗證遷移結果：

1. 透過 Xcode 或 `xcodebuild` 建置專案，並檢視關於「永遠失敗」或「沒有效果」的轉換警告，因為它們通常預示著執行階段崩潰。若使用 Swift 套件整合，請先重新執行 `export<BuildType>SwiftPackage` 任務，以確保套件能反映最新的 Kotlin 程式碼。
2. 在模擬器中執行應用程式，並逐一瀏覽所有涉及 Kotlin 程式碼的畫面。留意是否有未覆寫的抽象成員、失敗的 `as!` 轉換以及未宣告的 Kotlin 例外狀況。
3. 建置使用該框架的其他 Apple 目標，以及 Android 與 JVM 目標。Kotlin 程式碼中的可見度變更也會影響它們。

### 疑難排解 {id="troubleshooting"}

| 問題 | 解決方案 |
|---|---|
| `Task 'embedSwiftExportForXcode' not found` | 在該模組的 `export { swift {} }` 區塊中新增 `xcodeIntegration()`。 |
| 組建失敗，原因是 `swiftExport {}` 與 `export { swift {} }` 區塊衝突 | 移除已棄用的 `swiftExport {}` 區塊。 |
| `Swift export needs IPHONEOS_DEPLOYMENT_TARGET to be 18.0 or newer` | 調高 Xcode 目標的部署目標版本。 |
| 兩個匯出的模組解析出相同的 Swift 模組名稱 | 使用 `configure(dependency) { moduleName = "..." }` 為其中一個重新命名。 |
| 在你自己模組中編譯產生的 Kotlin 橋接程式碼時失敗 | 某個宣告使用了不受支援的建構。請調整 Kotlin 簽章或隱藏該宣告。歡迎將此類情況回報至 [YouTrack](https://kotl.in/issue) 以協助我們修復。 |
| 在相依項產生的程式碼內部組建失敗 | 使用 `configure(dependency, SwiftExportVisibility.HIDDEN)` 隱藏該相依項，並僅從你自己的模組中公開 Swift 程式碼所需的包裝函式。 |
| 某個宣告從產生的 Swift 程式碼中遺失，或被標記為無法使用 | 根據[限制清單](native-swift-export-setup.md#current-limitations)檢查該 Kotlin 簽章並進行調整。 |
| 你模組中的某個函式在執行階段失敗並出現致命錯誤 (fatal error) | 該宣告參照了來自已隱藏相依項的型別。請將其替換為不公開該型別的包裝函式。 |
| Swift export 背景工作程序記憶體不足 | 縮小匯出的 API 表面積，或使用 Gradle 屬性 `kotlin.native.swiftExportWorkerJvmArgs=-Xmx4g` 調高記憶體限制。預設的背景工作程序堆積為 `-Xmx1g`。 |
| Swift 套件匯出失敗，因為 Apple 目標匯出了不同的模組集合 | 統整所有 Apple 目標匯出的模組，因為 Swift 套件只能具備單一的模組集合。 |

## 後續步驟 {id="what-s-next"}

* [為你的專案設定 Swift export](native-swift-export-setup.md)
* [了解 Kotlin 宣告如何對應至 Swift](native-swift-export-mappings.md)
* [與 Objective-C 互通對應規則進行比較](native-objc-interop.md#mappings)
* [進一步了解 Swift 套件匯出設定](https://kotlinlang.org/docs/multiplatform/multiplatform-spm-export.html)
* [探索已設定好 Swift export 的範例專案](https://github.com/Kotlin/swift-export-sample)