[//]: # (title: 데이터 클래스)

<web-summary>Kotlin에서 데이터 클래스를 사용하는 방법, 컴파일러가 생성하는 멤버, 그리고 Pair 및 Triple 대신 명명된 데이터 클래스를 선택해야 하는 시점을 알아봅니다.</web-summary>

_데이터 클래스(data class)_는 보유하고 있는 데이터를 다루기 쉽게 만들기 위해 설계된 클래스입니다. 이는 _데이터 지향 프로그래밍(data-oriented programming)_ 접근 방식을 따릅니다. 단순한 데이터 구조가 순수한 값 형태로 정보를 보관하고, 분리된 함수들이 해당 데이터를 바탕으로 동작합니다. 다음과 같이 프로그램의 서로 다른 부분 간에 저장하거나 전달하는 값에 데이터 클래스를 사용하세요.

* 데이터베이스나 서버 응답에서 전달된 사용자 프로필 또는 기타 엔티티.
* 사용자 인터페이스의 점, 크기, 또는 색상.
* 시스템의 명령(command)이나 이벤트에 대한 설명.
* 나눗셈의 몫과 나머지와 같이 둘 이상의 값을 가지는 결과.

데이터 클래스와 [일반 클래스](classes.md)의 차이점은 데이터 클래스의 인스턴스가 인스턴스의 고유 식별성(identity) 대신 포함된 _데이터_에 의해 결정된다는 점입니다. 이는 데이터 클래스가 가진 [생성된 함수들](#generated-functions)에서 명확히 드러납니다. 데이터 클래스의 인스턴스를 출력하면 모든 기본 프로퍼티가 표시되며, 동등성(equality) 비교를 통해 동일한 데이터를 가진 두 인스턴스가 모든 용도에서 동일하게 취급되도록 보장합니다.

일반 클래스의 인스턴스와 마찬가지로 데이터 클래스 인스턴스 역시 객체입니다. 데이터 클래스 타입의 변수는 인스턴스에 대한 참조를 보유합니다. Kotlin은 스택이나 힙 할당에 대해 어떠한 보장도 하지 않으며, 데이터 클래스는 구조체(struct)도 값 타입(value type)도 아닙니다. 컴파일러가 객체를 생성하지 않고 표현할 수 있는 단일 값을 감싸는 타입이 필요한 경우, 대신 [인라인 값 클래스(inline value class)](inline-classes.md)를 사용하세요.

## 데이터 클래스 선언 {id="declare-a-data-class"}

데이터 클래스를 선언하려면 `class` 앞에 `data` 키워드를 추가하고 클래스가 보유할 데이터를 기본 생성자 파라미터로 선언합니다.

```kotlin
data class User(val name: String, val age: Int)
```

생성된 함수들의 일관성과 유의미함을 유지하기 위해 데이터 클래스는 다음 요구 사항을 충족해야 합니다.

* 기본 생성자는 최소 하나의 파라미터를 가져야 합니다.
* 모든 기본 생성자 파라미터는 `val` 또는 `var`로 표시되어야 합니다.
* 데이터 클래스는 항상 `final`이므로 [상속될 수 없습니다](#inheritance).
* `componentN()` 및 `copy()` 함수의 커스텀 구현을 제공할 수 없습니다. 하지만 [자동 생성된 함수](#generated-functions)를 대체하는 자체 `equals()`, `hashCode()`, `toString()` 함수는 작성할 수 있습니다.

다른 [클래스](classes.md)의 인스턴스와 동일한 방식으로 데이터 클래스의 인스턴스를 생성할 수 있습니다. 생성자 파라미터의 순서대로 인자를 전달하거나, `User(age = 35, name = "Jane")`과 같이 이름을 지정하여 임의의 순서로 전달할 수 있습니다.

일반 클래스와 마찬가지로 데이터 클래스도 기본값을 가진 생성자 파라미터를 가질 수 있으므로 호출부에서 해당 인자를 생략할 수 있습니다.
또한 다른 입력을 바탕으로 데이터를 빌드하고 기본 생성자에 위임하는 보조 생성자를 추가할 수도 있습니다.

```kotlin
data class Point(val x: Int = 0, val y: Int = 0) {
    // 값의 쌍(pair)으로부터 포인트를 생성합니다
    constructor(pair: Pair<Int, Int>) : this(pair.first, pair.second)
}

fun main() {
    println(Point())
    // Point(x=0, y=0)
    println(Point(y = 5))
    // Point(x=0, y=5)
}
```
{kotlin-runnable="true"}

> JVM에서 생성된 클래스에 파라미터가 없는 생성자가 필요하다면 프로퍼티의 기본값을 지정해야 합니다.
>
> ```kotlin
> data class User(val name: String = "", val age: Int = 0)
> ```
>
> 자세한 내용은 [생성자 및 초기화 블록](classes.md#constructors-and-initializer-blocks)을 참고하세요.
>
{style="note"}

일반 클래스와 마찬가지로 함수나 계산된 프로퍼티와 같은 다른 클래스 멤버를 추가할 수 있으며, `init` 블록에서 데이터의 유효성을 검사할 수 있습니다.

```kotlin
data class User(val name: String, val age: Int) {
    init {
        require(age >= 0) { "Age must not be negative" }
    }

    val isAdult: Boolean
        get() = age >= 18

    fun greet() = "Hello, $name!"
}
```

[생성된 함수](#generated-functions)는 기본 생성자에 선언된 [프로퍼티](#properties)만 사용합니다.

다른 파일에서 `fun User.canVote(): Boolean = age >= 18`과 같이 데이터 클래스에 대한 [확장 함수](extensions.md#extension-functions)를 선언할 수도 있습니다.

## 생성된 함수 {id="generated-functions"}

다음 표는 컴파일러가 데이터 클래스에 대해 자동으로 생성하는 모든 멤버를 나열합니다.

| 멤버 | 설명 |
|------------------------------------------------------------------------------------------|-----------------------------------------------------------------------------------------------------------------------------------------------------------|
| [`equals()`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin/-any/equals.html) | 다른 인스턴스가 동일한 타입이고 기본 생성자의 모든 프로퍼티가 같으면 `true`를 반환합니다. `==` 연산자는 이 함수를 기반으로 동작합니다. |
| [`hashCode()`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin/-any/hash-code.html) | 기본 생성자의 프로퍼티로부터 계산된 해시 코드를 반환하므로, 인스턴스가 셋(set)의 원소나 맵(map)의 키로 동작할 수 있습니다. |
| [`toString()`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin/-any/to-string.html) | `User(name=John, age=42)`와 같이 클래스 이름과 기본 생성자의 프로퍼티가 포함된 문자열을 반환합니다. |
| [`copy()`](#copying) | 인자로 전달한 프로퍼티를 제외하고 동일한 프로퍼티를 가진 새 인스턴스를 반환합니다. |
| [`componentN()`](destructuring-declarations.md) | 지정된 위치의 프로퍼티 값을 반환하여 위치 기반 [구조 분해 선언](#destructuring)을 가능하게 합니다. |

생성된 함수들이 동작하는 간단한 예시는 다음과 같습니다.

```kotlin
data class User(val name: String, val age: Int)

fun main() {
    val u1 = User("John", 42)
    val u2 = u1.copy(age = 43)

    // toString() 함수를 사용하여 인스턴스를 출력합니다
    println(u1)
    // User(name=John, age=42)

    // equals()를 사용하여 인스턴스를 비교하고 componentN() 함수로 복사본을 구조 분해합니다
    println(u1 == User("John", 42))
    // true
    [val name, val age] = u2
    println("$name is $age")
    // John is 43
}
```
{kotlin-runnable="true"}

> 생성된 `equals()`, `hashCode()`, `toString()` 함수는 기본 생성자의 프로퍼티를 재귀적으로 처리합니다. 인스턴스들이 서로를 참조하는 경우, 이러한 함수들이 무한히 재귀 호출되어 `StackOverflowError`와 함께 실패할 수 있습니다.
>
> 그래프, 이중 연결 리스트, 부모 링크가 있는 트리와 같은 순환 데이터 구조의 경우, 링크를 데이터 외부에 유지하거나(예: 식별자 사용) 무한 재귀를 방지하는 커스텀 구현을 가진 일반 클래스를 사용하세요.
>
{style="warning"}

### 프로퍼티 {id="properties"}

컴파일러는 자동으로 생성되는 함수에 기본 생성자 내부에 정의된 프로퍼티만 사용합니다. 생성된 구현에서 프로퍼티를 제외하려면 클래스 본문 내부에 선언하세요.

```kotlin
data class Person(val name: String) {
    var age: Int = 0
}
```

아래 예제에서 컴파일러는 `name` 프로퍼티만 사용하여 `toString()`, `equals()`, `hashCode()`, `copy()` 구현을 생성합니다. 또한 컴포넌트 함수도 `component1()` 하나만 생성합니다.
`age` 프로퍼티는 클래스 본문 내에 선언되어 제외됩니다.
따라서 `equals()`는 기본 생성자의 프로퍼티만 평가하므로 `name`은 같지만 `age` 값이 다른 두 `Person` 객체는 동등한 것으로 간주됩니다.

```kotlin
data class Person(val name: String) {
    var age: Int = 0
}

fun main() {
    val person1 = Person("John")
    val person2 = Person("John")
    person1.age = 10
    person2.age = 20

    println("person1 == person2: ${person1 == person2}")
    // person1 == person2: true

    println("person1 with age ${person1.age}: ${person1}")
    // person1 with age 10: Person(name=John)

    println("person2 with age ${person2.age}: ${person2}")
    // person2 with age 20: Person(name=John)
}
```
{kotlin-runnable="true"}

> 데이터 클래스의 기본 생성자 프로퍼티에는 `var`보다 `val`을 사용하는 것이 좋습니다.
> 변경되지 않는 인스턴스는 관리가 더 쉬우며, 셋의 원소나 맵의 키로 사용되는 동안 `hashCode()`가 안정적으로 유지됩니다. 값을 변경하려면 [`copy()` 함수](#copying)를 사용하여 새 인스턴스를 생성하세요.
>
{style="tip"}

#### 비공개(private) 프로퍼티 {id="private-properties"}

기본 생성자 프로퍼티는 `private`일 수 있습니다. 컴파일러는 여전히 이를 생성된 함수에서 사용합니다. `toString()`은 이를 출력하고, `equals()` 및 `hashCode()`는 이를 고려하며, `copy()`는 명명된 인자로 이를 허용합니다.
해당 `componentN()` 함수만 private이 됩니다.

```kotlin
data class Secret(val id: Int, private val token: String)

fun main() {
    val secret = Secret(1, "abc")

    // private 프로퍼티도 생성된 toString()에 포함됩니다
    println(secret)
    // Secret(id=1, token=abc)

    // ... 그리고 생성된 equals()와 hashCode()에도 포함됩니다
    println(secret == Secret(1, "abc"))
    // true

    // copy()는 public이며 이름으로 private 프로퍼티를 전달받습니다
    println(secret.copy(token = "xyz"))
    // Secret(id=1, token=xyz)
}
```
{kotlin-runnable="true"}

`component2()` 역시 private이므로, 이러한 인스턴스는 선언된 클래스 내부에서만 구조 분해할 수 있습니다.

생성된 `toString()`에는 private 기본 생성자 프로퍼티의 값도 포함됩니다.
프로퍼티가 민감한 데이터를 보유하고 있다면 `toString()` 함수를 오버라이드하세요.

```kotlin
data class Credentials(val user: String, private val password: String) {
    override fun toString(): String = "Credentials(user=$user, password=***)"
}
```

#### 프로퍼티 접근자 {id="property-accessors"}

[프로퍼티 접근자](properties.md#custom-getters-and-setters)는 데이터 클래스에서도 일반 클래스와 동일하게 작동합니다.
기본적으로 `val` 프로퍼티에는 getter가 생성되고, `var` 프로퍼티에는 getter와 setter가 생성됩니다.
JVM에서 이는 `data class User(val name: String, var age: Int)`가 `getName()`, `getAge()`, `setAge()`를 통해 Java 코드에 프로퍼티를 노출함을 의미합니다.

기본 생성자 프로퍼티에는 커스텀 접근자를 작성할 수 없습니다. `get()`과 `set()`은 클래스 본문에 선언된 프로퍼티에만 허용되기 때문입니다. 예를 들어 다음 코드는 컴파일되지 않습니다.

```kotlin
data class Temperature(val celsius: Double) {
    // Error: expecting member declaration
    // get() = celsius
}
```

프로퍼티로부터 값을 계산하려면 클래스 본문에 커스텀 getter를 가진 프로퍼티를 추가로 선언하세요.

```kotlin
data class Temperature(val celsius: Double) {
    val fahrenheit: Double
        get() = celsius * 9 / 5 + 32
}

fun main() {
    val temperature = Temperature(100.0)

    println(temperature.fahrenheit)
    // 212.0

    // 기본 생성자 프로퍼티만 출력합니다
    println(temperature)
    // Temperature(celsius=100.0)
}
```
{kotlin-runnable="true"}

클래스 호출자가 저장된 값 대신 변환된 값을 필요로 하는 경우, 생성자 프로퍼티를 `private`으로 유지하고 커스텀 getter가 있는 프로퍼티를 노출하세요. 생성된 함수는 여전히 저장된 프로퍼티를 사용합니다.

```kotlin
data class Name(private val raw: String) {
    val value: String
        get() = raw.trim()
}

fun main() {
    val name = Name("  Jane  ")

    println(name.value)
    // Jane

    // toString()으로 저장된 값을 출력합니다
    println(name)
    // Name(raw=  Jane  )
}
```
{kotlin-runnable="true"}

#### 컬렉션 및 배열 {id="collections-and-arrays"}

데이터 클래스 프로퍼티는 컬렉션을 포함하여 모든 타입을 가질 수 있습니다.

* 다른 데이터 클래스를 포함한 모든 요소 타입의 `List`, `Set`, `Map`.
* `Array` (단, 생성된 `equals()` 및 `hashCode()` 함수는 배열을 참조로 비교함).
* `List<String>?`과 같은 널 가능(nullable) 컬렉션 타입, 그리고 `emptyList()`와 같은 빈 컬렉션 또는 기본 컬렉션.

프로퍼티에 저장된 리스트는 다른 리스트와 동일하게 다룰 수 있습니다.

```kotlin
data class Article(val title: String, val tags: List<String>)

fun main() {
    val article = Article("Data classes", listOf("kotlin", "classes"))

    // toString()을 사용하여 리스트 내용을 출력합니다
    println(article)
    // Article(title=Data classes, tags=[kotlin, classes])

    println(article.tags.size)
    // 2
    println(article.tags.contains("kotlin"))
    // true
}
```
{kotlin-runnable="true"}

호출자가 해당 생성자 인자를 생략할 수 있도록 `Set` 및 `Map` 프로퍼티에 기본값을 지정할 수도 있습니다.

```kotlin
data class Config(
    val name: String,
    val features: Set<String> = emptySet(),
    val options: Map<String, String> = emptyMap()
)

fun main() {
    val config = Config("server", setOf("logging", "logging"), mapOf("port" to "8080"))

    // Set은 고유한 요소만 유지합니다
    println(config.features)
    // [logging]
    println(config.options["port"])
    // 8080

    // 기본값이 있으므로 두 컬렉션 모두 생략 가능합니다
    println(Config("client"))
    // Config(name=client, features=[], options={})
}
```
{kotlin-runnable="true"}

데이터 클래스는 중첩된 데이터를 표현하는 일반적인 방법인 객체 리스트를 포함할 수도 있습니다.

```kotlin
data class Track(val title: String, val seconds: Int)
data class Album(val name: String, val tracks: List<Track>)

fun main() {
    val album = Album(
        "Kotlin Hits",
        listOf(Track("Data classes", 210), Track("Sealed classes", 185))
    )

    // 중첩된 인스턴스의 프로퍼티를 읽습니다
    println(album.tracks.first().title)
    // Data classes

    // 표준 컬렉션 함수와 함께 리스트를 사용합니다
    println(album.tracks.map { it.seconds }.sum())
    // 395

    // toString()은 중첩된 인스턴스도 함께 출력합니다
    println(album)
    // Album(name=Kotlin Hits, tracks=[Track(title=Data classes, seconds=210), Track(title=Sealed classes, seconds=185)])
}
```
{kotlin-runnable="true"}

> 가변(mutable) 컬렉션보다는 `List` 및 `Set`과 같은 읽기 전용 컬렉션 타입을 선호하세요. 가변 컬렉션은 인스턴스가 생성된 후 변경될 수 있으며, 이는 `hashCode()`를 변경시킵니다. 인스턴스와 해당 [복사본](#copying)은 동일한 컬렉션 객체를 공유합니다.
>
{style="tip"}

생성된 `equals()` 및 `hashCode()` 함수는 기본 생성자에 선언된 프로퍼티의 값을 사용합니다.
`List`, `Set`, `Map`은 내용을 비교하므로 동일한 요소를 가진 두 인스턴스는 같습니다. 하지만 `Array`는 참조로 비교되므로 동일한 요소를 가진 서로 다른 배열을 포함하는 두 인스턴스는 서로 **동등하지 않습니다**.

```kotlin
data class ListTags(val items: List<String>)
data class ArrayTags(val items: Array<String>)

fun main() {
    // 리스트의 내용이 동일하므로 인스턴스도 동등합니다
    println(ListTags(listOf("kotlin", "classes")) == ListTags(listOf("kotlin", "classes")))
    // true

    // 배열은 서로 다른 객체이므로 인스턴스가 동등하지 않습니다
    println(ArrayTags(arrayOf("kotlin", "classes")) == ArrayTags(arrayOf("kotlin", "classes")))
    // false
}
```
{kotlin-runnable="true"}

이러한 이유로 데이터 클래스에서는 `Array`보다 `List`를 권장합니다. 외부 API가 배열을 반환하는 등의 이유로 반드시 배열을 저장해야 한다면 `equals()`, `hashCode()`, `toString()`을 직접 작성하고 내용을 명시적으로 비교하세요.

```kotlin
data class ArrayTags(val items: Array<String>) {
    override fun equals(other: Any?): Boolean {
        if (this === other) return true
        if (other == null || this::class != other::class) return false
        other as ArrayTags
        return items.contentEquals(other.items)
    }

    override fun hashCode(): Int = items.contentHashCode()

    override fun toString(): String = "ArrayTags(items=${items.contentToString()})"
}

fun main() {
    val tags = ArrayTags(arrayOf("kotlin", "classes"))

    println(tags)
    // ArrayTags(items=[kotlin, classes])
    println(tags == ArrayTags(arrayOf("kotlin", "classes")))
    // true
}
```
{kotlin-runnable="true"}

> IntelliJ IDEA가 이러한 함수들을 자동으로 생성해 줄 수 있습니다. 클래스 내부에 커서를 두고 **Code** | **Generate** (<shortcut>Cmd + N</shortcut>/<shortcut>Alt + Insert</shortcut>)로 이동한 후 `equals()` and `hashCode()` 또는 `toString()`을 선택하세요. 배열 프로퍼티의 경우 IDE는 참조 대신 내용을 비교하도록 제안합니다.
>
{style="tip"}

### 동등성 (Equality) {id="equality"}

데이터 클래스에서 `==` 연산자는 생성된 `equals()` 함수를 사용하여 내용을 비교하는 반면, `===`는 참조 동일성(identity)을 비교합니다. 따라서 동일한 값을 가진 두 인스턴스는 동등(equal)하지만 서로 다른 두 객체로 유지됩니다.

```kotlin
data class User(val name: String, var age: Int)

fun main() {
    val user1 = User("Jane", 35)
    val user2 = User("Jane", 35)

    // equals()를 사용하여 프로퍼티 값을 비교합니다
    println(user1 == user2)
    // true

    // 두 인스턴스는 서로 다른 객체입니다
    println(user1 === user2)
    // false

    // 두 변수가 동일한 객체를 참조하므로
    // 변경 사항이 두 변수 모두에 반영됩니다
    val sameUser = user1
    sameUser.age = 36
    println(user1.age)
    // 36
}
```
{kotlin-runnable="true"}

두 가지 비교 방식에 대한 자세한 내용은 [동등성(Equality)](equality.md)을 참고하세요.

### 복사 (Copying) {id="copying"}

`copy()` 함수는 객체를 복사하여 일부 프로퍼티만 변경하고 나머지는 그대로 유지할 수 있도록 해줍니다.
`data class User(val name: String, val age: Int)`의 경우 생성된 구현은 다음과 같습니다.

```kotlin
fun copy(name: String = this.name, age: Int = this.age) = User(name, age)
```

다음은 사용 예시입니다.

```kotlin
data class User(val name: String, val age: Int)

fun main() {
    val jack = User(name = "Jack", age = 1)
    val olderJack = jack.copy(age = 2)

    println(jack)
    // User(name=Jack, age=1)
    println(olderJack)
    // User(name=Jack, age=2)
}
```
{kotlin-runnable="true"}

`copy()` 함수는 인스턴스의 _얕은 복사(shallow copy)_를 수행합니다. 즉, 구성 요소를 재귀적으로 복사하지 않습니다.
그 결과, 원본과 복사본은 동일한 객체를 참조합니다.

예를 들어, 프로퍼티가 가변 리스트를 가지고 있는 경우 원본 값을 통해 수정한 내용이 복사본에도 반영되며, 복사본을 통해 수정한 내용 역시 원본에 반영됩니다.

```kotlin
data class Employee(val name: String, val roles: MutableList<String>)

fun main() {
    val original = Employee("Jamie", mutableListOf("developer"))
    val duplicate = original.copy()

    duplicate.roles.add("team lead")

    println(original) 
    // Employee(name=Jamie, roles=[developer, team lead])
    println(duplicate) 
    // Employee(name=Jamie, roles=[developer, team lead])
}
```
{kotlin-runnable="true"}

두 프로퍼티가 동일한 리스트 참조를 공유하므로 `duplicate.roles` 리스트를 수정하면 `original.roles` 리스트도 변경됩니다. 중첩된 데이터는 `original.copy(roles = original.roles.toMutableList())`와 같이 명시적으로 복사할 수도 있습니다.

제네릭 코드에서 인스턴스를 업데이트하려면 필요한 함수를 포함한 인터페이스를 선언하고 각 데이터 클래스에서 `copy()`를 사용하여 구현하세요.

```kotlin
interface Identified<T> {
    fun withId(id: Int): T
}

data class Task(val id: Int, val title: String) : Identified<Task> {
    override fun withId(id: Int): Task = copy(id = id)
}

fun <T : Identified<T>> reset(item: T): T = item.withId(0)

fun main() {
    println(reset(Task(7, "Write docs")))
    // Task(id=0, title=Write docs)
}
```
{kotlin-runnable="true"}

컴파일러는 각 데이터 클래스마다 개별적으로 `copy()`를 생성하며, 이 함수는 공통 상위 타입에서 제공되지 않습니다.
따라서 제약이 없는 [타입 파라미터](generics.md) 타입의 값에 대해서는 호출할 수 없습니다.

```kotlin
// Error: unresolved reference 'copy'
fun <T> duplicate(value: T): T = value.copy()
```

### 구조 분해 (Destructuring) {id="destructuring"}

생성된 `componentN()` 함수를 통해 데이터 클래스 인스턴스를 [위치 기반 구조 분해](destructuring-declarations.md#position-based-destructuring)에서 사용할 수 있습니다.
이 방식을 사용하면 한 줄로 인스턴스를 개별 변수로 분해할 수 있습니다.

```kotlin
data class User(val name: String, val age: Int)

fun main() {
    val jane = User("Jane", 35)
    [val name, val age] = jane
    println("$name, $age years of age")
    // Jane, 35 years of age

    // 구조 분해는 루프에서도 작동합니다
    val users = listOf(User("Jane", 35), User("John", 42))
    for ([userName, userAge] in users) {
        println("$userName: $userAge")
    }
    // Jane: 35
    // John: 42
}
```
{kotlin-runnable="true"}

> Kotlin은 위치 대신 이름으로 변수를 프로퍼티와 매칭하는 [이름 기반 구조 분해](destructuring-declarations.md#name-based-destructuring)도 지원합니다.
>
{style="tip"}

## 상속 {id="inheritance"}

데이터 클래스는 항상 `final`이므로 데이터 클래스를 **상속**할 수 없습니다.

```kotlin
data class User(val name: String, val age: Int)

// Error: this type is final, so it can't be inherited from
// class Admin(name: String, age: Int) : User(name, age)
```

데이터 클래스는 `final`이므로 다음과 같은 제한 사항이 적용됩니다.

* 데이터 클래스는 `open`, `abstract`, `sealed`로 표시할 수 없습니다.
* 데이터 클래스는 다른 클래스의 상위 타입이 될 수 없으며, 심지어 다른 데이터 클래스의 상위 타입도 될 수 없습니다.

이는 생성된 `equals()`, `hashCode()`, `copy()` 함수의 일관성을 유지하기 위함입니다.
서브클래스는 이러한 함수에 포함되지 않는 프로퍼티를 추가할 수 있기 때문입니다.

데이터 클래스는 상위 타입을 가질 수 있지만 생성된 함수는 자체 기본 생성자의 프로퍼티만 사용합니다.
컴파일러는 `toString()`, `equals()`, `hashCode()`, `copy()`, `componentN()` 함수를 생성할 때 슈퍼클래스나 인터페이스에서 상속된 다른 프로퍼티를 제외합니다.

```kotlin
open class Entity {
    var id: Int = 0
}

data class Note(val text: String) : Entity()

fun main() {
    val note1 = Note("Buy milk")
    val note2 = Note("Buy milk")
    note1.id = 1
    note2.id = 2

    // 상속된 id 프로퍼티는 toString()에 포함되지 않습니다
    println(note1)
    // Note(text=Buy milk)

    // text만 비교하므로 두 노트는 동등합니다
    println(note1 == note2)
    // true
}
```
{kotlin-runnable="true"}

비교 및 출력에 프로퍼티를 포함하려면 상위 타입의 프로퍼티를 오버라이드하는 등의 방식으로 데이터 클래스의 기본 생성자에 해당 프로퍼티를 선언하세요.

데이터 클래스 간에 데이터나 동작을 공유하려면 공통 상위 타입을 선언하거나 공유 데이터를 다른 데이터 클래스 내부에 프로퍼티로 배치하세요.

```kotlin
interface Named {
    val name: String
}

// 두 데이터 클래스는 인터페이스를 통해 name 프로퍼티를 공유합니다
data class User(override val name: String, val age: Int) : Named
data class Company(override val name: String, val employees: Int) : Named
```

따라서 어떤 것도 데이터 클래스를 확장할 수 없지만, 데이터 클래스 자체는 상위 타입을 가질 수 있습니다. 데이터 클래스는 다음을 수행할 수 있습니다.

* [봉인된 인터페이스(sealed interface)](sealed-classes.md)를 포함한 임의의 개수의 인터페이스 구현.
* [`open` 또는 `abstract` 클래스](inheritance.md) 상속.
* [봉인된 클래스(sealed class)](sealed-classes.md) 상속.

상위 타입이 데이터 클래스가 일반적으로 생성하는 일부 함수를 선언하는 경우 컴파일러는 다음 규칙에 따라 각 함수를 개별적으로 처리합니다.

* 데이터 클래스 본문에 `equals()`, `hashCode()`, `toString()` 함수를 명시적으로 구현하면 생성된 함수를 대체합니다. 나머지 함수는 계속 생성됩니다. 예를 들어 `equals()`만 작성하면 컴파일러는 `hashCode()`와 `toString()`을 계속해서 생성합니다.
* 슈퍼클래스에 `equals()`, `hashCode()`, `toString()`의 `final` 구현이 있으면 해당 특정 함수의 생성이 방지되며, 데이터 클래스는 상속받은 구현을 대신 사용합니다.
* 슈퍼클래스의 `open` 구현은 생성을 방지하지 않습니다. 생성된 함수가 슈퍼클래스의 구현을 오버라이드합니다.
* 상위 타입에 `open`이며 호환 가능한 타입을 반환하는 `componentN()` 함수가 있는 경우 컴파일러는 데이터 클래스에 대해 해당하는 함수를 생성하고 상위 타입의 함수를 오버라이드합니다. 호환되지 않는 시그니처나 `final` 상위 타입 함수로 인해 컴파일러가 유효한 오버라이드를 생성할 수 없는 경우 오류가 발생합니다.

다음 예제는 슈퍼클래스에서 `open` 구현과 `final` 구현의 차이점을 보여줍니다.

```kotlin
open class OpenBase {
    override fun toString(): String = "OpenBase"
}

open class FinalBase {
    final override fun toString(): String = "FinalBase"
}

data class WithOpenBase(val x: Int) : OpenBase()
data class WithFinalBase(val x: Int) : FinalBase()

fun main() {
    // 생성된 toString()이 open 구현을 오버라이드합니다
    println(WithOpenBase(1))
    // WithOpenBase(x=1)

    // 슈퍼클래스의 final 구현이 사용되므로 아무것도 생성되지 않습니다
    println(WithFinalBase(1))
    // FinalBase
}
```
{kotlin-runnable="true"}

### Sealed 계층 구조 {id="sealed-hierarchies"}

[Sealed 클래스 또는 인터페이스](sealed-classes.md)는 제한된 케이스 집합을 기술하며, 데이터 클래스는 각 케이스에 속하는 데이터와 함께 이러한 케이스를 선언하는 자연스러운 방법입니다. 컴파일러가 sealed 상위 타입의 모든 서브클래스를 알고 있기 때문에, `else` 분기 없이 [`when` 식](control-flow.md#when-expressions-and-statements)에서 이를 처리할 수 있습니다. 봉인된 계층 구조는 철저한 검사(exhaustiveness checking)를 지원하며, `is` 검사는 스마트 캐스트를 가능하게 합니다.

```kotlin
sealed class Result

data class Success(val data: String) : Result()
data class Failure(val code: Int, val message: String) : Result()
object Loading : Result()

// when 식이 모든 서브클래스를 다루므로 else 분기가 필요하지 않습니다
fun describe(result: Result): String = when (result) {
    // 스마트 캐스트를 통해 각 서브클래스의 프로퍼티에 접근할 수 있습니다
    is Success -> "Data: ${result.data}"
    is Failure -> "Error ${result.code}: ${result.message}"
    Loading -> "Loading..."
}

fun main() {
    println(describe(Success("Hello")))
    // Data: Hello
    println(describe(Failure(404, "Not found")))
    // Error 404: Not found
    println(describe(Loading))
    // Loading...

    // 생성된 toString() 및 equals() 함수를 사용합니다
    println(Failure(404, "Not found"))
    // Failure(code=404, message=Not found)
    println(Success("Hello") == Success("Hello"))
    // true
}
```
{kotlin-runnable="true"}

어떤 케이스가 데이터를 전혀 보유하지 않는다면 위 예제의 `Loading`처럼 데이터 클래스 대신 `object`로 선언하세요.
데이터 클래스의 기본 생성자는 최소 하나의 파라미터를 가져야 하므로 비어 있는 데이터 클래스는 만들 수 없습니다.
이러한 경우 가독성 있는 `toString()`을 위해 [데이터 객체(data object)](object-declarations.md#data-objects)를 사용하세요.

Sealed 인터페이스도 같은 방식으로 작동합니다. 데이터 클래스는 봉인된 인터페이스를 구현할 수 있으며, 이를 통해 클래스가 여러 상위 타입을 가질 수 있습니다. 인터페이스는 생성자를 가질 수 없습니다.
Sealed 클래스 또는 인터페이스의 직접적인 서브클래스는 동일한 패키지와 모듈에 선언되어야 합니다.

> 생성된 `equals()`는 정확히 동일한 타입의 인스턴스만 허용하므로 서로 다른 데이터 클래스의 인스턴스를 비교할 때는 동일한 값을 보유하고 상위 타입을 공유하더라도 `false`를 반환합니다.
>
{style="note"}

`when`을 사용한 더 많은 예제는 [when 식과 함께 sealed 클래스 사용하기](sealed-classes.md#use-sealed-classes-with-when-expression)를 참고하세요.

## 중첩 데이터 클래스 {id="nested-data-classes"}

다른 클래스 내부에 데이터 클래스를 선언할 수 있습니다. 중첩된 데이터 클래스가 이를 둘러싼 클래스에서만 사용된다면 `private`으로 지정하여 나머지 코드로부터 숨길 수 있습니다. 일반적인 사용 사례는 내부 캐시의 키입니다.

```kotlin
class SearchCache {
    // 데이터 클래스는 SearchCache 내부에서만 보입니다
    private data class Key(val query: String, val page: Int)

    private val results = mutableMapOf<Key, List<String>>()

    fun put(query: String, page: Int, value: List<String>) {
        results[Key(query, page)] = value
    }

    // 생성된 equals()와 hashCode()를 사용하여 캐시된 결과를 조회합니다
    fun get(query: String, page: Int): List<String>? = results[Key(query, page)]
}

fun main() {
    val cache = SearchCache()
    cache.put("kotlin", 1, listOf("Data classes"))

    println(cache.get("kotlin", 1))
    // [Data classes]
    println(cache.get("kotlin", 2))
    // null
}
```
{kotlin-runnable="true"}

다른 데이터 클래스 내부에 데이터 클래스를 선언할 수도 있습니다. 중첩된 데이터 클래스 역시 `private`일 수 있습니다.

```kotlin
data class Request(val url: String) {
    // Request만 이 타입을 사용합니다
    private data class CacheKey(val url: String, val etag: String)

    fun cacheKeyFor(etag: String): String = CacheKey(url, etag).toString()
}

fun main() {
    println(Request("https://kotlinlang.org").cacheKeyFor("v1"))
    // CacheKey(url=https://kotlinlang.org, etag=v1)
}
```
{kotlin-runnable="true"}

이러한 [중첩 클래스](nested-classes.md)는 외부 클래스의 멤버에 대한 암시적 접근 권한이 없습니다. 데이터 클래스는 `inner`가 될 수도 없으므로 외부 클래스의 인스턴스에 대한 참조를 절대 가질 수 없습니다.

## `Pair` 및 `Triple` 데이터 클래스 {id="pair-and-triple-data-classes"}

표준 라이브러리는 클래스를 따로 선언하지 않고도 값들을 그룹화할 수 있도록 두 가지 기성 데이터 클래스를 제공합니다. 두 개의 값을 갖는 [`Pair`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin/-pair/)와 세 개의 값을 갖는 [`Triple`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin/-triple/)입니다.
다른 데이터 클래스와 마찬가지로 `toString()`, `equals()`, `hashCode()`, `copy()` 함수를 제공하며 구조 분해를 지원합니다.

```kotlin
fun main() {
    val pair = Pair("Jane", 35)
    // .to() 중위 함수(infix function)도 Pair를 생성합니다
    val samePair = "Jane" to 35
    val triple = Triple("Jane", 35, "Berlin")

    println(pair)
    // (Jane, 35)
    println(pair == samePair)
    // true
    println(triple.third)
    // Berlin
}
```
{kotlin-runnable="true"}

단점은 `Pair`와 `Triple`이 보유하는 값의 **개수**만 설명할 뿐, 해당 값들이 무엇을 **의미하는지**는 나타내지 못한다는 점입니다.
프로퍼티 이름이 `first`, `second`, `third`로 지정되어 있어 독자가 문맥을 통해 의미를 추측해야 합니다.

```kotlin
data class User(val name: String, val age: Int)

fun main() {
    val pair: Pair<String, Int> = Pair("Jane", 35)
    val user = User("Jane", 35)

    // first와 second는 무엇을 의미할까요?
    println("${pair.first} is ${pair.second} years old")
    // Jane is 35 years old

    // 프로퍼티 이름이 데이터를 명확히 설명합니다
    println("${user.name} is ${user.age} years old")
    // Jane is 35 years old
}
```
{kotlin-runnable="true"}

작은 로컬 함수에서 두 개의 값을 반환하거나 `to`를 사용하여 맵의 키-값 쌍을 생성하는 경우처럼 주변 코드를 통해 의미가 명확한 수명이 짧은 값에 대해서만 `Pair`와 `Triple`을 사용하세요. 대부분의 경우에는 명명된 데이터 클래스를 사용하는 것이 좋습니다.

## 다음 단계 {id="what-s-next"}

* [구조 분해 선언](destructuring-declarations.md)에서 인스턴스를 변수로 분해하는 방법을 알아보세요.
* [클래스](classes.md)에서 클래스, 생성자 및 멤버 선언에 대해 자세히 알아보세요.
* [Sealed 클래스 및 인터페이스](sealed-classes.md)에서 데이터 클래스를 제한된 계층 구조의 케이스로 사용하는 방법을 알아보세요.
* [동등성(Equality)](equality.md)에서 내용 비교와 참조 동일성 비교의 차이점을 알아보세요.
* [인라인 값 클래스](inline-classes.md)에서 객체를 생성하지 않고 단일 값을 감싸는 타입에 대해 알아보세요.
* [Kotlin 언어 명세](https://kotlinlang.org/spec/declarations.html#data-class-declaration)에서 생성된 함수의 시그니처에 대해 자세히 읽어보세요.