[//]: # (title: 구조 분해 선언)

_구조 분해 선언(destructuring declaration)_을 사용하면 객체를 여러 변수로 _구조 분해(destructure)_할 수 있습니다.

구조 분해 선언에는 두 가지 종류가 있습니다.

* [_이름 기반 구조 분해(Name-based destructuring)_](#name-based-destructuring): 변수가 이름에 따라 프로퍼티와 매칭됩니다.
* [_위치 기반 구조 분해(Position-based destructuring)_](#position-based-destructuring): 변수가 `componentN()` 함수의 순서와 일치합니다.

객체는 단축형(short form) 또는 명시적 형태(explicit form) 중 하나를 사용하여 구조 분해할 수 있습니다.

단축형으로 객체를 구조 분해하려면 괄호 안에 변수들을 함께 선언합니다.

```kotlin
val (name, age) = person
```

설정된 모드에 따라 단축형은 변수를 위치별로 매칭하거나 이름별로 매칭합니다.
자세한 내용은 [단축형 구조 분해 설정](#configure-short-form-destructuring)을 참고하세요.

명시적 형태로 객체를 구조 분해하려면 각 변수를 개별적으로 선언합니다.

```kotlin
// 변수를 이름에 따라 프로퍼티와 매칭
(val name, val age) = person

// 변수를 위치에 따라 컴포넌트와 매칭
[val name, val age] = person
```

## 이름 기반 구조 분해 {id="name-based-destructuring"}

> 이름 기반 구조 분해에 대한 자세한 내용은 해당 기능의 [KEEP](https://github.com/Kotlin/KEEP/blob/main/proposals/KEEP-0438-name-based-destructuring.md)을 참고하세요.
>
{style="tip"}

이름 기반 구조 분해 선언에서는 프로퍼티 이름에 따라 어떤 프로퍼티 값이 변수에 할당될지 결정됩니다.

```kotlin
(val name, var age) = person
```

이 선언은 다음과 동일합니다.

```kotlin
val name = person.name
var age = person.age
```

변수 이름과 프로퍼티 이름이 반드시 일치할 필요는 없습니다.
명시적 형태에서는 `=` 앞에 변수 이름을 지정하고 그 뒤에 프로퍼티 이름을 지정하여 다른 이름으로 변수를 선언할 수 있습니다.

```kotlin
(val personName = name, var personAge = age) = person
```

이는 예를 들어 위치 기반에서 이름 기반 구조 분해로 마이그레이션할 때 유용합니다.

변수가 프로퍼티와 이름으로 매칭되기 때문에, 선언에서의 변수 순서는 추출되는 값에 영향을 주지 않습니다.

```kotlin
data class User(val username: String, val email: String)

fun main() {
    val user = User("alice", "alice@example.com")

    // 명시적 형태의 이름 기반 구조 분해 사용
    (val mail = email, val name = username) = user

    println(name)
    // alice

    println(mail)
    // alice@example.com
}
```
{kotlin-runnable="true" kotlin-min-compiler-version="2.5.0"}

## 위치 기반 구조 분해 {id="position-based-destructuring"}

위치 기반 구조 분해를 사용하려면 각 변수를 대괄호(`[]`) 안에 선언합니다.

```kotlin
[val name, val age] = person
```

이 선언은 다음과 동일합니다.

```kotlin
val name = person.component1()
val age = person.component2()
```

`componentN()` 함수는 `+`, `*`와 같은 연산자나 `for` 루프처럼 Kotlin에서 널리 사용되는 _관례의 원칙(principle of conventions)_을 따릅니다.
필요한 개수의 `componentN()` 함수를 호출할 수만 있다면 위치 기반 구조 분해 선언의 우변에 어떤 것이든 올 수 있습니다.

> 구조 분해 선언에서 `componentN()` 함수를 사용하려면 해당 함수에 `operator` 키워드를 지정해야 합니다.
>
{style="note"}

### 구조 분해 선언과 맵 {id="destructuring-declarations-and-maps"}

맵 엔트리는 정의된 키-값 순서를 가지므로, 위치 기반 구조 분해를 사용하여 맵을 순회할 수 있습니다.

```kotlin
for ((key, value) in map) {
    // key와 value 사용
}
```

이것이 가능한 이유는 표준 라이브러리가 `Map`에 대한 `iterator()` 함수와 `Map.Entry`에 대한 `component1()` 및 `component2()` 함수를 제공하기 때문입니다.

```kotlin
operator fun <K, V> Map<K, V>.iterator(): Iterator<Map.Entry<K, V>> = entrySet().iterator()
operator fun <K, V> Map.Entry<K, V>.component1() = getKey()
operator fun <K, V> Map.Entry<K, V>.component2() = getValue()
```

### 사용하지 않는 변수 {id="unused-variables"}

위치 기반 구조 분해 선언에서 필요하지 않은 변수가 있다면 변수 이름을 밑줄(`_`)로 대체할 수 있습니다.

```kotlin
val (_, status) = getResult()
```

이 방식으로 변수를 건너뛰면 Kotlin은 해당 `componentN()` 함수를 호출하지 않습니다.

## `for` 루프에서의 구조 분해 선언 {id="destructuring-declarations-in-for-loops"}

구조 분해 선언을 사용하여 `for` 루프에서 각 요소에 대한 변수를 선언할 수 있습니다.

```kotlin
data class Person(val name: String, val age: Int)

fun main() {
    val people = listOf(
        Person("Alice", 29),
        Person("Bob", 31)
    )

    // 프로퍼티 이름으로 각 요소를 구조 분해
    for ((val name, val age) in people) {
        println("$name is $age years old")
    }

    val scores = mapOf("Alice" to 10, "Bob" to 8)

    // 위치에 따라 각 맵 엔트리를 구조 분해
    for ([name, score] in scores) {
        println("$name: $score")
    }
}
```
{kotlin-runnable="true" kotlin-min-compiler-version="2.5.0"}

각 반복마다 해당 선언은 컬렉션의 다음 요소를 구조 분해합니다.

## 함수에서 두 개의 값 반환하기 {id="return-two-values-from-a-function"}

함수에서 서로 연관된 두 개의 값을 반환해야 하는 경우, 데이터 클래스에 저장하고 해당 인스턴스를 반환할 수 있습니다.

```kotlin
enum class Status {
    SUCCESS
}

data class Result(val result: Int, val status: Status)

fun calculateResult(): Result = Result(42, Status.SUCCESS)

fun main() {
    val calculation = calculateResult()

    // 설명적인 result 프로퍼티 사용
    println(calculation.result)
    // 42

    // 설명적인 status 프로퍼티 사용
    println(calculation.status)
    // SUCCESS

    (val result, val status) = calculation
    println("$result: $status")
    // 42: SUCCESS
}
```
{kotlin-runnable="true" kotlin-min-compiler-version="2.5.0"}

`Pair`를 반환하고 위치에 따라 구조 분해할 수도 있지만, 이 경우 프로퍼티가 `first` 및 `second`라는 일반적인 이름을 갖게 됩니다.

```kotlin
enum class Status {
    SUCCESS
}

//sampleStart
fun calculateResult(): Pair<Int, Status> = 42 to Status.SUCCESS

fun main() {
    val calculation = calculateResult()
    
    // 일반적인 first 프로퍼티 사용
    println(calculation.first)
    // 42

    // 일반적인 second 프로퍼티 사용
    println(calculation.second)
    // SUCCESS

    val [result, status] = calculation
    println("$result: $status")
    // 42: SUCCESS
//sampleEnd
}
```
{kotlin-runnable="true" kotlin-min-compiler-version="2.5.0"}

## 람다에서의 구조 분해 선언 {id="destructuring-declarations-in-lambdas"}

람다 파라미터에 구조 분해 선언을 사용할 수 있습니다.

람다 파라미터를 위치에 따라 구조 분해하려면 `Pair` 또는 `Map.Entry`와 같이 필요한 `componentN()` 함수를 정의한 타입을 사용합니다.

```kotlin
fun main() {
    val map = mapOf(1 to "one", 2 to "two")

    // 일반 람다 파라미터 사용
    val firstResult = map.map { entry ->
        "${entry.key}: ${entry.value}"
    }

    // 람다 파라미터 구조 분해
    val secondResult = map.map { [key, value] ->
        "$key: $value"
    }

    println(firstResult)
    // [1: one, 2: two]

    println(secondResult)
    // [1: one, 2: two]
}
```
{kotlin-runnable="true" kotlin-min-compiler-version="2.5.0"}

람다 파라미터를 구조 분해해도 여전히 단일 파라미터로 취급됩니다.

```kotlin
{ a -> ... }           // 파라미터 1개
{ a, b -> ... }        // 파라미터 2개
{ [a, b] -> ... }      // 위치에 따라 구조 분해된 파라미터 1개
{ [a, b], c -> ... }   // 구조 분해된 파라미터 1개와 일반 파라미터 1개
```

구조 분해된 파라미터 전체 또는 개별 변수에 대해 타입을 지정할 수 있습니다.

```kotlin
map.mapValues { [_, value]: Map.Entry<Int, String> -> "$value!" }

map.mapValues { [_, value: String] -> "$value!" }
```

## 단축형 구조 분해 설정 {id="configure-short-form-destructuring"}

`-Xname-based-destructuring` 컴파일러 옵션은 괄호를 사용하는 단축형 선언에서 위치 기반 구조 분해를 사용할지, 이름 기반 구조 분해를 사용할지 제어합니다.

* `only-syntax`: 괄호를 사용하는 단축형에 위치 기반 구조 분해를 사용합니다(기본값).
* `name-mismatch`: 괄호를 사용하는 단축형에 위치 기반 구조 분해를 사용하며, 데이터 클래스에 사용된 변수 이름이 프로퍼티 이름과 일치하지 않는 경우 경고를 보고합니다.
* `complete`: 괄호를 사용하는 단축형에 이름 기반 구조 분해를 사용합니다.

`name-mismatch` 및 `complete` 모드는 [실험적(Experimental)](components-stability.md#stability-levels-explained) 기능입니다.
이를 활성화하려면 모드 이름을 값으로 하여 빌드 구성 파일에 `-Xname-based-destructuring` 컴파일러 옵션을 추가하세요.

<tabs group="build-system">
<tab title="Gradle" group-key="gradle">

```kotlin
kotlin {
    compilerOptions {
        freeCompilerArgs.add("-Xname-based-destructuring=name-mismatch")
    }
}
```

</tab> 
<tab title="Maven" group-key="maven">

```xml
<build>
    <plugins>
        <plugin>
            <groupId>org.jetbrains.kotlin</groupId>
            <artifactId>kotlin-maven-plugin</artifactId>
            <configuration>
                <args>
                    <arg>-Xname-based-destructuring=name-mismatch</arg>
                </args>
            </configuration>
        </plugin>
    </plugins>
</build>
```

</tab> 
</tabs>

> `complete` 모드를 활성화하기 전에 `name-mismatch` 모드에서 보고된 경고를 검토하고 해결하세요.
> 이 경고들은 컴파일러가 `complete` 모드에서 다르게 해석하는 구조 분해 선언이 무엇인지 보여주며, 해당 선언을 다시 작성하기 위한 제안을 포함합니다.
>
{style="tip"}

`complete` 모드를 사용하면 괄호를 사용하는 단축형 구조 분해 문법이 위치에 의존하는 대신 변수를 프로퍼티 이름과 매칭합니다.

```kotlin
val (email, username) = user
```