[//]: # (title: 委托属性)

对于某些常见种类的属性，尽管你可以在每次需要时手动实现它们，但将其只实现一次并添加到库中供日后复用会更有帮助。例如：

* *_延迟_*属性：仅在首次访问时计算其值。
* *_可观察_*属性：侦听器会收到该属性变化的通知。
* 将属性存储在 *映射（map）* 中，而不是为每个属性使用单独的字段。

为了涵盖这些（以及其他）情况，Kotlin 支持*委托属性*：

```kotlin
class Example {
    var p: String by Delegate()
}
```

语法为：`val/var <property name>: <Type> by <expression>`。`by` 后面的表达式即为*委托*，因为该属性对应的 `get()`（以及 `set()`）将被委托给它的 `getValue()` 和 `setValue()` 方法。
属性委托不必实现接口，但必须提供 `getValue()` 函数（对于 `var` 属性还需提供 `setValue()`）。

例如：

```kotlin
import kotlin.reflect.KProperty

class Delegate {
    operator fun getValue(thisRef: Any?, property: KProperty<*>): String {
        return "$thisRef, thank you for delegating '${property.name}' to me!"
    }
 
    operator fun setValue(thisRef: Any?, property: KProperty<*>, value: String) {
        println("$value has been assigned to '${property.name}' in $thisRef.")
    }
}
```

当你读取委托给 `Delegate` 实例的 `p` 时，会调用 `Delegate` 的 `getValue()` 函数。
它的第一个形参是你从中读取 `p` 的对象，第二个形参包含对 `p` 本身的描述（例如，你可以获取它的名称）。

```kotlin
val e = Example()
println(e.p)
```

输出如下：

```
Example@33a17727, thank you for delegating 'p' to me!
```

类似地，当你为 `p` 赋值时，会调用 `setValue()` 函数。前两个形参相同，第三个形参保存所赋的值：

```kotlin
e.p = "NEW"
```

输出如下：
 
```
NEW has been assigned to 'p' in Example@33a17727.
```

委托对象的要求规范可以在[下文](#property-delegate-requirements)中找到。

你可以在函数或代码块内部声明委托属性；它不必是类的成员。
可以在[下文的示例](#local-delegated-properties)中查看。

## 标准委托 {id="standard-delegates"}

Kotlin 标准库为几种有用的委托提供了工厂方法。

### 延迟属性 {id="lazy-properties"}

[`lazy()`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin/lazy.html) 是一个接受 lambda 表达式并返回 `Lazy<T>` 实例的函数，该实例可作为实现延迟属性的委托。
首次调用 `get()` 会执行传递给 `lazy()` 的 lambda 表达式并记录结果。
后续对 `get()` 的调用只需返回记录的结果。

```kotlin
val lazyValue: String by lazy {
    println("computed!")
    "Hello"
}

fun main() {
    println(lazyValue)
    println(lazyValue)
}
```
{kotlin-runnable="true"}

默认情况下，延迟属性的求值是*同步的（synchronized）*：该值仅在一个线程中计算，但所有线程都会看到相同的值。如果不要求初始化委托的同步性以允许多个线程同时执行它，可以将 `LazyThreadSafetyMode.PUBLICATION` 作为参数传递给 `lazy()`。

如果你能确保初始化始终发生在与使用该属性相同的线程中，可以使用 `LazyThreadSafetyMode.NONE`。它不会产生任何线程安全保证和相关的开销。

### 可观察属性 {id="observable-properties"}

[`Delegates.observable()`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.properties/-delegates/observable.html) 接受两个实参：初始值和用于修改的处理程序。

每当你为该属性赋值时（在赋值执行*之后*）都会调用该处理程序。它有三个形参：被赋值的属性、旧值和新值：

```kotlin
import kotlin.properties.Delegates

class User {
    var name: String by Delegates.observable("<no name>") {
        prop, old, new ->
        println("$old -> $new")
    }
}

fun main() {
    val user = User()
    user.name = "first"
    user.name = "second"
}
```
{kotlin-runnable="true"}

如果你想拦截赋值并*否决（veto）*它们，可以使用 [`vetoable()`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.properties/-delegates/vetoable.html) 代替 `observable()`。
传递给 `vetoable` 的处理程序将在新属性值赋值*之前*被调用。

## 委托给另一个属性 {id="delegating-to-another-property"}

属性可以将其 getter 和 setter 委托给另一个属性。这种委托既可用于顶层属性，也可用于类属性（成员属性和扩展属性）。委托属性可以是：
* 顶层属性
* 同一个类的成员属性或扩展属性
* 另一个类的成员属性或扩展属性

要将一个属性委托给另一个属性，请在委托名称中使用 `::` 限定符，例如 `this::delegate` 或 `MyClass::delegate`。

```kotlin
var topLevelInt: Int = 0
class ClassWithDelegate(val anotherClassInt: Int)

class MyClass(var memberInt: Int, val anotherClassInstance: ClassWithDelegate) {
    var delegatedToMember: Int by this::memberInt
    var delegatedToTopLevel: Int by ::topLevelInt
    
    val delegatedToAnotherClass: Int by anotherClassInstance::anotherClassInt
}
var MyClass.extDelegated: Int by ::topLevelInt
```

这在以向后兼容的方式重命名属性时非常有用，例如：引入一个新属性，用 `@Deprecated` 注解标记旧属性，并将其实现委托给新属性。

```kotlin
class MyClass {
   var newName: Int = 0
   @Deprecated("Use 'newName' instead", ReplaceWith("newName"))
   var oldName: Int by this::newName
}
fun main() {
   val myClass = MyClass()
   // Notification: 'oldName: Int' is deprecated.
   // Use 'newName' instead
   myClass.oldName = 42
   println(myClass.newName) // 42
}
```
{kotlin-runnable="true" kotlin-min-compiler-version="1.4"}

## 将属性存储在映射中 {id="storing-properties-in-a-map"}

一个常见的用例是将属性的值存储在映射（map）中。
这在解析 JSON 或执行其他动态任务等应用程序场景中经常出现。
在这种情况下，你可以使用 map 实例本身作为委托属性的委托。

```kotlin
class User(val map: Map<String, Any?>) {
    val name: String by map
    val age: Int     by map
}
```

在此示例中，构造函数接受一个 map：

```kotlin
val user = User(mapOf(
    "name" to "John Doe",
    "age"  to 25
))
```

委托属性通过与属性名称关联的字符串键从该 map 中获取值：

```kotlin
class User(val map: Map<String, Any?>) {
    val name: String by map
    val age: Int     by map
}

fun main() {
    val user = User(mapOf(
        "name" to "John Doe",
        "age"  to 25
    ))
//sampleStart
    println(user.name) // 输出 "John Doe"
    println(user.age)  // 输出 25
//sampleEnd
}
```
{kotlin-runnable="true"}

如果使用 `MutableMap` 代替只读的 `Map`，这也同样适用于 `var` 属性：

```kotlin
class MutableUser(val map: MutableMap<String, Any?>) {
    var name: String by map
    var age: Int     by map
}
```

## 局部委托属性 {id="local-delegated-properties"}

你可以将局部变量声明为委托属性。
例如，你可以让局部变量延迟加载：

```kotlin
fun example(computeFoo: () -> Foo) {
    val memoizedFoo by lazy(computeFoo)

    if (someCondition && memoizedFoo.isValid()) {
        memoizedFoo.doSomething()
    }
}
```

`memoizedFoo` 变量仅在首次访问时计算。
如果 `someCondition` 不满足，该变量根本不会被计算。

## 属性委托要求 {id="property-delegate-requirements"}

对于*只读*属性（`val`），委托应提供带有以下形参的 `getValue()` operator 函数：

* `thisRef` 必须与*属性所有者*的类型相同，或是其超类型（对于扩展属性，应为被扩展的类型）。
* `property` 必须是 `KProperty<*>` 类型或其超类型。

`getValue()` 必须返回与属性相同的类型（或其子类型）。

```kotlin
class Resource

class Owner {
    val valResource: Resource by ResourceDelegate()
}

class ResourceDelegate {
    operator fun getValue(thisRef: Owner, property: KProperty<*>): Resource {
        return Resource()
    }
}
```

对于*可变*属性（`var`），委托还必须提供带有以下形参的 `setValue()` operator 函数：

* `thisRef` 必须与*属性所有者*的类型相同，或是其超类型（对于扩展属性，应为被扩展的类型）。
* `property` 必须是 `KProperty<*>` 类型或其超类型。
* `value` 必须与属性相同的类型（或其超类型）。
 
```kotlin
class Resource

class Owner {
    var varResource: Resource by ResourceDelegate()
}

class ResourceDelegate(private var resource: Resource = Resource()) {
    operator fun getValue(thisRef: Owner, property: KProperty<*>): Resource {
        return resource
    }
    operator fun setValue(thisRef: Owner, property: KProperty<*>, value: Any?) {
        if (value is Resource) {
            resource = value
        }
    }
}
```

`getValue()` 和/或 `setValue()` 函数既可以作为委托类的成员函数提供，也可以作为扩展函数提供。
当需要将属性委托给原本未提供这些函数的对象时，后者非常方便。
这两个函数都需要使用 `operator` 关键字进行标记。

通过使用 Kotlin 标准库中的 `ReadOnlyProperty` 和 `ReadWriteProperty` 接口，你可以将委托创建为匿名对象，而无需创建新类。
它们提供了所需的方法：`getValue()` 在 `ReadOnlyProperty` 中声明；`ReadWriteProperty` 继承它并添加了 `setValue()`。这意味着在任何需要 `ReadOnlyProperty` 的地方，都可以传递 `ReadWriteProperty`。

```kotlin
fun resourceDelegate(resource: Resource = Resource()): ReadWriteProperty<Any?, Resource> =
    object : ReadWriteProperty<Any?, Resource> {
        var curValue = resource 
        override fun getValue(thisRef: Any?, property: KProperty<*>): Resource = curValue
        override fun setValue(thisRef: Any?, property: KProperty<*>, value: Resource) {
            curValue = value
        }
    }

val readOnlyResource: Resource by resourceDelegate()  // ReadWriteProperty 作为 val
var readWriteResource: Resource by resourceDelegate()
```

## 委托属性的转换规则 {id="translation-rules-for-delegated-properties"}

在底层，Kotlin 编译器会为某些种类的委托属性生成辅助属性，然后委托给它们。

> 出于优化的目的，编译器在[若干情况下*不会*生成辅助属性](#optimized-cases-for-delegated-properties)。
> 请参阅[委托给另一个属性](#translation-rules-when-delegating-to-another-property)的示例来了解此项优化。
>
{style="note"}

例如，对于属性 `prop`，它会生成隐藏属性 `prop$delegate`，访问器的代码只需委托给该附加属性：

```kotlin
class C {
    var prop: Type by MyDelegate()
}

// 编译器实际生成的代码如下：
class C {
    private val prop$delegate = MyDelegate()
    var prop: Type
        get() = prop$delegate.getValue(this, this::prop)
        set(value: Type) = prop$delegate.setValue(this, this::prop, value)
}
```

Kotlin 编译器在实参中提供了有关 `prop` 的所有必要信息：第一个实参 `this` 引用外部类 `C` 的实例，`this::prop` 是描述 `prop` 本身的 `KProperty` 类型的反射对象。

### 委托属性的优化情况 {id="optimized-cases-for-delegated-properties"}

如果委托满足以下情况，则会省略 `$delegate` 字段：
* 引用属性：

  ```kotlin
  class C<Type> {
      private var impl: Type = ...
      var prop: Type by ::impl
  }
  ```

* 命名对象（Named object）：

  ```kotlin
  object NamedObject {
      operator fun getValue(thisRef: Any?, property: KProperty<*>): String = ...
  }

  val s: String by NamedObject
  ```

* 在同一模块中带有支持字段且具有默认 getter 的 final `val` 属性：

  ```kotlin
  val impl: ReadOnlyProperty<Any?, String> = ...

  class A {
      val s: String by impl
  }
  ```

* 常量表达式、枚举条目、`this`、`null`。`this` 的示例：

  ```kotlin
  class A {
      operator fun getValue(thisRef: Any?, property: KProperty<*>) ...
 
      val s by this
  }
  ```

### 委托给另一个属性时的转换规则 {id="translation-rules-when-delegating-to-another-property"}

当委托给另一个属性时，Kotlin 编译器会生成对所引用属性的直接访问。
这意味着编译器不会生成 `prop$delegate` 字段。这种优化有助于节省内存。

以如下代码为例：

```kotlin
class C<Type> {
    private var impl: Type = ...
    var prop: Type by ::impl
}
```

`prop` 变量的属性访问器会直接调用 `impl` 变量，跳过委托属性的 `getValue` 和 `setValue` 运算符，因此不需要 `KProperty` 引用对象。

对于上述代码，编译器生成以下代码：

```kotlin
class C<Type> {
    private var impl: Type = ...

    var prop: Type
        get() = impl
        set(value) {
            impl = value
        }
    
    fun getProp$delegate(): Type = impl // 此方法仅用于反射
}
```

## 提供委托 {id="providing-a-delegate"}

通过定义 `provideDelegate` 运算符，你可以扩展创建属性实现所委托对象的逻辑。如果 `by` 右侧使用的对象将 `provideDelegate` 定义为成员函数或扩展函数，则将调用该函数来创建属性委托实例。

`provideDelegate` 的可能用例之一是在属性初始化时检查其一致性。

例如，若要在绑定之前检查属性名称，可以编写如下代码：

```kotlin
class ResourceDelegate<T> : ReadOnlyProperty<MyUI, T> {
    override fun getValue(thisRef: MyUI, property: KProperty<*>): T { ... }
}
    
class ResourceLoader<T>(id: ResourceID<T>) {
    operator fun provideDelegate(
            thisRef: MyUI,
            prop: KProperty<*>
    ): ReadOnlyProperty<MyUI, T> {
        checkProperty(thisRef, prop.name)
        // 创建委托
        return ResourceDelegate()
    }

    private fun checkProperty(thisRef: MyUI, name: String) { ... }
}

class MyUI {
    fun <T> bindResource(id: ResourceID<T>): ResourceLoader<T> { ... }

    val image by bindResource(ResourceID.image_id)
    val text by bindResource(ResourceID.text_id)
}
```

`provideDelegate` 的形参与 `getValue` 相同：

* `thisRef` 必须与*属性所有者*的类型相同，或是其超类型（对于扩展属性，应为被扩展的类型）；
* `property` 必须是 `KProperty<*>` 类型或其超类型。

在创建 `MyUI` 实例期间，会对每个属性调用 `provideDelegate` 方法，并立即执行必要的验证。

如果不具备拦截属性与其委托之间绑定的能力，要实现相同的功能，你必须显式传递属性名称，这并不怎么方便：

```kotlin
// 在没有 "provideDelegate" 功能的情况下检查属性名称
class MyUI {
    val image by bindResource(ResourceID.image_id, "image")
    val text by bindResource(ResourceID.text_id, "text")
}

fun <T> MyUI.bindResource(
        id: ResourceID<T>,
        propertyName: String
): ReadOnlyProperty<MyUI, T> {
    checkProperty(this, propertyName)
    // 创建委托
}
```

在生成的代码中，会调用 `provideDelegate` 方法来初始化辅助属性 `prop$delegate`。
将属性声明 `val prop: Type by MyDelegate()` 的生成代码与[上文](#translation-rules-for-delegated-properties)（不存在 `provideDelegate` 方法时）生成的代码进行对比：

```kotlin
class C {
    var prop: Type by MyDelegate()
}

// 当 'provideDelegate' 函数可用时，
// 编译器会生成此代码：
class C {
    // 调用 "provideDelegate" 来创建附加的 "delegate" 属性
    private val prop$delegate = MyDelegate().provideDelegate(this, this::prop)
    var prop: Type
        get() = prop$delegate.getValue(this, this::prop)
        set(value: Type) = prop$delegate.setValue(this, this::prop, value)
}
```

请注意，`provideDelegate` 方法仅影响辅助属性的创建，不会影响为 getter 或 setter 生成的代码。

利用标准库中的 `PropertyDelegateProvider` 接口，你无需创建新类即可创建委托提供程序。

```kotlin
val provider = PropertyDelegateProvider { thisRef: Any?, property ->
    ReadOnlyProperty<Any?, Int> {_, property -> 42 }
}
val delegate: Int by provider
```