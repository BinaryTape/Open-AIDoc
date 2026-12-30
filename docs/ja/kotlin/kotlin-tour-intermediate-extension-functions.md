[//]: # (title: 拡張関数)

<no-index/>

この章では、コードをより簡潔で読みやすくするKotlinの特別な関数について学びます。これらがどのように効率的なデザインパターンを適用し、プロジェクトを次のレベルへと引き上げるのに役立つかを確認しましょう。

## 拡張関数 {id="extension-functions"}

ソフトウェア開発では、元のソースコードを変更することなくプログラムの動作を変更する必要がしばしば生じます。例えば、サードパーティライブラリのクラスに追加機能を持たせたい場合などです。

これを行うには、*拡張関数*（extension functions）を追加してクラスを拡張します。拡張関数は、ピリオド `.` を使用して、クラスのメンバー関数を呼び出すのと同じ方法で呼び出します。

拡張関数の完全な構文を紹介する前に、**レシーバー**（receiver）とは何かを理解する必要があります。レシーバーとは、その関数が呼び出される対象のことです。言い換えると、レシーバーは情報が共有される場所や相手のことです。

![送信者とレシーバーの例](receiver-highlight.png){width="500"}

この例では、`main()` 関数が [`.first()`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.collections/first.html) 関数を呼び出してリストの最初の要素を返します。`.first()` 関数は `readOnlyShapes` 変数に対して呼び出されているため、`readOnlyShapes` 変数がレシーバーとなります。

拡張関数を作成するには、拡張したいクラス名に続けて `.` と関数名を記述します。続けて、パラメータや戻り値の型を含む、関数の残りの宣言部分を記述します。

例えば以下のようになります:

```kotlin
fun String.bold(): String = "<b>$this</b>"

fun main() {
    // "hello" がレシーバー
    println("hello".bold())
    // <b>hello</b>
}
```
{kotlin-runnable="true" id="kotlin-tour-extension-function"}

この例では：

* `String` が拡張されるクラスです。
* `bold` が拡張関数の名前です。 
* 拡張関数 `.bold()` の戻り値の型は `String` です。
* `String` のインスタンスである `"hello"` がレシーバーです。
* 関数本文の内側では、[キーワード](keyword-reference.md) `this` によってレシーバーにアクセスします。
* `this` の値にアクセスするために文字列テンプレート（`$`）が使われています。
* 拡張関数 `.bold()` は文字列を受け取り、太字テキスト用の `<b>` HTML要素で囲んで返します。

## 拡張指向の設計 {id="extension-oriented-design"}

拡張関数はどこにでも定義できるため、拡張指向の設計（Extension-oriented design）が可能になります。この設計では、コア機能と、便利ではあるものの必須ではない機能を分離できるため、コードが読みやすく保守しやすくなります。

好例として、ネットワークリクエストの実行を支援するKtorライブラリの [`HttpClient`](https://api.ktor.io/ktor-client-core/io.ktor.client/-http-client/index.html) クラスがあります。その機能の中核は、HTTPリクエストに必要なすべての情報を受け取る単一の関数 `request()` です。

```kotlin
class HttpClient {
    fun request(method: String, url: String, headers: Map<String, String>): HttpResponse {
        // ネットワークコード
    }
}
```
{validate="false"}

実際には、最もよく使われるHTTPリクエストはGETまたはPOSTリクエストです。ライブラリがこれら一般的なユースケース向けにより短い名前を提供するのは理にかなっています。しかし、これらは新しいネットワークコードを書く必要はなく、特定のリクエスト呼び出しを行うだけです。言い換えれば、これらは独立した `.get()` や `.post()` 拡張関数として定義するのに最適な候補です。

```kotlin
fun HttpClient.get(url: String): HttpResponse = request("GET", url, emptyMap())
fun HttpClient.post(url: String): HttpResponse = request("POST", url, emptyMap())
```
{validate="false"}

これらの `.get()` および `.post()` 関数は `HttpClient` クラスを拡張します。これらは `HttpClient` クラスのインスタンスをレシーバーとして呼び出されるため、`HttpClient` クラスの `request()` 関数を直接使用できます。これらの拡張関数を使用することで、適切なHTTPメソッドを指定して `request()` 関数を呼び出せるようになり、コードがシンプルになって理解しやすくなります。

```kotlin
class HttpClient {
    fun request(method: String, url: String, headers: Map<String, String>): HttpResponse {
        println("Requesting $method to $url with headers: $headers")
        return HttpResponse("Response from $url")
    }
}

fun HttpClient.get(url: String): HttpResponse = request("GET", url, emptyMap())

fun main() {
    val client = HttpClient()

    // request() を直接使用してGETリクエストを行う
    val getResponseWithMember = client.request("GET", "https://example.com", emptyMap())

    // get() 拡張関数を使用してGETリクエストを行う
    // client インスタンスがレシーバー
    val getResponseWithExtension = client.get("https://example.com")
}
```
{validate="false"}

この拡張指向のアプローチは、Kotlinの[標準ライブラリ](https://kotlinlang.org/api/latest/jvm/stdlib/)やその他のライブラリで広く使われています。例えば、`String` クラスには文字列操作を支援する多くの[拡張関数](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin/-string/#extension-functions)が用意されています。

拡張関数の詳細については、[Extensions](extensions.md) を参照してください。

## 練習問題 {completion-point="true" id="practice"}

<deflist appearance="clear" collapsible="true" numbered="true">
<def title="整数が正であるかどうかを判定する" id="extension-functions-exercise-1">

整数を受け取り、それが正であるかどうかを判定する `isPositive` という名前の拡張関数を作成してください。

```kotlin
fun Int.// ここにコードを書いてください

fun main() {
    println(1.isPositive())
    // true
}
```
{kotlin-target-platform="exercise" kotlin-hidden-files="ExerciseUtils.kt" kotlin-checks-file="tour/intermediate/kotlin-tour-intermediate-extension-functions/extension-functions-exercise-1.checks.yaml" id="kotlin-tour-extension-functions-exercise-1"}

```kotlin
fun Int.isPositive(): Boolean = this > 0

fun main() {
    println(1.isPositive())
    // true
}
```
{solution="true" id="kotlin-tour-extension-functions-solution-1"}

</def>
<def title="文字列を小文字に変換する" id="extension-functions-exercise-2">

文字列を受け取り、その小文字バージョンを返す `toLowercaseString` という名前の拡張関数を作成してください。

```kotlin
fun // ここにコードを書いてください

fun main() {
    println("Hello World!".toLowercaseString())
    // hello world!
}
```
{kotlin-target-platform="exercise" kotlin-hidden-files="ExerciseUtils.kt" kotlin-checks-file="tour/intermediate/kotlin-tour-intermediate-extension-functions/extension-functions-exercise-2.checks.yaml" id="kotlin-tour-extension-functions-exercise-2"}

> `String` 型の [`.lowercase()`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.text/lowercase.html) 関数を使用してください。
{style="hint"}

```kotlin
fun String.toLowercaseString(): String = this.lowercase()

fun main() {
    println("Hello World!".toLowercaseString())
    // hello world!
}
```
{solution="true" id="kotlin-tour-extension-functions-solution-2"}

</def>
</deflist>

<seealso></seealso>

<list columns="2" id="tour-nav">
  <li>
    <a as="button" href="kotlin-tour-null-safety.md" mode="outline" icon="arrow-left" icon-position="left">前のステップ</a>
  </li>
  <li>
    <a as="button" href="kotlin-tour-intermediate-scope-functions.md" mode="classic" icon="arrow-right" icon-position="right">次のステップ</a>
  </li>
</list>