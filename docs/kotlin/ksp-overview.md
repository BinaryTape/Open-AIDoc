[//]: # (title: Kotlin 符号处理 API)

<web-summary>了解什么是 Kotlin 符号处理 (Kotlin Symbol Processing, KSP)、KSP 如何运行在编译期间生成代码的符号处理器，以及哪些常用库支持 KSP。</web-summary>

Kotlin 符号处理 (Kotlin Symbol Processing, KSP) 是一个用于 Kotlin 源代码生成的框架。借助 KSP API，你可以创建用于检查源代码静态信息并据此生成新代码的处理器。最常见的用例是基于[注解](annotations.md)生成代码。

KSP 旨在简化轻量级编译器插件的创建。使用 KSP 构建的编译器插件称为_符号处理器 (symbol processor)_，或简称为_处理器 (processor)_。KSP 结构清晰的 API 隐藏了编译器的变更，因此你无需花费大量精力维护处理器。但是，这种方法也伴随着权衡。例如，基于 KSP 的处理器无法检查表达式或语句，并且它们无法修改源代码。

基于 KSP 处理器的典型用例包括：

* 依赖注入 ([Dagger](https://dagger.dev/dev-guide/ksp))
* 序列化 ([Moshi](https://github.com/square/moshi))
* 数据库管理 ([Room](https://developer.android.com/training/data-storage/room))

要了解如何创建第一个基于 KSP 的处理器，请参阅 [KSP 入门](ksp-quickstart.md)。

## 要求 {id="requirements"}

最新的 KSP 版本 %kspVersion% 支持以下依赖项版本：

| 依赖项                      | 支持的版本                                                                                                                                                |
| --------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Kotlin Gradle 插件 (KGP)    | 2.3.20–2.4.x                                                                                                                                                      |
| Android Gradle 插件 (AGP)   | 8.13.0 或更高版本                                                                                                                                                 |
| Gradle                      | 8.13 或更高版本。对于 Android 项目，另请查看 [AGP 与 Gradle 兼容性表](https://developer.android.com/build/releases/about-agp#updating-gradle)。 |
| JDK                         | 17 或更高版本                                                                                                                                                     |

## KSP 在编译期间的工作原理 {id="how-ksp-works-during-compilation"}

KSP 基于 [Kotlin 语法](https://kotlinlang.org/grammar/)将 Kotlin 源代码表示为符号层次结构。随后，处理器使用这些符号来检查类、函数、属性和类型等声明。

> KSP 对声明和类型信息进行建模，但不为处理器提供对表达式或函数体的访问权限。
>
{style="note"}

KSP 接入编译流程的方式如下：

1. KSP 加载并运行处理器。
2. 处理器使用 KSP 分析源代码及其依赖项。它们检查符号与类型，并生成新文件（例如源文件和资源）。重要的是，它们无法修改现有文件。
3. Kotlin 编译器将原始源代码与生成的代码一起编译。

要详细了解 KSP，请观看此视频：

<video src="https://www.youtube.com/v/bv-VyGM3HCY" title="Kotlin Symbol Processing (KSP)"/>

## KSP 如何运行处理器 {id="how-ksp-runs-a-processor"}

KSP 将 `SymbolProcessorProvider` 的实现作为创建 `SymbolProcessor` 实例的入口点：

```kotlin
interface SymbolProcessorProvider {
    fun create(environment: SymbolProcessorEnvironment): SymbolProcessor
}
```

`SymbolProcessor` 接口包含处理逻辑。KSP 调用 `process()` 函数并提供一个 `Resolver`，处理器通过它访问源代码中的符号：

```kotlin
interface SymbolProcessor {
    fun process(resolver: Resolver): List<KSAnnotated>
    fun finish() {}
    fun onError() {}
}
```

有关如何实现和注册处理器的分步指南，请参阅 [KSP 入门](ksp-quickstart.md)。

## 支持的库 {id="supported-libraries"}

下表列出了常用库及其对 KSP 的各阶段支持情况：

| 库               | 状态                                                                                                                       |
| ---------------- | -------------------------------------------------------------------------------------------------------------------------- |
| Room 2.x         | [官方支持](https://developer.android.com/jetpack/androidx/releases/room#declaring_dependencies)                |
| Room 3.x         | [官方支持，需要 KSP](https://developer.android.com/jetpack/androidx/releases/room3#declaring_dependencies) |
| Moshi            | [官方支持](https://github.com/square/moshi#codegen)                                                            |
| RxHttp           | [官方支持](https://github.com/liujingxing/rxhttp#required)                                                     |
| Kotshi           | [官方支持](https://github.com/ansman/kotshi#download)                                                          |
| Lyricist         | [官方支持](https://github.com/adrielcafe/lyricist#import-to-your-project)                                      |
| Lich SavedState  | [官方支持](https://github.com/line/lich/tree/master/savedstate#set-up)                                         |
| gRPC Dekorator   | [官方支持](https://github.com/mottljan/grpc-dekorator#installation)                                            |
| EasyAdapter      | [官方支持](https://github.com/AmrDeveloper/EasyAdapter/blob/master/docs/install.md)                            |
| Glide            | [官方支持](https://bumptech.github.io/glide/doc/download-setup.html#kotlin---ksp)                              |
| Micronaut        | [官方支持](https://docs.micronaut.io/5.2.x/core/#core-ksp)                                                     |
| Epoxy            | [官方支持](https://github.com/airbnb/epoxy#kotlin-with-ksp-recommended)                                        |
| Paris            | [官方支持](https://github.com/airbnb/paris#installation)                                                       |
| Auto Dagger      | [官方支持](https://auto-dagger.ansman.se/latest/getting-started/#installation)                                 |
| SealedX          | [官方支持](https://github.com/skydoves/sealedx#1-enable-ksp-in-your-module)                                    |
| Ktorfit          | [官方支持](https://foso.github.io/Ktorfit/installation/#gradle-plugins)                                        |
| Mockative        | [官方支持](https://github.com/mockative/mockative#installation-for-multiplatform-projects)                     |
| Kotest           | [官方支持](https://kotest.io/docs/framework/project-setup.html)                                                |
| Dagger           | [官方支持](https://dagger.dev/dev-guide/ksp)                                                                   |
| Hilt             | [官方支持](https://dagger.dev/dev-guide/ksp)                                                                   |
| DeepLinkDispatch | [官方支持](https://github.com/airbnb/DeepLinkDispatch#ksp)                                                     |
| Motif            | [Alpha](https://github.com/uber/motif/blob/main/CHANGELOG.md#040-alpha01)                                                  |
| Auto Factory     | [尚不支持](https://github.com/google/auto/issues/982)                                                             |
| Koin Annotations | [KSP 处理器已弃用，建议改用 Koin 编译器插件](https://insert-koin.io/docs/setup/annotations-ksp/)                      |

## 另请参阅 {id="see-also"}

* 了解如何[向项目添加处理器或创建自定义处理器](ksp-quickstart.md)。
* 了解 [KSP 如何将源代码表示为符号以及何时解析类型](ksp-kotlin-model.md)。
* 了解如何[在 Kotlin Multiplatform 项目中使用 KSP](ksp-multiplatform.md)。
* 查找 [Java 注解处理 API 的 KSP 等效项](ksp-reference.md)。
* 了解如何[将注解处理器从 kapt 迁移至 KSP](ksp-kapt-migration.md)。
* 探索 KSP 仓库中的[示例项目](https://github.com/google/ksp/tree/main/examples)。