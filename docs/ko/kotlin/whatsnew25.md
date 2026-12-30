[//]: # (title: Kotlin 2.5.0의 새로운 기능)

<show-structure depth="1"/>

<web-summary>새로운 언어 기능, 표준 라이브러리, JVM, Native, Wasm, JS, Gradle, BTA 및 Kotlin 컴파일러 업데이트를 다루는 Kotlin 2.5.0 릴리스 노트를 확인해 보세요.</web-summary>

_[출시일: 2026년 12월 2일](releases.md#release-history)_

Kotlin 2.5.0이 출시되었으며 [Kotlin/Wasm이 안정화(Stable)되었습니다](#kotlin-wasm-is-stable)! 주요 하이라이트는 다음과 같습니다.

* **언어**: [`only-syntax` 모드의 안정적인 이름 기반 구조 분해, 미사용 반환값 검사기 및 컴파일 타임 상수 개선](#stable-language-features).
* **표준 라이브러리**: [`if` 표현식을 사용하는 일반적인 패턴을 단순화하는 새로운 실험적 함수](#new-functions-for-simplifying-common-patterns-with-if-expressions)
  및 [유니코드 코드 포인트에 대한 실험적 지원](#support-for-unicode-code-points).
* **Kotlin/JVM**: [Java 28 지원](#kotlin-jvm).
* **Kotlin/Native**: [새로운 DSL과 함께 Swift export 베타 제공](#swift-export-goes-beta-with-a-new-gradle-dsl).
* **Kotlin Multiplatform**:
  [멀티플랫폼 라이브러리를 위한 새로운 배포 형식](#new-publication-format-for-kotlin-multiplatform-libraries).
* **Kotlin/JS**: [`es2020` 타깃 지원](#kotlin-js).
* **Kotlin 컴파일러**: [`klib` 컴파일 중 인라인 함수 동작의 일관성 향상](#consistent-cross-module-function-inlining-during-klib-compilation).

이 동영상에서도 업데이트에 대한 개요를 확인할 수 있습니다.

<video src="https://www.youtube.com/v/MWxndFk6wtI" title="What's New in Kotlin 2.5.0"/>

> Kotlin 릴리스 주기에 대한 자세한 내용은 [Kotlin 릴리스 프로세스](releases.md)를 참조하세요.
>
{style="tip"}

## Kotlin 2.5.0으로 업데이트 {id="update-to-kotlin-2-5-0"}

최신 버전의 Kotlin은 최신 버전의
[IntelliJ IDEA](https://www.jetbrains.com/idea/download/) 및 [Android Studio](https://developer.android.com/studio)에 포함되어 있습니다.

새로운 Kotlin 버전으로 업데이트하려면 IDE가 최신 버전으로 업데이트되었는지 확인하고
빌드 스크립트에서 [Kotlin 버전을 2.5.0으로 변경](releases.md#update-to-a-new-kotlin-version)하세요.

## 새로운 기능 {id=new-stable-features}
<primary-label ref="stable"/>

이전 Kotlin 릴리스에서는 여러 새로운 기능이 실험적(Experimental)으로 도입되었습니다. 다음 기능들이 이제
Kotlin 2.5.0에서 [안정화(Stable)](components-stability.md#stability-levels-explained) 단계로 전환되었으므로, 더 이상 사용을 위해 옵트인(opt-in)할 필요가 없습니다.

* [Kotlin/Wasm 안정화](#kotlin-wasm-is-stable)
* [개선된 컴파일 타임 상수](properties.md#compile-time-constants).
* 선택적 매개변수에 대해 버전 기반 오버로드를 생성하는
  [`@IntroducedAt` 애너테이션](java-to-kotlin-interop.md#overloads-generation).
* `check` 모드에서 기본적으로 활성화되는 [미사용 반환값 검사기](unused-return-value-checker.md).
* 이제 기본값으로 설정된 `only-syntax` 모드의 [이름 기반 구조 분해](https://kotlinlang.org/docs/destructuring-declarations.html#name-based-destructuring).
* [새로운 수학 상수 TAU](#new-mathematical-constant-tau)
* [새로운 `KCallable.container` 프로퍼티](#retrieving-the-container-of-a-callable-member)
* [새로운 `ES2020` 타깃](#new-es2020-target)
* [npm 의존성 선언을 위한 새로운 DSL](#new-dsl-for-declaring-npm-dependencies)
* [Gradle용 새로운 Kotlin settings 플러그인](#new-kotlin-settings-plugin)

## 새로운 기능 {id=new-experimental-features}
<primary-label ref="experimental-exp"/>

이번 릴리스에서는 다음과 같은 안정화 이전 단계의 기능들을 사용할 수 있습니다. 여기에는
[Beta](components-stability.md#stability-levels-explained), [Alpha](components-stability.md#stability-levels-explained)
및 [Experimental](components-stability.md#stability-levels-explained) 상태의 기능이 포함됩니다.

* [새로운 DSL과 함께 Swift export 베타 제공](#swift-export-goes-beta-with-a-new-gradle-dsl)
* [이제 베타 상태인 SwiftPM import](#swiftpm-import-is-now-in-beta)
* [Swift export를 통한 SwiftPM 패키지 생성](#generating-swiftpm-packages-with-swift-export)
* [컴패니언 확장 및 블록](#companion-extensions-and-blocks)
* [풀 밸류 클래스(Full value classes)](#full-value-classes)
* [구조적 클래스에 대한 동등성 비교 검사 개선](#improved-checks-for-equality-comparisons-on-structural-classes)
* [`if` 표현식을 사용하는 일반적인 패턴을 단순화하는 새로운 함수](#new-functions-for-simplifying-common-patterns-with-if-expressions)
* [유니코드 코드 포인트 지원](#support-for-unicode-code-points)
* [webpack 없는 브라우저 애플리케이션 지원](#support-for-browser-applications-without-webpack)
* [Kotlin/Wasm을 위한 새로운 브라우저 테스트 DSL](#new-dsl-for-browser-testing)
* [Kotlin Multiplatform을 위한 새로운 컴파일 체계](#new-experimental-compilation-scheme-for-kotlin-multiplatform)
* [Kotlin Multiplatform 라이브러리를 위한 새로운 배포 형식](#new-publication-format-for-kotlin-multiplatform-libraries)
* [새로운 Node.js 툴체인 프로비저닝](#new-node-js-toolchain-provisioning)
* [미사용 반환값 검사기를 위한 새로운 DSL 프로퍼티](#new-dsl-properties-for-the-unused-return-value-checker)

## 언어 {id="language"}

Kotlin 2.5.0은 이전 릴리스에서 도입된 여러 언어 기능을 안정화했습니다. 또한 실험적 기능인
컴패니언 확장과 블록, 그리고 풀 밸류 클래스를 도입했습니다.

### 안정화된 언어 기능 {id="stable-language-features"}
<secondary-label ref="language"/>

Kotlin 2.3.0~2.4.0에서는 몇 가지 언어 기능이
[실험적(Experimental)](components-stability.md#stability-levels-explained)으로 도입되었습니다. 이번 릴리스에서 다음 기능들이
[안정화(Stable)](components-stability.md#stability-levels-explained)되었음을 기쁜 마음으로 알려드립니다.

* [개선된 컴파일 타임 상수](properties.md#compile-time-constants).
* 선택적 매개변수에 대해 버전 기반 오버로드를 생성하는
  [`@IntroducedAt` 애너테이션](java-to-kotlin-interop.md#overloads-generation).
* `check` 모드에서 기본적으로 활성화되는 [미사용 반환값 검사기](unused-return-value-checker.md).
* 이제 기본값으로 설정된 `only-syntax` 모드의 [이름 기반 구조 분해](https://kotlinlang.org/docs/destructuring-declarations.html#name-based-destructuring).

  이 모드에서는 기존 구조 분해 구문인 `val (x, y)`는 위치 기반 동작을 유지하는 반면, 새로운 구문인
  `(val x, val y)`는 이름 기반 구조 분해를 수행합니다. 이 기능에 대한 개요는 다음 동영상에서 확인할 수 있습니다.

<video src="https://www.youtube.com/v/He8J34KHEY4" title="Kotlin's Name-Based Destructuring"/>

### 컴패니언 확장 및 블록 {id="companion-extensions-and-blocks"}
<primary-label ref="experimental-opt-in"/>
<secondary-label ref="language"/>

Kotlin 2.5.0에서는 컴패니언 확장(companion extensions)과 컴패니언 블록(companion blocks)을 도입합니다.

이전에는 타입 이름을 통해 접근할 수 있는 확장 함수, 함수, 프로퍼티를 선언하려면 해당 타입에
컴패니언 객체(companion object)가 정의되어 있어야 했습니다. 컴패니언 확장 및 블록은 이러한 요구 사항을 없애 다음과 같은 작업을 가능하게 합니다.

* 확장 대상 타입이 컴패니언 객체를 선언하지 않더라도, 최상위 확장 선언에 `companion` 제어자를 추가하여 컴패니언 확장을 선언할 수 있습니다.
* 객체 인스턴스를 생성하지 않고도 클래스 또는 인터페이스 내부의 `companion {}` 블록 안에서 함수와 프로퍼티를 선언할 수 있습니다. 정적 멤버를 지원하는 플랫폼에서 컴파일러는 이러한 선언을 정적 멤버로 생성합니다. 결과적으로 JVM에서 `@JvmStatic`을 추가할 필요가 없습니다.

다음 예제는 `UnitX`를 컴패니언 확장으로 선언하고, `Zero`를 컴패니언 블록 내에 선언하는 방법을 보여줍니다.

```kotlin
// UnitX를 컴패니언 확장으로 선언
companion val Vector.UnitX get() = Vector(1.0, 0.0)

data class Vector(val x: Double, val y: Double) {
    companion {
        // 컴패니언 블록 내에 Zero 선언
        val Zero: Vector get() = Vector(0.0, 0.0)
    }
}

fun main() {
    println(Vector.UnitX)
    // Vector(x=1.0, y=0.0)

    println(Vector.Zero)
    // Vector(x=0.0, y=0.0)
}
```

디자인에 대한 자세한 내용은 해당 기능의
[KEEP](https://github.com/Kotlin/KEEP/blob/main/proposals/KEEP-0449-companions-block-extension.md)을 참조하세요. 이 기능에 대한 내용은 [블로그 포스트](https://blog.jetbrains.com/kotlin/2026/09/the-companions-to-come/)에서도 확인할 수 있습니다.

컴패니언 확장 및 블록은 [실험적(Experimental)](components-stability.md#stability-levels-explained) 기능입니다. 옵트인하려면 빌드 파일에 다음 컴파일러 옵션을 추가하세요.

<tabs group="build-system">
<tab title="Gradle" group-key="gradle">

```kotlin
kotlin {
    compilerOptions {
        // 컴패니언 블록 및 확장 활성화
        freeCompilerArgs.add("-Xcompanion-blocks-and-extensions")

        // 컴패니언 블록만 활성화
        // freeCompilerArgs.add("-Xcompanion-blocks")
    }
}
```

</tab>
<tab title="Maven" group-key="maven">

```xml
<build>
    <plugins>
        <plugin>
            <groupId>org.jetbrains.kotlin</groupId>
            <artifactId>kotlin-maven-plugin</artifactId>
            <configuration>
                <args>
                    <!-- 컴패니언 블록 및 확장 활성화 -->
                    <arg>-Xcompanion-blocks-and-extensions</arg>

                    <!-- 컴패니언 블록만 활성화 -->
                    <!-- <arg>-Xcompanion-blocks</arg> -->
                </args>
            </configuration>
        </plugin>
    </plugins>
</build>
```

</tab>
</tabs>

[YouTrack](https://youtrack.jetbrains.com/issue/KT-11968)을 통해 여러분의 피드백을 남겨주시면 감사하겠습니다.

### 풀 밸류 클래스 {id="full-value-classes"}
<primary-label ref="experimental-opt-in"/>
<secondary-label ref="language"/>

> 풀 밸류 클래스(Full value classes)와 이것이 JVM의
> [Project Valhalla](https://openjdk.org/projects/valhalla)와 어떻게 연결되는지 자세히 알아보려면
> [블로그 포스트](https://blog.jetbrains.com/kotlin/2026/11/value-classes-in-kotlin-2-5-0-and-beyond/)를 참조하세요.
>
{style="note"}

Kotlin 2.5.0 이전에는 [인라인 값 클래스](inline-classes.md)를 통해 단일 값에 대해서만 커스텀 래퍼 타입을 생성할 수 있었습니다. 타입에 여러 프로퍼티가 필요한 경우 일반 클래스나 데이터 클래스를 사용해야 했습니다. 그러나 이러한 클래스의 경우, 동일한 데이터를 포함하는 두 인스턴스가 해당 타입에서 구분의 의미가 없더라도 참조에 의해 여전히 구분될 수 있습니다. 이는 런타임 최적화를 제한하고, 코드가 동일한 객체 참조가 유지되는지 여부에 불필요하게 의존하도록 만들 수 있습니다.

Kotlin 2.5.0에서는 풀 밸류 클래스에 대한 실험적 지원을 도입합니다. 이를 통해 프로퍼티들이 결합하여 값을 구성하고 개별 인스턴스의 식별자(identity)가 중요하지 않은 타입을 정의할 수 있습니다. 예를 들어, 실수(real)와 허수(imaginary) 프로퍼티를 가진 복소수를 나타내는 풀 밸류 클래스 `Complex`를 선언할 수 있습니다.

```kotlin
value class Complex(val real: Double, val imaginary: Double)
```

데이터 클래스와 유사하게 컴파일러는 풀 밸류 클래스에 대해 `equals()`, `hashCode()`, `toString()` 함수를 자동으로 생성합니다. 그러나 다음과 같은 차이점이 있습니다.

* `componentN()` 함수가 생성되지 않습니다. 대신 옵트인이 필요 없는
  [이름 기반 구조 분해](destructuring-declarations.md#name-based-destructuring)를 사용할 수 있습니다.
* `copy()` 함수가 생성되지 않습니다. 향후 릴리스에서는 대신 `copy vars`를 사용할 수 있게 될 예정입니다. 자세한 내용은 [KT-44653](https://youtrack.jetbrains.com/issue/KT-44653)을 참조하세요.

풀 밸류 클래스와 데이터 클래스의 차이점에 대한 자세한 내용은 [KEEP](https://github.com/Kotlin/KEEP/blob/main/proposals/KEEP-0454-better-immutability-value-classes-MFVC.md#multi-field-value-classes)을 참조하세요.

#### 추상 밸류 클래스 {id="abstract-value-classes"}

풀 밸류 클래스는 추상(abstract) 클래스일 수도 있습니다. [인터페이스](interfaces.md)와 달리, 모든 서브클래스 인스턴스 생성 시 실행되는 초기화 로직을 정의할 수 있습니다.

예를 들어, `OrderedInterval` 밸류 클래스는 `start`와 `end`를 생성자 매개변수로 받습니다. `IntInterval` 밸류 클래스는 해당 값들을 자신의 `start` 및 `end` 프로퍼티에 저장합니다.

```kotlin
sealed value class OrderedInterval<T : Comparable<T>> protected constructor(
    start: T,
    end: T,
) {
    init {
        require(start <= end)
    }
}

value class IntInterval(
    val start: Int,
    val end: Int
) : OrderedInterval<Int>(start, end)
```

자세한 내용은 KEEP의 [상속(inheritance)](https://github.com/Kotlin/KEEP/blob/main/proposals/KEEP-0454-better-immutability-value-classes-MFVC.md#mfvc-and-inheritance) 섹션을 참조하세요.

#### 밸류 오브젝트 {id="value-objects"}

프로퍼티가 없는 풀 밸류 클래스를 선언할 수 있습니다. 이를 _밸류 오브젝트(value objects)_라고 하며, 상태(state)나 토큰(token)과 같이 가능한 값이 하나뿐이고 식별자가 없는 타입을 나타내는 데 유용합니다. 예:

```kotlin
sealed interface UserResponse

value class UserFound(val user: User) : UserResponse
value object UserUnknown : UserResponse
```

자세한 내용은 KEEP의 [밸류 오브젝트(value objects)](https://github.com/Kotlin/KEEP/blob/main/proposals/KEEP-0454-better-immutability-value-classes-MFVC.md#value-objects) 섹션을 참조하세요.

#### 활성화 방법 {id=how-to-enable-full-value-classes}

이 기능은 [실험적(Experimental)](components-stability.md#stability-levels-explained)입니다. 옵트인하려면 빌드 파일에 다음 컴파일러 옵션을 추가하세요.

<tabs group="build-system">
<tab title="Gradle" group-key="gradle">

```kotlin
kotlin {
    compilerOptions {
        freeCompilerArgs.add("-Xfull-value-classes")
    }
}
```

</tab>
<tab title="Maven" group-key="maven">

```xml
<build>
    <plugins>
        <plugin>
            <groupId>org.jetbrains.kotlin</groupId>
            <artifactId>kotlin-maven-plugin</artifactId>
            <configuration>
                <args>
                    <arg>-Xfull-value-classes</arg>
                </args>
            </configuration>
        </plugin>
    </plugins>
</build>
```

</tab>
</tabs>

### 구조적 클래스에 대한 동등성 비교 검사 개선 {id="improved-checks-for-equality-comparisons-on-structural-classes"}
<primary-label ref="experimental-opt-in"/>
<secondary-label ref="language"/>

Kotlin 2.5.0에서는 총칭하여 _구조적 클래스(structural classes)_라고 하는 데이터 클래스, 데이터 객체, final 밸류 클래스, enum 클래스가 포함된 동등성 비교에 대한 추가 분석을 도입합니다.

컴파일러는 이러한 클래스에 엄격한 동등성 검사를 적용하여 피연산자의 알려진 타입을 기반으로 항상 `false`(`==`의 경우) 또는 `true`(`!=`의 경우)를 반환하는 비교를 보고합니다. 이러한 검사는 두 클래스가 동일한 프로퍼티를 공유하더라도 벡터를 점(point)과 비교하는 것과 같은 실수를 잡아내는 데 도움이 됩니다.

```kotlin
data class Point(val x: Double, val y: Double) {
    companion object {
        val ZERO: Point = Point(0.0, 0.0)
    }
}

data class Vector(val x: Double, val y: Double)

fun normalize(v: Vector) {
    if (v == Point.ZERO) {
        // 진단: 이 비교는 항상 false입니다.
        // Vector가 Point와 비교되고 있습니다.
    }
    // ...
}
```

이 기능을 활성화하려면 빌드 파일에 다음 컴파일러 옵션을 추가하세요.

<tabs group="build-system">
<tab title="Gradle" group-key="gradle">

```kotlin
kotlin {
    compilerOptions {
        freeCompilerArgs.add("-Xstrict-equality-for-structural-classes")
    }
}
```

</tab>
<tab title="Maven" group-key="maven">

```xml
<build>
    <plugins>
        <plugin>
            <groupId>org.jetbrains.kotlin</groupId>
            <artifactId>kotlin-maven-plugin</artifactId>
            <configuration>
                <args>
                    <arg>-Xstrict-equality-for-structural-classes</arg>
                </args>
            </configuration>
        </plugin>
    </plugins>
</build>
```

</tab>
</tabs>

자세한 내용은 이 기능의 [KEEP](https://github.com/Kotlin/KEEP/blob/main/proposals/KEEP-0456-equals.md)을 참조하세요.

## 표준 라이브러리 {id="standard-library"}

이번 릴리스에서 Kotlin 표준 라이브러리는 유니코드 코드 포인트에 대한 실험적 지원과 함께 `if` 표현식을 단순화하는 실험적 함수들을 추가합니다.

### 새로운 수학 상수 TAU {id="new-mathematical-constant-tau"}
<secondary-label ref="standard-library"/>

Kotlin 2.5.0에서는 `kotlin.math` 패키지에 `TAU` 상수를 도입합니다.

`TAU`는 원의 둘레와 반지름의 비율을 나타내는 `Double` 타입의 컴파일 타임 상수입니다. `2 * PI`와 같으며 약 6.28319입니다. 한 바퀴의 완전한 원은 `TAU` 라디안이므로, 이를 사용하여 원의 모든 분수를 표현할 수 있습니다. 예를 들어 4분의 1 회전은 `TAU / 4` 라디안입니다.

`TAU`를 사용하면 일부 수학 표현식을 더 쉽게 읽을 수 있으며, 자체적으로 `2 * PI` 상수를 선언할 필요가 없습니다.

### `if` 표현식을 사용하는 일반적인 패턴을 단순화하는 새로운 함수 {id="new-functions-for-simplifying-common-patterns-with-if-expressions"}
<primary-label ref="experimental-opt-in"/>
<secondary-label ref="standard-library"/>

Kotlin 2.5.0에서는 `Boolean` 값을 반환하기 전에 검사하거나 해당 값에 따라 null 허용 결과를 생성할 수 있는 새로운 표준 라이브러리 함수를 도입합니다.

이전에는 이러한 패턴에 `else` 분기가 포함된 명시적인 `if` 표현식이 필요했습니다. 이제 다음 함수들을 사용하여 단순화할 수 있습니다.

* `onTrue()`: `Boolean`이 `true`인 경우 지정된 코드 블록을 실행하고 원래의 `Boolean` 값을 반환합니다.
* `onFalse()`: `Boolean`이 `false`인 경우 지정된 코드 블록을 실행하고 원래의 `Boolean` 값을 반환합니다.
* `ifOrNull()`: `Boolean`이 `true`인 경우 지정된 코드 블록을 실행하고 그 결과를 반환합니다. 값이 `false`인 경우 블록을 실행하지 않고 `null`을 반환합니다.

이 함수들은 [실험적(Experimental)](components-stability.md#stability-levels-explained)이며, `@OptIn(ExperimentalStdlibApi::class)` 애너테이션 또는 `-opt-in=kotlin.ExperimentalStdlibApi` 컴파일러 옵션을 통한 옵트인이 필요합니다.

다음 예제는 이러한 함수를 사용하는 방법을 보여줍니다.

```kotlin
@OptIn(ExperimentalStdlibApi::class)
fun main() {
    val tags = mutableSetOf("kotlin", "jvm")

    // onTrue() 함수를 사용하여 add()가 true를 반환할 때 메시지 출력
    val added = tags.add("wasm").onTrue {
        println("Tag added")
    }
    println(added)
    // Tag added
    // true

    // onFalse() 함수를 사용하여 remove()가 false를 반환할 때 메시지 출력
    val removed = tags.remove("native").onFalse {
        println("Tag not found")
    }
    println(removed)
    // Tag not found
    // false

    // ifOrNull() 함수를 사용하여 tags에 "wasm"이 있을 때 메시지 반환
    val message = ifOrNull("wasm" in tags) {
        "Wasm tag is available"
    }
    println(message)
    // Wasm tag is available
}
```
{kotlin-runnable="true" kotlin-min-compiler-version="2.5.0" validate="false"}

[YouTrack](https://youtrack.jetbrains.com/issue/KT-6938)을 통해 피드백을 남겨주시면 감사하겠습니다.

### 유니코드 코드 포인트 지원 {id="support-for-unicode-code-points"}
<primary-label ref="experimental-opt-in"/>
<secondary-label ref="standard-library"/>

Kotlin 2.5.0에서는 `kotlin.text.unicode` 패키지에 `CodePoint` 인라인 밸류 클래스 및 관련 API를 도입합니다. 이를 통해 플랫폼 전반에서 유니코드 코드 포인트를 다룰 수 있습니다.

Kotlin에서 `Char`는 단일 UTF-16 코드 단위를 나타냅니다. 그러나 일부 유니코드 코드 포인트는 서로게이트 페어(surrogate pair)로 알려진 두 개의 `Char` 값이 필요합니다. 프로그램이 문자열을 `Char` 값의 시퀀스로 순회할 때, 서로게이트 페어의 각 절반을 별개의 요소로 처리하게 됩니다.

`CodePoint` 밸류 클래스는 유니코드 코드 포인트를 나타내며, `Int`를 기본 타입으로 사용하여 정수 값을 저장합니다. 이는 코드 포인트를 나타내는 데 필요한 UTF-16 코드 단위 수, 유니코드 범주, 그리고 그것이 문자인지, 숫자인지, 공백인지와 같은 프로퍼티에 대한 접근을 제공합니다.

새로운 API를 사용하면 코드 포인트의 수를 세고 순회하며, 대소문자를 변환하고, 텍스트 내에서 추가, 삽입, 교체 또는 삭제할 수 있습니다. 또한 코드 포인트를 비교하고, 산술 연산을 수행하며, 범위를 생성하고, 양방향으로 텍스트를 탐색할 수 있습니다. 텍스트 API는 위치 지정을 위해 계속해서 UTF-16 코드 단위 오프셋을 사용합니다.

이 API들은 [실험적(Experimental)](components-stability.md#stability-levels-explained)이며, `@OptIn(ExperimentalUnicodeApi::class)` 애너테이션 또는 `-opt-in=kotlin.text.unicode.ExperimentalUnicodeApi` 컴파일러 옵션을 통한 옵트인이 필요합니다.

자세한 내용은 이 기능의
[KEEP](https://github.com/Kotlin/KEEP/blob/main/proposals/stdlib/KEEP-0400-unicode-codepoints.md)을 참조하세요.

## Kotlin/JVM {id="kotlin-jvm"}
<secondary-label ref="jvm"/>

Kotlin 2.5.0은 Java 28 바이트코드 지원과 호출 가능 멤버(callable member)의 선언 컨테이너를 검색하기 위한 새로운 `container` 프로퍼티를 추가합니다.

### 호출 가능 멤버의 컨테이너 검색 {id="retrieving-the-container-of-a-callable-member"}
<secondary-label ref="jvm"/>

이전에는 프로퍼티나 함수 참조를 선언한 클래스를 가져오는 공개 API가 없었습니다. 일반 멤버의 경우 유일한 방법은 `((callable as PropertyReference1Impl).owner as ClassReference).jClass.kotlin`과 같이 내부 클래스로 캐스팅하는 것뿐이었습니다. `companion` 블록에 선언된 멤버의 경우 컨테이너를 가져오는 것이 불가능했습니다.

Kotlin 2.5.0에서는 [`KCallable`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.reflect/-k-callable/) 인터페이스에 `container` 프로퍼티를 추가하여, 모든 `KProperty` 또는 `KFunction`의 선언 컨테이너를 직접 검색할 수 있도록 했습니다.

```kotlin
import kotlin.reflect.*

class Person(val name: String)

fun main() {
    val person = Person("John")
    inspect(person::name) // "Person's name is John"
}

fun inspect(p: KProperty0<*>) {
    val container = (p.container as? KClass<*>)?.simpleName?.let { "$it's " }
    println("${container ?: ""}${p.name} is ${p.get()}")
}
```

클래스, 인터페이스 또는 객체의 멤버인 경우 이 프로퍼티는 해당하는 `KClass`를 반환합니다. 최상위 선언의 경우 파일 클래스를 반환하며, 로컬 함수 및 로컬 위임 프로퍼티의 경우 `null`을 반환합니다.

## Kotlin Multiplatform {id="kotlin-multiplatform"}

Kotlin 2.5.0에서는 SwiftPM import가 이제 베타 상태입니다. 이번 릴리스에서는 배포되는 멀티플랫폼 라이브러리의 크기를 크게 줄여주는 새로운 배포 형식과 함께 Kotlin Multiplatform을 위한 실험적 컴파일 체계도 도입되었습니다.

### SwiftPM import 베타 전환 {id="swiftpm-import-is-now-in-beta"}
<primary-label ref="beta"/>
<secondary-label ref="multiplatform"/>

[Kotlin Multiplatform 프로젝트에 SwiftPM 의존성을 추가](https://kotlinlang.org/docs/multiplatform/multiplatform-spm-import.html)하는 메커니즘이 이제 베타 상태입니다. 이를 통해 Firebase나 Google Maps와 같은 일반적인 iOS 네이티브 SDK를 통합할 수 있을 뿐만 아니라, Swift 패키지에 의존하는 KMP 라이브러리를 배포할 수도 있습니다.

다음 단계로는 안정화 및 사용자 피드백 처리가 진행되므로, 발견된 문제는 [YouTrack](https://kotl.in/issue)에 보고하거나 [전용 Slack 채널](https://kotlinlang.slack.com/archives/C09TW68099C)에서 도움을 요청해 주세요.

### Kotlin Multiplatform을 위한 새로운 실험적 컴파일 체계 {id="new-experimental-compilation-scheme-for-kotlin-multiplatform"}
<primary-label ref="experimental-opt-in"/>
<secondary-label ref="multiplatform"/>

Kotlin 2.5.0에서는 컴파일러가 공통 소스 세트(common source set)를 IDE와 더 일관되게 처리하도록 만드는 Kotlin Multiplatform(KMP)용 실험적 컴파일 체계를 도입합니다. 이 변경 사항은 공통 코드가 실수로 플랫폼별 선언을 확인하는 것을 방지하고, 오버로드 확인 및 타입 추론의 일관성을 개선하며, 공통 소스 세트에 대한 증분 컴파일을 구현할 수 있도록 합니다. KMP 개별 컴파일에 대한 자세한 내용과 사용 방법은 [블로그 포스트](https://blog.jetbrains.com/kotlin/2026/09/a-more-reliable-compilation-scheme-for-kotlin-multiplatform-modules/)에서 확인하세요.

### Kotlin Multiplatform 라이브러리를 위한 새로운 배포 형식 {id="new-publication-format-for-kotlin-multiplatform-libraries"}
<primary-label ref="experimental-opt-in"/>
<secondary-label ref="multiplatform"/>

Kotlin 2.5.0에서는 배포되는 라이브러리의 크기를 대폭 줄여주는 Kotlin Multiplatform 라이브러리용 새로운 배포 형식을 도입합니다. 새 형식은 플랫폼 아티팩트(JVM 및 Android 제외)를 XZ로 추가 압축된 ZIP 아카이브인 단일 `.kar` 아카이브로 배포합니다.

이 변경 사항은 최근 Maven Central에 도입된 [배포 크기 제한](https://central.sonatype.org/publish/maven-central-publishing-limits/) 문제를 해결합니다. 새 형식을 사용하면 새 타깃을 추가해도 새 파일이 생성되지 않으므로 배포 크기가 크게 증가하지 않습니다. 어떤 경우에는 총 배포 크기가 이전의 단일 타깃 배포보다 작아지기도 합니다. 예를 들어 [cryptography-kotlin](https://github.com/whyoleg/cryptography-kotlin) 라이브러리의 경우, 전체 멀티 모듈 프로젝트에 대해 배포된 아티팩트 세트가 7,539개 파일 및 91MB에서 1,036개 파일 및 23MB로 감소했습니다.

특정 모듈에 새 형식을 사용 설정하려면 모듈의 빌드 스크립트에서 다음과 같이 구성하세요.

```kotlin
kotlin {
    publishing {
        publicationFormat.set(KotlinPublicationFormat.KOTLIN_ARCHIVE)
    }
}
```

또는 프로젝트의 모든 모듈에 사용 설정하려면 `gradle.properties` 파일에 다음 프로퍼티를 추가하세요.

```properties
kotlin.publicationFormat=KOTLIN_ARCHIVE
```

새 형식으로 배포하는 것은 아직 [실험적(Experimental)](components-stability.md#stability-levels-explained)이지만, 이러한 아티팩트를 사용하는 것은 이미 모든 프로젝트에서 지원됩니다. 이 변경 사항은 라이브러리 작성자에게만 해당되며 애플리케이션 개발자에게는 영향을 주지 않습니다.

피드백을 공유하고 문제가 발생하면 [YouTrack](https://kotl.in/issue)에 보고해 주세요.

### JVM 타깃을 위한 공통 코드 증분 컴파일 {id="incremental-compilation-of-common-code-for-jvm-targets"}
<primary-label ref="experimental-opt-in"/>
<secondary-label ref="multiplatform"/>

Kotlin 2.5.0에서는 동일한 모듈 내에서 JVM을 타깃으로 하는 공통 코드에 대한 실험적 증분 컴파일을 도입합니다.

이전에는 JVM 또는 Android 타깃이 있는 멀티플랫폼 모듈에서 공통 코드를 변경했을 때, Gradle이 전체 모듈을 비증분 방식으로 다시 컴파일했습니다.
증분 컴파일 중에 `commonMain`이 `jvmMain`과 같은 플랫폼 소스 세트의 선언을 잘못 참조할 수 있어서,
증분 빌드가 클린 빌드와 다른 결과를 생성할 수 있었기 때문에 이러한 전체 재컴파일이 불가피했습니다.

이제 컴파일러는 각 선언이 어떤 소스 세트에서 왔는지 추적합니다.
공통 코드를 변경하면 영향을 받는 파일만 다시 컴파일되며, 공통 코드는 여전히 플랫폼별 선언을 참조할 수 없습니다.
그 결과 증분 빌드는 빠른 속도를 유지하면서 클린 빌드와 동일하게 동작합니다.

사용해 보려면 `gradle.properties` 파일에 다음 프로퍼티를 추가하세요.

```properties
kotlin.jvm.enableIncrementalCompilationOfCommonSources=true
```

JVM 및 Android 타깃의 경우, 이 기능은 공통 코드가 변경된 모듈에서 영향을 받는 파일의 증분 재컴파일을 활성화합니다.
변경 사항이 종속 모듈에도 영향을 미치는 경우,
[새로운 실험적 컴파일 체계](#new-experimental-compilation-scheme-for-kotlin-multiplatform)가
증분 재컴파일이 올바르게 수행되도록 보장합니다.

[YouTrack](https://kotl.in/issue)을 통해 피드백을 남겨주시면 감사하겠습니다.

## Kotlin/Native {id="kotlin-native"}

Kotlin 2.5.0은 Xcode 27 지원을 추가하고, 새로운 Gradle DSL 및 SwiftPM 패키지 생성 기능과 함께 Swift export를 베타로 승격합니다.

### Xcode 27 지원 및 네이티브 타깃 지원 변경 사항 {id="support-for-xcode-27-and-changes-to-native-target-support"}
<secondary-label ref="native"/>

Kotlin 2.5.0부터 Kotlin/Native 컴파일러는 Xcode의 최신 안정 주요 버전인 Xcode 27.0을 지원합니다.

이제 Xcode를 업데이트하고 최신 API에 접근하여 Apple 운영체제용 Kotlin 프로젝트 작업을 계속할 수 있습니다.

이에 따라 최신 Xcode 버전에서 Apple이 더 이상 32비트 watchOS 타깃을 지원하지 않으므로, `watchosArm32` Kotlin/Native 타깃의 지원 중단(deprecation) 수준이 오류(error)로 상향되었습니다.

이번 릴리스에서는 구형 Intel 칩 기반 Apple 타깃인 `macosX64`, `tvosX64`, `watchosX64`에 대한 지원 중단 주기도 계속됩니다. 이제 컴파일러는 이러한 타깃을 처리할 때 오류를 발생시킵니다.

또한 Intel 칩 기반 macOS(x86_64)는 더 이상 Kotlin/Native 컴파일러에서 지원되는 호스트가 아닙니다. Apple 타깃용으로 빌드하려면 Apple silicon(ARM64) 기반 macOS 호스트를 사용하세요. 호스트를 아직 전환할 수 없는 경우 이전 Kotlin 버전을 유지하세요.

자세한 내용은 [Kotlin/Native 타깃 지원](native-target-support.md)을 참조하세요.

### 새로운 Gradle DSL과 함께 Swift export 베타 제공 {id="swift-export-goes-beta-with-a-new-gradle-dsl"}
<primary-label ref="beta"/>
<secondary-label ref="native"/>

Kotlin 2.5.0에서 Swift export는 [베타(Beta)](components-stability.md#stability-levels-explained)로 전환되고 보다 인체공학적인 Gradle DSL을 제공받습니다. 새로운 DSL은 중복을 줄이고 구성 재사용성을 높여 Kotlin 코드를 Swift에 더 쉽게 노출할 수 있도록 합니다.

주요 변경 사항은 다음과 같습니다.

| 기능 | 이전 | 이후 |
|---------------------------------|-----------------------------------------------------------------|-------------------------------------------------------|
| 엔트리 포인트 | `swiftExport {}` | `export { swift {} }` |
| 축소 규칙(Collapse rule) 프로퍼티 | `flattenPackage = "com.example.sandbox"` | `rootPackage = "com.example.sandbox"` |
| 선언된 의존성 내보내기 | `export(project(":subproject")) {}` | 자동으로 내보내짐; 명시적인 `export()` 불필요 |
| 의존성 구성 재정의 | `export(libs.utils) {}` | `xcodeIntegration { configure(libs.utils) {} }` |
| 컴파일러 인수 | `configure { freeCompilerArgs.add("-Xexpect-actual-classes") }` | 제거됨 |

새로운 Swift export DSL을 사용하는 전체 빌드 구성은 다음과 같습니다.

```kotlin
// subproject/build.gradle.kts
kotlin {

    iosArm64()
    iosSimulatorArm64()

    // 이 구성은 ":subproject"가 ":shared"의 의존성으로
    // 내보내질 때 사용됩니다.
    export {
        swift {
            // 루트 모듈 이름 설정
            moduleName = "Subproject"

            // 축소 규칙(collapse rule) 설정
            // 생성된 Swift 코드에서 패키지 접두사를 제거합니다.
            rootPackage = "com.subproject.library"
        }
    }
}

// shared/build.gradle.kts
kotlin {

    iosArm64()
    iosSimulatorArm64()

    export {
        swift {
            // 루트 모듈 이름 설정
            moduleName = "Shared"

            // 축소 규칙(collapse rule) 설정
            // 생성된 Swift 코드에서 패키지 접두사를 제거합니다.
            rootPackage = "com.example.sandbox"

            // 이 모듈에 대해 Xcode 통합 활성화
            xcodeIntegration {
                // 외부 모듈 export 구성
                configure(libs.utils) {
                    // 선택 사항: 내보낸 모듈 이름 재정의
                    moduleName = "Utils"
                    // 선택 사항: 내보낸 의존성의 축소 규칙 재정의
                    rootPackage = "com.example.utils"
                }
            }
        }
    }

    sourceSets {
        commonMain {
            dependencies {
                // 이 의존성들은 Swift export에
                // 자동으로 포함됩니다.
                api(project(":subproject"))
                api(libs.utils)
            }
        }
    }
}
```
{initial-collapse-state="collapsed" collapsible="true" collapsed-title="전체 DSL 예시"}

또한 Swift export 구성은 이제 배포가 가능합니다. 라이브러리 작성자가 옵션 재정의를 제공하면, Gradle은 Swift export 중에 이를 자동으로 사용하고 적용합니다.

문제가 발생하면 [YouTrack](https://kotl.in/issue)에 보고하거나 [#swift-export](https://kotlinlang.slack.com/archives/C073GUW6WN9) Slack 채널에 참여하기 위해 [초대를 요청](https://surveys.jetbrains.com/s3/kotlin-slack-sign-up?_gl=1*ju6cbn*_ga*MTA3MTk5NDkzMC4xNjQ2MDY3MDU4*_ga_9J976DJZ68*MTY1ODMzNzA3OS4xMDAuMS4xNjU4MzQwODEwLjYw)하세요.

### Swift export를 통한 SwiftPM 패키지 생성 {id="generating-swiftpm-packages-with-swift-export"}
<primary-label ref="beta"/>
<secondary-label ref="native"/>

Kotlin 2.5.0에서는 직접 통합하는 대신 네이티브 Apple 앱(iOS, macOS 등)에서 사용할 수 있는 독립형 Swift 패키지를 생성하도록 Swift export를 구성할 수 있습니다. Swift 패키지를 **가져오는(import)** 프로젝트에서는 아직 이 메커니즘을 사용할 수 없습니다. Swift 패키지를 가져오는 프로젝트에 대한 지원은 Kotlin 2.5.20에서 예정되어 있습니다. 자세한 내용은 [KT-90005](https://youtrack.jetbrains.com/issue/KT-90005)를 참조하세요.

Swift 패키지 생성을 사용 설정하려면 빌드 스크립트에서 `export.swift.swiftPackageIntegration` DSL을 사용하세요. 자세한 내용은 [Swift export 문서](native-swift-export-setup.md#swift-package-generation)를 참조하세요.

## Kotlin/Wasm {id="kotlin-wasm"}

Kotlin 2.5.0부터 Kotlin/Wasm이 안정화(Stable)되었습니다. 이번 릴리스에서는 또한 suspend 람다의 바이너리 크기를 줄이고, 브라우저 애플리케이션을 위한 webpack 없는 모드를 지원하며, 새로운 브라우저 테스트 DSL을 `wasmJs` 타깃으로 확장합니다.

### Kotlin/Wasm 안정화 {id="kotlin-wasm-is-stable"}
<secondary-label ref="wasm"/>

Kotlin 2.5.0부터 Kotlin/Wasm은 [안정화(Stable)](components-stability.md#stability-levels-explained)되어 프로덕션 환경에서 사용할 준비가 되었습니다.

베타 버전과 비교하여 안정화된 Kotlin/Wasm은 생성되는 바이너리 크기를 줄여 Kotlin/Wasm 애플리케이션의 로딩 속도를 높였습니다. 또한 Kotlin/Wasm의 시맨틱을 다른 Kotlin 타깃과 일치시켜 어디에서 실행하든 동일한 코드가 일관되게 동작하도록 했습니다.

안정적인 Kotlin/Wasm API는 [Kotlin 호환성 규칙](kotlin-evolution-principles.md#incompatible-changes)을 따릅니다. 호환성을 깨뜨리는 변경(breaking changes)이 필요한 경우, 코드를 업데이트할 시간을 가질 수 있도록 원활한 마이그레이션 경로를 제공할 것입니다. 안정화 범위에는 [JavaScript와의 상호 운용성](wasm-js-interop.md), [WebAssembly Component Model 지원](wasm-overview.md#webassembly-component-model) 또는 일반적인 WebAssembly 상호 운용성을 위한 [`@WasmImport` 및 `@WasmExport` 애너테이션](wasm-faq.md#how-can-i-import-and-export-functions-directly-between-wasm-modules)은 포함되지 않습니다. 이들은 여전히 발전 중이며 향후 릴리스에서 변경될 수 있습니다.

시작하려면 [Compose Multiplatform을 사용하여 웹 앱을 빌드](wasm-get-started.md)하거나 [WASI를 사용하여 Kotlin/Wasm 애플리케이션을 실행](wasm-wasi.md)해 보세요. 피드백은 [#webassembly Slack 채널](https://kotlinlang.slack.com/archives/CDFP59223)에 공유하거나 [YouTrack](https://kotl.in/issue)에 문제를 보고해 주세요.

### suspend 람다의 바이너리 크기 감소 {id="reduced-binary-size-for-suspend-lambdas"}
<secondary-label ref="wasm"/>

Kotlin 2.5.0은 [람다를 위한 클래스 공유](whatsnew2420.md#reduced-binary-size-for-lambdas-and-functional-interfaces)를 suspend 람다로도 확장합니다. 컴파일러는 각 suspend 람다마다 별도의 클래스를 생성하는 대신 동일한 형태의 람다에 대해 공유 클래스를 재사용합니다. 이러한 접근 방식을 통해 배포되는 Kotlin/Wasm 애플리케이션의 바이너리 크기가 평균 3%~4% 감소합니다.

이 변경 사항은 동적 호출을 더 많이 도입하므로 런타임 성능에 영향을 줄 수 있습니다. 문제가 발생하는 경우 [이슈 트래커](https://youtrack.jetbrains.com/issue/KT-87125)에 보고해 주세요.

### webpack 없는 브라우저 애플리케이션 지원 {id="support-for-browser-applications-without-webpack"}
<primary-label ref="experimental-opt-in"/>
<secondary-label ref="wasm"/>

이전에는 Kotlin/Wasm의 `browser {}` 환경이 배포용 애플리케이션 번들링 및 개발 서버 실행을 위해 webpack을 사용했습니다. Webpack은 주로 npm 의존성을 번들링하는 데 필요하지만 Kotlin/Wasm 애플리케이션에는 대개 몇 개만 존재합니다. 다른 번들러나 자체 구성을 선호할 수도 있습니다.

Kotlin 2.5.0에서는 ES 모듈과 [import maps](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/script/type/importmap)를 기반으로 구축된 대안 모드를 도입합니다. 배포 작업(distribution task)은 컴파일된 파일과 npm 의존성을 전용 디렉터리에 복사하고 import map을 생성합니다. 결과물을 그대로 배포하거나 다른 번들러를 사용하여 추가 처리할 수 있습니다. 이 모드를 활성화하려면 빌드 파일에 다음을 추가하세요.

```kotlin
import org.jetbrains.kotlin.gradle.ExperimentalWasmDsl
import org.jetbrains.kotlin.gradle.dsl.KotlinBrowserBundler

kotlin {
    @OptIn(ExperimentalWasmDsl::class)
    wasmJs {
        browser(bundler = KotlinBrowserBundler.NONE)
    }
}
```

Webpack 기반 설정은 기본값으로 유지되며 기존 빌드에는 영향을 미치지 않습니다.

[YouTrack](https://youtrack.jetbrains.com/issue/KT-87136)을 통해 피드백을 남겨주시면 감사하겠습니다.

### 브라우저 테스트를 위한 새로운 DSL {id="new-dsl-for-browser-testing"}
<primary-label ref="experimental-opt-in"/>
<secondary-label ref="wasm"/>

Kotlin 2.4.20에서는 사용 중단된 Karma 테스트 러너를 대체하기 위해 [Kotlin/JS용 브라우저 테스트를 위한 실험적 DSL](whatsnew2420.md#a-new-dsl-for-browser-testing)을 도입했습니다. Kotlin 2.5.0에서는 `wasmJs` 타깃에 대해서도 동일한 DSL을 활성화합니다.

이전에는 Karma를 통해서만 브라우저에서 Kotlin/Wasm 테스트를 실행할 수 있었습니다. 새로운 DSL을 사용하면 Kotlin Gradle 플러그인이 브라우저 드라이버이자 Chromium, Firefox 및 WebKit(Safari) 브라우저 엔진을 지원하는 배포 관리자로 [Playwright](https://playwright.dev/)를 사용합니다. 브라우저를 수동으로 설치할 필요가 없습니다.

새로운 브라우저 테스트 DSL을 사용해 보려면 `wasmJs {}` 및 `js {}` 타깃의 `browser {}` 블록 내에 `test {}` 블록을 추가하고 `@OptIn(ExperimentalJsTestDsl::class)` 애너테이션으로 옵트인하세요.

```kotlin
// build.gradle.kts
import org.jetbrains.kotlin.gradle.ExperimentalJsTestDsl
import kotlin.time.Duration.Companion.seconds

kotlin {
    wasmJs {
        browser {
            @OptIn(ExperimentalJsTestDsl::class)
            test {
                // 모든 브라우저 러너에 대한 타임아웃 구성
                timeout = 30.seconds

                // CI에서만 헤드리스(headless) 모드로 브라우저 실행
                headless = providers
                    .environmentVariable("CI")
                    .map { it.toBoolean() }
                    .orElse(false)

                // 브라우저 러너 활성화
                chromium()
                firefox()
                webkit()
            }
        }
    }
}
```

동일한 타깃 내에서 새 `test {}` 블록을 `testTask { useKarma { } }` 블록과 함께 사용할 수 없습니다. 마이그레이션하려면 Karma 구성을 제거하고 일치하는 브라우저 러너를 활성화하세요. 자세한 내용은 [브라우저에서 Kotlin/Wasm 코드 테스트 실행](wasm-run-tests.md)을 참조하세요.

새로운 브라우저 테스트 DSL은 활발히 개발 중입니다. [YouTrack](https://youtrack.jetbrains.com/issue/KT-87082)을 통해 피드백을 남겨주시면 감사하겠습니다.

## Kotlin/JS {id="kotlin-js"}

Kotlin 2.5.0은 `es2020` 컴파일 타깃, npm 의존성을 위한 새로운 DSL, Node.js 툴체인 개선 사항 및 새로운 TypeScript 생성 스키마를 추가합니다.

### 새로운 ES2020 타깃 {id="new-es2020-target"}
<secondary-label ref="js"/>

Kotlin 2.5.0은 Kotlin/JS 컴파일러 및 Gradle 플러그인에 `es2020` 타깃을 추가합니다. 이전에는 `es5` 및 `es2015` 타깃만 사용할 수 있었으며, ES2015를 타깃으로 할 때 `BigInt`와 같은 최신 JavaScript 기능 지원을 별도로 활성화해야 했습니다. ES2020을 타깃으로 지정하면 추가 구성 없이 `BigInt`를 포함하여 ECMAScript 2020까지 지원되는 모든 JavaScript 기능을 사용할 수 있습니다.

새 타깃을 활성화하려면 `compilerOptions {}` 블록에서 `target`을 `es2020`으로 설정하세요.

```kotlin
kotlin {
    js {
        compilerOptions {
            target.set("es2020")
        }
    }
}
```

### npm 의존성 선언을 위한 새로운 DSL {id="new-dsl-for-declaring-npm-dependencies"}
<secondary-label ref="js"/>

Kotlin 2.5.0에서는 버전 및 로컬 패키지를 지연 지정(lazily specify)할 수 있는 옵션과 함께 npm 의존성을 직접 선언할 수 있는 전용 DSL을 도입합니다.

향상된 UX 외에도 새로운 DSL을 통해 플러그인이 사용 중단된 내부 Gradle API에 의존하지 않도록 하고, 구성 회피(configuration avoidance)를 개선하며, Kotlin/JS 및 Kotlin/Wasm 프로젝트에서 [Gradle isolated projects](https://docs.gradle.org/current/userguide/isolated_projects.html) 지원을 위한 토대를 마련합니다.

이전에는 `implementation(npm("cowsay", "^1.0.0"))`과 같이 Maven 의존성과 함께 `npm()` 함수로 생성된 의존성을 Gradle configuration에 전달했습니다. Gradle configuration은 Maven 저장소에 배포된 의존성을 위한 것이므로 Gradle은 npm 패키지를 처리하는 방법을 알지 못합니다. 이전에 이를 지원하려면 내부 Gradle API가 필요했으며 configuration 타입(`implementation`, `api`, `compileOnly`, `runtimeOnly`)은 아무런 영향을 주지 못하고 모두 동일하게 작동했습니다. 새로운 DSL을 사용하면 npm 의존성의 해결(resolution)이 더 이상 Gradle configuration에 의존하지 않습니다.

새로운 DSL을 사용하면 소스 세트의 `dependencies {}` 블록에서 npm 의존성을 직접 선언할 수 있습니다. 호출하는 함수에 따라 의존성이 생성된 `package.json` 파일의 어떤 필드로 들어갈지가 결정됩니다.

```kotlin
kotlin {
    sourceSets {
        jsMain.dependencies {
            // package.json의 dependencies로 들어감
            npm("lodash", "^4.17.21")
            // package.json의 devDependencies로 들어감
            npmDev("webpack-bundle-analyzer", "^4.10.2")
        }
    }
}
```

이제 Gradle configuration에 npm 의존성을 추가하면 지원 중단 경고가 발생하며, IDE에서 configuration 래퍼를 제거해 주는 퀵픽스(quick-fix)를 제공합니다. 다른 `package.json` 필드를 위한 함수들도 일관성을 위해 이름이 변경되었습니다.

| 사용 중단된 함수 | 새로운 함수 | 설명 |
|----------------------------|----------------------|------------------------------------------|
| `devNpm()` | `npmDev()` | |
| `optionalNpm()` | `npmOptional()` | |
| `peerNpm()` | `npmPeer()` | 파일 기반 의존성을 지원하지 않습니다. |

새로운 함수들은 `Provider<String>` 버전도 허용합니다. 로컬 패키지의 경우 `npm()`, `npmDev()`, `npmOptional()` 함수는 `File` 위치를 허용합니다.

예를 들어, npm 의존성 버전에 Gradle 버전 카탈로그를 사용할 수 있습니다.

```kotlin
kotlin {
    sourceSets {
        jsMain {
            dependencies {
                npm("my-design-system", file("local-packages/my-design-system"))
                npmDev("webpack-bundle-analyzer", providers.gradleProperty("bundleAnalyzerVersion"))
            }
        }
    }
}
```

이제 컴파일 시 `commonMain`, `webMain`, `jsMain` 등 사용하는 모든 소스 세트의 npm 선언을 수집합니다. `package.json` 필드에는 패키지를 한 번만 나열할 수 있으므로 플러그인은 다음과 같이 중복 선언을 병합합니다.

* 동일한 선언은 중복 제거됩니다.
* `file:`, `git:` 또는 tarball URL과 같은 위치 지정자는 병합할 수 없으므로 플러그인은 모든 충돌과 해당 소스 세트를 나열하는 단일 진단 결과를 보고합니다.

자세한 내용은 [npm 의존성](js-project-setup.md#npm-dependencies)을 참조하세요.

### 새로운 기본 Node.js 버전 {id="new-default-node-js-version"}
<secondary-label ref="js"/>

Kotlin/JS 프로젝트의 경우 Kotlin Gradle 플러그인이 호스트에 Node.js 환경을 자동으로 다운로드하여 설치합니다. 지금까지는 기본적으로 Node.js 24.16.0을 사용했습니다. 이 버전에는 [인증서 보안 사고](https://emudhra.com/en/post/certificate-security-incident)의 영향을 받은 eMudhra 루트 인증서가 번들로 포함되어 있어 빌드에서 손상된 인증서를 신뢰하게 됩니다.

Kotlin 2.5.0부터 플러그인은 영향을 받는 인증서가 더 이상 포함되지 않은 Node.js 24.22.1을 기본적으로 사용합니다. 추가 변경은 필요하지 않습니다. Kotlin 2.5.0으로 업데이트한 후 프로젝트는 새로운 기본값을 자동으로 가져옵니다.

다른 Node.js 버전이 필요한 경우 서브프로젝트 또는 전체 프로젝트에 대해 [명시적으로 설정](js-project-setup.md#change-node-js-version)할 수 있습니다.

### 새로운 Node.js 툴체인 프로비저닝 {id="new-node-js-toolchain-provisioning"}
<primary-label ref="experimental-opt-in"/>
<secondary-label ref="js"/>

Kotlin 2.5.0에서는 Kotlin Gradle 플러그인이 Node.js를 다운로드하고 설치하는 새로운 방법인 Node.js 툴체인을 도입합니다.
이 툴체인은 전체 빌드에서 공유하는 Gradle 빌드 서비스에서 실행되며 다음과 같은 특징을 갖습니다.

* Gradle 저장소를 구성하지 않고도 [Node.js 공식 웹사이트](https://nodejs.org/dist)에서 직접 Node.js 배포판을 다운로드합니다.
* 기본적으로 Kotlin 사용자 홈 디렉터리인 `~/.kotlin/toolchains/nodejs`에 배포판을 설치합니다. 각 배포판은 버전 및 플랫폼당 한 번만 다운로드됩니다. 머신의 모든 빌드(병렬로 실행되는 빌드 포함)가 동일한 배포판을 재사용합니다.
* 태스크에 Node.js 실행 파일이 필요한 경우에만 설치를 설정합니다.

이전에는 플러그인이 루트 프로젝트를 통해 Node.js를 설정했습니다. 서브프로젝트는 구성 시점에 이를 사용했으며, 플러그인이 즉석에서 추가 및 제거하는 임시(ad-hoc) Ivy 저장소를 통해 배포판이 의존성으로 해결되었습니다. 이러한 설계는 isolated projects를 망가뜨리고 중앙 집중식 저장소 선언과 충돌을 일으킵니다.

#### Node.js 툴체인 활성화 {id="enable-the-node-js-toolchain"}

Node.js 툴체인을 활성화하려면 `settings.gradle.kts` 파일에 `org.jetbrains.kotlin.ecosystem` settings 플러그인을 적용하고 툴체인 서비스를 명시적으로 등록하세요.

Node.js 툴체인 DSL은 [실험적(Experimental)](components-stability.md#stability-levels-explained)이므로 `@OptIn(ExperimentalNodeJsToolchainDsl::class)`으로 옵트인하세요.

```kotlin
import org.jetbrains.kotlin.gradle.ExperimentalNodeJsToolchainDsl

plugins {
    id("org.jetbrains.kotlin.ecosystem") version "2.5.0"
}

@OptIn(ExperimentalNodeJsToolchainDsl::class)
kotlin {
    toolchainManagement {
        nodeJs {
            toolchainService { } // 기본 다운로드 기반 서비스 활성화
        }
    }
}
```

사용자 정의 미러에서 Node.js를 다운로드하려면 `downloadBaseUrl` 프로퍼티를 구성하세요.

```kotlin
import org.jetbrains.kotlin.gradle.ExperimentalNodeJsToolchainDsl

@OptIn(ExperimentalNodeJsToolchainDsl::class)
kotlin {
    toolchainManagement {
        nodeJs {
            toolchainService {
                downloadBaseUrl = "https://my.mirror.example.com/nodejs/dist"
            }
        }
    }
}
```

예를 들어 오프라인 빌드와 같이 호스트에 이미 설치된 Node.js 인스턴스를 사용하려면 사전 설치된(pre-installed) 서비스를 선택하세요. 명시적 경로를 설정하지 않으면 플러그인은 `PATH`의 `node`를 사용합니다.

```kotlin
import org.jetbrains.kotlin.gradle.ExperimentalNodeJsToolchainDsl
import org.jetbrains.kotlin.gradle.dsl.toolchain.nodejs.PreInstalledNodeJsToolchainService

@OptIn(ExperimentalNodeJsToolchainDsl::class)
kotlin {
    toolchainManagement {
        nodeJs {
            toolchainService(PreInstalledNodeJsToolchainService::class) {
                nodeJsExecutable = "/usr/local/bin/node"
            }
        }
    }
}
```

툴체인 구성은 빌드 수준에서만 사용할 수 있으므로 서브프로젝트에서 충돌하는 툴체인 옵션을 선언할 수 없습니다. 이전에 임시 해결책으로 `repositoriesMode = PREFER_SETTINGS`를 사용하여 Ivy 저장소를 수동으로 선언했다면 이를 제거할 수 있습니다.

툴체인을 활성화하기 전까지 프로젝트는 이전의 루트 프로젝트 설정을 계속 사용합니다.
`version` 및 `download = false`와 같은 `NodeJsEnvSpec` 설정은 Kotlin/JS 및 Kotlin/Wasm 타깃에서 계속 작동합니다.

#### Node.js 버전 선택 {id="select-a-node-js-version"}

Kotlin 2.5.0은 Node.js 툴체인과 이전 루트 프로젝트 설정 모두에 대해 기본 Node.js 버전을 변경하는 `kotlin.defaultNodeJsVersion` Gradle 프로퍼티를 추가합니다.

```properties
kotlin.defaultNodeJsVersion=24.22.1
```

Node.js 툴체인은 현재 이전 메커니즘에서 여전히 지원되는 `NodeJsEnvSpec.version` 설정을 무시합니다.
향후 릴리스에서는 작업별로 Node.js 버전을 선택할 수 있도록 할 예정입니다. 예를 들어 npm 의존성 해결용 버전과 테스트 실행용 버전을 따로 지정할 수 있습니다.

자세한 내용은 [Node.js 툴체인 프로비저닝](js-project-setup.md#node-js-toolchain-provisioning)을 참조하세요.
[YouTrack](https://youtrack.jetbrains.com/issue/KT-88882)을 통해 피드백을 남겨주시면 감사하겠습니다.

### suspend 함수 인터페이스 구현에 대한 새로운 진단 {id="new-diagnostic-for-implementing-suspend-function-interfaces"}
<secondary-label ref="js"/>

Kotlin/JS에서 클래스는 suspend 함수 인터페이스를 구현할 수 있습니다.

```kotlin
class BackgroundTask : suspend () -> Unit {
    override suspend fun invoke() {
        println("Running")
    }
}
```

이러한 코드는 성공적으로 컴파일되지만 JavaScript에서는 완전히 지원되지 않습니다. 인스턴스를 suspend 함수 인터페이스로 업캐스팅하면 JavaScript는 해당 값을 일반 함수로 처리하여 런타임에 호출 시 `TypeError`가 발생합니다.

```kotlin
suspend fun execute(task: suspend () -> Unit) {
    // TypeError 발생: task is not a function
    task()
}

suspend fun main() {
    // BackgroundTask를 suspend () -> Unit으로 업캐스팅
    execute(BackgroundTask())
}
```

이러한 제한 사항을 컴파일 시점에 명확히 파악할 수 있도록 Kotlin 2.5.0에서는 suspend 함수 인터페이스를 구현하는 모든 Kotlin/JS 클래스에 대해 경고를 보고하는 진단 기능을 도입합니다.

그러나 suspend 함수 인터페이스로 캐스팅하지 않고 인스턴스를 직접 호출하는 것은 유효한 케이스이며 예상대로 작동합니다.

```kotlin
suspend fun main() {
    val task = BackgroundTask()
    task.invoke()  // 올바르게 작동
    task()         // 올바르게 작동
}
```

컴파일러가 유사한 모든 케이스에 대해 진단을 보고하므로, 사용 사례에 캐스팅이 포함되지 않는다고 확신하는 경우 경고를 억제할 수 있습니다.

```kotlin
@Suppress("IMPLEMENTING_SUSPEND_FUNCTION_INTERFACE")
class BackgroundTask : suspend () -> Unit {
    override suspend fun invoke() {
        println("Running")
    }
}
```

그렇지 않은 경우 일반 메서드가 포함된 일반 클래스나 suspend 람다를 대신 사용하세요.

[YouTrack](https://youtrack.jetbrains.com/issue/KT-64821)을 통해 피드백을 남겨주시면 감사하겠습니다.

### 새로운 TypeScript 생성 스키마 {id="new-typescript-generation-schema"}
<secondary-label ref="js"/>

Kotlin 2.5.0에서는 TypeScript 생성을 재작업했습니다. 이제 JS IR 컴파일러에서 선언을 직접 생성하는 대신 별도의 Analysis API를 사용합니다. 이 변경 사항을 통해 두 가지 새로운 기능이 도입되었습니다.

* [Kotlin typealias를 TypeScript로 내보내기](#export-kotlin-type-aliases-to-typescript)
* [KDoc 주석을 TypeScript 선언 파일로 내보내기](#export-of-kdoc-comments-to-typescript-declaration-files)

새로운 TypeScript 스키마는 기본적으로 활성화되어 있습니다. 문제가 발생하는 경우 `gradle.properties` 파일에 다음을 추가하여 비활성화할 수 있습니다.

```properties
kotlin.js.generateRichTypeScriptDeclarations=false
```

새로운 TypeScript 생성 스키마를 비활성화하면 KDoc 및 typealias 내보내기를 사용할 수 없습니다.

#### Kotlin typealias를 TypeScript로 내보내기 {id="export-kotlin-type-aliases-to-typescript"}
<primary-label ref="experimental-general"/>
<secondary-label ref="js"/>

가리키는 타입이 내보내기 가능한 한, 이제 [타입 별칭(type alias)](type-aliases.md)에 [`@JsExport`](js-to-kotlin-interop.md#jsexport-annotation) 애너테이션을 지정할 수 있습니다. 컴파일러가 일치하는 TypeScript 타입 별칭을 생성하므로 긴 기본 타입을 반복하는 대신 Kotlin과 TypeScript에서 동일한 짧은 이름을 사용할 수 있습니다.

```kotlin
// Kotlin
@JsExport
class Product(val id: String, val title: String)

@JsExport
typealias Catalog = Array<Product>

@JsExport
fun firstProduct(catalog: Catalog): Product = catalog.first()
```

생성된 선언 파일은 `Catalog` 이름을 유지합니다.

```typescript
// TypeScript
declare type Catalog = Array<Product>;
declare function firstProduct(catalog: Catalog): Product;
```

자세한 내용은 [`@JsExport` 애너테이션](js-to-kotlin-interop.md#jsexport-annotation)을 참조하세요.

#### KDoc 주석을 TypeScript 선언 파일로 내보내기 {id="export-of-kdoc-comments-to-typescript-declaration-files"}
<primary-label ref="experimental-opt-in"/>
<secondary-label ref="js"/>

Kotlin 2.5.0에서는 내보낸 Kotlin 선언의 [KDoc](kotlin-doc.md) 주석을 생성된 `.d.ts` 선언 파일로 복사하는 옵션을 도입합니다.

이전에는 선언 파일을 생성하는 동안 모든 문서 주석이 손실되어 내보낸 API에 TypeScript에서의 설명이 제공되지 않았습니다. 새 옵션을 활성화하면 TypeScript 라이브러리 사용자는 IDE에서 Kotlin 사용자와 동일한 설명, 매개변수 설명 및 예시를 볼 수 있습니다.

옵트인하려면 `build.gradle.kts` 파일에 `-Xexport-kdoc` 컴파일러 옵션을 추가하세요.

```kotlin
kotlin {
    js {
        compilations.all {
            compileTaskProvider.configure {
                compilerOptions {
                    freeCompilerArgs.add("-Xexport-kdoc")
                }
            }
        }
    }
}
```

예를 들어, 다음과 같이 문서화된 Kotlin 선언을 고려해 보세요.

```kotlin
// Kotlin
/**
* Calculates the total price of the given products.
*
* @param products The products to sum up.
* @return The total price in cents.
*/
@JsExport
fun totalPrice(products: Array<Product>): Int = products.sumOf { it.price }
```

`.d.ts` 선언 파일을 생성할 때 이제 문서가 보존됩니다.

```typescript
// TypeScript
/**
* Calculates the total price of the given products.
*
* @param products The products to sum up.
* @return The total price in cents.
*/
declare function totalPrice(products: Array<Product>): number;
```

[YouTrack](https://youtrack.jetbrains.com/issue/KT-56493)을 통해 피드백을 남겨주시면 감사하겠습니다.

### 확실한 널 불가 타입으로의 캐스트 지원 {id="support-for-casts-to-definitely-non-nullable-types"}
<secondary-label ref="js"/>

Kotlin 2.5.0은 이제 Kotlin/JS에서 `T & Any`와 같은 [확실한 널 불가 타입(definitely non-nullable types)](generics.md#definitely-non-nullable-types)으로의 캐스트를 지원하여 Kotlin/JVM 및 Kotlin/Native와 동작을 일치시킵니다.

이전에는 Kotlin/JS에서 `null`을 null 불가 타입으로 캐스팅할 때 `ClassCastException`을 던졌기 때문에 공통 코드가 JS에서 다르게 동작할 수 있었습니다. 이제 `null` 값의 캐스팅 실패 시 `NullPointerException`이 발생합니다.

```kotlin
fun <T> castToNonNull(value: T) = value as (T & Any)

fun main() {
    // NullPointerException 발생
    castToNonNull<String?>(null)
}
```

새로운 동작은 기본적으로 활성화되어 있습니다. 이는 브레이킹 체인지이므로 이러한 캐스트에 대해 `ClassCastException`을 잡는 코드를 업데이트하세요.

### 타입을 TypeScript `unknown`으로 내보내기 {id="export-types-as-typescript-unknown"}
<primary-label ref="experimental-opt-in"/>
<secondary-label ref="js"/>

Kotlin 2.5.0에서는 컴파일러가 `dynamic`, `Any` 및 암시적으로 내보낸 타입에 대해 `.d.ts` 선언 파일에 TypeScript [`unknown`](https://www.typescriptlang.org/docs/handbook/release-notes/typescript-3-0.html#new-unknown-top-type) 타입을 생성할 수 있도록 하여 타입 안정성을 향상시킵니다.

이전에는 이러한 선언이 TypeScript 측에서 `any`로 표시되어 타입 검사를 비활성화하고 안전하지 않은 사용을 숨겼습니다. `unknown` 타입을 사용하면 TypeScript에서 사용 전에 값을 좁히도록(narrow) 요구하므로 런타임이 아닌 컴파일 시점에 오류가 드러납니다.

옵트인하려면 `build.gradle.kts` 파일에 `-Xdts-use-unknown-instead-any` 컴파일러 옵션을 추가하세요.

```kotlin
kotlin {
    js {
        compilerOptions {
            freeCompilerArgs.add("-Xdts-use-unknown-instead-any")
        }
    }
}
```

예를 들어, `@JsExport`로 주석이 달린 다음 Kotlin 선언을 살펴보겠습니다.

```kotlin
// Kotlin
@JsExport
fun parseConfig(raw: dynamic): Any = raw
```

이제 다음과 같은 TypeScript 선언이 생성됩니다.

```typescript
// TypeScript
declare function parseConfig(raw: unknown): NonNullable<unknown>;
```

이 변경 사항은 생성된 선언에 영향을 미치므로 라이브러리 사용자가 명시적인 타입 검사를 추가해야 할 수 있습니다.

[YouTrack](https://youtrack.jetbrains.com/issue/KT-49791)을 통해 피드백을 남겨주시면 감사하겠습니다.

### 정수 0으로 나누기 검사 {id="check-for-integer-division-by-zero"}
<primary-label ref="experimental-general"/>
<secondary-label ref="js"/>

Kotlin 2.5.0에서는 정수를 0으로 나누는 것에 대한 새로운 검사를 도입하여 해당 작업 시 `ArithmeticException` 오류를 발생시킵니다. 이를 통해 Kotlin/JVM 및 Kotlin/Native 컴파일러가 이러한 케이스를 처리하는 방식과 동작이 일치하게 됩니다.

이전에는 JavaScript가 `1 / 0`을 `Infinity`로 평가하고 컴파일러가 비트 연산을 사용하여 결과를 잘라냈기 때문에 Kotlin/JS가 0으로 나눌 때 조용히 `0`을 반환했습니다. 그 결과 공통 코드가 JS에서 다른 결과를 낼 수 있었고 오류가 드러나지 않았습니다.

새로운 검사는 [실험적(Experimental)](components-stability.md#stability-levels-explained)입니다. 옵트인하려면 `build.gradle.kts` 파일에 `-Xinteger-division-check` 컴파일러 옵션을 추가하세요.

```kotlin
kotlin {
    js {
        compilerOptions {
            freeCompilerArgs.add("-Xinteger-division-check")
        }
    }
}
```

이 검사는 모든 정수 나눗셈에 비교 연산을 추가하므로 약간의 런타임 오버헤드가 발생합니다.

[YouTrack](https://youtrack.jetbrains.com/issue/KT-17719)을 통해 피드백을 남겨주시면 감사하겠습니다.

## Gradle {id="gradle"}

Kotlin 2.5.0은 Gradle 8.14부터 9.8.1까지 완벽하게 호환됩니다. 최신 Gradle 릴리스까지의 Gradle 버전도 사용할 수 있습니다. 다만 그렇게 할 경우 지원 중단 경고가 발생할 수 있으며 일부 새로운 Gradle 기능이 작동하지 않을 수 있습니다.

### 최소 지원 AGP 버전 8.8.2로 상향 {id="minimum-supported-agp-version-bumped-to-8-8-2"}
<secondary-label ref="gradle"/>

Kotlin 2.5.0부터 지원되는 최소 Android Gradle 플러그인 버전은 8.8.2입니다.

### 새로운 Kotlin settings 플러그인 {id="new-kotlin-settings-plugin"}
<secondary-label ref="gradle"/>

Kotlin 2.5.0에서는 Gradle용 새로운 Kotlin settings 플러그인을 도입합니다. 이 플러그인은 상위 Gradle 프로젝트와 서브프로젝트 전반에 걸친 공통 설정 구성을 단순화합니다.

초기 버전은 실험적인 [Node.js 툴체인 서비스](#new-node-js-toolchain-provisioning)만 지원합니다. 향후 Kotlin 릴리스에서 더 많은 기능에 대한 지원이 추가될 예정입니다.

Kotlin settings 플러그인을 사용하려면 `settings.gradle(.kts)` 파일에 다음을 추가하세요.

<tabs group="build-script">
<tab title="Kotlin" group-key="kotlin">

```kotlin
plugins {
    id("org.jetbrains.kotlin.ecosystem") version "2.5.0"
}
```

</tab>
<tab title="Groovy" group-key="groovy">

```groovy
plugins {
    id('org.jetbrains.kotlin.ecosystem') version '2.5.0'
}
```

</tab>
</tabs>

### 미사용 반환값 검사기를 위한 새로운 DSL 프로퍼티 {id="new-dsl-properties-for-the-unused-return-value-checker"}
<primary-label ref="experimental-opt-in"/>
<secondary-label ref="gradle"/>

Kotlin 2.5.0에서는 [미사용 반환값 검사기(unused return value checker)](unused-return-value-checker.md)를 구성하기 위한 `returnValueCheckerMode` 및 `returnValueCheckerModeForTests` Gradle DSL 프로퍼티를 도입합니다.

`returnValueCheckerMode` 프로퍼티는 메인 소스 세트에 대해 검사기가 사용하는 모드를 제어합니다. `returnValueCheckerModeForTests`를 사용하여 메인이 아닌 소스 세트에 대해 검사기를 별도로 구성할 수 있습니다. 예를 들어 대규모 프로젝트에 검사기를 도입하는 동안 테스트에 대해서는 검사기를 비활성화할 수 있습니다.

`returnValueCheckerModeForTests` 프로퍼티를 설정하지 않으면 `returnValueCheckerMode` 프로퍼티의 값을 사용합니다.

검사기가 사용하는 모드를 변경하려면 `build.gradle.kts` 파일에 다음을 추가하세요.

```kotlin
import org.jetbrains.kotlin.gradle.ExperimentalKotlinGradlePluginApi
import org.jetbrains.kotlin.gradle.dsl.ReturnValueCheckerMode

@OptIn(ExperimentalKotlinGradlePluginApi::class)
kotlin {
    // 메인 소스 세트에 Full 모드 사용
    returnValueCheckerMode = ReturnValueCheckerMode.Full

    // 메인이 아닌 소스 세트에 대해 검사기 비활성화
    returnValueCheckerModeForTests = ReturnValueCheckerMode.Disabled
}
```

## Build tools API {id="build-tools-api"}

Kotlin 2.5.0에서는 Kotlin Gradle 플러그인이 Kotlin/JS, Kotlin/Wasm 및 Kotlin 메타데이터 타깃에 대해 기본적으로 BTA(Build Tools API)를 사용합니다. 또한 BTA는 전체 빌드 세션 동안 컴파일러 캐시를 유지합니다.

### Kotlin/JS, Kotlin/Wasm, Kotlin 메타데이터 기본 활성화 {id="kotlin-js-kotlin-wasm-kotlin-metadata-enabled-by-default"}

Kotlin 2.4.20에서는 BTA를 [Kotlin/JS, Kotlin/Wasm 및 Kotlin 메타데이터에서 사용](whatsnew2420.md#support-for-kotlin-js-kotlin-wasm-and-kotlin-metadata)할 수 있게 되었습니다.

Kotlin 2.5.0에서는 이제 Kotlin Gradle 플러그인의 Kotlin/JS, Kotlin/Wasm 및 Kotlin 메타데이터 타깃이 기본적으로 BTA를 사용합니다.

이 변경 사항으로 인해 문제가 발생하는 경우 다음 Gradle 프로퍼티를 사용하여 각 타깃을 비활성화할 수 있습니다.

```properties
kotlin.wasm.runViaBuildToolsApi=false
kotlin.js.runViaBuildToolsApi=false
kotlin.metadata.runViaBuildToolsApi=false
```

### 전체 빌드 세션 동안 컴파일러 캐시 유지 {id="compiler-caches-persist-for-the-entire-build-session"}

Kotlin 2.5.0부터 BTA와 이에 따른 Kotlin Gradle 플러그인은 전체 빌드 세션 동안 컴파일러 캐시를 유지합니다. 이전에는 세션 내의 각 빌드 작업 후에 이를 지웠습니다.

이 변경 사항은 컴파일 속도를 높일 수 있지만 빌드 세션 동안 메모리 사용량을 약간 증가시킵니다. Ktor 프로젝트에 대한 자체 벤치마크에서 이 변경으로 컴파일 속도가 5~10% 빨라졌습니다(이전 평균 22초 대비 20초). Kotlin/Native는 Kotlin 데몬을 사용하지 않으므로 벤치마크에서는 Kotlin/Native 작업을 제외한 모든 `compile*` 작업을 실행했습니다.

이로 인해 프로젝트에서 메모리 부족 현상이 발생하는 경우 [Kotlin 데몬의 힙 크기를 늘리세요](kotlin-daemon.md#memory-management).

문제가 발생하면 [YouTrack](https://kotl.in/issue)에 보고해 주세요.

## Kotlin 컴파일러 {id="kotlin-compiler"}

Kotlin 2.5.0에서는 `klib` 컴파일 중 함수 인라이닝(function inlining)이 더욱 개선되었으며, 타입 추론 성능이 향상되었습니다.

### klib 컴파일 중 일관된 모듈 간 함수 인라이닝 {id="consistent-cross-module-function-inlining-during-klib-compilation"}
<secondary-label ref="compiler"/>

Kotlin 2.4.0에서는 `klib` 컴파일 시 [Kotlin/Native, Kotlin/JS 및 Kotlin/Wasm 전반에서 일관된 모듈 내 함수 인라이닝](whatsnew24.md#consistent-intra-module-function-inlining-during-klib-compilation)이 활성화되었습니다. 다양한 Kotlin 플랫폼 간에 일관된 함수 인라이닝이 적용되면 호환성 보장을 유지하기가 더 쉬워집니다.

또한 Kotlin 2.4.0에는 `klib` 컴파일 중 **모듈 간(cross-module)** 인라이닝 지원이 도입되어, 프로젝트의 모든 인라인 함수가 일관되게 인라이닝되도록 보장했습니다. Kotlin 2.5.0에서는 이 모듈 간 인라이닝이 기본적으로 활성화됩니다.

이 기능에서 예상치 못한 문제가 발생하는 경우, 다음 커맨드라인 컴파일러 옵션을 사용하여 비활성화할 수 있습니다.

```bash
-Xklib-ir-inliner=disabled
```

피드백이 있거나 문제를 발견하시면 [YouTrack](https://kotl.in/issue)에 제보해 주세요.

### Gradle 및 Maven 프로젝트를 위한 컴파일러 참조 인덱스 {id="compiler-reference-index-for-gradle-and-maven-projects"}
<secondary-label ref="compiler"/>

Kotlin 2.5.0부터 Kotlin Gradle 및 Maven 플러그인은 컴파일러 참조 인덱스(Compiler Reference Index, CRI)를 기본적으로 생성합니다. 이 인덱스는 대규모 저장소에서 IntelliJ IDEA의 검색 기능을 더욱 효율적으로 만들어 가장 느린 검색들의 소요 시간을 단축합니다.

이전에는 선언의 사용처를 찾기 위해 IntelliJ IDEA가 해당 선언의 이름이 포함된 프로젝트 내의 모든 파일을 분석했습니다. 여기에는 이름만 같고 관련이 없는 선언을 참조하는 파일도 검색 대상에 포함되었습니다. 이제 Kotlin 컴파일러는 빌드 중에 어떤 파일이 어떤 선언을 참조하는지 기록하고 이 데이터를 CRI로 저장합니다. IntelliJ IDEA는 이 인덱스를 사용하여 사용처가 포함될 수 없는 파일을 검색에서 제외합니다. 이는 검색 결과에는 영향을 주지 않으면서 검색 속도를 크게 향상시킬 수 있습니다. 벤치마크에 따르면 프로젝트 크기에 따라 검색 시간이 최대 78.7%까지 감소할 수 있습니다.

Kotlin은 Kotlin/JVM 컴파일에 대해서만 CRI 생성을 지원합니다. CI에서 실행되는 빌드를 제외하고 기본적으로 활성화됩니다. 따라서 멀티플랫폼 프로젝트에서 CRI 적용 범위는 JVM 타깃으로 제한됩니다. Maven 프로젝트의 경우 CRI 생성을 위해 [증분 컴파일(incremental compilation)](maven-kotlin-compiler.md#enable-incremental-compilation)도 필요합니다.

CRI 생성을 명시적으로 활성화하거나 비활성화하려면 `kotlin.compiler.generateCompilerRefIndex` Gradle 프로퍼티를 `true` 또는 `false`로 설정하세요.

### 타입 추론 성능 개선 {id="improved-type-inference-performance"}
<primary-label ref="experimental-general"/>
<secondary-label ref="compiler"/>

Kotlin 2.5.0은 타입 추론 중에 생성되는 제약 조건(constraints)의 수를 줄여 컴파일러 성능을 향상시킵니다. 이전에는 복잡한 제네릭 코드가 과도한 제약 조건을 생성하여 컴파일이나 IDE 분석이 멈추는 현상이 발생할 수 있었습니다. 이번 변경 사항은 특정 엣지 케이스, 특히 빌더 추론(builder inference)이나 특이한 바운드를 가진 복잡한 플랫폼 타입이 포함된 경우의 타입 추론에 영향을 줄 수 있습니다. 그 결과, 컴파일러가 다른 타입을 추론하거나, 다른 오버로드를 선택하거나, 다른 진단 결과를 보고할 수 있습니다. 이러한 차이는 이번 성능 개선 과정에서 예상된 동작입니다.

이 기능은 기본적으로 활성화되어 있습니다. 이전의 타입 추론 동작으로 되돌리려면 `-XXLanguage:-EliminateSecondKindIncorporation` 컴파일러 옵션을 사용하세요.

피드백은 [YouTrack](https://youtrack.jetbrains.com/issue/KT-85879)을 통해 공유해 주시면 감사하겠습니다.

## Kotlin 컴파일러 플러그인 {id="kotlin-compiler-plugins"}

Kotlin 2.5.0은 Lombok 컴파일러 플러그인의 Kotlin 클래스 지원을 개선하고, kapt 플러그인에 실험적인 직접 Java 스텁(direct Java stub) 생성 체계를 도입합니다.

### Lombok: Kotlin 클래스 지원 개선 {id="lombok-improved-support-for-kotlin-classes"}

Kotlin 2.5.0은 Kotlin 클래스에 대한 Lombok 컴파일러 플러그인 지원을 확장하여 플러그인의 안정성 단계를 [베타(Beta)](components-stability.md#stability-levels-explained) 수준으로 끌어올렸습니다.

* **단일 Kotlin 클래스에 다중 어노테이션 적용**: 이제 동일한 Kotlin 클래스에 여러 Lombok 어노테이션을 함께 적용할 수 있습니다. 여러 어노테이션이 컴패니언 객체(companion object)에 선언을 생성하는 경우, 플러그인이 이를 단일 컴패니언 객체로 병합합니다.
* **Kotlin 클래스에 대한 접근 수준 강제**: `AccessLevel.PROTECTED`(예: `@Log` 또는 `@NoArgsConstructor`에서 사용)가 이제 Kotlin의 `protected` 가시성에 매핑되어, 생성된 선언이 어노테이션이 적용된 클래스 및 그 서브클래스 내에서만 접근 가능하도록 유지됩니다. Kotlin에는 패키지 프라이빗(package-private) 가시성이 없으므로, `AccessLevel.MODULE` 또는 `AccessLevel.PACKAGE`를 사용하면 컴파일러 오류가 보고됩니다.
* **Java와 호환되는 `@EqualsAndHashCode` 시맨틱**:
  * **`canEqual()`을 통한 계층 간 대칭적 동등성 비교**: open, abstract, sealed 클래스 및 Any 이외의 상위 타입을 가진 클래스에 대해 플러그인은 `equals()` 및 `hashCode()`와 함께 `canEqual()` 함수를 생성하여 서브클래스 전반에서 동등성 검사가 대칭적으로 유지되도록 합니다.
  * **명확한 null 해싱**: 생성된 `hashCode()` 함수는 null 프로퍼티에 전용 상수를 할당하여, 0이나 빈 문자열과 같은 제로 해시(zero-hash) 값과의 해시 충돌을 방지합니다.
* **`lombok.fieldDefaults.defaultPrivate` 지원**: `lombok.config` 설정 파일에서 `lombok.fieldDefaults.defaultPrivate` 옵션을 `true`로 설정하면, 플러그인이 명시적인 가시성 한정자가 없는 Java 필드를 private으로 취급하므로 Kotlin 코드는 생성된 getter 및 setter를 통해 해당 필드에 접근합니다.

```kotlin
import lombok.AccessLevel
import lombok.EqualsAndHashCode
import lombok.NoArgsConstructor
import lombok.extern.slf4j.Slf4j

@Slf4j(access = AccessLevel.PROTECTED)
@NoArgsConstructor(staticName = "empty", force = true)
@EqualsAndHashCode
open class Message(val id: Int?, val text: String) {
    fun logCreation() {
        log.info("Message $id: $text")
    }
}
```

이러한 업데이트는 Kotlin 클래스에 직접 Lombok 어노테이션을 적용할 수 있도록 지원했던 Kotlin 2.4.20의 변경 사항을 기반으로 합니다. 지원되는 어노테이션은 다음과 같습니다.

* `@NoArgsConstructor`
* `@ToString`
* `@EqualsAndHashCode`
* `lombok.extern` 패키지의 로거 어노테이션(`@Slf4j`, `@Log`, `@CommonsLog`, `@Flogger`, `@JBossLog`, `@Log4j`, `@Log4j2`, `@XSlf4j`)

자세한 내용과 설정 옵션은 [Lombok 플러그인 문서](lombok.md)를 참조하세요.

### kapt: Java 스텁 생성을 위한 새로운 방식 {id="kapt-new-scheme-for-generating-java-stubs"}
<primary-label ref="experimental-opt-in"/>
<secondary-label ref="compiler"/>

Java 스텁을 생성하기 위해 [kapt](kapt.md) 컴파일러 플러그인은 현재 중간 표현(IR)으로 JCTree API를 사용합니다. 이 API는 이전 버전과의 호환성을 보장하지 않으며, 특히 타입과 관련하여 올바른 스텁을 생성하기 어렵게 만듭니다.

Kotlin 2.5.0에서는 Java 소스를 직접 작성하는 새로운 스텁 생성 방식을 도입합니다. 이 새로운 직접 생성 방식을 사용해 보려면 `stubGenerationScheme` 옵션을 설정하세요.

<tabs group="build-script">
<tab title="Gradle" group-key="kotlin">

```kotlin
import org.jetbrains.kotlin.gradle.dsl.KaptStubGenerationScheme

kapt {
    stubGenerationScheme = KaptStubGenerationScheme.DIRECT
}
```

</tab>
<tab title="Maven" group-key="maven">

```xml
<configuration>
    <stubGenerationScheme>direct</stubGenerationScheme>
</configuration>
```

</tab>
<tab title="CLI" group-key="command-line">

```bash
-Kapt-stub-generation-scheme=direct
```

</tab>
</tabs>

이 새로운 옵션은 [실험적(Experimental)](components-stability.md#stability-levels-explained) 기능이며, 기존 JCTree 방식이 기본값으로 유지됩니다. 향후 릴리스에서는 `direct` 방식을 기본으로 변경하고 `JCTree` 의존성을 점진적으로 지원 중단(deprecate)할 계획입니다.

피드백은 이슈 트래커인 [YouTrack](https://kotl.in/issue)을 통해 남겨주세요.

## 호환성을 깨뜨리는 변경 사항 및 지원 중단 {id="breaking-changes-and-deprecations"}

이 섹션에서는 중요한 주요 변경 사항 및 지원 중단(deprecation)에 대해 설명합니다. 전체 목록은 [호환성 가이드](compatibility-guide-25.md)를 참조하세요.

* Kotlin 컴파일러를 실행하는 데 필요한 최소 JDK 버전을 JDK 8에서 JDK 17로 상향 조정하기 위한 다음 단계로, Kotlin 2.5.0에서는 컴파일 오류가 도입됩니다. 개발 속도를 높이고 더 최신 Java 버전을 요구하는 새로운 라이브러리를 컴파일러에서 사용할 수 있도록 최소 요구 JDK 버전을 상향하고 있습니다. JDK 17은 장기 지원(LTS) 대상이며 Gradle 및 Maven의 최신 버전과의 호환성을 유지하는 데 도움이 됩니다. `-Xallow-pre-17-runtime-jdk` 컴파일러 옵션을 사용하여 이 오류를 우회할 수 있습니다. 이 옵션은 JDK 17이 필수가 되는 Kotlin 2.5.20에서 제거될 예정입니다.

  프로젝트 업그레이드 중 문제가 발생하는 경우 [YouTrack](https://kotl.in/issue)에 의견을 공유하거나 Kotlin Slack에서 개발자에게 직접 문의하세요. [#compiler](https://kotlinlang.slack.com/archives/C7L3JB43G) 채널에 참여하려면 [초대를 요청](https://surveys.jetbrains.com/s3/kotlin-slack-sign-up?_gl=1*ju6cbn*_ga*MTA3MTk5NDkzMC4xNjQ2MDY3MDU4*_ga_9J976DJZ68*MTY1ODMzNzA3OS4xMDAuMS4xNjU4MzQwODEwLjYw)하세요.
* Kotlin 2.5.0부터 [GitHub Releases](https://github.com/jetbrains/kotlin/releases) 및 [Maven Central](https://repo.maven.apache.org/maven2/org/jetbrains/kotlin/kotlin-native-prebuilt/)의 Kotlin/Native 사전 빌드 아카이브는 `kotlin-native-prebuilt-<version>-<platform>`이라는 동일한 명명 규칙을 따릅니다. Kotlin 2.6.0부터 Kotlin/Native는 이 명명 규칙만 독점적으로 사용합니다. GitHub에서 이러한 아티팩트를 직접 다운로드하는 스크립트가 있다면 새 아카이브 이름을 사용하도록 업데이트하세요.
* Kotlin 2.5.0부터 컴파일러는 [`-language-version=2.0` 또는 `-language-version=2.1`을 더 이상 지원하지 않습니다](compatibility-guide-25.md#drop-support-for-language-version-2-0).
* Kotlin 2.5.0부터 Android Gradle 플러그인(AGP)과의 직접 연동 지원이 무조건적으로 지원 중단됩니다. AGP 8.x를 포함하여 어떤 AGP 버전을 사용하든 지원 중단 경고가 표시됩니다.
  * `kotlin-android` 플러그인을 사용하는 경우 AGP 9.0 이상으로 업데이트하고 대신 [내장된 Kotlin 지원(built-in Kotlin support)](https://developer.android.com/build/migrate-to-built-in-kotlin)을 사용하세요.
  * Kotlin Multiplatform 프로젝트에서 `com.android.application` 및 `com.android.library` 플러그인과 함께 `androidTarget` 블록을 사용하는 경우 AGP 9.0 이상으로 업데이트하세요. 라이브러리 모듈의 경우 [Google의 Android 타깃용 플러그인](https://kotlinlang.org/docs/multiplatform/multiplatform-compatibility-guide.html#migrate-to-google-s-plugin-for-android-targets)으로 마이그레이션하고 `androidTarget` 블록의 이름을 `android`로 변경하세요.
* Kotlin 2.5.0에서 컴파일러는 Kotlin/Wasm의 외부 인터페이스(external interface)에 있는 컴패니언 객체에 대해 별도의 `COMPANION_OBJECT_IN_EXTERNAL_INTERFACE` 오류를 보고합니다. 컴패니언 객체에 대해 `NESTED_CLASS_IN_EXTERNAL_INTERFACE` 억제(suppression)를 사용하고 있었다면, 이를 `COMPANION_OBJECT_IN_EXTERNAL_INTERFACE`로 변경하세요. 이러한 컴패니언 객체를 참조하면 빈 JavaScript 객체가 생성됩니다. 이 동작을 유지하려면 인터페이스에 `@JsName("Object")` 어노테이션을 추가하세요.
* `watchosArm32` Kotlin/Native 타깃의 지원 중단 수준이 오류(error)로 상향되었습니다.
* 지원 중단된 `macosX64`, `tvosX64`, `watchosX64` 타깃을 처리할 때 컴파일러가 이제 오류를 발생시킵니다.
* Kotlin 2.5.0부터 Kotlin/Native 컴파일러는 Intel 칩(x86_64) 기반 macOS를 호스트로 지원하지 않습니다. Apple 타깃용으로 빌드하려면 Apple 실리콘(ARM64) 기반 macOS 호스트를 사용하거나 이전 Kotlin 버전을 유지해야 합니다.
* Kotlin 2.5.0부터 Android NDK 타깃인 `androidNativeArm32`, `androidNativeArm64`, `androidNativeX86`, `androidNativeX64`가 [지원 중단](compatibility-guide-25.md#deprecate-android-ndk-targets)되었습니다. 이 타깃들은 한동안 적극적으로 개발되지 않았으며 사용자 층이 적습니다. Kotlin 2.5.0부터 2.6.0 릴리스 주기에 걸쳐 모든 Android NDK 타깃을 점진적으로 지원 중단하고 최종적으로 지원을 제거할 계획입니다.
* Kotlin 2.5.0부터 컴파일러는 1.6.0 이전 버전의 컴파일러(ABI 버전 1.5.0 이하)에서 생성된 `klib` 아티팩트를 더 이상 지원하지 않습니다. 프로젝트가 이러한 아티팩트에 의존하고 있다면 라이브러리를 업데이트하거나 지원되는 컴파일러 버전으로 다시 컴파일하세요.

  이 변경 사항은 호환성 보장 정책에 영향을 미치지 않습니다. klib 기반 컴파일러(Kotlin/Native, Kotlin/JS, Kotlin/Wasm)는 컴파일러 버전 1.9.20 이상에 대해 [`klib` 아티팩트의 하위 호환성](kotlin-evolution-principles.md#kotlin-klib-binaries)을 여전히 보장합니다.

## 보안 취약점 수정 {id="security-vulnerability-fixes"}

> Kotlin 및 관련 생태계 전반의 보안 수정 사항을 한곳에서 확인하려면 새로운 [Kotlin 보안 뉴스레터(Kotlin Security Newsletter)](https://kotlinlang.org/security-newsletter/)를 구독하세요.
> 자세한 내용은 [블로그 게시물](https://blog.jetbrains.com/kotlin/2026/11/introducing-the-kotlin-security-newsletter/)을 참조하세요.
>
{style="note"}

Kotlin 2.5.0 기준:

* 4건의 보안 문제가 수정되었습니다. 자세한 내용은 [보안 공지(Security Bulletin)](https://www.jetbrains.com/privacy-security/issues-fixed/?product=Kotlin)를 참조하세요. 보안 공지는 통상 릴리스 일자로부터 며칠 후에 게시됩니다.
* 알려진 취약점을 해결하기 위해 7개의 서드파티 의존성을 업데이트했습니다. 자세한 내용은 [GitHub 릴리스](https://github.com/JetBrains/kotlin/releases/tag/v2.5.0)를 참조하세요.

## 문서 업데이트 {id="documentation-updates"}

Kotlin 생태계 문서에 다음과 같은 변경 사항이 있었습니다.

* [Kotlin 툴체인을 사용하여 Kotlin Multiplatform 애플리케이션 생성 및 배포하기](https://kotlinlang.org/docs/multiplatform/kotlin-toolchain.html) – 새로운 튜토리얼을 통해 멀티플랫폼 앱을 빌드하고 배포하는 방법을 알아보세요.
* [Jetpack Compose 앱을 Kotlin Multiplatform으로 마이그레이션하기](https://kotlinlang.org/docs/multiplatform/migrate-from-android.html) – 업데이트된 튜토리얼을 통해 AGP 9.1.1 환경에서 Android 앱을 마이그레이션하는 방법을 확인하세요.
* Compose Multiplatform 업데이트:
  * [PDF 파일 표시하기](https://kotlinlang.org/docs/multiplatform/compose-pdf.html) – Compose Multiplatform 앱에서 PDF 문서를 렌더링하는 방법을 알아봅니다.
  * [콘텐츠 공유하기](https://kotlinlang.org/docs/multiplatform/compose-share-feature.html) – 각 플랫폼의 네이티브 공유 기능을 사용하여 앱에서 콘텐츠를 공유하는 방법을 알아봅니다.
  * [WebGL 상호 운용성](https://kotlinlang.org/docs/multiplatform/compose-webgl-interop.html) – 웹용 Compose Multiplatform과 WebGL 콘텐츠를 결합하는 방법을 살펴봅니다.
  * [AppCDS 및 AOT를 통한 시작 시간 단축](https://kotlinlang.org/docs/multiplatform/compose-native-distribution.html#improving-startup-time-with-appcds-and-aot) – AppCDS와 AOT(ahead-of-time) 컴파일을 활용하여 데스크톱 앱의 시작 속도를 높여보세요.
  * 콘텐츠에 맞게 Compose 뷰 크기 조정하기 – Compose 뷰를 [SwiftUI](https://kotlinlang.org/docs/multiplatform/compose-swiftui-integration.html#size-compose-views-to-fit-their-content) 또는 [UIKit](https://kotlinlang.org/docs/multiplatform/compose-uikit-integration.html#size-compose-views-to-fit-their-content)에 임베드할 때 자동으로 크기를 맞추는 방법을 알아봅니다.
  * [탭 탐색 및 키보드 포커스](https://kotlinlang.org/docs/multiplatform/compose-desktop-tabbing.html) – 데스크톱용 Compose Multiplatform에서 키보드 포커스와 탭 탐색을 관리하는 방법을 알아봅니다.
  * [이미지 및 인앱 아이콘](https://kotlinlang.org/docs/multiplatform/compose-desktop-images.html) – 데스크톱용 Compose Multiplatform에서 이미지와 아이콘을 다루는 방법을 알아봅니다.
* [Kotlin 백엔드 개발 FAQ](jvm-backend-faq.md) – Maven을 사용한 Kotlin 백엔드 애플리케이션의 빌드, 테스트 및 배포에 관한 자주 묻는 질문의 답변을 확인하세요.
* [`kotlin-jpa`](kotlin-jpa-plugin.md) 및 [`kotlin-spring`](kotlin-spring-plugin.md) 컴파일러 플러그인 – JPA 및 Spring용 Kotlin 프로젝트를 구성하는 방법을 알아봅니다.
* [Kotlin에서 Java 호출하기](java-interop.md) – 업데이트된 가이드를 통해 Kotlin에서 Java 코드를 호출하는 방법을 확인하세요.
* [AI와 함께하는 Kotlin](kotlin-with-ai.md) – Kotlin으로 AI 기반 애플리케이션을 빌드하는 방법과 Kotlin 개발에 AI를 활용하는 방법을 알아봅니다.
* [Kotlin 개발을 위한 AI 도구](ai-for-development.md) – 대화형 개발, AI 에이전트 및 JetBrains Air를 비롯한 대규모 에이전트 오케스트레이션을 위한 AI 도구를 살펴보세요.
* [Kotlin AI skills](kotlin-ai-skills.md) – 재사용 가능한 지침을 사용하여 AI 에이전트가 Kotlin 관련 작업을 보다 안정적으로 수행할 수 있도록 지원하세요.
* [Swift 내보내기(Swift export)를 통한 Swift 상호 운용성](native-swift-export.md) – 최신 Swift export 기능을 살펴보고 Swift에서 관용적인 방식으로 Kotlin 코드를 호출하는 방법을 배웁니다.
* [Kotlin/JS 프로젝트 설정](js-project-setup.md) 및 [Kotlin/JS에서 테스트 실행](js-running-tests.md) – 브라우저를 구성하고 브라우저 테스트를 위한 새로운 DSL을 사용하는 방법을 확인하세요.
* [Kotlin/JS 컴파일러 기능](js-ir-compiler.md) – Kotlin/JS 컴파일러가 성능, 크기 및 개발 속도를 고려하여 코드를 최적화하는 방식을 알아봅니다.
* [리플렉션](reflection.md) – 런타임에 프로그램 구조를 검사하여 프로퍼티를 읽고, 함수를 호출하고, 인스턴스를 생성하는 방법을 알아봅니다.
* [Enum 클래스](enum-classes.md) – Kotlin 열거형(enum) 클래스를 언제 어떻게 사용하는지 알아봅니다.
* [비동기 제어 흐름과 중단 함수](async-programming.md) – 비동기 제어 흐름에 대한 다양한 접근 방식을 살펴보고, 중단(suspending) 함수를 통해 이를 순차적인 스타일로 표현하는 방법을 알아봅니다.
* [코루틴과 플로우 – 튜토리얼](coroutines-and-flows-tutorial.md) – 아티클 로딩 애플리케이션을 직접 만들어 보며 Kotlin 코루틴과 플로우의 기초를 배웁니다.
* [KSP가 Kotlin 코드를 모델링하는 방식](ksp-kotlin-model.md) – KSP가 소스 코드를 프로세서가 탐색할 수 있는 심볼 계층 구조로 표현하는 방식을 살펴봅니다.
* 직렬화 포맷 – [커스텀 직렬화 포맷 생성](https://kotlinlang.org/docs/serialization-custom-formats.html) 방법과 [CBOR](https://kotlinlang.org/docs/serialization-cbor.html) 및 [ProtoBuf](https://kotlinlang.org/docs/serialization-protobuf.html) 포맷을 다루는 방법을 알아봅니다.
* Ktor 업데이트:
  * [HTTP/3 지원](https://ktor.io/docs/server-http3.html) – HTTP/3 기반으로 Ktor 애플리케이션을 서비스하는 방법을 알아봅니다.
  * [타입 안전한 인증](https://ktor.io/docs/server-typed-auth.html) 및 [타입 안전한 세션 인증](https://ktor.io/docs/server-typed-session-auth.html) – 타입 안전한 인증 API를 통해 라우트를 보호하는 방법을 배웁니다.
  * [타입 안전한 OAuth 2.0 흐름](https://ktor.io/docs/server-oauth2-flows.html) – 타입 안전한 API를 사용하여 Ktor 서버에서 OAuth 2.0 흐름을 구현합니다.
  * [OpenID Connect](https://ktor.io/docs/server-oidc.html) – Ktor에서 OpenID Connect를 사용하여 사용자를 인증하는 방법을 알아봅니다.
* Exposed 업데이트:
  * [JDBC DAO에서 R2DBC DAO로 마이그레이션](https://www.jetbrains.com/help/exposed/migrating-from-jdbc-to-r2dbc-dao.html) – DAO 코드를 JDBC에서 R2DBC로 마이그레이션하는 방법을 알아봅니다.
  * [DAO CRUD 작업](https://www.jetbrains.com/help/exposed/dao-crud-operations.html) – DAO 주제에서 JDBC와 함께 제공되는 R2DBC 전용 예제를 확인하세요.