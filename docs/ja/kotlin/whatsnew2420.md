[//]: # (title: Kotlin 2.4.20 の新機能)

<show-structure depth="1"/>

<web-summary>標準ライブラリ、Native、Wasm、JS、Gradle、BTA、Kotlin コンパイラに関する新しい実験的機能やアップデートを網羅した Kotlin 2.4.20 リリースノートをお読みください</web-summary>

_[公開日: 2026年9月7日](releases.md#release-history)_

<tldr>
    <p>バグ修正リリース 2.4.21 の詳細については、<a href="https://github.com/JetBrains/kotlin/releases/tag/v2.4.21">チェンジログ</a>を参照してください</p>
</tldr>

Kotlin 2.4.20 がリリースされました！ 今回のリリースのハイライトは以下のとおりです。

* **標準ライブラリ:** [コルーチンスタックトレース復旧のサポート、コレクション要素の等価性と一意性をチェックする新関数、`kotlin.test` アサーション関数の新しいオーバーロード](#standard-library)
* **Kotlin/Native:** [新しい Swift エクスポート機能、インクリメンタルコンパイルの改善、SwiftPM 依存関係に対する `Package.swift` ファイルの自動生成](#kotlin-native)
* **Kotlin/Wasm:** [`@JsFun` 宣言でのトップレベル `require()` 呼び出しの変更、コンパニオンオブジェクトの初期化順序の改善、Kotlin Gradle プラグインにおける Wasmtime のサポート、新しいコンパイルモード、ファンクショナルインターフェースのバイナリサイズ削減](#kotlin-wasm)
* **Kotlin/JS:** [ブラウザテスト用の新しい DSL、suspend ラムダを async 関数としてエクスポートする機能のサポート、データクラスのエクスポート性の改善](#kotlin-js)
* **Gradle:** [Gradle 9.7.0 のサポートおよび Problems API におけるレポート機能の改善](#gradle)
* **Build tools API:** [新しいターゲット（Kotlin/JS、Kotlin/Wasm、Kotlin メタデータ）のサポート](#build-tools-api)
* **Kotlin コンパイラ:** [`kotlinr` ランナーコマンドおよび個別のネイティブイメージ](#kotlin-compiler)

アップデートの概要は以下の動画でも確認できます。

<video src="https://www.youtube.com/v/UhRfN7fx5rs" title="What's New in Kotlin 2.4.20"/>

> Kotlin のリリースサイクルの詳細については、[Kotlin のリリースプロセス](releases.md)を参照してください。
>
{style="tip"}

## Kotlin 2.4.20 へのアップデート {id="update-to-kotlin-2-4-20"}

Kotlin の最新バージョンは、[IntelliJ IDEA](https://www.jetbrains.com/idea/download/) および [Android Studio](https://developer.android.com/studio) の最新バージョンに含まれています。

新しい Kotlin バージョンにアップデートするには、IDE が最新バージョンにアップデートされていることを確認し、ビルドスクリプトで [Kotlin のバージョンを 2.4.20 に変更](releases.md#update-to-a-new-kotlin-version) してください。

## 新機能 {id=new-stable-features}
<primary-label ref="stable"/>

Kotlin 2.2.20 では、JVM 21 以降で `invokedynamic` を使用した `when` 式のコンパイルに対する実験的サポートが導入されました。

Kotlin 2.4.20 では、この機能が[安定版（Stable）](components-stability.md#stability-levels-explained)へと昇格し、デフォルトで有効になりました。

詳細については、[ドキュメント](control-flow.md#bytecode-generation-on-the-jvm)を参照してください。

## 新機能 {id=new-experimental-features}
<primary-label ref="experimental-exp"/>

本リリースでは、[Beta](components-stability.md#stability-levels-explained)、[Alpha](components-stability.md#stability-levels-explained)、[Experimental](components-stability.md#stability-levels-explained) ステータスのものを含め、以下のプレスタブル機能が利用可能です。

* [標準ライブラリ: コルーチンスタックトレース復旧のサポート](#support-for-coroutine-stack-trace-recovery)
* [標準ライブラリ: コレクション要素の等価性と一意性をチェックする新しい関数](#new-functions-to-check-collection-elements-for-equality-and-uniqueness)
* [標準ライブラリ: `kotlin.test` アサーション関数の新しいオーバーロード](#new-overloads-for-kotlin-test-assertion-functions)
* [Kotlin/Native: 新しい Swift エクスポート機能](#new-swift-export-features)
* [Kotlin/Native: `klib` アーティファクトのインクリメンタルコンパイルの改善](#improved-incremental-compilation-of-klib-artifacts)
* [Kotlin/JS: ブラウザテスト用の新しい DSL](#a-new-dsl-for-browser-testing)
* [Kotlin/JS: suspend ラムダを async 関数としてエクスポートする機能のサポート](#support-for-exporting-suspending-lambdas-as-async-functions)
* [Build tools API: Kotlin/JS、Kotlin/Wasm、Kotlin メタデータのサポート](#support-for-kotlin-js-kotlin-wasm-and-kotlin-metadata)
* [Kotlin コンパイラ: 個別のネイティブイメージ](#native-image)

## 標準ライブラリ {id="standard-library"}

Kotlin 2.4.20 では、コルーチンのスタックトレース復旧（stack trace recovery）のサポートが追加されたほか、コレクション要素の等価性や一意性をチェックする新しい関数、および `kotlin.test` アサーション関数の新しいオーバーロードが導入されました。

### コルーチンスタックトレース復旧のサポート {id="support-for-coroutine-stack-trace-recovery"}
<primary-label ref="experimental-opt-in"/>
<secondary-label ref="standard-library"/>

Kotlin 2.4.20 では、標準ライブラリに [`StackTraceRecoverable`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.coroutines.debug/-stack-trace-recoverable/) インターフェースが追加されました。これにより、`kotlinx.coroutines` への依存関係を追加することなく、スタックトレース復旧用の新しい例外インスタンスの作成方法を定義できるため、`kotlinx.coroutines` ライブラリとの統合が改善されます。

スタックトレース復旧は、あるコルーチンが例外をスローし、別のコルーチンがそれを再スローした際のデバッグに役立ちます。例外がどこで発生し、別のコルーチンがどこでそれを再スローしたかを確認できるようになります。

`kotlinx.coroutines` ライブラリは、追加のコルーチンスタックトレース情報を含む新しい例外インスタンスを作成することで、スタックトレース復旧を実行します。これは、例外メッセージのみ、原因（cause）のみ、両方、または引数を取らないコンストラクタを持つ例外に対して自動的に行われます。

例外のコンストラクタに行番号やエラーコードなどの追加の必須引数がある場合は、`StackTraceRecoverable` インターフェースを実装して、`kotlinx.coroutines` ライブラリがその例外の新しいインスタンスをどのように作成するかを定義します。

このインターフェースを実装するには、[`copyForStackTraceRecovery()`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.coroutines.debug/-stack-trace-recoverable/copy-for-stack-trace-recovery.html) 関数をオーバーライドします。オーバーライド内では、スタックトレース復旧用の新しい例外インスタンスを返すか、`kotlinx.coroutines` ライブラリに例外をコピーさせたくない場合は `null` を返します。

> `StackTraceRecoverable` インターフェースはすべてのターゲットで利用可能ですが、`kotlinx.coroutines` ライブラリがスタックトレース復旧に使用するのは JVM 上のみです。
>
{style="note"}

これらの API は[実験的（Experimental）](components-stability.md#stability-levels-explained)であり、`@OptIn(ExperimentalStdlibCoroutineSupportApi::class)` アノテーションによるオプトインが必要です。

以下は、スタックトレース復旧のために新しいインスタンスを作成する際に `line` プロパティを保持するカスタム例外の例です。

```kotlin
import kotlin.coroutines.ExperimentalStdlibCoroutineSupportApi
import kotlin.coroutines.debug.StackTraceRecoverable

@OptIn(ExperimentalStdlibCoroutineSupportApi::class)
class FileEditException
// IllegalStateException コンストラクタに cause を渡すために
// プライベートコンストラクタが必要
private constructor(
    val line: Int,
    private val detail: String,
    cause: Throwable?,
) : IllegalStateException("When editing line $line: $detail", cause),
    // スタックトレース復旧のために StackTraceRecoverable を実装
    StackTraceRecoverable<FileEditException> {

    constructor(line: Int, detail: String) : this(line, detail, null)

    // 行番号とメッセージの詳細をコピー
    override fun copyForStackTraceRecovery(): FileEditException =
        FileEditException(line, detail, this)
    }

fun main() {
    val original = FileEditException(15, "Unexpected token")

    // 通常、動作をテストする場合を除き、この関数を直接呼び出す必要はありません
    // kotlinx.coroutines ライブラリがスタックトレース復旧中に自動的に呼び出します
    val copy = original.copyForStackTraceRecovery()

    println(copy.message)
    // When editing line 15: Unexpected token

    println(copy.cause == original)
    // true
}
```
{kotlin-runnable="true" kotlin-min-compiler-version="2.4.20"}

詳細については、この機能の [KEEP](https://github.com/Kotlin/KEEP/blob/main/proposals/stdlib/KEEP-0461-stacktrace-recoverable.md) を参照してください。

フィードバックは [YouTrack](https://youtrack.jetbrains.com/issue/KT-86595) にてお待ちしています。

### コレクション要素の等価性と一意性をチェックする新しい関数 {id="new-functions-to-check-collection-elements-for-equality-and-uniqueness"}
<primary-label ref="experimental-opt-in"/>
<secondary-label ref="standard-library"/>

Kotlin 2.4.20 より前では、コレクションの要素がすべて異なるか、あるいはすべて等しいかをチェックしたい場合、非効率なコードパターンを使用する必要がありました。

Kotlin 2.4.20 では、このギャップを埋めるための実験的な関数が導入されました。

| 関数 | チェック内容 |
|---|---|
| [`allDistinct()`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.collections/all-distinct.html) | コレクション内のすべての値が一意（重複がない）である。 |
| [`allDistinctBy()`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.collections/all-distinct-by.html) | 選択されたプロパティに対して、すべてのオブジェクトが一意の値を持っている。 |
| [`allEqual()`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.collections/all-equal.html) | コレクション内のすべての値が同一である。 |
| [`allEqualBy()`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.collections/all-equal-by.html) | 選択されたプロパティに対して、すべてのオブジェクトが同じ値を持っている。 |

これらの関数は、コレクション、シーケンス、および配列で使用できます。他のコレクション操作と同様に、構造的同値性（structural equality）を使用して要素を比較します。

これらの関数は[実験的（Experimental）](components-stability.md#stability-levels-explained)であり、`@OptIn(ExperimentalStdlibApi::class)` アノテーションまたは `-opt-in=kotlin.ExperimentalStdlibApi` コンパイラオプションによるオプトインが必要です。

```kotlin
@OptIn(ExperimentalStdlibApi::class)
fun main() {
    data class Response(
        val participantId: String,
        val answer: String,
        val responseDate: String
    )

    val responses = listOf(
        Response("P001", "Yes", "2026-07-21"),
        Response("P002", "Maybe", "2026-07-21"),
        Response("P003", "No", "2026-07-21")
    )

    // すべての参加者が同じ回答をしたかどうかをチェック
    println(responses.allEqualBy { it.answer })
    // false

    // 参加者の重複をチェック
    println(responses.allDistinctBy { it.participantId })
    // true

    // すべての回答が同じ日付に送信されたかどうかをチェック
    println(responses.allEqualBy { it.responseDate })
    // true

    val answers = responses.map { it.answer }

    // 回答がすべて同一かどうかをチェック
    println(answers.allEqual())
    // false

    // 回答がすべて重複していないかをチェック
    println(answers.allDistinct())
    // true
}
```
{kotlin-runnable="true" kotlin-min-compiler-version="2.4.20"}

フィードバックは [KEEP のディスカッション](https://github.com/Kotlin/KEEP/discussions/495) にてお待ちしています。

### `kotlin.test` アサーション関数の新しいオーバーロード {id="new-overloads-for-kotlin-test-assertion-functions"}
<primary-label ref="experimental-opt-in"/>
<secondary-label ref="standard-library"/>

Kotlin 2.4.20 では、`kotlin.test` アサーション関数の新しいオーバーロードが追加されました。これらは、アサーションが失敗したときにのみ遅延評価でエラーメッセージを生成するラムダを受け入れます。

従来、`assertTrue()` や `assertEquals()` などの `kotlin.test` アサーション関数は、事前フォーマットされたエラーメッセージのみを受け入れていたため、アサーションが成功してメッセージが実際には使用されない場合でも、毎回メッセージが構築されていました。

新しいオーバーロードにより、`kotlin.test` API が JUnit 5 と統一され、プレーンな文字列の代わりにラムダを介してメッセージサプライヤーを受け取れるようになりました。これにより、特にアサーションの詳細なエラーメッセージを生成する [Power-assert コンパイラプラグイン](power-assert.md) を使用する場合のパフォーマンスが向上します。

新しいオーバーロードは、以下のアサーション関数で利用可能です。

| 関数 | 説明 |
|---|---|
| [`assertTrue()`](https://kotlinlang.org/api/core/kotlin-test/kotlin.test/assert-true.html) / [`assertFalse()`](https://kotlinlang.org/api/core/kotlin-test/kotlin.test/assert-false.html) | 値が `true` または `false` であるかをチェックします。 |
| [`assertEquals()`](https://kotlinlang.org/api/core/kotlin-test/kotlin.test/assert-equals.html) / [`assertNotEquals()`](https://kotlinlang.org/api/core/kotlin-test/kotlin.test/assert-not-equals.html) | 値が等しいか等しくないかをチェックします。 |
| [`assertSame()`](https://kotlinlang.org/api/core/kotlin-test/kotlin.test/assert-same.html) / [`assertNotSame()`](https://kotlinlang.org/api/core/kotlin-test/kotlin.test/assert-not-same.html) | 値が同じインスタンスを参照しているかをチェックします。 |
| [`assertIs()`](https://kotlinlang.org/api/core/kotlin-test/kotlin.test/assert-is.html) / [`assertIsNot()`](https://kotlinlang.org/api/core/kotlin-test/kotlin.test/assert-is-not.html) | 値が指定された型であるかをチェックします。`assertIs()` の場合、関数はその型へのスマートキャストを行います。 |
| [`assertNull()`](https://kotlinlang.org/api/core/kotlin-test/kotlin.test/assert-null.html) | 値が `null` であるかをチェックします。 |
| [`assertContains()`](https://kotlinlang.org/api/core/kotlin-test/kotlin.test/assert-contains.html) | コレクション、配列、シーケンス、範囲、またはマップ内に要素（キー、文字、部分文字列、正規表現）が存在するかをチェックします。 |
| [`assertContentEquals()`](https://kotlinlang.org/api/core/kotlin-test/kotlin.test/assert-content-equals.html) | コレクション、シーケンス、または配列が同じ順序で等しい要素を含んでいるかをチェックします。 |

新しい API を使用するには、`@OptIn(ExperimentalKotlinTestApi::class)` アノテーションで明示的にオプトインします。

```kotlin
import kotlin.test.ExperimentalKotlinTestApi
import kotlin.test.assertEquals
import kotlin.test.assertTrue

@OptIn(ExperimentalKotlinTestApi::class)
fun testValues(actual: Int, expected: Int, items: List<String>) {
    // メッセージはアサーションが失敗した場合にのみ構築されます
    assertTrue(actual > 0) { "Expected a positive value but got $actual" }

    // アサーションが失敗しない限り、リストのフォーマット処理を回避します
    assertEquals(expected, actual) { "Unexpected value for items: ${items.joinToString()}" }
}
```

詳細については、この機能の [KEEP](https://github.com/Kotlin/KEEP/blob/main/proposals/stdlib/KEEP-0465-kotlin.test-lazy-assertion-messages.md) を参照してください。

## Kotlin/Native {id="kotlin-native"}

Kotlin 2.4.20 では、Kotlin Multiplatform プロジェクトにおける SwiftPM 依存関係に対する `Package.swift` ファイルの自動生成、sealed クラスや言語間継承のサポートを含む新しい Swift エクスポート機能、およびインクリメンタルコンパイルの改善が導入されています。

### SwiftPM 依存関係に対する `Package.swift` の生成 {id="generated-package-swift-for-swiftpm-dependencies"}
<secondary-label ref="native"/>

SwiftPM パッケージに依存する XCFramework をエクスポートする場合、正しく解決できるように生成された SwiftPM パッケージを公開する必要があります。これを支援するため、`assembleSharedXCFramework` Gradle タスクが XCFramework と一緒に配布される `Package.swift` ファイルを生成するようになりました。

詳細については、[SwiftPM エクスポートのページ](https://kotlinlang.org/docs/multiplatform/multiplatform-spm-export.html)を参照してください。

### 新しい Swift エクスポート機能 {id="new-swift-export-features"}
<primary-label ref="alpha"/>
<secondary-label ref="native"/>

#### sealed クラス {id="sealed-classes"}

Kotlin 2.4.20 では、Swift エクスポートに sealed クラスおよびインターフェースのサポートが追加されました。

以前は、sealed 型に対するすべての `switch` 文に `default` ケースを記述する必要がありました。これからは、Kotlin で定義された sealed 階層が Swift の enum にマッピングされ、Xcode で完全な自動補完を備えた網羅的な（exhaustive）`switch` 文が可能になります。

Swift エクスポートは、各 sealed 型に `sealedType()` メソッドを生成します。このメソッドは、sealed 階層の直接のサブクラスに対応するケースを持つ Swift の enum を返します。これらの呼び出しをネストして、階層のより深いレベルと一致させることもできます。

たとえば、Kotlin でクラス階層を持つ sealed インターフェースを宣言します。

```kotlin
// Kotlin
sealed interface Shape

class Circle : Shape {
    override fun toString(): String = "Circle"
}

class Rectangle : Shape {
    override fun toString(): String = "Rectangle"
}

fun createCircle(): Shape = Circle()
```

Swift 側では、`default` ケースなしで網羅的な `switch` を使用できます。

```swift
// Swift
let shape = createCircle()

let name = switch shape.sealedType() {
    case let .circle(type): "It's a \(type.value)"
    case let .rectangle(type): "It's a \(type.value)"
}
// name == "It's a Circle"
```

`switch` が網羅的であるため、sealed 階層に新しいサブクラスが追加された場合、コンパイラが警告を出します。これにより、`default` ケースに依存することなく即座に対応できます。

#### Swift エクスポートにおける言語間継承 {id="cross-language-inheritance-in-swift-export"}

Kotlin 2.4.20 では、Swift エクスポートにおいて言語間継承のサポートが導入されました。

この機能の一般的なユースケースは[リバースインポート](native-lib-import-stability.md#swift-library-import)パターンです。このパターンでは、Kotlin 側でコントラクトを定義し、Swift 側でプラットフォーム固有の実装を提供します。これは、Kotlin に直接インポートできない純粋な Swift ライブラリを使用する必要がある場合に特に便利です。

このパターンを実装するには、Swift の実装が継承するための Kotlin スーパークラスと、Kotlin インターフェースを宣言します。次に、Swift でこのインターフェースを実装し、そのインターフェースを受け入れる Kotlin 関数に Swift オブジェクトを渡します。たとえば、CryptoKit ライブラリの場合は以下のようになります。

1. Kotlin 側で、インターフェース、それを受け入れる関数、および `open` なベースクラスを宣言します。

   ```kotlin
   // Kotlin
   interface CryptoProvider {
       fun hashMD5(input: String): String
   }

   fun processHash(provider: CryptoProvider, input: String): String = provider.hashMD5(input)

   open class SwiftBase
   ```

2. Swift 側で、エクスポートされた `SwiftBase` クラスを継承し、純粋な Swift ライブラリを使用してインターフェースを実装し、そのオブジェクトを Kotlin に渡します。

   ```swift
   // Swift
   import CryptoKit

   final class IosCryptoProvider: SwiftBase, CryptoProvider {
       func hashMD5(input: String) -> String {
           guard let data = input.data(using: .utf8) else { return "failed" }
           return Insecure.MD5.hash(data: data).description
       }
   }

   let provider = IosCryptoProvider()

   // Kotlin 関数を呼び出し、それが Swift 側の hashMD5() を呼び出します
   print(processHash(provider: provider, input: "Hello, world!"))
   ```

Kotlin が Swift オブジェクトを受け取ると、それを通常のインターフェースの実装として扱い、Swift コードを直接呼び出します。

Swift エクスポートの詳細については、[ドキュメント](native-swift-export.md)を参照してください。

### `klib` アーティファクトのインクリメンタルコンパイルの改善 {id="improved-incremental-compilation-of-klib-artifacts"}
<primary-label ref="beta"/>
<secondary-label ref="native"/>

Kotlin 2.4.20 では、現在 [Beta](components-stability.md#kotlin-native) である `klib` アーティファクトのインクリメンタルコンパイルの安定化に向けた改善が行われました。

この最適化は [Kotlin 1.9.20](whatsnew1920.md#incremental-compilation-of-klib-artifacts) で初めて導入され、デバッグビルドのコンパイル時間を大幅に短縮できることが実証されました。それ以降、多くのバグ修正とパフォーマンス改善を行ってきました。

インクリメンタルコンパイルを試すには、`gradle.properties` ファイルに次のオプションを追加します。

```properties
kotlin.incremental.native=true
```

現在フィードバックを積極的に収集しており、今後の Kotlin リリースですべてのプロジェクトに対してデフォルトでインクリメンタルコンパイルを有効にすることを計画しています。問題が発生した場合は、[課題トラッカー](https://kotl.in/issue) に報告してください。

## Kotlin/Wasm {id="kotlin-wasm"}

Kotlin 2.4.20 では、Kotlin/Wasm における `@JsFun` 宣言内のトップレベル `require()` 呼び出しの処理方法が変更され、コンパニオンオブジェクトの初期化順序が JVM の動作と統一され、ファンクショナルインターフェースのバイナリサイズが削減され、新しいコンパイルモードが導入され、Kotlin Gradle プラグインの `wasmWasi` ターゲット用ランタイムとして Wasmtime のサポートが追加されました。

### `@JsFun` 宣言でのトップレベル `require()` 呼び出しの変更 {id="changes-to-top-level-require-calls-in-jsfun-declarations"}
<secondary-label ref="wasm"/>

Kotlin/Wasm では、[`@JsFun`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin/-js-fun/) 宣言がトップレベルの `require()` 関数を使用している場合にエラーを報告するようになりました。

以前は、コンパイラが `import-object.mjs` ファイル内に `require` 変数を生成していたため、`@JsFun` 宣言から `require()` を呼び出すことができました。

この動作は、意図せずコンパイラの実装詳細を公開してしまっていました。そこからの移行をサポートするため、Kotlin/Wasm はこの生成された `require` 宣言を削除し、コンパイラはそのような呼び出しに対してエラーを報告するようになりました。たとえば、以下のようになります。

```kotlin
// エラーを報告
@JsFun("(mod) => require(mod)")
external fun loadModule(mod: String): JsAny
```

この変更に備えるため、`@JsFun` 宣言内のトップレベル `require()` 呼び出しを [`@JsModule`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.js/-js-module/) アノテーションに置き換えてください。

```kotlin
@JsModule("module")
external val module: Module

external interface Module {
    // 期待されるモジュールメンバーを定義
}
```

動的なモジュール読み込みには、代わりに `import()` 式を使用してください。webpack が動的インポートを解析しないようにするには、`/* webpackIgnore: true */` マジックコメントを追加します。

```kotlin
@JsFun("""
    ((module) => () => module)(
        await import(/* webpackIgnore: true */ "module")
    )
""")
private external fun loadModuleDynamically(): JsAny?
```

また、`import()` 式を条件付きで使用することもできます。たとえば、Node.js で実行されている場合にのみモジュールをロードすることができます。

```kotlin
@JsFun("""
    ((module) => () => module)(
        ((typeof process !== "undefined") && (process.release.name === "node"))
            ? await import(/* webpackIgnore: true */ "module")
            : null
    )
""")
private external fun loadNodeModule(): JsAny?
```

トップレベルの `require()` 関数を必要とする依存関係にプロジェクトが依存している場合は、回避策として `globalThis` のプロパティとして追加してください。

```kotlin
@JsFun("""
    ((module) => {
        globalThis.require = module.default.createRequire(import.meta.url)
        return () => {}
    })(await import("node:module"))
""")
external fun defineRequire()
```

問題が発生した場合は、[課題トラッカー](https://youtrack.jetbrains.com/issue/KT-86192) でフィードバックを共有してください。

### コンパニオンオブジェクトの初期化順序の改善 {id="improved-companion-object-initialization-order"}
<secondary-label ref="wasm"/>

Kotlin/Wasm は、JVM の動作に合わせて、サブクラスのコンパニオンオブジェクトよりも前にスーパークラスのコンパニオンオブジェクトを初期化するようになりました。以前は初期化が逆になることがあり、プラットフォーム間で不整合な動作を引き起こしていました。

このアップデートにより、クロスプラットフォームの一貫性が向上し、クラス初期化の動作におけるプラットフォーム固有の差異が削減されます。また、中間クラスがコンパニオンオブジェクトを宣言していないケースを含む、より深い継承階層におけるコンパニオンオブジェクト初期化の正しい処理も可能になります。

### Kotlin Gradle プラグインにおける Wasmtime のサポート {id="support-for-wasmtime-in-the-kotlin-gradle-plugin"}
<secondary-label ref="wasm"/>

Kotlin 2.4.20 では、Kotlin Gradle プラグインの `wasmWasi` ターゲット用ランタイムとして [Wasmtime](https://docs.wasmtime.dev/) のサポートが導入されました。

以前は、`wasmWasi` ターゲットは Node.js ランタイムのみをサポートしており、WASI アプリケーションを実行するには JavaScript のブートストラップが必要でした。Wasmtime のサポートにより、スタンドアロンの WebAssembly ランタイム上で Kotlin/Wasm アプリケーションを実行できるようになりました。

`wasmWasi` ターゲットのランタイムとして Wasmtime を使用するには、Gradle ビルドファイルに `wasmtime()` を追加します。

```kotlin
kotlin {
    wasmWasi {
        wasmtime()
    }
}
```

フィードバックは [YouTrack](https://youtrack.jetbrains.com/issue/KT-86633) にてお待ちしています。

### 新しいコンパイルモード {id="new-compilation-modes"}
<secondary-label ref="wasm"/>

Kotlin 2.4.20 では、新しいマルチモジュールモードを含む、Kotlin/Wasm コンパイルモードの選択サポートが追加されました。従来、コンパイラはモノリス（monolith）コンパイルモードを使用していました。これは、プロジェクトとその依存関係をまとめてコンパイルし、単一のバイナリを生成するものです。これにより、コンパイラはデッドコード削除を実行し、最も小さい出力を生成できます。

現在は、以下のコンパイルモードのいずれかを選択できます。

| コンパイルモード | コンパイル | 出力 | 最適化の動作 |
|---|---|---|---|
| `monolith`（デフォルト） | プロジェクトとその依存関係をまとめてコンパイルします。 | 単一のバイナリ | 到達不能な宣言を削除し、依存関係を含むプログラム全体に対して最適化を適用します。 |
| `multimodule-open-world` | 各モジュールを個別にコンパイルし、変更されたモジュールのみを再コンパイルします。 | モジュールごとに独立した個別のバイナリ | モジュール間の最適化を適用しないため、バイナリサイズが大きくなります。 |
| `multimodule-closed-world` | 1回の呼び出しですべてのモジュールを処理し、変更されたモジュールのみを再コンパイルします。 | 互いに依存する個別のバイナリ | 到達不能な宣言を削除しますが、各 Wasm バイナリは個別に最適化します。 |

コンパイルモードを選択するには、`gradle.properties` ファイルに `kotlin.wasm.compilationMode` プロパティを追加します。

```properties
kotlin.wasm.compilationMode=multimodule-open-world
```

また、開発用ビルドにはクローズドワールド・マルチモジュールコンパイルを使用し、本番用ビルドにはモノリスコンパイルを使用するように Kotlin/Wasm を設定することもできます。これにより、開発中の再コンパイル時間が短縮され、本番用ビルドでは最小の出力が生成されます。

この構成を使用するには、`gradle.properties` ファイルに次のプロパティを追加します。

```properties
kotlin.wasm.compilationMode=multimodule-closed-world-only-in-dev
```

フィードバックは [YouTrack](https://youtrack.jetbrains.com/issue/KT-86919) にてお待ちしています。

### ラムダおよびファンクショナルインターフェースのバイナリサイズ削減 {id="reduced-binary-size-for-lambdas-and-functional-interfaces"}
<secondary-label ref="wasm"/>

Kotlin 2.4.20 では、Kotlin/Wasm によるラムダおよびファンクショナルインターフェースのコンパイル方法が変更されました。個別の匿名クラスを生成する代わりに、コンパイラは関数を生成し、共有ベースクラスを使用するようになりました。

[KotlinConf アプリケーション](https://github.com/JetBrains/kotlinconf-app) を使用したテストでは、この変更により Wasm バイナリサイズが約 5〜10% 削減されることが示されています。

この変更により動的な呼び出しが増加するため、ランタイムのパフォーマンスに影響を与える可能性があります。問題が発生した場合は、[課題トラッカー](https://youtrack.jetbrains.com/issue/KT-83159) に報告してください。

## Kotlin/JS {id="kotlin-js"}

Kotlin 2.4.20 では、データクラスのエクスポート性が向上し、ブラウザテスト用の新しい実験的 DSL が導入され、suspend ラムダを JavaScript の async 関数としてエクスポートする機能がサポートされました。

### エクスポートされたデータクラスにおける合成関数のエクスポート性の一貫性向上 {id="consistent-exportability-of-synthetic-functions-on-exported-data-classes"}
<secondary-label ref="js"/>

Kotlin 2.4.20 では、`@JsExport.Ignore` アノテーションがデータクラスのプロパティに適切に適用されない問題が修正されました。

以前は、データクラスを `@JsExport` アノテーションでマークした場合、自動生成される `copy()` 関数および `componentN()` 関数が原因で、コンパイラがデータクラスのエクスポート性に関する警告を報告していました。これは、コンストラクタとプロパティが明示的に `@JsExport.Ignore` で無視対象としてマークされている場合でも発生していました。

たとえば、エクスポート対象外の内部型 `DatabaseConnection` への参照も持っている、JavaScript にエクスポートされる `Session` データクラスを考えてみます。

```kotlin
// Kotlin
// JavaScript にエクスポートされない内部型
class DatabaseConnection

@JsExport
data class Session @JsExport.Ignore constructor(
    val userId: String,
    @JsExport.Ignore val connection: DatabaseConnection,
)
```

この問題が修正されたことで、コンパイラは `@JsExport.Ignore` アノテーションを考慮するようになり、`Session` の合成関数である `copy()` や `componentN()` がエクスポートされない型 `DatabaseConnection` に関する警告をトリガーしなくなりました。これは、[`@ConsistentCopyVisibility` および `@ExposedCopyVisibility` アノテーション](whatsnew2020.md#data-class-copy-function-to-have-the-same-visibility-as-constructor) によって導入された可視性ルールと一致します。

### ブラウザテスト用の新しい DSL {id="a-new-dsl-for-browser-testing"}
<primary-label ref="experimental-opt-in"/>
<secondary-label ref="js"/>

Kotlin 2.4.20 では、ブラウザ環境で Kotlin/JS テストを実行するための新しい実験的 DSL が導入されました。

現在、Kotlin Gradle プラグインは、さまざまなブラウザで JavaScript テストを実行するためのブラウザランチャーとして [Karma](https://github.com/karma-runner/karma) を使用しています。Karma プロジェクトはすでに2年間非推奨となっており、これがブラウザテストをサポートするための代替手段を模索する契機となりました。

新しい DSL は、内部でさまざまなツールを管理するマネージャーとしての Karma を置き換えることを目的としており、以下が含まれています。

* Chromium、Firefox、および WebKit（Safari）のブラウザエンジンをサポートするブラウザドライバおよびディストリビューションマネージャーとしての [Playwright](https://playwright.dev/)。
* テストランナーとしての [Mocha](https://mochajs.org/)。
* バンドラーとしての [webpack](https://webpack.js.org/)（[今後のリリース](https://youtrack.jetbrains.com/issue/KT-48308/) で [Vite](https://vite.dev/) に置き換えられる予定です）。

ブラウザテスト用の新しい DSL を試すには、Kotlin/JS ターゲットの `browser {}` 内にオプトインの `test {}` ブロックを追加します。

```kotlin
import org.jetbrains.kotlin.gradle.ExperimentalJsTestDsl
import kotlin.time.Duration.Companion.seconds

kotlin {
    js {
        browser {
            // 新しい test {} ブロックを追加して設定
            @OptIn(ExperimentalJsTestDsl::class)
            test {
                // すべてのランナーに対するデフォルトのタイムアウトを設定
                timeout = 2.seconds
                // Gradle プロバイダを使用してヘッドレスモードを設定
                headless = providers
                    .environmentVariable("IS_IN_CI")
                    .map { it.toBoolean() }
                    .orElse(false)
                // Chromium テストランナーを有効化して設定
                chromium {
                    // 共通のタイムアウトオプションをオーバーライド
                    timeout = 5.seconds
                    // 追加の起動引数を追加
                    launchArgs.add("--no-sandbox")
                }
                // Firefox テストランナーを有効化
                firefox()
                // WebKit テストランナーを有効化
                webkit()
                // 追加の WebKit テストランナーを有効化して設定
                webkit("noheadless") {
                    // カスタムオプションをセットアップ
                    headless = false
                }
            }
        }
    }
}
```

ブラウザテスト用の新しい DSL は活発に開発が進められています。フィードバックは [YouTrack](https://youtrack.jetbrains.com/issue/KT-66897) にてお待ちしています。

詳細については、[Kotlin/JS でのテスト実行](js-running-tests.md) を参照してください。

### suspend ラムダを async 関数としてエクスポートする機能のサポート {id="support-for-exporting-suspending-lambdas-as-async-functions"}
<primary-label ref="experimental-general"/>
<secondary-label ref="js"/>

Kotlin 2.4.20 では、suspend [ラムダ式](lambdas.md#lambda-expressions-and-anonymous-functions) を JavaScript の `async` 関数としてエクスポートできるようになりました。

以前は、Kotlin/JS ライブラリから suspend ラムダを含む宣言をエクスポートする方法がありませんでした。今回、Kotlin コンパイラが Kotlin の `suspend` 関数と JavaScript ネイティブの [`async`/`await`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/async_function) モデルの橋渡しを自動的に処理するようになり、Kotlin と TypeScript が混在するコードベースで役立ちます。

この機能を有効にするには、`build.gradle.kts` ファイルに次のコンパイラオプションを追加します。

```kotlin
kotlin {
    js {
        compilations.all {
            compileTaskProvider.configure {
                compilerOptions {
                    freeCompilerArgs.add("-Xsuspend-lambda-exporting")
                }
            }
        }
    }
}
```

次に、関連する宣言を `@JsExport` でマークします。

```kotlin
// Kotlin
@JsExport
class TaskRunner {
    suspend fun runTask(task: suspend () -> String): String {
        return task()
    }
}
```

TypeScript 側からは、suspend ラムダが通常の `async` 関数として認識されます。

```typescript
// TypeScript
import { TaskRunner } from "..."

const runner = new TaskRunner();
const result = await runner.runTask(async () => "done");
console.log(result); // "done"
```

`@JsExport` アノテーションの詳細については、[ドキュメント](js-to-kotlin-interop.md#jsexport-annotation) を参照してください。

## Gradle {id="gradle"}

Kotlin 2.4.20 は、Gradle 7.6.3 から 9.7.0 までと完全に互換性があります。また、最新の Gradle リリースまでのバージョンも使用できます。ただし、その場合、非推奨の警告が発生する可能性があり、一部の新しい Gradle 機能が動作しない場合があることに注意してください。

また、Kotlin 2.4.20 には Problems API との統合の改善も含まれています。

### Problems API におけるレポート機能の改善 {id="improved-reporting-in-problems-api"}
<secondary-label ref="gradle"/>

Kotlin 2.2.0 は、[Kotlin Gradle プラグイン（KGP）が Gradle の Problems API と統合された](whatsnew22.md#integration-of-problems-api-within-kgp-diagnostics) 最初のリリースでした。Kotlin 2.4.0 では、[Kotlin/JVM の Problems API へのコンパイラメッセージの書き込み](whatsnew24.md#compiler-messages-written-to-problems-api-for-kotlin-jvm) のサポートが追加されました。

Kotlin 2.4.20 では、コンパイラが [Problems API](https://docs.gradle.org/current/kotlin-dsl/gradle/org.gradle.api.problems/index.html) に渡す情報にコンパイラ診断 ID が追加されました。また、診断がこれらの ID ごとにグループ化されるため、コンパイル問題の原因を特定しやすくなりました。

Gradle 8.6 以降、KGP はこの統合をデフォルトで有効にしています。この API はまだ進化中であるため、最新の改善を活用するには最新の Gradle バージョンを使用してください。

## Build tools API {id="build-tools-api"}

Kotlin 2.4.20 では、Build tools API に Kotlin/JS、Kotlin/Wasm、および Kotlin メタデータの実験的サポートが追加されました。

### Kotlin/JS、Kotlin/Wasm、Kotlin メタデータのサポート {id="support-for-kotlin-js-kotlin-wasm-and-kotlin-metadata"}
<primary-label ref="experimental-general"/>
<secondary-label ref="bta"/>

[Kotlin 2.2.0](whatsnew22.md#new-experimental-build-tools-api) で、Build tools API（BTA）が Kotlin/JVM 向けに利用可能になりました。Kotlin 2.4.20 では、新しいターゲットである Kotlin/JS、Kotlin/Wasm、および Kotlin メタデータのサポートを追加することで、BTA の安定化に向けた次のステップを踏み出しました。

これにより、Kotlin Gradle プラグインがコンパイラとより一貫性を持って対話できるようになります。場合によっては、より高速で安定したコンパイルの恩恵を受けることもできます。

BTA は、ビルドシステムと Kotlin コンパイラエコシステムの間の抽象化レイヤーとして機能する汎用 API です。利用可能なビルドツールにおいて、Kotlin 機能のサポートや Kotlin コンパイラとの互換性の維持を支援します。

Kotlin 2.4.20 では、新しいターゲット向けのオプトインとして BTA を利用できます。試すには、`gradle.properties` ファイルに対応するプロパティを追加します。

```properties
kotlin.wasm.runViaBuildToolsApi=true
kotlin.js.runViaBuildToolsApi=true
kotlin.metadata.runViaBuildToolsApi=true
```

Kotlin 2.5.0 からは、Kotlin/JS、Kotlin/Wasm、および Kotlin メタデータにおいて BTA をデフォルトで有効にする予定です。

BTA の提案について詳しく知りたい場合やフィードバックを共有したい場合は、この [KEEP](https://github.com/Kotlin/KEEP/blob/build-tools-api/proposals/extensions/build-tools-api.md) を参照してください。

## Kotlin コンパイラ {id="kotlin-compiler"}

Kotlin 2.4.20 には、変更された Kotlin ランナーコマンド `kotlinr` に関するアップデートが含まれており、実験的な Kotlin コンパイラネイティブイメージが導入されています。

### Kotlin ランナーコマンドを `kotlin` から `kotlinr` に変更 {id="changed-the-kotlin-runner-command-from-kotlin-to-kotlinr"}
<secondary-label ref="compiler"/>

[Kotlin Toolchain](https://kotlin-toolchain.org/latest/) 内の `kotlin` コマンドとの名前の競合を回避するため、Kotlin ランナーコマンドとして `kotlin` に代わり `kotlinr` コマンドが使用されるようになりました。また、Kotlin ランナーは `kotlin` コマンドを使用した場合に警告を表示し、代わりに `kotlinr` を使用することを推奨します。

### ネイティブイメージ {id="native-image"}
<primary-label ref="experimental-general"/>
<secondary-label ref="compiler"/>

Kotlin 2.4.20 では、Kotlin コンパイラネイティブイメージの最初の[実験的（Experimental）](components-stability.md#stability-levels-explained)リリースが提供されます。ネイティブイメージは、標準の `kotlinc` コマンドラインツールの完全な代替品（drop-in replacement）となり、より高速な起動時間とより高いパフォーマンスを提供します。

ネイティブイメージを試すには、[GitHub Releases](https://github.com/JetBrains/kotlin/releases/tag/v2.4.20) からビルドをダウンロードしてください。

ネイティブイメージには、`-Xplugin` または `-Xcompiler-plugin` CLI オプションで使用できる以下のコンパイラプラグインも同梱されています。

* [Serialization](serialization.md)
* [Compose コンパイラ](compose-compiler-options.md)
* [All-open](all-open-plugin.md)
* [`no-arg`](no-arg-plugin.md)
* [レシーバ付き SAM (SAM with receiver)](sam-with-receiver-plugin.md)
* [Assignment](https://plugins.gradle.org/plugin/org.jetbrains.kotlin.plugin.assignment)
* [Lombok](lombok.md)
* [Power-assert](power-assert.md)

Kotlin コンパイラネイティブイメージの詳細については、その [README](https://github.com/JetBrains/kotlin/blob/master/prepare/compiler-native-image/README.md) を参照してください。

## 破壊的変更と非推奨化 {id="breaking-changes-and-deprecations"}

このセクションでは、重要な破壊的変更と非推奨化について取り上げます。全体像については、[互換性ガイド](compatibility-guide-24.md) を参照してください。

* Apple が 32 ビット watchOS ターゲットのサポートを終了することに伴い、`watchosArm32` [Kotlin/Native](native-target-support.md) ターゲットは非推奨になりました。Xcode 27 との互換性を確保するため、Kotlin 2.5.0 での削除が予定されています。
* Kotlin 2.4.20 より、Kotlin/Native コンパイラは、`public` インライン関数内、または別のファイルから呼び出される `internal` インライン関数内での AtomicFU アトミック操作を禁止します。
* Kotlin 2.4.20 では、webpack の npm 依存関係が 5.108.1 に更新されました。これは、プロジェクトに次の 2 つの影響を与える可能性があります。
  * webpack は、組み込みのミニファイア依存関係を `terser-webpack-plugin` から、より広範な [`minimizer-webpack-plugin`](https://www.npmjs.com/package/minimizer-webpack-plugin) に移行しました。Terser は引き続きデフォルトの JavaScript ミニファイアですが、プロジェクトが `terser-webpack-plugin` を直接設定または依存している場合は、その設定の更新が必要になる場合があります。
  * webpack は、JavaScript ファイルのモジュールタイプを判別する際に `import.meta` を無視しなくなりました。`import.meta` が存在する場合、webpack はそのファイルを ES モジュールとして扱うため、CommonJS 構文も使用しているファイルが破損する可能性があります。Kotlin/JS の場合は、[`useEsModules()` Gradle DSL を使用して ES モジュールを使用するようにターゲットを設定](js-modules.md#choose-the-target-module-system) できます。Kotlin/Wasm は、ほとんどの場合に追加の設定なしで動作します。Kotlin/Wasm で `import.meta` のエラーが発生した場合は、プロジェクトのソース、または直接・推移的依存関係が `import.meta` を使用しているかどうかを確認してください。必要に応じて自身のコードを更新してください。依存関係が原因である場合は、利用可能であれば互換性のあるバージョンに更新するか、ライブラリのメンテナーに問題を報告してください。
* Kotlin 2.4.20 より、Kotlin/Wasm は生成された JavaScript `wasmExports` API を非推奨とします。コンパイラは、警告付きで一時的に利用可能なままとなっている `wasmExports.memory` を除き、すべてのエクスポートへのアクセスを禁止します。モジュールの `WebAssembly.Memory` オブジェクトにアクセスするには、`kotlin.wasm.unsafe.wasmMemory` プロパティを使用してください。

## ドキュメントのアップデート {id="documentation-updates"}

前回のリリース以降、Kotlin エコシステムドキュメントの新しいページやチュートリアルを作成し、既存のものを刷新しました。

* [iOS デリバリーパイプラインの構成](https://kotlinlang.org/docs/multiplatform/ios-ci-cd-teamcity.html) – TeamCity を使用して Kotlin Multiplatform iOS アプリの継続的デリバリーをセットアップします。
* Compose Multiplatform のアップデート:
  * [ポップアップ](https://kotlinlang.org/docs/multiplatform/compose-popups.html) – Compose Multiplatform でポップアップを作成および構成する方法を学びます。
  * [ウィンドウおよびダイアログ API v2](https://kotlinlang.org/docs/multiplatform/compose-desktop-top-level-windows-management.html#window-and-dialog-api-v2) – Compose Multiplatform でデスクトップウィンドウとダイアログを管理するための新しい API を確認します。
  * [トレイと通知](https://kotlinlang.org/docs/multiplatform/compose-desktop-tray.html) – デスクトップ向け Compose Multiplatform でシステムトレイにアプリケーションアイコンを追加し、システム通知を送信する方法を学びます。
  * [メニューバー](https://kotlinlang.org/docs/multiplatform/compose-desktop-menu-bar.html) – デスクトップ向け Compose Multiplatform で特定のウィンドウ用のメニューバーを作成する方法を学びます。
  * [ドラッグ＆ドロップ](https://kotlinlang.org/docs/multiplatform/compose-drag-drop.html#platform-specific-data-handling) – Compose Multiplatform でドラッグ＆ドロップを実装する際のプラットフォーム固有のデータを処理します。
  * [Liquid Glass の UIKit による代替手段](https://kotlinlang.org/docs/multiplatform/ios-liquid-glass.html#alternative-skip-swiftui-and-drive-uikit-from-kotlin) – SwiftUI の代わりに UIKit ナビゲーションを使用する Liquid Glass への代替アプローチを確認します。
  * [AI エージェント用 MCP サーバー](https://kotlinlang.org/docs/multiplatform/compose-hot-reload.html#mcp-server-for-ai-agents) – Compose Hot Reload の MCP サーバーを使用して、開発ワークフローに AI エージェントを接続する方法を学びます。
* [Spring によるキャッシュ](https://spring.io/guides/gs/caching) – 新しい Kotlin の例とともに、Spring アプリケーションにキャッシュを追加する方法を学びます。
* [Exposed IntelliJ IDEA プラグイン](https://www.jetbrains.com/help/idea/exposed.html) – コード補完、データベース対応のインスペクション、ライブテンプレートを使用して、IntelliJ IDEA で Exposed を操作する方法を学びます。
* [Kotlin シリアライゼーション](serialization.md) – Kotlin データをシリアライズし、JSON 構造と型の表現をカスタマイズし、より高度なシリアライゼーションのシナリオを扱う方法を学びます。
* [Flow](coroutines-flow.md) および [Flow オペレータ](coroutines-flow-operators.md) – コールド Flow およびホット Flow の作成と収集、例外処理、および幅広いフローオペレータの使用方法について学びます。
* [コルーチンのデバッグ](coroutines-debugging.md) – デバッグモード、スタックトレース復旧、およびデバッグエージェントを使用して、JVM 上でコルーチンをデバッグする方法を学びます。
* Lincheck – Lincheck における[モデル検査（model checking）](lincheck-testing-strategies.md#model-checking)の仕組み、[操作の実行オプション](lincheck-operation-execution-options.md)の使用方法、およびテスト結果の[検証](lincheck-results-validation.md)方法を学びます。
* [kapt コンパイラプラグイン](kapt.md) – Gradle、Maven、およびコマンドラインコンパイラで kapt コンパイラプラグインを構成する方法を学びます。
* [Kotlin プロジェクトにおけるコード品質ツール](jvm-code-analysis.md) – JVM バイトコードと Kotlin コードを解析するためのツールを確認します。
* [Maven での Power-assert プラグイン](jvm-test-maven.md#get-detailed-failure-messages) – Power-assert プラグインを使用して、より詳細なテスト失敗メッセージを取得する方法を学びます。
* [KSP による複数ラウンド処理](ksp-multi-round.md) – 生成されたファイル、遅延シンボル、検証など、KSP が複数の処理ラウンドにわたってどのように機能するかを確認します。
* 表示不可能な型（Non-denotable types） – Kotlin における[プラットフォーム型](java-interop.md#null-safety-and-platform-types)、[キャプチャ型](generics.md#captured-types)、および[交差型 (intersection types)](typecasts.md#intersection-types)について学びます。
* [型エイリアス](type-aliases.md) – 型エイリアスのスコープと可視性について学びます。
* [This 式](this-expressions.md) – 暗黙的な `this` がどのように解決されるか、およびレシーバを参照するために明示的に `this` を使用するタイミングを学びます。
* [文字列](strings.md) – 文字列テンプレート、一般的な文字列操作、文字列の構築、および型変換について学びます。
* [パッケージとインポート](packages.md) – パッケージとインポートを使用して Kotlin コードを整理する方法を学びます。