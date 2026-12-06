[//]: # (title: Kotlin 語言特性與提案)

<web-summary>了解 Kotlin 特性的生命週期。本頁面包含 Kotlin 語言特性和設計提案的完整清單。</web-summary>

JetBrains 依據以實用設計為導向的 [Kotlin 語言演進原則](kotlin-evolution-principles.md)來發展 Kotlin 語言。

> 語言特性提案自 Kotlin 1.7.0 起列出。 
> 
> 有關語言特性狀態的說明，請參閱 
> [Kotlin 演進原則文件](kotlin-evolution-principles.md#pre-stable-features)。
> 
{style="note"}

<tabs>
<tab id="all-proposals" title="全部">

<!-- <include element-id="all-proposals" from="all-proposals.topic"/> -->

<snippet id="source">
<table style="header-column">

<!-- the first td element should have the width="200" attribute -->

<!-- EXPLORATION AND DESIGN BLOCK -->

<tr filter="exploration-and-design">
<td width="200">

**探索與設計**

</td>
<td>

**支援不可變性 (Support immutability)**

* KEEP 筆記：[immutability](https://github.com/Kotlin/KEEP/blob/master/notes/value-classes.md#immutability-and-value-classes)
* YouTrack 問題：[KT-77734](https://youtrack.jetbrains.com/issue/KT-77734)

</td>
</tr>

<!-- END OF EXPLORATION AND DESIGN BLOCK -->

<!-- KEEP DISCUSSION BLOCK -->

<tr filter="keep">
<td width="200">

**KEEP 討論**

</td>
<td>

**`CoroutineContext` 作為 context 參數**

* KEEP 提案：[CoroutineContext-context-parameter.md](https://github.com/Kotlin/KEEP/blob/main/proposals/KEEP-0443-suspend-CoroutineContext-context-parameter.md)
* YouTrack 問題：[KT-15555](https://youtrack.jetbrains.com/issue/KT-15555)

</td>
</tr>

<tr filter="keep">
<td>

**KEEP 討論**

</td>
<td>

**豐富錯誤 (Rich Errors)：動機與原理**

* KEEP 提案：[rich-errors-motivation.md](https://github.com/Kotlin/KEEP/blob/main/proposals/KEEP-0441-rich-errors-motivation.md)
* YouTrack 問題：[KT-68296](https://youtrack.jetbrains.com/issue/KT-68296)

</td>
</tr>

<tr filter="keep">
<td>

**KEEP 討論**

</td>
<td>

**精簡 KDoc 歧義連結**

* KEEP 提案：[streamline-KDoc-ambiguity-references.md](https://github.com/Kotlin/KEEP/blob/kdoc/Streamline-KDoc-ambiguity-references/proposals/kdoc/streamline-KDoc-ambiguity-references.md)
* GitHub 問題：[dokka/#3451](https://github.com/Kotlin/dokka/issues/3451)、[dokka/#3179](https://github.com/Kotlin/dokka/issues/3179)、[dokka/#3334](https://github.com/Kotlin/dokka/issues/3334)

</td>
</tr>

<tr filter="keep">
<td>

**KEEP 討論**

</td>
<td>

**KDoc 中擴充連結的解析**

* KEEP 提案：[links-to-extensions.md](https://github.com/Kotlin/KEEP/blob/kdoc/extension-links/proposals/kdoc/links-to-extensions.md)
* GitHub 問題：[dokka/#3555](https://github.com/Kotlin/dokka/issues/3555)

</td>
</tr>

<!-- END OF KEEP DISCUSSION BLOCK -->

<!-- IN PREVIEW BLOCK -->

<tr filter="in-preview">
<td width="200">

**預覽中**

</td>
<td>

**Kotlin companion 區塊與擴充 (statics)**

* KEEP 提案：[companion-blocks.md](https://github.com/Kotlin/KEEP/blob/main/proposals/KEEP-0449-companions-block-extension.md)
* YouTrack 問題：[KT-11968](https://youtrack.jetbrains.com/issue/KT-11968)
* 穩定度等級：[實驗性](components-stability.md#stability-levels-explained)
* 自此版本起提供：2.5.0

</td>
</tr>

<tr filter="in-preview">
<td>

**預覽中**

</td>
<td>

**完整 Value Class**

* KEEP 提案：[better-immutability-value-classes-MFVC.md](https://github.com/Kotlin/KEEP/blob/main/proposals/KEEP-0454-better-immutability-value-classes-MFVC.md)
* YouTrack 問題：[KT-77734](https://youtrack.jetbrains.com/issue/KT-77734)
* 穩定度等級：[實驗性](components-stability.md#stability-levels-explained)
* 自此版本起提供：2.5.0

</td>
</tr>

<tr filter="in-preview">
<td>

**預覽中**

</td>
<td>

**結構類別的嚴格相等性檢查**

* KEEP 提案：[equals.md](https://github.com/Kotlin/KEEP/blob/main/proposals/KEEP-0456-equals.md)
* YouTrack 問題：[KT-83683](https://youtrack.jetbrains.com/issue/KT-83683)
* 穩定度等級：[實驗性](components-stability.md#stability-levels-explained)
* 自此版本起提供：2.5.0

</td>
</tr>

<tr filter="in-preview">
<td>

**預覽中**

</td>
<td>

**集合常值 (Collection literals)**

* KEEP 提案：[collection-literals.md](https://github.com/Kotlin/KEEP/blob/main/proposals/KEEP-0416-collection-literals.md)
* YouTrack 問題：[KT-43871](https://youtrack.jetbrains.com/issue/KT-43871)
* 穩定度等級：[實驗性](components-stability.md#stability-levels-explained)
* 自此版本起提供：2.4.0

</td>
</tr>

<tr filter="in-preview">
<td>

**預覽中**

</td>
<td>

**上下文相關的解析 (Context-sensitive resolution)**

* KEEP 提案：[context-sensitive-resolution.md](https://github.com/Kotlin/KEEP/blob/improved-resolution-expected-type/proposals/context-sensitive-resolution.md)
* YouTrack 問題：[KT-16768](https://youtrack.jetbrains.com/issue/KT-16768)
* 穩定度等級：[實驗性](components-stability.md#stability-levels-explained)
* 自此版本起提供：2.2.0

</td>
</tr>

<tr filter="in-preview">
<td>

**預覽中**

</td>
<td>

**在 JVM 中公開已裝箱的 inline value class**

* KEEP 提案：[jvm-expose-boxed.md](https://github.com/Kotlin/KEEP/blob/jvm-expose-boxed/proposals/jvm-expose-boxed.md)
* YouTrack 問題：[KT-28135](https://youtrack.jetbrains.com/issue/KT-28135)
* 穩定度等級：[實驗性](components-stability.md#stability-levels-explained)
* 自此版本起提供：2.2.0

</td>
</tr>

<tr filter="in-preview">
<td>

**預覽中**

</td>
<td>

**通用 Atomics 與 Atomic 陣列**

* KEEP 提案：[Common atomics](https://github.com/Kotlin/KEEP/blob/main/proposals/stdlib/KEEP-0398-common-atomics.md)
* YouTrack 問題：[KT-62423](https://youtrack.jetbrains.com/issue/KT-62423)
* 穩定度等級：[實驗性](components-stability.md#stability-levels-explained)
* 自此版本起提供：2.2.0

</td>
</tr>

<tr filter="in-preview">
<td>

**預覽中**

</td>
<td>

**KMP Kotlin 到 Java 的直接具體化 (direct actualization)**

* KEEP 提案：[kmp-kotlin-to-java-direct-actualization.md](https://github.com/Kotlin/KEEP/blob/kotlin-to-java-direct-actualization/proposals/kmp-kotlin-to-java-direct-actualization.md)
* YouTrack 問題：[KT-67202](https://youtrack.jetbrains.com/issue/KT-67202)
* 穩定度等級：[實驗性](components-stability.md#stability-levels-explained)
* 自此版本起提供：2.1.0

</td>
</tr>

<!-- END OF IN PREVIEW BLOCK -->

<!-- STABLE BLOCK -->

<tr filter="stable">
<td width="200">

**穩定版**

</td>
<td>

**基於名稱的解構 (Name-based destructuring)**

* KEEP 提案：[name-based-destructuring.md](https://github.com/Kotlin/KEEP/blob/name-based-destructuring/proposals/name-based-destructuring.md)
* YouTrack 問題：[KT-19627](https://youtrack.jetbrains.com/issue/KT-19627)
* 自此版本起提供：2.3.20，自 2.5.0 起穩定

</td>
</tr>

<tr filter="stable">
<td>

**穩定版**

</td>
<td>

**未使用的傳回值檢查器**

* KEEP 提案：[unused-return-value-checker.md](https://github.com/Kotlin/KEEP/blob/underscore-for-unused-local/proposals/unused-return-value-checker.md)
* YouTrack 問題：[KT-12719](https://youtrack.jetbrains.com/issue/KT-12719)
* 自此版本起提供：2.3.0，自 2.5.0 起穩定

</td>
</tr>

<tr filter="stable">
<td>

**穩定版**

</td>
<td>

**改進編譯期常數**

* KEEP 提案：[improve-compile-time-constants.md](https://github.com/Kotlin/KEEP/blob/main/proposals/KEEP-0444-improve-compile-time-constants.md)
* YouTrack 問題：[KT-22505](https://youtrack.jetbrains.com/issue/KT-22505)
* 自此版本起提供：2.4.0，自 2.5.0 起穩定

</td>
</tr>

<tr filter="stable">
<td>

**穩定版**

</td>
<td>

**版本多載 (Version overloading)**

* KEEP 提案：[version-overloading.md](https://github.com/Kotlin/KEEP/blob/version-overloading-proposal/proposals/version-overloading.md)
* YouTrack 問題：[KT-86090](https://youtrack.jetbrains.com/issue/KT-86090)
* 自此版本起提供：2.4.0，自 2.5.0 起穩定

</td>
</tr>

<tr filter="stable">
<td>

**穩定版**

</td>
<td>

**Context 參數：支援上下文相關的宣告**

* KEEP 提案：[context-parameters.md](https://github.com/Kotlin/KEEP/blob/context-parameters/proposals/context-parameters.md)
* YouTrack 問題：[KT-10468](https://youtrack.jetbrains.com/issue/KT-10468)
* 自此版本起提供：2.2.0，自 2.4.0 起穩定

</td>
</tr>

<tr filter="stable">
<td>

**穩定版**

</td>
<td>

**改進屬性上的註解使用處目標 (use-site targets)**

* KEEP 提案：[Improvements to annotation use-site targets on properties](https://github.com/Kotlin/KEEP/blob/main/proposals/KEEP-0402-annotation-target-in-properties.md)
* YouTrack 問題：[KT-73255](https://youtrack.jetbrains.com/issue/KT-73255)
* 自此版本起提供：2.2.0，自 2.4.0 起穩定

</td>
</tr>

<tr filter="stable">
<td width="200">

**穩定版**

</td>
<td>

**明確的支援欄位 (Explicit backing fields)**

* KEEP 提案：[explicit-backing-fields.md](https://github.com/Kotlin/KEEP/blob/explicit-backing-fields/proposals/explicit-backing-fields.md)
* YouTrack 問題：[KT-14663](https://youtrack.jetbrains.com/issue/KT-14663)
* 自此版本起提供：2.3.0，自 2.4.0 起穩定

</td>
</tr>

<tr filter="stable">
<td>

**穩定版**

</td>
<td>

**Uuid**

* KEEP 提案：[uuid.md](https://github.com/Kotlin/KEEP/blob/uuid/proposals/stdlib/uuid.md)
* YouTrack 問題：[KT-31880](https://youtrack.jetbrains.com/issue/KT-31880)
* 自此版本起提供：2.0.20，自 2.4.0 起穩定

</td>
</tr>

<tr filter="stable">
<td width="200">

**穩定版**

</td>
<td>

**基於資料流的窮舉性檢查 (Data flow-based exhaustiveness checking)**

* KEEP 提案：[dfa-exhaustiveness.md](https://github.com/Kotlin/KEEP/blob/main/proposals/KEEP-0442-dfa-exhaustiveness.md)
* YouTrack 問題：[KT-8781](https://youtrack.jetbrains.com/issue/KT-8781)
* 自此版本起提供：2.2.20，自 2.3.0 起穩定

</td>
</tr>

<tr filter="stable">
<td>

**穩定版**

</td>
<td>

**巢狀（非捕獲）型別別名**

* KEEP 提案：[Nested (non-capturing) type aliases](https://github.com/Kotlin/KEEP/blob/master/proposals/nested-typealias.md)
* YouTrack 問題：[KT-45285](https://youtrack.jetbrains.com/issue/KT-45285)
* 自此版本起提供：2.2.0，自 2.3.0 起穩定

</td>
</tr>

<tr filter="stable">
<td>

**穩定版**

</td>
<td>

**kotlin.time.Instant**

* KEEP 提案：[Instant and Clock](https://github.com/Kotlin/KEEP/blob/master/proposals/stdlib/instant.md)
* YouTrack 問題：[KT-80778](https://youtrack.jetbrains.com/issue/KT-80778)
* 自此版本起提供：2.1.0，自 2.3.0 起穩定

</td>
</tr>

<tr filter="stable">
<td>

**穩定版**

</td>
<td>

**帶主詞 when 中的 Guard 條件**

* KEEP 提案：[guards.md](https://github.com/Kotlin/KEEP/blob/guards/proposals/guards.md)
* YouTrack 問題：[KT-13626](https://youtrack.jetbrains.com/issue/KT-13626)
* 自此版本起提供：2.2.0

</td>
</tr>

<tr filter="stable">
<td>

**穩定版**

</td>
<td>

**多美元符號插值 (Multidollar interpolation)：改進字串常值中 `$` 的處理**

* KEEP 提案：[dollar-escape.md](https://github.com/Kotlin/KEEP/blob/master/proposals/dollar-escape.md)
* YouTrack 問題：[KT-2425](https://youtrack.jetbrains.com/issue/KT-2425)
* 自此版本起提供：2.2.0

</td>
</tr>

<tr filter="stable">
<td>

**穩定版**

</td>
<td>

**非區域 `break` 與 `continue`**

* KEEP 提案：[break-continue-in-inline-lambdas.md](https://github.com/Kotlin/KEEP/blob/master/proposals/break-continue-in-inline-lambdas.md)
* YouTrack 問題：[KT-1436](https://youtrack.jetbrains.com/issue/KT-1436)
* 自此版本起提供：2.2.0

</td>
</tr>

<tr filter="stable">
<td>

**穩定版**

</td>
<td>

**穩定化的 `@SubclassOptInRequired`**

* KEEP 提案：[subclass-opt-in-required.md](https://github.com/Kotlin/KEEP/blob/master/proposals/subclass-opt-in-required.md)
* YouTrack 問題：[KT-54617](https://youtrack.jetbrains.com/issue/KT-54617)
* 自此版本起提供：2.1.0

</td>
</tr>

<tr filter="stable">
<td width="200">

**穩定版**

</td>
<td>

**`Enum.entries`：`Enum.values()` 的高效替代方案**

* KEEP 提案：[enum-entries.md](https://github.com/Kotlin/KEEP/blob/master/proposals/enum-entries.md)
* YouTrack 問題：[KT-48872](https://youtrack.jetbrains.com/issue/KT-48872)
* 自此版本起提供：2.0.0

</td>
</tr>

<tr filter="stable">
<td>

**穩定版**

</td>
<td>

**Data 物件**

* KEEP 提案：[data-objects.md](https://github.com/Kotlin/KEEP/blob/master/proposals/data-objects.md)
* YouTrack 問題：[KT-4107](https://youtrack.jetbrains.com/issue/KT-4107)
* 自此版本起提供：1.9.0

</td>
</tr>

<tr filter="stable">
<td>

**穩定版**

</td>
<td>

**RangeUntil 運算子 `..<`**

* KEEP 提案：[open-ended-ranges.md](https://github.com/kotlin/KEEP/blob/open-ended-ranges/proposals/open-ended-ranges.md)
* YouTrack 問題：[KT-15613](https://youtrack.jetbrains.com/issue/KT-15613)
* 自此版本起提供：1.7.20

</td>
</tr>

<tr filter="stable">
<td>

**穩定版**

</td>
<td>

**絕對非空型別 (Definitely non-nullable types)**

* KEEP 提案：[definitely-non-nullable-types.md](https://github.com/Kotlin/KEEP/blob/master/proposals/definitely-non-nullable-types.md)
* YouTrack 問題：[KT-26245](https://youtrack.jetbrains.com/issue/KT-26245)
* 自此版本起提供：1.7.0

</td>
</tr>

<!-- END OF STABLE BLOCK -->

<!-- REVOKED BLOCK -->

<tr filter="revoked">
<td width="200">

**已撤銷**

</td>
<td>

**Context receiver**

* KEEP 提案：[context-receivers.md](https://github.com/Kotlin/KEEP/blob/master/proposals/context-receivers.md)
* YouTrack 問題：[KT-10468](https://youtrack.jetbrains.com/issue/KT-10468)
* 已被 [context-parameters.md](https://github.com/Kotlin/KEEP/blob/context-parameters/proposals/context-parameters.md) 取代

</td>
</tr>

<tr filter="revoked">
<td>

**已撤銷**

</td>
<td>

**Java 合成屬性參照 (Java synthetic property references)**

* KEEP 提案：[references-to-java-synthetic-properties.md](https://github.com/Kotlin/KEEP/blob/master/proposals/references-to-java-synthetic-properties.md)
* YouTrack 問題：[KT-8575](https://youtrack.jetbrains.com/issue/KT-8575)

</td>
</tr>

</table>
</snippet>

<!-- END OF REVOKED BLOCK -->

</tab>

<tab id="exploration-and-design" title="探索與設計">

<table style="header-column">

<!-- the first td element should have the width="200" attribute -->

<!-- EXPLORATION AND DESIGN BLOCK -->

<tr filter="exploration-and-design">
<td width="200">

**探索與設計**

</td>
<td>

**支援不可變性 (Support immutability)**

* KEEP 筆記：[immutability](https://github.com/Kotlin/KEEP/blob/master/notes/value-classes.md#immutability-and-value-classes)
* YouTrack 問題：[KT-77734](https://youtrack.jetbrains.com/issue/KT-77734)

</td>
</tr>

<!-- END OF EXPLORATION AND DESIGN BLOCK -->

<!-- KEEP DISCUSSION BLOCK -->

<!-- END OF KEEP DISCUSSION BLOCK -->

<!-- IN PREVIEW BLOCK -->

<!-- END OF IN PREVIEW BLOCK -->

<!-- STABLE BLOCK -->

<!-- END OF STABLE BLOCK -->

<!-- REVOKED BLOCK -->

</table>

</tab>

<tab id="keep-preparation" title="KEEP 討論">

<table style="header-column">

<!-- the first td element should have the width="200" attribute -->

<!-- EXPLORATION AND DESIGN BLOCK -->

<!-- END OF EXPLORATION AND DESIGN BLOCK -->

<!-- KEEP DISCUSSION BLOCK -->

<tr filter="keep">
<td width="200">

**KEEP 討論**

</td>
<td>

**`CoroutineContext` 作為 context 參數**

* KEEP 提案：[CoroutineContext-context-parameter.md](https://github.com/Kotlin/KEEP/blob/main/proposals/KEEP-0443-suspend-CoroutineContext-context-parameter.md)
* YouTrack 問題：[KT-15555](https://youtrack.jetbrains.com/issue/KT-15555)

</td>
</tr>

<tr filter="keep">
<td>

**KEEP 討論**

</td>
<td>

**豐富錯誤 (Rich Errors)：動機與原理**

* KEEP 提案：[rich-errors-motivation.md](https://github.com/Kotlin/KEEP/blob/main/proposals/KEEP-0441-rich-errors-motivation.md)
* YouTrack 問題：[KT-68296](https://youtrack.jetbrains.com/issue/KT-68296)

</td>
</tr>

<tr filter="keep">
<td>

**KEEP 討論**

</td>
<td>

**精簡 KDoc 歧義連結**

* KEEP 提案：[streamline-KDoc-ambiguity-references.md](https://github.com/Kotlin/KEEP/blob/kdoc/Streamline-KDoc-ambiguity-references/proposals/kdoc/streamline-KDoc-ambiguity-references.md)
* GitHub 問題：[dokka/#3451](https://github.com/Kotlin/dokka/issues/3451)、[dokka/#3179](https://github.com/Kotlin/dokka/issues/3179)、[dokka/#3334](https://github.com/Kotlin/dokka/issues/3334)

</td>
</tr>

<tr filter="keep">
<td>

**KEEP 討論**

</td>
<td>

**KDoc 中擴充連結的解析**

* KEEP 提案：[links-to-extensions.md](https://github.com/Kotlin/KEEP/blob/kdoc/extension-links/proposals/kdoc/links-to-extensions.md)
* GitHub 問題：[dokka/#3555](https://github.com/Kotlin/dokka/issues/3555)

</td>
</tr>

<!-- END OF KEEP DISCUSSION BLOCK -->

<!-- IN PREVIEW BLOCK -->

<!-- END OF IN PREVIEW BLOCK -->

<!-- STABLE BLOCK -->

<!-- END OF STABLE BLOCK -->

<!-- REVOKED BLOCK -->

</table>

</tab>

<tab id="in-preview" title="預覽中">

<table style="header-column">

<!-- the first td element should have the width="200" attribute -->

<!-- EXPLORATION AND DESIGN BLOCK -->

<!-- END OF EXPLORATION AND DESIGN BLOCK -->

<!-- KEEP DISCUSSION BLOCK -->

<!-- END OF KEEP DISCUSSION BLOCK -->

<!-- IN PREVIEW BLOCK -->

<tr filter="in-preview">
<td width="200">

**預覽中**

</td>
<td>

**Kotlin companion 區塊與擴充 (statics)**

* KEEP 提案：[companion-blocks.md](https://github.com/Kotlin/KEEP/blob/main/proposals/KEEP-0449-companions-block-extension.md)
* YouTrack 問題：[KT-11968](https://youtrack.jetbrains.com/issue/KT-11968)
* 穩定度等級：[實驗性](components-stability.md#stability-levels-explained)
* 自此版本起提供：2.5.0

</td>
</tr>

<tr filter="in-preview">
<td>

**預覽中**

</td>
<td>

**完整 Value Class**

* KEEP 提案：[better-immutability-value-classes-MFVC.md](https://github.com/Kotlin/KEEP/blob/main/proposals/KEEP-0454-better-immutability-value-classes-MFVC.md)
* YouTrack 問題：[KT-77734](https://youtrack.jetbrains.com/issue/KT-77734)
* 穩定度等級：[實驗性](components-stability.md#stability-levels-explained)
* 自此版本起提供：2.5.0

</td>
</tr>

<tr filter="in-preview">
<td>

**預覽中**

</td>
<td>

**結構類別的嚴格相等性檢查**

* KEEP 提案：[equals.md](https://github.com/Kotlin/KEEP/blob/main/proposals/KEEP-0456-equals.md)
* YouTrack 問題：[KT-83683](https://youtrack.jetbrains.com/issue/KT-83683)
* 穩定度等級：[實驗性](components-stability.md#stability-levels-explained)
* 自此版本起提供：2.5.0

</td>
</tr>

<tr filter="in-preview">
<td>

**預覽中**

</td>
<td>

**集合常值 (Collection literals)**

* KEEP 提案：[collection-literals.md](https://github.com/Kotlin/KEEP/blob/main/proposals/KEEP-0416-collection-literals.md)
* YouTrack 問題：[KT-43871](https://youtrack.jetbrains.com/issue/KT-43871)
* 穩定度等級：[實驗性](components-stability.md#stability-levels-explained)
* 自此版本起提供：2.4.0

</td>
</tr>

<tr filter="in-preview">
<td>

**預覽中**

</td>
<td>

**上下文相關的解析 (Context-sensitive resolution)**

* KEEP 提案：[context-sensitive-resolution.md](https://github.com/Kotlin/KEEP/blob/improved-resolution-expected-type/proposals/context-sensitive-resolution.md)
* YouTrack 問題：[KT-16768](https://youtrack.jetbrains.com/issue/KT-16768)
* 穩定度等級：[實驗性](components-stability.md#stability-levels-explained)
* 自此版本起提供：2.2.0

</td>
</tr>

<tr filter="in-preview">
<td>

**預覽中**

</td>
<td>

**在 JVM 中公開已裝箱的 inline value class**

* KEEP 提案：[jvm-expose-boxed.md](https://github.com/Kotlin/KEEP/blob/jvm-expose-boxed/proposals/jvm-expose-boxed.md)
* YouTrack 問題：[KT-28135](https://youtrack.jetbrains.com/issue/KT-28135)
* 穩定度等級：[實驗性](components-stability.md#stability-levels-explained)
* 自此版本起提供：2.2.0

</td>
</tr>

<tr filter="in-preview">
<td>

**預覽中**

</td>
<td>

**通用 Atomics 與 Atomic 陣列**

* KEEP 提案：[Common atomics](https://github.com/Kotlin/KEEP/blob/main/proposals/stdlib/KEEP-0398-common-atomics.md)
* YouTrack 問題：[KT-62423](https://youtrack.jetbrains.com/issue/KT-62423)
* 穩定度等級：[實驗性](components-stability.md#stability-levels-explained)
* 自此版本起提供：2.2.0

</td>
</tr>

<tr filter="in-preview">
<td>

**預覽中**

</td>
<td>

**KMP Kotlin 到 Java 的直接具體化 (direct actualization)**

* KEEP 提案：[kmp-kotlin-to-java-direct-actualization.md](https://github.com/Kotlin/KEEP/blob/kotlin-to-java-direct-actualization/proposals/kmp-kotlin-to-java-direct-actualization.md)
* YouTrack 問題：[KT-67202](https://youtrack.jetbrains.com/issue/KT-67202)
* 穩定度等級：[實驗性](components-stability.md#stability-levels-explained)
* 自此版本起提供：2.1.0

</td>
</tr>

<!-- END OF IN PREVIEW BLOCK -->

<!-- STABLE BLOCK -->

<!-- END OF STABLE BLOCK -->

<!-- REVOKED BLOCK -->

</table>

</tab>

<tab id="stable" title="穩定版">

<table style="header-column">

<!-- the first td element should have the width="200" attribute -->

<!-- EXPLORATION AND DESIGN BLOCK -->

<!-- END OF EXPLORATION AND DESIGN BLOCK -->

<!-- KEEP DISCUSSION BLOCK -->

<!-- END OF KEEP DISCUSSION BLOCK -->

<!-- IN PREVIEW BLOCK -->

<!-- END OF IN PREVIEW BLOCK -->

<!-- STABLE BLOCK -->

<tr filter="stable">
<td width="200">

**穩定版**

</td>
<td>

**基於名稱的解構 (Name-based destructuring)**

* KEEP 提案：[name-based-destructuring.md](https://github.com/Kotlin/KEEP/blob/name-based-destructuring/proposals/name-based-destructuring.md)
* YouTrack 問題：[KT-19627](https://youtrack.jetbrains.com/issue/KT-19627)
* 自此版本起提供：2.3.20，自 2.5.0 起穩定

</td>
</tr>

<tr filter="stable">
<td>

**穩定版**

</td>
<td>

**未使用的傳回值檢查器**

* KEEP 提案：[unused-return-value-checker.md](https://github.com/Kotlin/KEEP/blob/underscore-for-unused-local/proposals/unused-return-value-checker.md)
* YouTrack 問題：[KT-12719](https://youtrack.jetbrains.com/issue/KT-12719)
* 自此版本起提供：2.3.0，自 2.5.0 起穩定

</td>
</tr>

<tr filter="stable">
<td>

**穩定版**

</td>
<td>

**改進編譯期常數**

* KEEP 提案：[improve-compile-time-constants.md](https://github.com/Kotlin/KEEP/blob/main/proposals/KEEP-0444-improve-compile-time-constants.md)
* YouTrack 問題：[KT-22505](https://youtrack.jetbrains.com/issue/KT-22505)
* 自此版本起提供：2.4.0，自 2.5.0 起穩定

</td>
</tr>

<tr filter="stable">
<td>

**穩定版**

</td>
<td>

**版本多載 (Version overloading)**

* KEEP 提案：[version-overloading.md](https://github.com/Kotlin/KEEP/blob/version-overloading-proposal/proposals/version-overloading.md)
* YouTrack 問題：[KT-86090](https://youtrack.jetbrains.com/issue/KT-86090)
* 自此版本起提供：2.4.0，自 2.5.0 起穩定

</td>
</tr>

<tr filter="stable">
<td>

**穩定版**

</td>
<td>

**Context 參數：支援上下文相關的宣告**

* KEEP 提案：[context-parameters.md](https://github.com/Kotlin/KEEP/blob/context-parameters/proposals/context-parameters.md)
* YouTrack 問題：[KT-10468](https://youtrack.jetbrains.com/issue/KT-10468)
* 自此版本起提供：2.2.0，自 2.4.0 起穩定

</td>
</tr>

<tr filter="stable">
<td>

**穩定版**

</td>
<td>

**改進屬性上的註解使用處目標 (use-site targets)**

* KEEP 提案：[Improvements to annotation use-site targets on properties](https://github.com/Kotlin/KEEP/blob/main/proposals/KEEP-0402-annotation-target-in-properties.md)
* YouTrack 問題：[KT-73255](https://youtrack.jetbrains.com/issue/KT-73255)
* 自此版本起提供：2.2.0，自 2.4.0 起穩定

</td>
</tr>

<tr filter="stable">
<td width="200">

**穩定版**

</td>
<td>

**明確的支援欄位 (Explicit backing fields)**

* KEEP 提案：[explicit-backing-fields.md](https://github.com/Kotlin/KEEP/blob/explicit-backing-fields/proposals/explicit-backing-fields.md)
* YouTrack 問題：[KT-14663](https://youtrack.jetbrains.com/issue/KT-14663)
* 自此版本起提供：2.3.0，自 2.4.0 起穩定

</td>
</tr>

<tr filter="stable">
<td>

**穩定版**

</td>
<td>

**Uuid**

* KEEP 提案：[uuid.md](https://github.com/Kotlin/KEEP/blob/uuid/proposals/stdlib/uuid.md)
* YouTrack 問題：[KT-31880](https://youtrack.jetbrains.com/issue/KT-31880)
* 自此版本起提供：2.0.20，自 2.4.0 起穩定

</td>
</tr>

<tr filter="stable">
<td width="200">

**穩定版**

</td>
<td>

**基於資料流的窮舉性檢查 (Data flow-based exhaustiveness checking)**

* KEEP 提案：[dfa-exhaustiveness.md](https://github.com/Kotlin/KEEP/blob/main/proposals/KEEP-0442-dfa-exhaustiveness.md)
* YouTrack 問題：[KT-8781](https://youtrack.jetbrains.com/issue/KT-8781)
* 自此版本起提供：2.2.20，自 2.3.0 起穩定

</td>
</tr>

<tr filter="stable">
<td>

**穩定版**

</td>
<td>

**巢狀（非捕獲）型別別名**

* KEEP 提案：[Nested (non-capturing) type aliases](https://github.com/Kotlin/KEEP/blob/master/proposals/nested-typealias.md)
* YouTrack 問題：[KT-45285](https://youtrack.jetbrains.com/issue/KT-45285)
* 自此版本起提供：2.2.0，自 2.3.0 起穩定

</td>
</tr>

<tr filter="stable">
<td>

**穩定版**

</td>
<td>

**kotlin.time.Instant**

* KEEP 提案：[Instant and Clock](https://github.com/Kotlin/KEEP/blob/master/proposals/stdlib/instant.md)
* YouTrack 問題：[KT-80778](https://youtrack.jetbrains.com/issue/KT-80778)
* 自此版本起提供：2.1.0，自 2.3.0 起穩定

</td>
</tr>

<tr filter="stable">
<td>

**穩定版**

</td>
<td>

**帶主詞 when 中的 Guard 條件**

* KEEP 提案：[guards.md](https://github.com/Kotlin/KEEP/blob/guards/proposals/guards.md)
* YouTrack 問題：[KT-13626](https://youtrack.jetbrains.com/issue/KT-13626)
* 自此版本起提供：2.2.0

</td>
</tr>

<tr filter="stable">
<td>

**穩定版**

</td>
<td>

**多美元符號插值 (Multidollar interpolation)：改進字串常值中 `$` 的處理**

* KEEP 提案：[dollar-escape.md](https://github.com/Kotlin/KEEP/blob/master/proposals/dollar-escape.md)
* YouTrack 問題：[KT-2425](https://youtrack.jetbrains.com/issue/KT-2425)
* 自此版本起提供：2.2.0

</td>
</tr>

<tr filter="stable">
<td>

**穩定版**

</td>
<td>

**非區域 `break` 與 `continue`**

* KEEP 提案：[break-continue-in-inline-lambdas.md](https://github.com/Kotlin/KEEP/blob/master/proposals/break-continue-in-inline-lambdas.md)
* YouTrack 問題：[KT-1436](https://youtrack.jetbrains.com/issue/KT-1436)
* 自此版本起提供：2.2.0

</td>
</tr>

<tr filter="stable">
<td>

**穩定版**

</td>
<td>

**穩定化的 `@SubclassOptInRequired`**

* KEEP 提案：[subclass-opt-in-required.md](https://github.com/Kotlin/KEEP/blob/master/proposals/subclass-opt-in-required.md)
* YouTrack 問題：[KT-54617](https://youtrack.jetbrains.com/issue/KT-54617)
* 自此版本起提供：2.1.0

</td>
</tr>

<tr filter="stable">
<td width="200">

**穩定版**

</td>
<td>

**`Enum.entries`：`Enum.values()` 的高效替代方案**

* KEEP 提案：[enum-entries.md](https://github.com/Kotlin/KEEP/blob/master/proposals/enum-entries.md)
* YouTrack 問題：[KT-48872](https://youtrack.jetbrains.com/issue/KT-48872)
* 自此版本起提供：2.0.0

</td>
</tr>

<tr filter="stable">
<td>

**穩定版**

</td>
<td>

**Data 物件**

* KEEP 提案：[data-objects.md](https://github.com/Kotlin/KEEP/blob/master/proposals/data-objects.md)
* YouTrack 問題：[KT-4107](https://youtrack.jetbrains.com/issue/KT-4107)
* 自此版本起提供：1.9.0

</td>
</tr>

<tr filter="stable">
<td>

**穩定版**

</td>
<td>

**RangeUntil 運算子 `..<`**

* KEEP 提案：[open-ended-ranges.md](https://github.com/kotlin/KEEP/blob/open-ended-ranges/proposals/open-ended-ranges.md)
* YouTrack 問題：[KT-15613](https://youtrack.jetbrains.com/issue/KT-15613)
* 自此版本起提供：1.7.20

</td>
</tr>

<tr filter="stable">
<td>

**穩定版**

</td>
<td>

**絕對非空型別 (Definitely non-nullable types)**

* KEEP 提案：[definitely-non-nullable-types.md](https://github.com/Kotlin/KEEP/blob/master/proposals/definitely-non-nullable-types.md)
* YouTrack 問題：[KT-26245](https://youtrack.jetbrains.com/issue/KT-26245)
* 自此版本起提供：1.7.0

</td>
</tr>

<!-- END OF STABLE BLOCK -->

<!-- REVOKED BLOCK -->

</table>

</tab>

<tab id="revoked" title="已撤銷">

<table style="header-column">

<!-- the first td element should have the width="200" attribute -->

<!-- EXPLORATION AND DESIGN BLOCK -->

<!-- END OF EXPLORATION AND DESIGN BLOCK -->

<!-- KEEP DISCUSSION BLOCK -->

<!-- END OF KEEP DISCUSSION BLOCK -->

<!-- IN PREVIEW BLOCK -->

<!-- END OF IN PREVIEW BLOCK -->

<!-- STABLE BLOCK -->

<!-- END OF STABLE BLOCK -->

<!-- REVOKED BLOCK -->

<tr filter="revoked">
<td width="200">

**已撤銷**

</td>
<td>

**Context receiver**

* KEEP 提案：[context-receivers.md](https://github.com/Kotlin/KEEP/blob/master/proposals/context-receivers.md)
* YouTrack 問題：[KT-10468](https://youtrack.jetbrains.com/issue/KT-10468)
* 已被 [context-parameters.md](https://github.com/Kotlin/KEEP/blob/context-parameters/proposals/context-parameters.md) 取代

</td>
</tr>

<tr filter="revoked">
<td>

**已撤銷**

</td>
<td>

**Java 合成屬性參照 (Java synthetic property references)**

* KEEP 提案：[references-to-java-synthetic-properties.md](https://github.com/Kotlin/KEEP/blob/master/proposals/references-to-java-synthetic-properties.md)
* YouTrack 問題：[KT-8575](https://youtrack.jetbrains.com/issue/KT-8575)

</td>
</tr>

</table>

</tab>
</tabs>