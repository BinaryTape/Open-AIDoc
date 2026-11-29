[//]: # (title: 상속)

> 클래스로 상속 계층 구조를 만들기 전에 [추상 클래스](classes.md#abstract-classes)나 [인터페이스](interfaces.md) 사용을 먼저 고려해 보세요. 
> 추상 클래스와 인터페이스는 기본적으로 상속이 가능합니다. 이들은 다른 클래스가 해당 멤버를 상속받아 구현할 수 있도록 설계되었습니다.
>
{style="tip"}

Kotlin의 모든 클래스는 공통의 최상위 클래스인 `Any`를 가지며, 이는 상위 타입을 선언하지 않은 클래스의 기본 슈퍼클래스입니다.

```kotlin
class Example // 암시적으로 Any를 상속함
```

`Any`에는 `equals()`, `hashCode()`, `toString()` 세 가지 메서드가 있습니다. 따라서 모든 Kotlin 클래스에는 이 메서드들이 정의되어 있습니다.

기본적으로 Kotlin 클래스는 final이므로 상속할 수 없습니다. 클래스를 상속 가능하게 만들려면 `open` 키워드를 지정해야 합니다.

```kotlin
open class Base // 상속이 가능하도록 열려 있는 클래스

```

[자세한 내용은 `open` 키워드 섹션을 참고하세요](#open-keyword).

명시적인 상위 타입을 선언하려면 클래스 헤더에서 콜론 뒤에 타입을 명시합니다.

```kotlin
open class Base(p: Int)

class Derived(p: Int) : Base(p)
```

파생 클래스(하위 클래스)에 주 생성자(primary constructor)가 있다면, 기반 클래스는 전달받은 매개변수에 따라 해당 주 생성자에서 초기화될 수 있고 반드시 초기화되어야 합니다.

파생 클래스에 주 생성자가 없다면 각 보조 생성자(secondary constructor)에서 `super` 키워드를 사용해 기반 타입을 직접 초기화하거나, 기반 타입을 초기화하는 다른 생성자에게 위임해야 합니다. 이때 서로 다른 보조 생성자가 기반 타입의 서로 다른 생성자를 호출할 수도 있습니다.

```kotlin
class MyView : View {
    constructor(ctx: Context) : super(ctx)

    constructor(ctx: Context, attrs: AttributeSet) : super(ctx, attrs)
}
```

## `open` 키워드 {id="open-keyword"}

Kotlin에서 `open` 키워드는 클래스나 멤버(함수 또는 프로퍼티)를 하위 클래스에서 오버라이드할 수 있음을 나타냅니다.
기본적으로 Kotlin 클래스와 그 멤버들은 _final_이므로, 명시적으로 `open`으로 지정하지 않는 한 상속(클래스의 경우)하거나 오버라이드(멤버의 경우)할 수 없습니다.

```kotlin
// 상속을 허용하기 위해 open 키워드를 지정한 기반 클래스
open class Person(
    val name: String,
) {
    // 하위 클래스에서 오버라이드할 수 있는 open 함수
    open fun introduce() {
        println("Hello, my name is $name.")
    }
}

// Person을 상속하고 introduce() 함수를 오버라이드하는 하위 클래스
class Student(
    name: String,
    val school: String,
) : Person(name) {
    override fun introduce() {
        println("Hi, I'm $name, and I study at $school.")
    }
}
```

기반 클래스의 멤버를 오버라이드하면, 오버라이드하는 해당 멤버 자체도 기본적으로 open 상태가 됩니다.
이를 변경하여 하위 클래스에서 해당 구현을 다시 오버라이드하지 못하도록 금지하려면, 오버라이드하는 멤버에 명시적으로 `final`을 지정하면 됩니다.

```kotlin
// 상속을 허용하기 위해 open 키워드를 지정한 기반 클래스
open class Person(
    val name: String,
) {
    // 하위 클래스에서 오버라이드할 수 있는 open 함수
    open fun introduce() {
        println("Hello, my name is $name.")
    }
}

// Person을 상속하고 introduce() 함수를 오버라이드하는 하위 클래스
class Student(
    name: String,
    val school: String,
) : Person(name) {
    // final 키워드로 인해 하위 클래스에서 추가적인 오버라이드가 금지됩니다
    final override fun introduce() {
        println("Hi, I'm $name, and I study at $school.")
    }
}
```

## 메서드 오버라이딩 {id="overriding-methods"}

Kotlin에서는 오버라이드 가능한 멤버와 오버라이드 구현에 명시적인 수정자가 필요합니다.

```kotlin
open class Shape {
    open fun draw() { /*...*/ }
    fun fill() { /*...*/ }
}

class Circle() : Shape() {
    override fun draw() { /*...*/ }
}
```

`Circle.draw()`에는 `override` 수정자가 반드시 필요합니다. 이를 생략하면 컴파일러 오류가 발생합니다. `Shape.fill()`처럼 함수에 `open` 수정자가 없는 경우, `override` 여부와 상관없이 하위 클래스에서 동일한 시그니처를 가진 메서드를 선언할 수 없습니다. `open` 수정자가 없는 final 클래스의 멤버에 `open`을 붙여도 아무런 효과가 없습니다.

`override`가 붙은 멤버는 그 자체로 open 상태이므로 하위 클래스에서 다시 오버라이드될 수 있습니다. 재오버라이드를 금지하려면 `final`을 사용하세요.

```kotlin
open class Rectangle() : Shape() {
    final override fun draw() { /*...*/ }
}
```

## 프로퍼티 오버라이딩 {id="overriding-properties"}

프로퍼티 오버라이딩 메커니즘은 메서드와 동일한 방식으로 동작합니다. 상위 클래스에 선언된 프로퍼티를 파생 클래스에서 다시 선언할 때는 앞에 `override`를 붙여야 하며, 호환되는 타입이어야 합니다.
선언된 각 프로퍼티는 초기화 식이 있는 프로퍼티나 `get` 메서드가 있는 프로퍼티로 오버라이드할 수 있습니다.

```kotlin
open class Shape {
    open val vertexCount: Int = 0
}

class Rectangle : Shape() {
    override val vertexCount = 4
}
```

`val` 프로퍼티를 `var` 프로퍼티로 오버라이드할 수도 있지만, 그 반대는 불가능합니다. `val` 프로퍼티는 기본적으로 `get` 메서드만을 선언하는 반면, 이를 `var`로 오버라이드하면 파생 클래스에서 추가로 `set` 메서드를 선언하기 때문에 이것이 허용됩니다.

주 생성자의 프로퍼티 선언의 일부로 `override` 키워드를 사용할 수도 있습니다.

```kotlin
interface Shape {
    val vertexCount: Int
}

class Rectangle(override val vertexCount: Int = 4) : Shape // 항상 4개의 꼭짓점을 가짐

class Polygon : Shape {
    override var vertexCount: Int = 0  // 나중에 어떤 수로든 변경 가능
}
```

## 파생 클래스 초기화 순서 {id="derived-class-initialization-order"}

파생 클래스의 새 인스턴스가 생성되는 동안, 기반 클래스의 초기화가 첫 번째 단계로 수행됩니다(기반 클래스 생성자의 인자 평가 바로 다음에 실행됨). 즉, 파생 클래스의 초기화 로직이 실행되기 전에 기반 클래스 초기화가 먼저 진행됩니다.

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

이는 기반 클래스 생성자가 실행되는 시점에는 파생 클래스에서 선언되거나 오버라이드된 프로퍼티가 아직 초기화되지 않았음을 의미합니다. 기반 클래스의 초기화 로직(직접적이든, 오버라이드된 다른 `open` 멤버 구현을 통한 간접적이든)에서 이러한 프로퍼티를 사용하면 잘못된 동작이나 런타임 오류로 이어질 수 있습니다.
따라서 기반 클래스를 설계할 때는 생성자, 프로퍼티 초기화 식, `init` 블록에서 `open` 멤버를 사용하는 것을 피해야 합니다.

## 상위 클래스 구현 호출 {id="calling-the-superclass-implementation"}

파생 클래스의 코드는 `super` 키워드를 사용하여 상위 클래스의 함수와 프로퍼티 접근자 구현을 호출할 수 있습니다.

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

내부 클래스(inner class)에서 외부 클래스의 상위 클래스에 접근하려면 외부 클래스 이름으로 한정된 `super` 키워드(`super@Outer`)를 사용합니다.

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
            super@FilledRectangle.draw() // Rectangle의 draw() 구현 호출
            fill()
            println("Drawn a filled rectangle with color ${super@FilledRectangle.borderColor}") // Rectangle의 borderColor get() 구현 사용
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

## 오버라이딩 규칙 {id="overriding-rules"}

Kotlin에서 구현 상속은 다음과 같은 규칙의 적용을 받습니다. 클래스가 직계 상위 클래스들로부터 동일한 멤버의 여러 구현을 상속받는 경우, 해당 멤버를 반드시 오버라이드하고 자체적인 구현을 제공해야 합니다(상속받은 구현 중 하나를 사용할 수도 있음).

상속받은 구현을 가져올 상위 타입을 지정하려면 꺾쇠괄호 안에 상위 타입 이름을 지정하여 `super`를 수식합니다(예: `super<Base>`).

```kotlin
open class Rectangle {
    open fun draw() { /* ... */ }
}

interface Polygon {
    fun draw() { /* ... */ } // 인터페이스 멤버는 기본적으로 'open'입니다
}

class Square() : Rectangle(), Polygon {
    // 컴파일러는 draw()를 반드시 오버라이드하도록 요구합니다:
    override fun draw() {
        super<Rectangle>.draw() // Rectangle.draw() 호출
        super<Polygon>.draw() // Polygon.draw() 호출
    }
}
```

`Rectangle`과 `Polygon`을 동시에 상속받는 것은 문제가 없지만, 둘 다 `draw()` 구현을 가지고 있으므로 모호성을 없애기 위해 `Square`에서 `draw()`를 오버라이드하고 별도의 자체 구현을 제공해야 합니다.