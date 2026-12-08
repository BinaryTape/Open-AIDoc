[//]: # (title: 分解宣言)

分解宣言（_destructuring declaration_）を使用すると、オブジェクトを複数の変数に_分解_（_destructure_）できます。

分解宣言には2つの種類があります：

* [_名前ベースの分解_](#name-based-destructuring)：変数はプロパティ名に基づいて照合されます。
* [_位置ベースの分解_](#position-based-destructuring)：変数は `componentN()` 関数の順序に対応します。

オブジェクトは、短縮形または明示形のいずれかを使用して分解できます。

短縮形でオブジェクトを分解するには、変数を丸括弧内にまとめて宣言します：

```kotlin
val (name, age) = person
```

設定されたモードに応じて、短縮形は変数を位置または名前で照合します。
詳細については、[短縮形の分解を設定する](#configure-short-form-destructuring)を参照してください。

明示形でオブジェクトを分解するには、各変数を個別に宣言します：

```kotlin
// プロパティ名に基づいて変数を照合
(val name, val age) = person

// 位置に基づいて変数をコンポーネントに照合
[val name, val age] = person
```

## 名前ベースの分解 {id="name-based-destructuring"}

> 名前ベースの分解の詳細については、この機能の [KEEP](https://github.com/Kotlin/KEEP/blob/main/proposals/KEEP-0438-name-based-destructuring.md) を参照してください。
>
{style="tip"}

名前ベースの分解宣言では、どのプロパティ値を変数に代入するかがプロパティ名によって決まります：

```kotlin
(val name, var age) = person
```

この宣言は以下と同等です：

```kotlin
val name = person.name
var age = person.age
```

変数名とプロパティ名は一致している必要はありません。
明示形では、`=` の前に変数名を、`=` の後ろにプロパティ名を指定することで、異なる名前の変数を宣言できます：

```kotlin
(val personName = name, var personAge = age) = person
```

これは、例えば位置ベースの分解から名前ベースの分解へ移行する際などに役立ちます。

変数は名前でプロパティと照合されるため、宣言内での順序はどの値が抽出されるかに影響しません：

```kotlin
data class User(val username: String, val email: String)

fun main() {
    val user = User("alice", "alice@example.com")

    // 明示形を使用した名前ベースの分解
    (val mail = email, val name = username) = user

    println(name)
    // alice

    println(mail)
    // alice@example.com
}
```
{kotlin-runnable="true" kotlin-min-compiler-version="2.5.0"}

## 位置ベースの分解 {id="position-based-destructuring"}

位置ベースの分解を使用するには、各変数を角括弧（ブラケット）内に宣言します：

```kotlin
[val name, val age] = person
```

この宣言は以下と同等です：

```kotlin
val name = person.component1()
val age = person.component2()
```

`componentN()` 関数は、`+` や `*` などの演算子や `for` ループなど、Kotlinで広く使用されている「慣例の原則（_principle of conventions_）」に従っています。
位置ベースの分解宣言の右辺には、必要な数の `componentN()` 関数を呼び出すことができるものであれば、どのようなものでも配置できます。

> 分解宣言で `componentN()` 関数を使用するには、その関数に `operator` キーワードを付与してください。
>
{style="note"}

### 分解宣言とマップ {id="destructuring-declarations-and-maps"}

マップのエントリには定義されたキーと値の順序があるため、位置ベースの分解を使用してマップを走査できます：

```kotlin
for ((key, value) in map) {
    // keyとvalueを使用
}
```

これが機能するのは、標準ライブラリが `Map` に対する `iterator()` 関数、および `Map.Entry` に対する `component1()` 関数と `component2()` 関数を提供しているためです：

```kotlin
operator fun <K, V> Map<K, V>.iterator(): Iterator<Map.Entry<K, V>> = entrySet().iterator()
operator fun <K, V> Map.Entry<K, V>.component1() = getKey()
operator fun <K, V> Map.Entry<K, V>.component2() = getValue()
```

### 未使用の変数 {id="unused-variables"}

位置ベースの分解宣言で不要な変数がある場合は、その名前をアンダースコアに置き換えます：

```kotlin
val (_, status) = getResult()
```

このように変数をスキップした場合、Kotlinは対応する `componentN()` 関数を呼び出しません。

## `for` ループでの分解宣言 {id="destructuring-declarations-in-for-loops"}

分解宣言を使用して、`for` ループ内の各要素に対して変数を宣言できます：

```kotlin
data class Person(val name: String, val age: Int)

fun main() {
    val people = listOf(
        Person("Alice", 29),
        Person("Bob", 31)
    )

    // プロパティ名で各要素を分解
    for ((val name, val age) in people) {
        println("$name is $age years old")
    }

    val scores = mapOf("Alice" to 10, "Bob" to 8)

    // 位置に基づいて各マップエントリを分解
    for ([name, score] in scores) {
        println("$name: $score")
    }
}
```
{kotlin-runnable="true" kotlin-min-compiler-version="2.5.0"}

各反復において、宣言はコレクション内の次の要素を分解します。

## 関数から2つの値を返す {id="return-two-values-from-a-function"}

関数から関連する2つの値を返す必要がある場合、それらをデータクラスに格納してそのインスタンスを返すことができます：

```kotlin
enum class Status {
    SUCCESS
}

data class Result(val result: Int, val status: Status)

fun calculateResult(): Result = Result(42, Status.SUCCESS)

fun main() {
    val calculation = calculateResult()

    // 説明的なresultプロパティを使用
    println(calculation.result)
    // 42

    // 説明的なstatusプロパティを使用
    println(calculation.status)
    // SUCCESS

    (val result, val status) = calculation
    println("$result: $status")
    // 42: SUCCESS
}
```
{kotlin-runnable="true" kotlin-min-compiler-version="2.5.0"}

`Pair` を返して位置に基づいて分解することもできますが、そのプロパティには `first` や `second` といった汎用的な名前が付いています：

```kotlin
enum class Status {
    SUCCESS
}

//sampleStart
fun calculateResult(): Pair<Int, Status> = 42 to Status.SUCCESS

fun main() {
    val calculation = calculateResult()
    
    // 汎用的なfirstプロパティを使用
    println(calculation.first)
    // 42

    // 汎用的なsecondプロパティを使用
    println(calculation.second)
    // SUCCESS

    val [result, status] = calculation
    println("$result: $status")
    // 42: SUCCESS
//sampleEnd
}
```
{kotlin-runnable="true" kotlin-min-compiler-version="2.5.0"}

## ラムダでの分解宣言 {id="destructuring-declarations-in-lambdas"}

ラムダのパラメータに分解宣言を使用できます。

ラムダパラメータを位置で分解するには、`Pair` や `Map.Entry` など、必要な `componentN()` 関数を定義している型を使用します：

```kotlin
fun main() {
    val map = mapOf(1 to "one", 2 to "two")

    // 通常のラムダパラメータを使用
    val firstResult = map.map { entry ->
        "${entry.key}: ${entry.value}"
    }

    // ラムダパラメータを分解
    val secondResult = map.map { [key, value] ->
        "$key: $value"
    }

    println(firstResult)
    // [1: one, 2: two]

    println(secondResult)
    // [1: one, 2: two]
}
```
{kotlin-runnable="true" kotlin-min-compiler-version="2.5.0"}

ラムダパラメータを分解した場合でも、依然として1つのパラメータとしてカウントされます：

```kotlin
{ a -> ... }           // 1つのパラメータ
{ a, b -> ... }        // 2つのパラメータ
{ [a, b] -> ... }      // 位置によって分解された1つのパラメータ
{ [a, b], c -> ... }   // 分解された1つのパラメータと、1つの通常のパラメータ
```

分解されるパラメータ全体、または個々の変数に対して型を指定できます：

```kotlin
map.mapValues { [_, value]: Map.Entry<Int, String> -> "$value!" }

map.mapValues { [_, value: String] -> "$value!" }
```

## 短縮形の分解を設定する {id="configure-short-form-destructuring"}

`-Xname-based-destructuring` コンパイラオプションは、丸括弧による短縮形の宣言が位置ベースまたは名前ベースのどちらの分解を使用するかを制御します：

* `only-syntax`：丸括弧による短縮形で位置ベースの分解を使用します（デフォルト）。
* `name-mismatch`：丸括弧による短縮形で位置ベースの分解を使用し、データクラスに使用された変数名がプロパティ名と一致しない場合に警告を出力します。
* `complete`：丸括弧による短縮形で名前ベースの分解を使用します。

`name-mismatch` モードおよび `complete` モードは[実験的（Experimental）](components-stability.md#stability-levels-explained)です。
オプトインするには、ビルド設定ファイルに `-Xname-based-destructuring` コンパイラオプションを追加し、値としてモード名を指定します：

<tabs group="build-system">
<tab title="Gradle" group-key="gradle">

```kotlin
kotlin {
    compilerOptions {
        freeCompilerArgs.add("-Xname-based-destructuring=name-mismatch")
    }
}
```

</tab> 
<tab title="Maven" group-key="maven">

```xml
<build>
    <plugins>
        <plugin>
            <groupId>org.jetbrains.kotlin</groupId>
            <artifactId>kotlin-maven-plugin</artifactId>
            <configuration>
                <args>
                    <arg>-Xname-based-destructuring=name-mismatch</arg>
                </args>
            </configuration>
        </plugin>
    </plugins>
</build>
```

</tab> 
</tabs>

> `complete` モードを有効にする前に、`name-mismatch` モードで報告される警告を確認して解決してください。
> これらの警告は、コンパイラが `complete` モードで異なる解釈をする分解宣言を示し、それらの宣言を書き直すための提案を含んでいます。
>
{style="tip"}

`complete` モードを使用すると、丸括弧を用いた短縮形の分解構文は、位置に依存する代わりにプロパティ名に変数を照合します：

```kotlin
val (email, username) = user
```