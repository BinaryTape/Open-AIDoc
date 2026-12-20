[//]: # (title: K2 編譯器遷移指南)

隨著 Kotlin 語言與生態系統的不斷演進，Kotlin 編譯器也同樣與時俱進。第一步是引入可共用邏輯的新 JVM 與 JS IR（中間表示）後端，簡化了不同平台目標的程式碼產生。現在，其演進的下一階段帶來了名為 K2 的新前端。

![Kotlin K2 編譯器架構](k2-compiler-architecture.svg){width=700}

隨著 K2 編譯器的到來，Kotlin 前端已完全重寫，並具備全新且更有效率的架構。新編譯器帶來的根本性變化在於使用了包含更多語意資訊的單一整合資料結構。此前端負責執行語意分析、呼叫解析與型別推論。

全新的架構與更豐富的資料結構使 K2 編譯器能夠提供以下優勢：

* **改進的呼叫解析與型別推論**。編譯器的行為更加一致，且能更深入地理解您的程式碼。
* **更容易為新語言特性引入語法糖**。未來在引入新功能時，您將能夠使用更簡潔、更具可讀性的程式碼。
* **更快的編譯時間**。編譯時間可以[顯著加快](#performance-improvements)。
* **增強的 IDE 效能**。IntelliJ IDEA 與 Android Studio 使用 K2 編譯器來分析您的 Kotlin 程式碼，進而提高穩定性並帶來效能改善。如需更多資訊，請參閱 [IDE 支援](#support-in-ides)。

本指南：

* 說明全新 K2 編譯器的優勢。
* 重點介紹您在遷移過程中可能會遇到的變更，以及如何相應地調整您的程式碼。
* 說明如何回復至舊版編譯器。

> 從 2.0.0 開始，全新的 K2 編譯器預設為啟用。如需 Kotlin 2.0.0 中提供的新功能以及全新 K2 編譯器的詳細資訊，請參閱 [Kotlin 2.0.0 新功能](whatsnew20.md)。
>
{style="note"}

## 效能改善 {id="performance-improvements"}

為了評估 K2 編譯器的效能，我們在兩個開源專案上執行了效能測試：[Anki-Android](https://github.com/ankidroid/Anki-Android) 與 [Exposed](https://github.com/JetBrains/Exposed)。以下是我們發現的關鍵效能改善：

* K2 編譯器帶來了高達 94% 的編譯速度提升。例如，在 Anki-Android 專案中，全新建置（clean build）時間從 Kotlin 1.9.23 的 57.7 秒減少到 Kotlin 2.0.0 的 29.7 秒。
* 使用 K2 編譯器時，初始化階段的速度提升高達 488%。例如，在 Anki-Android 專案中，增量建置的初始化階段從 Kotlin 1.9.23 的 0.126 秒大幅縮減至 Kotlin 2.0.0 的僅 0.022 秒。
* 與先前的編譯器相比，Kotlin K2 編譯器在分析階段的速度提升高達 376%。例如，在 Anki-Android 專案中，增量建置的分析時間從 Kotlin 1.9.23 的 0.581 秒縮減至 Kotlin 2.0.0 的僅 0.122 秒。

如需這些改進的更多詳細資訊，以及深入了解我們如何分析 K2 編譯器的效能，請參閱我們的[部落格文章](https://blog.jetbrains.com/kotlin/2024/04/k2-compiler-performance-benchmarks-and-how-to-measure-them-on-your-projects/)。

## 語言特性改善 {id="language-feature-improvements"}

Kotlin K2 編譯器改善了與[智慧轉型 (smart casts)](#smart-casts) 和 [Kotlin Multiplatform](#kotlin-multiplatform) 相關的語言特性。

### 智慧轉型 {id="smart-casts"}

Kotlin 編譯器可以在特定情況下自動將物件轉型為某個型別，免去您手動明確指定的麻煩。這稱為[智慧轉型 (smart-casting)](typecasts.md#smart-casts)。Kotlin K2 編譯器現在支援比以往更多情境下的智慧轉型。

在 Kotlin 2.0.0 中，我們在以下方面改進了智慧轉型：

* [區域變數與進一步的作用域](#local-variables-and-further-scopes)
* [使用邏輯 `or` 運算子的型別檢查](#type-checks-with-the-logical-or-operator)
* [內嵌函式](#inline-functions)
* [具有函式型別的屬性](#properties-with-function-types)
* [例外處理](#exception-handling)
* [遞增與遞減運算子](#increment-and-decrement-operators)

#### 區域變數與進一步的作用域 {id="local-variables-and-further-scopes"}

在先前版本中，如果變數在 `if` 條件式中被求值為非 `null`，該變數就會被智慧轉型。有關此變數的資訊隨後會在 `if` 區塊的作用域內進一步共用。

但是，如果您在 `if` 條件式**外部**宣告了該變數，則在 `if` 條件式中將無法取得有關該變數的資訊，因此無法進行智慧轉型。這種行為在 `when` 運算式與 `while` 迴圈中也會出現。

從 Kotlin 2.0.0 開始，如果您在 `if`、`when` 或 `while` 條件式中使用變數之前先宣告它，則編譯器收集到的有關該變數的所有資訊都將可以在相應的區塊中用於智慧轉型。

當您想要將布林條件擷取至變數中時，這會非常有用。如此一來，您可以為變數提供一個有意義的名稱，從而提升程式碼的可讀性，並使在後續程式碼中重複使用該變數成為可能。例如：

```kotlin
class Cat {
    fun purr() {
        println("Purr purr")
    }
}

fun petAnimal(animal: Any) {
    val isCat = animal is Cat
    if (isCat) {
        // 在 Kotlin 2.0.0 中，編譯器可以存取有關 isCat 的資訊，
        // 因此它知道 animal 已被智慧轉型為 Cat 型別。
        // 因此，可以呼叫 purr() 函式。
        // 在 Kotlin 1.9.20 中，編譯器不知道有智慧轉型，
        // 因此呼叫 purr() 函式會觸發錯誤。
        animal.purr()
    }
}

fun main(){
    val kitty = Cat()
    petAnimal(kitty)
    // Purr purr
}
```
{kotlin-runnable="true" kotlin-min-compiler-version="2.0" id="kotlin-smart-casts-k2-local-variables" validate="false"}

#### 使用邏輯 or 運算子的型別檢查 {id="type-checks-with-the-logical-or-operator"}

在 Kotlin 2.0.0 中，如果使用 `or` 運算子 (`||`) 組合對物件的型別檢查，則會智慧轉型為它們最接近的共同超型別。在此變更之前，智慧轉型一律會轉型為 `Any` 型別。

在這種情況下，您先前仍必須在事後手動檢查物件型別，然後才能存取其任何屬性或呼叫其函式。例如：

```kotlin
interface Status {
    fun signal() {}
}

interface Ok : Status
interface Postponed : Status
interface Declined : Status

fun signalCheck(signalStatus: Any) {
    if (signalStatus is Postponed || signalStatus is Declined) {
        // signalStatus 被智慧轉型為共同超型別 Status
        signalStatus.signal()
        // 在 Kotlin 2.0.0 之前，signalStatus 會被智慧轉型
        // 為 Any 型別，因此呼叫 signal() 函式會觸發
        // Unresolved reference 錯誤。signal() 函式只能
        // 在進行另一次型別檢查後才能成功呼叫：
        
        // check(signalStatus is Status)
        // signalStatus.signal()
    }
}
```

> 該共同超型別是[聯合型別 (union type)](https://en.wikipedia.org/wiki/Union_type) 的**近似表示**。聯合型別[目前在 Kotlin 中尚未支援](https://youtrack.jetbrains.com/issue/KT-13108/Denotable-union-and-intersection-types)。
>
{style="note"}

#### 內嵌函式 {id="inline-functions"}

在 Kotlin 2.0.0 中，K2 編譯器對內嵌函式的處理方式有所不同，允許它結合其他編譯器分析來判斷智慧轉型是否安全。

具體而言，內嵌函式現在被視為具有隱式的 [`callsInPlace`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.contracts/-contract-builder/calls-in-place.html) 契約。這意味著傳遞給內嵌函式的任何 Lambda 函式都是就地呼叫的。由於 Lambda 函式是就地呼叫的，因此編譯器知道 Lambda 函式不會將對其函式主體中包含的任何變數的參照外洩。

編譯器會利用這一知識以及其他編譯器分析，來決定對任何已擷取的變數進行智慧轉型是否安全。例如：

```kotlin
interface Processor {
    fun process()
}

inline fun inlineAction(f: () -> Unit) = f()

fun nextProcessor(): Processor? = null

fun runProcessor(): Processor? {
    var processor: Processor? = null
    inlineAction {
        // 在 Kotlin 2.0.0 中，編譯器知道 processor
        // 是一個區域變數，且 inlineAction() 是一個內嵌函式，
        // 因此對 processor 的參照不會外洩。因此，對 processor 進行智慧轉型是安全的。
      
        // 如果 processor 不為 null，則對 processor 進行智慧轉型
        if (processor != null) {
            // 編譯器知道 processor 不為 null，因此不需要安全呼叫
            processor.process()

            // 在 Kotlin 1.9.20 中，您必須執行安全呼叫：
            // processor?.process()
        }

        processor = nextProcessor()
    }

    return processor
}
```

#### 具有函式型別的屬性 {id="properties-with-function-types"}

在先前的 Kotlin 版本中存在一個錯誤，導致具有函式型別的類別屬性無法進行智慧轉型。我們在 Kotlin 2.0.0 和 K2 編譯器中修正了這個行為。例如：

```kotlin
class Holder(val provider: (() -> Unit)?) {
    fun process() {
        // 在 Kotlin 2.0.0 中，如果 provider 不為 null，
        // 它就會被智慧轉型
        if (provider != null) {
            // 編譯器知道 provider 不為 null
            provider()

            // 在 1.9.20 中，編譯器不知道 provider 不是
            // null，因此會觸發錯誤：
            // Reference has a nullable type '(() -> Unit)?', use explicit '?.invoke()' to make a function-like call instead
        }
    }
}
```

如果您多載了 `invoke` 運算子，此變更也適用。例如：

```kotlin
interface Provider {
    operator fun invoke()
}

interface Processor : () -> String

class Holder(val provider: Provider?, val processor: Processor?) {
    fun process() {
        if (provider != null) {
            provider() 
            // 在 1.9.20 中，編譯器會觸發錯誤：
            // Reference has a nullable type 'Provider?', use explicit '?.invoke()' to make a function-like call instead
        }
    }
}
```

#### 例外處理 {id="exception-handling"}

在 Kotlin 2.0.0 中，我們對例外處理進行了改進，使智慧轉型資訊可以傳遞至 `catch` 和 `finally` 區塊。這項變更讓您的程式碼更加安全，因為編譯器會追蹤您的物件是否具有可為 null 的型別。例如：

```kotlin
//sampleStart
fun testString() {
    var stringInput: String? = null
    // stringInput 被智慧轉型為 String 型別
    stringInput = ""
    try {
        // 編譯器知道 stringInput 不為 null
        println(stringInput.length)
        // 0

        // 編譯器捨棄了 stringInput 之前的智慧轉型資訊。
        // 現在 stringInput 具有 String? 型別。
        stringInput = null

        // 觸發例外
        if (2 > 1) throw Exception()
        stringInput = ""
    } catch (exception: Exception) {
        // 在 Kotlin 2.0.0 中，編譯器知道 stringInput
        // 可能為 null，因此 stringInput 保持為可為 null。
        println(stringInput?.length)
        // null

        // 在 Kotlin 1.9.20 中，編譯器提示不需要安全呼叫，
        // 但這是不正確的。
    }
}
//sampleEnd
fun main() {
    testString()
}
```
{kotlin-runnable="true" kotlin-min-compiler-version="2.0" id="kotlin-smart-casts-k2-exception-handling"}

#### 遞增與遞減運算子 {id="increment-and-decrement-operators"}

在 Kotlin 2.0.0 之前，編譯器無法理解物件的型別在使用遞增或遞減運算子後可能會發生改變。由於編譯器無法準確追蹤物件型別，您的程式碼可能會導致未解決的參照錯誤（unresolved reference errors）。在 Kotlin 2.0.0 中，此問題已獲修正：

```kotlin
interface Rho {
    operator fun inc(): Sigma = TODO()
}

interface Sigma : Rho {
    fun sigma() = Unit
}

interface Tau {
    fun tau() = Unit
}

fun main(input: Rho) {
    var unknownObject: Rho = input

    // 檢查 unknownObject 是否繼承自 Tau 介面
    // 請注意，unknownObject 可能同時繼承自
    // Rho 和 Tau 介面。
    if (unknownObject is Tau) {

        // 使用來自介面 Rho 的多載 inc() 運算子。
        // 在 Kotlin 2.0.0 中，unknownObject 的型別被智慧轉型為 Sigma。
        ++unknownObject

        // 在 Kotlin 2.0.0 中，編譯器知道 unknownObject 具有型別
        // Sigma，因此可以成功呼叫 sigma() 函式。
        unknownObject.sigma()

        // 在 Kotlin 1.9.20 中，呼叫 inc() 時編譯器不會執行智慧轉型，
        // 因此編譯器仍然認為 unknownObject 具有型別 Tau。
        // 呼叫 sigma() 函式會擲出編譯時期錯誤。
        
        // 在 Kotlin 2.0.0 中，編譯器知道 unknownObject 具有型別
        // Sigma，因此呼叫 tau() 函式會擲出編譯時期錯誤。
        unknownObject.tau()
        // Unresolved reference 'tau'

        // 在 Kotlin 1.9.20 中，由於編譯器錯誤地認為 unknownObject
        // 具有型別 Tau，因此可以呼叫 tau() 函式，但會擲出 ClassCastException。
    }
}
```
{kotlin-runnable="true" kotlin-min-compiler-version="2.0" id="kotlin-smart-casts-k2-increment-decrement-operators" validate="false"}

### Kotlin Multiplatform {id="kotlin-multiplatform"}

K2 編譯器在 Kotlin Multiplatform 方面的改進包括以下幾個領域：

* [編譯期間分離通用與平台原始碼](#separation-of-common-and-platform-sources-during-compilation)
* [預期宣告與實際宣告的不同可見性等級](#different-visibility-levels-of-expected-and-actual-declarations)

#### 編譯期間分離通用與平台原始碼 {id="separation-of-common-and-platform-sources-during-compilation"}

過去，Kotlin 編譯器的設計導致它無法在編譯時將通用與平台原始碼集保持分離。結果導致通用程式碼可以存取平台程式碼，進而造成跨平台之間的行為差異。此外，通用程式碼中的某些編譯器設定和相依性過去常常會洩漏到平台程式碼中。

在 Kotlin 2.0.0 中，全新 Kotlin K2 編譯器的實作重新設計了編譯方案，以確保通用原始碼集與平台原始碼集之間的嚴格分離。當您使用[預期與實際函式 (expected and actual functions)](https://kotlinlang.org/docs/multiplatform/multiplatform-expect-actual.html#expected-and-actual-functions) 時，這項變更最為明顯。在先前版本中，通用程式碼中的函式呼叫可能會被解析為平台程式碼中的函式。例如：

<table>
   <tr>
       <td>通用程式碼</td>
       <td>平台程式碼</td>
   </tr>
   <tr>
<td>

```kotlin
fun foo(x: Any) = println("common foo")

fun exampleFunction() {
    foo(42)
}
```

</td>
<td>

```kotlin
// JVM
fun foo(x: Int) = println("platform foo")

// JavaScript
// JavaScript 平台上沒有 foo() 函式多載
```

</td>
</tr>
</table>

在此範例中，通用程式碼的行為取決於它在哪個平台上執行：

* 在 JVM 平台上，於通用程式碼中呼叫 `foo()` 函式會導致平台程式碼中的 `foo()` 函式被呼叫為 `platform foo`。
* 在 JavaScript 平台上，於通用程式碼中呼叫 `foo()` 函式會導致通用程式碼中的 `foo()` 函式被呼叫為 `common foo`，因為平台程式碼中沒有可用的此類函式。

在 Kotlin 2.0.0 中，通用程式碼無法存取平台程式碼，因此兩個平台都會成功將 `foo()` 函式解析為通用程式碼中的 `foo()` 函式：`common foo`。

除了提高跨平台行為的一致性之外，我們還致力於修正 IntelliJ IDEA 或 Android Studio 與編譯器之間存在衝突行為的情況。例如，當您使用[預期與實際類別 (expected and actual classes)](https://kotlinlang.org/docs/multiplatform/multiplatform-expect-actual.html#expected-and-actual-classes) 時，會發生以下情況：

<table>
   <tr>
       <td>通用程式碼</td>
       <td>平台程式碼</td>
   </tr>
   <tr>
<td>

```kotlin
expect class Identity {
    fun confirmIdentity(): String
}

fun common() {
    // 在 2.0.0 之前，這會觸發僅在 IDE 中出現的錯誤
    Identity().confirmIdentity()
    // RESOLUTION_TO_CLASSIFIER : Expected class Identity has no default constructor.
}
```

</td>
<td>

```kotlin
actual class Identity {
    actual fun confirmIdentity() = "expect class fun: jvm"
}
```

</td>
</tr>
</table>

在此範例中，預期類別 `Identity` 沒有預設建構函式，因此無法在通用程式碼中成功呼叫。先前該錯誤僅由 IDE 回報，但該程式碼在 JVM 上仍然可以編譯成功。然而，現在編譯器會正確回報錯誤：

```none
Expected class 'expect class Identity : Any' does not have default constructor
```

##### 解析行為未改變的情況 {id="when-resolution-behavior-doesn-t-change"}

我們仍處於遷移到新編譯方案的過程中，因此當您呼叫不在同一個原始碼集內的函式時，解析行為仍然維持原樣。您主要會在通用程式碼中使用來自多平台程式庫的多載時注意到這項差異。

假設您有一個程式庫，其中包含兩個具有不同簽章的 `whichFun()` 函式：

```kotlin
// 範例程式庫

// 模組：common
fun whichFun(x: Any) = println("common function") 

// 模組：JVM
fun whichFun(x: Int) = println("platform function")
```

如果您在通用程式碼中呼叫 `whichFun()` 函式，則會解析為程式庫中具有最相關引數型別的函式：

```kotlin
// 針對 JVM 目標使用範例程式庫的專案

// 模組：common
fun main(){
    whichFun(2) 
    // platform function
}
```

相較之下，如果您在同一個原始碼集內宣告 `whichFun()` 的多載，則會解析為通用程式碼中的函式，因為您的程式碼無法存取平台專屬版本：

```kotlin
// 未使用範例程式庫

// 模組：common
fun whichFun(x: Any) = println("common function") 

fun main(){
    whichFun(2) 
    // common function
}

// 模組：JVM
fun whichFun(x: Int) = println("platform function")
```

與多平台程式庫類似，由於 `commonTest` 模組位於單獨的原始碼集中，它也仍然可以存取平台專屬程式碼。因此，對 `commonTest` 模組中函式呼叫的解析表現出與舊編譯方案相同的行為。

未來，這些剩餘的情況將會與新編譯方案更加一致。

#### 預期宣告與實際宣告的不同可見性等級 {id="different-visibility-levels-of-expected-and-actual-declarations"}

在 Kotlin 2.0.0 之前，如果您在 Kotlin Multiplatform 專案中使用[預期與實際宣告](https://kotlinlang.org/docs/multiplatform/multiplatform-expect-actual.html)，它們必須具有相同的[可見性等級](visibility-modifiers.md)。Kotlin 2.0.0 現在也支援不同的可見性等級，但**僅限於**實際宣告比預期宣告_更寬鬆_的情況。例如：

```kotlin
expect internal class Attribute // 可見性為 internal
actual class Attribute          // 預設可見性為 public，
                                // 這更為寬鬆
```

同樣地，如果您在實際宣告中使用[型別別名 (type alias)](type-aliases.md)，則**底層型別**的可見性應與預期宣告相同或更寬鬆。例如：

```kotlin
expect internal class Attribute                 // 可見性為 internal
internal actual typealias Attribute = Expanded

class Expanded                                  // 預設可見性為 public，
                                                // 這更為寬鬆
```

## 如何啟用 Kotlin K2 編譯器 {id="how-to-enable-the-kotlin-k2-compiler"}

從 Kotlin 2.0.0 開始，Kotlin K2 編譯器預設為啟用。

若要升級 Kotlin 版本，請在您的 [Gradle](gradle-configure-project.md#apply-the-plugin) 和 [Maven](maven-configure-project.md) 組建指令碼中將其變更為 2.0.0 或更新版本。

### 在 Gradle 中使用 Kotlin 建置報告 {id="use-kotlin-build-reports-with-gradle"}

Kotlin [建置報告](gradle-compilation-and-caches.md#build-reports)提供了 Kotlin 編譯器任務在不同編譯階段所花費時間的資訊，以及使用了哪個編譯器和 Kotlin 版本，還有編譯是否為增量編譯。這些建置報告對於評估您的建置效能非常有用。它們比 [Gradle 建置掃描 (build scans)](https://scans.gradle.com/) 提供了對 Kotlin 編譯管線更深入的洞察，因為建置掃描提供的是所有 Gradle 任務的效能概覽。

#### 如何啟用建置報告 {id="how-to-enable-build-reports"}

若要啟用建置報告，請在 `gradle.properties` 檔案中宣告要儲存建置報告輸出的位置：

```none
kotlin.build.report.output=file
```

輸出可使用以下值及其組合：

| 選項 | 說明 |
|---|---|
| `file` | 以人類可讀的格式將建置報告儲存至本機檔案。預設為 `${project_folder}/build/reports/kotlin-build/${project_name}-timestamp.txt` |
| `single_file` | 以物件格式將建置報告儲存至指定的本機檔案。 |
| `build_scan` | 將建置報告儲存在[建置掃描 (build scan)](https://scans.gradle.com/) 的 `custom values` 區段中。請注意，Gradle Enterprise 外掛程式會限制自訂值的數量及其長度。在大型專案中，某些值可能會遺失。 |
| `http` | 使用 HTTP(S) 發送建置報告。POST 方法以 JSON 格式傳送指標。您可以在 [Kotlin 存儲庫](https://github.com/JetBrains/kotlin/blob/master/libraries/tools/kotlin-gradle-plugin/src/common/kotlin/org/jetbrains/kotlin/gradle/report/data/GradleCompileStatisticsData.kt)中查看已傳送資料的當前版本。您可以在[這篇部落格文章](https://blog.jetbrains.com/kotlin/2022/06/introducing-kotlin-build-reports/?_gl=1*1a7pghy*_ga*MTcxMjc1NzE5Ny4xNjY1NDAzNjkz*_ga_9J976DJZ68*MTcxNTA3NjA2NS4zNzcuMS4xNzE1MDc2MDc5LjQ2LjAuMA..&_ga=2.265800911.1124071296.1714976764-1712757197.1665403693#enable_build_reports)中找到 HTTP 端點的範例。 |
| `json` | 以 JSON 格式將建置報告儲存至本機檔案。在 `kotlin.build.report.json.directory` 中設定建置報告的位置。預設名稱為 `${project_name}-build-<date-time>-<index>.json`。 |

如需建置報告功能的詳細資訊，請參閱[建置報告](gradle-compilation-and-caches.md#build-reports)。

## IDE 支援 {id="support-in-ides"}

IntelliJ IDEA 與 Android Studio 均完全支援 K2 編譯器，且預設使用它來改善程式碼分析、程式碼補全與醒目提示。您無需進行任何設定。更新至最新版本即可體驗各項優勢。

## 在 Kotlin Playground 中體驗 Kotlin K2 編譯器 {id="try-the-kotlin-k2-compiler-in-the-kotlin-playground"}

Kotlin Playground 支援 Kotlin 2.0.0 及更新版本。[立即體驗！](https://pl.kotl.in/czuoQprce)

## 如何回復至先前的編譯器 {id="how-to-roll-back-to-the-previous-compiler"}

若要在 Kotlin 2.0.0–2.3.21 中使用先前的編譯器，請執行以下任一操作：

* 在您的 `build.gradle.kts` 檔案中，[將語言版本設定為](gradle-compiler-options.md#example-of-setting-languageversion) `1.9`。

  或者
* 使用以下編譯器選項：`-language-version 1.9`。

從 Kotlin 2.4.0 開始，您將無法再回復至先前的編譯器。

## 變更 {id="changes"}

隨著全新前端的引入，Kotlin 編譯器經歷了多項變更。首先，我們將重點介紹影響您程式碼的最重大修改，解釋變更內容並詳細說明未來的最佳實務。若您想了解更多資訊，我們已將這些變更按[主題領域](#per-subject-area)進行整理，以方便您進一步閱讀。

本節重點介紹以下修改：

* [立即初始化具有支援欄位的 open 屬性](#immediate-initialization-of-open-properties-with-backing-fields)
* [棄用投影接收者上的合成 setter](#deprecated-synthetics-setter-on-a-projected-receiver)
* [禁止使用無法存取的泛型型別](#forbidden-use-of-inaccessible-generic-types)
* [同名 Kotlin 屬性與 Java 欄位的一致解析順序](#consistent-resolution-order-of-kotlin-properties-and-java-fields-with-the-same-name)
* [改善 Java 原生型別陣列的空值安全](#improved-null-safety-for-java-primitive-arrays)
* [對 expected 類別中的抽象成員採取更嚴格的規則](#stricter-rules-for-abstract-members-in-expected-classes)

### 立即初始化具有支援欄位的 open 屬性 {id="immediate-initialization-of-open-properties-with-backing-fields"}

**變更了什麼？**

在 Kotlin 2.0 中，所有具有支援欄位的 `open` 屬性都必須立即初始化；否則將會出現編譯錯誤。以往只有 `open var` 屬性需要立即初始化，但現在這項規定也擴展至具有支援欄位的 `open val` 屬性：

```kotlin
open class Base {
    open val a: Int
    open var b: Int
    
    init {
        // 從 Kotlin 2.0 開始報錯，先前可成功編譯
        this.a = 1 // Error: open val must have initializer
        // 始終報錯
        this.b = 1 // Error: open var must have initializer
    }
}

class Derived : Base() {
    override val a: Int = 2
    override var b = 2
}
```

這項變更使編譯器的行為更容易預測。設想一個 `open val` 屬性被帶有自訂 setter 的 `var` 屬性覆寫的範例。

如果使用了自訂 setter，延遲初始化可能會造成混淆，因為無法釐清您是要初始化支援欄位還是要呼叫 setter。過去若您想要呼叫 setter，舊編譯器無法保證該 setter 隨後一定會初始化支援欄位。

**目前的最佳實務是什麼？**

我們建議您一律初始化具有支援欄位的 open 屬性，因為我們認為這種做法既高效又不易出錯。

但是，如果您不想立即初始化屬性，您可以：

* 將該屬性設為 `final`。
* 使用允許延遲初始化的私有支援屬性（backing property）。

如需詳細資訊，請參閱 [YouTrack 中的相應問題](https://youtrack.jetbrains.com/issue/KT-57555)。

### 棄用投影接收者上的合成 setter {id="deprecated-synthetics-setter-on-a-projected-receiver"}

**變更了什麼？**

如果您使用 Java 類別的合成 setter 指派與該類別的投影型別衝突的型別，將會觸發錯誤。

假設您有一個名為 `Container` 的 Java 類別，其中包含 `getFoo()` 和 `setFoo()` 方法：

```java
public class Container<E> {
    public E getFoo() {
        return null;
    }
    public void setFoo(E foo) {}
}
```

如果您有以下 Kotlin 程式碼，其中 `Container` 類別的執行個體具有投影型別，則使用 `setFoo()` 方法一律會產生錯誤。然而，直到 Kotlin 2.0.0 開始，合成的 `foo` 屬性才會觸發錯誤：

```kotlin
fun exampleFunction(starProjected: Container<*>, inProjected: Container<in Number>, sampleString: String) {
    starProjected.setFoo(sampleString)
    // 自 Kotlin 1.0 起報錯

    // 合成 setter `foo` 解析為 `setFoo()` 方法
    starProjected.foo = sampleString
    // 自 Kotlin 2.0.0 起報錯

    inProjected.setFoo(sampleString)
    // 自 Kotlin 1.0 起報錯

    // 合成 setter `foo` 解析為 `setFoo()` 方法
    inProjected.foo = sampleString
    // 自 Kotlin 2.0.0 起報錯
}
```

**目前的最佳實務是什麼？**

如果您發現這項變更在程式碼中引入了錯誤，您可能需要重新考慮型別宣告的結構設計。這可能是因為您不需要使用型別投影，或者您需要從程式碼中移除相關指派。

如需詳細資訊，請參閱 [YouTrack 中的相應問題](https://youtrack.jetbrains.com/issue/KT-54309)。

### 禁止使用無法存取的泛型型別 {id="forbidden-use-of-inaccessible-generic-types"}

**變更了什麼？**

由於我們 K2 編譯器採用了新架構，我們改變了處理無法存取的泛型型別的方式。通常，您不應該在程式碼中依賴無法存取的泛型型別，因為這代表專案的組建組態存在錯誤設定，導致編譯器無法存取編譯所需的必要資訊。在 Kotlin 2.0.0 中，您無法宣告或呼叫具有無法存取之泛型型別的函式常值，也不能使用帶有無法存取之泛型型別引數的泛型型別。這項限制有助於避免程式碼在後續出現編譯器錯誤。

例如，假設您在一個模組中宣告了一個泛型類別：

```kotlin
// 模組一
class Node<V>(val value: V)
```

如果您有另一個模組（模組二）設定了對模組一的相依性，您的程式碼就可以存取 `Node<V>` 類別，並將其用作函式型別中的型別：

```kotlin
// 模組二
fun execute(func: (Node<Int>) -> Unit) {}
// 函式成功編譯
```

然而，如果您的專案設定有誤，使得第三個模組（模組三）僅相依於模組二，那麼 Kotlin 編譯器在編譯第三個模組時將無法存取**模組一**中的 `Node<V>` 類別。現在，模組三中任何使用 `Node<V>` 型別的 Lambda 或匿名函式都會在 Kotlin 2.0.0 中觸發錯誤，從而防止程式碼後續出現可避免的編譯器錯誤、當機與執行階段例外：

```kotlin
// 模組三
fun test() {
    // 在 Kotlin 2.0.0 中會觸發錯誤，因為隱式 Lambda 參數 (it) 
    // 的型別解析為 Node，而該型別是無法存取的
    execute {}

    // 在 Kotlin 2.0.0 中會觸發錯誤，因為未使用的 Lambda 
    // 參數 (_) 的型別解析為 Node，而該型別是無法存取的
    execute { _ -> }

    // 在 Kotlin 2.0.0 中會觸發錯誤，因為未使用的匿名函式
    // 參數 (_) 的型別解析為 Node，而該型別是無法存取的
    execute(fun (_) {})
}
```

除了函式常值在包含無法存取之泛型型別的值參數時會觸發錯誤之外，當某個型別具有無法存取的泛型型別引數時也會發生錯誤。

例如，您在模組一中有相同的泛型類別宣告。在模組二中，您宣告了另一個泛型類別：`Container<C>`。此外，您在模組二中宣告了使用 `Container<C>` 並將泛型類別 `Node<V>` 作為型別引數的函式：

<table>
   <tr>
       <td>模組一</td>
       <td>模組二</td>
   </tr>
   <tr>
<td>

```kotlin
// 模組一
class Node<V>(val value: V)
```

</td>
<td>

```kotlin
// 模組二
class Container<C>(vararg val content: C)

// 具有泛型類別型別，且同時擁有泛型類別型別引數的函式
fun produce(): Container<Node<Int>> = Container(Node(42))
fun consume(arg: Container<Node<Int>>) {}
```

</td>
</tr>
</table>

如果您嘗試在模組三中呼叫這些函式，Kotlin 2.0.0 中會觸發錯誤，因為泛型類別 `Node<V>` 對模組三而言是無法存取的：

```kotlin
// 模組三
fun test() {
    // 在 Kotlin 2.0.0 中觸發錯誤，因為泛型類別 Node<V> 無法存取
    consume(produce())
}
```

在未來的版本中，我們將繼續全面棄用無法存取之型別的使用。我們已經在 Kotlin 2.0.0 中開始針對某些涉及無法存取之型別（包括非泛型型別）的情境加入警告。

例如，我們使用與前面範例相同的模組設定，但將泛型類別 `Node<V>` 變更為非泛型類別 `IntNode`，且所有函式皆宣告在模組二中：

<table>
   <tr>
       <td>模組一</td>
       <td>模組二</td>
   </tr>
   <tr>
<td>

```kotlin
// 模組一
class IntNode(val value: Int)
```

</td>
<td>

```kotlin
// 模組二
// 包含 `IntNode` 型別 Lambda 參數的函式
fun execute(func: (IntNode) -> Unit) {}

class Container<C>(vararg val content: C)

// 具有泛型類別型別，且將 `IntNode` 作為型別引數的函式
fun produce(): Container<IntNode> = Container(IntNode(42))
fun consume(arg: Container<IntNode>) {}
```

</td>
</tr>
</table>

如果您在模組三中呼叫這些函式，將會觸發一些警告：

```kotlin
// 模組三
fun test() {
    // 在 Kotlin 2.0.0 中會觸發警告，因為類別 IntNode 無法存取。

    execute {}
    // 參數 'it' 的類別 'IntNode' 無法存取。

    execute { _ -> }
    execute(fun (_) {})
    // 參數 '_' 的類別 'IntNode' 無法存取。

    // 在未來的 Kotlin 版本中將觸發警告，因為 IntNode 無法存取。
    consume(produce())
}
```

**目前的最佳實務是什麼？**

如果您遇到有關無法存取之泛型型別的新警告，極有可能是建構系統設定有問題。我們建議您檢查建置指令碼與設定。

作為最後手段，您可以為模組三設定對模組一的直接相依性。或者，您可以修改程式碼，讓這些型別在同一模組內變得可存取。

如需詳細資訊，請參閱 [YouTrack 中的相應問題](https://youtrack.jetbrains.com/issue/KT-64474)。

### 同名 Kotlin 屬性與 Java 欄位的一致解析順序 {id="consistent-resolution-order-of-kotlin-properties-and-java-fields-with-the-same-name"}

**變更了什麼？**

在 Kotlin 2.0.0 之前，如果您使用的 Java 和 Kotlin 類別彼此繼承，且包含同名的 Kotlin 屬性與 Java 欄位，則該重複名稱的解析行為是不一致的。IntelliJ IDEA 與編譯器之間也存在衝突的行為。在開發 Kotlin 2.0.0 的全新解析行為時，我們的目標是將對使用者的影響降至最低。

例如，假設有一個 Java 類別 `Base`：

```java
public class Base {
    public String a = "a";

    public String b = "b";
}
```

假設還有一個繼承自上述 `Base` 類別的 Kotlin 類別 `Derived`：

```kotlin
class Derived : Base() {
    val a = "aa"

    // 宣告自訂 get() 函式
    val b get() = "bb"
}

fun main() {
    // 解析 Derived.a
    println(a)
    // aa

    // 解析 Base.b
    println(b)
    // b
}
```

在 Kotlin 2.0.0 之前，`a` 會解析為 `Derived` Kotlin 類別中的 Kotlin 屬性，而 `b` 則解析為 `Base` Java 類別中的 Java 欄位。

在 Kotlin 2.0.0 中，範例中的解析行為保持一致，確保 Kotlin 屬性優先於同名的 Java 欄位。現在，`b` 會解析為：`Derived.b`。

> 在 Kotlin 2.0.0 之前，如果您在 IntelliJ IDEA 中跳轉至 `a` 的宣告或用法，它會錯誤地巡覽至 Java 欄位，而實際上應該巡覽至 Kotlin 屬性。
> 
> 從 Kotlin 2.0.0 開始，IntelliJ IDEA 會正確巡覽至與編譯器相同的位置。
>
{style="note"}

一般規則是子類別優先。先前的範例展示了這一點：由於 `Derived` 是 `Base` Java 類別的子類別，因此會解析來自 `Derived` 類別的 Kotlin 屬性 `a`。

如果繼承關係反轉，即 Java 類別繼承自 Kotlin 類別，則子類別中的 Java 欄位優先於同名的 Kotlin 屬性。

請參考以下範例：

<table>
   <tr>
       <td>Kotlin</td>
       <td>Java</td>
   </tr>
   <tr>
<td>

```kotlin
open class Base {
    val a = "aa"
}
```

</td>
<td>

```java
public class Derived extends Base {
    public String a = "a";
}
```

</td>
</tr>
</table>

現在在以下程式碼中：

```kotlin
fun main() {
    // 解析 Derived.a
    println(a)
    // a
}
```

**目前的最佳實務是什麼？**

如果這項變更影響了您的程式碼，請考慮是否真的需要使用重複的名稱。如果您希望 Java 或 Kotlin 類別各自包含同名的欄位或屬性且相互繼承，請記住子類別中的欄位或屬性將具有較高優先順序。

如需詳細資訊，請參閱 [YouTrack 中的相應問題](https://youtrack.jetbrains.com/issue/KT-55017)。

### 改善 Java 原生型別陣列的空值安全 {id="improved-null-safety-for-java-primitive-arrays"}

**變更了什麼？**

從 Kotlin 2.0.0 開始，編譯器能夠正確推論匯入至 Kotlin 的 Java 原生型別陣列的可 null 性。現在，它會保留 Java 原生型別陣列所使用的 `TYPE_USE` 註解的原生可 null 性，並在值未依照註解使用時發出錯誤。

通常，當從 Kotlin 呼叫帶有 `@Nullable` 和 `@NotNull` 註解的 Java 型別時，它們會獲得相應的原生可 null 性：

```java
interface DataService {
    @NotNull ResultContainer<@Nullable String> fetchData();
}
```
```kotlin
val dataService: DataService = ... 
dataService.fetchData() // -> ResultContainer<String?>
```

然而在先前，當 Java 原生型別陣列匯入至 Kotlin 時，所有的 `TYPE_USE` 註解都會遺失，導致平台可 null 性並可能產生不安全的程式碼：

```java
interface DataProvider {
    int @Nullable [] fetchData();
}
```

```kotlin
val dataService: DataProvider = ...
dataService.fetchData() // -> IntArray .. IntArray?
// 沒有錯誤，即使根據註解 `dataService.fetchData()` 可能是 `null`
// 這可能會導致 NullPointerException
dataService.fetchData()[0]
```
請注意，此問題從未影響宣告本身的可 null 性註解，僅影響 `TYPE_USE` 註解。

**目前的最佳實務是什麼？**

在 Kotlin 2.0.0 中，Java 原生型別陣列的空值安全已成為 Kotlin 的標準行為，因此如果您有使用它們，請檢查程式碼中是否有新的警告和錯誤：

* 任何在未進行明確可 null 性檢查的情況下使用 `@Nullable` Java 原生型別陣列的程式碼，或是嘗試將 `null` 傳遞給預期非 null 原生型別陣列的 Java 方法，現在都將無法編譯。
* 對帶有 `@NotNull` 的原生型別陣列進行可 null 性檢查現在會發出「Unnecessary safe call」或「Comparison with null always false」警告。

如需詳細資訊，請參閱 [YouTrack 中的相應問題](https://youtrack.jetbrains.com/issue/KT-54521)。

### 對 expected 類別中的抽象成員採取更嚴格的規則 {id="stricter-rules-for-abstract-members-in-expected-classes"}

> Expected 與 actual 類別目前處於 [Beta](components-stability.md#stability-levels-explained) 階段。
> 它們已接近穩定，但您未來可能仍需執行遷移步驟。
> 我們將盡力減少您需要進行的進一步變更。
>
{style="warning"}

**變更了什麼？**

由於使用 K2 編譯器編譯時分離了通用與平台原始碼，我們針對 expected 類別中的抽象成員實作了更嚴格的規則。

在先前的編譯器中，expected 非抽象類別可以繼承抽象函式而無需[覆寫該函式](inheritance.md#overriding-rules)。因為編譯器可以同時存取通用程式碼與平台程式碼，所以編譯器能夠看出該抽象函式在 actual 類別中是否具有對應的覆寫與定義。

現在通用與平台原始碼是分開編譯的，繼承的函式必須在 expected 類別中明確覆寫，以便編譯器知道該函式並非抽象函式。否則，編譯器將回報 `ABSTRACT_MEMBER_NOT_IMPLEMENTED` 錯誤。

例如，假設您有一個通用原始碼集，在其中宣告了一個名為 `FileSystem` 的抽象類別，該類別包含一個抽象函式 `listFiles()`。您在平台原始碼集中將 `listFiles()` 函式定義為 actual 宣告的一部分。

在您的通用程式碼中，如果您有一個繼承自 `FileSystem` 類別的 expected 非抽象類別 `PlatformFileSystem`，則 `PlatformFileSystem` 類別會繼承抽象函式 `listFiles()`。然而在 Kotlin 中，非抽象類別中不能包含抽象函式。若要讓 `listFiles()` 函式成為非抽象函式，您必須在不使用 `abstract` 關鍵字的情況下將其宣告為覆寫：

<table>
   <tr>
       <td>通用程式碼</td>
       <td>平台程式碼</td>
   </tr>
   <tr>
<td>

```kotlin
abstract class FileSystem {
    abstract fun listFiles()
}
expect open class PlatformFileSystem() : FileSystem {
    // 在 Kotlin 2.0.0 中，需要明確的 override
    expect override fun listFiles()
    // 在 Kotlin 2.0.0 之前，不需要 override
}
```

</td>
<td>

```kotlin
actual open class PlatformFileSystem : FileSystem {
    actual override fun listFiles() {}
}
```

</td>
</tr>
</table>

**目前的最佳實務是什麼？**

如果您在 expected 非抽象類別中繼承了抽象函式，請新增非抽象覆寫。

如需詳細資訊，請參閱 [YouTrack](https://youtrack.jetbrains.com/issue/KT-59739/K2-MPP-reports-ABSTRACTMEMBERNOTIMPLEMENTED-for-inheritor-in-common-code-when-the-implementation-is-located-in-the-actual) 中的相應問題。

### 各主題領域 {id="per-subject-area"}

這些主題領域列出了不太可能影響您程式碼的變更，但提供了相關 YouTrack 問題的連結以供進一步閱讀。問題 ID 旁標有星號（*）的變更已在本節開頭進行說明。

#### 型別推論 {initial-collapse-state="collapsed" collapsible="true" id="type-inference"}

| 問題 ID                                                   | 標題                                                                                                       |
|-----------------------------------------------------------|------------------------------------------------------------------------------------------------------------|
| [KT-64189](https://youtrack.jetbrains.com/issue/KT-64189) | 若屬性參照的型別為顯式 Normal，編譯後的函式簽章中會出現不正確的型別                                       |
| [KT-47986](https://youtrack.jetbrains.com/issue/KT-47986) | 禁止在建構器推論情境中隱式推論型別變數至上限                                                               |
| [KT-59275](https://youtrack.jetbrains.com/issue/KT-59275) | K2：陣列常值中的泛型註解呼叫需要明確的型別引數                                                             |
| [KT-53752](https://youtrack.jetbrains.com/issue/KT-53752) | 遺漏交叉型別的子型別化檢查                                                                                 |
| [KT-59138](https://youtrack.jetbrains.com/issue/KT-59138) | 變更基於 Java 型別參數的型別在 Kotlin 中的預設表示法                                                       |
| [KT-57178](https://youtrack.jetbrains.com/issue/KT-57178) | 將前綴遞增的推論型別改為 getter 的傳回型別，而非 inc() 運算子的傳回型別                                   |
| [KT-57609](https://youtrack.jetbrains.com/issue/KT-57609) | K2：停止依賴使用 @UnsafeVariance 於逆變參數的存在性                                                        |
| [KT-57620](https://youtrack.jetbrains.com/issue/KT-57620) | K2：禁止對原始型別解析為歸入成員（subsumed members）                                                      |
| [KT-64641](https://youtrack.jetbrains.com/issue/KT-64641) | K2：正確推論帶有擴充函式參數之可呼叫物件參照的型別                                                         |
| [KT-57011](https://youtrack.jetbrains.com/issue/KT-57011) | 在指定明確型別時，使解構變數的真實型別與明確型別保持一致                                                   |
| [KT-38895](https://youtrack.jetbrains.com/issue/KT-38895) | K2：修正整數常值溢位的行為不一致問題                                                                       |
| [KT-54862](https://youtrack.jetbrains.com/issue/KT-54862) | 匿名型別可能從型別引數的匿名函式中暴露                                                                     |
| [KT-22379](https://youtrack.jetbrains.com/issue/KT-22379) | 帶有 break 的 while 迴圈條件可能產生不健全的智慧轉型                                                       |
| [KT-62507](https://youtrack.jetbrains.com/issue/KT-62507) | K2：禁止在通用程式碼中對 expect/actual 頂層屬性進行智慧轉型                                               |
| [KT-65750](https://youtrack.jetbrains.com/issue/KT-65750) | 改變傳回型別的遞增與加號運算子必須影響智慧轉型                                                             |
| [KT-65349](https://youtrack.jetbrains.com/issue/KT-65349) | [LC] K2：在某些在 K1 可運作的情況下，顯式指定變數型別會破壞綁定的智慧轉型                                 |

#### 泛型 {initial-collapse-state="collapsed" collapsible="true" id="generics"}

| 問題 ID                                                    | 標題                                                                                                                                                 |
|------------------------------------------------------------|-------------------------------------------------------------------------------------------------------------------------------------------------------|
| [KT-54309](https://youtrack.jetbrains.com/issue/KT-54309)* | [棄用投影接收者上合成 setter 的使用](#deprecated-synthetics-setter-on-a-projected-receiver)                                                         |
| [KT-57600](https://youtrack.jetbrains.com/issue/KT-57600)  | 禁止使用帶有泛型型別參數的方法覆寫帶有原始型別參數的 Java 方法                                                                                       |
| [KT-54663](https://youtrack.jetbrains.com/issue/KT-54663)  | 禁止將可能可為 null 的型別參數傳遞給 \`in\` 投影的 DNN 參數                                                                                          |
| [KT-54066](https://youtrack.jetbrains.com/issue/KT-54066)  | 棄用 typealias 建構函式中的上限違反行為                                                                                                              |
| [KT-49404](https://youtrack.jetbrains.com/issue/KT-49404)  | 修正在以 Java 類別為基礎的逆變擷取型別中型別不健全的問題                                                                                            |
| [KT-61718](https://youtrack.jetbrains.com/issue/KT-61718)  | 禁止包含自身上限與擷取型別的不健全程式碼                                                                                                             |
| [KT-61749](https://youtrack.jetbrains.com/issue/KT-61749)  | 禁止泛型外部類別之泛型內部類別中不健全的邊界違反                                                                                                     |
| [KT-62923](https://youtrack.jetbrains.com/issue/KT-62923)  | K2：針對內部類別的外部超型別投影引入 PROJECTION_IN_IMMEDIATE_ARGUMENT_TO_SUPERTYPE                                                                    |
| [KT-63243](https://youtrack.jetbrains.com/issue/KT-63243)  | 當繼承自原生型別集合且具有來自另一個超型別的額外專門實作時，回報 MANY_IMPL_MEMBER_NOT_IMPLEMENTED                                                     |
| [KT-60305](https://youtrack.jetbrains.com/issue/KT-60305)  | K2：禁止在展開型別中帶有型變修飾詞的型別別名上進行建構函式呼叫與繼承                                                                                 |
| [KT-64965](https://youtrack.jetbrains.com/issue/KT-64965)  | 修正由於不當處理具有自身上限的擷取型別所造成的型別漏洞                                                                                               |
| [KT-64966](https://youtrack.jetbrains.com/issue/KT-64966)  | 禁止對泛型參數使用錯誤型別的泛型委派建構函式呼叫                                                                                                     |
| [KT-65712](https://youtrack.jetbrains.com/issue/KT-65712)  | 當上限為擷取型別時回報遺漏的上限違反                                                                                                                 |

#### 解析 {initial-collapse-state="collapsed" collapsible="true" id="resolution"}

| 問題 ID                                                    | 標題                                                                                                                                                                                        |
|------------------------------------------------------------|----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| [KT-55017](https://youtrack.jetbrains.com/issue/KT-55017)* | [在與基底類別 Java 欄位的多載解析期間優先選擇衍生類別的 Kotlin 屬性](#consistent-resolution-order-of-kotlin-properties-and-java-fields-with-the-same-name)                                     |
| [KT-58260](https://youtrack.jetbrains.com/issue/KT-58260)  | 使 invoke 慣例與預期的脫糖運作保持一致                                                                                                                                                       |
| [KT-62866](https://youtrack.jetbrains.com/issue/KT-62866)  | K2：變更當伴生物件相對於靜態作用域被優先選擇時的限定符解析行為                                                                                                                               |
| [KT-57750](https://youtrack.jetbrains.com/issue/KT-57750)  | 在解析型別且星號匯入同名類別時回報二義性錯誤                                                                                                                                                 |
| [KT-63558](https://youtrack.jetbrains.com/issue/KT-63558)  | K2：遷移圍繞 COMPATIBILITY_WARNING 的解析                                                                                                                                                    |
| [KT-51194](https://youtrack.jetbrains.com/issue/KT-51194)  | 當相依性類別包含在同一相依性的兩個不同版本中時出現 CONFLICTING_INHERITED_MEMBERS 的偽陰性                                                                                                   |
| [KT-37592](https://youtrack.jetbrains.com/issue/KT-37592)  | 帶有接收者的函式型別的屬性 invoke 優先於擴充函式 invoke                                                                                                                                      |
| [KT-51666](https://youtrack.jetbrains.com/issue/KT-51666)  | 限定 this：引入/優先考慮限定型別的 this 情況                                                                                                                                                 |
| [KT-54166](https://youtrack.jetbrains.com/issue/KT-54166)  | 確認類別路徑中完全限定名稱衝突時的未指定行為                                                                                                                                                 |
| [KT-64431](https://youtrack.jetbrains.com/issue/KT-64431)  | K2：禁止在匯入中將 typealias 用作限定符                                                                                                                                                      |
| [KT-56520](https://youtrack.jetbrains.com/issue/KT-56520)  | K1/K2：對於較低層級存在多義性的型別參照，解析塔（resolve tower）運作不正確                                                                                                                  |

#### 可見性 {initial-collapse-state="collapsed" collapsible="true" id="visibility"}

| 問題 ID                                                     | 標題                                                                                                                           |
|-------------------------------------------------------------|--------------------------------------------------------------------------------------------------------------------------------|
| [KT-64474](https://youtrack.jetbrains.com/issue/KT-64474/)* | [將無法存取型別的使用宣告為未指定行為](#forbidden-use-of-inaccessible-generic-types)                                           |
| [KT-55179](https://youtrack.jetbrains.com/issue/KT-55179)   | 從 internal inline 函式呼叫私有類別的伴生物件成員時出現 PRIVATE_CLASS_MEMBER_FROM_INLINE 偽陰性                                |
| [KT-58042](https://youtrack.jetbrains.com/issue/KT-58042)   | 若等效的 getter 不可見，即使覆寫宣告可見，也使合成屬性不可見                                                                   |
| [KT-64255](https://youtrack.jetbrains.com/issue/KT-64255)   | 禁止從另一個模組中的衍生類別存取 internal setter                                                                              |
| [KT-33917](https://youtrack.jetbrains.com/issue/KT-33917)   | 禁止從私有 inline 函式中暴露匿名型別                                                                                           |
| [KT-54997](https://youtrack.jetbrains.com/issue/KT-54997)   | 禁止從 public-API inline 函式隱式存取非 public-API                                                                              |
| [KT-56310](https://youtrack.jetbrains.com/issue/KT-56310)   | 智慧轉型不應影響 protected 成員的可見性                                                                                        |
| [KT-65494](https://youtrack.jetbrains.com/issue/KT-65494)   | 禁止從 public inline 函式存取被忽略的私有運算子函式                                                                            |
| [KT-65004](https://youtrack.jetbrains.com/issue/KT-65004)   | K1：覆寫 protected val 的 var 的 setter 被產生為 public                                                                        |
| [KT-64972](https://youtrack.jetbrains.com/issue/KT-64972)   | 禁止在 Kotlin/Native 的連結期被私有成員覆寫                                                                                    |

#### 註解 {initial-collapse-state="collapsed" collapsible="true" id="annotations"}

| 問題 ID                                                   | 標題                                                                                                   |
|-----------------------------------------------------------|--------------------------------------------------------------------------------------------------------|
| [KT-58723](https://youtrack.jetbrains.com/issue/KT-58723) | 若註解沒有 EXPRESSION 目標，則禁止用該註解修飾陳述式                                                  |
| [KT-49930](https://youtrack.jetbrains.com/issue/KT-49930) | 在 \`REPEATED_ANNOTATION\` 檢查期間忽略括號運算式                                                      |
| [KT-57422](https://youtrack.jetbrains.com/issue/KT-57422) | K2：禁止在屬性 getter 上使用以 'get' 為目標的使用處目標註解                                            |
| [KT-46483](https://youtrack.jetbrains.com/issue/KT-46483) | 禁止在 where 子句中的型別參數上使用註解                                                                |
| [KT-64299](https://youtrack.jetbrains.com/issue/KT-64299) | 解析伴生物件上的註解時忽略伴生作用域                                                                   |
| [KT-64654](https://youtrack.jetbrains.com/issue/KT-64654) | K2：在使用者註解與編譯器必要註解之間引入了多義性                                                      |
| [KT-64527](https://youtrack.jetbrains.com/issue/KT-64527) | 列舉值上的註解不應複製到列舉值類別中                                                                   |
| [KT-63389](https://youtrack.jetbrains.com/issue/KT-63389) | K2：對於被包裝在 \`()?\` 中的型別的不相容註解回報 \`WRONG_ANNOTATION_TARGET\`                          |
| [KT-63388](https://youtrack.jetbrains.com/issue/KT-63388) | K2：對 catch 參數型別的註解回報 \`WRONG_ANNOTATION_TARGET\`                                           |

#### 空值安全 {initial-collapse-state="collapsed" collapsible="true" id="null-safety"}

| 問題 ID                                                    | 標題                                                                                                                   |
|------------------------------------------------------------|-------------------------------------------------------------------------------------------------------------------------|
| [KT-54521](https://youtrack.jetbrains.com/issue/KT-54521)* | [棄用在 Java 中標註為 Nullable 的陣列型別的不安全用法](#improved-null-safety-for-java-primitive-arrays)                |
| [KT-41034](https://youtrack.jetbrains.com/issue/KT-41034)  | K2：變更安全呼叫與慣例運算子組合的求值語意                                                                             |
| [KT-50850](https://youtrack.jetbrains.com/issue/KT-50850)  | 超型別的順序決定了繼承函式的可 null 性參數                                                                             |
| [KT-53982](https://youtrack.jetbrains.com/issue/KT-53982)  | 在公開簽章中近似區域型別時保持可 null 性                                                                               |
| [KT-62998](https://youtrack.jetbrains.com/issue/KT-62998)  | 禁止將可為 null 的值指派給作為不安全指派選擇器的非 null Java 欄位                                                      |
| [KT-63209](https://youtrack.jetbrains.com/issue/KT-63209)  | 對警告層級 Java 型別的錯誤層級可為 null 引數回報遺漏的錯誤                                                             |

#### Java 互通性 {initial-collapse-state="collapsed" collapsible="true" id="java-interoperability"}

| 問題 ID                                                   | 標題                                                                                                       |
|-----------------------------------------------------------|------------------------------------------------------------------------------------------------------------|
| [KT-53061](https://youtrack.jetbrains.com/issue/KT-53061) | 禁止在原始碼中存在完全限定名稱相同的 Java 與 Kotlin 類別                                                   |
| [KT-49882](https://youtrack.jetbrains.com/issue/KT-49882) | 繼承自 Java 集合的類別根據超型別的順序會表現出不一致的行為                                                 |
| [KT-66324](https://youtrack.jetbrains.com/issue/KT-66324) | K2：Java 類別繼承自 Kotlin 私有類別時的未指定行為                                                          |
| [KT-66220](https://youtrack.jetbrains.com/issue/KT-66220) | 將 Java 可變參數方法傳遞給 inline 函式會在執行階段導致陣列的陣列，而非僅是單個陣列                         |
| [KT-66204](https://youtrack.jetbrains.com/issue/KT-66204) | 允許在 K-J-K 階層結構中覆寫 internal 成員                                                                  |

#### 屬性 {initial-collapse-state="collapsed" collapsible="true" id="properties"}

| 問題 ID                                                    | 標題                                                                                                                                         |
|------------------------------------------------------------|-----------------------------------------------------------------------------------------------------------------------------------------------|
| [KT-57555](https://youtrack.jetbrains.com/issue/KT-57555)* | [[LC] 禁止延遲初始化具有支援欄位的 open 屬性](#immediate-initialization-of-open-properties-with-backing-fields)                             |
| [KT-58589](https://youtrack.jetbrains.com/issue/KT-58589)  | 當未提供主建構函式或類別為本機類別時，棄用遺漏的 MUST_BE_INITIALIZED                                                                         |
| [KT-64295](https://youtrack.jetbrains.com/issue/KT-64295)  | 在屬性上可能存在 invoke 呼叫的情況下禁止遞迴解析                                                                                             |
| [KT-57290](https://youtrack.jetbrains.com/issue/KT-57290)  | 若基底類別來自另一個模組，棄用從不可見衍生類別對基底類別屬性進行的智慧轉型                                                                   |
| [KT-62661](https://youtrack.jetbrains.com/issue/KT-62661)  | K2：資料類別屬性遺漏 OPT_IN_USAGE_ERROR                                                                                                       |

#### 控制流程 {initial-collapse-state="collapsed" collapsible="true" id="control-flow"}

| 問題 ID                                                   | 標題                                                                                      |
|-----------------------------------------------------------|--------------------------------------------------------------------------------------------|
| [KT-56408](https://youtrack.jetbrains.com/issue/KT-56408) | 類別初始化區塊中的控制流程分析（CFA）規則在 K1 與 K2 之間不一致                            |
| [KT-57871](https://youtrack.jetbrains.com/issue/KT-57871) | 括號中沒有 else 分支的 if 條件式在 K1/K2 間表現不一致                                      |
| [KT-42995](https://youtrack.jetbrains.com/issue/KT-42995) | 在作用域函式中進行初始化的 try/catch 區塊中出現 "VAL_REASSIGNMENT" 的偽陰性               |
| [KT-65724](https://youtrack.jetbrains.com/issue/KT-65724) | 將資料流資訊從 try 區塊傳播到 catch 和 finally 區塊                                       |

#### 列舉類別 {initial-collapse-state="collapsed" collapsible="true" id="enum-classes"}

| 問題 ID                                                   | 標題                                                                                        |
|-----------------------------------------------------------|----------------------------------------------------------------------------------------------|
| [KT-57608](https://youtrack.jetbrains.com/issue/KT-57608) | 禁止在列舉項目初始化期間存取列舉類別的伴生物件                                               |
| [KT-34372](https://youtrack.jetbrains.com/issue/KT-34372) | 回報列舉類別中虛擬 inline 方法的遺漏錯誤                                                     |
| [KT-52802](https://youtrack.jetbrains.com/issue/KT-52802) | 回報屬性/欄位與列舉項目之間的解析二義性                                                     |
| [KT-47310](https://youtrack.jetbrains.com/issue/KT-47310) | 變更當伴生屬性相對於列舉項目被優先選擇時的限定符解析行為                                     |

#### 函式（SAM）介面 {initial-collapse-state="collapsed" collapsible="true" id="functional-sam-interfaces"}

| 問題 ID                                                   | 標題                                                                                                           |
|-----------------------------------------------------------|-----------------------------------------------------------------------------------------------------------------|
| [KT-52628](https://youtrack.jetbrains.com/issue/KT-52628) | 棄用需要 OptIn 但未使用註解的 SAM 建構函式用法                                                                  |
| [KT-57014](https://youtrack.jetbrains.com/issue/KT-57014) | 禁止在 JDK 函式介面的 SAM 建構函式中從 Lambda 傳回具有不正確可 null 性的值                                     |
| [KT-64342](https://youtrack.jetbrains.com/issue/KT-64342) | 可呼叫物件參照之參數型別的 SAM 轉換會導致 CCE                                                                   |

#### 伴生物件 {initial-collapse-state="collapsed" collapsible="true" id="companion-object"}

| 問題 ID                                                   | 標題                                                                    |
|-----------------------------------------------------------|--------------------------------------------------------------------------|
| [KT-54316](https://youtrack.jetbrains.com/issue/KT-54316) | 伴生物件成員的呼叫外參照（Out-of-call reference）具有無效簽章           |
| [KT-47313](https://youtrack.jetbrains.com/issue/KT-47313) | 當 V 具有伴生物件時變更 (V)::foo 參照解析                                |

#### 其他 {initial-collapse-state="collapsed" collapsible="true" id="miscellaneous"}

| 問題 ID                                                    | 標題                                                                                                                                      |
|------------------------------------------------------------|--------------------------------------------------------------------------------------------------------------------------------------------|
| [KT-59739](https://youtrack.jetbrains.com/issue/KT-59739)* | 當實作位於 actual 對應部分時，K2/MPP 會對通用程式碼中的繼承者回報 [ABSTRACT_MEMBER_NOT_IMPLEMENTED]                                        |
| [KT-49015](https://youtrack.jetbrains.com/issue/KT-49015)  | 限定 this：在可能發生標籤衝突時變更行為                                                                                                    |
| [KT-56545](https://youtrack.jetbrains.com/issue/KT-56545)  | 修正 JVM 後端在 Java 子類別中意外發生多載衝突時的錯誤函式名稱修飾（mangling）                                                             |
| [KT-62019](https://youtrack.jetbrains.com/issue/KT-62019)  | [LC 問題] 禁止在陳述式位置宣告標有 suspend 的匿名函式                                                                                     |
| [KT-55111](https://youtrack.jetbrains.com/issue/KT-55111)  | OptIn：在標記下禁止帶有預設引數（具有預設值的參數）的建構函式呼叫                                                                         |
| [KT-61182](https://youtrack.jetbrains.com/issue/KT-61182)  | 意外允許將 Unit 轉換用於變數上的運算式 + invoke 解析                                                                                       |
| [KT-55199](https://youtrack.jetbrains.com/issue/KT-55199)  | 禁止將帶有適配的可呼叫物件參照提升至 KFunction                                                                                            |
| [KT-65776](https://youtrack.jetbrains.com/issue/KT-65776)  | [LC] K2 破壞了 \`false && ...\` 與 \`false &VerticalLine;&VerticalLine; ...\`                                                             |
| [KT-65682](https://youtrack.jetbrains.com/issue/KT-65682)  | [LC] 棄用 \`header\`/\`impl\` 關鍵字                                                                                                       |
| [KT-45375](https://youtrack.jetbrains.com/issue/KT-45375)  | 預設透過 invokedynamic + LambdaMetafactory 產生所有 Kotlin Lambda                                                                           |

## 與 Kotlin 版本的相容性 {id="compatibility-with-kotlin-releases"}

以下 Kotlin 版本支援全新 K2 編譯器：

| Kotlin 版本           | 穩定性層級      |
|-----------------------|-----------------|
| 2.0.0–%kotlinVersion% | Stable          |
| 1.9.20–1.9.25         | Beta            |
| 1.9.0–1.9.10          | JVM 為 Beta     |
| 1.7.0–1.8.22          | Alpha           |

## 與 Kotlin 程式庫的相容性 {id="compatibility-with-kotlin-libraries"}

如果您使用的是 Kotlin/JVM，K2 編譯器支援使用任何版本 Kotlin 編譯的程式庫。

如果您使用的是 Kotlin Multiplatform，K2 編譯器保證支援使用 Kotlin 1.9.20 及更新版本編譯的程式庫。

## 編譯器外掛程式支援 {id="compiler-plugins-support"}

目前，Kotlin K2 編譯器支援以下 Kotlin 編譯器外掛程式：

* [`all-open`](all-open-plugin.md)
* [AtomicFU](https://github.com/Kotlin/kotlinx-atomicfu)
* [`jvm-abi-gen`](https://github.com/JetBrains/kotlin/tree/master/plugins/jvm-abi-gen)
* [`js-plain-objects`](https://github.com/JetBrains/kotlin/tree/master/plugins/js-plain-objects)
* [kapt](whatsnew1920.md#preview-kapt-compiler-plugin-with-k2)
* [Lombok](lombok.md)
* [`no-arg`](no-arg-plugin.md)
* [Parcelize](https://plugins.gradle.org/plugin/org.jetbrains.kotlin.plugin.parcelize)
* [Power-assert](power-assert.md)
* [帶有接收者的 SAM (SAM with receiver)](sam-with-receiver-plugin.md)
* [Serialization](serialization.md)

此外，Kotlin K2 編譯器還支援：

* [Jetpack Compose](https://developer.android.com/jetpack/compose) 1.5.0 及更新版本的編譯器外掛程式。
* 自 [KSP2](https://android-developers.googleblog.com/2023/12/ksp2-preview-kotlin-k2-standalone.html) 起的 [Kotlin 符號處理 (KSP)](ksp-overview.md)。

> 如果您使用任何額外的編譯器外掛程式，請查閱其說明文件以確認是否與 K2 相容。
>
{style="tip"}

### 升級您的自訂編譯器外掛程式 {id="upgrade-your-custom-compiler-plugins"}

> 自訂編譯器外掛程式使用的是外掛程式 API，該 API 目前處於[實驗性](components-stability.md#stability-levels-explained)階段。
> 因此，API 可能隨時變更，我們無法保證回溯相容性。
>
{style="warning"}

升級程序根據您擁有的自訂外掛程式類型分為兩種途徑。

#### 僅後端編譯器外掛程式 {id="backend-only-compiler-plugins"}

如果您的外掛程式僅實作 `IrGenerationExtension` 擴充點，則升級程序與其他任何新編譯器版本相同。請檢查您使用的 API 是否有任何變更，並在必要時進行修改。

#### 後端與前端編譯器外掛程式 {id="backend-and-frontend-compiler-plugins"}

如果您的外掛程式使用前端相關的擴充點，則需要使用全新 K2 編譯器 API 重寫該外掛程式。如需全新 API 的介紹，請參閱 [FIR 外掛程式 API](https://github.com/JetBrains/kotlin/blob/master/docs/fir/fir-plugins.md)。

> 如果您對升級自訂編譯器外掛程式有任何疑問，請加入我們的 [#compiler](https://kotlinlang.slack.com/archives/C7L3JB43G) Slack 頻道，我們將竭誠為您提供協助。
>
{style="note"}

## 分享您對全新 K2 編譯器的回饋 {id="share-your-feedback-on-the-new-k2-compiler"}

我們非常感謝您提供任何回饋！

* 在[我們的問題追蹤器](https://youtrack.jetbrains.com/newIssue?project=KT&summary=K2+release+migration+issue&description=Describe+the+problem+you+encountered+here.&c=tag+k2-release-migration)中回報您在遷移至全新 K2 編譯器時遇到的任何問題。
* [啟用「傳送使用情況統計資料」選項](https://www.jetbrains.com/help/idea/settings-usage-statistics.html)，以允許 JetBrains 收集有關 K2 使用情況的匿名資料。