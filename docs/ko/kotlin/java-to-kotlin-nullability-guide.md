[//]: # (title: Java 및 Kotlin의 널 가능성(Nullability))

<web-summary>Java의 널 가능 구조를 Kotlin으로 마이그레이션하는 방법을 알아봅니다. 이 가이드에서는 Kotlin의 널 가능 타입 지원, 
Java의 널 가능성 어노테이션을 Kotlin에서 처리하는 방식 등을 다룹니다.</web-summary>

_널 가능성(Nullability)_은 변수가 `null` 값을 가질 수 있는 능력을 말합니다.
변수에 `null`이 들어 있을 때, 이 변수를 역참조(dereference)하려고 시도하면 `NullPointerException`이 발생합니다.
널 포인터 예외(null pointer exception)가 발생할 가능성을 최소화하기 위해 코드를 작성하는 방법에는 여러 가지가 있습니다.

이 가이드에서는 널이 될 가능성이 있는 변수를 처리하는 Java와 Kotlin의 접근 방식 차이점을 다룹니다.
이 내용은 Java에서 Kotlin으로 마이그레이션하고 관용적인 Kotlin 스타일로 코드를 작성하는 데 도움이 될 것입니다.

> [준비된 스킬](https://github.com/Kotlin/kotlin-agent-skills/blob/main/skills/kotlin-tooling-java-to-kotlin/SKILL.md)을 사용하여 원하는 AI 에이전트에 Java 소스 파일 변환을 맡길 수도 있습니다.
> 단, AI 처리 결과가 완전히 예측 가능하지는 않다는 점을 염두에 두세요.
>
{style="tip"}

이 가이드의 첫 번째 부분에서는 가장 중요한 차이점인 Kotlin의 널 가능 타입(nullable types) 지원과
Kotlin이 [Java 코드의 타입](#platform-types)을 처리하는 방식을 다룹니다. [함수 호출 결과 확인](#checking-the-result-of-a-function-call)부터 시작되는 두 번째 부분에서는
몇 가지 구체적인 사례를 살펴보며 특정 차이점들을 설명합니다.

[Kotlin의 널 안전성에 대해 자세히 알아보기](null-safety.md).

## 널 가능 타입 지원 {id="support-for-nullable-types"}

Kotlin과 Java의 타입 시스템 간에 가장 중요한 차이점은 Kotlin이 [널 가능 타입(nullable types)](null-safety.md)을 명시적으로 지원한다는 점입니다.
이는 어떤 변수가 `null` 값을 가질 수 있는지를 나타내는 방법입니다.
변수가 `null`이 될 수 있다면, `NullPointerException`을 유발할 수 있으므로 해당 변수에서 메서드를 호출하는 것은 안전하지 않습니다.
Kotlin은 컴파일 시점에 이러한 호출을 금지하여 발생할 수 있는 수많은 예외를 사전에 방지합니다.
런타임에는 널 가능 타입의 객체와 널 불가능(non-nullable) 타입의 객체가 동일하게 처리됩니다.
널 가능 타입은 널 불가능 타입의 래퍼(wrapper)가 아닙니다. 모든 검사는 컴파일 시점에 수행됩니다.
즉, Kotlin에서 널 가능 타입을 다룰 때 런타임 오버헤드가 거의 없습니다.

> [내장(intrinsic)](https://en.wikipedia.org/wiki/Intrinsic_function) 검사가 생성되기는 하지만,
그 오버헤드가 극히 미미하기 때문에 "거의" 없다고 표현합니다.
>
{style="note"}

Java에서는 널 검사를 작성하지 않으면 메서드에서 `NullPointerException`이 발생할 수 있습니다.

```java
// Java
int stringLength(String a) {
    return a.length();
}

void main() {
    stringLength(null); // `NullPointerException` 발생
}
```
{id="get-length-of-null-java"}

이 호출은 다음과 같은 출력을 생성합니다:

```java
java.lang.NullPointerException: Cannot invoke "String.length()" because "a" is null
    at test.java.Nullability.stringLength(Nullability.java:8)
    at test.java.Nullability.main(Nullability.java:12)
    at java.base/java.util.ArrayList.forEach(ArrayList.java:1511)
    at java.base/java.util.ArrayList.forEach(ArrayList.java:1511)
```

Kotlin에서는 명시적으로 널 가능하다고 표시하지 않는 한 모든 일반 타입이 기본적으로 널 불가능합니다.
`a`가 `null`이 아닐 것으로 예상한다면 다음과 같이 `stringLength()` 함수를 선언합니다.

```kotlin
// Kotlin
fun stringLength(a: String) = a.length
```
{id="get-length-kotlin"}

매개변수 `a`는 `String` 타입을 가지며, 이는 Kotlin에서 항상 `String` 인스턴스를 포함해야 하고 `null`을 포함할 수 없음을 의미합니다.
Kotlin의 널 가능 타입은 물음표 `?`로 표시됩니다(예: `String?`).
컴파일러가 `stringLength()`의 모든 인수가 `null`이 아니어야 한다는 규칙을 강제하기 때문에, `a`가 `String`인 경우 런타임에 `NullPointerException`이 발생하는 상황은 불가능합니다.

`stringLength(a: String)` 함수에 `null` 값을 전달하려고 시도하면 컴파일 타임 오류 "Null can not be a value of a non-null type String"이 발생합니다.

![널 불가능 함수에 null을 전달할 때 발생하는 오류](passing-null-to-function.png){width=700}

`null`을 포함한 모든 인수를 사용하여 이 함수를 호출할 수 있게 하려면, 인수 타입 뒤에 물음표를 붙여 `String?`로 지정하고 함수 본문 내에서 인수의 값이 `null`이 아닌지 확인하는 검사를 수행합니다.

```kotlin
// Kotlin
fun stringLength(a: String?): Int = if (a != null) a.length else 0
```
{id="get-length-of-null-kotlin"}

검사가 성공적으로 통과되면, 컴파일러는 검사를 수행한 스코프 내에서 해당 변수를 널 불가능 타입인 `String`인 것처럼 취급합니다.

이 검사를 수행하지 않으면 코드가 컴파일되지 않고 다음 메시지가 표시됩니다:
"Only [safe (?.)](null-safety.md#safe-call-operator) or [non-nullable asserted (!!.) calls](null-safety.md#not-null-assertion-operator) are allowed
on a [nullable receiver](extensions.md#nullable-receivers) of type String?".

널 검사와 메서드 호출을 단일 연산으로 결합할 수 있는 [안전한 호출 연산자 ?. (If-not-null 축약 표현)](idioms.md#if-not-null-shorthand)를 사용하여 더 짧게 작성할 수도 있습니다.

```kotlin
// Kotlin
fun stringLength(a: String?): Int = a?.length ?: 0
```
{id="get-length-of-null-shorter-kotlin"}

## 플랫폼 타입 {id="platform-types"}

Java에서는 변수가 `null`이 될 수 있는지 여부를 나타내는 어노테이션을 사용할 수 있습니다.
이러한 어노테이션은 표준 라이브러리의 일부는 아니지만 별도로 추가할 수 있습니다.
예를 들어 JetBrains의 어노테이션인 `@Nullable` 및 `@NotNull`(`org.jetbrains.annotations` 패키지),
[JSpecify](https://jspecify.dev/)의 어노테이션(`org.jspecify.annotations`), 또는 Eclipse의 어노테이션(`org.eclipse.jdt.annotation`)을 사용할 수 있습니다.
Kotlin은 [Kotlin 코드에서 Java 코드를 호출할 때](java-interop.md#nullability-annotations) 이러한 어노테이션을 인식할 수 있으며
어노테이션에 따라 타입을 처리합니다.

Java 코드에 이러한 어노테이션이 없는 경우, Kotlin은 Java 타입을 _플랫폼 타입(platform types)_으로 처리합니다.
하지만 Kotlin에는 이러한 타입에 대한 널 가능성 정보가 없으므로 컴파일러는 해당 타입에 대한 모든 연산을 허용합니다.
따라서 널 검사를 수행할지 여부는 사용자가 직접 결정해야 합니다. 그 이유는 다음과 같습니다:

* Java와 마찬가지로 `null`에 대해 연산을 수행하려고 하면 `NullPointerException`이 발생합니다.
* 컴파일러는 널 불가능 타입의 값에 널 안전 연산을 수행할 때 일반적으로 표시하는 불필요한 널 검사 경고를 표시하지 않습니다.

[널 안전성 및 플랫폼 타입과 관련된 Java-Kotlin 상호 운용](java-interop.md#null-safety-and-platform-types)에 대해 자세히 알아보세요.

## 명확한 널 불가능 타입 지원 {id="support-for-definitely-non-nullable-types"}

Kotlin에서 Java 메서드의 `@NotNull` 인수를 가진 메서드를 오버라이드하려면 Kotlin의 명확한 널 불가능 타입(definitely non-nullable types)이 필요합니다.

예를 들어 Java의 다음 `load()` 메서드를 살펴보겠습니다:

```java
import org.jetbrains.annotations.*;

public interface Game<T> {
  public T save(T x) {}
  @NotNull
  public T load(@NotNull T x) {}
}
```

Kotlin에서 `load()` 메서드를 성공적으로 오버라이드하려면 `T1`이 명확한 널 불가능(`T1 & Any`)으로 선언되어야 합니다:

```kotlin
interface ArcadeGame<T1> : Game<T1> {
  override fun save(x: T1): T1
  // T1은 명확히 널 불가능(definitely non-nullable) 타입입니다.
  override fun load(x: T1 & Any): T1 & Any
}
```

[명확한 널 불가능(definitely non-nullable)](generics.md#definitely-non-nullable-types) 제네릭 타입에 대해 자세히 알아보세요.

## 함수 호출 결과 확인 {id="checking-the-result-of-a-function-call"}

`null` 검사가 필요한 가장 흔한 상황 중 하나는 함수 호출에서 결과를 얻을 때입니다.

다음 예제에는 `Order`와 `Customer`라는 두 개의 클래스가 있습니다. `Order`는 `Customer`의 인스턴스에 대한 참조를 가집니다.
`findOrder()` 함수는 `Order` 클래스의 인스턴스를 반환하거나, 주문을 찾을 수 없는 경우 `null`을 반환합니다.
목표는 조회된 주문의 고객(customer) 인스턴스를 처리하는 것입니다.

다음은 Java로 작성된 클래스입니다:

```java
//Java
record Order (Customer customer) {}

record Customer (String name) {}
```

Java에서는 함수를 호출한 다음, 결과에 대해 if-not-null 검사를 수행하여 필요한 프로퍼티의 역참조를 진행합니다:

```java
// Java
Order order = findOrder();

if (order != null) {
    processCustomer(order.getCustomer());
}
```
{id="process-customer-if-not-null-java"}

위의 Java 코드를 Kotlin 코드로 직접 변환하면 다음과 같습니다:

```kotlin
// Kotlin
data class Order(val customer: Customer)

data class Customer(val name: String)

val order = findOrder()

// 직접 변환
if (order != null){
    processCustomer(order.customer)
}
```
{id="process-customer-if-not-null-kotlin"}

[안전한 호출 연산자 `?.` (If-not-null 축약 표현)](idioms.md#if-not-null-shorthand)를 표준 라이브러리의 [스코프 함수(scope functions)](scope-functions.md)와 결합하여 사용하세요.
보통 이를 위해 `let` 함수가 사용됩니다:

```kotlin
// Kotlin
val order = findOrder()

order?.let {
    processCustomer(it.customer)
}
```
{id="process-customer-with-let-kotlin"}

다음은 동일한 동작을 더 간결하게 작성한 버전입니다:

```kotlin
// Kotlin
findOrder()?.customer?.let(::processCustomer)
```
{id="process-customer-with-let-short-kotlin"}

## null 대신 기본값 사용 {id="default-values-instead-of-null"}

`null` 검사는 널 검사에 걸렸을 때 [기본값을 설정하는 것](functions.md#parameters-with-default-values)과 함께 사용되는 경우가 많습니다.

널 검사가 포함된 Java 코드:

```java
// Java
Order order = findOrder();
if (order == null) {
    order = new Order(new Customer("Antonio"))
}
```
{id="default-value-instead-of-null-java"}

Kotlin에서 동일한 내용을 표현하려면 [엘비스 연산자 (If-not-null-else 축약 표현)](null-safety.md#elvis-operator)를 사용합니다:

```kotlin
// Kotlin
val order = findOrder() ?: Order(Customer("Antonio"))
```
{id="default-value-instead-of-null-kotlin"}

## 값 또는 null을 반환하는 함수 {id="functions-returning-a-value-or-null"}

Java에서는 리스트 요소를 다룰 때 주의해야 합니다. 요소를 사용하려고 시도하기 전에 항상 해당 인덱스에 요소가 존재하는지 확인해야 합니다.

```java
// Java
var numbers = new ArrayList<Integer>();
numbers.add(1);
numbers.add(2);

System.out.println(numbers.get(0));
//numbers.get(5) // 예외 발생!
```
{id="functions-returning-null-java"}

Kotlin 표준 라이브러리는 `null` 값을 반환할 가능성이 있는지를 이름으로 나타내는 함수를 자주 제공합니다.
컬렉션 API에서 특히 흔하게 볼 수 있습니다:

```kotlin
fun main() {
//sampleStart
    // Kotlin
    // Java와 동일한 코드:
    val numbers = listOf(1, 2)
    
    println(numbers[0])  // 컬렉션이 비어 있는 경우 IndexOutOfBoundsException이 발생할 수 있음
    //numbers.get(5)     // 예외 발생!

    // 추가적인 기능:
    println(numbers.firstOrNull())
    println(numbers.getOrNull(5)) // null
//sampleEnd
}
```
{kotlin-runnable="true" id="functions-returning-null-kotlin"}

## 집계 연산 {id="aggregate-operations"}

가장 큰 요소를 가져오거나 요소가 없는 경우 `null`을 가져와야 할 때, Java에서는 [Stream API](https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/util/stream/package-summary.html)를 사용합니다:

```java
// Java
var numbers = new ArrayList<Integer>();
var max = numbers.stream().max(Comparator.naturalOrder()).orElse(null);
System.out.println("Max: " + max);
```
{id="aggregate-functions-java"}

Kotlin에서는 [집계 연산(aggregate operations)](collection-aggregate.md)을 사용합니다:

```kotlin
// Kotlin
val numbers = listOf<Int>()
println("Max: ${numbers.maxOrNull()}")
```
{id="aggregate-functions-kotlin"}

[Java 및 Kotlin의 컬렉션](java-to-kotlin-collections-guide.md)에 대해 자세히 알아보세요.

## 안전하게 타입 변환하기 {id="casting-types-safely"}

타입을 안전하게 캐스팅해야 할 때 Java에서는 `instanceof` 연산자를 사용한 다음 그 결과를 확인합니다:

```java
// Java
int getStringLength(Object y) {
    return y instanceof String x ? x.length() : -1;
}

void main() {
    System.out.println(getStringLength(1)); // `-1` 출력
}
```
{id="casting-types-java"}

Kotlin에서 예외를 방지하려면 실패 시 `null`을 반환하는 [안전한 캐스트 연산자](typecasts.md#unsafe-cast-operator) `as?`를 사용하세요:

```kotlin
// Kotlin
fun main() {
    println(getStringLength(1)) // `-1` 출력
}

fun getStringLength(y: Any): Int {
    val x: String? = y as? String // null
    return x?.length ?: -1 // `x`가 null이므로 -1 반환
}
```
{kotlin-runnable="true" id="casting-types-kotlin"}

> 위의 Java 예제에서 `getStringLength()` 함수는 원시 타입(primitive type) `int`의 결과를 반환합니다.
이 함수가 `null`을 반환하게 하려면 [박싱된(boxed) 타입](https://docs.oracle.com/javase/tutorial/java/data/autoboxing.html)인 `Integer`를 사용할 수 있습니다.
그러나 이러한 함수가 음수 값을 반환하도록 하고 그 값을 확인하는 것이 더 리소스 효율적입니다.
어차피 확인 작업은 수행해야 하지만, 이 방식을 사용하면 추가적인 박싱이 발생하지 않기 때문입니다.
>
{style="note"}

Java 코드를 Kotlin으로 마이그레이션할 때 코드의 원래 의미를 유지하기 위해 처음에는 널 가능 타입과 함께 일반 캐스트 연산자 `as`를 사용하고 싶을 수 있습니다. 하지만 더 안전하고 관용적인 접근 방식을 위해 안전한 캐스트 연산자 `as?`를 사용하도록 코드를 수정하는 것을 권장합니다. 예를 들어 다음과 같은 Java 코드가 있다고 가정해 보겠습니다:

```java
public class UserProfile {
    Object data;

    public static String getUsername(UserProfile profile) {
        if (profile == null) {
            return null;
        }
        return (String) profile.data;
    }
}
```

이를 `as` 연산자를 사용하여 직접 마이그레이션하면 다음과 같습니다:

```kotlin
class UserProfile(var data: Any? = null)

fun getUsername(profile: UserProfile?): String? {
    if (profile == null) {
        return null
    }
    return profile.data as String?
}
```

여기서 `profile.data`는 `as String?`을 사용하여 널 가능 문자열로 캐스팅됩니다.

여기서 한 걸음 더 나아가 `as? String`을 사용하여 값을 안전하게 캐스팅하는 것을 권장합니다. 이 방식은 `ClassCastException`을 던지는 대신 실패 시 `null`을 반환합니다:

```kotlin
class UserProfile(var data: Any? = null)

fun getUsername(profile: UserProfile?): String? =
  profile?.data as? String
```

이 버전은 `if` 식을 [안전한 호출 연산자](null-safety.md#safe-call-operator) `?.`로 대체하여 캐스트를 시도하기 전에 data 프로퍼티에 안전하게 접근합니다.

## 다음 단계 {id="what-s-next"}

* 다른 [Kotlin 관용구(idioms)](idioms.md)를 살펴보세요.
* [Java-to-Kotlin (J2K) 변환기](mixing-java-kotlin-intellij.md#convert-java-files-to-kotlin)를 사용하여 기존 Java 코드를 Kotlin으로 변환하는 방법을 알아보세요.
* 다른 마이그레이션 가이드도 확인해 보세요:
  * [Java 및 Kotlin의 문자열(String)](java-to-kotlin-idioms-strings.md)
  * [Java 및 Kotlin의 컬렉션(Collections)](java-to-kotlin-collections-guide.md)

공유하고 싶은 유용한 관용구가 있다면 언제든지 풀 리퀘스트를 보내 공유해 주세요!