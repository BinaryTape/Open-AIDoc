[//]: # (title: Kotlin 2.2.x 호환성 가이드)

_[현대적인 언어 유지(Keeping the Language Modern)](kotlin-evolution-principles.md)_와 _[편안한 업데이트(Comfortable Updates)](kotlin-evolution-principles.md)_는 Kotlin 언어 설계의 기본 원칙 중 하나입니다. 전자는 언어 발전을 가로막는 요소를 제거해야 한다는 원칙이며, 후자는 코드 마이그레이션이 최대한 순조롭게 진행될 수 있도록 이러한 제거 계획을 사전에 명확히 소통해야 한다는 원칙입니다.

대부분의 언어 변경 사항은 업데이트 변경 로그나 컴파일러 경고와 같은 다른 채널을 통해 이미 발표되었지만, 이 문서는 이를 모두 요약하여 Kotlin 2.1에서 Kotlin 2.2로 마이그레이션하기 위한 완벽한 레퍼런스를 제공합니다.

## 기본 용어 {id="basic-terms"}

이 문서에서는 몇 가지 유형의 호환성을 소개합니다.

- _source(소스)_: 소스 비호환(source-incompatible) 변경은 이전에 오류나 경고 없이 컴파일되던 코드가 더 이상 컴파일되지 않도록 만듭니다.
- _binary(바이너리)_: 두 개의 바이너리 아티팩트를 서로 교체해도 로딩이나 링킹 오류가 발생하지 않는 경우를 바이너리 호환(binary-compatible)이라고 합니다.
- _behavioral(동작)_: 변경 사항을 적용하기 전과 후에 동일한 프로그램이 다른 동작을 보이는 경우를 동작 비호환(behavioral-incompatible)이라고 합니다.

이러한 정의는 순수 Kotlin에만 적용된다는 점을 유의하세요. 다른 언어의 관점(예: Java)에서의 Kotlin 코드 호환성은 이 문서의 범위를 벗어납니다.

## 언어 (Language) {id="language"}

### `-language-version`에서 1.6 및 1.7 지원 중단 {id="drop-support-in-language-version-for-1-6-and-1-7"}

> **이슈**: [KT-71793](https://youtrack.jetbrains.com/issue/KT-71793)
>
> **컴포넌트**: 컴파일러
>
> **비호환 변경 유형**: source
>
> **간략한 요약**: Kotlin 2.2부터 컴파일러가 더 이상 [`-language-version=1.6`](compiler-reference.md#language-version-version) 또는 `-language-version=1.7`을 지원하지 않습니다.
> 즉, 1.8 이전 버전의 언어 기능 세트는 더 이상 지원되지 않습니다. 그러나 언어 자체는 여전히 Kotlin 1.0과 완벽하게 하위 호환됩니다.
>
> **지원 중단 주기**:
>
> - 2.1.0: 1.6 및 1.7 버전과 함께 `-language-version`을 사용할 때 경고 표시
> - 2.2.0: 1.8 및 1.9 버전과 함께 `-language-version`을 사용할 때 경고 표시; 1.6 및 1.7 버전에 대해서는 경고를 오류로 격상

### 애너테이션이 적용된 람다에 기본적으로 invokedynamic 활성화 {id="enable-invokedynamic-for-annotated-lambdas-by-default"}

> **이슈**: [KTLC-278](https://youtrack.jetbrains.com/issue/KTLC-278)
>
> **컴포넌트**: 핵심 언어
>
> **비호환 변경 유형**: behavioral
>
> **간략한 요약**: 애너테이션이 적용된 람다가 이제 기본적으로 `LambdaMetafactory`를 통한 `invokedynamic`을 사용하여 Java 람다와 동작을 일치시킵니다.
> 이는 생성된 람다 클래스에서 애너테이션을 검색하는 데 의존했던 리플렉션 기반 코드에 영향을 줍니다.
> 이전 동작으로 되돌리려면 `-Xindy-allow-annotated-lambdas=false` 컴파일러 옵션을 사용하세요.
>
> **지원 중단 주기**:
>
> - 2.2.0: 애너테이션이 적용된 람다에 대해 기본적으로 `invokedynamic` 활성화

### K2에서 확장된 타입에 변성이 있는 타입 별칭에 대한 생성자 호출 및 상속 금지 {id="prohibit-constructor-call-and-inheritance-on-type-aliases-with-variance-in-expanded-types-in-k2"}

> **이슈**: [KTLC-4](https://youtrack.jetbrains.com/issue/KTLC-4)
>
> **컴포넌트**: 핵심 언어
>
> **비호환 변경 유형**: source
>
> **간략한 요약**: `out`과 같은 변성(variance) 한정자를 사용하는 타입으로 확장되는 타입 별칭(type alias)을 사용한 생성자 호출 및 상속이 K2 컴파일러에서 더 이상 지원되지 않습니다.
> 이를 통해 원본 타입을 직접 사용하는 것은 허용되지 않았으나 타입 별칭을 통한 동일한 사용은 허용되었던 불일치를 해결합니다.
> 마이그레이션하려면 필요한 곳에 원본 타입을 명시적으로 사용하세요.
>
> **지원 중단 주기**:
>
> - 2.0.0: 변성 한정자가 있는 타입으로 확장되는 타입 별칭에 대한 생성자 호출 또는 상위 타입 사용 시 경고 표시
> - 2.2.0: 경고를 오류로 격상

### Kotlin getter로부터의 합성 프로퍼티 생성 금지 {id="prohibit-synthetic-properties-from-kotlin-getters"}

> **이슈**: [KTLC-272](https://youtrack.jetbrains.com/issue/KTLC-272)
>
> **컴포넌트**: 핵심 언어
>
> **비호환 변경 유형**: source
>
> **간략한 요약**: Kotlin에 정의된 getter에 대해 합성 프로퍼티(synthetic property)가 더 이상 허용되지 않습니다.
> 이는 Java 클래스가 Kotlin 클래스를 상속하는 경우와 `java.util.LinkedHashSet`과 같은 매핑된 타입을 다룰 때 영향을 줍니다.
> 마이그레이션하려면 프로퍼티 접근 대신 해당하는 getter 함수를 직접 호출하도록 변경하세요.
>
> **지원 중단 주기**:
>
> - 2.0.0: Kotlin getter로부터 생성된 합성 프로퍼티에 접근할 때 경고 표시
> - 2.2.0: 경고를 오류로 격상

### JVM에서 인터페이스 함수의 기본 메서드 생성 방식 변경 {id="change-default-method-generation-for-interface-functions-on-jvm"}

> **이슈**: [KTLC-269](https://youtrack.jetbrains.com/issue/KTLC-269)
>
> **컴포넌트**: 핵심 언어
>
> **비호환 변경 유형**: binary
>
> **간략한 요약**: 별도로 설정하지 않는 한, 인터페이스에 선언된 함수가 이제 JVM 기본 메서드(default method)로 컴파일됩니다.
> 이로 인해 관련 없는 상위 타입들이 충돌하는 구현을 정의할 때 Java 코드에서 컴파일 오류가 발생할 수 있습니다.
> 이 동작은 이제 안정화된 `-jvm-default` 컴파일러 옵션으로 제어되며, 기존의 `-Xjvm-default` 옵션을 대체합니다.
> 기본 구현이 `DefaultImpls` 클래스 및 하위 클래스에서만 생성되던 이전 동작으로 복원하려면 `-jvm-default=disable`을 사용하세요.
>
> **지원 중단 주기**:
>
> - 2.2.0: `-jvm-default` 컴파일러 옵션의 기본값이 `enable`로 설정됨

### 애너테이션 프로퍼티에 필드 타깃 애너테이션 금지 {id="forbid-field-targeted-annotations-on-annotation-properties"}

> **이슈**: [KTLC-7](https://youtrack.jetbrains.com/issue/KTLC-7)
>
> **컴포넌트**: 핵심 언어
>
> **비호환 변경 유형**: source
>
> **간략한 요약**: 애너테이션 프로퍼티에 필드 타깃(field-targeted) 애너테이션이 더 이상 허용되지 않습니다.
> 이러한 애너테이션은 관찰 가능한 효과가 없었지만, 이 변경 사항은 이에 의존했던 커스텀 IR 플러그인에 영향을 줄 수 있습니다.
> 마이그레이션하려면 프로퍼티에서 필드 타깃 애너테이션을 제거하세요.
>
> **지원 중단 주기**:
>
> - 2.1.0: 애너테이션 프로퍼티에서 `@JvmField` 애너테이션이 경고와 함께 지원 중단됨
> - 2.1.20: 애너테이션 프로퍼티의 모든 필드 타깃 애너테이션에 대해 경고 표시
> - 2.2.0: 경고를 오류로 격상

### 타입 별칭에서 reified 타입 파라미터 금지 {id="forbid-reified-type-parameters-in-type-aliases"}

> **이슈**: [KTLC-5](https://youtrack.jetbrains.com/issue/KTLC-5)
>
> **컴포넌트**: 핵심 언어
>
> **비호환 변경 유형**: source
>
> **간략한 요약**: 타입 별칭의 타입 파라미터에 `reified` 한정자가 더 이상 허용되지 않습니다.
> 실체화된(reified) 타입 파라미터는 인라인 함수에서만 유효하므로, 타입 별칭에서 이를 사용하는 것은 아무런 효과가 없었습니다.
> 마이그레이션하려면 `typealias` 선언에서 `reified` 한정자를 제거하세요.
>
> **지원 중단 주기**:
>
> - 2.1.0: 타입 별칭의 reified 타입 파라미터에 대해 경고 표시
> - 2.2.0: 경고를 오류로 격상

### `Number` 및 `Comparable`에 대한 인라인 값 클래스의 타입 검사 수정 {id="correct-type-checks-on-inline-value-classes-for-number-and-comparable"}

> **이슈**: [KTLC-21](https://youtrack.jetbrains.com/issue/KTLC-21)
>
> **컴포넌트**: Kotlin/JVM
>
> **비호환 변경 유형**: behavioral
>
> **간략한 요약**: `is` 및 `as` 검사에서 인라인 값 클래스(inline value class)가 더 이상 `java.lang.Number` 또는 `java.lang.Comparable`의 구현체로 취급되지 않습니다.
> 이러한 검사는 이전에 박싱된 인라인 클래스에 적용될 때 잘못된 결과를 반환했습니다.
> 이제 해당 최적화는 원시 타입(primitive type) 및 그 래퍼(wrapper)에만 적용됩니다.
>
> **지원 중단 주기**:
>
> - 2.2.0: 새로운 동작 활성화

### 간접 종속성의 접근 불가능한 제네릭 타입 금지 {id="prohibit-inaccessible-generic-types-from-indirect-dependencies"}

> **이슈**: [KTLC-3](https://youtrack.jetbrains.com/issue/KTLC-3)
>
> **컴포넌트**: 핵심 언어
>
> **비호환 변경 유형**: source
>
> **간략한 요약**: K2 컴파일러는 이제 컴파일러에 표시되지 않는 간접 종속성의 타입을 사용할 때 오류를 보고합니다.
> 이는 누락된 종속성으로 인해 참조된 타입을 사용할 수 없는 람다 파라미터 또는 제네릭 타입 인수와 같은 경우에 영향을 미칩니다.
>
> **지원 중단 주기**:
>
> - 2.0.0: 람다 내의 접근 불가능한 제네릭 타입 및 접근 불가능한 제네릭 타입 인수의 특정 사용에 대해 오류 보고, 람다 내의 접근 불가능한 비제네릭 타입 및 표현식과 상위 타입에서의 접근 불가능한 타입 인수에 대해 경고 보고
> - 2.1.0: 람다 내의 접근 불가능한 비제네릭 타입에 대한 경고를 오류로 격상
> - 2.2.0: 표현식 타입에서 접근 불가능한 타입 인수에 대한 경고를 오류로 격상

### 타입 파라미터 상한에 대한 가시성 검사 강제 {id="enforce-visibility-checks-on-type-parameter-bounds"}

> **이슈**: [KTLC-274](https://youtrack.jetbrains.com/issue/KTLC-274)
>
> **컴포넌트**: 핵심 언어
>
> **비호환 변경 유형**: source
>
> **간략한 요약**: 함수와 프로퍼티는 이제 선언 자체보다 가시성이 더 제한적인 타입 파라미터 상한(bound)을 사용할 수 없습니다.
> 이를 통해 접근할 수 없는 타입이 간접적으로 노출되는 것을 방지합니다. 기존에는 오류 없이 컴파일되었으나 일부 경우 런타임 오류나 IR 유효성 검사 오류로 이어졌습니다.
>
> **지원 중단 주기**:
>
> - 2.1.0: 타입 파라미터의 상한이 선언의 가시성 범위에서 보이지 않을 때 경고 표시
> - 2.2.0: 경고를 오류로 격상

### private이 아닌 인라인 함수에서 private 타입을 노출할 때 오류 보고 {id="report-errors-when-exposing-private-types-in-non-private-inline-functions"}

> **이슈**: [KT-70916](https://youtrack.jetbrains.com/issue/KT-70916)
>
> **컴포넌트**: 핵심 언어
>
> **비호환 변경 유형**: source
>
> **간략한 요약**: private이 아닌 인라인 함수에서 private 타입, 함수 또는 프로퍼티에 접근하는 것이 더 이상 허용되지 않습니다.
> 마이그레이션하려면 private 엔티티 참조를 피하거나, 함수를 private으로 만들거나, `inline` 한정자를 제거하세요.
> `inline`을 제거하면 바이너리 호환성이 깨진다는 점에 유의하세요.
>
> **지원 중단 주기**:
>
> - 2.2.0: private이 아닌 인라인 함수에서 private 타입 또는 멤버에 접근할 때 오류 보고

### 파라미터 기본값으로 사용되는 람다에서 비로컬 반환 금지 {id="forbid-non-local-returns-in-lambdas-used-as-parameter-s-default-value"}

> **이슈**: [KTLC-286](https://youtrack.jetbrains.com/issue/KTLC-286)
>
> **컴포넌트**: 핵심 언어
>
> **비호환 변경 유형**: source
>
> **간략한 요약**: 파라미터의 기본값으로 사용되는 람다에서 비로컬 반환(non-local return) 문이 더 이상 허용되지 않습니다.
> 이 패턴은 이전에는 컴파일되었으나 런타임 충돌로 이어졌습니다. 마이그레이션하려면 비로컬 반환을 피하도록 람다를 다시 작성하거나 해당 로직을 기본값 외부로 옮기세요.
>
> **지원 중단 주기**:
>
> - 2.2.0: 파라미터 기본값으로 사용되는 람다에서 비로컬 반환 사용 시 오류 보고

## 표준 라이브러리 (Standard library) {id="standard-library"}

### `kotlin.native.Throws` 지원 중단 {id="deprecate-kotlin-native-throws"}

> **이슈**: [KT-72137](https://youtrack.jetbrains.com/issue/KT-72137)
>
> **컴포넌트**: Kotlin/Native
>
> **비호환 변경 유형**: source
>
> **간략한 요약**: `kotlin.native.Throws`가 지원 중단되었습니다. 대신 공통 [`kotlin.Throws`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin/-throws/) 애너테이션을 사용하세요.
>
> **지원 중단 주기**:
>
> - 1.9.0: `kotlin.native.Throws` 사용 시 경고 표시
> - 2.2.0: 경고를 오류로 격상

### `AbstractDoubleTimeSource` 지원 중단 {id="deprecate-abstractdoubletimesource"}

> **이슈**: [KT-72137](https://youtrack.jetbrains.com/issue/KT-72137)
>
> **컴포넌트**: kotlin-stdlib
>
> **비호환 변경 유형**: source
>
> **간략한 요약**: `AbstractDoubleTimeSource`가 지원 중단되었습니다. 대신 [`AbstractLongTimeSource`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.time/-abstract-long-time-source/)를 사용하세요.
>
> **지원 중단 주기**:
>
> - 1.8.20: `AbstractDoubleTimeSource` 사용 시 경고 표시
> - 2.2.0: 경고를 오류로 격상

## 도구 (Tools) {id="tools"}

### 소스를 교체하도록 `KotlinCompileTool`의 `setSource()` 함수 수정 {id="correct-setsource-function-in-kotlincompiletool-to-replace-sources"}

> **이슈**: [KT-59632](https://youtrack.jetbrains.com/issue/KT-59632)
>
> **컴포넌트**: Gradle
>
> **비호환 변경 유형**: behavioral
>
> **간략한 요약**: [`KotlinCompileTool`](https://kotlinlang.org/api/kotlin-gradle-plugin/kotlin-gradle-plugin-api/org.jetbrains.kotlin.gradle.tasks/-kotlin-compile-tool/#) 인터페이스의 [`setSource()`](https://kotlinlang.org/api/kotlin-gradle-plugin/kotlin-gradle-plugin-api/org.jetbrains.kotlin.gradle.tasks/-kotlin-compile-tool/set-source.html#) 함수가 이제 기존 소스에 추가하는 대신 설정된 소스를 교체합니다.
> 기존 소스를 교체하지 않고 소스를 추가하려면 [`source()`](https://kotlinlang.org/api/kotlin-gradle-plugin/kotlin-gradle-plugin-api/org.jetbrains.kotlin.gradle.tasks/-kotlin-compile-tool/source.html#) 함수를 사용하세요.
>
> **지원 중단 주기**:
>
> - 2.2.0: 새로운 동작 활성화

### `KotlinCompilationOutput#resourcesDirProvider` 프로퍼티 지원 중단 {id="deprecate-kotlincompilationoutput-resourcesdirprovider-property"}

> **이슈**: [KT-70620](https://youtrack.jetbrains.com/issue/KT-70620)
>
> **컴포넌트**: Gradle
>
> **비호환 변경 유형**: source
>
> **간략한 요약**: `KotlinCompilationOutput#resourcesDirProvider` 프로퍼티가 지원 중단되었습니다.
> 추가 리소스 디렉터리를 추가하려면 Gradle 빌드 스크립트에서 대신 [`KotlinSourceSet.resources`](https://kotlinlang.org/api/kotlin-gradle-plugin/kotlin-gradle-plugin-api/org.jetbrains.kotlin.gradle.plugin/-kotlin-source-set/resources.html)를 사용하세요.
>
> **지원 중단 주기**:
>
> - 2.1.0: `KotlinCompilationOutput#resourcesDirProvider`가 경고와 함께 지원 중단됨
> - 2.2.0: 경고를 오류로 격상

### `BaseKapt.annotationProcessorOptionProviders` 프로퍼티 지원 중단 {id="deprecate-basekapt-annotationprocessoroptionproviders-property"}

> **이슈**: [KT-58009](https://youtrack.jetbrains.com/issue/KT-58009)
>
> **컴포넌트**: Gradle
>
> **비호환 변경 유형**: source
>
> **간략한 요약**: [`BaseKapt.annotationProcessorOptionProviders`](https://kotlinlang.org/api/kotlin-gradle-plugin/kotlin-gradle-plugin-api/org.jetbrains.kotlin.gradle.tasks/-base-kapt/annotation-processor-option-providers.html#) 프로퍼티가 지원 중단되었으며, `MutableList<Any>` 대신 `ListProperty<CommandLineArgumentProvider>`를 허용하는 `BaseKapt.annotationProcessorOptionsProviders`로 대체됩니다.
> 이를 통해 예상되는 요소 타입을 명확히 정의하고 중첩 리스트와 같은 잘못된 요소를 추가하여 발생하는 런타임 오류를 방지합니다.
> 현재 코드에서 단일 요소로 리스트를 추가하고 있다면, `add()` 함수를 `addAll()` 함수로 교체하세요.
>
> **지원 중단 주기**:
>
> - 2.2.0: API에 새로운 타입 적용

### `kotlin-android-extensions` 플러그인 지원 중단 {id="deprecate-kotlin-android-extensions-plugin"}

> **이슈**: [KT-72341](https://youtrack.jetbrains.com/issue/KT-72341/)
>
> **컴포넌트**: Gradle
>
> **비호환 변경 유형**: source
>
> **간략한 요약**: `kotlin-android-extensions` 플러그인이 지원 중단되었습니다. 대신 `Parcelable` 구현 생성기에는 별도의 플러그인인 [`kotlin-parcelize`](https://plugins.gradle.org/plugin/org.jetbrains.kotlin.plugin.parcelize)를 사용하고, 합성 뷰에는 Android Jetpack의 [뷰 바인딩(view binding)](https://developer.android.com/topic/libraries/view-binding)을 사용하세요.
>
> **지원 중단 주기**:
>
> - 1.4.20: 플러그인 지원 중단
> - 2.1.20: 구성 오류가 도입되고 플러그인 코드가 실행되지 않음
> - 2.2.0: 플러그인 코드 제거
> - 2.4.0: 플러그인 ID 제거

### `kotlinOptions` DSL 지원 중단 {id="deprecate-kotlinoptions-dsl"}

> **이슈**: [KT-54110](https://youtrack.jetbrains.com/issue/KT-54110)
>
> **컴포넌트**: Gradle
>
> **비호환 변경 유형**: source
>
> **간략한 요약**: `kotlinOptions` DSL 및 관련 `KotlinCompile<KotlinOptions>` 태스크 인터페이스를 통해 컴파일러 옵션을 설정하는 기능이 새로운 `compilerOptions` DSL로 대체되어 지원 중단되었습니다.
> 이 지원 중단의 일환으로 `kotlinOptions` 인터페이스의 모든 프로퍼티도 이제 개별적으로 지원 중단 상태로 표시됩니다.
> 마이그레이션하려면 `compilerOptions` DSL을 사용하여 컴파일러 옵션을 설정하세요. 마이그레이션에 대한 지침은 [`kotlinOptions {}`에서 `compilerOptions {}`로 마이그레이션](gradle-compiler-options.md#migrate-from-kotlinoptions-to-compileroptions)을 참조하세요.
>
> **지원 중단 주기**:
>
> - 2.0.0: `kotlinOptions` DSL 사용 시 경고 표시
> - 2.2.0: 경고를 오류로 격상하고 `kotlinOptions`의 모든 프로퍼티 지원 중단

### `kotlin.incremental.useClasspathSnapshot` 프로퍼티 제거 {id="remove-kotlin-incremental-useclasspathsnapshot-property"}

> **이슈**: [KT-62963](https://youtrack.jetbrains.com/issue/KT-62963)
>
> **컴포넌트**: Gradle
>
> **비호환 변경 유형**: source
>
> **간략한 요약**: `kotlin.incremental.useClasspathSnapshot` Gradle 프로퍼티가 제거되었습니다.
> 이 프로퍼티는 지원 중단된 JVM 히스토리 기반 증분 컴파일 모드를 제어하던 것으로, Kotlin 1.8.20부터 기본적으로 활성화된 클래스패스 기반 접근 방식으로 대체되었습니다.
>
> **지원 중단 주기**:
>
> - 2.0.20: `kotlin.incremental.useClasspathSnapshot` 프로퍼티를 경고와 함께 지원 중단
> - 2.2.0: 프로퍼티 제거

### Kotlin 스크립팅 지원 중단 사항 {id="deprecations-to-kotlin-scripting"}

> **이슈**: [KT-71685](https://youtrack.jetbrains.com/issue/KT-71685), [KT-75632](https://youtrack.jetbrains.com/issue/KT-75632/), [KT-76196](https://youtrack.jetbrains.com/issue/KT-76196/)
>
> **컴포넌트**: 스크립팅 (Scripting)
>
> **비호환 변경 유형**: source
>
> **간략한 요약**: Kotlin 2.2.0에서 다음에 대한 지원이 중단됩니다:
>   * REPL
>   * JSR-223: 해당 [JSR](https://jcp.org/en/jsr/detail?id=223)이 **철회(Withdrawn)** 상태이기 때문입니다. JSR-223 구현체는 언어 버전 1.9에서 계속 작동하지만 향후 K2 컴파일러로 마이그레이션할 계획은 없습니다.
>   * `KotlinScriptMojo` Maven 플러그인. 계속 사용할 경우 컴파일러 경고가 표시됩니다.
>
> 자세한 내용은 [블로그 게시물](https://blog.jetbrains.com/kotlin/2024/11/state-of-kotlin-scripting-2024/)을 참조하세요.
>
> **지원 중단 주기**:
>
> - 2.1.0: `kotlinc`에서 REPL 사용을 경고와 함께 지원 중단
> - 2.2.0: JSR-223 지원 중단(언어 버전 1.9로 전환하여 지원 복원 가능), `KotlinScriptMojo` Maven 플러그인 지원 중단
> - 2.4.0: `KotlinScriptMojo` Maven 플러그인을 통한 Kotlin 스크립트 실행 기능 제거

### 구분자 분류자(disambiguation classifier) 프로퍼티 지원 중단 {id="deprecate-disambiguation-classifier-properties"}

> **이슈**: [KT-58231](https://youtrack.jetbrains.com/issue/KT-58231)
>
> **컴포넌트**: Gradle
>
> **비호환 변경 유형**: source
>
> **간략한 요약**: Kotlin Gradle 플러그인이 소스 세트 이름과 IDE 임포트를 구분(disambiguate)하는 방식을 제어하는 데 사용되던 옵션들이 더 이상 사용되지 않게(obsolete) 되었습니다. 따라서 `KotlinTarget` 인터페이스의 다음 프로퍼티들이 이제 지원 중단됩니다:
>
> * `useDisambiguationClassifierAsSourceSetNamePrefix`
> * `overrideDisambiguationClassifierOnIdeImport`
>
> **지원 중단 주기**:
>
> - 2.0.0: 해당 Gradle 프로퍼티 사용 시 경고 표시
> - 2.1.0: 이 경고를 오류로 격상
> - 2.2.0: Gradle 프로퍼티 제거

### 공통화(commonization) 파라미터 지원 중단 {id="deprecate-commonization-parameters"}

> **이슈**: [KT-75161](https://youtrack.jetbrains.com/issue/KT-75161)
>
> **컴포넌트**: Gradle
>
> **비호환 변경 유형**: source
>
> **간략한 요약**: Kotlin Gradle 플러그인에서 실험적 공통화 모드를 위한 파라미터가 지원 중단되었습니다.
> 이러한 파라미터는 캐시되는 유효하지 않은 컴파일 아티팩트를 생성할 수 있습니다. 영향을 받는 아티팩트를 삭제하려면:
>
> 1. `gradle.properties` 파일에서 다음 옵션을 제거하세요:
>
>    ```none
>    kotlin.mpp.enableOptimisticNumberCommonization
>    kotlin.mpp.enablePlatformIntegerCommonization
>    ```
>
> 2. `~/.konan/*/klib/commonized` 디렉터리의 공통화 캐시를 지우거나 다음 명령을 실행하세요:
>
>    ```bash
>    ./gradlew cleanNativeDistributionCommonization
>    ```
>
> **지원 중단 주기**:
>
> - 2.2.0: 공통화 파라미터를 오류와 함께 지원 중단
> - 2.2.20: 공통화 파라미터 제거

### 레거시 메타데이터 컴파일 지원 중단 {id="deprecate-support-for-legacy-metadata-compilation"}

> **이슈**: [KT-61817](https://youtrack.jetbrains.com/issue/KT-61817)
>
> **컴포넌트**: Gradle
>
> **비호환 변경 유형**: source
>
> **간략한 요약**: 계층 구조를 설정하고 공통 소스 세트와 중간 소스 세트 사이에 중간 소스 세트를 생성하는 데 사용되었던 옵션들이 더 이상 사용되지 않게 되었습니다.
> 다음 컴파일러 옵션들이 제거되었습니다:
> 
> * `isCompatibilityMetadataVariantEnabled`
> * `withGranularMetadata`
> * `isKotlinGranularMetadataEnabled`
>
> **지원 중단 주기**:
>
> - 2.2.0: Kotlin Gradle 플러그인에서 컴파일러 옵션 제거

### `KotlinCompilation.source` API 지원 중단 {id="deprecate-kotlincompilation-source-api"}

> **이슈**: [KT-64991](https://youtrack.jetbrains.com/issue/KT-64991)
>
> **컴포넌트**: Gradle
>
> **비호환 변경 유형**: source
>
> **간략한 요약**: Kotlin 소스 세트를 Kotlin 컴파일에 직접 추가할 수 있도록 허용했던 `KotlinCompilation.source` API 접근이 지원 중단되었습니다.
>
> **지원 중단 주기**:
>
> - 1.9.0: `KotlinCompilation.source` 사용 시 경고 표시
> - 1.9.20: 이 경고를 오류로 격상
> - 2.2.0: Kotlin Gradle 플러그인에서 `KotlinCompilation.source` 제거. 사용을 시도하면 빌드 스크립트 컴파일 중 "unresolved reference" 오류 발생

### 타깃 프리셋(target presets) API 지원 중단 {id="deprecate-target-presets-apis"}

> **이슈**: [KT-71698](https://youtrack.jetbrains.com/issue/KT-71698)
>
> **컴포넌트**: Gradle
>
> **비호환 변경 유형**: source
>
> **간략한 요약**: Kotlin Multiplatform 타깃을 위한 타깃 프리셋이 더 이상 사용되지 않게 되었습니다. 이제 `jvm()` 또는 `iosSimulatorArm64()`와 같은 타깃 DSL 함수가 동일한 유스케이스를 처리합니다. 프리셋 관련 모든 API가 지원 중단되었습니다:
> 
> * `org.jetbrains.kotlin.gradle.dsl.KotlinMultiplatformExtension`의 `presets` 프로퍼티
> * `org.jetbrains.kotlin.gradle.plugin.KotlinTargetPreset` 인터페이스 및 이를 상속하는 모든 대상
> * `fromPreset` 오버로드
>
> **지원 중단 주기**:
>
> - 1.9.20: 프리셋 관련 API 사용 시 경고 표시
> - 2.0.0: 이 경고를 오류로 격상
> - 2.2.0: Kotlin Gradle 플러그인의 공개 API에서 프리셋 관련 API 제거. 이를 계속 사용하는 소스는 "unresolved reference" 오류로 실패하며, 바이너리(예: Gradle 플러그인)는 최신 버전의 Kotlin Gradle 플러그인에 대해 다시 컴파일하지 않는 한 링킹 오류로 실패할 수 있음

### Apple 타깃 숏컷 지원 중단 {id="deprecate-apple-target-shortcuts"}

> **이슈**: [KT-70615](https://youtrack.jetbrains.com/issue/KT-70615)
>
> **컴포넌트**: Gradle
>
> **비호환 변경 유형**: source
>
> **간략한 요약**: Kotlin Multiplatform DSL에서 `ios()`, `watchos()`, `tvos()` 타깃 숏컷(shortcut)이 지원 중단되었습니다.
> 이 숏컷들은 Apple 타깃에 대한 소스 세트 계층 구조를 부분적으로 생성하도록 설계되었습니다. 이제 Kotlin Multiplatform Gradle 플러그인이 내장 계층 템플릿을 제공합니다. 숏컷 대신 타깃 목록을 지정하면 플러그인이 자동으로 중간 소스 세트를 설정합니다.
>
> **지원 중단 주기**:
>
> - 1.9.20: 타깃 숏컷 사용 시 경고 표시, 대신 기본 계층 템플릿이 기본적으로 활성화됨
> - 2.1.0: 타깃 숏컷 사용 시 오류 보고
> - 2.2.0: Kotlin Multiplatform Gradle 플러그인에서 타깃 숏컷 DSL 제거

### `publishAllLibraryVariants()` 함수 지원 중단 {id="deprecate-publishalllibraryvariants-function"}

> **이슈**: [KT-60623](https://youtrack.jetbrains.com/issue/KT-60623)
>
> **컴포넌트**: Gradle
>
> **비호환 변경 유형**: source
>
> **간략한 요약**: `publishAllLibraryVariants()` 함수가 지원 중단되었습니다. 이 함수는 Android 타깃에 대한 모든 빌드 변형을 게시하도록 설계되었습니다. 여러 플레이버와 빌드 타입이 사용될 때 변형 확인(variant resolution)에 문제를 일으킬 수 있으므로 현재는 이 방식을 권장하지 않습니다. 대신 빌드 변형을 명시하는 `publishLibraryVariants()` 함수를 사용하세요.
>
> **지원 중단 주기**:
>
> - 2.2.0: `publishAllLibraryVariants()` 지원 중단

### `android` 타깃 지원 중단 {id="deprecate-android-target"}

> **이슈**: [KT-71608](https://youtrack.jetbrains.com/issue/KT-71608)
>
> **컴포넌트**: Gradle
>
> **비호환 변경 유형**: source
>
> **간략한 요약**: 현재 Kotlin DSL에서 `android` 타깃 이름이 지원 중단되었습니다. 대신 `androidTarget`을 사용하세요.
>
> **지원 중단 주기**:
>
> - 1.9.0: Kotlin Multiplatform 프로젝트에서 `android` 이름 사용 시 지원 중단 경고 도입
> - 2.1.0: 이 경고를 오류로 격상
> - 2.2.0: Kotlin Multiplatform Gradle 플러그인에서 `android` 타깃 DSL 제거

### `CInteropProcess`의 `konanVersion` 지원 중단 {id="deprecate-konanversion-in-cinteropprocess"}

> **이슈**: [KT-71069](https://youtrack.jetbrains.com/issue/KT-71069)
>
> **컴포넌트**: Gradle
>
> **비호환 변경 유형**: source
>
> **간략한 요약**: `CInteropProcess` 태스크의 `konanVersion` 프로퍼티가 지원 중단되었습니다.
> 대신 `CInteropProcess.kotlinNativeVersion`을 사용하세요.
>
> **지원 중단 주기**:
>
> - 2.1.0: `konanVersion` 프로퍼티 사용 시 경고 표시
> - 2.2.0: 이 경고를 오류로 격상
> - 2.3.0: Kotlin Gradle 플러그인에서 `konanVersion` 프로퍼티 제거

### `CInteropProcess`의 `destinationDir` 지원 중단 {id="deprecate-destinationdir-in-cinteropprocess"}

> **이슈**: [KT-71068](https://youtrack.jetbrains.com/issue/KT-71068)
>
> **컴포넌트**: Gradle
>
> **비호환 변경 유형**: source
>
> **간략한 요약**: `CInteropProcess` 태스크의 `destinationDir` 프로퍼티가 지원 중단되었습니다.
> 대신 `CInteropProcess.destinationDirectory.set()` 함수를 사용하세요.
>
> **지원 중단 주기**:
>
> - 2.1.0: `destinationDir` 프로퍼티 사용 시 경고 표시
> - 2.2.0: 이 경고를 오류로 격상
> - 2.3.0: Kotlin Gradle 플러그인에서 `destinationDir` 프로퍼티 제거

### `kotlinArtifacts` API 지원 중단 {id="deprecate-kotlinartifacts-api"}

> **이슈**: [KT-74953](https://youtrack.jetbrains.com/issue/KT-74953)
>
> **컴포넌트**: Gradle
>
> **비호환 변경 유형**: source
>
> **간략한 요약**: 실험적 `kotlinArtifacts` API가 지원 중단되었습니다. [최종 네이티브 바이너리 빌드](https://kotlinlang.org/docs/multiplatform/multiplatform-build-native-binaries.html)를 위해 Kotlin Gradle 플러그인에서 제공하는 현재 DSL을 사용하세요.
> 마이그레이션에 충분하지 않은 경우 [해당 YouTrack 이슈](https://youtrack.jetbrains.com/issue/KT-74953)에 의견을 남겨주세요.
>
> **지원 중단 주기**:
>
> - 2.2.0: `kotlinArtifacts` API 사용 시 경고 표시
> - 2.3.0: 이 경고를 오류로 격상