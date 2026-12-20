[//]: # (title: Java 与 Kotlin 中的为 null 性)

<web-summary>了解如何将可为 null 的结构从 Java 迁移到 Kotlin。本指南涵盖了 Kotlin 对可空类型的支持、Kotlin 如何处理来自 Java 的为 null 性注解等内容。</web-summary>

_为 null 性 (Nullability)_ 是指变量持有 `null` 值的能力。
当变量包含 `null` 时，尝试对该变量进行解引用会导致 `NullPointerException`。
有许多编写代码的方法可以最大限度地降低遇到空指针异常的概率。

本指南涵盖了 Java 和 Kotlin 在处理可能为 null 的变量时的方法差异。
它将帮助你从 Java 迁移到 Kotlin，并以纯正的 Kotlin 风格编写代码。

> 你也可以使用我们[准备好的技能 (skill)](https://github.com/Kotlin/kotlin-agent-skills/blob/main/skills/kotlin-tooling-java-to-kotlin/SKILL.md)，将 Java 源文件的转换工作交给自选的 AI Agent。
> 请记住，AI 的处理结果并不完全可预测。
>
{style="tip"}

本指南的第一部分涵盖了最重要的差异——Kotlin 对可空类型的支持以及 Kotlin 如何处理[来自 Java 代码的类型](#platform-types)。第二部分从[检查函数调用的结果](#checking-the-result-of-a-function-call)开始，通过几个具体案例来解释某些差异。

[详细了解 Kotlin 中的空安全](null-safety.md)。

## 对可空类型的支持 {id="support-for-nullable-types"}

Kotlin 与 Java 类型系统之间最重要的区别在于 Kotlin 对[可空类型](null-safety.md)的显式支持。
这是一种指明哪些变量可能持有 `null` 值的方式。
如果一个变量可以为 `null`，那么在该变量上调用方法是不安全的，因为这可能会导致 `NullPointerException`。
Kotlin 在编译时禁止此类调用，从而防止了许多潜在的异常。
在运行时，可空类型的对象和不可空类型的对象受到相同对待：
可空类型并不是不可空类型的包装器。所有检查都在编译时执行。
这意味着在 Kotlin 中使用可空类型几乎没有运行时开销。

> 我们说“几乎”，是因为即使确实生成了[内建 (intrinsic)](https://en.wikipedia.org/wiki/Intrinsic_function) 检查，它们的开销也是微乎其微的。
>
{style="note"}

在 Java 中，如果不编写 null 检查，方法可能会抛出 `NullPointerException`：

```java
// Java
int stringLength(String a) {
    return a.length();
}

void main() {
    stringLength(null); // 抛出 `NullPointerException`
}
```
{id="get-length-of-null-java"}

此调用将产生以下输出：

```java
java.lang.NullPointerException: Cannot invoke "String.length()" because "a" is null
    at test.java.Nullability.stringLength(Nullability.java:8)
    at test.java.Nullability.main(Nullability.java:12)
    at java.base/java.util.ArrayList.forEach(ArrayList.java:1511)
    at java.base/java.util.ArrayList.forEach(ArrayList.java:1511)
```

在 Kotlin 中，除非显式将其标记为可空，否则所有常规类型默认都是不可空的。
如果你不期望 `a` 为 `null`，请按如下方式声明 `stringLength()` 函数：

```kotlin
// Kotlin
fun stringLength(a: String) = a.length
```
{id="get-length-kotlin"}

形参 `a` 具有 `String` 类型，在 Kotlin 中这意味着它必须始终包含 `String` 实例，并且不能包含 `null`。
Kotlin 中的可空类型使用问号 `?` 标记，例如 `String?`。
如果 `a` 是 `String`，那么在运行时发生 `NullPointerException` 的情况是不可能的，因为编译器会强制执行规则，要求 `stringLength()` 的所有实参都不能为 `null`。

尝试将 `null` 值传递给 `stringLength(a: String)` 函数将导致编译时错误：“Null can not be a value of a non-null type String”：

![向不可空函数传递 null 发生错误](passing-null-to-function.png){width=700}

如果你希望该函数支持任何实参（包括 `null`），请在实参类型后面使用问号 `String?`，并在函数体内部进行检查以确保实参的值不为 `null`：

```kotlin
// Kotlin
fun stringLength(a: String?): Int = if (a != null) a.length else 0
```
{id="get-length-of-null-kotlin"}

检查成功通过后，在编译器执行检查的作用域内，编译器会将该变量视为不可空类型 `String`。

如果你不执行此检查，代码将无法编译并提示以下消息：
“Only [safe (?.)](null-safety.md#safe-call-operator) or [non-nullable asserted (!!.) calls](null-safety.md#not-null-assertion-operator) are allowed
on a [nullable receiver](extensions.md#nullable-receivers) of type String?”。

你可以将其写得更简短——使用[安全调用运算符 ?.（if-not-null 简写）](idioms.md#if-not-null-shorthand)，它允许你将 null 检查和方法调用合并为单个操作：

```kotlin
// Kotlin
fun stringLength(a: String?): Int = a?.length ?: 0
```
{id="get-length-of-null-shorter-kotlin"}

## 平台类型 {id="platform-types"}

在 Java 中，可以使用注解来表明变量是否可以为 `null`。
此类注解不是标准库的一部分，但你可以单独添加它们。
例如，你可以使用 JetBrains 注解 `@Nullable` 和 `@NotNull`（来自 `org.jetbrains.annotations` 软件包），来自 [JSpecify](https://jspecify.dev/) 的注解（`org.jspecify.annotations`），或来自 Eclipse 的注解（`org.eclipse.jdt.annotation`）。
当你在[从 Kotlin 代码调用 Java 代码](java-interop.md#nullability-annotations)时，Kotlin 可以识别此类注解，并根据其注解处理类型。

如果你的 Java 代码没有这些注解，Kotlin 会将 Java 类型视为*平台类型 (platform types)*。
但由于 Kotlin 没有此类类型的为 null 性信息，其编译器将允许对其执行所有操作。
你需要自行决定是否执行 null 检查，因为：

* 就像在 Java 中一样，如果尝试对 `null` 执行操作，你将遇到 `NullPointerException`。
* 编译器不会高亮显示任何冗余的 null 检查，而在通常情况下，当你对不可空类型的值执行 null 安全操作时编译器会进行高亮显示。

详细了解[在 Kotlin 中调用 Java 时的空安全与平台类型](java-interop.md#null-safety-and-platform-types)。

## 对绝对不可空类型的支持 {id="support-for-definitely-non-nullable-types"}

在 Kotlin 中，如果要重写包含 `@NotNull` 实参的 Java 方法，你需要使用 Kotlin 的绝对不可空类型。

例如，考虑 Java 中的这个 `load()` 方法：

```java
import org.jetbrains.annotations.*;

public interface Game<T> {
  public T save(T x) {}
  @NotNull
  public T load(@NotNull T x) {}
}
```

要在 Kotlin 中成功重写 `load()` 方法，需要将 `T1` 声明为绝对不可空 (`T1 & Any`)：

```kotlin
interface ArcadeGame<T1> : Game<T1> {
  override fun save(x: T1): T1
  // T1 是绝对不可空的
  override fun load(x: T1 & Any): T1 & Any
}
```

详细了解[绝对不可空](generics.md#definitely-non-nullable-types)的泛型类型。

## 检查函数调用的结果 {id="checking-the-result-of-a-function-call"}

需要检查 `null` 的最常见情况之一是从函数调用获取结果时。

在以下示例中，有两个类：`Order` 和 `Customer`。`Order` 持有对 `Customer` 实例的引用。`findOrder()` 函数返回 `Order` 类的一个实例，如果找不到订单则返回 `null`。目标是处理所检索订单的客户实例。

以下是 Java 中的类：

```java
//Java
record Order (Customer customer) {}

record Customer (String name) {}
```

在 Java 中，调用该函数并对结果进行非 null 检查，以继续解引用所需的属性：

```java
// Java
Order order = findOrder();

if (order != null) {
    processCustomer(order.getCustomer());
}
```
{id="process-customer-if-not-null-java"}

将上述 Java 代码直接转换为 Kotlin 代码的结果如下：

```kotlin
// Kotlin
data class Order(val customer: Customer)

data class Customer(val name: String)

val order = findOrder()

// 直接转换
if (order != null){
    processCustomer(order.customer)
}
```
{id="process-customer-if-not-null-kotlin"}

将[安全调用运算符 `?.`（if-not-null 简写）](idioms.md#if-not-null-shorthand)与标准库中的任一[作用域函数](scope-functions.md)结合使用。通常使用 `let` 函数来完成此操作：

```kotlin
// Kotlin
val order = findOrder()

order?.let {
    processCustomer(it.customer)
}
```
{id="process-customer-with-let-kotlin"}

以下是相同逻辑的更简短版本：

```kotlin
// Kotlin
findOrder()?.customer?.let(::processCustomer)
```
{id="process-customer-with-let-short-kotlin"}

## 使用默认值替代 null {id="default-values-instead-of-null"}

检查 `null` 通常与[设置默认值](functions.md#parameters-with-default-values)结合使用，以应对 null 检查成立的情况。

带有 null 检查的 Java 代码：

```java
// Java
Order order = findOrder();
if (order == null) {
    order = new Order(new Customer("Antonio"))
}
```
{id="default-value-instead-of-null-java"}

要在 Kotlin 中表达相同的逻辑，请使用 [Elvis 运算符（if-not-null-else 简写）](null-safety.md#elvis-operator)：

```kotlin
// Kotlin
val order = findOrder() ?: Order(Customer("Antonio"))
```
{id="default-value-instead-of-null-kotlin"}

## 返回值或 null 的函数 {id="functions-returning-a-value-or-null"}

在 Java 中，处理列表元素时需要格外小心。在尝试使用某个索引处的元素之前，应始终检查该索引处是否存在元素：

```java
// Java
var numbers = new ArrayList<Integer>();
numbers.add(1);
numbers.add(2);

System.out.println(numbers.get(0));
//numbers.get(5) // 异常！
```
{id="functions-returning-null-java"}

Kotlin 标准库通常提供名称能表明是否可能返回 `null` 值的函数。这在集合 API 中尤为常见：

```kotlin
fun main() {
//sampleStart
    // Kotlin
    // 与 Java 相同的代码：
    val numbers = listOf(1, 2)
    
    println(numbers[0])  // 如果集合为空，可能会抛出 IndexOutOfBoundsException
    //numbers.get(5)     // 异常！

    // 更多功能：
    println(numbers.firstOrNull())
    println(numbers.getOrNull(5)) // null
//sampleEnd
}
```
{kotlin-runnable="true" id="functions-returning-null-kotlin"}

## 聚合操作 {id="aggregate-operations"}

当需要获取最大元素（如果没有元素则获取 `null`）时，在 Java 中通常会使用 [Stream API](https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/util/stream/package-summary.html)：

```java
// Java
var numbers = new ArrayList<Integer>();
var max = numbers.stream().max(Comparator.naturalOrder()).orElse(null);
System.out.println("Max: " + max);
```
{id="aggregate-functions-java"}

在 Kotlin 中，使用[聚合操作](collection-aggregate.md)：

```kotlin
// Kotlin
val numbers = listOf<Int>()
println("Max: ${numbers.maxOrNull()}")
```
{id="aggregate-functions-kotlin"}

详细了解 [Java 与 Kotlin 中的集合](java-to-kotlin-collections-guide.md)。

## 安全地转换类型 {id="casting-types-safely"}

当需要安全地转换类型时，在 Java 中可以使用 `instanceof` 运算符，然后检查其是否成功：

```java
// Java
int getStringLength(Object y) {
    return y instanceof String x ? x.length() : -1;
}

void main() {
    System.out.println(getStringLength(1)); // 输出 `-1`
}
```
{id="casting-types-java"}

为了在 Kotlin 中避免异常，请使用[安全转换运算符](typecasts.md#unsafe-cast-operator) `as?`，该运算符在失败时返回 `null`：

```kotlin
// Kotlin
fun main() {
    println(getStringLength(1)) // 输出 `-1`
}

fun getStringLength(y: Any): Int {
    val x: String? = y as? String // null
    return x?.length ?: -1 // 返回 -1，因为 `x` 为 null
}
```
{kotlin-runnable="true" id="casting-types-kotlin"}

> 在上面的 Java 示例中，函数 `getStringLength()` 返回基本类型 `int` 的结果。
要使其返回 `null`，可以使用[_装箱_类型](https://docs.oracle.com/javase/tutorial/java/data/autoboxing.html) `Integer`。
然而，让此类函数返回一个负值然后检查该值在资源利用上更高效——无论如何你都要进行检查，但这种方式不会执行额外的装箱操作。
>
{style="note"}

将 Java 代码迁移到 Kotlin 时，最初可能希望将常规转换运算符 `as` 与可空类型配合使用，以保留代码的原始语义。但是，我们建议改造代码以使用安全转换运算符 `as?`，从而获得更安全且更符合习惯的做法。例如，假设有以下 Java 代码：

```java
public class UserProfile {
    Object data;

    public static String getUsername(UserProfile profile) {
        if (profile == null) {
            return null;
        }
        return (String) profile.data;
    }
}
```

使用 `as` 运算符直接迁移会得到：

```kotlin
class UserProfile(var data: Any? = null)

fun getUsername(profile: UserProfile?): String? {
    if (profile == null) {
        return null
    }
    return profile.data as String?
}
```

此处，`profile.data` 通过 `as String?` 转换为可空字符串。

我们建议更进一步，使用 `as? String` 安全地转换该值。此方法在失败时返回 `null`，而不是抛出 `ClassCastException`：

```kotlin
class UserProfile(var data: Any? = null)

fun getUsername(profile: UserProfile?): String? =
  profile?.data as? String
```

该版本将 `if` 表达式替换为[安全调用运算符](null-safety.md#safe-call-operator) `?.`，在尝试转换之前安全地访问 data 属性。

## 后续步骤 {id="what-s-next"}

* 浏览其他 [Kotlin 惯用法](idioms.md)。
* 了解如何使用 [Java 到 Kotlin (J2K) 转换器](mixing-java-kotlin-intellij.md#convert-java-files-to-kotlin)将现有 Java 代码转换为 Kotlin。
* 查看其他迁移指南：
  * [Java 与 Kotlin 中的字符串](java-to-kotlin-idioms-strings.md)
  * [Java 与 Kotlin 中的集合](java-to-kotlin-collections-guide.md)

如果你有喜欢的惯用法，欢迎通过提交拉取请求与我们分享！