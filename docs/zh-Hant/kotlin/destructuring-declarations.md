[//]: # (title: 解構宣告)

你可以使用_解構宣告_將物件_解構_為多個變數。

解構宣告有兩種類型：

* [_基於名稱的解構_](#name-based-destructuring)：變數依名稱與屬性配對。
* [_基於位置的解構_](#position-based-destructuring)：變數對應到 `componentN()` 函式的順序。

你可以使用簡短形式或明確形式來解構物件。

若要使用簡短形式解構物件，請在圓括號內一起宣告變數：

```kotlin
val (name, age) = person
```

根據設定的模式，簡短形式會依位置或依名稱來配對變數。
欲了解更多資訊，請參閱[設定簡短形式解構](#configure-short-form-destructuring)。

若要使用明確形式解構物件，請分別宣告每個變數：

```kotlin
// 依名稱將變數與屬性配對
(val name, val age) = person

// 依位置將變數與組件配對
[val name, val age] = person
```

## 基於名稱的解構 {id="name-based-destructuring"}

> 欲了解更多關於基於名稱解構的資訊，請參閱該功能的 [KEEP](https://github.com/Kotlin/KEEP/blob/main/proposals/KEEP-0438-name-based-destructuring.md)。
>
{style="tip"}

在基於名稱的解構宣告中，屬性名稱決定了哪些屬性值會指派給變數：

```kotlin
(val name, var age) = person
```

此宣告等同於：

```kotlin
val name = person.name
var age = person.age
```

變數名稱與屬性名稱不一定要相同。
你可以在明確形式中透過在 `=` 前面指定變數名稱、在後面指定屬性名稱，來宣告具有不同名稱的變數：

```kotlin
(val personName = name, var personAge = age) = person
```

這在例如從基於位置的解構遷移到基於名稱的解構時非常有用。

由於變數是依名稱與屬性配對，它們在宣告中的順序不會影響擷取出來的值：

```kotlin
data class User(val username: String, val email: String)

fun main() {
    val user = User("alice", "alice@example.com")

    // 使用明確形式的基於名稱解構
    (val mail = email, val name = username) = user

    println(name)
    // alice

    println(mail)
    // alice@example.com
}
```
{kotlin-runnable="true" kotlin-min-compiler-version="2.5.0"}

## 基於位置的解構 {id="position-based-destructuring"}

若要使用基於位置的解構，請在方括號內宣告每個變數：

```kotlin
[val name, val age] = person
```

此宣告等同於：

```kotlin
val name = person.component1()
val age = person.component2()
```

`componentN()` 函式遵循 Kotlin 中廣泛使用的_慣例原則_，例如 `+` 和 `*` 等運算子，以及 `for` 迴圈。
任何物件都可以放在基於位置的解構宣告右側，只要可以在其上呼叫所需數量的 `componentN()` 函式即可。

> 若要在解構宣告中使用 `componentN()` 函式，請使用 `operator` 關鍵字標記它。
>
{style="note"}

### 解構宣告與 Map {id="destructuring-declarations-and-maps"}

Map 項目具有定義好的鍵值順序，因此你可以透過基於位置的解構來遍歷 Map：

```kotlin
for ((key, value) in map) {
    // 使用鍵與值
}
```

這是可行的，因為標準函式庫為 `Map` 提供了 `iterator()` 函式，並為 `Map.Entry` 提供了 `component1()` 與 `component2()` 函式：

```kotlin
operator fun <K, V> Map<K, V>.iterator(): Iterator<Map.Entry<K, V>> = entrySet().iterator()
operator fun <K, V> Map.Entry<K, V>.component1() = getKey()
operator fun <K, V> Map.Entry<K, V>.component2() = getValue()
```

### 未使用的變數 {id="unused-variables"}

如果你在基於位置的解構宣告中不需要某個變數，可以用底線取代其名稱：

```kotlin
val (_, status) = getResult()
```

當你以這種方式略過變數時，Kotlin 不會呼叫對應的 `componentN()` 函式。

## 在 `for` 迴圈中的解構宣告 {id="destructuring-declarations-in-for-loops"}

你可以使用解構宣告為 `for` 迴圈中的每個元素宣告變數：

```kotlin
data class Person(val name: String, val age: Int)

fun main() {
    val people = listOf(
        Person("Alice", 29),
        Person("Bob", 31)
    )

    // 依屬性名稱解構每個元素
    for ((val name, val age) in people) {
        println("$name is $age years old")
    }

    val scores = mapOf("Alice" to 10, "Bob" to 8)

    // 依位置解構每個 Map 項目
    for ([name, score] in scores) {
        println("$name: $score")
    }
}
```
{kotlin-runnable="true" kotlin-min-compiler-version="2.5.0"}

在每次反覆運算中，該宣告會解構集合中的下一個元素。

## 從函式回傳兩個值 {id="return-two-values-from-a-function"}

如果你需要從函式回傳兩個相關的值，可以將它們儲存在資料類別中並回傳其執行個體：

```kotlin
enum class Status {
    SUCCESS
}

data class Result(val result: Int, val status: Status)

fun calculateResult(): Result = Result(42, Status.SUCCESS)

fun main() {
    val calculation = calculateResult()

    // 使用具描述性的 result 屬性
    println(calculation.result)
    // 42

    // 使用具描述性的 status 屬性
    println(calculation.status)
    // SUCCESS

    (val result, val status) = calculation
    println("$result: $status")
    // 42: SUCCESS
}
```
{kotlin-runnable="true" kotlin-min-compiler-version="2.5.0"}

雖然你也可以回傳 `Pair` 並依位置對其進行解構，但其屬性具有通用的名稱 `first` 與 `second`：

```kotlin
enum class Status {
    SUCCESS
}

//sampleStart
fun calculateResult(): Pair<Int, Status> = 42 to Status.SUCCESS

fun main() {
    val calculation = calculateResult()
    
    // 使用通用的 first 屬性
    println(calculation.first)
    // 42

    // 使用通用的 second 屬性
    println(calculation.second)
    // SUCCESS

    val [result, status] = calculation
    println("$result: $status")
    // 42: SUCCESS
//sampleEnd
}
```
{kotlin-runnable="true" kotlin-min-compiler-version="2.5.0"}

## 在 Lambda 中的解構宣告 {id="destructuring-declarations-in-lambdas"}

你可以對 Lambda 參數使用解構宣告。

若要依位置解構 Lambda 參數，請使用定義了所需 `componentN()` 函式的型別，例如 `Pair` 或 `Map.Entry`：

```kotlin
fun main() {
    val map = mapOf(1 to "one", 2 to "two")

    // 使用一般 Lambda 參數
    val firstResult = map.map { entry ->
        "${entry.key}: ${entry.value}"
    }

    // 解構 Lambda 參數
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

當你解構 Lambda 參數時，它仍被計為單一參數：

```kotlin
{ a -> ... }           // 一個參數
{ a, b -> ... }        // 兩個參數
{ [a, b] -> ... }      // 一個依位置解構的參數
{ [a, b], c -> ... }   // 一個解構參數和一個一般參數
```

你可以為整個解構參數或個別變數指定型別：

```kotlin
map.mapValues { [_, value]: Map.Entry<Int, String> -> "$value!" }

map.mapValues { [_, value: String] -> "$value!" }
```

## 設定簡短形式解構 {id="configure-short-form-destructuring"}

`-Xname-based-destructuring` 編譯器選項控制以圓括號包覆的簡短形式宣告要使用基於位置還是基於名稱的解構：

* `only-syntax` 對圓括號簡短形式使用基於位置的解構（預設）。
* `name-mismatch` 對圓括號簡短形式使用基於位置的解構，並在用於資料類別的變數名稱與其屬性名稱不符時回報警告。
* `complete` 對圓括號簡短形式使用基於名稱的解構。

`name-mismatch` 和 `complete` 模式屬於[實驗性 (Experimental)](components-stability.md#stability-levels-explained)。
若要啟用，請將 `-Xname-based-destructuring` 編譯器選項新增至你的組建組態檔案中，並以該模式名稱作為其值：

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

> 在啟用 `complete` 模式之前，請先審查並解決在 `name-mismatch` 模式下回報的警告。
> 這些警告會指出編譯器在 `complete` 模式下會以不同方式解讀哪些解構宣告，並包含重寫這些宣告的建議。
>
{style="tip"}

如果你使用 `complete` 模式，帶有圓括號的簡短形式解構語法將會依屬性名稱來配對變數，而不是依賴位置：

```kotlin
val (email, username) = user
```