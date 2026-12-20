# 贡献指南

我们对该项目的目标是构建一个简单、快速且安全，让您可以信赖的组件。我们深思熟虑地规划了该项目的范围，以便轻松应对常见的用例，并使其具备可扩展性，以便同样能够处理特殊的用例。

## 禁止使用生成式工具 {id="no-generative-tools"}

我们不会在源代码或文档中使用 LLM 或生成式工具。我们也不会在提交、问题和拉取请求的人际沟通中使用它们。我们相信写作即思考，并希望我们的工作经过深思熟虑。

我们要求所有贡献者也同样如此。当每个人都付出努力时，构建过程会更有乐趣。

为了维护我们项目的文化，我们将立即拒绝由 LLM 生成的贡献。屡犯者将被封禁。

该策略的一些严格限制的例外情况：

* 非英语母语者可以使用机器翻译工具，但必须予以声明。
* 本地自动补全。（避免使用按 token 计费的工具。）

编码很有趣。

## 代码贡献 {id="code-contributions"}

如果您希望向该项目贡献代码，可以通过在 GitHub 上复刻仓库并发送拉取请求来完成。

提交代码时，请尽量遵循现有的约定和样式，以使代码保持尽可能高的可读性。

## SQLDelight {id="sqldelight"}

如果您想开始参与贡献，请参阅下文针对您想贡献的 SQLDelight 具体部分的指南。如果您仍然不确定，可以在您正在查看的问题中留言，说明您遇到的困难，我们会在那里进行回复——或者为您正在尝试做的事情创建一个问题并展开讨论。

### IDE 插件 {id="ide-plugin"}

如果您想修复错误或扩展 IDE，代码变更很可能会发生在 `sqldelight-idea-plugin` 模块中。您可以使用 `./gradlew runIde` 任务测试您的更改，并可以使用 `./gradlew runIde --debug-jvm` 进行实时调试。

