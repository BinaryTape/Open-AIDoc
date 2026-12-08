[//]: # (title: Kotlin 2.3.x 호환성 가이드)

_[언어의 현대성 유지(Keeping the Language Modern)](kotlin-evolution-principles.md)_와 _[편안한 업데이트(Comfortable Updates)](kotlin-evolution-principles.md)_는 Kotlin 언어 설계의 핵심 원칙입니다. 전자는 언어 발전을 저해하는 구조를 제거해야 함을 의미하며, 후자는 코드 마이그레이션을 가능한 한 매끄럽게 진행할 수 있도록 이러한 제거 작업을 사전에 충분히 알려야 함을 의미합니다.

대부분의 언어 변경 사항은 업데이트 변경 로그나 컴파일러 경고와 같은 다른 채널을 통해 이미 발표되었지만, 이 문서는 이를 모두 정리하여 Kotlin 2.2에서 Kotlin 2.3으로 마이그레이션하기 위한 완전한 참조를 제공합니다. 또한 이 문서에는 도구 관련 변경 사항에 대한 정보도 포함되어 있습니다.

## 기본 용어 {id="basic-terms"}

이 문서에서는 다음과 같은 몇 가지 호환성 유형을 소개합니다.

- _소스(source)_: 소스 비호환 변경 사항은 이전에는 (오류나 경고 없이) 잘 컴파일되던 코드가 더 이상 컴파일되지 않도록 만듭니다.
- _바이너리(binary)_: 두 바이너리 아티팩트를 서로 교체해도 로딩 또는 링키지 오류가 발생하지 않는 경우를 바이너리 호환된다고 합니다.
- _동작(behavioral)_: 동일한 프로그램이 변경 사항 적용 전과 후에 서로 다른 동작을 나타내는 경우를 동작 비호환 변경 사항이라고 합니다.

이러한 정의는 순수 Kotlin에만 적용된다는 점에 유의하세요. 다른 언어 관점(예: Java)에서의 Kotlin 코드 호환성은 이 문서의 범위를 벗어납니다.

## 언어 {id="language"}

### `-language-version`에서 1.8 및 1.9 지원 중단 {id="drop-support-in-language-version-for-1-8-and-1-9"}

> **이슈**: [KT-76343](https://youtrack.jetbrains.com/issue/KT-76343), [KT-76344](https://youtrack.jetbrains.com/issue/KT-76344).
>
> **컴포넌트**: Compiler
>
> **비호환 변경 유형**: 소스
>
> **요약**: Kotlin 2.3부터 컴파일러는 더 이상 [`-language-version=1.8`](compiler-reference.md#language-version-version)을 지원하지 않습니다.
> 비 JVM 플랫폼에 대한 `-language-version=1.9` 지원도 제거되었습니다.
>
> **지원 중단 주기**:
>
> - 2.2.0: `-language-version`을 1.8 및 1.9 버전과 함께 사용할 때 경고 보고
> - 2.3.0: 모든 플랫폼에서 `-language-version` 버전 1.8에 대해 경고를 오류로 상향 조정하고, 비 JVM 플랫폼에서는 버전 1.9에 대해 경고를 오류로 상향 조정

### typealias가 있는 추론된 타입에 대한 상한 제약 조건 위반 오류 보고 {id="report-upper-bound-constraint-violation-errors-for-inferred-types-with-typealiases"}

> **이슈**: [KTLC-287](https://youtrack.jetbrains.com/issue/KTLC-287)
>
> **컴포넌트**: Core language
>
> **비호환 변경 유형**: 소스
>
> **요약**: 이전에는 컴파일러가 추론된 타입에 대해 상한 위반 제약 조건 오류를 보고하지 않았습니다. Kotlin 2.3.0에서는 이 문제가 수정되어 모든 타입 파라미터에서 오류가 일관되게 보고됩니다.
>
> **지원 중단 주기**:
>
> - 2.2.20: 암시적 타입 인자에 의한 바운드 위반에 대해 지원 중단 경고 보고
> - 2.3.0: 암시적 타입 인자에 대한 `UPPER_BOUND_VIOLATED` 경고를 오류로 상향 조정

### `inline` 및 `crossinline` 람다에서 `@JvmSerializableLambda` 어노테이션 사용 금지 {id="prohibit-jvmserializablelambda-annotation-on-inline-and-crossinline-lambdas"}

> **이슈**: [KTLC-9](https://youtrack.jetbrains.com/issue/KTLC-9)
>
> **컴포넌트**: Core language
>
> **비호환 변경 유형**: 소스
>
> **요약**: 더 이상 `inline` 또는 `crossinline` 람다에 `@JvmSerializableLambda` 어노테이션을 적용할 수 없습니다. 이러한 람다는 직렬화할 수 없으므로 `@JvmSerializableLambda`를 적용해도 아무런 효과가 없었습니다.
>
> **지원 중단 주기**:
>
> - 2.1.20: `@JvmSerializableLambda`가 `inline` 및 `crossinline` 람다에 적용될 때 경고 보고
> - 2.3.0: 경고를 오류로 상향 조정 (이 변경 사항은 점진적 모드(progressive mode)에서 활성화할 수 있음)

### 제네릭 시그니처가 일치하지 않을 때 Kotlin 인터페이스를 Java 클래스에 위임하는 행위 금지 {id="prohibit-delegating-a-kotlin-interface-to-a-java-class-when-the-generic-signatures-don-t-match"}

> **이슈**: [KTLC-267](https://youtrack.jetbrains.com/issue/KTLC-267)
>
> **컴포넌트**: Core language
>
> **비호환 변경 유형**: 소스
>
> **요약**: Kotlin 2.3.0에서는 제네릭 인터페이스 메서드를 비제네릭 오버라이드로 구현한 Java 클래스에 위임하는 것을 금지합니다. 이전에는 이 동작을 허용하여 런타임에 타입 불일치 및 `ClassCastException`이 발생했습니다. 이번 변경으로 해당 오류가 런타임에서 컴파일 타임으로 옮겨집니다.
>
> **지원 중단 주기**:
>
> - 2.1.20: 경고 보고
> - 2.3.0: 경고를 오류로 상향 조정

### 명시적 반환 타입이 없는 표현식 본문 함수에서 `return` 사용 지원 중단 {id="deprecate-use-of-return-in-expression-bodied-functions-without-explicit-return-type"}

> **이슈**: [KTLC-288](https://youtrack.jetbrains.com/issue/KTLC-288)
>
> **컴포넌트**: Core language
>
> **비호환 변경 유형**: 소스
>
> **요약**: 함수의 반환 타입이 명시적으로 선언되지 않은 경우, 표현식 본문(expression body) 내부에서 `return`을 사용하는 것이 지원 중단됩니다.
>
> **지원 중단 주기**:
>
> - 2.3.0: 경고 보고
> - 2.5.0: 경고를 오류로 상향 조정

### typealias를 통해 도입된 nullable 상위 타입 상속 금지 {id="prohibit-inheritance-from-nullable-supertypes-introduced-via-typealias"}

> **이슈**: [KTLC-279](https://youtrack.jetbrains.com/issue/KTLC-279)
>
> **컴포넌트**: Core language
>
> **비호환 변경 유형**: 소스
>
> **요약**: 이제 직접적인 nullable 상위 타입을 처리하는 방식과 일치하도록, nullable typealias를 상속하려고 시도할 때 Kotlin에서 오류를 보고합니다.
>
> **지원 중단 주기**:
>
> - 2.2.0: 경고 보고
> - 2.3.0: 경고를 오류로 상향 조정

### 최상위 람다 및 호출 인자에 대한 제네릭 시그니처 생성 통일 {id="unify-generic-signature-generation-for-top-level-lambdas-and-call-arguments"}

> **이슈**: [KTLC-277](https://youtrack.jetbrains.com/issue/KTLC-277)
>
> **컴포넌트**: Reflection
>
> **비호환 변경 유형**: 동작
>
> **요약**: Kotlin 2.3.0은 호출 인자로 전달된 람다와 동일한 타입 검사 로직을 최상위 람다에도 사용하여, 두 경우 모두 일관된 제네릭 시그니처 생성을 보장합니다.
>
> **지원 중단 주기**:
>
> - 2.3.0: 새로운 동작 도입 (점진적 모드에는 적용되지 않음)

### 구체화된(reified) 타입 파라미터가 교차 타입(intersection type)으로 추론되는 것 금지 {id="prohibit-reified-type-parameters-from-being-inferred-as-intersection-types"}

> **이슈**: [KTLC-13](https://youtrack.jetbrains.com/issue/KTLC-13)
>
> **컴포넌트**: Core language
>
> **비호환 변경 유형**: 소스
>
> **요약**: 잘못된 런타임 동작을 유발할 수 있으므로, Kotlin 2.3.0에서는 구체화된(reified) 타입 파라미터가 교차 타입(intersection type)으로 추론되는 상황을 금지합니다.
>
> **지원 중단 주기**:
>
> - 2.1.0: 구체화된 타입 파라미터가 교차 타입으로 추론될 때 경고 보고
> - 2.3.0: 경고를 오류로 상향 조정

### 타입 파라미터 바운드를 통해 가시성이 더 낮은 타입을 노출하는 행위 금지 {id="prohibit-exposing-less-visible-types-through-type-parameter-bounds"}

> **이슈**: [KTLC-275](https://youtrack.jetbrains.com/issue/KTLC-275)
>
> **컴포넌트**: Core language
>
> **비호환 변경 유형**: 소스
>
> **요약**: Kotlin 2.3.0에서는 함수 또는 선언 자체보다 가시성이 더 제한적인 타입을 노출하는 타입 파라미터 바운드 사용을 금지하여, 함수에 대한 규칙을 클래스에 이미 적용된 규칙과 일치시킵니다.
>
> **지원 중단 주기**:
>
> - 2.1.0: 문제가 있는 타입 파라미터 바운드에 대해 경고 보고
> - 2.3.0: 경고를 오류로 상향 조정

## 표준 라이브러리 {id="standard-library"}

### Char에서 숫자로의 변환 지원 중단 및 명시적 digit/code API 도입 {id="deprecate-char-to-number-conversions-and-introduce-explicit-digit-and-code-apis"}

> **이슈**: [KTLC-321](https://youtrack.jetbrains.com/issue/KTLC-321)
>
> **컴포넌트**: kotlin-stdlib
>
> **비호환 변경 유형**: 소스
>
> **요약**: Kotlin 2.3.0은 숫자 타입에 대한 `Char.toX()` 및 `X.toChar()` 변환을 지원 중단하고, 문자의 코드 및 숫자 값을 가져오기 위한 명시적인 새 API를 도입합니다.
>
> **지원 중단 주기**:
>
> - 1.4.30: 새로운 함수를 실험적(Experimental)으로 도입
> - 1.5.0: 새로운 함수를 안정화(Stable) 단계로 승격, 이전 함수에 대해 대체 권장 사항과 함께 경고 보고
> - 2.3.0: 경고를 오류로 상향 조정

### `Number.toChar()` 함수 지원 중단 {id="deprecate-number-tochar-function"}

> **이슈**: [KT-56822](https://youtrack.jetbrains.com/issue/KT-56822)
>
> **컴포넌트**: kotlin-stdlib
>
> **비호환 변경 유형**: 소스
>
> **요약**: `Number.toChar()` 함수가 지원 중단되었습니다. 대신 `toInt().toChar()` 또는 `Char` 생성자를 사용하세요.
>
> **지원 중단 주기**:
>
> - 1.9.0: `Number.toChar()` 함수 사용 시 경고 보고
> - 2.3.0: 경고를 오류로 상향 조정

### `String.subSequence(start, end)` 함수 지원 중단 {id="deprecate-string-subsequence-start-end-function"}

> **이슈**: [KTLC-282](https://youtrack.jetbrains.com/issue/KTLC-282)
>
> **컴포넌트**: kotlin-stdlib
>
> **비호환 변경 유형**: 소스
>
> **요약**: `String.subSequence(start, end)` 함수가 지원 중단되었습니다. 대신 [`String.subSequence(startIndex, endIndex)`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin/-string/sub-sequence.html) 함수를 사용하세요.
>
> **지원 중단 주기**:
>
> - 1.0: `String.subSequence(start, end)` 사용 시 경고 보고
> - 2.3.0: 경고를 오류로 상향 조정

### `kotlin.io.createTempDirectory()` 및 `kotlin.io.createTempFile()` 함수 지원 중단 {id="deprecate-kotlin-io-createtempdirectory-and-kotlin-io-createtempfile-functions"}

> **이슈**: [KTLC-281](https://youtrack.jetbrains.com/issue/KTLC-281)
>
> **컴포넌트**: kotlin-stdlib
>
> **비호환 변경 유형**: 소스
>
> **요약**: `kotlin.io.createTempDirectory()` 및 `kotlin.io.createTempFile()` 함수가 지원 중단되었습니다. 대신 [`kotlin.io.path.createTempDirectory()`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.io.path/create-temp-directory.html) 및 [`kotlin.io.path.createTempFile()`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.io.path/create-temp-file.html) 함수를 사용하세요.
>
> **지원 중단 주기**:
>
> - 1.4.20: `kotlin.io.createTempDirectory()` 및 `kotlin.io.createTempFile()` 함수 사용 시 경고 보고
> - 2.3.0: 경고를 오류로 상향 조정

### `InputStream.readBytes(Int)` 함수 숨김 처리 {id="hide-inputstream-readbytes-int-function"}

> **이슈**: [KTLC-280](https://youtrack.jetbrains.com/issue/KTLC-280)
>
> **컴포넌트**: kotlin-stdlib
>
> **비호환 변경 유형**: 소스
>
> **요약**: 오랫동안 지원 중단 상태였던 `InputStream.readBytes(estimatedSize: Int = DEFAULT_BUFFER_SIZE): ByteArray` 함수가 이제 숨김(hidden) 처리되었습니다.
>
> **지원 중단 주기**:
>
> - 1.3.0: 경고 보고
> - 1.5.0: 경고를 오류로 상향 조정
> - 2.3.0: 함수 숨김 처리

### Kotlin/Native 스택 트레이스 출력을 다른 플랫폼과 통일 {id="unify-kotlin-native-stack-trace-printing-with-other-platforms"}

> **이슈**: [KT-81431](https://youtrack.jetbrains.com/issue/KT-81431)
>
> **컴포넌트**: Kotlin/Native
>
> **비호환 변경 유형**: 동작
>
> **요약**: 예외 스택 트레이스를 포맷할 때, 동일한 예외 원인이 이미 출력된 경우 추가 원인은 출력되지 않습니다.
>
> **지원 중단 주기**:
>
> - 2.3.20: Kotlin/Native 예외 스택 트레이스 포맷을 다른 Kotlin 플랫폼과 통일

### `Iterable<T>.intersect()` 및 `Iterable<T>.subtract()` 동작 수정 {id="correct-iterable-t-intersect-and-iterable-t-subtract-behavior"}

> **이슈**: [KTLC-268](https://youtrack.jetbrains.com/issue/KTLC-268)
>
> **컴포넌트**: kotlin-stdlib
>
> **비호환 변경 유형**: 동작
>
> **요약**: 이제 [`Iterable<T>.intersect()`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.collections/intersect.html) 및 [`Iterable<T>.subtract()`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.collections/subtract.html) 함수는 수신 객체의 각 요소를 결과 세트에 추가하기 전에 멤버십을 테스트합니다. 결과 세트는 `Any::equals`를 사용하여 요소를 비교하므로, 인자 컬렉션이 참조 동일성(예: `IdentityHashMap.keys`)을 사용하는 경우에도 올바른 결과를 보장합니다.
>
> **지원 중단 주기**:
>
> - 2.3.0: 새로운 동작 활성화

## 도구 {id="tools"}

### `kotlin-dsl` 및 `kotlin("jvm")` 플러그인 동시 사용 시 지원되지 않는 KGP 버전 경고 {id="unsupported-kgp-version-warning-when-using-kotlin-dsl-and-kotlin-jvm-plugins"}

> **이슈**: [KT-79851](https://youtrack.jetbrains.com/issue/KT-79851)
>
> **컴포넌트**: Gradle
>
> **비호환 변경 유형**: 동작
>
> **요약**: Kotlin 2.3에서는 Gradle 프로젝트에서 `kotlin-dsl`과 `kotlin("jvm")` 플러그인을 **모두** 사용하는 경우, 지원되지 않는 Kotlin Gradle 플러그인(KGP) 버전에 대한 Gradle 경고가 표시될 수 있습니다.
>
> **마이그레이션 단계**:
> 
> 일반적으로 동일한 Gradle 프로젝트에서 `kotlin-dsl`과 `kotlin("jvm")` 플러그인을 동시에 사용하는 것은 권장하지 않습니다. 이 구성은 지원되지 않습니다.
> 
> 컨벤션 플러그인, 사전 컴파일된 스크립트 플러그인(precompiled script plugins) 또는 기타 게시되지 않는 빌드 로직의 경우 다음 세 가지 옵션이 있습니다.
> 
> 1. `kotlin("jvm")` 플러그인을 명시적으로 적용하지 마세요. 대신 `kotlin-dsl` 플러그인이 호환되는 KGP 버전을 자동으로 제공하도록 둡니다.
> 2. `kotlin("jvm")` 플러그인을 명시적으로 적용하려는 경우, [`embeddedKotlinVersion`](https://docs.gradle.org/current/kotlin-dsl/gradle/org.gradle.kotlin.dsl/embedded-kotlin-version.html) 상수를 사용하여 내장된 Kotlin 버전을 지정하세요.
>
>     내장된 Kotlin 및 언어 버전을 업그레이드하려면 Gradle 버전을 업데이트하세요. 호환되는 Gradle 버전은 Gradle의 [Kotlin 호환성 정보(Compatibility Notes for Kotlin)](https://docs.gradle.org/current/userguide/compatibility.html#kotlin)에서 확인할 수 있습니다.
> 
> 3. `kotlin-dsl` 플러그인을 사용하지 마세요. 이는 특정 Gradle 버전에 묶이지 않는 바이너리 플러그인에 더 적합할 수 있습니다.
>
> 최후의 수단으로 프로젝트가 언어 버전 2.1 이상을 사용하도록 구성할 수 있으며, 이는 `kotlin-dsl` 플러그인의 충돌 동작을 재정의합니다. 그러나 이 방법은 권장하지 않습니다.
> 
> 마이그레이션 중 문제가 발생하면 [Slack](https://surveys.jetbrains.com/s3/kotlin-slack-sign-up)의 #gradle 채널에 문의하여 지원을 받으세요.
> 
> **지원 중단 주기**:
>
> - 2.3.0: `kotlin-dsl` 플러그인이 호환되지 않는 컴파일러 언어 또는 API 버전과 함께 사용되는 경우를 감지하는 진단 도입

### `kotlin-android` 플러그인 지원 중단 {id="deprecate-kotlin-android-plugin"}

> **이슈**: [KT-81199](https://youtrack.jetbrains.com/issue/KT-81199), [KT-88622](https://youtrack.jetbrains.com/issue/KT-88622)
>
> **컴포넌트**: Gradle
>
> **비호환 변경 유형**: 소스
>
> **요약**: Kotlin 2.3.0에서는 Android Gradle 플러그인(AGP) 버전 9.0.0 이상을 사용할 때 `org.jetbrains.kotlin.android` 플러그인이 지원 중단됩니다.
> AGP 9.0.0부터 [AGP가 Kotlin을 기본 지원](https://kotl.in/gradle/agp-built-in-kotlin)하므로 `kotlin-android` 플러그인이 더 이상 필요하지 않습니다.
>
> Kotlin 2.5.0부터는 `org.jetbrains.kotlin.android` 플러그인을 적용하거나 `org.jetbrains.kotlin.multiplatform` 플러그인을 `com.android.library` 플러그인과 함께 적용할 때 AGP 버전과 관계없이 Kotlin Gradle 플러그인이 지원 중단 경고를 보고합니다.
> 마이그레이션하려면 [프로젝트를 AGP 9.0 이상으로 업데이트](https://kotl.in/agp9-blog)하세요.
>
> **지원 중단 주기**:
>
> - 2.3.0: AGP 버전 9.0.0 이상에서 `kotlin-android` 플러그인을 사용하고 `android.builtInKotlin` 및 `android.newDsl=false` Gradle 속성이 모두 `false`로 설정된 경우 경고 보고
> - 2.5.0: 모든 AGP 버전에 대해 경고 보고

### `testApi` 구성 지원 중단 {id="deprecate-testapi-configuration"}

> **이슈**: [KT-63285](https://youtrack.jetbrains.com/issue/KT-63285)
>
> **컴포넌트**: Gradle
>
> **비호환 변경 유형**: 소스
>
> **요약**: Kotlin 2.3.0에서는 `testApi` 구성을 지원 중단합니다. 이 구성은 테스트 의존성과 소스를 다른 모듈에 노출했지만, Gradle은 이 동작을 지원하지 않습니다.
> 
> **마이그레이션 옵션**:
> 모든 `testApi()` 인스턴스를 `testImplementation()`으로 교체하고 다른 변형에도 동일하게 적용하세요. 예를 들어, `kotlin.sourceSets.commonTest.dependencies.api()`를 `kotlin.sourceSets.commonTest.dependencies.implementation()`으로 교체합니다.
> 
> Kotlin/JVM 프로젝트의 경우 대신 Gradle의 [테스트 픽스처(test fixtures)](https://docs.gradle.org/current/userguide/java_testing.html#sec:java_test_fixtures)를 사용하는 것을 고려하세요.
> 멀티플랫폼 프로젝트에서 테스트 픽스처 지원을 원하신다면 [YouTrack](https://youtrack.jetbrains.com/issue/KT-63142)에 사용 사례를 공유해 주세요.
> 
> **지원 중단 주기**:
>
> - 2.3.0: 경고 보고

### `createTestExecutionSpec()` 함수 지원 중단 {id="deprecate-createtestexecutionspec-function"}

> **이슈**: [KT-75449](https://youtrack.jetbrains.com/issue/KT-75449)
>
> **컴포넌트**: Gradle
>
> **비호환 변경 유형**: 소스
>
> **요약**: Kotlin 2.3.0에서는 더 이상 사용되지 않는 `KotlinJsTestFramework` 인터페이스의 `createTestExecutionSpec()` 함수를 지원 중단합니다.
>
> **지원 중단 주기**:
>
> - 2.2.20: 경고 보고
> - 2.3.0: 경고를 오류로 상향 조정
> - 2.4.0: 함수 제거

### `closureTo()`, `createResultSet()` 및 `KotlinToolingVersionOrNull()` 함수 제거 {id="remove-closureto-createresultset-and-kotlintoolingversionornull-functions"}

> **이슈**: [KT-64273](https://youtrack.jetbrains.com/issue/KT-64273)
>
> **컴포넌트**: Gradle
>
> **비호환 변경 유형**: 소스
>
> **요약**: Kotlin 2.3.0에서는 더 이상 사용되지 않는 `closure` DSL의 `closureTo()`, `createResultSet()` 함수를 제거합니다. 또한 `KotlinToolingVersionOrNull()` 함수도 제거되었습니다. 대신 `KotlinToolingVersion()` 함수를 사용하세요.
>
> **지원 중단 주기**:
> 
> - 1.7.20: 오류 보고
> - 2.3.0: 함수 제거

### `ExtrasProperty` API 지원 중단 {id="deprecate-the-extrasproperty-api"}

> **이슈**: [KT-74915](https://youtrack.jetbrains.com/issue/KT-74915)
>
> **컴포넌트**: Gradle
>
> **비호환 변경 유형**: 소스
>
> **요약**: Kotlin 2.0.0부터 지원 중단되었던 `ExtrasProperty` API가 Kotlin 2.3.0에서 internal 처리되었습니다.
> 대안으로 Gradle의 [`ExtraPropertiesExtension`](https://docs.gradle.org/current/dsl/org.gradle.api.plugins.ExtraPropertiesExtension.html) API를 사용하세요.
> 
> **지원 중단 주기**:
>
> - 2.0.0: 경고 보고
> - 2.1.0: 경고를 오류로 상향 조정
> - 2.3.0: API를 internal로 변경

### `KotlinCompilation`의 `HasKotlinDependencies` 지원 중단 {id="deprecate-haskotlindependencies-in-kotlincompilation"}

> **이슈**: [KT-67290](https://youtrack.jetbrains.com/issue/KT-67290)
>
> **컴포넌트**: Gradle
>
> **비호환 변경 유형**: 소스
>
> **요약**: Kotlin 2.3.0에서는 [`KotlinCompilation`](https://kotlinlang.org/api/kotlin-gradle-plugin/kotlin-gradle-plugin-api/org.jetbrains.kotlin.gradle.plugin/-kotlin-compilation/)의 `HasKotlinDependencies` 인터페이스를 지원 중단합니다.
> 의존성 관련 API는 이제 [`KotlinSourceSet`](https://kotlinlang.org/api/kotlin-gradle-plugin/kotlin-gradle-plugin-api/org.jetbrains.kotlin.gradle.plugin/-kotlin-source-set/) 인터페이스를 통해 노출됩니다.
>
> **지원 중단 주기**:
>
> - 2.3.0: 경고 보고

### npm 및 Yarn 패키지 관리자 내부 함수 및 속성 지원 중단 {id="deprecate-npm-and-yarn-package-manager-internal-functions-and-properties"}

> **이슈**: [KT-81009](https://youtrack.jetbrains.com/issue/KT-81009)
>
> **컴포넌트**: Gradle
>
> **비호환 변경 유형**: 소스
>
> **요약**: npm 및 Yarn 패키지 관리자와 관련된 다음 함수 및 속성이 지원 중단되었습니다.
> 
> * `CompositeDependency.dependencyName`, `CompositeDependency.dependencyVersion`, `CompositeDependency.includedBuildDir`.
> * `KotlinNpmInstallTask.Companion.NAME`.
> * `LockCopyTask.Companion.STORE_PACKAGE_LOCK_NAME`, `LockCopyTask.Companion.RESTORE_PACKAGE_LOCK_NAME`, `LockCopyTask.Companion.UPGRADE_PACKAGE_LOCK`.
> * `Npm.npmExec()`.
> * `NpmProject.require()`, `NpmProject.useTool()`.
> * `PublicPackageJsonTask.jsIrCompilation`.
> * `YarnBasics.yarnExec()`.
> * `YarnPlugin.Companion.STORE_YARN_LOCK_NAME`, `YarnPlugin.Companion.RESTORE_YARN_LOCK_NAME`, `YarnPlugin.Companion.UPGRADE_YARN_LOCK`.
> * `YarnSetupTask.Companion.NAME`.
>
> **지원 중단 주기**:
>
> - 2.2.0 및 2.2.20: 해당 함수 또는 속성 사용 시 경고 보고
> - 2.3.0: 경고를 오류로 상향 조정
> - 2.4.0: 함수 및 속성 제거

### PhantomJS 지원 중단 {id="deprecate-support-for-phantomjs"}

> **이슈**: [KT-76019](https://youtrack.jetbrains.com/issue/KT-76019)
>
> **컴포넌트**: Gradle
>
> **비호환 변경 유형**: 소스
>
> **요약**: PhantomJS가 더 이상 유지 관리되지 않으므로, Kotlin 2.3.0에서는 `NpmVersions` API의 `karmaPhantomjsLauncher` 속성을 지원 중단합니다.
> 
> **지원 중단 주기**:
>
> - 2.3.0: 경고 보고

### 테스트 실행 또는 JavaScript 런타임을 설정하는 클래스의 서브클래싱 금지 {id="prohibit-subclassing-of-classes-that-set-up-test-runs-or-javascript-runtime"}

> **이슈**: [KT-75869](https://youtrack.jetbrains.com/issue/KT-75869), [KT-81007](https://youtrack.jetbrains.com/issue/KT-81007)
>
> **컴포넌트**: Gradle
>
> **비호환 변경 유형**: 소스
>
> **요약**: Kotlin 2.3.0에서는 다음 클래스의 서브클래싱을 금지합니다.
> * `KotlinTest`
> * `KotlinNativeTest`
> * `KotlinJsTest`
> * `KotlinJsIrTarget`
> * `KotlinNodeJsIr`
> * `KotlinD8Ir`
> * `KotlinKarma`
> * `KotlinMocha`
> * `KotlinWebpack`
> * `TypeScriptValidationTask`
> * `YarnRootExtension`
> 
> 이러한 클래스는 서브클래싱을 의도하고 설계된 것이 아닙니다. 서브클래싱의 모든 사용 사례는 이제 Kotlin Gradle 플러그인 DSL이 제공하는 구성 블록으로 대체되어야 합니다.
> 이러한 태스크의 기존 API가 테스트 실행 또는 JavaScript 런타임 설정 요구 사항을 충족하지 못하는 경우, [YouTrack](https://youtrack.jetbrains.com/issue/KT-75869)에 의견을 남겨주세요.
>
> **지원 중단 주기**:
>
> - 2.2.0: 이들 클래스로부터 서브클래스를 생성하는 코드에 대해 경고 보고
> - 2.3.0: 경고를 오류로 상향 조정
> - 2.4.0: API 제거

### `ExperimentalWasmDsl` 어노테이션 클래스 지원 중단 {id="deprecate-experimentalwasmdsl-annotation-class"}

> **이슈**: [KT-81005](https://youtrack.jetbrains.com/issue/KT-81005)
>
> **컴포넌트**: Gradle
>
> **비호환 변경 유형**: 소스
>
> **요약**: 해당 기능이 `kotlin-plugin-annotations` 모듈로 이전되었으므로 `ExperimentalWasmDsl` 어노테이션 클래스가 지원 중단되었습니다.
>
> **지원 중단 주기**:
>
> - 2.0.20: 경고 보고
> - 2.3.0: 경고를 오류로 상향 조정
> - 2.4.0: 어노테이션 클래스 제거

### `ExperimentalDceDsl` 어노테이션 클래스 지원 중단 {id="deprecate-experimentaldcedsl-annotation-class"}

> **이슈**: [KT-81008](https://youtrack.jetbrains.com/issue/KT-81008)
>
> **컴포넌트**: Gradle
>
> **비호환 변경 유형**: 소스
>
> **요약**: `ExperimentalDceDsl` 어노테이션 클래스는 더 이상 사용되지 않으므로 지원 중단되었습니다.
>
> **지원 중단 주기**:
>
> - 2.2.0: 경고 보고
> - 2.3.0: 경고를 오류로 상향 조정
> - 2.4.0: 어노테이션 클래스 제거

### JavaScript 유틸리티 지원 중단 {id="deprecate-javascript-utilities"}

> **이슈**: [KT-81010](https://youtrack.jetbrains.com/issue/KT-81010)
>
> **컴포넌트**: Gradle
>
> **비호환 변경 유형**: 소스
>
> **요약**: 다음 함수 및 속성은 내부적으로만 사용되므로 지원 중단되었습니다.
> * `JsIrBinary.generateTs`
> * `KotlinJsIrLink.mode`
> * `NodeJsSetupTask.Companion.NAME`
> * `Appendable.appendConfigsFromDir()`
> * `ByteArray.toHex()`
> * `FileHasher.calculateDirHash()`
> * `String.jsQuoted()`
>
> **지원 중단 주기**:
>
> - 2.2.0: `KotlinJsIrLink.mode` 속성 사용 시 경고 보고
> - 2.2.0: `NodeJsSetupTask.Companion.NAME` 속성 및 함수 사용 시 경고 보고
> - 2.2.20: `JsIrBinary.generateTs` 속성 사용 시 경고 보고
> - 2.3.0: 경고를 오류로 상향 조정
> - 2.4.0: API 제거

### 이전된 D8 및 Binaryen 속성 지원 중단 {id="deprecate-migrated-d8-and-binaryen-properties"}

> **이슈**: [KT-81006](https://youtrack.jetbrains.com/issue/KT-81006)
>
> **컴포넌트**: Gradle
>
> **비호환 변경 유형**: 소스
>
> **요약**: `org.jetbrains.kotlin.gradle.targets.js` 패키지에서 `org.jetbrains.kotlin.gradle.targets.wasm` 패키지로 이전된 다음 속성들이 지원 중단되었습니다.
> 
> * `binaryen.BinaryenEnvSpec`
> * `binaryen.BinaryenExtension`
> * `binaryen.BinaryenPlugin`
> * `binaryen.BinaryenRootPlugin`
> * `BinaryenSetupTask.Companion.NAME`
> * `d8.D8EnvSpec`
> * `d8.D8Plugin`
> * `D8SetupTask.Companion.NAME`
>
> **지원 중단 주기**:
>
> - 2.2.0: 경고 보고
> - 2.3.0: 경고를 오류로 상향 조정
> - 2.4.0: 속성 제거

### `NodeJsExec` DSL의 `create()` 함수 지원 중단 {id="deprecate-create-function-in-nodejsexec-dsl"}

> **이슈**: [KT-81004](https://youtrack.jetbrains.com/issue/KT-81004), [KT-85179](https://youtrack.jetbrains.com/issue/KT-85179)
>
> **컴포넌트**: Gradle
>
> **비호환 변경 유형**: 소스, 바이너리
>
> **요약**: `NodeJsExec` DSL의 동반 객체(companion object)에 있는 `create()` 함수가 지원 중단되었습니다. 대신 `register()` 함수를 사용하세요.
>
> **지원 중단 주기**:
>
> - 2.1.20: 경고 보고
> - 2.3.0: 경고를 오류로 상향 조정
> - 2.4.0: 함수 숨김 처리
> - 2.5.0: 함수 제거

### `kotlinOptions` DSL의 속성 지원 중단 {id="deprecate-properties-in-kotlinoptions-dsl"}

> **이슈**: [KT-76720](https://youtrack.jetbrains.com/issue/KT-76720)
>
> **컴포넌트**: Gradle
>
> **비호환 변경 유형**: 소스
>
> **요약**: `kotlinOptions` DSL 및 관련 `KotlinCompile<KotlinOptions>` 태스크 인터페이스를 통해 컴파일러 옵션을 구성하는 기능은 Kotlin 2.2.0부터 새로운 `compilerOptions` DSL을 위해 지원 중단되었습니다. Kotlin 2.3.0에서는 `kotlinOptions` 인터페이스의 모든 속성에 대해 지원 중단 주기를 이어갑니다.
> 마이그레이션하려면 `compilerOptions` DSL을 사용하여 컴파일러 옵션을 구성하세요. 마이그레이션에 대한 지침은 [`kotlinOptions {}`에서 `compilerOptions {}`로 마이그레이션](gradle-compiler-options.md#migrate-from-kotlinoptions-to-compileroptions)을 참조하세요.
>
> **지원 중단 주기**:
>
> - 2.0.0: `kotlinOptions` DSL에 대해 경고 보고
> - 2.2.0: 경고를 오류로 상향 조정하고 `kotlinOptions`의 모든 속성을 지원 중단
> - 2.3.0: `kotlinOptions`의 모든 속성에 대해 경고를 오류로 상향 조정

### `kotlinArtifacts` API 지원 중단 {id="deprecate-kotlinartifacts-api"}

> **이슈**: [KT-77066](https://youtrack.jetbrains.com/issue/KT-77066)
>
> **컴포넌트**: Gradle
>
> **비호환 변경 유형**: 소스
>
> **요약**: 실험적인 `kotlinArtifacts` API가 지원 중단되었습니다. [최종 네이티브 바이너리를 빌드](https://kotlinlang.org/docs/multiplatform/multiplatform-build-native-binaries.html)하려면 Kotlin Gradle 플러그인에서 제공하는 최신 DSL을 사용하세요.
> 이것으로 마이그레이션하기에 충분하지 않은 경우 [이 YouTrack 이슈](https://youtrack.jetbrains.com/issue/KT-74953)에 의견을 남겨주세요.
>
> **지원 중단 주기**:
>
> - 2.2.0: `kotlinArtifacts` API 사용 시 경고 보고
> - 2.3.0: 이 경고를 오류로 상향 조정
> - 2.4.0: API 제거

### `kotlin.mpp.resourcesResolutionStrategy` Gradle 속성 제거 {id="remove-kotlin-mpp-resourcesresolutionstrategy-gradle-property"}

> **이슈**: [KT-74955](https://youtrack.jetbrains.com/issue/KT-74955)
>
> **컴포넌트**: Gradle
>
> **비호환 변경 유형**: 소스
>
> **요약**: 이전에 `kotlin.mpp.resourcesResolutionStrategy` Gradle 속성은 사용되지 않아 지원 중단되었습니다. Kotlin 2.3.0에서는 이 Gradle 속성이 완전히 제거되었습니다.
>
> **지원 중단 주기**:
>
> - 2.2.0: 구성 시점 진단 보고
> - 2.3.0: Gradle 속성 제거

### 기존 멀티플랫폼 IDE 임포트 모드 지원 중단 {id="deprecated-old-mode-of-multiplatform-ide-import"}

> **이슈**: [KT-61127](https://youtrack.jetbrains.com/issue/KT-61127)
>
> **컴포넌트**: Gradle
>
> **비호환 변경 유형**: 소스
>
> **요약**: Kotlin 2.3.0 이전에는 여러 멀티플랫폼 IDE 임포트 모드를 지원했습니다. 이제 이전 모드가 지원 중단되어 단 하나의 모드만 사용할 수 있습니다. 이전에는 `kotlin.mpp.import.enableKgpDependencyResolution=false` Gradle 속성을 사용하여 이전 모드를 활성화했습니다. 이제 이 속성을 사용하면 지원 중단 경고가 트리거됩니다.
>
> **지원 중단 주기**:
>
> - 2.3.0: `kotlin.mpp.import.enableKgpDependencyResolution=false` Gradle 속성 사용 시 경고 보고

### 정밀 컴파일 백업 비활성화 속성 제거 {id="remove-properties-to-disable-precise-compilation-backup"}

> **이슈**: [KT-81038](https://youtrack.jetbrains.com/issue/KT-81038)
>
> **컴포넌트**: Gradle
>
> **비호환 변경 유형**: 소스
>
> **요약**: Kotlin 1.9.0에서는 정밀 컴파일 백업(precise compilation backup)이라는 증분 컴파일용 실험적 최적화를 도입했습니다. 성공적인 테스트 후 이 최적화는 Kotlin 2.0.0에서 기본적으로 활성화되었습니다. Kotlin 2.3.0에서는 이 최적화를 거부(opt-out)하는 `kotlin.compiler.preciseCompilationResultsBackup` 및 `kotlin.compiler.keepIncrementalCompilationCachesInMemory` Gradle 속성을 제거합니다.
>
> **지원 중단 주기**:
>
> - 2.1.20: 경고 보고
> - 2.3.0: 속성 제거

### `CInteropProcess`의 `destinationDir` 지원 중단 {id="deprecate-destinationdir-in-cinteropprocess"}

> **이슈**: [KT-74910](https://youtrack.jetbrains.com/issue/KT-74910)
>
> **컴포넌트**: Gradle
>
> **비호환 변경 유형**: 소스
>
> **요약**: `CInteropProcess` 태스크의 `destinationDir` 속성이 지원 중단되었습니다. 대신 `CInteropProcess.destinationDirectory.set()` 함수를 사용하세요.
>
> **지원 중단 주기**:
>
> - 2.1.0: `destinationDir` 속성 사용 시 경고 보고
> - 2.2.0: 이 경고를 오류로 상향 조정
> - 2.3.0: `destinationDir` 속성 숨김 처리

### `CInteropProcess`의 `konanVersion` 지원 중단 {id="deprecate-konanversion-in-cinteropprocess"}

> **이슈**: [KT-74911](https://youtrack.jetbrains.com/issue/KT-74911)
>
> **컴포넌트**: Gradle
>
> **비호환 변경 유형**: 소스
>
> **요약**: `CInteropProcess` 태스크의 `konanVersion` 속성이 지원 중단되었습니다. 대신 `CInteropProcess.kotlinNativeVersion`을 사용하세요.
>
> **지원 중단 주기**:
>
> - 2.1.0: `konanVersion` 속성 사용 시 경고 보고
> - 2.2.0: 이 경고를 오류로 상향 조정
> - 2.3.0: `konanVersion` 속성 숨김 처리

### `KotlinCompile.classpathSnapshotProperties` 속성 제거 {id="remove-kotlincompile-classpathsnapshotproperties-properties"}

> **이슈**: [KT-76177](https://youtrack.jetbrains.com/issue/KT-76177)
>
> **컴포넌트**: Gradle
>
> **비호환 변경 유형**: 소스
>
> **요약**: `kotlin.incremental.useClasspathSnapshot` Gradle 속성은 Kotlin 2.2.0에서 제거되었습니다. Kotlin 2.3.0에서는 다음 속성들도 제거되었습니다.
> * `KotlinCompile.classpathSnapshotProperties.useClasspathSnapshot`
> * `KotlinCompile.classpathSnapshotProperties.classpath`
>
> **지원 중단 주기**:
>
> - 2.0.20: 경고와 함께 `kotlin.incremental.useClasspathSnapshot` 속성 지원 중단
> - 2.2.0: `kotlin.incremental.useClasspathSnapshot` 속성 제거
> - 2.3.0: `KotlinCompile.classpathSnapshotProperties.useClasspathSnapshot` 및 `KotlinCompile.classpathSnapshotProperties.classpath` 속성 제거

### `getPluginArtifactForNative()` 함수 지원 중단 {id="deprecate-getpluginartifactfornative-function"}

> **이슈**: [KT-78870](https://youtrack.jetbrains.com/issue/KT-78870)
>
> **컴포넌트**: Gradle
>
> **비호환 변경 유형**: 소스
>
> **요약**: Kotlin 2.2.20에서 [`getPluginArtifactForNative()` 함수가 지원 중단되었습니다](whatsnew2220.md#reduced-size-of-kotlin-native-distribution). 대신 [`getPluginArtifact()`](https://kotlinlang.org/api/kotlin-gradle-plugin/kotlin-gradle-plugin-api/org.jetbrains.kotlin.gradle.plugin/-kotlin-compiler-plugin-support-plugin/get-plugin-artifact.html) 함수를 사용하세요.
>
> **지원 중단 주기**:
>
> - 2.2.20: 경고 보고
> - 2.3.0: 경고를 오류로 상향 조정
> - 2.4.0: 함수 제거

### 생성된 모든 소스를 등록하는 방식 변경 {id="change-the-approach-to-registering-all-generated-sources"}

> **이슈**: [KT-45161](https://youtrack.jetbrains.com/issue/KT-45161)
>
> **컴포넌트**: Gradle
>
> **비호환 변경 유형**: 소스
>
> **요약**: Kotlin 2.3.0은 Gradle 프로젝트에서 [생성된 소스를 등록](gradle-configure-project.md#register-generated-sources)할 수 있도록 [`KotlinSourceSet`](https://kotlinlang.org/api/kotlin-gradle-plugin/kotlin-gradle-plugin-api/org.jetbrains.kotlin.gradle.plugin/-kotlin-source-set/) 인터페이스에 새로운 [실험적(Experimental)](components-stability.md#stability-levels-explained) API를 도입합니다. 이전에는 생성된 모든 소스에 접근하기 위해 [`kotlin`](https://kotlinlang.org/api/kotlin-gradle-plugin/kotlin-gradle-plugin-api/org.jetbrains.kotlin.gradle.plugin/-kotlin-source-set/kotlin.html) 속성을 사용할 수 있었습니다. Kotlin 2.3.0부터 플러그인 또는 빌드 로직이 생성된 모든 소스에 접근해야 하는 경우, 대신 [`allKotlinSources`](https://kotlinlang.org/api/kotlin-gradle-plugin/kotlin-gradle-plugin-api/org.jetbrains.kotlin.gradle.plugin/-kotlin-source-set/all-kotlin-sources.html) 속성을 사용하세요.
>
> **마이그레이션 조언**:
> * 생성된 소스를 등록하려면 [`generatedKotlin`](https://kotlinlang.org/api/kotlin-gradle-plugin/kotlin-gradle-plugin-api/org.jetbrains.kotlin.gradle.plugin/-kotlin-source-set/generated-kotlin.html) 속성을 사용하세요.
> * 생성되지 않은 소스를 포함하여 모든 소스에 접근하려면 [`allKotlinSources`](https://kotlinlang.org/api/kotlin-gradle-plugin/kotlin-gradle-plugin-api/org.jetbrains.kotlin.gradle.plugin/-kotlin-source-set/all-kotlin-sources.html) 속성을 사용하세요.

### `kotlin.publishJvmEnvironmentAttribute` 속성 지원 중단 {id="deprecate-kotlin-publishjvmenvironmentattribute-property"}

> **이슈**: [KT-83678](https://youtrack.jetbrains.com/issue/KT-83678)
>
> **컴포넌트**: Gradle
>
> **비호환 변경 유형**: 소스
>
> **요약**: Kotlin 2.3.20에서는 `kotlin.publishJvmEnvironmentAttribute` 속성이 지원 중단되었습니다. 이 속성은 멀티플랫폼 라이브러리에 대한 `org.gradle.jvm.environment` 속성 게시를 비활성화하는 데 사용되었습니다. Kotlin 2.0.20부터 일반적인 의존성 해결을 보장하기 위해 `org.gradle.jvm.environment`가 기본적으로 게시됩니다.
>
> **지원 중단 주기**:
>
> - 2.3.20: 경고 보고
> - 2.4.0: 속성 제거

### `CleanableStore` 인터페이스 및 `CleanDataTask` 클래스 지원 중단 {id="deprecate-cleanablestore-interface-and-cleandatatask-class"}

> **이슈**: [KT-78104](https://youtrack.jetbrains.com/issue/KT-78104), [KT-77241](https://youtrack.jetbrains.com/issue/KT-77241)
>
> **컴포넌트**: Gradle
>
> **비호환 변경 유형**: 소스, 바이너리, 동작
>
> **요약**: `CleanableStore` 인터페이스, `CleanDataTask` 클래스 및 `DownloadableFile` 클래스는 더 이상 사용되지 않으므로 지원 중단되었습니다.
>
> 이에 따라 `yarnKotlinClean`, `binaryenKotlinClean`, `d8KotlinClean`, `wasmtimeKotlinClean` 및 `nodeKotlinClean` Gradle 태스크도 함께 제거되었습니다.
>
> **지원 중단 주기**:
>
> - 2.3.20: 경고 보고
> - 2.4.20: 경고를 오류로 상향 조정
> - 2.5.0: 해당 클래스, 인터페이스 및 관련 Gradle 태스크 제거

### `kotlin.kmp.isolated-projects.support` Gradle 속성 지원 중단 {id="deprecate-kotlin-kmp-isolated-projects-support-gradle-property"}

> **이슈**: [KT-79257](https://youtrack.jetbrains.com/issue/KT-79257)
>
> **컴포넌트**: Gradle
>
> **비호환 변경 유형**: 소스
>
> **요약**: 멀티플랫폼 프로젝트는 기본적으로 격리된 프로젝트(isolated projects)와 호환되며 다른 옵션이 없으므로, `kotlin.kmp.isolated-projects.support` Gradle 속성이 지원 중단되었습니다.
>
> **지원 중단 주기**:
>
> - 2.3.20: 경고 보고

### `kotlin.mpp.enableKotlinToolingMetadataArtifact` Gradle 속성 지원 중단 {id="deprecate-kotlin-mpp-enablekotlintoolingmetadataartifact-gradle-property"}

> **이슈**: [KT-79924](https://youtrack.jetbrains.com/issue/KT-79924)
>
> **컴포넌트**: Gradle
>
> **비호환 변경 유형**: 소스
>
> **요약**: 멀티플랫폼 프로젝트에 대해 `kotlin-tooling-metadata.json` 아티팩트가 항상 생성되므로, `kotlin.mpp.enableKotlinToolingMetadataArtifact` Gradle 속성이 지원 중단되었습니다.
>
> **지원 중단 주기**:
>
> - 2.3.20: 경고 보고
> - 2.4.0: 지원 제거

### `LanguageSettings.enableLanguageFeature` DSL 지원 중단 {id="deprecate-languagesettings-enablelanguagefeature-dsl"}

> **이슈**: [KT-82323](https://youtrack.jetbrains.com/issue/KT-82323), [KT-82847](https://youtrack.jetbrains.com/issue/KT-82847)
>
> **컴포넌트**: Gradle
>
> **비호환 변경 유형**: 소스
>
> **요약**: `LanguageSettings.enableLanguageFeature` DSL은 Kotlin 컴파일러 테스트만을 위한 내부 컴파일러 구성을 노출했습니다. 따라서 이 DSL은 지원 중단되었습니다.
>
> **지원 중단 주기**:
>
> - 2.3.20: `LanguageSettings.enableLanguageFeature` 사용 시 경고 보고
> - 2.4.0: 경고를 오류로 상향 조정

### "out of process" 컴파일러 실행 전략 지원 중단 {id="deprecate-out-of-process-compiler-execution-strategy"}

> **이슈**: [KT-83125](https://youtrack.jetbrains.com/issue/KT-83125)
>
> **컴포넌트**: Gradle
>
> **비호환 변경 유형**: 소스
>
> **요약**: "out of process" [컴파일러 실행 전략](compiler-execution-strategy.md)은 [빌드 도구 API(Build tools API)](build-tools-api.md)에서 지원되지 않으며 사용 가능한 전략 중 가장 느립니다. Kotlin 2.3.20에서는 "daemon" 및 "in process" 컴파일러 실행 전략을 권장하며 해당 전략을 지원 중단합니다.
>
> **지원 중단 주기**:
>
> - 2.3.20: 경고 보고
> - 2.4.0: "out of process" 컴파일러 실행 전략 제거

## 빌드 도구 제거 {id="build-tool-removal"}

### Ant 지원 제거 {id="remove-support-for-ant"}

> **이슈**: [KT-75875](https://youtrack.jetbrains.com/issue/KT-75875)
>
> **컴포넌트**: Ant
>
> **요약**: Kotlin 2.3.0에서는 빌드 도구로서의 Ant 지원이 제거되었습니다. 대신 [Gradle](gradle.md) 또는 [Maven](maven.md)을 사용하세요.
>
> **지원 중단 주기**:
>
> - 2.2.0: 경고 보고
> - 2.3.0: 지원 제거