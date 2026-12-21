[//]: # (title: 类)

> 在创建类之前，请考虑：
> * 使用[数据类](data-classes.md)来存储数据。数据类提供了 [`copy()` 函数](data-classes.md#copying)，可以在不改变原始实例的情况下创建修改后的副本。
> * 使用[扩展](extensions.md)扩展现有类，而不是从头创建一个新类。
>
{style="tip"}

与其他面向对象的语言一样，Kotlin 使用*类*来封装数据（属性）和行为（成员函数），以实现可复用的结构化代码。属性保存对象的数据，而[成员函数则处理这些数据](#member-functions-and-state)。

类是对象的蓝图或模板，你可以通过[构造函数](#constructors-and-initializer-blocks)来创建对象。当你[创建类的实例](#creating-instances)时，就是在基于该蓝图创建具体对象。

Kotlin 提供了用于声明类的简洁语法。要声明一个类，请使用 `class` 关键字后跟类名：

```kotlin
class Person { /*...*/ }
```

类声明由以下部分组成： 
* **类头**，包括但不限于：
  * `class` 关键字
  * 类名
  * 类型形参（如果有）
  * [主构造函数](#primary-constructor)（可选）
* **类体**（可选），由花括号 `{}` 包围，并包含以下**类成员**：
  * [次构造函数](#secondary-constructors)
  * [初始化块](#initializer-blocks)
  * [函数](functions.md)
  * [属性](properties.md)
  * [嵌套类与内部类](nested-classes.md)
  * [对象声明](object-declarations.md)

类头和类体都可以精简至极。如果类没有类体，可以省略花括号 `{}`：

```kotlin
// 带有主构造函数但没有类体的类 
class Person(val name: String, var age: Int)
```

下面是一个声明包含类头和类体的类，并基于它[创建实例](#creating-instances)的示例：

```kotlin
// 带有主构造函数的 Person 类，
// 主构造函数用于初始化 name 属性
class Person(val name: String) {
    // 包含 age 属性的类体
    var age: Int = 0
}

fun main() {
    // 通过调用构造函数创建 Person 类的实例
    val person = Person("Alice")

    // 访问实例的属性
    println(person.name)
    // Alice
    println(person.age)
    // 0
}
```
{kotlin-runnable="true" id="class-with-header-and-body"}

## 创建实例 {id="creating-instances"}

当你使用类作为蓝图来构建可在程序中使用的真实对象时，就会创建一个实例。

要创建类的实例，请使用类名后跟圆括号 `()`，这类似于调用[函数](functions.md)：

```kotlin
// 创建 Person 类的实例
val anonymousUser = Person()
```

在 Kotlin 中，你可以：

* **无实参创建** (`Person()`)：如果类中声明了默认值，则使用默认值创建实例。
* **带实参创建** (`Person(value)`)：通过传递具体的值来创建实例。

你可以将创建的实例赋值给可变 (`var`) 或只读 (`val`) [变量](basic-syntax.md#variables)：

```kotlin
// 使用默认值创建实例 
// 并将其赋值给可变变量
var anonymousUser = Person()

// 通过传递具体值创建实例 
// 并将其赋值给只读变量
val namedUser = Person("Joe")
```

你可以在任何需要的地方创建实例，无论是在 [`main()` 函数](basic-syntax.md#program-entry-point)内部、其他函数内，还是在另一个类的内部。此外，你也可以在另一个函数中创建实例，并从 `main()` 中调用该函数。

以下代码声明了一个包含用于存储名称的属性的 `Person` 类。它还演示了如何分别使用默认构造函数值和具体值来创建实例：

```kotlin
// 带有主构造函数的类头，
// 该主构造函数使用默认值初始化 name
class Person(val name: String = "Sebastian")

fun main() {
    // 使用构造函数的默认值创建实例
    val anonymousUser = Person()

    // 通过传递具体值创建实例
    val namedUser = Person("Joe")

    // 访问实例的 name 属性
    println(anonymousUser.name)
    // Sebastian
    println(namedUser.name)
    // Joe
}
```
{kotlin-runnable="true" id="create-instance-of-a-class"}

> 在 Kotlin 中，与其他面向对象编程语言不同，
> 创建类实例时不需要使用 `new` 关键字。
>
{style="note"}

有关创建嵌套类、内部类以及匿名内部类实例的信息，请参阅[嵌套类](nested-classes.md)部分。

## 成员函数与状态 {id="member-functions-and-state"}

类将其数据存储在[属性](properties.md)中，并在[成员函数](functions.md#member-functions)中定义其行为。实例的*状态*是存储在带有[支持字段](properties.md#backing-fields)的属性中的值集合，这些属性由类本身声明或从其超类继承。

所有其他成员均不保存状态，只能读取和更新支持字段存储的状态。这包括成员函数以及带有[自定义 getter 或 setter](properties.md#custom-getters-and-setters)（通过其他属性计算自身值）的属性。

使用 `var` 声明的属性是可变的，因此成员函数可以读取和更新它们。每个实例都保留自己的状态，因此更改一个实例不会影响其他实例：

```kotlin
// 带有可变 balance 属性的类
class BankAccount(val owner: String, var balance: Int = 0) {
    // 更新状态的成员函数
    fun deposit(amount: Int) {
        balance += amount
    }

    // 仅在有效时更新状态的成员函数，
    // 并报告更新是否成功
    fun withdraw(amount: Int): Boolean {
        if (amount > balance) return false
        balance -= amount
        return true
    }

    // 读取状态的成员函数
    fun describe(): String = "$owner has $balance coins"
}

fun main() {
    val alice = BankAccount("Alice")
    val bob = BankAccount("Bob", balance = 50)

    // 更新 alice 实例的状态
    alice.deposit(100)
    println(alice.describe())
    // Alice has 100 coins

    // 取款失败，状态保持不变
    println(alice.withdraw(500))
    // false
    println(alice.describe())
    // Alice has 100 coins

    // 取款成功，更新状态
    println(alice.withdraw(30))
    // true
    println(alice.describe())
    // Alice has 70 coins

    // bob 实例保持自己独立的状态
    println(bob.describe())
    // Bob has 50 coins
}
```
{kotlin-runnable="true" id="class-member-functions-state"}

由于 `val` 属性是只读的，因此成员函数无法重新为其赋值。对于在实例生命周期内必须保持不变的数据，请使用 `val`，例如上例中的 `owner`。对于会发生变化的数据，请使用 `var`：

```kotlin
class BankAccount(val owner: String, var balance: Int = 0) {
    fun rename(newOwner: String) {
        // owner = newOwner // 错误：val 无法重新赋值
        balance = 0 // 正常：balance 是 var
    }
}
```

> 在赋值给 `val` 变量的实例上调用成员函数仍可能更改该实例的状态。`val` 使得*变量*本身是只读的，而不是它指向的对象。
>
{style="note"}

要控制属性的读取或写入方式（例如拒绝无效值），可以定义[自定义 getter 或 setter](properties.md#custom-getters-and-setters)。要对类外部隐藏状态，可以将属性标记为 `private` 并改为暴露成员函数。更多信息请参阅[可见性修饰符](visibility-modifiers.md)。

## 构造函数与初始化块 {id="constructors-and-initializer-blocks"}

创建类的实例时，会调用它的某个构造函数。Kotlin 中的类可以拥有一个[_主构造函数_](#primary-constructor)以及一个或多个[_次构造函数_](#secondary-constructors)。

主构造函数是初始化类的主要方式。它在类头中声明。次构造函数提供额外的初始化逻辑。它在类体中声明。

主构造函数和次构造函数都是可选的。未声明任何构造函数的类仍然拥有一个隐式的无参主构造函数。更多信息请参阅[无构造函数的类](#classes-without-constructors)。

### 主构造函数 {id="primary-constructor"}

主构造函数在实例[创建时](#creating-instances)设置其初始状态。主构造函数声明仅列出形参，不能包含代码。如果某些代码必须在主构造函数执行期间运行，请将其放入类体中的[初始化块](#initializer-blocks)内。

要声明主构造函数，请将其放在类头中类名的后面：

```kotlin
class Person constructor(name: String) { /* 类体 */ }
```

如果主构造函数没有任何[注解](annotations.md)或[可见性修饰符](visibility-modifiers.md#constructors)，可以省略 `constructor` 关键字：

```kotlin
class Person(name: String) { /* 类体 */ }
```

主构造函数可以将形参声明为属性。在形参名称前使用 `val` 关键字声明只读属性，使用 `var` 关键字声明可变属性：

```kotlin
class Person(val name: String, var age: Int) { /* 类体 */ }
```

这些构造函数形参属性作为实例的一部分进行存储，并且可以从类外部访问。

也可以声明不是属性的主构造函数形参。这些形参前面没有 `val` 或 `var`，因此它们不会存储在实例中，仅在类体内可用：

```kotlin
// 既是主构造函数形参又是属性
class PersonWithProperty(val name: String) {
    fun greet() {
        println("Hello, $name")
    }
}

// 仅为主构造函数形参（不作为属性存储）
class PersonWithAssignment(name: String) {
    // 必须赋值给属性才能在后续使用
    val displayName: String = name
    
    fun greet() {
        println("Hello, $displayName")
    }
}
```

在主构造函数中声明的属性可供类的[成员函数](functions.md#member-functions)访问：

```kotlin
// 声明了属性的主构造函数的类
class Person(val name: String, var age: Int) {
    // 访问类属性的成员函数
    fun introduce(): String {
        return "Hi, I'm $name and I'm $age years old."
    }

    // 更新类属性的成员函数
    fun celebrateBirthday() {
        age++
    }
}

fun main() {
    val person = Person("Alice", 29)
    println(person.introduce())
    // Hi, I'm Alice and I'm 29 years old.

    // 更新实例的 age 属性
    person.celebrateBirthday()
    println(person.introduce())
    // Hi, I'm Alice and I'm 30 years old.
}
```
{kotlin-runnable="true" id="class-member-function-properties"}

你还可以在主构造函数中为属性指定默认值：

```kotlin
class Person(val name: String = "John", var age: Int = 30) { /* 类体 */ }
```

如果在[创建实例](#creating-instances)期间没有向构造函数传递任何值，属性将使用它们的默认值：

```kotlin
// 包含带有 name 和 age 默认值的主构造函数的类
class Person(val name: String = "John", var age: Int = 30)

fun main() {
    // 使用默认值创建实例
    val person = Person()
    println("Name: ${person.name}, Age: ${person.age}")
    // Name: John, Age: 30
}
```
{kotlin-runnable="true" id="class-with-primary-constructor"}

你可以使用主构造函数形参直接在类体内初始化其他类属性：

```kotlin
// 包含带有 name 和 age 默认值的主构造函数的类
class Person(
    val name: String = "John",
    var age: Int = 30
) {
    // 根据主构造函数形参初始化 description 属性
    val description: String = "Name: $name, Age: $age"
}

fun main() {
    // 创建 Person 类的实例
    val person = Person()
    // 访问 description 属性
    println(person.description)
    // Name: John, Age: 30
}
```
{kotlin-runnable="true" id="class-with-default-values"}

与函数一样，你可以在构造函数声明中使用[尾随逗号](coding-conventions.md#trailing-commas)：

```kotlin
class Person(
    val name: String,
    val lastName: String,
    var age: Int,
) { /* 类体 */ }
```

如果你想在实例创建期间执行初始化代码，请在类体内使用[初始化块](#initializer-blocks)。

### 初始化块 {id="initializer-blocks"}

主构造函数用于初始化类并设置其属性。在大多数情况下，你可以用简单的代码来处理这些工作。

如果你需要在[创建实例](#creating-instances)期间执行更复杂的操作，请将该逻辑放在类体内的*初始化块*中。这些块会在主构造函数执行时运行。

使用 `init` 关键字后跟花括号 `{}` 来声明初始化块。在花括号内编写任何希望在初始化期间运行的代码：

```kotlin
// 带有初始化 name 和 age 的主构造函数的类
class Person(val name: String, var age: Int) {
    init {
        // 创建实例时运行初始化块
        println("Person created: $name, age $age.")
    }
}

fun main() {
    // 创建 Person 类的实例
    Person("John", 30)
    // Person created: John, age 30.
}
```
{kotlin-runnable="true" id="class-with-initializer-block"}

你可以根据需要添加任意数量的初始化块 (`init {}`)。它们将与属性初始值设定项一起，按照在类体中出现的顺序执行：

```kotlin
//sampleStart
// 带有初始化 name 和 age 的主构造函数的类
class Person(val name: String, var age: Int) {
    // 第一个初始化块
    init {
        // 创建实例时首先运行
        println("Person created: $name, age $age.")
    }

    // 第二个初始化块
    init {
        // 在第一个初始化块之后运行
        if (age < 18) {
            println("$name is a minor.")
        } else {
            println("$name is an adult.")
        }
    }
}

fun main() {
    // 创建 Person 类的实例
    Person("John", 30)
    // Person created: John, age 30.
    // John is an adult.
}
//sampleEnd
```
{kotlin-runnable="true" id="class-with-second-initializer-block"}

你可以在初始化块中使用主构造函数的形参。例如，在上面的代码中，第一和第二个初始化块使用了主构造函数的 `name` 和 `age` 形参。

`init` 块的一个常见用例是数据验证。例如，通过调用 [`require` 函数](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin/require.html)：

```kotlin
class Person(val age: Int) {
    init {
        require(age > 0) { "age must be positive" }
    }
}
```

### 次构造函数 {id="secondary-constructors"}

在 Kotlin 中，次构造函数是类除了主构造函数之外可以拥有的额外构造函数。当你需要通过多种方式初始化类或需要进行 [Java 互操作](java-to-kotlin-interop.md)时，次构造函数非常有用。

要声明次构造函数，请在类体内使用 `constructor` 关键字，并将构造函数形参放在圆括号 `()` 中。在花括号 `{}` 内添加构造函数逻辑：

```kotlin
// 带有初始化 name 和 age 的主构造函数的类头
class Person(val name: String, var age: Int) {

    // 接收 String 类型 age 并将其转换为 Int 的次构造函数
    constructor(name: String, age: String) : this(name, age.toIntOrNull() ?: 0) {
        println("$name created with converted age: ${this.age}")
    }
}

fun main() {
    // 使用带有 String 类型 age 的次构造函数
    Person("Bob", "8")
    // Bob created with converted age: 8
}
```
{kotlin-runnable="true" id="class-with-secondary-constructor"}

> 表达式 `age.toIntOrNull() ?: 0` 使用了 Elvis 运算符。更多信息请参阅[空安全](null-safety.md#elvis-operator)。
>
{style="tip"}

在上面的代码中，次构造函数通过 [`this` 关键字](this-expressions.md)委托给主构造函数，传递 `name` 以及转换为整数的 `age` 值。`this` 引用当前实例，因此 `this.age` 会访问正在创建的实例的 `age` 属性。

如果类具有主构造函数，则每个次构造函数都必须直接或间接地委托给它。这种委托确保了在运行任何次构造函数逻辑之前，先执行所有主构造函数的初始化逻辑。

构造函数委托可以是： 
* **直接委托**：次构造函数直接调用主构造函数。
* **间接委托**：一个次构造函数调用另一个次构造函数，后者反过来再委托给主构造函数。

下面是一个演示直接委托和间接委托如何工作的示例：

```kotlin
// 带有初始化 name 和 age 的主构造函数的类头
class Person(
    val name: String,
    var age: Int
) {
    // 直接委托给主构造函数的次构造函数
    constructor(name: String) : this(name, 0) {
        println("Person created with default age: $age and name: $name.")
    }

    // 间接委托的次构造函数：
    // this("Bob") -> constructor(name: String) -> 主构造函数
    constructor() : this("Bob") {
        println("New person created with default age: $age and name: $name.")
    }
}

fun main() {
    // 基于直接委托创建实例
    Person("Alice")
    // Person created with default age: 0 and name: Alice.

    // 基于间接委托创建实例
    Person()
    // Person created with default age: 0 and name: Bob.
    // New person created with default age: 0 and name: Bob.
}
```
{kotlin-runnable="true" id="class-delegation"}

在包含初始化块 (`init {}`) 的类中，这些块内的代码会成为主构造函数的一部分。鉴于次构造函数会首先委托给主构造函数，所有初始化块和属性初始值设定项都会在次构造函数体之前运行。即使类没有主构造函数，这种委托仍然会隐式发生：

```kotlin
// 没有主构造函数的类头
class Person {
    // 创建实例时运行初始化块
    init {
        // 在次构造函数之前运行
        println("1. First initializer block runs")
    }

    // 接收整数形参的次构造函数
    constructor(i: Int) {
        // 在初始化块之后运行
        println("2. Person $i is created")
    }
}

fun main() {
    // 创建 Person 类的实例
    Person(1)
    // 1. First initializer block runs
    // 2. Person 1 is created
}
```
{kotlin-runnable="true" id="class-delegation-sequence"}

### 无构造函数的类 {id="classes-without-constructors"}

未声明任何构造函数（主构造函数或次构造函数）的类具有一个隐式的无参主构造函数：

```kotlin
// 没有显式构造函数的类
class Person {
    // 未声明主构造函数或次构造函数
}

fun main() {
    // 使用隐式主构造函数创建 Person 类的实例
    val person = Person()
}
```

该隐式主构造函数的可见性为 public，这意味着它可以从任何地方被访问。如果你不希望类拥有公共构造函数，可以声明一个具有非默认可见性的空主构造函数：

```kotlin
class Person private constructor() { /*...*/ }
```

> 在 JVM 上，如果主构造函数的所有形参都具有默认值，编译器将隐式提供一个使用这些默认值的无参构造函数。 
> 
> 这使得在结合使用 Kotlin 与 [Jackson](https://github.com/FasterXML/jackson) 或 [Spring Data JPA](https://spring.io/projects/spring-data-jpa) 等通过无参构造函数创建类实例的库时变得更加容易。
>
> 在以下示例中，Kotlin 隐式提供了一个使用默认值 `""` 的无参构造函数 `Person()`：
> 
> ```kotlin
> class Person(val personName: String = "")
> ```
>
{style="note"}

## 继承 {id="inheritance"}

Kotlin 中的类继承允许你从现有类（基类）创建新类（派生类），继承其属性和函数，同时添加或修改行为。

如果派生类具有主构造函数，则基类必须根据其形参在该主构造函数中进行初始化。

如果派生类没有主构造函数，则每个[次构造函数](#secondary-constructors)都必须自行初始化基类。每个次构造函数要么使用带基类构造函数实参的 `super` 关键字，要么委托给同类中初始化了基类的另一个次构造函数：

```kotlin
// 允许继承的基类
open class Person(val name: String) {
    init {
        println("Person $name created")
    }
}

// 没有主构造函数的派生类
class Student : Person {
    var school: String

    // 使用 super 关键字初始化基类的次构造函数
    constructor(name: String) : super(name) {
        school = "Unknown"
    }

    // 委托给调用了父类的另一个次构造函数的次构造函数
    constructor(name: String, school: String) : this(name) {
        this.school = school
    }
}

fun main() {
    val alice = Student("Alice")
    // Person Alice created
    println(alice.school)
    // Unknown

    val bob = Student("Bob", "Engineering University")
    // Person Bob created
    println(bob.school)
    // Engineering University
}
```
{kotlin-runnable="true" id="class-super-constructor"}

不同的次构造函数可以调用基类的不同构造函数。

有关继承层次结构以及如何使用 `open` 关键字的详细信息，请参阅[继承](inheritance.md)部分。

## 抽象类 {id="abstract-classes"}

在 Kotlin 中，抽象类是不能直接实例化的类。它们被设计为由其他类继承，由后者定义其实际行为。这种行为被称为*实现*。

抽象类可以声明抽象属性和抽象函数，这些必须由子类来实现。

抽象类也可以拥有构造函数。这些构造函数用于初始化类属性，并对子类强制要求必需的形参。使用 `abstract` 关键字声明抽象类：

```kotlin
abstract class Person(val name: String, val age: Int)
```

抽象类既可以拥有抽象成员，也可以拥有非抽象成员（属性和函数）。要将成员声明为抽象成员，必须显式使用 `abstract` 关键字。

你不需要使用 `open` 关键字标注抽象类或抽象函数，因为它们默认隐式可继承。有关 `open` 关键字的更多详细信息，请参阅[继承](inheritance.md#open-keyword)。

抽象成员在抽象类中没有实现。你可以在子类或继承类中使用带有 `override` 修饰的函数或属性来定义实现：

```kotlin
// 带有声明了 name 和 age 的主构造函数的抽象类
abstract class Person(
    val name: String,
    val age: Int
) {
    // 抽象成员 
    // 不提供实现，必须由子类实现
    abstract fun introduce()

    // 非抽象成员（具有实现）
    fun greet() {
        println("Hello, my name is $name.")
    }
}

// 为抽象成员提供实现的子类
class Student(
    name: String,
    age: Int,
    val school: String
) : Person(name, age) {
    // 保存子类自身状态的可变属性
    var credits: Int = 0

    // 更新状态的成员函数
    fun enroll(course: String, courseCredits: Int) {
        credits += courseCredits
        println("$name enrolled in $course.")
    }

    override fun introduce() {
        println("I am $name, $age years old, and I study at $school with $credits credits.")
    }
}

fun main() {
    // 创建 Student 类的实例
    val student = Student("Alice", 20, "Engineering University")
    
    // 调用非抽象成员
    student.greet()
    // Hello, my name is Alice.
    
    // 调用重写的抽象成员
    student.introduce()
    // I am Alice, 20 years old, and I study at Engineering University with 0 credits.

    // 更新实例的状态
    student.enroll("Thermodynamics", 5)
    // Alice enrolled in Thermodynamics.
    student.enroll("Linear Algebra", 3)
    // Alice enrolled in Linear Algebra.

    // 报告更新后的状态
    student.introduce()
    // I am Alice, 20 years old, and I study at Engineering University with 8 credits.
}
```
{kotlin-runnable="true" id="abstract-class"}

## 伴生对象 {id="companion-objects"}

在 Kotlin 中，每个类都可以拥有一个[伴生对象](object-declarations.md#companion-objects)。伴生对象是一种对象声明，允许你在无需创建类实例的情况下，直接使用类名访问其成员。

假设你需要编写一个无需创建类实例即可调用的函数，但它在逻辑上又与该类相关联（例如工厂函数）。在这种情况下，你可以将其声明在类内部的伴生[对象声明](object-declarations.md)中：

```kotlin
// 带有声明了 name 属性的主构造函数的类
class Person(
    val name: String
) {
    // 包含伴生对象的类体
    companion object {
        fun createAnonymous() = Person("Anonymous")
    }
}

fun main() {
    // 无需创建类实例即可调用函数
    val anonymous = Person.createAnonymous()
    println(anonymous.name)
    // Anonymous
}
```
{kotlin-runnable="true" id="class-with-companion-object"}

如果在类中声明了伴生对象，则只需使用类名作为限定符即可访问其成员。

更多信息请参阅[伴生对象](object-declarations.md#companion-objects)。