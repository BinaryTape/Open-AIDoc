[//]: # (title: 在 Kotlin/Wasm 中執行測試)

<web-summary>了解如何設定瀏覽器、撰寫並執行 Kotlin/Wasm 測試，以及檢視測試結果。</web-summary>

你可以在瀏覽器中執行 Kotlin/Wasm 測試，以檢查程式碼在應用程式執行的環境中的運作行為。

本頁面將說明如何為 `wasmJs` 目標設定瀏覽器、撰寫測試以及檢視測試結果。
若要執行 `wasmWasi` 目標的測試，請參閱[開始使用 Kotlin/Wasm 與 WASI](wasm-wasi.md#test-the-application)。

對於瀏覽器測試，你可以從以下選項中進行選擇：

* [Karma](https://karma-runner.github.io/) 測試執行器為預設選項。然而，Karma 專案已被棄用，預期不會再有新功能或錯誤修正。
* 用於瀏覽器測試的實驗性 DSL 是 Karma 的替代方案。它使用：

    * [Playwright](https://playwright.dev/)：根據你指定的瀏覽器引擎，自動下載並控制瀏覽器。
    * [Mocha](https://mochajs.org/)：在瀏覽器內部執行測試。

> 用於瀏覽器測試的 DSL 處於[實驗性 (Experimental)](components-stability.md#stability-levels-explained) 階段，自 Kotlin 2.5.0 起提供。
> 它可能隨時被移除或變更。若要選擇加入使用，請使用 `@OptIn(ExperimentalJsTestDsl::class)` 註解。
>
{style="warning"}

## 新增測試相依性 {id="add-test-dependencies"}

若要撰寫並執行測試，請將 `kotlin-test` 相依性新增至 `commonTest`。這會讓測試註解與斷言函式在 `commonTest` 以及相依於它的原始碼集（例如 `wasmJsTest`）中可用：

<tabs group="build-script">
<tab title="Kotlin" group-key="kotlin">

```kotlin
// build.gradle.kts
kotlin {
    sourceSets {
        commonTest.dependencies {
            // 為 Kotlin/Wasm 測試啟用測試註解與斷言函式
            implementation(kotlin("test"))
        }
    }
}
```

</tab>
<tab title="Groovy" group-key="groovy">

```groovy
// build.gradle
kotlin {
    sourceSets {
        commonTest {
            dependencies {
                // 為 Kotlin/Wasm 測試啟用測試註解與斷言函式
                implementation kotlin("test")
            }
        }
    }
}
```

</tab>
</tabs>

## 設定瀏覽器 {id="configure-browsers"}

你可以在符合 [Kotlin/Wasm 需求](wasm-faq.md#which-browsers-support-kotlin-wasm)的特定瀏覽器中執行 Kotlin/Wasm 測試。
預設情況下，Karma 使用 [Headless Chromium](https://chromium.googlesource.com/chromium/src/+/lkgr/headless/README.md)，而實驗性 DSL 則使用 Chromium。
若要設定特定的瀏覽器，Karma 請使用 `testTask {}` 區塊，瀏覽器測試的實驗性 DSL 則使用 `test {}` 區塊：

<tabs group="wasm-test-configure">
<tab title="Karma" group-key="karma">

```kotlin
kotlin {
    wasmJs {
        browser {
            testTask {
                useKarma {
                    useSafari()
                    useFirefox()
                    useChrome()
                }
            }
        }
    }
}
```

使用 Karma 時，請在執行測試的電腦上安裝每個已設定的瀏覽器，例如你的本機電腦或 CI 執行器。

</tab>
<tab title="DSL for browser testing" group-key="browser-test-dsl">

```kotlin
import org.jetbrains.kotlin.gradle.ExperimentalJsTestDsl

kotlin {
    wasmJs {
        browser {
            @OptIn(ExperimentalJsTestDsl::class)
            test {
                chromium()
                firefox()
                webkit() // Safari 使用的引擎
            }
        }
    }
}
```

`chromium()` 函式會啟用瀏覽器執行器。如果你新增了 `test {}` 區塊但未啟用任何瀏覽器執行器，Gradle 會回報警告並使用 Chromium。

</tab>
</tabs>

如果你使用 IntelliJ IDEA，請點擊 **Sync Gradle Changes** 以載入更新後的設定。

### 設定瀏覽器執行器 {id="configure-browser-runners"}
<primary-label ref="experimental-opt-in"/>

> 本節內容僅適用於瀏覽器測試的實驗性 DSL。
>
{style="note"}

透過瀏覽器測試的 DSL，你可以對瀏覽器執行器套用自訂選項：

* 若要將選項套用至所有瀏覽器執行器，請在 `test {}` 區塊中進行設定。
* 若要為特定執行器覆寫選項，請在該執行器的設定區塊中進行設定。

以下範例為 Chromium 和 Firefox 設定了 10 秒的逾時，並為 WebKit 設定了 35 秒的逾時：

```kotlin
import org.jetbrains.kotlin.gradle.ExperimentalJsTestDsl
import kotlin.time.Duration.Companion.seconds

kotlin {
    wasmJs {
        browser {
            @OptIn(ExperimentalJsTestDsl::class)
            test {
                // 為所有瀏覽器執行器設定預設逾時
                timeout = 10.seconds

                // 僅在 CI 中啟用 headless 模式
                headless = providers
                    .environmentVariable("CI")
                    .map { it.toBoolean() }
                    .orElse(false)

                chromium()
                firefox()

                // 啟用 WebKit 執行器並覆寫預設逾時
                webkit("safari") {
                    timeout = 35.seconds
                }
            }
        }
    }
}
```

## 新增測試 {id="add-tests"}

請將僅使用通用 API 的測試放置在 `commonTest` 原始碼集中。如此一來，它們便可以在模組中的所有目標上執行。
`wasmJsBrowserTest` 任務會將這些測試編譯為 WebAssembly 並在瀏覽器中執行。

以下範例展示了一個故意包含一個失敗測試的測試類別：

```kotlin
import kotlin.test.Test
import kotlin.test.assertEquals

class NumbersTest {
    @Test
    // 將 2 加至最大的 JavaScript 安全整數
    fun longKeepsPrecision() {
        val maxSafeJsInteger = 9_007_199_254_740_991L

        assertEquals(9_007_199_254_740_993L, maxSafeJsInteger + 2)
    }

    @Test
    fun intOverflows() {
        val sum = Int.MAX_VALUE + 1
        assertEquals(2_147_483_648L, sum.toLong())
    }
}
```

`longKeepsPrecision()` 函式會通過測試，因為總和符合 `Long` 的範圍。`intOverflows()` 函式則會失敗，因為將 `1` 加至 `Int.MAX_VALUE` 會在 `toLong()` 進行轉換之前，將結果環繞溢位為 `Int.MIN_VALUE`（`-2_147_483_648`）。

## 執行測試 {id="run-tests"}

你可以從 IntelliJ IDEA 或終端執行 Kotlin/Wasm 瀏覽器測試：

* 在 IntelliJ IDEA 中，點擊測試類別或函式旁邊欄中的綠色 **Run** 圖示，然後選擇 **wasmJs** 選項。
* 在終端中，從專案根目錄執行 `wasmJsBrowserTest` Gradle 任務：

      ```bash
      ./gradlew wasmJsBrowserTest
      ```

使用實驗性 DSL 時，Playwright 會在首次執行測試時下載所設定的瀏覽器。
後續的執行速度會更快，因為它們會重複使用快取的下載內容，這也包含其他使用相同瀏覽器版本的專案中的執行。

你也可以檢視測試結果：

* 在 IntelliJ IDEA 中，使用 **Run** 工具視窗。點擊失敗的測試可查看其堆疊追蹤，或者按兩下以跳轉到其實作。測試名稱中的方括號識別了目標、環境以及瀏覽器執行器。

  ![Wasm 失敗測試](wasm-failing-tests.png){width=800}

* 在 Gradle 測試報告中，於瀏覽器中開啟 `/reports/tests/wasmJsBrowserTest/index.html`。點選報告中的連結可查看個別測試案例的詳細資訊。

  ![Wasm 失敗測試的 Gradle 報告](wasm-test-report.png){width=500}

在[上述範例](#add-tests)中，`intOverflows()` 會失敗，導致成功率為 50%。若要使其通過，請在加上 `1` 之前將運算式變更為 `Int.MAX_VALUE.toLong() + 1`，以將 `Int.MAX_VALUE` 轉換為 `Long`。
在進行這項變更後重新執行範例，兩項測試都會通過。

## 提供意見回饋 {id="leave-feedback"}

歡迎分享你對 Kotlin/Wasm 測試體驗的意見回饋：

* ![Slack](slack.svg){width=25}{type="joined"} Slack：[取得 Slack 邀請](https://surveys.jetbrains.com/s3/kotlin-slack-sign-up)並在我們的 [#webassembly](https://kotlinlang.slack.com/archives/CDFP59223) 頻道中直接向開發人員提供意見回饋。
* 在 [YouTrack](https://kotl.in/issue) 中提供你的意見回饋。