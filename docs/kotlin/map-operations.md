[//]: # (title: Map 专用操作)

在 [Map](collection-types.md#map) 中，键和值的类型都是用户定义的。
基于键对 Map 条目的访问赋予了各种 Map 专用的处理能力，从按键获取值到分别对键和值进行过滤。
本页提供了标准库中 Map 处理函数的说明。

## 获取键与值 {id="retrieve-keys-and-values"}

要从 Map 中检索值，必须将其键作为 [`get()`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.collections/-map/get.html) 函数的实参传入。
也支持简写的 `[key]` 语法。如果未找到指定的键，它将返回 `null`。
还有 [`getValue()`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.collections/get-value.html) 函数，其行为略有不同：如果 Map 中未找到该键，它会抛出异常。
此外，处理键不存在的情况还有更多选项：

* [`getOrElse()`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.collections/get-or-else.html) 的工作方式与在 List 中相同：由给定的 lambda 函数返回不存在的键对应的值。
* [`getOrDefault()`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.collections/get-or-default.html) 在未找到键时返回指定的默认值。

对于值可为 null 的 Map，请改用以下显式处理缺失键和 `null` 值的函数：

* `getOrElseIfNull()` 在键缺失或值为 `null` 时返回指定默认值的结果。
* `getOrElseIfMissing()` 仅在键缺失时返回指定默认值的结果。

以下示例展示了这些函数之间的差异：

```kotlin
@OptIn(ExperimentalStdlibApi::class)
fun main() {
//sampleStart
    val numbersMap = mapOf("one" to 1, "two" to 2, "three" to 3)
    println(numbersMap.get("one"))
    // 1

    println(numbersMap["one"])
    // 1

    println(numbersMap.getOrDefault("four", 10))
    // 10

    println(numbersMap["five"])
    // null
    
    val nullableMap = mapOf("one" to 1, "two" to null)
    println(nullableMap.getOrElseIfNull("two") { 0 })
    // 0

    println(nullableMap.getOrElseIfMissing("two") { 0 })
    // null

    // 抛出异常，因为 Map 中缺失 "six"
    // numbersMap.getValue("six")

//sampleEnd
}
```
{kotlin-runnable="true" kotlin-min-compiler-version="2.4"}

要对 Map 的所有键或所有值执行操作，可以相应地从 `keys` 和 `values` 属性中获取它们。
`keys` 是 Map 所有键的 Set 集合，而 `values` 是 Map 所有值的集合。

```kotlin

fun main() {
//sampleStart
    val numbersMap = mapOf("one" to 1, "two" to 2, "three" to 3)
    println(numbersMap.keys)
    println(numbersMap.values)
//sampleEnd
}
```
{kotlin-runnable="true"}

## 过滤 {id="filter"}

你可以像过滤其他集合一样，使用 [`filter()`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.collections/filter.html) 函数来[过滤](collection-filtering.md) Map。
在 Map 上调用 `filter()` 时，向其传递一个以 `Pair` 为实参的谓词。
这使你能够在过滤谓词中同时使用键和值。

```kotlin

fun main() {
//sampleStart
    val numbersMap = mapOf("key1" to 1, "key2" to 2, "key3" to 3, "key11" to 11)
    val filteredMap = numbersMap.filter { (key, value) -> key.endsWith("1") && value > 10}
    println(filteredMap)
//sampleEnd
}
```
{kotlin-runnable="true"}

过滤 Map 还有两种特定方式：按键过滤和按值过滤。
针对这两种方式，分别提供了对应的函数：[`filterKeys()`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.collections/filter-keys.html) 和 [`filterValues()`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.collections/filter-values.html)。
两者都会返回一个由与给定谓词匹配的条目组成的新 Map。
`filterKeys()` 的谓词仅检查元素的键，而 `filterValues()` 的谓词仅检查值。

```kotlin

fun main() {
//sampleStart
    val numbersMap = mapOf("key1" to 1, "key2" to 2, "key3" to 3, "key11" to 11)
    val filteredKeysMap = numbersMap.filterKeys { it.endsWith("1") }
    val filteredValuesMap = numbersMap.filterValues { it < 10 }

    println(filteredKeysMap)
    println(filteredValuesMap)
//sampleEnd
}
```
{kotlin-runnable="true"}

## Plus 与 minus 运算符 {id="plus-and-minus-operators"}

由于通过键访问元素，[`plus`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.collections/plus.html) (`+`) 和 [`minus`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.collections/minus.html)
(`-`) 运算符在 Map 上的工作方式与其他集合不同。 
`plus` 返回一个包含其两个操作数元素的 `Map`：左侧为一个 `Map`，右侧为一个 `Pair` 或另一个 `Map`。
当右侧操作数包含的条目的键已存在于左侧 `Map` 中时，结果 Map 将包含来自右侧的条目。

```kotlin

fun main() {
//sampleStart
    val numbersMap = mapOf("one" to 1, "two" to 2, "three" to 3)
    println(numbersMap + Pair("four", 4))
    println(numbersMap + Pair("one", 10))
    println(numbersMap + mapOf("five" to 5, "one" to 11))
//sampleEnd
}
```
{kotlin-runnable="true"}

`minus` 从左侧 `Map` 的条目中创建一个 `Map`，但排除右侧操作数中键所对应的条目。
因此，右侧操作数既可以是单个键，也可以是键的集合：List、Set 等。

```kotlin

fun main() {
//sampleStart
    val numbersMap = mapOf("one" to 1, "two" to 2, "three" to 3)
    println(numbersMap - "one")
    println(numbersMap - listOf("two", "four"))
//sampleEnd
}
```
{kotlin-runnable="true"}

有关在可变 Map 上使用 [`plusAssign`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.collections/plus-assign.html) (`+=`) 和 [`minusAssign`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.collections/minus-assign.html)
(`-=`) 运算符的详细信息，请参阅下文的 [Map 写入操作](#map-write-operations)。

## Map 写入操作 {id="map-write-operations"}

[可变](collections-overview.md#read-only-and-mutable-collections) Map 提供了 Map 特有的写入操作。
这些操作使你能够通过基于键访问值来更改 Map 的内容。

定义 Map 写入操作的规则如下：

* 值可以被更新。反之，键永远不会改变：一旦添加了一个条目，其键就是固定的。
* 对于每个键，始终只有一个与之关联的值。你可以添加和移除整个条目。

以下是可变 Map 上可用的写入操作标准库函数说明。

### 添加与更新条目 {id="add-and-update-entries"}

要向可变 Map 添加新的键值对，请使用 [`put()`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.collections/-mutable-map/put.html)。
当新条目放入 `LinkedHashMap`（默认的 Map 实现）中时，添加后它在遍历 Map 时会排在最后。在已排序的 Map 中，新元素的位置由其键的顺序决定。 

```kotlin

fun main() {
//sampleStart
    val numbersMap = mutableMapOf("one" to 1, "two" to 2)
    numbersMap.put("three", 3)
    println(numbersMap)
//sampleEnd
}
```
{kotlin-runnable="true"}

要一次添加多个条目，请使用 [`putAll()`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.collections/put-all.html)。
其实参可以是 `Map` 或一组 `Pair`：`Iterable`、`Sequence` 或 `Array`。

```kotlin

fun main() {
//sampleStart
    val numbersMap = mutableMapOf("one" to 1, "two" to 2, "three" to 3)
    numbersMap.putAll(setOf("four" to 4, "five" to 5))
    println(numbersMap)
//sampleEnd
}
```
{kotlin-runnable="true"}

如果给定的键已存在于 Map 中，则 `put()` 和 `putAll()` 都会覆盖其对应的值。因此，你可以使用它们来更新 Map 条目的值。

```kotlin

fun main() {
//sampleStart
    val numbersMap = mutableMapOf("one" to 1, "two" to 2)
    val previousValue = numbersMap.put("one", 11)
    println("value associated with 'one', before: $previousValue, after: ${numbersMap["one"]}")
    println(numbersMap)
//sampleEnd
}
```
{kotlin-runnable="true"}

你也可以使用简写运算符形式向 Map 添加新条目。有两种方式：

* [`plusAssign`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.collections/plus-assign.html) (`+=`) 运算符。
* 作为 `set()` 别名的 `[]` 运算符。  

```kotlin

fun main() {
//sampleStart
    val numbersMap = mutableMapOf("one" to 1, "two" to 2)
    numbersMap["three"] = 3     // 调用 numbersMap.put("three", 3)
    numbersMap += mapOf("four" to 4, "five" to 5)
    println(numbersMap)
//sampleEnd
}
```
{kotlin-runnable="true"}

当使用 Map 中已存在的键调用时，运算符会覆盖相应条目的值。 

#### 为缺失条目添加默认值 {id="add-default-values-for-missing-entries"}

要在已有值时返回该值、在没有可用值时添加默认值，请使用 [`.getOrPut()`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.collections/get-or-put.html) 扩展函数。
如果键缺失或其值为 `null`，`.getOrPut()` 会存储默认值并返回它。

对于值可为 null 的 Map，可以使用 `.getOrPutIfNull()` 和 `.getOrPutIfMissing()` 函数来控制如何对待 `null` 值：

* `getOrPutIfNull()` 的行为与 `getOrPut()` 类似，在键缺失或其值为 `null` 时使用默认值。
* `getOrPutIfMissing()` 仅在键缺失时使用默认值。

`getOrPutIfNull()` 和 `getOrPutIfMissing()` 函数目前处于[实验性（Experimental）](components-stability.md#stability-levels-explained)阶段。
要启用它们，请使用 `@OptIn(ExperimentalStdlibApi::class)` 注解。

示例：

```kotlin
@OptIn(ExperimentalStdlibApi::class)
fun main() {
//sampleStart
    val mapForNull = mutableMapOf<String, Int?>("one" to null)
    val mapForMissing = mutableMapOf<String, Int?>("one" to null)

    // 替换该值，因为 "one" 的值为 null
    mapForNull.getOrPutIfNull("one") { 1 }

    println(mapForNull)
    // {one=1}

    // 保留 null 值，因为 "one" 已存在于 Map 中
    mapForMissing.getOrPutIfMissing("one") { 1 }

    println(mapForMissing)
    // {one=null}
//sampleEnd
}
```
{kotlin-runnable="true" kotlin-min-compiler-version="2.4"}

### 移除条目 {id="remove-entries"}

要从可变 Map 中移除条目，请使用 [`remove()`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.collections/-mutable-map/remove.html) 函数。
调用 `remove()` 时，既可以传入键，也可以传入整个键值对。
如果同时指定了键和值，则仅当其值与第二个实参匹配时，具有该键的元素才会被移除。 

```kotlin

fun main() {
//sampleStart
    val numbersMap = mutableMapOf("one" to 1, "two" to 2, "three" to 3)
    numbersMap.remove("one")
    println(numbersMap)
    numbersMap.remove("three", 4)            // 不移除任何内容
    println(numbersMap)
//sampleEnd
}
```
{kotlin-runnable="true"}

你还可以按键或按值从可变 Map 中移除条目。
为此，可以在 Map 的键集合或值集合上调用 `remove()`，并提供条目的键或值。
在值集合上调用时，`remove()` 仅移除第一个具有给定值的条目。

```kotlin

fun main() {
//sampleStart
    val numbersMap = mutableMapOf("one" to 1, "two" to 2, "three" to 3, "threeAgain" to 3)
    numbersMap.keys.remove("one")
    println(numbersMap)
    numbersMap.values.remove(3)
    println(numbersMap)
//sampleEnd
}
```
{kotlin-runnable="true"}

[`minusAssign`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.collections/minus-assign.html) (`-=`) 运算符也可用于可变 Map。 

```kotlin

fun main() {
//sampleStart
    val numbersMap = mutableMapOf("one" to 1, "two" to 2, "three" to 3)
    numbersMap -= "two"
    println(numbersMap)
    numbersMap -= "five"             // 不移除任何内容
    println(numbersMap)
//sampleEnd
}
```
{kotlin-runnable="true"}