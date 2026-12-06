[//]: # (title: 关键字与运算符)

## 硬关键字 {id="hard-keywords"}

以下词元始终被解释为关键字，不能用作标识符：

 * `as`
     - 用于[类型转换](typecasts.md#unsafe-cast-operator)。
     - 指定[导入的别名](packages.md#imports)。
 * `as?` 用于[安全类型转换](typecasts.md#unsafe-cast-operator)。
 * `break` [终止循环的执行](returns.md)。
 * `class` 声明一个[类](classes.md)。
 * `continue` [继续执行最近的外层循环的下一步](returns.md)。
 * `do` 开始一个 [do/while 循环](control-flow.md#while-loops)（具有后置条件的循环）。
 * `else` 定义在条件为 false 时执行的 [if 表达式](control-flow.md#if-expression)分支。
 * `false` 指定[布尔类型](booleans.md)的“false”值。
 * `for` 开始一个 [for 循环](control-flow.md#for-loops)。
 * `fun` 声明一个[函数](functions.md)。
 * `if` 开始一个 [if 表达式](control-flow.md#if-expression)。
 * `in`
     - 指定在 [for 循环](control-flow.md#for-loops)中迭代的对象。
     - 用作中缀运算符以检查某个值是否属于[区间](ranges.md)、集合或其他[定义了“contains”方法的实体](operator-overloading.md#in-operator)。
     - 在 [when 表达式](control-flow.md#when-expressions-and-statements)中用于相同的目的。
     - 将类型形参标记为[逆变](generics.md#declaration-site-variance)。
 * `!in`
     - 用作运算符以检查某个值是否不属于[区间](ranges.md)、集合或其他[定义了“contains”方法的实体](operator-overloading.md#in-operator)。
     - 在 [when 表达式](control-flow.md#when-expressions-and-statements)中用于相同的目的。
 * `interface` 声明一个[接口](interfaces.md)。
 * `is`
     - 检查[某个值是否具有某种类型](typecasts.md#is-and-is-operators)。
     - 在 [when 表达式](control-flow.md#when-expressions-and-statements)中用于相同的目的。
 * `!is`
     - 检查[某个值是否不具有某种类型](typecasts.md#is-and-is-operators)。
     - 在 [when 表达式](control-flow.md#when-expressions-and-statements)中用于相同的目的。
 * `null` 是表示不指向任何对象的对象引用的常量。
 * `object` 同时声明[一个类及其单一实例](object-declarations.md)。
 * `package` 指定[当前文件的包](packages.md)。
 * `return` 从[最近的外层函数或匿名函数返回](returns.md)。
 * `super`
     - [引用方法或属性的超类实现](inheritance.md#calling-the-superclass-implementation)。
     - [从次构造函数中调用超类构造函数](classes.md#inheritance)。
 * `this`
     - 引用[当前接收者](this-expressions.md)。
     - [从次构造函数中调用同类的另一个构造函数](classes.md#constructors-and-initializer-blocks)。
 * `throw` [抛出异常](exceptions.md)。
 * `true` 指定[布尔类型](booleans.md)的“true”值。
 * `try` [开始一个异常处理块](exceptions.md)。
 * `typealias` 声明一个[类型别名](type-aliases.md)。
 * `typeof` 保留供将来使用。
 * `val` 声明只读[属性](properties.md)或[局部变量](basic-syntax.md#variables)。
 * `var` 声明可变[属性](properties.md)或[局部变量](basic-syntax.md#variables)。
 * `when` 开始一个 [when 表达式](control-flow.md#when-expressions-and-statements)（执行给定的分支之一）。
 * `while` 开始一个 [while 循环](control-flow.md#while-loops)（具有前置条件的循环）。

## 软关键字 {id="soft-keywords"}

以下词元在适用的上下文中充当关键字，在其他上下文中可用作标识符：

 * `by`
     - [将接口的实现委托给另一个对象](delegation.md)。
     - [将属性访问器的实现委托给另一个对象](delegated-properties.md)。
 * `catch` 开始一个[处理特定异常类型的块](exceptions.md)。
 * `constructor` 声明[主构造函数或次构造函数](classes.md#constructors-and-initializer-blocks)。
 * `context` 为函数和属性声明[上下文形参](context-parameters.md)。
 * `delegate` 用作[注解使用处目标](annotations.md#annotation-use-site-targets)。
 * `dynamic` 在 Kotlin/JS 代码中引用[动态类型](dynamic-type.md)。
 * `field`
     - 声明[显式支持字段](properties.md#explicit-backing-fields)。
     - 用作[注解使用处目标](annotations.md#annotation-use-site-targets)。
 * `file` 用作[注解使用处目标](annotations.md#annotation-use-site-targets)。
 * `finally` 开始一个[在 try 块退出时始终执行的块](exceptions.md)。
 * `get`
     - 声明[属性的 getter](properties.md)。
     - 用作[注解使用处目标](annotations.md#annotation-use-site-targets)。
 * `import` [将来自其他包的声明导入到当前文件中](packages.md)。
 * `init` 开始一个[初始化块](classes.md#constructors-and-initializer-blocks)。
 * `param` 用作[注解使用处目标](annotations.md#annotation-use-site-targets)。
 * `property` 用作[注解使用处目标](annotations.md#annotation-use-site-targets)。
 * `receiver` 用作[注解使用处目标](annotations.md#annotation-use-site-targets)。
 * `set`
     - 声明[属性的 setter](properties.md)。
     - 用作[注解使用处目标](annotations.md#annotation-use-site-targets)。
* `setparam` 用作[注解使用处目标](annotations.md#annotation-use-site-targets)。
* `value` 与 `class` 关键字一起声明[内联类](inline-classes.md)。
* `where` 指定[泛型类型形参的约束](generics.md#upper-bounds)。

## 修饰符关键字 {id="modifier-keywords"}

以下词元在声明的修饰符列表中充当关键字，在其他上下文中可用作标识符：

 * `abstract` 将类或成员标记为[抽象的](classes.md#abstract-classes)。
 * `actual` 在[多平台项目](https://kotlinlang.org/docs/multiplatform/multiplatform-expect-actual.html)中表示平台相关的实现。
 * `annotation` 声明一个[注解类](annotations.md)。
 * `companion` 声明一个[伴生对象](object-declarations.md#companion-objects)。
 * `const` 将属性标记为[编译时常量](properties.md#compile-time-constants)。
 * `crossinline` 禁止[传递给内联函数的 lambda 表达式发生非局部返回](inline-functions.md#returns)。
 * `data` 指示编译器[为类生成规范成员](data-classes.md)。
 * `enum` 声明一个[枚举](enum-classes.md)。
 * `expect` 将声明标记为[平台相关](https://kotlinlang.org/docs/multiplatform/multiplatform-expect-actual.html)，期望在平台模块中获得实现。
 * `external` 将声明标记为在 Kotlin 外部实现（可通过 [JNI](java-interop.md#using-jni-with-kotlin) 或在 [JavaScript](js-interop.md#external-modifier) 中访问）。
 * `final` 禁止[重写成员](inheritance.md#overriding-methods)。
 * `infix` 允许使用[中缀表示法](functions.md#infix-notation)调用函数。
 * `inline` 指示编译器在调用点[内联函数以及传递给它的 lambda 表达式](inline-functions.md)。
 * `inner` 允许从[嵌套类](nested-classes.md)中引用外部类实例。
 * `internal` 将声明标记为[在当前模块中可见](visibility-modifiers.md)。
 * `lateinit` 允许[在构造函数外部初始化非空属性](properties.md#late-initialized-properties-and-variables)。
 * `noinline` 关闭[传递给内联函数的 lambda 表达式的内联化](inline-functions.md#noinline)。
 * `open` 允许[继承类或重写成员](classes.md#inheritance)。
 * `operator` 将函数标记为[运算符重载或实现约定](operator-overloading.md)。
 * `out` 将类型形参标记为[协变](generics.md#declaration-site-variance)。
 * `override` 将成员标记为[对超类成员的重写](inheritance.md#overriding-methods)。
 * `private` 将声明标记为[在当前类或文件中可见](visibility-modifiers.md)。
 * `protected` 将声明标记为[在当前类及其子类中可见](visibility-modifiers.md)。
 * `public` 将声明标记为[随处可见](visibility-modifiers.md)。
 * `reified` 将内联函数的类型形参标记为[在运行时可访问](inline-functions.md#reified-type-parameters)。
 * `sealed` 声明一个[密封类](sealed-classes.md)（限制继承的类）。
 * `suspend` 将函数或 lambda 表达式标记为挂起函数/表达式（可用作[协程](coroutines-overview.md)）。
 * `tailrec` 将函数标记为[尾递归](functions.md#tail-recursive-functions)（允许编译器将递归替换为迭代）。
 * `vararg` 允许[为形参传递可变数量的实参](functions.md#variable-number-of-arguments-varargs)。

## 特殊标识符 {id="special-identifiers"}

以下标识符由编译器在特定上下文中定义，在其他上下文中可用作常规标识符：

 * `field` 在属性访问器内部用于引用[属性的支持字段](properties.md#backing-fields)。
 * `it` 在 lambda 表达式内部用于[隐式引用其形参](lambdas.md#it-implicit-name-of-a-single-parameter)。

## 运算符与特殊符号 {id="operators-and-special-symbols"}

Kotlin 支持以下运算符和特殊符号：

 * `+`、`-`、`*`、`/`、`%` - 数学运算符
     - `*` 也用于[向 vararg 形参传递数组](functions.md#variable-number-of-arguments-varargs)。
 * `=`
     - 赋值运算符。
     - 用于指定[形参的默认值](functions.md#parameters-with-default-values)。
 * `+=`、`-=`、`*=`、`/=`、`%=` - [复合赋值运算符](operator-overloading.md#augmented-assignments)。
 * `++`、`--` - [递增与递减运算符](operator-overloading.md#increments-and-decrements)。
 * `&&`、`||`、`!` - 逻辑“与”、“或”、“非”运算符（对于按位运算，请改用相应的[中缀函数](numbers.md#bitwise-operations)）。
 * `==`、`!=` - [相等运算符](operator-overloading.md#equality-and-inequality-operators)（对于非基元类型，转换为对 `equals()` 的调用）。
 * `===`、`!==` - [引用相等运算符](equality.md#referential-equality)。
 * `<`、`>`、`<=`、`>=` - [比较运算符](operator-overloading.md#comparison-operators)（对于非基元类型，转换为对 `compareTo()` 的调用）。
 * `[`、`]` - [索引访问运算符](operator-overloading.md#indexed-access-operator)（转换为对 `get` 和 `set` 的调用）。
 * `!!` [断言表达式非空](null-safety.md#not-null-assertion-operator)。
 * `?.` 执行[安全调用](null-safety.md#safe-call-operator)（如果接收者非空，则调用方法或访问属性）。
 * `?:` 如果左侧值为空，则取右侧值（[Elvis 运算符](null-safety.md#elvis-operator)）。
 * `::` 创建[成员引用](lambdas.md#function-references)或[类引用](reflection.md#obtain-a-runtime-class)。
 * `.`
     - 访问[成员](classes.md)，包括[嵌套类](nested-classes.md)与[枚举项](enum-classes.md#working-with-enum-constants)。
     - 定义和调用[扩展](extensions.md)。
     - 限定名称与[包](packages.md)。
     - 分隔[浮点字面量](numbers.md#floating-point-types)的整数部分和小数部分。
 * `..`、`..<` 创建[区间](ranges.md)。
 * `:` 在声明中分隔名称与类型。
 * `?` 将类型标记为[可空](null-safety.md#nullable-types-and-non-nullable-types)。
 * `->`
     - 分隔 [lambda 表达式](lambdas.md#lambda-expression-syntax)的形参与函数体。
     - 分隔[函数类型](lambdas.md#function-types)中的形参与返回值类型声明。
     - 分隔 [when 表达式](control-flow.md#when-expressions-and-statements)分支的条件与分支体。
 * `@`
     - 引入[注解](annotations.md#usage)。
     - 引入或引用[循环标签](returns.md#break-and-continue-labels)。
     - 引入或引用 [lambda 标签](returns.md#return-to-labels)。
     - 引用[来自外部作用域的“this”表达式](this-expressions.md#qualified-this)。
     - 引用[外部超类](inheritance.md#calling-the-superclass-implementation)。
 * `;` 分隔同一行中的多个语句。
 * `$` 在[字符串模板](strings.md#string-templates)中引用变量或表达式。
 * `_`
     - 在 [lambda 表达式](lambdas.md#underscore-for-unused-variables)中替代未使用的形参。
     - 在[析构声明](destructuring-declarations.md#unused-variables)中替代未使用的形参。

关于运算符优先级，请参阅 Kotlin 语法中的[此参考信息](https://kotlinlang.org/grammar/#expressions)。