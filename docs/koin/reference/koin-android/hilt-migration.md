---
title: 从 Hilt 迁移
---

# 从 Hilt 迁移

本指南将指导您逐步将 Android 应用程序从 Dagger Hilt 迁移到 Koin：Gradle、`Application` 类、模块、绑定、ViewModel、入口点、限定符、Compose 以及测试。每个 Koin 示例均提供三种 Koin 风格；如果您不确定该选择哪一种，请阅读[选择您的风格](/docs/intro/choosing-your-style)。关于这两个框架的对比，请参阅 [Koin 对比 Hilt](/docs/intro/koin-vs-hilt)。

:::note
如需查看完整的真实项目迁移案例，请阅读[将 Now in Android 迁移到 Koin](https://blog.insert-koin.io/migrating-now-in-android-to-koin-annotations-2-3-67d252dbb97d)：Google 拥有 30 个 Gradle 模块的示例应用，已从 Hilt 迁移到 Koin Annotations。
:::

## 使用编码智能体进行迁移 {id="migrate-with-a-coding-agent"}

:::tip
来自 [Koin skills](/docs/tooling/ai-agents) 的 `di-migration` skill 会为您的编码智能体提供本页所述的步骤。它会逐个 Gradle 模块将您的应用程序从 Hilt 迁移到 Koin，并在迁移完最后一个模块之前保持 Hilt 与 Koin 并行运行。在处理完每个模块后，它会检查项目是否能成功构建，并验证迁移后的定义在运行时是否正常工作，随后在进入下一个模块前征求您的确认。

在 Claude Code 中：

```text
/plugin marketplace add InsertKoinIO/koin-skills
/plugin install koin@koin-skills
```

在其他智能体中（Node.js 22 或更高版本）：

```bash
npx skills add InsertKoinIO/koin-skills
```

然后向您的智能体提问：

```text
Migrate this project from Hilt to Koin
```

源码与发布版本：[GitHub 上的 Koin skills](https://github.com/InsertKoinIO/koin-skills)。
:::

## 概念映射 {id="concept-mapping"}

| Hilt | 编译器插件 DSL | 注解 | 构造函数 / 经典 DSL |
|------|---------------------|-------------|-------------|
| `@HiltAndroidApp` | `Application.onCreate()` 中的 `startKoin { }` | `@KoinApplication` + `startKoin<T>()` | `Application.onCreate()` 中的 `startKoin { }` |
| `@AndroidEntryPoint` | 不需要：`by inject()`、`by viewModel()` | 不需要 | 不需要 |
| `@Inject constructor` | `single<T>()` / `factory<T>()` | 类上的 `@Singleton` / `@Factory` | `singleOf(::T)` / `factoryOf(::T)` |
| `@Module` + `@InstallIn` | `module { }` | `@Module` + `@ComponentScan` | `module { }` |
| `@Provides` | `single { create(::fn) }` | 函数上的 `@Singleton` / `@Factory` | `single { ... }` |
| `@Binds` | `bind Interface::class` | 自动（超类型）或 `binds = [...]` | `bind Interface::class` |
| `@Singleton` | `single` | `@Singleton` / `@Single` | `single` |
| `@HiltViewModel` | `viewModel<T>()` | `@KoinViewModel` | `viewModelOf(::T)` |
| `@HiltWorker` | `worker<T>()` | `@KoinWorker` | `workerOf(::T)` |
| `@Named`、自定义 `@Qualifier` | `named("x")`、形参上的 `@Named` | `@Named`、自定义 `@Qualifier` | `named("x")` |
| `@ApplicationContext` | 由 `androidContext()` 提供的 `Context` 形参 | 相同 | `androidContext()` |
| `@AssistedInject` | 注入的形参 | `@InjectedParam` | 注入的形参 |
| 自有类中的 `@Inject` 字段 | 构造函数形参 | 构造函数形参 | 构造函数形参 |
| `@EntryPoint`（Hilt 无法注入的框架类） | 仅在该入口点使用 `KoinComponent` | 相同 | 相同 |
| `@HiltAndroidTest` | `KoinTestRule` | `KoinTestRule` | `KoinTestRule` |

### 作用域映射 {id="scope-mapping"}

| Hilt | Koin DSL | 注解 | 生命周期 |
|------|----------|-------------|----------|
| `@Singleton` (`SingletonComponent`) | `single` | `@Singleton` | 应用程序 |
| `@ActivityRetainedScoped` | `activityRetainedScope { }` | `@ActivityRetainedScope` | 在配置更改后存留 |
| `@ViewModelScoped` | `viewModelScope { }` | `@ViewModelScope` | ViewModel |
| `@ActivityScoped` | `activityScope { }` | `@ActivityScope` | Activity |
| `@FragmentScoped` | `fragmentScope { }` | `@FragmentScope` | Fragment |

作用域 DSL 和注解在 [Android 作用域](/docs/reference/koin-android/scope)中有详细说明。

## 步骤 1：Gradle {id="step-1-gradle"}

移除 Hilt 插件、`hilt-android` 和 `hilt-compiler`（kapt 或 KSP）。然后添加 Koin：

```kotlin
dependencies {
    implementation(platform("io.insert-koin:koin-bom:$koin_version"))
    implementation("io.insert-koin:koin-android")
    implementation("io.insert-koin:koin-androidx-compose") // if you use Compose
}
```

若要使用编译器插件 DSL 或注解，还需要应用 [Koin 编译器插件](/docs/setup/compiler-plugin)。它在 Kotlin 编译器内部运行，并为 Koin 替代 kapt 或 KSP。构件的完整列表请参阅 [Gradle 设置](/docs/setup/gradle)。

## 步骤 2：Application 类 {id="step-2-application-class"}

Hilt：

```kotlin
@HiltAndroidApp
class MyApplication : Application()
```

Koin：

<tabs group="koin-style">
<tab title="Compiler Plugin DSL" group-key="compiler-plugin">

```kotlin
class MyApplication : Application() {
    override fun onCreate() {
        super.onCreate()
        startKoin {
            androidLogger()
            androidContext(this@MyApplication)
            modules(appModule)
        }
    }
}
```

</tab>
<tab title="Annotations" group-key="annotations">

```kotlin
import org.koin.plugin.module.dsl.startKoin

@KoinApplication
class MyApplication : Application() {
    override fun onCreate() {
        super.onCreate()
        startKoin<MyApplication> {
            androidLogger()
            androidContext(this@MyApplication)
        }
    }
}
```

`@KoinApplication` 会加载每个带有 `@Configuration` 标记的模块。若要显式列出模块，请使用 `@KoinApplication(modules = [AppModule::class])`。

</tab>
<tab title="Constructor / Classic DSL" group-key="classic">

```kotlin
class MyApplication : Application() {
    override fun onCreate() {
        super.onCreate()
        startKoin {
            androidLogger()
            androidContext(this@MyApplication)
            modules(appModule)
        }
    }
}
```

</tab>
</tabs>

`androidContext()` 使 `Context` 可供每个定义使用。请参阅[在 Android 上启动 Koin](/docs/reference/koin-android/start)。

## 步骤 3：模块与 @Provides {id="step-3-modules-and-provides"}

Hilt：

```kotlin
@Module
@InstallIn(SingletonComponent::class)
object NetworkModule {

    @Provides
    @Singleton
    fun provideOkHttpClient(): OkHttpClient = OkHttpClient.Builder().build()

    @Provides
    @Singleton
    fun provideApiService(client: OkHttpClient): ApiService =
        Retrofit.Builder()
            .baseUrl("https://api.example.com")
            .client(client)
            .build()
            .create(ApiService::class.java)
}
```

Koin：

<tabs group="koin-style">
<tab title="Compiler Plugin DSL" group-key="compiler-plugin">

```kotlin
import org.koin.plugin.module.dsl.create

fun okHttpClient(): OkHttpClient = OkHttpClient.Builder().build()

fun apiService(client: OkHttpClient): ApiService =
    Retrofit.Builder()
        .baseUrl("https://api.example.com")
        .client(client)
        .build()
        .create(ApiService::class.java)

val networkModule = module {
    single { create(::okHttpClient) }
    single { create(::apiService) }
}
```

</tab>
<tab title="Annotations" group-key="annotations">

```kotlin
@Module
class NetworkModule {

    @Singleton
    fun okHttpClient(): OkHttpClient = OkHttpClient.Builder().build()

    @Singleton
    fun apiService(client: OkHttpClient): ApiService =
        Retrofit.Builder()
            .baseUrl("https://api.example.com")
            .client(client)
            .build()
            .create(ApiService::class.java)
}
```

</tab>
<tab title="Constructor / Classic DSL" group-key="classic">

```kotlin
val networkModule = module {
    single { OkHttpClient.Builder().build() }
    single {
        Retrofit.Builder()
            .baseUrl("https://api.example.com")
            .client(get())
            .build()
            .create(ApiService::class.java)
    }
}
```

</tab>
</tabs>

这里没有 `@InstallIn`：定义的生命周期取决于其类型（`single`、`factory`、`scoped`），而不是取决于它所安装到的组件。带有 `@Inject constructor` 的类将变为 `single<T>()` / `factory<T>()`、类上的注解，或 `singleOf(::T)`。关于库对象的更多内容，请参阅[定义](/docs/reference/koin-core/definitions#classes-you-dont-own)。

## 步骤 4：接口绑定 {id="step-4-interface-bindings"}

Hilt：

```kotlin
@Module
@InstallIn(SingletonComponent::class)
abstract class DataModule {
    @Binds
    @Singleton
    abstract fun bindUserRepository(impl: UserRepositoryImpl): UserRepository
}
```

Koin：

<tabs group="koin-style">
<tab title="Compiler Plugin DSL" group-key="compiler-plugin">

```kotlin
val dataModule = module {
    single<UserRepositoryImpl>() bind UserRepository::class
}
```

</tab>
<tab title="Annotations" group-key="annotations">

```kotlin
@Singleton
class UserRepositoryImpl(private val api: ApiService) : UserRepository
```

该类会绑定到其所有的超类型。若仅绑定其中一部分，请使用 `@Singleton(binds = [UserRepository::class])`。

</tab>
<tab title="Constructor / Classic DSL" group-key="classic">

```kotlin
val dataModule = module {
    singleOf(::UserRepositoryImpl) bind UserRepository::class
}
```

</tab>
</tabs>

## 步骤 5：ViewModel {id="step-5-viewmodels"}

Hilt：

```kotlin
@HiltViewModel
class UserViewModel @Inject constructor(
    private val repository: UserRepository,
    private val savedStateHandle: SavedStateHandle,
) : ViewModel()
```

Koin：

<tabs group="koin-style">
<tab title="Compiler Plugin DSL" group-key="compiler-plugin">

```kotlin
class UserViewModel(
    private val repository: UserRepository,
    private val savedStateHandle: SavedStateHandle,
) : ViewModel()

val appModule = module {
    viewModel<UserViewModel>()
}
```

</tab>
<tab title="Annotations" group-key="annotations">

```kotlin
@KoinViewModel
class UserViewModel(
    private val repository: UserRepository,
    private val savedStateHandle: SavedStateHandle,
) : ViewModel()
```

</tab>
<tab title="Constructor / Classic DSL" group-key="classic">

```kotlin
class UserViewModel(
    private val repository: UserRepository,
    private val savedStateHandle: SavedStateHandle,
) : ViewModel()

val appModule = module {
    viewModelOf(::UserViewModel)
}
```

</tab>
</tabs>

Koin 会将 `SavedStateHandle` 提供给 ViewModel 定义。在 Activity 或 Fragment 中，将 `by viewModels()` 替换为 `by viewModel()`。在 Compose 中，将 `hiltViewModel()` 替换为 `koinViewModel()`。请参阅 [Android ViewModel](/docs/reference/koin-android/viewmodel)。

## 步骤 6：Activity、Fragment 与其他入口点 {id="step-6-activities-fragments-and-other-entry-points"}

Hilt：

```kotlin
@AndroidEntryPoint
class MainActivity : ComponentActivity() {
    @Inject lateinit var analytics: Analytics
}
```

Koin：

```kotlin
class MainActivity : ComponentActivity() {
    private val analytics: Analytics by inject()
}
```

移除 `@AndroidEntryPoint`。在框架创建的 Activity、Fragment 以及其他 Android 组件中，带有 `@Inject lateinit var` 的字段将变为 `by inject()`（延迟）或 `get()`（立即）。这在每种风格中都是相同的。Service、BroadcastReceiver 以及其他组件在[入口点](/docs/reference/koin-android/entry-points)中有详细介绍。

在您自有的类（仓库、服务、用例、ViewModel）中，将 `@Inject` 字段移至构造函数形参中，并如[步骤 3](#step-3-modules-and-provides) 中所示声明该类。这些类绝不需要调用 `get()` 或 `by inject()`：

```kotlin
// Hilt: field injection in a class you own
class SyncService @Inject constructor() {
    @Inject lateinit var repository: UserRepository
}

// Koin: constructor injection
class SyncService(private val repository: UserRepository)
```

Hilt 的 `@EntryPoint` 适用于 Hilt 无法注入的框架类，例如 `ContentProvider` 或库回调。仅在这样的入口点处，实现 [KoinComponent](/docs/reference/koin-core/koin-component) 并调用 `by inject()`。切勿使用 `KoinComponent` 来替换应用程序类中的 `@Inject` 字段。

## 步骤 7：限定符 {id="step-7-qualifiers"}

Hilt：

```kotlin
@Qualifier
@Retention(AnnotationRetention.BINARY)
annotation class IoDispatcher

@Provides
@IoDispatcher
fun provideIoDispatcher(): CoroutineDispatcher = Dispatchers.IO

class SyncRepository @Inject constructor(
    @IoDispatcher private val dispatcher: CoroutineDispatcher,
)
```

Koin：

<tabs group="koin-style">
<tab title="Compiler Plugin DSL" group-key="compiler-plugin">

```kotlin
import org.koin.core.annotation.Named

class SyncRepository(
    @Named("io") private val dispatcher: CoroutineDispatcher,
)

val dispatcherModule = module {
    single<CoroutineDispatcher>(named("io")) { Dispatchers.IO }
    single<SyncRepository>()
}
```

</tab>
<tab title="Annotations" group-key="annotations">

保留您的限定符注解。Koin 会读取标记有 `@Qualifier` 的自定义注解（Koin 自己的、`jakarta.inject` 或 `javax.inject`）：

```kotlin
import javax.inject.Qualifier

@Qualifier
@Retention(AnnotationRetention.BINARY)
annotation class IoDispatcher

@Module
class DispatcherModule {
    @Singleton
    @IoDispatcher
    fun ioDispatcher(): CoroutineDispatcher = Dispatchers.IO
}

@Singleton
class SyncRepository(
    @IoDispatcher private val dispatcher: CoroutineDispatcher,
)
```

</tab>
<tab title="Constructor / Classic DSL" group-key="classic">

```kotlin
val dispatcherModule = module {
    single<CoroutineDispatcher>(named("io")) { Dispatchers.IO }
    single { SyncRepository(get(named("io"))) }
}
```

</tab>
</tabs>

类型限定符（`named<IoDispatcher>()`）及所有其他选项请参阅[限定符](/docs/reference/koin-core/qualifiers)。Hilt 的 `@ApplicationContext` 不需要限定符：`Context` 形参会直接接收传递给 `androidContext()` 的上下文。

## 步骤 8：Compose {id="step-8-compose"}

Hilt 需要一个入口点才能从 Composable 访问非 ViewModel 依赖项。Koin 则可直接解析它：

```kotlin
@Composable
fun UserScreen(viewModel: UserViewModel = koinViewModel()) {
    val analytics: Analytics = koinInject()
}
```

请参阅 [Koin for Compose](/docs/reference/koin-compose/compose)。

## 步骤 9：测试 {id="step-9-tests"}

Hilt：

```kotlin
@HiltAndroidTest
class UserRepositoryTest {
    @get:Rule
    val hiltRule = HiltAndroidRule(this)

    @Inject lateinit var repository: UserRepository

    @Before
    fun init() = hiltRule.inject()
}
```

Koin：

```kotlin
class UserRepositoryTest : KoinTest {

    @get:Rule
    val koinTestRule = KoinTestRule.create {
        modules(appModule, testModule)
    }

    private val repository: UserRepository by inject()
}
```

Hilt 的 `@TestInstallIn` 和 `@UninstallModules` 会变为在生产模块之后加载的测试模块。移除 `HiltTestApplication` 和 Hilt 测试运行程序。请参阅[单元测试](/docs/reference/koin-test/testing)和 [Android 插桩测试](/docs/reference/koin-android/instrumented-testing)。

## 使用 @Inject 渐进式迁移 {id="migrate-gradually-with-inject"}

配合注解使用时，编译器插件会读取 JSR-330 注解：在 `@ComponentScan` 覆盖的包中，带有 `@Inject constructor` 的类会成为 factory，带有 `@Singleton`（来自 `jakarta.inject` 或 `javax.inject`）注解的类会成为 single。您可以保持这些类不变，逐个 Gradle 模块进行迁移。请参阅 [JSR-330 注解](/docs/reference/koin-android/jsr330)。

## 多模块项目 {id="multi-module-projects"}

每个 Gradle 模块声明自己的 Koin 模块，而 app 模块在 `startKoin` 中加载所有这些模块。无需配置组件层次结构，也不需要用于跨模块访问的 `@EntryPoint`：`:feature:home` 中的定义可以使用该应用程序所加载的任何定义。

配合注解使用时，为每个特性模块类标记 `@Module`、`@ComponentScan` 和 `@Configuration`。app 模块中的 `@KoinApplication` 无需显式列出即可找到它们。

模块组织、可见性和特性模块在[多模块应用](/docs/reference/koin-android/multi-module)中有详细介绍。

## 常见模式 {id="common-patterns"}

### 辅助注入 {id="assisted-injection"}

Hilt 的 `@AssistedInject` 和 `@AssistedFactory` 会变为注入形参。调用方负责传递运行时值：

<tabs group="koin-style">
<tab title="Compiler Plugin DSL" group-key="compiler-plugin">

```kotlin
class UserDetailViewModel(
    @InjectedParam private val userId: String,
    private val repository: UserRepository,
) : ViewModel()

val appModule = module {
    viewModel<UserDetailViewModel>()
}
```

</tab>
<tab title="Annotations" group-key="annotations">

```kotlin
@KoinViewModel
class UserDetailViewModel(
    @InjectedParam private val userId: String,
    private val repository: UserRepository,
) : ViewModel()
```

</tab>
<tab title="Constructor / Classic DSL" group-key="classic">

```kotlin
class UserDetailViewModel(
    private val userId: String,
    private val repository: UserRepository,
) : ViewModel()

val appModule = module {
    viewModel { (userId: String) -> UserDetailViewModel(userId, get()) }
}
```

</tab>
</tabs>

```kotlin
val viewModel: UserDetailViewModel by viewModel { parametersOf("user-42") }
```

请参阅[注入形参](/docs/reference/koin-core/injection-parameters)。

### Lazy 与 Provider {id="lazy-and-provider"}

- `dagger.Lazy<T>`：使用 Kotlin `Lazy<T>` 构造函数形参，或在 Android 入口点中使用 `by inject()`（请参阅[注入](/docs/reference/koin-core/injection)）。
- `Provider<T>`：若要在自有类中每次调用时创建新实例，请使用[高级模式](/docs/reference/koin-core/advanced-patterns)中的 provider 模式。

### WorkManager {id="workmanager"}

`@HiltWorker` worker 会变成 `worker` 定义，`HiltWorkerFactory` 会变成 `startKoin` 中的 `workManagerFactory()`。请参阅 [WorkManager](/docs/reference/koin-android/workmanager)。

## 核对清单 {id="checklist"}

- [ ] Gradle：移除 Hilt 插件、`hilt-android` 和 `hilt-compiler`。添加 Koin，如果使用编译器插件也一并添加。如果不再有其他工具需要，请移除 kapt。
- [ ] Application：移除 `@HiltAndroidApp`，在 `onCreate()` 中通过 `androidContext()` 启动 Koin。
- [ ] 模块：将 `@Module` / `@InstallIn` / `@Provides` / `@Binds` 转换为 Koin 模块。
- [ ] ViewModel：移除 `@HiltViewModel`，声明它们，并使用 `by viewModel()` / `koinViewModel()`。
- [ ] 入口点：移除 `@AndroidEntryPoint`，在 Android 组件中使用 `by inject()`。将自有类中的 `@Inject` 字段移至构造函数形参。仅在 Koin 无法创建的框架类中将 `@EntryPoint` 替换为 `KoinComponent`。
- [ ] 限定符：保留自定义 `@Qualifier` 注解（注解风格）或切换为 `named()`。
- [ ] Worker：替换 `@HiltWorker` 和 `HiltWorkerFactory`。
- [ ] 测试：移除 `@HiltAndroidTest`、`HiltAndroidRule` 和 Hilt 测试运行程序，改用 `KoinTestRule`。
- [ ] 构建：使用编译器插件时，构建成功即意味着依赖图是完整的。未使用时，请添加 [verify()](/docs/reference/koin-test/verify) 测试。
- [ ] 运行：启动应用程序和测试套件。

## 故障排除 {id="troubleshooting"}

### NoDefinitionFoundException {id="nodefinitionfoundexception"}

Koin 找不到所请求类型的定义。请检查声明该定义的模块是否已在 `startKoin` 中加载（或被 `@Configuration` 找到），以及所请求的类型是否与已声明或绑定的类型相匹配。原本仅带有 `@Inject constructor` 并由 Hilt 注入的类也需要有对应的 Koin 定义，除非 `@ComponentScan` 通过其 JSR-330 注解自动拾取了它。

### 相同类型的两个定义导致获取到错误实例 {id="wrong-instance-with-two-definitions-of-the-same-type"}

使用 Hilt 时，缺少限定符会导致构建错误。而在 Koin 中，最后加载的定义会生效并覆盖先前的定义，除非您在启动 Koin 时设置了 `allowOverride(false)`。请为这两个定义以及各个注入点添加[限定符](/docs/reference/koin-core/qualifiers)。

### 循环依赖 {id="circular-dependency"}

两个类相互依赖。请重构以打破循环，或者使用 `Lazy<T>` 形参使其中一方延迟加载。编译器插件会在构建期报告循环依赖问题。更多信息请参阅[故障排除](/docs/reference/koin-core/troubleshooting)。

## 相关内容 {id="related"}

- [Koin 对比 Hilt](/docs/intro/koin-vs-hilt)：两个框架的区别。
- [JSR-330 注解](/docs/reference/koin-android/jsr330)：在迁移期间保留 `@Inject` 和 `@Singleton`。
- [在 Android 上启动 Koin](/docs/reference/koin-android/start)：`startKoin`、`androidContext()` 与日志记录。
- [Android 作用域](/docs/reference/koin-android/scope)：Activity、Fragment 和 ViewModel 作用域。
- [单元测试](/docs/reference/koin-test/testing)：替换 Hilt 测试规则。
- [编译时安全性](/docs/reference/koin-compiler/compile-safety)：编译器插件会检查哪些内容。