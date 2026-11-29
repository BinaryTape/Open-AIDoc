[//]: # (title: 继承)

> 在使用类创建继承层次结构之前，请考虑使用[抽象类](classes.md#abstract-classes)或[接口](interfaces.md)。
> 默认情况下，你可以继承抽象类和接口。它们的设计初衷就是让其他类能够继承其成员并加以实现。
>
{style="tip"}

Kotlin 中的所有类都有一个共同的超类 `Any`，对于未声明任何超类型的类，它就是默认的超类：

```kotlin
class Example // 隐式继承自 Any
```

`Any` 包含三个方法：`equals()`、`hashCode()` 与 `toString()`。因此，所有 Kotlin 类中都定义了这些方法。

默认情况下，Kotlin 类是 final 的——它们不能被继承。若要使一个类可被继承，请使用 `open` 关键字对其进行标记：

```kotlin
open class Base // 该类允许被继承

```

[要了解更多信息，请参阅 `open` 关键字](#open-keyword)。

若要显式声明超类型，请在类头中的冒号后放置该类型：

```kotlin
open class Base(p: Int)

class Derived(p: Int) : Base(p)
```

如果派生类具有主构造函数，则基类可以（并且必须）根据派生类主构造函数的形参在主构造函数中进行初始化。

如果派生类没有主构造函数，则每个次构造函数都必须使用 `super` 关键字初始化基类型，或者委托给另一个能初始化基类型的构造函数。请注意，在这种情况下，不同的次构造函数可以调用基类型的不同构造函数：

```kotlin
class MyView : View {
    constructor(ctx: Context) : super(ctx)

    constructor(ctx: Context, attrs: AttributeSet) : super(ctx, attrs)
}
```

## `open` 关键字 {id="open-keyword"}

在 Kotlin 中，`open` 关键字表示类或成员（函数或属性）可以在子类中被重写。
默认情况下，Kotlin 类及其成员都是 _final_ 的，这意味着它们无法被继承（针对类）或被重写（针对成员），除非你显式将它们标记为 `open`：

```kotlin
// 带有 open 关键字的基类，允许继承
open class Person(
    val name: String,
) {
    // open 函数，可以在子类中被重写
    open fun introduce() {
        println("Hello, my name is $name.")
    }
}

// 继承自 Person 并重写 introduce() 函数的子类
class Student(
    name: String,
    val school: String,
) : Person(name) {
    override fun introduce() {
        println("Hi, I'm $name, and I study at $school.")
    }
}
```

如果你重写了基类的某个成员，那么该重写成员默认也是 open 的。如果你想要更改此行为，禁止你的类的子类重写该实现，可以显式将该重写成员标记为 `final`：

```kotlin
// 带有 open 关键字的基类，允许继承
open class Person(
    val name: String,
) {
    // open 函数，可以在子类中被重写
    open fun introduce() {
        println("Hello, my name is $name.")
    }
}

// 继承自 Person 并重写 introduce() 函数的子类
class Student(
    name: String,
    val school: String,
) : Person(name) {
    // final 关键字可防止在子类中被进一步重写
    final override fun introduce() {
        println("Hi, I'm $name, and I study at $school.")
    }
}
```

## 重写方法 {id="overriding-methods"}

Kotlin 要求对可重写的成员以及重写操作使用显式修饰符：

```kotlin
open class Shape {
    open fun draw() { /*...*/ }
    fun fill() { /*...*/ }
}

class Circle() : Shape() {
    override fun draw() { /*...*/ }
}
```

`Circle.draw()` 必须使用 `override` 修饰符。如果缺失该修饰符，编译器将会报错。如果一个函数没有 `open` 修饰符（例如 `Shape.fill()`），则无论是否添加 `override`，在子类中都不允许声明具有相同签名的方法。在 final 类（即没有 `open` 修饰符的类）的成员上添加 `open` 修饰符是无效的。

标记了 `override` 的成员本身就是 open 的，因此它可以在子类中被重写。若要禁止再次重写，请使用 `final`：

```kotlin
open class Rectangle() : Shape() {
    final override fun draw() { /*...*/ }
}
```

## 重写属性 {id="overriding-properties"}

属性上的重写机制与方法相同。在超类中声明并在派生类中重新声明的属性必须以 `override` 开头，且必须具有兼容的类型。每个声明的属性都可以由带有初始值设定项的属性或带有 `get` 方法的属性来重写：

```kotlin
open class Shape {
    open val vertexCount: Int = 0
}

class Rectangle : Shape() {
    override val vertexCount = 4
}
```

你还可以使用 `var` 属性重写 `val` 属性，但反之则不行。这是被允许的，因为 `val` 属性本质上声明了一个 `get` 方法，将其重写为 `var` 则额外在派生类中声明了一个 `set` 方法。

请注意，你可以在主构造函数的属性声明中使用 `override` 关键字：

```kotlin
interface Shape {
    val vertexCount: Int
}

class Rectangle(override val vertexCount: Int = 4) : Shape // 始终具有 4 个顶点

class Polygon : Shape {
    override var vertexCount: Int = 0  // 后续可以设置为任意数字
}
```

## 派生类的初始化顺序 {id="derived-class-initialization-order"}

在构造派生类的新实例期间，第一步是完成基类的初始化（仅在计算基类构造函数的实参之后执行），这意味着它发生在派生类的初始化逻辑运行之前。

```kotlin
//sampleStart
open class Base(val name: String) {

    init { println("Initializing a base class") }

    open val size: Int = 
        name.length.also { println("Initializing size in the base class: $it") }
}

class Derived(
    name: String,
    val lastName: String,
) : Base(name.replaceFirstChar { it.uppercase() }.also { println("Argument for the base class: $it") }) {

    init { println("Initializing a derived class") }

    override val size: Int =
        (super.size + lastName.length).also { println("Initializing size in the derived class: $it") }
}
//sampleEnd

fun main() {
    println("Constructing the derived class(\"hello\", \"world\")")
    Derived("hello", "world")
}
```
{kotlin-runnable="true"}

这意味着在执行基类构造函数时，在派生类中声明或重写的属性尚未初始化。在基类的初始化逻辑中使用这些属性中的任何一个（无论是直接使用，还是间接通过另一个重写的 `open` 成员实现使用），都可能导致错误的行为或运行时失败。因此，在设计基类时，应避免在构造函数、属性初始值设定项或 `init` 代码块中使用 `open` 成员。

## 调用超类实现 {id="calling-the-superclass-implementation"}

派生类中的代码可以使用 `super` 关键字调用其超类的函数和属性访问器实现：

```kotlin
open class Rectangle {
    open fun draw() { println("Drawing a rectangle") }
    val borderColor: String get() = "black"
}

class FilledRectangle : Rectangle() {
    override fun draw() {
        super.draw()
        println("Filling the rectangle")
    }

    val fillColor: String get() = super.borderColor
}
```

在内部类中，访问外部类的超类是通过由外部类名限定的 `super` 关键字完成的：`super@Outer`：

```kotlin
open class Rectangle {
    open fun draw() { println("Drawing a rectangle") }
    val borderColor: String get() = "black"
}

//sampleStart
class FilledRectangle: Rectangle() {
    override fun draw() {
        val filler = Filler()
        filler.drawAndFill()
    }
    
    inner class Filler {
        fun fill() { println("Filling") }
        fun drawAndFill() {
            super@FilledRectangle.draw() // 调用 Rectangle 的 draw() 实现
            fill()
            println("Drawn a filled rectangle with color ${super@FilledRectangle.borderColor}") // 使用 Rectangle 的 borderColor 的 get() 实现
        }
    }
}
//sampleEnd

fun main() {
    val fr = FilledRectangle()
        fr.draw()
}
```
{kotlin-runnable="true"}

## 重写规则 {id="overriding-rules"}

在 Kotlin 中，实现继承受以下规则约束：如果一个类从其直接超类继承了同一成员的多种实现，则它必须重写该成员并提供自己的实现（也可以使用继承的某一个实现）。

若要指明继承的实现取自哪个超类型，请使用由尖括号中的超类型名称限定的 `super`，例如 `super<Base>`：

```kotlin
open class Rectangle {
    open fun draw() { /* ... */ }
}

interface Polygon {
    fun draw() { /* ... */ } // 接口成员默认是 'open' 的
}

class Square() : Rectangle(), Polygon {
    // 编译器要求重写 draw()：
    override fun draw() {
        super<Rectangle>.draw() // 调用 Rectangle.draw()
        super<Polygon>.draw() // 调用 Polygon.draw()
    }
}
```

同时继承 `Rectangle` 和 `Polygon` 是完全可行的，但由于它们都有各自的 `draw()` 实现，因此你需要在 `Square` 中重写 `draw()` 并为其提供专门的实现，以消除歧义。