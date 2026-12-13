[//]: # (title: Swift 套件匯出設定)

<web-summary>了解如何建置並發佈 XCFramework 作為 iOS 應用程式的 Swift Package Manager 相依性。</web-summary>

<tldr>
   這是一種遠端整合方法。若符合以下情況，此方法可能適合你：<br/>

   * 你想將最終應用程式的程式碼庫與通用程式碼庫分開。
   * 你已經在本機電腦上設定了以 iOS 為目標的 Kotlin Multiplatform 專案。
   * 你在 iOS 專案中使用 Swift Package Manager 來處理相依性。<br/>

   [選擇最適合你的整合方法](multiplatform-ios-integration-overview.md)
</tldr>

你可以設定將 Apple 目標的 Kotlin/Native 輸出作為 Swift Package Manager (SwiftPM) 相依性使用。

考慮一個具有 iOS 目標的 Kotlin Multiplatform 專案。你可能希望將此 iOS 二進位檔作為相依性提供給處理原生 Swift 專案的 iOS 開發者。使用 Kotlin Multiplatform 工具，你可以提供一個能無縫整合到其 Xcode 專案中的成品。

本教學介紹如何使用 Kotlin Gradle 外掛程式建置 [XCFramework](multiplatform-build-native-binaries.md#build-xcframeworks) 來達成此目的。

## 設定遠端整合 {id="set-up-remote-integration"}

若要讓你的框架可供取用，你需要上傳兩個檔案：

* 包含 XCFramework 的 ZIP 壓縮檔。你需要將其上傳到可直接存取且方便的檔案儲存空間（例如，建立附帶該封存檔的 GitHub release，或使用 Amazon S3、Maven）。請選擇最容易整合到你工作流程中的選項。
* 描述該套件的 `Package.swift` 檔案。你需要將其推送至獨立的 Git 存儲庫。

#### 專案設定選項 {initial-collapse-state="collapsed" collapsible="true" id="project-configuration-options"}

在本教學中，你將把 XCFramework 作為二進位檔儲存在偏好的檔案儲存空間中，並將 `Package.swift` 檔案存放在獨立的 Git 存儲庫中。

不過，你也可以使用不同的方式設定專案。請考慮以下組織 Git 存儲庫的選項：

* 將 `Package.swift` 檔案與應打包成 XCFramework 的程式碼存放在分開的 Git 存儲庫中。這允許將 Swift 清單與該檔案所描述的專案分開進行版本控制。這是建議的方法：它具備擴充性，而且通常更容易維護。
* 將 `Package.swift` 檔案與你的 Kotlin Multiplatform 程式碼放在一起。這是一種更直接的方法，但請記住，在這種情況下，Swift 套件和程式碼將使用相同的版本控制。SwiftPM 使用 Git 標籤來對套件進行版本控制，這可能會與專案所使用的標籤發生衝突。
* 將 `Package.swift` 檔案存放在取用端專案的存儲庫中。這有助於避免版本控制與維護問題。然而，此方法可能會在取用端專案的多存儲庫 SwiftPM 設定以及進一步的自動化中造成問題：

  * 在多套件專案中，只有一個取用套件可以相依於該外部模組（以避免專案內的相依性衝突）。因此，所有相依於你的 Kotlin Multiplatform 模組的邏輯都應該封裝在特定的取用套件中。
  * 如果你使用自動化 CI 流程發佈 Kotlin Multiplatform 專案，該流程需要包含將更新後的 `Package.swift` 檔案發佈到取用端存儲庫。這可能會導致取用端存儲庫的更新衝突，因此 CI 中的此階段可能難以維護。

> 如果一個 iOS 應用程式取用了由不同團隊維護的多個程式庫，你需要使用 umbrella 模組。請參閱 [iOS 應用程式的 Umbrella 模組放置](multiplatform-ios-umbrella-module-placement.md)。
>
{style="tip"}

### 設定你的多平台專案 {id="configure-your-multiplatform-project"}

在以下範例中，Kotlin Multiplatform 專案的共用程式碼儲存在本機的 `shared` 模組中。如果你的專案結構不同，請將程式碼與路徑範例中的「shared」替換為你的模組名稱。

若要設定 XCFramework 的發佈：

1. 更新你的 `shared/build.gradle.kts` 設定檔，在 iOS 目標清單中加入 `XCFramework` 呼叫：

   ```kotlin
   import org.jetbrains.kotlin.gradle.plugin.mpp.apple.XCFramework
   
   kotlin {
       // 其他 Kotlin Multiplatform 目標
       // ...
       // 要在取用端專案中匯入的模組名稱
       val xcframeworkName = "Shared"
       val xcf = XCFramework(xcframeworkName)
   
       listOf(
           iosArm64(),
           iosSimulatorArm64(),
       ).forEach { 
           it.binaries.framework {
               baseName = xcframeworkName
               
               // 指定 CFBundleIdentifier 以唯一識別該框架
               binaryOption("bundleId", "org.example.${xcframeworkName}")
               xcf.add(this)
               isStatic = true
           }
       }
       //...
   }
   ```
   
2. 執行 Gradle 任務以建立框架：
   
   ```shell
   ./gradlew :shared:assembleSharedXCFramework
   ```
  
   產生的框架將會建立在專案目錄中的 `shared/build/XCFrameworks/release/Shared.xcframework` 資料夾下。

   > 如果你的專案取用了 SwiftPM 相依性，從 Kotlin %kotlinEapVersion% 開始，該任務還會在 XCFramework 旁產生一組與 SwiftPM 相關的檔案。如[下文](#prepare-the-xcframework-and-the-swift-package-manifest)所述，你可以將產生的 `Package.swift` 與框架一起分發，而無需從頭編寫清單。
   >
   {style="note"} 

3. 如果你有一個以上包含共用程式碼的模組想要匯出（例如共用邏輯模組和共用 UI 模組），請[將它們合併為單一新模組](#exporting-multiple-modules-as-an-xcframework)並改為分發此 umbrella 模組。

### 準備 XCFramework 與 Swift 套件清單 {id="prepare-the-xcframework-and-the-swift-package-manifest"}

1. 將 `Shared.xcframework` 資料夾壓縮為 ZIP 檔案，並計算所產生封存檔的校驗碼，例如：
   
   `swift package compute-checksum Shared.xcframework.zip`

2. 將 ZIP 檔案上傳到你選擇的檔案儲存空間。該檔案應可透過直接連結存取。例如，以下說明如何使用 GitHub 中的 releases 來達成：
   
   <deflist collapsible="true">
       <def title="上傳到 GitHub release">
           <list type="decimal">
               <li>前往 <a href="https://github.com">GitHub</a> 並登入你的帳戶。</li>
               <li>導覽至要建立 release 的存儲庫。</li>
               <li>在右側的 <b>Releases</b> 區段中，點擊 <b>Create a new release</b> 連結。</li>
               <li>填寫 release 資訊、新增或建立新標籤、指定 release 標題並撰寫說明。</li>
               <li>
                   <p>透過底部的 <b>Attach binaries by dropping them here or selecting them</b> 欄位上傳包含 XCFramework 的 ZIP 檔案：</p>
                   <img src="github-release-description.png" alt="填寫 release 資訊" width="700"/>
               </li>
               <li>點擊 <b>Publish release</b>。</li>
               <li>
                   <p>在 release 的 <b>Assets</b> 區段下，右鍵點擊 ZIP 檔案，然後在瀏覽器中選擇 <b>複製連結位址</b> 或類似選項：</p>
                   <img src="github-release-link.png" alt="複製已上傳檔案的連結" width="500"/>
               </li>
         </list>
       </def>
   </deflist>

3. [建議] 檢查該連結是否有效且檔案可下載。在終端中執行以下指令：

    ```none
    curl <downloadable link to the uploaded XCFramework ZIP file>
    ```

4. 如果你的專案取用了 SwiftPM 相依性，從 Kotlin %kotlinEapVersion% 開始，`assembleSharedXCFramework` Gradle 任務會在 XCFramework 旁產生一個 `Package.swift` 檔案。

   如果不是這種情況，你可以使用以下範本手動建立 `Package.swift` 檔案：

   ```Swift
   // swift-tools-version:5.3
   import PackageDescription
    
   let package = Package(
      name: "Shared",
      platforms: [
        .iOS(.v14),
      ],
      products: [
         .library(name: "Shared", targets: ["Shared"])
      ],
      targets: [
         .binaryTarget(
            name: "Shared",
            url: "<link to the uploaded XCFramework ZIP file>",
            checksum:"<checksum calculated for the ZIP file>")
      ]
   )
   ```
   
5. 指定缺少的欄位：
   * 在 `url` 欄位中，指定包含 XCFramework 的 ZIP 壓縮檔連結。
   * 在 `checksum` 欄位中，指定先前為 ZIP 檔案計算的校驗碼。

6. [建議] 若要驗證產生的清單，可以在包含 `Package.swift` 檔案的目錄中執行以下 shell 指令：

    ```shell
    swift package reset && swift package show-dependencies --format json
    ```
    
    如果清單正確，輸出將描述發現的任何錯誤，或顯示成功下載和剖析的結果。

7. 將 `Package.swift` 檔案推送至遠端存儲庫。請務必建立並推送包含該套件語意化版本（Semantic Version）的 Git 標籤。

### 新增套件相依性 {id="add-the-package-dependency"}

現在這兩個檔案都已可存取，你可以將對已建立套件的相依性新增至現有的用戶端 iOS 專案，或建立新專案。若要新增套件相依性：

1. 在 Xcode 中，選擇 **File | Add Package Dependencies**。
2. 在搜尋欄位中，輸入內含 `Package.swift` 檔案的 Git 存儲庫 URL：

   ![指定包含套件檔案的存儲庫](multiplatform-spm-url.png)

3. 點擊 **Add package** 按鈕，然後為套件選取產品與對應的目標。

   > 如果你正在製作 Swift 套件，對話方塊會有所不同。在這種情況下，請點擊 **Copy package** 按鈕。這會將一行 `.package` 複製到你的剪貼簿。將此行貼到你自己的 `Package.swift` 檔案的 [Package.Dependency](https://developer.apple.com/documentation/packagedescription/package/dependency) 區塊中，並將必要的產品新增到適當的 `Target.Dependency` 區塊。
   >
   {style="tip"}

### 檢查你的設定 {id="check-your-setup"}

若要檢查一切是否設定正確，請在 Xcode 中測試匯入：

1. 在專案中導覽至你的 UI 檢視檔案，例如 `ContentView.swift`。
2. 將程式碼替換為以下程式碼片段：
   
    ```Swift
    import SwiftUI
    import Shared
    
    struct ContentView: View {
        var body: some View {
            VStack {
                Image(systemName: "globe")
                    .imageScale(.large)
                    .foregroundStyle(.tint)
                Text("Hello, world! \(Shared.Platform_iosKt.getPlatform().name)")
            }
            .padding()
        }
    }
    
    #Preview {
        ContentView()
    }
    ```
   
    在此，你匯入了 `Shared` XCFramework，然後在 `Text` 文字欄位中使用它來取得平台名稱。

3. 確保預覽已更新為新文字。

## 將多個模組匯出為 XCFramework {id="exporting-multiple-modules-as-an-xcframework"}

若要將來自多個 Kotlin Multiplatform 模組的程式碼作為 iOS 二進位檔使用，請將這些模組合併為單一 umbrella 模組。接著，建置並匯出此 umbrella 模組的 XCFramework。

例如，你有一個 `network` 模組和一個 `database` 模組，將它們合併在一個 `together` 模組中：

1. 在 `together/build.gradle.kts` 檔案中，指定相依性與框架設定：

    ```kotlin
    kotlin {
        val frameworkName = "together"
        val xcf = XCFramework(frameworkName)
    
        listOf(
            iosArm64(),
            iosSimulatorArm64()
        ).forEach { iosTarget ->
            // 與上述範例相同，
            // 並增加了對相依項的 export 呼叫
            iosTarget.binaries.framework {
                export(projects.network)
                export(projects.database)
    
                baseName = frameworkName
                xcf.add(this)
            }
        }
    
        // 相依性設定為 "api"（而非 "implementation"）以匯出底層模組
        sourceSets {
            commonMain.dependencies {
                api(projects.network)
                api(projects.database)
            }
        }
    }
    ```

2. 每個被包含的模組都應設定其 iOS 目標，例如：

    ```kotlin
    kotlin {
        android {
            //...
        }
        
        iosArm64()
        iosSimulatorArm64()
        
        //...
    }
    ```

3. 在 `together` 資料夾內建立一個空的 Kotlin 檔案，例如 `together/src/commonMain/kotlin/Together.kt`。這是一個暫時的解決方法，因為如果匯出的模組不包含任何原始碼，Gradle 指令碼目前無法組裝框架。

4. 執行組裝框架的 Gradle 任務：

    ```shell
    ./gradlew :together:assembleTogetherReleaseXCFramework
    ```

5. 按照[上一節](#prepare-the-xcframework-and-the-swift-package-manifest)中的步驟準備 `together.xcframework`：將其壓縮打包、計算校驗碼、將封存的 XCFramework 上傳到檔案儲存空間、建立並推送 `Package.swift` 檔案。

現在，你可以將相依性匯入到 Xcode 專案中。新增 `import together` 指示詞後，`network` 和 `database` 模組中的類別都可以在 Swift 程式碼中匯入使用。

> 當匯出的模組是各自獨立開發和發佈時，單個模組的每次更新都需要重新發佈 umbrella XCFramework。若要了解在 iOS 應用程式存儲庫中建置 umbrella 框架的替代方案，請參閱 [iOS 應用程式的 Umbrella 模組放置](multiplatform-ios-umbrella-module-placement.md)。
>
{style="note"}