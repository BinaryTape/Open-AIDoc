[//]: # (title: Java と Kotlin における文字列)

<web-summary>Java の String から Kotlin の String へ移行する方法を学びます。このガイドでは、Java の StringBuilder、文字列の連結や分割、複数行文字列、ストリームなどのトピックを扱います。</web-summary>

このガイドには、Java と Kotlin で文字列を扱う典型的なタスクの実行例が含まれています。
Java から Kotlin への移行を支援し、Kotlin らしい（Kotlin の流儀に沿った）コードを書くのに役立ちます。

> [用意されたスキル](https://github.com/Kotlin/kotlin-agent-skills/blob/main/skills/kotlin-tooling-java-to-kotlin/SKILL.md)を使用して、お好みの AI エージェントに Java ソースファイルの変換を任せることもできます。
> ただし、AI の処理結果が完全に予測可能であるとは限らない点にご留意ください。
>
{style="tip"}

## 文字列を連結する {id="concatenate-strings"}

Java では、以下のように記述できます：

```java
// Java
String name = "Joe";
System.out.println("Hello, " + name);
System.out.println("Your name is " + name.length() + " characters long");
```
{id="concatenate-strings-java"}

Kotlin では、変数名の前にドル記号（`$`）を使用することで、その変数の値を文字列内に補間できます：

```kotlin
fun main() {
//sampleStart
    // Kotlin
    val name = "Joe"
    println("Hello, $name")
    println("Your name is ${name.length} characters long")
//sampleEnd
}
```
{kotlin-runnable="true" id="concatenate-strings-kotlin"}

`${name.length}` のように中括弧（波括弧）で囲むことで、複雑な式の結果を補間できます。
詳細については、[文字列テンプレート（string templates）](strings.md#string-templates)を参照してください。

## 文字列を構築する {id="build-a-string"}

Java では、[StringBuilder](https://docs.oracle.com/en/java/javase/11/docs/api/java.base/java/lang/StringBuilder.html) を使用できます：

```java
// Java
StringBuilder countDown = new StringBuilder();
for (int i = 5; i > 0; i--) {
    countDown.append(i);
    countDown.append("\n");
}
System.out.println(countDown);
```
{id="build-string-java"}

Kotlin では、[buildString()](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.text/build-string.html) を使用します。これは、文字列を構築するロジックをラムダ引数として受け取る[インライン関数](inline-functions.md)です：

```kotlin
fun main() {
//sampleStart
       // Kotlin
       val countDown = buildString {
           for (i in 5 downTo 1) {
               append(i)
               appendLine()
           }
       }
       println(countDown)
//sampleEnd
}
```
{kotlin-runnable="true" id="build-string-kotlin"}

内部的には、`buildString` は Java と同じ `StringBuilder` クラスを使用しており、[ラムダ](lambdas.md#function-literals-with-receiver)内部から暗黙的な `this` 経由でアクセスします。

詳細については、[ラムダのコーディング規約](coding-conventions.md#lambdas)を参照してください。

## コレクションの要素から文字列を作成する {id="create-a-string-from-collection-items"}

Java では、[Stream API](https://docs.oracle.com/en/java/javase/11/docs/api/java.base/java/util/stream/package-summary.html) を使用して要素をフィルタリング、マッピングし、収集（collect）します：

```java
// Java
List<Integer> numbers = List.of(1, 2, 3, 4, 5, 6);
String invertedOddNumbers = numbers
        .stream()
        .filter(it -> it % 2 != 0)
        .map(it -> -it)
        .map(Object::toString)
        .collect(Collectors.joining("; "));
System.out.println(invertedOddNumbers);
```
{id="create-string-from-collection-java"}

Kotlin では、すべての List に定義されている [joinToString()](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.collections/join-to-string.html) 関数を使用します：

```kotlin
fun main() {
//sampleStart
    // Kotlin
    val numbers = listOf(1, 2, 3, 4, 5, 6)
    val invertedOddNumbers = numbers
        .filter { it % 2 != 0 }
        .joinToString(separator = ";") {"${-it}"}
    println(invertedOddNumbers)
//sampleEnd
}
```
{kotlin-runnable="true"  id="create-string-from-collection-kotlin"}

> Java では、区切り文字とそれに続く要素の間にスペースを入れたい場合、区切り文字に明示的にスペースを含める必要があります。
>
{style="note"}

詳細については、[joinToString() の使用法](collection-transformations.md#string-representation)を参照してください。

## 文字列が空白の場合にデフォルト値を設定する {id="set-default-value-if-the-string-is-blank"}

Java では、[三項演算子](https://en.wikipedia.org/wiki/%3F:)を使用できます：

```java
// Java
public void defaultValueIfStringIsBlank() {
    String nameValue = getName();
    String name = nameValue.isBlank() ? "John Doe" : nameValue;
    System.out.println(name);
}

public String getName() {
    Random rand = new Random();
    return rand.nextBoolean() ? "" : "David";
}
```
{id="set-default-value-if-blank-java"}

Kotlin では、引数としてデフォルト値を受け取るインライン関数 [ifBlank()](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.text/if-blank.html) が用意されています：

```kotlin
// Kotlin
import kotlin.random.Random

//sampleStart
fun main() {
    val name = getName().ifBlank { "John Doe" }
    println(name)
}

fun getName(): String =
    if (Random.nextBoolean()) "" else "David"
//sampleEnd
```
{kotlin-runnable="true" id="set-default-value-if-blank-kotlin"}

## 文字列の先頭および末尾の文字を置換する {id="replace-characters-at-the-beginning-and-end-of-a-string"}

Java では、[replaceAll()](https://docs.oracle.com/en/java/javase/11/docs/api/java.base/java/lang/String.html#replaceAll(java.lang.String,java.lang.String)) 関数を使用できます。
この場合の `replaceAll()` 関数は、それぞれ `##` で始まる文字列と終わる文字列を定義する正規表現 `^##` および `##$` を受け取ります：

```java
// Java
String input = "##place##holder##";
String result = input.replaceAll("^##|##$", "");
System.out.println(result);
```
{id="replace-characters-java"}

Kotlin では、文字列の区切り文字として `##` を指定した [removeSurrounding()](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.text/remove-surrounding.html) 関数を使用します：

```kotlin
fun main() {
//sampleStart
    // Kotlin
    val input = "##place##holder##"
    val result = input.removeSurrounding("##")
    println(result)
//sampleEnd
}
```
{kotlin-runnable="true" id="replace-characters-kotlin"}

## 一致する部分を置換する {id="replace-occurrences"}

Java では、たとえばデータを難読化するために [Pattern](https://docs.oracle.com/en/java/javase/11/docs/api/java.base/java/util/regex/Pattern.html) クラスと [Matcher](https://docs.oracle.com/en/java/javase/11/docs/api/java.base/java/util/regex/Matcher.html) クラスを使用できます：

```java
// Java
String input = "login: Pokemon5, password: 1q2w3e4r5t";
Pattern pattern = Pattern.compile("\\w*\\d+\\w*");
Matcher matcher = pattern.matcher(input);
String replacementResult = matcher.replaceAll(it -> "xxx");
System.out.println("Initial input: '" + input + "'");
System.out.println("Anonymized input: '" + replacementResult + "'");
```
{id="replace-occurrences-java"}

Kotlin では、正規表現の扱いを簡素化する [Regex](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.text/-regex/) クラスを使用します。
さらに、[複数行文字列](strings.md#multiline-strings)を使用することでバックスラッシュの数を減らし、正規表現パターンを簡素化できます：

```kotlin
fun main() {
//sampleStart
    // Kotlin
    val regex = Regex("""\w*\d+\w*""") // multiline string
    val input = "login: Pokemon5, password: 1q2w3e4r5t"
    val replacementResult = regex.replace(input, replacement = "xxx")
    println("Initial input: '$input'")
    println("Anonymized input: '$replacementResult'")
//sampleEnd
}
```
{kotlin-runnable="true" id="replace-occurrences-kotlin"}

## 文字列を分割する {id="split-a-string"}

Java では、ピリオド文字（`.`）で文字列を分割するために、エスケープ（`\\`）を使用する必要があります。
これは、`String` クラスの [split()](https://docs.oracle.com/en/java/javase/11/docs/api/java.base/java/lang/String.html#split(java.lang.String)) 関数が正規表現を引数として受け取るためです：

```java
// Java
System.out.println(Arrays.toString("Sometimes.text.should.be.split".split("\\.")));
```
{id="split-string-java"}

Kotlin では、区切り文字の可変長引数を入力パラメータとして受け取る Kotlin の [split()](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.text/split.html) 関数を使用します：

```kotlin
fun main() {
//sampleStart
    // Kotlin
    println("Sometimes.text.should.be.split".split("."))
//sampleEnd
}
```
{kotlin-runnable="true" id="split-string-kotlin"}

正規表現で分割する必要がある場合は、パラメータとして `Regex` を受け取るオーバーロードされたバージョンの `split()` を使用します。

## 部分文字列を取得する {id="take-a-substring"}

Java では、部分文字列の取得を開始する文字の開始インデックス（その文字を含む）を受け取る [substring()](https://docs.oracle.com/en/java/javase/11/docs/api/java.base/java/lang/String.html#substring(int)) 関数を使用できます。
その文字の「後ろ」から部分文字列を取得するには、インデックスをインクリメントする必要があります：

```java
// Java
String input = "What is the answer to the Ultimate Question of Life, the Universe, and Everything? 42";
String answer = input.substring(input.indexOf("?") + 1);
System.out.println(answer);
```
{id="take-substring-java"}

Kotlin では [substringAfter()](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.text/substring-after.html) 関数を使用するため、後ろから取得したい文字のインデックスを計算する必要はありません：

```kotlin
fun main() {
//sampleStart
    // Kotlin
    val input = "What is the answer to the Ultimate Question of Life, the Universe, and Everything? 42"
    val answer = input.substringAfter("?")
    println(answer)
//sampleEnd
}
```
{kotlin-runnable="true" id="take-substring-kotlin"}

さらに、特定文字の「最後の出現位置」の後ろから部分文字列を取得することもできます：

```kotlin
fun main() {
//sampleStart
    // Kotlin
    val input = "To be, or not to be, that is the question."
    val question = input.substringAfterLast(",")
    println(question)
//sampleEnd
}
```
{kotlin-runnable="true" id="take-substring-after-last-kotlin"}

## 複数行文字列を使用する {id="use-multiline-strings"}

Java 15 より前では、複数行文字列を作成する方法がいくつかありました。たとえば、`String` クラスの [join()](https://docs.oracle.com/en/java/javase/11/docs/api/java.base/java/lang/String.html#join(java.lang.CharSequence,java.lang.CharSequence...)) 関数を使用する方法です：

```java
// Java
String lineSeparator = System.getProperty("line.separator");
String result = String.join(lineSeparator,
       "Kotlin",
       "Java");
System.out.println(result);
```
{id="join-strings-11-java"}

Java 15 では、[テキストブロック（text blocks）](https://docs.oracle.com/en/java/javase/15/text-blocks/index.html) が登場しました。
注意すべき点が 1 つあります。複数行文字列を出力する際、閉じのトリプルクォート（`"""`）が次の行にあると、余分な空行が 1 行含まれます：

```java
// Java
String result = """
    Kotlin
       Java
    """;
System.out.println(result);
```
{id="join-strings-15-java"}

出力結果：

![Java 15 複数行の出力](java-15-multiline-output.png){width=700}

トリプルクォートを最後の単語と同じ行に配置すると、この挙動の違いはなくなります。

Kotlin では、クォートを改行した位置に配置してフォーマットでき、出力に余分な空行が含まれることもありません。
各行の一番左にある文字によって、その行の開始位置が決まります。Java との違いとして、Java は自動的にインデントをトリミングしますが、Kotlin では明示的にトリミングを行う必要があります：

```kotlin
fun main() {
//sampleStart
    // Kotlin   
    val result = """
        Kotlin
           Java 
    """.trimIndent()
    println(result)
//sampleEnd
}
```
{kotlin-runnable="true" id="join-strings-kotlin"}

出力結果：

![Kotlin 複数行の出力](kotlin-multiline-output.png){width=700}

余分な空行を入れたい場合は、複数行文字列内に明示的にその空行を追加する必要があります。

Kotlin では、インデントをカスタマイズするために [trimMargin()](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.text/trim-margin.html) 関数を使用することもできます：

```kotlin
// Kotlin
fun main() {
    val result = """
       #  Kotlin
       #  Java
   """.trimMargin("#")
    println(result)
}
```
{kotlin-runnable="true" id="join-strings-trim-margin-kotlin"}

詳細については、[複数行文字列](coding-conventions.md#strings)を参照してください。

## 次のステップ {id="what-s-next"}

* その他の [Kotlin イディオム](idioms.md) を確認する。
* [Java から Kotlin へのコンバーター](mixing-java-kotlin-intellij.md#convert-java-files-to-kotlin) を使用して、既存の Java コードを Kotlin に変換する方法を学ぶ。

お気に入りのイディオムがあれば、Pull Request を送信してぜひ共有してください。