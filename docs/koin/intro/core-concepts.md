---
title: 核心概念
---

# 核心概念

本页通过逐步构建一个小型示例，解释所有其他页面背后的概念：定义、模块、Koin 容器、注入、作用域、限定符和编译时检查。每个小节都简明扼要，并链接到包含详细信息的对应页面。本文假设你已了解什么是依赖注入（参见[什么是依赖注入？](/docs/intro/what-is-dependency-injection)）。

代码示例分为三个标签页：Compiler Plugin DSL、Annotations、Constructor / Classic DSL。选择你偏好的风格即可，该选择适用于所有页面。如果你不确定该使用哪种风格，请阅读[选择你的风格](/docs/intro/choosing-your-style)。

## 示例 {id="the-example"}

三个普通的 Kotlin 类。每一个类都在其构造函数中接收所需的依赖，并且对 Koin 一无所知：

```kotlin
class ApiService

class UserRepository(private val api: ApiService)

class UserViewModel(private val repository: UserRepository) : ViewModel()
```

Koin 的职责就是创建 `ApiService`，将其传递给 `UserRepository`，再将后者传递给 `UserViewModel`，无需你手动编写装配代码。

## 定义 {id="definition"}

**定义**会告诉 Koin 如何创建某个类型以及该实例保留多长时间：

<tabs group="koin-style">
<tab title="Compiler Plugin DSL" group-key="compiler-plugin">

```kotlin
single<ApiService>()
single<UserRepository>()
viewModel<UserViewModel>()
```

</tab>
<tab title="Annotations" group-key="annotations">

```kotlin
@Singleton
class ApiService

@Singleton
class UserRepository(private val api: ApiService)

@KoinViewModel
class UserViewModel(private val repository: UserRepository) : ViewModel()
```

</tab>
<tab title="Constructor / Classic DSL" group-key="classic">

```kotlin
singleOf(::ApiService)
singleOf(::UserRepository)
viewModelOf(::UserViewModel)
```

</tab>
</tabs>

关键字用于设置生命周期。`single` 会在整个容器中保留一个实例。`factory` 则在每次请求时创建一个新实例。`viewModel` 遵循 ViewModel 生命周期。Koin 读取 `UserRepository` 的构造函数，发现其需要一个 `ApiService`，随后从容器中将其解析出来。

详细信息：[定义](/docs/reference/koin-core/definitions)。

## 模块 {id="module"}

**模块**用于对定义进行分组。通常每个功能或每一层会对应一个模块：

<tabs group="koin-style">
<tab title="Compiler Plugin DSL" group-key="compiler-plugin">

```kotlin
import org.koin.dsl.module
import org.koin.plugin.module.dsl.*

val appModule = module {
    single<ApiService>()
    single<UserRepository>()
    viewModel<UserViewModel>()
}
```

</tab>
<tab title="Annotations" group-key="annotations">

```kotlin
@Module
@ComponentScan("com.example.app")
class AppModule
```

`@ComponentScan` 会收集包 `com.example.app` 及其子包中的所有带注解的类。

</tab>
<tab title="Constructor / Classic DSL" group-key="classic">

```kotlin
import org.koin.dsl.module
import org.koin.core.module.dsl.*

val appModule = module {
    singleOf(::ApiService)
    singleOf(::UserRepository)
    viewModelOf(::UserViewModel)
}
```

</tab>
</tabs>

模块仅仅是一个描述。在 Koin 启动且有人请求实例之前，任何对象都不会被创建。模块可以包含其他模块，因此大型应用通常是由小型模块组成的树状结构。

详细信息：[模块](/docs/reference/koin-core/modules)。

## Koin 容器 {id="the-koin-container"}

`startKoin` 用于创建**容器**（一个 `KoinApplication`）并将模块加载到其中。你只需在应用的入口点调用它一次：

<tabs group="koin-style">
<tab title="Compiler Plugin DSL" group-key="compiler-plugin">

```kotlin
fun main() {
    startKoin {
        modules(appModule)
    }
}
```

</tab>
<tab title="Annotations" group-key="annotations">

```kotlin
import org.koin.plugin.module.dsl.startKoin

@KoinApplication(modules = [AppModule::class])
class MyApp

fun main() {
    startKoin<MyApp>()
}
```

</tab>
<tab title="Constructor / Classic DSL" group-key="classic">

```kotlin
fun main() {
    startKoin {
        modules(appModule)
    }
}
```

</tab>
</tabs>

在 Android 上，你可以在 `Application.onCreate()` 中调用它，并通过 `androidContext(this)` 传入 Android 上下文。容器持有这些定义以及迄今为止已创建的实例。`stopKoin()` 会关闭容器并释放每一个 `single`。

详细信息：[启动 Koin](/docs/reference/koin-core/starting-koin) 以及 [在 Android 上启动 Koin](/docs/reference/koin-android/start)。

## 注入 {id="injection"}

对象获取其依赖项的方式有两种。

**构造函数注入**：依赖项作为构造函数形参传入，Koin 在创建对象时提供该依赖项。本示例中的 `UserRepository` 和 `UserViewModel` 已经采用了这种方式。这是默认做法：类保持为纯粹的 Kotlin 代码，你可以通过使用虚假实现（fakes）调用构造函数来进行测试。

**从容器中检索**：某些类是由框架创建的，而非由 Koin 创建（如 Android 的 `Activity`、Composable、Ktor 路由）。它们通过 `get()`（立即）或 `inject()`（延迟加载，在首次访问时）向容器请求依赖：

```kotlin
import org.koin.androidx.viewmodel.ext.android.viewModel

class UserActivity : AppCompatActivity() {
    private val viewModel: UserViewModel by viewModel()
}
```

