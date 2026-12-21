[//]: # (title: 競技プログラミングのためのKotlin)

このチュートリアルは、これまでKotlinを使ったことがない競技プログラマーと、これまで競技プログラミングのイベントに参加したことがないKotlin開発者の双方を対象として設計されています。
前提として、相応のプログラミングスキルを持っていることを想定しています。

[競技プログラミング](https://en.wikipedia.org/wiki/Competitive_programming)（Competitive programming）は、厳密な制約の下で正確に定義されたアルゴリズムの課題を解くプログラムを作成する頭脳スポーツです。問題の難易度は、一般的なソフトウェア開発者なら誰でも解くことができ、わずかなコードで正解が得られる単純なものから、特別なアルゴリズムやデータ構造の知識、そして多くの練習を必要とする複雑なものまで多岐にわたります。Kotlinは競技プログラミング向けに特別に設計された言語ではありませんが、結果としてこの分野に非常によく適合しています。静的型付け言語のツールやパフォーマンスを備えつつ、コードの記述や読解に必要な典型的なボイラープレート（定型文）の量を、動的型付けスクリプト言語と同等のレベルまで削減できます。

IntelliJ IDEAでKotlinプロジェクトを作成する方法の詳細については、[コンソールアプリケーションの作成](jvm-get-started.md)チュートリアルを参照してください。競技プログラミングでは通常、1つのプロジェクトを作成し、各問題の解答を単一のソースファイルに記述します。

## 単純な例: Reachable Numbers問題 {id="simple-example-reachable-numbers-problem"}

具体的な例を見てみましょう。

[Codeforces](https://codeforces.com/) Round 555は4月26日にDivision 3向けに開催されました。これは、開発者なら誰でも挑戦できるレベルの問題が出題されたことを意味します。[こちらのリンク](https://codeforces.com/contest/1157)から問題を確認できます。
このセットの中で最も単純な問題は、[Problem A: Reachable Numbers](https://codeforces.com/contest/1157/problem/A)です。
これは、問題文に記述されている単純なアルゴリズムを実装することを求めています。

まずは任意の名前でKotlinのソースファイルを作成して解答を始めましょう。`A.kt`などで十分です。
最初に、問題文で次のように規定されている関数を実装する必要があります。

関数 f(x) を次のように定義します。x に 1 を加え、その後、結果として得られた数値の末尾に 0 が 1 つ以上ある限り、その 0 を取り除きます。

Kotlinは実用的で柔軟な（unopinionated）言語であり、開発者にどちらかのスタイルを強制することなく、命令型プログラミングスタイルと関数型プログラミングスタイルの両方をサポートしています。[末尾再帰](functions.md#tail-recursive-functions)（tail recursion）などのKotlinの機能を使用して、関数型スタイルで関数 `f` を実装できます。

```kotlin
tailrec fun removeZeroes(x: Int): Int =
    if (x % 10 == 0) removeZeroes(x / 10) else x

fun f(x: Int) = removeZeroes(x + 1)
```

あるいは、伝統的な[whileループ](control-flow.md)と、Kotlinで[var](basic-syntax.md#variables)と表記されるミュータブル（可変）な変数を使用して、関数 `f` の命令型の実装を作成することもできます。

```kotlin
fun f(x: Int): Int {
    var cur = x + 1
    while (cur % 10 == 0) cur /= 10
    return cur
}
```

Kotlinでは型推論が広く使われているため、多くの場所で型を省略できますが、すべての宣言にはコンパイル時に認識される明確な静的型が依然として存在します。

あとは、入力を読み取り、問題文で求められているアルゴリズムの残りの部分（標準入力で与えられる初期値 `n` に対し、関数 `f` を繰り返し適用することで生成される異なる整数の個数を計算する処理）を実装するmain関数を作成するだけです。

デフォルトでは、KotlinはJVM上で動作し、サイズが動的な配列（`ArrayList`）、ハッシュベースのマップやセット（`HashMap`/`HashSet`）、ツリーベースの順序付きマップやセット（`TreeMap`/`TreeSet`）といった汎用コレクションやデータ構造を含む、豊富で効率的なコレクションライブラリへの直接アクセスを提供します。
整数のハッシュセット（hash-set）を使用して関数 `f` の適用中にすでに到達した値を追跡することで、この問題の解答の単純な命令型バージョンを以下のように記述できます。

<tabs group="kotlin-versions">
<tab title="Kotlin 1.6.0以降" group-key="kotlin-1-6">

```kotlin
fun main() {
    var n = readln().toInt() // 入力から整数を読み取る
    val reached = HashSet<Int>() // ミュータブルなハッシュセット
    while (reached.add(n)) n = f(n) // 関数 f を反復適用
    println(reached.size) // 答えを出力
}
```

競技プログラミングでは、入力の形式が不正な場合を処理する必要はありません。競技プログラミングの入力形式は常に厳密に規定されており、実際の入力が問題文の入力仕様から逸脱することはありません。そのため、Kotlinの[`readln()`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.io/readln.html)関数を使用できます。この関数は入力文字列が存在することをアサートし、存在しない場合は例外をスローします。同様に、[`String.toInt()`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.text/to-int.html)関数も入力文字列が整数でない場合は例外をスローします。

</tab>
<tab title="以前のバージョン" group-key="kotlin-1-5">

```kotlin
fun main() {
    var n = readLine()!!.toInt() // 入力から整数を読み取る
    val reached = HashSet<Int>() // ミュータブルなハッシュセット
    while (reached.add(n)) n = f(n) // 関数 f を反復適用
    println(reached.size) // 答えを出力
}
```

[readLine()](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.io/read-line.html)関数呼び出しの後にKotlinの[Nullアサーション演算子](null-safety.md#not-null-assertion-operator)（null-assertion operator）`!!` が使用されていることに注意してください。
Kotlinの `readLine()` 関数は[null許容型](null-safety.md#nullable-types-and-non-nullable-types)である `String?` を返すように定義されており、入力の終端では `null` を返すため、開発者に入力がない場合の明示的な処理を強制します。

競技プログラミングでは、入力の形式が不正な場合を処理する必要はありません。
競技プログラミングの入力形式は常に厳密に規定されており、実際の入力が問題文の入力仕様から逸脱することはありません。Nullアサーション演算子 `!!` が本質的に行うのはこれであり、入力文字列が存在することをアサートし、存在しない場合は例外をスローします。[String.toInt()](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.text/to-int.html)も同様です。

</tab>
</tabs>

すべてのオンライン競技プログラミングイベントでは事前作成されたコードの使用が許可されているため、競技プログラミング向けのユーティリティ関数のライブラリを独自に定義して、実際の解答コードの読み書きをある程度容易にすることができます。その後、このコードを解答のテンプレートとして使用します。例えば、競技プログラミングでの入力読み取り用に、以下のようなヘルパー関数を定義できます。

<tabs group="kotlin-versions">
<tab title="Kotlin 1.6.0以降" group-key="kotlin-1-6">

```kotlin
private fun readStr() = readln() // 文字列（1行）
private fun readInt() = readStr().toInt() // 単一のInt
// 解答で使用する他の型についても同様
```

</tab>
<tab title="以前のバージョン" group-key="kotlin-1-5">

```kotlin
private fun readStr() = readLine()!! // 文字列（1行）
private fun readInt() = readStr().toInt() // 単一のInt
// 解答で使用する他の型についても同様
```

</tab>
</tabs>

ここで `private` [可視性修飾子](visibility-modifiers.md)が使用されていることに注目してください。
競技プログラミングにおいて可視性修飾子の概念自体はまったく関係ありませんが、これを使用することで、同じパッケージ内でpublic宣言が重複してエラーになることなく、同一のテンプレートに基づく複数の解答ファイルを配置できるようになります。

## 関数型演算子の例: Long Number問題 {id="functional-operators-example-long-number-problem"}

より複雑な問題では、コレクションに対するKotlinの豊富な関数型操作のライブラリが、ボイラープレートを最小限に抑え、上から下へ、左から右へと流れるような直線的なデータ変換パイプラインへとコードを整えるのに役立ちます。例えば、[Problem B: Long Number](https://codeforces.com/contest/1157/problem/B)問題は単純な貪欲法（greedy algorithm）を実装する問題であり、このスタイルを使用すれば、ミュータブルな変数を1つも使わずに記述できます。

<tabs group="kotlin-versions">
<tab title="Kotlin 1.6.0以降" group-key="kotlin-1-6">

```kotlin
fun main() {
    // 入力を読み取る
    val n = readln().toInt()
    val s = readln()
    val fl = readln().split(" ").map { it.toInt() }
    // ローカル関数 f を定義
    fun f(c: Char) = '0' + fl[c - '1']
    // 貪欲法で最初と最後のインデックスを検索
    val i = s.indexOfFirst { c -> f(c) > c }
        .takeIf { it >= 0 } ?: s.length
    val j = s.withIndex().indexOfFirst { (j, c) -> j > i && f(c) < c }
        .takeIf { it >= 0 } ?: s.length
    // 答えを組み立てて出力
    val ans =
        s.substring(0, i) +
        s.substring(i, j).map { c -> f(c) }.joinToString("") +
        s.substring(j)
    println(ans)
}
```

</tab>
<tab title="以前のバージョン" group-key="kotlin-1-5">

```kotlin
fun main() {
    // 入力を読み取る
    val n = readLine()!!.toInt()
    val s = readLine()!!
    val fl = readLine()!!.split(" ").map { it.toInt() }
    // ローカル関数 f を定義
    fun f(c: Char) = '0' + fl[c - '1']
    // 貪欲法で最初と最後のインデックスを検索
    val i = s.indexOfFirst { c -> f(c) > c }
        .takeIf { it >= 0 } ?: s.length
    val j = s.withIndex().indexOfFirst { (j, c) -> j > i && f(c) < c }
        .takeIf { it >= 0 } ?: s.length
    // 答えを組み立てて出力
    val ans =
        s.substring(0, i) +
        s.substring(i, j).map { c -> f(c) }.joinToString("") + 
        s.substring(j)
    println(ans)
}
```

</tab>
</tabs>

この凝縮されたコードでは、コレクションの変換に加えて、ローカル関数や[Elvis演算子](null-safety.md#elvis-operator)（elvis operator）`?:` といったKotlinの便利な機能を見ることができます。これらによって、「正の値であればその値を採用し、そうでなければlengthを使用する」といった[イディオム](idioms.md)を、`.takeIf { it >= 0 } ?: s.length` のような簡潔で読みやすい式で表現できます。もちろん、Kotlinではミュータブルな変数を追加して作成し、同じコードを命令型スタイルで表現してもまったく問題ありません。

このような競技プログラミングの課題で入力の読み取りをより簡潔にするために、以下のような入力読み取りヘルパー関数のリストを用意しておくことができます。

<tabs group="kotlin-versions">
<tab title="Kotlin 1.6.0以降" group-key="kotlin-1-6">

```kotlin
private fun readStr() = readln() // 文字列（1行）
private fun readInt() = readStr().toInt() // 単一のInt
private fun readStrings() = readStr().split(" ") // 文字列のリスト
private fun readInts() = readStrings().map { it.toInt() } // Intのリスト
```

</tab>
<tab title="以前のバージョン" group-key="kotlin-1-5">

```kotlin
private fun readStr() = readLine()!! // 文字列（1行）
private fun readInt() = readStr().toInt() // 単一のInt
private fun readStrings() = readStr().split(" ") // 文字列のリスト
private fun readInts() = readStrings().map { it.toInt() } // Intのリスト
```

</tab>
</tabs>

これらのヘルパーを使用することで、問題文の入力仕様を1行ずつ忠実にたどるような、よりシンプルな入力読み取りコードになります。

```kotlin
// 入力を読み取る
val n = readInt()
val s = readStr()
val fl = readInts()
```

なお、競技プログラミングでは一度書いたコードをその後メンテナンスすることはないため、一般的な業務プログラミングの慣習よりも短い変数名をつけるのが通例です。ただし、これらの名前も通常は記憶しやすい（mnemonicな）名前が使われます。例えば、配列には `a`、インデックスには `i` や `j` など、テーブルの行番号と列番号には `r` と `c`、座標には `x` と `y` などです。入力データについては、問題文で与えられているのと同じ名前を維持するほうが容易です。しかし、より複雑な問題ではコード量が多くなるため、説明的で長めの変数名や関数名を使用することになります。

## その他のヒントとコツ {id="more-tips-and-tricks"}

競技プログラミングの問題では、しばしば次のような入力があります。

入力の最初の行には、2つの整数 `n` と `k` が含まれる

Kotlinでは、整数のリストからの[分割宣言](destructuring-declarations.md)（destructuring declaration）を使用して、この行を次のような文で簡潔にパースできます。

```kotlin
val (n, k) = readInts()
```

構造化の度合いが低い入力形式をパースするために、JVMの `java.util.Scanner` クラスを使いたくなるかもしれません。KotlinはJVMライブラリとうまく相互運用できるように設計されているため、Kotlin内でもそれらを非常に自然に使用できます。しかし、`java.util.Scanner` は非常に低速である点に注意してください。実際、非常に遅いため、10<sup>5</sup>個以上の整数をパースしようとすると、Kotlinの単純な `split(" ").map { it.toInt() }` であれば問題なく処理できるような一般的な2秒の時間制限に間に合わない可能性があります。

Kotlinでの出力の記述は、通常、[println(...)](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.io/println.html) の呼び出しやKotlinの[文字列テンプレート](strings.md#string-templates)を使用して簡単に行うことができます。ただし、出力が10<sup>5</sup>行程度以上になる場合は注意が必要です。Kotlinの出力は各行の後に自動的にフラッシュされるため、これほど多くの `println` を呼び出すと処理が遅くなりすぎます。
配列やリストから多数の行を出力するより高速な方法は、次のように区切り文字に `"\n"` を指定して[joinToString()](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.collections/join-to-string.html)関数を使用することです。

```kotlin
println(a.joinToString("\n")) // 配列/リストの各要素を改行区切りで出力
```

## Kotlinを学ぶ {id="learning-kotlin"}

Kotlinは、特にすでにJavaを知っている人にとっては習得しやすい言語です。
ソフトウェア開発者向けのKotlinの基本構文に関する簡単な導入は、本サイトの[基本構文](basic-syntax.md)をはじめとするリファレンスセクションで直接確認できます。

IDEAには[JavaからKotlinへのコンバーター](https://www.jetbrains.com/help/idea/converting-a-java-file-to-kotlin-file.html)が組み込まれています。
Javaに慣れ親しんでいる人は、対応するKotlinの構文構造を学ぶためにこれを利用できますが、完璧ではないため、やはりKotlin自体に親しみ、[Kotlinイディオム](idioms.md)を学ぶ価値があります。

Kotlinの構文とKotlin標準ライブラリのAPIを学ぶための素晴らしいリソースとして、[Kotlin Koans](koans.md)があります。