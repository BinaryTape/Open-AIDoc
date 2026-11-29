[//]: # (title: Kotlin 1.5.0의 새로운 기능)

<web-summary>새로운 언어 기능, Kotlin Multiplatform, JVM, Native, JS 업데이트 및 Gradle과 Maven용 빌드 도구 지원을 다루는 Kotlin 1.5.0 릴리스 노트를 확인해 보세요.</web-summary>

_[출시일: 2021년 5월 5일](releases.md#release-history)_

Kotlin 1.5.0에는 새로운 언어 기능, 안정화된 IR 기반 JVM 컴파일러 백엔드, 성능 개선과 더불어 실험적 기능의 안정화 및 오래된 기능의 지원 중단(deprecated)과 같은 점진적인 변화가 도입되었습니다.

[릴리스 블로그 게시물](https://blog.jetbrains.com/kotlin/2021/05/kotlin-1-5-0-released/)에서도 변경 사항에 대한 개요를 확인할 수 있습니다.

> Kotlin 릴리스 주기에 대한 자세한 내용은 [Kotlin 릴리스 프로세스](releases.md)를 참고하세요.
>
{style="tip"}

## 언어 기능 {id="language-features"}

Kotlin 1.5.0에는 [1.4.30에서 미리보기](whatsnew1430.md#language-features)로 선보였던 새로운 언어 기능들의 안정화 버전이 포함되어 있습니다.
* [JVM 레코드 지원](#jvm-records-support)
* [봉인된 인터페이스(Sealed interfaces)](#sealed-interfaces) 및 [봉인된 클래스(Sealed class) 개선](#package-wide-sealed-class-hierarchies)
* [인라인 클래스(Inline classes)](#inline-classes)

이러한 기능들에 대한 자세한 설명은 [이 블로그 게시물](https://blog.jetbrains.com/kotlin/2021/02/new-language-features-preview-in-kotlin-1-4-30/) 및 해당 Kotlin 문서 페이지에서 확인할 수 있습니다.

### JVM 레코드 지원 {id="jvm-records-support"}

Java는 빠르게 발전하고 있으며, Kotlin이 Java와 원활히 상호 운용될 수 있도록 Java의 최신 기능 중 하나인 [레코드 클래스(record classes)](https://openjdk.java.net/jeps/395)에 대한 지원을 도입했습니다.

Kotlin의 JVM 레코드 지원에는 양방향 상호 운용성이 포함됩니다.
* Kotlin 코드에서는 프로퍼티를 가진 일반적인 클래스를 사용하는 것처럼 Java 레코드 클래스를 사용할 수 있습니다.
* Kotlin 클래스를 Java 코드에서 레코드로 사용하려면 `data` 클래스로 만들고 `@JvmRecord` 애너테이션을 추가합니다.

```kotlin
@JvmRecord
data class User(val name: String, val age: Int)
```

[Kotlin에서 JVM 레코드 사용에 대해 자세히 알아보기](jvm-records.md).

<video src="https://www.youtube.com/v/iyEWXyuuseU" title="Kotlin 1.5.0의 JVM 레코드 지원"/>

### 봉인된 인터페이스(Sealed interfaces) {id="sealed-interfaces"}

이제 Kotlin 인터페이스에 `sealed` 제어자를 붙일 수 있습니다. 이는 클래스에서 작동하는 방식과 동일하게 인터페이스에서도 동작하여, 컴파일 타임에 봉인된 인터페이스의 모든 구현을 알 수 있게 됩니다.

```kotlin
sealed interface Polygon
```

예를 들어, 이를 활용하여 누락 없는(exhaustive) `when` 식을 작성할 수 있습니다.

```kotlin
fun draw(polygon: Polygon) = when (polygon) {
   is Rectangle -> // ...
   is Triangle -> // ...
   // 모든 가능한 구현이 처리되었으므로 else가 필요하지 않습니다.
}

```

또한, 하나의 클래스가 둘 이상의 봉인된 인터페이스를 직접 상속할 수 있으므로 봉인된 인터페이스를 통해 더 유연하게 제한된 클래스 계층 구조를 구성할 수 있습니다.

```kotlin
class FilledRectangle: Polygon, Fillable
```

[봉인된 인터페이스에 대해 자세히 알아보기](sealed-classes.md).

<video src="https://www.youtube.com/v/d_Mor21W_60" title="봉인된 인터페이스 및 봉인된 클래스 개선 사항"/>

### 패키지 단위의 봉인된 클래스 계층 구조 {id="package-wide-sealed-class-hierarchies"}

이제 봉인된 클래스는 동일한 컴파일 단위 및 동일한 패키지의 모든 파일에서 서브클래스를 가질 수 있습니다. 이전에는 모든 서브클래스가 동일한 파일에 작성되어야 했습니다.

직접 서브클래스는 최상위(top-level) 레벨에 있거나, 이름이 지정된 클래스, 인터페이스 또는 객체 내부에 원하는 만큼 중첩될 수 있습니다.

봉인된 클래스의 서브클래스는 적절히 정규화된 이름(qualified name)을 가져야 하며, 로컬 객체나 익명 객체는 될 수 없습니다.

[봉인된 클래스 계층 구조에 대해 자세히 알아보기](sealed-classes.md#inheritance).

### 인라인 클래스(Inline classes) {id="inline-classes"}

인라인 클래스는 값만 보유하는 [값 기반(value-based)](https://github.com/Kotlin/KEEP/blob/master/notes/value-classes.md) 클래스의 하위 집합입니다. 메모리 할당으로 인한 추가 오버헤드 없이 특정 타입의 값에 대한 래퍼로 사용할 수 있습니다.

인라인 클래스는 클래스 이름 앞에 `value` 제어자를 사용하여 선언할 수 있습니다.

```kotlin
value class Password(val s: String)
```

JVM 백엔드에서는 특수한 `@JvmInline` 애너테이션도 필요합니다.

```kotlin
@JvmInline
value class Password(val s: String)
```

`inline` 제어자는 이제 경고와 함께 지원 중단(deprecated)되었습니다.

[인라인 클래스에 대해 자세히 알아보기](inline-classes.md).

<video src="https://www.youtube.com/v/LpqvtgibbsQ" title="인라인 클래스에서 값 클래스로"/>

## Kotlin/JVM {id="kotlin-jvm"}

Kotlin/JVM에는 내부적인 측면과 사용자 측면 모두에서 다양한 개선이 이루어졌습니다. 가장 주목할 만한 변경 사항은 다음과 같습니다.

* [안정화된 JVM IR 백엔드](#stable-jvm-ir-backend)
* [새로운 기본 JVM 타깃: 1.8](#new-default-jvm-target-1-8)
* [invokedynamic을 통한 SAM 어댑터](#sam-adapters-via-invokedynamic)
* [invokedynamic을 통한 람다](#lambdas-via-invokedynamic)
* [@JvmDefault 및 기존 Xjvm-default 모드 지원 중단](#deprecation-of-jvmdefault-and-old-xjvm-default-modes)
* [Null 허용 여부(Nullability) 애너테이션 처리 개선](#improvements-to-handling-nullability-annotations)

### 안정화된 JVM IR 백엔드 {id="stable-jvm-ir-backend"}

Kotlin/JVM 컴파일러용 [IR 기반 백엔드](whatsnew14.md#new-jvm-ir-backend)가 이제 [안정화(Stable)](components-stability.md)되었으며 기본적으로 활성화됩니다.

[Kotlin 1.4.0](whatsnew14.md)부터 IR 기반 백엔드의 초기 버전을 미리보기로 제공해 왔으며, 이제 언어 버전 `1.5`의 기본 백엔드가 되었습니다. 이전 언어 버전의 경우 여전히 기존 백엔드가 기본값으로 사용됩니다.

IR 백엔드의 장점과 향후 개발 방향에 대한 자세한 내용은 [이 블로그 게시물](https://blog.jetbrains.com/kotlin/2021/02/the-jvm-backend-is-in-beta-let-s-make-it-stable-together/)에서 확인할 수 있습니다.

Kotlin 1.5.0에서 기존 백엔드를 사용해야 하는 경우, 프로젝트 구성 파일에 다음 줄을 추가할 수 있습니다.

* Gradle의 경우:

 <tabs group="build-script">
 <tab title="Kotlin" group-key="kotlin">

 ```kotlin
 tasks.withType<org.jetbrains.kotlin.gradle.dsl.KotlinJvmCompile> {
   kotlinOptions.useOldBackend = true
 }
 ```

 </tab>
 <tab title="Groovy" group-key="groovy">

 ```groovy
 tasks.withType(org.jetbrains.kotlin.gradle.dsl.KotlinJvmCompile) {
  kotlinOptions.useOldBackend = true
 }
 ```

 </tab>
 </tabs>

* Maven의 경우:

 ```xml
 <configuration>
     <args>
         <arg>-Xuse-old-backend</arg>
     </args>
 </configuration>
 ```

### 새로운 기본 JVM 타깃: 1.8 {id="new-default-jvm-target-1-8"}

Kotlin/JVM 컴파일의 기본 타깃 버전이 이제 `1.8`이 되었습니다. `1.6` 타깃은 지원 중단되었습니다.

JVM 1.6용 빌드가 필요한 경우에도 이 타깃으로 전환할 수 있습니다. 설정 방법은 다음을 참고하세요.

* [Gradle에서 설정](gradle-compiler-options.md#attributes-specific-to-jvm)
* [Maven에서 설정](maven-kotlin-compiler.md#attributes-specific-to-jvm)
* [커맨드라인 컴파일러에서 설정](compiler-reference.md#jvm-target-version)

### invokedynamic을 통한 SAM 어댑터 {id="sam-adapters-via-invokedynamic"}

Kotlin 1.5.0은 이제 SAM(단일 추상 메서드, Single Abstract Method) 변환 컴파일에 동적 호출(`invokedynamic`)을 사용합니다.
* SAM 타입이 [Java 인터페이스](java-interop.md#sam-conversions)인 경우 모든 식에 대해 적용
* SAM 타입이 [Kotlin 함수형 인터페이스](fun-interfaces.md#sam-conversions)인 경우 람다에 대해 적용

새로운 구현 방식은 [`LambdaMetafactory.metafactory()`](https://docs.oracle.com/javase/8/docs/api/java/lang/invoke/LambdaMetafactory.html#metafactory-java.lang.invoke.MethodHandles.Lookup-java.lang.String-java.lang.invoke.MethodType-java.lang.invoke.MethodType-java.lang.invoke.MethodHandle-java.lang.invoke.MethodType-)를 사용하며 컴파일 중에 보조 래퍼 클래스를 더 이상 생성하지 않습니다. 이를 통해 애플리케이션 JAR의 크기가 줄어들어 JVM 시작 성능이 향상됩니다.

익명 클래스 생성을 기반으로 하는 이전 구현 방식으로 롤백하려면 컴파일러 옵션 `-Xsam-conversions=class`를 추가하세요.

[Gradle](gradle-compiler-options.md), [Maven](maven-kotlin-compiler.md#specify-compiler-options) 및 [커맨드라인 컴파일러](compiler-reference.md#compiler-options)에서 컴파일러 옵션을 추가하는 방법을 확인해 보세요.

### invokedynamic을 통한 람다 {id="lambdas-via-invokedynamic"}

> 일반 Kotlin 람다를 invokedynamic으로 컴파일하는 기능은 [실험적(Experimental)](components-stability.md) 기능입니다. 언제든지 삭제되거나 변경될 수 있습니다.
> 옵트인(Opt-in)이 필요하며(자세한 내용은 아래 참조), 평가 목적으로만 사용해야 합니다. [YouTrack](https://youtrack.jetbrains.com/issue/KT-45375)을 통해 여러분의 피드백을 공유해 주시면 감사하겠습니다.
>
{style="warning"}

Kotlin 1.5.0에서는 (함수형 인터페이스의 인스턴스로 변환되지 않는) 일반 Kotlin 람다를 동적 호출(`invokedynamic`)로 컴파일하는 실험적 지원을 도입합니다. 이 구현은 [`LambdaMetafactory.metafactory()`](https://docs.oracle.com/javase/8/docs/api/java/lang/invoke/LambdaMetafactory.html#metafactory-java.lang.invoke.MethodHandles.Lookup-java.lang.String-java.lang.invoke.MethodType-java.lang.invoke.MethodType-java.lang.invoke.MethodHandle-java.lang.invoke.MethodType-)를 사용하여 런타임에 필요한 클래스를 효율적으로 생성하므로 더 가벼운 바이너리를 생성합니다. 현재 일반 람다 컴파일과 비교했을 때 다음과 같은 세 가지 제한 사항이 있습니다.

* invokedynamic으로 컴파일된 람다는 직렬화할 수 없습니다.
* 이러한 람다에서 `toString()`을 호출하면 가독성이 떨어지는 문자열 표현이 생성됩니다.
* 실험적인 [`reflect`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.reflect.jvm/reflect.html) API는 `LambdaMetafactory`로 생성된 람다를 지원하지 않습니다.

이 기능을 사용해 보려면 `-Xlambdas=indy` 컴파일러 옵션을 추가하세요. 이 [YouTrack 티켓](https://youtrack.jetbrains.com/issue/KT-45375)을 통해 피드백을 공유해 주시면 감사하겠습니다.

[Gradle](gradle-compiler-options.md), [Maven](maven-kotlin-compiler.md#specify-compiler-options) 및 [커맨드라인 컴파일러](compiler-reference.md#compiler-options)에서 컴파일러 옵션을 추가하는 방법을 확인해 보세요.

### @JvmDefault 및 기존 Xjvm-default 모드 지원 중단 {id="deprecation-of-jvmdefault-and-old-xjvm-default-modes"}

Kotlin 1.4.0 이전에는 `-Xjvm-default=enable` 및 `-Xjvm-default=compatibility` 모드와 함께 `@JvmDefault` 애너테이션이 제공되었습니다. 이는 Kotlin 인터페이스의 특정 비추상 멤버에 대해 JVM 디폴트 메서드를 생성하는 역할을 했습니다.

Kotlin 1.4.0에서는 프로젝트 전체에 대해 디폴트 메서드 생성을 활성화하는 [새로운 `Xjvm-default` 모드를 도입했습니다](https://blog.jetbrains.com/kotlin/2020/07/kotlin-1-4-m3-generating-default-methods-in-interfaces/).

Kotlin 1.5.0에서는 `@JvmDefault` 및 기존 Xjvm-default 모드인 `-Xjvm-default=enable`과 `-Xjvm-default=compatibility`를 지원 중단합니다.

[Java 상호 운용성에서의 디폴트 메서드에 대해 자세히 알아보기](java-to-kotlin-interop.md#default-methods-in-interfaces).

### Null 허용 여부(Nullability) 애너테이션 처리 개선 {id="improvements-to-handling-nullability-annotations"}

Kotlin은 [Null 허용 여부 애너테이션](java-interop.md#nullability-annotations)을 통해 Java의 타입 null 허용 정보를 처리할 수 있습니다. Kotlin 1.5.0에서는 이 기능에 대한 여러 개선 사항이 도입되었습니다.

* 의존성으로 사용되는 컴파일된 Java 라이브러리의 타입 아규먼트에 붙은 null 허용 여부 애너테이션을 읽습니다.
* 다음 대상에 대해 `TYPE_USE` 타깃을 가진 null 허용 여부 애너테이션을 지원합니다.
  * 배열(Arrays)
  * 가변 인자(Varargs)
  * 필드(Fields)
  * 타입 파라미터 및 해당 바운드(bounds)
  * 베이스 클래스 및 인터페이스의 타입 아규먼트
* null 허용 여부 애너테이션에 어떤 타입에 적용 가능한 여러 타깃이 있고 그중 하나가 `TYPE_USE`인 경우, `TYPE_USE`가 우선 적용됩니다.
  예를 들어, `@Nullable`이 `TYPE_USE`와 `METHOD`를 모두 타깃으로 지원하는 경우 `@Nullable String[] f()` 메서드 시그니처는 `fun f(): Array<String?>!`가 됩니다.

새롭게 지원되는 이러한 사례의 경우, Kotlin에서 Java를 호출할 때 잘못된 null 허용 여부 타입을 사용하면 경고가 발생합니다.
이러한 경우에 엄격 모드(strict mode, 오류 보고 포함)를 활성화하려면 `-Xtype-enhancement-improvements-strict-mode` 컴파일러 옵션을 사용하세요.

[Null 안정성 및 플랫폼 타입에 대해 자세히 알아보기](java-interop.md#null-safety-and-platform-types).

## Kotlin/Native {id="kotlin-native"}

Kotlin/Native의 성능과 안정성이 더욱 향상되었습니다. 주목할 만한 변경 사항은 다음과 같습니다.
* [성능 개선](#performance-improvements)
* [메모리 누수 검사기(Memory leak checker) 비활성화](#deactivation-of-the-memory-leak-checker)

### 성능 개선 {id="performance-improvements"}

1.5.0에서 Kotlin/Native는 컴파일과 실행 속도를 모두 향상시키는 일련의 성능 개선 사항을 적용받았습니다.

이제 `linuxX64`(Linux 호스트에서만) 및 `iosArm64` 타깃에 대해 디버그 모드에서 [컴파일러 캐시](https://blog.jetbrains.com/kotlin/2020/03/kotlin-1-3-70-released/#kotlin-native)가 지원됩니다. 컴파일러 캐시가 활성화되면 첫 번째 컴파일을 제외하고 대부분의 디버그 컴파일이 훨씬 빠르게 완료됩니다. 테스트 프로젝트 측정 결과 약 200%의 속도 향상이 나타났습니다.

새로운 타깃에 대해 컴파일러 캐시를 사용하려면 프로젝트의 `gradle.properties`에 다음 줄을 추가하여 옵트인하세요.
* `linuxX64`의 경우: `kotlin.native.cacheKind.linuxX64=static`
* `iosArm64`의 경우: `kotlin.native.cacheKind.iosArm64=static`

컴파일러 캐시를 활성화한 후 문제가 발생하면 이슈 트래커인 [YouTrack](https://kotl.in/issue)에 보고해 주세요.

Kotlin/Native 코드의 실행 속도를 높여주는 기타 개선 사항은 다음과 같습니다.
* 단순한(trivial) 프로퍼티 접근자가 인라인화됩니다.
* 문자열 리터럴에 대한 `trimIndent()`가 컴파일 중에 계산됩니다.

### 메모리 누수 검사기(Memory leak checker) 비활성화 {id="deactivation-of-the-memory-leak-checker"}

기본으로 내장된 Kotlin/Native 메모리 누수 검사기가 비활성화되었습니다.

이 검사기는 원래 내부용으로 설계되었으며, 모든 누수를 찾는 것이 아니라 제한된 수의 사례에서만 누수를 감지할 수 있었습니다. 게다가 나중에 애플리케이션 충돌을 일으킬 수 있는 문제가 있는 것으로 밝혀졌습니다. 따라서 메모리 누수 검사기를 끄기로 결정했습니다.

메모리 누수 검사기는 단위 테스트와 같은 특정 사례에서는 여전히 유용할 수 있습니다. 이러한 경우에는 다음 코드 라인을 추가하여 활성화할 수 있습니다.

```kotlin
Platform.isMemoryLeakCheckerActive = true
```

애플리케이션 런타임 환경에서 이 검사기를 활성화하는 것은 권장되지 않습니다.

## Kotlin/JS {id="kotlin-js"}

Kotlin/JS는 1.5.0에서 점진적인 변화를 맞이하고 있습니다. [JS IR 컴파일러 백엔드](js-ir-compiler.md)의 안정화 작업을 계속 진행하고 있으며 다음과 같은 기타 업데이트를 제공합니다.

* [webpack 5로 업그레이드](#upgrade-to-webpack-5)
* [IR 컴파일러용 프레임워크 및 라이브러리](#frameworks-and-libraries-for-the-ir-compiler)

### webpack 5로 업그레이드 {id="upgrade-to-webpack-5"}

Kotlin/JS Gradle 플러그인은 이제 브라우저 타깃에 대해 webpack 4 대신 webpack 5를 사용합니다. 이는 호환되지 않는 변경 사항을 수반하는 주요 webpack 업그레이드입니다. 커스텀 webpack 구성을 사용하는 경우 [webpack 5 릴리스 노트](https://webpack.js.org/blog/2020-10-10-webpack-5-release/)를 반드시 확인하세요.

[webpack을 사용한 Kotlin/JS 프로젝트 번들링에 대해 자세히 알아보기](js-project-setup.md#webpack-bundling).

### IR 컴파일러용 프레임워크 및 라이브러리 {id="frameworks-and-libraries-for-the-ir-compiler"}

> Kotlin/JS IR 컴파일러는 [알파(Alpha)](components-stability.md) 단계입니다. 향후 호환되지 않는 방식으로 변경될 수 있으며 수동 마이그레이션이 필요할 수 있습니다. [YouTrack](https://youtrack.jetbrains.com/issues/KT)을 통해 의견을 남겨주시면 감사하겠습니다.
>
{style="warning"}

Kotlin/JS 컴파일러용 IR 기반 백엔드 작업과 더불어, 라이브러리 작성자가 프로젝트를 `both` 모드로 빌드할 수 있도록 권장하고 지원하고 있습니다. 이를 통해 두 Kotlin/JS 컴파일러 모두를 위한 아티팩트를 생성할 수 있으므로 새로운 컴파일러의 생태계가 확장됩니다.

[KVision](https://kvision.io/), [fritz2](https://www.fritz2.dev/), [doodle](https://github.com/nacular/doodle) 등 널리 알려진 많은 프레임워크와 라이브러리가 이미 IR 백엔드에서 사용 가능합니다. 프로젝트에서 이러한 라이브러리를 사용 중이라면 이미 IR 백엔드로 빌드하여 이 백엔드가 제공하는 이점을 확인할 수 있습니다.

자체 라이브러리를 작성 중이라면 `both` 모드로 컴파일하여 사용자가 새로운 컴파일러에서도 해당 라이브러리를 사용할 수 있도록 해보세요.

## Kotlin Multiplatform {id="kotlin-multiplatform"}

Kotlin 1.5.0에서는 [각 플랫폼별 테스트 의존성 선택이 간소화](#simplified-test-dependencies-usage-in-multiplatform-projects)되었으며, 이제 Gradle 플러그인이 이를 자동으로 처리합니다.

[멀티플랫폼 프로젝트에서 문자(Char) 카테고리를 가져오는 새로운 API](#new-api-for-getting-a-char-category-now-available-in-multiplatform-code)도 사용할 수 있습니다.

## 표준 라이브러리 {id="standard-library"}

표준 라이브러리는 실험적인 부분의 안정화부터 새로운 기능 추가에 이르기까지 다양한 변경과 개선을 거쳤습니다.

* [안정화된 부호 없는 정수 타입](#stable-unsigned-integer-types)
* [대/소문자 변환을 위한 안정화된 로캘 무관(Locale-agnostic) API](#stable-locale-agnostic-api-for-upper-lowercasing-text)
* [안정화된 Char-to-integer 변환 API](#stable-char-to-integer-conversion-api)
* [안정화된 Path API](#stable-path-api)
* [내림 나눗셈(Floored division) 및 mod 연산자](#floored-division-and-the-mod-operator)
* [Duration API 변경 사항](#duration-api-changes)
* [멀티플랫폼 코드에서 사용 가능한 문자 카테고리 획득용 새 API](#new-api-for-getting-a-char-category-now-available-in-multiplatform-code)
* [새로운 컬렉션 함수 firstNotNullOf()](#new-collections-function-firstnotnullof)
* [String?.toBoolean()의 엄격한 버전](#strict-version-of-string-toboolean)

표준 라이브러리 변경 사항에 대한 자세한 내용은 [이 블로그 게시물](https://blog.jetbrains.com/kotlin/2021/04/kotlin-1-5-0-rc-released)에서 확인할 수 있습니다.

<video src="https://www.youtube.com/v/MyTkiT2I6-8" title="새로운 표준 라이브러리 기능"/>

### 안정화된 부호 없는 정수 타입 {id="stable-unsigned-integer-types"}

`UInt`, `ULong`, `UByte`, `UShort` 부호 없는 정수 타입이 이제 [안정화(Stable)](components-stability.md)되었습니다. 이들 타입에 대한 연산, 범위(range), 수열(progression)도 마찬가지로 안정화되었습니다. 부호 없는 배열 및 이에 대한 연산은 베타 상태로 유지됩니다.

[부호 없는 정수 타입에 대해 자세히 알아보기](unsigned-integer-types.md).

### 대/소문자 변환을 위한 안정화된 로캘 무관(Locale-agnostic) API {id="stable-locale-agnostic-api-for-upper-lowercasing-text"}

이번 릴리스에서는 텍스트의 대/소문자 변환을 위한 새로운 로캘 무관 API가 도입되었습니다. 이는 로캘에 민감한 기존의 `toLowerCase()`, `toUpperCase()`, `capitalize()`, `decapitalize()` API 함수를 대체합니다. 새 API를 사용하면 서로 다른 로캘 설정으로 인해 발생하는 오류를 방지할 수 있습니다.

Kotlin 1.5.0에서는 완전히 [안정화(Stable)](components-stability.md)된 다음과 같은 대체 함수들을 제공합니다.

* `String` 함수의 경우:

  |**이전 버전**|**1.5.0 대체 함수**|
  | --- | --- |
  |`String.toUpperCase()`|`String.uppercase()`|
  |`String.toLowerCase()`|`String.lowercase()`|
  |`String.capitalize()`|`String.replaceFirstChar { it.uppercase() }`|
  |`String.decapitalize()`|`String.replaceFirstChar { it.lowercase() }`|

* `Char` 함수의 경우:

  |**이전 버전**|**1.5.0 대체 함수**|
  | --- | --- |
  |`Char.toUpperCase()`|`Char.uppercaseChar(): Char`<br/>`Char.uppercase(): String`|
  |`Char.toLowerCase()`|`Char.lowercaseChar(): Char`<br/>`Char.lowercase(): String`|
  |`Char.toTitleCase()`|`Char.titlecaseChar(): Char`<br/>`Char.titlecase(): String`|

> Kotlin/JVM의 경우 명시적인 `Locale` 파라미터를 받는 오버로드된 `uppercase()`, `lowercase()`, `titlecase()` 함수도 제공됩니다.
>
{style="note"}

이전 API 함수는 지원 중단(deprecated)으로 표시되었으며 향후 릴리스에서 제거될 예정입니다.

텍스트 처리 함수에 대한 전체 변경 사항 목록은 [KEEP](https://github.com/Kotlin/KEEP/blob/master/proposals/stdlib/locale-agnostic-case-conversions.md)을 참조하세요.

### 안정화된 Char-to-integer 변환 API {id="stable-char-to-integer-conversion-api"}

Kotlin 1.5.0부터 새로운 char-to-code 및 char-to-digit 변환 함수가 [안정화(Stable)](components-stability.md)되었습니다. 이 함수들은 비슷한 string-to-Int 변환과 혼동되기 쉬웠던 기존 API 함수를 대체합니다.

새로운 API는 이러한 이름 혼동을 없애고 코드 동작을 더 명확하고 분명하게 만듭니다.

이번 릴리스에서는 명확하게 명명된 다음과 같은 함수 세트로 나뉜 `Char` 변환을 도입했습니다.

* `Char`의 정수 코드를 가져오고 주어진 코드로부터 `Char`를 구성하는 함수:

 ```kotlin
 fun Char(code: Int): Char
 fun Char(code: UShort): Char
 val Char.code: Int
 ```

* `Char`를 표현하는 숫자의 숫자 값(numeric value)으로 변환하는 함수:

 ```kotlin
 fun Char.digitToInt(radix: Int): Int
 fun Char.digitToIntOrNull(radix: Int): Int?
 ```

* 음이 아닌 한 자리 숫자를 나타내는 `Int`를 해당하는 `Char` 표현으로 변환하는 `Int` 확장 함수:

 ```kotlin
 fun Int.digitToChar(radix: Int): Char
 ```

`Int.toChar()`를 제외한 모든 구현을 포함하는 `Number.toChar()` 및 `Char.toInt()`와 같이 숫자 타입으로 변환하는 `Char` 확장 함수를 포함한 기존 변환 API는 이제 지원 중단되었습니다.

[KEEP에서 char-to-integer 변환 API에 대해 자세히 알아보기](https://github.com/Kotlin/KEEP/blob/master/proposals/stdlib/char-int-conversions.md).

### 안정화된 Path API {id="stable-path-api"}

`java.nio.file.Path`의 확장 기능을 제공하는 [실험적인 Path API](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.io.path/java.nio.file.-path/)가 이제 [안정화(Stable)](components-stability.md)되었습니다.

```kotlin
// div (/) 연산자를 사용하여 경로 구성
val baseDir = Path("/base")
val subDir = baseDir / "subdirectory"

// 디렉터리 내 파일 목록 조회
val kotlinFiles: List<Path> = Path("/home/user").listDirectoryEntries("*.kt")
```

[Path API에 대해 자세히 알아보기](whatsnew1420.md#extensions-for-java-nio-file-path).

### 내림 나눗셈(Floored division) 및 mod 연산자 {id="floored-division-and-the-mod-operator"}

표준 라이브러리에 모듈러 산술(modular arithmetics)을 위한 새로운 연산이 추가되었습니다.
* `floorDiv()`는 [내림 나눗셈(floored division)](https://en.wikipedia.org/wiki/Floor_and_ceiling_functions)의 결과를 반환합니다. 정수 타입에서 사용할 수 있습니다.
* `mod()`는 내림 나눗셈의 나머지(_modulus_)를 반환합니다. 모든 숫자 타입에서 사용할 수 있습니다.

이러한 연산은 기존의 [정수 나눗셈](numbers.md#integer-division) 및 [rem()](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin/-int/rem.html) 함수(또는 `%` 연산자)와 매우 유사해 보이지만 음수에서 다르게 작동합니다.
* `a.floorDiv(b)`는 일반 `/`와 달리 결과를 내림(더 작은 정수 쪽으로)하지만, `/`는 결과를 0에 더 가까운 정수로 자릅니다(truncate).
* `a.mod(b)`는 `a`와 `a.floorDiv(b) * b`의 차이입니다. 결과는 0이거나 `b`와 같은 부호를 갖는 반면, `a % b`는 다른 부호를 가질 수 있습니다.

```kotlin
fun main() {
//sampleStart
    println("Floored division -5/3: ${(-5).floorDiv(3)}")
    println( "Modulus: ${(-5).mod(3)}")
    
    println("Truncated division -5/3: ${-5 / 3}")
    println( "Remainder: ${-5 % 3}")
//sampleEnd    
}
```
{kotlin-runnable="true" kotlin-min-compiler-version="1.5"}

### Duration API 변경 사항 {id="duration-api-changes"}

> Duration API는 [실험적(Experimental)](components-stability.md)입니다. 언제든지 삭제되거나 변경될 수 있습니다.
> 평가 목적으로만 사용하세요. [YouTrack](https://youtrack.jetbrains.com/issues/KT)을 통해 여러분의 피드백을 남겨주시면 감사하겠습니다.
>
{style="warning"}

다양한 시간 단위로 기간의 양을 표현하기 위한 실험적인 [Duration](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.time/-duration/) 클래스가 있습니다. 1.5.0에서 Duration API에는 다음과 같은 변경 사항이 적용되었습니다.

* 더 나은 정밀도를 제공하기 위해 내부 값 표현에 `Double` 대신 `Long`을 사용합니다.
* 특정 시간 단위를 `Long`으로 변환하는 새로운 API가 추가되었습니다. 이는 `Double` 값으로 작동하며 현재 지원 중단된 기존 API를 대체합니다. 예를 들어, [`Duration.inWholeMinutes`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.time/-duration/in-whole-minutes.html)는 `Long`으로 표현된 기간 값을 반환하며 `Duration.inMinutes`를 대체합니다.
* 숫자로부터 `Duration`을 생성하기 위한 새로운 동반(companion) 함수가 추가되었습니다. 예를 들어, [`Duration.seconds(Int)`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.time/-duration/seconds.html)는 정수 초를 나타내는 `Duration` 객체를 생성합니다. `Int.seconds`와 같은 기존 확장 프로퍼티는 이제 지원 중단되었습니다.

```kotlin
import kotlin.time.Duration
import kotlin.time.ExperimentalTime

@ExperimentalTime
fun main() {
//sampleStart
    val duration = Duration.milliseconds(120000)
    println("There are ${duration.inWholeSeconds} seconds in ${duration.inWholeMinutes} minutes")
//sampleEnd
}
```
{validate="false"}

### 멀티플랫폼 코드에서 사용 가능한 문자 카테고리 획득용 새 API {id="new-api-for-getting-a-char-category-now-available-in-multiplatform-code"}

Kotlin 1.5.0에서는 멀티플랫폼 프로젝트에서 유니코드에 따른 문자의 카테고리를 가져오는 새로운 API를 도입합니다. 이제 모든 플랫폼과 공통 코드에서 여러 함수를 사용할 수 있습니다.

문자가 문자인지 숫자인지 확인하는 함수:
* [`Char.isDigit()`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.text/is-digit.html)
* [`Char.isLetter()`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.text/is-letter.html)
* [`Char.isLetterOrDigit()`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.text/is-letter-or-digit.html)

```kotlin
fun main() {
//sampleStart
    val chars = listOf('a', '1', '+')
    val (letterOrDigitList, notLetterOrDigitList) = chars.partition { it.isLetterOrDigit() }
    println(letterOrDigitList) // [a, 1]
    println(notLetterOrDigitList) // [+]
//sampleEnd    
}
```
{kotlin-runnable="true" kotlin-min-compiler-version="1.5"}

문자의 대/소문자를 확인하는 함수:
* [`Char.isLowerCase()`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.text/is-lower-case.html)
* [`Char.isUpperCase()`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.text/is-upper-case.html)
* [`Char.isTitleCase()`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.text/is-title-case.html)

```kotlin
fun main() {
//sampleStart
    val chars = listOf('ǅ', 'ǈ', 'ǋ', 'ǲ', '1', 'A', 'a', '+')
    val (titleCases, notTitleCases) = chars.partition { it.isTitleCase() }
    println(titleCases) // [ǅ, ǈ, ǋ, ǲ]
    println(notTitleCases) // [1, A, a, +]
//sampleEnd    
}
```
{kotlin-runnable="true" kotlin-min-compiler-version="1.5"}

기타 추가 함수:
* [`Char.isDefined()`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.text/is-defined.html)
* [`Char.isISOControl()`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.text/is-i-s-o-control.html)

유니코드에 따른 문자의 일반 카테고리를 나타내는 [`Char.category`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.text/category.html) 프로퍼티와 그 반환 타입인 enum 클래스 [`CharCategory`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.text/-char-category/)도 이제 멀티플랫폼 프로젝트에서 사용할 수 있습니다.

[문자에 대해 자세히 알아보기](characters.md).

### 새로운 컬렉션 함수 firstNotNullOf() {id="new-collections-function-firstnotnullof"}

새로운 [`firstNotNullOf()`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.collections/first-not-null-of.html) 및 [`firstNotNullOfOrNull()`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.collections/first-not-null-of-or-null.html) 함수는 [`mapNotNull()`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.collections/map-not-null.html)을 [`first()`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.collections/first.html) 또는 [`firstOrNull()`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.collections/first-or-null.html)과 결합한 것입니다.
이 함수들은 커스텀 셀렉터 함수로 원본 컬렉션을 매핑하고 null이 아닌 첫 번째 값을 반환합니다. 해당하는 값이 없으면 `firstNotNullOf()`는 예외를 던지고, `firstNotNullOfOrNull()`은 null을 반환합니다.

```kotlin
fun main() {
//sampleStart
    val data = listOf("Kotlin", "1.5")
    println(data.firstNotNullOf(String::toDoubleOrNull))
    println(data.firstNotNullOfOrNull(String::toIntOrNull))
//sampleEnd
}
```
{kotlin-runnable="true" kotlin-min-compiler-version="1.5"}

### String?.toBoolean()의 엄격한 버전 {id="strict-version-of-string-toboolean"}

기존의 [String?.toBoolean()](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.text/to-boolean.html)의 대소문자를 구분하는 엄격한 버전인 두 가지 새로운 함수가 도입되었습니다.
* [`String.toBooleanStrict()`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.text/to-boolean-strict.html)는 리터럴 `true` 및 `false`를 제외한 모든 입력에 대해 예외를 던집니다.
* [`String.toBooleanStrictOrNull()`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.text/to-boolean-strict-or-null.html)은 리터럴 `true` 및 `false`를 제외한 모든 입력에 대해 null을 반환합니다.

```kotlin
fun main() {
//sampleStart
    println("true".toBooleanStrict())
    println("1".toBooleanStrictOrNull())
    // println("1".toBooleanStrict()) // Exception
//sampleEnd    
}
```
{kotlin-runnable="true" kotlin-min-compiler-version="1.5"}

## kotlin-test 라이브러리 {id="kotlin-test-library"}
[kotlin-test](https://kotlinlang.org/api/latest/kotlin.test/) 라이브러리에 몇 가지 새로운 기능이 도입되었습니다.
* [멀티플랫폼 프로젝트에서 간소화된 테스트 의존성 사용](#simplified-test-dependencies-usage-in-multiplatform-projects)
* [Kotlin/JVM 소스 세트를 위한 테스트 프레임워크 자동 선택](#automatic-selection-of-a-testing-framework-for-kotlin-jvm-source-sets)
* [단언문(Assertion) 함수 업데이트](#assertion-function-updates)

### 멀티플랫폼 프로젝트에서 간소화된 테스트 의존성 사용 {id="simplified-test-dependencies-usage-in-multiplatform-projects"}

이제 `commonTest` 소스 세트에서 테스팅을 위한 의존성을 추가할 때 `kotlin-test` 의존성을 사용할 수 있으며, Gradle 플러그인이 각 테스트 소스 세트에 해당하는 플랫폼 의존성을 추론합니다.
* JVM 소스 세트용 `kotlin-test-junit`, [Kotlin/JVM 소스 세트를 위한 테스트 프레임워크 자동 선택](#automatic-selection-of-a-testing-framework-for-kotlin-jvm-source-sets) 참조
* Kotlin/JS 소스 세트용 `kotlin-test-js`
* 공통 소스 세트용 `kotlin-test-common` 및 `kotlin-test-annotations-common`
* Kotlin/Native 소스 세트의 경우 추가 아티팩트 없음

또한, 공유 소스 세트나 플랫폼별 소스 세트 어디서나 `kotlin-test` 의존성을 사용할 수 있습니다.

명시적 의존성이 설정된 기존의 kotlin-test 설정은 Gradle과 Maven 모두에서 계속 작동합니다.

[테스트 라이브러리 의존성 설정](gradle-configure-project.md#set-dependencies-on-test-libraries)에 대해 자세히 알아보세요.

### Kotlin/JVM 소스 세트를 위한 테스트 프레임워크 자동 선택 {id="automatic-selection-of-a-testing-framework-for-kotlin-jvm-source-sets"}

이제 Gradle 플러그인이 테스트 프레임워크에 대한 의존성을 자동으로 선택하고 추가합니다. 공통 소스 세트에 `kotlin-test` 의존성을 추가하기만 하면 됩니다.

Gradle은 기본적으로 JUnit 4를 사용합니다. 따라서 `kotlin("test")` 의존성은 JUnit 4용 변형(variant)인 `kotlin-test-junit`으로 해석됩니다.

<tabs group="build-script">
<tab title="Kotlin" group-key="kotlin">

```kotlin
kotlin {
    sourceSets {
        val commonTest by getting {
            dependencies {
                implementation(kotlin("test")) // JUnit 4에 대한 의존성을
                                               // 전이적(transitively)으로 가져옵니다.
            }
        }
    }
}
```

</tab>
<tab title="Groovy" group-key="groovy">

```groovy
kotlin {
    sourceSets {
        commonTest {
            dependencies {
                implementation kotlin("test") // JUnit 4에 대한 의존성을
                                              // 전이적(transitively)으로 가져옵니다.
            }
        }
    }
}
```

</tab>
</tabs>

테스트 작업(test task)에서 [`useJUnitPlatform()`](https://docs.gradle.org/current/javadoc/org/gradle/api/tasks/testing/Test.html#useJUnitPlatform) 또는 [`useTestNG()`](https://docs.gradle.org/current/javadoc/org/gradle/api/tasks/testing/Test.html#useTestNG)를 호출하여 JUnit 5 또는 TestNG를 선택할 수 있습니다.

```groovy
tasks {
    test {
        // TestNG 지원 활성화
        useTestNG()
        // 또는
        // JUnit Platform (일명 JUnit 5) 지원 활성화
        useJUnitPlatform()
    }
}
```

프로젝트의 `gradle.properties`에 `kotlin.test.infer.jvm.variant=false` 줄을 추가하여 테스트 프레임워크 자동 선택을 비활성화할 수 있습니다.

[테스트 라이브러리 의존성 설정](gradle-configure-project.md#set-dependencies-on-test-libraries)에 대해 자세히 알아보세요.

### 단언문(Assertion) 함수 업데이트 {id="assertion-function-updates"}

이번 릴리스에서는 새로운 단언문 함수가 추가되고 기존 함수가 개선되었습니다.

이제 `kotlin-test` 라이브러리에 다음과 같은 기능이 제공됩니다.

* **값의 타입 확인**

  새로운 `assertIs<T>` 및 `assertIsNot<T>`를 사용하여 값의 타입을 확인할 수 있습니다.

  ```kotlin
  @Test
  fun testFunction() {
      val s: Any = "test"
      assertIs<String>(s)  // 단언이 실패할 경우 s의 실제 타입을 언급하는 AssertionError 발생
      // assertIs 내부의 계약(contract) 덕분에 이제 s.length를 출력할 수 있습니다.
      println("${s.length}")
  }
  ```

  타입 소거(type erasure)로 인해 `assertIs<List<String>>(value)`와 같은 예시에서 이 assert 함수는 `value`가 `List` 타입인지만 확인하며 특정 `String` 요소 타입의 리스트인지까지는 확인하지 않습니다.

* **배열, 시퀀스 및 임의의 Iterable에 대한 컨테이너 내용 비교**

  [구조적 동등성(structural equality)](equality.md#structural-equality)을 구현하지 않는 서로 다른 컬렉션의 내용을 비교할 수 있는 오버로드된 새 `assertContentEquals()` 함수 세트가 제공됩니다.

  ```kotlin
  @Test
  fun test() {
      val expectedArray = arrayOf(1, 2, 3)
      val actualArray = Array(3) { it + 1 }
      assertContentEquals(expectedArray, actualArray)
  }
  ```

* **`Double` 및 `Float` 숫자를 위한 새로운 `assertEquals()` 및 `assertNotEquals()` 오버로드**

  `assertEquals()` 함수에 절대 정밀도로 두 개의 `Double` 또는 `Float` 숫자를 비교할 수 있는 새로운 오버로드가 추가되었습니다. 정밀도 값은 함수의 세 번째 파라미터로 지정합니다.

  ```kotlin
   @Test
  fun test() {
      val x = sin(PI)

      // 정밀도 파라미터
      val tolerance = 0.000001

      assertEquals(0.0, x, tolerance)
  }
  ```

* **컬렉션 및 요소의 내용을 확인하기 위한 새로운 함수**

  이제 `assertContains()` 함수를 사용하여 컬렉션이나 요소에 특정 항목이 포함되어 있는지 확인할 수 있습니다.
  Kotlin 컬렉션 및 `IntRange`, `String` 등 `contains()` 연산자를 가진 요소와 함께 사용할 수 있습니다.

  ```kotlin
  @Test
  fun test() {
      val sampleList = listOf<String>("sample", "sample2")
      val sampleString = "sample"
      assertContains(sampleList, sampleString)  // 컬렉션 내의 요소
      assertContains(sampleString, "amp")       // 문자열 내의 부분 문자열
  }
  ```

* **이제 `assertTrue()`, `assertFalse()`, `expect()` 함수가 인라인화됨**

  이제부터 이 함수들을 인라인 함수로 사용할 수 있으므로 람다 식 내부에서 [suspend 함수](composing-suspending-functions.md)를 호출하는 것이 가능해졌습니다.

  ```kotlin
  @Test
  fun test() = runBlocking<Unit> {
      val deferred = async { "Kotlin is nice" }
      assertTrue("Kotlin substring should be present") {
          deferred.await() .contains("Kotlin")
      }
  }
  ```

## kotlinx 라이브러리 {id="kotlinx-libraries"}

Kotlin 1.5.0과 함께 새로운 버전의 kotlinx 라이브러리들을 릴리스합니다.
* `kotlinx.coroutines` [1.5.0-RC](#coroutines-1-5-0-rc)
* `kotlinx.serialization` [1.2.1](#serialization-1-2-1)
* `kotlinx-datetime` [0.2.0](#datetime-0-2-0)

### Coroutines 1.5.0-RC {id="coroutines-1-5-0-rc"}

`kotlinx.coroutines` [1.5.0-RC](https://github.com/Kotlin/kotlinx.coroutines/releases/tag/1.5.0-RC)에는 다음 내용이 포함되어 있습니다.
* [새로운 채널 API](channels.md)
* 안정화된 리액티브 통합
* 기타 등등

Kotlin 1.5.0부터 [실험적인 코루틴](whatsnew14.md#exclusion-of-the-deprecated-experimental-coroutines)은 비활성화되며 `-Xcoroutines=experimental` 플래그는 더 이상 지원되지 않습니다.

자세한 내용은 [변경 로그](https://github.com/Kotlin/kotlinx.coroutines/releases/tag/1.5.0-RC) 및 [`kotlinx.coroutines` 1.5.0 릴리스 블로그 게시물](https://blog.jetbrains.com/kotlin/2021/05/kotlin-coroutines-1-5-0-released/)을 참고하세요.

<video src="https://www.youtube.com/v/EVLnWOcR0is" title="kotlinx.coroutines 1.5.0"/>

### Serialization 1.2.1 {id="serialization-1-2-1"}

`kotlinx.serialization` [1.2.1](https://github.com/Kotlin/kotlinx.serialization/releases/tag/v1.2.1)에는 다음 내용이 포함되어 있습니다.
* JSON 직렬화 성능 개선
* JSON 직렬화에서 여러 이름 지원
* `@Serializable` 클래스로부터 실험적인 .proto 스키마 생성 지원
* 기타 등등

자세한 내용은 [변경 로그](https://github.com/Kotlin/kotlinx.serialization/releases/tag/v1.2.1) 및 [`kotlinx.serialization` 1.2.1 릴리스 블로그 게시물](https://blog.jetbrains.com/kotlin/2021/05/kotlinx-serialization-1-2-released/)을 참고하세요.

<video src="https://www.youtube.com/v/698I_AH8h6s" title="kotlinx.serialization 1.2.1"/>

### dateTime 0.2.0 {id="datetime-0-2-0"}

`kotlinx-datetime` [0.2.0](https://github.com/Kotlin/kotlinx-datetime/releases/tag/v0.2.0)에는 다음 내용이 포함되어 있습니다.
* `@Serializable` Datetime 객체
* `DateTimePeriod` 및 `DatePeriod`의 정규화된 API
* 기타 등등

자세한 내용은 [변경 로그](https://github.com/Kotlin/kotlinx-datetime/releases/tag/v0.2.0) 및 [`kotlinx-datetime` 0.2.0 릴리스 블로그 게시물](https://blog.jetbrains.com/kotlin/2021/05/kotlinx-datetime-0-2-0-is-out/)을 참고하세요.

## Kotlin 1.5.0으로 마이그레이션 {id="migrating-to-kotlin-1-5-0"}

IntelliJ IDEA 및 Android Studio에서는 사용 가능해지는 즉시 Kotlin 플러그인을 1.5.0으로 업데이트하도록 제안합니다.

기존 프로젝트를 Kotlin 1.5.0으로 마이그레이션하려면 Kotlin 버전을 `1.5.0`으로 변경하고 Gradle 또는 Maven 프로젝트를 다시 임포트하기만 하면 됩니다. [Kotlin 1.5.0으로 업데이트하는 방법 알아보기](releases.md#update-to-a-new-kotlin-version).

Kotlin 1.5.0으로 새 프로젝트를 시작하려면 Kotlin 플러그인을 업데이트하고 **File** | **New** | **Project**에서 프로젝트 마법사를 실행하세요.

새 커맨드라인 컴파일러는 [GitHub 릴리스 페이지](https://github.com/JetBrains/kotlin/releases/tag/v1.5.0)에서 다운로드할 수 있습니다.

Kotlin 1.5.0은 기능 릴리스(feature release)이므로 언어에 호환되지 않는 변경 사항이 발생할 수 있습니다. 이러한 변경 사항에 대한 자세한 목록은 [Kotlin 1.5 호환성 가이드](compatibility-guide-15.md)에서 확인하세요.