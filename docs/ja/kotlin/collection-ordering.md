[//]: # (title: コレクションの順序付け)

要素の順序は、特定のコレクション型において重要な要素です。
たとえば、同じ要素を持つ2つのリストであっても、要素の順序が異なっていれば等価ではありません。

Kotlinでは、オブジェクトの順序をいくつかの方法で定義できます。

まず、_自然順序（natural order）_ があります。これは [`Comparable`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin/-comparable/index.html) インターフェースの実装に対して定義されます。自然順序は、他の順序が指定されていない場合のソートに使用されます。

ほとんどの組み込み型は比較可能です（Comparableを実装しています）：

* 数値型は従来の数値の順序を使用します：`1` は `0` より大きく、`-3.4f` は `-5f` より大きい、などです。
* `Char` と `String` は[辞書順（lexicographical order）](https://en.wikipedia.org/wiki/Lexicographical_order)を使用します：`b` は `a` より大きく、`world` は `hello` より大きくなります。

ユーザー定義型に自然順序を定義するには、その型に `Comparable` を実装させます。
これには `compareTo()` 関数の実装が必要です。`compareTo()` は同じ型の別のオブジェクトを引数として受け取り、どちらのオブジェクトが大きいかを示す整数値を返す必要があります：

* 正の値は、レシーバーオブジェクトの方が大きいことを示します。
* 負の値は、引数よりも小さいことを示します。
* ゼロは、両オブジェクトが等しいことを示します。

以下は、メジャー部とマイナー部で構成されるバージョンを順序付けするためのクラスです。

```kotlin
class Version(val major: Int, val minor: Int): Comparable<Version> {
    override fun compareTo(other: Version): Int = when {
        this.major != other.major -> this.major compareTo other.major // 中置記法形式の compareTo()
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

_カスタム順序（Custom orders）_ を使用すると、任意の型のインスタンスを好みの方法でソートできます。
特に、比較可能でないオブジェクトに対して順序を定義したり、比較可能な型に対して自然順序以外の順序を定義したりできます。
型にカスタム順序を定義するには、その型用の [`Comparator`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin/-comparator/index.html) を作成します。
`Comparator` は `compare()` 関数を含んでおり、これはクラスの2つのインスタンスを受け取り、それらの比較結果を整数で返します。
結果は、前述の `compareTo()` の結果と同じように解釈されます。

```kotlin
fun main() {
//sampleStart
    val lengthComparator = Comparator { str1: String, str2: String -> str1.length - str2.length }
    println(listOf("aaa", "bb", "c").sortedWith(lengthComparator))
//sampleEnd
}
```
{kotlin-runnable="true"}

`lengthComparator` を使用することで、デフォルトの辞書順ではなく、文字列の長さで並べ替えることができます。

`Comparator` をより簡潔に定義する方法として、標準ライブラリの [`compareBy()`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.comparisons/compare-by.html) 関数があります。`compareBy()` はインスタンスから `Comparable` な値を生成するラムダ関数を受け取り、生成された値の自然順序としてカスタム順序を定義します。

`compareBy()` を使用すると、上記の例の長さコンパレータは次のようになります：

```kotlin
fun main() {
//sampleStart    
    println(listOf("aaa", "bb", "c").sortedWith(compareBy { it.length }))
//sampleEnd
}
```
{kotlin-runnable="true"}

複数の基準に基づいて順序を定義することもできます。
たとえば、文字列を長さ順にソートし、長さが等しい場合はアルファベット順（辞書順）でソートするには、次のように記述できます：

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

複数の基準によるソートは一般的なシナリオであるため、Kotlin標準ライブラリには2番目のソートルールを追加できる [`.thenBy()`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.comparisons/then-by.html) 関数が用意されています。

たとえば、`compareBy()` と `.thenBy()` を組み合わせることで、前の例と同様に、まず文字列を長さ順にソートし、次にアルファベット順にソートすることができます：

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

Kotlinのコレクションパッケージには、自然順序、カスタム順序、さらにはランダムな順序でコレクションをソートするための関数が用意されています。
このページでは、[読み取り専用（read-only）](collections-overview.md#read-only-and-mutable-collections)コレクションに適用されるソート関数について説明します。
これらの関数は、元のコレクションの要素を指定された順序で格納した新しいコレクションとして結果を返します。
[可変（mutable）](collections-overview.md#read-only-and-mutable-collections)コレクションをその場で（in-placeで）ソートする関数については、[List固有の操作](list-operations.md#sort)を参照してください。

## 自然順序（Natural order） {id="natural-order"}

基本的な関数である [`.sorted()`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.collections/sorted.html) および [`.sortedDescending()`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.collections/sorted-descending.html) は、自然順序に従ってコレクションの要素を昇順および降順にソートして返します。
これらの関数は、`Comparable` な要素のコレクションに適用されます。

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

## カスタム順序（Custom orders） {id="custom-orders"}
 
カスタム順序でソートする場合や、比較可能でないオブジェクトをソートするために、[`.sortedBy()`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.collections/sorted-by.html) および [`.sortedByDescending()`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.collections/sorted-by-descending.html) 関数があります。
これらはコレクションの要素を `Comparable` な値にマッピングするセレクター関数を受け取り、その値の自然順序でコレクションをソートします。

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

コレクションのソートにカスタム順序を定義するには、独自の `Comparator` を指定できます。
これを行うには、`Comparator` を渡して [`.sortedWith()`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.collections/sorted-with.html) 拡張関数を呼び出します。
この関数を使用すると、文字列を長さでソートする処理は次のようになります：

```kotlin
fun main() {
//sampleStart
    val numbers = listOf("one", "two", "three", "four")
    println("Sorted by length ascending: ${numbers.sortedWith(compareBy { it.length })}")
//sampleEnd
}
```
{kotlin-runnable="true"}

## ソート順の確認 {id="check-sorted-order"}

要素がすでに指定された順序に従っているかどうかを確認するには、以下の拡張関数を使用できます：

* [`.isSorted()`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.collections/is-sorted.html)
* [`.isSortedDescending()`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.collections/is-sorted-descending.html)
* [`.isSortedWith(comparator)`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.collections/is-sorted-with.html)
* [`.isSortedBy(selector)`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.collections/is-sorted-by.html)
* [`.isSortedByDescending(selector)`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.collections/is-sorted-by-descending.html)

これらの拡張関数は、要素が指定された順序で並んでいる場合、または要素が2個未満の場合に `true` を返します。
順序が崩れているペアが見つかると、即座にチェックを停止して `false` を返します。

`HashSet` など、反復順序が保証されていないコレクションの場合、呼び出しごとに結果が異なる可能性があります。
一貫した順序で要素を生成しないシーケンスについても同様です。
呼び出し全体で同じ結果を得るには、`List` などの反復順序が保証されているコレクションでのみこれらの関数を使用してください。

`Double` および `Float` の値をチェックする場合、これらの関数は `NaN` を他のどの値よりも大きいものとして扱い、`-0.0` を `0.0` より小さいものとして扱います。
さらに、`.isSortedBy()` および `.isSortedByDescending()` 関数は、セレクターの結果が `null` である場合を、非nullの値よりも小さいものとして扱います。

シーケンスに対してこれらの関数を呼び出す場合、その操作は終端操作（terminal operation）となります。
別のシーケンスを返すのではなく、シーケンスを消費して `Boolean` 値を生成します。

> これらのソート順確認関数は、配列、プリミティブ配列、および符号なし配列でも利用できます。
> 符号なし配列およびその操作は[実験的（Experimental）](components-stability.md#stability-levels-explained)であり、`@ExperimentalUnsignedTypes` アノテーションによるオプトインが必要です。
> 
{style="note"}

以下は、`.isSorted()` および `.isSortedBy()` 関数を使用してソート順を確認する例です：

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

## 逆順（Reverse order） {id="reverse-order"}

[`.reversed()`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.collections/reversed.html) 関数を使用すると、逆順のコレクションを取得できます。

```kotlin
fun main() {
//sampleStart
    val numbers = listOf("one", "two", "three", "four")
    println(numbers.reversed())
//sampleEnd
}
```
{kotlin-runnable="true"}

`.reversed()` 拡張関数は、要素のコピーを含む新しいコレクションを返します。
そのため、後で元のコレクションを変更しても、以前に取得した `.reversed()` の結果には影響しません。

もう一つの反転関数である [`.asReversed()`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.collections/as-reversed.html) は、同じコレクションインスタンスの反転ビュー（view）を返します。そのため、元のリストを変更しない予定であれば、`.reversed()` よりも軽量で好ましい場合があります。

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

元のリストが可変（mutable）である場合、その変更はすべて反転ビューに反映され、逆の場合も同様です。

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

ただし、リストが可変かどうかが不明な場合や、元のソースがそもそもリストではない場合は、後で変更されないコピーが得られる `.reversed()` の方が適しています。

## ランダム順（Random order） {id="random-order"}

最後に、コレクションの要素をランダムな順序で含む新しい `List` を返す関数として、[`.shuffled()`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.collections/shuffled.html) があります。
引数なしで呼び出すことも、[`Random`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.random/-random/index.html) オブジェクトを渡して呼び出すこともできます。

```kotlin
fun main() {
//sampleStart
     val numbers = listOf("one", "two", "three", "four")
     println(numbers.shuffled())
//sampleEnd
}
```
{kotlin-runnable="true"}