[//]: # (title: Kotlin 2.4.x 相容性指南)

_[保持語言現代化](kotlin-evolution-principles.md)_與 _[舒適更新](kotlin-evolution-principles.md)_是 Kotlin 語言設計的基本原則。前者指出阻礙語言演進的結構應予以移除，後者則指出這種移除應事先充分溝通，以使程式碼遷移盡可能順暢。

雖然大部分的語言變更已透過其他管道（例如更新變更記錄或編譯器警告）公佈，但本文件將其彙整，為從 Kotlin 2.3 遷移至 Kotlin 2.4 提供完整的參考。本文件還包含與工具有關的變更資訊。

## 基本術語 {id="basic-terms"}

在本文件中，我們介紹了幾種相容性：

- _source_（原始碼）：原始碼不相容的變更會使原本能正常編譯（沒有錯誤或警告）的程式碼無法再編譯
- _binary_（二進位）：若兩個二進位產物相互替換不會導致載入或連結錯誤，則稱它們為二進位相容
- _behavioral_（行為）：若同一個程式在套用變更前後表現出不同的行為，則稱該變更為行為不相容

請注意，這些定義僅適用於純 Kotlin。從其他語言視角（例如 Java）來看的 Kotlin 程式碼相容性，不在本文件的討論範圍之內。

## 語言 {id="language"}

### 停止支援 `-language-version=1.9` 與 K1 編譯器 {id="drop-support-for-language-version-1-9-and-the-k1-compiler"}

> **問題**：[KT-80590](https://youtrack.jetbrains.com/issue/KT-80590)
>
> **組建**：Compiler
>
> **不相容變更類型**：source
>
> **簡短摘要**：從 Kotlin 2.4 開始，編譯器不再支援 [`-language-version=1.9`](compiler-reference.md#language-version-version)。因此，K1 編譯器也不再受到支援。
>
> **棄用週期**：
>
> - 2.2.0：使用版本為 1.9 的 `-language-version` 時回報警告
> - 2.4.0：將警告提升為錯誤

### 禁止 Java 型別使用彈性的明確可 null 型別引數 {id="prohibit-flexible-explicit-nullable-type-arguments-for-java-types"}

> **問題**：[KTLC-284](https://youtrack.jetbrains.com/issue/KTLC-284)
>
> **組建**：Core language
>
> **不相容變更類型**：source
>
> **簡短摘要**：先前從 Kotlin 呼叫 Java API 時，編譯器可能會將明確指定的可 null 型別引數視為彈性型別引數 (flexible type arguments)。Kotlin 2.4.0 不再對可 null 型別引數套用此行為，因此編譯器現在會針對可能破壞型別安全或在執行時期失敗的程式碼回報錯誤。
>
> **棄用週期**：
>
> - 2.2.0：針對被視為彈性型別的明確指定可 null 型別引數回報警告
> - 2.4.0：將警告提升為錯誤

### 禁止對絕對不相容的型別進行恆為 false 的 `is` 檢查 {id="prohibit-always-false-is-checks-for-definitely-incompatible-types"}

> **問題**：[KTLC-365](https://youtrack.jetbrains.com/issue/KTLC-365)
>
> **組建**：Core language
>
> **不相容變更類型**：source
>
> **簡短摘要**：編譯器現在會阻止毫無意義且恆為 false 的 `is` 檢查，因為檢查的型別絕對不相容。這使得該行為與涉及不相容型別的其他操作保持一致。
>
> **棄用週期**：
>
> - 2.0.0：針對檢查絕對不相容型別的 `is` 檢查回報警告
> - 2.4.0：將警告提升為錯誤

### 禁止在 inline 函式中暴露可見度較低的型別與宣告 {id="prohibit-exposing-types-and-declarations-with-lower-visibility-in-inline-functions"}

> **問題**：[KTLC-283](https://youtrack.jetbrains.com/issue/KTLC-283)
>
> **組建**：Core language
>
> **不相容變更類型**：source
>
> **簡短摘要**：編譯器現在會禁止 inline 函式暴露可見度低於 inline 函式本身的型別與宣告。
>
> **棄用週期**：
>
> - 2.3.0：針對在 inline 函式中暴露可見度較低的型別與宣告回報警告
> - 2.4.0：將警告提升為錯誤

### 變更註解的預設使用處目標選擇 {id="change-default-use-site-target-selection-for-annotations"}

> **問題**：[KTLC-391](https://youtrack.jetbrains.com/issue/KTLC-391)
>
> **組建**：Core language
>
> **不相容變更類型**：binary
>
> **簡短摘要**：Kotlin 2.4.0 更新了將註解傳播至參數、屬性與欄位的預設規則。這可能會影響重新編譯後的註解處理、反射與二進位元資料。當你未指定使用處目標 (use-site target) 時，編譯器現在會在適用的情況下使用 `param` 和 `property`，且僅在 `property` 不適用時才使用 `field`。
>
> 你可以明確指定使用處目標，例如使用 `@param:Annotation` 取代 `@Annotation`。若要在整個專案中使用先前的預設規則，請將 `-Xannotation-default-target=first-only` 新增至你的組建檔案中。
>  
> **棄用週期**：
>
> - 2.2.0：當新的預設規則變更所選的使用處目標時回報警告
> - 2.4.0：啟用新的預設規則

### 禁止對無法存取的型別進行隱式參照 {id="forbid-implicit-references-to-inaccessible-types"}

> **問題**：[KTLC-384](https://youtrack.jetbrains.com/issue/KTLC-384)
>
> **組建**：Core language
>
> **不相容變更類型**：source
>
> **簡短摘要**：使用隱式參照間接相依性中無法存取之型別的宣告，現在會導致錯誤。
> 
> 若要進行遷移，請對宣告該無法存取型別的模組新增明確相依性，或更新中介 API 以免其暴露該型別。
> 
> **棄用週期**：
>
> - 2.3.0：針對隱式參照無法存取的型別回報警告
> - 2.4.0：將警告提升為錯誤

### 強制執行 Jakarta 可 null 性註解 {id="enforce-jakarta-nullability-annotations"}

> **問題**：[KTLC-285](https://youtrack.jetbrains.com/issue/KTLC-285)
>
> **組建**：Core language
>
> **不相容變更類型**：source
>
> **簡短摘要**：對於使用 [`jakarta.annotation.Nullable`](https://jakarta.ee/specifications/annotations/2.1/apidocs/jakarta.annotation/jakarta/annotation/nullable) 或 [`jakarta.annotation.Nonnull`](https://jakarta.ee/specifications/annotations/2.1/apidocs/jakarta.annotation/jakarta/annotation/nonnull) 的 Java 宣告，編譯器現在會在 Kotlin 中強制套用其宣告的可 null 性。如果你將被這些註解標記為可 null 的 Java 宣告指派給非 null 的 Kotlin 型別，編譯器會回報錯誤。
>
> **棄用週期**：
>
> - 2.2.0：針對帶有 Jakarta 可 null 性註解的 Java 宣告中出現的可 null 性不相符回報警告
> - 2.4.0：將警告提升為錯誤

### 回報可呼叫參照限定詞中位置錯誤的型別引數 {id="report-misplaced-type-arguments-in-callable-reference-qualifiers"}

> **問題**：[KTLC-388](https://youtrack.jetbrains.com/issue/KTLC-388)
>
> **組建**：Core language
>
> **不相容變更類型**：source
>
> **簡短摘要**：編譯器現在會檢查可呼叫參照的左側，如果內部類別在限定詞的錯誤部分包含型別引數，則會回報錯誤。
> 
> 若要進行遷移，請更新參照，使每個型別引數都屬於宣告它的類別。例如，寫出完整的型別 `Outer<Int>.Inner<String>::toString`，而不是 `Inner<String, Int>::toString`。
>
> **棄用週期**：
>
> - 2.4.0：當可呼叫參照左側的型別引數屬於限定詞的其他部分時回報警告
> - 2.5.0：將警告提升為錯誤

### 針對帶有可 null 上界的具體化型別參數的類別常值回報錯誤 {id="report-errors-for-class-literals-from-reified-type-parameters-with-nullable-upper-bounds"}

> **問題**：[KTLC-370](https://youtrack.jetbrains.com/issue/KTLC-370)
>
> **組建**：Core language
>
> **不相容變更類型**：source
>
> **簡短摘要**：當你對型別來自帶有可 null 上界的具體化型別參數 (reified type parameter) 的運算式使用 `::class` 時，編譯器現在會回報錯誤。如果你在此類運算式上使用 `::class`，請先透過明確的 null 檢查或 `!!` 運算子使該值成為非 null。
>
> **棄用週期**：
>
> - 2.3.0：當在型別來自帶有可 null 上界的具體化型別參數的運算式上使用 `::class` 時回報警告
> - 2.4.0：將警告提升為錯誤

### 禁止在匿名物件中於宣告前進行初始化 {id="prohibit-initialization-before-declarations-in-anonymous-objects"}

> **問題**：[KTLC-290](https://youtrack.jetbrains.com/issue/KTLC-290)
>
> **組建**：Core language
>
> **不相容變更類型**：source
>
> **簡短摘要**：Kotlin 現在會在匿名物件的 `init` 區塊中於宣告屬性之前初始化該屬性時回報錯誤。
> 
> **棄用週期**：
>
> - 2.2.20：當匿名物件中的 `init` 區塊在屬性宣告之前初始化該屬性時回報警告
> - 2.4.0：將警告提升為錯誤

### 對非抽象 Java 密封類別的 `when` 運算式強制執行完整性檢查 {id="enforce-exhaustiveness-for-when-expressions-with-non-abstract-java-sealed-classes"}

> **問題**：[KTLC-366](https://youtrack.jetbrains.com/issue/KTLC-366)
>
> **組建**：Core language
>
> **不相容變更類型**：source
>
> **簡短摘要**：Kotlin 現在會更嚴格地檢查完整性，當你將 `when` 運算式與非抽象 Java 密封類別 (sealed class) 一起使用時，需要一個 `else` 分支或比對該密封類別本身的分支。先前，即使 Java 密封類別本身可以直接具現化，Kotlin 仍可能將此類 `when` 運算式視為完整的。
>
> **棄用週期**：
>
> - 2.3.0：針對非抽象 Java 密封類別的不完整 `when` 運算式回報警告
> - 2.4.0：將警告提升為錯誤

### 禁止在參數過多的 `getValue()` 與 `setValue()` 函式上使用 `operator` 修飾詞 {id="prohibit-operator-modifier-on-getvalue-and-setvalue-functions-with-too-many-parameters"}

> **問題**：[KTLC-289](https://youtrack.jetbrains.com/issue/KTLC-289)
>
> **組建**：Core language
>
> **不相容變更類型**：source
>
> **簡短摘要**：當你使用 `operator` 修飾詞標記 [`getValue()`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.properties/-read-only-property/get-value.html) 或 [`setValue()`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.properties/-read-write-property/set-value.html) 函式時，編譯器現在會檢查它們是否具備所需數量的數值參數。`getValue()` 函式必須恰好有兩個數值參數，而 `setValue()` 函式必須恰好有三個。若要進行遷移，請移除 `operator` 修飾詞或變更函式簽章。
>
> **棄用週期**：
>
> - 2.2.20：針對具有過多數值參數的 `operator` `getValue()` 與 `setValue()` 函式回報警告
> - 2.4.0：將警告提升為錯誤

### 禁止泛型呼叫中不一致的型別引數 {id="prohibit-inconsistent-type-arguments-in-generic-calls"}

> **問題**：[KTLC-373](https://youtrack.jetbrains.com/issue/KTLC-373)
>
> **組建**：Core language
>
> **不相容變更類型**：source
>
> **簡短摘要**：當你在泛型呼叫中指定型別引數時，如果一個型別引數違反了相依於另一個型別引數的上界約束，編譯器現在會回報錯誤。若型別參數彼此相依，請使用符合這些約束的型別引數，例如使用 `Container<Alpha, AlphaKey>()` 代替 `Container<Alpha, BetaKey>()`。
>
> **棄用週期**：
>
> - 2.3.0：當泛型呼叫中的明確型別引數違反型別參數之間的上界約束時回報警告
> - 2.4.0：將警告提升為錯誤

### 棄用對 `javaClass` 屬性的參照 {id="deprecate-references-to-the-javaclass-property"}

> **問題**：[KTLC-375](https://youtrack.jetbrains.com/issue/KTLC-375)
>
> **組建**：Kotlin/JVM
>
> **不相容變更類型**：source
>
> **簡短摘要**：Kotlin 2.4.0 棄用了對 [`javaClass`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.jvm/java-class.html) 屬性的屬性參照，以減少與 `::class.java` 的混淆。請使用 `.javaClass` 取得物件的執行時期 Java 類別，或使用 `::class.java` 取得 Java 類別參照。
>
> **棄用週期**：
>
> - 2.4.0：針對 `javaClass` 屬性的屬性參照回報警告

### 針對需要選擇加入的隱式列舉建構函式呼叫回報錯誤 {id="report-errors-for-implicit-enum-constructor-calls-that-require-opt-in"}

> **問題**：[KTLC-359](https://youtrack.jetbrains.com/issue/KTLC-359)
>
> **組建**：Core language
>
> **不相容變更類型**：source
>
> **簡短摘要**：Kotlin 現在會在列舉成員隱式呼叫需要選擇加入 (opt-in) 的列舉主建構函式時回報錯誤。若要進行遷移，請在列舉類別或每個呼叫該建構函式的列舉成員上新增 `@OptIn`。
>
> **棄用週期**：
>
> - 2.2.20：當列舉成員隱式呼叫需要選擇加入的列舉主建構函式時回報警告
> - 2.4.0：將警告提升為錯誤

### 禁止在列舉成員上使用 `inline` 修飾詞 {id="forbid-inline-modifier-on-enum-entries"}

> **問題**：[KTLC-361](https://youtrack.jetbrains.com/issue/KTLC-361)
>
> **組建**：Core language
>
> **不相容變更類型**：source
>
> **簡短摘要**：Kotlin 現在會在你在列舉成員上使用 `inline` 修飾詞時回報錯誤。
>
> **棄用週期**：
>
> - 2.3.0：當在列舉成員上使用 `inline` 修飾詞時回報警告
> - 2.4.0：將警告提升為錯誤

### 禁止在註解呼叫與參數預設值之外使用陣列常值 {id="prohibit-array-literals-outside-annotation-calls-and-parameter-defaults"}

> **問題**：[KTLC-369](https://youtrack.jetbrains.com/issue/KTLC-369)
>
> **組建**：Core language
>
> **不相容變更類型**：source
>
> **簡短摘要**：在註解呼叫以及註解參數的預設值之外使用陣列常值，現在會導致錯誤。若要進行遷移，請使用 `arrayOf(...)`，例如使用 `Roles(arrayOf("admin", "user"))` 取代 `Roles(["admin", "user"])`。
> 
> **棄用週期**：
>
> - 2.3.0：針對在註解呼叫與註解參數預設值之外使用的陣列常值回報警告
> - 2.4.0：將警告提升為錯誤

### 在 CLI 編譯器模式中禁止使用 `_root_ide_package_` {id="prohibit-root-ide-package-in-cli-compiler-mode"}

> **問題**：[KTLC-378](https://youtrack.jetbrains.com/issue/KTLC-378)
>
> **組建**：Compiler
>
> **不相容變更類型**：source
>
> **簡短摘要**：在 CLI 編譯器模式中使用僅限 IDE 的 `_root_ide_package_` 限定詞現在會導致錯誤。
>
> **棄用週期**：
>
> - 2.3.20：針對在 CLI 編譯器模式中出現的 `_root_ide_package_` 參照回報警告
> - 2.4.0：將警告提升為錯誤

### 更正帶有 vararg 轉換的函式參照相等性 {id="correct-equality-for-function-references-with-vararg-conversions"}

> **問題**：[KTLC-385](https://youtrack.jetbrains.com/issue/KTLC-385)
>
> **組建**：Kotlin/JVM
>
> **不相容變更類型**：behavioral
>
> **簡短摘要**：Kotlin/JVM 現在將具有不同轉換的函式參照視為不相等。先前，當同一個函式參照也使用另一種轉換時，Kotlin/JVM 在相等性檢查中會忽略 vararg 轉換，因此即使只有一側使用了 vararg 轉換，`getDefault(::foo) == getDefaultAndVararg(::foo)` 仍可能傳回 `true`。
>
> **棄用週期**：
>
> - 2.4.0：導入新行為

### 強制伴隨物件的存取需進行選擇加入 {id="enforce-opt-in-for-companion-object-access"}

> **問題**：[KTLC-386](https://youtrack.jetbrains.com/issue/KTLC-386)
>
> **組建**：Core language
>
> **不相容變更類型**：source
>
> **簡短摘要**：Kotlin 現在會在類別名稱參照解析為需要選擇加入 (opt-in) 的伴隨物件時回報選擇加入錯誤。例如，如果 `C` 解析為標記有 opt-in 註解的伴隨物件，則 `val p = C` 需要選擇加入。
>
> **棄用週期**：
>
> - 2.3.20：當存取伴隨物件需要選擇加入時回報警告
> - 2.4.0：針對 `ERROR` 級別的選擇加入需求將警告提升為錯誤

### 回報來自帶有巢狀泛型引數之超型別的型別不符 {id="report-type-mismatches-from-supertypes-with-nested-generic-arguments"}

> **問題**：[KTLC-372](https://youtrack.jetbrains.com/issue/KTLC-372)
>
> **組建**：Core language
>
> **不相容變更類型**：source
>
> **簡短摘要**：當編譯器偵測到涉及帶有巢狀泛型引數之超型別的型別不符時，Kotlin 現在會回報錯誤。先前編譯器可能會遺漏此不符，從而在後續發生 `ClassCastException` 失敗。若要進行遷移，請使用與接收者泛型型別相符的型別引數，或移除明確的型別引數讓編譯器能自動推論。
>
> **棄用週期**：
>
> - 2.4.0：針對涉及帶有巢狀泛型引數之超型別的型別不符回報錯誤

### 禁止包含無法存取之宣告的推論型別 {id="prohibit-inferred-types-with-inaccessible-declarations"}

> **問題**：[KTLC-363](https://youtrack.jetbrains.com/issue/KTLC-363)
>
> **組建**：Core language
>
> **不相容變更類型**：source
>
> **簡短摘要**：使用包含在目前作用域中無法存取之宣告的推論型別，現在會導致錯誤。
>
> **棄用週期**：
>
> - 2.3.0：當推論型別包含在目前作用域中無法存取的宣告時回報警告
> - 2.4.0：將警告提升為錯誤

## 標準程式庫 {id="standard-library"}

### 棄用 `kotlin.io.readLine()` 函式 {id="deprecate-kotlin-io-readline-function"}

> **問題**：[KTLC-394](https://youtrack.jetbrains.com/issue/KTLC-394)
>
> **組建**：kotlin-stdlib
>
> **不相容變更類型**：source
>
> **簡短摘要**：[`kotlin.io.readLine()`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.io/read-line.html) 函式已被棄用。請使用 [`readln()`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.io/readln.html) 函式取代 `readLine()!!`，並使用 [`readlnOrNull()`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.io/readln-or-null.html) 函式取代 `readLine()`。
>
> **棄用週期**：
>
> - 2.4.0：使用 `kotlin.io.readLine()` 時回報警告

### 棄用 `AbstractCoroutineContextKey` 及相關 API {id="deprecate-abstractcoroutinecontextkey-and-related-apis"}

> **問題**：[KT-84970](https://youtrack.jetbrains.com/issue/KT-84970)
>
> **組建**：kotlin-stdlib
>
> **不相容變更類型**：source
>
> **簡短摘要**：[`AbstractCoroutineContextKey`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.coroutines/-abstract-coroutine-context-key/) 類別及其相關 API 自 Kotlin 1.3 起處於實驗階段，並已被證實容易出錯。因此，該類別以及相關的 [`getPolymorphicElement()`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.coroutines/get-polymorphic-element.html) 與 [`minusPolymorphicKey()`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.coroutines/minus-polymorphic-key.html) 函式已被棄用。
>
> **棄用週期**：
>
> - 2.4.0：使用已棄用的 API 時回報警告

### 變更 `Random.nextDouble()` 針對無限邊界的合約 {id="change-random-nextdouble-contract-for-infinite-bounds"}

> **問題**：[KT-84368](https://youtrack.jetbrains.com/issue/KT-84368)
>
> **組建**：kotlin-stdlib
>
> **不相容變更類型**：behavioral
>
> **簡短摘要**：[`Random.nextDouble(until)`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.random/-random/next-double.html) 文件中記載的合約現在要求 `until` 邊界必須為有限值。請改用有限邊界。
>
> **棄用週期**：
>
> - 2.4.0：啟用新行為

## 工具 {id="tools"}

### 棄用舊版 Kotlin/JS 編譯器型別選擇 API {id="deprecate-legacy-kotlin-js-compiler-type-selection-apis"}

> **問題**：[KT-64275](https://youtrack.jetbrains.com/issue/KT-64275)、[KT-84753](https://youtrack.jetbrains.com/issue/KT-84753)
>
> **組建**：Gradle
>
> **不相容變更類型**：source
>
> **簡短摘要**：Kotlin 2.4.0 穩除了與選擇舊版 Kotlin/JS 編譯器型別相關的已棄用 Gradle API。
> 
> 此外，`KotlinJsCompilerType` 列舉以及帶有編譯器型別參數的 `KotlinProjectExtension.js()` 多載已被棄用。若要進行遷移，請從 `js()` 目標宣告中移除編譯器型別引數，改用 `js {}` 區塊。
>
> **棄用週期**：
>
> - 1.8.0：棄用舊版 Kotlin/JS 編譯器型別常數
> - 2.4.0：移除已棄用的舊版編譯器型別 API，並在使用 `KotlinJsCompilerType` 或帶有編譯器型別參數的 `KotlinProjectExtension.js()` 多載時回報警告

### 棄用 Kotlin Android 擴充套件中的 `sourceSets` {id="deprecate-sourcesets-in-the-kotlin-android-extension"}

> **問題**：[KT-74451](https://youtrack.jetbrains.com/issue/KT-74451)、[KT-88380](https://youtrack.jetbrains.com/issue/KT-88380)
>
> **組建**：Gradle
>
> **不相容變更類型**：source
>
> **簡短摘要**：`KotlinAndroidExtension` 介面與 `KotlinAndroidProjectExtension` 類別中的 `sourceSets` 屬性已被棄用。若要進行遷移，請改為透過 Android Gradle 外掛程式的 `android { sourceSets { ... } }` 區塊設定原始碼集。`KotlinAndroidProjectExtension` 中的 `sourceSets {}` 函式也已被棄用並標註為 `ERROR` 級別。若要進行遷移，請使用 [Android Gradle 外掛程式中的內建 Kotlin 支援](https://developer.android.com/build/migrate-to-built-in-kotlin)。
>
> **棄用週期**：
>
> - 2.4.0：從 `KotlinAndroidProjectExtension` 存取 `sourceSets` 時回報警告
> - 2.5.0：將警告提升為錯誤

### 移除 Kotlin/Native Apple 框架的可取用組態 {id="remove-consumable-configurations-for-kotlin-native-apple-frameworks"}

> **問題**：[KT-74503](https://youtrack.jetbrains.com/issue/KT-74503)、[KT-82230](https://youtrack.jetbrains.com/issue/KT-82230)
>
> **組建**：Gradle
>
> **不相容變更類型**：source
>
> **簡短摘要**：Kotlin 2.4.0 移除了將 Kotlin/Native Apple 框架暴露為傳出構件的已產生可取用 Gradle 組態 (consumable Gradle configurations)。
>
> **棄用週期**：
>
> - 2.4.0：移除 Kotlin/Native Apple 框架的可取用組態

### 從 Kotlin Gradle 外掛程式中移除已棄用的任務、編譯與 DSL API {id="remove-deprecated-task-compilation-and-dsl-apis-from-the-kotlin-gradle-plugin"}

> **問題**：[KT-85509](https://youtrack.jetbrains.com/issue/KT-85509)
>
> **組建**：Gradle
>
> **不相容變更類型**：source
>
> **簡短摘要**：Kotlin 2.4.0 移除了以下已棄用的 Kotlin Gradle 外掛程式 API：
>
> 編譯任務設定 API：
>   * `KotlinJvmCompile.parentKotlinOptions`
>   * `KotlinJvmCompile.moduleName`
>   * `KotlinJvmFactory.createKotlinJvmOptions()`
>   * 來自 `KotlinCompile` 與 `Kotlin2JsCompile` 任務的 `BaseKotlinCompile.moduleName`
> 
> Kotlin Multiplatform 階層與目標 API：
>   * `DeprecatedKotlinTargetHierarchyDsl`
>   * `KotlinMultiplatformExtension.targetHierarchy`
>   * `KotlinTargetComponent.sourcesArtifacts`
>   * `KotlinTarget.sourceSets`
>   * `KotlinHierarchyBuilder.withoutCompilations()`
>   * `KotlinHierarchyBuilder.filterCompilations()`
>   * `KotlinHierarchyBuilder.withWasm()`
>   * `KotlinCompilation.defaultSourceSetName`
> 
> Kotlin 編譯任務 API：
>   * `KotlinCompilation.compileKotlinTaskProvider`
>   * `KotlinCompilation.compileKotlinTask`
>
> Kotlin 相依性處理常式 API：
>   * `KotlinDependencyHandler.enforcedPlatform()`
>   * `KotlinDependencyHandler.platform()`
> 其他已棄用的任務與擴充套件 API：
>   * `KaptExtension.processors`
>   * `KotlinTest.excludes`
>   * `KotlinTest.fileResolver`
>   * `KotlinTest.execHandleFactory`
>   * `IncrementalSyncTask.destinationDir`
>
> 若要進行遷移，請移除這些 API 的使用，並改用棄用診斷所建議的替代方案。
>
> **棄用週期**：
>
> - 2.4.0：移除已棄用的 API

### 棄用明確的縮減類別路徑快照組態 {id="deprecate-explicit-shrunk-classpath-snapshot-configuration"}

> **問題**：[KT-75837](https://youtrack.jetbrains.com/issue/KT-75837)、[KT-83937](https://youtrack.jetbrains.com/issue/KT-83937)
>
> **組建**：Build tools API 
>
> **不相容變更類型**：source、behavioral
>
> **簡短摘要**：`JvmSnapshotBasedIncrementalCompilationConfiguration` 中的 `shrunkClasspathSnapshot` 組態參數已被棄用。縮減的類別路徑快照 (shrunk classpath snapshot) 是內部的增量編譯快取，因此編譯器現在會在增量編譯器中介資料 `workingDirectory` 下自動建立並管理它。若要進行遷移，請改用自動管理的快照檔案，不要向 `shrunkClasspathSnapshot` 屬性傳遞值，請使用不接受 `shrunkClasspathSnapshot` 的 `snapshotBasedIcConfigurationBuilder()` 或 `.snapshotBasedIcConfiguration()` 多載。
>
> **棄用週期**：
>
> - 2.4.0：使用 `shrunkClasspathSnapshot` 時回報警告
> - 2.5.0：將警告提升為錯誤；提供或存取 `shrunkClasspathSnapshot` 的程式碼將無法再編譯

### 移除冗餘的 ABI 驗證 Gradle DSL 元素 {id="remove-redundant-abi-validation-gradle-dsl-elements"}

> **問題**：[KT-80685](https://youtrack.jetbrains.com/issue/KT-80685)
>
> **組建**：Gradle
>
> **不相容變更類型**：source
>
> **簡短摘要**：Kotlin 2.4.0 簡化了 [ABI 驗證](gradle-binary-compatibility-validation.md) Gradle DSL 並移除了冗餘的設定項目。若要進行遷移，請直接在 `abiValidation {}` 中設定報告設定，而不是在 `abiValidation { legacyDump { ... } }` 中設定；移除 `abiValidation { klib { enabled = ... } }`，並使用 `keepLocallyUnsupportedTargets` 取代 `klib.keepUnsupportedTargets`。
>
> **棄用週期**：
>
> - 2.4.0：移除冗餘的 ABI 驗證 DSL 元素

### 棄用已過時的 Compose 編譯器 Gradle 外掛程式選項 {id="deprecate-obsolete-compose-compiler-gradle-plugin-options"}

> **問題**：[KT-85343](https://youtrack.jetbrains.com/issue/KT-85343)、[KT-85345](https://youtrack.jetbrains.com/issue/KT-85345)
>
> **組建**：Gradle
>
> **不相容變更類型**：source、binary
>
> **簡短摘要**：在 Kotlin 2.4.0 中，使用下列已棄用的 Compose 編譯器 Gradle 外掛程式選項現在會回報錯誤：
>
> * `generateFunctionKeyMetaClasses`
> * `enableIntrinsicRemember`
> * `enableNonSkippingGroupOptimization`
> * `enableStrongSkippingMode`
> * `stabilityConfigurationFile`
> * `ComposeFeatureFlag.StrongSkipping`
> * `ComposeFeatureFlag.IntrinsicRemember`
>
> 請使用 `featureFlags` 取代已棄用的功能選項，並使用 `stabilityConfigurationFiles` 取代 `stabilityConfigurationFile`。請移除 `ComposeFeatureFlag.StrongSkipping` 與 `ComposeFeatureFlag.IntrinsicRemember` 選項，因為這些功能現在已預設啟用。
>
> **棄用週期**：
>
> - 2.0.20：針對 `enableIntrinsicRemember`、`enableNonSkippingGroupOptimization` 與 `enableStrongSkippingMode` 回報警告
> - 2.1.0：針對 `stabilityConfigurationFile` 回報警告
> - 2.4.0：將警告提升為錯誤
> - 2.5.0：移除 `ComposeFeatureFlag.StrongSkipping` 與 `ComposeFeatureFlag.IntrinsicRemember` 選項

### 棄用 `ComposeFeatureFlag.OptimizeNonSkippingGroups` 與 `ComposeFeatureFlag.PausableComposition` 選項 {id="deprecate-the-composefeatureflag-optimizenonskippinggroups-and-composefeatureflag-pausablecomposition-options"}

> **問題**：[KT-85343](https://youtrack.jetbrains.com/issue/KT-85343)、[KT-85345](https://youtrack.jetbrains.com/issue/KT-85345)
>
> **組建**：Gradle
>
> **不相容變更類型**：source、binary
>
> **簡短摘要**：Compose 編譯器 Gradle 外掛程式的 `ComposeFeatureFlag.OptimizeNonSkippingGroups` 與 `ComposeFeatureFlag.PausableComposition` 選項已被棄用，因為這些功能已預設啟用。請從你的組態中將其移除。
>
> **棄用週期**：
>
> - 2.4.0：使用 `ComposeFeatureFlag.OptimizeNonSkippingGroups` 與 `ComposeFeatureFlag.PausableComposition` 時回報警告
> - 2.5.0：將警告提升為錯誤

### 針對過時的 Kotlin/Native Gradle 任務 API 回報錯誤 {id="report-errors-for-obsolete-kotlin-native-gradle-task-apis"}

> **問題**：[KT-85510](https://youtrack.jetbrains.com/issue/KT-85510)、[KT-88813](https://youtrack.jetbrains.com/issue/KT-88813)
>
> **組建**：Gradle
>
> **不相容變更類型**：source、binary
>
> **簡短摘要**：使用下列已棄用的 Kotlin/Native Gradle 任務 API 現在會回報錯誤：
>
> `AbstractKotlinNativeCompile` 屬性：
>
> * `additionalCompilerOptions`
> * `languageSettings`
> * `progressiveMode`
>
> `KotlinNativeCompile` 屬性：
>
> * `moduleName`
> * `konanDataDir`
> * `konanHome`
> * `languageVersion`
> * `apiVersion`
> * `enabledLanguageFeatures`
> * `optInAnnotationsInUse`
> * `additionalCompilerOptions`
>
> `CInteropProcess` 屬性：
>
> * `outputFile`
> * `konanDataDir`
> * `konanHome`
> * `defFile`
>
> `KotlinNativeLink` 屬性：
>
> * `languageSettings`
> * `additionalCompilerOptions`
> * `konanDataDir`
> * `konanHome`
>
> 此外，`KotlinNativeLink.compilation` 屬性已被移除。
>
> **棄用週期**：
>
> - 2.4.0：針對已棄用的 Kotlin/Native Gradle 任務 API 回報錯誤，移除 `KotlinNativeLink.compilation` 屬性
> - 2.5.0：移除已棄用的 Kotlin/Native Gradle 任務 API，或依照所提供的 `ReplaceWith` 建議進行調整

### 針對編譯器引數值的大小寫不符回報警告 {id="report-warnings-for-case-mismatches-in-compiler-argument-values"}

> **問題**：[KT-86059](https://youtrack.jetbrains.com/issue/KT-86059)
>
> **組建**：Build tools API
>
> **不相容變更類型**：source
>
> **簡短摘要**：接受固定值集合的編譯器引數先前在處理字母大小寫時表現不一致：部分引數接受任意大小寫，而其他引數則要求完全相符。[建置工具 API](build-tools-api.md) 現在對這些值接受任意大小寫，但會回報警告，例如 `Case mismatch for -module-kind: expected 'commonjs', got 'CommonJS'`。若要進行遷移，請使用[編譯器參考](compiler-reference.md)中為該引數列出的大小寫。
>
> **棄用週期**：
>
> - 2.4.20：當編譯器引數值的字母大小寫與預期值不符時回報警告