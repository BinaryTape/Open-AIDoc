[//]: # (title: Lombok 컴파일러 플러그인)
<primary-label ref="alpha"/>

Kotlin Lombok 컴파일러 플러그인을 사용하면 동일한 Java/Kotlin 혼합 모듈 내의 Kotlin 코드에서 Java의 Lombok 선언을 생성하고 사용할 수 있습니다. Java 코드뿐만 아니라, 이 플러그인은 Kotlin 클래스에 적용된 지원 어노테이션도 처리합니다.

Kotlin Lombok 컴파일러 플러그인이 [Lombok](https://projectlombok.org/) 라이브러리를 완전히 대체할 수는 없지만, 혼합된 Java/Kotlin 프로젝트에서 잘 동작하도록 돕습니다. 이 플러그인을 사용할 때도 평소처럼 [Lombok 라이브러리를 설정](#configure-lombok)해야 합니다.

## 지원되는 어노테이션 {id="supported-annotations"}

Java와 Kotlin에서 지원되는 어노테이션 집합은 서로 다릅니다:

| Java                                                                     | Kotlin                                                                               |
| ------------------------------------------------------------------------ | ------------------------------------------------------------------------------------ |
| `@EqualsAndHashCode`                                                     | [`@EqualsAndHashCode`](#equals-and-hash-codes)                                       |
| `@ToString`                                                              | [`@ToString`](#string-representations)                                               |
| `@NoArgsConstructor`, `@RequiredArgsConstructor`, `@AllArgsConstructor`  | [`@NoArgsConstructor`](#constructors)                                                |
| `@Slf4j`, `@Log`, 및 `lombok.extern` 패키지의 기타 어노테이션             | [`@Slf4j`, `@Log`, 및 `lombok.extern` 패키지의 기타 어노테이션](#loggers)             |
| `@Data`                                                                  | `@Data`                                                                              |
| `@Getter`, `@Setter`                                                     |                                                                                      |
| `@Builder`, `@SuperBuilder`                                              |                                                                                      |
| `lombok.experimental` 패키지의 `@Accessors`                              |                                                                                      |
| `@With`                                                                  |                                                                                      |
| `@Value`                                                                 |                                                                                      |

플러그인이 Java 클래스에서만 지원하는 어노테이션을 Kotlin 클래스에 적용하면 컴파일러가 경고를 보고하며 플러그인은 이에 대한 선언을 생성하지 않습니다.

## 플러그인 적용 {id="apply-the-plugin"}

Lombok 어노테이션이 있는 소스가 포함된 모든 모듈에 플러그인을 적용합니다. 생성된 선언을 호출하기만 하는 모듈에는 플러그인이 필요하지 않습니다. 해당 선언들이 이미 모듈의 컴파일된 클래스에 존재하기 때문입니다.

### Gradle {id="gradle"}

`build.gradle(.kts)` 파일에 `kotlin-plugin-lombok` Gradle 플러그인을 적용합니다:

<tabs group="build-script">
<tab title="Kotlin" group-key="kotlin">

```kotlin
plugins {
    kotlin("plugin.lombok") version "%kotlinVersion%"
    id("io.freefair.lombok") version "%lombokVersion%"
}
```

</tab>
<tab title="Groovy" group-key="groovy">

```groovy
plugins {
    id 'org.jetbrains.kotlin.plugin.lombok' version '%kotlinVersion%'
    id 'io.freefair.lombok' version '%lombokVersion%'
}
```

</tab>
</tabs>

[Lombok 컴파일러 플러그인 사용 예제가 포함된 테스트 프로젝트](https://github.com/kotlin-hands-on/kotlin-lombok-examples/tree/master/kotlin_lombok_gradle/nokapt)를 참고하세요.

[Lombok 설정 파일](#configure-lombok) `lombok.config`를 사용하는 경우, 플러그인이 파일을 찾을 수 있도록 `build.gradle(.kts)` 파일에 파일 경로를 설정하세요. 경로는 모듈 디렉터리에 대한 상대 경로여야 합니다:

<tabs group="build-script">
<tab title="Kotlin" group-key="kotlin">

```kotlin
kotlinLombok {
    lombokConfigurationFile(file("lombok.config"))
}
```

</tab>
<tab title="Groovy" group-key="groovy">

```groovy
kotlinLombok {
    lombokConfigurationFile file("lombok.config")
}
```

</tab>
</tabs>

[Lombok 컴파일러 플러그인 및 `lombok.config` 사용 예제가 포함된 테스트 프로젝트](https://github.com/kotlin-hands-on/kotlin-lombok-examples/tree/master/kotlin_lombok_gradle/withconfig)를 참고하세요.

### Maven {id="maven"}

Lombok 컴파일러 플러그인을 사용하려면 `compilerPlugins` 섹션에 `lombok` 플러그인을 추가하고, `dependencies` 섹션에 `kotlin-maven-lombok` 의존성을 추가합니다.

[Lombok 설정 파일](#configure-lombok) `lombok.config`를 사용하는 경우, `pom.xml` 파일의 `pluginOptions`에 해당 경로를 플러그인에 전달합니다:

```xml
<plugin>
    <groupId>org.jetbrains.kotlin</groupId>
    <artifactId>kotlin-maven-plugin</artifactId>
    <version>${kotlin.version}</version>
    <configuration>
        <compilerPlugins>
            <plugin>lombok</plugin>
        </compilerPlugins>
        <pluginOptions>
            <option>lombok:config=${project.basedir}/lombok.config</option>
        </pluginOptions>
    </configuration>
    <dependencies>
        <dependency>
            <groupId>org.jetbrains.kotlin</groupId>
            <artifactId>kotlin-maven-lombok</artifactId>
            <version>${kotlin.version}</version>
        </dependency>
        <dependency>
            <groupId>org.projectlombok</groupId>
            <artifactId>lombok</artifactId>
            <version>1.18.42</version>
            <scope>provided</scope>
        </dependency>
    </dependencies>
</plugin>
```

[Lombok 컴파일러 플러그인 및 `lombok.config` 사용 예제가 포함된 테스트 프로젝트](https://github.com/kotlin-hands-on/kotlin-lombok-examples/tree/master/kotlin_lombok_maven/nokapt)를 참고하세요.

### 명령줄 컴파일러 {id="command-line-compiler"}

Lombok 컴파일러 플러그인 JAR는 Kotlin 컴파일러의 바이너리 배포판에 포함되어 있습니다. `Xplugin` kotlinc 옵션을 사용하여 JAR 파일의 경로를 제공함으로써 플러그인을 연결할 수 있습니다:

```bash
-Xplugin=$KOTLIN_HOME/lib/lombok-compiler-plugin.jar
```

[Lombok 설정 파일](#configure-lombok) `lombok.config`를 사용하는 경우, `<PATH_TO_CONFIG_FILE>`을 `lombok.config` 경로로 바꿉니다:

```bash
# 플러그인 옵션 형식: "-P plugin:<plugin id>:<key>=<value>". 
# 옵션은 반복해서 사용할 수 있습니다.

-P plugin:org.jetbrains.kotlin.lombok:config=<PATH_TO_CONFIG_FILE>
```

## Lombok 설정 {id="configure-lombok"}

플러그인은 [`lombok.config` 파일](https://projectlombok.org/features/configuration)을 읽고, 이를 사용하여 Lombok이 Java 코드에 대해 생성하는 선언을 Kotlin 코드에서 사용할 수 있도록 만듭니다. 플러그인은 이러한 선언에 영향을 미치는 설정 키뿐만 아니라 Lombok 어노테이션 사용을 보고하는 키도 지원합니다.

예를 들어, 명시적인 가시성 한정자가 없는 모든 필드를 `private`으로 만들려면 `lombok.config`에 `lombok.fieldDefaults.defaultPrivate` 키를 추가합니다:

```none
lombok.fieldDefaults.defaultPrivate = true
```

이 키를 사용하면 Lombok 플러그인이 모든 필드에 private 가시성을 적용하므로, Kotlin 코드는 필드에 직접 접근하는 대신 생성된 접근자(accessor)를 사용합니다:

```java
// MessageDto.java
@Getter
@Setter
public class MessageDto {
    int id = 0;
}
```

```kotlin
// Main.kt
fun main() {
    val message = MessageDto()

    // 생성된 setter를 호출합니다
    message.id = 123
}
```

## Kotlin 클래스에서 Lombok 어노테이션 사용 {id="use-lombok-annotations-on-kotlin-classes"}

플러그인은 Java 선언 외에도 Kotlin 클래스에 적용된 Lombok 어노테이션을 처리하고 이에 상응하는 선언을 생성합니다. Java에서 Lombok은 이러한 선언 중 일부를 정적 멤버로 생성합니다. Kotlin에는 정적 멤버가 없으므로 플러그인은 어노테이션이 추가된 클래스의 컴패니언 객체(companion object) 내에 이를 생성합니다.

> 어노테이션이 적용된 클래스에 이미 `Companion`이라는 이름의 중첩 클래스가 포함되어 있는 경우, 플러그인은 컴패니언 객체를 생성할 수 없습니다. 이 경우 컴파일러가 경고를 보고합니다.
> 
{style="note"}

### 로거 (Logger) {id="loggers"}

Lombok 플러그인은 `lombok.extern` 패키지의 다음 로거 어노테이션을 지원합니다:

* `@Slf4j`
* `@Log`
* `@CommonsLog`
* `@Flogger`
* `@JBossLog`
* `@Log4j`
* `@Log4j2`
* `@XSlf4j`

이 어노테이션들은 어노테이션이 적용된 클래스의 컴패니언 객체에 로거 프로퍼티를 생성합니다. 플러그인은 컴패니언 객체가 아닌 어노테이션이 적용된 클래스의 이름을 따라 로거 이름을 지정합니다:

```kotlin
import lombok.extern.slf4j.Slf4j

@Slf4j
class Message {
    fun send() {
        // Message 클래스의 이름을 딴 로거를 사용합니다
        log.info("Sending a message")
    }
}
```

로거에 다른 이름을 사용하려면 어노테이션의 `topic` 인수를 설정하세요:

```kotlin
import lombok.extern.java.Log

@Log(topic = "messages")
class Message
```

로거 어노테이션은 생성된 프로퍼티의 가시성을 정의하는 [`access` 인수](#access-levels)를 허용합니다.

어노테이션이 적용된 클래스에 생성된 로거와 동일한 이름의 프로퍼티가 이미 있는 경우, 컴파일러가 경고를 보고합니다. 로거 어노테이션을 컴패니언 객체에 직접 적용할 수는 없습니다.

플러그인은 생성된 프로퍼티를 구성하는 [Lombok 설정 키](#configure-lombok)도 지원합니다:

* `lombok.log.fieldName`: 생성된 프로퍼티의 이름을 설정합니다.
* `lombok.log.fieldIsStatic`: 플러그인이 프로퍼티를 생성할 위치를 정의합니다. 기본값인 `true`이면 프로퍼티가 어노테이션이 적용된 클래스의 컴패니언 객체에 속하고, `false`이면 클래스 자체의 프로퍼티가 됩니다.

### 생성자 (Constructor) {id="constructors"}

`@NoArgsConstructor` 어노테이션은 어노테이션이 적용된 클래스에 대해 매개변수가 없는 생성자를 생성합니다. `staticName` 인수를 설정하면 플러그인은 컴패니언 객체에 이 이름을 가진 팩토리 함수도 생성합니다:

```kotlin
import lombok.NoArgsConstructor

@NoArgsConstructor(force = true)
class Message(val id: Int, val text: String)

@NoArgsConstructor(staticName = "make", force = true)
class Note(val id: Int, val text: String)

fun main() {
    // 생성된 생성자를 호출합니다
    val message = Message()

    // 생성된 팩토리 함수를 호출합니다
    val note = Note.make()
}
```

`force = true` 인수를 사용하면 생성된 생성자가 프로퍼티를 초기화되지 않은 상태로 둘 수 있습니다. 플러그인은 숫자의 경우 `0`, `Boolean`의 경우 `false`, 참조 타입의 경우 `null`과 같은 JVM 기본값을 할당합니다. 프로퍼티 초기화 식과 `init` 블록은 실행되지 않으므로, 널을 허용하지 않는(non-nullable) 타입의 프로퍼티라도 생성자가 반환된 후 `null`을 가질 수 있습니다:

```kotlin
import lombok.NoArgsConstructor

@NoArgsConstructor(force = true)
class Message(val id: Int, val text: String) {
    init {
        println("Creating a message")
    }
}

fun main() {
    // 아무것도 출력되지 않음: init 블록이 실행되지 않습니다
    val message = Message()

    println(message.id)
    // 0
}
```

`@NoArgsConstructor` 어노테이션은 생성된 생성자의 가시성을 정의하는 [`access` 인수](#access-levels)도 허용합니다.

다음과 같은 경우에는 `@NoArgsConstructor`를 적용할 수 없습니다:

* 인터페이스: 어노테이션이 아무런 영향을 미치지 않으며 플러그인은 아무것도 생성하지 않고 컴파일러가 경고를 보고합니다.
* 값 클래스(value class) 또는 내부 클래스(inner class): 컴파일러가 오류를 보고합니다.
* 매개변수가 없는 생성자를 이미 선언한 클래스: 마찬가지로, `staticName`의 이름이 클래스 또는 컴패니언 객체의 함수와 충돌하는 경우도 적용할 수 없습니다.
* 상위 클래스에 매개변수가 없는 생성자가 없는 클래스: 컴파일러가 오류를 보고합니다.

플러그인은 프로젝트에서 생성자 어노테이션이 사용되는 위치를 추적하는 [Lombok 설정 키](#configure-lombok)도 지원합니다:

* `lombok.noArgsConstructor.flagUsage`
* `lombok.anyConstructor.flagUsage`

이 키들을 사용하면 설정값에 따라 컴파일러가 해당 어노테이션을 사용할 때마다 경고 또는 오류를 보고합니다.

### 문자열 표현 (String representations) {id="string-representations"}

`@ToString` 어노테이션은 어노테이션이 적용된 클래스의 이름과 프로퍼티의 이름 및 값을 반환하는 `toString()` 함수를 생성합니다:

```kotlin
import lombok.ToString

@ToString
class Message(val id: Int, val text: String)

fun main() {
    println(Message(1, "Hello"))
    // Message(id=1, text=Hello)
}
```

생성된 함수는 백킹 필드(backing field)가 있는 프로퍼티만 사용하므로, 커스텀 getter만 있는 프로퍼티는 건너뜁니다.

Java의 Lombok과 마찬가지로, 생성된 함수는 중첩 배열을 포함하여 배열 타입 프로퍼티의 내용을 출력합니다:

```kotlin
import lombok.ToString

@ToString
class Message(val tags: Array<String>)

fun main() {
    println(Message(arrayOf("news", "sports")))
    // Message(tags=[news, sports])
}
```

생성된 함수에서 사용할 프로퍼티를 선택하려면 `@ToString.Include` 또는 `@ToString.Exclude`를 추가하세요:

```kotlin
import lombok.ToString

@ToString
class Message(val id: Int, @ToString.Exclude val text: String)

fun main() {
    println(Message(1, "Hello"))
    // Message(id=1)
}
```

생성된 함수는 Java의 Lombok과 마찬가지로 이름이 `$`로 시작하는 프로퍼티도 건너뜁니다. 이러한 프로퍼티를 포함하려면:

* `@ToString.Include` 어노테이션을 표시합니다.
* 어노테이션의 `onlyExplicitlyIncluded` 인수를 `true`로 설정하여 `@ToString.Include`가 지정된 프로퍼티만 사용하도록 합니다.

이러한 경우 `@ToString.Exclude` 어노테이션은 불필요(redundant)하며 컴파일러가 경고를 보고합니다.

상위 클래스가 `toString()`을 `final`로 선언한 클래스에는 `@ToString`을 적용할 수 없습니다. 이 경우 컴파일러가 오류를 보고합니다.

### 동등성과 해시 코드 (Equals and hash codes) {id="equals-and-hash-codes"}

`@EqualsAndHashCode`가 적용된 클래스에 대해 플러그인이 생성하는 `hashCode()` 함수는 Java의 Lombok과 동일한 알고리즘을 따릅니다. `null` 값을 가진 프로퍼티는 결과 해시 코드에 전용 상수를 기여하므로, `null` 프로퍼티를 가진 인스턴스는 프로퍼티의 해시 코드가 `0`인 인스턴스(예: `0`인 `Int` 또는 빈 문자열)와 해시 코드를 공유하지 않습니다:

```kotlin
import lombok.EqualsAndHashCode

@EqualsAndHashCode
class Message(val id: Int?)

fun main() {
    val withoutId = Message(null)
    val withZeroId = Message(0)

    println(withoutId == withZeroId) // false
    println(withoutId.hashCode() == withZeroId.hashCode()) // false
}
```

생성된 함수는 Java의 Lombok과 마찬가지로 배열 타입의 프로퍼티를 내용 기반으로 비교합니다. 이를 통해 `equals()` 함수가 배열을 참조로만 비교하는 데이터 클래스(data class)에서 `@EqualsAndHashCode`를 유용하게 사용할 수 있습니다:

```kotlin
import lombok.EqualsAndHashCode

@EqualsAndHashCode
data class Message(val tags: Array<String>)

fun main() {
    println(Message(arrayOf("news")) == Message(arrayOf("news"))) // true
}
```

Java의 Lombok과 마찬가지로, 플러그인은 하위 클래스가 확장할 수 있거나 이미 상위 타입을 가지고 있는 `@EqualsAndHashCode` 어노테이션이 적용된 모든 클래스에 대해 `equals()` 및 `hashCode()`와 함께 `canEqual()` 함수를 생성합니다:

* `open`, `abstract`, `sealed` 클래스.
* `Any` 이외의 상위 타입을 가진 클래스.

생성된 `equals()` 함수는 상대 인스턴스에 대해 `canEqual()`을 호출하므로, 상위 클래스는 자신을 허용하지 않는 하위 클래스를 허용하지 않으며, 양방향 비교에서 동일한 결과를 제공합니다:

```kotlin
import lombok.EqualsAndHashCode

@EqualsAndHashCode
open class Message(val id: Int)

@EqualsAndHashCode(callSuper = true)
class TextMessage(id: Int, val text: String) : Message(id)

fun main() {
    val message = Message(1)
    val textMessage = TextMessage(1, "Hello")

    println(message == textMessage) // false
    println(textMessage == message) // false
}
```

`callSuper = true` 인수는 생성된 함수가 상위 클래스를 고려하도록 만듭니다. `Any` 이외의 상위 타입을 가진 클래스에 어노테이션을 적용하고 `callSuper`를 명시적으로 설정하지 않으면 컴파일러가 경고를 보고합니다. 이러한 상위 타입이 없는 클래스에서 `callSuper = true`를 사용하는 것은 호출할 대상이 없으므로 오류가 됩니다.

생성된 함수에서 사용할 프로퍼티를 선택하려면 `@EqualsAndHashCode.Include` 또는 `@EqualsAndHashCode.Exclude`를 지정하세요. Java의 Lombok과 마찬가지로 생성된 함수는 이름이 `$`로 시작하는 프로퍼티를 건너뜁니다. 이러한 프로퍼티를 사용하려면:

* `@EqualsAndHashCode.Include`를 표시합니다.
* 어노테이션의 `onlyExplicitlyIncluded` 인수를 `true`로 설정하여 `@EqualsAndHashCode.Include`가 지정된 프로퍼티만 사용하도록 합니다.

이러한 경우 `@EqualsAndHashCode.Exclude` 어노테이션은 불필요하며 컴파일러가 경고를 보고합니다.

다음과 같은 경우에는 `@EqualsAndHashCode`를 적용할 수 없습니다:

* 열거형 클래스(enum class): `java.lang.Enum`이 `equals()`와 `hashCode()`를 `final`로 선언하기 때문입니다. 어노테이션은 아무런 영향을 미치지 않으며, 플러그인은 아무것도 생성하지 않고 컴파일러가 경고를 보고합니다.
* 상위 클래스가 `equals()` 또는 `hashCode()`를 `final`로 선언한 클래스: 컴파일러가 오류를 보고합니다.
* 단일 인스턴스만 갖는 명명된 객체(named object) 또는 컴패니언 객체: 어노테이션은 아무런 영향을 미치지 않으며, 플러그인은 아무것도 생성하지 않고 컴파일러가 경고를 보고합니다.

> `@EqualsAndHashCode`가 적용된 클래스가 이미 `equals()` 또는 `hashCode()`를 선언한 경우, 컴파일러는 오류를 보고하고 두 함수를 모두 생성하지 않습니다. Java의 Lombok은 동일한 경우에 경고를 보고합니다.
>
> 이러한 함수를 직접 작성하려면 클래스에서 해당 어노테이션을 제거하세요.
> 
{style="note"}

### 접근 수준 (Access levels) {id="access-levels"}

`@Log` 및 `@NoArgsConstructor`와 같은 Lombok 어노테이션은 생성된 선언의 가시성을 정의하는 접근 수준을 허용합니다. Kotlin 클래스에서 플러그인은 `AccessLevel.PROTECTED`를 Kotlin의 `protected` 가시성으로 매핑하므로, 생성된 선언은 어노테이션이 적용된 클래스와 그 하위 클래스 내부에서만 볼 수 있습니다:

```kotlin
import lombok.AccessLevel
import lombok.extern.java.Log

@Log(access = AccessLevel.PROTECTED)
open class Message {
    fun send() {
        // 클래스 내부에서 로거를 사용합니다
        log.info("Sending a message")
    }
}

fun main() {
    // 오류: 로거가 protected이므로 여기서는 볼 수 없습니다
    Message.log.info("Sending a message")
}
```

Java에서 `AccessLevel.PROTECTED`는 동일한 패키지 내에서의 접근도 허용합니다. 플러그인은 Java 클래스에 대해 생성된 선언에 대해 이 동작을 유지합니다.

Kotlin에는 패키지 전용(package-private) 가시성이 없으므로, Kotlin 클래스에서는 `AccessLevel.MODULE`과 `AccessLevel.PACKAGE`가 지원되지 않습니다. 이를 사용하면 컴파일러가 `UNSUPPORTED_ACCESS_LEVEL` 오류를 보고합니다.

### 다중 어노테이션 사용 {id="multiple-annotations"}

동일한 Kotlin 클래스에 여러 Lombok 어노테이션을 적용할 수 있으며, 여기에는 컴패니언 객체에 선언을 각각 추가하는 어노테이션들도 포함됩니다:

```kotlin
import lombok.AccessLevel
import lombok.NoArgsConstructor
import lombok.extern.java.Log

@Log(access = AccessLevel.PUBLIC)
@NoArgsConstructor(staticName = "make", force = true)
class Message(val id: Int, val text: String)

fun main() {
    // @Log에 의해 생성된 로거를 사용합니다
    Message.log.info("Creating a message")

    // @NoArgsConstructor에 의해 생성된 팩토리 메서드를 사용합니다
    val message = Message.make()

    println(message.id) // 0
}
```

이 예제에서는 `@Log`와 `@NoArgsConstructor` 모두 `Message` 클래스의 컴패니언 객체에 선언을 생성하며, 플러그인은 두 선언을 모두 포함하는 단일 컴패니언 객체를 생성합니다.

## kapt와 함께 사용하기 {id="using-with-kapt"}

기본적으로 [kapt](kapt.md) 컴파일러 플러그인은 모든 어노테이션 프로세서를 실행하고 javac에 의한 어노테이션 처리를 비활성화합니다. [Lombok](https://projectlombok.org/)을 kapt와 함께 실행하려면 javac의 어노테이션 프로세서가 계속 동작하도록 kapt를 설정해야 합니다.

Gradle을 사용하는 경우 `build.gradle(.kts)` 파일에 다음 옵션을 추가합니다:

```groovy
kapt {
    keepJavacAnnotationProcessors = true
}
```

Maven에서는 Java 컴파일러로 Lombok을 실행하기 위해 다음 설정을 사용합니다:

```xml
<plugin>
    <groupId>org.apache.maven.plugins</groupId>
    <artifactId>maven-compiler-plugin</artifactId>
    <version>3.5.1</version>
    <configuration>
        <source>1.8</source>
        <target>1.8</target>
        <annotationProcessorPaths>
            <annotationProcessorPath>
                <groupId>org.projectlombok</groupId>
                <artifactId>lombok</artifactId>
                <version>${lombok.version}</version>
            </annotationProcessorPath>
        </annotationProcessorPaths>
    </configuration>
</plugin>    
```

어노테이션 프로세서가 Lombok이 생성한 코드에 의존하지 않는다면 Lombok 컴파일러 플러그인은 [kapt](kapt.md)와 정상적으로 동작합니다.

kapt 및 Lombok 컴파일러 플러그인을 사용하는 테스트 프로젝트 예제를 확인하세요:

* [Gradle](https://github.com/JetBrains/kotlin/tree/master/libraries/tools/kotlin-gradle-plugin-integration-tests/src/test/resources/testProject/lombokProject/yeskapt) 사용
* [Maven](https://github.com/kotlin-hands-on/kotlin-lombok-examples/tree/master/kotlin_lombok_maven/yeskapt) 사용

## 다음 단계 {id="what-s-next"}

Lombok 라이브러리 설정에 대한 자세한 내용은 [공식 문서](https://projectlombok.org/features/configuration)를 참고하세요.