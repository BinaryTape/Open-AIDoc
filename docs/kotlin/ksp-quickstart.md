[//]: # (title: KSP 使用入门)
<web-summary>将基于 Kotlin 符号处理 (Kotlin Symbol Processing, KSP) 的注解处理器添加到项目中，或使用 KSP API 创建你自己的处理器。</web-summary>

在本指南中，你将学习：

* 如何将基于 KSP 的注解处理器添加到项目中。
* 如何使用 KSP API 创建你自己的注解处理器。
* 在哪里查找处理器生成的代码。

## 将基于 KSP 的处理器添加到项目中 {id="add-a-ksp-based-processor-to-your-project"}

若要在项目中使用外部处理器，请将 KSP 添加到 `build.gradle(.kts)` 文件的 [`plugins {}` 块](https://docs.gradle.org/current/userguide/plugins.html#sec:plugins_block)中。如果仅在特定模块中需要该处理器，请改为将其添加到该模块的 `build.gradle(.kts)` 文件中：

<tabs group="build-script">
<tab title="Kotlin" group-key="kotlin">

```kotlin
// build.gradle.kts

plugins {
    kotlin("jvm") version "%kotlinVersion%"
    id("com.google.devtools.ksp") version "%kspVersion%"
}
```

</tab>
<tab title="Groovy" group-key="groovy">

```groovy
// build.gradle

plugins {
    id 'org.jetbrains.kotlin.jvm' version '%kotlinVersion%'
    id 'com.google.devtools.ksp' version '%kspVersion%'
}
```

</tab>
</tabs>

> 要查找 KSP 的最新版本，请查看 GitHub [Releases](https://github.com/google/ksp/releases)。
>
{style="tip"}

在顶层 `dependencies {}` 块中，添加要使用的处理器。本例使用 [Moshi](https://github.com/square/moshi?tab=readme-ov-file#codegen)，但对于其他处理器，方法也是相同的：

<tabs group="build-script">
<tab title="Kotlin" group-key="kotlin">

```kotlin
// build.gradle.kts

dependencies {
    ksp("com.squareup.moshi:moshi-kotlin-codegen:1.15.2")
}
```

</tab>
<tab title="Groovy" group-key="groovy">

```groovy
// build.gradle

dependencies {
    ksp 'com.squareup.moshi:moshi-kotlin-codegen:1.15.2'
}
```

</tab>
</tabs>

`ksp(...)` 配置仅将处理器应用于应用程序源代码。若要处理测试源代码，请使用 `kspTest(...)` 配置添加处理器。

> `ksp(...)` 配置仅适用于单平台项目。
> 要了解如何为单独的 Kotlin Multiplatform 目标和编译配置处理器，请参阅 [KSP 与 Kotlin Multiplatform](ksp-multiplatform.md)。
>
{style="note"}

## 创建你自己的处理器 {id="create-your-own-processor"}

以下各节将说明如何创建一个简单的符号处理器，用于生成 `helloWorld()` 函数。虽然它在实际开发中用处有限，但演示了创建自定义处理器和注解的基础知识。

### 将 KSP 添加到项目中 {id="add-ksp-to-the-project"}

创建一个新的 Kotlin 项目并添加 KSP 插件：

1. 在 IntelliJ IDEA 中，选择 **File | New | Project**。
2. 在左侧列表中，选择 **Kotlin**。
3. 选择 **Gradle** 作为构建系统，然后点击 **Create**。

    ![创建新项目](ksp-new-project.png){width=700}

4. 将 KSP 插件添加到 `build.gradle(.kts)` 文件：

    <tabs group="build-script">
    <tab title="Kotlin" group-key="kotlin">

    ```kotlin
    // build.gradle.kts

    plugins {
        kotlin("jvm") version "%kotlinVersion%"
        id("com.google.devtools.ksp") version "%kspVersion%" apply false
    }
    ```

    </tab>
    <tab title="Groovy" group-key="groovy">

    ```groovy
    // build.gradle

    plugins {
        id 'org.jetbrains.kotlin.jvm' version '%kotlinVersion%'
        id 'com.google.devtools.ksp' version '%kspVersion%' apply false
    }
    ```

    </tab>
    </tabs>

### 创建注解 {id="create-an-annotation"}

在项目的根目录下创建一个新模块并声明一个注解：

1. 选择 **File | New | Module**。
2. 在左侧列表中，选择 **Kotlin**。
3. 指定以下字段并点击 **Create**：

    * **Name**：annotations
    * **Build system**：Gradle

    ![创建新模块](ksp-new-module.png){width=700}

4. 在该模块中，创建 `HelloWorldAnnotation.kt` 文件并声明 `HelloWorldAnnotation`：

    ```kotlin
    // annotations/src/main/kotlin/com/example/annotations/HelloWorldAnnotation.kt

    package com.example.annotations

    annotation class HelloWorldAnnotation
    ```

### 创建并注册处理器 {id="create-and-register-a-processor"}

1. 在项目的根目录下创建一个 `processor` 模块。
2. 在模块的 `build.gradle(.kts)` 文件中，将 KSP API 和所声明的注解作为依赖项添加：

    <tabs group="build-script">
    <tab title="Kotlin" group-key="kotlin">

    ```kotlin
    // processor/build.gradle.kts

    plugins {
        kotlin("jvm")
    }

    dependencies {
        implementation(project(":annotations"))
        implementation("com.google.devtools.ksp:symbol-processing-api:%kspVersion%")
    }
    ```

    </tab>
    <tab title="Groovy" group-key="groovy">

    ```groovy
    // processor/build.gradle

    plugins {
        id 'org.jetbrains.kotlin.jvm'
    }

    dependencies {
        implementation project(':annotations')
        implementation 'com.google.devtools.ksp:symbol-processing-api:%kspVersion%'
    }
    ```

    </tab>
    </tabs>

3. 在 processor 模块中，创建一个新的 `HelloWorldProcessor.kt` 文件并添加以下代码：

    ```kotlin
    // processor/src/main/kotlin/HelloWorldProcessor.kt

    class HelloWorldProcessor(val codeGenerator: CodeGenerator, val greeting: String) : SymbolProcessor {
        // 1️⃣ process() 函数
        override fun process(resolver: Resolver): List<KSAnnotated> {
            resolver
                .getSymbolsWithAnnotation("com.example.annotations.HelloWorldAnnotation")
                .filter { it.validate() }
                .filterIsInstance<KSFunctionDeclaration>()
                .forEach { it.accept(HelloWorldVisitor(), Unit) }

            return emptyList()
        }

        // 2️⃣ Visitor
        inner class HelloWorldVisitor : KSVisitorVoid() {
            override fun visitFunctionDeclaration(function: KSFunctionDeclaration, data: Unit) {
                createNewFileFrom(function).use { file ->
                    file.write(
                        """
                            fun helloWorld() {
                                println("$greeting from function generated by KSP")
                            }
                        """.trimIndent()
                    )
                }
            }
        }

        // 3️⃣ createNewFileFrom() 函数
        private fun createNewFileFrom(function: KSFunctionDeclaration): OutputStream {
            return codeGenerator.createNewFile(
                dependencies = createDependencyOn(function),
                packageName = "",
                fileName = "GeneratedHelloWorld"
            )
        }

        // 3️⃣ createDependencyOn() 函数
        private fun createDependencyOn(function: KSFunctionDeclaration): Dependencies {
            return Dependencies(aggregating = false, function.containingFile!!)
        }
    }

    // 将字符串写入 OutputStream
    fun OutputStream.write(string: String) {
        this.write(string.toByteArray())
    }
    ```

    添加 IDE 建议的导入。确保从 `com.google.devtools.ksp.processing` 包导入 `Resolver` 和 `Dependencies`。或者，将以下代码行复制到 `HelloWorldProcessor.kt` 顶部：

    ```kotlin
    // processor/src/main/kotlin/HelloWorldProcessor.kt

    import com.google.devtools.ksp.processing.CodeGenerator
    import com.google.devtools.ksp.processing.Dependencies
    import com.google.devtools.ksp.processing.Resolver
    import com.google.devtools.ksp.processing.SymbolProcessor
    import com.google.devtools.ksp.symbol.KSAnnotated
    import com.google.devtools.ksp.symbol.KSFunctionDeclaration
    import com.google.devtools.ksp.symbol.KSVisitorVoid
    import com.google.devtools.ksp.validate
    import java.io.OutputStream
    ```
    {collapsible="true" collapsed-title="导入语句"}

    让我们逐一解析这些代码：

    * 1️⃣ `process()` 函数包含处理器的主要逻辑。它查找带有 `HelloWorldAnnotation` 注解的符号，跳过无效符号，并使用 `HelloWorldVisitor` 访问每个函数声明。

      `process()` 函数会返回未处理符号的列表，以便在后续轮次中处理。在此示例中，它可以安全地返回 `emptyList()`。更多信息请参阅[多轮处理](ksp-multi-round.md)。

    * 2️⃣ 处理器使用访问者（visitor）来遍历符号并检查声明。在 `HelloWorldProcessor` 类中，`HelloWorldVisitor` 类即为访问者。由于 `HelloWorldAnnotation` 仅用于函数，因此该访问者只需重写 `visitFunctionDeclaration()`。生成的 `helloWorld()` 函数会打印处理器从其提供程序接收到的 `greeting`。

      > `KSVisitorVoid` 是 KSP 提供的访问者类之一，你可以重写并按需调整它。你也可以通过实现 [`KSVisitor<D, R>` 接口](https://github.com/google/ksp/blob/main/api/src/main/kotlin/com/google/devtools/ksp/symbol/KSVisitor.kt)来创建自己的访问者。
      >
      {style="tip"}

    * 3️⃣ `createNewFileFrom()` 创建处理器写入生成代码的目标文件。`createDependencyOn()` 使输出文件依赖于使用该注解的源文件。

      > 要详细了解 KSP 如何创建和管理文件，请参阅 [`CodeGenerator` 接口](https://github.com/google/ksp/blob/main/api/src/main/kotlin/com/google/devtools/ksp/processing/CodeGenerator.kt)的源代码。
      >
      {style="tip"}

4. 创建 `HelloWorldProcessorProvider.kt` 文件。在其中声明一个实现 `SymbolProcessorProvider` 接口的 `HelloWorldProcessorProvider` 类：

    ```kotlin
    // processor/src/main/kotlin/HelloWorldProcessorProvider.kt

    import com.google.devtools.ksp.processing.SymbolProcessor
    import com.google.devtools.ksp.processing.SymbolProcessorEnvironment
    import com.google.devtools.ksp.processing.SymbolProcessorProvider

    class HelloWorldProcessorProvider : SymbolProcessorProvider {
        override fun create(environment: SymbolProcessorEnvironment): SymbolProcessor {
            // 如果未设置 greeting 选项，则回退到 "Hello world"
            val greeting = environment.options["greeting"] ?: "Hello world"
            return HelloWorldProcessor(environment.codeGenerator, greeting)
        }
    }
    ```

    该提供程序从 `SymbolProcessorEnvironment.options` 中读取 `greeting` 处理器选项并将其传递给处理器。这样，处理器的使用者无需修改处理器代码即可更改问候语。更多信息请参阅[向处理器传递选项](#pass-options-to-processors)。

5. 注册处理器提供程序。在 `resources/META-INF/services` 目录下，创建 `com.google.devtools.ksp.processing.SymbolProcessorProvider` 文件并添加提供程序的完全限定名称：

    ```text
    # processor/src/main/resources/META-INF/services/com.google.devtools.ksp.processing.SymbolProcessorProvider

    HelloWorldProcessorProvider
    ```

### 使用你的处理器 {id="use-your-processor"}

现在可以测试你的处理器了。按照以下步骤创建一个客户端模块，并让处理器根据带有注解的元素生成代码：

1. 在项目的根目录下创建一个名为 `app` 的模块。
2. 在该模块的 `build.gradle(.kts)` 文件中：

    * 将 KSP 插件添加到 `plugins {}` 块。
    * 将处理器和注解添加到 `dependencies {}` 块。

    例如：

    <tabs group="build-script">
    <tab title="Kotlin" group-key="kotlin">

    ```kotlin
    // app/build.gradle.kts

    plugins {
        kotlin("jvm")
        id("com.google.devtools.ksp")
    }

    dependencies {
        implementation(project(":annotations"))
        ksp(project(":processor"))
    }
    ```

    </tab>
    <tab title="Groovy" group-key="groovy">

    ```groovy
    // app/build.gradle

    plugins {
        id 'org.jetbrains.kotlin.jvm'
        id 'com.google.devtools.ksp'
    }

    dependencies {
        implementation project(':annotations')
        ksp project(':processor')
    }
    ```

    </tab>
    </tabs>

3. 在项目级的 `settings.gradle(.kts)` 文件中，确保包含所有子模块：

    <tabs group="build-script">
    <tab title="Kotlin" group-key="kotlin">

    ```kotlin
    // settings.gradle.kts

    include("annotations")
    include("app")
    include("processor")
    ```

    </tab>
    <tab title="Groovy" group-key="groovy">

    ```groovy
    // settings.gradle

    include 'annotations'
    include 'app'
    include 'processor'
    ```

    </tab>
    </tabs>

4. 在 `app` 模块中，创建 `Main.kt` 文件并添加以下代码：

    ```kotlin
    // app/src/main/kotlin/Main.kt

    import com.example.annotations.HelloWorldAnnotation

    @HelloWorldAnnotation
    fun main() {
        helloWorld()
    }
    ```

    > `main()` 函数调用了 `helloWorld()`，尽管该函数尚不存在。IDE 会将 `helloWorld()` 高亮显示为未解析的引用。这是符合预期的行为：处理器将在构建期间生成 `helloWorld()` 函数。
    >
    {style="note"}

5. 运行程序。你会在控制台中看到 `helloWorld()` 函数的输出：

    ```text
    Hello world from function generated by KSP
    ```

    处理器会在 `GeneratedHelloWorld.kt` 文件中生成代码：

    ```text
    app/build/generated/ksp/main/kotlin/GeneratedHelloWorld.kt
    ```

### 查看项目结构 {id="explore-the-project-structure"}

项目的最终文件结构应如下所示。你可能还会有其他文件和目录：

```text
.
├── app
│   ├── build.gradle.kts
│   └── src
│       └── main
│           └── kotlin
│               └── Main.kt
├── annotations
│   ├── build.gradle.kts
│   └── src
│       └── main
│           └── kotlin
│               └── com
│                   └── example
│                       └── annotations
│                           └── HelloWorldAnnotation.kt
├── processor
│   ├── build.gradle.kts
│   └── src
│       └── main
│           ├── kotlin
│           │   ├── HelloWorldProcessor.kt
│           │   └── HelloWorldProcessorProvider.kt
│           └── resources/META-INF/services
│               └── com.google.devtools.ksp.processing.SymbolProcessorProvider
├── build.gradle.kts
└── settings.gradle.kts
```
{collapsible="true" collapsed-title="项目结构"}

## 向处理器传递选项 {id="pass-options-to-processors"}

某些处理器支持接收用于改变其生成代码行为的选项。若要向处理器传递选项，请在使用了该处理器的模块的 `build.gradle(.kts)` 文件中添加 `ksp {}` 块，并针对每个选项调用 `arg()`。KSP 会将相同的选项传递给该模块中的所有处理器。

[创建你自己的处理器](#create-your-own-processor)一节中的处理器接受 `greeting` 选项。若要更改问候语：

1. 在 `app` 模块的 `build.gradle(.kts)` 文件中，添加 `ksp {}` 块并设置 `greeting` 选项：

    <tabs group="build-script">
    <tab title="Kotlin" group-key="kotlin">

    ```kotlin
    // app/build.gradle.kts

    ksp {
        arg("greeting", "Hi")
    }
    ```

    </tab>
    <tab title="Groovy" group-key="groovy">

    ```groovy
    // app/build.gradle

    ksp {
        arg('greeting', 'Hi')
    }
    ```

    </tab>
    </tabs>

2. 再次运行程序。输出会显示新的问候语：

    ```text
    Hi from function generated by KSP
    ```

## 下一步 {id="what-s-next"}

* 在 KSP 仓库中查看[此示例的完整代码](https://github.com/google/ksp/tree/main/examples/hello-world)。
* 在 [KSP 仓库](https://github.com/google/ksp/tree/main/examples)中查找更多进阶示例。
* 了解 [KSP 如何对代码建模](ksp-kotlin-model.md)。
* 浏览[支持 KSP 的库](ksp-overview.md#supported-libraries)列表。