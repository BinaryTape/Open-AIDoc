[//]: # (title: 類別)

> 建立類別之前，請考慮：
> * 使用 [資料類別 (data class)](data-classes.md) 來儲存資料。資料類別提供了 [`copy()` 函式](data-classes.md#copying)，可以在不變更原始物件的情況下建立修改後的執行個體複本。
> * 使用[擴充功能](extensions.md)來擴充現有類別，而不是從頭開始建立新類別。
>
{style="tip"}

與其他物件導向語言一樣，Kotlin 使用*類別*（class）來封裝資料（屬性）和行為（成員函數），以實現可重複使用且結構化的程式碼。屬性保存物件的資料，而[成員函數則處理這些資料](#member-functions-and-state)。

類別是物件的藍圖或範本，你可以透過[建構函式](#constructors-and-initializer-blocks)來建立物件。當你[建立類別的執行個體](#creating-instances)時，即是基於該藍圖建立一個具體的物件。

Kotlin 提供簡潔的語法來宣告類別。要宣告類別，請使用 `class` 關鍵字，後面加上類別名稱：

```kotlin
class Person { /*...*/ }
```

類別宣告包含： 
* **類別標頭 (Class header)**，包括但不限於：
  * `class` 關鍵字
  * 類別名稱
  * 型別參數（若有）
  * [主建構函數](#primary-constructor)（選填）
* **類別主體 (Class body)**（選填），由花括號 `{}` 包裹，並包含**類別成員**，例如：
  * [次要建構函式](#secondary-constructors)
  * [初始設定區塊](#initializer-blocks)
  * [函式](functions.md)
  * [屬性](properties.md)
  * [巢狀類別與內部類別](nested-classes.md)
  * [物件宣告](object-declarations.md)

你可以將類別標頭和主體保持在最精簡的狀態。如果類別沒有主體，可以省略花括號 `{}`：

```kotlin
// 具有主建構函數但沒有主體的類別
class Person(val name: String, var age: Int)
```

以下範例宣告了一個包含標頭與主體的類別，然後從中[建立執行個體](#creating-instances)：

```kotlin
// 具有主建構函數並初始化 name 屬性的 Person 類別
class Person(val name: String) {
    // 包含 age 屬性的類別主體
    var age: Int = 0
}

fun main() {
    // 透過呼叫建構函式建立 Person 類別的執行個體
    val person = Person("Alice")

    // 存取執行個體的屬性
    println(person.name)
    // Alice
    println(person.age)
    // 0
}
```
{kotlin-runnable="true" id="class-with-header-and-body"}

## 建立執行個體 {id="creating-instances"}

當你使用類別作為藍圖來建構可在程式中運作的實際物件時，執行個體就會被建立。

要建立類別的執行個體，請使用類別名稱後接圓括號 `()`，這與呼叫[函式](functions.md)類似：

```kotlin
// 建立 Person 類別的執行個體
val anonymousUser = Person()
```

在 Kotlin 中，你可以建立執行個體的方式有：

* **不帶引數** (`Person()`)：如果類別中已宣告預設值，則使用預設值建立執行個體。
* **帶有引數** (`Person(value)`)：透過傳遞特定值來建立執行個體。

你可以將建立的執行個體指派給可變 (`var`) 或唯讀 (`val`) [變數](basic-syntax.md#variables)：

```kotlin
// 使用預設值建立執行個體並將其指派給可變變數
var anonymousUser = Person()

// 透過傳遞特定值建立執行個體並將其指派給唯讀變數
val namedUser = Person("Joe")
```

你可以在任何需要的地方建立執行個體，例如在 [`main()` 函式](basic-syntax.md#program-entry-point)內、其他函式內部或另一個類別內部。
此外，你也可以在另一個函式內建立執行個體，並從 `main()` 呼叫該函式。

以下程式碼宣告了一個具有用於儲存名稱之屬性的 `Person` 類別。它還示範了如何使用預設建構函式的值以及特定值來建立執行個體：

```kotlin
// 具有主建構函數且以預設值初始化 name 的類別標頭
class Person(val name: String = "Sebastian")

fun main() {
    // 使用預設建構函式的值建立執行個體
    val anonymousUser = Person()

    // 透過傳遞特定值建立執行個體
    val namedUser = Person("Joe")

    // 存取執行個體的 name 屬性
    println(anonymousUser.name)
    // Sebastian
    println(namedUser.name)
    // Joe
}
```
{kotlin-runnable="true" id="create-instance-of-a-class"}

> 在 Kotlin 中，與其他物件導向程式設計語言不同，建立類別執行個體時不需要 `new` 關鍵字。
>
{style="note"}

如需有關建立巢狀類別、內部類別和匿名內部類別執行個體的資訊，請參閱[巢狀類別](nested-classes.md)章節。

## 成員函數與狀態 {id="member-functions-and-state"}

類別將其資料儲存在[屬性](properties.md)中，並在[成員函數](functions.md#member-functions)中定義其行為。執行個體的*狀態*（state）是由該類別本身宣告或從其基底類別繼承、儲存在具有[支援欄位](properties.md#backing-fields)的屬性中的一組值。

所有其他成員都不保留狀態，只能讀取和更新支援欄位所儲存的狀態。這包括成員函數以及具有[自訂 getter 或 setter](properties.md#custom-getters-and-setters)（透過其他屬性計算其值）的屬性。

使用 `var` 宣告的屬性是可變的，因此成員函數可以讀取並更新它們。每個執行個體都會維護自己的狀態，因此修改一個執行個體不會影響其他執行個體：

```kotlin
// 包含可變 balance 屬性的類別
class BankAccount(val owner: String, var balance: Int = 0) {
    // 更新狀態的成員函數
    fun deposit(amount: Int) {
        balance += amount
    }

    // 僅在有效時才更新狀態的成員函數，
    // 並回報更新是否成功
    fun withdraw(amount: Int): Boolean {
        if (amount > balance) return false
        balance -= amount
        return true
    }

    // 讀取狀態的成員函數
    fun describe(): String = "$owner has $balance coins"
}

fun main() {
    val alice = BankAccount("Alice")
    val bob = BankAccount("Bob", balance = 50)

    // 更新 alice 執行個體的狀態
    alice.deposit(100)
    println(alice.describe())
    // Alice has 100 coins

    // 提款失敗，狀態保持不變
    println(alice.withdraw(500))
    // false
    println(alice.describe())
    // Alice has 100 coins

    // 提款成功，更新狀態
    println(alice.withdraw(30))
    // true
    println(alice.describe())
    // Alice has 70 coins

    // bob 執行個體保留自己的獨立狀態
    println(bob.describe())
    // Bob has 50 coins
}
```
{kotlin-runnable="true" id="class-member-functions-state"}

因為 `val` 屬性是唯讀的，所以成員函數無法重新指派它們。對於在執行個體的生命週期內必須保持不變的資料，請使用 `val`，例如上例中的 `owner`。對於會變動的資料，請使用 `var`：

```kotlin
class BankAccount(val owner: String, var balance: Int = 0) {
    fun rename(newOwner: String) {
        // owner = newOwner // 錯誤：無法重新指派 val
        balance = 0 // OK：balance 是一個 var
    }
}
```

> 即使將執行個體指派給 `val` 變數，呼叫其成員函數仍然可以改變該執行個體的狀態。`val` 僅使*變數*唯讀，而不是其指向的物件。
>
{style="note"}

若要控制屬性的讀取或寫入方式（例如拒絕無效值），請定義[自訂 getter 或 setter](properties.md#custom-getters-and-setters)。若要對類別外部隱藏狀態，請將屬性標記為 `private`，並改為公開成員函數。更多資訊請參閱[可見性修飾詞](visibility-modifiers.md)。

## 建構函式與初始設定區塊 {id="constructors-and-initializer-blocks"}

建立類別執行個體時，會呼叫其建構函式之一。Kotlin 中的類別可以有一個[主建構函數](#primary-constructor)以及一個或多個[次要建構函式](#secondary-constructors)。

主建構函數是初始化類別的主要方式，你在類別標頭中宣告它。次要建構函式提供額外的初始化邏輯，你在類別主體中宣告它。

主建構函數和次要建構函式都是選填的。沒有宣告任何建構函式的類別仍然具有一個沒有參數的隱式主建構函數。更多資訊請參閱[無建構函式的類別](#classes-without-constructors)。

### 主建構函數 {id="primary-constructor"}

主建構函數在[建立執行個體](#creating-instances)時設定其初始狀態。主建構函數宣告僅列出參數，不能包含程式碼。請將在主建構函數執行期間必須執行的任何程式碼加入類別主體中的[初始設定區塊](#initializer-blocks)。

要宣告主建構函數，請將其放置在類別標頭中的類別名稱之後：

```kotlin
class Person constructor(name: String) { /* 類別主體 */ }
```

如果主建構函數沒有任何[註解](annotations.md)或[可見性修飾詞](visibility-modifiers.md#constructors)，你可以省略 `constructor` 關鍵字：

```kotlin
class Person(name: String) { /* 類別主體 */ }
```

主建構函數可以將參數宣告為屬性。在引數名稱前使用 `val` 關鍵字宣告唯讀屬性，使用 `var` 關鍵字宣告可變屬性：

```kotlin
class Person(val name: String, var age: Int) { /* 類別主體 */ }
```

這些建構函式參數屬性會儲存為執行個體的一部分，並且可以從類別外部存取。

也可以宣告非屬性的主建構函數參數。這些參數前面沒有 `val` 或 `var`，因此不會儲存在執行個體中，且僅在類別主體內可用：

```kotlin
// 同時也是屬性的主建構函數參數
class PersonWithProperty(val name: String) {
    fun greet() {
        println("Hello, $name")
    }
}

// 僅為主建構函數參數（不作為屬性儲存）
class PersonWithAssignment(name: String) {
    // 必須指派給屬性才能在後續使用
    val displayName: String = name
    
    fun greet() {
        println("Hello, $displayName")
    }
}
```

在主建構函數中宣告的屬性可以由類別的[成員函數](functions.md#member-functions)存取：

```kotlin
// 具有宣告屬性之主建構函數的類別
class Person(val name: String, var age: Int) {
    // 存取類別屬性的成員函數
    fun introduce(): String {
        return "Hi, I'm $name and I'm $age years old."
    }

    // 更新類別屬性的成員函數
    fun celebrateBirthday() {
        age++
    }
}

fun main() {
    val person = Person("Alice", 29)
    println(person.introduce())
    // Hi, I'm Alice and I'm 29 years old.

    // 更新執行個體的 age 屬性
    person.celebrateBirthday()
    println(person.introduce())
    // Hi, I'm Alice and I'm 30 years old.
}
```
{kotlin-runnable="true" id="class-member-function-properties"}

你也可以在主建構函數中為屬性指定預設值：

```kotlin
class Person(val name: String = "John", var age: Int = 30) { /* 類別主體 */ }
```

如果在[建立執行個體](#creating-instances)時沒有向建構函式傳遞任何值，屬性將使用其預設值：

```kotlin
// 具有包含 name 和 age 預設值之主建構函數的類別
class Person(val name: String = "John", var age: Int = 30)

fun main() {
    // 使用預設值建立執行個體
    val person = Person()
    println("Name: ${person.name}, Age: ${person.age}")
    // Name: John, Age: 30
}
```
{kotlin-runnable="true" id="class-with-primary-constructor"}

你可以使用主建構函數參數直接在類別主體中初始化額外的類別屬性：

```kotlin
// 具有包含 name 和 age 預設值之主建構函數的類別
class Person(
    val name: String = "John",
    var age: Int = 30
) {
    // 從主建構函數參數初始化 description 屬性
    val description: String = "Name: $name, Age: $age"
}

fun main() {
    // 建立 Person 類別的執行個體
    val person = Person()
    // 存取 description 屬性
    println(person.description)
    // Name: John, Age: 30
}
```
{kotlin-runnable="true" id="class-with-default-values"}

如同函式一樣，你可以在建構函式宣告中使用[尾隨逗號](coding-conventions.md#trailing-commas)：

```kotlin
class Person(
    val name: String,
    val lastName: String,
    var age: Int,
) { /* 類別主體 */ }
```

如果你希望在建立執行個體期間執行初始化程式碼，請在類別主體中使用[初始設定區塊](#initializer-blocks)。

### 初始設定區塊 {id="initializer-blocks"}

主建構函數負責初始化類別並設定其屬性。在大多數情況下，你可以透過簡單的程式碼來處理。

如果需要在[建立執行個體](#creating-instances)期間執行更複雜的操作，請將該邏輯放置在類別主體內的*初始設定區塊*（initializer blocks）中。這些區塊在主建構函數執行時執行。

使用 `init` 關鍵字後接花括號 `{}` 來宣告初始設定區塊。在花括號內寫入你想在初始化期間執行的任何程式碼：

```kotlin
// 具有初始化 name 和 age 之主建構函數的類別
class Person(val name: String, var age: Int) {
    init {
        // 當執行個體建立時，初始設定區塊會執行
        println("Person created: $name, age $age.")
    }
}

fun main() {
    // 建立 Person 類別的執行個體
    Person("John", 30)
    // Person created: John, age 30.
}
```
{kotlin-runnable="true" id="class-with-initializer-block"}

你可以根據需要加入多個初始設定區塊 (`init {}`)。它們會依照在類別主體中出現的順序，與屬性初始設定式一同執行：

```kotlin
//sampleStart
// 具有初始化 name 和 age 之主建構函數的類別
class Person(val name: String, var age: Int) {
    // 第一個初始設定區塊
    init {
        // 建立執行個體時最先執行
        println("Person created: $name, age $age.")
    }

    // 第二個初始設定區塊
    init {
        // 在第一個初始設定區塊之後執行
        if (age < 18) {
            println("$name is a minor.")
        } else {
            println("$name is an adult.")
        }
    }
}

fun main() {
    // 建立 Person 類別的執行個體
    Person("John", 30)
    // Person created: John, age 30.
    // John is an adult.
}
//sampleEnd
```
{kotlin-runnable="true" id="class-with-second-initializer-block"}

你可以在初始設定區塊中使用主建構函數參數。例如，在上述程式碼中，第一個和第二個初始設定區塊使用了來自主建構函數的 `name` 和 `age` 參數。

`init` 區塊的常見使用案例是資料驗證。例如，透過呼叫 [`require` 函式](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin/require.html)：

```kotlin
class Person(val age: Int) {
    init {
        require(age > 0) { "age must be positive" }
    }
}
```

### 次要建構函式 {id="secondary-constructors"}

在 Kotlin 中，次要建構函式是類別除了主建構函數之外可以擁有的額外建構函式。當你需要多種方式來初始化類別或為了與 [Java 互通](java-to-kotlin-interop.md)時，次要建構函式非常有用。

要宣告次要建構函式，請在類別主體內使用 `constructor` 關鍵字，並將建構函式參數放在圓括號 `()` 內。在花括號 `{}` 內加入建構函式邏輯：

```kotlin
// 具有初始化 name 和 age 之主建構函數的類別標頭
class Person(val name: String, var age: Int) {

    // 將 age 作為 String 接收並轉換為 Int 的次要建構函式
    constructor(name: String, age: String) : this(name, age.toIntOrNull() ?: 0) {
        println("$name created with converted age: ${this.age}")
    }
}

fun main() {
    // 使用將 age 作為 String 的次要建構函式
    Person("Bob", "8")
    // Bob created with converted age: 8
}
```
{kotlin-runnable="true" id="class-with-secondary-constructor"}

> 運算式 `age.toIntOrNull() ?: 0` 使用了 Elvis 運算子。更多資訊請參閱[空值安全](null-safety.md#elvis-operator)。
>
{style="tip"}

在上述程式碼中，次要建構函式透過 [`this` 關鍵字](this-expressions.md)委託給主建構函數，並傳入 `name` 以及轉換為整數的 `age` 值。`this` 指的是當前的執行個體，因此 `this.age` 存取的是正在建立的執行個體的 `age` 屬性。

如果類別有主建構函數，則每個次要建構函式都必須直接或間接地委託給它。此委託確保在執行任何次要建構函式邏輯之前，主建構函數的所有初始化邏輯都已執行完畢。

建構函式委託可以是： 
* **直接委託**：次要建構函式立即呼叫主建構函數。
* **間接委託**：一個次要建構函式呼叫另一個次要建構函式，後者再委託給主建構函數。

以下是示範直接委託與間接委託運作方式的範例：

```kotlin
// 具有初始化 name 和 age 之主建構函數的類別標頭
class Person(
    val name: String,
    var age: Int
) {
    // 直接委託給主建構函數的次要建構函式
    constructor(name: String) : this(name, 0) {
        println("Person created with default age: $age and name: $name.")
    }

    // 間接委託的次要建構函式：
    // this("Bob") -> constructor(name: String) -> 主建構函數
    constructor() : this("Bob") {
        println("New person created with default age: $age and name: $name.")
    }
}

fun main() {
    // 根據直接委託建立執行個體
    Person("Alice")
    // Person created with default age: 0 and name: Alice.

    // 根據間接委託建立執行個體
    Person()
    // Person created with default age: 0 and name: Bob.
    // New person created with default age: 0 and name: Bob.
}
```
{kotlin-runnable="true" id="class-delegation"}

在包含初始設定區塊 (`init {}`) 的類別中，這些區塊中的程式碼會成為主建構函數的一部分。由於次要建構函式會先委託給主建構函數，因此所有初始設定區塊和屬性初始設定式都會在次要建構函式主體之前執行。即使類別沒有主建構函數，委託仍然會隱式發生：

```kotlin
// 沒有主建構函數的類別標頭
class Person {
    // 建立執行個體時執行初始設定區塊
    init {
        // 在次要建構函式之前執行
        println("1. First initializer block runs")
    }

    // 接收整數參數的次要建構函式
    constructor(i: Int) {
        // 在初始設定區塊之後執行
        println("2. Person $i is created")
    }
}

fun main() {
    // 建立 Person 類別的執行個體
    Person(1)
    // 1. First initializer block runs
    // 2. Person 1 is created
}
```
{kotlin-runnable="true" id="class-delegation-sequence"}

### 無建構函式的類別 {id="classes-without-constructors"}

未宣告任何建構函式（主建構函數或次要建構函式）的類別具有一個無參數的隱式主建構函數：

```kotlin
// 沒有明確建構函式的類別
class Person {
    // 未宣告主建構函數或次要建構函式
}

fun main() {
    // 使用隱式主建構函數建立 Person 類別的執行個體
    val person = Person()
}
```

此隱式主建構函數的可見性為 public，這表示它可以從任何地方存取。
如果你不希望類別具有 public 建構函式，請宣告一個具有非預設可見性的空主建構函數：

```kotlin
class Person private constructor() { /*...*/ }
```

> 在 JVM 上，如果所有主建構函數參數都具有預設值，編譯器會隱式提供一個使用這些預設值的無參數建構函式。
> 
> 這使得 Kotlin 更容易與 [Jackson](https://github.com/FasterXML/jackson) 或 [Spring Data JPA](https://spring.io/projects/spring-data-jpa) 等透過無參數建構函式建立類別執行個體的程式庫一起使用。
>
> 在以下範例中，Kotlin 隱式提供了一個使用預設值 `""` 的無參數建構函式 `Person()`：
> 
> ```kotlin
> class Person(val personName: String = "")
> ```
>
{style="note"}

## 繼承 {id="inheritance"}

Kotlin 中的類別繼承允許你從現有類別（基底類別）建立新類別（衍生類別），繼承其屬性和函式，同時新增或修改行為。

如果衍生類別有主建構函數，則必須根據其參數在該主建構函數中初始化基底類別。

如果衍生類別沒有主建構函數，則每個[次要建構函式](#secondary-constructors)都必須自行初始化基底類別。每個次要建構函式應該要麼包含帶有基底類別建構函式引數的 `super` 關鍵字，要麼委託給該類別中另一個會初始化基底類別的次要建構函式：

```kotlin
// 開放繼承的基底類別
open class Person(val name: String) {
    init {
        println("Person $name created")
    }
}

// 沒有主建構函數的衍生類別
class Student : Person {
    var school: String

    // 使用 super 關鍵字初始化基底類別的次要建構函式
    constructor(name: String) : super(name) {
        school = "Unknown"
    }

    // 委託給另一個呼叫基底類別之次要建構函式的次要建構函式
    constructor(name: String, school: String) : this(name) {
        this.school = school
    }
}

fun main() {
    val alice = Student("Alice")
    // Person Alice created
    println(alice.school)
    // Unknown

    val bob = Student("Bob", "Engineering University")
    // Person Bob created
    println(bob.school)
    // Engineering University
}
```
{kotlin-runnable="true" id="class-super-constructor"}

不同的次要建構函式可以呼叫基底類別的不同建構函式。

有關繼承階層結構以及如何使用 `open` 關鍵字的詳細資訊，請參閱[繼承](inheritance.md)章節。

## 抽象類別 {id="abstract-classes"}

在 Kotlin 中，抽象類別是不能直接具現化的類別。它們被設計為由其他定義其具體行為的類別所繼承。這種行為稱為*實作*（implementation）。

抽象類別可以宣告抽象屬性和函式，這些必須由子類別來實作。

抽象類別也可以有建構函式。這些建構函式用於初始化類別屬性並強制子類別提供必要的參數。
使用 `abstract` 關鍵字宣告抽象類別：

```kotlin
abstract class Person(val name: String, val age: Int)
```

抽象類別可以同時包含抽象和非抽象成員（屬性與函式）。要將成員宣告為抽象，必須明確使用 `abstract` 關鍵字。

你不需要為抽象類別或函式加上 `open` 關鍵字，因為它們預設就是隱式可繼承的。
有關 `open` 關鍵字的更多詳細資訊，請參閱[繼承](inheritance.md#open-keyword)。

抽象成員在抽象類別中沒有實作。你在子類別或繼承類別中使用 `override` 函式或屬性來定義其實作：

```kotlin
// 具有宣告 name 和 age 之主建構函數的抽象類別
abstract class Person(
    val name: String,
    val age: Int
) {
    // 抽象成員
    // 不提供實作，必須由子類別實作
    abstract fun introduce()

    // 非抽象成員（具有實作）
    fun greet() {
        println("Hello, my name is $name.")
    }
}

// 為抽象成員提供實作的子類別
class Student(
    name: String,
    age: Int,
    val school: String
) : Person(name, age) {
    // 保存子類別自身狀態的可變屬性
    var credits: Int = 0

    // 更新狀態的成員函數
    fun enroll(course: String, courseCredits: Int) {
        credits += courseCredits
        println("$name enrolled in $course.")
    }

    override fun introduce() {
        println("I am $name, $age years old, and I study at $school with $credits credits.")
    }
}

fun main() {
    // 建立 Student 類別的執行個體
    val student = Student("Alice", 20, "Engineering University")
    
    // 呼叫非抽象成員
    student.greet()
    // Hello, my name is Alice.
    
    // 呼叫覆寫的抽象成員
    student.introduce()
    // I am Alice, 20 years old, and I study at Engineering University with 0 credits.

    // 更新執行個體的狀態
    student.enroll("Thermodynamics", 5)
    // Alice enrolled in Thermodynamics.
    student.enroll("Linear Algebra", 3)
    // Alice enrolled in Linear Algebra.

    // 回報更新後的狀態
    student.introduce()
    // I am Alice, 20 years old, and I study at Engineering University with 8 credits.
}
```
{kotlin-runnable="true" id="abstract-class"}

## 伴生物件 {id="companion-objects"}

在 Kotlin 中，每個類別都可以有一個[伴生物件](object-declarations.md#companion-objects)。伴生物件是一種物件宣告形式，允許你使用類別名稱存取其成員，而無需建立類別執行個體。

假設你需要撰寫一個無需建立類別執行個體即可呼叫的函式，但該函式在邏輯上仍然與該類別相關聯（例如工廠函式）。在這種情況下，你可以將其宣告在類別內部的伴生[物件宣告](object-declarations.md)中：

```kotlin
// 具有宣告 name 屬性之主建構函數的類別
class Person(
    val name: String
) {
    // 包含伴生物件的類別主體
    companion object {
        fun createAnonymous() = Person("Anonymous")
    }
}

fun main() {
    // 呼叫函式而無需建立類別執行個體
    val anonymous = Person.createAnonymous()
    println(anonymous.name)
    // Anonymous
}
```
{kotlin-runnable="true" id="class-with-companion-object"}

如果你在類別內宣告了伴生物件，則可以僅使用類別名稱作為限定詞來存取其成員。

更多資訊請參閱[伴生物件](object-declarations.md#companion-objects)。