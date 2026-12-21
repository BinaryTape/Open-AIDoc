[//]: # (title: Kotlin 2.5.0 の新機能)

<show-structure depth="1"/>

<web-summary>言語の新機能、標準ライブラリ、JVM、Native、Wasm、JS、Gradle、BTA、Kotlin コンパイラーのアップデートを網羅した Kotlin 2.5.0 リリースノートをご覧ください。</web-summary>

_[リリース日: 2026年12月2日](releases.md#release-history)_

Kotlin 2.5.0 がリリースされ、[Kotlin/Wasm が Stable（安定版）になりました](#kotlin-wasm-is-stable)！ 主なハイライトは以下のとおりです：

* **言語**: [`only-syntax` モードでの名前ベースの分解宣言の安定化、未使用の戻り値チェッカー、コンパイル時定数の改善](#stable-language-features)。
* **標準ライブラリ**: [`if` 式の一般的なパターンを簡素化する新しい実験的関数](#new-functions-for-simplifying-common-patterns-with-if-expressions)、および [Unicode コードポイントの実験的サポート](#support-for-unicode-code-points)。
* **Kotlin/JVM**: [Java 28 のサポート](#kotlin-jvm)。
* **Kotlin/Native**: [新しい DSL による Swift エクスポートの Beta 版移行](#swift-export-goes-beta-with-a-new-gradle-dsl)。
* **Kotlin Multiplatform**:
  [マルチプラットフォームライブラリ向けの新しいパブリケーション形式](#new-publication-format-for-kotlin-multiplatform-libraries)。
* **Kotlin/JS**: [`es2020` ターゲットのサポート](#kotlin-js)。
* **Kotlin コンパイラー**: [`klib` コンパイル時におけるインライン関数の一貫性向上](#consistent-cross-module-function-inlining-during-klib-compilation)。

アップデートの概要は以下の動画でもご確認いただけます：

<video src="https://www.youtube.com/v/MWxndFk6wtI" title="What's New in Kotlin 2.5.0"/>

> Kotlin のリリースサイクルについては、[Kotlin のリリースプロセス](releases.md)を参照してください。
>
{style="tip"}

## Kotlin 2.5.0 へのアップデート {id="update-to-kotlin-2-5-0"}

Kotlin の最新バージョンは、最新バージョンの
[IntelliJ IDEA](https://www.jetbrains.com/idea/download/) および [Android Studio](https://developer.android.com/studio) に含まれています。

新しい Kotlin バージョンにアップデートするには、IDE が最新バージョンにアップデートされていることを確認し、ビルドスクリプト内で [Kotlin のバージョンを変更](releases.md#update-to-a-new-kotlin-version) して 2.5.0 に指定してください。

## 新機能 {id=new-stable-features}
<primary-label ref="stable"/>

過去の Kotlin リリースでは、いくつかの新機能が実験的機能（Experimental）として導入されました。以下の機能は Kotlin 2.5.0 で [Stable（安定版）](components-stability.md#stability-levels-explained) に昇格したため、オプトインなしで使用できるようになりました：

* [Kotlin/Wasm が Stable に](#kotlin-wasm-is-stable)
* [コンパイル時定数の改善](properties.md#compile-time-constants)。
* オプショナルパラメータに対してバージョンベースのオーバーロードを生成する [`@IntroducedAt` アノテーション](java-to-kotlin-interop.md#overloads-generation)。
* デフォルトで `check` モードが有効になった [未使用の戻り値チェッカー](unused-return-value-checker.md)。
* デフォルトとなった `only-syntax` モードでの [名前ベースの分解宣言](https://kotlinlang.org/docs/destructuring-declarations.html#name-based-destructuring)。
* [新しい数学定数 TAU](#new-mathematical-constant-tau)
* [新しい `KCallable.container` プロパティ](#retrieving-the-container-of-a-callable-member)
* [新しい `ES2020` ターゲット](#new-es2020-target)
* [npm 依存関係を宣言するための新しい DSL](#new-dsl-for-declaring-npm-dependencies)
* [Gradle 向けの新しい Kotlin 設定プラグイン](#new-kotlin-settings-plugin)

## 新機能 {id=new-experimental-features}
<primary-label ref="experimental-exp"/>

本リリースでは、安定版前の以下の機能が利用可能です。これには [Beta](components-stability.md#stability-levels-explained)、[Alpha](components-stability.md#stability-levels-explained)、および [Experimental](components-stability.md#stability-levels-explained) ステータスの機能が含まれます：

* [新しい DSL による Swift エクスポートの Beta 版移行](#swift-export-goes-beta-with-a-new-gradle-dsl)
* [SwiftPM インポートが Beta に](#swiftpm-import-is-now-in-beta)
* [Swift エクスポートによる SwiftPM パッケージの生成](#generating-swiftpm-packages-with-swift-export)
* [コンパニオン拡張とコンパニオンブロック](#companion-extensions-and-blocks)
* [完全な値クラス（Full value classes）](#full-value-classes)
* [構造クラスにおける等価性比較チェックの改善](#improved-checks-for-equality-comparisons-on-structural-classes)
* [`if` 式の一般的なパターンを簡素化する新しい関数](#new-functions-for-simplifying-common-patterns-with-if-expressions)
* [Unicode コードポイントのサポート](#support-for-unicode-code-points)
* [webpack を使用しないブラウザアプリケーションのサポート](#support-for-browser-applications-without-webpack)
* [Kotlin/Wasm 向けの新しいブラウザテスト用 DSL](#new-dsl-for-browser-testing)
* [Kotlin Multiplatform 向けの新しい実験的コンパイルスキーム](#new-experimental-compilation-scheme-for-kotlin-multiplatform)
* [Kotlin Multiplatform ライブラリ向けの新しいパブリケーション形式](#new-publication-format-for-kotlin-multiplatform-libraries)
* [新しい Node.js ツールチェーンプロビジョニング](#new-node-js-toolchain-provisioning)
* [未使用の戻り値チェッカー用の新しい DSL プロパティ](#new-dsl-properties-for-the-unused-return-value-checker)

## 言語 {id="language"}

Kotlin 2.5.0 では、以前のリリースで導入された複数の言語機能が安定化しました。また、実験的機能としてコンパニオン拡張とコンパニオンブロック、ならびに完全な値クラス（full value classes）が導入されています。

### 安定化した言語機能 {id="stable-language-features"}
<secondary-label ref="language"/>

Kotlin 2.3.0〜2.4.0 では、いくつかの言語機能が [Experimental](components-stability.md#stability-levels-explained) として導入されました。本リリースにおいて、以下の機能が [Stable](components-stability.md#stability-levels-explained) になったことをお知らせします：

* [コンパイル時定数の改善](properties.md#compile-time-constants)。
* オプショナルパラメータに対してバージョンベースのオーバーロードを生成する [`@IntroducedAt` アノテーション](java-to-kotlin-interop.md#overloads-generation)。
* デフォルトで `check` モードが有効になった [未使用の戻り値チェッカー](unused-return-value-checker.md)。
* デフォルトとなった `only-syntax` モードでの [名前ベースの分解宣言](https://kotlinlang.org/docs/destructuring-declarations.html#name-based-destructuring)。

  このモードでは、現在の分解宣言構文 `val (x, y)` は位置ベースの挙動を維持し、新しい構文 `(val x, val y)` が名前ベースの分解宣言を実行します。この機能の概要は以下の動画で確認できます：

<video src="https://www.youtube.com/v/He8J34KHEY4" title="Kotlin's Name-Based Destructuring"/>

### コンパニオン拡張とコンパニオンブロック {id="companion-extensions-and-blocks"}
<primary-label ref="experimental-opt-in"/>
<secondary-label ref="language"/>

Kotlin 2.5.0 では、コンパニオン拡張（companion extensions）とコンパニオンブロック（companion blocks）が導入されました。

従来、ある型の名前を介してアクセス可能な拡張、関数、プロパティを宣言するには、その型がコンパニオンオブジェクトを定義している必要がありました。コンパニオン拡張とコンパニオンブロックはこの要件を取り払い、以下を可能にします：

* 拡張対象の型がコンパニオンオブジェクトを宣言していなくても、トップレベルの拡張宣言に `companion` 修飾子を追加することでコンパニオン拡張を宣言する。
* クラスやインターフェース内の `companion {}` ブロックの中で、オブジェクトインスタンスを作成することなく関数やプロパティを宣言する。静的メンバーをサポートするプラットフォームでは、コンパイラーはこれらの宣言を静的メンバーとして生成します。その結果、JVM 上で `@JvmStatic` アノテーションを付与する必要がなくなります。

以下の例は、`UnitX` をコンパニオン拡張として宣言し、`Zero` をコンパニオンブロック内で宣言する方法を示しています：

```kotlin
// UnitX をコンパニオン拡張として宣言
companion val Vector.UnitX get() = Vector(1.0, 0.0)

data class Vector(val x: Double, val y: Double) {
    companion {
        // companion ブロック内で Zero を宣言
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

設計の詳細については、この機能の [KEEP](https://github.com/Kotlin/KEEP/blob/main/proposals/KEEP-0449-companions-block-extension.md) を参照してください。また、この機能についてはこちらの [ブログ記事](https://blog.jetbrains.com/kotlin/2026/09/the-companions-to-come/) でも読むことができます。

コンパニオン拡張とコンパニオンブロックは [Experimental](components-stability.md#stability-levels-explained) です。オプトインするには、ビルドファイルに以下のコンパイラーオプションを追加してください：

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

フィードバックがございましたら、[YouTrack](https://youtrack.jetbrains.com/issue/KT-11968) にお寄せください。

### 完全な値クラス（Full value classes） {id="full-value-classes"}
<primary-label ref="experimental-opt-in"/>
<secondary-label ref="language"/>

> 完全な値クラス（full value classes）の詳細や、JVM 上の [Project Valhalla](https://openjdk.org/projects/valhalla) とどのように関連しているかについては、こちらの [ブログ記事](https://blog.jetbrains.com/kotlin/2026/11/value-classes-in-kotlin-2-5-0-and-beyond/) を参照してください。
>
{style="note"}

Kotlin 2.5.0 より前は、[インライン値クラス（inline value classes）](inline-classes.md) で作成できるカスタムラッパー型は単一の値に対してのみでした。型に複数のプロパティが必要な場合は、通常のクラスやデータクラスを使用する必要がありました。しかし、それらのクラスでは、同じデータを保持する2つのインスタンスであっても参照によって区別できてしまい、その区別が型にとって無意味である場合でも参照の差異が存在します。このことは実行時の最適化を制限し、同じオブジェクト参照が保持されているかどうかにコードが不必要に依存してしまう原因になります。

Kotlin 2.5.0 では、完全な値クラスの実験的サポートが導入されました。これにより、プロパティ全体が一体となって値を構成し、個々のインスタンスの同一性（identity）が問題とならない型を定義できます。たとえば、実部と虚部のプロパティを持つ複素数を表す完全な値クラス `Complex` を宣言できます：

```kotlin
value class Complex(val real: Double, val imaginary: Double)
```

データクラスと同様に、コンパイラーは完全な値クラスに対して `equals()`、`hashCode()`、および `toString()` 関数を自動生成します。ただし、以下の違いがあります：

* `componentN()` 関数は生成されません。代わりに、オプトイン不要の [名前ベースの分解宣言](destructuring-declarations.md#name-based-destructuring) を使用できます。
* `copy()` 関数は生成されません。将来のリリースでは、代わりに `copy vars` を使用できるようになる予定です。詳細については、[KT-44653](https://youtrack.jetbrains.com/issue/KT-44653) を参照してください。

完全な値クラスとデータクラスの違いの詳細については、[KEEP](https://github.com/Kotlin/KEEP/blob/main/proposals/KEEP-0454-better-immutability-value-classes-MFVC.md#multi-field-value-classes) を参照してください。

#### 抽象値クラス {id="abstract-value-classes"}

完全な値クラスは抽象クラスにすることもできます。[インターフェース](interfaces.md) とは異なり、すべてのサブクラスインスタンスの構築時に実行される初期化ロジックを定義できます。

たとえば、値クラス `OrderedInterval` はコンストラクタパラメータとして `start` と `end` を受け取ります。値クラス `IntInterval` はその値を `start` および `end` プロパティに格納します。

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

詳細については、KEEP の[継承に関するセクション](https://github.com/Kotlin/KEEP/blob/main/proposals/KEEP-0454-better-immutability-value-classes-MFVC.md#mfvc-and-inheritance)を参照してください。

#### 値オブジェクト {id="value-objects"}

プロパティを持たない完全な値クラスを宣言することもできます。これらは「値オブジェクト（_value objects_）」と呼ばれ、状態やトークンのように取り得る値が1つしかなく、同一性を持たない型を表現するのに役立ちます。たとえば：

```kotlin
sealed interface UserResponse

value class UserFound(val user: User) : UserResponse
value object UserUnknown : UserResponse
```

詳細については、KEEP の[値オブジェクトに関するセクション](https://github.com/Kotlin/KEEP/blob/main/proposals/KEEP-0454-better-immutability-value-classes-MFVC.md#value-objects)を参照してください。

#### 有効化する方法 {id=how-to-enable-full-value-classes}

この機能は [Experimental](components-stability.md#stability-levels-explained) です。オプトインするには、ビルドファイルに以下のコンパイラーオプションを追加してください：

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

Kotlin 2.5.0 では、データクラス、データオブジェクト、final な値クラス、および enum クラス（これらを総称して「構造クラス（_structural classes_）」と呼びます）に関わる等価性比較の追加解析が導入されました。

コンパイラーはこれらのクラスに厳格な等価性チェックを適用し、オペランドの既知の型に基づいて常に `false`（`==` の場合）または `true`（`!=` の場合）を返す比較をレポートします。このチェックにより、両方のクラスが同じプロパティを共有している場合であっても、ベクトルとポイントを比較してしまうようなミスを検出できます：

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

この機能を有効にするには、ビルドファイルに以下のコンパイラーオプションを追加してください：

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

本リリースでは、Kotlin 標準ライブラリに `if` 式を簡素化する実験的関数が追加されたほか、Unicode コードポイントの実験的サポートが導入されました。

### 新しい数学定数 TAU {id="new-mathematical-constant-tau"}
<secondary-label ref="standard-library"/>

Kotlin 2.5.0 では、`kotlin.math` パッケージに `TAU` 定数が導入されました。

`TAU` は円の円周と半径の比率を表す `Double` 型のコンパイル時定数です。`2 * PI`、つまり約 6.28319 に等しくなります。円1周は `TAU` ラジアンであるため、円の任意の割合を表現するために使用できます。たとえば、4分の1回転は `TAU / 4` ラジアンです。

`TAU` を使用することで一部の数式が読みやすくなり、独自に `2 * PI` 定数を宣言する必要がなくなります。

### if 式の一般的なパターンを簡素化する新しい関数 {id="new-functions-for-simplifying-common-patterns-with-if-expressions"}
<primary-label ref="experimental-opt-in"/>
<secondary-label ref="standard-library"/>

Kotlin 2.5.0 では、`Boolean` 値を返す前に検査したり、その値に応じて null 許容の結果を生成したりできる新しい標準ライブラリ関数が導入されました。

以前は、これらのパターンには `else` ブランチを伴う明示的な `if` 式が必要でした。今後は、以下の関数を使用してそれらを簡素化できます：

* `onTrue()`: `Boolean` が `true` の場合に指定されたコードブロックを実行し、元の `Boolean` 値を返します。
* `onFalse()`: `Boolean` が `false` の場合に指定されたコードブロックを実行し、元の `Boolean` 値を返します。
* `ifOrNull()`: `Boolean` が `true` の場合に指定されたコードブロックを実行してその結果を返し、値が `false` の場合はブロックを実行せずに `null` を返します。

これらの関数は [Experimental](components-stability.md#stability-levels-explained) であり、`@OptIn(ExperimentalStdlibApi::class)` アノテーションまたは `-opt-in=kotlin.ExperimentalStdlibApi` コンパイラーオプションによるオプトインが必要です。

以下の例は、これらの関数の使用方法を示しています：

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

フィードバックがございましたら、[YouTrack](https://youtrack.jetbrains.com/issue/KT-6938) にお寄せください。

### Unicode コードポイントのサポート {id="support-for-unicode-code-points"}
<primary-label ref="experimental-opt-in"/>
<secondary-label ref="standard-library"/>

Kotlin 2.5.0 では、`kotlin.text.unicode` パッケージに `CodePoint` インライン値クラスと関連 API が導入されました。これにより、プラットフォームをまたいで Unicode コードポイントを扱うことができます。

Kotlin において、`Char` は単一の UTF-16 コードユニットを表します。しかし、一部の Unicode コードポイントはサロゲートペアとして知られる2つの `Char` 値を必要とします。プログラムが文字列を `Char` 値のシーケンスとしてイテレートすると、サロゲートペアの各半分を個別の要素として処理してしまいます。

`CodePoint` 値クラスは Unicode コードポイントを表し、その整数値を保持するための基底型として `Int` を使用します。コードポイントを表現するために必要な UTF-16 コードユニットの数、Unicode カテゴリ、文字・数字・空白文字のいずれであるかといったプロパティへのアクセスを提供します。

新しい API を使用すると、コードポイントのカウントやイテレーション、大文字・小文字の変換、テキスト内での追加・挿入・置換・削除が可能です。また、コードポイントの比較、算術演算、範囲の作成、テキストの双方向トラバースも行えます。テキスト API は引き続き位置情報として UTF-16 コードユニットのオフセットを使用します。

これらの API は [Experimental](components-stability.md#stability-levels-explained) であり、`@OptIn(ExperimentalUnicodeApi::class)` アノテーションまたは `-opt-in=kotlin.text.unicode.ExperimentalUnicodeApi` コンパイラーオプションによるオプトインが必要です。

詳細については、この機能の [KEEP](https://github.com/Kotlin/KEEP/blob/main/proposals/stdlib/KEEP-0400-unicode-codepoints.md) を参照してください。

## Kotlin/JVM {id="kotlin-jvm"}
<secondary-label ref="jvm"/>

Kotlin 2.5.0 では、Java 28 バイトコードのサポートと、呼び出し可能メンバー（callable members）の宣言コンテナを取得するための新しい `container` プロパティが追加されました。

### 呼び出し可能メンバーのコンテナの取得 {id="retrieving-the-container-of-a-callable-member"}
<secondary-label ref="jvm"/>

以前は、プロパティや関数の参照を宣言しているクラスを取得するパブリック API は存在しませんでした。通常のメンバーの場合、`((callable as PropertyReference1Impl).owner as ClassReference).jClass.kotlin` のように内部クラスへキャストするしか方法がありませんでした。`companion` ブロック内で宣言されたメンバーについては、コンテナを取得することは不可能でした。

Kotlin 2.5.0 では、[`KCallable`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.reflect/-k-callable/) インターフェースに `container` プロパティが追加され、任意の `KProperty` または `KFunction` の宣言コンテナを直接取得できるようになりました：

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

クラス、インターフェース、またはオブジェクトのメンバーの場合、このプロパティは対応する `KClass` を返します。トップレベルの宣言の場合はファイルクラスを返し、ローカル関数やローカル委譲プロパティの場合は `null` を返します。

## Kotlin Multiplatform {id="kotlin-multiplatform"}

Kotlin 2.5.0 では、SwiftPM インポートが Beta になりました。また、本リリースでは Kotlin Multiplatform 向けの実験的なコンパイルスキームと、公開されるマルチプラットフォームライブラリのサイズを大幅に削減する新しいパブリケーション形式も導入されています。

### SwiftPM インポートが Beta に {id="swiftpm-import-is-now-in-beta"}
<primary-label ref="beta"/>
<secondary-label ref="multiplatform"/>

[Kotlin Multiplatform プロジェクトに SwiftPM 依存関係を追加する](https://kotlinlang.org/docs/multiplatform/multiplatform-spm-import.html)メカニズムが Beta になりました。Firebase や Google Maps などの一般的な iOS ネイティブ SDK の統合や、Swift パッケージに依存する KMP ライブラリの公開が可能になります。

今後は安定化とユーザーフィードバックへの対応を進めていきますので、問題を発見した場合は [YouTrack](https://kotl.in/issue) に報告するか、[専用の Slack チャンネル](https://kotlinlang.slack.com/archives/C09TW68099C)でご相談ください。

### Kotlin Multiplatform 向けの新しい実験的コンパイルスキーム {id="new-experimental-compilation-scheme-for-kotlin-multiplatform"}
<primary-label ref="experimental-opt-in"/>
<secondary-label ref="multiplatform"/>

Kotlin 2.5.0 では、コンパイラーが共通ソースセット（common source sets）を IDE とより一貫性を持って処理できるようにする、Kotlin Multiplatform (KMP) 向けの実験的コンパイルスキームが導入されました。この変更により、共通コードが誤ってプラットフォーム固有の宣言に解決されるのを防ぎ、オーバーロード解決や型推論の一貫性を向上させ、共通ソースセットのインクリメンタルコンパイルの実装が可能になります。KMP の個別コンパイル（separate compilation）の詳細や試用方法については、こちらの[ブログ記事](https://blog.jetbrains.com/kotlin/2026/09/a-more-reliable-compilation-scheme-for-kotlin-multiplatform-modules/)を参照してください。

### Kotlin Multiplatform ライブラリ向けの新しいパブリケーション形式 {id="new-publication-format-for-kotlin-multiplatform-libraries"}
<primary-label ref="experimental-opt-in"/>
<secondary-label ref="multiplatform"/>

Kotlin 2.5.0 では、公開されるライブラリのサイズを大幅に削減する、Kotlin Multiplatform ライブラリ向けの新しいパブリケーション形式が導入されました。この新形式では、（JVM および Android を除く）プラットフォームアーティファクトを、XZ で追加圧縮された ZIP アーカイブである単一の `.kar` アーカイブとして公開します。

この変更は、最近 Maven Central に導入された[公開サイズ制限](https://central.sonatype.org/publish/maven-central-publishing-limits/)に対処するものです。新形式では、新しいターゲットを追加しても新しいファイルが作成されないため、公開サイズが大幅に増えることはありません。場合によっては、公開サイズ全体の合計が、以前の単一ターゲットのものよりも小さくなることさえあります。たとえば、[cryptography-kotlin](https://github.com/whyoleg/cryptography-kotlin) ライブラリでは、マルチモジュールプロジェクト全体で公開されるアーティファクトのセットが、7,539 ファイル / 91 MB から 1,036 ファイル / 23 MB に削減されました。

特定のモジュールでこの新形式を有効にするには、そのモジュールのビルドスクリプトで以下のように設定します：

```kotlin
kotlin {
    publishing {
        publicationFormat.set(KotlinPublicationFormat.KOTLIN_ARCHIVE)
    }
}
```

または、プロジェクト内のすべてのモジュールで有効にするには、`gradle.properties` ファイルに以下のプロパティを追加します：

```properties
kotlin.publicationFormat=KOTLIN_ARCHIVE
```

新形式での公開はまだ [Experimental](components-stability.md#stability-levels-explained) ですが、そのようなアーティファクトの利用（コンシューム）はすでにすべてのプロジェクトでサポートされています。この変更はライブラリの作者にのみ関係し、アプリケーション開発者には影響しません。

フィードバックや問題の報告がございましたら、[YouTrack](https://kotl.in/issue) にお寄せください。

### JVM ターゲット向け共通コードのインクリメンタルコンパイル {id="incremental-compilation-of-common-code-for-jvm-targets"}
<primary-label ref="experimental-opt-in"/>
<secondary-label ref="multiplatform"/>

Kotlin 2.5.0 では、同一モジュール内で JVM をターゲットとする共通コードに対する実験的なインクリメンタルコンパイルが導入されました。

以前は、JVM または Android ターゲットを持つマルチプラットフォームモジュールで共通コードを変更すると、Gradle はモジュール全体を非インクリメンタルに再コンパイルしていました。これは、インクリメンタルコンパイル中に `commonMain` が `jvmMain` などのプラットフォームソースセットの宣言を誤って参照してしまう可能性があり、インクリメンタルビルドがクリーンビルドと異なる結果を生む恐れがあったため、必要な措置でした。

現在では、コンパイラーは各宣言がどのソースセットに由来するかを追跡します。共通コードを変更しても、影響を受けるファイルのみが再コンパイルされ、共通コードがプラットフォーム固有の宣言を参照することもありません。その結果、インクリメンタルビルドは高速さを保ちながら、クリーンビルドと同じように動作します。

試すには、`gradle.properties` ファイルに以下のプロパティを追加してください：

```properties
kotlin.jvm.enableIncrementalCompilationOfCommonSources=true
```

JVM および Android ターゲットにおいて、この機能は共通コードが変更されたモジュール内の影響を受けるファイルのインクリメンタルな再コンパイルを可能にします。変更が依存するモジュールにも影響を与える場合、[新しい実験的コンパイルスキーム](#new-experimental-compilation-scheme-for-kotlin-multiplatform)によりインクリメンタルな再コンパイルが正しく行われることが保証されます。

フィードバックがございましたら、[YouTrack](https://kotl.in/issue) にお寄せください。

## Kotlin/Native {id="kotlin-native"}

Kotlin 2.5.0 では、Xcode 27 のサポートが追加され、新しい Gradle DSL と SwiftPM パッケージ生成を備えた Swift エクスポートが Beta に昇格しました。

### Xcode 27 のサポートと Native ターゲットサポートの変更 {id="support-for-xcode-27-and-changes-to-native-target-support"}
<secondary-label ref="native"/>

Kotlin 2.5.0 以降、Kotlin/Native コンパイラーは Xcode の最新の安定版メジャーバージョンである Xcode 27.0 をサポートします。

Xcode をアップデートして最新の API にアクセスし、Apple オペレーティングシステム向けの Kotlin プロジェクトでの作業を継続できるようになりました。

これに伴い、Apple が最新の Xcode バージョンで 32 ビットの watchOS ターゲットをサポートしなくなったため、`watchosArm32` Kotlin/Native ターゲットの非推奨レベルがエラー（error）に引き上げられました。

また本リリースでは、従来の Intel チップベースの Apple ターゲットである `macosX64`、`tvosX64`、`watchosX64` の非推奨化サイクルも継続されます。今後、コンパイラーはこれらのターゲットを処理する際にエラーを出力します。

さらに、Intel チップ（x86_64）上の macOS は、Kotlin/Native コンパイラーのサポート対象ホストではなくなりました。Apple ターゲット向けにビルドするには、Apple シリコン（ARM64）上の macOS ホストを使用してください。ホストをまだ移行できない場合は、以前の Kotlin バージョンをご利用ください。

詳細については、[Kotlin/Native ターゲットのサポート](native-target-support.md)を参照してください。

### 新しい Gradle DSL による Swift エクスポートの Beta 版移行 {id="swift-export-goes-beta-with-a-new-gradle-dsl"}
<primary-label ref="beta"/>
<secondary-label ref="native"/>

Kotlin 2.5.0 では、Swift エクスポートが [Beta](components-stability.md#stability-levels-explained) に昇格し、よりエルゴノミック（使いやすい）な Gradle DSL が導入されました。新しい DSL は重複を減らして設定の再利用性を高め、Kotlin コードを Swift に公開しやすくします。

主な変更点は以下のとおりです：

| 機能 | 変更前 | 変更後 |
|---------------------------------|-----------------------------------------------------------------|-------------------------------------------------------|
| エントリポイント | `swiftExport {}` | `export { swift {} }` |
| 折りたたみルールのプロパティ | `flattenPackage = "com.example.sandbox"` | `rootPackage = "com.example.sandbox"` |
| 宣言された依存関係のエクスポート | `export(project(":subproject")) {}` | 自動的にエクスポート（明示的な `export()` は不要） |
| 依存関係の設定の上書き | `export(libs.utils) {}` | `xcodeIntegration { configure(libs.utils) {} }` |
| コンパイラー引数 | `configure { freeCompilerArgs.add("-Xexpect-actual-classes") }` | 削除 |

新しい Swift エクスポート DSL を使用した完全なビルド設定は以下のとおりです：

```kotlin
// subproject/build.gradle.kts
kotlin {

    iosArm64()
    iosSimulatorArm64()

    // この設定は ":subproject" を ":shared" の依存関係として
    // エクスポートする際に使用されます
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
{initial-collapse-state="collapsed" collapsible="true" collapsed-title="DSL の完全な例"}

さらに、Swift エクスポートの設定が公開可能になりました。ライブラリの作者がオプションのオーバーライドを提供している場合、Gradle は Swift エクスポートの実行中にそれらを自動的に読み込んで適用します。

問題が発生した場合は、[YouTrack](https://kotl.in/issue) に報告するか、[招待をリクエスト](https://surveys.jetbrains.com/s3/kotlin-slack-sign-up?_gl=1*ju6cbn*_ga*MTA3MTk5NDkzMC4xNjQ2MDY3MDU4*_ga_9J976DJZ68*MTY1ODMzNzA3OS4xMDAuMS4xNjU4MzQwODEwLjYw)して [#swift-export](https://kotlinlang.slack.com/archives/C073GUW6WN9) Slack チャンネルにご参加ください。

### Swift エクスポートによる SwiftPM パッケージの生成 {id="generating-swiftpm-packages-with-swift-export"}
<primary-label ref="beta"/>
<secondary-label ref="native"/>

Kotlin 2.5.0 では、直接統合する代替手段として、ネイティブの Apple アプリ（iOS、macOS など）で利用できる自己完結型の Swift パッケージを生成するように Swift エクスポートを設定できます。なお、Swift パッケージを**インポート**しているプロジェクトでは、このメカニズムはまだ使用できませんのでご注意ください。Swift パッケージをインポートするプロジェクトのサポートは、Kotlin 2.5.20 で予定されています。詳細については、[KT-90005](https://youtrack.jetbrains.com/issue/KT-90005) を参照してください。

Swift パッケージ生成を有効にするには、ビルドスクリプト内で `export.swift.swiftPackageIntegration` DSL を使用します。詳細については、[Swift エクスポートのドキュメント](native-swift-export-setup.md#swift-package-generation)を参照してください。

## Kotlin/Wasm {id="kotlin-wasm"}

Kotlin 2.5.0 より、Kotlin/Wasm が Stable になりました。本リリースでは、suspend ラムダのバイナリサイズの削減、ブラウザアプリケーション向けの webpack 不要モードのサポート、新しいブラウザテスト用 DSL の `wasmJs` ターゲットへの拡張も行われています。

### Kotlin/Wasm が Stable に {id="kotlin-wasm-is-stable"}
<secondary-label ref="wasm"/>

Kotlin 2.5.0 より、Kotlin/Wasm は [Stable](components-stability.md#stability-levels-explained) となり、本番環境で使用できるようになりました。

Beta と比較して、Stable となった Kotlin/Wasm は生成されるバイナリのサイズを削減し、Kotlin/Wasm アプリケーションの読み込みを高速化します。また、Kotlin/Wasm のセマンティクスが他の Kotlin ターゲットと整合され、どこで実行しても同じコードが一貫した動作をするようになります。

Stable の Kotlin/Wasm API は、[Kotlin の互換性ルール](kotlin-evolution-principles.md#incompatible-changes)に従います。互換性を破る変更（破壊的変更）が必要な場合は、コードをアップデートする猶予を持てるよう、スムーズな移行パスを提供します。なお、今回の安定化には、[JavaScript との相互運用性](wasm-js-interop.md)、[WebAssembly Component Model のサポート](wasm-overview.md#webassembly-component-model)、一般的な WebAssembly 相互運用性のための [`@WasmImport` および `@WasmExport` アノテーション](wasm-faq.md#how-can-i-import-and-export-functions-directly-between-wasm-modules)は含まれません。これらは現在も進化中であり、今後のリリースで変更される可能性があります。

使用を開始するには、[Compose Multiplatform を使用して Web アプリを構築する](wasm-get-started.md)か、[WASI を使用して Kotlin/Wasm アプリケーションを実行](wasm-wasi.md)してみてください。フィードバックは [#webassembly Slack チャンネル](https://kotlinlang.slack.com/archives/CDFP59223)にお寄せいただくか、[YouTrack](https://kotl.in/issue) で問題を報告してください。

### suspend ラムダのバイナリサイズ削減 {id="reduced-binary-size-for-suspend-lambdas"}
<secondary-label ref="wasm"/>

Kotlin 2.5.0 では、[ラムダに対するクラス共有](whatsnew2420.md#reduced-binary-size-for-lambdas-and-functional-interfaces)が suspend ラムダにも拡張されました。コンパイラーは、各 suspend ラムダに対して個別のクラスを生成する代わりに、同じシグネチャ（shape）を持つラムダに対して共有クラスを再利用します。このアプローチにより、デプロイされる Kotlin/Wasm アプリケーションのバイナリサイズが平均で 3%〜4% 削減されます。

この変更によって動的な呼び出しが増加するため、実行時のパフォーマンスに影響を与える可能性があります。問題が発生した場合は、弊社の[課題トラッカー](https://youtrack.jetbrains.com/issue/KT-87125)に報告してください。

### webpack を使用しないブラウザアプリケーションのサポート {id="support-for-browser-applications-without-webpack"}
<primary-label ref="experimental-opt-in"/>
<secondary-label ref="wasm"/>

以前は、Kotlin/Wasm の `browser {}` 環境では、配布用アプリケーションのバンドルや開発サーバーでの実行に webpack を使用していました。webpack は主に npm 依存関係をバンドルするために必要ですが、Kotlin/Wasm アプリケーションでは依存関係がごくわずかであるのが一般的です。また、他のバンドラーや独自の設定を使用したい場合もあります。

Kotlin 2.5.0 では、ES モジュールと[インポートマップ（import maps）](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/script/type/importmap)を基盤とした代替モードが導入されました。配布タスクはコンパイルされたファイルと npm 依存関係を専用のディレクトリにコピーし、インポートマップを生成します。生成結果はそのままデプロイすることも、任意のバンドラーでさらに処理することも可能です。このモードを有効にするには、ビルドファイルに以下を追加してください：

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

webpack ベースのセットアップが引き続きデフォルトであり、既存のビルドには影響しません。

フィードバックがございましたら、[YouTrack](https://youtrack.jetbrains.com/issue/KT-87136) にお寄せください。

### ブラウザテスト用の新しい DSL {id="new-dsl-for-browser-testing"}
<primary-label ref="experimental-opt-in"/>
<secondary-label ref="wasm"/>

Kotlin 2.4.20 では、非推奨となった Karma テストランナーの代替として、[Kotlin/JS 向けのブラウザテスト用実験的 DSL](whatsnew2420.md#a-new-dsl-for-browser-testing)が導入されました。Kotlin 2.5.0 では、この同じ DSL が `wasmJs` ターゲットでも利用可能になりました。

以前は、ブラウザで Kotlin/Wasm テストを実行するには Karma を使うしかありませんでした。新しい DSL を使用すると、Kotlin Gradle プラグインは [Playwright](https://playwright.dev/) をブラウザドライバーおよびディストリビューションマネージャーとして使用し、Chromium、Firefox、WebKit（Safari）の各ブラウザエンジンをサポートします。ブラウザを手動でインストールする必要はありません。

ブラウザテスト用の新しい DSL を試すには、`wasmJs {}` および `js {}` ターゲットの `browser {}` ブロック内に `test {}` ブロックを追加し、`@OptIn(ExperimentalJsTestDsl::class)` アノテーションでオプトインしてください：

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

                // CI 環境でのみヘッドレスモードでブラウザを実行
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

同一ターゲット内で新しい `test {}` ブロックと `testTask { useKarma { } }` ブロックを併用することはできません。移行するには、Karma の設定を削除し、代わりに対応するブラウザランナーを有効にしてください。詳細については、[ブラウザで Kotlin/Wasm コードのテストを実行する](wasm-run-tests.md)を参照してください。

ブラウザテスト用の新しい DSL は活発に開発が進められています。フィードバックがございましたら、[YouTrack](https://youtrack.jetbrains.com/issue/KT-87082) にお寄せください。

## Kotlin/JS {id="kotlin-js"}

Kotlin 2.5.0 では、`es2020` コンパイルターゲット、npm 依存関係向けの新しい DSL、Node.js ツールチェーンの改善、および新しい TypeScript 生成スキーマが追加されました。

### 新しい ES2020 ターゲット {id="new-es2020-target"}
<secondary-label ref="js"/>

Kotlin 2.5.0 では、Kotlin/JS コンパイラーおよび Gradle プラグインに `es2020` ターゲットが追加されました。以前は `es5` および `es2015` ターゲットのみが利用可能で、ES2015 をターゲットにする際には `BigInt` などの新しい JavaScript 機能のサポートを個別に有効にする必要がありました。ES2020 をターゲットに指定することで、追加の設定なしで `BigInt` を含む ECMAScript 2020 までのすべてのサポートされている JavaScript 機能を使用できます。

新しいターゲットを有効にするには、`compilerOptions {}` ブロックで `target` を `es2020` に設定します：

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

Kotlin 2.5.0 では、バージョンやローカルパッケージを遅延指定できるオプションを備えた、npm 依存関係を直接宣言するための専用 DSL が導入されました。

UX の向上に加えて、新しい DSL はプラグインが非推奨の Gradle 内部 API に依存するのをやめさせ、Configuration avoidance（設定回避）を改善し、Kotlin/JS および Kotlin/Wasm プロジェクトでの [Gradle の Isolated Projects](https://docs.gradle.org/current/userguide/isolated_projects.html) サポートに向けた基礎を築きます。

以前は、`npm()` 関数で作成した依存関係を Maven の依存関係と並んで Gradle 設定に渡していました（例: `implementation(npm("cowsay", "^1.0.0"))`）。Gradle 設定は Maven リポジトリに公開される依存関係を対象としているため、Gradle は npm パッケージの処理方法を認識していません。以前これらをサポートするには内部の Gradle API が必要であり、設定の種類による違いもありませんでした（`implementation`、`api`、`compileOnly`、`runtimeOnly` はまったく同じように動作していました）。新しい DSL により、npm 依存関係の解決は Gradle 設定に依存しなくなりました。

新しい DSL では、ソースセットの `dependencies {}` ブロックで直接 npm 依存関係を宣言できます。呼び出す関数によって、生成される `package.json` ファイルのどのフィールドに依存関係が配置されるかが決まります：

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

Gradle 設定への npm 依存関係の追加は非推奨の警告をトリガーするようになり、IDE は設定ラッパーを自動的に削除するクイックフィックスを提供します。一貫性を保つため、他の `package.json` フィールド用の関数名も変更されました：

| 非推奨の関数 | 新しい関数 | コメント |
|----------------------------|----------------------|------------------------------------------|
| `devNpm()` | `npmDev()` | |
| `optionalNpm()` | `npmOptional()` | |
| `peerNpm()` | `npmPeer()` | ファイルベースの依存関係はサポートしていません。 |

新しい関数は `Provider<String>` 型のバージョンも受け入れます。ローカルパッケージの場合、`npm()`、`npmDev()`、および `npmOptional()` 関数は `File` による場所の指定を受け入れます。

たとえば、npm 依存関係のバージョンに Gradle バージョンカタログを使用できます：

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

コンパイル時に、`commonMain`、`webMain`、`jsMain` など、使用されるすべてのソースセットから npm 宣言が収集されるようになりました。`package.json` の各フィールドにはパッケージを1度しかリストできないため、プラグインは重複する宣言を次のようにマージします：

* 同一の宣言は重複排除されます。
* `file:`、`git:`、tarball URL などの場所指定子はマージできないため、プラグインはすべての競合とそのソースセットを一覧にした単一の診断としてそれらをレポートします。

詳細については、[npm 依存関係](js-project-setup.md#npm-dependencies)を参照してください。

### 新しいデフォルトの Node.js バージョン {id="new-default-node-js-version"}
<secondary-label ref="js"/>

Kotlin/JS プロジェクトでは、Kotlin Gradle プラグインがホスト上に Node.js 環境を自動的にダウンロードしてインストールします。これまで、デフォルトでは Node.js 24.16.0 が使用されていました。このバージョンには、[証明書セキュリティインシデント](https://emudhra.com/en/post/certificate-security-incident)の影響を受ける eMudhra ルート証明書がバンドルされているため、ビルドが不正な証明書を信頼してしまう状態になっていました。

Kotlin 2.5.0 より、プラグインはデフォルトで Node.js 24.22.1 を使用するようになり、影響を受ける証明書は含まれなくなりました。追加の変更は不要です。Kotlin 2.5.0 にアップデートすると、プロジェクトは自動的に新しいデフォルトを採用します。

別の Node.js バージョンが必要な場合は、これまでどおりサブプロジェクトまたはプロジェクト全体に対して[明示的に設定](js-project-setup.md#change-node-js-version)できます。

### 新しい Node.js ツールチェーンプロビジョニング {id="new-node-js-toolchain-provisioning"}
<primary-label ref="experimental-opt-in"/>
<secondary-label ref="js"/>

Kotlin 2.5.0 では、Kotlin Gradle プラグインが Node.js をダウンロードおよびインストールするための新しい方法である Node.js ツールチェーンが導入されました。このツールチェーンはビルド全体で共有される Gradle ビルドサービス内で動作し、以下の特徴を持ちます：

* Gradle リポジトリを設定することなく、[Node.js 公式ウェブサイト](https://nodejs.org/dist)から直接 Node.js ディストリビューションをダウンロードします。
* ディストリビューションをデフォルトで Kotlin ユーザーホームディレクトリ（`~/.kotlin/toolchains/nodejs`）にインストールします。各ディストリビューションはバージョンおよびプラットフォームごとに1回だけダウンロードされます。並行して実行されるビルドを含め、マシン上のすべてのビルドで同じディストリビューションが再利用されます。
* タスクが Node.js の実行ファイルを必要とする場合にのみインストールをセットアップします。

以前は、プラグインはルートプロジェクトを通じて Node.js をセットアップしていました。サブプロジェクトは設定時（configuration time）にそれを使用し、ディストリビューションはプラグインが動的に追加・削除するアドホックな Ivy リポジトリを介して依存関係として解決されていました。この設計は Isolated Projects を壊し、中央集約型のリポジトリ宣言と競合していました。

#### Node.js ツールチェーンの有効化 {id="enable-the-node-js-toolchain"}

Node.js ツールチェーンを有効にするには、`settings.gradle.kts` ファイルに `org.jetbrains.kotlin.ecosystem` 設定プラグインを適用し、ツールチェーンサービスを明示的に登録します。

Node.js ツールチェーン DSL は [Experimental](components-stability.md#stability-levels-explained) であるため、`@OptIn(ExperimentalNodeJsToolchainDsl::class)` でオプトインしてください：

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

カスタムミラーから Node.js をダウンロードするには、`downloadBaseUrl` プロパティを設定します：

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

オフラインビルドなどで、ホスト上にすでにインストールされている Node.js インスタンスを使用するには、代わりに事前インストール済みサービスを選択します。明示的なパスを設定しない場合、プラグインは `PATH` の `node` を使用します：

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

ツールチェーンの設定はビルドレベルでのみ利用可能なため、サブプロジェクト間で矛盾するツールチェーンオプションが宣言されることはありません。以前に回避策として `repositoriesMode = PREFER_SETTINGS` で手動宣言していた Ivy リポジトリがある場合は、削除して構いません。

ツールチェーンを有効にするまで、プロジェクトは従来のルートプロジェクトによるセットアップを引き続き使用します。`version` や `download = false` などの `NodeJsEnvSpec` 設定は、Kotlin/JS および Kotlin/Wasm ターゲットで引き続き機能します。

#### Node.js バージョンの選択 {id="select-a-node-js-version"}

Kotlin 2.5.0 では `kotlin.defaultNodeJsVersion` Gradle プロパティが追加され、Node.js ツールチェーンと従来のルートプロジェクトセットアップの両方でデフォルトの Node.js バージョンを変更できるようになりました：

```properties
kotlin.defaultNodeJsVersion=24.22.1
```

現在、Node.js ツールチェーンは `NodeJsEnvSpec.version` 設定を無視しますが、従来のメカニズムでは引き続きサポートされています。将来のリリースでは、npm 依存関係の解決用とテスト実行用で別々のバージョンを指定するなど、操作ごとに Node.js バージョンを選択できるようにすることを計画しています。

詳細については、[Node.js ツールチェーンのプロビジョニング](js-project-setup.md#node-js-toolchain-provisioning)を参照してください。フィードバックがございましたら、[YouTrack](https://youtrack.jetbrains.com/issue/KT-88882) にお寄せください。

### suspend 関数インターフェースの実装に対する新しい診断 {id="new-diagnostic-for-implementing-suspend-function-interfaces"}
<secondary-label ref="js"/>

Kotlin/JS では、クラスが suspend 関数インターフェースを実装できます：

```kotlin
class BackgroundTask : suspend () -> Unit {
    override suspend fun invoke() {
        println("Running")
    }
}
```

このようなコードはコンパイルに成功しますが、JavaScript では完全にはサポートされていません。このインスタンスを suspend 関数インターフェースにアップキャストすると、JavaScript はその値を通常の関数として扱い、呼び出し時に実行時 `TypeError` がスローされます：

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

この制限をコンパイル時に認識できるようにするため、Kotlin 2.5.0 では、suspend 関数インターフェースを実装しているすべての Kotlin/JS クラスに対して警告を報告する診断が導入されました。

ただし、suspend 関数インターフェースへのキャストを行わずにインスタンスを直接呼び出す場合は妥当なユースケースであり、期待どおりに動作します：

```kotlin
suspend fun main() {
    val task = BackgroundTask()
    task.invoke()  // 正しく動作する
    task()         // 正しく動作する
}
```

コンパイラーはすべての同様のケースに対してこの診断を報告するため、キャストが含まれていないことが確実である場合は警告を抑制できます：

```kotlin
@Suppress("IMPLEMENTING_SUSPEND_FUNCTION_INTERFACE")
class BackgroundTask : suspend () -> Unit {
    override suspend fun invoke() {
        println("Running")
    }
}
```

それ以外の場合は、通常のメソッドを持つ通常のクラス、または suspend ラムダを代わりに使用してください。

フィードバックがございましたら、[YouTrack](https://youtrack.jetbrains.com/issue/KT-64821) にお寄せください。

### 新しい TypeScript 生成スキーマ {id="new-typescript-generation-schema"}
<secondary-label ref="js"/>

Kotlin 2.5.0 では、TypeScript 生成を全面的に見直しました。JS IR コンパイラーから直接宣言を生成する代わりに、独立した Analysis API を使用するようになりました。この変更により、以下の2つの新機能が導入されました：

* [Kotlin の型エイリアスを TypeScript にエクスポート](#export-kotlin-type-aliases-to-typescript)
* [KDoc コメントを TypeScript 宣言ファイルへエクスポート](#export-of-kdoc-comments-to-typescript-declaration-files)

新しい TypeScript スキーマはデフォルトで有効になっています。問題が発生した場合は、`gradle.properties` ファイルに以下を追加することで無効にできます：

```properties
kotlin.js.generateRichTypeScriptDeclarations=false
```

新しい TypeScript 生成スキーマを無効にすると、KDoc および型エイリアスのエクスポートは利用できなくなります。

#### Kotlin の型エイリアスを TypeScript にエクスポート {id="export-kotlin-type-aliases-to-typescript"}
<primary-label ref="experimental-general"/>
<secondary-label ref="js"/>

参照先の型がエクスポート可能である限り、[型エイリアス](type-aliases.md)に [`@JsExport`](js-to-kotlin-interop.md#jsexport-annotation) アノテーションを付与できるようになりました。コンパイラーは一致する TypeScript の型エイリアスを生成するため、長い基底型を繰り返す代わりに、Kotlin と TypeScript で同じ短い名前を使用できます：

```kotlin
// Kotlin
@JsExport
class Product(val id: String, val title: String)

@JsExport
typealias Catalog = Array<Product>

@JsExport
fun firstProduct(catalog: Catalog): Product = catalog.first()
```

生成された宣言ファイルでは `Catalog` という名前が維持されます：

```typescript
// TypeScript
declare type Catalog = Array<Product>;
declare function firstProduct(catalog: Catalog): Product;
```

詳細については、[`@JsExport` アノテーション](js-to-kotlin-interop.md#jsexport-annotation)を参照してください。

#### KDoc コメントを TypeScript 宣言ファイルへエクスポート {id="export-of-kdoc-comments-to-typescript-declaration-files"}
<primary-label ref="experimental-opt-in"/>
<secondary-label ref="js"/>

Kotlin 2.5.0 では、エクスポートされた Kotlin 宣言の [KDoc](kotlin-doc.md) コメントを、生成される `.d.ts` 宣言ファイルにコピーするオプションが導入されました。

以前は、宣言ファイルの生成時にすべてのドキュメントコメントが失われていたため、エクスポートされた API には TypeScript 上で説明がありませんでした。この新しいオプションを有効にすると、TypeScript ライブラリのユーザーも Kotlin ユーザーと同様に、IDE 上で同じ説明、パラメータの解説、およびコード例を確認できるようになります。

オプトインするには、`build.gradle.kts` ファイルに `-Xexport-kdoc` コンパイラーオプションを追加してください：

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

たとえば、以下のようにドキュメント化された Kotlin 宣言を考えてみます：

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

`.d.ts` 宣言ファイルの生成時に、ドキュメントが保持されるようになりました：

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

フィードバックがございましたら、[YouTrack](https://youtrack.jetbrains.com/issue/KT-56493) にお寄せください。

### Definitely non-nullable 型へのキャストのサポート {id="support-for-casts-to-definitely-non-nullable-types"}
<secondary-label ref="js"/>

Kotlin 2.5.0 では、Kotlin/JS において `T & Any` などの [Definitely non-nullable 型](generics.md#definitely-non-nullable-types)へのキャストがサポートされるようになり、この動作が Kotlin/JVM および Kotlin/Native と統一されました。

以前は、Kotlin/JS で `null` を非 null 許容型にキャストした際に `ClassCastException` がスローされていたため、共通コードが JS 上で異なる動作をする可能性がありました。今後は、`null` 値のキャスト失敗時に `NullPointerException` がスローされます：

```kotlin
fun <T> castToNonNull(value: T) = value as (T & Any)

fun main() {
    // NullPointerException をスロー
    castToNonNull<String?>(null)
}
```

新しい動作はデフォルトで有効です。これは互換性を破る変更（破壊的変更）であるため、そのようなキャストに対して `ClassCastException` をキャッチしているコードがある場合は更新してください。

### TypeScript の `unknown` として型をエクスポート {id="export-types-as-typescript-unknown"}
<primary-label ref="experimental-opt-in"/>
<secondary-label ref="js"/>

Kotlin 2.5.0 では、型安全性を高めるため、コンパイラーが `.d.ts` 宣言ファイル内の `dynamic`、`Any`、および暗黙的にエクスポートされた型に対して TypeScript の [`unknown`](https://www.typescriptlang.org/docs/handbook/release-notes/typescript-3-0.html#new-unknown-top-type) 型を生成できるようになりました。

以前は、そのような宣言は TypeScript 側で `any` として現れていました。これにより型チェックが無効化され、安全でない使用法が見過ごされる原因となっていました。`unknown` 型を使用すると、TypeScript は使用前にユーザーに値の型を絞り込む（narrowing）ことを要求するため、実行時ではなくコンパイル時にエラーが表面化します。

オプトインするには、`build.gradle.kts` ファイルに `-Xdts-use-unknown-instead-any` コンパイラーオプションを追加してください：

```kotlin
kotlin {
    js {
        compilerOptions {
            freeCompilerArgs.add("-Xdts-use-unknown-instead-any")
        }
    }
}
```

たとえば、`@JsExport` が付与された以下の Kotlin 宣言を考えてみます：

```kotlin
// Kotlin
@JsExport
fun parseConfig(raw: dynamic): Any = raw
```

現在では、以下の TypeScript 宣言が生成されます：

```typescript
// TypeScript
declare function parseConfig(raw: unknown): NonNullable<unknown>;
```

この変更は生成される宣言に影響を与えるため、ライブラリのユーザーは明示的な型チェックを追加する必要がある場合があります。

フィードバックがございましたら、[YouTrack](https://youtrack.jetbrains.com/issue/KT-49791) にお寄せください。

### 整数のゼロ除算チェック {id="check-for-integer-division-by-zero"}
<primary-label ref="experimental-general"/>
<secondary-label ref="js"/>

Kotlin 2.5.0 では整数のゼロ除算に対する新しいチェックが導入され、操作時に `ArithmeticException` エラーがスローされるようになりました。これにより、Kotlin/JVM および Kotlin/Native コンパイラーがそのようなケースを処理する方法と動作が一貫したものになります。

以前は、JavaScript が `1 / 0` を `Infinity` と評価し、コンパイラーがビット演算を使用して結果を切り捨てていたため、Kotlin/JS はゼロ除算時に暗黙的に `0` を返していました。その結果、共通コードが JS 上で異なる結果を生み出し、エラーが表面化しませんでした。

この新しいチェックは [Experimental](components-stability.md#stability-levels-explained) です。オプトインするには、`build.gradle.kts` ファイルに `-Xinteger-division-check` コンパイラーオプションを追加してください：

```kotlin
kotlin {
    js {
        compilerOptions {
            freeCompilerArgs.add("-Xinteger-division-check")
        }
    }
}
```

このチェックはすべての整数除算に比較を追加するため、わずかな実行時オーバーヘッドが生じます。

フィードバックがございましたら、[YouTrack](https://youtrack.jetbrains.com/issue/KT-17719) にお寄せください。

## Gradle {id="gradle"}

Kotlin 2.5.0 は Gradle 8.14 から 9.8.1 まで完全に互換性があります。最新の Gradle リリースまでのバージョンも使用できます。ただし、その場合は非推奨の警告が発生する可能性があり、一部の新しい Gradle 機能が動作しない可能性があることに注意してください。

### サポートされる最小 AGP バージョンが 8.8.2 に引き上げ {id="minimum-supported-agp-version-bumped-to-8-8-2"}
<secondary-label ref="gradle"/>

Kotlin 2.5.0 より、サポートされる Android Gradle プラグインの最小バージョンは 8.8.2 になりました。

### 新しい Kotlin 設定プラグイン {id="new-kotlin-settings-plugin"}
<secondary-label ref="gradle"/>

Kotlin 2.5.0 では、Gradle 向けの新しい Kotlin 設定プラグインが導入されました。このプラグインにより、親 Gradle プロジェクトとサブプロジェクト全体で共通設定を行うのが容易になります。

初期バージョンでは、実験的な [Node.js ツールチェーンサービス](#new-node-js-toolchain-provisioning)のみをサポートしています。今後の Kotlin リリースで、さらに多くの機能のサポートが追加される予定です。

Kotlin 設定プラグインを使用するには、`settings.gradle(.kts)` ファイルに以下を追加してください：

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

Kotlin 2.5.0 では、[未使用の戻り値チェッカー](unused-return-value-checker.md)を設定するための `returnValueCheckerMode` および `returnValueCheckerModeForTests` Gradle DSL プロパティが導入されました。

`returnValueCheckerMode` プロパティは、メインソースセットに対してチェッカーが使用するモードを制御します。`returnValueCheckerModeForTests` を使用すると、メイン以外のソースセットに対してチェッカーを個別に設定できます。たとえば、大規模なプロジェクトで段階的にチェッカーを導入する際に、テスト向けにはチェッカーを無効にするといった運用が可能です。

`returnValueCheckerModeForTests` プロパティを設定しない場合、`returnValueCheckerMode` プロパティの値が使用されます。

チェッカーが使用するモードを変更するには、`build.gradle.kts` ファイルに以下を追加してください：

```kotlin
import org.jetbrains.kotlin.gradle.ExperimentalKotlinGradlePluginApi
import org.jetbrains.kotlin.gradle.dsl.ReturnValueCheckerMode

@OptIn(ExperimentalKotlinGradlePluginApi::class)
kotlin {
    // メインソースセットに full モードを使用
    returnValueCheckerMode = ReturnValueCheckerMode.Full

    // メイン以外のソースセットではチェッカーを無効化
    returnValueCheckerModeForTests = ReturnValueCheckerMode.Disabled
}
```

## Build tools API {id="build-tools-api"}

Kotlin 2.5.0 では、Kotlin Gradle プラグインが Kotlin/JS、Kotlin/Wasm、および Kotlin メタデータターゲットに対してデフォルトで Build Tools API (BTA) を使用するようになりました。また、BTA はビルドセッション全体でコンパイラーキャッシュを保持するようになります。

### Kotlin/JS、Kotlin/Wasm、Kotlin メタデータでデフォルト有効化 {id="kotlin-js-kotlin-wasm-kotlin-metadata-enabled-by-default"}

Kotlin 2.4.20 で、BTA が [Kotlin/JS、Kotlin/Wasm、および Kotlin メタデータで利用可能](whatsnew2420.md#support-for-kotlin-js-kotlin-wasm-and-kotlin-metadata)になりました。

Kotlin 2.5.0 では、Kotlin Gradle プラグイン内の Kotlin/JS、Kotlin/Wasm、および Kotlin メタデータターゲットがデフォルトで BTA を使用するようになりました。

この変更によって問題が発生した場合は、以下の Gradle プロパティを使用してターゲットごとに無効化できます：

```properties
kotlin.wasm.runViaBuildToolsApi=false
kotlin.js.runViaBuildToolsApi=false
kotlin.metadata.runViaBuildToolsApi=false
```

### ビルドセッション全体でコンパイラーキャッシュを維持 {id="compiler-caches-persist-for-the-entire-build-session"}

Kotlin 2.5.0 より、BTA（ひいては Kotlin Gradle プラグイン）はビルドセッション全体を通じてコンパイラーキャッシュを保持するようになりました。以前は、セッション内の各ビルド操作の後にキャッシュがクリアされていました。

この変更によりコンパイルが高速化されますが、ビルドセッション中のメモリ消費量がわずかに増加します。Ktor プロジェクトでのベンチマークでは、この変更によってコンパイルが 5〜10% 高速化しました（従来の平均 22 秒から平均 20 秒に短縮）。なお、Kotlin/Native は Kotlin デーモンを使用しないため、ベンチマークでは Kotlin/Native 以外のすべての `compile*` タスクを実行しました。

この結果としてプロジェクトのメモリが圧迫される場合は、[Kotlin デーモンのヒープサイズを増やして](kotlin-daemon.md#memory-management)ください。

問題が発生した場合は、[YouTrack](https://kotl.in/issue) に報告してください。

## Kotlin コンパイラー {id="kotlin-compiler"}

Kotlin 2.5.0 では、`klib` コンパイル時の関数インライン化に関するさらなる改善が行われ、型推論のパフォーマンスが向上しています。

### klib コンパイル時における一貫したモジュール間関数インライン化 {id="consistent-cross-module-function-inlining-during-klib-compilation"}
<secondary-label ref="compiler"/>

Kotlin 2.4.0 では、`klib` コンパイル時において [Kotlin/Native、Kotlin/JS、Kotlin/Wasm 間での一貫したモジュール内関数インライン化](whatsnew24.md#consistent-intra-module-function-inlining-during-klib-compilation) が有効化されました。異なる Kotlin プラットフォーム間で一貫した関数インライン化が行われることで、互換性の保証を維持しやすくなります。

また、Kotlin 2.4.0 では `klib` コンパイル時の**モジュール間（cross-module）**インライン化のサポートも導入され、プロジェクト内のすべてのインライン関数が一貫してインライン化されるようになりました。Kotlin 2.5.0 では、このモジュール間インライン化がデフォルトで有効になります。

この機能で予期しない問題が発生した場合は、以下のコマンドラインコンパイラーオプションを使用して無効にできます。

```bash
-Xklib-ir-inliner=disabled
```

フィードバックや問題の報告は、ぜひ [YouTrack](https://kotl.in/issue) にお寄せください。

### Gradle および Maven プロジェクト向けコンパイラー参照インデックス {id="compiler-reference-index-for-gradle-and-maven-projects"}
<secondary-label ref="compiler"/>

Kotlin 2.5.0 より、Kotlin Gradle プラグインおよび Maven プラグインは、デフォルトでコンパイラー参照インデックス（Compiler Reference Index: CRI）を生成するようになりました。このインデックスにより、大規模なリポジトリにおける IntelliJ IDEA の検索機能が効率化され、最も処理に時間のかかる検索の所要時間が短縮されます。

従来、ある宣言の使用箇所を検索する際、IntelliJ IDEA はプロジェクト内でその宣言の名前を含むすべてのファイルを解析していました。この検索には、同名で無関係な宣言を参照しているファイルも含まれていました。現在では、Kotlin コンパイラーがビルド中にどのファイルがどの宣言を参照しているかを記録し、このデータを CRI として保存します。IntelliJ IDEA はこのインデックスを使用して、使用箇所を含み得ないファイルを検索から除外します。これにより、検索結果に影響を与えることなく、検索を大幅に高速化できます。ベンチマークによると、プロジェクトの規模に応じて検索時間が最大 78.7% 短縮されます。

Kotlin では、CRI の生成は Kotlin/JVM コンパイルでのみサポートされています。CI 上で実行されるビルドを除き、デフォルトで有効になっています。したがって、マルチプラットフォームプロジェクトでの CRI の対象範囲は JVM ターゲットに限定されます。また、Maven プロジェクトでは CRI の生成に[インクリメンタルコンパイル](maven-kotlin-compiler.md#enable-incremental-compilation)が必要です。

CRI の生成を明示的に有効または無効にするには、Gradle プロパティの `kotlin.compiler.generateCompilerRefIndex` を `true` または `false` に設定します。

### 型推論パフォーマンスの向上 {id="improved-type-inference-performance"}
<primary-label ref="experimental-general"/>
<secondary-label ref="compiler"/>

Kotlin 2.5.0 では、型推論時に生成される制約（constraints）の数を削減することで、コンパイラーのパフォーマンスが向上しています。以前は、複雑なジェネリクスコードによって過剰な制約が生成され、コンパイルや IDE の解析が停止（ハング）することがありました。この変更は、特定のコーナーケース、特にビルダー推論（builder inference）や通常と異なる境界を持つ複雑なプラットフォーム型が関係するケースでの型推論に影響を与える可能性があります。その結果、コンパイラーが異なる型を推論したり、異なるオーバーロードを選択したり、異なる診断（エラー・警告など）を報告したりする場合があります。これらの差異は、この改善の一環として想定されている動作です。

この機能はデフォルトで有効になっています。以前の型推論の動作に戻すには、コンパイラーオプション `-XXLanguage:-EliminateSecondKindIncorporation` を使用してください。

ご意見やフィードバックは、ぜひ [YouTrack](https://youtrack.jetbrains.com/issue/KT-85879) にて共有してください。

## Kotlin コンパイラープラグイン {id="kotlin-compiler-plugins"}

Kotlin 2.5.0 では、Lombok コンパイラープラグインの Kotlin クラスに対するサポートが改善され、kapt プラグインには実験的な Java スタブ直接生成スキームが導入されました。

### Lombok: Kotlin クラスのサポート改善 {id="lombok-improved-support-for-kotlin-classes"}

Kotlin 2.5.0 では、Lombok コンパイラープラグインによる Kotlin クラスのサポートが拡張され、プラグインの安定性ステータスが [Beta](components-stability.md#stability-levels-explained) に近づきました。主な改善点は以下のとおりです。

* **単一の Kotlin クラスへの複数アノテーション**: 同じ Kotlin クラス上で複数の Lombok アノテーションを組み合わせられるようになりました。複数のアノテーションがコンパニオンオブジェクト内に宣言を生成する場合、プラグインはそれらを単一のコンパニオンオブジェクトにマージします。
* **Kotlin クラスに対するアクセスレベルの適用**: `AccessLevel.PROTECTED`（例: `@Log` や `@NoArgsConstructor` 上の指定）が Kotlin の `protected` 可視性にマッピングされるようになり、生成された宣言にはアノテーションが付与されたクラスおよびそのサブクラスからのみアクセスできるようになりました。Kotlin にはパッケージプライベート（package-private）の可視性がないため、`AccessLevel.MODULE` や `AccessLevel.PACKAGE` を使用するとコンパイラーエラーが報告されるようになりました。
* **Java 互換の `@EqualsAndHashCode` セマンティクス**:
  * **`canEqual()` による対称的な階層等価性**: open、abstract、sealed クラス、および Any 以外のスーパークラスを持つクラスに対して、プラグインは `equals()` および `hashCode()` と併せて `canEqual()` 関数を生成し、サブクラス間での等価性チェックの対称性を維持します。
  * **明示的な null ハッシュ処理**: 生成された `hashCode()` 関数は null プロパティに専用の定数を割り当て、0 や空文字列などのゼロハッシュ値とのハッシュ衝突を防止します。
* **`lombok.fieldDefaults.defaultPrivate` のサポート**: `lombok.config` 設定ファイルで `lombok.fieldDefaults.defaultPrivate` オプションが `true` に設定されている場合、プラグインは明示的な可視性修飾子のない Java フィールドを private として扱い、Kotlin コードからは生成されたゲッターおよびセッターを介してアクセスするようにします。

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

これらのアップデートは、Lombok アノテーションを Kotlin クラスに直接適用するサポートを導入した Kotlin 2.4.20 の変更に基づいています。対象は以下のとおりです。

* `@NoArgsConstructor`
* `@ToString`
* `@EqualsAndHashCode`
* `lombok.extern` パッケージのロガーアノテーション（`@Slf4j`、`@Log`、`@CommonsLog`、`@Flogger`、`@JBossLog`、`@Log4j`、`@Log4j2`、`@XSlf4j`）

詳細および設定オプションについては、[Lombok プラグインのドキュメント](lombok.md)を参照してください。

### kapt: Java スタブ生成のための新しいスキーム {id="kapt-new-scheme-for-generating-java-stubs"}
<primary-label ref="experimental-opt-in"/>
<secondary-label ref="compiler"/>

Java スタブを生成するために、[kapt](kapt.md) コンパイラープラグインは現在、中間表現として JCTree API を使用しています。この API は下位互換性を保証しておらず、特に型に関して正しいスタブを生成することが困難でした。

Kotlin 2.5.0 では、Java ソースを直接書き出す新しいスタブ生成スキームが導入されました。新しい直接（direct）スキームを試すには、`stubGenerationScheme` オプションを設定します。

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

この新しいオプションは[実験的（Experimental）](components-stability.md#stability-levels-explained)であり、デフォルトは引き続き JCTree スキームです。今後のリリースでは、`direct` をデフォルトのスキームにし、`JCTree` への依存関係を段階的に非推奨とする予定です。

フィードバックは、課題トラッカーの [YouTrack](https://kotl.in/issue) までお寄せください。

## 破壊的変更と非推奨 {id="breaking-changes-and-deprecations"}

このセクションでは、重要な破壊的変更および非推奨事項を取り上げます。完全な概要については、[互換性ガイド](compatibility-guide-25.md)を参照してください。

* Kotlin 2.5.0 では、Kotlin コンパイラーの実行に必要な最小 JDK バージョンを JDK 8 から JDK 17 に引き上げるための次のステップとして、コンパイルエラーを導入しました。開発のスピードアップを図り、新しい Java バージョンを必要とする新しいライブラリをコンパイラーで利用できるようにするために、必要な最小 JDK を引き上げています。JDK 17 はサポート期間が長く、Gradle や Maven の新しいバージョンとの互換性を維持するのにも役立ちます。このエラーは、コンパイラーオプション `-Xallow-pre-17-runtime-jdk` を使用して回避できます。このオプションは、JDK 17 が必須となる Kotlin 2.5.20 で削除される予定です。

  プロジェクトのアップグレードで問題が発生した場合は、[YouTrack](https://kotl.in/issue) で体験を共有するか、Kotlin Slack で開発者に直接お問い合わせください。[招待をリクエスト](https://surveys.jetbrains.com/s3/kotlin-slack-sign-up?_gl=1*ju6cbn*_ga*MTA3MTk5NDkzMC4xNjQ2MDY3MDU4*_ga_9J976DJZ68*MTY1ODMzNzA3OS4xMDAuMS4xNjU4MzQwODEwLjYw)して [#compiler](https://kotlinlang.slack.com/archives/C7L3JB43G) チャンネルに参加できます。
* Kotlin 2.5.0 より、[GitHub Releases](https://github.com/jetbrains/kotlin/releases) および [Maven Central](https://repo.maven.apache.org/maven2/org/jetbrains/kotlin/kotlin-native-prebuilt/) 上の Kotlin/Native プリビルドアーカイブは、同じ命名規則 `kotlin-native-prebuilt-<version>-<platform>` に統一されます。Kotlin 2.6.0 からは、Kotlin/Native はこの命名規則のみを使用するようになります。これらのアーティファクトを GitHub から直接ダウンロードするスクリプトがある場合は、新しいアーカイブ名を使用するように更新してください。
* Kotlin 2.5.0 より、コンパイラーは [`-language-version=2.0` または `-language-version=2.1` をサポートしなくなりました](compatibility-guide-25.md#drop-support-for-language-version-2-0)。
* Kotlin 2.5.0 より、Android Gradle プラグイン（AGP）との直接連携は無条件で非推奨となりました。AGP 8.x を含む、どのバージョンの AGP を使用していても非推奨の警告が表示されます。
  * `kotlin-android` プラグインを使用している場合は、AGP 9.0 以降に更新し、代わりにその[組み込みの Kotlin サポート](https://developer.android.com/build/migrate-to-built-in-kotlin)を使用してください。
  * Kotlin Multiplatform プロジェクトにおいて、`com.android.application` および `com.android.library` プラグインとともに `androidTarget` ブロックを使用している場合は、AGP 9.0 以降に更新してください。ライブラリモジュールについては、[Google 製の Android ターゲット向けプラグイン](https://kotlinlang.org/docs/multiplatform/multiplatform-compatibility-guide.html#migrate-to-google-s-plugin-for-android-targets)に移行し、`androidTarget` ブロックの名前を `android` に変更してください。
* Kotlin 2.5.0 では、Kotlin/Wasm において外部インターフェース（external interface）内のコンパニオンオブジェクトに対して、別の `COMPANION_OBJECT_IN_EXTERNAL_INTERFACE` エラーが報告されるようになりました。コンパニオンオブジェクトに対して `NESTED_CLASS_IN_EXTERNAL_INTERFACE` を抑制（suppress）している場合は、抑制対象を `COMPANION_OBJECT_IN_EXTERNAL_INTERFACE` に変更してください。このようなコンパニオンオブジェクトを参照すると、空の JavaScript オブジェクトが生成されます。この動作を維持するには、インターフェースに `@JsName("Object")` アノテーションを付与してください。
* Kotlin/Native の `watchosArm32` ターゲットの非推奨レベルがエラーに引き上げられました。
* 非推奨の `macosX64`、`tvosX64`、`watchosX64` ターゲットを処理する際、コンパイラーがエラーを出力するようになりました。
* Kotlin 2.5.0 より、Kotlin/Native コンパイラーはホスト環境としての Intel チップ搭載 macOS（x86_64）をサポートしなくなりました。Apple ターゲット向けにビルドするには、Apple Silicon（ARM64）を搭載した macOS ホストを使用するか、以前の Kotlin バージョンにとどまってください。
* Kotlin 2.5.0 より、Android NDK ターゲットである `androidNativeArm32`、`androidNativeArm64`、`androidNativeX86`、および `androidNativeX64` が[非推奨となりました](compatibility-guide-25.md#deprecate-android-ndk-targets)。これらはしばらくの間活発に開発されておらず、ユーザーベースも少数にとどまっています。Kotlin 2.5.0〜2.6.0 のリリースサイクル中に、すべての Android NDK ターゲットを段階的に非推奨とし、最終的にそれらのサポートを削除する予定です。
* Kotlin 2.5.0 より、コンパイラーはバージョン 1.6.0 より前のコンパイラー（ABI バージョン 1.5.0 以前）で生成された `klib` アーティファクトを読み込めなくなりました。プロジェクトが該当するライブラリに依存している場合は、ライブラリをアップデートするか、サポートされているコンパイラーバージョンで再コンパイルしてください。

  この変更は互換性の保証には影響しません。klib ベースのコンパイラー（Kotlin/Native、Kotlin/JS、Kotlin/Wasm）は、引き続きコンパイラーバージョン 1.9.20 以降に対する [`klib` アーティファクトの下位互換性](kotlin-evolution-principles.md#kotlin-klib-binaries)を保証します。

## セキュリティ脆弱性の修正 {id="security-vulnerability-fixes"}

> Kotlin およびそのエコシステム全体のセキュリティ修正を 1 か所で追跡するには、新しい [Kotlin Security Newsletter](https://kotlinlang.org/security-newsletter/) を購読してください。
> 詳細については、[ブログ記事](https://blog.jetbrains.com/kotlin/2026/11/introducing-the-kotlin-security-newsletter/)を参照してください。
>
{style="note"}

Kotlin 2.5.0 において：

* 4 件のセキュリティ問題を修正しました。詳細については、[セキュリティ情報（Security Bulletin）](https://www.jetbrains.com/privacy-security/issues-fixed/?product=Kotlin)を参照してください。通常、セキュリティ情報はリリース日の数日後に公開されます。
* 既知の脆弱性に対処するため、7 つのサードパーティ依存関係を更新しました。詳細については、[GitHub 上のリリース](https://github.com/JetBrains/kotlin/releases/tag/v2.5.0)を参照してください。

## ドキュメントの更新 {id="documentation-updates"}

Kotlin エコシステムにおいて、以下のドキュメントの変更が行われました。

* [Kotlin Toolchain を使用した Kotlin Multiplatform アプリケーションの作成と公開](https://kotlinlang.org/docs/multiplatform/kotlin-toolchain.html)
  – マルチプラットフォームアプリのビルドと公開に関する新しいチュートリアルです。
* [Jetpack Compose アプリの Kotlin Multiplatform への移行](https://kotlinlang.org/docs/multiplatform/migrate-from-android.html)
  – AGP 9.1.1 を使用して Android アプリを移行するための更新されたチュートリアルです。
* Compose Multiplatform のアップデート:
  * [PDF ファイルの表示](https://kotlinlang.org/docs/multiplatform/compose-pdf.html) – Compose Multiplatform アプリで PDF ドキュメントをレンダリングする方法について説明します。
  * [コンテンツの共有](https://kotlinlang.org/docs/multiplatform/compose-share-feature.html) – 各プラットフォームのネイティブ共有機能を使用して、アプリからコンテンツを共有する方法について説明します。
  * [WebGL との相互運用性](https://kotlinlang.org/docs/multiplatform/compose-webgl-interop.html) – Web 向け Compose Multiplatform と WebGL コンテンツを組み合わせる方法について解説します。
  * [AppCDS と AOT による起動時間の改善](https://kotlinlang.org/docs/multiplatform/compose-native-distribution.html#improving-startup-time-with-appcds-and-aot)
    – AppCDS と事前コンパイル（AOT）を使用してデスクトップアプリの起動を高速化します。
  * コンテンツに合わせた Compose ビューのサイズ調整 – [SwiftUI](https://kotlinlang.org/docs/multiplatform/compose-swiftui-integration.html#size-compose-views-to-fit-their-content) または [UIKit](https://kotlinlang.org/docs/multiplatform/compose-uikit-integration.html#size-compose-views-to-fit-their-content) に埋め込む際に、Compose ビューのサイズを自動調整する方法について説明します。
  * [タブナビゲーションとキーボードフォーカス](https://kotlinlang.org/docs/multiplatform/compose-desktop-tabbing.html) – デスクトップ向け Compose Multiplatform でキーボードフォーカスとタブナビゲーションを管理する方法について説明します。
  * [画像とアプリ内アイコン](https://kotlinlang.org/docs/multiplatform/compose-desktop-images.html) – デスクトップ向け Compose Multiplatform で画像やアイコンを扱う方法について説明します。
* [Kotlin バックエンド開発に関する FAQ](jvm-backend-faq.md) – Maven を使用した Kotlin バックエンドアプリケーションのビルド、テスト、およびデプロイに関するよくある質問への回答を掲載しています。
* [`kotlin-jpa`](kotlin-jpa-plugin.md) および [`kotlin-spring`](kotlin-spring-plugin.md) コンパイラープラグイン – JPA および Spring 向けに Kotlin プロジェクトを設定する方法について説明します。
* [Kotlin から Java を呼び出す](java-interop.md) – 最新のガイダンスに基づき、Kotlin から Java コードを呼び出す方法について説明します。
* [Kotlin と AI](kotlin-with-ai.md) – Kotlin を使用して AI 搭載アプリケーションを構築する方法や、Kotlin 開発を支援するために AI を活用する方法について紹介します。
* [Kotlin 開発向け AI ツール](ai-for-development.md) – 対話型開発、AI エージェント、および JetBrains Air を含む大規模なエージェントオーケストレーション向け AI ツールについて解説します。
* [Kotlin AI スキル](kotlin-ai-skills.md) – AI エージェントが Kotlin 固有のタスクをより確実に実行できるようにするための、再利用可能な指示（インストラクション）を活用します。
* [Swift export を使用した Swift との相互運用性](native-swift-export.md) – 最新の Swift export 機能を探索し、慣用的な（idiomatic な）方法で Swift から Kotlin コードを呼び出す方法を学びます。
* [Kotlin/JS プロジェクトのセットアップ](js-project-setup.md) および [Kotlin/JS でのテスト実行](js-running-tests.md) – ブラウザーの設定方法や、ブラウザーテスト用の新しい DSL の使用方法について説明します。
* [Kotlin/JS コンパイラーの機能](js-ir-compiler.md) – Kotlin/JS コンパイラーがパフォーマンス、サイズ、開発速度の観点でコードを最適化する方法について説明します。
* [リフレクション](reflection.md) – プロパティの読み取り、関数の呼び出し、インスタンスの生成を行うために、実行時にプログラムの構造を検査する方法について説明します。
* [Enum クラス](enum-classes.md) – Kotlin の enum クラスをいつどのように使用するかについて説明します。
* [非同期制御フローとサスペンド関数](async-programming.md) – 非同期制御フローに対するさまざまなアプローチを探求し、サスペンド関数を使用してシーケンシャルなスタイルで表現する方法を学びます。
* [コルーチンと Flow – チュートリアル](coroutines-and-flows-tutorial.md) – 記事読み込みアプリケーションを作成しながら、Kotlin コルーチンと Flow の基礎を学びます。
* [KSP による Kotlin コードのモデル化](ksp-kotlin-model.md) – プロセッサが探索できるシンボルの階層として、KSP がソースコードをどのように表現するかを解説します。
* シリアライズフォーマット – [カスタムシリアライズフォーマット](https://kotlinlang.org/docs/serialization-custom-formats.html)を作成する方法、および [CBOR](https://kotlinlang.org/docs/serialization-cbor.html) や [ProtoBuf](https://kotlinlang.org/docs/serialization-protobuf.html) フォーマットを扱う方法について説明します。
* Ktor のアップデート:
  * [HTTP/3 のサポート](https://ktor.io/docs/server-http3.html) – HTTP/3 経由で Ktor アプリケーションを提供する方法について説明します。
  * [型安全な認証](https://ktor.io/docs/server-typed-auth.html) および [型安全なセッション認証](https://ktor.io/docs/server-typed-session-auth.html) – 型安全な認証 API を使用してルートを保護する方法について説明します。
  * [型安全な OAuth 2.0 フロー](https://ktor.io/docs/server-oauth2-flows.html) – 型安全な API を使用して、Ktor サーバーに OAuth 2.0 フローを実装します。
  * [OpenID Connect](https://ktor.io/docs/server-oidc.html) – Ktor で OpenID Connect を使用してユーザーを認証する方法について説明します。
* Exposed のアップデート:
  * [JDBC DAO から R2DBC DAO への移行](https://www.jetbrains.com/help/exposed/migrating-from-jdbc-to-r2dbc-dao.html)
    – DAO コードを JDBC から R2DBC へ移行する方法について説明します。
  * [DAO CRUD 操作](https://www.jetbrains.com/help/exposed/dao-crud-operations.html) – DAO のトピックにおいて、JDBC と並んで R2DBC 固有の例を確認できます。