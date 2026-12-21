[//]: # (title: Kotlin 1.4.0 の新機能)

<web-summary>新しい言語機能、Kotlin Multiplatform、JVM、Native、JS へのアップデート、Gradle および Maven のビルドツールサポートを網羅した Kotlin 1.4.0 のリリースノートをお読みください。</web-summary>

_[リリース日: 2020年8月17日](releases.md#release-history)_

Kotlin 1.4.0 では、[品質とパフォーマンスに焦点を当て](https://blog.jetbrains.com/kotlin/2020/08/kotlin-1-4-released-with-a-focus-on-quality-and-performance/)、すべてのコンポーネントにおいて多数の改善が行われました。
以下に、Kotlin 1.4.0 における最も重要な変更点を紹介します。

> Kotlin のリリースサイクルに関する情報については、[Kotlin のリリースプロセス](releases.md)を参照してください。
>
{style="tip"}

## 言語機能と改善 {id="language-features-and-improvements"}

Kotlin 1.4.0 には、さまざまな言語機能と改善が含まれています。これには以下が含まれます:

* [Kotlin インターフェース向けの SAM 変換](#sam-conversions-for-kotlin-interfaces)
* [ライブラリ作者向けの明示的 API モード (Explicit API mode)](#explicit-api-mode-for-library-authors)
* [名前付き引数と位置引数の混在](#mixing-named-and-positional-arguments)
* [末尾のカンマ (Trailing comma)](#trailing-comma)
* [呼び出し可能参照 (Callable reference) の改善](#callable-reference-improvements)
* [ループ内の when に含まれる break と continue](#using-break-and-continue-inside-when-expressions-included-in-loops)

### Kotlin インターフェース向けの SAM 変換 {id="sam-conversions-for-kotlin-interfaces"}

Kotlin 1.4.0 より前は、SAM (Single Abstract Method) 変換を適用できるのは [Kotlin から Java のメソッドや Java のインターフェースを扱う場合](java-interop.md#sam-conversions)のみでした。今後は、Kotlin のインターフェースに対しても SAM 変換を使用できるようになります。
これを行うには、`fun` 修飾子を使用して Kotlin インターフェースを関数型インターフェースとして明示的にマークします。

SAM 変換は、パラメータとして単一の抽象メソッドのみを持つインターフェースが期待されている場所にラムダを引数として渡す場合に適用されます。この場合、コンパイラはラムダを、その抽象メンバ関数を実装するクラスのインスタンスへと自動的に変換します。

```kotlin
fun interface IntPredicate {
    fun accept(i: Int): Boolean
}

val isEven = IntPredicate { it % 2 == 0 }

fun main() { 
    println("Is 7 even? - ${isEven.accept(7)}")
}
```
{kotlin-runnable="true" kotlin-min-compiler-version="1.4"}

[Kotlin の関数型インターフェースと SAM 変換についての詳細はこちら](fun-interfaces.md)。

### ライブラリ作者向けの明示的 API モード (Explicit API mode) {id="explicit-api-mode-for-library-authors"}

Kotlin コンパイラは、ライブラリ作者向けに*明示的 API モード (explicit API mode)* を提供します。このモードでは、コンパイラが追加のチェックを実行し、ライブラリの API をより明確で一貫性のあるものにするのに役立ちます。これにより、ライブラリのパブリック API に公開される宣言に対して以下の要件が追加されます:

* デフォルトの可視性によって宣言がパブリック API に公開されてしまう場合、可視性修飾子が必須になります。
これにより、意図せず宣言がパブリック API に公開されるのを防ぐことができます。
* パブリック API に公開されるプロパティや関数に対して、明示的な型指定が必須になります。
これにより、API ユーザーが使用している API メンバの型を確実に認識できるようになります。

設定に応じて、これらの明示的 API ルール違反はエラー（_strict_ モード）または警告（_warning_ モード）を発生させます。
可読性と常識的な観点から、特定の種類の宣言はこのようなチェックから除外されます:

* プライマリコンストラクタ
* データクラスのプロパティ
* プロパティのゲッターとセッター
* `override` メソッド

明示的 API モードは、モジュールのプロダクションソースのみを解析します。

モジュールを明示的 API モードでコンパイルするには、Gradle ビルドスクリプトに以下の行を追加します:

<tabs group="build-script">
<tab title="Kotlin" group-key="kotlin">

```kotlin
kotlin {    
    // strict モードの場合
    explicitApi() 
    // または
    explicitApi = ExplicitApiMode.Strict
    
    // warning モードの場合
    explicitApiWarning()
    // または
    explicitApi = ExplicitApiMode.Warning
}
```

</tab>
<tab title="Groovy" group-key="groovy">

```groovy
kotlin {    
    // strict モードの場合
    explicitApi() 
    // または
    explicitApi = 'strict'
    
    // warning モードの場合
    explicitApiWarning()
    // または
    explicitApi = 'warning'
}
```

</tab>
</tabs>

コマンドラインコンパイラを使用する場合は、`-Xexplicit-api` コンパイラオプションに `strict` または `warning` の値を指定して明示的 API モードに切り替えます。

```bash
-Xexplicit-api={strict|warning}
```

[明示的 API モードの詳細については KEEP を参照してください](https://github.com/Kotlin/KEEP/blob/master/proposals/explicit-api-mode.md)。 

### 名前付き引数と位置引数の混在 {id="mixing-named-and-positional-arguments"}

Kotlin 1.3 では、[名前付き引数](functions.md#named-arguments)を使用して関数を呼び出す際、名前のないすべての引数（位置引数）を最初の名前付き引数の前に配置する必要がありました。例えば、`f(1, y = 2)` と呼び出すことはできましたが、`f(x = 1, 2)` と呼び出すことはできませんでした。

すべての引数が正しい位置にあるにもかかわらず、途中の引数の1つだけに名前を指定したい場合、これは非常に不便でした。特に、boolean や `null` の値がどの属性に属しているかを明確にするのに役立つ場面で顕著でした。

Kotlin 1.4 ではそのような制限はなくなり、一連の位置引数の途中に名前付き引数を指定できるようになりました。さらに、正しい順序が保たれている限り、位置引数と名前付き引数を自由な方法で混在させることができます。

```kotlin
fun reformat(
    str: String,
    uppercaseFirstLetter: Boolean = true,
    wordSeparator: Char = ' '
) {
    // ...
}

//途中に名前付き引数を含む関数呼び出し
reformat("This is a String!", uppercaseFirstLetter = false , '-')
```

### 末尾のカンマ (Trailing comma) {id="trailing-comma"}

Kotlin 1.4 では、引数やパラメータのリスト、`when` エントリ、分割代入宣言のコンポーネントなどの列挙において、末尾のカンマを追加できるようになりました。
末尾のカンマを使用すると、カンマを追加または削除することなく、新しい要素の追加や順序の変更を行えます。

これは、パラメータや値に複数行構文を使用している場合に特に便利です。末尾のカンマを追加しておけば、パラメータや値の行の入れ替えが容易になります。

```kotlin
fun reformat(
    str: String,
    uppercaseFirstLetter: Boolean = true,
    wordSeparator: Character = ' ', //末尾のカンマ
) {
    // ...
}
```

```kotlin
val colors = listOf(
    "red",
    "green",
    "blue", //末尾のカンマ
)
```

### 呼び出し可能参照 (Callable reference) の改善 {id="callable-reference-improvements"}

Kotlin 1.4 では、呼び出し可能参照を使用できるケースが増えました:

* デフォルト値を持つパラメータを含む関数への参照
* `Unit` を返す関数における関数参照
* 関数の引数の数に基づいて適応する参照
* 呼び出し可能参照に対する suspend 変換

#### デフォルト値を持つパラメータを含む関数への参照 {id="references-to-functions-that-include-parameters-with-default-values"}

デフォルト値を持つパラメータを含む関数への呼び出し可能参照が使用できるようになりました。関数 `foo` への呼び出し可能参照が引数を取らない場合、デフォルト値 `0` が使用されます。

```kotlin
fun foo(i: Int = 0): String = "$i!"

fun apply(func: () -> String): String = func()

fun main() {
    println(apply(::foo))
}
```
{kotlin-runnable="true" kotlin-min-compiler-version="1.4"}

以前は、`apply` または `foo` 関数のいずれかに追加のオーバーロードを作成する必要がありました。

```kotlin
// 何らかの新しいオーバーロード
fun applyInt(func: (Int) -> String): String = func(0) 
```

#### Unit を返す関数における関数参照 {id="function-references-in-unit-returning-functions"}

Kotlin 1.4 では、`Unit` を返す関数において、任意の型を返す関数への呼び出し可能参照を使用できます。
Kotlin 1.4 より前は、この場合にラムダ引数しか使用できませんでした。今後は、ラムダ引数と呼び出し可能参照の両方を使用できます。

```kotlin
fun foo(f: () -> Unit) { }
fun returnsInt(): Int = 42

fun main() {
    foo { returnsInt() } // 1.4 より前はこの方法しかありませんでした
    foo(::returnsInt) // 1.4 以降は、これでも動作します
}
```

#### 関数の引数の数に基づいて適応する参照 {id="references-that-adapt-based-on-the-number-of-arguments-in-a-function"}

可変長引数 (`vararg`) を渡す際に、関数への呼び出し可能参照を適合させることができるようになりました。渡す引数リストの末尾に、同じ型のパラメータを任意の数だけ渡すことができます。

```kotlin
fun foo(x: Int, vararg y: String) {}

fun use0(f: (Int) -> Unit) {}
fun use1(f: (Int, String) -> Unit) {}
fun use2(f: (Int, String, String) -> Unit) {}

fun test() {
    use0(::foo) 
    use1(::foo) 
    use2(::foo) 
}
```

#### 呼び出し可能参照に対する suspend 変換 {id="suspend-conversion-on-callable-references"}

ラムダに対する suspend 変換に加えて、Kotlin 1.4.0 からは呼び出し可能参照に対する suspend 変換もサポートされるようになりました。

```kotlin
fun call() {}
fun takeSuspend(f: suspend () -> Unit) {}

fun test() {
    takeSuspend { call() } // 1.4 より前でも OK
    takeSuspend(::call) // Kotlin 1.4 では、こちらも動作します
}
```

### ループ内の when 式における break と continue {id="using-break-and-continue-inside-when-expressions-included-in-loops"}

Kotlin 1.3 では、ループ内に含まれる `when` 式の内部で、ラベルなしの `break` や `continue` を使用することはできませんでした。その理由は、これらのキーワードが `when` 式における将来的な[フォールスルー動作 (fall-through)](https://en.wikipedia.org/wiki/Switch_statement#Fallthrough) のために予約されていたためです。

そのため、ループ内の `when` 式で `break` や `continue` を使用したい場合は、それらに[ラベル](returns.md#break-and-continue-labels)を付ける必要があり、かなり煩雑になっていました。

```kotlin
fun test(xs: List<Int>) {
    LOOP@for (x in xs) {
        when (x) {
            2 -> continue@LOOP
            17 -> break@LOOP
            else -> println(x)
        }
    }
}
```

Kotlin 1.4 では、ループ内に含まれる `when` 式の内部でラベルなしの `break` や `continue` を使用できます。これらは期待どおりに動作し、最も近い外側のループを終了するか、次のステップに進みます。

```kotlin
fun test(xs: List<Int>) {
    for (x in xs) {
        when (x) {
            2 -> continue
            17 -> break
            else -> println(x)
        }
    }
}
```

`when` の内部でのフォールスルー動作については、今後の設計課題となっています。

## IDE の新しいツール {id="new-tools-in-the-ide"}

Kotlin 1.4 では、IntelliJ IDEA の新しいツールを使用して Kotlin 開発を簡素化できます:

* [柔軟になった新しいプロジェクトウィザード](#new-flexible-project-wizard)
* [コルーチンデバッガー](#coroutine-debugger)

### 柔軟になった新しいプロジェクトウィザード {id="new-flexible-project-wizard"}

柔軟になった新しい Kotlin プロジェクトウィザードにより、UI なしでは設定が難しいマルチプラットフォームプロジェクトを含む、さまざまなタイプの Kotlin プロジェクトを簡単に作成・設定できる場所が用意されました。

![Kotlin プロジェクトウィザード – マルチプラットフォームプロジェクト](multiplatform-project-1-wn.png)

新しい Kotlin プロジェクトウィザードは、シンプルさと柔軟性を兼ね備えています:

1. 行いたい作業に応じて、*プロジェクトテンプレートを選択*します。今後さらに多くのテンプレートが追加される予定です。
2. *ビルドシステムを選択*します – Gradle（Kotlin または Groovy DSL）、Maven、または IntelliJ IDEA。  
    Kotlin プロジェクトウィザードには、選択したプロジェクトテンプレートでサポートされているビルドシステムのみが表示されます。
3. メイン画面で直接*プロジェクト構造をプレビュー*します。

その後、プロジェクトの作成を完了するか、必要に応じて次の画面で*プロジェクトを設定*できます:

4. このプロジェクトテンプレートでサポートされている*モジュールとターゲットを追加/削除*します。
5. ターゲットの JVM バージョン、ターゲットテンプレート、テストフレームワークなど、*モジュールとターゲットの設定を構成*します。

![Kotlin プロジェクトウィザード - ターゲットの設定](multiplatform-project-2-wn.png)

将来的には、より多くの設定オプションやテンプレートを追加することで、Kotlin プロジェクトウィザードをさらに柔軟にする予定です。

新しい Kotlin プロジェクトウィザードは、以下のチュートリアルを通じて試すことができます:

* [Kotlin/JVM をベースにしたコンソールアプリケーションの作成](jvm-get-started.md)
* [React 向けの Kotlin/JS アプリケーションの作成](js-react.md)
* [Kotlin/Native アプリケーションの作成](native-get-started.md)

### コルーチンデバッガー {id="coroutine-debugger"}

多くの人がすでに非同期プログラミングに[コルーチン](coroutines-guide.md)を使用しています。
しかし、Kotlin 1.4 より前は、デバッグに関してコルーチンを扱うことは非常に困難でした。コルーチンはスレッド間を移動するため、特定のコルーチンが何をしているのかを把握したり、そのコンテキストを確認したりすることが困難でした。場合によっては、ブレークポイントを超えてステップを実行する追跡が機能しないこともありました。その結果、コルーチンを使用するコードのデバッグには、ログ出力や思考力に頼らざるを得ませんでした。

Kotlin 1.4 では、Kotlin プラグインに導入された新機能により、コルーチンのデバッグがはるかに便利になりました。

> デバッグは、`kotlinx-coroutines-core` のバージョン 1.3.8 以降で動作します。
>
{style="note"}

**Debug ツールウィンドウ**に、新しく **Coroutines** タブが追加されました。このタブでは、現在実行中のコルーチンと中断状態のコルーチンの両方に関する情報を確認できます。コルーチンは、実行されているディスパッチャごとにグループ化されます。

![コルーチンのデバッグ](coroutine-debugger-wn.png)

今後は以下のことが可能になります:
* 各コルーチンの状態を簡単に確認できます。
* 実行中および中断状態のコルーチンの両方について、ローカル変数およびキャプチャされた変数の値を確認できます。
* コルーチン内の呼び出しスタックだけでなく、コルーチン生成の完全なスタックを確認できます。このスタックには、標準のデバッグでは失われてしまうような変数の値を含むすべてのフレームが含まれます。

各コルーチンの状態とそのスタックを含む完全なレポートが必要な場合は、**Coroutines** タブ内を右クリックして **Get Coroutines Dump** をクリックします。現在、コルーチン ダンプは比較的シンプルなものですが、Kotlin の今後のバージョンでより読みやすく便利なものにする予定です。

![コルーチン ダンプ](coroutines-dump-wn.png)

コルーチンのデバッグの詳細については、[こちらのブログ投稿](https://blog.jetbrains.com/kotlin/2020/07/kotlin-1-4-rc-debugging-coroutines/)および [IntelliJ IDEA のドキュメント](https://www.jetbrains.com/help/idea/debug-kotlin-coroutines.html)を参照してください。

## 新しいコンパイラ {id="new-compiler"}

新しい Kotlin コンパイラは非常に高速になり、サポートされるすべてのプラットフォームを統合し、コンパイラ拡張機能のための API を提供します。これは長期的なプロジェクトであり、Kotlin 1.4.0 ですでにいくつかのステップを完了しています:

* [より強力になった新しい型推論アルゴリズム](#new-more-powerful-type-inference-algorithm)がデフォルトで有効になりました。 
* [新しい JVM および JS IR バックエンド](#unified-backends-and-extensibility)。安定化し次第、これらがデフォルトになります。

### より強力になった新しい型推論アルゴリズム {id="new-more-powerful-type-inference-algorithm"}

Kotlin 1.4 では、より強力になった新しい型推論アルゴリズムが採用されています。この新しいアルゴリズムは、Kotlin 1.3 でもコンパイラオプションを指定することで試すことができましたが、今回デフォルトで使用されるようになりました。新しいアルゴリズムで修正された課題の完全なリストは [YouTrack](https://youtrack.jetbrains.com/issues/KT?q=Tag:%20fixed-in-new-inference%20) で確認できます。ここでは、最も注目すべき改善点をいくつか紹介します:

* [型が自動的に推論されるケースの増加](#more-cases-where-type-is-inferred-automatically)
* [ラムダの最後の式に対するスマートキャスト](#smart-casts-for-a-lambda-s-last-expression)
* [呼び出し可能参照に対するスマートキャスト](#smart-casts-for-callable-references)
* [委任プロパティの推論の向上](#better-inference-for-delegated-properties)
* [異なる引数を持つ Java インターフェースに対する SAM 変換](#sam-conversion-for-java-interfaces-with-different-arguments)
* [Kotlin における Java SAM インターフェース](#java-sam-interfaces-in-kotlin)

#### 型が自動的に推論されるケースの増加 {id="more-cases-where-type-is-inferred-automatically"}

新しい推論アルゴリズムは、古いアルゴリズムでは明示的に型を指定する必要があった多くのケースで型を推論します。
例えば、次のコードでは、ラムダパラメータ `it` の型が `String?` であると正しく推論されます:

```kotlin
//sampleStart
val rulesMap: Map<String, (String?) -> Boolean> = mapOf(
    "weak" to { it != null },
    "medium" to { !it.isNullOrBlank() },
    "strong" to { it != null && "^[a-zA-Z0-9]+$".toRegex().matches(it) }
)
//sampleEnd

fun main() {
    println(rulesMap.getValue("weak")("abc!"))
    println(rulesMap.getValue("strong")("abc"))
    println(rulesMap.getValue("strong")("abc!"))
}
```
{kotlin-runnable="true" kotlin-min-compiler-version="1.4"}

Kotlin 1.3 では、これを動作させるために明示的なラムダパラメータを導入するか、`to` を明示的なジェネリック引数を持つ `Pair` コンストラクタに置き換える必要がありました。

#### ラムダの最後の式に対するスマートキャスト {id="smart-casts-for-a-lambda-s-last-expression"}

Kotlin 1.3 では、期待される型を指定しない限り、ラムダ内の最後の式はスマートキャストされませんでした。そのため、次の例では、Kotlin 1.3 は `result` 変数の型を `String?` と推論します:

```kotlin
val result = run {
    var str = currentValue()
    if (str == null) {
        str = "test"
    }
    str // Kotlin コンパイラはここで str が null でないことを認識しています
}
// 'result' の型は、Kotlin 1.3 では String?、Kotlin 1.4 では String になります
```

Kotlin 1.4 では、新しい推論アルゴリズムのおかげで、ラムダ内の最後の式がスマートキャストされ、この新しくより正確な型が結果のラムダ型の推論に使用されます。したがって、`result` 変数の型は `String` になります。

Kotlin 1.3 では、このようなケースを動作させるために明示的なキャスト（`!!` または `as String` などの型キャスト）を追加することがよくありましたが、これらのキャストは不要になりました。

#### 呼び出し可能参照に対するスマートキャスト {id="smart-casts-for-callable-references"}

Kotlin 1.3 では、スマートキャストされた型のメンバ参照にアクセスすることはできませんでした。Kotlin 1.4 では、これが可能になります:

```kotlin
import kotlin.reflect.KFunction

sealed class Animal
class Cat : Animal() {
    fun meow() {
        println("meow")
    }
}

class Dog : Animal() {
    fun woof() {
        println("woof")
    }
}

//sampleStart
fun perform(animal: Animal) {
    val kFunction: KFunction<*> = when (animal) {
        is Cat -> animal::meow
        is Dog -> animal::woof
    }
    kFunction.call()
}
//sampleEnd

fun main() {
    perform(Cat())
}
```
{kotlin-runnable="true" kotlin-min-compiler-version="1.4"}

`animal` 変数が特定の型 `Cat` および `Dog` にスマートキャストされた後、異なるメンバ参照 `animal::meow` および `animal::woof` を使用できます。型チェックの後、サブタイプに対応するメンバ参照にアクセスできます。

#### 委任プロパティの推論の向上 {id="better-inference-for-delegated-properties"}

`by` キーワードに続く委任式を解析する際、委任プロパティの型は考慮されていませんでした。例えば、以下のコードは以前はコンパイルできませんでしたが、コンパイラが `old` および `new` パラメータの型を `String?` として正しく推論するようになりました:

```kotlin
import kotlin.properties.Delegates

fun main() {
    var prop: String? by Delegates.observable(null) { p, old, new ->
        println("$old → $new")
    }
    prop = "abc"
    prop = "xyz"
}
```
{kotlin-runnable="true" kotlin-min-compiler-version="1.4"}

#### 異なる引数を持つ Java インターフェースに対する SAM 変換 {id="sam-conversion-for-java-interfaces-with-different-arguments"}

Kotlin は当初から Java インターフェースの SAM 変換をサポートしていましたが、サポートされていないケースが1つあり、既存の Java ライブラリを扱う際に不便なことがありました。2つの SAM インターフェースをパラメータとして取る Java メソッドを呼び出す場合、両方の引数がラムダであるか、または両方が通常のオブジェクトである必要がありました。一方の引数をラムダとして渡し、もう一方をオブジェクトとして渡すことはできませんでした。

新しいアルゴリズムはこの問題を修正し、当然期待される動作として、どのような場合でも SAM インターフェースの代わりにラムダを渡すことができるようになりました。

```java
// FILE: A.java
public class A {
    public static void foo(Runnable r1, Runnable r2) {}
}
```

```kotlin
// FILE: test.kt
fun test(r1: Runnable) {
    A.foo(r1) {}  // Kotlin 1.4 で動作します
}
```

#### Kotlin における Java SAM インターフェース {id="java-sam-interfaces-in-kotlin"}

Kotlin 1.4 では、Kotlin 内で Java SAM インターフェースを使用し、それらに対して SAM 変換を適用できます。

```kotlin
import java.lang.Runnable

fun foo(r: Runnable) {}

fun test() { 
    foo { } // OK
}
```

Kotlin 1.3 では、SAM 変換を実行するために上記の関数 `foo` を Java コードで宣言する必要がありました。

### 統合されたバックエンドと拡張性 {id="unified-backends-and-extensibility"}

Kotlin には、実行可能ファイルを生成する3つのバックエンドがあります: Kotlin/JVM、Kotlin/JS、Kotlin/Native です。Kotlin/JVM と Kotlin/JS は互いに独立して開発されたため、あまり多くのコードを共有していません。一方、Kotlin/Native は Kotlin コードの中間表現 (IR) を中心に構築された新しいインフラストラクチャに基づいています。

現在、Kotlin/JVM と Kotlin/JS を同じ IR へと移行しています。その結果、3つのバックエンドすべてが多くのロジックを共有し、統合されたパイプラインを持つようになります。これにより、ほとんどの機能、最適化、バグ修正を、すべてのプラットフォームに対して一度実装するだけで済むようになります。両方の新しい IR ベースのバックエンドは現在 [Alpha](components-stability.md) です。

共通のバックエンドインフラストラクチャは、マルチプラットフォーム向けのコンパイラ拡張機能への道も開きます。パイプラインにプラグインして、すべてのプラットフォームで自動的に動作するカスタムの処理や変換を追加できるようになります。

現在 Alpha 段階にある新しい [JVM IR](#new-jvm-ir-backend) および [JS IR](#new-js-ir-backend) バックエンドをぜひお試しいただき、フィードバックをお寄せください。

## Kotlin/JVM {id="kotlin-jvm"}

Kotlin 1.4.0 には、以下のような JVM 固有の多くの改善が含まれています:
 
* [新しい JVM IR バックエンド](#new-jvm-ir-backend)
* [インターフェースのデフォルトメソッドを生成するための新しいモード](#new-modes-for-generating-default-methods)
* [null チェック用の統一された例外タイプ](#unified-exception-type-for-null-checks)
* [JVM バイトコード内の型アノテーション](#type-annotations-in-the-jvm-bytecode)

### 新しい JVM IR バックエンド {id="new-jvm-ir-backend"}

Kotlin/JS と同様に、Kotlin/JVM も[統合 IR バックエンド](#unified-backends-and-extensibility)へと移行しており、これによりほとんどの機能やバグ修正をすべてのプラットフォームに対して一度で実装できるようになります。また、すべてのプラットフォームで動作するマルチプラットフォーム拡張機能を作成できるようになるというメリットもあります。

Kotlin 1.4.0 ではそのような拡張機能用のパブリック API はまだ提供されていませんが、新しいバックエンドを使用してすでにコンパイラプラグインを構築している [Jetpack Compose](https://developer.android.com/jetpack/compose) を含むパートナーと緊密に協力しています。

現在 Alpha 段階にある新しい Kotlin/JVM バックエンドをぜひお試しいただき、問題や機能リクエストを [イシュートラッカー](https://youtrack.jetbrains.com/issues/KT) に報告してください。これにより、コンパイラパイプラインの統合を促進し、Jetpack Compose のようなコンパイラ拡張機能をより迅速に Kotlin コミュニティに提供できるようになります。

新しい JVM IR バックエンドを有効にするには、Gradle ビルドスクリプトに追加のコンパイラオプションを指定します:

```kotlin
kotlinOptions.useIR = true
```

> [Jetpack Compose を有効にする](https://developer.android.com/jetpack/compose/setup?hl=en)と、`kotlinOptions` でコンパイラオプションを指定しなくても、新しい JVM バックエンドが自動的にオプトインされます。
>
{style="note"}

コマンドラインコンパイラを使用する場合は、コンパイラオプション `-Xuse-ir` を追加します。

> 新しい JVM IR バックエンドによってコンパイルされたコードは、新しいバックエンドを有効にしている場合にのみ使用できます。そうでない場合はエラーが発生します。
> この点を考慮し、ライブラリの作者がプロダクション環境で新しいバックエンドに切り替えることはお勧めしません。
>
{style="note"}

### インターフェースのデフォルトメソッドを生成するための新しいモード {id="new-modes-for-generating-default-methods"}

ターゲット JVM 1.8 以上向けに Kotlin コードをコンパイルする場合、Kotlin インターフェースの非抽象メソッドを Java の `default` メソッドにコンパイルすることができました。この目的のために、そのようなメソッドをマークするための `@JvmDefault` アノテーションと、このアノテーションの処理を有効にする `-Xjvm-default` コンパイラオプションを含むメカニズムが存在していました。

1.4.0 では、デフォルトメソッドを生成するための新しいモードが追加されました: `-Xjvm-default=all` は、Kotlin インターフェースの*すべての*非抽象メソッドを Java の `default` メソッドにコンパイルします。`default` なしでコンパイルされたインターフェースを使用するコードとの互換性を保つために、`all-compatibility` モードも追加されました。

Java 相互運用におけるデフォルトメソッドの詳細については、[相互運用性のドキュメント](java-to-kotlin-interop.md#default-methods-in-interfaces) および [こちらのブログ投稿](https://blog.jetbrains.com/kotlin/2020/07/kotlin-1-4-m3-generating-default-methods-in-interfaces/) を参照してください。

### null チェック用の統一された例外タイプ {id="unified-exception-type-for-null-checks"}

Kotlin 1.4.0 以降、すべてのランタイム null チェックは、`KotlinNullPointerException`、`IllegalStateException`、`IllegalArgumentException`、`TypeCastException` の代わりに `java.lang.NullPointerException` をスローするようになります。これは、`!!` 演算子、メソッドプリアンブルでのパラメータ null チェック、プラットフォーム型の式の null チェック、非 null 許容型での `as` 演算子に適用されます。
これは、`lateinit` の null チェックや、`checkNotNull` や `requireNotNull` などの明示的なライブラリ関数呼び出しには適用されません。

この変更により、Kotlin コンパイラや Android の [R8 オプティマイザ](https://developer.android.com/studio/build/shrink-code) などの各種バイトコード処理ツールによって実行できる、null チェックの最適化の可能性が向上します。

開発者の観点からは大きな変化はないことに注意してください。Kotlin コードは以前と同じエラーメッセージで例外をスローします。例外の型は変わりますが、渡される情報は同じままです。

### JVM バイトコード内の型アノテーション {id="type-annotations-in-the-jvm-bytecode"}

Kotlin は、ランタイムに Java のリフレクションで利用できるように、JVM バイトコード（ターゲットバージョン 1.8+）内に型アノテーションを生成できるようになりました。
バイトコード内に型アノテーションを出力するには、次の手順を実行します:

1. 宣言されたアノテーションに適切なアノテーションターゲット（Java の `ElementType.TYPE_USE` または Kotlin の `AnnotationTarget.TYPE`）および保持ポリシー（`AnnotationRetention.RUNTIME`）が設定されていることを確認します。
2. アノテーションクラスの宣言を JVM バイトコードターゲットバージョン 1.8+ にコンパイルします。`-jvm-target=1.8` コンパイラオプションで指定できます。
3. アノテーションを使用するコードを JVM バイトコードターゲットバージョン 1.8+ (`-jvm-target=1.8`) にコンパイルし、`-Xemit-jvm-type-annotations` コンパイラオプションを追加します。

なお、標準ライブラリはターゲットバージョン 1.6 でコンパイルされているため、現時点では標準ライブラリの型アノテーションはバイトコードに出力されません。

これまでのところ、基本的なケースのみがサポートされています:

- メソッドパラメータ、メソッドの戻り値の型、プロパティの型に対する型アノテーション。
- `Smth<@Ann Foo>`、`Array<@Ann Foo>` などの型引数の不変射影 (invariant projection)。

次の例では、`String` 型に対する `@Foo` アノテーションをバイトコードに出力し、ライブラリコードで使用することができます:

```kotlin
@Target(AnnotationTarget.TYPE)
annotation class Foo

class A {
    fun foo(): @Foo String = "OK"
}
```

## Kotlin/JS {id="kotlin-js"}

JS プラットフォームにおいて、Kotlin 1.4.0 は以下の改善を提供します:

- [新しい Gradle DSL](#new-gradle-dsl)
- [新しい JS IR バックエンド](#new-js-ir-backend)

### 新しい Gradle DSL {id="new-gradle-dsl"}

`kotlin.js` Gradle プラグインには調整された Gradle DSL が付属しており、多数の新しい設定オプションが提供され、`kotlin-multiplatform` プラグインで使用される DSL との整合性が高められています。最も大きな影響を与える変更点には、以下が含まれます:

- `binaries.executable()` による実行可能ファイルの作成の明示的な切り替え。[Kotlin/JS の実行とその環境についてはこちら](js-project-setup.md#execution-environments)をご覧ください。
- `cssSupport` を介した、Gradle 設定内からの webpack の CSS およびスタイルローダーの設定。[CSS およびスタイルローダーの使用についてはこちら](js-project-setup.md#css)をご覧ください。
- 必須のバージョン番号または [semver](https://docs.npmjs.com/about-semantic-versioning) バージョン範囲による npm 依存関係管理の改善、および `devNpm`、`optionalNpm`、`peerNpm` を使用した*開発 (development)*、*ピア (peer)*、*オプション (optional)* の npm 依存関係のサポート。[Gradle から直接 npm パッケージの依存関係を管理する方法についてはこちら](js-project-setup.md#npm-dependencies)をご覧ください。
- Kotlin の外部宣言ジェネレータである [Dukat](https://github.com/Kotlin/dukat) との連携強化。外部宣言をビルド時に生成したり、Gradle タスクを通じて手動で生成したりできるようになりました。

### 新しい JS IR バックエンド {id="new-js-ir-backend"}

現在 [Alpha](components-stability.md) の安定性となっている [Kotlin/JS 向けの IR バックエンド](js-ir-compiler.md) は、デッドコード削除による生成コードサイズの最適化や、JavaScript および TypeScript との相互運用の向上などを中心とした、Kotlin/JS ターゲット固有のいくつかの新機能を提供します。

Kotlin/JS IR バックエンドを有効にするには、`gradle.properties` でキー `kotlin.js.compiler=ir` を設定するか、Gradle ビルドスクリプトの `js` 関数に `IR` コンパイラタイプを渡します:

<!--suppress ALL -->

```groovy
kotlin {
    js(IR) { // または: LEGACY, BOTH
        // ...
    }
    binaries.executable()
}
```

新しいバックエンドの設定方法に関する詳細な情報については、[Kotlin/JS IR コンパイラのドキュメント](js-ir-compiler.md) を確認してください。

新しい [@JsExport](js-to-kotlin-interop.md#jsexport-annotation) アノテーションと **[Kotlin コードから TypeScript 定義を生成する機能](js-project-setup.md#generation-of-typescript-declaration-files-d-ts)** により、Kotlin/JS IR コンパイラバックエンドは JavaScript および TypeScript との相互運用性を向上させます。これにより、Kotlin/JS コードを既存のツールと統合しやすくなり、**ハイブリッドアプリケーション**の作成やマルチプラットフォームプロジェクトでのコード共有機能を活用しやすくなります。

[Kotlin/JS IR コンパイラバックエンドで利用可能な機能の詳細はこちら](js-ir-compiler.md)。

## Kotlin/Native {id="kotlin-native"}

1.4.0 では、Kotlin/Native に以下を含む多くの新機能と改善が導入されました: 

* [Swift および Objective-C でのサスペンド関数のサポート](#support-for-kotlin-s-suspending-functions-in-swift-and-objective-c)
* [デフォルトでの Objective-C ジェネリクスのサポート](#objective-c-generics-support-by-default)
* [Objective-C/Swift 相互運用における例外処理](#exception-handling-in-objective-c-swift-interop)
* [Apple ターゲットでデフォルトでリリース用 .dSYM を生成](#generate-release-dsyms-on-apple-targets-by-default)
* [パフォーマンスの向上](#performance-improvements)
* [CocoaPods 依存関係の簡略化された管理](#simplified-management-of-cocoapods-dependencies)

### Swift および Objective-C での Kotlin サスペンド関数のサポート {id="support-for-kotlin-s-suspending-functions-in-swift-and-objective-c"}

1.4.0 では、Swift および Objective-C におけるサスペンド関数の基本的なサポートが追加されました。Kotlin モジュールを Apple フレームワークにコンパイルすると、サスペンド関数がコールバック（Swift/Objective-C の用語では `completionHandler`）を持つ関数として利用可能になります。生成されたフレームワークのヘッダーにそのような関数が含まれている場合、Swift または Objective-C のコードからそれらを呼び出したり、オーバーライドしたりすることさえ可能です。

例えば、次のような Kotlin 関数を書いたとします:

```kotlin
suspend fun queryData(id: Int): String = ...
```

...この場合、Swift から次のように呼び出すことができます:

```swift
queryData(id: 17) { result, error in
   if let e = error {
       print("ERROR: \(e)")
   } else {
       print(result!)
   }
}
```

[Swift および Objective-C でのサスペンド関数の使用についての詳細はこちら](native-objc-interop.md)。

### デフォルトでの Objective-C ジェネリクスのサポート {id="objective-c-generics-support-by-default"}

以前のバージョンの Kotlin では、Objective-C 相互運用におけるジェネリクスのサポートは実験的なものでした。1.4.0 からは、Kotlin/Native はデフォルトで Kotlin コードからジェネリクスを持つ Apple フレームワークを生成します。場合によっては、これにより Kotlin フレームワークを呼び出す既存の Objective-C または Swift コードが壊れる可能性があります。ジェネリクスなしでフレームワークヘッダーを出力するには、`-Xno-objc-generics` コンパイラオプションを追加します。

```kotlin
kotlin {
    targets.withType<org.jetbrains.kotlin.gradle.plugin.mpp.KotlinNativeTarget> {
        binaries.all {
            freeCompilerArgs += "-Xno-objc-generics"
        }
    }
}
```

[Objective-C との相互運用性に関するドキュメント](native-objc-interop.md#generics)に記載されているすべての仕様および制限事項は、引き続き有効であることに注意してください。

### Objective-C/Swift 相互運用における例外処理 {id="exception-handling-in-objective-c-swift-interop"}

1.4.0 では、例外の変換方法に関して、Kotlin から生成される Swift API に微細な変更を加えました。Kotlin と Swift の間には、エラー処理において根本的な違いがあります。Kotlin の例外はすべて非チェック例外ですが、Swift にはチェック例外（チェックされるエラー）しかありません。したがって、Swift コードに期待される例外を認識させるには、Kotlin の関数に `@Throws` アノテーションを付与し、発生しうる例外クラスのリストを指定する必要があります。

Swift または Objective-C フレームワークにコンパイルする際、`@Throws` アノテーションを持っているか、それを継承している関数は、Objective-C では `NSError*` を生成するメソッドとして、Swift では `throws` メソッドとして表現されます。

以前は、`RuntimeException` と `Error` 以外のすべての例外が `NSError` として伝播されていました。今回の変更により、この動作が変わります: `@Throws` アノテーションのパラメータとして指定されたクラス（またはそのサブクラス）のインスタンスである例外に対してのみ `NSError` がスローされるようになりました。Swift/Objective-C に到達した他の Kotlin 例外は未処理とみなされ、プログラムが終了します。

### Apple ターゲットでデフォルトでリリース用 .dSYM を生成 {id="generate-release-dsyms-on-apple-targets-by-default"}

1.4.0 以降、Kotlin/Native コンパイラは、Darwin プラットフォームのリリースバイナリに対してデフォルトで[デバッグシンボルファイル](https://developer.apple.com/documentation/xcode/building_your_app_to_include_debugging_information) (`.dSYM`) を生成するようになります。これは、`-Xadd-light-debug=disable` コンパイラオプションで無効にできます。他のプラットフォームでは、このオプションはデフォルトで無効になっています。Gradle でこのオプションを切り替えるには、以下を使用します:

```kotlin
kotlin {
    targets.withType<org.jetbrains.kotlin.gradle.plugin.mpp.KotlinNativeTarget> {
        binaries.all {
            freeCompilerArgs += "-Xadd-light-debug={enable|disable}"
        }
    }
}
```

[クラッシュレポートのシンボル化についての詳細はこちら](native-debugging.md#debug-ios-applications)。

### パフォーマンスの向上 {id="performance-improvements"}

Kotlin/Native には、開発プロセスと実行速度の両方を高速化する数々のパフォーマンス向上が施されました。
以下はその例です:

- オブジェクト割り当ての速度を向上させるため、システムアロケータの代替として [mimalloc](https://github.com/microsoft/mimalloc) メモリアロケータが提供されるようになりました。mimalloc は、一部のベンチマークで最大2倍高速に動作します。現在、Kotlin/Native における mimalloc の使用は実験段階です。`-Xallocator=mimalloc` コンパイラオプションを使用して切り替えることができます。

- C 相互運用ライブラリのビルド方法を刷新しました。新しいツールにより、Kotlin/Native は相互運用ライブラリを以前より最大4倍の速さで生成し、成果物のサイズは以前の 25% から 30% に削減されました。

- GC の最適化により、ランタイムの全体的なパフォーマンスが向上しました。この改善は、存続期間の長いオブジェクトが多数存在するプロジェクトで特に顕著になります。`HashMap` および `HashSet` コレクションは、冗長なボクシングを回避することでより高速に動作するようになりました。

- 1.3.70 では、Kotlin/Native のコンパイルパフォーマンスを向上させるための2つの新機能（[プロジェクトの依存関係のキャッシュと、Gradle デーモンからのコンパイラの実行](https://blog.jetbrains.com/kotlin/2020/03/kotlin-1-3-70-released/#kotlin-native)）を導入しました。それ以降、多くの問題を修正し、これらの機能の全体的な安定性を向上させました。

### CocoaPods 依存関係の簡略化された管理 {id="simplified-management-of-cocoapods-dependencies"}

以前は、プロジェクトを依存関係マネージャーの CocoaPods と統合した場合、プロジェクトの iOS、macOS、watchOS、tvOS 部分のビルドは Xcode 内でのみ行うことができ、マルチプラットフォームプロジェクトの他の部分（これらは IntelliJ IDEA でビルド可能）とは分離されていました。

さらに、CocoaPods に保存されている Objective-C ライブラリ（Pod ライブラリ）への依存関係を追加するたびに、IntelliJ IDEA から Xcode に切り替え、`pod install` を呼び出して、そこで Xcode ビルドを実行する必要がありました。

今後は、コードのハイライトや補完など、IntelliJ IDEA が提供するコード編集のメリットを享受しながら、IDEA 内で直接 Pod の依存関係を管理できるようになります。また、Xcode に切り替えることなく、Gradle を使用して Kotlin プロジェクト全体をビルドすることもできます。つまり、Swift/Objective-C コードを書く必要がある場合や、シミュレータや実機でアプリケーションを実行する必要がある場合にのみ、Xcode に移動すればよくなります。

ローカルに保存されている Pod ライブラリも扱えるようになりました。

ニーズに応じて、以下の間で依存関係を追加できます:
* Kotlin プロジェクトと、CocoaPods リポジトリにリモートで保存されている、あるいはマシン上にローカルに保存されている Pod ライブラリ。
* Kotlin Pod（CocoaPods 依存関係として使用される Kotlin プロジェクト）と、1つ以上のターゲットを持つ Xcode プロジェクト。

初期設定を完了すれば、`cocoapods` に新しい依存関係を追加した際、IntelliJ IDEA でプロジェクトを再インポートするだけで済みます。新しい依存関係は自動的に追加され、追加の手順は必要ありません。

[依存関係の追加方法についてはこちら](https://kotlinlang.org/docs/multiplatform/multiplatform-cocoapods-libraries.html)。

## Kotlin Multiplatform {id="kotlin-multiplatform"}

> マルチプラットフォームプロジェクトのサポートは [Alpha](components-stability.md) です。将来的に互換性のない変更が行われ、手動での移行が必要になる可能性があります。
> [YouTrack](https://youtrack.jetbrains.com/issues/KT) でのフィードバックをお待ちしております。
>
{style="warning"}

[Kotlin Multiplatform](https://kotlinlang.org/docs/multiplatform/get-started.html) は、ネイティブプログラミングの柔軟性と利点を維持しながら、[異なるプラットフォーム](https://kotlinlang.org/docs/multiplatform/multiplatform-dsl-reference.html#targets) 間で同じコードを記述および保守する時間を削減します。私たちはマルチプラットフォーム機能と改善への投資を継続しています:

* [階層型プロジェクト構造による複数ターゲットでのコード共有](#sharing-code-in-several-targets-with-the-hierarchical-project-structure)
* [階層構造におけるネイティブライブラリの活用](#leveraging-native-libs-in-the-hierarchical-structure)
* [kotlinx の依存関係を一度だけ指定する](#specifying-dependencies-only-once)

> マルチプラットフォームプロジェクトには Gradle 6.0 以降が必要です。
>
{style="note"}

### 階層型プロジェクト構造による複数ターゲットでのコード共有 {id="sharing-code-in-several-targets-with-the-hierarchical-project-structure"}

新しい階層型プロジェクト構造のサポートにより、[マルチプラットフォームプロジェクト](https://kotlinlang.org/docs/multiplatform/multiplatform-discover-project.html) 内の [複数のプラットフォーム](https://kotlinlang.org/docs/multiplatform/multiplatform-dsl-reference.html#targets) 間でコードを共有できます。

以前は、マルチプラットフォームプロジェクトに追加されたコードは、1つのターゲットに制限され他のプラットフォームで再利用できないプラットフォーム固有のソースセットか、プロジェクト内のすべてのプラットフォーム間で共有される `commonMain` や `commonTest` などの共通ソースセットのいずれかにしか配置できませんでした。共通ソースセットでは、[プラットフォーム固有の `actual` 実装を必要とする `expect` 宣言](https://kotlinlang.org/docs/multiplatform/multiplatform-expect-actual.html) を使用することによってのみ、プラットフォーム固有の API を呼び出すことができました。

これにより、[すべてのプラットフォームでコードを共有する](https://kotlinlang.org/docs/multiplatform/multiplatform-share-on-platforms.html#share-code-on-all-platforms) ことは簡単でしたが、[一部のターゲット間だけで共有する](https://kotlinlang.org/docs/multiplatform/multiplatform-share-on-platforms.html#share-code-on-similar-platforms) こと、特に多くの共通ロジックやサードパーティ API を再利用できる可能性のある似たプラットフォーム間での共有は容易ではありませんでした。

例えば、iOS をターゲットとする一般的なマルチプラットフォームプロジェクトには、iOS ARM64 デバイス用と x64 シミュレータ用の2つの iOS 関連ターゲットがあります。これらには別々のプラットフォーム固有ソースセットがありますが、実際にはデバイス用とシミュレータ用で異なるコードが必要になることはめったになく、依存関係も非常によく似ています。そのため、iOS 固有のコードをそれらの間で共有できます。

明らかに、この構成では、iOS デバイスとシミュレータの両方に共通する API を直接呼び出すことができる Kotlin/Native コードを含む、*2つの iOS ターゲット向けの共有ソースセット*を持つことが望ましいと言えます。

![iOS ターゲット向けに共有されたコード](iosmain-hierarchy.png){width=300}

今後は、[階層型プロジェクト構造のサポート](https://kotlinlang.org/docs/multiplatform/multiplatform-share-on-platforms.html#share-code-on-similar-platforms) によりこれを行うことができます。これにより、どのターゲットがそれらを消費するかに基づいて、各ソースセットで使用可能な API と言語機能が推論および適応されます。

一般的なターゲットの組み合わせに対しては、ターゲットショートカットを使用して階層構造を作成できます。
例えば、`ios()` ショートカットを使用して、2つの iOS ターゲットと上記のような共有ソースセットを作成します:

```kotlin
kotlin {
    ios() // iOS デバイスおよびシミュレータのターゲット、iosMain および iosTest ソースセット
}
```

その他のターゲットの組み合わせについては、ソースセットを `dependsOn` 関係で接続することにより、[階層を手動で作成](https://kotlinlang.org/docs/multiplatform/multiplatform-hierarchy.html#manual-configuration) します。

![階層構造](manual-hierarchical-structure.svg)

<tabs group="build-script">
<tab title="Kotlin" group-key="kotlin">

```kotlin
kotlin{
    sourceSets {
        val desktopMain by creating {
            dependsOn(commonMain)
        }
        val linuxX64Main by getting {
            dependsOn(desktopMain)
        }
        val mingwX64Main by getting {
            dependsOn(desktopMain)
        }
        val macosX64Main by getting {
            dependsOn(desktopMain)
        }
    }
}
```

</tab>
<tab title="Groovy" group-key="groovy">

```groovy
kotlin {
    sourceSets {
        desktopMain {
            dependsOn(commonMain)
        }
        linuxX64Main {
            dependsOn(desktopMain)
        }
        mingwX64Main {
            dependsOn(desktopMain)
        }
        macosX64Main {
            dependsOn(desktopMain)
        }
    }
}

```

</tab>
</tabs>

階層型プロジェクト構造のおかげで、ライブラリもターゲットのサブセットに対して共通の API を提供できるようになります。[ライブラリでのコード共有についての詳細はこちら](https://kotlinlang.org/docs/multiplatform/multiplatform-share-on-platforms.html#share-code-in-libraries)。

### 階層構造におけるネイティブライブラリの活用 {id="leveraging-native-libs-in-the-hierarchical-structure"}

Foundation、UIKit、POSIX などのプラットフォーム依存のライブラリを、複数のネイティブターゲット間で共有されるソースセットで使用できます。これにより、プラットフォーム固有の依存関係に制限されることなく、より多くのネイティブコードを共有できるようになります。

追加の手順は必要ありません。すべてが自動的に行われます。IntelliJ IDEA は、共有コードで使用できる共通の宣言を検出するのを支援します。

[プラットフォーム依存ライブラリの使用についての詳細はこちら](https://kotlinlang.org/docs/multiplatform/multiplatform-share-on-platforms.html#connect-platform-specific-libraries)。

### 依存関係を一度だけ指定する {id="specifying-dependencies-only-once"}

今後は、同じライブラリの異なるバリアントに対する依存関係をそれが使用される共有ソースセットとプラットフォーム固有ソースセットのそれぞれで指定する代わりに、共有ソースセットで一度だけ依存関係を指定すればよくなります。

<tabs group="build-script">
<tab title="Kotlin" group-key="kotlin">

```kotlin
kotlin {
    sourceSets {
        val commonMain by getting {
            dependencies {
                implementation("org.jetbrains.kotlinx:kotlinx-coroutines-core:%coroutinesVersion%")
            }
        }
    }
}
```

</tab>
<tab title="Groovy" group-key="groovy">

```groovy
kotlin {
    sourceSets {
        commonMain {
            dependencies {
                implementation 'org.jetbrains.kotlinx:kotlinx-coroutines-core:%coroutinesVersion%'
            }
        }
    }
}
```

</tab>
</tabs>

`-common`、`-native` などのプラットフォームを指定するサフィックスを持つ kotlinx ライブラリのアーティファクト名はサポートされなくなったため、使用しないでください。代わりに、上記の例のようにライブラリの基本アーティファクト名（`kotlinx-coroutines-core`）を使用してください。

ただし、この変更は現在以下には影響しません:
* `stdlib` ライブラリ – Kotlin 1.4.0 以降、[stdlib への依存関係は自動的に追加されます](#dependency-on-the-standard-library-added-by-default)。
* `kotlin.test` ライブラリ – 引き続き `test-common` および `test-annotations-common` を使用する必要があります。これらの依存関係は後日対処される予定です。

特定のプラットフォーム専用の依存関係が必要な場合は、`-jvm` や `-js` などのサフィックスが付いた標準ライブラリおよび kotlinx ライブラリのプラットフォーム固有バリアント（例: `kotlinx-coroutines-core-jvm`）を引き続き使用できます。

[依存関係の設定についての詳細はこちら](gradle-configure-project.md#configure-dependencies)。

## Gradle プロジェクトの改善 {id="gradle-project-improvements"}

[Kotlin Multiplatform](#kotlin-multiplatform)、[Kotlin/JVM](#kotlin-jvm)、[Kotlin/Native](#kotlin-native)、[Kotlin/JS](#kotlin-js) に固有の Gradle プロジェクト機能と改善に加えて、すべての Kotlin Gradle プロジェクトに適用される変更がいくつかあります:

* [標準ライブラリへの依存関係がデフォルトで追加されるようになりました](#dependency-on-the-standard-library-added-by-default)
* [Kotlin プロジェクトには最新の Gradle バージョンが必要です](#minimum-gradle-version-for-kotlin-projects)
* [IDE における Kotlin Gradle DSL サポートの改善](#improved-gradle-kts-support-in-the-ide)

### 標準ライブラリへの依存関係がデフォルトで追加されるようになりました {id="dependency-on-the-standard-library-added-by-default"}

マルチプラットフォームを含むすべての Kotlin Gradle プロジェクトにおいて、`stdlib` ライブラリへの依存関係を明示的に宣言する必要がなくなりました。この依存関係はデフォルトで追加されます。

自動的に追加される標準ライブラリは、Kotlin Gradle プラグインと同じバージョニングを持つため、同じバージョンになります。

プラットフォーム固有のソースセットには対応するプラットフォーム固有のバリアントのライブラリが使用され、残りのソースセットには共通の標準ライブラリが追加されます。Kotlin Gradle プラグインは、Gradle ビルドスクリプトの `kotlinOptions.jvmTarget` [コンパイラオプション](gradle-compiler-options.md) に応じて、適切な JVM 標準ライブラリを選択します。

[デフォルトの動作を変更する方法についてはこちら](gradle-configure-project.md#dependency-on-the-standard-library)。

### Kotlin プロジェクトに必要な最小 Gradle バージョン {id="minimum-gradle-version-for-kotlin-projects"}

Kotlin プロジェクトで新機能を利用するには、Gradle を[最新バージョン](https://gradle.org/releases/)にアップデートしてください。マルチプラットフォームプロジェクトには Gradle 6.0 以降が必要ですが、その他の Kotlin プロジェクトは Gradle 5.4 以降で動作します。

### IDE における *.gradle.kts サポートの改善 {id="improved-gradle-kts-support-in-the-ide"}

1.4.0 では、Gradle Kotlin DSL スクリプト（`*.gradle.kts` ファイル）に対する IDE サポートの改善を継続しました。新バージョンでの改善点は以下のとおりです:

- パフォーマンス向上のための*スクリプト設定の明示的な読み込み*。以前は、ビルドスクリプトに加えた変更がバックグラウンドで自動的に読み込まれていました。パフォーマンスを向上させるため、1.4.0 ではビルドスクリプト設定の自動読み込みが無効になりました。今後は、明示的に適用した場合にのみ、IDE が変更を読み込みます。

  Gradle 6.0 より前のバージョンでは、エディタで **Load Configuration** をクリックして手動でスクリプト設定を読み込む必要があります。

  ![*.gradle.kts – Load Configuration](gradle-kts-load-config.png)

  Gradle 6.0 以降では、**Load Gradle Changes** をクリックするか、Gradle プロジェクトを再インポートすることで変更を明示的に適用できます。
 
  IntelliJ IDEA 2020.1（Gradle 6.0 以降）では、プロジェクト全体を更新することなくスクリプト設定への変更を読み込むアクションとして、**Load Script Configurations** がさらに1つ追加されました。これにかかる時間は、プロジェクト全体を再インポートするよりもはるかに短くなります。

  ![*.gradle.kts – Load Script Changes and Load Gradle Changes](gradle-kts.png)

  新しく作成したスクリプトや、新しい Kotlin プラグインを使用して初めてプロジェクトを開いた際にも、**Load Script Configurations** を実行する必要があります。
  
  Gradle 6.0 以降では、個別に読み込まれていた以前の実装とは異なり、すべてのスクリプトを一度に読み込むことができるようになりました。リクエストごとに Gradle の設定フェーズを実行する必要があるため、以前の方法は大規模な Gradle プロジェクトにとってリソースを大量に消費する可能性がありました。
  
  現在、このような一括読み込みは `build.gradle.kts` および `settings.gradle.kts` ファイルに限定されています（関連する [課題](https://github.com/gradle/gradle/issues/12640) への投票をお願いします）。
  `init.gradle.kts` や適用された[スクリプトプラグイン](https://docs.gradle.org/current/userguide/plugins.html#sec:script_plugins)のハイライトを有効にするには、従来のメカニズム（スタンドアロンスクリプトへの追加）を使用してください。それらのスクリプトの設定は、必要になった際に個別に読み込まれます。また、そのようなスクリプトの自動再読み込みを有効にすることもできます。
    
  ![*.gradle.kts – Add to standalone scripts](gradle-kts-standalone.png)
  
- *エラー報告の改善*。以前は、Gradle デーモンからのエラーは個別のログファイルでしか確認できませんでした。今後は、Gradle デーモンがエラーに関するすべての情報を直接返し、Build ツールウィンドウに表示するようになります。これにより、時間と手間を削減できます。

## 標準ライブラリ {id="standard-library"}

以下は、1.4.0におけるKotlin標準ライブラリの最も重要な変更点の一覧です：

- [共通の例外処理API](#common-exception-processing-api)
- [配列とコレクション向けの新関数](#new-functions-for-arrays-and-collections)
- [文字列操作のための関数](#functions-for-string-manipulations)
- [ビット演算](#bit-operations)
- [委任プロパティの改善](#delegated-properties-improvements)
- [KTypeからJava Typeへの変換](#converting-from-ktype-to-java-type)
- [Kotlinリフレクション用のProguard設定](#proguard-configurations-for-kotlin-reflection)
- [既存APIの改善](#improving-the-existing-api)
- [stdlibアーティファクト用のmodule-info記述子](#module-info-descriptors-for-stdlib-artifacts)
- [非推奨化](#deprecations)
- [非推奨の実験的コルーチンの除外](#exclusion-of-the-deprecated-experimental-coroutines)

### 共通の例外処理API {id="common-exception-processing-api"}

以下のAPI要素が共通ライブラリ（common library）に移行されました：

* スタックトレースを含む詳細な説明を返す `Throwable.stackTraceToString()` 拡張関数、およびこの説明を標準エラー出力に出力する `Throwable.printStackTrace()`。
* 例外を伝播させるために抑制された例外を指定できる `Throwable.addSuppressed()` 関数、および抑制されたすべての例外のリストを返す `Throwable.suppressedExceptions` プロパティ。
* 関数がプラットフォームメソッド（JVMまたはネイティブプラットフォーム）にコンパイルされる際にチェックされる例外タイプをリストする `@Throws` アノテーション。

### 配列とコレクション向けの新関数 {id="new-functions-for-arrays-and-collections"}

#### コレクション {id="collections"}

1.4.0では、標準ライブラリに**コレクション**を操作するための便利な関数が多数追加されました：

* 指定された引数のうち、すべての非null要素で構成されるセットを作成する `setOfNotNull()`。

    ```kotlin
    fun main() {
    //sampleStart
        val set = setOfNotNull(null, 1, 2, 0, null)
        println(set)
    //sampleEnd
    }
    ```
    {kotlin-runnable="true" kotlin-min-compiler-version="1.4"}

* シーケンス向けの `shuffled()`。

    ```kotlin
    fun main() {
    //sampleStart
        val numbers = (0 until 50).asSequence()
        val result = numbers.map { it * 2 }.shuffled().take(5)
        println(result.toList()) // 100未満のランダムな偶数5つ
    //sampleEnd
    }
    ```
    {kotlin-runnable="true" kotlin-min-compiler-version="1.4"}

* `onEach()` および `flatMap()` に対する `*Indexed()` の対応関数。
コレクションの要素に適用する操作に、要素のインデックスがパラメータとして渡されます。

    ```kotlin
    fun main() {
    //sampleStart
        listOf("a", "b", "c", "d").onEachIndexed {
            index, item -> println(index.toString() + ":" + item)
        }
    
       val list = listOf("hello", "kot", "lin", "world")
              val kotlin = list.flatMapIndexed { index, item ->
                  if (index in 1..2) item.toList() else emptyList() 
              }
    //sampleEnd
              println(kotlin)
    }
    ```
    {kotlin-runnable="true" kotlin-min-compiler-version="1.4"}

* `*OrNull()` の対応関数である `randomOrNull()`、`reduceOrNull()`、および `reduceIndexedOrNull()`。
これらは空のコレクションに対して `null` を返します。

    ```kotlin
    fun main() {
    //sampleStart
         val empty = emptyList<Int>()
         empty.reduceOrNull { a, b -> a + b }
         //empty.reduce { a, b -> a + b } // 例外: Empty collection can't be reduced.
    //sampleEnd
    }
    ```
    {kotlin-runnable="true" kotlin-min-compiler-version="1.4"}

* `runningFold()`、その同義語である `scan()`、および `runningReduce()` は、`fold()` や `reduce()` と同様に、指定された操作をコレクションの要素に順次適用します。違いは、これらの新しい関数が中間結果のシーケンス全体を返す点です。

    ```kotlin
    fun main() {
    //sampleStart
        val numbers = mutableListOf(0, 1, 2, 3, 4, 5)
        val runningReduceSum = numbers.runningReduce { sum, item -> sum + item }
        val runningFoldSum = numbers.runningFold(10) { sum, item -> sum + item }
    //sampleEnd
        println(runningReduceSum.toString())
        println(runningFoldSum.toString())
    }
    ```
    {kotlin-runnable="true" kotlin-min-compiler-version="1.4"}

* `sumOf()` はセレクター関数を受け取り、コレクションのすべての要素に対するその値の合計を返します。
`sumOf()` は `Int`、`Long`、`Double`、`UInt`、`ULong` 型の合計を算出できます。JVMでは、`BigInteger` および `BigDecimal` も利用可能です。

    ```kotlin
    data class OrderItem(val name: String, val price: Double, val count: Int)
    
    fun main() {
    //sampleStart
        val order = listOf<OrderItem>(
            OrderItem("Cake", price = 10.0, count = 1),
            OrderItem("Coffee", price = 2.5, count = 3),
            OrderItem("Tea", price = 1.5, count = 2))
    
        val total = order.sumOf { it.price * it.count } // Double
        val count = order.sumOf { it.count } // Int
    //sampleEnd
        println("You've ordered $count items that cost $total in total")
    }
    ```
    {kotlin-runnable="true" kotlin-min-compiler-version="1.4"}

* `min()` および `max()` 関数は、KotlinコレクションAPI全体で使用されている命名規則に準拠するため、`minOrNull()` および `maxOrNull()` に名前が変更されました。関数名の `*OrNull` サフィックスは、レシーバーコレクションが空の場合に `null` を返すことを意味します。同様に `minBy()`、`maxBy()`、`minWith()`、`maxWith()` にも、1.4では `*OrNull()` の同義語が用意されています。
* 新しい `minOf()` および `maxOf()` 拡張関数は、コレクションの要素に対する指定されたセレクター関数の最小値と最大値を返します。

    ```kotlin
    data class OrderItem(val name: String, val price: Double, val count: Int)
    
    fun main() {
    //sampleStart
        val order = listOf<OrderItem>(
            OrderItem("Cake", price = 10.0, count = 1),
            OrderItem("Coffee", price = 2.5, count = 3),
            OrderItem("Tea", price = 1.5, count = 2))
        val highestPrice = order.maxOf { it.price }
    //sampleEnd
        println("The most expensive item in the order costs $highestPrice")
    }
    ```
    {kotlin-runnable="true" kotlin-min-compiler-version="1.4"}

    また、引数として `Comparator` を受け取る `minOfWith()` および `maxOfWith()` や、これら4つすべての関数に対して空のコレクションで `null` を返す `*OrNull()` バージョンもあります。

* `flatMap` と `flatMapTo` の新しいオーバーロードにより、レシーバーの型と一致しない戻り値の型を持つ変換を使用できるようになりました。具体的には以下のとおりです：
    * `Iterable`、`Array`、および `Map` における `Sequence` への変換
    * `Sequence` における `Iterable` への変換

    ```kotlin
    fun main() {
    //sampleStart
        val list = listOf("kot", "lin")
        val lettersList = list.flatMap { it.asSequence() }
        val lettersSeq = list.asSequence().flatMap { it.toList() }    
    //sampleEnd
        println(lettersList)
        println(lettersSeq.toList())
    }
    ```
    {kotlin-runnable="true" kotlin-min-compiler-version="1.4"}

* 可変リストから要素を削除するためのショートカットである `removeFirst()` および `removeLast()`、ならびにこれらの関数の `*orNull()` 対応関数。

#### 配列 {id="arrays"}

異なるコンテナ型を操作する際の一貫したエクスペリエンスを提供するために、**配列**向けの新関数も追加されました：

* `shuffle()` は配列の要素をランダムな順序に並べ替えます。
* `onEach()` は各配列要素に対して指定されたアクションを実行し、配列自体を返します。
* `associateWith()` および `associateWithTo()` は、配列要素をキーとするマップを構築します。
* 配列のサブレンジに対する `reverse()` は、サブレンジ内の要素の順序を反転します。
* 配列のサブレンジに対する `sortDescending()` は、サブレンジ内の要素を降順にソートします。
* 配列のサブレンジに対する `sort()` および `sortWith()` が共通ライブラリで利用可能になりました。

```kotlin
fun main() {
//sampleStart
    var language = ""
    val letters = arrayOf("k", "o", "t", "l", "i", "n")
    val fileExt = letters.onEach { language += it }
       .filterNot { it in "aeuio" }.take(2)
       .joinToString(prefix = ".", separator = "")
    println(language) // "kotlin"
    println(fileExt) // ".kt"

    letters.shuffle()
    letters.reverse(0, 3)
    letters.sortDescending(2, 5)
    println(letters.contentToString()) // [k, o, t, l, i, n]
//sampleEnd
}
```
{kotlin-runnable="true" kotlin-min-compiler-version="1.4"}

さらに、`CharArray`/`ByteArray` と `String` の間の変換を行うための新しい関数が追加されました：
* `ByteArray.decodeToString()` および `String.encodeToByteArray()`
* `CharArray.concatToString()` および `String.toCharArray()`

```kotlin
fun main() {
//sampleStart
	val str = "kotlin"
    val array = str.toCharArray()
    println(array.concatToString())
//sampleEnd
}
```
{kotlin-runnable="true" kotlin-min-compiler-version="1.4"}

#### ArrayDeque {id="arraydeque"}

両端キュー（double-ended queue）の実装である `ArrayDeque` クラスも追加されました。
両端キューを使用すると、償却定数時間（amortized constant time）でキューの先頭または末尾の両方に要素を追加・削除できます。コード内でキューやスタックが必要な場合は、デフォルトで両端キューを使用できます。

```kotlin
fun main() {
    val deque = ArrayDeque(listOf(1, 2, 3))

    deque.addFirst(0)
    deque.addLast(4)
    println(deque) // [0, 1, 2, 3, 4]

    println(deque.first()) // 0
    println(deque.last()) // 4

    deque.removeFirst()
    deque.removeLast()
    println(deque) // [1, 2, 3]
}
```
{kotlin-runnable="true" kotlin-min-compiler-version="1.4"}

`ArrayDeque` の実装は内部でサイズ変更可能な配列を使用しています。内容は循環バッファである `Array` に格納され、この `Array` が満杯になった場合にのみサイズが拡張されます。

### 文字列操作のための関数 {id="functions-for-string-manipulations"}

1.4.0の標準ライブラリには、文字列操作用APIに多数の改善が含まれています：

* `StringBuilder` に便利な新しい拡張関数が追加されました：`set()`、`setRange()`、`deleteAt()`、`deleteRange()`、`appendRange()` など。

    ```kotlin
        fun main() {
        //sampleStart
            val sb = StringBuilder("Bye Kotlin 1.3.72")
            sb.deleteRange(0, 3)
            sb.insertRange(0, "Hello", 0 ,5)
            sb.set(15, '4')
            sb.setRange(17, 19, "0")
            print(sb.toString())
        //sampleEnd
        }
    ```
    {kotlin-runnable="true" kotlin-min-compiler-version="1.4"}

* `StringBuilder` の一部の既存関数が共通ライブラリで利用可能になりました。その中には `append()`、`insert()`、`substring()`、`setLength()` などが含まれます。
* 新しい関数 `Appendable.appendLine()` および `StringBuilder.appendLine()` が共通ライブラリに追加されました。これらは、これらのクラスのJVM専用であった `appendln()` 関数を置き換えるものです。

    ```kotlin
    fun main() {
    //sampleStart
        println(buildString {
            appendLine("Hello,")
            appendLine("world")
        })
    //sampleEnd
    }
    ```
    {kotlin-runnable="true" kotlin-min-compiler-version="1.4"}

### ビット演算 {id="bit-operations"}

ビット操作のための新しい関数：
* `countOneBits()` 
* `countLeadingZeroBits()`
* `countTrailingZeroBits()`
* `takeHighestOneBit()`
* `takeLowestOneBit()` 
* `rotateLeft()` および `rotateRight()`（実験的）

```kotlin
fun main() {
//sampleStart
    val number = "1010000".toInt(radix = 2)
    println(number.countOneBits())
    println(number.countTrailingZeroBits())
    println(number.takeHighestOneBit().toString(2))
//sampleEnd
}
```
{kotlin-runnable="true" kotlin-min-compiler-version="1.4"}

### 委任プロパティの改善 {id="delegated-properties-improvements"}

1.4.0では、Kotlinでの委任プロパティ（delegated properties）の使い勝手を向上させるための新機能を追加しました：
- プロパティを別のプロパティに委任できるようになりました。
- 新しいインターフェース `PropertyDelegateProvider` により、単一の宣言で委任プロバイダーを作成できるようになりました。
- `ReadWriteProperty` が `ReadOnlyProperty` を拡張するようになり、読み取り専用プロパティに対して両方を使用できるようになりました。

新しいAPIの他にも、生成されるバイトコードのサイズを削減するいくつかの最適化を行いました。これらの最適化については、[こちらのブログ投稿](https://blog.jetbrains.com/kotlin/2019/12/what-to-expect-in-kotlin-1-4-and-beyond/#delegated-properties)で説明されています。

[委任プロパティの詳細はこちら](delegated-properties.md)。

### KTypeからJava Typeへの変換 {id="converting-from-ktype-to-java-type"}

stdlibの新しい拡張プロパティ `KType.javaType`（現在は実験的）により、`kotlin-reflect` の依存関係全体を使用することなく、Kotlinの型から `java.lang.reflect.Type` を取得できるようになりました。

```kotlin
import kotlin.reflect.javaType
import kotlin.reflect.typeOf

@OptIn(ExperimentalStdlibApi::class)
inline fun <reified T> accessReifiedTypeArg() {
   val kType = typeOf<T>()
   println("Kotlin type: $kType")
   println("Java type: ${kType.javaType}")
}

@OptIn(ExperimentalStdlibApi::class)
fun main() {
   accessReifiedTypeArg<String>()
   // Kotlin type: kotlin.String
   // Java type: class java.lang.String
  
   accessReifiedTypeArg<List<String>>()
   // Kotlin type: kotlin.collections.List<kotlin.String>
   // Java type: java.util.List<java.lang.String>
}
```
{kotlin-runnable="true" kotlin-min-compiler-version="1.4"}

### Kotlinリフレクション用のProguard設定 {id="proguard-configurations-for-kotlin-reflection"}

1.4.0以降、Kotlin Reflection用のProguard/R8設定を `kotlin-reflect.jar` 内に組み込みました。これにより、R8またはProguardを使用するほとんどのAndroidプロジェクトにおいて、追加の設定を行うことなくkotlin-reflectを使用できるようになります。kotlin-reflect内部用のProguardルールをコピー＆ペーストする必要はもうありません。ただし、リフレクションの対象となるすべてのAPIを明示的に指定する必要は引き続きありますのでご注意ください。

### 既存APIの改善 {id="improving-the-existing-api"}

* いくつかの関数がnullレシーバーに対して動作するようになりました。例：
    * 文字列に対する `toBoolean()`
    * 配列に対する `contentEquals()`、`contentHashcode()`、`contentToString()`

* `Double` および `Float` 内の `NaN`、`NEGATIVE_INFINITY`、`POSITIVE_INFINITY` が `const` として定義され、アノテーション引数として使用できるようになりました。

* `Double` および `Float` の新しい定数 `SIZE_BITS` と `SIZE_BYTES` には、その型のインスタンスをバイナリ形式で表現するために使用されるビット数とバイト数が含まれています。

* `maxOf()` および `minOf()` トップレベル関数が可変長引数（`vararg`）を受け入れられるようになりました。

### stdlibアーティファクト用のmodule-info記述子 {id="module-info-descriptors-for-stdlib-artifacts"}

Kotlin 1.4.0では、デフォルトの標準ライブラリのアーティファクトに `module-info.java` モジュール情報が追加されました。これにより、アプリに必要なプラットフォームモジュールのみを含むカスタムJavaランタイムイメージを生成する [jlinkツール](https://docs.oracle.com/en/java/javase/11/tools/jlink.html) でそれらを使用できるようになります。
これまでもKotlin標準ライブラリのアーティファクトでjlinkを使用することは可能でしたが、それには「modular」分類子（classifier）が付いた別のアーティファクトを使用する必要があり、セットアップ全体が簡単ではありませんでした。  
Androidでは、module-infoを含むjarファイルを正しく処理できるAndroid Gradleプラグインのバージョン3.2以降を使用していることを確認してください。

### 非推奨化 {id="deprecations"}

#### DoubleおよびFloatのtoShort()とtoByte() {id="toshort-and-tobyte-of-double-and-float"}

値の範囲が狭く変数サイズが小さいため予期しない結果につながる可能性があったことから、`Double` および `Float` の `toShort()` と `toByte()` 関数を非推奨としました。

浮動小数点数を `Byte` または `Short` に変換するには、2ステップの変換を使用してください。まず `Int` に変換し、その後ターゲットの型に再度変換します。

#### 浮動小数点配列におけるcontains()、indexOf()、およびlastIndexOf() {id="contains-indexof-and-lastindexof-on-floating-point-arrays"}

`FloatArray` および `DoubleArray` の `contains()`、`indexOf()`、および `lastIndexOf()` 拡張関数を非推奨としました。これらが使用している [IEEE 754](https://en.wikipedia.org/wiki/IEEE_754) 標準の等価性（equality）は、一部のエッジケースで全順序の等価性と矛盾するためです。詳細については、[こちらのイシュー](https://youtrack.jetbrains.com/issue/KT-28753) を参照してください。

#### min()およびmax()コレクション関数 {id="min-and-max-collection-functions"}

コレクションの `min()` および `max()` 関数は、空のコレクションに対して `null` を返すという動作をより適切に反映した `minOrNull()` および `maxOrNull()` を推奨とし、非推奨としました。
詳細については、[こちらのイシュー](https://youtrack.jetbrains.com/issue/KT-38854) を参照してください。

### 非推奨の実験的コルーチンの除外 {id="exclusion-of-the-deprecated-experimental-coroutines"}
 
`kotlin.coroutines.experimental` APIは、1.3.0でkotlin.coroutinesを推奨として非推奨になりました。1.4.0では、標準ライブラリから削除することで `kotlin.coroutines.experimental` の非推奨化サイクルを完了します。JVM上で引き続きこれを使用する方のために、すべての実験的コルーチンAPIを含む互換性アーティファクト `kotlin-coroutines-experimental-compat.jar` を提供しています。これはMavenに公開されており、標準ライブラリとともにKotlinの配布物にも含まれています。

## 安定版のJSONシリアライズ {id="stable-json-serialization"}

Kotlin 1.4.0に伴い、[kotlinx.serialization](https://github.com/Kotlin/kotlinx.serialization) の最初の安定バージョンである 1.0.0-RC をリリースします。これにより、`kotlinx-serialization-core`（旧称 `kotlinx-serialization-runtime`）のJSONシリアライズAPIが安定版となったことをお知らせします。他のシリアライズ形式向けのライブラリや、コアライブラリの一部の高度な機能は引き続き実験的のままとなります。

JSONシリアライズのAPIを大幅に刷新し、より一貫性があり使いやすいものにしました。今後は、後方互換性を保ちながらJSONシリアライズAPIの開発を継続していきます。
ただし、以前のバージョンを使用していた場合は、1.0.0-RCに移行する際にコードの一部を書き直す必要があります。
移行を支援するために、`kotlinx.serialization` の完全なドキュメントセットである **[Kotlin Serialization Guide](https://github.com/Kotlin/kotlinx.serialization/blob/master/docs/serialization-guide.md)** も提供しています。最も重要な機能を使用するプロセスを順を追って説明し、発生する可能性のある問題への対処をサポートします。

>**注意**: `kotlinx-serialization` 1.0.0-RC は Kotlinコンパイラ 1.4 でのみ動作します。それより前のコンパイラバージョンとは互換性がありません。
>
{style="note"}

## スクリプティングとREPL {id="scripting-and-repl"}

1.4.0では、Kotlinでのスクリプティングにおいて、他のアップデートに加えて機能面およびパフォーマンス面での多くの改善が行われています。
主な変更点は以下のとおりです：

- [新しい依存関係解決API](#new-dependencies-resolution-api)
- [新しいREPL API](#new-repl-api)
- [コンパイル済みスクリプトキャッシュ](#compiled-scripts-cache)
- [アーティファクト名の変更](#artifacts-renaming)

Kotlinでのスクリプティングに親しんでいただけるよう、[サンプルのプロジェクト](https://github.com/Kotlin/kotlin-script-examples) を用意しました。
これには、標準スクリプト（`*.main.kts`）の例や、Kotlin Scripting APIおよびカスタムスクリプト定義の使用例が含まれています。ぜひ試してみて、[課題トラッカー](https://youtrack.jetbrains.com/issues/KT) からフィードバックをお寄せください。

### 新しい依存関係解決API {id="new-dependencies-resolution-api"}

1.4.0では、外部の依存関係（Mavenアーティファクトなど）を解決するための新しいAPIとその実装を導入しました。このAPIは、新しいアーティファクト `kotlin-scripting-dependencies` および `kotlin-scripting-dependencies-maven` で公開されています。
従来の `kotlin-script-util` ライブラリにあった依存関係解決機能は非推奨となりました。

### 新しいREPL API {id="new-repl-api"}

新しい実験的なREPL APIがKotlin Scripting APIの一部となりました。公開されているアーティファクト内にもいくつかの実装があり、コード補完などの高度な機能を備えているものもあります。このAPIは [Kotlin Jupyterカーネル](https://blog.jetbrains.com/kotlin/2020/05/kotlin-kernel-for-jupyter-notebook-v0-8/) で使用されており、独自のカスタムシェルやREPLで試すことができます。

### コンパイル済みスクリプトキャッシュ {id="compiled-scripts-cache"}

Kotlin Scripting APIでコンパイル済みスクリプトキャッシュを実装できるようになり、変更されていないスクリプトの次回以降の実行が大幅に高速化されました。デフォルトの高度なスクリプト実装である `kotlin-main-kts` には、すでに独自のキャッシュが備わっています。

### アーティファクト名の変更 {id="artifacts-renaming"}

アーティファクト名に関する混乱を避けるため、`kotlin-scripting-jsr223-embeddable` と `kotlin-scripting-jvm-host-embeddable` を単に `kotlin-scripting-jsr223` と `kotlin-scripting-jvm-host` に名前を変更しました。これらのアーティファクトは、競合を回避するために同梱されているサードパーティ製ライブラリをshade（再配置）した `kotlin-compiler-embeddable` アーティファクトに依存しています。この名称変更により、一般的に安全である `kotlin-compiler-embeddable` の使用をスクリプティング用アーティファクトのデフォルトとします。
何らかの理由でshadeされていない `kotlin-compiler` に依存するアーティファクトが必要な場合は、`kotlin-scripting-jsr223-unshaded` のように `-unshaded` サフィックスの付いたアーティファクトバージョンを使用してください。なお、この名前変更は直接使用されることを想定したスクリプティングアーティファクトにのみ影響し、他のアーティファクトの名前は変更されません。

## Kotlin 1.4.0への移行 {id="migrating-to-kotlin-1-4-0"}

Kotlinプラグインの移行ツールを使用すると、以前のバージョンのKotlinから1.4.0へプロジェクトを簡単に移行できます。

Kotlinのバージョンを `1.4.0` に変更し、GradleまたはMavenプロジェクトを再インポートするだけです。その後、IDEから移行についての確認が表示されます。

同意すると、移行コードインスペクションが実行され、コードがチェックされて、1.4.0で動作しないものや推奨されないものに対する修正が提案されます。

![移行の実行](run-migration-wn.png){width=300}

コードインスペクションにはさまざまな[重大度レベル](https://www.jetbrains.com/help/idea/configuring-inspection-severities.html)が設定されており、どの提案を受け入れ、どれを無視するかを判断するのに役立ちます。

![移行インスペクション](migration-inspection-wn.png)

Kotlin 1.4.0は機能リリースであるため、言語に非互換の変更がもたらされる可能性があります。そのような変更の詳細なリストについては、**[Kotlin 1.4 互換性ガイド](compatibility-guide-14.md)** を参照してください。