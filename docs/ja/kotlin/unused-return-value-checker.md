[//]: # (title: 未使用の戻り値チェッカー)

未使用の戻り値チェッカー（unused return value checker）は、_無視された結果（ignored results）_ を検出します。
無視された結果とは、`Unit`、`Nothing`、または `Nothing?` 以外を生成する式から返される値のうち、以下のいずれにも該当しないものです。

* 変数またはプロパティに格納されている。
* 返される（return）か、スローされる（throw）。
* 別の関数の引数として渡されている。
* 呼び出しまたは安全呼び出し（safe call）でレシーバーとして使用されている。
* `if`、`when`、`while` などの条件内でチェックされている。
* ラムダの最後の文として使用されている。

このチェッカーは、`++` や `--` などのインクリメント演算や、右辺が現在の関数を終了するようなブール値のショートカット（例: `condition || return`）に対しては、無視された結果を報告しません。

未使用の戻り値チェッカーを使用すると、関数呼び出しが意味のある結果を生成しているにもかかわらず、その結果が暗黙のうちに破棄されているようなバグを検出できます。
これにより、予期しない動作を防ぎ、そのような問題の追跡を容易にします。

文字列が作成されたものの使用されないため、チェッカーがそれを無視された結果として報告する例を以下に示します。

```kotlin
fun formatGreeting(name: String): String {
    if (name.isBlank()) return "Hello, anonymous user!"
    if (!name.contains(' ')) {
        // チェッカーはこの結果が無視されているという警告を報告します:
        // "Unused return value of 'plus'."
        "Hello, " + name.replaceFirstChar(Char::titlecase) + "!"
    }
    val [first, last] = name.split(' ')
    return "Hello, $first! Or should I call you Dr. $last?"
}
```

> 未使用の戻り値チェッカーの詳細については、関連する [KEEP プロポーザル](https://github.com/Kotlin/KEEP/blob/main/proposals/KEEP-0412-unused-return-value-checker.md)を参照してください。
>
{style="note"}

## 未使用の戻り値チェッカーの設定 {id="configure-the-unused-return-value-checker"}

コンパイラが無視された結果をどのように報告するかを制御するために、以下のいずれかのモードを選択できます。

* `check`: チェッカーを有効にし、[マークされた関数](#mark-functions-to-check-ignored-results)からの無視された結果に対して警告を報告します（デフォルト）。
* `full`: チェッカーを有効にし、プロジェクト内のすべての関数を[マーク済み](#mark-functions-to-check-ignored-results)として扱い、無視された結果に対して警告を報告します。
* `disable`: 未使用の戻り値チェッカーを無効にします。

> マークされたすべての関数はその設定が伝播されるため、あなたのコードを依存関係として使用するプロジェクトでチェッカーが有効になっている場合、無視された結果が報告されます。
> 
{style="note"}

別のモードを使用するには、ビルド設定ファイルで設定します。

<tabs group="build-system">
<tab id="kotlin" title="Gradle">

`returnValueCheckerMode` Gradle DSL プロパティは、チェッカーがメインのソースセットに対して使用するモードを制御します。

`returnValueCheckerModeForTests` プロパティを使用すると、メイン以外のソースセットに対してチェッカーを個別に設定できます。
例えば、大規模なプロジェクトに導入する際、テストに対してはチェッカーを無効にすることができます。

```kotlin
// build.gradle.kts
import org.jetbrains.kotlin.gradle.ExperimentalKotlinGradlePluginApi
import org.jetbrains.kotlin.gradle.dsl.ReturnValueCheckerMode

@OptIn(ExperimentalKotlinGradlePluginApi::class)
kotlin {
    // メインのソースセットに full モードを使用
    returnValueCheckerMode = ReturnValueCheckerMode.Full
    
    // メイン以外のソースセットでチェッカーを無効化
    returnValueCheckerModeForTests = ReturnValueCheckerMode.Disabled
}
```

`returnValueCheckerModeForTests` プロパティを設定しない場合、`returnValueCheckerMode` プロパティの値が使用されます。

</tab>

<tab id="maven" title="Maven">

Maven プロジェクトの場合は、`pom.xml` ファイルに `-Xreturn-value-checker` コンパイラオプションを追加します。

```xml
<!-- pom.xml -->
<plugin>
    <groupId>org.jetbrains.kotlin</groupId>
    ..
    <configuration>
        <args>
            <arg>-Xreturn-value-checker=full</arg>
        </args>
    </configuration>
</plugin>
```

</tab>
</tabs>

## 無視された結果をチェックする関数をマークする {id="mark-functions-to-check-ignored-results"}

デフォルトの `check` モードでは、チェッカーはマークされた関数からのみ無視された結果を報告します。これには Kotlin 標準ライブラリのほとんどの関数が含まれます。

> ラムダ呼び出しは標準ライブラリの無視できない `invoke()` 演算子を使用しているため、チェッカーはラムダ呼び出しからの無視された結果も報告します。
>
{style="note"}

独自のコードをマークするには、[`@MustUseReturnValues`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin/-must-use-return-values/) アノテーションを使用します。
チェッカーの対象にしたいスコープに応じて、ファイルまたはクラスに適用できます。

例えば、ファイル全体をマークできます。

```kotlin
// このファイル内のすべての関数とクラスをマークし、チェッカーが未使用の戻り値を報告するようにします
@file:MustUseReturnValues

package my.project

fun someFunction(): String
```

または特定のクラスをマークします。

```kotlin
// このクラス内のすべての関数をマークし、チェッカーが未使用の戻り値を報告するようにします
@MustUseReturnValues
class Greeter {
    fun greet(name: String): String = "Hello, $name"
}

fun someFunction(): Int = ...
```

> `full` モードでは、コードに `@MustUseReturnValues` アノテーションを付与する必要はありません。
>
{style="note"}

## 無視された結果の報告を抑制する {id="suppress-reports-for-ignored-results"}

[`@IgnorableReturnValue`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin/-ignorable-return-value/) アノテーションを付与することで、特定の関数の報告を抑制できます。
`MutableList.add` のように、結果を無視することが一般的で期待されている関数にアノテーションを付与します。

```kotlin
@IgnorableReturnValue
fun <T> MutableList<T>.addAndIgnoreResult(element: T): Boolean {
    return add(element)
}
```

関数自体にアノテーションを付けずに警告を抑制することもできます。
これを行うには、アンダースコア構文（`_`）を使用して、特殊な名前なし変数に結果を代入します。

```kotlin
// 無視できない関数
fun computeValue(): Int = 42

fun main() {

    // 警告を報告: 結果が無視されている
    computeValue()

    // 特殊な未使用の変数を使用して、この呼び出し箇所でのみ警告を抑制する
    val _ = computeValue()
}
```

### 関数のオーバーライドにおける無視された結果 {id="ignored-results-in-function-overrides"}

関数をオーバーライドすると、そのオーバーライドは基本宣言のアノテーションによって定義された報告ルールを継承します。
これは、基本宣言が Kotlin 標準ライブラリや他のライブラリ依存関係の一部である場合にも適用されるため、チェッカーは `Any.hashCode()` などの関数のオーバーライドに対して無視された結果を報告します。

さらに、`@IgnorableReturnValue` がマークされた関数を、[戻り値の使用を必須とする](#mark-functions-to-check-ignored-results)別の関数でオーバーライドすることはできません。
ただし、結果を安全に無視できる場合は、`@MustUseReturnValues` が付与されたクラスやインターフェース内のオーバーライドに `@IgnorableReturnValue` をマークできます。

```kotlin
@MustUseReturnValues
interface Greeter {
    fun greet(name: String): String
}

object SilentGreeter : Greeter {
    @IgnorableReturnValue
    override fun greet(name: String): String = ""
}

fun check(g: Greeter) {
    // 警告を報告: 未使用の戻り値
    g.greet("John")

    // 警告なし
    SilentGreeter.greet("John")
}
```

## 高階関数での未使用の結果をチェックする {id="check-for-unused-results-in-higher-order-functions"}

`let` スコープ関数などの一部の高階関数は、ラムダの結果を返します。
高階関数で未使用のラムダ結果をチェックするには、関数のコントラクトに [`returnsResultOf()`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.contracts/-contract-builder/returns-result-of.html) コントラクトを追加します。

> Kotlin コントラクトは実験的（Experimental）です。オプトインするには、コントラクトを持つ関数を宣言する際に `@OptIn(ExperimentalContracts::class)` アノテーションを追加してください。
>
{style="warning"}

以下に例を示します。

```kotlin
import kotlin.contracts.ExperimentalContracts
import kotlin.contracts.contract

@OptIn(ExperimentalContracts::class)
inline fun <T, R> T.customLet(block: (T) -> R): R {
    contract {
        returnsResultOf(block)
    }
    return block(this)
}
```

これにより、`.customLet()` などのこのコントラクトを持つ関数を使用して、ラムダの結果が使用されているかどうかをチェックできます。

```kotlin
fun handleNullablePackageName(packageName: String?, builder: StringBuilder) {
    // append() の戻り値は無視できるため、チェッカーは警告を報告しません
    packageName?.customLet { builder.append(it) }

    // 返された文字列が未使用のため、チェッカーは警告を報告します
    packageName?.customLet { "kotlin.$it" }
}
```

> `returnsResultOf()` コントラクトは、Kotlin コンパイラバージョン 2.4.0 以前では読み取ることができないプレリリースバイナリを生成します。
>
{style="warning"}

## Java アノテーションとの相互運用性 {id="interoperability-with-java-annotations"}

一部の Java ライブラリでは、異なるアノテーションを使用して同様のメカニズムを採用しています。
未使用の戻り値チェッカーは、以下のアノテーションを `@MustUseReturnValues` を使用した場合と同等として扱います。

* [`com.google.errorprone.annotations.CheckReturnValue`](https://errorprone.info/api/latest/com/google/errorprone/annotations/CheckReturnValue.html)
* [`edu.umd.cs.findbugs.annotations.CheckReturnValue`](https://findbugs.sourceforge.net/api/edu/umd/cs/findbugs/annotations/CheckReturnValue.html)
* [`org.jetbrains.annotations.CheckReturnValue`](https://javadoc.io/doc/org.jetbrains/annotations/latest/org/jetbrains/annotations/CheckReturnValue.html)
* [`org.springframework.lang.CheckReturnValue`](https://docs.spring.io/spring-framework/docs/current/javadoc-api/org/springframework/lang/CheckReturnValue.html)
* [`org.jooq.CheckReturnValue`](https://www.jooq.org/javadoc/latest/org.jooq/org/jooq/CheckReturnValue.html)

また、チェッカーは [`com.google.errorprone.annotations.CanIgnoreReturnValue`](https://errorprone.info/api/latest/com/google/errorprone/annotations/CanIgnoreReturnValue.html) を `@IgnorableReturnValue` を使用した場合と同等として扱います。