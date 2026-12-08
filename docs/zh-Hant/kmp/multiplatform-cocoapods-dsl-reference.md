[//]: # (title: CocoaPods Gradle 外掛程式 DSL 參考)

<tldr>

* 在新增 Pod 相依性之前，[完成初始設定](multiplatform-cocoapods-overview.md#set-up-an-environment-to-work-with-cocoapods)。
* 請參閱在 [Kotlin 專案中設定不同 Pod 相依性的範例專案](https://github.com/Kotlin/kmp-with-cocoapods-multitarget-xcode-sample)。
* 請查看[包含多個目標的 Xcode 專案相依於 Kotlin 程式庫](https://github.com/Kotlin/kmp-with-cocoapods-multitarget-xcode-sample)的範例專案。

</tldr>
<show-structure for="chapter,procedure" depth="2"/>

Kotlin CocoaPods Gradle 外掛程式是用於建立 Podspec 檔案的工具。要將你的 Kotlin 專案與 [CocoaPods 相依性管理工具](https://cocoapods.org/)整合，這些檔案是不可或缺的。

本 DSL 參考列出了在設定 CocoaPods 整合時可以使用的 Kotlin CocoaPods Gradle 外掛程式之主要區塊、函式與屬性。

## 啟用外掛程式 {id="enable-the-plugin"}

若要套用 CocoaPods 外掛程式，請將以下幾行新增至 `build.gradle(.kts)` 檔案中：

```kotlin
plugins {
   kotlin("multiplatform") version "%kotlinVersion%"
   kotlin("native.cocoapods") version "%kotlinVersion%"
}
```

外掛程式版本與 [Kotlin 發布版本](https://kotlinlang.org/docs/releases.html)一致。最新穩定版本為 %kotlinVersion%。

## `cocoapods {}` 區塊 {id="cocoapods-block"}

`cocoapods {}` 區塊是 CocoaPods 設定的頂層區塊。它包含 Pod 的一般資訊，包括 Pod 版本、摘要 (summary) 和首頁 (homepage) 等必要資訊，以及選用功能。

你可以在其中使用以下區塊、函式和屬性：

| **名稱**                                | **說明**                                                                                                                                                                                                                         | 
|---------------------------------------|----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| `version`                             | Pod 的版本。若未指定，將使用 Gradle 專案版本。如果這兩個屬性皆未設定，將會出現錯誤。                                                                                                                                              |
| `summary`                             | 從此專案建置的 Pod 之必要描述。                                                                                                                                                                                                  |
| `homepage`                            | 從此專案建置的 Pod 之必要首頁連結。                                                                                                                                                                                               |
| `authors`                             | 指定從此專案建置的 Pod 的作者。                                                                                                                                                                                                  |
| `podfile`                             | 設定現有的 Podfile。                                                                                                                                                                                                             |
| `noPodspec()`                         | 設定外掛程式不要為 `cocoapods` 區段產生 Podspec 檔案。                                                                                                                                                                           |
| `name`                                | 從此專案建置的 Pod 名稱。若未提供，則使用專案名稱。                                                                                                                                                                             |
| `license`                             | 從此專案建置的 Pod 的授權條款，包含其類型與文字內容。                                                                                                                                                                            |
| `framework`                           | framework 區塊用於設定由外掛程式產生的架構 (framework)。                                                                                                                                                                        |
| `source`                              | 從此專案建置的 Pod 的位置。                                                                                                                                                                                                      |
| `extraSpecAttributes`                 | 設定其他 Podspec 屬性，例如 `libraries` 或 `vendored_frameworks`。                                                                                                                                                                |
| `xcodeConfigurationToNativeBuildType` | 將自訂 Xcode 設定對應至 NativeBuildType：「Debug」對應至 `NativeBuildType.DEBUG`，「Release」對應至 `NativeBuildType.RELEASE`。                                                                                                 |
| `publishDir`                          | 設定 Pod 發布的輸出目錄。                                                                                                                                                                                                        |
| `pods`                                | 傳回 Pod 相依性清單。                                                                                                                                                                                                            |
| `pod()`                               | 為從此專案建置的 Pod 新增 CocoaPods 相依性。                                                                                                                                                                                     |
| `specRepos`                           | 使用 `url()` 新增規格存儲庫。當使用私有 Pod 作為相依性時，此設定是必需的。若要了解更多，請參閱 [CocoaPods 文件](https://guides.cocoapods.org/making/private-cocoapods.html)。                                                  |

### 目標 {id="targets"}

| iOS                 | macOS        | tvOS                 | watchOS                 |
|---------------------|--------------|----------------------|-------------------------|
| `iosArm64`          | `macosArm64` | `tvosArm64`          | `watchosArm64`          |
| `iosSimulatorArm64` |              | `tvosSimulatorArm64` | `watchosSimulatorArm64` |
|                     |              |                      | `watchosDeviceArm64`    |

對於每個目標，使用 `deploymentTarget` 屬性來指定 Pod 程式庫的最低目標版本。

套用後，CocoaPods 會將 `debug` 和 `release` 架構同時新增為所有目標的輸出二進位檔。

```kotlin
kotlin {
    iosArm64()
   
    cocoapods {
        version = "2.0"
        name = "MyCocoaPod"
        summary = "CocoaPods test library"
        homepage = "https://github.com/JetBrains/kotlin"
        
        extraSpecAttributes["vendored_frameworks"] = 'CustomFramework.xcframework'
        license = "{ :type => 'MIT', :text => 'License text'}"
        source = "{ :git => 'git@github.com:vkormushkin/kmmpodlibrary.git', :tag => '$version' }"
        authors = "Kotlin Dev"
        
        specRepos {
            url("https://github.com/Kotlin/kotlin-cocoapods-spec.git")
        }
        pod("example")
        
        xcodeConfigurationToNativeBuildType["CUSTOM_RELEASE"] = NativeBuildType.RELEASE
   }
}
```

### `framework {}` 區塊 {id="framework-block"}

`framework {}` 區塊巢狀包含在 `cocoapods` 內，用於設定從該專案建置之 Pod 的架構屬性。

> 請注意，`baseName` 為必填欄位。
>
{style="note"}

| **名稱**             | **說明**                                                                                | 
|--------------------|-----------------------------------------------------------------------------------------|
| `baseName`         | 必要的架構名稱。請使用此屬性取代已棄用的 `frameworkName`。                                |
| `isStatic`         | 定義架構連結類型。預設為動態 (dynamic)。                                                |
| `transitiveExport` | 啟用相依性匯出。                                                                        |                                                      

```kotlin
kotlin {
    cocoapods {
        version = "2.0"
        framework {
            baseName = "MyFramework"
            isStatic = false
            export(project(":anotherKMMModule"))
            transitiveExport = true
        }
    }
}
```

## `pod()` 函式 {id="pod-function"}

`pod()` 函式呼叫會為從此專案建置的 Pod 新增 CocoaPods 相依性。每個相依性都需要單獨的函式呼叫。

你可以在函式參數中指定 Pod 程式庫的名稱，並在其設定區塊中指定額外的參數值，例如程式庫的 `version` 和 `source`：

| **名稱**                       | **說明**                                                                                                                                                                                                                           | 
|------------------------------|------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| `version`                    | 程式庫版本。若要使用程式庫的最新版本，請省略此參數。                                                                                                                                                                                 |
| `source`                     | 設定 Pod 的來源：<list><li>使用 `git()` 的 Git 存儲庫。在 `git()` 後面的區塊中，你可以指定 `commit` 來使用特定提交、`tag` 來使用特定標籤，以及 `branch` 來使用存儲庫中的特定分支</li><li>使用 `path()` 的本機存儲庫</li></list> |
| `packageName`                | 指定套件名稱。                                                                                                                                                                                                                     |
| `extraOpts`                  | 指定 Pod 程式庫的選項清單。例如特定旗標：<code-block lang="Kotlin" code="extraOpts = listOf(&quot;-compiler-option&quot;)"/>                                                                                                     |
| `linkOnly`                   | 指示 CocoaPods 外掛程式將 Pod 相依性與動態架構搭配使用，而不產生 cinterop 繫結。如果與靜態架構搭配使用，該選項將會完全移除 Pod 相依性。                                                                                          |
| `interopBindingDependencies` | 包含對其他 Pod 的相依性清單。在為新 Pod 建置 Kotlin 繫結時會使用此清單。                                                                                                                                                          |
| `useInteropBindingFrom()`    | 指定用作相依性的現有 Pod 名稱。此 Pod 應在該函式執行之前進行宣告。該函式會指示 CocoaPods 外掛程式在為新 Pod 建置繫結時，使用現有 Pod 的 Kotlin 繫結。                                                                            |

```kotlin
kotlin {
    iosArm64()
    
    cocoapods {
        version = "2.0"
        summary = "CocoaPods test library"
        homepage = "https://github.com/JetBrains/kotlin"
        ios.deploymentTarget = "16.0"
      
        pod("pod_dependency") {
            version = "1.0"
            extraOpts += listOf("-compiler-option")
            linkOnly = true
            source = path(project.file("../pod_dependency"))
        }
    }
}
```

## 後續步驟 {id="what-s-next"}

* [在 Kotlin Gradle 外掛程式存儲庫中查看 Kotlin DSL 的完整語法](https://github.com/JetBrains/kotlin/blob/master/libraries/tools/kotlin-gradle-plugin/src/common/kotlin/org/jetbrains/kotlin/gradle/targets/native/cocoapods/CocoapodsExtension.kt)
* [在你的 Kotlin 專案中新增對 Pod 程式庫的相依性](multiplatform-cocoapods-libraries.md)
* [設定 Kotlin 專案與 Xcode 專案之間的相依性](multiplatform-cocoapods-xcode.md)