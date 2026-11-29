[//]: # (title: Kotlin Multiplatform 專案中的 Lincheck)
[//]: # (description: 了解如何在多平台專案中設定 Lincheck 測試。)

Lincheck 可以與 [Kotlin Multiplatform](https://kotlinlang.org/docs/multiplatform/quickstart.html) 搭配使用，以測試以 JVM 為目標的程式碼。本文將引導你在 Kotlin Multiplatform 專案中設定 Lincheck 測試。

你將會：
* 設定專案以針對使用 JVM 的目標執行 Lincheck 測試。
* 建立在所有目標之間共用的計數器資料結構類別。
* 建立在所有目標之間共用的計數器測試，以及 JVM 特定的測試。
* 執行測試。

## 設定專案 {id="set-up-a-project"}

1. 在 IntelliJ IDEA 中建立一個[新的 Kotlin Multiplatform 專案](https://kotlinlang.org/docs/multiplatform/quickstart.html)。建立專案時，請確保：
   * **Include tests** 核取方塊已被勾選。
   * 你的專案具有以 JVM 為基礎（伺服器、桌面或 Android）的目標。你可以透過檢查 `shared/build.gradle.kts` 或 `core/build.gradle.kts` 檔案，來確認程式碼是否能針對 JVM 進行編譯：

     ```kotlin
     kotlin { 
         // ...
          
         jvm()
         
         // ...
         
         // If you have an Android target, the use of JVM is
         // configured in the `androidLibrary` section
         androidLibrary {
             // ...
             
             compilerOptions {
                 jvmTarget = JvmTarget.JVM_11
             }
         
         // ...
         
         }
     }
     ```
   
   > **伺服器/桌面 + Android** 以及 **伺服器/桌面 + Android + iOS** 專案
   > 
   > Kotlin 目前不支援[在 JVM 與 Android 目標之間共用程式碼](https://kotlinlang.org/docs/multiplatform/multiplatform-hierarchy.html#manual-configuration)。
   > 你將無法為你的平台建立共用測試，但仍可以使用[平台特定測試](https://kotlinlang.org/docs/multiplatform/multiplatform-run-tests.html#add-platform-specific-tests)透過 Lincheck 來測試程式碼。
   >
   > 如需更多關於 Lincheck 一般測試設定的詳細資訊，請閱讀[開始使用 Lincheck](lincheck-getting-started.md) 文章。
   {style="warning"}

2. 根據專案中的目標平台設定測試資料夾與 Lincheck 相依性：
   * [**桌面/Android + iOS**](#server-or-desktop-or-android-ios)
   * [**伺服器 + iOS、伺服器 + 桌面**、**伺服器 + 桌面 + iOS**](#server-desktop-android-ios)

### 桌面/Android + iOS {id="server-or-desktop-or-android-ios"}

平台特定測試的目錄會由 Kotlin Multiplatform 外掛程式自動建立。
例如，桌面目標的目錄為 `shared/src/jvmTest/kotlin`。

將 Lincheck 相依性新增至平台特定的[測試原始碼集](https://kotlinlang.org/docs/multiplatform/multiplatform-add-dependencies.html#kotlinx-libraries)，並將 `kotlin.test` 相依性新增至 `commonTest` 原始碼集：

<tabs>
<tab id="desktop" title="Desktop">
    <code-block lang="Kotlin">
    // shared/build.gradle.kts
    kotlin {
        sourceSets {
            commonTest.dependencies {
                implementation(libs.kotlin.test)
            }
            jvmTest {
                implementation("org.jetbrains.lincheck:lincheck:%lincheckVersion%")
            }
        }
    }
    </code-block>
</tab>
<tab id="android" title="Android">
    <code-block lang="Kotlin">
    // shared/build.gradle.kts
    kotlin {
        sourceSets {
            commonTest.dependencies {
                implementation(libs.kotlin.test)
            }
            getByName("androidHostTest").dependencies {
                implementation("org.jetbrains.lincheck:lincheck:%lincheckVersion%")
            }
        }
    }
    </code-block>
</tab>
</tabs>

### 伺服器 + iOS、伺服器 + 桌面、伺服器 + 桌面 + iOS {id="server-desktop-android-ios"}

1. 建立 `core/src/jvmTest/kotlin` 目錄。Gradle 將會為所有使用 JVM 的平台執行此目錄中的測試。

   具有桌面目標的專案也有一個 `shared/src/jvmTest/kotlin` 目錄，你也可以改用該目錄。
   然而，建議將與伺服器和桌面/iOS 目標皆相關的程式碼放置在 `core` 目錄中。 

   如果你有桌面目標並建立了 `core/src/jvmTest/kotlin` 目錄，請刪除 `shared/src/jvmTest/kotlin` 目錄。
2. 將 Lincheck 相依性新增至 `jvmTest` 原始碼集，並將 `kotlin.test` 相依性新增至 `commonTest` 原始碼集：

   ```kotlin
   // core/build.gradle.kts
   kotlin {
       // ...
       sourceSets {
           // ...
           commonTest.dependencies {
               implementation(libs.kotlin.test)
           }
           jvmTest.dependencies {
               implementation("org.jetbrains.lincheck:lincheck:%lincheckVersion%")
           }
       }
   }
   ```

## 建立共用類別 {id="create-shared-classes"}

建立實作在所有目標之間共用的計數器資料結構類別：

1. 在 `core/src/commonMain` 或 `shared/src/commonMain` 目錄中建立 `UnsafeCounter.kt` 檔案：

   ```kotlin
   ```
   { src="kotlinx-lincheck/UnsafeCounterTests.kt" include-symbol="UnsafeCounter" }

2. 在同一個目錄中建立 `SafeCounter.kt` 檔案：

   ```kotlin
   ```
   { src="kotlinx-lincheck/SafeCounterTests.kt" include-lines="6-7,10-18" }

## 編寫共用測試 {id="write-shared-tests"}

編寫[針對所有目標執行](https://kotlinlang.org/docs/multiplatform/multiplatform-run-tests.html#add-tests)的測試：

1. 在 `core/src/commonTest` 或 `shared/src/commonTest` 目錄中建立 `UnsafeCounterTest.kt` 檔案：
   
   ```kotlin
   ```
   { src="kotlinx-lincheck/UnsafeCounterTests.kt" include-lines="6-8,17-25" }

2. 在同一個目錄中建立 `SafeCounterTest.kt` 檔案：

   ```kotlin
   ```
   { src="kotlinx-lincheck/SafeCounterTests.kt" include-lines="8-10,20-28" }
   
## 編寫 JVM 特定測試 {id="write-jvm-specific-tests"}

編寫[僅針對以 JVM 為目標的平台執行](https://kotlinlang.org/docs/multiplatform/multiplatform-run-tests.html#add-platform-specific-tests)的測試：

1. 在 [JVM 特定測試的測試目錄](#set-up-a-project)中建立 `UnsafeCounterConcurrentTest.kt` 檔案：

   * Android + iOS – `shared/src/androidHostTest/kotlin`
   * 桌面 + iOS – `shared/src/jvmTest/kotlin`
   * 任何具有伺服器目標的專案 – `core/src/jvmTest/kotlin`

   ```kotlin
   ```
   { src="kotlinx-lincheck/UnsafeCounterTests.kt" include-lines="3-6,26-40" }

2. 在同一個目錄中建立 `SafeCounterConcurrentTest.kt` 檔案：

   ```kotlin
   ```
   { src="kotlinx-lincheck/SafeCounterTests.kt" include-lines="3-5,8,29-43" }

## 執行測試 {id="run-the-tests"}

至此，你的專案應該已具備計數器資料結構的共用實作、共用測試，以及針對計數器的 JVM 特定測試。專案的目錄結構應如下所示：

<tabs>
<tab title="Android + iOS">
   <img src="android-ios-structure.png" 
        alt="Android 和 iOS 平台的專案檔案結構螢幕截圖。"
        width="300"/>
</tab>
<tab title="Server + iOS">
   <img src="server-ios-structure.png" 
        alt="伺服器和 iOS 平台的專案檔案結構螢幕截圖。"
        width="300"/>
</tab>
<tab title="Desktop + iOS">
   <img src="desktop-ios-structure.png" 
        alt="桌面和 iOS 平台的專案檔案結構螢幕截圖。"
        width="300"/>
</tab>
<tab title="Server + Desktop + iOS">
   <img src="server-desktop-ios-structure.png" 
        alt="伺服器、桌面和 iOS 平台的專案檔案結構螢幕截圖。"
        width="300"/>
</tab>
</tabs>

你可以從操作功能表、使用快速鍵或透過執行 Gradle 任務來執行個別測試。
如果你執行 `allTests` Gradle 任務，專案中的每個測試都將使用相對應的測試執行器執行：

![IntelliJ IDEA 中醒目提示 **Tasks | Verification | allTests** 任務的 Gradle 外掛程式螢幕截圖。](gradle-all-tests.png){width=300}

例如，JVM 特定測試會使用 JVM 測試執行器執行：

![測試執行報告的螢幕截圖。Lincheck 測試標有 `jvm` 標籤。](tests-executed-with-jvm.png){width=300}

## 對 JVM 以外平台的支援 {id="support-for-platforms-other-than-the-jvm"}

Lincheck 未來不太可能支援其他平台。

Lincheck 高度依賴 JVM 進行[位元組碼操作](lincheck-testing-strategies.md#model-checking)，這使得模型檢查難以在其他平台上實作。此外，同時在多個平台上使用模型檢查幾乎沒有實質價值，因為 Lincheck 是在確定性沙盒環境中測試程式碼，無論在哪個平台上，測試結果都是相同的。

## 請參閱 {id="see-also"}

* [進一步了解](https://kotlinlang.org/docs/multiplatform/get-started.html) [Kotlin Multiplatform](https://kotlinlang.org/docs/multiplatform/get-started.html)
* 探索 [Lincheck 文件](lincheck-getting-started.md)