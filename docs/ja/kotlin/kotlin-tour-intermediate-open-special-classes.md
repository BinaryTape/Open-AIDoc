[//]: # (title: Openクラスと特殊なクラス)

<no-index/>

この章では、openクラス、インターフェースとの連携方法、およびKotlinで利用できるその他の特殊な種類のクラスについて学びます。

## Openクラス {id="open-classes"}

インターフェースや抽象クラスを使用できない場合、クラスを **open** として宣言することで、明示的に継承可能にできます。
これを行うには、クラス宣言の前に `open` キーワードを使用します。

```kotlin
open class Vehicle(val make: String, val model: String)
```

別のクラスから継承するクラスを作成するには、クラスヘッダーの後にコロン（`:`）を追加し、続いて継承したい親クラスのコンストラクタ呼び出しを記述します。この例では、`Car` クラスが `Vehicle` クラスを継承しています。

```kotlin
open class Vehicle(val make: String, val model: String)

class Car(make: String, model: String, val numberOfDoors: Int) : Vehicle(make, model)

fun main() {
    // Carクラスのインスタンスを作成します
    val car = Car("Toyota", "Corolla", 4)

    // 車の詳細を出力します
    println("Car Info: Make - ${car.make}, Model - ${car.model}, Number of doors - ${car.numberOfDoors}")
    // Car Info: Make - Toyota, Model - Corolla, Number of doors - 4
}
```
{kotlin-runnable="true" id="kotlin-tour-classes-open-class"}

通常のクラスインスタンスを作成するときと同様に、クラスが親クラスから継承している場合、親クラスのヘッダーで宣言されているすべてのパラメータを初期化する必要があります。したがって、この例では、`Car` クラスの `car` インスタンスが親クラスのパラメータである `make` と `model` を初期化しています。

### 継承した動作のオーバーライド {id="overriding-inherited-behavior"}

クラスから継承しつつ、その動作の一部を変更したい場合は、継承した動作をオーバーライドできます。

デフォルトでは、親クラスのメンバ関数やプロパティをオーバーライドすることはできません。抽象クラスと同様に、特別なキーワードを追加する必要があります。

#### メンバ関数 {id="member-functions"}

親クラスの関数がオーバーライドされることを許可するには、親クラスの関数宣言の前に `open` キーワードを使用します。

```kotlin
open fun displayInfo() {}
```
{validate="false"}

継承したメンバ関数をオーバーライドするには、子クラスの関数宣言の前に `override` キーワードを使用します。

```kotlin
override fun displayInfo() {}
```
{validate="false"}

例えば、次のようになります。

```kotlin
open class Vehicle(val make: String, val model: String) {
    open fun displayInfo() {
        println("Vehicle Info: Make - $make, Model - $model")
    }
}

class Car(make: String, model: String, val numberOfDoors: Int) : Vehicle(make, model) {
    override fun displayInfo() {
        println("Car Info: Make - $make, Model - $model, Number of Doors - $numberOfDoors")
    }
}

fun main() {
    val car1 = Car("Toyota", "Corolla", 4)
    val car2 = Car("Honda", "Civic", 2)

    // オーバーライドされたdisplayInfo()関数を使用します
    car1.displayInfo()
    // Car Info: Make - Toyota, Model - Corolla, Number of Doors - 4
    car2.displayInfo()
    // Car Info: Make - Honda, Model - Civic, Number of Doors - 2
}
```
{kotlin-runnable="true" id="kotlin-tour-class-override-function"}

この例では以下を行っています。

* `Vehicle` クラスを継承する `Car` クラスの2つのインスタンス、`car1` と `car2` を作成します。
* `Car` クラスで `displayInfo()` 関数をオーバーライドし、ドアの数も出力するようにします。
* `car1` および `car2` インスタンスでオーバーライドされた `displayInfo()` 関数を呼び出します。

#### プロパティ {id="properties"}

Kotlinでは、`open` キーワードを使用してプロパティを継承可能にし、後でオーバーライドすることは一般的なプラクティスではありません。多くの場合、プロパティがデフォルトで継承可能である抽象クラスやインターフェースを使用します。

openクラス内のプロパティは子クラスからアクセスできます。一般的に、新しいプロパティでオーバーライドするよりも、直接アクセスする方が優れています。

例えば、後でオーバーライドしたい `transmissionType` というプロパティがあるとします。プロパティをオーバーライドするための構文は、メンバ関数をオーバーライドする場合とまったく同じです。以下のように記述できます。

```kotlin
open class Vehicle(val make: String, val model: String) {
    open val transmissionType: String = "Manual"
}

class Car(make: String, model: String, val numberOfDoors: Int) : Vehicle(make, model) {
    override val transmissionType: String = "Automatic"
}
```

しかし、これは良いプラクティスではありません。代わりに、継承可能なクラスのコンストラクタにプロパティを追加し、`Car` 子クラスを作成するときにその値を宣言することができます。

```kotlin
open class Vehicle(val make: String, val model: String, val transmissionType: String = "Manual")

class Car(make: String, model: String, val numberOfDoors: Int) : Vehicle(make, model, "Automatic")
```

プロパティをオーバーライドする代わりに直接アクセスすることで、よりシンプルで読みやすいコードになります。親クラスで一度プロパティを宣言し、コンストラクタを介してその値を渡すことで、子クラスでの不要なオーバーライドを排除できます。

クラスの継承とクラスの動作のオーバーライドについて詳しくは、[継承（Inheritance）](inheritance.md)を参照してください。

### Openクラスとインターフェース {id="open-classes-and-interfaces"}

クラスの継承 **と** 複数のインターフェースの実装を同時に行うクラスを作成できます。この場合、コロンの後に親クラスを最初に宣言してから、インターフェースを列挙する必要があります。

```kotlin
// インターフェースを定義します
interface EcoFriendly {
    val emissionLevel: String
}

interface ElectricVehicle {
    val batteryCapacity: Double
}

// 親クラス
open class Vehicle(val make: String, val model: String)

// 子クラス
open class Car(make: String, model: String, val numberOfDoors: Int) : Vehicle(make, model)

// Carから継承し、2つのインターフェースを実装する新しいクラス
class ElectricCar(
    make: String,
    model: String,
    numberOfDoors: Int,
    val capacity: Double,
    val emission: String
) : Car(make, model, numberOfDoors), EcoFriendly, ElectricVehicle {
    override val batteryCapacity: Double = capacity
    override val emissionLevel: String = emission
}
```

## 特殊なクラス {id="special-classes"}

抽象クラス、openクラス、データクラスに加えて、Kotlinには特定の動作を制限したり、小さなオブジェクトを作成する際のパフォーマンスへの影響を軽減したりするなど、さまざまな目的のために設計された特殊な種類のクラスがあります。

### Sealedクラス {id="sealed-classes"}

継承を制限したい場合があります。これはsealedクラスを使用して行えます。sealedクラスは、特殊な種類の[抽象クラス](kotlin-tour-intermediate-classes-interfaces.md#abstract-classes)です。クラスをsealedとして宣言すると、同じパッケージ内からしかその子クラスを作成できなくなります。このスコープ外からsealedクラスを継承することはできません。

> パッケージとは、関連するクラスや関数を集めたコードのコレクションであり、通常はディレクトリ内に配置されます。Kotlinのパッケージについて詳しくは、[パッケージとインポート（Packages and imports）](packages.md)を参照してください。
> 
{style="tip"}

sealedクラスを作成するには、`sealed` キーワードを使用します。

```kotlin
sealed class Mammal
```

sealedクラスは、`when` 式と組み合わせると特に便利です。`when` 式を使用することで、考えられるすべての子クラスに対する動作を定義できます。例えば、次のようになります。

```kotlin
sealed class Mammal(val name: String)

class Cat(val catName: String) : Mammal(catName)
class Human(val humanName: String, val job: String) : Mammal(humanName)

fun greetMammal(mammal: Mammal): String {
    when (mammal) {
        is Human -> return "Hello ${mammal.name}; You're working as a ${mammal.job}"
        is Cat -> return "Hello ${mammal.name}"   
    }
}

fun main() {
    println(greetMammal(Cat("Snowy")))
    // Hello Snowy
}
```
{kotlin-runnable="true" id="kotlin-tour-sealed-classes"}

この例では以下を行っています。

* コンストラクタに `name` パラメータを持つ `Mammal` というsealedクラスがあります。
* `Cat` クラスは `Mammal` sealedクラスを継承し、自身のコンストラクタの `catName` パラメータを `Mammal` クラスの `name` パラメータとして使用します。
* `Human` クラスは `Mammal` sealedクラスを継承し、自身のコンストラクタの `humanName` パラメータを `Mammal` クラスの `name` パラメータとして使用します。また、コンストラクタに `job` パラメータも持っています。
* `greetMammal()` 関数は `Mammal` 型の引数を受け取り、文字列を返します。
* `greetMammal()` 関数の本体内には、[`is` 演算子](typecasts.md#is-and-is-operators)を使用して `mammal` の型をチェックし、実行するアクションを決定する `when` 式があります。
* `main()` 関数は、`Cat` クラスのインスタンスと `Snowy` という `name` パラメータを使用して `greetMammal()` 関数を呼び出します。

> 本ツアーでは、`is` 演算子について[Null安全性（Null safety）](kotlin-tour-intermediate-null-safety.md)の章で詳しく説明します。
> 
{style="tip"}

sealedクラスと推奨されるユースケースについて詳しくは、[SealedクラスとSealedインターフェース（Sealed classes and interfaces）](sealed-classes.md)を参照してください。

### Enumクラス {id="enum-classes"}

Enumクラスは、クラス内で有限の明確な値のセットを表したい場合に便利です。enumクラスにはenum定数が含まれ、これらはそれ自体がenumクラスのインスタンスです。

enumクラスを作成するには、`enum` キーワードを使用します。

```kotlin
enum class State
```

プロセスのさまざまな状態を含むenumクラスを作成したいとしましょう。各enum定数はカンマ `,` で区切る必要があります。

```kotlin
enum class State {
    IDLE, RUNNING, FINISHED
}
```

`State` enumクラスには、`IDLE`、`RUNNING`、`FINISHED` というenum定数があります。enum定数にアクセスするには、クラス名の後に `.` とenum定数名を続けます。

```kotlin
val state = State.RUNNING
```

このenumクラスを `when` 式と一緒に使用して、enum定数の値に応じて実行するアクションを定義できます。

```kotlin
enum class State {
    IDLE, RUNNING, FINISHED
}

fun main() {
    val state = State.RUNNING
    val message = when (state) {
        State.IDLE -> "It's idle"
        State.RUNNING -> "It's running"
        State.FINISHED -> "It's finished"
    }
    println(message)
    // It's running
}
```
{kotlin-runnable="true" id="kotlin-tour-enum-classes"}

enumクラスには、通常のクラスと同様にプロパティやメンバ関数を持たせることができます。

例えば、HTMLを扱っていて、いくつかの色を含むenumクラスを作成したいとします。各色に、RGB値を16進数として保持する `rgb` というプロパティを持たせたいとします。enum定数を作成する際は、このプロパティで初期化する必要があります。

```kotlin
enum class Color(val rgb: Int) {
    RED(0xFF0000),
    GREEN(0x00FF00),
    BLUE(0x0000FF),
    YELLOW(0xFFFF00)
}
```

> Kotlinは16進数を整数として格納するため、`rgb` プロパティの型は `String` ではなく `Int` になります。
>
{style="note"}

このクラスにメンバ関数を追加するには、セミコロン `;` を使ってenum定数と区切ります。

```kotlin
enum class Color(val rgb: Int) {
    RED(0xFF0000),
    GREEN(0x00FF00),
    BLUE(0x0000FF),
    YELLOW(0xFFFF00);

    fun containsRed() = (this.rgb and 0xFF0000 != 0)
}

fun main() {
    val red = Color.RED
    
    // enum定数のcontainsRed()関数を呼び出します
    println(red.containsRed())
    // true

    // クラス名経由でenum定数のcontainsRed()関数を呼び出します
    println(Color.BLUE.containsRed())
    // false
  
    println(Color.YELLOW.containsRed())
    // true
}
```
{kotlin-runnable="true" id="kotlin-tour-interface-enum-classes-members"}

この例では、`containsRed()` メンバ関数が `this` キーワードを使用してenum定数の `rgb` プロパティの値にアクセスし、16進数値の先頭ビットに `FF` が含まれているかどうかをチェックしてブール値を返します。

詳細については、[Enumクラス（Enum classes）](enum-classes.md)を参照してください。

### インラインバリュークラス {id="inline-value-classes"}

コード内で、クラスから小さなオブジェクトを作成して短時間だけ使用したい場合があります。このアプローチはパフォーマンスに影響を与える可能性があります。インラインバリュークラスは、このようなパフォーマンスへの影響を回避する特別な種類のクラスです。ただし、値のみを保持できます。

インラインバリュークラスを作成するには、`value` キーワードと `@JvmInline` アノテーションを使用します。

```kotlin
@JvmInline
value class Email
```

> `@JvmInline` アノテーションは、コードのコンパイル時に最適化を行うようKotlinに指示します。詳しくは、[アノテーション（Annotations）](annotations.md)を参照してください。
> 
{style="tip"}

インラインバリュークラスは、クラスヘッダーで初期化される単一のプロパティを **必ず** 持たなければなりません。

メールアドレスを受け取るクラスを作成したいとしましょう。

```kotlin
// addressプロパティはクラスヘッダーで初期化されます。
@JvmInline
value class Email(val address: String)

fun sendEmail(email: Email) {
    println("Sending email to ${email.address}")
}

fun main() {
    val myEmail = Email("example@example.com")
    sendEmail(myEmail)
    // Sending email to example@example.com
}
```
{kotlin-runnable="true" id="kotlin-tour-inline-value-class"}

この例では以下を行っています。

* `Email` は、クラスヘッダーに1つのプロパティ `address` を持つインラインバリュークラスです。
* `sendEmail()` 関数は `Email` 型のオブジェクトを受け取り、標準出力に文字列を出力します。
* `main()` 関数は以下を行います。
    * `myEmail` という `Email` クラスのインスタンスを作成します。
    * `myEmail` オブジェクトを渡して `sendEmail()` 関数を呼び出します。

インラインバリュークラスを使用することで、クラスがインライン化され、オブジェクトを作成せずにコード内で直接使用できるようになります。これにより、メモリフットプリントが大幅に削減され、コードの実行時パフォーマンスが向上します。

インラインバリュークラスについて詳しくは、[インラインバリュークラス（Inline value classes）](inline-classes.md)を参照してください。

## 練習問題 {completion-point="true" id="practice"}

<deflist appearance="clear" collapsible="true" numbered="true">
<def title="sealedクラスを使用して配送状況をモデル化する" id="special-classes-exercise-1">

あなたは配送サービスを管理しており、荷物のステータスを追跡する方法が必要です。`Pending`、`InTransit`、`Delivered`、`Canceled` の各ステータスを表すデータクラスを含む、`DeliveryStatus` というsealedクラスを作成してください。`main()` 関数のコードが正常に実行されるように、`DeliveryStatus` クラスの宣言を完成させてください。

```kotlin
sealed class // Write your code here

fun printDeliveryStatus(status: DeliveryStatus) {
    when (status) {
        is DeliveryStatus.Pending -> {
            println("The package is pending pickup from ${status.sender}.")
        }
        is DeliveryStatus.InTransit -> {
            println("The package is in transit and expected to arrive by ${status.estimatedDeliveryDate}.")
        }
        is DeliveryStatus.Delivered -> {
            println("The package was delivered to ${status.recipient} on ${status.deliveryDate}.")
        }
        is DeliveryStatus.Canceled -> {
            println("The delivery was canceled due to: ${status.reason}.")
        }
    }
}

fun main() {
    val status1: DeliveryStatus = DeliveryStatus.Pending("Alice")
    val status2: DeliveryStatus = DeliveryStatus.InTransit("2024-11-20")
    val status3: DeliveryStatus = DeliveryStatus.Delivered("2024-11-18", "Bob")
    val status4: DeliveryStatus = DeliveryStatus.Canceled("Address not found")

    printDeliveryStatus(status1)
    // The package is pending pickup from Alice.
    printDeliveryStatus(status2)
    // The package is in transit and expected to arrive by 2024-11-20.
    printDeliveryStatus(status3)
    // The package was delivered to Bob on 2024-11-18.
    printDeliveryStatus(status4)
    // The delivery was canceled due to: Address not found.
}
```
{kotlin-target-platform="exercise" kotlin-hidden-files="ExerciseUtils.kt" kotlin-checks-file="tour/intermediate/kotlin-tour-intermediate-open-special-classes/special-classes-exercise-1.checks.yaml" id="kotlin-tour-special-classes-exercise-1"}

```kotlin
sealed class DeliveryStatus {
    data class Pending(val sender: String) : DeliveryStatus()
    data class InTransit(val estimatedDeliveryDate: String) : DeliveryStatus()
    data class Delivered(val deliveryDate: String, val recipient: String) : DeliveryStatus()
    data class Canceled(val reason: String) : DeliveryStatus()
}

fun printDeliveryStatus(status: DeliveryStatus) {
    when (status) {
        is DeliveryStatus.Pending -> {
            println("The package is pending pickup from ${status.sender}.")
        }
        is DeliveryStatus.InTransit -> {
            println("The package is in transit and expected to arrive by ${status.estimatedDeliveryDate}.")
        }
        is DeliveryStatus.Delivered -> {
            println("The package was delivered to ${status.recipient} on ${status.deliveryDate}.")
        }
        is DeliveryStatus.Canceled -> {
            println("The delivery was canceled due to: ${status.reason}.")
        }
    }
}

fun main() {
    val status1: DeliveryStatus = DeliveryStatus.Pending("Alice")
    val status2: DeliveryStatus = DeliveryStatus.InTransit("2024-11-20")
    val status3: DeliveryStatus = DeliveryStatus.Delivered("2024-11-18", "Bob")
    val status4: DeliveryStatus = DeliveryStatus.Canceled("Address not found")

    printDeliveryStatus(status1)
    // The package is pending pickup from Alice.
    printDeliveryStatus(status2)
    // The package is in transit and expected to arrive by 2024-11-20.
    printDeliveryStatus(status3)
    // The package was delivered to Bob on 2024-11-18.
    printDeliveryStatus(status4)
    // The delivery was canceled due to: Address not found.
}
```
{solution="true" id="kotlin-tour-special-classes-solution-1"}

</def>
<def title="enumクラスを使用して問題の種類を定義する" id="special-classes-exercise-2">

プログラム内で、さまざまなステータスやエラーの種類を処理できるようにしたいと考えています。データクラスまたはオブジェクトで宣言されたさまざまなステータスを取得するためのsealedクラスがあります。さまざまな問題の種類（`NETWORK`、`TIMEOUT`、`UNKNOWN`）を表す `Problem` というenumクラスを作成して、以下のコードを完成させてください。

```kotlin
sealed class Status {
    data object Loading : Status()
    data class Error(val problem: Problem) : Status() {
        // Write your code here
    }

    data class OK(val data: List<String>) : Status()
}

fun handleStatus(status: Status) {
    when (status) {
        is Status.Loading -> println("Loading...")
        is Status.OK -> println("Data received: ${status.data}")
        is Status.Error -> when (status.problem) {
            Status.Error.Problem.NETWORK -> println("Network issue")
            Status.Error.Problem.TIMEOUT -> println("Request timed out")
            Status.Error.Problem.UNKNOWN -> println("Unknown error occurred")
        }
    }
}

fun main() {
    val status1: Status = Status.Error(Status.Error.Problem.NETWORK)
    val status2: Status = Status.OK(listOf("Data1", "Data2"))

    handleStatus(status1)
    // Network issue
    handleStatus(status2)
    // Data received: [Data1, Data2]
}
```
{kotlin-target-platform="exercise" kotlin-hidden-files="ExerciseUtils.kt" kotlin-checks-file="tour/intermediate/kotlin-tour-intermediate-open-special-classes/special-classes-exercise-2.checks.yaml" id="kotlin-tour-special-classes-exercise-2"}

```kotlin
sealed class Status {
    data object Loading : Status()
    data class Error(val problem: Problem) : Status() {
        enum class Problem {
            NETWORK,
            TIMEOUT,
            UNKNOWN
        }
    }

    data class OK(val data: List<String>) : Status()
}

fun handleStatus(status: Status) {
    when (status) {
        is Status.Loading -> println("Loading...")
        is Status.OK -> println("Data received: ${status.data}")
        is Status.Error -> when (status.problem) {
            Status.Error.Problem.NETWORK -> println("Network issue")
            Status.Error.Problem.TIMEOUT -> println("Request timed out")
            Status.Error.Problem.UNKNOWN -> println("Unknown error occurred")
        }
    }
}

fun main() {
    val status1: Status = Status.Error(Status.Error.Problem.NETWORK)
    val status2: Status = Status.OK(listOf("Data1", "Data2"))

    handleStatus(status1)
    // Network issue
    handleStatus(status2)
    // Data received: [Data1, Data2]
}
```
{solution="true" id="kotlin-tour-special-classes-solution-2"}

</def>
</deflist>

<seealso></seealso>

<list columns="2" id="tour-nav">
  <li>
    <a as="button" href="kotlin-tour-intermediate-objects.md" mode="outline" icon="arrow-left" icon-position="left">前のステップ</a>
  </li>
  <li>
    <a as="button" href="kotlin-tour-intermediate-properties.md" mode="classic" icon="arrow-right" icon-position="right">次のステップ</a>
  </li>
</list>