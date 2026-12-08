[//]: # (title: Kotlin 언어 기능 및 제안서)

<web-summary>Kotlin 기능의 수명 주기에 대해 알아보세요. 이 페이지에는 Kotlin 언어 기능 및 설계 제안서의 전체 목록이 포함되어 있습니다.</web-summary>

JetBrains는 실용적인 설계를 바탕으로 [Kotlin 언어 발전 원칙](kotlin-evolution-principles.md)에 따라 Kotlin 언어를 발전시키고 있습니다.

> 언어 기능 제안서는 Kotlin 1.7.0부터 나열되어 있습니다. 
> 
> 언어 기능 상태에 대한 설명은 
> [Kotlin 발전 원칙 문서](kotlin-evolution-principles.md#pre-stable-features)를 참조하세요.
> 
{style="note"}

<tabs>
<tab id="all-proposals" title="전체">

<!-- <include element-id="all-proposals" from="all-proposals.topic"/> -->

<snippet id="source">
<table style="header-column">

<!-- the first td element should have the width="200" attribute -->

<!-- EXPLORATION AND DESIGN BLOCK -->

<tr filter="exploration-and-design">
<td width="200">

**탐색 및 설계**

</td>
<td>

**불변성 지원(Support immutability)**

* KEEP 노트: [immutability](https://github.com/Kotlin/KEEP/blob/master/notes/value-classes.md#immutability-and-value-classes)
* YouTrack 이슈: [KT-77734](https://youtrack.jetbrains.com/issue/KT-77734)

</td>
</tr>

<!-- END OF EXPLORATION AND DESIGN BLOCK -->

<!-- KEEP DISCUSSION BLOCK -->

<tr filter="keep">
<td width="200">

**KEEP 논의**

</td>
<td>

**컨텍스트 매개변수로서의 `CoroutineContext`**

* KEEP 제안서: [CoroutineContext-context-parameter.md](https://github.com/Kotlin/KEEP/blob/main/proposals/KEEP-0443-suspend-CoroutineContext-context-parameter.md)
* YouTrack 이슈: [KT-15555](https://youtrack.jetbrains.com/issue/KT-15555)

</td>
</tr>

<tr filter="keep">
<td>

**KEEP 논의**

</td>
<td>

**풍부한 오류(Rich Errors): 동기 및 근거**

* KEEP 제안서: [rich-errors-motivation.md](https://github.com/Kotlin/KEEP/blob/main/proposals/KEEP-0441-rich-errors-motivation.md)
* YouTrack 이슈: [KT-68296](https://youtrack.jetbrains.com/issue/KT-68296)

</td>
</tr>

<tr filter="keep">
<td>

**KEEP 논의**

</td>
<td>

**KDoc 모호성 링크 간소화**

* KEEP 제안서: [streamline-KDoc-ambiguity-references.md](https://github.com/Kotlin/KEEP/blob/kdoc/Streamline-KDoc-ambiguity-references/proposals/kdoc/streamline-KDoc-ambiguity-references.md)
* GitHub 이슈: [dokka/#3451](https://github.com/Kotlin/dokka/issues/3451), [dokka/#3179](https://github.com/Kotlin/dokka/issues/3179), [dokka/#3334](https://github.com/Kotlin/dokka/issues/3334)

</td>
</tr>

<tr filter="keep">
<td>

**KEEP 논의**

</td>
<td>

**KDoc 내 확장 함수/프로퍼티 링크 확인(해석)**

* KEEP 제안서: [links-to-extensions.md](https://github.com/Kotlin/KEEP/blob/kdoc/extension-links/proposals/kdoc/links-to-extensions.md)
* GitHub 이슈: [dokka/#3555](https://github.com/Kotlin/dokka/issues/3555)

</td>
</tr>

<!-- END OF KEEP DISCUSSION BLOCK -->

<!-- IN PREVIEW BLOCK -->

<tr filter="in-preview">
<td width="200">

**프리뷰**

</td>
<td>

**Kotlin 컴패니언 블록 및 확장(정적 멤버)**

* KEEP 제안서: [companion-blocks.md](https://github.com/Kotlin/KEEP/blob/main/proposals/KEEP-0449-companions-block-extension.md)
* YouTrack 이슈: [KT-11968](https://youtrack.jetbrains.com/issue/KT-11968)
* 안정성 수준: [Experimental](components-stability.md#stability-levels-explained)
* 도입 버전: 2.5.0

</td>
</tr>

<tr filter="in-preview">
<td>

**프리뷰**

</td>
<td>

**완전한 값 클래스(Full value classes)**

* KEEP 제안서: [better-immutability-value-classes-MFVC.md](https://github.com/Kotlin/KEEP/blob/main/proposals/KEEP-0454-better-immutability-value-classes-MFVC.md)
* YouTrack 이슈: [KT-77734](https://youtrack.jetbrains.com/issue/KT-77734)
* 안정성 수준: [Experimental](components-stability.md#stability-levels-explained)
* 도입 버전: 2.5.0

</td>
</tr>

<tr filter="in-preview">
<td>

**프리뷰**

</td>
<td>

**구조적 클래스에 대한 엄격한 동등성 검사**

* KEEP 제안서: [equals.md](https://github.com/Kotlin/KEEP/blob/main/proposals/KEEP-0456-equals.md)
* YouTrack 이슈: [KT-83683](https://youtrack.jetbrains.com/issue/KT-83683)
* 안정성 수준: [Experimental](components-stability.md#stability-levels-explained)
* 도입 버전: 2.5.0

</td>
</tr>

<tr filter="in-preview">
<td>

**프리뷰**

</td>
<td>

**컬렉션 리터럴(Collection literals)**

* KEEP 제안서: [collection-literals.md](https://github.com/Kotlin/KEEP/blob/main/proposals/KEEP-0416-collection-literals.md)
* YouTrack 이슈: [KT-43871](https://youtrack.jetbrains.com/issue/KT-43871)
* 안정성 수준: [Experimental](components-stability.md#stability-levels-explained)
* 도입 버전: 2.4.0

</td>
</tr>

<tr filter="in-preview">
<td>

**프리뷰**

</td>
<td>

**문맥 감지 해석(Context-sensitive resolution)**

* KEEP 제안서: [context-sensitive-resolution.md](https://github.com/Kotlin/KEEP/blob/improved-resolution-expected-type/proposals/context-sensitive-resolution.md)
* YouTrack 이슈: [KT-16768](https://youtrack.jetbrains.com/issue/KT-16768)
* 안정성 수준: [Experimental](components-stability.md#stability-levels-explained)
* 도입 버전: 2.2.0

</td>
</tr>

<tr filter="in-preview">
<td>

**프리뷰**

</td>
<td>

**JVM에서 박싱된 인라인 값 클래스 노출**

* KEEP 제안서: [jvm-expose-boxed.md](https://github.com/Kotlin/KEEP/blob/jvm-expose-boxed/proposals/jvm-expose-boxed.md)
* YouTrack 이슈: [KT-28135](https://youtrack.jetbrains.com/issue/KT-28135)
* 안정성 수준: [Experimental](components-stability.md#stability-levels-explained)
* 도입 버전: 2.2.0

</td>
</tr>

<tr filter="in-preview">
<td>

**프리뷰**

</td>
<td>

**공통 Atomic 및 Atomic 배열**

* KEEP 제안서: [Common atomics](https://github.com/Kotlin/KEEP/blob/main/proposals/stdlib/KEEP-0398-common-atomics.md)
* YouTrack 이슈: [KT-62423](https://youtrack.jetbrains.com/issue/KT-62423)
* 안정성 수준: [Experimental](components-stability.md#stability-levels-explained)
* 도입 버전: 2.2.0

</td>
</tr>

<tr filter="in-preview">
<td>

**프리뷰**

</td>
<td>

**KMP Kotlin-to-Java 직접 실제화(direct actualization)**

* KEEP 제안서: [kmp-kotlin-to-java-direct-actualization.md](https://github.com/Kotlin/KEEP/blob/kotlin-to-java-direct-actualization/proposals/kmp-kotlin-to-java-direct-actualization.md)
* YouTrack 이슈: [KT-67202](https://youtrack.jetbrains.com/issue/KT-67202)
* 안정성 수준: [Experimental](components-stability.md#stability-levels-explained)
* 도입 버전: 2.1.0

</td>
</tr>

<!-- END OF IN PREVIEW BLOCK -->

<!-- STABLE BLOCK -->

<tr filter="stable">
<td width="200">

**안정화됨**

</td>
<td>

**이름 기반 구조 분해(Name-based destructuring)**

* KEEP 제안서: [name-based-destructuring.md](https://github.com/Kotlin/KEEP/blob/name-based-destructuring/proposals/name-based-destructuring.md)
* YouTrack 이슈: [KT-19627](https://youtrack.jetbrains.com/issue/KT-19627)
* 도입 버전: 2.3.20, 안정화 버전: 2.5.0

</td>
</tr>

<tr filter="stable">
<td>

**안정화됨**

</td>
<td>

**미사용 반환값 검사기(Unused return value checker)**

* KEEP 제안서: [unused-return-value-checker.md](https://github.com/Kotlin/KEEP/blob/underscore-for-unused-local/proposals/unused-return-value-checker.md)
* YouTrack 이슈: [KT-12719](https://youtrack.jetbrains.com/issue/KT-12719)
* 도입 버전: 2.3.0, 안정화 버전: 2.5.0

</td>
</tr>

<tr filter="stable">
<td>

**안정화됨**

</td>
<td>

**컴파일 타임 상수 개선**

* KEEP 제안서: [improve-compile-time-constants.md](https://github.com/Kotlin/KEEP/blob/main/proposals/KEEP-0444-improve-compile-time-constants.md)
* YouTrack 이슈: [KT-22505](https://youtrack.jetbrains.com/issue/KT-22505)
* 도입 버전: 2.4.0, 안정화 버전: 2.5.0

</td>
</tr>

<tr filter="stable">
<td>

**안정화됨**

</td>
<td>

**버전 오버로딩(Version overloading)**

* KEEP 제안서: [version-overloading.md](https://github.com/Kotlin/KEEP/blob/version-overloading-proposal/proposals/version-overloading.md)
* YouTrack 이슈: [KT-86090](https://youtrack.jetbrains.com/issue/KT-86090)
* 도입 버전: 2.4.0, 안정화 버전: 2.5.0

</td>
</tr>

<tr filter="stable">
<td>

**안정화됨**

</td>
<td>

**컨텍스트 매개변수: 컨텍스트 의존 선언 지원**

* KEEP 제안서: [context-parameters.md](https://github.com/Kotlin/KEEP/blob/context-parameters/proposals/context-parameters.md)
* YouTrack 이슈: [KT-10468](https://youtrack.jetbrains.com/issue/KT-10468)
* 도입 버전: 2.2.0, 안정화 버전: 2.4.0

</td>
</tr>

<tr filter="stable">
<td>

**안정화됨**

</td>
<td>

**프로퍼티의 애너테이션 사용 지점 대상(use-site target) 개선**

* KEEP 제안서: [Improvements to annotation use-site targets on properties](https://github.com/Kotlin/KEEP/blob/main/proposals/KEEP-0402-annotation-target-in-properties.md)
* YouTrack 이슈: [KT-73255](https://youtrack.jetbrains.com/issue/KT-73255)
* 도입 버전: 2.2.0, 안정화 버전: 2.4.0

</td>
</tr>

<tr filter="stable">
<td width="200">

**안정화됨**

</td>
<td>

**명시적 보조 필드(Explicit backing fields)**

* KEEP 제안서: [explicit-backing-fields.md](https://github.com/Kotlin/KEEP/blob/explicit-backing-fields/proposals/explicit-backing-fields.md)
* YouTrack 이슈: [KT-14663](https://youtrack.jetbrains.com/issue/KT-14663)
* 도입 버전: 2.3.0, 안정화 버전: 2.4.0

</td>
</tr>

<tr filter="stable">
<td>

**안정화됨**

</td>
<td>

**Uuid**

* KEEP 제안서: [uuid.md](https://github.com/Kotlin/KEEP/blob/uuid/proposals/stdlib/uuid.md)
* YouTrack 이슈: [KT-31880](https://youtrack.jetbrains.com/issue/KT-31880)
* 도입 버전: 2.0.20, 안정화 버전: 2.4.0

</td>
</tr>

<tr filter="stable">
<td width="200">

**안정화됨**

</td>
<td>

**데이터 흐름 기반 완전성(exhaustiveness) 검사**

* KEEP 제안서: [dfa-exhaustiveness.md](https://github.com/Kotlin/KEEP/blob/main/proposals/KEEP-0442-dfa-exhaustiveness.md)
* YouTrack 이슈: [KT-8781](https://youtrack.jetbrains.com/issue/KT-8781)
* 도입 버전: 2.2.20, 안정화 버전: 2.3.0

</td>
</tr>

<tr filter="stable">
<td>

**안정화됨**

</td>
<td>

**중첩 (비캡처링) 타입 별칭**

* KEEP 제안서: [Nested (non-capturing) type aliases](https://github.com/Kotlin/KEEP/blob/master/proposals/nested-typealias.md)
* YouTrack 이슈: [KT-45285](https://youtrack.jetbrains.com/issue/KT-45285)
* 도입 버전: 2.2.0, 안정화 버전: 2.3.0

</td>
</tr>

<tr filter="stable">
<td>

**안정화됨**

</td>
<td>

**kotlin.time.Instant**

* KEEP 제안서: [Instant and Clock](https://github.com/Kotlin/KEEP/blob/master/proposals/stdlib/instant.md)
* YouTrack 이슈: [KT-80778](https://youtrack.jetbrains.com/issue/KT-80778)
* 도입 버전: 2.1.0, 안정화 버전: 2.3.0

</td>
</tr>

<tr filter="stable">
<td>

**안정화됨**

</td>
<td>

**대상이 있는 when 문의 가드 조건**

* KEEP 제안서: [guards.md](https://github.com/Kotlin/KEEP/blob/guards/proposals/guards.md)
* YouTrack 이슈: [KT-13626](https://youtrack.jetbrains.com/issue/KT-13626)
* 도입 버전: 2.2.0

</td>
</tr>

<tr filter="stable">
<td>

**안정화됨**

</td>
<td>

**멀티달러 보간: 문자열 리터럴 내 `$` 처리 개선**

* KEEP 제안서: [dollar-escape.md](https://github.com/Kotlin/KEEP/blob/master/proposals/dollar-escape.md)
* YouTrack 이슈: [KT-2425](https://youtrack.jetbrains.com/issue/KT-2425)
* 도입 버전: 2.2.0

</td>
</tr>

<tr filter="stable">
<td>

**안정화됨**

</td>
<td>

**비지역(Non-local) `break` 및 `continue`**

* KEEP 제안서: [break-continue-in-inline-lambdas.md](https://github.com/Kotlin/KEEP/blob/master/proposals/break-continue-in-inline-lambdas.md)
* YouTrack 이슈: [KT-1436](https://youtrack.jetbrains.com/issue/KT-1436)
* 도입 버전: 2.2.0

</td>
</tr>

<tr filter="stable">
<td>

**안정화됨**

</td>
<td>

**`@SubclassOptInRequired` 안정화**

* KEEP 제안서: [subclass-opt-in-required.md](https://github.com/Kotlin/KEEP/blob/master/proposals/subclass-opt-in-required.md)
* YouTrack 이슈: [KT-54617](https://youtrack.jetbrains.com/issue/KT-54617)
* 도입 버전: 2.1.0

</td>
</tr>

<tr filter="stable">
<td width="200">

**안정화됨**

</td>
<td>

**`Enum.entries`: `Enum.values()`의 고성능 대체 기능**

* KEEP 제안서: [enum-entries.md](https://github.com/Kotlin/KEEP/blob/master/proposals/enum-entries.md)
* YouTrack 이슈: [KT-48872](https://youtrack.jetbrains.com/issue/KT-48872)
* 도입 버전: 2.0.0

</td>
</tr>

<tr filter="stable">
<td>

**안정화됨**

</td>
<td>

**데이터 객체(Data objects)**

* KEEP 제안서: [data-objects.md](https://github.com/Kotlin/KEEP/blob/master/proposals/data-objects.md)
* YouTrack 이슈: [KT-4107](https://youtrack.jetbrains.com/issue/KT-4107)
* 도입 버전: 1.9.0

</td>
</tr>

<tr filter="stable">
<td>

**안정화됨**

</td>
<td>

**RangeUntil 연산자 `..<`**

* KEEP 제안서: [open-ended-ranges.md](https://github.com/kotlin/KEEP/blob/open-ended-ranges/proposals/open-ended-ranges.md)
* YouTrack 이슈: [KT-15613](https://youtrack.jetbrains.com/issue/KT-15613)
* 도입 버전: 1.7.20

</td>
</tr>

<tr filter="stable">
<td>

**안정화됨**

</td>
<td>

**절대 null 불가능 타입(Definitely non-nullable types)**

* KEEP 제안서: [definitely-non-nullable-types.md](https://github.com/Kotlin/KEEP/blob/master/proposals/definitely-non-nullable-types.md)
* YouTrack 이슈: [KT-26245](https://youtrack.jetbrains.com/issue/KT-26245)
* 도입 버전: 1.7.0

</td>
</tr>

<!-- END OF STABLE BLOCK -->

<!-- REVOKED BLOCK -->

<tr filter="revoked">
<td width="200">

**철회됨**

</td>
<td>

**컨텍스트 수신 객체(Context receivers)**

* KEEP 제안서: [context-receivers.md](https://github.com/Kotlin/KEEP/blob/master/proposals/context-receivers.md)
* YouTrack 이슈: [KT-10468](https://youtrack.jetbrains.com/issue/KT-10468)
* [context-parameters.md](https://github.com/Kotlin/KEEP/blob/context-parameters/proposals/context-parameters.md)로 대체됨

</td>
</tr>

<tr filter="revoked">
<td>

**철회됨**

</td>
<td>

**Java 합성 프로퍼티(synthetic property) 참조**

* KEEP 제안서: [references-to-java-synthetic-properties.md](https://github.com/Kotlin/KEEP/blob/master/proposals/references-to-java-synthetic-properties.md)
* YouTrack 이슈: [KT-8575](https://youtrack.jetbrains.com/issue/KT-8575)

</td>
</tr>

</table>
</snippet>

<!-- END OF REVOKED BLOCK -->

</tab>

<tab id="exploration-and-design" title="탐색 및 설계">

<table style="header-column">

<!-- the first td element should have the width="200" attribute -->

<!-- EXPLORATION AND DESIGN BLOCK -->

<tr filter="exploration-and-design">
<td width="200">

**탐색 및 설계**

</td>
<td>

**불변성 지원(Support immutability)**

* KEEP 노트: [immutability](https://github.com/Kotlin/KEEP/blob/master/notes/value-classes.md#immutability-and-value-classes)
* YouTrack 이슈: [KT-77734](https://youtrack.jetbrains.com/issue/KT-77734)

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

<tab id="keep-preparation" title="KEEP 논의">

<table style="header-column">

<!-- the first td element should have the width="200" attribute -->

<!-- EXPLORATION AND DESIGN BLOCK -->

<!-- END OF EXPLORATION AND DESIGN BLOCK -->

<!-- KEEP DISCUSSION BLOCK -->

<tr filter="keep">
<td width="200">

**KEEP 논의**

</td>
<td>

**컨텍스트 매개변수로서의 `CoroutineContext`**

* KEEP 제안서: [CoroutineContext-context-parameter.md](https://github.com/Kotlin/KEEP/blob/main/proposals/KEEP-0443-suspend-CoroutineContext-context-parameter.md)
* YouTrack 이슈: [KT-15555](https://youtrack.jetbrains.com/issue/KT-15555)

</td>
</tr>

<tr filter="keep">
<td>

**KEEP 논의**

</td>
<td>

**풍부한 오류(Rich Errors): 동기 및 근거**

* KEEP 제안서: [rich-errors-motivation.md](https://github.com/Kotlin/KEEP/blob/main/proposals/KEEP-0441-rich-errors-motivation.md)
* YouTrack 이슈: [KT-68296](https://youtrack.jetbrains.com/issue/KT-68296)

</td>
</tr>

<tr filter="keep">
<td>

**KEEP 논의**

</td>
<td>

**KDoc 모호성 링크 간소화**

* KEEP 제안서: [streamline-KDoc-ambiguity-references.md](https://github.com/Kotlin/KEEP/blob/kdoc/Streamline-KDoc-ambiguity-references/proposals/kdoc/streamline-KDoc-ambiguity-references.md)
* GitHub 이슈: [dokka/#3451](https://github.com/Kotlin/dokka/issues/3451), [dokka/#3179](https://github.com/Kotlin/dokka/issues/3179), [dokka/#3334](https://github.com/Kotlin/dokka/issues/3334)

</td>
</tr>

<tr filter="keep">
<td>

**KEEP 논의**

</td>
<td>

**KDoc 내 확장 함수/프로퍼티 링크 확인(해석)**

* KEEP 제안서: [links-to-extensions.md](https://github.com/Kotlin/KEEP/blob/kdoc/extension-links/proposals/kdoc/links-to-extensions.md)
* GitHub 이슈: [dokka/#3555](https://github.com/Kotlin/dokka/issues/3555)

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

<tab id="in-preview" title="프리뷰">

<table style="header-column">

<!-- the first td element should have the width="200" attribute -->

<!-- EXPLORATION AND DESIGN BLOCK -->

<!-- END OF EXPLORATION AND DESIGN BLOCK -->

<!-- KEEP DISCUSSION BLOCK -->

<!-- END OF KEEP DISCUSSION BLOCK -->

<!-- IN PREVIEW BLOCK -->

<tr filter="in-preview">
<td width="200">

**프리뷰**

</td>
<td>

**Kotlin 컴패니언 블록 및 확장(정적 멤버)**

* KEEP 제안서: [companion-blocks.md](https://github.com/Kotlin/KEEP/blob/main/proposals/KEEP-0449-companions-block-extension.md)
* YouTrack 이슈: [KT-11968](https://youtrack.jetbrains.com/issue/KT-11968)
* 안정성 수준: [Experimental](components-stability.md#stability-levels-explained)
* 도입 버전: 2.5.0

</td>
</tr>

<tr filter="in-preview">
<td>

**프리뷰**

</td>
<td>

**완전한 값 클래스(Full value classes)**

* KEEP 제안서: [better-immutability-value-classes-MFVC.md](https://github.com/Kotlin/KEEP/blob/main/proposals/KEEP-0454-better-immutability-value-classes-MFVC.md)
* YouTrack 이슈: [KT-77734](https://youtrack.jetbrains.com/issue/KT-77734)
* 안정성 수준: [Experimental](components-stability.md#stability-levels-explained)
* 도입 버전: 2.5.0

</td>
</tr>

<tr filter="in-preview">
<td>

**프리뷰**

</td>
<td>

**구조적 클래스에 대한 엄격한 동등성 검사**

* KEEP 제안서: [equals.md](https://github.com/Kotlin/KEEP/blob/main/proposals/KEEP-0456-equals.md)
* YouTrack 이슈: [KT-83683](https://youtrack.jetbrains.com/issue/KT-83683)
* 안정성 수준: [Experimental](components-stability.md#stability-levels-explained)
* 도입 버전: 2.5.0

</td>
</tr>

<tr filter="in-preview">
<td>

**프리뷰**

</td>
<td>

**컬렉션 리터럴(Collection literals)**

* KEEP 제안서: [collection-literals.md](https://github.com/Kotlin/KEEP/blob/main/proposals/KEEP-0416-collection-literals.md)
* YouTrack 이슈: [KT-43871](https://youtrack.jetbrains.com/issue/KT-43871)
* 안정성 수준: [Experimental](components-stability.md#stability-levels-explained)
* 도입 버전: 2.4.0

</td>
</tr>

<tr filter="in-preview">
<td>

**프리뷰**

</td>
<td>

**문맥 감지 해석(Context-sensitive resolution)**

* KEEP 제안서: [context-sensitive-resolution.md](https://github.com/Kotlin/KEEP/blob/improved-resolution-expected-type/proposals/context-sensitive-resolution.md)
* YouTrack 이슈: [KT-16768](https://youtrack.jetbrains.com/issue/KT-16768)
* 안정성 수준: [Experimental](components-stability.md#stability-levels-explained)
* 도입 버전: 2.2.0

</td>
</tr>

<tr filter="in-preview">
<td>

**프리뷰**

</td>
<td>

**JVM에서 박싱된 인라인 값 클래스 노출**

* KEEP 제안서: [jvm-expose-boxed.md](https://github.com/Kotlin/KEEP/blob/jvm-expose-boxed/proposals/jvm-expose-boxed.md)
* YouTrack 이슈: [KT-28135](https://youtrack.jetbrains.com/issue/KT-28135)
* 안정성 수준: [Experimental](components-stability.md#stability-levels-explained)
* 도입 버전: 2.2.0

</td>
</tr>

<tr filter="in-preview">
<td>

**프리뷰**

</td>
<td>

**공통 Atomic 및 Atomic 배열**

* KEEP 제안서: [Common atomics](https://github.com/Kotlin/KEEP/blob/main/proposals/stdlib/KEEP-0398-common-atomics.md)
* YouTrack 이슈: [KT-62423](https://youtrack.jetbrains.com/issue/KT-62423)
* 안정성 수준: [Experimental](components-stability.md#stability-levels-explained)
* 도입 버전: 2.2.0

</td>
</tr>

<tr filter="in-preview">
<td>

**프리뷰**

</td>
<td>

**KMP Kotlin-to-Java 직접 실제화(direct actualization)**

* KEEP 제안서: [kmp-kotlin-to-java-direct-actualization.md](https://github.com/Kotlin/KEEP/blob/kotlin-to-java-direct-actualization/proposals/kmp-kotlin-to-java-direct-actualization.md)
* YouTrack 이슈: [KT-67202](https://youtrack.jetbrains.com/issue/KT-67202)
* 안정성 수준: [Experimental](components-stability.md#stability-levels-explained)
* 도입 버전: 2.1.0

</td>
</tr>

<!-- END OF IN PREVIEW BLOCK -->

<!-- STABLE BLOCK -->

<!-- END OF STABLE BLOCK -->

<!-- REVOKED BLOCK -->

</table>

</tab>

<tab id="stable" title="안정화됨">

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

**안정화됨**

</td>
<td>

**이름 기반 구조 분해(Name-based destructuring)**

* KEEP 제안서: [name-based-destructuring.md](https://github.com/Kotlin/KEEP/blob/name-based-destructuring/proposals/name-based-destructuring.md)
* YouTrack 이슈: [KT-19627](https://youtrack.jetbrains.com/issue/KT-19627)
* 도입 버전: 2.3.20, 안정화 버전: 2.5.0

</td>
</tr>

<tr filter="stable">
<td>

**안정화됨**

</td>
<td>

**미사용 반환값 검사기(Unused return value checker)**

* KEEP 제안서: [unused-return-value-checker.md](https://github.com/Kotlin/KEEP/blob/underscore-for-unused-local/proposals/unused-return-value-checker.md)
* YouTrack 이슈: [KT-12719](https://youtrack.jetbrains.com/issue/KT-12719)
* 도입 버전: 2.3.0, 안정화 버전: 2.5.0

</td>
</tr>

<tr filter="stable">
<td>

**안정화됨**

</td>
<td>

**컴파일 타임 상수 개선**

* KEEP 제안서: [improve-compile-time-constants.md](https://github.com/Kotlin/KEEP/blob/main/proposals/KEEP-0444-improve-compile-time-constants.md)
* YouTrack 이슈: [KT-22505](https://youtrack.jetbrains.com/issue/KT-22505)
* 도입 버전: 2.4.0, 안정화 버전: 2.5.0

</td>
</tr>

<tr filter="stable">
<td>

**안정화됨**

</td>
<td>

**버전 오버로딩(Version overloading)**

* KEEP 제안서: [version-overloading.md](https://github.com/Kotlin/KEEP/blob/version-overloading-proposal/proposals/version-overloading.md)
* YouTrack 이슈: [KT-86090](https://youtrack.jetbrains.com/issue/KT-86090)
* 도입 버전: 2.4.0, 안정화 버전: 2.5.0

</td>
</tr>

<tr filter="stable">
<td>

**안정화됨**

</td>
<td>

**컨텍스트 매개변수: 컨텍스트 의존 선언 지원**

* KEEP 제안서: [context-parameters.md](https://github.com/Kotlin/KEEP/blob/context-parameters/proposals/context-parameters.md)
* YouTrack 이슈: [KT-10468](https://youtrack.jetbrains.com/issue/KT-10468)
* 도입 버전: 2.2.0, 안정화 버전: 2.4.0

</td>
</tr>

<tr filter="stable">
<td>

**안정화됨**

</td>
<td>

**프로퍼티의 애너테이션 사용 지점 대상(use-site target) 개선**

* KEEP 제안서: [Improvements to annotation use-site targets on properties](https://github.com/Kotlin/KEEP/blob/main/proposals/KEEP-0402-annotation-target-in-properties.md)
* YouTrack 이슈: [KT-73255](https://youtrack.jetbrains.com/issue/KT-73255)
* 도입 버전: 2.2.0, 안정화 버전: 2.4.0

</td>
</tr>

<tr filter="stable">
<td width="200">

**안정화됨**

</td>
<td>

**명시적 보조 필드(Explicit backing fields)**

* KEEP 제안서: [explicit-backing-fields.md](https://github.com/Kotlin/KEEP/blob/explicit-backing-fields/proposals/explicit-backing-fields.md)
* YouTrack 이슈: [KT-14663](https://youtrack.jetbrains.com/issue/KT-14663)
* 도입 버전: 2.3.0, 안정화 버전: 2.4.0

</td>
</tr>

<tr filter="stable">
<td>

**안정화됨**

</td>
<td>

**Uuid**

* KEEP 제안서: [uuid.md](https://github.com/Kotlin/KEEP/blob/uuid/proposals/stdlib/uuid.md)
* YouTrack 이슈: [KT-31880](https://youtrack.jetbrains.com/issue/KT-31880)
* 도입 버전: 2.0.20, 안정화 버전: 2.4.0

</td>
</tr>

<tr filter="stable">
<td width="200">

**안정화됨**

</td>
<td>

**데이터 흐름 기반 완전성(exhaustiveness) 검사**

* KEEP 제안서: [dfa-exhaustiveness.md](https://github.com/Kotlin/KEEP/blob/main/proposals/KEEP-0442-dfa-exhaustiveness.md)
* YouTrack 이슈: [KT-8781](https://youtrack.jetbrains.com/issue/KT-8781)
* 도입 버전: 2.2.20, 안정화 버전: 2.3.0

</td>
</tr>

<tr filter="stable">
<td>

**안정화됨**

</td>
<td>

**중첩 (비캡처링) 타입 별칭**

* KEEP 제안서: [Nested (non-capturing) type aliases](https://github.com/Kotlin/KEEP/blob/master/proposals/nested-typealias.md)
* YouTrack 이슈: [KT-45285](https://youtrack.jetbrains.com/issue/KT-45285)
* 도입 버전: 2.2.0, 안정화 버전: 2.3.0

</td>
</tr>

<tr filter="stable">
<td>

**안정화됨**

</td>
<td>

**kotlin.time.Instant**

* KEEP 제안서: [Instant and Clock](https://github.com/Kotlin/KEEP/blob/master/proposals/stdlib/instant.md)
* YouTrack 이슈: [KT-80778](https://youtrack.jetbrains.com/issue/KT-80778)
* 도입 버전: 2.1.0, 안정화 버전: 2.3.0

</td>
</tr>

<tr filter="stable">
<td>

**안정화됨**

</td>
<td>

**대상이 있는 when 문의 가드 조건**

* KEEP 제안서: [guards.md](https://github.com/Kotlin/KEEP/blob/guards/proposals/guards.md)
* YouTrack 이슈: [KT-13626](https://youtrack.jetbrains.com/issue/KT-13626)
* 도입 버전: 2.2.0

</td>
</tr>

<tr filter="stable">
<td>

**안정화됨**

</td>
<td>

**멀티달러 보간: 문자열 리터럴 내 `$` 처리 개선**

* KEEP 제안서: [dollar-escape.md](https://github.com/Kotlin/KEEP/blob/master/proposals/dollar-escape.md)
* YouTrack 이슈: [KT-2425](https://youtrack.jetbrains.com/issue/KT-2425)
* 도입 버전: 2.2.0

</td>
</tr>

<tr filter="stable">
<td>

**안정화됨**

</td>
<td>

**비지역(Non-local) `break` 및 `continue`**

* KEEP 제안서: [break-continue-in-inline-lambdas.md](https://github.com/Kotlin/KEEP/blob/master/proposals/break-continue-in-inline-lambdas.md)
* YouTrack 이슈: [KT-1436](https://youtrack.jetbrains.com/issue/KT-1436)
* 도입 버전: 2.2.0

</td>
</tr>

<tr filter="stable">
<td>

**안정화됨**

</td>
<td>

**`@SubclassOptInRequired` 안정화**

* KEEP 제안서: [subclass-opt-in-required.md](https://github.com/Kotlin/KEEP/blob/master/proposals/subclass-opt-in-required.md)
* YouTrack 이슈: [KT-54617](https://youtrack.jetbrains.com/issue/KT-54617)
* 도입 버전: 2.1.0

</td>
</tr>

<tr filter="stable">
<td width="200">

**안정화됨**

</td>
<td>

**`Enum.entries`: `Enum.values()`의 고성능 대체 기능**

* KEEP 제안서: [enum-entries.md](https://github.com/Kotlin/KEEP/blob/master/proposals/enum-entries.md)
* YouTrack 이슈: [KT-48872](https://youtrack.jetbrains.com/issue/KT-48872)
* 도입 버전: 2.0.0

</td>
</tr>

<tr filter="stable">
<td>

**안정화됨**

</td>
<td>

**데이터 객체(Data objects)**

* KEEP 제안서: [data-objects.md](https://github.com/Kotlin/KEEP/blob/master/proposals/data-objects.md)
* YouTrack 이슈: [KT-4107](https://youtrack.jetbrains.com/issue/KT-4107)
* 도입 버전: 1.9.0

</td>
</tr>

<tr filter="stable">
<td>

**안정화됨**

</td>
<td>

**RangeUntil 연산자 `..<`**

* KEEP 제안서: [open-ended-ranges.md](https://github.com/kotlin/KEEP/blob/open-ended-ranges/proposals/open-ended-ranges.md)
* YouTrack 이슈: [KT-15613](https://youtrack.jetbrains.com/issue/KT-15613)
* 도입 버전: 1.7.20

</td>
</tr>

<tr filter="stable">
<td>

**안정화됨**

</td>
<td>

**절대 null 불가능 타입(Definitely non-nullable types)**

* KEEP 제안서: [definitely-non-nullable-types.md](https://github.com/Kotlin/KEEP/blob/master/proposals/definitely-non-nullable-types.md)
* YouTrack 이슈: [KT-26245](https://youtrack.jetbrains.com/issue/KT-26245)
* 도입 버전: 1.7.0

</td>
</tr>

<!-- END OF STABLE BLOCK -->

<!-- REVOKED BLOCK -->

</table>

</tab>

<tab id="revoked" title="철회됨">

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

**철회됨**

</td>
<td>

**컨텍스트 수신 객체(Context receivers)**

* KEEP 제안서: [context-receivers.md](https://github.com/Kotlin/KEEP/blob/master/proposals/context-receivers.md)
* YouTrack 이슈: [KT-10468](https://youtrack.jetbrains.com/issue/KT-10468)
* [context-parameters.md](https://github.com/Kotlin/KEEP/blob/context-parameters/proposals/context-parameters.md)로 대체됨

</td>
</tr>

<tr filter="revoked">
<td>

**철회됨**

</td>
<td>

**Java 합성 프로퍼티(synthetic property) 참조**

* KEEP 제안서: [references-to-java-synthetic-properties.md](https://github.com/Kotlin/KEEP/blob/master/proposals/references-to-java-synthetic-properties.md)
* YouTrack 이슈: [KT-8575](https://youtrack.jetbrains.com/issue/KT-8575)

</td>
</tr>

</table>

</tab>
</tabs>