[//]: # (title: Multiplatform Gradle DSL 參考)

Kotlin Multiplatform Gradle 外掛程式是用於建立 Kotlin Multiplatform 專案的工具。
此處我們提供了其內容的參考指南；在為 Kotlin Multiplatform 專案編寫 Gradle 建置指令碼時，可將其用作備忘錄。了解 [Kotlin Multiplatform 專案的概念、如何建立以及設定它們](multiplatform-discover-project.md)。

## ID 與版本 {id="id-and-version"}

Kotlin Multiplatform Gradle 外掛程式的完整限定名稱為 `org.jetbrains.kotlin.multiplatform`。
若使用 Kotlin Gradle DSL，你可以透過 `kotlin("multiplatform")` 套用此外掛程式。
外掛程式版本與 Kotlin 發行版本一致。最新版本為 %kotlinVersion%。

<Tabs group="build-script">
<TabItem title="Kotlin" group-key="kotlin">

```kotlin
plugins {
    kotlin("multiplatform") version "%kotlinVersion%"
}
```

</TabItem>
<TabItem title="Groovy" group-key="groovy">

```groovy
plugins {
    id 'org.jetbrains.kotlin.multiplatform' version '%kotlinVersion%'
}
```

</TabItem>
</Tabs>

## 頂層區塊 {id="top-level-blocks"}

`kotlin {}` 是 Gradle 建置指令碼中用於多平台專案設定的頂層區塊。
在 `kotlin {}` 內部，你可以編寫以下區塊：

| **區塊**             | **說明**                                                                                                                                |
|----------------------|------------------------------------------------------------------------------------------------------------------------------------------|
| _&lt;targetName&gt;_ | 宣告專案的特定目標。可用目標的名稱列於[目標](#targets)一節。                                                                               |
| `targets`            | 列出專案的所有目標。                                                                                                                      |
| `sourceSets`         | 設定專案預定義的[原始碼集](#source-sets)並宣告自訂原始碼集。                                                                              |
| `compilerOptions`    | 指定通用的擴充層級[編譯器選項](#compiler-options)，用作所有目標和共用原始碼集的預設值。                                                   |
| `dependencies`       | 設定[通用相依性](#configure-dependencies-at-the-top-level)。（實驗性）                                                                     |

## 目標 {id="targets"}

_目標 (target)_ 是建置的一部分，負責編譯、測試和封裝針對某個受支援平台的軟體。Kotlin 為每個平台都提供了目標，因此你可以指示 Kotlin 針對該特定目標編譯程式碼。進一步了解[設定目標](multiplatform-discover-project.md#targets)。

每個目標可以有一個或多個[編譯](#compilations)。除了用於測試和生產用途的預設編譯之外，你還可以[建立自訂編譯](multiplatform-configure-compilations.md#create-a-custom-compilation)。

多平台專案的目標在 `kotlin {}` 內的相應區塊中描述，例如 `jvm`、`android`、`iosArm64`。
可用目標的完整清單如下：

<table>
    
<tr>
<th>目標平台</th>
        <th>目標</th>
        <th>說明</th>
</tr>

    
<tr>
<td>Kotlin/JVM</td>
        <td><code>jvm</code></td>
        <td></td>
</tr>

    
<tr>
<td rowspan="2">Kotlin/Wasm</td>
        <td><code>wasmJs</code></td>
        <td>若你打算在 JavaScript 執行時中執行專案，請使用此項。</td>
</tr>

    
<tr>
<td><code>wasmWasi</code></td>
        <td>若你需要支援 <a href="https://github.com/WebAssembly/WASI">WASI</a> 系統介面，請使用此項。</td>
</tr>

    
<tr>
<td>Kotlin/JS</td>
        <td><code>js</code></td>
        <td>
            <p>選取執行環境：</p>
            <list>
                <li><code>browser {}</code> 用於在瀏覽器中執行的應用程式。</li>
                <li><code>nodejs {}</code> 用於在 Node.js 上執行的應用程式。</li>
            </list>
            <p>在<a href="https://kotlinlang.org/docs/js-project-setup.html#execution-environments">設定 Kotlin/JS 專案</a>中進一步了解。</p>
        </td>
</tr>

    
<tr>
<td>Kotlin/Native</td>
        <td></td>
        <td>
            <p>在 <a href="https://kotlinlang.org/docs/native-target-support.html">Kotlin/Native 目標支援</a>中了解目前支援 macOS、Linux 和 Windows 主機的目標。</p>
        </td>
</tr>

    
<tr>
<td>Android 應用程式與程式庫</td>
        <td><code>android</code></td>
        <td>
            <p>手動套用 Android Gradle 外掛程式：<code>com.android.application</code> 或 <code>com.android.kotlin.multiplatform.library</code>。</p>
            <p>每個 Gradle 子專案只能建立一個 Android 目標。</p>
        </td>
</tr>

</table>

> 當前主機不支援的目標在建置期間會被忽略，因此不會發佈。
>
{style="note"}

```groovy
kotlin {
    jvm()
    iosArm64()
    macosArm64()
    js().browser()
}
```

目標的設定可包含兩個部分：

* 所有目標皆適用的[通用設定](#common-target-configuration)。
* 特定目標的專屬設定。

每個目標可以有一個或多個[編譯](#compilations)。

### 通用目標設定 {id="common-target-configuration"}

在任何目標區塊中，你都可以使用以下宣告：

| **名稱**            | **說明**                                                                                                                                                   | 
|---------------------|------------------------------------------------------------------------------------------------------------------------------------------------------------|
| `platformType`      | 此目標的 Kotlin 平台。可用值：`jvm`、`androidJvm`、`js`、`wasm`、`native`、`common`。                                                                      |
| `artifactsTaskName` | 建置此目標最終產物的任務名稱。                                                                                                                             |
| `components`        | 用於設定 Gradle 發佈的元件。                                                                                                                               |
| `compilerOptions`   | 用於該目標的[編譯器選項](#compiler-options)。此宣告會覆寫在[頂層](multiplatform-dsl-reference.md#top-level-blocks)設定的任何 `compilerOptions {}`。         |

### Web 目標 {id="web-targets"}

`js {}` 區塊描述 Kotlin/JS 目標的設定，而 `wasmJs {}` 區塊描述與 JavaScript 互通的 Kotlin/Wasm 目標的設定。依據目標執行環境的不同，它們可以包含以下兩個區塊之一：

| **名稱**              | **說明**                             | 
|-----------------------|--------------------------------------|
| [`browser`](#browser) | 瀏覽器目標的設定。                   |
| [`nodejs`](#node-js)  | Node.js 目標的設定。                 |

進一步了解[設定 Kotlin/JS 專案](https://kotlinlang.org/docs/js-project-setup.html)。

獨立的 `wasmWasi {}` 區塊描述支援 WASI 系統介面的 Kotlin/Wasm 目標設定。它支援 `nodejs` 和 `wasmtime` 執行環境：

```kotlin
kotlin {
    wasmWasi {
        nodejs()
        wasmtime()
        binaries.executable()
    }
}
```

所有 Web 目標（`js`、`wasmJs` 和 `wasmWasi`）也支援 `binaries.executable()` 呼叫。它明確指示 Kotlin 編譯器發出可執行檔。如需詳細資訊，請參閱 Kotlin/JS 文件中的[執行環境](https://kotlinlang.org/docs/js-project-setup.html#execution-environments)。

#### 瀏覽器 {id="browser"}

`browser {}` 可包含以下設定區塊：

| **名稱**       | **說明**                                                                   | 
|----------------|----------------------------------------------------------------------------|
| `testRuns`     | 測試執行的設定。                                                           |
| `runTask`      | 專案執行的設定。                                                           |
| `webpackTask`  | 使用 [Webpack](https://webpack.js.org/) 進行專案打包的設定。               |
| `distribution` | 輸出檔案的路徑。                                                           |

```kotlin
kotlin {
    js().browser {
        webpackTask { /* ... */ }
        testRuns { /* ... */ }
        distribution {
            directory = File("$projectDir/customdir/")
        }
    }
}
```

#### Node.js {id="node-js"}

`nodejs {}` 可包含測試與執行任務的設定：

| **名稱**   | **說明**                          | 
|------------|-----------------------------------|
| `testRuns` | 測試執行的設定。                  |
| `runTask`  | 專案執行的設定。                  |

```kotlin
kotlin {
    js().nodejs {
        runTask { /* ... */ }
        testRuns { /* ... */ }
    }
}
```

### Native 目標 {id="native-targets"}

對於 Native 目標，以下專屬區塊可用：

| **名稱**    | **說明**                                                 | 
|-------------|----------------------------------------------------------|
| `binaries`  | 要產生的[二進位檔](#binaries)之設定。                    |
| `cinterops` | [與 C 程式庫互通](#cinterops)的設定。                   |

#### 二進位檔 {id="binaries"}

有以下幾種二進位檔：

| **名稱**     | **說明**               | 
|--------------|------------------------|
| `executable` | 產品可執行檔。         |
| `test`       | 測試可執行檔。         |
| `sharedLib`  | 共用程式庫。           |
| `staticLib`  | 靜態程式庫。           |
| `framework`  | Objective-C 架構。     |

```kotlin
kotlin {
    linuxX64 { // 改用你的目標。
        binaries {
            executable {
                // 二進位檔設定。
            }
        }
    }
}
```

對於二進位檔設定，以下參數可用：

| **名稱**             | **說明**                                                                                                                                                                                     | 
|----------------------|----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| `compilation`        | 建置二進位檔所依據的編譯。預設情況下，`test` 二進位檔基於 `test` 編譯，而其他二進位檔則基於 `main` 編譯。                                                                                     |
| `linkerOpts`         | 在二進位檔建置期間傳遞給系統連結器的選項。                                                                                                                                                   |
| `baseName`           | 輸出檔案的自訂基底名稱。最終檔名將透過向此基底名稱新增系統相關的前綴與後綴來組成。                                                                                                           |
| `entryPoint`         | 可執行二進位檔的進入點函式。預設為根套件中的 `main()`。                                                                                                                                      |
| `outputFile`         | 存取輸出檔案。                                                                                                                                                                               |
| `linkTask`           | 存取連結任務。                                                                                                                                                                               |
| `runTask`            | 存取可執行二進位檔的執行任務。對於非 `linuxX64`、`macosArm64` 或 `mingwX64` 的目標，此值為 `null`。                                                                                           |
| `isStatic`           | 用於 Objective-C 架構。包含靜態程式庫而非動態程式庫。                                                                                                                                        |
| `disableNativeCache` | <p>停用編譯快取。僅在特殊情況下使用，因為這會增加編譯時間。</p><p>必須包含停用快取的 Kotlin `version` 以及 `reason`。也可以選擇指定問題追蹤器中 `issue` 的 URL。</p>                          |

<Tabs group="build-script">
<TabItem title="Kotlin" group-key="kotlin">

```kotlin
binaries {
    executable("my_executable", listOf(RELEASE)) {
        // 基於 test 編譯建置二進位檔。
        compilation = compilations["test"]

        // 連結器的自訂命令列選項。
        linkerOpts = mutableListOf("-L/lib/search/path", "-L/another/search/path", "-lmylib")

        // 輸出檔案的基底名稱。
        baseName = "foo"

        // 自訂進入點函式。
        entryPoint = "org.example.main"

        // 存取輸出檔案。
        println("Executable path: ${outputFile.absolutePath}")

        // 存取連結任務。
        linkTask.dependsOn(additionalPreprocessingTask)

        // 存取執行任務。
        // 請注意，runTask 對於非主機平台為 null。
        runTask?.dependsOn(prepareForRun)
    }

    framework("my_framework" listOf(RELEASE)) {
        // 將靜態程式庫而非動態程式庫包含到架構中。
        isStatic = true

        // 為此二進位檔停用編譯快取
        disableNativeCache(
            version = DisableCacheInKotlinVersion.2_3_0,
            reason = "Cache bug",
            issue = URI("https://youtrack.com/YY-1111")
        )
    }
}
```

</TabItem>
<TabItem title="Groovy" group-key="groovy">

```groovy
binaries {
    executable('my_executable', [RELEASE]) {
        // 基於 test 編譯建置二進位檔。
        compilation = compilations.test

        // 連結器的自訂命令列選項。
        linkerOpts = ['-L/lib/search/path', '-L/another/search/path', '-lmylib']

        // 輸出檔案的基底名稱。
        baseName = 'foo'

        // 自訂進入點函式。
        entryPoint = 'org.example.main'

        // 存取輸出檔案。
        println("Executable path: ${outputFile.absolutePath}")

        // 存取連結任務。
        linkTask.dependsOn(additionalPreprocessingTask)

        // 存取執行任務。
        // 請注意，runTask 對於非主機平台為 null。
        runTask?.dependsOn(prepareForRun)
    }

    framework('my_framework' [RELEASE]) {
        // 將靜態程式庫而非動態程式庫包含到架構中。
        isStatic = true

        // 為此二進位檔停用編譯快取
        disableNativeCache(
            version = DisableCacheInKotlinVersion .2_3_0,
            reason = 'Cache bug',
            issue = URI('https://youtrack.com/YY-1111')
        )
    }
}
```

</TabItem>
</Tabs>

進一步了解[建置原生二進位檔](multiplatform-build-native-binaries.md)。

#### Cinterops {id="cinterops"}

`cinterops` 是與原生程式庫互通之描述的集合。
若要提供與某個程式庫的互通性，請在 `cinterops` 中新增一個項目並定義其參數：

| **名稱**         | **說明**                                              | 
|------------------|-------------------------------------------------------|
| `definitionFile` | 描述原生 API 的 `.def` 檔案。                         |
| `packageName`    | 產生的 Kotlin API 的套件前綴。                         |
| `compilerOpts`   | 由 cinterop 工具傳遞給編譯器的選項。                  |
| `includeDirs`    | 搜尋標頭檔的目錄。                                    |
| `header`         | 要包含在繫結中的標頭檔。                              |
| `headers`        | 要包含在繫結中的標頭檔清單。                          |

<Tabs group="build-script">
<TabItem title="Kotlin" group-key="kotlin">

```kotlin
kotlin {
    linuxX64 { // 替換為你需要的目標。
        compilations.getByName("main") {
            val myInterop by cinterops.creating {
                // 描述原生 API 的定義檔。
                // 預設路徑為 src/nativeInterop/cinterop/<interop-name>.def
                definitionFile.set(project.file("def-file.def"))

                // 存放產生的 Kotlin API 的套件。
                packageName("org.sample")

                // 由 cinterop 工具傳遞給編譯器的選項。
                compilerOpts("-Ipath/to/headers")

                // 標頭檔搜尋目錄（類似於 -I<path> 編譯器選項）。
                includeDirs.allHeaders("path1", "path2")

                // includeDirs.allHeaders 的捷徑。
                includeDirs("include/directory", "another/directory")

                // 要包含在繫結中的標頭檔。
                header("path/to/header.h")
                headers("path/to/header1.h", "path/to/header2.h")
            }

            val anotherInterop by cinterops.creating { /* ... */ }
        }
    }
}
```

</TabItem>
<TabItem title="Groovy" group-key="groovy">

```groovy
kotlin {
    linuxX64 { // 替換為你需要的目標。
        compilations.main {
            cinterops {
                myInterop {
                    // 描述原生 API 的定義檔。
                    // 預設路徑為 src/nativeInterop/cinterop/<interop-name>.def
                    definitionFile = project.file("def-file.def")

                    // 存放產生的 Kotlin API 的套件。
                    packageName 'org.sample'

                    // 由 cinterop 工具傳遞給編譯器的選項。
                    compilerOpts '-Ipath/to/headers'

                    // 標頭檔搜尋目錄（類似於 -I<path> 編譯器選項）。
                    includeDirs.allHeaders("path1", "path2")

                    // includeDirs.allHeaders 的捷徑。
                    includeDirs("include/directory", "another/directory")

                    // 要包含在繫結中的標頭檔。
                    header("path/to/header.h")
                    headers("path/to/header1.h", "path/to/header2.h")
                }

                anotherInterop { /* ... */ }
            }
        }
    }
}
```

</TabItem>
</Tabs>

如需更多 cinterop 屬性，請參閱[定義檔](https://kotlinlang.org/docs/native-definition-file.html#properties)。

### Android 目標 {id="android-targets"}

Kotlin Multiplatform Gradle 外掛程式提供了一個特定函式，可協助你為 Android 目標設定[組建變體 (build variants)](https://developer.android.com/studio/build/build-variants)：

| **名稱**                      | **說明**                                                                                                                                             | 
|-------------------------------|------------------------------------------------------------------------------------------------------------------------------------------------------|
| `publishLibraryVariants()`    | 指定要發佈的組建變體。進一步了解[發佈 Android 程式庫](multiplatform-publish-lib-setup.md#publish-an-android-library)。                              |

```kotlin
kotlin {
    android {
        publishLibraryVariants("release")
    }
}
```

進一步了解 [Android 編譯](multiplatform-configure-compilations.md#compilation-for-android)。

> `kotlin {}` 區塊內的 `android` 設定並不會取代任何 Android 專案的組建組態。
> 在 [Android 開發人員文件](https://developer.android.com/studio/build)中進一步了解如何編寫 Android 專案的建置指令碼。
>
{style="note"}

## 原始碼集 {id="source-sets"}

`sourceSets {}` 區塊描述專案的原始碼集。一個原始碼集包含共同參與編譯的 Kotlin 原始程式碼檔案，以及它們的資源與相依性。

多平台專案包含為其目標提供的[預定義](#predefined-source-sets)原始碼集；開發人員也可以依據自身需求建立[自訂](#custom-source-sets)原始碼集。

### 預定義原始碼集 {id="predefined-source-sets"}

預定義原始碼集會在建立多平台專案時自動設定。
可用的預定義原始碼集如下：

| **名稱**                                    | **說明**                                                                                                                                                                                                      | 
|---------------------------------------------|---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| `commonMain`                                | 所有平台之間共用的程式碼和資源。在所有多平台專案中均可用。用於專案的所有主要[編譯](#compilations)。                                                                                                          |
| `commonTest`                                | 所有平台之間共用的測試程式碼和資源。在所有多平台專案中均可用。用於專案的所有測試編譯。                                                                                                                        |
| _&lt;targetName&gt;&lt;compilationName&gt;_ | 特定編譯的目標專屬原始碼。_&lt;targetName&gt;_ 是預定義目標的名稱，而 _&lt;compilationName&gt;_ 是此目標的編譯名稱。例如：`jsTest`、`jvmMain`。                                                              |

<Tabs group="build-script">
<TabItem title="Kotlin" group-key="kotlin">

```kotlin
kotlin {
    //...
    sourceSets {
        commonMain { /* ... */ }
    }
}
```

</TabItem>
<TabItem title="Groovy" group-key="groovy">

```groovy
kotlin {
    //...
    sourceSets { 
        commonMain { /* ... */ }
    }
}
```

</TabItem>
</Tabs>

進一步了解[原始碼集](multiplatform-discover-project.md#source-sets)。

### 自訂原始碼集 {id="custom-source-sets"}

自訂原始碼集由專案開發人員手動建立。
若要建立自訂原始碼集，請在 `sourceSets` 區段內新增一個帶有其名稱的區段。
如果使用 Kotlin Gradle DSL，請以 `by creating` 標記自訂原始碼集。

<Tabs group="build-script">
<TabItem title="Kotlin" group-key="kotlin">

```kotlin
kotlin {
    //...
    sourceSets { 
        val myMain by creating { /* ... */ } // 建立名為 'myMain' 的新原始碼集
    }
}
```

</TabItem>
<TabItem title="Groovy" group-key="groovy">

```groovy
kotlin {
    //...
    sourceSets { 
        myMain { /* ... */ } // 建立或設定名為 'myMain' 的原始碼集
    }
}
```

</TabItem>
</Tabs>

請注意，新建立的原始碼集並未與其他原始碼集連線。若要在專案的編譯中使用它，請[將其與其他原始碼集連線](multiplatform-hierarchy.md#manual-configuration)。

### 原始碼集參數 {id="source-set-parameters"}

原始碼集的設定存放在 `sourceSets {}` 的對應區塊中。原始碼集具有以下參數：

| **名稱**           | **說明**                                                                               | 
|--------------------|----------------------------------------------------------------------------------------|
| `kotlin.srcDir`    | 原始碼集目錄中 Kotlin 原始程式碼檔案的位置。                                           |
| `resources.srcDir` | 原始碼集目錄中資源的位置。                                                             |
| `dependsOn`        | [與另一個原始碼集的關聯](multiplatform-hierarchy.md#manual-configuration)。            |
| `dependencies`     | 原始碼集的[相依性](#dependencies)。                                                    |
| `languageSettings` | 套用至共用原始碼集的[語言設定](#language-settings)。                                   |

<Tabs group="build-script">
<TabItem title="Kotlin" group-key="kotlin">

```kotlin
kotlin { 
    //...
    sourceSets { 
        commonMain {
            kotlin.srcDir("src")
            resources.srcDir("res")

            dependencies {
                /* ... */
            }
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
        commonMain {
            kotlin.srcDir('src')
            resources.srcDir('res')

            dependencies {
                /* ... */
            }
        }
    }
}
``` 

</TabItem>
</Tabs>

## 編譯 {id="compilations"}

一個目標可以有一個或多個編譯，例如用於生產或測試。有些[預定義編譯](#predefined-compilations)會在目標建立時自動新增。你也可以額外建立[自訂編譯](#custom-compilations)。

若要參照目標的所有或某些特定編譯，請使用 `compilations` 物件集合。
在 `compilations` 中，你可以依名稱參照編譯。

進一步了解[設定編譯](multiplatform-configure-compilations.md)。

### 預定義編譯 {id="predefined-compilations"}

除了 Android 目標外，專案的每個目標都會自動建立預定義編譯。
可用的預定義編譯如下：

| **名稱** | **說明**                            | 
|----------|-------------------------------------|
| `main`   | 生產原始碼的編譯。                  |
| `test`   | 測試的編譯。                        |

<Tabs group="build-script">
<TabItem title="Kotlin" group-key="kotlin">

```kotlin
kotlin {
    jvm {
        val main by compilations.getting {
            output // 取得 main 編譯輸出
        }

        compilations["test"].runtimeDependencyFiles // 取得 test 執行時類別路徑
    }
}
```

</TabItem>
<TabItem title="Groovy" group-key="groovy">

```groovy
kotlin {
    jvm {
        compilations.main.output // 取得 main 編譯輸出
        compilations.test.runtimeDependencyFiles // 取得 test 執行時類別路徑
    }
}
```

</TabItem>
</Tabs>

### 自訂編譯 {id="custom-compilations"}

除了預定義編譯外，你還可以建立自己的自訂編譯。
為此，請在新的編譯與 `main` 編譯之間建立 [`associateWith`](https://kotlinlang.org/docs/gradle-configure-project.html#associate-compiler-tasks) 關聯。如果你使用的是 Kotlin Gradle DSL，請以 `by creating` 標記自訂編譯：

<Tabs group="build-script">
<TabItem title="Kotlin" group-key="kotlin">

```kotlin
kotlin {
    jvm {
        compilations {
            val main by getting
            val integrationTest by creating {
                // 匯入 main 及其類別路徑作為相依性，並建立 internal 可見性
                associateWith(main)
                defaultSourceSet {
                    dependencies {
                        implementation(kotlin("test-junit"))
                        /* ... */
                    }
                }

                // 建立測試任務以執行此編譯產生的測試
                testRuns.create("integration") {
                    // 設定測試任務
                    setExecutionSourceFrom(integrationTest)
                }
            }
        }
    }
}
```

</TabItem>
<TabItem title="Groovy" group-key="groovy">

```groovy
kotlin {
    jvm {
        compilations.create('integrationTest') {
            def main = compilations.main
            // 匯入 main 及其類別路徑作為相依性，並建立 internal 可見性
            associateWith(main)
            defaultSourceSet {
                dependencies {
                    implementation kotlin('test-junit')
                    /* ... */
                }
            }

            // 建立測試任務以執行此編譯產生的測試
            testRuns.create('integration') {
                // 設定測試任務
                setExecutionSourceFrom(compilations.integrationTest)
            }
        }
    }
}
```

</TabItem>
</Tabs>

透過關聯編譯，你將主要編譯的輸出新增為相依性，並在編譯之間建立 `internal` 可見性。

進一步了解建立[自訂編譯](multiplatform-configure-compilations.md#create-a-custom-compilation)。

### 編譯參數 {id="compilation-parameters"}

編譯具有以下參數：

| **名稱**                 | **說明**                                                                                                                                                           | 
|--------------------------|-------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| `defaultSourceSet`       | 編譯的預設原始碼集。                                                                                                                                               |
| `kotlinSourceSets`       | 參與編譯的原始碼集。                                                                                                                                               |
| `allKotlinSourceSets`    | 參與編譯的原始碼集以及透過 `dependsOn()` 連線的原始碼集。                                                                                                         |
| `compilerOptions`        | 套用至編譯的編譯器選項。如需可用選項清單，請參閱[編譯器選項](https://kotlinlang.org/docs/gradle-compiler-options.html)。                                            |
| `compileKotlinTask`      | 用於編譯 Kotlin 原始碼的 Gradle 任務。                                                                                                                             |
| `compileKotlinTaskName`  | `compileKotlinTask` 的名稱。                                                                                                                                      |
| `compileAllTaskName`     | 用於編譯該編譯之所有原始碼的 Gradle 任務名稱。                                                                                                                     |
| `output`                 | 編譯輸出。                                                                                                                                                         |
| `compileDependencyFiles` | 編譯的編譯期相依性檔案 (classpath)。對於所有 Kotlin/Native 編譯，這會自動包含標準程式庫與平台相依性。                                                             |
| `runtimeDependencyFiles` | 編譯的執行期相依性檔案 (classpath)。                                                                                                                               |

<Tabs group="build-script">
<TabItem title="Kotlin" group-key="kotlin">

```kotlin
kotlin {
    jvm {
        val main by compilations.getting {
            compileTaskProvider.configure {
                compilerOptions {
                    // 設定 'main' 編譯的 Kotlin 編譯器選項：
                    jvmTarget.set(JvmTarget.JVM_1_8)
                }
            }
        
            compileKotlinTask // 取得 Kotlin 任務 'compileKotlinJvm' 
            output // 取得 main 編譯輸出
        }
        
        compilations["test"].runtimeDependencyFiles // 取得 test 執行時類別路徑
    }

    // 設定所有目標的所有編譯：
    compilerOptions {
        allWarningsAsErrors.set(true)
    }
}
```

</TabItem>
<TabItem title="Groovy" group-key="groovy">

```groovy
kotlin {
    jvm {
        compilations.main {
            compileTaskProvider.configure {
                compilerOptions {
                    // 設定 'main' 編譯的 Kotlin 編譯器選項：
                    jvmTarget = JvmTarget.JVM_1_8
                }
            }
        }

        compilations.main.compileKotlinTask // 取得 Kotlin 任務 'compileKotlinJvm' 
        compilations.main.output // 取得 main 編譯輸出
        compilations.test.runtimeDependencyFiles // 取得 test 執行時類別路徑
    }

    // 設定所有目標的所有編譯：
    compilerOptions {
        allWarningsAsErrors = true
    }
}
```

</TabItem>
</Tabs>

## 編譯器選項 {id="compiler-options"}

你可以在專案中的三個不同層級設定編譯器選項：

* **擴充層級 (Extension level)**，位於 `kotlin {}` 區塊中。
* **目標層級 (Target level)**，位於目標區塊中。
* **編譯單元層級 (Compilation unit level)**，通常位於特定的編譯任務中。

![Kotlin 編譯器選項層級](compiler-options-levels.svg){width=700}

較高層級的設定會作為其下一層級的預設值：

* 在擴充層級設定的編譯器選項是目標層級選項的預設值，包括共用原始碼集（例如 `commonMain`、`nativeMain` 與 `commonTest`）。
* 在目標層級設定的編譯器選項是編譯單元（任務）層級選項的預設值，例如 `compileKotlinJvm` 與 `compileTestKotlinJvm` 任務。

在較低層級進行的設定會覆寫較高層級的類似設定：

* 任務層級的編譯器選項會覆寫目標或擴充層級的類似設定。
* 目標層級的編譯器選項會覆寫擴充層級的類似設定。

如需可能的編譯器選項清單，請參閱[所有編譯器選項](https://kotlinlang.org/docs/gradle-compiler-options.html#all-compiler-options)。

### 擴充層級 {id="extension-level"}

若要為專案中的所有目標設定編譯器選項，請在頂層使用 `compilerOptions {}` 區塊：

<Tabs group="build-script">
<TabItem title="Kotlin" group-key="kotlin">

```kotlin
kotlin {
    // 設定所有目標的所有編譯
    compilerOptions {
        allWarningsAsErrors.set(true)
    }
}
```

</TabItem>
<TabItem title="Groovy" group-key="groovy">

```groovy
kotlin {
    // 設定所有目標的所有編譯：
    compilerOptions {
        allWarningsAsErrors = true
    }
}
```

</TabItem>
</Tabs>

### 目標層級 {id="target-level"}

若要為專案中的特定目標設定編譯器選項，請在目標區塊內使用 `compilerOptions {}` 區塊：

<Tabs group="build-script">
<TabItem title="Kotlin" group-key="kotlin">

```kotlin
kotlin {
    jvm {
        // 設定 JVM 目標的所有編譯
        compilerOptions {
            allWarningsAsErrors.set(true)
        }
    }
}
```

</TabItem>
<TabItem title="Groovy" group-key="groovy">

```groovy
kotlin {
    jvm {
        // 設定 JVM 目標的所有編譯
        compilerOptions {
            allWarningsAsErrors = true
        }
    }
}
```

</TabItem>
</Tabs>

### 編譯單元層級 {id="compilation-unit-level"}

若要為特定任務設定編譯器選項，請在任務內使用 `compilerOptions {}` 區塊：

<Tabs group="build-script">
<TabItem title="Kotlin" group-key="kotlin">

```kotlin
task.named<KotlinJvmCompile>("compileKotlinJvm") {
    compilerOptions {
        allWarningsAsErrors.set(true)
    }
}
```

</TabItem>
<TabItem title="Groovy" group-key="groovy">

```groovy
task.named<KotlinJvmCompile>("compileKotlinJvm") {
    compilerOptions {
        allWarningsAsErrors = true
    }
}
```

</TabItem>
</Tabs>

若要為特定編譯設定編譯器選項，請在該編譯的任務提供者中使用 `compilerOptions {}` 區塊：

<Tabs group="build-script">
<TabItem title="Kotlin" group-key="kotlin">

```kotlin
kotlin {
    jvm {
        compilations.named(KotlinCompilation.MAIN_COMPILATION_NAME) {
            compileTaskProvider.configure {
                // 設定 'main' 編譯：
                compilerOptions {
                    allWarningsAsErrors.set(true)
                }
            }
        }
    }
}
```

</TabItem>
<TabItem title="Groovy" group-key="groovy">

```groovy
kotlin {
    jvm {
        compilations.named(KotlinCompilation.MAIN_COMPILATION_NAME) {
            compileTaskProvider.configure {
                // 設定 'main' 編譯：
                compilerOptions {
                    allWarningsAsErrors = true
                }
            }
        }
    }
}
```

</TabItem>
</Tabs>

### 從 `kotlinOptions {}` 遷移到 `compilerOptions {}` {collapsible="true" id="migrate-from-kotlinoptions-to-compileroptions"}

在 Kotlin 2.2.0 之前，你可以使用 `kotlinOptions {}` 區塊來設定編譯器選項。由於 `kotlinOptions {}` 區塊在 Kotlin 2.2.0 中已棄用，你需要在建置指令碼中改用 `compilerOptions {}` 區塊。如需更多資訊，請參閱[從 `kotlinOptions{}` 遷移至 `compilerOptions{}`](https://kotlinlang.org/docs/gradle-compiler-options.html#migrate-from-kotlinoptions-to-compileroptions)。

## 相依性 {id="dependencies"}

原始碼集宣告的 `dependencies {}` 區塊包含該原始碼集的相依性。

進一步了解[設定相依性](https://kotlinlang.org/docs/gradle-configure-project.html)。

有四種相依性類型：

| **名稱**         | **說明**                                                            | 
|------------------|---------------------------------------------------------------------|
| `api`            | 用於目前模組之 API 中的相依性。                                     |
| `implementation` | 用於模組內部但未暴露到模組外部的相依性。                            |
| `compileOnly`    | 僅用於編譯目前模組的相依性。                                        |
| `runtimeOnly`    | 在執行時可用，但在任何模組編譯期間不可見的相依性。                  |

<Tabs group="build-script">
<TabItem title="Kotlin" group-key="kotlin">

```kotlin
kotlin {
    //...
    sourceSets {
        commonMain {
            dependencies {
                api("com.example:foo-metadata:1.0")
            }
        }
        jvmMain {
            dependencies {
                implementation("com.example:foo-jvm:1.0")
            }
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
        commonMain {
            dependencies {
                api 'com.example:foo-metadata:1.0'
            }
        }
        jvmMain {
            dependencies {
                implementation 'com.example:foo-jvm:1.0'
            }
        }
    }
}
```

</TabItem>
</Tabs>

此外，原始碼集之間可以互相依賴並形成階層結構。在此情況下，會使用 [`dependsOn()`](#source-set-parameters) 關聯。

### 在頂層設定相依性 {id="configure-dependencies-at-the-top-level"}
<primary-label ref="Experimental"/>

你可以使用頂層的 `dependencies {}` 區塊來設定通用相依性。在此處宣告的相依性，其行為就像是新增到了 `commonMain` 或 `commonTest` 原始碼集中一樣。

若要使用頂層 `dependencies {}` 區塊，請在該區塊前新增 `@OptIn(ExperimentalKotlinGradlePluginApi::class)` 註解以選擇加入 (opt-in)：

<Tabs group="build-script">
<TabItem title="Kotlin" group-key="kotlin">

```kotlin
kotlin {
    @OptIn(ExperimentalKotlinGradlePluginApi::class)
    dependencies {
        implementation("org.jetbrains.kotlinx:kotlinx-coroutines-core:%coroutinesVersion%")
    }
}
```

</TabItem>
<TabItem title="Groovy" group-key="groovy">

```groovy
kotlin {
    dependencies {
        implementation 'org.jetbrains.kotlinx:kotlinx-coroutines-core:%coroutinesVersion%'
    }
}
```

</TabItem>
</Tabs>

在相應目標的 `sourceSets {}` 區塊內新增特定平台的相依性。

你可以在 [YouTrack](https://youtrack.jetbrains.com/issue/KT-76446) 上分享對此功能的回饋。

## 語言設定 {id="language-settings"}

原始碼集中的 `languageSettings {}` 區塊定義了專案分析和編譯的某些方面。請僅在設定專門套用於共用原始碼集的選項時使用 `languageSettings {}` 區塊。對於所有其他情況，請使用 `compilerOptions {}` 區塊在擴充或目標層級[設定編譯器選項](#compiler-options)。

以下語言設定可用：

| **名稱**                | **說明**                                                                                                                                        | 
|-------------------------|-------------------------------------------------------------------------------------------------------------------------------------------------|
| `languageVersion`       | 提供與指定 Kotlin 版本的原始碼相容性。                                                                                                          |
| `apiVersion`            | 僅允許使用來自指定版本 Kotlin 隨附程式庫的宣告。                                                                                                |
| `enableLanguageFeature` | 啟用指定的語言特性。可用值對應於目前處於實驗性階段或曾作為實驗性引入的語言特性。                                                                |
| `optIn`                 | 允許使用指定的 [opt-in 註解](https://kotlinlang.org/docs/opt-in-requirements.html)。                                                             |
| `progressiveMode`       | 啟用[漸進模式 (progressive mode)](https://kotlinlang.org/docs/whatsnew13.html#progressive-mode)。                                               |

<Tabs group="build-script">
<TabItem title="Kotlin" group-key="kotlin">

```kotlin
kotlin {
    sourceSets.all {
        languageSettings.apply {
            languageVersion = "%languageVersion%" // 可能的值：'2.2', '2.3', '2.4', '2.5', '2.6' (EXPERIMENTAL)
            apiVersion = "%apiVersion%" // 可能的值：'2.2', '2.3', '2.4', '2.5', '2.6' (EXPERIMENTAL)
            enableLanguageFeature("InlineClasses") // 語言特性名稱
            optIn("kotlin.ExperimentalUnsignedTypes") // 註解完整限定名稱
            progressiveMode = true // 預設為 false
        }
    }
}
```

</TabItem>
<TabItem title="Groovy" group-key="groovy">

```groovy
kotlin {
    sourceSets.all {
        languageSettings {
            languageVersion = '%languageVersion%' // 可能的值：'2.2', '2.3', '2.4', '2.5', '2.6' (EXPERIMENTAL)
            apiVersion = '%apiVersion%' // 可能的值：'2.2', '2.3', '2.4', '2.5', '2.6' (EXPERIMENTAL)
            enableLanguageFeature('InlineClasses') // 語言特性名稱
            optIn('kotlin.ExperimentalUnsignedTypes') // 註解完整限定名稱
            progressiveMode = true // 預設為 false
        }
    }
}
```

</TabItem>
</Tabs>