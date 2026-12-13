[//]: # (title: Kotlin 2.2.0 の新機能)

<web-summary>新しい言語機能、Kotlin Multiplatform、JVM、Native、JS、Wasm のアップデート、Gradle および Maven のビルドツールサポートなどを網羅した Kotlin 2.2.0 リリースノートをお読みください。</web-summary>

_[リリース日: 2025年6月23日](releases.md#release-history)_

Kotlin 2.2.0 がリリースされました！ 主なハイライトは以下のとおりです。

* **言語**: [コンテキストパラメータ](#preview-of-context-parameters)を含むプレビュー段階の新しい言語機能。
  ガード条件、非ローカルな break と continue、マルチドル補間など、
  [以前は実験的だったいくつかの機能が安定版（Stable）になりました](#stable-features-guard-conditions-non-local-break-and-continue-and-multi-dollar-interpolation)。
* **Kotlin コンパイラ**: [コンパイラ警告の統合管理](#kotlin-compiler-unified-management-of-compiler-warnings)。
* **Kotlin/JVM**: [インターフェース関数に対するデフォルトメソッド生成の変更](#changes-to-default-method-generation-for-interface-functions)。
* **Kotlin/Native**: [LLVM 19 の採用と、メモリ消費の追跡および調整のための新機能](#kotlin-native)。
* **Kotlin/Wasm**: [Wasm ターゲットの分離](#build-infrastructure-for-wasm-target-separated-from-javascript-target)と、[プロジェクトごとの Binaryen 設定](#per-project-binaryen-configuration)機能。
* **Kotlin/JS**: [`@JsPlainObject` インターフェース用に生成される `copy()` メソッドの修正](#fix-for-copy-in-jsplainobject-interfaces)。
* **Gradle**: [Kotlin Gradle プラグインにおけるバイナリ互換性検証](#binary-compatibility-validation-included-in-kotlin-gradle-plugin)。
* **標準ライブラリ**: [安定版となった Base64 および HexFormat API](#stable-base64-encoding-and-decoding)。
* **ドキュメント**: [Kotlin ドキュメントに対する重要な改善](#documentation-updates)。

Kotlin 言語進化チームが新機能について議論し、質問に回答している以下の動画もご覧いただけます。

<video src="https://www.youtube.com/watch?v=jne3923lWtw" title="What's new in Kotlin 2.2.0"/>

> Kotlin のリリースサイクルに関する情報については、[Kotlin のリリースプロセス](releases.md)を参照してください。
>
{style="tip"}

## IDE サポート {id="ide-support"}

2.2.0 をサポートする Kotlin プラグインは、IntelliJ IDEA および Android Studio の最新バージョンに同梱されています。
IDE 内で Kotlin プラグインを手動でアップデートする必要はありません。
ビルドスクリプトで [Kotlin のバージョンを 2.2.0 に変更する](configure-build-for-eap.md#adjust-the-kotlin-version)だけで利用できます。

詳細は [新しいリリースへのアップデート](releases.md#update-to-a-new-kotlin-version) を参照してください。

## 言語 {id="language"}

このリリースでは、ガード条件、非ローカル `break` および `continue`、
そしてマルチドル補間が [Stable（安定版）](components-stability.md#stability-levels-explained) に[昇格](#stable-features-guard-conditions-non-local-break-and-continue-and-multi-dollar-interpolation)しました。
さらに、[コンテキストパラメータ](#preview-of-context-parameters)や[コンテキスト依存の解決（context-sensitive resolution）](#preview-of-context-sensitive-resolution)などのいくつかの機能がプレビューとして導入されています。

### コンテキストパラメータのプレビュー {id="preview-of-context-parameters"}
<primary-label ref="experimental-general"/> 

コンテキストパラメータ（Context parameters）を使用すると、関数やプロパティは周囲のコンテキスト内で暗黙的に利用可能な依存関係を宣言できます。

コンテキストパラメータを使用することで、一連の関数呼び出し間で共有され、めったに変更されないサービスや依存関係などの値を手動で受け渡す必要がなくなります。

コンテキストパラメータは、コンテキストレシーバ（context receivers）と呼ばれる従来の実験的機能を置き換えるものです。コンテキストレシーバからコンテキストパラメータへの移行には、[ブログ記事](https://blog.jetbrains.com/kotlin/2025/04/update-on-context-parameters/)で説明されているように、IntelliJ IDEA のアシストサポートを利用できます。

主な違いは、コンテキストパラメータは関数の本体に関数レシーバとしては導入されない点です。そのため、コンテキストが暗黙的に利用可能だったコンテキストレシーバとは異なり、そのメンバーにアクセスするにはコンテキストパラメータの名前を使用する必要があります。

Kotlin のコンテキストパラメータは、依存性の注入（DI）の簡素化、DSL 設計の改善、スコープ付きの操作を通じて、依存関係管理の大幅な改善をもたらします。詳細については、この機能の [KEEP](https://github.com/Kotlin/KEEP/blob/context-parameters/proposals/context-parameters.md) を参照してください。

#### コンテキストパラメータの宣言方法 {id="how-to-declare-context-parameters"}

プロパティや関数に対してコンテキストパラメータを宣言するには、`context` キーワードに続けて `name: Type` 形式のパラメータリストを指定します。以下は `UserService` インターフェースに依存する場合の例です。

```kotlin
// UserService はコンテキストで必要とされる依存関係を定義します
interface UserService {
    fun log(message: String)
    fun findUserById(id: Int): String
}

// コンテキストパラメータを持つ関数を宣言
context(users: UserService)
fun outputMessage(message: String) {
    // コンテキストから log を使用
    users.log("Log: $message")
}

// コンテキストパラメータを持つプロパティを宣言
context(users: UserService)
val firstUser: String
    // コンテキストから findUserById を使用    
    get() = users.findUserById(1)
```

コンテキストパラメータ名として `_` を使用することもできます。この場合、パラメータの値は解決（resolution）には利用できますが、ブロック内から名前で直接アクセスすることはできません。

```kotlin
// コンテキストパラメータ名として "_" を使用
context(_: UserService)
fun logWelcome() {
    // UserService から適切な log 関数を見つける
    outputMessage("Welcome!")
}
```

#### コンテキストパラメータの有効化方法 {id="how-to-enable-context-parameters"}

プロジェクトでコンテキストパラメータを有効にするには、コマンドラインで次のコンパイラオプションを使用します。

```Bash
-Xcontext-parameters
```

または、Gradle ビルドファイルの `compilerOptions {}` ブロックに追加します。

```kotlin
// build.gradle.kts
kotlin {
    compilerOptions {
        freeCompilerArgs.add("-Xcontext-parameters")
    }
}
```

> `-Xcontext-receivers` と `-Xcontext-parameters` の両方のコンパイラオプションを同時に指定すると、エラーになります。
>
{style="warning"}

#### フィードバックのお願い {id="leave-your-feedback"}

この機能は、将来の Kotlin リリースで安定化および改善される予定です。
課題トラッカーである [YouTrack](https://youtrack.jetbrains.com/issue/KT-10468/Context-Parameters-expanding-extension-receivers-to-work-with-scopes) までフィードバックをお寄せください。

### コンテキスト依存の解決（context-sensitive resolution）のプレビュー {id="preview-of-context-sensitive-resolution"}
<primary-label ref="experimental-general"/> 

Kotlin 2.2.0 では、コンテキスト依存の解決（context-sensitive resolution）の実装がプレビューとして導入されます。

この機能の概要は以下の動画で確認できます。

<video src="https://www.youtube.com/v/aF8RYQrJI8Q" title="Context-sensitive resolution in Kotlin 2.2.0"/>

以前は、コンテキストから型が推論できる場合であっても、enum エントリや sealed クラスのメンバーの完全な名前を記述する必要がありました。
例：

```kotlin
enum class Problem {
    CONNECTION, AUTHENTICATION, DATABASE, UNKNOWN
}

fun message(problem: Problem): String = when (problem) {
    Problem.CONNECTION -> "connection"
    Problem.AUTHENTICATION -> "authentication"
    Problem.DATABASE -> "database"
    Problem.UNKNOWN -> "unknown"
}
```

コンテキスト依存の解決により、期待される型が既知であるコンテキストでは、型名を省略できるようになりました。

```kotlin
enum class Problem {
    CONNECTION, AUTHENTICATION, DATABASE, UNKNOWN
}

// 既知の problem の型に基づいて enum エントリを解決
fun message(problem: Problem): String = when (problem) {
    CONNECTION -> "connection"
    AUTHENTICATION -> "authentication"
    DATABASE -> "database"
    UNKNOWN -> "unknown"
}
```

コンパイラは、正しいメンバーを解決するためにこのコンテキストの型情報を使用します。この情報には以下が含まれます。

* `when` 式の対象（subject）
* 明示的な戻り値の型
* 宣言された変数の型
* 型チェック（`is`）およびキャスト（`as`）
* sealed クラス階層の既知の型
* 宣言されたパラメータの型

> コンテキスト依存の解決は、関数、パラメータを持つプロパティ、レシーバを持つ拡張プロパティには適用されません。
>
{style="note"}

プロジェクトでコンテキスト依存の解決を試すには、コマンドラインで以下のコンパイラオプションを使用します。

```bash
-Xcontext-sensitive-resolution
```

または、Gradle ビルドファイルの `compilerOptions {}` ブロックに追加します。

```kotlin
// build.gradle.kts
kotlin {
    compilerOptions {
        freeCompilerArgs.add("-Xcontext-sensitive-resolution")
    }
}
```

この機能は将来の Kotlin リリースで安定化および改善を予定しています。課題トラッカー [YouTrack](https://youtrack.jetbrains.com/issue/KT-16768/Context-sensitive-resolution) までフィードバックをお寄せください。

### アノテーションの使用箇所ターゲットに関する機能プレビュー {id="preview-of-features-for-annotation-use-site-targets"}
<primary-label ref="experimental-general"/>

Kotlin 2.2.0 では、アノテーションの使用箇所ターゲット（use-site targets）の操作をより便利にするいくつかの機能が導入されています。

#### プロパティ用の `@all` メタターゲット {id="all-meta-target-for-properties"}
<primary-label ref="experimental-general"/>

Kotlin では、[使用箇所ターゲット（use-site targets）](annotations.md#annotation-use-site-targets)と呼ばれる機能により、宣言の特定の部分にアノテーションを付与できます。
しかし、各ターゲットに個別にアノテーションを付与するのは複雑で、ミスが発生しやすいものでした。

```kotlin
data class User(
    val username: String,

    @param:Email      // コンストラクタパラメータ
    @field:Email      // バッキングフィールド
    @get:Email        // ゲッターメソッド
    @property:Email   // Kotlin プロパティ参照
    val email: String,
) {
    @field:Email
    @get:Email
    @property:Email
    val secondaryEmail: String? = null
}
```

これを簡素化するため、Kotlin はプロパティ用の新しい `@all` メタターゲットを導入しました。
この機能は、プロパティのすべての関連部分にアノテーションを適用するようコンパイラに指示します。`@all` を使用すると、以下へのアノテーションの適用が試みられます。

* **`param`**: プライマリコンストラクタで宣言されている場合、そのコンストラクタパラメータ。

* **`property`**: Kotlin プロパティ自体。

* **`field`**: バッキングフィールド（存在する場合）。

* **`get`**: ゲッターメソッド。

* **`setparam`**: プロパティが `var` として定義されている場合、そのセッターメソッドのパラメータ。

* **`RECORD_COMPONENT`**: クラスが `@JvmRecord` である場合、アノテーションは [Java レコードコンポーネント](#improved-support-for-annotating-jvm-records)に適用されます。この動作は、Java がレコードコンポーネント上のアノテーションを処理する方法を模倣しています。

コンパイラは、指定されたプロパティに該当するターゲットにのみアノテーションを適用します。

以下の例では、各プロパティのすべての関連ターゲットに `@Email` アノテーションが適用されます。

```kotlin
data class User(
    val username: String,

    // @Email を param、property、field、
    // get、setparam（var の場合）に適用
    @all:Email val email: String,
) {
    // @Email を property、field、get に適用
    // （コンストラクタ内にないため param はなし）
    @all:Email val secondaryEmail: String? = null
}
```

`@all` メタターゲットは、プライマリコンストラクタの内外を問わず、あらゆるプロパティで使用できます。ただし、`@all` メタターゲットを[複数のアノテーションのまとめ書き](https://kotlinlang.org/spec/syntax-and-grammar.html#grammar-rule-annotation)と併用することはできません。

この新機能により構文が簡素化され、一貫性が確保され、Java レコードとの相互運用性が向上します。

プロジェクトで `@all` メタターゲットを有効にするには、コマンドラインで以下のコンパイラオプションを使用します。

```Bash
-Xannotation-target-all
```

または、Gradle ビルドファイルの `compilerOptions {}` ブロックに追加します。

```kotlin
// build.gradle.kts
kotlin {
    compilerOptions {
        freeCompilerArgs.add("-Xannotation-target-all")
    }
}
```

この機能はプレビュー段階です。問題が発生した場合は、課題トラッカー [YouTrack](https://kotl.in/issue) に報告してください。
`@all` メタターゲットの詳細については、この [KEEP](https://github.com/Kotlin/KEEP/blob/master/proposals/annotation-target-in-properties.md) プロポーザルをお読みください。

#### 使用箇所アノテーションターゲットの新しいデフォルトルール {id="new-defaulting-rules-for-use-site-annotation-targets"}
<primary-label ref="experimental-general"/>

Kotlin 2.2.0 では、アノテーションをパラメータ、フィールド、プロパティに伝播するための新しいデフォルトルールが導入されました。
以前はアノテーションがデフォルトで `param`、`property`、`field` のいずれか1つにしか適用されませんでしたが、デフォルトの挙動がアノテーションに本来期待される動作により近づきました。

適用可能なターゲットが複数ある場合、以下のように1つ以上が選択されます。

* コンストラクタパラメータのターゲット（`param`）が適用可能な場合、それが使用されます。
* プロパティのターゲット（`property`）が適用可能な場合、それが使用されます。
* `property` が適用不可で、フィールドのターゲット（`field`）が適用可能な場合、`field` が使用されます。

複数のターゲットが存在し、`param`、`property`、`field` のいずれも適用できない場合、アノテーションはエラーになります。

この機能を有効にするには、Gradle ビルドファイルの `compilerOptions {}` ブロックに追加します。

```kotlin
// build.gradle.kts
kotlin {
    compilerOptions {
        freeCompilerArgs.add("-Xannotation-default-target=param-property")
    }
}
```

または、コンパイラのコマンドライン引数を使用します。

```Bash
-Xannotation-default-target=param-property
```

以前の動作を使用したい場合は、以下の対応が可能です。

* 特定のケースにおいて、`@Annotation` の代わりに `@param:Annotation` を使用するなど、必要なターゲットを明示的に定義する。
* プロジェクト全体に対して、Gradle ビルドファイルで以下のフラグを使用する。

    ```kotlin
    // build.gradle.kts
    kotlin {
        compilerOptions {
            freeCompilerArgs.add("-Xannotation-default-target=first-only")
        }
    }
    ```

この機能はプレビュー段階です。問題が発生した場合は、課題トラッカー [YouTrack](https://kotl.in/issue) に報告してください。
使用箇所アノテーションターゲットの新しいデフォルトルールの詳細については、この [KEEP](https://github.com/Kotlin/KEEP/blob/master/proposals/annotation-target-in-properties.md) プロポーザルをお読みください。

### ネストされた型エイリアスのサポート {id="support-for-nested-type-aliases"}
<primary-label ref="beta"/>

Kotlin 2.2.0 では、他の宣言の内部で型エイリアスを定義するサポートが追加されました。

この機能の概要は以下の動画で確認できます。

<video src="https://www.youtube.com/v/1W6d45IOwWk" title="Nested type aliases in Kotlin 2.2.0"/>

以前は、[型エイリアス](type-aliases.md)は Kotlin ファイルのトップレベルでしか宣言できませんでした。そのため、内部的またはドメイン固有の型エイリアスであっても、それが使用されるクラスの外側に配置する必要がありました。

2.2.0 以降では、外側のクラスから型パラメータをキャプチャしない限り、他の宣言の内部で型エイリアスを定義できます。

```kotlin
class Dijkstra {
    typealias VisitedNodes = Set<Node>

    private fun step(visited: VisitedNodes, ...) = ...
}
```

ネストされた型エイリアスには、型パラメータに言及できないなど、いくつかの追加の制約があります。ルールの全容については[ドキュメント](type-aliases.md#nested-type-aliases)を確認してください。

ネストされた型エイリアスにより、カプセル化が向上し、パッケージレベルの乱雑さが軽減され、内部実装がシンプルになることで、よりクリーンで保守性の高いコードを作成できます。

#### ネストされた型エイリアスの有効化方法 {id="how-to-enable-nested-type-aliases"}

プロジェクトでネストされた型エイリアスを有効にするには、コマンドラインで以下のコンパイラオプションを使用します。

```bash
-Xnested-type-aliases
```

または、Gradle ビルドファイルの `compilerOptions {}` ブロックに追加します。

```kotlin
// build.gradle.kts
kotlin {
    compilerOptions {
        freeCompilerArgs.add("-Xnested-type-aliases")
    }
}
```

#### フィードバックの共有 {id="share-your-feedback"}

ネストされた型エイリアスは現在 [Beta](components-stability.md#stability-levels-explained) です。問題が発生した場合は、課題トラッカー [YouTrack](https://kotl.in/issue) に報告してください。この機能の詳細については、この [KEEP](https://github.com/Kotlin/KEEP/blob/master/proposals/nested-typealias.md) プロポーザルをお読みください。

### 安定版となった機能: ガード条件、非ローカル `break` と `continue`、マルチドル補間 {id="stable-features-guard-conditions-non-local-break-and-continue-and-multi-dollar-interpolation"}

Kotlin 2.1.0 では、いくつかの新しい言語機能がプレビューとして導入されました。
このリリースにおいて、以下の言語機能が [Stable（安定版）](components-stability.md#stability-levels-explained) になったことをお知らせします。

* [対象（subject）を持つ `when` におけるガード条件](control-flow.md#guard-conditions-in-when-expressions)
* [非ローカル `break` および `continue`](inline-functions.md#break-and-continue)
* [マルチドル補間: 文字列リテラル内の `$` の処理を改善](strings.md#multi-dollar-string-interpolation)

[Kotlin 言語設計機能およびプロポーザルの完全なリストを参照](kotlin-language-features-and-proposals.md)。

## Kotlin コンパイラ: コンパイラ警告の統合管理 {id="kotlin-compiler-unified-management-of-compiler-warnings"}
<primary-label ref="experimental-general"/>

Kotlin 2.2.0 では、新しいコンパイラオプション `-Xwarning-level` が導入されました。これは、Kotlin プロジェクトにおけるコンパイラ警告を管理するための統合的な方法を提供することを目的として設計されています。

以前は、`-nowarn` で全警告を無効にする、`-Werror` ですべての警告をコンパイルエラーにする、あるいは `-Wextra` で追加のコンパイラチェックを有効にするといった、モジュール全体の一般的なルールしか適用できませんでした。特定の警告に対してこれらを調整する唯一のオプションは、`-Xsuppress-warning` オプションでした。

新しいソリューションにより、一般的なルールをオーバーライドし、特定の診断を一貫した方法で除外できるようになります。

### 適用方法 {id="how-to-apply"}

新しいコンパイラオプションの構文は以下のとおりです。

```bash
-Xwarning-level=DIAGNOSTIC_NAME:(error|warning|disabled)
```

* `error`: 指定された警告をエラーに引き上げます。
* `warning`: 警告を出力します（デフォルトで有効）。
* `disabled`: 指定された警告をモジュール全体で完全に抑制します。

この新しいコンパイラオプションで設定できるのは「警告」の重大度レベルのみであることに注意してください。

### ユースケース {id="use-cases"}

新しいソリューションを使用すると、一般的なルールと特定のルールを組み合わせることで、プロジェクト内の警告レポートをより細かく調整できます。ユースケースに合わせて選択してください。

#### 警告の抑制 {id="suppress-warnings"}

| コマンド | 説明 |
|---|---|
| [`-nowarn`](compiler-reference.md#nowarn) | コンパイル中のすべての警告を抑制します。 |
| `-Xwarning-level=DIAGNOSTIC_NAME:disabled` | 指定された警告のみを抑制します。 |
| `-nowarn -Xwarning-level=DIAGNOSTIC_NAME:warning` | 指定された警告以外のすべての警告を抑制します。 |

#### 警告をエラーに引き上げる {id="raise-warnings-to-errors"}

| コマンド | 説明 |
|---|---|
| [`-Werror`](compiler-reference.md#werror) | すべての警告をコンパイルエラーに引き上げます。 |
| `-Xwarning-level=DIAGNOSTIC_NAME:error` | 指定された警告のみをエラーに引き上げます。 |
| `-Werror -Xwarning-level=DIAGNOSTIC_NAME:warning` | 指定された警告以外のすべての警告をエラーに引き上げます。 |

#### 追加のコンパイラ警告の有効化 {id="enable-additional-compiler-warnings"}

| コマンド | 説明 |
|---|---|
| [`-Wextra`](compiler-reference.md#wextra) | 該当する場合に警告を出力する、宣言、式、型に関する追加のコンパイラチェックをすべて有効にします。 |
| `-Xwarning-level=DIAGNOSTIC_NAME:warning` | 指定された追加のコンパイラチェックのみを有効にします。 |
| `-Wextra -Xwarning-level=DIAGNOSTIC_NAME:disabled` | 指定されたチェック以外のすべての追加チェックを有効にします。 |

#### 警告リスト {id="warning-lists"}

一般的なルールから除外したい警告が多数ある場合は、[`@argfile`](compiler-reference.md#argfile) を介して別のファイルにリスト化できます。

### フィードバックのお願い {id="leave-feedback"}

新しいコンパイラオプションはまだ [Experimental（実験的）](components-stability.md#stability-levels-explained) です。問題が発生した場合は、課題トラッカー [YouTrack](https://kotl.in/issue) に報告してください。

## Kotlin/JVM {id="kotlin-jvm"}

Kotlin 2.2.0 は JVM に多くのアップデートをもたらします。コンパイラは Java 24 バイトコードをサポートするようになり、インターフェース関数に対するデフォルトメソッド生成に変更が導入されました。また、Kotlin メタデータ内のアノテーション操作の簡素化、インラインバリュークラスとの Java 相互運用の向上、JVM レコードへのアノテーション付与のサポート改善も含まれています。

### インターフェース関数に対するデフォルトメソッド生成の変更 {id="changes-to-default-method-generation-for-interface-functions"}

Kotlin 2.2.0 より、特に設定しない限り、インターフェースで宣言された関数は JVM デフォルトメソッドにコンパイルされるようになりました。
この変更は、実装を持つ Kotlin のインターフェース関数がバイトコードにコンパイルされる方法に影響を与えます。

この動作は、非推奨となった `-Xjvm-default` オプションに代わる新しい安定したコンパイラオプション `-jvm-default` によって制御されます。

`-jvm-default` オプションの動作は、以下の値を使用して制御できます。

* `enable`（デフォルト）: インターフェース内にデフォルト実装を生成し、サブクラスおよび `DefaultImpls` クラス内にブリッジ関数を含めます。古い Kotlin バージョンとのバイナリ互換性を維持するには、このモードを使用します。
* `no-compatibility`: インターフェース内にデフォルト実装のみを生成します。このモードは互換性ブリッジと `DefaultImpls` クラスをスキップするため、新しいコードに適しています。
* `disable`: インターフェースでのデフォルト実装を無効にします。ブリッジ関数と `DefaultImpls` クラスのみが生成され、Kotlin 2.2.0 以前の動作と一致します。

`-jvm-default` コンパイラオプションを設定するには、Gradle Kotlin DSL で `jvmDefault` プロパティを設定します。

```kotlin
// build.gradle.kts
kotlin {
    compilerOptions {
        jvmDefault = JvmDefaultMode.NO_COMPATIBILITY
    }
}
```

### Kotlin メタデータ内のアノテーション読み書きのサポート {id="support-for-reading-and-writing-annotations-in-kotlin-metadata"}
<primary-label ref="experimental-general"/>

以前は、リフレクションやバイトコード解析を使用してコンパイル済み JVM クラスファイルからアノテーションを読み取り、シグネチャに基づいてメタデータエントリと手動で照合する必要がありました。
このプロセスは、特にオーバーロードされた関数においてエラーが発生しやすいものでした。

Kotlin 2.2.0 では、[](metadata-jvm.md) により Kotlin メタデータに格納されたアノテーションの読み取りがサポートされるようになりました。

コンパイルされたファイルのメタデータでアノテーションを利用できるようにするには、以下のコンパイラオプションを追加します。

```kotlin
-Xannotations-in-metadata
```

または、Gradle ビルドファイルの `compilerOptions {}` ブロックに追加します。

```kotlin
// build.gradle.kts
kotlin {
    compilerOptions {
        freeCompilerArgs.add("-Xannotations-in-metadata")
    }
}
```

このオプションを有効にすると、Kotlin コンパイラは JVM バイトコードと並行してメタデータにアノテーションを書き込み、`kotlin-metadata-jvm` ライブラリからアクセスできるようにします。

ライブラリは、アノテーションにアクセスするための以下の API を提供します。

* `KmClass.annotations`
* `KmFunction.annotations`
* `KmProperty.annotations`
* `KmConstructor.annotations`
* `KmPropertyAccessorAttributes.annotations`
* `KmValueParameter.annotations`
* `KmFunction.extensionReceiverAnnotations`
* `KmProperty.extensionReceiverAnnotations`
* `KmProperty.backingFieldAnnotations`
* `KmProperty.delegateFieldAnnotations`
* `KmEnumEntry.annotations`

これらの API は [Experimental（実験的）](components-stability.md#stability-levels-explained) です。
オプトインするには、`@OptIn(ExperimentalAnnotationsInMetadata::class)` アノテーションを使用します。

Kotlin メタデータからアノテーションを読み取る例を以下に示します。

```kotlin
@file:OptIn(ExperimentalAnnotationsInMetadata::class)

import kotlin.metadata.ExperimentalAnnotationsInMetadata
import kotlin.metadata.jvm.KotlinClassMetadata

annotation class Label(val value: String)

@Label("Message class")
class Message

fun main() {
    val metadata = Message::class.java.getAnnotation(Metadata::class.java)
    val kmClass = (KotlinClassMetadata.readStrict(metadata) as KotlinClassMetadata.Class).kmClass
    println(kmClass.annotations)
    // [@Label(value = StringValue("Message class"))]
}
```

> プロジェクトで `kotlin-metadata-jvm` ライブラリを使用している場合は、アノテーションをサポートするようにコードをテストおよびアップデートすることをお勧めします。
> そうしないと、将来の Kotlin バージョンでメタデータ内のアノテーションが[デフォルトで有効](https://youtrack.jetbrains.com/issue/KT-75736)になった際に、プロジェクトが無効または不完全なメタデータを生成する可能性があります。
>
> 問題が発生した場合は、弊社の[課題トラッカー](https://youtrack.jetbrains.com/issue/KT-31857)に報告してください。
>
{style="warning"}

### インラインバリュークラスとの Java 相互運用性の向上 {id="improved-java-interop-with-inline-value-classes"}
<primary-label ref="experimental-general"/>

Kotlin 2.2.0 では、新しい実験的アノテーション [`@JvmExposeBoxed`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.jvm/-jvm-expose-boxed/) が導入されました。このアノテーションにより、Java から [インラインバリュークラス](inline-classes.md) を利用しやすくなります。

この機能の概要は以下の動画で確認できます。

<video src="https://www.youtube.com/v/KSvq7jHr1lo" title="Exposed inline value classes for Java in Kotlin 2.2.0"/>

デフォルトでは、Kotlin はインラインバリュークラスをパフォーマンスの高い**アンボックス化された表現**を使用するようにコンパイルしますが、これは Java から利用するのが困難であったり、不可能な場合がありました。例：

```kotlin
@JvmInline value class PositiveInt(val number: Int) {
    init { require(number >= 0) }
}
```

このケースでは、クラスがアンボックス化されているため、Java から呼び出せるコンストラクタが存在しません。また、Java が `init` ブロックをトリガーして `number` が正であることを保証する方法もありません。

クラスに `@JvmExposeBoxed` をアノテーションすると、Kotlin は Java が直接呼び出すことができるパブリックコンストラクタを生成し、`init` ブロックも確実に実行されるようにします。

`@JvmExposeBoxed` アノテーションは、クラス、コンストラクタ、または関数のレベルで適用でき、Java に公開する内容を細かく制御できます。

たとえば、次のコードでは、拡張関数 `.timesTwoBoxed()` は Java からアクセス**できません**。

```kotlin
@JvmInline
value class MyInt(val value: Int)

fun MyInt.timesTwoBoxed(): MyInt = MyInt(this.value * 2)
```

`MyInt` クラスのインスタンスを作成し、Java コードから `.timesTwoBoxed()` 関数を呼び出せるようにするには、クラスと関数の両方に `@JvmExposeBoxed` アノテーションを追加します。

```kotlin
@JvmExposeBoxed
@JvmInline
value class MyInt(val value: Int)

@JvmExposeBoxed
fun MyInt.timesTwoBoxed(): MyInt = MyInt(this.value * 2)
```

これらのアノテーションにより、Kotlin コンパイラは `MyInt` クラス用の Java からアクセス可能なコンストラクタを生成します。また、バリュークラスのボックス化された形式を使用する拡張関数のオーバーロードも生成します。結果として、以下の Java コードが正常に実行されます。

```java
MyInt input = new MyInt(5);
MyInt output = ExampleKt.timesTwoBoxed(input);
```

公開したいインラインバリュークラスのすべての部分に個別にアノテーションを付けたくない場合は、モジュール全体に事実上アノテーションを適用することもできます。この動作をモジュールに適用するには、`-Xjvm-expose-boxed` オプションを付けてコンパイルします。このオプションを指定してコンパイルすると、モジュール内のすべての宣言に `@JvmExposeBoxed` アノテーションが付いているのと同じ効果が得られます。

この新しいアノテーションは、Kotlin がバリュークラスを内部的にコンパイルまたは使用する方法を変更するものではなく、既存のコンパイル済みコードはすべて有効なままです。単に Java の相互運用性を向上させるための新しい機能を追加するだけです。バリュークラスを使用する Kotlin コードのパフォーマンスには影響しません。

`@JvmExposeBoxed` アノテーションは、メンバー関数のボックス化されたバリアントを公開し、ボックス化された戻り値の型を受け取りたいライブラリ作成者にとって便利です。インラインバリュークラス（効率的だが Kotlin 専用）とデータクラス（Java 互換だが常にボックス化される）のどちらかを選択しなければならないジレンマを解消します。

`@JvmExposedBoxed` アノテーションの仕組みとそれが解決する問題の詳細については、この [KEEP](https://github.com/Kotlin/KEEP/blob/jvm-expose-boxed/proposals/jvm-expose-boxed.md) プロポーザルを参照してください。

### JVM レコードへのアノテーションサポートの改善 {id="improved-support-for-annotating-jvm-records"}

Kotlin は Kotlin 1.5.0 から [JVM レコード](jvm-records.md) をサポートしています。Kotlin 2.2.0 では、特に Java の [`RECORD_COMPONENT`](https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/lang/annotation/ElementType.html#RECORD_COMPONENT) ターゲットに関連して、レコードコンポーネント上のアノテーションの処理方法が改善されました。

まず、`RECORD_COMPONENT` をアノテーションターゲットとして使用したい場合、Kotlin（`@Target`）用と Java 用のアノテーションを手動で追加する必要があります。これは、Kotlin の `@Target` アノテーションが `RECORD_COMPONENT` をサポートしていないためです。例：

```kotlin
@Target(AnnotationTarget.CLASS, AnnotationTarget.PROPERTY)
@java.lang.annotation.Target(ElementType.CLASS, ElementType.RECORD_COMPONENT)
annotation class exampleClass
```

両方のリストを手動で保守するのはミスが起きやすいため、Kotlin 2.2.0 では、Kotlin と Java のターゲットが一致しない場合にコンパイラ警告が出力されるようになりました。たとえば、Java ターゲットリストから `ElementType.CLASS` を省略した場合、コンパイラは次のように報告します。

```
Incompatible annotation targets: Java target 'CLASS' missing, corresponding to Kotlin targets 'CLASS'.
```

次に、レコード内のアノテーションを伝播する際、Kotlin の動作は Java と異なります。Java では、レコードコンポーネント上のアノテーションは自動的にバッキングフィールド、ゲッター、コンストラクタパラメータに適用されます。Kotlin はデフォルトではこれを行いませんが、[`@all:` 使用箇所ターゲット](#all-meta-target-for-properties) を使用してこの動作を再現できるようになりました。

例：

```kotlin
@JvmRecord
data class Person(val name: String, @all:Positive val age: Int)
```

`@JvmRecord` を `@all:` と併用すると、Kotlin は以下を行うようになりました。

* プロパティ、バッキングフィールド、コンストラクタパラメータ、ゲッターにアノテーションを伝播します。
* アノテーションが Java の `RECORD_COMPONENT` をサポートしている場合は、レコードコンポーネントにもアノテーションを適用します。

## Kotlin/Native {id="kotlin-native"}

2.2.0 より、Kotlin/Native は LLVM 19 を使用します。また、このリリースではメモリ消費の追跡および調整を目的としたいくつかの実験的機能が提供されます。

### オブジェクト単位のメモリ割り当て {id="per-object-memory-allocation"}
<primary-label ref="experimental-opt-in"/>

Kotlin/Native の[メモリアロケータ](https://github.com/JetBrains/kotlin/blob/master/kotlin-native/runtime/src/alloc/custom/README.md)が、オブジェクト単位でメモリを確保できるようになりました。場合によっては、厳密なメモリ制限を満たすのに役立ったり、アプリケーション起動時のメモリ消費を削減したりできます。

この新機能は、デフォルトのメモリアロケータの代わりにシステムメモリアロケータを有効にしていた `-Xallocator=std` コンパイラオプションを置き換えるように設計されています。メモリアロケータを切り替えることなく、バッファリング（割り当てのページング）を無効にできるようになりました。

この機能は現在 [Experimental（実験的）](components-stability.md#stability-levels-explained) です。
有効にするには、`gradle.properties` ファイルに次のオプションを設定します。

```none
kotlin.native.binary.pagedAllocator=false
```

問題が発生した場合は、課題トラッカー [YouTrack](https://kotl.in/issue) に報告してください。

### ランタイムにおける Latin-1 エンコード文字列のサポート {id="support-for-latin-1-encoded-strings-at-runtime"}
<primary-label ref="experimental-opt-in"/>

Kotlin は [JVM](https://openjdk.org/jeps/254) と同様に、Latin-1 エンコードされた文字列をサポートするようになりました。これにより、アプリケーションのバイナリサイズを削減し、メモリ消費を調整できるはずです。

デフォルトでは、Kotlin の文字列は UTF-16 エンコーディングを使用して格納され、各文字は2バイトで表されます。場合によっては、これによりソースコードと比較してバイナリ内の文字列が2倍のスペースを消費したり、単純な ASCII ファイルからのデータ読み取りがディスク上のファイルサイズの2倍のメモリを消費したりすることがあります。

一方、[Latin-1（ISO 8859-1）](https://en.wikipedia.org/wiki/ISO/IEC_8859-1) エンコーディングは、最初の 256 個の Unicode 文字をそれぞれわずか 1 バイトで表現します。Latin-1 サポートが有効な場合、すべての文字がその範囲内に収まる限り、文字列は Latin-1 エンコーディングで格納されます。それ以外の場合は、デフォルトの UTF-16 エンコーディングが使用されます。

#### Latin-1 サポートの有効化方法 {id="how-to-enable-latin-1-support"}

この機能は現在 [Experimental（実験的）](components-stability.md#stability-levels-explained) です。
有効にするには、`gradle.properties` ファイルに次のオプションを設定します。

```none
kotlin.native.binary.latin1Strings=true
```

#### 既知の問題 {id="known-issues"}

この機能が実験的である間は、cinterop 拡張関数 [`String.pin`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlinx.cinterop/pin.html)、[`String.usePinned`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlinx.cinterop/use-pinned.html)、および [`String.refTo`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlinx.cinterop/ref-to.html) の効率が低下します。これらを呼び出すたびに、UTF-16 への自動文字列変換がトリガーされる可能性があります。

Kotlin チームは、この機能を実装してくださった Google の同僚たち、特に [Sonya Valchuk 氏](https://github.com/pyos) に心より感謝いたします。

Kotlin におけるメモリ消費の詳細については、[ドキュメント](native-memory-manager.md#memory-consumption)を参照してください。

### Apple プラットフォームでのメモリ消費トラッキングの改善 {id="improved-tracking-of-memory-consumption-on-apple-platforms"}

Kotlin 2.2.0 より、Kotlin コードによって割り当てられたメモリにタグが付けられるようになりました。これにより、Apple プラットフォームでのメモリ問題のデバッグが容易になります。

アプリケーションの高いメモリ使用量を調査する際に、Kotlin コードによって予約されているメモリの量を特定できるようになりました。Kotlin によるメモリ割り当ては識別子でタグ付けされており、Xcode Instruments の VM Tracker などのツールを介して追跡できます。

この機能はデフォルトで有効になっていますが、以下の条件が**すべて**満たされている場合にのみ、Kotlin/Native のデフォルトメモリアロケータで利用可能です。

* **タグ付けが有効であること**。メモリは有効な識別子でタグ付けされている必要があります。Apple は 240 から 255 までの数値を推奨しており、デフォルト値は 246 です。

  `kotlin.native.binary.mmapTag=0` という Gradle プロパティを設定すると、タグ付けは無効になります。

* **mmap による割り当て**。アロケータは、ファイルをメモリにマップするために `mmap` システムコールを使用する必要があります。

  `kotlin.native.binary.disableMmap=true` という Gradle プロパティを設定すると、デフォルトアロケータは `mmap` の代わりに `malloc` を使用します。

* **ページングが有効であること**。割り当てのページング（バッファリング）が有効になっている必要があります。

  [`kotlin.native.binary.pagedAllocator=false`](#per-object-memory-allocation) という Gradle プロパティを設定すると、メモリはオブジェクト単位で予約されます。

Kotlin におけるメモリ消費の詳細については、[ドキュメント](native-memory-manager.md#memory-consumption)を参照してください。

### LLVM を 16 から 19 へアップデート {id="llvm-update-from-16-to-19"}

Kotlin 2.2.0 では、LLVM をバージョン 16 から 19 にアップデートしました。
新しいバージョンには、パフォーマンスの向上、バグ修正、およびセキュリティアップデートが含まれています。

このアップデートがコードに影響を与えることはないはずですが、問題が発生した場合は弊社の[課題トラッカー](http://kotl.in/issue)に報告してください。

### Windows 7 ターゲットの非推奨化 {id="windows-7-target-deprecated"}

Kotlin 2.2.0 より、サポートされる最小の Windows バージョンが Windows 7 から Windows 10 に引き上げられました。Microsoft が 2025 年 1 月に Windows 7 のサポートを終了したため、このレガシーターゲットを非推奨にすることを決定しました。

詳細については、[](native-target-support.md) を参照してください。

## Kotlin/Wasm {id="kotlin-wasm"}

このリリースでは、[Wasm ターゲットのビルドインフラストラクチャが JavaScript ターゲットから分離](#build-infrastructure-for-wasm-target-separated-from-javascript-target)されました。さらに、[Binaryen ツールをプロジェクトまたはモジュールごとに設定](#per-project-binaryen-configuration)できるようになりました。

### Wasm ターゲットのビルドインフラが JavaScript ターゲットから分離 {id="build-infrastructure-for-wasm-target-separated-from-javascript-target"}

以前は、`wasmJs` ターゲットは `js` ターゲットと同じインフラストラクチャを共有していました。そのため、両方のターゲットが同じディレクトリ（`build/js`）に配置され、同じ NPM タスクと設定を使用していました。

今回、`wasmJs` ターゲットは `js` ターゲットから分離された独自のインフラストラクチャを持つようになりました。これにより、Wasm のタスクと型が JavaScript のものと区別され、独立した設定が可能になります。

また、Wasm 関連のプロジェクトファイルと NPM 依存関係は、別の `build/wasm` ディレクトリに保存されるようになりました。

Wasm 用に新しい NPM 関連タスクが導入され、既存の JavaScript タスクは JavaScript 専用になりました。

| **Wasm タスク** | **JavaScript タスク** |
|---|---|
| `kotlinWasmNpmInstall` | `kotlinNpmInstall` |
| `wasmRootPackageJson` | `rootPackageJson` |

同様に、Wasm 固有の新しい宣言が追加されました。

| **Wasm 宣言** | **JavaScript 宣言** |
|---|---|
| `WasmNodeJsRootPlugin` | `NodeJsRootPlugin` |
| `WasmNodeJsPlugin` | `NodeJsPlugin` |
| `WasmYarnPlugin` | `YarnPlugin` |
| `WasmNodeJsRootExtension` | `NodeJsRootExtension` |
| `WasmNodeJsEnvSpec` | `NodeJsEnvSpec` |
| `WasmYarnRootEnvSpec` | `YarnRootEnvSpec` |

JavaScript ターゲットとは独立して Wasm ターゲットを扱えるようになり、設定プロセスが簡素化されます。

この変更はデフォルトで有効になっており、追加のセットアップは不要です。

### プロジェクトごとの Binaryen 設定 {id="per-project-binaryen-configuration"}

Kotlin/Wasm で[本番ビルドを最適化](whatsnew20.md#optimized-production-builds-by-default-using-binaryen)するために使用される Binaryen ツールは、以前はルートプロジェクトで一度だけ設定されていました。

今回から、Binaryen ツールをプロジェクトまたはモジュールごとに設定できるようになりました。この変更は Gradle のベストプラクティスに沿ったものであり、[プロジェクト分離（Project Isolation）](https://docs.gradle.org/current/userguide/isolated_projects.html)などの機能に対するサポートを向上させ、複雑なビルドにおけるビルドパフォーマンスと信頼性を改善します。

さらに、必要に応じてモジュールごとに異なるバージョンの Binaryen を設定することも可能になりました。

この機能はデフォルトで有効になっています。ただし、Binaryen のカスタム設定を行っている場合は、ルートプロジェクト内だけでなく、プロジェクトごとに適用する必要があります。

## Kotlin/JS {id="kotlin-js"}

このリリースでは、[`@JsPlainObject` インターフェースの `copy()` 関数](#fix-for-copy-in-jsplainobject-interfaces)、[`@JsModule` アノテーションを持つファイル内の型エイリアス](#support-for-type-aliases-in-files-with-jsmodule-annotation)、その他の Kotlin/JS 機能が改善されています。

### `@JsPlainObject` インターフェースの `copy()` の修正 {id="fix-for-copy-in-jsplainobject-interfaces"}

Kotlin/JS には `js-plain-objects` という実験的プラグインがあり、`@JsPlainObject` でアノテーションされたインターフェースに `copy()` 関数を導入しました。この `copy()` 関数を使用してオブジェクトを操作できます。

しかし、`copy()` の初期実装は継承と互換性がなく、`@JsPlainObject` インターフェースが他のインターフェースを拡張したときに問題が発生していました。

プレーンオブジェクトに対する制限を回避するため、`copy()` 関数はオブジェクト自身からそのコンパニオンオブジェクトへと移動されました。

```kotlin
@JsPlainObject
external interface User {
    val name: String
    val age: Int
}

fun main() {
    val user = User(name = "SomeUser", age = 21)
    // この構文は無効になりました
    val copy = user.copy(age = 35)      
    // こちらが正しい構文です
    val copy = User.copy(user, age = 35)
}
```

この変更により、継承階層における競合が解決され、あいまいさが排除されます。
Kotlin 2.2.0 よりデフォルトで有効です。

### `@JsModule` アノテーションを持つファイルにおける型エイリアスのサポート {id="support-for-type-aliases-in-files-with-jsmodule-annotation"}

以前は、JavaScript モジュールから宣言をインポートするために `@JsModule` でアノテーションされたファイルは、external 宣言のみに制限されていました。つまり、そのようなファイル内では `typealias` を宣言できませんでした。

Kotlin 2.2.0 より、`@JsModule` でマークされたファイル内でも型エイリアスを宣言できるようになりました。

```kotlin
@file:JsModule("somepackage")
package somepackage
typealias SomeClass = Any
```

この変更により Kotlin/JS の相互運用性の制限の一部が緩和され、将来のリリースでさらなる改善が予定されています。

`@JsModule` を持つファイルでの型エイリアスのサポートはデフォルトで有効です。

### マルチプラットフォームの `expect` 宣言における `@JsExport` のサポート {id="support-for-jsexport-in-multiplatform-expect-declarations"}

Kotlin Multiplatform プロジェクトで [`expect/actual` メカニズム](https://kotlinlang.org/docs/multiplatform/multiplatform-expect-actual.html) を使用する際、共通コード内の `expect` 宣言に対して `@JsExport` アノテーションを使用することはできませんでした。

本リリースより、`expect` 宣言に `@JsExport` を直接適用できるようになりました。

```kotlin
// commonMain

// 以前はエラーになっていましたが、正常に動作するようになりました
@JsExport
expect class WindowManager {
    fun close()
}

@JsExport
fun acceptWindowManager(manager: WindowManager) {
    ...
}

// jsMain

@JsExport
actual class WindowManager {
    fun close() {
        window.close()
    }
}
```

JavaScript ソースセット内の対応する `actual` 実装にも `@JsExport` をアノテーションする必要があり、エクスポート可能な型のみを使用する必要があります。

この修正により、`commonMain` で定義された共有コードを JavaScript に正しくエクスポートできるようになります。手動の回避策を使用することなく、マルチプラットフォームコードを JavaScript の利用者に公開できます。

この変更はデフォルトで有効です。

### `Promise<Unit>` 型で `@JsExport` を使用する機能 {id="ability-to-use-jsexport-with-the-promise-unit-type"}

以前は、`@JsExport` アノテーションを付けて `Promise<Unit>` 型を返す関数をエクスポートしようとすると、Kotlin コンパイラがエラーを出力していました。

`Promise<Int>` のような戻り値の型は正常に動作していたのに対し、`Promise<Unit>` は TypeScript の `Promise<void>` に正しくマッピングされるにもかかわらず、「エクスポート不可能な型（non-exportable type）」という警告がトリガーされていました。

この制限は撤廃されました。現在では、以下のコードがエラーなしでコンパイルされます。

```kotlin
// 以前から正常に動作していたコード
@JsExport
fun fooInt(): Promise<Int> = GlobalScope.promise {
    delay(100)
    return@promise 42
}

// 以前はエラーになっていましたが、正常に動作するようになりました
@JsExport
fun fooUnit(): Promise<Unit> = GlobalScope.promise {
    delay(100)
}
```

この変更により、Kotlin/JS の相互運用モデルにおける不要な制限が解消されます。この修正はデフォルトで有効です。

## Gradle {id="gradle"}

Kotlin 2.2.0 は、Gradle 7.6.3 から 8.14 までと完全な互換性があります。最新の Gradle リリースまでのバージョンも使用できます。ただし、その場合は非推奨の警告が発生する可能性があり、一部の新しい Gradle 機能が動作しない場合があることに注意してください。

このリリースでは、Kotlin Gradle プラグインの診断機能にいくつかの改善が施されています。
また、[バイナリ互換性検証](#binary-compatibility-validation-included-in-kotlin-gradle-plugin)の実験的統合が導入され、ライブラリの開発が容易になりました。

### Kotlin Gradle プラグインに含まれるバイナリ互換性検証 {id="binary-compatibility-validation-included-in-kotlin-gradle-plugin"}
<primary-label ref="experimental-general"/>

ライブラリのバージョン間におけるバイナリ互換性のチェックを容易にするため、[バイナリ互換性バリデータ（binary compatibility validator）](https://github.com/Kotlin/binary-compatibility-validator)の機能を Kotlin Gradle プラグイン（KGP）に移行する実験を行っています。トイプロジェクトで試すことはできますが、本番環境での使用はまだ推奨されません。

オリジナルの [バイナリ互換性バリデータ](https://github.com/Kotlin/binary-compatibility-validator) は、この実験フェーズ中も引き続きメンテナンスされます。

Kotlin ライブラリは、JVM クラスファイルまたは `klib` の2つのバイナリ形式のいずれかを使用できます。これらの形式には互換性がないため、KGP はそれぞれを個別に処理します。

バイナリ互換性検証の機能セットを有効にするには、`build.gradle.kts` ファイルの `kotlin{}` ブロックに以下を追加します。

```kotlin
// build.gradle.kts
kotlin {
    @OptIn(org.jetbrains.kotlin.gradle.dsl.abi.ExperimentalAbiValidation::class)
    abiValidation {
        // 古い Gradle バージョンとの互換性を確保するために set() 関数を使用します
        enabled.set(true)
    }
}
```

プロジェクトにバイナリ互換性をチェックしたい複数のモジュールがある場合は、各モジュールで個別に機能を設定してください。各モジュールは独自のカスタム設定を持つことができます。

有効化したら、`checkLegacyAbi` Gradle タスクを実行してバイナリ互換性の問題をチェックします。このタスクは IntelliJ IDEA またはプロジェクトディレクトリのコマンドラインから実行できます。

```kotlin
./gradlew checkLegacyAbi
```

このタスクは、現在のコードからアプリケーションバイナリインターフェース（ABI）ダンプを UTF-8 テキストファイルとして生成します。
その後、タスクは新しいダンプを前回のリリースのものと比較します。差異が見つかった場合、エラーとして報告します。エラーを確認した上で変更が許容できると判断した場合は、`updateLegacyAbi` Gradle タスクを実行して基準となる ABI ダンプを更新できます。

#### クラスのフィルタリング {id="filter-classes"}

この機能により、ABI ダンプ内のクラスをフィルタリングできます。名前または部分一致する名前、あるいはそれらに付与されているアノテーション（またはアノテーション名の一部）によって、クラスを明示的に含めたり除外したりできます。

たとえば、次のサンプルは `com.company` パッケージ内のすべてのクラスを除外します。

```kotlin
// build.gradle.kts
kotlin {
    @OptIn(org.jetbrains.kotlin.gradle.dsl.abi.ExperimentalAbiValidation::class)
    abiValidation {
        filters.excluded.byNames.add("com.company.**")
    }
}
```

バイナリ互換性バリデータの設定の詳細については、[KGP API リファレンス](https://kotlinlang.org/api/kotlin-gradle-plugin/kotlin-gradle-plugin-api/org.jetbrains.kotlin.gradle.dsl.abi/) を参照してください。

#### マルチプラットフォームにおける制限事項 {id="multiplatform-limitations"}

マルチプラットフォームプロジェクトにおいて、ホストがすべてのターゲットのクロスコンパイルをサポートしていない場合、KGP は他のターゲットの ABI ダンプをチェックすることで、サポートされていないターゲットの ABI 変更を推論しようとします。このアプローチは、後ですべてのターゲットをコンパイル**できる**ホストに切り替えた場合に、誤った検証エラーが発生するのを防ぐのに役立ちます。

サポートされていないターゲットの ABI 変更を KGP が推論しないようにデフォルトの動作を変更するには、`build.gradle.kts` ファイルに以下を追加します。

```kotlin
// build.gradle.kts
kotlin {
    @OptIn(org.jetbrains.kotlin.gradle.dsl.abi.ExperimentalAbiValidation::class)
    abiValidation {
        klib {
            keepUnsupportedTargets = false
        }
    }
}
```

ただし、プロジェクトにサポートされていないターゲットがある場合、タスクが ABI ダンプを作成できないため、`checkLegacyAbi` タスクの実行は失敗します。他のターゲットから推論された ABI 変更によって互換性のない変更を見逃すよりも、チェックを失敗させることの方が重要である場合は、この動作が望ましい場合があります。

### Kotlin Gradle プラグインにおけるコンソールのリッチ出力サポート {id="support-for-rich-output-in-console-for-kotlin-gradle-plugin"}

Kotlin 2.2.0 では、Gradle のビルドプロセス中にコンソールでのカラー表示やその他のリッチ出力をサポートし、報告された診断結果を読みやすく理解しやすくしました。

リッチ出力は、Linux および macOS のサポートされているターミナルエミュレータで利用可能であり、Windows のサポート追加にも取り組んでいます。

![Gradle console](gradle-console-rich-output.png){width=600}

この機能はデフォルトで有効になっていますが、オーバーライドしたい場合は `gradle.properties` ファイルに次の Gradle プロパティを追加してください。

```
org.gradle.console=plain
```

このプロパティとそのオプションの詳細については、Gradle ドキュメントの [ログフォーマットのカスタマイズ](https://docs.gradle.org/current/userguide/command_line_interface.html#sec:command_line_customizing_log_format) を参照してください。

### KGP 診断への Problems API の統合 {id="integration-of-problems-api-within-kgp-diagnostics"}

以前は、Kotlin Gradle プラグイン（KGP）はコンソールやログへのプレーンテキスト出力としてのみ警告やエラーなどの診断結果を報告できていました。

2.2.0 より、KGP は追加のレポートメカニズムを導入しました。ビルドプロセス中にリッチで構造化された問題情報を報告するための標準化された方法である [Gradle の Problems API](https://docs.gradle.org/current/kotlin-dsl/gradle/org.gradle.api.problems/index.html) を使用するようになりました。

KGP の診断結果は読みやすくなり、Gradle CLI や IntelliJ IDEA などのさまざまなインターフェース間でより一貫して表示されるようになります。

この統合は、Gradle 8.6 以降でデフォルトで有効になります。
API は現在も進化しているため、最新の改善の恩恵を受けるには最新の Gradle バージョンを使用してください。

### KGP と `--warning-mode` の互換性 {id="kgp-compatibility-with-warning-mode"}

Kotlin Gradle プラグイン（KGP）の診断機能は固定された重大度レベルを使用して問題を報告していたため、Gradle の [`--warning-mode` コマンドラインオプション](https://docs.gradle.org/current/userguide/command_line_interface.html#sec:command_line_warnings) は KGP がエラーを表示する方法に何の影響も与えていませんでした。

現在、KGP の診断機能は `--warning-mode` オプションと互換性があり、柔軟性が向上しています。たとえば、すべての警告をエラーに変換したり、警告を完全に無効にしたりできます。

この変更により、KGP の診断機能は選択された警告モードに基づいて出力を調整します。

* `--warning-mode=fail` を設定すると、`Severity.Warning` を持つ診断は `Severity.Error` に引き上げられます。
* `--warning-mode=none` を設定すると、`Severity.Warning` を持つ診断はログに記録されません。

この動作は 2.2.0 よりデフォルトで有効です。

`--warning-mode` オプションを無視するには、`gradle.properties` ファイルに次の Gradle プロパティを設定します。

```
kotlin.internal.diagnostics.ignoreWarningMode=true
```

## 新しい実験的な Build Tools API {id="new-experimental-build-tools-api"}
<primary-label ref="experimental-general"/>

Kotlin は Gradle、Maven、Amper など、さまざまなビルドシステムで使用できます。しかし、インクリメンタルコンパイルや Kotlin コンパイラプラグイン、デーモン、Kotlin Multiplatform との互換性など、すべての機能セットをサポートするように各システムに Kotlin を統合するには、多大な労力が必要でした。

このプロセスを簡素化するために、Kotlin 2.2.0 では新しい実験的な Build Tools API（BTA）が導入されました。BTA は、ビルドシステムと Kotlin コンパイラエコシステムの間で抽象化レイヤーとして機能する汎用 API です。このアプローチにより、各ビルドシステムは単一の BTA エントリポイントをサポートするだけで済みます。

現在、BTA は Kotlin/JVM のみをサポートしています。JetBrains の Kotlin チームはすでに Kotlin Gradle プラグイン（KGP）と `kotlin-maven-plugin` でこれを使用しています。これらのプラグインを通じて BTA を試すことができますが、API 自体は独自のビルドツール統合での一般的な使用に向けてはまだ準備が整っていません。BTA プロポーザルに興味がある場合やフィードバックを共有したい場合は、この [KEEP](https://github.com/Kotlin/KEEP/issues/421) プロポーザルを参照してください。

BTA を試すには、以下のように設定します。

* KGP の場合、`gradle.properties` ファイルに次のプロパティを追加します。

```kotlin
kotlin.compiler.runViaBuildToolsApi=true
```   

* Maven の場合、何もする必要はありません。デフォルトで有効になっています。

BTA は現在 Maven プラグインに直接的なメリットをもたらすわけではありませんが、[Kotlin デーモンのサポート](https://youtrack.jetbrains.com/issue/KT-77587/Maven-Introduce-Kotlin-daemon-support-and-make-it-enabled-by-default) や [インクリメンタルコンパイルの安定化](https://youtrack.jetbrains.com/issue/KT-77086/Stabilize-incremental-compilation-in-Maven) など、新機能をより迅速に提供するための強固な基盤を築きます。

KGP においては、BTA の使用によってすでに以下の利点が得られます。

* [「インプロセス（in process）」コンパイラ実行戦略の改善](#improved-in-process-compiler-execution-strategy)
* [Kotlin から異なるコンパイラバージョンを設定するための柔軟性の向上](#flexibility-to-configure-different-compiler-versions-from-kotlin)

### 「インプロセス」コンパイラ実行戦略の改善 {id="improved-in-process-compiler-execution-strategy"}

KGP は3つの [Kotlin コンパイラ実行戦略](compiler-execution-strategy.md) をサポートしています。Gradle デーモンプロセス内でコンパイラを実行する「インプロセス（in process）」戦略は、以前はインクリメンタルコンパイルをサポートしていませんでした。

今回、BTA を使用することで、インプロセス戦略でもインクリメンタルコンパイルが**サポートされる**ようになりました。使用するには、`gradle.properties` ファイルに次のプロパティを追加します。

```kotlin
kotlin.compiler.execution.strategy=in-process
```

### Kotlin から異なるコンパイラバージョンを設定する柔軟性 {id="flexibility-to-configure-different-compiler-versions-from-kotlin"}

コードで新しい Kotlin コンパイラバージョンを使用しながら、KGP は古いバージョンのままにしておきたい場合があります（たとえば、ビルドスクリプトの非推奨事項に対応している最中に新しい言語機能を試したい場合など）。あるいは、KGP のバージョンはアップデートしたいが、古い Kotlin コンパイラバージョンを維持したい場合もあります。

BTA によってこれが可能になります。`build.gradle.kts` ファイルで設定する方法は以下のとおりです。

```kotlin
// build.gradle.kts
import org.jetbrains.kotlin.buildtools.api.ExperimentalBuildToolsApi
import org.jetbrains.kotlin.gradle.ExperimentalKotlinGradlePluginApi

plugins { 
    kotlin("jvm") version "2.2.0"
}

group = "org.jetbrains.example"
version = "1.0-SNAPSHOT"

repositories { 
    mavenCentral()
}

kotlin { 
    jvmToolchain(8)
    @OptIn(ExperimentalBuildToolsApi::class, ExperimentalKotlinGradlePluginApi::class) 
    compilerVersion.set("2.1.21") // 2.2.0 とは異なるバージョン
}

```

BTA は、KGP と Kotlin コンパイラのバージョンについて、前の3つのメジャーバージョンと後の1つのメジャーバージョンとの組み合わせ設定をサポートしています。したがって、KGP 2.2.0 では、Kotlin コンパイラバージョン 2.1.x、2.0.x、および 1.9.25 がサポートされます。KGP 2.2.0 は、将来の Kotlin コンパイラバージョン 2.2.x および 2.3.x とも互換性があります。

ただし、異なるコンパイラバージョンをコンパイラプラグインと併用すると、Kotlin コンパイラの例外が発生する可能性があることに注意してください。Kotlin チームは、将来のリリースでこれらの問題に対処する予定です。

これらのプラグインで BTA を試し、[KGP](https://youtrack.jetbrains.com/issue/KT-56574) および [Maven プラグイン](https://youtrack.jetbrains.com/issue/KT-73012) の専用 YouTrack チケットでフィードバックをお送りください。

## 標準ライブラリ {id="standard-library"}

Kotlin 2.2.0 では、[`Base64` API](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.io.encoding/-base64/) と [`HexFormat` API](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.text/-hex-format/) が [Stable（安定版）](components-stability.md#stability-levels-explained) になりました。

### 安定版となった Base64 エンコードおよびデコード {id="stable-base64-encoding-and-decoding"}

Kotlin 1.8.20 で [Base64 エンコードおよびデコードの実験的サポート](whatsnew1820.md#support-for-base64-encoding) が導入されました。
Kotlin 2.2.0 では、[Base64 API](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.io.encoding/-base64/) が [Stable（安定版）](components-stability.md#stability-levels-explained) となり、このリリースで新たに追加された `Base64.Pem` を含む4つのエンコードスキームが含まれています。

* [`Base64.Default`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.io.encoding/-base64/-default/) は、標準の [Base64 エンコードスキーム](https://www.rfc-editor.org/rfc/rfc4648#section-4) を使用します。

  > `Base64.Default` は `Base64` クラスのコンパニオンオブジェクトです。
  > そのため、`Base64.Default.encode()` や `Base64.Default.decode()` の代わりに、`Base64.encode()` および `Base64.decode()` としてその関数を呼び出すことができます。
  >
  {style="tip"}

* [`Base64.UrlSafe`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.io.encoding/-base64/-default/-url-safe.html) は、["URL and Filename safe"](https://www.rfc-editor.org/rfc/rfc4648#section-5) エンコードスキームを使用します。
* [`Base64.Mime`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.io.encoding/-base64/-default/-mime.html) は [MIME](https://www.rfc-editor.org/rfc/rfc2045#section-6.8) エンコードスキームを使用し、エンコード時には 76 文字ごとに行区切り文字を挿入し、デコード時には不正な文字をスキップします。
* `Base64.Pem` は `Base64.Mime` と同様にデータをエンコードしますが、行の長さを 64 文字に制限します。

Base64 API を使用して、バイナリデータを Base64 文字列にエンコードしたり、バイト配列にデコードしたりできます。

例：

```kotlin
val foBytes = "fo".map { it.code.toByte() }.toByteArray()
Base64.Default.encode(foBytes) // "Zm8="
// または以下も可能:
// Base64.encode(foBytes)

val foobarBytes = "foobar".map { it.code.toByte() }.toByteArray()
Base64.UrlSafe.encode(foobarBytes) // "Zm9vYmFy"

Base64.Default.decode("Zm8=") // foBytes
// または以下も可能:
// Base64.decode("Zm8=")

Base64.UrlSafe.decode("Zm9vYmFy") // foobarBytes
```

JVM では、入出力ストリームで Base64 のエンコードおよびデコードを行うために `.encodingWith()` および `.decodingWith()` 拡張関数を使用します。

```kotlin
import kotlin.io.encoding.*
import java.io.ByteArrayOutputStream

fun main() {
    val output = ByteArrayOutputStream()
    val base64Output = output.encodingWith(Base64.Default)

    base64Output.use { stream ->
        stream.write("Hello World!!".encodeToByteArray()) 
    }

    println(output.toString())
    // SGVsbG8gV29ybGQhIQ==
}
```

### `HexFormat` API による安定版の 16 進数パースおよびフォーマット {id="stable-hexadecimal-parsing-and-formatting-with-the-hexformat-api"}

[Kotlin 1.9.0](whatsnew19.md#new-hexformat-class-to-format-and-parse-hexadecimals) で導入された [`HexFormat` API](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.text/-hex-format/) が [Stable（安定版）](components-stability.md#stability-levels-explained) になりました。
数値と 16 進数文字列の間の変換に使用できます。

例：

```kotlin
fun main() {
    //sampleStart
    println(93.toHexString())
    //sampleEnd
}
```
{kotlin-runnable="true"}

詳細については、[16進数のフォーマットとパースを行う新しい HexFormat クラス](whatsnew19.md#new-hexformat-class-to-format-and-parse-hexadecimals) を参照してください。

## Compose コンパイラ {id="compose-compiler"}

このリリースでは、Compose コンパイラがコンポーザブル関数参照のサポートを導入し、いくつかの機能フラグのデフォルト値を変更しました。

### `@Composable` 関数参照のサポート {id="support-for-composable-function-references"}

Compose コンパイラは、Kotlin 2.2.0 リリース以降、コンポーザブル関数参照の宣言と使用をサポートします。

```kotlin
val content: @Composable (String) -> Unit = ::Text

@Composable fun App() {
    content("My App")
}
```

コンポーザブル関数参照は、実行時においてコンポーザブルラムダオブジェクトとは動作がわずかに異なります。特に、コンポーザブルラムダは `ComposableLambda` クラスを拡張することでスキップ動作をより細かく制御できます。関数参照は `KCallable` インターフェースを実装することが期待されているため、同様の最適化を適用することはできません。

### `PausableComposition` 機能フラグがデフォルトで有効に {id="pausablecomposition-feature-flag-enabled-by-default"}

Kotlin 2.2.0 より、`PausableComposition` 機能フラグがデフォルトで有効になりました。このフラグは再起動可能な関数（restartable functions）に対する Compose コンパイラの出力を調整し、ランタイムが強制的にスキップ動作を行えるようにすることで、各関数をスキップして事実上コンポジションを一時停止できるようにします。これにより、重いコンポジションをフレーム間で分割できるようになり、将来のリリースでのプリフェッチで使用される予定です。

この機能フラグを無効にするには、Gradle 設定に以下を追加します。

```kotlin
// build.gradle.kts
composeCompiler {
    featureFlag = setOf(ComposeFeatureFlag.PausableComposition.disabled())
}
```

### `OptimizeNonSkippingGroups` 機能フラグがデフォルトで有効に {id="optimizenonskippinggroups-feature-flag-enabled-by-default"}

Kotlin 2.2.0 より、`OptimizeNonSkippingGroups` 機能フラグがデフォルトで有効になりました。この最適化は、スキップ不可なコンポーザブル関数に対して生成されるグループ呼び出しを削除することで、ランタイムのパフォーマンスを向上させます。
実行時に観察可能な動作の変更をもたらすことはないはずです。

問題が発生した場合は、機能フラグを無効にすることで、この変更が原因であるかどうかを検証できます。
問題は [Jetpack Compose 課題トラッカー](https://issuetracker.google.com/issues/new?component=610764&template=1424126) に報告してください。

`OptimizeNonSkippingGroups` フラグを無効にするには、Gradle 設定に以下を追加します。

```kotlin
composeCompiler {
    featureFlag = setOf(ComposeFeatureFlag.OptimizeNonSkippingGroups.disabled())
}
```

### 非推奨となった機能フラグ {id="deprecated-feature-flags"}

`StrongSkipping` および `IntrinsicRemember` 機能フラグは非推奨となり、将来のリリースで削除される予定です。
これらの機能フラグを無効にする原因となる問題が発生した場合は、[Jetpack Compose 課題トラッカー](https://issuetracker.google.com/issues/new?component=610764&template=1424126) に報告してください。

## 互換性を損なう変更と非推奨事項 {id="breaking-changes-and-deprecations"}

このセクションでは、注目すべき重要な互換性を損なう変更（Breaking changes）および非推奨事項を取り上げます。本リリースにおけるすべての破壊的変更と非推奨事項の完全な概要については、弊社の[互換性ガイド](compatibility-guide-22.md)を参照してください。

* Kotlin 2.2.0 より、コンパイラは [`-language-version=1.6` および `-language-version=1.7` をサポートしなくなりました](compatibility-guide-22.md#drop-support-in-language-version-for-1-6-and-1-7)。
  1.8 より古い言語機能セットはサポートされませんが、言語自体は Kotlin 1.0 に対する完全な後方互換性を維持しています。
* Ant ビルドシステムのサポートが非推奨になりました。Ant の Kotlin サポートは長期間にわたって活発に開発されておらず、ユーザーベースが比較的小さいため、これ以上メンテナンスする予定はありません。
  2.3.0 で Ant サポートを削除する予定です。
* Kotlin 2.2.0 では、Gradle における [`kotlinOptions{}` ブロックの非推奨レベルがエラーに引き上げられました](compatibility-guide-22.md#deprecate-kotlinoptions-dsl)。
  代わりに `compilerOptions{}` ブロックを使用してください。ビルドスクリプトの更新に関するガイダンスについては、[`kotlinOptions{}` から `compilerOptions{}` への移行](gradle-compiler-options.md#migrate-from-kotlinoptions-to-compileroptions) を参照してください。
* Kotlin スクリプティングは依然として Kotlin エコシステムの重要な部分ですが、より優れたエクスペリエンスを提供するために、カスタムスクリプティング、`gradle.kts`、`main.kts` スクリプトなどの特定のユースケースに焦点を当てています。
  詳細については、更新された[ブログ記事](https://blog.jetbrains.com/kotlin/2024/11/state-of-kotlin-scripting-2024/)を参照してください。結果として、Kotlin 2.2.0 では以下のサポートが非推奨になります。
  * REPL
  * JSR-223: この [JSR](https://jcp.org/en/jsr/detail?id=223) は **Withdrawn（撤回）** 状態にあるため、JSR-223 実装は言語バージョン 1.9 では引き続き動作しますが、将来的に K2 コンパイラを使用するように移行されることはありません。
  * `KotlinScriptMojo` Maven プラグイン: このプラグインは十分な支持を得られませんでした。今後も使用し続けると、コンパイラ警告が表示されます。
* Kotlin 2.2.0 では、[`KotlinCompileTool`](https://kotlinlang.org/api/kotlin-gradle-plugin/kotlin-gradle-plugin-api/org.jetbrains.kotlin.gradle.tasks/-kotlin-compile-tool/#) の [`setSource()`](https://kotlinlang.org/api/kotlin-gradle-plugin/kotlin-gradle-plugin-api/org.jetbrains.kotlin.gradle.tasks/-kotlin-compile-tool/set-source.html#) 関数が、[設定されたソースに追加するのではなく、置き換える](compatibility-guide-22.md#correct-setsource-function-in-kotlincompiletool-to-replace-sources)ようになりました。
  既存のソースを置き換えずに追加したい場合は、[`source()`](https://kotlinlang.org/api/kotlin-gradle-plugin/kotlin-gradle-plugin-api/org.jetbrains.kotlin.gradle.tasks/-kotlin-compile-tool/source.html#) 関数を使用してください。
* `BaseKapt` の [`annotationProcessorOptionProviders`](https://kotlinlang.org/api/kotlin-gradle-plugin/kotlin-gradle-plugin-api/org.jetbrains.kotlin.gradle.tasks/-base-kapt/annotation-processor-option-providers.html#) の型が、[`MutableList<Any>` から `MutableList<CommandLineArgumentProvider>` に変更](compatibility-guide-22.md#deprecate-basekapt-annotationprocessoroptionproviders-property)されました。コードで現在リストを単一要素として追加している場合は、`add()` 関数の代わりに `addAll()` 関数を使用してください。
* レガシーな Kotlin/JS バックエンドで使用されていたデッドコード削除（DCE）ツールの非推奨化に伴い、DCE に関連する残りの DSL が Kotlin Gradle プラグインから削除されました。
  * `org.jetbrains.kotlin.gradle.dsl.KotlinJsDce` インターフェース
  * `org.jetbrains.kotlin.gradle.targets.js.dsl.KotlinJsBrowserDsl.dceTask(body: Action<KotlinJsDce>)` 関数
  * `org.jetbrains.kotlin.gradle.dsl.KotlinJsDceCompilerToolOptions` インターフェース
  * `org.jetbrains.kotlin.gradle.dsl.KotlinJsDceOptions` インターフェース

  現在の [JS IR コンパイラ](js-ir-compiler.md) は標準で DCE をサポートしており、[`@JsExport`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.js/-js-export/) アノテーションを使用することで DCE 中に保持する Kotlin 関数やクラスを指定できます。

* 非推奨となっていた `kotlin-android-extensions` プラグインは、[Kotlin 2.2.0 で削除されました](compatibility-guide-22.md#deprecate-kotlin-android-extensions-plugin)。
  `Parcelable` 実装ジェネレータには `kotlin-parcelize` プラグインを、合成ビュー（synthetic views）の代わりには Android Jetpack の[ビューバインディング（View Binding）](https://developer.android.com/topic/libraries/view-binding)を代わりに使用してください。
* 実験的な `kotlinArtifacts` API は [Kotlin 2.2.0 で非推奨になりました](compatibility-guide-22.md#deprecate-kotlinartifacts-api)。
  Kotlin Gradle プラグインで利用可能な現在の DSL を使用して、[最終的なネイティブバイナリをビルド](https://kotlinlang.org/docs/multiplatform/multiplatform-build-native-binaries.html)してください。移行に不十分な場合は、[この YouTrack 課題](https://youtrack.jetbrains.com/issue/KT-74953)にコメントを残してください。
* Kotlin 1.9.0 で非推奨となった `KotlinCompilation.source` は、[Kotlin Gradle プラグインから削除されました](compatibility-guide-22.md#deprecate-kotlincompilation-source-api)。
* 実験的なコモナリゼーション（commonization）モードのパラメータは、[Kotlin 2.2.0 で非推奨になりました](compatibility-guide-22.md#deprecate-commonization-parameters)。
  無効なコンパイル成果物を削除するには、コモナリゼーションのキャッシュをクリアしてください。
* 非推奨となっていた `konanVersion` プロパティは、[`CInteropProcess` タスクから削除されました](compatibility-guide-22.md#deprecate-konanversion-in-cinteropprocess)。
  代わりに `CInteropProcess.kotlinNativeVersion` を使用してください。
* 非推奨となっていた `destinationDir` プロパティを使用すると、[エラーが発生するようになりました](compatibility-guide-22.md#deprecate-destinationdir-in-cinteropprocess)。
  代わりに `CInteropProcess.destinationDirectory.set()` を使用してください。

## ドキュメントのアップデート {id="documentation-updates"}

このリリースでは、Kotlin Multiplatform ドキュメントの [KMP ポータル](https://kotlinlang.org/docs/multiplatform/get-started.html) への移行など、注目すべきドキュメントの変更が行われました。

さらに、新しいページやチュートリアルの作成、既存のコンテンツの刷新も行いました。

### 新規および刷新されたチュートリアル {id="new-and-revamped-tutorials"}

* [Kotlin 中級ツアー](kotlin-tour-welcome.md) – Kotlin への理解を次のレベルへ引き上げましょう。拡張関数、インターフェース、クラスなどをいつ使用すべきかを学びます。
* [Spring AI を使用する Kotlin アプリの構築](spring-ai-guide.md) – OpenAI とベクターデータベースを使用して質問に回答する Kotlin アプリの作成方法を学びます。
* [](jvm-create-project-with-spring-boot.md) – IntelliJ IDEA の**新規プロジェクト**ウィザードを使用して、Gradle を使った Spring Boot プロジェクトを作成する方法を学びます。
* [Kotlin と C のマッピングチュートリアルシリーズ](mapping-primitive-data-types-from-c.md) – さまざまな型や構造が Kotlin と C の間でどのようにマッピングされるかを学びます。
* [C 相互運用と libcurl を使用したアプリの作成](native-app-with-c-and-libcurl.md) – libcurl C ライブラリを使用してネイティブで実行できるシンプルな HTTP クライアントを作成します。
* [Kotlin Multiplatform ライブラリの作成](https://kotlinlang.org/docs/multiplatform/create-kotlin-multiplatform-library.html) – IntelliJ IDEA を使用してマルチプラットフォームライブラリを作成し、公開する方法を学びます。
* [Ktor と Kotlin Multiplatform によるフルスタックアプリケーションの構築](https://ktor.io/docs/full-stack-development-with-kotlin-multiplatform.html) – このチュートリアルは Fleet の代わりに IntelliJ IDEA を使用するようになり、Material 3、Ktor、Kotlin の最新バージョンに対応しました。
* [Compose Multiplatform アプリでのローカルリソース環境の管理](https://kotlinlang.org/docs/multiplatform/compose-resource-environment.html) – アプリ内のテーマや言語など、アプリケーションのリソース環境を管理する方法を学びます。

### 新規および刷新されたページ {id="new-and-revamped-pages"}

* [AI 向け Kotlin の概要](kotlin-ai-apps-development-overview.md) – AI 搭載アプリケーションを構築するための Kotlin の機能をご覧ください。
* [Dokka 移行ガイド](https://kotlinlang.org/docs/dokka-migration.html) – Dokka Gradle プラグインの v2 への移行方法を学びます。
* [](metadata-jvm.md) – JVM 向けにコンパイルされた Kotlin クラスのメタデータの読み取り、変更、生成に関するガイダンスを確認できます。
* [CocoaPods の統合](https://kotlinlang.org/docs/multiplatform/multiplatform-cocoapods-overview.html) – チュートリアルとサンプルプロジェクトを通じて、環境のセットアップ、Pod 依存関係の追加、または Kotlin プロジェクトを CocoaPod 依存関係として使用する方法を学びます。
* iOS 安定版リリースをサポートするための Compose Multiplatform 向け新規ページ:
    * 特に [Navigation](https://kotlinlang.org/docs/multiplatform/compose-navigation.html) および [ディープリンク](https://kotlinlang.org/docs/multiplatform/compose-navigation-deep-links.html)。
    * [Compose でのレイアウトの実装](https://kotlinlang.org/docs/multiplatform/compose-layout.html)。
    * [文字列のローカライズ](https://kotlinlang.org/docs/multiplatform/compose-localize-strings.html) や RTL 言語のサポートなどのその他の i18n 関連ページ。
* [Compose ホットリロード](https://kotlinlang.org/docs/multiplatform/compose-hot-reload.html) – デスクトップターゲットで Compose ホットリロードを使用する方法と、既存のプロジェクトに追加する方法を学びます。
* [Exposed マイグレーション](https://www.jetbrains.com/help/exposed/migrations.html) – データベーススキーマの変更を管理するために Exposed が提供するツールについて学びます。

## Kotlin 2.2.0 へのアップデート方法 {id="how-to-update-to-kotlin-2-2-0"}

Kotlin プラグインは、IntelliJ IDEA および Android Studio にバンドルされたプラグインとして配布されます。

新しい Kotlin バージョンにアップデートするには、ビルドスクリプトで [Kotlin のバージョンを変更](releases.md#update-to-a-new-kotlin-version) して 2.2.0 に指定してください。