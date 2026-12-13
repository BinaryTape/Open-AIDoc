[//]: # (title: Kotlin 2.5.0 の新機能)

<show-structure depth="1"/>

<web-summary>新しい言語機能、標準ライブラリのアップデート、JVM、Native、Wasm、JS、Gradle、BTA、および Kotlin コンパイラを網羅した Kotlin 2.5.0 リリースノートをご覧ください。</web-summary>

_[公開日: 2026年12月2日](releases.md#release-history)_

Kotlin 2.5.0 リリースが公開され、[Kotlin/Wasm が Stable（安定版）](#kotlin-wasm-is-stable) になりました！主なハイライトは以下の通りです：

* **言語**: [`only-syntax` モードでの名前ベースの分割代入（name-based destructuring）の安定化、未使用の戻り値チェッカー、およびコンパイル時定数の改善](#stable-language-features)。
* **標準ライブラリ**: [`if` 式の一般的なパターンを簡素化する新しい実験的関数](#new-functions-for-simplifying-common-patterns-with-if-expressions)
  および [Unicode コードポイントの実験的サポート](#support-for-unicode-code-points)。
* **Kotlin/JVM**: [Java 28 のサポート](#kotlin-jvm)。
* **Kotlin/Native**: [新しい DSL を備えた Swift エクスポートの Beta 版](#swift-export-goes-beta-with-a-new-gradle-dsl)。
* **Kotlin Multiplatform**:
  [マルチプラットフォームライブラリの新しい公開フォーマット](#new-publication-format-for-kotlin-multiplatform-libraries)。
* **Kotlin/JS**: [`es2020` ターゲットのサポート](#kotlin-js)。
* **Kotlin コンパイラ**: [`klib` コンパイル時における、より一貫したインライン関数の動作](#consistent-cross-module-function-inlining-during-klib-compilation)。

> Kotlin のリリースサイクルの詳細については、[Kotlin のリリースプロセス](releases.md) を参照してください。
>
{style="tip"}

## Kotlin 2.5.0 へのアップデート {id="update-to-kotlin-2-5-0"}

Kotlin の最新バージョンは、最新バージョンの
[IntelliJ IDEA](https://www.jetbrains.com/idea/download/) および [Android Studio](https://developer.android.com/studio) に含まれています。

新しい Kotlin バージョンにアップデートするには、IDE が最新バージョンに更新されていることを確認し、ビルドスクリプトで [Kotlin バージョンを 2.5.0 に変更](releases.md#update-to-a-new-kotlin-version) してください。

## 新機能 {id=new-stable-features}
<primary-label ref="stable"/>

以前の Kotlin リリースでは、いくつかの新機能が Experimental（実験的）として導入されました。以下の機能が Kotlin 2.5.0 で [Stable（安定版）](components-stability.md#stability-levels-explained) に昇格したため、オプトインなしで使用できるようになりました：

* [Kotlin/Wasm が Stable に](#kotlin-wasm-is-stable)
* [改善されたコンパイル時定数](properties.md#compile-time-constants)。
* オプショナルパラメータに対してバージョンベースのオーバーロードを生成する [`@IntroducedAt` アノテーション](java-to-kotlin-interop.md#overloads-generation)。
* `check` モードでデフォルト有効になった [未使用の戻り値チェッカー](unused-return-value-checker.md)。
* デフォルトとなった `only-syntax` モードでの [名前ベースの分割代入](https://kotlinlang.org/docs/destructuring-declarations.html#name-based-destructuring)。
* [新しい数学定数 TAU](#new-mathematical-constant-tau)
* [新しい `KCallable.container` プロパティ](#retrieving-the-container-of-a-callable-member)
* [新しい `ES2020` ターゲット](#new-es2020-target)
* [npm 依存関係を宣言するための新しい DSL](#new-dsl-for-declaring-npm-dependencies)
* [Gradle 用の新しい Kotlin settings プラグイン](#new-kotlin-settings-plugin)

## 新機能 {id=new-experimental-features}
<primary-label ref="experimental-exp"/>

このリリースでは、以下のプレ安定版（pre-stable）機能が利用可能です。これには [Beta](components-stability.md#stability-levels-explained)、[Alpha](components-stability.md#stability-levels-explained)、
および [Experimental](components-stability.md#stability-levels-explained) ステータスの機能が含まれます：

* [新しい DSL を備えた Swift エクスポートの Beta 版](#swift-export-goes-beta-with-a-new-gradle-dsl)
* [SwiftPM インポートが Beta に](#swiftpm-import-is-now-in-beta)
* [Swift エクスポートによる SwiftPM パッケージの生成](#generating-swiftpm-packages-with-swift-export)
* [コンパニオン拡張とコンパニオンブロック](#companion-extensions-and-blocks)
* [フル value クラス](#full-value-classes)
* [構造クラス（structural classes）の等価性比較に対するチェックの改善](#improved-checks-for-equality-comparisons-on-structural-classes)
* [`if` 式の一般的なパターンを簡素化する新しい関数](#new-functions-for-simplifying-common-patterns-with-if-expressions)
* [Unicode コードポイントのサポート](#support-for-unicode-code-points)
* [webpack を使用しないブラウザアプリケーションのサポート](#support-for-browser-applications-without-webpack)
* [Kotlin/Wasm 向けの新しいブラウザテスト用 DSL](#new-dsl-for-browser-testing)
* [Kotlin Multiplatform 向けの新しいコンパイルスキーム](#new-experimental-compilation-scheme-for-kotlin-multiplatform)
* [Kotlin Multiplatform ライブラリ向けの新しい公開フォーマット](#new-publication-format-for-kotlin-multiplatform-libraries)
* [新しい Node.js ツールチェーンプロビジョニング](#new-node-js-toolchain-provisioning)
* [未使用の戻り値チェッカー用の新しい DSL プロパティ](#new-dsl-properties-for-the-unused-return-value-checker)

## 言語 {id="language"}

Kotlin 2.5.0 では、以前のリリースで導入された複数の言語機能が安定化しました。また、実験的なコンパニオン拡張とブロック、およびフル value クラスも導入されています。

### 安定化した言語機能 {id="stable-language-features"}
<secondary-label ref="language"/>

Kotlin 2.3.0〜2.4.0 では、いくつかの言語機能が [Experimental](components-stability.md#stability-levels-explained) として導入されました。今回のリリースで、以下の機能が [Stable](components-stability.md#stability-levels-explained) になったことをお知らせします：

* [改善されたコンパイル時定数](properties.md#compile-time-constants)。
* オプショナルパラメータに対してバージョンベースのオーバーロードを生成する [`@IntroducedAt` アノテーション](java-to-kotlin-interop.md#overloads-generation)。
* `check` モードでデフォルト有効になった [未使用の戻り値チェッカー](unused-return-value-checker.md)。
* デフォルトとなった `only-syntax` モードでの [名前ベースの分割代入](https://kotlinlang.org/docs/destructuring-declarations.html#name-based-destructuring)。

  このモードでは、現在の分割代入構文 `val (x, y)` は位置ベースの動作を維持し、新しい構文 `(val x, val y)` が名前ベースの分割代入を実行します。この機能の概要は以下の動画で確認できます：

<video src="https://www.youtube.com/v/He8J34KHEY4" title="Kotlin's Name-Based Destructuring"/>

### コンパニオン拡張とブロック {id="companion-extensions-and-blocks"}
<primary-label ref="experimental-opt-in"/>
<secondary-label ref="language"/>

Kotlin 2.5.0 では、コンパニオン拡張（companion extensions）とコンパニオンブロック（companion blocks）が導入されました。

以前は、ある型の名前を介してアクセスできる拡張、関数、プロパティを宣言するには、その型がコンパニオンオブジェクトを定義している必要がありました。コンパニオン拡張とブロックによりこの要件がなくなり、以下のことが可能になります：

* 拡張対象の型がコンパニオンオブジェクトを宣言していなくても、トップレベルの拡張宣言に `companion` 修飾子を追加してコンパニオン拡張を宣言できます。
* クラスやインターフェース内の `companion {}` ブロック内で、オブジェクトインスタンスを作成せずに関数やプロパティを宣言できます。静的メンバーをサポートするプラットフォームでは、コンパイラはこれらの宣言を静的メンバーとして生成します。その結果、JVM 上で `@JvmStatic` を付与する必要がなくなります。

次の例は、`UnitX` をコンパニオン拡張として宣言し、`Zero` をコンパニオンブロック内で宣言する方法を示しています：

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

設計の詳細については、この機能の [KEEP](https://github.com/Kotlin/KEEP/blob/main/proposals/KEEP-0449-companions-block-extension.md) を参照してください。また、こちらの [ブログ記事](https://blog.jetbrains.com/kotlin/2026/09/the-companions-to-come/) でもこの機能について読むことができます。

コンパニオン拡張とブロックは [Experimental](components-stability.md#stability-levels-explained) です。オプトインするには、ビルドファイルに以下のコンパイラオプションを追加してください：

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

フィードバックは [YouTrack](https://youtrack.jetbrains.com/issue/KT-11968) にお寄せいただければ幸いです。

### フル value クラス {id="full-value-classes"}
<primary-label ref="experimental-opt-in"/>
<secondary-label ref="language"/>

> フル value クラスの詳細、および JVM 上の [Project Valhalla](https://openjdk.org/projects/valhalla) とどのように関連しているかについては、こちらの [ブログ記事](https://blog.jetbrains.com/kotlin/2026/11/value-classes-in-kotlin-2-5-0-and-beyond/) を参照してください。
>
{style="note"}

Kotlin 2.5.0 より前は、[インライン value クラス](inline-classes.md) で作成できるカスタムラッパー型は単一の値のみに限られていました。複数のプロパティが必要な型の場合、通常のクラスまたはデータクラスを使用する必要がありました。しかし、それらのクラスでは、同じデータを保持する2つのインスタンスであっても参照によって区別されてしまい、その区別に型としての意味がない場合でも区別されていました。これによりランタイムの最適化が制限され、同じオブジェクト参照が保持されているかどうかにコードが不必要に依存することにつながる可能性がありました。

Kotlin 2.5.0 では、フル value クラス（full value classes）の実験的サポートが導入されました。これにより、プロパティがまとまって値を構成し、個々のインスタンスの同一性（identity）が問題にならない型を定義できます。たとえば、実部と虚部のプロパティを持つ複素数を表すフル value クラス `Complex` を宣言できます：

```kotlin
value class Complex(val real: Double, val imaginary: Double)
```

データクラスと同様に、コンパイラはフル value クラスに対して `equals()`、`hashCode()`、および `toString()` 関数を自動生成します。ただし、以下の違いがあります：

* `componentN()` 関数は生成されません。代わりに、オプトイン不要の [名前ベースの分割代入](destructuring-declarations.md#name-based-destructuring) を使用できます。
* `copy()` 関数は生成されません。将来のリリースでは、代わりに `copy vars` を使用できるようになる予定です。詳細については、[KT-44653](https://youtrack.jetbrains.com/issue/KT-44653) を参照してください。

フル value クラスとデータクラスの違いの詳細については、[KEEP](https://github.com/Kotlin/KEEP/blob/main/proposals/KEEP-0454-better-immutability-value-classes-MFVC.md#multi-field-value-classes) を参照してください。

#### 抽象 value クラス {id="abstract-value-classes"}

フル value クラスは抽象（abstract）にすることもできます。[インターフェース](interfaces.md) とは異なり、すべてのサブクラスインスタンスの構築時に実行される初期化ロジックを定義できます。

たとえば、`OrderedInterval` value クラスはコンストラクタパラメータとして `start` と `end` を受け取ります。`IntInterval` value クラスは、その値を `start` プロパティと `end` プロパティに格納します。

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

#### Value オブジェクト {id="value-objects"}

プロパティを持たないフル value クラスを宣言することもできます。これらは _value オブジェクト_ と呼ばれ、状態やトークンなど、可能な値が1つしかなく同一性を持たない型を表すのに役立ちます。例えば：

```kotlin
sealed interface UserResponse

value class UserFound(val user: User) : UserResponse
value object UserUnknown : UserResponse
```

詳細については、KEEP の [value オブジェクトに関するセクション](https://github.com/Kotlin/KEEP/blob/main/proposals/KEEP-0454-better-immutability-value-classes-MFVC.md#value-objects) を参照してください。

#### 有効化する方法 {id=how-to-enable-full-value-classes}

この機能は [Experimental](components-stability.md#stability-levels-explained) です。オプトインするには、ビルドファイルに以下のコンパイラオプションを追加してください：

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

### 構造クラスの等価性比較に対するチェックの改善 {id="improved-checks-for-equality-comparisons-on-structural-classes"}
<primary-label ref="experimental-opt-in"/>
<secondary-label ref="language"/>

Kotlin 2.5.0 では、データクラス、データオブジェクト、final な value クラス、および enum クラス（総称して _構造クラス（structural classes）_）が関与する等価性比較の追加解析が導入されました。

コンパイラはこれらのクラスに対して厳格な等価性チェックを適用し、オペランドの既知の型に基づいて、常に `false`（`==` の場合）または `true`（`!=` の場合）を返す比較を報告します。これらのチェックは、両方のクラスが同じプロパティを共有している場合であっても、ベクトルとポイントを比較してしまうようなミスを検出するのに役立ちます：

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
        // Vector が Point と比較されています。
    }
    // ...
}
```

この機能を有効にするには、ビルドファイルに以下のコンパイラオプションを追加してください：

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

本リリースでは、Kotlin 標準ライブラリに `if` 式を簡素化する実験的関数が追加されたほか、Unicode コードポイントの実験的サポートも追加されました。

### 新しい数学定数 TAU {id="new-mathematical-constant-tau"}
<secondary-label ref="standard-library"/>

Kotlin 2.5.0 では、`kotlin.math` パッケージに `TAU` 定数が導入されました。

`TAU` は、円の円周と半径の比率を表す `Double` 型のコンパイル時定数です。これは `2 * PI`、つまり約 6.28319 に相当します。円の1周は `TAU` ラジアンであるため、円の任意の部分を表現するために使用できます。たとえば、4分の1回転は `TAU / 4` ラジアンです。

`TAU` を使用すると一部の数式が読みやすくなり、独自の `2 * PI` 定数を宣言する必要がなくなります。

### `if` 式の一般的なパターンを簡素化する新しい関数 {id="new-functions-for-simplifying-common-patterns-with-if-expressions"}
<primary-label ref="experimental-opt-in"/>
<secondary-label ref="standard-library"/>

Kotlin 2.5.0 では、`Boolean` 値を返す前に検証したり、その値に応じて null 許容の結果を生成したりできる新しい標準ライブラリ関数が導入されました。

以前は、これらのパターンには `else` 分岐を持つ明示的な `if` 式が必要でした。これからは以下の関数を使用して簡素化できます：

* `onTrue()`: `Boolean` が `true` の場合に指定されたコードブロックを実行し、元の `Boolean` 値を返します。
* `onFalse()`: `Boolean` が `false` の場合に指定されたコードブロックを実行し、元の `Boolean` 値を返します。
* `ifOrNull()`: `Boolean` が `true` の場合に指定されたコードブロックを実行してその結果を返し、`false` の場合はブロックを実行せずに `null` を返します。

これらの関数は [Experimental](components-stability.md#stability-levels-explained) であり、`@OptIn(ExperimentalStdlibApi::class)` アノテーションまたは `-opt-in=kotlin.ExperimentalStdlibApi` コンパイラオプションによるオプトインが必要です。

次の例は、これらの関数の使用方法を示しています：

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

フィードバックは [YouTrack](https://youtrack.jetbrains.com/issue/KT-6938) にお寄せいただければ幸いです。

### Unicode コードポイントのサポート {id="support-for-unicode-code-points"}
<primary-label ref="experimental-opt-in"/>
<secondary-label ref="standard-library"/>

Kotlin 2.5.0 では、`kotlin.text.unicode` パッケージに `CodePoint` インライン value クラスと関連 API が導入されました。これにより、プラットフォームをまたいで Unicode コードポイントを扱えるようになります。

Kotlin において、`Char` は単一の UTF-16 コードユニットを表します。しかし、一部の Unicode コードポイントはサロゲートペア（代用対）と呼ばれる2つの `Char` 値を必要とします。プログラムが文字列を一連の `Char` 値としてイテレーションすると、サロゲートペアの各半分が別個の要素として処理されます。

`CodePoint` value クラスは Unicode コードポイントを表し、その整数値を格納するための基礎となる型として `Int` を使用します。これにより、コードポイントを表すために必要な UTF-16 コードユニットの数、Unicode カテゴリ、文字・数字・空白のいずれであるかなどのプロパティへのアクセスが提供されます。

新しい API を使用すると、コードポイントのカウントやイテレーション、大文字小文字の変換、テキスト内での追加、挿入、置換、削除が可能です。また、コードポイントの比較、算術演算の実行、範囲の作成、テキストの双方向トラバースも可能です。テキスト API では、位置の指定に引き続き UTF-16 コードユニットのオフセットが使用されます。

これらの API は [Experimental](components-stability.md#stability-levels-explained) であり、`@OptIn(ExperimentalUnicodeApi::class)` アノテーションまたは `-opt-in=kotlin.text.unicode.ExperimentalUnicodeApi` コンパイラオプションによるオプトインが必要です。

詳細については、この機能の [KEEP](https://github.com/Kotlin/KEEP/blob/main/proposals/stdlib/KEEP-0400-unicode-codepoints.md) を参照してください。

## Kotlin/JVM {id="kotlin-jvm"}
<secondary-label ref="jvm"/>

Kotlin 2.5.0 では、Java 28 バイトコードのサポートと、呼び出し可能メンバー（callable members）の宣言コンテナを取得するための新しい `container` プロパティが追加されました。

### 呼び出し可能メンバーのコンテナの取得 {id="retrieving-the-container-of-a-callable-member"}
<secondary-label ref="jvm"/>

従来、プロパティや関数の参照を宣言しているクラスを取得するための公開 API はありませんでした。通常のメンバーの場合、唯一の選択肢は `((callable as PropertyReference1Impl).owner as ClassReference).jClass.kotlin` のように内部クラスへキャストすることでした。`companion` ブロック内で宣言されたメンバーについては、コンテナを取得することは不可能でした。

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

クラス、インターフェース、またはオブジェクトのメンバーの場合、このプロパティは対応する `KClass` を返します。トップレベルの宣言の場合はファイルクラスを返し、ローカル関数やローカルの委譲プロパティの場合は `null` を返します。

## Kotlin Multiplatform {id="kotlin-multiplatform"}

Kotlin 2.5.0 では、SwiftPM インポートが Beta になりました。また、本リリースでは、公開されるマルチプラットフォームライブラリのサイズを大幅に削減する新しい公開フォーマットとともに、Kotlin Multiplatform 向けの実験的なコンパイルスキームも導入されています。

### SwiftPM インポートが Beta に {id="swiftpm-import-is-now-in-beta"}
<primary-label ref="beta"/>
<secondary-label ref="multiplatform"/>

[Kotlin Multiplatform プロジェクトに SwiftPM 依存関係を追加する](https://kotlinlang.org/docs/multiplatform/multiplatform-spm-import.html) メカニズムが Beta になりました。これにより、Firebase や Google Maps などの一般的な iOS ネイティブ SDK の統合や、Swift パッケージに依存する KMP ライブラリの公開が可能になります。

今後は安定化とユーザーフィードバックの反映が進められますので、発見した問題は [YouTrack](https://kotl.in/issue) に報告するか、[専用の Slack チャンネル](https://kotlinlang.slack.com/archives/C09TW68099C) でサポートをお求めください。

### Kotlin Multiplatform 向けの新しい実験的コンパイルスキーム {id="new-experimental-compilation-scheme-for-kotlin-multiplatform"}
<primary-label ref="experimental-opt-in"/>
<secondary-label ref="multiplatform"/>

Kotlin 2.5.0 では、コンパイラが共通ソースセット（common source sets）を IDE とより一貫して処理できるようにする、Kotlin Multiplatform（KMP）向けの実験的なコンパイルスキームが導入されました。この変更により、共通コードが誤ってプラットフォーム固有の宣言に解決されるのを防ぎ、オーバーロードの解決と型推論の一貫性を向上させ、共通ソースセットのインクリメンタルコンパイルの実装を可能にします。KMP の個別コンパイル（separate compilation）の詳細や試用方法については、こちらの [ブログ記事](https://blog.jetbrains.com/kotlin/2026/09/a-more-reliable-compilation-scheme-for-kotlin-multiplatform-modules/) を参照してください。

### Kotlin Multiplatform ライブラリ向けの新しい公開フォーマット {id="new-publication-format-for-kotlin-multiplatform-libraries"}
<primary-label ref="experimental-opt-in"/>
<secondary-label ref="multiplatform"/>

Kotlin 2.5.0 では、公開ライブラリのサイズを大幅に削減する Kotlin Multiplatform ライブラリ向けの新しい公開フォーマットが導入されました。この新しいフォーマットでは、プラットフォームアーティファクト（JVM と Android を除く）が単一の `.kar` アーカイブ（XZ で追加圧縮された ZIP アーカイブ）として公開されます。

この変更は、Maven Central に最近導入された [公開サイズ制限](https://central.sonatype.org/publish/maven-central-publishing-limits/) に対応するものです。新しいフォーマットでは、新しいターゲットを追加しても新しいファイルが作成されないため、公開サイズが大幅に増加することはありません。場合によっては、全体の公開サイズが以前の単一ターゲットのものよりも小さくなることもあります。たとえば、[cryptography-kotlin](https://github.com/whyoleg/cryptography-kotlin) ライブラリでは、マルチモジュールプロジェクト全体で公開アーティファクトセットが 7,539 ファイル・91 MB から 1,036 ファイル・23 MB に減少しました。

特定のモジュールで新しいフォーマットを有効にするには、そのモジュールのビルドスクリプトで次のように設定します：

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

新しいフォーマットでの公開はまだ [Experimental](components-stability.md#stability-levels-explained) ですが、このようなアーティファクトの消費（利用）はすでにすべてのプロジェクトでサポートされています。この変更はライブラリの作者にのみ関連し、アプリケーション開発者には影響しません。

フィードバックや問題の報告は [YouTrack](https://kotl.in/issue) にお寄せください。

### JVM ターゲット向け共通コードのインクリメンタルコンパイル {id="incremental-compilation-of-common-code-for-jvm-targets"}
<primary-label ref="experimental-opt-in"/>
<secondary-label ref="multiplatform"/>

Kotlin 2.5.0 では、同一モジュール内で JVM をターゲットとする共通コードに対する実験的なインクリメンタルコンパイルが導入されました。

以前は、JVM または Android ターゲットを持つマルチプラットフォームモジュールで共通コードを変更すると、Gradle はモジュール全体を非インクリメンタルに再コンパイルしていました。これは、インクリメンタルコンパイル中に `commonMain` が誤って `jvmMain` などのプラットフォームソースセットからの宣言を参照してしまう可能性があり、インクリメンタルビルドがクリーンビルドと異なる結果を生む可能性があったためです。

現在は、コンパイラが各宣言がどのソースセットから来ているかを追跡します。共通コードを変更した場合、影響を受けるファイルのみが再コンパイルされ、共通コードは引き続きプラットフォーム固有の宣言を参照できません。その結果、インクリメンタルビルドはクリーンビルドと同じ動作を維持しながら、高速性を保ちます。

これを試すには、`gradle.properties` ファイルに以下のプロパティを追加してください：

```properties
kotlin.jvm.enableIncrementalCompilationOfCommonSources=true
```

JVM および Android ターゲットの場合、この機能は共通コードが変更されたモジュール内の影響を受けるファイルのインクリメンタル再コンパイルを有効にします。その変更が依存モジュールにも影響を与える場合、[新しい実験的コンパイルスキーム](#new-experimental-compilation-scheme-for-kotlin-multiplatform) がインクリメンタル再コンパイルの正確性を保証します。

フィードバックは [YouTrack](https://kotl.in/issue) にお寄せいただければ幸いです。

## Kotlin/Native {id="kotlin-native"}

Kotlin 2.5.0 では、Xcode 27 のサポートが追加され、新しい Gradle DSL と SwiftPM パッケージ生成を備えた Swift エクスポートが Beta に昇格しました。

### Xcode 27 のサポートとネイティブターゲットサポートの変更 {id="support-for-xcode-27-and-changes-to-native-target-support"}
<secondary-label ref="native"/>

Kotlin 2.5.0 より、Kotlin/Native コンパイラは Xcode の最新の安定メジャーバージョンである Xcode 27.0 をサポートします。

Xcode をアップデートして最新の API にアクセスし、Apple オペレーティングシステム向けの Kotlin プロジェクトの作業を継続できます。

これに伴い、Apple が最新の Xcode バージョンで 32 ビットの watchOS ターゲットをサポートしなくなったため、`watchosArm32` Kotlin/Native ターゲットの非推奨レベルがエラーに引き上げられました。

また、本リリースでは、従来の Intel チップベースの Apple ターゲットである `macosX64`、`tvosX64`、および `watchosX64` の非推奨サイクルも継続しています。現在、コンパイラはこれらのターゲットを処理する際にエラーを出力します。

詳細については、[Kotlin/Native のターゲットサポート](native-target-support.md) を参照してください。

### 新しい Gradle DSL とともに Swift エクスポートが Beta に {id="swift-export-goes-beta-with-a-new-gradle-dsl"}
<primary-label ref="beta"/>
<secondary-label ref="native"/>

Kotlin 2.5.0 では、Swift エクスポートが [Beta](components-stability.md#stability-levels-explained) に昇格し、よりエルゴノミックな Gradle DSL が導入されました。新しい DSL により重複が削減され、設定の再利用性が向上し、Kotlin コードを Swift に公開するのが容易になります。

主な変更点は以下の通りです：

| 機能 | 変更前 | 変更後 |
|---|---|---|
| エントリポイント | `swiftExport {}` | `export { swift {} }` |
| 折りたたみルールプロパティ | `flattenPackage = "com.example.sandbox"` | `rootPackage = "com.example.sandbox"` |
| 宣言された依存関係のエクスポート | `export(project(":subproject")) {}` | 自動的にエクスポート。明示的な `export()` は不要 |
| 依存関係設定のオーバーライド | `export(libs.utils) {}` | `xcodeIntegration { configure(libs.utils) {} }` |
| コンパイラ引数 | `configure { freeCompilerArgs.add("-Xexpect-actual-classes") }` | 削除 |

新しい Swift エクスポート DSL を使用した完全なビルド設定は以下の通りです：

```kotlin
// subproject/build.gradle.kts
kotlin {

    iosArm64()
    iosSimulatorArm64()

    // この設定は、":subproject" が ":shared" の依存関係として
    // エクスポートされる際に使用されます
    export {
        swift {
            // ルートモジュール名を設定
            moduleName = "Subproject"

            // 折りたたみルールを設定
            // 生成された Swift コードからパッケージプレフィックスを削除します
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
            // 生成された Swift コードからパッケージプレフィックスを削除します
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
                // これらの依存関係は Swift エクスポートに
                // 自動的に含まれます
                api(project(":subproject"))
                api(libs.utils)
            }
        }
    }
}
```
{initial-collapse-state="collapsed" collapsible="true" collapsed-title="完全な DSL の例"}

さらに、Swift エクスポートの設定が公開可能になりました。ライブラリの作者がオプションのオーバーライドを提供している場合、Gradle は Swift エクスポート中にそれらを自動的に読み込んで適用します。

問題が発生した場合は、[YouTrack](https://kotl.in/issue) に報告するか、[招待をリクエスト](https://surveys.jetbrains.com/s3/kotlin-slack-sign-up?_gl=1*ju6cbn*_ga*MTA3MTk5NDkzMC4xNjQ2MDY3MDU4*_ga_9J976DJZ68*MTY1ODMzNzA3OS4xMDAuMS4xNjU4MzQwODEwLjYw) して [#swift-export](https://kotlinlang.slack.com/archives/C073GUW6WN9) Slack チャンネルにご参加ください。

### Swift エクスポートによる SwiftPM パッケージの生成 {id="generating-swiftpm-packages-with-swift-export"}
<primary-label ref="beta"/>
<secondary-label ref="native"/>

Kotlin 2.5.0 では、直接統合する代替手段として、ネイティブの Apple アプリ（iOS、macOS など）から利用できる自己完結型の Swift パッケージを生成するように Swift エクスポートを設定できます。なお、Swift パッケージを**インポート**しているプロジェクトでは、このメカニズムはまだ使用できません。Swift パッケージをインポートするプロジェクトのサポートは、Kotlin 2.5.20 で予定されています。詳細については、[KT-90005](https://youtrack.jetbrains.com/issue/KT-90005) を参照してください。

Swift パッケージ生成を有効にするには、ビルドスクリプトで `export.swift.swiftPackageIntegration` DSL を使用します。詳細については、[Swift エクスポートのドキュメント](native-swift-export-setup.md#swift-package-generation) を参照してください。

## Kotlin/Wasm {id="kotlin-wasm"}

Kotlin 2.5.0 より、Kotlin/Wasm は Stable になりました。また、本リリースではサスペンドラムダのバイナリサイズの削減、ブラウザアプリケーション向けの webpack 不要モードのサポート、および新しいブラウザテスト用 DSL の `wasmJs` ターゲットへの拡張が行われています。

### Kotlin/Wasm が Stable に {id="kotlin-wasm-is-stable"}
<secondary-label ref="wasm"/>

Kotlin 2.5.0 より、Kotlin/Wasm は [Stable](components-stability.md#stability-levels-explained) となり、本番環境で使用できるようになりました。

Beta と比較して、Stable の Kotlin/Wasm は生成されるバイナリのサイズを削減しているため、Kotlin/Wasm アプリケーションの読み込みが高速化されます。また、Kotlin/Wasm のセマンティクスが他の Kotlin ターゲットと整合され、同じコードがどこで実行されても一貫して動作するようになります。

Stable の Kotlin/Wasm API は [Kotlin の互換性ルール](kotlin-evolution-principles.md#incompatible-changes) に従います。互換性を破る変更が必要な場合は、スムーズな移行パスを提供し、コードを更新する時間を確保します。なお、この安定化には、[JavaScript との相互運用性](wasm-js-interop.md)、[WebAssembly Component Model のサポート](wasm-overview.md#webassembly-component-model)、一般的な WebAssembly 相互運用性のための [`@WasmImport` および `@WasmExport` アノテーション](wasm-faq.md#how-can-i-import-and-export-functions-directly-between-wasm-modules) は含まれません。これらは現在も進化中であり、将来のリリースで変更される可能性があります。

使用を開始するには、[Compose Multiplatform を使用して Web アプリをビルド](wasm-get-started.md) するか、[WASI を使用して Kotlin/Wasm アプリケーションを実行](wasm-wasi.md) してください。[#webassembly Slack チャンネル](https://kotlinlang.slack.com/archives/CDFP59223) でフィードバックを共有するか、[YouTrack](https://kotl.in/issue) で問題を報告してください。

### サスペンドラムダのバイナリサイズ削減 {id="reduced-binary-size-for-suspend-lambdas"}
<secondary-label ref="wasm"/>

Kotlin 2.5.0 では、[ラムダのクラス共有](whatsnew2420.md#reduced-binary-size-for-lambdas-and-functional-interfaces) がサスペンドラムダにも拡張されました。サスペンドラムダごとに個別のクラスを生成する代わりに、コンパイラは同じ形状のラムダに対して共有クラスを再利用するようになりました。このアプローチにより、デプロイされる Kotlin/Wasm アプリケーションのバイナリサイズが平均で 3%〜4% 削減されます。

この変更により動的な呼び出しが増加するため、実行時のパフォーマンスに影響を与える可能性があります。問題が発生した場合は、[課題トラッカー](https://youtrack.jetbrains.com/issue/KT-87125) に報告してください。

### webpack を使用しないブラウザアプリケーションのサポート {id="support-for-browser-applications-without-webpack"}
<primary-label ref="experimental-opt-in"/>
<secondary-label ref="wasm"/>

これまで、Kotlin/Wasm の `browser {}` 環境では、配布用アプリケーションのバンドルや開発サーバーでの実行に webpack を使用していました。Webpack は主に npm の依存関係をバンドルするために必要ですが、Kotlin/Wasm アプリケーションでは通常それらはごくわずかです。また、別のバンドラーや独自のセットアップを使いたい場合もあるでしょう。

Kotlin 2.5.0 では、ES モジュールと [インポートマップ（import maps）](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/script/type/importmap) を基盤とした代替モードが導入されました。配布タスクは、コンパイルされたファイルと npm 依存関係を専用のディレクトリにコピーし、インポートマップを生成します。その結果をそのままデプロイすることも、任意のバンドラーでさらに処理することもできます。このモードを有効にするには、ビルドファイルに以下を追加します：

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

webpack ベースのセットアップは引き続きデフォルトであり、既存のビルドには影響しません。

フィードバックは [YouTrack](https://youtrack.jetbrains.com/issue/KT-87136) にお寄せいただければ幸いです。

### ブラウザテスト用の新しい DSL {id="new-dsl-for-browser-testing"}
<primary-label ref="experimental-opt-in"/>
<secondary-label ref="wasm"/>

Kotlin 2.4.20 では、非推奨となった Karma テストランナーの代替として、[Kotlin/JS 向けの実験的なブラウザテスト用 DSL](whatsnew2420.md#a-new-dsl-for-browser-testing) が導入されました。Kotlin 2.5.0 では、同じ DSL が `wasmJs` ターゲットでも有効になりました。

以前は、Kotlin/Wasm テストをブラウザで実行するには Karma を使用するしかありませんでした。新しい DSL を使用すると、Kotlin Gradle プラグインは Chromium、Firefox、WebKit（Safari）のブラウザエンジンをサポートするブラウザドライバおよびディストリビューションマネージャとして [Playwright](https://playwright.dev/) を使用します。ブラウザを手動でインストールする必要はありません。

新しいブラウザテスト用 DSL を試すには、`wasmJs {}` および `js {}` ターゲットの `browser {}` ブロック内に `test {}` ブロックを追加し、`@OptIn(ExperimentalJsTestDsl::class)` アノテーションでオプトインします：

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

同じターゲット内で、新しい `test {}` ブロックを `testTask { useKarma { } }` ブロックと一緒に使用することはできません。移行するには、Karma の設定を削除し、代わりに一致するブラウザランナーを有効にしてください。詳細については、[ブラウザで Kotlin/Wasm コードのテストを実行する](wasm-run-tests.md) を参照してください。

新しいブラウザテスト用 DSL は鋭意開発中です。フィードバックは [YouTrack](https://youtrack.jetbrains.com/issue/KT-87082) にお寄せいただければ幸いです。

## Kotlin/JS {id="kotlin-js"}

Kotlin 2.5.0 では、`es2020` コンパイルターゲット、npm 依存関係のための新しい DSL、Node.js ツールチェーンの改善、および新しい TypeScript 生成スキーマが追加されました。

### 新しい ES2020 ターゲット {id="new-es2020-target"}
<secondary-label ref="js"/>

Kotlin 2.5.0 では、Kotlin/JS コンパイラと Gradle プラグインに `es2020` ターゲットが追加されました。以前は `es5` と `es2015` ターゲットのみが利用可能で、ES2015 をターゲットにする際には `BigInt` などの新しい JavaScript 機能のサポートを個別に有効にする必要がありました。ES2020 をターゲットにすることで、追加の設定なしで `BigInt` を含む ECMAScript 2020 までのすべてのサポートされている JavaScript 機能を使用できます。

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

Kotlin 2.5.0 では、バージョンやローカルパッケージを遅延指定するオプションを備えた、npm 依存関係を直接宣言するための専用 DSL が導入されました。

UX の向上に加え、新しい DSL によりプラグインが非推奨の内部 Gradle API に依存しなくなり、コンフィギュレーション回避（configuration avoidance）が向上し、Kotlin/JS および Kotlin/Wasm プロジェクトでの [Gradle の分離プロジェクト（isolated projects）](https://docs.gradle.org/current/userguide/isolated_projects.html) のサポートに向けた基盤が整います。

従来は、`implementation(npm("cowsay", "^1.0.0"))` のように、`npm()` 関数で作成した依存関係を Maven の依存関係と一緒に Gradle コンフィギュレーションに渡していました。Gradle コンフィギュレーションは Maven リポジトリに公開された依存関係を対象としているため、Gradle は npm パッケージの扱い方を知りません。以前これらをサポートするには内部 Gradle API が必要であり、コンフィギュレーションの種類は効果がありませんでした（`implementation`、`api`、`compileOnly`、`runtimeOnly` はまったく同じように動作していました）。新しい DSL により、npm 依存関係の解決は Gradle コンフィギュレーションに依存しなくなりました。

新しい DSL では、ソースセットの `dependencies {}` ブロックで npm 依存関係を直接宣言できます。呼び出す関数によって、依存関係が生成される `package.json` ファイルのどのフィールドに配置されるかが決まります：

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

Gradle コンフィギュレーションに npm 依存関係を追加すると非推奨警告が発生するようになり、IDE はコンフィギュレーションラッパーを削除するためのクイックフィックスを提案します。他の `package.json` フィールド用の関数は、一貫性を保つために名前が変更されました：

| 非推奨の関数 | 新しい関数 | コメント |
|---|---|---|
| `devNpm()` | `npmDev()` | |
| `optionalNpm()` | `npmOptional()` | |
| `peerNpm()` | `npmPeer()` | ファイルベースの依存関係はサポートしません。 |

新しい関数は `Provider<String>` によるバージョン指定も受け付けます。ローカルパッケージの場合、`npm()`、`npmDev()`、および `npmOptional()` 関数は `File` による場所の指定を受け付けます。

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

コンパイル時に、使用されるすべてのソースセット（`commonMain`、`webMain`、`jsMain` など）から npm 宣言が収集されるようになりました。`package.json` のフィールドにはパッケージを一度しかリストできないため、プラグインは重複した宣言を次のようにマージします：

* 同一の宣言は重複排除されます。
* `file:`、`git:`、tarball URL などの場所指定子はマージできないため、プラグインはすべての競合とそのソースセットをリストした単一の診断情報として報告します。

詳細については、[npm 依存関係](js-project-setup.md#npm-dependencies) を参照してください。

### 新しいデフォルト Node.js バージョン {id="new-default-node-js-version"}
<secondary-label ref="js"/>

Kotlin/JS プロジェクトの場合、Kotlin Gradle プラグインはホスト上に Node.js 環境を自動的にダウンロードしてインストールします。これまで、デフォルトでは Node.js 24.16.0 が使用されていました。このバージョンには [証明書セキュリティインシデント](https://emudhra.com/en/post/certificate-security-incident) の影響を受けた eMudhra ルート証明書がバンドルされているため、ビルドが侵害された証明書を信頼してしまう状態になっていました。

Kotlin 2.5.0 より、プラグインはデフォルトで Node.js 24.22.1 を使用するようになり、影響を受ける証明書は含まれなくなりました。追加の変更は不要です。Kotlin 2.5.0 にアップデートすると、プロジェクトは自動的に新しいデフォルトを採用します。

別の Node.js バージョンが必要な場合は、引き続きサブプロジェクトまたはプロジェクト全体に対して [明示的に設定](js-project-setup.md#change-node-js-version) できます。

### 新しい Node.js ツールチェーンプロビジョニング {id="new-node-js-toolchain-provisioning"}
<primary-label ref="experimental-opt-in"/>
<secondary-label ref="js"/>

Kotlin 2.5.0 では、Kotlin Gradle プラグインが Node.js をダウンロードおよびインストールするための新しい方法である Node.js ツールチェーンが導入されました。このツールチェーンはビルド全体で共有される Gradle ビルドサービス内で動作し、以下の特徴があります：

* Gradle リポジトリを設定することなく、[公式 Node.js ウェブサイト](https://nodejs.org/dist) から直接 Node.js ディストリビューションをダウンロードします。
* ディストリビューションを Kotlin ユーザーホームディレクトリ（デフォルトでは `~/.kotlin/toolchains/nodejs`）にインストールします。各ディストリビューションは、バージョンおよびプラットフォームごとに一度だけダウンロードされます。並列実行されるビルドを含め、マシン上のすべてのビルドが同じディストリビューションを再利用します。
* タスクが Node.js 実行ファイルを必要とする場合にのみインストールをセットアップします。

以前は、プラグインはルートプロジェクトを通じて Node.js をセットアップしていました。サブプロジェクトは設定フェーズでこれを使用し、ディストリビューションはプラグインが動的に追加・削除するアドホックな Ivy リポジトリを介して依存関係として解決されていました。この設計は分離プロジェクトを破壊し、一元管理されたリポジトリ宣言と競合していました。

#### Node.js ツールチェーンの有効化 {id="enable-the-node-js-toolchain"}

Node.js ツールチェーンを有効にするには、`settings.gradle.kts` ファイルに `org.jetbrains.kotlin.ecosystem` settings プラグインを適用し、ツールチェーンサービスを明示的に登録します。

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

オフラインビルドなどで、ホストにすでにインストールされている Node.js インスタンスを使用するには、代わりに事前インストール済みサービス（pre-installed service）を選択します。明示的なパスを設定しない場合、プラグインは `PATH` から `node` を使用します：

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

ツールチェーンの設定はビルドレベルでのみ利用可能であるため、サブプロジェクトが競合するツールチェーンオプションを宣言することはできません。回避策として以前 `repositoriesMode = PREFER_SETTINGS` を使用して Ivy リポジトリを手動で宣言していた場合は、それを削除できます。

ツールチェーンを有効にするまで、プロジェクトは従来のルートプロジェクトのセットアップを使用し続けます。`version` や `download = false` などの `NodeJsEnvSpec` 設定は、Kotlin/JS および Kotlin/Wasm ターゲットで引き続き機能します。

#### Node.js バージョンの選択 {id="select-a-node-js-version"}

Kotlin 2.5.0 では `kotlin.defaultNodeJsVersion` Gradle プロパティが追加され、Node.js ツールチェーンと従来のルートプロジェクトセットアップの両方でデフォルトの Node.js バージョンを変更できるようになりました：

```properties
kotlin.defaultNodeJsVersion=24.22.1
```

現在、Node.js ツールチェーンは `NodeJsEnvSpec.version` の設定を無視します（この設定は従来のメカニズムでは引き続きサポートされています）。将来のリリースでは、操作ごとに Node.js バージョンを選択できるようにすることを計画しています（たとえば、npm 依存関係の解決用とテスト実行用で別々のバージョンを使用するなど）。

詳細については、[Node.js ツールチェーンプロビジョニング](js-project-setup.md#node-js-toolchain-provisioning) を参照してください。
フィードバックは [YouTrack](https://youtrack.jetbrains.com/issue/KT-88882) にお寄せいただければ幸いです。

### サスペンド関数インターフェース実装に対する新しい診断 {id="new-diagnostic-for-implementing-suspend-function-interfaces"}
<secondary-label ref="js"/>

Kotlin/JS では、クラスがサスペンド関数インターフェースを実装できます：

```kotlin
class BackgroundTask : suspend () -> Unit {
    override suspend fun invoke() {
        println("Running")
    }
}
```

このようなコードは正常にコンパイルされますが、JavaScript では完全にはサポートされていません。インスタンスをサスペンド関数インターフェースにアップキャストすると、JavaScript はその値を通常の関数として扱い、呼び出し時に実行時 `TypeError` をスローします：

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

この制限をコンパイル時に可視化するため、Kotlin 2.5.0 では診断機能が導入され、サスペンド関数インターフェースを実装しているすべての Kotlin/JS クラスに対して警告が報告されるようになりました。

ただし、サスペンド関数インターフェースにキャストせずにインスタンスを直接呼び出すことは有効なユースケースであり、期待通りに動作します：

```kotlin
suspend fun main() {
    val task = BackgroundTask()
    task.invoke()  // 正常に動作
    task()         // 正常に動作
}
```

コンパイラは同様のすべてのケースに対してこの診断を報告するため、キャストが含まれていないことが確実な場合は、警告を抑制できます：

```kotlin
@Suppress("IMPLEMENTING_SUSPEND_FUNCTION_INTERFACE")
class BackgroundTask : suspend () -> Unit {
    override suspend fun invoke() {
        println("Running")
    }
}
```

それ以外の場合は、通常のメソッドを持つ通常のクラスまたはサスペンドラムダを使用してください。

フィードバックは [YouTrack](https://youtrack.jetbrains.com/issue/KT-64821) にお寄せいただければ幸いです。

### 新しい TypeScript 生成スキーマ {id="new-typescript-generation-schema"}
<secondary-label ref="js"/>

Kotlin 2.5.0 では、TypeScript 生成を刷新しました。JS IR コンパイラから直接宣言を生成する代わりに、独立した Analysis API を使用するようになりました。この変更により、2つの新機能が導入されました：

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

参照先の型がエクスポート可能である限り、[型エイリアス](type-aliases.md) に [`@JsExport`](js-to-kotlin-interop.md#jsexport-annotation) アノテーションを付与できるようになりました。コンパイラは対応する TypeScript の型エイリアスを生成するため、長い元の型を繰り返す代わりに、Kotlin と TypeScript で同じ短い名前を使用できます：

```kotlin
// Kotlin
@JsExport
class Product(val id: String, val title: String)

@JsExport
typealias Catalog = Array<Product>

@JsExport
fun firstProduct(catalog: Catalog): Product = catalog.first()
```

生成された宣言ファイルは `Catalog` という名前を保持します：

```typescript
// TypeScript
declare type Catalog = Array<Product>;
declare function firstProduct(catalog: Catalog): Product;
```

詳細については、[`@JsExport` アノテーション](js-to-kotlin-interop.md#jsexport-annotation) を参照してください。

#### KDoc コメントを TypeScript 宣言ファイルへエクスポート {id="export-of-kdoc-comments-to-typescript-declaration-files"}
<primary-label ref="experimental-opt-in"/>
<secondary-label ref="js"/>

Kotlin 2.5.0 では、エクスポートされた Kotlin 宣言から生成された `.d.ts` 宣言ファイルへ [KDoc](kotlin-doc.md) コメントをコピーするオプションが導入されました。

以前は、宣言ファイルの生成中にすべてのドキュメントコメントが失われていたため、エクスポートされた API には TypeScript 側で説明がありませんでした。新しいオプションを有効にすると、TypeScript ライブラリのユーザーは、Kotlin ユーザーと同じ説明、パラメータの解説、例を IDE 内で確認できるようになります。

オプトインするには、`build.gradle.kts` ファイルに `-Xexport-kdoc` コンパイラオプションを追加します：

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

たとえば、次のようなドキュメント付きの Kotlin 宣言があるとします：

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

`.d.ts` 宣言ファイルを生成する際、ドキュメントが保持されるようになりました：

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

フィードバックは [YouTrack](https://youtrack.jetbrains.com/issue/KT-56493) にお寄せいただければ幸いです。

### Definitely non-nullable 型へのキャストのサポート {id="support-for-casts-to-definitely-non-nullable-types"}
<secondary-label ref="js"/>

Kotlin 2.5.0 では、Kotlin/JS において `T & Any` などの [Definitely non-nullable 型](generics.md#definitely-non-nullable-types) へのキャストがサポートされ、Kotlin/JVM や Kotlin/Native と動作が整合されました。

以前の Kotlin/JS では、`null` を非 null 許容型にキャストした際に `ClassCastException` がスローされていたため、共通コードが JS 上で異なる動作をする可能性がありました。現在では、`null` 値のキャストに失敗すると `NullPointerException` がスローされます：

```kotlin
fun <T> castToNonNull(value: T) = value as (T & Any)

fun main() {
    // NullPointerException をスロー
    castToNonNull<String?>(null)
}
```

新しい動作はデフォルトで有効です。これは互換性を破る変更（breaking change）であるため、このようなキャストに対して `ClassCastException` をキャッチしているコードがあれば更新してください。

### 型を TypeScript の `unknown` としてエクスポート {id="export-types-as-typescript-unknown"}
<primary-label ref="experimental-opt-in"/>
<secondary-label ref="js"/>

Kotlin 2.5.0 では、型安全性を向上させるために、コンパイラが `dynamic`、`Any`、および暗黙的にエクスポートされた型に対して `.d.ts` 宣言ファイル内に TypeScript の [`unknown`](https://www.typescriptlang.org/docs/handbook/release-notes/typescript-3-0.html#new-unknown-top-type) 型を生成できるようになりました。

以前は、そのような宣言は TypeScript 側で `any` として現れており、型チェックが無効化されて安全でない使用が見逃されていました。`unknown` 型を使用すると、TypeScript は使用前に値を絞り込む（narrow）ことを要求するため、エラーが実行時ではなくコンパイル時に表面化します。

オプトインするには、`build.gradle.kts` ファイルに `-Xdts-use-unknown-instead-any` コンパイラオプションを追加します：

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

これにより、以下の TypeScript 宣言が生成されるようになります：

```typescript
// TypeScript
declare function parseConfig(raw: unknown): NonNullable<unknown>;
```

この変更は生成される宣言に影響するため、ライブラリのユーザーは明示的な型チェックの追加が必要になる場合があります。

フィードバックは [YouTrack](https://youtrack.jetbrains.com/issue/KT-49791) にお寄せいただければ幸いです。

### 整数のゼロ除算チェック {id="check-for-integer-division-by-zero"}
<primary-label ref="experimental-general"/>
<secondary-label ref="js"/>

Kotlin 2.5.0 では、整数のゼロ除算に対する新しいチェックが導入され、操作時に `ArithmeticException` エラーがスローされるようになりました。これにより、Kotlin/JVM および Kotlin/Native コンパイラがこのようなケースを処理する方法と動作が一貫するようになります。

以前は、JavaScript が `1 / 0` を `Infinity` と評価し、コンパイラがビット演算を使用してその結果を切り捨てていたため、Kotlin/JS はゼロ除算時に暗黙的に `0` を返していました。その結果、共通コードが JS 上で異なる結果を生み出す可能性があり、エラーが目に見えませんでした。

新しいチェックは [Experimental](components-stability.md#stability-levels-explained) です。オプトインするには、`build.gradle.kts` ファイルに `-Xinteger-division-check` コンパイラオプションを追加します：

```kotlin
kotlin {
    js {
        compilerOptions {
            freeCompilerArgs.add("-Xinteger-division-check")
        }
    }
}
```

このチェックはすべての整数除算に比較処理を追加するため、実行時にわずかなオーバーヘッドが生じます。

フィードバックは [YouTrack](https://youtrack.jetbrains.com/issue/KT-17719) にお寄せいただければ幸いです。

## Gradle {id="gradle"}

Kotlin 2.5.0 は Gradle 8.14 から 9.8.1 と完全な互換性があります。最新の Gradle リリースまでのバージョンを使用することも可能です。ただし、その場合は非推奨の警告が発生する可能性があり、一部の新しい Gradle 機能が動作しない場合があることに注意してください。

### サポートされる最小 AGP バージョンが 8.8.2 に引き上げ {id="minimum-supported-agp-version-bumped-to-8-8-2"}
<secondary-label ref="gradle"/>

Kotlin 2.5.0 より、サポートされる最小 Android Gradle プラグイン（AGP）バージョンは 8.8.2 になりました。

### 新しい Kotlin settings プラグイン {id="new-kotlin-settings-plugin"}
<secondary-label ref="gradle"/>

Kotlin 2.5.0 では、Gradle 用の新しい Kotlin settings プラグインが導入されました。このプラグインは、親 Gradle プロジェクトとサブプロジェクト全体で共通の設定を行うプロセスを簡素化します。

初期バージョンでは、実験的な [Node.js ツールチェーンサービス](#new-node-js-toolchain-provisioning) のみをサポートしています。今後の Kotlin リリースで、さらに多くの機能のサポートが追加される予定です。

Kotlin settings プラグインを使用するには、`settings.gradle(.kts)` ファイルに以下を追加します：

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

`returnValueCheckerMode` プロパティは、メインソースセットに対してチェッカーが使用するモードを制御します。`returnValueCheckerModeForTests` を使用して、非メインソースセットに対してチェッカーを個別に設定できます。たとえば、大規模なプロジェクトで段階的に導入する間、テストに対してチェッカーを無効にすることができます。

`returnValueCheckerModeForTests` プロパティを設定しない場合は、`returnValueCheckerMode` プロパティの値が使用されます。

チェッカーが使用するモードを変更するには、`build.gradle.kts` ファイルに以下を追加します：

```kotlin
import org.jetbrains.kotlin.gradle.ExperimentalKotlinGradlePluginApi
import org.jetbrains.kotlin.gradle.dsl.ReturnValueCheckerMode

@OptIn(ExperimentalKotlinGradlePluginApi::class)
kotlin {
    // メインソースセットに full モードを使用
    returnValueCheckerMode = ReturnValueCheckerMode.Full

    // 非メインソースセットではチェッカーを無効化
    returnValueCheckerModeForTests = ReturnValueCheckerMode.Disabled
}
```

## ビルドツール API（BTA） {id="build-tools-api"}

Kotlin 2.5.0 では、Kotlin Gradle プラグインが Kotlin/JS、Kotlin/Wasm、および Kotlin メタデータターゲットに対してビルドツール API（BTA）をデフォルトで使用するようになりました。また、BTA はビルドセッション全体を通じてコンパイラキャッシュを保持するようになりました。

### Kotlin/JS、Kotlin/Wasm、Kotlin メタデータでデフォルト有効化 {id="kotlin-js-kotlin-wasm-kotlin-metadata-enabled-by-default"}

Kotlin 2.4.20 では、BTA が [Kotlin/JS、Kotlin/Wasm、および Kotlin メタデータで利用可能になりました](whatsnew2420.md#support-for-kotlin-js-kotlin-wasm-and-kotlin-metadata)。

Kotlin 2.5.0 では、Kotlin Gradle プラグインの Kotlin/JS、Kotlin/Wasm、および Kotlin メタデータターゲットがデフォルトで BTA を使用するようになりました。

この変更によって問題が発生した場合は、以下の Gradle プロパティを使用してターゲットごとに無効化できます：

```properties
kotlin.wasm.runViaBuildToolsApi=false
kotlin.js.runViaBuildToolsApi=false
kotlin.metadata.runViaBuildToolsApi=false
```

### コンパイラキャッシュがビルドセッション全体で持続 {id="compiler-caches-persist-for-the-entire-build-session"}

Kotlin 2.5.0 より、BTA（ひいては Kotlin Gradle プラグイン）はビルドセッション全体にわたってコンパイラキャッシュを保持するようになりました。以前は、セッション内の各ビルド操作の後にキャッシュをクリアしていました。

この変更によりコンパイルが高速化される可能性がありますが、ビルドセッション中のメモリ消費量がわずかに増加します。Ktor プロジェクトでのベンチマークでは、この変更によりコンパイルが 5〜10% 高速化しました（以前は平均 22 秒だったのに対し、20 秒になりました）。このベンチマークでは、Kotlin/Native は Kotlin デーモンを使用しないため、Kotlin/Native を除くすべての `compile*` タスクが実行されました。

その結果プロジェクトでメモリ不足が生じた場合は、[Kotlin デーモンのヒープサイズを増やして](kotlin-daemon.md#memory-management) ください。

問題が発生した場合は、[YouTrack](https://kotl.in/issue) に報告してください。

## Kotlin コンパイラ {id="kotlin-compiler"}

Kotlin 2.5.0 では、`klib` コンパイル中の関数インライン化がさらに改善され、型推論のパフォーマンスが向上しました。

### klib コンパイル時の一貫したモジュール間関数インライン化 {id="consistent-cross-module-function-inlining-during-klib-compilation"}
<secondary-label ref="compiler"/>

Kotlin 2.4.0 では、`klib` コンパイル時の [Kotlin/Native、Kotlin/JS、および Kotlin/Wasm 全体にわたる一貫したモジュール内関数インライン化](whatsnew24.md#consistent-intra-module-function-inlining-during-klib-compilation) が有効化されました。異なる Kotlin プラットフォーム間で一貫した関数インライン化を行うことで、互換性の保証を維持しやすくなります。

Kotlin 2.4.0 では `klib` コンパイル時の**モジュール間**インライン化のサポートも導入され、プロジェクト内のすべてのインライン関数が一貫してインライン化されるようになりました。Kotlin 2.5.0 では、モジュール間インライン化がデフォルトで有効になっています。

この機能で予期しない問題が発生した場合は、以下のコマンドラインコンパイラオプションを使用して無効にできます：

```bash
-Xklib-ir-inliner=disabled
```

フィードバックや問題の報告は [YouTrack](https://kotl.in/issue) にお寄せください。

### Gradle および Maven プロジェクト向けのコンパイラ参照インデックス（CRI） {id="compiler-reference-index-for-gradle-and-maven-projects"}
<secondary-label ref="compiler"/>

Kotlin 2.5.0 より、Kotlin Gradle および Maven プラグインはデフォルトでコンパイラ参照インデックス（CRI: compiler reference index）を生成するようになりました。このインデックスにより、大規模なリポジトリにおける IntelliJ IDEA の検索機能がより効率的になり、最も遅い検索の所要時間が短縮されます。

以前は、宣言の使用箇所を見つけるために、IntelliJ IDEA はその宣言の名前を含むプロジェクト内のすべてのファイルを解析していました。この検索には、同じ名前を持つ無関係な宣言を参照しているファイルも含まれていました。現在、Kotlin コンパイラはビルド中にどのファイルがどの宣言を参照しているかを記録し、このデータを CRI として保存します。IntelliJ IDEA はこのインデックスを使用して、使用箇所を含み得ないファイルを検索対象から除外します。これは検索結果には影響しませんが、検索を大幅に高速化できます。弊社のベンチマークによると、プロジェクトの規模に応じて検索時間を最大 78.7% 短縮できます。

Kotlin は Kotlin/JVM コンパイルに対してのみ CRI 生成をサポートしています。CI 上で実行されるビルドを除き、デフォルトで有効になっています。したがって、マルチプラットフォームプロジェクトでは、CRI の対象範囲は JVM ターゲットに限定されます。Maven プロジェクトでは、CRI 生成に [インクリメンタルコンパイル](maven-kotlin-compiler.md#enable-incremental-compilation) も必要です。

CRI 生成を明示的に有効または無効にするには、`kotlin.compiler.generateCompilerRefIndex` Gradle プロパティを `true` または `false` に設定します。

### 型推論パフォーマンスの向上 {id="improved-type-inference-performance"}
<primary-label ref="experimental-general"/>
<secondary-label ref="compiler"/>

Kotlin 2.5.0 では、型推論中に生成される制約の数を減らすことで、コンパイラのパフォーマンスが向上しました。以前は、複雑なジェネリクスコードが過剰な制約を生成し、コンパイルや IDE 解析がハングアップすることがありました。この変更は、特定の稀なケース、特にビルダー推論や異常な境界を持つ複雑なプラットフォーム型が関与するケースで、型推論に影響を与える可能性があります。その結果、コンパイラが異なる型を推論したり、異なるオーバーロードを選択したり、異なる診断を報告したりする場合があります。これらの差異は、この改善の一環として想定されているものです。

この機能はデフォルトで有効になっています。以前の型推論の動作に戻すには、`-XXLanguage:-EliminateSecondKindIncorporation` コンパイラオプションを使用してください。

フィードバックは [YouTrack](https://youtrack.jetbrains.com/issue/KT-85879) にお寄せいただければ幸いです。

## Kotlin コンパイラプラグイン {id="kotlin-compiler-plugins"}

Kotlin 2.5.0 では、Lombok コンパイラプラグインの Kotlin クラスに対するサポートが改善され、kapt プラグインに実験的なダイレクト Java スタブ生成スキームが導入されました。

### Lombok: Kotlin クラスのサポート改善 {id="lombok-improved-support-for-kotlin-classes"}

Kotlin 2.5.0 では、Kotlin クラスに対する Lombok コンパイラプラグインのサポートが拡張され、プラグインの安定性ステータスが [Beta](components-stability.md#stability-levels-explained) に近づきました：

* **単一の Kotlin クラスに対する複数のアノテーション**: 同じ Kotlin クラス上で複数の Lombok アノテーションを組み合わせることができるようになりました。複数のアノテーションがコンパニオンオブジェクト内に宣言を生成する場合、プラグインはそれらを単一のコンパニオンオブジェクトにマージします。
* **Kotlin クラスに対するアクセスレベルの強制**: `AccessLevel.PROTECTED`（たとえば `@Log` や `@NoArgsConstructor` 上のもの）が Kotlin の `protected` 可視性にマッピングされるようになり、生成された宣言にはアノテーションが付けられたクラスとそのサブクラス内でのみアクセスできるようになりました。Kotlin にはパッケージプライベート（package-private）の可視性がないため、`AccessLevel.MODULE` や `AccessLevel.PACKAGE` を使用するとコンパイラエラーが報告されるようになりました。
* **Java 互換の `@EqualsAndHashCode` セマンティクス**:
  * **`canEqual()` による対称的な階層等価性**: open、abstract、および sealed クラス、ならびに Any 以外のスーパータイプを持つクラスに対して、プラグインは `equals()` および `hashCode()` とともに `canEqual()` 関数を生成し、サブクラス間で等価性チェックが対称性を保つようにします。
  * **個別の null ハッシュ**: 生成された `hashCode()` 関数は null プロパティに専用の定数を割り当て、0 や空文字列などのゼロハッシュ値とのハッシュ衝突を防ぎます。
* **`lombok.fieldDefaults.defaultPrivate` のサポート**: `lombok.config` 設定ファイルで `lombok.fieldDefaults.defaultPrivate` オプションが `true` に設定されている場合、プラグインは明示的な可視性修飾子のない Java フィールドを private として扱い、Kotlin コードからは生成されたゲッターおよびセッターを通じてアクセスするようにします。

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

これらのアップデートは、Kotlin クラスに Lombok アノテーションを直接適用するサポートを導入した Kotlin 2.4.20 の変更に基づいています：

* `@NoArgsConstructor`
* `@ToString`
* `@EqualsAndHashCode`
* `lombok.extern` パッケージのロガーアノテーション（`@Slf4j`、`@Log`、`@CommonsLog`、`@Flogger`、`@JBossLog`、`@Log4j`、`@Log4j2`、および `@XSlf4j`）

詳細と設定オプションについては、[Lombok プラグインのドキュメント](lombok.md) を参照してください。

### kapt: Java スタブ生成のための新しいスキーム {id="kapt-new-scheme-for-generating-java-stubs"}
<primary-label ref="experimental-opt-in"/>
<secondary-label ref="compiler"/>

Java スタブを生成するために、[kapt](kapt.md) コンパイラプラグインは現在、中間表現として JCTree API を使用しています。この API は下位互換性を保証しておらず、特に型に関して正しいスタブを生成することが困難でした。

Kotlin 2.5.0 では、Java ソースを直接書き出す新しいスタブ生成スキームが導入されました。新しいダイレクトスキームを試すには、`stubGenerationScheme` オプションを設定します：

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

この新しいオプションは [Experimental](components-stability.md#stability-levels-explained) であり、JCTree スキームが引き続きデフォルトです。将来のリリースでは、`direct` をデフォルトのスキームにし、`JCTree` への依存を段階的に廃止する予定です。

フィードバックは課題トラッカーである [YouTrack](https://kotl.in/issue) にお寄せいただければ幸いです。

## 互換性を破る変更と非推奨 {id="breaking-changes-and-deprecations"}

このセクションでは、重要な互換性を破る変更（breaking changes）と非推奨事項（deprecations）を取り上げます。完全な概要については、[互換性ガイド](compatibility-guide-25.md) を参照してください。

* Kotlin 2.5.0 では、Kotlin コンパイラの実行に必要な最小 JDK バージョンを JDK 8 から JDK 17 に引き上げる次のステップとして、コンパイルエラーが導入されました。開発を迅速化し、より新しい Java バージョンを必要とする新しいライブラリへのアクセスをコンパイラに提供するため、必要な最小 JDK を引き上げています。JDK 17 はサポート期間が長く、Gradle や Maven の以降のバージョンとの互換性を維持するのに役立ちます。このエラーは `-Xallow-pre-17-runtime-jdk` コンパイラオプションを使用して回避できます。このオプションは、JDK 17 が必須となる Kotlin 2.5.20 で削除される予定です。

  プロジェクトのアップグレードで問題が発生した場合は、[YouTrack](https://kotl.in/issue) で体験を共有するか、Kotlin Slack で開発者に直接お問い合わせください。[招待をリクエスト](https://surveys.jetbrains.com/s3/kotlin-slack-sign-up?_gl=1*ju6cbn*_ga*MTA3MTk5NDkzMC4xNjQ2MDY3MDU4*_ga_9J976DJZ68*MTY1ODMzNzA3OS4xMDAuMS4xNjU4MzQwODEwLjYw) して [#compiler](https://kotlinlang.slack.com/archives/C7L3JB43G) チャンネルにご参加ください。
* Kotlin 2.5.0 より、[GitHub Releases](https://github.com/jetbrains/kotlin/releases) および [Maven Central](https://repo.maven.apache.org/maven2/org/jetbrains/kotlin/kotlin-native-prebuilt/) 上の Kotlin/Native 事前ビルドアーカイブは同じ命名規則に従います：`kotlin-native-prebuilt-<version>-<platform>`。Kotlin 2.6.0 より、Kotlin/Native はこの命名規則のみを使用するようになります。GitHub からこれらのアーティファクトを直接ダウンロードするスクリプトがある場合は、新しいアーカイブ名を使用するように更新してください。
* Kotlin 2.5.0 より、コンパイラは [`-language-version=2.0` または `-language-version=2.1` をサポートしなくなりました](compatibility-guide-25.md#drop-support-for-language-version-2-0)。
* Kotlin 2.5.0 より、Android Gradle プラグイン（AGP）との直接統合は無条件で非推奨となりました。AGP 8.x を含め、使用している AGP バージョンに関係なく非推奨警告が表示されます：
  * `kotlin-android` プラグインを使用している場合は、AGP 9.0 以降にアップデートし、代わりにその [組み込み Kotlin サポート](https://developer.android.com/build/migrate-to-built-in-kotlin) を使用してください。
  * Kotlin Multiplatform プロジェクトで、`com.android.application` および `com.android.library` プラグインとともに `androidTarget` ブロックを使用している場合は、AGP 9.0 以降にアップデートしてください。ライブラリモジュールの場合は、[Android ターゲット向けの Google のプラグイン](https://kotlinlang.org/docs/multiplatform/multiplatform-compatibility-guide.html#migrate-to-google-s-plugin-for-android-targets) に移行し、`androidTarget` ブロックの名前を `android` に変更してください。
* Kotlin 2.5.0 では、Kotlin/Wasm の外部インターフェース内のコンパニオンオブジェクトに対して、コンパイラが個別の `COMPANION_OBJECT_IN_EXTERNAL_INTERFACE` エラーを報告するようになりました。コンパニオンオブジェクトに対して `NESTED_CLASS_IN_EXTERNAL_INTERFACE` を抑制している場合は、抑制対象を `COMPANION_OBJECT_IN_EXTERNAL_INTERFACE` に変更してください。このようなコンパニオンオブジェクトを参照すると、空の JavaScript オブジェクトが生成されます。この動作を維持するには、インターフェースに `@JsName("Object")` のアノテーションを付けます。
* `watchosArm32` Kotlin/Native ターゲットの非推奨レベルがエラーに引き上げられました。
* コンパイラは、非推奨となった `macosX64`、`tvosX64`、および `watchosX64` ターゲットを処理する際にエラーを出力するようになりました。
* Kotlin 2.5.0 より、Android NDK ターゲットである `androidNativeArm32`、`androidNativeArm64`、`androidNativeX86`、および `androidNativeX64` は [非推奨](compatibility-guide-25.md#deprecate-android-ndk-targets) となりました。これらはしばらくの間活発に開発されておらず、ユーザーベースも少数です。すべての Android NDK ターゲットを段階的に非推奨にし、最終的に Kotlin 2.5.0〜2.6.0 のリリースサイクル中にサポートを削除する予定です。
* Kotlin 2.5.0 より、コンパイラは 1.6.0 より前のコンパイラバージョン（ABI バージョン 1.5.0 以前）で生成された `klib` アーティファクトを消費しなくなりました。プロジェクトがそのようなアーティファクトに依存している場合は、ライブラリをアップデートするか、サポートされているコンパイラバージョンで再コンパイルしてください。

  この変更は互換性の保証には影響しません。klib ベースのコンパイラ（Kotlin/Native、Kotlin/JS、および Kotlin/Wasm）は、コンパイラバージョン 1.9.20 以降に対する [`klib` アーティファクトの下位互換性](kotlin-evolution-principles.md#kotlin-klib-binaries) を引き続き保証します。

## セキュリティ脆弱性の修正 {id="security-vulnerability-fixes"}

> Kotlin とそのエコシステム全体のセキュリティ修正を1か所で追跡するには、新しい [Kotlin セキュリティニュースレター](https://kotlinlang.org/security-newsletter/) を購読してください。
> 詳細については、こちらの [ブログ記事](https://blog.jetbrains.com/kotlin/2026/11/introducing-the-kotlin-security-newsletter/) を参照してください。
>
{style="note"}

Kotlin 2.5.0 時点での状況は以下の通りです：

* 4件のセキュリティ問題を修正しました。詳細については、[セキュリティ情報（Security Bulletin）](https://www.jetbrains.com/privacy-security/issues-fixed/?product=Kotlin) を参照してください。通常、セキュリティ情報はリリース日の数日後に公開されます。
* 既知の脆弱性に対処するため、7つのサードパーティ依存関係を更新しました。詳細については、[GitHub 上のリリース](https://github.com/JetBrains/kotlin/releases/tag/v2.5.0) を参照してください。

## ドキュメントの更新 {id="documentation-updates"}

Kotlin エコシステムにおいて、以下のドキュメントの変更を行いました：

* [Kotlin Toolchain を使用した Kotlin Multiplatform アプリケーションの作成と公開](https://kotlinlang.org/docs/multiplatform/kotlin-toolchain.html)
  – マルチプラットフォームアプリをビルドして公開するための新しいチュートリアルです。
* [Jetpack Compose アプリの Kotlin Multiplatform への移行](https://kotlinlang.org/docs/multiplatform/migrate-from-android.html)
  – AGP 9.1.1 を使用して Android アプリを移行するための更新されたチュートリアルです。
* Compose Multiplatform のアップデート：
  * [PDF ファイルの表示](https://kotlinlang.org/docs/multiplatform/compose-pdf.html) – Compose Multiplatform アプリで PDF ドキュメントをレンダリングする方法を学びます。
  * [コンテンツの共有](https://kotlinlang.org/docs/multiplatform/compose-share-feature.html) – 各プラットフォームのネイティブ共有機能を使用して、アプリからコンテンツを共有する方法を学びます。
  * [WebGL との相互運用性](https://kotlinlang.org/docs/multiplatform/compose-webgl-interop.html) – WebGL コンテンツを Web 向け Compose Multiplatform と組み合わせる方法を探求します。
  * [AppCDS と AOT による起動時間の改善](https://kotlinlang.org/docs/multiplatform/compose-native-distribution.html#improving-startup-time-with-appcds-and-aot)
    – AppCDS と事前コンパイル（AOT）を使用してデスクトップアプリの起動を高速化します。
  * コンテンツに合わせて Compose ビューのサイズを調整する – [SwiftUI](https://kotlinlang.org/docs/multiplatform/compose-swiftui-integration.html#size-compose-views-to-fit-their-content) または [UIKit](https://kotlinlang.org/docs/multiplatform/compose-uikit-integration.html#size-compose-views-to-fit-their-content) に埋め込む際に、Compose ビューのサイズを自動調整する方法を学びます。
  * [タブナビゲーションとキーボードフォーカス](https://kotlinlang.org/docs/multiplatform/compose-desktop-tabbing.html) – デスクトップ向け Compose Multiplatform でキーボードフォーカスとタブナビゲーションを管理する方法を学びます。
  * [画像とアプリ内アイコン](https://kotlinlang.org/docs/multiplatform/compose-desktop-images.html) – デスクトップ向け Compose Multiplatform で画像やアイコンを扱う方法を学びます。
* [Kotlin バックエンド開発に関する FAQ](jvm-backend-faq.md) – Maven を使用した Kotlin バックエンドアプリケーションのビルド、テスト、および出荷に関する一般的な質問の回答を確認できます。
* [`kotlin-jpa`](kotlin-jpa-plugin.md) および [`kotlin-spring`](kotlin-spring-plugin.md) コンパイラプラグイン – JPA および Spring 向けに Kotlin プロジェクトを設定する方法を学びます。
* [Kotlin からの Java の呼び出し](java-interop.md) – 更新されたガイダンスに沿って、Kotlin から Java コードを呼び出す方法を学びます。
* [Kotlin と AI](kotlin-with-ai.md) – Kotlin を使用して AI 搭載アプリケーションを構築する方法や、AI を使用して Kotlin 開発を支援する方法を探求します。
* [Kotlin 開発のための AI ツール](ai-for-development.md) – JetBrains Air を含む、インタラクティブな開発、AI エージェント、および大規模エージェントオーケストレーションのための AI ツールについて探求します。
* [Kotlin AI スキル](kotlin-ai-skills.md) – 再利用可能な指示を使用して、AI エージェントが Kotlin 固有のタスクをより確実に実行できるように支援します。
* [Swift エクスポートを使用した Swift との相互運用性](native-swift-export.md) – 最新の Swift エクスポート機能を確認し、Kotlin コードを Swift からイディオマティックに呼び出す方法を学びます。
* [Kotlin/JS プロジェクトのセットアップ](js-project-setup.md) および [Kotlin/JS でのテスト実行](js-running-tests.md) – ブラウザの設定方法と、ブラウザテスト用の新しい DSL の使用方法を学びます。
* [Kotlin/JS コンパイラ機能](js-ir-compiler.md) – Kotlin/JS コンパイラがパフォーマンス、サイズ、開発速度のためにコードを最適化する方法を学びます。
* [リフレクション](reflection.md) – 実行時にプログラムの構造を検査して、プロパティの読み取り、関数の呼び出し、インスタンスの作成を行う方法を学びます。
* [Enum クラス](enum-classes.md) – Kotlin の enum クラスをいつどのように使用するかを学びます。
* [非同期制御フローとサスペンディング関数](async-programming.md) – 非同期制御フローに対するさまざまなアプローチを探求し、サスペンディング関数によってそれらをシーケンシャルなスタイルで表現する方法を学びます。
* [コルーチンと Flow – チュートリアル](coroutines-and-flows-tutorial.md) – Kotlin のコルーチンと Flow の基礎を学びながら、記事読み込みアプリケーションを作成します。
* [KSP が Kotlin コードをモデル化する方法](ksp-kotlin-model.md) – プロセッサがナビゲートできるように、KSP がソースコードをシンボルの階層として表現する方法を探求します。
* シリアライズフォーマット – [カスタムシリアライズフォーマット](https://kotlinlang.org/docs/serialization-custom-formats.html) を作成する方法、および [CBOR](https://kotlinlang.org/docs/serialization-cbor.html) や [ProtoBuf](https://kotlinlang.org/docs/serialization-protobuf.html) フォーマットを扱う方法を学びます。
* Ktor のアップデート：
  * [HTTP/3 のサポート](https://ktor.io/docs/server-http3.html) – HTTP/3 経由で Ktor アプリケーションを提供する方法を学びます。
  * [型安全な認証](https://ktor.io/docs/server-typed-auth.html) および [型安全なセッション認証](https://ktor.io/docs/server-typed-session-auth.html) – 型安全な認証 API を使用してルートを保護する方法を学びます。
  * [型安全な OAuth 2.0 フロー](https://ktor.io/docs/server-oauth2-flows.html) – 型安全な API を使用して Ktor サーバーに OAuth 2.0 フローを実装します。
  * [OpenID Connect](https://ktor.io/docs/server-oidc.html) – Ktor で OpenID Connect を使用してユーザーを認証する方法を学びます。
* Exposed のアップデート：
  * [JDBC DAO から R2DBC DAO への移行](https://www.jetbrains.com/help/exposed/migrating-from-jdbc-to-r2dbc-dao.html)
    – DAO コードを JDBC から R2DBC に移行する方法を学びます。
  * [DAO CRUD 操作](https://www.jetbrains.com/help/exposed/dao-crud-operations.html) – DAO トピック内で JDBC と並んで R2DBC 固有の例を確認できます。