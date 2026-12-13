[//]: # (title: 设置 Kotlin/JS 项目)

Kotlin/JS 项目使用 Gradle 作为构建系统。为了让开发者能够轻松管理其 Kotlin/JS 项目，我们提供了 `kotlin.multiplatform` Gradle 插件，该插件提供了项目配置工具以及用于自动化 JavaScript 开发中典型例程的帮助程序任务。

该插件在后台使用 [npm](https://www.npmjs.com/) 或 [Yarn](https://yarnpkg.com/) 软件包管理器下载 npm 依赖项，并使用 [webpack](https://webpack.js.org/) 从 Kotlin 项目构建 JavaScript bundle。依赖项管理和配置调整大部分可以直接在 Gradle 构建文件中完成，并可选择重写自动生成的配置以实现完全控制。

你可以在 `build.gradle(.kts)` 文件中手动将 `org.jetbrains.kotlin.multiplatform` 插件应用到 Gradle 项目：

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

Kotlin Multiplatform Gradle 插件允许你在构建脚本的 `kotlin {}` 块中管理项目的各个方面：

```groovy
kotlin {
    // ...
}
```

在 `kotlin {}` 块内，你可以管理以下方面：

* [目标执行环境](#execution-environments)：浏览器或 Node.js 
* [设置 ECMAScript 目标](#set-an-ecmascript-target)：ES5、ES2015 或 ES2020
* [配置输出粒度](#configure-output-granularity)
* [生成 TypeScript 声明文件](#generation-of-typescript-declaration-files-d-ts)
* [项目依赖项](#dependencies)：Maven 与 npm
* [运行配置](#run-task)
* [测试配置](#test-task)
* 针对浏览器项目的[打包](#webpack-bundling)和 [CSS 支持](#css)
* [目标目录](#distribution-target-directory)和[模块名称](#module-name)
* [项目的 `package.json` 文件](#package-json-customization)

## 执行环境 {id="execution-environments"}

Kotlin/JS 项目可以针对两种不同的执行环境：

* 浏览器：用于在浏览器中执行客户端脚本
* [Node.js](https://nodejs.org/)：用于在浏览器之外运行 JavaScript 代码，例如用于服务器端脚本编写。

要定义 Kotlin/JS 项目的目标执行环境，请在 `js {}` 块内添加 `browser {}` 或 `nodejs {}`：

```kotlin
kotlin {
    js {
        browser {
        }
        binaries.executable()
    }
}
```

指令 `binaries.executable()` 显式指示 Kotlin 编译器生成可执行的 `.js` 文件。如果省略 `binaries.executable()`，编译器将仅生成 Kotlin 内部库文件，这些文件可以被其他项目使用，但无法自行运行。

> 这通常比创建可执行文件更快，并且在处理项目的非叶子模块时是一种可行的优化手段。
>
{style="tip"}

Kotlin Multiplatform 插件会自动配置其任务以适应所选环境。这包括下载和安装运行及测试应用程序所需的环境和依赖项。这使得开发者无需额外配置即可构建、运行和测试简单项目。此外，也可以选择使用现有安装。了解如何[使用预安装的 Node.js](#use-pre-installed-node-js)。

## 设置 ECMAScript 目标 {id="set-an-ecmascript-target"}

Kotlin/JS 可以为 ECMAScript 标准的 ES5、ES2015 和 ES2020 版本生成 JavaScript。请选择目标环境支持的最新版本：

* `es5` 提供与较旧 JavaScript 环境的兼容性，并且是默认目标。
* `es2015` 启用对 ES2015 功能的支持，包括：
    * 简化代码库并提高可维护性的模块。
    * 允许引入 OOP 原则的类，从而使代码更简洁、更直观。
    * 用于编译 [suspend 函数](https://kotlinlang.org/docs/composing-suspending-functions.html)的生成器，可缩减最终 bundle 大小并有助于调试。
    * [JavaScript 代码内联](js-interop.md#inline-javascript)。
* `es2020` 包含所有支持的 ES2015 功能，并允许编译器在生成的 JavaScript 代码中使用 ECMAScript 2020 功能。例如，它将 Kotlin `Long` 值编译为 JavaScript `BigInt` 值。

要配置 ECMAScript 目标，请在 `build.gradle(.kts)` 文件中设置 `target` 属性。例如，要以 ES2020 为目标：

```kotlin
tasks.withType<KotlinJsCompile>().configureEach {
    compilerOptions {
        target = "es2020"
    }
}
```

详细了解 [ES5](https://262.ecma-international.org/5.1/)、[ES2015](https://262.ecma-international.org/6.0/) 和 [ES2020](https://262.ecma-international.org/11.0/) 标准。

## 配置输出粒度 {id="configure-output-granularity"}

你可以选择编译器在项目中输出 `.js` 文件的方式：

* **每个模块一个**。默认情况下，JS 编译器会将每个项目模块单独输出为一个 `.js` 文件作为编译结果。
* **每个项目一个**。你可以通过在 `gradle.properties` 文件中添加以下行，将整个项目编译为单个 `.js` 文件：

  ```properties
  # 默认：per-module
  kotlin.js.ir.output.granularity=whole-program
  ```

* **每个文件一个**。你可以设置更精细的粒度输出，为每个 Kotlin 文件生成一个（如果该文件包含导出的声明，则为两个）JavaScript 文件。要启用按文件编译模式：
  1. 将 `es2015` 或 `es2020` 设置为[编译目标](#set-an-ecmascript-target)，以在项目中支持 ES2015 功能。
  2. 在 `gradle.properties` 文件中添加以下行：
  
     ```properties
     # 默认：per-module
     kotlin.js.ir.output.granularity=per-file
     ```

## 生成 TypeScript 声明文件 (`d.ts`) {id="generation-of-typescript-declaration-files-d-ts"}
<primary-label ref="experimental-opt-in"/>

Kotlin/JS 编译器可以根据你的 Kotlin 代码生成 TypeScript 定义。在开发混合应用程序时，JavaScript 工具和 IDE 可以使用这些定义来：

* 提供自动补全
* 支持静态分析器
* 简化在 JavaScript 和 TypeScript 项目中添加 Kotlin 代码的过程

生成 TypeScript 定义对于[业务逻辑共享用例](js-overview.md#use-cases-for-kotlin-js)尤其有价值。

编译器会收集使用 [`@JsExport`](js-to-kotlin-interop.md#jsexport-annotation) 标记的任何顶层声明，并在 `.d.ts` 文件中自动生成 TypeScript 定义。

要生成 TypeScript 定义，请在 Gradle 构建文件中显式进行配置。在 `build.gradle.kts` 文件的 [`js {}` 块](js-project-setup.md#execution-environments)中添加 `generateTypeScriptDefinitions()` 函数：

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

你可以在 `build/js/packages/<package_name>/kotlin` 目录中找到这些定义，它们与相应的未经 webpack 打包的 JavaScript 代码放在一起。

## 依赖项 {id="dependencies"}

要声明依赖项，请在 `build.gradle(.kts)` 文件的 `jsMain` 源集内使用 `dependencies {}` 块：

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

只有包含 Kotlin/JS 构建工件的库才能用作依赖项。要解析依赖项，请在 `build.gradle(.kts)` 文件的 `repositories {}` 块中声明 Gradle 应在其中查找依赖项的仓库。例如：

```kotlin
repositories {
    mavenCentral()
}
```

如果你添加的库依赖于 [npm 软件包](#npm-dependencies)，Gradle 也会自动解析这些传递依赖项。

### Kotlin 标准库 {id="kotlin-standard-libraries"}

对[标准库](https://kotlinlang.org/api/latest/jvm/stdlib/index.html)的依赖会自动添加。标准库的版本与 Kotlin Multiplatform 插件的版本相同。

对于多平台测试，可以使用 [`kotlin.test`](https://kotlinlang.org/api/latest/kotlin.test/) API。创建多平台项目时，你可以通过在 `commonTest` 中声明单个依赖项，为所有源集添加测试依赖项：

<tabs group="build-script">
<tab title="Kotlin" group-key="kotlin">

```kotlin
kotlin {
    sourceSets {
        commonTest.dependencies {
            implementation(kotlin("test")) // 自动引入所有平台依赖项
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
                implementation kotlin("test") // 自动引入所有平台依赖项
            }
        }
    }
}
```

</tab>
</tabs>

### npm 依赖项 {id="npm-dependencies"}

在 JavaScript 领域中，管理依赖项最常见的方式是 [npm](https://www.npmjs.com/)。它拥有最大的公开 JavaScript 模块仓库。

从 [Kotlin 2.5.0](#migrate-from-the-old-dsl) 开始，Kotlin Multiplatform Gradle 插件提供了一个专用的 DSL，用于在源集的 `dependencies {}` 块中声明 npm 依赖项。

要声明常规的 npm 依赖项，请将软件包名称和版本传递给 `npm()` 函数。你可以根据 [npm 的语义化版本语法](https://docs.npmjs.com/about-semantic-versioning)指定一个或多个版本范围：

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

你调用的函数决定了生成的 `package.json` 文件的哪个字段接收该依赖项。以下函数将 npm 声明映射到 `package.json` 字段：

| 函数 | `package.json` 字段 | 备注 |
|------------------|-----------------------|-----------------------------------------------|
| `npm()` | `dependencies` | |
| `npmDev()` | `devDependencies` | |
| `npmOptional()` | `optionalDependencies` | |
| `npmPeer()` | `peerDependencies` | 不支持基于文件的依赖项。 |

要详细了解每种类型的依赖项最适合哪些场景，请参阅官方 [关于 `package.json` 的 npm 文档](https://docs.npmjs.com/cli/v12/configuring-npm/package-json)。

这些函数还支持延迟声明并接受 `Provider<String>` 版本。对于本地软件包，`npm()`、`npmDev()` 和 `npmOptional()` 函数接受 `File` 位置。

> `npmDevDirectory()` 和 `npmOptionalDirectory()` 函数属于[实验性功能](components-stability.md#stability-levels-explained)，需要显式选用。它们仅接受 `Provider<Directory>` 位置。
>
{style="warning"}

例如，你可以将 Gradle 版本目录用于 npm 依赖项版本：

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

默认情况下，插件使用 [Yarn](https://yarnpkg.com/lang/en/) 软件包管理器的独立实例来下载和安装 npm 依赖项。它开箱即用，无需额外配置，但你也可以[根据特定需求对其进行微调](#yarn)。

你可以让插件改用 [npm](https://www.npmjs.com/) 软件包管理器来下载和安装依赖项，以替代 Yarn。在这种情况下，插件会创建 `package-lock.json` 文件而不是 `yarn.lock`。要使用 npm 作为你的软件包管理器，请在 `gradle.properties` 文件中设置以下属性：

```none
kotlin.js.yarn=false
```

> 在从 Yarn 切换到 npm 之前，请运行 `./gradlew clean` 或手动删除项目的根 `build/` 目录。否则，npm 可能会根据遗留的 `node_modules` 目录创建一个与位置相关的 `package-lock.json` 文件，从而导致依赖项安装失败。有关更多信息，请参阅 [KT-88943](https://youtrack.jetbrains.com/issue/KT-88943)。
>
{style="warning"}

安装 npm 依赖项后，你可以按照[从 Kotlin 调用 JS](js-interop.md)中所述在代码中使用其 API。

#### 从旧版 DSL 迁移 {id="migrate-from-the-old-dsl"}

自 Kotlin 2.5.0 起开始提供针对 npm 依赖项的新 DSL。如果你的构建脚本使用了旧版 DSL，请先进行迁移：

1. 移除已弃用的 Gradle 配置包装器：`implementation`、`api`、`runtimeOnly` 或 `compileOnly`。例如 `implementation(npm("..."))` → `npm("...")`。

   你也可以采纳 IDE 的快速修复建议来移除配置包装器。
2. 按照下表更新已弃用的函数：

   | 已弃用 | 新 DSL |
   |----------------|-----------------|
   | `devNpm()` | `npmDev()` |
   | `optionalNpm()` | `npmOptional()` |
   | `peerNpm()` | `npmPeer()` |

编译过程会从其使用的所有源集（例如 `commonMain`、`webMain` 和 `jsMain`）中收集 npm 声明。因为 `package.json` 的字段只能列出同一软件包一次，所以插件会合并重复的声明：

* 重复且完全相同的声明将被去重。
* 类似 `file:`、`git:` 或 tarball URL 的位置说明符无法合并。在这种情况下，插件会在单个诊断信息中报告所有冲突及其所在的源集。

## run 任务 {id="run-task"}

Kotlin Multiplatform Gradle 插件提供了 `jsBrowserDevelopmentRun` 任务，使你无需额外配置即可运行纯 Kotlin/JS 项目。

对于在浏览器中运行 Kotlin/JS 项目，此任务是 `browserDevelopmentRun` 任务（在 Kotlin 多平台项目中也可用）的别名。它使用 [webpack-dev-server](https://webpack.js.org/configuration/dev-server/) 来提供你的 JavaScript 构建工件。如果你想自定义 `webpack-dev-server` 使用的配置，例如调整服务器运行的端口，请使用 [webpack 配置文件](#webpack-bundling)。

对于运行针对 Node.js 的 Kotlin/JS 项目，请使用 `jsNodeDevelopmentRun` 任务，它是 `nodeRun` 任务的别名。

要运行项目，请执行标准生命周期任务 `jsBrowserDevelopmentRun`，或者其对应的别名：

```bash
./gradlew jsBrowserDevelopmentRun
```

要在修改源文件后自动触发应用程序重新构建，请使用 Gradle 的[持续构建](https://docs.gradle.org/current/userguide/command_line_interface.html#sec:continuous_build)功能：

```bash
./gradlew jsBrowserDevelopmentRun --continuous
```

或者：

```bash
./gradlew jsBrowserDevelopmentRun -t
```

项目构建成功后，`webpack-dev-server` 将自动刷新浏览器页面。

## test 任务 {id="test-task"}

Kotlin Multiplatform Gradle 插件会自动为项目搭建测试基础架构。它会下载并安装所需的测试运行程序及其他依赖项。

对于浏览器项目，你可以在 [Karma](#karma) 测试运行程序和全新的[浏览器测试 DSL](#dsl-for-browser-testing) 之间进行选择。对于 Node.js 项目，可以使用 [Mocha](#node-js) 测试框架。

该插件还提供了有用的测试功能，例如：

* 源代码映射生成
* 测试报告生成
* 控制台中的测试运行结果

### Karma {id="karma"}

> Karma 项目已经[弃用](https://github.com/karma-runner/karma#karma)。预计不会有新功能或错误修复。作为浏览器测试的替代方案，请尝试使用全新的[浏览器测试 DSL](#dsl-for-browser-testing)。
> 
{style="warning"}

要配置 [Karma](https://karma-runner.github.io/) 测试运行程序，请在 `build.gradle(.kts)` 文件中浏览器对应的 `testTask` 内添加 `useKarma {}` 块。例如，要在特定浏览器中运行测试，请使用：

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

或者，你可以在 `gradle.properties` 文件中为浏览器添加测试目标：

```text
kotlin.js.browser.karma.browsers=firefox,safari
```

这允许你为所有模块定义浏览器列表，然后在特定模块的构建文件中添加具体的浏览器。

Kotlin Multiplatform Gradle 插件在构建时会自动在 `build/js/packages/projectName-test/karma.conf.js` 生成 Karma 配置文件。该文件包含你在构建文件的 `useKarma {}` 块中设定的设置。

你还可以将其他配置文件放置在项目根目录下的 `karma.config.d` 目录中。在构建时，该目录中的所有 `.js` 配置文件都会被捕获并自动合并到生成的 `karma.conf.js` 中。

有关 Karma 配置的更多信息，请参阅 [Karma 文档](https://karma-runner.github.io/6.4/config/configuration-file.html)。

### 浏览器测试 DSL {id="dsl-for-browser-testing"}
<primary-label ref="experimental-opt-in"/>

Kotlin 提供了一种用于在浏览器环境中运行 Kotlin/JS 测试的实验性 DSL。它的设计独立于底层技术。当前实现在底层包含以下工具：

* [Playwright](https://playwright.dev/) 用作浏览器驱动程序和分发管理器，支持 Chromium、Firefox 和 WebKit (Safari) 浏览器引擎。
* [Mocha](https://mochajs.org/) 用作测试运行程序。
* [webpack](https://webpack.js.org/) 用作打包工具（在[未来版本](https://youtrack.jetbrains.com/issue/KT-48308/)中将被替换为 [Vite](https://vite.dev/)）。

要试用新的浏览器测试 DSL，请在 Kotlin/JS 目标的 `browser {}` 内添加选用的 `test {}` 块：

```kotlin
import org.jetbrains.kotlin.gradle.ExperimentalJsTestDsl
import kotlin.time.Duration.Companion.seconds

kotlin {
    js {
        browser {
            @OptIn(ExperimentalJsTestDsl::class)
            test {
                // 使用 kotlin.Duration 为所有运行程序配置默认超时
                timeout = 30.seconds
                // 使用 Gradle provider 配置无头模式
                headless = providers
                    .environmentVariable("IS_IN_CI")
                    .map { it.toBoolean() }
                    .orElse(false)
                // 启用并配置自定义 Chromium 运行程序
                chromium("chromium-no-webgl2") {
                    // 覆盖此运行程序的默认超时
                    timeout = 10.seconds

                    // Chromium 专用的额外启动参数
                    launchArgs.add("--disable-webgl2")
                }
                // 启用 Firefox 运行程序
                firefox()
                // 启用 WebKit (Safari) 测试运行程序
                webkit()
                // 启用并配置自定义 WebKit 运行程序
                webkit("headful") {
                    headless = false
                }
            }
        }
    }
}
```

有关全新浏览器测试 DSL 配置的更多信息，请参阅[在 Kotlin/JS 中运行测试](js-running-tests.md#advanced-configuration)。

### Node.js {id="node-js-test-task"}

对于 Node.js 项目，Kotlin Multiplatform Gradle 插件会自动设置 [Mocha](https://mochajs.org/) 测试框架。

要指定 Node.js 测试运行程序使用的环境变量（例如，向测试传递外部信息，或微调软件包解析），请在构建文件的 `testTask {}` 块中使用带有键值对的 `environment()` 函数：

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

### 运行测试 {id="run-tests"}

默认情况下，Kotlin Multiplatform Gradle 插件使用 [Headless Chrome](https://chromium.googlesource.com/chromium/src/+/lkgr/headless/README.md) 来运行浏览器测试。插件本身未捆绑任何浏览器；测试运行程序处理缺失浏览器的方式各有不同：

* 使用 [Karma](#karma) 时，计算机上应已安装所有其他浏览器，以便插件可以使用它们来运行测试。如果你在持续集成服务器上执行 Kotlin/JS 测试，请确保要在其上测试的浏览器也已安装。
* 使用全新的[浏览器测试 DSL](#dsl-for-browser-testing) 时，插件会在首次运行时使用 [`playwright install`](https://playwright.dev/docs/browsers#install-browsers) 命令安装必要的浏览器。Playwright 管理这些浏览器的位置，并且不使用本地安装的浏览器。

要运行测试，请执行标准生命周期任务 `check`：

```bash
./gradlew check
```

如果要跳过测试，请在构建文件的 `testTask {}` 块中将其禁用：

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

对于浏览器目标，Kotlin Multiplatform Gradle 插件使用广为人知的 [webpack](https://webpack.js.org/) 模块打包器。

### webpack 任务 {id="webpack-task"}

最常见的 webpack 调整可以直接通过 Gradle 构建文件中的 `kotlin.js.browser.webpackTask {}` 配置块进行设置：
* `mainOutputFileName` − webpack 打包输出文件的名称。执行 webpack 任务后，它将在 `<projectDir>/build/kotlin-webpack/<targetName>/<binaryName>` 中生成。默认值为项目名称。
* `output.libraryTarget` − webpack 输出的模块系统。详细了解[可用于 Kotlin/JS 项目的模块系统](js-modules.md)。默认值为 `umd`。
  
```groovy
webpackTask {
    mainOutputFileName = "mycustomfilename.js"
    output.libraryTarget = "commonjs2"
}
```

你还可以在 `commonWebpackConfig {}` 块中配置通用的 webpack 设置，供打包、运行和测试任务使用。

### webpack 配置文件 {id="webpack-configuration-file"}

Kotlin Multiplatform Gradle 插件在构建时会自动生成一个标准的 webpack 配置文件。它位于 `build/js/packages/projectName/webpack.config.js`。

如果你想对 webpack 配置进行进一步调整，请将额外的配置文件放置在项目根目录下一个名为 `webpack.config.d` 的目录中。构建项目时，所有 `.js` 配置文件都会自动合并到 `build/js/packages/projectName/webpack.config.js` 文件中。例如，要添加一个新的 [webpack loader](https://webpack.js.org/loaders/)，请将以下内容添加到 `webpack.config.d` 目录下的某个 `.js` 文件中：

> 在这种情况下，配置对象是 `config` 全局对象。你需要在脚本中对其进行修改。
>
{style="note"}

```groovy
config.module.rules.push({
    test: /\.extension$/,
    loader: 'loader-name'
});
```

webpack 的所有配置功能均在其[文档](https://webpack.js.org/concepts/configuration/)中有详尽说明。

### 构建可执行文件 {id="building-executables"}

为了通过 webpack 构建可执行的 JavaScript 构建工件，Kotlin Multiplatform Gradle 插件包含了 `jsBrowserDevelopmentWebpack` 和 `jsBrowserProductionWebpack` Gradle 任务。

* `jsBrowserDevelopmentWebpack` 创建开发构建工件，这些工件体积较大但生成速度快。因此，在日常活跃开发期间请使用 `jsBrowserDevelopmentWebpack` 任务。
* `jsBrowserProductionWebpack` 会对生成的构建工件应用无效代码消除（dead code elimination），并对生成的 JavaScript 文件进行压缩，这会耗费更多时间，但生成的可执行文件体积更小。因此，在准备将项目用于生产环境时，请使用 `jsBrowserProductionWebpack` 任务。
 
执行这两个任务中的任意一个，即可获取分别用于开发或生产的构建工件。除非[另有指定](#distribution-target-directory)，否则生成的文件将在 `build/kotlin-webpack` 中可用。

```bash
./gradlew jsBrowserProductionWebpack
```

请注意，仅当你的目标被配置为生成可执行文件（通过 `binaries.executable()`）时，这些任务才可用。

要将分发文件生成到 `build/dist/<targetName>/<binaryName>` 目录，请改用 `jsBrowserDistribution` 任务：

```bash
./gradlew jsBrowserDistribution
```

该任务会生成包含项目资源的即用型分发内容。

## CSS {id="css"}

Kotlin Multiplatform Gradle 插件还支持 webpack 的 [CSS](https://webpack.js.org/loaders/css-loader/) 和 [style](https://webpack.js.org/loaders/style-loader/) 加载器（loader）。虽然可以通过直接修改用于构建项目的 [webpack 配置文件](#webpack-bundling)来更改所有选项，但最常用的设置可以直接在 `build.gradle(.kts)` 文件中完成。

要在项目中启用 CSS 支持，请在 Gradle 构建文件的 `commonWebpackConfig {}` 块中设置 `cssSupport.enabled` 选项。使用向导创建新项目时，此配置也是默认启用的。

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

或者，你可以分别为 `webpackTask {}`、`runTask {}` 和 `testTask {}` 独立添加 CSS 支持：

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

在项目中激活 CSS 支持有助于防止尝试在未配置的项目中使用样式表时发生的常见错误，例如 `Module parse failed: Unexpected character '@' (14:0)`。

你可以使用 `cssSupport.mode` 来指定应当如何处理遇到的 CSS。以下值可用：

* `"inline"`（默认）：样式将添加到全局 `<style>` 标记中。
* `"extract"`：样式将被提取到单独的文件中。然后可以通过 HTML 页面引入它们。
* `"import"`：样式将作为字符串处理。如果你需要从代码中访问 CSS（例如 `val styles = require("main.css")`），这会很有用。

若要在同一项目中使用不同的模式，请使用 `cssSupport.rules`。在此处你可以指定一个 `KotlinWebpackCssRules` 列表，其中每个规则定义一种模式，以及 [include](https://webpack.js.org/configuration/module/#ruleinclude) 和 [exclude](https://webpack.js.org/configuration/module/#ruleexclude) 模式。

## Node.js {id="node-js"}

对于以 Node.js 为目标的 Kotlin/JS 项目，插件会自动在主机上下载并安装 Node.js 环境。如果你已安装 Node.js 实例，也可以使用现有的实例。

你可以为每个子项目配置 Node.js 设置，也可以为整个项目统一设置。如果需要适用于整个构建的替代方案，请参阅 [Node.js 工具链](#node-js-toolchain-provisioning)。

### 使用预安装的 Node.js {id="use-pre-installed-node-js"}

如果构建 Kotlin/JS 项目的主机上已经安装了 Node.js，你可以配置 Kotlin Multiplatform Gradle 插件使用该实例，而不是安装其自有的 Node.js 实例。

要使用默认的根项目配置来引入预安装的 Node.js 实例，请将以下几行添加到你的 `build.gradle(.kts)` 文件中：

<tabs group="build-script">
<tab title="Kotlin" group-key="kotlin">

```kotlin
project.plugins.withType<org.jetbrains.kotlin.gradle.targets.js.nodejs.NodeJsPlugin> {
    // 设置为 `true` 以恢复默认行为
    project.the<org.jetbrains.kotlin.gradle.targets.js.nodejs.NodeJsEnvSpec>().download = false
}
```

</tab>
<tab title="Groovy" group-key="groovy">

```groovy
project.plugins.withType(org.jetbrains.kotlin.gradle.targets.js.nodejs.NodeJsPlugin) {
    // 设置为 `true` 以恢复默认行为
    project.extensions.getByType(org.jetbrains.kotlin.gradle.targets.js.nodejs.NodeJsEnvSpec).download = false
}
```

</tab>
</tabs>

作为默认根项目配置的替代方案，你可以使用全新的 Node.js 工具链。

### 配置 Node.js 工具链 {id="node-js-toolchain-provisioning"}
<primary-label ref="experimental-opt-in"/>

Node.js 工具链在整个构建共享的 Gradle build service 中运行。该全新工具链具有以下特性：

* 直接从 [Node.js 官方网站](https://nodejs.org/dist)下载 Node.js 发行版，无需配置 Gradle 仓库。
* 将发行版默认安装在 Kotlin 用户主目录 `~/.kotlin/toolchains/nodejs` 下。每个版本和平台只下载一次发行版。计算机上的所有构建均复用相同的发行版，包括并行运行的构建。
* 仅当任务需要 Node.js 可执行文件时才进行安装配置。

要启用该工具链，请在 `settings.gradle.kts` 文件中应用 `org.jetbrains.kotlin.ecosystem` 设置插件，并显式注册工具链服务。

由于 Node.js 工具链 DSL 属于[实验性功能](components-stability.md#stability-levels-explained)，请使用 `@OptIn(ExperimentalNodeJsToolchainDsl::class)` 显式选用：

```kotlin
import org.jetbrains.kotlin.gradle.ExperimentalNodeJsToolchainDsl

plugins {
    id("org.jetbrains.kotlin.ecosystem") version "%kotlinVersion%"
}

@OptIn(ExperimentalNodeJsToolchainDsl::class)
kotlin {
    toolchainManagement {
        nodeJs {
            toolchainService { } // 启用基于下载的默认服务
        }
    }
}
```

或者，也可以在 `gradle.properties` 文件中使用 `kotlin.js.nodeJsToolchainMode=download` 属性来启用并注册默认的 Node.js 工具链服务。如果两者都进行了配置，DSL 配置优先。

要从自定义镜像下载 Node.js，请配置 `downloadBaseUrl` 属性：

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

要在离线或网络隔离构建中使用主机上已安装的 Node.js 实例，请改选预安装的工具链服务。如果你未设置明确的路径，插件将使用 `PATH` 中的 `node`：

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

工具链配置仅在整个构建范围内可用，因此子项目无法声明冲突的工具链选项。如果你此前通过 `repositoriesMode = PREFER_SETTINGS` 手动声明了 Ivy 仓库作为临时解决方案，现在可以将其移除。

在启用该工具链之前，项目将继续使用[默认的根项目配置](#node-js)。诸如 `version` 和 `download = false` 等 `NodeJsEnvSpec` 设置将继续对 Kotlin/JS 和 Kotlin/Wasm 目标有效。

### 更改 Node.js 版本 {id="change-node-js-version"}

当前默认的 Node.js 版本为 `%defaultNodeJsVersion%`。要为整个构建更改该版本，请在 `gradle.properties` 文件中添加以下属性：

```properties
kotlin.defaultNodeJsVersion=26.2.0
```

该属性同时适用于 [Node.js 工具链](#node-js-toolchain-provisioning)与[默认的根项目配置](#node-js)。

如果你使用默认的根项目配置，且需要为特定子项目指定不同版本，请将以下几行添加到子项目的 `build.gradle(.kts)` 文件中。例如：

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

Node.js 工具链会忽略 `NodeJsEnvSpec.version` 设置。

## Yarn {id="yarn"}

默认情况下，为了在构建时下载并安装声明的依赖项，插件会管理其自有的 [Yarn](https://yarnpkg.com/lang/en/) 软件包管理器实例。它开箱即用，无需额外配置，但你可以对其进行微调，或者使用主机上已安装的 Yarn。

### 其他 Yarn 功能：.yarnrc {id="additional-yarn-features-yarnrc"}

要配置其他 Yarn 功能，请在项目根目录下放置一个 `.yarnrc` 文件。在构建时，该文件会被自动采用。

例如，若要对 npm 软件包使用自定义注册表，请将以下行添加到项目根目录下名为 `.yarnrc` 的文件中：

```text
registry "http://my.registry/api/npm/"
```

要详细了解 `.yarnrc`，请访问 [Yarn 官方文档](https://classic.yarnpkg.com/en/docs/yarnrc/)。

### 使用预安装的 Yarn {id="use-pre-installed-yarn"}

如果构建 Kotlin/JS 项目的主机上已经安装了 Yarn，你可以配置 Kotlin Multiplatform Gradle 插件使用该实例，而不是安装其自有的 Yarn 实例。

要使用预安装的 Yarn 实例，请将以下几行添加到 `build.gradle(.kts)`：

<tabs group="build-script">
<tab title="Kotlin" group-key="kotlin">

```kotlin
rootProject.plugins.withType<org.jetbrains.kotlin.gradle.targets.js.yarn.YarnPlugin> {
    rootProject.the<org.jetbrains.kotlin.gradle.targets.js.yarn.YarnRootEnvSpec>().download = false
    // 设为 "true" 对应默认行为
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

### 通过 kotlin-js-store 进行版本锁定 {id="version-locking-via-kotlin-js-store"}

项目根目录下的 `kotlin-js-store` 目录由 Kotlin Multiplatform Gradle 插件自动生成，用于保存版本锁定所需的 `yarn.lock` 文件。该锁定文件完全由 Yarn 插件管理，并在执行 `kotlinNpmInstall` Gradle 任务期间进行更新。

为了遵循[推荐做法](https://classic.yarnpkg.com/blog/2016/11/24/lockfiles-for-all/)，应将 `kotlin-js-store` 及其内容提交到版本控制系统中。这可确保你的应用程序在所有计算机上都使用完全相同的依赖树进行构建。

如果需要，你可以在 `build.gradle(.kts)` 中更改目录和锁定文件的名称：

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

> 更改锁定文件的名称可能会导致依赖项检查工具无法再识别该文件。
> 
{style="warning"}

要详细了解 `yarn.lock`，请访问 [Yarn 官方文档](https://classic.yarnpkg.com/lang/en/docs/yarn-lock/)。

### 报告 yarn.lock 已更新 {id="reporting-that-yarn-lock-has-been-updated"}

Kotlin/JS 提供了 Gradle 设置，可在 `yarn.lock` 文件更新时通知你。当你希望在 CI 构建过程中 `yarn.lock` 发生静默更改时收到通知，可以使用这些设置：

* `YarnLockMismatchReport`：指定如何报告对 `yarn.lock` 文件的更改。你可以使用以下值之一：
    * `FAIL`：使相应的 Gradle 任务失败。这是默认值。
    * `WARNING`：在警告日志中记录有关更改的信息。
    * `NONE`：禁用报告。
* `reportNewYarnLock`：显式报告新创建的 `yarn.lock` 文件。默认情况下，该选项处于禁用状态：在初次启动时生成新的 `yarn.lock` 文件是常见做法。你可以使用此选项来确保该文件已提交到你的仓库中。
* `yarnLockAutoReplace`：每次运行 Gradle 任务时自动替换 `yarn.lock`。

要使用这些选项，请按如下方式更新 `build.gradle(.kts)`：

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

### 默认使用 --ignore-scripts 安装 npm 依赖项 {id="installing-npm-dependencies-with-ignore-scripts-by-default"}

为了降低执行受感染 npm 软件包中恶意代码的可能性，Kotlin Multiplatform Gradle 插件默认在安装 npm 依赖项期间阻止执行[生命周期脚本](https://docs.npmjs.com/cli/v8/using-npm/scripts#life-cycle-scripts)。

你可以通过在 `build.gradle(.kts)` 中添加以下行来显式启用生命周期脚本的执行：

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

## 分发目标目录 {id="distribution-target-directory"}

默认情况下，Kotlin/JS 项目构建的结果存放在项目根目录下的 `/build/dist/<targetName>/<binaryName>` 目录中。

要为项目分发文件设置其他位置，请在构建脚本的 `browser {}` 块内添加 `distribution {}` 块，并使用 `set()` 方法为 `outputDirectory` 属性赋值。在运行项目构建任务后，Gradle 会将输出 bundle 与项目资源一起保存在此位置。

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

## 模块名称 {id="module-name"}

要调整 JavaScript *模块*的名称（该模块生成在 `build/js/packages/myModuleName` 中），包括相应的 `.js` 和 `.d.ts` 文件，请使用 `outputModuleName` 选项：

```kotlin
kotlin {
    js {
        outputModuleName = "myModuleName"
    }
}
```

请注意，这不会影响 `build/dist` 中的 webpack 输出。

## 自定义 package.json {id="package-json-customization"}

`package.json` 文件保存 JavaScript 软件包的元数据。诸如 npm 之类的流行软件包注册表要求所有发布的软件包都必须包含这样一个文件。它们使用该文件来跟踪和管理软件包的发布。

Kotlin Multiplatform Gradle 插件会在构建期间自动为 Kotlin/JS 项目生成 `package.json`。默认情况下，该文件包含基本数据：名称、版本、许可证、依赖项以及一些其他软件包属性。

除了基本的软件包属性之外，`package.json` 还可以定义 JavaScript 项目的行为方式，例如指定可以运行的脚本。

你可以通过 Gradle DSL 向项目的 `package.json` 添加自定义条目。要向 `package.json` 添加自定义字段，请在 compilations 的 `packageJson` 块中使用 `customField()` 函数：

```kotlin
kotlin {
    js {
        compilations["main"].packageJson {
            customField("hello", mapOf("one" to 1, "two" to 2))
        }
    }
}
```

构建项目时，此代码会将以下代码块添加到 `package.json` 文件中：

```json
"hello": {
    "one": 1,
    "two": 2
}
```

如需详细了解如何为 npm 注册表编写 `package.json` 文件，请参阅 [npm 文档](https://docs.npmjs.com/cli/v12/configuring-npm/package-json)。