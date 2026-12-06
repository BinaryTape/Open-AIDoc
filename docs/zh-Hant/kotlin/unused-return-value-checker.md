[//]: # (title: 未使用的傳回值檢查器)

未使用的傳回值檢查器會偵測「被忽略的結果 (ignored results)」。
這些是從運算式傳回的值，產生非 `Unit`、`Nothing` 或 `Nothing?` 的型別，且符合以下未被使用的情況：

* 未儲存於變數或屬性中。
* 未被傳回或拋出。
* 未作為引數傳遞給另一個函式。
* 未在呼叫或安全呼叫中用作接收者 (receiver)。
* 未在 `if`、`when` 或 `while` 等條件中進行檢查。
* 未作為 Lambda 的最後一個陳述式使用。

此檢查器不會對 `++` 和 `--` 等遞增運算，或是右手邊會結束目前函式的布林捷徑運算（例如 `condition || return`）回報被忽略的結果。

你可以使用未使用的傳回值檢查器來找出因函式呼叫產生了有意義的結果、但該結果卻被靜默捨棄而導致的錯誤 (bug)。
這有助於防止非預期的行為，並使此類問題更容易被追蹤定位。

以下範例中建立了一個字串但從未使用，因此檢查器將其回報為被忽略的結果：

```kotlin
fun formatGreeting(name: String): String {
    if (name.isBlank()) return "Hello, anonymous user!"
    if (!name.contains(' ')) {
        // 檢查器會發出警告回報此結果被忽略：
        // "Unused return value of 'plus'."
        "Hello, " + name.replaceFirstChar(Char::titlecase) + "!"
    }
    val [first, last] = name.split(' ')
    return "Hello, $first! Or should I call you Dr. $last?"
}
```

> 若要深入了解未使用的傳回值檢查器，請參閱相關的 [KEEP 提案](https://github.com/Kotlin/KEEP/blob/main/proposals/KEEP-0412-unused-return-value-checker.md)。
>
{style="note"}

## 設定未使用的傳回值檢查器 {id="configure-the-unused-return-value-checker"}

你可以選擇下列其中一種模式來控制編譯器如何回報被忽略的結果：

* `check`：啟用檢查器，並針對來自[已標記函式](#mark-functions-to-check-ignored-results)的被忽略結果回報警告（預設）。
* `full`：啟用檢查器，將專案中的所有函式均視為[已標記](#mark-functions-to-check-ignored-results)，並對被忽略的結果回報警告。
* `disable`：停用未使用的傳回值檢查器。

> 所有標記的函式都會以此狀態傳播，如果將你的程式碼作為相依性引用的專案中啟用了檢查器，也會回報被忽略的結果。
> 
{style="note"}

若要使用不同的模式，請在組建組態檔案中進行設定：

<tabs group="build-system">
<tab id="kotlin" title="Gradle">

`returnValueCheckerMode` Gradle DSL 屬性控制檢查器在主要原始碼集中使用的模式。

你可以使用 `returnValueCheckerModeForTests` 屬性單獨為非主要原始碼集設定檢查器。
例如，你可以在較大的專案中採用此功能時，針對測試停用檢查器：

```kotlin
// build.gradle.kts
import org.jetbrains.kotlin.gradle.ExperimentalKotlinGradlePluginApi
import org.jetbrains.kotlin.gradle.dsl.ReturnValueCheckerMode

@OptIn(ExperimentalKotlinGradlePluginApi::class)
kotlin {
    // 主要原始碼集使用 full 模式
    returnValueCheckerMode = ReturnValueCheckerMode.Full
    
    // 針對非主要原始碼集停用檢查器
    returnValueCheckerModeForTests = ReturnValueCheckerMode.Disabled
}
```

如果你未設定 `returnValueCheckerModeForTests` 屬性，它將使用 `returnValueCheckerMode` 屬性的值：

</tab>

<tab id="maven" title="Maven">

對於 Maven 專案，請在 `pom.xml` 檔案中新增 `-Xreturn-value-checker` 編譯器選項：

```xml
<!-- pom.xml -->
<plugin>
    <groupId>org.jetbrains.kotlin</groupId>
    ..
    <configuration>
        <args>
            <arg>-Xreturn-value-checker=full</arg>
        </args>
    </configuration>
</plugin>
```

</tab>
</tabs>

## 標記函式以檢查被忽略的結果 {id="mark-functions-to-check-ignored-results"}

在預設的 `check` 模式下，檢查器僅會回報來自已標記函式（包含 Kotlin 標準庫中的大多數函式）中被忽略的結果。

> 檢查器也會回報來自 Lambda 呼叫中被忽略的結果，因為它們使用的是標準庫中不可忽略的 `invoke()` 運算子。
>
{style="note"}

若要標記你自己的程式碼，請使用 [`@MustUseReturnValues`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin/-must-use-return-values/) 註解。
你可以根據希望檢查器涵蓋的作用域，將其套用至檔案或類別。

例如，你可以標記整個檔案：

```kotlin
// 標記此檔案中的所有函式與類別，以便檢查器回報未使用的傳回值
@file:MustUseReturnValues

package my.project

fun someFunction(): String
```

或是特定類別：

```kotlin
// 標記此類別中的所有函式，以便檢查器回報未使用的傳回值
@MustUseReturnValues
class Greeter {
    fun greet(name: String): String = "Hello, $name"
}

fun someFunction(): Int = ...
```

> 在 `full` 模式下，你不必在程式碼中加上 `@MustUseReturnValues` 註解。
>
{style="note"}

## 隱藏被忽略結果的回報 {id="suppress-reports-for-ignored-results"}

你可以透過在特定函式上加上 [`@IgnorableReturnValue`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin/-ignorable-return-value/) 註解來隱藏回報。
適用於通常預期可以忽略其結果的函式，例如 `MutableList.add`：

```kotlin
@IgnorableReturnValue
fun <T> MutableList<T>.addAndIgnoreResult(element: T): Boolean {
    return add(element)
}
```

你也可以在不註解函式本身的情況下隱藏警告。
為此，可以使用底線語法（`_`）將結果指派給特殊的未命名變數：

```kotlin
// 不可忽略的函式
fun computeValue(): Int = 42

fun main() {

    // 回報警告：結果被忽略
    computeValue()

    // 僅在此呼叫點使用特殊的未使用變數來隱藏警告
    val _ = computeValue()
}
```

### 函式覆寫中的被忽略結果 {id="ignored-results-in-function-overrides"}

當你覆寫一個函式時，該覆寫會繼承基底宣告上註解所定義的回報規則。
當基底宣告屬於 Kotlin 標準庫或其他程式庫相依項時也同樣適用，因此檢查器會對覆寫 `Any.hashCode()` 等函式的被忽略結果發出回報。

此外，你不能使用[要求使用其傳回值](#mark-functions-to-check-ignored-results)的函式來覆寫標記為 `@IgnorableReturnValue` 的函式。
不過，在已加上 `@MustUseReturnValues` 註解的類別或介面中，如果覆寫函式的結果可以安全忽略，你可以將其標記為 `@IgnorableReturnValue`：

```kotlin
@MustUseReturnValues
interface Greeter {
    fun greet(name: String): String
}

object SilentGreeter : Greeter {
    @IgnorableReturnValue
    override fun greet(name: String): String = ""
}

fun check(g: Greeter) {
    // 回報警告：未使用的傳回值
    g.greet("John")

    // 沒有警告
    SilentGreeter.greet("John")
}
```

## 在高階函數中檢查未使用的結果 {id="check-for-unused-results-in-higher-order-functions"}

某些高階函數（例如 `let` 作用域函式）會傳回 Lambda 的結果。
若要檢查高階函數中未使用的 Lambda 結果，請在該函式的契約中新增 [`returnsResultOf()`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.contracts/-contract-builder/returns-result-of.html) 契約。

> Kotlin 契約目前屬於實驗性 (Experimental) 功能。若要啟用，請在宣告帶有契約的函式時新增 `@OptIn(ExperimentalContracts::class)` 註解。
>
{style="warning"}

以下是一個範例：

```kotlin
import kotlin.contracts.ExperimentalContracts
import kotlin.contracts.contract

@OptIn(ExperimentalContracts::class)
inline fun <T, R> T.customLet(block: (T) -> R): R {
    contract {
        returnsResultOf(block)
    }
    return block(this)
}
```

接著，你可以使用具有此契約的函式（例如 `.customLet()`）來檢查 Lambda 結果是否已被使用：

```kotlin
fun handleNullablePackageName(packageName: String?, builder: StringBuilder) {
    // 檢查器不會回報警告，因為 append() 的傳回值可以被忽略
    packageName?.customLet { builder.append(it) }

    // 檢查器會回報警告，因為傳回的字串未被使用
    packageName?.customLet { "kotlin.$it" }
}
```

> `returnsResultOf()` 契約產生的預發行二進位檔案，Kotlin 編譯器 2.4.0 及更早版本無法讀取。
>
{style="warning"}

## 與 Java 註解的互通性 {id="interoperability-with-java-annotations"}

某些 Java 程式庫使用不同註解提供類似的機制。
未使用的傳回值檢查器會將下列註解視為等同於使用 `@MustUseReturnValues`：

* [`com.google.errorprone.annotations.CheckReturnValue`](https://errorprone.info/api/latest/com/google/errorprone/annotations/CheckReturnValue.html)
* [`edu.umd.cs.findbugs.annotations.CheckReturnValue`](https://findbugs.sourceforge.net/api/edu/umd/cs/findbugs/annotations/CheckReturnValue.html)
* [`org.jetbrains.annotations.CheckReturnValue`](https://javadoc.io/doc/org.jetbrains/annotations/latest/org/jetbrains/annotations/CheckReturnValue.html)
* [`org.springframework.lang.CheckReturnValue`](https://docs.spring.io/spring-framework/docs/current/javadoc-api/org/springframework/lang/CheckReturnValue.html)
* [`org.jooq.CheckReturnValue`](https://www.jooq.org/javadoc/latest/org.jooq/org/jooq/CheckReturnValue.html)

它還會將 [`com.google.errorprone.annotations.CanIgnoreReturnValue`](https://errorprone.info/api/latest/com/google/errorprone/annotations/CanIgnoreReturnValue.html) 視為等同於使用 `@IgnorableReturnValue`。