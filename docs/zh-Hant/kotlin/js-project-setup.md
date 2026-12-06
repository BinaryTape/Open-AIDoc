[//]: # (title: 設定 Kotlin/JS 專案)

Kotlin/JS 專案使用 Gradle 作為建構系統。為了讓開發人員能輕鬆管理其 Kotlin/JS 專案，我們提供了 `kotlin.multiplatform` Gradle 外掛程式，該外掛程式提供專案設定工具以及幫助程式工作，用以自動化 JavaScript 開發中常見的例行常式。

此外掛程式會在背景中使用 [npm](https://www.npmjs.com/) 或 [Yarn](https://yarnpkg.com/) 封裝管理員下載 npm 相依性，並使用 [webpack](https://webpack.js.org/) 將 Kotlin 專案建置為 JavaScript 搭售套件（bundle）。相依性管理和設定調整大部分都可以直接在 Gradle 建置檔中完成，並提供覆寫自動產生設定的選項以實現完全控制。

你可以在 `build.gradle(.kts)` 檔案中手動將 `org.jetbrains.kotlin.multiplatform` 外掛程式套用至 Gradle 專案：

<tabs group="build-script">
<tab title="Kotlin" group-key="kotlin">

```kotlin
plugins {
    kotlin("multiplatform") version "%kotlinVersion%"
}
```

</tab>
<tab title="Groovy" group-key="groovy">

```groovy
plugins {
    id 'org.jetbrains.kotlin.multiplatform' version '%kotlinVersion%'
}
```

</tab>
</tabs>

Kotlin Multiplatform Gradle 外掛程式允許你在建置指令碼的 `kotlin {}` 區塊中管理專案的各個層面：

```groovy
kotlin {
    // ...
}
```

在 `kotlin {}` 區塊內，你可以管理以下層面：

* [目標執行環境](#execution-environments)：瀏覽器或 Node.js 
* [設定 ECMAScript 目標](#set-an-ecmascript-target)：ES5、ES2015 或 ES2020
* [設定輸出細部程度](#configure-output-granularity)
* [產生 TypeScript 宣告檔](#generation-of-typescript-declaration-files-d-ts)
* [專案相依性](#dependencies)：Maven 和 npm
* [執行配置](#run-task)
* [測試設定](#test-task)
* 瀏覽器專案的[打包](#webpack-bundling)與 [CSS 支援](#css)
* [目標目錄](#distribution-target-directory)與[模組名稱](#module-name)
* [專案的 `package.json` 檔案](#package-json-customization)

## 執行環境 {id="execution-environments"}

Kotlin/JS 專案可以鎖定兩種不同的執行環境：

* 瀏覽器：用於瀏覽器中的用戶端指令碼編寫
* [Node.js](https://nodejs.org/)：用於在瀏覽器外部執行 JavaScript 程式碼，例如伺服器端指令碼編寫。

若要為 Kotlin/JS 專案定義目標執行環境，請新增包含 `browser {}` 或 `nodejs {}` 的 `js {}` 區塊：

```kotlin
kotlin {
    js {
        browser {
        }
        binaries.executable()
    }
}
```

指令 `binaries.executable()` 會明確指示 Kotlin 編譯器發出可執行的 `.js` 檔案。省略 `binaries.executable()` 將導致編譯器僅產生 Kotlin 內部程式庫檔案，這些檔案可由其他專案使用，但無法單獨執行。

> 這通常比建立可執行檔更快，在處理專案的非分葉（non-leaf）模組時，可能是一種最佳化手段。
>
{style="tip"}

Kotlin Multiplatform 外掛程式會自動為所選環境設定相應的工作。這包括下載並安裝執行與測試應用程式所需的環境及相依性。這讓開發人員無需額外設定即可建置、執行和測試簡單專案。此外，也有使用既有安裝環境的選項。了解如何[使用預先安裝的 Node.js](#use-pre-installed-node-js)。

## 設定 ECMAScript 目標 {id="set-an-ecmascript-target"}

Kotlin/JS 可針對 ECMAScript 標準的 ES5、ES2015 與 ES2020 版本產生 JavaScript。請選擇目標環境支援的最新版本：

* `es5` 提供與舊版 JavaScript 環境的相容性，也是預設目標。
* `es2015` 啟用對 ES2015 功能的支援，包括：
    * 模組：簡化程式碼庫並提高可維護性。
    * 類別：允許融入物件導向程式設計（OOP）原則，產出更乾淨、更直觀的程式碼。
    * 產生器：用於編譯[暫停函式 (suspend functions)](https://kotlinlang.org/docs/composing-suspending-functions.html)，有助於縮減最終搭售套件的大小並協助偵錯。
    * [JavaScript 程式碼內嵌](js-interop.md#inline-javascript)。
* `es2020` 包含所有受支援的 ES2015 功能，並允許編譯器在產生的 JavaScript 程式碼中使用 ECMAScript 2020 功能。例如，它會將 Kotlin 的 `Long` 值編譯為 JavaScript 的 `BigInt` 值。

若要設定 ECMAScript 目標，請在 `build.gradle(.kts)` 檔案中設定 `target` 屬性。例如，鎖定 ES2020：

```kotlin
tasks.withType<KotlinJsCompile>().configureEach {
    compilerOptions {
        target = "es2020"
    }
}
```

進一步了解 [ES5](https://262.ecma-international.org/5.1/)、[ES2015](https://262.ecma-international.org/6.0/) 和 [ES2020](https://262.ecma-international.org/11.0/) 標準。

## 設定輸出細部程度 {id="configure-output-granularity"}

你可以選擇編譯器在專案中輸出 `.js` 檔案的方式：

* **每個模組一個檔案**。預設情況下，JS 編譯器會為每個專案模組輸出獨立的 `.js` 檔案作為編譯結果。
* **每個專案一個檔案**。你可以透過在 `gradle.properties` 檔案中加入以下內容，將整個專案編譯為單一 `.js` 檔案：

  ```properties
  # Default: per-module
  kotlin.js.ir.output.granularity=whole-program
  ```

* **每個檔案一個輸出**。你可以設定更細緻的輸出，為每個 Kotlin 檔案產生一個（若檔案包含匯出的宣告，則為兩個）JavaScript 檔案。若要啟用逐檔（per-file）編譯模式：
  1. 將 `es2015` 或 `es2020` 設定為[編譯目標](#set-an-ecmascript-target)，以支援專案中的 ES2015 功能。
  2. 在 `gradle.properties` 檔案中加入以下內容：
  
     ```properties
     # Default: per-module
     kotlin.js.ir.output.granularity=per-file
     ```

## 產生 TypeScript 宣告檔 (`d.ts`) {id="generation-of-typescript-declaration-files-d-ts"}
<primary-label ref="experimental-opt-in"/>

Kotlin/JS 編譯器可以從你的 Kotlin 程式碼產生 TypeScript 定義。在處理混合應用程式時，JavaScript 工具與 IDE 可以利用這些定義來：

* 提供自動補全
* 支援靜態分析器
* 簡化在 JavaScript 與 TypeScript 專案中新增 Kotlin 程式碼的流程

產生 TypeScript 定義對於[共用商業邏輯的使用案例](js-overview.md#use-cases-for-kotlin-js)特別有價值。

編譯器會收集任何標記有 [`@JsExport`](js-to-kotlin-interop.md#jsexport-annotation) 的頂層宣告，並在 `.d.ts` 檔案中自動產生 TypeScript 定義。

若要產生 TypeScript 定義，請在 Gradle 建置檔中明確進行設定。在 `build.gradle.kts` 檔案的 [`js {}` 區塊](js-project-setup.md#execution-environments)中加入 `generateTypeScriptDefinitions()` 函式：

```kotlin
kotlin {
    js {
        binaries.executable()
        browser {
        }
        generateTypeScriptDefinitions()
    }
}
```

你可以在 `build/js/packages/<package_name>/kotlin` 目錄中找到這些定義，它們與對應的未經 webpack 處理的 JavaScript 程式碼位於同一處。

## 相依性 {id="dependencies"}

若要宣告相依性，請在 `build.gradle(.kts)` 檔案的 `jsMain` 原始碼集中使用 `dependencies {}` 區塊：

<tabs group="build-script">
<tab title="Kotlin" group-key="kotlin">

```kotlin
kotlin {
    sourceSets {
        jsMain {
            dependencies {
                implementation("org.example.myproject:1.1.0")
            }
        }
    }
}
```

</tab>
<tab title="Groovy" group-key="groovy">

```groovy
kotlin {
    sourceSets {
        jsMain {
            dependencies {
                implementation 'org.example.myproject:1.1.0'
            }
        }
    }
}
```

</tab>
</tabs>

僅有包含 Kotlin/JS 構件的程式庫才能作為相依性使用。若要解析相依性，請在 `build.gradle(.kts)` 檔案的 `repositories {}` 區塊中宣告 Gradle 應尋找它們的存儲庫。例如：

```kotlin
repositories {
    mavenCentral()
}
```

若你加入的程式庫對 [npm 封裝](#npm-dependencies)存在相依性，Gradle 也會自動解析這些傳遞相依性。

### Kotlin 標準函式庫 {id="kotlin-standard-libraries"}

對[標準函式庫](https://kotlinlang.org/api/latest/jvm/stdlib/index.html)的相依性會自動加入。標準函式庫的版本與 Kotlin Multiplatform 外掛程式的版本相同。

針對多平台測試，可以使用 [`kotlin.test`](https://kotlinlang.org/api/latest/kotlin.test/) API。建立多平台專案時，你可以透過在 `commonTest` 中使用單一相依性，將測試相依性新增至所有原始碼集：

<tabs group="build-script">
<tab title="Kotlin" group-key="kotlin">

```kotlin
kotlin {
    sourceSets {
        commonTest.dependencies {
            implementation(kotlin("test")) // 自動帶入所有平台相依性
        }
    }
}
```

</tab>
<tab title="Groovy" group-key="groovy">

```groovy
kotlin {
    sourceSets {
        commonTest {
            dependencies {
                implementation kotlin("test") // 自動帶入所有平台相依性
            }
        }
    }
}
```

</tab>
</tabs>

### npm 相依性 {id="npm-dependencies"}

在 JavaScript 領域中，管理相依性最常見的方式是 [npm](https://www.npmjs.com/)。它提供了最大的 JavaScript 模組公共存儲庫。

Kotlin Multiplatform Gradle 外掛程式提供了專用的 DSL，用於在原始碼集的 `dependencies {}` 區塊中宣告 npm 相依性。你呼叫的函式決定了產生的 `package.json` 檔案中由哪個欄位接收該相依性。

若要宣告一般 npm 相依性，請將其套件名稱與版本傳入 `npm()` 函式。你可以根據 [npm 的語意化版本（semver）語法](https://docs.npmjs.com/about-semantic-versioning)指定一個或多個版本範圍：

<tabs group="build-script">
<tab title="Kotlin" group-key="kotlin">

```kotlin
kotlin {
    sourceSets {
        jsMain.dependencies {
            npm("core-js", "^3.38.1")
        }
    }
}
```

</tab>
<tab title="Groovy" group-key="groovy">

```groovy
kotlin {
    sourceSets {
        jsMain.dependencies {
            npm 'core-js', '^3.38.1'
        }
    }
}
```

</tab>
</tabs>

以下函式將 npm 宣告對應至 `package.json` 欄位：

| 函式 | `package.json` 欄位 | 說明 |
|---|---|---|
| `npm()` | `dependencies` | |
| `npmDev()` | `devDependencies` | |
| `npmOptional()` | `optionalDependencies` | |
| `npmPeer()` | `peerDependencies` | 不支援基於檔案的相依性。 |

若要進一步了解每種類型的相依性最適合哪些情況，請參閱官方 [npm 關於 `package.json` 的文件](https://docs.npmjs.com/cli/v6/configuring-npm/package-json)。

這些函式也支援惰性宣告。版本可以是 `Provider<String>`，本地套件可以使用 `File` 或 `Provider<Directory>` 位置來指定。例如，你可以將 Gradle 版本目錄（version catalog）用於 npm 相依性版本：

```toml
# gradle/libs.versions.toml
[versions]
npm-bundleAnalyzerVersion = "^1.0.0"
```

```kotlin
// build.gradle.kts
kotlin {
    sourceSets {
        jsMain.dependencies {
            npm("my-design-system", file("local-packages/my-design-system"))
            npmDev("webpack-bundle-analyzer", libs.versions.npm.bundleAnalyzerVersion)
        }
    }
}
```

#### 從舊版 DSL 遷移 {id="migrate-from-the-old-dsl"}

如果你的建置指令碼使用了舊版 npm 相依性 DSL，請先進行遷移：

1. 移除已棄用的 Gradle 設定包裝函式，例如 `implementation(npm("..."))` → `npm("...")`。

   你也可以遵循 IDE 快速修正建議來移除設定包裝函式。
2. 更新已棄用的函式，如下所示：

   | 已棄用 | 新 DSL |
   |---|---|
   | `devNpm()` | `npmDev()` |
   | `optionalNpm()` | `npmOptional()` |
   | `peerNpm()` | `npmPeer()` |

編譯時會從其使用的所有原始碼集（例如 `commonMain`、`webMain` 和 `jsMain`）收集 npm 宣告。由於 `package.json` 欄位中的同一個套件只能列出一次，外掛程式會合併重複的宣告：

* 相同的宣告會被去重。
* 同一套件的不同版本範圍會合併為 npm 交叉範圍，例如 `"^1.0.0 >=1.1.0"`。
* 像 `file:`、`git:` 或 tarball URL 等位置識別符無法合併。在這種情況下，外掛程式會在單一診斷訊息中回報所有衝突及其所屬的原始碼集。

預設情況下，外掛程式會使用獨立的 [Yarn](https://yarnpkg.com/lang/en/) 封裝管理員執行個體來下載並安裝 npm 相依性。它開箱即用且無需額外設定，但你可以[依據特定需求進行微調](#yarn)。

你也可以改為直接使用 [npm](https://www.npmjs.com/) 封裝管理員來處理 npm 相依性。若要使用 npm 作為你的封裝管理員，請在 `gradle.properties` 檔案中設定以下屬性：

```none
kotlin.js.yarn=false
```

安裝 npm 相依性後，你可以按照[從 Kotlin 呼叫 JS](js-interop.md)中所述，在程式碼中使用其 API。

## run 任務 {id="run-task"}

Kotlin Multiplatform Gradle 外掛程式提供了 `jsBrowserDevelopmentRun` 任務，讓你無需額外設定即可執行純 Kotlin/JS 專案。

對於在瀏覽器中執行 Kotlin/JS 專案，此任務是 `browserDevelopmentRun` 任務的別名（該任務在 Kotlin 多平台專案中也可用）。它使用 [webpack-dev-server](https://webpack.js.org/configuration/dev-server/) 來提供你的 JavaScript 構件服務。
如果你想要自訂 `webpack-dev-server` 使用的設定，例如調整伺服器執行的連接埠，請使用 [webpack 設定檔](#webpack-bundling)。

若要執行鎖定 Node.js 的 Kotlin/JS 專案，請使用作為 `nodeRun` 任務別名的 `jsNodeDevelopmentRun` 任務。

若要執行專案，請執行標準生命週期任務 `jsBrowserDevelopmentRun`，或其對應的別名：

```bash
./gradlew jsBrowserDevelopmentRun
```

若要在修改原始程式碼檔案後自動觸發應用程式重新建置，請使用 Gradle 的[持續建置](https://docs.gradle.org/current/userguide/command_line_interface.html#sec:continuous_build)功能：

```bash
./gradlew jsBrowserDevelopmentRun --continuous
```

或 

```bash
./gradlew jsBrowserDevelopmentRun -t
```

專案建置成功後，`webpack-dev-server` 將自動重新整理瀏覽器頁面。

## test 任務 {id="test-task"}

Kotlin Multiplatform Gradle 外掛程式會自動為專案設定測試基礎結構。它會下載並安裝所需的測試執行器與其他相依性。

對於瀏覽器專案，你可以在 [Karma](#karma) 測試執行器與新的[瀏覽器測試專用 DSL](#dsl-for-browser-testing) 之間進行選擇。
對於 Node.js 專案，則提供 [Mocha](#node-js) 測試架構。

該外掛程式還提供了實用的測試功能，例如：

* 原始碼對應檔（source map）產生
* 測試報告產生
* 主控台中的測試執行結果

### Karma {id="karma"}

> Karma 專案已[被棄用](https://github.com/karma-runner/karma#karma)。預期不會再有新功能或錯誤修復。作為瀏覽器測試的替代方案，請嘗試新的[瀏覽器測試專用 DSL](#dsl-for-browser-testing)。
> 
{style="warning"}

若要設定 [Karma](https://karma-runner.github.io/) 測試執行器，請在 `build.gradle(.kts)` 檔案中的瀏覽器 `testTask` 內部新增 `useKarma {}` 區塊。例如，若要針對特定瀏覽器執行測試，請使用：

```kotlin
kotlin {
    js {
        browser {
            testTask {
                useKarma {
                    useIe()
                    useSafari()
                    useFirefox()
                    useChrome()
                    useChromeCanary()
                    useChromeHeadless()
                    usePhantomJS()
                    useOpera()
                }
            }
        }
        binaries.executable()
        // ...
    }
}
```

或者，你可以在 `gradle.properties` 檔案中加入瀏覽器的測試目標：

```text
kotlin.js.browser.karma.browsers=firefox,safari
```

這允許你為所有模組定義瀏覽器清單，然後在特定模組的建置檔中加入特定瀏覽器。

Kotlin Multiplatform Gradle 外掛程式會在建置時自動於 `build/js/packages/projectName-test/karma.conf.js` 產生 Karma 設定檔。該檔案包含你在建置檔中的 `useKarma {}` 區塊所設定的選項。

你也可以在專案根目錄下的 `karma.config.d` 目錄中放置額外的設定檔。在建置時，此目錄中的所有 `.js` 設定檔都會被讀取並自動合併到產生的 `karma.conf.js` 中。

有關 Karma 設定的更多資訊，請參閱 [Karma 文件](https://karma-runner.github.io/6.4/config/configuration-file.html)。

### 瀏覽器測試專用 DSL {id="dsl-for-browser-testing"}
<primary-label ref="experimental-opt-in"/>

Kotlin 提供了一種實驗性的 DSL，用於在瀏覽器環境中執行 Kotlin/JS 測試。它的設計與具體技術無關。目前的實作在底層包含以下工具：

* [Playwright](https://playwright.dev/)：充當瀏覽器驅動程式與散布管理員，支援 Chromium、Firefox 和 WebKit (Safari) 瀏覽器引擎。
* [Mocha](https://mochajs.org/)：充當測試執行器。
* [webpack](https://webpack.js.org/)：充當打包工具（在[未來版本](https://youtrack.jetbrains.com/issue/KT-48308/)中將替換為 [Vite](https://vite.dev/)）。

若要試用新的瀏覽器測試專用 DSL，請在 Kotlin/JS 目標的 `browser {}` 內加入選擇加入（opt-in）的 `test {}` 區塊：

```kotlin
import org.jetbrains.kotlin.gradle.ExperimentalJsTestDsl
import kotlin.time.Duration.Companion.seconds

kotlin {
    js {
        browser {
            @OptIn(ExperimentalJsTestDsl::class)
            test {
                // 使用 kotlin.Duration 為所有執行器設定預設逾時時間
                timeout = 30.seconds
                // 使用 Gradle provider 設定無頭（headless）模式
                headless = providers
                    .environmentVariable("IS_IN_CI")
                    .map { it.toBoolean() }
                    .orElse(false)
                // 啟用並設定自訂的 Chromium 執行器
                chromium("chromium-no-webgl2") {
                    // 覆寫此執行器的預設逾時時間
                    timeout = 10.seconds

                    // Chromium 專屬的額外啟動引數
                    launchArgs.add("--disable-webgl2")
                }
                // 啟用 Firefox 執行器
                firefox()
                // 啟用 WebKit (Safari) 測試執行器
                webkit()
                // 啟用並設定自訂的 WebKit 執行器
                webkit("headful") {
                    headless = false
                }
            }
        }
    }
}
```

有關新瀏覽器測試 DSL 設定的更多資訊，請參閱[在 Kotlin/JS 中執行測試](js-running-tests.md#advanced-configuration)。

### Node.js {id="node-js-test-task"}

對於 Node.js 專案，Kotlin Multiplatform Gradle 外掛程式會自動設定 [Mocha](https://mochajs.org/) 測試架構。

若要指定 Node.js 測試執行器使用的環境變數（例如將外部資訊傳遞給測試，或微調套件解析），請在建置檔的 `testTask {}` 區塊內使用帶有鍵值組的 `environment()` 函式：

```kotlin
kotlin {
    js {
        nodejs {
            testTask {
                environment("key", "value")
            }
        }
    }
}
```

### 執行測試 {id="run-tests"}

預設情況下，Kotlin Multiplatform Gradle 外掛程式使用 [Headless Chrome](https://chromium.googlesource.com/chromium/src/+/lkgr/headless/README.md) 執行瀏覽器測試。該外掛程式未搭售任何瀏覽器；各測試執行器處理缺少瀏覽器的方式有所不同：

* 使用 [Karma](#karma) 時，電腦上必須已安裝好所有需要的其他瀏覽器，外掛程式才能使用它們執行測試。如果你是在持續整合伺服器上執行 Kotlin/JS 測試，請確保該伺服器上也安裝了想要測試的瀏覽器。
* 使用新的[瀏覽器測試專用 DSL](#dsl-for-browser-testing) 時，外掛程式會在首次執行時透過 [`playwright install`](https://playwright.dev/docs/browsers#install-browsers) 指令安裝必要的瀏覽器。Playwright 會管理這些瀏覽器的存放位置，且不會使用本機安裝的瀏覽器。

若要執行測試，請執行標準生命週期任務 `check`：

```bash
./gradlew check
```

如果你想跳過測試，請在建置檔中的 `testTask {}` 區塊將其停用：

```kotlin
kotlin {
    js {
        browser {
            testTask {
                enabled.set(false)
            }
        }
        binaries.executable()
        // ...
    }
}
```

## webpack 打包 {id="webpack-bundling"}

對於瀏覽器目標，Kotlin Multiplatform Gradle 外掛程式使用廣為人知的 [webpack](https://webpack.js.org/) 模組打包工具。

### webpack 任務 {id="webpack-task"}

最常見的 webpack 調整可以直接透過 Gradle 建置檔中的 `kotlin.js.browser.webpackTask {}` 設定區塊來完成：
* `mainOutputFileName` − 經 webpack 處理後的輸出檔案名稱。執行 webpack 任務後，它將產生於 `<projectDir>/build/kotlin-webpack/<targetName>/<binaryName>`。預設值為專案名稱。
* `output.libraryTarget` − 經 webpack 處理後的輸出模組系統。進一步了解[適用於 Kotlin/JS 專案的可用模組系統](js-modules.md)。預設值為 `umd`。
  
```groovy
webpackTask {
    mainOutputFileName = "mycustomfilename.js"
    output.libraryTarget = "commonjs2"
}
```

你也可以在 `commonWebpackConfig {}` 區塊中設定通用的 webpack 設定，以便在打包、執行和測試任務中使用。

### webpack 設定檔 {id="webpack-configuration-file"}

Kotlin Multiplatform Gradle 外掛程式會在建置時自動產生標準的 webpack 設定檔。它位於 `build/js/packages/projectName/webpack.config.js`。

如果你想對 webpack 設定做進一步調整，請將額外的設定檔放置在專案根目錄下名為 `webpack.config.d` 的目錄中。建置專案時，所有 `.js` 設定檔都會自動合併至 `build/js/packages/projectName/webpack.config.js` 檔案中。
例如，若要新增一個 [webpack loader](https://webpack.js.org/loaders/)，請在 `webpack.config.d` 目錄內的 `.js` 檔案中加入以下內容：

> 在這種情況下，設定物件即為 `config` 全域物件。你需要在指令碼中對其進行修改。
>
{style="note"}

```groovy
config.module.rules.push({
    test: /\.extension$/,
    loader: 'loader-name'
});
```

webpack 的所有設定功能在其[官方文件](https://webpack.js.org/concepts/configuration/)中皆有詳盡說明。

### 建置可執行檔 {id="building-executables"}

為了透過 webpack 建置可執行的 JavaScript 構件，Kotlin Multiplatform Gradle 外掛程式包含 `jsBrowserDevelopmentWebpack` 和 `jsBrowserProductionWebpack` Gradle 任務。

* `jsBrowserDevelopmentWebpack` 會建立開發構件，這些構件體積較大但建立耗時短。因此，在積極開發期間應使用 `jsBrowserDevelopmentWebpack` 任務。
* `jsBrowserProductionWebpack` 會對產生的構件套用無效程式碼消除（dead code elimination），並對產生的 JavaScript 檔案進行縮小化（minify），這會花費較多時間，但產生的可執行檔體積更小。因此，在準備發布專案以供生產環境使用時，請使用 `jsBrowserProductionWebpack` 任務。
 
執行這兩個任務中的任一個即可取得對應的開發或生產構件。產生的檔案將位於 `build/kotlin-webpack` 中，除非[另有指定](#distribution-target-directory)。

```bash
./gradlew jsBrowserProductionWebpack
```

請注意，只有當你的目標被設定為產生可執行檔時（透過 `binaries.executable()`），這些任務才可用。

若要在 `build/dist/<targetName>/<binaryName>` 目錄中產生發佈套件，請改為執行 `jsBrowserDistribution` 任務：

```bash
./gradlew jsBrowserDistribution
```

此任務會產生包含專案資源的即用型發佈套件。

## CSS {id="css"}

Kotlin Multiplatform Gradle 外掛程式也支援 webpack 的 [CSS](https://webpack.js.org/loaders/css-loader/) 和 [style](https://webpack.js.org/loaders/style-loader/) loader。雖然所有選項都可以透過直接修改用於建置專案的 [webpack 設定檔](#webpack-bundling)來更改，但最常用的設定可以直接從 `build.gradle(.kts)` 檔案中存取。

若要在專案中開啟 CSS 支援，請在 Gradle 建置檔的 `commonWebpackConfig {}` 區塊中設定 `cssSupport.enabled` 選項。使用精靈建立新專案時，預設也會啟用此設定。

<tabs group="build-script">
<tab title="Kotlin" group-key="kotlin">

```kotlin
browser {
    commonWebpackConfig {
        cssSupport {
            enabled.set(true)
        }
    }
}
```

</tab>
<tab title="Groovy" group-key="groovy">

```groovy
browser {
    commonWebpackConfig {
        cssSupport {
            it.enabled = true
        }
    }
}
```

</tab>
</tabs>

或者，你可以獨立為 `webpackTask {}`、`runTask {}` 和 `testTask {}` 新增 CSS 支援：

<tabs group="build-script">
<tab title="Kotlin" group-key="kotlin">

```kotlin
browser {
    webpackTask {
        cssSupport {
            enabled.set(true)
        }
    }
    runTask {
        cssSupport {
            enabled.set(true)
        }
    }
    testTask {
        useKarma {
            // ...
            webpackConfig.cssSupport {
                enabled.set(true)
            }
        }
    }
}
```

</tab>
<tab title="Groovy" group-key="groovy">

```groovy
browser {
    webpackTask {
        cssSupport {
            it.enabled = true
        }
    }
    runTask {
        cssSupport {
            it.enabled = true
        }
    }
    testTask {
        useKarma {
            // ...
            webpackConfig.cssSupport {
                it.enabled = true
            }
        }
    }
}
```

</tab>
</tabs>

在專案中啟用 CSS 支援有助於防止在嘗試使用未設定專案的樣式表時發生的常見錯誤，例如 `Module parse failed: Unexpected character '@' (14:0)`。

你可以使用 `cssSupport.mode` 指定該如何處理遇到的 CSS。可以使用以下值：

* `"inline"`（預設）：樣式將加入全域 `<style>` 標籤中。
* `"extract"`：樣式會擷取至獨立的檔案中，隨後可從 HTML 頁面引入。
* `"import"`：樣式會作為字串處理。如果你需要從程式碼存取 CSS（例如 `val styles = require("main.css")`），這會非常有用。

若要對同一個專案使用不同的模式，請使用 `cssSupport.rules`。在此處，你可以指定一組 `KotlinWebpackCssRules` 清單，其中每個規則皆定義了一種模式，以及 [include](https://webpack.js.org/configuration/module/#ruleinclude) 和 [exclude](https://webpack.js.org/configuration/module/#ruleexclude) 模式。

## Node.js {id="node-js"}

對於鎖定 Node.js 的 Kotlin/JS 專案，外掛程式會自動在主機上下載並安裝 Node.js 環境。如果你已有現成的 Node.js 執行個體，也可以直接使用。

你可以針對每個子專案設定 Node.js 選項，也可以針對整個專案統一設定。如需整個建置範圍適用的替代方案，請參閱 [Node.js 工具鏈](#node-js-toolchain-provisioning)。

### 使用預先安裝的 Node.js {id="use-pre-installed-node-js"}

如果建置 Kotlin/JS 專案的主機上已安裝了 Node.js，你可以設定 Kotlin Multiplatform Gradle 外掛程式使用該版本，而無須安裝它自己的 Node.js 執行個體。

若要搭配預設的根專案設定使用預先安裝的 Node.js 執行個體，請在 `build.gradle(.kts)` 檔案中加入以下內容：

<tabs group="build-script">
<tab title="Kotlin" group-key="kotlin">

```kotlin
project.plugins.withType<org.jetbrains.kotlin.gradle.targets.js.nodejs.NodeJsPlugin> {
    // 設為 `true` 代表預設行為
    project.the<org.jetbrains.kotlin.gradle.targets.js.nodejs.NodeJsEnvSpec>().download = false
}
```

</tab>
<tab title="Groovy" group-key="groovy">

```groovy
project.plugins.withType(org.jetbrains.kotlin.gradle.targets.js.nodejs.NodeJsPlugin) {
    // 設為 `true` 代表預設行為
    project.extensions.getByType(org.jetbrains.kotlin.gradle.targets.js.nodejs.NodeJsEnvSpec).download = false
}
```

</tab>
</tabs>

作為預設根專案設定的替代方案，你可以使用新的 Node.js 工具鏈。

### Node.js 工具鏈佈建 {id="node-js-toolchain-provisioning"}
<primary-label ref="experimental-opt-in"/>

Node.js 工具鏈在由整個建置共用的 Gradle 建置服務中執行。新的工具鏈：

* 直接從 [Node.js 官方網站](https://nodejs.org/dist)下載 Node.js 發行版，而無需設定 Gradle 存儲庫。
* 預設將發行版本安裝在 Kotlin 使用者主目錄中：`~/.kotlin/toolchains/nodejs`。你可以使用 `kotlin.user.home` Gradle 屬性更改此目錄。每個版本和平台只下載一次，並可由本機上的所有建置（包括平行執行的建置）重複使用。
* 僅在任務需要 Node.js 可執行檔時才進行安裝配置。

若要啟用工具鏈，請在 `gradle.properties` 檔案中設定其模式：

```properties
# 下載並快取 Node.js 發行版
kotlin.js.nodeJsToolchainMode=download
```

若要進行建置全域的 DSL 設定，請在 `settings.gradle.kts` 檔案中套用 `org.jetbrains.kotlin.ecosystem` 設定外掛程式並註冊工具鏈服務。例如，使用預設的 Node.js 工具鏈服務：

```kotlin
plugins {
    id("org.jetbrains.kotlin.ecosystem") version "%kotlinVersion%"
}

kotlin {
    toolchainManagement {
        nodeJs {
            toolchainService {
            }
        }
    }
}
```

或者，如果你在 `gradle.properties` 檔案中使用 `kotlin.js.nodeJsToolchainMode=download` 屬性，Gradle 將自動註冊預設的 Node.js 工具鏈服務。

若要從自訂鏡像站下載 Node.js，請設定 `downloadBaseUrl` 屬性：

```kotlin
kotlin {
    toolchainManagement {
        nodeJs {
            toolchainService {
                downloadBaseUrl = "https://my.mirror.example.com/nodejs/dist"
            }
        }
    }
}
```

若要使用主機上已安裝的 Node.js 執行個體（例如在離線或實體隔離 [air-gapped] 的建置環境中），請改選預先安裝的工具鏈服務。如果你沒有明確設定路徑，外掛程式將使用來自 `PATH` 的 `node`：

```kotlin
import org.jetbrains.kotlin.gradle.dsl.toolchain.nodejs.PreInstalledNodeJsToolchainService

kotlin {
    toolchainManagement {
        nodeJs {
            toolchainService(PreInstalledNodeJsToolchainService::class) {
                nodeJsExecutable = "/usr/local/bin/node"
            }
        }
    }
}
```

相同的選項也可以作為 Gradle 屬性提供：

```properties
kotlin.js.nodeJsToolchainMode=preinstalled
kotlin.js.nodeJsToolchainPreinstalledExecutable=/usr/local/bin/node
kotlin.js.nodeJsToolchainInstallationDir=/path/to/installations
kotlin.js.nodeJsToolchainDownloadBaseUrl=https://my.mirror.example.com/nodejs/dist
```

工具鏈設定僅在整個建置範圍內可用，因此子專案不能宣告衝突的工具鏈選項。如果你之前手動宣告 Ivy 存儲庫並搭配 `repositoriesMode = PREFER_SETTINGS` 作為變通方案，現在可以將其移除。

在啟用工具鏈之前，專案會繼續使用[預設的根專案設定](#use-pre-installed-node-js)，而 `NodeJsEnvSpec` 設定（例如 `version` 和 `download = false`）將繼續適用於 Kotlin/JS 和 Kotlin/Wasm 目標。

### 變更 Node.js 版本 {id="change-node-js-version"}

目前預設的 Node.js 版本為 `%defaultNodeJsVersion%`。若要為整個建置變更該版本，請在 `gradle.properties` 檔案中加入以下屬性：

```properties
kotlin.defaultNodeJsVersion=26.2.0
```

該屬性同時適用於 [Node.js 工具鏈](#node-js-toolchain-provisioning)與[預設的根專案設定](#use-pre-installed-node-js)。

如果你使用預設的根專案設定，且特定子專案需要不同的版本，請在該子專案的 `build.gradle(.kts)` 檔案中加入以下內容。例如：

<tabs group="build-script">
<tab title="Kotlin" group-key="kotlin">

```kotlin
project.plugins.withType<org.jetbrains.kotlin.gradle.targets.js.nodejs.NodeJsPlugin> {
    project.the<org.jetbrains.kotlin.gradle.targets.js.nodejs.NodeJsEnvSpec>().version = "26.2.0"
}
```

</tab>
<tab title="Groovy" group-key="groovy">

```groovy
project.plugins.withType(org.jetbrains.kotlin.gradle.targets.js.nodejs.NodeJsPlugin) {
    project.extensions.getByType(org.jetbrains.kotlin.gradle.targets.js.nodejs.NodeJsEnvSpec).version = "26.2.0"
}
```

</tab>
</tabs>

若要為整個專案（包括所有子專案）設定版本，請將相同程式碼套用至 `allprojects {}` 區塊。例如：

<tabs group="build-script">
<tab title="Kotlin" group-key="kotlin">

```kotlin
allprojects {
    project.plugins.withType<org.jetbrains.kotlin.gradle.targets.js.nodejs.NodeJsPlugin> {
        project.the<org.jetbrains.kotlin.gradle.targets.js.nodejs.NodeJsEnvSpec>().version = "26.2.0"
    }
}
```

</tab>
<tab title="Groovy" group-key="groovy">

```groovy
allprojects {
    project.plugins.withType(org.jetbrains.kotlin.gradle.targets.js.nodejs.NodeJsPlugin) {
        project.extensions.getByType(org.jetbrains.kotlin.gradle.targets.js.nodejs.NodeJsEnvSpec).version = "26.2.0"
    }
}
```

</tab>
</tabs>

Node.js 工具鏈會忽略 `NodeJsEnvSpec.version` 設定。如果你需要更多控制權，請實作自己的 `NodeJsToolchainService`。

## Yarn {id="yarn"}

預設情況下，為了在建置時下載並安裝宣告的相依性，該外掛程式會管理其自有的 [Yarn](https://yarnpkg.com/lang/en/) 封裝管理員執行個體。它開箱即用且無需額外設定，但你可以對其進行微調，或使用主機上已安裝的 Yarn。

### 其他 Yarn 功能：.yarnrc {id="additional-yarn-features-yarnrc"}

若要設定其他 Yarn 功能，請在專案根目錄中放置一個 `.yarnrc` 檔案。建置時它會被自動讀取。

例如，若要對 npm 套件使用自訂 registry，請在專案根目錄中名為 `.yarnrc` 的檔案內加入以下內容：

```text
registry "http://my.registry/api/npm/"
```

若要深入了解 `.yarnrc`，請造訪 [Yarn 官方文件](https://classic.yarnpkg.com/en/docs/yarnrc/)。

### 使用預先安裝的 Yarn {id="use-pre-installed-yarn"}

如果建置 Kotlin/JS 專案的主機上已安裝 Yarn，你可以設定 Kotlin Multiplatform Gradle 外掛程式使用該版本，而無須安裝它自己的 Yarn 執行個體。

若要使用預先安裝的 Yarn 執行個體，請在 `build.gradle(.kts)` 中加入以下內容：

<tabs group="build-script">
<tab title="Kotlin" group-key="kotlin">

```kotlin
rootProject.plugins.withType<org.jetbrains.kotlin.gradle.targets.js.yarn.YarnPlugin> {
    rootProject.the<org.jetbrains.kotlin.gradle.targets.js.yarn.YarnRootEnvSpec>().download = false
    // 設為 "true" 代表預設行為
}
```

</tab>
<tab title="Groovy" group-key="groovy">

```groovy
rootProject.plugins.withType(org.jetbrains.kotlin.gradle.targets.js.yarn.YarnPlugin) {
    rootProject.extensions.getByType(org.jetbrains.kotlin.gradle.targets.js.yarn.YarnRootEnvSpec).download = false
}
 
```

</tab>
</tabs>

### 透過 kotlin-js-store 鎖定版本 {id="version-locking-via-kotlin-js-store"}

專案根目錄中的 `kotlin-js-store` 目錄是由 Kotlin Multiplatform Gradle 外掛程式自動產生，用於存放版本鎖定所需的 `yarn.lock` 檔案。該 lockfile 完全由 Yarn 外掛程式管理，並在執行 `kotlinNpmInstall` Gradle 任務期間進行更新。

為了遵循[建議的最佳實務](https://classic.yarnpkg.com/blog/2016/11/24/lockfiles-for-all/)，請將 `kotlin-js-store` 及其內容提交至版本控制系統。這能確保你的應用程式在所有電腦上都使用完全相同的相依性樹進行建置。

如果需要，你可以在 `build.gradle(.kts)` 中更改目錄和 lockfile 的名稱：

<tabs group="build-script">
<tab title="Kotlin" group-key="kotlin">

```kotlin
rootProject.plugins.withType<org.jetbrains.kotlin.gradle.targets.js.yarn.YarnPlugin> {
    rootProject.the<org.jetbrains.kotlin.gradle.targets.js.yarn.YarnRootExtension>().lockFileDirectory =
        project.rootDir.resolve("my-kotlin-js-store")
    rootProject.the<org.jetbrains.kotlin.gradle.targets.js.yarn.YarnRootExtension>().lockFileName = "my-yarn.lock"
}
```

</tab>
<tab title="Groovy" group-key="groovy">

```groovy
rootProject.plugins.withType(org.jetbrains.kotlin.gradle.targets.js.yarn.YarnPlugin) {
    rootProject.extensions.getByType(org.jetbrains.kotlin.gradle.targets.js.yarn.YarnRootExtension).lockFileDirectory =
        file("my-kotlin-js-store")
    rootProject.extensions.getByType(org.jetbrains.kotlin.gradle.targets.js.yarn.YarnRootExtension).lockFileName = 'my-yarn.lock'
}
```

</tab>
</tabs>

> 變更 lockfile 的名稱可能會導致相依性檢查工具無法再識別該檔案。
> 
{style="warning"}

若要深入了解 `yarn.lock`，請造訪 [Yarn 官方文件](https://classic.yarnpkg.com/lang/en/docs/yarn-lock/)。

### 回報 yarn.lock 已更新 {id="reporting-that-yarn-lock-has-been-updated"}

Kotlin/JS 提供了 Gradle 設定，可在 `yarn.lock` 檔案更新時通知你。如果你希望在 CI 建置過程中 `yarn.lock` 被靜默變更時收到通知，可以使用這些設定：

* `YarnLockMismatchReport`：指定如何回報 `yarn.lock` 檔案的變更。你可以使用以下值之一：
    * `FAIL`：使對應的 Gradle 任務失敗。這是預設值。
    * `WARNING`：將變更資訊寫入警告記錄。
    * `NONE`：停用回報。
* `reportNewYarnLock`：明確回報最近建立的 `yarn.lock` 檔案。預設情況下此選項為停用：在初次啟動時產生新的 `yarn.lock` 檔案是常見做法。你可以使用此選項確保檔案已提交至存儲庫。
* `yarnLockAutoReplace`：每次執行 Gradle 任務時自動替換 `yarn.lock`。

若要使用這些選項，請依下列方式更新 `build.gradle(.kts)`：

<tabs group="build-script">
<tab title="Kotlin" group-key="kotlin">

```kotlin
import org.jetbrains.kotlin.gradle.targets.js.yarn.YarnLockMismatchReport
import org.jetbrains.kotlin.gradle.targets.js.yarn.YarnRootExtension

rootProject.plugins.withType<org.jetbrains.kotlin.gradle.targets.js.yarn.YarnPlugin> {
    rootProject.the<YarnRootExtension>().yarnLockMismatchReport =
        YarnLockMismatchReport.WARNING // NONE | FAIL
    rootProject.the<YarnRootExtension>().reportNewYarnLock = false // true
    rootProject.the<YarnRootExtension>().yarnLockAutoReplace = false // true
}
```

</tab>
<tab title="Groovy" group-key="groovy">

```groovy
import org.jetbrains.kotlin.gradle.targets.js.yarn.YarnLockMismatchReport
import org.jetbrains.kotlin.gradle.targets.js.yarn.YarnRootExtension

rootProject.plugins.withType(org.jetbrains.kotlin.gradle.targets.js.yarn.YarnPlugin) {
    rootProject.extensions.getByType(org.jetbrains.kotlin.gradle.targets.js.yarn.YarnRootExtension).yarnLockMismatchReport =
        YarnLockMismatchReport.WARNING // NONE | FAIL
    rootProject.extensions.getByType(org.jetbrains.kotlin.gradle.targets.js.yarn.YarnRootExtension).reportNewYarnLock = false // true
    rootProject.extensions.getByType(org.jetbrains.kotlin.gradle.targets.js.yarn.YarnRootExtension).yarnLockAutoReplace = false // true
}
```

</tab>
</tabs>

### 預設使用 --ignore-scripts 安裝 npm 相依性 {id="installing-npm-dependencies-with-ignore-scripts-by-default"}

為了降低從受入侵的 npm 套件中執行惡意程式碼的可能性，Kotlin Multiplatform Gradle 外掛程式在預設情況下會在安裝 npm 相依性期間阻止執行[生命週期指令碼](https://docs.npmjs.com/cli/v8/using-npm/scripts#life-cycle-scripts)。

你可以透過在 `build.gradle(.kts)` 中加入以下內容來明確啟用生命週期指令碼的執行：

<tabs group="build-script">
<tab title="Kotlin" group-key="kotlin">

```kotlin
rootProject.plugins.withType<org.jetbrains.kotlin.gradle.targets.js.yarn.YarnPlugin> { 
    rootProject.the<org.jetbrains.kotlin.gradle.targets.js.yarn.YarnRootExtension>().ignoreScripts = false
}
```

</tab>
<tab title="Groovy" group-key="groovy">

```groovy
rootProject.plugins.withType(org.jetbrains.kotlin.gradle.targets.js.yarn.YarnPlugin) {
    rootProject.extensions.getByType(org.jetbrains.kotlin.gradle.targets.js.yarn.YarnRootExtension).ignoreScripts = false
}
```

</tab>
</tabs>

## 發佈目標目錄 {id="distribution-target-directory"}

預設情況下，Kotlin/JS 專案建置結果會存放在專案根目錄下的 `/build/dist/<targetName>/<binaryName>` 目錄中。

若要為專案發佈檔案設定其他位置，請在建置指令碼的 `browser {}` 區塊內新增 `distribution {}` 區塊，並使用 `set()` 方法為 `outputDirectory` 屬性指派值。執行專案建置任務後，Gradle 會將輸出套件與專案資源一同儲存於此位置。

<tabs group="build-script">
<tab title="Kotlin" group-key="kotlin">

```kotlin
kotlin {
    js {
        browser {
            distribution {
                outputDirectory.set(projectDir.resolve("output"))
            }
        }
        binaries.executable()
        // ...
    }
}
```

</tab>
<tab title="Groovy" group-key="groovy">

```groovy
kotlin {
    js {
        browser {
            distribution {
                outputDirectory = file("$projectDir/output")
            }
        }
        binaries.executable()
        // ...
    }
}
```

</tab>
</tabs>

## 模組名稱 {id="module-name"}

若要調整 JavaScript **模組**的名稱（產生於 `build/js/packages/myModuleName`），包括對應的 `.js` 和 `.d.ts` 檔案，請使用 `outputModuleName` 選項：

```kotlin
kotlin {
    js {
        outputModuleName = "myModuleName"
    }
}
```

請注意，這不會影響 `build/dist` 中經 webpack 處理後的輸出。

## package.json 自訂 {id="package-json-customization"}

`package.json` 檔案保存了 JavaScript 套件的元資料。常見的套件註冊表（如 npm）要求所有發佈的套件都必須具備此檔案。它們使用該檔案來追蹤與管理套件的發佈。

Kotlin Multiplatform Gradle 外掛程式會在建置期間為 Kotlin/JS 專案自動產生 `package.json`。預設情況下，該檔案包含基本資料：名稱、版本、授權、相依性以及一些其他套件屬性。

除基本套件屬性外，`package.json` 還能定義 JavaScript 專案的行為方式，例如指定可供執行的指令碼。

你可以透過 Gradle DSL 為專案的 `package.json` 新增自訂項目。若要向 `package.json` 新增自訂欄位，請在編譯的 `packageJson` 區塊中使用 `customField()` 函式：

```kotlin
kotlin {
    js {
        compilations["main"].packageJson {
            customField("hello", mapOf("one" to 1, "two" to 2))
        }
    }
}
```

建置專案時，此程式碼會將以下區塊新增至 `package.json` 檔案中：

```json
"hello": {
    "one": 1,
    "two": 2
}
```

如需了解更多關於為 npm registry 編寫 `package.json` 檔案的資訊，請參閱 [npm 文件](https://docs.npmjs.com/cli/v6/configuring-npm/package-json)。