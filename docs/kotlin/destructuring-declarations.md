[//]: # (title: 析构声明)

你可以通过*析构声明*将一个对象*析构*为多个变量。

析构声明有两种类型：

* [_基于名称的析构_](#name-based-destructuring)，变量按名称匹配属性。
* [_基于位置的析构_](#position-based-destructuring)，变量对应于 `componentN()` 函数的顺序。

你可以使用简短形式或显式形式来析构对象。

若要使用简短形式析构对象，请在圆括号内一起声明变量：

```kotlin
val (name, age) = person
```

根据配置的模式，简短形式会按位置或按名称匹配变量。
有关更多信息，请参阅[配置简短形式析构](#configure-short-form-destructuring)。

若要使用显式形式析构对象，请分别声明各个变量：

```kotlin
// 按名称将变量匹配到属性
(val name, val age) = person

// 按位置将变量匹配到组件
[val name, val age] = person
```

## 基于名称的析构 {id="name-based-destructuring"}

> 有关基于名称的析构的更多信息，请参阅该功能的 [KEEP](https://github.com/Kotlin/KEEP/blob/main/proposals/KEEP-0438-name-based-destructuring.md)。
>
{style="tip"}

在基于名称的析构声明中，属性名称决定了将哪些属性值赋给变量：

```kotlin
(val name, var age) = person
```

该声明等价于：

```kotlin
val name = person.name
var age = person.age
```

变量名与属性名不必完全一致。
你可以在显式形式中声明具有不同名称的变量，方法是在 `=` 之前指定变量名，在其后指定属性名：

```kotlin
(val personName = name, var personAge = age) = person
```

例如，这在从基于位置的析构迁移到基于名称的析构时非常有用。

由于变量按名称匹配属性，因此它们在声明中的顺序不会影响提取哪些值：

```kotlin
data class User(val username: String, val email: String)

fun main() {
    val user = User("alice", "alice@example.com")

    // 使用显式形式的基于名称的析构
    (val mail = email, val name = username) = user

    println(name)
    // alice

    println(mail)
    // alice@example.com
}
```
{kotlin-runnable="true" kotlin-min-compiler-version="2.5.0"}

## 基于位置的析构 {id="position-based-destructuring"}

若要使用基于位置的析构，请在方括号内声明各个变量：

```kotlin
[val name, val age] = person
```

该声明等价于：

```kotlin
val name = person.component1()
val age = person.component2()
```

`componentN()` 函数遵循 Kotlin 中广泛使用的*约定原则*（例如 `+` 和 `*` 等运算符，以及 `for` 循环）。
任何内容都可以位于基于位置的析构声明的右侧，只要可以在其上调用所需数量的 `componentN()` 函数即可。

> 若要在析构声明中使用 `componentN()` 函数，需使用 `operator` 关键字对其进行标记。
>
{style="note"}

### 析构声明与 Map {id="destructuring-declarations-and-maps"}

Map 条目具有明确的键值顺序，因此你可以使用基于位置的析构来遍历 Map：

```kotlin
for ((key, value) in map) {
    // 使用 key 和 value
}
```

这样之所以可行，是因为标准库为 `Map` 提供了 `iterator()` 函数，并为 `Map.Entry` 提供了 `component1()` 和 `component2()` 函数：

```kotlin
operator fun <K, V> Map<K, V>.iterator(): Iterator<Map.Entry<K, V>> = entrySet().iterator()
operator fun <K, V> Map.Entry<K, V>.component1() = getKey()
operator fun <K, V> Map.Entry<K, V>.component2() = getValue()
```

### 未使用的变量 {id="unused-variables"}

如果你在基于位置的析构声明中不需要某个变量，可以用下划线替换其名称：

```kotlin
val (_, status) = getResult()
```

以这种方式跳过变量时，Kotlin 不会调用对应的 `componentN()` 函数。

## `for` 循环中的析构声明 {id="destructuring-declarations-in-for-loops"}

你可以使用析构声明为 `for` 循环中的每个元素声明变量：

```kotlin
data class Person(val name: String, val age: Int)

fun main() {
    val people = listOf(
        Person("Alice", 29),
        Person("Bob", 31)
    )

    // 按属性名称析构每个元素
    for ((val name, val age) in people) {
        println("$name is $age years old")
    }

    val scores = mapOf("Alice" to 10, "Bob" to 8)

    // 按位置析构每个 Map 条目
    for ([name, score] in scores) {
        println("$name: $score")
    }
}
```
{kotlin-runnable="true" kotlin-min-compiler-version="2.5.0"}

在每次迭代中，该声明都会析构集合中的下一个元素。

## 从函数返回两个值 {id="return-two-values-from-a-function"}

如果你需要从函数返回两个相关的值，可以将它们存储在数据类中并返回其实例：

```kotlin
enum class Status {
    SUCCESS
}

data class Result(val result: Int, val status: Status)

fun calculateResult(): Result = Result(42, Status.SUCCESS)

fun main() {
    val calculation = calculateResult()

    // 使用具有描述性的 result 属性
    println(calculation.result)
    // 42

    // 使用具有描述性的 status 属性
    println(calculation.status)
    // SUCCESS

    (val result, val status) = calculation
    println("$result: $status")
    // 42: SUCCESS
}
```
{kotlin-runnable="true" kotlin-min-compiler-version="2.5.0"}

虽然你也可以返回一个 `Pair` 并按位置对其进行析构，但它的属性使用的是通用名称 `first` 和 `second`：

```kotlin
enum class Status {
    SUCCESS
}

//sampleStart
fun calculateResult(): Pair<Int, Status> = 42 to Status.SUCCESS

fun main() {
    val calculation = calculateResult()
    
    // 使用通用的 first 属性
    println(calculation.first)
    // 42

    // 使用通用的 second 属性
    println(calculation.second)
    // SUCCESS

    val [result, status] = calculation
    println("$result: $status")
    // 42: SUCCESS
//sampleEnd
}
```
{kotlin-runnable="true" kotlin-min-compiler-version="2.5.0"}

## lambda 中的析构声明 {id="destructuring-declarations-in-lambdas"}

你可以在 lambda 形参中使用析构声明。

若要按位置析构 lambda 形参，请使用定义了所需 `componentN()` 函数的类型，例如 `Pair` 或 `Map.Entry`：

```kotlin
fun main() {
    val map = mapOf(1 to "one", 2 to "two")

    // 使用常规 lambda 形参
    val firstResult = map.map { entry ->
        "${entry.key}: ${entry.value}"
    }

    // 析构 lambda 形参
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

当你析构 lambda 形参时，它仍然计为一个形参：

```kotlin
{ a -> ... }           // 一个形参
{ a, b -> ... }        // 两个形参
{ [a, b] -> ... }      // 按位置析构的一个形参
{ [a, b], c -> ... }   // 一个析构形参和一个常规形参
```

你可以为整个析构形参指定类型，也可以为单个变量指定类型：

```kotlin
map.mapValues { [_, value]: Map.Entry<Int, String> -> "$value!" }

map.mapValues { [_, value: String] -> "$value!" }
```

## 配置简短形式析构 {id="configure-short-form-destructuring"}

`-Xname-based-destructuring` 编译器选项用于控制使用圆括号的简短形式声明是使用基于位置的析构还是基于名称的析构：

* `only-syntax` 对带圆括号的简短形式使用基于位置的析构（默认）。
* `name-mismatch` 对带圆括号的简短形式使用基于位置的析构，并在用于数据类的变量名与其属性名不匹配时报告警告。
* `complete` 对带圆括号的简短形式使用基于名称的析构。

`name-mismatch` 和 `complete` 模式处于[实验性阶段](components-stability.md#stability-levels-explained)。
若要启用，请将 `-Xname-based-destructuring` 编译器选项添加到构建配置文件中，并以模式名称作为其值：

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

> 在启用 `complete` 模式之前，请检查并解决在 `name-mismatch` 模式下报告的警告。
> 这些警告会指出编译器在 `complete` 模式下会对哪些析构声明产生不同的解释，并提供重写这些声明的建议。
>
{style="tip"}

如果使用 `complete` 模式，带圆括号的简短形式析构语法会将变量与属性名相匹配，而不是依赖于位置：

```kotlin
val (email, username) = user
```