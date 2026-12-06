[//]: # (title: 建置最終原生二進位檔)

預設情況下，Kotlin/Native 目標會被編譯為 `*.klib` 程式庫構件，它可以被 Kotlin/Native 本身作為相依性取用，但無法直接執行或作為原生程式庫使用。

若要宣告最終的原生二進位檔（例如可執行檔或共用程式庫），請使用原生目標的 `binaries` 屬性。
該屬性代表除了預設的 `*.klib` 構件之外，為此目標建置的原生二進位檔集合，並提供了一組用於宣告與設定它們的方法。

> `kotlin-multiplatform` 外掛程式預設不會建立任何正式環境二進位檔。預設唯一可用的二進位檔是偵錯測試可執行檔，它可讓您從 `test` 編譯中執行單元測試。
>
{style="note"}

由 Kotlin/Native 編譯器產生的二進位檔可能包含第三方程式碼、資料或衍生作品。
這表示如果您發佈經 Kotlin/Native 編譯的最終二進位檔，
應始終在二進位檔發行版本中包含必要的[授權檔案](https://kotlinlang.org/docs/native-binary-licenses.html)。

## 宣告二進位檔 {id="declare-binaries"}

使用下列工廠方法來宣告 `binaries` 集合的元素。

| 工廠方法 | 二進位檔類型 | 適用於 |
|----------------|-----------------------|--------------------------------------------|
| `executable`   | 產品可執行檔 | 所有原生目標 |
| `test`         | 測試可執行檔 | 所有原生目標 |
| `sharedLib`    | 共用原生程式庫 | 所有原生目標 |
| `staticLib`    | 靜態原生程式庫 | 所有原生目標 |
| `framework`    | Objective-C 框架 | 僅適用於 macOS、iOS、watchOS 和 tvOS 目標 |

最簡單的版本不需要任何額外參數，並會為每種組建類型建立一個二進位檔。目前有兩種組建類型可用：

* `DEBUG` – 產生未最佳化的二進位檔，其中包含額外的元資料，在使用[偵錯工具](https://kotlinlang.org/docs/native-debugging.html)時非常有用
* `RELEASE` – 產生不含偵錯資訊的最佳化二進位檔

下列程式碼片段建立了兩個可執行二進位檔：debug 與 release：

```kotlin
kotlin {
    linuxX64 { // 請改為定義您的目標。
        binaries {
            executable {
                // 二進位檔設定。
            }
        }
    }
}
```

如果不需要[額外設定](multiplatform-dsl-reference.md#native-targets)，您可以省略 Lambda 運算式：

```kotlin
binaries {
    executable()
}
```

您可以指定要為哪些組建類型建立二進位檔。在以下範例中，僅會建立 `debug` 可執行檔：

<Tabs group="build-script">
<TabItem title="Kotlin" group-key="kotlin">

```kotlin
binaries {
    executable(listOf(DEBUG)) {
        // 二進位檔設定。
    }
}
```

</TabItem>
<TabItem title="Groovy" group-key="groovy">

```groovy
binaries {
    executable([DEBUG]) {
        // 二進位檔設定。
    }
}
```

</TabItem>
</Tabs>

您也可以宣告具有自訂名稱的二進位檔：

<Tabs group="build-script">
<TabItem title="Kotlin" group-key="kotlin">

```kotlin
binaries {
    executable("foo", listOf(DEBUG)) {
        // 二進位檔設定。
    }

    // 可以省略組建類型清單
    //（此時將使用所有可用的組建類型）。
    executable("bar") {
        // 二進位檔設定。
    }
}
```

</TabItem>
<TabItem title="Groovy" group-key="groovy">

```groovy
binaries {
    executable('foo', [DEBUG]) {
        // 二進位檔設定。
    }

    // 可以省略組建類型清單
    //（此時將使用所有可用的組建類型）。
    executable('bar') {
        // 二進位檔設定。
    }
}
```

</TabItem>
</Tabs>

第一個引數設定了名稱前綴，這是二進位檔案的預設名稱。例如，對於 Windows，該程式碼會產生 `foo.exe` 和 `bar.exe` 檔案。您還可以使用該名稱前綴在[組建指令碼中存取該二進位檔](#access-binaries)。

## 存取二進位檔 {id="access-binaries"}

您可以存取二進位檔以[對其進行設定](multiplatform-dsl-reference.md#native-targets)或取得其屬性（例如輸出檔案的路徑）。

您可以透過二進位檔的唯一名稱來取得它。該名稱基於名稱前綴（如果已指定）、組建類型和二進位檔類型，遵循以下模式：`<可選的名稱前綴><組建類型><二進位檔類型>`，例如 `releaseFramework` 或 `testDebugExecutable`。

> 靜態和共用程式庫分別具有後綴 static 和 shared，例如 `fooDebugStatic` 或 `barReleaseShared`。
>
{style="note"}

<Tabs group="build-script">
<TabItem title="Kotlin" group-key="kotlin">

```kotlin
// 如果不存在此二進位檔則失敗。
binaries["fooDebugExecutable"]
binaries.getByName("fooDebugExecutable")

// 如果不存在此二進位檔則回傳 null。
binaries.findByName("fooDebugExecutable")
```

</TabItem>
<TabItem title="Groovy" group-key="groovy">

```groovy
// 如果不存在此二進位檔則失敗。
binaries['fooDebugExecutable']
binaries.fooDebugExecutable
binaries.getByName('fooDebugExecutable')

// 如果不存在此二進位檔則回傳 null。
binaries.findByName('fooDebugExecutable')
```

</TabItem>
</Tabs>

或者，您可以使用具型別的 getter，透過名稱前綴和組建類型來存取二進位檔。

<Tabs group="build-script">
<TabItem title="Kotlin" group-key="kotlin">

```kotlin
// 如果不存在此二進位檔則失敗。
binaries.getExecutable("foo", DEBUG)
binaries.getExecutable(DEBUG)          // 如果未設定名稱前綴，則跳過第一個引數。
binaries.getExecutable("bar", "DEBUG") // 您也可以將字串用於組建類型。

// 類似的 getter 也可用於其他二進位檔類型：
// getFramework、getStaticLib 和 getSharedLib。

// 如果不存在此二進位檔則回傳 null。
binaries.findExecutable("foo", DEBUG)

// 類似的 getter 也可用於其他二進位檔類型：
// findFramework、findStaticLib 和 findSharedLib。
```

</TabItem>
<TabItem title="Groovy" group-key="groovy">

```groovy
// 如果不存在此二進位檔則失敗。
binaries.getExecutable('foo', DEBUG)
binaries.getExecutable(DEBUG)          // 如果未設定名稱前綴，則跳過第一個引數。
binaries.getExecutable('bar', 'DEBUG') // 您也可以將字串用於組建類型。

// 類似的 getter 也可用於其他二進位檔類型：
// getFramework、getStaticLib 和 getSharedLib。

// 如果不存在此二進位檔則回傳 null。
binaries.findExecutable('foo', DEBUG)

// 類似的 getter 也可用於其他二進位檔類型：
// findFramework、findStaticLib 和 findSharedLib。
```

</TabItem>
</Tabs>

## 匯出相依性至二進位檔 {id="export-dependencies-to-binaries"}

建置 Objective-C 框架或原生程式庫（共用或靜態）時，您可能不僅需要打包目前專案的類別，還需要打包其相依項的類別。使用 `export` 方法指定要匯出到二進位檔的相依性。

<Tabs group="build-script">
<TabItem title="Kotlin" group-key="kotlin">

```kotlin
kotlin {
    //...
    sourceSets {
        macosMain.dependencies {
            // 將被匯出。
            api(project(":dependency"))
            api("org.example:exported-library:1.0")
            // 將不會被匯出。
            api("org.example:not-exported-library:1.0")
        }
    }
    macosArm64("macos").binaries {
        framework {
            export(project(":dependency"))
            export("org.example:exported-library:1.0")
        }
        sharedLib {
            // 可以將不同的相依性集合匯出到不同的二進位檔中。
            export(project(':dependency'))
        }
    }
}
```

</TabItem>
<TabItem title="Groovy" group-key="groovy">

```groovy
kotlin {
    //...
    sourceSets {
        macosMain.dependencies {
            // 將被匯出。
            api project(':dependency')
            api 'org.example:exported-library:1.0'
            // 將不會被匯出。
            api 'org.example:not-exported-library:1.0'
        }
    }
    macosArm64("macos").binaries {
        framework {
            export project(':dependency')
            export 'org.example:exported-library:1.0'
        }
        sharedLib {
            // 可以將不同的相依性集合匯出到不同的二進位檔中。
            export project(':dependency')
        }
    }
}
```

</TabItem>
</Tabs>

例如，您在 Kotlin 中實作了數個模組，並希望從 Swift 存取它們。在 Swift 應用程式中使用多個 Kotlin/Native 框架會受到限制，但您可以建立一個保護傘（umbrella）框架並將所有這些模組匯出到其中。

> 您只能匯出對應原始碼集的 [`api` 相依性](https://kotlinlang.org/docs/gradle-configure-project.html#dependency-types)。
>
{style="note"}

當您匯出相依性時，它會將其所有的 API 包含到框架 API 中。
編譯器會將該相依項的程式碼新增至框架中，即使您只使用了其中的一小部分。
這會停用匯出相依項（以及在某種程度上對其相依項）的無效程式碼消除功能。

預設情況下，匯出以非傳遞方式進行。這意味著如果您匯出相依於程式庫 `bar` 的程式庫 `foo`，則只有 `foo` 的方法會被新增至輸出框架中。

您可以使用 `transitiveExport` 選項變更此行為。如果設為 `true`，則程式庫 `bar` 的宣告也會被匯出。

> 不建議使用 `transitiveExport`：它會將已匯出相依性的所有傳遞相依項新增至框架中。
> 這可能會增加編譯時間與二進位檔大小。
>
> 在大多數情況下，您不需要將所有這些相依性新增至框架 API 中。
> 請針對需要直接從 Swift 或 Objective-C 程式碼存取的相依項明確使用 `export`。
>
{style="warning"}

<Tabs group="build-script">
<TabItem title="Kotlin" group-key="kotlin">

```kotlin
binaries {
    framework {
        export(project(":dependency"))
        // 傳遞式匯出。
        transitiveExport = true
    }
}
```

</TabItem>
<TabItem title="Groovy" group-key="groovy">

```groovy
binaries {
    framework {
        export project(':dependency')
        // 傳遞式匯出。
        transitiveExport = true
    }
}
```

</TabItem>
</Tabs>

## 建置通用框架 {id="build-universal-frameworks"}

預設情況下，Kotlin/Native 產生的 Objective-C 框架僅支援單一平台。但是，您可以使用 [`lipo` 工具](https://llvm.org/docs/CommandGuide/llvm-lipo.html)將此類框架合併為單個通用 (fat) 二進位檔。
這項操作對於 32 位元和 64 位元的 iOS 框架特別有意義。在這種情況下，您可以在 32 位元和 64 位元裝置上使用產生的通用框架。

> Fat 框架必須具有與原始框架相同的基底名稱。否則將會收到錯誤。
>
{style="warning"}

<Tabs group="build-script">
<TabItem title="Kotlin" group-key="kotlin">

```kotlin
import org.jetbrains.kotlin.gradle.tasks.FatFrameworkTask

kotlin {
    // 建立並設定目標。
    val watchossimulator64 = watchosSimulatorArm64("watchossimulator64")
    val watchos64 = watchosArm64("watchos64")
    configure(listOf(watchossimulator64, watchos64)) {
        binaries.framework {
            baseName = "MyFramework"
        }
    }
    // 建立建置 fat 框架的任務。
    tasks.register<FatFrameworkTask>("debugFatFramework") {
        // Fat 框架必須具有與原始框架相同的基底名稱。
        baseName = "MyFramework"
        // 預設目的目錄為 "<組建目錄>/fat-framework"。
        destinationDirProperty.set(layout.buildDirectory.dir("fat-framework/debug"))
        // 指定要合併的框架。
        from(
            watchossimulator64.binaries.getFramework("DEBUG"),
            watchos64.binaries.getFramework("DEBUG")
        )
    }
}
```

</TabItem>
<TabItem title="Groovy" group-key="groovy">

```groovy
import org.jetbrains.kotlin.gradle.tasks.FatFrameworkTask

kotlin {
    // 建立並設定目標。
    targets {
        watchosSimulatorArm64("watchossimulator64")
        watchosArm64("watchos64")
        configure([watchossimulator64, watchos64]) {
            binaries.framework {
                baseName = "MyFramework"
            }
        }
    }
    // 建立建置 fat 框架的任務。
    tasks.register("debugFatFramework", FatFrameworkTask) {
        // Fat 框架必須具有與原始框架相同的基底名稱。
        baseName = "MyFramework"
        // 預設目的目錄為 "<組建目錄>/fat-framework"。
        destinationDirProperty.set(layout.buildDirectory.dir("fat-framework/debug"))
        // 指定要合併的框架。
        from(
            targets.watchossimulator64.binaries.getFramework("DEBUG"),
            targets.watchos64.binaries.getFramework("DEBUG")
        )
    }
}
```

</TabItem>
</Tabs>

## 建置 XCFramework {id="build-xcframeworks"}

所有 Kotlin Multiplatform 專案都可以使用 XCFramework 作為輸出，將所有目標平台和架構的邏輯收集在單一套裝組合（bundle）中。
與[通用 (fat) 框架](#build-universal-frameworks)不同，在將應用程式發佈到 App Store 之前，您不需要移除所有不必要的架構。

<Tabs group="build-script">
<TabItem title="Kotlin" group-key="kotlin">

```kotlin
import org.jetbrains.kotlin.gradle.plugin.mpp.apple.XCFramework

plugins {
    kotlin("multiplatform") version "%kotlinVersion%"
}

kotlin {
    val xcf = XCFramework()
    val iosTargets = listOf(iosArm64(), iosSimulatorArm64())
    
    iosTargets.forEach {
        it.binaries.framework {
            baseName = "shared"
            xcf.add(this)
        }
    }
}
```

</TabItem>
<TabItem title="Groovy" group-key="groovy">

```groovy
import org.jetbrains.kotlin.gradle.plugin.mpp.apple.XCFrameworkConfig

plugins {
    id 'org.jetbrains.kotlin.multiplatform' version '%kotlinVersion%'
}

kotlin {
    def xcf = new XCFrameworkConfig(project)
    def iosTargets = [iosArm64(), iosSimulatorArm64()]
    
    iosTargets.forEach {
        it.binaries.framework {
            baseName = 'shared'
            xcf.add(it)
        }
    }
}
```

</TabItem>
</Tabs>

當您宣告 XCFramework 時，Kotlin Gradle 外掛程式將註冊數個 Gradle 任務：

* `assembleXCFramework`
* `assemble<Framework name>DebugXCFramework`
* `assemble<Framework name>ReleaseXCFramework`

<a id="build-frameworks"></a>

如果您在專案中使用 [CocoaPods 整合](multiplatform-cocoapods-overview.md)，可以使用 Kotlin CocoaPods Gradle 外掛程式建置 XCFramework。它包含以下任務，可建置包含所有已註冊目標的 XCFramework 並產生 podspec 檔案：

* `podPublishReleaseXCFramework`：產生 release XCFramework 以及 podspec 檔案。
* `podPublishDebugXCFramework`：產生 debug XCFramework 以及 podspec 檔案。
* `podPublishXCFramework`：同時產生 debug 與 release XCFramework 以及 podspec 檔案。

這可以幫助您透過 CocoaPods 將專案的共用部分與行動應用程式分開發佈。您還可以使用 XCFramework 發佈到私有或公開 podspec 存儲庫。

> 如果這些框架是針對不同版本的 Kotlin 建置的，則不建議將 Kotlin 框架發佈到公開存儲庫。這樣做可能會導致終端使用者的專案發生衝突。
>
{style="warning"}

## 自訂 Info.plist 檔案 {id="customize-the-info-plist-file"}

產生框架時，Kotlin/Native 編譯器會產生資訊屬性清單檔案 `Info.plist`。
您可以使用對應的二進位檔選項自訂其屬性：

| 屬性 | 二進位檔選項 |
|------------------------------|----------------------------|
| `CFBundleIdentifier`         | `bundleId`                 |
| `CFBundleShortVersionString` | `bundleShortVersionString` |
| `CFBundleVersion`            | `bundleVersion`            |

若要啟用此功能，請傳遞編譯器旗標 `-Xbinary=$option=$value`，或在特定框架的 Gradle DSL 中設定 `binaryOption("option", "value")`：

```kotlin
binaries {
    framework {
        binaryOption("bundleId", "com.example.app")
        binaryOption("bundleVersion", "2")
    }
}
```