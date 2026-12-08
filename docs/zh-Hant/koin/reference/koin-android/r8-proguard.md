---
title: R8 / ProGuard
---

# R8 / ProGuard

本頁面說明當 R8 或 ProGuard 壓縮與混淆您的應用程式時 Koin 的行為方式：Koin 隨附哪些規則，以及您仍需在自己的規則中保留哪些類別。在大多數 Android 應用程式中，您無需為 Koin 新增任何規則。

## 您需要為 Koin 設定 ProGuard 規則嗎？ {id="do-you-need-proguard-rules-for-koin"}

不需要。Koin 是透過呼叫類別的建構函式來建立類別，而非透過反射。`get<T>()`、`inject<T>()` 以及建構函式 DSL 建構器（`singleOf`、`factoryOf`、`viewModelOf`）會將型別作為具體化泛型（reified generic）傳遞，因此在編譯期就已確定。在 Android 和 JVM 上，Koin 以 `Class.getName()` 作為其登錄表的鍵，即使 R8 重新命名類別，該名稱仍能保持一致。

您不需要為了 Koin 而保留定義、ViewModel 或其建構函式。Koin 所需的規則已隨附在其 Android 程式庫內，並會自動套用。

## Koin 隨附的規則 {id="rules-shipped-with-koin"}

每個 Koin Android 程式庫（AAR）都隨附一個 `consumer-rules.pro` 檔案。Android Gradle 外掛程式會將其套用至您的應用程式。

| Artifact | 規則 | 原因 |
|----------|------|-----|
| `koin-android`, `koin-core-viewmodel`, `koin-compose-viewmodel`, `koin-androidx-workmanager` | `-dontwarn org.koin.**` | 隱藏有關 Koin 內部的 R8 警告 |
| `koin-androidx-startup` | 保留 `KoinInitializer` 以及實作 `KoinStartup` 的類別 | `AndroidManifest.xml` 依名稱參照該初始化器 |

這些規則都不會保留您自訂的類別。

## 您必須保留的內容 {id="what-you-must-keep"}

以下類別是由 Android 或程式庫依名稱載入，而非透過 Koin 的解析機制：

- 由 `KoinFragmentFactory` 建立的 Fragment：該工廠透過類別名稱載入每個 Fragment。請保留您的 Fragment 子類別。大多數應用程式已透過 `@Keep`、版面配置參照或 AndroidX 規則保留了它們。
- WorkManager worker：WorkManager 依名稱建立 `ListenableWorker` 子類別，而 `androidx.work` 隨附保留它們的規則。您無需為 Koin 新增任何內容。
- 儲存狀態（Saved state）：放入 `SavedStateHandle` 的值必須能在行程終止（process death）後存留，就像任何儲存狀態一樣。請保留您自訂的 `@Parcelize` 與 `Serializable` 類別：

```proguard
# 您自訂的儲存狀態類別
-keep class com.example.** implements android.os.Parcelable { *; }
```

## SavedStateHandle 崩潰是由 R8 引起的嗎？ {id="is-a-savedstatehandle-crash-caused-by-r8"}

不是。間歇性發生的 `No definition found for type 'androidx.lifecycle.SavedStateHandle'` 崩潰（[koin#2044](https://github.com/InsertKoinIO/koin/issues/2044)）常被歸咎於 R8 移除了 Koin 的 ViewModel 反射。Koin 並未使用反射來建立 ViewModel，因此在 ViewModel 上加上 `-keep` 規則並不會改變 Koin 解析它的方式。

其真正原因在於請求 `SavedStateHandle` 的時機。Koin 是從傳遞給 ViewModel 工廠的 `CreationExtras` 中建構它，因此它僅在建立 ViewModel 期間存在。請在 ViewModel 建構函式中請求它，切勿延遲載入或在建構完成後請求：

```kotlin
// 正常運作：在建立 ViewModel 期間解析
class UserViewModel(private val handle: SavedStateHandle) : ViewModel()

// 失敗：當 lazy 區塊執行時，CreationExtras 已經不存在
class UserViewModel(private val koin: Koin) : ViewModel() {
    val handle by lazy { koin.get<SavedStateHandle>() }
}
```

如果您在 `viewModelScope { }` 內部宣告 ViewModel 或具作用域的定義，請啟用 `viewModelScopeFactory()` 選項，讓 Koin 能夠建立每個 ViewModel 的作用域：

```kotlin
import org.koin.core.option.viewModelScopeFactory

startKoin {
    options(viewModelScopeFactory())
    modules(appModule)
}
```

有關如何注入 `SavedStateHandle` 的說明請參閱 [ViewModel](/docs/reference/koin-core/viewmodel#savedstatehandle)，ViewModel 作用域請參閱 [Android Scopes](/docs/reference/koin-android/scope#viewmodel-scope)。

## 非 Android 目標平台 (JS, WASM, Native) {id="non-android-targets-js-wasm-native"}

Koin 用作登錄表鍵的型別名稱取決於平台：

- Android 與 JVM：`Class.getName()`，在 R8 下能保持一致。
- Kotlin/Native：`KClass.qualifiedName`。
- Kotlin/JS 與 WASM：`KClass.simpleName`。

在 Kotlin/JS、WASM 和 Native 上，積極的名稱縮減可能會改變 Koin 區分型別的方式。當您對這些目標平台進行縮減時，請使用[限定詞](/docs/reference/koin-core/qualifiers)（`named("...")`），而非依賴類別名稱。

## 相關內容 {id="related"}

- [ViewModel](/docs/reference/koin-core/viewmodel)：宣告 ViewModel 並注入 `SavedStateHandle`。
- [Android Scopes](/docs/reference/koin-android/scope)：ViewModel 作用域與 `viewModelScopeFactory()` 選項。
- [Qualifiers](/docs/reference/koin-core/qualifiers)：使用 `named()` 區分相同型別的定義。
- [Android Best Practices](/docs/reference/koin-android/best-practices)：避免記憶體洩漏並在 Android 上偵錯 Koin。