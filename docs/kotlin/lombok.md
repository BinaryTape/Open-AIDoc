[//]: # (title: Lombok 编译器插件)
<primary-label ref="alpha"/>

Kotlin Lombok 编译器插件允许在同一个 Java/Kotlin 混合模块中，通过 Kotlin 代码生成并使用 Java 的 Lombok 声明。除了 Java 代码外，该插件还会处理应用于 Kotlin 类的受支持注解。

Kotlin Lombok 编译器插件无法替代 [Lombok](https://projectlombok.org/) 库，但该插件有助于其在 Java/Kotlin 混合项目中正常工作。使用此插件时，你仍需像往常一样[配置 Lombok 库](#configure-lombok)。

## 支持的注解 {id="supported-annotations"}

Java 和 Kotlin 中支持的注解集有所不同：

| Java                                                                     | Kotlin                                                                               |
| ------------------------------------------------------------------------ | ------------------------------------------------------------------------------------ |
| `@EqualsAndHashCode`                                                     | [`@EqualsAndHashCode`](#equals-and-hash-codes)                                       |
| `@ToString`                                                              | [`@ToString`](#string-representations)                                               |
| `@NoArgsConstructor`, `@RequiredArgsConstructor`, `@AllArgsConstructor`  | [`@NoArgsConstructor`](#constructors)                                                |
| `@Slf4j`、`@Log` 以及来自 `lombok.extern` 软件包的其他注解               | [`@Slf4j`、`@Log` 以及来自 `lombok.extern` 软件包的其他注解](#loggers)               |
| `@Data`                                                                  | `@Data`                                                                              |
| `@Getter`, `@Setter`                                                     |                                                                                      |
| `@Builder`, `@SuperBuilder`                                              |                                                                                      |
| 来自 `lombok.experimental` 软件包的 `@Accessors`                         |                                                                                      |
| `@With`                                                                  |                                                                                      |
| `@Value`                                                                 |                                                                                      |

如果你将插件仅支持 Java 类的注解应用到 Kotlin 类上，编译器会报告警告，并且插件不会为其生成任何声明。

## 应用插件 {id="apply-the-plugin"}

在每个包含带有 Lombok 注解的源代码模块中应用该插件。仅调用所生成声明的模块不需要该插件，因为这些声明已经存在于该模块已编译的类中。

### Gradle {id="gradle"}

在 `build.gradle(.kts)` 文件中应用 `kotlin-plugin-lombok` Gradle 插件：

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

请参阅此[使用 Lombok 编译器插件的示例测试项目](https://github.com/kotlin-hands-on/kotlin-lombok-examples/tree/master/kotlin_lombok_gradle/nokapt)。

如果你使用了 [Lombok 配置文件](#configure-lombok) `lombok.config`，请在 `build.gradle(.kts)` 文件中设置该文件的路径，以便插件可以找到它。该路径必须相对于模块的目录：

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

请参阅此[使用 Lombok 编译器插件和 `lombok.config` 的示例测试项目](https://github.com/kotlin-hands-on/kotlin-lombok-examples/tree/master/kotlin_lombok_gradle/withconfig)。

### Maven {id="maven"}

要使用 Lombok 编译器插件，请将插件 `lombok` 添加到 `compilerPlugins` 部分，并将依赖项 `kotlin-maven-lombok` 添加到 `dependencies` 部分。

如果你使用了 [Lombok 配置文件](#configure-lombok) `lombok.config`，请在 `pom.xml` 文件的 `pluginOptions` 中向插件提供其路径：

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

请参阅此[使用 Lombok 编译器插件和 `lombok.config` 的示例测试项目](https://github.com/kotlin-hands-on/kotlin-lombok-examples/tree/master/kotlin_lombok_maven/nokapt)。

### 命令行编译器 {id="command-line-compiler"}

Lombok 编译器插件 JAR 文件随 Kotlin 编译器的二进制分发版提供。你可以使用 `Xplugin` kotlinc 选项并提供其 JAR 文件的路径来附加该插件：

```bash
-Xplugin=$KOTLIN_HOME/lib/lombok-compiler-plugin.jar
```

如果你使用了 [Lombok 配置文件](#configure-lombok) `lombok.config`，请将 `<PATH_TO_CONFIG_FILE>` 替换为你的 `lombok.config` 的路径：

```bash
# 插件选项格式为："-P plugin:<plugin id>:<key>=<value>"。 
# 选项可以重复。

-P plugin:org.jetbrains.kotlin.lombok:config=<PATH_TO_CONFIG_FILE>
```

## 配置 Lombok {id="configure-lombok"}

该插件会读取 [`lombok.config` 文件](https://projectlombok.org/features/configuration)，并用它让 Lombok 为 Java 代码生成的声明在 Kotlin 代码中可用。该插件支持影响这些声明的配置键，以及报告 Lombok 注解使用情况的键。

例如，将 `lombok.fieldDefaults.defaultPrivate` 键添加到 `lombok.config` 中，以使所有未显式指定可见性修饰符的字段变为 `private`：

```none
lombok.fieldDefaults.defaultPrivate = true
```

使用此键后，Lombok 插件会对每个字段应用 private 可见性，因此 Kotlin 代码会使用生成的访问器，而不是直接访问该字段：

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

    // 调用生成的 setter
    message.id = 123
}
```

## 在 Kotlin 类上使用 Lombok 注解 {id="use-lombok-annotations-on-kotlin-classes"}

除了 Java 声明外，该插件还会处理应用于 Kotlin 类的 Lombok 注解，并为其生成对应的声明。在 Java 中，Lombok 会将其中某些声明生成为 static 成员。由于 Kotlin 没有 static 成员，因此插件会在被注解类的伴生对象中生成它们。

> 如果被注解的类中已经包含名为 `Companion` 的嵌套类，插件将无法生成伴生对象。在这种情况下，编译器会报告警告。
> 
{style="note"}

### 日志记录器 {id="loggers"}

Lombok 插件支持以下来自 `lombok.extern` 软件包的日志记录器注解：

* `@Slf4j`
* `@Log`
* `@CommonsLog`
* `@Flogger`
* `@JBossLog`
* `@Log4j`
* `@Log4j2`
* `@XSlf4j`

它们会在被注解类的伴生对象中生成一个 logger 属性。插件会以被注解的类命名该 logger，而不是以其伴生对象命名：

```kotlin
import lombok.extern.slf4j.Slf4j

@Slf4j
class Message {
    fun send() {
        // 使用以 Message 类命名的 logger
        log.info("Sending a message")
    }
}
```

若要为 logger 使用其他名称，请设置注解的 `topic` 实参：

```kotlin
import lombok.extern.java.Log

@Log(topic = "messages")
class Message
```

日志记录器注解接受用于定义生成属性可见性的 [`access` 实参](#access-levels)。

如果被注解的类中已包含与生成的 logger 同名的属性，编译器会报告警告。你不能将日志记录器注解应用于伴生对象。

该插件还支持用于配置生成属性的 [Lombok 配置键](#configure-lombok)：

* `lombok.log.fieldName` 用于设置生成属性的名称。
* `lombok.log.fieldIsStatic` 用于定义插件在何处生成该属性：使用默认值 `true` 时，该属性属于被注解类的伴生对象；为 `false` 时，它将成为该类本身的属性。

### 构造函数 {id="constructors"}

`@NoArgsConstructor` 注解会为被注解的类生成一个无形参的构造函数。如果设置了 `staticName` 实参，插件还会在伴生对象中生成一个具有该名称的工厂函数：

```kotlin
import lombok.NoArgsConstructor

@NoArgsConstructor(force = true)
class Message(val id: Int, val text: String)

@NoArgsConstructor(staticName = "make", force = true)
class Note(val id: Int, val text: String)

fun main() {
    // 调用生成的构造函数
    val message = Message()

    // 调用生成的工厂函数
    val note = Note.make()
}
```

`force = true` 实参允许生成的构造函数将属性保持为未赋值状态。插件会为它们赋予默认的 JVM 值，即数字为 `0`、`Boolean` 为 `false`、引用类型为 `null`。属性初始值设定项和 `init` 块不会运行，因此具有不可为 null 类型的属性在构造函数返回后可能包含 `null`：

```kotlin
import lombok.NoArgsConstructor

@NoArgsConstructor(force = true)
class Message(val id: Int, val text: String) {
    init {
        println("Creating a message")
    }
}

fun main() {
    // 不输出任何内容：init 块未运行
    val message = Message()

    println(message.id)
    // 0
}
```

`@NoArgsConstructor` 注解也接受用于定义生成构造函数可见性的 [`access` 实参](#access-levels)。

在以下情况下不能应用 `@NoArgsConstructor`：

* 应用于接口上。该注解无效：插件不会生成任何内容，并且编译器会报告警告。
* 应用于值类或内部类上。编译器会报告错误。
* 应用于已声明无形参构造函数的类上。类似地，如果 `staticName` 中的名称与类或其伴生对象中的函数发生冲突，也是如此。
* 应用于其基类没有无形参构造函数的类上。编译器会报告错误。

该插件还支持跟踪项目中何处使用了构造函数注解的 [Lombok 配置键](#configure-lombok)：

* `lombok.noArgsConstructor.flagUsage`
* `lombok.anyConstructor.flagUsage`

使用这些键后，编译器会根据配置键的值，针对对应注解的每次使用报告警告或错误。

### 字符串表示形式 {id="string-representations"}

`@ToString` 注解会生成一个 `toString()` 函数，返回被注解类的名称以及该类属性的名称和值：

```kotlin
import lombok.ToString

@ToString
class Message(val id: Int, val text: String)

fun main() {
    println(Message(1, "Hello"))
    // Message(id=1, text=Hello)
}
```

生成的函数仅使用带有支持字段的属性，因此它会跳过仅包含自定义 getter 的属性。

就像 Java 中的 Lombok 一样，生成的函数会按内容输出数组类型的属性，包括嵌套数组：

```kotlin
import lombok.ToString

@ToString
class Message(val tags: Array<String>)

fun main() {
    println(Message(arrayOf("news", "sports")))
    // Message(tags=[news, sports])
}
```

若要选择生成的函数所使用的属性，请使用 `@ToString.Include` 或 `@ToString.Exclude` 对其进行注解：

```kotlin
import lombok.ToString

@ToString
class Message(val id: Int, @ToString.Exclude val text: String)

fun main() {
    println(Message(1, "Hello"))
    // Message(id=1)
}
```

生成的函数也会跳过名称以 `$` 开头的属性，就像 Java 中的 Lombok 一样。若要包含此类属性：

* 使用 `@ToString.Include` 注解标记它们。
* 将注解的 `onlyExplicitlyIncluded` 实参设置为 `true`，以仅使用带有 `@ToString.Include` 的属性。

在这些情况下，`@ToString.Exclude` 注解是多余的，编译器会报告警告。

你不能将 `@ToString` 应用于其基类将 `toString()` 声明为 `final` 的类。在这种情况下，编译器会报告错误。

### Equals 与哈希码 {id="equals-and-hash-codes"}

插件为带有 `@EqualsAndHashCode` 注解的类生成的 `hashCode()` 函数遵循与 Java 中 Lombok 相同的算法。值为 `null` 的属性会向最终哈希码贡献一个专用常量，因此具有 `null` 属性的实例不会与属性哈希码为 `0`（例如等于 `0` 的 `Int` 或空字符串）的实例共享哈希码：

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

生成的函数会按内容比较数组类型的属性，就像 Java 中的 Lombok 那样。这使得 `@EqualsAndHashCode` 在数据类上非常有用，因为数据类的 `equals()` 函数仅按引用比较数组：

```kotlin
import lombok.EqualsAndHashCode

@EqualsAndHashCode
data class Message(val tags: Array<String>)

fun main() {
    println(Message(arrayOf("news")) == Message(arrayOf("news"))) // true
}
```

与 Java 中的 Lombok 类似，对于每个带有 `@EqualsAndHashCode` 注解且子类可以扩展或已有基类型的类，插件会在 `equals()` 和 `hashCode()` 旁边生成一个 `canEqual()` 函数：

* `open`、`abstract` 和 `sealed` 类。
* 具有非 `Any` 基类型的类。

生成的 `equals()` 函数会在另一个实例上调用 `canEqual()`，因此基类不会接受不反向接受它的子类，从而使双向比较的结果保持一致：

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

`callSuper = true` 实参会使生成的函数将基类考虑在内。如果你对具有非 `Any` 基类型的类添加注解，且未显式设置 `callSuper`，编译器会报告警告。在没有此类基类型的类上，`callSuper = true` 是一个错误，因为没有基类可供调用。

若要选择生成的函数所使用的属性，请使用 `@EqualsAndHashCode.Include` 或 `@EqualsAndHashCode.Exclude` 对其进行注解。与 Java 中的 Lombok 类似，生成的函数会跳过名称以 `$` 开头的属性。若要使用此类属性：

* 使用 `@EqualsAndHashCode.Include` 标记它们。
* 将注解的 `onlyExplicitlyIncluded` 实参设置为 `true`，以仅使用带有 `@EqualsAndHashCode.Include` 的属性。

在这些情况下，`@EqualsAndHashCode.Exclude` 注解是多余的，编译器会报告警告。

在以下情况下不能应用 `@EqualsAndHashCode`：

* 应用于枚举类上，因为 `java.lang.Enum` 将 `equals()` 和 `hashCode()` 声明为 `final`。该注解无效：插件不会生成任何内容，并且编译器会报告警告。
* 应用于其基类将 `equals()` 或 `hashCode()` 声明为 `final` 的类上。编译器会报告错误。
* 应用于命名对象或伴生对象上，因为它们只有一个实例。该注解无效：插件不会生成任何内容，并且编译器会报告警告。

> 如果带有 `@EqualsAndHashCode` 注解的类已经声明了 `equals()` 或 `hashCode()`，编译器会报告错误并且不会生成这两个函数中的任何一个。在相同情况下，Java 中的 Lombok 则会报告警告。
>
> 若要自行编写这些函数，请从类中移除该注解。
> 
{style="note"}

### 访问级别 {id="access-levels"}

像 `@Log` 和 `@NoArgsConstructor` 这样的 Lombok 注解接受一个用于定义所生成声明可见性的访问级别。在 Kotlin 类上，插件会将 `AccessLevel.PROTECTED` 映射到 Kotlin 的 `protected` 可见性，因此生成的声明仅在被注解类及其子类内部可见：

```kotlin
import lombok.AccessLevel
import lombok.extern.java.Log

@Log(access = AccessLevel.PROTECTED)
open class Message {
    fun send() {
        // 在类内部使用 logger
        log.info("Sending a message")
    }
}

fun main() {
    // 错误：logger 为 protected，在此处不可见
    Message.log.info("Sending a message")
}
```

在 Java 中，`AccessLevel.PROTECTED` 还允许从同一个软件包内进行访问。插件为 Java 类生成的声明保留了此行为。

Kotlin 没有软件包私有（package-private）可见性，因此 Kotlin 类上不支持 `AccessLevel.MODULE` 和 `AccessLevel.PACKAGE`。如果你使用它们，编译器会报告 `UNSUPPORTED_ACCESS_LEVEL` 错误。

### 多个注解 {id="multiple-annotations"}

你可以将多个 Lombok 注解应用于同一个 Kotlin 类，包括各自向伴生对象贡献声明的注解：

```kotlin
import lombok.AccessLevel
import lombok.NoArgsConstructor
import lombok.extern.java.Log

@Log(access = AccessLevel.PUBLIC)
@NoArgsConstructor(staticName = "make", force = true)
class Message(val id: Int, val text: String)

fun main() {
    // 使用由 @Log 生成的 logger
    Message.log.info("Creating a message")

    // 使用由 @NoArgsConstructor 生成的工厂方法
    val message = Message.make()

    println(message.id) // 0
}
```

在此示例中，`@Log` 和 `@NoArgsConstructor` 都会在 `Message` 类的伴生对象中生成声明，插件会生成包含它们两者的单个伴生对象。

## 与 kapt 结合使用 {id="using-with-kapt"}

默认情况下，[kapt](kapt.md) 编译器插件会运行所有注解处理器，并禁用 javac 的注解处理。要将 [Lombok](https://projectlombok.org/) 与 kapt 一起运行，需对 kapt 进行配置以保持 javac 的注解处理器正常工作。

如果你使用 Gradle，请在 `build.gradle(.kts)` 文件中添加该选项：

```groovy
kapt {
    keepJavacAnnotationProcessors = true
}
```

在 Maven 中，使用以下设置让 Lombok 随 Java 编译器一同启动：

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

如果注解处理器不依赖于 Lombok 生成的代码，Lombok 编译器插件可以与 [kapt](kapt.md) 一起正常工作。

查看 kapt 与 Lombok 编译器插件配合使用的示例测试项目：

* 使用 [Gradle](https://github.com/JetBrains/kotlin/tree/master/libraries/tools/kotlin-gradle-plugin-integration-tests/src/test/resources/testProject/lombokProject/yeskapt)。
* 使用 [Maven](https://github.com/kotlin-hands-on/kotlin-lombok-examples/tree/master/kotlin_lombok_maven/yeskapt)。

## 后续步骤 {id="what-s-next"}

有关 Lombok 库配置的更多信息，请参阅[官方文档](https://projectlombok.org/features/configuration)。