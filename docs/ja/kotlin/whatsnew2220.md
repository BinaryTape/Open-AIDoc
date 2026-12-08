[//]: # (title: Kotlin 2.2.20 の新機能)

<web-summary>新しい言語機能、Kotlin Multiplatform、JVM、Native、JS、Wasm のアップデート、Gradle および Maven のビルドツールサポートを網羅した Kotlin 2.2.20 リリースノートをお読みください。</web-summary>

_[リリース日: 2025年9月10日](releases.md#release-history)_

<tldr>
    <p>バグ修正リリース 2.2.21 の詳細については、<a href="https://github.com/JetBrains/kotlin/releases/tag/v2.2.21">チェンジログ</a>を参照してください。</p>
</tldr>

Kotlin 2.2.20 がリリースされ、Web 開発に重要な変更がもたらされました。[Kotlin/Wasm はベータ版（Beta）となり](#kotlin-wasm)、[JavaScript 相互運用における例外処理の改善](#improved-exception-handling-in-kotlin-wasm-and-javascript-interop)、[npm 依存関係管理の改善](#separated-npm-dependencies)、[設定不要のブラウザデバッグサポート](#support-for-debugging-in-browsers-without-configuration)、そして新しい [`js` および `wasmJs` ターゲット用の共有ソースセット](#shared-source-set-for-js-and-wasmjs-targets)が含まれています。

さらに、主なハイライトは以下のとおりです。

* **Kotlin Multiplatform**: [Swift エクスポートがデフォルトで利用可能](#swift-export-available-by-default)、[Kotlin ライブラリ向けの安定したクロスプラットフォームコンパイル](#stable-cross-platform-compilation-for-kotlin-libraries)、[共通依存関係を宣言するための新しいアプローチ](#new-approach-for-declaring-common-dependencies)。
* **言語機能**: [suspend 関数タイプを持つオーバーロードにラムダを渡す際のオーバーロード解決の改善](#improved-overload-resolution-for-lambdas-with-suspend-function-types)。
* **Kotlin/Native**: [Xcode 26 のサポート、スタックカナリア、リリースバイナリのバイナリサイズ縮小](#kotlin-native)。
* **Kotlin/JS**: [`Long` 値を JavaScript の `BigInt` にコンパイル](#usage-of-the-bigint-type-to-represent-kotlin-s-long-type)。

> Compose Multiplatform for web がベータ版になりました。詳細は[ブログ記事](https://blog.jetbrains.com/kotlin/2025/09/compose-multiplatform-1-9-0-compose-for-web-beta/)をご覧ください。
>
{style="note"}

こちらの動画でもアップデートの簡単な概要をご覧いただけます。

<video src="https://www.youtube.com/v/QWpp5-LlTqA" title="What's new in Kotlin 2.2.21"/>

> Kotlin のリリースサイクルの詳細については、[Kotlin リリースプロセス](releases.md)を参照してください。
>
{style="tip"}

## IDE サポート {id="ide-support"}

Kotlin 2.2.20 をサポートする Kotlin プラグインは、IntelliJ IDEA および Android Studio の最新バージョンにバンドルされています。
アップデートするには、ビルドスクリプト内の Kotlin バージョンを 2.2.20 に変更するだけです。

詳細は [新しいリリースへのアップデート](releases.md#update-to-a-new-kotlin-version) を参照してください。

## 言語機能 {id="language"}

Kotlin 2.2.20 では、Kotlin 2.3.0 で計画されている次期言語機能を試すことができます。これには、[`suspend` 関数タイプを持つオーバーロードにラムダを渡す際のオーバーロード解決の改善](#improved-overload-resolution-for-lambdas-with-suspend-function-types)や、[明示的な戻り値の型を持つ式本体での `return` 文のサポート](#support-for-return-statements-in-expression-bodies-with-explicit-return-types)が含まれます。また、本リリースには [`when` 式の網羅性チェックの改善](#data-flow-based-exhaustiveness-checks-for-when-expressions)、[reified された `Throwable` の catch](#support-for-reified-types-in-catch-clauses)、および [Kotlin Contracts（契約）の改善](#improved-kotlin-contracts)も含まれています。

### `suspend` 関数タイプを持つラムダに対するオーバーロード解決の改善 {id="improved-overload-resolution-for-lambdas-with-suspend-function-types"}

従来、通常の関数タイプと `suspend` 関数タイプの両方で関数をオーバーロードした場合、ラムダを渡す際に曖昧さ（ambiguity）エラーが発生していました。明示的な型キャストを行うことでこのエラーを回避できましたが、コンパイラは誤って `No cast needed`（キャストは不要です）という警告を出力していました。

```kotlin
// 2つのオーバーロードを定義
fun transform(block: () -> Int) {}
fun transform(block: suspend () -> Int) {}

fun test() {
    // オーバーロード解決の曖昧さにより失敗する
    transform({ 42 })

    // 明示的なキャストを使用するが、コンパイラは誤って
    // "No cast needed" 警告を報告する
    transform({ 42 } as () -> Int)
}
```

今回の変更により、通常の関数タイプと `suspend` 関数タイプのオーバーロードが定義されている場合、キャストのないラムダは通常のオーバーロードに解決されるようになります。suspend のオーバーロードに明示的に解決するには、`suspend` キーワードを使用します。

```kotlin
// transform(() -> Int) に解決される
transform({ 42 })

// transform(suspend () -> Int) に解決される
transform(suspend { 42 })
```

この動作は Kotlin 2.3.0 でデフォルトで有効になる予定です。今すぐテストするには、次のコンパイラオプションを使用して言語バージョンを `2.3` に設定してください。

```kotlin
-language-version 2.3
```

または、`build.gradle(.kts)` ファイルで次のように設定します。

```kotlin
kotlin {
    compilerOptions {
        languageVersion.set(org.jetbrains.kotlin.gradle.dsl.KotlinVersion.KOTLIN_2_3)
    }
}
```

課題トラッカー [YouTrack](https://youtrack.jetbrains.com/issue/KT-23610) へのフィードバックをお待ちしております。

### 明示的な戻り値の型を持つ式本体での `return` 文のサポート {id="support-for-return-statements-in-expression-bodies-with-explicit-return-types"}

従来、式本体（expression body）で `return` を使用すると、関数の戻り値の型が `Nothing` と推論される可能性があったため、コンパイラエラーが発生していました。

```kotlin
fun example() = return 42
// Error: Returns are prohibited for functions with an expression body
```

今回の変更により、戻り値の型が明示的に記述されている場合に限り、式本体内で `return` を使用できるようになりました。

```kotlin
// 戻り値の型を明示的に指定
fun getDisplayNameOrDefault(userId: String?): String = getDisplayName(userId ?: return "default")

// 戻り値の型が明示的に指定されていないため失敗する
fun getDisplayNameOrDefault(userId: String?) = getDisplayName(userId ?: return "default")
```

同様に、式本体を持つ関数内のラムダやネストされた式の中の `return` 文も、以前は意図せずコンパイルされていました。Kotlin では、戻り値の型が明示的に指定されている場合に限り、これらのケースをサポートするようになりました。明示的な戻り値の型がないケースは、Kotlin 2.3.0 で非推奨（deprecated）となる予定です。

```kotlin
// 戻り値の型が明示的に指定されておらず、return 文がラムダ内にある
// これは非推奨になる予定
fun returnInsideLambda() = run { return 42 }

// 戻り値の型が明示的に指定されておらず、return 文がローカル変数の初期化式内にある
// これは非推奨になる予定
fun returnInsideIf() = when {
    else -> {
        val result = if (someCondition()) return "" else "value"
        result
    }
}
```

この動作は Kotlin 2.3.0 でデフォルトで有効になる予定です。今すぐテストするには、次のコンパイラオプションを使用して言語バージョンを `2.3` に設定してください。

```kotlin
-language-version 2.3
```

または、`build.gradle(.kts)` ファイルで次のように設定します。

```kotlin
kotlin {
    compilerOptions {
        languageVersion.set(org.jetbrains.kotlin.gradle.dsl.KotlinVersion.KOTLIN_2_3)
    }
}
```

課題トラッカー [YouTrack](https://youtrack.jetbrains.com/issue/KT-76926) へのフィードバックをお待ちしております。

### `when` 式のデータフローに基づく網羅性チェック {id="data-flow-based-exhaustiveness-checks-for-when-expressions"}
<primary-label ref="experimental-opt-in"/>

Kotlin 2.2.20 では、`when` 式に対して**データフローに基づく（data-flow-based）**網羅性チェックが導入されました。
以前は、コンパイラのチェックは `when` 式自体に限定されていたため、冗長な `else` 分岐の追加を強いられることがよくありました。
このアップデートにより、コンパイラが事前の条件チェックや早期リターンを追跡するようになったため、冗長な `else` 分岐を削除できるようになりました。

例えば、コンパイラは `if` 条件が満たされた際に関数がリターンすることを認識するため、`when` 式は残りのケースのみを処理すればよくなります。

```kotlin
enum class UserRole { ADMIN, MEMBER, GUEST }

fun getPermissionLevel(role: UserRole): Int {
    // when 式の外で Admin のケースをカバー
    if (role == UserRole.ADMIN) return 99

    return when (role) {
        UserRole.MEMBER -> 10
        UserRole.GUEST -> 1
        // この else 分岐を含める必要はもうありません
        // else -> throw IllegalStateException()
    }
}
```

この機能は[実験的（Experimental）](components-stability.md#stability-levels-explained)です。
有効にするには、`build.gradle(.kts)` ファイルに次のコンパイラオプションを追加してください。

```kotlin
kotlin {
    compilerOptions {
        freeCompilerArgs.add("-Xdata-flow-based-exhaustiveness")
    }
}
```

### `catch` 節での reified 型のサポート {id="support-for-reified-types-in-catch-clauses"}
<primary-label ref="experimental-opt-in"/>

Kotlin 2.2.20 では、`inline` 関数の `catch` 節で [reified（実体化された）ジェネリック型パラメータ](inline-functions.md#reified-type-parameters)を使用できるようになりました。

以下はその例です。

```kotlin
inline fun <reified ExceptionType : Throwable> handleException(block: () -> Unit) {
    try {
        block()
        // 変更後はこれが許可されます
    } catch (e: ExceptionType) {
        println("Caught specific exception: ${e::class.simpleName}")
    }
}

fun main() {
    // IOException をスローする可能性のあるアクションを実行
    handleException<java.io.IOException> {
        throw java.io.IOException("File not found")
    }
    // Caught specific exception: IOException
}
```

以前は、`inline` 関数で reified された `Throwable` 型を catch しようとするとエラーが発生していました。

この動作は Kotlin 2.4.0 でデフォルトで有効になる予定です。
今すぐ使用するには、`build.gradle(.kts)` ファイルに次のコンパイラオプションを追加してください。

```kotlin
kotlin {
    compilerOptions {
        freeCompilerArgs.add("-Xallow-reified-type-in-catch")
    }
}
```

Kotlin チームは、外部コントリビューターである [Iven Krall](https://github.com/kralliv) 氏の貢献に感謝いたします。

### Kotlin Contracts の改善 {id="improved-kotlin-contracts"}
<primary-label ref="experimental-opt-in"/>

Kotlin 2.2.20 では、[Kotlin Contracts（契約）](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.contracts/contract.html)に関して以下のようないくつかの改善が導入されています。

* [契約の型アサーションにおけるジェネリクスのサポート](#support-for-generics-in-contract-type-assertions)。
* [プロパティアクセサおよび特定の演算子関数内での契約のサポート](#support-for-contracts-inside-property-accessors-and-specific-operator-functions)。
* 条件が満たされた場合に非 null の戻り値を保証する方法としての、[契約における `returnsNotNull()` 関数のサポート](#support-for-the-returnsnotnull-function-in-contracts)。
* ラムダ内で条件が真であると仮定できるようにする、[新しい `holdsIn` キーワード](#new-holdsin-keyword)。

これらの改善は[実験的（Experimental）](components-stability.md#stability-levels-explained)です。オプトインするには、契約を宣言する際に引き続き `@OptIn(ExperimentalContracts::class)` アノテーションを使用する必要があります。`holdsIn` キーワードおよび `returnsNotNull()` 関数には、`@OptIn(ExperimentalExtendedContracts::class)` アノテーションも必要です。

これらの改善を使用するには、後述の各セクションで説明されているコンパイラオプションも追加する必要があります。

[課題トラッカー](https://kotl.in/issue) へのフィードバックをお待ちしております。

#### 契約の型アサーションにおけるジェネリクスのサポート {id="support-for-generics-in-contract-type-assertions"}

ジェネリック型に対して型アサーションを行う契約を記述できるようになりました。

```kotlin
import kotlin.contracts.*

sealed class Failure {
    class HttpError(val code: Int) : Failure()
    // 他の失敗型をここに挿入
}

sealed class Result<out T, out F : Failure> {
    class Success<T>(val data: T) : Result<T, Nothing>()
    class Failed<F : Failure>(val failure: F) : Result<Nothing, F>()
}

@OptIn(ExperimentalContracts::class)
// ジェネリック型をアサートするために契約を使用
fun <T, F : Failure> Result<T, F>.isHttpError(): Boolean {
    contract {
        returns(true) implies (this@isHttpError is Result.Failed<Failure.HttpError>)
    }
    return this is Result.Failed && this.failure is Failure.HttpError
}
```

この例では、契約が `Result` オブジェクトに対して型アサーションを実行するため、コンパイラはそれをアサートされたジェネリック型に安全に[スマートキャスト](typecasts.md#smart-casts)できます。

この機能は[実験的（Experimental）](components-stability.md#stability-levels-explained)です。オプトインするには、`build.gradle(.kts)` ファイルに次のコンパイラオプションを追加してください。

```kotlin
kotlin {
    compilerOptions {
        freeCompilerArgs.add("-Xallow-contracts-on-more-functions")
    }
}
```

#### プロパティアクセサおよび特定の演算子関数内での契約のサポート {id="support-for-contracts-inside-property-accessors-and-specific-operator-functions"}

プロパティアクセサおよび特定の演算子関数（operator functions）内で契約を定義できるようになりました。
これにより、より多くの種類の宣言で契約を使用できるようになり、柔軟性が向上します。

例えば、ゲッター内で契約を使用して、レシーバオブジェクトのスマートキャストを有効にすることができます。

```kotlin
import kotlin.contracts.*

val Any.isHelloString: Boolean
    get() {
        @OptIn(ExperimentalContracts::class)
        // ゲッターが true を返したときにレシーバを String にスマートキャストできるようにする
        contract { returns(true) implies (this@isHelloString is String) }
        return "hello" == this
    }

fun printIfHelloString(x: Any) {
    if (x.isHelloString) {
        // レシーバが String にスマートキャストされた後、その長さを出力
        println(x.length)
        // 5
    }
}
```

さらに、以下の演算子関数で契約を使用できます。

* `invoke`
* `contains`
* `rangeTo`, `rangeUntil`
* `componentN`
* `iterator`
* `unaryPlus`, `unaryMinus`, `not`
* `inc`, `dec`

演算子関数内で契約を使用して、ラムダ内での変数の初期化を保証する例を以下に示します。

```kotlin
import kotlin.contracts.*

class Runner {
    @OptIn(ExperimentalContracts::class)
    // ラムダ内で代入された変数の初期化を有効にする
    operator fun invoke(block: () -> Unit) {
        contract {
            callsInPlace(block, InvocationKind.EXACTLY_ONCE)
        }
        block()
    }
}

fun testOperator(runner: Runner) {
    val number: Int
    runner {
        number = 1
    }
    // 契約によって保証された確実な初期化の後、値を出力
    println(number)
    // 1
}
```

この機能は[実験的（Experimental）](components-stability.md#stability-levels-explained)です。オプトインするには、`build.gradle(.kts)` ファイルに次のコンパイラオプションを追加してください。

```kotlin
kotlin {
    compilerOptions {
        freeCompilerArgs.add("-Xallow-contracts-on-more-functions")
    }
}
```

#### 契約における `returnsNotNull()` 関数のサポート {id="support-for-the-returnsnotnull-function-in-contracts"}

Kotlin 2.2.20 では、契約用の [`returnsNotNull()`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.contracts/-contract-builder/returns-not-null.html) 関数が導入されました。
この関数を使用すると、特定の条件が満たされたときに関数が非 null の値を返すことを保証できます。
これにより、null 許容型と非 null 型で分かれていた関数のオーバーロードを、単一の簡潔な関数に置き換えてコードを簡素化できます。

```kotlin
import kotlin.contracts.*

@OptIn(ExperimentalContracts::class, ExperimentalExtendedContracts::class)
fun decode(encoded: String?): String? {
    contract {
        // 入力が非 null の場合、非 null の戻り値を保証する
        (encoded != null) implies (returnsNotNull())
    }
    if (encoded == null) return null
    return java.net.URLDecoder.decode(encoded, "UTF-8")
}

fun useDecodedValue(s: String?) {
    // 戻り値が null になる可能性があるためセーフコールを使用
    decode(s)?.length
    if (s != null) {
        // スマートキャスト後、戻り値を非 null として扱う
        decode(s).length
    }
}
```

この例では、`decode()` 関数の契約によって、入力が非 null の場合にコンパイラがその戻り値をスマートキャストできるため、余分な null チェックや複数のオーバーロードが不要になります。

この機能は[実験的（Experimental）](components-stability.md#stability-levels-explained)です。オプトインするには、`build.gradle(.kts)` ファイルに次のコンパイラオプションを追加してください。

```kotlin
kotlin {
    compilerOptions {
        freeCompilerArgs.add("-Xallow-condition-implies-returns-contracts")
    }
}
```

#### 新しい `holdsIn` キーワード {id="new-holdsin-keyword"}

Kotlin 2.2.20 では、契約用の新しい [`holdsIn`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.contracts/-contract-builder/holds-in.html) キーワードが導入されました。
これを使用すると、特定のラムダ内でブール条件が `true` であると仮定されるように指定できます。これにより、契約を使用した条件付きスマートキャストを備えた DSL を構築できます。

以下はその例です。

```kotlin
import kotlin.contracts.*

@OptIn(ExperimentalContracts::class, ExperimentalExtendedContracts::class)
fun <T> T.alsoIf(condition: Boolean, block: (T) -> Unit): T {
    contract {
        // ラムダが最大で1回実行されることを宣言
        callsInPlace(block, InvocationKind.AT_MOST_ONCE)
        // ラムダ内では条件が真であると仮定されることを宣言
        condition holdsIn block
    }
    if (condition) block(this)
    return this
}

fun useApplyIf(input: Any) {
    val result = listOf(1, 2, 3)
        .first()
        .alsoIf(input is Int) {
            // input パラメータはラムダ内で Int にスマートキャストされる
            // input とリストの最初の要素の合計を出力
            println(input + it)
            // 2
        }
        .toString()
}
```

この機能は[実験的（Experimental）](components-stability.md#stability-levels-explained)です。オプトインするには、`build.gradle(.kts)` ファイルに次のコンパイラオプションを追加してください。

```kotlin
kotlin {
    compilerOptions {
        freeCompilerArgs.add("-Xallow-holdsin-contract")
    }
}
```

## Kotlin/JVM: `when` 式での `invokedynamic` サポート {id="kotlin-jvm-support-invokedynamic-with-when-expressions"}
<primary-label ref="experimental-opt-in"/> 

Kotlin 2.2.20 では、`when` 式を `invokedynamic` でコンパイルできるようになりました。従来、複数の型チェックを持つ `when` 式は、バイトコード内で長い `instanceof` チェックのチェーンにコンパイルされていました。

以下の条件が満たされている場合、Java の `switch` 文によって生成されるバイトコードと同様に、`invokedynamic` を `when` 式で使用してより小さなバイトコードを生成できるようになりました。

* `else` 以外のすべての条件が `is` または `null` チェックであること。
* 式に[ガード条件（`if`）](control-flow.md#guard-conditions-in-when-expressions)が含まれていないこと。
* 条件に、可変の Kotlin コレクション（`MutableList`）や関数タイプ（`kotlin.Function1`、`kotlin.Function2` など）、直接型チェックできない型が含まれていないこと。
* `else` 以外の条件が少なくとも2つあること。
* すべての分岐が `when` 式の同じ対象をチェックしていること。

例:

```kotlin
open class Example

class A : Example()
class B : Example()
class C : Example()

fun test(e: Example) = when (e) {
    // SwitchBootstraps.typeSwitch を伴う invokedynamic を使用
    is A -> 1
    is B -> 2
    is C -> 3
    else -> 0
}
```

この新機能を有効にすると、この例の `when` 式は複数の `instanceof` チェックではなく、単一の `invokedynamic` 型スイッチにコンパイルされます。

この機能を有効にするには、JVM ターゲット 21 以上で Kotlin コードをコンパイルし、次のコンパイラオプションを追加してください。

```bash
-Xwhen-expressions=indy
```

または、`build.gradle(.kts)` ファイルの `compilerOptions {}` ブロックに追加します。

```kotlin
kotlin {
    compilerOptions {
        freeCompilerArgs.add("-Xwhen-expressions=indy")
    }
}
```

この機能は[実験的（Experimental）](components-stability.md#stability-levels-explained)です。課題トラッカー [YouTrack](https://youtrack.jetbrains.com/issue/KT-65688) へのフィードバックをお待ちしております。

## Kotlin Multiplatform {id="kotlin-multiplatform"}

Kotlin 2.2.20 では、Kotlin Multiplatform に大きな変更が導入されています。Swift エクスポートがデフォルトで利用可能になり、新しい共有ソースセットが追加され、共通依存関係を管理するための新しいアプローチを試すことができます。

### Swift エクスポートがデフォルトで利用可能 {id="swift-export-available-by-default"}
<primary-label ref="experimental-general"/> 

Kotlin 2.2.20 では、Swift エクスポートの実験的サポートが導入されました。Kotlin のソースを直接エクスポートし、Swift からイディオマティック（慣用的）に Kotlin コードを呼び出すことができるようになり、Objective-C ヘッダーが不要になります。

これにより、Apple ターゲット向けのマルチプラットフォーム開発が大幅に改善されるはずです。例えば、トップレベル関数を持つ Kotlin モジュールがある場合、Swift エクスポートにより、Objective-C の分かりにくいアンダースコアやマングルされた名前を排除した、モジュール固有のクリーンなインポートが可能になります。

主な特徴は以下のとおりです。

* **マルチモジュールサポート**。各 Kotlin モジュールは個別の Swift モジュールとしてエクスポートされ、関数呼び出しが簡素化されます。
* **パッケージサポート**。エクスポート時に Kotlin パッケージが明示的に保持され、生成された Swift コードでの名前の衝突が回避されます。
* **型エイリアス**。Kotlin の型エイリアス（type alias）が Swift にエクスポートされて保持されるため、可読性が向上します。
* **プリミティブ型の null 許容性の向上**。null 許容性を維持するために `Int?` などの型を `KotlinInt` のようなラッパークラスにボクシングする必要があった Objective-C の相互運用とは異なり、Swift エクスポートでは null 許容性情報が直接変換されます。
* **オーバーロード**。Swift 内で Kotlin のオーバーロードされた関数を曖昧さなく呼び出すことができます。
* **フラット化されたパッケージ構造**。Kotlin パッケージを Swift の enum に変換し、生成された Swift コードからパッケージプレフィックスを削除できます。
* **モジュール名のカスタマイズ**。Kotlin プロジェクトの Gradle 設定で、出力される Swift モジュール名をカスタマイズできます。

#### Swift エクスポートを有効にする方法 {id="how-to-enable-swift-export"}

この機能は現在[実験的（Experimental）](components-stability.md#stability-levels-explained)であり、iOS フレームワークを Xcode プロジェクトに接続するために[直接統合（direct integration）](https://kotlinlang.org/docs/multiplatform/multiplatform-direct-integration.html)を使用しているプロジェクトでのみ動作します。これは、IntelliJ IDEA の Kotlin Multiplatform プラグインまたは [Web ウィザード](https://kmp.jetbrains.com/)で作成されたマルチプラットフォームプロジェクトの標準的な構成です。

Swift エクスポートを試すには、Xcode プロジェクトを設定します。

1. Xcode でプロジェクト設定を開きます。
2. **Build Phases** タブで、`embedAndSignAppleFrameworkForXcode` タスクを含む **Run Script** フェーズを見つけます。
3. Run Script フェーズで、代わりに `embedSwiftExportForXcode` タスクを実行するようにスクリプトを調整します。

   ```bash
   ./gradlew :<Shared module name>:embedSwiftExportForXcode
   ```

   ![Swift エクスポートスクリプトの追加](xcode-swift-export-run-script-phase.png){width=700}

4. プロジェクトをビルドします。Swift モジュールがビルド出力ディレクトリに生成されます。

この機能はデフォルトで利用可能です。以前のリリースで既に有効にしていた場合は、`gradle.properties` ファイルから `kotlin.experimental.swift-export.enabled` を削除できます。

> 時間を節約するために、Swift エクスポートが設定済みの[公開サンプル](https://github.com/Kotlin/swift-export-sample)をクローンしてご利用ください。
>
{style="tip"}

Swift エクスポートの詳細については、[ドキュメント](native-swift-export.md)を参照してください。

#### フィードバックのお願い {id="leave-feedback"}

今後の Kotlin リリースで、Swift エクスポートのサポートを拡張し、段階的に安定化させていく予定です。Kotlin 2.2.20 の後は、コルーチン（coroutines）や Flow を中心に、Kotlin と Swift の相互運用性の向上に注力します。

Swift エクスポートのサポートは、Kotlin Multiplatform にとって大きな変更です。フィードバックをお待ちしております。

* Kotlin Slack で開発チームに直接お問い合わせください。[招待を受け取り](https://surveys.jetbrains.com/s3/kotlin-slack-sign-up?_gl=1*ju6cbn*_ga*MTA3MTk5NDkzMC4xNjQ2MDY3MDU4*_ga_9J976DJZ68*MTY1ODMzNzA3OS4xMDAuMS4xNjU4MzQwODEwLjYw)、[#swift-export](https://kotlinlang.slack.com/archives/C073GUW6WN9) チャンネルに参加してください。
* Swift エクスポートで発生した問題は、[YouTrack](https://kotl.in/issue) でご報告ください。

### `js` および `wasmJs` ターゲット用の共有ソースセット {id="shared-source-set-for-js-and-wasmjs-targets"}

従来、Kotlin Multiplatform には、JavaScript（`js`）と WebAssembly（`wasmJs`）の Web ターゲット用の共有ソースセットがデフォルトで含まれていませんでした。
`js` と `wasmJs` の間でコードを共有するには、カスタムソースセットを手動で設定するか、`js` 用と `wasmJs` 用の2か所にコードを書く必要がありました。例:

```kotlin
// commonMain
expect suspend fun readCopiedText(): String

// jsMain
external interface Navigator { val clipboard: Clipboard }
// JS と Wasm で相互運用が異なる
external interface Clipboard { fun readText(): Promise<String> }
external val navigator: Navigator

suspend fun readCopiedText(): String {
    // JS と Wasm で相互運用が異なる
    return navigator.clipboard.readText().await()
}

// wasmJsMain
external interface Navigator { val clipboard: Clipboard }
external interface Clipboard { fun readText(): Promise<JsString> }
external val navigator: Navigator

suspend fun readCopiedText(): String {
    return navigator.clipboard.readText().await().toString()
}
```

本リリース以降、[デフォルト階層テンプレート（default hierarchy template）](https://kotlinlang.org/docs/multiplatform/multiplatform-hierarchy.html#default-hierarchy-template)を使用すると、Kotlin Gradle プラグインによって Web 用の新しい共有ソースセット（`webMain` と `webTest` で構成）が追加されます。

この変更により、`web` ソースセットは `js` と `wasmJs` 両方のソースセットの親になります。更新されたソースセットの階層は以下のようになります。

![Web でデフォルト階層テンプレートを使用する例](default-hierarchy-example-with-web.svg)

新しいソースセットにより、`js` と `wasmJs` の両ターゲット共通のコードを1つ記述するだけで済みます。共有コードを `webMain` に配置すれば、両方で自動的に動作します。

```kotlin
// commonMain
expect suspend fun readCopiedText(): String

// webMain
@OptIn(ExperimentalWasmJsInterop::class)
private suspend fun <R : JsAny?> Promise<R>.await(): R = suspendCancellableCoroutine { continuation ->
    this.then(
        onFulfilled = { continuation.resumeWith(Result.success(it)); null },
        onRejected = { continuation.resumeWithException(it.asJsException()); null }
    )
}

external interface Navigator { val clipboard: Clipboard }
external interface Clipboard { fun readText(): Promise<JsString> }
external val navigator: Navigator

actual suspend fun readCopiedText(): String {
    return navigator.clipboard.readText().await().toString()
}
```

このアップデートにより、`js` ターゲットと `wasmJs` ターゲット間のコード共有が簡単になります。特に以下の2つのケースで役立ちます。

* ライブラリ作成者が、コードを重複させることなく `js` と `wasmJs` の両ターゲットのサポートを追加したい場合。
* Web をターゲットとする Compose Multiplatform アプリケーションを開発しており、より幅広いブラウザ互換性のために `js` と `wasmJs` の両ターゲットへのクロスコンパイルを可能にしたい場合。このフォールバックモードにより、作成した Web サイトは、モダンブラウザでは `wasmJs` を、古いブラウザでは `js` を使用することで、設定なしですべてのブラウザで動作します。

この機能を試すには、`build.gradle(.kts)` ファイルの `kotlin {}` ブロックで [デフォルト階層テンプレート](https://kotlinlang.org/docs/multiplatform/multiplatform-hierarchy.html#default-hierarchy-template) を使用します。

```kotlin
kotlin {
    js()
    wasmJs()

    // webMain および webTest を含むデフォルトのソースセット階層を有効にする
    applyDefaultHierarchyTemplate()
}
```

デフォルト階層を使用する前に、カスタムの共有ソースセットを持つプロジェクトがある場合や、`js("web")` ターゲットの名前を変更している場合は、競合の可能性を慎重に検討してください。これらの競合を解決するには、競合しているソースセットまたはターゲットの名前を変更するか、デフォルト階層を使用しないようにしてください。

### Kotlin ライブラリ向けの安定したクロスプラットフォームコンパイル {id="stable-cross-platform-compilation-for-kotlin-libraries"}

Kotlin 2.2.20 では、重要な[ロードマップ項目](https://youtrack.jetbrains.com/issue/KT-71290)が完了し、Kotlin ライブラリ向けのクロスプラットフォームコンパイルが安定化しました。

任意の[サポートされているホスト](native-target-support.md#hosts)を使用して、Kotlin ライブラリ公開用の `.klib` アーティファクトを生成できるようになりました。これにより、従来は Mac マシンが必要だった Apple ターゲットをはじめ、公開プロセスが大幅に効率化されます。

この機能はデフォルトで利用可能です。以前に `kotlin.native.enableKlibsCrossCompilation=true` でクロスコンパイルを有効にしていた場合は、`gradle.properties` ファイルから削除できます。

残念ながら、まだいくつかの制限が存在します。以下の場合には、依然として Mac マシンを使用する必要があります。

* ライブラリまたは依存モジュールに [cinterop の依存関係](native-c-interop.md)がある場合。
* プロジェクトで [CocoaPods 連携](https://kotlinlang.org/docs/multiplatform/multiplatform-cocoapods-overview.html)が設定されている場合。
* Apple ターゲット向けの[最終バイナリ](https://kotlinlang.org/docs/multiplatform/multiplatform-build-native-binaries.html)をビルドまたはテストする必要がある場合。

マルチプラットフォームライブラリの公開に関する詳細については、[ドキュメント](https://kotlinlang.org/docs/multiplatform/multiplatform-publish-lib-setup.html)を参照してください。

### 共通依存関係を宣言するための新しいアプローチ {id="new-approach-for-declaring-common-dependencies"}
<primary-label ref="experimental-opt-in"/>

Gradle によるマルチプラットフォームプロジェクトのセットアップを簡素化するため、プロジェクトが Gradle 8.8 以上を使用している場合、Kotlin 2.2.20 では最上位の `dependencies {}` ブロックを使用して `kotlin {}` ブロック内で共通の依存関係を宣言できるようになりました。
これらの依存関係は、`commonMain` ソースセットで宣言されたかのように動作します。この機能は、Kotlin/JVM や Android 専用プロジェクトで使用する依存関係ブロックと同様に機能し、Kotlin Multiplatform では[実験的（Experimental）](components-stability.md#stability-levels-explained)として提供されます。

プロジェクトレベルで共通の依存関係を宣言することで、ソースセット間での繰り返しの設定が削減され、ビルド設定の合理化に役立ちます。必要に応じて、各ソースセットにプラットフォーム固有の依存関係を追加することも引き続き可能です。

この機能を試すには、最上位の `dependencies {}` ブロックの前に `@OptIn(ExperimentalKotlinGradlePluginApi::class)` アノテーションを追加してオプトインします。例:

```kotlin
kotlin {
    @OptIn(ExperimentalKotlinGradlePluginApi::class)
    dependencies {
        implementation("org.jetbrains.kotlinx:kotlinx-coroutines-core:%coroutinesVersion%")
    }
}
```

この機能に対するフィードバックは、[YouTrack](https://youtrack.jetbrains.com/issue/KT-76446) にお寄せください。

### 依存関係におけるターゲットサポートの新しい診断 {id="new-diagnostic-for-target-support-in-dependencies"}

Kotlin 2.2.20 より前は、ビルドスクリプト内の依存関係がソースセットで必要なすべてのターゲットをサポートしていない場合、Gradle によって生成されるエラーメッセージから問題を理解することが困難でした。

Kotlin 2.2.20 では、各依存関係がどのターゲットをサポートし、どのターゲットをサポートしていないかを明確に示す新しい診断が導入されました。

この診断はデフォルトで有効になっています。何らかの理由で無効にする必要がある場合は、この [YouTrack の課題](https://kotl.in/kmp-dependencies-diagnostic-issue) のコメントでお知らせください。`gradle.properties` ファイルで次の Gradle プロパティを使用すると、診断を無効にできます。

| プロパティ | 説明 |
|----------------------------------------------------------|----------------------------------------------------------------|
| `kotlin.kmp.eagerUnresolvedDependenciesDiagnostic=false` | メタデータのコンパイルおよびインポートに対してのみ診断を実行する |
| `kotlin.kmp.unresolvedDependenciesDiagnostic=false`      | 診断を完全に無効化する |

## Kotlin/Native {id="kotlin-native"}

本リリースでは、Xcode 26 のサポート、Objective-C/Swift との相互運用性の改善、デバッグ、および新しいバイナリオプションが追加されています。

### Xcode 26 のサポート {id="support-for-xcode-26"}

Kotlin 2.2.2**1** 以降、Kotlin/Native コンパイラは Xcode の最新安定版である Xcode 26 をサポートしています。
Xcode をアップデートして最新の API にアクセスし、Apple オペレーティングシステム向けの Kotlin プロジェクトの作業を継続できるようになりました。

### バイナリでのスタックカナリアのサポート {id="support-for-stack-canaries-in-binaries"}

Kotlin 2.2.20 以降、生成される Kotlin/Native バイナリにおけるスタックカナリア（stack canaries）のサポートが追加されました。スタック保護の一部であるこのセキュリティ機能は、スタック破壊（stack smashing）から保護し、一般的なアプリケーションの脆弱性を緩和します。
Swift や Objective-C ではすでに利用可能でしたが、Kotlin でもサポートされるようになりました。

Kotlin/Native でのスタック保護の実装は、[Clang](https://clang.llvm.org/docs/ClangCommandLineReference.html#cmdoption-clang-fstack-protector) のスタックプロテクタの動作に準拠しています。

スタックカナリアを有効にするには、`gradle.properties` ファイルに次の[バイナリオプション](native-binary-options.md)を追加します。

```none
kotlin.native.binary.stackProtector=yes
```

このプロパティにより、スタック破壊に対して脆弱なすべての Kotlin 関数に対して機能が有効になります。他のモードは以下のとおりです。

* `kotlin.native.binary.stackProtector=strong`: スタック破壊に対して脆弱な関数に対して、より強力なヒューリスティックを使用します。
* `kotlin.native.binary.stackProtector=all`: すべての関数に対してスタックプロテクタを有効にします。

場合によっては、スタック保護によってパフォーマンスコストが発生する可能性があることに注意してください。

### リリースバイナリのバイナリサイズ縮小 {id="smaller-binary-size-for-release-binaries"}
<primary-label ref="experimental-opt-in"/> 

Kotlin 2.2.20 では、リリースバイナリのサイズを縮小するのに役立つ `smallBinary` オプションが導入されました。
この新しいオプションは、LLVM コンパイルフェーズ中のコンパイラのデフォルトの最適化引数として実質的に `-Oz` を設定します。

`smallBinary` オプションを有効にすると、リリースバイナリを小さくし、ビルド時間を改善できます。ただし、場合によってはランタイムパフォーマンスに影響を与える可能性があります。

この新機能は現在[実験的（Experimental）](components-stability.md#stability-levels-explained)です。プロジェクトで試すには、`gradle.properties` ファイルに次の[バイナリオプション](native-binary-options.md)を追加してください。

```none
kotlin.native.binary.smallBinary=true
```

Kotlin チームは、この機能の実装を支援してくださった [Troels Lund](https://github.com/troelsbjerre) 氏に感謝いたします。

### デバッガのオブジェクトサマリーの改善 {id="improved-debugger-object-summaries"}

Kotlin/Native は、LLDB や GDB などのデバッガツール向けに、より明確なオブジェクトサマリーを生成するようになりました。これにより、生成されるデバッグ情報の可読性が向上し、デバッグ体験が合理化されます。

例えば、次のオブジェクトについて考えてみましょう。

```kotlin
class Point(val x: Int, val y: Int)
val point = Point(1, 2)
```

以前は、インスペクションでオブジェクトのメモリアドレスへのポインタなど、限られた情報しか表示されませんでした。

```none
(lldb) v point
(ObjHeader *) point = [x: ..., y: ...]
(lldb) v point->x
(int32_t *) x = 0x0000000100274048
```

Kotlin 2.2.20 では、デバッガに実際の値を含むより詳細な情報が表示されるようになりました。

```none
(lldb) v point
(ObjHeader *) point = Point(x=1, y=2)
(lldb) v point->x
(int32_t) point->x = 1
```

Kotlin チームは、この機能の実装を支援してくださった [Nikita Nazarov](https://github.com/nikita-nazarov) 氏に感謝いたします。

Kotlin/Native でのデバッグの詳細については、[ドキュメント](native-debugging.md)を参照してください。

### Objective-C ヘッダーのブロック型での明示的な名前 {id="explicit-names-in-block-types-for-objective-c-headers"}

Kotlin 2.2.20 では、Kotlin/Native プロジェクトからエクスポートされる Objective-C ヘッダー内の Kotlin 関数タイプに明示的なパラメータ名を追加するオプションが導入されました。パラメータ名により、Xcode でのオートコンプリートの提案が向上し、Clang の警告を回避するのに役立ちます。

従来、生成された Objective-C ヘッダーでは、ブロック型内のパラメータ名が省略されていました。そのような場合、Xcode のオートコンプリートは Objective-C ブロック内にパラメータ名を含めずにその関数を呼び出すよう提案していました。そして生成されたブロックは Clang の警告を引き起こしていました。

例えば、次の Kotlin コードの場合:

```kotlin
// Kotlin:
fun greetUser(block: (name: String) -> Unit) = block("John")
```

生成された Objective-C ヘッダーにはパラメータ名がありませんでした。

```objc
// Objective-C:
+ (void)greetUserBlock:(void (^)(NSString *))block __attribute__((swift_name("greetUser(block:)")));
```

そのため、Xcode 内の Objective-C から `greetUserBlock()` 関数を呼び出す際、IDE は次のように提案していました。

```objc
// Objective-C:
greetUserBlock:^(NSString *) {
    // ...
};
```

提案にパラメータ名 `(NSString *)` がないため、Clang の警告が発生していました。

新しいオプションを使用すると、Kotlin は Kotlin の関数タイプから Objective-C のブロック型へパラメータ名を転送するため、Xcode は提案内でそれらを使用します。

```objc
// Objective-C:
greetUserBlock:^(NSString *name) {
    // ...
};
```

明示的なパラメータ名を有効にするには、`gradle.properties` ファイルに次の[バイナリオプション](native-binary-options.md)を追加します。

```none
kotlin.native.binary.objcExportBlockExplicitParameterNames=true
```

Kotlin チームは、この機能を実装してくださった [Yijie Jiang](https://github.com/edisongz) 氏に感謝いたします。

### Kotlin/Native ディストリビューションのサイズ縮小 {id="reduced-size-of-kotlin-native-distribution"}

以前の Kotlin/Native ディストリビューションには、コンパイラコードを含む2つの JAR ファイルが含まれていました。

* `konan/lib/kotlin-native.jar`
* `konan/lib/kotlin-native-compiler-embeddable.jar`

Kotlin 2.2.20 以降、`kotlin-native.jar` は公開されなくなりました。

削除された JAR ファイルは embeddable コンパイラのレガシーバージョンであり、不要となったものです。この変更により、ディストリビューションのサイズが大幅に縮小されます。

その結果として、以下のオプションは非推奨となり削除されました。

* `kotlin.native.useEmbeddableCompilerJar=false` Gradle プロパティ。代わりに、Kotlin/Native プロジェクトでは常に embeddable コンパイラ JAR ファイルが使用されます。
* `KotlinCompilerPluginSupportPlugin.getPluginArtifactForNative()` 関数。代わりに、常に [`getPluginArtifact()`](https://kotlinlang.org/api/kotlin-gradle-plugin/kotlin-gradle-plugin-api/org.jetbrains.kotlin.gradle.plugin/-kotlin-compiler-plugin-support-plugin/get-plugin-artifact.html) 関数が使用されます。

詳細については、[YouTrack の課題](https://kotl.in/KT-51301)を参照してください。

### Objective-C ヘッダーへの KDoc エクスポートをデフォルト化 {id="exporting-kdocs-to-objective-c-headers-by-default"}

Kotlin/Native の最終バイナリのコンパイル中に Objective-C ヘッダーを生成する際、[KDoc](kotlin-doc.md) コメントがデフォルトでエクスポートされるようになりました。

従来は、`-Xexport-kdoc` オプションをビルドファイルに手動で追加する必要がありました。今後は、コンパイルタスクに自動的に渡されます。

このオプションは KDoc コメントを klib に埋め込み、Apple フレームワークを生成する際に klib からコメントを抽出します。その結果、Xcode などのオートコンプリート時にクラスやメソッドのコメントが表示されるようになります。

klib から生成される Apple フレームワークへの KDoc コメントのエクスポートを無効にするには、`build.gradle(.kts)` ファイルの `binaries {}` ブロックで次のように設定します。

```kotlin
import org.jetbrains.kotlin.gradle.ExperimentalKotlinGradlePluginApi

kotlin {
    iosArm64 {
        binaries {
            framework { 
                baseName = "sdk"
                @OptIn(ExperimentalKotlinGradlePluginApi::class)
                exportKdoc.set(false)
            }
        }
    }
}
```

詳細については、[ドキュメント](native-objc-interop.md#provide-documentation-with-kdoc-comments)を参照してください。

### Apple `x86_64` ターゲットの非推奨化 {id="deprecation-of-x86-64-apple-targets"}

Apple は数年前に Intel チップを搭載したデバイスの製造を終了し、macOS Tahoe 26 が Intel ベースのアーキテクチャをサポートする最後の OS バージョンになると[最近発表しました](https://www.youtube.com/live/51iONeETSng?t=3288s)。

これにより、ビルドエージェント上でこれらのターゲットを適切にテストすることがますます困難になっています。特に、macOS 26 に付属するサポート対象の Xcode バージョンを更新する今後の Kotlin リリースではそれが顕著になります。

Kotlin 2.2.20 以降、`macosX64` および `iosX64` ターゲットはサポート Tier 2 に降格されました。これは、ターゲットがコンパイルされることを確認するために CI で定期的にテストされるものの、正常に実行されることを確認するための自動テストは行われない可能性があることを意味します。

Kotlin 2.2.20 〜 2.4.0 のリリースサイクルの間に、すべての Apple `x86_64` ターゲットを段階的に非推奨にし、最終的にサポートを削除する予定です。これには以下のターゲットが含まれます。

* `macosX64`
* `iosX64`
* `tvosX64`
* `watchosX64`

サポート Tier の詳細については、[Kotlin/Native ターゲットサポート](native-target-support.md)を参照してください。

## Kotlin/Wasm {id="kotlin-wasm"}

Kotlin/Wasm はベータ版（Beta）となり、分離された npm 依存関係、[JavaScript 相互運用における洗練された例外処理](#improved-exception-handling-in-kotlin-wasm-and-javascript-interop)、[設定不要のブラウザデバッグサポート](#support-for-debugging-in-browsers-without-configuration)などの改善とともに、より高い安定性を提供します。

### 分離された npm 依存関係 {id="separated-npm-dependencies"}

従来、Kotlin/Wasm プロジェクトでは、Kotlin ツールチェーンの依存関係とユーザー独自の依存関係の両方を含むすべての [npm](https://www.npmjs.com/) 依存関係がプロジェクトフォルダ内に一緒にインストールされていました。また、それらはプロジェクトのロックファイル（`package-lock.json` または `yarn.lock`）にも一緒に記録されていました。

そのため、Kotlin ツールチェーンの依存関係が更新されるたびに、ユーザー側で何も追加や変更を行っていなくてもロックファイルを更新する必要がありました。

Kotlin 2.2.20 以降、Kotlin ツールチェーンの npm 依存関係はプロジェクトの外部にインストールされるようになります。ツールチェーンの依存関係とユーザーの依存関係は別々のディレクトリに配置されます。

* **ツールチェーン依存関係のディレクトリ:**

  `<kotlin-user-home>/kotlin-npm-tooling/<yarn|npm>/hash/node_modules`

* **ユーザー依存関係のディレクトリ:**

  `build/wasm/node_modules`

さらに、プロジェクトディレクトリ内のロックファイルには、ユーザー定義の依存関係のみが含まれるようになります。

この改善により、ロックファイルが自身の依存関係のみに焦点を絞ったものになり、プロジェクトをよりクリーンに保ち、ファイルへの不要な変更を減らすことができます。

この変更は、`wasm-js` ターゲットに対してデフォルトで有効になっています。`js` ターゲットにはまだ実装されていません。今後のリリースで実装する計画はありますが、Kotlin 2.2.20 における `js` ターゲットの npm 依存関係の動作は従来と同じです。

### Kotlin/Wasm と JavaScript 相互運用における例外処理の改善 {id="improved-exception-handling-in-kotlin-wasm-and-javascript-interop"}

従来、Kotlin では JavaScript（JS）でスローされて Kotlin/Wasm コードに渡ってくる例外（エラー）を解釈するのが困難でした。

場合によっては逆方向でも問題が発生し、例外が Wasm コードから JS にスローまたは伝播される際に詳細情報なしで `WebAssembly.Exception` にラップされていました。これらの Kotlin 例外処理の問題により、デバッグが難しくなっていました。

Kotlin 2.2.20 以降、双方向において例外に関する開発者体験が向上しました。

* JS から例外がスローされた場合、Kotlin 側でより多くの情報を確認できるようになりました。そのような例外が Kotlin を介して JS に戻る際、WebAssembly にラップされなくなりました。
* Kotlin から例外がスローされた場合、JS 側で JS エラーとしてキャッチできるようになりました。

この新しい例外処理は、[`WebAssembly.JSTag`](https://webassembly.github.io/exception-handling/js-api/#dom-webassembly-jstag) 機能をサポートするモダンブラウザで自動的に機能します。

* Chrome 115+
* Firefox 129+
* Safari 18.4+

古いブラウザでは、例外処理の動作は以前と変わりません。

### 設定不要のブラウザデバッグサポート {id="support-for-debugging-in-browsers-without-configuration"}

従来、ブラウザはデバッグに必要な Kotlin/Wasm プロジェクトのソースに自動的にアクセスできませんでした。
ブラウザで Kotlin/Wasm アプリケーションをデバッグするには、`build.gradle(.kts)` ファイルに次のスニペットを追加して、これらのソースを提供するようビルドを手動で設定する必要がありました。

```kotlin
devServer = (devServer ?: KotlinWebpackConfig.DevServer()).apply {
    static = (static ?: mutableListOf()).apply {
        add(project.rootDir.path)
    }
}
```

Kotlin 2.2.20 以降、[モダンブラウザ](wasm-faq.md#which-browsers-support-kotlin-wasm)でのアプリケーションのデバッグが標準でそのまま動作するようになりました。
Gradle の開発タスク（`*DevRun`）を実行すると、Kotlin は自動的にソースファイルをブラウザに提供するため、追加の設定なしでブレークポイントの設定、変数の検査、Kotlin コードのステップ実行を行うことができます。

この変更により、手動設定が不要になり、デバッグが簡素化されます。必要な設定は Kotlin Gradle プラグインに含まれるようになりました。以前にこの設定を `build.gradle(.kts)` ファイルに追加していた場合は、競合を避けるために削除してください。

ブラウザでのデバッグは、すべての Gradle `*DevRun` タスクでデフォルトで有効になっています。これらのタスクはアプリケーションだけでなくそのソースファイルも提供するため、ローカル開発でのみ使用し、ソースが公開されてしまうクラウド環境や本番環境では実行しないでください。

#### デバッグ中の繰り返しのリロードへの対処 {id="handle-repeated-reloads-during-debugging"}

デフォルトでソースを提供することにより、[Kotlin のコンパイルとバンドルが完了する前に、ブラウザでアプリケーションが繰り返しリロードされる現象](https://youtrack.jetbrains.com/issue/KT-80582/Multiple-reloads-when-using-webpack-dev-server-after-2.2.20-Beta2#focus=Comments-27-12596427.0-0)が発生する場合があります。
回避策として、Kotlin ソースファイルを無視し、提供される静的ファイルの監視を無効にするよう webpack 設定を調整してください。
プロジェクトのルートにある `webpack.config.d` ディレクトリに、次の内容の `.js` ファイルを追加します。

```kotlin
config.watchOptions = config.watchOptions || {
    ignored: ["**/*.kt", "**/node_modules"]
}

if (config.devServer) {
    config.devServer.static = config.devServer.static.map(file => {
        if (typeof file === "string") {
        return { directory: file,
                 watch: false,
        }
    } else {
        return file
    }
    })
}
```

### 空の `yarn.lock` ファイルの排除 {id="elimination-of-empty-yarn-lock-files"}

従来、Kotlin Gradle プラグイン（KGP）は、プロジェクトや使用されているライブラリの既存の [npm](https://www.npmjs.com/) 依存関係とともに、Kotlin ツールチェーンに必要な npm パッケージに関する情報を含む `yarn.lock` ファイルを自動的に生成していました。

現在、KGP はツールチェーンの依存関係を個別に管理するようになり、プロジェクトに npm 依存関係がない限り、プロジェクトレベルの `yarn.lock` ファイルは生成されなくなりました。

KGP は、npm 依存関係が追加されると自動的に `yarn.lock` ファイルを作成し、npm 依存関係が削除されると `yarn.lock` ファイルを削除します。

この変更によりプロジェクト構造が整理され、実際の npm 依存関係がいつ導入されたかを追跡しやすくなります。

この動作を設定するための追加の手順は必要ありません。Kotlin 2.2.20 以降の Kotlin/Wasm プロジェクトではデフォルトで適用されます。

### 完全修飾クラス名における新しいコンパイラエラー {id="new-compiler-error-in-fully-qualified-class-names"}

Kotlin/Wasm では、アプリケーションサイズの増大を防ぐため、コンパイラは生成されたバイナリ内にクラスの完全修飾名（FQN: Fully Qualified Name）をデフォルトで保存しません。

その結果、以前の Kotlin リリースでは、`KClass::qualifiedName` プロパティを呼び出すと、クラスの完全修飾名ではなく空の文字列が返されていました。

Kotlin 2.2.20 以降、完全修飾名機能を明示的に有効にしない限り、Kotlin/Wasm プロジェクトで `KClass::qualifiedName` プロパティを使用するとコンパイラがエラーを報告するようになります。

この変更により、`qualifiedName` プロパティ呼び出し時の予期しない空文字列の発生を防ぎ、コンパイル時に問題を検出することで開発者体験を向上させます。

この診断はデフォルトで有効になっており、エラーは自動的に報告されます。診断を無効にして Kotlin/Wasm での FQN の保存を許可するには、`build.gradle(.kts)` ファイルに次のオプションを追加して、すべてのクラスの完全修飾名を保存するようコンパイラに指示してください。

```kotlin
kotlin {
    wasmJs {
        ...
        compilerOptions {
            freeCompilerArgs.add("-Xwasm-kclass-fqn")
        }
    }
}
```

> このオプションを有効にすると、アプリケーションのサイズが増加することにご注意ください。
>
{style="note"}

## Kotlin/JS {id="kotlin-js"}

Kotlin 2.2.20 は、Kotlin の `Long` 型を表すための `BigInt` 型の使用をサポートし、エクスポートされた宣言で `Long` を使用できるようにします。さらに、本リリースでは Node.js の引数をクリーンアップするための DSL 関数が追加されています。

### Kotlin の `Long` 型を表すための `BigInt` 型の使用 {id="usage-of-the-bigint-type-to-represent-kotlin-s-long-type"}
<primary-label ref="experimental-opt-in"/>

ES2020 標準より前は、JavaScript（JS）には 53 ビットを超える正確な整数のためのプリミティブ型がありませんでした。

このため、Kotlin/JS は `Long` 値（64ビット幅）を、2つの `number` プロパティを含む JavaScript オブジェクトとして表現していました。この独自の実装により、Kotlin と JavaScript 間の相互運用が複雑になっていました。

Kotlin 2.2.20 以降、最新の JavaScript（ES2020）にコンパイルする際、Kotlin/JS は Kotlin の `Long` 値を表すために JavaScript 組み込みの `BigInt` 型を使用するようになりました。

この変更により、Kotlin 2.2.20 で導入された[エクスポートされた宣言における `Long` 型の使用](#usage-of-long-in-exported-declarations)が可能になります。結果として、この変更は Kotlin と JavaScript 間の相互運用性を簡素化します。

これを有効にするには、`build.gradle(.kts)` ファイルに次のコンパイラオプションを追加する必要があります。

```kotlin
kotlin {
    js {
        ...
        compilerOptions {
            freeCompilerArgs.add("-Xes-long-as-bigint")
        }
    }
}
```

この機能は[実験的（Experimental）](components-stability.md#stability-levels-explained)です。課題トラッカー [YouTrack](https://youtrack.jetbrains.com/issue/KT-57128) へのフィードバックをお待ちしております。

#### エクスポートされた宣言における `Long` の使用 {id="usage-of-long-in-exported-declarations"}

Kotlin/JS が独自の `Long` 表現を使用していたため、JavaScript から Kotlin の `Long` とやり取りする簡単な方法を提供することが困難でした。そのため、`Long` 型を使用する Kotlin コードを JavaScript にエクスポートできませんでした。この問題は、関数のパラメータ、プロパティ、コンストラクタなど、`Long` を使用するあらゆるコードに影響を与えていました。

Kotlin の `Long` 型が JavaScript の `BigInt` 型にコンパイルできるようになり、Kotlin/JS は `Long` 値の JavaScript へのエクスポートをサポートし、Kotlin と JavaScript コード間の相互運用性を簡素化します。

この機能を有効にするには:

1. `build.gradle(.kts)` ファイルの `freeCompilerArgs` 属性に次のコンパイラオプションを追加して、Kotlin/JS での `Long` のエクスポートを許可します。

    ```kotlin
    kotlin {
        js {
            ...
            compilerOptions {                   
                freeCompilerArgs.add("-XXLanguage:+JsAllowLongInExportedDeclarations")
            }
        }
    }
    ```

2. `BigInt` 型を有効にします。有効にする方法については、[Kotlin の `Long` 型を表すための `BigInt` 型の使用](#usage-of-the-bigint-type-to-represent-kotlin-s-long-type)を参照してください。

### よりクリーンな引数のための新しい DSL 関数 {id="new-dsl-function-for-cleaner-arguments"}

Node.js を使用して Kotlin/JS アプリケーションを実行する際、プログラムに渡される引数（`args`）には以前、以下が含まれていました。

* `Node` 実行ファイルへのパス。
* スクリプトへのパス。
* 提供した実際のコマンドライン引数。

しかし、`args` に期待される動作は、コマンドライン引数のみが含まれることでした。これを実現するには、`build.gradle(.kts)` ファイル内または Kotlin コード内で `drop()` 関数を使用して、手動で最初の2つの引数をスキップする必要がありました。

```kotlin
fun main(args: Array<String>) {
    println(args.drop(2).joinToString(", "))
}
```

この回避策は冗長でミスが発生しやすく、プラットフォーム間でコードを共有する際にもうまく機能しませんでした。

この問題を解決するため、Kotlin 2.2.20 では `passCliArgumentsToMainFunction()` という新しい DSL 関数が導入されました。

この関数を使用すると、`Node` やスクリプトのパスが除外され、コマンドライン引数のみが含まれるようになります。

```kotlin
fun main(args: Array<String>) {
    // drop() は不要で、カスタム引数のみが含まれる
    println(args.joinToString(", "))
}
```

この変更によりボイラープレートコードが削減され、手動で引数をドロップすることによるミスが防止され、クロスプラットフォームの互換性が向上します。

この機能を有効にするには、`build.gradle(.kts)` ファイル内に次の DSL 関数を追加してください。

```kotlin
kotlin {
    js {
        nodejs {
            passCliArgumentsToMainFunction()
        }
    }
}
```

## Gradle {id="gradle"}

Kotlin 2.2.20 では、Gradle ビルドレポートの Kotlin/Native タスク向けに新しいコンパイラパフォーマンスメトリクスが追加され、インクリメンタルコンパイルの利便性が向上しました。

### ビルドレポートでの Kotlin/Native タスク向けコンパイラパフォーマンスメトリクスの新設 {id="new-compiler-performance-metrics-in-build-reports-for-kotlin-native-tasks"}

Kotlin 1.7.0 では、コンパイラのパフォーマンスを追跡するのに役立つ[ビルドレポート](gradle-compilation-and-caches.md#build-reports)が導入されました。それ以降、これらのレポートをさらに詳細かつパフォーマンス問題の調査に役立つものにするため、メトリクスが追加されてきました。

Kotlin 2.2.20 では、ビルドレポートに Kotlin/Native タスク向けのコンパイラパフォーマンスメトリクスが含まれるようになりました。

ビルドレポートとその設定方法の詳細については、[ビルドレポートの有効化](gradle-compilation-and-caches.md#enabling-build-reports)を参照してください。

### Kotlin/JVM 向け改善されたインクリメンタルコンパイルのプレビュー {id="preview-improved-incremental-compilation-for-kotlin-jvm"}
<primary-label ref="experimental-general"/>

Kotlin 2.0.0 では、最適化されたフロントエンドを備えた新しい K2 コンパイラが導入されました。Kotlin 2.2.20 はこれをベースに、新しいフロントエンドを使用して、Kotlin/JVM の特定の複雑なインクリメンタルコンパイルシナリオにおけるパフォーマンスを向上させています。

これらの改善は、動作の安定化に取り組んでいる間はデフォルトで無効になっています。有効にするには、`gradle.properties` ファイルに次のプロパティを追加してください。

```none
kotlin.incremental.jvm.fir=true
```

現在、[`kapt` コンパイラプラグイン](kapt.md)はこの新しい動作と互換性がありません。今後の Kotlin リリースでサポートを追加する予定です。

この機能に対するフィードバックは、[YouTrack](https://youtrack.jetbrains.com/issue/KT-72822) にお寄せください。

### インクリメンタルコンパイルがインライン関数のラムダ内の変更を検出 {id="incremental-compilation-detects-changes-in-lambdas-of-inline-functions"}

Kotlin 2.2.20 より前は、インクリメンタルコンパイルを有効にしてインライン関数内のラムダのロジックを変更した場合、コンパイラは他モジュールにあるそのインライン関数の呼び出し元を再コンパイルしませんでした。その結果、それらの呼び出し元はラムダの以前のバージョンを使用することになり、予期しない動作を引き起こす可能性がありました。

Kotlin 2.2.20 では、コンパイラがインライン関数のラムダ内の変更を検出し、その呼び出し元を自動的に再コンパイルするようになりました。

### ライブラリ公開の改善 {id="improvements-for-library-publication"}

Kotlin 2.2.20 には、ライブラリの公開を容易にする新しい Gradle タスクが追加されました。これらのタスクは、キーペアの生成、公開鍵のアップロード、および Maven Central リポジトリにアップロードする前に検証プロセスが成功することを確認するためのローカルチェックの実行に役立ちます。

公開プロセスの一環としてこれらのタスクを使用する方法の詳細については、[Maven Central へのライブラリの公開](https://kotlinlang.org/docs/multiplatform/multiplatform-publish-libraries.html)を参照してください。

#### PGP キーを生成およびアップロードするための新しい Gradle タスク {id="new-gradle-tasks-for-generating-and-uploading-pgp-keys"}

Kotlin 2.2.20 より前は、マルチプラットフォームライブラリを Maven Central リポジトリに公開したい場合、公開成果物に署名するためのキーペアを生成するために `gpg` などのサードパーティプログラムをインストールする必要がありました。今後は、Kotlin Gradle プラグインにキーペアを生成して公開鍵をアップロードできる Gradle タスクが付属しているため、別のプログラムをインストールする必要はありません。

##### キーペアの生成 {id="generate-a-key-pair"}

`generatePgpKeys` タスクはキーペアを生成します。これを実行する際は、秘密鍵ストアのパスワードと名前を次の形式で指定する必要があります。

```bash
./gradlew -Psigning.password=example-password generatePgpKeys --name "John Smith <john@example.com>"
```

このタスクはキーペアを `build/pgp` ディレクトリに保存します。

> 誤った削除や不正アクセスを防ぐため、キーペアを安全な場所に移動してください。
> 
{style="warning"}

##### 公開鍵のアップロード {id="upload-the-public-key"}

`uploadPublicPgpKey` タスクは、Ubuntu のキーサーバー `keyserver.ubuntu.com` に公開鍵をアップロードします。実行する際は、`.asc` 形式の公開鍵へのパスを指定します。

```bash
./gradlew uploadPublicPgpKey --keyring /path_to/build/pgp/public_KEY_ID.asc
```

#### 検証をローカルでテストするための新しい Gradle タスク {id="new-gradle-tasks-to-test-verification-locally"}

Kotlin 2.2.20 では、ライブラリを Maven Central リポジトリにアップロードする前にローカルで検証をテストするための Gradle タスクも追加されました。

Kotlin Gradle プラグインとともに Gradle の [Signing Plugin](https://docs.gradle.org/current/userguide/signing_plugin.html) および [Maven Publish Plugin](https://docs.gradle.org/current/userguide/publishing_maven.html) を使用している場合、`checkSigningConfiguration` タスクおよび `checkPomFileFor<PUBLICATION_NAME>Publication` タスクを実行して、セットアップが Maven Central の要件を満たしているかどうかを確認できます。`<PUBLICATION_NAME>` は、公開成果物の名前に置き換えてください。

これらのタスクは Gradle の `build` や `check` タスクの一部として自動的に実行されないため、手動で実行する必要があります。
例えば、`KotlinMultiplatform` 公開成果物がある場合:

```bash
./gradlew checkSigningConfiguration checkPomFileForKotlinMultiplatformPublication
```

`checkSigningConfiguration` タスクは以下をチェックします。

* Signing Plugin にキーが設定されていること。
* 設定された公開鍵が `keyserver.ubuntu.com` または `keys.openpgp.org` キーサーバーのいずれかにアップロードされていること。
* すべての公開成果物で署名が有効になっていること。

これらのチェックのいずれかが失敗した場合、タスクは問題の修正方法に関する情報とともにエラーを返します。

`checkPomFileFor<PUBLICATION_NAME>Publication` タスクは、`pom.xml` ファイルが Maven Central の[要件](https://central.sonatype.org/publish/requirements/#required-pom-metadata)を満たしているかどうかをチェックします。
満たしていない場合、タスクは `pom.xml` ファイルのどの部分が準拠していないかに関する詳細とともにエラーを返します。

## Maven: `kotlin-maven-plugin` における Kotlin デーモンのサポート {id="maven-support-for-the-kotlin-daemon-in-the-kotlin-maven-plugin"}

Kotlin 2.2.20 は、`kotlin-maven-plugin` での [Kotlin デーモン](kotlin-daemon.md)のサポートを追加することにより、[Kotlin 2.2.0 で導入されたビルドツール API](whatsnew22.md#new-experimental-build-tools-api) をさらに一歩前進させました。Kotlin デーモンを使用すると、Kotlin コンパイラは分離された別のプロセスで実行されるため、他の Maven プラグインがシステムプロパティを上書きするのを防ぐことができます。この例は、この [YouTrack の課題](https://youtrack.jetbrains.com/issue/KT-43894/Maven-Windows-error-RuntimeException-Could-not-find-installation-home-path) で確認できます。

Kotlin 2.2.20 以降、Kotlin デーモンがデフォルトで使用されます。以前の動作に戻したい場合は、`pom.xml` ファイルで次のプロパティを `false` に設定してオプトアウトしてください。

```xml
<properties>
    <kotlin.compiler.daemon>false</kotlin.compiler.daemon>
</properties>
```

また、Kotlin 2.2.20 では新しい `jvmArgs` プロパティも導入され、これを使用して Kotlin デーモンのデフォルトの JVM 引数をカスタマイズできます。例えば、`-Xmx` および `-Xms` オプションをオーバーライドするには、`pom.xml` ファイルに以下を追加します。

```xml
<properties>
    <kotlin.compiler.daemon.jvmArgs>Xmx1500m,Xms500m</kotlin.compiler.daemon.jvmArgs>
</properties>
```

## Kotlin コンパイラオプション用の新しい共通スキーマ {id="new-common-schema-for-kotlin-compiler-options"}

Kotlin 2.2.20 では、[`org.jetbrains.kotlin:kotlin-compiler-arguments-description`](https://central.sonatype.com/artifact/org.jetbrains.kotlin/kotlin-compiler-arguments-description) の下で公開される、すべてのコンパイラオプションの共通スキーマが導入されました。
このアーティファクトには、すべてのコンパイラオプションのコード表現と（非 JVM 利用者向けの）同等の JSON、それらの説明、および各オプションが導入または安定化したバージョンなどのメタデータが含まれています。このスキーマを使用して、オプションのカスタムビューを生成したり、必要に応じて分析したりできます。

## 標準ライブラリ {id="standard-library"}

本リリースでは、標準ライブラリに新しい実験的機能が導入されています。Kotlin/JS でインターフェース型を識別するためのリフレクションサポート、一般的なアトミック型向けの更新関数、および配列サイズ変更用の `copyOf()` オーバーロードです。

### Kotlin/JS でのリフレクションによるインターフェース型識別のサポート {id="support-for-identifying-interface-types-through-reflection-in-kotlin-js"}
<primary-label ref="experimental-opt-in"/>

Kotlin 2.2.20 では、Kotlin/JS 標準ライブラリに[実験的（Experimental）](components-stability.md#stability-levels-explained)な [`KClass.isInterface`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.reflect/-k-class/is-interface.html) プロパティが追加されました。

このプロパティを使用すると、クラス参照が Kotlin のインターフェースを表しているかどうかを確認できます。これにより、クラスがインターフェースを表しているかどうかを確認するために `KClass.java.isInterface` を使用できる Kotlin/JVM との同等性に近づきます。

オプトインするには、`@OptIn(ExperimentalStdlibApi::class)` アノテーションを使用します。

```kotlin
@OptIn(ExperimentalStdlibApi::class)
fun inspect(klass: KClass<*>) {
    // インターフェースに対して true を出力
    println(klass.isInterface)
}
```

課題トラッカー [YouTrack](https://youtrack.jetbrains.com/issue/KT-78581) へのフィードバックをお待ちしております。

### 一般的なアトミック型向けの新しい更新関数 {id="new-update-functions-for-common-atomic-types"}
<primary-label ref="experimental-opt-in"/>

Kotlin 2.2.20 では、一般的なアトミック型およびそれらの配列版の要素を更新するための新しい実験的関数が導入されました。
各関数は、これらの更新関数のいずれかを使用してアトミックに新しい値を計算して現在の値を置き換えます。戻り値は使用する関数によって異なります。

* [`update()`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.concurrent.atomics/update.html) および [`updateAt()`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.concurrent.atomics/update-at.html): 結果を返さずに新しい値を設定します。
* [`fetchAndUpdate()`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.concurrent.atomics/fetch-and-update.html) および [`fetchAndUpdateAt()`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.concurrent.atomics/fetch-and-update-at.html): 新しい値を設定し、変更前の以前の値を返します。
* [`updateAndFetch()`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.concurrent.atomics/update-and-fetch.html) および [`updateAndFetchAt()`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.concurrent.atomics/update-and-fetch-at.html): 新しい値を設定し、変更後の更新された値を返します。

これらの関数を使用して、乗算やビット演算など、標準でサポートされていないアトミックな変換を実装できます。
この変更の前は、一般的なアトミック型をインクリメントして以前の値を読み取るには、[`compareAndSet()`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.concurrent/-atomic-int/compare-and-set.html) 関数を使用したループが必要でした。

一般的なアトミック型のすべての API と同様に、これらの関数は[実験的（Experimental）](components-stability.md#stability-levels-explained)です。
オプトインするには、`@OptIn(ExperimentalAtomicApi::class)` アノテーションを使用してください。

さまざまな種類の更新を実行し、以前の値または更新された値のいずれかを返すコードの例を以下に示します。

```kotlin
import kotlin.concurrent.atomics.*
import kotlin.random.Random

@OptIn(ExperimentalAtomicApi::class)
fun main() {
    val counter = AtomicLong(Random.nextLong())
    val minSetBitsThreshold = 20

    // 結果を使用せずに新しい値を設定
    counter.update { if (it < 0xDECAF) 0xCACA0 else 0xC0FFEE }

    // 現在の値を取得してから更新
    val previousValue = counter.fetchAndUpdate { 0x1CEDL.shl(Long.SIZE_BITS - it.countLeadingZeroBits()) or it }

    // 値を更新してから結果を取得
    val current = counter.updateAndFetch {
        if (it.countOneBits() < minSetBitsThreshold) it.shl(20) or 0x15BADL else it
    }

    val hexFormat = HexFormat {
        upperCase = true
        number {
            removeLeadingZeros = true
        }
    }
    println("Previous value: ${previousValue.toHexString(hexFormat)}")
    println("Current value: ${current.toHexString(hexFormat)}")
    println("Expected status flag set: ${current and 0xBAD != 0xBADL}")
}
```
{kotlin-runnable="true" kotlin-min-compiler-version="2.2.20"}

課題トラッカー [YouTrack](https://youtrack.jetbrains.com/issue/KT-76389) へのフィードバックをお待ちしております。

### 配列に対する `copyOf()` オーバーロードのサポート {id="support-for-copyof-overloads-for-arrays"}
<primary-label ref="experimental-opt-in"/>

Kotlin 2.2.20 では、[`copyOf()`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.collections/copy-of.html) 関数の実験的なオーバーロードが導入されました。
これは、ジェネリック型配列 `Array<T>` およびすべてのプリミティブ配列型で利用できます。

この関数を使用すると、配列を大きくし、初期化ラムダの値を使用して新しい要素を埋めることができます。
これにより、カスタムのボイラープレートコードを削減でき、ジェネリック配列 `Array<T>` のサイズを変更すると null 許容の結果（`Array<T?>`）が生成されるという一般的な不満点が解消されます。

以下はその例です。

```kotlin
@OptIn(ExperimentalStdlibApi::class)
fun main() {
    val row1: Array<String> = arrayOf("one", "two")
    // 配列のサイズを変更し、ラムダを使用して新しい要素を埋める
    val row2: Array<String> = row1.copyOf(4) { "default" }
    println(row2.contentToString())
    // [one, two, default, default]
}
```

この API は[実験的（Experimental）](components-stability.md#stability-levels-explained)です。オプトインするには、`@OptIn(ExperimentalStdlibApi::class)` アノテーションを使用してください。

[課題トラッカー](https://youtrack.jetbrains.com/issue/KT-70984) へのフィードバックをお待ちしております。

## Compose コンパイラ {id="compose-compiler"}

本リリースでは、Compose コンパイラに新しい警告が追加され、ビルドメトリクスの出力が読みやすくなるなど、利便性の向上が図られています。

### デフォルトパラメータに対する言語バージョンの制限 {id="language-version-restrictions-for-default-parameters"}

本リリース以降、Compose コンパイラは、コンパイルに指定された言語バージョンが、abstract または open のコンポーザブル関数におけるデフォルトパラメータのサポートに必要なバージョンよりも低い場合にエラーを報告します。

デフォルトパラメータは、Compose コンパイラにおいて abstract 関数は Kotlin 2.1.0 から、open 関数は Kotlin 2.2.0 からサポートされています。古い Kotlin 言語バージョンをターゲットにしながら新しいバージョンの Compose コンパイラを使用する場合、ライブラリ開発者は、言語バージョンがサポートしていなくても、abstract または open 関数内のデフォルトパラメータが公開 API に表示される可能性があることに注意する必要があります。

### K2 コンパイラにおけるコンポーザブルターゲットの警告 {id="composable-target-warnings-for-the-k2-compiler"}

本リリースでは、K2 コンパイラを使用する際の [`@ComposableTarget`](https://developer.android.com/reference/kotlin/androidx/compose/runtime/ComposableTarget) の不一致に関する警告が追加されました。

例:

```text
@Composable fun App() {
  Box { // <-- `Box` は `@UiComposable`
    Path(...) // <-- `Path` は `@VectorComposable`
    ^^^^^^^^^
    warning: Calling a Vector composable function where a UI composable was expected
  }
}
```
### ビルドメトリクスにおける完全修飾名 {id="fully-qualified-names-in-build-metrics"}

ビルドメトリクスで報告されるクラス名と関数名が完全修飾名になり、異なるパッケージにある同じ名前の宣言を区別しやすくなりました。

さらに、ビルドメトリクスにデフォルトパラメータからの複雑な式のダンプが含まれなくなり、読みやすくなりました。

## 破壊的変更と非推奨 {id="breaking-changes-and-deprecations"}

このセクションでは、注目すべき重要な破壊的変更および非推奨事項を取り上げます。

* [kapt](kapt.md) コンパイラプラグインがデフォルトで K2 コンパイラを使用するようになりました。その結果、プラグインが K2 コンパイラを使用するかどうかを制御する `kapt.use.k2` プロパティは非推奨となりました。K2 コンパイラの使用をオプトアウトするためにこのプロパティを `false` に設定すると、Gradle は警告を表示します。

## ドキュメントの更新 {id="documentation-updates"}

Kotlin ドキュメントにいくつかの注目すべき変更が加えられました。

* [Kotlin ロードマップ](roadmap.md) – 言語とエコシステムの進化に関する Kotlin の最新の優先事項リストをご確認ください。
* [プロパティ](properties.md) – Kotlin でプロパティを使用するさまざまな方法について学べます。
* [条件分岐とループ](control-flow.md) – Kotlin での条件分岐とループの仕組みについて学べます。
* [Kotlin/JavaScript](js-overview.md) – Kotlin/JS のユースケースを探索できます。
* [Web のターゲット化](gradle-configure-project.md#targeting-the-web) – Gradle が Web 開発向けに提供するさまざまなターゲットについて学べます。
* [Kotlin デーモン](kotlin-daemon.md) – Kotlin デーモンと、ビルドシステムおよび Kotlin コンパイラとの連携方法について学べます。
* [コルーチンの概要ページ](coroutines-overview.md) – コルーチンの概念について学び、学習を始められます。
* [Kotlin/Native バイナリオプション](native-binary-options.md) – Kotlin/Native のバイナリオプションとその設定方法について学べます。
* [Kotlin/Native のデバッグ](native-debugging.md) – Kotlin/Native でデバッグを行うさまざまな方法を探索できます。
* [LLVM バックエンドをカスタマイズするためのヒント](native-llvm-passes.md) – Kotlin/Native が LLVM をどのように使用しているかを学び、最適化パスを調整できます。
* [Exposed の DAO API 入門](https://www.jetbrains.com/help/exposed/get-started-with-exposed-dao.html) – リレーショナルデータベースでデータを保存および取得するために Exposed の Data Access Object (DAO) API を使用する方法を学べます。
* Exposed ドキュメントの R2DBC に関する新しいページ:
  * [データベースの操作](https://www.jetbrains.com/help/exposed/working-with-database.html)
  * [ConnectionFactory の操作](https://www.jetbrains.com/help/exposed/working-with-connectionfactory.html)
  * [カスタム型マッピング](https://www.jetbrains.com/help/exposed/custom-type-mapping.html)
* [HTMX との統合](https://ktor.io/docs/htmx-integration.html) – Ktor が HTMX に対して実験的な第一級（ファーストクラス）サポートをどのように提供しているかについて学べます。

## Kotlin 2.2.20 へのアップデート方法 {id="how-to-update-to-kotlin-2-2-20"}

Kotlin プラグインは、IntelliJ IDEA および Android Studio にバンドルされたプラグインとして配布されています。

新しい Kotlin バージョンにアップデートするには、ビルドスクリプト内で [Kotlin バージョンを変更](releases.md#update-to-a-new-kotlin-version) して 2.2.20 に設定してください。