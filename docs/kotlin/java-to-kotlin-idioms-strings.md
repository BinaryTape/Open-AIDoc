[//]: # (title: Java 与 Kotlin 中的字符串)

<web-summary>了解如何从 Java String 迁移到 Kotlin String。本指南涵盖了 Java StringBuilder、字符串串联与拆分、多行字符串、Stream 以及其他主题。</web-summary>

本指南包含了在 Java 和 Kotlin 中处理字符串典型任务的示例。
它将帮助你从 Java 迁移到 Kotlin，并以纯正的 Kotlin 方式编写代码。

> 你还可以使用我们[准备好的技能](https://github.com/Kotlin/kotlin-agent-skills/blob/main/skills/kotlin-tooling-java-to-kotlin/SKILL.md)，将 Java 源文件的转换工作交给自选的 AI Agent 处理。
> 请注意，AI 处理的结果并非完全可预测。
>
{style="tip"}

## 字符串串联 {id="concatenate-strings"}

在 Java 中，可以通过以下方式实现：

```java
// Java
String name = "Joe";
System.out.println("Hello, " + name);
System.out.println("Your name is " + name.length() + " characters long");
```
{id="concatenate-strings-java"}

在 Kotlin 中，可以在变量名前使用美元符号（`$`）将该变量的值插值到字符串中：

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

对于复杂的表达式，可以通过用花括号将其包裹来进行插值，例如 `${name.length}`。
详细了解请参阅[字符串模板](strings.md#string-templates)。

## 构建字符串 {id="build-a-string"}

在 Java 中，可以使用 [StringBuilder](https://docs.oracle.com/en/java/javase/11/docs/api/java.base/java/lang/StringBuilder.html)：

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

在 Kotlin 中，使用 [buildString()](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.text/build-string.html)——这是一个[内联函数](inline-functions.md)，它接受一段用于构造字符串的逻辑作为 lambda 实参：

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

在底层，`buildString` 使用了与 Java 相同的 `StringBuilder` 类，并且你可以在 [lambda](lambdas.md#function-literals-with-receiver) 内部通过隐式的 `this` 来访问它。

详细了解 [lambda 编码规范](coding-conventions.md#lambdas)。

## 从集合项创建字符串 {id="create-a-string-from-collection-items"}

在 Java 中，可以使用 [Stream API](https://docs.oracle.com/en/java/javase/11/docs/api/java.base/java/util/stream/package-summary.html) 对元素进行过滤、映射并收集：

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

在 Kotlin 中，使用 [joinToString()](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.collections/join-to-string.html) 函数，Kotlin 为每个 List 都定义了该函数：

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

> 在 Java 中，如果你希望分隔符与后续项之间有空格，需要显式地在分隔符中添加空格。
>
{style="note"}

详细了解 [joinToString()](collection-transformations.md#string-representation) 的用法。

## 字符串为空白时设置默认值 {id="set-default-value-if-the-string-is-blank"}

在 Java 中，可以使用[三元条件运算符](https://en.wikipedia.org/wiki/%3F:)：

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

Kotlin 提供了内联函数 [ifBlank()](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.text/if-blank.html)，它接受默认值作为实参：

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

## 替换字符串开头与结尾的字符 {id="replace-characters-at-the-beginning-and-end-of-a-string"}

在 Java 中，可以使用 [replaceAll()](https://docs.oracle.com/en/java/javase/11/docs/api/java.base/java/lang/String.html#replaceAll(java.lang.String,java.lang.String)) 函数。
在此例中，`replaceAll()` 函数接受正则表达式 `^##` 和 `##$`，它们分别定义了以 `##` 开头和结尾的字符串：

```java
// Java
String input = "##place##holder##";
String result = input.replaceAll("^##|##$", "");
System.out.println(result);
```
{id="replace-characters-java"}

在 Kotlin 中，使用带有字符串分隔符 `##` 的 [removeSurrounding()](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.text/remove-surrounding.html) 函数：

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

## 替换匹配项 {id="replace-occurrences"}

在 Java 中，可以使用 [Pattern](https://docs.oracle.com/en/java/javase/11/docs/api/java.base/java/util/regex/Pattern.html) 和 [Matcher](https://docs.oracle.com/en/java/javase/11/docs/api/java.base/java/util/regex/Matcher.html) 类，例如用于混淆某些数据：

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

在 Kotlin 中，使用 [Regex](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.text/-regex/) 类简化正则表达式的使用。
此外，使用[多行字符串](strings.md#multiline-strings)可以通过减少反斜杠的数量来简化正则表达式模式：

```kotlin
fun main() {
//sampleStart
    // Kotlin
    val regex = Regex("""\w*\d+\w*""") // 多行字符串
    val input = "login: Pokemon5, password: 1q2w3e4r5t"
    val replacementResult = regex.replace(input, replacement = "xxx")
    println("Initial input: '$input'")
    println("Anonymized input: '$replacementResult'")
//sampleEnd
}
```
{kotlin-runnable="true" id="replace-occurrences-kotlin"}

## 拆分字符串 {id="split-a-string"}

在 Java 中，若要使用英文句点字符（`.`）拆分字符串，需要使用转义（`\\`）。
这是因为 `String` 类的 [split()](https://docs.oracle.com/en/java/javase/11/docs/api/java.base/java/lang/String.html#split(java.lang.String)) 函数接受正则表达式作为实参：

```java
// Java
System.out.println(Arrays.toString("Sometimes.text.should.be.split".split("\\.")));
```
{id="split-string-java"}

在 Kotlin 中，使用 Kotlin 函数 [split()](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.text/split.html)，它接受可变数量的分隔符作为输入形参：

```kotlin
fun main() {
//sampleStart
    // Kotlin
    println("Sometimes.text.should.be.split".split("."))
//sampleEnd
}
```
{kotlin-runnable="true" id="split-string-kotlin"}

如果需要使用正则表达式进行拆分，可以使用接受 `Regex` 作为形参的 `split()` 重载版本。

## 获取子字符串 {id="take-a-substring"}

在 Java 中，可以使用 [substring()](https://docs.oracle.com/en/java/javase/11/docs/api/java.base/java/lang/String.html#substring(int)) 函数，它接受开始截取子字符串的字符起始索引（包含）。
若要截取该字符之后的子字符串，需要将索引加 1：

```java
// Java
String input = "What is the answer to the Ultimate Question of Life, the Universe, and Everything? 42";
String answer = input.substring(input.indexOf("?") + 1);
System.out.println(answer);
```
{id="take-substring-java"}

在 Kotlin 中，使用 [substringAfter()](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.text/substring-after.html) 函数，无需计算目标字符之后的索引：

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

此外，你还可以获取某个字符最后一次出现之后的子字符串：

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

## 使用多行字符串 {id="use-multiline-strings"}

在 Java 15 之前，创建多行字符串有几种方法。例如，使用 `String` 类的 [join()](https://docs.oracle.com/en/java/javase/11/docs/api/java.base/java/lang/String.html#join(java.lang.CharSequence,java.lang.CharSequence...)) 函数：

```java
// Java
String lineSeparator = System.getProperty("line.separator");
String result = String.join(lineSeparator,
       "Kotlin",
       "Java");
System.out.println(result);
```
{id="join-strings-11-java"}

Java 15 中引入了[文本块 (text blocks)](https://docs.oracle.com/en/java/javase/15/text-blocks/index.html)。需要注意一点：如果你输出多行字符串并且三引号位于下一行，则会产生一个多余的空行：

```java
// Java
String result = """
    Kotlin
       Java
    """;
System.out.println(result);
```
{id="join-strings-15-java"}

输出结果：

![Java 15 multiline output](java-15-multiline-output.png){width=700}

如果将三引号放在与最后一个单词同一行，这种行为差异就会消失。

在 Kotlin 中，你可以将引号放在新行来排版字符串，并且输出中不会出现多余的空行。任何一行的最左侧字符决定了该行的起始位置。与 Java 的区别在于，Java 会自动去除缩进，而在 Kotlin 中需要显式执行：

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

输出结果：

![Kotlin multiline output](kotlin-multiline-output.png){width=700}

如果需要一个多余的空行，应该显式地将该空行添加到多行字符串中。

在 Kotlin 中，还可以使用 [trimMargin()](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.text/trim-margin.html) 函数来自定义缩进：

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

详细了解[多行字符串](coding-conventions.md#strings)。

## 后续步骤 {id="what-s-next"}

* 浏览其他 [Kotlin 惯用法](idioms.md)。
* 了解如何使用 [Java 到 Kotlin 转换器](mixing-java-kotlin-intellij.md#convert-java-files-to-kotlin)将现有 Java 代码转换为 Kotlin。

如果你有喜欢的惯用法，欢迎通过提交拉取请求来分享。