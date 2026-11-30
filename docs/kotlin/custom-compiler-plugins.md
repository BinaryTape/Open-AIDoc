[//]: # (title: 自定义编译器插件)

> Kotlin 编译器插件 API 不稳定，且每个版本都会引入破坏性变更。
> 
{style="warning"}

编译器插件会在编译过程中挂钩（hook），以便在代码编译期间对其进行分析或修改，而无需修改编译器本身。例如，它们可以为代码添加注解或生成新代码，以使其与其他框架或 API 兼容。

在创建自定义编译器插件之前，请查看[可用编译器插件列表](compiler-plugins-overview.md)，确认是否已有适合您用例的插件。

您还可以检查是否可以使用 [Kotlin 符号处理 (KSP) API](ksp-overview.md) 或诸如 [Android lint](https://developer.android.com/studio/write/lint) 等外部 linter 来实现您的目标。

如果您_仍然_找不到满足需求的内容，可以创建自定义编译器插件。请注意，Kotlin 编译器插件 API 是**不稳定**的。由于每个新编译器版本都会引入破坏性变更，因此您需要投入大量的持续精力来对其进行维护。

### Kotlin 编译器与编译器插件 {id="the-kotlin-compiler-and-compiler-plugins"}

<p></p> <!-- workaround for MRK057: Paragraph can only contain inline elements-->
<list columns="2">
    <li>
        <p></p>
        <br/>
        <img src="compiler-stages.svg" width="400" alt="Kotlin compiler stages"/>
    </li>
    <li>
        <p>Kotlin 编译器：</p>
        <ol>
            <li>解析源代码并将其转换为结构化语法树。</li>
            <li>通过确定代码语义、解析名称、检查类型以及强制执行可见性规则来分析和解析代码。</li>
            <li>生成中间表示（Intermediate Representation，IR），这是一种充当源代码与机器码之间桥梁的数据结构。</li>
            <li>逐步将 IR 降级（lower）为更简单的形式。</li>
            <li>将降级后的 IR 转换为特定目标平台的输出，例如 JVM 字节码、JavaScript 或原生机器码。</li>
        </ol>
    </li>
</list>

插件可以通过前端 API 影响编译器的初始阶段，从而改变编译器解析代码的方式。例如，插件可以添加注解、引入没有主体的新方法，或者修改可见性修饰符。这些更改在 IDE 中是可见的。

插件还可以通过后端 API 影响后续阶段，修改声明的行为。这些更改将体现在编译完成后生成的二进制文件中。

在实践中，编译器插件会影响从分析和解析到代码生成的各个阶段，涵盖前端和后端。例如，前端部分生成声明，后端部分为这些声明添加主体。

![包含插件的 Kotlin 编译器阶段](compiler-stages-with-plugins.svg){width=650}

[Kotlin 序列化插件](https://github.com/Kotlin/kotlinx.serialization)就是一个很好的例子。该插件的前端部分添加了一个伴生对象和一个序列化器函数，并添加了防止名称冲突的检查。后端部分则通过 `KSerializer` 对象实现所需的序列化行为。

### Kotlin 编译器插件模板 {id="kotlin-compiler-plugin-template"}

要开始编写自定义编译器插件，可以使用 [Kotlin 编译器插件模板](https://github.com/Kotlin/compiler-plugin-template)。然后注册来自前端和后端插件 API 的扩展点。

> 目前，您只能使用 [Gradle](gradle.md) 开发自定义编译器插件。
> 
{style="note"}

### 前端插件 API {id="frontend-plugin-api"}

前端插件 API（也称为前端中间表示，FIR）具有以下用于自定义解析的专用扩展点：

| 扩展名称 | 说明 |
|----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|------------------------------------------------------------------------------------------|
| [`FirAdditionalCheckersExtension`](https://github.com/JetBrains/kotlin/blob/master/compiler/fir/checkers/src/org/jetbrains/kotlin/fir/analysis/extensions/FirAdditionalCheckersExtension.kt) | 添加自定义编译器检查器。 |
| [`FirDeclarationGenerationExtension`](https://github.com/JetBrains/kotlin/blob/master/compiler/fir/providers/src/org/jetbrains/kotlin/fir/extensions/FirDeclarationGenerationExtension.kt)   | 生成新声明。 |
| [`FirExtensionSessionComponent`](https://github.com/JetBrains/kotlin/blob/master/compiler/fir/tree/src/org/jetbrains/kotlin/fir/extensions/FirExtensionSessionComponent.kt)                  | 在 `FirSession` 中注册供插件其他部分使用的自定义组件。 |
| [`FirFunctionTypeKindExtension`](https://github.com/JetBrains/kotlin/blob/master/compiler/fir/tree/src/org/jetbrains/kotlin/fir/extensions/FirFunctionTypeKindExtension.kt)                  | 定义新的函数类型族。 |
| [`FirMetadataSerializerPlugin`](https://github.com/JetBrains/kotlin/blob/master/compiler/fir/fir-serialization/src/org/jetbrains/kotlin/fir/serialization/FirMetadataSerializerPlugin.kt)    | 读取并向声明元数据写入信息。 |
| [`FirStatusTransformerExtension`](https://github.com/JetBrains/kotlin/blob/master/compiler/fir/resolve/src/org/jetbrains/kotlin/fir/extensions/FirStatusTransformerExtension.kt)             | 修改声明状态特性（例如可见性或模态）。 |
| [`FirSupertypeGenerationExtension`](https://github.com/JetBrains/kotlin/blob/master/compiler/fir/resolve/src/org/jetbrains/kotlin/fir/extensions/FirSupertypeGenerationExtension.kt)         | 为现有类添加新的超类型。 |
| [`FirTypeAttributeExtension`]( https://github.com/JetBrains/kotlin/blob/master/compiler/fir/tree/src/org/jetbrains/kotlin/fir/extensions/FirTypeAttributeExtension.kt)                       | 根据类型注解为特定类型添加特殊特性。 |

#### IDE 集成 {id="ide-integration"}

解析的更改会影响代码高亮显示和建议等 IDE 行为，因此让插件与 IDE 保持兼容非常重要。IntelliJ IDEA 和 Android Studio 的每个版本都包含一个 Kotlin 编译器的开发版本。该版本专用于 IDE，并且与已发布的 Kotlin 编译器在二进制层面上不兼容。因此，当您更新 IDE 时，还需要更新编译器插件以使其继续正常工作。出于这个原因，社区插件默认不会被加载。

为确保自定义编译器插件能够在不同的 IDE 版本上正常工作，请针对各个 IDE 版本对其进行测试，并修复发现的任何问题。

为了简化对多个 IDE 版本的支持，我们正在开发一个[适用于 Kotlin 编译器插件的实验性 devkit](https://github.com/Kotlin/compiler-plugin-dev-kit)。您现在可以试用该 devkit 并在我们的[问题跟踪器](https://youtrack.jetbrains.com/issue/KT-82617)中分享您的反馈。

### 后端插件 API {id="backend-plugin-api"}

> 在不降低 IDE 或调试器性能的前提下正确开发后端插件并非易事，因此请谨慎且保守地进行更改。
> 
{style="warning"}

后端插件 API（也称为 IR）仅有一个扩展点：[`IrGenerationExtension`](https://github.com/JetBrains/kotlin/blob/master/compiler/ir/backend.common/src/org/jetbrains/kotlin/backend/common/extensions/IrGenerationExtension.kt)。使用此扩展点并重写 `generate()` 函数，即可为前端已生成的声明添加主体，或修改现有声明的主体。

通过此扩展点所做的更改**未经编译器检查**。您必须确保您的更改不会破坏编译器在此阶段的预期。例如，您可能会不小心引入无效类型、不正确的函数引用，或者超出正确作用域的引用。

#### 探索后端插件代码 {id="explore-backend-plugin-code"}

您可以探索 Kotlin 序列化插件的代码，了解后端插件编译器代码在实践中的样貌。例如，[`SerializableCompanionIrGenerator.kt`](https://github.com/JetBrains/kotlin/blob/master/plugins/kotlinx-serialization/kotlinx-serialization.backend/src/org/jetbrains/kotlinx/serialization/compiler/backend/ir/SerializerIrGenerator.kt) 为关键序列化器成员填充缺失的主体。其中一个示例是 [`generateChildSerializersGetter()`](https://github.com/JetBrains/kotlin/blob/9cfa558902abc13d245c825717026af63ef82dd2/plugins/kotlinx-serialization/kotlinx-serialization.backend/src/org/jetbrains/kotlinx/serialization/compiler/backend/ir/SerializerIrGenerator.kt#L242) 函数，它会收集 `KSerializer` 表达式列表并将其作为数组返回。

#### 检查后端插件代码中的问题 {id="check-your-backend-plugin-code-for-problems"}

您可以通过以下三种方式检查后端插件代码中的问题：

1. **验证 IR**

    构建 IR 树并启用 `Xverify-ir` 编译器选项。该选项对编译速度有性能影响，因此请仅在测试期间使用。

2. **转储并比较 IR 输出**

    在 IR lowering 编译阶段之后，使用 `-Xphases-to-dump-before=ExternalPackageParentPatcherLowering` 编译器选项创建转储文件。对于 JVM 后端，请使用 `-Xdump-directory=<your-file-directory>` 编译器选项配置转储目录。手动编写预期代码，生成另一个转储文件，并对比两者以查看是否存在差异。

3. **调试编译器代码**

    在 `convertToIr.kt` 文件中，向 `convertToIrAndActualize()` 函数添加断点，并以调试模式运行编译器，以便在编译期间获取更详细的信息。

### 测试您的插件 {id="test-your-plugin"}

实现插件后，请对其进行全面测试。[Kotlin 编译器插件模板](https://github.com/Kotlin/compiler-plugin-template)已配置为使用 [Kotlin 编译器测试框架](https://github.com/JetBrains/kotlin/blob/master/compiler/test-infrastructure/ReadMe.md)。您可以在以下目录中添加测试：

* `compiler-plugin/testData`
* 用于代码生成测试的 `compiler-plugin/testData/box`
* 用于诊断测试的 `compiler-plugin/testData/diagnostics`

当测试运行时，该框架会：

1. 解析测试源文件。例如 [`anotherBoxTest.kt`](https://github.com/Kotlin/compiler-plugin-template/blob/master/compiler-plugin/testData/box/anotherBoxTest.kt)
2. 为每个文件构建 FIR 和 IR。
3. 将这些内容写入文本转储文件。例如 [`anotherBoxTest.fir.txt`](https://github.com/Kotlin/compiler-plugin-template/blob/master/compiler-plugin/testData/box/anotherBoxTest.fir.txt) 和 [`anotherBoxTest.fir.ir.txt`](https://github.com/Kotlin/compiler-plugin-template/blob/master/compiler-plugin/testData/box/anotherBoxTest.fir.ir.txt)。
4. 将这些文件与之前创建的文件（如果存在）进行比较。

您可以使用这些文件来检查生成的差异（diff）中是否存在非预期的更改。如果没有问题，新的转储文件将成为您最新的_基准（golden）_文件：一个经过批准且值得信赖的基准源，可用于与未来的更改进行比对。

### 获取帮助 {id="get-help"}

如果在开发自定义编译器插件时遇到问题，可以在 [Kotlin Slack](https://surveys.jetbrains.com/s3/kotlin-slack-sign-up) 的 [#compiler](https://slack-chats.kotlinlang.org/c/compiler) 频道中与我们联系。我们无法保证一定能提供解决方案，但会尽力协助。