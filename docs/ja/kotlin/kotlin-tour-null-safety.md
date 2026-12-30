[//]: # (title: Null安全性)

<no-index/>

Kotlin では、`null` 値を持つことが可能です。Kotlin は、何かが存在しないか、まだ設定されていない場合に `null` 値を使用します。
すでに [コレクション](kotlin-tour-collections.md#kotlin-tour-map-no-key) の章で、マップに存在しないキーを持つキーと値のペアにアクセスしようとした際に、Kotlin が `null` 値を返す例を目にしました。このように `null` 値を使用することは便利ですが、コード側でそれらを処理する準備ができていない場合は問題が発生する可能性があります。

プログラム内で `null` 値による問題を防ぐため、Kotlin には Null安全性（Null safety）が備わっています。Null安全性は、実行時（run time）ではなくコンパイル時（compile time）に `null` 値に関する潜在的な問題を検出します。

Null安全性は、以下を可能にする機能の組み合わせです：

* プログラム内で `null` 値が許可されるタイミングを明示的に宣言する。
* `null` 値をチェックする。
* `null` 値を含む可能性のあるプロパティや関数に対してセーフコール（safe calls）を使用する。
* `null` 値が検出された場合に実行するアクションを宣言する。

## null許容型（Nullable types） {id="nullable-types"}

Kotlin は、宣言された型が `null` 値を持つ可能性を許容する「null許容型（Nullable types）」をサポートしています。デフォルトでは、型は `null` 値を受け入れることが**できません**。null許容型は、型宣言の後に明示的に `?` を追加することで宣言します。

例：

```kotlin
fun main() {
    // neverNull は String 型
    var neverNull: String = "This can't be null"

    // コンパイルエラーが発生する
    neverNull = null

    // nullable は null許容の String 型
    var nullable: String? = "You can keep a null here"

    // これは問題ありません
    nullable = null

    // デフォルトでは、null 値は受け入れられません
    var inferredNonNull = "The compiler assumes non-nullable"

    // コンパイルエラーが発生する
    inferredNonNull = null

    // notNull は null 値を受け入れません
    fun strLength(notNull: String): Int {                 
        return notNull.length
    }

    println(strLength(neverNull)) // 18
    println(strLength(nullable))  // コンパイルエラーが発生する
}
```
{kotlin-runnable="true" validate="false" id="kotlin-tour-nullable-type"}

> `length` は、文字列内の文字数を保持する [String](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin/-string/) クラスのプロパティです。
>
{style="tip"}

## null 値をチェックする {id="check-for-null-values"}

条件式内で `null` 値の存在をチェックできます。次の例では、`describeString()` 関数に `if` 文があり、`maybeString` が `null` で**ない**こと、およびその `length` がゼロより大きいかどうかをチェックしています：

```kotlin
fun describeString(maybeString: String?): String {
    if (maybeString != null && maybeString.length > 0) {
        return "String of length ${maybeString.length}"
    } else {
        return "Empty or null string"
    }
}

fun main() {
    val nullString: String? = null
    println(describeString(nullString))
    // Empty or null string
}
```
{kotlin-runnable="true" id="kotlin-tour-check-nulls"}

## セーフコールを使用する {id="use-safe-calls"}

`null` 値を含む可能性のあるオブジェクトのプロパティに安全にアクセスするには、セーフコール演算子 `?.` を使用します。セーフコール演算子は、オブジェクトまたはアクセスされたプロパティのいずれかが `null` の場合に `null` を返します。これは、`null` 値の存在によってコード内でエラーが発生するのを防ぎたい場合に便利です。

次の例では、`lengthString()` 関数がセーフコールを使用して、文字列の長さまたは `null` のいずれかを返します：

```kotlin
fun lengthString(maybeString: String?): Int? = maybeString?.length

fun main() { 
    val nullString: String? = null
    println(lengthString(nullString))
    // null
}
```
{kotlin-runnable="true" id="kotlin-tour-safe-call-property"}

> セーフコールは連鎖（チェーン）させることができるため、オブジェクトのいずれかのプロパティに `null` 値が含まれている場合、エラーをスローすることなく `null` が返されます。例：
> 
> ```kotlin
>   person.company?.address?.country
> ```
>
{style="tip"}

セーフコール演算子は、拡張関数やメンバ関数を安全に呼び出すためにも使用できます。この場合、関数が呼び出される前に null チェックが実行されます。チェックによって `null` 値が検出された場合、呼び出しはスキップされ、`null` が返されます。

次の例では、`nullString` が `null` であるため、[`.uppercase()`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.text/uppercase.html) の呼び出しはスキップされ、`null` が返されます：

```kotlin
fun main() {
    val nullString: String? = null
    println(nullString?.uppercase())
    // null
}
```
{kotlin-runnable="true" id="kotlin-tour-safe-call-function"}

## エルビス演算子を使用する {id="use-elvis-operator"}

**エルビス演算子（Elvis operator）** `?:` を使用すると、`null` 値が検出された場合に返すデフォルト値を指定できます。

エルビス演算子の左辺には、`null` 値かどうかをチェックする対象を記述します。
エルビス演算子の右辺には、`null` 値が検出された場合に返すべき値を記述します。

次の例では、`nullString` が `null` であるため、`length` プロパティへのセーフコールアクセスは `null` 値を返します。
その結果、エルビス演算子は `0` を返します：

```kotlin
fun main() {
    val nullString: String? = null
    println(nullString?.length ?: 0)
    // 0
}
```
{kotlin-runnable="true" id="kotlin-tour-elvis-operator"}

Kotlin の Null安全性に関する詳細については、[Null安全性](null-safety.md) を参照してください。

## 練習問題 {completion-point="true" id="practice"}

<deflist appearance="clear" collapsible="true">
<def title="従業員の給与を計算する" id="null-safety-basics-exercise-1">

会社の従業員データベースへのアクセスを提供する `employeeById` 関数があります。あいにく、この関数は `Employee?` 型の値を返すため、結果が `null` になる可能性があります。目標は、従業員の `id` が提供された場合にその給与を返し、従業員がデータベースに存在しない場合は `0` を返す関数を作成することです。

```kotlin
data class Employee (val name: String, var salary: Int)

fun employeeById(id: Int) = when(id) {
    1 -> Employee("Mary", 20)
    2 -> null
    3 -> Employee("John", 21)
    4 -> Employee("Ann", 23)
    else -> null
}

fun salaryById(id: Int): Int = TODO() // ここにコードを記述してください

fun main() {
    println((1..5).sumOf { id -> salaryById(id) })
}
```
{kotlin-target-platform="exercise" kotlin-hidden-files="ExerciseUtils.kt,tour/basics/kotlin-tour-null-safety/SalaryByIdTest.kt" id="kotlin-tour-null-safety-exercise"}

```kotlin
data class Employee (val name: String, var salary: Int)

fun employeeById(id: Int) = when(id) {
    1 -> Employee("Mary", 20)
    2 -> null
    3 -> Employee("John", 21)
    4 -> Employee("Ann", 23)
    else -> null
}

fun salaryById(id: Int): Int = employeeById(id)?.salary ?: 0

fun main() {
    println((1..5).sumOf { id -> salaryById(id) })
}
```
{solution="true" id="kotlin-tour-null-safety-solution"}

</def>
</deflist>

## 次のステップ {id="what-s-next"}

お疲れ様でした！初級ツアーを完了しましたので、中級ツアーで Kotlin の理解をさらに深めましょう：

<seealso></seealso>

<list columns="2" id="tour-nav">
  <li>
    <a as="button" href="kotlin-tour-classes.md" mode="outline" icon="arrow-left" icon-position="left">前のステップ</a>
  </li>
  <li>
    <a as="button" href="kotlin-tour-intermediate-extension-functions.md" mode="classic" icon="arrow-right" icon-position="right">Kotlin 中級ツアーを開始する</a>
  </li>
</list>