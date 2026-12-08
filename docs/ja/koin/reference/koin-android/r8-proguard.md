---
title: R8 / ProGuard
---

# R8 / ProGuard

このページでは、R8 または ProGuard がアプリの縮小（シュリンク）や難読化を行う際の Koin の動作について説明します。Koin に同梱されているルールや、独自のルールで保持（keep）し続ける必要があるクラスについて解説します。ほとんどの Android アプリでは、Koin のためのルールを追加する必要はありません。

## Koin 用の ProGuard ルールは必要ですか？ {id="do-you-need-proguard-rules-for-koin"}

いいえ、必要ありません。Koin はリフレクションを介さず、コンストラクタを呼び出すことでクラスを生成します。`get<T>()`、`inject<T>()`、および Constructor DSL ビルダー（`singleOf`、`factoryOf`、`viewModelOf`）は、実体化されたジェネリクス（reified generic）として型を渡すため、コンパイル時に型が認識されます。Android および JVM では、Koin はレジストリのキーとして `Class.getName()` を使用しており、これは R8 がクラス名を変更しても一貫性が保たれます。

Koin のために定義、ViewModel、またはそれらのコンストラクタを保持（keep）する必要はありません。Koin に必要なルールは Android ライブラリ内に同梱されており、自動的に適用されます。

## Koin に同梱されているルール {id="rules-shipped-with-koin"}

各 Koin Android ライブラリ（AAR）には `consumer-rules.pro` ファイルが同梱されています。Android Gradle Plugin がこれをアプリに適用します。

| アーティファクト | ルール | 理由 |
|----------|------|-----|
| `koin-android`, `koin-core-viewmodel`, `koin-compose-viewmodel`, `koin-androidx-workmanager` | `-dontwarn org.koin.**` | Koin 内部に関する R8 の警告を抑制するため |
| `koin-androidx-startup` | `KoinInitializer` および `KoinStartup` を実装するクラスを保持（keep） | `AndroidManifest.xml` が初期化クラスを名前で参照するため |

これらのルールのいずれも、アプリ独自のクラスを保持（keep）するものではありません。

## 保持（keep）する必要があるもの {id="what-you-must-keep"}

以下のクラスは、Koin の解決（resolution）によってではなく、Android またはライブラリによって名前でロードされます。

- `KoinFragmentFactory` によって生成される Fragment: ファクトリは各 Fragment をクラス名でロードします。Fragment のサブクラスを保持（keep）してください。ほとんどのアプリでは、`@Keep`、レイアウトの参照、または AndroidX のルールによってすでに保持されています。
- WorkManager のワーカー: WorkManager は名前によって `ListenableWorker` のサブクラスを生成し、`androidx.work` にそれらを保持するルールが同梱されています。Koin のために追加するものはありません。
- 保存された状態（Saved state）: `SavedStateHandle` に配置する値は、通常の保存された状態と同様にプロセスの停止（process death）を生き残る必要があります。独自に作成した `@Parcelize` および `Serializable` クラスを保持（keep）してください。

```proguard
# 独自の saved-state クラス
-keep class com.example.** implements android.os.Parcelable { *; }
```

## SavedStateHandle のクラッシュは R8 が原因ですか？ {id="is-a-savedstatehandle-crash-caused-by-r8"}

いいえ、違います。断続的に発生する `No definition found for type 'androidx.lifecycle.SavedStateHandle'` クラッシュ（[koin#2044](https://github.com/InsertKoinIO/koin/issues/2044)）は、R8 が Koin の ViewModel リフレクションを削除したことが原因だとされることがよくあります。しかし、Koin は ViewModel の生成にリフレクションを使用しないため、ViewModel に `-keep` ルールを指定しても Koin の解決方法は変わりません。

原因は、`SavedStateHandle` がリクエストされるタイミングにあります。Koin は ViewModel ファクトリに渡された `CreationExtras` からこれを構築するため、ViewModel の生成中にのみ存在します。遅延（lazy）や構築後ではなく、必ず ViewModel のコンストラクタ内で要求してください。

```kotlin
// 動作する: ViewModel の生成中に解決される
class UserViewModel(private val handle: SavedStateHandle) : ViewModel()

// 失敗する: lazy ブロックが実行される頃には CreationExtras は存在しない
class UserViewModel(private val koin: Koin) : ViewModel() {
    val handle by lazy { koin.get<SavedStateHandle>() }
}
```

`viewModelScope { }` 内で ViewModel やスコープ付きの定義を宣言する場合は、Koin が各 ViewModel のスコープを作成できるように `viewModelScopeFactory()` オプションを有効にしてください。

```kotlin
import org.koin.core.option.viewModelScopeFactory

startKoin {
    options(viewModelScopeFactory())
    modules(appModule)
}
```

`SavedStateHandle` をインジェクトする方法については [ViewModel](/docs/reference/koin-core/viewmodel#savedstatehandle) で、ViewModel のスコープについては [Android Scopes](/docs/reference/koin-android/scope#viewmodel-scope) で説明しています。

## 非 Android ターゲット（JS、WASM、Native） {id="non-android-targets-js-wasm-native"}

Koin がレジストリキーとして使用する型名は、プラットフォームによって異なります。

- Android および JVM: `Class.getName()`（R8 の下でも一貫性が維持されます）。
- Kotlin/Native: `KClass.qualifiedName`。
- Kotlin/JS および WASM: `KClass.simpleName`。

Kotlin/JS、WASM、Native では、アグレッシブな名前の最小化（ミニファイ）によって Koin が型を識別する方法が変わってしまう可能性があります。これらのターゲットをミニファイする場合は、クラス名に依存するのではなく、[Qualifier（修飾子）](/docs/reference/koin-core/qualifiers)（`named("...")`）を使用してください。

## 関連情報 {id="related"}

- [ViewModel](/docs/reference/koin-core/viewmodel): ViewModel の宣言と `SavedStateHandle` のインジェクト。
- [Android Scopes](/docs/reference/koin-android/scope): ViewModel スコープと `viewModelScopeFactory()` オプション。
- [Qualifiers](/docs/reference/koin-core/qualifiers): `named()` を使用して同じ型の定義を区別する。
- [Android Best Practices](/docs/reference/koin-android/best-practices): メモリリークの回避と Android での Koin のデバッグ。