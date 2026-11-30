[//]: # (title: 將 Swift 套件新增為 KMP 模組的相依性)
<primary-label ref="alpha"/>

<tldr>
   <p>Swift Package Manager (SwiftPM) 扮演與 CocoaPods 相同的角色：
   它能讓您清楚透明地編排 iOS 應用程式的原生 iOS 相依性。</p>
   <p>在此您可以了解如何在 KMP 專案中設定 SwiftPM 相依性，
   以及在必要時如何將您的 KMP 設定從 CocoaPods 遷移至 SwiftPM。</p>
</tldr>

> 此功能處於 [Alpha](https://kotlinlang.org/docs/components-stability.html#stability-levels-explained) 階段。
> 請在專門的 Kotlin Slack 頻道中分享您遇到的任何問題或回饋：[#kmp-swift-package-manager](https://kotlinlang.slack.com/archives/C09TW68099C)
>
{style="note"}

具備 SwiftPM 匯入整合功能的 Kotlin Gradle 外掛程式，可讓您從為 Apple 目標宣告的 SwiftPM 相依性中，匯入來自 Objective-C 和 Swift 程式碼的 Objective-C API。

對於傳遞相依性（相依於使用 SwiftPM 匯入之專案的專案），Kotlin Gradle 外掛程式會自動提供來自 SwiftPM 相依性所需的機器碼。
例如，在執行 Kotlin/Native 測試或連結 framework 時，您不需要進行任何額外的設定。

> 目前尚不支援將使用 SwiftPM 匯入的 KMP 模組本身作為 Swift 套件[匯出](multiplatform-spm-export.md)，且該操作可能無法正常運作。
> 請參閱此 [YouTrack 問題](https://youtrack.jetbrains.com/issue/KT-84420)以取得更多詳細資訊，並歡迎向我們說明您的使用案例。
>
{style="note"}

若要設定您的專案：

1. [設定您的開發環境](#set-the-kotlin-multiplatform-gradle-plugin-version)
2. [在您的 KMP 模組中新增並使用 SwiftPM 相依性](#add-and-use-swiftpm-dependencies)

## 設定 Kotlin Multiplatform Gradle 外掛程式版本 {id="set-the-kotlin-multiplatform-gradle-plugin-version"}

若要試用 SwiftPM 匯入功能，請確保您使用的是 **%kotlinEapVersion%** 版本的 Kotlin Multiplatform Gradle 外掛程式。
`gradle/libs.versions.toml` 檔案的範例如下：

```toml
[versions]
kotlin = "%kotlinEapVersion%"

[plugins]
kotlin-multiplatform = { id = "org.jetbrains.kotlin.multiplatform", version.ref = "kotlin" }
```

## 新增並使用 SwiftPM 相依性 {id="add-and-use-swiftpm-dependencies"}

> 如需實際運作的範例，請參閱我們的範例專案：
> 
> * [SwiftUI 與 Firebase 範例應用程式](https://github.com/Kotlin/kmp-with-swiftpm-firebase-sample)，`master` 分支使用 SwiftPM，`cocoapods` 分支使用 CocoaPods。
> * [Compose Multiplatform iOS 範例應用程式](https://github.com/Kotlin/kmp-with-cocoapods-compose-sample/tree/spm_import)，`master` 分支使用 CocoaPods，`spm_import` 分支使用 SwiftPM。
>
{type="tip"}

### 設定組建 {id="configure-the-build"}

可以在宣告 Apple 目標的 `build.gradle.kts` 檔案中的 `swiftPMDependencies {}` 區塊內新增特定的 SwiftPM 相依性。
以 Firebase 為例：

```kotlin
kotlin {
    iosArm64()
    iosSimulatorArm64()

    swiftPMDependencies {
        // 將 FirebaseAnalytics 匯入到您的 Kotlin 程式碼中
        swiftPackage(
            url = url("https://github.com/firebase/firebase-ios-sdk.git"),
            version = from("12.5.0"),
            products = listOf(product("FirebaseAnalytics")),
        )
        // swift-protobuf 是 Firebase 的傳遞相依性，
        // 因此只有在您想使用特定版本時，
        // 才需要包含它
        swiftPackage(
            url = url("https://github.com/apple/swift-protobuf.git"),
            version = exact("1.32.0"),
            products = listOf(),
        )
    }
}
```

SwiftPM 整合是以匯入 Clang 模組為基礎。
根據預設，匯入機制會自動搜尋所指定 Swift 套件中的 Clang 模組，並讓所有可用的模組可被 Kotlin 程式碼存取——這類似於 API 可見性在 Swift 和 Objective-C 中的運作方式。
<!-- TODO link to where it is explained? -->

若要停用預設行為和自動模組探索，請將 `discoverClangModulesImplicitly` 設定為 `false`。
當模組探索停用時，SwiftPM 匯入會將 product 名稱作為 Clang 模組名稱使用。

若要匯入名稱與 product 名稱不同的 Clang 模組，請使用 `importedClangModules` 參數，例如：

```kotlin
kotlin {
    swiftPMDependencies {
        // 若 'discoverClangModulesImplicitly' 設定為 'true'，
        // 下方的 'importedClangModules' 參數將會被忽略
        discoverClangModulesImplicitly = false

        // 匯入的套件、其 product 以及 Clang 模組
        swiftPackage(
            url = url("https://github.com/firebase/firebase-ios-sdk.git"),
            version = from("12.5.0"),
            products = listOf(
                product("FirebaseAnalytics"),
                product("FirebaseFirestore")
            ),
            importedClangModules = listOf(
                "FirebaseAnalytics", 
                // FirebaseFirestore 的 Objective-C API 位於
                // 'FirebaseFirestoreInternal' Clang 模組中
                "FirebaseFirestoreInternal"
            ),
        )
    }
}
```

### 設定平台條件約束 {id="set-platform-constraints"}

某些 SwiftPM 相依性可能無法針對建置指令碼中的所有目標進行編譯或提供有效的 API。
例如，Google Maps SDK 目前僅支援 iOS 目標。

如果您的專案僅以 iOS 為目標，則不需要明確宣告平台。
但只要您新增了另一個目標（例如 macOS），就需要為每個相依性指定平台條件約束。

為了確保相依性僅套用於相關的編譯，請在 `product` 規格的 `platforms` 參數中指定正確的目標：

```kotlin
kotlin {
    iosArm64()
    iosSimulatorArm64()
    macosArm64()

    swiftPMDependencies {
        swiftPackage(
            url = url("https://github.com/googlemaps/ios-maps-sdk.git"),
            version = exact("10.3.0"),
            products = listOf(
                product(
                    "GoogleMaps", 
                    platforms = setOf(
                        // `GoogleMaps` 套件將僅對 iOS 編譯可見
                        iOS()
                    )
                )
            )
        ) 
    }
}
```

### 執行 SwiftPM 整合任務 {id="run-the-swiftpm-integration-task"}

SwiftPM 匯入工具會產生一個中介套件，以追蹤目前 SwiftPM 相依性的清單。
當您第一次在專案中新增 SwiftPM 相依性時，需要將您的 Xcode 專案與產生的套件連結。

為此，請在您的專案目錄中使用以下指令執行特殊的 Gradle 任務：

```shell
XCODEPROJ_PATH='/path/to/project/iosApp/iosApp.xcodeproj' ./gradlew :kotlin-library:integrateLinkagePackage
```

該指令將產生 SwiftPM 套件，並在 Xcode 專案中執行必要的變更。
請務必將產生的套件以及更新後的 Xcode 專案提交至您的存儲庫。

完成初始整合後，每當您變更 SwiftPM 相依性組合或其版本時，合成套件都會自動更新。

### 使用匯入的 API {id="use-imported-apis"}

匯入的 Objective-C API 包含在以 `swiftPMImport` 前綴開頭，並以專案的 Gradle 名稱及其 group 結尾的命名空間中。

例如，Kotlin 建置指令碼如下指定 group 名稱：

```kotlin
// subproject/build.gradle.kts
group = "groupName"
```

在此，`groupName` 是專案的 Gradle group 名稱，而 `subproject` 是專案名稱。
現在您可以在該模組的 `iosMain` 原始碼集中匯入 Firebase API，例如：

```kotlin
// subproject/src/iosMain/kotlin/useFirebaseAnalytics.kt
import swiftPMImport.groupName.subproject.FIRAnalytics
import swiftPMImport.groupName.subproject.FIRApp
```

## 產生的 `Package.resolved` 檔案 {id="generated-package-resolved-files"}

為了讓相依於 Swift 套件的組建更加穩定，SwiftPM 匯入工具引入了利用 `Package.resolved` 檔案的鎖定機制。這些檔案是在初始套件解析期間為每個子專案產生的。

根據預設，這些檔案會合併為單一 `Package.resolved` 檔案，放置在 `.swiftpm-locks/default/swiftImport` 目錄內的合成套件中。
隨後將使用此共用的鎖定檔案來建置專案，確保所有子專案都使用相同版本的 Swift 套件。
您可以透過[將子專案分組或將其從同步中排除](#customize-aggregation-of-swift-package-versions)來自訂鎖定檔案的合併行為。

您應將鎖定檔案提交至您的存儲庫，以確保所有組建使用相同的相依性。
為了簡化檔案管理，您可以將整個 `.swiftpm-locks` 目錄提交至存儲庫。
雖然只有 `Package.resolved` 檔案對相依性同步至關重要，但保留整個目錄可以加快首次建置期間的解析速度。

當您在建置指令碼中變更 SwiftPM 相依性的組合或版本時，鎖定檔案會自動更新。
您也可以[手動強制更新鎖定檔案](#force-an-update-of-the-lock-file)。

### 自訂 Swift 套件版本聚合 {id="customize-aggregation-of-swift-package-versions"}

除了對所有子專案使用 `default` 群組之外，您還可以定義自訂群組，為每個群組產生單獨的 `Package.resolved` 鎖定檔案。

合併行為由 `swiftDependencies {}` 區塊中的 `packageResolvedSynchronization` 選項控制：

```kotlin
kotlin {
    swiftDependencies {
        // 當未為 `packageResolvedSynchronization` 設定值時，
        // 子專案將指派一個預設群組識別碼，
        // 效果如同設定如下：
        // packageResolvedSynchronization = identifier("default")
    }
}
```

若要自訂合併行為，請為每個子專案指派非預設的群組識別碼。
在以下範例中，子專案 `one` 和 `two` 使用相同的 `custom` 套件版本集，而子專案 `three` 則使用預設組合：

<Tabs>
<TabItem title="Subproject &quot;one&quot;">

```kotlin
// one/build.gradle.kts

kotlin {
    swiftDependencies {
        packageResolvedSynchronization = identifier("custom"),
        ...
    }
}
```
</TabItem>

<TabItem title="Subproject &quot;two&quot;">

```kotlin
// two/build.gradle.kts

kotlin {
    swiftDependencies {
        packageResolvedSynchronization = identifier("custom"),
        ...
    }
}
```

</TabItem>

<TabItem title="Subproject &quot;three&quot;">

```kotlin
// three/build.gradle.kts

kotlin {
    swiftDependencies {
        // 使用預設識別碼，如同設定如下：
        // packageResolvedSynchronization = identifier("default")
        ...
    }
}
```

</TabItem>

</Tabs>

如果您想完全停用某個子專案的同步機制，請使用 `noSynchronization()` 呼叫代替 `identifier()`：

```kotlin
kotlin {
    swiftDependencies { 
        // 此子專案的 Package.resolved 檔案
        // 不會與任何其他檔案合併
        packageResolvedSynchronization = noSynchronization()
    }
}
```

已停用同步的子專案將擁有自己的 `Package.resolved` 鎖定檔案，放置在子專案目錄中 `build.gradle.kts` 檔案的旁邊。

就像預設同步一樣，自訂子專案的所有 `Package.resolved` 檔案都應該提交至您的存儲庫。

### 強制更新鎖定檔案 {id="force-an-update-of-the-lock-file"}

如果您想手動強制更新鎖定檔案：

1. 刪除應更新鎖定檔案之每個子專案的 `build` 目錄。
2. 移除現有的 `Package.resolved` 檔案：
   * 對於沒有特定同步組態的子專案，刪除 `.swiftpm-locks/default/` 目錄。
   * 對於具有[自訂同步群組](#customize-aggregation-of-swift-package-versions)的子專案，尋找並刪除 `.swiftpm-locks/<group-name>/` 目錄。
   * 對於設定了 `noSynchronization()` 的子專案，尋找並刪除子專案目錄中的 `Package.resolved` 檔案。
3. 再次執行相依性解析任務：`./gradlew :yourModuleName:fetchSyntheticImportProjectPackages`。

## 其他匯入選項 {id="additional-import-options"}

### 匯入本機 Swift 套件 {id="importing-local-swift-packages"}

SwiftPM 匯入機制也允許從本機檔案系統匯入 Swift 套件。

讓我們以位於 `/path/to/ExamplePackage` 目錄中、包含以下資訊清單的 Swift 套件為例：

```swift
// /path/to/ExamplePackage/Package.swift
let package = Package(
  name: "ExamplePackage",
  platforms: [.iOS("15.0")],
  products: [
    .library(name: "ExamplePackage", targets: ["ExamplePackage"]),
  ],
  dependencies: [
    .package(url: "https://github.com/grpc/grpc-swift.git", exact: "1.27.0",),
  ],
  targets: [
    // 此 target 可以使用帶有 @objc API 的 Swift 實作，也可以在 Objective-C 中實作
    .target(name: "ExamplePackage", dependencies: [.product(name: "GRPC", package: "grpc-swift")]),
  ]
)
```
{collapsible="true" collapsed-title-line-number="3"}

若要在您的 Kotlin 建置指令碼中匯入它，請使用 `localSwiftPackage` API：

```kotlin
// <projectDir>/shared/build.gradle.kts
kotlin {
    swiftPMDependencies {
        localSwiftPackage(
            directory = project.layout.projectDirectory.dir("/path/to/ExamplePackage/"),
            products = listOf("ExamplePackage")
        )
    }
}
```

同步 Gradle 檔案以執行 SwiftPM 匯入，然後在您的 Kotlin 程式碼中使用匯入的 API：

```kotlin
// /path/to/shared/src/appleMain/kotlin/useExamplePackage.kt

@OptIn(kotlinx.cinterop.ExperimentalForeignApi::class)
fun useExamplePackage() {
    // 如果 Swift 套件成功匯入，
    // IDE 會為該類別提供正確的 import 建議
    HelloFromExamplePackage().hello()
}
```

### 指定部署版本 {id="specific-deployment-versions"}

如果您的相依性需要更高的[部署版本](https://developer.apple.com/documentation/packagedescription/supportedplatform)，請在 `*MinimumDeploymentTarget` 參數中指定它。例如，針對 iOS：

```kotlin
kotlin {
    swiftPMDependencies {
        iosMinimumDeploymentTarget.set("16.0")
    }
}
```

### Swift 套件的位置與版本 {id="location-and-version-of-swift-packages"}

類似於 `Package.swift` 資訊清單檔案，您可以在 `swiftPackage()` 呼叫中指定 Swift 套件的位置與版本。
兩者都有幾個互斥的選項。

若要設定位置，您可以使用 URL 或 [SwiftPM 註冊表 ID](https://docs.swift.org/swiftpm/documentation/packagemanagerdocs/usingswiftpackageregistry)：

```kotlin
swiftPackage(
    // 選項 1，URL 字串
    // 指向套件的 Git 存儲庫
    url = url("https://github.com/firebase/firebase-ios-sdk.git")

    // 選項 2，Swift Package Registry ID
    // 請參閱上方連結的有關使用套件註冊表的 Apple 文件  
    repository = id("...")
)
```

若要指定版本，請使用以下 Gradle 和 Git 風格的版本規格：

```kotlin
swiftPackage(
    // 類似於 Gradle 的 'require' 版本條件約束，
    // 從指定版本開始
    version = from("1.0")

    // 類似於 Gradle 的 'strict' 版本條件約束，
    // 精確符合指定的版本
    version = exact("2.0")

    // Git 特定的版本規格，
    // 符合指定的分支或修訂
    version = branch("master")
    // 或
    version = revision("e74b07278b926c9ec6f9643455ea00d1ce04a021")
)
```

## 動態 Kotlin/Native framework 的已知限制 {id="known-limitations-with-dynamic-kotlin-native-frameworks"}

目前，SwiftPM 匯入整合尚未支援產生動態 Kotlin/Native framework 時可能出現的所有極端案例。您可能會在 Xcode 組建期間遇到問題，或在執行時期看到警告，例如：

* `Undefined symbols for architecture ...: "...", referenced from: ld: symbol(s) not found ...`
* `dyld: Symbol not found: ...`
* `objc[...]: Class _Foo is implemented in both /path/to/Shared and /path/to/Bar. This may cause spurious casting failures and mysterious crashes. One of the duplicates must be removed or renamed.`

針對這些問題的一般修復方法是透過將 `isStatic` 屬性設定為 `true` 來變更 framework 的連結模式：

```kotlin
// shared/build.gradle.kts
kotlin {
    listOf(
        iosArm64(),
        iosSimulatorArm64()
    ).forEach { iosTarget ->
        iosTarget.binaries.framework {
            baseName = "Shared"

            // 將此屬性設定為 "true"
            isStatic = true
        }
    }
}
```

如果您遇到了上述任何問題，需要保持 `isStatic=false`，或者變更此屬性無法協助解決組建失敗，請在我們的 Slack 頻道中告訴我們。取得[邀請](https://surveys.jetbrains.com/s3/kotlin-slack-sign-up)並加入 [#kmp-swift-package-manager](https://kotlinlang.slack.com/archives/C09TW68099C)。

## 後續步驟 {id="what-s-next"}

深入了解[在您的 KMP 專案中從 CocoaPods 切換為 SwiftPM 相依性](multiplatform-cocoapods-spm-migration.md)。