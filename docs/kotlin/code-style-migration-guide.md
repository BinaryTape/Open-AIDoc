[//]: # (title: 迁移到 Kotlin 代码样式)

<no-index/>

> 从 Kotlin 1.4.0 开始，IntelliJ IDEA 中的所有项目默认启用官方代码样式的格式设置。
> 
{style="note"}

## Kotlin 编码约定与 IntelliJ IDEA 格式化程序 {id="kotlin-coding-conventions-and-intellij-idea-formatter"}

[Kotlin 编码约定](coding-conventions.md)涵盖编写符合惯用法的 Kotlin 代码的多个方面，其中包括一组旨在提高 Kotlin 代码可读性的格式设置建议。

IntelliJ IDEA 内置的代码格式化程序过去曾采用一套默认设置，生成的格式设置与目前推荐的有所不同。

我们希望通过切换 IntelliJ IDEA 中的默认值来消除这种不一致，并使格式设置与 Kotlin 编码约定保持一致。为此，我们实施了以下迁移方案：

* 从 Kotlin 1.3.0 开始，默认且仅对新项目启用官方代码样式的格式设置（可手动启用旧格式设置）。
* 现有项目的创建者可以选择迁移到 Kotlin 编码约定。
* 现有项目的创建者可以选择在项目中显式声明使用旧代码样式（这样，项目在将来切换为默认设置时便不会受到影响）。
* 从 Kotlin 1.4.0 开始，为所有项目默认启用该格式设置，以使其与 Kotlin 编码约定保持一致。

## “Kotlin 编码约定”与“IntelliJ IDEA 默认代码样式”的区别 {id="differences-between-kotlin-coding-conventions-and-intellij-idea-default-code-style"}

最显著的变动在于连续缩进策略。使用双倍缩进来表示多行表达式并未在上一行结束是一个很好的思路。这是一条简单而通用的规则，但某些 Kotlin 结构按此方式格式化时会显得略为生硬。在 Kotlin 编码约定中，建议在之前强制使用较长连续缩进的情况下采用单倍缩进。

<img src="code-formatting-diff.png" alt="代码格式设置" width="700"/>

在实践中，受影响的代码相当多，因此这可以被视为一次重大代码样式更新。

## 迁移到新代码样式的讨论 {id="migration-to-a-new-code-style-discussion"}

如果从一个没有按旧方式格式化代码的新项目开始，采用新的代码样式可能是一个非常自然的过程。正因如此，从 1.3.0 版本开始，Kotlin IntelliJ 插件创建的新项目默认采用来自[编码约定](coding-conventions.md)文档的格式设置。

在现有项目中更改格式设置则是一项要求高得多的任务，可能应该首先与团队讨论所有注意事项。

在现有项目中更改代码样式的主要缺点是，版本控制系统的追溯/批注（blame/annotate）功能将更频繁地指向不相关的提交。虽然每种版本控制系统都有某种方法来处理此问题（在 IntelliJ IDEA 中可以使用[“Annotate Previous Revision”](https://www.jetbrains.com/help/idea/investigate-changes.html)），但权衡新样式是否值得付出这些努力非常重要。将重新格式化的提交与有实质意义的更改分开，这种做法对日后的排查会有很大帮助。

此外，对于规模较大的团队，迁移可能会更加困难，因为在多个子系统中提交大量文件可能会在个人分支中产生合并冲突。虽然每次解决冲突通常都很简单，但了解当前是否有正在进行的大型功能分支仍是明智之举。

通常，对于小型项目，我们建议一次性转换所有文件。

对于中大型项目，这个决定可能会很艰难。如果你尚未准备好立即更新许多文件，可以选择逐模块迁移，或者仅针对修改过的文件继续进行渐进式迁移。

## 迁移到新代码样式 {id="migration-to-a-new-code-style"}

切换到 Kotlin 编码约定代码样式可以在 **Settings/Preferences** | **Editor** | **Code Style** | **Kotlin** 对话框中完成。将方案切换为 **Project**，然后激活 **Set from...** | **Kotlin style guide**。

若要与所有项目开发者共享这些更改，必须将 `.idea/codeStyle` 文件夹提交到版本控制系统。

如果使用外部构建系统来配置项目，并且决定不共享 `.idea/codeStyle` 文件夹，则可以通过添加额外属性来强制实施 Kotlin 编码约定：

### 在 Gradle 中 {id="in-gradle"}

在项目根目录下的 `gradle.properties` 文件中添加 `kotlin.code.style=official` 属性，并将该文件提交到版本控制系统。

### 在 Maven 中 {id="in-maven"}

在项目根 `pom.xml` 文件中添加 `kotlin.code.style official` 属性。

```
<properties>
  <kotlin.code.style>official</kotlin.code.style>
</properties>
```

>设置 **kotlin.code.style** 选项可能会在导入项目期间修改代码样式方案，并可能更改代码样式设置。
>
{style="warning"}

更新代码样式设置后，在项目视图中对所需的作用域执行 **Reformat Code**。

<img src="reformat-code.png" alt="Reformat code" width="500"/>

对于渐进式迁移，可以启用 **File is not formatted according to project settings** 检查。它将高亮显示应该重新格式化的位置。启用 **Apply only to modified files** 选项后，检查将仅在已修改的文件中显示格式设置问题。无论如何，这些文件很可能很快就会被提交。

## 在项目中保留旧代码样式 {id="store-old-code-style-in-project"}

你可以随时显式地将 IntelliJ IDEA 代码样式设置为项目的正确代码样式：

1. 在 **Settings/Preferences** | **Editor** | **Code Style** | **Kotlin** 中，切换到 **Project** 方案。
2. 打开 **Load/Save** 选项卡，并在 **Use defaults from** 中选择 **Kotlin obsolete IntelliJ IDEA codestyle**。

若要跨项目开发者共享更改，必须将 `.idea/codeStyle` 文件夹提交到版本控制系统。或者，对于使用 Gradle 或 Maven 配置的项目，可以使用 **kotlin.code.style**=**obsolete**。