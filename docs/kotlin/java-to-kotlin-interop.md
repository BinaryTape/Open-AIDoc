[//]: # (title: 在 Java 中调用 Kotlin)

在 Java 中可以轻松调用 Kotlin 代码。
例如，可以在 Java 方法中无缝创建并操作 Kotlin 类的实例。
然而，将 Kotlin 代码集成到 Java 中时，Java 与 Kotlin 之间的一些差异仍需要注意。
本页将介绍如何针对 Java 客户端定制 Kotlin 代码的互操作性。

## 属性 {id="properties"}

Kotlin 属性会被编译为以下 Java 元素：

 * 一个 getter 方法，其名称通过在属性名前添加 `get` 前缀计算得出。
 * 一个 setter 方法，其名称通过在属性名前添加 `set` 前缀计算得出（仅适用于 `var` 属性）。
 * 一个私有字段，其名称与属性名相同（仅适用于带支持字段的属性）。

例如，`var firstName: String` 会编译为以下 Java 声明：

```java
private String firstName;

public String getFirstName() {
    return firstName;
}

public void setFirstName(String firstName) {
    this.firstName = firstName;
}
```

如果属性名称以 `is` 开头，则使用不同的名称映射规则：getter 的名称与属性名相同，而 setter 的名称则是通过将 `is` 替换为 `set` 得出。
例如，对于属性 `isOpen`，getter 名为 `isOpen()`，setter 名为 `setOpen()`。
此规则适用于任何类型的属性，而不仅限于 `Boolean`。

## 包级函数 {id="package-level-functions"}

在 `org.example` 包内的 `app.kt` 文件中声明的所有函数和属性（包括扩展函数），都会被编译为名为 `org.example.AppKt` 的 Java 类的 static 方法。

```kotlin
// app.kt
package org.example

class Util

fun getTime() { /*...*/ }

```

```java
// Java
new org.example.Util();
org.example.AppKt.getTime();
```

要为生成的 Java 类设置自定义名称，可以使用 `@JvmName` 注解：

```kotlin
@file:JvmName("DemoUtils")

package org.example

class Util

fun getTime() { /*...*/ }

```

```java
// Java
new org.example.Util();
org.example.DemoUtils.getTime();
```

如果存在多个生成相同 Java 类名的文件（相同的包名以及相同的名称，或者相同的 [`@JvmName`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.jvm/-jvm-name/index.html) 注解），通常会导致错误。
不过，编译器可以生成一个单一的 Java 门面类，该类具有指定的名称，并包含来自所有同名文件的全部声明。
要启用此类门面的生成，可以在所有这些文件中使用 [`@JvmMultifileClass`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.jvm/-jvm-multifile-class/index.html) 注解。

```kotlin
// oldutils.kt
@file:JvmName("Utils")
@file:JvmMultifileClass

package org.example

fun getTime() { /*...*/ }
```

```kotlin
// newutils.kt
@file:JvmName("Utils")
@file:JvmMultifileClass

package org.example

fun getDate() { /*...*/ }
```

```java
// Java
org.example.Utils.getTime();
org.example.Utils.getDate();
```

## 实例字段 {id="instance-fields"}

如果需要将 Kotlin 属性公开为 Java 中的字段，请为其添加 [`@JvmField`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.jvm/-jvm-field/index.html) 注解。
该字段的可见性与底层属性相同。如果属性满足以下条件，即可使用 `@JvmField` 进行注解：
* 拥有支持字段
* 非 private
* 没有 `open`、`override` 或 `const` 修饰符
* 不是委托属性

```kotlin
class User(id: String) {
    @JvmField val ID = id
}
```

```java
// Java
class JavaClient {
    public String getID(User user) {
        return user.ID;
    }
}
```

[延迟初始化](properties.md#late-initialized-properties-and-variables)属性也会公开为字段。
该字段的可见性与 `lateinit` 属性 setter 的可见性相同。

## Static 字段 {id="static-fields"}

在命名对象或伴生对象中声明的 Kotlin 属性，会在该命名对象或包含伴生对象的类中拥有 static 支持字段。

通常这些字段是 private 的，但可以通过以下方式之一将其公开：

 - [`@JvmField`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.jvm/-jvm-field/index.html) 注解
 - `lateinit` 修饰符
 - `const` 修饰符
 
使用 `@JvmField` 注解此类属性会使其成为一个 static 字段，且具有与属性本身相同的可见性。

```kotlin
class Key(val value: Int) {
    companion object {
        @JvmField
        val COMPARATOR: Comparator<Key> = compareBy<Key> { it.value }
    }
}
```

```java
// Java
Key.COMPARATOR.compare(key1, key2);
// Key 类中的 public static final 字段
```

对象或伴生对象中的[延迟初始化](properties.md#late-initialized-properties-and-variables)属性拥有一个 static 支持字段，其可见性与该属性的 setter 相同。

```kotlin
object Singleton {
    lateinit var provider: Provider
}
```

```java
// Java
Singleton.provider = new Provider();
// Singleton 类中的 public static non-final 字段
```

声明为 `const` 的属性（无论在类中还是在顶层）在 Java 中都会转换为 static 字段：

```kotlin
// 文件 example.kt

object Obj {
    const val CONST = 1
}

class C {
    companion object {
        const val VERSION = 9
    }
}

const val MAX = 239
```

在 Java 中：

```java
int constant = Obj.CONST;
int max = ExampleKt.MAX;
int version = C.VERSION;
```

## Static 方法 {id="static-methods"}

Kotlin 将包级函数表示为 static 方法。
如果为命名对象或伴生对象中定义的函数添加 [`@JvmStatic`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.jvm/-jvm-static/) 注解，也可以为其生成 static 方法。

如果在伴生对象的函数上使用 `@JvmStatic`，编译器既会在外围类中生成 static 方法，也会在伴生对象中生成实例方法：

```kotlin
// Kotlin
class C {
    companion object {
        @JvmStatic fun callStatic() {}
        fun callNonStatic() {}
    }
}
```

在 Java 中，既可以在外围类上调用 `callStatic()`，也可以在伴生对象上调用，而 `callNonStatic()` 只能通过伴生对象访问：

```java
// Java
C.callStatic();              // 成功
C.callNonStatic();           // 错误：不是 static 方法
C.Companion.callStatic();    // 实例方法依然保留
C.Companion.callNonStatic(); // 成功
```

对于命名对象（单例），`@JvmStatic` 会将该函数转换为该对象类的一个 static 方法，但不会生成单独的实例方法：

```kotlin
// Kotlin
object Obj {
    @JvmStatic fun callStatic() {}
    fun callNonStatic() {}
}
```

在 Java 中，可以直接在命名对象上调用 `callStatic()` 方法，而 `callNonStatic()` 只能通过单例实例访问：

```java
// Java
Obj.callStatic();             // 成功
Obj.callNonStatic();          // 错误：不是 static 方法
Obj.INSTANCE.callNonStatic(); // 成功，通过单例实例进行调用
```

也可以为接口的伴生对象中的函数添加 `@JvmStatic` 注解。
此类函数会被编译为接口中的 static 方法：

```kotlin
interface ChatBot {
    companion object {
        @JvmStatic fun greet(username: String) {
            println("Hello, $username")
        }
    }
}
```

也可以将 `@JvmStatic` 注解应用于对象或伴生对象的属性上，从而使其 getter 和 setter 方法成为该对象或包含伴生对象的类的 static 成员。

## 接口中的默认方法 {id="default-methods-in-interfaces"}

当以 JVM 为目标时，除非[另有配置](#compatibility-modes-for-default-methods)，否则 Kotlin 会将接口中声明的函数编译为[默认方法](https://docs.oracle.com/javase/tutorial/java/IandI/defaultmethods.html)。
这些是接口中的具体方法，Java 类可以直接继承它们而无需重新实现。

以下是带有默认方法的 Kotlin 接口示例：

```kotlin
interface Robot {
    fun move() { println("~walking~") }  // 在 Java 接口中将作为默认方法
    fun speak(): Unit
}
```

默认实现可供实现该接口的 Java 类直接使用。

```java
// Java 实现
public class C3PO implements Robot {
    // 来自 Robot 的 move() 实现是隐式可用的
    @Override
    public void speak() {
        System.out.println("I beg your pardon, sir");
    }
}
```

```java
C3PO c3po = new C3PO();
c3po.move(); // 来自 Robot 接口的默认实现
c3po.speak();
```

接口的实现类可以重写默认方法。

```java
// Java
public class BB8 implements Robot {
    // 默认方法的自定义实现
    @Override
    public void move() {
        System.out.println("~rolling~");
    }

    @Override
    public void speak() {
        System.out.println("Beep-beep");
    }
}
```

### 默认方法的兼容模式 {id="compatibility-modes-for-default-methods"}

Kotlin 提供了三种模式来控制接口中的函数如何编译为 JVM 默认方法。
这些模式决定了编译器是否生成兼容性桥接以及 `DefaultImpls` 类中的 static 方法。

可以使用 `-jvm-default` 编译器选项来控制此行为：

> `-jvm-default` 编译器选项取代了已弃用的 `-Xjvm-default` 选项。
>
{style="note"}

详细了解兼容模式：

#### enable {initial-collapse-state="collapsed" collapsible="true" id="enable"}

默认行为。
在接口中生成默认实现，并包含兼容性桥接和 `DefaultImpls` 类。
此模式保持与较旧的已编译 Kotlin 代码的兼容性。

#### no-compatibility {initial-collapse-state="collapsed" collapsible="true" id="no-compatibility"}

仅在接口中生成默认实现。
跳过兼容性桥接和 `DefaultImpls` 类。
对于不与依赖 `DefaultImpls` 类的代码发生交互的新代码库，请使用此模式。
这可能会破坏与较旧 Kotlin 代码的二进制兼容性。

> 如果使用了接口委托，所有接口方法都会被委托。
>
{style="note"}

#### disable {initial-collapse-state="collapsed" collapsible="true" id="disable"}

禁用接口中的默认实现。
仅生成兼容性桥接和 `DefaultImpls` 类。

## 可见性 {id="visibility"}

Kotlin 可见性修饰符映射到 Java 的规则如下：

* `private` 成员仍为 `private`。
* `private` 顶层声明在 Java 中变为 `private` 顶层声明。如果从类内部访问，还会包含包级私有的访问器。
* `protected` 成员仍为 `protected`。

  注意：Java 允许从同一包中的其他类访问 protected 成员，而 Kotlin 不允许。
* `internal` 声明在 Java 中变为 `public`。

  Kotlin 编译器会在字节码中对 `internal` 成员的名称进行名称修饰（mangle）。这可以防止跨模块意外重写（例如，当从 Java 继承 Kotlin 类时），并允许具有相同签名的成员进行重载。

  请注意，`internal` 类的 public 成员名称不会被修饰，依然可以从 Java 中调用。
* `public` 成员仍为 `public`。

## KClass {id="kclass"}

有时需要调用带有 `KClass` 类型形参的 Kotlin 方法。
由于不存在从 `Class` 到 `KClass` 的自动转换，因此必须通过调用与 `Class<T>.kotlin` 扩展属性等效的方法来手动完成：

```kotlin
kotlin.jvm.JvmClassMappingKt.getKotlinClass(MainView.class)
```

## 使用 @JvmName 解决签名冲突 {id="handling-signature-clashes-with-jvmname"}

有时在 Kotlin 中存在具名函数，在字节码中需要为其指定不同的 JVM 名称。
最显著的例子是由*类型擦除*引起的：

```kotlin
fun List<String>.filterValid(): List<String>
fun List<Int>.filterValid(): List<Int>
```

这两个函数无法同时定义，因为它们的 JVM 签名相同：`filterValid(Ljava/util/List;)Ljava/util/List;`。
如果确实希望它们在 Kotlin 中具有相同的名称，可以使用 [`@JvmName`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.jvm/-jvm-name/index.html) 注解其中一个（或两者），并将不同的名称作为实参传入：

```kotlin
fun List<String>.filterValid(): List<String>

@JvmName("filterValidInt")
fun List<Int>.filterValid(): List<Int>
```

在 Kotlin 中，它们都可以通过相同的名称 `filterValid` 访问，但在 Java 中则是 `filterValid` 和 `filterValidInt`。

当需要同时拥有属性 `x` 和函数 `getX()` 时，也可以使用相同的技巧：

```kotlin
val x: Int
    @JvmName("getX_prop")
    get() = 15

fun getX() = 10
```

要为未显式实现 getter 和 setter 的属性更改所生成访问器方法的名称，可以使用 `@get:JvmName` 和 `@set:JvmName`：

```kotlin
@get:JvmName("x")
@set:JvmName("changeX")
var x: Int = 23
```

## 生成重载 {id="overloads-generation"}

通常，如果编写了带有默认形参值的 Kotlin 函数，它在 Java 中仅以包含所有形参的完整签名形式可见。

可以使用 [`@IntroducedAt`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin/-introduced-at/) 注解或 [`@JvmOverloads`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.jvm/-jvm-overloads/index.html) 注解为可选形参生成重载。

当向已发布的 API 添加新的可选形参，并希望生成的重载能反映引入每个形参的版本时，请使用 `@IntroducedAt`。
编译器使用此信息自动生成相应的隐藏重载。

这为您提供了基于版本的重载生成机制，并有助于为针对库较早版本编译的调用方保留二进制兼容性。

以下是一个 `Button()` 函数在多个 API 版本中接收多个可选形参的示例：

```kotlin
fun Button(
    label: String = "",
    color: Color = DefaultColor,
    @IntroducedAt("1.1") borderColor: Color = DefaultBorderColor,
    @IntroducedAt("1.2") borderStyle: Style = DefaultBorderStyle,
    @IntroducedAt("1.2") borderWidth: Int = 1,
    onClick: () -> Unit
) {
    // 函数体
}
```

根据这些版本，编译器会为原始 API 以及引入新可选形参的每个 API 版本生成隐藏重载：

```kotlin
// 原始 API
Button(
    label: String,
    color: Color,
    onClick: () -> Unit
)

// 1.1 版本
Button(
    label: String,
    color: Color,
    borderColor: Color,
    onClick: () -> Unit
)

// 1.2 版本
Button(
    label: String,
    color: Color,
    borderColor: Color,
    borderStyle: Style,
    borderWidth: Int,
    onClick: () -> Unit
)
```

如果希望向 Java 调用方公开多个重载，也可以使用 [`@JvmOverloads`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.jvm/-jvm-overloads/index.html) 注解。

该注解同样适用于构造函数、static 方法等。它不能用于抽象方法，包括在接口中定义的方法。例如，考虑一个具有默认形参值的 `Circle` 类：

```kotlin
class Circle @JvmOverloads constructor(centerX: Int, centerY: Int, radius: Double = 1.0) {
    @JvmOverloads fun draw(label: String, lineWidth: Int = 1, color: String = "red") { /*...*/ }
}
```

对于每个带有默认值的形参，这都会生成一个额外的重载，该重载会移除此形参以及形参列表中其右侧的所有形参。在本例中，将生成以下内容：

```java
// 构造函数：
Circle(int centerX, int centerY, double radius)
Circle(int centerX, int centerY)

// 方法
void draw(String label, int lineWidth, String color) { }
void draw(String label, int lineWidth) { }
void draw(String label) { }
```

由于 `@IntroducedAt` 和 `@JvmOverloads` 注解都会生成重载，同时使用它们可能会产生重载冲突。
如果同时使用这两个注解，编译器会报告警告。如果忽略该警告，编译器将优先采用基于 `@IntroducedAt` 注解生成的重载。

注意，正如[次构造函数](classes.md#secondary-constructors)中所述，如果类的所有构造函数形参都有默认值，则会为其生成一个无参的 public 构造函数。即使未指定 `@JvmOverloads` 注解，这也同样有效。

## 受检异常 {id="checked-exceptions"}

Kotlin 不包含受检异常。
因此，通常 Kotlin 函数的 Java 签名不会声明抛出的异常。
如果 Kotlin 中有如下函数：

```kotlin
// example.kt
package demo

fun writeToFile() {
    /*...*/
    throw IOException()
}
```

并且想要从 Java 中调用它并捕获异常：

```java
// Java
try {
    demo.Example.writeToFile();
} catch (IOException e) { 
    // 错误：writeToFile() 未在 throws 列表中声明 IOException
    // ...
}
```

此时会收到来自 Java 编译器的错误信息，因为 `writeToFile()` 未声明 `IOException`。
为了解决这个问题，可以在 Kotlin 中使用 [`@Throws`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin/-throws/index.html) 注解：

```kotlin
@Throws(IOException::class)
fun writeToFile() {
    /*...*/
    throw IOException()
}
```

## 为 null 安全性 {id="null-safety"}

在 Java 中调用 Kotlin 函数时，任何机制都无法阻止我们将 `null` 作为非空形参传递。
因此，Kotlin 会为所有需要非空参数的 public 函数生成运行时检查。
这样我们就能立即在 Java 代码中捕获 `NullPointerException`。

## 型变泛型 {id="variant-generics"}

当 Kotlin 类使用[声明处型变](generics.md#declaration-site-variance)时，在 Java 代码中查看其用法有两种情况。例如，假设有以下类以及使用该类的两个函数：

```kotlin
class Box<out T>(val value: T)

interface Base
class Derived : Base

fun boxDerived(value: Derived): Box<Derived> = Box(value)
fun unboxBase(box: Box<Base>): Base = box.value
```

将这些函数转换为 Java 的简单直译方式如下：

```java
Box<Derived> boxDerived(Derived value) { ... }
Base unboxBase(Box<Base> box) { ... }
```

问题在于，在 Kotlin 中可以编写 `unboxBase(boxDerived(Derived()))`，但在 Java 中却行不通，因为在 Java 中类 `Box` 在其形参 `T` 上是*不型变*的，因此 `Box<Derived>` 不是 `Box<Base>` 的子类型。
为了使其在 Java 中工作，必须将 `unboxBase` 定义如下：

```java
Base unboxBase(Box<? extends Base> box) { ... }  
```

该声明利用了 Java 的*通配符类型*（`? extends Base`），通过使用处型变来模拟声明处型变，因为 Java 仅支持这种方式。

为了使 Kotlin API 能够在 Java 中正常工作，当协变定义的 `Box`（或逆变定义的 `Foo`）作为*形参*出现时，编译器会将其生成为 `Box<? extends Super>`（或 `Foo<? super Bar>`）。当作为返回值时，则不会生成通配符，否则 Java 客户端就必须处理这些通配符（这也违背了通常的 Java 编码样式）。因此，我们示例中的函数实际上被转换为：

```java

// 返回值类型 - 无通配符
Box<Derived> boxDerived(Derived value) { ... }
 
// 形参 - 通配符 
Base unboxBase(Box<? extends Base> box) { ... }
```

> 当实参类型为 final 时，生成通配符通常没有意义，因此无论处于什么位置，`Box<String>` 始终保持为 `Box<String>`。
>
{style="note"}

如果需要在默认不生成通配符的位置使用通配符，可以使用 `@JvmWildcard` 注解：

```kotlin
fun boxDerived(value: Derived): Box<@JvmWildcard Derived> = Box(value)
// 被转换为 
// Box<? extends Derived> boxDerived(Derived value) { ... }
```

反之，如果在生成通配符的位置不需要通配符，可以使用 `@JvmSuppressWildcards`：

```kotlin
fun unboxBase(box: Box<@JvmSuppressWildcards Base>): Base = box.value
// 被转换为 
// Base unboxBase(Box<Base> box) { ... }
```

>`@JvmSuppressWildcards` 不仅可以用于单独的类型实参，还可以用于整个声明（如函数或类），从而抑制其内部的所有通配符。
>
{style="note"}

### Nothing 类型的转换 {id="translation-of-type-nothing"}
 
[`Nothing`](exceptions.md#the-nothing-type) 类型很特殊，因为它在 Java 中没有自然对应的类型。实际上，每个 Java 引用类型（包括 `java.lang.Void`）都可以接受 `null` 作为值，而 `Nothing` 甚至连 `null` 都不接受。因此，该类型无法在 Java 世界中准确表示。这就是为什么当使用 `Nothing` 类型的实参时，Kotlin 会生成原始类型（raw type）：

```kotlin
fun emptyList(): List<Nothing> = listOf()
// 被转换为
// List emptyList() { ... }
```

## 内联值类 {id="inline-value-classes"}

<primary-label ref="experimental-general"/>

如果希望 Java 代码能够顺畅地与 Kotlin 的[内联值类](inline-classes.md)协同工作，可以使用 [`@JvmExposeBoxed`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.jvm/-jvm-expose-boxed/) 注解或 `-Xjvm-expose-boxed` 编译器选项。这些方法可确保 Kotlin 为 Java 互操作生成必要的装箱表示。

默认情况下，Kotlin 编译内联值类时使用**未装箱表示**，这在 Java 中通常是无法直接访问的。
例如，无法从 Java 中调用 `MyInt` 类的构造函数：

```kotlin
@JvmInline
value class MyInt(val value: Int)
```

因此以下 Java 代码会编译失败：

```java
MyInt input = new MyInt(5);
```

可以使用 `@JvmExposeBoxed` 注解，以便 Kotlin 生成可直接从 Java 调用的 public 构造函数。
可以在以下级别应用该注解，以确保对公开给 Java 的内容进行细粒度控制：

* 类
* 构造函数
* 函数

在代码中使用 `@JvmExposeBoxed` 注解之前，必须通过 `@OptIn(ExperimentalStdlibApi::class)` 进行选择性加入（opt-in）。
例如：

```kotlin
@OptIn(ExperimentalStdlibApi::class)
@JvmExposeBoxed
@JvmInline
value class MyInt(val value: Int)

@OptIn(ExperimentalStdlibApi::class)
@JvmExposeBoxed
fun MyInt.timesTwoBoxed(): MyInt = MyInt(this.value * 2)
```

通过这些注解，Kotlin 会为 `MyInt` 类生成可在 Java 中访问的构造函数，**并**为使用该值类装箱形式的扩展函数生成对应变体。因此，以下 Java 代码可以成功运行：

```java
MyInt input = new MyInt(5);
MyInt output = ExampleKt.timesTwoBoxed(input);
```

要将此行为应用于模块内的所有内联值类以及使用它们的函数，请使用 `-Xjvm-expose-boxed` 选项进行编译。
使用此选项进行编译的效果，相当于模块中的每个声明都添加了 `@JvmExposeBoxed` 注解。

### 继承的函数 {id="inherited-functions"}

`@JvmExposeBoxed` 注解不会自动为继承的函数生成装箱表示。
 
要为继承的函数生成必要的表示形式，请在实现类或子类中将其重写：
 
```kotlin
interface IdTransformer {
    fun transformId(rawId: UInt): UInt = rawId
}

// 不会为 transformId() 函数生成装箱表示
@OptIn(ExperimentalStdlibApi::class)
@JvmExposeBoxed
class LightweightTransformer : IdTransformer

// 为 transformId() 函数生成装箱表示
@OptIn(ExperimentalStdlibApi::class)
@JvmExposeBoxed
class DefaultTransformer : IdTransformer {
    override fun transformId(rawId: UInt): UInt = super.transformId(rawId)
}
```

要详细了解继承在 Kotlin 中如何工作以及如何使用 `super` 关键字调用超类实现，请参阅[继承](inheritance.md#calling-the-superclass-implementation)。