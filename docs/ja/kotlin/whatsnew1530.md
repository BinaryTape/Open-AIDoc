[//]: # (title: Kotlin 1.5.30 の新機能)

<web-summary>新言語機能、Kotlin Multiplatform、JVM、Native、JSのアップデート、GradleおよびMavenのビルドツールサポートなどを網羅した Kotlin 1.5.30 のリリースノートをお読みください。</web-summary>

_[リリース日: 2021年8月24日](releases.md#release-history)_

Kotlin 1.5.30 では、将来の変更のプレビューを含む言語のアップデート、プラットフォームサポートやツールの各種改善、そして新しい標準ライブラリ関数が提供されます。

主な改善点は以下のとおりです：
* 実験的な sealed な `when` 文やオプトイン要件の使用に関する変更などの言語機能
* Apple silicon のネイティブサポート
* Kotlin/JS IR バックエンドのベータ化
* Gradle プラグインの利便性向上

変更の概要は、[リリースブログ記事](https://blog.jetbrains.com/kotlin/2021/08/kotlin-1-5-30-released/)や以下の動画でも確認できます：

<video src="https://www.youtube.com/v/rNbb3A9IdOo" title="Kotlin 1.5.30"/>

> Kotlin のリリースサイクルに関する情報は、[Kotlin のリリースプロセス](releases.md)を参照してください。
>
{style="tip"}

## 言語機能 {id="language-features"}

Kotlin 1.5.30 では、将来の言語変更のプレビューが提供され、オプトイン要件メカニズムや型推論に改善が行われています：
* [sealed および Boolean を対象とする網羅的な when 文](#exhaustive-when-statements-for-sealed-and-boolean-subjects)
* [スーパータイプとしてのサスペンド関数](#suspending-functions-as-supertypes)
* [実験的 API の暗黙的な使用におけるオプトインの要求](#requiring-opt-in-on-implicit-usages-of-experimental-apis)
* [異なるターゲットに対するオプトイン要件アノテーションの使用に関する変更](#changes-to-using-opt-in-requirement-annotations-with-different-targets)
* [再帰的ジェネリック型に対する型推論の改善](#improvements-to-type-inference-for-recursive-generic-types)
* [ビルダー推論の制限の撤廃](#eliminating-builder-inference-restrictions)

### sealed および Boolean を対象とする網羅的な when 文 {id="exhaustive-when-statements-for-sealed-and-boolean-subjects"}

> sealed（網羅的）な when 文のサポートは[実験的](components-stability.md)です。予告なく削除または変更される場合があります。
> オプトインが必要です（詳細は以下を参照）。評価目的でのみ使用してください。フィードバックは [YouTrack](https://youtrack.jetbrains.com/issue/KT-12380) にお寄せください。
>
{style="warning"}

_網羅的 (exhaustive)_ な [`when`](control-flow.md#when-expressions-and-statements) 文とは、対象のすべての可能な型や値に対する分岐を含むか、特定の型に対する分岐と残りのすべてのケースをカバーする `else` 分岐を含むものです。

`when` 式と動作を一貫させるため、網羅的でない `when` 文はまもなく禁止される予定です。スムーズな移行を確実にするため、コンパイラが sealed クラスまたは Boolean を持つ非網羅的な `when` 文に対して警告を報告するように設定できます。このような警告は Kotlin 1.6 でデフォルトで表示されるようになり、将来のバージョンでエラーになります。

> Enum はすでに警告が表示されます。
>
{style="note"}

```kotlin
sealed class Mode {
    object ON : Mode()
    object OFF : Mode()
}

fun main() {
    val x: Mode = Mode.ON
    when (x) { 
        Mode.ON -> println("ON")
    }
// WARNING: Non exhaustive 'when' statements on sealed classes/interfaces 
// will be prohibited in 1.7, add an 'OFF' or 'else' branch instead

    val y: Boolean = true
    when (y) {  
        true -> println("true")
    }
// WARNING: Non exhaustive 'when' statements on Booleans will be prohibited 
// in 1.7, add a 'false' or 'else' branch instead
}
```

Kotlin 1.5.30 でこの機能を有効にするには、言語バージョン `1.6` を使用します。[プログレッシブモード](whatsnew13.md#progressive-mode)を有効にして、警告をエラーに変更することも可能です。

<tabs group="build-script">
<tab title="Kotlin" group-key="kotlin">

```kotlin
kotlin {
    sourceSets.all {
        languageSettings.apply {
            languageVersion = "1.6"
            //progressiveMode = true // デフォルトは false
        }
    }
}
```

</tab>
<tab title="Groovy" group-key="groovy">

```groovy
kotlin {
    sourceSets.all {
        languageSettings {
            languageVersion = '1.6'
            //progressiveMode = true // デフォルトは false
        }
    }
}
```

</tab>
</tabs>

### スーパータイプとしてのサスペンド関数 {id="suspending-functions-as-supertypes"}

> スーパータイプとしてのサスペンド関数のサポートは[実験的](components-stability.md)です。予告なく削除または変更される場合があります。
> オプトインが必要です（詳細は以下を参照）。評価目的でのみ使用してください。フィードバックは [YouTrack](https://youtrack.jetbrains.com/issue/KT-18707) にお寄せください。
>
{style="warning"}

Kotlin 1.5.30 では、いくつかの制限付きで `suspend` 関数型をスーパータイプとして使用する機能のプレビューが提供されます。

```kotlin
class MyClass: suspend () -> Unit {
    override suspend fun invoke() { TODO() }
}
```

この機能を有効にするには、`-language-version 1.6` コンパイラオプションを使用します：

<tabs group="build-script">
<tab title="Kotlin" group-key="kotlin">

```kotlin
kotlin {
    sourceSets.all {
        languageSettings.apply {
            languageVersion = "1.6"
        }
    }
}
```

</tab>
<tab title="Groovy" group-key="groovy">

```groovy
kotlin {
    sourceSets.all {
        languageSettings {
            languageVersion = '1.6'
        }
    }
}
```

</tab>
</tabs>

この機能には以下の制限があります：
* 通常の関数型と `suspend` 関数型をスーパータイプとして混在させることはできません。これは、JVM バックエンドにおける `suspend` 関数型の実装詳細によるものです。JVM バックエンドでは、マーカーインターフェースを持つ通常の関数型として表現されます。マーカーインターフェースがあるため、どのスーパーインターフェースがサスペンドでどれが通常のものかを区別する方法がありません。
* 複数の `suspend` 関数スーパータイプを使用することはできません。型チェックが存在する場合、複数の通常の関数スーパータイプを使用することもできません。

### 実験的 API の暗黙的な使用におけるオプトインの要求 {id="requiring-opt-in-on-implicit-usages-of-experimental-apis"}

> オプトイン要件メカニズムは[実験的](components-stability.md)です。
> 予告なく変更される場合があります。[オプトインの方法を参照してください](opt-in-requirements.md)。
> 評価目的でのみ使用してください。フィードバックは [YouTrack](https://youtrack.jetbrains.com/issues/KT) にお寄せください。
>
{style="warning"}

ライブラリの作者は、実験的な状態であることをユーザーに知らせるために、実験的 API を[オプトインが必要](opt-in-requirements.md#create-opt-in-requirement-annotations)としてマークできます。コンパイラはその API が使用された際に警告またはエラーを発生させ、それを抑制するには[明示的な同意](opt-in-requirements.md#opt-in-to-api)を求めます。

Kotlin 1.5.30 では、シグネチャに実験的な型が含まれるすべての宣言が実験的として扱われます。すなわち、実験的 API の暗黙的な使用であってもオプトインが必要になります。たとえば、関数の戻り値の型が実験的 API 要素としてマークされている場合、その関数の宣言自体が明示的にオプトインを要求するようにマークされていなくても、その関数の呼び出しにはオプトインが必要になります。

```kotlin
// ライブラリ側のコード

@RequiresOptIn(message = "This API is experimental.")
@Retention(AnnotationRetention.BINARY)
@Target(AnnotationTarget.CLASS)
annotation class MyDateTime // オプトイン要件アノテーション

@MyDateTime
class DateProvider // オプトインが必要なクラス

// クライアント側のコード

// 警告: 実験的 API の使用
fun createDateSource(): DateProvider { /* ... */ }

fun getDate(): Date {
    val dateSource = createDateSource() // これも警告: 実験的 API の使用
    // ... 
}
```

詳細については、[オプトイン要件](opt-in-requirements.md)を参照してください。

### 異なるターゲットに対するオプトイン要件アノテーションの使用に関する変更 {id="changes-to-using-opt-in-requirement-annotations-with-different-targets"}

> オプトイン要件メカニズムは[実験的](components-stability.md)です。
> 予告なく変更される場合があります。[オプトインの方法を参照してください](opt-in-requirements.md)。
> 評価目的でのみ使用してください。フィードバックは [YouTrack](https://youtrack.jetbrains.com/issues/KT) にお寄せください。
>
{style="warning"}

Kotlin 1.5.30 では、異なる[ターゲット](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.annotation/-target/)でのオプトイン要件アノテーションの使用および宣言に関する新しいルールが導入されました。コンパイル時に処理するのが非実用的なユースケースに対して、コンパイラがエラーを報告するようになりました。Kotlin 1.5.30 では：
* 使用箇所でのローカル変数および値パラメータへのオプトイン要件アノテーションの付与が禁止されました。
* override への付与は、その基本宣言もマークされている場合にのみ許可されます。
* バッキングフィールドおよびゲッターへの付与は禁止されました。代わりに基本プロパティをマークできます。
* オプトイン要件アノテーションの宣言箇所で、`TYPE` および `TYPE_PARAMETER` アノテーションターゲットを設定することが禁止されました。

詳細については、[オプトイン要件](opt-in-requirements.md)を参照してください。

### 再帰的ジェネリック型に対する型推論の改善 {id="improvements-to-type-inference-for-recursive-generic-types"}

Kotlin と Java では、型パラメータの中で自分自身を参照する再帰的ジェネリック型を定義できます。Kotlin 1.5.30 では、型パラメータが再帰的ジェネリックである場合、Kotlin コンパイラはその上限境界のみに基づいて型引数を推論できるようになりました。これにより、Java でビルダー API を作成するためによく使用される、再帰的ジェネリック型を使用したさまざまなパターンの作成が可能になります。

```kotlin
// Kotlin 1.5.20
val containerA = PostgreSQLContainer<Nothing>(DockerImageName.parse("postgres:13-alpine")).apply {
    withDatabaseName("db")
    withUsername("user")
    withPassword("password")
    withInitScript("sql/schema.sql")
}

// Kotlin 1.5.30
val containerB = PostgreSQLContainer(DockerImageName.parse("postgres:13-alpine"))
    .withDatabaseName("db")
    .withUsername("user")
    .withPassword("password")
    .withInitScript("sql/schema.sql")
```

コンパイラオプション `-Xself-upper-bound-inference` または `-language-version 1.6` を渡すことで、この改善を有効にできます。新しくサポートされたユースケースのその他の例については、[この YouTrack チケット](https://youtrack.jetbrains.com/issue/KT-40804)を参照してください。

### ビルダー推論の制限の撤廃 {id="eliminating-builder-inference-restrictions"}

ビルダー推論 (Builder inference) は、ラムダ引数内の他の呼び出しからの型情報に基づいて呼び出しの型引数を推論できるようにする特殊な型推論です。これは、[`buildList()`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.collections/build-list.html) や [`sequence()`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.sequences/sequence.html) などのジェネリックなビルダー関数を呼び出す際に便利です（例：`buildList { add("string") }`）。

従来、このようなラムダ引数の内部では、ビルダー推論が推論しようとしている型情報の使用に制限がありました。つまり、型情報を指定することしかできず、取得することはできませんでした。たとえば、型引数を明示的に指定しない限り、`buildList()` のラムダ引数内で [`get()`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.collections/-list/get.html) を呼び出すことはできませんでした。

Kotlin 1.5.30 では、`-Xunrestricted-builder-inference` コンパイラオプションによってこれらの制限が撤廃されます。このオプションを追加することで、ジェネリックビルダー関数のラムダ引数内で以前は禁止されていた呼び出しが有効になります：

```kotlin
@kotlin.ExperimentalStdlibApi
val list = buildList {
    add("a")
    add("b")
    set(1, null)
    val x = get(1)
    if (x != null) {
        removeAt(1)
    }
}

@kotlin.ExperimentalStdlibApi
val map = buildMap {
    put("a", 1)
    put("b", 1.1)
    put("c", 2f)
}
```

また、`-language-version 1.6` コンパイラオプションを使用してこの機能を有効にすることもできます。

## Kotlin/JVM {id="kotlin-jvm"}

Kotlin 1.5.30 により、Kotlin/JVM に以下の機能が導入されます：
* [アノテーションクラスのインスタンス化](#instantiation-of-annotation-classes)
* [null 許容性アノテーションサポートの設定改善](#improved-nullability-annotation-support-configuration)

JVM プラットフォームでの Kotlin Gradle プラグインのアップデートについては、[Gradle](#gradle) セクションを参照してください。

### アノテーションクラスのインスタンス化 {id="instantiation-of-annotation-classes"}

> アノテーションクラスのインスタンス化は[実験的](components-stability.md)です。予告なく削除または変更される場合があります。
> オプトインが必要です（詳細は以下を参照）。評価目的でのみ使用してください。フィードバックは [YouTrack](https://youtrack.jetbrains.com/issue/KT-45395) にお寄せください。
>
{style="warning"}

Kotlin 1.5.30 では、任意のコード内で[アノテーションクラス](annotations.md)のコンストラクタを呼び出してインスタンスを取得できるようになりました。この機能は、アノテーションインターフェースの実装を許可する Java の規約と同じユースケースをカバーします。

```kotlin
annotation class InfoMarker(val info: String)

fun processInfo(marker: InfoMarker) = ...

fun main(args: Array<String>) {
    if (args.size != 0)
        processInfo(getAnnotationReflective(args))
    else
        processInfo(InfoMarker("default"))
}
```

この機能を有効にするには、`-language-version 1.6` コンパイラオプションを使用します。非 `val` パラメータやセカンダリコンストラクタ以外のメンバーの定義の禁止など、アノテーションクラスに関する現在のすべての制限はそのまま残ることに注意してください。

アノテーションクラスのインスタンス化の詳細については、[この KEEP](https://github.com/Kotlin/KEEP/blob/master/proposals/annotation-instantiation.md) を参照してください。

### null 許容性アノテーションサポートの設定改善 {id="improved-nullability-annotation-support-configuration"}

Kotlin コンパイラは、Java から null 許容性の情報を取得するために、さまざまな種類の [null 許容性アノテーション](java-interop.md#nullability-annotations)を読み取ることができます。この情報により、Java コードを呼び出す際に Kotlin 内で null 許容性の不一致を報告できます。

Kotlin 1.5.30 では、特定の種類のアノテーションからの情報に基づいてコンパイラが null 許容性の不一致を報告するかどうかを指定できるようになりました。コンパイラオプション `-Xnullability-annotations=@<package-name>:<report-level>` を使用するだけです。引数には、完全修飾のアノテーションパッケージと、以下のレポートレベルのいずれかを指定します：
* `ignore`：null 許容性の不一致を無視する
* `warn`：警告を報告する
* `strict`：エラーを報告する

完全修飾パッケージ名を含む[サポートされている null 許容性アノテーションの全リスト](java-interop.md#nullability-annotations)を参照してください。

以下は、新しくサポートされた [RxJava](https://github.com/ReactiveX/RxJava) 3 の null 許容性アノテーションに対してエラー報告を有効にする例です：`-Xnullability-annotations=@io.reactivex.rxjava3.annotations:strict`。このような null 許容性の不一致は、デフォルトではすべて警告になることに注意してください。

## Kotlin/Native {id="kotlin-native"}

Kotlin/Native にはさまざまな変更と改善が行われました：
* [Apple silicon のサポート](#apple-silicon-support)
* [CocoaPods Gradle プラグイン向けの Kotlin DSL の改善](#improved-kotlin-dsl-for-the-cocoapods-gradle-plugin)
* [Swift 5.5 の async/await との実験的な相互運用性](#experimental-interoperability-with-swift-5-5-async-await)
* [オブジェクトおよびコンパニオンオブジェクトに対する Swift/Objective-C マッピングの改善](#improved-swift-objective-c-mapping-for-objects-and-companion-objects)
* [MinGW ターゲットにおけるインポートライブラリなしの DLL リンクの非推奨化](#deprecation-of-linkage-against-dlls-without-import-libraries-for-mingw-targets)

### Apple silicon のサポート {id="apple-silicon-support"}

Kotlin 1.5.30 では、[Apple silicon](https://support.apple.com/en-us/HT211814) のネイティブサポートが導入されました。

以前は、Apple silicon ホスト上で動作させるために、Kotlin/Native コンパイラとツールは [Rosetta 翻訳環境](https://developer.apple.com/documentation/apple-silicon/about-the-rosetta-translation-environment)を必要としていました。Kotlin 1.5.30 では翻訳環境が不要になり、コンパイラとツールは追加のアクションを必要とせずに Apple silicon ハードウェア上でネイティブに動作します。

また、Kotlin コードを Apple silicon 上でネイティブに実行するための新しいターゲットも導入されました：
* `macosArm64`
* `iosSimulatorArm64`
* `watchosSimulatorArm64`
* `tvosSimulatorArm64`

これらは Intel ベースおよび Apple silicon ホストの両方で利用可能です。既存のすべてのターゲットも Apple silicon ホストで利用できます。

なお、1.5.30 では `kotlin-multiplatform` Gradle プラグインにおける Apple silicon ターゲットの基本的なサポートのみを提供しています。具体的には、新しいシミュレータターゲットは `ios`、`tvos`、`watchos` のターゲットショートカットに含まれていません。
新しいターゲットでのユーザーエクスペリエンスを向上させるための取り組みを今後も継続していきます。

### CocoaPods Gradle プラグイン向けの Kotlin DSL の改善 {id="improved-kotlin-dsl-for-the-cocoapods-gradle-plugin"}

#### Kotlin/Native フレームワーク向けの新しいパラメータ {id="new-parameters-for-kotlin-native-frameworks"}

Kotlin 1.5.30 では、Kotlin/Native フレームワーク向けの CocoaPods Gradle プラグイン DSL が改善されました。フレームワークの名前に加えて、Pod 設定で他のパラメータを指定できるようになりました：
* フレームワークの動的または静的バージョンの指定
* 依存関係のエクスポートの明示的な有効化
* Bitcode の埋め込みの有効化

新しい DSL を使用するには、プロジェクトを Kotlin 1.5.30 に更新し、`build.gradle(.kts)` ファイルの `cocoapods` セクションでパラメータを指定します：

```kotlin
cocoapods {
    frameworkName = "MyFramework" // このプロパティは非推奨であり、
    // 将来のバージョンで削除される予定です
    // フレームワーク設定用の新しい DSL:
    framework {
        // すべての Framework プロパティがサポートされています
        // フレームワーク名設定。非推奨の 'frameworkName' の代わりに
        // このプロパティを使用してください
        baseName = "MyFramework"
        // ダイナミックフレームワークのサポート
        isStatic = false
        // 依存関係のエクスポート
        export(project(":anotherKMMModule"))
        transitiveExport = false // これがデフォルトです。
        // Bitcode の埋め込み
        embedBitcode(BITCODE)
    }
}
```

#### Xcode 設定のカスタム名のサポート {id="support-custom-names-for-xcode-configuration"}

Kotlin CocoaPods Gradle プラグインは、Xcode ビルド設定のカスタム名をサポートします。これは、Xcode のビルド設定に `Staging` などの特別な名前を使用している場合にも役立ちます。

カスタム名を指定するには、`build.gradle(.kts)` ファイルの `cocoapods` セクションで `xcodeConfigurationToNativeBuildType` パラメータを使用します：

```kotlin
cocoapods {
    // カスタム Xcode 設定を NativeBuildType にマッピング
    xcodeConfigurationToNativeBuildType["CUSTOM_DEBUG"] = NativeBuildType.DEBUG
    xcodeConfigurationToNativeBuildType["CUSTOM_RELEASE"] = NativeBuildType.RELEASE
}
```

このパラメータは Podspec ファイルには表示されません。Xcode が Gradle ビルドプロセスを実行する際に、Kotlin CocoaPods Gradle プラグインが必要なネイティブビルドタイプを選択します。

> `Debug` および `Release` 設定はデフォルトでサポートされているため、宣言する必要はありません。
>
{style="note"}

### Swift 5.5 の async/await との実験的な相互運用性 {id="experimental-interoperability-with-swift-5-5-async-await"}

> Swift の async/await との並行性相互運用性は[実験的](components-stability.md)です。予告なく削除または変更される場合があります。
> 評価目的でのみ使用してください。フィードバックは [YouTrack](https://youtrack.jetbrains.com/issue/KT-47610) にお寄せください。
>
{style="warning"}

1.4.0 で [Objective-C および Swift からの Kotlin サスペンド関数の呼び出しサポートを追加](whatsnew14.md#support-for-kotlin-s-suspending-functions-in-swift-and-objective-c)しましたが、今回、Swift 5.5 の新機能である [`async` および `await` 修飾子による並行性](https://github.com/apple/swift-evolution/blob/main/proposals/0296-async-await.md) に対応するための改善を行いました。

Kotlin/Native コンパイラは、戻り値の型が null 許容であるサスペンド関数に対して、生成される Objective-C ヘッダー内に `_Nullable_result` 属性を出力するようになりました。これにより、適切な null 許容性を持った `async` 関数として Swift から呼び出すことが可能になります。

この機能は実験的であり、将来的に Kotlin と Swift の両方の変更によって影響を受ける可能性があることに注意してください。現時点では、特定の制限を持つプレビュー版として提供しており、皆様からのフィードバックをお待ちしています。現在の状態についての詳細やフィードバックの送信は、[この YouTrack イシュー](https://youtrack.jetbrains.com/issue/KT-47610) を参照してください。

### オブジェクトおよびコンパニオンオブジェクトに対する Swift/Objective-C マッピングの改善 {id="improved-swift-objective-c-mapping-for-objects-and-companion-objects"}

オブジェクトおよびコンパニオンオブジェクトの取得が、ネイティブの iOS 開発者にとってより直感的な方法で行えるようになりました。たとえば、Kotlin に以下のようなオブジェクトがある場合：

```kotlin
object MyObject {
    val x = "Some value"
}

class MyClass {
    companion object {
        val x = "Some value"
    }
}
```

Swift でこれらにアクセスするには、`shared` および `companion` プロパティを使用できます：

```swift
MyObject.shared
MyObject.shared.x
MyClass.companion
MyClass.Companion.shared
```

詳細については、[Swift/Objective-C の相互運用性](native-objc-interop.md)を参照してください。

### MinGW ターゲットにおけるインポートライブラリなしの DLL リンクの非推奨化 {id="deprecation-of-linkage-against-dlls-without-import-libraries-for-mingw-targets"}

[LLD](https://lld.llvm.org/) は LLVM プロジェクトのリンカーであり、デフォルトの ld.bfd に対する利点（主にパフォーマンスの向上）から、Kotlin/Native の MinGW ターゲットで採用を計画しています。

しかし、LLD の最新の安定版は、MinGW（Windows）ターゲットに対する DLL への直接リンクをサポートしていません。このようなリンクには[インポートライブラリ](https://stackoverflow.com/questions/3573475/how-does-the-import-library-work-details/3573527#3573527)の使用が必要です。Kotlin/Native 1.5.30 ではこれらはまだ必要ありませんが、将来 MinGW のデフォルトリンカーとなる LLD と互換性がないことを通知する警告を追加しています。

LLD リンカーへの移行に関するご意見や懸念事項は、[この YouTrack イシュー](https://youtrack.jetbrains.com/issue/KT-47605) で共有してください。

## Kotlin Multiplatform {id="kotlin-multiplatform"}

1.5.30 では、Kotlin Multiplatform に以下の注目すべきアップデートが行われています：
* [共有ネイティブコードでカスタム `cinterop` ライブラリを使用する機能](#ability-to-use-custom-cinterop-libraries-in-shared-native-code)
* [XCFrameworks のサポート](#support-for-xcframeworks)
* [Android アーティファクトの新しいデフォルト公開設定](#new-default-publishing-setup-for-android-artifacts)

### 共有ネイティブコードでカスタム cinterop ライブラリを使用する機能 {id="ability-to-use-custom-cinterop-libraries-in-shared-native-code"}

Kotlin Multiplatform では、共有ソースセットでプラットフォーム依存の相互運用ライブラリを使用する[オプション](https://kotlinlang.org/docs/multiplatform/multiplatform-share-on-platforms.html#connect-platform-specific-libraries)が提供されています。1.5.30 より前は、Kotlin/Native 配布物に付属する[プラットフォームライブラリ](native-platform-libs.md)でのみ機能していました。1.5.30 からは、カスタムの `cinterop` ライブラリでも使用できるようになりました。この機能を有効にするには、`gradle.properties` に `kotlin.mpp.enableCInteropCommonization=true` プロパティを追加します：

```none
kotlin.mpp.enableGranularSourceSetsMetadata=true
kotlin.native.enableDependencyPropagation=false
kotlin.mpp.enableCInteropCommonization=true
```

### XCFrameworks のサポート {id="support-for-xcframeworks"}

すべての Kotlin Multiplatform プロジェクトで、出力フォーマットとして XCFrameworks を選択できるようになりました。Apple はユニバーサル（Fat）フレームワークの代替として XCFrameworks を導入しました。XCFrameworks を使用すると、以下の利点があります：
* すべてのターゲットプラットフォームおよびアーキテクチャのロジックを単一のバンドルに集約できる。
* アプリケーションを App Store に公開する前に、不要なアーキテクチャをすべて削除する必要がない。

XCFrameworks は、Apple M1 上のデバイスやシミュレータ向けに Kotlin フレームワークを使用したい場合に役立ちます。

XCFrameworks を使用するには、`build.gradle(.kts)` スクリプトを更新します：

<tabs group="build-script">
<tab title="Kotlin" group-key="kotlin">

```kotlin
import org.jetbrains.kotlin.gradle.plugin.mpp.apple.XCFramework

plugins {
    kotlin("multiplatform")
}

kotlin {
    val xcf = XCFramework()
  
    ios {
        binaries.framework {
            baseName = "shared"
            xcf.add(this)
        }
    }
    watchos {
        binaries.framework {
            baseName = "shared"
            xcf.add(this)
        }
    }
    tvos {
        binaries.framework {
            baseName = "shared"
            xcf.add(this)
        }
    }
}
```

</tab>
<tab title="Groovy" group-key="groovy">

```groovy
import org.jetbrains.kotlin.gradle.plugin.mpp.apple.XCFrameworkConfig

plugins {
    id 'org.jetbrains.kotlin.multiplatform'
}

kotlin {
    def xcf = new XCFrameworkConfig(project)

    ios {
        binaries.framework {
            baseName = "shared"
            xcf.add(it)
        }
    }
    watchos {
        binaries.framework {
            baseName = "shared"
            xcf.add(it)
        }
    }
    tvos {
        binaries.framework {
            baseName = "shared"
            xcf.add(it)
        }
    }
}
```

</tab>
</tabs>

XCFrameworks を宣言すると、以下の新しい Gradle タスクが登録されます：
* `assembleXCFramework`
* `assembleDebugXCFramework`（[dSYM を含む](native-debugging.md#debug-ios-applications)追加のデバッグアーティファクト）
* `assembleReleaseXCFramework`

XCFrameworks の詳細については、[この WWDC の動画](https://developer.apple.com/videos/play/wwdc2019/416/)を参照してください。

### Android アーティファクトの新しいデフォルト公開設定 {id="new-default-publishing-setup-for-android-artifacts"}

`maven-publish` Gradle プラグインを使用すると、ビルドスクリプトで [Android バリアント](https://developer.android.com/studio/build/build-variants)名を指定することで、[Android ターゲット向けにマルチプラットフォームライブラリを公開](https://kotlinlang.org/docs/multiplatform/multiplatform-publish-lib-setup.html#publish-an-android-library)できます。Kotlin Gradle プラグインが自動的にパブリケーションを生成します。

1.5.30 より前は、生成されたパブリケーション[メタデータ](https://docs.gradle.org/current/userguide/publishing_gradle_module_metadata.html)に公開されるすべての Android バリアントのビルドタイプ属性が含まれていたため、ライブラリの利用側で同じビルドタイプが使用されている場合のみ互換性がありました。Kotlin 1.5.30 では、新しいデフォルトの公開設定が導入されました：
* プロジェクトが公開するすべての Android バリアントが同じビルドタイプ属性を持つ場合、公開されるバリアントにはビルドタイプ属性が付与されず、どのビルドタイプとも互換性を持ちます。
* 公開されるバリアントが異なるビルドタイプ属性を持つ場合、`release` の値を持つバリアントのみがビルドタイプ属性なしで公開されます。これにより、リリースバリアントは利用側のあらゆるビルドタイプと互換性を持ち、非リリースバリアントは一致するコンシューマーのビルドタイプとのみ互換性を持つようになります。

オプトアウトしてすべてのバリアントでビルドタイプ属性を維持したい場合は、Gradle プロパティ `kotlin.android.buildTypeAttribute.keep=true` を設定できます。

## Kotlin/JS {id="kotlin-js"}

1.5.30 では、Kotlin/JS に 2 つの大きな改善がもたらされます：
* [JS IR コンパイラバックエンドがベータに到達](#js-ir-compiler-backend-reaches-beta)
* [Kotlin/JS IR バックエンドを使用したアプリケーションのデバッグ体験の向上](#better-debugging-experience-for-applications-with-the-kotlin-js-ir-backend)

### JS IR コンパイラバックエンドがベータに到達 {id="js-ir-compiler-backend-reaches-beta"}

1.4.0 で[アルファ版](components-stability.md)として導入された Kotlin/JS の [IR ベースのコンパイラバックエンド](whatsnew14.md#unified-backends-and-extensibility)がベータ版に到達しました。

以前、プロジェクトを新しいバックエンドに移行するのを支援するために JS IR バックエンドへの移行ガイドを公開しました。今回、必要な変更を IntelliJ IDEA 内で直接表示する [Kotlin/JS Inspection Pack](https://plugins.jetbrains.com/plugin/17183-kotlin-js-inspection-pack/) IDE プラグインをリリースしました。

### Kotlin/JS IR バックエンドを使用したアプリケーションのデバッグ体験の向上 {id="better-debugging-experience-for-applications-with-the-kotlin-js-ir-backend"}

Kotlin 1.5.30 では、Kotlin/JS IR バックエンド向けに JavaScript ソースマップ生成が導入されました。これにより、IR バックエンドが有効になっている場合の Kotlin/JS のデバッグ体験が向上し、ブレークポイント、ステップ実行、適切なソース参照を伴う読みやすいスタックトレースを含む完全なデバッグサポートが提供されます。

[ブラウザまたは IntelliJ IDEA で Kotlin/JS をデバッグする方法](js-debugging.md)をご確認ください。

## Gradle {id="gradle"}

[Kotlin Gradle プラグインのユーザー体験を向上させる](https://youtrack.jetbrains.com/issue/KT-45778)取り組みの一環として、以下の機能を実装しました：
* [Java ツールチェーンのサポート](#support-for-java-toolchains)（古い Gradle バージョン向けに [`UsesKotlinJavaToolchain` インターフェースで JDK home を指定する機能](#ability-to-specify-jdk-home-with-useskotlinjavatoolchain-interface)を含む）
* [Kotlin デーモンの JVM 引数を明示的に指定するためのより簡単な方法](#easier-way-to-explicitly-specify-kotlin-daemon-jvm-arguments)

### Java ツールチェーンのサポート {id="support-for-java-toolchains"}

Gradle 6.7 で [「Java ツールチェーンのサポート」](https://docs.gradle.org/current/userguide/toolchains.html) 機能が導入されました。
この機能を使用すると、以下が可能になります：
* Gradle 自体を実行しているものとは異なる JDK や JRE を使用して、コンパイル、テスト、実行可能ファイルを実行する。
* 未リリースの言語バージョンでコードをコンパイルおよびテストする。

ツールチェーンのサポートにより、Gradle はローカルの JDK を自動検出し、ビルドに必要な不足している JDK をインストールできます。これにより、Gradle 自体は任意の JDK 上で動作しつつ、[ビルドキャッシュ機能](gradle-compilation-and-caches.md#gradle-build-cache-support)を再利用できるようになります。

Kotlin Gradle プラグインは、Kotlin/JVM コンパイルタスクで Java ツールチェーンをサポートしています。
Java ツールチェーンは：
* JVM ターゲットで利用可能な [`jdkHome` オプション](gradle-compiler-options.md#attributes-specific-to-jvm) を設定します。
  > [`jdkHome` オプションを直接設定する機能は非推奨になりました](https://youtrack.jetbrains.com/issue/KT-46541)。
  >
  {style="warning"}

* ユーザーが `jvmTarget` オプションを明示的に設定していない場合、[`kotlinOptions.jvmTarget`](gradle-compiler-options.md#attributes-specific-to-jvm) をツールチェーンの JDK バージョンに設定します。
  ツールチェーンが設定されていない場合、`jvmTarget` フィールドはデフォルト値を使用します。[JVM ターゲットの互換性](gradle-configure-project.md#check-for-jvm-target-compatibility-of-related-compile-tasks)の詳細を参照してください。

* [`kapt` ワーカー](kapt.md#run-kapt-tasks-in-parallel)が実行される JDK に影響を与えます。

ツールチェーンを設定するには、以下のコードを使用します。プレースホルダー `<MAJOR_JDK_VERSION>` を使用したい JDK バージョンに置き換えてください：

<tabs group="build-script">
<tab title="Kotlin" group-key="kotlin">

```kotlin
kotlin {
    jvmToolchain {
        (this as JavaToolchainSpec).languageVersion.set(JavaLanguageVersion.of(<MAJOR_JDK_VERSION>)) // "8"
    }
}
```

</tab>
<tab title="Groovy" group-key="groovy">

```groovy
kotlin {
    jvmToolchain {
        languageVersion.set(JavaLanguageVersion.of(<MAJOR_JDK_VERSION>)) // "8"
    }
}
```

</tab>
</tabs>

`kotlin` エクステンションを介してツールチェーンを設定すると、Java のコンパイルタスクのツールチェーンも更新されることに注意してください。

`java` エクステンションを介してツールチェーンを設定することもでき、Kotlin のコンパイルタスクはそれを使用します：

```kotlin
java {
    toolchain {
        languageVersion.set(JavaLanguageVersion.of(<MAJOR_JDK_VERSION>)) // "8"
    }
}
```

`KotlinCompile` タスクに対して任意の JDK バージョンを設定する方法については、[Task DSL による JDK バージョンの設定](gradle-configure-project.md#set-jdk-version-with-the-task-dsl)に関するドキュメントを確認してください。

Gradle 6.1 から 6.6 までのバージョンでは、[JDK home を設定するために `UsesKotlinJavaToolchain` インターフェースを使用してください](#ability-to-specify-jdk-home-with-useskotlinjavatoolchain-interface)。

### UsesKotlinJavaToolchain インターフェースで JDK home を指定する機能 {id="ability-to-specify-jdk-home-with-useskotlinjavatoolchain-interface"}

[`kotlinOptions`](gradle-compiler-options.md) 経由での JDK 設定をサポートするすべての Kotlin タスクが、`UsesKotlinJavaToolchain` インターフェースを実装するようになりました。JDK home を設定するには、JDK へのパスを指定し、`<JDK_VERSION>` プレースホルダーを置き換えます：

<tabs group="build-script">
<tab title="Kotlin" group-key="kotlin">

```kotlin
project.tasks
    .withType<UsesKotlinJavaToolchain>()
    .configureEach {
        it.kotlinJavaToolchain.jdk.use(
            "/path/to/local/jdk",
            JavaVersion.<LOCAL_JDK_VERSION>
        )
    }
```

</tab>
<tab title="Groovy" group-key="groovy">

```groovy
project.tasks
    .withType(UsesKotlinJavaToolchain.class)
    .configureEach {
        it.kotlinJavaToolchain.jdk.use(
            '/path/to/local/jdk',
            JavaVersion.<LOCAL_JDK_VERSION>
        )
    }
```

</tab>
</tabs>

Gradle 6.1 から 6.6 までのバージョンでは `UsesKotlinJavaToolchain` インターフェースを使用してください。Gradle 6.7 以降では、代わりに [Java ツールチェーン](#support-for-java-toolchains) を使用してください。

この機能を使用する場合、[kapt タスクワーカー](kapt.md#run-kapt-tasks-in-parallel)は[プロセス分離モード](https://docs.gradle.org/current/userguide/worker_api.html#changing_the_isolation_mode)のみを使用し、`kapt.workers.isolation` プロパティは無視されることに注意してください。

### Kotlin デーモンの JVM 引数を明示的に指定するためのより簡単な方法 {id="easier-way-to-explicitly-specify-kotlin-daemon-jvm-arguments"}

Kotlin 1.5.30 では、Kotlin デーモンの JVM 引数に関する新しいロジックが導入されました。以下のリストにある各オプションは、それより前にあるオプションをオーバーライドします：

* 何も指定されていない場合、Kotlin デーモンは（従来どおり）Gradle デーモンから引数を継承します。たとえば、`gradle.properties` ファイルで以下のように指定されている場合：

    ```none
    org.gradle.jvmargs=-Xmx1500m -Xms=500m
    ```

* Gradle デーモンの JVM 引数に `kotlin.daemon.jvm.options` システムプロパティが含まれている場合、従来どおりそれを使用します：

    ```none
    org.gradle.jvmargs=-Dkotlin.daemon.jvm.options=-Xmx1500m -Xms=500m
    ```

* `gradle.properties` ファイルに `kotlin.daemon.jvmargs` プロパティを追加できます：

    ```none
    kotlin.daemon.jvmargs=-Xmx1500m -Xms=500m
    ```

* `kotlin` エクステンションで引数を指定できます：

  <tabs group="build-script">
    <tab title="Kotlin" group-key="kotlin">

    ```kotlin
    kotlin {
        kotlinDaemonJvmArgs = listOf("-Xmx486m", "-Xms256m", "-XX:+UseParallelGC")
    }
    ```

    </tab>
    <tab title="Groovy" group-key="groovy">

    ```groovy
    kotlin {
        kotlinDaemonJvmArgs = ["-Xmx486m", "-Xms256m", "-XX:+UseParallelGC"]
    }
    ```

    </tab>
    </tabs>

* 特定のタスクに対して引数を指定できます：

    <tabs group="build-script">
    <tab title="Kotlin" group-key="kotlin">

    ```kotlin
    tasks
        .matching { it.name == "compileKotlin" && it is CompileUsingKotlinDaemon }
        .configureEach {
            (this as CompileUsingKotlinDaemon).kotlinDaemonJvmArguments.set(listOf("-Xmx486m", "-Xms256m", "-XX:+UseParallelGC"))
        }
    ```

    </tab>
    <tab title="Groovy" group-key="groovy">
  
    ```groovy
    tasks
        .matching {
            it.name == "compileKotlin" && it instanceof CompileUsingKotlinDaemon
        }
        .configureEach {
            kotlinDaemonJvmArguments.set(["-Xmx1g", "-Xms512m"])
        }
    ```

    </tab>
    </tabs>

    > この場合、タスクの実行時に新しい Kotlin デーモンインスタンスが起動する可能性があります。詳細については、[Kotlin デーモンと JVM 引数の相互作用](gradle-compilation-and-caches.md#setting-kotlin-daemon-s-jvm-arguments)を参照してください。
    >
    {style="note"}

Kotlin デーモンに関する詳細については、[Kotlin デーモンと Gradle での使用](gradle-compilation-and-caches.md#the-kotlin-daemon-and-how-to-use-it-with-gradle)を参照してください。

## 標準ライブラリ {id="standard-library"}

Kotlin 1.5.30 では、標準ライブラリの `Duration` および `Regex` API に改善が行われています：
* [`Duration.toString()` 出力の変更](#changing-duration-tostring-output)
* [String からの Duration のパース](#parsing-duration-from-string)
* [特定の位置での Regex マッチング](#matching-with-regex-at-a-particular-position)
* [Regex をシーケンスへ分割](#splitting-regex-to-a-sequence)

### Duration.toString() 出力の変更 {id="changing-duration-tostring-output"}

> Duration API は[実験的](components-stability.md)です。予告なく削除または変更される場合があります。
> 評価目的でのみ使用してください。フィードバックは [YouTrack](https://youtrack.jetbrains.com/issues/KT) にお寄せください。
>
{style="warning"}

Kotlin 1.5.30 より前では、[`Duration.toString()`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.time/-duration/to-string.html) 関数は、最もコンパクトで読みやすい数値が得られる単位で表現された引数の文字列表現を返していました。
今後は、それぞれの単位を持った数値コンポーネントの組み合わせとして表現された文字列値を返します。
各コンポーネントは、数値の後に単位の短縮名（`d`、`h`、`m`、`s`）が続きます。たとえば：

|**関数呼び出しの例**|**以前の出力**|**現在の出力**|
| --- | --- | --- |
Duration.days(45).toString()|`45.0d`|`45d`|
Duration.days(1.5).toString()|`36.0h`|`1d 12h`|
Duration.minutes(1230).toString()|`20.5h`|`20h 30m`|
Duration.minutes(2415).toString()|`40.3h`|`1d 16h 15m`|
Duration.minutes(920).toString()|`920m`|`15h 20m`|
Duration.seconds(1.546).toString()|`1.55s`|`1.546s`|
Duration.milliseconds(25.12).toString()|`25.1ms`|`25.12ms`|

負の duration の表現方法も変更されました。負の duration にはマイナス記号（`-`）がプレフィックスとして付き、複数のコンポーネントで構成されている場合は丸括弧で囲まれます：`-12m`、`-(1h 30m)`。

1 秒未満の短い duration は、秒未満の単位のいずれかを持つ単一の数値として表現されることに注意してください。たとえば、`ms`（ミリ秒）、`us`（マイクロ秒）、または `ns`（ナノ秒）です：`140.884ms`、`500us`、`24ns`。これらを表現するために科学的表記法（指数表記）が使用されることはなくなりました。

duration を単一の単位で表現したい場合は、オーバーロードされた `Duration.toString(unit, decimals)` 関数を使用してください。

> シリアライズやデータ交換など、特定のケースでは [`Duration.toIsoString()`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.time/-duration/to-iso-string.html) を使用することをお勧めします。`Duration.toIsoString()` は、`Duration.toString()` の代わりに、より厳格な [ISO-8601](https://www.iso.org/iso-8601-date-and-time-format.html) フォーマットを使用します。
>
{style="note"}

### String からの Duration のパース {id="parsing-duration-from-string"}

> Duration API は[実験的](components-stability.md)です。予告なく削除または変更される場合があります。
> 評価目的でのみ使用してください。フィードバックは [このイシュー](https://github.com/Kotlin/KEEP/issues/190) にお寄せください。
>
{style="warning"}

Kotlin 1.5.30 では、Duration API に新しい関数が追加されました：
* [`parse()`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.time/-duration/parse.html)：以下の出力のパースをサポートします：
    * [`toString()`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.time/-duration/to-string.html)
    * [`toString(unit, decimals)`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.time/-duration/to-string.html)
    * [`toIsoString()`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.time/-duration/to-iso-string.html)
* [`parseIsoString()`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.time/-duration/parse-iso-string.html)：`toIsoString()` によって生成されるフォーマットからのパースのみを行います。
* [`parseOrNull()`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.time/-duration/parse-or-null.html) および [`parseIsoStringOrNull()`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.time/-duration/parse-iso-string-or-null.html)：上記の関数と同様に動作しますが、無効な duration フォーマットに対して `IllegalArgumentException` をスローする代わりに `null` を返します。

以下は `parse()` および `parseOrNull()` の使用例です：

```kotlin
import kotlin.time.Duration
import kotlin.time.ExperimentalTime

@ExperimentalTime
fun main() {
//sampleStart
    val isoFormatString = "PT1H30M"
    val defaultFormatString = "1h 30m"
    val singleUnitFormatString = "1.5h"
    val invalidFormatString = "1 hour 30 minutes"
    println(Duration.parse(isoFormatString)) // "1h 30m"
    println(Duration.parse(defaultFormatString)) // "1h 30m"
    println(Duration.parse(singleUnitFormatString)) // "1h 30m"
    //println(Duration.parse(invalidFormatString)) // 例外をスロー
    println(Duration.parseOrNull(invalidFormatString)) // "null"
//sampleEnd
}
```
{kotlin-runnable="true" kotlin-min-compiler-version="1.5" validate="false"}

以下は `parseIsoString()` および `parseIsoStringOrNull()` の使用例です：

```kotlin
import kotlin.time.Duration
import kotlin.time.ExperimentalTime

@ExperimentalTime
fun main() {
//sampleStart
    val isoFormatString = "PT1H30M"
    val defaultFormatString = "1h 30m"
    println(Duration.parseIsoString(isoFormatString)) // "1h 30m"
    //println(Duration.parseIsoString(defaultFormatString)) // 例外をスロー
    println(Duration.parseIsoStringOrNull(defaultFormatString)) // "null"
//sampleEnd
}
```
{kotlin-runnable="true" kotlin-min-compiler-version="1.5" validate="false"}

### 特定の位置での Regex マッチング {id="matching-with-regex-at-a-particular-position"}

> `Regex.matchAt()` および `Regex.matchesAt()` 関数は[実験的](components-stability.md)です。予告なく削除または変更される場合があります。
> 評価目的でのみ使用してください。フィードバックは [YouTrack](https://youtrack.jetbrains.com/issue/KT-34021) にお寄せください。
>
{style="warning"}

新しい `Regex.matchAt()` および `Regex.matchesAt()` 関数は、`String` または `CharSequence` の特定の位置で正規表現が完全に一致するかどうかを確認する方法を提供します。

`matchesAt()` は Boolean の結果を返します：

```kotlin
fun main(){
//sampleStart
    val releaseText = "Kotlin 1.5.30 is released!"
    // 正規表現: 1桁の数字、ドット、1桁の数字、ドット、1桁以上の数字
    val versionRegex = "\\d[.]\\d[.]\\d+".toRegex()
    println(versionRegex.matchesAt(releaseText, 0)) // "false"
    println(versionRegex.matchesAt(releaseText, 7)) // "true"
//sampleEnd
}
```
{kotlin-runnable="true" kotlin-min-compiler-version="1.5" validate="false"}

`matchAt()` は、マッチが見つかった場合はマッチ結果を返し、見つからなかった場合は `null` を返します：

```kotlin
fun main(){
//sampleStart
    val releaseText = "Kotlin 1.5.30 is released!"
    val versionRegex = "\\d[.]\\d[.]\\d+".toRegex()
    println(versionRegex.matchAt(releaseText, 0)) // "null"
    println(versionRegex.matchAt(releaseText, 7)?.value) // "1.5.30"
//sampleEnd
}
```
{kotlin-runnable="true" kotlin-min-compiler-version="1.5" validate="false"}

### Regex をシーケンスへ分割 {id="splitting-regex-to-a-sequence"}

> `Regex.splitToSequence()` および `CharSequence.splitToSequence(Regex)` 関数は[実験的](components-stability.md)です。予告なく削除または変更される場合があります。
> 評価目的でのみ使用してください。フィードバックは [YouTrack](https://youtrack.jetbrains.com/issue/KT-23351) にお寄せください。
>
{style="warning"}

新しい `Regex.splitToSequence()` 関数は、[`split()`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.text/-regex/split.html) の遅延版です。指定された正規表現の一致に基づいて文字列を分割しますが、結果を [Sequence](sequences.md) として返すため、この結果に対するすべての操作は遅延実行されます。

```kotlin
fun main(){
//sampleStart
    val colorsText = "green, red , brown&blue, orange, pink&green"
    val regex = "[,\\s]+".toRegex()
    val mixedColor = regex.splitToSequence(colorsText)
        .onEach { println(it) }
        .firstOrNull { it.contains('&') }
    println(mixedColor) // "brown&blue"
//sampleEnd
}
```
{kotlin-runnable="true" kotlin-min-compiler-version="1.5" validate="false"}

同様の関数が `CharSequence` にも追加されました：

```kotlin
    val mixedColor = colorsText.splitToSequence(regex)
```
{kotlin-runnable="false"}

## Serialization 1.3.0-RC {id="serialization-1-3-0-rc"}

新しい JSON シリアライズ機能を備えた `kotlinx.serialization` [1.3.0-RC](https://github.com/Kotlin/kotlinx.serialization/releases/tag/v1.3.0-RC) が利用可能になりました：
* Java I/O ストリームのシリアライズ
* プロパティレベルでのデフォルト値の制御
* シリアライズから null 値を除外するオプション
* 多相的（ポリモーフィック）シリアライズにおけるカスタムクラス識別子

詳細は[変更履歴](https://github.com/Kotlin/kotlinx.serialization/releases/tag/v1.3.0-RC)でご確認ください。
<!-- and the [kotlinx.serialization 1.3.0 release blog post](TODO). -->