[//]: # (title: 上下文形参)

> 上下文形参取代了一项名为[上下文接收者](whatsnew1620.md#prototype-of-context-receivers-for-kotlin-jvm)的旧实验性功能。
> 您可以在[上下文形参的设计文档](https://github.com/Kotlin/KEEP/blob/master/proposals/context-parameters.md#summary-of-changes-from-the-previous-proposal)中了解它们的主要差异。
> 如需从上下文接收者迁移到上下文形参，您可以使用 IntelliJ IDEA 中的辅助支持，如相关[博客](https://blog.jetbrains.com/kotlin/2025/04/update-on-context-parameters/)中所述。
>
{style="tip"}

上下文形参允许函数和属性声明在其外围上下文中隐式可用的依赖项。

借助上下文形参，您无需在一组函数调用中手动传递共享且很少发生变化的值（例如服务或依赖项）。

要为属性和函数声明上下文形参，请使用 `context` 关键字并在其后加上形参列表，每个形参均声明为 `name: Type`。以下是一个依赖于 `UserService` 接口的示例：

```kotlin
// UserService 定义了上下文中所需的依赖项
interface UserService {
    fun log(message: String)
    fun findUserById(id: Int): String
}

// 声明一个带有上下文形参的函数
context(users: UserService)
fun outputMessage(message: String) {
    // 使用来自上下文的 log
    users.log("Log: $message")
}

// 声明一个带有上下文形参的属性
context(users: UserService)
val firstUser: String
    // 使用来自上下文的 findUserById    
    get() = users.findUserById(1)

fun main() {
    val users = object : UserService {
        override fun log(message: String) {
            println(message)
        }

        override fun findUserById(id: Int): String {
            return "User $id"
        }
    }

    context(users) {
        outputMessage("Looking up the first user")
        println(firstUser)
        // User 1
    }
}
```
{kotlin-runnable="true" kotlin-min-compiler-version="2.4"}

当您不需要直接引用该形参时，可以使用 `_` 作为上下文形参名称。匿名上下文形参仍可满足被调用函数所需的上下文形参，但您无法通过名称访问它。要显式访问其值，请使用 `contextOf<T>()`：

```kotlin
// 使用 "_" 作为上下文形参名称
context(_: UserService)
fun logWelcome() {
    // 匿名形参满足 outputMessage() 所需的 UserService 上下文形参
    outputMessage("Welcome!")

    // 显式检索 UserService 值
    contextOf<UserService>().log("Hi!")
}
```

## 上下文形参解析 {id="context-parameters-resolution"}

Kotlin 在调用站点通过在当前作用域中搜索匹配的上下文值来解析上下文形参。Kotlin 会按其类型进行匹配。如果同一作用域级别存在多个兼容的值，编译器将报告歧义：

```kotlin
// UserService 定义了上下文中所需的依赖项
interface UserService {
    fun log(message: String)
}

// 声明一个带有上下文形参的函数
context(users: UserService)
fun outputMessage(message: String) {
    users.log("Log: $message")
}

fun main() {
    // 实现 UserService 
    val serviceA = object : UserService {
        override fun log(message: String) = println("A: $message")
    }

    // 实现 UserService
    val serviceB = object : UserService {
        override fun log(message: String) = println("B: $message")
    }

    // serviceA 和 serviceB 在调用站点都与预期的 UserService 类型匹配
    context(serviceA, serviceB) {
        // 这将导致歧义错误
        outputMessage("This will not compile")
    }
}
```

### 显式传递上下文实参 {id="pass-context-arguments-explicitly"}
<primary-label ref="experimental-opt-in"/>

当重载仅因上下文形参而有所不同时，如果有多个匹配的上下文值可用，调用可能会产生歧义。

要消除歧义，请在调用站点显式传递上下文实参：

```kotlin
class EmailSender
class SmsSender

context(emailSender: EmailSender)
fun sendNotification() {
    println("Sent email notification")
}

context(smsSender: SmsSender)
fun sendNotification() {
    println("Sent SMS notification")
}

context(defaultEmailSender: EmailSender, defaultSmsSender: SmsSender)
fun notifyUser() {
    // 选择带有 EmailSender 上下文形参的重载
    sendNotification(emailSender = defaultEmailSender)

    // 选择带有 SmsSender 上下文形参的重载
    sendNotification(smsSender = defaultSmsSender)
}
```

您还可以使用显式上下文实参来减少某些函数调用中的嵌套：

* 对于单个调用，使用显式上下文实参可以使调用更易于阅读。
* 如果多个调用使用相同的上下文实参，请使用 `context()` 函数。

该功能处于[实验性阶段](components-stability.md#stability-levels-explained)。如需启用，请将以下编译器选项添加到您的构建文件中：

<tabs group="build-system">
<tab title="Gradle" group-key="gradle">

```kotlin
kotlin {
    compilerOptions {
        freeCompilerArgs.add("-Xexplicit-context-arguments")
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
                    <arg>-Xexplicit-context-arguments</arg>
                </args>
            </configuration>
        </plugin>
    </plugins>
</build>
```

</tab>
</tabs>

## 限制 {id="restrictions"}

上下文形参正在不断改进中，当前的一些限制包括：

* 构造函数不能声明上下文形参。
* 带有上下文形参的属性不能有支持字段或初始值设定项。
* 带有上下文形参的属性不能使用委托。

尽管存在这些限制，上下文形参仍通过简化的依赖注入、改进的 DSL 设计以及限定作用域的操作，简化了依赖项管理。