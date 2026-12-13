[//]: # (title: 直接整合)

<web-summary>了解如何使用 Xcode 建置指令碼，透過直接整合將 Kotlin Multiplatform 框架連接至 iOS 應用程式。</web-summary>

<tldr>
   這是一種本機整合方法。在以下情況適用：<br/>

   * 您已在本機電腦上設定了以 iOS 為目標的 Kotlin Multiplatform 專案。
   * 您的 Kotlin Multiplatform 專案沒有 CocoaPods 相依性。<br/>

   [選擇最適合您的整合方法](multiplatform-ios-integration-overview.md)
</tldr>

如果您希望透過在 Kotlin Multiplatform 專案與 iOS 專案之間共享程式碼來同時進行開發，可以使用專用指令碼設定直接整合。

此指令碼可將 Kotlin 框架連接至 Xcode 中的 iOS 專案流程自動化：

![直接整合圖表](direct-integration-scheme.svg){width=700}

該指令碼使用專為 Xcode 環境設計的 `embedAndSignAppleFrameworkForXcode` Gradle 任務。在設定期間，您需要將其新增至 iOS 應用程式組建的 Run Script 階段。之後，在執行 iOS 應用程式組建之前，Kotlin 產物就會被建置並包含在衍生資料 (Derived Data) 中。

總體而言，該指令碼會：

* 將編譯後的 Kotlin 框架複製到 iOS 專案結構中的正確目錄中。
* 處理嵌入式框架的代碼簽署 (code signing) 程序。
* 確保 Kotlin 框架中的程式碼變更能夠反映在 Xcode 的 iOS 應用程式中。

## 如何設定 {id="how-to-set-up"}

如果您目前使用 CocoaPods 外掛程式來連接 Kotlin 框架，請先進行遷移。如果您的專案沒有 CocoaPods 相依性，請[略過此步驟](#connect-the-framework-to-your-project)。

### 從 CocoaPods 外掛程式遷移 {id="migrate-from-the-cocoapods-plugin"}

要從 CocoaPods 外掛程式遷移：

1. 在 Xcode 中，使用 **Product** | **Clean Build Folder** 或透過 <shortcut>Cmd + Shift + K</shortcut> 快速鍵清理組建目錄。
2. 在包含 Podfile 的目錄中，執行以下指令：

    ```none
   pod deintegrate
   ```

3. 從您的 `build.gradle(.kts)` 檔案中移除 `cocoapods {}` 區塊。
4. 刪除 `.podspec` 檔案和 Podfile。

### 將框架連接至您的專案 {id="connect-the-framework-to-your-project"}

要將多平台專案產生的 Kotlin 框架連接至您的 Xcode 專案：

1. 僅當宣告了 `binaries.framework` 配置選項時，才會註冊 `embedAndSignAppleFrameworkForXcode` 任務。在您的 Kotlin Multiplatform 專案中，請檢查 `build.gradle.kts` 檔案中的 iOS 目標宣告。
2. 在 Xcode 中，按兩下專案名稱以開啟 iOS 專案設定。
3. 在左側的 **Targets** 區段中選取您的目標，然後導覽至 **Build Phases** 標籤頁。
4. 點擊 **+** 並選取 **New Run Script Phase**。

   ![新增 Run Script 階段](xcode-run-script-phase-1.png){width=700}

5. 調整以下指令碼並將其貼入新階段的指令碼文字欄位中：

   ```bash
   if [ "YES" = "$OVERRIDE_KOTLIN_BUILD_IDE_SUPPORTED" ]; then
       echo "Skipping Gradle build task invocation due to OVERRIDE_KOTLIN_BUILD_IDE_SUPPORTED environment variable set to \"YES\""
       exit 0
   fi
   cd "<Path to the root of the multiplatform project>"
   ./gradlew :<Shared module name>:embedAndSignAppleFrameworkForXcode
   ```

   * 在 `cd` 指令中，指定通往 Kotlin Multiplatform 專案根目錄的路徑，例如 `$SRCROOT/..`。
   * 在 `./gradlew` 指令中，指定共享模組的名稱，例如 `:shared` 或 `:sharedUI`。

     如果共享程式碼是作為來自其他存儲庫的程式庫發佈的，這可以是一個存放在 iOS 應用程式存儲庫中的 umbrella 模組。請參閱 [iOS 應用程式的 Umbrella 模組放置](multiplatform-ios-umbrella-module-placement.md)。
   
   當您啟動 iOS 執行配置時，IntelliJ IDEA 和 Android Studio 會在開始 Xcode 組建之前建置 Kotlin 框架相依性，並將 `OVERRIDE_KOTLIN_BUILD_IDE_SUPPORTED` 環境變數設定為 "YES"。提供的 Shell 指令碼會檢查此變數，以防止在 Xcode 中再次建置 Kotlin 框架。
     
   > 當您為不支援此功能的專案啟動 iOS 執行配置時，IDE 會建議一個快速修正來設定組建防護。
   >
   {style="note"}

6. 停用 **Based on dependency analysis** 選項。

   ![新增指令碼](xcode-run-script-phase-2.png){width=700}

   這可確保 Xcode 在每次組建期間都會執行該指令碼，且不會每次都針對遺失的輸出相依性發出警告。

7. 將 **Run Script** 階段向上移動，放置在 **Compile Sources** 階段之前。

   ![拖動 Run Script 階段](xcode-run-script-phase-3.png){width=700}

8. 在 **Build Settings** 標籤頁上，停用 **Build Options** 下的 **User Script Sandboxing** 選項：

   ![使用者指令碼沙盒化](disable-sandboxing-in-xcode-project-settings.png){width=700}

   > 如果您在未先停用沙盒化的情況下組建了 iOS 專案，可能需要重新啟動 Gradle 常駐程式 (daemon)。停止可能已被沙盒化的 Gradle daemon 處理程序：
   > ```shell
   > ./gradlew --stop
   > ```
   >
   {style="tip"}

9. 在 Xcode 中組建專案。如果所有設定都正確，專案將成功組建。

> 如果您有不同於預設 `Debug` 或 `Release` 的自訂組建組態，請在 **Build Settings** 標籤頁中，於 **User-Defined** 下新增 `KOTLIN_FRAMEWORK_BUILD_TYPE` 設定，並將其設定為 `Debug` 或 `Release`。
>
{style="note"}

## 下一步？ {id="what-s-next"}

在使用 Swift Package Manager 時，您也可以利用本機整合優勢。[了解如何在本機套件中新增對 Kotlin 框架的相依性](multiplatform-spm-local-integration.md)。