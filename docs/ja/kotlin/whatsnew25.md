[//]: # (title: Kotlin 2.5.0 の新機能)

<show-structure depth="1"/>

<web-summary>新言語機能、標準ライブラリ、JVM、Native、Wasm、JS、Gradle、BTA、Kotlin コンパイラの更新を網羅した Kotlin 2.5.0 リリースノートをご覧ください。</web-summary>

_[公開日: 2026年12月2日](releases.md#release-history)_

Kotlin 2.5.0 がリリースされ、[Kotlin/Wasm が安定版（Stable）になりました](#kotlin-wasm-is-stable)！主なハイライトは以下のとおりです。

* **言語**: [`only-syntax` モードでの名前ベースの分解宣言の安定化、未使用の戻り値チェッカー、およびコンパイル時定数の改善](#stable-language-features)。
* **標準ライブラリ**: [`if` 式を使用した一般的なパターンを簡素化する新しい実験的関数](#new-functions-for-simplifying-common-patterns-with-if-expressions)
  および [Unicode コードポイントの実験的サポート](#support-for-unicode-code-points)。
* **Kotlin/JVM**: [Java 28 のサポート](#kotlin-jvm)。
* **Kotlin/Native**: [新しい DSL を備えた Swift エクスポートの Beta 版](#swift-export-goes-beta-with-a-new-gradle-dsl)。
* **Kotlin Multiplatform**:
  [マルチプラットフォームライブラリ向けの新しいパブリケーション形式](#new-publication-format-for-kotlin-multiplatform-libraries)。
* **Kotlin/JS**: [`es2020` ターゲットのサポート](#kotlin-js)。
* **Kotlin コンパイラ**: [`klib` コンパイル時におけるインライン関数の動作の一貫性向上](#consistent-cross-module-function-inlining-during-klib-compilation)。

アップデートの概要は以下の動画でも確認できます。

<video src="https://www.youtube.com/v/MWxndFk6wtI" title="What's New in Kotlin 2.5.0"/>

> Kotlin のリリースサイクルの詳細については、[Kotlin のリリースプロセス](releases.md) を参照してください。
>
{style="tip"}

## Kotlin 2.5.0 へのアップデート {id="update-to-kotlin-2-5-0"}

Kotlin の最新バージョンは、最新バージョンの
[IntelliJ IDEA](https://www.jetbrains.com/idea/download/) および [Android Studio](https://developer.android.com/studio) に含まれています。

新しい Kotlin バージョンへアップデートするには、IDE が最新バージョンに更新されていることを確認し、
ビルドスクリプトで [Kotlin バージョンを 2.5.0 に変更](releases.md#update-to-a-new-kotlin-version) してください。

## 新機能 {id=new-stable-features}
<primary-label ref="stable"/>

以前の Kotlin リリースでは、いくつかの新機能が実験的（Experimental）として導入されました。以下の機能は Kotlin 2.5.0 で [安定版（Stable）](components-stability.md#stability-levels-explained) に昇格したため、オプトインなしで使用できるようになりました。

* [Kotlin/Wasm の安定化](#kotlin-wasm-is-stable)
* [コンパイル時定数の改善](properties.md#compile-time-constants)
* オプショナルパラメータに対してバージョンベースのオーバーロードを生成する [`@IntroducedAt` アノテーション](java-to-kotlin-interop.md#overloads-generation)
* `check` モードでデフォルトで有効化されるようになった [未使用の戻り値チェッカー](unused-return-value-checker.md)
* デフォルトとなった `only-syntax` モードでの [名前ベースの分解宣言（Name-based destructuring）](https://kotlinlang.org/docs/destructuring-declarations.html#name-based-destructuring)
* [新しい数学定数 TAU](#new-mathematical-constant-tau)
* [新しい `KCallable.container` プロパティ](#retrieving-the-container-of-a-callable-member)
* [新しい `ES2020` ターゲット](#new-es2020-target)
* [npm 依存関係を宣言するための新しい DSL](#new-dsl-for-declaring-npm-dependencies)
* [Gradle 向けの新しい Kotlin 設定プラグイン](#new-kotlin-settings-plugin)

## 新機能 {id=new-experimental-features}
<primary-label ref="experimental-exp"/>

本リリースでは、以下のプレスタブル機能が利用可能です。これには [Beta](components-stability.md#stability-levels-explained)、[Alpha](components-stability.md#stability-levels-explained)、
および [Experimental](components-stability.md#stability-levels-explained) ステータスの機能が含まれます。

* [新しい DSL を備えた Swift エクスポートの Beta 版](#swift-export-goes-beta-with-a-new-gradle-dsl)
* [SwiftPM インポートが Beta 版に](#swiftpm-import-is-now-in-beta)
* [Swift エクスポートによる SwiftPM パッケージの生成](#generating-swiftpm-packages-with-swift-export)
* [コンパニオン拡張とブロック](#companion-extensions-and-blocks)
* [フルバリュークラス](#full-value-classes)
* [構造クラスにおける等価性比較チェックの改善](#improved-checks-for-equality-comparisons-on-structural-classes)
* [`if` 式を使用した一般的なパターンを簡素化する新しい関数](#new-functions-for-simplifying-common-patterns-with-if-expressions)
* [Unicode コードポイントのサポート](#support-for-unicode-code-points)
* [webpack を使用しないブラウザアプリケーションのサポート](#support-for-browser-applications-without-webpack)
* [Kotlin/Wasm 向けの新しいブラウザテスト用 DSL](#new-dsl-for-browser-testing)
* [Kotlin Multiplatform 向けの新しいコンパイル方式](#new-experimental-compilation-scheme-for-kotlin-multiplatform)
* [Kotlin Multiplatform ライブラリ向けの新しいパブリケーション形式](#new-publication-format-for-kotlin-multiplatform-libraries)
* [新しい Node.js ツールチェーンプロビジョニング](#new-node-js-toolchain-provisioning)
* [未使用の戻り値チェッカー用の新しい DSL プロパティ](#new-dsl-properties-for-the-unused-return-value-checker)

## 言語 {id="language"}

Kotlin 2.5.0 では、以前のリリースで導入された複数の言語機能が安定化しました。また、実験的なコンパニオン拡張とブロック、およびフルバリュークラスも導入されています。

### 安定した言語機能 {id="stable-language-features"}
<secondary-label ref="language"/>

Kotlin 2.3.0〜2.4.0 では、いくつかの言語機能が [Experimental](components-stability.md#stability-levels-explained) として導入されました。本リリースにおいて、以下の機能が [Stable](components-stability.md#stability-levels-explained) になったことをお知らせします。

* [コンパイル時定数の改善](properties.md#compile-time-constants)
* オプショナルパラメータに対してバージョンベースのオーバーロードを生成する [`@IntroducedAt` アノテーション](java-to-kotlin-interop.md#overloads-generation)
* `check` モードでデフォルトで有効化されるようになった [未使用の戻り値チェッカー](unused-return-value-checker.md)
* デフォルトとなった `only-syntax` モードでの [名前ベースの分解宣言](https://kotlinlang.org/docs/destructuring-declarations.html#name-based-destructuring)

  このモードでは、従来の分解宣言構文 `val (x, y)` は位置ベースの動作を維持し、新しい構文 `(val x, val y)` が名前ベースの分解を実行します。この機能の概要は以下の動画で確認できます。

<video src="https://www.youtube.com/v/He8J34KHEY4" title="Kotlin's Name-Based Destructuring"/>

### コンパニオン拡張とブロック {id="companion-extensions-and-blocks"}
<primary-label ref="experimental-opt-in"/>
<secondary-label ref="language"/>

Kotlin 2.5.0 では、コンパニオン拡張（companion extensions）とコンパニオンブロック（companion blocks）が導入されました。

従来、型の名前を介してアクセス可能な拡張、関数、プロパティを宣言するには、その型がコンパニオンオブジェクトを定義している必要がありました。コンパニオン拡張とブロックはこの要件を撤廃し、以下のことを可能にします。

* 拡張される型がコンパニオンオブジェクトを宣言していない場合でも、トップレベルの拡張宣言に `companion` 修飾子を追加することでコンパニオン拡張を宣言する。
* クラスやインターフェース内の `companion {}` ブロックの内部で、オブジェクトインスタンスを作成することなく関数やプロパティを宣言する。静的メンバーをサポートするプラットフォームでは、コンパイラはこれらの宣言を静的メンバーとして生成します。その結果、JVM 上で `@JvmStatic` のアノテーションを付与する必要がなくなります。

次の例は、`UnitX` をコンパニオン拡張として宣言し、`Zero` をコンパニオンブロック内で宣言する方法を示しています。

```kotlin
// UnitX をコンパニオン拡張として宣言
companion val Vector.UnitX get() = Vector(1.0, 0.0)

data class Vector(val x: Double, val y: Double) {
    companion {
        // コンパニオンブロック内で Zero を宣言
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

設計の詳細については、この機能の [KEEP](https://github.com/Kotlin/KEEP/blob/main/proposals/KEEP-0449-companions-block-extension.md) を参照してください。また、当社の [ブログ記事](https://blog.jetbrains.com/kotlin/2026/09/the-companions-to-come/) でもこの機能について読むことができます。

コンパニオン拡張とブロックは [Experimental](components-stability.md#stability-levels-explained) です。オプトインするには、ビルドファイルに以下のコンパイラオプションを追加してください。

<tabs group="build-system">
<tab title="Gradle" group-key="gradle">

```kotlin
kotlin {
    compilerOptions {
        // コンパニオンブロックと拡張を有効化
        freeCompilerArgs.add("-Xcompanion-blocks-and-extensions")

        // コンパニオンブロックを有効化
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
                    <!-- コンパニオンブロックと拡張を有効化 -->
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

### フルバリュークラス {id="full-value-classes"}
<primary-label ref="experimental-opt-in"/>
<secondary-label ref="language"/>

> フルバリュークラスの詳細や、JVM 上の [Project Valhalla](https://openjdk.org/projects/valhalla) との関連性については、当社の [ブログ記事](https://blog.jetbrains.com/kotlin/2026/11/value-classes-in-kotlin-2-5-0-and-beyond/) を参照してください。
>
{style="note"}

Kotlin 2.5.0 より前は、[インラインバリュークラス](inline-classes.md) では単一の値に対するカスタムラッパー型しか作成できませんでした。複数のプロパティが必要な型の場合は、通常のクラスまたはデータクラスを使用する必要がありました。しかし、それらのクラスでは、同じデータを含む2つのインスタンスであっても参照によって区別されてしまい、その区別がその型にとって意味をなさない場合でも区別されてしまいます。これによりランタイムの最適化が制限され、同じオブジェクト参照が保持されているかどうかにコードが不必要に依存する原因になる可能性がありました。

Kotlin 2.5.0 では、フルバリュークラス（full value classes）の実験的サポートが導入されました。これにより、プロパティ群が合わさって値を構成し、個々のインスタンスの同一性（identity）が問題にならない型を定義できます。たとえば、実部と虚部のプロパティを持つ複素数を表すフルバリュークラス `Complex` を宣言できます。

```kotlin
value class Complex(val real: Double, val imaginary: Double)
```

データクラスと同様に、コンパイラはフルバリュークラスに対して `equals()`、`hashCode()`、および `toString()` 関数を自動生成します。ただし、以下の違いがあります。

* `componentN()` 関数は生成されません。代わりに、オプトイン不要の [名前ベースの分解宣言](destructuring-declarations.md#name-based-destructuring) を使用できます。
* `copy()` 関数は生成されません。将来のリリースでは、代わりに `copy vars` を使用できるようになる予定です。詳細については、[KT-44653](https://youtrack.jetbrains.com/issue/KT-44653) を参照してください。

フルバリュークラスとデータクラスの違いの詳細については、[KEEP](https://github.com/Kotlin/KEEP/blob/main/proposals/KEEP-0454-better-immutability-value-classes-MFVC.md#multi-field-value-classes) を参照してください。

#### 抽象バリュークラス {id="abstract-value-classes"}

フルバリュークラスは抽象（abstract）にすることもできます。[インターフェース](interfaces.md) とは異なり、すべてのサブクラスインスタンスの構築時に実行される初期化ロジックを定義できます。

たとえば、`OrderedInterval` バリュークラスはコンストラクタパラメータとして `start` と `end` を受け取ります。`IntInterval` バリュークラスは、その `start` および `end` プロパティに値を格納します。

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

詳細については、KEEP の [継承に関するセクション](https://github.com/Kotlin/KEEP/blob/main/proposals/KEEP-0454-better-immutability-value-classes-MFVC.md#mfvc-and-inheritance) を参照してください。

#### バリューオブジェクト {id="value-objects"}

プロパティを持たないフルバリュークラスを宣言できます。これらは _バリューオブジェクト（value objects）_ と呼ばれ、状態やトークンなど、可能な値が1つしかなく同一性を持たない型を表すのに役立ちます。例えば以下のようになります。

```kotlin
sealed interface UserResponse

value class UserFound(val user: User) : UserResponse
value object UserUnknown : UserResponse
```

詳細については、KEEP の [バリューオブジェクトに関するセクション](https://github.com/Kotlin/KEEP/blob/main/proposals/KEEP-0454-better-immutability-value-classes-MFVC.md#value-objects) を参照してください。

#### 有効化する方法 {id=how-to-enable-full-value-classes}

この機能は [Experimental](components-stability.md#stability-levels-explained) です。オプトインするには、ビルドファイルに以下のコンパイラオプションを追加してください。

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

Kotlin 2.5.0 では、総称して _構造クラス（structural classes）_ と呼ばれるデータクラス、データオブジェクト、final なバリュークラス、および enum クラスが関与する等価性比較に対する追加の静的解析が導入されました。

コンパイラはこれらのクラスに対して厳格な等価性チェックを適用し、オペランドの既知の型に基づいて、常に `false`（`==` の場合）または `true`（`!=` の場合）を返す比較をレポートします。これらのチェックは、両方のクラスが同じプロパティを共有している場合でも、ベクトルとポイントを比較してしまうような間違いを検出するのに役立ちます。

```kotlin
data class Point(val x: Double, val y: Double) {
    companion object {
        val ZERO: Point = Point(0.0, 0.0)
    }
}

data class Vector(val x: Double, val y: Double)

fun normalize(v: Vector) {
    if (v == Point.ZERO) {
        // 診断: この比較は常に false です。
        // Vector と Point が比較されています。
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

本リリースでは、Kotlin 標準ライブラリに Unicode コードポイントの実験的サポートに加え、`if` 式を簡素化する実験的な関数が追加されました。

### 新しい数学定数 TAU {id="new-mathematical-constant-tau"}
<secondary-label ref="standard-library"/>

Kotlin 2.5.0 では、`kotlin.math` パッケージに `TAU` 定数が導入されました。

`TAU` は円の周長と半径の比率を表す `Double` 型のコンパイル時定数です。`2 * PI`、つまり約 6.28319 に等しくなります。完全な1回転（1円）は `TAU` ラジアンであるため、円の任意の割合を表現するのに使用できます。たとえば、4分の1回転は `TAU / 4` ラジアンです。

`TAU` を使用すると、一部の数式が読みやすくなり、独自に `2 * PI` 定数を宣言する必要がなくなります。

### `if` 式を使用した一般的なパターンを簡素化する新しい関数 {id="new-functions-for-simplifying-common-patterns-with-if-expressions"}
<primary-label ref="experimental-opt-in"/>
<secondary-label ref="standard-library"/>

Kotlin 2.5.0 では、`Boolean` 値を返す前に検査したり、その値に応じて null 許容の結果を生成したりできる新しい標準ライブラリ関数が導入されました。

以前は、これらのパターンには `else` ブランチを伴う明示的な `if` 式が必要でした。これからは、以下の関数を使用して簡素化できます。

* `onTrue()`: `Boolean` が `true` の場合に指定されたコードブロックを実行し、元の `Boolean` 値を返します。
* `onFalse()`: `Boolean` が `false` の場合に指定されたコードブロックを実行し、元の `Boolean` 値を返します。
* `ifOrNull()`: `Boolean` が `true` の場合に指定されたコードブロックを実行してその結果を返し、値が `false` の場合はブロックを実行せずに `null` を返します。

これらの関数は [Experimental](components-stability.md#stability-levels-explained) であり、`@OptIn(ExperimentalStdlibApi::class)` アノテーションまたは `-opt-in=kotlin.ExperimentalStdlibApi` コンパイラオプションによるオプトインが必要です。

次の例は、これらの関数の使用方法を示しています。

```kotlin
@OptIn(ExperimentalStdlibApi::class)
fun main() {
    val tags = mutableSetOf("kotlin", "jvm")

    // add() が true を返したときにメッセージを出力するために onTrue() 関数を使用
    val added = tags.add("wasm").onTrue {
        println("Tag added")
    }
    println(added)
    // Tag added
    // true

    // remove() が false を返したときにメッセージを出力するために onFalse() 関数を使用
    val removed = tags.remove("native").onFalse {
        println("Tag not found")
    }
    println(removed)
    // Tag not found
    // false

    // "wasm" が tags に含まれている場合にメッセージを返すために ifOrNull() 関数を使用
    val message = ifOrNull("wasm" in tags) {
        "Wasm tag is available"
    }
    println(message)
    // Wasm tag is available
}
```
{kotlin-runnable="true" kotlin-min-compiler-version="2.5.0" validate="false"}

フィードバックは [YouTrack](https://youtrack.jetbrains.com/issue/KT-6938) にお寄せください。

### Unicode コードポイントのサポート {id="support-for-unicode-code-points"}
<primary-label ref="experimental-opt-in"/>
<secondary-label ref="standard-library"/>

Kotlin 2.5.0 では、`kotlin.text.unicode` パッケージに `CodePoint` インラインバリュークラスと関連 API が導入されました。これにより、プラットフォーム間で Unicode コードポイントを扱うことが可能になります。

Kotlin では、`Char` は単一の UTF-16 コードユニットを表します。しかし、一部の Unicode コードポイントは、サロゲートペア（surrogate pair）として知られる2つの `Char` 値を必要とします。プログラムが文字列を `Char` 値のシーケンスとして反復処理する場合、サロゲートペアの各半分が別々の要素として処理されてしまいます。

`CodePoint` バリュークラスは Unicode コードポイントを表し、その整数値を格納するための基底型として `Int` を使用します。このクラスは、コードポイントを表すために必要な UTF-16 コードユニットの数、Unicode カテゴリ、文字、数字、空白のいずれであるかなどのプロパティへのアクセスを提供します。

新しい API を使用すると、コードポイントのカウントや反復処理、大文字・小文字の変換、テキスト内での追加、挿入、置換、削除が行えます。また、コードポイントの比較、算術演算の実行、範囲の作成、双方向でのテキストの走査も可能です。テキスト API では、位置の指定に引き続き UTF-16 コードユニットのオフセットが使用されます。

これらの API は [Experimental](components-stability.md#stability-levels-explained) であり、`@OptIn(ExperimentalUnicodeApi::class)` アノテーションまたは `-opt-in=kotlin.text.unicode.ExperimentalUnicodeApi` コンパイラオプションによるオプトインが必要です。

詳細については、この機能の [KEEP](https://github.com/Kotlin/KEEP/blob/main/proposals/stdlib/KEEP-0400-unicode-codepoints.md) を参照してください。

## Kotlin/JVM {id="kotlin-jvm"}
<secondary-label ref="jvm"/>

Kotlin 2.5.0 では、Java 28 バイトコードのサポートが追加されたほか、呼び出し可能メンバー（callable members）の宣言コンテナを取得するための新しい `container` プロパティが追加されました。

### 呼び出し可能メンバーのコンテナの取得 {id="retrieving-the-container-of-a-callable-member"}
<secondary-label ref="jvm"/>

従来、プロパティや関数の参照を宣言しているクラスを取得するための公開 API は存在しませんでした。通常のメンバーの場合、唯一の選択肢は `((callable as PropertyReference1Impl).owner as ClassReference).jClass.kotlin` のように内部クラスにキャストすることでした。`companion` ブロックで宣言されたメンバーの場合、コンテナを取得することは不可能でした。

Kotlin 2.5.0 では [`KCallable`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.reflect/-k-callable/) インターフェースに `container` プロパティが追加され、任意の `KProperty` または `KFunction` の宣言コンテナを直接取得できるようになりました。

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

クラス、インターフェース、またはオブジェクトのメンバーの場合、このプロパティは対応する `KClass` を返します。トップレベルの宣言の場合はファイルクラスを返し、ローカル関数やローカルの委譲プロパティの場合は `null` を返します。

## Kotlin Multiplatform {id="kotlin-multiplatform"}

Kotlin 2.5.0 では、SwiftPM インポートが Beta 版になりました。また、本リリースでは Kotlin Multiplatform 向けの実験的なコンパイル方式が導入されたほか、公開されるマルチプラットフォームライブラリのサイズを大幅に削減する新しいパブリケーション形式も導入されています。

### SwiftPM インポートが Beta 版に {id="swiftpm-import-is-now-in-beta"}
<primary-label ref="beta"/>
<secondary-label ref="multiplatform"/>

[Kotlin Multiplatform プロジェクトに SwiftPM の依存関係を追加する](https://kotlinlang.org/docs/multiplatform/multiplatform-spm-import.html) 仕組みが Beta 版になりました。これにより、Firebase や Google Maps などの一般的な iOS ネイティブ SDK の統合や、Swift パッケージに依存する KMP ライブラリの公開が可能になります。

今後は安定化とユーザーフィードバックの処理を進めていきますので、問題が見つかった場合は [YouTrack](https://kotl.in/issue) に報告するか、[専用の Slack チャンネル](https://kotlinlang.slack.com/archives/C09TW68099C) で質問してください。

### Kotlin Multiplatform 向けの新しい実験的コンパイル方式 {id="new-experimental-compilation-scheme-for-kotlin-multiplatform"}
<primary-label ref="experimental-opt-in"/>
<secondary-label ref="multiplatform"/>

Kotlin 2.5.0 では、コンパイラが共通ソースセットを IDE とより一貫性を持って処理できるようにする、Kotlin Multiplatform（KMP）向けの実験的なコンパイル方式が導入されました。この変更により、共通コードがプラットフォーム固有の宣言を誤って解決してしまうのを防ぎ、オーバーロード解決と型推論の一貫性を向上させ、共通ソースセットのインクリメンタルコンパイルの実装が可能になります。KMP の個別コンパイル（separate compilation）の詳細や試用方法については、当社の [ブログ記事](https://blog.jetbrains.com/kotlin/2026/09/a-more-reliable-compilation-scheme-for-kotlin-multiplatform-modules/) を参照してください。

### Kotlin Multiplatform ライブラリ向けの新しいパブリケーション形式 {id="new-publication-format-for-kotlin-multiplatform-libraries"}
<primary-label ref="experimental-opt-in"/>
<secondary-label ref="multiplatform"/>

Kotlin 2.5.0 では、公開されるライブラリのサイズを大幅に削減する Kotlin Multiplatform ライブラリ向けの新しいパブリケーション形式が導入されました。新しい形式では、プラットフォームアーティファクト（JVM と Android を除く）が、XZ で追加圧縮された ZIP アーカイブである単一の `.kar` アーカイブとして公開されます。

この変更は、Maven Central に最近導入された [公開サイズ制限](https://central.sonatype.org/publish/maven-central-publishing-limits/) に対応するものです。新しい形式により、新しいターゲットを追加しても新しいファイルが作成されなくなるため、パブリケーションサイズが大幅に増加することがなくなります。場合によっては、全体のパブリケーションサイズが以前の単一ターゲットのものよりも小さくなることさえあります。たとえば、[cryptography-kotlin](https://github.com/whyoleg/cryptography-kotlin) ライブラリでは、マルチモジュールプロジェクト全体で公開アーティファクトセットが 7,539 ファイル / 91 MB から 1,036 ファイル / 23 MB に減少しました。

特定のモジュールで新しい形式を有効にするには、そのモジュールのビルドスクリプトで次のように設定します。

```kotlin
kotlin {
    publishing {
        publicationFormat.set(KotlinPublicationFormat.KOTLIN_ARCHIVE)
    }
}
```

あるいは、プロジェクト内のすべてのモジュールで有効にするには、`gradle.properties` ファイルに次のプロパティを追加します。

```properties
kotlin.publicationFormat=KOTLIN_ARCHIVE
```

新しい形式での公開はまだ [Experimental](components-stability.md#stability-levels-explained) ですが、このようなアーティファクトの利用（コンシューム）はすでにすべてのプロジェクトでサポートされています。この変更はライブラリの作成者のみに関連し、アプリケーション開発者には影響しません。

フィードバックや問題の報告は [YouTrack](https://kotl.in/issue) に共有してください。

### JVM ターゲット向け共通コードのインクリメンタルコンパイル {id="incremental-compilation-of-common-code-for-jvm-targets"}
<primary-label ref="experimental-opt-in"/>
<secondary-label ref="multiplatform"/>

Kotlin 2.5.0 では、同一モジュール内で JVM をターゲットとする共通コードに対する実験的なインクリメンタルコンパイルが導入されました。

以前は、JVM または Android ターゲットを持つマルチプラットフォームモジュールで共通コードを変更すると、Gradle はモジュール全体を非インクリメンタルに再コンパイルしていました。これは、インクリメンタルコンパイル中に `commonMain` が `jvmMain` などのプラットフォームソースセットからの宣言を誤って参照してしまう可能性があり、その結果、インクリメンタルビルドがクリーンビルドと異なる結果を生み出す可能性があったためです。

今回から、コンパイラは各宣言がどのソースセットに由来するかを追跡するようになりました。共通コードを変更した場合、影響を受けるファイルのみが再コンパイルされ、共通コードからは依然としてプラットフォーム固有の宣言を参照できません。その結果、高速性を維持しながら、インクリメンタルビルドがクリーンビルドと同じ動作をするようになります。

試すには、`gradle.properties` ファイルに次のプロパティを追加してください。

```properties
kotlin.jvm.enableIncrementalCompilationOfCommonSources=true
```

JVM および Android ターゲットの場合、この機能は共通コードが変更されたモジュール内の影響を受けるファイルのインクリメンタル再コンパイルを有効にします。変更が依存モジュールにも影響を与える場合、[新しい実験的コンパイル方式](#new-experimental-compilation-scheme-for-kotlin-multiplatform) によってインクリメンタル再コンパイルが正しく行われることが保証されます。

フィードバックは [YouTrack](https://kotl.in/issue) にお寄せください。

## Kotlin/Native {id="kotlin-native"}

Kotlin 2.5.0 では、Xcode 27 のサポートが追加され、新しい Gradle DSL と SwiftPM パッケージ生成を備えた Swift エクスポートが Beta 版に昇格しました。

### Xcode 27 のサポートとネイティブターゲットサポートの変更 {id="support-for-xcode-27-and-changes-to-native-target-support"}
<secondary-label ref="native"/>

Kotlin 2.5.0 より、Kotlin/Native コンパイラは Xcode の最新の安定メジャーバージョンである Xcode 27.0 をサポートします。

Xcode をアップデートして最新の API にアクセスし、Apple オペレーティングシステム向けの Kotlin プロジェクトの作業を継続できるようになりました。

これに伴い、Apple が最新の Xcode バージョンで 32 ビット watchOS ターゲットのサポートを終了したため、`watchosArm32` Kotlin/Native ターゲットの非推奨レベルがエラーに引き上げられました。

また本リリースでは、旧式の Intel チップベースの Apple ターゲットである `macosX64`、`tvosX64`、および `watchosX64` の非推奨サイクルも継続しています。現在、コンパイラはこれらのターゲットを処理する際にエラーを出力します。

さらに、Intel チップ上の macOS（x86_64）は、Kotlin/Native コンパイラのサポート対象ホストではなくなりました。Apple ターゲット向けにビルドするには、Apple シリコン上の macOS ホスト（ARM64）を使用してください。まだホストを切り替えることができない場合は、以前の Kotlin バージョンにとどまってください。

詳細については、[Kotlin/Native ターゲットのサポート](native-target-support.md) を参照してください。

### 新しい Gradle DSL とともに Swift エクスポートが Beta 版に {id="swift-export-goes-beta-with-a-new-gradle-dsl"}
<primary-label ref="beta"/>
<secondary-label ref="native"/>

Kotlin 2.5.0 では、Swift エクスポートが [Beta](components-stability.md#stability-levels-explained) に昇格し、より人間工学に基づいた（扱いやすい）Gradle DSL が導入されました。新しい DSL は重複を減らし、設定の再利用性を高めることで、Kotlin コードを Swift に公開しやすくします。

主な変更点は以下のとおりです。

| 機能 | 変更前 | 変更後 |
|---------------------------------|-----------------------------------------------------------------|-------------------------------------------------------|
| エントリーポイント | `swiftExport {}` | `export { swift {} }` |
| 折りたたみルールプロパティ | `flattenPackage = "com.example.sandbox"` | `rootPackage = "com.example.sandbox"` |
| 宣言された依存関係のエクスポート | `export(project(":subproject")) {}` | 自動的にエクスポートされます。明示的な `export()` は不要 |
| 依存関係設定のオーバーライド | `export(libs.utils) {}` | `xcodeIntegration { configure(libs.utils) {} }` |
| コンパイラ引数 | `configure { freeCompilerArgs.add("-Xexpect-actual-classes") }` | 削除 |

新しい Swift エクスポート DSL を使用した完全なビルド設定は以下のとおりです。

```kotlin
// subproject/build.gradle.kts
kotlin {

    iosArm64()
    iosSimulatorArm64()

    // この設定は ":subproject" が ":shared" の
    // 依存関係としてエクスポートされる際に使用されます
    export {
        swift {
            // ルートモジュール名を設定
            moduleName = "Subproject"

            // 折りたたみルールを設定
            // 生成された Swift コードからパッケージプレフィックスを削除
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
            // 生成された Swift コードからパッケージプレフィックスを削除
            rootPackage = "com.example.sandbox"

            // このモジュールの Xcode 統合を有効化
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
                // これらの依存関係は自動的に
                // Swift エクスポートに含まれます
                api(project(":subproject"))
                api(libs.utils)
            }
        }
    }
}
```
{initial-collapse-state="collapsed" collapsible="true" collapsed-title="完全な DSL の例"}

さらに、Swift エクスポートの設定が公開可能になりました。ライブラリ作成者がオプションのオーバーライドを提供している場合、Gradle は Swift エクスポート中にそれらを自動的に取得して適用します。

問題が発生した場合は、[YouTrack](https://kotl.in/issue) に報告するか、[招待をリクエスト](https://surveys.jetbrains.com/s3/kotlin-slack-sign-up?_gl=1*ju6cbn*_ga*MTA3MTk5NDkzMC4xNjQ2MDY3MDU4*_ga_9J976DJZ68*MTY1ODMzNzA3OS4xMDAuMS4xNjU4MzQwODEwLjYw) して [#swift-export](https://kotlinlang.slack.com/archives/C073GUW6WN9) Slack チャンネルにご参加ください。

### Swift エクスポートによる SwiftPM パッケージの生成 {id="generating-swiftpm-packages-with-swift-export"}
<primary-label ref="beta"/>
<secondary-label ref="native"/>

Kotlin 2.5.0 では、直接統合する代替手段として、ネイティブ Apple アプリ（iOS、macOS など）から利用可能な自己完結型の Swift パッケージを生成するように Swift エクスポートを設定できます。なお、Swift パッケージを**インポート**しているプロジェクトでは、この仕組みをまだ使用できないことに注意してください。Swift パッケージをインポートするプロジェクトのサポートは、Kotlin 2.5.20 で予定されています。詳細については、[KT-90005](https://youtrack.jetbrains.com/issue/KT-90005) を参照してください。

Swift パッケージ生成を有効にするには、ビルドスクリプトで `export.swift.swiftPackageIntegration` DSL を使用します。詳細については、[Swift エクスポートのドキュメント](native-swift-export-setup.md#swift-package-generation) を参照してください。

## Kotlin/Wasm {id="kotlin-wasm"}

Kotlin 2.5.0 より、Kotlin/Wasm は安定版（Stable）になりました。本リリースでは、サスペンドラムダのバイナリサイズの削減、ブラウザアプリケーション向けの webpack 不要モードのサポート、および新しいブラウザテスト用 DSL の `wasmJs` ターゲットへの拡張も行われています。

### Kotlin/Wasm の安定化 {id="kotlin-wasm-is-stable"}
<secondary-label ref="wasm"/>

Kotlin 2.5.0 より、Kotlin/Wasm は [Stable](components-stability.md#stability-levels-explained) となり、本番環境で使用できるようになりました。

Beta 版と比較して、安定版 Kotlin/Wasm では生成されるバイナリのサイズが削減され、Kotlin/Wasm アプリケーションの読み込みが高速化されました。また、Kotlin/Wasm のセマンティクスが他の Kotlin ターゲットと整合され、どこで実行しても同じコードが一貫して動作するようになりました。

安定版 Kotlin/Wasm API は [Kotlin 互換性ルール](kotlin-evolution-principles.md#incompatible-changes) に従います。互換性を破る変更（breaking change）が必要な場合は、スムーズな移行パスを提供し、コードを更新する時間を確保します。この安定化の対象には、[JavaScript との相互運用性](wasm-js-interop.md)、[WebAssembly Component Model のサポート](wasm-overview.md#webassembly-component-model)、および一般的な WebAssembly 相互運用のための [`@WasmImport` および `@WasmExport` アノテーション](wasm-faq.md#how-can-i-import-and-export-functions-directly-between-wasm-modules) は含まれません。これらは現在も進化中であり、将来のリリースで変更される可能性があります。

使い始めるには、[Compose Multiplatform を使用して Web アプリを構築する](wasm-get-started.md) か、[WASI を使用して Kotlin/Wasm アプリケーションを実行](wasm-wasi.md) してください。フィードバックは [#webassembly Slack チャンネル](https://kotlinlang.slack.com/archives/CDFP59223) で共有するか、[YouTrack](https://kotl.in/issue) に問題を報告してください。

### サスペンドラムダのバイナリサイズ削減 {id="reduced-binary-size-for-suspend-lambdas"}
<secondary-label ref="wasm"/>

Kotlin 2.5.0 では、[ラムダのクラス共有](whatsnew2420.md#reduced-binary-size-for-lambdas-and-functional-interfaces) がサスペンドラムダにも拡張されました。サスペンドラムダごとに個別のクラスを生成する代わりに、コンパイラは同じ形状のラムダに対して共有クラスを再利用するようになりました。このアプローチにより、デプロイされる Kotlin/Wasm アプリケーションのバイナリサイズが平均で 3%〜4% 削減されます。

この変更により動的な呼び出しが増加するため、実行時のパフォーマンスに影響を与える可能性があります。問題が発生した場合は、当社の [課題トラッカー](https://youtrack.jetbrains.com/issue/KT-87125) に報告してください。

### webpack を使用しないブラウザアプリケーションのサポート {id="support-for-browser-applications-without-webpack"}
<primary-label ref="experimental-opt-in"/>
<secondary-label ref="wasm"/>

従来、Kotlin/Wasm の `browser {}` 環境では、配布用アプリケーションのバンドルや開発サーバーでの実行に webpack を使用していました。Webpack は主に npm の依存関係をバンドルするために必要ですが、Kotlin/Wasm アプリケーションが持つ npm 依存関係は通常わずかです。また、他のバンドラーや独自のセットアップを好む場合もあります。

Kotlin 2.5.0 では、ES モジュールと [インポートマップ（import maps）](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/script/type/importmap) を基盤とする代替モードが導入されました。配布タスクは、コンパイルされたファイルと npm 依存関係を専用のディレクトリにコピーし、インポートマップを生成します。生成された結果はそのままデプロイすることも、任意のバンドラーでさらに処理することもできます。このモードを有効にするには、ビルドファイルに以下を追加してください。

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

webpack ベースのセットアップは引き続きデフォルトのままであり、既存のビルドには影響しません。

フィードバックは [YouTrack](https://youtrack.jetbrains.com/issue/KT-87136) にお寄せください。

### ブラウザテスト用の新しい DSL {id="new-dsl-for-browser-testing"}
<primary-label ref="experimental-opt-in"/>
<secondary-label ref="wasm"/>

Kotlin 2.4.20 では、非推奨となった Karma テストランナーの代替として、[Kotlin/JS 向けの実験的なブラウザテスト用 DSL](whatsnew2420.md#a-new-dsl-for-browser-testing) が導入されました。Kotlin 2.5.0 では、同じ DSL が `wasmJs` ターゲットでも利用可能になりました。

以前は、ブラウザでの Kotlin/Wasm テストの実行は Karma でしか行えませんでした。新しい DSL により、Kotlin Gradle プラグインはブラウザドライバーおよび配信マネージャーとして [Playwright](https://playwright.dev/) を使用し、Chromium、Firefox、WebKit（Safari）ブラウザエンジンをサポートします。手動でブラウザをインストールする必要はありません。

新しいブラウザテスト用 DSL を試すには、`wasmJs {}` および `js {}` ターゲットの `browser {}` ブロック内に `test {}` ブロックを追加し、`@OptIn(ExperimentalJsTestDsl::class)` アノテーションでオプトインします。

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

                // CI でのみヘッドレスモードでブラウザを実行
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

同じターゲット内で新しい `test {}` ブロックを `testTask { useKarma { } }` ブロックと一緒に使用することはできません。移行するには、Karma の設定を削除し、代わりに一致するブラウザランナーを有効にしてください。詳細については、[ブラウザでの Kotlin/Wasm コードのテストの実行](wasm-run-tests.md) を参照してください。

ブラウザテスト用の新しい DSL は活発に開発が進められています。フィードバックは [YouTrack](https://youtrack.jetbrains.com/issue/KT-87082) にお寄せください。

## Kotlin/JS {id="kotlin-js"}

Kotlin 2.5.0 では、`es2020` コンパイルターゲット、npm 依存関係用の新しい DSL、Node.js ツールチェーンの改善、および新しい TypeScript 生成スキーマが追加されました。

### 新しい ES2020 ターゲット {id="new-es2020-target"}
<secondary-label ref="js"/>

Kotlin 2.5.0 では、Kotlin/JS コンパイラと Gradle プラグインに `es2020` ターゲットが追加されました。以前は `es5` と `es2015` ターゲットのみが利用可能で、ES2015 をターゲットにする場合、`BigInt` などの新しい JavaScript 機能のサポートは個別に有効にする必要がありました。ES2020 をターゲットにすることで、追加の設定なしで `BigInt` を含む ECMAScript 2020 までのサポートされているすべての JavaScript 機能を使用できます。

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

### npm 依存関係を宣言するための新しい DSL {id="new-dsl-for-declaring-npm-dependencies"}
<secondary-label ref="js"/>

Kotlin 2.5.0 では、バージョンやローカルパッケージを遅延指定するオプションを備えた、npm 依存関係を直接宣言するための専用 DSL が導入されました。

UX の向上に加えて、新しい DSL はプラグインが非推奨の内部 Gradle API に依存するのを防ぎ、設定回避（configuration avoidance）を改善し、Kotlin/JS および Kotlin/Wasm プロジェクトにおける [Gradle の Isolated Projects](https://docs.gradle.org/current/userguide/isolated_projects.html) サポートの基盤を築きます。

従来は、Maven の依存関係と並んで `implementation(npm("cowsay", "^1.0.0"))` のように、`npm()` 関数によって作成された依存関係を Gradle 設定（configuration）に渡していました。Gradle 設定は Maven リポジトリに公開された依存関係を対象としているため、Gradle は npm パッケージの処理方法を認識していません。以前これらをサポートするには Gradle の内部 API が必要であり、設定の種類（`implementation`、`api`、`compileOnly`、`runtimeOnly`）による違いはなく、すべて同一に動作していました。新しい DSL により、npm 依存関係の解決は Gradle 設定に依存しなくなりました。

新しい DSL では、ソースセットの `dependencies {}` ブロック内で npm 依存関係を直接宣言できます。呼び出す関数によって、生成される `package.json` ファイルのどのフィールドに依存関係が出力されるかが決定されます。

```kotlin
kotlin {
    sourceSets {
        jsMain.dependencies {
            // package.json の dependencies に追加される
            npm("lodash", "^4.17.21")
            // package.json の devDependencies に追加される
            npmDev("webpack-bundle-analyzer", "^4.10.2")
        }
    }
}
```

Gradle 設定に npm 依存関係を追加すると非推奨の警告が発生するようになり、IDE は設定ラッパーを削除するためのクイックフィックスを提供します。その他の `package.json` フィールド用の関数は、一貫性を保つために名前が変更されました。

| 非推奨の関数 | 新しい関数 | コメント |
|----------------------------|----------------------|------------------------------------------|
| `devNpm()` | `npmDev()` | |
| `optionalNpm()` | `npmOptional()` | |
| `peerNpm()` | `npmPeer()` | ファイルベースの依存関係はサポートされません。 |

新しい関数は `Provider<String>` によるバージョン指定も受け入れます。ローカルパッケージの場合、`npm()`、`npmDev()`、および `npmOptional()` 関数は `File` による場所の指定を受け入れます。

たとえば、npm 依存関係のバージョンに Gradle バージョンカタログを使用できます。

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

コンパイル処理は、`commonMain`、`webMain`、`jsMain` など、使用するすべてのソースセットから npm 宣言を収集するようになりました。`package.json` のフィールドにはパッケージを1度しかリストできないため、プラグインは重複した宣言を以下のようにマージします。

* 同一の宣言は重複排除されます。
* `file:`、`git:`、tarball の URL などの場所指定子はマージできないため、プラグインはすべての競合とそのソースセットをリストした単一の診断情報としてそれらをレポートします。

詳細については、[npm 依存関係](js-project-setup.md#npm-dependencies) を参照してください。

### 新しいデフォルト Node.js バージョン {id="new-default-node-js-version"}
<secondary-label ref="js"/>

Kotlin/JS プロジェクトの場合、Kotlin Gradle プラグインはホスト上に Node.js 環境を自動的にダウンロードしてインストールします。これまではデフォルトで Node.js 24.16.0 を使用していました。このバージョンには [証明書セキュリティインシデント](https://emudhra.com/en/post/certificate-security-incident) の影響を受けた eMudhra ルート証明書がバンドルされているため、ビルドが侵害された証明書を信頼してしまう状態になっていました。

Kotlin 2.5.0 より、プラグインはデフォルトで影響を受ける証明書が含まれなくなった Node.js 24.22.1 を使用します。追加の変更は必要ありません。Kotlin 2.5.0 にアップデートすると、プロジェクトは自動的に新しいデフォルトを取得します。

別の Node.js バージョンが必要な場合は、サブプロジェクトまたはプロジェクト全体に対して [明示的に設定](js-project-setup.md#change-node-js-version) することも引き続き可能です。

### 新しい Node.js ツールチェーンプロビジョニング {id="new-node-js-toolchain-provisioning"}
<primary-label ref="experimental-opt-in"/>
<secondary-label ref="js"/>

Kotlin 2.5.0 では、Kotlin Gradle プラグインが Node.js をダウンロードしてインストールするための新しい方法である Node.js ツールチェーンが導入されました。このツールチェーンはビルド全体で共有される Gradle ビルドサービスで実行され、以下の特長を持ちます。

* Gradle リポジトリを設定することなく、[Node.js 公式サイト](https://nodejs.org/dist) から Node.js ディストリビューションを直接ダウンロードします。
* ディストリビューションを Kotlin ユーザーホームディレクトリ（デフォルトは `~/.kotlin/toolchains/nodejs`）にインストールします。各ディストリビューションのダウンロードは、バージョンおよびプラットフォームごとに1回のみ行われます。並列実行されるビルドを含め、マシン上のすべてのビルドが同じディストリビューションを再利用します。
* タスクが Node.js 実行ファイルを必要とする場合にのみインストールをセットアップします。

従来、プラグインはルートプロジェクトを通じて Node.js をセットアップしていました。サブプロジェクトは設定フェーズでこれを使用し、ディストリビューションはプラグインがその場で追加・削除するアドホックな Ivy リポジトリを介して依存関係として解決されていました。この設計は Isolated Projects を破壊し、一元化されたリポジトリ宣言と競合します。

#### Node.js ツールチェーンの有効化 {id="enable-the-node-js-toolchain"}

Node.js ツールチェーンを有効にするには、`settings.gradle.kts` ファイルに `org.jetbrains.kotlin.ecosystem` 設定プラグインを適用し、ツールチェーンサービスを明示的に登録します。

Node.js ツールチェーン DSL は [Experimental](components-stability.md#stability-levels-explained) であるため、`@OptIn(ExperimentalNodeJsToolchainDsl::class)` でオプトインしてください。

```kotlin
import org.jetbrains.kotlin.gradle.ExperimentalNodeJsToolchainDsl

plugins {
    id("org.jetbrains.kotlin.ecosystem") version "2.5.0"
}

@OptIn(ExperimentalNodeJsToolchainDsl::class)
kotlin {
    toolchainManagement {
        nodeJs {
            toolchainService { } // デフォルトのダウンロードベースのサービスを有効化
        }
    }
}
```

カスタムミラーから Node.js をダウンロードするには、`downloadBaseUrl` プロパティを設定します。

```kotlin
import org.jetbrains.kotlin.gradle.ExperimentalNodeJsToolchainDsl

@OptIn(ExperimentalNodeJsToolchainDsl::class)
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

オフラインビルドなど、ホストにすでにインストールされている Node.js インスタンスを使用するには、代わりに事前インストール済みのサービスを選択します。明示的なパスを設定しない場合、プラグインは `PATH` から `node` を使用します。

```kotlin
import org.jetbrains.kotlin.gradle.ExperimentalNodeJsToolchainDsl
import org.jetbrains.kotlin.gradle.dsl.toolchain.nodejs.PreInstalledNodeJsToolchainService

@OptIn(ExperimentalNodeJsToolchainDsl::class)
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

ツールチェーンの設定はビルドレベルでのみ利用可能であるため、サブプロジェクトで競合するツールチェーンオプションが宣言されることはありません。回避策として以前 `repositoriesMode = PREFER_SETTINGS` で Ivy リポジトリを手動で宣言していた場合は、それを削除できます。

ツールチェーンを有効にするまで、プロジェクトは以前のルートプロジェクトセットアップを引き続き使用します。`version` や `download = false` などの `NodeJsEnvSpec` 設定は、Kotlin/JS および Kotlin/Wasm ターゲットで引き続き機能します。

#### Node.js バージョンの選択 {id="select-a-node-js-version"}

Kotlin 2.5.0 では `kotlin.defaultNodeJsVersion` Gradle プロパティが追加され、Node.js ツールチェーンと従来のルートプロジェクトセットアップの両方でデフォルトの Node.js バージョンを変更できるようになりました。

```properties
kotlin.defaultNodeJsVersion=24.22.1
```

現在のところ、Node.js ツールチェーンは `NodeJsEnvSpec.version` 設定を無視します（従来の仕組みでは引き続きサポートされています）。将来のリリースでは、操作ごとに Node.js バージョンを選択できるようにすることを計画しています（例: npm 依存関係の解決用に1つのバージョン、テストの実行用に別のバージョンなど）。

詳細については、[Node.js ツールチェーンプロビジョニング](js-project-setup.md#node-js-toolchain-provisioning) を参照してください。
フィードバックは [YouTrack](https://youtrack.jetbrains.com/issue/KT-88882) にお寄せください。

### サスペンド関数インターフェース実装に対する新しい診断 {id="new-diagnostic-for-implementing-suspend-function-interfaces"}
<secondary-label ref="js"/>

Kotlin/JS では、クラスでサスペンド関数インターフェースを実装できます。

```kotlin
class BackgroundTask : suspend () -> Unit {
    override suspend fun invoke() {
        println("Running")
    }
}
```

このようなコードはコンパイル自体は成功しますが、JavaScript では完全にはサポートされていません。インスタンスをサスペンド関数インターフェースにアップキャストすると、JavaScript はその値を通常の関数として扱い、呼び出し時にランタイムで `TypeError` がスローされます。

```kotlin
suspend fun execute(task: suspend () -> Unit) {
    // TypeError: task is not a function をスロー
    task()
}

suspend fun main() {
    // BackgroundTask を suspend () -> Unit にアップキャスト
    execute(BackgroundTask())
}
```

この制限をコンパイル時に可視化するため、Kotlin 2.5.0 では、サスペンド関数インターフェースを実装しているすべての Kotlin/JS クラスに対して警告をレポートする診断が導入されました。

ただし、サスペンド関数インターフェースにキャストせずにインスタンスを直接呼び出すことは有効なユースケースであり、期待どおりに動作します。

```kotlin
suspend fun main() {
    val task = BackgroundTask()
    task.invoke()  // 正常に動作
    task()         // 正常に動作
}
```

コンパイラはすべての同様のケースに対して診断をレポートするため、キャストが含まれていないことが確実な場合は警告を抑制（サプレス）できます。

```kotlin
@Suppress("IMPLEMENTING_SUSPEND_FUNCTION_INTERFACE")
class BackgroundTask : suspend () -> Unit {
    override suspend fun invoke() {
        println("Running")
    }
}
```

それ以外の場合は、通常のメソッドを持つ通常のクラス、またはサスペンドラムダを代わりに使用してください。

フィードバックは [YouTrack](https://youtrack.jetbrains.com/issue/KT-64821) にお寄せください。

### 新しい TypeScript 生成スキーマ {id="new-typescript-generation-schema"}
<secondary-label ref="js"/>

Kotlin 2.5.0 では、TypeScript 生成が刷新されました。JS IR コンパイラから直接宣言を生成する代わりに、独立した Analysis API を使用するようになりました。この変更により、2つの新機能が導入可能になりました。

* [Kotlin 型エイリアスの TypeScript へのエクスポート](#export-kotlin-type-aliases-to-typescript)
* [KDoc コメントの TypeScript 宣言ファイルへのエクスポート](#export-of-kdoc-comments-to-typescript-declaration-files)

新しい TypeScript スキーマはデフォルトで有効になっています。問題が発生した場合は、`gradle.properties` ファイルに以下を追加することで無効にできます。

```properties
kotlin.js.generateRichTypeScriptDeclarations=false
```

新しい TypeScript 生成スキーマを無効にすると、KDoc および型エイリアスのエクスポートは利用できなくなります。

#### Kotlin 型エイリアスの TypeScript へのエクスポート {id="export-kotlin-type-aliases-to-typescript"}
<primary-label ref="experimental-general"/>
<secondary-label ref="js"/>

参照先の型がエクスポート可能である限り、[型エイリアス](type-aliases.md) に [`@JsExport`](js-to-kotlin-interop.md#jsexport-annotation) アノテーションを付与できるようになりました。コンパイラは一致する TypeScript の型エイリアスを生成するため、長い基底型を繰り返す代わりに、Kotlin と TypeScript で同じ短い名前を使用できます。

```kotlin
// Kotlin
@JsExport
class Product(val id: String, val title: String)

@JsExport
typealias Catalog = Array<Product>

@JsExport
fun firstProduct(catalog: Catalog): Product = catalog.first()
```

生成された宣言ファイルでも `Catalog` という名前が保持されます。

```typescript
// TypeScript
declare type Catalog = Array<Product>;
declare function firstProduct(catalog: Catalog): Product;
```

詳細については、[`@JsExport` アノテーション](js-to-kotlin-interop.md#jsexport-annotation) を参照してください。

#### KDoc コメントの TypeScript 宣言ファイルへのエクスポート {id="export-of-kdoc-comments-to-typescript-declaration-files"}
<primary-label ref="experimental-opt-in"/>
<secondary-label ref="js"/>

Kotlin 2.5.0 では、エクスポートされた Kotlin 宣言から生成された `.d.ts` 宣言ファイルへ [KDoc](kotlin-doc.md) コメントをコピーするオプションが導入されました。

以前は、宣言ファイルの生成中にすべてのドキュメントコメントが失われていたため、エクスポートされた API には TypeScript 側で説明がありませんでした。新しいオプションを有効にすると、TypeScript ライブラリのユーザーは、Kotlin ユーザーと同じ説明、パラメータの解説、および例を IDE 内で確認できるようになります。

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

たとえば、次のようなドキュメント化された Kotlin 宣言を考えてみましょう。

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

### 確実に non-nullable な型へのキャストのサポート {id="support-for-casts-to-definitely-non-nullable-types"}
<secondary-label ref="js"/>

Kotlin 2.5.0 では、Kotlin/JS において `T & Any` などの [確実に non-nullable な型（definitely non-nullable types）](generics.md#definitely-non-nullable-types) へのキャストがサポートされるようになり、この動作が Kotlin/JVM および Kotlin/Native と整合されました。

以前は、Kotlin/JS で `null` を任意の non-nullable な型にキャストした際に `ClassCastException` がスローされていたため、共通コードが JS 上で異なる動作をする可能性がありました。今後は、`null` 値のキャスト失敗時に `NullPointerException` がスローされます。

```kotlin
fun <T> castToNonNull(value: T) = value as (T & Any)

fun main() {
    // NullPointerException をスロー
    castToNonNull<String?>(null)
}
```

新しい動作はデフォルトで有効になっています。これは互換性を破る変更（breaking change）であるため、そのようなキャストに対して `ClassCastException` をキャッチしているコードがある場合は更新してください。

### TypeScript の `unknown` として型をエクスポート {id="export-types-as-typescript-unknown"}
<primary-label ref="experimental-opt-in"/>
<secondary-label ref="js"/>

Kotlin 2.5.0 では、`dynamic`、`Any`、および暗黙的にエクスポートされた型に対して、コンパイラが `.d.ts` 宣言ファイル内に TypeScript の [`unknown`](https://www.typescriptlang.org/docs/handbook/release-notes/typescript-3-0.html#new-unknown-top-type) 型を生成できるようになり、型安全性が向上しました。

以前は、そのような宣言は TypeScript 側で `any` として現れていました。これは型チェックを無効化し、安全でない使用法を隠蔽してしまいます。`unknown` 型を使用すると、TypeScript は使用前に値を絞り込むことをユーザーに要求するため、実行時ではなくコンパイル時にエラーが表面化します。

オプトインするには、`build.gradle.kts` ファイルに `-Xdts-use-unknown-instead-any` コンパイラオプションを追加してください。

```kotlin
kotlin {
    js {
        compilerOptions {
            freeCompilerArgs.add("-Xdts-use-unknown-instead-any")
        }
    }
}
```

たとえば、`@JsExport` でアノテーションされた以下の Kotlin 宣言を考えてみましょう。

```kotlin
// Kotlin
@JsExport
fun parseConfig(raw: dynamic): Any = raw
```

これで、以下の TypeScript 宣言が生成されるようになります。

```typescript
// TypeScript
declare function parseConfig(raw: unknown): NonNullable<unknown>;
```

この変更は生成される宣言に影響を与えるため、ライブラリのユーザーは明示的な型チェックの追加が必要になる場合があります。

フィードバックは [YouTrack](https://youtrack.jetbrains.com/issue/KT-49791) にお寄せください。

### ゼロによる整数除算のチェック {id="check-for-integer-division-by-zero"}
<primary-label ref="experimental-general"/>
<secondary-label ref="js"/>

Kotlin 2.5.0 では、ゼロによる整数除算に対する新しいチェックが導入され、該当する演算で `ArithmeticException` エラーがスローされるようになりました。これにより、Kotlin/JVM および Kotlin/Native コンパイラがこのようなケースを処理する方法と動作が一貫するようになります。

以前の Kotlin/JS では、JavaScript が `1 / 0` を `Infinity` と評価し、コンパイラがビット演算を使用して結果を切り捨てていたため、ゼロ除算時に暗黙的に `0` を返していました。その結果、共通コードが JS 上で異なる結果を生み出す可能性があり、エラーが目に見えませんでした。

この新しいチェックは [Experimental](components-stability.md#stability-levels-explained) です。オプトインするには、`build.gradle.kts` ファイルに `-Xinteger-division-check` コンパイラオプションを追加してください。

```kotlin
kotlin {
    js {
        compilerOptions {
            freeCompilerArgs.add("-Xinteger-division-check")
        }
    }
}
```

このチェックではすべての整数除算に比較処理が追加されるため、わずかなランタイムオーバーヘッドが発生します。

フィードバックは [YouTrack](https://youtrack.jetbrains.com/issue/KT-17719) にお寄せください。

## Gradle {id="gradle"}

Kotlin 2.5.0 は Gradle 8.14 から 9.8.1 と完全な互換性があります。最新の Gradle リリースまでのバージョンを使用することも可能です。ただし、その場合は非推奨の警告が表示される可能性があり、一部の新しい Gradle 機能が動作しない場合があることに留意してください。

### サポートされる最小 AGP バージョンが 8.8.2 に引き上げ {id="minimum-supported-agp-version-bumped-to-8-8-2"}
<secondary-label ref="gradle"/>

Kotlin 2.5.0 より、サポートされる Android Gradle プラグインの最小バージョンは 8.8.2 になりました。

### 新しい Kotlin 設定プラグイン {id="new-kotlin-settings-plugin"}
<secondary-label ref="gradle"/>

Kotlin 2.5.0 では、Gradle 向けの新しい Kotlin 設定プラグインが導入されました。このプラグインにより、親 Gradle プロジェクトとサブプロジェクト全体で共通の設定を行うことが容易になります。

初期バージョンでは、実験的な [Node.js ツールチェーンサービス](#new-node-js-toolchain-provisioning) のみをサポートしています。今後の Kotlin リリースで、さらに多くの機能のサポートが追加される予定です。

Kotlin 設定プラグインを使用するには、`settings.gradle(.kts)` ファイルに以下を追加してください。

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

### 未使用の戻り値チェッカー用の新しい DSL プロパティ {id="new-dsl-properties-for-the-unused-return-value-checker"}
<primary-label ref="experimental-opt-in"/>
<secondary-label ref="gradle"/>

Kotlin 2.5.0 では、[未使用の戻り値チェッカー](unused-return-value-checker.md) を設定するための `returnValueCheckerMode` および `returnValueCheckerModeForTests` Gradle DSL プロパティが導入されました。

`returnValueCheckerMode` プロパティは、メインソースセットに対してチェッカーが使用するモードを制御します。`returnValueCheckerModeForTests` を使用して、メイン以外のソースセットに対してチェッカーを個別に設定できます。たとえば、大規模なプロジェクトでチェッカーを導入する際、テストに対しては無効にしておくことができます。

`returnValueCheckerModeForTests` プロパティを設定しない場合は、`returnValueCheckerMode` プロパティの値が使用されます。

チェッカーが使用するモードを変更するには、`build.gradle.kts` ファイルに以下を追加します。

```kotlin
import org.jetbrains.kotlin.gradle.ExperimentalKotlinGradlePluginApi
import org.jetbrains.kotlin.gradle.dsl.ReturnValueCheckerMode

@OptIn(ExperimentalKotlinGradlePluginApi::class)
kotlin {
    // メインソースセットにはフルモードを使用
    returnValueCheckerMode = ReturnValueCheckerMode.Full

    // メイン以外のソースセットに対してはチェッカーを無効化
    returnValueCheckerModeForTests = ReturnValueCheckerMode.Disabled
}
```

## ビルドツール API（Build Tools API） {id="build-tools-api"}

Kotlin 2.5.0 では、Kotlin Gradle プラグインが Kotlin/JS、Kotlin/Wasm、および Kotlin メタデータターゲットに対してビルドツール API（BTA）をデフォルトで使用するようになりました。また、BTA はビルドセッション全体でコンパイラキャッシュを保持するようになりました。

### Kotlin/JS、Kotlin/Wasm、Kotlin メタデータでデフォルト有効化 {id="kotlin-js-kotlin-wasm-kotlin-metadata-enabled-by-default"}

Kotlin 2.4.20 では、BTA が [Kotlin/JS、Kotlin/Wasm、および Kotlin メタデータで利用可能](whatsnew2420.md#support-for-kotlin-js-kotlin-wasm-and-kotlin-metadata) になりました。

Kotlin 2.5.0 では、Kotlin Gradle プラグインの Kotlin/JS、Kotlin/Wasm、および Kotlin メタデータターゲットが、デフォルトで BTA を使用するようになりました。

この変更で問題が発生した場合は、以下の Gradle プロパティを使用して各ターゲットを無効にできます。

```properties
kotlin.wasm.runViaBuildToolsApi=false
kotlin.js.runViaBuildToolsApi=false
kotlin.metadata.runViaBuildToolsApi=false
```

### コンパイラキャッシュがビルドセッション全体で維持されるように変更 {id="compiler-caches-persist-for-the-entire-build-session"}

Kotlin 2.5.0 より、BTA（ひいては Kotlin Gradle プラグイン）はビルドセッション全体を通してコンパイラキャッシュを保持するようになりました。以前は、セッション内の各ビルド操作の後にキャッシュがクリアされていました。

この変更によりコンパイルが高速化される可能性がありますが、ビルドセッション中のメモリ消費量はわずかに増加します。Ktor プロジェクトでのベンチマークでは、この変更によりコンパイルが 5〜10% 高速化されました（以前は平均 22 秒だったのに対し、平均 20 秒）。Kotlin/Native は Kotlin デーモンを使用しないため、ベンチマークは Kotlin/Native を除くすべての `compile*` タスクを実行しました。

その結果としてプロジェクトでメモリ不足が発生した場合は、[Kotlin デーモンのヒープサイズを増やして](kotlin-daemon.md#memory-management) ください。

問題が発生した場合は、[YouTrack](https://kotl.in/issue) に報告してください。

## Kotlinコンパイラ {id="kotlin-compiler"}

Kotlin 2.5.0では、`klib`コンパイル時における関数のインライン化に関するさらなる改善が行われ、型推論のパフォーマンスが向上しました。

### klibコンパイル時における一貫したクロスモジュール関数インライン化 {id="consistent-cross-module-function-inlining-during-klib-compilation"}
<secondary-label ref="compiler"/>

Kotlin 2.4.0では、`klib`コンパイル時において[Kotlin/Native、Kotlin/JS、Kotlin/Wasm間での一貫したモジュール内関数インライン化](whatsnew24.md#consistent-intra-module-function-inlining-during-klib-compilation)が有効化されました。異なるKotlinプラットフォーム間で関数インライン化の一貫性を保つことで、互換性の保証を維持しやすくなります。

また、Kotlin 2.4.0では`klib`コンパイル時における**クロスモジュール（モジュール間）**インライン化のサポートも導入され、プロジェクト内のすべてのインライン関数が一貫してインライン化されるようになりました。Kotlin 2.5.0では、このクロスモジュールインライン化がデフォルトで有効になっています。

この機能で予期しない問題が発生した場合は、以下のコマンドラインコンパイラオプションを指定して無効化できます。

```bash
-Xklib-ir-inliner=disabled
```

フィードバックや問題の報告は、[YouTrack](https://kotl.in/issue)までお寄せください。

### GradleおよびMavenプロジェクト向けのコンパイラ参照インデックス {id="compiler-reference-index-for-gradle-and-maven-projects"}
<secondary-label ref="compiler"/>

Kotlin 2.5.0以降、Kotlin GradleプラグインおよびMavenプラグインは、デフォルトでコンパイラ参照インデックス（Compiler Reference Index: CRI）を生成するようになりました。このインデックスにより、大規模なリポジトリにおけるIntelliJ IDEAの検索機能がより効率的になり、最も時間のかかる検索の所要時間が短縮されます。

従来、宣言の使用箇所（Usage）を検索する際、IntelliJ IDEAは宣言名を含むプロジェクト内のすべてのファイルを解析していました。この検索には、同名で無関係な宣言を参照しているファイルも含まれていました。新しい仕組みでは、Kotlinコンパイラがビルド中に「どのファイルがどの宣言を参照しているか」を記録し、このデータをCRIとして保存します。IntelliJ IDEAはこのインデックスを使用して、使用箇所が含まれる可能性のないファイルを検索対象から除外します。これにより、検索結果に影響を与えることなく検索を大幅に高速化できます。ベンチマークによると、プロジェクトの規模に応じて検索時間を最大78.7%短縮できます。

Kotlinは、Kotlin/JVMのコンパイルでのみCRI生成をサポートしています。CI上で実行されるビルドを除き、デフォルトで有効になっています。そのため、マルチプラットフォームプロジェクトでは、CRIの適用範囲はJVMターゲットに限定されます。また、MavenプロジェクトでCRIを生成するには、[インクリメンタルコンパイル](maven-kotlin-compiler.md#enable-incremental-compilation)が必要です。

CRI生成を明示的に有効または無効にするには、Gradleプロパティの `kotlin.compiler.generateCompilerRefIndex` を `true` または `false` に設定してください。

### 型推論パフォーマンスの向上 {id="improved-type-inference-performance"}
<primary-label ref="experimental-general"/>
<secondary-label ref="compiler"/>

Kotlin 2.5.0では、型推論中に生成される制約（constraints）の数を減らすことで、コンパイラのパフォーマンスが向上しました。従来、複雑なジェネリクスコードでは過剰な制約が生成され、コンパイルやIDEの解析が停止（ハング）することがありました。この変更は、特にビルダー推論や通常とは異なる境界を持つ複雑なプラットフォーム型が関与する特定のコーナーケースにおいて、型推論に影響を与える可能性があります。その結果、コンパイラが異なる型を推論したり、異なるオーバーロードを選択したり、異なる診断（エラーや警告）を報告したりする場合があります。これらの差異は、本改善の一環として想定されている挙動です。

この機能はデフォルトで有効になっています。従来の型推論の動作に戻すには、コンパイラオプション `-XXLanguage:-EliminateSecondKindIncorporation` を使用してください。

フィードバックは[YouTrack](https://youtrack.jetbrains.com/issue/KT-85879)にてお待ちしています。

## Kotlinコンパイラプラグイン {id="kotlin-compiler-plugins"}

Kotlin 2.5.0では、LombokコンパイラプラグインにおけるKotlinクラスのサポートが改善され、kaptプラグインには実験的なJavaスタブ直接生成スキームが導入されました。

### Lombok: Kotlinクラスのサポート向上 {id="lombok-improved-support-for-kotlin-classes"}

Kotlin 2.5.0では、LombokコンパイラプラグインによるKotlinクラスのサポートが拡張され、プラグインの安定性ステータスが[Beta](components-stability.md#stability-levels-explained)へと近づきました。主な改善点は以下の通りです。

* **単一のKotlinクラスに対する複数アノテーションの指定**: 同じKotlinクラスに複数のLombokアノテーションを組み合わせて付与できるようになりました。複数のアノテーションがコンパニオンオブジェクト内に宣言を生成する場合、プラグインはそれらを1つのコンパニオンオブジェクトにマージします。
* **Kotlinクラスにおけるアクセスレベルの強制**: `AccessLevel.PROTECTED`（`@Log` や `@NoArgsConstructor` など）がKotlinの `protected` 可視性にマッピングされるようになり、生成された宣言にはアノテーションが付与されたクラスおよびそのサブクラスからのみアクセスできるようになりました。Kotlinにはパッケージプライベートの可視性がないため、`AccessLevel.MODULE` や `AccessLevel.PACKAGE` を使用するとコンパイルエラーが報告されるようになりました。
* **Java互換の `@EqualsAndHashCode` セマンティクス**:
  * **`canEqual()` による対称的なクラス階層の等価性**: openクラス、abstractクラス、sealedクラス、およびAny以外のスーパータイプを持つクラスに対して、プラグインは `equals()` や `hashCode()` と共に `canEqual()` 関数を生成し、サブクラス間での等価性チェックの対称性が保たれるようにします。
  * **明確に区別されるnullのハッシュ値計算**: 生成される `hashCode()` 関数は、nullプロパティに専用の定数を割り当て、0や空文字列などのハッシュ値が0になる値とのハッシュ衝突を防ぎます。
* **`lombok.fieldDefaults.defaultPrivate` のサポート**: `lombok.config` 設定ファイルで `lombok.fieldDefaults.defaultPrivate` オプションが `true` に設定されている場合、プラグインは明示的な可視性修飾子のないJavaフィールドをプライベートとして扱い、Kotlinコードからは生成されたゲッターおよびセッターを通じてアクセスするようにします。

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

これらのアップデートは、KotlinクラスへのLombokアノテーションの直接適用をサポートしたKotlin 2.4.20の変更に基づいています。対象のアノテーションは以下の通りです。

* `@NoArgsConstructor`
* `@ToString`
* `@EqualsAndHashCode`
* `lombok.extern` パッケージのロガーアノテーション（`@Slf4j`、`@Log`、`@CommonsLog`、`@Flogger`、`@JBossLog`、`@Log4j`、`@Log4j2`、`@XSlf4j`）

詳細および設定オプションについては、[Lombokプラグインのドキュメント](lombok.md)を参照してください。

### kapt: Javaスタブ生成の新スキーム {id="kapt-new-scheme-for-generating-java-stubs"}
<primary-label ref="experimental-opt-in"/>
<secondary-label ref="compiler"/>

Javaスタブを生成するために、[kapt](kapt.md)コンパイラプラグインは現在、中間表現としてJCTree APIを使用しています。このAPIは下位互換性が保証されておらず、特に型に関して正確なスタブを生成することが困難でした。

Kotlin 2.5.0では、Javaソースを直接書き出す新しいスタブ生成スキームが導入されました。この新しい直接生成（direct）スキームを試すには、`stubGenerationScheme` オプションを設定してください。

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

この新しいオプションは[実験的（Experimental）](components-stability.md#stability-levels-explained)であり、デフォルトでは引き続きJCTreeスキームが使用されます。将来のリリースでは `direct` をデフォルトのスキームとし、`JCTree` への依存を段階的に非推奨にしていく予定です。

フィードバックは、課題トラッカーの[YouTrack](https://kotl.in/issue)までお寄せください。

## 互換性を損なう変更と非推奨化 {id="breaking-changes-and-deprecations"}

このセクションでは、重要な互換性を損なう変更（Breaking changes）と非推奨化（Deprecations）について説明します。完全な概要については、[互換性ガイド](compatibility-guide-25.md)を参照してください。

* Kotlin 2.5.0では、Kotlinコンパイラの実行に必要な最低JDKバージョンをJDK 8からJDK 17へ引き上げる次のステップとして、コンパイルエラーが導入されました。開発速度を向上させ、より新しいJavaバージョンを必要とする新しいライブラリをコンパイラで利用できるようにするために、必要な最低JDKを引き上げています。JDK 17は長期サポートが提供されており、今後のGradleやMavenのバージョンとの互換性を維持するのにも役立ちます。このエラーはコンパイラオプション `-Xallow-pre-17-runtime-jdk` を使用して回避できます。このオプションは、JDK 17が必須となるKotlin 2.5.20で削除される予定です。

  プロジェクトのアップグレードで問題が発生した場合は、[YouTrack](https://kotl.in/issue)で共有するか、Kotlin Slackで開発者に直接お問い合わせください。[招待をリクエスト](https://surveys.jetbrains.com/s3/kotlin-slack-sign-up?_gl=1*ju6cbn*_ga*MTA3MTk5NDkzMC4xNjQ2MDY3MDU4*_ga_9J976DJZ68*MTY1ODMzNzA3OS4xMDAuMS4xNjU4MzQwODEwLjYw)して、[#compiler](https://kotlinlang.slack.com/archives/C7L3JB43G)チャンネルに参加してください。
* Kotlin 2.5.0以降、[GitHub Releases](https://github.com/jetbrains/kotlin/releases)および[Maven Central](https://repo.maven.apache.org/maven2/org/jetbrains/kotlin/kotlin-native-prebuilt/)で提供されるKotlin/Nativeのビルド済みアーカイブは、同じ命名規則 `kotlin-native-prebuilt-<version>-<platform>` に統一されます。Kotlin 2.6.0以降、Kotlin/Nativeはこの命名規則のみを使用するようになります。GitHubからこれらのアーティファクトを直接ダウンロードするスクリプトがある場合は、新しいアーカイブ名を使用するように更新してください。
* Kotlin 2.5.0以降、コンパイラは[`-language-version=2.0` および `-language-version=2.1` をサポートしなくなりました](compatibility-guide-25.md#drop-support-for-language-version-2-0)。
* Kotlin 2.5.0以降、Android Gradleプラグイン（AGP）との直接連携は無条件で非推奨となりました。AGP 8.xを含むどのAGPバージョンを使用していても、非推奨の警告が表示されます。
  * `kotlin-android` プラグインを使用している場合は、AGP 9.0以降にアップデートし、代わりに[組み込みのKotlinサポート](https://developer.android.com/build/migrate-to-built-in-kotlin)を使用してください。
  * Kotlin Multiplatformプロジェクトで `com.android.application` および `com.android.library` プラグインとともに `androidTarget` ブロックを使用している場合は、AGP 9.0以降にアップデートしてください。ライブラリモジュールについては、[Androidターゲット向けのGoogle製プラグイン](https://kotlinlang.org/docs/multiplatform/multiplatform-compatibility-guide.html#migrate-to-google-s-plugin-for-android-targets)に移行し、`androidTarget` ブロックの名前を `android` に変更してください。
* Kotlin 2.5.0では、Kotlin/Wasmにおける外部インターフェース（external interface）内のコンパニオンオブジェクトに対して、コンパイラが個別の `COMPANION_OBJECT_IN_EXTERNAL_INTERFACE` エラーを報告するようになりました。コンパニオンオブジェクトに対して `NESTED_CLASS_IN_EXTERNAL_INTERFACE` を抑制している場合は、抑制対象を `COMPANION_OBJECT_IN_EXTERNAL_INTERFACE` に変更してください。このようなコンパニオンオブジェクトを参照すると、空のJavaScriptオブジェクトが生成されます。この動作を維持するには、インターフェースに `@JsName("Object")` アノテーションを付与してください。
* `watchosArm32` Kotlin/Nativeターゲットの非推奨レベルがエラーに引き上げられました。
* 非推奨の `macosX64`、`tvosX64`、`watchosX64` ターゲットを処理する際、コンパイラがエラーを出力するようになりました。
* Kotlin 2.5.0以降、Kotlin/Nativeコンパイラはホスト環境としてのIntelチップ搭載macOS（x86_64）をサポートしなくなりました。Appleターゲット向けにビルドするには、Apple silicon（ARM64）を搭載したmacOSホストを使用するか、以前のKotlinバージョンのままにしてください。
* Kotlin 2.5.0以降、Android NDKターゲットである `androidNativeArm32`、`androidNativeArm64`、`androidNativeX86`、`androidNativeX64` が[非推奨となりました](compatibility-guide-25.md#deprecate-android-ndk-targets)。これらはしばらくの間活発に開発されておらず、ユーザーベースも少数です。すべてのAndroid NDKターゲットを段階的に非推奨化し、Kotlin 2.5.0〜2.6.0のリリースサイクル中に最終的にサポートを削除する予定です。
* Kotlin 2.5.0以降、コンパイラは1.6.0より前のコンパイラバージョン（ABIバージョン1.5.0以前）で生成された `klib` アーティファクトを読み込めなくなりました。プロジェクトがそのようなアーティファクトに依存している場合は、ライブラリを更新するか、サポートされているコンパイラバージョンで再コンパイルしてください。

  この変更は互換性の保証には影響しません。klibベースのコンパイラ（Kotlin/Native、Kotlin/JS、Kotlin/Wasm）は、引き続きコンパイラバージョン1.9.20以降に対する[`klib` アーティファクトの後方互換性](kotlin-evolution-principles.md#kotlin-klib-binaries)を保証します。

## セキュリティ脆弱性の修正 {id="security-vulnerability-fixes"}

> Kotlinおよびそのエコシステム全体のセキュリティ修正を一元的に把握するには、新しい[Kotlin Security Newsletter](https://kotlinlang.org/security-newsletter/)を購読してください。
> 詳細については、こちらの[ブログ記事](https://blog.jetbrains.com/kotlin/2026/11/introducing-the-kotlin-security-newsletter/)を参照してください。
>
{style="note"}

Kotlin 2.5.0時点：

* 4件のセキュリティ問題を修正しました。詳細については、[Security Bulletin](https://www.jetbrains.com/privacy-security/issues-fixed/?product=Kotlin)を参照してください。セキュリティ情報は通常、リリース日の数日後に公開されます。
* 既知の脆弱性に対処するため、7件のサードパーティ依存関係を更新しました。詳細については、[GitHub上のリリース情報](https://github.com/JetBrains/kotlin/releases/tag/v2.5.0)を参照してください。

## ドキュメントの更新 {id="documentation-updates"}

Kotlinエコシステムにおいて、以下のドキュメント変更を行いました。

* [Kotlin Toolchainを使用してKotlin Multiplatformアプリケーションを作成および公開する](https://kotlinlang.org/docs/multiplatform/kotlin-toolchain.html)
  – マルチプラットフォームアプリをビルドして公開するための新しいチュートリアルです。
* [Jetpack ComposeアプリをKotlin Multiplatformに移行する](https://kotlinlang.org/docs/multiplatform/migrate-from-android.html)
  – AGP 9.1.1を使用してAndroidアプリを移行するための更新されたチュートリアルです。
* Compose Multiplatformのアップデート:
  * [PDFファイルの表示](https://kotlinlang.org/docs/multiplatform/compose-pdf.html) – Compose Multiplatformアプリ内でPDFドキュメントをレンダリングする方法を学びます。
  * [コンテンツの共有](https://kotlinlang.org/docs/multiplatform/compose-share-feature.html) – 各プラットフォームのネイティブ共有機能を使用して、アプリからコンテンツを共有する方法を学びます。
  * [WebGLとの相互運用性](https://kotlinlang.org/docs/multiplatform/compose-webgl-interop.html) – Web向けCompose MultiplatformとWebGLコンテンツを組み合わせる方法を学びます。
  * [AppCDSとAOTによる起動時間の短縮](https://kotlinlang.org/docs/multiplatform/compose-native-distribution.html#improving-startup-time-with-appcds-and-aot)
    – AppCDSと事前コンパイル（AOT）を使用して、デスクトップアプリの起動を高速化します。
  * コンテンツに合わせてComposeビューのサイズを調整する – [SwiftUI](https://kotlinlang.org/docs/multiplatform/compose-swiftui-integration.html#size-compose-views-to-fit-their-content) または [UIKit](https://kotlinlang.org/docs/multiplatform/compose-uikit-integration.html#size-compose-views-to-fit-their-content) にComposeビューを埋め込む際に、コンテンツに合わせてサイズを自動調整する方法を学びます。
  * [タブナビゲーションとキーボードフォーカス](https://kotlinlang.org/docs/multiplatform/compose-desktop-tabbing.html) – デスクトップ向けCompose Multiplatformでキーボードフォーカスとタブナビゲーションを管理する方法を学びます。
  * [画像とアプリ内アイコン](https://kotlinlang.org/docs/multiplatform/compose-desktop-images.html) – デスクトップ向けCompose Multiplatformで画像やアイコンを扱う方法を学びます。
* [Kotlinバックエンド開発に関するFAQ](jvm-backend-faq.md) – Mavenを使用したKotlinバックエンドアプリケーションのビルド、テスト、およびデプロイに関するよくある質問とその回答です。
* [`kotlin-jpa`](kotlin-jpa-plugin.md) および [`kotlin-spring`](kotlin-spring-plugin.md) コンパイラプラグイン – JPAおよびSpring向けにKotlinプロジェクトを設定する方法を学びます。
* [KotlinからJavaを呼び出す](java-interop.md) – 更新されたガイダンスに沿って、KotlinからJavaコードを呼び出す方法を学びます。
* [KotlinとAI](kotlin-with-ai.md) – Kotlinを使用してAI搭載アプリケーションを構築する方法や、Kotlin開発を支援するためにAIを活用する方法を学びます。
* [Kotlin開発向けAIツール](ai-for-development.md) – JetBrains Airをはじめとする、対話型開発、AIエージェント、および大規模エージェントオーケストレーション向けのAIツールを紹介します。
* [Kotlin AIスキル](kotlin-ai-skills.md) – AIエージェントがKotlin固有のタスクをより確実に実行できるようにするための再利用可能な指示（Instructions）を活用します。
* [Swift exportを使用したSwiftとの相互運用性](native-swift-export.md) – 最新のSwift export機能について確認し、SwiftからイディオマティックにKotlinコードを呼び出す方法を学びます。
* [Kotlin/JSプロジェクトのセットアップ](js-project-setup.md) および [Kotlin/JSでのテストの実行](js-running-tests.md) – ブラウザの設定方法と、ブラウザテスト用の新しいDSLの使用方法を学びます。
* [Kotlin/JSコンパイラの機能](js-ir-compiler.md) – Kotlin/JSコンパイラがパフォーマンス、コードサイズ、および開発速度のためにコードを最適化する仕組みを学びます。
* [リフレクション](reflection.md) – 実行時にプログラムの構造をインスペクトして、プロパティの読み取り、関数の呼び出し、インスタンスの生成を行う方法を学びます。
* [Enumクラス](enum-classes.md) – Kotlinのenumクラスを使用するタイミングと方法を学びます。
* [非同期制御フローとsuspend関数](async-programming.md) – 非同期制御フローに対するさまざまなアプローチを探索し、suspend関数によってシーケンシャルなスタイルで記述できるようにする方法を学びます。
* [コルーチンとFlow – チュートリアル](coroutines-and-flows-tutorial.md) – 記事読み込みアプリケーションを作成しながら、KotlinコルーチンとFlowの基本を学びます。
* [KSPがKotlinコードをモデル化する仕組み](ksp-kotlin-model.md) – プロセッサが探索できるシンボルの階層として、KSPがソースコードを表現する方法を学びます。
* シリアライズフォーマット – [カスタムシリアライズフォーマット](https://kotlinlang.org/docs/serialization-custom-formats.html)を作成する方法や、[CBOR](https://kotlinlang.org/docs/serialization-cbor.html)および[ProtoBuf](https://kotlinlang.org/docs/serialization-protobuf.html)フォーマットを扱う方法を学びます。
* Ktorのアップデート:
  * [HTTP/3サポート](https://ktor.io/docs/server-http3.html) – KtorアプリケーションをHTTP/3経由で配信する方法を学びます。
  * [型安全な認証](https://ktor.io/docs/server-typed-auth.html) および [型安全なセッション認証](https://ktor.io/docs/server-typed-session-auth.html) – 型安全な認証APIを使用してルートを保護する方法を学びます。
  * [型安全なOAuth 2.0フロー](https://ktor.io/docs/server-oauth2-flows.html) – 型安全なAPIを使用してKtorサーバーにOAuth 2.0フローを実装します。
  * [OpenID Connect](https://ktor.io/docs/server-oidc.html) – KtorでOpenID Connectを使用してユーザーを認証する方法を学びます。
* Exposedのアップデート:
  * [JDBC DAOからR2DBC DAOへの移行](https://www.jetbrains.com/help/exposed/migrating-from-jdbc-to-r2dbc-dao.html)
    – DAOコードをJDBCからR2DBCへ移行する方法を学びます。
  * [DAO CRUD操作](https://www.jetbrains.com/help/exposed/dao-crud-operations.html) – DAOのトピックにおいて、JDBCと並んでR2DBC固有のサンプルを確認できます。