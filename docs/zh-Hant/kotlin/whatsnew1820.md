[//]: # (title: Kotlin 1.8.20 新功能)

<web-summary>閱讀 Kotlin 1.8.20 版本發布說明，內容涵蓋新語言特性、Kotlin Multiplatform、JVM、Native、JS 和 Wasm 的更新，以及對 Gradle 和 Maven 的建置工具支援。</web-summary>

_[發佈日期：2023 年 4 月 25 日](releases.md#release-history)_

Kotlin 1.8.20 現已發佈，以下是本次更新的一些重大重點：

* [全新的 Kotlin K2 編譯器更新](#new-kotlin-k2-compiler-updates)
* [全新的實驗性 Kotlin/Wasm 目標](#new-kotlin-wasm-target)
* [Gradle 中預設啟用新的 JVM 累加編譯](#new-jvm-incremental-compilation-by-default-in-gradle)
* [Kotlin/Native 目標更新](#update-for-kotlin-native-targets)
* [Kotlin Multiplatform 預覽支援 Gradle 複合組建](#preview-of-gradle-composite-builds-support-in-kotlin-multiplatform)
* [改善 Xcode 中 Gradle 錯誤的輸出資訊](#improved-output-for-gradle-errors-in-xcode)
* [標準函式庫中實驗性支援 AutoCloseable 介面](#support-for-the-autocloseable-interface)
* [標準函式庫中實驗性支援 Base64 編碼](#support-for-base64-encoding)

你也可以在以下影片中觀看變更的簡要概覽：

<video src="https://www.youtube.com/v/R1JpkpPzyBU" title="Kotlin 1.8.20 的新功能"/>

> 有關 Kotlin 發佈週期的資訊，請參閱 [Kotlin 發佈流程](releases.md)。
>
{style="tip"}

## IDE 支援 {id="ide-support"}

支援 1.8.20 的 Kotlin 外掛程式適用於：

| IDE            | 支援的版本                     |
|----------------|-------------------------------|
| IntelliJ IDEA  | 2022.2.x, 2022.3.x,  2023.1.x |
| Android Studio | Flamingo (222)                |

> 為了能正確下載 Kotlin 構件與相依性，請[設定 Gradle 設定](#configure-gradle-settings)以使用 Maven Central 存儲庫。
>
{style="warning"}

## 全新的 Kotlin K2 編譯器更新 {id="new-kotlin-k2-compiler-updates"}

Kotlin 團隊持續推動 K2 編譯器的穩定化。如同在 [Kotlin 1.7.0 公告](whatsnew17.md#new-kotlin-k2-compiler-for-the-jvm-in-alpha)中所提及，它目前仍處於 **Alpha** 階段。本次發佈在邁向 [K2 Beta](https://youtrack.jetbrains.com/issue/KT-52604) 的道路上帶來了更多改進。

自本次 1.8.20 版本開始，Kotlin K2 編譯器：

* 提供序列化外掛程式的預覽版本。
* 為 [JS IR 編譯器](js-ir-compiler.md)提供 Alpha 支援。
* 預告未來即將發佈的[全新語言版本：Kotlin 2.0](https://blog.jetbrains.com/kotlin/2023/02/k2-kotlin-2-0/)。

歡迎透過以下影片深入了解新編譯器及其優勢：

* [What Everyone Must Know About The NEW Kotlin K2 Compiler](https://www.youtube.com/watch?v=iTdJJq_LyoY)
* [The New Kotlin K2 Compiler: Expert Review](https://www.youtube.com/watch?v=db19VFLZqJM)

### 如何啟用 Kotlin K2 編譯器 {id="how-to-enable-the-kotlin-k2-compiler"}

若要啟用並測試 Kotlin K2 編譯器，請使用帶有以下編譯器選項的新語言版本：

```bash
-language-version 2.0
```

你可以在 `build.gradle(.kts)` 檔案中指定它：

```kotlin
kotlin {
   sourceSets.all {
       languageSettings {
           languageVersion = "2.0"
       }
   }
}
```

先前的 `-Xuse-k2` 編譯器選項已被棄用。

> 新 K2 編譯器的 Alpha 版本目前僅適用於 JVM 和 JS IR 專案。
> 尚不支援 Kotlin/Native 或任何多平台專案。
>
{style="warning"}

### 留下你對新 K2 編譯器的回饋 {id="leave-your-feedback-on-the-new-k2-compiler"}

我們非常期待收到你的任何回饋！

* 在 Kotlin Slack 上直接向 K2 開發人員提供回饋 – [取得邀請](https://surveys.jetbrains.com/s3/kotlin-slack-sign-up?_gl=1*ju6cbn*_ga*MTA3MTk5NDkzMC4xNjQ2MDY3MDU4*_ga_9J976DJZ68*MTY1ODMzNzA3OS4xMDAuMS4xNjU4MzQwODEwLjYw)並加入 [#k2-early-adopters](https://kotlinlang.slack.com/archives/C03PK0PE257) 頻道。
* 在[我們的位置追蹤器](https://kotl.in/issue)回報你在使用新 K2 編譯器時遇到的任何問題。
* [啟用 **Send usage statistics**（傳送使用統計資料）選項](https://www.jetbrains.com/help/idea/settings-usage-statistics.html)，允許 JetBrains 收集有關 K2 使用情況的匿名資料。

## 語言 {id="language"}

隨著 Kotlin 不斷演進，我們在 1.8.20 中推出了多項新語言特性的預覽版本：

* [現代且高效能的列舉類別 values 函式替代方案](#a-modern-and-performant-replacement-of-the-enum-class-values-function)
* [資料物件（Data objects）：與資料類別對稱](#preview-of-data-objects-for-symmetry-with-data-classes)
* [解除內嵌類別中帶有主體的次建構函式限制](#preview-of-lifting-restriction-on-secondary-constructors-with-bodies-in-inline-classes)

### 現代且高效能的列舉類別 values 函式替代方案 {id="a-modern-and-performant-replacement-of-the-enum-class-values-function"}

> 此功能處於[實驗性階段](components-stability.md#stability-levels-explained)。
> 它可能隨時被移除或變更。需要明確選擇加入（詳見下方說明）。請僅用於評估目的。
> 我們非常歡迎你在 [YouTrack](https://kotl.in/issue) 上提供相關回饋。
>
{style="warning"}

列舉類別具有一個合成的 `values()` 函式，用於回傳已定義列舉常數的陣列。然而，使用陣列在 Kotlin 和 Java 中可能會導致[隱藏的效能問題](https://github.com/Kotlin/KEEP/blob/master/proposals/enum-entries.md#examples-of-performance-issues)。此外，大多數 API 都使用集合，這最終需要進行轉換。為了修復這些問題，我們為列舉類別引入了 `entries` 屬性，用以取代 `values()` 函式。呼叫時，`entries` 屬性會回傳一個預先分配的已定義列舉常數不可變清單。

> `values()` 函式仍然受支援，但我們建議你改用 `entries` 屬性。
>
{style="tip"}

```kotlin
enum class Color(val colorName: String, val rgb: String) {
    RED("Red", "#FF0000"),
    ORANGE("Orange", "#FF7F00"),
    YELLOW("Yellow", "#FFFF00")
}

@OptIn(ExperimentalStdlibApi::class)
fun findByRgb(rgb: String): Color? = Color.entries.find { it.rgb == rgb }
```
{validate="false"}

#### 如何啟用 entries 屬性 {id="how-to-enable-the-entries-property"}

若要試用此功能，請使用 `@OptIn(ExperimentalStdlibApi)` 選擇加入，並啟用 `-language-version 1.9` 編譯器選項。在 Gradle 專案中，你可以透過在 `build.gradle(.kts)` 檔案中新增以下內容來達成：

<tabs group="build-script">
<tab title="Kotlin" group-key="kotlin">

```kotlin
tasks
    .withType<org.jetbrains.kotlin.gradle.tasks.KotlinCompilationTask<*>>()
    .configureEach {
        compilerOptions
            .languageVersion
            .set(
                org.jetbrains.kotlin.gradle.dsl.KotlinVersion.KOTLIN_1_9
            )
    }
```

</tab>
<tab title="Groovy" group-key="groovy">

```groovy
tasks
    .withType(org.jetbrains.kotlin.gradle.tasks.KotlinCompilationTask.class)
    .configureEach {
        compilerOptions.languageVersion =
            org.jetbrains.kotlin.gradle.dsl.KotlinVersion.KOTLIN_1_9
    }
```

</tab>
</tabs>

> 自 IntelliJ IDEA 2023.1 起，若你已選擇加入此功能，對應的 IDE 檢查會提示你從 `values()` 轉換為 `entries`，並提供快速修正。
>
{style="tip"}

有關此提案的更多資訊，請參閱 [KEEP 說明文件](https://github.com/Kotlin/KEEP/blob/master/proposals/enum-entries.md)。

### 資料物件預覽：與資料類別對稱 {id="preview-of-data-objects-for-symmetry-with-data-classes"}

資料物件（data objects）允許你宣告具備單例（singleton）語意並擁有清晰 `toString()` 表示形式的物件。在此程式碼片段中，你可以看到將 `data` 關鍵字新增至物件宣告如何提升其 `toString()` 輸出的可讀性：

```kotlin
package org.example
object MyObject
data object MyDataObject

fun main() {
    println(MyObject) // org.example.MyObject@1f32e575
    println(MyDataObject) // MyDataObject
}
```

特別是在 `sealed` 階層結構中（例如 `sealed class` 或 `sealed interface` 階層），`data objects` 非常契合，因為它們能與 `data class` 宣告一起方便地使用。在此程式碼片段中，將 `EndOfFile` 宣告為 `data object` 而不是單純的 `object`，意味著它將自動獲得美觀的 `toString`，無需手動覆寫。這保持了與隨附資料類別定義的對稱性。

```kotlin
sealed interface ReadResult
data class Number(val number: Int) : ReadResult
data class Text(val text: String) : ReadResult
data object EndOfFile : ReadResult

fun main() {
    println(Number(7)) // Number(number=7)
    println(EndOfFile) // EndOfFile
}
```

#### 資料物件的語意 {id="semantics-of-data-objects"}

自從在 [Kotlin 1.7.20](whatsnew1720.md#improved-string-representations-for-singletons-and-sealed-class-hierarchies-with-data-objects) 發布首個預覽版本以來，資料物件的語意已經過進一步完善。編譯器現在會自動為它們產生若干便利函式：

##### toString {id="tostring"}

資料物件的 `toString()` 函式會回傳該物件的簡單名稱：

```kotlin
data object MyDataObject {
    val x: Int = 3
}

fun main() {
    println(MyDataObject) // MyDataObject
}
```

##### equals 與 hashCode {id="equals-and-hashcode"}

`data object` 的 `equals()` 函式可確保所有具有該 `data object` 型別的物件都被視為相等。在大多數情況下，你在執行時只會有該資料物件的單一執行個體（畢竟 `data object` 宣告的是單例）。然而，在極端邊緣情況下，若在執行時產生了另一個相同型別的物件（例如透過 `java.lang.reflect` 的平台反射，或者使用在底層調用此 API 的 JVM 序列化函式庫），這能確保這些物件仍被視為相等。

請確保僅以結構化方式比較 `data objects`（使用 `==` 運算子），而絕不要透過參照比較（使用 `===` 運算子）。這有助於避免在執行時存在多個資料物件執行個體時出現陷阱。以下程式碼片段說明了此特殊邊緣情況：

```kotlin
import java.lang.reflect.Constructor

data object MySingleton

fun main() {
    val evilTwin = createInstanceViaReflection()

    println(MySingleton) // MySingleton
    println(evilTwin) // MySingleton

    // 即使程式庫強制建立了 MySingleton 的第二個執行個體，其 `equals` 方法仍會回傳 true：
    println(MySingleton == evilTwin) // true

    // 請勿透過 === 比較資料物件。
    println(MySingleton === evilTwin) // false
}

fun createInstanceViaReflection(): MySingleton {
    // Kotlin 反射不允許具現化資料物件。
    // 這會「強制」建立新的 MySingleton 執行個體（即透過 Java 平台反射）
    // 請勿自行這樣做！
    return (MySingleton.javaClass.declaredConstructors[0].apply { isAccessible = true } as Constructor<MySingleton>).newInstance()
}
```

產生的 `hashCode()` 函式行為與 `equals()` 函式保持一致，因此某個 `data object` 的所有執行時期執行個體都擁有相同的雜湊碼。

##### 資料物件沒有 copy 與 componentN 函式 {id="no-copy-and-componentn-functions-for-data-objects"}

雖然 `data object` 和 `data class` 宣告經常搭配使用並且具有某些相似處，但有部分函式是不會為 `data object` 產生的：

由於 `data object` 宣告旨在用作單例物件，因此不會產生 `copy()` 函式。單例模式將類別的具現化限制為單一執行個體，允許建立該執行個體的副本將會違反該限制。

此外，與 `data class` 不同，`data object` 沒有任何資料屬性。由於嘗試解構此類物件毫無意義，因此不會產生 `componentN()` 函式。

我們非常歡迎你在 [YouTrack](https://youtrack.jetbrains.com/issue/KT-4107) 上提供對此功能的回饋。

#### 如何啟用資料物件預覽 {id="how-to-enable-the-data-objects-preview"}

若要試用此功能，請啟用 `-language-version 1.9` 編譯器選項。在 Gradle 專案中，你可以透過在 `build.gradle(.kts)` 檔案中新增以下內容來達成：

<tabs group="build-script">
<tab title="Kotlin" group-key="kotlin">

```kotlin
tasks
    .withType<org.jetbrains.kotlin.gradle.tasks.KotlinCompilationTask<*>>()
    .configureEach {
        compilerOptions
            .languageVersion
            .set(
                org.jetbrains.kotlin.gradle.dsl.KotlinVersion.KOTLIN_1_9
            )
    }
```

</tab>
<tab title="Groovy" group-key="groovy">

```groovy
tasks
    .withType(org.jetbrains.kotlin.gradle.tasks.KotlinCompilationTask.class)
    .configureEach {
        compilerOptions.languageVersion =
            org.jetbrains.kotlin.gradle.dsl.KotlinVersion.KOTLIN_1_9
    }
```

</tab>
</tabs>

### 解除內嵌類別中帶有主體的次建構函式限制預覽 {id="preview-of-lifting-restriction-on-secondary-constructors-with-bodies-in-inline-classes"}

> 此功能處於[實驗性階段](components-stability.md#stability-levels-explained)。它可能隨時被移除或變更。
> 需要明確選擇加入（詳見下方說明）。請僅用於評估目的。我們非常歡迎你在 [YouTrack](https://kotl.in/issue) 上提供相關回饋。
>
{style="warning"}

Kotlin 1.8.20 解除了在[內嵌類別](inline-classes.md)中使用帶有主體的次建構函式的限制。

過去，內嵌類別僅允許不帶 `init` 區塊或次建構函式的公開主建構函數，以確保擁有清晰的初始化語意。因此，過去無法封裝底層的值，也無法建立代表某些受約束值的內嵌類別。

當 Kotlin 1.4.30 解除對 `init` 區塊的限制時，這些問題得到了改善。現在我們更進一步，在預覽模式下允許帶有主體的次建構函式：

```kotlin
@JvmInline
value class Person(private val fullName: String) {
    // 自 Kotlin 1.4.30 起允許：
    init { 
        check(fullName.isNotBlank()) {
            "Full name shouldn't be empty"
        }
    }

    // 預覽版自 Kotlin 1.8.20 起提供：
    constructor(name: String, lastName: String) : this("$name $lastName") {
        check(lastName.isNotBlank()) {
            "Last name shouldn't be empty"
        }
    }
}
```

#### 如何啟用帶有主體的次建構函式 {id="how-to-enable-secondary-constructors-with-bodies"}

若要試用此功能，請啟用 `-language-version 1.9` 編譯器選項。在 Gradle 專案中，你可以透過在 `build.gradle(.kts)` 中新增以下內容來達成：

<tabs group="build-script">
<tab title="Kotlin" group-key="kotlin">

```kotlin
tasks
    .withType<org.jetbrains.kotlin.gradle.tasks.KotlinCompilationTask<*>>()
    .configureEach {
        compilerOptions
            .languageVersion
            .set(
                org.jetbrains.kotlin.gradle.dsl.KotlinVersion.KOTLIN_1_9
            )
    }
```

</tab>
<tab title="Groovy" group-key="groovy">

```groovy
tasks
    .withType(org.jetbrains.kotlin.gradle.tasks.KotlinCompilationTask.class)
    .configureEach {
        compilerOptions.languageVersion =
            org.jetbrains.kotlin.gradle.dsl.KotlinVersion.KOTLIN_1_9
    }
```

</tab>
</tabs>

我們鼓勵你試用此功能，並在 [YouTrack](https://kotl.in/issue) 上提交所有問題回報，協助我們在 Kotlin 1.9.0 中將其設為預設行為。

歡迎在[此 KEEP](https://github.com/Kotlin/KEEP/blob/master/proposals/inline-classes.md) 中深入了解 Kotlin 內嵌類別的發展歷程。

## 全新的 Kotlin/Wasm 目標 {id="new-kotlin-wasm-target"}

Kotlin/Wasm（Kotlin WebAssembly）在此版本中進入[實驗性階段](components-stability.md#stability-levels-explained)。Kotlin 團隊認為 [WebAssembly](https://webassembly.org/) 是一項極具前景的技術，並希望為你尋求更好的使用方式，以充分發揮 Kotlin 的所有優勢。

WebAssembly 二進位格式獨立於平台，因為它使用自己的虛擬機執行。幾乎所有現代瀏覽器都已支援 WebAssembly 1.0。若要設定執行 WebAssembly 的環境，你只需要啟用 Kotlin/Wasm 所鎖定的實驗性垃圾收集模式即可。你可以在此處找到詳細說明：[如何啟用 Kotlin/Wasm](#how-to-enable-kotlin-wasm)。

我們想強調全新 Kotlin/Wasm 目標的以下優勢：

* 相較於 `wasm32` Kotlin/Native 目標，編譯速度更快，因為 Kotlin/Wasm 不需要使用 LLVM。
* 得益於 [Wasm 垃圾收集](https://github.com/WebAssembly/gc)，相較於 `wasm32` 目標，與 JS 的互通性以及與瀏覽器的整合更加容易。
* 相較於 Kotlin/JS 和 JavaScript，應用程式啟動速度可能更快，因為 Wasm 具有緊湊且易於剖析的位元組碼。
* 相較於 Kotlin/JS 和 JavaScript，提高了應用程式執行時效能，因為 Wasm 是靜態型別語言。

自 1.8.20 版本開始，你可以在實驗性專案中使用 Kotlin/Wasm。我們為 Kotlin/Wasm 開箱即用提供了 Kotlin 標準函式庫（`stdlib`）和測試函式庫（`kotlin.test`）。未來的版本中將陸續加入 IDE 支援。

[在此 YouTube 影片中深入了解 Kotlin/Wasm](https://www.youtube.com/watch?v=-pqz9sKXatw)。

### 如何啟用 Kotlin/Wasm {id="how-to-enable-kotlin-wasm"}

若要啟用並測試 Kotlin/Wasm，請更新你的 `build.gradle.kts` 檔案：

```kotlin
plugins {
    kotlin("multiplatform") version "1.8.20"
}

kotlin {
    wasm {
        binaries.executable()
        browser {
        }
    }
    sourceSets {
        val commonMain by getting
        val commonTest by getting {
            dependencies {
                implementation(kotlin("test"))
            }
        }
        val wasmMain by getting
        val wasmTest by getting
    }
}
```

> 請參考包含 [Kotlin/Wasm 範例的 GitHub 存儲庫](https://github.com/Kotlin/kotlin-wasm-examples)。
>
{style="tip"}

若要執行 Kotlin/Wasm 專案，你需要更新目標環境的設定：

<tabs>
<tab title="Chrome">

* 針對版本 109：

  使用 `--js-flags=--experimental-wasm-gc` 命令列引數執行應用程式。

* 針對版本 110 或更新版本：

    1. 在瀏覽器中前往 `chrome://flags/#enable-webassembly-garbage-collection`。
    2. 啟用 **WebAssembly Garbage Collection**。
    3. 重新啟動瀏覽器。

</tab>
<tab title="Firefox">

針對版本 109 或更新版本：

1. 在瀏覽器中前往 `about:config`。
2. 啟用 `javascript.options.wasm_function_references` 與 `javascript.options.wasm_gc` 選項。
3. 重新啟動瀏覽器。

</tab>
<tab title="Edge">

針對版本 109 或更新版本：

使用 `--js-flags=--experimental-wasm-gc` 命令列引數執行應用程式。

</tab>
</tabs>

### 留下你對 Kotlin/Wasm 的回饋 {id="leave-your-feedback-on-kotlin-wasm"}

我們非常期待收到你的任何回饋！

* 在 Kotlin Slack 上直接向開發人員提供回饋 – [取得邀請](https://surveys.jetbrains.com/s3/kotlin-slack-sign-up?_gl=1*ju6cbn*_ga*MTA3MTk5NDkzMC4xNjQ2MDY3MDU4*_ga_9J976DJZ68*MTY1ODMzNzA3OS4xMDAuMS4xNjU4MzQwODEwLjYw)並加入 [#webassembly](https://kotlinlang.slack.com/archives/CDFP59223) 頻道。
* 在[此 YouTrack 問題](https://youtrack.jetbrains.com/issue/KT-56492)中回報你在使用 Kotlin/Wasm 時遇到的任何問題。

## Kotlin/JVM {id="kotlin-jvm"}

Kotlin 1.8.20 推出了 [Java 合成屬性參照預覽](#preview-of-java-synthetic-property-references)，並且[預設在 kapt 虛設常式產生任務中支援 JVM IR 後端](#support-for-the-jvm-ir-backend-in-kapt-stub-generating-task-by-default)。

### Java 合成屬性參照預覽 {id="preview-of-java-synthetic-property-references"}

> 此功能處於[實驗性階段](components-stability.md#stability-levels-explained)。
> 它可能隨時被移除或變更。請僅用於評估目的。
> 我們非常歡迎你在 [YouTrack](https://kotl.in/issue) 上提供相關回饋。
>
{style="warning"}

Kotlin 1.8.20 引入了建立 Java 合成屬性參照的功能，例如針對以下 Java 程式碼：

```java
public class Person {
    private String name;
    private int age;

    public Person(String name, int age) {
        this.name = name;
        this.age = age;
    }

    public String getName() {
        return name;
    }

    public int getAge() {
        return age;
    }
}
```

Kotlin 一直以來都允許你撰寫 `person.age`，其中 `age` 是一個合成屬性。
現在，你也可以建立指向 `Person::age` 和 `person::age` 的參照。對 `name` 也能完全以相同方式運作。

```kotlin
val persons = listOf(Person("Jack", 11), Person("Sofie", 12), Person("Peter", 11))
persons
    // 呼叫指向 Java 合成屬性的參照：
    .sortedBy(Person::age)
    // 透過 Kotlin 屬性語法呼叫 Java getter：
    .forEach { person -> println(person.name) }
```
{validate="false"}

#### 如何啟用 Java 合成屬性參照 {id="how-to-enable-java-synthetic-property-references"}

若要試用此功能，請啟用 `-language-version 1.9` 編譯器選項。
在 Gradle 專案中，你可以透過在 `build.gradle(.kts)` 中新增以下內容來達成：

<tabs group="build-script">
<tab title="Kotlin" group-key="kotlin">

```kotlin
tasks
    .withType<org.jetbrains.kotlin.gradle.tasks.KotlinCompilationTask<*>>()
    .configureEach {
        compilerOptions
            .languageVersion
            .set(
                org.jetbrains.kotlin.gradle.dsl.KotlinVersion.KOTLIN_1_9
            )
    }
```

</tab>
<tab title="Groovy" group-key="groovy">

```groovy
tasks
    .withType(org.jetbrains.kotlin.gradle.tasks.KotlinCompilationTask.class)
    .configureEach {
        compilerOptions.languageVersion =
            org.jetbrains.kotlin.gradle.dsl.KotlinVersion.KOTLIN_1_9
    }
```

</tab>
</tabs>

### 預設在 kapt 虛設常式產生任務中支援 JVM IR 後端 {id="support-for-the-jvm-ir-backend-in-kapt-stub-generating-task-by-default"}

在 Kotlin 1.7.20 中，我們引入了[在 kapt 虛設常式產生任務中支援 JVM IR 後端](whatsnew1720.md#support-for-the-jvm-ir-backend-in-kapt-stub-generating-task)的功能。自此版本起，該支援預設啟用。你不再需要在 `gradle.properties` 中指定 `kapt.use.jvm.ir=true` 來啟用它。
我們非常歡迎你在 [YouTrack](https://youtrack.jetbrains.com/issue/KT-49682) 上提供對此功能的回饋。

## Kotlin/Native {id="kotlin-native"}

Kotlin 1.8.20 包含了對支援的 Kotlin/Native 目標的變更、與 Objective-C 的互通性改進，以及對 CocoaPods Gradle 外掛程式的增強等更新：

* [Kotlin/Native 目標更新](#update-for-kotlin-native-targets)
* [棄用舊版記憶體管理器](#deprecation-of-the-legacy-memory-manager)
* [支援帶有 @import 指示詞的 Objective-C 標頭檔](#support-for-objective-c-headers-with-import-directives)
* [Cocoapods Gradle 外掛程式支援僅連結模式](#support-for-the-link-only-mode-in-cocoapods-gradle-plugin)
* [在 UIKit 中將 Objective-C 分類擴充匯入為類別成員](#import-objective-c-extensions-as-class-members-in-uikit)
* [在編譯器中重新實作編譯器快取管理](#reimplementation-of-compiler-cache-management-in-the-compiler)
* [在 Cocoapods Gradle 外掛程式中棄用 `useLibraries()`](#deprecation-of-uselibraries-in-cocoapods-gradle-plugin)
  
### Kotlin/Native 目標更新 {id="update-for-kotlin-native-targets"}
  
Kotlin 團隊決定重新檢視 Kotlin/Native 支援的目標清單，將它們分為不同層級（tiers），並自 Kotlin 1.8.20 開始棄用其中的一部分。有關支援和棄用目標的完整清單，請參閱 [Kotlin/Native 目標支援](native-target-support.md)一節。

以下目標在 Kotlin 1.8.20 中已被棄用，並將在 1.9.20 中移除：

* `iosArm32`
* `watchosX86`
* `wasm32`
* `mingwX86`
* `linuxArm32Hfp`
* `linuxMips32`
* `linuxMipsel32`

至於其餘目標，現在根據目標在 Kotlin/Native 編譯器中的支援與測試完整程度分為三個支援層級。目標可以被移動到不同的層級。例如，我們未來將盡全力為 `iosArm64` 提供完整支援，因為它對 [Kotlin Multiplatform](https://kotlinlang.org/docs/multiplatform/get-started.html) 至關重要。

如果你是程式庫作者，這些目標層級可以幫助你決定在 CI 工具上測試哪些目標以及跳過哪些目標。Kotlin 團隊在開發官方 Kotlin 程式庫（例如 [kotlinx.coroutines](coroutines-guide.md)）時也將採用相同做法。

請查看我們的[部落格文章](https://blog.jetbrains.com/kotlin/2023/02/update-regarding-kotlin-native-targets/)，深入了解做出這些變更的原因。

### 棄用舊版記憶體管理器 {id="deprecation-of-the-legacy-memory-manager"}

自 1.8.20 起，舊版記憶體管理器已被棄用，並將在 1.9.20 中移除。[新記憶體管理器](native-memory-manager.md)已在 1.7.20 中預設啟用，並且持續獲得穩定性更新與效能改善。

如果你仍在使用舊版記憶體管理器，請從 `gradle.properties` 中移除 `kotlin.native.binary.memoryModel=strict` 選項，並遵循我們的[遷移指南](native-migration-guide.md)進行必要的變更。

新記憶體管理器不支援 `wasm32` 目標。該目標也[自此版本起被棄用](#update-for-kotlin-native-targets)，並將在 1.9.20 中移除。

### 支援帶有 @import 指示詞的 Objective-C 標頭檔 {id="support-for-objective-c-headers-with-import-directives"}

> 此功能處於[實驗性階段](components-stability.md#stability-levels-explained)。
> 它可能隨時被移除或變更。需要明確選擇加入（詳見下方說明）。請僅用於評估目的。
> 我們非常歡迎你在 [YouTrack](https://kotl.in/issue) 上提供相關回饋。
>
{style="warning"}

Kotlin/Native 現在可以匯入帶有 `@import` 指示詞的 Objective-C 標頭檔。此功能對於使用具有自動產生 Objective-C 標頭檔的 Swift 程式庫，或使用以 Swift 編寫的 CocoaPods 相依性類別非常有用。

先前，cinterop 工具無法剖析透過 `@import` 指示詞相依於 Objective-C 模組的標頭檔。原因是它缺少對 `-fmodules` 選項的支援。

自 Kotlin 1.8.20 起，你可以使用帶有 `@import` 的 Objective-C 標頭檔。為此，請在定義檔案中作為 `compilerOpts` 將 `-fmodules` 選項傳遞給編譯器。如果你使用 [CocoaPods 整合](https://kotlinlang.org/docs/multiplatform/multiplatform-cocoapods-overview.html)，請在 `pod()` 函式的設定區塊中指定 cinterop 選項，如下所示：

```kotlin
kotlin {
    ios()

    cocoapods {
        summary = "CocoaPods test library"
        homepage = "https://github.com/JetBrains/kotlin"

        ios.deploymentTarget = "13.5"

        pod("PodName") {
            extraOpts = listOf("-compiler-option", "-fmodules")
        }
    }
}
```

這是一項[備受期待的功能](https://youtrack.jetbrains.com/issue/KT-39120)，我們歡迎你在 [YouTrack](https://kotl.in/issue) 上提供相關回饋，幫助我們在未來的版本中將其設為預設設定。

### Cocoapods Gradle 外掛程式支援僅連結模式 {id="support-for-the-link-only-mode-in-cocoapods-gradle-plugin"}

在 Kotlin 1.8.20 中，你可以將帶有動態架構的 Pod 相依性僅用於連結，而無需產生 cinterop 繫結。當 cinterop 繫結已經產生時，這項功能會非常實用。

試想一個包含 2 個模組（一個程式庫和一個應用程式）的專案。該程式庫相依於某個 Pod，但不產生 framework，只產生 `.klib`。應用程式相依於該程式庫並產生動態 framework。
在這種情況下，你需要將此 framework 與該程式庫所相依的 Pod 進行連結，但你不需要 cinterop 繫結，因為它們已經為該程式庫產生過了。

若要啟用此功能，請在新增 Pod 相依性時使用 `linkOnly` 選項或建構器屬性：

```kotlin
cocoapods {
    summary = "CocoaPods test library"
    homepage = "https://github.com/JetBrains/kotlin"

    pod("Alamofire", linkOnly = true) {
        version = "5.7.0"
    }
}
```

> 如果你將此選項用於靜態架構，它將完全移除 Pod 相依性，因為 Pod 不用於靜態架構連結。
>
{style="note"}

### 在 UIKit 中將 Objective-C 分類擴充匯入為類別成員 {id="import-objective-c-extensions-as-class-members-in-uikit"}

自 Xcode 14.1 起，Objective-C 類別中的部分方法已移至分類（category）成員中。這導致產生了不同的 Kotlin API，並且這些方法被匯入為 Kotlin 擴充功能而非方法。

在透過 UIKit 覆寫方法時，你可能曾因此遇到問題。例如，在 Kotlin 中繼承 UIView 子類別時，變得無法覆寫 `drawRect()` 或 `layoutSubviews()` 方法。

自 1.8.20 起，與 NSView 和 UIView 類別宣告在相同標頭檔中的分類成員將會被匯入為這些類別的成員。這意味著從 NSView 和 UIView 繼承的方法可以像任何其他方法一樣輕鬆被覆寫。

如果一切順利，我們計劃預設為所有 Objective-C 類別啟用此行為。

### 在編譯器中重新實作編譯器快取管理 {id="reimplementation-of-compiler-cache-management-in-the-compiler"}

為了加速編譯器快取的演進，我們已將編譯器快取管理從 Kotlin Gradle 外掛程式移至 Kotlin/Native 編譯器中。這解除推進多項重大改進的障礙，包括編譯時間和編譯器快取彈性相關的優化。

如果你遇到問題並需要還原至舊行為，請使用 `kotlin.native.cacheOrchestration=gradle` Gradle 屬性。

我們非常歡迎你在 [YouTrack](https://kotl.in/issue) 上提供相關回饋。

### 在 Cocoapods Gradle 外掛程式中棄用 useLibraries() {id="deprecation-of-uselibraries-in-cocoapods-gradle-plugin"}

Kotlin 1.8.20 開始了在靜態程式庫 [CocoaPods 整合](https://kotlinlang.org/docs/multiplatform/multiplatform-cocoapods-overview.html)中使用的 `useLibraries()` 函式的棄用週期。

我們最初引入 `useLibraries()` 函式是為了允許相依於包含靜態程式庫的 Pod。隨著時間推移，這種情況已變得非常罕見。大多數 Pod 都是透過原始碼發布的，而 Objective-C framework 或 XCFramework 則是二進位發布的常見選擇。

由於此函式較少人使用，且它引發的問題使 Kotlin CocoaPods Gradle 外掛程式的開發變得複雜，因此我們決定將其棄用。

有關 framework 和 XCFramework 的更多資訊，請參閱[組建最終的原生二進位檔](https://kotlinlang.org/docs/multiplatform/multiplatform-build-native-binaries.html)。

## Kotlin Multiplatform {id="kotlin-multiplatform"}

Kotlin 1.8.20 致力於透過以下 Kotlin Multiplatform 更新來改善開發者體驗：

* [設定原始碼集階層的新方法](#new-approach-to-source-set-hierarchy)
* [Kotlin Multiplatform 預覽支援 Gradle 複合組建](#preview-of-gradle-composite-builds-support-in-kotlin-multiplatform)
* [改善 Xcode 中 Gradle 錯誤的輸出資訊](#improved-output-for-gradle-errors-in-xcode)

### 設定原始碼集階層的新方法 {id="new-approach-to-source-set-hierarchy"}

> 原始碼集階層的新方法處於[實驗性階段](components-stability.md#stability-levels-explained)。
> 未來的 Kotlin 版本中可能會在不事先通知的情況下進行變更。需要明確選擇加入（詳見下方說明）。
> 我們非常歡迎你在 [YouTrack](https://kotl.in/issue) 上提供相關回饋。
>
{style="warning"}

Kotlin 1.8.20 在多平台專案中提供了一種設定原始碼集階層的新方法 —— 預設目標階層（default target hierarchy）。新方法旨在取代如 `ios` 之類的目標快捷方式（target shortcuts），因為這些快捷方式存在其[設計缺陷](#why-replace-shortcuts)。

預設目標階層背後的概念很簡單：你明確宣告專案編譯所針對的所有目標，Kotlin Gradle 外掛程式便會根據指定的目標自動建立共用的原始碼集。

#### 設定你的專案 {id="set-up-your-project"}

請看以下簡單的多平台行動應用程式範例：

```kotlin
@OptIn(ExperimentalKotlinGradlePluginApi::class)
kotlin {
    // 啟用預設目標階層：
    targetHierarchy.default()

    android()
    iosArm64()
    iosSimulatorArm64()
}
```

你可以將預設目標階層視為所有可能目標及其共用原始碼集的範本。當你在程式碼中宣告最終目標 `android`、`iosArm64` 和 `iosSimulatorArm64` 時，Kotlin Gradle 外掛程式會從範本中尋找合適的共用原始碼集並為你建立它們。產生的階層結構如下所示：

![使用預設目標階層的範例](default-hierarchy-example.svg){thumbnail="true" width="350" thumbnail-same-file="true"}

綠色的原始碼集是實際建立並存在於專案中的，而來自預設範本的灰色原始碼集則會被忽略。如你所見，Kotlin Gradle 外掛程式並未建立 `watchos` 原始碼集，因為專案中沒有任何 watchOS 目標。

如果你新增了 watchOS 目標（例如 `watchosArm64`），則會建立 `watchos` 原始碼集，並且來自 `apple`、`native` 和 `common` 原始碼集的程式碼也會編譯到 `watchosArm64`。

你可以在[說明文件](https://kotlinlang.org/docs/multiplatform/multiplatform-hierarchy.html#default-hierarchy-template)中找到預設目標階層的完整架構配置。

> 在此範例中，`apple` 和 `native` 原始碼集僅編譯到 `iosArm64` 和 `iosSimulatorArm64` 目標。
> 因此，儘管它們名稱如此，它們仍可存取完整的 iOS API。
> 對於像 `native` 這樣的原始碼集來說，這可能有些反直覺，因為你可能會預期只有在所有原生目標上都可用的 API 才能在此原始碼集中存取。此行為未來可能會變更。
>
{style="note"}

#### 為什麼要取代快捷方式 {initial-collapse-state="collapsed" collapsible="true" id="why-replace-shortcuts"}

建立原始碼集階層可能冗長、容易出錯且對初學者不夠友善。我們先前的解決方案是引入如 `ios` 之類的快捷方式，為你建立階層的一部分。然而，使用快捷方式的事實證明它們存在重大設計缺陷：它們難以變更。

以 `ios` 快捷方式為例。它僅建立 `iosArm64` 和 `iosX64` 目標，這可能會令人困惑，並且在基於 M1 且還需要 `iosSimulatorArm64` 目標的主機上工作時可能會導致問題。然而，新增 `iosSimulatorArm64` 目標對使用者專案來說可能是極具破壞性的變更：

* `iosMain` 原始碼集中使用的所有相依性都必須支援 `iosSimulatorArm64` 目標；否則相依性解析將會失敗。
* 新增目標時，`iosMain` 中使用的某些原生 API 可能會消失（儘管在 `iosSimulatorArm64` 的情況下不太可能發生）。
* 在某些情況下，例如在基於 Intel 的 MacBook 上撰寫小型的個人業餘專案時，你甚至可能不需要此變更。

顯然，快捷方式並沒有解決設定階層結構的問題，這也是我們在某個階段停止新增新快捷方式的原因。

預設目標階層乍看之下可能與快捷方式類似，但它們有一個關鍵區別：**使用者必須明確指定目標集合**。該集合定義了你的專案如何編譯、發佈以及如何參與相依性解析。由於此集合是固定的，因此 Kotlin Gradle 外掛程式對預設設定的變更對生態系統造成的困擾應該會大幅減少，而且提供輔助工具進行遷移也會容易得多。

#### 如何啟用預設階層 {id="how-to-enable-the-default-hierarchy"}

這項新功能處於[實驗性階段](components-stability.md#stability-levels-explained)。對於 Kotlin Gradle 建置指令碼，你需要使用 `@OptIn(ExperimentalKotlinGradlePluginApi::class)` 選擇加入。

如需更多資訊，請參閱[階層式專案結構](https://kotlinlang.org/docs/multiplatform/multiplatform-hierarchy.html#default-hierarchy-template)。

#### 留下回饋 {id="leave-feedback"}

這是多平台專案的一項重大變更。我們非常期待收到你的[回饋](https://kotl.in/issue)，協助我們使其更加完善。

### Kotlin Multiplatform 預覽支援 Gradle 複合組建 {id="preview-of-gradle-composite-builds-support-in-kotlin-multiplatform"}

> 自 Kotlin Gradle 外掛程式 1.8.20 起，Gradle 組建已支援此功能。如需 IDE 支援，請使用 IntelliJ IDEA 2023.1 Beta 2 (231.8109.2) 或更新版本，以及搭配任何 Kotlin IDE 外掛程式的 Kotlin Gradle 外掛程式 1.8.20。
>
{style="note"}

自 1.8.20 起，Kotlin Multiplatform 開始支援 [Gradle 複合組建](https://docs.gradle.org/current/userguide/composite_builds.html)。複合組建允許你將個別專案的組建或同一專案的不同部分納入單一組建中。

由於某些技術挑戰，過去在 Kotlin Multiplatform 中使用 Gradle 複合組建僅獲得部分支援。Kotlin 1.8.20 包含了改善支援的預覽版，應可適用於更多種類的專案。若要試用，請將以下選項新增至 `gradle.properties`：

```none
kotlin.mpp.import.enableKgpDependencyResolution=true
```

此選項啟用了新匯入模式的預覽。除了支援複合組建外，它還在多平台專案中提供了更流暢的匯入體驗，因為我們納入了重大的錯誤修正與改進，使匯入更加穩定。

#### 已知問題 {id="known-issues"}

這仍是需要進一步穩定化的預覽版本，在此過程中你可能會遇到一些匯入問題。以下是我們計劃在 Kotlin 1.8.20 最終版本之前修復的一些已知問題：

* IntelliJ IDEA 2023.1 EAP 尚無可用的 Kotlin 1.8.20 外掛程式。儘管如此，你仍可將 Kotlin Gradle 外掛程式版本設定為 1.8.20，並在此 IDE 中試用複合組建。
* 如果你的專案包含具有指定 `rootProject.name` 的組建，複合組建可能會無法解析 Kotlin 元資料。如需因應措施和詳細資訊，請參閱此 [YouTrack 問題](https://youtrack.jetbrains.com/issue/KT-56536)。

我們鼓勵你進行試用並在 [YouTrack](https://kotl.in/issue) 上提交所有問題回報，協助我們在 Kotlin 1.9.0 中將其設為預設設定。

### 改善 Xcode 中 Gradle 錯誤的輸出資訊 {id="improved-output-for-gradle-errors-in-xcode"}

如果你在 Xcode 中組建多平台專案時遇到問題，可能會看到 "Command PhaseScriptExecution failed with a nonzero exit code" 錯誤。此訊息表示 Gradle 調用失敗，但在嘗試排查問題時並不是很有幫助。

自 Kotlin 1.8.20 起，Xcode 可以剖析來自 Kotlin/Native 編譯器的輸出。此外，如果 Gradle 組建失敗，你將會在 Xcode 中看到來自根本原因例外的附加錯誤訊息。在大多數情況下，這將有助於確定根本問題。

![改善 Xcode 中 Gradle 錯誤的輸出資訊](xcode-gradle-output.png){width=700}

新行為已針對 Xcode 整合的標準 Gradle 任務預設啟用，例如可將多平台專案中的 iOS 架構連接到 Xcode 中 iOS 應用程式的 `embedAndSignAppleFrameworkForXcode`。也可以透過 `kotlin.native.useXcodeMessageStyle` Gradle 屬性來啟用（或停用）。

## Kotlin/JavaScript {id="kotlin-javascript"}

Kotlin 1.8.20 變更了產生 TypeScript 定義的方式。它還包含一項旨在改善偵錯體驗的變更：

* [從 Gradle 外掛程式中移除 Dukat 整合](#removal-of-dukat-integration-from-gradle-plugin)
* [原始碼對應檔中的 Kotlin 變數和函式名稱](#kotlin-variable-and-function-names-in-source-maps)
* [選擇加入產生 TypeScript 定義檔案](#opt-in-for-generation-of-typescript-definition-files)

### 從 Gradle 外掛程式中移除 Dukat 整合 {id="removal-of-dukat-integration-from-gradle-plugin"}

在 Kotlin 1.8.20 中，我們已從 Kotlin/JavaScript Gradle 外掛程式中移除了[實驗性](components-stability.md#stability-levels-explained) Dukat 整合。Dukat 整合過去支援自動將 TypeScript 宣告檔案（`.d.ts`）轉換為 Kotlin 外部宣告。

你仍然可以改用我們的 [Dukat 工具](https://github.com/Kotlin/dukat)將 TypeScript 宣告檔案（`.d.ts`）轉換為 Kotlin 外部宣告。

> Dukat 工具處於[實驗性階段](components-stability.md#stability-levels-explained)。
> 它可能隨時被移除或變更。
>
{style="warning"}

### 原始碼對應檔中的 Kotlin 變數和函式名稱 {id="kotlin-variable-and-function-names-in-source-maps"}

為了協助進行偵錯，我們新增了將你在 Kotlin 程式碼中為變數和函式宣告的名稱加入到原始碼對應檔（source maps）中的功能。在 1.8.20 之前，這些名稱在原始碼對應檔中不可用，因此在偵錯工具中，你始終只能看到產生的 JavaScript 的變數和函式名稱。

你可以在 Gradle 檔案 `build.gradle.kts` 中使用 `sourceMapNamesPolicy`，或使用 `-source-map-names-policy` 編譯器選項來設定要新增的內容。下表列出了可能的設定：

| 設定                    | 說明                                                            | 範例輸出                          |
|-------------------------|-----------------------------------------------------------------|-----------------------------------|
| `simple-names`          | 新增變數名稱和簡單函式名稱。（預設）                            | `main`                            |
| `fully-qualified-names` | 新增變數名稱和完整限定的函式名稱。                              | `com.example.kjs.playground.main` |
| `no`                    | 不新增任何變數或函式名稱。                                      | 不適用                            |

請參閱下方在 `build.gradle.kts` 檔案中的範例設定：

```kotlin
tasks.withType<org.jetbrains.kotlin.gradle.tasks.Kotlin2JsCompile>().configureEach {
    compilercompileOptions.sourceMapNamesPolicy.set(org.jetbrains.kotlin.gradle.dsl.JsSourceMapNamesPolicy.SOURCE_MAP_NAMES_POLICY_FQ_NAMES) // 或 SOURCE_MAP_NAMES_POLICY_NO、SOURCE_MAP_NAMES_POLICY_SIMPLE_NAMES
}
```
{validate="false"}

類似於基於 Chromium 瀏覽器中提供的偵錯工具可以從你的原始碼對應檔中獲取原始 Kotlin 名稱，以提升堆疊追蹤的可讀性。祝偵錯愉快！

> 在原始碼對應檔中新增變數和函式名稱處於[實驗性階段](components-stability.md#stability-levels-explained)。
> 它可能隨時被移除或變更。
>
{style="warning"}

### 選擇加入產生 TypeScript 定義檔案 {id="opt-in-for-generation-of-typescript-definition-files"}

先前，如果你的專案產生可執行檔（`binaries.executable()`），Kotlin/JS IR 編譯器會收集標記有 `@JsExport` 的任何最上層宣告，並自動在 `.d.ts` 檔案中產生 TypeScript 定義。

由於這並非對每個專案都有用，我們在 Kotlin 1.8.20 中變更了此行為。如果你想要產生 TypeScript 定義，必須在 Gradle 建置檔案中明確進行設定。在 [`js` 區段](js-project-setup.md#execution-environments)的 `build.gradle.kts.file` 中新增 `generateTypeScriptDefinitions()`。例如：

```kotlin
kotlin {
    js {
        binaries.executable()
        browser {
        }
        generateTypeScriptDefinitions()
    }
}
```
{validate="false"}

> 產生 TypeScript 定義（`d.ts`）處於[實驗性階段](components-stability.md#stability-levels-explained)。它可能隨時被移除或變更。
>
{style="warning"}

## Gradle {id="gradle"}

Kotlin 1.8.20 完全相容於 Gradle 6.8 至 7.6，除了[多平台外掛程式中的某些特殊情況](https://youtrack.jetbrains.com/issue/KT-55751)之外。你也可以使用最高至最新發布版本的 Gradle，但如果這樣做，請記住你可能會遇到棄用警告，或者某些新的 Gradle 功能可能無法正常運作。

此版本帶來了以下變更：

* [全新的 Gradle 外掛程式版本對齊](#new-gradle-plugins-versions-alignment)
* [Gradle 中預設啟用新的 JVM 累加編譯](#new-jvm-incremental-compilation-by-default-in-gradle)
* [編譯任務輸出的精確備份](#precise-backup-of-compilation-tasks-outputs)
* [適用於所有 Gradle 版本的延遲建立 Kotlin/JVM 任務](#lazy-kotlin-jvm-tasks-creation-for-all-gradle-versions)
* [編譯任務 destinationDirectory 的非預設位置](#non-default-location-of-compile-tasks-destinationdirectory)
* [可選擇不向 HTTP 統計服務回報編譯器引數](#ability-to-opt-out-from-reporting-compiler-arguments-to-an-http-statistics-service)

### 全新的 Gradle 外掛程式版本對齊 {id="new-gradle-plugins-versions-alignment"}

Gradle 提供了一種方法，可確保必須一起運作的相依性始終[在版本上保持一致（對齊）](https://docs.gradle.org/current/userguide/dependency_version_alignment.html#aligning_versions_natively_with_gradle)。Kotlin 1.8.20 也採用了這種方法。它預設啟用，因此你無需變更或更新設定即可使用。此外，你不再需要依賴[此因應措施來解析 Kotlin Gradle 外掛程式的可傳遞相依性](whatsnew18.md#resolution-of-kotlin-gradle-plugins-transitive-dependencies)。

我們非常歡迎你在 [YouTrack](https://youtrack.jetbrains.com/issue/KT-54691) 上提供對此功能的回饋。

### Gradle 中預設啟用新的 JVM 累加編譯 {id="new-jvm-incremental-compilation-by-default-in-gradle"}

[自 Kotlin 1.7.0 起可用](whatsnew17.md#a-new-approach-to-incremental-compilation)的累加編譯新方法現在預設啟用。你不再需要在 `gradle.properties` 中指定 `kotlin.incremental.useClasspathSnapshot=true` 來啟用它。

我們非常歡迎你對此提供回饋。你可以在 YouTrack 中[提交問題](https://kotl.in/issue)。

### 編譯任務輸出的精確備份 {id="precise-backup-of-compilation-tasks-outputs"}

> 編譯任務輸出的精確備份處於[實驗性階段](components-stability.md#stability-levels-explained)。
> 若要使用它，請在 `gradle.properties` 中新增 `kotlin.compiler.preciseCompilationResultsBackup=true`。
> 我們非常歡迎你在 [YouTrack](https://kotl.in/issue/experimental-ic-optimizations) 上提供相關回饋。
>
{style="warning"}

自 Kotlin 1.8.20 起，你可以啟用精確備份，藉此只備份 Kotlin 在[累加編譯](gradle-compilation-and-caches.md#incremental-compilation)中重新編譯的那些類別。完整備份與精確備份都有助於在編譯錯誤後再次以累加方式執行組建。與完整備份相比，精確備份還可以節省組建時間。在大型專案中，或者如果有許多任務都在進行備份（特別是當專案位於速度較慢的 HDD 上時），完整備份可能會花費**顯著**的組建時間。

此最佳化處於實驗性階段。你可以透過在 `gradle.properties` 檔案中新增 `kotlin.compiler.preciseCompilationResultsBackup` Gradle 屬性來啟用它：

```none
kotlin.compiler.preciseCompilationResultsBackup=true
```

#### JetBrains 內部的精確備份使用範例 {initial-collapse-state="collapsed" collapsible="true" id="example-of-precise-backup-usage-in-jetbrains"}

在以下圖表中，你可以看到與完整備份相比使用精確備份的範例：

![完整備份與精確備份的比較](comparison-of-full-and-precise-backups.png){width=700}

第一張和第二張圖表顯示了 Kotlin 專案中的精確備份如何影響組建 Kotlin Gradle 外掛程式：

1. 在對許多模組都相依的模組進行微小的 [ABI](https://en.wikipedia.org/wiki/Application_binary_interface) 變更（新增一個公開方法）之後。
2. 在對沒有其他模組相依的模組進行微小的非 ABI 變更（新增一個私有函式）之後。

第三張圖表顯示了在 [Space](https://www.jetbrains.com/space/) 專案中，對許多模組都相依的 Kotlin/JS 模組進行微小的非 ABI 變更（新增一個私有函式）後，精確備份如何影響組建 Web 前端。

這些測量是在配備 Apple M1 Max CPU 的電腦上進行的；不同的電腦將產生略有不同的結果。影響效能的因素包括但不限於：

* [Kotlin 常駐程式（daemon）](gradle-compilation-and-caches.md#the-kotlin-daemon-and-how-to-use-it-with-gradle)和 [Gradle 常駐程式（daemon）](https://docs.gradle.org/current/userguide/gradle_daemon.html)的預熱程度。
* 磁碟的速度快慢。
* CPU 型號及其繁忙程度。
* 哪些模組受到變更影響，以及這些模組的大小。
* 變更是 ABI 變更還是非 ABI 變更。

#### 使用組建報告評估最佳化 {initial-collapse-state="collapsed" collapsible="true" id="evaluating-optimizations-with-build-reports"}

若要針對你的專案和場景評估該最佳化對你電腦的影響，可以使用 [Kotlin 組建報告](gradle-compilation-and-caches.md#build-reports)。
透過在 `gradle.properties` 檔案中新增以下屬性，啟用文字檔格式的報告：

```none
kotlin.build.report.output=file
```

以下是啟用精確備份前報告相關部分的範例：

```none
Task ':kotlin-gradle-plugin:compileCommonKotlin' finished in 0.59 s
<...>
Time metrics:
 Total Gradle task time: 0.59 s
 Task action before worker execution: 0.24 s
  Backup output: 0.22 s // 請注意這個數字 
<...>
```

以下是啟用精確備份後報告相關部分的範例：

```none
Task ':kotlin-gradle-plugin:compileCommonKotlin' finished in 0.46 s
<...>
Time metrics:
 Total Gradle task time: 0.46 s
 Task action before worker execution: 0.07 s
  Backup output: 0.05 s // 時間已縮短
 Run compilation in Gradle worker: 0.32 s
  Clear jar cache: 0.00 s
  Precise backup output: 0.00 s // 與精確備份相關
  Cleaning up the backup stash: 0.00 s // 與精確備份相關
<...>
```

### 適用於所有 Gradle 版本的延遲建立 Kotlin/JVM 任務 {id="lazy-kotlin-jvm-tasks-creation-for-all-gradle-versions"}

對於在 Gradle 7.3+ 上使用 `org.jetbrains.kotlin.gradle.jvm` 外掛程式的專案，Kotlin Gradle 外掛程式不再過早（eagerly）建立和設定 `compileKotlin` 任務。在較低的 Gradle 版本上，它只會註冊所有任務，而不會在試執行（dry run）時設定它們。現在使用 Gradle 7.3+ 時也採用了相同的行為。

### 編譯任務 destinationDirectory 的非預設位置 {id="non-default-location-of-compile-tasks-destinationdirectory"}

如果你執行了以下任一項操作，請使用一些額外程式碼更新建置指令碼：

* 覆寫 Kotlin/JVM `KotlinJvmCompile`/`KotlinCompile` 任務的 `destinationDirectory` 位置。
* 使用已棄用的 Kotlin/JS/Non-IR [變體](gradle-plugin-variants.md)並覆寫 `Kotlin2JsCompile` 任務的 `destinationDirectory`。

你需要在 JAR 檔案中明確將 `sourceSets.main.kotlin.classesDirectories` 新增至 `sourceSets.main.outputs`：

```groovy
tasks.jar(type: Jar) {
    from sourceSets.main.outputs
    from sourceSets.main.kotlin.classesDirectories
}
```

### 可選擇不向 HTTP 統計服務回報編譯器引數 {id="ability-to-opt-out-from-reporting-compiler-arguments-to-an-http-statistics-service"}

你現在可以控制 Kotlin Gradle 外掛程式是否應在 HTTP [組建報告](gradle-compilation-and-caches.md#build-reports)中包含編譯器引數。有時，你可能不需要外掛程式回報這些引數。如果專案包含許多模組，報告中的編譯器引數可能會非常龐大且沒有太大幫助。現在有一種方法可以停用它，進而節省記憶體。
在 `gradle.properties` 或 `local.properties` 中，使用 `kotlin.build.report.include_compiler_arguments=(true|false)` 屬性。

我們非常歡迎你在 [YouTrack](https://youtrack.jetbrains.com/issue/KT-55323/) 上提供對此功能的回饋。

## 標準函式庫 {id="standard-library"}

Kotlin 1.8.20 新增了多項新功能，包括一些對 Kotlin/Native 開發特別實用的功能：

* [支援 AutoCloseable 介面](#support-for-the-autocloseable-interface)
* [支援 Base64 編碼與解碼](#support-for-base64-encoding)
* [在 Kotlin/Native 中支援 @Volatile](#support-for-volatile-in-kotlin-native)
* [修正 Kotlin/Native 中使用正規表示式時堆疊溢位的錯誤](#bug-fix-for-stack-overflow-when-using-regex-in-kotlin-native)

### 支援 AutoCloseable 介面 {id="support-for-the-autocloseable-interface"}

> 新的 `AutoCloseable` 介面處於[實驗性階段](components-stability.md#stability-levels-explained)，若要使用它，你需要使用 `@OptIn(ExperimentalStdlibApi::class)` 或編譯器引數 `-opt-in=kotlin.ExperimentalStdlibApi` 進行選擇加入。
>

{style="warning"}

`AutoCloseable` 介面已加入至通用標準函式庫中，因此你可以跨所有程式庫使用同一個通用介面來關閉資源。在 Kotlin/JVM 中，`AutoCloseable` 介面是 [`java.lang.AutoCloseable`](https://docs.oracle.com/javase/8/docs/api/java/lang/AutoCloseable.html) 的別名。

此外，現在還包含擴充函式 `use()`，它會在選定的資源上執行給定的區塊函式，然後無論是否擲出例外狀況，都會正確將其關閉。

通用標準函式庫中沒有公開類別實作 `AutoCloseable` 介面。在以下範例中，我們定義了 `XMLWriter` 介面，並假設存在實作該介面的資源。例如，此資源可以是一個開啟檔案、寫入 XML 內容然後關閉檔案的類別。

```kotlin
interface XMLWriter : AutoCloseable {
    fun document(encoding: String, version: String, content: XMLWriter.() -> Unit)
    fun element(name: String, content: XMLWriter.() -> Unit)
    fun attribute(name: String, value: String)
    fun text(value: String)
}

fun writeBooksTo(writer: XMLWriter) {
    writer.use { xml ->
        xml.document(encoding = "UTF-8", version = "1.0") {
            element("bookstore") {
                element("book") {
                    attribute("category", "fiction")
                    element("title") { text("Harry Potter and the Prisoner of Azkaban") }
                    element("author") { text("J. K. Rowling") }
                    element("year") { text("1999") }
                    element("price") { text("29.99") }
                }
                element("book") {
                    attribute("category", "programming")
                    element("title") { text("Kotlin in Action") }
                    element("author") { text("Dmitry Jemerov") }
                    element("author") { text("Svetlana Isakova") }
                    element("year") { text("2017") }
                    element("price") { text("25.19") }
                }
            }
        }
    }
}
```
{validate="false"}

### 支援 Base64 編碼 {id="support-for-base64-encoding"}

> 新的編碼與解碼功能處於[實驗性階段](components-stability.md#stability-levels-explained)，若要使用它，你需要使用 `@OptIn(ExperimentalEncodingApi::class)` 或編譯器引數 `-opt-in=kotlin.io.encoding.ExperimentalEncodingApi` 進行選擇加入。
>
{style="warning"}

我們新增了對 Base64 編碼和解碼的支援。我們提供了 3 個類別執行個體，每個執行個體使用不同的編碼架構並表現出不同的行為。標準 [Base64 編碼架構](https://www.rfc-editor.org/rfc/rfc4648#section-4)請使用 `Base64.Default` 執行個體。

["URL 與檔案名稱安全"](https://www.rfc-editor.org/rfc/rfc4648#section-5) 編碼架構請使用 `Base64.UrlSafe` 執行個體。

[MIME](https://www.rfc-editor.org/rfc/rfc2045#section-6.8) 編碼架構請使用 `Base64.Mime` 執行個體。當你使用 `Base64.Mime` 執行個體時，所有編碼函式每 76 個字元就會插入一個行分隔符號。在解碼的情況下，任何非法字元都會被跳過，且不會擲出例外狀況。

> `Base64.Default` 執行個體是 `Base64` 類別的伴隨物件（companion object）。因此，你可以透過 `Base64.encode()` 和 `Base64.decode()` 呼叫其函式，而無需撰寫 `Base64.Default.encode()` 和 `Base64.Default.decode()`。
>
{style="tip"}

```kotlin
val foBytes = "fo".map { it.code.toByte() }.toByteArray()
Base64.Default.encode(foBytes) // "Zm8="
// 或者：
// Base64.encode(foBytes)

val foobarBytes = "foobar".map { it.code.toByte() }.toByteArray()
Base64.UrlSafe.encode(foobarBytes) // "Zm9vYmFy"

Base64.Default.decode("Zm8=") // foBytes
// 或者：
// Base64.decode("Zm8=")

Base64.UrlSafe.decode("Zm9vYmFy") // foobarBytes
```
{validate="false"}

你可以使用額外的函式將位元組編碼或解碼至現有緩衝區中，以及將編碼結果附加至提供的 `Appendable` 型別物件中。

在 Kotlin/JVM 中，我們還新增了擴充函式 `encodingWith()` 和 `decodingWith()`，使你能夠使用輸入和輸出資料流執行 Base64 編碼和解碼。

### 在 Kotlin/Native 中支援 @Volatile {id="support-for-volatile-in-kotlin-native"}

> Kotlin/Native 中的 `@Volatile` 處於[實驗性階段](components-stability.md#stability-levels-explained)。
> 它可能隨時被移除或變更。需要明確選擇加入（詳見下方說明）。
> 請僅用於評估目的。我們非常歡迎你在 [YouTrack](https://kotl.in/issue) 上提供相關回饋。
>
{style="warning"}

如果你使用 `@Volatile` 標註 `var` 屬性，則該支援欄位會被標記，以使對此欄位的任何讀取或寫入都是不可部分完成的（atomic），且寫入始終對其他執行緒可見。

在 1.8.20 之前，通用標準函式庫中提供了 [`kotlin.jvm.Volatile` 註解](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.jvm/-volatile/)。然而，此註解僅在 JVM 中有效。如果你在 Kotlin/Native 中使用它，它將會被忽略，進而可能導致錯誤。

在 1.8.20 中，我們引入了一個通用的註解 `kotlin.concurrent.Volatile`，你可以在 JVM 和 Kotlin/Native 中同時使用它。

#### 如何啟用 {id="how-to-enable"}

若要試用此功能，請使用 `@OptIn(ExperimentalStdlibApi)` 選擇加入，並啟用 `-language-version 1.9` 編譯器選項。在 Gradle 專案中，你可以透過在 `build.gradle(.kts)` 檔案中新增以下內容來達成：

<tabs group="build-script">
<tab title="Kotlin" group-key="kotlin">

```kotlin
tasks
    .withType<org.jetbrains.kotlin.gradle.tasks.KotlinCompilationTask<*>>()
    .configureEach {
        compilerOptions
            .languageVersion
            .set(
                org.jetbrains.kotlin.gradle.dsl.KotlinVersion.KOTLIN_1_9
            )
    }
```

</tab>
<tab title="Groovy" group-key="groovy">

```groovy
tasks
    .withType(org.jetbrains.kotlin.gradle.tasks.KotlinCompilationTask.class)
    .configureEach {
        compilerOptions.languageVersion =
            org.jetbrains.kotlin.gradle.dsl.KotlinVersion.KOTLIN_1_9
    }
```

</tab>
</tabs>

### 修正 Kotlin/Native 中使用正規表示式時堆疊溢位的錯誤 {id="bug-fix-for-stack-overflow-when-using-regex-in-kotlin-native"}

在先前版本的 Kotlin 中，如果你的正規表示式輸入包含大量字元，即使正規表示式模式非常簡單，也可能會發生當機。在 1.8.20 中，此問題已解決。
如需更多資訊，請參閱 [KT-46211](https://youtrack.jetbrains.com/issue/KT-46211)。

## 序列化更新 {id="serialization-updates"}

Kotlin 1.8.20 隨附[對 Kotlin K2 編譯器的 Alpha 支援](#prototype-serialization-compiler-plugin-for-kotlin-k2-compiler)，並[禁止透過伴隨物件進行隱式 serializer 自訂](#prohibit-implicit-serializer-customization-via-companion-object)。

### Kotlin K2 編譯器的原型序列化編譯器外掛程式 {id="prototype-serialization-compiler-plugin-for-kotlin-k2-compiler"}

> 對 K2 的序列化編譯器外掛程式支援處於 [Alpha](components-stability.md#stability-levels-explained) 階段。若要使用它，請[啟用 Kotlin K2 編譯器](#how-to-enable-the-kotlin-k2-compiler)。
>
{style="warning"}

自 1.8.20 起，序列化編譯器外掛程式可與 Kotlin K2 編譯器搭配使用。歡迎試用並[與我們分享你的回饋](#leave-your-feedback-on-the-new-k2-compiler)！

### 禁止透過伴隨物件進行隱式 serializer 自訂 {id="prohibit-implicit-serializer-customization-via-companion-object"}

目前，可以使用 `@Serializable` 註解將某個類別宣告為可序列化，同時在其伴隨物件上使用 `@Serializer` 註解宣告自訂的 serializer。

例如：

```kotlin
import kotlinx.serialization.*

@Serializable
class Foo(val a: Int) {
    @Serializer(Foo::class)
    companion object {
        // 自訂實作 KSerializer<Foo>
    }
}
```

在這種情況下，從 `@Serializable` 註解中無法清楚看出使用了哪一個 serializer。實際上，類別 `Foo` 具有自訂的 serializer。

為了防止此類混淆，在 Kotlin 1.8.20 中，我們在偵測到此情況時引入了編譯器警告。該警告包含解決此問題的可能遷移路徑。

如果你在程式碼中使用了此類結構，我們建議將其更新為如下所示：

```kotlin
import kotlinx.serialization.*

@Serializable(Foo.Companion::class)
class Foo(val a: Int) {
    // 無論是否使用 @Serializer(Foo::class) 均無影響
    companion object: KSerializer<Foo> {
        // 自訂實作 KSerializer<Foo>
    }
}
```

透過這種方法，可以清楚看出 `Foo` 類別使用了伴隨物件中宣告的自訂 serializer。如需更多資訊，請參閱我們的 [YouTrack 票證](https://youtrack.jetbrains.com/issue/KT-54441)。

> 在 Kotlin 2.0 中，我們計劃將編譯警告升級為編譯器錯誤。如果看到此警告，我們建議你盡早遷移程式碼。
>
{style="tip"}

## 說明文件更新 {id="documentation-updates"}

Kotlin 說明文件進行了一些值得注意的變更：

* [開始使用 Spring Boot 與 Kotlin](jvm-get-started-spring-boot.md) – 建立帶有資料庫的簡單應用程式，並深入了解 Spring Boot 與 Kotlin 的功能。
* [作用域函式（Scope functions）](scope-functions.md) – 了解如何使用標準函式庫中實用的作用域函式來簡化你的程式碼。
* [CocoaPods 整合](https://kotlinlang.org/docs/multiplatform/multiplatform-cocoapods-overview.html) – 設定與 CocoaPods 協同運作的環境。

## 安裝 Kotlin 1.8.20 {id="install-kotlin-1-8-20"}

### 檢查 IDE 版本 {id="check-the-ide-version"}

[IntelliJ IDEA](https://www.jetbrains.com/idea/download/) 2022.2 和 2022.3 會自動建議將 Kotlin 外掛程式更新至版本 1.8.20。IntelliJ IDEA 2023.1 則內建了 Kotlin 外掛程式 1.8.20。

Android Studio Flamingo (222) 和 Giraffe (223) 將在後續版本中支援 Kotlin 1.8.20。

全新的命令列編譯器可在 [GitHub 發佈頁面](https://github.com/JetBrains/kotlin/releases/tag/v1.8.20)下載。

### 設定 Gradle 設定 {id="configure-gradle-settings"}

為了能正確下載 Kotlin 構件與相依性，請更新你的 `settings.gradle(.kts)` 檔案以使用 Maven Central 存儲庫：

```kotlin
pluginManagement {
    repositories {
        mavenCentral()
        gradlePluginPortal()
    }
}
```

如果未指定存儲庫，Gradle 會使用已停用的 JCenter 存儲庫，這可能會導致 Kotlin 構件發生問題。