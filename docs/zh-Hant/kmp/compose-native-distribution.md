[//]: # (title: 原生發行版)

在此，你將了解原生發行版：如何為所有支援的系統建立安裝程式與套件，以及如何使用與發行版相同的設定在本機執行應用程式。

請繼續閱讀以下主題的詳細資訊：

* [什麼是 Compose Multiplatform Gradle 外掛程式](#gradle-plugin)？
* [基本任務的詳細資訊](#basic-tasks)，例如在本機執行應用程式，以及像程式碼縮小與混淆等[進階任務](#minification-and-obfuscation)。
* [如何包含 JDK 模組](#including-jdk-modules)並處理 `ClassNotFoundException`。
* [如何透過 AppCDS 或 AOT 改善桌面端啟動時間](#improving-startup-time-with-appcds-and-aot)。
* [如何指定發行版屬性](#specifying-distribution-properties)：套件版本、JDK 版本、輸出目錄、啟動器屬性以及元資料。
* [如何管理資源](#managing-resources)：使用資源程式庫、JVM 資源載入，或將檔案新增至已封裝的應用程式。
* [如何自訂原始碼集](#custom-source-sets)：使用 Gradle 原始碼集、Kotlin JVM 目標或手動設定。
* [如何為各作業系統指定應用程式圖示](#application-icon)。
* [平台專屬選項](#platform-specific-options)，例如 Linux 上的套件維護者電子郵件，以及 macOS 上 Apple App Store 的應用程式類別。
* [macOS 專屬設定](#macos-specific-configuration)：簽署、公證與 `Info.plist`。

## Gradle 外掛程式 {id="gradle-plugin"}

本指南主要著重於使用 Compose Multiplatform Gradle 外掛程式來封裝 Compose 應用程式。
`org.jetbrains.compose` 外掛程式提供了用於基本封裝、混淆以及 macOS 程式碼簽署的任務。

該外掛程式簡化了使用 `jpackage` 將應用程式封裝為原生發行版以及在本機執行應用程式的流程。
可發行的應用程式是獨立、可安裝的二進制檔案，其中包含所有必需的 Java 執行時期組件，無需在目標系統上安裝 JDK。

為了最小化套件大小，Gradle 外掛程式使用了 [jlink](https://openjdk.org/jeps/282) 工具，以確保僅將必要的 Java 模組綁定到可發行套件中。
然而，你仍然必須設定 Gradle 外掛程式來指定所需的模組。
如需更多資訊，請參閱[包含 JDK 模組](#including-jdk-modules)章節。

作為替代方案，你也可以使用 [Conveyor](https://www.hydraulic.software)，這是一個非 JetBrains 開發的外部工具。
Conveyor 支援線上更新、跨平台建置以及各種其他功能，但非開源專案需要購買[授權](https://hydraulic.software/pricing.html)。
如需更多資訊，請參閱 [Conveyor 文件](https://conveyor.hydraulic.dev/latest/tutorial/hare/jvm)。

## 基本任務 {id="basic-tasks"}

Compose Multiplatform Gradle 外掛程式中的基本可設定單元是 `application`（請勿與已棄用的 [Gradle application](https://docs.gradle.org/current/userguide/application_plugin.html) 外掛程式混淆）。

`application` DSL 方法為一組最終二進制檔案定義了共享設定，這意味著它允許你將收集的一組檔案連同 JDK 發行版一起打包成各種格式的壓縮二進制安裝程式。

支援的作業系統提供以下格式：

* **macOS**：`.dmg` (`TargetFormat.Dmg`)、`.pkg` (`TargetFormat.Pkg`)
* **Windows**：`.exe` (`TargetFormat.Exe`)、`.msi` (`TargetFormat.Msi`)
* **Linux**：`.deb` (`TargetFormat.Deb`)、`.rpm` (`TargetFormat.Rpm`)

以下是包含基本桌面端設定的 `build.gradle.kts` 檔案範例：

```kotlin
import org.jetbrains.compose.desktop.application.dsl.TargetFormat

plugins {
    kotlin("jvm")
    id("org.jetbrains.compose")
}

dependencies {
    implementation("org.jetbrains.compose.ui:ui:%org.jetbrains.compose%")
}

compose.desktop {
    application {
        mainClass = "example.MainKt"

        nativeDistributions {
            targetFormats(TargetFormat.Dmg, TargetFormat.Msi, TargetFormat.Exe)
        }
    }
}
```
{initial-collapse-state="collapsed" collapsible="true" collapsed-title="compose.desktop { application { mainClass = "}

當你建置專案時，外掛程式會建立以下任務：

<table>
    
<tr>
<td>Gradle 任務</td>
        <td>說明</td>
</tr>

    
<tr>
<td><code>package&lt;FormatName&gt;</code></td> 
        <td>將應用程式封裝為對應的 <code>FormatName</code> 二進制檔案。目前不支援跨平台編譯，這表示你只能在對應相容的作業系統上建置特定格式。例如，若要建置 <code>.dmg</code> 二進制檔案，你必須在 macOS 上執行 <code>packageDmg</code> 任務。如果有任何與當前作業系統不相容的任務，預設會予以跳過。</td>
</tr>

    
<tr>
<td><code>packageDistributionForCurrentOS</code></td>
        <td>彙總應用程式的所有打包任務。這是一個<a href="https://docs.gradle.org/current/userguide/more_about_tasks.html#sec:task_categories">生命週期任務</a>。</td>
</tr>

    
<tr>
<td><code>packageUberJarForCurrentOS</code></td>
        <td>建立包含當前作業系統所有相依性的單一 jar 檔案。針對程式碼直接使用的每個 Compose 模組（例如 <code>org.jetbrains.compose.ui:ui</code>）使用 <code>implementation</code>。針對僅在執行時需要的相依性使用 <code>runtimeOnly</code>。</td>
</tr>

    
<tr>
<td><code>run</code></td>
        <td>從 <code>mainClass</code> 中指定的入口點在本機執行應用程式。<code>run</code> 任務會以完整的執行時期啟動未封裝的 JVM 應用程式。與建立帶有縮小版執行時期的緊湊二進制映像相比，此方法更快速且更容易進行偵錯。若要執行最終的二進制映像，請改用 <code>runDistributable</code> 任務。</td>
</tr>

    
<tr>
<td><code>createDistributable</code></td>
        <td>建立最終的應用程式映像，而不建立安裝程式。</td>
</tr>

    
<tr>
<td><code>runDistributable</code></td>
        <td>執行預先封裝的應用程式映像。</td>
</tr>

</table>

所有可用的任務均列在 Gradle 工具視窗中。執行任務後，Gradle 會在 `${project.buildDir}/compose/binaries` 目錄中產生輸出二進制檔。

## 包含 JDK 模組 {id="including-jdk-modules"}

為了縮減可發行套件的大小，Gradle 外掛程式使用 [jlink](https://openjdk.org/jeps/282) 來協助僅打包必要的 JDK 模組。

目前，Gradle 外掛程式不會自動判斷所需的 JDK 模組。雖然這不會導致編譯問題，但若未能提供必要的模組，可能會在執行時期引發 `ClassNotFoundException`。

如果在執行已封裝的應用程式或 `runDistributable` 任務時遇到 `ClassNotFoundException`，可以使用 `modules` DSL 方法來包含額外的 JDK 模組：

```kotlin
compose.desktop {
    application {
        nativeDistributions {
            modules("java.sql")
            // 或者：includeAllModules = true
        }
    }
}
```

你可以手動指定所需的模組，也可以執行 `suggestModules`。`suggestModules` 任務使用 [jdeps](https://docs.oracle.com/javase/9/tools/jdeps.htm) 靜態分析工具來判斷可能遺失的模組。請注意，該工具的輸出可能不完整，或者可能列出不必要的模組。

如果可發行套件的大小並非關鍵因素且可以忽略，你可以選擇使用 `includeAllModules` DSL 屬性來包含所有執行時期模組。

## 使用 AppCDS 與 AOT 改善啟動時間 {id="improving-startup-time-with-appcds-and-aot"}

你可以透過[應用程式類別資料共享 (AppCDS)](https://openjdk.org/jeps/310) 或[提前 (AOT) 快取](https://openjdk.org/jeps/514)來改善桌面端應用程式的啟動時間。請參閱 [Compose Multiplatform 1.13.0 版本說明](whats-new-compose-113.md#faster-desktop-startup-with-appcds-or-aot)以取得效能基準測試結果。

### 選擇模式 {id="choose-a-mode"}

根據你是否需要從第一次啟動就加快速度，以及[用於封裝的 JDK](#jdk-version) 版本來選擇模式：

| 模式 | 最低 JDK | 說明 | 封存與封裝 |
|------------------|-------------|-----------------------------------------------------------------------------|------------------------------------------------------------------------------|
| `None` | — | 預設行為，不進行 AppCDS 或 AOT 最佳化。 | — |
| `AppCdsAuto` | 19 | 第一次啟動可能較慢；後續啟動會更快。 | 在較長的首次關閉期間建立封存檔；無需訓練執行。 |
| `AppCdsPrebuild` | 21 | 從第一次啟動起即加快啟動速度。 | 需要進行訓練執行，並在套件中包含應用程式封存檔。 |
| `AotPrebuild` | 25 | 從第一次啟動起即加快啟動速度，並改進連結與 JIT 預熱。 | 需要進行訓練執行，並在套件中包含應用程式快取。 |

除 `None` 之外的所有模式都會透過包含有助於應用程式更快啟動的額外資料，從而增加可發行套件的大小。

### 設定啟動最佳化 {id="configure-startup-optimization"}

選擇模式後，在 `build.gradle.kts` 檔案的 `application {}` 區塊內為特定建置類型新增 `aot {}` 區塊。以下範例設定了 `AotPrebuild` 模式：

```kotlin
import org.jetbrains.compose.desktop.application.dsl.AotMode

compose.desktop {
    application {
        buildTypes.release.aot {
            mode = AotMode.AotPrebuild
            // 啟用 AOT 記錄
            logging = true
        }
    }
}
```

### 準備訓練執行 {id="prepare-a-training-run"}

使用 `AppCdsPrebuild` 與 `AotPrebuild` 時，Gradle 外掛程式會在封裝期間啟動你的應用程式以建立封存檔。此啟動即為訓練執行（training run）。應用程式結束後，封裝流程將會繼續。

如果你是在 CI/CD 管線中封裝應用程式，建置環境必須為訓練執行提供圖形化環境。

在訓練執行期間，請等待應用程式顯示其初始視窗。若要同時最佳化特定功能的首次使用，請開啟對應的畫面或使用這些功能，然後關閉應用程式。封存檔將會包含訓練執行期間所使用的類別。

若要進行自動建置，請設定應用程式等待初始視窗出現，執行你希望訓練執行涵蓋的任何其他操作，然後自動結束。外掛程式會將 `compose.aot.training-run` 系統屬性設定為 `true`，以便應用程式識別此執行階段。

以下範例在 Compose 應用程式入口點檢查該屬性，並在訓練執行期間延遲 10 秒後結束：

```kotlin
fun main() = application {
    Window(onCloseRequest = ::exitApplication) {
        App()

        if (System.getProperty("compose.aot.training-run") == "true") {
            LaunchedEffect(Unit) {
                delay(10.seconds)
                exitApplication()
            }
        }
    }
}
```

此處延遲 10 秒是為應用程式載入預留時間的範例。為實現可靠的自動建置，請在呼叫 `exitApplication()` 之前，等待初始視窗顯示且所有額外操作完成的信號。

## 指定發行版屬性 {id="specifying-distribution-properties"}

### 套件版本 {id="package-version"}

原生發行套件必須具有特定的套件版本。若要指定套件版本，可以使用以下 DSL 屬性（依優先順序從高到低排列）：

* `nativeDistributions.<os>.<packageFormat>PackageVersion`：指定單一封裝格式的版本。
* `nativeDistributions.<os>.packageVersion`：指定單一目標作業系統的版本。
* `nativeDistributions.packageVersion`：指定所有套件的版本。

在 macOS 上，你也可以使用以下 DSL 屬性指定組建版本（同樣依優先順序從高到低排列）：

* `nativeDistributions.macOS.<packageFormat>PackageBuildVersion`：指定單一封裝格式的組建版本。
* `nativeDistributions.macOS.packageBuildVersion`：指定所有 macOS 套件的組建版本。

如果未指定組建版本，Gradle 將改用套件版本。有關 macOS 上版本控制的更多資訊，請參閱 [`CFBundleShortVersionString`](https://developer.apple.com/documentation/bundleresources/information_property_list/cfbundleshortversionstring) 與 [`CFBundleVersion`](https://developer.apple.com/documentation/bundleresources/information_property_list/cfbundleversion) 文件。

以下是按優先順序指定套件版本的範本：

```kotlin
compose.desktop {
    application {
        nativeDistributions {
            // 所有套件的版本
            packageVersion = "..." 
          
            macOS {
              // 所有 macOS 套件的版本
              packageVersion = "..."
              // 僅適用於 dmg 套件的版本
              dmgPackageVersion = "..." 
              // 僅適用於 pkg 套件的版本
              pkgPackageVersion = "..." 
              
              // 所有 macOS 套件的組建版本
              packageBuildVersion = "..."
              // 僅適用於 dmg 套件的組建版本
              dmgPackageBuildVersion = "..." 
              // 僅適用於 pkg 套件的組建版本
              pkgPackageBuildVersion = "..." 
            }
            windows {
              // 所有 Windows 套件的版本
              packageVersion = "..."  
              // 僅適用於 msi 套件的版本
              msiPackageVersion = "..."
              // 僅適用於 exe 套件的版本
              exePackageVersion = "..." 
            }
            linux {
              // 所有 Linux 套件的版本
              packageVersion = "..."
              // 僅適用於 deb 套件的版本
              debPackageVersion = "..."
              // 僅適用於 rpm 套件的版本
              rpmPackageVersion = "..."
            }
        }
    }
}
```
{initial-collapse-state="collapsed" collapsible="true" collapsed-title="compose.desktop { application { nativeDistributions { packageVersion ="}

定義套件版本時，請遵循以下規則：

<table>
    
<tr>
<td>檔案類型</td>
        <td>版本格式</td>
        <td>詳細資訊</td>
</tr>

    
<tr>
<td><code>dmg</code>、<code>pkg</code></td>
        <td><code>MAJOR[.MINOR][.PATCH]</code></td>
        <td>
            <ul>
                <li><code>MAJOR</code> 為非負整數</li>
                <li><code>MINOR</code> 為可選的非負整數</li>
                <li><code>PATCH</code> 為可選的非負整數</li>
            </ul>
        </td>
</tr>

    
<tr>
<td><code>msi</code>、<code>exe</code></td>
        <td><code>MAJOR.MINOR.BUILD</code></td>
        <td>
            <ul>
                <li><code>MAJOR</code> 為非負整數，最大值為 255</li>
                <li><code>MINOR</code> 為非負整數，最大值為 255</li>
                <li><code>BUILD</code> 為非負整數，最大值為 65535</li>
            </ul>
        </td>
</tr>

    
<tr>
<td><code>deb</code></td>
        <td><code>[EPOCH:]UPSTREAM_VERSION[-DEBIAN_REVISION]</code></td>
        <td>
            <ul>
                <li><code>EPOCH</code> 為可選的非負整數</li>
                <li><code>UPSTREAM_VERSION</code>：
                    <ul>
                        <li>只能包含英數字元以及 <code>.</code>、<code>+</code>、<code>-</code>、<code>~</code> 字元</li>
                        <li>必須以數字開頭</li>
                    </ul>
                </li>
                <li><code>DEBIAN_REVISION</code>：
                    <ul>
                        <li>可選</li>
                        <li>只能包含英數字元以及 <code>.</code>、<code>+</code>、<code>~</code> 字元</li>
                    </ul>
                </li>
            </ul>
            如需更多詳細資訊，請參閱 <a href="https://www.debian.org/doc/debian-policy/ch-controlfields.html#version">Debian 文件</a>。
        </td>
</tr>

    
<tr>
<td><code>rpm</code></td>
        <td>任意格式</td>
        <td>版本不得包含 <code>-</code>（破折號）字元。</td>
</tr>

</table>

### JDK 版本 {id="jdk-version"}

該外掛程式使用 `jpackage`，其要求的 JDK 版本不得低於 [JDK 17](https://openjdk.java.net/projects/jdk/17/)。指定 JDK 版本時，請確保符合以下至少一項要求：

* `JAVA_HOME` 環境變數指向相容的 JDK 版本。
* 透過 DSL 設定 `javaHome` 屬性：

  ```kotlin
  compose.desktop {
      application {
          javaHome = System.getenv("JDK_17")
      }
  }
  ```

### 輸出目錄 {id="output-directory"}

若要為原生發行版使用自訂輸出目錄，請如下所示設定 `outputBaseDir` 屬性：

```kotlin
compose.desktop {
    application {
        nativeDistributions {
            outputBaseDir.set(project.layout.buildDirectory.dir("customOutputDir"))
        }
    }
}
```

### 啟動器屬性 {id="launcher-properties"}

若要自訂應用程式啟動流程，可以調整以下屬性：

<table>
  
<tr>
<td>屬性</td>
    <td>說明</td>
</tr>

  
<tr>
<td><code>mainClass</code></td>
    <td>包含 <code>main</code> 方法的類別完全限定名稱。</td>
</tr>

  
<tr>
<td><code>args</code></td>
    <td>傳遞給應用程式 <code>main</code> 方法的引數。</td>
</tr>

  
<tr>
<td><code>jvmArgs</code></td>
    <td>傳遞給應用程式 JVM 的引數。</td>
</tr>

</table>

設定範例如下：

```kotlin
compose.desktop {
    application {
        mainClass = "MainKt"
        args += listOf("-customArgument")
        jvmArgs += listOf("-Xmx2G")
    }
}
```

### 元資料 {id="metadata"}

在 `nativeDistributions` DSL 區塊中，可以設定以下屬性：

<table>
  
<tr>
<td>屬性</td>
    <td>說明</td>
    <td>預設值</td>
</tr>

  
<tr>
<td><code>packageName</code></td>
    <td>應用程式的名稱。</td>
    <td>Gradle 專案的<a href="https://docs.gradle.org/current/javadoc/org/gradle/api/Project.html#getName--">名稱</a></td>
</tr>

  
<tr>
<td><code>packageVersion</code></td>
    <td>應用程式的版本。</td>
    <td>Gradle 專案的<a href="https://docs.gradle.org/current/javadoc/org/gradle/api/Project.html#getVersion--">版本</a></td>
</tr>

  
<tr>
<td><code>description</code></td>
    <td>應用程式的說明。</td>
    <td>無</td>
</tr>

  
<tr>
<td><code>copyright</code></td>
    <td>應用程式的版權資訊。</td>
    <td>無</td>
</tr>

  
<tr>
<td><code>vendor</code></td>
    <td>應用程式的發行商。</td>
    <td>無</td>
</tr>

  
<tr>
<td><code>licenseFile</code></td>
    <td>應用程式的授權檔案。</td>
    <td>無</td>
</tr>

</table> 

設定範例如下：

```kotlin
compose.desktop {
    application {
        nativeDistributions {
            packageName = "ExampleApp"
            packageVersion = "0.1-SNAPSHOT"
            description = "Compose Multiplatform App"
            copyright = "© 2024 My Name. All rights reserved."
            vendor = "Example vendor"
            licenseFile.set(project.file("LICENSE.txt"))
        }
    }
}
```

## 管理資源 {id="managing-resources"}

若要封裝與載入資源，可以使用 Compose Multiplatform 資源程式庫、JVM 資源載入，或將檔案新增至已封裝的應用程式中。

### 資源程式庫 {id="resources-library"}

為專案設定資源最直接的方法是使用資源程式庫。借助資源程式庫，你可以在所有支援平台上的共用程式碼中存取資源。詳情請參閱[多平台資源](compose-multiplatform-resources.md)。

### JVM 資源載入 {id="jvm-resource-loading"}

桌面端 Compose Multiplatform 運作於 JVM 平台上，這表示你可以使用 `java.lang.Class` API 從 `.jar` 檔案載入資源。你可以透過 [`Class::getResource`](https://docs.oracle.com/en/java/javase/15/docs/api/java.base/java/lang/Class.html#getResource(java.lang.String)) 或 [`Class::getResourceAsStream`](https://docs.oracle.com/en/java/javase/15/docs/api/java.base/java/lang/Class.html#getResourceAsStream(java.lang.String)) 來存取 `src/main/resources` 目錄中的檔案。

### 新增檔案至已封裝的應用程式 {id="adding-files-to-packaged-application"}

在某些情況下，從 `.jar` 檔案載入資源可能不太實用，例如當你擁有目標平台專屬的資產，且只需要在 macOS 套件中包含檔案而無需在 Windows 套件中包含時。

在這些情況下，你可以設定 Gradle 外掛程式在安裝目錄中包含額外的資源檔案。使用 DSL 指定資源根目錄，如下所示：

```kotlin
compose.desktop {
    application {
        mainClass = "MainKt"
        nativeDistributions {
            targetFormats(TargetFormat.Dmg, TargetFormat.Msi, TargetFormat.Deb)
            packageVersion = "1.0.0"

            appResourcesRootDir.set(project.layout.projectDirectory.dir("resources"))
        }
    }
}
```

在上述範例中，資源根目錄被定義為 `<PROJECT_DIR>/resources`。

Gradle 外掛程式將按以下方式包含來自資源子目錄的檔案：

1. **通用資源：**
位於 `<RESOURCES_ROOT_DIR>/common` 的檔案將包含在所有套件中，無論目標作業系統或架構為何。

2. **作業系統專屬資源：**
位於 `<RESOURCES_ROOT_DIR>/<OS_NAME>` 的檔案將僅包含在為特定作業系統建置的套件中。`<OS_NAME>` 的有效值為：`windows`、`macos` 和 `linux`。

3. **作業系統與架構專屬資源：**
位於 `<RESOURCES_ROOT_DIR>/<OS_NAME>-<ARCH_NAME>` 的檔案將僅包含在為特定作業系統與 CPU 架構組合建置的套件中。`<ARCH_NAME>` 的有效值為：`x64` 和 `arm64`。
例如，`<RESOURCES_ROOT_DIR>/macos-arm64` 中的檔案將僅包含在專為 Apple 晶片 Mac 準備的套件中。

你可以使用 `compose.application.resources.dir` 系統屬性來存取包含的資源：

```kotlin
import java.io.File

val resourcesDir = File(System.getProperty("compose.application.resources.dir"))

fun main() {
    println(resourcesDir.resolve("resource.txt").readText())
}
```

## 自訂原始碼集 {id="custom-source-sets"}

如果你使用 `org.jetbrains.kotlin.jvm` 或 `org.jetbrains.kotlin.multiplatform` 外掛程式，可以仰賴預設設定：

* 使用 `org.jetbrains.kotlin.jvm` 的設定會包含來自 `main` [原始碼集](https://docs.gradle.org/current/userguide/java_plugin.html#source_sets)的內容。
* 使用 `org.jetbrains.kotlin.multiplatform` 的設定會包含來自單一 [JVM 目標](multiplatform-dsl-reference.md#targets)的內容。如果你定義了多個 JVM 目標，預設設定將會停用。在這種情況下，你需要手動設定外掛程式，或指定單一目標（見下文）。

如果預設設定不明確或不足，你可以透過以下幾種方式進行自訂：

使用 Gradle [原始碼集](https://docs.gradle.org/current/userguide/java_plugin.html#source_sets)：

``` kotlin
plugins {
    kotlin("jvm")
    id("org.jetbrains.compose")
}
val customSourceSet = sourceSets.create("customSourceSet")
compose.desktop {
    application {
        from(customSourceSet)
    }
}
``` 

使用 Kotlin [JVM 目標](multiplatform-dsl-reference.md#targets)：

``` kotlin
plugins {
    kotlin("multiplatform")
    id("org.jetbrains.compose")
} 
kotlin {
    jvm("customJvmTarget") {}
}
compose.desktop {
    application {
        from(kotlin.targets["customJvmTarget"])
    }
}
```

手動設定：

* 使用 `disableDefaultConfiguration` 停用預設設定。
* 使用 `fromFiles` 指定要包含的檔案。
* 指定 `mainJar` 檔案屬性，以指向包含主類別的 `.jar` 檔案。
* 使用 `dependsOn` 為所有外掛程式任務新增任務相依性。
``` kotlin
compose.desktop {
    application {
        disableDefaultConfiguration()
        fromFiles(project.fileTree("libs/") { include("**/*.jar") })
        mainJar.set(project.file("main.jar"))
        dependsOn("mainJarTask")
    }
}
```

## 應用程式圖示 {id="application-icon"}

請確保你的應用程式圖示具備以下各作業系統專屬格式：

* macOS 適用 `.icns`
* Windows 適用 `.ico`
* Linux 適用 `.png`

```kotlin
compose.desktop {
    application {
        nativeDistributions {
            macOS {
                iconFile.set(project.file("icon.icns"))
            }
            windows {
                iconFile.set(project.file("icon.ico"))
            }
            linux {
                iconFile.set(project.file("icon.png"))
            }
        }
    }
}
```

## 平台專屬選項 {id="platform-specific-options"}

可以使用對應的 DSL 區塊設定平台專屬設定：

``` kotlin
compose.desktop {
    application {
        nativeDistributions {
            macOS {
                // macOS 選項
            }
            windows {
                // Windows 選項
            }
            linux {
                // Linux 選項
            }
        }
    }
}
```

下表說明了所有支援的平台專屬選項。**不建議**使用未記載的屬性。

<table>
    
<tr>
<td>平台</td>
        <td>選項</td>
        <td width="500">說明</td>
</tr>

    
<tr>
<td rowspan="3">所有平台</td>
        <td><code>iconFile.set(File("PATH_TO_ICON"))</code></td>
        <td>指定應用程式平台專屬圖示的路徑。詳情請參閱<a href="#application-icon">應用程式圖示</a>章節。</td>
</tr>

    
<tr>
<td><code>packageVersion = "1.0.0"</code></td>
        <td>設定平台專屬的套件版本。詳情請參閱<a href="#package-version">套件版本</a>章節。</td>
</tr>

    
<tr>
<td><code>installationPath = "PATH_TO_INST_DIR"</code></td>
        <td>指定預設安裝目錄的絕對或相對路徑。在 Windows 上，你也可以使用 <code>dirChooser = true</code> 以允許在安裝過程中自訂路徑。</td>
</tr>

    
<tr>
<td rowspan="8">Linux</td>
        <td><code>packageName = "custom-package-name"</code></td>
        <td>覆寫預設的應用程式名稱。</td>
</tr>

    
<tr>
<td><code>debMaintainer = "maintainer@example.com"</code></td>
        <td>指定套件維護者的電子郵件。</td>
</tr>

    
<tr>
<td><code>menuGroup = "my-example-menu-group"</code></td>
        <td>為應用程式定義選單群組。</td>
</tr>

    
<tr>
<td><code>appRelease = "1"</code></td>
        <td>為 rpm 套件設定 release 值，或為 deb 套件設定修訂版本（revision）值。</td>
</tr>

    
<tr>
<td><code>appCategory = "CATEGORY"</code></td>
        <td>為 rpm 套件指派 group 值，或為 deb 套件指派 section 值。</td>
</tr>

    
<tr>
<td><code>rpmLicenseType = "TYPE_OF_LICENSE"</code></td>
        <td>指定 rpm 套件的授權類型。</td>
</tr>

    
<tr>
<td><code>debPackageVersion = "DEB_VERSION"</code></td>
        <td>設定 deb 專屬的套件版本。詳情請參閱<a href="#package-version">套件版本</a>章節。</td>
</tr>

    
<tr>
<td><code>rpmPackageVersion = "RPM_VERSION"</code></td>
        <td>設定 rpm 專屬的套件版本。詳情請參閱<a href="#package-version">套件版本</a>章節。</td>
</tr>

    
<tr>
<td rowspan="15">macOS</td>
        <td><code>bundleID</code></td>
        <td>
            指定應用程式的唯一識別碼，只能包含英數字元（<code>A-Z</code>、<code>a-z</code>、<code>0-9</code>）、連字號（<code>-</code>）和句號（<code>.</code>）。建議使用反向 DNS 表示法（<code>com.mycompany.myapp</code>）。
        </td>
</tr>

    
<tr>
<td><code>packageName</code></td>
        <td>應用程式的名稱。</td>
</tr>

    
<tr>
<td><code>dockName</code></td>
        <td>
            應用程式在選單列、「關於 &lt;App&gt;」選單項目以及 Dock 中顯示的名稱。預設值為 <code>packageName</code>。
        </td>
</tr>

    
<tr>
<td><code>minimumSystemVersion</code></td>
        <td>
            執行該應用程式所需的最低 macOS 版本。詳情請參閱
            <a href="https://developer.apple.com/documentation/bundleresources/information_property_list/lsminimumsystemversion">
                <code>LSMinimumSystemVersion</code></a>。
        </td>
</tr>

    
<tr>
<td><code>signing</code>、<code>notarization</code>、<code>provisioningProfile</code>、<code>runtimeProvisioningProfile</code></td>
        <td>
            請參閱
            <a href="https://github.com/JetBrains/compose-multiplatform/tree/master/tutorials/Signing_and_notarization_on_macOS">
               macOS 發行版簽署與公證</a>教學。
        </td>
</tr>

    
<tr>
<td><code>appStore = true</code></td>
        <td>指定是否針對 Apple App Store 進行建置與簽署。至少需要 JDK 17。</td>
</tr>

    
<tr>
<td><code>appCategory</code></td>
        <td>
            適用於 Apple App Store 的應用程式類別。針對 App Store 進行建置時，預設值為 
            <code>public.app-category.utilities</code>，否則為 <code>Unknown</code>。
            有關有效類別的清單，請參閱 
            <a href="https://developer.apple.com/documentation/bundleresources/information_property_list/lsapplicationcategorytype">
                <code>LSApplicationCategoryType</code>
            </a>。
        </td>
</tr>

    
<tr>
<td><code>entitlementsFile.set(File("PATH_ENT"))</code></td>
        <td>
            指定簽署時所使用的權利（entitlements）檔案路徑。提供自訂檔案時，請確保新增 Java 應用程式所需的權利。有關為 App Store 建置時使用的預設檔案，請參閱 
            <a href="https://github.com/openjdk/jdk/blob/master/src/jdk.jpackage/macosx/classes/jdk/jpackage/internal/resources/sandbox.plist">
                sandbox.plist</a>。請注意，此預設檔案可能會因 JDK 版本而異。如果未指定檔案，外掛程式將使用 <code>jpackage</code> 提供的預設權利。詳情請參閱
            <a href="https://github.com/JetBrains/compose-multiplatform/tree/master/tutorials/Signing_and_notarization_on_macOS">
               macOS 發行版簽署與公證</a>教學。
        </td>
</tr>

    
<tr>
<td><code>runtimeEntitlementsFile.set(File("PATH_R_ENT"))</code></td>
        <td>
            指定簽署 JVM 執行時期時所使用的權利檔案路徑。提供自訂檔案時，請確保新增 Java 應用程式所需的權利。有關為 App Store 建置時使用的預設檔案，請參閱 
            <a href="https://github.com/openjdk/jdk/blob/master/src/jdk.jpackage/macosx/classes/jdk/jpackage/internal/resources/sandbox.plist">
                sandbox.plist</a>。請注意，此預設檔案可能會因 JDK 版本而異。如果未指定檔案，外掛程式將使用 <code>jpackage</code> 提供的預設權利。詳情請參閱
            <a href="https://github.com/JetBrains/compose-multiplatform/tree/master/tutorials/Signing_and_notarization_on_macOS">
               macOS 發行版簽署與公證</a>教學。
        </td>
</tr>

    
<tr>
<td><code>dmgPackageVersion = "DMG_VERSION"</code></td>
        <td>
            設定 DMG 專屬的套件版本。詳情請參閱<a href="#package-version">套件版本</a>章節。
        </td>
</tr>

    
<tr>
<td><code>pkgPackageVersion = "PKG_VERSION"</code></td>
        <td>
            設定 PKG 專屬的套件版本。詳情請參閱<a href="#package-version">套件版本</a>章節。
        </td>
</tr>

    
<tr>
<td><code>packageBuildVersion = "DMG_VERSION"</code></td>
        <td>
            設定套件組建版本。詳情請參閱<a href="#package-version">套件版本</a>章節。
        </td>
</tr>

    
<tr>
<td><code>dmgPackageBuildVersion = "DMG_VERSION"</code></td>
        <td>
            設定 DMG 專屬的套件組建版本。詳情請參閱<a href="#package-version">套件版本</a>章節。
        </td>
</tr>

    
<tr>
<td><code>pkgPackageBuildVersion = "PKG_VERSION"</code></td>
        <td>
            設定 PKG 專屬的套件組建版本。詳情請參閱<a href="#package-version">套件版本</a>章節。
        </td>
</tr>

    
<tr>
<td><code>infoPlist</code></td>
        <td>請參閱 <a href="#information-property-list-on-macos">macOS 上的 <code>Info.plist</code></a> 章節。</td>
</tr>

        
<tr>
<td rowspan="7">Windows</td>
            <td><code>console = true</code></td>
            <td>為應用程式新增主控台啟動器。</td>
</tr>

        
<tr>
<td><code>dirChooser = true</code></td>
            <td>允許在安裝過程中自訂安裝路徑。</td>
</tr>

        
<tr>
<td><code>perUserInstall = true</code></td>
            <td>允許按個別使用者安裝應用程式。</td>
</tr>

        
<tr>
<td><code>menuGroup = "start-menu-group"</code></td>
            <td>將應用程式新增至指定的「開始」功能表群組。</td>
</tr>

        
<tr>
<td><code>upgradeUuid = "UUID"</code></td>
            <td>指定唯一 ID，當有比已安裝版本更新的版本時，可讓使用者透過安裝程式更新應用程式。單一應用程式的值必須保持不變。詳情請參閱 <a href="https://wixtoolset.org/documentation/manual/v3/howtos/general/generate_guids.html">如何產生 GUID</a>。</td>
</tr>

        
<tr>
<td><code>msiPackageVersion = "MSI_VERSION"</code></td>
            <td>設定 MSI 專屬的套件版本。詳情請參閱<a href="#package-version">套件版本</a>章節。</td>
</tr>

        
<tr>
<td><code>exePackageVersion = "EXE_VERSION"</code></td>
            <td>設定 EXE 專屬的套件版本。詳情請參閱<a href="#package-version">套件版本</a>章節。</td>
</tr>

</table>

## macOS 專屬設定 {id="macos-specific-configuration"}

### macOS 上的簽署與公證 {id="signing-and-notarization-on-macos"}

現代 macOS 版本不允許使用者執行從網路下載的未簽署應用程式。如果你嘗試執行此類應用程式，將會遇到以下錯誤：「YourApp is damaged and can't be open. You should eject the disk image」（YourApp 已損毀，無法打開。你應該退出磁碟映像檔）。

若要了解如何對應用程式進行簽署與公證，請參閱我們的[教學](https://github.com/JetBrains/compose-multiplatform/blob/master/tutorials/Signing_and_notarization_on_macOS/README.md)。

### macOS 上的資訊屬性清單 {id="information-property-list-on-macos"}

雖然 DSL 支援基本的平台專屬自訂，但仍可能存在超出所提供功能的情況。如果你需要指定 DSL 中未呈現的 `Info.plist` 值，可以包含一段原始 XML 作為變通方案。該 XML 將會附加到應用程式的 `Info.plist` 中。

#### 範例：深層連結 (Deep linking) {id="example-deep-linking"}

1. 在 `build.gradle.kts` 檔案中定義自訂 URL 配置 (URL scheme)：

    ``` kotlin
    compose.desktop {
      application {
          mainClass = "MainKt"
          nativeDistributions {
              targetFormats(TargetFormat.Dmg)
              packageName = "Deep Linking Example App"
              macOS {
                  bundleID = "org.jetbrains.compose.examples.deeplinking"
                  infoPlist {
                      extraKeysRawXml = macExtraPlistKeys
                  }
              }
          }
      }
    }
    
    val macExtraPlistKeys: String
      get() = """
        <key>CFBundleURLTypes</key>
        <array>
          <dict>
            <key>CFBundleURLName</key>
            <string>Example deep link</string>
            <key>CFBundleURLSchemes</key>
            <array>
              <string>compose</string>
            </array>
          </dict>
        </array>
      """
    ```
    {initial-collapse-state="collapsed" collapsible="true" collapsed-title="infoPlist { extraKeysRawXml = macExtraPlistKeys"}

2. 在 `src/main/main.kt` 檔案中使用 `java.awt.Desktop` 類別設定 URI 處理常式：

    ``` kotlin 
    import androidx.compose.material.MaterialTheme
    import androidx.compose.material.Text
    import androidx.compose.runtime.getValue
    import androidx.compose.runtime.mutableStateOf
    import androidx.compose.runtime.setValue
    import androidx.compose.ui.window.singleWindowApplication
    import java.awt.Desktop
    
    fun main() {
      var text by mutableStateOf("Hello, World!")
    
      try {
          Desktop.getDesktop().setOpenURIHandler { event ->
              text = "Open URI: " + event.uri
          }
      } catch (e: UnsupportedOperationException) {
          println("setOpenURIHandler is unsupported")
      }
    
      singleWindowApplication {
          MaterialTheme {
              Text(text)
          }
      }
    }
    ```
    {initial-collapse-state="collapsed" collapsible="true" collapsed-title="Desktop.getDesktop().setOpenURIHandler { event ->"}

3. 執行 `runDistributable` 任務：`./gradlew runDistributable`。

如此一來，像 `compose://foo/bar` 這樣的連結現在就可以從瀏覽器重定向至你的應用程式。

## 縮小與混淆 {id="minification-and-obfuscation"}

Compose Multiplatform Gradle 外掛程式內建對 [ProGuard](https://www.guardsquare.com/proguard) 的支援。ProGuard 是一款用於程式碼縮小與混淆的[開源工具](https://github.com/Guardsquare/proguard)。

針對每個*預設*打包任務（不使用 ProGuard），Gradle 外掛程式都提供了一個*release* 任務（使用 ProGuard）：

<table>
  
<tr>
<td width="400">Gradle 任務</td>
    <td>說明</td>
</tr>

  
<tr>
<td>
        <p>預設：<code>createDistributable</code></p>
        <p>Release：<code>createReleaseDistributable</code></p>
    </td>
    <td>建立包含隨附 JDK 與資源的應用程式映像。</td>
</tr>

  
<tr>
<td>
        <p>預設：<code>runDistributable</code></p>
        <p>Release：<code>runReleaseDistributable</code></p>
    </td>
    <td>執行包含隨附 JDK 與資源的應用程式映像。</td>
</tr>

  
<tr>
<td>
        <p>預設：<code>run</code></p>
        <p>Release：<code>runRelease</code></p>
    </td>
    <td>使用 Gradle JDK 執行未封裝的應用程式 <code>.jar</code>。</td>
</tr>

  
<tr>
<td>
        <p>預設：<code>package&lt;FORMAT_NAME&gt;</code></p>
        <p>Release：<code>packageRelease&lt;FORMAT_NAME&gt;</code></p>
    </td>
    <td>將應用程式映像封裝為 <code>&lt;FORMAT_NAME&gt;</code> 檔案。</td>
</tr>

  
<tr>
<td>
        <p>預設：<code>packageDistributionForCurrentOS</code></p>
        <p>Release：<code>packageReleaseDistributionForCurrentOS</code></p>
    </td>
    <td>將應用程式映像封裝為與當前作業系統相容的格式。</td>
</tr>

  
<tr>
<td>
        <p>預設：<code>packageUberJarForCurrentOS</code></p>
        <p>Release：<code>packageReleaseUberJarForCurrentOS</code></p>
    </td>
    <td>將應用程式映像封裝為 uber (fat) `.jar`。</td>
</tr>

  
<tr>
<td>
        <p>預設：<code>notarize&lt;FORMAT_NAME&gt;</code></p>
        <p>Release：<code>notarizeRelease&lt;FORMAT_NAME&gt;</code></p>
    </td>
    <td>上傳 <code>&lt;FORMAT_NAME&gt;</code> 應用程式映像以進行公證（僅限 macOS）。</td>
</tr>

  
<tr>
<td>
        <p>預設：<code>checkNotarizationStatus</code></p>
        <p>Release：<code>checkReleaseNotarizationStatus</code></p>
    </td>
    <td>檢查公證是否成功（僅限 macOS）。</td>
</tr>

</table>

預設設定啟用了數條預定義的 ProGuard 規則：

* 應用程式映像經過縮小，這意味著未使用的類別將被移除。
* `compose.desktop.application.mainClass` 用作入口點。
* 包含數條 `keep` 規則，以確保 Compose 執行時期保持正常運作。

在大多數情況下，你不需要任何額外設定即可產生縮小後的應用程式。然而，ProGuard 可能無法追蹤位元組碼中的某些使用情況，例如透過反射存取類別時。如果遇到僅在 ProGuard 處理後才出現的問題，你可能需要新增自訂規則。

你可以在 `buildTypes.release.proguard` 區塊內使用 Gradle DSL 並透過以下選項設定 ProGuard：

* `configurationFiles`：指定自訂 ProGuard 設定檔。
    ```kotlin
    compose.desktop {
        application {
            buildTypes.release.proguard {
                configurationFiles.from(project.file("compose-desktop.pro"))
            }
        }
    }
    ```
    {initial-collapse-state="collapsed" collapsible="true" collapsed-title='configurationFiles.from(project.file("compose-desktop.pro"))'}

* `obfuscate`：啟用程式碼混淆。混淆預設為停用。
    ```kotlin
    compose.desktop {
        application {
            buildTypes.release.proguard {
                obfuscate.set(true)
            }
        }
    }
    ```
    {initial-collapse-state="collapsed" collapsible="true" collapsed-title="obfuscate.set(true)"}

* `optimize`：控制 ProGuard 最佳化。最佳化預設為啟用。
    ```kotlin
    compose.desktop {
        application {
            buildTypes.release.proguard {
                optimize.set(false)
            }
        }
    }
    ```
    {initial-collapse-state="collapsed" collapsible="true" collapsed-title="optimize.set(false)"}

* `joinOutputJars`：產生單一 uber-JAR。預設情況下，ProGuard 會為每個輸入的 `.jar` 產生單獨的 `.jar` 檔案。
    ```kotlin
    compose.desktop {
        application {
            buildTypes.release.proguard {
                joinOutputJars.set(true)
            }
        }
    }
    ```
    {initial-collapse-state="collapsed" collapsible="true" collapsed-title="joinOutputJars.set(true)"}

* `version`：設定特定的 ProGuard 版本。JDK 25 至少需要 ProGuard 7.8.0，從 Compose Multiplatform 1.12.0 開始已將其設為預設值。如果你使用較早版本的 Compose Multiplatform 並且使用 JDK 25 進行建置，請明確將此屬性設為 `7.8.0`：
    ```kotlin
    compose.desktop {
        application {
            buildTypes.release.proguard {
                version.set("7.8.0")
            }
        }
    }
    ```
    {initial-collapse-state="collapsed" collapsible="true" collapsed-title='version.set("7.8.0")'}

有關 ProGuard 規則與設定選項的完整清單，請參閱 Guardsquare 的 [ProGuard 手冊](https://www.guardsquare.com/manual/configuration/usage)。

## 接續閱讀 {id="what-s-next"}

探索有關[桌面端元件](https://github.com/JetBrains/compose-multiplatform/tree/master/tutorials#desktop)的教學。