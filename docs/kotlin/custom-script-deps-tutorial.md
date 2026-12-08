[//]: # (title: Kotlin 自定义脚本编写入门 – 教程)

> Kotlin 自定义脚本编写处于[实验性阶段](components-stability.md)。它可能随时被废弃或更改。
> 请仅出于评估目的使用它。欢迎在 [YouTrack](https://kotl.in/issue) 上向我们提供反馈。
>
{style="warning"}

_Kotlin 脚本编写 (Kotlin scripting)_ 是一项无需事先编译或打包为可执行文件即可将 Kotlin 代码作为脚本执行的技术。

如需通过示例了解 Kotlin 脚本编写的概况，请观看 Rodrigo Oliveira 在 KotlinConf'19 上的演讲 [Implementing the Gradle Kotlin DSL](https://youtu.be/OEFwnWxoazI?si=HdYnHvoN_gKC71xO/)。

在本教程中，你将创建一个能够执行包含 Maven 依赖项的任意 Kotlin 代码的 Kotlin 脚本编写项目。
你将能够执行如下脚本：

```kotlin
@file:Repository("https://repo1.maven.org/maven2/")
@file:DependsOn("org.jetbrains.kotlinx:kotlinx-html-jvm:%kotlinxHtmlVersion%")

import kotlinx.html.*
import kotlinx.html.stream.*
import kotlinx.html.attributes.*

val addressee = "World"

print(
    createHTML().html {
        body {
            h1 { +"Hello, $addressee!" }
        }
    }
)
```

在执行期间，指定的 Maven 依赖项（本例中为 `kotlinx-html-jvm`）将从指定的 Maven 仓库或本地缓存中解析，并供脚本的其余部分使用。

## 项目结构 {id="project-structure"}

一个最简的 Kotlin 自定义脚本编写项目包含两个部分：

* _脚本定义 (Script definition)_ – 一组形参和配置，用于定义应如何识别、处理、编译和执行该脚本类型。
* _脚本宿主 (Scripting host)_ – 处理脚本编译与执行的应用程序或组件——即实际运行该类型脚本的程序。

考虑到这些，最好将项目拆分为两个模块。

## 准备工作 {id="before-you-start"}

下载并安装最新版本的 [IntelliJ IDEA](https://www.jetbrains.com/idea/download/)。

## 创建项目 {id="create-a-project"}

1. 在 IntelliJ IDEA 中，选择 **File** | **New** | **Project**。
2. 在左侧面板中，选择 **New Project**。
3. 为新项目命名，并在必要时更改其位置。

   > 勾选 **Create Git repository** 复选框以将新项目置于版本控制之下。你也可以在以后的任意时间执行此操作。
   >
   {style="tip"}

4. 在 **Language** 列表中，选择 **Kotlin**。
5. 选择 **Gradle** 构建系统。
6. 在 **JDK** 列表中，选择要在项目中使用的 [JDK](https://www.oracle.com/java/technologies/downloads/)。
   * 如果计算机上已安装该 JDK 但尚未在 IDE 中定义，请选择 **Add JDK** 并指定 JDK 主目录的路径。
   * 如果计算机上没有所需的 JDK，请选择 **Download JDK**。

7. 为 **Gradle DSL** 选择 Kotlin 或 Gradle 语言。
8. 点击 **Create**。

![创建自定义 Kotlin 脚本编写的根项目](script-deps-create-root-project.png){width=700}

## 添加脚本模块 {id="add-scripting-modules"}

现在你拥有了一个空的 Kotlin/JVM Gradle 项目。接下来添加所需的模块：脚本定义和脚本宿主：

1. 在 IntelliJ IDEA 中，选择 **File | New | Module**。
2. 在左侧面板中，选择 **New Module**。该模块将作为脚本定义。
3. 为新模块命名，并在必要时更改其位置。
4. 在 **Language** 列表中，选择 **Java**。
5. 如果希望使用 Kotlin 编写构建脚本，请选择 **Gradle** 构建系统并将 **Gradle DSL** 设置为 Kotlin。
6. 选择根模块作为该模块的父模块。
7. 点击 **Create**。

   ![创建脚本定义模块](script-deps-module-definition.png){width=700}

8. 在该模块的 `build.gradle(.kts)` 文件中，移除 Kotlin Gradle 插件的 `version`。根项目的构建脚本中已经包含了该版本。

9. 再次重复前面的步骤，为脚本宿主创建一个模块。

该项目应具有以下结构：

![自定义脚本编写项目结构](script-deps-project-structure.png){width=300}

你可以在 [kotlin-script-examples GitHub 仓库](https://github.com/Kotlin/kotlin-script-examples/tree/master/jvm/basic/jvm-maven-deps)中找到此类项目的示例以及更多 Kotlin 脚本编写示例。

## 创建脚本定义 {id="create-a-script-definition"}

首先，定义脚本类型：开发者可以在此类脚本中编写什么内容，以及它将如何被处理。
在本教程中，这包括在脚本中支持 `@Repository` 和 `@DependsOn` 注解。

1. 在脚本定义模块中，在 `build.gradle(.kts)` 的 `dependencies` 块中添加对 Kotlin 脚本组件的依赖项。这些依赖项提供了脚本定义所需的 API：

   <tabs group="build-script">
   <tab title="Kotlin" group-key="kotlin">

   ```kotlin
   dependencies {
       implementation("org.jetbrains.kotlin:kotlin-scripting-common")
       implementation("org.jetbrains.kotlin:kotlin-scripting-jvm")
       implementation("org.jetbrains.kotlin:kotlin-scripting-dependencies")
       implementation("org.jetbrains.kotlin:kotlin-scripting-dependencies-maven")
       // 此特定定义需要协程依赖项
       implementation("org.jetbrains.kotlinx:kotlinx-coroutines-core:%coroutinesVersion%") 
   }
   ```

   </tab>
   <tab title="Groovy" group-key="groovy">

   ```groovy
   dependencies {
       implementation 'org.jetbrains.kotlin:kotlin-scripting-common'
       implementation 'org.jetbrains.kotlin:kotlin-scripting-jvm'
       implementation 'org.jetbrains.kotlin:kotlin-scripting-dependencies'
       implementation 'org.jetbrains.kotlin:kotlin-scripting-dependencies-maven'
       // 此特定定义需要协程依赖项
       implementation 'org.jetbrains.kotlinx:kotlinx-coroutines-core:%coroutinesVersion%'
   }
   ```

   </tab>
   </tabs>

2. 在模块中创建 `src/main/kotlin/` 目录，并添加一个 Kotlin 源文件，例如 `scriptDef.kt`。

3. 在 `scriptDef.kt` 中创建一个类。它将作为此类脚本的超类，因此请将其声明为 `abstract` 或 `open`。

    ```kotlin
    // 该类型脚本的 abstract（或 open）超类
    abstract class ScriptWithMavenDeps
    ```

   此类稍后还将用作脚本定义的引用。

4. 要使该类成为脚本定义，请使用 `@KotlinScript` 注解对其进行标记。向该注解传递两个形参：
   * `fileExtension` – 以 `.kts` 结尾的字符串，用于定义此类脚本的文件扩展名。
   * `compilationConfiguration` – 继承自 `ScriptCompilationConfiguration` 的 Kotlin 类，用于定义该脚本定义的编译细节。你将在下一步中创建它。

   ```kotlin
    // @KotlinScript 注解标记脚本定义类
    @KotlinScript(
        // 脚本类型的文件扩展名
        fileExtension = "scriptwithdeps.kts",
        // 脚本类型的编译配置
        compilationConfiguration = ScriptWithMavenDepsConfiguration::class
    )
    abstract class ScriptWithMavenDeps

    object ScriptWithMavenDepsConfiguration: ScriptCompilationConfiguration()
   ```
   
   > 在本教程中，我们仅提供可运行的代码，而不详细解释 Kotlin 脚本编写 API。
   > 你可以在 [GitHub](https://github.com/Kotlin/kotlin-script-examples/blob/master/jvm/basic/jvm-maven-deps/script/src/main/kotlin/org/jetbrains/kotlin/script/examples/jvm/resolve/maven/scriptDef.kt) 上找到带有详细说明的相同代码。
   > 
   {style="note"}

5. 按照如下所示定义脚本编译配置。

   ```kotlin
    object ScriptWithMavenDepsConfiguration : ScriptCompilationConfiguration(
        {
            // 该类型所有脚本的隐式导入
            defaultImports(DependsOn::class, Repository::class)
            jvm {
                // 从上下文类加载器中提取整个类路径并将其用作依赖项
                dependenciesFromCurrentContext(wholeClasspath = true) 
            }
            // 回调
            refineConfiguration {
                // 使用提供的处理程序处理指定的注解
                onAnnotations(DependsOn::class, Repository::class, handler = ::configureMavenDepsOnAnnotations)
            }
        }
    )
   ```

   `configureMavenDepsOnAnnotations` 函数如下所示：

   ```kotlin
    // 动态重新配置编译的处理程序
    fun configureMavenDepsOnAnnotations(context: ScriptConfigurationRefinementContext): ResultWithDiagnostics<ScriptCompilationConfiguration> {
        val annotations = context.collectedData?.get(ScriptCollectedData.collectedAnnotations)?.takeIf { it.isNotEmpty() }
            ?: return context.compilationConfiguration.asSuccess()
        return runBlocking {
            resolver.resolveFromScriptSourceAnnotations(annotations)
        }.onSuccess {
            context.compilationConfiguration.with { 
                dependencies.append(JvmDependency(it))
            }.asSuccess()
        }
    }
    
    private val resolver = CompoundDependenciesResolver(FileSystemDependenciesResolver(), MavenDependenciesResolver())
   ```

   你可以在[此处](https://github.com/Kotlin/kotlin-script-examples/blob/master/jvm/basic/jvm-maven-deps/script/src/main/kotlin/org/jetbrains/kotlin/script/examples/jvm/resolve/maven/scriptDef.kt)找到完整代码。

## 创建脚本宿主 {id="create-a-scripting-host"}

下一步是创建脚本宿主——负责处理脚本执行的组件。

1. 在脚本宿主模块中，在 `build.gradle(.kts)` 的 `dependencies` 块中添加依赖项：
   * 提供脚本宿主所需 API 的 Kotlin 脚本组件
   * 先前创建的脚本定义模块

   <tabs group="build-script">
   <tab title="Kotlin" group-key="kotlin">

   ```kotlin
   dependencies {
       implementation("org.jetbrains.kotlin:kotlin-scripting-common")
       implementation("org.jetbrains.kotlin:kotlin-scripting-jvm")
       implementation("org.jetbrains.kotlin:kotlin-scripting-jvm-host")
       implementation(project(":script-definition")) // 脚本定义模块
   }
   ```

   </tab>
   <tab title="Groovy" group-key="groovy">

   ```groovy
   dependencies {
       implementation 'org.jetbrains.kotlin:kotlin-scripting-common'
       implementation 'org.jetbrains.kotlin:kotlin-scripting-jvm'
       implementation 'org.jetbrains.kotlin:kotlin-scripting-jvm-host'
       implementation project(':script-definition') // 脚本定义模块
   }
   ```

   </tab>
   </tabs>

2. 在模块中创建 `src/main/kotlin/` 目录，并添加一个 Kotlin 源文件，例如 `host.kt`。

3. 为应用程序定义 `main` 函数。在其函数体中，检查是否包含一个实参（脚本文件的路径），并执行该脚本。你将在下一步的单独函数 `evalFile` 中定义脚本执行逻辑。
   目前先将其声明为空。

   `main` 可以如下所示：

   ```kotlin
    fun main(vararg args: String) {
        if (args.size != 1) {
            println("usage: <app> <script file>")
        } else {
            val scriptFile = File(args[0])
            println("Executing script $scriptFile")
            evalFile(scriptFile)
        }
    }
   ```

4. 定义脚本求值函数。在此处你将使用脚本定义。通过以脚本定义类作为类型形参调用 `createJvmCompilationConfigurationFromTemplate` 来获取该配置。然后调用 `BasicJvmScriptingHost().eval`，向其传递脚本代码及其编译配置。`eval` 会返回一个 `ResultWithDiagnostics` 实例，因此将其设置为函数的返回值类型。

   ```kotlin
    fun evalFile(scriptFile: File): ResultWithDiagnostics<EvaluationResult> {
        val compilationConfiguration = createJvmCompilationConfigurationFromTemplate<ScriptWithMavenDeps>()
        return BasicJvmScriptingHost().eval(scriptFile.toScriptSource(), compilationConfiguration, null)
    }
   ```

5. 调整 `main` 函数以输出有关脚本执行的信息：

   ```kotlin
    fun main(vararg args: String) {
        if (args.size != 1) {
            println("usage: <app> <script file>")
        } else {
            val scriptFile = File(args[0])
            println("Executing script $scriptFile")
            val res = evalFile(scriptFile)
            res.reports.forEach {
                if (it.severity > ScriptDiagnostic.Severity.DEBUG) {
                    println(" : ${it.message}" + if (it.exception == null) "" else ": ${it.exception}")
                }
            }
        }
    }
   ```

你可以在[此处](https://github.com/Kotlin/kotlin-script-examples/blob/master/jvm/basic/jvm-maven-deps/host/src/main/kotlin/org/jetbrains/kotlin/script/examples/jvm/resolve/maven/host/host.kt)找到完整代码。

## 运行脚本 {id="run-scripts"}

为了检查脚本宿主的工作情况，请准备要执行的脚本以及一个运行配置。

1. 在项目根目录下创建具有以下内容的 `html.scriptwithdeps.kts` 文件：

   ```kotlin
   @file:Repository("https://repo1.maven.org/maven2/")
   @file:DependsOn("org.jetbrains.kotlinx:kotlinx-html-jvm:%kotlinxHtmlVersion%")

   import kotlinx.html.*; import kotlinx.html.stream.*; import kotlinx.html.attributes.*

   val addressee = "World"

   print(
       createHTML().html {
           body {
               h1 { +"Hello, $addressee!" }
           }
       }
   )
   ```

   它使用了来自 `kotlinx-html-jvm` 库的函数，该库在 `@DependsOn` 注解实参中被引用。

2. 创建一个启动脚本宿主并执行该文件的运行配置：
   1. 打开 `host.kt` 并转到 `main` 函数。其左侧有一个 **Run** 装订区域图标。
   2. 右键点击该装订区域图标，然后选择 **Modify Run Configuration**。
   3. 在 **Create Run Configuration** 对话框中，将脚本文件名添加到 **Program arguments**，然后点击 **OK**。
   
      ![脚本宿主运行配置](script-deps-run-config.png){width=800}

3. 运行已创建的配置。

你将看到脚本是如何执行的：在指定仓库中解析对 `kotlinx-html-jvm` 的依赖，并打印调用其函数的结果：

```text
<html>
  <body>
    <h1>Hello, World!</h1>
  </body>
</html>
```

首次运行时解析依赖项可能需要一些时间。后续运行将快得多，因为它们会使用从本地 Maven 仓库中下载的依赖项。

## 后续步骤 {id="what-s-next"}

在创建了简单的 Kotlin 脚本编写项目之后，可以通过以下资源了解关于此主题的更多信息：
* 阅读 [Kotlin 脚本编写 KEEP](https://github.com/Kotlin/KEEP/blob/master/proposals/scripting-support.md)
* 浏览更多 [Kotlin 脚本编写示例](https://github.com/Kotlin/kotlin-script-examples)
* 观看 Rodrigo Oliveira 的演讲 [Implementing the Gradle Kotlin DSL](https://youtu.be/OEFwnWxoazI?si=HdYnHvoN_gKC71xO/)