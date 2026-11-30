[//]: # (title: Kotlin 2.4.0 の新機能)

<show-structure depth="1"/>

<web-summary>新しい言語機能、Kotlin Multiplatform、JVM、Native、JS、Wasm のアップデート、Gradle および Maven のビルドツールサポートなどを網羅した Kotlin 2.4.0 リリースノートをご覧ください。</web-summary>

_[公開日: 2026年7月14日](releases.md#release-history)_

<tldr>
    <p>バグ修正リリース 2.4.10 の詳細については、<a href="https://github.com/JetBrains/kotlin/releases/tag/v2.4.10">変更履歴（changelog）</a>を参照してください。</p>
</tldr>

Kotlin 2.4.0 リリースが公開されました！主なハイライトは以下のとおりです。

* **言語:** [コンテキストパラメータ、明示的なバッキングフィールド、アノテーション使用箇所ターゲットに関する複数の機能の安定化](#stable-features)
* **標準ライブラリ:** [UUID API サポートの安定化](#stable-uuid-api-in-the-common-kotlin-standard-library)および[ソート順チェックのサポート](#support-for-checking-sorted-order)
* **Kotlin/JVM:** [Java 26 のサポート](#support-for-java-26)および[メタデータ内のアノテーションのデフォルト有効化](#annotations-in-metadata-enabled-by-default)
* **Kotlin/Native:** [依存関係としての Swift パッケージのサポート、Swift エクスポートのアップデート、CMS GC のデフォルト有効化](#kotlin-native)
* **Kotlin/Wasm:** [インクリメンタルコンパイルのデフォルト有効化および WebAssembly Component Model のサポート](#kotlin-wasm)
* **Kotlin/JS:** [値クラス（value class）のエクスポートサポートおよび JS コードインライン化における ES2015 機能のサポート](#kotlin-js)
* **Gradle:** [Gradle 9.5.0 との互換性](#gradle)
* **Maven:** [Java と JVM ターゲットバージョンの自動調整](#maven)
* **Kotlin コンパイラ:** [`.klib` コンパイル時におけるモジュール内インライン関数動作の一貫性向上](#consistent-intra-module-function-inlining-during-klib-compilation)

アップデートの概要は以下の動画でもご確認いただけます。

<video src="https://www.youtube.com/v/RI4J0C2_FR8" title="What's New in Kotlin 2.4"/>

> Kotlin のリリースサイクルの詳細については、[Kotlin リリースプロセス](releases.md)を参照してください。
>
{style="tip"}

## Kotlin 2.4.0 へのアップデート {id="update-to-kotlin-2-4-0"}

Kotlin の最新バージョンは、[IntelliJ IDEA](https://www.jetbrains.com/idea/download/) および [Android Studio](https://developer.android.com/studio) の最新バージョンに含まれています。

新しい Kotlin バージョンにアップデートするには、IDE を最新バージョンにアップデートし、ビルドスクリプトで [Kotlin のバージョンを 2.4.0 に変更](releases.md#update-to-a-new-kotlin-version)してください。

## 新機能 {id=new-stable-features}
<primary-label ref="stable"/>

以前の Kotlin リリースでは、いくつかの新機能が実験的機能（Experimental）として導入されていました。
以下の機能は Kotlin 2.4.0 で[安定版（Stable）](components-stability.md#stability-levels-explained)に昇格したため、オプトインなしで使用できるようになりました。

* [コンテキストパラメータ（Context parameters）](context-parameters.md)（[コンテキスト引数](#explicit-context-arguments-for-context-parameters)および[呼び出し可能参照（callable references）](https://github.com/Kotlin/KEEP/blob/context-parameters/proposals/context-parameters.md#callable-references)を除く）
* [プロパティ用の `@all` メタターゲット](annotations.md#all-meta-target)
* [アノテーション使用箇所ターゲット（use-site targets）の新しいデフォルトルール](annotations.md#defaults-when-no-use-site-targets-are-specified)
* [明示的なバッキングフィールド（Explicit backing fields）](properties.md#explicit-backing-fields)
* [共通 Kotlin 標準ライブラリにおける安定した UUID API](#stable-uuid-api-in-the-common-kotlin-standard-library)
* [JVM 上で符号なし整数を `BigInteger` に変換する新しい API](#new-api-for-converting-unsigned-integers-to-biginteger-on-the-jvm)
* [ソート順チェックのサポート](#support-for-checking-sorted-order)
* [JavaScript/TypeScript への値クラス（value class）エクスポートのサポート](#support-for-value-class-export-to-javascript-typescript)
* [JS コードインライン化時の ES2015 機能のサポート](#support-for-es2015-features-when-inlining-js-code)
* [Maven: Java と JVM ターゲットバージョンの自動調整](#automatic-alignment-between-java-and-jvm-target-versions)
* [Maven Toolchains のサポート](#support-for-maven-toolchains)

## 新機能 {id=new-experimental-features}
<primary-label ref="experimental-exp"/>

* [コンテキストパラメータ用の明示的なコンテキスト引数](#explicit-context-arguments-for-context-parameters)
* [コレクションリテラルのサポート](#support-for-collection-literals)
* [コンパイル時定数の改善](#improved-compile-time-constants)
* [高階関数の未使用結果チェックの改善](#improved-unused-result-checks-for-higher-order-functions) 
* [オプションパラメータのバージョンベースのオーバーロードを生成する新しい `@IntroducedAt` アノテーション](#new-introducedat-annotation-to-generate-version-based-overloads-for-optional-parameters)
* [`null` 値と存在しないキーを区別する新しいマップフォールバック関数](#new-map-fallback-functions-to-distinguish-null-values-and-missing-keys)
* [Swift パッケージのインポート](#swift-package-import)
* [並行性サポートが向上した Swift エクスポートの Alpha 版公開](#swift-export-goes-alpha-with-improved-concurrency-support)
* [WebAssembly Component Model のサポート](#support-for-the-webassembly-component-model)

## 言語 {id="language"}

Kotlin 2.4.0 では、コンテキストパラメータ、明示的なバッキングフィールド、およびアノテーション使用箇所ターゲットの各機能が[安定版（Stable）](components-stability.md#stability-levels-explained)に昇格しました。
また、本リリースでは[コンテキストパラメータ用の明示的なコンテキスト引数](#explicit-context-arguments-for-context-parameters)も導入されています。

### 安定版になった機能 {id="stable-features"}
<secondary-label ref="language"/>

Kotlin 2.2.0 および 2.3.0 では、いくつかの言語機能が[実験的機能（Experimental）](components-stability.md#stability-levels-explained)として導入されました。本リリースでは、以下の言語機能が[安定版（Stable）](components-stability.md#stability-levels-explained)となったことをお知らせします。

* [コンテキストパラメータ](whatsnew22.md#preview-of-context-parameters)（[コンテキスト引数](#explicit-context-arguments-for-context-parameters)および[呼び出し可能参照（callable references）](https://github.com/Kotlin/KEEP/blob/context-parameters/proposals/context-parameters.md#callable-references)を除く）
* [プロパティ用の `@all` メタターゲット](annotations.md#all-meta-target)
* [アノテーション使用箇所ターゲットの新しいデフォルトルール](annotations.md#defaults-when-no-use-site-targets-are-specified)
* [明示的なバッキングフィールド](properties.md#explicit-backing-fields)

[Kotlin 言語設計の機能と提案の完全なリストを参照してください](kotlin-language-features-and-proposals.md)。

### インポートの最後のセグメントに対する非推奨警告の廃止 {id="no-more-deprecation-warnings-on-the-last-segments-of-imports"}
<secondary-label ref="language"/>

以前の Kotlin バージョンでは、非推奨（deprecated）のクラスがインポートされた際、呼び出し側だけでなくインポートディレクティブ自体でも非推奨エラーが報告されていました。インポートディレクティブに対する非推奨エラーを抑制する方法がなかったため、ファイル全体の非推奨レポートを抑制するか、スターインポートを使用することで回避していたケースがありました。

呼び出されるシンボルのインポートに対して非推奨を報告することはほとんどの場合有用ではないため、Kotlin 2.4.0 ではインポートディレクティブの最後のセグメントで非推奨のシンボルが参照されている場合に警告を発行しないようになりました。

詳細については、[KT-30155](https://youtrack.jetbrains.com/issue/KT-30155) を参照してください。

### コンテキストパラメータ用の明示的なコンテキスト引数 {id="explicit-context-arguments-for-context-parameters"}
<primary-label ref="experimental-opt-in"/>

<secondary-label ref="language"/>

Kotlin 2.4.0 では、[コンテキストパラメータ](context-parameters.md)用の明示的なコンテキスト引数（explicit context arguments）が導入されました。

Kotlin 2.3.20 で[コンテキストパラメータのオーバーロード解決が変更されました](whatsnew2320.md#changes-to-overload-resolution-for-context-parameters)。その結果、コンテキストパラメータのみが異なるオーバーロードの呼び出しがあいまいになる場合がありました。

呼び出し箇所で明示的なコンテキスト引数を渡すことで、このあいまいさを解決できるようになりました。

以下は例です。

```kotlin
class EmailSender
class SmsSender

context(emailSender: EmailSender)
fun sendNotification() {
    println("Sent email notification")
}

context(smsSender: SmsSender)
fun sendNotification() {
    println("Sent SMS notification")
}

context(defaultEmailSender: EmailSender, defaultSmsSender: SmsSender)
fun notifyUser() {
    
    // EmailSender コンテキストパラメータを持つオーバーロードを選択
    sendNotification(emailSender = defaultEmailSender)

    // SmsSender コンテキストパラメータを持つオーバーロードを選択
    sendNotification(smsSender = defaultSmsSender)
}
```

また、`context()` 関数の代わりに明示的なコンテキスト引数を使用して、ネストを減らし、一部の呼び出しを読みやすくすることもできます。複数の呼び出しで同じコンテキスト引数を使用する必要がある場合は、引き続き `context()` 関数を使用してください。

この機能は[実験的（Experimental）](components-stability.md#stability-levels-explained)です。オプトインするには、ビルドファイルに以下のコンパイラオプションを追加してください。

<tabs group="build-system">
<tab title="Gradle" group-key="gradle">

```kotlin
kotlin {
    compilerOptions {
        freeCompilerArgs.add("-Xexplicit-context-arguments")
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
                    <arg>-Xexplicit-context-arguments</arg>
                </args>
            </configuration>
        </plugin>
    </plugins>
</build>
```

</tab>
</tabs>

詳細については、この機能の [KEEP](https://github.com/Kotlin/KEEP/blob/main/proposals/KEEP-0448-explicit-context-arguments.md) を参照してください。

### コレクションリテラルのサポート {id="support-for-collection-literals"}
<primary-label ref="experimental-opt-in"/>

<secondary-label ref="language"/>

Kotlin 2.4.0 では、コレクションリテラル（collection literals）の実験的サポートが導入されました。角括弧 `[]` を使用して、よりシンプルかつ簡潔にコレクションを作成できるようになりました。

例:

```kotlin
fun main() {
    // 明示的な型宣言を伴うミュータブルリスト
    // val shapes: MutableList<String> = mutableListOf("triangle", "square", "circle")

    // 角括弧構文によるミュータブルリスト
    val shapes: MutableList<String> = ["triangle", "square", "circle"]
    println(shapes)
    // [triangle, square, circle]
}
```
{validate="false"}

> 現在、コレクションリテラルを使用して Java で定義されたコレクションを構築することはできません。詳細については、[KT-80494](https://youtrack.jetbrains.com/issue/KT-80494) を参照してください。
>
{style="note"}

コンパイラにコレクション型を推論するのに十分な情報がない場合は、デフォルトで `List` 型になります。

```kotlin
fun main() {
    val fruit = ["apple", "banana", "cherry"]
    
    println(fruit)
    // [apple, banana, cherry]
}
```
{validate="false"}

カスタムの `operator fun of` 関数を宣言して、独自の型で角括弧構文を使用することもできます。たとえば、次のような `DoubleMatrix` クラスがあるとします。

```kotlin
class DoubleMatrix(vararg val rows: Row) {
    companion object {
        operator fun of(vararg rows: Row) = DoubleMatrix(*rows)
    }
    class Row(vararg val elements: Double) {
        companion object {
            operator fun of(vararg elements: Double) = Row(*elements)
        }
    }
}
```
{validate="false"}

次のようにして `identityMatrix` クラスのインスタンスを作成できます。

```kotlin
fun main() {
    val identityMatrix: DoubleMatrix = [
        [1.0, 0.0, 0.0],
        [0.0, 1.0, 0.0],
        [0.0, 0.0, 1.0],
    ]
}
```
{validate="false"}

この例では、コンパイラはネストされたコレクションリテラルを対応する `operator fun of` 関数の呼び出しに変換します。コンパイラはこれらの呼び出しを再帰的に解決し、期待される型を使用して正しいオーバーロードを選択します。

この機能は[実験的（Experimental）](components-stability.md#stability-levels-explained)です。オプトインするには、ビルドファイルに以下のコンパイラオプションを追加してください。

<tabs group="build-system">
<tab title="Gradle" group-key="gradle">

```kotlin
kotlin {
    compilerOptions {
        freeCompilerArgs.add("-Xcollection-literals")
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
                    <arg>-Xcollection-literals</arg>
                </args>
            </configuration>
        </plugin>
    </plugins>
</build>
```

</tab>
</tabs>

詳細については、この機能の [KEEP](https://github.com/Kotlin/KEEP/blob/main/proposals/KEEP-0416-collection-literals.md) を参照してください。

### コンパイル時定数の改善 {id="improved-compile-time-constants"}
<primary-label ref="experimental-opt-in"/>

<secondary-label ref="language"/>

Kotlin 2.4.0 では[コンパイル時定数（compile-time constants）](properties.md#compile-time-constants)に実験的な改善が施され、数値型および文字列型のサポートがより一貫性のある使いやすいものになりました。これらの改善には以下のサポートが含まれます。

* 符号なし数値型の演算。
* `.lowercase()`、`.uppercase()`、`.trim()` 関数などの文字列用標準ライブラリ関数。
* [列挙定数（enum constants）](enum-classes.md#working-with-enum-constants)および [`KCallable` インターフェース](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.reflect/-k-callable/)の `.name` プロパティの評価。

どの関数がコンパイル時に評価されるかを明確にするため、Kotlin 2.4.0 では `IntrinsicConstEvaluation` アノテーションが導入されました。一部の関数はコンパイル時に評価されますが、まだこのアノテーションが付与されていません。今後のリリースで残りの関数にもアノテーションが追加される予定です。サポートされている関数の一覧については、KEEP の[付録（appendix）](https://github.com/Kotlin/KEEP/blob/main/proposals/KEEP-0444-improve-compile-time-constants.md#appendix)を参照してください。

この機能は[実験的（Experimental）](components-stability.md#stability-levels-explained)です。オプトインするには、ビルドファイルに以下のコンパイラオプションを追加してください。

<tabs group="build-system">
<tab title="Gradle" group-key="gradle">

```kotlin
kotlin {
    compilerOptions {
        freeCompilerArgs.add("-Xintrinsic-const-evaluation")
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
                    <arg>-Xintrinsic-const-evaluation</arg>
                </args>
            </configuration>
        </plugin>
    </plugins>
</build>
```

</tab>
</tabs>

詳細については、この機能の [KEEP](https://github.com/Kotlin/KEEP/blob/main/proposals/KEEP-0444-improve-compile-time-constants.md) を参照してください。

### 高階関数の未使用結果チェックの改善 {id="improved-unused-result-checks-for-higher-order-functions"}
<primary-label ref="experimental-opt-in"/>

<secondary-label ref="language"/>

Kotlin 2.4.0 では、[未使用戻り値チェッカー（unused return value checker）](unused-return-value-checker.md)を改善するため、新しい実験的コントラクト `returnsResultOf()` が導入されました。

このコントラクトにより、チェッカーは無視しても問題ない未使用結果と、ラムダの結果を返す高階関数（`let` スコープ関数など）からの意味のある未使用結果とを区別できるようになります。

> Kotlin コントラクトは[実験的機能（Experimental）](components-stability.md#stability-levels-explained)です。オプトインするには、コントラクトを持つ関数を宣言する際に `@OptIn(ExperimentalContracts::class)` アノテーションを追加してください。
>
{style="warning"}

この機能を使用するには、関数のコントラクトに `returnsResultOf()` を追加します。

```kotlin
import kotlin.contracts.ExperimentalContracts
import kotlin.contracts.contract

@OptIn(ExperimentalContracts::class)
inline fun <T, R> T.customLet(block: (T) -> R): R {
    contract {
        returnsResultOf(block)
    }
    return block(this)
}
```

以下は、null 許容値に対してカスタムの `.customLet()` 関数を使用する例です。

```kotlin
fun handleNullablePackageName(packageName: String?, builder: StringBuilder) {
    // append() 関数の戻り値は無視できるため、
    // チェッカーは警告を報告しません
    packageName?.customLet { builder.append(it) }

    // 返された文字列が使用されていないため、
    // チェッカーは警告を報告します
    packageName?.customLet { "kotlin.$it" }
}
```

未使用戻り値チェッカーは[実験的（Experimental）](components-stability.md#stability-levels-explained)であり、未使用の戻り値を報告するには有効化する必要があります。
チェッカーの有効化と設定の詳細については、[未使用戻り値チェッカー](unused-return-value-checker.md#configure-the-unused-return-value-checker)を参照してください。

#### 有効化の方法 {id=how-to-enable-unused-return-value-checker}

`returnsResultOf()` コントラクトは[実験的（Experimental）](components-stability.md#stability-levels-explained)です。これを使用すると、以前のバージョンの Kotlin コンパイラでは読み取れないプレリリースバイナリが生成される点に注意してください。オプトインするには、ビルドファイルに以下のコンパイラオプションを追加します。

<tabs group="build-system">
<tab title="Gradle" group-key="gradle">

```kotlin
// build.gradle(.kts)
kotlin {
    compilerOptions {
        freeCompilerArgs.add("-Xallow-returns-result-of")
    }
}
```

</tab> <tab title="Maven" group-key="maven">

```xml
<!-- pom.xml -->
<build>
    <plugins>
        <plugin>
            <groupId>org.jetbrains.kotlin</groupId>
            <artifactId>kotlin-maven-plugin</artifactId>
            <configuration>
                <args>
                    <arg>-Xallow-returns-result-of</arg>
                </args>
            </configuration>
        </plugin>
    </plugins>
</build>
```
</tab> 
</tabs>

### オプションパラメータのバージョンベースのオーバーロードを生成する新しい `@IntroducedAt` アノテーション {id="new-introducedat-annotation-to-generate-version-based-overloads-for-optional-parameters"}
<primary-label ref="experimental-opt-in"/>

<secondary-label ref="language"/>

Kotlin 2.4.0 では、公開 API に新しいオプションパラメータを追加する際にバイナリ互換性を維持するための `@IntroducedAt` アノテーションが導入されました。

以前は、関数にオプションパラメータを追加する際、`@JvmOverloads` を使用する必要があることが多く、これにより必要以上のオーバーロードが生成される場合がありました。あるいは、バイナリ互換性を維持するために、古いシグネチャを非表示の非推奨オーバーロードとして手動で保持する必要がありました。

`@IntroducedAt` アノテーションを使用すると、新しく追加されたオプションパラメータに、それが導入されたバージョンをアノテーションとして付与できます。コンパイラはこの情報を使用して、対応する非表示のオーバーロードを自動的に生成します。

このアノテーションは[実験的（Experimental）](components-stability.md#stability-levels-explained)です。オプトインするには、`@OptIn(ExperimentalVersionOverloading::class)` アノテーションを使用してください。

以下は例です。

```kotlin
@OptIn(ExperimentalVersionOverloading::class)
fun Button(
    label: String = "",
    color: Color = DefaultColor,
    @IntroducedAt("1.1") borderColor: Color = DefaultBorderColor,
    @IntroducedAt("1.2") borderStyle: Style = DefaultBorderStyle,
    @IntroducedAt("1.2") borderWidth: Int = 1,
    onClick: () -> Unit
) {
    // 関数本体
}
```

この例では、コンパイラは `Button()` 関数の古いバージョン用の非表示オーバーロードを生成します。

`@IntroducedAt` と `@JvmOverloads` の両方がオーバーロードを生成するため、これらを併用するとオーバーロードの衝突が発生する可能性があります。両方のアノテーションを使用した場合、コンパイラは警告を報告します。警告を抑制した場合、コンパイラは `@IntroducedAt` アノテーションから生成されたオーバーロードを優先します。

## 標準ライブラリ {id="standard-library"}

Kotlin 2.4.0 では、共通 Kotlin 標準ライブラリにおける UUID のサポートが安定化されました。また、JVM 上で符号なし整数を `BigInteger` に変換する新しい拡張関数や、ソート順チェックのサポートも追加されています。

### 共通 Kotlin 標準ライブラリにおける安定した UUID API {id="stable-uuid-api-in-the-common-kotlin-standard-library"}
<secondary-label ref="standard-library"/>

Kotlin 2.0.20 では、[UUID を生成するためのクラス](whatsnew2020.md#support-for-uuids-in-the-common-kotlin-standard-library)（Universally Unique Identifier）が導入され、Kotlin と Java の UUID 間の変換サポートが追加されました。その後のリリースで、以下のサポートが追加され、この実験的機能は段階的に改善されてきました。

* [`<` および `>` 演算子による UUID の比較](whatsnew2120.md#changes-in-uuid-parsing-formatting-and-comparability)
* [16進数とダッシュ形式およびプレーンテキスト形式からの UUID のパース](uuids.md#parse-uuids)
* [無効な UUID のパース時に `null` を返す動作](whatsnew23.md#support-for-returning-null-when-parsing-invalid-uuids)

Kotlin 2.4.0 では、[`kotlin.uuid.Uuid` API](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.uuid/-uuid/) が[安定版（Stable）](components-stability.md#stability-levels-explained)になります。唯一の例外として、[V4 および V7 UUID を生成する関数](whatsnew23.md#support-for-generating-v7-uuids-for-specific-timestamps)は引き続き[実験的（Experimental）](components-stability.md#stability-levels-explained)のままであり、オプトインが必要です。

UUID の操作方法の詳細については、[UUID](uuids.md) を参照してください。

### ソート順チェックのサポート {id="support-for-checking-sorted-order"}
<secondary-label ref="standard-library"/>

Kotlin 2.4.0 では、Iterable、配列（Array）、および Sequence のソート順をチェックするための新しい拡張関数が追加されました。

これには以下の拡張関数が含まれます。

* `.isSorted()`
* `.isSortedDescending()`
* `.isSortedWith(comparator)`
* `.isSortedBy(selector)`
* `.isSortedByDescending(selector)`

これらの拡張関数を使用することで、要素を再度ソートしたり独自のヘルパー関数を作成したりすることなく、要素が既にソートされているかどうかを確認できます。要素が指定された順序で並んでいる場合、または要素が2つ未満の場合は `true` を返し、それ以外の場合は `false` を返します。これらの関数は順序が崩れているペアを見つけると直ちに終了するため、大規模な入力に対しても効率的です。

以下は、`.isSorted()` および `.isSortedBy()` 関数を使用してソート順をチェックする例です。

```kotlin
data class User(val name: String, val age: Int)

fun main() {
    val numbers = listOf(1, 2, 3, 4)
    println(numbers.isSorted())
    // true

    val users = listOf(
        User("Alice", 24),
        User("Bob", 31),
        User("Charlie", 29),
    )
    println(users.isSortedBy(User::age))
    // false
}
```
{kotlin-runnable="true" kotlin-min-compiler-version="2.4.0-Beta2" id="kotlin-2-4-0-check-sorted-order"}

### JVM 上で符号なし整数を `BigInteger` に変換する新しい API {id="new-api-for-converting-unsigned-integers-to-biginteger-on-the-jvm"}
<secondary-label ref="standard-library"/>

Kotlin 2.4.0 では、JVM 上に `UInt.toBigInteger()` および `ULong.toBigInteger()` 拡張関数が導入されました。

以前は、`UInt` および `ULong` の値を `BigInteger` に変換するには、文字列を経由する回避策や独自の変換ロジックが必要でした。Kotlin 2.4.0 以降では、`.toBigInteger()` を使用して符号なし整数値を直接 `BigInteger` に変換できます。

以下は例です。

```kotlin
fun main() {
    //sampleStart
    val unsignedLong = Long.MAX_VALUE.toULong() + 1uL
    val unsignedInt = UInt.MAX_VALUE

    println(unsignedLong.toBigInteger())
    // 9223372036854775808

    println(unsignedInt.toBigInteger())
    // 4294967295
   //sampleEnd
}
```
{kotlin-runnable="true" kotlin-min-compiler-version="2.4.0-Beta2" id="kotlin-2-4-0-convert-unsigned-int"}

### `null` 値と存在しないキーを区別する新しいマップフォールバック関数 {id="new-map-fallback-functions-to-distinguish-null-values-and-missing-keys"}
<primary-label ref="experimental-opt-in"/>

<secondary-label ref="standard-library"/>

Kotlin 2.4.0 では、null 許容値を持つマップ向けに、既存の [`.getOrElse()`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.collections/get-or-else.html) および [`.getOrPut()`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.collections/get-or-put.html) [マップ拡張関数](map-operations.md)の新しいバリアントが追加されました。これらの関数は、キーに対する値を取得するか、フォールバックとしてデフォルト値を使用します。null 許容値を持つマップにおいて、新しいバリアントでは、格納されている `null` 値を「存在しないキー」として扱うか「存在する値」として扱うかを選択でき、その選択が関数名で明確に示されます。

新しい拡張関数には以下が含まれます。

* `.getOrElseIfNull(key, defaultValue)` および `.getOrPutIfNull(key, defaultValue)`: 既存の `.getOrElse()` や `.getOrPut()` 関数と同様に、キーが存在しないか値が `null` の場合にデフォルト値を返します。
* `.getOrElseIfMissing(key, defaultValue)` および `.getOrPutIfMissing(key, defaultValue)`: マップに指定されたキーが含まれていない場合にのみデフォルト値を返します。

これらの API は[実験的（Experimental）](components-stability.md#stability-levels-explained)であり、`@OptIn(ExperimentalStdlibApi::class)` アノテーションによるオプトインが必要です。

以下は、キーが存在しその値が `null` である場合の `.getOrPutIfNull()` と `.getOrPutIfMissing()` の違いを示す例です。

```kotlin
@OptIn(ExperimentalStdlibApi::class)
fun main() {
    val mapForNull = mutableMapOf<String, String?>("user" to null)
    val mapForMissing = mutableMapOf<String, String?>("user" to null)

    // "user" の値が null の場合、値を置き換える
    mapForNull.getOrPutIfNull("user") { "default_user" }

    println(mapForNull)
    // {user=default_user}

    // "user" がマップに存在するため、null 値を保持する
    mapForMissing.getOrPutIfMissing("user") { "default_user" }

    println(mapForMissing)
    // {user=null}
}
```
{kotlin-runnable="true" kotlin-min-compiler-version="2.4.0" id="kotlin-2-4-0-getorput-diff"}

また、null 許容値を格納するキャッシュに対して `.getOrElseIfMissing()` および `.getOrPutIfMissing()` 関数を使用することもできます。`defaultValue` が `null` を返した場合、マップはそれを格納し、同じキーに対して再度 `defaultValue` を呼び出すことはありません。

以下は例です。

```kotlin
data class Response(val body: String)

class Service {
    var queryCount = 0

    fun query(key: String): Response? {
        queryCount += 1
        return null
    }
}

//sampleStart
@OptIn(ExperimentalStdlibApi::class)
fun main() {
    val service = Service()
    val cache = mutableMapOf<String, Response?>()

    fun getCachedResponseOrQuery(key: String): Response? =
        cache.getOrPutIfMissing(key) { service.query(key) }

    // キャッシュに "user" が含まれていないため、null を格納する
    getCachedResponseOrQuery("user")

    println(cache)
    // {user=null}

    // キャッシュされた null を使用し、サービスに再度問い合わせない
    getCachedResponseOrQuery("user")

    println(service.queryCount)
    // 1
}
//sampleEnd
```
{kotlin-runnable="true" kotlin-min-compiler-version="2.4.0" id="kotlin-2-4-0-getorif-missing"}

フィードバックは [YouTrack](https://youtrack.jetbrains.com/issue/KT-67337) にお寄せください。

## Kotlin/JVM {id="kotlin-jvm"}

Kotlin 2.4.0 では、新しい Java バージョンがサポートされ、メタデータ内のアノテーションがデフォルトで有効になりました。

### Java 26 のサポート {id="support-for-java-26"}
<secondary-label ref="jvm"/>

Kotlin 2.4.0 より、コンパイラは Java 26 のバイトコードを含むクラスを生成できるようになりました。

### メタデータ内のアノテーションがデフォルトで有効に {id="annotations-in-metadata-enabled-by-default"}
<secondary-label ref="jvm"/>

Kotlin 2.2.0 の Kotlin Metadata JVM ライブラリでは、[Kotlin メタデータに格納されたアノテーションの読み取りサポートが導入されました](whatsnew22.md#support-for-reading-and-writing-annotations-in-kotlin-metadata)。このサポートにより、Kotlin コンパイラは JVM バイトコードと並行してアノテーションをメタデータに書き込み、Kotlin Metadata JVM ライブラリからアクセスできるようにします。その結果、アノテーションプロセッサやその他のツールは、リフレクションを使用したりソースコードを変更したりすることなく、メタデータレベルでこれらのアノテーションを理解および操作できます。

Kotlin 2.4.0 では、このサポートがデフォルトで有効になっています。

## Kotlin/Native {id="kotlin-native"}

Kotlin 2.4.0 より、[Swift エクスポートが Alpha 版に昇格しました](#swift-export-goes-alpha-with-improved-concurrency-support)。
また、本リリースでは [Swift パッケージのインポート](#swift-package-import)、Xcode 26.4 のサポート、メモリ消費量の改善、ガベージコレクションの向上がもたらされています。

### ガベージコレクタでの並行マーキングのデフォルト化 {id="default-concurrent-marking-in-garbage-collector"}
<secondary-label ref="native"/>

Kotlin 2.0.20 で、Kotlin チームはコンカレント・マーク＆スイープ・ガベージコレクタ（CMS GC）の[実験的サポートを導入しました](whatsnew2020.md#concurrent-marking-in-garbage-collector)。ユーザーからのフィードバックの処理とリグレッションの修正を経て、Kotlin 2.4.0 より CMS をデフォルトで有効化する準備が整いました。

以前のデフォルトであったガベージコレクタのパラレルマーク・コンカレントスイープ（PMCS）構成では、GC がヒープ内のオブジェクトをマークする間、アプリケーションスレッドを一時停止（ポーズ）させる必要がありました。対照的に、CMS ではマーキングフェーズをアプリケーションスレッドと並行して実行できます。

これにより、GC の一時停止時間が大幅に短縮され、アプリの応答性が向上します。これはレイテンシが重視されるアプリケーションのパフォーマンスにとって重要です。CMS は、[Compose Multiplatform](https://blog.jetbrains.com/kotlin/2024/10/compose-multiplatform-1-7-0-released/#performance-improvements-on-ios) で構築された UI アプリケーションのベンチマークですでにその有効性が実証されています。

問題が発生した場合は、PMCS に戻すことができます。戻すには、`gradle.properties` ファイルに以下の[バイナリオプション](native-binary-options.md)を設定してください。

```none
kotlin.native.binary.gc=pmcs
```

Kotlin/Native のガベージコレクタの詳細については、[ドキュメント](native-memory-manager.md#garbage-collector)を参照してください。

### 脱仮想化（devirtualization）解析中のメモリ消費量の削減 {id="reduced-memory-consumption-during-devirtualization-analysis"}
<secondary-label ref="native"/>

従来、脱仮想化解析は Kotlin/Native コンパイラにおいて最もメモリを消費するフェーズの1つでした。具体的には、特に大規模なプロジェクトにおいて、リンク解放（link release）タスクが過剰なメモリを消費していました。

Kotlin 2.4.0 では、リンク解放タスク中のピークメモリ消費量を削減する改善が導入されました。

ある EAP ユーザーからのベンチマークによると、改善された脱仮想化解析によってリンク解放タスクのメモリ消費量が半減し、少なくとも 13 GB 削減されました。

### Xcode 26.4 のサポート {id="support-for-xcode-26-4"}
<secondary-label ref="native"/>

Kotlin 2.4.0 より、Kotlin/Native コンパイラは Xcode の最新安定バージョンの1つである Xcode 26.4 をサポートします。

Xcode をアップデートして最新の API にアクセスし、Apple オペレーティングシステム向けの Kotlin プロジェクトの作業を継続できるようになりました。

### LLVM のバージョン 21 へのアップデート {id="llvm-update-to-version-21"}
<secondary-label ref="native"/>

Kotlin 2.4.0 では、LLVM をバージョン 19 から 21 にアップデートしました。新しいバージョンにはパフォーマンスの向上が含まれており、Kotlin/Native コンパイラを最新の状態に維持するのに役立ちます。

このアップデートがコードに影響を与えることはないはずですが、問題が発生した場合は [イシュートラッカー](http://kotl.in/issue) に報告してください。

### Apple ターゲットサポートの変更 {id="changes-to-apple-target-support"}
<secondary-label ref="native"/>

Kotlin 2.4.0 では、Apple ターゲットのデフォルトの最小サポートバージョンが引き上げられました。

* iOS および tvOS: 14.0 から 15.0 へ
* macOS: 11.0 から 12.0 へ
* watchOS: 7.0 から 8.0 へ

プロジェクトでデフォルトよりも低いバージョンをサポートする必要がある場合は、ビルドファイルで `freeCompilerArgs` オプションを使用してください。

```kotlin
kotlin {
    targets.withType<org.jetbrains.kotlin.gradle.plugin.mpp.KotlinNativeTarget>().configureEach {
        binaries.configureEach {
            freeCompilerArgs += "-Xoverride-konan-properties=minVersion.ios=14.0"
            freeCompilerArgs += "-Xoverride-konan-properties=minVersion.macos=11.0"
            freeCompilerArgs += "-Xoverride-konan-properties=minVersion.tvos=14.0"
            freeCompilerArgs += "-Xoverride-konan-properties=minVersion.watchos=7.0"
        }
    }
}
```

### 並行性サポートが向上した Swift エクスポートの Alpha 版公開 {id="swift-export-goes-alpha-with-improved-concurrency-support"}
<primary-label ref="alpha"/>

<secondary-label ref="native"/>

Kotlin 2.4.0 より、Swift エクスポートによる Swift との相互運用性が正式に Alpha になりました！
このリリースでは並行性（concurrency）サポートが大幅に改善され、Swift エクスポートにネイティブかつ直接的な構造化並行性が追加されたほか、`kotlinx.coroutines` の Flow を Swift にエクスポートする機能が加わりました。

#### 構造化並行性のサポート {id="support-for-structured-concurrency"}
Swift から中断する（suspending）Kotlin コードをシームレスに呼び出せるようになりました。Kotlin の [`suspend` 関数](composing-suspending-functions.md)および中断関数型は、Swift のイディオマティックな `async` の対応物としてエクスポートされます。

```kotlin
// Kotlin
suspend fun hello(): String {
    delay(1000)
    return "Hello Swift! This is Kotlin."
}
```

```swift
// Swift
let msg = try await hello()
```
#### Swift への Flow 型のエクスポート {id="export-of-flow-types-to-swift"}

このアップデートにより、`kotlinx.coroutines` の Flow を Swift にエクスポートするサポートも追加されました。`kotlinx.coroutines` の Flow は、並行して送出（emit）および消費できるデータの非同期ストリームを表します。これらは、データベースの更新の監視、ネットワークリクエスト、UI イベントなど、リアクティブプログラミングのパターンによく使用されます。

以前は、[`kotlinx.coroutines.flow`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines.flow/-flow/) の `Flow` インターフェースを Swift に公開する唯一の方法はサードパーティのソリューションを経由することでした。今後は、追加設定なしで、Swift のイディオマティックな対応物である [`AsyncSequence`](https://developer.apple.com/documentation/Swift/AsyncSequence) に Flow をエクスポートできます。

この機能はデフォルトで有効になっています。型情報を保持したまま、`Flow` 型を持つ任意のパブリック API を Swift にエクスポートできます。
例:

```kotlin
// Kotlin
// Flow をエクスポートする際、String 型が保持されます
fun flowOfStrings(): Flow<String> = flowOf("hello", "any", "world")
```

```Swift
// Swift
var actual: [String] = []

// Kotlin から String 型が正しく推論されます
for try await element in flowOfStrings().asAsyncSequence() {
    actual.append(element)
}
```

Swift エクスポートの詳細については、[ドキュメント](native-swift-export.md)を参照してください。

### Swift パッケージのインポート {id="swift-package-import"}
<primary-label ref="experimental-general"/>

<secondary-label ref="native"/>

Kotlin Multiplatform プロジェクトでは、Gradle 設定内で iOS アプリの依存関係として [Swift パッケージ](https://docs.swift.org/swiftpm/documentation/packagemanagerdocs/)を宣言できるようになりました。

```kotlin
// build.gradle.kts
kotlin {
    swiftPMDependencies {
        swiftPackage(
            url = url("https://github.com/firebase/firebase-ios-sdk.git"),
            version = from("12.11.0"),
            products = listOf(
                product("FirebaseAI"),
                product("FirebaseAnalytics"),
                // ...
            )
        )
    }
}
```
{validate="false"}

動作するサンプルや詳細情報については、[SwiftPM のインポート](https://kotlinlang.org/docs/multiplatform/multiplatform-spm-import.html)を参照してください。

プロジェクトが CocoaPods の依存関係に依存している場合、現在の設定を Swift パッケージを使用するように移行できます。KMP ツールはこのユースケースを考慮しており、プロジェクトの自動再構成を支援します。詳細については、[CocoaPods 移行ガイド](https://kotlinlang.org/docs/multiplatform/multiplatform-cocoapods-spm-migration.html)を参照してください。

## Kotlin/Wasm {id="kotlin-wasm"}

Kotlin 2.4.0 では、Kotlin/Wasm のインクリメンタルコンパイルがデフォルトで有効になり、WebAssembly Component Model のサポートが導入されました。

### インクリメンタルコンパイルのデフォルト有効化 {id="incremental-compilation-enabled-by-default"}
<secondary-label ref="wasm"/>

Kotlin/Wasm では、Kotlin 2.1.0 でインクリメンタルコンパイルが導入されました。Kotlin 2.4.0 より、これは[安定版（Stable）](components-stability.md#stability-levels-explained)となり、デフォルトで有効になっています。
この機能により、コンパイラは最近の変更の影響を受けたファイルのみをリビルドするため、ビルド時間が大幅に短縮されます。

インクリメンタルコンパイルを無効にするには、プロジェクトの `local.properties` または `gradle.properties` ファイルに次の行を追加してください。

```none
# gradle.properties
kotlin.incremental.wasm=false
```

問題が発生した場合は、[YouTrack](https://kotl.in/issue) で報告してください。

### Chrome DevTools における内部変数の表示改善 {id="improved-display-of-internal-variables-in-chrome-devtools"}
<secondary-label ref="wasm"/>

Kotlin 2.4.0 では、一時変数、合成変数、内部変数をユーザー定義変数と区別しやすくすることで、Chrome DevTools での Kotlin/Wasm のデバッグ体験が向上しました。

Kotlin コンパイラや Compose などのコンパイラプラグインは、これらの変数を生成することがあります。これらにはデフォルトで `~` プレフィックスが付くようになり、グループ化されて、Chrome DevTools が名前順にソートする変数リストの末尾に移動されるようになりました。

### WebAssembly Component Model のサポート {id="support-for-the-webassembly-component-model"}
<primary-label ref="experimental-general"/>

<secondary-label ref="wasm"/>

Kotlin/Wasm は Kotlin 2.4.0 でさらに一歩進み、[WebAssembly Component Model](https://component-model.bytecodealliance.org/) の実験的サポートを導入しました。
この提案は、標準化されたインターフェースと型を通じて Wasm モジュールからコンポーネントを構築する方法を定義しています。このアプローチにより、Wasm は低レベルのバイナリ命令フォーマットから、再利用可能で言語に依存しないコンポーネントを構成するためのシステムへと進化できます。
これにより、Kotlin/Wasm はブラウザの枠を超えて活用できるようになります。たとえば、Kotlin と WebAssembly は、FaaS（Function-as-a-Service）やサーバーレスアプリケーションに最適です。

この機能を試すには、[`wasi:http` で構築されたシンプルなサーバー](https://github.com/Kotlin/sample-wasi-http-kotlin/)をご確認ください。

<img src="kotlin-wasm-wasi-http.gif" alt="WebAssembly Component Model を使用した Kotlin/Wasm" width="600"/>

フィードバックは [YouTrack](https://youtrack.jetbrains.com/issue/KT-64569/Kotlin-Wasm-Support-Component-Model) に共有してください。

## Kotlin/JS {id="kotlin-js"}

Kotlin 2.4.0 では、値クラス（value class）、インターフェース、型変位（type variance）のエクスポートサポートや、JS コードインライン化時の ES2015 機能など、JavaScript/TypeScript へのエクスポートがさらに向上しています。

### JavaScript/TypeScript への値クラスのエクスポートサポート {id="support-for-value-class-export-to-javascript-typescript"}
<secondary-label ref="js"/>

従来、JavaScript/TypeScript にエクスポートできるのは通常の Kotlin クラスのみでした。
Kotlin 2.4.0 ではその制限が解除されました。Kotlin の[インライン値クラス（inline value classes）](inline-classes.md)を通常の TypeScript クラスとしてエクスポートできるようになりました。

値クラスをエクスポートするには、Kotlin 側で `@JsExport` アノテーションを付与します。

```Kotlin
// Kotlin
@JsExport
@JvmInline
value class Email(val address: String) {
    init { require(address.contains("@")) { "Invalid email" } }
}

@JsExport
class AuthService {
    suspend fun login(email: Email): String = ...
}
```

TypeScript 側からは、通常のクラスのように見えます。

```TypeScript
// TypeScript
import { AuthService, Email } from "..."
const auth = new AuthService();

console.log(await auth.login(new Email("jane@example.com"))); 
// "Welcome, jane@example.com!"
console.log(await auth.login(new Email("not-an-email"))); 
// "Invalid email"
```

詳細については、[`@JsExport` アノテーション](js-to-kotlin-interop.md#jsexport-annotation)を参照してください。

### JS コードインライン化時の ES2015 機能のサポート {id="support-for-es2015-features-when-inlining-js-code"}
<secondary-label ref="js"/>

Kotlin 2.4.0 より、JavaScript コードのインライン化において [ES2015 機能](js-project-setup.md#set-an-ecmascript-target)が完全にサポートされるようになりました。

これはサードパーティライブラリとの相互運用だけでなく、アプリケーションコードの自動生成を直接制御するためにも役立ちます。

以下を含むモダンな JS 機能を [`js()`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.js/js.html) 呼び出しの内部で使用できるようになりました。

* `const` および `let` 変数宣言
* ES クラス
* ジェネレータ
* ラムダ（[アロー関数](whatsnew21.md#support-for-generating-es2015-arrow-functions)）
* スプレッドおよびレスト演算子
* テンプレート文字列

`js()` 関数のパラメータはコンパイル時に解析され、JavaScript コードに「そのまま」変換されるため、文字列定数である必要があることに注意してください。
たとえば、スプレッド演算子をインライン化するには次のように記述します。

```kotlin
fun spreadExample(): dynamic = js("""
    const add = (a, b, c) => a + b + c;

    const nums = [1, 2, 3];
    const sum = add(...nums);

    const a = [1, 2, 3];
    const b = [...a, 4, 5, 6];

    return { sum, b: b };
""")
```

JavaScript コードのインライン化の詳細については、[ドキュメント](js-interop.md#inline-javascript)を参照してください。

### TypeScript へのエクスポート時における型の変位（variance）の保持 {id="preserve-type-variance-when-exporting-to-typescript"}
<secondary-label ref="js"/>

以前は、型を TypeScript にエクスポートする際、ジェネリクス位置における Kotlin の[変位（variance）](generics.md#variance)情報が失われていました。

Kotlin 2.4.0 では、エクスポート時に変位アノテーションが保存され、TypeScript の[変位アノテーション（variance annotations）](https://www.typescriptlang.org/docs/handbook/2/generics.html#variance-annotations)にマッピングされるようになりました。

Kotlin コード内で、ジェネリック型パラメータの変位を定義します。

```Kotlin
// Kotlin
// 'out' は共変（covariance）を示す（インターフェースは T を生成するのみ）
interface Producer<out T> {
    fun produce(): T
}

// 'in' は反変（contravariance）を示す（インターフェースは T を消費するのみ）
interface Consumer<in T> {
    fun consume(item: T)
}
```

Kotlin 2.4.0 では、生成される TypeScript 出力で `in` および `out` キーワードが保持されます。

```TypeScript
// 生成された .d.ts
export interface Producer<out T> {
    produce(): T;
}

export interface Consumer<in T> {
    consume(item: T): void;
}
```

### JavaScript/TypeScript へのインターフェースエクスポートの改善 {id="improved-interface-export-to-javascript-typescript"}
<secondary-label ref="js"/>

Kotlin 2.4.0 では、Kotlin インターフェースの JavaScript/TypeScript へのエクスポートがより便利になりました。

新しい `@JsNoRuntime` アノテーションは、以前 Kotlin インターフェースの実装に必要とされていたメタデータを削除し、外部インターフェース（external interface）がデフォルトですでに振る舞っているのと同様に、通常の TypeScript インターフェースへの直接マッピングを可能にします。

たとえば Kotlin Multiplatform プロジェクトにおいて Kotlin インターフェースをエクスポートするには、共通コードで `@JsNoRuntime` を付与します。

```kotlin
// commonMain
import kotlin.js.JsNoRuntime

@JsNoRuntime
expect interface DataProcessor {
    fun process(data: String): Int 
}
```

次に、JS 固有のソースコードで実際の ilmplementation（実体）を提供します。

```kotlin
// jsMain
@JsNoRuntime
actual interface DataProcessor {
    actual fun process(data: String)
} 
```

Kotlin インターフェースの実装に必要なメタデータが削除されているため、インターフェースは通常の TypeScript インターフェースにマッピングされます。

```TypeScript
// 生成された .d.ts
export interface DataProcessor {
    process(data: string): void;
}
```

TypeScript が Kotlin インターフェースを通常の TypeScript インターフェースとして扱えるようにするため、`@JsNoRuntime` アノテーションは標準的なインターフェースにのみ許可されています。そのため、以下の操作は禁止されています。

* `is` および `as` 型チェック。
* [`::class` 構文](js-reflection.md)によるクラス参照。
* 具体化された型引数（reified type argument）としてのインターフェースの受け渡し。

> 外部インターフェース（external interface）に `@JsNoRuntime` を付与するとコンパイラ警告が発生するため、避けてください。
>
{type="note"}

### インターフェースエクスポートに関する制限の緩和 {id="lifting-restrictions-on-exporting-interfaces"}
<primary-label ref="experimental-general"/>

<secondary-label ref="js"/>

Kotlin 2.4.0 では、`@JsExport` の安定化に向けてさらなる一歩を踏み出し、Kotlin インターフェースのエクスポート方法が改善されました。

ネストされたクラスや名前付きコンパニオンオブジェクトを持つ Kotlin インターフェースをエクスポートできるようになりました。

```kotlin
@JsExport
interface Identity {
    class Metadata(val tag: String)

    companion object Registry {
        val defaultTag = "GUEST"
    }
}
```

詳細については、[`@JsExport` アノテーション](js-to-kotlin-interop.md#jsexport-annotation)を参照してください。

## Gradle {id="gradle"}

Kotlin 2.4.0 は、Gradle 7.6.3 から 9.5.0 までと完全に互換性があります。最新の Gradle リリースまでのバージョンも使用できます。ただし、その場合は非推奨警告が発生する可能性があり、一部の新しい Gradle 機能が動作しない場合があることに注意してください。
また、Kotlin 2.4.0 では、プラットフォーム間での一貫したデフォルトモジュール名や、Kotlin/JVM 用に Problems API に書き込まれるコンパイラメッセージなどの改善も行われています。

### サポートされる最小 AGP バージョンが 8.5.2 に引き上げ {id="minimum-supported-agp-version-bumped-to-8-5-2"}
<secondary-label ref="gradle"/>

Kotlin 2.4.0 より、サポートされる最小の Android Gradle プラグインバージョンは 8.5.2 になりました。

### プラットフォーム間で一貫したモジュール名 {id="consistent-module-names-across-platforms"}
<secondary-label ref="gradle"/>

Kotlin 2.4.0 より前は、デフォルトのモジュール名がプラットフォーム間で異なっていました。この不整合により、名前の衝突や解決の問題が発生する可能性がありました。Kotlin 2.4.0 では、すべてのプラットフォームでデフォルト名が `{group}:{project_name}` に標準化されました。

JVM モジュール名を以前のバージョンに戻す必要がある場合は、Kotlin/JVM プロジェクトの `build.gradle.kts` ファイルに以下を追加してください。

```kotlin
kotlin {
    compilerOptions.moduleName(project.name)
}
```

マルチプラットフォームプロジェクトの場合:

```kotlin
kotlin {
    jvm {
        compilerOptions.moduleName(project.name)
    }
}
```

### Kotlin/JVM 向けに Problems API にコンパイラメッセージを書き込み {id="compiler-messages-written-to-problems-api-for-kotlin-jvm"}
<secondary-label ref="gradle"/>

Kotlin 2.2.0 では、Gradle の CLI と IntelliJ IDEA の両方で一貫したエクスペリエンスを提供するため、Kotlin Gradle プラグイン（KGP）が [Gradle の Problems API](https://docs.gradle.org/current/userguide/reporting_problems.html) への診断情報のレポートを開始しました。

Kotlin 2.4.0 では、プラグインは Kotlin/JVM 向けのコンパイラメッセージも Problems API に書き込むようになり、この API がすべてのログとメッセージの単一の情報源となることに近づきました。

## Maven {id="maven"}

Kotlin 2.4.0 では、Maven Toolchains のサポートと Java および JVM ターゲットバージョンの自動調整により、プロジェクトの設定がさらに容易になりました。

### Java と JVM ターゲットバージョンの自動調整 {id="automatic-alignment-between-java-and-jvm-target-versions"}
<secondary-label ref="maven"/>

プロジェクト設定を簡素化し、互換性の問題を防止するため、Kotlin Maven プラグインは JVM ターゲットバージョンをプロジェクトで設定されている Java コンパイラバージョンと自動的に揃えるようになりました。

これにより、Kotlin と Maven のコンパイラが確実に同じバイトコードバージョンをターゲットにするようになり、Kotlin が生成したバイトコードがプロジェクトの他の部分や想定しているデプロイ環境と互換性を持たなくなる問題が回避されます。

`<extensions>` オプションを有効にすると、`kotlin.compiler.jvmTarget` や `kotlin.compiler.jdkRelease` オプションを設定する必要はありません。どちらも定義されていない場合、Kotlin Maven プラグインは以下の順序で JVM ターゲットバージョンを自動的に解決します。

1. プロジェクトプロパティとして、または `maven-compiler-plugin` 設定内で定義されている `maven.compiler.release` バージョン。

   この場合、Kotlin コンパイラには `jvmTarget` と `jdkRelease` の両方のコンパイラオプションが設定され、API は特定の JDK バージョンに制限されます。

2. Maven の release バージョンが設定されていない場合は、`maven.compiler.target` バージョン。コンパイラターゲットは、プロジェクトプロパティとして、または `maven-compiler-plugin` 設定内で定義できます。

   この場合、Kotlin の `jvmTarget` のみが設定され、API は特定の JDK バージョンに制限されません。

これにより Kotlin プロジェクトの設定が大幅に簡素化され、`pom.xml` ファイルは次のようになります。

```xml
<properties>
    <maven.compiler.release>17</maven.compiler.release>
    <kotlin.version>%kotlinVersion%</kotlin.version>
</properties>

<build>
    <plugins>
        <plugin>
            <groupId>org.jetbrains.kotlin</groupId>
            <artifactId>kotlin-maven-plugin</artifactId>
            <version>${kotlin.version}</version>
            <extensions>true</extensions>
        </plugin>
    </plugins>
</build>
```

ビルド中、プラグインは次のようなメッセージを出力します。

```none
[INFO] Using jvmTarget=17 (derived from maven.compiler.release=17)
```

> `<extensions>` オプションは、プロジェクトレベルのプロパティとグローバルな `maven-compiler-plugin` 設定のみをチェックします。
> プラグインの `<executions>` セクションで定義された設定はチェックしません。
>
{style="note"}

プロジェクトの自動設定の詳細については、[ドキュメント](maven-configure-project.md#jvm-target-version)を参照してください。

### Maven Toolchains のサポート {id="support-for-maven-toolchains"}
<secondary-label ref="maven"/>

Kotlin 2.4.0 では、Kotlin Maven プラグインに [Maven Toolchains](https://maven.apache.org/guides/mini/guide-using-toolchains.html) のサポートが導入されました。

この機能は、ビルド内の JDK バージョンを管理するのに役立ちます。Maven Toolchains を使用すると、Maven を実行している JVM バージョン（`JAVA_HOME` で設定）とは無関係に、Kotlin のコンパイルに使用する JDK バージョンを指定できます。ビルド内で `maven-toolchains-plugin` が設定されている場合、Kotlin Maven プラグインは、Maven コンパイラプラグインや他の Maven プラグインと同様に、選択された JDK ツールチェーンを自動的に取得します。これにより、単一のツールチェーンを設定して、Kotlin コンパイルを含むビルド内のすべてのプラグインで使用される JDK を制御できます。

```xml
<plugin>
    <groupId>org.apache.maven.plugins</groupId>
    <artifactId>maven-toolchains-plugin</artifactId>
    <version>3.2.0</version>
    <executions>
        <execution>
            <goals>
                <goal>toolchain</goal>
            </goals>
        </execution>
    </executions>
    <configuration>
        <toolchains>
            <jdk>
                <version>21</version>
            </jdk>
        </toolchains>
    </configuration>
</plugin>
```
JDK バージョンを設定するさまざまな方法の優先順位に注意してください。

1. `kotlin-maven-plugin` 設定内の `jdkHome`。明示的に設定された `jdkHome` オプションは、常にツールチェーンのバージョンよりも優先されます。
2. `maven-toolchains-plugin` の JDK バージョン。Maven Toolchains を介して設定された JDK バージョンは、`JAVA_HOME` パスで設定された JDK バージョンをオーバーライドします。
3. `JAVA_HOME` パス。

プラグイン固有の `<jdkToolchain>` オプションを使用して、`kotlin-maven-plugin` のツールチェーンに直接 JDK バージョンを設定することもできます。
`maven-toolchains-plugin` を使用する場合と比べて、このパラメータは Kotlin のコンパイルにのみ影響し、ビルド内の他のプラグインには影響しません。

> 現在、`maven-toolchains-plugin` で特定の JDK バージョンを使用するように設定しても、`kotlin-maven-plugin` の `kapt` および `test-kapt` ゴールには影響しません。これを回避するには、`JAVA_HOME` パスに必要なバージョンを設定してください。詳細については、[KT-79897](https://youtrack.jetbrains.com/issue/KT-79897) を参照してください。
>
{style="note"}

Kotlin Maven プロジェクトの設定の詳細については、[ドキュメント](maven-configure-project.md)を参照してください。

## ビルドツール API {id="build-tools-api"}
<secondary-label ref="bta"/>

Kotlin 2.4.0 では、ビルドツール API（BTA）に多くの改善がもたらされました。BTA の改善点:

* ほとんどの JVM および共通コンパイラオプションに対して、新しい型安全な抽象化が導入されました。クライアントの代わりに BTA がそれらのフォーマットを処理するようになり、エラーのリスクが軽減され、追加のアシストレイヤーが提供されます。この変更は実行時（runtime）の後方互換性はありますが、ソースの互換性が損なわれる可能性があります。
* 異なる Kotlin バージョンの設定やコンパイラオプションの変更など、インクリメンタルコンパイルにおける非ソースコードの変更を追跡できるようになりました。ビルドシステムは、`BaseIncrementalCompilationConfiguration.TRACK_CONFIGURATION_INPUTS` オプションを介してこの動作を制御できます。
* `AbiValidationToolchain` を介して[バイナリ互換性検証](gradle-binary-compatibility-validation.md)をサポートし、他のビルドシステムがこの機能を簡単に追加できるようにしました。
* ビルドシステムが [`CompilerMessageRenderer`](https://github.com/JetBrains/kotlin/blob/2.4.0/compiler/build-tools/kotlin-build-tools-api/src/main/kotlin/org/jetbrains/kotlin/buildtools/api/CompilerMessageRenderer.kt) インターフェースおよび [`JvmCompilationOperation` ビルダー](https://github.com/JetBrains/kotlin/blob/2.4.0/compiler/build-tools/kotlin-build-tools-api/src/main/kotlin/org/jetbrains/kotlin/buildtools/api/jvm/operations/JvmCompilationOperation.kt#L59)を介してコンパイラメッセージの表示方法をカスタマイズできる新機能が導入されました。
* [Kotlin デーモン](kotlin-daemon.md)のロギングを設定するための新しいオプションが導入されました。
  * `LOGS_PATH` — デーモンのログファイル用ディレクトリ。
  * `LOGS_FILE_SIZE_LIMIT` — ログファイルの最大サイズ（バイト単位）。
  * `LOGS_FILE_COUNT_LIMIT` — 保持されるログファイルの最大数。

  デフォルトでは、制限値は Kotlin コンパイラバージョン固有の値に設定されています。制限を設けない場合、ビルドツールはオプションを `null` に設定する必要があります。

  ビルドシステムは、[実行ポリシー（execution policy）](https://github.com/JetBrains/kotlin/blob/2.4.0/compiler/build-tools/kotlin-build-tools-api/src/main/kotlin/org/jetbrains/kotlin/buildtools/api/ExecutionPolicy.kt)を設定する際にこのオプションを設定できます。

  ```kotlin
  val executionPolicy = kotlinToolchains.daemonExecutionPolicy {
      set(ExecutionPolicy.WithDaemon.LOGS_PATH, Paths("/var/log/kotlin-daemon"))
      set(ExecutionPolicy.WithDaemon.LOGS_FILE_SIZE_LIMIT, 10_485_760L)
      set(ExecutionPolicy.WithDaemon.LOGS_FILE_COUNT_LIMIT, 10)
  }
  ```

## Kotlin コンパイラ {id="kotlin-compiler"}

Kotlin 2.4.0 では、`.klib` コンパイル中に同じモジュール内で宣言されたインライン関数の動作の一貫性が向上しました。

### klib コンパイル時におけるモジュール内関数インライン化の一貫性 {id="consistent-intra-module-function-inlining-during-klib-compilation"}
<secondary-label ref="compiler"/>

以前は、[関数のインライン化（function inlining）](inline-functions.md)の動作が Kotlin のプラットフォームごとに異なっていました。JetBrains チームは、同じ互換性保証を確保するために、サポートされているすべてのプラットフォーム間でこれを統合する作業を進めています。

Kotlin/JVM では、関数のインライン化はコンパイル時に行われます。そのため、Kotlin ソースが Kotlin/JVM コンパイラでコンパイルされると、インライン関数の本体が呼び出し側にインライン展開され、コンパイル中にその動作が固定されるため、生成されるバイトコードにはインライン関数の呼び出しが存在しません。

対照的に、Kotlin/Native、Kotlin/JS、および Kotlin/Wasm では、ソースから klib へのコンパイル中には関数のインライン化が行われず、バイナリ生成中にのみ行われていました。その結果、インライン関数の動作は `.klib` コンパイル中に固定されず、`.klib` ライブラリは Kotlin/JVM と同等のインライン関数の互換性保証を提供していませんでした。

Kotlin 2.4.0 では、`.klib` アーティファクトの生成時にモジュール内（intra-module）インライン化を有効にすることで、インライン関数の動作を統一する第一歩を踏み出しました。

```kotlin
// 既存の logging.klib ライブラリ
inline fun logDebug(message: String) {
    println("[DEBUG] $message")
}
```

```kotlin
// 現在コンパイル中の App モジュール
inline fun greetUser(name: String) {
    println("Hello, $name!")
}

fun main() {
    logDebug("App started") // インライン化されない: 別のモジュールで宣言されている
    greetUser("Alice")      // インライン化される: 同じモジュール内で宣言されている
}
```

`.klib` にコンパイルされた場合、コードは次のようになります。

```kotlin
// 疑似コード
fun main() {
    logDebug("App started")  // インライン化されない（別のモジュールで宣言）
    val tmp0 = "Alice"
    println("Hello, $tmp0!") // greetUser() からインライン化される
}
```

これは、`.klib` コンパイル中には同じモジュール内で宣言されたインライン関数のみがインライン化されることを意味します。この場合、他の関数はプラットフォーム固有のバイナリ生成時にインライン化されます。

#### 有効化の方法 {id=how-to-enable-intra-module-inlining}

2.4.0 より、Kotlin/Native、Kotlin/JS、および Kotlin/Wasm では、モジュール内インライン化がデフォルトで有効になっています。

この機能で予期しない問題が発生した場合は、コマンドラインで以下のコンパイラオプションを使用して無効にできます。

```bash
-Xklib-ir-inliner=disabled
```

次のステップは、プロジェクト内のすべてのインライン関数が一貫してインライン化されるようにするクロスモジュール（cross-module）インライン化の有効化です。この変更は将来の Kotlin リリースで予定されていますが、コマンドラインで以下のコンパイラオプションを使用することで既に試すことができます。

```bash
-Xklib-ir-inliner=full
```

フィードバックや問題の報告は、ぜひ [YouTrack](https://kotl.in/issue) にお寄せください。

### 各 Kotlin コンパイラ間での一貫したパーシャルライブラリリンケージ {id="consistent-partial-library-linkage-across-kotlin-compilers"}
<secondary-label ref="compiler"/>

Kotlin 1.9.0 では、Kotlin/Native および Kotlin/JS コンパイラの両方でパーシャルライブラリリンケージ（partial library linkage: 部分的リンケージ）がデフォルトで有効になり、Kotlin 2.0.0 では Kotlin/Wasm もそれに続きました。この機能により、コンパイラは Kotlin ライブラリ内のリンケージの問題を Kotlin/JVM と同様に一貫して処理するようになります。

それ以降、否定的なフィードバックは寄せられておらず、ユーザーがプロジェクトでパーシャルリンケージを無効にしている例も見受けられませんでした。そのため、Kotlin 2.4.0 以降ではパーシャルリンケージは常に有効となり、`-Xpartial-linkage` コンパイラオプションは非推奨となりました。

すべての Kotlin コンパイラのデフォルトのログレベルは `SILENT` です。コンパイル中にリンケージの問題は報告されません。プロジェクトでこの動作を変更するには、ビルドファイルで `-Xpartial-linkage-loglevel` コンパイラオプションを設定してください。

```kotlin
// build.gradle.kts
kotlin {
    macosX64("native") {
        binaries.executable()
        
        compilations.configureEach {
            compilerOptions.configure {
                // リンケージの問題を "info" ログレベルで報告する場合:
                freeCompilerArgs.add("-Xpartial-linkage-loglevel=INFO")

                // 問題をエラーとして報告する場合:
                freeCompilerArgs.add("-Xpartial-linkage-loglevel=ERROR")
            }
        }
    }
}
```
{validate="false"}

* `INFO`: リンケージの問題を "info" ログレベルで報告します。
* `WARNING`: コンパイル時に警告を報告し、コンパイルログに記録します。
* `ERROR`: リンケージに問題がある場合にコンパイルを失敗させ、コンパイルログにエラーを報告します。リンケージの問題をより詳細に調査するには、このオプションを使用してください。

この機能で問題が発生した場合は、[イシュートラッカー](https://kotl.in/issue) に報告してください。

## Kotlin コンパイラプラグイン {id="kotlin-compiler-plugins"}

Kotlin 2.4.0 では、Kotlin のコンパイラプラグインにも注目すべきアップデートが行われました。kapt プラグインはコンパイルクラスパスから不要なアノテーションプロセッサを除外できるようになり、Power-assert プラグインは新しいランタイムライブラリによって設定が簡素化されました。

### kapt: コンパイルクラスパスからのアノテーションプロセッサの除外 {id="kapt-exclude-annotation-processors-from-compile-classpath"}

Kotlin 2.4.0 では、Kotlin Gradle プラグインと同様に、アノテーションプロセッサの検出用の `includeCompileClasspath` 設定オプションのサポートが追加されました。この新しいオプションを使用すると、コンパイルクラスパスから不要なアノテーションプロセッサを除外できます。

ビルドファイルでこれを設定するには、kapt プラグインの `<execution>` セクションで `includeCompileClasspath` オプションを `false` に設定します。

```xml
<execution>
    <id>kapt</id>
        <goals><goal>kapt</goal></goals>
        <configuration>
            <!-- 新しいオプションを追加 -->
            <includeCompileClasspath>false</includeCompileClasspath> 
            <sourceDirs>...</sourceDirs>
            <annotationProcessorPaths>...</annotationProcessorPaths>
        </configuration>
</execution>
```

あるいは、`<properties>` セクションの `kapt.include.compile.classpath` を使用して同様の操作を行うこともできます。

```xml
<properties>
    <kapt.include.compile.classpath>false</kapt.include.compile.classpath>
</properties>
```

オプションを `false` に設定すると、kapt 設定の `<annotationProcessorPaths>` セクションに含まれていないアノテーションプロセッサは kapt の処理から除外されます。

`includeCompileClasspath` が設定されておらず、`<annotationProcessorPaths>` セクションで明示的に定義されていないアノテーションプロセッサがコンパイルクラスパス上で検出された場合、以下の非推奨警告が表示されます。

```text
[WARNING] Annotation processors discovery from compile classpath is deprecated. Set 'kapt.include.compile.classpath=false' to disable discovery.
```

kapt の設定の詳細については、[ドキュメント](kapt.md)を参照してください。

### Power-assert: 新しいランタイムライブラリ {id="power-assert-new-runtime-library"}

Kotlin 2.4.0 では、新しいランタイムライブラリにより、Power-assert 対応関数の検出が容易になり、設定がシンプルになりました。

以前は、Power-assert を導入するには複雑なビルド設定と関数パラメータの規約が必要でした。本リリース以降、Power-assert 対応関数は新しいランタイムライブラリを使用してコンパイラプラグインの変換機能と直接統合できるようになりました。

これにより、プラグインのユーザーとライブラリ作成者の双方に大きなメリットがもたらされます。

* 新しい `CallExplanation` データ構造により、呼び出し側に関する詳細な情報が提供されます。これにより、アサーション失敗時におけるより動的な図のレンダリングや、外部ツールとのより良い統合が可能になります。
* 新しい `@PowerAssert` アノテーションにより、アサーション関数がコンパイラプラグインによって即座に検出可能になります。これにより、ライブラリに Power-assert の標準サポートをすぐに追加できるようになります。

> 新機能を試すためのプレイグラウンドとして、[サンプルコレクション](https://github.com/bnorm/power-assert-examples#power-assert-examples)をご活用ください。
>
{style="tip"}

詳細については、[ドキュメント](power-assert.md#use-the-power-assert-plugin)を参照してください。

## Compose コンパイラ {id="compose-compiler"}

Kotlin 2.4.0 では、Compose コンパイラによるインクリメンタルコンパイルの一貫性が向上し、いくつかの機能フラグの非推奨サイクルが進められました。

### internal 宣言に対する一貫したインクリメンタルコンパイル {id="consistent-incremental-compilation-for-internal-declarations"}
<secondary-label ref="compose-compiler"/>

Kotlin 2.4.0 より、Compose コンパイラはより一貫したインクリメンタルコンパイルを提供するようになりました。異なるファイル間での internal 型の安定性が実行時（runtime）に推論されるようになりました。これにより、クラスの使用箇所が再コンパイルされない場合でも、推論された安定性の値を Compose が更新できるようになります。

副作用として、`@Composable` 関数が別のファイルの `internal` クラスをパラメータとして使用している場合、アーティファクトのサイズが増加することがあります。これは、実行時に安定性を決定する必要があるため、コンパイラが安定（stable）と不安定（unstable）の両方のケースの実行パスをエンコードすることによって引き起こされます。フルアプリアイティマイゼーションを実行するミニファイア（R8 など）は、不要な実行パスを推論して排除できるため、このランタイム安定性のオーバーヘッドは解消されます。

このアップデートによって最終的な安定性の値が変わることはないため、`@Composable` 関数の動作に変更はありません。

### 機能フラグの非推奨化 {id="feature-flag-deprecations"}
<secondary-label ref="compose-compiler"/>

Kotlin 2.4.0 では、安定版となりデフォルトで有効化された実験的機能フラグの非推奨サイクルが進められました。

* `StrongSkipping`、`IntrinsicRemember`、および関連する DSL プロパティは `DeprecationLevel.ERROR` に引き上げられました。これらは Kotlin 2.5.0 で削除される予定です。
* `OptimizeNonSkippingGroups` および `PausableComposition` は非推奨になりました。これらは Kotlin 2.6.0 で削除される予定です。

## 互換性を損なう変更と非推奨事項 {id="breaking-changes-and-deprecations"}

このセクションでは、互換性を損なう重要な変更（breaking changes）と非推奨事項について説明します。完全な概要については、[互換性ガイド](compatibility-guide-24.md)を参照してください。

* Kotlin 2.4.0 より、コンパイラは `-language-version=1.9` をサポートしなくなりました。その結果、K1 コンパイラはサポートされなくなりました。
* Kotlin 2.4.0 では、Kotlin Gradle プラグインにおけるバイナリ互換性検証用の DSL を整理し、一部を非推奨にしました。最新の DSL については、[Kotlin Gradle プラグインにおけるバイナリ互換性検証](gradle-binary-compatibility-validation.md)を参照してください。
* [`KotlinScriptMojo` Maven プラグインによる Kotlin スクリプト実行のサポートが削除されました](compatibility-guide-22.md#deprecations-to-kotlin-scripting)。

## ドキュメントの更新 {id="documentation-updates"}
Kotlin エコシステムにおいて、以下のドキュメントの更新を行いました。

* [Compose Multiplatform アプリにおける Liquid Glass](https://kotlinlang.org/docs/multiplatform/ios-liquid-glass.html) – iOS アプリを完全な Compose 駆動のナビゲーションから、iOS 26 Liquid Glass スタイリングを備えたネイティブ SwiftUI ナビゲーションへと移行します。
* [KMP モジュールへの依存関係としての Swift パッケージの追加](https://kotlinlang.org/docs/multiplatform/multiplatform-spm-import.html) – KMP プロジェクトで SwiftPM の依存関係を設定する方法を学びます。
* 手動または [Junie を使用して](https://kotlinlang.org/docs/multiplatform/multiplatform-cocoapods-spm-migration-ai.html) [Kotlin Multiplatform プロジェクトを CocoaPods から SwiftPM の依存関係に切り替える](https://kotlinlang.org/docs/multiplatform/multiplatform-cocoapods-spm-migration.html) – Junie と Kotlin AI スキルを使用して移行を容易にする方法を学びます。
* [KMP アプリ向け TeamCity の設定](https://kotlinlang.org/docs/multiplatform/configure-teamcity-for-kmp.html) – TeamCity を使用して KMP アプリケーションをビルド、テスト、およびデプロイします。
* [Navigation 3 の推奨シリアル化アプローチ](https://kotlinlang.org/docs/multiplatform/compose-navigation-3.html#recommended-serialization-approaches) – CMP アプリケーションで Navigation 3 とともにシリアル化を使用するための最適なアプローチを見つけます。
* [マルチプラットフォーム ViewModel](https://kotlinlang.org/docs/multiplatform/compose-viewmodel.html) – マルチプラットフォームプロジェクトで ViewModel を設定し、操作する方法を学びます。
* [Kotlin によるバックエンド開発](server-overview.md) – バックエンド開発に使用できるさまざまなフレームワークを探索します。
* [Spring Boot と Claude を使用したタスクマネージャーアプリの作成](spring-boot-claude.md) – Claude を活用してゼロから Spring Boot アプリを作成する方法を学びます。
* [Maven プロジェクトの設定](maven-configure-project.md) – 既存の Java Maven プロジェクトまたは新しい Kotlin Maven プロジェクトで Kotlin コンパイルを設定します。
* [Maven を使用した Kotlin プロジェクトのテスト](jvm-test-maven.md) – JUnit でテストを作成し、Maven プラグインを使用して単体テストおよび統合テストを実行する方法を学びます。
* [Kotlin プロジェクトでのアノテーションプロセッサの使用](jvm-annotation-processors.md) – バックエンドプロジェクトでアノテーションを処理するために kapt と KSP のどちらを使用するかを選択します。
* [Kotlin AI スキル](kotlin-ai-skills.md) – エージェントスキルを使用して Kotlin 固有のタスクを実行できるようにします。
* [Kotlin Language Server](kotlin-lsp.md) – Kotlin 用の Language Server Protocol（LSP）の JetBrains 公式実装について読みます。
* [数値（Numbers）](numbers.md) – Kotlin の数値型とそれらの扱い方について調べます。
* [KSP 入門](ksp-quickstart.md) – プロジェクトに KSP ベースのプロセッサを追加する方法、または独自のプロセッサを作成する方法を学びます。
* [kapt から KSP への移行](ksp-kapt-migration.md) – アノテーションプロセッサを移行して、Kotlin の機能を最大限に活用します。
* [Lincheck の概要](lincheck-guide.md) – JVM 上で並行コードをテストするために Lincheck が内部でどのように動作するかを理解します。
* [Lincheck 入門](lincheck-getting-started.md) – プロジェクトを作成し、Lincheck を使用してテストを実行します。
* [Lincheck による任意のコードのテスト](lincheck-testing-arbitrary-code.md) – Lincheck を使用して並行コードをテストする方法を学びます。
* [Lincheck でデータ構造をテストする方法](lincheck-how-to-test-data-structures.md) – Lincheck のデータ構造テストプロセスを詳しく調べます。
* [Lincheck によるテスト戦略](lincheck-testing-strategies.md) – Lincheck のテスト戦略であるモデル検査とストレステストについて学びます。
* [Lincheck によるテスト戦略の設定](lincheck-testing-strategies-options.md) – Lincheck のテスト戦略に関するさまざまなオプションを調べます。
* [Dokku を使用した Ktor アプリケーションのデプロイ](https://ktor.io/docs/dokku.html) – Dokku を使用したデプロイワークフローについて学びます。