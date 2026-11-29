[//]: # (title: Kotlin %kotlinEapVersion% の新機能)

<primary-label ref="eap"/>

<show-structure depth="1"/>

<web-summary>Kotlin Early Access Preview のリリースノートを読み、正式リリース前に最新の実験的 Kotlin 機能を試してみましょう。</web-summary>

_[公開日: %kotlinEapReleaseDate%](eap.md#build-details)_

> このドキュメントでは、Early Access Preview (EAP) リリースのすべての機能を取り上げているわけではありませんが、
> 主要な改善点をいくつかハイライトして紹介します。
>
> 変更の完全なリストについては、[GitHub の変更履歴](https://github.com/JetBrains/kotlin/releases/tag/v%kotlinEapVersion%) をご覧ください。
>
{style="note"}

Kotlin %kotlinEapVersion% がリリースされました！この EAP リリースの詳細を以下に紹介します。

* **言語機能**: [`only-syntax` モードでの名前ベースの分解宣言の安定化、未使用の戻り値チェッカー、およびコンパイル時定数の改善](#stable-language-features)。
* **標準ライブラリ**: [`if` 式の一般的なパターンを簡素化する新しい実験的関数](#new-functions-for-simplifying-common-patterns-with-if-expressions) および [Unicode コードポイントの実験的サポート](#support-for-unicode-code-points)。
* **Kotlin/JVM**: [Java 28 のサポート](#kotlin-jvm)。
* **Kotlin/Native**: [新しい DSL を備えた Swift エクスポートの Beta 版](#swift-export-goes-beta-with-a-new-gradle-dsl)。
* **Kotlin Multiplatform**: [Kotlin Multiplatform 向けの新しい実験的コンパイルスキーム](#new-experimental-compilation-scheme-for-kotlin-multiplatform) および [マルチプラットフォームライブラリ向けの新しい公開フォーマット](#new-publication-format-for-kotlin-multiplatform-libraries)。
* **Kotlin/JS**: [`es2020` ターゲットのサポート](#kotlin-js)。
* **Kotlin コンパイラ**: [`klib` コンパイル時におけるより一貫したインライン関数の動作](#consistent-cross-module-function-inlining-during-klib-compilation)。

> Kotlin のリリースサイクルの詳細については、[Kotlin リリースプロセス](releases.md) を参照してください。
>
{style="tip"}

## Kotlin %kotlinEapVersion% へのアップデート {id="update-to-kotlin-kotlineapversion"}

最新バージョンの Kotlin は、[IntelliJ IDEA](https://www.jetbrains.com/idea/download/)
および [Android Studio](https://developer.android.com/studio) の最新バージョンに含まれています。

新しい Kotlin バージョンにアップデートするには、お使いの IDE が最新バージョンにアップデートされていることを確認し、ビルドスクリプト内の [Kotlin バージョンを](releases.md#update-to-a-new-kotlin-version) %kotlinEapVersion% に変更してください。

## 言語機能 {id="language"}

Kotlin %kotlinEapVersion% では、以前のリリースで導入された複数の言語機能が安定化（Stable）しました。また、実験的なコンパニオン拡張やコンパニオンブロック、そしてフルバリュークラス（Full value classes）が導入されています。

### 安定版となった言語機能 {id="stable-language-features"}

<secondary-label ref="language"/>

Kotlin 2.3.0〜2.4.0 では、いくつかの言語機能が[実験的（Experimental）](components-stability.md#stability-levels-explained)として導入されました。
本リリースでは、以下の言語機能が[安定版（Stable）](components-stability.md#stability-levels-explained)となったことをお知らせします。

* [改善されたコンパイル時定数](whatsnew24.md#improved-compile-time-constants)。

* オプショナルパラメータに対してバージョンベースのオーバーロードを生成する [`@IntroducedAt` アノテーション](whatsnew24.md#new-introducedat-annotation-to-generate-version-based-overloads-for-optional-parameters)。

* デフォルトで有効化された[未使用の戻り値チェッカー](whatsnew23.md#unused-return-value-checker)。

* デフォルトとなった `only-syntax` モードでの[名前ベースの分解宣言（Name-based destructuring）](destructuring-declarations.md#name-based-destructuring)。

  このモードでは、「従来」の分解構文 `val (x, y)` は位置ベースの動作を維持する一方、「新しい」構文 `(val x, val y)` は名前ベースの分解を実行します。この機能の概要は以下の動画で確認できます。

  <video src="https://www.youtube.com/v/He8J34KHEY4" title="Kotlin's Name-Based Destructuring"/>

### コンパニオン拡張とコンパニオンブロック {id="companion-extensions-and-blocks"}

<primary-label ref="experimental-opt-in"/>
<secondary-label ref="language"/>

Kotlin %kotlinEapVersion% では、コンパニオン拡張（companion extensions）とコンパニオンブロック（companion blocks）が導入されました。

従来、型の名前を介してアクセスできる拡張、関数、およびプロパティを宣言するには、その型にコンパニオンオブジェクト（companion object）が存在する必要がありました。コンパニオン拡張とコンパニオンブロックはこの要件を取り払い、以下を可能にします。

* 拡張対象の型にコンパニオンオブジェクトがない場合でも、トップレベルの拡張に `companion` 修飾子を追加することでコンパニオン拡張を宣言できます。
* オブジェクトインスタンスを作成することなく、クラスやインターフェース内の `companion {}` ブロックに関数やプロパティを宣言できます。静的メンバをサポートするプラットフォームでは、コンパイラはこれらの宣言を静的メンバとして生成します。その結果、JVM 上で `@JvmStatic` のアノテーションを付与する必要がなくなります。

以下は、`UnitX` をコンパニオン拡張として宣言し、`Zero` をコンパニオンブロック内で宣言する例です。

```kotlin
// UnitX をコンパニオン拡張として宣言
companion val Vector.UnitX get() = Vector(1.0, 0.0)

data class Vector(val x: Double, val y: Double) {
    companion {
        // Zero をコンパニオンブロック内で宣言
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

設計の詳細については、この機能の [KEEP](https://github.com/Kotlin/KEEP/blob/main/proposals/KEEP-0449-companions-block-extension.md) を参照してください。また、公式[ブログ記事](https://blog.jetbrains.com/kotlin/2026/09/the-companions-to-come/)でもこの機能について読むことができます。

コンパニオン拡張とコンパニオンブロックは[実験的（Experimental）](components-stability.md#stability-levels-explained)です。オプトインするには、ビルドファイルに以下のコンパイラオプションを追加してください。

<tabs group="build-system">
<tab title="Gradle" group-key="gradle">

```kotlin
kotlin {
    compilerOptions {
        freeCompilerArgs.add("-Xcompanion-blocks-and-extensions")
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
                    <arg>-Xcompanion-blocks-and-extensions</arg>
                </args>
            </configuration>
        </plugin>
    </plugins>
</build>
```

</tab>
</tabs>

フィードバックは [YouTrack](https://youtrack.jetbrains.com/issue/KT-11968) にお寄せください。

### フルバリュークラス（Full value classes） {id="full-value-classes"}

<primary-label ref="experimental-opt-in"/>
<secondary-label ref="language"/>

Kotlin %kotlinEapVersion% より前は、[インラインバリュークラス](inline-classes.md)によって単一の値をラップするカスタム型を作成できました。型に複数のプロパティが必要な場合は、通常のクラスまたはデータクラスを使用する必要がありました。しかし、それらのクラスでは、同じデータを含む2つのインスタンスであっても参照によって区別されてしまいます（その区別に型としての意味がない場合であっても）。これにより、ランタイムの最適化が制限され、コードが同一オブジェクト参照の維持に不必要に依存してしまう可能性がありました。

Kotlin %kotlinEapVersion% では、複数のプロパティがまとまって値を構成し、個々のインスタンスの同一性（identity）が問題とならない型を定義できる、実験的なフルバリュークラスが導入されました。例えば、実部と虚部のプロパティを持つ複素数を表すフルバリュークラス `Complex` を宣言できます。

```kotlin
value class Complex(val real: Double, val imaginary: Double)
```

データクラスと同様に、コンパイラはフルバリュークラスに対して `equals()`、`hashCode()`、および `toString()` 関数を自動的に生成します。ただし、以下の違いがあります。

* `componentN()` 関数は生成されません。代わりに、[名前ベースの分解宣言](destructuring-declarations.md#name-based-destructuring)を使用できます。オプトインは不要です。
* `copy()` 関数は生成されません。将来的には、代わりに `copy vars` を使用できるようになります。詳細については、[KT-44653](https://youtrack.jetbrains.com/issue/KT-44653) を参照してください。

データクラスとの違いについての詳細は、KEEP の[継承に関するセクション](https://github.com/Kotlin/KEEP/blob/main/proposals/KEEP-0454-better-immutability-value-classes-MFVC.md#mfvc-and-inheritance)を参照してください。

#### 抽象値クラス {id="abstract-value-classes"}

フルバリュークラスは抽象（abstract）にすることができます。[インターフェース](interfaces.md)とは異なり、構築時にすべてのサブクラスが実行する初期化ロジックを定義できます。

例えば、`OrderedInterval` バリュークラスは `start` と `end` をコンストラクタパラメータとして受け取ります。`IntInterval` バリュークラスは、その値を `start` および `end` プロパティに格納します。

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

#### 値オブジェクト（Value objects） {id="value-objects"}

フルバリュークラスはプロパティを持たないことも可能です。これらは*値オブジェクト（value objects）*と呼ばれ、状態やトークンなど、同一性を持たず可能な値が1つしかない型を表すのに役立ちます。例えば以下のようになります。

```kotlin
sealed interface UserResponse

value class UserFound(val user: User) : UserResponse
value object UserUnknown : UserResponse
```

詳細については、KEEP の[値オブジェクトに関するセクション](https://github.com/Kotlin/KEEP/blob/main/proposals/KEEP-0454-better-immutability-value-classes-MFVC.md#value-objects)を参照してください。

#### 有効化の方法 {id="how-to-enable"}

この機能は[実験的（Experimental）](components-stability.md#stability-levels-explained)です。オプトインするには、ビルドファイルに以下のコンパイラオプションを追加してください。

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

Kotlin %kotlinEapVersion% では、データクラス、データオブジェクト、final なバリュークラス、および enum クラス（総称して*構造クラス（structural classes）*と呼びます）が関与する等価性比較の追加分析が導入されました。

コンパイラはこれらのクラスに対して厳密な等価性チェックを使用し、オペランドの既知の型に基づいて、`==` で常に `false` を返す比較や `!=` で常に `true` を返す比較をレポートします。これらのチェックは、両方のクラスが同じプロパティを持っている場合であっても、ベクトルとポイントを比較してしまうような間違いを検出するのに役立ちます。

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

本リリースでは、Kotlin 標準ライブラリに `if` 式を簡素化する新しい実験的関数と、Unicode コードポイントの実験的サポートが追加されました。

### `if` 式の一般的なパターンを簡素化する新しい関数 {id="new-functions-for-simplifying-common-patterns-with-if-expressions"}

<primary-label ref="experimental-opt-in"/>
<secondary-label ref="standard-library"/>

Kotlin %kotlinEapVersion% では、`Boolean` 値を返す前にインスペクトしたり、その値に応じて nullable な結果を返したりできる新しい標準ライブラリ関数が導入されました。

従来、これらのパターンには `else` 分岐を伴う明示的な `if` 式が必要でした。今後は、以下の関数を使用してそれらを簡素化できます。

* `onTrue()` は、`Boolean` 値が `true` の場合に指定されたコードブロックを実行し、元の Boolean 値を返します。
* `onFalse()` は、`Boolean` 値が `false` の場合に指定されたコードブロックを実行し、元の Boolean 値を返します。
* `ifOrNull()` は、`Boolean` 値が `true` の場合に指定されたコードブロックを実行してその結果を返します。値が `false` の場合、関数はブロックを実行せずに `null` を返します。

これらの関数は[実験的（Experimental）](components-stability.md#stability-levels-explained)であり、`@OptIn(ExperimentalStdlibApi::class)` アノテーションまたは `-opt-in=kotlin.ExperimentalStdlibApi` コンパイラオプションによるオプトインが必要です。

以下に例を示します。

```kotlin
@OptIn(ExperimentalStdlibApi::class)
fun main() {
    val tags = mutableSetOf("kotlin", "jvm")

    // add() が true を返したときに onTrue() 関数を使用してメッセージを出力
    val added = tags.add("wasm").onTrue {
        println("Tag added")
    }
    println(added)
    // Tag added
    // true

    // remove() が false を返したときに onFalse() 関数を使用してメッセージを出力
    val removed = tags.remove("native").onFalse {
        println("Tag not found")
    }
    println(removed)
    // Tag not found
    // false

    // "wasm" が tags に含まれている場合に ifOrNull() 関数を使用してメッセージを返す
    val message = ifOrNull("wasm" in tags) {
        "Wasm tag is available"
    }
    println(message)
    // Wasm tag is available
}
```
{kotlin-runnable="true" kotlin-min-compiler-version="2.5.0-Beta1" validate="false"}

フィードバックは [YouTrack](https://youtrack.jetbrains.com/issue/KT-6938) にお寄せください。

### Unicode コードポイントのサポート {id="support-for-unicode-code-points"}

<primary-label ref="experimental-opt-in"/>
<secondary-label ref="standard-library"/>

Kotlin %kotlinEapVersion% では、`CodePoint` インラインバリュークラスと、`kotlin.text.unicode` パッケージ内の関連 API が導入されました。これにより、プラットフォームを越えて Unicode コードポイントを扱うことができます。

`Char` は1つの UTF-16 コードユニットを表します。しかし、一部の Unicode コードポイントにはサロゲートペアとして知られる2つの `Char` 値が必要です。プログラムが文字列を `Char` 値として反復処理すると、サロゲートペアの各半分が個別の要素として処理されてしまいます。

`CodePoint` バリュークラスは Unicode コードポイントを表し、その整数値を保持するための基底型として `Int` を使用します。これを表現するのに必要な UTF-16 コードユニットの数、Unicode カテゴリ、文字・数字・空白文字のいずれであるかなどのプロパティへのアクセスを提供します。

新しい API を使用すると、コードポイントのカウントや反復処理、大文字/小文字の変換、テキスト内での追加・挿入・置換・削除を行うことができます。また、コードポイントの比較、算術演算の実行、範囲の作成、テキストの双方向トラバースも可能です。テキスト API では、位置を表すオフセットとして引き続き UTF-16 コードユニットオフセットが使用されます。

これらの API は[実験的（Experimental）](components-stability.md#stability-levels-explained)であり、`@OptIn(ExperimentalUnicodeApi::class)` アノテーションまたは `-opt-in=kotlin.text.unicode.ExperimentalUnicodeApi` コンパイラオプションによるオプトインが必要です。

詳細については、この機能の [KEEP](https://github.com/Kotlin/KEEP/blob/main/proposals/stdlib/KEEP-0400-unicode-codepoints.md) を参照してください。

## Kotlin/JVM {id="kotlin-jvm"}
<secondary-label ref="jvm"/>

Kotlin %kotlinEapVersion% 以降、コンパイラは Java 28 バイトコードを含むクラスを生成できるようになりました。

## Kotlin/Native {id="kotlin-native"}

Kotlin %kotlinEapVersion% では、新しい Gradle DSL とともに Swift エクスポートが Beta に昇格しました。

### Swift エクスポートが新しい Gradle DSL とともに Beta に {id="swift-export-goes-beta-with-a-new-gradle-dsl"}

<primary-label ref="beta"/>
<secondary-label ref="native"/>

Kotlin %kotlinEapVersion% では、Swift エクスポートが [Beta](components-stability.md#stability-levels-explained) に昇格し、より人間工学に基づいた（エルゴノミックな）Gradle DSL が導入されました。新しい DSL により重複が削減され、設定の再利用性が向上したため、Kotlin コードを Swift に公開するのが容易になりました。

主な変更点は以下のとおりです。

| 機能 | 変更前 | 変更後 |
|---------------------------------|-----------------------------------------------------------------|-------------------------------------------------------|
| エントリポイント | `swiftExport {}` | `export { swift {} }` |
| 折りたたみルールのプロパティ | `flattenPackage = "com.example.sandbox"` | `rootPackage = "com.example.sandbox"` |
| 宣言された依存関係のエクスポート | `export(project(":subproject")) {}` | 自動的にエクスポート。明示的な `export()` は不要 |
| 依存関係の設定の上書き | `export(libs.utils) {}` | `xcodeIntegration { configure(libs.utils) {} }` |
| コンパイラ引数 | `configure { freeCompilerArgs.add("-Xexpect-actual-classes") }` | 削除 |

以下は、新しい Swift エクスポート DSL を使用した完全なビルド設定の例です。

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
            // 生成される Swift コードからパッケージプレフィックスを削除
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
            // 生成される Swift コードからパッケージプレフィックスを削除
            rootPackage = "com.example.sandbox"

            // このモジュールに対する Xcode 統合を有効化
            xcodeIntegration {
                // 外部モジュールのエクスポートを設定
                configure(libs.utils) {
                    // オプション: エクスポートされるモジュール名を上書き
                    moduleName = "Utils"
                    // オプション: エクスポートされる依存関係の折りたたみルールを上書き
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

さらに、Swift エクスポートの設定が公開可能になりました。ライブラリの作者がオプションの上書きを提供している場合、Gradle は Swift エクスポート中にそれらを自動的に読み込んで適用します。

問題が発生した場合は、[YouTrack](https://kotl.in/issue) に報告するか、[招待を受け取って](https://surveys.jetbrains.com/s3/kotlin-slack-sign-up?_gl=1*ju6cbn*_ga*MTA3MTk5NDkzMC4xNjQ2MDY3MDU4*_ga_9J976DJZ68*MTY1ODMzNzA3OS4xMDAuMS4xNjU4MzQwODEwLjYw) [#swift-export](https://kotlinlang.slack.com/archives/C073GUW6WN9) Slack チャンネルに参加してください。

## Kotlin Multiplatform {id="kotlin-multiplatform"}

Kotlin %kotlinEapVersion% では、Kotlin Multiplatform 向けの新しい実験的コンパイルスキームと、公開されるマルチプラットフォームライブラリのサイズを大幅に削減する新しい公開フォーマットが導入されました。

### Kotlin Multiplatform 向けの新しい実験的コンパイルスキーム {id="new-experimental-compilation-scheme-for-kotlin-multiplatform"}

<primary-label ref="experimental-opt-in"/>
<secondary-label ref="multiplatform"/>

Kotlin %kotlinEapVersion% では、Kotlin Multiplatform (KMP) 向けの新しい実験的コンパイルスキームが導入され、コンパイラが共通ソースセット（common source sets）を IDE とより一貫性を持って処理できるようになりました。この変更により、共通コードが誤ってプラットフォーム固有の宣言を解決してしまうのを防ぎ、オーバーロード解決や型推論の一貫性が向上し、共通ソースセット向けのインクリメンタルコンパイルの実装が可能になります。KMP の個別コンパイルの詳細や試用方法については、[ブログ記事](https://blog.jetbrains.com/kotlin/2026/09/a-more-reliable-compilation-scheme-for-kotlin-multiplatform-modules/)をご覧ください。

### Kotlin Multiplatform ライブラリ向けの新しい公開フォーマット {id="new-publication-format-for-kotlin-multiplatform-libraries"}

<primary-label ref="experimental-opt-in"/>
<secondary-label ref="multiplatform"/>

Kotlin %kotlinEapVersion% では、公開されるライブラリのサイズを大幅に縮小する、Kotlin Multiplatform ライブラリ向けの新しい公開フォーマットが導入されました。新しいフォーマットでは、（JVM と Android を除く）プラットフォームのアーティファクトが単一の `.kar` アーカイブ（XZ で追加圧縮された ZIP アーカイブ）として公開されます。

この変更は、最近 Maven Central に導入された[公開サイズ制限](https://central.sonatype.org/publish/maven-central-publishing-limits/)に対応するものです。新しいフォーマットでは、新しいターゲットを追加しても新しいファイルが作成されないため、公開サイズがそれほど増加しません。場合によっては、全体の公開サイズが以前の単一ターゲットのものよりも小さくなることもあります。例えば、[cryptography-kotlin](https://github.com/whyoleg/cryptography-kotlin) ライブラリでは、マルチモジュールプロジェクト全体で公開アーティファクトセットが 7,539 ファイル / 91 MB から 1,036 ファイル / 23 MB に減少しました。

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

新しいフォーマットでの公開はまだ[実験的（Experimental）](components-stability.md#stability-levels-explained)ですが、このようなアーティファクトの利用（消費）はすでにすべてのプロジェクトで利用可能です。この変更はライブラリの作者にのみ関係し、最終アプリケーションの開発者には影響しません。

フィードバックの共有や問題の報告は [YouTrack](https://kotl.in/issue) にお寄せください。

## Kotlin/JS {id="kotlin-js"}
<secondary-label ref="js"/>

Kotlin %kotlinEapVersion% では、Kotlin/JS コンパイラと Gradle プラグインに `es2020` ターゲットが追加されました。これまでは `es5` および `es2015` ターゲットのみが利用可能であり、`BigInt` などの新しい JavaScript 機能のサポートは ES2015 をターゲットとして個別に有効にする必要がありました。ES2020 をターゲットにすることで、追加の設定なしで `BigInt` を含む ECMAScript 2020 までのサポート対象 JavaScript 機能をすべて使用できるようになります。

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

## Kotlin コンパイラ {id="kotlin-compiler"}

Kotlin %kotlinEapVersion% では、`klib` コンパイル時の関数インライン化にさらなる改善が加えられ、型推論のパフォーマンスが向上しました。

### klib コンパイル時における一貫したモジュール間関数インライン化 {id="consistent-cross-module-function-inlining-during-klib-compilation"}

<secondary-label ref="compiler"/>

Kotlin 2.4.0 では、`klib` コンパイル時における [Kotlin/Native、Kotlin/JS、および Kotlin/Wasm 上での一貫したモジュール内関数インライン化](whatsnew24.md#consistent-intra-module-function-inlining-during-klib-compilation)が有効化されました。異なる Kotlin プラットフォーム間での関数インライン化の一貫性により、互換性の保証を提供しやすくなります。

Kotlin 2.4.0 では、`klib` コンパイル中に**モジュール間（cross-module）**のインライン化を有効にする可能性も導入され、プロジェクト内のすべてのインライン関数が一貫してインライン化されるようになりました。Kotlin %kotlinEapVersion% では、モジュール間インライン化がデフォルトで有効になっています。

この機能で予期しない問題が発生した場合は、以下のコマンドラインコンパイラオプションを使用して無効にすることができます。

```bash
-Xklib-ir-inliner=disabled
```

フィードバックの共有や問題の報告は [YouTrack](https://kotl.in/issue) にお寄せください。

### 型推論パフォーマンスの向上 {id="improved-type-inference-performance"}

<primary-label ref="experimental-opt-in"/>
<secondary-label ref="compiler"/>

Kotlin %kotlinEapVersion% では、型推論中に生成される制約の数を減らすことで、コンパイラのパフォーマンスが向上しました。
以前は、複雑なジェネリックコードによって過剰な制約が生成され、コンパイルや IDE の解析が停止（ハング）することがありました。この変更は、特定のエッジケース、特にビルダー推論や異常な境界を持つ複雑なプラットフォーム型が関与するケースで型推論に影響を与える可能性があります。その結果、コンパイラが異なる型を推論したり、異なるオーバーロードを選択したり、異なる診断をレポートしたりすることがあります。これらの相違は、改善の結果として予期される動作である場合があります。

この機能はデフォルトで有効になっています。以前の型推論の動作に戻すには、`-XXLanguage:-EliminateSecondKindIncorporation` オプションを使用してください。

フィードバックは [YouTrack](https://youtrack.jetbrains.com/issue/KT-85879) にお寄せください。

## 互換性を損なう変更と非推奨化 {id="breaking-changes-and-deprecations"}

Kotlin %kotlinEapVersion% では、Kotlin コンパイラの実行に必要な最小 JDK バージョンを JDK 8 から JDK 17 に引き上げる次のステップとしてエラーが導入されました。開発を迅速化し、より新しい Java バージョンを必要とする新しいライブラリへのアクセスをコンパイラに提供するために、必要な最小 JDK を引き上げています。JDK 17 は長期的なサポート期間を持ち、より新しいバージョンの Gradle や Maven との互換性を維持するのに役立ちます。このエラーを回避するには、コンパイラオプション `-Xallow-pre-17-runtime-jdk` を指定してオプトアウトしてください。このオプションは、JDK 17 が必須となる Kotlin 2.5.20 または 2.6.0 で削除される予定です。

プロジェクトのアップグレードに問題がある場合は、[YouTrack](https://kotl.in/issue) でご自身の状況を共有するか、Kotlin Slack で開発者に直接お問い合わせください。[招待を受け取って](https://surveys.jetbrains.com/s3/kotlin-slack-sign-up?_gl=1*ju6cbn*_ga*MTA3MTk5NDkzMC4xNjQ2MDY3MDU4*_ga_9J976DJZ68*MTY1ODMzNzA3OS4xMDAuMS4xNjU4MzQwODEwLjYw) [#compiler](https://kotlinlang.slack.com/archives/C7L3JB43G) チャンネルにご参加ください。