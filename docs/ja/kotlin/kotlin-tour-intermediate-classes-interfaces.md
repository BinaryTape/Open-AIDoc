[//]: # (title: クラスとインターフェース)

<no-index/>

入門ツアー（beginner tour）では、データを保持し、コード内で共有できる特性の集まりを管理するために、クラスやデータクラスを使用する方法を学びました。やがて、プロジェクト内で効率的にコードを共有するために階層構造を作成したくなるでしょう。この章では、コードを共有するためにKotlinが提供する選択肢と、それらによってコードをより安全で保守しやすくする方法について説明します。

## クラスの継承 {id="class-inheritance"}

前の章では、元のソースコードを変更することなくクラスを拡張するために拡張関数を使用する方法を学びました。しかし、クラス**間**でコードを共有することが有用となるような、より複雑なものに取り組んでいる場合はどうでしょうか？そのような場合は、クラスの継承を使用できます。

デフォルトでは、Kotlinのクラスは継承できません。Kotlinは意図しない継承を防ぎ、クラスの保守性を高めるためにこのように設計されています。

Kotlinのクラスは**単一継承**のみをサポートしています。つまり、一度に継承できるのは**1つのクラスのみ**です。このクラスは**親（親クラス/スーパークラス）**と呼ばれます。

あるクラスの親は別のクラス（祖父母クラス）から継承でき、階層を形成します。Kotlinのクラス階層の頂点にある共通の親クラスは `Any` です。すべてのクラスは最終的に `Any` クラスを継承しています。

![Any型を持つクラス階層の例](any-type-class.png){width="200"}

`Any` クラスは、メンバー関数として `toString()` 関数を自動的に提供します。そのため、作成したどのクラスでも、この継承された関数を使用できます。例えば：

```kotlin
class Car(val make: String, val model: String, val numberOfDoors: Int)

fun main() {
    //sampleStart
    val car1 = Car("Toyota", "Corolla", 4)

    // 文字列テンプレートを介して .toString() 関数を使用し、クラスのプロパティを出力
    println("Car1: make=${car1.make}, model=${car1.model}, numberOfDoors=${car1.numberOfDoors}")
    // Car1: make=Toyota, model=Corolla, numberOfDoors=4
    //sampleEnd
}
```
{kotlin-runnable="true" id="kotlin-tour-any-class"}

クラス間でコードを共有するために継承を使用したい場合は、まず抽象クラスの使用を検討してください。

### 抽象クラス {id="abstract-classes"}

抽象クラス（abstract class）は、デフォルトで継承可能です。抽象クラスの目的は、他のクラスが継承または実装するためのメンバーを提供することです。そのため、コンストラクタは持っていますが、そこからインスタンスを直接生成することはできません。子クラス内では、`override` キーワードを使用して親のプロパティや関数の振る舞いを定義します。このように、子クラスが親クラスのメンバーを「オーバーライド（上書き）」すると表現します。

> 継承された関数やプロパティの振る舞いを定義することを、**実装**と呼びます。
> 
{style="tip"}

抽象クラスには、実装を**持つ**関数やプロパティだけでなく、抽象関数や抽象プロパティと呼ばれる、実装を**持たない**関数やプロパティも含めることができます。

抽象クラスを作成するには、`abstract` キーワードを使用します。

```kotlin
abstract class Animal
```

実装を**持たない**関数やプロパティを宣言する場合も、`abstract` キーワードを使用します。

```kotlin
abstract fun makeSound()
abstract val sound: String
```

例えば、異なる製品カテゴリを定義するための子クラスを作成できるよう、`Product` という抽象クラスを作成したいとします。

```kotlin
abstract class Product(val name: String, var price: Double) {
    // 製品カテゴリのための抽象プロパティ
    abstract val category: String

    // すべての製品で共有できる関数
    fun productInfo(): String {
        return "Product: $name, Category: $category, Price: $price"
    }
}
```

この抽象クラスでは：

* コンストラクタには、製品の `name`（名前）と `price`（価格）の2つのパラメータがあります。
* 製品カテゴリを文字列として保持する抽象プロパティがあります。
* 製品に関する情報を出力する関数があります。

電化製品（electronics）用の子クラスを作成してみましょう。子クラスで `category` プロパティの実装を定義する前に、`override` キーワードを使用する必要があります。

```kotlin
class Electronic(name: String, price: Double, val warranty: Int) : Product(name, price) {
    override val category = "Electronic"
}
```

この `Electronic` クラスは：

* `Product` 抽象クラスを継承しています。
* コンストラクタに電化製品固有の追加パラメータ `warranty`（保証期間）を持っています。
* `category` プロパティをオーバーライドして、文字列 `"Electronic"` を持つようにしています。

これで、これらのクラスを以下のように使用できます。

```kotlin
abstract class Product(val name: String, var price: Double) {
    // 製品カテゴリのための抽象プロパティ
    abstract val category: String

    // すべての製品で共有できる関数
    fun productInfo(): String {
        return "Product: $name, Category: $category, Price: $price"
    }
}

class Electronic(name: String, price: Double, val warranty: Int) : Product(name, price) {
    override val category = "Electronic"
}

//sampleStart
fun main() {
    // Electronic クラスのインスタンスを作成
    val laptop = Electronic(name = "Laptop", price = 1000.0, warranty = 2)

    println(laptop.productInfo())
    // Product: Laptop, Category: Electronic, Price: 1000.0
}
//sampleEnd
```
{kotlin-runnable="true" id="kotlin-tour-abstract-class"}

抽象クラスはこのようにコードを共有するのに適していますが、Kotlinのクラスは単一継承しかサポートしていないため、制約があります。複数のソースから継承する必要がある場合は、インターフェースの使用を検討してください。

## インターフェース {id="interfaces"}

インターフェースはクラスと似ていますが、いくつか違いがあります。

* インターフェースのインスタンスを作成することはできません。コンストラクタやヘッダーを持ちません。
* その関数やプロパティは、デフォルトで暗黙的に継承可能です。Kotlinでは、これを「オープン（open）」であると表現します。
* 実装を与えない場合でも、関数を `abstract` とマークする必要はありません。

抽象クラスと同様に、インターフェースを使用して、クラスが後で継承・実装できる一連の関数やプロパティを定義します。このアプローチにより、具体的な実装の詳細ではなく、インターフェースによって記述される抽象化に集中することができます。インターフェースを使用すると、コードは次のようになります。

* 異なるパーツを分離してそれぞれ独立して発展させられるため、よりモジュール化されます。
* 関連する関数をまとまりのあるセットにグループ化することで、理解しやすくなります。
* テスト時に実装をモックへ迅速に差し替えられるため、テストが容易になります。

インターフェースを宣言するには、`interface` キーワードを使用します。

```kotlin
interface PaymentMethod
```

### インターフェースの実装 {id="interface-implementation"}

インターフェースは多重継承をサポートしているため、1つのクラスが一度に複数のインターフェースを実装できます。まず、クラスが**1つの**インターフェースを実装するシナリオを考えてみましょう。

インターフェースを実装するクラスを作成するには、クラスヘッダーの後にコロンを追加し、続けて実装したいインターフェース名を記述します。インターフェースにはコンストラクタがないため、インターフェース名の後に丸括弧 `()` は使用しません。

```kotlin
class CreditCardPayment : PaymentMethod
```

例：

```kotlin
interface PaymentMethod {
    // 関数はデフォルトで継承可能
    fun initiatePayment(amount: Double): String
}

class CreditCardPayment(val cardNumber: String, val cardHolderName: String, val expiryDate: String) : PaymentMethod {
    override fun initiatePayment(amount: Double): String {
        // クレジットカードでの支払い処理をシミュレート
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

この例では：

* `PaymentMethod` は、実装のない `initiatePayment()` 関数を持つインターフェースです。
* `CreditCardPayment` は、`PaymentMethod` インターフェースを実装するクラスです。
* `CreditCardPayment` クラスは、継承された `initiatePayment()` 関数をオーバーライドします。
* `paymentMethod` は、`CreditCardPayment` クラスのインスタンスです。
* オーバーライドされた `initiatePayment()` 関数が、パラメータ `100.0` を渡して `paymentMethod` インスタンス上で呼び出されます。

**複数の**インターフェースを実装するクラスを作成するには、クラスヘッダーの後にコロンを追加し、続けて実装したいインターフェース名をカンマで区切って記述します。

```kotlin
class CreditCardPayment : PaymentMethod, PaymentType
```

例：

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
        // クレジットカードでの支払い処理をシミュレート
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

この例では：

* `PaymentMethod` は、実装のない `initiatePayment()` 関数を持つインターフェースです。
* `PaymentType` は、初期化されていない `paymentType` プロパティを持つインターフェースです。
* `CreditCardPayment` は、`PaymentMethod` と `PaymentType` の両インターフェースを実装するクラスです。
* `CreditCardPayment` クラスは、継承された `initiatePayment()` 関数と `paymentType` プロパティをオーバーライドします。
* `paymentMethod` は、`CreditCardPayment` クラスのインスタンスです。
* オーバーライドされた `initiatePayment()` 関数が、パラメータ `100.0` を渡して `paymentMethod` インスタンス上で呼び出されます。
* オーバーライドされた `paymentType` プロパティが、`paymentMethod` インスタンス上でアクセスされます。

インターフェースおよびインターフェースの継承の詳細については、[インターフェース](interfaces.md)を参照してください。

## 委譲 {id="delegation"}

インターフェースは便利ですが、インターフェースに多くの関数が含まれていると、その子クラスに大量のボイラープレートコードが生じる可能性があります。クラスの振る舞いの一部だけをオーバーライドしたい場合でも、多くの記述を繰り返す必要があります。

> ボイラープレートコード（Boilerplate code）とは、ソフトウェアプロジェクトの複数の箇所でほとんど変更されずに再利用されるコードの塊のことです。
> 
{style="tip"}

例えば、いくつかの関数と `color` という1つのプロパティを含む `DrawingTool` というインターフェースがあるとします。

```kotlin
interface DrawingTool {
    val color: String
    fun draw(shape: String)
    fun erase(area: String)
    fun getToolInfo(): String
}
```

`DrawingTool` インターフェースを実装し、そのすべてのメンバーの実装を提供する `PenTool` というクラスを作成します。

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

ここで、`PenTool` と同じ振る舞いを持ちながら、`color` の値だけが異なるクラスを作成したいとします。ひとつの方法は、`PenTool` クラスのインスタンスのように、`DrawingTool` インターフェースを実装するオブジェクトをパラメータとして受け取る新しいクラスを作成することです。そして、クラスの内部で `color` プロパティをオーバーライドします。

しかし、このシナリオでは `DrawingTool` インターフェースの各メンバーに対して実装を追加する必要があります。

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

`DrawingTool` インターフェースに大量のメンバー関数がある場合、`CanvasSession` クラス内のボイラープレートコードの量が多くなることがわかります。しかし、これに代わる方法があります。

Kotlinでは、`by` キーワードを使用して、インターフェースの実装をクラスインスタンスに委譲（delegate）することができます。例えば：

```kotlin
class CanvasSession(val tool: DrawingTool) : DrawingTool by tool
```

ここで `tool` は、メンバー関数の実装が委譲される `PenTool` クラスインスタンスの名前です。

これで、`CanvasSession` クラス内にメンバー関数の実装を追加する必要がなくなります。コンパイラが `PenTool` クラスからこれらを自動的に処理してくれます。これにより、大量のボイラープレートコードを書く手間が省けます。代わりに、子クラスで変更したい振る舞いのコードのみを追加します。

例えば、`color` プロパティの値を変更したい場合は次のようになります。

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
    // ボイラープレートコードは不要！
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

必要に応じて、`CanvasSession` クラスで継承されたメンバー関数の振る舞いをオーバーライドすることもできますが、継承されたすべてのメンバー関数に対して新しいコード行を追加する必要はなくなりました。

詳細については、[委譲（Delegation）](delegation.md)を参照してください。

## 演習 {completion-point="true" id="practice"}

<deflist appearance="clear" collapsible="true" numbered="true">
<def title="抽象クラスを使ってスマートデバイスを実装する" id="classes-interfaces-exercise-1">

スマートホームシステムを開発していると想像してください。スマートホームには通常、いくつかの基本機能を備えつつも固有の振る舞いを持つ、さまざまな種類のデバイスがあります。以下のコードサンプルで、子クラス `SmartLight` が正常にコンパイルできるように、`SmartDevice` という `abstract` クラスを完成させてください。

次に、`SmartDevice` クラスを継承し、どのサーモスタットが加熱中か電源が切れているかを説明する出力文を返す `turnOn()` 関数および `turnOff()` 関数を実装した、`SmartThermostat` という別の子クラスを作成してください。最後に、温度測定値を入力として受け取り、`$name thermostat set to $temperature°C.` と出力する `adjustTemperature()` という別の関数を追加してください。

```kotlin
abstract class // ここにコードを書いてください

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

class SmartThermostat // ここにコードを書いてください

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

> `SmartDevice` クラスに `turnOn()` 関数と `turnOff()` 関数を追加しておくと、後で `SmartThermostat` クラスでそれらの振る舞いをオーバーライドできます。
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
<def title="メディアのインターフェースを実装する" id="classes-interfaces-exercise-2">

`Audio`、`Video`、`Podcast` などの特定のメディアクラスを実装するために使用できる、`Media` というインターフェースを作成してください。インターフェースには以下を含める必要があります。

* メディアのタイトルを表す `title` というプロパティ。
* メディアを再生する `play()` という関数。

次に、`Media` インターフェースを実装する `Audio` というクラスを作成してください。`Audio` クラスはコンストラクタで `title` プロパティを使用し、さらに `String` 型の `composer`（作曲者）という追加プロパティを持つ必要があります。クラス内で、`"Playing audio: $title, composed by $composer"` と出力するように `play()` 関数を実装してください。

```kotlin
interface // ここにコードを書いてください

class // ここにコードを書いてください

fun main() {
    val audio = Audio("Symphony No. 5", "Beethoven")
    audio.play()
   // Playing audio: Symphony No. 5, composed by Beethoven
}
```
{kotlin-target-platform="exercise" kotlin-hidden-files="ExerciseUtils.kt" kotlin-checks-file="tour/intermediate/kotlin-tour-intermediate-classes-interfaces/classes-interfaces-exercise-2.checks.yaml" id="kotlin-tour-classes-interfaces-exercise-2"}

> クラスヘッダーで `override` キーワードを使用すると、コンストラクタ内でインターフェースのプロパティを実装できます。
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
<def title="インターフェースと抽象クラスを組み合わせる" id="classes-interfaces-exercise-3">

eコマースアプリケーション向けの決済処理システムを構築しています。各決済方法は、支払いを承認（authorize）し、取引を処理（process）できる必要があります。また、一部の決済では返金を処理できる必要もあります。

1. `Refundable` インターフェースに、返金を処理するための `refund()` という関数を追加してください。

2. `PaymentMethod` 抽象クラスで：
   * 金額を受け取り、その金額を含むメッセージを出力する `authorize()` という関数を追加してください。
   * 同じく金額を受け取る `processPayment()` という抽象関数を追加してください。

3. `Refundable` インターフェースと `PaymentMethod` 抽象クラスを実装する `CreditCard` というクラスを作成してください。このクラスで、以下の文を出力するように `refund()` 関数と `processPayment()` 関数の実装を追加してください。
   * `"Refunding $amount to the credit card."`
   * `"Processing credit card payment of $amount."`

```kotlin
interface Refundable {
    // ここにコードを書いてください
}

abstract class PaymentMethod(val name: String) {
    // ここにコードを書いてください
}

class CreditCard // ここにコードを書いてください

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
<def title="インターフェースの委譲を使って振る舞いをカスタマイズする" id="classes-interfaces-exercise-4">

基本的な機能を備えたシンプルなメッセージングアプリがありますが、コードを大幅に重複させることなく、_スマート_メッセージ用の機能を追加したいと考えています。

以下のコードで、`Messenger` インターフェースを継承しつつ、その実装を `BasicMessenger` クラスのインスタンスに委譲する `SmartMessenger` というクラスを定義してください。

`SmartMessenger` クラスで、スマートメッセージを送信するために `sendMessage()` 関数をオーバーライドしてください。この関数は入力として `message` を受け取り、`"Sending a smart message: $message"` という文を出力する必要があります。さらに、`BasicMessenger` クラスの `sendMessage()` 関数を呼び出し、メッセージの先頭に `[smart]` を付加してください。

> `SmartMessenger` クラスで `receiveMessage()` 関数を書き直す必要はありません。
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

class SmartMessenger // ここにコードを書いてください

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
    <a as="button" href="kotlin-tour-intermediate-lambdas-receiver.md" mode="outline" icon="arrow-left" icon-position="left">前のステップ</a>
  </li>
  <li>
    <a as="button" href="kotlin-tour-intermediate-objects.md" mode="classic" icon="arrow-right" icon-position="right">次のステップ</a>
  </li>
</list>