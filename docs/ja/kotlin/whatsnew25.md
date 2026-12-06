[//]: # (title: Kotlin 2.5.0 の新機能)

<show-structure depth="1"/>

<web-summary>新言語機能、標準ライブラリ、JVM、Native、Wasm、JS、Gradle、BTA、およびKotlinコンパイラのアップデートを網羅したKotlin 2.5.0のリリースノートをご覧ください。</web-summary>

_[公開日: 2026年12月2日](releases.md#release-history)_

Kotlin 2.5.0がリリースされ、[Kotlin/Wasmが安定版（Stable）になりました](#kotlin-wasm-is-stable)！主なハイライトは以下のとおりです。

* **言語**: [`only-syntax` モードにおける名前ベースの分解宣言の安定化、未使用の戻り値チェッカー、およびコンパイル時定数の改善](#stable-language-features)。
* **標準ライブラリ**: [`if` 式を使用した一般的なパターンを簡素化する新しい試験的関数](#new-functions-for-simplifying-common-patterns-with-if-expressions)、および [Unicodeコードポイントの試験的サポート](#support-for-unicode-code-points)。
* **Kotlin/JVM**: [Java 28のサポート](#kotlin-jvm)。
* **Kotlin/Native**: [新しいDSLを備えたSwiftエクスポートがベータ版に](#swift-export-goes-beta-with-a-new-gradle-dsl)。
* **Kotlin Multiplatform**:
  [マルチプラットフォームライブラリ向けの新しい公開フォーマット](#new-publication-format-for-kotlin-multiplatform-libraries)。
* **Kotlin/JS**: [`es2020` ターゲットのサポート](#kotlin-js)。
* **Kotlinコンパイラ**: [`klib` コンパイル時におけるインライン関数の挙動の一貫性向上](#consistent-cross-module-function-inlining-during-klib-compilation)。

> Kotlinのリリースサイクルの詳細については、[Kotlinのリリースプロセス](releases.md)を参照してください。
>
{style="tip"}

## Kotlin 2.5.0 へのアップデート {id="update-to-kotlin-2-5-0"}

Kotlinの最新バージョンは、最新バージョンの
[IntelliJ IDEA](https://www.jetbrains.com/idea/download/) および [Android Studio](https://developer.android.com/studio) に同梱されています。

新しいKotlinバージョンにアップデートするには、IDEが最新バージョンに更新されていることを確認し、ビルドスクリプトで [Kotlinのバージョンを変更](releases.md#update-to-a-new-kotlin-version) して2.5.0に設定してください。

## 新機能 {id=new-stable-features}
<primary-label ref="stable"/>

以前のKotlinリリースでは、いくつかの新機能が試験的（Experimental）として導入されました。以下の機能がKotlin 2.5.0で [安定版（Stable）](components-stability.md#stability-levels-explained) に昇格したため、オプトインなしで使用できるようになりました。

* [Kotlin/Wasmの安定版化](#kotlin-wasm-is-stable)
* [コンパイル時定数の改善](properties.md#compile-time-constants)
* オプショナルパラメータに対してバージョンベースのオーバーロードを生成する [`@IntroducedAt` アノテーション](java-to-kotlin-interop.md#overloads-generation)
* `check` モードでデフォルト有効化された [未使用の戻り値チェッカー](unused-return-value-checker.md)
* デフォルトとなった `only-syntax` モードでの [名前ベースの分解宣言](https://kotlinlang.org/docs/destructuring-declarations.html#name-based-destructuring)
* [新しい数学定数 TAU](#new-mathematical-constant-tau)
* [新しい `KCallable.container` プロパティ](#retrieving-the-container-of-a-callable-member)
* [新しい `ES2020` ターゲット](#new-es2020-target)
* [npm依存関係を宣言するための新しいDSL](#new-dsl-for-declaring-npm-dependencies)
* [Gradle向けの新しいKotlin設定プラグイン](#new-kotlin-settings-plugin)

## 新機能 {id=new-experimental-features}
<primary-label ref="experimental-exp"/>

本リリースでは、以下のプレスタブル（pre-stable）機能が利用可能です。これには [ベータ（Beta）](components-stability.md#stability-levels-explained)、[アルファ（Alpha）](components-stability.md#stability-levels-explained)、および [試験的（Experimental）](components-stability.md#stability-levels-explained) ステータスの機能が含まれます。

* [新しいDSLを備えたSwiftエクスポートのベータ版化](#swift-export-goes-beta-with-a-new-gradle-dsl)
* [SwiftPMインポートのベータ版化](#swiftpm-import-is-now-in-beta)
* [SwiftエクスポートによるSwiftPMパッケージの生成](#generating-swiftpm-packages-with-swift-export)
* [コンパニオン拡張とコンパニオンブロック](#companion-extensions-and-blocks)
* [完全な値クラス（Full value classes）](#full-value-classes)
* [構造クラスにおける等価性比較チェックの改善](#improved-checks-for-equality-comparisons-on-structural-classes)
* [`if` 式を使用した一般的なパターンを簡素化する新しい関数](#new-functions-for-simplifying-common-patterns-with-if-expressions)
* [Unicodeコードポイントのサポート](#support-for-unicode-code-points)
* [webpackを使用しないブラウザアプリケーションのサポート](#support-for-browser-applications-without-webpack)
* [Kotlin/Wasm向けブラウザテスト用の新しいDSL](#new-dsl-for-browser-testing)
* [Kotlin Multiplatform向けの新しいコンパイルスキーム](#new-experimental-compilation-scheme-for-kotlin-multiplatform)
* [Kotlin Multiplatformライブラリ向けの新しい公開フォーマット](#new-publication-format-for-kotlin-multiplatform-libraries)
* [新しいNode.jsツールチェーンプロビジョニング](#new-node-js-toolchain-provisioning)
* [未使用の戻り値チェッカー用の新しいDSLプロパティ](#new-dsl-properties-for-the-unused-return-value-checker)

## 言語 {id="language"}

Kotlin 2.5.0では、以前のリリースで導入された複数の言語機能が安定化されました。また、試験的なコンパニオン拡張とコンパニオンブロック、ならびに完全な値クラス（Full value classes）が導入されています。

### 安定版の言語機能 {id="stable-language-features"}
<secondary-label ref="language"/>

Kotlin 2.3.0〜2.4.0では、いくつかの言語機能が [試験的（Experimental）](components-stability.md#stability-levels-explained) として導入されました。本リリースにおいて、以下の機能が [安定版（Stable）](components-stability.md#stability-levels-explained) に達したことをお知らせします。

* [コンパイル時定数の改善](properties.md#compile-time-constants)
* オプショナルパラメータに対してバージョンベースのオーバーロードを生成する [`@IntroducedAt` アノテーション](java-to-kotlin-interop.md#overloads-generation)
* `check` モードでデフォルト有効化された [未使用の戻り値チェッカー](unused-return-value-checker.md)
* デフォルトとなった `only-syntax` モードでの [名前ベースの分解宣言](https://kotlinlang.org/docs/destructuring-declarations.html#name-based-destructuring)

  このモードでは、従来の分解構文 `val (x, y)` は位置ベースの挙動を維持し、新しい構文 `(val x, val y)` が名前ベースの分解宣言を実行します。この機能の概要は以下の動画で確認できます。

<video src="https://www.youtube.com/v/He8J34KHEY4" title="Kotlin's Name-Based Destructuring"/>

### コンパニオン拡張とコンパニオンブロック {id="companion-extensions-and-blocks"}
<primary-label ref="experimental-opt-in"/>
<secondary-label ref="language"/>

Kotlin 2.5.0では、コンパニオン拡張（companion extensions）とコンパニオンブロック（companion blocks）が導入されました。

以前は、ある型の名前を介してアクセス可能な拡張関数やプロパティを宣言するには、その型がコンパニオンオブジェクトを定義している必要がありました。コンパニオン拡張とブロックによりこの要件が撤廃され、以下のことが可能になります。

* 拡張元の型がコンパニオンオブジェクトを宣言していなくても、トップレベルの拡張宣言に `companion` 修飾子を追加してコンパニオン拡張を宣言する。
* オブジェクトインスタンスを作成することなく、クラスやインターフェース内の `companion {}` ブロック内で関数やプロパティを宣言する。静的メンバをサポートするプラットフォームでは、コンパイラはこれらの宣言を静的メンバとして生成します。その結果、JVM上で `@JvmStatic` アノテーションを付与する必要がなくなります。

以下の例は、`UnitX` をコンパニオン拡張として宣言し、コンパニオンブロック内で `Zero` を宣言する方法を示しています。

```kotlin
// UnitXをコンパニオン拡張として宣言
companion val Vector.UnitX get() = Vector(1.0, 0.0)

data class Vector(val x: Double, val y: Double) {
    companion {
        // コンパニオンブロック内でZeroを宣言
        val Zero: Vector get() = Vector(0.0, 0.0)
    }
}

fun main() {
    println(Vector.UnitX)
    // Vector(x=1.0, y=0.0)

    println(Vector.Zero)
    // Vector(x=0.0, y=0.0)
}
```

設計の詳細については、この機能の [KEEP](https://github.com/Kotlin/KEEP/blob/main/proposals/KEEP-0449-companions-block-extension.md) を参照してください。また、こちらの [ブログ記事](https://blog.jetbrains.com/kotlin/2026/09/the-companions-to-come/) でもこの機能について解説しています。

コンパニオン拡張とブロックは [試験的（Experimental）](components-stability.md#stability-levels-explained) です。オプトインするには、ビルドファイルに以下のコンパイラオプションを追加してください。

<tabs group="build-system">
<tab title="Gradle" group-key="gradle">

```kotlin
kotlin {
    compilerOptions {
        // コンパニオンブロックとコンパニオン拡張を有効化
        freeCompilerArgs.add("-Xcompanion-blocks-and-extensions")

        // コンパニオンブロックのみを有効化
        // freeCompilerArgs.add("-Xcompanion-blocks")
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
                    <!-- コンパニオンブロックとコンパニオン拡張を有効化 -->
                    <arg>-Xcompanion-blocks-and-extensions</arg>

                    <!-- コンパニオンブロックのみを有効化 -->
                    <!-- <arg>-Xcompanion-blocks</arg> -->
                </args>
            </configuration>
        </plugin>
    </plugins>
</build>
```

</tab>
</tabs>

フィードバックは [YouTrack](https://youtrack.jetbrains.com/issue/KT-11968) にお寄せください。

### 完全な値クラス（Full value classes） {id="full-value-classes"}
<primary-label ref="experimental-opt-in"/>
<secondary-label ref="language"/>

> 完全な値クラスと、JVM上の [Project Valhalla](https://openjdk.org/projects/valhalla) との関連性の詳細については、こちらの [ブログ記事](https://blog.jetbrains.com/kotlin/2026/11/value-classes-in-kotlin-2-5-0-and-beyond/) を参照してください。
>
{style="note"}

Kotlin 2.5.0より前は、[インライン値クラス（inline value classes）](inline-classes.md) では単一の値に対するカスタムラッパー型しか作成できませんでした。複数のプロパティが必要な型には、通常のクラスやデータクラスを使用する必要がありました。しかし、それらのクラスでは、同じデータを保持する2つのインスタンスであっても参照によって区別されてしまい、その区別が型にとって意味を持たない場合でも同一性が保持されてしまいます。これによりランタイムの最適化が制限され、コードが不要に同一オブジェクト参照の保持に依存する原因となっていました。

Kotlin 2.5.0では、完全な値クラス（Full value classes）の試験的サポートが導入されました。これにより、複数のプロパティが合わさって値を構成し、個々のインスタンスの同一性（identity）が問題とならない型を定義できます。例えば、実部と虚部のプロパティを持つ複素数を表す完全な値クラス `Complex` を宣言できます。

```kotlin
value class Complex(val real: Double, val imaginary: Double)
```

データクラスと同様に、コンパイラは完全な値クラスに対して `equals()`、`hashCode()`、および `toString()` 関数を自動生成します。ただし、以下の違いがあります。

* `componentN()` 関数は生成されません。代わりに、オプトイン不要の [名前ベースの分解宣言](destructuring-declarations.md#name-based-destructuring) を使用できます。
* `copy()` 関数は生成されません。将来のリリースでは、代わりに `copy vars` を使用できるようになる予定です。詳細については、[KT-44653](https://youtrack.jetbrains.com/issue/KT-44653) を参照してください。

完全な値クラスとデータクラスの違いの詳細については、[KEEP](https://github.com/Kotlin/KEEP/blob/main/proposals/KEEP-0454-better-immutability-value-classes-MFVC.md#multi-field-value-classes) を参照してください。

#### 抽象値クラス {id="abstract-value-classes"}

完全な値クラスは抽象（abstract）にすることもできます。[インターフェース](interfaces.md) とは異なり、すべてのサブクラスインスタンスの構築中に実行される初期化ロジックを定義できます。

例えば、`OrderedInterval` 値クラスはコンストラクタパラメータとして `start` と `end` を受け取ります。`IntInterval` 値クラスは、その `start` および `end` プロパティに値を格納します。

```kotlin
sealed value class OrderedInterval<T : Comparable<T>> protected constructor(
    start: T,
    end: T,
) {
    init {
        require(start <= end)
    }
}

value class IntInterval(
    val start: Int,
    val end: Int
) : OrderedInterval<Int>(start, end)
```

詳細については、KEEPの [継承に関するセクション](https://github.com/Kotlin/KEEP/blob/main/proposals/KEEP-0454-better-immutability-value-classes-MFVC.md#mfvc-and-inheritance) を参照してください。

#### 値オブジェクト（Value objects） {id="value-objects"}

プロパティを持たない完全な値クラスを宣言することもできます。これらは「値オブジェクト（_value objects_）」と呼ばれ、状態やトークンなど、可能な値が1つしかなく同一性を持たない型を表現するのに役立ちます。以下に例を示します。

```kotlin
sealed interface UserResponse

value class UserFound(val user: User) : UserResponse
value object UserUnknown : UserResponse
```

詳細については、KEEPの [値オブジェクトに関するセクション](https://github.com/Kotlin/KEEP/blob/main/proposals/KEEP-0454-better-immutability-value-classes-MFVC.md#value-objects) を参照してください。

#### 有効化方法 {id=how-to-enable-full-value-classes}

この機能は [試験的（Experimental）](components-stability.md#stability-levels-explained) です。オプトインするには、ビルドファイルに以下のコンパイラオプションを追加してください。

<tabs group="build-system">
<tab title="Gradle" group-key="gradle">

```kotlin
kotlin {
    compilerOptions {
        freeCompilerArgs.add("-Xfull-value-classes")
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
                    <arg>-Xfull-value-classes</arg>
                </args>
            </configuration>
        </plugin>
    </plugins>
</build>
```

</tab>
</tabs>

### 構造クラスにおける等価性比較チェックの改善 {id="improved-checks-for-equality-comparisons-on-structural-classes"}
<primary-label ref="experimental-opt-in"/>
<secondary-label ref="language"/>

Kotlin 2.5.0では、データクラス、データオブジェクト、finalな値クラス、およびenumクラス（総称して「構造クラス（_structural classes_）」）に関わる等価性比較に対する追加の静的解析が導入されました。

コンパイラはこれらのクラスに対して厳密な等価性チェックを適用し、オペランドの既知の型に基づいて、常に `false`（`==` の場合）または `true`（`!=` の場合）を返す比較をレポートします。これらのチェックにより、両方のクラスが同一のプロパティを共有している場合であっても、ベクトルとポイントを比較してしまうようなミスを検出するのに役立ちます。

```kotlin
data class Point(val x: Double, val y: Double) {
    companion object {
        val ZERO: Point = Point(0.0, 0.0)
    }
}

data class Vector(val x: Double, val y: Double)

fun normalize(v: Vector) {
    if (v == Point.ZERO) {
        // 診断: この比較は常にfalseです。
        // VectorがPointと比較されています。
    }
    // ...
}
```

この機能を有効にするには、ビルドファイルに以下のコンパイラオプションを追加してください。

<tabs group="build-system">
<tab title="Gradle" group-key="gradle">

```kotlin
kotlin {
    compilerOptions {
        freeCompilerArgs.add("-Xstrict-equality-for-structural-classes")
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
                    <arg>-Xstrict-equality-for-structural-classes</arg>
                </args>
            </configuration>
        </plugin>
    </plugins>
</build>
```

</tab>
</tabs>

詳細については、この機能の [KEEP](https://github.com/Kotlin/KEEP/blob/main/proposals/KEEP-0456-equals.md) を参照してください。

## 標準ライブラリ {id="standard-library"}

本リリースでは、Kotlin標準ライブラリに `if` 式を簡素化する試験的な関数が追加されたほか、Unicodeコードポイントの試験的サポートが導入されました。

### 新しい数学定数 TAU {id="new-mathematical-constant-tau"}
<secondary-label ref="standard-library"/>

Kotlin 2.5.0では、`kotlin.math` パッケージに `TAU` 定数が導入されました。

`TAU` は円周と半径の比率を表す `Double` 型のコンパイル時定数です。`2 * PI`（約6.28319）に相当します。円の1周は `TAU` ラジアンであるため、円の任意の割合を表現するのに使用できます。例えば、4分の1回転は `TAU / 4` ラジアンです。

`TAU` を使用することで、一部の数式が読みやすくなり、独自の `2 * PI` 定数を宣言する必要がなくなります。

### `if` 式を使用した一般的なパターンを簡素化する新しい関数 {id="new-functions-for-simplifying-common-patterns-with-if-expressions"}
<primary-label ref="experimental-opt-in"/>
<secondary-label ref="standard-library"/>

Kotlin 2.5.0では、`Boolean` 値を返す前にインスペクトしたり、その値に応じてnull許容（nullable）な結果を生成したりするための新しい標準ライブラリ関数が導入されました。

従来、これらのパターンには `else` 分岐を伴う明示的な `if` 式が必要でした。今後は、以下の関数を使って簡素化できます。

* `onTrue()`: `Boolean` が `true` の場合に指定されたコードブロックを実行し、元の `Boolean` 値を返します。
* `onFalse()`: `Boolean` が `false` の場合に指定されたコードブロックを実行し、元の `Boolean` 値を返します。
* `ifOrNull()`: `Boolean` が `true` の場合に指定されたコードブロックを実行してその結果を返します。値が `false` の場合はブロックを実行せずに `null` を返します。

これらの関数は [試験的（Experimental）](components-stability.md#stability-levels-explained) であり、`@OptIn(ExperimentalStdlibApi::class)` アノテーションまたは `-opt-in=kotlin.ExperimentalStdlibApi` コンパイラオプションによるオプトインが必要です。

以下の例は、これらの関数の使用方法を示しています。

```kotlin
@OptIn(ExperimentalStdlibApi::class)
fun main() {
    val tags = mutableSetOf("kotlin", "jvm")

    // add()がtrueを返したときにメッセージを出力するためにonTrue()関数を使用
    val added = tags.add("wasm").onTrue {
        println("Tag added")
    }
    println(added)
    // Tag added
    // true

    // remove()がfalseを返したときにメッセージを出力するためにonFalse()関数を使用
    val removed = tags.remove("native").onFalse {
        println("Tag not found")
    }
    println(removed)
    // Tag not found
    // false

    // "wasm"がtagsに含まれる場合にメッセージを返すためにifOrNull()関数を使用
    val message = ifOrNull("wasm" in tags) {
        "Wasm tag is available"
    }
    println(message)
    // Wasm tag is available
}
```
{kotlin-runnable="true" kotlin-min-compiler-version="2.5.0" validate="false"}

フィードバックは [YouTrack](https://youtrack.jetbrains.com/issue/KT-6938) にお寄せください。

### Unicodeコードポイントのサポート {id="support-for-unicode-code-points"}
<primary-label ref="experimental-opt-in"/>
<secondary-label ref="standard-library"/>

Kotlin 2.5.0では、`kotlin.text.unicode` パッケージに `CodePoint` インライン値クラスと関連APIが導入されました。これにより、プラットフォームを越えてUnicodeコードポイントを扱うことができます。

Kotlinにおいて、`Char` は単一のUTF-16コードユニットを表します。ただし、一部のUnicodeコードポイントはサロゲートペアと呼ばれる2つの `Char` 値を必要とします。プログラムが文字列を `Char` 値のシーケンスとして反復処理する場合、サロゲートペアの各半分を個別の要素として処理してしまいます。

`CodePoint` 値クラスはUnicodeコードポイントを表し、その整数値を保持するための基底型として `Int` を使用します。このコードポイントを表現するために必要なUTF-16コードユニットの数、Unicodeカテゴリ、文字・数字・空白文字のいずれであるかなどのプロパティへのアクセスを提供します。

新しいAPIを使用すると、コードポイントのカウントや反復処理、大文字・小文字の変換、テキスト内での追加、挿入、置換、削除を行うことができます。また、コードポイントの比較、算術演算、範囲の作成、テキストの双方向トラバースも可能です。なお、テキストAPIは位置情報として引き続きUTF-16コードユニットのオフセットを使用します。

これらのAPIは [試験的（Experimental）](components-stability.md#stability-levels-explained) であり、`@OptIn(ExperimentalUnicodeApi::class)` アノテーションまたは `-opt-in=kotlin.text.unicode.ExperimentalUnicodeApi` コンパイラオプションによるオプトインが必要です。

詳細については、この機能の [KEEP](https://github.com/Kotlin/KEEP/blob/main/proposals/stdlib/KEEP-0400-unicode-codepoints.md) を参照してください。

## Kotlin/JVM {id="kotlin-jvm"}
<secondary-label ref="jvm"/>

Kotlin 2.5.0では、Java 28バイトコードのサポートと、呼び出し可能メンバの宣言コンテナを取得するための新しい `container` プロパティが追加されました。

### 呼び出し可能メンバのコンテナの取得 {id="retrieving-the-container-of-a-callable-member"}
<secondary-label ref="jvm"/>

従来、プロパティや関数の参照を宣言しているクラスを取得するための公開APIはありませんでした。通常のメンバの場合、`((callable as PropertyReference1Impl).owner as ClassReference).jClass.kotlin` のように内部クラスにキャストするしか方法がありませんでした。また、`companion` ブロック内で宣言されたメンバの場合、コンテナを取得することは不可能でした。

Kotlin 2.5.0では、[`KCallable`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.reflect/-k-callable/) インターフェースに `container` プロパティが追加され、任意の `KProperty` または `KFunction` の宣言コンテナを直接取得できるようになりました。

```kotlin
import kotlin.reflect.*

class Person(val name: String)

fun main() {
    val person = Person("John")
    inspect(person::name) // "Person's name is John"
}

fun inspect(p: KProperty0<*>) {
    val container = (p.container as? KClass<*>)?.simpleName?.let { "$it's " }
    println("${container ?: ""}${p.name} is ${p.get()}")
}
```

クラス、インターフェース、またはオブジェクトのメンバの場合、このプロパティは対応する `KClass` を返します。トップレベルの宣言の場合はファイルクラスを返し、ローカル関数やローカル委譲プロパティの場合は `null` を返します。

## Kotlin Multiplatform {id="kotlin-multiplatform"}

Kotlin 2.5.0では、SwiftPMインポートがベータ版になりました。また、Kotlin Multiplatform向けの試験的なコンパイルスキームが導入されたほか、公開されるマルチプラットフォームライブラリのサイズを大幅に削減する新しい公開フォーマットが導入されました。

### SwiftPMインポートのベータ版化 {id="swiftpm-import-is-now-in-beta"}
<primary-label ref="beta"/>
<secondary-label ref="multiplatform"/>

[Kotlin MultiplatformプロジェクトへのSwiftPM依存関係の追加](https://kotlinlang.org/docs/multiplatform/multiplatform-spm-import.html) の仕組みがベータ版（Beta）になりました。これにより、FirebaseやGoogle Mapsなどの一般的なiOSネイティブSDKを統合したり、Swiftパッケージに依存するKMPライブラリを公開したりできます。

今後は安定化とユーザーフィードバックの対応が進められます。発見した問題は [YouTrack](https://kotl.in/issue) に報告するか、[専用のSlackチャンネル](https://kotlinlang.slack.com/archives/C09TW68099C) で質問してください。

### Kotlin Multiplatform向けの新しい試験的コンパイルスキーム {id="new-experimental-compilation-scheme-for-kotlin-multiplatform"}
<primary-label ref="experimental-opt-in"/>
<secondary-label ref="multiplatform"/>

Kotlin 2.5.0では、コンパイラが共通ソースセットをIDEとより整合性を持って処理できるようにする、Kotlin Multiplatform（KMP）向けの試験的なコンパイルスキームが導入されました。この変更により、共通コードが誤ってプラットフォーム固有の宣言を解決してしまうのを防ぎ、オーバーロードの解決や型推論の一貫性を向上させ、共通ソースセットに対するインクリメンタルコンパイルの実装が可能になります。KMPの分離コンパイルの詳細と試用方法については、こちらの [ブログ記事](https://blog.jetbrains.com/kotlin/2026/09/a-more-reliable-compilation-scheme-for-kotlin-multiplatform-modules/) を参照してください。

### Kotlin Multiplatformライブラリ向けの新しい公開フォーマット {id="new-publication-format-for-kotlin-multiplatform-libraries"}
<primary-label ref="experimental-opt-in"/>
<secondary-label ref="multiplatform"/>

Kotlin 2.5.0では、公開ライブラリのサイズを大幅に削減する、Kotlin Multiplatformライブラリ向けの新しい公開フォーマットが導入されました。新しいフォーマットでは、（JVMとAndroidを除く）プラットフォームアーティファクトが単一の `.kar` アーカイブ（XZで追加圧縮されたZIPアーカイブ）として公開されます。

この変更は、Maven Centralに最近導入された [公開サイズ制限](https://central.sonatype.org/publish/maven-central-publishing-limits/) に対応するものです。新しいフォーマットでは、新しいターゲットを追加しても新しいファイルが作成されないため、公開サイズが大幅に増加することはありません。場合によっては、全体の公開サイズが以前の単一ターゲットのものよりも小さくなることもあります。例えば、[cryptography-kotlin](https://github.com/whyoleg/cryptography-kotlin) ライブラリでは、マルチモジュールプロジェクト全体で公開アーティファクトのセットが7,539ファイル（91 MB）から1,036ファイル（23 MB）に削減されました。

特定のモジュールで新しいフォーマットを有効にするには、そのモジュールのビルドスクリプトで以下のように設定します。

```kotlin
kotlin {
    publishing {
        publicationFormat.set(KotlinPublicationFormat.KOTLIN_ARCHIVE)
    }
}
```

または、プロジェクト内のすべてのモジュールで有効にするには、`gradle.properties` ファイルに以下のプロパティを追加します。

```properties
kotlin.publicationFormat=KOTLIN_ARCHIVE
```

新しいフォーマットでの公開はまだ [試験的（Experimental）](components-stability.md#stability-levels-explained) ですが、このようなアーティファクトの利用（コンシューム）はすでにすべてのプロジェクトでサポートされています。この変更はライブラリ作成者のみに関連するものであり、アプリケーション開発者には影響しません。

フィードバックの共有や問題の報告は [YouTrack](https://kotl.in/issue) にお寄せください。

### JVMターゲット向け共通コードのインクリメンタルコンパイル {id="incremental-compilation-of-common-code-for-jvm-targets"}
<primary-label ref="experimental-opt-in"/>
<secondary-label ref="multiplatform"/>

Kotlin 2.5.0では、同一モジュール内でJVMをターゲットとする共通コードに対する試験的なインクリメンタルコンパイルが導入されました。

以前は、JVMまたはAndroidターゲットを持つマルチプラットフォームモジュールで共通コードを変更すると、Gradleはモジュール全体を非インクリメンタルに再コンパイルしていました。これは、インクリメンタルコンパイル中に `commonMain` が誤って `jvmMain` などのプラットフォームソースセットからの宣言を参照してしまう可能性があり、インクリメンタルビルドがクリーンビルドと異なる結果を生み出すリスクがあったため必要でした。

現在は、コンパイラが各宣言がどのソースセットに由来するかを追跡するようになりました。共通コードを変更した場合、影響を受けるファイルのみが再コンパイルされ、共通コードがプラットフォーム固有の宣言を参照することは引き続きできません。その結果、インクリメンタルビルドは高速さを保ちながら、クリーンビルドと同じ挙動を示します。

試用するには、`gradle.properties` ファイルに以下のプロパティを追加してください。

```properties
kotlin.jvm.enableIncrementalCompilationOfCommonSources=true
```

JVMおよびAndroidターゲットの場合、この機能により共通コードが変更されたモジュール内の影響を受けるファイルのみのインクリメンタルな再コンパイルが有効になります。変更が依存モジュールにも影響を与える場合は、[新しい試験的コンパイルスキーム](#new-experimental-compilation-scheme-for-kotlin-multiplatform) がインクリメンタルな再コンパイルを正しく実行します。

フィードバックは [YouTrack](https://kotl.in/issue) にお寄せください。

## Kotlin/Native {id="kotlin-native"}

Kotlin 2.5.0では、Xcode 27のサポートが追加され、新しいGradle DSLとSwiftPMパッケージ生成を備えたSwiftエクスポートがベータ版に昇格しました。

### Xcode 27のサポートとネイティブターゲットサポートの変更 {id="support-for-xcode-27-and-changes-to-native-target-support"}
<secondary-label ref="native"/>

Kotlin 2.5.0以降、Kotlin/NativeコンパイラはXcodeの最新安定メジャーバージョンであるXcode 27.0をサポートします。

Xcodeをアップデートすることで最新のAPIにアクセスし、Appleオペレーティングシステム向けのKotlinプロジェクトの作業を継続できます。

これに伴い、Appleが最新のXcodeバージョンで32ビットwatchOSターゲットのサポートを終了したため、`watchosArm32` Kotlin/Nativeターゲットの非推奨レベルがエラーに引き上げられました。

また本リリースでは、従来のIntelチップベースのAppleターゲットである `macosX64`、`tvosX64`、および `watchosX64` の非推奨サイクルも継続しています。現在、コンパイラはこれらのターゲットを処理する際にエラーを出力します。

詳細については、[Kotlin/Nativeターゲットサポート](native-target-support.md) を参照してください。

### 新しいGradle DSLを備えたSwiftエクスポートのベータ版化 {id="swift-export-goes-beta-with-a-new-gradle-dsl"}
<primary-label ref="beta"/>
<secondary-label ref="native"/>

Kotlin 2.5.0では、Swiftエクスポートが [ベータ（Beta）](components-stability.md#stability-levels-explained) に昇格し、より使いやすいGradle DSLが提供されます。新しいDSLにより、重複が減り設定の再利用性が高まり、KotlinコードをSwiftに公開するのが容易になります。

主な変更点は以下のとおりです。

| 機能 | 変更前 | 変更後 |
|---------------------------------|-----------------------------------------------------------------|-------------------------------------------------------|
| エントリポイント | `swiftExport {}` | `export { swift {} }` |
| 折りたたみルールプロパティ | `flattenPackage = "com.example.sandbox"` | `rootPackage = "com.example.sandbox"` |
| 宣言された依存関係のエクスポート | `export(project(":subproject")) {}` | 自動的にエクスポート（明示的な `export()` は不要） |
| 依存関係設定のオーバーライド | `export(libs.utils) {}` | `xcodeIntegration { configure(libs.utils) {} }` |
| コンパイラ引数 | `configure { freeCompilerArgs.add("-Xexpect-actual-classes") }` | 削除 |

新しいSwiftエクスポートDSLを使用した完全なビルド設定の例は以下のとおりです。

```kotlin
// subproject/build.gradle.kts
kotlin {

    iosArm64()
    iosSimulatorArm64()

    // この設定は":shared"の依存関係として
    // ":subproject"をエクスポートする際に使用されます
    export {
        swift {
            // ルートモジュール名を設定
            moduleName = "Subproject"

            // 折りたたみルールを設定
            // 生成されたSwiftコードからパッケージプレフィックスを削除
            rootPackage = "com.subproject.library"
        }
    }
}

// shared/build.gradle.kts
kotlin {

    iosArm64()
    iosSimulatorArm64()

    export {
        swift {
            // ルートモジュール名を設定
            moduleName = "Shared"

            // 折りたたみルールを設定
            // 生成されたSwiftコードからパッケージプレフィックスを削除
            rootPackage = "com.example.sandbox"

            // このモジュールのXcode連携を有効化
            xcodeIntegration {
                // 外部モジュールのエクスポートを設定
                configure(libs.utils) {
                    // 任意: エクスポートされるモジュール名をオーバーライド
                    moduleName = "Utils"
                    // 任意: エクスポートされる依存関係の折りたたみルールをオーバーライド
                    rootPackage = "com.example.utils"
                }
            }
        }
    }

    sourceSets {
        commonMain {
            dependencies {
                // これらの依存関係はSwiftエクスポートに
                // 自動的に含まれます
                api(project(":subproject"))
                api(libs.utils)
            }
        }
    }
}
```
{initial-collapse-state="collapsed" collapsible="true" collapsed-title="完全なDSLの例"}

さらに、Swiftエクスポートの設定を公開できるようになりました。ライブラリ作成者がオプションのオーバーライドを提供している場合、GradleはSwiftエクスポート中にそれらを自動的に読み取って適用します。

問題が発生した場合は、[YouTrack](https://kotl.in/issue) に報告するか、[招待をリクエスト](https://surveys.jetbrains.com/s3/kotlin-slack-sign-up?_gl=1*ju6cbn*_ga*MTA3MTk5NDkzMC4xNjQ2MDY3MDU4*_ga_9J976DJZ68*MTY1ODMzNzA3OS4xMDAuMS4xNjU4MzQwODEwLjYw) して [#swift-export](https://kotlinlang.slack.com/archives/C073GUW6WN9) Slackチャンネルに参加してください。

### SwiftエクスポートによるSwiftPMパッケージの生成 {id="generating-swiftpm-packages-with-swift-export"}
<primary-label ref="beta"/>
<secondary-label ref="native"/>

Kotlin 2.5.0では、直接連携の代替手段として、ネイティブAppleアプリ（iOS、macOSなど）で利用できる自己完結型のSwiftパッケージを生成するようにSwiftエクスポートを設定できます。なお、Swiftパッケージを**インポート**しているプロジェクトでは、このメカニズムをまだ使用できないことに注意してください。SwiftパッケージをインポートするプロジェクトのサポートはKotlin 2.5.20で予定されています。詳細については、[KT-90005](https://youtrack.jetbrains.com/issue/KT-90005) を参照してください。

Swiftパッケージの生成を有効にするには、ビルドスクリプトで `export.swift.swiftPackageIntegration` DSLを使用します。詳細については、[Swiftエクスポートのドキュメント](native-swift-export.md) を参照してください。

## Kotlin/Wasm {id="kotlin-wasm"}

Kotlin 2.5.0以降、Kotlin/Wasmは安定版（Stable）になりました。本リリースでは、suspendラムダのバイナリサイズの削減、ブラウザアプリケーション向けのwebpack不要モードのサポート、および新しいブラウザテストDSLの `wasmJs` ターゲットへの拡張も行われています。

### Kotlin/Wasmの安定版化 {id="kotlin-wasm-is-stable"}
<secondary-label ref="wasm"/>

Kotlin 2.5.0以降、Kotlin/Wasmは [安定版（Stable）](components-stability.md#stability-levels-explained) となり、本番環境で使用できるようになりました。

ベータ版と比較して、安定版のKotlin/Wasmは生成されるバイナリのサイズを削減しているため、Kotlin/Wasmアプリケーションの読み込みが高速化されます。また、Kotlin/Wasmのセマンティクスが他のKotlinターゲットと整合され、どこで実行しても同じコードが一貫して動作するようになります。

安定版のKotlin/Wasm APIは [Kotlinの互換性ルール](kotlin-evolution-principles.md#incompatible-changes) に従います。破壊的変更が必要な場合はスムーズな移行パスを提供し、コードをアップデートする時間を確保します。なお、この安定化には [JavaScriptとの相互運用性](wasm-js-interop.md)、[WebAssembly Component Modelのサポート](wasm-overview.md#webassembly-component-model)、一般的なWebAssembly相互運用性のための [`@WasmImport` および `@WasmExport` アノテーション](wasm-faq.md#how-can-i-import-and-export-functions-directly-between-wasm-modules) は含まれていません。これらはまだ進化中であり、将来のリリースで変更される可能性があります。

使用を開始するには、[Compose MultiplatformでWebアプリを構築](wasm-get-started.md) するか、[WASIを使用してKotlin/Wasmアプリケーションを実行](wasm-wasi.md) してください。フィードバックは [#webassembly Slackチャンネル](https://kotlinlang.slack.com/archives/CDFP59223) で共有するか、[YouTrack](https://kotl.in/issue) で問題を報告してください。

### suspendラムダのバイナリサイズ削減 {id="reduced-binary-size-for-suspend-lambdas"}
<secondary-label ref="wasm"/>

Kotlin 2.5.0では、[ラムダのクラス共有](whatsnew2420.md#reduced-binary-size-for-lambdas-and-functional-interfaces) がsuspendラムダにも拡張されました。コンパイラは、suspendラムダごとに個別のクラスを生成する代わりに、同じシグネチャを持つラムダ間で共有クラスを再利用するようになりました。このアプローチにより、デプロイされるKotlin/Wasmアプリケーションのバイナリサイズが平均で3%〜4%削減されます。

この変更により動的呼び出しが増えるため、ランタイムのパフォーマンスに影響を与える可能性があります。問題が発生した場合は、[課題トラッカー](https://youtrack.jetbrains.com/issue/KT-87125) に報告してください。

### webpackを使用しないブラウザアプリケーションのサポート {id="support-for-browser-applications-without-webpack"}
<primary-label ref="experimental-opt-in"/>
<secondary-label ref="wasm"/>

以前は、Kotlin/Wasmの `browser {}` 環境では、配布用アプリケーションのバンドルや開発サーバーでの実行にwebpackを使用していました。webpackは主にnpm依存関係をバンドルするために必要ですが、Kotlin/Wasmアプリケーションには通常それらの依存関係がわずかしかありません。また、他のバンドラや独自の設定を使用したい場合もあります。

Kotlin 2.5.0では、ESモジュールと [import maps](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/script/type/importmap) を基盤とした代替モードが導入されました。配布タスクは、コンパイルされたファイルとnpm依存関係を専用ディレクトリにコピーし、import mapを生成します。その結果をそのままデプロイすることも、任意のバンドラでさらに処理することも可能です。このモードを有効にするには、ビルドファイルに以下を追加してください。

```kotlin
import org.jetbrains.kotlin.gradle.ExperimentalWasmDsl
import org.jetbrains.kotlin.gradle.dsl.KotlinBrowserBundler

kotlin {
    @OptIn(ExperimentalWasmDsl::class)
    wasmJs {
        browser(bundler = KotlinBrowserBundler.NONE)
    }
}
```

webpackベースの設定は引き続きデフォルトのままであり、既存のビルドには影響しません。

フィードバックは [YouTrack](https://youtrack.jetbrains.com/issue/KT-87136) にお寄せください。

### ブラウザテスト用の新しいDSL {id="new-dsl-for-browser-testing"}
<primary-label ref="experimental-opt-in"/>
<secondary-label ref="wasm"/>

Kotlin 2.4.20では、非推奨となったKarmaテストランナーの代替として、[Kotlin/JS向けブラウザテスト用の試験的DSL](whatsnew2420.md#a-new-dsl-for-browser-testing) が導入されました。Kotlin 2.5.0では、同じDSLが `wasmJs` ターゲットでも有効になりました。

従来、ブラウザでKotlin/Wasmテストを実行するにはKarmaしか使用できませんでした。新しいDSLを使用すると、Kotlin Gradleプラグインはブラウザドライバおよびディストリビューションマネージャとして [Playwright](https://playwright.dev/) を使用し、Chromium、Firefox、およびWebKit（Safari）のブラウザエンジンをサポートします。ブラウザを手動でインストールする必要はありません。

ブラウザテスト用の新しいDSLを試すには、`wasmJs {}` および `js {}` ターゲットの `browser {}` ブロック内に `test {}` ブロックを追加し、`@OptIn(ExperimentalJsTestDsl::class)` アノテーションでオプトインします。

```kotlin
// build.gradle.kts
import org.jetbrains.kotlin.gradle.ExperimentalJsTestDsl
import kotlin.time.Duration.Companion.seconds

kotlin {
    wasmJs {
        browser {
            @OptIn(ExperimentalJsTestDsl::class)
            test {
                // すべてのブラウザランナーのタイムアウトを設定
                timeout = 30.seconds

                // CI上でのみブラウザをヘッドレスモードで実行
                headless = providers
                    .environmentVariable("CI")
                    .map { it.toBoolean() }
                    .orElse(false)

                // ブラウザランナーを有効化
                chromium()
                firefox()
                webkit()
            }
        }
    }
}
```

同じターゲット内で、新しい `test {}` ブロックを `testTask { useKarma { } }` ブロックと併用することはできません。移行するには、Karmaの設定を削除し、対応するブラウザランナーを有効にしてください。詳細については、[ブラウザでのKotlin/Wasmコードのテスト実行](wasm-run-tests.md) を参照してください。

ブラウザテスト用の新しいDSLは現在活発に開発中です。フィードバックは [YouTrack](https://youtrack.jetbrains.com/issue/KT-87082) にお寄せください。

## Kotlin/JS {id="kotlin-js"}

Kotlin 2.5.0では、`es2020` コンパイルターゲット、npm依存関係用の新しいDSL、Node.jsツールチェーンの改善、および新しいTypeScript生成スキーマが追加されました。

### 新しいES2020ターゲット {id="new-es2020-target"}
<secondary-label ref="js"/>

Kotlin 2.5.0では、Kotlin/JSコンパイラおよびGradleプラグインに `es2020` ターゲットが追加されました。以前は `es5` および `es2015` ターゲットのみが利用可能であり、ES2015をターゲットとする際に `BigInt` などの新しいJavaScript機能を使用するには個別に有効化する必要がありました。ES2020をターゲットとすることで、追加設定なしで `BigInt` を含むECMAScript 2020までのサポートされているすべてのJavaScript機能を使用できます。

新しいターゲットを有効にするには、`compilerOptions {}` ブロックで `target` を `es2020` に設定します。

```kotlin
kotlin {
    js {
        compilerOptions {
            target.set("es2020")
        }
    }
}
```

### npm依存関係を宣言するための新しいDSL {id="new-dsl-for-declaring-npm-dependencies"}
<secondary-label ref="js"/>

Kotlin 2.5.0では、バージョンやローカルパッケージを遅延評価で指定できるオプションを備えた、npm依存関係を直接宣言するための専用DSLが導入されました。

UXの向上に加え、新しいDSLによってプラグインが非推奨の内部Gradle APIに依存しなくなり、Configuration Avoidance（設定回避）が改善され、Kotlin/JSおよびKotlin/Wasmプロジェクトにおける [GradleのIsolated Projects](https://docs.gradle.org/current/userguide/isolated_projects.html) サポートの基盤が整います。

以前は、`npm()` 関数によって作成された依存関係を、Maven依存関係と並んで `implementation(npm("cowsay", "^1.0.0"))` のようにGradle設定（configuration）に渡していました。Gradle設定はMavenリポジトリに公開された依存関係を想定しているため、Gradleはnpmパッケージをどのように処理すべきかを認識していません。以前これらをサポートするには内部のGradle APIが必要であり、設定タイプによる効果の違いもありませんでした（`implementation`、`api`、`compileOnly`、`runtimeOnly` はすべて同一に動作していました）。新しいDSLにより、npm依存関係の解決はGradle設定に依存しなくなります。

新しいDSLを使用すると、ソースセットの `dependencies {}` ブロック内で直接npm依存関係を宣言できます。呼び出す関数によって、生成される `package.json` ファイルのどのフィールドに依存関係が出力されるかが決定されます。

```kotlin
kotlin {
    sourceSets {
        jsMain {
            dependencies {
                // package.jsonのdependenciesに出力
                npm("lodash", "^4.17.21")
                // package.jsonのdevDependenciesに出力
                npmDev("webpack-bundle-analyzer", "^4.10.2")
            }
        }
    }
}
```

npm依存関係をGradle設定に追加すると非推奨警告が表示されるようになり、IDEは設定ラッパーを自動的に削除するクイックフィックスを提供します。他の `package.json` フィールド用の関数は、一貫性を保つために名前が変更されました。

| 非推奨の関数 | 新しい関数 | コメント |
|----------------------------|----------------------|------------------------------------------|
| `devNpm()` | `npmDev()` | |
| `optionalNpm()` | `npmOptional()` | |
| `peerNpm()` | `npmPeer()` | ファイルベースの依存関係はサポートされません。 |

新しい関数はバージョンとして `Provider<String>` を受け取ることができるほか、ローカルパッケージの場所として `File` および `Provider<Directory>` を受け取ることができるため、プラグイン作成者やビルドスクリプトで遅延解決が可能です。

```kotlin
kotlin {
    sourceSets {
        jsMain {
            dependencies {
                npm("my-design-system", file("local-packages/my-design-system"))
                npmDev("webpack-bundle-analyzer", providers.gradleProperty("bundleAnalyzerVersion"))
            }
        }
    }
}
```

コンパイル時に、`commonMain`、`webMain`、`jsMain` など、使用するすべてのソースセットからnpm宣言が収集されるようになりました。`package.json` のフィールドには同じパッケージを1回しか記述できないため、プラグインは重複した宣言を以下のようにマージします。

* 同一の宣言は重複排除されます。
* 同一パッケージに対する異なるバージョン範囲は、`"^1.0.0 >=1.1.0"` のようなnpm共通範囲（intersection range）に結合されます。
* `file:`、`git:`、またはtarballのURLなどの場所指定子はマージできないため、プラグインはすべての競合とそのソースセットを一覧表示する単一の診断情報をレポートします。

詳細については、[npmの依存関係](js-project-setup.md#npm-dependencies) を参照してください。

### 新しいデフォルトNode.jsバージョン {id="new-default-node-js-version"}
<secondary-label ref="js"/>

Kotlin/JSプロジェクトの場合、Kotlin Gradleプラグインはホスト上にNode.js環境を自動的にダウンロードしてインストールします。これまでは、デフォルトでNode.js 24.16.0を使用していました。このバージョンには [証明書セキュリティインシデント](https://emudhra.com/en/post/certificate-security-incident) の影響を受けるeMudhraルート証明書が含まれており、ビルドが侵害された証明書を信頼してしまう状態になっていました。

Kotlin 2.5.0以降、プラグインはデフォルトで影響を受ける証明書が含まれなくなったNode.js 24.22.1を使用します。追加の変更は不要です。Kotlin 2.5.0にアップデートすると、プロジェクトは自動的に新しいデフォルトを採用します。

別のNode.jsバージョンが必要な場合は、サブプロジェクトまたはプロジェクト全体に対して引き続き [明示的に設定](js-project-setup.md#change-node-js-version) できます。

### 新しいNode.jsツールチェーンプロビジョニング {id="new-node-js-toolchain-provisioning"}
<primary-label ref="experimental-opt-in"/>
<secondary-label ref="js"/>

Kotlin 2.5.0では、[GradleのJVMツールチェーン](https://docs.gradle.org/current/userguide/toolchains.html) をモデルにした、Kotlin GradleプラグインがNode.jsをダウンロードしてインストールするための新しい方法であるNode.jsツールチェーンが導入されました。このツールチェーンはビルド全体で共有されるビルドサービス内で実行され、以下の動作を行います。

* Gradle設定やIvyリポジトリを介さず、公式のNode.jsサイトからHTTPS経由で直接ディストリビューションをダウンロードします。
* マシンレベルの `~/.kotlin/toolchains/nodejs` にインストールされるため、各バージョンとプラットフォームは1回だけダウンロードされ、並列実行されている場合でもマシン上のすべてのビルドで再利用されます。
* タスクが実際にNode.js実行可能ファイルを必要とする場合にのみ、オンデマンドでインストールをセットアップします。

以前は、プラグインはルートプロジェクトを通じてNode.jsをセットアップしていました。サブプロジェクトは設定フェーズでこれを使用し、ディストリビューションはプラグインが一時的に追加・削除するアドホックなIvyリポジトリを通じて依存関係として解決されていました。この設計はIsolated Projectsを妨げ、集中管理されたリポジトリ宣言と競合します。

#### Node.jsツールチェーンの有効化 {id="enable-the-node-js-toolchain"}

Node.jsツールチェーンは [試験的（Experimental）](components-stability.md#stability-levels-explained) です。試用するには、`gradle.properties` ファイルでオプトインし、ツールチェーンモードを設定してください。

```properties
# Node.jsディストリビューションをダウンロードしてキャッシュする
kotlin.js.nodeJsToolchainMode=download
```

または、`settings.gradle.kts` ファイル内の `org.jetbrains.kotlin.ecosystem` 設定プラグインを使用して、プロジェクトビルドレベルで有効化および設定することもできます。例えば、カスタムミラーからNode.jsをダウンロードするには以下のように記述します。

```kotlin
plugins {
    id("org.jetbrains.kotlin.ecosystem") version "2.5.0"
}

kotlin {
    toolchainManagement {
        nodeJs {
            toolchainService {
                downloadBaseUrl = "https://my.mirror.example.com/nodejs/dist"
            }
        }
    }
}
```

オフラインビルドなど、ホスト上にすでにインストールされているNode.jsインスタンスを使用するには、代わりに事前インストール済みサービスを選択します。明示的なパスを設定しない場合、プラグインは `PATH` から `node` を使用します。

```kotlin
kotlin {
    toolchainManagement {
        nodeJs {
            toolchainService(PreInstalledNodeJsToolchainService::class) {
                nodeJsExecutable = "/usr/local/bin/node"
            }
        }
    }
}
```

同様の設定は `gradle.properties` からも可能です。

```properties
kotlin.js.nodeJsToolchainMode=preinstalled
kotlin.js.nodeJsToolchainPreinstalledExecutable=/usr/local/bin/node
kotlin.js.nodeJsToolchainInstallationDir=/path/to/installations
kotlin.js.nodeJsToolchainDownloadBaseUrl=https://my.mirror.example.com/nodejs/dist
```

設定はプロジェクトビルドレベルでのみ利用可能であるため、サブプロジェクトが競合するツールチェーンオプションを宣言することはできません。回避策として以前 `repositoriesMode = PREFER_SETTINGS` で手動宣言していたIvyリポジトリがある場合は、削除できるようになりました。

既存のプロジェクトは従来のメカニズムを維持します。`version` や `download = false` などの `NodeJsEnvSpec` 設定は、Kotlin/JSおよびKotlin/Wasmターゲットで引き続き動作します。

#### Node.jsバージョンの選択 {id="select-a-node-js-version"}

Kotlin 2.5.0では、新しいツールチェーンと以前のルートプロジェクトメカニズムの両方でデフォルトのNode.jsバージョンを変更できる `kotlin.defaultNodeJsVersion` Gradleプロパティが追加されました。

```properties
kotlin.defaultNodeJsVersion=24.22.1
```

現在、ツールチェーンは `NodeJsEnvSpec.version` 設定を無視します（この設定は以前のメカニズムでは引き続きサポートされます）。より詳細な制御が必要な場合は、独自の `NodeJsToolchainService` を実装できます。将来のリリースでは、npm依存関係の解決用とテスト実行用で異なるバージョンを選択するなど、操作ごとにNode.jsバージョンを選択できるようにする予定です。

フィードバックは [YouTrack](https://youtrack.jetbrains.com/issue/KT-88882) にお寄せください。

### suspend関数インターフェースの実装に対する新しい診断 {id="new-diagnostic-for-implementing-suspend-function-interfaces"}
<secondary-label ref="js"/>

Kotlin/JSでは、クラスでsuspend関数インターフェースを実装できます。

```kotlin
class BackgroundTask : suspend () -> Unit {
    override suspend fun invoke() {
        println("Running")
    }
}
```

このようなコードは正常にコンパイルされますが、JavaScriptでは完全にはサポートされていません。インスタンスをsuspend関数インターフェースにアップキャストすると、JavaScriptはその値を通常の関数として扱い、呼び出し時にランタイムで `TypeError` がスローされます。

```kotlin
suspend fun execute(task: suspend () -> Unit) {
    // TypeError: task is not a function がスローされる
    task()
}

suspend fun main() {
    // BackgroundTaskをsuspend () -> Unitにアップキャスト
    execute(BackgroundTask())
}
```

この制限をコンパイル時に可視化するため、Kotlin 2.5.0ではsuspend関数インターフェースを実装するすべてのKotlin/JSクラスに対して警告をレポートする診断が導入されました。

ただし、suspend関数インターフェースにキャストせずにインスタンスを直接呼び出すことは有効なユースケースであり、期待どおりに動作します。

```kotlin
suspend fun main() {
    val task = BackgroundTask()
    task.invoke()  // 正しく動作する
    task()         // 正しく動作する
}
```

コンパイラはすべての同様のケースに対して診断をレポートするため、キャストが含まれないことが確実な場合は警告を抑制（サプレス）できます。

```kotlin
@Suppress("IMPLEMENTING_SUSPEND_FUNCTION_INTERFACE")
class BackgroundTask : suspend () -> Unit {
    override suspend fun invoke() {
        println("Running")
    }
}
```

そうでない場合は、代わりに通常のメソッドを持つ通常のクラス、またはsuspendラムダを使用してください。

フィードバックは [YouTrack](https://youtrack.jetbrains.com/issue/KT-64821) にお寄せください。

### 新しいTypeScript生成スキーマ {id="new-typescript-generation-schema"}
<secondary-label ref="js"/>

Kotlin 2.5.0では、TypeScriptの生成が刷新されました。JS IRコンパイラから直接宣言を生成する代わりに、独立したAnalysis APIを使用するようになりました。この変更により、以下の2つの新機能が導入可能になりました。

* [Kotlin型エイリアスのTypeScriptへのエクスポート](#export-kotlin-type-aliases-to-typescript)
* [TypeScript宣言ファイルへのKDocコメントのエクスポート](#export-of-kdoc-comments-to-typescript-declaration-files)

新しいTypeScriptスキーマはデフォルトで有効になっています。問題が発生した場合は、`gradle.properties` ファイルに以下を追加することで無効にできます。

```properties
kotlin.js.generateRichTypeScriptDeclarations=false
```

新しいTypeScript生成スキーマを無効にすると、KDocおよび型エイリアスのエクスポートは利用できなくなります。

#### Kotlin型エイリアスのTypeScriptへのエクスポート {id="export-kotlin-type-aliases-to-typescript"}
<primary-label ref="experimental-general"/>
<secondary-label ref="js"/>

参照先の型がエクスポート可能である限り、[型エイリアス](type-aliases.md) に [`@JsExport`](js-to-kotlin-interop.md#jsexport-annotation) アノテーションを付与できるようになりました。コンパイラは対応するTypeScript型エイリアスを生成するため、長い基底型を繰り返す代わりにKotlinとTypeScriptで同じ短い名前を使用できます。

```kotlin
// Kotlin
@JsExport
class Product(val id: String, val title: String)

@JsExport
typealias Catalog = Array<Product>

@JsExport
fun firstProduct(catalog: Catalog): Product = catalog.first()
```

生成された宣言ファイルでは、`Catalog` という名前が保持されます。

```typescript
// TypeScript
declare type Catalog = Array<Product>;
declare function firstProduct(catalog: Catalog): Product;
```

詳細については、[`@JsExport` アノテーション](js-to-kotlin-interop.md#jsexport-annotation) を参照してください。

#### TypeScript宣言ファイルへのKDocコメントのエクスポート {id="export-of-kdoc-comments-to-typescript-declaration-files"}
<primary-label ref="experimental-opt-in"/>
<secondary-label ref="js"/>

Kotlin 2.5.0では、エクスポートされたKotlin宣言から生成された `.d.ts` 宣言ファイルへ [KDoc](kotlin-doc.md) コメントをコピーするオプションが導入されました。

以前は、宣言ファイルの生成中にすべてのドキュメントコメントが失われていたため、エクスポートされたAPIにはTypeScript上での説明がありませんでした。新しいオプションを有効にすると、TypeScriptライブラリのユーザーは、Kotlinユーザーと同じ説明、パラメータ解説、サンプルをIDEで確認できるようになります。

オプトインするには、`build.gradle.kts` ファイルに `-Xexport-kdoc` コンパイラオプションを追加してください。

```kotlin
kotlin {
    js {
        compilations.all {
            compileTaskProvider.configure {
                compilerOptions {
                    freeCompilerArgs.add("-Xexport-kdoc")
                }
            }
        }
    }
}
```

例えば、以下のようにドキュメント化されたKotlin宣言があるとします。

```kotlin
// Kotlin
/**
* Calculates the total price of the given products.
*
* @param products The products to sum up.
* @return The total price in cents.
*/
@JsExport
fun totalPrice(products: Array<Product>): Int = products.sumOf { it.price }
```

`.d.ts` 宣言ファイルを生成する際、ドキュメントが保持されるようになります。

```typescript
// TypeScript
/**
* Calculates the total price of the given products.
*
* @param products The products to sum up.
* @return The total price in cents.
*/
declare function totalPrice(products: Array<Product>): number;
```

フィードバックは [YouTrack](https://youtrack.jetbrains.com/issue/KT-56493) にお寄せください。

### Definitely non-nullable型へのキャストのサポート {id="support-for-casts-to-definitely-non-nullable-types"}
<secondary-label ref="js"/>

Kotlin 2.5.0では、Kotlin/JSにおいて `T & Any` などの [Definitely non-nullable型](generics.md#definitely-non-nullable-types) へのキャストがサポートされるようになり、この挙動がKotlin/JVMおよびKotlin/Nativeと統一されました。

以前は、Kotlin/JSで `null` を非null型にキャストすると `ClassCastException` がスローされていたため、共通コードがJS上で異なる動作をする可能性がありました。今後は、`null` 値のキャスト失敗時には `NullPointerException` がスローされます。

```kotlin
fun <T> castToNonNull(value: T) = value as (T & Any)

fun main() {
    // NullPointerExceptionがスローされる
    castToNonNull<String?>(null)
}
```

この新しい挙動はデフォルトで有効になっています。破壊的変更となるため、このようなキャストで `ClassCastException` をキャッチしているコードがある場合はアップデートしてください。

### TypeScriptの `unknown` として型をエクスポート {id="export-types-as-typescript-unknown"}
<primary-label ref="experimental-opt-in"/>
<secondary-label ref="js"/>

Kotlin 2.5.0では、コンパイラが `.d.ts` 宣言ファイルにおいて、`dynamic`、`Any`、および暗黙的にエクスポートされた型に対してTypeScriptの [`unknown`](https://www.typescriptlang.org/docs/handbook/release-notes/typescript-3-0.html#new-unknown-top-type) 型を生成できるようになり、型安全性が向上しました。

以前は、このような宣言はTypeScript側で `any` として現れていました。これにより型チェックが無効化され、安全でない使用が見逃されていました。`unknown` 型を使用すると、TypeScriptは使用前に値を絞り込むことをユーザーに要求するため、エラーが実行時ではなくコンパイル時に表面化します。

オプトインするには、`build.gradle.kts` ファイルに `-Xdts-use-unknown-instead-of-any` コンパイラオプションを追加してください。

```kotlin
kotlin {
    js {
        compilations.all {
            compileTaskProvider.configure {
                compilerOptions {
                    freeCompilerArgs.add("-Xdts-use-unknown-instead-of-any")
                }
            }
        }
    }
}
```

例えば、`@JsExport` でアノテーションされた以下のKotlin宣言を考えてみます。

```kotlin
// Kotlin
@JsExport
fun parseConfig(raw: dynamic): Any = raw
```

これにより、以下のTypeScript宣言が生成されるようになります。

```typescript
// TypeScript
declare function parseConfig(raw: unknown): unknown;
```

この変更は生成される宣言に影響を与えるため、ライブラリのユーザーは明示的な型チェックを追加する必要がある場合があります。

フィードバックは [YouTrack](https://youtrack.jetbrains.com/issue/KT-49791) にお寄せください。

### 整数ゼロ除算のチェック {id="check-for-integer-division-by-zero"}
<primary-label ref="experimental-general"/>
<secondary-label ref="js"/>

Kotlin 2.5.0では整数のゼロ除算に対する新しいチェックが導入され、操作時に `ArithmeticException` エラーがスローされるようになりました。これにより、Kotlin/JVMおよびKotlin/Nativeコンパイラがこのようなケースを処理する方法と挙動が一貫したものになります。

以前は、JavaScriptが `1 / 0` を `Infinity` と評価し、コンパイラがビット演算を使用して結果を切り捨てていたため、Kotlin/JSはゼロ除算時に暗黙的に `0` を返していました。その結果、共通コードがJS上で異なる結果を生み出す可能性があり、エラーも表面化しませんでした。

この新しいチェックは [試験的（Experimental）](components-stability.md#stability-levels-explained) です。オプトインするには、`build.gradle.kts` ファイルに `-Xinteger-division-check` コンパイラオプションを追加してください。

```kotlin
kotlin {
    js {
        compilations.all {
            compileTaskProvider.configure {
                compilerOptions {
                    freeCompilerArgs.add("-Xinteger-division-check")
                }
            }
        }
    }
}
```

このチェックはすべての整数除算に比較処理を追加するため、わずかな実行時オーバーヘッドが生じます。

フィードバックは [YouTrack](https://youtrack.jetbrains.com/issue/KT-17719) にお寄せください。

## Gradle {id="gradle"}

Kotlin 2.5.0は、Gradle 8.14から9.8.1までと完全に互換性があります。最新のGradleリリースまでのGradleバージョンを使用することもできます。ただし、その場合は非推奨の警告が発生する可能性があり、一部の新しいGradle機能が動作しない可能性があることに留意してください。

### サポートされる最小AGPバージョンが8.8.2に引き上げ {id="minimum-supported-agp-version-bumped-to-8-8-2"}
<secondary-label ref="gradle"/>

Kotlin 2.5.0以降、サポートされる最小のAndroid Gradleプラグイン（AGP）バージョンは8.8.2になります。

### 新しいKotlin設定プラグイン {id="new-kotlin-settings-plugin"}
<secondary-label ref="gradle"/>

Kotlin 2.5.0では、Gradle向けの新しいKotlin設定プラグインが導入されました。このプラグインは、親Gradleプロジェクトとサブプロジェクト間で共通の設定を行う作業を簡素化します。

初期バージョンでは、試験的な [NodeJSツールチェーンサービス](#new-node-js-toolchain-provisioning) のみをサポートしています。将来のKotlinリリースで、より多くの機能のサポートが追加される予定です。

Kotlin設定プラグインを使用するには、`settings.gradle(.kts)` ファイルに以下を追加してください。

<tabs group="build-script">
<tab title="Kotlin" group-key="kotlin">

```kotlin
plugins {
    id("org.jetbrains.kotlin.ecosystem") version "2.5.0"
}
```

</tab>
<tab title="Groovy" group-key="groovy">

```groovy
plugins {
    id('org.jetbrains.kotlin.ecosystem') version '2.5.0'
}
```

</tab>
</tabs>

### 未使用の戻り値チェッカー用の新しいDSLプロパティ {id="new-dsl-properties-for-the-unused-return-value-checker"}
<primary-label ref="experimental-opt-in"/>
<secondary-label ref="gradle"/>

Kotlin 2.5.0では、[未使用の戻り値チェッカー](unused-return-value-checker.md) を設定するための `returnValueCheckerMode` および `returnValueCheckerModeForTests` Gradle DSLプロパティが導入されました。

`returnValueCheckerMode` プロパティは、メインのソースセットに対してチェッカーが使用するモードを制御します。`returnValueCheckerModeForTests` を使用すると、メイン以外のソースセットに対して個別にチェッカーを設定できます。例えば、大規模なプロジェクトで段階的に導入する際に、テスト向けにはチェッカーを無効化するといったことが可能です。

`returnValueCheckerModeForTests` プロパティを設定しない場合、`returnValueCheckerMode` プロパティの値が使用されます。

チェッカーが使用するモードを変更するには、`build.gradle.kts` ファイルに以下を追加してください。

```kotlin
import org.jetbrains.kotlin.gradle.ExperimentalKotlinGradlePluginApi
import org.jetbrains.kotlin.gradle.dsl.ReturnValueCheckerMode

@OptIn(ExperimentalKotlinGradlePluginApi::class)
kotlin {
    // メインソースセットにはFullモードを使用
    returnValueCheckerMode = ReturnValueCheckerMode.Full

    // メイン以外のソースセットにはチェッカーを無効化
    returnValueCheckerModeForTests = ReturnValueCheckerMode.Disabled
}
```

## ビルドツールAPI（Build tools API） {id="build-tools-api"}

Kotlin 2.5.0では、Kotlin GradleプラグインがKotlin/JS、Kotlin/Wasm、およびKotlinメタデータターゲットに対して、デフォルトでビルドツールAPI（BTA）を使用するようになりました。また、BTAはビルドセッション全体でコンパイラキャッシュを保持するようになりました。

### Kotlin/JS、Kotlin/Wasm、Kotlinメタデータでデフォルト有効化 {id="kotlin-js-kotlin-wasm-kotlin-metadata-enabled-by-default"}

Kotlin 2.4.20で、BTAが [Kotlin/JS、Kotlin/Wasm、およびKotlinメタデータで利用可能になりました](whatsnew2420.md#support-for-kotlin-js-kotlin-wasm-and-kotlin-metadata)。

Kotlin 2.5.0では、Kotlin GradleプラグインにおけるKotlin/JS、Kotlin/Wasm、およびKotlinメタデータターゲットがデフォルトでBTAを使用するようになりました。

この変更で問題が発生した場合は、以下のGradleプロパティを使用してターゲットごとに無効化できます。

```properties
kotlin.wasm.runViaBuildToolsApi=false
kotlin.js.runViaBuildToolsApi=false
kotlin.metadata.runViaBuildToolsApi=false
```

### コンパイラキャッシュがビルドセッション全体で保持されるように {id="compiler-caches-persist-for-the-entire-build-session"}

Kotlin 2.5.0以降、BTA（ひいてはKotlin Gradleプラグイン）はビルドセッション全体でコンパイラキャッシュを保持するようになりました。以前は、セッション内の各ビルド操作の後にキャッシュをクリアしていました。

この変更によりコンパイルが高速化されますが、ビルドセッション中のメモリ消費量はわずかに増加します。Ktorプロジェクトでのベンチマークでは、この変更によってコンパイルが5〜10%高速化されました（以前の平均22秒に対して平均20秒）。ベンチマークでは、Kotlin/NativeがKotlinデーモンを使用しないため、Kotlin/Native以外のすべての `compile*` タスクを実行しました。

その結果プロジェクトでメモリ不足が発生する場合は、[Kotlinデーモンのヒープサイズを増やしてください](kotlin-daemon.md#memory-management)。

問題が発生した場合は、[YouTrack](https://kotl.in/issue) に報告してください。

## Kotlinコンパイラ {id="kotlin-compiler"}

Kotlin 2.5.0では、`klib` コンパイル中の関数インライン化にさらなる改善が施され、型推論のパフォーマンスが向上しました。

### klibコンパイル時における一貫したクロスモジュール関数インライン化 {id="consistent-cross-module-function-inlining-during-klib-compilation"}
<secondary-label ref="compiler"/>

Kotlin 2.4.0では、`klib` コンパイル時における [Kotlin/Native、Kotlin/JS、Kotlin/Wasm間での一貫したモジュール内関数インライン化](whatsnew24.md#consistent-intra-module-function-inlining-during-klib-compilation) が有効化されました。異なるKotlinプラットフォーム間で一貫した関数インライン化を行うことで、互換性の保証を維持しやすくなります。

Kotlin 2.4.0では、プロジェクト内のすべてのインライン関数が一貫してインライン化されるようにする、`klib` コンパイル中の**クロスモジュール（cross-module）**インライン化のサポートも導入されました。Kotlin 2.5.0では、クロスモジュールインライン化がデフォルトで有効になっています。

この機能で予期しない問題が発生した場合は、以下のコマンドラインコンパイラオプションを使用して無効にできます。

```bash
-Xklib-ir-inliner=disabled
```

フィードバックの共有や問題の報告は [YouTrack](https://kotl.in/issue) にお寄せください。

### GradleおよびMavenプロジェクト向けのコンパイラ参照インデックス {id="compiler-reference-index-for-gradle-and-maven-projects"}
<secondary-label ref="compiler"/>

Kotlin 2.5.0以降、Kotlin GradleプラグインおよびMavenプラグインは、デフォルトでコンパイラ参照インデックス（CRI: Compiler Reference Index）を生成するようになりました。このインデックスにより、大規模なリポジトリにおけるIntelliJ IDEAの検索機能が効率化され、最も遅い検索の所要時間が短縮されます。

従来、宣言の使用箇所を見つけるために、IntelliJ IDEAはプロジェクト内のその宣言の名前を含むすべてのファイルを解析していました。この検索には、同じ名前の無関係な宣言を参照しているファイルも含まれていました。今後は、Kotlinコンパイラがビルド中にどのファイルがどの宣言を参照しているかを記録し、このデータをCRIとして保存します。IntelliJ IDEAはこのインデックスを使用して、使用箇所が含まれ得ないファイルを検索から除外します。これは検索結果には影響しませんが、検索を大幅に高速化できます。ベンチマークによると、プロジェクトの規模に応じて検索時間が最大78.7%短縮されることがあります。

KotlinはKotlin/JVMコンパイルでのみCRI生成をサポートしています。CI上で実行されるビルドを除き、デフォルトで有効になっています。したがって、マルチプラットフォームプロジェクトでのCRIの適用範囲はJVMターゲットに限定されます。Mavenプロジェクトでは、CRI生成に [インクリメンタルコンパイル](maven-kotlin-compiler.md#enable-incremental-compilation) も必要です。

CRIの生成を明示的に有効または無効にするには、`kotlin.compiler.generateCompilerRefIndex` Gradleプロパティを `true` または `false` に設定してください。

### 型推論パフォーマンスの向上 {id="improved-type-inference-performance"}
<primary-label ref="experimental-general"/>
<secondary-label ref="compiler"/>

Kotlin 2.5.0では、型推論中に生成される制約（constraints）の数を減らすことで、コンパイラのパフォーマンスが向上しました。以前は、複雑なジェネリクスコードが過剰な制約を生成し、コンパイルやIDE解析がハングすることがありました。この変更は、特定のコーナーケース（特にビルダー推論や、特異な境界を持つ複雑なプラットフォーム型が関わるケース）における型推論に影響を与える可能性があります。その結果、コンパイラが異なる型を推論したり、異なるオーバーロードを選択したり、異なる診断をレポートしたりすることがあります。これらの差異は、本改善の一環として想定されているものです。

この機能はデフォルトで有効になっています。以前の型推論の挙動に戻すには、`-XXLanguage:-EliminateSecondKindIncorporation` コンパイラオプションを使用してください。

フィードバックは [YouTrack](https://youtrack.jetbrains.com/issue/KT-85879) にお寄せください。

## Kotlinコンパイラプラグイン {id="kotlin-compiler-plugins"}

Kotlin 2.5.0では、LombokコンパイラプラグインのKotlinクラスに対するサポートが向上し、kaptプラグインに試験的なJavaスタブ直接生成スキームが導入されました。

### Lombok: Kotlinクラスのサポート向上 {id="lombok-improved-support-for-kotlin-classes"}

Kotlin 2.5.0では、LombokコンパイラプラグインによるKotlinクラスのサポートが拡張され、プラグインの安定性ステータスが [ベータ（Beta）](components-stability.md#stability-levels-explained) に近づきました。以下の機能が含まれます。

* **単一のKotlinクラスに対する複数のアノテーション**: 同じKotlinクラス上で複数のLombokアノテーションを組み合わせることができるようになりました。複数のアノテーションがコンパニオンオブジェクト内に宣言を生成する場合、プラグインはそれらを単一のコンパニオンオブジェクトにマージします。
* **Kotlinクラスに対するアクセスレベルの強制**: （例えば `@Log` や `@NoArgsConstructor` 上の）`AccessLevel.PROTECTED` がKotlinの `protected` 可視性にマッピングされ、生成された宣言にはアノテーションが付与されたクラスとそのサブクラス内からのみアクセスできるようになります。Kotlinにはパッケージプライベート可視性がないため、`AccessLevel.MODULE` や `AccessLevel.PACKAGE` を使用するとコンパイラエラーがレポートされるようになりました。
* **Java互換の `@EqualsAndHashCode` セマンティクス**:
  * **`canEqual()` による対称的な階層等価性**: open、abstract、sealedクラス、およびAny以外のスーパータイプを持つクラスに対して、プラグインは `equals()` や `hashCode()` と並んで `canEqual()` 関数を生成し、サブクラス間での等価性チェックの対称性を維持します。
  * **nullの明確なハッシュ値**: 生成された `hashCode()` 関数はnullプロパティに専用の定数を割り当て、0や空文字列などのゼロハッシュ値とのハッシュ衝突を防止します。
* **`lombok.fieldDefaults.defaultPrivate` のサポート**: `lombok.config` 設定ファイルで `lombok.fieldDefaults.defaultPrivate` オプションが `true` に設定されている場合、プラグインは明示的な可視性修飾子のないJavaフィールドをprivateとして扱い、Kotlinコードが生成されたゲッターとセッターを介してアクセスするようにします。

```kotlin
import lombok.AccessLevel
import lombok.EqualsAndHashCode
import lombok.NoArgsConstructor
import lombok.extern.slf4j.Slf4j

@Slf4j(access = AccessLevel.PROTECTED)
@NoArgsConstructor(staticName = "empty", force = true)
@EqualsAndHashCode
open class Message(val id: Int?, val text: String) {
    fun logCreation() {
        log.info("Message $id: $text")
    }
}
```

これらのアップデートは、以下のようなLombokアノテーションをKotlinクラスに直接適用するサポートを導入したKotlin 2.4.20の変更に基づいています。

* `@NoArgsConstructor`
* `@ToString`
* `@EqualsAndHashCode`
* `lombok.extern` パッケージのロガーアノテーション（`@Slf4j`、`@Log`、`@CommonsLog`、`@Flogger`、`@JBossLog`、`@Log4j`、`@Log4j2`、および `@XSlf4j`）

詳細および設定オプションについては、[Lombokプラグインのドキュメント](lombok.md) を参照してください。

### kapt: Javaスタブ生成の新しいスキーム {id="kapt-new-scheme-for-generating-java-stubs"}
<primary-label ref="experimental-opt-in"/>
<secondary-label ref="compiler"/>

Javaスタブを生成するために、[kapt](kapt.md) コンパイラプラグインは現在、中間表現としてJCTree APIを使用しています。このAPIは後方互換性を保証しておらず、特に型に関して正しいスタブの生成を複雑にしています。

Kotlin 2.5.0では、Javaソースを直接書き出す新しいスタブ生成スキームが導入されました。新しい直接（direct）スキームを試すには、`stubGenerationScheme` オプションを設定してください。

<tabs group="build-script">
<tab title="Gradle" group-key="kotlin">

```kotlin
import org.jetbrains.kotlin.gradle.dsl.KaptStubGenerationScheme

kapt {
    stubGenerationScheme = KaptStubGenerationScheme.DIRECT
}
```

</tab>
<tab title="Maven" group-key="maven">

```xml
<configuration>
    <stubGenerationScheme>direct</stubGenerationScheme>
</configuration>
```

</tab>
<tab title="CLI" group-key="command-line">

```bash
-Kapt-stub-generation-scheme=direct
```

</tab>
</tabs>

新しいオプションは [試験的（Experimental）](components-stability.md#stability-levels-explained) であり、JCTreeスキームが引き続きデフォルトのままです。将来のリリースでは、`direct` をデフォルトのスキームにし、`JCTree` への依存を段階的に非推奨にする予定です。

フィードバックは課題トラッカーである [YouTrack](https://kotl.in/issue) にお寄せください。

## 破壊的変更と非推奨 {id="breaking-changes-and-deprecations"}

このセクションでは、重要な破壊的変更と非推奨事項を取り上げます。完全な概要については、[互換性ガイド](compatibility-guide-25.md) を参照してください。

* Kotlin 2.5.0では、Kotlinコンパイラの実行に必要な最小JDKバージョンをJDK 8からJDK 17へ引き上げる次のステップとして、コンパイルエラーが導入されました。開発をスピードアップし、より新しいJavaバージョンを必要とする新しいライブラリにコンパイラがアクセスできるようにするために、必要な最小JDKを引き上げています。JDK 17には長いサポート期間があり、より新しいバージョンのGradleおよびMavenとの互換性を維持するのにも役立ちます。このエラーは `-Xallow-pre-17-runtime-jdk` コンパイラオプションを使用して回避できます。このオプションは、JDK 17が必須となるKotlin 2.5.20で削除される予定です。

  プロジェクトのアップグレードで問題が発生した場合は、[YouTrack](https://kotl.in/issue) で経験を共有するか、Kotlin Slackで開発者に直接連絡してください。[招待をリクエスト](https://surveys.jetbrains.com/s3/kotlin-slack-sign-up?_gl=1*ju6cbn*_ga*MTA3MTk5NDkzMC4xNjQ2MDY3MDU4*_ga_9J976DJZ68*MTY1ODMzNzA3OS4xMDAuMS4xNjU4MzQwODEwLjYw) して [#compiler](https://kotlinlang.slack.com/archives/C7L3JB43G) チャンネルに参加できます。
* Kotlin 2.5.0以降、[GitHub Releases](https://github.com/jetbrains/kotlin/releases) および [Maven Central](https://repo.maven.apache.org/maven2/org/jetbrains/kotlin/kotlin-native-prebuilt/) 上のKotlin/Native事前ビルド済みアーカイブは、同じ命名規則 `kotlin-native-prebuilt-<version>-<platform>` に従います。Kotlin 2.6.0以降、Kotlin/Nativeはこの命名規則のみを使用するようになります。GitHubからこれらのアーティファクトを直接ダウンロードするスクリプトがある場合は、新しいアーカイブ名を使用するように更新してください。
* Kotlin 2.5.0以降、コンパイラは [`-language-version=2.0` または `-language-version=2.1` をサポートしなくなりました](compatibility-guide-25.md#drop-support-for-language-version-2-0)。
* Kotlin 2.5.0以降、Android Gradleプラグイン（AGP）との直接連携は無条件で非推奨になりました。AGP 8.xを含め、使用しているAGPバージョンに関係なく非推奨警告が表示されます。
  * `kotlin-android` プラグインを使用している場合は、AGP 9.0以降にアップデートし、代わりに [組み込みのKotlinサポート](https://developer.android.com/build/migrate-to-built-in-kotlin) を使用してください。
  * Kotlin Multiplatformプロジェクトで、`com.android.application` および `com.android.library` プラグインとともに `androidTarget` ブロックを使用している場合は、AGP 9.0以降にアップデートしてください。ライブラリモジュールの場合は、[Androidターゲット向けのGoogleプラグイン](https://kotlinlang.org/docs/multiplatform/multiplatform-compatibility-guide.html#migrate-to-google-s-plugin-for-android-targets) に移行し、`androidTarget` ブロックの名前を `android` に変更してください。
* Kotlin 2.5.0では、Kotlin/Wasmの外部インターフェース（external interfaces）内のコンパニオンオブジェクトに対して、コンパイラが個別の `COMPANION_OBJECT_IN_EXTERNAL_INTERFACE` エラーをレポートするようになりました。コンパニオンオブジェクトに対して `NESTED_CLASS_IN_EXTERNAL_INTERFACE` を抑制している場合は、抑制対象を `COMPANION_OBJECT_IN_EXTERNAL_INTERFACE` に変更してください。このようなコンパニオンオブジェクトを参照すると、空のJavaScriptオブジェクトが生成されます。この挙動を維持するには、インターフェースに `@JsName("Object")` のアノテーションを付与してください。
* `watchosArm32` Kotlin/Nativeターゲットの非推奨レベルがエラーに引き上げられました。
* 非推奨の `macosX64`、`tvosX64`、および `watchosX64` ターゲットを処理する際、コンパイラがエラーを出力するようになりました。
* Kotlin 2.5.0以降、Android NDKターゲットである `androidNativeArm32`、`androidNativeArm64`、`androidNativeX86`、および `androidNativeX64` が非推奨になりました。これらはしばらくの間活発に開発されておらず、ユーザーベースも小さいためです。すべてのAndroid NDKターゲットを段階的に非推奨にし、最終的にKotlin 2.5.0〜2.6.0のリリースサイクル中にサポートを削除する予定です。
* Kotlin 2.5.0以降、コンパイラは1.6.0より前のコンパイラバージョン（ABIバージョン1.5.0以前）で生成された `klib` アーティファクトを読み込めなくなりました。プロジェクトがそのようなアーティファクトに依存している場合は、ライブラリを更新するか、サポートされているコンパイラバージョンで再コンパイルしてください。

  この変更は互換性の保証には影響しません。klibベースのコンパイラ（Kotlin/Native、Kotlin/JS、およびKotlin/Wasm）は、コンパイラバージョン1.9.20以降に対する [`klib` アーティファクトの後方互換性](kotlin-evolution-principles.md#kotlin-klib-binaries) を引き続き保証します。

## セキュリティ脆弱性の修正 {id="security-vulnerability-fixes"}

> Kotlinとそのエコシステム全体のセキュリティ修正を一箇所で追跡するには、新しい [Kotlin Security Newsletter](https://kotlinlang.org/security-newsletter/) を購読してください。
> 詳細については、こちらの [ブログ記事](https://blog.jetbrains.com/kotlin/2026/11/introducing-the-kotlin-security-newsletter/) を参照してください。
>
{style="note"}

Kotlin 2.5.0における対応：

* 4件のセキュリティ問題を修正しました。詳細については、[セキュリティ情報（Security Bulletin）](https://www.jetbrains.com/privacy-security/issues-fixed/?product=Kotlin) を参照してください。通常、リリース日の数日後にセキュリティ情報を公開します。
* 既知の脆弱性に対処するため、7つのサードパーティ依存関係を更新しました。詳細については、[GitHub上のリリース情報](https://github.com/JetBrains/kotlin/releases/tag/v2.5.0) を参照してください。

## ドキュメントのアップデート {id="documentation-updates"}

Kotlinエコシステムにおいて以下のドキュメント変更を行いました。

* [Kotlin Toolchainを使用したKotlin Multiplatformアプリケーションの作成と公開](https://kotlinlang.org/docs/multiplatform/kotlin-toolchain.html)
  – マルチプラットフォームアプリの構築と公開に関する新しいチュートリアルを追加。
* [Jetpack ComposeアプリのKotlin Multiplatformへの移行](https://kotlinlang.org/docs/multiplatform/migrate-from-android.html)
  – AGP 9.1.1を使用したAndroidアプリの移行に関するチュートリアルを更新。
* Compose Multiplatformのアップデート:
  * [PDFファイルの表示](https://kotlinlang.org/docs/multiplatform/compose-pdf.html) – Compose MultiplatformアプリでPDFドキュメントをレンダリングする方法を解説。
  * [コンテンツの共有](https://kotlinlang.org/docs/multiplatform/compose-share-feature.html) – 各プラットフォームのネイティブ共有機能を使用してアプリからコンテンツを共有する方法を解説。
  * [WebGLとの相互運用性](https://kotlinlang.org/docs/multiplatform/compose-webgl-interop.html) – Web向けCompose MultiplatformとWebGLコンテンツを組み合わせる方法を解説。
  * [AppCDSとAOTによる起動時間の改善](https://kotlinlang.org/docs/multiplatform/compose-native-distribution.html#improving-startup-time-with-appcds-and-aot)
    – AppCDSと事前（AOT: Ahead-Of-Time）コンパイルを使用してデスクトップアプリの起動を高速化する方法を解説。
  * コンテンツに合わせたComposeビューのサイズ調整 – [SwiftUI](https://kotlinlang.org/docs/multiplatform/compose-swiftui-integration.html#size-compose-views-to-fit-their-content) や [UIKit](https://kotlinlang.org/docs/multiplatform/compose-uikit-integration.html#size-compose-views-to-fit-their-content) にComposeビューを埋め込む際に、自動的にサイズを調整する方法を解説。
  * [タブナビゲーションとキーボードフォーカス](https://kotlinlang.org/docs/multiplatform/compose-desktop-tabbing.html) – デスクトップ向けCompose Multiplatformでキーボードフォーカスとタブナビゲーションを管理する方法を解説。
  * [画像とアプリ内アイコン](https://kotlinlang.org/docs/multiplatform/compose-desktop-images.html) – デスクトップ向けCompose Multiplatformで画像やアイコンを扱う方法を解説。
* [Kotlinバックエンド開発に関するFAQ](jvm-backend-faq.md) – Mavenを使用したKotlinバックエンドアプリケーションの構築、テスト、リリースに関するよくある質問と回答を掲載。
* [`kotlin-jpa`](kotlin-jpa-plugin.md) および [`kotlin-spring`](kotlin-spring-plugin.md) コンパイラプラグイン – JPAおよびSpring向けにKotlinプロジェクトを設定する方法を解説。
* [KotlinからJavaを呼び出す](java-interop.md) – ガイダンスを更新し、KotlinからJavaコードを呼び出す方法を解説。
* [KotlinとAI](kotlin-with-ai.md) – Kotlinを使用したAI搭載アプリケーションの構築方法や、Kotlin開発を支援するためのAIの活用法を紹介。
* [Kotlin開発向けAIツール](ai-for-development.md) – インタラクティブ開発向けのAIツール、AIエージェント、JetBrains Airを含む大規模エージェントオーケストレーションを解説。
* [Kotlin AIスキル](kotlin-ai-skills.md) – AIエージェントがKotlin固有のタスクをより確実に実行できるようにするための再利用可能な指示を紹介。
* [Swiftエクスポートを使用したSwiftとの相互運用性](native-swift-export.md) – 最新のSwiftエクスポート機能を確認し、KotlinコードをSwiftからイディオマティックに呼び出す方法を解説。
* [Kotlin/JSプロジェクトのセットアップ](js-project-setup.md) および [Kotlin/JSでのテストの実行](js-running-tests.md) – ブラウザの設定方法およびブラウザテスト用の新しいDSLの使用方法を解説。
* [Kotlin/JSコンパイラの機能](js-ir-compiler.md) – Kotlin/JSコンパイラがパフォーマンス、サイズ、開発速度のためにコードをどのように最適化するかを解説。
* [リフレクション](reflection.md) – 実行時にプログラムの構造をインスペクトして、プロパティの読み取り、関数の呼び出し、インスタンスの作成を行う方法を解説。
* [Enumクラス](enum-classes.md) – Kotlinのenumクラスを使用するタイミングと方法を解説。
* [非同期制御フローとサスペンディング関数](async-programming.md) – 非同期制御フローに対するさまざまなアプローチを探求し、サスペンディング関数によってそれをシーケンシャルなスタイルで表現する方法を解説。
* [コルーチンとフロー – チュートリアル](coroutines-and-flows-tutorial.md) – Kotlinのコルーチンとフローの基礎を学びながら、記事読み込みアプリケーションを作成。
* [KSPがKotlinコードをモデル化する方法](ksp-kotlin-model.md) – プロセッサがナビゲートできるシンボルの階層として、KSPがソースコードをどのように表現するかを解説。
* シリアライゼーションフォーマット – [カスタムシリアライゼーションフォーマットの作成](https://kotlinlang.org/docs/serialization-custom-formats.html) 方法と、[CBOR](https://kotlinlang.org/docs/serialization-cbor.html) および [ProtoBuf](https://kotlinlang.org/docs/serialization-protobuf.html) フォーマットの扱い方を解説。
* Ktorのアップデート:
  * [HTTP/3サポート](https://ktor.io/docs/server-http3.html) – KtorアプリケーションをHTTP/3経由で提供する方法を解説。
  * [型安全な認証](https://ktor.io/docs/server-typed-auth.html) および [型安全なセッション認証](https://ktor.io/docs/server-typed-session-auth.html) – 型安全な認証APIを使用してルートを保護する方法を解説。
  * [型安全なOAuth 2.0フロー](https://ktor.io/docs/server-oauth2-flows.html) – 型安全なAPIを使用してKtorサーバーにOAuth 2.0フローを実装する方法を解説。
  * [OpenID Connect](https://ktor.io/docs/server-oidc.html) – KtorでOpenID Connectを使用してユーザーを認証する方法を解説。
* Exposedのアップデート:
  * [JDBC DAOからR2DBC DAOへの移行](https://www.jetbrains.com/help/exposed/migrating-from-jdbc-to-r2dbc-dao.html)
    – DAOコードをJDBCからR2DBCへ移行する方法を解説。
  * [DAO CRUD操作](https://www.jetbrains.com/help/exposed/dao-crud-operations.html) – DAOのトピックにJDBCと並んでR2DBC固有のサンプルを追加。