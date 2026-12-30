[//]: # (title: 建議的 Kotlin Multiplatform 專案結構)
<show-structure for="chapter,procedure" depth="3"/>

對[基本](multiplatform-discover-project.md)與[進階](multiplatform-advanced-project-structure.md)專案結構概念的總覽，應該能讓您對原始碼集和相依性管理有所了解。
那麼，用於組織原始碼集並依賴這些相依性的模組又是如何運作的呢？

> 本文專門討論 KMP 專案。
> 若要全面了解模組化決策的相關資訊，請參閱 [Android 模組化簡介](https://developer.android.com/topic/modularization)。

## 最佳模組結構 {id="optimal-module-structure"}

最佳的模組結構可能會根據您的目標和所需的 target 而有所不同。
您可以分析 KMP IDE 外掛程式精靈在不同設定和目標組合下的輸出，
以了解我們在預設情況下是如何組織專案的。

一般方法可概述如下：
* 應用程式的進入點應包含在獨立的模組中，每個模組各自依賴必要的共用程式碼模組。
* 共用程式碼通常分為商業邏輯和 UI，其策略是避免不必要的相依性：
  * 如果由 KMP 專案產生的所有應用程式都使用共用的 UI 程式碼以及共用的商業邏輯，
    那麼為所有共用程式碼使用單一 `shared` 模組就足夠了。
  * 如果您的任何一個應用程式的 UI 是使用原生程式碼編寫的（例如，您使用純 Swift 實作了 iOS UI），
    那麼將 UI 程式碼與商業邏輯分開是有意義的，這樣可以避免在不需要的地方引入 Compose Multiplatform 相依性。
    因此，您可以擁有 `sharedLogic` 和 `sharedUI` 模組，並視需要將它們作為相依項新增至進入點模組。
* 如果您的專案包含應與用戶端應用程式共用邏輯的伺服器程式碼，建議的組織方式為：
  * 一個包含進入點模組和用戶端通用程式碼模組的 `app` 資料夾，按上述方式組織。
  * 一個包含伺服器專用程式碼的 `server` 模組。
  * 一個用於伺服器與用戶端之間共用程式碼（例如模型與驗證）的 `core` 模組。

如果您的專案使用較舊的結構，將應用程式進入點和共用程式碼包含在單一模組中，
您可以依照以下指南將進入點擷取到獨立的模組中。

> 如果您打算使用 Android Gradle 外掛程式 9 或更新版本，則必須將 Android 應用程式進入點與通用程式碼分開。
> 詳細資訊請參閱我們的 [AGP 9 遷移文章](multiplatform-project-agp-9-migration.md)。
> 
{style="note"}

## 為應用程式進入點建立獨立模組 {id="creating-separate-modules-for-app-entry-points"}

我們將用來說明轉換至建議結構的範例專案是一個較舊的 Compose Multiplatform 範例，
該範例可在範例存儲庫的 [old-project-structure](https://github.com/kotlin-hands-on/get-started-with-cm/tree/old-project-structure)
分支中找到。

該範例由包含所有共用程式碼和 KMP 進入點的單一 Gradle 模組 (`composeApp`)，
以及包含 iOS 專案程式碼與設定的 `iosApp` 資料夾組成。

若要將進入點擷取到其自己的模組中，您需要建立該模組、移動程式碼，
並相應地調整新模組和通用程式碼模組的組態。

### Android 應用程式進入點模組 {id="android-app"}

#### 建立並設定 Android 應用程式模組 {id="create-and-configure-the-android-app-module"}

若要建立 Android 應用程式模組 (`androidApp`)：

1. 在專案根目錄下建立 `androidApp` 目錄。
2. 在該目錄內，建立一個空的 `build.gradle.kts` 檔案和 `src` 目錄。
3. 透過在 `settings.gradle.kts` 檔案末尾新增此行，將新模組新增至專案設定中：

    ```kotlin
    include(":androidApp")
    ```
4. 在主選單中選取 **Build | Sync Project with Gradle Files**，或點擊編輯器中的 Gradle 重新整理按鈕。

#### 設定 Android 應用程式的建置指令碼 {id="configure-the-build-script-for-the-android-app"}

為新模組設定 Gradle 建置指令碼：

1. 在 `gradle/libs.versions.toml` 檔案中，將 Kotlin Android Gradle 外掛程式新增至版本目錄 (version catalog)：

    ```toml
    [plugins]
    kotlinAndroid = { id = "org.jetbrains.kotlin.android", version.ref = "kotlin" }
    ```

2. 在 `androidApp/build.gradle.kts` 檔案中，指定 Android 應用程式模組所需的外掛程式：

    ```kotlin
    plugins {
       alias(libs.plugins.kotlinAndroid)
       alias(libs.plugins.androidApplication)
       alias(libs.plugins.composeMultiplatform)
       alias(libs.plugins.composeCompiler)
    }
    ```

3. 確保所有這些外掛程式都在**根** `build.gradle.kts` 檔案中被提及：

    ```kotlin
    plugins {
        alias(libs.plugins.kotlinAndroid) apply false
        alias(libs.plugins.androidApplication) apply false
        alias(libs.plugins.composeMultiplatform) apply false
        alias(libs.plugins.composeCompiler) apply false
        // ...
    }
    ```

4. 若要新增必要的相依性，請從 `composeApp` 建置指令碼的 `androidMain.dependencies {}` 區塊複製現有的相依項，
   並新增對 `composeApp` 模組本身的相依性。
   在此範例中，結果應如下所示：

   ```kotlin
   kotlin {
       dependencies { 
           implementation(projects.composeApp)
           implementation(libs.androidx.activity.compose)
           implementation(libs.compose.uiToolingPreview)
       }
   }
   ```

5. 將包含 Android 專用設定的整個 `android {}` 區塊從 `composeApp/build.gradle.kts`
   檔案複製到 `androidApp/build.gradle.kts` 檔案中。

6. 將編譯器選項從 `composeApp/build.gradle.kts` 檔案的 `androidTarget {}` 區塊複製到
   `androidApp/build.gradle.kts` 檔案的 `target {}` 區塊：

    ```kotlin
    kotlin {
        target {
            compilerOptions {
                jvmTarget.set(JvmTarget.JVM_11)
            }
        }
    }
    ```

   > 如果在 `composeApp` 建置指令碼中設定了任何其他外掛程式或屬性，
   > 請務必也將它們遷移到 `androidApp` 建置指令碼中。
   >
   {style="note"}

7. 將 `composeApp` 模組的組態從 Android 應用程式變更為 Android 程式庫，
   因為它實際上轉變成了程式庫。在 `composeApp/build.gradle.kts` 中：
   * 變更對 Gradle 外掛程式的參照：

       <compare type="top-bottom">
          <code-block lang="kotlin" code="              alias(libs.plugins.androidApplication)"/>
          <code-block lang="kotlin" code="              alias(libs.plugins.androidLibrary)"/>
       </compare>

    * 從 `android.defaultConfig {}` 區塊中移除 application 屬性行：

      <compare type="top-bottom">
          <code-block lang="kotlin" code="              defaultConfig {&#10;                  applicationId = &quot;com.jetbrains.demo&quot;&#10;                  minSdk = libs.versions.android.minSdk.get().toInt()&#10;                  targetSdk = libs.versions.android.targetSdk.get().toInt()&#10;                  versionCode = 1&#10;                  versionName = &quot;1.0&quot;&#10;              }"/>
          <code-block lang="kotlin" code="              defaultConfig {&#10;                  minSdk = libs.versions.android.minSdk.get().toInt()&#10;              }"/>
       </compare>

8. 在主選單中選取 **Build | Sync Project with Gradle Files**，或點擊編輯器中的 Gradle 重新整理按鈕。

#### 移動程式碼並執行 Android 應用程式 {id="move-the-code-and-run-the-android-app"}

1. 將 `composeApp/src/androidMain` 目錄移動到 `androidApp/src/` 目錄中，
   但請記住哪些程式碼應保持跨平台：

   * 進入點程式碼（例如我們範例中的 `MainActivity.kt`）必須位於 `androidApp` 模組中，才能正確建置 Android 應用程式。
   * 所有[預期宣告與實際宣告](https://kotlinlang.org/docs/multiplatform/multiplatform-expect-actual.html)
     必須保留在通用模組（在我們的範例中為 `composeApp`）的原始碼集中，以便對所有平台可用。
     當您設定了 `androidApp` 對 `composeApp` 的相依性後，這些宣告在進入點程式碼中也將可用。

2. 將 `androidApp/src/androidMain` 目錄重新命名為 `main`。
3. 如果一切設定正確，`androidApp/src/main/.../MainActivity.kt` 檔案中的匯入即可正常運作，
   且程式碼能夠編譯成功。
4. 當您使用 IntelliJ IDEA 或 Android Studio 時，IDE 會識別新模組並自動建立新的運行配置 **androidApp**。
   如果未自動建立，請手動修改 **composeApp** Android 運行配置：
   1. 在運行配置下拉選單中，選取 **Edit Configurations**。
   2. 在 **Android** 類別中找到 **composeApp** 設定。
   3. 在 **General | Module** 欄位中，將 `demo.composeApp` 變更為 `demo.androidApp`。
5. 啟動新的運行配置以確保應用程式如預期執行。
6. 如果一切運作正常，請在 `composeApp/build.gradle.kts` 檔案中移除 `kotlin.sourceSets.androidMain.dependencies {}` 區塊。

您已成功將 Android 進入點擷取到獨立的模組中。
現在更新通用程式碼模組以使用新的 Android-KMP 程式庫外掛程式。

### 桌面 JVM 應用程式 {id="desktop-jvm-app"}

#### 建立並設定桌面應用程式模組 {id="create-and-configure-the-desktop-app-module"}

若要建立桌面應用程式模組 (`desktopApp`)：

1. 在專案根目錄下建立 `desktopApp` 目錄。
2. 在該目錄內，建立一個空的 `build.gradle.kts` 檔案和 `src` 目錄。
3. 透過新增此行，將新模組新增至 `settings.gradle.kts` 檔案的專案設定中：

    ```kotlin
    include(":desktopApp")
    ```

#### 設定桌面應用程式的建置指令碼 {id="configure-the-build-script-for-the-desktop-app"}

若要使桌面應用程式的建置指令碼運作：

1. 在 `gradle/libs.versions.toml` 檔案中，將 Kotlin JVM Gradle 外掛程式新增至版本目錄：

    ```toml
    [plugins]
    kotlinJvm = { id = "org.jetbrains.kotlin.jvm", version.ref = "kotlin" }
    ```

2. 在 `desktopApp/build.gradle.kts` 檔案中，指定共用 UI 模組所需的外掛程式：

    ```kotlin
    plugins {
       alias(libs.plugins.kotlinJvm)
       alias(libs.plugins.composeMultiplatform)
       alias(libs.plugins.composeCompiler)
    }
    ```

3. 確保所有這些外掛程式都在**根** `build.gradle.kts` 檔案中被提及：

    ```kotlin
    plugins {
        alias(libs.plugins.kotlinJvm) apply false
        alias(libs.plugins.composeMultiplatform) apply false
        alias(libs.plugins.composeCompiler) apply false
        // ...
    }
    ```

4. 若要新增對其他模組的必要相依性，請從 `composeApp` 建置指令碼的
   `commonMain.dependencies {}` 和 `jvmMain.dependencies {}` 區塊中複製現有的相依項。
   在此範例中，最終結果應如下所示：

   ```kotlin
   kotlin {
       dependencies { 
           implementation(projects.sharedLogic)
           implementation(projects.sharedUI)
           implementation("org.jetbrains.compose.ui:ui:%org.jetbrains.compose%")
           implementation(libs.kotlinx.coroutinesSwing)
       }
   }
   ```

5. 將包含桌面專用設定的 `compose.desktop {}` 區塊從 `composeApp/build.gradle.kts`
   檔案複製到 `desktopApp/build.gradle.kts` 檔案：

    ```kotlin
    compose.desktop {
        application {
            mainClass = "compose.project.demo.MainKt"

            nativeDistributions {
                targetFormats(TargetFormat.Dmg, TargetFormat.Msi, TargetFormat.Deb)
                packageName = "compose.project.demo"
                packageVersion = "1.0.0"
            }
        }
    }
    ```
6. 在主選單中選取 **Build | Sync Project with Gradle Files**，或點擊編輯器中的 Gradle 重新整理按鈕。

#### 移動程式碼並執行桌面應用程式 {id="move-the-code-and-run-the-desktop-app"}

設定完成後，將桌面應用程式的程式碼移至新目錄：

1. 在 `desktopApp/src` 目錄中，建立一個新的 `main` 目錄。
2. 將 `composeApp/src/jvmMain/kotlin` 目錄移動到 `desktopApp/src/main/` 目錄中：
   套件座標必須與 `compose.desktop {}` 設定保持一致，這一點非常重要。
3. 如果一切設定正確，`desktopApp/src/main/.../main.kt` 檔案中的匯入即可正常運作，
   且程式碼能夠編譯成功。
4. 若要執行桌面應用程式，請修改 **composeApp [jvm]** 運行配置：
   1. 在運行配置下拉選單中，選取 **Edit Configurations**。
   2. 在 **Gradle** 類別中找到 **composeApp [jvm]** 設定。
   3. 在 **Gradle project** 欄位中，將 `ComposeDemo:composeApp` 變更為 `ComposeDemo:desktopApp`。
5. 啟動更新後的設定，以確保應用程式如預期執行。
6. 如果一切運作正常：
   * 刪除 `composeApp/src/jvmMain` 目錄。
   * 在 `composeApp/build.gradle.kts` 檔案中，移除與桌面相關的程式碼：
       * `compose.desktop {}` 區塊，
       * Kotlin `sourceSets {}` 區塊內的 `jvmMain.dependencies {}` 區塊，
       * `kotlin {}` 區塊內的 `jvm()` target 宣告。

### Web 應用程式 {id="web-app"}

#### 建立並設定 Web 應用程式模組 {id="create-and-configure-the-web-app-module"}

若要建立 Web 應用程式模組 (`webApp`)：

1. 在專案根目錄下建立 `webApp` 目錄。
2. 在該目錄內，建立一個空的 `build.gradle.kts` 檔案和 `src` 目錄。
3. 透過在檔案末尾新增此行，將新模組新增至 `settings.gradle.kts` 檔案中的專案設定：

    ```kotlin
    include(":webApp")
    ```

#### 設定 Web 應用程式的建置指令碼 {id="configure-the-build-script-for-the-web-app"}

若要使 Web 應用程式的建置指令碼運作：

1. 在 `webApp/build.gradle.kts` 檔案中，指定共用 UI 模組所需的外掛程式：

        ```kotlin
        plugins {
           alias(libs.plugins.kotlinMultiplatform)
           alias(libs.plugins.composeMultiplatform)
           alias(libs.plugins.composeCompiler)
        }
        ```

2. 確保所有這些外掛程式都在**根** `build.gradle.kts` 檔案中被提及：

    ```kotlin
    plugins {
        alias(libs.plugins.kotlinMultiplatform) apply false
        alias(libs.plugins.composeMultiplatform) apply false
        alias(libs.plugins.composeCompiler) apply false
        // ...
    }
    ```

3. 將 JavaScript 和 Wasm target 宣告從 `composeApp/build.gradle.kts` 檔案複製到
   `webApp/build.gradle.kts` 檔案中的 `kotlin {}` 區塊：

    ```kotlin
    kotlin {
        js {
            browser()
            binaries.executable()
        }

        @OptIn(ExperimentalWasmDsl::class)
        wasmJs {
            browser()
            binaries.executable()
        }
    }
    ```

4. 新增對其他模組的必要相依性：

   ```kotlin
   kotlin {
       sourceSets {
           commonMain.dependencies { 
               implementation(projects.sharedLogic)
               // 提供必要的進入點 API
               implementation(compose.ui)
           }
       }
   }
   ```

5. 在主選單中選取 **Build | Sync Project with Gradle Files**，或點擊編輯器中的 Gradle 重新整理按鈕。

#### 移動程式碼並執行 Web 應用程式 {id="move-the-code-and-run-the-web-app"}

設定完成後，將 Web 應用程式的程式碼移至新目錄：

1. 將整個 `composeApp/src/webMain` 目錄移動到 `webApp/src` 目錄中。
   如果一切設定正確，`webApp/src/webMain/.../main.kt` 檔案中的匯入即可正常運作，
   且程式碼能夠編譯成功。
2. 在 `webApp/src/webMain/resources/index.html` 檔案中更新指令碼名稱：從 `composeApp.js` 改為 `webApp.js`。
3. 若要執行 Web 應用程式，請修改 **composeApp [wasmJs]** 運行配置：
    1. 在運行配置下拉選單中，選取 **Edit Configurations**。
    2. 在 **Gradle** 類別中找到 **composeApp [wasmJs]** 設定。
    3. 在 **Gradle project** 欄位中，將 `ComposeDemo:composeApp` 變更為 `ComposeDemo:webApp`。
4. 對 **composeApp [js]** 重複上述步驟，以便也能執行 JavaScript 版本。
5. 啟動運行配置以確保應用程式如預期執行。
6. 如果一切運作正常：
    * 刪除 `composeApp/src/webMain` 目錄。
    * 在 `composeApp/build.gradle.kts` 檔案中，移除與 Web 相關的程式碼：
        * Kotlin `sourceSets {}` 區塊內的 `webMain.dependencies {}` 區塊，
        * `kotlin {}` 區塊內的 `js {}` 和 `wasmJs {}` target 宣告。

### 設定共用模組 {id="configure-the-shared-module"}

在範例應用程式中，UI 和商業邏輯程式碼都是共用的，因此它只需要一個共用模組
來存放所有通用程式碼：您可以直接將 `composeApp` 重新調整用途，作為通用程式碼模組。

[//]: # (TODO 如需其他專案設定以及處理方式的總覽，請參閱我們關於新建議專案結構的部落格文章 [link])

在 Gradle 設定中，唯一與進入點模組的連線無關且需要調整的，是新的 Android Library Gradle 外掛程式。
這個新外掛程式專為多平台專案構建，且是使用 AGP 9 及更新版本所必需的。

以下是必要的變更：

1. 在 `gradle/libs.versions.toml` 中，
   將 Android-KMP 程式庫外掛程式新增至版本目錄：

    ```toml
    [plugins]
    androidMultiplatformLibrary = { id = "com.android.kotlin.multiplatform.library", version.ref = "agp" }
    ```

2. 在 `composeApp/build.gradle.kts` 檔案中，新增共用 UI 模組所需的外掛程式：

    ```kotlin
    plugins {
       alias(libs.plugins.kotlinMultiplatform)
       alias(libs.plugins.androidMultiplatformLibrary)
       alias(libs.plugins.composeMultiplatform)
       alias(libs.plugins.composeCompiler)
    }
    ```
3. 在根目錄的 `build.gradle.kts` 檔案中，新增以下程式碼以避免套用外掛程式時發生衝突：

    ```kotlin
    alias(libs.plugins.androidMultiplatformLibrary) apply false
    ```
4. 在 `composeApp/build.gradle.kts` 檔案中，用 `kotlin.androidLibrary {}` 區塊取代 `kotlin.androidTarget {}` 區塊：

    ```kotlin
    androidLibrary {
        namespace = "compose.project.demo.composedemo"
        compileSdk = libs.versions.android.compileSdk.get().toInt()
    
        compilerOptions {
            jvmTarget = JvmTarget.JVM_11
        }
    
        androidResources {
            enable = true
        }
    }
    ```
5. 從 `composeApp/build.gradle.kts` 檔案中移除根層級的 `android {}` 區塊。
6. 移除 `androidMain` 相依項，因為所有程式碼都已移至 app 模組：
   刪除 `kotlin.sourceSets.androidMain.dependencies {}` 區塊。
7. 檢查 Android 應用程式是否如預期執行。

### （選用）分離共用邏輯與共用 UI {collapsible="true" id="optional-separate-shared-logic-and-shared-ui"}

如果專案中的某些 target 實作了原生 UI，將通用程式碼
分離為 `sharedLogic` 和 `sharedUI` 模組可能是個好主意，這樣具有原生 UI 的應用程式模組就不需要依賴 Compose Multiplatform
即可使用共用程式碼。

以下是基於同一範例應用程式的處理方式範例。

#### 建立共用邏輯模組 {id="create-a-shared-logic-module"}

在實際建立模組之前，您需要確定什麼是商業邏輯，即哪些程式碼是同時獨立於 UI 與平台的。
在此範例中，唯一的候選者是 `currentTimeAt()` 函式，它會傳回特定位置與時區的準確時間。
相比之下，`Country` 資料類別依賴 Compose Multiplatform 的 `DrawableResource`，無法與 UI 程式碼分離。

> 如果您的專案已經有 `shared` 模組（例如因為您沒有共用所有 UI 程式碼），
> 那麼您可以使用該模組來代替 `sharedLogic`。
> 將其重新命名以便更清楚地區分共用邏輯與 UI 也許是個不錯的做法。
> 
{style="note"}

將相應程式碼隔離到 `sharedLogic` 模組中：

1. 在專案根目錄下建立 `sharedLogic` 目錄。
2. 在該目錄內，建立一個空的 `build.gradle.kts` 檔案和 `src` 目錄。
3. 透過在 `settings.gradle.kts` 檔案末尾新增此行，將新模組新增至該檔案中：

    ```kotlin
    include(":sharedLogic")
    ```
4. 為新模組設定 Gradle 建置指令碼。

    1. 在 `gradle/libs.versions.toml` 檔案中，將 Android-KMP 程式庫外掛程式新增至版本目錄：

        ```toml
        [plugins]
        androidMultiplatformLibrary = { id = "com.android.kotlin.multiplatform.library", version.ref = "agp" }
        ```

    2. 在 `sharedLogic/build.gradle.kts` 檔案中，指定共用邏輯模組所需的外掛程式：

       ```kotlin
       plugins {
           alias(libs.plugins.kotlinMultiplatform)
           alias(libs.plugins.androidMultiplatformLibrary)
       }
       ```
    3. 確保這些外掛程式都在**根** `build.gradle.kts` 檔案中被提及：

       ```kotlin
       plugins {
         alias(libs.plugins.androidMultiplatformLibrary) apply false
         alias(libs.plugins.kotlinMultiplatform) apply false
         // ...
       }
       ```
    4. 在 `sharedLogic/build.gradle.kts` 檔案中，指定此範例中通用模組應支援的 target：

        ```kotlin
        kotlin {
            // 不需要設定 iOS framework，因為 sharedLogic
            // 不會作為 framework 匯出，只有 'sharedUI' 會。
            iosArm64()
            iosSimulatorArm64()
     
            jvm()
     
            js {
                browser()
            }
     
            @OptIn(ExperimentalWasmDsl::class)
            wasmJs {
                browser()
            }
        }
        ```
    5. 對於 Android，在 `kotlin {}` 區塊中新增 `androidLibrary {}` 設定，而不是 `androidTarget {}` 區塊：

        ```kotlin
        kotlin {
            // ...
            androidLibrary {
                namespace = "com.jetbrains.greeting.demo.sharedLogic"
                compileSdk = libs.versions.android.compileSdk.get().toInt()
                minSdk = libs.versions.android.minSdk.get().toInt()
        
                compilerOptions {
                    jvmTarget = JvmTarget.JVM_11
                }
            }
        }
        ```
    6. 按照為 `composeApp` 宣告的方式，為通用與 JavaScript 原始碼集新增必要的時間相依性：

        ```kotlin
        kotlin {
            sourceSets {
                commonMain.dependencies {
                    implementation("org.jetbrains.kotlinx:kotlinx-datetime:%dateTimeVersion%")
                }
                webMain.dependencies {
                    implementation(npm("@js-joda/timezone", "%js-joda-timezone%"))
                }
            }
        }
        ```
    7. 在主選單中選取 **Build | Sync Project with Gradle Files**，或點擊編輯器中的 Gradle 重新整理按鈕。

5. 移動一開始識別出的商業邏輯程式碼：
    1. 在 `sharedLogic/src` 內建立 `commonMain/kotlin` 目錄。
    2. 在 `commonMain/kotlin` 內，建立 `CurrentTime.kt` 檔案。
    3. 將 `currentTimeAt` 函式從原本的 `App.kt` 移動到 `CurrentTime.kt`。
6. 使該函式在其新位置上對 `App()` 可組合項可用。
   為此，請在 `composeApp/build.gradle.kts` 檔案中宣告 `composeApp` 與 `sharedLogic` 之間的相依性：

    ```kotlin
    commonMain.dependencies {
        implementation(projects.sharedLogic)
    }
    ```
7. 再次執行 **Build | Sync Project with Gradle Files** 以套用變更。
8. 在 `composeApp/commonMain/.../App.kt` 檔案中，匯入 `currentTimeAt()` 函式以修正程式碼。
9. 執行應用程式以確保您的新模組運作正常。

您已成功將共用邏輯隔離到獨立的模組中，並進行了跨平台使用。
下一步：建立共用 UI 模組。

#### 建立共用 UI 模組 {id="create-a-shared-ui-module"}

在 `sharedUI` 模組中擷取實作通用 UI 元素的共用程式碼：

1. 在專案根目錄下建立 `sharedUI` 目錄。
2. 在該目錄內，建立一個空的 `build.gradle.kts` 檔案和 `src` 目錄。
3. 透過在 `settings.gradle.kts` 檔案末尾新增此行，將新模組新增至該檔案中：

    ```kotlin
    include(":sharedUI")
    ```
4. 為新模組設定 Gradle 建置指令碼：

    1. 如果您尚未針對 `sharedLogic` 模組執行此操作，請在 `gradle/libs.versions.toml` 中，
       將 Android-KMP 程式庫外掛程式新增至版本目錄：

        ```toml
        [plugins]
        androidMultiplatformLibrary = { id = "com.android.kotlin.multiplatform.library", version.ref = "agp" }
        ```

    2. 在 `sharedUI/build.gradle.kts` 檔案中，指定共用 UI 模組所需的外掛程式：

        ```kotlin
        plugins {
           alias(libs.plugins.kotlinMultiplatform)
           alias(libs.plugins.androidMultiplatformLibrary)
           alias(libs.plugins.composeMultiplatform)
           alias(libs.plugins.composeCompiler)
        }
        ```

    3. 確保所有這些外掛程式都在**根** `build.gradle.kts` 檔案中被提及：

        ```kotlin
        plugins {
            alias(libs.plugins.androidMultiplatformLibrary) apply false
            alias(libs.plugins.composeMultiplatform) apply false
            alias(libs.plugins.composeCompiler) apply false
            alias(libs.plugins.kotlinMultiplatform) apply false
            // ...
        }
        ```

    4. 在 `kotlin {}` 區塊中，指定此範例中共用 UI 模組應支援的 target：

        ```kotlin
        kotlin {
            listOf(
                iosArm64(),
                iosSimulatorArm64()
            ).forEach { iosTarget ->
                iosTarget.binaries.framework {
                    // 這是您將在 Swift 程式碼中匯入的
                    // iOS framework 名稱。
                    baseName = "sharedUI"
                    isStatic = true
                }
            }
     
            jvm()
     
            js {
                browser()
                binaries.executable()
            }
     
            @OptIn(ExperimentalWasmDsl::class)
            wasmJs {
                browser()
                binaries.executable()
            }
        }
        ```

    5. 對於 Android，在 `kotlin {}` 區塊中新增 `androidLibrary {}` 設定，而不是 `androidTarget {}` 區塊：

        ```kotlin
        kotlin {
            // ...
            androidLibrary {
                namespace = "com.jetbrains.greeting.demo.sharedUI"
                compileSdk = libs.versions.android.compileSdk.get().toInt()
                minSdk = libs.versions.android.minSdk.get().toInt()
         
                compilerOptions {
                    jvmTarget = JvmTarget.JVM_11
                }
       
                // 允許在 Android 應用程式中使用 Compose Multiplatform 資源
                androidResources {
                    enable = true
                }
            }
        }
        ```

    6. 按照為 `composeApp` 宣告的方式，為共用 UI 新增必要的相依性：

       ```kotlin
       kotlin {
           sourceSets {
               commonMain.dependencies { 
                   implementation(projects.sharedLogic)
                   implementation(compose.runtime)
                   implementation(compose.foundation)
                   implementation(compose.material3)
                   implementation(compose.ui)
                   implementation(compose.components.resources)
                   implementation(compose.components.uiToolingPreview)
                   implementation(libs.androidx.lifecycle.viewmodelCompose)
                   implementation(libs.androidx.lifecycle.runtimeCompose)
                   implementation("org.jetbrains.kotlinx:kotlinx-datetime:%dateTimeVersion%")
               }
           }
       }
       ```
    7. 在主選單中選取 **Build | Sync Project with Gradle Files**，或點擊編輯器中的 Gradle 重新整理按鈕。
5. 在 `sharedUI/src` 內建立一個新的 `commonMain/kotlin` 目錄。
6. 將資源檔移動到 `sharedUI` 模組：`composeApp/commonMain/composeResources` 的整個目錄應
   重新放置到 `sharedUI/commonMain/composeResources`。
7. 在 `sharedUI/src/commonMain/kotlin` 目錄中，建立一個新的 `App.kt` 檔案。
8. 將原始 `composeApp/src/commonMain/.../App.kt` 的全部內容複製到新的 `App.kt` 檔案中。
9. 暫時將舊 `App.kt` 檔案中的所有程式碼標記為註解。
   這將允許您在完全刪除舊程式碼之前，測試共用 UI 模組是否正常運作。
10. 新的 `App.kt` 檔案應能如預期運作，但資源匯入除外，因為它們現在位於不同的套件中。
    使用正確的路徑重新匯入 `Res` 物件和所有 drawable 資源，例如：

    <compare type="top-bottom">
    <code-block lang="kotlin" code="        import demo.composeapp.generated.resources.mx"/>
    <code-block lang="kotlin" code="        import demo.sharedui.generated.resources.mx"/>
    </compare>
11. 若要使新的 `App()` 可組合項對依賴它的應用程式模組進入點可用，
    請在相應的 `build.gradle.kts` 檔案中新增相依性：

    ```kotlin
    kotlin {
        sourceSets {
            commonMain.dependencies {
                implementation(projects.sharedUI)
                // ...
            }
        }
    }
    ```
12. 執行您的應用程式以檢查新模組是否能正常為應用程式進入點提供共用 UI 程式碼。
13. 刪除 `composeApp/src/commonMain/.../App.kt` 檔案。

您已成功將跨平台 UI 程式碼移至專用模組中。

### 更新 iOS 整合 {id="update-the-ios-integration"}

由於 iOS 應用程式進入點並未建置為獨立的 Gradle 模組，您可以將原始碼嵌入到任何模組中。
在此範例中，您可以將其保留在 `shared` 內部：

1. 將 `composeApp/src/iosMain` 目錄移動到 `shared/src` 目錄中。
2. 設定 Xcode 專案以取用由 `shared` 模組產生的 framework：
    1. 選取 **File | Open Project in Xcode** 功能表項目。
    2. 點擊 **Project navigator** 工具視窗中的 **iosApp** 專案，然後選取 **Build Phases** 索引標籤。
    3. 找到 **Compile Kotlin Framework** 階段。
    4. 找到以 `./gradlew` 開頭的行，並將 `composeApp` 替換為 `sharedUi`：

        ```text
        ./gradlew :shared:embedAndSignAppleFrameworkForXcode
        ```
   
    5. 請注意，`ContentView.swift` 檔案中的匯入需要保持不變，因為它與 iOS target 的 Gradle 設定中的 `baseName` 參數相符，
       而不是模組的實際名稱。
       如果您變更了 `shared/build.gradle.kts` 檔案中的 framework 名稱，則需要相應地變更 import 指示詞。

3. 從 Xcode 執行應用程式，或使用 IntelliJ IDEA 中的 **iosApp** 運行配置執行

<!-- ## What's next -->