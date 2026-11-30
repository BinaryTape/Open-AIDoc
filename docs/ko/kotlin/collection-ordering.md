[//]: # (title: 컬렉션 정렬)

원소의 순서는 특정 컬렉션 타입에서 중요한 요소입니다.
예를 들어, 동일한 원소를 가진 두 리스트라도 원소의 순서가 다르면 서로 같지 않습니다.

Kotlin에서는 객체의 순서를 여러 가지 방법으로 정의할 수 있습니다.

먼저, *자연 순서(Natural order)*가 있습니다. 이는 [`Comparable`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin/-comparable/index.html) 인터페이스를 구현한 타입에 대해 정의됩니다. 자연 순서는 다른 순서가 지정되지 않았을 때 정렬에 사용됩니다.

대부분의 기본 내장 타입은 비교 가능(Comparable)합니다.

* 숫자 타입은 전통적인 수치 순서를 사용합니다. `1`은 `0`보다 크고, `-3.4f`는 `-5f`보다 큽니다.
* `Char` 및 `String`은 [사전식 순서(Lexicographical order)](https://en.wikipedia.org/wiki/Lexicographical_order)를 사용합니다. `b`는 `a`보다 크고, `world`는 `hello`보다 큽니다.

사용자 정의 타입에 자연 순서를 정의하려면 해당 타입이 `Comparable`을 구현하도록 해야 합니다.
이를 위해 `compareTo()` 함수를 구현해야 합니다. `compareTo()`는 동일한 타입의 다른 객체를 인수로 받아 어느 객체가 더 큰지 나타내는 정수 값을 반환해야 합니다.

* 양수 값은 수신 객체가 더 크다는 것을 나타냅니다.
* 음수 값은 수신 객체가 인수보다 작다는 것을 나타냅니다.
* 0은 두 객체가 같음을 나타냅니다.

다음은 주 버전(major)과 부 버전(minor)으로 구성된 버전을 정렬하기 위한 클래스입니다.

```kotlin
class Version(val major: Int, val minor: Int): Comparable<Version> {
    override fun compareTo(other: Version): Int = when {
        this.major != other.major -> this.major compareTo other.major // 중위 형태의 compareTo() 
        this.minor != other.minor -> this.minor compareTo other.minor
        else -> 0
    }
}

fun main() {    
    println(Version(1, 2) > Version(1, 3))
    println(Version(2, 0) > Version(1, 5))
}
```
{kotlin-runnable="true" kotlin-min-compiler-version="1.6"}

*커스텀 순서(Custom order)*를 사용하면 어떤 타입의 인스턴스든 원하는 방식으로 정렬할 수 있습니다.
특히 비교 불가능한 객체에 대한 순서를 정의하거나, 비교 가능한 타입에 대해 자연 순서가 아닌 다른 순서를 정의할 수 있습니다.
특정 타입에 커스텀 순서를 정의하려면 해당 타입을 위한 [`Comparator`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin/-comparator/index.html)를 생성합니다.
`Comparator`는 `compare()` 함수를 포함하고 있습니다. 이 함수는 클래스의 두 인스턴스를 받아 그 사이의 비교 결과를 정수로 반환합니다.
이 결과는 앞서 설명한 `compareTo()`의 결과와 동일한 방식으로 해석됩니다.

```kotlin
fun main() {
//sampleStart
    val lengthComparator = Comparator { str1: String, str2: String -> str1.length - str2.length }
    println(listOf("aaa", "bb", "c").sortedWith(lengthComparator))
//sampleEnd
}
```
{kotlin-runnable="true"}

`lengthComparator`를 사용하면 기본 사전식 순서 대신 길이에 따라 문자열을 정렬할 수 있습니다.

`Comparator`를 더 간결하게 정의하는 방법은 표준 라이브러리의 [`compareBy()`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.comparisons/compare-by.html) 함수를 사용하는 것입니다. `compareBy()`는 인스턴스에서 `Comparable` 값을 생성하는 람다 함수를 받아, 생성된 값들의 자연 순서를 커스텀 순서로 정의합니다.

`compareBy()`를 사용하면 위의 길이 비교기 예제를 다음과 같이 작성할 수 있습니다.

```kotlin
fun main() {
//sampleStart    
    println(listOf("aaa", "bb", "c").sortedWith(compareBy { it.length }))
//sampleEnd
}
```
{kotlin-runnable="true"}

여러 기준을 기반으로 순서를 정의할 수도 있습니다.
예를 들어, 문자열을 길이순으로 정렬하고 길이가 같을 때는 알파벳순으로 정렬하려면 다음과 같이 작성할 수 있습니다.

```kotlin
fun main() {
//sampleStart
    val sortedStrings = listOf("aaa", "bb", "c", "b", "a", "aa", "ccc")
        .sortedWith { a, b -> 
           when (val compareLengths = a.length.compareTo(b.length)) {
             0 -> a.compareTo(b)
             else -> compareLengths
           }
         }

    println(sortedStrings)
    // [a, b, c, aa, bb, aaa, ccc]
//sampleEnd
}
```
{kotlin-runnable="true"}

여러 기준으로 정렬하는 것은 흔한 시나리오이므로, Kotlin 표준 라이브러리는 보조 정렬 규칙을 추가할 수 있는 [`.thenBy()`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.comparisons/then-by.html) 함수를 제공합니다.

예를 들어, 앞선 예제와 마찬가지로 `compareBy()`와 `.thenBy()`를 결합하여 문자열을 먼저 길이순으로 정렬한 다음 알파벳순으로 정렬할 수 있습니다.

```kotlin
fun main() {
//sampleStart
    val sortedStrings = listOf("aaa", "bb", "c", "b", "a", "aa", "ccc")
        .sortedWith(compareBy<String> { it.length }.thenBy { it })

    println(sortedStrings)
    // [a, b, c, aa, bb, aaa, ccc]
//sampleEnd
}
```
{kotlin-runnable="true"}

Kotlin 컬렉션 패키지는 자연 순서, 커스텀 순서, 심지어 무작위 순서로 컬렉션을 정렬하는 함수를 제공합니다.
이 페이지에서는 [읽기 전용(Read-only)](collections-overview.md#read-only-and-mutable-collections) 컬렉션에 적용되는 정렬 함수를 설명합니다.
이러한 함수들은 원본 컬렉션의 원소들을 요청된 순서대로 담은 새로운 컬렉션으로 결과를 반환합니다.
[가변(Mutable)](collections-overview.md#read-only-and-mutable-collections) 컬렉션을 제자리에서(in place) 정렬하는 함수에 대해 알아보려면 [List 전용 연산](list-operations.md#sort)을 참조하세요.

## 자연 순서 {id="natural-order"}

기본 함수인 [`.sorted()`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.collections/sorted.html)와 [`.sortedDescending()`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.collections/sorted-descending.html)은 자연 순서에 따라 오름차순 및 내림차순으로 정렬된 컬렉션 원소를 반환합니다.
이 함수들은 `Comparable` 원소의 컬렉션에 적용됩니다.

```kotlin
fun main() {
//sampleStart
    val numbers = listOf("one", "two", "three", "four")

    println("Sorted ascending: ${numbers.sorted()}")
    println("Sorted descending: ${numbers.sortedDescending()}")
//sampleEnd
}
```
{kotlin-runnable="true"}

## 커스텀 순서 {id="custom-orders"}
 
커스텀 순서로 정렬하거나 비교 불가능한 객체를 정렬하기 위해 [`.sortedBy()`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.collections/sorted-by.html)와 [`.sortedByDescending()`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.collections/sorted-by-descending.html) 함수가 제공됩니다.
이 함수들은 컬렉션 원소를 `Comparable` 값으로 매핑하는 선택자(selector) 함수를 받아, 해당 값들의 자연 순서대로 컬렉션을 정렬합니다.

```kotlin
fun main() {
//sampleStart
    val numbers = listOf("one", "two", "three", "four")

    val sortedNumbers = numbers.sortedBy { it.length }
    println("Sorted by length ascending: $sortedNumbers")
    val sortedByLast = numbers.sortedByDescending { it.last() }
    println("Sorted by the last letter descending: $sortedByLast")
//sampleEnd
}
```
{kotlin-runnable="true"}

컬렉션 정렬에 커스텀 순서를 정의하기 위해 자신만의 `Comparator`를 제공할 수 있습니다.
이렇게 하려면 `Comparator`를 인수로 전달하여 [`.sortedWith()`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.collections/sorted-with.html) 확장 함수를 호출하면 됩니다.
이 함수를 사용해 문자열을 길이순으로 정렬하면 다음과 같습니다.

```kotlin
fun main() {
//sampleStart
    val numbers = listOf("one", "two", "three", "four")
    println("Sorted by length ascending: ${numbers.sortedWith(compareBy { it.length })}")
//sampleEnd
}
```
{kotlin-runnable="true"}

## 정렬 순서 확인 {id="check-sorted-order"}

다음 확장 함수를 사용하여 원소들이 이미 특정 순서를 따르고 있는지 확인할 수 있습니다.

* [`.isSorted()`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.collections/is-sorted.html)
* [`.isSortedDescending()`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.collections/is-sorted-descending.html)
* [`.isSortedWith(comparator)`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.collections/is-sorted-with.html)
* [`.isSortedBy(selector)`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.collections/is-sorted-by.html)
* [`.isSortedByDescending(selector)`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.collections/is-sorted-by-descending.html)

이러한 확장 함수들은 원소들이 지정된 순서대로 있거나 원소가 두 개 미만인 경우 `true`를 반환합니다.
순서가 맞지 않는 쌍을 발견하는 즉시 검사를 중단하고 `false`를 반환합니다.

`HashSet`과 같이 순회(iteration) 순서가 보장되지 않는 컬렉션의 경우, 호출마다 결과가 달라질 수 있습니다.
일관된 순서로 원소를 생성하지 않는 시퀀스(Sequence)에도 동일하게 적용됩니다.
호출마다 동일한 결과를 얻으려면 `List`와 같이 순회 순서가 보장되는 컬렉션에서만 이러한 함수를 사용하세요.

`Double` 및 `Float` 값을 확인할 때, 이 함수들은 `NaN`을 다른 어떤 값보다 큰 것으로 취급하고 `-0.0`을 `0.0`보다 작은 것으로 취급합니다.
또한 `.isSortedBy()` 및 `.isSortedByDescending()` 함수는 `null`인 선택자 결과를 null이 아닌 값보다 작은 것으로 취급합니다.

시퀀스에서 이 함수들을 호출하면 해당 연산은 최종 연산(terminal operation)이 됩니다.
다른 시퀀스를 반환하는 대신 시퀀스를 소비하여 `Boolean` 값을 생성합니다.

> 이러한 정렬 순서 확인 함수는 배열(Array), 원시 타입 배열(Primitive array), 부호 없는 배열(Unsigned array)에서도 사용할 수 있습니다.
> 부호 없는 배열과 이에 대한 연산은 [실험적(Experimental)](components-stability.md#stability-levels-explained) 기능이며, `@ExperimentalUnsignedTypes` 애너테이션을 통한 옵트인이 필요합니다.
> 
{style="note"}

다음은 `.isSorted()` 및 `.isSortedBy()` 함수로 정렬 순서를 확인하는 예제입니다.

```kotlin
data class User(val name: String, val age: Int)

fun main() {
//sampleStart
    val numbers = listOf(1, 2, 3, 4)
    println(numbers.isSorted())
    // true

    val users = listOf(
        User("Alice", 24),
        User("Bob", 31),
        User("Charlie", 29),
    )
    println(users.isSortedBy(User::age))
    // false

    val descending = listOf(4, 3, 2, 1)
    println(descending.isSortedDescending())
    // true
   
//sampleEnd
}
```
{kotlin-runnable="true" kotlin-min-compiler-version="2.4"}

## 역순 {id="reverse-order"}

[`.reversed()`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.collections/reversed.html) 함수를 사용하여 역순으로 컬렉션을 가져올 수 있습니다.

```kotlin
fun main() {
//sampleStart
    val numbers = listOf("one", "two", "three", "four")
    println(numbers.reversed())
//sampleEnd
}
```
{kotlin-runnable="true"}

`.reversed()` 확장 함수는 원소들의 복사본이 담긴 새로운 컬렉션을 반환합니다.
따라서 나중에 원본 컬렉션을 변경하더라도 이전에 얻은 `.reversed()`의 결과에는 영향을 주지 않습니다.

또 다른 뒤집기 함수인 [`.asReversed()`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.collections/as-reversed.html)는 동일한 컬렉션 인스턴스의 뒤집힌 뷰(reversed view)를 반환합니다. 따라서 원본 리스트가 변경되지 않을 것이라면 `.reversed()`보다 더 가볍고 선호될 수 있습니다.

```kotlin
fun main() {
//sampleStart
    val numbers = listOf("one", "two", "three", "four")
    val reversedNumbers = numbers.asReversed()
    println(reversedNumbers)
//sampleEnd
}
```
{kotlin-runnable="true"}

원본 리스트가 가변 리스트인 경우, 모든 변경 사항이 뒤집힌 뷰에 반영되며 그 반대의 경우도 마찬가지입니다.

```kotlin
fun main() {
//sampleStart
    val numbers = mutableListOf("one", "two", "three", "four")
    val reversedNumbers = numbers.asReversed()
    println(reversedNumbers)
    numbers.add("five")
    println(reversedNumbers)
//sampleEnd
}
```
{kotlin-runnable="true"}

하지만 리스트의 가변성 여부를 알 수 없거나 원본이 리스트가 아닌 경우, 결과가 나중에 변경되지 않는 복사본인 `.reversed()`를 사용하는 것이 더 바람직합니다.

## 무작위 순서 {id="random-order"}

마지막으로 컬렉션 원소를 무작위 순서로 담은 새 `List`를 반환하는 함수인 [`.shuffled()`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.collections/shuffled.html)가 있습니다.
인수 없이 호출하거나 [`Random`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.random/-random/index.html) 객체를 전달하여 호출할 수 있습니다.

```kotlin
fun main() {
//sampleStart
     val numbers = listOf("one", "two", "three", "four")
     println(numbers.shuffled())
//sampleEnd
}
```
{kotlin-runnable="true"}