[//]: # (title: 클래스)

> 클래스를 생성하기 전에 다음 사항을 고려해 보세요:
> * 데이터 저장을 위해 [데이터 클래스(data class)](data-classes.md) 사용하기. 데이터 클래스는 원본을 변경하지 않고 수정된 인스턴스 복사본을 생성하는 [`copy()` 함수](data-classes.md#copying)를 제공합니다.
> * 처음부터 새로 만들기보다는 [확장(extension)](extensions.md)을 사용하여 기존 클래스 확장하기.
>
{style="tip"}

다른 객체 지향 언어와 마찬가지로, Kotlin은 재사용 가능하고 구조화된 코드를 위해 데이터(프로퍼티)와 동작(멤버 함수)을 캡슐화하는 _클래스(class)_를 사용합니다. 프로퍼티는 객체의 데이터를 보유하고, [멤버 함수는 해당 데이터를 다룹니다](#member-functions-and-state).

클래스는 [생성자](#constructors-and-initializer-blocks)를 통해 생성할 객체의 청사진 또는 템플릿입니다. [클래스의 인스턴스를 생성](#creating-instances)할 때, 여러분은 그 청사진을 기반으로 구체적인 객체를 생성하게 됩니다.

Kotlin은 클래스 선언을 위한 간결한 문법을 제공합니다. 클래스를 선언하려면 `class` 키워드 뒤에 클래스 이름을 지정합니다:

```kotlin
class Person { /*...*/ }
```

클래스 선언은 다음으로 구성됩니다: 
* **클래스 헤더(Class header)**: 다음을 포함하되 이에 국한되지 않음:
  * `class` 키워드
  * 클래스 이름
  * 타입 파라미터(있는 경우)
  * [주 생성자(Primary constructor)](#primary-constructor) (선택 사항)
* **클래스 본문(Class body)** (선택 사항): 중괄호 `{}`로 둘러싸여 있으며 다음과 같은 **클래스 멤버**를 포함:
  * [부 생성자(Secondary constructors)](#secondary-constructors)
  * [초기화 블록(Initializer blocks)](#initializer-blocks)
  * [함수(Functions)](functions.md)
  * [프로퍼티(Properties)](properties.md)
  * [중첩 클래스 및 내부 클래스(Nested and inner classes)](nested-classes.md)
  * [객체 선언(Object declarations)](object-declarations.md)

클래스 헤더와 본문 모두 최소한으로 유지할 수 있습니다. 클래스에 본문이 없다면 중괄호 `{}`를 생략할 수 있습니다:

```kotlin
// 주 생성자가 있지만 본문은 없는 클래스 
class Person(val name: String, var age: Int)
```

다음은 헤더와 본문이 있는 클래스를 선언한 다음, 해당 클래스로부터 [인스턴스를 생성](#creating-instances)하는 예제입니다:

```kotlin
// name 프로퍼티를 초기화하는 
// 주 생성자를 가진 Person 클래스
class Person(val name: String) {
    // age 프로퍼티를 가진 클래스 본문
    var age: Int = 0
}

fun main() {
    // 생성자를 호출하여 Person 클래스의 인스턴스를 생성합니다
    val person = Person("Alice")

    // 인스턴스의 프로퍼티에 접근합니다
    println(person.name)
    // Alice
    println(person.age)
    // 0
}
```
{kotlin-runnable="true" id="class-with-header-and-body"}

## 인스턴스 생성하기 {id="creating-instances"}

인스턴스는 프로그램에서 클래스를 청사진 삼아 실제로 다룰 실제 객체를 만들 때 생성됩니다.

클래스의 인스턴스를 생성하려면 [함수](functions.md)를 호출하는 것과 유사하게 클래스 이름 뒤에 괄호 `()`를 붙입니다:

```kotlin
// Person 클래스의 인스턴스를 생성합니다
val anonymousUser = Person()
```

Kotlin에서는 다음과 같이 인스턴스를 생성할 수 있습니다:

* **인자 없이 생성** (`Person()`): 클래스에 기본값이 선언되어 있는 경우, 기본값을 사용하여 인스턴스를 생성합니다.
* **인자를 전달하여 생성** (`Person(value)`): 특정 값을 전달하여 인스턴스를 생성합니다.

생성된 인스턴스는 가변(`var`) 또는 읽기 전용(`val`) [변수](basic-syntax.md#variables)에 할당할 수 있습니다:

```kotlin
// 기본값을 사용하여 인스턴스를 생성하고 
// 가변 변수에 할당합니다
var anonymousUser = Person()

// 특정 값을 전달하여 인스턴스를 생성하고 
// 읽기 전용 변수에 할당합니다
val namedUser = Person("Joe")
```

인스턴스는 [`main()` 함수](basic-syntax.md#program-entry-point) 내부, 다른 함수 내부, 또는 다른 클래스 내부 등 필요한 곳 어디에서든 생성할 수 있습니다. 또한 다른 함수 내에서 인스턴스를 생성하고 `main()`에서 해당 함수를 호출할 수도 있습니다.

다음 코드는 이름을 저장하기 위한 프로퍼티가 있는 `Person` 클래스를 선언합니다. 또한 기본 생성자 값과 특정 값을 각각 사용하여 인스턴스를 생성하는 방법을 보여줍니다:

```kotlin
// name을 기본값으로 초기화하는 
// 주 생성자가 있는 클래스 헤더
class Person(val name: String = "Sebastian")

fun main() {
    // 생성자의 기본값을 사용하여 인스턴스를 생성합니다
    val anonymousUser = Person()

    // 특정 값을 전달하여 인스턴스를 생성합니다
    val namedUser = Person("Joe")

    // 인스턴스의 name 프로퍼티에 접근합니다
    println(anonymousUser.name)
    // Sebastian
    println(namedUser.name)
    // Joe
}
```
{kotlin-runnable="true" id="create-instance-of-a-class"}

> 다른 객체 지향 프로그래밍 언어와 달리 Kotlin에서는 클래스 인스턴스를 생성할 때 `new` 키워드가 필요하지 않습니다.
>
{style="note"}

중첩 클래스, 내부 클래스 및 익명 내부 클래스의 인스턴스 생성에 대한 자세한 내용은 [중첩 클래스(Nested classes)](nested-classes.md) 섹션을 참조하세요.

## 멤버 함수와 상태 {id="member-functions-and-state"}

클래스는 [프로퍼티](properties.md)에 데이터를 저장하고 [멤버 함수](functions.md#member-functions)에 동작을 정의합니다. 인스턴스의 _상태(state)_는 클래스 자체에 선언되었거나 상위 클래스로부터 상속받은, [백킹 필드(backing field)](properties.md#backing-fields)가 있는 프로퍼티에 저장된 값들의 집합입니다.

그 외의 모든 멤버는 상태를 보유하지 않으며, 백킹 필드가 저장하고 있는 상태를 읽거나 업데이트할 수만 있습니다. 여기에는 멤버 함수와 다른 프로퍼티로부터 값을 계산하는 [커스텀 게터 또는 세터](properties.md#custom-getters-and-setters)를 가진 프로퍼티가 포함됩니다.

`var`로 선언된 프로퍼티는 변경할 수 있으므로(mutable), 멤버 함수가 이를 읽고 업데이트할 수 있습니다. 각 인스턴스는 고유한 상태를 유지하므로 한 인스턴스를 변경해도 다른 인스턴스에는 영향을 미치지 않습니다:

```kotlin
// 가변 balance 프로퍼티를 가진 클래스
class BankAccount(val owner: String, var balance: Int = 0) {
    // 상태를 업데이트하는 멤버 함수
    fun deposit(amount: Int) {
        balance += amount
    }

    // 유효한 경우에만 상태를 업데이트하고, 
    // 업데이트 성공 여부를 반환하는 멤버 함수
    fun withdraw(amount: Int): Boolean {
        if (amount > balance) return false
        balance -= amount
        return true
    }

    // 상태를 읽는 멤버 함수
    fun describe(): String = "$owner has $balance coins"
}

fun main() {
    val alice = BankAccount("Alice")
    val bob = BankAccount("Bob", balance = 50)

    // alice 인스턴스의 상태를 업데이트합니다
    alice.deposit(100)
    println(alice.describe())
    // Alice has 100 coins

    // 출금에 실패하면 상태가 변경되지 않고 유지됩니다
    println(alice.withdraw(500))
    // false
    println(alice.describe())
    // Alice has 100 coins

    // 출금에 성공하면 상태가 업데이트됩니다
    println(alice.withdraw(30))
    // true
    println(alice.describe())
    // Alice has 70 coins

    // bob 인스턴스는 독립적인 자체 상태를 유지합니다
    println(bob.describe())
    // Bob has 50 coins
}
```
{kotlin-runnable="true" id="class-member-functions-state"}

`val` 프로퍼티는 읽기 전용이므로 멤버 함수에서 재할당할 수 없습니다. 위 예제의 `owner`처럼 인스턴스의 수명 주기 동안 동일하게 유지되어야 하는 데이터에는 `val`을 사용하세요. 변경되는 데이터에는 `var`를 사용합니다:

```kotlin
class BankAccount(val owner: String, var balance: Int = 0) {
    fun rename(newOwner: String) {
        // owner = newOwner // 오류: val은 재할당할 수 없습니다
        balance = 0 // 정상: balance는 var입니다
    }
}
```

> `val` 변수에 할당된 인스턴스에서 멤버 함수를 호출하더라도 해당 인스턴스의 상태는 여전히 변경될 수 있습니다. `val`은 변수가 가리키는 객체가 아니라 _변수 자체_를 읽기 전용으로 만듭니다.
>
{style="note"}

유효하지 않은 값을 거부하는 등 프로퍼티를 읽거나 쓰는 방식을 제어하려면 [커스텀 게터 또는 세터](properties.md#custom-getters-and-setters)를 정의하세요. 클래스 외부로부터 상태를 숨기려면 프로퍼티를 `private`으로 지정하고 대신 멤버 함수를 노출하세요. 자세한 내용은 [가시성 제한자(Visibility modifiers)](visibility-modifiers.md)를 참조하세요.

## 생성자와 초기화 블록 {id="constructors-and-initializer-blocks"}

클래스 인스턴스를 생성할 때는 해당 클래스의 생성자 중 하나를 호출합니다. Kotlin의 클래스는 하나의 [_주 생성자(primary constructor)_](#primary-constructor)와 하나 이상의 [_부 생성자(secondary constructors)_](#secondary-constructors)를 가질 수 있습니다.

주 생성자는 클래스를 초기화하는 기본적인 방법입니다. 클래스 헤더에서 선언합니다. 부 생성자는 추가적인 초기화 로직을 제공하며, 클래스 본문에서 선언합니다.

주 생성자와 부 생성자는 모두 선택 사항입니다. 생성자를 전혀 선언하지 않은 클래스라도 매개변수가 없는 암시적인 주 생성자를 갖습니다. 자세한 내용은 [생성자가 없는 클래스](#classes-without-constructors)를 참조하세요.

### 주 생성자 {id="primary-constructor"}

주 생성자는 인스턴스가 [생성될 때](#creating-instances) 초기 상태를 설정합니다. 주 생성자 선언은 매개변수 목록만 나열할 수 있으며 코드를 포함할 수 없습니다. 주 생성자가 실행되는 동안 실행되어야 하는 코드가 있다면 클래스 본문의 [초기화 블록](#initializer-blocks)에 추가하세요.

주 생성자를 선언하려면 클래스 이름 뒤의 클래스 헤더에 배치합니다:

```kotlin
class Person constructor(name: String) { /* Class body */ }
```

주 생성자에 [어노테이션](annotations.md)이나 [가시성 제한자](visibility-modifiers.md#constructors)가 없다면 `constructor` 키워드를 생략할 수 있습니다:

```kotlin
class Person(name: String) { /* Class body */ }
```

주 생성자는 매개변수를 프로퍼티로 선언할 수 있습니다. 읽기 전용 프로퍼티를 선언하려면 인자 이름 앞에 `val` 키워드를 사용하고, 변경 가능한 프로퍼티에는 `var` 키워드를 사용합니다:

```kotlin
class Person(val name: String, var age: Int) { /* Class body */ }
```

이러한 생성자 매개변수 프로퍼티는 인스턴스의 일부로 저장되며 클래스 외부에서 접근할 수 있습니다.

프로퍼티가 아닌 일반적인 주 생성자 매개변수를 선언하는 것도 가능합니다. 이러한 매개변수는 앞에 `val`이나 `var`가 붙지 않으므로 인스턴스에 저장되지 않고 클래스 본문 내에서만 사용할 수 있습니다:

```kotlin
// 프로퍼티이기도 한 주 생성자 매개변수
class PersonWithProperty(val name: String) {
    fun greet() {
        println("Hello, $name")
    }
}

// 주 생성자 매개변수 전용 (프로퍼티로 저장되지 않음)
class PersonWithAssignment(name: String) {
    // 나중에 사용하려면 프로퍼티에 할당해야 합니다
    val displayName: String = name
    
    fun greet() {
        println("Hello, $displayName")
    }
}
```

주 생성자에 선언된 프로퍼티는 클래스의 [멤버 함수](functions.md#member-functions)에서 접근할 수 있습니다:

```kotlin
// 프로퍼티를 선언하는 주 생성자가 있는 클래스
class Person(val name: String, var age: Int) {
    // 클래스 프로퍼티에 접근하는 멤버 함수
    fun introduce(): String {
        return "Hi, I'm $name and I'm $age years old."
    }

    // 클래스 프로퍼티를 업데이트하는 멤버 함수
    fun celebrateBirthday() {
        age++
    }
}

fun main() {
    val person = Person("Alice", 29)
    println(person.introduce())
    // Hi, I'm Alice and I'm 29 years old.

    // 인스턴스의 age 프로퍼티를 업데이트합니다
    person.celebrateBirthday()
    println(person.introduce())
    // Hi, I'm Alice and I'm 30 years old.
}
```
{kotlin-runnable="true" id="class-member-function-properties"}

주 생성자의 프로퍼티에 기본값을 할당할 수도 있습니다:

```kotlin
class Person(val name: String = "John", var age: Int = 30) { /* Class body */ }
```

[인스턴스 생성](#creating-instances) 시 생성자에 아무런 값도 전달되지 않으면 프로퍼티는 기본값을 사용합니다:

```kotlin
// name과 age의 기본값을 포함하는 
// 주 생성자가 있는 클래스
class Person(val name: String = "John", var age: Int = 30)

fun main() {
    // 기본값을 사용하여 인스턴스를 생성합니다
    val person = Person()
    println("Name: ${person.name}, Age: ${person.age}")
    // Name: John, Age: 30
}
```
{kotlin-runnable="true" id="class-with-primary-constructor"}

주 생성자 매개변수를 사용하여 클래스 본문에서 추가적인 클래스 프로퍼티를 직접 초기화할 수 있습니다:

```kotlin
// name과 age의 기본값을 포함하는 
// 주 생성자가 있는 클래스
class Person(
    val name: String = "John",
    var age: Int = 30
) {
    // 주 생성자 매개변수를 통해 
    // description 프로퍼티를 초기화합니다
    val description: String = "Name: $name, Age: $age"
}

fun main() {
    // Person 클래스의 인스턴스를 생성합니다
    val person = Person()
    // description 프로퍼티에 접근합니다
    println(person.description)
    // Name: John, Age: 30
}
```
{kotlin-runnable="true" id="class-with-default-values"}

함수와 마찬가지로 생성자 선언에서도 [트레일링 쉼표(trailing commas)](coding-conventions.md#trailing-commas)를 사용할 수 있습니다:

```kotlin
class Person(
    val name: String,
    val lastName: String,
    var age: Int,
) { /* Class body */ }
```

인스턴스 생성 중에 초기화 코드를 실행하고 싶다면 클래스 본문 내의 [초기화 블록](#initializer-blocks)을 사용하세요.

### 초기화 블록 {id="initializer-blocks"}

주 생성자는 클래스를 초기화하고 프로퍼티를 설정합니다. 대부분의 경우 간단한 코드로 이를 처리할 수 있습니다.

[인스턴스 생성](#creating-instances) 중에 더 복잡한 연산을 수행해야 한다면 해당 로직을 클래스 본문의 _초기화 블록_에 넣으세요. 이 블록들은 주 생성자가 실행될 때 함께 실행됩니다.

초기화 블록은 `init` 키워드 뒤에 중괄호 `{}`를 붙여 선언합니다. 초기화 중에 실행하고 싶은 코드를 중괄호 안에 작성합니다:

```kotlin
// name과 age를 초기화하는 주 생성자가 있는 클래스
class Person(val name: String, var age: Int) {
    init {
        // 인스턴스가 생성될 때 초기화 블록이 실행됩니다
        println("Person created: $name, age $age.")
    }
}

fun main() {
    // Person 클래스의 인스턴스를 생성합니다
    Person("John", 30)
    // Person created: John, age 30.
}
```
{kotlin-runnable="true" id="class-with-initializer-block"}

필요한 만큼 초기화 블록(`init {}`)을 추가할 수 있습니다. 초기화 블록은 프로퍼티 초기화 식과 함께 클래스 본문에 나타나는 순서대로 실행됩니다:

```kotlin
//sampleStart
// name과 age를 초기화하는 주 생성자가 있는 클래스
class Person(val name: String, var age: Int) {
    // 첫 번째 초기화 블록
    init {
        // 인스턴스가 생성될 때 가장 먼저 실행됩니다
        println("Person created: $name, age $age.")
    }

    // 두 번째 초기화 블록
    init {
        // 첫 번째 초기화 블록 이후에 실행됩니다
        if (age < 18) {
            println("$name is a minor.")
        } else {
            println("$name is an adult.")
        }
    }
}

fun main() {
    // Person 클래스의 인스턴스를 생성합니다
    Person("John", 30)
    // Person created: John, age 30.
    // John is an adult.
}
//sampleEnd
```
{kotlin-runnable="true" id="class-with-second-initializer-block"}

초기화 블록에서는 주 생성자 매개변수를 사용할 수 있습니다. 예를 들어 위의 코드에서 첫 번째와 두 번째 초기화 블록은 주 생성자의 `name` 및 `age` 매개변수를 사용합니다.

`init` 블록의 대표적인 사용 사례는 데이터 유효성 검사입니다. 예를 들어 [`require` 함수](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin/require.html)를 호출할 수 있습니다:

```kotlin
class Person(val age: Int) {
    init {
        require(age > 0) { "age must be positive" }
    }
}
```

### 부 생성자 {id="secondary-constructors"}

Kotlin에서 부 생성자(secondary constructor)는 클래스가 주 생성자 외에 추가로 가질 수 있는 생성자입니다. 부 생성자는 클래스를 초기화하는 여러 방법이 필요할 때나 [Java와의 상호 운용성(interoperability)](java-to-kotlin-interop.md)을 위해 유용합니다.

부 생성자를 선언하려면 클래스 본문 안에서 `constructor` 키워드를 사용하고 괄호 `()` 안에 생성자 매개변수를 작성합니다. 생성자 로직은 중괄호 `{}` 안에 추가합니다:

```kotlin
// name과 age를 초기화하는 주 생성자가 있는 클래스 헤더
class Person(val name: String, var age: Int) {

    // age를 String으로 받아 
    // Int로 변환하는 부 생성자
    constructor(name: String, age: String) : this(name, age.toIntOrNull() ?: 0) {
        println("$name created with converted age: ${this.age}")
    }
}

fun main() {
    // age를 String으로 받는 부 생성자를 사용합니다
    Person("Bob", "8")
    // Bob created with converted age: 8
}
```
{kotlin-runnable="true" id="class-with-secondary-constructor"}

> `age.toIntOrNull() ?: 0` 표현식은 엘비스 연산자를 사용합니다. 자세한 내용은 [Null 안전성(Null safety)](null-safety.md#elvis-operator)을 참조하세요.
>
{style="tip"}

위 코드에서 부 생성자는 [`this` 키워드](this-expressions.md)를 통해 주 생성자에 위임(delegate)하며, `name`과 정수로 변환된 `age` 값을 전달합니다. `this`는 현재 인스턴스를 참조하므로, `this.age`는 생성 중인 인스턴스의 `age` 프로퍼티에 접근합니다.

클래스에 주 생성자가 있는 경우, 모든 부 생성자는 직접적으로든 간접적으로든 주 생성자에 위임해야 합니다. 이러한 위임 과정을 통해 부 생성자 로직이 실행되기 전에 모든 주 생성자의 초기화 로직이 반드시 먼저 실행되도록 보장합니다.

생성자 위임은 다음과 같이 이루어질 수 있습니다:
* **직접 위임(Direct)**: 부 생성자가 주 생성자를 즉시 호출합니다.
* **간접 위임(Indirect)**: 한 부 생성자가 다른 부 생성자를 호출하고, 그 부 생성자가 다시 주 생성자에 위임합니다.

다음은 직접 위임과 간접 위임이 어떻게 동작하는지 보여주는 예제입니다:

```kotlin
// name과 age를 초기화하는 주 생성자가 있는 클래스 헤더
class Person(
    val name: String,
    var age: Int
) {
    // 주 생성자로 직접 위임하는 부 생성자
    constructor(name: String) : this(name, 0) {
        println("Person created with default age: $age and name: $name.")
    }

    // 간접 위임하는 부 생성자: 
    // this("Bob") -> constructor(name: String) -> 주 생성자
    constructor() : this("Bob") {
        println("New person created with default age: $age and name: $name.")
    }
}

fun main() {
    // 직접 위임을 기반으로 인스턴스를 생성합니다
    Person("Alice")
    // Person created with default age: 0 and name: Alice.

    // 간접 위임을 기반으로 인스턴스를 생성합니다
    Person()
    // Person created with default age: 0 and name: Bob.
    // New person created with default age: 0 and name: Bob.
}
```
{kotlin-runnable="true" id="class-delegation"}

초기화 블록(`init {}`)이 있는 클래스에서는 해당 블록 내의 코드가 주 생성자의 일부가 됩니다. 부 생성자는 항상 주 생성자에 먼저 위임하므로, 모든 초기화 블록과 프로퍼티 초기화 식이 부 생성자의 본문보다 먼저 실행됩니다. 클래스에 주 생성자가 없더라도 이러한 위임은 암시적으로 일어납니다:

```kotlin
// 주 생성자가 없는 클래스 헤더
class Person {
    // 인스턴스가 생성될 때 초기화 블록이 실행됩니다
    init {
        // 부 생성자보다 먼저 실행됩니다
        println("1. First initializer block runs")
    }

    // 정수형 매개변수를 받는 부 생성자
    constructor(i: Int) {
        // 초기화 블록 이후에 실행됩니다
        println("2. Person $i is created")
    }
}

fun main() {
    // Person 클래스의 인스턴스를 생성합니다
    Person(1)
    // 1. First initializer block runs
    // 2. Person 1 is created
}
```
{kotlin-runnable="true" id="class-delegation-sequence"}

### 생성자가 없는 클래스 {id="classes-without-constructors"}

생성자(주 생성자 또는 부 생성자)를 전혀 선언하지 않은 클래스는 매개변수가 없는 암시적인 주 생성자를 갖습니다:

```kotlin
// 명시적 생성자가 없는 클래스
class Person {
    // 선언된 주 생성자나 부 생성자가 없음
}

fun main() {
    // 암시적 주 생성자를 사용하여 
    // Person 클래스의 인스턴스를 생성합니다
    val person = Person()
}
```

이 암시적 주 생성자의 가시성은 `public`이므로 어디서든 접근할 수 있습니다. 클래스가 public 생성자를 갖지 않도록 하려면 기본 가시성이 아닌 빈 주 생성자를 선언하세요:

```kotlin
class Person private constructor() { /*...*/ }
```

> JVM 환경에서 주 생성자의 모든 매개변수에 기본값이 있는 경우, 컴파일러는 해당 기본값들을 사용하는 매개변수 없는 생성자를 암시적으로 제공합니다.
> 
> 이를 통해 매개변수 없는 생성자를 통해 클래스 인스턴스를 생성하는 [Jackson](https://github.com/FasterXML/jackson)이나 [Spring Data JPA](https://spring.io/projects/spring-data-jpa)와 같은 라이브러리를 Kotlin과 함께 더 쉽게 사용할 수 있습니다.
>
> 다음 예제에서 Kotlin은 기본값 `""`을 사용하는 매개변수 없는 생성자 `Person()`을 암시적으로 제공합니다:
> 
> ```kotlin
> class Person(val personName: String = "")
> ```
>
{style="note"}

## 상속 {id="inheritance"}

Kotlin에서의 클래스 상속을 사용하면 기존 클래스(기본 클래스)로부터 새 클래스(파생 클래스)를 생성하여, 동작을 추가하거나 수정하면서 기존 클래스의 프로퍼티와 함수를 물려받을 수 있습니다.

파생 클래스에 주 생성자가 있는 경우, 기본 클래스는 해당 매개변수에 맞춰 주 생성자에서 초기화되어야 합니다.

파생 클래스에 주 생성자가 없는 경우, 각 [부 생성자](#secondary-constructors)가 기본 클래스를 직접 초기화해야 합니다. 각 부 생성자는 기본 클래스 생성자 인자와 함께 `super` 키워드를 포함하거나, 기본 클래스를 초기화하는 동일한 클래스의 다른 부 생성자에게 위임해야 합니다:

```kotlin
// 상속을 위해 열려 있는(open) 기본 클래스
open class Person(val name: String) {
    init {
        println("Person $name created")
    }
}

// 주 생성자가 없는 파생 클래스
class Student : Person {
    var school: String

    // super 키워드를 사용하여 
    // 기본 클래스를 초기화하는 부 생성자
    constructor(name: String) : super(name) {
        school = "Unknown"
    }

    // 상위 클래스를 호출하는 다른 부 생성자에게 
    // 위임하는 부 생성자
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

각각의 부 생성자는 기본 클래스의 서로 다른 생성자를 호출할 수 있습니다.

상속 계층 구조와 `open` 키워드 사용 방법에 대한 자세한 내용은 [상속(Inheritance)](inheritance.md) 섹션을 참조하세요.

## 추상 클래스 {id="abstract-classes"}

Kotlin에서 추상 클래스는 직접 인스턴스화할 수 없는 클래스입니다. 추상 클래스는 실제 동작을 정의하는 다른 클래스에 의해 상속되도록 설계되었습니다. 이 동작을 _구현(implementation)_이라고 합니다.

추상 클래스는 서브클래스에서 반드시 구현해야 하는 추상 프로퍼티와 함수를 선언할 수 있습니다.

추상 클래스도 생성자를 가질 수 있습니다. 이러한 생성자는 클래스 프로퍼티를 초기화하고 서브클래스에 필수 매개변수를 강제합니다. 추상 클래스를 선언하려면 `abstract` 키워드를 사용합니다:

```kotlin
abstract class Person(val name: String, val age: Int)
```

추상 클래스는 추상 멤버와 비추상 멤버(프로퍼티 및 함수)를 모두 가질 수 있습니다. 멤버를 추상으로 선언하려면 `abstract` 키워드를 명시적으로 사용해야 합니다.

추상 클래스나 함수는 기본적으로 상속이 가능하도록 암시되어 있으므로 `open` 키워드로 지정할 필요가 없습니다. `open` 키워드에 대한 자세한 내용은 [상속(Inheritance)](inheritance.md#open-keyword)을 참조하세요.

추상 멤버는 추상 클래스 내에 구현을 갖지 않습니다. 구현은 `override` 함수나 프로퍼티를 사용하여 서브클래스 또는 상속받는 클래스에서 정의합니다:

```kotlin
// name과 age를 선언하는 주 생성자가 있는 추상 클래스
abstract class Person(
    val name: String,
    val age: Int
) {
    // 추상 멤버 
    // 구현을 제공하지 않으며,
    // 서브클래스에서 반드시 구현해야 합니다
    abstract fun introduce()

    // 비추상 멤버 (구현이 있음)
    fun greet() {
        println("Hello, my name is $name.")
    }
}

// 추상 멤버에 대한 구현을 제공하는 서브클래스
class Student(
    name: String,
    age: Int,
    val school: String
) : Person(name, age) {
    // 서브클래스 자체의 상태를 저장하는 가변 프로퍼티
    var credits: Int = 0

    // 상태를 업데이트하는 멤버 함수
    fun enroll(course: String, courseCredits: Int) {
        credits += courseCredits
        println("$name enrolled in $course.")
    }

    override fun introduce() {
        println("I am $name, $age years old, and I study at $school with $credits credits.")
    }
}

fun main() {
    // Student 클래스의 인스턴스를 생성합니다
    val student = Student("Alice", 20, "Engineering University")
    
    // 비추상 멤버를 호출합니다
    student.greet()
    // Hello, my name is Alice.
    
    // 오버라이드된 추상 멤버를 호출합니다
    student.introduce()
    // I am Alice, 20 years old, and I study at Engineering University with 0 credits.

    // 인스턴스의 상태를 업데이트합니다
    student.enroll("Thermodynamics", 5)
    // Alice enrolled in Thermodynamics.
    student.enroll("Linear Algebra", 3)
    // Alice enrolled in Linear Algebra.

    // 업데이트된 상태를 출력합니다
    student.introduce()
    // I am Alice, 20 years old, and I study at Engineering University with 8 credits.
}
```
{kotlin-runnable="true" id="abstract-class"}

## 동반 객체 (Companion objects) {id="companion-objects"}

Kotlin에서 각 클래스는 하나의 [동반 객체(companion object)](object-declarations.md#companion-objects)를 가질 수 있습니다. 동반 객체는 클래스 인스턴스를 생성하지 않고도 클래스 이름을 사용하여 해당 멤버에 접근할 수 있게 해 주는 객체 선언의 한 종류입니다.

클래스의 인스턴스를 생성하지 않고 호출할 수 있으면서도 클래스와 논리적으로 연결되어 있는 함수(예: 팩토리 함수)를 작성해야 한다고 가정해 보겠습니다. 그런 경우 클래스 내부의 동반 [객체 선언](object-declarations.md) 안에 함수를 선언할 수 있습니다:

```kotlin
// name 프로퍼티를 선언하는 주 생성자가 있는 클래스
class Person(
    val name: String
) {
    // 동반 객체가 있는 클래스 본문
    companion object {
        fun createAnonymous() = Person("Anonymous")
    }
}

fun main() {
    // 클래스의 인스턴스를 생성하지 않고 함수를 호출합니다
    val anonymous = Person.createAnonymous()
    println(anonymous.name)
    // Anonymous
}
```
{kotlin-runnable="true" id="class-with-companion-object"}

클래스 내부에 동반 객체를 선언하면 클래스 이름만을 한정자(qualifier)로 사용하여 해당 멤버에 접근할 수 있습니다.

자세한 내용은 [동반 객체(Companion objects)](object-declarations.md#companion-objects)를 참조하세요.