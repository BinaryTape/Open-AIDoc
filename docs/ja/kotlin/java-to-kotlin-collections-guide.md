[//]: # (title: JavaとKotlinにおけるコレクション)

<web-summary>JavaのコレクションからKotlinのコレクションへの移行方法を学びます。このガイドでは、KotlinおよびJavaのList、ArrayList、Map、Setなどのデータ構造を取り上げます。</web-summary>

_コレクション_（Collections）とは、解決しようとしている問題にとって意味を持ち、共通の操作が行われる可変個（0個の場合もある）のアイテムのグループです。
このガイドでは、JavaとKotlinにおけるコレクションの概念と操作を説明し、比較します。
JavaからKotlinへの移行や、本格的なKotlinらしい手法でコードを書くのに役立ちます。

> [用意されたスキル](https://github.com/Kotlin/kotlin-agent-skills/blob/main/skills/kotlin-tooling-java-to-kotlin/SKILL.md)を使用して、お好みのAIエージェントにJavaソースファイルの変換を任せることもできます。
> ただし、AIによる処理結果は完全に予測可能ではないことに留意してください。
>
{style="tip"}

このガイドの第1部には、JavaとKotlinにおける同じコレクション操作のクイック対応表が含まれています。
[JavaとKotlinで共通の操作](#operations-that-are-the-same-in-java-and-kotlin)と[Kotlinにのみ存在する操作](#operations-that-don-t-exist-in-java-s-standard-library)に分かれています。
ガイドの第2部では、[可変性](#mutability)以降で、具体的なケースを見ながらいくつかの違いを説明します。

コレクションの入門については、[コレクションの概要](collections-overview.md)を参照するか、Kotlin Developer AdvocateのSebastian Aignerによるこちらの[動画](https://www.youtube.com/watch?v=F8jj7e-_jFA)をご覧ください。

> 以下のすべての例では、JavaおよびKotlinの標準ライブラリAPIのみを使用しています。
>
{style="note"}

## JavaとKotlinで共通の操作 {id="operations-that-are-the-same-in-java-and-kotlin"}

Kotlinには、Javaの対応するものとまったく同じように見えるコレクション操作が数多くあります。

### List、Set、Queue、Dequeに対する操作 {id="operations-on-lists-sets-queues-and-deques"}

| 説明                                                       | 共通の操作                    | よりKotlinらしい代替手段                                                                                                                                   |
|------------------------------------------------------------|-------------------------------|------------------------------------------------------------------------------------------------------------------------------------------------------------|
| 要素を追加する                                             | `add()`, `addAll()`           | [`plusAssign`(`+=`) 演算子](collection-combine.md#add-and-remove-elements)を使用する: `collection += element`、`collection += anotherCollection`。          |
| コレクションに要素が含まれているか確認する                 | `contains()`, `containsAll()` | [`in` キーワード](collection-elements.md#check-element-existence)を使用して、演算子の形式で `contains()` を呼び出す: `element in collection`。            |
| コレクションが空かどうかを確認する                         | `isEmpty()`                   | コレクションが空でないか確認するには [`isNotEmpty()`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.collections/is-not-empty.html) を使用する。       |
| 特定の条件で削除する                                       | `removeIf()`                  |                                                                                                                                                            |
| 選択した要素のみを残す                                     | `retainAll()`                 |                                                                                                                                                            |
| コレクションからすべての要素を削除する                     | `clear()`                     |                                                                                                                                                            |
| コレクションからストリームを取得する                       | `stream()`                    | Kotlinにはストリームを処理する独自の方法があります: [シーケンス](#sequences)や、[`map()`](collection-filtering.md)、[`filter()`](#filter-elements) などのメソッド。 |
| コレクションからイテレータを取得する                       | `iterator()`                  |                                                                                                                                                            |

### Mapに対する操作 {id="operations-on-maps"}

| 説明                                                | 共通の操作                             | よりKotlinらしい代替手段                                                                                                                                                                                             |
|-----------------------------------------------------|----------------------------------------|----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| 要素を追加する                                      | `put()`, `putAll()`, `putIfAbsent()`   | Kotlinでは、代入 `map[key] = value` は `put(key, value)` と同様に動作します。また、[`plusAssign`(`+=`) 演算子](collection-combine.md#add-and-remove-elements)を使用することもできます: `map += Pair(key, value)` または `map += anotherMap`。 |
| 要素を置換する                                      | `put()`, `replace()`, `replaceAll()`   | `put()` や `replace()` の代わりにインデックス演算子 `map[key] = value` を使用する。                                                                                                                                 |
| 要素を取得する                                      | `get()`                                | 要素を取得するにはインデックス演算子を使用する: `map[index]`。                                                                                                                                                       |
| Mapに要素が含まれているか確認する                   | `containsKey()`, `containsValue()`     | [`in` キーワード](collection-elements.md#check-element-existence)を使用して、演算子の形式で `contains()` を呼び出す: `element in map`。                                                                             |
| Mapが空かどうかを確認する                           | `isEmpty()`                            | Mapが空でないか確認するには [`isNotEmpty()`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.collections/is-not-empty.html) を使用する。                                                                         |
| 要素を削除する                                      | `remove(key)`, `remove(key, value)`    | [`minusAssign`(`-=`) 演算子](collection-combine.md#add-and-remove-elements)を使用する: `map -= key`。                                                                                                                |
| Mapからすべての要素を削除する                       | `clear()`                              |                                                                                                                                                                                                                      |
| Mapからストリームを取得する                         | エントリ、キー、または値に対する `stream()` |                                                                                                                                                                                                                      |

### Listにのみ存在する操作 {id="operations-that-exist-only-for-lists"}

| 説明                             | 共通の操作               | よりKotlinらしい代替手段                                             |
|----------------------------------|--------------------------|----------------------------------------------------------------------|
| 要素のインデックスを取得する     | `indexOf()`              |                                                                      |
| 要素の最後のインデックスを取得する | `lastIndexOf()`          |                                                                      |
| 要素を取得する                   | `get()`                  | 要素を取得するにはインデックス演算子を使用する: `list[index]`。          |
| サブリストを取得する             | `subList()`              |                                                                      |
| 要素を置換する                   | `set()`,  `replaceAll()` | `set()` の代わりにインデックス演算子を使用する: `list[index] = value`。 |

## 少し異なる操作 {id="operations-that-differ-a-bit"}

### すべてのコレクション型に対する操作 {id="operations-on-any-collection-type"}

| 説明                                                                               | Java                                                                                                                | Kotlin                                                                                                                                               |
|------------------------------------------------------------------------------------|---------------------------------------------------------------------------------------------------------------------|------------------------------------------------------------------------------------------------------------------------------------------------------|
| コレクションのサイズを取得する                                                     | `size()`                                                                                                            | `count()`, `size`                                                                                                                                    |
| ネストされたコレクションの要素にフラットにアクセスする                             | `collectionOfCollections.forEach(flatCollection::addAll)` または `collectionOfCollections.stream().flatMap().collect()` | [`flatten()`](collection-transformations.md#flatten) または [`flatMap()`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.collections/flat-map.html) |
| 指定された関数をすべての要素に適用する                                             | `stream().map().collect()`                                                                                          | [`map()`](collection-filtering.md)                                                                                                                   |
| コレクション要素に指定した操作を順次適用し、累積された結果を返す                   | `stream().reduce()`                                                                                                 | [`reduce()`, `fold()`](collection-aggregate.md#fold-and-reduce)                                                                                      |
| 分類基準（classifier）によって要素をグループ化し、カウントする                     | `stream().collect(Collectors.groupingBy(classifier, counting()))`                                                   | [`eachCount()`](collection-grouping.md)                                                                                                              |
| 条件でフィルタリングする                                                           | `stream().filter().collect()`                                                                                       | [`filter()`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.collections/filter.html)                                                            |
| コレクションの要素が条件を満たしているか確認する                                   | `stream().noneMatch()`, `stream().anyMatch()`, `stream().allMatch()`                                                | [`none()`, `any()`, `all()`](collection-filtering.md)                                                                                                |
| 要素をソートする                                                                   | `stream().sorted().collect()`                                                                                       | [`sorted()`](collection-ordering.md#natural-order)                                                                                                   |
| 先頭のN個の要素を取得する                                                          | `stream().limit(N).collect()`                                                                                       | [`take(N)`](collection-parts.md#take-and-drop)                                                                                                       |
| 述語（条件式）を満たす要素を取得する                                               | `stream().takeWhile().collect()`                                                                                    | [`takeWhile()`](collection-parts.md#take-and-drop)                                                                                                   |
| 先頭のN個の要素をスキップする                                                      | `stream().skip(N).collect()`                                                                                        | [`drop(N)`](collection-parts.md#take-and-drop)                                                                                                       |
| 述語（条件式）を満たす要素をスキップする                                           | `stream().dropWhile().collect()`                                                                                    | [`dropWhile()`](collection-parts.md#take-and-drop)                                                                                                   |
| コレクション要素とそれに関連付けられた特定の値からMapを構築する                    | `stream().collect(toMap(keyMapper, valueMapper))`                                                                   | [`associate()`](collection-transformations.md#associate)                                                                                             |

上記のすべての操作をMapに対して実行するには、まずMapの `entrySet` を取得する必要があります。

### Listに対する操作 {id="operations-on-lists"}

| 説明                                             | Java                               | Kotlin                                                                                        |
|--------------------------------------------------|------------------------------------|-----------------------------------------------------------------------------------------------|
| リストを自然順序でソートする                     | `sort(null)`                       | `sort()`                                                                                      |
| リストを降順でソートする                         | `sort(comparator)`                 | `sortDescending()`                                                                            |
| リストから要素を削除する                         | `remove(index)`, `remove(element)` | `removeAt(index)`, `remove(element)` または [`collection -= element`](collection-combine.md#add-and-remove-elements)   |
| リストのすべての要素を特定の値で埋める           | `Collections.fill()`               | [`fill()`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.collections/fill.html)         |
| リストから重複のないユニークな要素を取得する     | `stream().distinct().toList()`     | [`distinct()`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.collections/distinct.html) |

## Javaの標準ライブラリには存在しない操作 {id="operations-that-don-t-exist-in-java-s-standard-library"}

* [`zip()`, `unzip()`](collection-transformations.md) – コレクションを変換する。
* [`aggregate()`](collection-grouping.md) – 条件でグループ化する。
* [`takeLast()`, `takeLastWhile()`, `dropLast()`, `dropLastWhile()`](collection-parts.md#take-and-drop) – 述語によって要素を取得または除外（ドロップ）する。
* [`slice()`, `chunked()`, `windowed()`](collection-parts.md) – コレクションの一部を取得する。
* [プラス（`+`）およびマイナス（`-`）演算子](collection-combine.md#add-and-remove-elements) – 要素を追加または削除する。

`zip()`、`chunked()`、`windowed()` などの操作について詳しく知りたい場合は、Sebastian AignerによるKotlinでの高度なコレクション操作に関するこちらの動画をご覧ください:

<video src="https://www.youtube.com/v/N4CpLxGJlq0" title="Advanced Collection Operations"/>

## 可変性 {id="mutability"}

Javaには、可変（mutable）コレクションがあります:

```java
// Java
// このリストは可変です！
public List<Customer> getCustomers() { ... }
```
{id="mutability-java"}

部分的に可変なものもあります:

```java
// Java
List<String> numbers = Arrays.asList("one", "two", "three", "four");
numbers.add("five"); // 実行時に `UnsupportedOperationException` で失敗します
```
{id="mutability-partly-java"}

そして、不変（immutable）なものもあります:

```java
// Java
List<String> numbers = new LinkedList<>();
// このリストは不変です！
List<String> immutableCollection = Collections.unmodifiableList(numbers);
immutableCollection.add("five"); // 実行時に `UnsupportedOperationException` で失敗します
```
{id="immutable-java"}

最後の2つのコードをIntelliJ IDEAで書くと、不変なオブジェクトを変更しようとしているという警告がIDEに表示されます。
このコードはコンパイルは通りますが、実行時に `UnsupportedOperationException` で失敗します。コレクションが可変かどうかをその型から判断することはできません。

Javaとは異なり、Kotlinでは必要に応じて可変（mutable）または読み取り専用（read-only）のコレクションを明示的に宣言します。
読み取り専用コレクションを変更しようとすると、コードはコンパイルされません:

```kotlin
// Kotlin
val numbers = mutableListOf("one", "two", "three", "four")
numbers.add("five")            // これはOK
val immutableNumbers = listOf("one", "two")
//immutableNumbers.add("five") // コンパイルエラー - Unresolved reference: add
```
{id="mutability-kotlin"}

不変性の詳細については、[Kotlinコーディング規約](coding-conventions.md#immutability)のページを参照してください。

## 共変性 {id="covariance"}

Javaでは、子孫型のコレクションを、祖先型のコレクションを受け取る関数に渡すことはできません。
たとえば、`Rectangle` が `Shape` を継承（extend）している場合、`Shape` 要素のコレクションを受け取る関数に `Rectangle` 要素のコレクションを渡すことはできません。
コードをコンパイルできるようにするには、`? extends Shape` 型を使用して、関数が `Shape` の任意の後継クラスのコレクションを受け取れるようにします:

```java
// Java
class Shape {}

class Rectangle extends Shape {}

public void doSthWithShapes(List<? extends Shape> shapes) {
/* 単に List<Shape> を使用した場合、以下のように List<Rectangle> を
引数としてこの関数を呼び出すとコードはコンパイルされません */
}

public void main() {
    var rectangles = List.of(new Rectangle(), new Rectangle());
    doSthWithShapes(rectangles);
}
```
{id="covariance-java"}

Kotlinでは、読み取り専用コレクション型は[共変（covariant）](generics.md#variance)です。これは、`Rectangle` クラスが `Shape` クラスを継承している場合、`List<Shape>` 型が必要な場所ならどこでも `List<Rectangle>` 型を使用できることを意味します。
言い換えれば、コレクション型は要素型と同じサブタイプ関係を持ちます。Mapは値の型に対しては共変ですが、キーの型に対しては共変ではありません。
可変コレクションは共変ではありません。共変にしてしまうと実行時エラーにつながるためです。

```kotlin
// Kotlin
open class Shape(val name: String)

class Rectangle(private val rectangleName: String) : Shape(rectangleName)

fun doSthWithShapes(shapes: List<Shape>) {
    println("The shapes are: ${shapes.joinToString { it.name }}")
}

fun main() {
    val rectangles = listOf(Rectangle("rhombus"), Rectangle("parallelepiped"))
    doSthWithShapes(rectangles)
}
```
{kotlin-runnable="true" id="covariance-kotlin"}

[コレクション型](collection-types.md)についての詳細はこちらをご覧ください。

## 範囲と数列 {id="ranges-and-progressions"}

Kotlinでは、[範囲（レンジ）](ranges.md)を使用して区間を作成できます。たとえば、`Version(1, 11)..Version(1, 30)` には `1.11` から `1.30` までのすべてのバージョンが含まれます。
`in` 演算子を使用して、バージョンが範囲内にあるかどうかを確認できます: `Version(0, 9) in versionRange`。

Javaでは、`Version` が両方の境界内に収まっているかどうかを手動で確認する必要があります:

```java
// Java
class Version implements Comparable<Version> {

    int major;
    int minor;

    Version(int major, int minor) {
        this.major = major;
        this.minor = minor;
    }

    @Override
    public int compareTo(Version o) {
        if (this.major != o.major) {
            return this.major - o.major;
        }
        return this.minor - o.minor;
    }
}

public void compareVersions() {
    var minVersion = new Version(1, 11);
    var maxVersion = new Version(1, 31);

   System.out.println(
           versionIsInRange(new Version(0, 9), minVersion, maxVersion));
   System.out.println(
           versionIsInRange(new Version(1, 20), minVersion, maxVersion));
}

public Boolean versionIsInRange(Version versionToCheck, Version minVersion, 
                                Version maxVersion) {
    return versionToCheck.compareTo(minVersion) >= 0 
            && versionToCheck.compareTo(maxVersion) <= 0;
}
```
{id="ranges-java"}

Kotlinでは、範囲をひとつの完全なオブジェクトとして操作します。2つの変数を作成してそれらと `Version` を比較する必要はありません:

```kotlin
// Kotlin
class Version(val major: Int, val minor: Int): Comparable<Version> {
    override fun compareTo(other: Version): Int {
        if (this.major != other.major) {
            return this.major - other.major
        }
        return this.minor - other.minor
    }
}

fun main() {
    val versionRange = Version(1, 11)..Version(1, 30)

    println(Version(0, 9) in versionRange)
    println(Version(1, 20) in versionRange)
}
```
{kotlin-runnable="true" id="ranges-kotlin"}

バージョンが最小バージョン以上（`>=`）かつ最大バージョン未満（`<`）であるかを確認するなど、境界のいずれかを除外する必要がある場合、これらの包含範囲（inclusive range）では対応できません。

## 複数の基準による比較 {id="comparison-by-several-criteria"}

Javaで複数の基準によってオブジェクトを比較するには、[`Comparator`](https://docs.oracle.com/javase/8/docs/api/java/util/Comparator.html) インターフェースの [`comparing()`](https://docs.oracle.com/javase/8/docs/api/java/util/Comparator.html#comparing-java.util.function.Function-) および [`thenComparingX()`](https://docs.oracle.com/javase/8/docs/api/java/util/Comparator.html#thenComparing-java.util.Comparator-) 関数を使用できます。
たとえば、人を名前と年齢で比較する場合:

```java
class Person implements Comparable<Person> {
    String name;
    int age;

    public String getName() {
        return name;
    }

    public int getAge() {
        return age;
    }

    Person(String name, int age) {
        this.name = name;
        this.age = age;
    }

    @Override
    public String toString() {
        return this.name + " " + age;
    }
}

public void comparePersons() {
    var persons = List.of(new Person("Jack", 35), new Person("David", 30), 
            new Person("Jack", 25));
    System.out.println(persons.stream().sorted(Comparator
            .comparing(Person::getName)
            .thenComparingInt(Person::getAge)).collect(toList()));
}
```
{id="comparison-java"}

Kotlinでは、比較したいフィールドを列挙するだけです:

```kotlin
data class Person(
    val name: String,
    val age: Int
)

fun main() {
    val persons = listOf(Person("Jack", 35), Person("David", 30), 
        Person("Jack", 25))
    println(persons.sortedWith(compareBy(Person::name, Person::age)))
}
```
{kotlin-runnable="true" id="comparison-kotlin"}

## シーケンス {id="sequences"}

Javaでは、次のようにして数列を生成できます:

```java
// Java
int sum = IntStream.iterate(1, e -> e + 3)
    .limit(10).sum();
System.out.println(sum); // 145 を出力
```
{id="sequences-java"}

Kotlinでは、_[シーケンス](sequences.md)_を使用します。シーケンスの複数ステップの処理は、可能な限り遅延（lazy）実行されます。
つまり、実際の計算は処理チェーン全体の結果が要求されたときにのみ行われます。

```kotlin
fun main() {
//sampleStart
    // Kotlin
    val sum = generateSequence(1) {
        it + 3
    }.take(10).sum()
    println(sum) // 145 を出力
//sampleEnd
}
```
{kotlin-runnable="true" id="sequences-kotlin"}

シーケンスを使用すると、一部のフィルタリング操作の実行に必要なステップ数を削減できる場合があります。
`Iterable` と `Sequence` の違いを示している[シーケンス処理の例](sequences.md#sequence-processing-example)を参照してください。

## リストからの要素の削除 {id="removal-of-elements-from-a-list"}

Javaでは、[`remove()`](https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/util/List.html#remove(int)) 関数は削除する要素のインデックスを受け取ります。

整数（integer）要素を削除する場合は、`remove()` 関数の引数として `Integer.valueOf()` 関数を使用します:

```java
// Java
public void remove() {
    var numbers = new ArrayList<>();
    numbers.add(1);
    numbers.add(2);
    numbers.add(3);
    numbers.add(1);
    numbers.remove(1); // インデックスによって削除
    System.out.println(numbers); // [1, 3, 1]
    numbers.remove(Integer.valueOf(1));
    System.out.println(numbers); // [3, 1]
}
```
{id="remove-elements-java"}

Kotlinには2種類の要素削除があります:
[`removeAt()`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.collections/-mutable-list/remove-at.html) によるインデックス指定の削除と、[`remove()`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.collections/-mutable-list/remove.html) による値指定の削除です。

```kotlin
fun main() {
//sampleStart
    // Kotlin
    val numbers = mutableListOf(1, 2, 3, 1)
    numbers.removeAt(0)
    println(numbers) // [2, 3, 1]
    numbers.remove(1)
    println(numbers) // [2, 3]
//sampleEnd
}
```
{kotlin-runnable="true" id="remove-elements-kotlin"}

## Mapの走査 {id="traverse-a-map"}

Javaでは、[`forEach`](https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/util/Map.html#forEach(java.util.function.BiConsumer)) を介してMapを走査できます:

```java
// Java
numbers.forEach((k,v) -> System.out.println("Key = " + k + ", Value = " + v));
```
{id="traverse-map-java"}

Kotlinでは、Mapを走査するために `for` ループ、またはJavaの `forEach` に似た `forEach` を使用します:

```kotlin
// Kotlin
for ((k, v) in numbers) {
    println("Key = $k, Value = $v")
}
// または
numbers.forEach { (k, v) -> println("Key = $k, Value = $v") }
```
{id="traverse-map-kotlin"}

## 空の可能性があるコレクションから最初と最後の要素を取得する {id="get-the-first-and-the-last-items-of-a-possibly-empty-collection"}

Javaでは、コレクションのサイズを確認してインデックスを使用することで、最初と最後の要素を安全に取得できます:

```java
// Java
var list = new ArrayList<>();
//...
if (list.size() > 0) {
    System.out.println(list.get(0));
    System.out.println(list.get(list.size() - 1));
}
```
{id="list-get-first-last-java"}

JDK 21以降では、すべての [`SequencedCollection`](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/SequencedCollection.html) 実装で利用可能な [`getFirst()`](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/SequencedCollection.html#getFirst()) および [`getLast()`](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/SequencedCollection.html#getLast()) メソッドを使用することもできます。これには、すべての `List` 実装や、`LinkedHashSet` などの他のコレクションが含まれます。
たとえば、`ArrayList` の場合は次のようになります:

```java
// Java
var list = new ArrayList<>();
//...
if (!list.isEmpty()) {
    System.out.println(list.getFirst());
    System.out.println(list.getLast());
}
```
{id="deque-get-first-last-java"}

Kotlinには、特別な関数 [`firstOrNull()`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.collections/first-or-null.html) および [`lastOrNull()`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.collections/last-or-null.html) があります。
[Elvis演算子](null-safety.md#elvis-operator)を使用することで、関数の結果に応じてその後の処理をすぐに実行できます。たとえば、`firstOrNull()` の場合:

```kotlin
// Kotlin
val emails = listOf<String>() // 空の可能性がある
val theOldestEmail = emails.firstOrNull() ?: ""
val theFreshestEmail = emails.lastOrNull() ?: ""
```
{id="get-first-last-kotlin"}

## ListからSetを作成する {id="create-a-set-from-a-list"}

Javaで [`List`](https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/util/List.html) から [`Set`](https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/util/Set.html) を作成するには、[`Set.copyOf`](https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/util/Set.html#copyOf(java.util.Collection)) 関数を使用できます:

```java
// Java
public void listToSet() {
    var sourceList = List.of(1, 2, 3, 1);
    var copySet = Set.copyOf(sourceList);
    System.out.println(copySet);
}
```
{id="list-to-set-java"}

Kotlinでは、関数 `toSet()` を使用します:

```kotlin
fun main() {
//sampleStart
    // Kotlin
    val sourceList = listOf(1, 2, 3, 1)
    val copySet = sourceList.toSet()
    println(copySet)
//sampleEnd
}
```
{kotlin-runnable="true" id="list-to-set-kotlin"}

## 要素をグループ化する {id="group-elements"}

Javaでは、[Collectors](https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/util/stream/Collectors.html) の関数 `groupingBy()` を使用して要素をグループ化できます:

```java
// Java
public void analyzeLogs() {
    var requests = List.of(
        new Request("https://kotlinlang.org/docs/home.html", 200),
        new Request("https://kotlinlang.org/docs/home.html", 400),
        new Request("https://kotlinlang.org/docs/comparison-to-java.html", 200)
    );
    var urlsAndRequests = requests.stream().collect(
            Collectors.groupingBy(Request::getUrl));
    System.out.println(urlsAndRequests);
}
```
{id="group-elements-java"}

Kotlinでは、関数 [`groupBy()`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.collections/group-by.html) を使用します:

```kotlin
data class Request(
    val url: String,
    val responseCode: Int
)

fun main() {
//sampleStart
    // Kotlin
    val requests = listOf(
        Request("https://kotlinlang.org/docs/home.html", 200),
        Request("https://kotlinlang.org/docs/home.html", 400),
        Request("https://kotlinlang.org/docs/comparison-to-java.html", 200)
    )
    println(requests.groupBy(Request::url))
//sampleEnd
}
```
{kotlin-runnable="true" id="group-elements-kotlin"}

## 要素をフィルタリングする {id="filter-elements"}

Javaでコレクションから要素をフィルタリングするには、[Stream API](https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/util/stream/package-summary.html) を使用する必要があります。
Stream APIには中間操作（`intermediate` operation）と終端操作（`terminal` operation）があります。`filter()` は中間操作であり、ストリームを返します。
出力としてコレクションを受け取るには、`collect()` などの終端操作を使用する必要があります。
たとえば、キーの末尾が `1` で終わり、値が `10` より大きいペアのみを残す場合:

```java
// Java
public void filterEndsWith() {
    var numbers = Map.of("key1", 1, "key2", 2, "key3", 3, "key11", 11);
    var filteredNumbers = numbers.entrySet().stream()
        .filter(entry -> entry.getKey().endsWith("1") && entry.getValue() > 10)
        .collect(Collectors.toMap(Map.Entry::getKey, Map.Entry::getValue));
    System.out.println(filteredNumbers);
}
```
{id="filter-elements-java"}

Kotlinでは、フィルタリングがコレクションに組み込まれており、`filter()` はフィルタリングされたのと同じコレクション型を返します。
そのため、`filter()` とその述語（条件式）を書くだけで済みます:

```kotlin
fun main() {
//sampleStart
    // Kotlin
    val numbers = mapOf("key1" to 1, "key2" to 2, "key3" to 3, "key11" to 11)
    val filteredNumbers = numbers.filter { (key, value) -> key.endsWith("1") && value > 10 }
    println(filteredNumbers)
//sampleEnd
}
```
{kotlin-runnable="true" id="filter-elements-kotlin"}

[Mapのフィルタリング](map-operations.md#filter)についての詳細はこちらをご覧ください。

### 型によって要素をフィルタリングする {id="filter-elements-by-type"}

Javaで型によって要素をフィルタリングし、それらに対してアクションを実行するには、[`instanceof`](https://docs.oracle.com/en/java/javase/17/language/pattern-matching-instanceof-operator.html) 演算子で型をチェックし、その後に型キャストを行う必要があります:

```java
// Java
public void objectIsInstance() {
    var numbers = new ArrayList<>();
    numbers.add(null);
    numbers.add(1);
    numbers.add("two");
    numbers.add(3.0);
    numbers.add("four");
    System.out.println("All String elements in upper case:");
    numbers.stream().filter(it -> it instanceof String)
        .forEach( it -> System.out.println(((String) it).toUpperCase()));
}
```
{id="filter-by-type-java"}

Kotlinでは、コレクションに対して [`filterIsInstance<NEEDED_TYPE>()`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.collections/filter-is-instance.html) を呼び出すだけで、[スマートキャスト](typecasts.md#smart-casts)によって型キャストが行われます:

```kotlin
// Kotlin
fun main() {
//sampleStart
    // Kotlin
    val numbers = listOf(null, 1, "two", 3.0, "four")
    println("All String elements in upper case:")
    numbers.filterIsInstance<String>().forEach {
        println(it.uppercase())
    }
//sampleEnd
}
```
{kotlin-runnable="true" id="filter-by-type-kotlin"}

### 条件（述語）のテスト {id="test-predicates"}

すべての要素、どの要素も満たさないこと、またはいずれかの要素が条件を満たしているかを確認する必要があるタスクもあります。
Javaでは、これらのチェックはすべて、[Stream API](https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/util/stream/package-summary.html) の関数である [`allMatch()`](https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/util/stream/Stream.html#allMatch(java.util.function.Predicate))、[`noneMatch()`](https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/util/stream/Stream.html#noneMatch(java.util.function.Predicate))、および [`anyMatch()`](https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/util/stream/Stream.html#anyMatch(java.util.function.Predicate)) を介して実行できます:

```java
// Java
public void testPredicates() {
    var numbers = List.of("one", "two", "three", "four");
    System.out.println(numbers.stream().noneMatch(it -> it.endsWith("e"))); // false
    System.out.println(numbers.stream().anyMatch(it -> it.endsWith("e"))); // true
    System.out.println(numbers.stream().allMatch(it -> it.endsWith("e"))); // false
}
```
{id="test-predicates-java"}

Kotlinでは、すべての [Iterable](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.collections/-iterable/#kotlin.collections.Iterable) オブジェクトで[拡張関数](extensions.md) `none()`、`any()`、および `all()` を利用できます:

```kotlin
fun main() {
//sampleStart
// Kotlin
    val numbers = listOf("one", "two", "three", "four")
    println(numbers.none { it.endsWith("e") })
    println(numbers.any { it.endsWith("e") })
    println(numbers.all { it.endsWith("e") })
//sampleEnd
}
```
{kotlin-runnable="true" id="test-predicates-kotlin"}

[述語のテスト](collection-filtering.md#test-predicates)の詳細をご覧ください。

## コレクションの変換操作 {id="collection-transformation-operations"}

### 要素の結合（Zip） {id="zip-elements"}

Javaでは、2つのコレクションを同時に反復処理することで、同じ位置にある要素からペアを作成できます:

```java
// Java
public void zip() {
    var colors = List.of("red", "brown");
    var animals = List.of("fox", "bear", "wolf");

    for (int i = 0; i < Math.min(colors.size(), animals.size()); i++) {
        String animal = animals.get(i);
        System.out.println("The " + animal.substring(0, 1).toUpperCase()
               + animal.substring(1) + " is " + colors.get(i));
   }
}
```
{id="zip-elements-java"}

要素のペアを出力に表示するだけでなく、より複雑な処理を行いたい場合は、[レコード（Records）](https://docs.oracle.com/en/java/javase/17/language/records.html)を使用できます。
上記の例では、レコードは `record AnimalDescription(String animal, String color) {}` のようになります。

Kotlinでは、同じことを行うために [`zip()`](collection-transformations.md#zip) 関数を使用します:

```kotlin
fun main() {
//sampleStart
    // Kotlin
    val colors = listOf("red", "brown")
    val animals = listOf("fox", "bear", "wolf")

    println(colors.zip(animals) { color, animal -> 
        "The ${animal.replaceFirstChar { it.uppercase() }} is $color" })
//sampleEnd
}
```
{kotlin-runnable="true" id="zip-elements-kotlin"}

`zip()` は [Pair](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin/-pair/) オブジェクトのListを返します。

> コレクションのサイズが異なる場合、`zip()` の結果は小さい方のサイズになります。大きい方のコレクションの末尾の要素は結果に含まれません。
>
{style="note"}

### 要素の関連付け（Associate） {id="associate-elements"}

Javaでは、[Stream API](https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/util/stream/package-summary.html) を使用して、要素をその特徴と関連付けることができます:

```java
// Java
public void associate() {
    var numbers = List.of("one", "two", "three", "four");
    var wordAndLength = numbers.stream()
        .collect(toMap(number -> number, String::length));
    System.out.println(wordAndLength);
}
```
{id="associate-elements-java"}

Kotlinでは、[`associate()`](collection-transformations.md#associate) 関数を使用します:

```kotlin
fun main() {
//sampleStart
    // Kotlin
    val numbers = listOf("one", "two", "three", "four")
    println(numbers.associateWith { it.length })
//sampleEnd
}
```
{kotlin-runnable="true" id="associate-elements-kotlin"}

## 次のステップ {id="what-s-next"}

* [Kotlin Koans](koans.md) に挑戦する – 演習を解いてKotlinの構文を学びましょう。各演習は失敗するユニットテストとして作成されており、それを成功させることが課題です。
* その他の [Kotlinイディオム](idioms.md) を確認する。
* [JavaからKotlinへのコンバーター](mixing-java-kotlin-intellij.md#convert-java-files-to-kotlin)を使用して、既存のJavaコードをKotlinに変換する方法を学ぶ。
* [Kotlinにおけるコレクション](collections-overview.md)をさらに知る。

お気に入りのイディオムがあれば、ぜひプルリクエストを送信して共有してください。