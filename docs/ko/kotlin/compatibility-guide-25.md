[//]: # (title: Kotlin 2.5.x 호환성 가이드)

_[언어의 현대성 유지(Keeping the Language Modern)](kotlin-evolution-principles.md)_와 _[편안한 업데이트(Comfortable Updates)](kotlin-evolution-principles.md)_는 Kotlin 언어 설계의 기본 원칙입니다. 전자는 언어의 발전을 저해하는 구조를 제거해야 한다는 원칙이며, 후자는 코드 마이그레이션을 가능한 한 매끄럽게 진행할 수 있도록 이러한 제거 과정을 사전에 잘 알려야 한다는 원칙입니다.

대부분의 언어 변경 사항은 업데이트 변경 로그나 컴파일러 경고와 같은 다른 채널을 통해 이미 발표되었지만, 이 문서는 이를 모두 요약하여 Kotlin 2.4에서 Kotlin 2.5로 마이그레이션하기 위한 완벽한 참조 자료를 제공합니다. 또한 이 문서에는 도구 관련 변경 사항에 대한 정보도 포함되어 있습니다.

## 기본 용어 {id="basic-terms"}

이 문서에서는 다음과 같은 몇 가지 호환성 유형을 소개합니다.

- _소스(source)_: 소스 비호환 변경이 발생하면 이전에는 문제없이(오류나 경고 없이) 컴파일되던 코드가 더 이상 컴파일되지 않습니다.
- _바이너리(binary)_: 두 바이너리 아티팩트를 서로 교체해도 로딩 또는 링킹 오류가 발생하지 않는 경우 바이너리 호환성이 있다고 합니다.
- _동작(behavioral)_: 동일한 프로그램이 변경 사항 적용 전과 후에 서로 다른 동작을 나타내는 경우 동작 비호환 변경이라고 합니다.

이러한 정의는 순수 Kotlin에만 적용된다는 점에 유의하세요. 다른 언어의 관점(예: Java)에서의 Kotlin 코드 호환성은 이 문서의 범위를 벗어납니다.

## 언어 {id="language"}

<!--
### Title {id="title"}

> **Issue**: [KT-NNNNN](https://youtrack.jetbrains.com/issue/KT-NNNNN)
>
> **Component**: Core language
>
> **Incompatible change type**: source
>
> **Short summary**:
>
> **Deprecation cycle**:
>
> - 2.4.0: report a warning
> - 2.5.0: raise the warning to an error
-->

### 한정적 널 불가 타입 및 플렉서블 타입에서 타입 변성 충돌 보고 {id="report-type-variance-conflicts-in-definitely-non-nullable-and-flexible-types"}

> **이슈**: [KTLC-392](https://youtrack.jetbrains.com/issue/KTLC-392)
>
> **컴포넌트**: 핵심 언어 (Core language)
>
> **비호환 변경 유형**: 소스 (source)
>
> **요약**: 이제 컴파일러는 `T & Any`와 같은 [한정적 널 불가 타입(definitely non-nullable type)](generics.md#definitely-non-nullable-types) 내부에서 타입 파라미터가 선언된 변성(variance)과 충돌하는 위치에 사용될 때 변성 충돌 오류를 보고합니다. 또한 Java 호출에서 유추된 `T!` 타입과 같은 플렉서블 타입(flexible type) 내부의 변성 충돌에 대해서도 이 오류를 보고합니다. 이전에는 컴파일러가 이러한 타입을 검사하지 않아 실수로 변성 제한을 위반할 가능성이 있었습니다.
>
> **지원 중단 주기**:
>
> - 2.5.0: 한정적 널 불가 타입 및 플렉서블 타입의 타입 변성 충돌에 대해 오류 보고

### 이름이 `toString()`, `equals()`, `hashCode()`인 함수의 상속된 구현 충돌 보고 {id="report-conflicting-inherited-implementations-of-functions-named-tostring-equals-or-hashcode"}

> **이슈**: [KTLC-415](https://youtrack.jetbrains.com/issue/KTLC-415)
>
> **컴포넌트**: 핵심 언어 (Core language)
>
> **비호환 변경 유형**: 소스 (source)
>
> **요약**: 클래스가 여러 위임 인터페이스를 통해 공통 상위 인터페이스로부터 동일한 함수를 상속받는 경우, 클래스에 해당 함수의 구현이 둘 이상 존재하게 되므로 컴파일러가 오류를 보고합니다. 이전에는 확장 리시버(extension receiver)나 컨텍스트 파라미터를 갖는 `toString()`, `equals()`, `hashCode()`라는 이름의 함수를 컴파일러가 `Any`의 해당 함수로 취급하여 이 오류를 보고하지 않았습니다. 마이그레이션하려면 클래스에서 해당 함수를 명시적으로 오버라이드하세요.
>
> **지원 중단 주기**:
>
> - 2.5.0: 이러한 함수의 상속된 구현 충돌에 대해 오류 보고

### 동등성 검사 후 불안전한 널 불가 스마트 캐스트 비활성화 {id="disable-unsound-non-null-smart-casts-after-equality-checks"}

> **이슈**: [KTLC-410](https://youtrack.jetbrains.com/issue/KTLC-410)
>
> **컴포넌트**: 핵심 언어 (Core language)
>
> **비호환 변경 유형**: 소스 (source)
>
> **요약**: 동등성(`==`) 또는 동일성(`===`) 검사 후, 다른 피연산자가 널 허용 상위 바운드(upper bound)를 갖는 타입 파라미터 타입이거나 Java의 플렉서블 타입인 경우 컴파일러가 널 허용 피연산자를 널 불가 타입으로 스마트 캐스트할 수 있었습니다. 이러한 스마트 캐스트는 안전하지 않으며 런타임에 `NullPointerException`을 초래할 수 있었습니다.
>
> 이제 타입 파라미터는 널 불가 상위 바운드가 있는 경우에만 널 불가로 처리되며, 플렉서블 타입은 널 허용으로 처리됩니다. 그 결과 이러한 스마트 캐스트에 의존하던 코드는 더 이상 컴파일되지 않습니다. 마이그레이션하려면 명시적인 널 검사를 추가하거나 관련 Java 선언에 `@NotNull`을 추가하세요.
>
> **지원 중단 주기**:
>
> - 2.5.0: 불안전한 스마트 캐스트 비활성화

### `expect` 및 `actual` 어노테이션 해석 후 표현식의 중복 어노테이션 보고 {id="report-repeated-annotations-on-expressions-after-expect-and-actual-annotation-resolution"}

> **이슈**: [KTLC-409](https://youtrack.jetbrains.com/issue/KTLC-409)
>
> **컴포넌트**: 핵심 언어 (Core language)
>
> **비호환 변경 유형**: 소스 (source)
>
> **요약**: 멀티플랫폼 프로젝트에서 동일한 표현식의 두 어노테이션이 플랫폼에서 반복 불가능한(non-repeatable) 동일한 어노테이션 클래스로 해석되는 경우 컴파일러가 `REPEATED_ANNOTATION` 오류를 보고합니다. 예를 들어, `expect annotation class`가 동일한 표현식에 이미 적용되어 있는 다른 어노테이션 클래스로 `typealias` 선언을 통해 구현(`actual`)되는 경우에 발생합니다.
>
> **지원 중단 주기**:
>
> - 2.5.0: `expect` 및 `actual` 어노테이션 해석 후 중복되는 표현식의 어노테이션에 대해 오류 보고

### 바운드가 지정되지 않은 실체화된 타입 파라미터에 대한 클래스 리터럴 타입 변경 {id="change-the-type-of-class-literals-for-unbounded-reified-type-parameters"}

> **이슈**: [KTLC-360](https://youtrack.jetbrains.com/issue/KTLC-360)
>
> **컴포넌트**: 핵심 언어 (Core language)
>
> **비호환 변경 유형**: 소스 (source)
>
> **요약**: 널 불가 상위 바운드가 없는 실체화된(reified) 타입 파라미터 `T`의 경우, `T::class` 표현식의 타입이 `KClass<T>`에서 `KClass<T & Any>`로 변경됩니다. 이전 타입은 `KClass` 타입 파라미터의 상위 바운드를 위반했습니다. [`.java`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.jvm/java.html) 확장 프로퍼티의 시그니처도 `KClass<T & Any>.java: Class<T>`로 변경됩니다.
>
> `T::class`의 동작은 변경되지 않지만, 드문 경우 새로운 타입으로 인해 타입 불일치가 발생하거나 컴파일러가 다른 오버로드를 선택할 수 있습니다. 예를 들어 명시적 타입 없이 변수에 `T::class.java`를 할당하면 변수 타입이 `Class<T>` 대신 `Class<T & Any>`가 됩니다. 마이그레이션하려면 `val c: Class<T> = T::class.java`와 같이 예상되는 타입을 명시적으로 지정하거나 호출된 함수의 타입 인수를 명시적으로 지정하세요.
>
> **지원 중단 주기**:
>
> - 2.5.0: 바운드가 지정되지 않은 실체화된 타입 파라미터의 클래스 리터럴에 새로운 타입 도입

### `!!` 연산자 이후 교차 타입의 상위 바운드 보존 {id="preserve-upper-bounds-of-intersection-types-after-the-operator"}

> **이슈**: [KTLC-405](https://youtrack.jetbrains.com/issue/KTLC-405)
>
> **컴포넌트**: 핵심 언어 (Core language)
>
> **비호환 변경 유형**: 소스 (source), 바이너리 (binary)
>
> **요약**: 상위 바운드가 있는 교차 타입(intersection type)인 표현식에 [널 아님 단언 연산자 `!!`](null-safety.md#not-null-assertion-operator)를 사용할 때의 타입 추론 문제를 수정했습니다. 이전에는 컴파일러가 상위 바운드를 보존하지 않아 `fun <T : Number> select(vararg t: T): T?`에 대해 `select(1.0, 1L)!!`의 타입이 `Number` 대신 `Any`로 근사되었습니다.
>
> 결과적으로 명시적 타입이 없는 선언이 더 정확한 타입을 가질 수 있게 됩니다. 이로 인해 기존 코드에서 타입 불일치가 발생할 수 있으며, 재컴파일 후 공개(public) 선언의 시그니처가 변경될 수 있습니다. 이전 타입을 유지하려면 명시적으로 타입을 지정하세요.
>
> **지원 중단 주기**:
>
> - 2.5.0: 새로운 동작 활성화

### 지역 선언 앞의 `error`를 수정자로 파싱 {id="parse-error-before-local-declarations-as-a-modifier"}

> **이슈**: [KTLC-420](https://youtrack.jetbrains.com/issue/KTLC-420)
>
> **컴포넌트**: 핵심 언어 (Core language)
>
> **비호환 변경 유형**: 소스 (source)
>
> **요약**: [풍부한 오류 제안서(rich errors proposal)](https://github.com/Kotlin/KEEP/blob/main/proposals/KEEP-0462-rich-errors.md)를 통해 소프트 키워드 수정자(soft keyword modifier)로 `error`가 도입됩니다.
> Kotlin 2.5.0부터 단독 `error` 표현식 바로 뒤에 지역 클래스나 함수 선언이 오면 파서는 `error`를 `error class NoData`와 같이 해당 선언의 수정자로 처리합니다.
> 그 결과 지역 선언 앞에 단독 `error` 표현식을 사용하는 코드는 더 이상 컴파일되지 않습니다.
>
> **지원 중단 주기**:
>
> - 2.5.0: 지역 선언 앞의 `error`를 수정자로 파싱

### 컴파일 시간 상수 평가로 생성된 NaN 값 정규화 {id="normalize-nan-values-produced-by-compile-time-constant-evaluation"}

> **이슈**: [KTLC-419](https://youtrack.jetbrains.com/issue/KTLC-419)
>
> **컴포넌트**: 핵심 언어 (Core language)
>
> **비호환 변경 유형**: 동작 (behavioral)
>
> **요약**: 컴파일러가 상수 표현식을 `NaN`으로 평가할 때(예: `const val` 프로퍼티의 초기화 식이나 어노테이션 인수), 이제 항상 표준 `Float.NaN` 또는 `Double.NaN` 비트 패턴을 생성합니다. 이전에는 이러한 `NaN` 값의 비트 패턴이 코드가 컴파일된 플랫폼에 따라 달랐습니다. 이 변경 사항은 `.toRawBits()` 함수 등을 통해 `NaN` 값의 정확한 비트 패턴에 의존하는 코드에만 영향을 줍니다.
>
> 이전 동작을 사용하려면 `-Xdo-not-normalize-nan-values-in-const-context` 컴파일러 옵션을 추가하세요.
>
> **지원 중단 주기**:
>
> - 2.5.0: 새로운 동작 활성화

### 생성자 호출에서 접근 불가능한 타입의 암시적 사용 금지 {id="prohibit-implicit-usages-of-inaccessible-types-in-constructor-calls"}

> **이슈**: [KTLC-398](https://youtrack.jetbrains.com/issue/KTLC-398)
>
> **컴포넌트**: 핵심 언어 (Core language)
>
> **비호환 변경 유형**: 소스 (source)
>
> **요약**: 생성자 호출이 컴파일러에서 사용할 수 없는 간접 종속성의 타입을 암시적으로 사용하는 경우 컴파일러가 오류를 보고합니다. 예를 들어 `Middle` 클래스가 현재 모듈이 의존하지 않는 모듈의 `Missing` 클래스를 상속하는 경우 `Middle()` 호출 시 오류가 발생합니다. 이전에는 이러한 코드가 컴파일될 수 있었으나 추론된 타입이 전이적 종속성의 존재 여부에 의존하여 불일치가 발생할 수 있었습니다. 마이그레이션하려면 접근할 수 없는 타입을 선언하는 모듈에 대한 명시적 의존성을 추가하세요.
>
> 이 변경 사항은 접근할 수 없는 타입에 대한 기타 암시적 참조에 적용된 유사한 변경을 따릅니다. 자세한 내용은 [KTLC-384](compatibility-guide-24.md#forbid-implicit-references-to-inaccessible-types)를 참조하세요.
>
> **지원 중단 주기**:
>
> - 2.2.0: 생성자 호출에서 접근할 수 없는 타입을 암시적으로 사용할 때 경고 보고
> - 2.5.0: 경고를 오류로 격상

### 타입 연산자 및 타입 파라미터 바운드의 상위 바운드 위반 보고 {id="report-upper-bound-violations-in-type-operators-and-type-parameter-bounds"}

> **이슈**: [KTLC-358](https://youtrack.jetbrains.com/issue/KTLC-358)
>
> **컴포넌트**: 핵심 언어 (Core language)
>
> **비호환 변경 유형**: 소스 (source)
>
> **요약**: 이제 컴파일러는 `as` 및 `is` 타입 연산자의 타입과 `where` 절을 포함한 타입 파라미터 바운드에 대해 `UPPER_BOUND_VIOLATED` 오류를 보고합니다. 이전에는 컴파일러가 이러한 위반을 보고하지 않아 유효하지 않은 타입이 생성되거나 `ClassCastException`과 같은 런타임 예외가 발생할 수 있었습니다. 예를 들어 `interface Consumer<T : Consumer<T>>`의 경우, `Any`가 `Consumer<Any>`의 하위 타입이 아니므로 `Impl() as Consumer<Any>` 캐스팅 시 이제 오류가 발생합니다.
>
> **지원 중단 주기**:
>
> - 2.3.0: 타입 연산자 및 타입 파라미터 바운드의 상위 바운드 위반에 대해 경고 보고
> - 2.5.0: 경고를 오류로 격상

### enum 엔트리 및 기본 생성자 프로퍼티에서 `external` 수정자 금지 {id="forbid-external-modifier-on-enum-entries-and-primary-constructor-properties"}

> **이슈**: [KTLC-389](https://youtrack.jetbrains.com/issue/KTLC-389)
>
> **컴포넌트**: 핵심 언어 (Core language)
>
> **비호환 변경 유형**: 소스 (source)
>
> **요약**: Kotlin은 어떤 플랫폼에서도 `external` 프로퍼티를 지원하지 않습니다. 그러나 컴파일러는 enum 엔트리와 기본 생성자에 선언된 프로퍼티에 `external` 수정자를 허용했습니다. 이러한 코드는 런타임에 실패하거나 `external` 수정자가 무시되었습니다. 이제 컴파일러는 이러한 경우에 `external` 수정자를 사용하면 오류를 보고합니다. 마이그레이션하려면 `external` 수정자를 제거하세요.
>
> **지원 중단 주기**:
>
> - 2.4.0: enum 엔트리 및 기본 생성자 프로퍼티에 `external` 수정자를 사용할 때 경고 보고
> - 2.5.0: 경고를 오류로 격상

### 호출 가능 참조의 좌변에서 충돌하는 프로젝션 금지 {id="prohibit-conflicting-projections-in-the-left-hand-side-of-callable-references"}

> **이슈**: [KTLC-393](https://youtrack.jetbrains.com/issue/KTLC-393)
>
> **컴포넌트**: 핵심 언어 (Core language)
>
> **비호환 변경 유형**: 소스 (source)
>
> **요약**: 컴파일러는 이제 타입 참조에서와 동일한 방식으로 호출 가능 참조(callable references)의 좌변에 있는 프로젝션을 검사합니다. 프로젝션이 해당 타입 파라미터의 선언된 변성과 충돌하는 경우 오류를 보고합니다. 예를 들어 `interface Out<out X>`의 경우 `Out<in CharSequence>::func` 참조는 오류를 발생시킵니다. 이전에는 이러한 코드가 컴파일될 수 있었으나 컴파일러 백엔드에서 실패하거나 오류 타입을 생성했습니다. 마이그레이션하려면 프로젝션을 제거하거나 `*`로 교체하세요.
>
> **지원 중단 주기**:
>
> - 2.4.0: 호출 가능 참조의 좌변에 있는 중복 프로젝션에 대해 경고를 보고하고, 충돌하는 프로젝션에 대해 지원 중단 경고 보고
> - 2.5.0: 충돌하는 프로젝션에 대한 지원 중단 경고를 오류로 격상

### import 문에서 외부 클래스의 지원 중단 보고 {id="report-deprecations-of-outer-classes-in-imports"}

> **이슈**: [KTLC-397](https://youtrack.jetbrains.com/issue/KTLC-397)
>
> **컴포넌트**: 핵심 언어 (Core language)
>
> **비호환 변경 유형**: 소스 (source)
>
> **요약**: 컴파일러는 이제 중첩 선언을 import할 때 외부 클래스의 지원 중단(deprecation)을 보고합니다. 예를 들어 `C` 클래스가 deprecated된 경우 컴파일러는 `import my.C.Companion.a`에 대해 지원 중단을 보고합니다. 이전에는 이러한 경우 컴파일러가 지원 중단을 보고하지 않았습니다.
>
> **지원 중단 주기**:
>
> - 2.4.20: 누락되었던 지원 중단 보고, `ERROR` 또는 `HIDDEN` 수준의 지원 중단에 대해 경고 보고
> - 2.5.0: `ERROR` 및 `HIDDEN` 수준의 지원 중단을 오류로 보고

### 한정자의 패키지 부분에 어노테이션, 타입 인수 및 괄호 금지 {id="prohibit-annotations-type-arguments-and-parentheses-on-package-parts-of-qualifiers"}

> **이슈**: [KTLC-396](https://youtrack.jetbrains.com/issue/KTLC-396)
>
> **컴포넌트**: 핵심 언어 (Core language)
>
> **비호환 변경 유형**: 소스 (source)
>
> **요약**: 컴파일러는 이제 한정 표현식(qualified expression)의 패키지 부분에 어노테이션, 타입 인수 또는 괄호를 사용할 때 오류를 보고합니다(예: `part1<Int>.part2.foo()` 또는 `(@MyAnnotation part1.part2).foo()`). 패키지는 타입 인수나 어노테이션을 가질 수 없으며 표현식으로 사용할 수 없으므로 이러한 구조는 아무런 효과가 없었습니다. 마이그레이션하려면 이를 제거하세요.
>
> **지원 중단 주기**:
>
> - 2.4.20: 한정자의 패키지 부분에 어노테이션, 타입 인수 및 괄호를 사용할 때 경고 보고
> - 2.5.0: 경고를 오류로 격상

### 타입 파라미터 상위 바운드를 통한 재귀적 인라인 값 클래스 금지 {id="prohibit-recursive-inline-value-classes-through-type-parameter-upper-bounds"}

> **이슈**: [KTLC-401](https://youtrack.jetbrains.com/issue/KTLC-401)
>
> **컴포넌트**: 핵심 언어 (Core language)
>
> **비호환 변경 유형**: 소스 (source)
>
> **요약**: Kotlin은 이미 `value class Rec(val x: Rec)`와 같이 기본 타입이 재귀적인 인라인 값 클래스를 금지하고 있습니다. 컴파일러는 이제 `value class V<T : V<T>>(val value: T)`와 같이 재귀가 타입 파라미터 상위 바운드를 통해 발생하는 경우에도 오류를 보고합니다. 이전에는 이러한 선언이 백엔드에 따라 다르게 동작했습니다(JVM에서는 작동했지만 Kotlin/Native에서는 컴파일이 종료되지 않음).
>
> **지원 중단 주기**:
>
> - 2.4.20: 타입 파라미터 상위 바운드를 통해 재귀적인 인라인 값 클래스에 대해 경고 보고
> - 2.5.0: 경고를 오류로 격상

### 위임, 복합 대입 및 호출 가능 참조의 컴패니언 객체 접근에 대한 지원 중단 및 opt-in 오류 보고 {id="report-deprecation-and-opt-in-errors-for-companion-object-access-in-delegates-augmented-assignments-and-callable-references"}

> **이슈**: [KTLC-408](https://youtrack.jetbrains.com/issue/KTLC-408)
>
> **컴포넌트**: 핵심 언어 (Core language)
>
> **비호환 변경 유형**: 소스 (source)
>
> **요약**: 클래스 이름이 컴패니언 객체를 암시적으로 참조할 때 컴패니언 객체가 deprecated되었거나 opt-in이 필요한 경우 컴파일러가 지원 중단 및 opt-in 오류를 보고합니다.
> 
> 이전에는 프로퍼티 위임(예: `val x by C`), 복합 대입의 좌변(예: `C += ""`), 또는 일부 호출 가능 참조의 좌변(예: `C::foo`)에서 이러한 접근이 발생할 때 컴파일러가 오류를 보고하지 않았습니다.
>
> **지원 중단 주기**:
>
> - 2.4.20: 이러한 컴패니언 객체 접근에 대해 지원 중단 경고 보고
> - 2.5.0: 지원 중단 및 opt-in 오류 보고

### `-language-version=2.0` 지원 중단 {id="drop-support-for-language-version-2-0"}

> **이슈**: [KT-86132](https://youtrack.jetbrains.com/issue/KT-86132)
>
> **컴포넌트**: 컴파일러 (Compiler)
>
> **비호환 변경 유형**: 소스 (source)
>
> **요약**: Kotlin 2.5.0에서는 `-language-version=2.0` 컴파일러 옵션에 대한 지원이 제거됩니다.
>
> **지원 중단 주기**:
>
> - 2.3.0: 2.0 버전으로 `-language-version` 사용 시 경고 보고
> - 2.5.0: 경고를 오류로 격상

### `-language-version=2.1` 지원 중단 {id="drop-support-for-language-version-2-1"}

> **이슈**: [KT-86132](https://youtrack.jetbrains.com/issue/KT-86132)
>
> **컴포넌트**: 컴파일러 (Compiler)
>
> **비호환 변경 유형**: 소스 (source)
>
> **요약**: Kotlin 2.5.0에서는 `-language-version=2.1` 컴파일러 옵션에 대한 지원이 제거됩니다.
>
> **지원 중단 주기**:
>
> - 2.4.0: 2.1 버전으로 `-language-version` 사용 시 경고 보고
> - 2.5.0: 경고를 오류로 격상

### `-language-version=2.2` 지원 중단 시작 {id="drop-support-for-language-version-2-2"}
>
> **이슈**: [KT-86131](https://youtrack.jetbrains.com/issue/KT-86131)
>
> **컴포넌트**: 컴파일러 (Compiler)
>
> **비호환 변경 유형**: 소스 (source)
>
> **요약**: Kotlin 2.5.0에서는 `-language-version=2.2` 컴파일러 옵션에 대한 지원 중단 주기가 시작됩니다.
>
> **지원 중단 주기**:
>
> - 2.5.0: 2.2 버전으로 `-language-version` 사용 시 경고 보고

### `@Unmodifiable` 및 `@UnmodifiableView`가 지정된 Java 선언에 대해 읽기 전용 컬렉션 타입 강제 {id="enforce-read-only-collection-types-for-java-declarations-annotated-with-unmodifiable-and-unmodifiableview"}

> **이슈**: [KTLC-377](https://youtrack.jetbrains.com/issue/KTLC-377)
>
> **컴포넌트**: Kotlin/JVM
>
> **비호환 변경 유형**: 소스 (source)
>
> **요약**: Kotlin은 이제 `org.jetbrains.annotations.Unmodifiable` 또는 `org.jetbrains.annotations.UnmodifiableView`가 지정된 Java 선언의 컬렉션 타입을 읽기 전용으로 처리합니다(예: `MutableList` 대신 `List`).
> 그 결과 수정 가능한 컬렉션이 예상되는 위치에 이러한 컬렉션을 전달하거나 수정 함수를 호출하면 컴파일러가 오류를 보고합니다. 이전에는 이러한 코드가 컴파일되었으나 런타임에 예외가 발생할 수 있었습니다.
>
> **지원 중단 주기**:
>
> - 2.3.20: `@Unmodifiable` 및 `@UnmodifiableView` 어노테이션 기반의 가변성 불일치에 대해 경고 보고
> - 2.5.0: 경고를 오류로 격상

### Kotlin/Native에서 `-generate-worker-test-runner` 지원 중단 {id="deprecate-generate-worker-test-runner-in-kotlin-native"}

> **이슈**: [KT-61582](https://youtrack.jetbrains.com/issue/KT-61582)
>
> **컴포넌트**: Kotlin/Native
>
> **비호환 변경 유형**: 동작 (behavioral)
>
> **요약**: 메인 스레드 대신 별도의 워커 스레드에서 `kotlin.test` 테스트를 실행하는 `-generate-worker-test-runner`(또는 `-trw`) Kotlin/Native 컴파일러 옵션이 deprecated되었습니다. 마이그레이션하려면 이 옵션을 제거하고 기본 메인 스레드 테스트 러너를 사용하거나, 테스트를 별도 스레드에서 실행해야 하는 경우 구식(obsolete) `Worker` API를 직접 사용하세요.
>
> **지원 중단 주기**:
>
> - 2.5.0: `-generate-worker-test-runner`(`-trw`) 사용 시 경고 보고

### Kotlin/Native에서 즉시 `GlobalData` 초기화 제거 {id="remove-eager-globaldata-initialization-in-kotlin-native"}

> **이슈**: [KT-80005](https://youtrack.jetbrains.com/issue/KT-80005)
>
> **컴포넌트**: Kotlin/Native
>
> **비호환 변경 유형**: 동작 (behavioral)
>
> **요약**: Kotlin/Native 런타임의 즉시 `GlobalData` 초기화(Kotlin에 처음 접근할 때가 아닌 프로그램 시작 시 런타임을 초기화하는 방식) 지원이 제거되었으며, 이를 활성화하는 바이너리 옵션이 deprecated되었습니다. 마이그레이션하려면 프로젝트 구성에서 해당 옵션을 제거하세요.
>
> **지원 중단 주기**:
>
> - 2.3.0: 옵션을 `true`로 설정할 때 경고 보고
> - 2.5.0: 경고를 오류로 격상

### Android NDK 타깃 지원 중단 {id="deprecate-android-ndk-targets"}

> **이슈**: [KT-87873](https://youtrack.jetbrains.com/issue/KT-87873)
>
> **컴포넌트**: Kotlin/Native
>
> **비호환 변경 유형**: 소스 (source)
>
> **요약**: Android NDK 타깃(`androidNativeArm32`, `androidNativeArm64`, `androidNativeX86`, `androidNativeX64`)은 더 이상 적극적으로 유지 관리되지 않으므로 deprecated되었습니다.
>
> **지원 중단 주기**:
>
> - 2.5.0: Android NDK 타깃 선언 시 경고 보고

## 표준 라이브러리 {id="standard-library"}

### 범위 및 수열의 동등성을 대칭적으로 변경 {id="make-equality-of-ranges-and-progressions-symmetric"}

> **이슈**: [KTLC-421](https://youtrack.jetbrains.com/issue/KTLC-421), [KT-48530](https://youtrack.jetbrains.com/issue/KT-48530)
>
> **컴포넌트**: kotlin-stdlib
>
> **비호환 변경 유형**: 동작 (behavioral)
>
> **요약**: 이전에는 경계가 같고 단계(step)가 1인 수열(progression)과 범위를 비교할 때 피연산자의 순서에 따라 다른 결과가 반환되었습니다(`1..2 == 1..2 step 1`은 `false`를 반환하고, `1..2 step 1 == 1..2`는 `true`를 반환).
>
> Kotlin 2.5.0부터 반복 가능한 범위(`CharRange`, `IntRange`, `LongRange`, `UIntRange`, `ULongRange`)는 상위 수열 클래스의 `equals()` 및 `hashCode()` 구현을 사용하므로 두 비교 모두 `true`를 반환합니다. 이로 인해 범위와 수열을 모두 포함하는 set 및 map의 내용이 변경될 수 있습니다. 범위의 `hashCode()` 값도 변경됩니다.
>
> **지원 중단 주기**:
>
> - 2.5.0: 새로운 동작 활성화

### `StringBuilder.append(obj: Any?)` 확장 함수 지원 중단 {id="deprecate-stringbuilder-append-obj-any-extension-function"}

> **이슈**: [KTLC-395](https://youtrack.jetbrains.com/issue/KTLC-395)
>
> **컴포넌트**: kotlin-stdlib
>
> **비호환 변경 유형**: 소스 (source)
>
> **요약**: `StringBuilder.append(obj: Any?)` 확장 함수가 deprecated되었습니다. 대신 `StringBuilder.append(value: Any?)` 멤버 함수를 사용하세요. 이름 있는 인수(named argument) 없이 호출하면 이미 멤버 함수로 확인되므로, 이 변경 사항은 `.append(obj = value)`와 같이 파라미터 이름을 명시적으로 지정한 호출에만 영향을 줍니다. 마이그레이션하려면 호출부에서 파라미터 이름을 제거하세요.
>
> **지원 중단 주기**:
>
> - 1.3.70: `StringBuilder.append(obj: Any?)` 확장 함수 사용 시 경고 보고
> - 2.5.0: 경고를 오류로 격상

## 도구 {id="tools"}

### 최소 요구 런타임 JDK 버전을 JDK 17 이상으로 상향 {id="raise-the-minimum-required-runtime-jdk-version-to-jdk-17-or-later"}

> **이슈**: [KT-88173](https://youtrack.jetbrains.com/issue/KT-88173)
>
> **컴포넌트**: 컴파일러 (Compiler)
>
> **비호환 변경 유형**: 소스 (source)
>
> **요약**: Kotlin 2.5.0부터 Kotlin 컴파일러(`kotlinc` 및 Gradle과 Maven 빌드에서의 Kotlin 컴파일) 실행을 위한 최소 요구 런타임 JDK 버전이 JDK 8에서 JDK 17로 상향됩니다.
>
> 마이그레이션하려면 빌드 도구 또는 컴파일러를 JDK 17 이상으로 실행하세요.
> * Gradle: `org.gradle.java.home` 프로퍼티를 설정하거나(`-Dorg.gradle.java.home` 또는 `gradle.properties`를 통해), `JAVA_HOME`을 설정하거나, JDK 17을 `PATH`에 추가하세요. `jvmToolchain()`은 `-jdk-home` 및 기본 `-jvm-target`만 구성하며 Gradle 데몬을 실행하는 데 사용되는 JDK는 구성하지 않는다는 점에 유의하세요.
> * Maven: `JAVA_HOME`을 설정하거나 JDK 17을 `PATH`에 추가하세요. `jdkToolchain` 및 `maven-toolchains-plugin`은 Maven 프로세스에서 사용하는 런타임 JDK를 변경하지 않는다는 점에 유의하세요.
> * 커맨드 라인 (`kotlinc`): `JAVA_HOME`을 설정하거나 JDK 17을 `PATH`에 추가하세요.
>
> 런타임 JDK를 업그레이드해도 생성되는 바이트코드 버전(`jvmTarget` / `-jvm-target`)이나 컴파일 클래스패스(`-jdk-home`)에는 영향을 주지 않습니다.
>
> 이제 17 이전 버전의 JDK에서 컴파일러를 실행하면 컴파일 오류가 발생합니다. Gradle의 `compilerOptions.freeCompilerArgs`, Maven의 `<args>`, 또는 `kotlinc`에 직접 `-Xallow-pre-17-runtime-jdk` 컴파일러 옵션을 전달하여 일시적으로 오류를 억제할 수 있습니다.
>
> **지원 중단 주기**:
>
> - 2.5.0-Beta1: 17 이전 버전의 JDK에서 Kotlin 컴파일러를 실행할 때 경고 보고
> - 2.5.0-Beta2: 경고를 오류로 격상 (`-Xallow-pre-17-runtime-jdk`로 일시적 억제 가능)
> - 2.5.20-Beta1: JDK 17 이상을 최소 런타임 버전으로 요구하고 `-Xallow-pre-17-runtime-jdk` 지원 중단

### `kotlin.mpp.freeCompilerArgsForSourceSet` Gradle 프로퍼티 지원 중단 {id="deprecate-kotlin-mpp-freecompilerargsforsourceset-gradle-property"}

> **이슈**: [KT-86611](https://youtrack.jetbrains.com/issue/KT-86611)
>
> **컴포넌트**: Gradle
>
> **비호환 변경 유형**: 소스 (source)
>
> **요약**: 지정된 Kotlin Multiplatform 소스 세트에 Kotlin 컴파일러 인수를 문자열로 전달하는 `kotlin.mpp.freeCompilerArgsForSourceSet.<source-set-name>` Gradle 프로퍼티가 deprecated되었습니다.
> 대신 [`compilerOptions.freeCompilerArgs`](gradle-compiler-options.md) DSL을 사용하세요. Gradle 프로퍼티를 통해 컴파일러 인수를 구성해야 하는 경우, 빌드 스크립트에서 커스텀 프로퍼티를 `compilerOptions.freeCompilerArgs` DSL에 연결하세요.
>
> **지원 중단 주기**:
>
> - 2.5.0: `kotlin.mpp.freeCompilerArgsForSourceSet` Gradle 프로퍼티 사용 시 경고 보고

### Wasm JS 타깃 선언에서 `ExperimentalWasmDsl` 어노테이션 제거 {id="remove-the-experimentalwasmdsl-annotation-from-wasm-js-target-declarations"}

> **이슈**: [KT-87562](https://youtrack.jetbrains.com/issue/KT-87562)
>
> **컴포넌트**: Gradle
>
> **비호환 변경 유형**: 소스 (source)
>
> **요약**: Kotlin/Wasm 안정화의 일환으로 `wasmJs` 타깃과 관련된 Kotlin Gradle 플러그인 선언에 더 이상 `@ExperimentalWasmDsl` 어노테이션이 지정되지 않습니다. 이를 사용하기 위해 더 이상 opt-in할 필요가 없습니다.
>
> **지원 중단 주기**:
>
> - 2.5.0: `wasmJs` 타깃 관련 선언에서 `@ExperimentalWasmDsl` 어노테이션 제거

### Kotlin Gradle 플러그인이 여러 번 로드될 때 오류 보고 {id="report-an-error-when-the-kotlin-gradle-plugin-is-loaded-multiple-times"}

> **이슈**: [KT-30276](https://youtrack.jetbrains.com/issue/KT-30276), [KT-61225](https://youtrack.jetbrains.com/issue/KT-61225)
>
> **컴포넌트**: Gradle
>
> **비호환 변경 유형**: 동작 (behavioral)
>
> **요약**: 빌드 내의 하위 프로젝트나 클래스로더 전반에서 Kotlin Gradle 플러그인이 여러 번 로드될 때 오류를 보고하고 빌드를 실패 처리합니다.
>
> 이 오류를 방지하려면 루트 프로젝트의 `plugins {}` 블록(또는 `buildSrc` / convention 플러그인)에서 플러그인을 버전과 함께 `apply false`로 선언하고 하위 프로젝트에서는 명시적인 플러그인 버전을 생략하여 공통 부모 클래스로더에서 플러그인이 한 번만 로드되도록 하세요.
>
> **지원 중단 주기**:
>
> - 1.3.30: Kotlin Gradle 플러그인이 여러 번 로드될 때 경고 보고
> - 2.5.0: 경고를 오류로 격상

### `implementationMetadataConfigurationName` 프로퍼티 지원 중단 {id="deprecate-implementationmetadataconfigurationname-property"}

> **이슈**: [KT-55312](https://youtrack.jetbrains.com/issue/KT-55312), [KT-80897](https://youtrack.jetbrains.com/issue/KT-80897)
>
> **컴포넌트**: Gradle
>
> **비호환 변경 유형**: 소스 (source)
>
> **요약**: `KotlinSourceSet` 인터페이스의 `implementationMetadataConfigurationName` 프로퍼티가 deprecated되었습니다.
>
> **지원 중단 주기**:
>
> - 1.8.20: `implementationMetadataConfigurationName` 프로퍼티 사용 시 경고 보고
> - 2.2.0: 경고를 오류로 격상
> - 2.3.0: 프로퍼티 숨김
> - 2.5.0: 프로퍼티 제거

### `wasm()` 타깃 지원 중단 {id="deprecate-wasm-target"}

> **이슈**: [KT-89510](https://youtrack.jetbrains.com/issue/KT-89510)
>
> **컴포넌트**: Gradle
>
> **비호환 변경 유형**: 소스 (source)
>
> **요약**: `wasm()` 타깃 함수가 deprecated되었습니다. 대신 `wasmJs()` 타깃을 사용하세요.
>
> **지원 중단 주기**:
>
> - 2.0.0: `wasm()` 타깃 사용 시 경고 보고
> - 2.2.0: 경고를 오류로 격상
> - 2.5.0: `wasm()` 타깃 함수 제거

### `NodeJsRootExtension`의 프로퍼티 지원 중단 {id="deprecate-properties-in-nodejsrootextension"}

> **이슈**: [KT-89508](https://youtrack.jetbrains.com/issue/KT-89508)
>
> **컴포넌트**: Gradle
>
> **비호환 변경 유형**: 소스 (source)
>
> **요약**: `NodeJsRootExtension` 확장의 프로퍼티가 deprecated되었습니다. 대신 `NodeJsEnvSpec` 및 `WasmNodeJsEnvSpec` 확장을 사용하세요. 루트 프로젝트에서 구성되는 `NodeJsRootExtension`과 달리 이 확장들은 프로젝트별로 구성됩니다.
>
> **지원 중단 주기**:
>
> - 2.0.0: `NodeJsRootExtension` 프로퍼티 사용 시 경고 보고
> - 2.2.0: 경고를 오류로 격상
> - 2.5.0: 지원 중단된 프로퍼티 제거

### Binaryen 선언 지원 중단 {id="deprecate-binaryen-declarations"}

> **이슈**: [KT-89509](https://youtrack.jetbrains.com/issue/KT-89509), [KT-84258](https://youtrack.jetbrains.com/issue/KT-84258)
>
> **컴포넌트**: Gradle
>
> **비호환 변경 유형**: 소스 (source)
>
> **요약**: Kotlin Gradle 플러그인의 다음 Binaryen 관련 선언이 deprecated되었습니다.
>
> * `inputFileProperty`
> * `outputFileName`
> * `outputFileProperty`
> * `binaryenArgs`
>
> 대신 프로젝트별로 구성되는 `BinaryenEnvSpec` 확장을 사용하세요.
>
> **지원 중단 주기**:
>
> - 2.0.0: Binaryen 선언 사용 시 경고 보고
> - 2.2.0: 경고를 오류로 격상
> - 2.5.0: 지원 중단된 선언 제거

### 공개 `KotlinJsIrTarget` 생성자 지원 중단 {id="deprecate-public-kotlinjsirtarget-constructor"}

> **이슈**: [KT-86112](https://youtrack.jetbrains.com/issue/KT-86112)
>
> **컴포넌트**: Gradle
>
> **비호환 변경 유형**: 소스 (source)
>
> **요약**: 공개 `KotlinJsIrTarget(project: Project, platformType: KotlinPlatformType, isMpp: Boolean)` 생성자가 deprecated되었습니다. Kotlin Gradle 플러그인이 내부적으로 인스턴스를 생성하므로 `KotlinJsIrTarget` 인스턴스를 직접 생성할 필요가 없습니다.
>
> **지원 중단 주기**:
>
> - 2.4.20: 공개 `KotlinJsIrTarget` 생성자 사용 시 경고 보고
> - 2.5.0: 경고를 오류로 격상

### `services` 파라미터가 있는 `resolveRootProject()` 함수 지원 중단 {id="deprecate-resolverootproject-function-with-the-services-parameter"}

> **이슈**: [KT-84740](https://youtrack.jetbrains.com/issue/KT-84740)
>
> **컴포넌트**: Gradle
>
> **비호환 변경 유형**: 소스 (source)
>
> **요약**: `NpmApiExecution` 인터페이스에서 사용되지 않는 `services: ServiceRegistry` 파라미터가 포함된 `resolveRootProject()` 함수 오버로드가 deprecated되었습니다. 마이그레이션하려면 deprecation의 `ReplaceWith` 인수에서 제안하는 `resolveRootProject(logger, nodeJs, packageManagerEnvironment, cliArgs)` 오버로드를 사용하세요.
>
> **지원 중단 주기**:
>
> - 2.4.0: `services` 파라미터와 함께 `resolveRootProject()` 사용 시 경고 보고
> - 2.5.0: 경고를 오류로 격상

### Build tools API를 사용하지 않는 기존 Kotlin/JVM 컴파일 모드 제거 {id="remove-the-legacy-mode-for-kotlin-jvm-compilation-without-the-build-tools-api"}

> **이슈**: [KT-85434](https://youtrack.jetbrains.com/issue/KT-85434)
>
> **컴포넌트**: Gradle
>
> **비호환 변경 유형**: 동작 (behavioral)
>
> **요약**: Kotlin Gradle 플러그인은 계속해서 [Build tools API](build-tools-api.md)로 마이그레이션하고 있으며 Kotlin 컴파일러를 호출하는 이전 방식을 제거하고 있습니다. 이제 Kotlin Gradle 플러그인은 모든 Kotlin/JVM 컴파일을 Build tools API를 통해 실행합니다. `kotlin.compiler.runViaBuildToolsApi` Gradle 프로퍼티는 더 이상 영향을 주지 않으므로 `gradle.properties` 파일에서 제거할 수 있습니다. 이 변경 사항이 빌드에 미치는 다른 영향은 없습니다.
>
> **지원 중단 주기**:
>
> - 2.4.0: 경고 보고
> - 2.5.0: Build tools API를 사용하지 않는 기존 Kotlin/JVM 컴파일 모드 제거

### Build tools API 컴파일러 인수의 `contains()` 함수 지원 중단 {id="deprecate-contains-function-in-build-tools-api-compiler-arguments"}

> **이슈**: [KT-85448](https://youtrack.jetbrains.com/issue/KT-85448)
>
> **컴포넌트**: Build tools API
>
> **비호환 변경 유형**: 소스 (source), 동작 (behavioral)
>
> **요약**: `JvmCompilerArguments`와 같은 [Build tools API](build-tools-api.md) 컴파일러 인수 클래스에서 `contains()` 함수를 호출하는 것이 deprecated되었습니다. Kotlin 2.3.20부터 모든 컴파일러 인수에 기본값이 지정되어 있으므로 이 함수는 항상 `true`를 반환하며 인수의 존재 여부를 검사하는 것은 불필요합니다. 마이그레이션하려면 이 함수의 호출을 제거하세요.
>
> **지원 중단 주기**:
>
> - 2.4.0: `contains()` 함수 사용 시 경고 보고
> - 2.5.0: 경고를 오류로 격상

### `applyArgumentStrings()` 및 `applyCommandLineArguments()`에서 지원되지 않는 컴파일러 인수 금지 {id="prohibit-unsupported-compiler-arguments-in-applyargumentstrings-and-applycommandlinearguments"}

> **이슈**: [KT-85439](https://youtrack.jetbrains.com/issue/KT-85439), [KT-85464](https://youtrack.jetbrains.com/issue/KT-85464)
>
> **컴포넌트**: Build tools API
>
> **비호환 변경 유형**: 동작 (behavioral)
>
> **요약**: Build tools API에서 `applyArgumentStrings()` 함수를 통해 일부 Kotlin 컴파일러 인수를 전달하는 것을 더 이상 허용하지 않습니다. 동일한 제한이 `applyArgumentStrings()`를 대체하는 `applyCommandLineArguments()` 함수에도 적용됩니다. 이러한 인수는 Build tools API가 자체적으로 관리하는 구성과 충돌하거나 Build tools API에서 지원하지 않는 기능을 나타냅니다.
>
> * `-Xenable-incremental-compilation`
> * `-Xrepl`
> * `-d`
> * `-expression` 및 단축형 `-e`
> * `-include-runtime`
> * `-Xbuild-file` 및 deprecated된 명칭 `-module`
>
> 이러한 인수를 `applyArgumentStrings()`에 전달하면 컴파일이 실패합니다. 컴파일러 버전 및 인수 유효성 검사가 수행되는 시점에 따라 Build tools API는 `CompilerArgumentsParseException`을 발생시키거나 컴파일 실행 시 파싱 오류를 보고합니다. 이 변경 사항은 Build tools API에만 영향을 줍니다. 해당 옵션들은 Kotlin 커맨드 라인 컴파일러에서 계속 사용할 수 있습니다.
>
> 마이그레이션 방법:
>
> * `-Xenable-incremental-compilation`을 `JvmCompilationOperation.INCREMENTAL_COMPILATION` 구성 옵션으로 대체하세요.
> * `-d`를 `JvmPlatformToolchain.jvmCompilationOperationBuilder()` 함수의 `destinationDirectory` 파라미터로 대체하세요.
> * Build tools API에서 지원하지 않는 기능이므로 `applyArgumentStrings()` 호출에서 `-Xrepl`, `-expression`(`-e`), `-include-runtime`, `-Xbuild-file`(`-module`)을 제거하세요.
>
> **지원 중단 주기**:
>
> - 2.4.0: 이러한 인수가 `applyArgumentStrings()`에 전달될 때 경고 보고
> - 2.5.0: 경고를 오류로 격상

### `JvmSnapshotBasedIncrementalCompilationConfiguration`에서 `MONOTONOUS_INCREMENTAL_COMPILE_SET_EXPANSION` 옵션 제거 {id="remove-monotonous-incremental-compile-set-expansion-option-from-jvmsnapshotbasedincrementalcompilationconfiguration"}

> **이슈**: [KT-88776](https://youtrack.jetbrains.com/issue/KT-88776)
>
> **컴포넌트**: Build tools API
>
> **비호환 변경 유형**: 소스 (source), 동작 (behavioral)
>
> **요약**: 실험적인 `JvmSnapshotBasedIncrementalCompilationConfiguration.MONOTONOUS_INCREMENTAL_COMPILE_SET_EXPANSION` 옵션이 deprecated 및 제거되었습니다. 대신 `BaseIncrementalCompilationConfiguration.MONOTONOUS_INCREMENTAL_COMPILE_SET_EXPANSION`을 사용하세요.
>
> **지원 중단 주기**:
>
> - 2.4.0: `JvmSnapshotBasedIncrementalCompilationConfiguration.MONOTONOUS_INCREMENTAL_COMPILE_SET_EXPANSION` 사용 시 경고 보고
> - 2.5.0: 옵션 제거

### `applyArgumentStrings()` 함수 지원 중단 {id="deprecate-applyargumentstrings-function"}

> **이슈**: [KT-86169](https://youtrack.jetbrains.com/issue/KT-86169)
>
> **컴포넌트**: Build tools API
>
> **비호환 변경 유형**: 소스 (source)
>
> **요약**: Build tools API의 `applyArgumentStrings()` 함수는 이전에 설정된 값을 기본값으로 조용히 재설정하는 안전하지 않고 직관적이지 않은 동작 방식으로 인해 deprecated되었습니다.
> 대신 새로운 `applyCommandLineArguments()` 함수를 사용하세요. 이 함수는 명시적으로 지정한 값만 설정하며 다른 옵션에는 영향을 주지 않습니다.
>
> **지원 중단 주기**:
>
> - 2.5.0: `applyArgumentStrings()` 함수 사용 시 경고 보고