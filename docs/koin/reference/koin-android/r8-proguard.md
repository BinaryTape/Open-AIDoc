---
title: R8 / ProGuard
---

# R8 / ProGuard

本页说明了当 R8 或 ProGuard 压缩和混淆您的应用时 Koin 的行为方式：Koin 附带了哪些规则，以及您仍需要在自己的规则中保留哪些类。在大多数 Android 应用中，您无需为 Koin 添加任何规则。

## 您需要为 Koin 配置 ProGuard 规则吗？ {id="do-you-need-proguard-rules-for-koin"}

不需要。Koin 通过调用类的构造函数来创建类，而不是通过反射。`get<T>()`、`inject<T>()` 以及构造函数 DSL 构建器（`singleOf`、`factoryOf`、`viewModelOf`）将类型作为具化泛型传递，因此在编译时便已确定。在 Android 和 JVM 上，Koin 以 `Class.getName()` 作为其注册表的键，这在 R8 重命名类时也能保持一致。

您不需要为了 Koin 保留定义、ViewModel 或它们的构造函数。Koin 所需的规则已包含在其 Android 库内部，并会自动应用。

## Koin 附带的规则 {id="rules-shipped-with-koin"}

每个 Koin Android 库 (AAR) 都附带一个 `consumer-rules.pro` 文件。Android Gradle 插件会将其应用到您的应用中。

| 构件 | 规则 | 原因 |
|----------|------|-----|
| `koin-android`, `koin-core-viewmodel`, `koin-compose-viewmodel`, `koin-androidx-workmanager` | `-dontwarn org.koin.**` | 忽略关于 Koin 内部机制的 R8 警告 |
| `koin-androidx-startup` | 保留 `KoinInitializer` 以及实现 `KoinStartup` 的类 | `AndroidManifest.xml` 按名称引用了初始化程序 |

这些规则均不会保留您自己的类。

## 您必须保留的内容 {id="what-you-must-keep"}

这些类是由 Android 或某个库按名称加载的，而不是通过 Koin 的解析来加载：

- 由 `KoinFragmentFactory` 创建的 Fragment：该工厂按类名加载每个 Fragment。请保留您的 Fragment 子类。大多数应用已经通过 `@Keep`、布局引用或 AndroidX 规则保留了它们。
- WorkManager Worker：WorkManager 按名称创建 `ListenableWorker` 子类，而 `androidx.work` 附带了保留它们的规则。您无需为 Koin 添加任何内容。
- 保存的状态（Saved state）：放入 `SavedStateHandle` 的值必须在进程终止后依然存活，就像任何保存的状态一样。请保留您自己的 `@Parcelize` 和 `Serializable` 类：

```proguard
# 您自己的 saved-state 类
-keep class com.example.** implements android.os.Parcelable { *; }
```

## SavedStateHandle 崩溃是由 R8 引起的吗？ {id="is-a-savedstatehandle-crash-caused-by-r8"}

不是。间歇性发生的 `No definition found for type 'androidx.lifecycle.SavedStateHandle'` 崩溃（[koin#2044](https://github.com/InsertKoinIO/koin/issues/2044)）常被归咎于 R8 移除了 Koin 的 ViewModel 反射。Koin 不使用反射来创建 ViewModel，因此在 ViewModel 上添加 `-keep` 规则并不会改变 Koin 解析它的方式。

原因在于 `SavedStateHandle` 是何时被请求的。Koin 从传递给 ViewModel 工厂的 `CreationExtras` 中构建它，因此它仅在 ViewModel 创建期间存在。请在 ViewModel 构造函数中请求它，切勿延迟获取或在构造完成之后请求：

```kotlin
// 正常工作：在创建 ViewModel 时解析
class UserViewModel(private val handle: SavedStateHandle) : ViewModel()

// 失败：当 lazy 块运行时，CreationExtras 已经不存在了
class UserViewModel(private val koin: Koin) : ViewModel() {
    val handle by lazy { koin.get<SavedStateHandle>() }
}
```

如果您在 `viewModelScope { }` 内声明 ViewModel 或作用域定义，请启用 `viewModelScopeFactory()` 选项，以便 Koin 能够创建每个 ViewModel 的作用域：

```kotlin
import org.koin.core.option.viewModelScopeFactory

startKoin {
    options(viewModelScopeFactory())
    modules(appModule)
}
```

有关如何注入 `SavedStateHandle` 的内容请参见 [ViewModel](/docs/reference/koin-core/viewmodel#savedstatehandle)，ViewModel 作用域请参见 [Android Scopes](/docs/reference/koin-android/scope#viewmodel-scope)。

## 非 Android 目标平台 (JS, WASM, Native) {id="non-android-targets-js-wasm-native"}

Koin 用作注册表键的类型名称取决于具体平台：

- Android 和 JVM：`Class.getName()`，在 R8 处理下保持一致。
- Kotlin/Native：`KClass.qualifiedName`。
- Kotlin/JS 和 WASM：`KClass.simpleName`。

在 Kotlin/JS、WASM 和 Native 上，激进的名称缩小可能会改变 Koin 区分类型的方式。当您压缩混淆这些目标平台时，请使用[限定符 (qualifiers)](/docs/reference/koin-core/qualifiers)（`named("...")`），而不是依赖类名。

## 相关内容 {id="related"}

- [ViewModel](/docs/reference/koin-core/viewmodel)：声明 ViewModel 并注入 `SavedStateHandle`。
- [Android Scopes](/docs/reference/koin-android/scope)：ViewModel 作用域与 `viewModelScopeFactory()` 选项。
- [Qualifiers](/docs/reference/koin-core/qualifiers)：使用 `named()` 区分相同类型的定义。
- [Android Best Practices](/docs/reference/koin-android/best-practices)：避免内存泄漏并在 Android 上调试 Koin。