---
title: Hiltからの移行
---

# Hiltからの移行

このガイドでは、AndroidアプリをDagger HiltからKoinへ段階的に移行する方法を解説します。対象はGradle、`Application`クラス、モジュール、バインディング、ViewModel、エントリーポイント、クォリファイア（Qualifier）、Compose、そしてテストです。各Koinのサンプルは3つのKoinスタイルで記載されています。どれを選択すべきか迷った場合は、[スタイルの選択](/docs/intro/choosing-your-style)をお読みください。2つのフレームワークの比較については、[Koin vs Hilt](/docs/intro/koin-vs-hilt)をご覧ください。

:::note
実際のプロダクションコードに近い大規模な移行事例については、[Migrating Now in Android to Koin](https://blog.insert-koin.io/migrating-now-in-android-to-koin-annotations-2-3-67d252dbb97d)（30個のGradleモジュールを持つGoogleのサンプルアプリをHiltからKoin Annotationsに移行した解説）をお読みください。
:::

## コーディングエージェントを使った移行 {id="migrate-with-a-coding-agent"}

:::tip
[Koin skills](/docs/tooling/ai-agents)の`di-migration`スキルを使用すると、AIコーディングエージェントに本ページのステップを実行させることができます。Gradleモジュールごとに1つずつアプリをHiltからKoinへ移行し、最後のモジュールが移行し終わるまでHiltとKoinが共存して動作するようにします。モジュールごとにプロジェクトがビルドできるか、移行した定義がランタイムで動作するかを確認した上で、次のモジュールに進む前にユーザーに確認を求めます。

Claude Codeの場合:

```text
/plugin marketplace add InsertKoinIO/koin-skills
/plugin install koin@koin-skills
```

その他のエージェントの場合（Node.js 22以降）:

```bash
npx skills add InsertKoinIO/koin-skills
```

その後、エージェントに次のように依頼します:

```text
Migrate this project from Hilt to Koin
```

ソースコードおよびリリース: [GitHubのKoin skills](https://github.com/InsertKoinIO/koin-skills)。
:::

## 概念の対応関係 {id="concept-mapping"}

| Hilt | Compiler Plugin DSL | Annotations | Constructor / Classic DSL |
|------|---------------------|-------------|-------------|
| `@HiltAndroidApp` | `Application.onCreate()` 内の `startKoin { }` | `@KoinApplication` + `startKoin<T>()` | `Application.onCreate()` 内の `startKoin { }` |
| `@AndroidEntryPoint` | 不要: `by inject()`, `by viewModel()` | 不要 | 不要 |
| `@Inject constructor` | `single<T>()` / `factory<T>()` | クラス上の `@Singleton` / `@Factory` | `singleOf(::T)` / `factoryOf(::T)` |
| `@Module` + `@InstallIn` | `module { }` | `@Module` + `@ComponentScan` | `module { }` |
| `@Provides` | `single { create(::fn) }` | 関数上の `@Singleton` / `@Factory` | `single { ... }` |
| `@Binds` | `bind Interface::class` | 自動（スーパタイプ）または `binds = [...]` | `bind Interface::class` |
| `@Singleton` | `single` | `@Singleton` / `@Single` | `single` |
| `@HiltViewModel` | `viewModel<T>()` | `@KoinViewModel` | `viewModelOf(::T)` |
| `@HiltWorker` | `worker<T>()` | `@KoinWorker` | `workerOf(::T)` |
| `@Named`, カスタム `@Qualifier` | `named("x")`, パラメータ上の `@Named` | `@Named`, カスタム `@Qualifier` | `named("x")` |
| `@ApplicationContext` | `androidContext()` で提供される `Context` パラメータ | 同様 | `androidContext()` |
| `@AssistedInject` | 注入パラメータ（Injected parameters） | `@InjectedParam` | 注入パラメータ（Injected parameters） |
| 自作クラス内の `@Inject` フィールド | コンストラクタパラメータ | コンストラクタパラメータ | コンストラクタパラメータ |
| `@EntryPoint`（Hiltが注入できないフレームワーククラス） | そのエントリーポイントのみでの `KoinComponent` | 同様 | 同様 |
| `@HiltAndroidTest` | `KoinTestRule` | `KoinTestRule` | `KoinTestRule` |

### スコープの対応関係 {id="scope-mapping"}

| Hilt | Koin DSL | Annotations | ライフタイム |
|------|----------|-------------|----------|
| `@Singleton` (`SingletonComponent`) | `single` | `@Singleton` | アプリケーション |
| `@ActivityRetainedScoped` | `activityRetainedScope { }` | `@ActivityRetainedScope` | Configurationの変更をまたいで存続 |
| `@ViewModelScoped` | `viewModelScope { }` | `@ViewModelScope` | ViewModel |
| `@ActivityScoped` | `activityScope { }` | `@ActivityScope` | Activity |
| `@FragmentScoped` | `fragmentScope { }` | `@FragmentScope` | Fragment |

スコープのDSLとアノテーションについては、[Android Scopes](/docs/reference/koin-android/scope)で解説しています。

## ステップ 1: Gradle {id="step-1-gradle"}

Hiltプラグイン、`hilt-android`、および `hilt-compiler`（kaptまたはKSP）を削除します。その後、Koinを追加します:

```kotlin
dependencies {
    implementation(platform("io.insert-koin:koin-bom:$koin_version"))
    implementation("io.insert-koin:koin-android")
    implementation("io.insert-koin:koin-androidx-compose") // Composeを使用する場合
}
```

Compiler Plugin DSLまたはアノテーションを使用する場合は、[Koin Compiler Plugin](/docs/setup/compiler-plugin)も適用します。これはKotlinコンパイラ内で動作し、Koin用のkaptやKSPを置き換えます。アーティファクトの完全な一覧は[Gradleのセットアップ](/docs/setup/gradle)にあります。

## ステップ 2: Applicationクラス {id="step-2-application-class"}

Hilt:

```kotlin
@HiltAndroidApp
class MyApplication : Application()
```

Koin:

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

`@KoinApplication`は、`@Configuration`でタグ付けされたすべてのモジュールを読み込みます。明示的にモジュールをリストする場合は、`@KoinApplication(modules = [AppModule::class])`を使用します。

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

`androidContext()`によって、すべての定義で`Context`が利用可能になります。[AndroidでのKoinの起動](/docs/reference/koin-android/start)を参照してください。

## ステップ 3: モジュールと @Provides {id="step-3-modules-and-provides"}

Hilt:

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

Koin:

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

`@InstallIn`はありません。定義のライフタイムは、インストールされているコンポーネントからではなく、その定義の型（`single`、`factory`、`scoped`）によって決まります。`@Inject constructor`を持つクラスは、`single<T>()` / `factory<T>()`、クラス上のアノテーション、または`singleOf(::T)`に置き換えます。ライブラリオブジェクトの詳細は[定義](/docs/reference/koin-core/definitions#classes-you-dont-own)を参照してください。

## ステップ 4: インターフェースのバインディング {id="step-4-interface-bindings"}

Hilt:

```kotlin
@Module
@InstallIn(SingletonComponent::class)
abstract class DataModule {
    @Binds
    @Singleton
    abstract fun bindUserRepository(impl: UserRepositoryImpl): UserRepository
}
```

Koin:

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

クラスはすべてのスーパタイプにバインドされます。一部のみをバインドする場合は、`@Singleton(binds = [UserRepository::class])`を使用します。

</tab>
<tab title="Constructor / Classic DSL" group-key="classic">

```kotlin
val dataModule = module {
    singleOf(::UserRepositoryImpl) bind UserRepository::class
}
```

</tab>
</tabs>

## ステップ 5: ViewModel {id="step-5-viewmodels"}

Hilt:

```kotlin
@HiltViewModel
class UserViewModel @Inject constructor(
    private val repository: UserRepository,
    private val savedStateHandle: SavedStateHandle,
) : ViewModel()
```

Koin:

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

KoinはViewModelの定義に`SavedStateHandle`を提供します。ActivityまたはFragmentでは、`by viewModels()`を`by viewModel()`に置き換えます。Composeでは、`hiltViewModel()`を`koinViewModel()`に置き換えます。[Android ViewModel](/docs/reference/koin-android/viewmodel)を参照してください。

## ステップ 6: Activity、Fragment、その他のエントリーポイント {id="step-6-activities-fragments-and-other-entry-points"}

Hilt:

```kotlin
@AndroidEntryPoint
class MainActivity : ComponentActivity() {
    @Inject lateinit var analytics: Analytics
}
```

Koin:

```kotlin
class MainActivity : ComponentActivity() {
    private val analytics: Analytics by inject()
}
```

`@AndroidEntryPoint`を削除します。フレームワークが生成するActivity、Fragment、その他のAndroidコンポーネントでは、`@Inject lateinit var`のフィールドを`by inject()`（遅延）または`get()`（即時）に置き換えます。これはどのスタイルでも同様です。ServiceやBroadcastReceiverなどのコンポーネントについては、[エントリーポイント](/docs/reference/koin-android/entry-points)で扱っています。

自身で作成したクラス（リポジトリ、サービス、ユースケース、ViewModel）では、`@Inject`フィールドをコンストラクタパラメータに移動し、[ステップ 3](#step-3-modules-and-provides)のようにクラスを宣言します。これらのクラスから`get()`や`by inject()`を呼び出すことはありません:

```kotlin
// Hilt: 自作クラスでのフィールドインジェクション
class SyncService @Inject constructor() {
    @Inject lateinit var repository: UserRepository
}

// Koin: コンストラクタインジェクション
class SyncService(private val repository: UserRepository)
```

Hiltの`@EntryPoint`は、`ContentProvider`やライブラリのコールバックなど、Hiltが注入できないフレームワーククラスのために存在します。そのようなエントリーポイントに限り、[KoinComponent](/docs/reference/koin-core/koin-component)を実装して`by inject()`を呼び出します。アプリアーキテクチャ内の通常のクラスで`@Inject`フィールドを置き換えるために`KoinComponent`を使用しないでください。

## ステップ 7: クォリファイア（Qualifier） {id="step-7-qualifiers"}

Hilt:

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

Koin:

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

クォリファイアアノテーションをそのまま保持できます。Koinは、`@Qualifier`（Koin独自のもの、`jakarta.inject`、または`javax.inject`）でマークされたカスタムアノテーションを解釈します:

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

型クォリファイア（`named<IoDispatcher>()`）やその他すべてのオプションについては、[クォリファイア](/docs/reference/koin-core/qualifiers)を参照してください。Hiltの`@ApplicationContext`にクォリファイアは不要です。`Context`パラメータには、`androidContext()`に渡されたコンテキストが注入されます。

## ステップ 8: Compose {id="step-8-compose"}

HiltではComposableからViewModel以外の依存関係にアクセスするためにエントリーポイントが必要ですが、Koinでは直接解決できます:

```kotlin
@Composable
fun UserScreen(viewModel: UserViewModel = koinViewModel()) {
    val analytics: Analytics = koinInject()
}
```

[Koin for Compose](/docs/reference/koin-compose/compose)を参照してください。

## ステップ 9: テスト {id="step-9-tests"}

Hilt:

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

Koin:

```kotlin
class UserRepositoryTest : KoinTest {

    @get:Rule
    val koinTestRule = KoinTestRule.create {
        modules(appModule, testModule)
    }

    private val repository: UserRepository by inject()
}
```

Hiltの`@TestInstallIn`や`@UninstallModules`は、本番モジュールの後に読み込まれるテストモジュールに置き換わります。`HiltTestApplication`とHiltのテストランナーを削除します。[ユニットテスト](/docs/reference/koin-test/testing)および[Android計装テスト](/docs/reference/koin-android/instrumented-testing)を参照してください。

## @Inject による段階的移行 {id="migrate-gradually-with-inject"}

Annotationsスタイルでは、Compiler PluginがJSR-330アノテーションを読み取ります。`@ComponentScan`の対象パッケージ内では、`@Inject constructor`を持つクラスはfactoryになり、`@Singleton`（`jakarta.inject`または`javax.inject`）でアノテーションされたクラスはsingleになります。これらのクラスを変更せずに残し、Gradleモジュール単位で段階的に移行できます。[JSR-330 アノテーション](/docs/reference/koin-android/jsr330)を参照してください。

## マルチモジュールプロジェクト {id="multi-module-projects"}

各Gradleモジュールが独自のKoinモジュールを宣言し、アプリモジュールがそれらすべてを`startKoin`で読み込みます。設定すべきコンポーネント階層はなく、モジュール間アクセスのための`@EntryPoint`も不要です。`:feature:home`の定義は、アプリによって読み込まれた任意の定義を使用できます。

Annotationsスタイルでは、各フィーチャーモジュールのクラスに`@Module`、`@ComponentScan`、および`@Configuration`を付与します。アプリモジュールの`@KoinApplication`は、それらを明示的に列挙することなく自動で検出します。

モジュールの構成、可視性、およびフィーチャーモジュールについては、[マルチモジュールアプリ](/docs/reference/koin-android/multi-module)で解説しています。

## 一般的なパターン {id="common-patterns"}

### アシステッドインジェクション（Assisted injection） {id="assisted-injection"}

Hiltの`@AssistedInject`と`@AssistedFactory`は、注入パラメータ（injected parameters）になります。呼び出し元が実行時の値を渡します:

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

[注入パラメータ](/docs/reference/koin-core/injection-parameters)を参照してください。

### Lazy と Provider {id="lazy-and-provider"}

- `dagger.Lazy<T>`: Kotlinの`Lazy<T>`コンストラクタパラメータを使用するか、Androidエントリーポイントで`by inject()`を使用します（[インジェクション](/docs/reference/koin-core/injection)を参照）。
- `Provider<T>`: 自作クラスから呼び出されるたびに新しいインスタンスを生成するには、[高度なパターン](/docs/reference/koin-core/advanced-patterns)にあるプロバイダパターンを使用します。

### WorkManager {id="workmanager"}

`@HiltWorker`のWorkerは`worker`定義になり、`HiltWorkerFactory`は`startKoin`内の`workManagerFactory()`になります。[WorkManager](/docs/reference/koin-android/workmanager)を参照してください。

## チェックリスト {id="checklist"}

- [ ] Gradle: Hiltプラグイン、`hilt-android`、`hilt-compiler`を削除。Koinを追加し、利用する場合はCompiler Pluginも追加。他に必要とするものがなければkaptを削除。
- [ ] Application: `@HiltAndroidApp`を削除し、`onCreate()`内で`androidContext()`を指定してKoinを起動。
- [ ] モジュール: `@Module` / `@InstallIn` / `@Provides` / `@Binds`をKoinモジュールに変換。
- [ ] ViewModel: `@HiltViewModel`を削除してKoin定義を宣言し、`by viewModel()` / `koinViewModel()`を使用。
- [ ] エントリーポイント: `@AndroidEntryPoint`を削除し、Androidコンポーネント内では`by inject()`を使用。自作クラスの`@Inject`フィールドをコンストラクタパラメータに移動。Koinが生成できないフレームワーククラスでのみ、`@EntryPoint`を`KoinComponent`に置き換え。
- [ ] クォリファイア: カスタム`@Qualifier`アノテーションを維持（Annotationsスタイル）、または`named()`に切り替え。
- [ ] Worker: `@HiltWorker`と`HiltWorkerFactory`を置き換え。
- [ ] テスト: `@HiltAndroidTest`、`HiltAndroidRule`、Hiltテストランナーを削除し、`KoinTestRule`を使用。
- [ ] ビルド: Compiler Pluginを使用している場合、ビルドの成功は依存関係グラフが完全であることを意味します。使用していない場合は、[verify()](/docs/reference/koin-test/verify)テストを追加。
- [ ] 実行: アプリとテストスイートを起動して確認。

## トラブルシューティング {id="troubleshooting"}

### NoDefinitionFoundException {id="nodefinitionfoundexception"}

リクエストされた型に対する定義がKoinに存在しません。その型を宣言しているモジュールが`startKoin`で読み込まれているか（あるいは`@Configuration`によって検出されているか）、およびリクエストされた型が宣言またはバインドされた型と一致しているかを確認してください。`@Inject constructor`のみを持ち、Hiltによって注入されていたクラスは、`@ComponentScan`がJSR-330アノテーション経由で検出しない限り、Koinの定義も必要です。

### 同一の型に対して2つの定義がある場合の誤ったインスタンス {id="wrong-instance-with-two-definitions-of-the-same-type"}

Hiltではクォリファイアの指定漏れはビルドエラーになりますが、Koinでは`allowOverride(false)`でKoinを起動しない限り、最後に読み込まれた定義が優先されます。両方の定義と注入ポイントに[クォリファイア](/docs/reference/koin-core/qualifiers)を追加してください。

### 循環依存（Circular dependency） {id="circular-dependency"}

2つのクラスが相互に依存しています。リファクタリングして循環を解消するか、一方を`Lazy<T>`パラメータにして遅延初期化します。Compiler Pluginを使用している場合はビルド時に循環が報告されます。詳細は[トラブルシューティング](/docs/reference/koin-core/troubleshooting)を参照してください。

## 関連情報 {id="related"}

- [Koin vs Hilt](/docs/intro/koin-vs-hilt): 2つのフレームワークの違い。
- [JSR-330 アノテーション](/docs/reference/koin-android/jsr330): 移行中に`@Inject`と`@Singleton`を維持する方法。
- [AndroidでのKoinの起動](/docs/reference/koin-android/start): `startKoin`、`androidContext()`、およびロギング。
- [Android Scopes](/docs/reference/koin-android/scope): Activity、Fragment、ViewModelのスコープ。
- [ユニットテスト](/docs/reference/koin-test/testing): Hiltテストルールの置き換え。
- [コンパイル時の安全性](/docs/reference/koin-compiler/compile-safety): Compiler Pluginが検証する内容。