[//]: # (title: 在 Kotlin/Wasm 中运行测试)

<web-summary>了解如何配置浏览器、编写和运行 Kotlin/Wasm 测试，以及查看测试结果。</web-summary>

你可以在浏览器中运行 Kotlin/Wasm 测试，以检查代码在应用程序运行环境中的行为表现。

本页面介绍了如何为 `wasmJs` 目标配置浏览器、编写测试以及查看测试结果。
若要为 `wasmWasi` 目标运行测试，请参阅[开始使用 Kotlin/Wasm 和 WASI](wasm-wasi.md#test-the-application)。

对于浏览器测试，你可以在以下选项中进行选择：

* 默认使用 [Karma](https://karma-runner.github.io/) 测试运行程序。不过，Karma 项目已被弃用，且预计不会再提供新功能或错误修复。
* 作为 Karma 的替代方案，可以使用用于浏览器测试的实验性 DSL。它使用：

    * [Playwright](https://playwright.dev/)：根据你指定的浏览器引擎，自动下载并控制浏览器。
    * [Mocha](https://mochajs.org/)：在浏览器内部运行测试。

> 用于浏览器测试的 DSL 属于[实验性功能](components-stability.md#stability-levels-explained)，自 Kotlin 2.5.0 起可用。
> 该功能可能随时被放弃或更改。若要选择使用，请使用 `@OptIn(ExperimentalJsTestDsl::class)` 注解。
>
{style="warning"}

## 添加测试依赖项 {id="add-test-dependencies"}

要编写和运行测试，请将 `kotlin-test` 依赖项添加到 `commonTest`。这会使测试注解和断言函数在 `commonTest` 以及依赖它的源集（如 `wasmJsTest`）中可用：

<tabs group="build-script">
<tab title="Kotlin" group-key="kotlin">

```kotlin
// build.gradle.kts
kotlin {
    sourceSets {
        commonTest.dependencies {
            // 为 Kotlin/Wasm 测试启用测试注解和断言函数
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
                // 为 Kotlin/Wasm 测试启用测试注解和断言函数
                implementation kotlin("test")
            }
        }
    }
}
```

</tab>
</tabs>

## 配置浏览器 {id="configure-browsers"}

你可以在满足 [Kotlin/Wasm 要求](wasm-faq.md#which-browsers-support-kotlin-wasm)的特定浏览器中运行 Kotlin/Wasm 测试。
默认情况下，Karma 使用 [Headless Chromium](https://chromium.googlesource.com/chromium/src/+/lkgr/headless/README.md)，而实验性 DSL 使用 Chromium。
要配置特定浏览器，针对 Karma 可使用 `testTask {}` 块，针对用于浏览器测试的实验性 DSL 可使用 `test {}` 块：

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

使用 Karma 时，请在运行测试的计算机（例如本地计算机或 CI 运行器）上安装所配置的各个浏览器。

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
                webkit() // Safari 所使用的引擎
            }
        }
    }
}
```

`chromium()` 函数用于启用浏览器运行程序。如果添加了 `test {}` 块但未启用任何浏览器运行程序，Gradle 会报告警告并使用 Chromium。

</tab>
</tabs>

如果你使用 IntelliJ IDEA，请点击 **Sync Gradle Changes** 加载更新后的配置。

### 配置浏览器运行程序 {id="configure-browser-runners"}
<primary-label ref="experimental-opt-in"/>

> 本节内容仅适用于浏览器测试的实验性 DSL。
>
{style="note"}

使用浏览器测试 DSL 时，你可以为浏览器运行程序应用自定义选项：

* 要对所有浏览器运行程序应用选项，请在 `test {}` 块中进行设置。
* 要覆盖特定运行程序的选项，请在该运行程序的配置块中进行设置。

以下示例将 Chromium 和 Firefox 的超时时间设置为 10 秒，WebKit 设置为 35 秒：

```kotlin
import org.jetbrains.kotlin.gradle.ExperimentalJsTestDsl
import kotlin.time.Duration.Companion.seconds

kotlin {
    wasmJs {
        browser {
            @OptIn(ExperimentalJsTestDsl::class)
            test {
                // 为所有浏览器运行程序设置默认超时时间
                timeout = 10.seconds

                // 仅在 CI 中启用无头模式 (headless)
                headless = providers
                    .environmentVariable("CI")
                    .map { it.toBoolean() }
                    .orElse(false)

                chromium()
                firefox()

                // 启用 WebKit 运行程序并覆盖默认超时时间
                webkit("safari") {
                    timeout = 35.seconds
                }
            }
        }
    }
}
```

## 添加测试 {id="add-tests"}

请将仅使用通用 API 的测试放置在 `commonTest` 源集中。这样，它们就可以在模块中的所有目标上运行。
`wasmJsBrowserTest` 任务会将这些测试编译为 WebAssembly 并在浏览器中运行。

以下示例展示了一个包含故意失败用例的测试类：

```kotlin
import kotlin.test.Test
import kotlin.test.assertEquals

class NumbersTest {
    @Test
    // 向 JavaScript 最大安全整数加 2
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

`longKeepsPrecision()` 函数能够通过测试，因为求和结果可以容纳在 `Long` 中。`intOverflows()` 函数则会失败，因为在 `toLong()` 转换之前，将 `1` 与 `Int.MAX_VALUE` 相加会导致结果回绕为 `Int.MIN_VALUE`（`-2_147_483_648`）。

## 运行测试 {id="run-tests"}

你可以通过 IntelliJ IDEA 或终端运行 Kotlin/Wasm 浏览器测试：

* 在 IntelliJ IDEA 中，点击测试类或函数旁边装订区域中的绿色 **Run** 图标，然后选择 **wasmJs** 选项。
* 在终端中，从项目根目录运行 `wasmJsBrowserTest` Gradle 任务：

      ```bash
      ./gradlew wasmJsBrowserTest
      ```

使用实验性 DSL 时，Playwright 会在首次运行测试时下载已配置的浏览器。
后续运行速度会更快，因为它们会复用缓存的下载内容，包括在使用相同浏览器版本的其他项目中运行也是如此。

你还可以查看测试结果：

* 在 IntelliJ IDEA 中，使用 **Run** 工具窗口。点击失败的测试可以查看其堆栈跟踪，或者双击该测试导航到其实现。测试名称中的方括号标识了目标、环境和浏览器运行程序。

  ![Wasm 失败的测试](wasm-failing-tests.png){width=800}

* 在 Gradle 测试报告中，可以在浏览器中打开 `/reports/tests/wasmJsBrowserTest/index.html`。访问报告中的链接可查看单个测试用例的详细信息。

  ![Wasm 失败测试的 Gradle 报告](wasm-test-report.png){width=500}

在[上述示例](#add-tests)中，`intOverflows()` 失败，导致成功率为 50%。要使其通过测试，请将表达式更改为 `Int.MAX_VALUE.toLong() + 1`，在加 `1` 之前先将 `Int.MAX_VALUE` 转换为 `Long`。
在此更改后重新运行示例，两项测试均可通过。

## 提供反馈 {id="leave-feedback"}

欢迎分享你关于 Kotlin/Wasm 测试体验的反馈：

* ![Slack](slack.svg){width=25}{type="joined"} Slack：[获取 Slack 邀请](https://surveys.jetbrains.com/s3/kotlin-slack-sign-up)，并在我们的 [#webassembly](https://kotlinlang.slack.com/archives/CDFP59223) 频道中直接向开发者提供反馈。
* 在 [YouTrack](https://kotl.in/issue) 中提供你的反馈。