```kotlin
import org.koin.compose.viewmodel.koinViewModel

@Composable
fun UserScreen(viewModel: UserViewModel = koinViewModel()) {
    ...
}
```

检索方式在所有风格中都是一致的。建议仅在这些入口点使用检索：其之下的所有内容均使用构造函数注入。

详细信息：[检索依赖项](/docs/reference/koin-core/injection)、[Android 入口点](/docs/reference/koin-android/entry-points)、[适用于 Compose 的 Koin](/docs/reference/koin-compose/compose)。

## 依赖图 {id="the-graph"}

综合来看，容器中保存了如下依赖图：

```text
startKoin
  └── appModule
        ├── single     ApiService
        ├── single     UserRepository  ── needs ── ApiService
        └── viewModel  UserViewModel   ── needs ── UserRepository

UserActivity ── by viewModel() ──> UserViewModel
```

当 `UserActivity` 请求 `UserViewModel` 时，Koin 会先创建 `ApiService`（单例一次），然后创建 `UserRepository`（单例一次），最后创建绑定到该 Activity 的 ViewModel 生命周期的 `UserViewModel`。

## 作用域 {id="scope"}

`single` 的生命周期与容器相同，`factory` 的生命周期与调用方持有它的时长相同。**作用域**则介于两者之间：实例的生命周期与外部特定事物绑定，例如用户会话、屏幕或请求。

假设 `CartRepository` 仅应在用户处于登录状态时存在：

<tabs group="koin-style">
<tab title="Compiler Plugin DSL" group-key="compiler-plugin">

```kotlin
class UserSession
class CartRepository(private val api: ApiService)

val sessionModule = module {
    scope<UserSession> {
        scoped<CartRepository>()
    }
}
```

</tab>
<tab title="Annotations" group-key="annotations">

```kotlin
class UserSession

@Scope(UserSession::class)
@Scoped
class CartRepository(private val api: ApiService)
```

</tab>
<tab title="Constructor / Classic DSL" group-key="classic">

```kotlin
class UserSession
class CartRepository(private val api: ApiService)

val sessionModule = module {
    scope<UserSession> {
        scopedOf(::CartRepository)
    }
}
```

</tab>
</tabs>

你可以在会话开始时打开该作用域，并在会话结束时将其关闭：

```kotlin
// 在 KoinComponent 内部
val sessionScope = getKoin().createScope<UserSession>("session-42")
val cart: CartRepository = sessionScope.get()

sessionScope.close() // 释放 CartRepository
```

作用域内的定义可以使用根容器中的定义（如此处的 `ApiService`）。在 Android 上，Koin 为 Activity、Fragment 和 ViewModel 提供了现成的作用域，因此你几乎不需要手动创建作用域。

详细信息：[作用域](/docs/reference/koin-core/scopes) 以及 [Android 作用域](/docs/reference/koin-android/scope)。

## 限定符 {id="qualifier"}

Koin 通过类型查找定义。当两个定义提供相同的类型时，**限定符**可为每个定义指定一个名称：

<tabs group="koin-style">
<tab title="Compiler Plugin DSL" group-key="compiler-plugin">

```kotlin
interface NetworkClient

@Named("auth")
class AuthClient : NetworkClient

@Named("public")
class PublicClient : NetworkClient

class UserRepository(@Named("auth") private val client: NetworkClient)

val networkModule = module {
    single<AuthClient>() bind NetworkClient::class
    single<PublicClient>() bind NetworkClient::class
    single<UserRepository>()
}
```

</tab>
<tab title="Annotations" group-key="annotations">

```kotlin
@Singleton
@Named("auth")
class AuthClient : NetworkClient

@Singleton
@Named("public")
class PublicClient : NetworkClient

@Singleton
class UserRepository(@Named("auth") private val client: NetworkClient)
```

</tab>
<tab title="Constructor / Classic DSL" group-key="classic">

```kotlin
val networkModule = module {
    single<NetworkClient>(named("auth")) { AuthClient() }
    single<NetworkClient>(named("public")) { PublicClient() }
    single { UserRepository(get(named("auth"))) }
}
```

</tab>
</tabs>

详细信息：[限定符](/docs/reference/koin-core/qualifiers)。

## 编译时检查 {id="compile-time-checks"}

如果不使用编译器插件（Compiler Plugin），缺失定义的问题只会在代码运行时暴露：`get()` 会抛出 `NoDefinitionFoundException`。而使用 [Koin 编译器插件](/docs/intro/koin-compiler-plugin)时，同样的错误会导致构建失败。如果你从 `appModule` 中移除 `single<ApiService>()`，编译将会停止并报错：

```text
[Koin][KOIN-D001] Missing dependency: ApiService
  required by: UserRepository (parameter 'api')
  in module: ...
```

该插件会在每个入口点（`startKoin`、`@KoinApplication`、Ktor 的 `install(Koin)`）以及每次调用 `get()`、`inject()` 或 `koinViewModel()` 时检查完整的依赖图。在使用 Constructor 或 Classic DSL 且未引入插件时，你可以通过单元测试中的 `verify()` 获得类似的检查。

详细信息：[编译时安全](/docs/reference/koin-compiler/compile-safety)、[验证你的 Koin 配置](/docs/reference/koin-test/verify)。

## 相关内容 {id="related"}

- [选择你的风格](/docs/intro/choosing-your-style)：使用哪种声明风格。
- [安装配置](/docs/setup)：将 Koin 和编译器插件添加到你的构建中。
- [教程](/docs/quickstart/kotlin)：结合这些概念构建一个完整的应用。
- [定义](/docs/reference/koin-core/definitions)：详细了解每种定义类型。
- [作用域](/docs/reference/koin-core/scopes)：除 single 和 factory 之外的生命周期。