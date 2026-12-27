[//]: # (title: 類別與介面)

<no-index/>

在初學者導覽中，你學習了如何使用類別與資料類別來儲存資料，並維護可在程式碼中共享的特性集合。最終，你會希望建立階層結構，以便在專案中有效率地共享程式碼。本章將說明 Kotlin 提供用於共享程式碼的選項，以及它們如何讓你的程式碼更安全、更易於維護。

## 類別繼承 {id="class-inheritance"}

在上一章中，我們介紹了如何使用擴充函式來擴充類別，而無需修改原始原始碼。但如果你正在處理複雜的情況，在類別**之間**共享程式碼會很有用，該怎麼辦？在這種情況下，你可以使用類別繼承。

預設情況下，Kotlin 中的類別是無法被繼承的。Kotlin 這樣設計是為了防止非預期的繼承，並讓你的類別更容易維護。

Kotlin 類別僅支援**單一繼承**，這表示一次只能繼承**一個類別**。這個類別被稱為**父類別 (parent)**。

類別的父類別又繼承自另一個類別（祖父類別），從而形成階層結構。在 Kotlin 類別階層的最頂端是共同的父類別：`Any`。所有類別最終都繼承自 `Any` 類別：

![使用 Any 型別的類別階層範例](any-type-class.png){width="200"}

`Any` 類別會自動提供 `toString()` 函式作為成員函式。因此，你可以在自己的任何類別中使用這個繼承的函式。例如：

```kotlin
class Car(val make: String, val model: String, val numberOfDoors: Int)

fun main() {
    //sampleStart
    val car1 = Car("Toyota", "Corolla", 4)

    // 透過字串範本使用 .toString() 函式來印出類別屬性
    println("Car1: make=${car1.make}, model=${car1.model}, numberOfDoors=${car1.numberOfDoors}")
    // Car1: make=Toyota, model=Corolla, numberOfDoors=4
    //sampleEnd
}
```
{kotlin-runnable="true" id="kotlin-tour-any-class"}

如果你想使用繼承在類別之間共享某些程式碼，請先考慮使用抽象類別。

### 抽象類別 {id="abstract-classes"}

抽象類別預設是可以被繼承的。抽象類別的目的是提供供其他類別繼承或實作的成員。因此，它們具有建構函式，但你無法從中建立執行個體。在子類別中，你可以使用 `override` 關鍵字來定義父類別屬性與函式的行為。透過這種方式，可以說子類別「覆寫」了父類別的成員。

> 當你定義繼承的函式或屬性的行為時，我們稱之為**實作**。
> 
{style="tip"}

抽象類別可以包含**帶有**實作的函式與屬性，也可以包含**不帶**實作的函式與屬性（稱為抽象函式與抽象屬性）。

若要建立抽象類別，請使用 `abstract` 關鍵字：

```kotlin
abstract class Animal
```

若要宣告**不帶**實作的函式或屬性，同樣使用 `abstract` 關鍵字：

```kotlin
abstract fun makeSound()
abstract val sound: String
```

例如，假設你想建立一個名為 `Product` 的抽象類別，並從中建立子類別來定義不同的產品類別：

```kotlin
abstract class Product(val name: String, var price: Double) {
    // 用於產品分類的抽象屬性
    abstract val category: String

    // 可由所有產品共享的函式
    fun productInfo(): String {
        return "Product: $name, Category: $category, Price: $price"
    }
}
```

在這個抽象類別中：

* 建構函式有兩個代表產品 `name` 和 `price` 的參數。
* 有一個抽象屬性，以字串形式包含產品分類。
* 有一個可印出產品資訊的函式。

讓我們為電子產品建立一個子類別。在子類別中為 `category` 屬性定義實作之前，必須使用 `override` 關鍵字：

```kotlin
class Electronic(name: String, price: Double, val warranty: Int) : Product(name, price) {
    override val category = "Electronic"
}
```

`Electronic` 類別：

* 繼承自 `Product` 抽象類別。
* 在建構函式中有一個額外的參數：`warranty`，這是電子產品特有的。
* 覆寫 `category` 屬性使其包含字串 `"Electronic"`。

現在，你可以像這樣使用這些類別：

```kotlin
abstract class Product(val name: String, var price: Double) {
    // 用於產品分類的抽象屬性
    abstract val category: String

    // 可由所有產品共享的函式
    fun productInfo(): String {
        return "Product: $name, Category: $category, Price: $price"
    }
}

class Electronic(name: String, price: Double, val warranty: Int) : Product(name, price) {
    override val category = "Electronic"
}

//sampleStart
fun main() {
    // 建立 Electronic 類別的執行個體
    val laptop = Electronic(name = "Laptop", price = 1000.0, warranty = 2)

    println(laptop.productInfo())
    // Product: Laptop, Category: Electronic, Price: 1000.0
}
//sampleEnd
```
{kotlin-runnable="true" id="kotlin-tour-abstract-class"}

雖然抽象類別非常適合以這種方式共享程式碼，但它們受到限制，因為 Kotlin 中的類別僅支援單一繼承。如果你需要從多個來源繼承，請考慮使用介面。

## 介面 {id="interfaces"}

介面與類別相似，但它們有一些差異：

* 你無法建立介面的執行個體。它們沒有建構函式或標頭。
* 它們的函式與屬性預設是隱式可繼承的。在 Kotlin 中，我們稱之為「open」。
* 如果你沒有提供實作，不需要將它們的函式標記為 `abstract`。

與抽象類別類似，你可以使用介面來定義一組函式與屬性，供類別稍後繼承和實作。這種方法有助於你專注於介面所描述的抽象概念，而非具體的實作細節。使用介面可以讓你的程式碼：

* 更加模組化，因為它隔離了不同部分，允許它們獨立演變。
* 更容易理解，因為它將相關功能組織成一個內聚的集合。
* 更容易測試，因為你可以在測試時快速將實作替換為模擬物件 (mock)。

若要宣告介面，請使用 `interface` 關鍵字：

```kotlin
interface PaymentMethod
```

### 介面實作 {id="interface-implementation"}

介面支援多重繼承，因此一個類別可以同時實作多個介面。首先，我們來看一個類別實作**一個**介面的情境。

若要建立實作介面的類別，請在類別標頭後加上冒號，接著加上你要實作的介面名稱。介面名稱後不需要使用圓括號 `()`，因為介面沒有建構函式：

```kotlin
class CreditCardPayment : PaymentMethod
```

例如：

```kotlin
interface PaymentMethod {
    // 函式預設為可繼承的
    fun initiatePayment(amount: Double): String
}

class CreditCardPayment(val cardNumber: String, val cardHolderName: String, val expiryDate: String) : PaymentMethod {
    override fun initiatePayment(amount: Double): String {
        // 模擬使用信用卡處理付款
        return "Payment of $$amount initiated using Credit Card ending in ${cardNumber.takeLast(4)}."
    }
}

fun main() {
    val paymentMethod = CreditCardPayment("1234 5678 9012 3456", "John Doe", "12/25")
    println(paymentMethod.initiatePayment(100.0))
    // Payment of $100.0 initiated using Credit Card ending in 3456.
}
```
{kotlin-runnable="true" id="kotlin-tour-interface-inheritance"}

在該範例中：

* `PaymentMethod` 是一個具有未實作的 `initiatePayment()` 函式的介面。
* `CreditCardPayment` 是一個實作 `PaymentMethod` 介面的類別。
* `CreditCardPayment` 類別覆寫了繼承來的 `initiatePayment()` 函式。
* `paymentMethod` 是 `CreditCardPayment` 類別的執行個體。
* 在 `paymentMethod` 執行個體上呼叫覆寫後的 `initiatePayment()` 函式，並帶入參數 `100.0`。

若要建立實作**多個**介面的類別，請在類別標頭後加上冒號，接著加上你要實作的介面名稱，並以逗號分隔：

```kotlin
class CreditCardPayment : PaymentMethod, PaymentType
```

例如：

```kotlin
interface PaymentMethod {
    fun initiatePayment(amount: Double): String
}

interface PaymentType {
    val paymentType: String
}

class CreditCardPayment(val cardNumber: String, val cardHolderName: String, val expiryDate: String) : PaymentMethod,
    PaymentType {
    override fun initiatePayment(amount: Double): String {
        // 模擬使用信用卡處理付款
        return "Payment of $$amount initiated using Credit Card ending in ${cardNumber.takeLast(4)}."
    }

    override val paymentType: String = "Credit Card"
}

fun main() {
    val paymentMethod = CreditCardPayment("1234 5678 9012 3456", "John Doe", "12/25")
    println(paymentMethod.initiatePayment(100.0))
    // Payment of $100.0 initiated using Credit Card ending in 3456.

    println("Payment is by ${paymentMethod.paymentType}")
    // Payment is by Credit Card
}
```
{kotlin-runnable="true" id="kotlin-tour-interface-multiple-inheritance"}

在該範例中：

* `PaymentMethod` 是一個具有未實作的 `initiatePayment()` 函式的介面。
* `PaymentType` 是一個具有未初始化之 `paymentType` 屬性的介面。
* `CreditCardPayment` 是一個同時實作 `PaymentMethod` 與 `PaymentType` 介面的類別。
* `CreditCardPayment` 類別覆寫了繼承來的 `initiatePayment()` 函式以及 `paymentType` 屬性。
* `paymentMethod` 是 `CreditCardPayment` 類別的執行個體。
* 在 `paymentMethod` 執行個體上呼叫覆寫後的 `initiatePayment()` 函式，並帶入參數 `100.0`。
* 在 `paymentMethod` 執行個體上存取覆寫後的 `paymentType` 屬性。

如需更多關於介面與介面繼承的資訊，請參閱[介面](interfaces.md)。

## 委派 (Delegation) {id="delegation"}

介面非常實用，但如果你的介面包含許多函式，其實作子類別最後可能會充斥大量的樣板程式碼。如果你只想覆寫類別行為的一小部分，你將不得不重複撰寫許多程式碼。

> 樣板程式碼是指在軟體專案的多個部分中重複使用且幾乎沒有修改的一大段程式碼。
> 
{style="tip"}

例如，假設你有一個名為 `DrawingTool` 的介面，其中包含多個函式和一個名為 `color` 的屬性：

```kotlin
interface DrawingTool {
    val color: String
    fun draw(shape: String)
    fun erase(area: String)
    fun getToolInfo(): String
}
```

你建立了一個名為 `PenTool` 的類別，該類別實作了 `DrawingTool` 介面，並為其所有成員提供了實作：

```kotlin
class PenTool : DrawingTool {
    override val color: String = "black"

    override fun draw(shape: String) {
        println("Drawing $shape using a pen in $color")
    }

    override fun erase(area: String) {
        println("Erasing $area with pen tool")
    }

    override fun getToolInfo(): String {
        return "PenTool(color=$color)"
    }
}
```

你希望建立一個類似 `PenTool` 的類別，具有相同的行為但不同的 `color` 值。一種方法是建立一個新類別，該類別接受實作 `DrawingTool` 介面的物件作為參數，例如 `PenTool` 類別執行個體。然後，在該類別內部，你可以覆寫 `color` 屬性。

但在這種情況下，你需要為 `DrawingTool` 介面的每個成員新增實作：

```kotlin
interface DrawingTool {
    val color: String
    fun draw(shape: String)
    fun erase(area: String)
    fun getToolInfo(): String
}

class PenTool : DrawingTool {
    override val color: String = "black"

    override fun draw(shape: String) {
        println("Drawing $shape using a pen in $color")
    }

    override fun erase(area: String) {
        println("Erasing $area with pen tool")
    }

    override fun getToolInfo(): String {
        return "PenTool(color=$color)"
    }
}
//sampleStart
class CanvasSession(val tool: DrawingTool) : DrawingTool {
    override val color: String = "blue"

    override fun draw(shape: String) {
        tool.draw(shape)
    }

    override fun erase(area: String) {
        tool.erase(area)
    }

    override fun getToolInfo(): String {
        return tool.getToolInfo()
    }
}
//sampleEnd
fun main() {
    val pen = PenTool()
    val session = CanvasSession(pen)

    println("Pen color: ${pen.color}")
    // Pen color: black

    println("Session color: ${session.color}")
    // Session color: blue

    session.draw("circle")
    // Drawing circle with pen in black

    session.erase("top-left corner")
    // Erasing top-left corner with pen tool

    println(session.getToolInfo())
    // PenTool(color=black)
}
```
{kotlin-runnable="true" id="kotlin-tour-interface-non-delegation"}

你可以看到，如果在 `DrawingTool` 介面中有大量的成員函式，`CanvasSession` 類別中的樣板程式碼數量將會非常龐大。不過，還有另一種選擇。

在 Kotlin 中，你可以使用 `by` 關鍵字將介面實作委派給一個類別執行個體。例如：

```kotlin
class CanvasSession(val tool: DrawingTool) : DrawingTool by tool
```

在這裡，`tool` 是成員函式實作所委派給的 `PenTool` 類別執行個體名稱。

現在你不需要在 `CanvasSession` 類別中為這些成員函式新增實作。編譯器會自動為你從 `PenTool` 類別中處理這件事。這免去了編寫大量樣板程式碼的麻煩。相反地，你只需要針對想要為子類別修改的行為新增程式碼。

例如，如果你想變更 `color` 屬性的值：

```kotlin
interface DrawingTool {
    val color: String
    fun draw(shape: String)
    fun erase(area: String)
    fun getToolInfo(): String
}

class PenTool : DrawingTool {
    override val color: String = "black"

    override fun draw(shape: String) {
        println("Drawing $shape using a pen in $color")
    }

    override fun erase(area: String) {
        println("Erasing $area with pen tool")
    }

    override fun getToolInfo(): String {
        return "PenTool(color=$color)"
    }
}

//sampleStart
class CanvasSession(val tool: DrawingTool) : DrawingTool by tool {
    // 沒有樣板程式碼！
    override val color: String = "blue"
}
//sampleEnd
fun main() {
    val pen = PenTool()
    val session = CanvasSession(pen)

    println("Pen color: ${pen.color}")
    // Pen color: black

    println("Session color: ${session.color}")
    // Session color: blue

    session.draw("circle")
    // Drawing circle with pen in black

    session.erase("top-left corner")
    // Erasing top-left corner with pen tool

    println(session.getToolInfo())
    // PenTool(color=black)
}
```
{kotlin-runnable="true" id="kotlin-tour-interface-delegation"}

如果你想要，也可以在 `CanvasSession` 類別中覆寫繼承的成員函式行為，但現在你不再需要為每個繼承的成員函式編寫新程式碼行。

如需更多資訊，請參閱[委派](delegation.md)。

## 練習 {completion-point="true" id="practice"}

<deflist appearance="clear" collapsible="true" numbered="true">
<def title="使用抽象類別實作智慧裝置" id="classes-interfaces-exercise-1">

試想你正在開發一個智慧家庭系統。智慧家庭通常具有不同類型的裝置，它們都具備一些基本功能，但同時也具有獨特的行為。在下方的程式碼範例中，完成名為 `SmartDevice` 的 `abstract` 類別，讓子類別 `SmartLight` 能夠成功編譯。

接著，建立另一個繼承自 `SmartDevice` 類別的子類別 `SmartThermostat`，並實作 `turnOn()` 與 `turnOff()` 函式，回傳描述哪台溫控器正在加熱或已關閉的列印陳述式。最後，新增另一個名為 `adjustTemperature()` 的函式，該函式接收溫度量測值作為輸入，並印出：`$name thermostat set to $temperature°C.`

```kotlin
abstract class // 在此處編寫你的程式碼

class SmartLight(name: String) : SmartDevice(name) {
    override fun turnOn() {
        println("$name is now ON.")
    }

    override fun turnOff() {
        println("$name is now OFF.")
    }

   fun adjustBrightness(level: Int) {
        println("Adjusting $name brightness to $level%.")
    }
}

class SmartThermostat // 在此處編寫你的程式碼

fun main() {
    val livingRoomLight = SmartLight("Living Room Light")
    val bedroomThermostat = SmartThermostat("Bedroom Thermostat")
    
    livingRoomLight.turnOn()
    // Living Room Light is now ON.
    livingRoomLight.adjustBrightness(10)
    // Adjusting Living Room Light brightness to 10%.
    livingRoomLight.turnOff()
    // Living Room Light is now OFF.

    bedroomThermostat.turnOn()
    // Bedroom Thermostat thermostat is now heating.
    bedroomThermostat.adjustTemperature(5)
    // Bedroom Thermostat thermostat set to 5°C.
    bedroomThermostat.turnOff()
    // Bedroom Thermostat thermostat is now off.
}
```
{kotlin-target-platform="exercise" kotlin-hidden-files="ExerciseUtils.kt" kotlin-checks-file="tour/intermediate/kotlin-tour-intermediate-classes-interfaces/classes-interfaces-exercise-1.checks.yaml" id="kotlin-tour-classes-interfaces-exercise-1"}

> 在 `SmartDevice` 類別中新增 `turnOn()` 與 `turnOff()` 函式，以便稍後在 `SmartThermostat` 類別中覆寫它們的行為。
{style="hint"}

```kotlin
abstract class SmartDevice(val name: String) {
    abstract fun turnOn()
    abstract fun turnOff()
}

class SmartLight(name: String) : SmartDevice(name) {
    override fun turnOn() {
        println("$name is now ON.")
    }

    override fun turnOff() {
        println("$name is now OFF.")
    }

   fun adjustBrightness(level: Int) {
        println("Adjusting $name brightness to $level%.")
    }
}

class SmartThermostat(name: String) : SmartDevice(name) {
    override fun turnOn() {
        println("$name thermostat is now heating.")
    }

    override fun turnOff() {
        println("$name thermostat is now off.")
    }

   fun adjustTemperature(temperature: Int) {
        println("$name thermostat set to $temperature°C.")
    }
}

fun main() {
    val livingRoomLight = SmartLight("Living Room Light")
    val bedroomThermostat = SmartThermostat("Bedroom Thermostat")
    
    livingRoomLight.turnOn()
    // Living Room Light is now ON.
    livingRoomLight.adjustBrightness(10)
    // Adjusting Living Room Light brightness to 10%.
    livingRoomLight.turnOff()
    // Living Room Light is now OFF.

    bedroomThermostat.turnOn()
    // Bedroom Thermostat thermostat is now heating.
    bedroomThermostat.adjustTemperature(5)
    // Bedroom Thermostat thermostat set to 5°C.
    bedroomThermostat.turnOff()
    // Bedroom Thermostat thermostat is now off.
}
```
{solution="true" id="kotlin-tour-classes-interfaces-solution-1"}

</def>
<def title="實作媒體介面" id="classes-interfaces-exercise-2">

建立一個名為 `Media` 的介面，用於實作特定的媒體類別，例如 `Audio`、`Video` 或 `Podcast`。你的介面必須包含：

* 一個名為 `title` 的屬性，代表媒體的標題。
* 一個名為 `play()` 的函式，用於播放媒體。

接著，建立一個實作 `Media` 介面的 `Audio` 類別。`Audio` 類別必須在建構函式中使用 `title` 屬性，並包含一個型別為 `String` 的額外屬性 `composer`。在類別中實作 `play()` 函式以印出以下內容：`"Playing audio: $title, composed by $composer"`。

```kotlin
interface // 在此處編寫你的程式碼

class // 在此處編寫你的程式碼

fun main() {
    val audio = Audio("Symphony No. 5", "Beethoven")
    audio.play()
   // Playing audio: Symphony No. 5, composed by Beethoven
}
```
{kotlin-target-platform="exercise" kotlin-hidden-files="ExerciseUtils.kt" kotlin-checks-file="tour/intermediate/kotlin-tour-intermediate-classes-interfaces/classes-interfaces-exercise-2.checks.yaml" id="kotlin-tour-classes-interfaces-exercise-2"}

> 你可以在類別標頭中使用 `override` 關鍵字，在建構函式中實作來自介面的屬性。
{style="hint"}

```kotlin
interface Media {
    val title: String
    fun play()
}

class Audio(override val title: String, val composer: String) : Media {
    override fun play() {
        println("Playing audio: $title, composed by $composer")
    }
}

fun main() {
    val audio = Audio("Symphony No. 5", "Beethoven")
    audio.play()
   // Playing audio: Symphony No. 5, composed by Beethoven
}
```
{solution="true" id="kotlin-tour-classes-interfaces-solution-2"}

</def>
<def title="結合介面與抽象類別" id="classes-interfaces-exercise-3">

你正在為電子商務應用程式建構付款處理系統。每種付款方式都需要能夠授權付款並處理交易。有些付款方式還需要能夠處理退款。

1. 在 `Refundable` 介面中，新增一個名為 `refund()` 的函式以處理退款。

2. 在 `PaymentMethod` 抽象類別中：
   * 新增一個名為 `authorize()` 的函式，該函式接收金額並印出包含該金額的訊息。
   * 新增一個名為 `processPayment()` 的抽象函式，該函式同樣接收金額。

3. 建立一個名為 `CreditCard` 的類別，實作 `Refundable` 介面並繼承 `PaymentMethod` 抽象類別。在該類別中，為 `refund()` 和 `processPayment()` 函式新增實作，使其印出下列陳述式：
   * `"Refunding $amount to the credit card."`
   * `"Processing credit card payment of $amount."`

```kotlin
interface Refundable {
    // 在此處編寫你的程式碼
}

abstract class PaymentMethod(val name: String) {
    // 在此處編寫你的程式碼
}

class CreditCard // 在此處編寫你的程式碼

fun main() {
    val visa = CreditCard("Visa")
    
    visa.authorize(100.0)
    // Authorizing payment of $100.0.
    visa.processPayment(100.0)
    // Processing credit card payment of $100.0.
    visa.refund(50.0)
    // Refunding $50.0 to the credit card.
}
```
{kotlin-target-platform="exercise" kotlin-hidden-files="ExerciseUtils.kt" kotlin-checks-file="tour/intermediate/kotlin-tour-intermediate-classes-interfaces/classes-interfaces-exercise-3.checks.yaml" id="kotlin-tour-classes-interfaces-exercise-3"}

```kotlin
interface Refundable {
    fun refund(amount: Double)
}

abstract class PaymentMethod(val name: String) {
    fun authorize(amount: Double) {
        println("Authorizing payment of $$amount.")
    }

    abstract fun processPayment(amount: Double)
}

class CreditCard(name: String) : PaymentMethod(name), Refundable {
    override fun processPayment(amount: Double) {
        println("Processing credit card payment of $$amount.")
    }

    override fun refund(amount: Double) {
        println("Refunding $$amount to the credit card.")
    }
}

fun main() {
    val visa = CreditCard("Visa")
    
    visa.authorize(100.0)
    // Authorizing payment of $100.0.
    visa.processPayment(100.0)
    // Processing credit card payment of $100.0.
    visa.refund(50.0)
    // Refunding $50.0 to the credit card.
}
```
{solution="true" id="kotlin-tour-classes-interfaces-solution-3"}

</def>
<def title="透過介面委派自訂行為" id="classes-interfaces-exercise-4">

你有一個具備基本功能的簡易通訊應用程式，但你想為*智慧*訊息新增一些功能，同時又不想大幅重複你的程式碼。

在下方的程式碼中，定義一個名為 `SmartMessenger` 的類別，該類別繼承自 `Messenger` 介面，但將實作委派給 `BasicMessenger` 類別的執行個體。

在 `SmartMessenger` 類別中，覆寫 `sendMessage()` 函式以傳送智慧訊息。該函式必須接收 `message` 作為輸入，並傳回印出陳述式：`"Sending a smart message: $message"`。此外，呼叫來自 `BasicMessenger` 類別的 `sendMessage()` 函式，並在訊息前加上前綴 `[smart]`。

> 你不需要在 `SmartMessenger` 類別中重寫 `receiveMessage()` 函式。
> 
{style="note"}

```kotlin
interface Messenger {
    fun sendMessage(message: String)
    fun receiveMessage(): String
}

class BasicMessenger : Messenger {
    override fun sendMessage(message: String) {
        println("Sending message: $message")
    }

    override fun receiveMessage(): String {
        return "You've got a new message!"
    }
}

class SmartMessenger // 在此處編寫你的程式碼

fun main() {
    val basicMessenger = BasicMessenger()
    val smartMessenger = SmartMessenger(basicMessenger)
    
    basicMessenger.sendMessage("Hello!")
    // Sending message: Hello!
    println(smartMessenger.receiveMessage())
    // You've got a new message!
    smartMessenger.sendMessage("Hello from SmartMessenger!")
    // Sending a smart message: Hello from SmartMessenger!
    // Sending message: [smart] Hello from SmartMessenger!
}
```
{kotlin-target-platform="exercise" kotlin-hidden-files="ExerciseUtils.kt" kotlin-checks-file="tour/intermediate/kotlin-tour-intermediate-classes-interfaces/classes-interfaces-exercise-4.checks.yaml" id="kotlin-tour-classes-interfaces-exercise-4"}

```kotlin
interface Messenger {
    fun sendMessage(message: String)
    fun receiveMessage(): String
}

class BasicMessenger : Messenger {
    override fun sendMessage(message: String) {
        println("Sending message: $message")
    }

    override fun receiveMessage(): String {
        return "You've got a new message!"
    }
}

class SmartMessenger(val basicMessenger: BasicMessenger) : Messenger by basicMessenger {
    override fun sendMessage(message: String) {
        println("Sending a smart message: $message")
        basicMessenger.sendMessage("[smart] $message")
    }
}

fun main() {
    val basicMessenger = BasicMessenger()
    val smartMessenger = SmartMessenger(basicMessenger)
    
    basicMessenger.sendMessage("Hello!")
    // Sending message: Hello!
    println(smartMessenger.receiveMessage())
    // You've got a new message!
    smartMessenger.sendMessage("Hello from SmartMessenger!")
    // Sending a smart message: Hello from SmartMessenger!
    // Sending message: [smart] Hello from SmartMessenger!
}
```
{solution="true" id="kotlin-tour-classes-interfaces-solution-4"}

</def>
</deflist>

<seealso></seealso>

<list columns="2" id="tour-nav">
  <li>
    <a as="button" href="kotlin-tour-intermediate-lambdas-receiver.md" mode="outline" icon="arrow-left" icon-position="left">上一步</a>
  </li>
  <li>
    <a as="button" href="kotlin-tour-intermediate-objects.md" mode="classic" icon="arrow-right" icon-position="right">下一步</a>
  </li>
</list>