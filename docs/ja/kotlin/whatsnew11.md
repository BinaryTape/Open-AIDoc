[//]: # (title: Kotlin 1.1 の新機能)

<web-summary>新言語機能、Kotlin/JVM および JS へのアップデート、Gradle や Maven のビルドツールサポートなどを網羅した Kotlin 1.1 リリースノートをご覧ください。</web-summary>

_リリース: 2016年2月15日_

## 目次 {id="table-of-contents"}

* [コルーチン（実験的）](#coroutines-experimental)
* [その他の言語機能](#other-language-features)
* [標準ライブラリ](#standard-library)
* [JVM バックエンド](#jvm-backend)
* [JavaScript バックエンド](#javascript-backend)

> Kotlin のリリースサイクルに関する詳細については、[Kotlin のリリースプロセス](releases.md)を参照してください。
>
{style="tip"}

## JavaScript {id="javascript"}

Kotlin 1.1 より、JavaScript ターゲットは実験的（experimental）とはみなされなくなりました。すべての言語機能がサポートされ、フロントエンド開発環境と統合するための新しいツールが多数用意されています。変更点の詳細なリストについては、[以下](#javascript-backend)を参照してください。

## コルーチン（実験的） {id="coroutines-experimental"}

Kotlin 1.1 における重要な新機能は*コルーチン（Coroutines）*であり、`async`/`await` や `yield`、その他同様のプログラミングパターンのサポートをもたらします。Kotlin の設計における重要な特徴は、コルーチンの実行実装が言語の一部ではなくライブラリ側にあることです。そのため、特定のプログラミングパラダイムや並行処理ライブラリに縛られることがありません。

コルーチンは実質的に、中断（サスペンド）して後から再開できる軽量スレッドです。
コルーチンは_[中断関数（suspending functions）](coroutines-basics.md)_を通じてサポートされます。
このような関数の呼び出しはコルーチンを中断させる可能性があり、新しいコルーチンを開始するには通常、無名中断関数（すなわち、中断ラムダ）を使用します。

外部ライブラリ [kotlinx.coroutines](https://github.com/kotlin/kotlinx.coroutines) で実装されている `async`/`await` の例を見てみましょう。

```kotlin
// バックグラウンドのスレッドプールでコードを実行
fun asyncOverlay() = async(CommonPool) {
    // 2つの非同期操作を開始
    val original = asyncLoadImage("original")
    val overlay = asyncLoadImage("overlay")
    // そして両方の結果にオーバーレイを適用
    applyOverlay(original.await(), overlay.await())
}

// UIコンテキストで新しいコルーチンを起動
launch(UI) {
    // 非同期オーバーレイの完了を待機
    val image = asyncOverlay().await()
    // そしてUIに表示
    showImage(image)
}
```

ここでは、`async { ... }` がコルーチンを開始し、`await()` を使用すると、待機対象の操作が実行されている間コルーチンの実行が中断され、待機対象の操作が完了すると（場合によっては別のスレッドで）再開されます。

標準ライブラリでは、`yield` および `yieldAll` 関数を用いた*遅延生成シーケンス（lazily generated sequences）*のサポートにコルーチンを使用しています。
このようなシーケンスでは、シーケンスの要素を返すコードブロックが、各要素が取得された後に中断され、次の要素が要求されたときに再開されます。以下に例を示します。

```kotlin
import kotlin.coroutines.experimental.*

fun main(args: Array<String>) {
    val seq = buildSequence {
      for (i in 1..5) {
          // i の2乗を yield
          yield(i * i)
      }
      // 範囲を yield
      yieldAll(26..28)
    }

    // シーケンスを出力
    println(seq.toList())
}
```

上記のコードを実行して結果を確認してみてください。自由に編集して再度実行することもできます。

詳細については、[コルーチンのドキュメント](coroutines-overview.md)および[チュートリアル](coroutines-and-flows-tutorial.md)を参照してください。

なお、コルーチンは現在**実験的機能**とみなされており、Kotlin チームは 1.1 の正式リリース以降におけるこの機能の後方互換性を保証していない点にご注意ください。

## その他の言語機能 {id="other-language-features"}

### 型エイリアス {id="type-aliases"}

型エイリアス（Type aliases）を使用すると、既存の型に対して別の名前を定義できます。
これは、コレクションのようなジェネリック型や、関数型に対して最も有用です。
以下に例を示します。

```kotlin
//sampleStart
typealias OscarWinners = Map<String, String>

fun countLaLaLand(oscarWinners: OscarWinners) =
        oscarWinners.count { it.value.contains("La La Land") }

// 元の型名と型エイリアスは相互に入れ替え可能である点に注意してください:
fun checkLaLaLandIsTheBestMovie(oscarWinners: Map<String, String>) =
        oscarWinners["Best picture"] == "La La Land"
//sampleEnd

fun oscarWinners(): OscarWinners {
    return mapOf(
            "Best song" to "City of Stars (La La Land)",
            "Best actress" to "Emma Stone (La La Land)",
            "Best picture" to "Moonlight" /* ... */)
}

fun main(args: Array<String>) {
    val oscarWinners = oscarWinners()

    val laLaLandAwards = countLaLaLand(oscarWinners)
    println("LaLaLandAwards = $laLaLandAwards (in our small example), but actually it's 6.")

    val laLaLandIsTheBestMovie = checkLaLaLandIsTheBestMovie(oscarWinners)
    println("LaLaLandIsTheBestMovie = $laLaLandIsTheBestMovie")
}
```
{kotlin-runnable="true"}

詳細については、[型エイリアスのドキュメント](type-aliases.md)および [KEEP](https://github.com/Kotlin/KEEP/blob/master/proposals/type-aliases.md) を参照してください。

### バインドされた呼び出し可能参照 {id="bound-callable-references"}

`::` 演算子を使用して、特定のオブジェクトインスタンスのメソッドやプロパティを指す[メンバー参照](lambdas.md#function-references)（Bound callable references）を取得できるようになりました。以前はラムダでのみ表現可能でした。
以下に例を示します。

```kotlin
//sampleStart
val numberRegex = "\\d+".toRegex()
val numbers = listOf("abc", "123", "456").filter(numberRegex::matches)
//sampleEnd

fun main(args: Array<String>) {
    println("Result is $numbers")
}
```
{kotlin-runnable="true"}

詳細については、[ドキュメント](reflection.md)および [KEEP](https://github.com/Kotlin/KEEP/blob/master/proposals/bound-callable-references.md) を参照してください。

### sealed クラスとデータクラス {id="sealed-and-data-classes"}

Kotlin 1.1 では、Kotlin 1.0 に存在していた sealed クラスとデータクラスに関する制限がいくつか解除されました。
トップレベルの sealed クラスのサブクラスを、sealed クラスのネストされたクラスとしてだけでなく、同じファイル内のトップレベルでも定義できるようになりました。
また、データクラスが他のクラスを継承できるようになりました。
これを利用して、式クラスの階層構造を美しくすっきりと定義できます。

```kotlin
//sampleStart
sealed class Expr

data class Const(val number: Double) : Expr()
data class Sum(val e1: Expr, val e2: Expr) : Expr()
object NotANumber : Expr()

fun eval(expr: Expr): Double = when (expr) {
    is Const -> expr.number
    is Sum -> eval(expr.e1) + eval(expr.e2)
    NotANumber -> Double.NaN
}
val e = eval(Sum(Const(1.0), Const(2.0)))
//sampleEnd

fun main(args: Array<String>) {
    println("e is $e") // 3.0
}
```
{kotlin-runnable="true"}

詳細については、[sealed クラスのドキュメント](sealed-classes.md)や、[sealed クラスに関する KEEP](https://github.com/Kotlin/KEEP/blob/master/proposals/sealed-class-inheritance.md)、[データクラスに関する KEEP](https://github.com/Kotlin/KEEP/blob/master/proposals/data-class-inheritance.md) を参照してください。

### ラムダでの分解 {id="destructuring-in-lambdas"}

[分解宣言（destructuring declaration）](destructuring-declarations.md)の構文を使用して、ラムダに渡された引数をアンパックできるようになりました。
以下に例を示します。

```kotlin
fun main(args: Array<String>) {
//sampleStart
    val map = mapOf(1 to "one", 2 to "two")
    // 以前
    println(map.mapValues { entry ->
      val (key, value) = entry
      "$key -> $value!"
    })
    // 現在
    println(map.mapValues { (key, value) -> "$key -> $value!" })
//sampleEnd
}
```
{kotlin-runnable="true"}

詳細については、[分解宣言のドキュメント](destructuring-declarations.md)および [KEEP](https://github.com/Kotlin/KEEP/blob/master/proposals/destructuring-in-parameters.md) を参照してください。

### 未使用パラメータ用のアンダースコア {id="underscores-for-unused-parameters"}

複数のパラメータを持つラムダにおいて、使用しないパラメータの名前を `_` 文字に置き換えることができます。

```kotlin
fun main(args: Array<String>) {
    val map = mapOf(1 to "one", 2 to "two")

//sampleStart
    map.forEach { _, value -> println("$value!") }
//sampleEnd
}
```
{kotlin-runnable="true"}

これは[分解宣言](destructuring-declarations.md)でも機能します。

```kotlin
data class Result(val value: Any, val status: String)

fun getResult() = Result(42, "ok").also { println("getResult() returns $it") }

fun main(args: Array<String>) {
//sampleStart
    val (_, status) = getResult()
//sampleEnd
    println("status is '$status'")
}
```
{kotlin-runnable="true"}

詳細については、[KEEP](https://github.com/Kotlin/KEEP/blob/master/proposals/underscore-for-unused-parameters.md) を参照してください。

### 数値リテラル内のアンダースコア {id="underscores-in-numeric-literals"}

Java 8 と同様に、Kotlin でも桁を区切るために数値リテラル内でアンダースコアを使用できるようになりました。

```kotlin
//sampleStart
val oneMillion = 1_000_000
val hexBytes = 0xFF_EC_DE_5E
val bytes = 0b11010010_01101001_10010100_10010010
//sampleEnd

fun main(args: Array<String>) {
    println(oneMillion)
    println(hexBytes.toString(16))
    println(bytes.toString(2))
}
```
{kotlin-runnable="true"}

詳細については、[KEEP](https://github.com/Kotlin/KEEP/blob/master/proposals/underscores-in-numeric-literals.md) を参照してください。

### プロパティのより短い構文 {id="shorter-syntax-for-properties"}

ゲッターが式本体（expression body）として定義されているプロパティでは、プロパティの型を省略できるようになりました。

```kotlin
//sampleStart
    data class Person(val name: String, val age: Int) {
    val isAdult get() = age >= 20 // プロパティの型が 'Boolean' と推論される
}
//sampleEnd
fun main(args: Array<String>) {
    val akari = Person("Akari", 26)
    println("$akari.isAdult = ${akari.isAdult}")
}
```
{kotlin-runnable="true"}

### インラインプロパティアクセサ {id="inline-property-accessors"}

バッキングフィールドを持たないプロパティの場合、プロパティアクセサに `inline` 修飾子を付与できるようになりました。
このようなアクセサは、[インライン関数](inline-functions.md)と同じ方法でコンパイルされます。

```kotlin
//sampleStart
public val <T> List<T>.lastIndex: Int
    inline get() = this.size - 1
//sampleEnd

fun main(args: Array<String>) {
    val list = listOf('a', 'b')
    // ゲッターがインライン展開される
    println("Last index of $list is ${list.lastIndex}")
}
```
{kotlin-runnable="true"}

プロパティ全体を `inline` としてマークすることもでき、その場合は両方のアクセサに修飾子が適用されます。

詳細については、[インライン関数のドキュメント](inline-functions.md#inline-properties)および [KEEP](https://github.com/Kotlin/KEEP/blob/master/proposals/inline-properties.md) を参照してください。

### ローカル委譲プロパティ {id="local-delegated-properties"}

ローカル変数でも[委譲プロパティ](delegated-properties.md)の構文を使用できるようになりました。
用途の一つとして、遅延評価されるローカル変数の定義が挙げられます。

```kotlin
import java.util.Random

fun needAnswer() = Random().nextBoolean()

fun main(args: Array<String>) {
//sampleStart
    val answer by lazy {
        println("Calculating the answer...")
        42
    }
    if (needAnswer()) {                     // ランダムな値を返す
        println("The answer is $answer.")   // この時点で answer が計算される
    }
    else {
        println("Sometimes no answer is the answer...")
    }
//sampleEnd
}
```
{kotlin-runnable="true"}

詳細については、[KEEP](https://github.com/Kotlin/KEEP/blob/master/proposals/local-delegated-properties.md) を参照してください。

### 委譲プロパティのバインディングのインターセプト {id="interception-of-delegated-property-binding"}

[委譲プロパティ](delegated-properties.md)において、`provideDelegate` 演算子を使用してデリゲートからプロパティへのバインディングをインターセプトできるようになりました。
例えば、バインディングの前にプロパティ名をチェックしたい場合、次のように記述できます。

```kotlin
class ResourceLoader<T>(id: ResourceID<T>) {
    operator fun provideDelegate(thisRef: MyUI, prop: KProperty<*>): ReadOnlyProperty<MyUI, T> {
        checkProperty(thisRef, prop.name)
        ... // プロパティの生成
    }

    private fun checkProperty(thisRef: MyUI, name: String) { ... }
}

fun <T> bindResource(id: ResourceID<T>): ResourceLoader<T> { ... }

class MyUI {
    val image by bindResource(ResourceID.image_id)
    val text by bindResource(ResourceID.text_id)
}
```

`provideDelegate` メソッドは `MyUI` インスタンスの作成時に各プロパティに対して呼び出され、即座に必要なバリデーションを実行できます。

詳細については、[委譲プロパティのドキュメント](delegated-properties.md)を参照してください。

### ジェネリックな Enum 値へのアクセス {id="generic-enum-value-access"}

Enum クラスの値をジェネリックな方法で列挙できるようになりました。

```kotlin
//sampleStart
enum class RGB { RED, GREEN, BLUE }

inline fun <reified T : Enum<T>> printAllValues() {
    print(enumValues<T>().joinToString { it.name })
}
//sampleEnd

fun main(args: Array<String>) {
    printAllValues<RGB>() // RED, GREEN, BLUE を出力
}
```
{kotlin-runnable="true"}

### DSL における暗黙のレシーバのスコープ制御 {id="scope-control-for-implicit-receivers-in-dsls"}

[`@DslMarker`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin/-dsl-marker/index.html) アノテーションを使用すると、DSL コンテキストにおいて外側のスコープのレシーバの使用を制限できます。
代表的な [HTML ビルダーの例](type-safe-builders.md)を考えてみましょう。

```kotlin
table {
    tr {
        td { + "Text" }
    }
}
```

Kotlin 1.0 では、`td` に渡されたラムダ内のコードは、`table`、`tr`、`td` に渡された3つの暗黙のレシーバにアクセスできました。これにより、そのコンテキストでは意味をなさないメソッド（例えば `td` 内で `tr` を呼び出して `<td>` の中に `<tr>` タグを配置するなど）の呼び出しが可能になってしまっていました。

Kotlin 1.1 ではこれを制限し、`td` の暗黙のレシーバで定義されたメソッドのみが `td` に渡されたラムダ内で利用可能になるようにできます。これを行うには、`@DslMarker` メタアノテーションでマークされた独自のアノテーションを定義し、それをタグクラスの基底クラスに適用します。

詳細については、[型安全ビルダーのドキュメント](type-safe-builders.md)および [KEEP](https://github.com/Kotlin/KEEP/blob/master/proposals/scope-control-for-implicit-receivers.md) を参照してください。

### rem 演算子 {id="rem-operator"}

`mod` 演算子は非推奨（deprecated）となり、代わりに `rem` が使用されるようになりました。動機については [この課題（Issue）](https://youtrack.jetbrains.com/issue/KT-14650) を参照してください。

## 標準ライブラリ {id="standard-library"}

### 文字列から数値への変換 {id="string-to-number-conversions"}

無効な数値に対して例外をスローすることなく数値に変換するための新しい拡張関数が、String クラスに多数追加されました:
`String.toIntOrNull(): Int?`、`String.toDoubleOrNull(): Double?` など。

```kotlin
val port = System.getenv("PORT")?.toIntOrNull() ?: 80
```

また、`Int.toString()`、`String.toInt()`、`String.toIntOrNull()` などの整数変換関数には、変換の基底（2〜36）を指定できる `radix` パラメータを持つオーバーロードが追加されました。

### onEach() {id="oneach"}

`onEach` はコレクションやシーケンス向けの小さくも便利な拡張関数であり、一連の操作チェーンの中で各要素に対して（場合によっては副作用を伴う）何らかのアクションを実行できるようにします。
Iterable に対しては `forEach` のように動作しますが、さらにその Iterable インスタンス自身を返します。また Sequence に対しては、要素がイテレートされる際に指定されたアクションを遅延評価で適用するラッピングシーケンスを返します。

```kotlin
inputDir.walk()
        .filter { it.isFile && it.name.endsWith(".txt") }
        .onEach { println("Moving $it to $outputDir") }
        .forEach { moveFile(it, File(outputDir, it.toRelativeString(inputDir))) }
```

### also()、takeIf()、takeUnless() {id="also-takeif-and-takeunless"}

これらは、任意のレシーバに適用可能な3つの汎用拡張関数です。
 
`also` は `apply` に似ています。レシーバを受け取り、それに対して何らかのアクションを実行し、そのレシーバを返します。
違いは、`apply` 内のブロックではレシーバが `this` として参照可能であるのに対し、`also` 内のブロックでは `it` として参照可能である点です（必要に応じて別の名前をつけることも可能です）。
これは、外側スコープの `this` をシャドウイング（隠蔽）したくない場合に便利です。

```kotlin
class Block {
    lateinit var content: String
}

//sampleStart
fun Block.copy() = Block().also {
    it.content = this.content
}
//sampleEnd

// 代わりに 'apply' を使用する場合
fun Block.copy1() = Block().apply {
    this.content = this@copy1.content
}

fun main(args: Array<String>) {
    val block = Block().apply { content = "content" }
    val copy = block.copy()
    println("Testing the content was copied:")
    println(block.content == copy.content)
}
```
{kotlin-runnable="true"}

`takeIf` は単一の値に対する `filter` のようなものです。レシーバが述語（プレディケート）を満たすかどうかをチェックし、満たす場合はレシーバを、満たさない場合は `null` を返します。
エルビス演算子（?:）や早期リターンと組み合わせることで、次のような構文を書くことができます。

```kotlin
val outDirFile = File(outputDir.path).takeIf { it.exists() } ?: return false
// 存在する outDirFile を使って何かを行う
```

```kotlin
fun main(args: Array<String>) {
    val input = "Kotlin"
    val keyword = "in"

//sampleStart
    val index = input.indexOf(keyword).takeIf { it >= 0 } ?: error("keyword not found")
    // 見つかったキーワードの入力文字列内でのインデックスを使って何かを行う
//sampleEnd
    
    println("'$keyword' was found in '$input'")
    println(input)
    println(" ".repeat(index) + "^")
}
```
{kotlin-runnable="true"}

`takeUnless` は `takeIf` と同様ですが、述語が反転しています。レシーバが述語を_満たさない_場合にそのレシーバを返し、満たす場合は `null` を返します。そのため、上記の例の1つは `takeUnless` を使用して次のように書き直すことができます。

```kotlin
val index = input.indexOf(keyword).takeUnless { it < 0 } ?: error("keyword not found")
```

ラムダの代わりに呼び出し可能参照を使用できる場合にも便利です。

```kotlin
private fun testTakeUnless(string: String) {
//sampleStart
    val result = string.takeUnless(String::isEmpty)
//sampleEnd

    println("string = \"$string\"; result = \"$result\"")
}

fun main(args: Array<String>) {
    testTakeUnless("")
    testTakeUnless("abc")
}
```
{kotlin-runnable="true"}

### groupingBy() {id="groupingby"}

この API は、コレクションをキーでグループ化し、各グループを同時に畳み込む（fold）ために使用できます。例えば、各文字で始まる単語の数をカウントするために使用できます。

```kotlin
fun main(args: Array<String>) {
    val words = "one two three four five six seven eight nine ten".split(' ')
//sampleStart
    val frequencies = words.groupingBy { it.first() }.eachCount()
//sampleEnd
    println("Counting first letters: $frequencies.")

    // 'groupBy' と 'mapValues' を使用する別のアプローチでは中間マップが作成されますが、
    // 'groupingBy' によるアプローチではその場でカウントが行われます。
    val groupBy = words.groupBy { it.first() }.mapValues { (_, list) -> list.size }
    println("Comparing the result with using 'groupBy': ${groupBy == frequencies}.")
}
```
{kotlin-runnable="true"}

### Map.toMap() および Map.toMutableMap() {id="map-tomap-and-map-tomutablemap"}

これらの関数は、マップを簡単にコピーするために使用できます。

```kotlin
class ImmutablePropertyBag(map: Map<String, Any>) {
    private val mapCopy = map.toMap()
}
```

### Map.minus(key) {id="map-minus-key"}

`plus` 演算子は、読み取り専用マップにキーと値のペアを追加して新しいマップを生成する方法を提供しますが、逆の操作（マップからキーを削除する）を行うための簡単な方法はありませんでした。そのため、`Map.filter()` や `Map.filterKeys()` のような直感的ではない方法に頼る必要がありました。
今回、`minus` 演算子がそのギャップを埋めました。単一のキー、キーのコレクション、キーのシーケンス、キーの配列を削除するための4つのオーバーロードが利用可能です。

```kotlin
fun main(args: Array<String>) {
//sampleStart
    val map = mapOf("key" to 42)
    val emptyMap = map - "key"
//sampleEnd
    
    println("map: $map")
    println("emptyMap: $emptyMap")
}
```
{kotlin-runnable="true"}

### minOf() および maxOf() {id="minof-and-maxof"}

これらの関数は、与えられた2つまたは3つの値（プリミティブな数値または `Comparable` オブジェクト）の中から最小値および最大値を見つけるために使用できます。また、それ自体が比較可能（Comparable）ではないオブジェクトを比較したい場合のために、追加の `Comparator` インスタンスを受け取るオーバーロードも各関数に用意されています。

```kotlin
fun main(args: Array<String>) {
//sampleStart
    val list1 = listOf("a", "b")
    val list2 = listOf("x", "y", "z")
    val minSize = minOf(list1.size, list2.size)
    val longestList = maxOf(list1, list2, compareBy { it.size })
//sampleEnd
    
    println("minSize = $minSize")
    println("longestList = $longestList")
}
```
{kotlin-runnable="true"}

### 配列ライクな List インスタンス化関数 {id="array-like-list-instantiation-functions"}

`Array` コンストラクタと同様に、`List` および `MutableList` のインスタンスを生成し、ラムダを呼び出すことで各要素を初期化する関数が追加されました。

```kotlin
fun main(args: Array<String>) {
//sampleStart
    val squares = List(10) { index -> index * index }
    val mutable = MutableList(10) { 0 }
//sampleEnd

    println("squares: $squares")
    println("mutable: $mutable")
}
```
{kotlin-runnable="true"}

### Map.getValue() {id="map-getvalue"}

この `Map` の拡張関数は、指定されたキーに対応する既存の値を返すか、どのキーが見つからなかったのかを示す例外をスローします。
マップが `withDefault` で生成されたものである場合、この関数は例外をスローする代わりにデフォルト値を返します。

```kotlin
fun main(args: Array<String>) {
//sampleStart    
    val map = mapOf("key" to 42)
    // null非許容の Int 値 42 を返す
    val value: Int = map.getValue("key")

    val mapWithDefault = map.withDefault { k -> k.length }
    // 4 を返す
    val value2 = mapWithDefault.getValue("key2")

    // map.getValue("anotherKey") // <- これは NoSuchElementException をスローします
//sampleEnd
    
    println("value is $value")
    println("value2 is $value2")
}
```
{kotlin-runnable="true"}

### 抽象コレクション {id="abstract-collections"}

これらの抽象クラスは、Kotlin コレクションクラスを実装する際の基底クラスとして使用できます。
読み取り専用コレクションの実装用として `AbstractCollection`、`AbstractList`、`AbstractSet`、`AbstractMap` があり、ミュータブル（変更可能）コレクション用として `AbstractMutableCollection`、`AbstractMutableList`、`AbstractMutableSet`、`AbstractMutableMap` が用意されています。
JVM 上では、これらの抽象ミュータブルコレクションはその機能の大部分を JDK の抽象コレクションから継承します。

### 配列操作関数 {id="array-manipulation-functions"}

標準ライブラリに、配列に対する要素ごとの操作を行う一連の関数が提供されるようになりました: 比較（`contentEquals` および `contentDeepEquals`）、ハッシュコード計算（`contentHashCode` および `contentDeepHashCode`）、文字列への変換（`contentToString` および `contentDeepToString`）。これらは JVM（`java.util.Arrays` の対応する関数のエイリアスとして動作）と JS（Kotlin 標準ライブラリで実装が提供）の両方でサポートされています。

```kotlin
fun main(args: Array<String>) {
//sampleStart
    val array = arrayOf("a", "b", "c")
    println(array.toString())  // JVM 実装: 型とハッシュの意味不明な文字列
    println(array.contentToString())  // リストとして綺麗にフォーマットされる
//sampleEnd
}
```
{kotlin-runnable="true"}

## JVM バックエンド {id="jvm-backend"}

### Java 8 バイトコードサポート {id="java-8-bytecode-support"}

Kotlin に Java 8 バイトコードを生成するオプションが追加されました（`-jvm-target 1.8` コマンドラインオプション、または Maven/Gradle の対応するオプション）。現時点ではバイトコードのセマンティクスは変更されませんが（特に、インターフェースのデフォルトメソッドやラムダは Kotlin 1.0 とまったく同様に生成されます）、今後さらに活用していく予定です。

### Java 8 標準ライブラリサポート {id="java-8-standard-library-support"}

Java 7 および 8 で追加された新しい JDK API をサポートする標準ライブラリの個別バージョンが提供されるようになりました。
新しい API へのアクセスが必要な場合は、標準の `kotlin-stdlib` の代わりに `kotlin-stdlib-jre7` および `kotlin-stdlib-jre8` Maven アーティファクトを使用してください。
これらのアーティファクトは `kotlin-stdlib` 上の小さな拡張であり、推移的依存関係として `kotlin-stdlib` をプロジェクトに取り込みます。

### バイトコード内のパラメータ名 {id="parameter-names-in-the-bytecode"}

Kotlin は、バイトコード内にパラメータ名を格納することをサポートするようになりました。これは `-java-parameters` コマンドラインオプションを使用して有効化できます。

### 定数のインライン化 {id="constant-inlining"}

コンパイラは、`const val` プロパティの値をそれが使用されている場所にインライン展開するようになりました。

### ミュータブルなクロージャ変数 {id="mutable-closure-variables"}

ラムダ内でミュータブルなクロージャ変数をキャプチャするために使用されるボックスクラスに、volatile フィールドが含まれなくなりました。この変更によりパフォーマンスが向上しますが、稀な使用シナリオにおいて新たな競合状態（レースコンディション）を引き起こす可能性があります。これによる影響を受ける場合は、変数へのアクセスに対して独自の同期処理を提供する必要があります。

### javax.script のサポート {id="javax-script-support"}

Kotlin は [javax.script API](https://docs.oracle.com/javase/8/docs/api/javax/script/package-summary.html)（JSR-223）と統合されました。
この API を使用すると、実行時にコードスニペットを評価できます。

```kotlin
val engine = ScriptEngineManager().getEngineByExtension("kts")!!
engine.eval("val x = 3")
println(engine.eval("x + 2"))  // 5 を出力
```

この API を使用したより大きなサンプルプロジェクトについては、[こちら](https://github.com/JetBrains/kotlin/tree/1.1.0/libraries/examples/kotlin-jsr223-local-example)を参照してください。

### kotlin.reflect.full {id="kotlin-reflect-full"}

[Java 9 サポートへの準備](https://blog.jetbrains.com/kotlin/2017/01/kotlin-1-1-whats-coming-in-the-standard-library/)として、`kotlin-reflect.jar` ライブラリの拡張関数およびプロパティが `kotlin.reflect.full` パッケージに移動されました。古いパッケージ（`kotlin.reflect`）内の名前は非推奨となり、Kotlin 1.2 で削除される予定です。なお、コアのリフレクションインターフェース（`KClass` など）は `kotlin-reflect` ではなく Kotlin 標準ライブラリの一部であるため、この移動の影響を受けません。

## JavaScript バックエンド {id="javascript-backend"}

### 統合された標準ライブラリ {id="unified-standard-library"}

Kotlin 標準ライブラリのより多くの部分が、JavaScript にコンパイルされたコードから使用できるようになりました。
特に、コレクション（`ArrayList`、`HashMap` など）、例外（`IllegalArgumentException` など）、およびその他のいくつかのクラス（`StringBuilder`、`Comparator`）などの主要クラスが `kotlin` パッケージ配下で定義されるようになりました。JVM 上ではこれらの名前は対応する JDK クラスの型エイリアスとなり、JS 上ではこれらのクラスは Kotlin 標準ライブラリ内で実装されています。

### より優れたコード生成 {id="better-code-generation"}

JavaScript バックエンドは、より静的にチェック可能なコードを生成するようになり、ミニファイア、オプティマイザ、リンターなどの JS コード処理ツールとの親和性が高まりました。

### external 修飾子 {id="the-external-modifier"}

JavaScript で実装されたクラスに Kotlin から型安全な方法でアクセスする必要がある場合、`external` 修飾子を使用して Kotlin の宣言を記述できます（Kotlin 1.0 では、代わりに `@native` アノテーションが使用されていました）。
JVM ターゲットとは異なり、JS ターゲットではクラスやプロパティに external 修飾子を使用することが許可されています。
例えば、DOM の `Node` クラスは次のように宣言できます。

```kotlin
external class Node {
    val firstChild: Node

    fun appendChild(child: Node): Node

    fun removeChild(child: Node): Node

    // など
}
```

### インポート処理の改善 {id="improved-import-handling"}

JavaScript モジュールからインポートすべき宣言を、より正確に記述できるようになりました。
external 宣言に `@JsModule("<module-name>")` アノテーションを追加すると、コンパイル時にモジュールシステム（CommonJS または AMD）へ適切にインポートされます。例えば CommonJS の場合、その宣言は `require(...)` 関数を介してインポートされます。
さらに、宣言をモジュールとしてもグローバル JavaScript オブジェクトとしてもインポートしたい場合は、`@JsNonModule` アノテーションを使用できます。

例えば、JQuery を Kotlin モジュールにインポートする方法は以下の通りです。

```kotlin
external interface JQuery {
    fun toggle(duration: Int = definedExternally): JQuery
    fun click(handler: (Event) -> Unit): JQuery
}

@JsModule("jquery")
@JsNonModule
@JsName("$")
external fun jquery(selector: String): JQuery
```

この場合、JQuery は `jquery` という名前のモジュールとしてインポートされます。あるいは、Kotlin コンパイラが使用するように設定されているモジュールシステムに応じて、`$` オブジェクトとして使用することもできます。

これらの宣言は、アプリケーション内で以下のように使用できます。

```kotlin
fun main(args: Array<String>) {
    jquery(".toggle-button").click {
        jquery(".toggle-panel").toggle(300)
    }
}
```