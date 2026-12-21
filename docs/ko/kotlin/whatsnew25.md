[//]: # (title: Kotlin 2.5.0의 새로운 기능)

<show-structure depth="1"/>

<web-summary>새로운 언어 기능, 표준 라이브러리, JVM, Native, Wasm, JS, Gradle, BTA 및 Kotlin 컴파일러 업데이트를 다루는 Kotlin 2.5.0 릴리스 노트를 확인해 보세요.</web-summary>

_[릴리스: 2026년 12월 2일](releases.md#release-history)_

Kotlin 2.5.0 릴리스가 출시되었으며, [Kotlin/Wasm이 안정화(Stable)되었습니다](#kotlin-wasm-is-stable)! 주요 특징은 다음과 같습니다.

* **언어**: [`only-syntax` 모드의 이름 기반 구조 분해 안정화, 미사용 반환값 검사기 및 향상된 컴파일 타임 상수](#stable-language-features).
* **표준 라이브러리**: [`if` 표현식을 사용하는 일반적인 패턴을 단순화하는 새로운 실험적 함수](#new-functions-for-simplifying-common-patterns-with-if-expressions)
  및 [유니코드 코드 포인트에 대한 실험적 지원](#support-for-unicode-code-points).
* **Kotlin/JVM**: [Java 28 지원](#kotlin-jvm).
* **Kotlin/Native**: [새로운 DSL과 함께 Beta로 전환된 Swift export](#swift-export-goes-beta-with-a-new-gradle-dsl).
* **Kotlin Multiplatform**:
  [멀티플랫폼 라이브러리를 위한 새로운 배포(publication) 형식](#new-publication-format-for-kotlin-multiplatform-libraries).
* **Kotlin/JS**: [`es2020` 타깃 지원](#kotlin-js).
* **Kotlin 컴파일러**: [`klib` 컴파일 중 더욱 일관된 인라인 함수 동작](#consistent-cross-module-function-inlining-during-klib-compilation).

업데이트에 대한 개요는 다음 영상에서도 확인할 수 있습니다.

<video src="https://www.youtube.com/v/MWxndFk6wtI" title="What's New in Kotlin 2.5.0"/>

> Kotlin 릴리스 주기에 대한 자세한 내용은 [Kotlin 릴리스 프로세스](releases.md)를 참고하세요.
>
{style="tip"}

## Kotlin 2.5.0으로 업데이트 {id="update-to-kotlin-2-5-0"}

최신 버전의 Kotlin은 최신 버전의
[IntelliJ IDEA](https://www.jetbrains.com/idea/download/) 및 [Android Studio](https://developer.android.com/studio)에 포함되어 있습니다.

새로운 Kotlin 버전으로 업데이트하려면 IDE가 최신 버전으로 업데이트되었는지 확인하고,
빌드 스크립트에서 [Kotlin 버전을 변경](releases.md#update-to-a-new-kotlin-version)하여 2.5.0으로 설정하세요.

## 새로운 기능 {id=new-stable-features}
<primary-label ref="stable"/>

이전 Kotlin 릴리스에서 여러 새로운 기능이 실험적(Experimental)으로 도입되었습니다. 다음 기능들이 이제
Kotlin 2.5.0에서 [안정(Stable)](components-stability.md#stability-levels-explained) 상태로 승격되었으므로, 더 이상 사용을 위해 옵트인(opt-in)할 필요가 없습니다.

* [Kotlin/Wasm 안정화](#kotlin-wasm-is-stable)
* [향상된 컴파일 타임 상수](properties.md#compile-time-constants).
* 선택적 파라미터에 대해 버전 기반 오버로드를 생성하는 [`@IntroducedAt` 어노테이션](java-to-kotlin-interop.md#overloads-generation).
* 이제 `check` 모드에서 기본적으로 활성화되는 [미사용 반환값 검사기(unused return value checker)](unused-return-value-checker.md).
* 이제 기본값으로 적용되는 `only-syntax` 모드의 [이름 기반 구조 분해(Name-based destructuring)](https://kotlinlang.org/docs/destructuring-declarations.html#name-based-destructuring).
* [새로운 수학 상수 TAU](#new-mathematical-constant-tau)
* [새로운 `KCallable.container` 프로퍼티](#retrieving-the-container-of-a-callable-member)
* [새로운 `ES2020` 타깃](#new-es2020-target)
* [npm 의존성 선언을 위한 새로운 DSL](#new-dsl-for-declaring-npm-dependencies)
* [새로운 Gradle용 Kotlin 설정 플러그인](#new-kotlin-settings-plugin)

## 새로운 기능 {id=new-experimental-features}
<primary-label ref="experimental-exp"/>

이번 릴리스에서는 다음과 같은 안정화 이전 단계의 기능들을 사용할 수 있습니다. 여기에는
[Beta](components-stability.md#stability-levels-explained), [Alpha](components-stability.md#stability-levels-explained),
및 [Experimental](components-stability.md#stability-levels-explained) 상태의 기능들이 포함됩니다.

* [새로운 DSL과 함께 Beta로 전환된 Swift export](#swift-export-goes-beta-with-a-new-gradle-dsl)
* [이제 Beta 상태인 SwiftPM import](#swiftpm-import-is-now-in-beta)
* [Swift export를 통한 SwiftPM 패키지 생성](#generating-swiftpm-packages-with-swift-export)
* [컴패니언 확장 및 컴패니언 블록](#companion-extensions-and-blocks)
* [완전한 값 클래스(Full value classes)](#full-value-classes)
* [구조적 클래스에 대한 동등성 비교 검사 개선](#improved-checks-for-equality-comparisons-on-structural-classes)
* [`if` 표현식을 사용하는 일반적인 패턴을 단순화하는 새로운 함수](#new-functions-for-simplifying-common-patterns-with-if-expressions)
* [유니코드 코드 포인트 지원](#support-for-unicode-code-points)
* [웹팩(webpack) 없는 브라우저 애플리케이션 지원](#support-for-browser-applications-without-webpack)
* [Kotlin/Wasm을 위한 새로운 브라우저 테스트 DSL](#new-dsl-for-browser-testing)
* [Kotlin Multiplatform을 위한 새로운 컴파일 체계](#new-experimental-compilation-scheme-for-kotlin-multiplatform)
* [Kotlin Multiplatform 라이브러리를 위한 새로운 배포 형식](#new-publication-format-for-kotlin-multiplatform-libraries)
* [새로운 Node.js 툴체인 프로비저닝](#new-node-js-toolchain-provisioning)
* [미사용 반환값 검사기를 위한 새로운 DSL 프로퍼티](#new-dsl-properties-for-the-unused-return-value-checker)

## 언어 {id="language"}

Kotlin 2.5.0은 이전 릴리스에서 도입된 여러 언어 기능을 안정화했습니다. 또한 실험적 기능으로
컴패니언 확장과 컴패니언 블록, 그리고 완전한 값 클래스를 도입했습니다.

### 안정화된 언어 기능 {id="stable-language-features"}
<secondary-label ref="language"/>

Kotlin 2.3.0–2.4.0에서는 몇 가지 언어 기능을
[실험적(Experimental)](components-stability.md#stability-levels-explained)으로 도입했습니다. 이번 릴리스에서 다음 기능들이
[안정(Stable)](components-stability.md#stability-levels-explained) 상태가 되었음을 알려드립니다.

* [향상된 컴파일 타임 상수](properties.md#compile-time-constants).
* 선택적 파라미터에 대해 버전 기반 오버로드를 생성하는 [`@IntroducedAt` 어노테이션](java-to-kotlin-interop.md#overloads-generation).
* 이제 `check` 모드에서 기본적으로 활성화되는 [미사용 반환값 검사기](unused-return-value-checker.md).
* 이제 기본값으로 적용되는 `only-syntax` 모드의 [이름 기반 구조 분해](https://kotlinlang.org/docs/destructuring-declarations.html#name-based-destructuring).

  이 모드에서는 기존 구조 분해 구문인 `val (x, y)`는 위치 기반 동작을 유지하는 반면, 새로운 구문인
  `(val x, val y)`는 이름 기반 구조 분해를 수행합니다. 이 기능에 대한 개요는 다음 영상에서 확인할 수 있습니다.

<video src="https://www.youtube.com/v/He8J34KHEY4" title="Kotlin's Name-Based Destructuring"/>

### 컴패니언 확장 및 블록 {id="companion-extensions-and-blocks"}
<primary-label ref="experimental-opt-in"/>
<secondary-label ref="language"/>

Kotlin 2.5.0에서는 컴패니언 확장(companion extension)과 컴패니언 블록(companion block)을 도입합니다.

이전에는 특정 타입의 이름을 통해 접근할 수 있는 확장, 함수 및 프로퍼티를 선언하려면 해당 타입에
컴패니언 객체(companion object)를 정의해야 했습니다. 컴패니언 확장 및 블록은 이러한 요구 사항을 없애 다음과 같은 작업을 가능하게 합니다.

* 확장 대상 타입에 컴패니언 객체가 선언되어 있지 않더라도 최상위 확장 선언에 `companion` 제어자를 추가하여 컴패니언 확장을 선언할 수 있습니다.
* 객체 인스턴스를 생성하지 않고도 클래스나 인터페이스 내의 `companion {}` 블록 안에 함수와 프로퍼티를 선언할 수 있습니다. 정적 멤버를 지원하는 플랫폼에서는 컴파일러가 이러한 선언을 정적 멤버로 생성합니다. 결과적으로 JVM에서 `@JvmStatic`을 붙일 필요가 없습니다.

다음 예제는 `UnitX`를 컴패니언 확장으로 선언하고, `Zero`를 컴패니언 블록 내에 선언하는 방법을 보여줍니다.

```kotlin
// UnitX를 컴패니언 확장으로 선언
companion val Vector.UnitX get() = Vector(1.0, 0.0)

data class Vector(val x: Double, val y: Double) {
    companion {
        // Zero를 컴패니언 블록 안에 선언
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

설계에 대한 자세한 내용은 해당 기능의
[KEEP](https://github.com/Kotlin/KEEP/blob/main/proposals/KEEP-0449-companions-block-extension.md)을 참고하세요. JetBrains의 [블로그 게시물](https://blog.jetbrains.com/kotlin/2026/09/the-companions-to-come/)에서도 이 기능에 대해 읽어보실 수 있습니다.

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

### 완전한 값 클래스(Full value classes) {id="full-value-classes"}
<primary-label ref="experimental-opt-in"/>
<secondary-label ref="language"/>

> 완전한 값 클래스와 이것이 JVM의 [Project Valhalla](https://openjdk.org/projects/valhalla)와 어떻게 연결되는지에 대해 자세히 알아보려면 JetBrains의
> [블로그 게시물](https://blog.jetbrains.com/kotlin/2026/11/value-classes-in-kotlin-2-5-0-and-beyond/)을 확인하세요.
>
{style="note"}

Kotlin 2.5.0 이전에는 [인라인 값 클래스(inline value class)](inline-classes.md)를 통해 단 하나의 값만 감싸는 커스텀 래퍼 타입을 생성할 수 있었습니다. 여러 프로퍼티가 필요한 타입의 경우에는 일반 클래스나 데이터 클래스를 사용해야 했습니다. 그러나 이러한 클래스에서는 동일한 데이터를 포함하는 두 인스턴스가 참조에 의해 여전히 구분될 수 있으며, 이러한 구분은 해당 타입에 의미가 없는 경우에도 발생합니다. 이는 런타임 최적화를 제한하고, 코드가 동일한 객체 참조가 유지되는지 여부에 불필요하게 의존하게 만들 수 있습니다.

Kotlin 2.5.0에서는 완전한 값 클래스에 대한 실험적 지원을 도입합니다. 이를 통해 프로퍼티들이 모여 값을 구성하고 개별 인스턴스의 식별자(identity)는 중요하지 않은 타입을 정의할 수 있습니다. 예를 들어, 실수부와 허수부 프로퍼티를 가진 복소수를 나타내는 완전한 값 클래스 `Complex`를 선언할 수 있습니다.

```kotlin
value class Complex(val real: Double, val imaginary: Double)
```

데이터 클래스와 유사하게, 컴파일러는 완전한 값 클래스에 대해 `equals()`, `hashCode()`, `toString()` 함수를 자동으로 생성합니다. 그러나 다음과 같은 차이점이 있습니다.

* `componentN()` 함수는 생성되지 않습니다. 대신 별도의 옵트인이 필요 없는
  [이름 기반 구조 분해](destructuring-declarations.md#name-based-destructuring)를 사용할 수 있습니다.
* `copy()` 함수는 생성되지 않습니다. 향후 릴리스에서는 대신 `copy vars`를 사용할 수 있게 될 예정입니다. 자세한 내용은 [KT-44653](https://youtrack.jetbrains.com/issue/KT-44653)을 참고하세요.

완전한 값 클래스와 데이터 클래스의 차이점에 대한 자세한 내용은 [KEEP](https://github.com/Kotlin/KEEP/blob/main/proposals/KEEP-0454-better-immutability-value-classes-MFVC.md#multi-field-value-classes)을 참고하세요.

#### 추상 값 클래스 {id="abstract-value-classes"}

완전한 값 클래스는 추상 클래스(abstract)가 될 수도 있습니다. [인터페이스](interfaces.md)와 달리, 모든 서브클래스 인스턴스가 생성되는 동안 실행되는 초기화 로직을 정의할 수 있습니다.

예를 들어, `OrderedInterval` 값 클래스는 생성자 파라미터로 `start`와 `end`를 받습니다. `IntInterval` 값 클래스는 이 값들을 자신의 `start`와 `end` 프로퍼티에 저장합니다.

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

자세한 내용은 KEEP의 [상속](https://github.com/Kotlin/KEEP/blob/main/proposals/KEEP-0454-better-immutability-value-classes-MFVC.md#mfvc-and-inheritance) 섹션을 참고하세요.

#### 값 객체(Value objects) {id="value-objects"}

프로퍼티가 없는 완전한 값 클래스를 선언할 수 있습니다. 이를 _값 객체(value object)_라고 부르며, 상태나 토큰과 같이 가능한 값이 하나뿐이고 식별자가 없는 타입을 나타내는 데 유용합니다. 예:

```kotlin
sealed interface UserResponse

value class UserFound(val user: User) : UserResponse
value object UserUnknown : UserResponse
```

자세한 내용은 KEEP의 [값 객체](https://github.com/Kotlin/KEEP/blob/main/proposals/KEEP-0454-better-immutability-value-classes-MFVC.md#value-objects) 섹션을 참고하세요.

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

Kotlin 2.5.0에서는 통칭하여 _구조적 클래스(structural classes)_라고 불리는 데이터 클래스, 데이터 객체, final 값 클래스, enum 클래스가 포함된 동등성 비교에 대한 추가 분석을 도입합니다.

컴파일러는 이러한 클래스에 엄격한 동등성 검사를 적용하여, 피연산자의 알려진 타입을 기반으로 항상 `false`(`==`의 경우) 또는 `true`(`!=`의 경우)를 반환하는 비교를 보고합니다. 이러한 검사는 두 클래스가 동일한 프로퍼티를 공유하더라도 벡터와 포인트를 비교하는 것과 같은 실수를 잡아내는 데 도움이 됩니다.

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

자세한 내용은 해당 기능의 [KEEP](https://github.com/Kotlin/KEEP/blob/main/proposals/KEEP-0456-equals.md)을 참고하세요.

## 표준 라이브러리 {id="standard-library"}

이번 릴리스의 Kotlin 표준 라이브러리에는 `if` 표현식을 단순화하는 실험적 함수가 추가되었으며, 유니코드 코드 포인트에 대한 실험적 지원도 함께 포함되었습니다.

### 새로운 수학 상수 TAU {id="new-mathematical-constant-tau"}
<secondary-label ref="standard-library"/>

Kotlin 2.5.0에서는 `kotlin.math` 패키지에 `TAU` 상수를 도입합니다.

`TAU`는 원의 둘레와 반지름의 비율을 나타내는 `Double` 타입의 컴파일 타임 상수입니다.
이는 `2 * PI`와 같으며 약 6.28319입니다. 한 바퀴의 완전한 원은 `TAU` 라디안이므로, 이를 사용하여 원의 모든 분수를 표현할 수 있습니다. 예를 들어 4분의 1 회전은 `TAU / 4` 라디안입니다.

`TAU`를 사용하면 일부 수학 표현식을 더 쉽게 읽을 수 있으며, 자체적으로 `2 * PI` 상수를 선언할 필요가 없습니다.

### `if` 표현식을 사용하는 일반적인 패턴을 단순화하는 새로운 함수 {id="new-functions-for-simplifying-common-patterns-with-if-expressions"}
<primary-label ref="experimental-opt-in"/>
<secondary-label ref="standard-library"/>

Kotlin 2.5.0에서는 `Boolean` 값을 반환하기 전에 검사하거나 해당 값에 따라 nullable한 결과를 생성할 수 있는 새로운 표준 라이브러리 함수를 도입합니다.

이전에는 이러한 패턴에 `else` 분기가 포함된 명시적인 `if` 표현식이 필요했습니다. 이제 다음 함수를 사용하여 이를 단순화할 수 있습니다.

* `onTrue()`: `Boolean`이 `true`인 경우 지정된 코드 블록을 실행하고 원래의 `Boolean` 값을 반환합니다.
* `onFalse()`: `Boolean`이 `false`인 경우 지정된 코드 블록을 실행하고 원래의 `Boolean` 값을 반환합니다.
* `ifOrNull()`: `Boolean`이 `true`인 경우 지정된 코드 블록을 실행하고 그 결과를 반환하며, 값이 `false`인 경우 블록을 실행하지 않고 `null`을 반환합니다.

이 함수들은 [실험적(Experimental)](components-stability.md#stability-levels-explained)이며, `@OptIn(ExperimentalStdlibApi::class)` 어노테이션이나 `-opt-in=kotlin.ExperimentalStdlibApi` 컴파일러 옵션을 통한 옵트인이 필요합니다.

다음 예제는 이러한 함수를 사용하는 방법을 보여줍니다.

```kotlin
@OptIn(ExperimentalStdlibApi::class)
fun main() {
    val tags = mutableSetOf("kotlin", "jvm")

    // add()가 true를 반환할 때 메시지를 출력하기 위해 onTrue() 함수 사용
    val added = tags.add("wasm").onTrue {
        println("Tag added")
    }
    println(added)
    // Tag added
    // true

    // remove()가 false를 반환할 때 메시지를 출력하기 위해 onFalse() 함수 사용
    val removed = tags.remove("native").onFalse {
        println("Tag not found")
    }
    println(removed)
    // Tag not found
    // false

    // "wasm"이 tags에 있을 때 메시지를 반환하기 위해 ifOrNull() 함수 사용
    val message = ifOrNull("wasm" in tags) {
        "Wasm tag is available"
    }
    println(message)
    // Wasm tag is available
}
```
{kotlin-runnable="true" kotlin-min-compiler-version="2.5.0" validate="false"}

[YouTrack](https://youtrack.jetbrains.com/issue/KT-6938)을 통해 여러분의 피드백을 남겨주시면 감사하겠습니다.

### 유니코드 코드 포인트 지원 {id="support-for-unicode-code-points"}
<primary-label ref="experimental-opt-in"/>
<secondary-label ref="standard-library"/>

Kotlin 2.5.0에서는 `kotlin.text.unicode` 패키지에 `CodePoint` 인라인 값 클래스와 관련 API를 도입합니다. 이를 통해 여러 플랫폼에서 유니코드 코드 포인트를 다룰 수 있습니다.

Kotlin에서 `Char`는 단일 UTF-16 코드 유닛을 나타냅니다. 그러나 일부 유니코드 코드 포인트는 서로게이트 쌍(surrogate pair)으로 알려진 두 개의 `Char` 값이 필요합니다. 프로그램이 문자열을 `Char` 값의 시퀀스로 순회할 때 서로게이트 쌍의 각 절반을 별개의 요소로 처리하게 됩니다.

`CodePoint` 값 클래스는 유니코드 코드 포인트를 나타내며 정수 값을 저장하기 위해 `Int`를 기본 타입으로 사용합니다. 이 클래스는 코드 포인트를 나타내는 데 필요한 UTF-16 코드 유닛의 수, 유니코드 카테고리, 그리고 그것이 문자인지 숫자인지 공백인지 여부와 같은 프로퍼티에 대한 접근을 제공합니다.

새로운 API를 통해 코드 포인트를 세고 순회할 수 있으며 대소문자를 변환하고 텍스트에 추가, 삽입, 대체 또는 삭제할 수 있습니다. 또한 코드 포인트를 비교하고 산술 연산을 수행하며 범위를 생성하고 텍스트를 양방향으로 탐색할 수 있습니다. 텍스트 API는 위치 지정을 위해 계속해서 UTF-16 코드 유닛 오프셋을 사용합니다.

이 API들은 [실험적(Experimental)](components-stability.md#stability-levels-explained)이며, `@OptIn(ExperimentalUnicodeApi::class)` 어노테이션이나 `-opt-in=kotlin.text.unicode.ExperimentalUnicodeApi` 컴파일러 옵션을 통한 옵트인이 필요합니다.

자세한 내용은 해당 기능의
[KEEP](https://github.com/Kotlin/KEEP/blob/main/proposals/stdlib/KEEP-0400-unicode-codepoints.md)을 참고하세요.

## Kotlin/JVM {id="kotlin-jvm"}
<secondary-label ref="jvm"/>

Kotlin 2.5.0에서는 Java 28 바이트코드 지원과 호출 가능한 멤버(callable member)의 선언 컨테이너를 가져오기 위한 새로운 `container` 프로퍼티가 추가되었습니다.

### 호출 가능한 멤버의 컨테이너 가져오기 {id="retrieving-the-container-of-a-callable-member"}
<secondary-label ref="jvm"/>

이전에는 프로퍼티나 함수 참조를 선언하는 클래스를 가져올 수 있는 공개 API가 없었습니다. 일반 멤버의 경우 유일한 방법은 `((callable as PropertyReference1Impl).owner as ClassReference).jClass.kotlin`과 같이 내부 클래스로 캐스팅하는 것뿐이었습니다. `companion` 블록에 선언된 멤버의 경우에는 컨테이너를 가져오는 것이 불가능했습니다.

Kotlin 2.5.0에서는 [`KCallable`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.reflect/-k-callable/) 인터페이스에 `container` 프로퍼티를 추가하여 모든 `KProperty` 또는 `KFunction`의 선언 컨테이너를 직접 가져올 수 있도록 했습니다.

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

클래스, 인터페이스 또는 객체의 멤버에 대해 이 프로퍼티는 해당하는 `KClass`를 반환합니다. 최상위 선언에 대해서는 파일 클래스를 반환하고, 로컬 함수 및 로컬 위임 프로퍼티에 대해서는 `null`을 반환합니다.

## Kotlin Multiplatform {id="kotlin-multiplatform"}

Kotlin 2.5.0에서는 SwiftPM import가 Beta 상태로 전환되었습니다. 또한 배포되는 멀티플랫폼 라이브러리의 크기를 대폭 줄여주는 새로운 배포 형식과 함께 Kotlin Multiplatform을 위한 실험적 컴파일 체계를 도입합니다.

### SwiftPM import가 이제 Beta 상태입니다 {id="swiftpm-import-is-now-in-beta"}
<primary-label ref="beta"/>
<secondary-label ref="multiplatform"/>

[Kotlin Multiplatform 프로젝트에 SwiftPM 의존성을 추가하는 매커니즘](https://kotlinlang.org/docs/multiplatform/multiplatform-spm-import.html)이 이제 Beta 상태가 되었습니다. 이를 통해 Firebase나 Google Maps와 같은 일반적인 iOS 네이티브 SDK를 통합할 수 있을 뿐만 아니라, Swift 패키지에 의존하는 KMP 라이브러리를 배포할 수도 있습니다.

다음 단계는 안정화 및 사용자 피드백 처리이므로 발견된 문제를 [YouTrack](https://kotl.in/issue)에 보고하거나 [전용 Slack 채널](https://kotlinlang.slack.com/archives/C09TW68099C)에서 도움을 요청해 주세요.

### Kotlin Multiplatform을 위한 새로운 실험적 컴파일 체계 {id="new-experimental-compilation-scheme-for-kotlin-multiplatform"}
<primary-label ref="experimental-opt-in"/>
<secondary-label ref="multiplatform"/>

Kotlin 2.5.0에서는 컴파일러가 공통 소스 세트(common source sets)를 IDE와 더욱 일관되게 처리하도록 하는 Kotlin Multiplatform(KMP)용 실험적 컴파일 체계를 도입합니다. 이 변경 사항은 공통 코드가 실수로 플랫폼 전용 선언으로 확인(resolve)되는 것을 방지하고, 오버로드 확인 및 타입 추론의 일관성을 개선하며, 공통 소스 세트에 대한 증분 컴파일을 구현할 수 있도록 합니다. KMP 개별 컴파일 및 사용 방법에 대한 자세한 내용은 JetBrains의 [블로그 게시물](https://blog.jetbrains.com/kotlin/2026/09/a-more-reliable-compilation-scheme-for-kotlin-multiplatform-modules/)을 확인하세요.

### Kotlin Multiplatform 라이브러리를 위한 새로운 배포 형식 {id="new-publication-format-for-kotlin-multiplatform-libraries"}
<primary-label ref="experimental-opt-in"/>
<secondary-label ref="multiplatform"/>

Kotlin 2.5.0에서는 배포되는 라이브러리의 크기를 대폭 줄여주는 Kotlin Multiplatform 라이브러리용 새 배포 형식을 도입합니다. 새 형식은 플랫폼 아티팩트(JVM 및 Android 제외)를 단일 `.kar` 아카이브(XZ로 추가 압축된 ZIP 아카이브)로 배포합니다.

이 변경 사항은 최근 Maven Central에 도입된 [배포 크기 제한](https://central.sonatype.org/publish/maven-central-publishing-limits/) 문제를 해결합니다. 새 형식을 사용하면 새 타깃을 추가해도 새 파일이 생성되지 않으므로 배포 크기가 크게 증가하지 않습니다. 어떤 경우에는 전체 배포 크기가 이전의 단일 타깃 배포보다 작아지기도 합니다. 예를 들어, [cryptography-kotlin](https://github.com/whyoleg/cryptography-kotlin) 라이브러리의 경우 배포된 아티팩트 세트가 전체 멀티 모듈 프로젝트 기준으로 7,539개 파일(91MB)에서 1,036개 파일(23MB)로 줄어들었습니다.

특정 모듈에 새 형식을 활성화하려면 해당 모듈의 빌드 스크립트에서 구성하세요.

```kotlin
kotlin {
    publishing {
        publicationFormat.set(KotlinPublicationFormat.KOTLIN_ARCHIVE)
    }
}
```

또는 프로젝트의 모든 모듈에 활성화하려면 `gradle.properties` 파일에 다음 프로퍼티를 추가하세요.

```properties
kotlin.publicationFormat=KOTLIN_ARCHIVE
```

새 형식으로 배포하는 것은 아직 [실험적(Experimental)](components-stability.md#stability-levels-explained)이지만, 이러한 아티팩트를 소비(사용)하는 것은 이미 모든 프로젝트에서 지원됩니다. 이 변경 사항은 라이브러리 작성자에게만 해당되며 애플리케이션 개발자에게는 영향을 미치지 않습니다.

피드백을 공유하고 문제가 발생하면 [YouTrack](https://kotl.in/issue)에 보고해 주세요.

### JVM 타깃을 위한 공통 코드의 증분 컴파일 {id="incremental-compilation-of-common-code-for-jvm-targets"}
<primary-label ref="experimental-opt-in"/>
<secondary-label ref="multiplatform"/>

Kotlin 2.5.0에서는 동일 모듈 내에서 JVM을 타깃으로 하는 공통 코드에 대한 실험적 증분 컴파일을 도입합니다.

이전에는 JVM 또는 Android 타깃이 있는 멀티플랫폼 모듈에서 공통 코드를 변경하면 Gradle이 전체 모듈을 비증분 방식으로 다시 컴파일했습니다. 증분 컴파일 중 `commonMain`이 `jvmMain`과 같은 플랫폼 소스 세트의 선언을 잘못 참조할 수 있어서 증분 빌드가 클린 빌드와 다른 결과를 생성할 수 있었기 때문에 이 작업이 필요했습니다.

이제 컴파일러는 각 선언이 어떤 소스 세트에서 왔는지 추적합니다. 공통 코드를 변경할 때 영향을 받는 파일만 다시 컴파일되며, 공통 코드는 여전히 플랫폼 전용 선언을 볼 수 없습니다. 결과적으로 증분 빌드는 빠른 속도를 유지하면서 클린 빌드와 동일하게 동작합니다.

이를 사용해 보려면 `gradle.properties` 파일에 다음 프로퍼티를 추가하세요.

```properties
kotlin.jvm.enableIncrementalCompilationOfCommonSources=true
```

JVM 및 Android 타깃의 경우, 이 기능은 공통 코드가 변경된 모듈에서 영향을 받는 파일의 증분 재컴파일을 활성화합니다. 변경 사항이 의존하는 모듈에도 영향을 미치는 경우, [새로운 실험적 컴파일 체계](#new-experimental-compilation-scheme-for-kotlin-multiplatform)가 증분 재컴파일이 올바르게 수행되도록 보장합니다.

[YouTrack](https://kotl.in/issue)을 통해 피드백을 남겨주시면 감사하겠습니다.

## Kotlin/Native {id="kotlin-native"}

Kotlin 2.5.0에서는 Xcode 27 지원이 추가되었으며, 새로운 Gradle DSL 및 SwiftPM 패키지 생성 기능과 함께 Swift export가 Beta로 승격되었습니다.

### Xcode 27 지원 및 네이티브 타깃 지원 변경 사항 {id="support-for-xcode-27-and-changes-to-native-target-support"}
<secondary-label ref="native"/>

Kotlin 2.5.0부터 Kotlin/Native 컴파일러는 최신 안정 메이저 버전인 Xcode 27.0을 지원합니다.

이제 Xcode를 업데이트하고 최신 API에 접근하여 Apple 운영체제용 Kotlin 프로젝트 작업을 계속 진행할 수 있습니다.

이에 따라 Apple이 최신 Xcode 버전에서 32비트 watchOS 타깃을 더 이상 지원하지 않으므로, `watchosArm32` Kotlin/Native 타깃의 지원 중단(deprecation) 수준이 오류(error)로 상향되었습니다.

이번 릴리스는 이전 인텔 칩 기반 Apple 타깃인 `macosX64`, `tvosX64`, `watchosX64`에 대한 지원 중단 주기 또한 이어갑니다. 이제 컴파일러는 이러한 타깃을 처리할 때 오류를 발생시킵니다.

또한 인텔 칩 기반 macOS(x86_64)는 더 이상 Kotlin/Native 컴파일러를 실행할 수 있는 호스트로 지원되지 않습니다. Apple 타깃용으로 빌드하려면 Apple silicon(ARM64) 환경의 macOS 호스트를 사용하세요. 아직 호스트를 전환할 수 없는 경우 이전 Kotlin 버전을 유지해야 합니다.

자세한 내용은 [Kotlin/Native 타깃 지원](native-target-support.md)을 참고하세요.

### 새로운 Gradle DSL과 함께 Swift export가 Beta로 전환 {id="swift-export-goes-beta-with-a-new-gradle-dsl"}
<primary-label ref="beta"/>
<secondary-label ref="native"/>

Kotlin 2.5.0에서 Swift export는 [Beta](components-stability.md#stability-levels-explained)로 승격되었으며 더욱 인체공학적인 Gradle DSL을 제공합니다. 새 DSL은 중복을 줄이고 설정의 재사용성을 높여 Kotlin 코드를 Swift에 더 쉽게 노출할 수 있도록 합니다.

주요 변경 사항은 다음과 같습니다.

| 기능 | 이전 | 이후 |
|---------------------------------|-----------------------------------------------------------------|-------------------------------------------------------|
| 엔트리 포인트 | `swiftExport {}` | `export { swift {} }` |
| 축약 규칙 프로퍼티(Collapse rule property) | `flattenPackage = "com.example.sandbox"` | `rootPackage = "com.example.sandbox"` |
| 선언된 의존성 내보내기 | `export(project(":subproject")) {}` | 자동으로 내보내짐; 명시적인 `export()` 불필요 |
| 의존성 설정 재정의 | `export(libs.utils) {}` | `xcodeIntegration { configure(libs.utils) {} }` |
| 컴파일러 인수 | `configure { freeCompilerArgs.add("-Xexpect-actual-classes") }` | 제거됨 |

다음은 새로운 Swift export DSL을 사용하는 완전한 빌드 구성 예시입니다.

```kotlin
// subproject/build.gradle.kts
kotlin {

    iosArm64()
    iosSimulatorArm64()

    // 이 설정은 ":subproject"가 ":shared"의 
    // 의존성으로 내보내질 때 사용됩니다
    export {
        swift {
            // 루트 모듈 이름 설정
            moduleName = "Subproject"

            // 축약 규칙 설정
            // 생성된 Swift 코드에서 패키지 접두사를 제거합니다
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

            // 축약 규칙 설정
            // 생성된 Swift 코드에서 패키지 접두사를 제거합니다
            rootPackage = "com.example.sandbox"

            // 이 모듈에 대해 Xcode 통합 활성화
            xcodeIntegration {
                // 외부 모듈 내보내기 구성
                configure(libs.utils) {
                    // 선택 사항: 내보낸 모듈 이름 재정의
                    moduleName = "Utils"
                    // 선택 사항: 내보낸 의존성의 축약 규칙 재정의
                    rootPackage = "com.example.utils"
                }
            }
        }
    }

    sourceSets {
        commonMain {
            dependencies {
                // 이 의존성들은 Swift export에
                // 자동으로 포함됩니다
                api(project(":subproject"))
                api(libs.utils)
            }
        }
    }
}
```
{initial-collapse-state="collapsed" collapsible="true" collapsed-title="Full DSL example"}

또한 이제 Swift export 구성을 배포(publish)할 수 있습니다. 라이브러리 작성자가 옵션 재정의를 제공하면 Gradle이 Swift export 중에 이를 자동으로 소비하여 적용합니다.

문제가 발생하면 [YouTrack](https://kotl.in/issue)에 보고하거나 [#swift-export](https://kotlinlang.slack.com/archives/C073GUW6WN9) Slack 채널에 참여하기 위한 [초대를 요청](https://surveys.jetbrains.com/s3/kotlin-slack-sign-up?_gl=1*ju6cbn*_ga*MTA3MTk5NDkzMC4xNjQ2MDY3MDU4*_ga_9J976DJZ68*MTY1ODMzNzA3OS4xMDAuMS4xNjU4MzQwODEwLjYw)하세요.

### Swift export를 사용한 SwiftPM 패키지 생성 {id="generating-swiftpm-packages-with-swift-export"}
<primary-label ref="beta"/>
<secondary-label ref="native"/>

Kotlin 2.5.0에서는 직접 통합하는 방식의 대안으로, 네이티브 Apple 앱(iOS, macOS 등)에서 소비할 수 있는 독립된 Swift 패키지를 생성하도록 Swift export를 구성할 수 있습니다. 단, Swift 패키지를 **가져오는(import)** 프로젝트에서는 이 메커니즘을 아직 사용할 수 없습니다. Swift 패키지를 가져오는 프로젝트에 대한 지원은 Kotlin 2.5.20에서 제공될 예정입니다. 자세한 내용은 [KT-90005](https://youtrack.jetbrains.com/issue/KT-90005)를 참고하세요.

Swift 패키지 생성을 활성화하려면 빌드 스크립트에서 `export.swift.swiftPackageIntegration` DSL을 사용하세요. 자세한 내용은 [Swift export 문서](native-swift-export-setup.md#swift-package-generation)를 참고하세요.

## Kotlin/Wasm {id="kotlin-wasm"}

Kotlin 2.5.0부터 Kotlin/Wasm이 안정화되었습니다. 또한 이번 릴리스에서는 일시 중단 람다(suspend lambda)의 바이너리 크기를 줄이고, 브라우저 애플리케이션을 위한 웹팩 없는 모드를 지원하며, 새로운 브라우저 테스트 DSL을 `wasmJs` 타깃으로 확장했습니다.

### Kotlin/Wasm 안정화(Stable) {id="kotlin-wasm-is-stable"}
<secondary-label ref="wasm"/>

Kotlin 2.5.0부터 Kotlin/Wasm이 [안정(Stable)](components-stability.md#stability-levels-explained) 상태가 되어 프로덕션 환경에서 사용할 수 있습니다.

Beta 버전과 비교하여 안정화된 Kotlin/Wasm은 생성되는 바이너리 크기를 줄여 Kotlin/Wasm 애플리케이션이 더 빠르게 로드되도록 합니다. 또한 Kotlin/Wasm의 시맨틱을 다른 Kotlin 타깃과 일치시켜 어디에서 실행하든 동일한 코드가 일관되게 동작하도록 했습니다.

안정화된 Kotlin/Wasm API는 [Kotlin 호환성 규칙](kotlin-evolution-principles.md#incompatible-changes)을 따릅니다. 호환성을 깨뜨리는 변경(breaking changes)이 필요한 경우 원활한 마이그레이션 경로를 제공하여 코드를 업데이트할 시간을 확보해 드립니다. 이번 안정화에는 일반적인 WebAssembly 상호 운용성을 위한 [JavaScript와의 상호 운용성](wasm-js-interop.md), [WebAssembly Component Model 지원](wasm-overview.md#webassembly-component-model), 또는 [`@WasmImport` 및 `@WasmExport` 어노테이션](wasm-faq.md#how-can-i-import-and-export-functions-directly-between-wasm-modules)은 포함되지 않습니다. 이들은 아직 발전 중인 기능이며 향후 릴리스에서 변경될 수 있습니다.

시작하려면 [Compose Multiplatform으로 웹 앱](wasm-get-started.md)을 구축하거나 [WASI를 사용하여 Kotlin/Wasm 애플리케이션](wasm-wasi.md)을 실행해 보세요. [#webassembly Slack 채널](https://kotlinlang.slack.com/archives/CDFP59223)에서 피드백을 공유하거나 [YouTrack](https://kotl.in/issue)에 문제를 보고해 주세요.

### 일시 중단 람다의 바이너리 크기 감소 {id="reduced-binary-size-for-suspend-lambdas"}
<secondary-label ref="wasm"/>

Kotlin 2.5.0에서는 [람다에 대한 클래스 공유](whatsnew2420.md#reduced-binary-size-for-lambdas-and-functional-interfaces) 기능을 일시 중단 람다(suspend lambda)로도 확장합니다. 컴파일러는 각 일시 중단 람다마다 별도의 클래스를 생성하는 대신 동일한 형태의 람다에 대해 공유 클래스를 재사용합니다. 이러한 접근 방식을 통해 배포되는 Kotlin/Wasm 애플리케이션의 바이너리 크기를 평균 3%–4% 줄일 수 있습니다.

이 변경 사항은 동적 호출을 더 많이 도입하므로 런타임 성능에 영향을 줄 수 있습니다. 문제가 발생하는 경우 [이슈 트래커](https://youtrack.jetbrains.com/issue/KT-87125)에 보고해 주세요.

### 웹팩 없는 브라우저 애플리케이션 지원 {id="support-for-browser-applications-without-webpack"}
<primary-label ref="experimental-opt-in"/>
<secondary-label ref="wasm"/>

이전에는 Kotlin/Wasm의 `browser {}` 환경이 배포용 애플리케이션을 번들링하고 개발 서버로 실행하기 위해 웹팩(webpack)을 사용했습니다. 웹팩은 주로 npm 의존성을 번들링하는 데 필요하지만, Kotlin/Wasm 애플리케이션은 일반적으로 몇 개만 사용합니다. 또한 다른 번들러나 자체 설정을 사용하는 것을 선호할 수도 있습니다.

Kotlin 2.5.0에서는 ES 모듈 및 [import maps](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/script/type/importmap)를 기반으로 구축된 대체 모드를 도입합니다. 배포 태스크는 컴파일된 파일과 npm 의존성을 전용 디렉터리에 복사하고 import map을 생성합니다. 그 결과를 그대로 배포하거나 다른 번들러를 통해 추가로 처리할 수 있습니다. 이 모드를 활성화하려면 빌드 파일에 다음을 추가하세요.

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

웹팩 기반 설정은 여전히 기본값으로 유지되며 기존 빌드에는 영향을 미치지 않습니다.

[YouTrack](https://youtrack.jetbrains.com/issue/KT-87136)을 통해 피드백을 남겨주시면 감사하겠습니다.

### 새로운 브라우저 테스트 DSL {id="new-dsl-for-browser-testing"}
<primary-label ref="experimental-opt-in"/>
<secondary-label ref="wasm"/>

Kotlin 2.4.20에서는 사용 중단된 Karma 테스트 러너를 대체하기 위해 [Kotlin/JS용 실험적 브라우저 테스트 DSL](whatsnew2420.md#a-new-dsl-for-browser-testing)을 도입했습니다. Kotlin 2.5.0에서는 `wasmJs` 타깃에도 동일한 DSL을 활성화합니다.

이전에는 Karma를 통해서만 브라우저에서 Kotlin/Wasm 테스트를 실행할 수 있었습니다. 새로운 DSL을 사용하면 Kotlin Gradle 플러그인이 브라우저 드라이버 및 배포 관리자로 [Playwright](https://playwright.dev/)를 사용하며, Chromium, Firefox 및 WebKit(Safari) 브라우저 엔진을 지원합니다. 브라우저를 수동으로 설치할 필요가 없습니다.

새로운 브라우저 테스트 DSL을 사용해 보려면 `wasmJs {}` 및 `js {}` 타깃의 `browser {}` 블록 안에 `test {}` 블록을 추가하고 `@OptIn(ExperimentalJsTestDsl::class)` 어노테이션으로 옵트인하세요.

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

                // CI에서만 헤드리스 모드로 브라우저 실행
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

동일한 타깃 내에서 새 `test {}` 블록을 `testTask { useKarma { } }` 블록과 함께 사용할 수 없습니다. 마이그레이션하려면 Karma 구성을 제거하고 일치하는 브라우저 러너를 활성화하세요. 자세한 내용은 [브라우저에서 Kotlin/Wasm 코드 테스트 실행](wasm-run-tests.md)을 참고하세요.

새로운 브라우저 테스트 DSL은 활발히 개발 중입니다. [YouTrack](https://youtrack.jetbrains.com/issue/KT-87082)을 통해 피드백을 남겨주시면 감사하겠습니다.

## Kotlin/JS {id="kotlin-js"}

Kotlin 2.5.0에서는 `es2020` 컴파일 타깃, npm 의존성을 위한 새 DSL, Node.js 툴체인 개선 사항 및 새 TypeScript 생성 스키마가 추가되었습니다.

### 새로운 ES2020 타깃 {id="new-es2020-target"}
<secondary-label ref="js"/>

Kotlin 2.5.0에서는 Kotlin/JS 컴파일러 및 Gradle 플러그인에 `es2020` 타깃을 추가합니다. 이전에는 `es5` 및 `es2015` 타깃만 사용할 수 있었으며, ES2015를 대상으로 할 때 `BigInt`와 같은 최신 JavaScript 기능 지원을 별도로 활성화해야 했습니다. 이제 ES2020을 타깃으로 지정하면 추가 구성 없이 `BigInt`를 포함하여 ECMAScript 2020까지 지원되는 모든 JavaScript 기능을 사용할 수 있습니다.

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

Kotlin 2.5.0에서는 버전 및 로컬 패키지를 지연 지정(lazily specify)할 수 있는 옵션과 함께, npm 의존성을 직접 선언할 수 있는 전용 DSL을 도입합니다.

향상된 UX 외에도, 새 DSL은 플러그인이 더 이상 사용되지 않는 내부 Gradle API에 의존하지 않도록 하고, 구성 회피(configuration avoidance)를 개선하며, Kotlin/JS 및 Kotlin/Wasm 프로젝트에서 [Gradle isolated projects](https://docs.gradle.org/current/userguide/isolated_projects.html) 지원을 위한 기반을 마련합니다.

이전에는 `implementation(npm("cowsay", "^1.0.0"))`과 같이 `npm()` 함수로 생성된 의존성을 Maven 의존성과 함께 Gradle 구성(configuration)에 전달했습니다. Gradle 구성은 Maven 저장소에 배포된 의존성을 위한 것이므로 Gradle은 npm 패키지를 처리하는 방법을 알지 못합니다. 이전에는 이를 지원하기 위해 내부 Gradle API가 필요했으며 구성 유형이 아무런 효과를 내지 못했습니다(`implementation`, `api`, `compileOnly`, `runtimeOnly`가 모두 동일하게 동작함). 새 DSL을 사용하면 npm 의존성 해결이 더 이상 Gradle 구성에 의존하지 않습니다.

새 DSL을 사용하면 소스 세트의 `dependencies {}` 블록에 npm 의존성을 직접 선언할 수 있습니다. 호출하는 함수에 따라 생성된 `package.json` 파일의 어떤 필드에 의존성이 포함될지가 결정됩니다.

```kotlin
kotlin {
    sourceSets {
        jsMain.dependencies {
            // package.json의 dependencies에 들어감
            npm("lodash", "^4.17.21")
            // package.json의 devDependencies에 들어감
            npmDev("webpack-bundle-analyzer", "^4.10.2")
        }
    }
}
```

이제 Gradle 구성에 npm 의존성을 추가하면 사용 중단 경고가 트리거되며, IDE에서 구성 래퍼를 자동으로 제거해 주는 퀵픽스(quick-fix)를 제공합니다. 다른 `package.json` 필드를 위한 함수들은 일관성을 위해 이름이 변경되었습니다.

| 사용 중단된 함수 | 새로운 함수 | 설명 |
|----------------------------|----------------------|------------------------------------------|
| `devNpm()` | `npmDev()` | |
| `optionalNpm()` | `npmOptional()` | |
| `peerNpm()` | `npmPeer()` | 파일 기반 의존성을 지원하지 않습니다. |

새 함수들은 `Provider<String>` 버전도 허용합니다. 로컬 패키지의 경우 `npm()`, `npmDev()`, `npmOptional()` 함수가 `File` 위치를 허용합니다.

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

이제 컴파일 시 `commonMain`, `webMain`, `jsMain` 등 사용되는 모든 소스 세트에서 npm 선언을 수집합니다. `package.json` 필드에는 패키지를 한 번만 나열할 수 있으므로 플러그인은 중복 선언을 다음과 같이 병합합니다.

* 동일한 선언은 중복이 제거됩니다.
* `file:`, `git:` 또는 tarball URL과 같은 위치 지정자는 병합할 수 없으므로 플러그인은 모든 충돌과 해당 소스 세트를 나열하는 단일 진단으로 이를 보고합니다.

자세한 내용은 [npm 의존성](js-project-setup.md#npm-dependencies)을 참고하세요.

### 새로운 기본 Node.js 버전 {id="new-default-node-js-version"}
<secondary-label ref="js"/>

Kotlin/JS 프로젝트의 경우 Kotlin Gradle 플러그인이 호스트에 Node.js 환경을 자동으로 다운로드하여 설치합니다. 지금까지는 기본적으로 Node.js 24.16.0을 사용했습니다. 이 버전은 [인증서 보안 사고](https://emudhra.com/en/post/certificate-security-incident)의 영향을 받는 eMudhra 루트 인증서를 번들로 포함하고 있어 빌드에서 침해된 인증서를 신뢰하게 되는 문제가 있었습니다.

Kotlin 2.5.0부터 플러그인은 기본적으로 영향받는 인증서가 더 이상 포함되지 않은 Node.js 24.22.1을 사용합니다. 추가 변경 사항은 필요하지 않으며, Kotlin 2.5.0으로 업데이트하면 프로젝트가 자동으로 새 기본 버전을 선택합니다.

다른 Node.js 버전이 필요한 경우 하위 프로젝트나 전체 프로젝트에 대해 여전히 [명시적으로 설정](js-project-setup.md#change-node-js-version)할 수 있습니다.

### 새로운 Node.js 툴체인 프로비저닝 {id="new-node-js-toolchain-provisioning"}
<primary-label ref="experimental-opt-in"/>
<secondary-label ref="js"/>

Kotlin 2.5.0에서는 Kotlin Gradle 플러그인이 Node.js를 다운로드하고 설치하는 새로운 방법인 Node.js 툴체인을 도입합니다. 툴체인은 전체 빌드에서 공유되는 Gradle 빌드 서비스에서 실행되며, 다음과 같은 특징이 있습니다.

* Gradle 저장소를 구성하지 않고도 [공식 Node.js 웹사이트](https://nodejs.org/dist)에서 직접 Node.js 배포판을 다운로드합니다.
* 기본적으로 Kotlin 사용자 홈 디렉터리인 `~/.kotlin/toolchains/nodejs`에 배포판을 설치합니다. 각 배포판은 버전 및 플랫폼당 한 번만 다운로드됩니다. 병렬로 실행되는 빌드를 포함하여 머신의 모든 빌드가 동일한 배포판을 재사용합니다.
* 태스크에 Node.js 실행 파일이 필요할 때만 설치를 설정합니다.

이전에는 플러그인이 루트 프로젝트를 통해 Node.js를 설정했습니다. 하위 프로젝트는 구성 시점에 이를 사용했으며, 배포판은 플러그인이 필요에 따라 동적으로 추가 및 제거하는 임시 Ivy 저장소를 통해 의존성으로 확인되었습니다. 이 설계는 isolated projects를 망가뜨리고 중앙 집중식 저장소 선언과 충돌을 일으킵니다.

#### Node.js 툴체인 활성화 {id="enable-the-node-js-toolchain"}

Node.js 툴체인을 활성화하려면 `settings.gradle.kts` 파일에 `org.jetbrains.kotlin.ecosystem` 설정 플러그인을 적용하고 툴체인 서비스를 명시적으로 등록하세요.

Node.js 툴체인 DSL은 [실험적(Experimental)](components-stability.md#stability-levels-explained)이므로 `@OptIn(ExperimentalNodeJsToolchainDsl::class)`을 통해 옵트인해야 합니다.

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

커스텀 미러에서 Node.js를 다운로드하려면 `downloadBaseUrl` 프로퍼티를 구성하세요.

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

오프라인 빌드 등에서 호스트에 이미 설치된 Node.js 인스턴스를 사용하려면 사전 설치된(pre-installed) 서비스를 선택하세요. 명시적인 경로를 설정하지 않으면 플러그인은 `PATH`의 `node`를 사용합니다.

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

툴체인 구성은 빌드 수준에서만 가능하므로 하위 프로젝트에서 충돌하는 툴체인 옵션을 선언할 수 없습니다. 이전에 임시 해결책으로 `repositoriesMode = PREFER_SETTINGS`와 함께 Ivy 저장소를 수동으로 선언했다면 이제 제거해도 됩니다.

툴체인을 활성화할 때까지 프로젝트는 이전의 루트 프로젝트 설정을 계속 사용합니다. `version` 및 `download = false`와 같은 `NodeJsEnvSpec` 설정은 Kotlin/JS 및 Kotlin/Wasm 타깃에 대해 계속 작동합니다.

#### Node.js 버전 선택 {id="select-a-node-js-version"}

Kotlin 2.5.0에서는 Node.js 툴체인과 이전 루트 프로젝트 설정 모두에 대한 기본 Node.js 버전을 변경하는 `kotlin.defaultNodeJsVersion` Gradle 프로퍼티를 추가합니다.

```properties
kotlin.defaultNodeJsVersion=24.22.1
```

Node.js 툴체인은 현재 이전 메커니즘에서 여전히 지원되는 `NodeJsEnvSpec.version` 설정을 무시합니다. 향후 릴리스에서는 작업별로 Node.js 버전을 선택할 수 있도록 할 계획입니다. 예를 들어 npm 의존성 해결용 버전과 테스트 실행용 버전을 다르게 둘 수 있습니다.

자세한 내용은 [Node.js 툴체인 프로비저닝](js-project-setup.md#node-js-toolchain-provisioning)을 참고하세요.
[YouTrack](https://youtrack.jetbrains.com/issue/KT-88882)을 통해 피드백을 남겨주시면 감사하겠습니다.

### 일시 중단 함수 인터페이스 구현에 대한 새로운 진단 {id="new-diagnostic-for-implementing-suspend-function-interfaces"}
<secondary-label ref="js"/>

Kotlin/JS에서는 클래스가 일시 중단 함수(suspend function) 인터페이스를 구현할 수 있습니다.

```kotlin
class BackgroundTask : suspend () -> Unit {
    override suspend fun invoke() {
        println("Running")
    }
}
```

이러한 코드는 정상적으로 컴파일되지만 JavaScript에서는 완전히 지원되지 않습니다. 인스턴스를 일시 중단 함수 인터페이스로 업캐스팅하면 JavaScript는 이 값을 일반 함수로 취급하므로 런타임에 호출 시 `TypeError`가 발생합니다.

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

이러한 제한 사항을 컴파일 타임에 확인할 수 있도록 Kotlin 2.5.0에서는 일시 중단 함수 인터페이스를 구현하는 모든 Kotlin/JS 클래스에 대해 경고를 보고하는 진단을 도입합니다.

그러나 일시 중단 함수 인터페이스로 캐스팅하지 않고 인스턴스를 직접 호출하는 것은 유효한 케이스이며 예상대로 작동합니다.

```kotlin
suspend fun main() {
    val task = BackgroundTask()
    task.invoke()  // 올바르게 작동
    task()         // 올바르게 작동
}
```

컴파일러가 모든 유사한 경우에 대해 진단을 보고하므로, 코드에서 캐스팅이 발생하지 않는다고 확신하는 경우 경고를 억제할 수 있습니다.

```kotlin
@Suppress("IMPLEMENTING_SUSPEND_FUNCTION_INTERFACE")
class BackgroundTask : suspend () -> Unit {
    override suspend fun invoke() {
        println("Running")
    }
}
```

그렇지 않은 경우에는 일반 메서드가 있는 일반 클래스나 일시 중단 람다를 대신 사용하세요.

[YouTrack](https://youtrack.jetbrains.com/issue/KT-64821)을 통해 피드백을 남겨주시면 감사하겠습니다.

### 새로운 TypeScript 생성 스키마 {id="new-typescript-generation-schema"}
<secondary-label ref="js"/>

Kotlin 2.5.0에서는 TypeScript 생성을 전면 개편했습니다. 이제 JS IR 컴파일러에서 선언을 직접 생성하는 대신 별도의 Analysis API를 사용합니다. 이 변경 사항을 통해 두 가지 새로운 기능이 도입되었습니다.

* [Kotlin 타입 별칭을 TypeScript로 내보내기](#export-kotlin-type-aliases-to-typescript)
* [KDoc 주석을 TypeScript 선언 파일로 내보내기](#export-of-kdoc-comments-to-typescript-declaration-files)

새 TypeScript 스키마는 기본적으로 활성화되어 있습니다. 문제가 발생하는 경우 `gradle.properties` 파일에 다음을 추가하여 비활성화할 수 있습니다.

```properties
kotlin.js.generateRichTypeScriptDeclarations=false
```

새 TypeScript 생성 스키마를 비활성화하면 KDoc 및 타입 별칭 내보내기를 사용할 수 없습니다.

#### Kotlin 타입 별칭을 TypeScript로 내보내기 {id="export-kotlin-type-aliases-to-typescript"}
<primary-label ref="experimental-general"/>
<secondary-label ref="js"/>

가리키는 타입이 내보내기 가능한 타입인 경우, 이제 [타입 별칭(type alias)](type-aliases.md)에 [`@JsExport`](js-to-kotlin-interop.md#jsexport-annotation) 어노테이션을 지정할 수 있습니다. 컴파일러가 일치하는 TypeScript 타입 별칭을 생성하므로 긴 기본 타입을 반복하는 대신 Kotlin과 TypeScript에서 동일한 짧은 이름을 사용할 수 있습니다.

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

자세한 내용은 [`@JsExport` 어노테이션](js-to-kotlin-interop.md#jsexport-annotation)을 참고하세요.

#### KDoc 주석을 TypeScript 선언 파일로 내보내기 {id="export-of-kdoc-comments-to-typescript-declaration-files"}
<primary-label ref="experimental-opt-in"/>
<secondary-label ref="js"/>

Kotlin 2.5.0에서는 내보낸 Kotlin 선언의 [KDoc](kotlin-doc.md) 주석을 생성된 `.d.ts` 선언 파일로 복사하는 옵션을 도입합니다.

이전에는 선언 파일 생성 중에 모든 문서 주석이 유실되어 내보낸 API에 대한 설명이 TypeScript에 존재하지 않았습니다. 새 옵션을 활성화하면 TypeScript 라이브러리 사용자도 Kotlin 사용자와 마찬가지로 IDE에서 동일한 설명, 파라미터 설명 및 예제를 볼 수 있습니다.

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

`.d.ts` 선언 파일을 생성할 때 이제 문서가 유지됩니다.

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

### 명시적 넌너블 타입(definitely non-nullable types)으로의 캐스팅 지원 {id="support-for-casts-to-definitely-non-nullable-types"}
<secondary-label ref="js"/>

Kotlin 2.5.0은 이제 Kotlin/JS에서 `T & Any`와 같은 [명시적 넌너블 타입(definitely non-nullable types)](generics.md#definitely-non-nullable-types)으로의 캐스팅을 지원하여 이 동작을 Kotlin/JVM 및 Kotlin/Native와 일치시킵니다.

이전에는 Kotlin/JS에서 `null`을 넌너블 타입으로 캐스팅할 때 `ClassCastException`을 던졌기 때문에 공통 코드가 JS에서 다르게 동작할 수 있었습니다. 이제 `null` 값에 대한 캐스팅 실패 시 `NullPointerException`이 발생합니다.

```kotlin
fun <T> castToNonNull(value: T) = value as (T & Any)

fun main() {
    // NullPointerException 발생
    castToNonNull<String?>(null)
}
```

새로운 동작은 기본적으로 활성화됩니다. 이는 호환성을 깨뜨리는 변경 사항(breaking change)이므로, 이러한 캐스팅에 대해 `ClassCastException`을 캐치하는 코드가 있다면 업데이트하세요.

### 타입을 TypeScript `unknown`으로 내보내기 {id="export-types-as-typescript-unknown"}
<primary-label ref="experimental-opt-in"/>
<secondary-label ref="js"/>

Kotlin 2.5.0에서는 컴파일러가 `dynamic`, `Any` 및 암시적으로 내보내진 타입에 대해 `.d.ts` 선언 파일에서 TypeScript의 [`unknown`](https://www.typescriptlang.org/docs/handbook/release-notes/typescript-3-0.html#new-unknown-top-type) 타입을 생성할 수 있도록 하여 타입 안전성을 향상시킵니다.

이전에는 이러한 선언이 TypeScript 측에서 `any`로 표시되어 타입 검사가 비활성화되고 안전하지 않은 사용이 숨겨졌습니다. `unknown` 타입을 사용하면 TypeScript에서 사용 전에 값의 타입을 좁히도록(narrow) 요구하므로 런타임이 아닌 컴파일 타임에 오류가 드러납니다.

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

예를 들어, `@JsExport`가 지정된 다음 Kotlin 선언을 고려해 보세요.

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

### 0으로 나누는 정수 나눗셈 검사 {id="check-for-integer-division-by-zero"}
<primary-label ref="experimental-general"/>
<secondary-label ref="js"/>

Kotlin 2.5.0에서는 0으로 나누는 정수 나눗셈에 대한 새로운 검사를 도입하여 해당 연산 시 `ArithmeticException` 오류를 발생시킵니다. 이를 통해 Kotlin/JVM 및 Kotlin/Native 컴파일러가 이러한 경우를 처리하는 방식과 일관성을 유지합니다.

이전에는 JavaScript가 `1 / 0`을 `Infinity`로 평가하고 컴파일러가 비트 연산을 사용하여 결과를 잘라냈기 때문에, Kotlin/JS는 0으로 나눌 때 조용히 `0`을 반환했습니다. 그 결과 공통 코드가 JS에서 다른 결과를 낼 수 있었고 오류가 눈에 띄지 않았습니다.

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

Kotlin 2.5.0은 Gradle 8.14부터 9.8.1까지 완벽하게 호환됩니다. 최신 Gradle 릴리스 버전까지도 사용할 수 있습니다. 다만 최신 버전을 사용할 경우 지원 중단 경고가 발생할 수 있으며 일부 새로운 Gradle 기능이 작동하지 않을 수 있습니다.

### 최소 지원 AGP 버전이 8.8.2로 상향됨 {id="minimum-supported-agp-version-bumped-to-8-8-2"}
<secondary-label ref="gradle"/>

Kotlin 2.5.0부터 지원되는 최소 Android Gradle 플러그인(AGP) 버전은 8.8.2입니다.

### 새로운 Kotlin 설정 플러그인 {id="new-kotlin-settings-plugin"}
<secondary-label ref="gradle"/>

Kotlin 2.5.0에서는 Gradle을 위한 새로운 Kotlin 설정(settings) 플러그인을 도입합니다. 이 플러그인은 상위 Gradle 프로젝트와 하위 프로젝트 전체에서 공통 설정을 더 쉽게 구성할 수 있도록 해줍니다.

초기 버전은 실험적인 [Node.js 툴체인 서비스](#new-node-js-toolchain-provisioning)만 지원합니다. 향후 Kotlin 릴리스에서 더 많은 기능에 대한 지원이 추가될 예정입니다.

Kotlin 설정 플러그인을 사용하려면 `settings.gradle(.kts)` 파일에 다음을 추가하세요.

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

Kotlin 2.5.0에서는 [미사용 반환값 검사기(unused return value checker)](unused-return-value-checker.md) 구성을 위한 `returnValueCheckerMode` 및 `returnValueCheckerModeForTests` Gradle DSL 프로퍼티를 도입합니다.

`returnValueCheckerMode` 프로퍼티는 메인 소스 세트에 대해 검사기가 사용하는 모드를 제어합니다. `returnValueCheckerModeForTests`를 사용하여 메인이 아닌 소스 세트에 대해 검사기를 별도로 구성할 수 있습니다. 예를 들어 대규모 프로젝트에서 이 기능을 도입하는 동안 테스트에 대해서는 검사기를 비활성화할 수 있습니다.

`returnValueCheckerModeForTests` 프로퍼티를 설정하지 않으면 `returnValueCheckerMode` 프로퍼티의 값을 사용합니다.

검사기가 사용하는 모드를 변경하려면 `build.gradle.kts` 파일에 다음을 추가하세요.

```kotlin
import org.jetbrains.kotlin.gradle.ExperimentalKotlinGradlePluginApi
import org.jetbrains.kotlin.gradle.dsl.ReturnValueCheckerMode

@OptIn(ExperimentalKotlinGradlePluginApi::class)
kotlin {
    // 메인 소스 세트에 전체 모드 사용
    returnValueCheckerMode = ReturnValueCheckerMode.Full

    // 메인이 아닌 소스 세트에 검사기 비활성화
    returnValueCheckerModeForTests = ReturnValueCheckerMode.Disabled
}
```

## Build tools API {id="build-tools-api"}

Kotlin 2.5.0에서는 Kotlin Gradle 플러그인이 Kotlin/JS, Kotlin/Wasm 및 Kotlin 메타데이터 타깃에 대해 빌드 도구 API(BTA, Build Tools API)를 기본적으로 사용합니다. 또한 BTA는 전체 빌드 세션 동안 컴파일러 캐시를 유지합니다.

### Kotlin/JS, Kotlin/Wasm, Kotlin 메타데이터에서 기본 활성화 {id="kotlin-js-kotlin-wasm-kotlin-metadata-enabled-by-default"}

Kotlin 2.4.20에서는 BTA가 [Kotlin/JS, Kotlin/Wasm 및 Kotlin 메타데이터에서 사용 가능](whatsnew2420.md#support-for-kotlin-js-kotlin-wasm-and-kotlin-metadata)해졌습니다.

Kotlin 2.5.0에서는 Kotlin Gradle 플러그인의 Kotlin/JS, Kotlin/Wasm 및 Kotlin 메타데이터 타깃이 이제 기본적으로 BTA를 사용합니다.

이 변경 사항으로 인해 문제가 발생하는 경우 다음 Gradle 프로퍼티를 사용하여 각 타깃을 비활성화할 수 있습니다.

```properties
kotlin.wasm.runViaBuildToolsApi=false
kotlin.js.runViaBuildToolsApi=false
kotlin.metadata.runViaBuildToolsApi=false
```

### 전체 빌드 세션 동안 유지되는 컴파일러 캐시 {id="compiler-caches-persist-for-the-entire-build-session"}

Kotlin 2.5.0부터 BTA와 Kotlin Gradle 플러그인은 전체 빌드 세션 동안 컴파일러 캐시를 유지합니다. 이전에는 세션 내에서 각 빌드 작업이 끝난 후 캐시를 지웠습니다.

이 변경 사항은 컴파일 속도를 높일 수 있지만 빌드 세션 동안 메모리 사용량이 약간 증가합니다. Ktor 프로젝트를 대상으로 한 벤치마크에서는 이 변경 사항을 통해 컴파일 속도가 5–10% 빨라졌습니다(이전 평균 22초에서 20초로 단축). Kotlin/Native는 Kotlin 데몬을 사용하지 않으므로, 이 벤치마크에서는 Kotlin/Native 작업을 제외한 모든 `compile*` 태스크를 실행했습니다.

이로 인해 프로젝트에 메모리 압박이 발생하는 경우, [Kotlin 데몬의 힙 크기를 늘리세요](kotlin-daemon.md#memory-management).

문제가 발생하면 [YouTrack](https://kotl.in/issue)에 보고해 주세요.

## Kotlin 컴파일러 {id="kotlin-compiler"}

Kotlin 2.5.0은 `klib` 컴파일 중 함수 인라인화(inlining)에 대한 추가적인 개선 사항을 제공하며 타입 추론(type inference) 성능을 향상시킵니다.

### klib 컴파일 중 일관된 모듈 간 함수 인라인화 {id="consistent-cross-module-function-inlining-during-klib-compilation"}
<secondary-label ref="compiler"/>

Kotlin 2.4.0에서는 `klib` 컴파일 중에 [Kotlin/Native, Kotlin/JS, Kotlin/Wasm 전반에 걸친 일관된 모듈 내 함수 인라인화](whatsnew24.md#consistent-intra-module-function-inlining-during-klib-compilation)를 활성화했습니다. 서로 다른 Kotlin 플랫폼 간에 일관된 함수 인라인화를 지원하면 호환성 보장을 유지하기가 더 쉬워집니다.

또한 Kotlin 2.4.0에는 `klib` 컴파일 중 **모듈 간(cross-module)** 인라인화 지원이 도입되어 프로젝트의 모든 인라인 함수가 일관되게 인라인화되도록 보장했습니다. Kotlin 2.5.0부터는 이 모듈 간 인라인화가 기본으로 활성화됩니다.

이 기능 사용 중 예상치 못한 문제가 발생하는 경우, 다음 커맨드라인 컴파일러 옵션을 사용하여 비활성화할 수 있습니다.

```bash
-Xklib-ir-inliner=disabled
```

피드백이 있거나 문제를 발견하시면 [YouTrack](https://kotl.in/issue)에 보고해 주시기 바랍니다.

### Gradle 및 Maven 프로젝트를 위한 컴파일러 참조 인덱스(CRI) {id="compiler-reference-index-for-gradle-and-maven-projects"}
<secondary-label ref="compiler"/>

Kotlin 2.5.0부터 Kotlin Gradle 및 Maven 플러그인은 컴파일러 참조 인덱스(CRI, compiler reference index)를 기본으로 생성합니다. 이 인덱스는 대규모 저장소에서 IntelliJ IDEA의 검색 기능을 더 효율적으로 만들어 주며, 가장 오래 걸리는 검색 작업의 소요 시간을 줄여 줍니다.

기존에는 선언부(declaration)의 사용 위치를 찾기 위해 IntelliJ IDEA가 프로젝트 내에서 해당 선언의 이름이 포함된 모든 파일을 분석했습니다. 여기에는 이름만 같고 무관한 선언을 참조하는 파일까지 검색 대상에 포함되었습니다. 이제 Kotlin 컴파일러는 빌드 중에 어떤 파일이 어떤 선언을 참조하는지 기록하고, 이 데이터를 CRI로 저장합니다. IntelliJ IDEA는 이 인덱스를 사용하여 사용 위치가 포함될 수 없는 파일을 검색 대상에서 제외합니다. 이는 검색 결과에는 영향을 주지 않으면서 검색 속도를 크게 향상시킬 수 있습니다. 벤치마크에 따르면 프로젝트 크기에 따라 검색 시간이 최대 78.7%까지 단축될 수 있습니다.

Kotlin은 Kotlin/JVM 컴파일에 대해서만 CRI 생성을 지원합니다. CI에서 실행되는 빌드를 제외하고 기본적으로 활성화되어 있습니다. 따라서 멀티플랫폼 프로젝트에서 CRI 지원 범위는 JVM 타깃으로 제한됩니다. Maven 프로젝트에서 CRI를 생성하려면 [증분 컴파일(incremental compilation)](maven-kotlin-compiler.md#enable-incremental-compilation)도 필요합니다.

CRI 생성을 명시적으로 활성화하거나 비활성화하려면 `kotlin.compiler.generateCompilerRefIndex` Gradle 프로퍼티를 `true` 또는 `false`로 설정하세요.

### 타입 추론 성능 개선 {id="improved-type-inference-performance"}
<primary-label ref="experimental-general"/>
<secondary-label ref="compiler"/>

Kotlin 2.5.0에서는 타입 추론 중 생성되는 제약 조건(constraints)의 수를 줄여 컴파일러 성능을 향상시켰습니다. 이전에는 복잡한 제네릭 코드가 과도한 제약 조건을 생성하여 컴파일이나 IDE 분석이 멈추는(hang) 현상이 발생할 수 있었습니다. 이번 변경 사항은 특정 엣지 케이스, 특히 빌더 추론(builder inference)이나 특이한 경계를 가진 복잡한 플랫폼 타입이 포함된 경우의 타입 추론에 영향을 줄 수 있습니다. 그 결과 컴파일러가 다른 타입을 추론하거나, 다른 오버로드를 선택하거나, 다른 진단(diagnostics) 결과를 보고할 수 있습니다. 이러한 차이는 본 개선 작업의 일환으로 발생하는 예상된 동작입니다.

이 기능은 기본적으로 활성화되어 있습니다. 이전 타입 추론 동작으로 되돌리려면 `-XXLanguage:-EliminateSecondKindIncorporation` 컴파일러 옵션을 사용하세요.

관련 피드백은 [YouTrack](https://youtrack.jetbrains.com/issue/KT-85879)을 통해 공유해 주시기 바랍니다.

## Kotlin 컴파일러 플러그인 {id="kotlin-compiler-plugins"}

Kotlin 2.5.0은 Lombok 컴파일러 플러그인의 Kotlin 클래스 지원을 개선하고, kapt 플러그인에 실험적인 Java 스텁(stub) 직접 생성 방식을 도입했습니다.

### Lombok: Kotlin 클래스 지원 개선 {id="lombok-improved-support-for-kotlin-classes"}

Kotlin 2.5.0은 Lombok 컴파일러 플러그인의 Kotlin 클래스 지원을 확장하여, 다음과 같은 기능과 함께 플러그인의 안정성 수준을 [Beta](components-stability.md#stability-levels-explained) 상태에 가깝게 끌어올렸습니다.

* **단일 Kotlin 클래스에 여러 애너테이션 적용 가능**: 이제 동일한 Kotlin 클래스에 여러 Lombok 애너테이션을 함께 적용할 수 있습니다. 여러 애너테이션이 컴패니언 객체(companion object) 내에 선언을 생성하는 경우, 플러그인은 이를 단일 컴패니언 객체로 병합합니다.
* **Kotlin 클래스에 대한 접근 수준 강제**: `AccessLevel.PROTECTED`(예: `@Log` 또는 `@NoArgsConstructor`에서 사용)가 이제 Kotlin의 `protected` 가시성으로 매핑되어, 생성된 선언이 애너테이션이 적용된 클래스 및 해당 서브클래스 내에서만 접근 가능하도록 유지됩니다. Kotlin에는 패키지 프라이빗(package-private) 가시성이 없으므로, `AccessLevel.MODULE` 또는 `AccessLevel.PACKAGE`를 사용하면 이제 컴파일러 에러가 발생합니다.
* **Java와 호환되는 `@EqualsAndHashCode` 시맨틱**:
  * **`canEqual()`을 통한 계층 간 대칭적 동등성(Symmetric hierarchy equality)**: open, abstract, sealed 클래스뿐만 아니라 Any 이외의 상위 타입을 가진 클래스에 대해 플러그인이 `equals()` 및 `hashCode()`와 함께 `canEqual()` 함수를 생성하므로, 서브클래스 전반에 걸쳐 동등성 검사가 대칭적으로 유지됩니다.
  * **구분된 null 해싱**: 생성된 `hashCode()` 함수는 null 프로퍼티에 전용 상수를 할당하여 0이나 빈 문자열과 같은 제로 해시(zero-hash) 값과의 해시 충돌을 방지합니다.
* **`lombok.fieldDefaults.defaultPrivate` 지원**: `lombok.config` 구성 파일에서 `lombok.fieldDefaults.defaultPrivate` 옵션을 `true`로 설정하면 플러그인은 명시적 가시성 수정자가 없는 Java 필드를 비공개(private)로 취급하므로, Kotlin 코드는 생성된 getter와 setter를 통해 해당 필드에 접근하게 됩니다.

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

이러한 업데이트는 Kotlin 클래스에 Lombok 애너테이션을 직접 적용하는 지원을 도입했던 Kotlin 2.4.20의 변경 사항을 기반으로 구축되었습니다. 지원 대상 애너테이션은 다음과 같습니다.

* `@NoArgsConstructor`
* `@ToString`
* `@EqualsAndHashCode`
* `lombok.extern` 패키지의 로거 애너테이션(`@Slf4j`, `@Log`, `@CommonsLog`, `@Flogger`, `@JBossLog`, `@Log4j`, `@Log4j2`, `@XSlf4j`)

자세한 내용과 구성 옵션은 [Lombok 플러그인 문서](lombok.md)를 참조하세요.

### kapt: Java 스텁 생성을 위한 새로운 방식 {id="kapt-new-scheme-for-generating-java-stubs"}
<primary-label ref="experimental-opt-in"/>
<secondary-label ref="compiler"/>

Java 스텁을 생성하기 위해 [kapt](kapt.md) 컴파일러 플러그인은 현재 중간 표현(intermediate representation)으로 JCTree API를 사용합니다. 이 API는 하위 호환성을 보장하지 않으며, 특히 타입에 대한 올바른 스텁을 생성하는 과정을 복잡하게 만듭니다.

Kotlin 2.5.0에서는 Java 소스를 직접 작성하는 새로운 스텁 생성 방식을 도입했습니다. 새로운 직접 생성 방식을 사용해 보려면 `stubGenerationScheme` 옵션을 구성하세요.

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

이 새로운 옵션은 [실험적(Experimental)](components-stability.md#stability-levels-explained) 기능이며, 기존 JCTree 방식이 기본값으로 유지됩니다. 향후 릴리스에서는 `direct`를 기본 방식으로 전환하고 `JCTree` 의존성을 점진적으로 지원 중단(deprecate)할 계획입니다.

피드백이 있으시면 이슈 트래커인 [YouTrack](https://kotl.in/issue)을 통해 전달해 주시기 바랍니다.

## 호환성을 깨뜨리는 변경 사항 및 지원 중단 {id="breaking-changes-and-deprecations"}

이 섹션에서는 중요한 호환성을 깨뜨리는 변경 사항(breaking changes)과 지원 중단(deprecations)을 안내합니다. 전체 개요는 [호환성 가이드](compatibility-guide-25.md)를 참조하세요.

* Kotlin 2.5.0에서는 Kotlin 컴파일러 실행에 필요한 최소 JDK 버전을 JDK 8에서 JDK 17로 상향 조정하기 위한 다음 단계로 컴파일 에러를 도입합니다. 개발 속도를 높이고 최신 Java 버전이 필요한 새 라이브러리를 컴파일러에서 사용할 수 있도록 지원하기 위해 최소 요구 JDK 버전을 상향하고 있습니다. JDK 17은 장기 지원(LTS) 기간을 가지며 최신 버전의 Gradle 및 Maven과의 호환성을 유지하는 데 도움이 됩니다. 이 에러는 `-Xallow-pre-17-runtime-jdk` 컴파일러 옵션을 사용하여 건너뛸 수 있습니다. 이 옵션은 JDK 17이 필수가 되는 Kotlin 2.5.20에서 제거될 예정입니다.

  프로젝트 업그레이드 중 문제가 발생하면 [YouTrack](https://kotl.in/issue)에 경험을 공유하거나 Kotlin Slack에서 개발자에게 직접 문의하세요. [초대 요청](https://surveys.jetbrains.com/s3/kotlin-slack-sign-up?_gl=1*ju6cbn*_ga*MTA3MTk5NDkzMC4xNjQ2MDY3MDU4*_ga_9J976DJZ68*MTY1ODMzNzA3OS4xMDAuMS4xNjU4MzQwODEwLjYw)을 통해 [#compiler](https://kotlinlang.slack.com/archives/C7L3JB43G) 채널에 참여할 수 있습니다.
* Kotlin 2.5.0부터 [GitHub Releases](https://github.com/jetbrains/kotlin/releases) 및 [Maven Central](https://repo.maven.apache.org/maven2/org/jetbrains/kotlin/kotlin-native-prebuilt/)의 Kotlin/Native 사전 빌드 아카이브는 동일한 명명 규칙 `kotlin-native-prebuilt-<version>-<platform>`을 따릅니다. Kotlin 2.6.0부터 Kotlin/Native는 이 명명 규칙만을 단독으로 사용합니다. GitHub에서 이러한 아티팩트를 직접 다운로드하는 스크립트가 있다면 새로운 아카이브 이름을 사용하도록 업데이트하세요.
* Kotlin 2.5.0부터 컴파일러는 [`-language-version=2.0` 및 `-language-version=2.1`을 더 이상 지원하지 않습니다](compatibility-guide-25.md#drop-support-for-language-version-2-0).
* Kotlin 2.5.0부터 Android Gradle 플러그인(AGP)과의 직접 통합이 무조건적으로 지원 중단됩니다. AGP 8.x를 포함하여 어떤 AGP 버전을 사용하든 지원 중단 경고가 표시됩니다.
  * `kotlin-android` 플러그인을 사용하는 경우 AGP 9.0 이상으로 업데이트하고 대신 [기본 제공되는 Kotlin 지원](https://developer.android.com/build/migrate-to-built-in-kotlin)을 사용하세요.
  * Kotlin Multiplatform 프로젝트에서 `com.android.application` 및 `com.android.library` 플러그인과 함께 `androidTarget` 블록을 사용하는 경우, AGP 9.0 이상으로 업데이트하세요. 라이브러리 모듈의 경우 [Google의 Android 타깃용 플러그인](https://kotlinlang.org/docs/multiplatform/multiplatform-compatibility-guide.html#migrate-to-google-s-plugin-for-android-targets)으로 마이그레이션하고 `androidTarget` 블록의 이름을 `android`로 변경하세요.
* Kotlin 2.5.0에서 컴파일러는 Kotlin/Wasm의 외부 인터페이스(external interface)에 있는 동반 객체에 대해 별도의 `COMPANION_OBJECT_IN_EXTERNAL_INTERFACE` 에러를 보고합니다. 동반 객체에 대해 `NESTED_CLASS_IN_EXTERNAL_INTERFACE`를 억제(suppress)하고 있었다면, 억제 대상을 `COMPANION_OBJECT_IN_EXTERNAL_INTERFACE`로 변경하세요. 이러한 동반 객체를 참조하면 빈 JavaScript 객체가 생성됩니다. 이 동작을 유지하려면 해당 인터페이스에 `@JsName("Object")` 애너테이션을 추가하세요.
* `watchosArm32` Kotlin/Native 타깃의 지원 중단 수준이 에러로 상향되었습니다.
* 지원 중단된 `macosX64`, `tvosX64`, `watchosX64` 타깃을 처리할 때 컴파일러가 이제 에러를 발생시킵니다.
* Kotlin 2.5.0부터 Kotlin/Native 컴파일러는 호스트로서 Intel 칩(x86_64) 기반 macOS를 더 이상 지원하지 않습니다. Apple 타깃용으로 빌드하려면 Apple silicon(ARM64) 기반 macOS 호스트를 사용하거나 이전 Kotlin 버전을 유지해야 합니다.
* Kotlin 2.5.0부터 Android NDK 타깃인 `androidNativeArm32`, `androidNativeArm64`, `androidNativeX86`, `androidNativeX64`가 [지원 중단](compatibility-guide-25.md#deprecate-android-ndk-targets)되었습니다. 이 타깃들은 한동안 적극적으로 개발되지 않았으며 사용자층도 적습니다. Kotlin 2.5.0–2.6.0 릴리스 주기에 걸쳐 모든 Android NDK 타깃을 점진적으로 지원 중단하고 최종적으로 지원을 제거할 계획입니다.
* Kotlin 2.5.0부터 컴파일러는 1.6.0 이전 컴파일러 버전(ABI 버전 1.5.0 이하)에서 생성된 `klib` 아티팩트를 더 이상 소비하지 않습니다. 프로젝트가 이러한 아티팩트에 의존하고 있다면, 라이브러리를 업데이트하거나 지원되는 컴파일러 버전으로 다시 컴파일하세요.

  이 변경 사항은 호환성 보장 정책에 영향을 미치지 않습니다. klib 기반 컴파일러(Kotlin/Native, Kotlin/JS, Kotlin/Wasm)는 컴파일러 버전 1.9.20 이상에 대해 [`klib` 아티팩트의 하위 호환성](kotlin-evolution-principles.md#kotlin-klib-binaries)을 여전히 보장합니다.

## 보안 취약점 패치 {id="security-vulnerability-fixes"}

> Kotlin 및 그 에코시스템 전반의 보안 수정 사항을 한곳에서 추적하려면 새로운 [Kotlin Security 뉴스레터](https://kotlinlang.org/security-newsletter/)를 구독하세요.
> 자세한 내용은 [블로그 게시물](https://blog.jetbrains.com/kotlin/2026/11/introducing-the-kotlin-security-newsletter/)을 참조하세요.
>
{style="note"}

Kotlin 2.5.0 기준:

* 4건의 보안 이슈를 수정했습니다. 자세한 내용은 [보안 공보(Security Bulletin)](https://www.jetbrains.com/privacy-security/issues-fixed/?product=Kotlin)를 참조하세요. 보안 공보는 일반적으로 릴리스 날짜 며칠 후에 게시됩니다.
* 알려진 취약점을 해결하기 위해 7개의 서드파티 의존성을 업데이트했습니다. 자세한 내용은 [GitHub 릴리스](https://github.com/JetBrains/kotlin/releases/tag/v2.5.0)를 참조하세요.

## 문서 업데이트 {id="documentation-updates"}

Kotlin 에코시스템에서 다음과 같은 문서 변경 사항이 적용되었습니다.

* [Kotlin 도구 체인을 사용하여 Kotlin Multiplatform 애플리케이션 생성 및 게시](https://kotlinlang.org/docs/multiplatform/kotlin-toolchain.html) – 멀티플랫폼 앱을 빌드하고 게시하는 새로운 튜토리얼을 확인하세요.
* [Jetpack Compose 앱을 Kotlin Multiplatform으로 마이그레이션하기](https://kotlinlang.org/docs/multiplatform/migrate-from-android.html) – AGP 9.1.1 기반의 Android 앱을 마이그레이션하기 위한 업데이트된 튜토리얼을 확인하세요.
* Compose Multiplatform 업데이트:
  * [PDF 파일 표시](https://kotlinlang.org/docs/multiplatform/compose-pdf.html) – Compose Multiplatform 앱에서 PDF 문서를 렌더링하는 방법을 알아봅니다.
  * [콘텐츠 공유](https://kotlinlang.org/docs/multiplatform/compose-share-feature.html) – 각 플랫폼의 기본 공유 기능을 사용하여 앱에서 콘텐츠를 공유하는 방법을 알아봅니다.
  * [WebGL 상호 운용성](https://kotlinlang.org/docs/multiplatform/compose-webgl-interop.html) – 웹용 Compose Multiplatform과 WebGL 콘텐츠를 결합하는 방법을 살펴봅니다.
  * [AppCDS 및 AOT를 통한 시작 시간 단축](https://kotlinlang.org/docs/multiplatform/compose-native-distribution.html#improving-startup-time-with-appcds-and-aot) – AppCDS 및 AOT(Ahead-Of-Time) 컴파일을 통해 데스크톱 앱의 시작 속도를 높여 봅니다.
  * 콘텐츠에 맞게 Compose 뷰 크기 자동 조정 – Compose 뷰를 [SwiftUI](https://kotlinlang.org/docs/multiplatform/compose-swiftui-integration.html#size-compose-views-to-fit-their-content) 또는 [UIKit](https://kotlinlang.org/docs/multiplatform/compose-uikit-integration.html#size-compose-views-to-fit-their-content)에 임베드할 때 크기를 자동으로 조정하는 방법을 알아봅니다.
  * [탭 탐색 및 키보드 포커스](https://kotlinlang.org/docs/multiplatform/compose-desktop-tabbing.html) – 데스크톱용 Compose Multiplatform에서 키보드 포커스 및 탭 탐색을 관리하는 방법을 알아봅니다.
  * [이미지 및 인앱 아이콘](https://kotlinlang.org/docs/multiplatform/compose-desktop-images.html) – 데스크톱용 Compose Multiplatform에서 이미지와 아이콘을 다루는 방법을 알아봅니다.
* [Kotlin 백엔드 개발에 대한 FAQ](jvm-backend-faq.md) – Maven을 사용한 Kotlin 백엔드 애플리케이션 빌드, 테스트, 배포에 대한 자주 묻는 질문의 답변을 확인하세요.
* [`kotlin-jpa`](kotlin-jpa-plugin.md) 및 [`kotlin-spring`](kotlin-spring-plugin.md) 컴파일러 플러그인 – JPA 및 Spring에 맞게 Kotlin 프로젝트를 구성하는 방법을 알아봅니다.
* [Kotlin에서 Java 호출하기](java-interop.md) – 업데이트된 지침과 함께 Kotlin에서 Java 코드를 호출하는 방법을 알아봅니다.
* [AI와 함께하는 Kotlin](kotlin-with-ai.md) – Kotlin으로 AI 기반 애플리케이션을 구축하는 방법과 Kotlin 개발을 돕는 데 AI를 활용하는 방법을 알아봅니다.
* [Kotlin 개발을 위한 AI 도구](ai-for-development.md) – 대화형 개발, AI 에이전트, JetBrains Air를 포함한 대규모 에이전트 오케스트레이션을 위한 AI 도구를 살펴봅니다.
* [Kotlin AI skills](kotlin-ai-skills.md) – AI 에이전트가 Kotlin 관련 작업을 보다 안정적으로 수행할 수 있도록 돕는 재사용 가능한 지침을 사용해 봅니다.
* [Swift export를 사용한 Swift와의 상호 운용성](native-swift-export.md) – 최신 Swift export 기능을 살펴보고 관용적인 방식으로 Swift에서 Kotlin 코드를 호출하는 방법을 알아봅니다.
* [Kotlin/JS 프로젝트 설정](js-project-setup.md) 및 [Kotlin/JS에서 테스트 실행](js-running-tests.md) – 브라우저를 구성하고 브라우저 테스트를 위한 새로운 DSL을 사용하는 방법을 알아봅니다.
* [Kotlin/JS 컴파일러 기능](js-ir-compiler.md) – Kotlin/JS 컴파일러가 성능, 크기 및 개발 속도 측면에서 코드를 최적화하는 방법을 알아봅니다.
* [리플렉션(Reflection)](reflection.md) – 런타임에 프로그램 구조를 검사하여 프로퍼티를 읽고, 함수를 호출하고, 인스턴스를 생성하는 방법을 알아봅니다.
* [Enum 클래스](enum-classes.md) – Kotlin enum 클래스를 언제 어떻게 사용하는지 알아봅니다.
* [비동기 제어 흐름과 중단 함수](async-programming.md) – 비동기 제어 흐름에 대한 다양한 접근 방식을 살펴보고 중단 함수(suspending function)를 통해 이를 순차적인 스타일로 표현하는 방법을 알아봅니다.
* [코루틴 및 플로우 – 튜토리얼](coroutines-and-flows-tutorial.md) – 기사를 불러오는 애플리케이션을 만들어 보며 Kotlin 코루틴과 플로우의 기초를 배웁니다.
* [KSP가 Kotlin 코드를 모델링하는 방법](ksp-kotlin-model.md) – 프로세서가 탐색할 수 있는 심볼 계층 구조로 KSP가 소스 코드를 표현하는 방식을 살펴봅니다.
* 직렬화(Serialization) 포맷 – [커스텀 직렬화 포맷](https://kotlinlang.org/docs/serialization-custom-formats.html)을 생성하고 [CBOR](https://kotlinlang.org/docs/serialization-cbor.html) 및 [ProtoBuf](https://kotlinlang.org/docs/serialization-protobuf.html) 포맷을 다루는 방법을 알아봅니다.
* Ktor 업데이트:
  * [HTTP/3 지원](https://ktor.io/docs/server-http3.html) – HTTP/3을 통해 Ktor 애플리케이션을 서빙하는 방법을 알아봅니다.
  * [타입 안전한 인증](https://ktor.io/docs/server-typed-auth.html) 및 [타입 안전한 세션 인증](https://ktor.io/docs/server-typed-session-auth.html) – 타입 안전한 인증 API를 통해 라우트를 보호하는 방법을 알아봅니다.
  * [타입 안전한 OAuth 2.0 플로우](https://ktor.io/docs/server-oauth2-flows.html) – Ktor 서버에서 타입 안전한 API로 OAuth 2.0 플로우를 구현합니다.
  * [OpenID Connect](https://ktor.io/docs/server-oidc.html) – Ktor에서 OpenID Connect를 사용하여 사용자를 인증하는 방법을 알아봅니다.
* Exposed 업데이트:
  * [JDBC DAO에서 R2DBC DAO로 마이그레이션하기](https://www.jetbrains.com/help/exposed/migrating-from-jdbc-to-r2dbc-dao.html) – DAO 코드를 JDBC에서 R2DBC로 마이그레이션하는 방법을 알아봅니다.
  * [DAO CRUD 작업](https://www.jetbrains.com/help/exposed/dao-crud-operations.html) – DAO 관련 주제에서 JDBC와 함께 R2DBC 전용 예제를 확인하세요.