如果您在 IDE 中遇到了错误，但无法在示例项目中复现，您可以对您的 IDE 进行实时调试。为此，您需要安装第二个 IntelliJ。您可以使用 [Toolbox](https://www.jetbrains.com/toolbox-app/) 来完成此操作：滚动到 IDE 列表的底部并选择其他版本的 IntelliJ。

在您想要使用调试器的 IDE 中检出 SQLDelight 仓库，然后创建一个新的 `Remote` 运行配置。它会自动填充“用于远程 JVM 的命令行实参”，类似于 `-agentlib:jdwp=transport=dt_socket,server=y,suspend=n,address=5005`。复制该值，然后打开您想要调试的 IDE。选择 `Help -> Edit Custom VM Options`，并将复制的行粘贴到打开的文件末尾。重启您想要调试的 IDE，启动后打开您在其中创建了配置的 IDE，并使用您创建的远程配置附加调试器。

有关构建 IDE 插件及其功能的更多信息，请参阅 [Jetbrains 官方文档](https://jetbrains.org/intellij/sdk/docs/reference_guide/custom_language_support.html) 或加入 [Jetbrains Platform Slack](https://blog.jetbrains.com/platform/2019/10/introducing-jetbrains-platform-slack-for-plugin-developers/)。

### 驱动程序 {id="drivers"}

如果您有兴趣创建自己的驱动程序，可以在 SQLDelight 仓库之外使用 `runtime` 工件来实现。为了测试驱动程序，您可以依赖 `driver-test` 并继承 `DriverTest` 和 `TransactionTest`，以确保其按 SQLDelight 的预期工作。

#### 异步驱动程序 {id="asynchronous-drivers"}

进行异步调用的驱动程序可以通过使用 `runtime-async` 工件来实现。

### Gradle {id="gradle"}

如果您遇到了 Gradle 问题，可以先在 `sqldelight-gradle-plugin/src/test` 中创建一个类似于该目录下其他文件夹的测试固定例程来复现您的问题。如果您不知道如何修复，请随时提交包含这个未通过测试的拉取请求 (PR)！非常欢迎提供测试用例。集成测试展示了如何设置一个完整的 Gradle 项目，该项目将运行 SQLite/MySQL/PostgreSQL 等，并使用它们各自的运行时环境和 SQLDelight 执行 SQL 查询。如果您在 SQLDelight 中遇到运行时问题，请考虑向这些已有的集成测试中添加测试。

### 编译器 {id="compiler"}

SQLDelight 的编译器分为许多层——如果您只对代码生成感兴趣（而不是 SQL 的解析），那么您可以在 `sqldelight-compiler` 模块中进行贡献。如果您对解析器感兴趣，则需要向 [sql-psi](https://github.com/alecstrong/sql-psi) 贡献代码。SQLDelight 使用 [kotlinpoet](https://github.com/square/kotlinpoet) 生成 Kotlin 代码，请务必使用它的 API 来引用 Kotlin 类型，以确保导入仍然正常工作。如果您以任何方式修改了代码生成逻辑，请在发起拉取请求之前运行 `./gradlew build`，因为它会更新 `sqldelight-compiler:integration-tests` 中的集成测试。如果您想要编写集成测试（即在运行时环境中运行 SQL 查询），请在 `sqldelight-compiler:integration-tests` 中添加测试。

---

## SQL PSI {id="sql-psi"}

在下一节中，我们将介绍如何向解析器和 PSI 层贡献代码，但在开始之前，您应该阅读这篇关于[多种方言](https://www.alecstrong.com/posts/multiple-dialects/)的博客文章，以了解 [sql-psi](https://github.com/AlecStrong/sql-psi) 中的各个组成部分。与 SQLDelight 一样，如果您遇到了问题但不知道如何贡献修复或需要帮助，请在 GitHub 问题中留言或创建一个新问题以开始讨论。

对于 SQL-PSI 中的任何更改，您都需要在相应的 `core/src/test/fixtures_*` 文件夹中添加一个测试固定例程。`fixtures` 文件夹（无后缀）适用于所有方言。在您的更改合并到 sql-psi 之后，如果还需要在 SQLDelight 中进行更改，请检出 SQLDelight 上的 `sql-psi-dev` 分支并将您的拉取请求 (PR) 指向该分支。它使用 sql-psi 的快照版本，因此在 sql-psi 更改合并大约 10 分钟后，您就可以构建您的 SQLDelight 更改。

### 语法 {id="grammar"}

如果您要扩展语法，首先确定是要向现有语法中添加新规则，还是要重写 ANSI SQL 中的规则（可在 [sql.bnf](https://github.com/AlecStrong/sql-psi/blob/master/core/src/main/kotlin/com/alecstrong/sql/psi/core/sql.bnf) 中找到）。在这两种情况下，您都需要在新的语法中定义该规则，但如果需要重写 ANSI SQL 规则，请将其添加到 overrides 列表中并在该规则上设置 override 特性：

```bnf
overrides ::= my_rule

my_rule ::= SOME_TOKEN {
  override = true
}
```

规则定义的开头应完全复制/粘贴 ANSI-SQL 中的规则。要引用来自 ANSI-SQL 的规则，需要将其放在 {} 中，因此您应该将重写规则中的所有外部规则放在 {} 中：

```bnf
my_rule ::= internal_rule {external_rule} {
  override = true
}
internal_rule ::= SOME_TOKEN
```

需要注意的一点是，引用 ANSI-SQL 中的 `expr` 规则应写为 `<<expr '-1'>>`，因为它比较特殊且不能被重写。

任何想要从 ANSI SQL 使用的 token 也应当手动导入：

```bnf
{
  parserImports = [
    "static com.alecstrong.sql.psi.core.psi.SqlTypes.DELETE"
    "static com.alecstrong.sql.psi.core.psi.SqlTypes.FROM"
  ]
}
overrides ::= delete

delete ::= DELETE FROM {table_name} {
  override = true
}
```

方言不能添加自己的 token，但您可以通过用 "" 包裹来要求精确文本：

```bnf
my_rule ::= "SOME_TOKEN"
```

重写规则生成的代码必须仍符合原始规则的类型，因此请确保 `implement` 和 `extend` 原始规则的现有类型：

```bnf
my_rule ::= internal_rule {external_rule} {
  extends = "com.alecstrong.sql.psi.core.psi.impl.SqlMyRuleImpl"
  implements = "com.alecstrong.sql.psi.core.psi.SqlMyRule"
  overrides = true
}
```

要查看在语法中重写规则的示例，请查看[此拉取请求 (PR)](https://github.com/AlecStrong/sql-psi/pull/163/files)，它为 PostgreSQL 添加了 `RETURNING` 语法。

### 规则行为 {id="rule-behavior"}

通常您可能希望修改 PSI 层的行为（例如针对您希望编译失败的情况抛出错误）。为此，让您的规则使用 `mixin` 而不是 `extends`，它是一个由您编写并包含新逻辑的类：

```bnf
my_rule ::= interal_rule {external_rule} {
  mixin = "com.alecstrong.sql.psi.MyRuleMixin"
  implements = "com.alecstrong.sql.psi.core.psi.SqlMyRule"
  overrides = true
}
```

然后在该类中确保其实现了原始 ANSI SQL 类型和 SQL-PSI 基类 `SqlCompositeElementImpl`：

```
class MyRule(
  node: ASTNode
) : SqlCompositeElementImpl(node),
    SqlMyRule {
  fun annotate(annotationHolder: SqlAnnotationHolder) {
    if (internal_rule.text == "bad_text") {
      annotationHolder.createErrorAnnotation("Invalid text value", internal_rule)
    }
  }
}
```

例如，[DropIndexMixin](https://github.com/AlecStrong/sql-psi/blob/f1137ff82dd0aa77f741a09d88855fbf9b751c00/core/src/main/kotlin/com/alecstrong/sql/psi/core/psi/mixins/DropIndexMixin.kt) 验证了要删除的索引是否存在于架构中。

---

如果您对参与贡献有本文档未涵盖的问题，请随时在 SqlDelight 上提出问题或发起拉取请求 (PR)，以便我们对其进行改进！