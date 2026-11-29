[//]: # (title: 原生發行套件)

在本文中，你將了解原生發行套件：如何為所有受支援的系統建立安裝程式和套件，以及如何使用與發行套件相同的設定在本機執行應用程式。

請繼續閱讀以下主題的詳細資訊：

* [什麼是 Compose Multiplatform Gradle 外掛程式](#gradle-plugin)？
* [基本任務詳解](#basic-tasks)（例如在本機執行應用程式），以及[進階任務](#minification-and-obfuscation)（如程式碼精簡與混淆）。
* [如何包含 JDK 模組](#including-jdk-modules)並處理 `ClassNotFoundException`。
* [如何使用 AppCDS 或 AOT 改善桌面端啟動時間](#improving-startup-time-with-appcds-and-aot)。
* [如何指定發行屬性](#specifying-distribution-properties)：套件版本、JDK 版本、輸出目錄、啟動器屬性以及元資料。
* [如何管理資源](#managing-resources)：使用資源庫、JVM 資源載入，或將檔案新增至封裝後的應用程式。
* [如何自訂原始碼集](#custom-source-sets)：使用 Gradle 原始碼集、Kotlin JVM 目標，或手動自訂。
* [如何為各作業系統指定應用程式圖示](#application-icon)。
* [平台專屬選項](#platform-specific-options)，例如 Linux 上的套件維護者電子郵件，以及 macOS 上 Apple App Store 的應用程式類別。
* [macOS 專屬設定](#macos-specific-configuration)：簽署、公證與 `Info.plist`。

## Gradle 外掛程式 {id="gradle-plugin"}

本指南主要聚焦於使用 Compose Multiplatform Gradle 外掛程式來打包 Compose 應用程式。 
`org.jetbrains.compose` 外掛程式提供了用於基本打包、混淆以及 macOS 程式碼簽署的任務。

該外掛程式簡化了使用 `jpackage` 將應用程式封裝為原生發行套件並在本機執行應用程式的流程。
可散布的應用程式是獨立、可安裝的二進位檔，其中包含所有必要的 Java 執行時期元件，不需要在目標系統上安裝 JDK。

為了盡可能縮小套件大小，Gradle 外掛程式使用了 [jlink](https://openjdk.org/jeps/282) 工具，以確保在可散布套件中僅捆綁必要的 Java 模組。 
但是，你仍然必須設定 Gradle 外掛程式來指定所需的模組。
如需更多資訊，請參閱[包含 JDK 模組](#including-jdk-modules)章節。

作為替代方案，你可以使用 [Conveyor](https://www.hydraulic.software)，這是一個非 JetBrains 開發的外部工具。
Conveyor 支援線上更新、跨平台建置等多項功能，但非開源專案需要購買[授權](https://hydraulic.software/pricing.html)。
如需更多資訊，請參閱 [Conveyor 文件](https://conveyor.hydraulic.dev/latest/tutorial/hare/jvm)。

## 基本任務 {id="basic-tasks"}

Compose Multiplatform Gradle 外掛程式中的基本可設定單元是 `application`（請勿與已被棄用的 [Gradle application](https://docs.gradle.org/current/userguide/application_plugin.html) 外掛程式混淆）。

`application` DSL 方法為一組最終的二進位檔定義了共用設定，這表示它允許你將一組檔案與 JDK 發行套件一起打包成各種格式的壓縮二進位安裝程式。

以下格式適用於受支援的作業系統：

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
    implementation(compose.desktop.currentOs)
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

當你建置專案時，該外掛程式會建立以下任務：

<table>
    
<tr>
<td>Gradle 任務</td>
        <td>描述</td>
</tr>

    
<tr>
<td><code>package&lt;FormatName&gt;</code></td> 
        <td>將應用程式打包成相應的 <code>FormatName</code> 二進位檔。目前不支援跨平台編譯，這表示你只能使用相容的作業系統來建置特定格式。
            例如，若要建置 <code>.dmg</code> 二進位檔，你必須在 macOS 上執行 <code>packageDmg</code> 任務。
            若有任何任務與當前作業系統不相容，預設會予以跳過。</td>
</tr>

    
<tr>
<td><code>packageDistributionForCurrentOS</code></td>
        <td>彙總應用程式的所有打包任務。這是一個<a href="https://docs.gradle.org/current/userguide/more_about_tasks.html#sec:task_categories">生命週期任務</a>。</td>
</tr>

    
<tr>
<td><code>packageUberJarForCurrentOS</code></td>
        <td>建立包含目前作業系統所有相依性的單一 jar 檔案。 
        此任務預期將 <code>compose.desktop.currentOS</code> 作為 <code>compile</code>、<code>implementation</code> 或 <code>runtime</code> 相依性使用。</td>
</tr>

    
<tr>
<td><code>run</code></td>
        <td>從 <code>mainClass</code> 中指定的入口點在本機執行應用程式。<code>run</code> 任務會啟動帶有完整執行時期的未封裝 JVM 應用程式。 
        與建立帶有縮減執行時期的精簡二進位映像相比，這種方法速度更快且更容易偵錯。 
        若要執行最終的二進位映像，請改用 <code>runDistributable</code> 任務。</td>
</tr>

    
<tr>
<td><code>createDistributable</code></td>
        <td>建立最終的應用程式映像，而不建立安裝程式。</td>
</tr>

    
<tr>
<td><code>runDistributable</code></td>
        <td>執行預先打包好的應用程式映像。</td>
</tr>

</table>

所有可用的任務都會列在 Gradle 工具視窗中。執行任務後，Gradle 會在 `${project.buildDir}/compose/binaries` 目錄中產生輸出二進位檔。

## 包含 JDK 模組 {id="including-jdk-modules"}

為了減少可散布套件的大小，Gradle 外掛程式使用 [jlink](https://openjdk.org/jeps/282)，它有助於僅捆綁必要的 JDK 模組。

目前，Gradle 外掛程式不會自動判斷必要的 JDK 模組。雖然這不會造成編譯問題，但未提供必要的模組可能會在執行時期導致 `ClassNotFoundException`。

若你在執行封裝好的應用程式或 `runDistributable` 任務時遇到 `ClassNotFoundException`，可以使用 `modules` DSL 方法來包含額外的 JDK 模組：

```kotlin
compose.desktop {
    application {
        nativeDistributions {
            modules("java.sql")
            // Alternatively: includeAllModules = true
        }
    }
}
```

你可以手動指定所需的模組，或執行 `suggestModules`。`suggestModules` 任務使用 
[jdeps](https://docs.oracle.com/javase/9/tools/jdeps.htm) 靜態分析工具來判斷可能遺失的模組。
請注意，該工具的輸出可能不完整，或列出不必要的模組。

若可散布套件的大小不是關鍵因素且可以忽略，你可以選擇使用 `includeAllModules` DSL 屬性來包含所有的執行時期模組。

## 使用 AppCDS 和 AOT 改善啟動時間 {id="improving-startup-time-with-appcds-and-aot"}

你可以透過
[應用程式類別資料共享 (AppCDS)](https://openjdk.org/jeps/310) 或
[預先 (AOT) 快取](https://openjdk.org/jeps/514)來改善桌面應用程式的啟動時間。
基準測試結果請參閱 [Compose Multiplatform %org.jetbrains.compose-eap% 版本說明](whats-new-compose-113.md#faster-desktop-startup-with-appcds-or-aot)。

### 選擇模式 {id="choose-a-mode"}

根據你是否需要從首次啟動就獲得更快的啟動速度，以及[用於打包的 JDK 版本](#jdk-version)來選擇模式：

| 模式             | 最低 JDK | 描述                                                                        | 封存與打包                                                                   |
|------------------|-------------|-----------------------------------------------------------------------------|------------------------------------------------------------------------------|
| `None`           | —           | 預設行為，不進行 AppCDS 或 AOT 最佳化。                                       | —                                                                            |
| `AppCdsAuto`     | 19          | 首次啟動可能較慢；後續啟動會更快。                                            | 在較長的時間首次關閉期間建立封存；不需要訓練執行。                           |
| `AppCdsPrebuild` | 21          | 從首次啟動即可獲得更快的啟動速度。                                            | 需要進行訓練執行，並在套件中包含應用程式封存。                               |
| `AotPrebuild`    | 25          | 從首次啟動即可獲得更快的啟動速度，並改進連結與 JIT 預熱。                      | 需要進行訓練執行，並在套件中包含應用程式快取。                               |

除了 `None` 之外的所有模式都會因為包含有助於應用程式更快啟動的額外資料，進而增加可散布套件的大小。

### 設定啟動最佳化 {id="configure-startup-optimization"}

選擇模式後，在 `build.gradle.kts` 檔案的 `application {}` 區塊內新增 `aot {}` 區塊。
以下範例設定了 `AotPrebuild` 模式：

```kotlin
import org.jetbrains.compose.desktop.application.dsl.AotMode

compose.desktop {
    application {
        aot {
            mode = AotMode.AotPrebuild
            // Enables AOT logging
            logging = true
        }
    }
}
```

### 準備訓練執行 {id="prepare-a-training-run"}

使用 `AppCdsPrebuild` 和 `AotPrebuild` 時，Gradle 外掛程式會在打包過程中啟動應用程式以建立封存檔案。此啟動即為訓練執行。在應用程式關閉後，打包流程將會繼續。

如果你將應用程式的打包納入 CI/CD 管線的一部分，
建置環境必須為訓練執行提供圖形環境。

在訓練執行期間，請等待應用程式顯示其初始視窗。
若還想最佳化特定功能的首次使用體驗，請開啟相應的畫面或使用這些功能。
接著關閉應用程式。封存檔會包含訓練執行期間使用過的類別。

對於自動建置，請設定應用程式等待初始視窗出現，
執行你希望訓練執行涵蓋的任何額外操作，然後自動結束。
該外掛程式會將 `compose.aot.training-run` 系統屬性設定為 `true`，以便應用程式能夠識別此執行。

以下範例在 Compose 應用程式的入口點檢查該屬性，
並在訓練執行期間延遲 10 秒後退出：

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

這 10 秒的延遲只是為了給應用程式留出載入時間的範例。
為了獲得可靠的自動建置，請在呼叫 `exitApplication()` 之前，等待初始視窗已顯示且所有額外操作均已完成的信號。

## 指定發行屬性 {id="specifying-distribution-properties"}

### 套件版本 {id="package-version"}

原生發行套件必須具有特定的套件版本。
若要指定套件版本，你可以使用下列 DSL 屬性（按優先順序從高到低排列）：

* `nativeDistributions.<os>.<packageFormat>PackageVersion` 為單一套件格式指定版本。
* `nativeDistributions.<os>.packageVersion` 為單一目標作業系統指定版本。
* `nativeDistributions.packageVersion` 為所有套件指定版本。

在 macOS 上，你還可以使用下列 DSL 屬性指定建置版本（同樣按優先順序從高到低排列）：

* `nativeDistributions.macOS.<packageFormat>PackageBuildVersion` 為單一套件格式指定建置版本。
* `nativeDistributions.macOS.packageBuildVersion` 為所有 macOS 套件指定建置版本。

如果你沒有指定建置版本，Gradle 會改用套件版本。如需 macOS 上版本設定的詳細資訊，
請參閱 [`CFBundleShortVersionString`](https://developer.apple.com/documentation/bundleresources/information_property_list/cfbundleshortversionstring) 
和 [`CFBundleVersion`](https://developer.apple.com/documentation/bundleresources/information_property_list/cfbundleversion) 文件。

以下是按優先順序指定套件版本的範本：

```kotlin
compose.desktop {
    application {
        nativeDistributions {
            // Version for all packages
            packageVersion = "..." 
          
            macOS {
              // Version for all macOS packages
              packageVersion = "..."
              // Version for the dmg package only
              dmgPackageVersion = "..." 
              // Version for the pkg package only
              pkgPackageVersion = "..." 
              
              // Build version for all macOS packages
              packageBuildVersion = "..."
              // Build version for the dmg package only
              dmgPackageBuildVersion = "..." 
              // Build version for the pkg package only
              pkgPackageBuildVersion = "..." 
            }
            windows {
              // Version for all Windows packages
              packageVersion = "..."  
              // Version for the msi package only
              msiPackageVersion = "..."
              // Version for the exe package only
              exePackageVersion = "..." 
            }
            linux {
              // Version for all Linux packages
              packageVersion = "..."
              // Version for the deb package only
              debPackageVersion = "..."
              // Version for the rpm package only
              rpmPackageVersion = "..."
            }
        }
    }
}
```
{initial-collapse-state="collapsed" collapsible="true" collapsed-title="compose.desktop { application { nativeDistributions { packageVersion ="}

若要定義套件版本，請遵循以下規則：

<table>
    
<tr>
<td>檔案類型</td>
        <td>版本格式</td>
        <td>詳細資訊</td>
</tr>

    
<tr>
<td><code>dmg</code>, <code>pkg</code></td>
        <td><code>MAJOR[.MINOR][.PATCH]</code></td>
        <td>
            <ul>
                <li><code>MAJOR</code> 為非負整數</li>
                <li><code>MINOR</code> 為選填的非負整數</li>
                <li><code>PATCH</code> 為選填的非負整數</li>
            </ul>
        </td>
</tr>

    
<tr>
<td><code>msi</code>, <code>exe</code></td>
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
                <li><code>EPOCH</code> 為選填的非負整數</li>
                <li><code>UPSTREAM_VERSION</code>:
                    <ul>
                        <li>只能包含字母數字以及 <code>.</code>、<code>+</code>、<code>-</code>、<code>~</code> 字元</li>
                        <li>必須以數字開頭</li>
                    </ul>
                </li>
                <li><code>DEBIAN_REVISION</code>:
                    <ul>
                        <li>選填</li>
                        <li>只能包含字母數字以及 <code>.</code>、<code>+</code>、<code>~</code> 字元</li>
                    </ul>
                </li>
            </ul>
            如需更多詳細資訊，請參閱 <a href="https://www.debian.org/doc/debian-policy/ch-controlfields.html#version">Debian 文件</a>。
        </td>
</tr>

    
<tr>
<td><code>rpm</code></td>
        <td>任意格式</td>
        <td>版本不得包含 <code>-</code>（連字號）字元。</td>
</tr>

</table>

### JDK 版本 {id="jdk-version"}

該外掛程式使用 `jpackage`，其要求的 JDK 版本不得低於 [JDK 17](https://openjdk.java.net/projects/jdk/17/)。 
指定 JDK 版本時，請確保符合下列至少一項要求：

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

若要為原生發行套件使用自訂輸出目錄，請如下所示設定 `outputBaseDir` 屬性：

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

若要客製化應用程式的啟動流程，你可以自訂下列屬性：

<table>
  
<tr>
<td>屬性</td>
    <td>描述</td>
</tr>

  
<tr>
<td><code>mainClass</code></td>
    <td>包含 <code>main</code> 方法的類別的完全限定類名。</td>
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

在 `nativeDistributions` DSL 區塊內，你可以設定以下屬性：

<table>
  
<tr>
<td>屬性</td>
    <td>描述</td>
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
    <td>應用程式的描述。</td>
    <td>無</td>
</tr>

  
<tr>
<td><code>copyright</code></td>
    <td>應用程式的版權資訊。</td>
    <td>無</td>
</tr>

  
<tr>
<td><code>vendor</code></td>
    <td>應用程式的廠商。</td>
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

若要打包和載入資源，你可以使用 Compose Multiplatform 資源庫、JVM 資源載入機制，或者直接將檔案新增至已打包的應用程式中。

### 資源庫 {id="resources-library"}

為專案設定資源最直接的方法是使用資源庫。
透過資源庫，你可以在所有受支援平台的共用程式碼中存取資源。
詳情請參閱[多平台資源](compose-multiplatform-resources.md)。

### JVM 資源載入 {id="jvm-resource-loading"}

桌面版 Compose Multiplatform 運作於 JVM 平台上，這意味著你可以使用 `java.lang.Class` API 從
`.jar` 檔案中載入資源。你可以透過
[`Class::getResource`](https://docs.oracle.com/en/java/javase/15/docs/api/java.base/java/lang/Class.html#getResource(java.lang.String))
或 [`Class::getResourceAsStream`](https://docs.oracle.com/en/java/javase/15/docs/api/java.base/java/lang/Class.html#getResourceAsStream(java.lang.String)) 存取 `src/main/resources` 目錄中的檔案。

### 將檔案新增至封裝後的應用程式 {id="adding-files-to-packaged-application"}

在某些情況下，從 `.jar` 檔案載入資源可能較不實用，例如當你擁有特定目標平台的資產，
且只需要在 macOS 套件中包含檔案而不需要在 Windows 套件中包含時。

在這些情況下，你可以設定 Gradle 外掛程式以在安裝目錄中包含額外的資源檔案。
使用 DSL 指定資源根目錄，如下所示：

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
位於 `<RESOURCES_ROOT_DIR>/<OS_NAME>` 的檔案將僅包含在為特定作業系統建置的套件中。
`<OS_NAME>` 的有效值為：`windows`、`macos` 和 `linux`。

3. **作業系統與架構專屬資源：**
位於 `<RESOURCES_ROOT_DIR>/<OS_NAME>-<ARCH_NAME>` 的檔案將僅包含在針對特定作業系統和 CPU 架構組合所建置的套件中。
`<ARCH_NAME>` 的有效值為：`x64` 和 `arm64`。
例如，`<RESOURCES_ROOT_DIR>/macos-arm64` 中的檔案將僅包含在適用於 Apple 晶片 Mac 的套件中。

你可以使用 `compose.application.resources.dir` 系統屬性來存取包含的資源：

```kotlin
import java.io.File

val resourcesDir = File(System.getProperty("compose.application.resources.dir"))

fun main() {
    println(resourcesDir.resolve("resource.txt").readText())
}
```

## 自訂原始碼集 {id="custom-source-sets"}

如果你使用 `org.jetbrains.kotlin.jvm` 或 
`org.jetbrains.kotlin.multiplatform` 外掛程式，可以使用預設設定：

* 使用 `org.jetbrains.kotlin.jvm` 的設定會包含來自 `main` [原始碼集](https://docs.gradle.org/current/userguide/java_plugin.html#source_sets)的內容。
* 使用 `org.jetbrains.kotlin.multiplatform` 的設定會包含來自單一 [JVM 目標](multiplatform-dsl-reference.md#targets)的內容。
  如果你定義了多個 JVM 目標，預設設定將會停用。在這種情況下，你需要手動設定外掛程式，
  或者指定單一目標（請見下文）。

若預設設定不明確或不足以滿足需求，你可以透過幾種方式進行自訂：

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

手動方式：

* 使用 `disableDefaultConfiguration` 停用預設設定。
* 使用 `fromFiles` 指定要包含的檔案。
* 指定 `mainJar` 檔案屬性，以指向包含 main 類別的 `.jar` 檔案。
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

請確保你的應用程式圖示具備以下各作業系統專屬的格式：

* macOS 使用 `.icns`
* Windows 使用 `.ico`
* Linux 使用 `.png`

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

可以使用相應的 DSL 區塊來設定平台專屬設定：

``` kotlin
compose.desktop {
    application {
        nativeDistributions {
            macOS {
                // Options for macOS
            }
            windows {
                // Options for Windows
            }
            linux {
                // Options for Linux
            }
        }
    }
}
```

下表說明了所有受支援的平台專屬選項。**不建議**使用未記錄的屬性。

<table>
    
<tr>
<td>平台</td>
        <td>選項</td>
        <td width="500">描述</td>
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
        <td>指定預設安裝目錄的絕對或相對路徑。
            在 Windows 上，你也可以使用 <code>dirChooser = true</code> 來允許在安裝過程中自訂路徑。</td>
</tr>

    
<tr>
<td rowspan="8">Linux</td>
        <td><code>packageName = "custom-package-name"</code></td>
        <td>覆寫預設應用程式名稱。</td>
</tr>

    
<tr>
<td><code>debMaintainer = "maintainer@example.com"</code></td>
        <td>指定套件維護者的電子郵件。</td>
</tr>

    
<tr>
<td><code>menuGroup = "my-example-menu-group"</code></td>
        <td>為應用程式定義功能表群組。</td>
</tr>

    
<tr>
<td><code>appRelease = "1"</code></td>
        <td>為 rpm 套件設定 release 值，或為 deb 套件設定 revision 值。</td>
</tr>

    
<tr>
<td><code>appCategory = "CATEGORY"</code></td>
        <td>為 rpm 套件指派 group 值，或為 deb 套件指派 section 值。</td>
</tr>

    
<tr>
<td><code>rpmLicenseType = "TYPE_OF_LICENSE"</code></td>
        <td>指明 rpm 套件的授權類型。</td>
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
            指定應用程式的唯一識別碼，只能包含英數字元 
            (<code>A-Z</code>, <code>a-z</code>, <code>0-9</code>)、連字號 (<code>-</code>) 及 
            句點 (<code>.</code>)。建議使用反向 DNS 表示法 (<code>com.mycompany.myapp</code>)。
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
            執行應用程式所需的最低 macOS 版本。詳情請參閱
            <a href="https://developer.apple.com/documentation/bundleresources/information_property_list/lsminimumsystemversion">
                <code>LSMinimumSystemVersion</code></a>。
        </td>
</tr>

    
<tr>
<td><code>signing</code>, <code>notarization</code>, <code>provisioningProfile</code>, <code>runtimeProvisioningProfile</code></td>
        <td>
            請參閱
            <a href="https://github.com/JetBrains/compose-multiplatform/tree/master/tutorials/Signing_and_notarization_on_macOS">
               簽署與公證 macOS 發行套件</a>教學。
        </td>
</tr>

    
<tr>
<td><code>appStore = true</code></td>
        <td>指定是否針對 Apple App Store 進行建置與簽署。需要至少 JDK 17。</td>
</tr>

    
<tr>
<td><code>appCategory</code></td>
        <td>
            應用程式在 Apple App Store 中的類別。針對 App Store 建置時，預設值為 
            <code>public.app-category.utilities</code>，否則為 <code>Unknown</code>。
            有效類別清單請參閱 
            <a href="https://developer.apple.com/documentation/bundleresources/information_property_list/lsapplicationcategorytype">
                <code>LSApplicationCategoryType</code>
            </a>。
        </td>
</tr>

    
<tr>
<td><code>entitlementsFile.set(File("PATH_ENT"))</code></td>
        <td>
            指定包含簽署時所用授權權限 (entitlements) 的檔案路徑。提供自訂檔案時，
            請確保新增 Java 應用程式所需的授權權限。針對 App Store 建置時所使用的預設檔案請參閱 
            <a href="https://github.com/openjdk/jdk/blob/master/src/jdk.jpackage/macosx/classes/jdk/jpackage/internal/resources/sandbox.plist">
                sandbox.plist</a>。請注意，此預設檔案可能會依 JDK 版本而有所不同。若未指定檔案，外掛程式將使用 
            <code>jpackage</code> 提供的預設授權權限。詳情請參閱
            <a href="https://github.com/JetBrains/compose-multiplatform/tree/master/tutorials/Signing_and_notarization_on_macOS">
               簽署與公證 macOS 發行套件</a>教學。
        </td>
</tr>

    
<tr>
<td><code>runtimeEntitlementsFile.set(File("PATH_R_ENT"))</code></td>
        <td>
            指定包含簽署 JVM 執行時期時所用授權權限 (entitlements) 的檔案路徑。提供自訂檔案時，
            請確保新增 Java 應用程式所需的授權權限。針對 App Store 建置時所使用的預設檔案請參閱 
            <a href="https://github.com/openjdk/jdk/blob/master/src/jdk.jpackage/macosx/classes/jdk/jpackage/internal/resources/sandbox.plist">
                sandbox.plist</a>。請注意，此預設檔案可能會依 JDK 版本而有所不同。若未指定檔案，外掛程式將使用 
            <code>jpackage</code> 提供的預設授權權限。詳情請參閱
            <a href="https://github.com/JetBrains/compose-multiplatform/tree/master/tutorials/Signing_and_notarization_on_macOS">
               簽署與公證 macOS 發行套件</a>教學。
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
            設定套件建置版本。詳情請參閱<a href="#package-version">套件版本</a>章節。
        </td>
</tr>

    
<tr>
<td><code>dmgPackageBuildVersion = "DMG_VERSION"</code></td>
        <td>
            設定 DMG 專屬的套件建置版本。詳情請參閱<a href="#package-version">套件版本</a>章節。
        </td>
</tr>

    
<tr>
<td><code>pkgPackageBuildVersion = "PKG_VERSION"</code></td>
        <td>
            設定 PKG 專屬的套件建置版本。詳情請參閱<a href="#package-version">套件版本</a>章節。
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
            <td>啟用以個別使用者為基礎來安裝應用程式。</td>
</tr>

        
<tr>
<td><code>menuGroup = "start-menu-group"</code></td>
            <td>將應用程式新增至指定的「開始」功能表群組。</td>
</tr>

        
<tr>
<td><code>upgradeUuid = "UUID"</code></td>
            <td>指定一個唯一識別碼 (ID)，當有比已安裝版本更新的版本時，允許使用者透過安裝程式更新應用程式。
            此值在單一應用程式中必須保持不變。
            詳情請參閱 <a href="https://wixtoolset.org/documentation/manual/v3/howtos/general/generate_guids.html">How To: Generate a GUID</a>。</td>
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

現代 macOS 版本不允許使用者執行從網路下載的未簽署應用程式。如果你嘗試執行此類應用程式，將會遇到以下錯誤：「YourApp is damaged and can't be open. You should eject the disk image」（YourApp 已損毀，無法開啟。你應該退出磁碟映像檔）。

若要了解如何簽署與公證你的應用程式，請參閱我們的[教學](https://github.com/JetBrains/compose-multiplatform/blob/master/tutorials/Signing_and_notarization_on_macOS/README.md)。

### macOS 上的資訊屬性清單 (Info.plist) {id="information-property-list-on-macos"}

雖然 DSL 支援基本的平台專屬自訂，但仍可能會有超出所提供功能的情況。
如果你需要指定 DSL 中未呈現的 `Info.plist` 值，
可以包含一段原始 XML 作為因應措施。此 XML 將會附加到應用程式的 `Info.plist` 中。

#### 範例：深層連結 (Deep linking) {id="example-deep-linking"}

1. 在 `build.gradle.kts` 檔案中定義自訂 URL 配置 (scheme)：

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

如此一來，類似 `compose://foo/bar` 的連結現在便能從瀏覽器重新導向至你的應用程式。

## 精簡與混淆 {id="minification-and-obfuscation"}

Compose Multiplatform Gradle 外掛程式包含對 [ProGuard](https://www.guardsquare.com/proguard) 的內建支援。 
ProGuard 是一款用於程式碼精簡與混淆的[開源工具](https://github.com/Guardsquare/proguard)。

對於每個*預設*打包任務（未包含 ProGuard），Gradle 外掛程式都會提供一個 *release* 任務（包含 ProGuard）：

<table>
  
<tr>
<td width="400">Gradle 任務</td>
    <td>描述</td>
</tr>

  
<tr>
<td>
        <p>預設：<code>createDistributable</code></p>
        <p>Release：<code>createReleaseDistributable</code></p>
    </td>
    <td>建立隨附 JDK 和資源的應用程式映像。</td>
</tr>

  
<tr>
<td>
        <p>預設：<code>runDistributable</code></p>
        <p>Release：<code>runReleaseDistributable</code></p>
    </td>
    <td>執行隨附 JDK 和資源的應用程式映像。</td>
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
    <td>將應用程式映像打包成 <code>&lt;FORMAT_NAME&gt;</code> 檔案。</td>
</tr>

  
<tr>
<td>
        <p>預設：<code>packageDistributionForCurrentOS</code></p>
        <p>Release：<code>packageReleaseDistributionForCurrentOS</code></p>
    </td>
    <td>將應用程式映像打包成與目前作業系統相容的格式。</td>
</tr>

  
<tr>
<td>
        <p>預設：<code>packageUberJarForCurrentOS</code></p>
        <p>Release：<code>packageReleaseUberJarForCurrentOS</code></p>
    </td>
    <td>將應用程式映像打包成 uber (fat) `.jar`。</td>
</tr>

  
<tr>
<td>
        <p>預設：<code>notarize&lt;FORMAT_NAME&gt;</code></p>
        <p>Release：<code>notarizeRelease&lt;FORMAT_NAME&gt;</code></p>
    </td>
    <td>上傳 <code>&lt;FORMAT_NAME&gt;</code> 應用程式映像進行公證（僅限 macOS）。</td>
</tr>

  
<tr>
<td>
        <p>預設：<code>checkNotarizationStatus</code></p>
        <p>Release：<code>checkReleaseNotarizationStatus</code></p>
    </td>
    <td>檢查公證是否成功（僅限 macOS）。</td>
</tr>

</table>

預設設定會啟用數個預先定義的 ProGuard 規則：

* 應用程式映像會經過精簡，即移除未使用的類別。
* `compose.desktop.application.mainClass` 會被用作入口點。
* 包含數個 `keep` 規則，以確保 Compose 執行時期能維持正常運作。

在大多數情況下，你不需要任何額外設定即可產出精簡後的應用程式。 
然而，ProGuard 可能無法追蹤位元組碼中的某些使用情況，例如透過反射存取類別時。 
若你遇到僅在經過 ProGuard 處理後才出現的問題，可能需要新增自訂規則。

你可以使用以下選項，在 `buildTypes.release.proguard` 區塊內透過 Gradle DSL 設定 ProGuard：

* `configurationFiles` 指定自訂 ProGuard 設定檔。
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

* `obfuscate` 啟用程式碼混淆。混淆預設為停用。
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

* `optimize` 控制 ProGuard 最佳化。最佳化預設為啟用。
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

* `joinOutputJars` 產出單一 uber-JAR。預設情況下，
  ProGuard 會為每個輸入的 `.jar` 產出獨立的 `.jar` 檔案。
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

* `version` 設定特定的 ProGuard 版本。JDK 25 需要至少 ProGuard 7.8.0，
  這也是從 Compose Multiplatform 1.12.0 開始的預設版本。
  如果你使用較舊版本的 Compose Multiplatform 並搭配 JDK 25 進行建置，請明確將此屬性設定為 `7.8.0`：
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

有關 ProGuard 規則和設定選項的完整清單，請參閱 Guardsquare 的 [ProGuard 手冊](https://www.guardsquare.com/manual/configuration/usage)。

## 下一步？ {id="what-s-next"}

探索有關[桌面元件](https://github.com/JetBrains/compose-multiplatform/tree/master/tutorials#desktop)的教學。