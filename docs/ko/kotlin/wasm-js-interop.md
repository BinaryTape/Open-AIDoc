[//]: # (title: Kotlin/Wasm과 JavaScript의 상호 운용성)

<web-summary>Kotlin/Wasm에서 JavaScript를 호출하고 Kotlin 함수를 JavaScript로 내보냅니다. 타입 매핑 방식과 언어 경계를 넘나드는 예외 처리 방법을 알아봅니다.</web-summary>

Kotlin/Wasm을 사용하면 Kotlin에서 JavaScript 코드를 사용하고 JavaScript에서 Kotlin 코드를 사용하는 작업이 모두 가능합니다.

[Kotlin/JS](js-overview.md)와 마찬가지로, Kotlin/Wasm 컴파일러 역시 JavaScript와의 상호 운용성을 지원합니다. Kotlin/JS 상호 운용성에 익숙하다면 Kotlin/Wasm의 상호 운용성도 비슷하다는 것을 알 수 있습니다. 하지만 반드시 고려해야 할 몇 가지 주요 차이점이 있습니다.

> Kotlin/Wasm은 [안정화(Stable)](components-stability.md) 단계이지만, JavaScript 상호 운용성 설계는 아직 발전 중이며 향후 릴리스에서 변경될 수 있습니다. 변경이 필요한 경우 원활한 마이그레이션 경로를 제공하여, 변경 사항이 호환성에 영향을 미치기 전에 코드를 업데이트할 수 있는 시간을 드립니다.
>
{style="warning"} 

## Kotlin에서 JavaScript 코드 사용하기 {id="use-javascript-code-in-kotlin"}

`external` 선언, JavaScript 코드 스니펫이 포함된 함수, `@JsModule` 어노테이션을 사용하여 Kotlin에서 JavaScript 코드를 사용하는 방법을 알아봅니다.

### 외부 선언 (External declarations) {id="external-declarations"}

외부 JavaScript 코드는 기본적으로 Kotlin에 표시되지 않습니다.
Kotlin에서 JavaScript 코드를 사용하려면 `external` 선언을 통해 해당 API를 기술할 수 있습니다.

#### JavaScript 함수 {id="javascript-functions"}

다음과 같은 JavaScript 함수가 있다고 가정해 보겠습니다.

```javascript
function greet (name) {
    console.log("Hello, " + name + "!");
}
```

이를 Kotlin에서 `external` 함수로 선언할 수 있습니다.

```kotlin
external fun greet(name: String)
```

외부 함수는 본문(body)을 갖지 않으며, 일반적인 Kotlin 함수처럼 호출할 수 있습니다.

```kotlin
fun main() {
    greet("Alice")
}
```

#### JavaScript 프로퍼티 {id="javascript-properties"}

다음과 같은 JavaScript 전역 변수가 있다고 가정해 보겠습니다.

```javascript
let globalCounter = 0;
```

외부 `var` 또는 `val` 프로퍼티를 사용하여 Kotlin에서 이를 선언할 수 있습니다.

```kotlin
external var globalCounter: Int
```

이러한 프로퍼티는 외부에서 초기화됩니다. 따라서 Kotlin 코드 내에서 `= value` 형태의 초기화 식을 가질 수 없습니다.

#### JavaScript 클래스 {id="javascript-classes"}

다음과 같은 JavaScript 클래스가 있다고 가정해 보겠습니다.

```javascript
class Rectangle {
    constructor (height, width) {
        this.height = height;
        this.width = width;
    }

    area () {
        return this.height * this.width;
    }
}
```

이를 Kotlin에서 외부 클래스로 사용할 수 있습니다.

```kotlin
external class Rectangle(height: Double, width: Double) : JsAny {
    val height: Double
    val width: Double
    fun area(): Double
}
```

`external` 클래스 내부의 모든 선언은 암시적으로 외부 선언으로 간주됩니다.

#### 외부 인터페이스 {id="external-interfaces"}

Kotlin에서 JavaScript 객체의 형태(shape)를 정의할 수 있습니다. 다음 JavaScript 함수와 반환값을 확인해 보세요.

```javascript
function createUser (name, age) {
    return { name: name, age: age };
}
```

이 형태는 Kotlin에서 `external interface User` 타입을 사용하여 다음과 같이 표현할 수 있습니다.

```kotlin
external interface User : JsAny {
    val name: String
    val age: Int
}

external fun createUser(name: String, age: Int): User
```

외부 인터페이스는 런타임 타입 정보를 갖지 않으며 컴파일 시점에만 존재하는 개념입니다.
따라서 일반 인터페이스와 비교했을 때 몇 가지 제약 사항이 있습니다.
* `is` 검사의 우변에 사용할 수 없습니다.
* 클래스 리터럴 표현식(예: `User::class`)에 사용할 수 없습니다.
* reified 타입 인자로 전달할 수 없습니다.
* 외부 인터페이스로의 `as` 캐스팅은 항상 성공합니다.

#### 외부 객체 {id="external-objects"}

객체를 담고 있는 다음과 같은 JavaScript 변수가 있다고 가정해 보겠습니다.

```javascript
let Counter = {
    value: 0,
    step: 1,
    increment () {
        this.value += this.step;
    }
};
```

이를 Kotlin에서 외부 객체(external object)로 사용할 수 있습니다.

```kotlin
external object Counter : JsAny {
    fun increment()
    val value: Int
    var step: Int
}
```

#### 외부 타입 계층 구조 {id="external-type-hierarchy"}

일반적인 클래스 및 인터페이스와 마찬가지로, 다른 외부 클래스를 상속하거나 외부 인터페이스를 구현하도록 외부 선언을 작성할 수 있습니다.
하지만 동일한 타입 계층 구조 내에서 외부 선언과 비외부(non-external) 선언을 혼합하여 사용할 수는 없습니다.

#### `@nativeInvoke`를 사용한 호출 가능한 JavaScript 객체 {id="callable-javascript-objects-with-nativeinvoke"}
<primary-label ref="experimental-opt-in"/>

`external` 선언(클래스 또는 인터페이스)의 Kotlin 멤버 함수에 `@nativeInvoke` 어노테이션을 사용하여 JavaScript 함수처럼 호출할 수 있도록 만들 수 있습니다.

이 어노테이션을 사용하면 Kotlin에서 해당 함수를 호출할 때마다 JavaScript 객체에 대한 직접적인 호출로 변환됩니다.

```kotlin
import kotlin.js.nativeInvoke

@OptIn(ExperimentalWasmJsInterop::class)
external class JsAction {
    @nativeInvoke
    operator fun invoke(data: String)
}

fun main() {
    val action = JsAction() 
    action("Run task")
}
```

> `@nativeInvoke` 어노테이션은 안정적인 상호 운용성 설계가 마련될 때까지 임시로 제공되는 솔루션입니다.
> 현재 `@nativeInvoke`를 사용할 경우 컴파일러 경고가 발생합니다.
>
> {style="note"}

### JavaScript 코드가 포함된 Kotlin 함수 {id="kotlin-functions-with-javascript-code"}

`= js("code")` 본문을 가진 함수를 정의하여 Kotlin/Wasm 코드에 JavaScript 스니펫을 추가할 수 있습니다.

```kotlin
fun getCurrentURL(): String =
    js("window.location.href")
```

JavaScript 문(statement) 블록을 실행하려면 문자열 내의 코드를 중괄호 `{}`로 감쌉니다.

```kotlin
fun setLocalSettings(value: String): Unit = js(
    """{
        localStorage.setItem('settings', value);
}"""
)
```

객체를 반환하려는 경우에는 중괄호 `{}`를 괄호 `()`로 감싸야 합니다.

```kotlin
fun createJsUser(name: String, age: Int): JsAny =
    js("({ name: name, age: age })")
```

Kotlin/Wasm은 `js()` 함수 호출을 특별한 방식으로 처리하며, 구현상 몇 가지 제약이 있습니다.
* `js()` 함수 호출에는 반드시 문자열 리터럴 인자가 제공되어야 합니다.
* `js()` 함수 호출은 함수 본문의 유일한 표현식이어야 합니다.
* `js()` 함수는 패키지 레벨 함수에서만 호출할 수 있습니다.
* 함수의 반환 타입을 명시적으로 지정해야 합니다.
* `external fun`과 유사하게 [타입](#type-correspondence)이 제한됩니다.

Kotlin 컴파일러는 코드 문자열을 생성된 JavaScript 파일 내의 함수에 넣고 이를 WebAssembly 형식으로 임포트합니다.
Kotlin 컴파일러는 이러한 JavaScript 스니펫을 검증하지 않습니다.
JavaScript 문법 오류가 있는 경우, JavaScript 코드가 실행될 때 오류가 보고됩니다.

> `@JsFun` 어노테이션도 유사한 기능을 제공하지만 추후 지원 중단(deprecated)될 예정입니다.
>
{style="note"}

### JavaScript 모듈 {id="javascript-modules"}

기본적으로 외부 선언은 JavaScript 전역 스코프에 대응됩니다. Kotlin 파일에 [`@JsModule` 어노테이션](js-modules.md#jsmodule-annotation)을 지정하면, 파일 내의 모든 외부 선언은 지정된 모듈에서 임포트됩니다.

다음 JavaScript 코드 예제를 살펴보겠습니다.

```javascript
// users.mjs
export let maxUsers = 10;

export class User {
    constructor (username) {
        this.username = username;
    }
}
```

`@JsModule` 어노테이션을 사용하여 이 JavaScript 코드를 Kotlin에서 사용합니다.

```kotlin
// Kotlin
@file:JsModule("./users.mjs")

external val maxUsers: Int

external class User : JsAny {
    constructor(username: String)

    val username: String
}
```

### 배열 상호 운용성 {id="array-interoperability"}

JavaScript의 `JsArray<T>`를 Kotlin의 네이티브 `Array` 또는 `List` 타입으로 복사할 수 있으며, 마찬가지로 이러한 Kotlin 타입을 `JsArray<T>`로 복사할 수도 있습니다.

`JsArray<T>`를 `Array<T>`로 변환하거나 그 반대로 변환하려면 제공되는 [어댑터 함수](https://github.com/Kotlin/kotlinx-browser/blob/dfbdceed314567983c98f1d66e8c2e10d99c5a55/src/wasmJsMain/kotlin/arrayCopy.kt) 중 하나를 사용합니다.

제네릭 타입 간의 변환 예제는 다음과 같습니다.

```kotlin
val list: List<JsString> =
    listOf("Kotlin", "Wasm").map { it.toJsString() }

// .toJsArray()를 사용하여 List 또는 Array를 JsArray로 변환
val jsArray: JsArray<JsString> = list.toJsArray()

// .toArray() 및 .toList()를 사용하여 다시 Kotlin 타입으로 변환 
val kotlinArray: Array<JsString> = jsArray.toArray()
val kotlinList: List<JsString> = jsArray.toList()
```

타입화된 배열(typed array)을 그에 상응하는 Kotlin 배열로 변환하는 유사한 어댑터 함수도 제공됩니다(예: `IntArray`와 `Int32Array`). 자세한 정보와 구현 내용은 [`kotlinx-browser` 저장소](https://github.com/Kotlin/kotlinx-browser/blob/dfbdceed314567983c98f1d66e8c2e10d99c5a55/src/wasmJsMain/kotlin/arrayCopy.kt)를 참조하세요.

타입화된 배열 간의 변환 예제는 다음과 같습니다.

```kotlin
import org.khronos.webgl.*

    // ...

    val intArray: IntArray = intArrayOf(1, 2, 3)
    
    // .toInt32Array()를 사용하여 Kotlin IntArray를 JavaScript Int32Array로 변환
    val jsInt32Array: Int32Array = intArray.toInt32Array()
    
    // toIntArray()를 사용하여 JavaScript Int32Array를 다시 Kotlin IntArray로 변환
    val kotlinIntArray: IntArray = jsInt32Array.toIntArray()
```

## JavaScript에서 Kotlin 코드 사용하기 {id="use-kotlin-code-in-javascript"}

`@JsExport` 어노테이션을 사용하여 JavaScript에서 Kotlin 코드를 사용하는 방법을 알아봅니다.

### @JsExport 어노테이션이 적용된 함수 {id="functions-with-the-jsexport-annotation"}

Kotlin/Wasm 함수를 JavaScript 코드에서 사용할 수 있게 하려면 `@JsExport` 어노테이션을 사용합니다.

```kotlin
// Kotlin/Wasm

@JsExport
fun addOne(x: Int): Int = x + 1
```

`@JsExport` 어노테이션이 지정된 Kotlin/Wasm 함수는 생성된 `.mjs` 모듈의 `default` 익스포트 프로퍼티로 노출됩니다.
그런 다음 JavaScript에서 이 함수를 사용할 수 있습니다.

```javascript
// JavaScript

import exports from "./module.mjs"

exports.addOne(10)
```

Kotlin/Wasm 컴파일러는 Kotlin 코드의 모든 `@JsExport` 선언으로부터 TypeScript 정의를 생성할 수 있습니다.
이 정의는 IDE 및 JavaScript 도구에서 코드 자동 완성을 제공하고 타입 검사를 도우며, JavaScript 및 TypeScript에서 Kotlin 코드를 더 쉽게 사용할 수 있도록 지원합니다.

Kotlin/Wasm 컴파일러는 `@JsExport` 어노테이션이 지정된 모든 최상위 함수를 수집하여 `.d.ts` 파일에 TypeScript 정의를 자동으로 생성합니다.

TypeScript 정의를 생성하려면 `build.gradle.kts` 파일의 `wasmJs{}` 블록에 `generateTypeScriptDefinitions()` 함수를 추가합니다.

```kotlin
kotlin {
    wasmJs {
        binaries.executable()
        browser {
        }
        generateTypeScriptDefinitions()
    }
}
```

> Kotlin/Wasm에서 TypeScript 선언 파일을 생성하는 기능은 [실험적(Experimental)](components-stability.md#stability-levels-explained)입니다.
> 언제든지 지원이 중단되거나 변경될 수 있습니다.
>
{style="warning"}

## 타입 대응 관계 {id="type-correspondence"}

Kotlin/Wasm은 JavaScript 상호 운용성 선언의 시그니처에서 특정 타입만 허용합니다.
이러한 제한은 `external`, `= js("code")`, `@JsExport`가 적용된 선언에 일관되게 적용됩니다.

Kotlin 타입과 JavaScript 타입 간의 대응 관계는 다음과 같습니다.

| Kotlin                                                     | JavaScript                        |
|------------------------------------------------------------|-----------------------------------|
| `Byte`, `Short`, `Int`, `Char`, `UByte`, `UShort`, `UInt`, | `Number`                          |
| `Float`, `Double`,                                         | `Number`                          |
| `Long`, `ULong`,                                           | `BigInt`                          |
| `Boolean`,                                                 | `Boolean`                         |
| `String`,                                                  | `String`                          |
| 반환 위치의 `Unit`                                          | `undefined`                       |
| 함수 타입 (예: `(String) -> Int`)                            | Function                          |
| `JsAny` 및 그 하위 타입                                      | 임의의 JavaScript 값 (Any JavaScript value) |
| `JsReference`                                              | Kotlin 객체에 대한 불투명 참조 (Opaque reference) |
| 기타 타입                                                  | 지원되지 않음                     |

이러한 타입들의 널 가능(nullable) 버전도 사용할 수 있습니다.

### JsAny 타입 {id="jsany-type"}

JavaScript 값은 Kotlin에서 `JsAny` 타입 및 그 하위 타입을 통해 표현됩니다.

Kotlin/Wasm 표준 라이브러리는 다음과 같은 일부 타입의 표현을 제공합니다.
* `kotlin.js` 패키지:
    * `JsAny`
    * `JsBoolean`, `JsNumber`, `JsString`
    * `JsArray`
    * `Promise`

`external` 인터페이스 또는 클래스를 선언하여 커스텀 `JsAny` 하위 타입을 만들 수도 있습니다.

### JsReference 타입 {id="jsreference-type"}

`JsReference` 타입을 사용하여 Kotlin 값을 불투명 참조(opaque reference) 형태로 JavaScript에 전달할 수 있습니다.

예를 들어 다음과 같은 Kotlin 클래스 `User`를 JavaScript에 노출하려는 경우:

```kotlin
class User(var name: String)
```

`toJsReference()` 함수를 사용하여 `JsReference<User>`를 생성하고 이를 JavaScript로 반환할 수 있습니다.

```kotlin
@JsExport
fun createUser(name: String): JsReference<User> {
    return User(name).toJsReference()
}
```

이러한 참조는 JavaScript에서 직접 접근할 수 없으며, 비어 있는 동결된(frozen) JavaScript 객체처럼 동작합니다.
이 객체에 대해 작업을 수행하려면 참조 값을 언래핑하는 `get()` 메서드를 사용하는 함수를 추가로 JavaScript에 내보내야 합니다.

```kotlin
@JsExport
fun setUserName(user: JsReference<User>, name: String) {
    user.get().name = name
}
```

이제 JavaScript에서 클래스를 생성하고 이름을 변경할 수 있습니다.

```javascript
import UserLib from "./userlib.mjs"

let user = UserLib.createUser("Bob");
UserLib.setUserName(user, "Alice");
```

### 타입 매개변수 {id="type-parameters"}

JavaScript 상호 운용성 선언은 타입 매개변수의 상한(upper bound)이 `JsAny` 또는 그 하위 타입인 경우 타입 매개변수를 가질 수 있습니다. 예시:

```kotlin
external fun <T : JsAny> processData(data: JsArray<T>): T
```

## 예외 처리 {id="exception-handling"}

Kotlin `try-catch` 표현식을 사용하여 Kotlin/Wasm 코드에서 JavaScript 예외를 잡을 수 있습니다.
예외 처리는 다음과 같이 동작합니다.

* JavaScript에서 발생한 예외: Kotlin 측에서 세부 정보를 확인할 수 있습니다.
  이러한 예외가 다시 JavaScript로 전파되면 더 이상 WebAssembly로 래핑되지 않습니다.

* Kotlin에서 발생한 예외: JavaScript 측에서 일반 JS 오류로 잡을 수 있습니다.

다음은 Kotlin 측에서 JavaScript 예외를 잡는 방법을 보여주는 예제입니다.

```kotlin
external object JSON {
    fun <T: JsAny> parse(json: String): T
}

fun main() {
    try {
        JSON.parse("an invalid JSON")
    } catch (e: JsException) {
        println("Thrown value is: ${e.thrownValue}")
        // SyntaxError: Unexpected token 'a', "an invalid JSON" is not valid JSON

        println("Message: ${e.message}")
        // Message: Unexpected token 'a', "an invalid JSON" is not valid JSON

        println("Stacktrace:")
        // Stacktrace:

        // 전체 JavaScript 스택 트레이스를 출력합니다
        e.printStackTrace()
    }
}
```

이러한 예외 처리는 [`WebAssembly.JSTag`](https://webassembly.github.io/exception-handling/js-api/#dom-webassembly-jstag) 기능을 지원하는 최신 브라우저에서 자동으로 작동합니다.

* Chrome 115 이상
* Firefox 129 이상
* Safari 18.4 이상

## Kotlin/Wasm과 Kotlin/JS 상호 운용성 차이점 {id="kotlin-wasm-and-kotlin-js-interoperability-differences"}

Kotlin/Wasm 상호 운용성은 Kotlin/JS 상호 운용성과 유사한 점이 많지만, 다음과 같은 주요 차이점을 고려해야 합니다.

|                         | **Kotlin/Wasm**                                                                                                                                                                                                     | **Kotlin/JS**                                                                                                                                       |
|-------------------------|---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|-----------------------------------------------------------------------------------------------------------------------------------------------------|
| **외부 enum**           | 외부 enum 클래스를 지원하지 않습니다.                                                                                                                                                                               | 외부 enum 클래스를 지원합니다.                                                                                                                      |
| **타입 상속**           | 비외부(non-external) 타입이 외부 타입을 상속하는 것을 지원하지 않습니다.                                                                                                                                           | 비외부 타입을 지원합니다.                                                                                                                           |
| **`JsName` 어노테이션** | 외부 선언에 어노테이션을 지정할 때만 적용됩니다.                                                                                                                                                                   | 일반 비외부 선언의 이름을 변경하는 데에도 사용할 수 있습니다.                                                                                       |
| **`js()` 함수**         | `js("code")` 함수 호출은 패키지 레벨 함수의 단일 표현식 본문으로만 허용됩니다.                                                                                                                                      | `js("code")` 함수는 모든 컨텍스트에서 호출할 수 있으며 `dynamic` 값을 반환합니다.                                                                   |
| **모듈 시스템**         | ES 모듈만 지원합니다. `@JsNonModule` 어노테이션에 해당하는 기능이 없습니다. 내보내기 항목을 `default` 객체의 프로퍼티로 제공합니다. 패키지 레벨 함수만 내보낼 수 있습니다.                                      | ES 모듈 및 레거시 모듈 시스템을 지원합니다. 네임드 ESM 내보내기를 제공합니다. 클래스와 객체를 내보낼 수 있습니다.                                 |
| **타입**                | 모든 상호 운용성 선언(`external`, `= js("code")`, `@JsExport`)에 더 엄격한 타입 제한을 균일하게 적용합니다. 선별된 수의 [내장 Kotlin 타입 및 `JsAny` 하위 타입](#type-correspondence)만 허용합니다.                    | `external` 선언에서 모든 타입을 허용합니다. [`@JsExport`에서 사용할 수 있는 타입을 제한](js-to-kotlin-interop.md#kotlin-types-in-javascript)합니다. |
| **Long**                | 타입이 JavaScript의 `BigInt`에 대응됩니다.                                                                                                                                                                          | JavaScript에서 커스텀 클래스로 노출됩니다.                                                                                                          |
| **배열**                | 아직 상호 운용성에서 직접 지원되지 않습니다. 대신 새로운 `JsArray` 타입을 사용할 수 있습니다.                                                                                                                       | JavaScript 배열로 구현됩니다.                                                                                                                       |
| **기타 타입**           | Kotlin 객체를 JavaScript로 전달하려면 `JsReference<>`가 필요합니다.                                                                                                                                                | 외부 선언에서 비외부 Kotlin 클래스 타입을 사용할 수 있습니다.                                                                                        |
| **예외 처리**           | `JsException` 및 `Throwable` 타입으로 모든 JavaScript 예외를 잡을 수 있습니다.                                                                                                                                     | `Throwable` 타입을 사용하여 JavaScript `Error`를 잡을 수 있습니다. `dynamic` 타입을 사용하여 모든 JavaScript 예외를 잡을 수 있습니다.                |
| **동적 타입**           | `dynamic` 타입을 지원하지 않습니다. 대신 `JsAny`를 사용하세요(아래 샘플 코드 참조).                                                                                                                                 | `dynamic` 타입을 지원합니다.                                                                                                                        |

> 타입이 없거나 느슨한 타입의 객체와의 상호 운용성을 위해 제공되는 Kotlin/JS의 [dynamic 타입](dynamic-type.md)은 Kotlin/Wasm에서 지원되지 않습니다. `dynamic` 타입 대신 `JsAny` 타입을 사용할 수 있습니다.
>
> ```kotlin
> // Kotlin/JS
> fun processUser(user: dynamic, age: Int) {
>     // ...
>     user.profile.updateAge(age)
>     // ...
> }
>
> // Kotlin/Wasm
> private fun updateUserAge(user: JsAny, age: Int): Unit =
>     js("{ user.profile.updateAge(age); }")
>
> fun processUser(user: JsAny, age: Int) {
>     // ...
>     updateUserAge(user, age)
>     // ...
> }
> ```
>
{style="note"}

## 웹 관련 브라우저 API {id="web-related-browser-apis"}

[`kotlinx-browser` 라이브러리](https://github.com/kotlin/kotlinx-browser)는 다음과 같은 JavaScript 브라우저 API를 제공하는 독립 라이브러리입니다.
* `org.khronos.webgl` 패키지:
  * `Int8Array`와 같은 타입화된 배열.
  * WebGL 타입.
* `org.w3c.dom.*` 패키지:
  * DOM API 타입.
* `kotlinx.browser` 패키지:
  * `window` 및 `document`와 같은 DOM API 전역 객체.

`kotlinx-browser` 라이브러리의 선언을 사용하려면 프로젝트의 빌드 구성 파일에 의존성으로 추가하세요.

```kotlin
val wasmJsMain by getting {
    dependencies {
        implementation("org.jetbrains.kotlinx:kotlinx-browser:%kotlinxBrowserVersion%")
    }
}
```