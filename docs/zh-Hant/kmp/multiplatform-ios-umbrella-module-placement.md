[//]: # (title: iOS 應用程式的 Umbrella 模組放置位置)

<web-summary>比較 iOS 應用程式的 umbrella 模組放置位置，並了解將 umbrella 模組放在各個 iOS 應用程式存儲庫中如何簡化程式庫更新。</web-summary>

當程式碼由多個團隊共同開發時，通常會拆分為多個程式庫，分別存儲在不同的存儲庫中，並按照各自的排程發佈。
Kotlin Multiplatform 也是如此，但對於 iOS 應用程式而言，產生的相依性需要合併為單一架構，即相依於所有共享模組的 [umbrella 架構](multiplatform-project-module-configurations.md#several-shared-modules)。
產生此架構的 umbrella 模組所在位置，決定了變更如何傳遞至 iOS 應用程式。

本文比較了放置 umbrella 模組的各種選項，並介紹了針對多團隊架構的建議做法：在每個 iOS 應用程式存儲庫中保留一個 umbrella 模組。

## 獨立發佈 umbrella 架構的問題 {id="the-problems-with-a-separately-published-umbrella-framework"}

iOS 應用程式應該僅連結一個由 Kotlin/Native 產生的架構，以避免重複引入 Kotlin 執行階段及其相依性（請參閱[為什麼需要 umbrella 架構？](multiplatform-project-module-configurations.md#why-do-you-need-an-umbrella-framework)）。

提供單一架構的常見方式是在包含共享程式碼的存儲庫中、或是在獨立的存儲庫中進行組建，並透過 SwiftPM 或 CocoaPods 作為二進位 XCFramework 發佈。
在這種配置下，umbrella 存儲庫實際上充當了 iOS 應用程式中所有程式庫版本的鎖定檔案。這會導致以下問題：

* **每次變更都需要多個步驟**。若要傳遞單一程式庫的更新，您需要更新 umbrella 模組、組建並發佈新的 umbrella 架構，然後在 iOS 應用程式中更新該架構的版本。
* **更新容易被批次合併**。為了減少開銷，團隊往往會降低 umbrella 架構的發佈頻率，一次性包含來自多個程式庫的變更。
* **iOS 端的變更規模變得更大**。當新的 umbrella 版本包含多個程式庫的變更時，iOS 開發人員必須在單次變更中適應所有變更，即使他們負責的是無關的功能。單一程式庫中的問題就會阻礙所有其他程式庫的更新。
* **分發成本**。CI 必須為所有 Apple 目標組建 umbrella 架構的 release 版本，而且您還需要託管、設定版本並清理 XCFramework 產物。
* **單一應用程式中可能最終包含多個 Kotlin 架構**。當基於 KMP 的 SDK 以 XCFramework 形式發佈時，如果某個應用程式已經連結了自己的 Kotlin 架構或另一個基於 KMP 的 SDK，最終就會包含多個 Kotlin/Native 架構，從而導致 Kotlin 執行階段與共享相依性重複。

<!-- TODO: diagram of the separate umbrella repository workflow, see the KEDOC-337 report -->

## 放置 umbrella 模組的選項 {id="options-for-placing-the-umbrella-module"}

下表總結了 umbrella 模組在不同[存儲庫設定](multiplatform-project-repository-configurations.md)中的可能位置：

<table>
  
<tr>
<th>Umbrella 模組位置</th>
     <th>iOS 應用程式如何取得架構</th>
     <th>最適合</th>
     <th>缺點</th>
</tr>

  
<tr>
<td>包含應用程式與共享程式碼的 Monorepo</td>
     <td>作為 iOS 組建的一部分從原始碼組建</td>
     <td>共同維護整個程式碼庫的團隊</td>
     <td>對於已經存放在不同存儲庫中的現有應用程式通常不切實際</td>
</tr>

  
<tr>
<td>iOS 應用程式外部的存儲庫（包含共享程式碼或作為專門的 umbrella 存儲庫）</td>
     <td>作為預先組建的 XCFramework 發佈</td>
     <td>希望避免在 iOS 組建中引入 Gradle，並且能夠同時發佈所有共享程式庫的團隊</td>
     <td>每次程式庫更新仍需要發佈新的 umbrella 架構並在應用程式端進行更新；為不同的 iOS 應用程式提供不同的子集需要為每個應用程式單獨提供 umbrella 模組和架構發佈</td>
</tr>

  
<tr>
<td>iOS 應用程式存儲庫</td>
     <td>作為 iOS 組建的一部分，在本機從已發佈的 Kotlin 程式庫組建</td>
     <td>為一個或多個 iOS 應用程式發佈獨立程式庫的多個團隊</td>
     <td>iOS 組建會執行 Gradle 並連結架構，這會增加 iOS 組建時間</td>
</tr>

</table>

## 建議做法：在 iOS 應用程式存儲庫中放置 umbrella 模組 {id="recommended-umbrella-module-in-the-ios-app-repository"}

在這種配置下，共享程式碼會拆分為多個程式庫，並作為常規 Kotlin Multiplatform 產物發佈（例如發佈至內部 Maven 存儲庫）。
每個 iOS 應用程式存儲庫都包含一個帶有單一 umbrella 模組的小型 Gradle 專案。
umbrella 模組本身沒有功能程式碼：它只宣告 iOS 應用程式所使用的程式庫及其版本。

當組建 iOS 應用程式時，Xcode 會執行 Gradle 任務來解析程式庫版本、為目前的組建組態組建 umbrella 架構，並將其嵌入至應用程式中。
這本質上是僅搭配 umbrella 模組使用的[直接整合](multiplatform-direct-integration.md)。

![此圖顯示包含 umbrella 模組的 iOS 應用程式存儲庫，解析已發佈的共享程式庫，並在應用程式組建期間組建單一 iOS 架構。](umbrella-module-ios-repo.svg)

這種配置解決了前面提到的常見問題：

* **獨立的程式庫更新**。更新程式庫僅意味著在 iOS 存儲庫中更改單一版本。每個程式庫都可以在單獨的變更中更新，可以平行準備多個更新，且有問題的更新可以復原而不影響其他更新。
* **更小規模的 iOS 變更**。每次更新僅帶來單一程式庫的變更，因此 iOS 開發人員一次只需適應一組 API 變更。
* **無需分發 XCFramework**。您無需組建、發佈、託管或設定 umbrella XCFramework 的版本。程式庫存儲庫發佈的是 KLIB 產物，在大多數情況下，[可以在任何主機上組建](multiplatform-publish-lib-setup.md#host-requirements)。
* **更快的程式庫 CI**。發佈 klib 而不是預先組建的 umbrella 架構，避免了在每次程式庫更新時為每個支援的 Apple 目標和架構重新組建 release 二進位檔。
* **更快的本機偵錯組建**。在開發期間，Xcode 可以在 debug 組態下連結架構，這只會編譯目前使用中的架構並重複使用 Kotlin/Native 偵錯快取。
* **針對不同應用程式提供不同子集**。每個 iOS 應用程式存儲庫都有自己的 umbrella 模組，因此只包含應用程式所需的程式庫。請參閱[具有不同程式庫組合的多個 iOS 應用程式](#multiple-ios-apps-with-different-sets-of-libraries)。
* **基於 KMP 的 SDK 可以作為 klib 使用**。如果廠商在提供 XCFramework 的同時也發佈 klib，使用 Kotlin Multiplatform 的使用者可以將該 SDK 的 klib 新增至自己的 umbrella 模組中，為整個應用程式組建單一架構。不使用 KMP 的使用者則繼續使用 XCFramework。

  使用者的 umbrella 模組必須使用與該 SDK 的 klib 相容的 Kotlin 版本。

採用此方法時需注意以下限制：

* 每次 iOS 組建都包含組建架構。首次組建會下載 Kotlin/Native 工具鏈和程式庫，而 release 組建會連結經過最佳化的架構，耗時明顯長於 debug 組建。在 iOS CI 中需考量這一點，因為現在 release 架構是作為應用程式組建的一部分進行組建。

  對於 release 組建，請考慮啟用實驗性的 [release 二進位檔快取](https://kotlinlang.org/docs/native-improving-compilation-time.html#enable-caches-for-release-binaries)，以減少重複組建的開銷。

* 如果有多個 iOS 應用程式，每個應用程式都會分別採用程式庫更新，應用程式最終可能會使用不同版本的程式庫。程式庫團隊可能需要延長對舊版本的支援時間。如果所有應用程式都使用相同的程式庫並一起更新，則使用單一共享 umbrella 架構可能會更簡單。

* iOS 應用程式組建會執行 Gradle，因此組建 iOS 應用程式的開發者電腦和 CI 代理必須能夠執行已提交到 iOS 存儲庫中的 Gradle wrapper。iOS 開發人員無需編輯 Kotlin 程式碼，也無需在 IntelliJ IDEA 或 Android Studio 中工作。

  這種設定通常很容易管理：wrapper 會自行處理 Gradle，而 SDKMAN! 或 mise 等 JDK 工具則可提供所需的 Java 執行時期。
  
  > 使用 [Kotlin Toolchain](https://kotlin-toolchain.org) 也可以緩解許多與 Gradle 相關的問題，例如較長的組建時間以及管理 Gradle 安裝與設定。請注意，Kotlin Toolchain 仍處於早期開發階段，可能不適用於所有專案。
  > 
  {style="tip"}

### 設定 umbrella 模組 {id="set-up-the-umbrella-module"}

以下步驟介紹了一般設定方法。如需包含程式庫存儲庫與 iOS 應用程式存儲庫的完整範例專案，請參閱 [ios-side-umbrella](https://github.com/kotlin-hands-on/ios-side-umbrella) 範例。

1. 在程式庫存儲庫中，發佈各個程式庫及其 iOS 目標（例如 `iosArm64` 和 `iosSimulatorArm64`）。請參閱[設定多平台程式庫發佈](multiplatform-publish-lib-setup.md)。
2. 在 iOS 應用程式存儲庫中，建立一個帶有 `umbrella` 模組的 Gradle 專案。為其產生 [Gradle wrapper](https://docs.gradle.org/current/userguide/gradle_wrapper.html) 並提交 wrapper 檔案，以便 Xcode 可以在沒有獨立安裝 Gradle 的情況下執行 `./gradlew`。在 `settings.gradle.kts` 檔案中，新增發佈程式庫的存儲庫：

    ```kotlin
    dependencyResolutionManagement {
        repositories {
            mavenCentral()

            // 包含已發佈程式庫的內部存儲庫
            maven("https://maven.example.com/releases")
        }
    }

    rootProject.name = "ios-app"
    include(":umbrella")
    ```

3. 在版本目錄（例如 `gradle/libs.versions.toml`）中宣告程式庫版本。此檔案定義了 iOS 應用程式使用各個程式庫的具體版本，類似於直接相依性的鎖定檔案：

    ```toml
    [versions]
    kotlin = "%kotlinVersion%"
    feature-a = "1.4.0"
    feature-b = "2.0.1"

    [libraries]
    feature-a = { module = "com.example:feature-a", version.ref = "feature-a" }
    feature-b = { module = "com.example:feature-b", version.ref = "feature-b" }

    [plugins]
    kotlin-multiplatform = { id = "org.jetbrains.kotlin.multiplatform", version.ref = "kotlin" }
    ```

4. 在 `umbrella/build.gradle.kts` 檔案中，將程式庫宣告為相依性，並匯出 Swift 程式碼所使用其 API 的程式庫。在此範例中，`feature-a` 完全匯出，而 `feature-b` 未匯出：

    <Tabs group="ios-export">
    <TabItem title="Objective-C export" group-key="objc">

    ```kotlin
    plugins {
        alias(libs.plugins.kotlin.multiplatform)
    }

    kotlin {
        listOf(
            iosArm64(),
            iosSimulatorArm64(),
        ).forEach { iosTarget ->
            iosTarget.binaries.framework {
                // 在 Swift 程式碼中匯入的模組名稱
                baseName = "Shared"
                isStatic = true
                // 只有匯出的程式庫才能在 Swift 中完整使用
                export(libs.feature.a)
            }
        }

        sourceSets {
            commonMain.dependencies {
                // 匯出的程式庫必須是 api() 相依項
                api(libs.feature.a)
                // 未匯出
                implementation(libs.feature.b)
            }
        }
    }
    ```

    </TabItem>
    <TabItem title="Swift export (Beta)" group-key="swift">

    ```kotlin
    plugins {
        alias(libs.plugins.kotlin.multiplatform)
    }

    kotlin {
        iosArm64()
        iosSimulatorArm64()

        export {
            @OptIn(ExperimentalSwiftExportDsl::class)
            swift {
                // 在 Swift 程式碼中匯入的模組名稱
                moduleName = "Shared"

                xcodeIntegration {
                    reconfigureDependencies()
                }
            }
        }

        sourceSets {
            commonMain.dependencies {
                // api() 相依項會完全匯出至 Swift
                api(libs.feature.a)
                // implementation() 相依項不會完全匯出
                implementation(libs.feature.b)
            }
        }
    }
    ```

    如需詳細資訊，請參閱[使用 Swift export 與 Swift 互通](https://kotlinlang.org/docs/native-swift-export.html)。

    </TabItem>
    </Tabs>

    > 將相依項匯出至架構會停用該相依項的無效程式碼消除 (dead code elimination)。
    > 這是 Kotlin/Native 的一般行為。
    > 為了降低影響，請僅匯出其 API 會在 Swift 中使用的程式庫，並將其他程式庫作為一般相依性新增。
    > 請參閱[將相依項匯出至二進位檔](multiplatform-build-native-binaries.md#export-dependencies-to-binaries)。
    >
    {style="note"}

5. 在 umbrella 模組中新增一個空的 Kotlin 檔案，例如 `umbrella/src/commonMain/kotlin/Umbrella.kt`。Gradle 無法從未包含任何原始碼的模組中組裝架構。
6. 將架構連接到 Xcode 專案（如[將架構連接到您的專案](multiplatform-direct-integration.md#connect-the-framework-to-your-project)中所述）。為此，請在執行指令碼中的 `cd` 指令中指定存儲庫中 Gradle 專案根目錄的路徑，並在 `./gradlew` 指令中指定 umbrella 模組的名稱，例如：

    <Tabs group="ios-export">
    <TabItem title="Objective-C export" group-key="objc">

    ```bash
    if [ "YES" = "$OVERRIDE_KOTLIN_BUILD_IDE_SUPPORTED" ]; then
        echo "Skipping Gradle build task invocation due to OVERRIDE_KOTLIN_BUILD_IDE_SUPPORTED environment variable set to \"YES\""
        exit 0
    fi
    cd "$SRCROOT/.."
    ./gradlew :umbrella:embedAndSignAppleFrameworkForXcode
    ```

    </TabItem>
    <TabItem title="Swift export (Beta)" group-key="swift">

    ```bash
    if [ "YES" = "$OVERRIDE_KOTLIN_BUILD_IDE_SUPPORTED" ]; then
        echo "Skipping Gradle build task invocation due to OVERRIDE_KOTLIN_BUILD_IDE_SUPPORTED environment variable set to \"YES\""
        exit 0
    fi
    cd "$SRCROOT/.."
    ./gradlew :umbrella:embedSwiftExportForXcode
    ```

    </TabItem>
    </Tabs>

之後，Swift 程式碼便可透過 `import Shared` 使用所有已匯出程式庫的 API。

## 管理變更與版本 {id="manage-changes-and-versions"}

當程式庫獨立更新時，明確的版本控制規則有助於程式庫團隊和 iOS 團隊避免意外問題。

### 使用語意化版本控制程式庫 {id="version-libraries-semantically"}

為每個程式庫使用[語意化版本 (Semantic Versioning)](https://semver.org/)，並將所有在 Swift 中可見的公開 API 變更視為程式庫 API 協定的一部分。

若要在發佈前偵測對 Kotlin API 的意外變更，可以在程式庫專案中啟用[二進位相容性驗證 (Binary Compatibility Validation)](https://kotlinlang.org/docs/gradle-binary-compatibility-validation.html)。
它會檢查程式庫的 Kotlin ABI，有助於避免當 umbrella 模組解析出的程式庫版本新於另一個程式庫組建時所依賴的版本時發生失敗。它不會檢查為架構產生的 Objective-C 和 Swift API。

### 避免程式庫之間的名稱衝突 {id="avoid-name-clashes-between-libraries"}

架構的 Swift API 是將所有已匯出的程式庫整合在一起產生的。
Objective-C 不支援套件，因此如果兩個程式庫包含同名的類別，編譯器會對其重新命名，而且重新命名演算法可能會在不同的 Kotlin 版本之間發生變化。
這會導致在一個程式庫中新增類別可能會改變另一個程式庫中類別的 Swift 名稱。
請參閱[名稱轉換](https://kotlinlang.org/docs/native-objc-interop.html#name-translation)。

為避免這種情況，各程式庫團隊應就命名規則達成共識（例如為每個程式庫加上前綴），或使用 [`@ObjCName` 註解](https://kotlinlang.org/docs/native-objc-interop.html#change-declaration-names) 設定穩定的 Swift 名稱。
在發佈新程式庫版本之前先在 iOS 應用程式中進行測試也會有所幫助，如[針對未發佈的程式庫變更進行開發](#develop-against-unpublished-library-changes)中所述。

目前處於 Beta 階段的 Swift export 旨在透過將每個 Kotlin 模組公開為獨立的 Swift 模組來避免這種扁平化。如需詳細資訊，請參閱[使用 Swift export 與 Swift 互通](https://kotlinlang.org/docs/native-swift-export.html)。

### 一次更新一個程式庫 {id="update-one-library-at-a-time"}

在 iOS 存儲庫中，透過獨立的變更來更新程式庫版本。
這能保持每次變更的規模較小、清楚看出問題是由哪個程式庫引起的，並讓您可以單獨復原特定更新。
支援 Gradle 版本目錄的相依性更新工具可以在新程式庫版本發佈時自動提出這些變更。

umbrella 模組還會為程式庫共享的每個相依性解析出單一版本，而且組建時所使用的 Kotlin 版本必須能夠讀取所有程式庫。關於如何保持這些版本的相容性，請參閱[追蹤所取用程式庫的版本](multiplatform-project-code-sharing-workflow.md#keeping-track-of-versions-of-consumed-libraries)。

## 具有不同程式庫組合的多個 iOS 應用程式 {id="multiple-ios-apps-with-different-sets-of-libraries"}

當多個 iOS 應用程式取用 Kotlin Multiplatform 程式庫時，每個應用程式存儲庫都會包含其專屬的 umbrella 模組。
每個 umbrella 模組僅宣告該應用程式所需的程式庫，並獨立於其他應用程式固定其版本：

<!-- TODO: diagram of several iOS app repositories with their own umbrella modules, see the KEDOC-337 report -->

* 應用程式不會包含未使用的程式庫程式碼。
* 每個應用程式都可以依照自己的排程採用新的程式庫版本。
* 程式庫團隊在發佈新版本時，無需知道有哪些應用程式正在使用其程式庫。

請勿在單一應用程式中新增多個 umbrella 架構。如果應用程式包含多個使用 Kotlin 程式碼的 Swift 模組或套件，請將單一 umbrella 架構連接至該應用程式，並使其對這些模組可用。
對於本機 Swift 套件，請參閱[從本機 Swift 套件使用 Kotlin](multiplatform-spm-local-integration.md)。

## 有助於團隊間協調的工作流程 {id="workflows-that-help-coordination-between-teams"}

當 umbrella 模組位於 iOS 應用程式存儲庫中時，一般的更新流程如下：

1. 程式庫團隊進行變更、提高程式庫版本，並發佈新版本。
2. 程式庫團隊或自動化工具在 iOS 應用程式存儲庫中發起變更，更新版本目錄中的程式庫版本。
3. iOS 團隊審查該變更，若 API 有變動則調整 Swift 程式碼，並在符合其排程時進行合併。

程式庫團隊與 iOS 團隊無需同步發佈時程：每個程式庫都按照自己的排程發佈，每個 iOS 應用程式也按照自己的排程採用。

### 針對未發佈的程式庫變更進行開發 {id="develop-against-unpublished-library-changes"}

當變更同時涵蓋程式庫與 iOS 應用程式時，您可以直接在 iOS 應用程式中進行測試，而無需發佈新的程式庫版本：

* 使用 `publishToMavenLocal` 任務將程式庫發佈至本機 Maven 存儲庫，在 iOS 應用程式的 Gradle 專案中將 `mavenLocal()` 新增至存儲庫設定中，並在版本目錄中設定本機版本。
* 或者，也可以在 `settings.gradle.kts` 檔案中使用 `includeBuild()`，將程式庫專案作為[複合組建 (Composite Build)](https://docs.gradle.org/current/userguide/composite_builds.html) 納入 iOS 應用程式的 Gradle 專案中。如果所包含組建中的專案與已發佈程式庫具有相同的 group 和 name，Gradle 就會從原始碼組建該程式庫，而不是下載已發佈的產物。Gradle 會設定整個包含的組建，因此您的電腦需要具備該組建所需的所有相依環境，例如若該程式庫以 Android 為目標，則需要 Android SDK。

您無需單獨管理這些調整。可以將它們放在 Gradle [初始化指令碼 (Init Script)](https://docs.gradle.org/current/userguide/init_scripts.html) 中，並讓 Xcode 組建階段僅針對 Debug 組態透過 `--init-script` 傳入該指令碼。
沒有此初始化指令碼的組建（例如 release 組建）將繼續使用已發佈的版本。

### 持續整合 {id="continuous-integration"}

當 umbrella 模組放置在應用程式存儲庫中時：

* 在程式庫存儲庫中，CI 會針對其所有目標（包含 iOS）組建並測試程式庫，然後發佈新版本。
* 在 iOS 應用程式存儲庫中，CI 如常組建應用程式。Umbrella 架構會作為 Xcode 組建的一部分進行組建，因此無需單獨執行組建或下載架構的步驟。

## 下一步 {id="what-s-next"}

* [設定將相依性匯出至 Apple 二進位檔](multiplatform-build-native-binaries.md#export-dependencies-to-binaries)
* [設定與 Xcode 的直接整合](multiplatform-direct-integration.md)
* [了解其他存儲庫設定](multiplatform-project-repository-configurations.md)