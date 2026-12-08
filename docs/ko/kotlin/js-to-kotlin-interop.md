[//]: # (title: JavaScript에서 Kotlin 코드 사용하기)

선택한 [JavaScript 모듈](js-modules.md) 시스템에 따라 Kotlin/JS 컴파일러는 서로 다른 출력물을 생성합니다.
하지만 일반적으로 Kotlin 컴파일러는 일반적인 JavaScript 클래스, 함수 및 프로퍼티를 생성하므로, JavaScript 코드에서 자유롭게 사용할 수 있습니다.
다만 기억해 두어야 할 몇 가지 미묘한 사항들이 있습니다.

## plain 모드에서 별도의 JavaScript 객체로 선언 분리하기 {id="isolating-declarations-in-a-separate-javascript-object-in-plain-mode"}

모듈 종류를 명시적으로 `plain`으로 설정한 경우, Kotlin은 현재 모듈의 모든 Kotlin 선언을 포함하는 객체를 생성합니다.
이는 전역 객체 오염을 방지하기 위함입니다. 즉, `myModule`이라는 모듈의 경우 모든 선언을 JavaScript에서 `myModule` 객체를 통해 사용할 수 있습니다.
예를 들면 다음과 같습니다:

```kotlin
fun foo() = "Hello"
```

이 함수는 JavaScript에서 다음과 같이 호출할 수 있습니다:

```javascript
alert(myModule.foo());
```

Kotlin 모듈을 [UMD](https://github.com/umdjs/umd)(`browser` 및 `nodejs` 타깃 모두의 기본 설정), [ESM](https://tc39.es/ecma262/#sec-modules), [CommonJS](https://nodejs.org/api/modules.html#modules-commonjs-modules) 또는 [AMD](https://github.com/amdjs/amdjs-api/wiki/AMD)와 같은 JavaScript 모듈로 컴파일할 때는 이와 같이 함수를 직접 호출하는 방식이 적용되지 않습니다.
이러한 경우에는 선택한 JavaScript 모듈 시스템에 맞춰 선언이 노출됩니다.
예를 들어 UMD, ESM 또는 CommonJS를 사용할 때 호출 코드는 다음과 같습니다:

```javascript
alert(require('myModule').foo());
```

JavaScript 모듈 시스템에 대한 자세한 내용은 [JavaScript 모듈](js-modules.md)을 참조하세요.

## 패키지 구조 {id="package-structure"}

대부분의 모듈 시스템(CommonJS, Plain, UMD)에서 Kotlin은 패키지 구조를 JavaScript에 그대로 노출합니다.
루트 패키지에 선언을 정의하지 않는 한, JavaScript에서 완전한 패키지 경로(fully qualified names)를 사용해야 합니다.
예를 들면 다음과 같습니다:

```kotlin
package my.qualified.packagename

fun foo() = "Hello"
```

예를 들어 UMD 또는 CommonJS를 사용할 때 호출 코드는 다음과 같습니다:

```javascript
alert(require('myModule').my.qualified.packagename.foo())
```

모듈 시스템 설정으로 `plain`을 사용하는 경우, 호출 코드는 다음과 같습니다:

```javascript
alert(myModule.my.qualified.packagename.foo());
```

ECMAScript 모듈(ESM)을 타깃으로 할 때는 애플리케이션 번들 크기를 줄이고 ESM 패키지의 전형적인 레이아웃에 맞추기 위해 패키지 정보가 유지되지 않습니다.
이 경우 ES 모듈을 사용하여 Kotlin 선언을 사용하는 형태는 다음과 같습니다:

```javascript
import { foo } from 'myModule';

alert(foo());
```

### `@JsName` 어노테이션 {id="jsname-annotation"}

오버로드를 지원하는 경우 등 특정 상황에서 Kotlin 컴파일러는 JavaScript 코드에서 생성되는 함수와 속성의 이름을 맹글링(mangling)합니다. 생성되는 이름을 제어하려면 `@JsName` 어노테이션을 사용할 수 있습니다:

```kotlin
// 모듈 'kjs'
class Person(val name: String) {
    fun hello() {
        println("Hello $name!")
    }

    @JsName("helloWithGreeting")
    fun hello(greeting: String) {
        println("$greeting $name!")
    }
}
```

이제 JavaScript에서 이 클래스를 다음과 같이 사용할 수 있습니다:

```javascript
// 필요한 경우 선택한 모듈 시스템에 따라 'kjs'를 import합니다
var person = new kjs.Person("Dmitry");   // 'kjs' 모듈 참조
person.hello();                          // "Hello Dmitry!" 출력
person.helloWithGreeting("Servus");      // "Servus Dmitry!" 출력
```

만약 `@JsName` 어노테이션을 지정하지 않았다면, 해당 함수의 이름에는 `hello_61zpoe$`와 같이 함수 시그니처로부터 계산된 접미사가 포함되었을 것입니다.

Kotlin 컴파일러가 맹글링을 적용하지 않는 몇 가지 경우도 있습니다:
- `external` 선언은 맹글링되지 않습니다.
- `external` 클래스를 상속하는 비 `external` 클래스의 모든 오버라이드된 함수는 맹글링되지 않습니다.

`@JsName`의 매개변수는 유효한 식별자인 상수 문자열 리터럴이어야 합니다.
컴파일러는 식별자가 아닌 문자열을 `@JsName`에 전달하려는 모든 시도에 대해 오류를 보고합니다.
다음 예제는 컴파일 타임 오류를 발생시킵니다:

```kotlin
@JsName("new C()")   // 여기서 오류 발생
external fun newC()
```

### `@JsExport` 어노테이션 {id="jsexport-annotation"}
<primary-label ref="experimental-general"/>

최상위 선언(클래스, 인터페이스 또는 함수 등)에 `@JsExport` 어노테이션을 적용하면 Kotlin 선언을 JavaScript 또는 TypeScript에서 사용할 수 있도록 만들 수 있습니다. 이 어노테이션은 중첩된 모든 선언을 Kotlin에 지정된 이름으로 export합니다.

예를 들어, 중첩 클래스와 명명된 컴패니언 객체(companion object)를 포함하는 Kotlin 인터페이스를 export하는 방법은 다음과 같습니다:

```kotlin
@JsExport
interface Identity {
     class Metadata(val tag: String)

    companion object Registry {
        val defaultTag = "GUEST"
    }
}
```

현재 `@JsExport` 어노테이션은 함수를 Kotlin 외부에서 참조할 수 있게 만드는 유일한 방법입니다.

`@JsExport` 어노테이션은 다음 위치에서도 사용할 수 있습니다:

* 멀티플랫폼 프로젝트의 공통 코드. JavaScript 타깃으로 컴파일할 때만 효력이 발생하며, 플랫폼에 종속되지 않은 Kotlin 선언도 export할 수 있게 해줍니다.
* 생성 및 export되는 함수의 이름을 지정하기 위한 [`@JsName` 어노테이션](#jsname-annotation)과 함께 사용. 이는 export 시 모호성(동일한 이름을 가진 함수의 오버로드 등)을 해결하는 데 도움이 됩니다.
* `@file:JsExport`를 사용한 파일 수준.

#### 값 클래스(Value Classes) export {id="export-value-classes"}

Kotlin의 [인라인 값 클래스(inline value classes)](inline-classes.md)를 일반 TypeScript 클래스로 export할 수 있습니다.

값 클래스를 export하려면 Kotlin 코드에서 `@JsExport` 어노테이션을 붙여 지정합니다:

```kotlin
// Kotlin
@JsExport
@JvmInline
value class Email(val address: String) {
    init { require(address.contains("@")) { "Invalid email" } }
}

@JsExport
class AuthService {
    suspend fun login(email: Email): String = ...
}
```

TypeScript 쪽에서는 일반 클래스처럼 보입니다:

```typescript
// TypeScript
import { AuthService, Email } from "..."
const auth = new AuthService();

console.log(await auth.login(new Email("jane@example.com"))); 
// "Welcome, jane@example.com!"
console.log(await auth.login(new Email("not-an-email"))); 
// "Invalid email"
```

#### 중단 람다(Suspending Lambdas) export {id="export-suspending-lambdas"}

Kotlin의 [중단 람다 식(suspending lambda expressions)](lambdas.md#lambda-expressions-and-anonymous-functions)을 JavaScript [비동기 함수(async functions)](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/async_function)로 export할 수 있습니다:

1. 이 기능을 활성화하려면 `build.gradle.kts` 파일에 다음 컴파일러 옵션을 추가합니다:

    ```kotlin
    kotlin {
        js {
            compilations.all {
                compileTaskProvider.configure {
                    compilerOptions {
                        freeCompilerArgs.add("-Xsuspend-lambda-exporting")
                    }
                }
            }
        }
    }
    ```

2. 관련 Kotlin 선언에 `@JsExport` 어노테이션을 붙입니다:

    ```kotlin
    // Kotlin
    @JsExport
    class TaskRunner {
        suspend fun runTask(task: suspend () -> String): String {
            return task()
        }
    }
    ```

3. TypeScript 쪽에서는 `suspend` 람다가 일반 `async` 함수로 매핑됩니다:

    ```typescript
    // TypeScript
    import { TaskRunner } from "..."
    
    const runner = new TaskRunner();
    const result = await runner.runTask(async () => "done");
    console.log(result); // "done"
    ```

#### 타입 별칭(Type Aliases) export {id="export-type-aliases"}

가리키는 타입이 export 가능한 타입인 경우, Kotlin의 [타입 별칭(type alias)](type-aliases.md)을 TypeScript로 export할 수 있습니다.
컴파일러는 이에 일치하는 TypeScript 타입 별칭을 생성합니다.

타입 별칭을 export하려면 Kotlin 코드에서 `@JsExport` 어노테이션을 붙입니다:

```kotlin
// Kotlin
@JsExport
class Product(val id: String, val title: String)

@JsExport
typealias Catalog = Array<Product>

@JsExport
fun firstProduct(catalog: Catalog): Product = catalog.first()
```

TypeScript 쪽에서는 `Catalog` 타입 별칭에 동일한 이름을 유지합니다:

```typescript
// TypeScript
declare type Catalog = Array<Product>;
declare function firstProduct(catalog: Catalog): Product;
```

### `@JsNoRuntime` 어노테이션 {id="jsnoruntime-annotation"}

`@JsNoRuntime` 어노테이션을 사용하여 Kotlin 인터페이스를 JavaScript/TypeScript로 export할 수 있습니다.
이를 통해 일반 TypeScript 인터페이스로 직접 매핑할 수 있습니다.

예를 들어 Kotlin Multiplatform 프로젝트에서 Kotlin 인터페이스를 export하려면 다음과 같이 합니다:

1. 공통 코드에서 Kotlin 인터페이스에 `@JsNoRuntime`을 지정합니다:

    ```kotlin
    // commonMain
    import kotlin.js.JsNoRuntime
    
    @JsNoRuntime
    expect interface DataProcessor {
        fun process(data: String): Int 
    }
    ```

2. JS 전용 소스 코드에서 `@JsNoRuntime`을 사용하여 actual 구현을 제공합니다:

    ```kotlin
    // jsMain
    import kotlin.js.JsNoRuntime
    
    @JsNoRuntime
    actual interface DataProcessor {
        actual fun process(data: String): Int
    } 
    ```
    
3. TypeScript 쪽에서는 이 인터페이스가 일반 TypeScript 인터페이스로 매핑됩니다:
    
    ```typescript
    // 생성된 .d.ts
    export interface DataProcessor {
        process(data: string): number;
    }
    ```

Kotlin Multiplatform 프로젝트의 일반적인 규칙은 다음과 같습니다:

* `expect` 및 `actual` 인터페이스 선언 모두에 `@JsNoRuntime` 어노테이션을 지정해야 합니다. 유일한 예외는 어노테이션이 필요하지 않은 `actual` 측의 플랫폼 전용 코드 내 `external` 구현입니다.
* `expect` 측의 공통 코드에서 `external` 인터페이스 선언을 사용하는 것은 금지됩니다. 대신 `@JsNoRuntime` 어노테이션이 붙은 일반 인터페이스를 사용하세요.

`@JsNoRuntime`을 사용한 Kotlin 인터페이스 export에는 몇 가지 제한 사항이 있습니다. 이 어노테이션은 다음과 함께 사용할 수 없습니다:

* `external` 인터페이스 (기본적으로 `@JsNoRuntime`이 적용된 것처럼 동작하므로, 추가 시 컴파일러 경고가 발생함).
* `is` 및 `as` 타입 검사.
* [`::class` 문법](js-reflection.md)을 사용하는 클래스 참조.
* [실체화된 타입 매개변수(reified type parameter)](inline-functions.md#reified-type-parameters)로 전달되는 인터페이스.

### `@JsStatic` {id="jsstatic"}
<primary-label ref="experimental-general"/>

`@JsStatic` 어노테이션은 컴파일러가 타깃 선언에 대해 추가적인 정적 메서드를 생성하도록 지시합니다.
이를 통해 JavaScript에서 Kotlin 코드의 정적 멤버를 직접 사용할 수 있습니다.

명명된 객체(named objects)에 정의된 함수뿐만 아니라 클래스 및 인터페이스 내에 선언된 컴패니언 객체의 함수에도 `@JsStatic` 어노테이션을 적용할 수 있습니다. 이 어노테이션을 사용하면 컴파일러는 해당 객체의 정적 메서드와 객체 자체의 인스턴스 메서드를 둘 다 생성합니다. 예를 들면 다음과 같습니다:

```kotlin
// Kotlin
class C {
    companion object {
        @JsStatic
        fun callStatic() {}
        fun callNonStatic() {}
    }
}
```

이제 `callStatic()` 함수는 JavaScript에서 정적인 반면, `callNonStatic()` 함수는 정적이 아닙니다:

```javascript
// JavaScript
C.callStatic();              // 정적 함수에 접근하므로 정상 작동
C.callNonStatic();           // 생성된 JavaScript에서 정적 함수가 아니므로 오류 발생
C.Companion.callStatic();    // 인스턴스 메서드는 유지됨
C.Companion.callNonStatic(); // 유일하게 정상 작동하는 방식
```

객체나 컴패니언 객체의 프로퍼티에도 `@JsStatic` 어노테이션을 적용할 수 있으며, 이 경우 해당 프로퍼티의 getter와 setter 메서드가 해당 객체 또는 컴패니언 객체를 포함하는 클래스의 정적 멤버가 됩니다.

이 기능은 [실험적(Experimental)](components-stability.md#stability-levels-explained)입니다. JetBrains의 이슈 트래커인 [YouTrack](https://youtrack.jetbrains.com/issue/KT-18891/JS-provide-a-way-to-declare-static-members-JsStatic)에 피드백을 남겨주세요.

### Kotlin의 `Long` 타입을 표현하기 위해 `BigInt` 타입 사용하기 {id="use-bigint-type-to-represent-kotlin-s-long-type"}
<primary-label ref="experimental-general"/>

Kotlin/JS는 최신 JavaScript(ES2020)로 컴파일할 때 Kotlin의 `Long` 값을 표현하기 위해 JavaScript의 내장 `BigInt` 타입을 사용합니다.

`BigInt` 타입에 대한 지원을 활성화하려면 `build.gradle(.kts)` 파일에 다음 컴파일러 옵션을 추가해야 합니다:

```kotlin
// build.gradle.kts
kotlin {
    js {
        ...
        compilerOptions {
            freeCompilerArgs.add("-Xes-long-as-bigint")
        }
    }
}
```

이 기능은 [실험적(Experimental)](components-stability.md#stability-levels-explained)입니다. JetBrains의 이슈 트래커인 [YouTrack](https://youtrack.jetbrains.com/issue/KT-57128/KJS-Use-BigInt-to-represent-Long-values-in-ES6-mode)에 피드백을 남겨주세요.

#### export된 선언에서 `Long` 사용하기 {id="use-long-in-exported-declarations"}

Kotlin의 `Long` 타입은 JavaScript의 `BigInt` 타입으로 컴파일될 수 있으므로, Kotlin/JS는 JavaScript로 `Long` 값을 export하는 것을 지원합니다.

이 기능을 활성화하려면:

1. Kotlin/JS에서 `Long` export를 허용합니다. `build.gradle(.kts)` 파일의 `freeCompilerArgs` 속성에 다음 컴파일러 옵션을 추가합니다:

     ```kotlin
    // build.gradle.kts
    kotlin {
        js {
            ...
            compilerOptions { 
                freeCompilerArgs.add("-XXLanguage:+JsAllowLongInExportedDeclarations")
            }
        }
    }
    ```

2. `BigInt` 타입을 활성화합니다. 활성화 방법은 [Kotlin의 `Long` 타입을 표현하기 위해 `BigInt` 타입 사용하기](#use-bigint-type-to-represent-kotlin-s-long-type)를 참조하세요.

### Kotlin의 `LongArray` 타입을 표현하기 위해 `BigInt64Array` 타입 사용하기 {id="use-bigint64array-type-to-represent-kotlin-s-longarray-type"}
<primary-label ref="experimental-general"/>

Kotlin/JS는 JavaScript로 컴파일할 때 Kotlin의 `LongArray` 값을 표현하기 위해 JavaScript의 내장 `BigInt64Array` 타입을 사용할 수 있습니다.

`BigInt64Array` 타입에 대한 지원을 활성화하려면 `build.gradle(.kts)` 파일에 다음 컴파일러 옵션을 추가하세요:

```kotlin
// build.gradle.kts
kotlin {
    js {
        ...
        compilerOptions {
            freeCompilerArgs.add("-Xes-long-as-bigint")
        }
    }
}
```

이 기능은 [실험적(Experimental)](components-stability.md#stability-levels-explained)입니다. JetBrains의 이슈 트래커인 [YouTrack](https://youtrack.jetbrains.com/issue/KT-79284/Use-BigInt64Array-for-LongArray)에 피드백을 남겨주세요.

## 중단 함수 인터페이스(suspend function interfaces) 구현하기 {id="implement-suspend-function-interfaces"}

Kotlin/JS는 `suspend () -> Unit`과 같은 중단 함수 인터페이스를 구현하는 클래스를 완전히 지원하지 않습니다.
컴파일러는 이러한 클래스에 대해 경고를 보고합니다.

인스턴스를 직접 호출하는 것은 정상적으로 작동하지만, 이를 중단 함수 인터페이스로 업캐스팅하면 JavaScript는 해당 값을 일반 함수로 취급하여 런타임에 `TypeError`를 발생시킵니다:

```kotlin
class BackgroundTask : suspend () -> Unit {
    override suspend fun invoke() {
        println("Running")
    }
}

suspend fun execute(task: suspend () -> Unit) {
    // TypeError: task is not a function 예외 발생
    task()
}

suspend fun main() {
    val task = BackgroundTask()
    task()                     // 정상 작동
    execute(BackgroundTask())  // 실패, suspend () -> Unit으로 업캐스팅됨
}
```

대신 일반 메서드가 있는 일반 클래스나 중단 람다(suspend lambda)를 사용하세요. 코드에서 인스턴스를 업캐스팅하지 않는다면 해당 경고를 억제할 수 있습니다:

```kotlin
@Suppress("IMPLEMENTING_SUSPEND_FUNCTION_INTERFACE")
class BackgroundTask : suspend () -> Unit {
    override suspend fun invoke() {
        println("Running")
    }
}
```

## JavaScript에서의 Kotlin 타입 {id="kotlin-types-in-javascript"}

Kotlin 타입이 JavaScript 타입에 어떻게 매핑되는지 확인하세요:

| Kotlin                                                           | JavaScript                | 설명                                                                                                           |
|------------------------------------------------------------------|---------------------------|----------------------------------------------------------------------------------------------------------------|
| `Byte`, `Short`, `Int`, `Float`, `Double`                        | `Number`                  |                                                                                                                |
| `Char`                                                           | `Number`                  | 숫자는 해당 문자의 문자 코드를 나타냅니다.                                                                    |
| `Long`                                                           | `BigInt`                  | [`target = "es2020"`](js-project-setup.md#set-an-ecmascript-target)을 설정하거나 [`-Xes-long-as-bigint` 컴파일러 옵션](compiler-reference.md#xes-long-as-bigint)을 구성합니다. |
| `Boolean`                                                        | `Boolean`                 |                                                                                                                |
| `String`                                                         | `String`                  |                                                                                                                |
| `Array`                                                          | `Array`                   |                                                                                                                |
| `ByteArray`                                                      | `Int8Array`               |                                                                                                                |
| `ShortArray`                                                     | `Int16Array`              |                                                                                                                |
| `IntArray`                                                       | `Int32Array`              |                                                                                                                |
| `CharArray`                                                      | `UInt16Array`             | `$type$ == "CharArray"` 프로퍼티를 가집니다.                                                                  |
| `FloatArray`                                                     | `Float32Array`            |                                                                                                                |
| `DoubleArray`                                                    | `Float64Array`            |                                                                                                                |
| `LongArray`                                                      | `BigInt64Array`           | [`target = "es2020"`](js-project-setup.md#set-an-ecmascript-target)을 설정하거나 [`-Xes-long-as-bigint` 컴파일러 옵션](compiler-reference.md#xes-long-as-bigint)을 구성합니다. |
| `BooleanArray`                                                   | `Int8Array`               | `$type$ == "BooleanArray"` 프로퍼티를 가집니다.                                                               |
| `List`, `MutableList`                                            | `KtList`, `KtMutableList` | `KtList.asJsReadonlyArrayView` 또는 `KtMutableList.asJsArrayView`를 통해 `Array`를 노출합니다.                |
| `Map`, `MutableMap`                                              | `KtMap`, `KtMutableMap`   | `KtMap.asJsReadonlyMapView` 또는 `KtMutableMap.asJsMapView`를 통해 ES2015 `Map`을 노출합니다.                 |
| `Set`, `MutableSet`                                              | `KtSet`, `KtMutableSet`   | `KtSet.asJsReadonlySetView` 또는 `KtMutableSet.asJsSetView`를 통해 ES2015 `Set`을 노출합니다.                 |
| `Unit`                                                           | `undefined`                 | 반환 타입으로 사용될 때는 export 가능하지만, 매개변수 타입으로 사용될 때는 export할 수 없습니다.              |
| `Any`                                                            | `Object`                  |                                                                                                                |
| `Throwable`                                                      | `Error`                   |                                                                                                                |
| `enum class Type`                                                | `Type`                    | Enum 항목은 정적 클래스 프로퍼티(`Type.ENTRY`)로 노출됩니다.                                                   |
| 널 가능 `Type?`                                                 | `Type`, `null`, 또는 `undefined` |                                                                                                                |
| `@JsExport`로 표시된 것을 제외한 기타 모든 Kotlin 타입           | 지원되지 않음             | Kotlin의 [부호 없는 정수 타입(unsigned integer types)](unsigned-integer-types.md)을 포함합니다.                |

추가로 다음 사항들을 알아두는 것이 중요합니다:

* Kotlin은 `kotlin.Int`, `kotlin.Byte`, `kotlin.Short`, `kotlin.Char` 및 `kotlin.Long`에 대해 오버플로 시맨틱(overflow semantics)을 유지합니다.
* Kotlin은 런타임에 숫자 타입 간을 구분할 수 없으므로(`kotlin.Long` 제외), 다음과 같은 코드가 정상적으로 동작합니다:
  
  ```kotlin
  fun f() {
      val x: Int = 23
      val y: Any = x
      println(y as Float)
  }
  ```

* Kotlin은 JavaScript에서 객체의 지연 초기화(lazy object initialization)를 유지합니다.