[//]: # (title: 函式庫作者的回溯相容性準則)

建立函式庫最常見的動機，是為了向更廣泛的社群公開功能。
這個社群可能是一個團隊、一間公司、特定產業，或是某個技術平台。
在任何情況下，回溯相容性都是一個重要的考量因素。
社群越龐大，回溯相容性就越重要，因為你越難掌握使用者是誰，以及他們在什麼樣的約束條件下工作。

回溯相容性並非單一概念，而是可以定義在二進位、原始碼和行為三個層級。
本節將提供有關這些類型的更多資訊。

請注意：

* 有可能在破壞二進位相容性的同時，並未破壞原始碼相容性，反之亦然。
* 保證原始碼相容性是理想的目標，但執行上極為困難。身為函式庫作者，你必須考慮函式庫使用者叫用或具現化某個函式或型別的所有可能方式。
原始碼相容性通常是一種期望，而非絕對的承諾。

本節其餘部分介紹了你可以採取的動作，以及可用來確保各種類型相容性的工具。

## 相容性類型 {initial-collapse-state="collapsed" collapsible="true" id="compatibility-types"}

**二進位相容性**表示新版本的函式庫可以直接替換先前已編譯的函式庫版本。
針對舊版本函式庫編譯的所有軟體，都應能繼續正常運作。

> 在 [Binary compatibility validator 的讀我檔案](https://github.com/Kotlin/binary-compatibility-validator?tab=readme-ov-file#what-makes-an-incompatible-change-to-the-public-binary-api) 或 [Evolving Java-based APIs](https://github.com/eclipse-platform/eclipse.platform/blob/master/docs/Evolving-Java-based-APIs-2.md) 文件中進一步了解二進位相容性。
>
{style="tip"}

**原始碼相容性**表示新版本的函式庫可以在不修改任何使用該函式庫的原始碼的情況下替換舊版本。但是，編譯這些用戶端程式碼所產生的輸出，可能不再相容於編譯函式庫所產生的輸出，因此用戶端程式碼必須針對新版本的函式庫重新建置以保證相容性。

**行為相容性**表示新版本的函式庫除了修復錯誤外，不會修改現有功能。其中涉及相同的功能特性，且它們具有相同的語意。

## 選擇相容的語言與 API 版本 {id="choose-compatible-language-and-api-versions"}

發布函式庫時，請同時考慮其編譯期和執行階段相容性：

* [語言版本](compiler-reference.md#language-version-version)決定了哪些 Kotlin 編譯器版本可以編譯直接使用你函式庫的程式碼。
* [API 版本](compiler-reference.md#api-version-version)決定了執行階段所需的最低 Kotlin 標準程式庫版本。
  
在大多數情況下，請使用相同的語言和 API 版本。

為你的函式庫設定較新的語言版本，需要你的取用端使用較新的 Kotlin 編譯器版本：

* 在 JVM 上，取用端可以使用從前一個語言版本開始的任何編譯器版本。例如，如果你的函式庫使用語言版本 2.2，取用端可以使用編譯器版本 2.1.x、2.2.x 或更高版本。
* 在其他平台上，取用端使用的編譯器版本必須與函式庫設定的語言版本相同或為任何更新版本。如果取用端無法立即升級編譯器，這項要求可能會推遲他們升級至你函式庫新版本的時間。

你的取用端還需要提供至少與函式庫設定之 API 版本一樣新的 Kotlin 標準程式庫版本。
當執行階段環境不受他們控制，且難以提供較新的標準程式庫版本（例如在 Gradle 或 IDE 外掛程式中）時，這可能會使升級變得更加困難。

請選擇最適合你函式庫的語言和 API 版本。較新的版本可讓你採用最新的 Kotlin 功能，而較舊的版本則有助於更多取用端使用你的函式庫。最佳選擇取決於函式庫的使用案例以及仰賴它的取用端數量。

## 使用 Binary compatibility validator {id="use-the-binary-compatibility-validator"}

JetBrains 提供了 [Binary compatibility validator](https://github.com/Kotlin/binary-compatibility-validator) 工具，可用於確保跨不同 API 版本的二進位相容性。

該工具以 Gradle 外掛程式的形式實作，並在你的組建中新增了兩個任務：

* `apiDump` 任務會建立一個人類可讀的 `.api` 檔案，用於描述你的 API。
* `apiCheck` 任務會將儲存的 API 描述與目前組建中編譯的類別進行比較。

標準 Gradle `check` 任務會在建置時叫用 `apiCheck` 任務。
當相容性遭到破壞時，建置將會失敗。此時，你應該手動執行 `apiDump` 任務，並比較新舊版本之間的差異。
如果你對變更感到滿意，可以更新位於 VCS 中的現有 `.api` 檔案。

此驗證器對多平台函式庫產生的 KLib 提供[實驗性的驗證支援](https://github.com/Kotlin/binary-compatibility-validator?tab=readme-ov-file#experimental-klib-abi-validation-support)。

### Kotlin Gradle 外掛程式中的二進位相容性驗證 {id="binary-compatibility-validation-in-the-kotlin-gradle-plugin"}

<primary-label ref="experimental-general"/>

從 2.2.0 版開始，Kotlin Gradle 外掛程式支援二進位相容性驗證。若要了解更多，請參閱 [Kotlin Gradle 外掛程式中的二進位相容性驗證](gradle-binary-compatibility-validation.md)。

## 明確指定傳回型別 {id="specify-return-types-explicitly"}

如同 [Kotlin 編碼慣例](coding-conventions.md#coding-conventions-for-libraries)中所討論的，你應始終在 API 中明確指定函式傳回型別和屬性型別。另請參閱[明確 API 模式](api-guidelines-simplicity.md#use-explicit-api-mode)一節。

請考慮以下範例，其中函式庫作者建立了 `JsonDeserializer`，為了方便起見，使用擴充函式將其與 `Int` 型別關聯：

```kotlin
class JsonDeserializer<T>(private val fromJson: (String) -> T) {
    fun deserialize(input: String): T {
        ...
    }
}

fun Int.defaultDeserializer() = JsonDeserializer { ... }
```

假設作者將此實作替換為 `JsonOrXmlDeserializer`：

```kotlin
class JsonOrXmlDeserializer<T>(
    private val fromJson: (String) -> T,
    private val fromXML: (String) -> T
) {
    fun deserialize(input: String): T {
        ...
    }
}

fun Int.defaultDeserializer() = JsonOrXmlDeserializer({ ... }, { ... })
```

現有功能將繼續運作，並增加了反序列化 XML 的能力。然而，這會破壞二進位相容性。

## 避免向現有 API 函式新增引數 {id="avoid-adding-arguments-to-existing-api-functions"}

向公用 API 新增非預設引數會破壞二進位和原始碼相容性，因為使用者在呼叫時必須提供比以前更多的資訊。
然而，即使新增[預設引數](functions.md#parameters-with-default-values)也可能會破壞相容性。

例如，假設你在 `lib.kt` 中有以下函式：

```kotlin
fun fib() = … // 回傳零
```

而在 `client.kt` 中有以下函式：

```kotlin
fun main() {
    println(fib()) // 印出零
}
```
在 JVM 上編譯這兩個檔案會產生輸出 `LibKt.class` 和 `ClientKt.class`。

假設你重新實作並編譯 `fib` 函式來表示費氏數列，使 `fib(3)` 回傳 2、`fib(4)` 回傳 3 等等。
你新增了一個參數，但給它一個預設值零以保留現有行為：

```kotlin
fun fib(input: Int = 0) = … // 回傳費氏數列成員
```

現在你需要重新編譯檔案 `lib.kt`。你可能預期 `client.kt` 檔案不需要重新編譯，且關聯的 class 檔案可以如下呼叫：

```shell
$ kotlin ClientKt.class
```

但如果你嘗試這樣做，會發生 `NoSuchMethodError`：

```text
Exception in thread "main" java.lang.NoSuchMethodError: 'int LibKt.fib()'
       at LibKt.main(fib.kt:2)
       at LibKt.main(fib.kt)
       …
```

這是因為在 Kotlin/JVM 編譯器產生的位元組碼中，方法的簽章發生了改變，從而破壞了二進位相容性。

然而，原始碼相容性得以保留。如果你重新編譯這兩個檔案，程式將如往常一樣運作。

### 使用多載以保留二進位相容性 {initial-collapse-state="collapsed" collapsible="true" id="use-overloads-to-preserve-binary-compatibility"}

向已發布的 API 新增選用參數時，可以使用 [`@IntroducedAt`](java-to-kotlin-interop.md#overloads-generation) 註解來保留二進位相容性。

將該註解加到每個新的選用參數上，並註明引入該參數的版本。例如：

```kotlin
fun fib(@IntroducedAt("1.1") input: Int = 0) = …
```

編譯器會利用此資訊產生相對應的隱藏多載。

為 JVM 撰寫 Kotlin 程式碼時，你也可以在具有預設引數的函式上使用 [`@JvmOverloads`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.jvm/-jvm-overloads/) 註解來產生多載。

> `@JvmOverloads` 註解並不會為 Kotlin 呼叫方保留二進位相容性。
> 變更已發布的 API 時，請改用 `@IntroducedAt` 註解或手動新增多載。
>
{style="warning"}

你也可以手動建立多載，而不是使用帶有預設引數的單一函式。
例如，如果你希望 `fib()` 函式接受 `Int` 參數，請建立一個獨立的多載：

```kotlin
fun fib() = … 
fun fib(input: Int) = …
```

## 避免擴大或縮小傳回型別 {id="avoid-widening-or-narrowing-return-types"}

演進 API 時，通常會想要擴大或縮小函式的傳回型別。
例如，在 API 的後續版本中，你可能希望將傳回型別從 `List` 改為 `Collection`，或從 `Collection` 改為 `List`。

你可能會想要將型別縮小為 `List`，以滿足使用者對索引支援的需求。
反之，你可能會想要將型別擴大為 `Collection`，因為你意識到正在處理的資料沒有固定的自然順序。

擴大傳回型別為何會破壞相容性是顯而易見的。例如，從 `List` 轉換為 `Collection` 會破壞所有使用索引的程式碼。

你可能會認為縮小傳回型別（例如從 `Collection` 到 `List`）可以保留相容性。
遺憾的是，雖然原始碼相容性得以保留，但二進位相容性卻被破壞了。

假設你在 `Library.kt` 檔案中有一個示範函式：

```kotlin
public fun demo(): Number = 3
```

以及在 `Client.kt` 中該函式的用戶端：

```kotlin
fun main() {
    println(demo()) // 印出 3
}
```

想像一下，你變更了 demo 的傳回型別且只重新編譯了 `Library.kt`：

```kotlin
fun demo(): Int = 3
```

當你重新執行用戶端時，會發生以下錯誤（在 JVM 上）：

```text
Exception in thread "main" java.lang.NoSuchMethodError: 'java.lang.Number Library.demo()'
        at ClientKt.main(call.kt:2)
        at ClientKt.main(call.kt)
        …
```

這是因為從 `main` 方法產生的位元組碼中包含以下指令：

```text
0: invokestatic  #12 // Method Library.demo:()Ljava/lang/Number;
```

JVM 正嘗試呼叫名為 demo 且傳回 `Number` 的 static 方法。
然而，由於此方法已不存在，因此你破壞了二進位相容性。

## 避免在 API 中使用資料類別 {id="avoid-using-data-classes-in-your-api"}

在一般開發中，資料類別的優勢在於為你自動產生的額外函式。
但是在 API 設計中，這個優勢反而變成了缺點。

例如，假設你在 API 中使用了以下資料類別：

```kotlin
data class User(
    val name: String,
    val email: String
)
```

稍後，你可能想要新增一個名為 `active` 的屬性：

```kotlin
data class User(
    val name: String,
    val email: String,
    val active: Boolean = true
)
```

這會在兩個方面破壞二進位相容性。首先，產生的建構函式將具有不同的簽章。
此外，產生的 `copy` 方法的簽章也會改變。

原本的簽章（在 Kotlin/JVM 上）為：

```text
public final User copy(java.lang.String, java.lang.String)
```

新增 `active` 屬性後，簽章變成：

```text
public final User copy(java.lang.String, java.lang.String, boolean)
```

與建構函式一樣，這會破壞二進位相容性。

透過手動撰寫次要建構函式並覆寫 `copy` 方法，可以解決這些問題。
但是，這樣做所需付出的努力抵消了使用資料類別帶來的便利性。

資料類別的另一個問題在於，變更建構函式引數的順序會影響產生的 `componentX` 方法，而這些方法用於解構。即使這不會破壞二進位相容性，變更順序也絕對會破壞行為相容性。

## 避免變更註解目標 {id="avoid-changing-annotation-targets"}

公開某個註解時，請避免在發布函式庫後變更其允許的目標。變更這些目標可能會影響使用者重新編譯現有程式碼時套用相同註解的方式。

例如，如果某個註解僅宣告了 `AnnotationTarget.FIELD`，則屬性上未限定目標的註解會套用至其支援欄位：

```kotlin
@Target(AnnotationTarget.FIELD)
annotation class Example

class User {
    @Example
    val name: String = ""
}
```

如果你稍後新增了 `AnnotationTarget.PROPERTY`，則相同的未限定註解會改為套用至屬性：

```kotlin
@Target(AnnotationTarget.PROPERTY, AnnotationTarget.FIELD)
annotation class Example

class User {
    @Example
    val name: String = ""
}
```

這是因為 [Kotlin 編譯器會優先選擇 `property` 目標，而不是 `field` 目標](annotations.md#defaults-when-no-use-site-targets-are-specified)。只有在 `property` 不適用時，才會使用 `field` 目標。

這可能會破壞需要將註解套用在特定產生元素上的工具和架構的相容性。
特別是，`property` 目標對 Java 是不可見的。
如果 Java 反射或 Java 註解處理器需要在支援欄位上尋找該註解，使用者就必須明確指定 `field` 使用點目標：

```kotlin
class User {
    @field:Example
    val name: String = ""
}
```

## 使用 PublishedApi 註解的考量事項 {id="considerations-for-using-the-publishedapi-annotation"}

Kotlin 允許行內函式作為函式庫 API 的一部分。對這些函式的呼叫將會內嵌到使用者撰寫的用戶端程式碼中。這可能會引發相容性問題，因此這些函式不允許呼叫非公用 API 的宣告。

如果你需要從已行內的公用函式中呼叫函式庫的內部 API，可以透過使用 [`@PublishedApi`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin/-published-api/) 進行標註來實現。
這使得該內部宣告實質上變為公用，因為對它的參照最終會出現在編譯後的用戶端程式碼中。
因此，對其進行變更時必須將其視為公用宣告，因為這些變更可能會影響二進位相容性。

## 務實地演進 API {id="evolve-apis-pragmatically"}

隨著時間推移，某些情況下你必須藉由移除或變更現有宣告來對函式庫的 API 進行重大變更（breaking changes）。
在本節中，我們將討論如何務實地處理此類情況。

當使用者升級到你函式庫的較新版本時，他們的專案原始碼中不應出現未解決的函式庫 API 參照。與其立即從函式庫的公用 API 中移除某些內容，你應該遵循棄用週期。透過這種方式，你可以給使用者足夠的時間遷移到替代方案。

在舊宣告上使用 [`@Deprecated`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin/-deprecated/) 註解來表明它正在被替換。此註解的參數提供了有關棄用的重要詳細資訊：

* `message` 應該解釋正在變更的內容以及原因。
* 應盡可能使用 `replaceWith` 參數來提供移轉至新 API 的自動移轉功能。
* 應使用棄用層級來逐步棄用 API。若要了解更多，請參閱 [Kotlin 文件的 Deprecated 頁面](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin/-deprecated/)。

一般而言，棄用應先產生警告，然後產生錯誤，最後隱藏該宣告。
這個過程應該橫跨數個次要版本進行，以給予使用者時間在其專案中進行所需的變更。
重大變更（例如移除 API）應僅在主要版本中發生。
函式庫可以採用不同的版本控制和棄用策略，但必須將其傳達給使用者以建立正確的預期。

你可以在 [Kotlin 演進原則文件](kotlin-evolution-principles.md#libraries)或 Leonid Startsev 在 KotlinConf 2023 上的演講 [無痛為用戶端演進 Kotlin API](https://www.youtube.com/watch?v=cCgXtpVPO-o&t=1468s) 中了解更多。

## 使用 RequiresOptIn 機制 {id="use-the-requiresoptin-mechanism"}

Kotlin 標準程式庫[提供了選擇加入 (opt-in) 機制](opt-in-requirements.md)，以要求使用者在存取你部分 API 之前給予明確同意。
此機制基於建立標記註解，而這些標記註解本身使用 [`@RequiresOptIn`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin/-requires-opt-in/) 進行標註。
你應該使用此機制來管理對原始碼和行為相容性的預期，特別是在為函式庫引入新 API 時。

如果你選擇使用此機制，我們建議遵循以下最佳實務：

* 使用選擇加入機制為 API 的不同部分提供不同的保證。例如，你可以將功能標記為 _Preview_、_Experimental_ 和 _Delicate_。每個類別都應在文件和 [KDoc 註解](kotlin-doc.md)中進行明確說明，並附帶適當的警告訊息。
* 如果你的函式庫使用了實驗性 API，請將[該註解傳播](opt-in-requirements.md#propagate-opt-in-requirements)給你的使用者。這可確保你的使用者知道你的相依項目仍在演進中。
* 避免使用選擇加入機制來棄用函式庫中已經存在的宣告。請改用 `@Deprecated`，如[務實地演進 API](#evolve-apis-pragmatically) 一節中所述。

## 後續步驟 {id="what-s-next"}

如果你尚未閱讀，建議參考以下頁面：

* 在[盡可能降低心智負擔](api-guidelines-minimizing-mental-complexity.md)頁面中探索最小化心智複雜度的策略。
* 如需有效編寫文件的廣泛概述，請參閱[具參考價值的資訊文件](api-guidelines-informative-documentation.md)。