[//]: # (title: Kotlin 2.3.0 の新機能)

<web-summary>新しい言語機能、Kotlin Multiplatform、JVM、Native、JS、Wasm のアップデート、および Gradle と Maven のビルドツールサポートを網羅した Kotlin 2.3.0 リリースノートをお読みください。</web-summary>

_[リリース日: 2025年12月16日](releases.md#release-history)_

<tldr>
    <p>バグ修正リリース 2.3.10 の詳細については、<a href="https://github.com/JetBrains/kotlin/releases/tag/v2.3.10">チェンジログ</a>を参照してください。</p>
</tldr>

Kotlin 2.3.0 がリリースされました！主なハイライトは以下のとおりです。

* **言語**: [安定化された機能とデフォルトで有効化された機能の追加、未使用の戻り値チェッカー、明示的なバッキングフィールド、文脈依存の解決（context-sensitive resolution）の変更](#language)
* **Kotlin/JVM**: [Java 25 のサポート](#kotlin-jvm-support-for-java-25)
* **Kotlin/Native**: [Swift エクスポートによる相互運用性の向上、リリース用タスクのビルド時間短縮、C および Objective-C ライブラリのインポートが Beta に移行](#kotlin-native)
* **Kotlin/Wasm**: [完全修飾名（FQN）および新しい例外処理プロポーザルがデフォルトで有効化、Latin-1 文字用の新しいコンパクトストレージの導入](#kotlin-wasm)
* **Kotlin/JS**: [新しい実験的 suspend 関数のエクスポート、`LongArray` の表現、コンパニオンオブジェクトへの統一されたアクセスなど](#kotlin-js)
* **Gradle**: [Gradle 9.0 との互換性、および生成されたソースを登録するための新しい API](#gradle)
* **Compose コンパイラ**: [難読化・縮小（minify）された Android アプリケーション向けのスタックトレース](#compose-compiler-stack-traces-for-minified-android-applications)
* **標準ライブラリ**: [安定化した時間追跡（time tracking）機能、UUID の生成とパースの改善](#standard-library)

アップデートの概要は以下の動画でもご確認いただけます。

<video src="https://www.youtube.com/v/_6PSSkqwbp8" title="Hands-on with Kotlin 2.3"/>

> Kotlin のリリースサイクルの詳細については、[Kotlin のリリースプロセス](releases.md)を参照してください。
> 
{style="tip"}

## IDE サポート {id="ide-support"}

2.3.0 をサポートする Kotlin プラグインは、IntelliJ IDEA および Android Studio の最新バージョンにバンドルされています。
IDE 内で Kotlin プラグインを手動でアップデートする必要はありません。
ビルドスクリプトで [Kotlin のバージョンを 2.3.0 に変更](releases.md#update-to-a-new-kotlin-version) するだけで利用できます。

詳細は [新しいリリースへのアップデート](releases.md#update-to-a-new-kotlin-version) を参照してください。

## 言語 (Language) {id="language"}

Kotlin 2.3.0 では機能の安定化に重点を置き、未使用の戻り値を検出する新しいメカニズムの導入や、文脈依存の解決（context-sensitive resolution）の改善が行われています。

### 安定化した機能 {id="stable-features"}

以前の Kotlin リリースでは、いくつかの新しい言語機能が Experimental（実験的）および Beta として導入されていました。
以下の機能が Kotlin 2.3.0 で [Stable（安定版）](components-stability.md#stability-levels-explained) に移行しました。

* [ネストされた型エイリアスのサポート](whatsnew22.md#support-for-nested-type-aliases)
* [データフロー解析に基づく `when` 式の網羅性チェック](whatsnew2220.md#data-flow-based-exhaustiveness-checks-for-when-expressions)

### デフォルトで有効になった機能 {id="features-enabled-by-default"}

Kotlin 2.3.0 では、[明示的な戻り値の型を持つ式本体（expression body）での `return` 文のサポート](whatsnew2220.md#support-for-return-statements-in-expression-bodies-with-explicit-return-types) がデフォルトで有効になりました。

[Kotlin の言語機能とプロポーザルの全リストはこちら](kotlin-language-features-and-proposals.md)。

### 未使用の戻り値チェッカー {id="unused-return-value-checker"}
<primary-label ref="experimental-general"/>

Kotlin 2.3.0 では、無視された結果を防ぐための「未使用の戻り値チェッカー（unused return value checker）」が導入されました。
式が `Unit` または `Nothing` 以外の値を返し、それが関数に渡されず、条件文でチェックされず、その他いかなる方法でも使用されていない場合に警告を出力します。

このチェッカーは、関数呼び出しが意味のある結果を生成しているにもかかわらず黙って破棄され、予期しない動作や追跡困難なバグにつながるケースを検出するのに役立ちます。

> このチェッカーは、`++` や `--` などのインクリメント・デクリメント操作から返される値は無視します。
>
{style="note"}

以下の例を考えてみましょう。

```kotlin
fun formatGreeting(name: String): String {
    if (name.isBlank()) return "Hello, anonymous user!"
    if (!name.contains(' ')) {
        // この結果が無視されているという警告をチェッカーが報告します
        "Hello, " + name.replaceFirstChar(Char::titlecase) + "!"
    }
    val (first, last) = name.split(' ')
    return "Hello, $first! Or should I call you Dr. $last?"
}
```

この例では、文字列が生成されていますが一切使用されていないため、チェッカーはこれを「無視された結果」として報告します。

この機能は [Experimental（実験的）](components-stability.md#stability-levels-explained) です。
有効化（オプトイン）するには、ビルドファイルに以下のコンパイラオプションを追加してください。

<tabs group="build-system">
<tab title="Gradle" group-key="gradle">

```kotlin
kotlin {
    compilerOptions {
        freeCompilerArgs.add("-Xreturn-value-checker=check")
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
                    <arg>-Xreturn-value-checker=check</arg>
                </args>
            </configuration>
        </plugin>
    </plugins>
</build>
```

</tab>
</tabs>

このオプションを指定すると、チェッカーは Kotlin 標準ライブラリの大部分の関数など、マークされた式からの無視された結果のみを報告します。

自身の関数をマークするには、チェッカーに無視された戻り値を報告させたいスコープに対して `@MustUseReturnValues` アノテーションを使用します。

例えば、ファイル全体をマークできます。

```kotlin
// チェッカーが未使用の戻り値を報告するように、このファイル内のすべての関数とクラスをマークします
@file:MustUseReturnValues

package my.project

fun someFunction(): String
```

あるいは、特定のクラスをマークすることもできます。

```kotlin
// チェッカーが未使用の戻り値を報告するように、このクラス内のすべての関数をマークします
@MustUseReturnValues
class Greeter {
    fun greet(name: String): String = "Hello, $name"
}

fun someFunction(): Int = ...
```
{validate="false"}

また、ビルドファイルに以下のコンパイラオプションを追加することで、プロジェクト全体をマークすることも可能です。

<tabs group="build-system">
<tab title="Gradle" group-key="gradle">

```kotlin
kotlin {
    compilerOptions {
        freeCompilerArgs.add("-Xreturn-value-checker=full")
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
                    <arg>-Xreturn-value-checker=full</arg>
                </args>
            </configuration>
        </plugin>
    </plugins>
</build>
```

</tab>
</tabs>

この設定により、Kotlin はコンパイルされたファイルをあたかも `@MustUseReturnValues` が注釈されているかのように自動的に処理し、チェッカーはプロジェクトの関数に対するすべての戻り値を報告するようになります。

特定の関数に対する警告を抑制したい場合は、`@IgnorableReturnValue` アノテーションを付与します。`MutableList.add` のように、戻り値を無視することが一般的かつ想定内である関数に注釈を付けます。

```kotlin
@IgnorableReturnValue
fun <T> MutableList<T>.addAndIgnoreResult(element: T): Boolean {
    return add(element)
}
```

関数自体を無視可能としてマークすることなく、呼び出し側で警告を抑制することもできます。
そのためには、アンダースコア（`_`）を使った特殊な無名変数に結果を代入します。

```kotlin
// 無視可能としてマークされていない関数
fun computeValue(): Int = 42

fun main() {
    // 警告を報告: 結果が無視されています
    computeValue()

    // 特殊な未使用変数を使用して、この呼び出し箇所でのみ警告を抑制します
    val _ = computeValue()
}
```

詳細については、この機能の [KEEP](https://github.com/Kotlin/KEEP/blob/main/proposals/KEEP-0412-unused-return-value-checker.md) を参照してください。

フィードバックは [YouTrack](https://youtrack.jetbrains.com/issue/KT-12719) にてお待ちしています。

### 明示的なバッキングフィールド (Explicit backing fields) {id="explicit-backing-fields"}
<primary-label ref="experimental-opt-in"/>

Kotlin 2.3.0 では「明示的なバッキングフィールド（Explicit backing fields）」が導入されました。これは、既存の暗黙的なバッキングフィールドとは対照的に、プロパティの値を保持する基礎となるフィールドを明示的に宣言するための新しい構文です。

この機能の概要は以下の動画で確認できます。

<video src="https://www.youtube.com/v/PU-VdH8HhVA" title="Explicit Backing Fields are experimental in Kotlin 2.3"/>

この新しい明示的な構文は、プロパティの内部型が公開される API 型と異なる一般的なバッキングプロパティ（backing properties）パターンを簡素化します。例えば、内部では `ArrayList` を使用しつつ、外部には読み取り専用の `List` や `MutableList` として公開するようなケースです。従来は、これに追加のプライベートプロパティが必要でした。

明示的なバッキングフィールドを使用すると、`field` の実装型がプロパティのスコープ内で直接定義されます。これにより、個別のプライベートプロパティを用意する必要がなくなり、同じプライベートスコープ内でバッキングフィールドの型へのスマートキャストをコンパイラが自動的に実行できるようになります。

変更前:

```kotlin
private val _city = MutableStateFlow<String>("")
val city: StateFlow<String> get() = _city

fun updateCity(newCity: String) {
    _city.value = newCity
}
```

変更後:

```kotlin
val city: StateFlow<String>
    field = MutableStateFlow("")

fun updateCity(newCity: String) {
    // スマートキャストが自動的に機能します
    city.value = newCity
}
```

この機能は [Experimental（実験的）](components-stability.md#stability-levels-explained) です。
有効化（オプトイン）するには、ビルドファイルに以下のコンパイラオプションを追加してください。

<tabs group="build-system">
<tab title="Gradle" group-key="gradle">

```kotlin
kotlin {
    compilerOptions {
        freeCompilerArgs.add("-Xexplicit-backing-fields")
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
                    <arg>-Xexplicit-backing-fields</arg>
                </args>
            </configuration>
        </plugin>
    </plugins>
</build>
```

</tab>
</tabs>

詳細については、この機能の [KEEP](https://github.com/Kotlin/KEEP/blob/explicit-backing-fields/proposals/explicit-backing-fields.md) を参照してください。

フィードバックは [YouTrack](https://youtrack.jetbrains.com/issue/KT-14663) にてお待ちしています。

### 文脈依存の解決に関する変更 (Context-sensitive resolution) {id="changes-to-context-sensitive-resolution"}
<primary-label ref="experimental-general"/>

文脈依存の解決（Context-sensitive resolution）は引き続き [Experimental（実験的）](components-stability.md#stability-levels-explained) ですが、ユーザーからのフィードバックに基づいて継続的に改善されています。

* 現在の型の sealed および外側を囲む（enclosing）スーパータイプが、探索のコンテキストスコープの一部とみなされるようになりました。その他のスーパータイプのスコープは考慮されません。動機と例については、YouTrack の課題 [KT-77823](https://youtrack.jetbrains.com/issue/KT-77823) を参照してください。
* 型演算子や等価性が関与する場合、文脈依存の解決を使用することで解決が曖昧になる場合に、コンパイラが警告を出力するようになりました。これは、例えば衝突するクラス宣言がインポートされている場合などに発生します。動機と例については、YouTrack の課題 [KT-77821](https://youtrack.jetbrains.com/issue/KT-77821) を参照してください。

現在のプロポーザルの全文は [KEEP](https://github.com/Kotlin/KEEP/blob/main/proposals/KEEP-0379-context-sensitive-resolution.md) でご覧いただけます。

## Kotlin/JVM: Java 25 のサポート {id="kotlin-jvm-support-for-java-25"}

Kotlin 2.3.0 以降、コンパイラは Java 25 のバイトコードを含むクラスを生成できるようになりました。

## Kotlin/Native {id="kotlin-native"}

Kotlin 2.3.0 では、Swift エクスポートサポートと C および Objective-C ライブラリのインポートに関する改善が導入されたほか、リリースビルドタスクのビルド時間が短縮されました。

### Swift エクスポートによる相互運用性の向上 {id="improved-interop-through-swift-export"}
<primary-label ref="experimental-general"/>

Kotlin 2.3.0 では、Swift エクスポートを通じて Swift との相互運用性がさらに向上し、ネイティブ enum クラスおよび可変長引数（variadic）関数パラメータのサポートが追加されました。

以前は、Kotlin の enum は通常の Swift クラスとしてエクスポートされていました。現在では直接マッピングされ、通常のネイティブ Swift enum を使用できるようになりました。例えば:

```kotlin
// Kotlin
enum class Color(val rgb: Int) {
    RED(0xFF0000),
    GREEN(0x00FF00),
    BLUE(0x0000FF)
}

val color = Color.RED
```

```Swift
// Swift
public enum Color: Swift.CaseIterable, Swift.LosslessStringConvertible, Swift.RawRepresentable {
    case RED, GREEN, BLUE

    var rgb: Int { get }
}
```

さらに、Kotlin の [`vararg`](functions.md#variable-number-of-arguments-varargs) 関数が Swift の可変長引数パラメータ（variadic function parameters）に直接マッピングされるようになりました。

これにより、可変個の引数を渡すことができます。引数の数が事前にわからない場合や、型を指定せずにコレクションを作成・受け渡ししたい場合に役立ちます。例えば:

```kotlin
// Kotlin
fun log(vararg messages: String)
```

```Swift
// Swift
public func log(messages: Swift.String...)
```

> 可変長引数パラメータにおけるジェネリック型はまだサポートされていません。
>
{style="note"}

### C および Objective-C ライブラリのインポートが Beta に移行 {id="c-and-objective-c-library-import-is-in-beta"}
<primary-label ref="beta"/>

Kotlin/Native プロジェクトへの [C](native-c-interop.md) および [Objective-C](native-objc-interop.md) ライブラリのインポートサポートが [Beta](components-stability.md#stability-levels-explained) になりました。

異なるバージョンの Kotlin、依存関係、および Xcode との完全な互換性はまだ保証されていませんが、バイナリ互換性の問題が発生した際にコンパイラがより優れた診断メッセージを出力するようになりました。

このインポート機能はまだ Stable ではなく、C および Objective-C の相互運用性に関連する特定の事項（以下を含む）については、プロジェクトで C および Objective-C ライブラリを使用する際に引き続き `@ExperimentalForeignApi` オプトインアノテーションが必要です。

* ネイティブライブラリまたはメモリを操作する際に必要な、`kotlinx.cinterop.*` パッケージ内の特定の一部の API。
* [プラットフォームライブラリ](native-platform-libs.md) を除く、ネイティブライブラリ内のすべての宣言。

互換性を維持し、ソースコードの変更を避けるため、新しい安定性ステータスはアノテーション名には反映されていません。

詳細については、[C および Objective-C ライブラリのインポートの安定性](native-lib-import-stability.md) を参照してください。

### Objective-C ヘッダーのブロック型における明示的なパラメータ名をデフォルト化 {id="default-explicit-names-in-block-types-for-objective-c-headers"}

[Kotlin 2.2.20 で導入された](whatsnew2220.md#explicit-names-in-block-types-for-objective-c-headers) Kotlin の関数型における明示的なパラメータ名が、Kotlin/Native プロジェクトからエクスポートされる Objective-C ヘッダーのデフォルトになりました。これらのパラメータ名は、Xcode での自動補完の候補を改善し、Clang の警告を回避するのに役立ちます。

以下の Kotlin コードを考えてみましょう。

```kotlin
// Kotlin:
fun greetUser(block: (name: String) -> Unit) = block("John")
```

Kotlin は、Kotlin の関数型から Objective-C のブロック型へパラメータ名を転送するため、Xcode は補完候補でそれらを利用できます。

```ObjC
// Objective-C:
greetUserBlock:^(NSString *name) {
    // ...
};
```

問題が発生した場合は、明示的なパラメータ名を無効にすることができます。
無効にするには、`gradle.properties` ファイルに以下の [バイナリオプション](native-binary-options.md) を追加してください。

```none
kotlin.native.binary.objcExportBlockExplicitParameterNames=false
```

問題が発生した場合は、[YouTrack](https://kotl.in/issue) までご報告ください。

### リリースタスクのビルド時間短縮 {id="faster-build-time-for-release-tasks"}

Kotlin/Native は 2.3.0 でいくつかのパフォーマンス改善を受けました。その結果、`linkReleaseFrameworkIosArm64` などの `linkRelease*` リリースタスクのビルド時間が短縮されました。

私たちのベンチマークによると、プロジェクトのサイズに応じて、リリースビルドが最大 40% 高速化されます。これらの改善は、iOS をターゲットとする Kotlin Multiplatform プロジェクトで特に顕著です。

プロジェクトのコンパイル時間を改善するためのヒントについては、[ドキュメント](native-improving-compilation-time.md) を参照してください。

### Apple ターゲットのサポートに関する変更 {id="changes-to-apple-target-support"}

Kotlin 2.3.0 では、Apple ターゲットの最小サポートバージョンが引き上げられました。

* iOS および tvOS: 12.0 から 14.0 へ
* watchOS: 5.0 から 7.0 へ

公開データによると、古いバージョンの使用はすでに非常に限定的です。この変更により、Kotlin/Native における Apple ターゲット全体のメンテナンスが簡素化され、[Mac Catalyst](https://developer.apple.com/documentation/uikit/mac-catalyst) のサポートへの道が開かれます。

プロジェクトで古いバージョンを維持する必要がある場合は、ビルドファイルに以下の行を追加してください。

```kotlin
kotlin {
    targets.withType<org.jetbrains.kotlin.gradle.plugin.mpp.KotlinNativeTarget>().configureEach {
        binaries.configureEach {
            freeCompilerArgs += "-Xoverride-konan-properties=minVersion.ios=12.0"
            freeCompilerArgs += "-Xoverride-konan-properties=minVersion.tvos=12.0"
        }
    }
}
```

なお、このような設定では正常にコンパイルできる保証はなく、ビルド中または実行時にアプリがクラッシュする可能性があります。

また、本リリースでは [Intel チップベースの Apple ターゲットに対する非推奨化サイクル](whatsnew2220.md#deprecation-of-x86-64-apple-targets) の次のステップを踏み出しました。

Kotlin 2.3.0 以降、`macosX64`、`iosX64`、`tvosX64`、および `watchosX64` ターゲットはサポートティア 3（support-tier 3）に格下げされます。
これは、CI でのテストが保証されず、異なるコンパイラリリース間でのソースおよびバイナリ互換性が提供されない可能性があることを意味します。Kotlin 2.4.0 では、`x86_64` Apple ターゲットのサポートを完全に削除する予定です。

詳細については、[Kotlin/Native ターゲットサポート](native-target-support.md) を参照してください。

## Kotlin/Wasm {id="kotlin-wasm"}

Kotlin 2.3.0 では、Kotlin/Wasm ターゲットにおける完全修飾名（FQNs）および `wasmWasi` ターゲット向けの新しい例外処理プロポーザルがデフォルトで有効化されたほか、Latin-1 文字向けのコンパクトストレージが導入されました。

### 完全修飾名（FQNs）のデフォルト有効化 {id="fully-qualified-names-enabled-by-default"}

これまで Kotlin/Wasm ターゲットでは、実行時に完全修飾名（FQN: Fully Qualified Name）がデフォルトで有効になっていませんでした。
FQN を使用するには、`KClass.qualifiedName` プロパティのサポートを手動で有効にする必要がありました。

パッケージ名を含まないクラス名のみしかアクセスできなかったため、JVM から Wasm ターゲットに移植されたコードや、実行時に完全修飾名を想定するライブラリで問題が発生していました。

Kotlin 2.3.0 では、Kotlin/Wasm ターゲットで `KClass.qualifiedName` プロパティがデフォルトで有効になりました。
これにより、追加の設定なしで実行時に FQN を利用できます。

FQN をデフォルトで有効にすることで、コードの移植性が向上し、完全修飾名が表示されることで実行時エラーがより分かりやすくなります。

この変更は、Latin-1 文字列リテラルにコンパクトストレージを使用することでメタデータを削減するコンパイラ最適化のおかげで、コンパイル後の Wasm バイナリサイズを肥大化させることはありません。

### Latin-1 文字用のコンパクトストレージ {id="compact-storage-for-latin-1-characters"}

以前の Kotlin/Wasm では文字列リテラルデータがそのまま格納されていたため、すべての文字が UTF-16 でエンコードされていました。これは、Latin-1 文字のみ、または主に Latin-1 文字で構成されるテキストにとっては最適ではありませんでした。

Kotlin 2.3.0 以降、Kotlin/Wasm コンパイラは Latin-1 文字のみを含む文字列リテラルを UTF-8 形式で格納します。

JetBrains の [KotlinConf アプリケーション](https://github.com/JetBrains/kotlinconf-app) での実験が示すように、この最適化によってメタデータが大幅に削減されます。その結果:

* 最適化を行わないビルドと比較して、Wasm バイナリが最大 13% 小さくなります。
* 完全修飾名を格納していなかった以前のバージョンと比較しても、完全修飾名を有効にした状態で Wasm バイナリが最大 8% 小さくなります。

このコンパクトストレージは、ダウンロード時間と起動時間が重要となる Web 環境において重要です。さらに、この最適化によって、これまで [クラスの完全修飾名の格納および `KClass.qualifiedName` のデフォルト有効化](#fully-qualified-names-enabled-by-default) を阻んでいたサイズ面の障壁が解消されました。

この変更はデフォルトで有効になっており、追加の対応は不要です。

### `wasmWasi` で新しい例外処理プロポーザルがデフォルトで有効に {id="new-exception-handling-proposal-enabled-by-default-for-wasmwasi"}

以前の Kotlin/Wasm は、[`wasmWasi`](wasm-overview.md#kotlin-wasm-and-wasi) を含むすべてのターゲットで [レガシーな例外処理プロポーザル](https://github.com/WebAssembly/exception-handling/blob/master/proposals/exception-handling/legacy/Exceptions.md) を使用していました。しかし、スタンドアロンの WebAssembly 仮想マシン（VM）の大部分は、[新しいバージョンの例外処理プロポーザル](https://github.com/WebAssembly/exception-handling/blob/main/proposals/exception-handling/Exceptions.md) へと移行しています。

Kotlin 2.3.0 以降、`wasmWasi` ターゲットでは新しい WebAssembly 例外処理プロポーザルがデフォルトで有効になり、最新の WebAssembly ランタイムとの優れた互換性が確保されます。

`wasmWasi` ターゲットでは、それをターゲットとするアプリケーションが通常、多様性の少ないランタイム環境（多くの場合、単一の特定の VM 上）で動作し、通常はユーザーによって制御されているため、互換性の問題のリスクが低く、この変更を早期に導入しても安全です。

新しい例外処理プロポーザルは、[`wasmJs` ターゲット](wasm-overview.md#compose-multiplatform) では引き続きデフォルトでオフになっています。
`-Xwasm-use-new-exception-proposal` コンパイラオプションを使用することで手動で有効にできます。

## Kotlin/JS {id="kotlin-js"}

Kotlin 2.3.0 では、suspend 関数を JavaScript にエクスポートする実験的サポートと、Kotlin の `LongArray` 型を表すための `BigInt64Array` 型が導入されました。

本リリースにより、インターフェース内のコンパニオンオブジェクトへの統一されたアクセス、コンパニオンオブジェクトを持つインターフェースでの `@JsStatic` アノテーションの使用、個別の関数やクラスでの `@JsQualifier` アノテーションの使用、および新しいアノテーション `@JsExport.Default` によるデフォルトエクスポートが可能になりました。

### `JsExport` による suspend 関数の新しいエクスポート {id="new-export-of-suspend-function-with-jsexport"}
<primary-label ref="experimental-opt-in"/>

以前は、`@JsExport` アノテーションを使用して suspend 関数（またはそのような関数を含むクラスやインターフェース）を JavaScript にエクスポートすることはできませんでした。各 suspend 関数を手動でラップする必要があり、これは面倒でエラーが発生しやすいものでした。

Kotlin 2.3.0 以降、`@JsExport` アノテーションを使用して suspend 関数を JavaScript に直接エクスポートできるようになりました。

suspend 関数のエクスポートを有効にすることで、ボイラープレートが削減され、Kotlin/JS と JavaScript/TypeScript（JS/TS）間の相互運用性が向上します。Kotlin の非同期関数を、追加のコードなしで JS/TS から直接呼び出せるようになります。

この機能を有効にするには、`build.gradle.kts` ファイルに以下のコンパイラオプションを追加してください。

```kotlin
kotlin {
    compilerOptions {
        freeCompilerArgs.add("-Xenable-suspend-function-exporting")
    }
}
```

有効にすると、`@JsExport` アノテーションが付けられたクラスや関数は、追加のラッパーなしで suspend 関数を含めることができます。

それらは通常の JavaScript の async 関数として利用でき、async 関数としてオーバーライドすることも可能です。

```kotlin
@JsExport
open class Foo {
    suspend fun foo() = "Foo"
}
```

```typescript
class Bar extends Foo {
    override async foo(): Promise<string> {
        return "Bar"
    }
}
```

この機能は [Experimental（実験的）](components-stability.md#stability-levels-explained) です。課題トラッカーの [YouTrack](https://youtrack.jetbrains.com/issue/KT-56281/KJS-Cant-export-suspend-functions) にてフィードバックをお待ちしています。

### Kotlin の `LongArray` 型を表すための `BigInt64Array` 型の使用 {id="usage-of-the-bigint64array-type-to-represent-kotlin-s-longarray-type"}
<primary-label ref="experimental-opt-in"/>

以前の Kotlin/JS では、`LongArray` を JavaScript の `Array<bigint>` として表現していました。このアプローチは機能するものの、型付き配列（typed arrays）を想定する JavaScript API との相互運用性において理想的ではありませんでした。

本リリース以降、Kotlin/JS は JavaScript へのコンパイル時に、Kotlin の `LongArray` の値を表すために JavaScript 組み込みの `BigInt64Array` 型を使用するようになりました。

`BigInt64Array` を使用することで、型付き配列を使用する JavaScript API との相互運用性が簡素化されます。また、`LongArray` を受け取る、または返す API を、Kotlin から JavaScript へより自然にエクスポートできるようになります。

この機能を有効にするには、`build.gradle.kts` ファイルに以下のコンパイラオプションを追加してください。

```kotlin
kotlin {
    js {
        // ...
        compilerOptions {
            freeCompilerArgs.add("-Xes-long-as-bigint")
        }
    }
}
```

この機能は [Experimental（実験的）](components-stability.md#stability-levels-explained) です。課題トラッカーの [YouTrack](https://youtrack.jetbrains.com/issue/KT-79284/Use-BigInt64Array-for-LongArray) にてフィードバックをお待ちしています。

### JS モジュールシステム間での統一されたコンパニオンオブジェクトアクセス {id="unified-companion-object-access-across-js-module-systems"}

以前は、`@JsExport` アノテーションを使用してコンパニオンオブジェクトを持つ Kotlin インターフェースを JavaScript/TypeScript にエクスポートした場合、TypeScript 側でのインターフェースの利用方法が ES モジュールと他のモジュールシステムとで異なっていました。

そのため、モジュールシステムに応じて TypeScript 側での出力の利用コードを調整する必要がありました。

次の Kotlin コードを考えてみます。

```kotlin
@JsExport
interface Foo {
    companion object {
        fun bar() = "OK"
    }
}
```

モジュールシステムに応じて呼び出し方を変える必要がありました。

```kotlin
// CommonJS、AMD、UMD、モジュールなしの場合に動作
Foo.bar()

// ES モジュールの場合に動作
Foo.getInstance().bar() 
```

本リリースでは、Kotlin はすべての JavaScript モジュールシステムにわたってコンパニオンオブジェクトのエクスポートを統一しました。

現在では、すべてのモジュールシステム（ES モジュール、CommonJS、AMD、UMD、モジュールなし）において、インターフェース内のコンパニオンオブジェクトには常に同じ方法（クラス内のコンパニオンと同様）でアクセスします。

```kotlin
// すべてのモジュールシステムで動作
Foo.Companion.bar()
```

この改善はコレクションの相互運用性も修正します。以前は、コレクションファクトリ関数へのアクセスがモジュールシステムによって異なっていました。

```kotlin
// CommonJS、AMD、UMD、モジュールなしの場合に動作
KtList.fromJsArray([1, 2, 3])

// ES モジュールの場合に動作
KtList.getInstance().fromJsArray([1, 2, 3])
```

現在では、コレクションファクトリ関数へのアクセスはすべてのモジュールシステムで同様になります。

```kotlin
// すべてのモジュールシステムで動作
KtList.fromJsArray([1, 2, 3])
```

この変更により、モジュールシステム間での不整合な挙動が減少し、バグや相互運用性の問題が回避されます。

この機能はデフォルトで有効です。

### コンパニオンオブジェクトを持つインターフェースでの `@JsStatic` アノテーションのサポート {id="support-for-jsstatic-annotations-in-interfaces-with-companion-objects"}

以前は、コンパニオンオブジェクトを持つエクスポート対象のインターフェース内で `@JsStatic` アノテーションを使用することは許可されていませんでした。

例えば、クラスのコンパニオンオブジェクトのメンバーのみに `@JsStatic` を付与できるという制約があったため、以下のコードはエラーを引き起こしていました。

```kotlin
@JsExport
interface Foo {
    companion object {
        @JsStatic // エラー
        fun bar() = "OK"
    }
}
```

この場合、`@JsStatic` アノテーションを削除し、JavaScript（JS）から以下のようにコンパニオンにアクセスする必要がありました。

```kotlin
// すべてのモジュールシステム向け
Foo.Companion.bar()
```

現在では、コンパニオンオブジェクトを持つインターフェース内でも `@JsStatic` アノテーションがサポートされます。
このようなコンパニオンに対してこのアノテーションを使用し、クラスの場合と同様に JS から直接関数を呼び出すことができます。

```kotlin
// すべてのモジュールシステム向け
Foo.bar()
```

この変更により、JS での API 利用が簡素化され、インターフェース上で静的ファクトリメソッドが利用可能になり、クラスとインターフェース間の不整合が解消されます。

この機能はデフォルトで有効です。

### 個別の関数およびクラスでの `@JsQualifier` アノテーションの許可 {id="jsqualifier-annotation-allowed-in-individual-functions-and-classes"}

以前は、`@JsQualifier` アノテーションはファイルレベルでのみ適用可能だったため、すべての外部 JavaScript（JS）宣言を別々のファイルに配置する必要がありました。

Kotlin 2.3.0 以降では、`@JsModule` や `@JsNonModule` アノテーションと同様に、個別の関数やクラスに直接 `@JsQualifier` アノテーションを適用できるようになりました。

例えば、同一ファイル内の通常の Kotlin 宣言の隣に、以下のような外部関数のコードを記述できるようになりました。

```kotlin
@JsQualifier("jsPackage")
private external fun jsFun()
```

この変更により、Kotlin/JS の相互運用性が簡素化され、プロジェクト構造がクリーンに保たれ、外部宣言の扱いに関して Kotlin/JS が他のプラットフォームと足並みを揃えることになります。

この機能はデフォルトで有効です。

### JavaScript のデフォルトエクスポートのサポート {id="support-for-javascript-default-exports"}

以前の Kotlin/JS は、Kotlin コードから JavaScript のデフォルトエクスポート（default export）を生成できませんでした。代わりに、Kotlin/JS は名前付きエクスポート（named export）のみを生成していました。例えば:

```javascript
export { SomeDeclaration };
```

デフォルトエクスポートが必要な場合は、引数に `default` とスペースを渡した `@JsName` アノテーションを配置するなど、コンパイラ内部の回避策（ワークアラウンド）を使用する必要がありました。

```kotlin
@JsExport
@JsName("default ")
class SomeDeclaration
```

Kotlin/JS は、新しいアノテーションを通じてデフォルトエクスポートを直接サポートするようになりました。

```kotlin
@JsExport.Default
```

このアノテーションを Kotlin の宣言（クラス、オブジェクト、関数、またはプロパティ）に適用すると、生成された JavaScript に ES モジュール用の `export default` 文が自動的に含まれます。

```javascript
export default HelloWorker;
```

> ES モジュール以外のモジュールシステムの場合、新しい `@JsExport.Default` アノテーションは通常の `@JsExport` アノテーションと同様に機能します。
>
{style="note"}

この変更により、Kotlin コードが JavaScript の慣例に準拠できるようになり、特に Cloudflare Workers のようなプラットフォームや、`React.lazy` のようなフレームワークにとって重要です。

この機能はデフォルトで有効です。`@JsExport.Default` アノテーションを使用するだけで利用できます。

## Gradle {id="gradle"}

Kotlin 2.3.0 は Gradle 7.6.3 から 9.0.0 まで完全に互換性があります。最新の Gradle リリースまでのバージョンも使用できます。ただし、その場合は非推奨の警告が表示されたり、一部の新しい Gradle 機能が動作しなかったりする可能性がある点にご注意ください。

また、サポートされる最小の Android Gradle プラグイン（AGP）バージョンは 8.2.2、最大サポートバージョンは 8.13.0 となりました。

さらに、Kotlin 2.3.0 では Gradle プロジェクト内で生成されたソースを登録するための新しい API も導入されています。

### Gradle プロジェクトで生成されたソースを登録するための新しい API {id="new-api-for-registering-generated-sources-in-gradle-projects"}
<primary-label ref="experimental-general"/>

Kotlin 2.3.0 では、[`KotlinSourceSet`](https://kotlinlang.org/api/kotlin-gradle-plugin/kotlin-gradle-plugin-api/org.jetbrains.kotlin.gradle.plugin/-kotlin-source-set/) インターフェースに新しい [Experimental（実験的）](components-stability.md#stability-levels-explained) API が導入されました。これを使用して、Gradle プロジェクトで生成されたソースを登録できます。

この新しい API は、IDE が生成されたコードと通常のソースファイルを区別するのに役立つ QoL（利便性）向上機能です。この API により、IDE は UI 上で生成されたコードを異なる形で強調表示したり、プロジェクトのインポート時に生成タスクをトリガーしたりできます。現在、IntelliJ IDEA でこのサポートを追加する作業を進めています。また、この API は [KSP](ksp-overview.md) (Kotlin Symbol Processing) など、コードを生成するサードパーティのプラグインやツールにとっても特に有用です。

詳細については、[生成されたソースの登録](gradle-configure-project.md#register-generated-sources) を参照してください。

## 標準ライブラリ (Standard library) {id="standard-library"}

Kotlin 2.3.0 では、新しい時間追跡機能である [`kotlin.time.Clock` および `kotlin.time.Instant`](whatsnew2120.md#new-time-tracking-functionality) が安定化し、実験的な UUID API にいくつかの改善が加えられました。

### UUID の生成とパースの改善 {id="improved-uuid-generation-and-parsing"}
<primary-label ref="experimental-opt-in"/>

Kotlin 2.3.0 では、UUID API に以下を含むいくつかの改善が導入されました。

* [無効な UUID のパース時に `null` を返すサポート](#support-for-returning-null-when-parsing-invalid-uuids)
* [v4 および v7 UUID を生成するための新しい関数](#new-functions-to-generate-v4-and-v7-uuids)
* [特定のタイムスタンプに対応する v7 UUID を生成するサポート](#support-for-generating-v7-uuids-for-specific-timestamps)

標準ライブラリの UUID サポートは [Experimental（実験的）](components-stability.md#stability-levels-explained) ですが、[将来的に安定化される予定です](https://youtrack.jetbrains.com/issue/KT-81395)。
オプトインするには、`@OptIn(ExperimentalUuidApi::class)` アノテーションを使用するか、ビルドファイルに以下のコンパイラオプションを追加してください。

<tabs group="build-system">
<tab title="Gradle" group-key="gradle">

```kotlin
kotlin {
    compilerOptions {
        freeCompilerArgs.add("-opt-in=kotlin.uuid.ExperimentalUuidApi")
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
                    <arg>-opt-in=kotlin.uuid.ExperimentalUuidApi</arg>
                </args>
            </configuration>
        </plugin>
    </plugins>
</build>
```

</tab>
</tabs>

フィードバックは [YouTrack](https://youtrack.jetbrains.com/issue/KT-81395) または [関連する Slack チャンネル](https://slack-chats.kotlinlang.org/c/uuid) にてお待ちしています。

#### 無効な UUID のパース時に `null` を返すサポート {id="support-for-returning-null-when-parsing-invalid-uuids"}

Kotlin 2.3.0 では、文字列から `Uuid` インスタンスを作成する新しい関数が導入されました。これらは、文字列が有効な UUID でない場合に例外をスローする代わりに `null` を返します。

これらの関数には以下が含まれます。

* `Uuid.parseOrNull()` – 16進数ハイフン区切り形式またはプレーンな16進数形式の UUID をパースします。
* `Uuid.parseHexDashOrNull()` – 16進数ハイフン区切り形式の UUID のみをパースし、それ以外の場合は `null` を返します。
* `Uuid.parseHexOrNull()` – プレーンな16進数形式の UUID のみをパースし、それ以外の場合は `null` を返します。

以下に例を示します。

```kotlin
import kotlin.uuid.ExperimentalUuidApi
import kotlin.uuid.Uuid

@OptIn(ExperimentalUuidApi::class)
fun main() {
    val valid = Uuid.parseOrNull("550e8400-e29b-41d4-a716-446655440000")
    println(valid)
    // 550e8400-e29b-41d4-a716-446655440000

    val invalid = Uuid.parseOrNull("not-a-uuid")
    println(invalid)
    // null

    val hexDashValid = Uuid.parseHexDashOrNull("550e8400-e29b-41d4-a716-446655440000")
    println(hexDashValid)
    // 550e8400-e29b-41d4-a716-446655440000

    val hexDashInvalid = Uuid.parseHexDashOrNull("550e8400e29b41d4a716446655440000")
    println(hexDashInvalid)
    // null
}
```
{kotlin-runnable="true"}

#### v4 および v7 UUID を生成するための新しい関数 {id="new-functions-to-generate-v4-and-v7-uuids"}

Kotlin 2.3.0 では、UUID を生成するための2つの新しい関数 `Uuid.generateV4()` および `Uuid.generateV7()` が導入されました。

バージョン 4 の UUID を生成するには `Uuid.generateV4()` 関数を、バージョン 7 の UUID を生成するには `Uuid.generateV7()` 関数を使用します。

> `Uuid.random()` 関数は変更されておらず、`Uuid.generateV4()` と同様に引き続きバージョン 4 の UUID を生成します。
>
{style="note"}

以下に例を示します。

```kotlin
import kotlin.uuid.ExperimentalUuidApi
import kotlin.uuid.Uuid

@OptIn(ExperimentalUuidApi::class)
fun main() {
    // v4 UUID を生成
    val v4 = Uuid.generateV4()
    println(v4)

    // v7 UUID を生成
    val v7 = Uuid.generateV7()
    println(v7)

    // v4 UUID を生成
    val random = Uuid.random()
    println(random)
}
```
{kotlin-runnable="true"}

#### 特定のタイムスタンプに対応する v7 UUID を生成するサポート {id="support-for-generating-v7-uuids-for-specific-timestamps"}

Kotlin 2.3.0 では、新しい `Uuid.generateV7NonMonotonicAt()` 関数が導入されました。これを使用すると、特定の時点（タイムスタンプ）に対するバージョン 7 の UUID を生成できます。

> `Uuid.generateV7()` とは異なり、`Uuid.generateV7NonMonotonicAt()` は単調増加（monotonic）の順序を保証しないため、同じタイムスタンプに対して作成された複数の UUID が連続した順序にならない可能性があります。
>
{style="note"}

イベント ID の再作成や、何かが最初に発生した時間を反映するデータベースエントリの生成など、既知のタイムスタンプに紐づく識別子が必要な場合にこの関数を使用します。

例えば、特定の時点に対するバージョン 7 の UUID を作成するには、以下のコードを使用します。

```kotlin
import kotlin.uuid.ExperimentalUuidApi
import kotlin.uuid.Uuid
import kotlin.time.ExperimentalTime
import kotlin.time.Instant

@OptIn(ExperimentalUuidApi::class, ExperimentalTime::class)
fun main() {
    val timestamp = Instant.fromEpochMilliseconds(1577836800000) // 2020-01-01T00:00:00Z

    // 指定されたタイムスタンプに対する v7 UUID を生成（単調増加の保証なし）
    val v7AtTimestamp = Uuid.generateV7NonMonotonicAt(timestamp)
    println(v7AtTimestamp)
}
```
{kotlin-runnable="true"}

## Compose コンパイラ: 縮小（minify）された Android アプリケーション向けのスタックトレース {id="compose-compiler-stack-traces-for-minified-android-applications"}

Kotlin 2.3.0 以降、コンパイラはアプリケーションが R8 によって縮小（minify）された際に、Compose のスタックトレース用 ProGuard マッピングを出力するようになりました。これにより、以前はデバッグ可能なバリアントでのみ利用可能だった実験的なスタックトレース機能が拡張されます。

リリースバリアントのスタックトレースには、実行時にソース情報を記録するオーバーヘッドなしで、縮小されたアプリケーション内のコンポーザブル関数を識別するために使用できるグループキーが含まれます。グループキースタックトレースを使用するには、アプリケーションが Compose ランタイム 1.10 以降でビルドされている必要があります。

グループキースタックトレースを有効にするには、いずれかの `@Composable` コンテンツを初期化する前に以下の行を追加してください。

```kotlin
Composer.setDiagnosticStackTraceMode(ComposeStackTraceMode.GroupKeys)
```

これらのスタックトレースを有効にすると、アプリが縮小されている場合でも、コンポジション、計測（measure）、描画（draw）パス中にクラッシュがキャッチされた後、Compose ランタイムが独自のスタックトレースを追加します。

```text
java.lang.IllegalStateException: <message>
        at <original trace>
    Suppressed: androidx.compose.runtime.DiagnosticComposeException: Composition stack when thrown:
        at $$compose.m$123(SourceFile:1)
        at $$compose.m$234(SourceFile:1)
        ...
```

このモードで Jetpack Compose 1.10 によって生成されたスタックトレースには、依然として難読化解除（deobfuscate）が必要なグループキーのみが含まれます。これは Kotlin 2.3.0 リリースの Compose Compiler Gradle プラグインで対処されており、R8 によって生成された ProGuard マッピングファイルにグループキーのエントリが追加されるようになりました。一部の関数に対してコンパイラがマッピングの作成に失敗した場合に新しい警告が表示された場合は、[Google IssueTracker](https://issuetracker.google.com/issues/new?component=610764&template=1424126) に報告してください。

> R8 マッピングファイルへの依存関係があるため、Compose Compiler Gradle プラグインはビルドで R8 が有効になっている場合にのみ、グループキースタックトレースの難読化解除マッピングを作成します。
>
{style="note"}

デフォルトでは、トレースを有効にしているかどうかに関係なく、マッピングファイル用の Gradle タスクが実行されます。ビルドで問題が発生した場合は、この機能を完全に無効にできます。Gradle 設定の `composeCompiler {}` ブロックに以下のプロパティを追加してください。

```kotlin
composeCompiler {
    includeComposeMappingFile.set(false)
}
```

> Android Gradle プラグインによって提供されるプロジェクトファイルの一部のコードがスタックトレースに表示されないという既知の問題があります: [KT-83099](https://youtrack.jetbrains.com/issue/KT-83099)。
>
{style="warning"}

問題が発生した場合は、[Google IssueTracker](https://issuetracker.google.com/issues/new?component=610764&template=1424126) にご報告ください。

## 破壊的変更と非推奨化 {id="breaking-changes-and-deprecations"}

このセクションでは、重要な破壊的変更と非推奨化についてハイライトします。
完全な概要については、[互換性ガイド](compatibility-guide-23.md) を参照してください。

* Kotlin 2.3.0 以降、コンパイラは [`-language-version=1.8` をサポートしなくなりました](compatibility-guide-23.md#drop-support-in-language-version-for-1-8-and-1-9)。
  また、非 JVM プラットフォームでの `-language-version=1.9` のサポートも終了しました。
* 2.0 より古い言語機能セット（JVM プラットフォーム用の 1.9 を除く）はサポートされませんが、言語自体は Kotlin 1.0 との完全な下位互換性を維持しています。

  Gradle プロジェクトで `kotlin-dsl` プラグインと `kotlin("jvm")` プラグインの**両方**を使用している場合、サポートされていない Kotlin プラグインバージョンに関する Gradle の警告が表示されることがあります。移行手順のガイダンスについては、[互換性ガイド](compatibility-guide-23.md#unsupported-kgp-version-warning-when-using-kotlin-dsl-and-kotlin-jvm-plugins) を参照してください。

* Kotlin Multiplatform において、Android ターゲットのサポートが Google の [`com.android.kotlin.multiplatform.library` プラグイン](https://developer.android.com/kotlin/multiplatform/plugin) を通じて利用可能になりました。
  Android ターゲットを持つプロジェクトを新しいプラグインに移行し、`androidTarget` ブロックの名前を `android` に変更してください。

* Android Gradle プラグイン（AGP）9.0.0 以降で Android ターゲットに対して Kotlin Multiplatform Gradle プラグインを引き続き使用すると、`androidTarget` ブロックを使用する際に設定エラーが表示され、移行方法を案内する診断メッセージが表示されます。このエラーは、AGP 8.x を使用して Kotlin 2.3.10 にアップデートするか、[Android ターゲット向けの Google のプラグイン](https://kotlinlang.org/docs/multiplatform/multiplatform-compatibility-guide.html#migrate-to-google-s-plugin-for-android-targets) に移行することで回避できます。

* AGP 9.0.0 には [組み込みの Kotlin サポート](https://developer.android.com/build/releases/agp-preview#android-gradle-plugin-built-in-kotlin) が含まれています。
  Kotlin 2.3.0 以降では、このプラグインが不要になったため、[このバージョンの AGP で `kotlin-android` プラグインを使用すると設定エラーが表示されます](compatibility-guide-23.md#deprecate-kotlin-android-plugin)。移行を支援するための新しい診断メッセージが用意されています。
  古い AGP バージョンを使用している場合は、非推奨の警告が表示されます。

* Ant ビルドシステムのサポートは終了しました。

## ドキュメントの更新 {id="documentation-updates"}

Kotlin Multiplatform のドキュメントが kotlinlang.org に移動しました。Kotlin と KMP のドキュメントを1つの場所で切り替えられるようになりました。
また、言語ガイドの目次を刷新し、新しいナビゲーションを導入しました。

前回の Kotlin リリース以降のその他の主な変更点:

* [KMP の概要](https://kotlinlang.org/docs/multiplatform/kmp-overview.html) – 1つのページで Kotlin Multiplatform エコシステムを俯瞰できます。
* [Kotlin Multiplatform クイックスタート](https://kotlinlang.org/docs/multiplatform/quickstart.html) – KMP IDE プラグインを使用した環境のセットアップ方法を学びます。
* [Compose Multiplatform 1.9.3 の新機能](https://kotlinlang.org/docs/multiplatform/whats-new-compose-190.html) – 最新リリースのハイライトを確認できます。
* [Kotlin/JS 入門](js-get-started.md) – Kotlin/JavaScript を使用してブラウザ向け Web アプリケーションを作成します。
* [クラス](classes.md) – Kotlin でのクラス使用の基本とベストプラクティスを学びます。
* [拡張機能 (Extensions)](extensions.md) – Kotlin でクラスやインターフェースを拡張する方法を学びます。
* [コルーチンの基本](coroutines-basics.md) – コルーチンの主要な概念を理解し、最初のコルーチンの作成方法を学びます。
* [キャンセルとタイムアウト](coroutines-cancellation.md) – コルーチンのキャンセルがどのように機能し、コルーチンがキャンセルに応答するようにする方法を学びます。
* [Kotlin/Native ライブラリ](native-libraries.md) – `klib` ライブラリアーティファクトを生成する方法を確認します。
* Kotlin Notebook の概要 – Kotlin Notebook プラグインを使用して対話的なノートブックドキュメントを作成します。
* [Java プロジェクトへの Kotlin の追加](mixing-java-kotlin-intellij.md) – Kotlin と Java の両方を使用するように Java プロジェクトを設定します。
* [Kotlin による Java コードのテスト](jvm-test-using-junit.md) – JUnit を使用して Java と Kotlin が混在するプロジェクトをテストします。
* [新しい導入事例（ケーススタディ）ページ](https://kotlinlang.org/case-studies/) – 様々な企業がどのように Kotlin を活用しているかをご覧いただけます。

## Kotlin 2.3.0 へのアップデート方法 {id="how-to-update-to-kotlin-2-3-0"}

Kotlin プラグインは IntelliJ IDEA および Android Studio にバンドルされたプラグインとして配布されています。

新しい Kotlin バージョンにアップデートするには、ビルドスクリプトで [Kotlin のバージョンを 2.3.0 に変更](releases.md#update-to-a-new-kotlin-version) してください。