[//]: # (title: Kotlin 2.3.0의 새로운 기능)

<web-summary>새로운 언어 기능, Kotlin Multiplatform, JVM, Native, JS, Wasm 업데이트, 그리고 Gradle 및 Maven 빌드 툴 지원을 다루는 Kotlin 2.3.0 릴리스 노트를 확인해 보세요.</web-summary>

_[출시일: 2025년 12월 16일](releases.md#release-history)_

<tldr>
    <p>버그 수정 릴리스인 2.3.10에 대한 자세한 내용은 <a href="https://github.com/JetBrains/kotlin/releases/tag/v2.3.10">변경 로그(changelog)</a>를 참조하세요.</p>
</tldr>

Kotlin 2.3.0이 출시되었습니다! 주요 하이라이트는 다음과 같습니다.

* **언어**: [더 많은 안정화 및 기본 활성화된 기능, 미사용 반환값 검사기(unused return value checker), 명시적 백킹 필드(explicit backing fields), 컨텍스트 감지형 확인(context-sensitive resolution) 개선](#language).
* **Kotlin/JVM**: [Java 25 지원](#kotlin-jvm-support-for-java-25).
* **Kotlin/Native**: [Swift export를 통한 상호 운용성 향상, 릴리스 태스크의 빌드 시간 단축, C 및 Objective-C 라이브러리 임포트 베타 제공](#kotlin-native).
* **Kotlin/Wasm**: [기본 활성화된 완전한 이름(FQN) 및 새로운 예외 처리 제안, Latin-1 문자를 위한 새로운 컴팩트 스토리지 도입](#kotlin-wasm).
* **Kotlin/JS**: [새로운 실험적 suspend 함수 export, `LongArray` 표현 방식 개선, 통합된 companion object 접근 등](#kotlin-js).
* **Gradle**: [Gradle 9.0과의 호환성 및 생성된 소스를 등록하기 위한 새로운 API](#gradle).
* **Compose 컴파일러**: [축소(minified)된 Android 애플리케이션을 위한 스택 추적](#compose-compiler-stack-traces-for-minified-android-applications).
* **표준 라이브러리**: [안정화된 시간 측정 기능 및 향상된 UUID 생성 및 파싱](#standard-library).

이 비디오에서도 업데이트에 대한 개요를 확인할 수 있습니다.

<video src="https://www.youtube.com/v/_6PSSkqwbp8" title="Hands-on with Kotlin 2.3"/>

> Kotlin 릴리스 주기에 대한 자세한 내용은 [Kotlin 릴리스 프로세스](releases.md)를 참조하세요.
> 
{style="tip"}

## IDE 지원 {id="ide-support"}

Kotlin 2.3.0을 지원하는 Kotlin 플러그인은 IntelliJ IDEA 및 Android Studio의 최신 버전에 번들로 포함되어 있습니다.
IDE에서 Kotlin 플러그인을 별도로 업데이트할 필요는 없습니다.
빌드 스크립트에서 [Kotlin 버전을 2.3.0으로 변경](releases.md#update-to-a-new-kotlin-version)하기만 하면 됩니다.

자세한 내용은 [새 릴리스로 업데이트하기](releases.md#update-to-a-new-kotlin-version)를 참조하세요.

## 언어 {id="language"}

Kotlin 2.3.0은 기능 안정화에 초점을 맞추었으며, 미사용 반환값을 감지하는 새로운 메커니즘을 도입하고 컨텍스트 감지형 확인(context-sensitive resolution)을 개선했습니다.

### 안정화된 기능 {id="stable-features"}

이전 Kotlin 릴리스에서 실험적(Experimental) 및 베타(Beta)로 도입되었던 여러 새로운 언어 기능이 Kotlin 2.3.0에서 [안정화(Stable)](components-stability.md#stability-levels-explained) 단계로 전환되었습니다.

* [중첩된 타입 별칭(nested type aliases) 지원](whatsnew22.md#support-for-nested-type-aliases)
* [`when` 표현식을 위한 데이터 흐름 기반 완전성 검사(exhaustiveness checks)](whatsnew2220.md#data-flow-based-exhaustiveness-checks-for-when-expressions)

### 기본 활성화된 기능 {id="features-enabled-by-default"}

Kotlin 2.3.0에서는 [명시적 반환 타입이 있는 표현식 본문에서의 `return` 문](whatsnew2220.md#support-for-return-statements-in-expression-bodies-with-explicit-return-types) 지원이 이제 기본적으로 활성화됩니다.

[Kotlin 언어 기능 및 제안 전체 목록 보기](kotlin-language-features-and-proposals.md).

### 미사용 반환값 검사기 {id="unused-return-value-checker"}
<primary-label ref="experimental-general"/>

Kotlin 2.3.0에서는 반환 결과가 무시되는 문제를 방지하기 위해 미사용 반환값 검사기(unused return value checker)를 도입했습니다.
이 검사기는 표현식이 `Unit`이나 `Nothing` 이외의 값을 반환하고, 이 값이 함수로 전달되거나 조건문에서 확인되거나 달리 사용되지 않는 경우 경고를 표시합니다.

이 검사기는 함수 호출이 유의미한 결과를 생성했음에도 조용히 무시되어 예기치 않은 동작이나 추적하기 어려운 문제로 이어지는 버그를 잡아내는 데 유용합니다.

> 검사기는 `++` 및 `--`와 같은 증감 연산에서 반환된 값은 무시합니다.
>
{style="note"}

다음 예제를 살펴보세요.

```kotlin
fun formatGreeting(name: String): String {
    if (name.isBlank()) return "Hello, anonymous user!"
    if (!name.contains(' ')) {
        // 검사기가 이 결과가 무시되었다는 경고를 보고합니다.
        "Hello, " + name.replaceFirstChar(Char::titlecase) + "!"
    }
    val (first, last) = name.split(' ')
    return "Hello, $first! Or should I call you Dr. $last?"
}
```

이 예제에서는 문자열이 생성되었지만 전혀 사용되지 않으므로, 검사기가 이를 무시된 결과로 보고합니다.

이 기능은 [실험적(Experimental)](components-stability.md#stability-levels-explained) 기능입니다.
사용하려면 빌드 파일에 다음 컴파일러 옵션을 추가하세요.

<tabs group="build-system">
<tab title="Gradle" group-key="gradle">

```kotlin
kotlin {
    compilerOptions {
        freeCompilerArgs.add("-Xreturn-value-checker=check")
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
                    <arg>-Xreturn-value-checker=check</arg>
                </args>
            </configuration>
        </plugin>
    </plugins>
</build>
```

</tab>
</tabs>

이 옵션을 설정하면 Kotlin 표준 라이브러리의 대부분의 함수와 같이 표시된(marked) 표현식에서 반환된 결과가 무시될 때만 검사기가 경고를 보고합니다.

자신의 함수를 표시하려면, `@MustUseReturnValues` 어노테이션을 사용하여 검사기가 무시된 반환값을 보고하도록 할 범위를 지정하면 됩니다.

예를 들어 파일 전체를 지정할 수 있습니다.

```kotlin
// 이 파일의 모든 함수와 클래스를 표시하여 검사기가 사용되지 않은 반환값을 보고하도록 합니다.
@file:MustUseReturnValues

package my.project

fun someFunction(): String
```

또는 특정 클래스를 지정할 수도 있습니다.

```kotlin
// 이 클래스의 모든 함수를 표시하여 검사기가 사용되지 않은 반환값을 보고하도록 합니다.
@MustUseReturnValues
class Greeter {
    fun greet(name: String): String = "Hello, $name"
}

fun someFunction(): Int = ...
```
{validate="false"}

빌드 파일에 다음 컴파일러 옵션을 추가하여 프로젝트 전체를 대상으로 지정할 수도 있습니다.

<tabs group="build-system">
<tab title="Gradle" group-key="gradle">

```kotlin
kotlin {
    compilerOptions {
        freeCompilerArgs.add("-Xreturn-value-checker=full")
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
                    <arg>-Xreturn-value-checker=full</arg>
                </args>
            </configuration>
        </plugin>
    </plugins>
</build>
```

</tab>
</tabs>

이 설정을 사용하면 Kotlin은 컴파일된 파일들을 마치 `@MustUseReturnValues`가 적용된 것처럼 자동으로 처리하며, 검사기는 프로젝트 함수들의 모든 반환값에 대해 보고합니다.

특정 함수에 `@IgnorableReturnValue` 어노테이션을 지정하여 경고를 억제할 수 있습니다. `MutableList.add`와 같이 반환값을 무시하는 것이 일반적이고 자연스러운 함수에 이 어노테이션을 사용하세요.

```kotlin
@IgnorableReturnValue
fun <T> MutableList<T>.addAndIgnoreResult(element: T): Boolean {
    return add(element)
}
```

함수 자체를 무시 가능하도록 표시하지 않고도 경고를 억제할 수 있습니다. 밑줄(`_`)을 사용한 특수한 이름 없는 변수에 결과를 할당하면 됩니다.

```kotlin
// 무시할 수 없는 함수
fun computeValue(): Int = 42

fun main() {
    // 경고 보고: 결과가 무시됨
    computeValue()

    // 특수한 미사용 변수를 사용하여 이 호출 위치에서만 경고를 억제함
    val _ = computeValue()
}
```

자세한 내용은 해당 기능의 [KEEP](https://github.com/Kotlin/KEEP/blob/main/proposals/KEEP-0412-unused-return-value-checker.md) 문서를 참조하세요.

[YouTrack](https://youtrack.jetbrains.com/issue/KT-12719)을 통한 피드백을 환영합니다.

### 명시적 백킹 필드 {id="explicit-backing-fields"}
<primary-label ref="experimental-opt-in"/>

Kotlin 2.3.0에서는 기존의 암시적 백킹 필드와 달리, 프로퍼티 값을 보유하는 기반 필드를 명시적으로 선언할 수 있는 새로운 구문인 명시적 백킹 필드(explicit backing fields)를 도입했습니다.

이 기능에 대한 개요는 다음 비디오에서 확인할 수 있습니다.

<video src="https://www.youtube.com/v/PU-VdH8HhVA" title="Explicit Backing Fields are experimental in Kotlin 2.3"/>

새로운 명시적 구문은 프로퍼티의 내부 타입이 외부에 노출되는 API 타입과 다른 일반적인 백킹 프로퍼티(backing properties) 패턴을 단순화합니다. 예를 들어 내부적으로는 `ArrayList`를 사용하면서 외부에는 읽기 전용 `List`나 `MutableList`로 노출할 수 있습니다. 이전에는 이를 위해 별도의 private 프로퍼티가 필요했습니다.

명시적 백킹 필드를 사용하면 `field`의 구현 타입이 프로퍼티의 스코프 내에서 직접 정의됩니다. 따라서 별도의 private 프로퍼티가 필요하지 않으며, 컴파일러가 동일한 private 스코프 내에서 백킹 필드의 타입으로 자동 스마트 캐스팅을 수행할 수 있습니다.

이전:

```kotlin
private val _city = MutableStateFlow<String>("")
val city: StateFlow<String> get() = _city

fun updateCity(newCity: String) {
    _city.value = newCity
}
```

이후:

```kotlin
val city: StateFlow<String>
    field = MutableStateFlow("")

fun updateCity(newCity: String) {
    // 스마트 캐스팅이 자동으로 작동함
    city.value = newCity
}
```

이 기능은 [실험적(Experimental)](components-stability.md#stability-levels-explained) 기능입니다.
사용하려면 빌드 파일에 다음 컴파일러 옵션을 추가하세요.

<tabs group="build-system">
<tab title="Gradle" group-key="gradle">

```kotlin
kotlin {
    compilerOptions {
        freeCompilerArgs.add("-Xexplicit-backing-fields")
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
                    <arg>-Xexplicit-backing-fields</arg>
                </args>
            </configuration>
        </plugin>
    </plugins>
</build>
```

</tab>
</tabs>

자세한 내용은 해당 기능의 [KEEP](https://github.com/Kotlin/KEEP/blob/explicit-backing-fields/proposals/explicit-backing-fields.md) 문서를 참조하세요.

[YouTrack](https://youtrack.jetbrains.com/issue/KT-14663)을 통한 피드백을 환영합니다.

### 컨텍스트 감지형 확인의 변경 사항 {id="changes-to-context-sensitive-resolution"}
<primary-label ref="experimental-general"/>

컨텍스트 감지형 확인(context-sensitive resolution)은 여전히 [실험적(Experimental)](components-stability.md#stability-levels-explained) 단계이지만, 사용자 피드백을 바탕으로 지속적으로 개선되고 있습니다.

* 현재 타입의 봉인된(sealed) 상위 타입 및 둘러싸는(enclosing) 상위 타입이 이제 검색의 컨텍스트 스코프 일부로 간주됩니다. 다른 상위 타입 스코프는 고려되지 않습니다. 배경과 예제는 [KT-77823](https://youtrack.jetbrains.com/issue/KT-77823) YouTrack 이슈를 참조하세요.
* 타입 연산자 및 동등성(equality) 연산이 관련되어 있을 때, 컨텍스트 감지형 확인으로 인해 모호성이 발생하는 경우 컴파일러가 경고를 보고합니다. 예를 들어 클래스의 충돌하는 선언이 임포트되었을 때 발생할 수 있습니다. 배경과 예제는 [KT-77821](https://youtrack.jetbrains.com/issue/KT-77821) YouTrack 이슈를 참조하세요.

현재 제안서의 전체 내용은 [KEEP](https://github.com/Kotlin/KEEP/blob/main/proposals/KEEP-0379-context-sensitive-resolution.md)에서 확인할 수 있습니다.

## Kotlin/JVM: Java 25 지원 {id="kotlin-jvm-support-for-java-25"}

Kotlin 2.3.0부터 컴파일러가 Java 25 바이트코드를 포함하는 클래스를 생성할 수 있습니다.

## Kotlin/Native {id="kotlin-native"}

Kotlin 2.3.0에서는 Swift export 지원과 C 및 Objective-C 라이브러리 임포트 기능이 개선되었으며, 릴리스 태스크의 빌드 시간이 향상되었습니다.

### Swift export를 통한 상호 운용성 향상 {id="improved-interop-through-swift-export"}
<primary-label ref="experimental-general"/>

Kotlin 2.3.0은 Swift export를 통해 Kotlin과 Swift의 상호 운용성을 더욱 개선하여 네이티브 enum 클래스와 가변 인자 함수 매개변수(variadic function parameters) 지원을 추가했습니다.

이전에는 Kotlin enum이 일반 Swift 클래스로 export되었습니다. 이제는 직접 매핑되어 일반 네이티브 Swift enum을 사용할 수 있습니다. 예:

```kotlin
// Kotlin
enum class Color(val rgb: Int) {
    RED(0xFF0000),
    GREEN(0x00FF00),
    BLUE(0x0000FF)
}

val color = Color.RED
```

```Swift
// Swift
public enum Color: Swift.CaseIterable, Swift.LosslessStringConvertible, Swift.RawRepresentable {
    case RED, GREEN, BLUE

    var rgb: Int { get }
}
```

또한, Kotlin의 [`vararg`](functions.md#variable-number-of-arguments-varargs) 함수가 이제 Swift의 가변 인자 함수 매개변수로 직접 매핑됩니다.

이러한 함수를 사용하면 가변적인 수의 인자를 전달할 수 있습니다. 이는 인자 수를 미리 알 수 없거나 타입을 명시하지 않고 컬렉션을 생성하거나 전달하고자 할 때 유용합니다. 예:

```kotlin
// Kotlin
fun log(vararg messages: String)
```

```Swift
// Swift
public func log(messages: Swift.String...)
```

> 가변 인자 함수 매개변수에서의 제네릭 타입은 아직 지원되지 않습니다.
>
{style="note"}

### C 및 Objective-C 라이브러리 임포트 베타 전환 {id="c-and-objective-c-library-import-is-in-beta"}
<primary-label ref="beta"/>

Kotlin/Native 프로젝트로의 [C 라이브러리 임포트](native-c-interop.md) 및 [Objective-C 라이브러리 임포트](native-objc-interop.md) 지원이 [베타(Beta)](components-stability.md#stability-levels-explained) 단계에 진입했습니다.

다양한 Kotlin 버전, 의존성, Xcode와의 완전한 호환성이 여전히 보장되지는 않지만, 컴파일러는 이제 바이너리 호환성 문제가 발생할 때 더 나은 진단 정보를 제공합니다.

임포트 기능은 아직 완전하게 안정화되지 않았으므로 프로젝트에서 C 및 Objective-C 상호 운용성과 관련된 특정 항목을 사용할 때 여전히 `@ExperimentalForeignApi` 옵트인 어노테이션이 필요합니다. 대상 항목은 다음과 같습니다.

* 네이티브 라이브러리나 메모리를 다룰 때 필요한 `kotlinx.cinterop.*` 패키지의 일부 API.
* [플랫폼 라이브러리](native-platform-libs.md)를 제외한 네이티브 라이브러리의 모든 선언.

호환성을 유지하고 소스 코드를 변경할 필요가 없도록 새로운 안정성 상태가 어노테이션 이름에 반영되지는 않았습니다.

자세한 내용은 [C 및 Objective-C 라이브러리 임포트의 안정성](native-lib-import-stability.md)을 참조하세요.

### Objective-C 헤더의 블록 타입에 명시적 매개변수 이름 기본 적용 {id="default-explicit-names-in-block-types-for-objective-c-headers"}

[Kotlin 2.2.20에서 도입된](whatsnew2220.md#explicit-names-in-block-types-for-objective-c-headers) Kotlin 함수 타입의 명시적 매개변수 이름이 이제 Kotlin/Native 프로젝트에서 export되는 Objective-C 헤더의 기본값으로 설정됩니다. 이러한 매개변수 이름은 Xcode의 자동 완성 제안을 개선하고 Clang 경고를 방지하는 데 도움이 됩니다.

다음 Kotlin 코드를 살펴보세요.

```kotlin
// Kotlin:
fun greetUser(block: (name: String) -> Unit) = block("John")
```

Kotlin은 Kotlin 함수 타입의 매개변수 이름을 Objective-C 블록 타입으로 전달하여 Xcode가 제안에 이를 활용할 수 있도록 합니다.

```ObjC
// Objective-C:
greetUserBlock:^(NSString *name) {
    // ...
};
```

문제가 발생하는 경우 명시적 매개변수 이름을 비활성화할 수 있습니다. `gradle.properties` 파일에 다음 [바이너리 옵션](native-binary-options.md)을 추가하세요.

```none
kotlin.native.binary.objcExportBlockExplicitParameterNames=false
```

문제가 발생하면 [YouTrack](https://kotl.in/issue)에 보고해 주세요.

### 릴리스 태스크의 빌드 시간 단축 {id="faster-build-time-for-release-tasks"}

Kotlin/Native는 2.3.0에서 여러 성능 개선을 이루었습니다. 그 결과 `linkReleaseFrameworkIosArm64`와 같은 `linkRelease*` 릴리스 태스크의 빌드 시간이 단축되었습니다.

벤치마크에 따르면 프로젝트 크기에 따라 릴리스 빌드 속도가 최대 40% 빨라질 수 있습니다. 이러한 개선 사항은 iOS를 타깃으로 하는 Kotlin Multiplatform 프로젝트에서 가장 두드러집니다.

프로젝트 컴파일 시간 개선에 대한 추가 팁은 [문서](native-improving-compilation-time.md)를 참조하세요.

### Apple 타깃 지원 변경 사항 {id="changes-to-apple-target-support"}

Kotlin 2.3.0은 Apple 타깃의 최소 지원 버전을 상향 조정했습니다.

* iOS 및 tvOS의 경우 12.0에서 14.0으로 상향되었습니다.
* watchOS의 경우 5.0에서 7.0으로 상향되었습니다.

공개 데이터에 따르면 구버전 사용은 이미 매우 제한적입니다. 이 변경을 통해 전반적인 Apple 타깃 유지 관리가 단순화되며, Kotlin/Native에서 [Mac Catalyst](https://developer.apple.com/documentation/uikit/mac-catalyst)를 지원할 수 있는 기회가 열립니다.

프로젝트에서 이전 버전을 유지해야 하는 경우 빌드 파일에 다음 라인을 추가하세요.

```kotlin
kotlin {
    targets.withType<org.jetbrains.kotlin.gradle.plugin.mpp.KotlinNativeTarget>().configureEach {
        binaries.configureEach {
            freeCompilerArgs += "-Xoverride-konan-properties=minVersion.ios=12.0"
            freeCompilerArgs += "-Xoverride-konan-properties=minVersion.tvos=12.0"
        }
    }
}
```

이러한 설정은 성공적인 컴파일을 보장하지 않으며 빌드 중이나 런타임에 앱 오류를 일으킬 수 있습니다.

이번 릴리스에서는 [Intel 칩 기반 Apple 타깃의 지원 중단 주기](whatsnew2220.md#deprecation-of-x86-64-apple-targets)의 다음 단계도 진행됩니다.

Kotlin 2.3.0부터 `macosX64`, `iosX64`, `tvosX64`, `watchosX64` 타깃이 지원 티어 3으로 강등됩니다. 즉, CI에서 테스트된다는 보장이 없으며 서로 다른 컴파일러 릴리스 간의 소스 및 바이너리 호환성이 제공되지 않을 수 있습니다. 향후 Kotlin 2.4.0에서 `x86_64` Apple 타깃 지원을 완전히 제거할 계획입니다.

자세한 내용은 [Kotlin/Native 타깃 지원](native-target-support.md)을 참조하세요.

## Kotlin/Wasm {id="kotlin-wasm"}

Kotlin 2.3.0은 Kotlin/Wasm 타깃을 위한 완전한 이름(FQN)과 `wasmWasi` 타깃을 위한 새로운 예외 처리 제안을 기본으로 활성화하며, Latin-1 문자를 위한 컴팩트 스토리지를 도입했습니다.

### 정규화된 이름(FQN) 기본 활성화 {id="fully-qualified-names-enabled-by-default"}

Kotlin/Wasm 타깃에서는 런타임 시 정규화된 이름(Fully Qualified Names, FQN)이 기본적으로 활성화되지 않았습니다. FQN을 사용하려면 `KClass.qualifiedName` 프로퍼티 지원을 수동으로 활성화해야 했습니다.

패키지를 제외한 클래스 이름만 접근할 수 있었기 때문에, JVM에서 Wasm 타깃으로 포팅된 코드나 런타임에 정규화된 이름을 기대하는 라이브러리에서 문제가 발생했습니다.

Kotlin 2.3.0에서는 Kotlin/Wasm 타깃에서 `KClass.qualifiedName` 프로퍼티가 기본적으로 활성화됩니다. 즉, 추가 구성 없이도 런타임에 FQN을 사용할 수 있습니다.

FQN을 기본적으로 활성화하면 코드 이식성이 향상되고, 정규화된 이름을 표시하여 런타임 오류 정보를 더 명확하게 확인할 수 있습니다.

Latin-1 문자열 리터럴에 컴팩트 스토리지를 사용하여 메타데이터를 줄이는 컴파일러 최적화 덕분에, 이 변경 사항으로 컴파일된 Wasm 바이너리의 크기가 증가하지 않습니다.

### Latin-1 문자를 위한 컴팩트 스토리지 {id="compact-storage-for-latin-1-characters"}

이전에는 Kotlin/Wasm이 문자열 리터럴 데이터를 있는 그대로 저장했기 때문에 모든 문자가 UTF-16으로 인코딩되었습니다. 이는 Latin-1 문자만 포함하거나 주로 포함하는 텍스트에는 최적화되지 않은 방식이었습니다.

Kotlin 2.3.0부터 Kotlin/Wasm 컴파일러는 Latin-1 문자만 포함하는 문자열 리터럴을 UTF-8 형식으로 저장합니다.

JetBrains의 [KotlinConf 애플리케이션](https://github.com/JetBrains/kotlinconf-app) 실험에서 볼 수 있듯이, 이 최적화는 메타데이터를 크게 줄여줍니다. 그 결과:

* 최적화가 적용되지 않은 빌드에 비해 Wasm 바이너리가 최대 13% 작아집니다.
* FQN을 활성화하더라도 FQN을 저장하지 않던 이전 버전에 비해 Wasm 바이너리가 최대 8% 작아집니다.

이 컴팩트 스토리지는 다운로드 및 시작 시간이 중요한 웹 환경에서 중요합니다. 또한, 이 최적화 덕분에 기존에 바이너리 크기 제약으로 막혀 있던 [클래스의 정규화된 이름 저장 및 `KClass.qualifiedName` 기본 활성화](#fully-qualified-names-enabled-by-default)가 가능해졌습니다.

이 변경 사항은 기본적으로 활성화되어 있으며 추가 작업이 필요하지 않습니다.

### `wasmWasi` 타깃의 새로운 예외 처리 제안 기본 활성화 {id="new-exception-handling-proposal-enabled-by-default-for-wasmwasi"}

이전에는 Kotlin/Wasm이 [`wasmWasi`](wasm-overview.md#kotlin-wasm-and-wasi)를 포함한 모든 타깃에 [레거시 예외 처리 제안](https://github.com/WebAssembly/exception-handling/blob/master/proposals/exception-handling/legacy/Exceptions.md)을 사용했습니다. 그러나 대부분의 독립형 WebAssembly 가상 머신(VM)은 [새로운 버전의 예외 처리 제안](https://github.com/WebAssembly/exception-handling/blob/main/proposals/exception-handling/Exceptions.md)을 따르고 있습니다.

Kotlin 2.3.0부터 최신 WebAssembly 런타임과의 호환성을 향상하기 위해 `wasmWasi` 타깃에서 새로운 WebAssembly 예외 처리 제안이 기본적으로 활성화됩니다.

`wasmWasi` 타깃의 경우, 대상 애플리케이션이 일반적으로 덜 다양한 런타임 환경(종종 단일 특정 VM)에서 실행되고 일반적으로 사용자가 이를 제어하므로 호환성 문제의 위험이 적어 조기에 변경 사항을 도입해도 안전합니다.

[`wasmJs` 타깃](wasm-overview.md#compose-multiplatform)의 경우 새로운 예외 처리 제안이 기본적으로 꺼져 있습니다. `-Xwasm-use-new-exception-proposal` 컴파일러 옵션을 사용하여 수동으로 활성화할 수 있습니다.

## Kotlin/JS {id="kotlin-js"}

Kotlin 2.3.0에는 suspend 함수를 JavaScript로 export하는 기능과 Kotlin의 `LongArray` 타입을 나타내기 위한 `BigInt64Array` 타입에 대한 실험적 지원이 포함되어 있습니다.

이번 릴리스에서는 인터페이스 내부의 companion object에 일관된 방식으로 접근할 수 있으며, companion object가 있는 인터페이스에서 `@JsStatic` 어노테이션을 사용하고, 개별 함수 및 클래스에서 `@JsQualifier` 어노테이션을 사용할 수 있으며, 새로운 어노테이션인 `@JsExport.Default`를 통한 기본 export(default export)를 지원합니다.

### `JsExport`를 통한 suspend 함수 export 지원 {id="new-export-of-suspend-function-with-jsexport"}
<primary-label ref="experimental-opt-in"/>

이전에는 `@JsExport` 어노테이션으로 suspend 함수(또는 해당 함수를 포함하는 클래스 및 인터페이스)를 JavaScript로 export할 수 없었습니다. 각각의 suspend 함수를 수동으로 래핑해야 했으므로 번거롭고 오류가 발생하기 쉬웠습니다.

Kotlin 2.3.0부터는 `@JsExport` 어노테이션을 사용하여 suspend 함수를 JavaScript로 직접 export할 수 있습니다.

suspend 함수 export를 사용하면 보일러플레이트 코드를 줄이고 Kotlin/JS와 JavaScript/TypeScript(JS/TS) 간의 상호 운용성을 향상할 수 있습니다. 이제 추가 코드 없이 JS/TS에서 Kotlin의 비동기 함수를 직접 호출할 수 있습니다.

이 기능을 활성화하려면 `build.gradle.kts` 파일에 다음 컴파일러 옵션을 추가하세요.

```kotlin
kotlin {
    compilerOptions {
        freeCompilerArgs.add("-Xenable-suspend-function-exporting")
    }
}
```

활성화되면 `@JsExport` 어노테이션이 지정된 클래스와 함수에 추가 래퍼 없이 suspend 함수를 포함할 수 있습니다.

이러한 함수는 일반 JavaScript 비동기(async) 함수처럼 사용할 수 있으며 비동기 함수로 오버라이드할 수도 있습니다.

```kotlin
@JsExport
open class Foo {
    suspend fun foo() = "Foo"
}
```

```typescript
class Bar extends Foo {
    override async foo(): Promise<string> {
        return "Bar"
    }
}
```

이 기능은 [실험적(Experimental)](components-stability.md#stability-levels-explained) 기능입니다. 이슈 트래커인 [YouTrack](https://youtrack.jetbrains.com/issue/KT-56281/KJS-Cant-export-suspend-functions)을 통한 피드백을 환영합니다.

### Kotlin의 `LongArray` 타입을 표현하기 위한 `BigInt64Array` 타입 사용 {id="usage-of-the-bigint64array-type-to-represent-kotlin-s-longarray-type"}
<primary-label ref="experimental-opt-in"/>

이전에는 Kotlin/JS가 `LongArray`를 JavaScript `Array<bigint>`로 표현했습니다. 이 방식도 작동은 했지만 타입화된 배열(typed arrays)을 기대하는 JavaScript API와의 상호 운용성에는 이상적이지 않았습니다.

이번 릴리스부터 Kotlin/JS는 JavaScript로 컴파일할 때 Kotlin의 `LongArray` 값을 나타내기 위해 JavaScript 내장 `BigInt64Array` 타입을 사용합니다.

`BigInt64Array`를 사용하면 타입화된 배열을 사용하는 JavaScript API와의 상호 운용성이 단순해집니다. 또한 `LongArray`를 허용하거나 반환하는 API를 Kotlin에서 JavaScript로 더 자연스럽게 export할 수 있습니다.

이 기능을 활성화하려면 `build.gradle.kts` 파일에 다음 컴파일러 옵션을 추가하세요.

```kotlin
kotlin {
    js {
        // ...
        compilerOptions {
            freeCompilerArgs.add("-Xes-long-as-bigint")
        }
    }
}
```

이 기능은 [실험적(Experimental)](components-stability.md#stability-levels-explained) 기능입니다. 이슈 트래커인 [YouTrack](https://youtrack.jetbrains.com/issue/KT-79284/Use-BigInt64Array-for-LongArray)을 통한 피드백을 환영합니다.

### JS 모듈 시스템 전반의 companion object 접근 방식 일원화 {id="unified-companion-object-access-across-js-module-systems"}

이전에는 `@JsExport` 어노테이션을 사용하여 companion object가 있는 Kotlin 인터페이스를 JavaScript/TypeScript로 export할 때, TypeScript에서 인터페이스를 사용하는 방식이 ES 모듈과 기타 모듈 시스템 간에 서로 달랐습니다.

그 결과 모듈 시스템에 따라 TypeScript 측에서 결과물을 사용하는 방식을 조정해야 했습니다.

다음 Kotlin 코드를 살펴보세요.

```kotlin
@JsExport
interface Foo {
    companion object {
        fun bar() = "OK"
    }
}
```

모듈 시스템에 따라 호출 방식이 달랐습니다.

```kotlin
// CommonJS, AMD, UMD 및 모듈 미사용 시 동작 방식
Foo.bar()

// ES 모듈 동작 방식
Foo.getInstance().bar() 
```

이번 릴리스에서는 모든 JavaScript 모듈 시스템에 걸쳐 companion object export 방식을 일원화했습니다.

이제 모든 모듈 시스템(ES 모듈, CommonJS, AMD, UMD, 모듈 미사용)에서 인터페이스 내부의 companion object에 항상 동일한 방식(클래스의 companion과 동일한 방식)으로 접근합니다.

```kotlin
// 모든 모듈 시스템에서 동작
Foo.Companion.bar()
```

이 개선을 통해 컬렉션 상호 운용성도 수정되었습니다. 이전에는 모듈 시스템에 따라 컬렉션 팩토리 함수에 다르게 접근해야 했습니다.

```kotlin
// CommonJS, AMD, UMD 및 모듈 미사용 시 동작 방식
KtList.fromJsArray([1, 2, 3])

// ES 모듈 동작 방식
KtList.getInstance().fromJsArray([1, 2, 3])
```

이제 컬렉션 팩토리 함수에 접근하는 방식이 모든 모듈 시스템에서 동일해집니다.

```kotlin
// 모든 모듈 시스템에서 동작
KtList.fromJsArray([1, 2, 3])
```

이러한 변경으로 모듈 시스템 간의 불일치한 동작이 줄어들고 버그 및 상호 운용성 문제를 방지할 수 있습니다.

이 기능은 기본적으로 활성화되어 있습니다.

### companion object가 있는 인터페이스에서 `@JsStatic` 어노테이션 지원 {id="support-for-jsstatic-annotations-in-interfaces-with-companion-objects"}

이전에는 companion object가 포함된 export 대상 인터페이스 내부에서 `@JsStatic` 어노테이션 사용이 허용되지 않았습니다.

예를 들어 클래스 companion object의 멤버에만 `@JsStatic`을 지정할 수 있었기 때문에 다음 코드는 오류를 발생시켰습니다.

```kotlin
@JsExport
interface Foo {
    companion object {
        @JsStatic // 오류
        fun bar() = "OK"
    }
}
```

이 경우 `@JsStatic` 어노테이션을 제거하고 JavaScript(JS)에서 다음과 같이 companion에 접근해야 했습니다.

```kotlin
// 모든 모듈 시스템 공통
Foo.Companion.bar()
```

이제 companion object가 있는 인터페이스에서도 `@JsStatic` 어노테이션이 지원됩니다. 이러한 companion에 이 어노테이션을 사용하여 클래스에서와 마찬가지로 JS에서 함수를 직접 호출할 수 있습니다.

```kotlin
// 모든 모듈 시스템 공통
Foo.bar()
```

이 변경은 JS에서의 API 사용을 단순화하고, 인터페이스에 정적 팩토리 메서드를 허용하며, 클래스와 인터페이스 간의 불일치를 해소합니다.

이 기능은 기본적으로 활성화되어 있습니다.

### 개별 함수 및 클래스에서 `@JsQualifier` 어노테이션 허용 {id="jsqualifier-annotation-allowed-in-individual-functions-and-classes"}

이전에는 `@JsQualifier` 어노테이션을 파일 수준에서만 적용할 수 있었기 때문에 모든 외부 JavaScript(JS) 선언을 별도의 파일에 배치해야 했습니다.

Kotlin 2.3.0부터는 `@JsModule` 및 `@JsNonModule` 어노테이션과 마찬가지로 `@JsQualifier` 어노테이션을 개별 함수와 클래스에 직접 적용할 수 있습니다.

예를 들어 이제 동일한 파일 내의 일반 Kotlin 선언 옆에 다음과 같은 외부 함수 코드를 작성할 수 있습니다.

```kotlin
@JsQualifier("jsPackage")
private external fun jsFun()
```

이 변경을 통해 Kotlin/JS 상호 운용성이 단순해지고, 프로젝트 구조를 더 깔끔하게 유지할 수 있으며, Kotlin/JS가 다른 플랫폼의 외부 선언 처리 방식과 일관성을 갖추게 됩니다.

이 기능은 기본적으로 활성화되어 있습니다.

### JavaScript 기본 export(default export) 지원 {id="support-for-javascript-default-exports"}

이전에는 Kotlin/JS가 Kotlin 코드로부터 JavaScript의 기본 export(default export)를 생성할 수 없었습니다. 대신 Kotlin/JS는 다음과 같이 이름이 지정된 export(named export)만 생성했습니다.

```javascript
export { SomeDeclaration };
```

기본 export가 필요한 경우 컴파일러 내에서 `@JsName` 어노테이션에 인자로 `default`와 공백을 지정하는 것과 같은 임시 우회책을 사용해야 했습니다.

```kotlin
@JsExport
@JsName("default ")
class SomeDeclaration
```

Kotlin/JS는 이제 새로운 어노테이션을 통해 기본 export를 직접 지원합니다.

```kotlin
@JsExport.Default
```

이 어노테이션을 Kotlin 선언(클래스, 객체, 함수 또는 프로퍼티)에 적용하면 생성된 JavaScript의 ES 모듈에 `export default` 문이 자동으로 포함됩니다.

```javascript
export default HelloWorker;
```

> ES 모듈이 아닌 모듈 시스템의 경우 새로운 `@JsExport.Default` 어노테이션은 일반 `@JsExport` 어노테이션과 유사하게 작동합니다.
>
{style="note"}

이 변경 사항을 통해 Kotlin 코드가 JavaScript 규칙을 따를 수 있게 되었으며, Cloudflare Workers와 같은 플랫폼이나 `React.lazy`와 같은 프레임워크에 특히 유용합니다.

이 기능은 기본적으로 활성화되어 있습니다. `@JsExport.Default` 어노테이션만 사용하면 됩니다.

## Gradle {id="gradle"}

Kotlin 2.3.0은 Gradle 7.6.3부터 9.0.0까지 완벽하게 호환됩니다. 최신 Gradle 릴리스 버전까지도 사용할 수 있습니다. 다만, 그럴 경우 지원 중단(deprecation) 경고가 발생할 수 있으며 일부 새로운 Gradle 기능이 작동하지 않을 수 있습니다.

또한 최소 지원 Android Gradle 플러그인 버전은 이제 8.2.2이며, 최대 지원 버전은 8.13.0입니다.

Kotlin 2.3.0에는 Gradle 프로젝트에서 생성된 소스를 등록하기 위한 새로운 API도 도입되었습니다.

### Gradle 프로젝트에서 생성된 소스를 등록하기 위한 새로운 API {id="new-api-for-registering-generated-sources-in-gradle-projects"}
<primary-label ref="experimental-general"/>

Kotlin 2.3.0에서는 Gradle 프로젝트에서 생성된 소스를 등록하는 데 사용할 수 있는 새로운 [실험적(Experimental)](components-stability.md#stability-levels-explained) API를 [`KotlinSourceSet`](https://kotlinlang.org/api/kotlin-gradle-plugin/kotlin-gradle-plugin-api/org.jetbrains.kotlin.gradle.plugin/-kotlin-source-set/) 인터페이스에 도입했습니다.

이 새로운 API는 IDE가 생성된 코드와 일반 소스 파일을 구분할 수 있도록 돕는 편의성 개선 기능입니다. 이 API를 사용하면 IDE가 UI에서 생성된 코드를 다르게 강조 표시하고 프로젝트를 가져올 때(import) 코드 생성 태스크를 트리거할 수 있습니다. 현재 IntelliJ IDEA에 이 지원을 추가하는 작업을 진행 중입니다. 이 API는 [KSP](ksp-overview.md)(Kotlin Symbol Processing)와 같이 코드를 생성하는 서드파티 플러그인이나 도구에도 특히 유용합니다.

자세한 내용은 [생성된 소스 등록](gradle-configure-project.md#register-generated-sources)을 참조하세요.

## 표준 라이브러리 {id="standard-library"}

Kotlin 2.3.0에서는 새로운 시간 측정 기능인 [`kotlin.time.Clock` 및 `kotlin.time.Instant`](whatsnew2120.md#new-time-tracking-functionality)가 안정화되었으며 실험적 UUID API에 몇 가지 개선 사항이 추가되었습니다.

### 향상된 UUID 생성 및 파싱 {id="improved-uuid-generation-and-parsing"}
<primary-label ref="experimental-opt-in"/>

Kotlin 2.3.0에서는 다음을 포함하여 UUID API에 대한 몇 가지 개선 사항을 도입했습니다.

* [유효하지 않은 UUID 파싱 시 `null` 반환 지원](#support-for-returning-null-when-parsing-invalid-uuids)
* [v4 및 v7 UUID 생성을 위한 새로운 함수](#new-functions-to-generate-v4-and-v7-uuids)
* [특정 타임스탬프를 위한 v7 UUID 생성 지원](#support-for-generating-v7-uuids-for-specific-timestamps)

표준 라이브러리의 UUID 지원은 [실험적(Experimental)](components-stability.md#stability-levels-explained) 단계이지만, [향후 안정화될 예정](https://youtrack.jetbrains.com/issue/KT-81395)입니다. 사용하려면 `@OptIn(ExperimentalUuidApi::class)` 어노테이션을 사용하거나 빌드 파일에 다음 컴파일러 옵션을 추가하세요.

<tabs group="build-system">
<tab title="Gradle" group-key="gradle">

```kotlin
kotlin {
    compilerOptions {
        freeCompilerArgs.add("-opt-in=kotlin.uuid.ExperimentalUuidApi")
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
                    <arg>-opt-in=kotlin.uuid.ExperimentalUuidApi</arg>
                </args>
            </configuration>
        </plugin>
    </plugins>
</build>
```

</tab>
</tabs>

[YouTrack](https://youtrack.jetbrains.com/issue/KT-81395) 또는 [관련 Slack 채널](https://slack-chats.kotlinlang.org/c/uuid)을 통한 피드백을 환영합니다.

#### 유효하지 않은 UUID 파싱 시 `null` 반환 지원 {id="support-for-returning-null-when-parsing-invalid-uuids"}

Kotlin 2.3.0에는 문자열로부터 `Uuid` 인스턴스를 생성하는 새로운 함수가 도입되었습니다. 이 함수들은 문자열이 유효한 UUID가 아닌 경우 예외를 던지는 대신 `null`을 반환합니다.

해당 함수들은 다음과 같습니다.

* `Uuid.parseOrNull()` – 하이픈이 포함된 16진수 또는 단순 16진수 형식의 UUID를 파싱합니다.
* `Uuid.parseHexDashOrNull()` – 하이픈이 포함된 16진수 형식의 UUID만 파싱하며, 그렇지 않은 경우 `null`을 반환합니다.
* `Uuid.parseHexOrNull()` – 단순 16진수 형식의 UUID만 파싱하며, 그렇지 않은 경우 `null`을 반환합니다.

다음은 예제입니다.

```kotlin
import kotlin.uuid.ExperimentalUuidApi
import kotlin.uuid.Uuid

@OptIn(ExperimentalUuidApi::class)
fun main() {
    val valid = Uuid.parseOrNull("550e8400-e29b-41d4-a716-446655440000")
    println(valid)
    // 550e8400-e29b-41d4-a716-446655440000

    val invalid = Uuid.parseOrNull("not-a-uuid")
    println(invalid)
    // null

    val hexDashValid = Uuid.parseHexDashOrNull("550e8400-e29b-41d4-a716-446655440000")
    println(hexDashValid)
    // 550e8400-e29b-41d4-a716-446655440000

    val hexDashInvalid = Uuid.parseHexDashOrNull("550e8400e29b41d4a716446655440000")
    println(hexDashInvalid)
    // null
}
```
{kotlin-runnable="true"}

#### v4 및 v7 UUID 생성을 위한 새로운 함수 {id="new-functions-to-generate-v4-and-v7-uuids"}

Kotlin 2.3.0에는 UUID 생성을 위한 두 가지 새로운 함수인 `Uuid.generateV4()` 및 `Uuid.generateV7()`이 도입되었습니다.

버전 4 UUID를 생성하려면 `Uuid.generateV4()` 함수를 사용하고, 버전 7 UUID를 생성하려면 `Uuid.generateV7()` 함수를 사용하세요.

> `Uuid.random()` 함수는 변경되지 않았으며, `Uuid.generateV4()`와 마찬가지로 여전히 버전 4 UUID를 생성합니다.
>
{style="note"}

다음은 예제입니다.

```kotlin
import kotlin.uuid.ExperimentalUuidApi
import kotlin.uuid.Uuid

@OptIn(ExperimentalUuidApi::class)
fun main() {
    // v4 UUID 생성
    val v4 = Uuid.generateV4()
    println(v4)

    // v7 UUID 생성
    val v7 = Uuid.generateV7()
    println(v7)

    // v4 UUID 생성
    val random = Uuid.random()
    println(random)
}
```
{kotlin-runnable="true"}

#### 특정 타임스탬프를 위한 v7 UUID 생성 지원 {id="support-for-generating-v7-uuids-for-specific-timestamps"}

Kotlin 2.3.0에는 특정 시점을 위한 버전 7 UUID를 생성할 수 있는 새로운 `Uuid.generateV7NonMonotonicAt()` 함수가 도입되었습니다.

> `Uuid.generateV7()`과 달리 `Uuid.generateV7NonMonotonicAt()`은 단조성(monotonic ordering)을 보장하지 않으므로, 동일한 타임스탬프에 생성된 여러 UUID가 순차적이지 않을 수 있습니다.
>
{style="note"}

이벤트 ID를 재생성하거나 무언가가 원래 발생한 시점을 반영하는 데이터베이스 항목을 생성할 때와 같이, 알려진 타임스탬프에 연결된 식별자가 필요한 경우 이 함수를 사용하세요.

예를 들어 특정 시점(instant)의 버전 7 UUID를 생성하려면 다음 코드를 사용합니다.

```kotlin
import kotlin.uuid.ExperimentalUuidApi
import kotlin.uuid.Uuid
import kotlin.time.ExperimentalTime
import kotlin.time.Instant

@OptIn(ExperimentalUuidApi::class, ExperimentalTime::class)
fun main() {
    val timestamp = Instant.fromEpochMilliseconds(1577836800000) // 2020-01-01T00:00:00Z

    // 지정된 타임스탬프에 대한 v7 UUID 생성 (단조성 보장 없음)
    val v7AtTimestamp = Uuid.generateV7NonMonotonicAt(timestamp)
    println(v7AtTimestamp)
}
```
{kotlin-runnable="true"}

## Compose 컴파일러: 축소(minified)된 Android 애플리케이션을 위한 스택 추적 {id="compose-compiler-stack-traces-for-minified-android-applications"}

Kotlin 2.3.0부터 컴파일러는 애플리케이션이 R8에 의해 축소될 때 Compose 스택 추적을 위한 ProGuard 매핑을 출력합니다. 이를 통해 이전에 디버그 가능한 변형(variants)에서만 사용할 수 있었던 실험적 스택 추적 기능이 확장되었습니다.

릴리스 변형의 스택 추적에는 런타임에 소스 정보를 기록하는 오버헤드 없이 축소된 애플리케이션에서 컴포저블 함수를 식별하는 데 사용할 수 있는 그룹 키(group keys)가 포함되어 있습니다. 그룹 키 스택 추적을 사용하려면 애플리케이션이 Compose runtime 1.10 이상으로 빌드되어야 합니다.

그룹 키 스택 추적을 활성화하려면 `@Composable` 콘텐츠를 초기화하기 전에 다음 줄을 추가하세요.

```kotlin
Composer.setDiagnosticStackTraceMode(ComposeStackTraceMode.GroupKeys)
```

이러한 스택 추적을 활성화하면 앱이 축소된 경우에도 컴포지션, 측정(measure) 또는 그리기(draw) 과정에서 충돌이 감지된 후 Compose 런타임이 자체 스택 추적을 추가합니다.

```text
java.lang.IllegalStateException: <message>
        at <original trace>
    Suppressed: androidx.compose.runtime.DiagnosticComposeException: Composition stack when thrown:
        at $$compose.m$123(SourceFile:1)
        at $$compose.m$234(SourceFile:1)
        ...
```

이 모드에서 Jetpack Compose 1.10에 의해 생성된 스택 추적에는 여전히 난독화 해제(deobfuscation)가 필요한 그룹 키만 포함됩니다. Kotlin 2.3.0 릴리스에서는 Compose Compiler Gradle 플러그인을 통해 이 문제가 해결되었으며, 이제 R8에서 생성된 ProGuard 매핑 파일에 그룹 키 항목이 추가됩니다. 컴파일러가 일부 함수에 대한 매핑 생성에 실패하여 새로운 경고가 표시되는 경우 [Google IssueTracker](https://issuetracker.google.com/issues/new?component=610764&template=1424126)에 보고해 주세요.

> Compose Compiler Gradle 플러그인은 R8 매핑 파일에 대한 의존성 때문에 빌드에 R8이 활성화된 경우에만 그룹 키 스택 추적을 위한 난독화 해제 매핑을 생성합니다.
>
{style="note"}

기본적으로 매핑 파일 Gradle 태스크는 트레이스 활성화 여부와 관계없이 실행됩니다. 빌드에 문제를 일으키는 경우 이 기능을 완전히 비활성화할 수 있습니다. Gradle 구성의 `composeCompiler {}` 블록에 다음 프로퍼티를 추가하세요.

```kotlin
composeCompiler {
    includeComposeMappingFile.set(false)
}
```

> Android Gradle 플러그인에서 제공하는 프로젝트 파일의 스택 추적에 일부 코드가 표시되지 않는 알려진 문제가 있습니다: [KT-83099](https://youtrack.jetbrains.com/issue/KT-83099).
>
{style="warning"}

발생한 문제는 [Google IssueTracker](https://issuetracker.google.com/issues/new?component=610764&template=1424126)에 보고해 주세요.

## 호환성이 깨지는 변경 사항 및 지원 중단(Deprecations) {id="breaking-changes-and-deprecations"}

이 섹션에서는 중요한 호환성이 깨지는 변경 사항과 지원 중단 사항을 강조합니다. 전체 개요는 [호환성 가이드](compatibility-guide-23.md)를 참조하세요.

* Kotlin 2.3.0부터 컴파일러는 [`-language-version=1.8`을 더 이상 지원하지 않습니다](compatibility-guide-23.md#drop-support-in-language-version-for-1-8-and-1-9). 비 JVM 플랫폼에서는 `-language-version=1.9` 역시 지원되지 않습니다.
* 2.0 미만의 언어 기능 세트(JVM 플랫폼의 1.9 제외)는 지원되지 않지만, 언어 자체는 Kotlin 1.0과 완벽하게 하위 호환성을 유지합니다.

  Gradle 프로젝트에서 `kotlin-dsl`과 `kotlin("jvm")` 플러그인을 **동시에** 사용하는 경우 지원되지 않는 Kotlin 플러그인 버전에 대한 Gradle 경고가 표시될 수 있습니다. 마이그레이션 단계에 대한 안내는 [호환성 가이드](compatibility-guide-23.md#unsupported-kgp-version-warning-when-using-kotlin-dsl-and-kotlin-jvm-plugins)를 참조하세요.

* Kotlin Multiplatform에서 Android 타깃 지원은 이제 Google의 [`com.android.kotlin.multiplatform.library` 플러그인](https://developer.android.com/kotlin/multiplatform/plugin)을 통해 제공됩니다. Android 타깃이 포함된 프로젝트를 새 플러그인으로 마이그레이션하고 `androidTarget` 블록의 이름을 `android`로 변경하세요.

* Android Gradle 플러그인(AGP) 9.0.0 이상 환경에서 Android 타깃을 위해 Kotlin Multiplatform Gradle 플러그인을 계속 사용하는 경우, `androidTarget` 블록을 사용할 때 마이그레이션 방법을 안내하는 진단 메시지와 함께 구성 오류가 발생합니다. AGP 8.x를 사용하고 Kotlin 2.3.10으로 업데이트하거나, [Google의 Android 타깃용 플러그인](https://kotlinlang.org/docs/multiplatform/multiplatform-compatibility-guide.html#migrate-to-google-s-plugin-for-android-targets)으로 마이그레이션하여 이 오류를 피할 수 있습니다.

* AGP 9.0.0에는 [Kotlin 기본 지원](https://developer.android.com/build/releases/agp-preview#android-gradle-plugin-built-in-kotlin)이 포함되어 있습니다. Kotlin 2.3.0부터는 플러그인이 더 이상 필요하지 않기 때문에 [이 버전의 AGP를 `kotlin-android` 플러그인과 함께 사용하면 구성 오류가 표시됩니다](compatibility-guide-23.md#deprecate-kotlin-android-plugin). 마이그레이션을 돕기 위한 새로운 진단 메시지가 제공됩니다. 구버전 AGP를 사용하는 경우에는 지원 중단 경고가 표시됩니다.

* Ant 빌드 시스템에 대한 지원이 완전히 종료되었습니다.

## 문서 업데이트 {id="documentation-updates"}

Kotlin Multiplatform 문서가 kotlinlang.org로 이전되었습니다. 이제 한곳에서 Kotlin 및 KMP 문서를 전환하며 볼 수 있습니다. 또한 언어 가이드의 목차를 새롭게 개편하고 새로운 내비게이션을 도입했습니다.

지난 Kotlin 릴리스 이후 주목할 만한 다른 변경 사항은 다음과 같습니다.

* [KMP 개요](https://kotlinlang.org/docs/multiplatform/kmp-overview.html) – 단일 페이지에서 Kotlin Multiplatform 생태계를 살펴보세요.
* [Kotlin Multiplatform 빠른 시작](https://kotlinlang.org/docs/multiplatform/quickstart.html) – KMP IDE 플러그인으로 환경을 설정하는 방법을 알아보세요.
* [Compose Multiplatform 1.9.3의 새로운 기능](https://kotlinlang.org/docs/multiplatform/whats-new-compose-190.html) – 최신 릴리스의 주요 하이라이트를 확인해 보세요.
* [Kotlin/JS 시작하기](js-get-started.md) – Kotlin/JavaScript를 사용하여 브라우저용 웹 애플리케이션을 만들어 보세요.
* [클래스](classes.md) – Kotlin에서 클래스를 사용하는 기본 사항과 모범 사례를 알아보세요.
* [확장](extensions.md) – Kotlin에서 클래스와 인터페이스를 확장하는 방법을 알아보세요.
* [코루틴 기초](coroutines-basics.md) – 주요 코루틴 개념을 살펴보고 첫 번째 코루틴을 작성하는 방법을 알아보세요.
* [취소와 타임아웃](coroutines-cancellation.md) – 코루틴 취소가 어떻게 작동하는지, 코루틴이 취소에 반응하도록 만드는 방법을 알아보세요.
* [Kotlin/Native 라이브러리](native-libraries.md) – `klib` 라이브러리 아티팩트를 생성하는 방법을 확인해 보세요.
* Kotlin Notebook 개요 – Kotlin Notebook 플러그인으로 대화형 노트북 문서를 만들어 보세요.
* [Java 프로젝트에 Kotlin 추가하기](mixing-java-kotlin-intellij.md) – Kotlin과 Java를 함께 사용하도록 Java 프로젝트를 구성해 보세요.
* [Kotlin으로 Java 코드 테스트하기](jvm-test-using-junit.md) – JUnit을 사용하여 Java-Kotlin 혼합 프로젝트를 테스트해 보세요.
* [새로운 고객 사례 연구 페이지](https://kotlinlang.org/case-studies/) – 여러 기업이 Kotlin을 어떻게 활용하고 있는지 확인해 보세요.

## Kotlin 2.3.0으로 업데이트하는 방법 {id="how-to-update-to-kotlin-2-3-0"}

Kotlin 플러그인은 IntelliJ IDEA 및 Android Studio에 번들 플러그인으로 제공됩니다.

새 Kotlin 버전으로 업데이트하려면 빌드 스크립트에서 [Kotlin 버전을 2.3.0으로 변경](releases.md#update-to-a-new-kotlin-version)하세요.