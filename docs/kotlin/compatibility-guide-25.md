[//]: # (title: Kotlin 2.5.x 兼容性指南)

_[保持语言现代](kotlin-evolution-principles.md)_和_[平滑更新](kotlin-evolution-principles.md)_是 Kotlin 语言设计的基本原则。前者指出应当移除阻碍语言演进的语言结构，而后者指出这种移除应当事先充分传达，以尽可能让代码迁移平稳顺利。

虽然大多数语言变更已经通过其他途径（例如更新日志或编译器警告）发布，但本文档对它们进行了汇总，为从 Kotlin 2.4 迁移到 Kotlin 2.5 提供了完整的参考。本文档还包含了与工具相关的变更信息。

## 基本术语 {id="basic-terms"}

在本文档中，我们介绍了以下几种兼容性：

- _源码（source）_：源码不兼容的变更会使过去能够正常编译（无错误或警告）的代码无法再编译通过
- _二进制（binary）_：如果互换两个二进制构件不会导致加载或链接错误，则称它们是二进制兼容的
- _行为（behavioral）_：如果同一程序在应用变更前后表现出不同的行为，则称该变更为行为不兼容

请注意，这些定义仅针对纯 Kotlin。从其他语言角度（例如从 Java）来看 Kotlin 代码的兼容性不在本文档的讨论范围之内。

## 语言 {id="language"}

<!--
### Title {id="title"}

> **Issue**: [KT-NNNNN](https://youtrack.jetbrains.com/issue/KT-NNNNN)
>
> **Component**: Core language
>
> **Incompatible change type**: source
>
> **Short summary**:
>
> **Deprecation cycle**:
>
> - 2.4.0: report a warning
> - 2.5.0: raise the warning to an error
-->

### 报告绝对不可空类型与灵活类型中的类型差异冲突 {id="report-type-variance-conflicts-in-definitely-non-nullable-and-flexible-types"}

> **问题**：[KTLC-392](https://youtrack.jetbrains.com/issue/KTLC-392)
>
> **组件**：核心语言
>
> **不兼容变更类型**：源码
>
> **简要概述**：在[绝对不可空类型](generics.md#definitely-non-nullable-types)（例如 `T & Any`）中，当类型形参所使用的位置与其声明的差异发生冲突时，编译器现在会报告差异冲突错误。对于灵活类型（例如从 Java 调用推断出的 `T!` 类型）内部的差异冲突，编译器现在也会报告此错误。此前，编译器不对这些类型进行检查，从而可能意外违反差异限制。
>
> **弃用周期**：
>
> - 2.5.0：对绝对不可空类型和灵活类型中的类型差异冲突报告错误

### 报告名为 `toString()`、`equals()` 或 `hashCode()` 的函数的冲突继承实现 {id="report-conflicting-inherited-implementations-of-functions-named-tostring-equals-or-hashcode"}

> **问题**：[KTLC-415](https://youtrack.jetbrains.com/issue/KTLC-415)
>
> **组件**：核心语言
>
> **不兼容变更类型**：源码
>
> **简要概述**：当一个类通过多个委托接口从公共超接口继承相同函数时，由于该类具有该函数的多个实现，编译器会报告错误。此前，对于同样具有扩展接收者或上下文参数、名为 `toString()`、`equals()` 或 `hashCode()` 的函数，编译器不会报告此错误，因为编译器将它们视为 `Any` 的对应函数。若要迁移，请在该类中显式重写该函数。
>
> **弃用周期**：
>
> - 2.5.0：对此类函数的冲突继承实现报告错误

### 禁用相等性检查后不健全的非空智能转换 {id="disable-unsound-non-null-smart-casts-after-equality-checks"}

> **问题**：[KTLC-410](https://youtrack.jetbrains.com/issue/KTLC-410)
>
> **组件**：核心语言
>
> **不兼容变更类型**：源码
>
> **简要概述**：在进行相等性（`==`）或同一性（`===`）检查后，当另一个操作数具有带可空上界的类型形参类型或来自 Java 的灵活类型时，编译器可能会将可空操作数智能转换为非空类型。这些智能转换是不健全的，并可能在运行时导致 `NullPointerException`。
>
> 现在，类型形参仅在具有非空上界时才被视为非空，灵活类型则被视为可空。因此，依赖这些智能转换的代码将不再能编译。若要迁移，请添加显式 null 检查，或使用 `@NotNull` 为相关的 Java 声明添加注解。
>
> **弃用周期**：
>
> - 2.5.0：禁用不健全的智能转换

### 报告在 `expect` 与 `actual` 注解解析后表达式上的重复注解 {id="report-repeated-annotations-on-expressions-after-expect-and-actual-annotation-resolution"}

> **问题**：[KTLC-409](https://youtrack.jetbrains.com/issue/KTLC-409)
>
> **组件**：核心语言
>
> **不兼容变更类型**：源码
>
> **简要概述**：在多平台项目中，当同一表达式上的两个注解在某个平台上解析为同一个不可重复注解类时，编译器现在会报告 `REPEATED_ANNOTATION` 错误。例如，当一个 `expect annotation class` 通过 `typealias` 声明实际化为已应用于同一表达式的另一个注解类时，就会发生这种情况。
>
> **弃用周期**：
>
> - 2.5.0：对在 `expect` 与 `actual` 注解解析后变为重复的表达式注解报告错误

### 更改无界具体化类型形参的类字面值类型 {id="change-the-type-of-class-literals-for-unbounded-reified-type-parameters"}

> **问题**：[KTLC-360](https://youtrack.jetbrains.com/issue/KTLC-360)
>
> **组件**：核心语言
>
> **不兼容变更类型**：源码
>
> **简要概述**：对于没有非空上界且具体化的类型形参 `T`，`T::class` 表达式的类型从 `KClass<T>` 变更为 `KClass<T & Any>`。先前的类型违反了 `KClass` 类型形参的上界。[`.java`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.jvm/java.html) 扩展属性的签名也更改为 `KClass<T & Any>.java: Class<T>`。
>
> `T::class` 的行为没有改变，但在极少数情况下，新类型可能会导致类型不匹配或促使编译器选择不同的重载。例如，当你将 `T::class.java` 赋值给没有显式类型的变量时，变量类型将变为 `Class<T & Any>` 而不是 `Class<T>`。若要迁移，请显式指定预期类型，例如 `val c: Class<T> = T::class.java`，或显式指定被调用函数的类型实参。
>
> **弃用周期**：
>
> - 2.5.0：为无界具体化类型形参的类字面值引入新类型

### 在使用 `!!` 运算符后保留交叉类型的上界 {id="preserve-upper-bounds-of-intersection-types-after-the-operator"}

> **问题**：[KTLC-405](https://youtrack.jetbrains.com/issue/KTLC-405)
>
> **组件**：核心语言
>
> **不兼容变更类型**：源码、二进制
>
> **简要概述**：Kotlin 修复了带有[非空断言运算符 `!!`](null-safety.md#not-null-assertion-operator)且其类型为带上界的交叉类型的表达式的类型推断。此前，编译器不会保留上界，因此对于 `fun <T : Number> select(vararg t: T): T?`，`select(1.0, 1L)!!` 的类型被近似为 `Any` 而非 `Number`。
>
> 因此，没有显式类型的声明可以获得更精确的类型。这可能会导致现有代码中出现类型不匹配，并可能在重新编译后更改公共声明的签名。若要保留先前的类型，请显式指定它。
>
> **弃用周期**：
>
> - 2.5.0：启用新行为

### 将局部声明之前的 `error` 解析为修饰符 {id="parse-error-before-local-declarations-as-a-modifier"}

> **问题**：[KTLC-420](https://youtrack.jetbrains.com/issue/KTLC-420)
>
> **组件**：核心语言
>
> **不兼容变更类型**：源码
>
> **简要概述**：[富错误提案](https://github.com/Kotlin/KEEP/blob/main/proposals/KEEP-0462-rich-errors.md)将 `error` 引入为软关键字修饰符。
> 从 Kotlin 2.5.0 开始，当一个独立的 `error` 表达式紧随局部类或局部函数声明时，解析器会将 `error` 视为该声明的修饰符，例如 `error class NoData`。
> 因此，在局部声明前使用独立 `error` 表达式的代码将不再能编译。
>
> **弃用周期**：
>
> - 2.5.0：将局部声明前的 `error` 解析为修饰符

### 规范化编译时常量求值生成的 NaN 值 {id="normalize-nan-values-produced-by-compile-time-constant-evaluation"}

> **问题**：[KTLC-419](https://youtrack.jetbrains.com/issue/KTLC-419)
>
> **组件**：核心语言
>
> **不兼容变更类型**：行为
>
> **简要概述**：当编译器将常量表达式求值为 `NaN` 时（例如在 `const val` 属性的初始值设定项中或在注解实参中），它现在始终生成标准的 `Float.NaN` 或 `Double.NaN` 位模式。此前，此类 `NaN` 值的位模式取决于编译代码所用的平台。此变更仅影响依赖 `NaN` 值确切位模式的代码（例如通过 `.toRawBits()` 函数）。
>
> 若要使用先前的行为，请添加 `-Xdo-not-normalize-nan-values-in-const-context` 编译器选项。
>
> **弃用周期**：
>
> - 2.5.0：启用新行为

### 禁止在构造函数调用中隐式使用无法访问的类型 {id="prohibit-implicit-usages-of-inaccessible-types-in-constructor-calls"}

> **问题**：[KTLC-398](https://youtrack.jetbrains.com/issue/KTLC-398)
>
> **组件**：核心语言
>
> **不兼容变更类型**：源码
>
> **简要概述**：编译器现在会在构造函数调用隐式使用来自对编译器不可用的间接依赖项中的类型时报告错误。例如，如果 `Middle` 类继承自你模块未依赖的某个模块中的 `Missing` 类，则 `Middle()` 调用将导致错误。此前，此类代码可以编译，但推断的类型取决于传递依赖项是否存在，这可能导致不一致。若要迁移，请对声明了无法访问类型的模块添加显式依赖项。
>
> 此变更紧随对不可访问类型的其他隐式引用的类似变更。有关更多信息，请参阅 [KTLC-384](compatibility-guide-24.md#forbid-implicit-references-to-inaccessible-types)。
>
> **弃用周期**：
>
> - 2.2.0：对构造函数调用中隐式使用不可访问类型报告警告
> - 2.5.0：将警告升级为错误

### 报告类型运算符与类型形参界限中的违反上界情况 {id="report-upper-bound-violations-in-type-operators-and-type-parameter-bounds"}

> **问题**：[KTLC-358](https://youtrack.jetbrains.com/issue/KTLC-358)
>
> **组件**：核心语言
>
> **不兼容变更类型**：源码
>
> **简要概述**：编译器现在会对 `as` 和 `is` 类型运算符中的类型以及类型形参界限（包括 `where` 子句）报告 `UPPER_BOUND_VIOLATED` 错误。此前，编译器不会报告这些违规情况，这可能导致无效类型和诸如 `ClassCastException` 的运行时异常。例如，对于 `interface Consumer<T : Consumer<T>>`，`Impl() as Consumer<Any>` 转换现在会导致错误，因为 `Any` 不是 `Consumer<Any>` 的子类型。
>
> **弃用周期**：
>
> - 2.3.0：对类型运算符和类型形参界限中的违反上界报告警告
> - 2.5.0：将警告升级为错误

### 禁止在枚举条目和主构造函数属性上使用 `external` 修饰符 {id="forbid-external-modifier-on-enum-entries-and-primary-constructor-properties"}

> **问题**：[KTLC-389](https://youtrack.jetbrains.com/issue/KTLC-389)
>
> **组件**：核心语言
>
> **不兼容变更类型**：源码
>
> **简要概述**：Kotlin 在任何平台上均不支持 `external` 属性。但是，编译器此前允许在枚举条目以及主构造函数中声明的属性上使用 `external` 修饰符。此类代码要么在运行时失败，要么 `external` 修饰符被忽略。现在，当你在这类情况下使用 `external` 修饰符时，编译器会报告错误。若要迁移，请移除 `external` 修饰符。
>
> **弃用周期**：
>
> - 2.4.0：在枚举条目和主构造函数属性上使用 `external` 修饰符时报告警告
> - 2.5.0：将警告升级为错误

### 禁止可调用对象引用左侧出现冲突的投影 {id="prohibit-conflicting-projections-in-the-left-hand-side-of-callable-references"}

> **问题**：[KTLC-393](https://youtrack.jetbrains.com/issue/KTLC-393)
>
> **组件**：核心语言
>
> **不兼容变更类型**：源码
>
> **简要概述**：编译器现在像检查类型引用一样检查可调用对象引用左侧的投影。如果投影与对应类型形参声明的差异冲突，编译器将报告错误。例如，对于 `interface Out<out X>`，`Out<in CharSequence>::func` 引用将导致错误。此前，此类代码可以编译，但在编译器后端失败或生成错误类型。若要迁移，请移除该投影或将其替换为 `*`。
>
> **弃用周期**：
>
> - 2.4.0：对可调用对象引用左侧的冗余投影报告警告，对冲突投影报告弃用警告
> - 2.5.0：将冲突投影的弃用警告升级为错误

### 在导入中报告外部类的弃用 {id="report-deprecations-of-outer-classes-in-imports"}

> **问题**：[KTLC-397](https://youtrack.jetbrains.com/issue/KTLC-397)
>
> **组件**：核心语言
>
> **不兼容变更类型**：源码
>
> **简要概述**：当你导入嵌套声明时，编译器现在会报告外部类的弃用。例如，如果 `C` 类已被弃用，编译器会在 `import my.C.Companion.a` 上报告弃用。此前，编译器在此类情况下不报告弃用。
>
> **弃用周期**：
>
> - 2.4.20：报告缺失的弃用；对级别为 `ERROR` 或 `HIDDEN` 的弃用报告警告
> - 2.5.0：将级别为 `ERROR` 和 `HIDDEN` 的弃用报告为错误

### 禁止在限定符的包部分使用注解、类型实参和圆括号 {id="prohibit-annotations-type-arguments-and-parentheses-on-package-parts-of-qualifiers"}

> **问题**：[KTLC-396](https://youtrack.jetbrains.com/issue/KTLC-396)
>
> **组件**：核心语言
>
> **不兼容变更类型**：源码
>
> **简要概述**：编译器现在会在限定表达式的包部分使用注解、类型实参或圆括号时报告错误，例如 `part1<Int>.part2.foo()` 或 `(@MyAnnotation part1.part2).foo()`。包不能具有类型实参或注解，也不能用作表达式，因此此类结构没有任何作用。若要迁移，请移除它们。
>
> **弃用周期**：
>
> - 2.4.20：对限定符包部分上的注解、类型实参和圆括号报告警告
> - 2.5.0：将警告升级为错误

### 禁止通过类型形参上界实现递归内联值类 {id="prohibit-recursive-inline-value-classes-through-type-parameter-upper-bounds"}

> **问题**：[KTLC-401](https://youtrack.jetbrains.com/issue/KTLC-401)
>
> **组件**：核心语言
>
> **不兼容变更类型**：源码
>
> **简要概述**：Kotlin 已经禁止基础类型为递归的内联值类，例如 `value class Rec(val x: Rec)`。编译器现在在递归通过类型形参上界传递时也会报告错误，例如 `value class V<T : V<T>>(val value: T)`。此前，此类声明的行为因后端而异：它们在 JVM 上有效，但在 Kotlin/Native 上会导致非终止编译。
>
> **弃用周期**：
>
> - 2.4.20：对通过类型形参上界递归的内联值类报告警告
> - 2.5.0：将警告升级为错误

### 在委托、复合赋值和可调用对象引用中报告伴生对象访问的弃用和选择加入错误 {id="report-deprecation-and-opt-in-errors-for-companion-object-access-in-delegates-augmented-assignments-and-callable-references"}

> **问题**：[KTLC-408](https://youtrack.jetbrains.com/issue/KTLC-408)
>
> **组件**：核心语言
>
> **不兼容变更类型**：源码
>
> **简要概述**：当类名隐式引用其伴生对象时，如果伴生对象已弃用或需要选择加入，编译器将报告弃用和选择加入错误。
> 
> 此前，当此类访问发生在属性委托中（例如 `val x by C`）、复合赋值的左侧（例如 `C += ""`）或某些可调用对象引用的左侧（例如 `C::foo`）时，编译器不会报告这些错误。
>
> **弃用周期**：
>
> - 2.4.20：对此类伴生对象访问报告弃用警告
> - 2.5.0：报告弃用和选择加入错误

### 放弃对 `-language-version=2.0` 的支持 {id="drop-support-for-language-version-2-0"}

> **问题**：[KT-86132](https://youtrack.jetbrains.com/issue/KT-86132)
>
> **组件**：编译器
>
> **不兼容变更类型**：源码
>
> **简要概述**：Kotlin 2.5.0 移除了对 `-language-version=2.0` 编译器选项的支持。
>
> **弃用周期**：
>
> - 2.3.0：在使用 `-language-version` 指定版本 2.0 时报告警告
> - 2.5.0：将警告升级为错误

### 放弃对 `-language-version=2.1` 的支持 {id="drop-support-for-language-version-2-1"}

> **问题**：[KT-86132](https://youtrack.jetbrains.com/issue/KT-86132)
>
> **组件**：编译器
>
> **不兼容变更类型**：源码
>
> **简要概述**：Kotlin 2.5.0 移除了对 `-language-version=2.1` 编译器选项的支持。
>
> **弃用周期**：
>
> - 2.4.0：在使用 `-language-version` 指定版本 2.1 时报告警告
> - 2.5.0：将警告升级为错误

### 放弃对 `-language-version=2.2` 的支持 {id="drop-support-for-language-version-2-2"}
>
> **问题**：[KT-86131](https://youtrack.jetbrains.com/issue/KT-86131)
>
> **组件**：编译器
>
> **不兼容变更类型**：源码
>
> **简要概述**：Kotlin 2.5.0 开始针对 `-language-version=2.2` 编译器选项的弃用周期。
>
> **弃用周期**：
>
> - 2.5.0：在使用 `-language-version` 指定版本 2.2 时报告警告

### 对带有 `@Unmodifiable` 和 `@UnmodifiableView` 注解的 Java 声明强制执行只读集合类型 {id="enforce-read-only-collection-types-for-java-declarations-annotated-with-unmodifiable-and-unmodifiableview"}

> **问题**：[KTLC-377](https://youtrack.jetbrains.com/issue/KTLC-377)
>
> **组件**：Kotlin/JVM
>
> **不兼容变更类型**：源码
>
> **简要概述**：Kotlin 现在将带有 `org.jetbrains.annotations.Unmodifiable` 或 `org.jetbrains.annotations.UnmodifiableView` 注解的 Java 声明中的集合类型视为只读，例如视为 `List` 而不是 `MutableList`。因此，当你将此类集合传递到需要可变集合的位置或对其调用变异函数时，编译器将报告错误。此前，此类代码可以编译，但在运行时可能会抛出异常。
>
> **弃用周期**：
>
> - 2.3.20：根据 `@Unmodifiable` 和 `@UnmodifiableView` 注解对可变性不匹配报告警告
> - 2.5.0：将警告升级为错误

### 弃用 Kotlin/Native 中的 `-generate-worker-test-runner` {id="deprecate-generate-worker-test-runner-in-kotlin-native"}

> **问题**：[KT-61582](https://youtrack.jetbrains.com/issue/KT-61582)
>
> **组件**：Kotlin/Native
>
> **不兼容变更类型**：行为
>
> **简要概述**：Kotlin/Native 编译器选项 `-generate-worker-test-runner`（或 `-trw`）已被弃用，该选项在单独的工作线程而非主线程上运行 `kotlin.test` 测试。若要迁移，请移除该选项并依赖默认的主线程测试运行程序，或者如果你的测试需要在单独的线程上执行，请直接使用已过时的 `Worker` API。
>
> **弃用周期**：
>
> - 2.5.0：在使用 `-generate-worker-test-runner`（`-trw`）时报告警告

### 移除 Kotlin/Native 中的即时 `GlobalData` 初始化 {id="remove-eager-globaldata-initialization-in-kotlin-native"}

> **问题**：[KT-80005](https://youtrack.jetbrains.com/issue/KT-80005)
>
> **组件**：Kotlin/Native
>
> **不兼容变更类型**：行为
>
> **简要概述**：移除了对 Kotlin/Native 运行时中即时 `GlobalData` 初始化的支持（在程序启动时初始化运行时，而不是在首次访问 Kotlin 时），并弃用了用于启用它的二进制选项。若要迁移，请从项目配置中移除该选项。
>
> **弃用周期**：
>
> - 2.3.0：在将该选项设置为 `true` 时报告警告
> - 2.5.0：将警告升级为错误

### 弃用 Android NDK 目标 {id="deprecate-android-ndk-targets"}

> **问题**：[KT-87873](https://youtrack.jetbrains.com/issue/KT-87873)
>
> **组件**：Kotlin/Native
>
> **不兼容变更类型**：源码
>
> **简要概述**：Android NDK 目标（`androidNativeArm32`、`androidNativeArm64`、`androidNativeX86` 和 `androidNativeX64`）已弃用，因为它们不再受到积极维护。
>
> **弃用周期**：
>
> - 2.5.0：在声明 Android NDK 目标时报告警告

## 标准库 {id="standard-library"}

### 使区间与级数的相等性对称 {id="make-equality-of-ranges-and-progressions-symmetric"}

> **问题**：[KTLC-421](https://youtrack.jetbrains.com/issue/KTLC-421)、[KT-48530](https://youtrack.jetbrains.com/issue/KT-48530)
>
> **组件**：kotlin-stdlib
>
> **不兼容变更类型**：行为
>
> **简要概述**：此前，将区间与具有相同界限且步长为 1 的级数进行比较时，返回的结果取决于操作数的顺序：`1..2 == 1..2 step 1` 返回 `false`，而 `1..2 step 1 == 1..2` 返回 `true`。
>
> 从 Kotlin 2.5.0 开始，可迭代区间（`CharRange`、`IntRange`、`LongRange`、`UIntRange` 和 `ULongRange`）使用其父级数类的 `equals()` 和 `hashCode()` 实现，因此两边的比较均返回 `true`。这可能会改变同时包含区间和级数的 Set 与 Map 的内容。区间的 `hashCode()` 值也会发生改变。
>
> **弃用周期**：
>
> - 2.5.0：启用新行为

### 弃用 `StringBuilder.append(obj: Any?)` 扩展函数 {id="deprecate-stringbuilder-append-obj-any-extension-function"}

> **问题**：[KTLC-395](https://youtrack.jetbrains.com/issue/KTLC-395)
>
> **组件**：kotlin-stdlib
>
> **不兼容变更类型**：源码
>
> **简要概述**：`StringBuilder.append(obj: Any?)` 扩展函数已被弃用。请改用 `StringBuilder.append(value: Any?)` 成员函数。此变更仅影响显式指定形参名称的调用，例如 `.append(obj = value)`，因为不带指定命名实参的调用已经解析为成员函数。若要迁移，请从调用中移除形参名称。
>
> **弃用周期**：
>
> - 1.3.70：在使用 `StringBuilder.append(obj: Any?)` 扩展函数时报告警告
> - 2.5.0：将警告升级为错误

## 工具 {id="tools"}

### 将最低要求的运行时 JDK 版本提高到 JDK 17 或更高版本 {id="raise-the-minimum-required-runtime-jdk-version-to-jdk-17-or-later"}

> **问题**：[KT-88173](https://youtrack.jetbrains.com/issue/KT-88173)
>
> **组件**：编译器
>
> **不兼容变更类型**：源码
>
> **简要概述**：从 Kotlin 2.5.0 开始，运行 Kotlin 编译器（`kotlinc` 以及 Gradle 和 Maven 构建中的 Kotlin 编译）所需的最低运行时 JDK 版本从 JDK 8 提升至 JDK 17。
>
> 若要迁移，请使用 JDK 17 或更高版本运行你的构建工具或编译器：
> * Gradle：设置 `org.gradle.java.home` 属性（通过 `-Dorg.gradle.java.home` 或 `gradle.properties`）、设置 `JAVA_HOME`，或将 JDK 17 添加到你的 `PATH` 中。注意，`jvmToolchain()` 仅配置 `-jdk-home` 和默认的 `-jvm-target`，并不配置用于运行 Gradle 守护进程的 JDK。
> * Maven：设置 `JAVA_HOME` 或将 JDK 17 添加到你的 `PATH` 中。注意，`jdkToolchain` 和 `maven-toolchains-plugin` 不会更改 Maven 进程使用的运行时 JDK。
> * 命令行（`kotlinc`）：设置 `JAVA_HOME` 或将 JDK 17 添加到你的 `PATH` 中。
>
> 升级运行时 JDK 不会影响生成的字节码版本（`jvmTarget` / `-jvm-target`）或编译类路径（`-jdk-home`）。
>
> 在低于 17 的 JDK 上运行编译器现在会导致编译错误。你可以临时通过在 Gradle 的 `compilerOptions.freeCompilerArgs`、Maven 的 `<args>` 或直接向 `kotlinc` 传递 `-Xallow-pre-17-runtime-jdk` 编译器选项来抑制此错误。
>
> **弃用周期**：
>
> - 2.5.0-Beta1：在低于 17 的 JDK 上运行 Kotlin 编译器时报告警告
> - 2.5.0-Beta2：将警告升级为错误（可使用 `-Xallow-pre-17-runtime-jdk` 临时抑制）
> - 2.5.20-Beta1：要求 JDK 17 或更高版本作为最低运行时版本，并弃用 `-Xallow-pre-17-runtime-jdk`

### 弃用 `kotlin.mpp.freeCompilerArgsForSourceSet` Gradle 属性 {id="deprecate-kotlin-mpp-freecompilerargsforsourceset-gradle-property"}

> **问题**：[KT-86611](https://youtrack.jetbrains.com/issue/KT-86611)
>
> **组件**：Gradle
>
> **不兼容变更类型**：源码
>
> **简要概述**：用于将 Kotlin 编译器实参作为字符串传递给指定 Kotlin Multiplatform 源集的 `kotlin.mpp.freeCompilerArgsForSourceSet.<source-set-name>` Gradle 属性已被弃用。请改用 [`compilerOptions.freeCompilerArgs`](gradle-compiler-options.md) DSL。如果你需要通过 Gradle 属性配置编译器实参，请在构建脚本中将你的自定义属性连接到 `compilerOptions.freeCompilerArgs` DSL。
>
> **弃用周期**：
>
> - 2.5.0：在使用 `kotlin.mpp.freeCompilerArgsForSourceSet` Gradle 属性时报告警告

### 从 Wasm JS 目标声明中移除 `ExperimentalWasmDsl` 注解 {id="remove-the-experimentalwasmdsl-annotation-from-wasm-js-target-declarations"}

> **问题**：[KT-87562](https://youtrack.jetbrains.com/issue/KT-87562)
>
> **组件**：Gradle
>
> **不兼容变更类型**：源码
>
> **简要概述**：作为 Kotlin/Wasm 稳定化的一部分，Kotlin Gradle 插件中与 `wasmJs` 目标相关的声明不再标记为 `@ExperimentalWasmDsl` 注解。你不再需要选择加入即可使用它们。
>
> **弃用周期**：
>
> - 2.5.0：从与 `wasmJs` 目标相关的声明中移除 `@ExperimentalWasmDsl` 注解

### 当 Kotlin Gradle 插件被多次加载时报告错误 {id="report-an-error-when-the-kotlin-gradle-plugin-is-loaded-multiple-times"}

> **问题**：[KT-30276](https://youtrack.jetbrains.com/issue/KT-30276)、[KT-61225](https://youtrack.jetbrains.com/issue/KT-61225)
>
> **组件**：Gradle
>
> **不兼容变更类型**：行为
>
> **简要概述**：当 Kotlin Gradle 插件在一次构建中的多个子项目或类加载器间被多次加载时，该插件现在会报告错误并导致构建失败。
>
> 为避免该错误，请确保该插件在公共父类加载器中仅加载一次，例如，在根项目的 `plugins {}` 代码块中（或在 `buildSrc` / 约定插件中）通过带有版本和 `apply false` 的方式声明该插件，并在子项目中省略显式的插件版本。
>
> **弃用周期**：
>
> - 1.3.30：当 Kotlin Gradle 插件被多次加载时报告警告
> - 2.5.0：将警告升级为错误

### 弃用 `implementationMetadataConfigurationName` 属性 {id="deprecate-implementationmetadataconfigurationname-property"}

> **问题**：[KT-55312](https://youtrack.jetbrains.com/issue/KT-55312)、[KT-80897](https://youtrack.jetbrains.com/issue/KT-80897)
>
> **组件**：Gradle
>
> **不兼容变更类型**：源码
>
> **简要概述**：`KotlinSourceSet` 接口中的 `implementationMetadataConfigurationName` 属性已被弃用。
>
> **弃用周期**：
>
> - 1.8.20：在使用 `implementationMetadataConfigurationName` 属性时报告警告
> - 2.2.0：将警告升级为错误
> - 2.3.0：隐藏该属性
> - 2.5.0：移除该属性

### 弃用 `wasm()` 目标 {id="deprecate-wasm-target"}

> **问题**：[KT-89510](https://youtrack.jetbrains.com/issue/KT-89510)
>
> **组件**：Gradle
>
> **不兼容变更类型**：源码
>
> **简要概述**：`wasm()` 目标函数已被弃用。请改用 `wasmJs()` 目标。
>
> **弃用周期**：
>
> - 2.0.0：在使用 `wasm()` 目标时报告警告
> - 2.2.0：将警告升级为错误
> - 2.5.0：移除 `wasm()` 目标函数

### 弃用 `NodeJsRootExtension` 中的属性 {id="deprecate-properties-in-nodejsrootextension"}

> **问题**：[KT-89508](https://youtrack.jetbrains.com/issue/KT-89508)
>
> **组件**：Gradle
>
> **不兼容变更类型**：源码
>
> **简要概述**：`NodeJsRootExtension` 扩展中的属性已被弃用。请改用 `NodeJsEnvSpec` 和 `WasmNodeJsEnvSpec` 扩展。与在根项目中配置的 `NodeJsRootExtension` 不同，这些扩展是按项目进行配置的。
>
> **弃用周期**：
>
> - 2.0.0：在使用 `NodeJsRootExtension` 属性时报告警告
> - 2.2.0：将警告升级为错误
> - 2.5.0：移除已弃用的属性

### 弃用 Binaryen 声明 {id="deprecate-binaryen-declarations"}

> **问题**：[KT-89509](https://youtrack.jetbrains.com/issue/KT-89509)、[KT-84258](https://youtrack.jetbrains.com/issue/KT-84258)
>
> **组件**：Gradle
>
> **不兼容变更类型**：源码
>
> **简要概述**：Kotlin Gradle 插件中以下与 Binaryen 相关的声明已被弃用：
>
> * `inputFileProperty`
> * `outputFileName`
> * `outputFileProperty`
> * `binaryenArgs`
>
> 请改用按项目配置的 `BinaryenEnvSpec` 扩展。
>
> **弃用周期**：
>
> - 2.0.0：在使用 Binaryen 声明时报告警告
> - 2.2.0：将警告升级为错误
> - 2.5.0：移除已弃用的声明

### 弃用公开的 `KotlinJsIrTarget` 构造函数 {id="deprecate-public-kotlinjsirtarget-constructor"}

> **问题**：[KT-86112](https://youtrack.jetbrains.com/issue/KT-86112)
>
> **组件**：Gradle
>
> **不兼容变更类型**：源码
>
> **简要概述**：公开的 `KotlinJsIrTarget(project: Project, platformType: KotlinPlatformType, isMpp: Boolean)` 构造函数已被弃用。你无需创建 `KotlinJsIrTarget` 的实例，因为 Kotlin Gradle 插件会在内部创建它们。
>
> **弃用周期**：
>
> - 2.4.20：在使用公开的 `KotlinJsIrTarget` 构造函数时报告警告
> - 2.5.0：将警告升级为错误

### 弃用带有 `services` 形参的 `resolveRootProject()` 函数 {id="deprecate-resolverootproject-function-with-the-services-parameter"}

> **问题**：[KT-84740](https://youtrack.jetbrains.com/issue/KT-84740)
>
> **组件**：Gradle
>
> **不兼容变更类型**：源码
>
> **简要概述**：`NpmApiExecution` 接口中带有未使用的 `services: ServiceRegistry` 形参的 `resolveRootProject()` 函数重载已被弃用。若要迁移，请使用弃用提示的 `ReplaceWith` 实参所建议的 `resolveRootProject(logger, nodeJs, packageManagerEnvironment, cliArgs)` 重载。
>
> **弃用周期**：
>
> - 2.4.0：在使用带有 `services` 形参的 `resolveRootProject()` 时报告警告
> - 2.5.0：将警告升级为错误

### 移除不使用 Build tools API 进行 Kotlin/JVM 编译的旧版模式 {id="remove-the-legacy-mode-for-kotlin-jvm-compilation-without-the-build-tools-api"}

> **问题**：[KT-85434](https://youtrack.jetbrains.com/issue/KT-85434)
>
> **组件**：Gradle
>
> **不兼容变更类型**：行为
>
> **简要概述**：Kotlin Gradle 插件继续向 [Build tools API](build-tools-api.md) 迁移，并放弃调用 Kotlin 编译器的较旧方式。Kotlin Gradle 插件现在通过 Build tools API 运行所有 Kotlin/JVM 编译。`kotlin.compiler.runViaBuildToolsApi` Gradle 属性不再起任何作用，因此你可以将其从 `gradle.properties` 文件中移除。除此之外，此变更不会影响你的构建。
>
> **弃用周期**：
>
> - 2.4.0：报告警告
> - 2.5.0：移除不使用 Build tools API 进行 Kotlin/JVM 编译的旧版模式

### 弃用 Build tools API 编译器实参中的 `contains()` 函数 {id="deprecate-contains-function-in-build-tools-api-compiler-arguments"}

> **问题**：[KT-85448](https://youtrack.jetbrains.com/issue/KT-85448)
>
> **组件**：Build tools API
>
> **不兼容变更类型**：源码、行为
>
> **简要概述**：在 [Build tools API](build-tools-api.md) 编译器实参类（例如 `JvmCompilerArguments`）上调用 `contains()` 函数已被弃用。自 Kotlin 2.3.20 起，所有编译器实参都具有默认值，因此该函数始终返回 `true`，检查实参是否存在已变得冗余。若要迁移，请移除对此函数的调用。
>
> **弃用周期**：
>
> - 2.4.0：在使用 `contains()` 函数时报告警告
> - 2.5.0：将警告升级为错误

### 禁止在 `applyArgumentStrings()` 和 `applyCommandLineArguments()` 中使用不受支持的编译器实参 {id="prohibit-unsupported-compiler-arguments-in-applyargumentstrings-and-applycommandlinearguments"}

> **问题**：[KT-85439](https://youtrack.jetbrains.com/issue/KT-85439)、[KT-85464](https://youtrack.jetbrains.com/issue/KT-85464)
>
> **组件**：Build tools API
>
> **不兼容变更类型**：行为
>
> **简要概述**：Build tools API 不再允许通过 `applyArgumentStrings()` 函数传递某些 Kotlin 编译器实参。相同的限制也适用于替代 `applyArgumentStrings()` 的 `applyCommandLineArguments()` 函数。这些实参要么与 Build tools API 自行管理的配置冲突，要么代表 Build tools API 不支持的功能：
>
> * `-Xenable-incremental-compilation`
> * `-Xrepl`
> * `-d`
> * `-expression` 及其简短形式 `-e`
> * `-include-runtime`
> * `-Xbuild-file` 及其已弃用的名称 `-module`
>
> 如果你将这些实参中的任何一个传递给 `applyArgumentStrings()`，编译将会失败。根据编译器版本以及实参验证发生的时间，Build tools API 将抛出 `CompilerArgumentsParseException` 或在编译运行时报告解析错误。此变更仅影响 Build tools API。相应的选项在 Kotlin 命令行编译器中仍然可用。
>
> 若要迁移：
>
> * 将 `-Xenable-incremental-compilation` 替换为 `JvmCompilationOperation.INCREMENTAL_COMPILATION` 配置选项。
> * 将 `-d` 替换为 `JvmPlatformToolchain.jvmCompilationOperationBuilder()` 函数的 `destinationDirectory` 形参。
> * 从对 `applyArgumentStrings()` 的调用中移除 `-Xrepl`、`-expression`（`-e`）、`-include-runtime` 和 `-Xbuild-file`（`-module`），因为 Build tools API 不支持此功能。
>
> **弃用周期**：
>
> - 2.4.0：当这些实参被传递给 `applyArgumentStrings()` 时报告警告
> - 2.5.0：将警告升级为错误

### 从 `JvmSnapshotBasedIncrementalCompilationConfiguration` 中移除 `MONOTONOUS_INCREMENTAL_COMPILE_SET_EXPANSION` 选项 {id="remove-monotonous-incremental-compile-set-expansion-option-from-jvmsnapshotbasedincrementalcompilationconfiguration"}

> **问题**：[KT-88776](https://youtrack.jetbrains.com/issue/KT-88776)
>
> **组件**：Build tools API
>
> **不兼容变更类型**：源码、行为
>
> **简要概述**：实验性选项 `JvmSnapshotBasedIncrementalCompilationConfiguration.MONOTONOUS_INCREMENTAL_COMPILE_SET_EXPANSION` 已被弃用并移除。请改用 `BaseIncrementalCompilationConfiguration.MONOTONOUS_INCREMENTAL_COMPILE_SET_EXPANSION`。
>
> **弃用周期**：
>
> - 2.4.0：在使用 `JvmSnapshotBasedIncrementalCompilationConfiguration.MONOTONOUS_INCREMENTAL_COMPILE_SET_EXPANSION` 时报告警告
> - 2.5.0：移除该选项

### 弃用 `applyArgumentStrings()` 函数 {id="deprecate-applyargumentstrings-function"}

> **问题**：[KT-86169](https://youtrack.jetbrains.com/issue/KT-86169)
>
> **组件**：Build tools API
>
> **不兼容变更类型**：源码
>
> **简要概述**：Build tools API 中的 `applyArgumentStrings()` 函数已被弃用，因为其行为不安全且不符合直觉：它会静默地将先前设置的值重置为其默认值。请改用新的 `applyCommandLineArguments()` 函数。它只设置你显式指定的值，不会影响其他选项。
>
> **弃用周期**：
>
> - 2.5.0：在使用 `applyArgumentStrings()` 函数时报告警告