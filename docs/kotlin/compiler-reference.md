[//]: # (title: Kotlin 编译器选项)

<show-structure depth="1"/>

Kotlin 的每个版本都包含针对受支持目标的编译器：
JVM、JavaScript 以及针对[受支持平台](native-overview.md#target-platforms)的原生二进制文件。

以下工具会使用这些编译器：
* IDE：当你在 Kotlin 项目中点击 __Compile__ 或 __Run__ 按钮时。
* Gradle：当你在控制台或 IDE 中调用 `gradle build` 时。
* Maven：当你在控制台或 IDE 中调用 `mvn compile` 或 `mvn test-compile` 时。

你也可以按照[使用命令行编译器](command-line.md)教程中所述，从命令行手动运行 Kotlin 编译器。

## 编译器选项 {id="compiler-options"}

Kotlin 编译器提供了许多选项用于定制编译过程。
本页面列出了针对不同目标的编译器选项以及每个选项的说明。

有多种方式可以设置编译器选项及其值（_编译器实参_）：
* 在 IntelliJ IDEA 中，于 **Settings/Preferences** | **Build, Execution, Deployment** | **Compiler** | **Kotlin Compiler** 的 **Additional command line parameters** 文本框中输入编译器实参。
* 如果你使用的是 Gradle，请在 Kotlin 编译任务的 `compilerOptions` 属性中指定编译器实参。详情请参阅 [Gradle 编译器选项](gradle-compiler-options.md#how-to-define-options)。
* 如果你使用的是 Maven，请在 Maven 插件节点的 `<configuration>` 元素中指定编译器实参。详情请参阅 [Maven](maven-kotlin-compiler.md#specify-compiler-options)。
* 如果你运行命令行编译器，可以直接将编译器实参添加到工具调用中，或将它们写入 [argfile](#argfile)。

  例如：

  ```bash
  $ kotlinc hello.kt -include-runtime -d hello.jar
  ```

  > 在 Windows 上，当传入包含分隔符（空格、`=`、`;`、`,`）的编译器实参时，请用双引号（`"`）将其括起。
  > ```
  > $ kotlinc.bat hello.kt -include-runtime -d "My Folder\hello.jar"
  > ```
  {style="note"}

## 编译器选项架构 {id="schema-for-compiler-options"}

所有编译器选项的通用架构以 JAR 构件的形式发布在 [`org.jetbrains.kotlin:kotlin-compiler-arguments-description`](https://central.sonatype.com/artifact/org.jetbrains.kotlin/kotlin-compiler-arguments-description) 下。该构件同时包含了所有编译器选项说明的代码表示形式及其 JSON 等效形式（供非 Kotlin 使用者使用），以及元数据，例如每个选项引入或稳定的版本。

## 通用选项 {id="common-options"}

以下选项对所有 Kotlin 编译器通用。

### -api-version _version_ {id="api-version-version"}

设置 API 版本，以控制代码在运行时可以使用的 Kotlin API。例如，如果你使用带有 `-api-version=2.1` 的 Kotlin 编译器版本 2.4.0，你的代码将保持与 Kotlin 标准库 2.1.0 的兼容性。

设置的 `-api-version` 值不能高于 `-language-version` 的值。

在大多数情况下，API 版本与[语言版本](#language-version-version)应当相同。一种例外情况是：当你为必须运行旧版 Kotlin 标准库的使用者开发库时。在这种情况下，请设置一个较旧的 API 版本，以避免意外使用这些使用者不可用的 API。

有关 API 版本如何影响兼容性的更多信息，请参阅[面向库作者的向后兼容性指南](api-guidelines-backward-compatibility.md#choose-compatible-language-and-api-versions)。

### -help (-h) {id="help-h"}

显示用法信息并退出。仅显示标准选项。
要显示高级选项，请使用 `-X`。

### -kotlin-home _path_ {id="kotlin-home-path"}

指定用于发现运行时库的 Kotlin 编译器的自定义路径。

### -language-version _version_ {id="language-version-version"}

设置语言版本，以控制编译期间可用的 Kotlin 语言功能。

例如，如果你希望在不改变编译器行为的情况下受益于新的编译性能改进，可以使用较新的编译器版本搭配较旧的语言版本。使用较旧的语言版本时，你无法使用较新的语言功能，但也不会看到该版本之后引入的新错误和弃用项。这种方法对于需要保持与旧版 Kotlin 兼容性的库作者特别有用。有关更多信息，请参阅[面向库作者的向后兼容性指南](api-guidelines-backward-compatibility.md#choose-compatible-language-and-api-versions)。

你可以将最新的稳定版 Kotlin 或之前的任意三个版本配置为语言版本。例如，Kotlin 2.5.0 支持 2.2 到 2.5 的语言版本。受支持的最旧版本通常会产生弃用警告。有关更多信息，请参阅[兼容性选项](kotlin-evolution-principles.md#compatibility-options)。

如果使用较旧的语言版本，你也需要使用较旧的 API 版本。有关更多信息，请参阅 [](#api-version-version)。

> 从技术上讲，你可以配置较新的语言版本，以便在即将推出的语言功能稳定之前进行尝试。不过，最好按照各功能的专门说明来单独启用它们。
> 
{style="tip"}

### -opt-in _annotation_ {id="opt-in-annotation"}

通过具有指定完全限定名称的要求注解，启用[需要选择加入](opt-in-requirements.md)的 API 使用。

### -P plugin:pluginId:optionName=value {id="p-plugin-pluginid-optionname-value"}

向 Kotlin 编译器插件传递选项。
核心插件及其选项列在文档的[核心编译器插件](components-stability.md#core-compiler-plugins)部分中。

### -progressive {id="progressive"}

为编译器启用[渐进模式](whatsnew13.md#progressive-mode)。

在渐进模式下，对不稳定代码的弃用和错误修复会立即生效，而无需经历平滑迁移周期。在渐进模式下编写的代码具有向后兼容性；但是，在非渐进模式下编写的代码在渐进模式下可能会导致编译错误。

### -script {id="script"}

评估 Kotlin 脚本文件。使用此选项调用时，编译器将执行给定实参中的第一个 Kotlin 脚本（`*.kts`）文件。

### -verbose {id="verbose"}

启用详细日志输出，其中包括编译过程的详细信息。

### -version {id="version"}

显示编译器版本。

### -X {id="x"}

<primary-label ref="experimental-general"/>

显示有关高级选项的信息并退出。这些选项目前不稳定：其名称和行为可能会在不另行通知的情况下发生更改。

### Kotlin 契约选项 {id="kotlin-contract-options"}
<primary-label ref="experimental-general"/>

以下选项用于启用实验性 Kotlin 契约功能。

#### -Xallow-contracts-on-more-functions {id="xallow-contracts-on-more-functions"}

在更多声明中启用契约，包括属性访问器、特定运算符函数以及泛型类型上的类型断言。

#### -Xallow-condition-implies-returns-contracts {id="xallow-condition-implies-returns-contracts"}

允许在契约中使用 `returnsNotNull()` 函数，以假定指定条件下返回非 null 值。

#### -Xallow-holdsin-contract {id="xallow-holdsin-contract"}

允许在契约中使用 `holdsIn` 关键字，以假定 lambda 内部的布尔条件为 `true`。

### -Xallow-pre-17-runtime-jdk {id="xallow-pre-17-runtime-jdk"}
<primary-label ref="experimental-general"/>

抑制在低于 17 的 JDK 版本上运行时编译器报告的错误。升级到 JDK 17 期间可临时使用此选项。在 Kotlin 2.5.20 中强制要求 JDK 17 时，该选项将被移除。

### -Xallow-reified-type-in-catch {id="xallow-reified-type-in-catch"}
<primary-label ref="experimental-general"/>

启用对 `inline` 函数的 `catch` 子句中具体化（reified）`Throwable` 类型形参的支持。

### -Xcollection-literals {id="xcollection-literals"}
<primary-label ref="experimental-general"/>

启用对方括号语法 `[]` 的[集合文字](whatsnew24.md#support-for-collection-literals)支持。

### -Xcompiler-plugin-order={plugin.before>plugin.after} {id="xcompiler-plugin-order-plugin-before-plugin-after"}
<primary-label ref="experimental-general"/>

配置编译器插件的运行顺序。编译器会先运行 `plugin.before`，然后再运行 `plugin.after`：

你可以为三个或更多插件定义多个排序规则。例如：

```bash
kotlinc -Xcompiler-plugin-order=plugin.first>plugin.middle
kotlinc -Xcompiler-plugin-order=plugin.middle>plugin.last
```

这会产生以下运行顺序：

1. `plugin.first`
2. `plugin.middle`
3. `plugin.last`

如果某个编译器插件不存在，则忽略对应的规则。

你可以通过插件 ID 配置以下插件：

| 编译器插件                   | 插件 ID                                      |
|-----------------------------|--------------------------------------------|
| `all-open`, `kotlin-spring` | `org.jetbrains.kotlin.allopen`             |
| AtomicFU                    | `org.jetbrains.kotlinx.atomicfu`           |
| Compose                     | `androidx.compose.compiler.plugins.kotlin` |
| `js-plain-objects`          | `org.jetbrains.kotlinx.jspo`               |
| `jvm-abi-gen`               | `org.jetbrains.kotlin.jvm.abi`             |
| kapt                        | `org.jetbrains.kotlin.kapt3`               |
| Lombok                      | `org.jetbrains.kotlin.lombok`              |
| `no-arg`, `kotlin-jpa`      | `org.jetbrains.kotlin.noarg`               |
| Parcelize                   | `org.jetbrains.kotlin.parcelize`           |
| Power-assert                | `org.jetbrains.kotlin.powerassert`         |
| SAM with receiver           | `org.jetbrains.kotlin.samWithReceiver`     |
| Serialization               | `org.jetbrains.kotlinx.serialization`      |

此运行顺序仅控制编译器插件的后端，而不控制前端。

### -Xcompanion-blocks {id="xcompanion-blocks"}
<primary-label ref="experimental-opt-in"/>

启用[伴生块](whatsnew25.md#companion-extensions-and-blocks)，允许你在不声明伴生对象的情况下，声明可通过类型名称访问的函数与属性。

### -Xcompanion-blocks-and-extensions {id="xcompanion-blocks-and-extensions"}
<primary-label ref="experimental-opt-in"/>

启用[伴生扩展与伴生块](whatsnew25.md#companion-extensions-and-blocks)，允许你在不声明伴生对象的情况下，声明可通过类型名称访问的函数、属性与扩展。

### -Xdata-flow-based-exhaustiveness {id="xdata-flow-based-exhaustiveness"}
<primary-label ref="experimental-general"/>

为 `when` 表达式启用基于数据流的穷举性检查。

### -Xexplicit-context-arguments {id="xexplicit-context-arguments"}
<primary-label ref="experimental-general"/>

为上下文形参启用显式[上下文实参](context-parameters.md#pass-context-arguments-explicitly)。

这允许你通过在调用站点传递上下文实参来解决重载二义性。

### -Xfull-value-classes {id="xfull-value-classes"}
<primary-label ref="experimental-general"/>

启用对完整值类的支持，包括具有多个属性的类型、抽象值类以及值对象。

有关更多信息，请参阅[完整值类](whatsnew25.md#full-value-classes)。

### -Xklib-ir-inliner {id="xklib-ir-inliner"}
<primary-label ref="experimental-general"/>

配置是否为 Kotlin/Native、Kotlin/JS 和 Kotlin/Wasm 启用[模块内内联](whatsnew24.md#consistent-intra-module-function-inlining-during-klib-compilation)。默认处于启用状态。

该选项支持以下模式：

* `disabled`：为 Kotlin/Native、Kotlin/JS 和 Kotlin/Wasm 禁用模块内内联。
* `full`：启用跨模块内联。

### -Xname-based-destructuring {id="xname-based-destructuring"}
<primary-label ref="experimental-opt-in"/>

配置编译器对带圆括号的简短形式[析构声明](destructuring-declarations.md)使用基于位置的析构还是基于名称的析构。

该选项支持以下模式：

* `only-syntax`：对带圆括号的简短声明使用基于位置的析构（默认）。
* `name-mismatch`：对带圆括号的简短声明使用基于位置的析构，并在数据类使用的变量名与其属性名不匹配时报告警告。
* `complete`：对带圆括号的简短声明使用基于名称的析构。

默认的 `only-syntax` 模式启用了显式形式的基于名称的析构，该模式为[稳定版](components-stability.md#stability-levels-explained)。`name-mismatch` 和 `complete` 模式为[实验性](components-stability.md#stability-levels-explained)功能，需要选择加入。

### -Xphases-to-dump-before {id="xphases-to-dump-before"}
<primary-label ref="experimental-general"/>

设置为 `ExternalPackageParentPatcherLowering`，以便在 IR Lowering 编译阶段之后创建转储文件。使用 [`-Xdump-directory`](#xdump-directory) 编译器选项配置 Kotlin/JVM 的输出目录。

### -Xreturn-value-checker {id="xreturn-value-checker"}

配置编译器如何[报告被忽略的结果](unused-return-value-checker.md)：

* `check`：启用检查器，并对被标记函数中被忽略的结果报告警告（默认）。
* `full`：启用检查器，将项目中的所有函数均视为已标记，并对被忽略的结果报告警告。
* `disable`：禁用未使用的返回值检查器。

### -Xstrict-equality-for-structural-classes {id="xstrict-equality-for-structural-classes"}
<primary-label ref="experimental-opt-in"/>

为结构类启用严格相等性检查，根据操作数的已知类型报告始终返回 `false`（对于 `==`）或 `true`（对于 `!=`）的比较。

### 警告管理 {id="warning-management"}

#### -nowarn {id="nowarn"}

在编译期间抑制所有警告。

#### -Werror {id="werror"}

将所有警告视为编译错误。

#### -Wextra {id="wextra"}

启用[额外的声明、表达式和类型编译器检查](whatsnew21.md#extra-compiler-checks)，若成立则发出警告。

#### -Xrender-internal-diagnostic-names {id="xrender-internal-diagnostic-names"}
<primary-label ref="experimental-general"/>

在警告旁输出内部诊断名称。这有助于识别为 `-Xwarning-level` 选项配置的 `DIAGNOSTIC_NAME`。

#### -Xwarning-level {id="xwarning-level"}
<primary-label ref="experimental-general"/>

配置特定编译器警告的严重级别：

```bash
kotlinc -Xwarning-level=DIAGNOSTIC_NAME:(error|warning|disabled)
```

* `error`：仅将指定的警告提升为错误。
* `warning`：为指定的诊断发出警告，默认启用。
* `disabled`：仅在模块范围内抑制指定的警告。

你可以通过将模块级规则与特定规则相结合，来调整项目中的警告报告：

| 命令                                               | 说明                                                        |
|----------------------------------------------------|-------------------------------------------------------------|
| `-nowarn -Xwarning-level=DIAGNOSTIC_NAME:warning`  | 抑制除指定警告之外的所有警告。                              |
| `-Werror -Xwarning-level=DIAGNOSTIC_NAME:warning`  | 将除指定警告之外的所有警告提升为错误。                      |
| `-Wextra -Xwarning-level=DIAGNOSTIC_NAME:disabled` | 启用除指定检查之外的所有额外检查。                          |

如果你有许多要从通用规则中排除的警告，可以使用 [`@argfile`](#argfile) 将它们列在单独的文件中。

你可以使用 [`-Xrender-internal-diagnostic-names`](#xrender-internal-diagnostic-names) 来查明 `DIAGNOSTIC_NAME`。

### @argfile {id="argfile"}

从给定文件中读取编译器选项。该文件可以包含带有值的编译器选项以及源文件路径。选项和路径之间应用空格分隔。例如：

```
-include-runtime -d hello.jar hello.kt
```

若要传递包含空格的值，请用单引号（**'**）或双引号（**"**）将其括起。如果值中包含引号，请使用反斜杠（**\\**）进行转义。

```
-include-runtime -d 'My folder'
```

你还可以传递多个参数文件，例如将编译器选项与源文件分开。

```bash
$ kotlinc @compiler.options @classes
```

如果文件所在位置不同于当前目录，请使用相对路径。

```bash
$ kotlinc @options/compiler.options hello.kt
```

## Kotlin/JVM 编译器选项 {id="kotlin-jvm-compiler-options"}

用于 JVM 的 Kotlin 编译器将 Kotlin 源文件编译为 Java 类文件。
用于 Kotlin 到 JVM 编译的命令行工具有 `kotlinc` 和 `kotlinc-jvm`。
你还可以使用它们来执行 Kotlin 脚本文件。

除[通用选项](#common-options)外，Kotlin/JVM 编译器还具有以下列出的选项。

### -classpath _path_ (-cp _path_) {id="classpath-path-cp-path"}

在指定的路径中搜索类文件。使用系统路径分隔符（Windows 上为 **;**，macOS/Linux 上为 **:**）分隔类路径的各元素。
类路径可以包含文件与目录路径、ZIP 或 JAR 文件。

### -d _path_ {id="d-path"}

将生成的类文件放置在指定位置。该位置可以是目录、ZIP 或 JAR 文件。

### -include-runtime {id="include-runtime"}

将 Kotlin 运行时包含在生成的 JAR 文件中。这使得生成的归档文件可以在任何启用了 Java 的环境中运行。

### -jdk-home _path_ {id="jdk-home-path"}

如果与默认的 `JAVA_HOME` 不同，则使用自定义 JDK 主目录包含到类路径中。

### -Xjdk-release=version {id="xjdk-release-version"}

<primary-label ref="experimental-general"/>

指定生成的 JVM 字节码的目标版本。将类路径中 JDK 的 API 限制为指定的 Java 版本。
会自动设置 [`-jvm-target version`](#jvm-target-version)。
可选值为 `1.8`、`9`、`10`、……、`28`。

> 此选项[不能保证](https://youtrack.jetbrains.com/issue/KT-29974)对每个 JDK 发行版都有效。
>
{style="note"}

### -jvm-default _mode_ {id="jvm-default-mode"}

控制如何将接口中声明的函数编译为 JVM 上的默认方法。

| 模式               | 说明                                                                                              |
|--------------------|---------------------------------------------------------------------------------------------------|
| `enable`           | 在接口中生成默认实现，并在子类和 `DefaultImpls` 类中包含桥接函数。（默认）                        |
| `no-compatibility` | 仅在接口中生成默认实现，跳过兼容性桥接与 `DefaultImpls` 类。                                       |
| `disable`          | 仅生成兼容性桥接与 `DefaultImpls` 类，跳过默认方法。                                               |

### -jvm-target _version_ {id="jvm-target-version"}

指定生成的 JVM 字节码的目标版本。可选值为 `1.8`、`9`、`10`、……、`28`。
默认值为 `%defaultJvmTargetVersion%`。

### -java-parameters {id="java-parameters"}

为方法形参生成用于 Java 1.8 反射的元数据。

### -module-name _name_ (JVM) {id="module-name-name-jvm"}

为生成的 `.kotlin_module` 文件设置自定义名称。
  
### -no-jdk {id="no-jdk"}

不要自动将 Java 运行时包含在类路径中。

### -no-reflect {id="no-reflect"}

不要自动将 Kotlin 反射（`kotlin-reflect.jar`）包含在类路径中。

### -no-stdlib (JVM) {id="no-stdlib-jvm"}

不要自动将 Kotlin/JVM 标准库（`kotlin-stdlib.jar`）与 Kotlin 反射（`kotlin-reflect.jar`）包含在类路径中。
  
### -script-templates _classnames[,]_ {id="script-templates-classnames"}

脚本定义模板类。使用完全限定类名并用逗号（**,**）分隔。

### -Xadd-modules=module[,] {id="xadd-modules-module"}
<primary-label ref="experimental-general"/>

指定除初始模块外要解析的根模块。设置 `ALL-MODULE-PATH` 值以解析模块路径上的所有模块。用逗号（**,**）分隔多个模块。

例如，要解析 incubator 模块：

```bash
kotlinc -Xadd-modules=jdk.incubator.vector
```

### -Xdump-directory {id="xdump-directory"}
<primary-label ref="experimental-general"/>

为 [`-Xphases-to-dump-before`](#xphases-to-dump-before) 编译器选项配置转储文件目录。

### -Xjvm-expose-boxed {id="xjvm-expose-boxed"}
<primary-label ref="experimental-general"/>

生成模块中所有内联值类的装箱版本，以及使用它们的函数的装箱变体，使两者均可从 Java 中访问。有关更多信息，请参阅从 Java 调用 Kotlin 指南中的[内联值类](java-to-kotlin-interop.md#inline-value-classes)。

### -Xnullability-annotations {id="xnullability-annotations"}
<primary-label ref="experimental-general"/>

配置 Kotlin 编译器如何解释来自特定 Java 包的为 null 性注解。

有关受支持注解与配置选项的完整列表，请参阅[为 null 性注解](java-interop.md#nullability-annotations)。

## Kotlin/JS 编译器选项 {id="kotlin-js-compiler-options"}

用于 JS 的 Kotlin 编译器将 Kotlin 源文件编译为 JavaScript 代码。
用于 Kotlin 到 JS 编译的命令行工具为 `kotlinc-js`。

除[通用选项](#common-options)外，Kotlin/JS 编译器还具有以下列出的选项。

### -libraries _path_ {id="libraries-path"}

包含 `.meta.js` 与 `.kjsm` 文件的 Kotlin 库的路径，用系统路径分隔符分隔。

### -main _{call|noCall}_ {id="main-call-nocall"}

定义在执行时是否应调用 `main` 函数。

### -meta-info {id="meta-info"}

生成包含元数据的 `.meta.js` 与 `.kjsm` 文件。创建 JS 库时使用此选项。

### -module-kind {umd|commonjs|amd|plain} {id="module-kind-umd-commonjs-amd-plain"}

编译器生成的 JS 模块类型：

- `umd` - 通用模块定义（[Universal Module Definition](https://github.com/umdjs/umd)）模块
- `commonjs` - [CommonJS](http://www.commonjs.org/) 模块
- `amd` - 异步模块定义（[Asynchronous Module Definition](https://en.wikipedia.org/wiki/Asynchronous_module_definition)）模块
- `plain` - 普通 JS 模块
    
要详细了解不同类型的 JS 模块及其区别，请参阅[本文](https://www.davidbcalhoun.com/2014/what-is-amd-commonjs-and-umd/)。

### -no-stdlib (JS) {id="no-stdlib-js"}

不要自动将默认的 Kotlin/JS 标准库包含在编译依赖项中。

### -output _filepath_ {id="output-filepath"}

设置编译结果的目标文件。该值必须是包含文件名的 `.js` 文件路径。

### -output-postfix _filepath_ {id="output-postfix-filepath"}

将指定文件的内容添加到输出文件的末尾。

### -output-prefix _filepath_ {id="output-prefix-filepath"}

将指定文件的内容添加到输出文件的开头。

### -source-map {id="source-map"}

生成源代码映射。

### -source-map-base-dirs _path_ {id="source-map-base-dirs-path"}

使用指定的路径作为基准目录。基准目录用于计算源代码映射中的相对路径。

### -source-map-embed-sources _{always|never|inlining}_ {id="source-map-embed-sources-always-never-inlining"}

将源文件嵌入到源代码映射中。

### -source-map-names-policy _{simple-names|fully-qualified-names|no}_ {id="source-map-names-policy-simple-names-fully-qualified-names-no"}

将你在 Kotlin 代码中声明的变量名和函数名添加到源代码映射中。

| 设置                    | 说明                                                          | 输出示例                          |
|-------------------------|---------------------------------------------------------------|-----------------------------------|
| `simple-names`          | 添加变量名与简单函数名。（默认）                              | `main`                            |
| `fully-qualified-names` | 添加变量名与完全限定函数名。                                  | `com.example.kjs.playground.main` |
| `no`                    | 不添加任何变量名或函数名。                                    | 不适用                            |

### -source-map-prefix {id="source-map-prefix"}

为源代码映射中的路径添加指定前缀。

### -target {es5|es2015|es2020} {id="target-es5-es2015-es2020"}

针对指定的 ECMA 版本生成 JS 文件。

### -Xenable-implementing-interfaces-from-typescript {id="xenable-implementing-interfaces-from-typescript"}
<primary-label ref="experimental-general"/>

允许从 JavaScript/TypeScript [实现导出的 Kotlin 接口](whatsnew2320.md#implementing-kotlin-interfaces-from-javascript-typescript)（带有 `@JsExport` 注解）。

### -Xdts-use-unknown-instead-any {id="xdts-use-unknown-instead-any"}
<primary-label ref="experimental-general"/>

为 `dynamic`、`Any` 以及隐式导出的类型在 `.d.ts` 声明文件中启用 [TypeScript `unknown` 类型的生成](whatsnew25.md#export-types-as-typescript-unknown)。

### -Xes-long-as-bigint {id="xes-long-as-bigint"}

在编译为新式 JavaScript（ES2020）时，启用对使用 JavaScript `BigInt` 类型表示 Kotlin `Long` 值的支持。该选项仅对 `es5` 和 `es2015` 目标是必需的。`es2020` 目标默认启用此选项。

### -Xexport-kdoc {id="xexport-kdoc"}
<primary-label ref="experimental-general"/>

允许将导出的 Kotlin 声明中的 [KDoc 注释复制](whatsnew25.md#export-of-kdoc-comments-to-typescript-declaration-files)到生成的 `.d.ts` 声明文件中。

### -Xinteger-division-check {id="xinteger-division-check"}
<primary-label ref="experimental-general"/>

启用[整数除以零的运行时检查](whatsnew25.md#check-for-integer-division-by-zero)。该操作会抛出 `ArithmeticException` 错误，而不是静默返回 `0`。

该检查会向每次整数除法添加一次比较，因此会带来轻微的运行时开销。

### -Xsuspend-lambda-exporting {id="xsuspend-lambda-exporting"}
<primary-label ref="experimental-general"/>

允许将 `@JsExport` 声明中声明的[挂起 lambda 表达式导出](js-to-kotlin-interop.md#export-suspending-lambdas)为 JavaScript `async` 函数。

## Kotlin/Native 编译器选项 {id="kotlin-native-compiler-options"}

Kotlin/Native 编译器将 Kotlin 源文件编译为针对[受支持平台](native-overview.md#target-platforms)的原生二进制文件。
用于 Kotlin/Native 编译的命令行工具为 `kotlinc-native`。

除[通用选项](#common-options)外，Kotlin/Native 编译器还具有以下列出的选项。

### -enable-assertions (-ea) {id="enable-assertions-ea"}

在生成的代码中启用运行时断言。

### -entry _name_ (-e _name_) {id="entry-name-e-name"}

指定限定的入口点名称。

### -g {id="g"}

启用发出调试信息。此选项会降低优化级别，不应与 [`-opt`](#opt) 选项一起使用。
    
### -generate-test-runner (-tr) {id="generate-test-runner-tr"}

生成一个用于运行项目中单元测试的应用程序。

### -generate-no-exit-test-runner (-trn) {id="generate-no-exit-test-runner-trn"}

生成一个用于运行单元测试且不显式退出进程的应用程序。

### -include-binary _path_ (-ib _path_) {id="include-binary-path-ib-path"}

将外部二进制文件打包在生成的 klib 文件中。

### -library _path_ (-l _path_) {id="library-path-l-path"}

与库链接。要了解在 Kotlin/Native 项目中使用库的信息，请参阅 [Kotlin/Native 库](native-libraries.md)。

### -library-version _version_ (-lv _version_) {id="library-version-version-lv-version"}

设置库版本。

### -linker-option {id="linker-option"}

在构建二进制文件期间向链接器传递实参。这可用于链接到某些原生库。

### -linker-options _args_ {id="linker-options-args"}

在构建二进制文件期间向链接器传递多个实参。用空格分隔实参。
    
### -list-targets {id="list-targets"}

列出可用的硬件目标。

### -manifest _path_ {id="manifest-path"}

提供清单附加（addend）文件。

### -module-name _name_ (Native) {id="module-name-name-native"}

指定编译模块的名称。
此选项还可用于为导出到 Objective-C 的声明指定名称前缀：
[如何为我的 Kotlin 框架指定自定义 Objective-C 前缀/名称？](native-faq.md#how-do-i-specify-a-custom-objective-c-prefix-name-for-my-kotlin-framework)

### -native-library _path_ (-nl _path_) {id="native-library-path-nl-path"}

包含原生位码（bitcode）库。

### -no-default-libs {id="no-default-libs"}

禁用将用户代码与随编译器分发的预构建[平台库](native-platform-libs.md)进行链接。

### -nomain {id="nomain"}

假定 `main` 入口点由外部库提供。

### -nopack {id="nopack"}

不要将库打包为 klib 文件。

### -nostdlib {id="nostdlib"}

不要与标准库链接。

### -opt {id="opt"}

启用编译优化并生成具有更佳运行时性能的二进制文件。不建议与会降低优化级别的 [`-g`](#g) 选项一起使用。

### -output _name_ (-o _name_) {id="output-name-o-name"}

设置输出文件的名称。

### -produce _output_ (-p _output_) {id="produce-output-p-output"}

指定输出文件类型：

- `program`
- `static`
- `dynamic`
- `framework`
- `library`
- `bitcode`

### -repo _path_ (-r _path_) {id="repo-path-r-path"}

库搜索路径。有关更多信息，请参阅[库搜索序列](native-libraries.md#library-search-sequence)。

### -target _target_ {id="target-target"}

设置硬件目标。要查看可用目标的列表，请使用 [`-list-targets`](#list-targets) 选项。

### -Xccall-mode {id="xccall-mode"}
<primary-label ref="experimental-general"/>

为通过 cinterop 导入的 C 或 Objective-C 库启用[新的互操作模式](whatsnew2320.md#new-interoperability-mode-for-c-or-objective-c-libraries)。

### -Xoverride-konan-properties=min.version.* {id="xoverride-konan-properties-min-version"}
<primary-label ref="experimental-general"/>

配置低于 Kotlin 默认值的 Apple 目标最低受支持版本。例如：

```bash
kotlinc -Xoverride-konan-properties=minVersion.ios=14.0
kotlinc -Xoverride-konan-properties=minVersion.macos=11.0
kotlinc -Xoverride-konan-properties=minVersion.tvos=14.0
kotlinc -Xoverride-konan-properties=minVersion.watchos=7.0
```