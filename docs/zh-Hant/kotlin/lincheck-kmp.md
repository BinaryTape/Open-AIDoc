[//]: # (title: Kotlin Multiplatform 專案中的 Lincheck)
[//]: # (description: 了解如何在多平台專案中設定 Lincheck 測試。)

Lincheck 可與 [Kotlin Multiplatform](https://kotlinlang.org/docs/multiplatform/quickstart.html) 搭配使用，以測試針對 JVM 的程式碼。本文將引導你如何在 Kotlin Multiplatform 專案中設定 Lincheck 測試。

你將會：
* 設定專案以針對使用 JVM 的目標執行 Lincheck 測試。
* 建立在所有目標之間共用的計數器資料結構類別。
* 建立在所有目標之間共用的計數器測試，以及 JVM 專屬的測試。
* 執行測試。

## 設定專案 {id="set-up-a-project"}

1. 在 IntelliJ IDEA 中建立[新的 Kotlin Multiplatform 專案](https://kotlinlang.org/docs/multiplatform/quickstart.html)。建立專案時，請確認：
   * 已勾選 **Include tests** 核取方塊。
   * 你的專案具有以 JVM 為基礎的目標（伺服器、桌面或 Android）。你可以透過檢查 `shared/build.gradle.kts` 或 `core/build.gradle.kts` 檔案，確認程式碼是否針對 JVM 進行編譯：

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
   
   > **伺服器/桌面 + Android** 與 **伺服器/桌面 + Android + iOS** 專案
   > 
   > Kotlin 目前不支援[在 JVM 與 Android 目標之間共用程式碼](https://kotlinlang.org/docs/multiplatform/multiplatform-hierarchy.html#manual-configuration)。
   > 你將無法為這些平台建立共用測試，但你仍然可以使用 [平台專屬測試](https://kotlinlang.org/docs/multiplatform/multiplatform-run-tests.html#add-platform-specific-tests) 透過 Lincheck 測試程式碼。
   >
   > 如需 Lincheck 一般測試設定的詳細資訊，請閱讀[開始使用 Lincheck](lincheck-getting-started.md) 文章。
   {style="warning"}

2. 根據專案中的目標平台設定測試資料夾與 Lincheck 相依性：
   * [**桌面/Android + iOS**](#server-or-desktop-or-android-ios)
   * [**伺服器 + iOS、伺服器 + 桌面**、**伺服器 + 桌面 + iOS**](#server-desktop-android-ios)

### 桌面/Android + iOS {id="server-or-desktop-or-android-ios"}

平台專屬測試的目錄會由 Kotlin Multiplatform 外掛程式自動建立。
例如，對於桌面目標，該目錄為 `shared/src/jvmTest/kotlin`。

在平台專屬的[測試原始碼集](https://kotlinlang.org/docs/multiplatform/multiplatform-add-dependencies.html#kotlinx-libraries)中新增 Lincheck 相依性，並在 `commonTest` 原始碼集中新增 `kotlin.test` 相依性：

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

1. 建立 `core/src/jvmTest/kotlin` 目錄。Gradle 將針對所有使用 JVM 的平台執行該目錄中的測試。

   具有桌面目標的專案也會有 `shared/src/jvmTest/kotlin` 目錄，你也可以改用該目錄。
   然而，建議將與伺服器和桌面/iOS 目標皆相關的程式碼放在 `core` 目錄中。

   如果你有桌面目標並建立了 `core/src/jvmTest/kotlin` 目錄，請刪除 `shared/src/jvmTest/kotlin` 目錄。
2. 在 `jvmTest` 原始碼集中新增 Lincheck 相依性，並在 `commonTest` 原始碼集中新增 `kotlin.test` 相依性：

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

建立實作計數器資料結構且在所有目標之間共用的類別：

1. 在 `core/src/commonMain` 或 `shared/src/commonMain` 目錄中建立 `UnsafeCounter.kt` 檔案：

   ```kotlin
   class UnsafeCounter {
       private var value: Int = 0
   
       fun inc() = value++
   
       fun get(): Int = value
   }
   ```

2. 在相同的目錄中建立 `SafeCounter.kt` 檔案：

   ```kotlin
   import kotlin.concurrent.atomics.AtomicInt
   import kotlin.concurrent.atomics.ExperimentalAtomicApi
   
   @OptIn(ExperimentalAtomicApi::class)
   class SafeCounter {
       private var value = AtomicInt(0)
   
       fun inc() = value.addAndFetch(1)
   
       fun get(): Int = value.load()
   }
   ```

## 撰寫共用測試 {id="write-shared-tests"}

撰寫[針對所有目標執行](https://kotlinlang.org/docs/multiplatform/multiplatform-run-tests.html#add-tests)的測試：

1. 在 `core/src/commonTest` 或 `shared/src/commonTest` 目錄中建立 `UnsafeCounterTest.kt` 檔案：
   
   ```kotlin
   import kotlin.test.Test
   import kotlin.test.assertEquals
   
   class UnsafeCounterTest {
       @Test
       fun testIncrement() {
           val counter = UnsafeCounter()
           assertEquals(0, counter.get(), "Initial value should be 0")
           counter.inc()
           assertEquals(1, counter.get(), "Value after one increment should be 1")
       }
   }
   ```

2. 在相同的目錄中建立 `SafeCounterTest.kt` 檔案：

   ```kotlin
   import kotlin.test.Test
   import kotlin.test.assertEquals
   
   class SafeCounterTest {
       @Test
       fun testIncrement() {
           val counter = SafeCounter()
           assertEquals(0, counter.get(), "Initial value should be 0")
           counter.inc()
           assertEquals(1, counter.get(), "Value after one increment should be 1")
       }
   }
   ```
   
## 撰寫 JVM 專屬測試 {id="write-jvm-specific-tests"}

撰寫[僅針對使用 JVM 的平台執行](https://kotlinlang.org/docs/multiplatform/multiplatform-run-tests.html#add-platform-specific-tests)的測試：

1. 在 [JVM 專屬測試目錄](#set-up-a-project)中建立 `UnsafeCounterConcurrentTest.kt` 檔案：

   * Android + iOS – `shared/src/androidHostTest/kotlin`
   * 桌面 + iOS – `shared/src/jvmTest/kotlin`
   * 任何具有伺服器目標的專案 – `core/src/jvmTest/kotlin`

   ```kotlin
   import org.jetbrains.lincheck.Lincheck
   import org.jetbrains.lincheck.LincheckSettings
   import org.jetbrains.lincheck.datastructures.Operation
   import kotlin.test.Test
   
   class UnsafeCounterConcurrentTest {
       private val c = UnsafeCounter()
   
       @Operation
       fun inc() = c.inc()
   
       @Operation
       fun get() = c.get()
   
       @Test
       fun modelCheckingTest() {
           Lincheck.runConcurrentTest(LincheckSettings { modelChecking() }, this::class)
       }
   }
   ```

2. 在相同的目錄中建立 `SafeCounterConcurrentTest.kt` 檔案：

   ```kotlin
   import org.jetbrains.lincheck.Lincheck
   import org.jetbrains.lincheck.LincheckSettings
   import org.jetbrains.lincheck.datastructures.Operation
   import kotlin.test.Test
   
   class SafeCounterConcurrentTest {
       private val c = SafeCounter()
   
       @Operation
       fun inc() = c.inc()
   
       @Operation
       fun get() = c.get()
   
       @Test
       fun modelCheckingTest() {
           Lincheck.runConcurrentTest(LincheckSettings { modelChecking() }, this::class)
       }
   }
   ```

## 執行測試 {id="run-the-tests"}

此時，你的專案應該已具備計數器資料結構的共用實作、共用測試，以及計數器的 JVM 專屬測試。專案的目錄結構應如下所示：

<tabs>
<tab title="Android + iOS">
   <img src="android-ios-structure.png" 
        alt="Android 與 iOS 平台的專案檔案結構螢幕截圖。"
        width="300"/>
</tab>
<tab title="Server + iOS">
   <img src="server-ios-structure.png" 
        alt="伺服器與 iOS 平台的專案檔案結構螢幕截圖。"
        width="300"/>
</tab>
<tab title="Desktop + iOS">
   <img src="desktop-ios-structure.png" 
        alt="桌面與 iOS 平台的專案檔案結構螢幕截圖。"
        width="300"/>
</tab>
<tab title="Server + Desktop + iOS">
   <img src="server-desktop-ios-structure.png" 
        alt="伺服器、桌面與 iOS 平台的專案檔案結構螢幕截圖。"
        width="300"/>
</tab>
</tabs>

你可以從操作功能表、使用快速鍵或透過執行 Gradle 任務來執行個別測試。
如果你執行 `allTests` Gradle 任務，專案中的每個測試都將使用對應的測試執行器來執行：

![IntelliJ IDEA 中的 Gradle 外掛程式螢幕截圖，其中醒目提示了 **Tasks | Verification | allTests** 任務。](gradle-all-tests.png){width=300}

例如，JVM 專屬測試會使用 JVM 測試執行器來執行：

![測試執行報告的螢幕截圖。Lincheck 測試標有 `jvm` 標籤。](tests-executed-with-jvm.png){width=300}

## 對 JVM 以外平台的支援 {id="support-for-platforms-other-than-the-jvm"}

Lincheck 未來不太可能支援其他平台。

Lincheck 極度依賴 JVM 進行[位元組碼操作](lincheck-testing-strategies.md#model-checking)，這使得在其他平台上實作模型檢查具有相當大的挑戰性。此外，同時對多個平台使用模型檢查的價值不大，因為 Lincheck 是在確定性沙盒環境中測試程式碼，無論在哪個平台上，測試結果都是相同的。

## 另請參閱 {id="see-also"}

* 進一步了解 [Kotlin Multiplatform](https://kotlinlang.org/docs/multiplatform/get-started.html)
* 探索 [Lincheck 文件](lincheck-getting-started.md)