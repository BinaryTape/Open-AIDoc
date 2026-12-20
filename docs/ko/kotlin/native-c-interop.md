[//]: # (title: C와의 상호 운용성)

> C 라이브러리 임포트는 [Beta](native-lib-import-stability.md#stability-of-c-and-objective-c-library-import) 상태입니다. cinterop 도구에 의해 C 라이브러리로부터 생성된 모든 Kotlin 선언에는 `@ExperimentalForeignApi` 어노테이션이 있어야 합니다.
>
> Kotlin/Native와 함께 제공되는 네이티브 플랫폼 라이브러리(예: Foundation, UIKit, POSIX)는
> 일부 API에 대해서만 옵트인이 필요합니다.
>
{style="note"}

이 문서는 Kotlin과 C 간의 상호 운용성(interoperability)에 관한 일반적인 측면을 다룹니다. Kotlin/Native에는 cinterop 도구가 포함되어 있어, 외부 C 라이브러리와 상호 작용하는 데 필요한 모든 것을 빠르게 생성할 수 있습니다.

이 도구는 C 헤더를 분석하여 C 타입, 함수, 문자열을 Kotlin으로 직관적으로 매핑해 줍니다. 생성된 스텁(stub)은 IDE로 가져와 코드 완성 및 탐색에 활용할 수 있습니다.

> Kotlin은 Objective-C와의 상호 운용성도 제공합니다. Objective-C 라이브러리 역시 cinterop 도구를 통해 임포트됩니다. 자세한 내용은 [Swift/Objective-C interop](native-objc-interop.md) 문서를 참고하세요.
>
{style="tip"}

## 프로젝트 설정하기 {id="setting-up-your-project"}

C 라이브러리를 사용해야 하는 프로젝트를 작업할 때의 일반적인 워크플로는 다음과 같습니다.

1. [정의 파일(definition file)](native-definition-file.md)을 생성하고 구성합니다. 이 파일은 cinterop 도구가 Kotlin [바인딩](#bindings)에 포함해야 할 내용을 설명합니다.
2. 빌드 프로세스에 cinterop을 포함하도록 Gradle 빌드 파일을 구성합니다.
3. 프로젝트를 컴파일하고 실행하여 최종 실행 파일을 생성합니다.

> 직접 실습해 보려면 [Create an app using C interop](native-app-with-c-and-libcurl.md) 튜토리얼을 완료해 보세요.
>
{style="note"}

대부분의 경우 C 라이브러리와의 커스텀 상호 운용성을 직접 구성할 필요가 없습니다. 대신 [플랫폼 라이브러리](native-platform-libs.md)라고 불리는 표준화된 플랫폼 바인딩에서 제공하는 API를 사용할 수 있습니다. 예를 들어, Linux/macOS 플랫폼의 POSIX, Windows 플랫폼의 Win32, macOS/iOS의 Apple 프레임워크는 이러한 방식으로 사용할 수 있습니다.

## 바인딩 {id="bindings"}

### 기본 상호 운용 타입 {id="basic-interop-types"}

지원되는 모든 C 타입은 Kotlin에서 해당하는 표현을 갖습니다.

* 부호 있는/없는 정수형 및 부동 소수점 타입은 동일한 너비(width)를 가진 Kotlin의 해당 타입으로 매핑됩니다.
* 포인터와 배열은 `CPointer<T>?`로 매핑됩니다.
* 열거형(Enum)은 휴리스틱 및 [정의 파일 설정](native-definition-file.md#configure-enums-generation)에 따라 Kotlin 열거형 또는 정수 값으로 매핑될 수 있습니다.
* 구조체(struct)와 공용체(union)는 점 표기법(예: `someStructInstance.field1`)을 통해 필드에 접근할 수 있는 타입으로 매핑됩니다.
* `typedef`는 `typealias`로 표현됩니다.

또한, 모든 C 타입에 대해 해당 타입의 lvalue(즉, 단순한 불변 독립 값이 아니라 메모리에 위치한 값)를 나타내는 Kotlin 타입이 존재합니다. C++의 참조(reference)와 유사한 개념으로 생각할 수 있습니다. 구조체(및 구조체에 대한 `typedef`)의 경우 이 표현이 기본 표현이며 구조체 자체와 동일한 이름을 가집니다. Kotlin 열거형의 경우 `${type}.Var`, `CPointer<T>`의 경우 `CPointerVar<T>`, 그리고 대부분의 다른 타입의 경우 `${type}Var`로 이름이 지정됩니다.

두 가지 표현을 모두 가진 타입의 경우, lvalue 표현은 값에 접근하기 위한 가변 `.value` 프로퍼티를 갖습니다.

#### 포인터 타입 {id="pointer-types"}

`CPointer<T>`의 타입 인자 `T`는 위에서 설명한 lvalue 타입 중 하나여야 합니다. 예를 들어, C 타입 `struct S*`는 `CPointer<S>`로, `int8_t*`는 `CPointer<int_8tVar>`로, `char**`는 `CPointer<CPointerVar<ByteVar>>`로 매핑됩니다.

C의 널 포인터는 Kotlin의 `null`로 표현되며, 포인터 타입 `CPointer<T>`는 널을 허용하지 않지만(non-nullable), `CPointer<T>?`는 널을 허용합니다(nullable). 이 타입의 값은 `?:`, `?.`, `!!` 등 `null` 처리와 관련된 모든 Kotlin 연산을 지원합니다.

```kotlin
val path = getenv("PATH")?.toKString() ?: ""
```

배열 또한 `CPointer<T>`로 매핑되므로 인덱스로 값에 접근하기 위한 `[]` 연산자를 지원합니다.

```kotlin
import kotlinx.cinterop.*

@OptIn(ExperimentalForeignApi::class)
fun shift(ptr: CPointer<ByteVar>, length: Int) {
    for (index in 0 .. length - 2) {
        ptr[index] = ptr[index + 1]
    }
}
```

`CPointer<T>`의 `.pointed` 프로퍼티는 이 포인터가 가리키는 `T` 타입의 lvalue를 반환합니다. 역연산은 `.ptr`로, lvalue를 받아 이를 가리키는 포인터를 반환합니다.

`void*`는 `COpaquePointer`로 매핑됩니다. 이는 다른 모든 포인터 타입의 상위 타입인 특수 포인터 타입입니다. 따라서 C 함수가 `void*`를 받는 경우, Kotlin 바인딩은 모든 `CPointer`를 허용합니다.

포인터(`COpaquePointer` 포함)의 캐스팅은 `.reinterpret<T>`를 사용하여 수행할 수 있습니다. 예를 들면 다음과 같습니다.

```kotlin
import kotlinx.cinterop.*

@OptIn(ExperimentalForeignApi::class)
val intPtr = bytePtr.reinterpret<IntVar>()
```

또는:

```kotlin
import kotlinx.cinterop.*

@OptIn(ExperimentalForeignApi::class)
val intPtr: CPointer<IntVar> = bytePtr.reinterpret()
```

C와 마찬가지로 이러한 `.reinterpret` 캐스팅은 안전하지 않으며 애플리케이션에서 미묘한 메모리 문제를 유발할 가능성이 있습니다.

또한 `.toLong()` 및 `.toCPointer<T>()` 확장 메서드를 통해 `CPointer<T>?`와 `Long` 간의 안전하지 않은 캐스팅도 제공됩니다.

```kotlin
val longValue = ptr.toLong()
val originalPtr = longValue.toCPointer<T>()
```

> 결과 타입을 컨텍스트로부터 알 수 있다면 타입 추론 덕분에 타입 인자를 생략할 수 있습니다.
> 
{style="tip"}

### 메모리 할당 {id="memory-allocation"}

네이티브 메모리는 `NativePlacement` 인터페이스를 사용하여 할당할 수 있습니다. 예를 들면 다음과 같습니다.

```kotlin
@file:OptIn(ExperimentalForeignApi::class)
import kotlinx.cinterop.*

val placement: NativePlacement = // 아래의 placement 예제 참고
val byteVar = placement.alloc<ByteVar>()
val bytePtr = placement.allocArray<ByteVar>(5)
```

가장 자연스러운 메모리 할당 위치(placement)는 `nativeHeap` 객체입니다. 이는 `malloc`을 사용하여 네이티브 메모리를 할당하는 것에 해당하며, 할당된 메모리를 해제하기 위한 추가적인 `.free()` 연산을 제공합니다.

```kotlin
@file:OptIn(ExperimentalForeignApi::class)
import kotlinx.cinterop.*

fun main() {
    val size: Long = 0
    val buffer = nativeHeap.allocArray<ByteVar>(size)
    nativeHeap.free(buffer)
}
```

`nativeHeap`은 메모리를 수동으로 해제해야 합니다. 하지만 어휘적 스코프(lexical scope)에 바인딩된 수명주기를 가지는 메모리를 할당하는 것이 유용할 때가 많습니다. 이러한 메모리가 자동으로 해제되면 매우 편리합니다.

이를 위해 `memScoped { }`를 사용할 수 있습니다. 중괄호 내부에서는 임시 placement가 암시적 수신 객체(implicit receiver)로 제공되므로 `alloc` 및 `allocArray`를 사용하여 네이티브 메모리를 할당할 수 있으며, 할당된 메모리는 스코프를 벗어난 후 자동으로 해제됩니다.

예를 들어, 포인터 매개변수를 통해 값을 반환하는 C 함수는 다음과 같이 사용할 수 있습니다.

```kotlin
@file:OptIn(ExperimentalForeignApi::class)
import kotlinx.cinterop.*
import platform.posix.*

val fileSize = memScoped {
    val statBuf = alloc<stat>()
    val error = stat("/", statBuf.ptr)
    statBuf.st_size
}
```

### 바인딩에 포인터 전달하기 {id="pass-pointers-to-bindings"}

C 포인터는 `CPointer<T>` 타입으로 매핑되지만, C 함수의 포인터 타입 매개변수는 `CValuesRef<T>`로 매핑됩니다. 이러한 매개변수의 값으로 `CPointer<T>`를 전달하면 C 함수에 그대로 전달됩니다. 그러나 포인터 대신 일련의 값 시퀀스를 전달할 수도 있습니다. 이 경우 시퀀스는 "값으로(by value)" 전달됩니다. 즉, C 함수는 해당 시퀀스의 임시 복사본에 대한 포인터를 받으며, 이는 함수가 반환될 때까지만 유효합니다.

포인터 매개변수의 `CValuesRef<T>` 표현은 명시적인 네이티브 메모리 할당 없이 C 배열 리터럴을 지원하도록 설계되었습니다. 불변의 독립된 C 값 시퀀스를 구성하기 위해 다음 메서드들이 제공됩니다.

* `${type}Array.toCValues()` (`type`은 Kotlin 기본 타입)
* `Array<CPointer<T>?>.toCValues()`, `List<CPointer<T>?>.toCValues()`
* `cValuesOf(vararg elements: ${type})` (`type`은 기본 타입 또는 포인터)

예를 들면 다음과 같습니다.

```c
// C:
void foo(int* elements, int count);
...
int elements[] = {1, 2, 3};
foo(elements, 3);
```

```kotlin
// Kotlin:

foo(cValuesOf(1, 2, 3), 3)
```

### 문자열 {id="strings"}

다른 포인터들과 달리 `const char*` 타입의 매개변수는 Kotlin `String`으로 표현됩니다. 따라서 C 문자열을 기대하는 바인딩에 모든 Kotlin 문자열을 전달할 수 있습니다.

Kotlin과 C 문자열 간에 수동으로 변환할 수 있는 도구도 제공됩니다.

* `fun CPointer<ByteVar>.toKString(): String`
* `val String.cstr: CValuesRef<ByteVar>`

포인터를 얻으려면 `.cstr`이 네이티브 메모리에 할당되어야 합니다. 예를 들면 다음과 같습니다.

```kotlin
val cString = kotlinString.cstr.getPointer(nativeHeap)
```

모든 경우에 C 문자열은 UTF-8로 인코딩된 것으로 간주됩니다.

자동 변환을 건너뛰고 바인딩에서 원시 포인터가 사용되도록 하려면 `.def` 파일에 [`noStringConversion` 속성](native-definition-file.md#set-up-string-conversion)을 추가하세요.

```c
noStringConversion = LoadCursorA LoadCursorW
```

이렇게 하면 `CPointer<ByteVar>` 타입의 모든 값을 `const char*` 타입의 인자로 전달할 수 있습니다. 만약 Kotlin 문자열을 전달해야 한다면 다음과 같은 코드를 사용할 수 있습니다.

```kotlin
import kotlinx.cinterop.*

@OptIn(kotlinx.cinterop.ExperimentalForeignApi::class)
memScoped {
    LoadCursorA(null, "cursor.bmp".cstr.ptr)  // ASCII 또는 UTF-8 버전용
    LoadCursorW(null, "cursor.bmp".wcstr.ptr) // UTF-16 버전용
}
```

### 스코프 로컬 포인터 {id="scope-local-pointers"}

`memScoped {}` 내에서 제공되는 `CValues<T>.ptr` 확장 프로퍼티를 사용하여 `CValues<T>` 인스턴스에 대해 스코프 내에서 안정적인 C 표현 포인터를 생성할 수 있습니다. 이를 통해 특정 `MemScope`에 수명이 바인딩된 C 포인터를 요구하는 API를 사용할 수 있습니다. 예를 들면 다음과 같습니다.

```kotlin
import kotlinx.cinterop.*

@OptIn(kotlinx.cinterop.ExperimentalForeignApi::class)
memScoped {
    items = arrayOfNulls<CPointer<ITEM>?>(6)
    arrayOf("one", "two").forEachIndexed { index, value -> items[index] = value.cstr.ptr }
    menu = new_menu("Menu".cstr.ptr, items.toCValues().ptr)
    // ...
}
```

이 예제에서 C API `new_menu()`에 전달된 모든 값은 자신이 속한 가장 안쪽의 `memScope`의 수명을 갖습니다. 제어 흐름이 `memScoped` 스코프를 벗어나면 C 포인터는 유효하지 않게 됩니다.

### 값으로 구조체 전달 및 반환받기 {id="pass-and-receive-structs-by-value"}

C 함수가 구조체/공용체 `T`를 값으로 받거나 반환할 때, 해당하는 인자 타입 또는 반환 타입은 `CValue<T>`로 표현됩니다.

`CValue<T>`는 불투명(opaque) 타입이므로 적절한 Kotlin 프로퍼티를 사용하여 구조체 필드에 접근할 수 없습니다. API가 구조체를 불투명 핸들(opaque handle)로 사용하는 경우에는 문제가 되지 않습니다. 하지만 필드 접근이 필요한 경우 다음 변환 메서드를 사용할 수 있습니다.

* [`fun T.readValue(): CValue<T>`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlinx.cinterop/read-value.html)는
  (lvalue인) `T`를 `CValue<T>`로 변환합니다. 따라서 `CValue<T>`를 생성하기 위해 `T`를 할당하고 채운 다음 `CValue<T>`로 변환할 수 있습니다.
* [`CValue<T>.useContents(block: T.() -> R): R`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlinx.cinterop/use-contents.html)은
  `CValue<T>`를 메모리에 임시로 저장한 다음, 배치된 이 `T` 값을 수신 객체로 하여 전달된 람다를 실행합니다. 따라서 단일 필드를 읽으려면 다음 코드를 사용할 수 있습니다.

  ```kotlin
  val fieldValue = structValue.useContents { field }
  ```
  
* [`fun cValue(initialize: T.() -> Unit): CValue<T>`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlinx.cinterop/c-value.html)는
  제공된 `initialize` 함수를 적용하여 메모리에 `T`를 할당하고 그 결과를 `CValue<T>`로 변환합니다.
* [`fun CValue<T>.copy(modify: T.() -> Unit): CValue<T>`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlinx.cinterop/copy.html)는
  기존 `CValue<T>`의 수정된 복사본을 생성합니다. 원본 값은 메모리에 배치되고 `modify()` 함수를 사용하여 변경된 후 새로운 `CValue<T>`로 다시 변환됩니다.
* [`fun CValues<T>.placeTo(scope: AutofreeScope): CPointer<T>`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlinx.cinterop/place-to.html)는
  `CValues<T>`를 `AutofreeScope`에 배치하고 할당된 메모리에 대한 포인터를 반환합니다. 할당된 메모리는 `AutofreeScope`가 폐기될 때 자동으로 해제됩니다.

### 콜백 {id="callbacks"}

Kotlin 함수를 C 함수 포인터로 변환하려면 `staticCFunction(::kotlinFunction)`을 사용할 수 있습니다. 함수 참조 대신 람다를 제공하는 것도 가능합니다. 단, 함수나 람다는 어떤 값도 캡처(capture)해서는 안 됩니다.

#### 콜백에 사용자 데이터 전달하기 {id="pass-user-data-to-callbacks"}

종종 C API는 콜백에 일부 사용자 데이터를 전달할 수 있도록 허용합니다. 이러한 데이터는 일반적으로 콜백을 구성할 때 사용자에 의해 제공됩니다. 예를 들어, 어떤 C 함수에 `void*`로 전달되거나 구조체에 기록됩니다. 그러나 Kotlin 객체에 대한 참조는 C로 직접 전달할 수 없습니다. 따라서 C 세상을 거쳐 Kotlin에서 Kotlin으로 안전하게 전달되기 위해, 콜백을 구성하기 전에 래핑하고 콜백 내부에서 언래핑하는 과정이 필요합니다. 이러한 래핑은 `StableRef` 클래스를 통해 가능합니다.

참조를 래핑하려면:

```kotlin
import kotlinx.cinterop.*

@OptIn(ExperimentalForeignApi::class)
val stableRef = StableRef.create(kotlinReference)
val voidPtr = stableRef.asCPointer()
```

여기서 `voidPtr`은 `COpaquePointer`이며 C 함수로 전달될 수 있습니다.

참조를 언래핑하려면:

```kotlin
@OptIn(ExperimentalForeignApi::class)
val stableRef = voidPtr.asStableRef<KotlinClass>()
val kotlinReference = stableRef.get()
```

여기서 `kotlinReference`는 래핑되었던 원래 참조입니다.

생성된 `StableRef`는 메모리 누수를 방지하기 위해 최종적으로 `.dispose()` 메서드를 사용하여 수동으로 폐기해야 합니다.

```kotlin
stableRef.dispose()
```

폐기된 후에는 무효화되므로 `voidPtr`을 더 이상 언래핑할 수 없습니다.

### 매크로 {id="macros"}

상수로 확장되는 모든 C 매크로는 Kotlin 프로퍼티로 표현됩니다.

컴파일러가 타입을 추론할 수 있는 경우 매개변수가 없는 매크로가 지원됩니다.

```c
int foo(int);
#define FOO foo(42)
```

이 경우 `FOO`는 Kotlin에서 사용할 수 있습니다.

다른 매크로를 지원하려면 지원되는 선언으로 래핑하여 수동으로 노출할 수 있습니다. 예를 들어, 함수형 매크로 `FOO`는 라이브러리에 [커스텀 선언을 추가](native-definition-file.md#add-custom-declarations)하여 함수 `foo()`로 노출할 수 있습니다.

```c
headers = library/base.h

---

static inline int foo(int arg) {
    return FOO(arg);
}
```

### 이식성 {id="portability"}

때때로 C 라이브러리에는 `long`이나 `size_t`와 같이 플랫폼에 의존적인 타입의 함수 매개변수 또는 구조체 필드가 있습니다. Kotlin 자체는 암시적 정수형 캐스팅이나 C 스타일의 정수형 캐스팅(예: `(size_t) intValue`)을 제공하지 않으므로, 이러한 경우 이식성 있는 코드를 더 쉽게 작성할 수 있도록 `convert` 메서드가 제공됩니다.

```kotlin
fun ${type1}.convert<${type2}>(): ${type2}
```

여기서 `type1`과 `type2`는 각각 부호가 있거나 없는 정수형 타입이어야 합니다.

`.convert<${type}>`은 `type`에 따라 `.toByte`, `.toShort`, `.toInt`, `.toLong`, `.toUByte`, `.toUShort`, `.toUInt` 또는 `.toULong` 메서드 중 하나와 동일한 시맨틱을 갖습니다.

`convert` 사용 예시:

```kotlin
import kotlinx.cinterop.*
import platform.posix.*

@OptIn(ExperimentalForeignApi::class)
fun zeroMemory(buffer: COpaquePointer, size: Int) {
    memset(buffer, 0, size.convert<size_t>())
}
```

또한 타입 매개변수는 자동으로 추론될 수 있으므로 일부 경우에는 생략할 수도 있습니다.

### 객체 고정 (Object pinning) {id="object-pinning"}

Kotlin 객체는 고정(pin)될 수 있습니다. 즉, 고정 해제(unpin)될 때까지 메모리 내 위치가 안정적으로 유지되는 것이 보장되며, 이러한 객체의 내부 데이터에 대한 포인터를 C 함수로 전달할 수 있습니다.

사용할 수 있는 방법에는 두 가지가 있습니다.

* 객체를 고정하고, 블록을 실행한 후, 정상 종료 및 예외 발생 경로 모두에서 고정을 해제하는 [`.usePinned()`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlinx.cinterop/use-pinned.html) 확장 함수를 사용합니다.

  ```kotlin
  import kotlinx.cinterop.*
  import platform.posix.*

  @OptIn(ExperimentalForeignApi::class)
  fun readData(fd: Int) {
      val buffer = ByteArray(1024)
      buffer.usePinned { pinned ->
          while (true) {
              val length = recv(fd, pinned.addressOf(0), buffer.size.convert(), 0).toInt()
              if (length <= 0) {
                  break
              }
              // 이제 `buffer`에는 `recv()` 호출을 통해 얻은 원시 데이터가 포함되어 있습니다.
          }
      }
  }
  ```

  여기서 `pinned`는 특수 타입 `Pinned<T>`의 객체입니다. 이는 고정된 배열 본문의 주소를 가져올 수 있는 [`.addressOf()`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlinx.cinterop/address-of.html)와 같은 유용한 확장을 제공합니다.

* 내부적으로 유사하게 작동하지만 특정 상황에서 보일러플레이트 코드를 줄이는 데 도움이 될 수 있는 [`.refTo()`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlinx.cinterop/ref-to.html) 확장 함수를 사용합니다.

  ```kotlin
  import kotlinx.cinterop.*
  import platform.posix.*
    
  @OptIn(ExperimentalForeignApi::class)
  fun readData(fd: Int) { 
      val buffer = ByteArray(1024)
      while (true) {
          val length = recv(fd, buffer.refTo(0), buffer.size.convert(), 0).toInt()

          if (length <= 0) {
              break
          }
          // 이제 `buffer`에는 `recv()` 호출을 통해 얻은 원시 데이터가 포함되어 있습니다.
      }
  }
  ```

  여기서 `buffer.refTo(0)`은 `recv()` 함수에 들어가기 전에 배열을 고정하고, 해당 함수의 0번째 요소 주소를 전달하며, 종료 후 배열의 고정을 해제하는 `CValuesRef` 타입입니다.

### 전방 선언 (Forward declarations) {id="forward-declarations"}

전방 선언을 임포트하려면 `cnames` 패키지를 사용하세요. 예를 들어, `library.package`를 가진 C 라이브러리에 선언된 `cstructName` 전방 선언을 가져오려면 특수 전방 선언 패키지인 `import cnames.structs.cstructName`을 사용합니다.

두 개의 cinterop 라이브러리를 가정해 보겠습니다. 하나에는 구조체의 전방 선언이 있고 다른 하나에는 다른 패키지에 실제 구현이 포함되어 있습니다.

```C
// 첫 번째 C 라이브러리
#include <stdio.h>

struct ForwardDeclaredStruct;

void consumeStruct(struct ForwardDeclaredStruct* s) {
    printf("Struct consumed\n");
}
```

```C
// 두 번째 C 라이브러리
// 헤더:
#include <stdlib.h>

struct ForwardDeclaredStruct {
    int data;
};

// 구현:
struct ForwardDeclaredStruct* produceStruct() {
    struct ForwardDeclaredStruct* s = malloc(sizeof(struct ForwardDeclaredStruct));
    s->data = 42;
    return s;
}
```

두 라이브러리 간에 객체를 전달하려면 Kotlin 코드에서 명시적인 `as` 캐스팅을 사용하세요.

```kotlin
// Kotlin 코드:
fun test() {
    consumeStruct(produceStruct() as CPointer<cnames.structs.ForwardDeclaredStruct>)
}
```

## 다음 단계 {id="what-s-next"}

일련의 튜토리얼을 통해 Kotlin과 C 간에 타입, 함수, 문자열이 어떻게 매핑되는지 알아보세요.

<p></p> <!-- workaround for MRK057: Paragraph can only contain inline elements -->
<panels columns="1">
    <panel>
        <title>Kotlin과 C 타입 매핑하기</title>
        <p>Kotlin/Native에서 접근할 수 있는 C 타입 및 선언과 그 반대의 경우를 살펴봅니다.</p>
        <a href="mapping-primitive-data-types-from-c.md" as="button" icon="arrow-right" icon-position="right" progress-aware="true" id="mapping-kotlin-c-start">시작하기</a>
    </panel>
</panels>