[//]: # (title: 使用来自 npm 的依赖项)

在 Kotlin/JS 项目中，所有依赖项都可以通过 Gradle 插件进行管理。这包括 Kotlin/Multiplatform 库，例如 `kotlinx.coroutines`、`kotlinx.serialization` 或 `ktor-client`。

对于依赖来自 [npm](https://www.npmjs.com/) 的 JavaScript 软件包，Gradle DSL 提供了 `npm()` 函数，可用于指定要从 npm 导入的软件包。我们来看一下如何导入名为 [`is-sorted`](https://www.npmjs.com/package/is-sorted) 的 npm 软件包。

在 Gradle 构建文件中，于相应源集的 `dependencies {}` 代码块中声明 npm 依赖项：

```kotlin
kotlin {
    sourceSets {
        jsMain.dependencies {
            // ...
            npm("is-sorted", "^1.0.5")
        }
    }
}
```

由于 JavaScript 模块通常是动态类型的，而 Kotlin 是一种静态类型语言，因此你需要提供某种适配器。在 Kotlin 中，此类适配器被称为_外部声明_。对于仅提供一个函数的 `is-sorted` 软件包，编写此声明非常简单。在源码文件夹中创建一个名为 `is-sorted.kt` 的新文件，并填入以下内容：

```kotlin
@JsModule("is-sorted")
@JsNonModule
external fun <T> sorted(a: Array<T>): Boolean
```

请注意，如果你使用 CommonJS 作为目标，则需要相应地调整 `@JsModule` 与 `@JsNonModule` 注解。

现在，这个 JavaScript 函数就可以像普通的 Kotlin 函数一样使用了。由于我们在头文件中提供了类型信息（而不是简单地将形参和返回值类型定义为 `dynamic`），因此编译器也能够提供完善的支持与类型检查。

```kotlin
console.log("Hello, Kotlin/JS!")
console.log(sorted(arrayOf(1,2,3)))
console.log(sorted(arrayOf(3,1,2)))
```

无论在浏览器还是在 Node.js 中运行这三行代码，输出都表明对 `sorted` 的调用已被正确映射到了由 `is-sorted` 软件包导出的函数：

```kotlin
Hello, Kotlin/JS!
true
false
```

由于 JavaScript 生态系统在软件包中公开函数的方式有多种（例如通过命名导出或默认导出），其他 npm 软件包的外部声明可能需要略微调整结构。

要详细了解如何编写声明，请参阅[在 Kotlin 中调用 JavaScript](js-interop.md)。