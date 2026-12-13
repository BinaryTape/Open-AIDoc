[//]: # (title: 設定 Kotlin/JS 專案)

Kotlin/JS 專案使用 Gradle 作為建構系統。為了讓開發人員能輕鬆管理其 Kotlin/JS 專案，我們提供了 `kotlin.multiplatform` Gradle 外掛程式，它提供了專案設定工具以及用於自動化 JavaScript 開發常見常式的幫助任務。

該外掛程式使用 [npm](https://www.npmjs.com/) 或 [Yarn](https://yarnpkg.com/) 封裝管理員在背景下載 npm 相依性，並使用 [webpack](https://webpack.js.org/) 從 Kotlin 專案組建 JavaScript bundle。相依性管理和設定調整在很大程度上可直接在 Gradle 組建檔中完成，並可選擇覆寫自動產生的設定以獲得完全控制權。

您可以在 `build.gradle(.kts)` 檔案中手動將 `org.jetbrains.kotlin.multiplatform` 外掛程式套用至 Gradle 專案：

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

Kotlin Multiplatform Gradle 外掛程式可讓您在組建指令碼的 `kotlin {}` 區塊中管理專案的各個層面：

```groovy
kotlin {
    // ...
}
```

在 `kotlin {}` 區塊內，您可以管理以下層面：

* [目標執行環境](#execution-environments)：瀏覽器或 Node.js 
* [](#set-an-ecmascript-target)：ES5、ES2015 或 ES2020
* [設定輸出粒度](#configure-output-granularity)
* [產生 TypeScript 宣告檔](#generation-of-typescript-declaration-files-d-ts)
* [專案相依性](#dependencies)：Maven 與 npm
* [執行配置](#run-task)
* [測試設定](#test-task)
* 適用於瀏覽器專案的[打包（Bundling）](#webpack-bundling)與 [CSS 支援](#css)
* [目標目錄](#distribution-target-directory)與[模組名稱](#module-name)
* [專案的 `package.json` 檔案](#package-json-customization)

## 執行環境 {id="execution-environments"}

Kotlin/JS 專案可將目標設為兩種不同的執行環境：

* 瀏覽器：用於瀏覽器中的用戶端指令碼
* [Node.js](https://nodejs.org/)：用於在瀏覽器外部執行 JavaScript 程式碼，例如伺服器端指令碼。

若要為 Kotlin/JS 專案定義目標執行環境，請新增內部包含 `browser {}` 或 `nodejs {}` 的 `js {}` 區塊：

```kotlin
kotlin {
    js {
        browser {
        }
        binaries.executable()
    }
}
```

指示詞 `binaries.executable()` 明確指示 Kotlin 編譯器發出可執行的 `.js` 檔案。省略 `binaries.executable()` 將導致編譯器僅產生 Kotlin 內部程式庫檔案，這些檔案可供其他專案使用，但無法獨立執行。

> 這通常比建立可執行檔更快，並且在處理專案的非分葉模組時可能是一種最佳化手段。
>
{style="tip"}

Kotlin Multiplatform 外掛程式會自動設定其任務以使用選定的環境。這包括下載並安裝執行與測試應用程式所需的環境與相依性。這讓開發人員無需額外設定即可組建、執行和測試簡單的專案。此外，也可以選擇使用現有的安裝。了解如何[使用預先安裝的 Node.js](#use-pre-installed-node-js)。

## 設定 ECMAScript 目標 {id="set-an-ecmascript-target"}

Kotlin/JS 可以針對 ECMAScript 標準的 ES5、ES2015 和 ES2020 版本產生 JavaScript。請選擇目標環境支援的最新版本：

* `es5` 提供與舊版 JavaScript 環境的相容性，是預設目標。
* `es2015` 啟用對 ES2015 功能的支援，包括：
    * 模組：簡化程式碼庫並提高可維護性。
    * 類別：允許融入物件導向程式設計（OOP）原則，產出更乾淨且更直覺的程式碼。
    * 用於編譯 [suspend 函式](https://kotlinlang.org/docs/composing-suspending-functions.html)的產生器（Generators）：改善最終 bundle 大小並有助於偵錯。
    * [JavaScript 程式碼內嵌](js-interop.md#inline-javascript)。
* `es2020` 包含所有受支援的 ES2015 功能，並允許編譯器在產生的 JavaScript 程式碼中使用 ECMAScript 2020 功能。例如，它將 Kotlin 的 `Long` 值編譯為 JavaScript 的 `BigInt` 值。

若要設定 ECMAScript 目標，請在 `build.gradle(.kts)` 檔案中設定 `target` 屬性。例如，以 ES2020 為目標：

```kotlin
tasks.withType<KotlinJsCompile>().configureEach {
    compilerOptions {
        target = "es2020"
    }
}
```

進一步了解 [ES5](https://262.ecma-international.org/5.1/)、[ES2015](https://262.ecma-international.org/6.0/) 和 [ES2020](https://262.ecma-international.org/11.0/) 標準。

## 設定輸出粒度 {id="configure-output-granularity"}

您可以選擇編譯器在專案中輸出 `.js` 檔案的方式：

* **每個模組一個**。預設情況下，JS 編譯器會為每個專案模組輸出個別的 `.js` 檔案作為編譯結果。
* **整個專案一個**。您可以透過在 `gradle.properties` 檔案中加入以下行，將整個專案編譯成單一 `.js` 檔案：

  ```properties
  # Default: per-module
  kotlin.js.ir.output.granularity=whole-program
  ```

* **每個檔案一個**。您可以設定更細粒度的輸出，為每個 Kotlin 檔案產生一個（如果檔案包含匯出的宣告，則為兩個）JavaScript 檔案。若要啟用逐檔編譯模式：
  1. 將 `es2015` 或 `es2020` 設定為[編譯目標](#set-an-ecmascript-target)，以在專案中支援 ES2015 功能。
  2. 在 `gradle.properties` 檔案中加入以下行：
  
     ```properties
     # Default: per-module
     kotlin.js.ir.output.granularity=per-file
     ```

## 產生 TypeScript 宣告檔 (`d.ts`) {id="generation-of-typescript-declaration-files-d-ts"}
<primary-label ref="experimental-opt-in"/>

Kotlin/JS 編譯器可以從您的 Kotlin 程式碼產生 TypeScript 定義。在處理混合應用程式時，JavaScript 工具和 IDE 可以使用這些定義來：

* 提供自動補全
* 支援靜態分析器
* 簡化在 JavaScript 和 TypeScript 專案中新增 Kotlin 程式碼的過程

產生 TypeScript 定義對於[共用商業邏輯的使用案例](js-overview.md#use-cases-for-kotlin-js)特別有價值。

編譯器會收集任何帶有 [`@JsExport`](js-to-kotlin-interop.md#jsexport-annotation) 標記的頂層宣告，並自動在 `.d.ts` 檔案中產生 TypeScript 定義。

若要產生 TypeScript 定義，請在 Gradle 組建檔中明確進行設定。在 `build.gradle.kts` 檔案的 [`js {}` 區塊](js-project-setup.md#execution-environments)中新增 `generateTypeScriptDefinitions()` 函式：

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

您可以在 `build/js/packages/<package_name>/kotlin` 目錄中找到這些定義，以及對應的未經 webpack 處理的 JavaScript 程式碼。

## 相依性 {id="dependencies"}

若要宣告相依性，請在 `build.gradle(.kts)` 檔案中的 `jsMain` 原始碼集中使用 `dependencies {}` 區塊：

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

只有包含 Kotlin/JS 產物的程式庫才能用作相依性。若要解析相依性，請在 `build.gradle(.kts)` 檔案的 `repositories {}` 區塊中宣告 Gradle 應該尋找它們的存儲庫。例如：

```kotlin
repositories {
    mavenCentral()
}
```

如果您新增的程式庫對 [npm 封裝](#npm-dependencies)有相依性，Gradle 也會自動解析這些傳遞相依性。

### Kotlin 標準函式庫 {id="kotlin-standard-libraries"}

對[標準函式庫](https://kotlinlang.org/api/latest/jvm/stdlib/index.html)的相依性會自動新增。標準函式庫的版本與 Kotlin Multiplatform 外掛程式的版本相同。

對於多平台測試，可以使用 [`kotlin.test`](https://kotlinlang.org/api/latest/kotlin.test/) API。建立多平台專案時，您可以透過在 `commonTest` 中使用單一相依性，將測試相依性新增至所有原始碼集：

<tabs group="build-script">
<tab title="Kotlin" group-key="kotlin">

```kotlin
kotlin {
    sourceSets {
        commonTest.dependencies {
            implementation(kotlin("test")) // 自動引入所有平台相依性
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
                implementation kotlin("test") // 自動引入所有平台相依性
            }
        }
    }
}
```

</tab>
</tabs>

### npm 相依性 {id="npm-dependencies"}

在 JavaScript 世界中，最常見的相依性管理方式是 [npm](https://www.npmjs.com/)。它提供了最大的 JavaScript 模組公開存儲庫。

從 [Kotlin 2.5.0](#migrate-from-the-old-dsl) 開始，Kotlin Multiplatform Gradle 外掛程式提供了一個專用的 DSL，用於在原始碼集的 `dependencies {}` 區塊中宣告 npm 相依性。

若要宣告常規的 npm 相依性，請將其套件名稱和版本傳遞給 `npm()` 函式。您可以根據 [npm 的語意化版本（semver）語法](https://docs.npmjs.com/about-semantic-versioning)指定一個或多個版本範圍：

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

您呼叫的函式決定了產生的 `package.json` 檔案中哪個欄位會接收該相依性。以下函式將 npm 宣告對應至 `package.json` 欄位：

| 函式 | `package.json` 欄位 | 備註 |
|------------------|-----------------------|-----------------------------------------------|
| `npm()` | `dependencies` | |
| `npmDev()` | `devDependencies` | |
| `npmOptional()` | `optionalDependencies` | |
| `npmPeer()` | `peerDependencies` | 不支援基於檔案的相依性。 |

若要進一步了解每種類型的相依性最適合哪些情況，請參閱 [npm 官方 `package.json` 文件](https://docs.npmjs.com/cli/v12/configuring-npm/package-json)。

這些函式也支援延遲宣告，並接受 `Provider<String>` 版本。對於本機套件，`npm()`、`npmDev()` 和 `npmOptional()` 函式接受 `File` 位置。

> `npmDevDirectory()` 和 `npmOptionalDirectory()` 函式屬於[實驗性功能](components-stability.md#stability-levels-explained)且需要選擇加入。它們僅接受 `Provider<Directory>` 位置。
>
{style="warning"}

例如，您可以將 Gradle 版本目錄（version catalog）用於 npm 相依性版本：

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

預設情況下，該外掛程式使用獨立的 [Yarn](https://yarnpkg.com/lang/en/) 封裝管理員執行個體來下載和安裝 npm 相依性。它開箱即用，無需額外設定，但您可以[根據特定需求進行微調](#yarn)。

除了 Yarn 之外，您也可以讓外掛程式使用 [npm](https://www.npmjs.com/) 封裝管理員來下載和安裝相依性。在這種情況下，外掛程式會建立 `package-lock.json` 檔案而不是 `yarn.lock`。若要使用 npm 作為封裝管理員，請在 `gradle.properties` 檔案中設定以下屬性：

```none
kotlin.js.yarn=false
```

> 在從 Yarn 切換至 npm 之前，請執行 `./gradlew clean` 或手動刪除專案的根 `build/` 目錄。否則，npm 可能會根據殘留的 `node_modules` 目錄建立與位置相關的 `package-lock.json` 檔案，從而導致相依性安裝失敗。如需詳細資訊，請參閱 [KT-88943](https://youtrack.jetbrains.com/issue/KT-88943)。
>
{style="warning"}

安裝 npm 相依性後，您可以按照[從 Kotlin 呼叫 JS](js-interop.md) 中的說明在程式碼中使用其 API。

#### 從舊版 DSL 遷移 {id="migrate-from-the-old-dsl"}

自 Kotlin 2.5.0 起提供用於 npm 相依性的新 DSL。如果您的組建指令碼使用了舊版 DSL，請先進行遷移：

1. 移除已棄用的 Gradle 組態包裝函式：`implementation`、`api`、`runtimeOnly` 或 `compileOnly`。例如 `implementation(npm("..."))` → `npm("...")`。

   您也可以按照 IDE 的快速修正建議來移除組態包裝函式。
2. 按如下方式更新已棄用的函式：

   | 已棄用 | 新 DSL |
   |----------------|-----------------|
   | `devNpm()` | `npmDev()` |
   | `optionalNpm()` | `npmOptional()` |
   | `peerNpm()` | `npmPeer()` |

編譯會從其使用的所有原始碼集（例如 `commonMain`、`webMain` 和 `jsMain`）收集 npm 宣告。由於 `package.json` 欄位只能列出一個套件一次，因此外掛程式會合併重複的宣告：

* 相同的宣告會被去重。
* 像 `file:`、`git:` 或 tarball URL 等位置限定詞無法合併。在此情況下，外掛程式會在單一診斷訊息中回報所有衝突及其所屬的原始碼集。

## run 任務 {id="run-task"}

Kotlin Multiplatform Gradle 外掛程式提供了 `jsBrowserDevelopmentRun` 任務，讓您無需額外設定即可執行純 Kotlin/JS 專案。

若要在瀏覽器中執行 Kotlin/JS 專案，此任務是 `browserDevelopmentRun` 任務（該任務在 Kotlin 多平台專案中也可用）的別名。它使用 [webpack-dev-server](https://webpack.js.org/configuration/dev-server/) 來提供您的 JavaScript 產物。
如果您想要自訂 `webpack-dev-server` 使用的設定（例如調整伺服器執行的連接埠），請使用 [webpack 設定檔](#webpack-bundling)。

對於以 Node.js 為目標的 Kotlin/JS 專案，請使用作為 `nodeRun` 任務別名的 `jsNodeDevelopmentRun` 任務。

若要執行專案，請執行標準生命週期任務 `jsBrowserDevelopmentRun` 或其對應的別名：

```bash
./gradlew jsBrowserDevelopmentRun
```

若要在修改原始程式碼檔案後自動觸發應用程式的重新組建，請使用 Gradle [持續組建（continuous build）](https://docs.gradle.org/current/userguide/command_line_interface.html#sec:continuous_build)功能：

```bash
./gradlew jsBrowserDevelopmentRun --continuous
```

或

```bash
./gradlew jsBrowserDevelopmentRun -t
```

專案組建成功後，`webpack-dev-server` 將自動重新整理瀏覽器頁面。

## test 任務 {id="test-task"}

Kotlin Multiplatform Gradle 外掛程式會自動為專案設定測試基礎結構。它會下載並安裝所需的測試執行器與其他相依性。

對於瀏覽器專案，您可以在 [Karma](#karma) 測試執行器與全新的[瀏覽器測試 DSL](#dsl-for-browser-testing) 之間進行選擇。對於 Node.js 專案，可以使用 [Mocha](#node-js) 測試框架。

該外掛程式還提供了有用的測試功能，例如：

* 原始碼對應檔（Source map）產生
* 測試報告產生
* 主控台中的測試執行結果

### Karma {id="karma"}

> Karma 專案已被[棄用](https://github.com/karma-runner/karma#karma)。預期不會有新功能或錯誤修復。作為瀏覽器測試的替代方案，請嘗試全新的[瀏覽器測試 DSL](#dsl-for-browser-testing)。
> 
{style="warning"}

若要設定 [Karma](https://karma-runner.github.io/) 測試執行器，請在 `build.gradle(.kts)` 檔案中瀏覽器的 `testTask` 內部新增 `useKarma {}` 區塊。例如，若要針對特定瀏覽器執行測試，請使用：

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

或者，您可以在 `gradle.properties` 檔案中新增瀏覽器的測試目標：

```text
kotlin.js.browser.karma.browsers=firefox,safari
```

這讓您可以為所有模組定義瀏覽器清單，然後在特定模組的組建檔中新增特定瀏覽器。

Kotlin Multiplatform Gradle 外掛程式會在組建時自動於 `build/js/packages/projectName-test/karma.conf.js` 產生 Karma 設定檔。該檔案包含您在組建檔的 `useKarma {}` 區塊中指定的設定。

您也可以將額外的設定檔放在專案根目錄下的 `karma.config.d` 目錄中。該目錄中的所有 `.js` 設定檔都會被自動讀取並在組建時合併到產生的 `karma.conf.js` 中。

如需 Karma 設定的詳細資訊，請參閱 [Karma 文件](https://karma-runner.github.io/6.4/config/configuration-file.html)。

### 瀏覽器測試 DSL {id="dsl-for-browser-testing"}
<primary-label ref="experimental-opt-in"/>

Kotlin 提供了一個實驗性的 DSL，用於在瀏覽器環境中執行 Kotlin/JS 測試。它的設計與具體技術無關。目前的實作在底層包含了以下工具：

* [Playwright](https://playwright.dev/) 作為瀏覽器驅動程式和發行管理器，支援 Chromium、Firefox 和 WebKit (Safari) 瀏覽器引擎。
* [Mocha](https://mochajs.org/) 作為測試執行器。
* [webpack](https://webpack.js.org/) 作為打包工具（在[未來版本](https://youtrack.jetbrains.com/issue/KT-48308/)中將被 [Vite](https://vite.dev/) 取代）。

若要嘗試新的瀏覽器測試 DSL，請為您的 Kotlin/JS 目標在 `browser {}` 內新增需要選擇加入的 `test {}` 區塊：

```kotlin
import org.jetbrains.kotlin.gradle.ExperimentalJsTestDsl
import kotlin.time.Duration.Companion.seconds

kotlin {
    js {
        browser {
            @OptIn(ExperimentalJsTestDsl::class)
            test {
                // 使用 kotlin.Duration 設定所有執行器的預設逾時時間
                timeout = 30.seconds
                // 使用 Gradle provider 設定無頭（headless）模式
                headless = providers
                    .environmentVariable("IS_IN_CI")
                    .map { it.toBoolean() }
                    .orElse(false)
                // 啟用並設定自訂 Chromium 執行器
                chromium("chromium-no-webgl2") {
                    // 覆寫此執行器的預設逾時時間
                    timeout = 10.seconds

                    // Chromium 特有的額外啟動引數
                    launchArgs.add("--disable-webgl2")
                }
                // 啟用 Firefox 執行器
                firefox()
                // 啟用 WebKit (Safari) 測試執行器
                webkit()
                // 啟用並設定自訂 WebKit 執行器
                webkit("headful") {
                    headless = false
                }
            }
        }
    }
}
```

如需關於全新瀏覽器測試 DSL 設定的詳細資訊，請參閱[在 Kotlin/JS 中執行測試](js-running-tests.md#advanced-configuration)。

### Node.js {id="node-js-test-task"}

對於 Node.js 專案，Kotlin Multiplatform Gradle 外掛程式會自動設定 [Mocha](https://mochajs.org/) 測試框架。

若要指定 Node.js 測試執行器使用的環境變數（例如將外部資訊傳遞給測試，或微調套件解析），請在組建檔的 `testTask {}` 區塊內使用帶有鍵值對的 `environment()` 函式：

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

預設情況下，Kotlin Multiplatform Gradle 外掛程式使用 [Headless Chrome](https://chromium.googlesource.com/chromium/src/+/lkgr/headless/README.md) 執行瀏覽器測試。外掛程式未隨附任何瀏覽器；測試執行器對缺少瀏覽器的處理方式有所不同：

* 使用 [Karma](#karma) 時，您的電腦上應已安裝任何其他瀏覽器，以便外掛程式可以使用它來執行測試。如果您在持續整合伺服器上執行 Kotlin/JS 測試，請確保要測試的瀏覽器也已安裝在該伺服器上。
* 使用全新的[瀏覽器測試 DSL](#dsl-for-browser-testing) 時，外掛程式會在首次執行時使用 [`playwright install`](https://playwright.dev/docs/browsers#install-browsers) 指令安裝必要的瀏覽器。Playwright 會管理這些瀏覽器的位置，且不會使用本機安裝的瀏覽器。

若要執行測試，請執行標準生命週期 `check` 任務：

```bash
./gradlew check
```

如果您想要跳過測試，請在組建檔的 `testTask {}` 區塊中停用它們：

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

最常見的 webpack 調整可以直接透過 Gradle 組建檔中的 `kotlin.js.browser.webpackTask {}` 設定區塊進行：
* `mainOutputFileName` − webpacked 輸出檔的名稱。執行 webpack 任務後，它將產生在 `<projectDir>/build/kotlin-webpack/<targetName>/<binaryName>` 中。預設值為專案名稱。
* `output.libraryTarget` − webpacked 輸出的模組系統。進一步了解[適用於 Kotlin/JS 專案的模組系統](js-modules.md)。預設值為 `umd`。
  
```groovy
webpackTask {
    mainOutputFileName = "mycustomfilename.js"
    output.libraryTarget = "commonjs2"
}
```

您也可以在 `commonWebpackConfig {}` 區塊中設定用於打包、執行和測試任務的通用 webpack 設定。

### webpack 設定檔 {id="webpack-configuration-file"}

Kotlin Multiplatform Gradle 外掛程式會在組建時自動產生標準的 webpack 設定檔。它位於 `build/js/packages/projectName/webpack.config.js`。

如果您想進一步調整 webpack 設定，請將額外的設定檔放置在專案根目錄下名為 `webpack.config.d` 的目錄中。組建專案時，所有 `.js` 設定檔都會自動合併至 `build/js/packages/projectName/webpack.config.js` 檔案中。例如，若要新增 [webpack loader](https://webpack.js.org/loaders/)，請在 `webpack.config.d` 目錄內的 `.js` 檔案中新增以下內容：

> 在這種情況下，設定物件是 `config` 全域物件。您需要在指令碼中對其進行修改。
>
{style="note"}

```groovy
config.module.rules.push({
    test: /\.extension$/,
    loader: 'loader-name'
});
```

webpack 的所有設定功能在其[官方文件](https://webpack.js.org/concepts/configuration/)中皆有詳盡說明。

### 組建可執行檔 {id="building-executables"}

為了透過 webpack 組建可執行的 JavaScript 產物，Kotlin Multiplatform Gradle 外掛程式包含 `jsBrowserDevelopmentWebpack` 與 `jsBrowserProductionWebpack` Gradle 任務。

* `jsBrowserDevelopmentWebpack` 建立開發產物，這些產物體積較大但建立所需時間較少。因此，請在積極開發期間使用 `jsBrowserDevelopmentWebpack` 任務。
* `jsBrowserProductionWebpack` 會對產生的產物套用無效程式碼消除（dead code elimination），並縮小產出的 JavaScript 檔案，這需要更多時間，但產生的可執行檔較小。因此，在準備將專案用於生產環境時，請使用 `jsBrowserProductionWebpack` 任務。
 
執行這兩個任務中的任一個，即可取得對應的開發或生產產物。除非[另有指定](#distribution-target-directory)，否則產生的檔案將位於 `build/kotlin-webpack` 中。

```bash
./gradlew jsBrowserProductionWebpack
```

請注意，只有當您的目標設定為產生可執行檔時（透過 `binaries.executable()`），這些任務才可用。

若要在 `build/dist/<targetName>/<binaryName>` 目錄中產生發布產物，請改為執行 `jsBrowserDistribution` 任務：

```bash
./gradlew jsBrowserDistribution
```

此任務會產生一個包含專案資源的立即可用發布產物。

## CSS {id="css"}

Kotlin Multiplatform Gradle 外掛程式還提供了對 webpack 的 [CSS](https://webpack.js.org/loaders/css-loader/) 和 [style](https://webpack.js.org/loaders/style-loader/) 載入器的支援。雖然所有選項都可以透過直接修改用於組建專案的 [webpack 設定檔](#webpack-bundling)來更改，但最常用的設定可直接在 `build.gradle(.kts)` 檔案中進行設定。

若要在專案中開啟 CSS 支援，請在 Gradle 組建檔的 `commonWebpackConfig {}` 區塊中設定 `cssSupport.enabled` 選項。使用精靈建立新專案時，此設定預設也處於啟用狀態。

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

或者，您可以分別為 `webpackTask {}`、`runTask {}` 和 `testTask {}` 獨立新增 CSS 支援：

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

您可以使用 `cssSupport.mode` 來指定應如何處理遇到的 CSS。可以使用以下值：

* `"inline"`（預設）：樣式會新增至全域 `<style>` 標籤中。
* `"extract"`：樣式會擷取至獨立的檔案中。之後可以從 HTML 頁面引入。
* `"import"`：樣式會作為字串處理。如果您需要從程式碼存取 CSS（例如 `val styles = require("main.css")`），這會非常有用。

若要在同一個專案中使用不同的模式，請使用 `cssSupport.rules`。在此處，您可以指定一個 `KotlinWebpackCssRules` 清單，其中每個規則定義了一種模式，以及 [include](https://webpack.js.org/configuration/module/#ruleinclude) 和 [exclude](https://webpack.js.org/configuration/module/#ruleexclude) 模式。

## Node.js {id="node-js"}

對於以 Node.js 為目標的 Kotlin/JS 專案，外掛程式會自動在主機上下載並安裝 Node.js 環境。如果您已有現成的 Node.js 執行個體，也可以直接使用。

您可以為每個子專案設定 Node.js 設定，也可以為整個專案進行統一設定。如需全組建範圍的替代方案，請參閱 [Node.js 工具鏈](#node-js-toolchain-provisioning)。

### 使用預先安裝的 Node.js {id="use-pre-installed-node-js"}

如果組建 Kotlin/JS 專案的主機上已安裝 Node.js，您可以設定 Kotlin Multiplatform Gradle 外掛程式使用它，而不是安裝自有的 Node.js 執行個體。

若要透過預設的根專案設定使用預先安裝的 Node.js 執行個體，請在 `build.gradle(.kts)` 檔案中新增以下行：

<tabs group="build-script">
<tab title="Kotlin" group-key="kotlin">

```kotlin
project.plugins.withType<org.jetbrains.kotlin.gradle.targets.js.nodejs.NodeJsPlugin> {
    // 設為 `true` 以使用預設行為
    project.the<org.jetbrains.kotlin.gradle.targets.js.nodejs.NodeJsEnvSpec>().download = false
}
```

</tab>
<tab title="Groovy" group-key="groovy">

```groovy
project.plugins.withType(org.jetbrains.kotlin.gradle.targets.js.nodejs.NodeJsPlugin) {
    // 設為 `true` 以使用預設行為
    project.extensions.getByType(org.jetbrains.kotlin.gradle.targets.js.nodejs.NodeJsEnvSpec).download = false
}
```

</tab>
</tabs>

作為預設根專案設定的替代方案，您可以使用新的 Node.js 工具鏈。

### Node.js 工具鏈佈建 {id="node-js-toolchain-provisioning"}
<primary-label ref="experimental-opt-in"/>

Node.js 工具鏈在由整個組建共用的 Gradle 組建服務中執行。新的工具鏈：

* 直接從 [Node.js 官方網站](https://nodejs.org/dist)下載 Node.js 發行版本，無需設定 Gradle 存儲庫。
* 將發行版本安裝在 Kotlin 使用者主目錄中（預設為 `~/.kotlin/toolchains/nodejs`）。每個版本和平台只下載一次發行版本。電腦上的所有組建（包括平行執行的組建）都會重複使用相同的發行版本。
* 僅在任務需要 Node.js 可執行檔時才設定安裝。

若要啟用該工具鏈，請在 `settings.gradle.kts` 檔案中套用 `org.jetbrains.kotlin.ecosystem` 設定外掛程式，並明確註冊工具鏈服務。

由於 Node.js 工具鏈 DSL 屬於[實驗性功能](components-stability.md#stability-levels-explained)，請使用 `@OptIn(ExperimentalNodeJsToolchainDsl::class)` 進行選擇加入：

```kotlin
import org.jetbrains.kotlin.gradle.ExperimentalNodeJsToolchainDsl

plugins {
    id("org.jetbrains.kotlin.ecosystem") version "%kotlinVersion%"
}

@OptIn(ExperimentalNodeJsToolchainDsl::class)
kotlin {
    toolchainManagement {
        nodeJs {
            toolchainService { } // 啟用預設基於下載的服務
        }
    }
}
```

或者，也可以在 `gradle.properties` 檔案中使用 `kotlin.js.nodeJsToolchainMode=download` 屬性來啟用並註冊預設的 Node.js 工具鏈服務。如果兩者皆套用，DSL 設定具有優先權。

若要從自訂鏡像站下載 Node.js，請設定 `downloadBaseUrl` 屬性：

```kotlin
import org.jetbrains.kotlin.gradle.ExperimentalNodeJsToolchainDsl

@OptIn(ExperimentalNodeJsToolchainDsl::class)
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

若要使用主機上已安裝的 Node.js 執行個體（例如在離線或實體隔離（air-gapped）的組建環境中），請改為選取預先安裝的工具鏈服務。如果您未設定明確路徑，外掛程式將使用 `PATH` 中的 `node`：

```kotlin
import org.jetbrains.kotlin.gradle.ExperimentalNodeJsToolchainDsl
import org.jetbrains.kotlin.gradle.dsl.toolchain.nodejs.PreInstalledNodeJsToolchainService

@OptIn(ExperimentalNodeJsToolchainDsl::class)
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

工具鏈設定僅在全組建範圍有效，因此子專案無法宣告衝突的工具鏈選項。如果您之前手動使用 `repositoriesMode = PREFER_SETTINGS` 宣告了 Ivy 存儲庫作為權宜之計，現在可以將其移除。

在啟用工具鏈之前，專案將繼續使用[預設的根專案設定](#node-js)。`NodeJsEnvSpec` 設定（例如 `version` 和 `download = false`）仍可繼續適用於 Kotlin/JS 和 Kotlin/Wasm 目標。

### 變更 Node.js 版本 {id="change-node-js-version"}

目前預設的 Node.js 版本為 `%defaultNodeJsVersion%`。若要針對整個組建變更此版本，請在 `gradle.properties` 檔案中加入以下屬性：

```properties
kotlin.defaultNodeJsVersion=26.2.0
```

該屬性同時適用於 [Node.js 工具鏈](#node-js-toolchain-provisioning)與[預設根專案設定](#node-js)。

如果您使用預設根專案設定，且特定子專案需要不同的版本，請在子專案的 `build.gradle(.kts)` 檔案中加入以下行。例如：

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

Node.js 工具鏈會忽略 `NodeJsEnvSpec.version` 設定。

## Yarn {id="yarn"}

預設情況下，為了在組建時下載並安裝您宣告的相依性，該外掛程式會管理其自有的 [Yarn](https://yarnpkg.com/lang/en/) 封裝管理員執行個體。它開箱即用，無需額外設定，但您可以對其進行微調，或使用主機上已安裝的 Yarn。

### 其他 Yarn 功能：.yarnrc {id="additional-yarn-features-yarnrc"}

若要設定其他 Yarn 功能，請在專案根目錄下放置一個 `.yarnrc` 檔案。組建時會自動讀取它。

例如，若要為 npm 套件使用自訂註冊表（registry），請在專案根目錄下名為 `.yarnrc` 的檔案中加入以下行：

```text
registry "http://my.registry/api/npm/"
```

若要深入了解 `.yarnrc`，請造訪 [Yarn 官方文件](https://classic.yarnpkg.com/en/docs/yarnrc/)。

### 使用預先安裝的 Yarn {id="use-pre-installed-yarn"}

如果組建 Kotlin/JS 專案的主機上已安裝 Yarn，您可以設定 Kotlin Multiplatform Gradle 外掛程式使用它，而不是安裝自有的 Yarn 執行個體。

若要使用預先安裝的 Yarn 執行個體，請在 `build.gradle(.kts)` 中加入以下行：

<tabs group="build-script">
<tab title="Kotlin" group-key="kotlin">

```kotlin
rootProject.plugins.withType<org.jetbrains.kotlin.gradle.targets.js.yarn.YarnPlugin> {
    rootProject.the<org.jetbrains.kotlin.gradle.targets.js.yarn.YarnRootEnvSpec>().download = false
    // "true" 為預設行為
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

### 透過 kotlin-js-store 進行版本鎖定 {id="version-locking-via-kotlin-js-store"}

專案根目錄中的 `kotlin-js-store` 目錄是由 Kotlin Multiplatform Gradle 外掛程式自動產生，用於存放版本鎖定所需的 `yarn.lock` 檔案。該 lockfile 完全由 Yarn 外掛程式管理，並在執行 `kotlinNpmInstall` Gradle 任務期間進行更新。

為了遵循[建議的最佳做法](https://classic.yarnpkg.com/blog/2016/11/24/lockfiles-for-all/)，請將 `kotlin-js-store` 及其內容提交至版本控制系統。這能確保您的應用程式在所有電腦上都使用完全相同的相依性樹進行組建。

如有需要，您可以在 `build.gradle(.kts)` 中變更目錄和 lockfile 名稱：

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

Kotlin/JS 提供了 Gradle 設定，可以在 `yarn.lock` 檔案更新時通知您。當您想在 CI 組建過程中 `yarn.lock` 被靜默變更時收到通知，可以使用這些設定：

* `YarnLockMismatchReport`：指定如何回報 `yarn.lock` 檔案的變更。您可以使用以下值之一：
    * `FAIL` 會使對應的 Gradle 任務失敗。此為預設值。
    * `WARNING` 會在警告記錄中寫入有關變更的資訊。
    * `NONE` 停用回報。
* `reportNewYarnLock`：明確回報最近建立的 `yarn.lock` 檔案。預設情況下，此選項處於停用狀態：首次啟動時產生新的 `yarn.lock` 檔案是常見做法。您可以使用此選項來確保該檔案已提交至您的存儲庫。
* `yarnLockAutoReplace`：每次執行 Gradle 任務時自動取代 `yarn.lock`。

若要使用這些選項，請按如下方式更新 `build.gradle(.kts)`：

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

為了降低執行受侵害 npm 套件中惡意程式碼的可能性，Kotlin Multiplatform Gradle 外掛程式預設會在安裝 npm 相依性期間阻止[生命週期指令碼](https://docs.npmjs.com/cli/v8/using-npm/scripts#life-cycle-scripts)的執行。

您可以透過在 `build.gradle(.kts)` 中新增以下行，明確啟用生命週期指令碼的執行：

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

## 發行目標目錄 {id="distribution-target-directory"}

預設情況下，Kotlin/JS 專案的組建結果位於專案根目錄下的 `/build/dist/<targetName>/<binaryName>` 目錄中。

若要為專案發行檔案設定其他位置，請在組建指令碼的 `browser {}` 區塊內新增 `distribution {}` 區塊，並使用 `set()` 方法為 `outputDirectory` 屬性指派值。一旦您執行專案組建任務，Gradle 將把輸出 bundle 與專案資源一起儲存到此位置。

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

若要調整 JavaScript _模組_（產生於 `build/js/packages/myModuleName`）的名稱（包括對應的 `.js` 與 `.d.ts` 檔案），請使用 `outputModuleName` 選項：

```kotlin
kotlin {
    js {
        outputModuleName = "myModuleName"
    }
}
```

請注意，這不會影響 `build/dist` 中的 webpacked 輸出。

## 自訂 package.json {id="package-json-customization"}

`package.json` 檔案包含 JavaScript 套件的元資料。熱門的套件註冊表（例如 npm）要求所有發布的套件都必須具備此檔案。它們使用該檔案來追蹤與管理套件發布。

Kotlin Multiplatform Gradle 外掛程式會在組建期間為 Kotlin/JS 專案自動產生 `package.json`。預設情況下，該檔案包含基本資料：名稱、版本、授權、相依性以及其他一些套件屬性。

除了基本的套件屬性之外，`package.json` 還可以定義 JavaScript 專案應如何運作，例如識別可供執行的指令碼。

您可以透過 Gradle DSL 向專案的 `package.json` 新增自訂項目。若要向 `package.json` 新增自訂欄位，請在編譯的 `packageJson` 區塊中使用 `customField()` 函式：

```kotlin
kotlin {
    js {
        compilations["main"].packageJson {
            customField("hello", mapOf("one" to 1, "two" to 2))
        }
    }
}
```

當您組建專案時，此程式碼會將以下區塊新增至 `package.json` 檔案：

```json
"hello": {
    "one": 1,
    "two": 2
}
```

在 [npm 文件](https://docs.npmjs.com/cli/v12/configuring-npm/package-json)中進一步了解如何為 npm 註冊表編寫 `package.json` 檔案。