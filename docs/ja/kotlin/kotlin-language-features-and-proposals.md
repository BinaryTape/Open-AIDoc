[//]: # (title: Kotlin の言語機能とプロポーザル)

<web-summary>Kotlin 機能のライフサイクルについて解説します。このページには、Kotlin 言語機能と設計プロポーザルの全リストが含まれています。</web-summary>

JetBrains は実用的な設計指針に基づき、[Kotlin 言語の進化の原則](kotlin-evolution-principles.md)に従って Kotlin 言語を進化させています。

> 言語機能のプロポーザルは Kotlin 1.7.0 以降のものが掲載されています。
> 
> 言語機能のステータスに関する説明は、
> [Kotlin の進化の原則に関するドキュメント](kotlin-evolution-principles.md#pre-stable-features)を参照してください。
> 
{style="note"}

<tabs>
<tab id="all-proposals" title="すべて">

<!-- <include element-id="all-proposals" from="all-proposals.topic"/> -->

<snippet id="source">
<table style="header-column">

<!-- the first td element should have the width="200" attribute -->

<!-- EXPLORATION AND DESIGN BLOCK -->

<tr filter="exploration-and-design">
<td width="200">

**検討および設計**

</td>
<td>

**不変性のサポート (Support immutability)**

* KEEP ノート: [immutability](https://github.com/Kotlin/KEEP/blob/master/notes/value-classes.md#immutability-and-value-classes)
* YouTrack イシュー: [KT-77734](https://youtrack.jetbrains.com/issue/KT-77734)

</td>
</tr>

<!-- END OF EXPLORATION AND DESIGN BLOCK -->

<!-- KEEP DISCUSSION BLOCK -->

<tr filter="keep">
<td width="200">

**KEEP の議論**

</td>
<td>

**コンテキストパラメータとしての `CoroutineContext` (`CoroutineContext` as context parameter)**

* KEEP プロポーザル: [CoroutineContext-context-parameter.md](https://github.com/Kotlin/KEEP/blob/main/proposals/KEEP-0443-suspend-CoroutineContext-context-parameter.md)
* YouTrack イシュー: [KT-15555](https://youtrack.jetbrains.com/issue/KT-15555)

</td>
</tr>

<tr filter="keep">
<td>

**KEEP の議論**

</td>
<td>

**Rich Errors: 動機と理論的根拠 (Rich Errors: motivation and rationale)**

* KEEP プロポーザル: [rich-errors-motivation.md](https://github.com/Kotlin/KEEP/blob/main/proposals/KEEP-0441-rich-errors-motivation.md)
* YouTrack イシュー: [KT-68296](https://youtrack.jetbrains.com/issue/KT-68296)

</td>
</tr>

<tr filter="keep">
<td>

**KEEP の議論**

</td>
<td>

**KDoc における曖昧なリンクの合理化 (Streamline KDoc ambiguity links)**

* KEEP プロポーザル: [streamline-KDoc-ambiguity-references.md](https://github.com/Kotlin/KEEP/blob/kdoc/Streamline-KDoc-ambiguity-references/proposals/kdoc/streamline-KDoc-ambiguity-references.md)
* GitHub イシュー: [dokka/#3451](https://github.com/Kotlin/dokka/issues/3451), [dokka/#3179](https://github.com/Kotlin/dokka/issues/3179), [dokka/#3334](https://github.com/Kotlin/dokka/issues/3334)

</td>
</tr>

<tr filter="keep">
<td>

**KEEP の議論**

</td>
<td>

**KDoc における拡張へのリンク解決 (Resolution of links to extensions in KDoc)**

* KEEP プロポーザル: [links-to-extensions.md](https://github.com/Kotlin/KEEP/blob/kdoc/extension-links/proposals/kdoc/links-to-extensions.md)
* GitHub イシュー: [dokka/#3555](https://github.com/Kotlin/dokka/issues/3555)

</td>
</tr>

<!-- END OF KEEP DISCUSSION BLOCK -->

<!-- IN PREVIEW BLOCK -->

<tr filter="in-preview">
<td width="200">

**プレビュー中**

</td>
<td>

**Kotlin のコンパニオンブロックと拡張 (静的メンバ) (Kotlin companion blocks and extensions (statics))**

* KEEP プロポーザル: [companion-blocks.md](https://github.com/Kotlin/KEEP/blob/main/proposals/KEEP-0449-companions-block-extension.md)
* YouTrack イシュー: [KT-11968](https://youtrack.jetbrains.com/issue/KT-11968)
* 安定性レベル: [Experimental](components-stability.md#stability-levels-explained)
* 導入バージョン: 2.5.0

</td>
</tr>

<tr filter="in-preview">
<td>

**プレビュー中**

</td>
<td>

**完全な値クラス (Full value classes)**

* KEEP プロポーザル: [better-immutability-value-classes-MFVC.md](https://github.com/Kotlin/KEEP/blob/main/proposals/KEEP-0454-better-immutability-value-classes-MFVC.md)
* YouTrack イシュー: [KT-77734](https://youtrack.jetbrains.com/issue/KT-77734)
* 安定性レベル: [Experimental](components-stability.md#stability-levels-explained)
* 導入バージョン: 2.5.0

</td>
</tr>

<tr filter="in-preview">
<td>

**プレビュー中**

</td>
<td>

**構造的クラスに対する厳密な等価性チェック (Strict equality checks for structural classes)**

* KEEP プロポーザル: [equals.md](https://github.com/Kotlin/KEEP/blob/main/proposals/KEEP-0456-equals.md)
* YouTrack イシュー: [KT-83683](https://youtrack.jetbrains.com/issue/KT-83683)
* 安定性レベル: [Experimental](components-stability.md#stability-levels-explained)
* 導入バージョン: 2.5.0

</td>
</tr>

<tr filter="in-preview">
<td>

**プレビュー中**

</td>
<td>

**コレクションリテラル (Collection literals)**

* KEEP プロポーザル: [collection-literals.md](https://github.com/Kotlin/KEEP/blob/main/proposals/KEEP-0416-collection-literals.md)
* YouTrack イシュー: [KT-43871](https://youtrack.jetbrains.com/issue/KT-43871)
* 安定性レベル: [Experimental](components-stability.md#stability-levels-explained)
* 導入バージョン: 2.4.0

</td>
</tr>

<tr filter="in-preview">
<td>

**プレビュー中**

</td>
<td>

**文脈依存の解決 (Context-sensitive resolution)**

* KEEP プロポーザル: [context-sensitive-resolution.md](https://github.com/Kotlin/KEEP/blob/improved-resolution-expected-type/proposals/context-sensitive-resolution.md)
* YouTrack イシュー: [KT-16768](https://youtrack.jetbrains.com/issue/KT-16768)
* 安定性レベル: [Experimental](components-stability.md#stability-levels-explained)
* 導入バージョン: 2.2.0

</td>
</tr>

<tr filter="in-preview">
<td>

**プレビュー中**

</td>
<td>

**JVM におけるボックス化されたインライン値クラスの公開 (Expose boxed inline value classes in JVM)**

* KEEP プロポーザル: [jvm-expose-boxed.md](https://github.com/Kotlin/KEEP/blob/jvm-expose-boxed/proposals/jvm-expose-boxed.md)
* YouTrack イシュー: [KT-28135](https://youtrack.jetbrains.com/issue/KT-28135)
* 安定性レベル: [Experimental](components-stability.md#stability-levels-explained)
* 導入バージョン: 2.2.0

</td>
</tr>

<tr filter="in-preview">
<td>

**プレビュー中**

</td>
<td>

**共通アトミックスおよびアトミック配列 (Common Atomics and Atomic Arrays)**

* KEEP プロポーザル: [Common atomics](https://github.com/Kotlin/KEEP/blob/main/proposals/stdlib/KEEP-0398-common-atomics.md)
* YouTrack イシュー: [KT-62423](https://youtrack.jetbrains.com/issue/KT-62423)
* 安定性レベル: [Experimental](components-stability.md#stability-levels-explained)
* 導入バージョン: 2.2.0

</td>
</tr>

<tr filter="in-preview">
<td>

**プレビュー中**

</td>
<td>

**KMP の Kotlin から Java への直接 actual 宣言 (KMP Kotlin-to-Java direct actualization)**

* KEEP プロポーザル: [kmp-kotlin-to-java-direct-actualization.md](https://github.com/Kotlin/KEEP/blob/kotlin-to-java-direct-actualization/proposals/kmp-kotlin-to-java-direct-actualization.md)
* YouTrack イシュー: [KT-67202](https://youtrack.jetbrains.com/issue/KT-67202)
* 安定性レベル: [Experimental](components-stability.md#stability-levels-explained)
* 導入バージョン: 2.1.0

</td>
</tr>

<!-- END OF IN PREVIEW BLOCK -->

<!-- STABLE BLOCK -->

<tr filter="stable">
<td width="200">

**安定版**

</td>
<td>

**名前ベースの分解 (Name-based destructuring)**

* KEEP プロポーザル: [name-based-destructuring.md](https://github.com/Kotlin/KEEP/blob/name-based-destructuring/proposals/name-based-destructuring.md)
* YouTrack イシュー: [KT-19627](https://youtrack.jetbrains.com/issue/KT-19627)
* 導入バージョン: 2.3.20、安定版: 2.5.0

</td>
</tr>

<tr filter="stable">
<td>

**安定版**

</td>
<td>

**未使用の戻り値チェッカー (Unused return value checker)**

* KEEP プロポーザル: [unused-return-value-checker.md](https://github.com/Kotlin/KEEP/blob/underscore-for-unused-local/proposals/unused-return-value-checker.md)
* YouTrack イシュー: [KT-12719](https://youtrack.jetbrains.com/issue/KT-12719)
* 導入バージョン: 2.3.0、安定版: 2.5.0

</td>
</tr>

<tr filter="stable">
<td>

**安定版**

</td>
<td>

**コンパイル時定数の改善 (Improve compile-time constants)**

* KEEP プロポーザル: [improve-compile-time-constants.md](https://github.com/Kotlin/KEEP/blob/main/proposals/KEEP-0444-improve-compile-time-constants.md)
* YouTrack イシュー: [KT-22505](https://youtrack.jetbrains.com/issue/KT-22505)
* 導入バージョン: 2.4.0、安定版: 2.5.0

</td>
</tr>

<tr filter="stable">
<td>

**安定版**

</td>
<td>

**バージョンオーバーロード (Version overloading)**

* KEEP プロポーザル: [version-overloading.md](https://github.com/Kotlin/KEEP/blob/version-overloading-proposal/proposals/version-overloading.md)
* YouTrack イシュー: [KT-86090](https://youtrack.jetbrains.com/issue/KT-86090)
* 導入バージョン: 2.4.0、安定版: 2.5.0

</td>
</tr>

<tr filter="stable">
<td>

**安定版**

</td>
<td>

**コンテキストパラメータ: コンテキスト依存宣言のサポート (Context parameters: support for context-dependent declarations)**

* KEEP プロポーザル: [context-parameters.md](https://github.com/Kotlin/KEEP/blob/context-parameters/proposals/context-parameters.md)
* YouTrack イシュー: [KT-10468](https://youtrack.jetbrains.com/issue/KT-10468)
* 導入バージョン: 2.2.0、安定版: 2.4.0

</td>
</tr>

<tr filter="stable">
<td>

**安定版**

</td>
<td>

**プロパティにおけるアノテーション使用箇所ターゲットの改善 (Improvements to annotation use-site targets on properties)**

* KEEP プロポーザル: [Improvements to annotation use-site targets on properties](https://github.com/Kotlin/KEEP/blob/main/proposals/KEEP-0402-annotation-target-in-properties.md)
* YouTrack イシュー: [KT-73255](https://youtrack.jetbrains.com/issue/KT-73255)
* 導入バージョン: 2.2.0、安定版: 2.4.0

</td>
</tr>

<tr filter="stable">
<td width="200">

**安定版**

</td>
<td>

**明示的なバッキングフィールド (Explicit backing fields)**

* KEEP プロポーザル: [explicit-backing-fields.md](https://github.com/Kotlin/KEEP/blob/explicit-backing-fields/proposals/explicit-backing-fields.md)
* YouTrack イシュー: [KT-14663](https://youtrack.jetbrains.com/issue/KT-14663)
* 導入バージョン: 2.3.0、安定版: 2.4.0

</td>
</tr>

<tr filter="stable">
<td>

**安定版**

</td>
<td>

**Uuid**

* KEEP プロポーザル: [uuid.md](https://github.com/Kotlin/KEEP/blob/uuid/proposals/stdlib/uuid.md)
* YouTrack イシュー: [KT-31880](https://youtrack.jetbrains.com/issue/KT-31880)
* 導入バージョン: 2.0.20、安定版: 2.4.0

</td>
</tr>

<tr filter="stable">
<td width="200">

**安定版**

</td>
<td>

**データフロー解析に基づく網羅性チェック (Data flow-based exhaustiveness checking)**

* KEEP プロポーザル: [dfa-exhaustiveness.md](https://github.com/Kotlin/KEEP/blob/main/proposals/KEEP-0442-dfa-exhaustiveness.md)
* YouTrack イシュー: [KT-8781](https://youtrack.jetbrains.com/issue/KT-8781)
* 導入バージョン: 2.2.20、安定版: 2.3.0

</td>
</tr>

<tr filter="stable">
<td>

**安定版**

</td>
<td>

**ネストされた（非キャプチャ）型エイリアス (Nested (non-capturing) type aliases)**

* KEEP プロポーザル: [Nested (non-capturing) type aliases](https://github.com/Kotlin/KEEP/blob/master/proposals/nested-typealias.md)
* YouTrack イシュー: [KT-45285](https://youtrack.jetbrains.com/issue/KT-45285)
* 導入バージョン: 2.2.0、安定版: 2.3.0

</td>
</tr>

<tr filter="stable">
<td>

**安定版**

</td>
<td>

**kotlin.time.Instant**

* KEEP プロポーザル: [Instant and Clock](https://github.com/Kotlin/KEEP/blob/master/proposals/stdlib/instant.md)
* YouTrack イシュー: [KT-80778](https://youtrack.jetbrains.com/issue/KT-80778)
* 導入バージョン: 2.1.0、安定版: 2.3.0

</td>
</tr>

<tr filter="stable">
<td>

**安定版**

</td>
<td>

**主語付き when におけるガード条件 (Guard conditions in when-with-subject)**

* KEEP プロポーザル: [guards.md](https://github.com/Kotlin/KEEP/blob/guards/proposals/guards.md)
* YouTrack イシュー: [KT-13626](https://youtrack.jetbrains.com/issue/KT-13626)
* 導入バージョン: 2.2.0

</td>
</tr>

<tr filter="stable">
<td>

**安定版**

</td>
<td>

**マルチダラー補間: 文字列リテラルにおける `$` の処理の改善 (Multidollar interpolation: improved handling of `$` in string literals)**

* KEEP プロポーザル: [dollar-escape.md](https://github.com/Kotlin/KEEP/blob/master/proposals/dollar-escape.md)
* YouTrack イシュー: [KT-2425](https://youtrack.jetbrains.com/issue/KT-2425)
* 導入バージョン: 2.2.0

</td>
</tr>

<tr filter="stable">
<td>

**安定版**

</td>
<td>

**非ローカルな `break` および `continue` (Non-local `break` and `continue`)**

* KEEP プロポーザル: [break-continue-in-inline-lambdas.md](https://github.com/Kotlin/KEEP/blob/master/proposals/break-continue-in-inline-lambdas.md)
* YouTrack イシュー: [KT-1436](https://youtrack.jetbrains.com/issue/KT-1436)
* 導入バージョン: 2.2.0

</td>
</tr>

<tr filter="stable">
<td>

**安定版**

</td>
<td>

**`@SubclassOptInRequired` の安定化 (Stabilized `@SubclassOptInRequired`)**

* KEEP プロポーザル: [subclass-opt-in-required.md](https://github.com/Kotlin/KEEP/blob/master/proposals/subclass-opt-in-required.md)
* YouTrack イシュー: [KT-54617](https://youtrack.jetbrains.com/issue/KT-54617)
* 導入バージョン: 2.1.0

</td>
</tr>

<tr filter="stable">
<td width="200">

**安定版**

</td>
<td>

**`Enum.entries`: `Enum.values()` の高パフォーマンスな代替 (`Enum.entries`: performant replacement of the `Enum.values()`)**

* KEEP プロポーザル: [enum-entries.md](https://github.com/Kotlin/KEEP/blob/master/proposals/enum-entries.md)
* YouTrack イシュー: [KT-48872](https://youtrack.jetbrains.com/issue/KT-48872)
* 導入バージョン: 2.0.0

</td>
</tr>

<tr filter="stable">
<td>

**安定版**

</td>
<td>

**データオブジェクト (Data objects)**

* KEEP プロポーザル: [data-objects.md](https://github.com/Kotlin/KEEP/blob/master/proposals/data-objects.md)
* YouTrack イシュー: [KT-4107](https://youtrack.jetbrains.com/issue/KT-4107)
* 導入バージョン: 1.9.0

</td>
</tr>

<tr filter="stable">
<td>

**安定版**

</td>
<td>

**RangeUntil 演算子 `..<` (RangeUntil operator `..<`)**

* KEEP プロポーザル: [open-ended-ranges.md](https://github.com/kotlin/KEEP/blob/open-ended-ranges/proposals/open-ended-ranges.md)
* YouTrack イシュー: [KT-15613](https://youtrack.jetbrains.com/issue/KT-15613)
* 導入バージョン: 1.7.20

</td>
</tr>

<tr filter="stable">
<td>

**安定版**

</td>
<td>

**厳密に null 非許容な型 (Definitely non-nullable types)**

* KEEP プロポーザル: [definitely-non-nullable-types.md](https://github.com/Kotlin/KEEP/blob/master/proposals/definitely-non-nullable-types.md)
* YouTrack イシュー: [KT-26245](https://youtrack.jetbrains.com/issue/KT-26245)
* 導入バージョン: 1.7.0

</td>
</tr>

<!-- END OF STABLE BLOCK -->

<!-- REVOKED BLOCK -->

<tr filter="revoked">
<td width="200">

**撤回済み**

</td>
<td>

**コンテキストレシーバー (Context receivers)**

* KEEP プロポーザル: [context-receivers.md](https://github.com/Kotlin/KEEP/blob/master/proposals/context-receivers.md)
* YouTrack イシュー: [KT-10468](https://youtrack.jetbrains.com/issue/KT-10468)
* [context-parameters.md](https://github.com/Kotlin/KEEP/blob/context-parameters/proposals/context-parameters.md) に置き換え

</td>
</tr>

<tr filter="revoked">
<td>

**撤回済み**

</td>
<td>

**Java 合成プロパティへの参照 (Java synthetic property references)**

* KEEP プロポーザル: [references-to-java-synthetic-properties.md](https://github.com/Kotlin/KEEP/blob/master/proposals/references-to-java-synthetic-properties.md)
* YouTrack イシュー: [KT-8575](https://youtrack.jetbrains.com/issue/KT-8575)

</td>
</tr>

</table>
</snippet>

<!-- END OF REVOKED BLOCK -->

</tab>

<tab id="exploration-and-design" title="検討および設計">

<table style="header-column">

<!-- the first td element should have the width="200" attribute -->

<!-- EXPLORATION AND DESIGN BLOCK -->

<tr filter="exploration-and-design">
<td width="200">

**検討および設計**

</td>
<td>

**不変性のサポート (Support immutability)**

* KEEP ノート: [immutability](https://github.com/Kotlin/KEEP/blob/master/notes/value-classes.md#immutability-and-value-classes)
* YouTrack イシュー: [KT-77734](https://youtrack.jetbrains.com/issue/KT-77734)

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

<tab id="keep-preparation" title="KEEP の議論">

<table style="header-column">

<!-- the first td element should have the width="200" attribute -->

<!-- EXPLORATION AND DESIGN BLOCK -->

<!-- END OF EXPLORATION AND DESIGN BLOCK -->

<!-- KEEP DISCUSSION BLOCK -->

<tr filter="keep">
<td width="200">

**KEEP の議論**

</td>
<td>

**コンテキストパラメータとしての `CoroutineContext` (`CoroutineContext` as context parameter)**

* KEEP プロポーザル: [CoroutineContext-context-parameter.md](https://github.com/Kotlin/KEEP/blob/main/proposals/KEEP-0443-suspend-CoroutineContext-context-parameter.md)
* YouTrack イシュー: [KT-15555](https://youtrack.jetbrains.com/issue/KT-15555)

</td>
</tr>

<tr filter="keep">
<td>

**KEEP の議論**

</td>
<td>

**Rich Errors: 動機と理論的根拠 (Rich Errors: motivation and rationale)**

* KEEP プロポーザル: [rich-errors-motivation.md](https://github.com/Kotlin/KEEP/blob/main/proposals/KEEP-0441-rich-errors-motivation.md)
* YouTrack イシュー: [KT-68296](https://youtrack.jetbrains.com/issue/KT-68296)

</td>
</tr>

<tr filter="keep">
<td>

**KEEP の議論**

</td>
<td>

**KDoc における曖昧なリンクの合理化 (Streamline KDoc ambiguity links)**

* KEEP プロポーザル: [streamline-KDoc-ambiguity-references.md](https://github.com/Kotlin/KEEP/blob/kdoc/Streamline-KDoc-ambiguity-references/proposals/kdoc/streamline-KDoc-ambiguity-references.md)
* GitHub イシュー: [dokka/#3451](https://github.com/Kotlin/dokka/issues/3451), [dokka/#3179](https://github.com/Kotlin/dokka/issues/3179), [dokka/#3334](https://github.com/Kotlin/dokka/issues/3334)

</td>
</tr>

<tr filter="keep">
<td>

**KEEP の議論**

</td>
<td>

**KDoc における拡張へのリンク解決 (Resolution of links to extensions in KDoc)**

* KEEP プロポーザル: [links-to-extensions.md](https://github.com/Kotlin/KEEP/blob/kdoc/extension-links/proposals/kdoc/links-to-extensions.md)
* GitHub イシュー: [dokka/#3555](https://github.com/Kotlin/dokka/issues/3555)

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

<tab id="in-preview" title="プレビュー中">

<table style="header-column">

<!-- the first td element should have the width="200" attribute -->

<!-- EXPLORATION AND DESIGN BLOCK -->

<!-- END OF EXPLORATION AND DESIGN BLOCK -->

<!-- KEEP DISCUSSION BLOCK -->

<!-- END OF KEEP DISCUSSION BLOCK -->

<!-- IN PREVIEW BLOCK -->

<tr filter="in-preview">
<td width="200">

**プレビュー中**

</td>
<td>

**Kotlin のコンパニオンブロックと拡張 (静的メンバ) (Kotlin companion blocks and extensions (statics))**

* KEEP プロポーザル: [companion-blocks.md](https://github.com/Kotlin/KEEP/blob/main/proposals/KEEP-0449-companions-block-extension.md)
* YouTrack イシュー: [KT-11968](https://youtrack.jetbrains.com/issue/KT-11968)
* 安定性レベル: [Experimental](components-stability.md#stability-levels-explained)
* 導入バージョン: 2.5.0

</td>
</tr>

<tr filter="in-preview">
<td>

**プレビュー中**

</td>
<td>

**完全な値クラス (Full value classes)**

* KEEP プロポーザル: [better-immutability-value-classes-MFVC.md](https://github.com/Kotlin/KEEP/blob/main/proposals/KEEP-0454-better-immutability-value-classes-MFVC.md)
* YouTrack イシュー: [KT-77734](https://youtrack.jetbrains.com/issue/KT-77734)
* 安定性レベル: [Experimental](components-stability.md#stability-levels-explained)
* 導入バージョン: 2.5.0

</td>
</tr>

<tr filter="in-preview">
<td>

**プレビュー中**

</td>
<td>

**構造的クラスに対する厳密な等価性チェック (Strict equality checks for structural classes)**

* KEEP プロポーザル: [equals.md](https://github.com/Kotlin/KEEP/blob/main/proposals/KEEP-0456-equals.md)
* YouTrack イシュー: [KT-83683](https://youtrack.jetbrains.com/issue/KT-83683)
* 安定性レベル: [Experimental](components-stability.md#stability-levels-explained)
* 導入バージョン: 2.5.0

</td>
</tr>

<tr filter="in-preview">
<td>

**プレビュー中**

</td>
<td>

**コレクションリテラル (Collection literals)**

* KEEP プロポーザル: [collection-literals.md](https://github.com/Kotlin/KEEP/blob/main/proposals/KEEP-0416-collection-literals.md)
* YouTrack イシュー: [KT-43871](https://youtrack.jetbrains.com/issue/KT-43871)
* 安定性レベル: [Experimental](components-stability.md#stability-levels-explained)
* 導入バージョン: 2.4.0

</td>
</tr>

<tr filter="in-preview">
<td>

**プレビュー中**

</td>
<td>

**文脈依存の解決 (Context-sensitive resolution)**

* KEEP プロポーザル: [context-sensitive-resolution.md](https://github.com/Kotlin/KEEP/blob/improved-resolution-expected-type/proposals/context-sensitive-resolution.md)
* YouTrack イシュー: [KT-16768](https://youtrack.jetbrains.com/issue/KT-16768)
* 安定性レベル: [Experimental](components-stability.md#stability-levels-explained)
* 導入バージョン: 2.2.0

</td>
</tr>

<tr filter="in-preview">
<td>

**プレビュー中**

</td>
<td>

**JVM におけるボックス化されたインライン値クラスの公開 (Expose boxed inline value classes in JVM)**

* KEEP プロポーザル: [jvm-expose-boxed.md](https://github.com/Kotlin/KEEP/blob/jvm-expose-boxed/proposals/jvm-expose-boxed.md)
* YouTrack イシュー: [KT-28135](https://youtrack.jetbrains.com/issue/KT-28135)
* 安定性レベル: [Experimental](components-stability.md#stability-levels-explained)
* 導入バージョン: 2.2.0

</td>
</tr>

<tr filter="in-preview">
<td>

**プレビュー中**

</td>
<td>

**共通アトミックスおよびアトミック配列 (Common Atomics and Atomic Arrays)**

* KEEP プロポーザル: [Common atomics](https://github.com/Kotlin/KEEP/blob/main/proposals/stdlib/KEEP-0398-common-atomics.md)
* YouTrack イシュー: [KT-62423](https://youtrack.jetbrains.com/issue/KT-62423)
* 安定性レベル: [Experimental](components-stability.md#stability-levels-explained)
* 導入バージョン: 2.2.0

</td>
</tr>

<tr filter="in-preview">
<td>

**プレビュー中**

</td>
<td>

**KMP の Kotlin から Java への直接 actual 宣言 (KMP Kotlin-to-Java direct actualization)**

* KEEP プロポーザル: [kmp-kotlin-to-java-direct-actualization.md](https://github.com/Kotlin/KEEP/blob/kotlin-to-java-direct-actualization/proposals/kmp-kotlin-to-java-direct-actualization.md)
* YouTrack イシュー: [KT-67202](https://youtrack.jetbrains.com/issue/KT-67202)
* 安定性レベル: [Experimental](components-stability.md#stability-levels-explained)
* 導入バージョン: 2.1.0

</td>
</tr>

<!-- END OF IN PREVIEW BLOCK -->

<!-- STABLE BLOCK -->

<!-- END OF STABLE BLOCK -->

<!-- REVOKED BLOCK -->

</table>

</tab>

<tab id="stable" title="安定版">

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

**安定版**

</td>
<td>

**名前ベースの分解 (Name-based destructuring)**

* KEEP プロポーザル: [name-based-destructuring.md](https://github.com/Kotlin/KEEP/blob/name-based-destructuring/proposals/name-based-destructuring.md)
* YouTrack イシュー: [KT-19627](https://youtrack.jetbrains.com/issue/KT-19627)
* 導入バージョン: 2.3.20、安定版: 2.5.0

</td>
</tr>

<tr filter="stable">
<td>

**安定版**

</td>
<td>

**未使用の戻り値チェッカー (Unused return value checker)**

* KEEP プロポーザル: [unused-return-value-checker.md](https://github.com/Kotlin/KEEP/blob/underscore-for-unused-local/proposals/unused-return-value-checker.md)
* YouTrack イシュー: [KT-12719](https://youtrack.jetbrains.com/issue/KT-12719)
* 導入バージョン: 2.3.0、安定版: 2.5.0

</td>
</tr>

<tr filter="stable">
<td>

**安定版**

</td>
<td>

**コンパイル時定数の改善 (Improve compile-time constants)**

* KEEP プロポーザル: [improve-compile-time-constants.md](https://github.com/Kotlin/KEEP/blob/main/proposals/KEEP-0444-improve-compile-time-constants.md)
* YouTrack イシュー: [KT-22505](https://youtrack.jetbrains.com/issue/KT-22505)
* 導入バージョン: 2.4.0、安定版: 2.5.0

</td>
</tr>

<tr filter="stable">
<td>

**安定版**

</td>
<td>

**バージョンオーバーロード (Version overloading)**

* KEEP プロポーザル: [version-overloading.md](https://github.com/Kotlin/KEEP/blob/version-overloading-proposal/proposals/version-overloading.md)
* YouTrack イシュー: [KT-86090](https://youtrack.jetbrains.com/issue/KT-86090)
* 導入バージョン: 2.4.0、安定版: 2.5.0

</td>
</tr>

<tr filter="stable">
<td>

**安定版**

</td>
<td>

**コンテキストパラメータ: コンテキスト依存宣言のサポート (Context parameters: support for context-dependent declarations)**

* KEEP プロポーザル: [context-parameters.md](https://github.com/Kotlin/KEEP/blob/context-parameters/proposals/context-parameters.md)
* YouTrack イシュー: [KT-10468](https://youtrack.jetbrains.com/issue/KT-10468)
* 導入バージョン: 2.2.0、安定版: 2.4.0

</td>
</tr>

<tr filter="stable">
<td>

**安定版**

</td>
<td>

**プロパティにおけるアノテーション使用箇所ターゲットの改善 (Improvements to annotation use-site targets on properties)**

* KEEP プロポーザル: [Improvements to annotation use-site targets on properties](https://github.com/Kotlin/KEEP/blob/main/proposals/KEEP-0402-annotation-target-in-properties.md)
* YouTrack イシュー: [KT-73255](https://youtrack.jetbrains.com/issue/KT-73255)
* 導入バージョン: 2.2.0、安定版: 2.4.0

</td>
</tr>

<tr filter="stable">
<td width="200">

**安定版**

</td>
<td>

**明示的なバッキングフィールド (Explicit backing fields)**

* KEEP プロポーザル: [explicit-backing-fields.md](https://github.com/Kotlin/KEEP/blob/explicit-backing-fields/proposals/explicit-backing-fields.md)
* YouTrack イシュー: [KT-14663](https://youtrack.jetbrains.com/issue/KT-14663)
* 導入バージョン: 2.3.0、安定版: 2.4.0

</td>
</tr>

<tr filter="stable">
<td>

**安定版**

</td>
<td>

**Uuid**

* KEEP プロポーザル: [uuid.md](https://github.com/Kotlin/KEEP/blob/uuid/proposals/stdlib/uuid.md)
* YouTrack イシュー: [KT-31880](https://youtrack.jetbrains.com/issue/KT-31880)
* 導入バージョン: 2.0.20、安定版: 2.4.0

</td>
</tr>

<tr filter="stable">
<td width="200">

**安定版**

</td>
<td>

**データフロー解析に基づく網羅性チェック (Data flow-based exhaustiveness checking)**

* KEEP プロポーザル: [dfa-exhaustiveness.md](https://github.com/Kotlin/KEEP/blob/main/proposals/KEEP-0442-dfa-exhaustiveness.md)
* YouTrack イシュー: [KT-8781](https://youtrack.jetbrains.com/issue/KT-8781)
* 導入バージョン: 2.2.20、安定版: 2.3.0

</td>
</tr>

<tr filter="stable">
<td>

**安定版**

</td>
<td>

**ネストされた（非キャプチャ）型エイリアス (Nested (non-capturing) type aliases)**

* KEEP プロポーザル: [Nested (non-capturing) type aliases](https://github.com/Kotlin/KEEP/blob/master/proposals/nested-typealias.md)
* YouTrack イシュー: [KT-45285](https://youtrack.jetbrains.com/issue/KT-45285)
* 導入バージョン: 2.2.0、安定版: 2.3.0

</td>
</tr>

<tr filter="stable">
<td>

**安定版**

</td>
<td>

**kotlin.time.Instant**

* KEEP プロポーザル: [Instant and Clock](https://github.com/Kotlin/KEEP/blob/master/proposals/stdlib/instant.md)
* YouTrack イシュー: [KT-80778](https://youtrack.jetbrains.com/issue/KT-80778)
* 導入バージョン: 2.1.0、安定版: 2.3.0

</td>
</tr>

<tr filter="stable">
<td>

**安定版**

</td>
<td>

**主語付き when におけるガード条件 (Guard conditions in when-with-subject)**

* KEEP プロポーザル: [guards.md](https://github.com/Kotlin/KEEP/blob/guards/proposals/guards.md)
* YouTrack イシュー: [KT-13626](https://youtrack.jetbrains.com/issue/KT-13626)
* 導入バージョン: 2.2.0

</td>
</tr>

<tr filter="stable">
<td>

**安定版**

</td>
<td>

**マルチダラー補間: 文字列リテラルにおける `$` の処理の改善 (Multidollar interpolation: improved handling of `$` in string literals)**

* KEEP プロポーザル: [dollar-escape.md](https://github.com/Kotlin/KEEP/blob/master/proposals/dollar-escape.md)
* YouTrack イシュー: [KT-2425](https://youtrack.jetbrains.com/issue/KT-2425)
* 導入バージョン: 2.2.0

</td>
</tr>

<tr filter="stable">
<td>

**安定版**

</td>
<td>

**非ローカルな `break` および `continue` (Non-local `break` and `continue`)**

* KEEP プロポーザル: [break-continue-in-inline-lambdas.md](https://github.com/Kotlin/KEEP/blob/master/proposals/break-continue-in-inline-lambdas.md)
* YouTrack イシュー: [KT-1436](https://youtrack.jetbrains.com/issue/KT-1436)
* 導入バージョン: 2.2.0

</td>
</tr>

<tr filter="stable">
<td>

**安定版**

</td>
<td>

**`@SubclassOptInRequired` の安定化 (Stabilized `@SubclassOptInRequired`)**

* KEEP プロポーザル: [subclass-opt-in-required.md](https://github.com/Kotlin/KEEP/blob/master/proposals/subclass-opt-in-required.md)
* YouTrack イシュー: [KT-54617](https://youtrack.jetbrains.com/issue/KT-54617)
* 導入バージョン: 2.1.0

</td>
</tr>

<tr filter="stable">
<td width="200">

**安定版**

</td>
<td>

**`Enum.entries`: `Enum.values()` の高パフォーマンスな代替 (`Enum.entries`: performant replacement of the `Enum.values()`)**

* KEEP プロポーザル: [enum-entries.md](https://github.com/Kotlin/KEEP/blob/master/proposals/enum-entries.md)
* YouTrack イシュー: [KT-48872](https://youtrack.jetbrains.com/issue/KT-48872)
* 導入バージョン: 2.0.0

</td>
</tr>

<tr filter="stable">
<td>

**安定版**

</td>
<td>

**データオブジェクト (Data objects)**

* KEEP プロポーザル: [data-objects.md](https://github.com/Kotlin/KEEP/blob/master/proposals/data-objects.md)
* YouTrack イシュー: [KT-4107](https://youtrack.jetbrains.com/issue/KT-4107)
* 導入バージョン: 1.9.0

</td>
</tr>

<tr filter="stable">
<td>

**安定版**

</td>
<td>

**RangeUntil 演算子 `..<` (RangeUntil operator `..<`)**

* KEEP プロポーザル: [open-ended-ranges.md](https://github.com/kotlin/KEEP/blob/open-ended-ranges/proposals/open-ended-ranges.md)
* YouTrack イシュー: [KT-15613](https://youtrack.jetbrains.com/issue/KT-15613)
* 導入バージョン: 1.7.20

</td>
</tr>

<tr filter="stable">
<td>

**安定版**

</td>
<td>

**厳密に null 非許容な型 (Definitely non-nullable types)**

* KEEP プロポーザル: [definitely-non-nullable-types.md](https://github.com/Kotlin/KEEP/blob/master/proposals/definitely-non-nullable-types.md)
* YouTrack イシュー: [KT-26245](https://youtrack.jetbrains.com/issue/KT-26245)
* 導入バージョン: 1.7.0

</td>
</tr>

<!-- END OF STABLE BLOCK -->

<!-- REVOKED BLOCK -->

</table>

</tab>

<tab id="revoked" title="撤回済み">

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

**撤回済み**

</td>
<td>

**コンテキストレシーバー (Context receivers)**

* KEEP プロポーザル: [context-receivers.md](https://github.com/Kotlin/KEEP/blob/master/proposals/context-receivers.md)
* YouTrack イシュー: [KT-10468](https://youtrack.jetbrains.com/issue/KT-10468)
* [context-parameters.md](https://github.com/Kotlin/KEEP/blob/context-parameters/proposals/context-parameters.md) に置き換え

</td>
</tr>

<tr filter="revoked">
<td>

**撤回済み**

</td>
<td>

**Java 合成プロパティへの参照 (Java synthetic property references)**

* KEEP プロポーザル: [references-to-java-synthetic-properties.md](https://github.com/Kotlin/KEEP/blob/master/proposals/references-to-java-synthetic-properties.md)
* YouTrack イシュー: [KT-8575](https://youtrack.jetbrains.com/issue/KT-8575)

</td>
</tr>

</table>

</tab>
</tabs>