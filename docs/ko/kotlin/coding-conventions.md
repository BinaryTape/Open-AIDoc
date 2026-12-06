[//]: # (title: 코딩 규칙)

널리 알려져 있고 따르기 쉬운 코딩 규칙은 모든 프로그래밍 언어에서 매우 중요합니다.
여기서는 Kotlin을 사용하는 프로젝트를 위한 코드 스타일 및 코드 구성 가이드라인을 제공합니다.

## IDE에서 스타일 설정 {id="configure-style-in-ide"}

Kotlin에서 가장 널리 사용되는 두 IDE인 [IntelliJ IDEA](https://www.jetbrains.com/idea/)와 [Android Studio](https://developer.android.com/studio/)는
코드 스타일에 대한 강력한 지원을 제공합니다. 주어진 코드 스타일에 맞춰 코드를 자동으로 포맷하도록 IDE를 설정할 수 있습니다. 
 
### 스타일 가이드 적용 {id="apply-the-style-guide"}

1. **Settings/Preferences | Editor | Code Style | Kotlin**으로 이동합니다.
2. **Set from...**을 클릭합니다.
3. **Kotlin style guide**를 선택합니다.

### 코드가 스타일 가이드를 따르는지 확인 {id="verify-that-your-code-follows-the-style-guide"}

1. **Settings/Preferences | Editor | Inspections | General**로 이동합니다.
2. **Incorrect formatting** 검사를 켭니다.
스타일 가이드에 설명된 다른 문제(예: 네이밍 규칙)를 확인하는 추가 검사는 기본적으로 활성화되어 있습니다.

<!-- Replace with an external link when the guide is moved -->

자세한 내용은 [IntelliJ IDEA를 사용하여 Kotlin 코드 스타일로 마이그레이션](code-style-migration-guide.md) 가이드를 참조하세요.

## 소스 코드 구성 {id="source-code-organization"}

### 디렉터리 구조 {id="directory-structure"}

순수 Kotlin 프로젝트에서는 공통 루트 패키지를 생략하고 패키지 구조를 따르는 디렉터리 구조를 권장합니다. 예를 들어 프로젝트의 모든 코드가 `org.example.kotlin` 패키지와 그 하위 패키지에 있는 경우, `org.example.kotlin` 패키지의 파일은 소스 루트 바로 아래에 배치하고 `org.example.kotlin.network.socket`의 파일은 소스 루트의 `network/socket` 하위 디렉터리에 두어야 합니다.

>JVM 환경: Kotlin을 Java와 함께 사용하는 프로젝트에서는 Kotlin 소스 파일이 Java 소스 파일과 동일한 소스 루트에 있어야 하며 동일한 디렉터리 구조를 따라야 합니다. 즉, 각 파일은 각 패키지 문에 해당하는 디렉터리에 저장되어야 합니다.
>
{style="note"}

### 소스 파일 이름 {id="source-file-names"}

Kotlin 파일에 단일 클래스 또는 인터페이스(관련된 최상위 선언이 포함될 수도 있음)만 포함된 경우, 파일 이름은 클래스 이름 뒤에 `.kt` 확장자를 붙인 것과 같아야 합니다. 이는 모든 유형의 클래스와 인터페이스에 적용됩니다.
파일에 여러 클래스가 포함되어 있거나 최상위 선언만 있는 경우, 파일의 내용을 설명하는 이름을 선택하고 그에 따라 파일 이름을 지정하세요.
각 단어의 첫 글자를 대문자로 표기하는 [어퍼 카멜 케이스(Upper camel case)](https://en.wikipedia.org/wiki/Camel_case)를 사용하세요.
예: `ProcessDeclarations.kt`.

파일 이름은 파일 내의 코드가 수행하는 작업을 설명해야 합니다. 따라서 파일 이름에 `Util`과 같이 무의미한 단어를 사용하는 것은 피해야 합니다.

#### 멀티플랫폼 프로젝트 {id="multiplatform-projects"}

멀티플랫폼 프로젝트에서 플랫폼별 소스 세트에 최상위 선언이 있는 파일은 소스 세트의 이름과 연관된 접미사를 가져야 합니다. 예를 들면 다음과 같습니다.

* **jvm**Main/kotlin/Platform.**jvm**.kt
* **android**Main/kotlin/Platform.**android**.kt
* **ios**Main/kotlin/Platform.**ios**.kt

공통(common) 소스 세트의 경우 최상위 선언이 있는 파일에 접미사가 없어야 합니다. 예를 들어 `commonMain/kotlin/Platform.kt`와 같습니다.

##### 기술적 세부 사항 {initial-collapse-state="collapsed" collapsible="true" id="technical-details"}

멀티플랫폼 프로젝트에서 이러한 파일 네이밍 방식을 권장하는 이유는 JVM의 제약 때문입니다. JVM은 최상위 멤버(함수, 프로퍼티)를 허용하지 않습니다.

이를 해결하기 위해 Kotlin JVM 컴파일러는 최상위 멤버 선언을 포함하는 래퍼 클래스(소위 "파일 파사드(file facade)")를 생성합니다. 파일 파사드는 파일 이름에서 파생된 내부 이름을 갖습니다.

그런데 JVM은 동일한 정규화된 이름(FQN, Fully Qualified Name)을 가진 여러 클래스를 허용하지 않습니다. 이로 인해 Kotlin 프로젝트가 JVM으로 컴파일되지 않는 상황이 발생할 수 있습니다.

```none
root
|- commonMain/kotlin/myPackage/Platform.kt // contains 'fun count() { }'
|- jvmMain/kotlin/myPackage/Platform.kt // contains 'fun multiply() { }'
```

여기서 두 `Platform.kt` 파일은 동일한 패키지에 있으므로, Kotlin JVM 컴파일러는 두 파일 파사드를 생성하며 둘 다 FQN이 `myPackage.PlatformKt`가 됩니다. 이는 "Duplicate JVM classes" 오류를 발생시킵니다.

이를 피하는 가장 간단한 방법은 위의 가이드라인에 따라 파일 중 하나의 이름을 바꾸는 것입니다. 이러한 네이밍 규칙은 코드 가독성을 유지하면서 충돌을 방지하는 데 도움이 됩니다.

> 이러한 권장 사항이 불필요해 보이는 두 가지 시나리오가 있지만, 그래도 따르는 것을 권장합니다.
> 
> * 비 JVM 플랫폼은 파일 파사드 중복 문제가 발생하지 않습니다. 하지만 이 네이밍 방식을 사용하면 파일 이름의 일관성을 유지하는 데 도움이 됩니다.
> * JVM 환경에서 소스 파일에 최상위 선언이 없다면 파일 파사드가 생성되지 않으므로 이름 충돌이 발생하지 않습니다.
> 
>   하지만 이 네이밍 규칙을 따르면 간단한 리팩터링이나 기능 추가로 인해 최상위 함수가 포함되어 동일한 "Duplicate JVM classes" 오류가 발생하는 상황을 방지할 수 있습니다.
> 
{style="tip"}

### 소스 파일 구성 {id="source-file-organization"}

여러 선언(클래스, 최상위 함수 또는 프로퍼티)이 의미상 서로 밀접하게 연관되어 있고 파일 크기가 합리적인 수준(수백 줄을 넘지 않음)을 유지한다면, 동일한 Kotlin 소스 파일에 배치하는 것을 권장합니다.

특히 어떤 클래스의 모든 클라이언트와 관련된 확장 함수를 정의할 때는 클래스 자체와 동일한 파일에 두세요. 특정 클라이언트에만 의미가 있는 확장 함수를 정의할 때는 해당 클라이언트의 코드 옆에 두세요. 특정 클래스의 모든 확장 함수만을 모아두기 위한 파일을 만드는 것은 피하세요.

### 클래스 레이아웃 {id="class-layout"}

클래스의 내용은 다음 순서로 배치해야 합니다.

1. 프로퍼티 선언 및 초기화 블록
2. 보조 생성자
3. 메서드 선언
4. 동반 객체(Companion object)

메서드 선언을 알파벳순이나 가시성 순서로 정렬하지 마시고, 일반 메서드와 확장 메서드를 분리하지 마세요. 대신 관련된 요소들을 함께 모아서 클래스를 위에서 아래로 읽는 사람이 일어나는 일의 논리를 따라갈 수 있도록 하세요. 순서(상위 수준을 먼저 둘지, 아니면 그 반대로 할지)를 정하고 이를 일관되게 유지하세요.

중첩 클래스는 해당 클래스를 사용하는 코드 옆에 두세요. 클래스가 외부에서 사용되도록 의도되었고 클래스 내부에서 참조되지 않는 경우에는 맨 끝, 즉 동반 객체 뒤에 두세요.

### 인터페이스 구현 레이아웃 {id="interface-implementation-layout"}

인터페이스를 구현할 때는 구현 멤버를 인터페이스 멤버와 동일한 순서로 유지하세요(필요한 경우 구현에 사용되는 추가적인 private 메서드를 사이에 둘 수 있습니다).

### 오버로드 레이아웃 {id="overload-layout"}

클래스 내에서 오버로드는 항상 서로 나란히 배치하세요.

## 네이밍 규칙 {id="naming-rules"}

Kotlin의 패키지 및 클래스 네이밍 규칙은 매우 간단합니다.

* 패키지 이름은 항상 소문자이며 밑줄을 사용하지 않습니다(`org.example.project`). 여러 단어로 된 이름을 사용하는 것은 일반적으로 권장되지 않지만, 여러 단어를 사용해야 하는 경우 그냥 붙여 쓰거나 카멜 케이스를 사용할 수 있습니다(`org.example.myProject`).

* 클래스와 객체의 이름은 어퍼 카멜 케이스를 사용합니다.

```kotlin
open class DeclarationProcessor { /*...*/ }

object EmptyDeclarationProcessor : DeclarationProcessor() { /*...*/ }
```

### 함수 이름 {id="function-names"}
 
함수, 프로퍼티 및 지역 변수의 이름은 소문자로 시작하며 밑줄 없이 카멜 케이스를 사용합니다.

```kotlin
fun processDeclarations() { /*...*/ }
var declarationCount = 1
```

### 클래스 형태 함수의 이름 {id="names-for-class-like-functions"}

함수 이름이 클래스 네이밍 규칙을 따라야 하는 두 가지 예외가 있습니다.
이러한 종류의 함수는 대개 최상위 수준에 정의됩니다.

* 클래스 인스턴스를 생성하는 팩토리 함수는 추상 반환 타입과 동일한 이름을 가질 수 있습니다.

   ```kotlin
   interface Foo { /*...*/ }

   class FooImpl : Foo { /*...*/ }

   fun Foo(): Foo { return FooImpl() }
   ```

* `Unit`을 반환하는 `@Composable` 함수:

   ```kotlin
   @Composable fun TabHeader { /*...*/ }
   ```

### 테스트 메서드 이름 {id="names-for-test-methods"}

테스트에서는(그리고 **오직** 테스트에서만) 백틱으로 감싼 공백이 포함된 메서드 이름을 사용할 수 있습니다.
이러한 메서드 이름은 API 레벨 30 이상의 Android 런타임에서만 지원됩니다. 테스트 코드에서는 메서드 이름에 밑줄을 사용하는 것도 허용됩니다.

```kotlin
class MyTestCase {
    @Test fun `ensure everything works`() { /*...*/ }

    @Test fun ensureEverythingWorks_onAndroid() { /*...*/ }
}
```

### 프로퍼티 이름 {id="property-names"}

상수( `const`로 표시된 프로퍼티, 또는 깊은 불변(deeply immutable) 데이터를 보유하며 커스텀 `get` 함수가 없는 최상위 또는 객체 `val` 프로퍼티)의 이름은 [스크리밍 스네이크 케이스(Screaming snake case)](https://en.wikipedia.org/wiki/Snake_case) 규칙에 따라 대문자와 밑줄로 구분된 이름을 사용해야 합니다.

```kotlin
const val MAX_COUNT = 8
val USER_NAME_FIELD = "UserName"
```

동작이나 가변 데이터를 가진 객체를 보유하는 최상위 또는 객체 프로퍼티의 이름은 카멜 케이스 이름을 사용해야 합니다.

```kotlin
val mutableCollection: MutableSet<String> = HashSet()
```

싱글톤 객체에 대한 참조를 보유하는 프로퍼티의 이름은 `object` 선언과 동일한 네이밍 스타일을 사용할 수 있습니다.

```kotlin
val PersonComparator: Comparator<Person> = /*...*/
```

열거형 상수의 경우 사용 방식에 따라 대문자 밑줄 구분([스크리밍 스네이크 케이스](https://en.wikipedia.org/wiki/Snake_case)) 이름(`enum class Color { RED, GREEN }`) 또는 어퍼 카멜 케이스 이름을 사용할 수 있습니다.
   
### 뒷받침하는 프로퍼티(Backing properties)의 이름 {id="names-for-backing-properties"}

클래스에 동일한 개념을 나타내는 두 개의 프로퍼티가 있지만 하나는 공개 API(`public`, `internal` 또는 `protected`)의 일부이고 다른 하나는 구현 세부 사항인 경우, private 프로퍼티 이름에 밑줄 접두사를 사용하세요.

```kotlin
class C {
    private val _elementList = mutableListOf<Element>()

    val elementList: List<Element>
        get() = _elementList
}
```

### 좋은 이름 선택하기 {id="choose-good-names"}

클래스 이름은 대개 클래스가 무엇_인지_ 설명하는 명사 또는 명사구입니다: `List`, `PersonReader`.

메서드 이름은 대개 메서드가 무엇을 _하는지_ 나타내는 동사 또는 동사구입니다: `close`, `readPersons`.
또한 이름은 메서드가 객체를 변경하는지 아니면 새 객체를 반환하는지 암시해야 합니다. 예를 들어 `sort`는 컬렉션을 제자리에서 정렬(in-place)하는 반면, `sorted`는 정렬된 컬렉션 복사본을 반환합니다.

이름을 통해 엔티티의 목적을 명확히 알 수 있어야 하므로 이름에 무의미한 단어(`Manager`, `Wrapper`)를 사용하는 것은 피하는 것이 가장 좋습니다.

약어를 선언 이름의 일부로 사용할 때는 다음 규칙을 따르세요.

* 2글자 약어의 경우 두 글자 모두 대문자를 사용합니다. 예: `IOStream`.
* 2글자보다 긴 약어의 경우 첫 글자만 대문자로 표기합니다. 예: `XmlFormatter` 또는 `HttpInputStream`.

## 서식 지정 (Formatting) {id="formatting"}

### 들여쓰기 {id="indentation"}

들여쓰기에는 4개의 공백(Space)을 사용하세요. 탭(Tab)은 사용하지 마세요.

중괄호의 경우, 구문이 시작되는 줄의 끝에 여는 중괄호를 두고, 닫는 중괄호는 여는 구문과 가로로 맞춰 별도의 줄에 배치합니다.

```kotlin
if (elements != null) {
    for (element in elements) {
        // ...
    }
}
```

>Kotlin에서는 세미콜론이 선택 사항이므로 줄 바꿈이 중요한 의미를 갖습니다. 언어 설계상 Java 스타일의 중괄호를 가정하므로, 다른 포맷 스타일을 사용하려고 하면 예상치 못한 동작이 발생할 수 있습니다.
>
{style="note"}

### 수평 공백 {id="horizontal-whitespace"}

* 이항 연산자 앞뒤에는 공백을 둡니다(`a + b`). 예외: "범위 지정(range to)" 연산자(`0..i`) 주변에는 공백을 두지 마킵니다.
* 단항 연산자 주변에는 공백을 두지 마세요(`a++`).
* 제어 흐름 키워드(`if`, `when`, `for`, `while`)와 해당하는 여는 소괄호 사이에 공백을 둡니다.
* 기본 생성자 선언, 메서드 선언 또는 메서드 호출에서 여는 소괄호 앞에는 공백을 두지 마세요.

```kotlin
class A(val x: Int)

fun foo(x: Int) { ... }

fun bar() {
    foo(1)
}
```

* `(`, `[` 뒤나 `]`, `)` 앞에는 절대 공백을 두지 마세요.
* `.` 또는 `?.` 주변에는 절대 공백을 두지 마세요: `foo.bar().filter { it > 2 }.joinToString()`, `foo?.bar()`.
* `//` 뒤에는 공백을 둡니다: `// This is a comment`.
* 타입 매개변수를 지정하는 데 사용되는 꺾쇠괄호 주변에는 공백을 두지 마세요: `class Map<K, V> { ... }`.
* `::` 주변에는 공백을 두지 마세요: `Foo::class`, `String::length`.
* 널 허용(Nullable) 타입을 표시하는 데 사용되는 `?` 앞에는 공백을 두지 마세요: `String?`.

일반적인 규칙으로 어떤 종류의 수평 정렬도 피하세요. 식별자 이름을 다른 길이의 이름으로 변경하더라도 선언이나 사용처의 포맷에 영향을 주지 않아야 합니다.

### 콜론 {id="colon"}

다음 시나리오에서는 `:` 앞에 공백을 둡니다.

* 타입과 상위 타입을 구분하는 데 사용될 때.
* 상위 클래스 생성자 또는 동일한 클래스의 다른 생성자로 위임할 때.
* `object` 키워드 뒤.
    
선언과 해당 타입을 구분할 때는 `:` 앞에 공백을 두지 마세요.
 
`:` 뒤에는 항상 공백을 둡니다.

```kotlin
abstract class Foo<out T : Any> : IFoo {
    abstract fun foo(a: Int): T
}

class FooImpl : Foo() {
    constructor(x: String) : this(x) { /*...*/ }

    val x = object : IFoo { /*...*/ } 
}
```

### 클래스 헤더 {id="class-headers"}

기본 생성자 매개변수가 몇 개 없는 클래스는 한 줄로 작성할 수 있습니다.

```kotlin
class Person(id: Int, name: String)
```

헤더가 더 긴 클래스는 각 기본 생성자 매개변수가 들여쓰기된 별도의 줄에 위치하도록 포맷해야 합니다.
또한 닫는 소괄호는 새 줄에 있어야 합니다. 상속을 사용하는 경우 상위 클래스 생성자 호출 또는 구현된 인터페이스 목록은 소괄호와 같은 줄에 위치해야 합니다.

```kotlin
class Person(
    id: Int,
    name: String,
    surname: String
) : Human(id, name) { /*...*/ }
```

인터페이스가 여러 개인 경우 상위 클래스 생성자 호출을 먼저 배치한 다음 각 인터페이스를 서로 다른 줄에 배치해야 합니다.

```kotlin
class Person(
    id: Int,
    name: String,
    surname: String
) : Human(id, name),
    KotlinMaker { /*...*/ }
```

상위 타입 목록이 긴 클래스의 경우 콜론 뒤에 줄 바꿈을 넣고 모든 상위 타입 이름을 가로로 정렬하세요.

```kotlin
class MyFavouriteVeryLongClassHolder :
    MyLongHolder<MyFavouriteVeryLongClass>(),
    SomeOtherInterface,
    AndAnotherOne {

    fun foo() { /*...*/ }
}
```

클래스 헤더가 길 때 클래스 헤더와 본문을 명확히 구분하려면, 클래스 헤더 뒤에 빈 줄을 넣거나(위 예제와 같이) 여는 중괄호를 별도의 줄에 배치하세요.

```kotlin
class MyFavouriteVeryLongClassHolder :
    MyLongHolder<MyFavouriteVeryLongClass>(),
    SomeOtherInterface,
    AndAnotherOne 
{
    fun foo() { /*...*/ }
}
```

생성자 매개변수에는 일반 들여쓰기(공백 4개)를 사용하세요. 이렇게 하면 기본 생성자에 선언된 프로퍼티가 클래스 본문에 선언된 프로퍼티와 동일한 들여쓰기를 갖게 됩니다.

### 수식어 순서 {id="modifiers-order"}

선언에 여러 수식어가 있는 경우 항상 다음 순서로 배치하세요.

```kotlin
public / protected / private / internal
expect / actual
final / open / abstract / sealed / const
external
override
lateinit
tailrec
vararg
suspend
inner
enum / annotation / fun // as a modifier in `fun interface` 
companion
inline / value
infix
operator
data
```

모든 애너테이션은 수식어 앞에 배치하세요.

```kotlin
@Named("Foo")
private val foo: Foo
```

라이브러리를 작성하는 경우가 아니라면 중복되는 수식어(예: `public`)는 생략하세요.

### 애너테이션 {id="annotations"}

애너테이션은 부착 대상이 되는 선언 앞의 별도 줄에 동일한 들여쓰기로 배치합니다.

```kotlin
@Target(AnnotationTarget.PROPERTY)
annotation class JsonExclude
```

인수가 없는 애너테이션은 동일한 줄에 배치할 수 있습니다.

```kotlin
@JsonExclude @JvmField
var x: String
```

인수가 없는 단일 애너테이션은 해당 선언과 동일한 줄에 배치할 수 있습니다.

```kotlin
@Test fun foo() { /*...*/ }
```

### 파일 애너테이션 {id="file-annotations"}

파일 애너테이션은 파일 주석(있는 경우) 뒤, `package` 문 앞에 배치하며, `package`와 빈 줄로 구분합니다(패키지가 아닌 파일 자체를 대상으로 한다는 점을 강조하기 위함).

```kotlin
/** License, copyright and whatever */
@file:JvmName("FooBar")

package foo.bar
```

### 함수 {id="functions"}

함수 시그니처가 한 줄에 들어가지 않는 경우 다음 구문을 사용하세요.

```kotlin
fun longMethodName(
    argument: ArgumentType = defaultValue,
    argument2: AnotherArgumentType,
): ReturnType {
    // body
}
```

함수 매개변수에는 일반 들여쓰기(공백 4개)를 사용하세요. 생성자 매개변수와의 일관성을 유지하는 데 도움이 됩니다.

본문이 단일 표현식으로 구성된 함수의 경우 표현식 본문(expression body)을 사용하는 것이 좋습니다.

```kotlin
fun foo(): Int {     // bad
    return 1 
}

fun foo() = 1        // good
```

### 표현식 본문 {id="expression-bodies"}

함수가 표현식 본문을 가지며 첫 줄이 선언과 같은 줄에 맞지 않는 경우, 첫 줄에 `=` 기호를 두고 표현식 본문을 공백 4개로 들여씁니다.

```kotlin
fun f(x: String, y: String, z: String) =
    veryLongFunctionCallWithManyWords(andLongParametersToo(), x, y, z)
```

### 프로퍼티 {id="properties"}

매우 단순한 읽기 전용 프로퍼티의 경우 한 줄 포맷을 고려하세요.

```kotlin
val isEmpty: Boolean get() = size == 0
```

더 복잡한 프로퍼티의 경우 항상 `get` 및 `set` 키워드를 별도의 줄에 두세요.

```kotlin
val foo: String
    get() { /*...*/ }
```

초기화 구문이 있는 프로퍼티의 경우, 초기화 구문이 길다면 `=` 기호 뒤에 줄 바꿈을 추가하고 초기화 구문을 공백 4개로 들여씁니다.

```kotlin
private val defaultCharset: Charset? =
    EncodingRegistry.getInstance().getDefaultCharsetForPropertiesFiles(file)
```

### 제어 흐름 문 {id="control-flow-statements"}

`if` 또는 `when` 문의 조건이 여러 줄인 경우 항상 문장 본문 주위에 중괄호를 사용하세요.
조건의 각 후속 줄은 문장 시작을 기준으로 공백 4개만큼 들여씁니다.
조건의 닫는 소괄호는 여는 중괄호와 함께 별도의 줄에 배치합니다.

```kotlin
if (!component.isSyncing &&
    !hasAnyKotlinRuntimeInScope(module)
) {
    return createKotlinNotConfiguredPanel(module)
}
```

이렇게 하면 조건과 문장 본문을 정렬하는 데 도움이 됩니다.

`else`, `catch`, `finally` 키워드 및 `do-while` 루프의 `while` 키워드는 이전 중괄호와 동일한 줄에 배치하세요.

```kotlin
if (condition) {
    // body
} else {
    // else part
}

try {
    // body
} finally {
    // cleanup
}
```

`when` 문에서 브랜치가 한 줄보다 긴 경우 인접한 case 블록과 빈 줄로 구분하는 것을 고려하세요.

```kotlin
private fun parsePropertyValue(propName: String, token: Token) {
    when (token) {
        is Token.ValueToken ->
            callback.visitValue(propName, token.value)

        Token.LBRACE -> { // ...
        }
    }
}
```

짧은 브랜치는 중괄호 없이 조건과 동일한 줄에 배치하세요.

```kotlin
when (foo) {
    true -> bar() // good
    false -> { baz() } // bad
}
```

### 메서드 호출 {id="method-calls"}

인수 목록이 긴 경우 여는 소괄호 뒤에 줄 바꿈을 넣습니다. 인수를 공백 4개로 들여씁니다.
밀접하게 관련된 여러 인수는 동일한 줄에 함께 묶습니다.

```kotlin
drawSquare(
    x = 10, y = 10,
    width = 100, height = 100,
    fill = true
)
```

인수 이름과 값을 구분하는 `=` 기호 주변에는 공백을 둡니다.

### 체이닝 호출 줄 바꿈 {id="wrap-chained-calls"}

체이닝 호출을 줄 바꿈할 때는 `.` 문자 또는 `?.` 연산자를 다음 줄에 단일 들여쓰기로 배치합니다.

```kotlin
val anchor = owner
    ?.firstChild!!
    .siblings(forward = true)
    .dropWhile { it is PsiComment || it is PsiWhiteSpace }
```

체인의 첫 번째 호출 앞에는 일반적으로 줄 바꿈이 들어가야 하지만, 코드가 그렇게 하는 편이 더 자연스럽다면 생략해도 괜찮습니다.

### 람다 {id="lambdas"}

람다 표현식에서는 중괄호 주변뿐만 아니라 매개변수와 본문을 구분하는 화살표 주변에도 공백을 사용해야 합니다. 호출이 단일 람다를 사용하는 경우 가능한 한 소괄호 밖으로 전달하세요.

```kotlin
list.filter { it > 10 }
```

람다에 레이블을 할당할 때는 레이블과 여는 중괄호 사이에 공백을 두지 마세요.

```kotlin
fun foo() {
    ints.forEach lit@{
        // ...
    }
}
```

여러 줄 람다에서 매개변수 이름을 선언할 때는 첫 번째 줄에 이름을 배치하고 그 뒤에 화살표와 줄 바꿈을 둡니다.

```kotlin
appendCommaSeparated(properties) { prop ->
    val propertyValue = prop.get(obj)  // ...
}
```

매개변수 목록이 너무 길어 한 줄에 맞지 않는 경우 화살표를 별도의 줄에 배치하세요.

```kotlin
foo {
    context: Context,
    environment: Env
    ->
    context.configureEnv(environment)
}
```

### 후행 쉼표(Trailing commas) {id="trailing-commas"}

후행 쉼표는 일련의 요소 중 마지막 항목 뒤에 붙는 쉼표 기호입니다.

```kotlin
class Person(
    val firstName: String,
    val lastName: String,
    val age: Int, // trailing comma
)
```

후행 쉼표를 사용하면 몇 가지 장점이 있습니다.

* 버전 제어 diff가 더 깔끔해집니다. 모든 관심이 변경된 값에만 집중되기 때문입니다.
* 요소를 추가하고 순서를 변경하기가 쉽습니다. 요소를 조작할 때 쉼표를 추가하거나 삭제할 필요가 없습니다.
* 예를 들어 객체 초기화 구문과 같은 코드 생성을 단순화합니다. 마지막 요소에도 쉼표가 들어갈 수 있기 때문입니다.

후행 쉼표는 전적으로 선택 사항이며, 없어도 코드는 정상 작동합니다. Kotlin 스타일 가이드는 선언부에서 후행 쉼표 사용을 권장하며, 호출부에서는 개발자의 재량에 맡깁니다.

IntelliJ IDEA 포맷터에서 후행 쉼표를 활성화하려면 **Settings/Preferences | Editor | Code Style | Kotlin**으로 이동하여 **Other** 탭을 열고 **Use trailing comma** 옵션을 선택하세요.

#### 열거형(Enumerations) {initial-collapse-state="collapsed" collapsible="true" id="enumerations"}

```kotlin
enum class Direction {
    NORTH,
    SOUTH,
    WEST,
    EAST, // trailing comma
}
```

#### 값 인수(Value arguments) {initial-collapse-state="collapsed" collapsible="true" id="value-arguments"}

```kotlin
fun shift(x: Int, y: Int) { /*...*/ }
shift(
    25,
    20, // trailing comma
)
val colors = listOf(
    "red",
    "green",
    "blue", // trailing comma
)
```

#### 클래스 프로퍼티 및 매개변수 {initial-collapse-state="collapsed" collapsible="true" id="class-properties-and-parameters"}

```kotlin
class Customer(
    val name: String,
    val lastName: String, // trailing comma
)
class Customer(
    val name: String,
    lastName: String, // trailing comma
)
```

#### 함수 값 매개변수 {initial-collapse-state="collapsed" collapsible="true" id="function-value-parameters"}

```kotlin
fun powerOf(
    number: Int, 
    exponent: Int, // trailing comma
) { /*...*/ }
constructor(
    x: Comparable<Number>,
    y: Iterable<Number>, // trailing comma
) {}
fun print(
    vararg quantity: Int,
    description: String, // trailing comma
) {}
```

#### 선택적 타입이 있는 매개변수(세터 포함) {initial-collapse-state="collapsed" collapsible="true" id="parameters-with-optional-type-including-setters"}

```kotlin
val sum: (Int, Int, Int) -> Int = fun(
    x,
    y,
    z, // trailing comma
): Int {
    return x + y + x
}
println(sum(8, 8, 8))
```

#### 인덱싱 접미사(Indexing suffix) {initial-collapse-state="collapsed" collapsible="true" id="indexing-suffix"}

```kotlin
class Surface {
    operator fun get(x: Int, y: Int) = 2 * x + 4 * y - 10
}
fun getZValue(mySurface: Surface, xValue: Int, yValue: Int) =
    mySurface[
        xValue,
        yValue, // trailing comma
    ]
```

#### 람다의 매개변수 {initial-collapse-state="collapsed" collapsible="true" id="parameters-in-lambdas"}

```kotlin
fun main() {
    val x = {
            x: Comparable<Number>,
            y: Iterable<Number>, // trailing comma
        ->
        println("1")
    }
    println(x)
}
```

#### when 엔트리 {initial-collapse-state="collapsed" collapsible="true" id="when-entry"}

```kotlin
fun isReferenceApplicable(myReference: KClass<*>) = when (myReference) {
    Comparable::class,
    Iterable::class,
    String::class, // trailing comma
        -> true
    else -> false
}
```

#### 컬렉션 리터럴(애너테이션 내) {initial-collapse-state="collapsed" collapsible="true" id="collection-literals-in-annotations"}

```kotlin
annotation class ApplicableFor(val services: Array<String>)
@ApplicableFor([
    "serializer",
    "balancer",
    "database",
    "inMemoryCache", // trailing comma
])
fun run() {}
```

#### 타입 인수 {initial-collapse-state="collapsed" collapsible="true" id="type-arguments"}

```kotlin
fun <T1, T2> foo() {}
fun main() {
    foo<
            Comparable<Number>,
            Iterable<Number>, // trailing comma
            >()
}
```

#### 타입 매개변수 {initial-collapse-state="collapsed" collapsible="true" id="type-parameters"}

```kotlin
class MyMap<
        MyKey,
        MyValue, // trailing comma
        > {}
```

#### 구조 분해 선언(Destructuring declarations) {initial-collapse-state="collapsed" collapsible="true" id="destructuring-declarations"}

```kotlin
data class Car(val manufacturer: String, val model: String, val year: Int)
val myCar = Car("Tesla", "Y", 2019)
val (
    manufacturer,
    model,
    year, // trailing comma
) = myCar
val cars = listOf<Car>()
fun printMeanValue() {
    var meanValue: Int = 0
    for ((
        _,
        _,
        year, // trailing comma
    ) in cars) {
        meanValue += year
    }
    println(meanValue/cars.size)
}
printMeanValue()
```

## 문서 주석 {id="documentation-comments"}

길이가 긴 문서 주석의 경우 여는 `/**`를 별도의 줄에 배치하고 각 후속 줄을 별표(`*`)로 시작합니다.

```kotlin
/**
 * This is a documentation comment
 * on multiple lines.
 */
```

짧은 주석은 한 줄에 배치할 수 있습니다.

```kotlin
/** This is a short documentation comment. */
```

일반적으로 `@param` 및 `@return` 태그의 사용은 피하세요. 대신 매개변수와 반환 값에 대한 설명을 문서 주석에 직접 포함하고, 매개변수가 언급되는 곳마다 링크를 추가하세요. 본문의 흐름에 맞지 않는 긴 설명이 필요한 경우에만 `@param` 및 `@return`을 사용하세요.

```kotlin
// 이렇게 하지 마세요:

/**
 * Returns the absolute value of the given number.
 * @param number The number to return the absolute value for.
 * @return The absolute value.
 */
fun abs(number: Int): Int { /*...*/ }

// 대신 이렇게 하세요:

/**
 * Returns the absolute value of the given [number].
 */
fun abs(number: Int): Int { /*...*/ }
```

## 중복 구문 피하기 {id="avoid-redundant-constructs"}

일반적으로 Kotlin의 특정 구문 구조가 선택 사항이고 IDE에서 중복으로 강조 표시되는 경우 코드에서 이를 생략해야 합니다. 단지 "명확성을 위해" 불필요한 구문 요소를 코드에 남겨두지 마세요.

### Unit 반환 타입 {id="unit-return-type"}

함수가 Unit을 반환하는 경우 반환 타입을 생략해야 합니다.

```kotlin
fun foo() { // ": Unit" is omitted here

}
```

### 세미콜론 {id="semicolons"}

가능한 한 세미콜론을 생략하세요.

### 문자열 템플릿 {id="string-templates"}

문자열 템플릿에 단순 변수를 삽입할 때는 중괄호를 사용하지 마세요. 중괄호는 더 긴 표현식에만 사용하세요.

```kotlin
println("$name has ${children.size} children")
```

달러 기호 문자 `$`를 문자열 리터럴로 취급하려면 [멀티 달러 문자열 보간법(multi-dollar string interpolation)](strings.md#multi-dollar-string-interpolation)을 사용하세요.

```kotlin
val KClass<*>.jsonSchema : String
    get() = $$"""
        {
            "$schema": "https://json-schema.org/draft/2020-12/schema",
            "$id": "https://example.com/product.schema.json",
            "$dynamicAnchor": "meta",
            "title": "$${simpleName ?: qualifiedName ?: "unknown"}",
            "type": "object"
        }
        """
```

## 언어 기능의 관용적 사용 {id="idiomatic-use-of-language-features"}

### 불변성 (Immutability) {id="immutability"}

가변(mutable) 데이터보다는 불변(immutable) 데이터를 사용하는 것이 좋습니다. 초기화 후 수정되지 않는 지역 변수와 프로퍼티는 항상 `var` 대신 `val`로 선언하세요.

수정되지 않는 컬렉션을 선언할 때는 항상 불변 컬렉션 인터페이스(`Collection`, `List`, `Set`, `Map`)를 사용하세요. 팩토리 함수를 사용하여 컬렉션 인스턴스를 생성할 때는 가능하면 항상 불변 컬렉션 타입을 반환하는 함수를 사용하세요.

```kotlin
// 나쁨: 수정되지 않을 값에 가변 컬렉션 타입 사용
fun validateValue(actualValue: String, allowedValues: HashSet<String>) { ... }

// 좋음: 대신 불변 컬렉션 타입 사용
fun validateValue(actualValue: String, allowedValues: Set<String>) { ... }

// 나쁨: arrayListOf()는 가변 컬렉션 타입인 ArrayList<T>를 반환함
val allowedValues = arrayListOf("a", "b", "c")

// 좋음: listOf()는 List<T>를 반환함
val allowedValues = listOf("a", "b", "c")
```

### 기본 매개변수 값 {id="default-parameter-values"}

오버로드된 함수를 선언하는 것보다 기본 매개변수 값을 가진 함수를 선언하는 것이 좋습니다.

```kotlin
// 나쁨
fun foo() = foo("a")
fun foo(a: String) { /*...*/ }

// 좋음
fun foo(a: String = "a") { /*...*/ }
```

### 타입 별칭 (Type aliases) {id="type-aliases"}

코드베이스에서 여러 번 사용되는 함수형 타입이나 타입 매개변수가 있는 타입이 있다면, 이를 위한 타입 별칭을 정의하는 것이 좋습니다.

```kotlin
typealias MouseClickHandler = (Any, MouseEvent) -> Unit
typealias PersonIndex = Map<String, Person>
```
이름 충돌을 피하기 위해 private 또는 internal 타입 별칭을 사용하는 경우에는 [패키지 및 임포트](packages.md)에서 언급된 `import ... as ...`를 사용하는 편이 좋습니다.

### 람다 매개변수 {id="lambda-parameters"}

짧고 중첩되지 않은 람다에서는 매개변수를 명시적으로 선언하는 대신 `it` 규칙을 사용하는 것이 좋습니다. 매개변수가 있는 중첩 람다에서는 항상 매개변수를 명시적으로 선언하세요.

### 람다에서의 반환 {id="returns-in-a-lambda"}

람다에서 레이블이 지정된 반환(labeled return)을 여러 개 사용하는 것을 피하세요. 단일 종료 지점을 갖도록 람다를 재구성하는 것을 고려해 보세요.
그것이 불가능하거나 명확하지 않은 경우 람다를 익명 함수로 변환하는 것을 고려하세요.

람다의 마지막 문에는 레이블이 지정된 반환을 사용하지 마세요.

### 명명된 인수 (Named arguments) {id="named-arguments"}

문맥상 모든 매개변수의 의미가 완전히 명확하지 않은 한, 메서드가 동일한 원시 타입의 여러 매개변수를 사용하거나 `Boolean` 타입의 매개변수를 사용할 때는 명명된 인수 구문을 사용하세요.

```kotlin
drawSquare(x = 10, y = 10, width = 100, height = 100, fill = true)
```

### 조건문 {id="conditional-statements"}

`try`, `if`, `when`의 표현식 형태를 사용하는 것이 좋습니다.

```kotlin
return if (x) foo() else bar()
```

```kotlin
return when(x) {
    0 -> "zero"
    else -> "nonzero"
}
```

위의 방식이 다음보다 좋습니다.

```kotlin
if (x)
    return foo()
else
    return bar()
```

```kotlin
when(x) {
    0 -> return "zero"
    else -> return "nonzero"
}
```

### if 대 when {id="if-versus-when"}

이항 조건에는 `when` 대신 `if`를 사용하는 것이 좋습니다.
예를 들어 `when`을 사용하는 다음 구문 대신:

```kotlin
when (x) {
    null -> // ...
    else -> // ...
}
```

`if`를 사용하는 다음 구문을 사용하세요.

```kotlin
if (x == null) ... else ...
```

선택지가 3개 이상인 경우에는 `when`을 사용하는 것이 좋습니다.

### when 표현식의 가드 조건 (Guard conditions) {id="guard-conditions-in-when-expression"}

[가드 조건](control-flow.md#guard-conditions-in-when-expressions)이 있는 `when` 표현식 또는 문에서 여러 부울 표현식을 결합할 때는 괄호를 사용하세요.

```kotlin
when (status) {
    is Status.Ok if (status.info.isEmpty() || status.info.id == null) -> "no information"
}
```

다음과 같이 작성하지 마세요.

```kotlin
when (status) {
    is Status.Ok if status.info.isEmpty() || status.info.id == null -> "no information"
}
```

### 조건문에서의 널 허용 Boolean 값 {id="nullable-boolean-values-in-conditions"}

조건문에서 널 허용 `Boolean`을 사용해야 하는 경우 `if (value == true)` 또는 `if (value == false)` 검사를 사용하세요.

### 루프 {id="loops"}

루프보다는 고차 함수(`filter`, `map` 등)를 사용하는 것이 좋습니다. 예외: `forEach` (`forEach`의 수신 객체가 널 허용이거나 `forEach`가 더 긴 호출 체인의 일부로 사용되지 않는 한, 일반 `for` 루프를 사용하는 것이 좋습니다).

여러 고차 함수를 사용하는 복잡한 표현식과 루프 중에서 선택할 때는 각 경우에 수행되는 작업의 비용을 이해하고 성능 고려 사항을 염두에 두세요.

### 범위(Range) 루프 {id="loops-on-ranges"}

상한이 제외되는 범위(exclusive upper bound)로 루프를 돌 때는 `..<` 연산자를 사용하세요.

```kotlin
for (i in 0..n - 1) { /*...*/ }  // bad
for (i in 0..<n) { /*...*/ }  // good
```

### 문자열 {id="strings"}

문자열 연결(concatenation)보다는 문자열 템플릿을 사용하는 것이 좋습니다.

일반 문자열 리터럴에 `\n` 이스케이프 시퀀스를 포함하는 것보다 여러 줄 문자열을 사용하는 것이 좋습니다.

여러 줄 문자열에서 들여쓰기를 유지하려면, 결과 문자열에 내부 들여쓰기가 필요하지 않은 경우 `trimIndent`를 사용하고, 내부 들여쓰기가 필요한 경우 `trimMargin`을 사용하세요.

```kotlin
fun main() {
//sampleStart
    println("""
     Not
     trimmed
     text
     """
    )

    println("""
     Trimmed
     text
     """.trimIndent()
    )

    println()

    val a = """Trimmed to margin text:
            |if(a > 1) {
            |    return a
            |}""".trimMargin()

   println(a)
//sampleEnd
}
```
{kotlin-runnable="true"}

[Java와 Kotlin의 여러 줄 문자열 차이점](java-to-kotlin-idioms-strings.md#use-multiline-strings)에 대해 알아보세요.

### 함수 vs 프로퍼티 {id="functions-vs-properties"}

일부 시나리오에서는 인수가 없는 함수가 읽기 전용 프로퍼티와 상호 대체될 수 있습니다.
의미상 유사하지만 둘 중 어느 것을 선호해야 하는지에 대한 몇 가지 스타일 규칙이 있습니다.

기본 알고리즘이 다음과 같은 경우 함수보다 프로퍼티를 사용하는 것이 좋습니다.

* 예외를 던지지 않는다.
* 계산 비용이 저렴하다(또는 첫 실행 시 캐시된다).
* 객체 상태가 변경되지 않았다면 호출 간에 동일한 결과를 반환한다.

### 확장 함수 {id="extension-functions"}

확장 함수를 아낌없이 사용하세요. 주로 특정 객체에 대해 작동하는 함수가 있을 때마다 해당 객체를 수신 객체로 받는 확장 함수로 만드는 것을 고려해 보세요. API 오염을 최소화하려면 확장 함수의 가시성을 적절하게 제한하세요. 필요에 따라 지역 확장 함수, 멤버 확장 함수 또는 private 가시성을 가진 최상위 확장 함수를 사용하세요.

### 중위 함수 (Infix functions) {id="infix-functions"}

유사한 역할을 하는 두 객체에 대해 작동하는 경우에만 함수를 `infix`로 선언하세요. 좋은 예: `and`, `to`, `zip`.
나쁜 예: `add`.

수신 객체를 변경하는 메서드는 `infix`로 선언하지 마세요.

### 팩토리 함수 {id="factory-functions"}

클래스에 대한 팩토리 함수를 선언할 때 클래스 자체와 동일한 이름을 부여하는 것은 피하세요. 팩토리 함수의 동작이 특별한 이유를 명확히 알 수 있는 고유한 이름을 사용하는 것이 좋습니다. 특별한 의미가 전혀 없는 경우에만 클래스와 동일한 이름을 사용할 수 있습니다.

```kotlin
class Point(val x: Double, val y: Double) {
    companion object {
        fun fromPolar(angle: Double, radius: Double) = Point(...)
    }
}
```

서로 다른 상위 클래스 생성자를 호출하지 않고 기본값을 가진 매개변수를 포함하는 단일 생성자로 줄일 수 없는 여러 오버로드된 생성자가 있는 객체의 경우, 오버로드된 생성자를 팩토리 함수로 대체하는 것이 좋습니다.

### 플랫폼 타입 {id="platform-types"}

플랫폼 타입의 표현식을 반환하는 public 함수/메서드는 해당 Kotlin 타입을 명시적으로 선언해야 합니다.

```kotlin
fun apiCall(): String = MyJavaApi.getProperty("name")
```

플랫폼 타입의 표현식으로 초기화된 모든 프로퍼티(패키지 수준 또는 클래스 수준)는 해당 Kotlin 타입을 명시적으로 선언해야 합니다.

```kotlin
class Person {
    val name: String = MyJavaApi.getProperty("name")
}
```

플랫폼 타입의 표현식으로 초기화된 지역 값은 타입 선언을 가질 수도 있고 가지지 않을 수도 있습니다.

```kotlin
fun main() {
    val name = MyJavaApi.getProperty("name")
    println(name)
}
```

### 영역 함수(Scope functions) apply/with/run/also/let {id="scope-functions-apply-with-run-also-let"}

Kotlin은 주어진 객체의 컨텍스트 내에서 코드 블록을 실행할 수 있는 일련의 함수를 제공합니다: `let`, `run`, `with`, `apply`, `also`.
사용 상황에 맞는 적절한 영역 함수를 선택하는 방법에 대한 가이드는 [영역 함수](scope-functions.md)를 참조하세요.

## 라이브러리를 위한 코딩 규칙 {id="coding-conventions-for-libraries"}

라이브러리를 작성할 때는 API 안정성을 보장하기 위해 추가적인 규칙 세트를 따르는 것이 좋습니다.

 * 실수로 선언이 공개 API로 노출되는 것을 방지하기 위해 항상 멤버 가시성을 명시적으로 지정하세요.
 * 구현이 변경될 때 반환 타입이 실수로 변경되는 것을 방지하기 위해 항상 함수 반환 타입과 프로퍼티 타입을 명시적으로 지정하세요.
 * 새로운 문서가 필요하지 않은 오버라이드를 제외하고는 모든 public 멤버에 [KDoc](kotlin-doc.md) 주석을 제공하세요(라이브러리 문서 생성을 지원하기 위함).

라이브러리용 API를 작성할 때 고려해야 할 모범 사례와 아이디어에 대한 자세한 내용은 [라이브러리 작성자 가이드라인](api-guidelines-introduction.md)에서 확인하세요.