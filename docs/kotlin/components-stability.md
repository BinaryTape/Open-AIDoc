[//]: # (title: Kotlin 组件的稳定性)

<web-summary>了解 Experimental、Alpha、Beta 和 Stable 在 Kotlin 中的含义，并查看编译器、库及构建工具的稳定性。</web-summary>

Kotlin 语言及其工具集划分为诸多组件，例如面向 JVM、JS 和 Native 目标的编译器、标准库、各种配套工具等等。
其中许多组件已正式作为 **Stable** 发布，这意味着它们遵循[“舒适更新”和“保持语言现代性”原则](kotlin-evolution-principles.md)以向后兼容的方式演进。

遵循“反馈循环”原则，我们会尽早发布许多内容供社区试用，因此一些组件尚未作为 **Stable** 发布。
其中一些处于非常早期的阶段，另一些则更加成熟。
我们会根据每个组件演进的速度以及用户采用时所承担的风险等级，将其标记为 **Experimental**、**Alpha** 或 **Beta**。

## 稳定性级别解析 {id="stability-levels-explained"}

以下是关于这些稳定性级别及其含义的快速指南：

**Experimental** 意味着“仅在玩具项目中试用”：
* 我们只是在测试某个想法及其可行性。我们希望部分用户进行试用并分享他们的反馈。
  其范围是最小化的，该功能可能随时发生变化或废止。我们不保证其稳定性和兼容性。

**Alpha** 意味着“我们正在测试它是否应该达到生产就绪状态”：
* 我们打算将其转化为产品，并正在验证其用户价值和市场契合度，以塑造其最终形态。
  功能集尚不完整，并且预计会出现破坏性更改（breaking changes）。如果该假设不成立，我们可能会大幅修改或停用该功能。

**Beta** 意味着“可以使用，我们将尽最大努力为您减少迁移问题”：
* 它已接近完成，此时的用户反馈尤为重要。
* 不过，它尚未 100% 完成，因此仍可能会有变更（包括基于您自身反馈所做的更改）。
* 提前关注弃用警告，以获得最佳的更新体验。

我们统称 _Experimental_、_Alpha_ 和 _Beta_ 为 **pre-stable**（稳定前）级别。

<a name="stable"/>

**Stable** 意味着“即使在最保守的场景下也可以使用”：
* 它已经完成。我们将严格按照[向后兼容性规则](https://kotlinfoundation.org/language-committee-guidelines/)对其进行演进。

请注意，稳定性级别并不代表组件多久之后会作为 Stable 发布。同样，它们也不表明组件在发布前会有多大程度的更改。它们仅表示组件的变化速度以及用户面临更新问题的风险大小。

## Kotlin 组件的 GitHub 徽章 {id="github-badges-for-kotlin-components"}

[Kotlin GitHub 组织](https://github.com/Kotlin)托管了各类与 Kotlin 相关的项目。
其中一些项目由我们全职开发，而另一些则是副项目。

每个 Kotlin 项目都有两个 GitHub 徽章，用于描述其稳定性和支持状态：

* **Stability**（稳定性）状态。它展示了每个项目的演进速度以及用户在采用该项目时所承担的风险。
  稳定性状态与 [Kotlin 语言功能及其组件的稳定性级别](#stability-levels-explained)完全一致：
    * ![Experimental stability level](https://kotl.in/badges/experimental.svg){type="joined"} 代表 **Experimental**
    * ![Alpha stability level](https://kotl.in/badges/alpha.svg){type="joined"} 代表 **Alpha**
    * ![Beta stability level](https://kotl.in/badges/beta.svg){type="joined"} 代表 **Beta**
    * ![Stable stability level](https://kotl.in/badges/stable.svg){type="joined"} 代表 **Stable**

* **Support**（支持）状态。它表明了我们维护项目并帮助用户解决问题的承诺。
  所有 JetBrains 产品的支持级别都是统一的。  
  [详细信息请参阅 JetBrains 开源文档](https://github.com/JetBrains#jetbrains-on-github)。

## 子组件的稳定性 {id="stability-of-subcomponents"}

一个稳定的组件可能包含实验性子组件，例如：
* 稳定的编译器可能包含实验性功能；
* 稳定的 API 可能包含实验性的类或函数；
* 稳定的命令行工具可能包含实验性选项。

我们会确保精确记录哪些子组件不是 **Stable** 的。
我们还会尽最大努力在可能的情况下警告用户，并要求显式选择加入（opt-in），以避免意外使用尚未作为稳定版发布的功能。

## Kotlin 组件的当前稳定性 {id="current-stability-of-kotlin-components"}

> 默认情况下，所有新组件都具有 Experimental 状态。
>
{style="note"}

### Kotlin 编译器 {id="kotlin-compiler"}

| **组件**                                                            | **状态** | **起效版本** | **备注** |
|---------------------------------------------------------------------|------------|--------------------------|--------------|
| Kotlin/JVM                                                          | Stable     | 1.0.0                    |              |
| Kotlin/Native                                                       | Stable     | 1.9.0                    |              |
| Kotlin/JS                                                           | Stable     | 1.3.0                    |              |
| Kotlin/Wasm                                                         | Stable     | 2.5.0                    |              |
| [Analysis API](https://kotlin.github.io/analysis-api/index_md.html) | Stable     |                          |              |

### 核心编译器插件 {id="core-compiler-plugins"}

| **组件**                                         | **状态**   | **起效版本** | **备注** |
|--------------------------------------------------|--------------|--------------------------|--------------|
| [All-open](all-open-plugin.md)                   | Stable       | 1.3.0                    |              |
| [No-arg](no-arg-plugin.md)                       | Stable       | 1.3.0                    |              |
| [SAM-with-receiver](sam-with-receiver-plugin.md) | Stable       | 1.3.0                    |              |
| [kapt](kapt.md)                                  | Stable       | 1.3.0                    |              |
| [Lombok](lombok.md)                              | Alpha        | 2.3.20                   |              |
| [Power-assert](power-assert.md)                  | Experimental | 2.0.0                    |              |

### Kotlin 库 {id="kotlin-libraries"}

| **组件**                      | **状态** | **起效版本** | **备注** |
|-------------------------------|------------|--------------------------|--------------|
| kotlin-stdlib (JVM)           | Stable     | 1.0.0                    |              |
| kotlinx-coroutines            | Stable     | 1.3.0                    |              |
| kotlinx-serialization         | Stable     | 1.0.0                    |              |
| kotlin-metadata-jvm           | Stable     | 2.0.0                    |              |
| kotlin-reflect (JVM)          | Beta       | 1.0.0                    |              |
| kotlinx-datetime              | Alpha      | 0.2.0                    |              |
| kotlinx-io                    | Alpha      | 0.2.0                    |              |
| kotlinx-collections-immutable | Alpha      | 0.3.5                    |              |

### Kotlin Multiplatform {id="kotlin-multiplatform"}

| **组件**                        | **状态** | **起效版本** | **备注**                                                                                                                             |
|---------------------------------|------------|--------------------------|--------------------------------------------------------------------------------------------------------------------------------------|
| Kotlin Multiplatform            | Stable     | 1.9.20                   |                                                                                                                                      |
| Kotlin Multiplatform IDE 插件   | Stable     | 0.9                      | [与语言独立进行版本控制](https://www.jetbrains.com/help/kotlin-multiplatform-dev/multiplatform-plugin-releases.html) |

### Kotlin/Native {id="kotlin-native"}

| **组件**                                     | **状态** | **起效版本** | **备注**                                                                                                                      |
|----------------------------------------------|------------|--------------------------|-------------------------------------------------------------------------------------------------------------------------------|
| Kotlin/Native 运行时                         | Stable     | 1.9.20                   |                                                                                                                               |
| Kotlin/Native 与 C 及 Objective-C 的互操作   | Beta       | 1.3.0                    | [C 和 Objective-C 库导入的稳定性](native-lib-import-stability.md#stability-of-c-and-objective-c-library-import) |
| klib 二进制文件                              | Stable     | 1.9.20                   | 不包含 cinterop klib，参见下文                                                                                                |
| cinterop klib 二进制文件                     | Beta       | 1.3.0                    | [C 和 Objective-C 库导入的稳定性](native-lib-import-stability.md#stability-of-c-and-objective-c-library-import) |
| CocoaPods 集成                               | Stable     | 1.9.20                   |                                                                                                                               |
| Swift export                                 | Beta       | 2.5.0                    |                                                                                                                               |

有关不同目标支持级别的更多信息，请参阅 [](native-target-support.md)。

### 构建工具 {id="build-tools"}

| **组件**                                            | **状态** | **起效版本** | **备注**                                                                                                                                                          |
|-----------------------------------------------------|------------|--------------------------|-------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| [Kotlin Gradle 插件](gradle-configure-project.md)   | Stable     | 1.1.1                    | [Kotlin Multiplatform Gradle 插件](https://kotlinlang.org/docs/multiplatform/multiplatform-dsl-reference.html#id-and-version) 自 Kotlin 1.9.20 起达到稳定状态。 |
| [Kotlin Maven 插件](maven-configure-project.md)    | Stable     | 1.0.0                    |                                                                                                                                                                   |

### 构建工具 API (BTA) {id="build-tools-api-bta"}

| **组件**      | **状态** | **起效版本** | **备注** |
|---------------|------------|--------------------------|--------------|
| JVM 的 BTA    | Beta       | 2.4.20                   |              |
| JS 的 BTA     | Alpha      | 2.4.20                   |              |
| Wasm 的 BTA   | Alpha      | 2.4.20                   |              |

> 构建工具 API 目前不支持 Kotlin/Native。
> 
{style="note"}

### 语言工具 {id="language-tools"}

| **组件**                              | **状态**   | **起效版本** | **备注**                                       |
|---------------------------------------|--------------|--------------------------|------------------------------------------------|
| 脚本编写语法与语义                    | Alpha        | 1.2.0                    |                                                |
| 脚本编写嵌入与扩展 API                | Beta         | 1.5.0                    |                                                |
| 脚本编写 IDE 支持                     | Beta         |                          | 自 IntelliJ IDEA 2023.1 及更高版本起可用       |
| CLI 脚本编写                          | Alpha        | 1.2.0                    |                                                |

## 语言功能与设计提案 {id="language-features-and-design-proposals"}

有关语言功能和全新设计提案，请参阅 [](kotlin-language-features-and-proposals.md)。