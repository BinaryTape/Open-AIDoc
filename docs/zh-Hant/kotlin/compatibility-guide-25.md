[//]: # (title: Kotlin 2.5.x 相容性指南)

_[保持語言現代化 (Keeping the Language Modern)](kotlin-evolution-principles.md)_ 與 _[舒適的更新 (Comfortable Updates)](kotlin-evolution-principles.md)_ 是 Kotlin 語言設計的核心原則。前者意味著應移除阻礙語言演進的結構，後者則強調在移除前應有充分的溝通，以確保程式碼移轉盡可能順暢。

雖然大多數的語言變更已經透過其他管道公布（例如更新變更記錄或編譯器警告），本文件將其彙整，提供從 Kotlin 2.4 移轉到 Kotlin 2.5 的完整參考指南。本文件同時也包含與工具相關的變更資訊。

## 基本術語 {id="basic-terms"}

在本文件中，我們介紹了幾種相容性類型：

- _source (原始碼)_：原始碼不相容的變更會導致原本可以正常編譯（沒有錯誤或警告）的程式碼無法再編譯。
- _binary (二進位)_：若兩個二進位產物相互替換時不會導致載入或連結錯誤，則稱它們為二進位相容。
- _behavioral (行為)_：若套用變更前後，同一個程式表現出不同的行為，則稱該變更為行為不相容。

請記住，這些定義僅適用於純 Kotlin。從其他語言角度（例如 Java）來看 Kotlin 程式碼的相容性，不在本文件的討論範圍之內。

## 語言 {id="language"}

<!--
### Title {id="title"}

> **Issue**: [KT-NNNNN](https://youtrack.jetbrains.com/issue/KT-NNNNN)
>
> **Component**: 核心語言
>
> **Incompatible change type**: source
>
> **Short summary**:
>
> **Deprecation cycle**:
>
> - 2.4.0: 回報警告
> - 2.5.0: 將警告提升為錯誤
-->

### 回報明確不可為 null 型別與彈性型別中的型別差異 (variance) 衝突 {id="report-type-variance-conflicts-in-definitely-non-nullable-and-flexible-types"}

> **問題**: [KTLC-392](https://youtrack.jetbrains.com/issue/KTLC-392)
>
> **組建**: 核心語言
>
> **不相容變更類型**: source
>
> **簡短摘要**: 編譯器現在會在型別參數用於與其在[明確不可為 null 型別 (definitely non-nullable types)](generics.md#definitely-non-nullable-types)（例如 `T & Any`）內宣告的差異 (variance) 相衝突的位置時，回報差異衝突錯誤。
> 編譯器也會針對彈性型別（flexible types，例如從 Java 呼叫推論出的 `T!` 型別）內部的差異衝突回報此錯誤。
> 先前，編譯器並未檢查這些型別，這可能導致意外違反差異限制。
>
> **棄用週期**:
>
> - 2.5.0: 針對明確不可為 null 型別與彈性型別中的型別差異衝突回報錯誤

### 回報名為 `toString()`、`equals()` 或 `hashCode()` 之函式衝突的繼承實作 {id="report-conflicting-inherited-implementations-of-functions-named-tostring-equals-or-hashcode"}

> **問題**: [KTLC-415](https://youtrack.jetbrains.com/issue/KTLC-415)
>
> **組建**: 核心語言
>
> **不相容變更類型**: source
>
> **簡短摘要**: 當一個類別透過多個委託介面從同一個通用超介面繼承相同的函式時，編譯器會回報錯誤，因為該類別擁有多個該函式的實作。
> 先前，對於名為 `toString()`、`equals()` 或 `hashCode()` 且同時具有擴充接收者或上下文參數的函式，編譯器並未回報此錯誤，因為它將它們視為 `Any` 的對應函式。
> 若要進行移轉，請在該類別中明確覆寫該函式。
>
> **棄用週期**:
>
> - 2.5.0: 針對此類函式衝突的繼承實作回報錯誤

### 停用等號檢查後不健全的非 null 智慧轉型 (smart cast) {id="disable-unsound-non-null-smart-casts-after-equality-checks"}

> **問題**: [KTLC-410](https://youtrack.jetbrains.com/issue/KTLC-410)
>
> **組建**: 核心語言
>
> **不相容變更類型**: source
>
> **簡短摘要**: 在等號 (`==`) 或同一性 (`===`) 檢查後，當另一個運算元具有帶有可為 null 上界的型別參數型別，或是來自 Java 的彈性型別時，編譯器可能會將可為 null 的運算元智慧轉型為非 null 型別。這些智慧轉型是不健全的，並可能在執行階段導致 `NullPointerException`。
>
> 現在只有在型別參數具有非 null 上界時，才會被視為非 null，而彈性型別則被視為可為 null。因此，依賴這些智慧轉型的程式碼將無法再編譯。若要進行移轉，請加入明確的 null 檢查，或使用 `@NotNull` 為相關的 Java 宣告加上註解。
>
> **棄用週期**:
>
> - 2.5.0: 停用不健全的智慧轉型

### 在 `expect` 和 `actual` 註解解析後回報運算式上的重複註解 {id="report-repeated-annotations-on-expressions-after-expect-and-actual-annotation-resolution"}

> **問題**: [KTLC-409](https://youtrack.jetbrains.com/issue/KTLC-409)
>
> **組建**: 核心語言
>
> **不相容變更類型**: source
>
> **簡短摘要**: 在多平台專案中，當同一個運算式上的兩個註解在某個平台上解析為相同的不可重複註解類別時，編譯器現在會回報 `REPEATED_ANNOTATION` 錯誤。例如，當 `expect annotation class` 透過 `typealias` 宣告對應至已套用在同一運算式上的另一個註解類別時，就會發生這種情況。
>
> **棄用週期**:
>
> - 2.5.0: 針對在 `expect` 和 `actual` 註解解析後變成重複的運算式註解回報錯誤

### 變更無界具體化 (reified) 型別參數之類別常值的型別 {id="change-the-type-of-class-literals-for-unbounded-reified-type-parameters"}

> **問題**: [KTLC-360](https://youtrack.jetbrains.com/issue/KTLC-360)
>
> **組建**: 核心語言
>
> **不相容變更類型**: source
>
> **簡短摘要**: 對於沒有非 null 上界的具體化型別參數 `T`，`T::class` 運算式的型別從 `KClass<T>` 變更為 `KClass<T & Any>`。先前的型別違反了 `KClass` 型別參數的上界。此外，[`.java`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.jvm/java.html) 擴充屬性的簽章也變更為 `KClass<T & Any>.java: Class<T>`。
>
> `T::class` 的行為沒有改變，但在極少數情況下，新的型別可能會導致型別不符或導致編譯器選擇不同的多載。例如，當您將 `T::class.java` 指派給沒有明確型別的變數時，變數型別會變成 `Class<T & Any>` 而不是 `Class<T>`。若要進行移轉，請明確指定預期型別（例如 `val c: Class<T> = T::class.java`），或明確指定被呼叫函式的型別引數。
>
> **棄用週期**:
>
> - 2.5.0: 為無界具體化型別參數的類別常值引入新型別

### 在 `!!` 運算子後保留交集型別的上界 {id="preserve-upper-bounds-of-intersection-types-after-the-operator"}

> **問題**: [KTLC-405](https://youtrack.jetbrains.com/issue/KTLC-405)
>
> **組建**: 核心語言
>
> **不相容變更類型**: source, binary
>
> **簡短摘要**: Kotlin 修正了型別為帶有上界的交集型別且包含[非 null 斷言運算子 `!!`](null-safety.md#not-null-assertion-operator) 之運算式的型別推論。先前編譯器沒有保留上界，因此對於 `fun <T : Number> select(vararg t: T): T?`，`select(1.0, 1L)!!` 的型別會被近似推論為 `Any` 而非 `Number`。
>
> 因此，沒有明確型別的宣告可以獲得更精準的型別。這可能會導致現有程式碼出現型別不相符的情況，並且可能在重新編譯後變更公用宣告的簽章。若要保留先前的型別，請明確指定型別。
>
> **棄用週期**:
>
> - 2.5.0: 啟用新行為

### 將區域宣告前的 `error` 剖析為修飾詞 {id="parse-error-before-local-declarations-as-a-modifier"}

> **問題**: [KTLC-420](https://youtrack.jetbrains.com/issue/KTLC-420)
>
> **組建**: 核心語言
>
> **不相容變更類型**: source
>
> **簡短摘要**: [豐富錯誤提案 (rich errors proposal)](https://github.com/Kotlin/KEEP/blob/main/proposals/KEEP-0462-rich-errors.md) 引入了 `error` 作為軟關鍵字修飾詞。
> 從 Kotlin 2.5.0 開始，當獨立的 `error` 運算式後面緊接著區域類別或函式宣告時，剖析器會將 `error` 視為該宣告的修飾詞，例如 `error class NoData`。
> 因此，在區域宣告前使用獨立 `error` 運算式的程式碼將無法再編譯。
>
> **棄用週期**:
>
> - 2.5.0: 將區域宣告前的 `error` 剖析為修飾詞

### 正規化編譯期常數求值產生的 NaN 值 {id="normalize-nan-values-produced-by-compile-time-constant-evaluation"}

> **問題**: [KTLC-419](https://youtrack.jetbrains.com/issue/KTLC-419)
>
> **組建**: 核心語言
>
> **不相容變更類型**: behavioral
>
> **簡短摘要**: 當編譯器將常數運算式評估為 `NaN` 時（例如在 `const val` 屬性的初始設定式中或註解引數中），現在一律會產生標準的 `Float.NaN` 或 `Double.NaN` 位元模式。先前，此類 `NaN` 值的位元模式取決於編譯程式碼所在的平台。
> 此變更僅會影響依賴 `NaN` 值精確位元模式的程式碼（例如透過 `.toRawBits()` 函式）。
>
> 若要使用先前的行為，請加入 `-Xdo-not-normalize-nan-values-in-const-context` 編譯器選項。
>
> **棄用週期**:
>
> - 2.5.0: 啟用新行為

### 禁止在建構函式呼叫中隱式使用無法存取的型別 {id="prohibit-implicit-usages-of-inaccessible-types-in-constructor-calls"}

> **問題**: [KTLC-398](https://youtrack.jetbrains.com/issue/KTLC-398)
>
> **組建**: 核心語言
>
> **不相容變更類型**: source
>
> **簡短摘要**: 當建構函式呼叫隱式使用編譯器無法取得的間接相依性型別時，編譯器現在會回報錯誤。例如，如果 `Middle` 類別繼承自某個模組中的 `Missing` 類別，而您的模組並未相依於該模組，則呼叫 `Middle()` 將會導致錯誤。先前這類程式碼可以編譯，但推論出的型別取決於傳遞相依性的存在與否，這可能導致不一致。
> 若要進行移轉，請為宣告該無法存取型別的模組加入明確相依性。
>
> 此變更遵循了針對其他無法存取型別之隱式參照的類似變更。若要了解更多資訊，請參閱 [KTLC-384](compatibility-guide-24.md#forbid-implicit-references-to-inaccessible-types)。
>
> **棄用週期**:
>
> - 2.2.0: 針對在建構函式呼叫中隱式使用無法存取的型別回報警告
> - 2.5.0: 將警告提升為錯誤

### 回報型別運算子與型別參數邊界中的上界違規 {id="report-upper-bound-violations-in-type-operators-and-type-parameter-bounds"}

> **問題**: [KTLC-358](https://youtrack.jetbrains.com/issue/KTLC-358)
>
> **組建**: 核心語言
>
> **不相容變更類型**: source
>
> **簡短摘要**: 編譯器現在會針對 `as` 和 `is` 型別運算子中以及型別參數邊界（包含 `where` 子句）中的型別回報 `UPPER_BOUND_VIOLATED` 錯誤。先前編譯器並未回報這些違規，這可能導致無效型別以及執行階段例外（例如 `ClassCastException`）。例如，對於 `interface Consumer<T : Consumer<T>>`，`Impl() as Consumer<Any>` 轉換現在會導致錯誤，因為 `Any` 不是 `Consumer<Any>` 的子型別。
>
> **棄用週期**:
>
> - 2.3.0: 針對型別運算子與型別參數邊界中的上界違規回報警告
> - 2.5.0: 將警告提升為錯誤

### 禁止在列舉項目和主建構函數屬性上使用 `external` 修飾詞 {id="forbid-external-modifier-on-enum-entries-and-primary-constructor-properties"}

> **問題**: [KTLC-389](https://youtrack.jetbrains.com/issue/KTLC-389)
>
> **組建**: 核心語言
>
> **不相容變更類型**: source
>
> **簡短摘要**: Kotlin 在任何平台上均不支援 `external` 屬性。然而，編譯器曾允許在列舉項目以及主建構函數中宣告的屬性上使用 `external` 修飾詞。
> 這些程式碼要麼在執行階段失敗，要麼忽略了 `external` 修飾詞。編譯器現在會在您於這些情況下使用 `external` 修飾詞時回報錯誤。若要進行移轉，請移除 `external` 修飾詞。
>
> **棄用週期**:
>
> - 2.4.0: 當在列舉項目與主建構函數屬性上使用 `external` 修飾詞時回報警告
> - 2.5.0: 將警告提升為錯誤

### 禁止在可呼叫參照左側使用衝突的投影 (projection) {id="prohibit-conflicting-projections-in-the-left-hand-side-of-callable-references"}

> **問題**: [KTLC-393](https://youtrack.jetbrains.com/issue/KTLC-393)
>
> **組建**: 核心語言
>
> **不相容變更類型**: source
>
> **簡短摘要**: 編譯器現在會像檢查型別參照一樣，檢查可呼叫參照左側的投影。如果投影與對應型別參數宣告的差異衝突，則會回報錯誤。例如，對於 `interface Out<out X>`，`Out<in CharSequence>::func` 參照將導致錯誤。
> 先前這類程式碼可以編譯，但可能在編譯器後端失敗或產生錯誤型別。若要進行移轉，請移除投影或將其替換為 `*`。
>
> **棄用週期**:
>
> - 2.4.0: 針對可呼叫參照左側的冗餘投影回報警告，並針對衝突的投影回報棄用警告
> - 2.5.0: 將衝突投影的棄用警告提升為錯誤

### 回報匯入項目中外層類別的棄用 {id="report-deprecations-of-outer-classes-in-imports"}

> **問題**: [KTLC-397](https://youtrack.jetbrains.com/issue/KTLC-397)
>
> **組建**: 核心語言
>
> **不相容變更類型**: source
>
> **簡短摘要**: 當您匯入外層類別的巢狀宣告時，編譯器現在會回報外層類別的棄用。
> 例如，如果類別 `C` 已被棄用，編譯器會在 `import my.C.Companion.a` 上回報棄用。
> 先前，編譯器在此類情況下不會回報棄用。
>
> **棄用週期**:
>
> - 2.4.20: 回報缺失的棄用；針對層級為 `ERROR` 或 `HIDDEN` 的棄用回報警告
> - 2.5.0: 將層級為 `ERROR` 和 `HIDDEN` 的棄用回報為錯誤

### 禁止在限定詞的套件部分使用註解、型別引數及圓括號 {id="prohibit-annotations-type-arguments-and-parentheses-on-package-parts-of-qualifiers"}

> **問題**: [KTLC-396](https://youtrack.jetbrains.com/issue/KTLC-396)
>
> **組建**: 核心語言
>
> **不相容變更類型**: source
>
> **簡短摘要**: 當您在限定運算式的套件部分使用註解、型別引數或圓括號時（例如 `part1<Int>.part2.foo()` 或 `(@MyAnnotation part1.part2).foo()`），編譯器現在會回報錯誤。
> 套件不能具有型別引數或註解，也不能作為運算式使用，因此這些結構沒有任何作用。
> 若要進行移轉，請將它們移除。
>
> **棄用週期**:
>
> - 2.4.20: 針對限定詞套件部分上的註解、型別引數及圓括號回報警告
> - 2.5.0: 將警告提升為錯誤

### 禁止透過型別參數上界建立遞迴內嵌值類別 (inline value class) {id="prohibit-recursive-inline-value-classes-through-type-parameter-upper-bounds"}

> **問題**: [KTLC-401](https://youtrack.jetbrains.com/issue/KTLC-401)
>
> **組建**: 核心語言
>
> **不相容變更類型**: source
>
> **簡短摘要**: Kotlin 已經禁止底層型別為遞迴的內嵌值類別，例如 `value class Rec(val x: Rec)`。
> 編譯器現在在遞迴透過型別參數上界發生時也會回報錯誤，例如 `value class V<T : V<T>>(val value: T)`。先前，此類宣告的行為因後端而異：它們在 JVM 上可以運作，但在 Kotlin/Native 上會導致編譯無法終止。
>
> **棄用週期**:
>
> - 2.4.20: 針對透過型別參數上界遞迴的內嵌值類別回報警告
> - 2.5.0: 將警告提升為錯誤

### 針對委託、複合指派和可呼叫參照中的伴隨物件存取回報棄用與 opt-in 錯誤 {id="report-deprecation-and-opt-in-errors-for-companion-object-access-in-delegates-augmented-assignments-and-callable-references"}

> **問題**: [KTLC-408](https://youtrack.jetbrains.com/issue/KTLC-408)
>
> **組建**: 核心語言
>
> **不相容變更類型**: source
>
> **簡短摘要**: 當類別名稱隱式參照其伴隨物件時，若該伴隨物件已被棄用或需要 opt-in，編譯器現在會回報棄用與 opt-in 錯誤。
> 
> 先前，當此類存取發生在屬性委託（例如 `val x by C`）、複合指派的左側（例如 `C += ""`）或某些可呼叫參照的左側（例如 `C::foo`）時，編譯器不會回報這些錯誤。
>
> **棄用週期**:
>
> - 2.4.20: 針對此類伴隨物件存取回報棄用警告
> - 2.5.0: 回報棄用與 opt-in 錯誤

### 停止支援 `-language-version=2.0` {id="drop-support-for-language-version-2-0"}

> **問題**: [KT-86132](https://youtrack.jetbrains.com/issue/KT-86132)
>
> **組建**: 編譯器
>
> **不相容變更類型**: source
>
> **簡短摘要**: Kotlin 2.5.0 移除了對 `-language-version=2.0` 編譯器選項的支援。
>
> **棄用週期**:
>
> - 2.3.0: 當使用 `-language-version` 指定版本 2.0 時回報警告
> - 2.5.0: 將警告提升為錯誤

### 停止支援 `-language-version=2.1` {id="drop-support-for-language-version-2-1"}

> **問題**: [KT-86132](https://youtrack.jetbrains.com/issue/KT-86132)
>
> **組建**: 編譯器
>
> **不相容變更類型**: source
>
> **簡短摘要**: Kotlin 2.5.0 移除了對 `-language-version=2.1` 編譯器選項的支援。
>
> **棄用週期**:
>
> - 2.4.0: 當使用 `-language-version` 指定版本 2.1 時回報警告
> - 2.5.0: 將警告提升為錯誤

### 停止支援 `-language-version=2.2` {id="drop-support-for-language-version-2-2"}
>
> **問題**: [KT-86131](https://youtrack.jetbrains.com/issue/KT-86131)
>
> **組建**: 編譯器
>
> **不相容變更類型**: source
>
> **簡短摘要**: Kotlin 2.5.0 啟動了 `-language-version=2.2` 編譯器選項的棄用週期。
>
> **棄用週期**:
>
> - 2.5.0: 當使用 `-language-version` 指定版本 2.2 時回報警告

### 對標註了 `@Unmodifiable` 與 `@UnmodifiableView` 的 Java 宣告強制套用唯讀集合型別 {id="enforce-read-only-collection-types-for-java-declarations-annotated-with-unmodifiable-and-unmodifiableview"}

> **問題**: [KTLC-377](https://youtrack.jetbrains.com/issue/KTLC-377)
>
> **組建**: Kotlin/JVM
>
> **不相容變更類型**: source
>
> **簡短摘要**: Kotlin 現在會將標註了 `org.jetbrains.annotations.Unmodifiable` 或 `org.jetbrains.annotations.UnmodifiableView` 的 Java 宣告中的集合型別視為唯讀（例如視為 `List` 而非 `MutableList`）。
> 因此，當您在預期需要可變集合的位置傳入此類集合，或在其上呼叫可變函式時，編譯器會回報錯誤。先前，此類程式碼可以編譯，但可能在執行階段擲出例外。
>
> **棄用週期**:
>
> - 2.3.20: 針對基於 `@Unmodifiable` 與 `@UnmodifiableView` 註解的可變性不符回報警告
> - 2.5.0: 將警告提升為錯誤

### 棄用 Kotlin/Native 中的 `-generate-worker-test-runner` {id="deprecate-generate-worker-test-runner-in-kotlin-native"}

> **問題**: [KT-61582](https://youtrack.jetbrains.com/issue/KT-61582)
>
> **組建**: Kotlin/Native
>
> **不相容變更類型**: behavioral
>
> **簡短摘要**: Kotlin/Native 編譯器選項 `-generate-worker-test-runner`（或 `-trw`）已被棄用，該選項用於在個別的背景工作執行緒（而非主執行緒）上執行 `kotlin.test` 測試。若要進行移轉，請移除該選項並依賴預設的主執行緒測試執行器；如果您的測試必須在獨立執行緒上執行，請直接使用過時的 `Worker` API。
>
> **棄用週期**:
>
> - 2.5.0: 當使用 `-generate-worker-test-runner` (`-trw`) 時回報警告

### 移除 Kotlin/Native 中的積極 (eager) `GlobalData` 初始化 {id="remove-eager-globaldata-initialization-in-kotlin-native"}

> **問題**: [KT-80005](https://youtrack.jetbrains.com/issue/KT-80005)
>
> **組建**: Kotlin/Native
>
> **不相容變更類型**: behavioral
>
> **簡短摘要**: Kotlin/Native 執行階段中對積極 `GlobalData` 初始化的支援（在程式啟動時初始化執行階段，而非在首次存取 Kotlin 時初始化）已被移除，且用於啟用它的二進位選項已被棄用。
> 若要進行移轉，請從專案配置中移除該選項。
>
> **棄用週期**:
>
> - 2.3.0: 當將該選項設為 `true` 時回報警告
> - 2.5.0: 將警告提升為錯誤

### 棄用 Android NDK 目標 {id="deprecate-android-ndk-targets"}

> **問題**: [KT-87873](https://youtrack.jetbrains.com/issue/KT-87873)
>
> **組建**: Kotlin/Native
>
> **不相容變更類型**: source
>
> **簡短摘要**: Android NDK 目標（`androidNativeArm32`、`androidNativeArm64`、`androidNativeX86` 與 `androidNativeX64`）已被棄用，因為它們已不再受到積極維護。
>
> **棄用週期**:
>
> - 2.5.0: 當宣告 Android NDK 目標時回報警告

## 標準函式庫 {id="standard-library"}

### 讓區間 (range) 與數列 (progression) 的相等性對稱 {id="make-equality-of-ranges-and-progressions-symmetric"}

> **問題**: [KTLC-421](https://youtrack.jetbrains.com/issue/KTLC-421), [KT-48530](https://youtrack.jetbrains.com/issue/KT-48530)
>
> **組建**: kotlin-stdlib
>
> **不相容變更類型**: behavioral
>
> **簡短摘要**: 先前，將具有相同邊界且步長為 1 的區間與數列進行比較時，會根據運算元的順序傳回不同的結果：`1..2 == 1..2 step 1` 傳回 `false`，而 `1..2 step 1 == 1..2` 傳回 `true`。
>
> 從 Kotlin 2.5.0 開始，可反覆運算的區間（`CharRange`、`IntRange`、`LongRange`、`UIntRange` 和 `ULongRange`）使用其父數列類別的 `equals()` 和 `hashCode()` 實作，因此兩者比較均傳回 `true`。
> 這可能會改變同時包含區間與數列的 Set 和 Map 的內容。
> 區間的 `hashCode()` 值也會發生改變。
>
> **棄用週期**:
>
> - 2.5.0: 啟用新行為

### 棄用 `StringBuilder.append(obj: Any?)` 擴充方法 {id="deprecate-stringbuilder-append-obj-any-extension-function"}

> **問題**: [KTLC-395](https://youtrack.jetbrains.com/issue/KTLC-395)
>
> **組建**: kotlin-stdlib
>
> **不相容變更類型**: source
>
> **簡短摘要**: `StringBuilder.append(obj: Any?)` 擴充方法已被棄用。請改用 `StringBuilder.append(value: Any?)` 成員函數。此變更僅影響明確指定參數名稱的呼叫（例如 `.append(obj = value)`），因為沒有具名引數的呼叫原本就會解析為成員函數。
> 若要進行移轉，請從呼叫中移除參數名稱。
>
> **棄用週期**:
>
> - 1.3.70: 當使用 `StringBuilder.append(obj: Any?)` 擴充方法時回報警告
> - 2.5.0: 將警告提升為錯誤

## 工具 {id="tools"}

### 將最低要求的執行階段 JDK 版本提升至 JDK 17 或更新版本 {id="raise-the-minimum-required-runtime-jdk-version-to-jdk-17-or-later"}

> **問題**: [KT-88173](https://youtrack.jetbrains.com/issue/KT-88173)
>
> **組建**: 編譯器
>
> **不相容變更類型**: source
>
> **簡短摘要**: 從 Kotlin 2.5.0 開始，執行 Kotlin 編譯器（`kotlinc` 以及 Gradle 和 Maven 建置中的 Kotlin 編譯作業）所需的最低執行階段 JDK 版本從 JDK 8 提升至 JDK 17。
>
> 若要進行移轉，請使用 JDK 17 或更新版本執行您的建置工具或編譯器：
> * Gradle：設定 `org.gradle.java.home` 屬性（透過 `-Dorg.gradle.java.home` 或 `gradle.properties`）、設定 `JAVA_HOME`，或將 JDK 17 加入您的 `PATH`。請注意，`jvmToolchain()` 僅會設定 `-jdk-home` 和預設的 `-jvm-target`，不會設定用來執行 Gradle daemon 的 JDK。
> * Maven：設定 `JAVA_HOME` 或將 JDK 17 加入您的 `PATH`。請注意，`jdkToolchain` 和 `maven-toolchains-plugin` 不會改變 Maven 行程所使用的執行階段 JDK。
> * 命令列 (`kotlinc`)：設定 `JAVA_HOME` 或將 JDK 17 加入您的 `PATH`。
>
> 升級執行階段 JDK 不會影響產生的位元組碼版本 (`jvmTarget` / `-jvm-target`) 或編譯類別路徑 (`-jdk-home`)。
>
> 在低於 17 的 JDK 上執行編譯器現在會導致編譯錯誤。作為暫時手段，您可以在 Gradle 的 `compilerOptions.freeCompilerArgs`、Maven 的 `<args>` 中傳入 `-Xallow-pre-17-runtime-jdk` 編譯器選項，或直接將其傳給 `kotlinc` 來隱藏該錯誤。
>
> **棄用週期**:
>
> - 2.5.0-Beta1: 在低於 17 的 JDK 上執行 Kotlin 編譯器時回報警告
> - 2.5.0-Beta2: 將警告提升為錯誤（可暫時使用 `-Xallow-pre-17-runtime-jdk` 隱藏）
> - 2.5.20-Beta1: 要求 JDK 17 或更新版本作為最低執行階段版本，並棄用 `-Xallow-pre-17-runtime-jdk`

### 棄用 `kotlin.mpp.freeCompilerArgsForSourceSet` Gradle 屬性 {id="deprecate-kotlin-mpp-freecompilerargsforsourceset-gradle-property"}

> **問題**: [KT-86611](https://youtrack.jetbrains.com/issue/KT-86611)
>
> **組建**: Gradle
>
> **不相容變更類型**: source
>
> **簡短摘要**: 用於將 Kotlin 編譯器引數以字串形式傳遞給指定 Kotlin Multiplatform 原始碼集的 `kotlin.mpp.freeCompilerArgsForSourceSet.<source-set-name>` Gradle 屬性已被棄用。
> 請改用 [`compilerOptions.freeCompilerArgs`](gradle-compiler-options.md) DSL。如果您需要透過 Gradle 屬性設定編譯器引數，請在建置指令碼中將您的自訂屬性連結至 `compilerOptions.freeCompilerArgs` DSL。
>
> **棄用週期**:
>
> - 2.5.0: 當使用 `kotlin.mpp.freeCompilerArgsForSourceSet` Gradle 屬性時回報警告

### 從 Wasm JS 目標宣告中移除 `ExperimentalWasmDsl` 註解 {id="remove-the-experimentalwasmdsl-annotation-from-wasm-js-target-declarations"}

> **問題**: [KT-87562](https://youtrack.jetbrains.com/issue/KT-87562)
>
> **組建**: Gradle
>
> **不相容變更類型**: source
>
> **簡短摘要**: 作為 Kotlin/Wasm 穩定化的一部分，與 `wasmJs` 目標相關的 Kotlin Gradle 外掛程式宣告不再標註 `@ExperimentalWasmDsl` 註解。您不再需要 opt in 即可使用它們。
>
> **棄用週期**:
>
> - 2.5.0: 從與 `wasmJs` 目標相關的宣告中移除 `@ExperimentalWasmDsl` 註解

### 當 Kotlin Gradle 外掛程式被多次載入時回報錯誤 {id="report-an-error-when-the-kotlin-gradle-plugin-is-loaded-multiple-times"}

> **問題**: [KT-30276](https://youtrack.jetbrains.com/issue/KT-30276), [KT-61225](https://youtrack.jetbrains.com/issue/KT-61225)
>
> **組建**: Gradle
>
> **不相容變更類型**: behavioral
>
> **簡短摘要**: 當 Kotlin Gradle 外掛程式在同一次建置中跨子專案或類別載入器多次載入時，現在會回報錯誤並使建置失敗。
>
> 為避免該錯誤，請確保外掛程式在通用父類別載入器中僅載入一次，例如，透過在根專案的 `plugins {}` 區塊（或在 `buildSrc` / 慣例外掛程式）中宣告帶有版本且 `apply false` 的外掛程式，並在子專案中省略明確的外掛程式版本。
>
> **棄用週期**:
>
> - 1.3.30: 當 Kotlin Gradle 外掛程式被多次載入時回報警告
> - 2.5.0: 將警告提升為錯誤

### 棄用 `implementationMetadataConfigurationName` 屬性 {id="deprecate-implementationmetadataconfigurationname-property"}

> **問題**: [KT-55312](https://youtrack.jetbrains.com/issue/KT-55312), [KT-80897](https://youtrack.jetbrains.com/issue/KT-80897)
>
> **組建**: Gradle
>
> **不相容變更類型**: source
>
> **簡短摘要**: `KotlinSourceSet` 介面中的 `implementationMetadataConfigurationName` 屬性已被棄用。
>
> **棄用週期**:
>
> - 1.8.20: 當使用 `implementationMetadataConfigurationName` 屬性時回報警告
> - 2.2.0: 將警告提升為錯誤
> - 2.3.0: 隱藏該屬性
> - 2.5.0: 移除該屬性

### 棄用 `wasm()` 目標 {id="deprecate-wasm-target"}

> **問題**: [KT-89510](https://youtrack.jetbrains.com/issue/KT-89510)
>
> **組建**: Gradle
>
> **不相容變更類型**: source
>
> **簡短摘要**: `wasm()` 目標函式已被棄用。請改用 `wasmJs()` 目標。
>
> **棄用週期**:
>
> - 2.0.0: 當使用 `wasm()` 目標時回報警告
> - 2.2.0: 將警告提升為錯誤
> - 2.5.0: 移除 `wasm()` 目標函式

### 棄用 `NodeJsRootExtension` 中的屬性 {id="deprecate-properties-in-nodejsrootextension"}

> **問題**: [KT-89508](https://youtrack.jetbrains.com/issue/KT-89508)
>
> **組建**: Gradle
>
> **不相容變更類型**: source
>
> **簡短摘要**: `NodeJsRootExtension` 擴充套件中的屬性已被棄用。請改用 `NodeJsEnvSpec` 與 `WasmNodeJsEnvSpec` 擴充套件。與在根專案中設定的 `NodeJsRootExtension` 不同，這些擴充套件是針對每個專案分別設定的。
>
> **棄用週期**:
>
> - 2.0.0: 當使用 `NodeJsRootExtension` 屬性時回報警告
> - 2.2.0: 將警告提升為錯誤
> - 2.5.0: 移除已棄用的屬性

### 棄用 Binaryen 宣告 {id="deprecate-binaryen-declarations"}

> **問題**: [KT-89509](https://youtrack.jetbrains.com/issue/KT-89509), [KT-84258](https://youtrack.jetbrains.com/issue/KT-84258)
>
> **組建**: Gradle
>
> **不相容變更類型**: source
>
> **簡短摘要**: Kotlin Gradle 外掛程式中以下與 Binaryen 相關的宣告已被棄用：
>
> * `inputFileProperty`
> * `outputFileName`
> * `outputFileProperty`
> * `binaryenArgs`
>
> 請改用 `BinaryenEnvSpec` 擴充套件，它是按個別專案進行設定的。
>
> **棄用週期**:
>
> - 2.0.0: 當使用 Binaryen 宣告時回報警告
> - 2.2.0: 將警告提升為錯誤
> - 2.5.0: 移除已棄用的宣告

### 棄用公用 `KotlinJsIrTarget` 建構函式 {id="deprecate-public-kotlinjsirtarget-constructor"}

> **問題**: [KT-86112](https://youtrack.jetbrains.com/issue/KT-86112)
>
> **組建**: Gradle
>
> **不相容變更類型**: source
>
> **簡短摘要**: 公用的 `KotlinJsIrTarget(project: Project, platformType: KotlinPlatformType, isMpp: Boolean)` 建構函式已被棄用。您不需要手動建立 `KotlinJsIrTarget` 的執行個體，因為 Kotlin Gradle 外掛程式會在內部建立它們。
>
> **棄用週期**:
>
> - 2.4.20: 當使用公用 `KotlinJsIrTarget` 建構函式時回報警告
> - 2.5.0: 將警告提升為錯誤

### 棄用帶有 `services` 參數的 `resolveRootProject()` 函式 {id="deprecate-resolverootproject-function-with-the-services-parameter"}

> **問題**: [KT-84740](https://youtrack.jetbrains.com/issue/KT-84740)
>
> **組建**: Gradle
>
> **不相容變更類型**: source
>
> **簡短摘要**: `NpmApiExecution` 介面中帶有未使用的 `services: ServiceRegistry` 參數的 `resolveRootProject()` 函式多載已被棄用。若要進行移轉，請改用棄用註解中 `ReplaceWith` 引數所建議的 `resolveRootProject(logger, nodeJs, packageManagerEnvironment, cliArgs)` 多載。
>
> **棄用週期**:
>
> - 2.4.0: 當使用帶有 `services` 參數的 `resolveRootProject()` 時回報警告
> - 2.5.0: 將警告提升為錯誤

### 移除不透過 Build tools API 進行 Kotlin/JVM 編譯的舊版模式 {id="remove-the-legacy-mode-for-kotlin-jvm-compilation-without-the-build-tools-api"}

> **問題**: [KT-85434](https://youtrack.jetbrains.com/issue/KT-85434)
>
> **組建**: Gradle
>
> **不相容變更類型**: behavioral
>
> **簡短摘要**: Kotlin Gradle 外掛程式持續移轉至 [Build tools API](build-tools-api.md)，並淘汰了叫用 Kotlin 編譯器的舊有方式。Kotlin Gradle 外掛程式現在透過 Build tools API 執行所有的 Kotlin/JVM 編譯。`kotlin.compiler.runViaBuildToolsApi` Gradle 屬性不再具有任何作用，因此您可以將其從 `gradle.properties` 檔案中移除。除此之外，此變更不會影響您的建置。
>
> **棄用週期**:
>
> - 2.4.0: 回報警告
> - 2.5.0: 移除不透過 Build tools API 進行 Kotlin/JVM 編譯的舊版模式

### 棄用 Build tools API 編譯器引數中的 `contains()` 函式 {id="deprecate-contains-function-in-build-tools-api-compiler-arguments"}

> **問題**: [KT-85448](https://youtrack.jetbrains.com/issue/KT-85448)
>
> **組建**: Build tools API
>
> **不相容變更類型**: source, behavioral
>
> **簡短摘要**: 在 [Build tools API](build-tools-api.md) 編譯器引數類別（例如 `JvmCompilerArguments`）上呼叫 `contains()` 函式已被棄用。自 Kotlin 2.3.20 起，所有編譯器引數都具有預設值，因此該函式一律傳回 `true`，檢查引數是否存在是冗餘的。
> 若要進行移轉，請移除對此函式的呼叫。
>
> **棄用週期**:
>
> - 2.4.0: 當使用 `contains()` 函式時回報警告
> - 2.5.0: 將警告提升為錯誤

### 禁止在 `applyArgumentStrings()` 與 `applyCommandLineArguments()` 中使用不受支援的編譯器引數 {id="prohibit-unsupported-compiler-arguments-in-applyargumentstrings-and-applycommandlinearguments"}

> **問題**: [KT-85439](https://youtrack.jetbrains.com/issue/KT-85439), [KT-85464](https://youtrack.jetbrains.com/issue/KT-85464)
>
> **組建**: Build tools API
>
> **不相容變更類型**: behavioral
>
> **簡短摘要**: Build tools API 不再允許透過 `applyArgumentStrings()` 函式傳遞某些 Kotlin 編譯器引數。相同的限制也適用於取代 `applyArgumentStrings()` 的 `applyCommandLineArguments()` 函式。
> 這些引數要麼與 Build tools API 本身管理的設定相衝突，要麼代表 Build tools API 不支援的功能：
>
> * `-Xenable-incremental-compilation`
> * `-Xrepl`
> * `-d`
> * `-expression` 及其簡寫形式 `-e`
> * `-include-runtime`
> * `-Xbuild-file` 及其已棄用的名稱 `-module`
>
> 如果您將上述任何引數傳遞給 `applyArgumentStrings()`，編譯將會失敗。取決於編譯器版本以及引數驗證發生的時間點，Build tools API 會擲出 `CompilerArgumentsParseException`，或者在編譯執行時回報剖析錯誤。此變更僅影響 Build tools API。對應的選項在 Kotlin 命令列編譯器中仍然可用。
>
> 若要進行移轉：
>
> * 將 `-Xenable-incremental-compilation` 替換為 `JvmCompilationOperation.INCREMENTAL_COMPILATION` 設定選項。
> * 將 `-d` 替換為 `JvmPlatformToolchain.jvmCompilationOperationBuilder()` 函式的 `destinationDirectory` 參數。
> * 從 `applyArgumentStrings()` 的呼叫中移除 `-Xrepl`、`-expression` (`-e`)、`-include-runtime` 和 `-Xbuild-file` (`-module`)，因為 Build tools API 不支援這些功能。
>
> **棄用週期**:
>
> - 2.4.0: 當這些引數傳遞給 `applyArgumentStrings()` 時回報警告
> - 2.5.0: 將警告提升為錯誤

### 從 `JvmSnapshotBasedIncrementalCompilationConfiguration` 移除 `MONOTONOUS_INCREMENTAL_COMPILE_SET_EXPANSION` 選項 {id="remove-monotonous-incremental-compile-set-expansion-option-from-jvmsnapshotbasedincrementalcompilationconfiguration"}

> **問題**: [KT-88776](https://youtrack.jetbrains.com/issue/KT-88776)
>
> **組建**: Build tools API
>
> **不相容變更類型**: source, behavioral
>
> **簡短摘要**: 實驗性的 `JvmSnapshotBasedIncrementalCompilationConfiguration.MONOTONOUS_INCREMENTAL_COMPILE_SET_EXPANSION` 選項已被棄用並移除。請改用 `BaseIncrementalCompilationConfiguration.MONOTONOUS_INCREMENTAL_COMPILE_SET_EXPANSION`。
>
> **棄用週期**:
>
> - 2.4.0: 當使用 `JvmSnapshotBasedIncrementalCompilationConfiguration.MONOTONOUS_INCREMENTAL_COMPILE_SET_EXPANSION` 時回報警告
> - 2.5.0: 移除該選項

### 棄用 `applyArgumentStrings()` 函式 {id="deprecate-applyargumentstrings-function"}

> **問題**: [KT-86169](https://youtrack.jetbrains.com/issue/KT-86169)
>
> **組建**: Build tools API
>
> **不相容變更類型**: source
>
> **簡短摘要**: Build tools API 中的 `applyArgumentStrings()` 函式已被棄用，因為其行為不安全且不直觀：它會無提示地將先前設定的值重設為預設值。
> 請改用新的 `applyCommandLineArguments()` 函式。它只會設定您明確指定的值，不會影響其他選項。
>
> **棄用週期**:
>
> - 2.5.0: 當使用 `applyArgumentStrings()` 函式時回報警告