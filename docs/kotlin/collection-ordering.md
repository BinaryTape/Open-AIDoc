[//]: # (title: 集合排序)

对于某些集合类型而言，元素的顺序是一个重要特性。
例如，如果两个包含相同元素的列表其元素顺序不同，那么这两个列表并不相等。

在 Kotlin 中，可以通过多种方式定义对象的顺序。

首先是*自然*顺序（natural order）。它是为实现了 [`Comparable`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin/-comparable/index.html) 接口的类型定义的。当未指定其他顺序时，自然顺序将用于对它们进行排序。

大多数内置类型都可相互比较：

* 数值类型采用传统的数字大小顺序：`1` 大于 `0`；`-3.4f` 大于 `-5f`，依此类推。
* `Char` 和 `String` 采用[字典顺序](https://en.wikipedia.org/wiki/Lexicographical_order)：`b` 大于 `a`；`world` 大于 `hello`。

若要为自定义类型定义自然顺序，请让该类型实现 `Comparable` 接口。
这需要实现 `compareTo()` 函数。`compareTo()` 必须接收另一个同类型的对象作为实参，并返回一个整数值以指示哪个对象更大：

* 正值表示接收者对象更大。
* 负值表示它小于传入的实参。
* 零表示两个对象相等。

以下是一个用于对由主版本号（major）和次版本号（minor）组成的版本进行排序的类。

```kotlin
class Version(val major: Int, val minor: Int): Comparable<Version> {
    override fun compareTo(other: Version): Int = when {
        this.major != other.major -> this.major compareTo other.major // compareTo() 的中缀形式 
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

*自定义*顺序允许你按照自己喜欢的方式对任意类型的实例进行排序。
具体而言，你可以为不可比较的对象定义顺序，或者为可比较类型定义自然顺序之外的顺序。
若要为某个类型定义自定义顺序，可以为其创建一个 [`Comparator`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin/-comparator/index.html)。
`Comparator` 包含 `compare()` 函数：它接收某个类的两个实例，并返回它们之间比较结果的整数值。
该结果的解释方式与上文所述的 `compareTo()` 结果相同。

```kotlin
fun main() {
//sampleStart
    val lengthComparator = Comparator { str1: String, str2: String -> str1.length - str2.length }
    println(listOf("aaa", "bb", "c").sortedWith(lengthComparator))
//sampleEnd
}
```
{kotlin-runnable="true"}

有了 `lengthComparator`，你就可以根据字符串的长度对其进行排列，而不是采用默认的字典顺序。

定义 `Comparator` 的一种更简短方式是使用标准库中的 [`compareBy()`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.comparisons/compare-by.html) 函数。`compareBy()` 接收一个从实例生成 `Comparable` 值的 lambda 函数，并将自定义顺序定义为生成值的自然顺序。

使用 `compareBy()`，上例中的长度比较器可以写成这样：

```kotlin
fun main() {
//sampleStart    
    println(listOf("aaa", "bb", "c").sortedWith(compareBy { it.length }))
//sampleEnd
}
```
{kotlin-runnable="true"}

你还可以根据多个条件定义顺序。
例如，若要按字符串长度排序，并在长度相等时按字母顺序排序，可以这样编写：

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

由于按多个条件排序是一个常见场景，Kotlin 标准库提供了 [`.thenBy()`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.comparisons/then-by.html) 函数，你可以用它来添加次级排序规则。

例如，你可以将 `compareBy()` 与 `.thenBy()` 结合使用，先按字符串长度排序，再按字母顺序排序，就像前一个示例一样：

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

Kotlin 集合软件包提供了按自然顺序、自定义顺序乃至随机顺序对集合进行排序的函数。
在本页面中，我们将介绍适用于[只读](collections-overview.md#read-only-and-mutable-collections)集合的排序函数。
这些函数将其结果作为新集合返回，新集合中包含了按请求顺序排列的原集合元素。
若要了解就地对[可变](collections-overview.md#read-only-and-mutable-collections)集合进行排序的函数，请参阅 [List 专属操作](list-operations.md#sort)。

## 自然顺序 {id="natural-order"}

基础函数 [`.sorted()`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.collections/sorted.html) 和 [`.sortedDescending()`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.collections/sorted-descending.html) 按照元素的自然顺序，以升序和降序序列返回集合中的元素。
这些函数适用于包含 `Comparable` 元素的集合。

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

## 自定义顺序 {id="custom-orders"}
 
对于按自定义顺序排序或对不可比较对象排序，可以使用函数 [`.sortedBy()`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.collections/sorted-by.html) 和 [`.sortedByDescending()`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.collections/sorted-by-descending.html)。
它们接收一个将集合元素映射为 `Comparable` 值的选择器函数，并按照这些值的自然顺序对集合进行排序。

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

若要为集合排序定义自定义顺序，可以提供你自己的 `Comparator`。
为此，可以调用 [`.sortedWith()`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.collections/sorted-with.html) 扩展函数，并将你的 `Comparator` 传入。
使用该函数，按字符串长度排序的形式如下：

```kotlin
fun main() {
//sampleStart
    val numbers = listOf("one", "two", "three", "four")
    println("Sorted by length ascending: ${numbers.sortedWith(compareBy { it.length })}")
//sampleEnd
}
```
{kotlin-runnable="true"}

## 检查排序顺序 {id="check-sorted-order"}

你可以使用以下扩展函数来检查元素是否已经符合指定的顺序：

* [`.isSorted()`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.collections/is-sorted.html)
* [`.isSortedDescending()`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.collections/is-sorted-descending.html)
* [`.isSortedWith(comparator)`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.collections/is-sorted-with.html)
* [`.isSortedBy(selector)`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.collections/is-sorted-by.html)
* [`.isSortedByDescending(selector)`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.collections/is-sorted-by-descending.html)

如果元素符合指定顺序，或者元素少于两个，这些扩展函数将返回 `true`。
一旦发现无序对，它们将立即返回 `false` 并停止检查。

对于不保证迭代顺序的集合（例如 `HashSet`），多次调用的结果可能会有所不同。
同样的情况也适用于无法以一致顺序生成元素的序列。
为了在多次调用中获得相同的结果，请仅在具有明确迭代顺序保证的集合（例如 `List`）上使用这些函数。

在检查 `Double` 和 `Float` 值时，这些函数将 `NaN` 视为大于任何其他值，并将 `-0.0` 视为小于 `0.0`。
此外，`.isSortedBy()` 和 `.isSortedByDescending()` 函数将 `null` 选择器结果视为小于任何非 null 值。

当你在序列上调用这些函数时，该操作是终端操作。
它会消耗序列以生成一个 `Boolean` 值，而不是返回另一个序列。

> 这些已排序顺序检查函数同样适用于数组、基本类型数组以及无符号数组。
> 无符号数组及其操作属于[实验性功能](components-stability.md#stability-levels-explained)，需要通过 `@ExperimentalUnsignedTypes` 注解显式选用。
> 
{style="note"}

以下是使用 `.isSorted()` 和 `.isSortedBy()` 函数检查排序顺序的示例：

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

## 倒序排列 {id="reverse-order"}

你可以使用 [`.reversed()`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.collections/reversed.html) 函数以反转的顺序检索集合。

```kotlin
fun main() {
//sampleStart
    val numbers = listOf("one", "two", "three", "four")
    println(numbers.reversed())
//sampleEnd
}
```
{kotlin-runnable="true"}

`.reversed()` 扩展函数返回一个包含元素副本的新集合。
因此，如果你稍后更改原始集合，这不会影响先前通过 `.reversed()` 获取的结果。

另一个反转函数——[`.asReversed()`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.collections/as-reversed.html)——返回同一个集合实例的反转视图，因此如果原始列表不会改变，它可能比 `.reversed()` 更轻量，也是更优的选择。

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

如果原始列表是可变的，则对其进行的所有更改都会反映在其反转视图中，反之亦然。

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

但是，如果列表的可变性未知，或者源对象根本不是列表，则使用 `.reversed()` 更为合适，因为它的结果是一个副本，未来不会发生改变。

## 随机顺序 {id="random-order"}

最后，还有一个函数可以返回一个以随机顺序包含集合元素的新 `List`——[`.shuffled()`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.collections/shuffled.html)。
你可以在不传递实参的情况下调用它，也可以向其传入一个 [`Random`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.random/-random/index.html) 对象。

```kotlin
fun main() {
//sampleStart
     val numbers = listOf("one", "two", "three", "four")
     println(numbers.shuffled())
//sampleEnd
}
```
{kotlin-runnable="true"}