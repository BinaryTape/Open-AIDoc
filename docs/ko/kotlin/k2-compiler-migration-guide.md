[//]: # (title: K2 컴파일러 마이그레이션 가이드)

Kotlin 언어와 생태계가 지속적으로 발전함에 따라 Kotlin 컴파일러 또한 진화해 왔습니다. 그 첫 번째 단계는 로직을 공유하는 새로운 JVM 및 JS IR(Intermediate Representation, 중간 표현) 백엔드의 도입이었으며, 이를 통해 서로 다른 플랫폼 타깃을 위한 코드 생성이 단순화되었습니다. 이제 컴파일러 진화의 다음 단계로 K2라는 새로운 프론트엔드가 도입되었습니다.

![Kotlin K2 컴파일러 아키텍처](k2-compiler-architecture.svg){width=700}

K2 컴파일러의 등장과 함께 Kotlin 프론트엔드는 완전히 새로 작성되었으며, 새롭고 훨씬 더 효율적인 아키텍처를 특징으로 합니다. 새 컴파일러가 가져온 근본적인 변화는 더 많은 시맨틱 정보를 포함하는 단일화된 통합 데이터 구조를 사용한다는 점입니다. 이 프론트엔드는 시맨틱 분석, 호출 확인(call resolution), 타입 추론을 수행하는 역할을 담당합니다.

새로운 아키텍처와 더욱 풍부해진 데이터 구조 덕분에 K2 컴파일러는 다음과 같은 이점을 제공합니다.

* **호출 확인 및 타입 추론 개선**: 컴파일러가 더욱 일관되게 동작하며 작성한 코드를 더 잘 이해합니다.
* **새로운 언어 기능에 대한 구문 설탕(syntactic sugar) 도입 용이**: 향후 새로운 기능이 도입될 때 더욱 간결하고 가독성 높은 코드를 사용할 수 있게 됩니다.
* **더 빠른 컴파일 시간**: 컴파일 시간이 [크게 단축](#performance-improvements)될 수 있습니다.
* **향상된 IDE 성능**: IntelliJ IDEA 및 Android Studio는 Kotlin 코드를 분석하는 데 K2 컴파일러를 사용하여 안정성을 높이고 성능 개선을 제공합니다. 자세한 내용은 [IDE 지원](#support-in-ides)을 참고하세요.

이 가이드에서는 다음 내용을 다룹니다.

* 새로운 K2 컴파일러의 이점 설명
* 마이그레이션 중 마주칠 수 있는 변경 사항 및 이에 맞춰 코드를 조정하는 방법 안내
* 이전 버전으로 롤백하는 방법 설명

> 새로운 K2 컴파일러는 2.0.0부터 기본적으로 활성화되어 있습니다. 새로운 K2 컴파일러뿐만 아니라 Kotlin 2.0.0에서 제공되는 새로운 기능에 대한 자세한 정보는 [Kotlin 2.0.0의 새로운 기능](whatsnew20.md)을 참고하세요.
>
{style="note"}

## 성능 개선 {id="performance-improvements"}

K2 컴파일러의 성능을 평가하기 위해 오픈 소스 프로젝트인 [Anki-Android](https://github.com/ankidroid/Anki-Android)와 [Exposed](https://github.com/JetBrains/Exposed) 두 곳에서 성능 테스트를 실행했습니다. 확인된 주요 성능 개선 사항은 다음과 같습니다.

* K2 컴파일러는 최대 94%의 컴파일 속도 향상을 제공합니다. 예를 들어 Anki-Android 프로젝트에서 클린 빌드 시간은 Kotlin 1.9.23의 57.7초에서 Kotlin 2.0.0의 29.7초로 단축되었습니다.
* K2 컴파일러를 사용하면 초기화 단계(initialization phase)가 최대 488% 더 빠릅니다. 예를 들어 Anki-Android 프로젝트의 경우 증분 빌드(incremental build)의 초기화 단계가 Kotlin 1.9.23의 0.126초에서 Kotlin 2.0.0에서는 단 0.022초로 줄어들었습니다.
* Kotlin K2 컴파일러는 이전 컴파일러와 비교하여 분석 단계(analysis phase)에서 최대 376% 더 빠릅니다. 예를 들어 Anki-Android 프로젝트에서 증분 빌드의 분석 시간은 Kotlin 1.9.23의 0.581초에서 Kotlin 2.0.0에서는 단 0.122초로 대폭 단축되었습니다.

이러한 개선 사항에 대한 자세한 정보와 K2 컴파일러 성능을 분석한 방식에 대해 더 알아보려면 [블로그 게시글](https://blog.jetbrains.com/kotlin/2024/04/k2-compiler-performance-benchmarks-and-how-to-measure-them-on-your-projects/)을 참고하세요.

## 언어 기능 개선 {id="language-feature-improvements"}

Kotlin K2 컴파일러는 [스마트 캐스트(smart casts)](#smart-casts) 및 [Kotlin Multiplatform](#kotlin-multiplatform)과 관련된 언어 기능을 개선합니다.

### 스마트 캐스트 {id="smart-casts"}

Kotlin 컴파일러는 특정 상황에서 객체를 특정 타입으로 자동 캐스팅할 수 있어 명시적으로 직접 지정하는 수고를 덜어줍니다. 이를 [스마트 캐스트(smart-casting)](typecasts.md#smart-casts)라고 부릅니다.
Kotlin K2 컴파일러는 이제 이전보다 훨씬 더 많은 시나리오에서 스마트 캐스트를 수행합니다.

Kotlin 2.0.0에서는 다음과 같은 영역에서 스마트 캐스트 관련 개선 사항이 적용되었습니다.

* [지역 변수 및 이후 스코프](#local-variables-and-further-scopes)
* [논리 or 연산자를 사용한 타입 검사](#type-checks-with-the-logical-or-operator)
* [인라인 함수](#inline-functions)
* [함수 타입을 갖는 프로퍼티](#properties-with-function-types)
* [예외 처리](#exception-handling)
* [증가 및 감소 연산자](#increment-and-decrement-operators)

#### 지역 변수 및 이후 스코프 {id="local-variables-and-further-scopes"}

이전에는 `if` 조건문 내에서 변수가 `null`이 아니라고 평가되면 해당 변수가 스마트 캐스트되었습니다. 그런 다음 이 변수에 대한 정보는 `if` 블록 스코프 내에서 계속 공유되었습니다.

그러나 `if` 조건문 **외부**에서 변수를 선언한 경우 `if` 조건문 내에서 해당 변수에 대한 정보를 사용할 수 없어 스마트 캐스트될 수 없었습니다. 이러한 동작은 `when` 표현식 및 `while` 루프에서도 동일하게 나타났습니다.

Kotlin 2.0.0부터는 `if`, `when` 또는 `while` 조건문에서 사용하기 전에 변수를 선언하면, 컴파일러가 수집한 해당 변수에 대한 모든 정보가 대응하는 블록에서 스마트 캐스트를 위해 접근 가능해집니다.

이는 불리언 조건을 변수로 추출하는 등의 작업을 수행할 때 유용할 수 있습니다. 변수에 의미 있는 이름을 부여함으로써 코드 가독성을 개선하고 이후 코드에서 변수를 재사용할 수 있게 됩니다. 예시:

```kotlin
class Cat {
    fun purr() {
        println("Purr purr")
    }
}

fun petAnimal(animal: Any) {
    val isCat = animal is Cat
    if (isCat) {
        // Kotlin 2.0.0에서는 컴파일러가 isCat에 대한 정보에 접근할 수 있으므로,
        // animal이 Cat 타입으로 스마트 캐스트되었음을 압니다.
        // 따라서 purr() 함수를 호출할 수 있습니다.
        // Kotlin 1.9.20에서는 컴파일러가 스마트 캐스트에 대해
        // 알지 못하므로 purr() 함수를 호출하면 에러가 발생합니다.
        animal.purr()
    }
}

fun main(){
    val kitty = Cat()
    petAnimal(kitty)
    // Purr purr
}
```
{kotlin-runnable="true" kotlin-min-compiler-version="2.0" id="kotlin-smart-casts-k2-local-variables" validate="false"}

#### 논리 or 연산자를 사용한 타입 검사 {id="type-checks-with-the-logical-or-operator"}

Kotlin 2.0.0에서는 `or` 연산자(`||`)로 객체에 대한 타입 검사를 결합할 경우, 가장 가까운 공통 상위 타입(common supertype)으로 스마트 캐스트됩니다. 이 변경 이전에는 항상 `Any` 타입으로 스마트 캐스트되었습니다.

이 경우 객체의 프로퍼티에 접근하거나 함수를 호출하기 전에 이후에 객체 타입을 수동으로 다시 확인해야 했습니다. 예시:

```kotlin
interface Status {
    fun signal() {}
}

interface Ok : Status
interface Postponed : Status
interface Declined : Status

fun signalCheck(signalStatus: Any) {
    if (signalStatus is Postponed || signalStatus is Declined) {
        // signalStatus가 공통 상위 타입인 Status로 스마트 캐스트됩니다.
        signalStatus.signal()
        // Kotlin 2.0.0 이전에는 signalStatus가 Any 타입으로 
        // 스마트 캐스트되었기 때문에 signal() 함수를 호출하면 
        // Unresolved reference 에러가 발생했습니다. signal() 함수는 
        // 다음과 같이 또 다른 타입 검사를 거친 후에만 성공적으로 호출할 수 있었습니다:
        
        // check(signalStatus is Status)
        // signalStatus.signal()
    }
}
```

> 공통 상위 타입은 [유니언 타입(union type)](https://en.wikipedia.org/wiki/Union_type)의 **근사치(approximation)**입니다. 유니언 타입은 [현재 Kotlin에서 지원되지 않습니다](https://youtrack.jetbrains.com/issue/KT-13108/Denotable-union-and-intersection-types).
>
{style="note"}

#### 인라인 함수 {id="inline-functions"}

Kotlin 2.0.0에서 K2 컴파일러는 인라인 함수를 다르게 취급하여, 다른 컴파일러 분석과 결합해 스마트 캐스트를 수행하는 것이 안전한지 여부를 판단할 수 있도록 합니다.

구체적으로 인라인 함수는 이제 암시적인 [`callsInPlace`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.contracts/-contract-builder/calls-in-place.html) 계약(contract)을 갖는 것으로 취급됩니다. 이는 인라인 함수로 전달된 모든 람다 함수가 그 자리에서(in place) 호출됨을 의미합니다. 람다 함수가 그 자리에서 호출되므로 컴파일러는 람다 함수가 해당 함수 본문에 포함된 변수에 대한 참조를 누출할 수 없다는 것을 알 수 있습니다.

컴파일러는 이러한 정보와 기타 컴파일러 분석을 함께 활용하여 캡처된 변수 중 어느 것을 스마트 캐스트하는 것이 안전한지 결정합니다. 예시:

```kotlin
interface Processor {
    fun process()
}

inline fun inlineAction(f: () -> Unit) = f()

fun nextProcessor(): Processor? = null

fun runProcessor(): Processor? {
    var processor: Processor? = null
    inlineAction {
        // Kotlin 2.0.0에서 컴파일러는 processor가 로컬 변수이고 
        // inlineAction()이 인라인 함수라는 것을 알고 있으므로, 
        // processor에 대한 참조가 누출될 수 없습니다. 따라서 
        // processor를 스마트 캐스트하는 것이 안전합니다.
      
        // processor가 null이 아니면 processor는 스마트 캐스트됩니다.
        if (processor != null) {
            // 컴파일러는 processor가 null이 아님을 알고 있으므로 
            // 안전한 호출(safe call)이 필요하지 않습니다.
            processor.process()

            // Kotlin 1.9.20에서는 안전한 호출을 수행해야 합니다:
            // processor?.process()
        }

        processor = nextProcessor()
    }

    return processor
}
```

#### 함수 타입을 갖는 프로퍼티 {id="properties-with-function-types"}

이전 버전의 Kotlin에는 함수 타입을 갖는 클래스 프로퍼티가 스마트 캐스트되지 않는 버그가 있었습니다. Kotlin 2.0.0 및 K2 컴파일러에서 이 동작을 수정했습니다. 예시:

```kotlin
class Holder(val provider: (() -> Unit)?) {
    fun process() {
        // Kotlin 2.0.0에서는 provider가 null이 아니면
        // 스마트 캐스트됩니다.
        if (provider != null) {
            // 컴파일러는 provider가 null이 아님을 압니다.
            provider()

            // 1.9.20에서는 컴파일러가 provider가 null이 아니라는 것을 알지 못하므로 
            // 다음과 같은 에러가 발생합니다:
            // Reference has a nullable type '(() -> Unit)?', use explicit '?.invoke()' to make a function-like call instead
        }
    }
}
```

이 변경 사항은 `invoke` 연산자를 오버로드하는 경우에도 적용됩니다. 예시:

```kotlin
interface Provider {
    operator fun invoke()
}

interface Processor : () -> String

class Holder(val provider: Provider?, val processor: Processor?) {
    fun process() {
        if (provider != null) {
            provider() 
            // 1.9.20에서는 컴파일러 에러가 발생합니다: 
            // Reference has a nullable type 'Provider?', use explicit '?.invoke()' to make a function-like call instead
        }
    }
}
```

#### 예외 처리 {id="exception-handling"}

Kotlin 2.0.0에서는 예외 처리가 개선되어 스마트 캐스트 정보가 `catch` 및 `finally` 블록으로 전달될 수 있습니다. 이 변경으로 컴파일러가 객체가 널 가능(nullable) 타입인지 여부를 계속 추적하므로 코드가 더욱 안전해집니다. 예시:

```kotlin
//sampleStart
fun testString() {
    var stringInput: String? = null
    // stringInput이 String 타입으로 스마트 캐스트됩니다.
    stringInput = ""
    try {
        // 컴파일러는 stringInput이 null이 아님을 압니다.
        println(stringInput.length)
        // 0

        // 컴파일러는 stringInput에 대한 이전 스마트 캐스트 정보를 무효화합니다. 
        // 이제 stringInput은 String? 타입을 가집니다.
        stringInput = null

        // 예외 발생
        if (2 > 1) throw Exception()
        stringInput = ""
    } catch (exception: Exception) {
        // Kotlin 2.0.0에서 컴파일러는 stringInput이 
        // null이 될 수 있음을 알고 있으므로 stringInput은 여전히 널 가능 타입으로 유지됩니다.
        println(stringInput?.length)
        // null

        // Kotlin 1.9.20에서 컴파일러는 안전한 호출이 필요하지 않다고 
        // 판단하지만, 이는 잘못된 동작입니다.
    }
}
//sampleEnd
fun main() {
    testString()
}
```
{kotlin-runnable="true" kotlin-min-compiler-version="2.0" id="kotlin-smart-casts-k2-exception-handling"}

#### 증가 및 감소 연산자 {id="increment-and-decrement-operators"}

Kotlin 2.0.0 이전에는 컴파일러가 증가 또는 감소 연산자를 사용한 후 객체의 타입이 변경될 수 있음을 이해하지 못했습니다. 컴파일러가 객체 타입을 정확하게 추적할 수 없었기 때문에 코드에서 미해결 참조(unresolved reference) 에러가 발생할 수 있었습니다. Kotlin 2.0.0에서는 이 문제가 해결되었습니다.

```kotlin
interface Rho {
    operator fun inc(): Sigma = TODO()
}

interface Sigma : Rho {
    fun sigma() = Unit
}

interface Tau {
    fun tau() = Unit
}

fun main(input: Rho) {
    var unknownObject: Rho = input

    // unknownObject가 Tau 인터페이스를 상속하는지 확인합니다.
    // unknownObject가 Rho와 Tau 인터페이스를 둘 다 상속할 수도 있다는 
    // 점에 유의하세요.
    if (unknownObject is Tau) {

        // Rho 인터페이스의 오버로드된 inc() 연산자를 사용합니다.
        // Kotlin 2.0.0에서는 unknownObject의 타입이 Sigma로 
        // 스마트 캐스트됩니다.
        ++unknownObject

        // Kotlin 2.0.0에서 컴파일러는 unknownObject가 Sigma 타입을 
        // 갖는다는 것을 알고 있으므로 sigma() 함수를 성공적으로 호출할 수 있습니다.
        unknownObject.sigma()

        // Kotlin 1.9.20에서는 inc()가 호출될 때 컴파일러가 스마트 캐스트를 
        // 수행하지 않으므로, 컴파일러는 unknownObject가 여전히 Tau 타입을 
        // 갖는다고 생각합니다. 따라서 sigma() 함수를 호출하면 
        // 컴파일 시점 에러가 발생합니다.
        
        // Kotlin 2.0.0에서 컴파일러는 unknownObject가 Sigma 타입을 
        // 갖는다는 것을 알고 있으므로 tau() 함수를 호출하면 컴파일 시점 
        // 에러가 발생합니다.
        unknownObject.tau()
        // Unresolved reference 'tau'

        // Kotlin 1.9.20에서는 컴파일러가 unknownObject가 Tau 타입을 
        // 갖는다고 잘못 판단하여 tau() 함수를 호출할 수 있지만, 
        // ClassCastException이 발생합니다.
    }
}
```
{kotlin-runnable="true" kotlin-min-compiler-version="2.0" id="kotlin-smart-casts-k2-increment-decrement-operators" validate="false"}

### Kotlin Multiplatform {id="kotlin-multiplatform"}

K2 컴파일러에는 다음과 같은 영역에서 Kotlin Multiplatform과 관련된 개선 사항이 있습니다.

* [컴파일 중 공통 소스와 플랫폼 소스의 분리](#separation-of-common-and-platform-sources-during-compilation)
* [expected 선언과 actual 선언 간의 서로 다른 가시성 수준](#different-visibility-levels-of-expected-and-actual-declarations)

#### 컴파일 중 공통 소스와 플랫폼 소스의 분리 {id="separation-of-common-and-platform-sources-during-compilation"}

이전에는 Kotlin 컴파일러의 설계 구조상 컴파일 시점에 공통(common) 및 플랫폼(platform) 소스 세트를 분리된 상태로 유지하지 못했습니다. 그 결과 공통 코드가 플랫폼 코드에 접근할 수 있었으며, 이는 플랫폼 간 동작의 차이로 이어졌습니다. 또한 공통 코드의 일부 컴파일러 설정 및 종속성이 플랫폼 코드로 유출되기도 했습니다.

Kotlin 2.0.0에서는 새로운 Kotlin K2 컴파일러 구현에 공통 소스 세트와 플랫폼 소스 세트 간의 엄격한 분리를 보장하도록 컴파일 방식의 재설계가 포함되었습니다. 이 변경 사항은 [expected 및 actual 함수](https://kotlinlang.org/docs/multiplatform/multiplatform-expect-actual.html#expected-and-actual-functions)를 사용할 때 가장 두드러집니다. 이전에는 공통 코드에서의 함수 호출이 플랫폼 코드의 함수로 확인(resolve)되는 일이 가능했습니다. 예시:

<table>
   <tr>
       <td>공통 코드</td>
       <td>플랫폼 코드</td>
   </tr>
   <tr>
<td>

```kotlin
fun foo(x: Any) = println("common foo")

fun exampleFunction() {
    foo(42)
}
```

</td>
<td>

```kotlin
// JVM
fun foo(x: Int) = println("platform foo")

// JavaScript
// JavaScript 플랫폼에는 foo() 함수 오버로드가 없습니다.
```

</td>
</tr>
</table>

이 예제에서 공통 코드는 실행되는 플랫폼에 따라 서로 다른 동작을 보입니다.

* JVM 플랫폼의 경우 공통 코드에서 `foo()` 함수를 호출하면 플랫폼 코드의 `foo()` 함수가 `platform foo`로 호출됩니다.
* JavaScript 플랫폼의 경우 플랫폼 코드에 해당 함수가 없으므로 공통 코드에서 `foo()` 함수를 호출하면 공통 코드의 `foo()` 함수가 `common foo`로 호출됩니다.

Kotlin 2.0.0에서는 공통 코드가 플랫폼 코드에 접근할 수 없으므로, 두 플랫폼 모두 `foo()` 함수를 공통 코드의 `foo()` 함수(`common foo`)로 올바르게 확인합니다.

플랫폼 전반에 걸친 동작의 일관성 개선 외에도, IntelliJ IDEA 또는 Android Studio와 컴파일러 간에 동작이 충돌하는 사례를 해결하기 위해 많은 노력을 기울였습니다. 예를 들어 [expected 및 actual 클래스](https://kotlinlang.org/docs/multiplatform/multiplatform-expect-actual.html#expected-and-actual-classes)를 사용할 때 다음과 같은 현상이 발생했습니다.

<table>
   <tr>
       <td>공통 코드</td>
       <td>플랫폼 코드</td>
   </tr>
   <tr>
<td>

```kotlin
expect class Identity {
    fun confirmIdentity(): String
}

fun common() {
    // 2.0.0 이전에는 IDE 전용 에러가 발생했습니다.
    Identity().confirmIdentity()
    // RESOLUTION_TO_CLASSIFIER : Expected class Identity has no default constructor.
}
```

</td>
<td>

```kotlin
actual class Identity {
    actual fun confirmIdentity() = "expect class fun: jvm"
}
```

</td>
</tr>
</table>

이 예제에서 기대 클래스(expected class) `Identity`에는 기본 생성자가 없으므로 공통 코드에서 성공적으로 호출할 수 없습니다. 이전에는 IDE에서만 에러가 보고되었고 JVM에서는 코드가 성공적으로 컴파일되었습니다. 그러나 이제 컴파일러가 에러를 올바르게 보고합니다.

```none
Expected class 'expect class Identity : Any' does not have default constructor
```

##### 확인(resolution) 동작이 변경되지 않는 경우 {id="when-resolution-behavior-doesn-t-change"}

현재 여전히 새로운 컴파일 체계로 마이그레이션하는 과정에 있으므로, 동일한 소스 세트 내에 있지 않은 함수를 호출할 때는 확인 동작이 기존과 동일합니다. 주로 공통 코드에서 멀티플랫폼 라이브러리의 오버로드를 사용할 때 이러한 차이를 확인할 수 있습니다.

서로 다른 시그니처를 가진 두 개의 `whichFun()` 함수가 포함된 라이브러리가 있다고 가정해 보겠습니다.

```kotlin
// 예제 라이브러리

// MODULE: common
fun whichFun(x: Any) = println("common function") 

// MODULE: JVM
fun whichFun(x: Int) = println("platform function")
```

공통 코드에서 `whichFun()` 함수를 호출하면 라이브러리에서 가장 적합한 인수 타입을 가진 함수가 확인됩니다.

```kotlin
// JVM 타깃에 대해 예제 라이브러리를 사용하는 프로젝트

// MODULE: common
fun main(){
    whichFun(2) 
    // platform function
}
```

이와 비교하여 동일한 소스 세트 내에서 `whichFun()`에 대한 오버로드를 선언한 경우, 작성한 코드가 플랫폼 전용 버전에 접근할 수 없으므로 공통 코드의 함수가 확인됩니다.

```kotlin
// 예제 라이브러리를 사용하지 않는 경우

// MODULE: common
fun whichFun(x: Any) = println("common function") 

fun main(){
    whichFun(2) 
    // common function
}

// MODULE: JVM
fun whichFun(x: Int) = println("platform function")
```

멀티플랫폼 라이브러리와 유사하게 `commonTest` 모듈은 별도의 소스 세트에 있으므로 여전히 플랫폼 전용 코드에 접근할 수 있습니다. 따라서 `commonTest` 모듈 내의 함수 호출 확인은 이전 컴파일 체계와 동일한 동작을 나타냅니다.

앞으로는 이러한 예외 사례들도 새로운 컴파일 체계에 맞춰 더욱 일관되게 동작하도록 변경될 예정입니다.

#### expected 선언과 actual 선언 간의 서로 다른 가시성 수준 {id="different-visibility-levels-of-expected-and-actual-declarations"}

Kotlin 2.0.0 이전에는 Kotlin Multiplatform 프로젝트에서 [expected 및 actual 선언](https://kotlinlang.org/docs/multiplatform/multiplatform-expect-actual.html)을 사용할 때 동일한 [가시성 수준(visibility level)](visibility-modifiers.md)을 가져야 했습니다.
이제 Kotlin 2.0.0에서는 actual 선언이 expected 선언보다 _더 허용적인(more permissive)_ 경우에 **한해** 서로 다른 가시성 수준을 지원합니다. 예시:

```kotlin
expect internal class Attribute // 가시성은 internal
actual class Attribute          // 기본 가시성은 public이며, 
                                // 이는 더 허용적입니다.
```

마찬가지로 actual 선언에서 [타입 별칭(type alias)](type-aliases.md)을 사용하는 경우, **기본 타입(underlying type)**의 가시성은 expected 선언과 같거나 더 허용적이어야 합니다. 예시:

```kotlin
expect internal class Attribute                 // 가시성은 internal
internal actual typealias Attribute = Expanded

class Expanded                                  // 기본 가시성은 public이며, 
                                                // 이는 더 허용적입니다.
```

## Kotlin K2 컴파일러 활성화 방법 {id="how-to-enable-the-kotlin-k2-compiler"}

Kotlin 2.0.0부터 Kotlin K2 컴파일러가 기본적으로 활성화됩니다.

Kotlin 버전을 업그레이드하려면 [Gradle](gradle-configure-project.md#apply-the-plugin) 및 [Maven](maven-configure-project.md) 빌드 스크립트에서 버전을 2.0.0 이상으로 변경하세요.

### Gradle에서 Kotlin 빌드 리포트 사용 {id="use-kotlin-build-reports-with-gradle"}

Kotlin [빌드 리포트(build reports)](gradle-compilation-and-caches.md#build-reports)는 Kotlin 컴파일러 작업의 다양한 컴파일 단계에서 소요된 시간뿐만 아니라 사용된 컴파일러 및 Kotlin 버전, 그리고 증분 컴파일 여부에 대한 정보를 제공합니다. 이러한 빌드 리포트는 빌드 성능을 평가하는 데 유용합니다. 모든 Gradle 작업의 성능에 대한 개요를 제공하므로 [Gradle build scans](https://scans.gradle.com/)보다 Kotlin 컴파일 파이프라인에 대한 더 많은 인사이트를 제공합니다.

#### 빌드 리포트 활성화 방법 {id="how-to-enable-build-reports"}

빌드 리포트를 활성화하려면 `gradle.properties` 파일에 빌드 리포트 출력을 저장할 위치를 선언하세요.

```none
kotlin.build.report.output=file
```

출력에 사용할 수 있는 값 및 그 조합은 다음과 같습니다.

| 옵션            | 설명                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
|---------------|--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| `file`        | 빌드 리포트를 사람이 읽을 수 있는 형식으로 로컬 파일에 저장합니다. 기본 경로는 `${project_folder}/build/reports/kotlin-build/${project_name}-timestamp.txt`입니다.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| `single_file` | 빌드 리포트를 객체 형식으로 지정된 로컬 파일에 저장합니다.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| `build_scan`  | 빌드 리포트를 [build scan](https://scans.gradle.com/)의 `custom values` 섹션에 저장합니다. Gradle Enterprise 플러그인은 커스텀 값의 수와 길이를 제한한다는 점에 유의하세요. 대규모 프로젝트에서는 일부 값이 손실될 수 있습니다.                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| `http`        | HTTP(S)를 사용하여 빌드 리포트를 전송합니다. POST 메서드로 JSON 형식의 메트릭을 전송합니다. 전송되는 데이터의 최신 버전은 [Kotlin 리포지토리](https://github.com/JetBrains/kotlin/blob/master/libraries/tools/kotlin-gradle-plugin/src/common/kotlin/org/jetbrains/kotlin/gradle/report/data/GradleCompileStatisticsData.kt)에서 확인할 수 있습니다. HTTP 엔드포인트 샘플은 [이 블로그 게시글](https://blog.jetbrains.com/kotlin/2022/06/introducing-kotlin-build-reports/?_gl=1*1a7pghy*_ga*MTcxMjc1NzE5Ny4xNjY1NDAzNjkz*_ga_9J976DJZ68*MTcxNTA3NjA2NS4zNzcuMS4xNzE1MDc2MDc5LjQ2LjAuMA..&_ga=2.265800911.1124071296.1714976764-1712757197.1665403693#enable_build_reports)에서 찾아볼 수 있습니다. |
| `json`        | 빌드 리포트를 JSON 형식으로 로컬 파일에 저장합니다. `kotlin.build.report.json.directory`에서 빌드 리포트의 위치를 설정하세요. 기본 이름은 `${project_name}-build-<date-time>-<index>.json`입니다.                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |

빌드 리포트로 수행할 수 있는 작업에 대한 자세한 내용은 [빌드 리포트](gradle-compilation-and-caches.md#build-reports)를 참고하세요.

## IDE 지원 {id="support-in-ides"}

IntelliJ IDEA와 Android Studio 모두 K2 컴파일러를 완벽하게 지원하며, 코드 분석, 코드 자동 완성 및 구문 강조(highlighting)를 개선하기 위해 기본적으로 사용합니다.
별도로 구성할 필요는 없습니다. 최신 버전으로 업데이트하여 향상된 기능을 확인해 보세요.

## Kotlin Playground에서 Kotlin K2 컴파일러 사용해 보기 {id="try-the-kotlin-k2-compiler-in-the-kotlin-playground"}

Kotlin Playground는 Kotlin 2.0.0 이상의 릴리스를 지원합니다. [직접 확인해 보세요!](https://pl.kotl.in/czuoQprce)

## 이전 컴파일러로 롤백하는 방법 {id="how-to-roll-back-to-the-previous-compiler"}

Kotlin 2.0.0–2.3.21에서 이전 컴파일러를 사용하려면 다음 중 하나를 수행하세요.

* `build.gradle.kts` 파일에서 [언어 버전을 `1.9`로 설정](gradle-compiler-options.md#example-of-setting-languageversion)합니다.

  또는
* 다음 컴파일러 옵션을 사용합니다: `-language-version 1.9`.

Kotlin 2.4.0부터는 이전 컴파일러로 롤백할 수 없습니다.

## 변경 사항 {id="changes"}

새로운 프론트엔드가 도입되면서 Kotlin 컴파일러에 몇 가지 변경 사항이 적용되었습니다. 여러분의 코드에 영향을 미치는 가장 중요한 변경 사항부터 시작하여, 무엇이 변경되었는지 설명하고 앞으로 권장되는 모범 사례를 자세히 살펴보겠습니다. 더 자세히 알고 싶으시다면, 추가적인 참고가 쉽도록 [주제별 영역](#per-subject-area)으로 정리해 둔 변경 사항을 확인해 보세요.

이 섹션에서는 다음 수정 사항들을 중점적으로 다룹니다.

* [뒷받침하는 필드(backing field)가 있는 open 프로퍼티의 즉각적인 초기화](#immediate-initialization-of-open-properties-with-backing-fields)
* [프로젝션된 수신 객체(projected receiver)에 대한 합성 세터(synthetic setter)의 지원 중단(Deprecated)](#deprecated-synthetics-setter-on-a-projected-receiver)
* [접근 불가능한 제네릭 타입의 사용 금지](#forbidden-use-of-inaccessible-generic-types)
* [동일한 이름의 Kotlin 프로퍼티와 Java 필드에 대한 일관된 해석 순서](#consistent-resolution-order-of-kotlin-properties-and-java-fields-with-the-same-name)
* [Java 원시 타입(primitive) 배열에 대한 향상된 null 안정성](#improved-null-safety-for-java-primitive-arrays)
* [expected 클래스의 추상 멤버에 대한 더 엄격한 규칙](#stricter-rules-for-abstract-members-in-expected-classes)

### 뒷받침하는 필드(backing field)가 있는 open 프로퍼티의 즉각적인 초기화 {id="immediate-initialization-of-open-properties-with-backing-fields"}

**무엇이 변경되었나요?**

Kotlin 2.0에서는 뒷받침하는 필드(backing field)가 있는 모든 `open` 프로퍼티를 즉시 초기화해야 합니다. 그렇지 않으면 컴파일 오류가 발생합니다. 이전에는 `open var` 프로퍼티만 즉시 초기화해야 했지만, 이제는 뒷받침하는 필드가 있는 `open val` 프로퍼티에도 이 규칙이 적용됩니다.

```kotlin
open class Base {
    open val a: Int
    open var b: Int
    
    init {
        // Kotlin 2.0부터 오류 발생 (이전에는 성공적으로 컴파일됨) 
        this.a = 1 //Error: open val must have initializer
        // 항상 오류 발생
        this.b = 1 // Error: open var must have initializer
    }
}

class Derived : Base() {
    override val a: Int = 2
    override var b = 2
}
```

이 변경을 통해 컴파일러의 동작이 더욱 예측 가능해집니다. 커스텀 세터를 가진 `var` 프로퍼티가 `open val` 프로퍼티를 오버라이드하는 예시를 생각해 보세요.

커스텀 세터가 사용되는 경우, 지연 초기화(deferred initialization)는 뒷받침하는 필드를 초기화하려는 것인지 아니면 세터를 호출하려는 것인지 불분명하여 혼란을 초래할 수 있습니다. 과거에는 세터를 호출하고자 했더라도 이전 컴파일러가 세터에서 뒷받침하는 필드를 초기화할 것이라고 보장할 수 없었습니다.

**이제 어떤 방법이 권장되나요?**

뒷받침하는 필드가 있는 open 프로퍼티는 항상 즉시 초기화하는 것을 권장합니다. 이 방식이 더 효율적이며 오류 발생 가능성이 적기 때문입니다.

하지만 프로퍼티를 즉시 초기화하고 싶지 않다면 다음과 같이 할 수 있습니다.

* 프로퍼티를 `final`로 만듭니다.
* 지연 초기화가 가능한 private 뒷받침하는 프로퍼티(backing property)를 사용합니다.

자세한 내용은 [YouTrack의 해당 이슈](https://youtrack.jetbrains.com/issue/KT-57555)를 참조하세요.

### 프로젝션된 수신 객체(projected receiver)에 대한 합성 세터(synthetic setter)의 지원 중단(Deprecated) {id="deprecated-synthetics-setter-on-a-projected-receiver"}

**무엇이 변경되었나요?**

Java 클래스의 합성 세터(synthetic setter)를 사용하여 해당 클래스의 프로젝션된 타입(projected type)과 충돌하는 타입을 할당하면 오류가 발생합니다.

`getFoo()` 및 `setFoo()` 메서드를 포함하는 `Container`라는 Java 클래스가 있다고 가정해 보겠습니다.

```java
public class Container<E> {
    public E getFoo() {
        return null;
    }
    public void setFoo(E foo) {}
}
```

`Container` 클래스의 인스턴스가 프로젝션된 타입을 갖는 다음과 같은 Kotlin 코드가 있는 경우, `setFoo()` 메서드를 사용하면 항상 오류가 발생합니다. 하지만 합성 프로퍼티인 `foo`의 경우 Kotlin 2.0.0부터 오류가 발생하기 시작합니다.

```kotlin
fun exampleFunction(starProjected: Container<*>, inProjected: Container<in Number>, sampleString: String) {
    starProjected.setFoo(sampleString)
    // Kotlin 1.0부터 오류 발생

    // 합성 세터 `foo`가 `setFoo()` 메서드로 해석됨
    starProjected.foo = sampleString
    // Kotlin 2.0.0부터 오류 발생

    inProjected.setFoo(sampleString)
    // Kotlin 1.0부터 오류 발생

    // 합성 세터 `foo`가 `setFoo()` 메서드로 해석됨
    inProjected.foo = sampleString
    // Kotlin 2.0.0부터 오류 발생
}
```

**이제 어떤 방법이 권장되나요?**

이 변경으로 인해 코드에 오류가 발생한다면, 타입 선언을 어떻게 구성했는지 다시 검토해 보는 것이 좋습니다. 타입 프로젝션을 사용할 필요가 없거나, 코드에서 해당 할당문을 제거해야 할 수도 있습니다.

자세한 내용은 [YouTrack의 해당 이슈](https://youtrack.jetbrains.com/issue/KT-54309)를 참조하세요.

### 접근 불가능한 제네릭 타입의 사용 금지 {id="forbidden-use-of-inaccessible-generic-types"}

**무엇이 변경되었나요?**

K2 컴파일러의 새로운 아키텍처로 인해, 접근 불가능한 제네릭 타입을 처리하는 방식이 변경되었습니다. 일반적으로 코드에서 접근 불가능한 제네릭 타입에 의존해서는 안 됩니다. 이는 프로젝트의 빌드 구성에 오류가 있어 컴파일러가 컴파일에 필요한 정보에 접근하지 못하고 있음을 의미하기 때문입니다. Kotlin 2.0.0에서는 접근 불가능한 제네릭 타입으로 함수 리터럴을 선언하거나 호출할 수 없으며, 접근 불가능한 제네릭 타입 인자를 가진 제네릭 타입을 사용할 수도 없습니다. 이 제한은 코드 뒷단에서 발생할 수 있는 컴파일러 오류를 방지하는 데 도움이 됩니다.

예를 들어, 한 모듈에 제네릭 클래스를 선언했다고 가정해 보겠습니다.

```kotlin
// 모듈 1
class Node<V>(val value: V)
```

모듈 1에 대한 의존성이 구성된 다른 모듈(모듈 2)이 있다면, 해당 코드는 `Node<V>` 클래스에 접근하여 함수 타입의 타입으로 사용할 수 있습니다.

```kotlin
// 모듈 2
fun execute(func: (Node<Int>) -> Unit) {}
// 함수가 성공적으로 컴파일됨
```

그러나 모듈 2에만 의존하는 세 번째 모듈(모듈 3)이 있도록 프로젝트가 잘못 구성된 경우, Kotlin 컴파일러는 모듈 3을 컴파일할 때 **모듈 1**에 있는 `Node<V>` 클래스에 접근할 수 없습니다. 이제 모듈 3에서 `Node<V>` 타입을 사용하는 모든 람다나 익명 함수는 Kotlin 2.0.0에서 오류를 발생시키므로, 이후 코드에서 발생할 수 있는 컴파일러 오류, 크래시 및 런타임 예외를 방지할 수 있습니다.

```kotlin
// 모듈 3
fun test() {
    // 암시적 람다 파라미터(it)의 타입이 접근 불가능한 Node로 
    // 해석되므로 Kotlin 2.0.0에서 오류가 발생함
    execute {}

    // 사용되지 않는 람다 파라미터(_)의 타입이 접근 불가능한 Node로 
    // 해석되므로 Kotlin 2.0.0에서 오류가 발생함
    execute { _ -> }

    // 사용되지 않는 익명 함수 파라미터(_)의 타입이 접근 불가능한 Node로 
    // 해석되므로 Kotlin 2.0.0에서 오류가 발생함
    execute(fun (_) {})
}
```

함수 리터럴이 접근 불가능한 제네릭 타입의 값 파라미터를 포함할 때 오류가 발생하는 것 외에도, 타입에 접근 불가능한 제네릭 타입 인자가 포함되어 있을 때도 오류가 발생합니다.

예를 들어, 모듈 1에 동일한 제네릭 클래스 선언이 있고, 모듈 2에서 또 다른 제네릭 클래스인 `Container<C>`를 선언했다고 가정해 보겠습니다. 또한, 모듈 2에서 제네릭 클래스 `Node<V>`를 타입 인자로 사용하는 `Container<C>` 관련 함수들을 선언합니다.

<table>
   <tr>
       <td>모듈 1</td>
       <td>모듈 2</td>
   </tr>
   <tr>
<td>

```kotlin
// 모듈 1
class Node<V>(val value: V)
```

</td>
<td>

```kotlin
// 모듈 2
class Container<C>(vararg val content: C)

// 제네릭 클래스 타입 인자를 갖는 
// 제네릭 클래스 타입의 함수들
fun produce(): Container<Node<Int>> = Container(Node(42))
fun consume(arg: Container<Node<Int>>) {}
```

</td>
</tr>
</table>

모듈 3에서 이러한 함수를 호출하려고 하면, 제네릭 클래스 `Node<V>`에 모듈 3에서 접근할 수 없으므로 Kotlin 2.0.0에서 오류가 발생합니다.

```kotlin
// 모듈 3
fun test() {
    // 제네릭 클래스 Node<V>에 접근할 수 없으므로 
    // Kotlin 2.0.0에서 오류가 발생함
    consume(produce())
}
```

향후 릴리스에서는 접근 불가능한 타입의 전반적인 사용에 대해 지원 중단(deprecate) 조치를 계속 이어갈 예정입니다. Kotlin 2.0.0에서는 이미 제네릭이 아닌 타입을 포함하여 접근 불가능한 타입이 사용되는 몇 가지 시나리오에 대해 경고를 추가하기 시작했습니다.

예를 들어, 이전 예제와 동일한 모듈 설정을 사용하되 제네릭 클래스 `Node<V>`를 비제네릭 클래스 `IntNode`로 변경하고, 모든 함수를 모듈 2에 선언해 보겠습니다.

<table>
   <tr>
       <td>모듈 1</td>
       <td>모듈 2</td>
   </tr>
   <tr>
<td>

```kotlin
// 모듈 1
class IntNode(val value: Int)
```

</td>
<td>

```kotlin
// 모듈 2
// `IntNode` 타입의 람다 파라미터를 
// 포함하는 함수
fun execute(func: (IntNode) -> Unit) {}

class Container<C>(vararg val content: C)

// `IntNode`를 타입 인자로 갖는 
// 제네릭 클래스 타입의 함수들
fun produce(): Container<IntNode> = Container(IntNode(42))
fun consume(arg: Container<IntNode>) {}
```

</td>
</tr>
</table>

모듈 3에서 이러한 함수를 호출하면 몇 가지 경고가 발생합니다.

```kotlin
// 모듈 3
fun test() {
    // IntNode 클래스에 접근할 수 없으므로 
    // Kotlin 2.0.0에서 경고가 발생함

    execute {}
    // Class 'IntNode' of the parameter 'it' is inaccessible.

    execute { _ -> }
    execute(fun (_) {})
    // Class 'IntNode' of the parameter '_' is inaccessible.

    // IntNode에 접근할 수 없으므로 
    // 향후 Kotlin 릴리스에서 경고가 발생할 예정임
    consume(produce())
}
```

**이제 어떤 방법이 권장되나요?**

접근 불가능한 제네릭 타입과 관련된 새로운 경고가 발생한다면, 빌드 시스템 구성에 문제가 있을 가능성이 매우 높습니다. 빌드 스크립트와 구성을 확인해 보시기를 권장합니다.

최후의 수단으로 모듈 3에 모듈 1에 대한 직접 의존성을 구성할 수 있습니다. 또는 동일한 모듈 내에서 타입에 접근할 수 있도록 코드를 수정할 수도 있습니다.

자세한 내용은 [YouTrack의 해당 이슈](https://youtrack.jetbrains.com/issue/KT-64474)를 참조하세요.

### 동일한 이름의 Kotlin 프로퍼티와 Java 필드에 대한 일관된 해석 순서 {id="consistent-resolution-order-of-kotlin-properties-and-java-fields-with-the-same-name"}

**무엇이 변경되었나요?**

Kotlin 2.0.0 이전에는 서로 상속 관계에 있으면서 이름이 같은 Kotlin 프로퍼티와 Java 필드를 포함하는 Java 및 Kotlin 클래스를 함께 사용할 때, 중복된 이름에 대한 해석(resolution) 동작이 일관되지 않았습니다. 또한 IntelliJ IDEA와 컴파일러 간의 동작 충돌도 있었습니다. Kotlin 2.0.0을 위한 새로운 해석 동작을 개발하면서 사용자에게 미치는 영향을 최소화하는 것을 목표로 삼았습니다.

예를 들어, 다음과 같은 Java 클래스 `Base`가 있다고 가정해 보겠습니다.

```java
public class Base {
    public String a = "a";

    public String b = "b";
}
```

앞서 언급한 `Base` 클래스를 상속하는 Kotlin 클래스 `Derived`도 있다고 가정해 보겠습니다.

```kotlin
class Derived : Base() {
    val a = "aa"

    // 커스텀 get() 함수 선언
    val b get() = "bb"
}

fun main() {
    // Derived.a로 해석됨
    println(a)
    // aa

    // Base.b로 해석됨
    println(b)
    // b
}
```

Kotlin 2.0.0 이전에는 `a`가 `Derived` Kotlin 클래스 내의 Kotlin 프로퍼티로 해석되는 반면, `b`는 `Base` Java 클래스의 Java 필드로 해석되었습니다.

Kotlin 2.0.0에서는 예제의 해석 동작이 일관되게 변경되어, Kotlin 프로퍼티가 동일한 이름의 Java 필드보다 우선하도록 보장합니다. 이제 `b`는 `Derived.b`로 해석됩니다.

> Kotlin 2.0.0 이전에는 IntelliJ IDEA를 사용하여 `a`의 선언이나 사용 위치로 이동할 때, Kotlin 프로퍼티로 이동해야 함에도 불구하고 잘못하여 Java 필드로 이동했습니다.
> 
> Kotlin 2.0.0부터 IntelliJ IDEA는 컴파일러와 동일한 위치로 올바르게 이동합니다.
>
{style="note"}

일반적인 규칙은 서브클래스가 우선순위를 갖는다는 것입니다. 앞선 예제에서 `Derived`가 `Base` Java 클래스의 서브클래스이므로 `Derived` 클래스의 Kotlin 프로퍼티 `a`가 해석된 것이 이를 보여줍니다.

상속 관계가 반대여서 Java 클래스가 Kotlin 클래스를 상속하는 경우에는 서브클래스의 Java 필드가 동일한 이름의 Kotlin 프로퍼티보다 우선합니다.

다음 예제를 살펴보겠습니다.

<table>
   <tr>
       <td>Kotlin</td>
       <td>Java</td>
   </tr>
   <tr>
<td>

```kotlin
open class Base {
    val a = "aa"
}
```

</td>
<td>

```java
public class Derived extends Base {
    public String a = "a";
}
```

</td>
</tr>
</table>

이제 다음 코드에서:

```kotlin
fun main() {
    // Derived.a로 해석됨
    println(a)
    // a
}
```

**이제 어떤 방법이 권장되나요?**

이 변경 사항이 코드에 영향을 준다면, 굳이 중복된 이름을 사용할 필요가 있는지 검토해 보세요. 동일한 이름의 필드 또는 프로퍼티를 포함하고 서로를 상속하는 Java 또는 Kotlin 클래스를 사용해야 하는 경우, 서브클래스의 필드나 프로퍼티가 항상 우선권을 갖는다는 점을 유념하시기 바랍니다.

자세한 내용은 [YouTrack의 해당 이슈](https://youtrack.jetbrains.com/issue/KT-55017)를 참조하세요.

### Java 원시 타입(primitive) 배열에 대한 향상된 null 안정성 {id="improved-null-safety-for-java-primitive-arrays"}

**무엇이 변경되었나요?**

Kotlin 2.0.0부터 컴파일러는 Kotlin으로 임포트된 Java 원시 타입 배열의 null 가능성(nullability)을 올바르게 추론합니다. 이제 Java 원시 타입 배열과 함께 사용된 `TYPE_USE` 애너테이션의 고유 null 가능성을 유지하며, 애너테이션에 맞지 않게 값이 사용될 경우 오류를 발생시킵니다.

일반적으로 `@Nullable` 및 `@NotNull` 애너테이션이 적용된 Java 타입을 Kotlin에서 호출하면 적절한 고유 null 가능성이 부여됩니다.

```java
interface DataService {
    @NotNull ResultContainer<@Nullable String> fetchData();
}
```
```kotlin
val dataService: DataService = ... 
dataService.fetchData() // -> ResultContainer<String?>
```

그러나 이전에는 Java 원시 타입 배열을 Kotlin으로 임포트할 때 모든 `TYPE_USE` 애너테이션이 유실되어 플랫폼 null 가능성(platform nullability)으로 이어졌고, 잠재적으로 안전하지 않은 코드가 생성될 수 있었습니다.

```java
interface DataProvider {
    int @Nullable [] fetchData();
}
```

```kotlin
val dataService: DataProvider = ...
dataService.fetchData() // -> IntArray .. IntArray?
// 애너테이션에 따르면 `dataService.fetchData()`가 `null`일 수 있음에도 오류가 발생하지 않음
// 이로 인해 NullPointerException이 발생할 수 있음
dataService.fetchData()[0]
```
이 문제는 선언 자체에 붙은 null 가능성 애너테이션에는 영향을 미치지 않았으며, `TYPE_USE` 애너테이션에만 영향을 미쳤다는 점에 유의하세요.

**이제 어떤 방법이 권장되나요?**

Kotlin 2.0.0에서는 Java 원시 타입 배열에 대한 null 안정성이 Kotlin의 표준으로 적용되므로, 이를 사용하고 있다면 코드에 새로운 경고나 오류가 있는지 확인하세요.

* 명시적인 null 검사 없이 `@Nullable` Java 원시 타입 배열을 사용하는 코드나, null을 허용하지 않는 원시 타입 배열을 기대하는 Java 메서드에 `null`을 전달하려고 시도하는 코드는 이제 컴파일에 실패합니다.
* null 검사가 포함된 `@NotNull` 원시 타입 배열을 사용하면 "Unnecessary safe call" 또는 "Comparison with null always false" 경고가 발생합니다.

자세한 내용은 [YouTrack의 해당 이슈](https://youtrack.jetbrains.com/issue/KT-54521)를 참조하세요.

### expected 클래스의 추상 멤버에 대한 더 엄격한 규칙 {id="stricter-rules-for-abstract-members-in-expected-classes"}

> Expected 및 actual 클래스는 [Beta](components-stability.md#stability-levels-explained) 상태입니다.
> 거의 안정화되었지만, 향후 마이그레이션 단계가 필요할 수 있습니다.
> 사용자가 수정해야 할 사항을 최소화할 수 있도록 최선을 다하겠습니다.
>
{style="warning"}

**무엇이 변경되었나요?**

K2 컴파일러로 컴파일하는 동안 공통(common) 소스와 플랫폼(platform) 소스가 분리됨에 따라, expected 클래스의 추상 멤버에 대해 더 엄격한 규칙이 적용되었습니다.

이전 컴파일러에서는 expected 비추상 클래스가 함수를 [오버라이드](inheritance.md#overriding-rules)하지 않고도 추상 함수를 상속받는 것이 가능했습니다. 컴파일러가 공통 코드와 플랫폼 코드에 동시에 접근할 수 있었기 때문에, 컴파일러는 추상 함수에 해당하는 오버라이드 및 정의가 actual 클래스에 존재하는지 확인할 수 있었습니다.

이제 공통 소스와 플랫폼 소스가 별도로 컴파일되므로, 컴파일러가 함수가 추상 함수가 아님을 알 수 있도록 상속된 함수를 expected 클래스에서 명시적으로 오버라이드해야 합니다. 그렇지 않으면 컴파일러가 `ABSTRACT_MEMBER_NOT_IMPLEMENTED` 오류를 보고합니다.

예를 들어, 공통 소스 세트에 추상 함수 `listFiles()`를 가진 `FileSystem`이라는 추상 클래스를 선언했다고 가정해 보겠습니다. 그리고 플랫폼 소스 세트에 actual 선언의 일부로 `listFiles()` 함수를 정의합니다.

공통 코드에서 `FileSystem` 클래스를 상속하는 `PlatformFileSystem`이라는 expected 비추상 클래스가 있는 경우, `PlatformFileSystem` 클래스는 추상 함수 `listFiles()`를 상속받습니다. 그러나 Kotlin에서는 비추상 클래스 내에 추상 함수를 둘 수 없습니다. `listFiles()` 함수를 비추상 함수로 만들려면 `abstract` 키워드 없이 오버라이드로 선언해야 합니다.

<table>
   <tr>
       <td>공통 코드</td>
       <td>플랫폼 코드</td>
   </tr>
   <tr>
<td>

```kotlin
abstract class FileSystem {
    abstract fun listFiles()
}
expect open class PlatformFileSystem() : FileSystem {
    // Kotlin 2.0.0에서는 명시적인 오버라이드가 필요함
    expect override fun listFiles()
    // Kotlin 2.0.0 이전에는 오버라이드가 필요하지 않았음
}
```

</td>
<td>

```kotlin
actual open class PlatformFileSystem : FileSystem {
    actual override fun listFiles() {}
}
```

</td>
</tr>
</table>

**이제 어떤 방법이 권장되나요?**

expected 비추상 클래스에서 추상 함수를 상속받는 경우, 비추상 오버라이드를 추가하세요.

자세한 내용은 [YouTrack의 해당 이슈](https://youtrack.jetbrains.com/issue/KT-59739/K2-MPP-reports-ABSTRACTMEMBERNOTIMPLEMENTED-for-inheritor-in-common-code-when-the-implementation-is-located-in-the-actual)를 참조하세요.

### 주제별 영역 {id="per-subject-area"}

이 섹션에는 코드에 영향을 미칠 가능성은 적지만 추가적인 참고를 위해 관련 YouTrack 이슈 링크를 제공하는 변경 사항들이 나열되어 있습니다. 이슈 ID 옆에 별표(*)가 표시된 변경 사항은 이 섹션의 앞부분에서 설명된 내용입니다.

#### 타입 추론(Type inference) {initial-collapse-state="collapsed" collapsible="true" id="type-inference"}

| 이슈 ID | 제목 |
|---|---|
| [KT-64189](https://youtrack.jetbrains.com/issue/KT-64189) | Incorrect type in compiled function signature of property reference if the type is Normal explicitly |
| [KT-47986](https://youtrack.jetbrains.com/issue/KT-47986) | Forbid implicit inferring a type variable into an upper bound in the builder inference context |
| [KT-59275](https://youtrack.jetbrains.com/issue/KT-59275) | K2: Require explicit type arguments for generic annotation calls in array literals |
| [KT-53752](https://youtrack.jetbrains.com/issue/KT-53752) | Missed subtyping check for an intersection type |
| [KT-59138](https://youtrack.jetbrains.com/issue/KT-59138) | Change Java type parameter based types default representation in Kotlin |
| [KT-57178](https://youtrack.jetbrains.com/issue/KT-57178) | Change inferred type of prefix increment to return type of getter instead of return type of inc() operator |
| [KT-57609](https://youtrack.jetbrains.com/issue/KT-57609) | K2: Stop relying on the presence of @UnsafeVariance using for contravariant parameters |
| [KT-57620](https://youtrack.jetbrains.com/issue/KT-57620) | K2: Forbid resolution to subsumed members for raw types |
| [KT-64641](https://youtrack.jetbrains.com/issue/KT-64641) | K2: Properly inferred type of callable reference to a callable with extension-function parameter |
| [KT-57011](https://youtrack.jetbrains.com/issue/KT-57011) | Make real type of a destructuring variable consistent with explicit type when specified |
| [KT-38895](https://youtrack.jetbrains.com/issue/KT-38895) | K2: Fix inconsistent behavior with integer literals overflow |
| [KT-54862](https://youtrack.jetbrains.com/issue/KT-54862) | Anonymous type can be exposed from anonymous function from type argument |
| [KT-22379](https://youtrack.jetbrains.com/issue/KT-22379) | Condition of while-loop with break can produce unsound smartcast |
| [KT-62507](https://youtrack.jetbrains.com/issue/KT-62507) | K2: Prohibit smart cast in common code for expect/actual top-level property |
| [KT-65750](https://youtrack.jetbrains.com/issue/KT-65750) | Increment and plus operators that change return type must affect smart casts |
| [KT-65349](https://youtrack.jetbrains.com/issue/KT-65349) | [LC] K2: specifying variable types explicitly breaks bound smart casts in some cases that worked in K1 |

#### 제네릭(Generics) {initial-collapse-state="collapsed" collapsible="true" id="generics"}

| 이슈 ID | 제목 |
|---|---|
| [KT-54309](https://youtrack.jetbrains.com/issue/KT-54309)* | [Deprecate use of a synthetic setter on a projected receiver](#deprecated-synthetics-setter-on-a-projected-receiver) |
| [KT-57600](https://youtrack.jetbrains.com/issue/KT-57600) | Forbid overriding of Java method with raw-typed parameter with generic typed parameter |
| [KT-54663](https://youtrack.jetbrains.com/issue/KT-54663) | Forbid passing possibly nullable type parameter to \`in\` projected DNN parameter |
| [KT-54066](https://youtrack.jetbrains.com/issue/KT-54066) | Deprecate upper bound violation in typealias constructors |
| [KT-49404](https://youtrack.jetbrains.com/issue/KT-49404) | Fix type unsoundness for contravariant captured type based on Java class |
| [KT-61718](https://youtrack.jetbrains.com/issue/KT-61718) | Forbid unsound code with self upper bounds and captured types |
| [KT-61749](https://youtrack.jetbrains.com/issue/KT-61749) | Forbid unsound bound violation in generic inner class of generic outer class |
| [KT-62923](https://youtrack.jetbrains.com/issue/KT-62923) | K2: Introduce PROJECTION_IN_IMMEDIATE_ARGUMENT_TO_SUPERTYPE for projections of outer super types of inner class |
| [KT-63243](https://youtrack.jetbrains.com/issue/KT-63243) | Report MANY_IMPL_MEMBER_NOT_IMPLEMENTED when inheriting from collection of primitives with an extra specialized implementation from another supertype |
| [KT-60305](https://youtrack.jetbrains.com/issue/KT-60305) | K2: Prohibit constructor call and inheritance on type alias that has variance modifiers in expanded type |
| [KT-64965](https://youtrack.jetbrains.com/issue/KT-64965) | Fix type hole caused by improper handling of captured types with self-upper bounds |
| [KT-64966](https://youtrack.jetbrains.com/issue/KT-64966) | Forbid generic delegating constructor calls with wrong type for generic parameter |
| [KT-65712](https://youtrack.jetbrains.com/issue/KT-65712) | Report missing upper bound violation when upper bound is captured type |

#### 해석(Resolution) {initial-collapse-state="collapsed" collapsible="true" id="resolution"}

| 이슈 ID | 제목 |
|---|---|
| [KT-55017](https://youtrack.jetbrains.com/issue/KT-55017)* | [Choose Kotlin property from derived class during overload resolution with Java field from base class](#consistent-resolution-order-of-kotlin-properties-and-java-fields-with-the-same-name) |
| [KT-58260](https://youtrack.jetbrains.com/issue/KT-58260) | Make invoke convention works consistently with expected desugaring |
| [KT-62866](https://youtrack.jetbrains.com/issue/KT-62866) | K2: Change qualifier resolution behavior when companion object is preferred against static scope |
| [KT-57750](https://youtrack.jetbrains.com/issue/KT-57750) | Report ambiguity error when resolving types and having the same-named classes star imported |
| [KT-63558](https://youtrack.jetbrains.com/issue/KT-63558) | K2: migrate resolution around COMPATIBILITY_WARNING |
| [KT-51194](https://youtrack.jetbrains.com/issue/KT-51194) | False negative CONFLICTING_INHERITED_MEMBERS when dependency class contained in two different versions of the same dependency |
| [KT-37592](https://youtrack.jetbrains.com/issue/KT-37592) | Property invoke of a functional type with receiver is preferred over extension function invoke |
| [KT-51666](https://youtrack.jetbrains.com/issue/KT-51666) | Qualified this: introduce/prioritize this qualified with type case |
| [KT-54166](https://youtrack.jetbrains.com/issue/KT-54166) | Confirm unspecified behavior in case of FQ name conflicts in classpath |
| [KT-64431](https://youtrack.jetbrains.com/issue/KT-64431) | K2: forbid using typealiases as qualifier in imports |
| [KT-56520](https://youtrack.jetbrains.com/issue/KT-56520) | K1/K2: incorrect work of resolve tower for type references with ambiguity at lower level |

#### 가시성(Visibility) {initial-collapse-state="collapsed" collapsible="true" id="visibility"}

| 이슈 ID | 제목 |
|---|---|
| [KT-64474](https://youtrack.jetbrains.com/issue/KT-64474/)* | [Declare usages of inaccessible types as unspecified behavior](#forbidden-use-of-inaccessible-generic-types) |
| [KT-55179](https://youtrack.jetbrains.com/issue/KT-55179) | False negative PRIVATE_CLASS_MEMBER_FROM_INLINE on calling private class companion object member from internal inline function |
| [KT-58042](https://youtrack.jetbrains.com/issue/KT-58042) | Make synthetic property invisible if equivalent getter is invisible even when overridden declaration is visible |
| [KT-64255](https://youtrack.jetbrains.com/issue/KT-64255) | Forbid accessing internal setter from a derived class in another module |
| [KT-33917](https://youtrack.jetbrains.com/issue/KT-33917) | Prohibit to expose anonymous types from private inline functions |
| [KT-54997](https://youtrack.jetbrains.com/issue/KT-54997) | Forbid implicit non-public-API accesses from public-API inline function |
| [KT-56310](https://youtrack.jetbrains.com/issue/KT-56310) | Smart casts should not affect visibility of protected members |
| [KT-65494](https://youtrack.jetbrains.com/issue/KT-65494) | Forbid access to overlooked private operator functions from public inline function |
| [KT-65004](https://youtrack.jetbrains.com/issue/KT-65004) | K1: Setter of var, which overrides protected val, is generates as public |
| [KT-64972](https://youtrack.jetbrains.com/issue/KT-64972) | Forbid overriding by private members in link-time for Kotlin/Native |

#### 애너테이션(Annotations) {initial-collapse-state="collapsed" collapsible="true" id="annotations"}

| 이슈 ID | 제목 |
|---|---|
| [KT-58723](https://youtrack.jetbrains.com/issue/KT-58723) | Forbid annotating statements with an annotation if it has no EXPRESSION target |
| [KT-49930](https://youtrack.jetbrains.com/issue/KT-49930) | Ignore parentheses expression during \`REPEATED_ANNOTATION\` checking |
| [KT-57422](https://youtrack.jetbrains.com/issue/KT-57422) | K2: Prohibit use-site 'get' targeted annotations on property getters |
| [KT-46483](https://youtrack.jetbrains.com/issue/KT-46483) | Prohibit annotation on type parameter in where clause |
| [KT-64299](https://youtrack.jetbrains.com/issue/KT-64299) | Companion scope is ignored for resolution of annotations on companion object |
| [KT-64654](https://youtrack.jetbrains.com/issue/KT-64654) | K2: Introduced ambiguity between user and compiler-required annotations |
| [KT-64527](https://youtrack.jetbrains.com/issue/KT-64527) | Annotations on enum values shouldn't be copied to enum value classes |
| [KT-63389](https://youtrack.jetbrains.com/issue/KT-63389) | K2: \`WRONG_ANNOTATION_TARGET\` is reported on incompatible annotations of a type wrapped into \`()?\` |
| [KT-63388](https://youtrack.jetbrains.com/issue/KT-63388) | K2: \`WRONG_ANNOTATION_TARGET\` is reported on catch parameter type's annotations |

#### Null 안정성(Null safety) {initial-collapse-state="collapsed" collapsible="true" id="null-safety"}

| 이슈 ID | 제목 |
|---|---|
| [KT-54521](https://youtrack.jetbrains.com/issue/KT-54521)* | [Deprecate unsafe usages of array types annotated as Nullable in Java](#improved-null-safety-for-java-primitive-arrays) |
| [KT-41034](https://youtrack.jetbrains.com/issue/KT-41034) | K2: Change evaluation semantics for combination of safe calls and convention operators |
| [KT-50850](https://youtrack.jetbrains.com/issue/KT-50850) | Order of supertypes defines nullability parameters of inherited functions |
| [KT-53982](https://youtrack.jetbrains.com/issue/KT-53982) | Keep nullability when approximating local types in public signatures |
| [KT-62998](https://youtrack.jetbrains.com/issue/KT-62998) | Forbid assignment of a nullable to a not-null Java field as a selector of unsafe assignment |
| [KT-63209](https://youtrack.jetbrains.com/issue/KT-63209) | Report missing errors for error-level nullable arguments of warning-level Java types |

#### Java 상호 운용성(Java interoperability) {initial-collapse-state="collapsed" collapsible="true" id="java-interoperability"}

| 이슈 ID | 제목 |
|---|---|
| [KT-53061](https://youtrack.jetbrains.com/issue/KT-53061) | Forbid Java and Kotlin classes with the same FQ name in sources |
| [KT-49882](https://youtrack.jetbrains.com/issue/KT-49882) | Classes inherited from Java collections have inconsistent behavior depending on order of supertypes |
| [KT-66324](https://youtrack.jetbrains.com/issue/KT-66324) | K2: unspecified behavior in case of Java class inheritance from a Kotlin private class |
| [KT-66220](https://youtrack.jetbrains.com/issue/KT-66220) | Passing java vararg method to inline function leads to array of arrays in runtime instead of just an array |
| [KT-66204](https://youtrack.jetbrains.com/issue/KT-66204) | Allow to override internal members in K-J-K hierarchy |

#### 프로퍼티(Properties) {initial-collapse-state="collapsed" collapsible="true" id="properties"}

| 이슈 ID | 제목 |
|---|---|
| [KT-57555](https://youtrack.jetbrains.com/issue/KT-57555)* | [[LC] Forbid deferred initialization of open properties with backing field](#immediate-initialization-of-open-properties-with-backing-fields) |
| [KT-58589](https://youtrack.jetbrains.com/issue/KT-58589) | Deprecate missed MUST_BE_INITIALIZED when no primary constructor is presented or when class is local |
| [KT-64295](https://youtrack.jetbrains.com/issue/KT-64295) | Forbid recursive resolve in case of potential invoke calls on properties |
| [KT-57290](https://youtrack.jetbrains.com/issue/KT-57290) | Deprecate smart cast on base class property from invisible derived class if base class is from another module |
| [KT-62661](https://youtrack.jetbrains.com/issue/KT-62661) | K2: Missed OPT_IN_USAGE_ERROR for data class properties |

#### 제어 흐름(Control flow) {initial-collapse-state="collapsed" collapsible="true" id="control-flow"}

| 이슈 ID | 제목 |
|---|---|
| [KT-56408](https://youtrack.jetbrains.com/issue/KT-56408) | Inconsistent rules of CFA in class initialization block between K1 and K2 |
| [KT-57871](https://youtrack.jetbrains.com/issue/KT-57871) | K1/K2 inconsistency on if-conditional without else-branch in parenthesis |
| [KT-42995](https://youtrack.jetbrains.com/issue/KT-42995) | False negative "VAL_REASSIGNMENT" in try/catch block with initialization in scope function |
| [KT-65724](https://youtrack.jetbrains.com/issue/KT-65724) | Propagate data flow information from try block to catch and finally blocks |

#### Enum 클래스(Enum classes) {initial-collapse-state="collapsed" collapsible="true" id="enum-classes"}

| 이슈 ID | 제목 |
|---|---|
| [KT-57608](https://youtrack.jetbrains.com/issue/KT-57608) | Prohibit access to the companion object of enum class during initialization of enum entry |
| [KT-34372](https://youtrack.jetbrains.com/issue/KT-34372) | Report missed error for virtual inline method in enum classes |
| [KT-52802](https://youtrack.jetbrains.com/issue/KT-52802) | Report ambiguity resolving between property/field and enum entry |
| [KT-47310](https://youtrack.jetbrains.com/issue/KT-47310) | Change qualifier resolution behavior when companion property is preferred against enum entry |

#### 함수형 (SAM) 인터페이스(Functional (SAM) interfaces) {initial-collapse-state="collapsed" collapsible="true" id="functional-sam-interfaces"}

| 이슈 ID | 제목 |
|---|---|
| [KT-52628](https://youtrack.jetbrains.com/issue/KT-52628) | Deprecate SAM constructor usages which require OptIn without annotation |
| [KT-57014](https://youtrack.jetbrains.com/issue/KT-57014) | Prohibit returning values with incorrect nullability from lambda for SAM constructor of JDK function interfaces |
| [KT-64342](https://youtrack.jetbrains.com/issue/KT-64342) | SAM conversion of parameter types of callable references leads to CCE |

#### 컴패니언 객체(Companion object) {initial-collapse-state="collapsed" collapsible="true" id="companion-object"}

| 이슈 ID | 제목 |
|---|---|
| [KT-54316](https://youtrack.jetbrains.com/issue/KT-54316) | Out-of-call reference to companion object's member has invalid signature |
| [KT-47313](https://youtrack.jetbrains.com/issue/KT-47313) | Change (V)::foo reference resolution when V has a companion |

#### 기타(Miscellaneous) {initial-collapse-state="collapsed" collapsible="true" id="miscellaneous"}

| 이슈 ID | 제목 |
|---|---|
| [KT-59739](https://youtrack.jetbrains.com/issue/KT-59739)* | K2/MPP reports [ABSTRACT_MEMBER_NOT_IMPLEMENTED] for inheritor in common code when the implementation is located in the actual counterpart |
| [KT-49015](https://youtrack.jetbrains.com/issue/KT-49015) | Qualified this: change behavior in case of potential label conflicts |
| [KT-56545](https://youtrack.jetbrains.com/issue/KT-56545) | Fix incorrect functions mangling in JVM backend in case of accidental clashing overload in a Java subclass |
| [KT-62019](https://youtrack.jetbrains.com/issue/KT-62019) | [LC issue] Prohibit suspend-marked anonymous function declarations in statement positions |
| [KT-55111](https://youtrack.jetbrains.com/issue/KT-55111) | OptIn: forbid constructor calls with default arguments (parameters with default values) under marker |
| [KT-61182](https://youtrack.jetbrains.com/issue/KT-61182) | Unit conversion is accidentally allowed to be used for expressions on variables + invoke resolution |
| [KT-55199](https://youtrack.jetbrains.com/issue/KT-55199) | Forbid promoting callable references with adaptations to KFunction |
| [KT-65776](https://youtrack.jetbrains.com/issue/KT-65776) | [LC] K2 breaks \`false && ...\` and \`false &VerticalLine;&VerticalLine; ...\` |
| [KT-65682](https://youtrack.jetbrains.com/issue/KT-65682) | [LC] Deprecate \`header\`/\`impl\` keywords |
| [KT-45375](https://youtrack.jetbrains.com/issue/KT-45375) | Generate all Kotlin lambdas via invokedynamic + LambdaMetafactory by default |

## Kotlin 릴리스와의 호환성 {id="compatibility-with-kotlin-releases"}

다음 Kotlin 릴리스는 새로운 K2 컴파일러를 지원합니다.

| Kotlin 릴리스 | 안정성 수준 |
|---|---|
| 2.0.0–%kotlinVersion% | Stable |
| 1.9.20–1.9.25 | Beta |
| 1.9.0–1.9.10 | JVM은 Beta |
| 1.7.0–1.8.22 | Alpha |

## Kotlin 라이브러리와의 호환성 {id="compatibility-with-kotlin-libraries"}

Kotlin/JVM으로 작업하는 경우, K2 컴파일러는 모든 버전의 Kotlin으로 컴파일된 라이브러리와 호환됩니다.

Kotlin Multiplatform으로 작업하는 경우, K2 컴파일러는 Kotlin 1.9.20 이상 버전으로 컴파일된 라이브러리와 호환성이 보장됩니다.

## 컴파일러 플러그인 지원 {id="compiler-plugins-support"}

현재 Kotlin K2 컴파일러는 다음 Kotlin 컴파일러 플러그인을 지원합니다.

* [`all-open`](all-open-plugin.md)
* [AtomicFU](https://github.com/Kotlin/kotlinx-atomicfu)
* [`jvm-abi-gen`](https://github.com/JetBrains/kotlin/tree/master/plugins/jvm-abi-gen)
* [`js-plain-objects`](https://github.com/JetBrains/kotlin/tree/master/plugins/js-plain-objects)
* [kapt](whatsnew1920.md#preview-kapt-compiler-plugin-with-k2)
* [Lombok](lombok.md)
* [`no-arg`](no-arg-plugin.md)
* [Parcelize](https://plugins.gradle.org/plugin/org.jetbrains.kotlin.plugin.parcelize)
* [Power-assert](power-assert.md)
* [SAM with receiver](sam-with-receiver-plugin.md)
* [Serialization](serialization.md)

또한, Kotlin K2 컴파일러는 다음도 지원합니다.

* [Jetpack Compose](https://developer.android.com/jetpack/compose) 1.5.0 이상 컴파일러 플러그인
* [KSP2](https://android-developers.googleblog.com/2023/12/ksp2-preview-kotlin-k2-standalone.html) 이후의 [Kotlin Symbol Processing (KSP)](ksp-overview.md)

> 추가 컴파일러 플러그인을 사용하는 경우 해당 플러그인의 문서를 확인하여 K2와 호환되는지 확인하세요.
>
{style="tip"}

### 커스텀 컴파일러 플러그인 업그레이드 {id="upgrade-your-custom-compiler-plugins"}

> 커스텀 컴파일러 플러그인은 [실험적(Experimental)](components-stability.md#stability-levels-explained) 상태인 플러그인 API를 사용합니다.
> 따라서 API가 언제든지 변경될 수 있으며 이전 버전과의 호환성을 보장할 수 없습니다.
>
{style="warning"}

업그레이드 과정은 보유한 커스텀 플러그인의 종류에 따라 두 가지 경로가 있습니다.

#### 백엔드 전용(Backend-only) 컴파일러 플러그인 {id="backend-only-compiler-plugins"}

플러그인이 `IrGenerationExtension` 확장 지점만 구현하는 경우, 일반적인 새 컴파일러 릴리스와 동일한 절차를 따릅니다. 사용 중인 API에 변경 사항이 있는지 확인하고 필요한 경우 수정하세요.

#### 백엔드 및 프론트엔드 컴파일러 플러그인 {id="backend-and-frontend-compiler-plugins"}

플러그인이 프론트엔드 관련 확장 지점을 사용하는 경우, 새로운 K2 컴파일러 API를 사용하여 플러그인을 다시 작성해야 합니다. 새 API에 대한 소개는 [FIR Plugin API](https://github.com/JetBrains/kotlin/blob/master/docs/fir/fir-plugins.md)를 참조하세요.

> 커스텀 컴파일러 플러그인 업그레이드에 대해 질문이 있으시다면 [#compiler](https://kotlinlang.slack.com/archives/C7L3JB43G) Slack 채널에 참여해 주세요. 성심껏 도와드리겠습니다.
>
{style="note"}

## 새로운 K2 컴파일러에 대한 피드백 공유 {id="share-your-feedback-on-the-new-k2-compiler"}

여러분의 피드백은 언제나 환영합니다!

* 새로운 K2 컴파일러로 마이그레이션하면서 겪은 문제는 [이슈 트래커](https://youtrack.jetbrains.com/newIssue?project=KT&summary=K2+release+migration+issue&description=Describe+the+problem+you+encountered+here.&c=tag+k2-release-migration)에 보고해 주세요.
* JetBrains가 K2 사용에 대한 익명 데이터를 수집할 수 있도록 [Send usage statistics 옵션을 활성화](https://www.jetbrains.com/help/idea/settings-usage-statistics.html)해 주세요.