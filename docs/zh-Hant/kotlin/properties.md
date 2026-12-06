[//]: # (title: 屬性)

在 Kotlin 中，屬性（Property）可讓您儲存和管理資料，而無需撰寫存取或變更資料的函式。
您可以在[類別](classes.md)、[介面](interfaces.md)、[物件](object-declarations.md)、[伴生物件](object-declarations.md#companion-objects)中使用屬性，
甚至可以在這些結構之外宣告為頂層屬性（top-level properties）。

每個屬性都具有名稱、型別，以及一個自動產生的 `get()` 函式（稱為 getter）。您可以使用 getter
來讀取屬性的值。如果該屬性是可變的（mutable），它還會具有一個名為 setter 的 `set()` 函式，可讓
您變更該屬性的值。

> Getter 與 setter 統稱為*存取子*（accessor）。
> 
{style="tip"}

## 宣告屬性 {id="declaring-properties"}

屬性可以是可變的（`var`）或唯讀的（`val`）。
您可以在 `.kt` 檔案中將它們宣告為頂層屬性。可以將頂層屬性視為屬於某個套件的
全域變數：

```kotlin
// File: Constants.kt
package my.app

val pi = 3.14159
var counter = 0
```

您也可以在類別、介面或物件內部宣告屬性：

```kotlin
// Class with properties
class Address {
    var name: String = "Holmes, Sherlock"
    var street: String = "Baker"
    var city: String = "London"
}

// Interface with a property
interface ContactInfo {
    val email: String
}

// Object with properties
object Company {
    var name: String = "Detective Inc."
    val country: String = "UK"
}

// Class implementing the interface
class PersonContact : ContactInfo {
    override val email: String = "sherlock@example.com"
}
```

若要使用屬性，直接透過其名稱參照即可：

```kotlin
class Address {
    var name: String = "Holmes, Sherlock"
    var street: String = "Baker"
    var city: String = "London"
}

interface ContactInfo {
    val email: String
}

object Company {
    var name: String = "Detective Inc."
    val country: String = "UK"
}

class PersonContact : ContactInfo {
    override val email: String = "sherlock@example.com"
}

//sampleStart
fun copyAddress(address: Address): Address {
    val result = Address()
    // Accesses properties in the result instance
    result.name = address.name
    result.street = address.street
    result.city = address.city
    return result
}

fun main() {
    val sherlockAddress = Address()
    val copy = copyAddress(sherlockAddress)
    // Accesses properties in the copy instance
    println("Copied address: ${copy.name}, ${copy.street}, ${copy.city}")
    // Copied address: Holmes, Sherlock, Baker, London

    // Accesses properties in the Company object
    println("Company: ${Company.name} in ${Company.country}")
    // Company: Detective Inc. in UK
    
    val contact = PersonContact()
    // Access properties in the contact instance
    println("Email: ${contact.email}")
    // Email: sherlock@email.com
}
//sampleEnd
```
{kotlin-runnable="true" id="kotlin-access-properties"}

在 Kotlin 中，我們建議在宣告屬性時立即進行初始化，以確保程式碼的安全與易讀性。不過，
在特殊情況下，您也可以[稍後再初始化它們](#late-initialized-properties-and-variables)。

如果編譯器可以從初始設定式或 getter 的傳回型別推論出型別，則宣告屬性型別是選用的：

```kotlin
var initialized = 1 // The inferred type is Int
var allByDefault    // ERROR: Property must be initialized.
```
{validate="false"}

## 自訂 getter 與 setter {id="custom-getters-and-setters"}

預設情況下，Kotlin 會自動產生 getter 與 setter。當您需要額外邏輯（例如驗證、格式化或根據其他屬性進行計算）時，
可以定義自己的自訂存取子。

每次存取該屬性時，都會執行自訂 getter：

```kotlin
//sampleStart
class Rectangle(val width: Int, val height: Int) {
    val area: Int
        get() = this.width * this.height
}
//sampleEnd
fun main() {
    val rectangle = Rectangle(3, 4)
    println("Width=${rectangle.width}, height=${rectangle.height}, area=${rectangle.area}")
}
```
{kotlin-runnable="true" id="kotlin-custom-getter"}

如果編譯器可以從 getter 推論出型別，您可以省略該型別：

```kotlin
val area get() = this.width * this.height
```

每次為屬性指派值時（初始化期間除外），都會執行自訂 setter。
按照慣例，setter 參數的名稱為 `value`，但您也可以選擇其他名稱：

```kotlin
class Point(var x: Int, var y: Int) {
    var coordinates: String
        get() = "$x,$y"
        set(value) {
            val parts = value.split(",")
            x = parts[0].toInt()
            y = parts[1].toInt()
        }
}

fun main() {
    val location = Point(1, 2)
    println(location.coordinates) 
    // 1,2

    location.coordinates = "10,20"
    println("${location.x}, ${location.y}") 
    // 10, 20
}
```
{kotlin-runnable="true" id="kotlin-custom-setter"}

### 變更可見性或新增註解 {id="changing-visibility-or-adding-annotations"}

在 Kotlin 中，您可以變更存取子的可見性或新增[註解](annotations.md)，而無需替換預設實作。
您不需要在主體花括號 `{}` 內進行這些變更。

若要變更存取子的可見性，請在 `get` 或 `set` 關鍵字前面加上修飾詞：

```kotlin
class BankAccount(initialBalance: Int) {
    var balance: Int = initialBalance
        // Only the class can modify the balance
        private set 

    fun deposit(amount: Int) {
        if (amount > 0) balance += amount
    }

    fun withdraw(amount: Int) {
        if (amount > 0 && amount <= balance) balance -= amount
    }
}

fun main() {
    val account = BankAccount(100)
    println("Initial balance: ${account.balance}") 
    // 100

    account.deposit(50)
    println("After deposit: ${account.balance}") 
    // 150

    account.withdraw(70)
    println("After withdrawal: ${account.balance}") 
    // 80

    // account.balance = 1000  
    // Error: cannot assign because setter is private
}
```
{kotlin-runnable="true" id="kotlin-private-setter"}

若要為存取子加上註解，請在 `get` 或 `set` 關鍵字前面使用該註解：

```kotlin
// Defines an annotation that can be applied to a getter
@Target(AnnotationTarget.PROPERTY_GETTER)
annotation class Inject

class Service {
    var dependency: String = "Default Service"
        // Annotates the getter
        @Inject get 
}

fun main() {
    val service = Service()
    println(service.dependency)
    // Default service
    println(service::dependency.getter.annotations)
    // [@Inject()]
    println(service::dependency.setter.annotations)
    // []
}
```
{validate="false"}

此範例使用[反射](reflection.md)來展示 getter 與 setter 上存在哪些註解。

## 支援欄位 {id="backing-fields"}

當需要將值儲存在記憶體中時，編譯器會自動為屬性產生支援欄位（backing field）。

例如，當您使用預設的 `get()` 與 `set()` 函式時，編譯器會建立支援欄位，因為它們
需要讀取並寫入儲存的值：

```kotlin
var count = 0
```

您可以在[自訂 `get()` 或 `set()` 函式](#custom-getters-and-setters)中使用 `field` 關鍵字來存取支援欄位。
例如，您可以在 getter 或 setter 中加入額外的邏輯，或是在屬性變更時觸發額外的操作。

在此範例中，`score` 屬性在 `set()` 函式內部使用支援欄位，因此更新該值時也會觸發記錄事件：

```kotlin
class Scoreboard {
    var score: Int = 0
        set(value) {
            field = value
            // Adds logging when updating the value
            println("Score updated to $field")
        }
}

fun main() {
    val board = Scoreboard()
    board.score = 10  
    // Score updated to 10
    board.score = 20  
    // Score updated to 20
}
```
{kotlin-runnable="true" id="kotlin-backing-field"}

並非所有屬性都會依預設建立支援欄位，因為它們可能不需要。例如，`isEmpty`
屬性就沒有支援欄位，因為每次存取它時，該值都是從 `size` 屬性計算出來的：

```kotlin
val isEmpty: Boolean
    get() = this.size == 0
```

### 明確支援欄位 {id="explicit-backing-fields"}

有時候您可能需要更大的彈性。例如，如果您有一個 API，希望在內部能夠修改該屬性，
但在外部則不行。在此類情況下，您可以使用*明確支援欄位*（explicit backing field）。

在以下範例中，`ShoppingCart` 類別具有一個表示購物車中所有商品的 `items` 屬性。
該類別將 `items` 屬性公開為字串唯讀清單，但在內部則使用帶有明確支援欄位的
可變清單來儲存資料：

```kotlin
class ShoppingCart {
    // Public read-only view with explicit backing field
    val items: List<String>
        field = mutableListOf()
    
    fun addItem(item: String) {
        items.add(item)
    }

    fun removeItem(item: String) {
        items.remove(item)
    }
}

fun main() {
    val cart = ShoppingCart()
    cart.addItem("Apple")
    cart.addItem("Banana")

    println(cart.items) 
    // [Apple, Banana]
    
    cart.removeItem("Apple")
    println(cart.items) 
    // [Banana]
}
```
{kotlin-runnable="true" kotlin-min-compiler-version="2.4" id="kotlin-explicit-backing-field"}

在此範例中，編譯器會從 `mutableListOf()` 呼叫推論出支援欄位的型別：`MutableList<String>`。
您也可以明確宣告支援欄位的型別：

```kotlin
val items: List<String>
    // Explicit backing field with explicit type
    field: MutableList<String> = mutableListOf()
```
{validate="false"}

在 `ShoppingCart` 類別的範例中，編譯器會將 `items` 屬性智慧轉換為 `MutableList<String>` 型別，因此
類別可以透過 `add()` 與 `remove()` 函式在購物車中新增及移除商品。在類別外部，編譯器
會使用公開屬性型別 `List<String>`，因此 API 使用者只能讀取 `items` 清單中的內容。

#### 限制 {id="limitations"}

若要使用明確支援欄位，其屬性與支援欄位本身必須遵循特定規則。屬性
僅在滿足下列條件時才能擁有明確支援欄位：

* 沒有自訂 getter。
* 為唯讀（`val`）。
* 不是 `open`。
* 不是[委託屬性](delegated-properties.md)。
* 不是[編譯期常數](#compile-time-constants)。

此外，支援欄位的型別必須是該屬性型別的子型別，且具有 [`private` 可見性](visibility-modifiers.md)。

您可以改用支援屬性來繞過這些限制。

### 支援屬性 {id="backing-properties"}

如果明確支援欄位不符合您的使用案例，您可以嘗試使用一種稱為*支援屬性*（backing property）的撰寫模式。

例如，當您的屬性需要自訂 getter 時：

```kotlin
class UserDirectory {
    private val _users = mutableListOf(
        "sarah",
        "mike",
        "emma"
    )

    val users: List<String>
        get() = _users.sorted()

    fun addUser(username: String) {
        _users.add(username)
    }
}

fun main() {
    val directory = UserDirectory()

    directory.addUser("alex")
    println(directory.users)
    // [alex, emma, mike, sarah]
}
```
{kotlin-runnable="true" id="kotlin-backing-property-custom-getter"}

> 在為支援屬性命名時，請使用前導底線，以遵循 Kotlin [程式碼編寫慣例](coding-conventions.md#names-for-backing-properties)。
>
{style="tip"}

在此範例中，`UserDirectory` 類別具有一個唯讀的 `users` 屬性，用來列出目錄中的每個使用者。
`_users` 變數是包含實際清單的私有支援屬性。公開 `users` 屬性的 getter
會在傳回項目之前對其進行排序。

## 編譯期常數 {id="compile-time-constants"}

如果唯讀屬性的值在編譯期已知，請使用 `const` 修飾詞將其標記為*編譯期常數*。
編譯器會在編譯期評估該屬性的初始設定式，並在引用該屬性的任何位置內嵌其值，
而不會呼叫 getter：

```kotlin
// File: AppConfig.kt
package com.example

// Compile-time constant
const val MAX_LOGIN_ATTEMPTS = 3
```

編譯期常數必須符合以下要求：

* 必須是頂層屬性，或者是 [`object` 宣告](object-declarations.md#object-declarations-overview)或[伴生物件](object-declarations.md#companion-objects)的成員。
* 其型別必須是 `String`、[原生型別](types-overview.md)或[無正負號整數型別](unsigned-integer-types.md)。
* 其初始設定式必須是編譯器可在編譯期評估的運算式。
* 不能有自訂 getter。

您可以使用受支援的運算來初始化編譯期常數，例如算術、比較、位元運算以及字串連接。

編譯器還可以評估部分標準函式庫函式，包括字串函式，例如 `.trim()`、`.trimIndent()`、
`.lowercase()` 和 `.uppercase()`。您也可以在編譯期常數初始設定式中使用[列舉常數的 `name` 屬性](enum-classes.md#access-enum-constants-and-their-properties)和[可呼叫參照](lambdas.md#callable-reference)。例如：

```kotlin
const val SECONDS_PER_DAY = 60u * 60u * 24u

const val APP_NAME = "  Kotlin App  ".trim()

fun main() {
    println(SECONDS_PER_DAY)
    // 86400
    println(APP_NAME) 
    // Kotlin App
}
```
{kotlin-runnable="true" id="kotlin-compile-time-constants" validate="false"}

並非所有運算式都支援編譯期評估。例如，您不能在編譯期常數初始設定式中呼叫使用者定義的函式，也不能使用控制流運算式（例如 `if`）。

編譯期常數仍然具有支援欄位，因此您可以使用[反射](reflection.md)與它們進行互動。

您也可以在註解中使用這些屬性：

```kotlin
const val SUBSYSTEM_DEPRECATED: String = "This subsystem is deprecated"

@Deprecated(SUBSYSTEM_DEPRECATED) fun processLegacyOrders() { ... }
```

## 延遲初始化屬性與變數 {id="late-initialized-properties-and-variables"}

通常，您必須在建構函式中初始化屬性。
然而，這並不總是方便的。例如，您可能會透過相依注入
或在單元測試的 setup 方法中初始化屬性。

為了處理這些情況，請使用 `lateinit` 修飾詞標記屬性：

```kotlin
public class OrderServiceTest {
    lateinit var orderService: OrderService

    @SetUp fun setup() {
        orderService = OrderService()
    }

    @Test fun processesOrderSuccessfully() {
        // Calls orderService directly without checking for null
        // or initialization
        orderService.processOrder()  
    }
}
```

您可以在宣告為下列形式的 `var` 屬性上使用 `lateinit` 修飾詞：

* 頂層屬性。
* 區域變數。
* 類別主體內的屬性。

對於類別屬性：

* 不能在主建構函數中宣告它們。
* 它們不能有自訂 getter 或 setter。

在所有情況下，該屬性或變數都必須是不可為 null 的，且不能是[原生型別](types-overview.md)。

如果在初始化之前存取 `lateinit` 屬性，Kotlin 會拋出一個特定的例外狀況，指明正在存取未初始化的屬性：

```kotlin
class ReportGenerator {
    lateinit var report: String

    fun printReport() {
        // Throws an exception as it's accessed before
        // initialization
        println(report)
    }
}

fun main() {
    val generator = ReportGenerator()
    generator.printReport()
    // Exception in thread "main" kotlin.UninitializedPropertyAccessException: lateinit property report has not been initialized
}
```
{kotlin-runnable="true" id="kotlin-lateinit-property" validate="false"}

若要檢查 `lateinit var` 是否已初始化，請在[該屬性的參照](lambdas.md#property-references)上使用 [`isInitialized`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin/is-initialized.html) 屬性：

```kotlin
class WeatherStation {
    lateinit var latestReading: String

    fun printReading() {
        // Checks whether the property is initialized
        if (this::latestReading.isInitialized) {
            println("Latest reading: $latestReading")
        } else {
            println("No reading available")
        }
    }
}

fun main() {
    val station = WeatherStation()

    station.printReading()
    // No reading available
    station.latestReading = "22°C, sunny"
    station.printReading()
    // Latest reading: 22°C, sunny
}
```
{kotlin-runnable="true" id="kotlin-lateinit-property-check-initialization"}

您只能在已經可以在程式碼中存取該屬性時，對其使用 `isInitialized`。該屬性必須宣告在
同一個類別中、外層類別中，或是宣告為同一個檔案中的頂層屬性。

## 覆寫屬性 {id="overriding-properties"}

請參閱[覆寫屬性](inheritance.md#overriding-properties)。

## 委託屬性 {id="delegated-properties"}

為了重用邏輯並減少重複程式碼，您可以將 getter 和 setter 屬性的職責委託給
個別的物件。

委託存取子行為可以使屬性的存取子邏輯保持集中，從而更容易重複使用。此做法
在實作以下行為時非常有用：

* 延遲計算值。
* 透過指定的鍵從映射（Map）中讀取。
* 存取資料庫。
* 在存取屬性時通知監聽器。

您可以自己在程式庫中實作這些常見行為，或是使用外部程式庫提供的現有委託。
如需更多資訊，請參閱[委託屬性](delegated-properties.md)。