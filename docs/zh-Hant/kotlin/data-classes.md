[//]: # (title: 資料類別)

<web-summary>了解如何在 Kotlin 中使用資料類別、編譯器會產生哪些成員，以及何時該選擇具名資料類別而非 Pair 與 Triple。</web-summary>

*資料類別*（data class）是專門為了更輕鬆處理其所持有的資料而設計的類別。這遵循了*資料導向程式設計*（data-oriented programming）的方法。簡單的資料結構將資訊保存為純粹的值，並由獨立的函式對這些資料進行操作。可將資料類別用於儲存值，或在程式的不同部分之間傳遞值，例如：

* 來自資料庫或伺服器回應的使用者設定檔或其他實體。
* 使用者介面中的點、尺寸或顏色。
* 系統中命令或事件的描述。
* 具有多個值的結果，例如除法的商與餘數。

資料類別與[一般類別](classes.md)的差別在於，資料類別的執行個體是由其所持有的*資料*決定，而非執行個體的識別身分。這一點可以從資料類別所具備的[產生的函式](#generated-functions)中看出。印出資料類別的執行個體會顯示所有主屬性，且相等性確保持有相同資料的兩個執行個體在所有情況下都被視為相等。

與一般類別的執行個體一樣，資料類別執行個體也是物件。資料類別型別的變數持有對執行個體的參照。Kotlin 不保證堆疊或堆積配置，且資料類別既不是結構也不是值型別。如果你需要一個包裝單一值、且編譯器可以在不建立物件的情況下表示的型別，請改用[內嵌值類別](inline-classes.md)。

## 宣告資料類別 {id="declare-a-data-class"}

若要宣告資料類別，請在 `class` 前加上 `data` 關鍵字，並將該類別持有的資料宣告為主建構函數參數：

```kotlin
data class User(val name: String, val age: Int)
```

為了保持產生的函式一致且有意義，資料類別必須滿足以下需求：

* 主建構函數必須至少有一個參數。
* 所有主建構函數參數都必須標記為 `val` 或 `var`。
* 資料類別一律為 `final`，因此[無法被繼承](#inheritance)。
* 你不能提供 `componentN()` 和 `copy()` 函式的自訂實作。但你仍然可以自行撰寫 `equals()`、`hashCode()` 和 `toString()` 函式，以取代[產生的函式](#generated-functions)。

建立資料類別執行個體的方式與任何其他[類別](classes.md)的執行個體相同：依建構函式參數的順序傳遞引數，或以具名方式按任意順序傳遞引數，例如 `User(age = 35, name = "Jane")`。

與一般類別一樣，資料類別可以具有具預設值的建構函式參數，因此你可以在呼叫點省略對應的引數。
你也可以新增次建構函式，從其他輸入建構資料並委派給主建構函數：

```kotlin
data class Point(val x: Int = 0, val y: Int = 0) {
    // 從一對數值建立點
    constructor(pair: Pair<Int, Int>) : this(pair.first, pair.second)
}

fun main() {
    println(Point())
    // Point(x=0, y=0)
    println(Point(y = 5))
    // Point(x=0, y=5)
}
```
{kotlin-runnable="true"}

> 在 JVM 上，如果產生的類別需要有無參數的建構函式，你必須為屬性指定預設值：
>
> ```kotlin
> data class User(val name: String = "", val age: Int = 0)
> ```
>
> 若要了解更多，請參閱[建構函式與初始化器區塊](classes.md#constructors-and-initializer-blocks)。
>
{style="note"}

就像在一般類別中一樣，你可以新增其他類別成員（例如函式或計算屬性），並在 `init` 區塊中驗證資料：

```kotlin
data class User(val name: String, val age: Int) {
    init {
        require(age >= 0) { "Age must not be negative" }
    }

    val isAdult: Boolean
        get() = age >= 18

    fun greet() = "Hello, $name!"
}
```

[產生的函式](#generated-functions)只會使用在主建構函數中宣告的[屬性](#properties)。

你也可以在另一個檔案中為資料類別宣告[擴充函式](extensions.md#extension-functions)，例如 `fun User.canVote(): Boolean = age >= 18`。

## 產生的函式 {id="generated-functions"}

下表列出了編譯器會自動為資料類別產生的所有成員：

| 成員                                                                                     | 說明                                                                                                                                      |
|------------------------------------------------------------------------------------------|-----------------------------------------------------------------------------------------------------------------------------------------------------------|
| [`equals()`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin/-any/equals.html)      | 如果另一個執行個體具有相同的型別，且主建構函數的所有屬性皆相等，則傳回 `true`。`==` 運算子即以該函式為基礎。 |
| [`hashCode()`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin/-any/hash-code.html) | 傳回根據主建構函數的屬性計算得出的雜湊碼，以便讓執行個體能作為集合（Set）的元素以及映射（Map）中的鍵使用。   |
| [`toString()`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin/-any/to-string.html) | 傳回包含類別名稱及主建構函數屬性的字串，例如 `User(name=John, age=42)`。                           |
| [`copy()`](#copying)                                                                     | 傳回具有相同屬性的新執行個體，但會排除你作為引數傳入的屬性並予以覆寫。                                                 |
| [`componentN()`](destructuring-declarations.md)                                          | 傳回指定位置上的屬性值，這讓基於位置的[解構宣告](#destructuring)成為可能。                |

以下是產生的函式在實際應用中的簡短範例：

```kotlin
data class User(val name: String, val age: Int)

fun main() {
    val u1 = User("John", 42)
    val u2 = u1.copy(age = 43)

    // 使用 toString() 函式印出執行個體
    println(u1)
    // User(name=John, age=42)

    // 使用 equals() 比較執行個體，並使用 componentN() 函式解構副本
    println(u1 == User("John", 42))
    // true
    [val name, val age] = u2
    println("$name is $age")
    // John is 43
}
```
{kotlin-runnable="true"}

> 產生的 `equals()`、`hashCode()` 與 `toString()` 函式會遞迴處理主建構函數的屬性。如果執行個體相互參照，這些函式可能會無限遞迴並因 `StackOverflowError` 而失敗。
>
> 對於圖形、雙向連結串列或具有父連結的樹等循環資料結構，請將連結保留在資料之外（例如使用識別符號），或使用具有自訂實作的一般類別以避免無限遞迴。
>
{style="warning"}

### 屬性 {id="properties"}

編譯器僅使用主建構函數內部定義的屬性來自動產生函式。若要從產生的實作中排除某個屬性，請在類別主體內宣告它：

```kotlin
data class Person(val name: String) {
    var age: Int = 0
}
```

在以下範例中，編譯器僅使用 `name` 屬性來產生 `toString()`、`equals()`、`hashCode()` 與 `copy()` 的實作。它也僅產生一個組件函式 `component1()`。`age` 屬性是在類別主體內宣告的，因此被排除在外。因此，兩個具有相同 `name` 但 `age` 值不同的 `Person` 物件會被視為相等，因為 `equals()` 只會評估主建構函數中的屬性：

```kotlin
data class Person(val name: String) {
    var age: Int = 0
}

fun main() {
    val person1 = Person("John")
    val person2 = Person("John")
    person1.age = 10
    person2.age = 20

    println("person1 == person2: ${person1 == person2}")
    // person1 == person2: true

    println("person1 with age ${person1.age}: ${person1}")
    // person1 with age 10: Person(name=John)

    println("person2 with age ${person2.age}: ${person2}")
    // person2 with age 20: Person(name=John)
}
```
{kotlin-runnable="true"}

> 資料類別的主建構函數屬性建議優先使用 `val` 而非 `var`。永不改變的執行個體更易於管理，且當它們用於集合或作為映射中的鍵時，其 `hashCode()` 能維持穩定。若要變更值，請使用 [`copy()` 函式](#copying)建立新的執行個體。
>
{style="tip"}

#### 私有屬性 {id="private-properties"}

主建構函數屬性可以設為 `private`。編譯器仍會在產生的函式中使用它：`toString()` 會印出它、`equals()` 和 `hashCode()` 會將其納入考量，而 `copy()` 接受它作為具名引數。只有對應的 `componentN()` 函式會變成 private：

```kotlin
data class Secret(val id: Int, private val token: String)

fun main() {
    val secret = Secret(1, "abc")

    // 私有屬性是產生的 toString() 的一部分
    println(secret)
    // Secret(id=1, token=abc)

    // ... 也是產生的 equals() 和 hashCode() 的一部分
    println(secret == Secret(1, "abc"))
    // true

    // copy() 是 public 的，並且接受具名的私有屬性
    println(secret.copy(token = "xyz"))
    // Secret(id=1, token=xyz)
}
```
{kotlin-runnable="true"}

由於 `component2()` 也是 private，因此你只能在宣告該執行個體的類別內部對其進行解構。

產生的 `toString()` 也包含私有主建構函數屬性的值。如果屬性持有機密資料，請覆寫 `toString()` 函式：

```kotlin
data class Credentials(val user: String, private val password: String) {
    override fun toString(): String = "Credentials(user=$user, password=***)"
}
```

#### 屬性存取子 {id="property-accessors"}

[屬性存取子](properties.md#custom-getters-and-setters)在資料類別中的運作方式與一般類別相同。預設情況下，`val` 屬性會產生 getter，而 `var` 屬性會產生 getter 和 setter。在 JVM 上，這意味著 `data class User(val name: String, var age: Int)` 會透過 `getName()`、`getAge()` 和 `setAge()` 向 Java 程式碼公開其屬性。

你不能為主建構函數屬性撰寫自訂存取子，因為 `get()` 和 `set()` 僅允許在類別主體宣告的屬性上使用。例如，以下程式碼無法編譯：

```kotlin
data class Temperature(val celsius: Double) {
    // 錯誤：需要成員宣告
    // get() = celsius
}
```

若要根據屬性計算出一個值，請在類別主體中宣告具有自訂 getter 的額外屬性：

```kotlin
data class Temperature(val celsius: Double) {
    val fahrenheit: Double
        get() = celsius * 9 / 5 + 32
}

fun main() {
    val temperature = Temperature(100.0)

    println(temperature.fahrenheit)
    // 212.0

    // 僅印出主建構函數屬性
    println(temperature)
    // Temperature(celsius=100.0)
}
```
{kotlin-runnable="true"}

如果類別的呼叫端需要轉換後的值而非儲存的值，請將建構函式屬性保持為 `private`，並透過自訂 getter 公開屬性。產生的函式仍會使用儲存的屬性：

```kotlin
data class Name(private val raw: String) {
    val value: String
        get() = raw.trim()
}

fun main() {
    val name = Name("  Jane  ")

    println(name.value)
    // Jane

    // 使用 toString() 印出儲存的值
    println(name)
    // Name(raw=  Jane  )
}
```
{kotlin-runnable="true"}

#### 集合與陣列 {id="collections-and-arrays"}

資料類別屬性可以是任何型別，包括集合：

* 任何元素型別的 `List`、`Set` 和 `Map`，包含其他資料類別。
* `Array`（儘管產生的 `equals()` 和 `hashCode()` 函式會依參照比較陣列）。
* 可為 null 的集合型別（如 `List<String>?`），以及空白或預設集合（如 `emptyList()`）。

你可以像處理任何其他清單一樣處理儲存在屬性中的清單：

```kotlin
data class Article(val title: String, val tags: List<String>)

fun main() {
    val article = Article("Data classes", listOf("kotlin", "classes"))

    // 使用 toString() 印出清單內容
    println(article)
    // Article(title=Data classes, tags=[kotlin, classes])

    println(article.tags.size)
    // 2
    println(article.tags.contains("kotlin"))
    // true
}
```
{kotlin-runnable="true"}

你也可以為 `Set` 和 `Map` 屬性賦予預設值，讓呼叫端可以省略對應的建構函式引數：

```kotlin
data class Config(
    val name: String,
    val features: Set<String> = emptySet(),
    val options: Map<String, String> = emptyMap()
)

fun main() {
    val config = Config("server", setOf("logging", "logging"), mapOf("port" to "8080"))

    // 集合只保留唯一元素
    println(config.features)
    // [logging]
    println(config.options["port"])
    // 8080

    // 預設值讓兩個集合都成為可選項目
    println(Config("client"))
    // Config(name=client, features=[], options={})
}
```
{kotlin-runnable="true"}

資料類別也可以包含物件清單，這是描述巢狀資料的常見方式：

```kotlin
data class Track(val title: String, val seconds: Int)
data class Album(val name: String, val tracks: List<Track>)

fun main() {
    val album = Album(
        "Kotlin Hits",
        listOf(Track("Data classes", 210), Track("Sealed classes", 185))
    )

    // 讀取巢狀執行個體的屬性
    println(album.tracks.first().title)
    // Data classes

    // 將清單與標準集合函式搭配使用
    println(album.tracks.map { it.seconds }.sum())
    // 395

    // toString() 也會印出巢狀執行個體
    println(album)
    // Album(name=Kotlin Hits, tracks=[Track(title=Data classes, seconds=210), Track(title=Sealed classes, seconds=185)])
}
```
{kotlin-runnable="true"}

> 建議優先使用唯讀集合型別（例如 `List` 和 `Set`），而非其可變對應型別。可變集合在執行個體建立後可能會改變，進而改變其 `hashCode()`。執行個體與其[副本](#copying)會共用同一個集合物件。
>
{style="tip"}

產生的 `equals()` 與 `hashCode()` 函式會使用主建構函數中宣告的屬性值。`List`、`Set` 和 `Map` 會比較其內容，因此持有相等元素的兩個執行個體是相等的。然而，`Array` 則是依參照進行比較，因此持有具有相同元素的不同陣列的兩個執行個體**不**相等：

```kotlin
data class ListTags(val items: List<String>)
data class ArrayTags(val items: Array<String>)

fun main() {
    // 清單內容相等，因此執行個體相等
    println(ListTags(listOf("kotlin", "classes")) == ListTags(listOf("kotlin", "classes")))
    // true

    // 陣列為不同物件，因此執行個體不相等
    println(ArrayTags(arrayOf("kotlin", "classes")) == ArrayTags(arrayOf("kotlin", "classes")))
    // false
}
```
{kotlin-runnable="true"}

因此，在資料類別中建議優先使用 `List` 而非 `Array`。如果你必須儲存陣列（例如因為外部 API 回傳了陣列），請自行撰寫 `equals()`、`hashCode()` 與 `toString()`，並明確比較內容：

```kotlin
data class ArrayTags(val items: Array<String>) {
    override fun equals(other: Any?): Boolean {
        if (this === other) return true
        if (other == null || this::class != other::class) return false
        other as ArrayTags
        return items.contentEquals(other.items)
    }

    override fun hashCode(): Int = items.contentHashCode()

    override fun toString(): String = "ArrayTags(items=${items.contentToString()})"
}

fun main() {
    val tags = ArrayTags(arrayOf("kotlin", "classes"))

    println(tags)
    // ArrayTags(items=[kotlin, classes])
    println(tags == ArrayTags(arrayOf("kotlin", "classes")))
    // true
}
```
{kotlin-runnable="true"}

> IntelliJ IDEA 可以為你產生這些函式。將插入號置於類別內部，前往 **Code** | **Generate**（<shortcut>Cmd + N</shortcut>/<shortcut>Alt + Insert</shortcut>），然後選取 `equals()` 與 `hashCode()` 或 `toString()`。對於陣列屬性，IDE 會建議比較內容而非參照。
>
{style="tip"}

### 相等性 {id="equality"}

在資料類別中，`==` 運算子使用產生的 `equals()` 函式來比較內容，而 `===` 則比較識別身分。因此，持有相同值的兩個執行個體是相等的，但仍然是兩個不同的物件：

```kotlin
data class User(val name: String, var age: Int)

fun main() {
    val user1 = User("Jane", 35)
    val user2 = User("Jane", 35)

    // 使用 equals() 比較屬性值
    println(user1 == user2)
    // true

    // 執行個體為不同物件
    println(user1 === user2)
    // false

    // 兩個變數皆參照同一個物件，
    // 因此透過其中任何一個所做的變更皆可見
    val sameUser = user1
    sameUser.age = 36
    println(user1.age)
    // 36
}
```
{kotlin-runnable="true"}

若要進一步了解這兩種比較方式，請參閱[相等性](equality.md)。

### 複製 {id="copying"}

借助 `copy()` 函式可以複製物件，讓你在變更部分屬性的同時保持其餘屬性不變。對於 `data class User(val name: String, val age: Int)`，產生的實作等同於以下內容：

```kotlin
fun copy(name: String = this.name, age: Int = this.age) = User(name, age)
```

以下為範例：

```kotlin
data class User(val name: String, val age: Int)

fun main() {
    val jack = User(name = "Jack", age = 1)
    val olderJack = jack.copy(age = 2)

    println(jack)
    // User(name=Jack, age=1)
    println(olderJack)
    // User(name=Jack, age=2)
}
```
{kotlin-runnable="true"}

`copy()` 函式會建立執行個體的*淺層*複製（shallow copy）。換句話說，它不會遞迴複製組件。因此，原始物件與複本會參照相同的物件。

例如，如果某個屬性持有可變清單，透過原始值所做的變更在複本中也會可見，而透過複本所做的變更在原始值中也會可見：

```kotlin
data class Employee(val name: String, val roles: MutableList<String>)

fun main() {
    val original = Employee("Jamie", mutableListOf("developer"))
    val duplicate = original.copy()

    duplicate.roles.add("team lead")

    println(original) 
    // Employee(name=Jamie, roles=[developer, team lead])
    println(duplicate) 
    // Employee(name=Jamie, roles=[developer, team lead])
}
```
{kotlin-runnable="true"}

修改 `duplicate.roles` 清單也會同時修改 `original.roles` 清單，因為這兩個屬性共用相同的清單參照。你也可以明確複製巢狀資料，例如使用 `original.copy(roles = original.roles.toMutableList())`。

若要在泛型程式碼中更新執行個體，請宣告包含所需函式的介面，並在每個資料類別中透過 `copy()` 實作它們：

```kotlin
interface Identified<T> {
    fun withId(id: Int): T
}

data class Task(val id: Int, val title: String) : Identified<Task> {
    override fun withId(id: Int): Task = copy(id = id)
}

fun <T : Identified<T>> reset(item: T): T = item.withId(0)

fun main() {
    println(reset(Task(7, "Write docs")))
    // Task(id=0, title=Write docs)
}
```
{kotlin-runnable="true"}

編譯器會為每個資料類別分別產生 `copy()`，且該函式並非來自共通的超型別。這表示你無法在型別為未受條件限制的[型別參數](generics.md)的值上呼叫它：

```kotlin
// 錯誤：尚未解決的參照 'copy'
fun <T> duplicate(value: T): T = value.copy()
```

### 解構 {id="destructuring"}

產生的 `componentN()` 函式讓資料類別執行個體能用於[基於位置的解構](destructuring-declarations.md#position-based-destructuring)。透過這種方式，你可以在一行程式碼中將執行個體解包為獨立的變數：

```kotlin
data class User(val name: String, val age: Int)

fun main() {
    val jane = User("Jane", 35)
    [val name, val age] = jane
    println("$name, $age years of age")
    // Jane, 35 years of age

    // 解構也能在迴圈中使用
    val users = listOf(User("Jane", 35), User("John", 42))
    for ([userName, userAge] in users) {
        println("$userName: $userAge")
    }
    // Jane: 35
    // John: 42
}
```
{kotlin-runnable="true"}

> Kotlin 還支援[基於名稱的解構](destructuring-declarations.md#name-based-destructuring)，此時變數是依名稱而非依位置與屬性進行比對。
>
{style="tip"}

## 繼承 {id="inheritance"}

資料類別一律為 `final`，因此你無法**繼承**資料類別：

```kotlin
data class User(val name: String, val age: Int)

// 錯誤：此型別為 final，因此無法被繼承
// class Admin(name: String, age: Int) : User(name, age)
```

由於資料類別為 `final`，因此有以下限制：

* 資料類別不能標記為 `open`、`abstract` 或 `sealed`。
* 資料類別不能作為另一個類別的超型別，即使是另一個資料類別也不行。

這能確保產生的 `equals()`、`hashCode()` 與 `copy()` 函式保持一致。因為子類別可能會新增這些函式未包含的屬性。

資料類別可以有超型別，但產生的函式僅使用其自身主建構函數的屬性。編譯器在產生 `toString()`、`equals()`、`hashCode()`、`copy()` 和 `componentN()` 函式時，會排除從超類別或介面繼承的其他屬性：

```kotlin
open class Entity {
    var id: Int = 0
}

data class Note(val text: String) : Entity()

fun main() {
    val note1 = Note("Buy milk")
    val note2 = Note("Buy milk")
    note1.id = 1
    note2.id = 2

    // 繼承的 id 屬性不是 toString() 的一部分
    println(note1)
    // Note(text=Buy milk)

    // 僅比較 text，因此兩個便簽相等
    println(note1 == note2)
    // true
}
```
{kotlin-runnable="true"}

若要在比較和列印時包含某個屬性，請將其宣告在資料類別的主建構函數中，例如透過覆寫超型別的屬性。

若要在資料類別之間共用資料或行為，請宣告一個共通超型別，或將共用的資料作為屬性放入另一個資料類別中：

```kotlin
interface Named {
    val name: String
}

// 兩個資料類別皆透過介面共用 name 屬性
data class User(override val name: String, val age: Int) : Named
data class Company(override val name: String, val employees: Int) : Named
```

因此，雖然任何類別都無法擴充資料類別，但資料類別本身可以擁有超型別。它可以：

* 實作任意數量的介面，包括[密封介面](sealed-classes.md)。
* 擴充 [`open` 或 `abstract` 類別](inheritance.md)。
* 擴充[密封類別](sealed-classes.md)。

當超型別宣告了資料類別通常會產生的某些函式時，編譯器會遵循以下規則分別處理每個函式：

* 在資料類別主體中明確實作的 `equals()`、`hashCode()` 或 `toString()` 函式會取代產生的函式。其餘函式仍會照常產生。例如，如果你只撰寫了 `equals()`，編譯器仍會產生 `hashCode()` 和 `toString()`。
* 在超類別中若有 `final` 的 `equals()`、`hashCode()` 或 `toString()` 實作，也會阻止該特定函式的產生，資料類別會改用繼承的實作。
* 超類別中的 `open` 實作不會阻止函式產生。產生的函式會覆寫超類別的實作。
* 如果超型別具有為 `open` 且傳回相容型別的 `componentN()` 函式，編譯器會為資料類別產生對應的函式並覆寫超型別的函式。如果編譯器因為簽章不相容或超型別函式為 `final` 而無法產生有效的覆寫，則會回報錯誤。

以下範例展示了超類別中 `open` 與 `final` 實作的差異：

```kotlin
open class OpenBase {
    override fun toString(): String = "OpenBase"
}

open class FinalBase {
    final override fun toString(): String = "FinalBase"
}

data class WithOpenBase(val x: Int) : OpenBase()
data class WithFinalBase(val x: Int) : FinalBase()

fun main() {
    // 產生的 toString() 會覆寫 open 實作
    println(WithOpenBase(1))
    // WithOpenBase(x=1)

    // 使用超類別的 final 實作，因此不會產生任何函式
    println(WithFinalBase(1))
    // FinalBase
}
```
{kotlin-runnable="true"}

### 密封階層結構 {id="sealed-hierarchies"}

[密封類別或介面](sealed-classes.md)描述了一組有限的情況，而資料類別是宣告這些情況及其各自歸屬資料的自然方式。因為編譯器知道密封超型別的所有子類別，所以你可以在 [`when` 運算式](control-flow.md#when-expressions-and-statements)中處理它們，而不需要 `else` 分支。密封階層結構啟用了完整性檢查，而 `is` 檢查則啟用了智慧轉換：

```kotlin
sealed class Result

data class Success(val data: String) : Result()
data class Failure(val code: Int, val message: String) : Result()
object Loading : Result()

// when 運算式涵蓋了所有子類別，因此不需要 else 分支
fun describe(result: Result): String = when (result) {
    // 智慧轉換提供存取每個子類別屬性的能力
    is Success -> "Data: ${result.data}"
    is Failure -> "Error ${result.code}: ${result.message}"
    Loading -> "Loading..."
}

fun main() {
    println(describe(Success("Hello")))
    // Data: Hello
    println(describe(Failure(404, "Not found")))
    // Error 404: Not found
    println(describe(Loading))
    // Loading...

    // 使用產生的 toString() 與 equals() 函式
    println(Failure(404, "Not found"))
    // Failure(code=404, message=Not found)
    println(Success("Hello") == Success("Hello"))
    // true
}
```
{kotlin-runnable="true"}

如果某種情況不持有任何資料，請將其宣告為 `object` 而非資料類別，如同上例中的 `Loading`。資料類別的主建構函數必須至少有一個參數，因此資料類別不能為空。在這種情況下，若需要具備可讀性的 `toString()`，請使用[資料物件](object-declarations.md#data-objects)。

密封介面的運作方式相同。資料類別可以實作密封介面，這允許類別擁有多個超型別。介面不能有建構函式。密封類別或介面的直接子類別必須宣告在同一個套件與模組中。

> 產生的 `equals()` 函式在比較不同資料類別的執行個體時會傳回 `false`，即使它們持有相同的值並共用同一個超型別也是如此，因為產生的 `equals()` 僅接受完全相同型別的執行個體。
>
{style="note"}

如需更多 `when` 的範例，請參閱[在 when 運算式中使用密封類別](sealed-classes.md#use-sealed-classes-with-when-expression)。

## 巢狀資料類別 {id="nested-data-classes"}

你可以在另一個類別內部宣告資料類別。如果巢狀資料類別僅供其外層類別使用，請將其標記為 `private` 以對其餘程式碼隱藏。典型的使用案例是作為內部快取的鍵：

```kotlin
class SearchCache {
    // 該資料類別僅在 SearchCache 內部可見
    private data class Key(val query: String, val page: Int)

    private val results = mutableMapOf<Key, List<String>>()

    fun put(query: String, page: Int, value: List<String>) {
        results[Key(query, page)] = value
    }

    // 使用產生的 equals() 和 hashCode() 查詢快取結果
    fun get(query: String, page: Int): List<String>? = results[Key(query, page)]
}

fun main() {
    val cache = SearchCache()
    cache.put("kotlin", 1, listOf("Data classes"))

    println(cache.get("kotlin", 1))
    // [Data classes]
    println(cache.get("kotlin", 2))
    // null
}
```
{kotlin-runnable="true"}

你也可以在另一個資料類別內部宣告資料類別。巢狀資料類別也可以是 `private`：

```kotlin
data class Request(val url: String) {
    // 只有 Request 可以使用此型別
    private data class CacheKey(val url: String, val etag: String)

    fun cacheKeyFor(etag: String): String = CacheKey(url, etag).toString()
}

fun main() {
    println(Request("https://kotlinlang.org").cacheKeyFor("v1"))
    // CacheKey(url=https://kotlinlang.org, etag=v1)
}
```
{kotlin-runnable="true"}

這種[巢狀類別](nested-classes.md)隱式無法存取外部類別的成員。資料類別也不能是 `inner`，因此它永遠無法持有對外部類別執行個體的參照。

## `Pair` 與 `Triple` 資料類別 {id="pair-and-triple-data-classes"}

標準函式庫提供了兩個現成的資料類別，用於在不宣告類別的情況下組合數值：持有兩個值的 [`Pair`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin/-pair/)，以及持有三個值的 [`Triple`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin/-triple/)。與其他資料類別一樣，它們提供 `toString()`、`equals()`、`hashCode()` 與 `copy()` 函式，並支援解構：

```kotlin
fun main() {
    val pair = Pair("Jane", 35)
    // .to() 中綴函式也會建立 Pair
    val samePair = "Jane" to 35
    val triple = Triple("Jane", 35, "Berlin")

    println(pair)
    // (Jane, 35)
    println(pair == samePair)
    // true
    println(triple.third)
    // Berlin
}
```
{kotlin-runnable="true"}

缺點在於 `Pair` 和 `Triple` 僅描述了它們持有**多少個**值，而不是這些值代表**什麼**意義。它們的屬性名稱為 `first`、`second` 和 `third`，因此讀者必須從上下文中推測其含義：

```kotlin
data class User(val name: String, val age: Int)

fun main() {
    val pair: Pair<String, Int> = Pair("Jane", 35)
    val user = User("Jane", 35)

    // first 和 second 分別代表什麼？
    println("${pair.first} is ${pair.second} years old")
    // Jane is 35 years old

    // 屬性名稱清楚描述了資料
    println("${user.name} is ${user.age} years old")
    // Jane is 35 years old
}
```
{kotlin-runnable="true"}

建議將 `Pair` 和 `Triple` 用於短期存在的值，且其意義在周圍程式碼中相當明確的情況，例如從小型區域函式傳回兩個值，或是使用 `to` 為映射建立鍵值組。在大多數情況下，請優先使用具名資料類別。

## 後續步驟 {id="what-s-next"}

* 在[解構宣告](destructuring-declarations.md)中了解如何將執行個體解包到變數中。
* 在[類別](classes.md)中深入了解宣告類別、建構函式及成員。
* 在[密封類別與介面](sealed-classes.md)中了解如何將資料類別用作受限制階層結構中的情況。
* 在[相等性](equality.md)中了解比較內容與比較識別身分之間的差異。
* 在[內嵌值類別](inline-classes.md)中了解無需建立物件即可包裝單一值的型別。
* 在 [Kotlin 語言規格](https://kotlinlang.org/spec/declarations.html#data-class-declaration)中閱讀更多關於產生函式的簽章。