[//]: # (title: Java 與 Kotlin 中的字串)

<web-summary>了解如何從 Java String 遷移至 Kotlin String。本指南涵蓋 Java StringBuilder、字串連接與分割字串、多行字串、串流 (Stream) 以及其他主題。</web-summary>

本指南提供在 Java 與 Kotlin 中執行典型字串任務的範例。
這將幫助你從 Java 遷移至 Kotlin，並以純正道地的 Kotlin 風格撰寫程式碼。

> 你也可以使用我們[準備好的技能 (skill)](https://github.com/Kotlin/kotlin-agent-skills/blob/main/skills/kotlin-tooling-java-to-kotlin/SKILL.md)，將 Java 原始碼檔案的轉換工作交給你選擇的 AI agent。
> 請記住，AI 處理的結果並非完全可預測。
>
{style="tip"}

## 連接字串 {id="concatenate-strings"}

在 Java 中，你可以透過以下方式實現：

```java
// Java
String name = "Joe";
System.out.println("Hello, " + name);
System.out.println("Your name is " + name.length() + " characters long");
```
{id="concatenate-strings-java"}

在 Kotlin 中，可以在變數名稱前使用錢字號 (`$`)，將該變數的值插值到字串中：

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

你可以透過花括號包裹複雜的運算式來對其值進行插值，如 `${name.length}`。
請參閱[字串範本](strings.md#string-templates)以取得更多資訊。

## 建構字串 {id="build-a-string"}

在 Java 中，你可以使用 [StringBuilder](https://docs.oracle.com/en/java/javase/11/docs/api/java.base/java/lang/StringBuilder.html)：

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

在 Kotlin 中，使用 [buildString()](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.text/build-string.html)——這是一個[內嵌函式](inline-functions.md)，它接受建構字串的邏輯作為 Lambda 引數：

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

在底層實作中，`buildString` 使用與 Java 相同的 `StringBuilder` 類別，並且你可以在 [Lambda](lambdas.md#function-literals-with-receiver) 內部透過隱式的 `this` 來存取它。

進一步了解 [Lambda 程式碼慣例](coding-conventions.md#lambdas)。

## 從集合項目建立字串 {id="create-a-string-from-collection-items"}

在 Java 中，你可以使用 [Stream API](https://docs.oracle.com/en/java/javase/11/docs/api/java.base/java/util/stream/package-summary.html) 來篩選、對應 (map)，然後收集這些項目：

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

在 Kotlin 中，使用 [joinToString()](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.collections/join-to-string.html) 函式，Kotlin 為每個 List 都定義了該函式：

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

> 在 Java 中，如果你希望分隔符號與後續項目之間有空格，必須明確在分隔符號中加上空格。
>
{style="note"}

進一步了解 [joinToString()](collection-transformations.md#string-representation) 的用法。

## 當字串為空白時設定預設值 {id="set-default-value-if-the-string-is-blank"}

在 Java 中，你可以使用[三元運算子](https://en.wikipedia.org/wiki/%3F:)：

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

Kotlin 提供了內嵌函式 [ifBlank()](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.text/if-blank.html)，該函式接受預設值作為引數：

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

## 替換字串開頭與結尾的字元 {id="replace-characters-at-the-beginning-and-end-of-a-string"}

在 Java 中，你可以使用 [replaceAll()](https://docs.oracle.com/en/java/javase/11/docs/api/java.base/java/lang/String.html#replaceAll(java.lang.String,java.lang.String)) 函式。
在此案例中，`replaceAll()` 函式接受正規表示式 `^##` 和 `##$`，分別定義以 `##` 開頭和結尾的字串：

```java
// Java
String input = "##place##holder##";
String result = input.replaceAll("^##|##$", "");
System.out.println(result);
```
{id="replace-characters-java"}

在 Kotlin 中，使用 [removeSurrounding()](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.text/remove-surrounding.html) 函式並傳入字串分隔符號 `##`：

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

## 替換相符項目 {id="replace-occurrences"}

在 Java 中，你可以使用 [Pattern](https://docs.oracle.com/en/java/javase/11/docs/api/java.base/java/util/regex/Pattern.html) 和 [Matcher](https://docs.oracle.com/en/java/javase/11/docs/api/java.base/java/util/regex/Matcher.html) 類別，例如用來對某些資料進行模糊化處理 (obfuscate)：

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

在 Kotlin 中，你可以使用簡化了正規表示式操作的 [Regex](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.text/-regex/) 類別。
此外，使用[多行字串](strings.md#multiline-strings)可以減少反斜線的數量，進而簡化正規表示式模式：

```kotlin
fun main() {
//sampleStart
    // Kotlin
    val regex = Regex("""\w*\d+\w*""") // 多行字串
    val input = "login: Pokemon5, password: 1q2w3e4r5t"
    val replacementResult = regex.replace(input, replacement = "xxx")
    println("Initial input: '$input'")
    println("Anonymized input: '$replacementResult'")
//sampleEnd
}
```
{kotlin-runnable="true" id="replace-occurrences-kotlin"}

## 分割字串 {id="split-a-string"}

在 Java 中，要使用句點字元 (`.`) 分割字串，需要使用跳脫字元 (`\\`)。
這是因為 `String` 類別的 [split()](https://docs.oracle.com/en/java/javase/11/docs/api/java.base/java/lang/String.html#split(java.lang.String)) 函式接受正規表示式作為引數：

```java
// Java
System.out.println(Arrays.toString("Sometimes.text.should.be.split".split("\\.")));
```
{id="split-string-java"}

在 Kotlin 中，使用 Kotlin 函式 [split()](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.text/split.html)，它接受分隔符號的可變參數作為輸入參數：

```kotlin
fun main() {
//sampleStart
    // Kotlin
    println("Sometimes.text.should.be.split".split("."))
//sampleEnd
}
```
{kotlin-runnable="true" id="split-string-kotlin"}

如果需要使用正規表示式進行分割，請使用接受 `Regex` 作為參數的多載 `split()` 版本。

## 取得子字串 {id="take-a-substring"}

在 Java 中，你可以使用 [substring()](https://docs.oracle.com/en/java/javase/11/docs/api/java.base/java/lang/String.html#substring(int)) 函式，它接受一個包含起始字元的索引，從該處開始擷取子字串。
若要取得該字元之後的子字串，需要遞增該索引：

```java
// Java
String input = "What is the answer to the Ultimate Question of Life, the Universe, and Everything? 42";
String answer = input.substring(input.indexOf("?") + 1);
System.out.println(answer);
```
{id="take-substring-java"}

在 Kotlin 中，你可以使用 [substringAfter()](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.text/substring-after.html) 函式，而不需要計算要擷取子字串之目標字元的索引：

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

此外，你還可以取得某個字元最後一次出現之後的子字串：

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

## 使用多行字串 {id="use-multiline-strings"}

在 Java 15 之前，有幾種建立多行字串的方法。例如使用 `String` 類別的 [join()](https://docs.oracle.com/en/java/javase/11/docs/api/java.base/java/lang/String.html#join(java.lang.CharSequence,java.lang.CharSequence...)) 函式：

```java
// Java
String lineSeparator = System.getProperty("line.separator");
String result = String.join(lineSeparator,
       "Kotlin",
       "Java");
System.out.println(result);
```
{id="join-strings-11-java"}

Java 15 中推出了[文字區塊 (Text Blocks)](https://docs.oracle.com/en/java/javase/15/text-blocks/index.html)。
有一點需要記住：如果你印出多行字串且三重引號位於下一行，輸出中將會多出一行空白行：

```java
// Java
String result = """
    Kotlin
       Java
    """;
System.out.println(result);
```
{id="join-strings-15-java"}

輸出如下：

![Java 15 multiline output](java-15-multiline-output.png){width=700}

如果將三重引號放在與最後一個單詞同一行，這種行為差異就會消失。

在 Kotlin 中，你可以將引號放在新的一行來格式化字串，並且輸出中不會有多餘的空白行。
每一行最左側的非空白字元決定了該行的開頭。與 Java 的區別在於 Java 會自動修剪縮排，而在 Kotlin 中你應該明確呼叫：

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

輸出如下：

![Kotlin multiline output](kotlin-multiline-output.png){width=700}

若要保留額外的空白行，你應該明確在多行字串中加入該空白行。

在 Kotlin 中，你還可以使用 [trimMargin()](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.text/trim-margin.html) 函式來自訂縮排：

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

進一步了解[多行字串](coding-conventions.md#strings)。

## 下一步？ {id="what-s-next"}

* 瀏覽其他 [Kotlin 慣用語 (idioms)](idioms.md)。
* 了解如何使用 [Java 到 Kotlin 轉換器](mixing-java-kotlin-intellij.md#convert-java-files-to-kotlin)將現有的 Java 程式碼轉換為 Kotlin。

如果你有喜愛的慣用寫法，歡迎發送提取要求 (Pull Request) 與我們分享。