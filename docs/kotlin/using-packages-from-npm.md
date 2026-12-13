[//]: # (title: 使用来自 npm 的依赖项)

在 Kotlin/JS 项目中，所有依赖项都可以通过 Gradle 插件进行管理。这包括诸如 `kotlinx.coroutines`、`kotlinx.serialization` 或 `ktor-client` 之类的 Kotlin Multiplatform 库。

为了依赖来自 [npm](https://www.npmjs.com/) 的 JavaScript 软件包，Gradle DSL 公开了 `npm()` 函数，可用于指定要从 npm 导入的软件包。我们来看一下如何导入名为 [`is-sorted`](https://www.npmjs.com/package/is-sorted) 的 npm 软件包。

在 Gradle 构建文件中，在对应源集的 `dependencies {}` 块中声明 npm 依赖项：

<tabs group="npm-dsl">
<tab title="Kotlin 2.5.0 及更高版本" group-key="new-dsl">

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

新 DSL 从 Kotlin 2.5.0 开始可用。要了解更多信息，请参阅 [npm 依赖项](js-project-setup.md#npm-dependencies)。

</tab>
<tab title="Kotlin 2.4.21 及更早版本" group-key="old-npm">

```kotlin
kotlin {
    sourceSets {
        jsMain {
            dependencies {
                // ...
                implementation(npm("is-sorted", "^1.0.5"))
            }
        }
    }
}
```

</tab>
</tabs>

由于 JavaScript 模块通常是动态类型的，而 Kotlin 是一种静态类型语言，因此你需要提供一种适配器。在 Kotlin 中，此类适配器被称为*外部声明* (_external declarations_)。对于仅提供一个函数的 `is-sorted` 软件包，该声明编写起来非常简短。在 source 文件夹中，新建一个名为 `is-sorted.kt` 的文件，并填入以下内容：

```kotlin
@JsModule("is-sorted")
@JsNonModule
external fun <T> sorted(a: Array<T>): Boolean
```

请注意，如果你使用 CommonJS 作为目标，则需要相应地调整 `@JsModule` 和 `@JsNonModule` 注解。

现在，该 JavaScript 函数就可以像常规 Kotlin 函数一样使用了。因为我们在头文件中提供了类型信息（而不是简单地将形参和返回值类型定义为 `dynamic`），所以编译器也可以提供适当的支持和类型检查。

```kotlin
console.log("Hello, Kotlin/JS!")
console.log(sorted(arrayOf(1,2,3)))
console.log(sorted(arrayOf(3,1,2)))
```

无论是在浏览器中还是在 Node.js 中运行这三行代码，输出都表明对 `sorted` 的调用已正确映射到 `is-sorted` 软件包导出的函数：

```kotlin
Hello, Kotlin/JS!
true
false
```

由于 JavaScript 生态系统提供了多种在软件包中公开函数的方式（例如通过具名导出或默认导出），其他 npm 软件包的外部声明可能需要略微调整结构。

要详细了解如何编写声明，请参阅[在 Kotlin 中调用 JavaScript](js-interop.md)。