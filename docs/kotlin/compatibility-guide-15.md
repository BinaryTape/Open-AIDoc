[//]: # (title: Kotlin 1.5.x 兼容性指南)

_[保持语言的现代性](kotlin-evolution-principles.md)_ 与 _[舒适的更新体验](kotlin-evolution-principles.md)_ 是 Kotlin 语言设计的基本原则。前者指出应当移除阻碍语言演进的结构，而后者指出此类移除应当事先充分沟通，以使代码迁移尽可能顺畅。

虽然大多数语言变更已经通过其他途径（例如更新更新日志或编译器警告）公布，但本文档对它们进行了汇总，为从 Kotlin 1.4 迁移到 Kotlin 1.5 提供了完整的参考。

## 基本术语 {id="basic-terms"}

在本文档中，我们介绍了以下几种兼容性：

- _源码 (source)_：源码不兼容的变更会阻止原本可以正常编译（没有错误或警告）的代码继续编译
- _二进制 (binary)_：如果互换两个二进制构件不会导致加载或链接错误，则称它们是二进制兼容的
- _行为 (behavioral)_：如果同一程序在应用变更前后表现出不同的行为，则称该变更为行为不兼容

请注意，这些定义仅针对纯 Kotlin。从其他语言角度（例如从 Java）来看 Kotlin 代码的兼容性不在本文档的讨论范围内。

## 语言与标准库 {id="language-and-stdlib"}

### 禁止在签名多态调用中使用扩展运算符 {id="forbid-spread-operator-in-signature-polymorphic-calls"}

> **问题**：[KT-35226](https://youtrack.jetbrains.com/issue/KT-35226)
>
> **组件**：核心语言
>
> **不兼容变更类型**：源码
>
> **简要概述**：Kotlin 1.5 将禁止在签名多态调用中使用扩展运算符（*）
>
> **弃用周期**：
>
> - < 1.5：针对调用站点的有问题的运算符引入警告
> - &gt;= 1.5：将该警告提升为错误，
>  可使用 `-XXLanguage:-ProhibitSpreadOnSignaturePolymorphicCall` 临时回退到 1.5 之前的行为

### 禁止包含对非抽象类自身不可见的抽象成员（internal/package-private）的非抽象类 {id="forbid-non-abstract-classes-containing-abstract-members-invisible-from-that-classes-internal-package-private"}

> **问题**：[KT-27825](https://youtrack.jetbrains.com/issue/KT-27825)
>
> **组件**：核心语言
>
> **不兼容变更类型**：源码
>
> **简要概述**：Kotlin 1.5 将禁止包含对非抽象类不可见抽象成员（internal/package-private）的非抽象类
>
> **弃用周期**：
>
> - < 1.5：针对有问题的类引入警告
> - &gt;= 1.5：将该警告提升为错误，
>  可使用 `-XXLanguage:-ProhibitInvisibleAbstractMethodsInSuperclasses` 临时回退到 1.5 之前的行为

### 禁止在 JVM 上将基于非具化类型形参的数组用作具化类型实参 {id="forbid-using-array-based-on-non-reified-type-parameters-as-reified-type-arguments-on-jvm"}

> **问题**：[KT-31227](https://youtrack.jetbrains.com/issue/KT-31227)
>
> **组件**：核心语言
>
> **不兼容变更类型**：源码
>
> **简要概述**：Kotlin 1.5 将禁止在 JVM 上将基于非具化类型形参的数组用作具化类型实参
>
> **弃用周期**：
>
> - < 1.5：针对有问题的调用引入警告
> - &gt;= 1.5：将该警告提升为错误，
>  可使用 `-XXLanguage:-ProhibitNonReifiedArraysAsReifiedTypeArguments` 临时回退到 1.5 之前的行为

### 禁止未委托给主构造函数的枚举类次构造函数 {id="forbid-secondary-enum-class-constructors-which-do-not-delegate-to-the-primary-constructor"}

> **问题**：[KT-35870](https://youtrack.jetbrains.com/issue/KT-35870)
>
> **组件**：核心语言
>
> **不兼容变更类型**：源码
>
> **简要概述**：Kotlin 1.5 将禁止未委托给主构造函数的枚举类次构造函数
>
> **弃用周期**：
>
> - < 1.5：针对有问题的构造函数引入警告
> - &gt;= 1.5：将该警告提升为错误，
>  可使用 `-XXLanguage:-RequiredPrimaryConstructorDelegationCallInEnums` 临时回退到 1.5 之前的行为

### 禁止从 private inline 函数中暴露匿名类型 {id="forbid-exposing-anonymous-types-from-private-inline-functions"}

> **问题**：[KT-33917](https://youtrack.jetbrains.com/issue/KT-33917)
>
> **组件**：核心语言
>
> **不兼容变更类型**：源码
>
> **简要概述**：Kotlin 1.5 将禁止从 private inline 函数中暴露匿名类型
>
> **弃用周期**：
>
> - < 1.5：针对有问题的构造函数引入警告
> - &gt;= 1.5：将该警告提升为错误，
>  可使用 `-XXLanguage:-ApproximateAnonymousReturnTypesInPrivateInlineFunctions` 临时回退到 1.5 之前的行为

### 禁止在进行 SAM 转换的实参之后传递未经展开的数组 {id="forbid-passing-non-spread-arrays-after-arguments-with-sam-conversion"}

> **问题**：[KT-35224](https://youtrack.jetbrains.com/issue/KT-35224)
>
> **组件**：核心语言
>
> **不兼容变更类型**：源码
>
> **简要概述**：Kotlin 1.5 将禁止在进行 SAM 转换的实参之后传递未经展开的数组
>
> **弃用周期**：
>
> - 1.3.70：针对有问题的调用引入警告
> - &gt;= 1.5：将该警告提升为错误，
>  可使用 `-XXLanguage:-ProhibitVarargAsArrayAfterSamArgument` 临时回退到 1.5 之前的行为

### 支持下划线命名的 catch 块形参的特殊语义 {id="support-special-semantics-for-underscore-named-catch-block-parameters"}

> **问题**：[KT-31567](https://youtrack.jetbrains.com/issue/KT-31567)
>
> **组件**：核心语言
>
> **不兼容变更类型**：源码
>
> **简要概述**：Kotlin 1.5 将禁止引用在 catch 块中用于省略异常形参名称的下划线符号（`_`）
>
> **弃用周期**：
>
> - 1.4.20：针对有问题的引用引入警告
> - &gt;= 1.5：将该警告提升为错误，
>  可使用 `-XXLanguage:-ForbidReferencingToUnderscoreNamedParameterOfCatchBlock` 临时回退到 1.5 之前的行为

### 将 SAM 转换的实现策略从基于匿名类改为 invokedynamic {id="change-implementation-strategy-of-sam-conversion-from-anonymous-class-based-to-invokedynamic"}

> **问题**：[KT-44912](https://youtrack.jetbrains.com/issue/KT-44912)
>
> **组件**：Kotlin/JVM
>
> **不兼容变更类型**：行为
>
> **简要概述**：自 Kotlin 1.5 起，SAM（单抽象方法）转换的实现策略将从生成匿名类更改为使用 `invokedynamic` JVM 指令
>
> **弃用周期**：
>
> - 1.5：更改 SAM 转换的实现策略，
>  可使用 `-Xsam-conversions=class` 将实现方案回退为之前使用的方案

### JVM 基于 IR 的后端存在的性能问题 {id="performance-issues-with-the-jvm-ir-based-backend"}

> **问题**：[KT-48233](https://youtrack.jetbrains.com/issue/KT-48233)
>
> **组件**：Kotlin/JVM
>
> **不兼容变更类型**：行为
>
> **简要概述**：Kotlin 1.5 默认在 Kotlin/JVM 编译器中使用[基于 IR 的后端](https://blog.jetbrains.com/kotlin/2021/02/the-jvm-backend-is-in-beta-let-s-make-it-stable-together/)。较早的语言版本仍默认使用旧后端。
>
> 在 Kotlin 1.5 中使用新编译器时，您可能会遇到一些性能下降问题。我们正在努力修复这些情况。
>
> **弃用周期**：
>
> - < 1.5：默认使用旧 JVM 后端
> - &gt;= 1.5：默认使用基于 IR 的后端。如果需要在 Kotlin 1.5 中使用旧后端，
> 请在项目的配置文件中添加以下代码行，以临时回退到 1.5 之前的行为：
>
> 在 Gradle 中：
>
> <tabs>
>
> ```kotlin
> tasks.withType<org.jetbrains.kotlin.gradle.dsl.KotlinJvmCompile> {
>   kotlinOptions.useOldBackend = true
> }
> ```
>
> ```groovy
> tasks.withType(org.jetbrains.kotlin.gradle.dsl.KotlinJvmCompile) {
>   kotlinOptions.useOldBackend = true
> }
> ```
>
> </tabs>
>
> 在 Maven 中：
>
> ```xml
> <configuration>
>     <args>
>         <arg>-Xuse-old-backend</arg>
>     </args>
> </configuration>
> ```
>
> 对此标志的支持将在未来的某个版本中移除。

### JVM 基于 IR 的后端中的新字段排序 {id="new-field-sorting-in-the-jvm-ir-based-backend"}

> **问题**：[KT-46378](https://youtrack.jetbrains.com/issue/KT-46378)
>
> **组件**：Kotlin/JVM
>
> **不兼容变更类型**：行为
>
> **简要概述**：自 1.5 版本起，Kotlin 使用[基于 IR 的后端](https://blog.jetbrains.com/kotlin/2021/02/the-jvm-backend-is-in-beta-let-s-make-it-stable-together/)，其对 JVM 字节码的排序方式有所不同：它会在类体中声明的字段之前生成构造函数中声明的字段，而在旧后端中则正好相反。这种新的排序可能会改变使用依赖于字段顺序的序列化框架（例如 Java 序列化）的程序行为。
>
> **弃用周期**：
>
> - < 1.5：默认使用旧 JVM 后端。它在构造函数中声明的字段之前生成类体中声明的字段。
> - &gt;= 1.5：默认使用新的基于 IR 的后端。在类体中声明的字段之前生成构造函数中声明的字段。作为临时通融方案，您可以在 Kotlin 1.5 中临时切换到旧后端。为此，请在项目的配置文件中添加以下代码行：
>
> 在 Gradle 中：
>
> <tabs>
>
> ```kotlin
> tasks.withType<org.jetbrains.kotlin.gradle.dsl.KotlinJvmCompile> {
>   kotlinOptions.useOldBackend = true
> }
> ```
>
> ```groovy
> tasks.withType(org.jetbrains.kotlin.gradle.dsl.KotlinJvmCompile) {
>   kotlinOptions.useOldBackend = true
> }
> ```
>
> </tabs>
>
> 在 Maven 中：
>
> ```xml
> <configuration>
>     <args>
>         <arg>-Xuse-old-backend</arg>
>     </args>
> </configuration>
> ```
>
> 对此标志的支持将在未来的某个版本中移除。

### 为委托表达式中包含泛型调用的委托属性生成为 null 性断言 {id="generate-nullability-assertion-for-delegated-properties-with-a-generic-call-in-the-delegate-expression"}

> **问题**：[KT-44304](https://youtrack.jetbrains.com/issue/KT-44304)
>
> **组件**：Kotlin/JVM
>
> **不兼容变更类型**：行为
>
> **简要概述**：自 Kotlin 1.5 起，Kotlin 编译器将为委托表达式中包含泛型调用的委托属性生成为 null 性断言
>
> **弃用周期**：
>
> - 1.5：为委托属性生成为 null 性断言（详见 issue），
>  可使用 `-Xuse-old-backend` 或 `-language-version 1.4` 临时回退到 1.5 之前的行为

### 将带有 @OnlyInputTypes 注解的泛型类型形参调用的警告转为错误 {id="turn-warnings-into-errors-for-calls-with-type-parameters-annotated-by-onlyinputtypes"}

> **问题**：[KT-45861](https://youtrack.jetbrains.com/issue/KT-45861)
>
> **组件**：核心语言
>
> **不兼容变更类型**：源码
>
> **简要概述**：Kotlin 1.5 将禁止带有无意义实参的 `contains`、`indexOf` 和 `assertEquals` 等调用，以提高类型安全性
>
> **弃用周期**：
>
> - 1.4.0：针对有问题的构造函数引入警告
> - &gt;= 1.5：将该警告提升为错误，
>  可使用 `-XXLanguage:-StrictOnlyInputTypesChecks` 临时回退到 1.5 之前的行为

### 在具有具名可变实参的调用中使用正确的实参执行顺序 {id="use-the-correct-order-of-arguments-execution-in-calls-with-named-vararg"}

> **问题**：[KT-17691](https://youtrack.jetbrains.com/issue/KT-17691)
>
> **组件**：Kotlin/JVM
>
> **不兼容变更类型**：行为
>
> **简要概述**：Kotlin 1.5 将更改具有具名可变实参（named vararg）调用中的实参执行顺序
>
> **弃用周期**：
>
> - < 1.5：针对有问题的构造函数引入警告
> - &gt;= 1.5：将该警告提升为错误，
>  可使用 `-XXLanguage:-UseCorrectExecutionOrderForVarargArguments` 临时回退到 1.5 之前的行为

### 在运算符函数调用中使用形参的默认值 {id="use-default-value-of-the-parameter-in-operator-functional-calls"}

> **问题**：[KT-42064](https://youtrack.jetbrains.com/issue/KT-42064)
>
> **组件**：Kotlin/JVM
>
> **不兼容变更类型**：行为
>
> **简要概述**：Kotlin 1.5 将在运算符调用中使用形参的默认值
>
> **弃用周期**：
>
> - < 1.5：旧行为（详见 issue）
> - &gt;= 1.5：行为已更改，
>  可使用 `-XXLanguage:-JvmIrEnabledByDefault` 临时回退到 1.5 之前的行为

### 如果常规级数为空，则在 for 循环中产生空的反向级数 {id="produce-empty-reversed-progressions-in-for-loops-if-regular-progression-is-also-empty"}

> **问题**：[KT-42533](https://youtrack.jetbrains.com/issue/KT-42533)
>
> **组件**：Kotlin/JVM
>
> **不兼容变更类型**：行为
>
> **简要概述**：如果常规级数（progression）为空，Kotlin 1.5 将在 for 循环中产生空的反向级数
>
> **弃用周期**：
>
> - < 1.5：旧行为（详见 issue）
> - &gt;= 1.5：行为已更改，
>  可使用 `-XXLanguage:-JvmIrEnabledByDefault` 临时回退到 1.5 之前的行为

### 理清 Char 到字符码及 Char 到数字的转换 {id="straighten-char-to-code-and-char-to-digit-conversions-out"}

> **问题**：[KT-23451](https://youtrack.jetbrains.com/issue/KT-23451)
>
> **组件**：kotlin-stdlib
>
> **不兼容变更类型**：源码
>
> **简要概述**：自 Kotlin 1.5 起，将 Char 转换为数字类型的方式将被弃用
>
> **弃用周期**：
>
> - 1.5：弃用 `Char.toInt()/toShort()/toLong()/toByte()/toDouble()/toFloat()` 以及如 `Long.toChar()` 等反向函数，并提供替代方案

### kotlin.text 函数中不一致的大小写无关字符比较 {id="inconsistent-case-insensitive-comparison-of-characters-in-kotlin-text-functions"}

> **问题**：[KT-45496](https://youtrack.jetbrains.com/issue/KT-45496)
>
> **组件**：kotlin-stdlib
>
> **不兼容变更类型**：行为
>
> **简要概述**：自 Kotlin 1.5 起，`Char.equals` 在不区分大小写的情况下将得到改进：首先比较字符的大写变体是否相等，然后比较这些大写变体的小写变体（而不是字符本身）是否相等
>
> **弃用周期**：
>
> - < 1.5：旧行为（详见 issue）
> - 1.5：更改 `Char.equals` 函数的行为

### 移除对默认区域性敏感的大小写转换 API {id="remove-default-locale-sensitive-case-conversion-api"}

> **问题**：[KT-43023](https://youtrack.jetbrains.com/issue/KT-43023)
>
> **组件**：kotlin-stdlib
>
> **不兼容变更类型**：源码
>
> **简要概述**：自 Kotlin 1.5 起，默认对区域性敏感的大小写转换函数（例如 `String.toUpperCase()`）将被弃用
>
> **弃用周期**：
>
> - 1.5：弃用使用默认区域性的大小写转换函数（详见 issue），并提供替代方案

### 逐步将集合 min 和 max 函数的返回值类型更改为不可为 null {id="gradually-change-the-return-type-of-collection-min-and-max-functions-to-non-nullable"}

> **问题**：[KT-38854](https://youtrack.jetbrains.com/issue/KT-38854)
>
> **组件**：kotlin-stdlib (JVM)
>
> **不兼容变更类型**：源码
>
> **简要概述**：集合 `min` 和 `max` 函数的返回值类型将在 1.6 中更改为不可为 null
>
> **弃用周期**：
>
> - 1.4：引入 `...OrNull` 函数作为同义函数，并弃用受影响的 API（详见 issue）
> - 1.5.0：将受影响 API 的弃用级别提升为错误
> - &gt;=1.6：重新引入受影响的 API，但将其返回值类型设为不可为 null

### 提高浮点类型转换为 Short 和 Byte 的弃用级别 {id="raise-the-deprecation-level-of-conversions-of-floating-point-types-to-short-and-byte"}

> **问题**：[KT-30360](https://youtrack.jetbrains.com/issue/KT-30360)
>
> **组件**：kotlin-stdlib (JVM)
>
> **不兼容变更类型**：源码
>
> **简要概述**：在 Kotlin 1.4 中以 `WARNING` 级别弃用的浮点类型向 `Short` 和 `Byte` 的转换，自 Kotlin 1.5.0 起将引发错误。
>
> **弃用周期**：
>
> - 1.4：弃用 `Double.toShort()/toByte()` 和 `Float.toShort()/toByte()` 并提供替代方案
> - 1.5.0：将弃用级别提升为错误

## 工具 {id="tools"}

### 不要在单个项目中混用多个 kotlin-test 的 JVM 变体 {id="do-not-mix-several-jvm-variants-of-kotlin-test-in-a-single-project"}

> **问题**：[KT-40225](https://youtrack.jetbrains.com/issue/KT-40225)
>
> **组件**：Gradle
>
> **不兼容变更类型**：行为
>
> **简要概述**：如果传递依赖项引入了针对不同测试框架的 `kotlin-test` 变体，则项目中可能会同时存在多个互斥的变体。从 1.5.0 开始，Gradle 将不允许同时存在针对不同测试框架的互斥 `kotlin-test` 变体。
>
> **弃用周期**：
>
> - < 1.5：允许针对不同测试框架同时存在多个互斥的 `kotlin-test` 变体
> - &gt;= 1.5：行为已更改，  
> Gradle 会抛出类似 "Cannot select module with conflict on capability..." 的异常。可能的解决方案：
>    * 使用与传递依赖项所引入的相同的 `kotlin-test` 变体和对应的测试框架。
>    * 寻找该依赖项的另一个不传递引入 `kotlin-test` 变体的变体，以便您可以使用想要使用的测试框架。
>    * 寻找该依赖项的另一个传递引入其他 `kotlin-test` 变体的变体，且该变体使用与您想要使用的相同的测试框架。
>    * 排除传递引入的测试框架。以下示例展示了如何排除 JUnit 4：
>      ```groovy
>      configurations { 
>          testImplementation.get().exclude("org.jetbrains.kotlin", "kotlin-test-junit")
>      }
>      ```
>      排除测试框架后，测试您的应用程序。如果它停止工作，请回滚排除更改，改用与库相同的测试框架，并排除您自己的测试框架。