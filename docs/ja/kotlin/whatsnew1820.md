[//]: # (title: Kotlin 1.8.20 の新機能)

<web-summary>新しい言語機能、Kotlin Multiplatform、JVM、Native、JS、Wasm のアップデート、Gradle および Maven のビルドツールサポートを網羅した Kotlin 1.8.20 リリースノートをお読みください。</web-summary>

_[公開日: 2023年4月25日](releases.md#release-history)_

Kotlin 1.8.20 がリリースされました。主なハイライトは以下のとおりです。

* [新しい Kotlin K2 コンパイラのアップデート](#new-kotlin-k2-compiler-updates)
* [実験的な新しい Kotlin/Wasm ターゲット](#new-kotlin-wasm-target)
* [Gradle における JVM インクリメンタルコンパイルのデフォルト有効化](#new-jvm-incremental-compilation-by-default-in-gradle)
* [Kotlin/Native ターゲットのアップデート](#update-for-kotlin-native-targets)
* [Kotlin Multiplatform における Gradle 複合ビルド（composite builds）のプレビュー](#preview-of-gradle-composite-builds-support-in-kotlin-multiplatform)
* [Xcode における Gradle エラー出力の改善](#improved-output-for-gradle-errors-in-xcode)
* [標準ライブラリでの AutoCloseable インターフェースの実験的サポート](#support-for-the-autocloseable-interface)
* [標準ライブラリでの Base64 エンコーディングの実験的サポート](#support-for-base64-encoding)

変更の概要は以下の動画でもご確認いただけます。

<video src="https://www.youtube.com/v/R1JpkpPzyBU" title="What's new in Kotlin 1.8.20"/>

> Kotlin のリリースサイクルの詳細については、[Kotlin リリースプロセス](releases.md) を参照してください。
>
{style="tip"}

## IDE サポート {id="ide-support"}

1.8.20 をサポートする Kotlin プラグインは以下で利用可能です。

| IDE            | サポートされているバージョン  |
|----------------|-------------------------------|
| IntelliJ IDEA  | 2022.2.x, 2022.3.x,  2023.1.x |
| Android Studio | Flamingo (222)                |

> Kotlin のアーティファクトと依存関係を適切にダウンロードするには、Maven Central リポジトリを使用するように [Gradle 設定を構成](#configure-gradle-settings) してください。
>
{style="warning"}

## 新しい Kotlin K2 コンパイラのアップデート {id="new-kotlin-k2-compiler-updates"}

Kotlin チームは引き続き K2 コンパイラの安定化に取り組んでいます。[Kotlin 1.7.0 のアナウンス](whatsnew17.md#new-kotlin-k2-compiler-for-the-jvm-in-alpha) で触れたとおり、依然として **Alpha** の段階です。本リリースでは、[K2 Beta](https://youtrack.jetbrains.com/issue/KT-52604) に向けたさらなる改善が導入されています。

この 1.8.20 リリースから、Kotlin K2 コンパイラは以下を提供します。

* シリアライゼーション（serialization）プラグインのプレビューバージョン。
* [JS IR コンパイラ](js-ir-compiler.md) の Alpha サポート。
* 今後リリースされる [新しい言語バージョン、Kotlin 2.0](https://blog.jetbrains.com/kotlin/2023/02/k2-kotlin-2-0/) の導入。

新しいコンパイラとその利点の詳細については、以下の動画をご覧ください。

* [What Everyone Must Know About The NEW Kotlin K2 Compiler](https://www.youtube.com/watch?v=iTdJJq_LyoY)
* [The New Kotlin K2 Compiler: Expert Review](https://www.youtube.com/watch?v=db19VFLZqJM)

### Kotlin K2 コンパイラを有効にする方法 {id="how-to-enable-the-kotlin-k2-compiler"}

Kotlin K2 コンパイラを有効にしてテストするには、以下のコンパイラオプションを使用して新しい言語バージョンを指定します。

```bash
-language-version 2.0
```

`build.gradle(.kts)` ファイルで指定できます。

```kotlin
kotlin {
   sourceSets.all {
       languageSettings {
           languageVersion = "2.0"
       }
   }
}
```

以前の `-Xuse-k2` コンパイラオプションは非推奨（deprecated）になりました。

> 新しい K2 コンパイラの Alpha バージョンは JVM および JS IR プロジェクトでのみ動作します。
> Kotlin/Native やマルチプラットフォームプロジェクトはまだサポートされていません。
>
{style="warning"}

### 新しい K2 コンパイラへのフィードバック {id="leave-your-feedback-on-the-new-k2-compiler"}

皆さまからのフィードバックをお待ちしております。

* Kotlin Slack で K2 開発者に直接フィードバックを提供してください。[招待を受け取り](https://surveys.jetbrains.com/s3/kotlin-slack-sign-up?_gl=1*ju6cbn*_ga*MTA3MTk5NDkzMC4xNjQ2MDY3MDU4*_ga_9J976DJZ68*MTY1ODMzNzA3OS4xMDAuMS4xNjU4MzQwODEwLjYw)、[#k2-early-adopters](https://kotlinlang.slack.com/archives/C03PK0PE257) チャンネルに参加してください。
* 新しい K2 コンパイラで発生した問題は、[課題トラッカー](https://kotl.in/issue) に報告してください。
* [**Send usage statistics**（使用統計の送信）オプションを有効](https://www.jetbrains.com/help/idea/settings-usage-statistics.html) にして、JetBrains が K2 の使用に関する匿名データを収集できるようにご協力ください。

## 言語機能 {id="language"}

Kotlin の進化に伴い、1.8.20 では新しい言語機能のプレビューバージョンを導入しています。

* [Enum クラスの values 関数のモダンで高パフォーマンスな代替](#a-modern-and-performant-replacement-of-the-enum-class-values-function)
* [データクラスとの対称性のためのデータオブジェクト](#preview-of-data-objects-for-symmetry-with-data-classes)
* [インラインクラスにおける本体を持つセカンダリコンストラクタの制限緩和](#preview-of-lifting-restriction-on-secondary-constructors-with-bodies-in-inline-classes)

### Enum クラスの values 関数のモダンで高パフォーマンスな代替 {id="a-modern-and-performant-replacement-of-the-enum-class-values-function"}

> この機能は [実験的 (Experimental)](components-stability.md#stability-levels-explained) です。
> いつでも削除または変更される可能性があります。オプトインが必要です（詳細は後述）。評価目的でのみ使用してください。
> [YouTrack](https://kotl.in/issue) でのフィードバックをお待ちしております。
>
{style="warning"}

Enum クラスには、定義された enum 定数の配列を返す合成関数 `values()` があります。しかし、配列を使用することは Kotlin および Java において [隠れたパフォーマンスの問題](https://github.com/Kotlin/KEEP/blob/master/proposals/enum-entries.md#examples-of-performance-issues) につながる可能性があります。また、ほとんどの API はコレクションを使用するため、最終的な変換が必要になります。これらの問題を解決するため、`values()` 関数の代わりに使用すべき `entries` プロパティを Enum クラスに導入しました。`entries` プロパティが呼び出されると、定義された enum 定数の事前割り当てされた不変リストを返します。

> `values()` 関数は引き続きサポートされますが、代わりに `entries` プロパティを使用することを推奨します。
>
{style="tip"}

```kotlin
enum class Color(val colorName: String, val rgb: String) {
    RED("Red", "#FF0000"),
    ORANGE("Orange", "#FF7F00"),
    YELLOW("Yellow", "#FFFF00")
}

@OptIn(ExperimentalStdlibApi::class)
fun findByRgb(rgb: String): Color? = Color.entries.find { it.rgb == rgb }
```
{validate="false"}

#### entries プロパティを有効にする方法 {id="how-to-enable-the-entries-property"}

この機能を試すには、`@OptIn(ExperimentalStdlibApi)` でオプトインし、`-language-version 1.9` コンパイラオプションを有効にします。Gradle プロジェクトでは、`build.gradle(.kts)` ファイルに以下を追加することで設定できます。

<tabs group="build-script">
<tab title="Kotlin" group-key="kotlin">

```kotlin
tasks
    .withType<org.jetbrains.kotlin.gradle.tasks.KotlinCompilationTask<*>>()
    .configureEach {
        compilerOptions
            .languageVersion
            .set(
                org.jetbrains.kotlin.gradle.dsl.KotlinVersion.KOTLIN_1_9
            )
    }
```

</tab>
<tab title="Groovy" group-key="groovy">

```groovy
tasks
    .withType(org.jetbrains.kotlin.gradle.tasks.KotlinCompilationTask.class)
    .configureEach {
        compilerOptions.languageVersion =
            org.jetbrains.kotlin.gradle.dsl.KotlinVersion.KOTLIN_1_9
    }
```

</tab>
</tabs>

> IntelliJ IDEA 2023.1 以降では、この機能にオプトインしている場合、適切な IDE インスペクションが `values()` から `entries` への変換を通知し、クイックフィックスを提供します。
>
{style="tip"}

プロポーザルの詳細については、[KEEP ノート](https://github.com/Kotlin/KEEP/blob/master/proposals/enum-entries.md) を参照してください。

### データクラスとの対称性のためのデータオブジェクトのプレビュー {id="preview-of-data-objects-for-symmetry-with-data-classes"}

データオブジェクト（Data objects）を使用すると、シングルトンセマンティクスとクリーンな `toString()` 表現を持つオブジェクトを宣言できます。このスニペットでは、オブジェクト宣言に `data` キーワードを追加することで、`toString()` の出力の可読性がどのように向上するかを確認できます。

```kotlin
package org.example
object MyObject
data object MyDataObject

fun main() {
    println(MyObject) // org.example.MyObject@1f32e575
    println(MyDataObject) // MyDataObject
}
```

特に `sealed` 階層（`sealed class` や `sealed interface` の階層など）において、`data object` は `data class` 宣言と一緒に便利に使用できるため、非常に適しています。このスニペットでは、`EndOfFile` を通常の `object` ではなく `data object` として宣言することで、手動でオーバーライドしなくても適切な `toString` が得られます。これにより、付随するデータクラスの定義との対称性が維持されます。

```kotlin
sealed interface ReadResult
data class Number(val number: Int) : ReadResult
data class Text(val text: String) : ReadResult
data object EndOfFile : ReadResult

fun main() {
    println(Number(7)) // Number(number=7)
    println(EndOfFile) // EndOfFile
}
```

#### データオブジェクトのセマンティクス {id="semantics-of-data-objects"}

[Kotlin 1.7.20](whatsnew1720.md#improved-string-representations-for-singletons-and-sealed-class-hierarchies-with-data-objects) での最初のプレビュー版以降、データオブジェクトのセマンティクスは洗練されてきました。コンパイラは、データオブジェクトに対していくつかの便利な関数を自動的に生成するようになりました。

##### toString {id="tostring"}

データオブジェクトの `toString()` 関数は、オブジェクトの単純名を返します。

```kotlin
data object MyDataObject {
    val x: Int = 3
}

fun main() {
    println(MyDataObject) // MyDataObject
}
```

##### equals と hashCode {id="equals-and-hashcode"}

`data object` の `equals()` 関数は、その `data object` の型を持つすべてのオブジェクトが等しいと見なされることを保証します。ほとんどの場合、実行時にはデータオブジェクトのインスタンスは1つしか存在しません（結局のところ、`data object` はシングルトンを宣言するものです）。ただし、実行時に同じ型の別のオブジェクトが生成されるようなエッジケース（たとえば、`java.lang.reflect` を介したプラットフォームリフレクション、または内部でこの API を使用する JVM シリアライゼーションライブラリの使用による場合）でも、オブジェクトが等しいものとして扱われます。

`data object` の比較は必ず構造的（`==` 演算子を使用）に行い、参照比較（`===` 演算子）は行わないようにしてください。これにより、実行時にデータオブジェクトの複数のインスタンスが存在する場合の落とし穴を回避できます。以下のスニペットは、この特定のエッジケースを示しています。

```kotlin
import java.lang.reflect.Constructor

data object MySingleton

fun main() {
    val evilTwin = createInstanceViaReflection()

    println(MySingleton) // MySingleton
    println(evilTwin) // MySingleton

    // ライブラリが強制的に MySingleton の2つ目のインスタンスを作成した場合でも、その `equals` メソッドは true を返します:
    println(MySingleton == evilTwin) // true

    // data object を === で比較しないでください。
    println(MySingleton === evilTwin) // false
}

fun createInstanceViaReflection(): MySingleton {
    // Kotlin のリフレクションではデータオブジェクトのインスタンス化は許可されていません。
    // これは新しい MySingleton インスタンスを「強制的に」（すなわち Java プラットフォームリフレクションで）作成します。
    // 自分自身ではこのようなコードを書かないでください！
    return (MySingleton.javaClass.declaredConstructors[0].apply { isAccessible = true } as Constructor<MySingleton>).newInstance()
}
```

生成される `hashCode()` 関数の動作は `equals()` 関数の動作と一貫しており、`data object` のすべての実行時インスタンスが同じハッシュコードを持つようになります。

##### データオブジェクトには copy および componentN 関数が生成されない {id="no-copy-and-componentn-functions-for-data-objects"}

`data object` と `data class` の宣言は併用されることが多く、いくつかの類似点がありますが、`data object` に対して生成されない関数もあります。

`data object` 宣言はシングルトンオブジェクトとして使用されることを意図しているため、`copy()` 関数は生成されません。シングルトンパターンはクラスのインスタンス化を単一のインスタンスに制限するものであり、インスタンスのコピーの作成を許可することはその制限に違反するためです。

また、`data class` とは異なり、`data object` にはデータプロパティがありません。そのようなオブジェクトを分解（デストラクチャリング）することは意味をなさないため、`componentN()` 関数は生成されません。

この機能に関するフィードバックは、[YouTrack](https://youtrack.jetbrains.com/issue/KT-4107) までお寄せください。

#### データオブジェクトのプレビューを有効にする方法 {id="how-to-enable-the-data-objects-preview"}

この機能を試すには、`-language-version 1.9` コンパイラオプションを有効にします。Gradle プロジェクトでは、`build.gradle(.kts)` ファイルに以下を追加することで設定できます。

<tabs group="build-script">
<tab title="Kotlin" group-key="kotlin">

```kotlin
tasks
    .withType<org.jetbrains.kotlin.gradle.tasks.KotlinCompilationTask<*>>()
    .configureEach {
        compilerOptions
            .languageVersion
            .set(
                org.jetbrains.kotlin.gradle.dsl.KotlinVersion.KOTLIN_1_9
            )
    }
```

</tab>
<tab title="Groovy" group-key="groovy">

```groovy
tasks
    .withType(org.jetbrains.kotlin.gradle.tasks.KotlinCompilationTask.class)
    .configureEach {
        compilerOptions.languageVersion =
            org.jetbrains.kotlin.gradle.dsl.KotlinVersion.KOTLIN_1_9
    }
```

</tab>
</tabs>

### インラインクラスにおける本体を持つセカンダリコンストラクタの制限緩和のプレビュー {id="preview-of-lifting-restriction-on-secondary-constructors-with-bodies-in-inline-classes"}

> この機能は [実験的 (Experimental)](components-stability.md#stability-levels-explained) です。いつでも削除または変更される可能性があります。
> オプトインが必要です（詳細は後述）。評価目的でのみ使用してください。[YouTrack](https://kotl.in/issue) でのフィードバックをお待ちしております。
>
{style="warning"}

Kotlin 1.8.20 では、[インラインクラス (inline classes)](inline-classes.md) において本体（body）を持つセカンダリコンストラクタの使用制限が緩和されました。

以前のインラインクラスでは、明確な初期化セマンティクスを持たせるため、`init` ブロックやセカンダリコンストラクタのない公開プライマリコンストラクタのみが許可されていました。その結果、基礎となる値をカプセル化したり、何らかの制約された値を表すインラインクラスを作成したりすることができませんでした。

これらの問題は、Kotlin 1.4.30 で `init` ブロックの制限が緩和されたことで改善されました。今回、さらに一歩進めて、プレビューモードとして本体を持つセカンダリコンストラクタを許可します。

```kotlin
@JvmInline
value class Person(private val fullName: String) {
    // Kotlin 1.4.30 以降で許可:
    init { 
        check(fullName.isNotBlank()) {
            "Full name shouldn't be empty"
        }
    }

    // Kotlin 1.8.20 以降でプレビューとして利用可能:
    constructor(name: String, lastName: String) : this("$name $lastName") {
        check(lastName.isNotBlank()) {
            "Last name shouldn't be empty"
        }
    }
}
```

#### 本体を持つセカンダリコンストラクタを有効にする方法 {id="how-to-enable-secondary-constructors-with-bodies"}

この機能を試すには、`-language-version 1.9` コンパイラオプションを有効にします。Gradle プロジェクトでは、`build.gradle(.kts)` に以下を追加することで設定できます。

<tabs group="build-script">
<tab title="Kotlin" group-key="kotlin">

```kotlin
tasks
    .withType<org.jetbrains.kotlin.gradle.tasks.KotlinCompilationTask<*>>()
    .configureEach {
        compilerOptions
            .languageVersion
            .set(
                org.jetbrains.kotlin.gradle.dsl.KotlinVersion.KOTLIN_1_9
            )
    }
```

</tab>
<tab title="Groovy" group-key="groovy">

```groovy
tasks
    .withType(org.jetbrains.kotlin.gradle.tasks.KotlinCompilationTask.class)
    .configureEach {
        compilerOptions.languageVersion =
            org.jetbrains.kotlin.gradle.dsl.KotlinVersion.KOTLIN_1_9
    }
```

</tab>
</tabs>

ぜひこの機能を試して、Kotlin 1.9.0 でデフォルト化できるよう [YouTrack](https://kotl.in/issue) にすべてのレポートをお寄せください。

Kotlin のインラインクラスの開発の詳細については、[この KEEP](https://github.com/Kotlin/KEEP/blob/master/proposals/inline-classes.md) を参照してください。

## 新しい Kotlin/Wasm ターゲット {id="new-kotlin-wasm-target"}

本リリースでは、Kotlin/Wasm（Kotlin WebAssembly）が [実験的 (Experimental)](components-stability.md#stability-levels-explained) になりました。Kotlin チームは [WebAssembly](https://webassembly.org/) を有望な技術と見なしており、ユーザーがそれを活用して Kotlin のあらゆるメリットを享受できるより良い方法を見つけたいと考えています。

WebAssembly のバイナリフォーマットは、独自の仮想マシンを使用して動作するため、プラットフォームに依存しません。ほぼすべての現代のブラウザがすでに WebAssembly 1.0 をサポートしています。WebAssembly を実行する環境をセットアップするには、Kotlin/Wasm がターゲットとする実験的なガベージコレクションモードを有効にするだけです。詳細な手順はこちらをご覧ください: [Kotlin/Wasm を有効にする方法](#how-to-enable-kotlin-wasm)。

新しい Kotlin/Wasm ターゲットの以下の利点を強調しておきます。

* Kotlin/Wasm は LLVM を使用する必要がないため、`wasm32` Kotlin/Native ターゲットと比較してコンパイル速度が高速です。
* [Wasm ガベージコレクション](https://github.com/WebAssembly/gc) のおかげで、`wasm32` ターゲットと比較して JS との相互運用やブラウザとの統合が容易です。
* Wasm はコンパクトでパースしやすいバイトコードを持つため、Kotlin/JS や JavaScript と比較してアプリケーションの起動が高速になる可能性があります。
* Wasm は静的型付け言語であるため、Kotlin/JS や JavaScript と比較してアプリケーションの実行時パフォーマンスが向上します。

1.8.20 リリース以降、実験的なプロジェクトで Kotlin/Wasm を使用できます。
Kotlin 標準ライブラリ（`stdlib`）とテストライブラリ（`kotlin.test`）は、最初から Kotlin/Wasm 向けに提供されています。IDE のサポートは将来のリリースで追加される予定です。

[Kotlin/Wasm の詳細については、この YouTube 動画をご覧ください](https://www.youtube.com/watch?v=-pqz9sKXatw)。

### Kotlin/Wasm を有効にする方法 {id="how-to-enable-kotlin-wasm"}

Kotlin/Wasm を有効にしてテストするには、`build.gradle.kts` ファイルを更新します。

```kotlin
plugins {
    kotlin("multiplatform") version "1.8.20"
}

kotlin {
    wasm {
        binaries.executable()
        browser {
        }
    }
    sourceSets {
        val commonMain by getting
        val commonTest by getting {
            dependencies {
                implementation(kotlin("test"))
            }
        }
        val wasmMain by getting
        val wasmTest by getting
    }
}
```

> [Kotlin/Wasm サンプルの GitHub リポジトリ](https://github.com/Kotlin/kotlin-wasm-examples) をチェックしてください。
>
{style="tip"}

Kotlin/Wasm プロジェクトを実行するには、ターゲット環境の設定を更新する必要があります。

<tabs>
<tab title="Chrome">

* バージョン 109 の場合:

  `--js-flags=--experimental-wasm-gc` コマンドライン引数を指定してアプリケーションを実行します。

* バージョン 110 以降の場合:

    1. ブラウザで `chrome://flags/#enable-webassembly-garbage-collection` にアクセスします。
    2. **WebAssembly Garbage Collection** を有効（Enable）にします。
    3. ブラウザを再起動します。

</tab>
<tab title="Firefox">

バージョン 109 以降の場合:

1. ブラウザで `about:config` にアクセスします。
2. `javascript.options.wasm_function_references` と `javascript.options.wasm_gc` オプションを有効にします。
3. ブラウザを再起動します。

</tab>
<tab title="Edge">

バージョン 109 以降の場合:

`--js-flags=--experimental-wasm-gc` コマンドライン引数を指定してアプリケーションを実行します。

</tab>
</tabs>

### Kotlin/Wasm へのフィードバック {id="leave-your-feedback-on-kotlin-wasm"}

皆さまからのフィードバックをお待ちしております。

* Kotlin Slack で開発者に直接フィードバックを提供してください。[招待を受け取り](https://surveys.jetbrains.com/s3/kotlin-slack-sign-up?_gl=1*ju6cbn*_ga*MTA3MTk5NDkzMC4xNjQ2MDY3MDU4*_ga_9J976DJZ68*MTY1ODMzNzA3OS4xMDAuMS4xNjU4MzQwODEwLjYw)、[#webassembly](https://kotlinlang.slack.com/archives/CDFP59223) チャンネルに参加してください。
* Kotlin/Wasm で直面した問題は、[この YouTrack の課題](https://youtrack.jetbrains.com/issue/KT-56492) に報告してください。

## Kotlin/JVM {id="kotlin-jvm"}

Kotlin 1.8.20 では、[Java 合成プロパティ参照のプレビュー](#preview-of-java-synthetic-property-references) と、[kapt スタブ生成タスクにおける JVM IR バックエンドのデフォルトでのサポート](#support-for-the-jvm-ir-backend-in-kapt-stub-generating-task-by-default) が導入されました。

### Java 合成プロパティ参照のプレビュー {id="preview-of-java-synthetic-property-references"}

> この機能は [実験的 (Experimental)](components-stability.md#stability-levels-explained) です。
> いつでも削除または変更される可能性があります。評価目的でのみ使用してください。
> [YouTrack](https://kotl.in/issue) でのフィードバックをお待ちしております。
>
{style="warning"}

Kotlin 1.8.20 では、Java の合成プロパティ（synthetic properties）への参照を作成する機能が導入されました。たとえば、次のような Java コードがある場合です。

```java
public class Person {
    private String name;
    private int age;

    public Person(String name, int age) {
        this.name = name;
        this.age = age;
    }

    public String getName() {
        return name;
    }

    public int getAge() {
        return age;
    }
}
```

Kotlin では従来より、合成プロパティとして `person.age` のように記述できました。
今回から、`Person::age` や `person::age` への参照も作成できるようになりました。`name` についても同様に機能します。

```kotlin
val persons = listOf(Person("Jack", 11), Person("Sofie", 12), Person("Peter", 11))
persons
    // Java 合成プロパティへの参照を呼び出す:
    .sortedBy(Person::age)
    // Kotlin プロパティ構文を介して Java のゲッターを呼び出す:
    .forEach { person -> println(person.name) }
```
{validate="false"}

#### Java 合成プロパティ参照を有効にする方法 {id="how-to-enable-java-synthetic-property-references"}

この機能を試すには、`-language-version 1.9` コンパイラオプションを有効にします。
Gradle プロジェクトでは、`build.gradle(.kts)` に以下を追加することで設定できます。

<tabs group="build-script">
<tab title="Kotlin" group-key="kotlin">

```kotlin
tasks
    .withType<org.jetbrains.kotlin.gradle.tasks.KotlinCompilationTask<*>>()
    .configureEach {
        compilerOptions
            .languageVersion
            .set(
                org.jetbrains.kotlin.gradle.dsl.KotlinVersion.KOTLIN_1_9
            )
    }
```

</tab>
<tab title="Groovy" group-key="groovy">

```groovy
tasks
    .withType(org.jetbrains.kotlin.gradle.tasks.KotlinCompilationTask.class)
    .configureEach {
        compilerOptions.languageVersion =
            org.jetbrains.kotlin.gradle.dsl.KotlinVersion.KOTLIN_1_9
    }
```

</tab>
</tabs>

### kapt スタブ生成タスクにおける JVM IR バックエンドのデフォルトサポート {id="support-for-the-jvm-ir-backend-in-kapt-stub-generating-task-by-default"}

Kotlin 1.7.20 では、[kapt スタブ生成タスクにおける JVM IR バックエンドのサポート](whatsnew1720.md#support-for-the-jvm-ir-backend-in-kapt-stub-generating-task) が導入されました。本リリースより、このサポートがデフォルトで動作するようになりました。有効にするために `gradle.properties` で `kapt.use.jvm.ir=true` を指定する必要はもうありません。
この機能に関するフィードバックは、[YouTrack](https://youtrack.jetbrains.com/issue/KT-49682) までお寄せください。

## Kotlin/Native {id="kotlin-native"}

Kotlin 1.8.20 には、サポートされる Kotlin/Native ターゲットの変更、Objective-C との相互運用性、CocoaPods Gradle プラグインの改善などが含まれています。

* [Kotlin/Native ターゲットのアップデート](#update-for-kotlin-native-targets)
* [レガシーメモリマネージャの非推奨化](#deprecation-of-the-legacy-memory-manager)
* [@import ディレクティブを持つ Objective-C ヘッダーのサポート](#support-for-objective-c-headers-with-import-directives)
* [CocoaPods Gradle プラグインにおけるリンク専用モードのサポート](#support-for-the-link-only-mode-in-cocoapods-gradle-plugin)
* [UIKit で Objective-C エクステンションをクラスメンバーとしてインポート](#import-objective-c-extensions-as-class-members-in-uikit)
* [コンパイラ内でのコンパイラキャッシュ管理の再実装](#reimplementation-of-compiler-cache-management-in-the-compiler)
* [CocoaPods Gradle プラグインにおける `useLibraries()` の非推奨化](#deprecation-of-uselibraries-in-cocoapods-gradle-plugin)
  
### Kotlin/Native ターゲットのアップデート {id="update-for-kotlin-native-targets"}
  
Kotlin チームは、Kotlin/Native でサポートされるターゲットのリストを見直し、それらを層（ティア）に分割し、Kotlin 1.8.20 以降で一部を非推奨にすることを決定しました。サポート対象および非推奨のターゲットの全リストについては、[Kotlin/Native ターゲットサポート](native-target-support.md) セクションを参照してください。

以下のターゲットは Kotlin 1.8.20 で非推奨となり、1.9.20 で削除される予定です。

* `iosArm32`
* `watchosX86`
* `wasm32`
* `mingwX86`
* `linuxArm32Hfp`
* `linuxMips32`
* `linuxMipsel32`

残りのターゲットについては、Kotlin/Native コンパイラでのサポート状況やテスト状況に応じて、現在3つのサポートティアに分かれています。ターゲットは別のティアに移動することがあります。たとえば、`iosArm64` は [Kotlin Multiplatform](https://kotlinlang.org/docs/multiplatform/get-started.html) にとって重要であるため、将来的に完全なサポートを提供できるよう最善を尽くす予定です。

ライブラリの作者であれば、これらのターゲットティアを参考に、CI ツールでテストするターゲットとスキップするターゲットを判断できます。Kotlin チームも、[kotlinx.coroutines](coroutines-guide.md) などの公式 Kotlin ライブラリを開発する際に同様のアプローチを採用します。

これらの変更の理由についての詳細は、[ブログ記事](https://blog.jetbrains.com/kotlin/2023/02/update-regarding-kotlin-native-targets/) をご覧ください。

### レガシーメモリマネージャの非推奨化 {id="deprecation-of-the-legacy-memory-manager"}

1.8.20 より、レガシーメモリマネージャは非推奨となり、1.9.20 で削除される予定です。
[新しいメモリマネージャ](native-memory-manager.md) は 1.7.20 でデフォルトで有効化され、さらなる安定性の向上とパフォーマンスの改善が行われてきました。

まだレガシーメモリマネージャを使用している場合は、`gradle.properties` から `kotlin.native.binary.memoryModel=strict` オプションを削除し、[マイグレーションガイド](native-migration-guide.md) に従って必要な変更を行ってください。

新しいメモリマネージャは `wasm32` ターゲットをサポートしていません。このターゲットも [本リリース以降で非推奨](#update-for-kotlin-native-targets) となり、1.9.20 で削除される予定です。

### @import ディレクティブを持つ Objective-C ヘッダーのサポート {id="support-for-objective-c-headers-with-import-directives"}

> この機能は [実験的 (Experimental)](components-stability.md#stability-levels-explained) です。
> いつでも削除または変更される可能性があります。オプトインが必要です（詳細は後述）。評価目的でのみ使用してください。
> [YouTrack](https://kotl.in/issue) でのフィードバックをお待ちしております。
>
{style="warning"}

Kotlin/Native で `@import` ディレクティブを含む Objective-C ヘッダーをインポートできるようになりました。この機能は、自動生成された Objective-C ヘッダーを持つ Swift ライブラリや、Swift で書かれた CocoaPods 依存関係のクラスを利用する場合に役立ちます。

従来、cinterop ツールは `@import` ディレクティブを介して Objective-C モジュールに依存するヘッダーの解析に失敗していました。原因は `-fmodules` オプションのサポートが不足していたためです。

Kotlin 1.8.20 以降では、`@import` を含む Objective-C ヘッダーを使用できます。これを行うには、定義ファイル内の `compilerOpts` として `-fmodules` オプションをコンパイラに渡します。[CocoaPods 連携](https://kotlinlang.org/docs/multiplatform/multiplatform-cocoapods-overview.html) を使用している場合は、以下のように `pod()` 関数の設定ブロックで cinterop オプションを指定します。

```kotlin
kotlin {
    ios()

    cocoapods {
        summary = "CocoaPods test library"
        homepage = "https://github.com/JetBrains/kotlin"

        ios.deploymentTarget = "13.5"

        pod("PodName") {
            extraOpts = listOf("-compiler-option", "-fmodules")
        }
    }
}
```

これは [非常に待望されていた機能](https://youtrack.jetbrains.com/issue/KT-39120) であり、今後のリリースでデフォルト機能とできるように、[YouTrack](https://kotl.in/issue) でのフィードバックを歓迎します。

### CocoaPods Gradle プラグインにおけるリンク専用モードのサポート {id="support-for-the-link-only-mode-in-cocoapods-gradle-plugin"}

Kotlin 1.8.20 では、動的フレームワークを持つ Pod 依存関係を、cinterop バインディングを生成せずにリンクのみに使用できるようになりました。これは、cinterop バインディングがすでに生成されている場合に便利です。

ライブラリとアプリという2つのモジュールを持つプロジェクトを考えてみましょう。ライブラリは Pod に依存していますが、フレームワークは生成せず、`.klib` のみを生成します。アプリはそのライブラリに依存し、動的フレームワークを生成します。
この場合、このフレームワークをライブラリが依存している Pod とリンクする必要がありますが、ライブラリ側ですでに生成されているため、cinterop バインディングは不要です。

この機能を有効にするには、Pod への依存関係を追加する際に `linkOnly` オプションまたはビルダープロパティを使用します。

```kotlin
cocoapods {
    summary = "CocoaPods test library"
    homepage = "https://github.com/JetBrains/kotlin"

    pod("Alamofire", linkOnly = true) {
        version = "5.7.0"
    }
}
```

> 静的フレームワークでこのオプションを使用すると、静的フレームワークのリンクには Pod が使用されないため、Pod の依存関係が完全に削除されます。
>
{style="note"}

### UIKit で Objective-C エクステンションをクラスメンバーとしてインポート {id="import-objective-c-extensions-as-class-members-in-uikit"}

Xcode 14.1 以降、Objective-C クラスの一部のメソッドがカテゴリメンバーに移動されました。これにより、異なる Kotlin API が生成されるようになり、これらのメソッドがメソッドではなく Kotlin の拡張関数としてインポートされていました。

そのため、UIKit を使用してメソッドをオーバーライドする際に問題が発生していた可能性があります。たとえば、Kotlin で `UIView` をサブクラス化する際に `drawRect()` や `layoutSubviews()` メソッドをオーバーライドできなくなっていました。

1.8.20 以降、`NSView` および `UIView` クラスと同じヘッダーで宣言されているカテゴリメンバーは、これらのクラスのメンバーとしてインポートされます。これにより、`NSView` や `UIView` をサブクラス化するメソッドを、他のメソッドと同様に簡単にオーバーライドできるようになります。

問題がなければ、将来的にすべての Objective-C クラスに対してこの動作をデフォルトで有効にする予定です。

### コンパイラ内でのコンパイラキャッシュ管理の再実装 {id="reimplementation-of-compiler-cache-management-in-the-compiler"}

コンパイラキャッシュの進化を加速させるため、コンパイラキャッシュの管理を Kotlin Gradle プラグインから Kotlin/Native コンパイラへと移動しました。これにより、コンパイル時間やコンパイラキャッシュの柔軟性に関するものを含め、いくつかの重要な改善への取り組みが可能になりました。

何らかの問題が発生し、以前の動作に戻す必要がある場合は、`kotlin.native.cacheOrchestration=gradle` という Gradle プロパティを使用してください。

これに関するフィードバックは [YouTrack](https://kotl.in/issue) までお寄せください。

### CocoaPods Gradle プラグインにおける useLibraries() の非推奨化 {id="deprecation-of-uselibraries-in-cocoapods-gradle-plugin"}

Kotlin 1.8.20 では、静的ライブラリ用の [CocoaPods 連携](https://kotlinlang.org/docs/multiplatform/multiplatform-cocoapods-overview.html) で使用されていた `useLibraries()` 関数の非推奨化サイクルを開始します。

`useLibraries()` 関数は、静的ライブラリを含む Pod への依存を可能にするために導入されました。時が経つにつれ、このケースは非常に稀になりました。ほとんどの Pod はソースコードによって配布され、バイナリ配布には Objective-C フレームワークや XCFramework が一般的です。

この関数はあまり使われておらず、Kotlin CocoaPods Gradle プラグインの開発を複雑にする問題を引き起こしていたため、非推奨とすることを決定しました。

フレームワークと XCFramework の詳細については、[ネイティブバイナリのビルド](https://kotlinlang.org/docs/multiplatform/multiplatform-build-native-binaries.html) を参照してください。

## Kotlin Multiplatform {id="kotlin-multiplatform"}

Kotlin 1.8.20 では、開発者体験を向上させるために Kotlin Multiplatform に以下のアップデートが行われました。

* [ソースセット階層をセットアップするための新しいアプローチ](#new-approach-to-source-set-hierarchy)
* [Kotlin Multiplatform における Gradle 複合ビルドサポートのプレビュー](#preview-of-gradle-composite-builds-support-in-kotlin-multiplatform)
* [Xcode における Gradle エラー出力の改善](#improved-output-for-gradle-errors-in-xcode)

### ソースセット階層への新しいアプローチ {id="new-approach-to-source-set-hierarchy"}

> ソースセット階層への新しいアプローチは [実験的 (Experimental)](components-stability.md#stability-levels-explained) です。
> 今後の Kotlin リリースで予告なしに変更される可能性があります。オプトインが必要です（詳細は後述）。
> [YouTrack](https://kotl.in/issue) でのフィードバックをお待ちしております。
>
{style="warning"}

Kotlin 1.8.20 では、マルチプラットフォームプロジェクトでソースセット階層をセットアップする新しい方法である、デフォルトターゲット階層（default target hierarchy）が提供されます。新しいアプローチは、[設計上の欠点](#why-replace-shortcuts) があった `ios` のようなターゲットショートカットを置き換えることを目的としています。

デフォルトターゲット階層の背後にある考え方はシンプルです。プロジェクトがコンパイルするすべてのターゲットを明示的に宣言すると、Kotlin Gradle プラグインが指定されたターゲットに基づいて共有ソースセットを自動的に作成します。

#### プロジェクトのセットアップ {id="set-up-your-project"}

シンプルなマルチプラットフォームモバイルアプリの例を考えてみましょう。

```kotlin
@OptIn(ExperimentalKotlinGradlePluginApi::class)
kotlin {
    // デフォルトターゲット階層を有効にする:
    targetHierarchy.default()

    android()
    iosArm64()
    iosSimulatorArm64()
}
```

デフォルトターゲット階層は、可能性のあるすべてのターゲットとその共有ソースセットのテンプレートと考えることができます。コードで最終ターゲットである `android`、`iosArm64`、`iosSimulatorArm64` を宣言すると、Kotlin Gradle プラグインがテンプレートから適切な共有ソースセットを見つけて作成します。結果として得られる階層は次のようになります。

![デフォルトターゲット階層の使用例](default-hierarchy-example.svg){thumbnail="true" width="350" thumbnail-same-file="true"}

緑色のソースセットは実際に作成されてプロジェクト内に存在しますが、デフォルトテンプレートからの灰色のソースセットは無視されます。ご覧のとおり、プロジェクトに watchOS ターゲットが存在しないため、Kotlin Gradle プラグインはたとえば `watchos` ソースセットを作成していません。

もし `watchosArm64` のような watchOS ターゲットを追加すると、`watchos` ソースセットが作成され、`apple`、`native`、`common` ソースセットのコードも `watchosArm64` 向けにコンパイルされるようになります。

デフォルトターゲット階層の完全なスキームは、[ドキュメント](https://kotlinlang.org/docs/multiplatform/multiplatform-hierarchy.html#default-hierarchy-template) に記載されています。

> この例では、`apple` および `native` ソースセットは `iosArm64` と `iosSimulatorArm64` ターゲットに対してのみコンパイルされます。
> したがって、その名前にかかわらず、それらのソースセットは完全な iOS API にアクセスできます。
> これは `native` のようなソースセットにとって直感に反するかもしれません（すべてのネイティブターゲットで利用可能な API のみにアクセスできると期待されるかもしれないため）。この動作は将来変更される可能性があります。
>
{style="note"}

#### ショートカットを置き換える理由 {initial-collapse-state="collapsed" collapsible="true" id="why-replace-shortcuts"}

ソースセット階層の作成は冗長になりがちで、エラーが発生しやすく、初心者にとって扱いづらいものでした。以前の解決策は、階層の一部を作成してくれる `ios` のようなショートカットを導入することでした。しかし、ショートカットを運用するうちに、大きな設計上の欠点があることがわかりました。それは「変更が難しい」ということです。

たとえば、`ios` ショートカットを取り上げてみましょう。これは `iosArm64` と `iosX64` ターゲットのみを作成するため、`iosSimulatorArm64` ターゲットも必要とする M1 ベースのホストで作業する場合に混乱を招き、問題につながる可能性がありました。しかし、`iosSimulatorArm64` ターゲットを追加することは、ユーザーのプロジェクトにとって非常に破壊的な変更になる可能性があります。

* `iosMain` ソースセットで使用されているすべての依存関係が `iosSimulatorArm64` ターゲットをサポートしている必要があります。そうでなければ、依存関係の解決に失敗します。
* 新しいターゲットを追加すると、`iosMain` で使用されていた一部のネイティブ API が利用できなくなる可能性があります（`iosSimulatorArm64` のケースでは可能性は低いです）。
* Intel ベースの MacBook でちょっとした個人プロジェクトを書いている場合など、状況によってはこの変更がまったく必要ないこともあります。

ショートカットでは階層設定の問題を解決できないことが明らかになったため、ある時点から新しいショートカットの追加を停止しました。

デフォルトターゲット階層は一見ショートカットと似ているように見えるかもしれませんが、決定的な違いがあります。それは、**ユーザーがターゲットのセットを明示的に指定しなければならない** という点です。このセットによって、プロジェクトがどのようにコンパイルされ、公開され、依存関係の解決に関与するかが定義されます。このセットが固定されているため、Kotlin Gradle プラグインからのデフォルト構成への変更が生態系に与える混乱は大幅に少なくなり、ツールによる移行支援もはるかに容易になります。

#### デフォルト階層を有効にする方法 {id="how-to-enable-the-default-hierarchy"}

この新機能は [実験的 (Experimental)](components-stability.md#stability-levels-explained) です。Kotlin Gradle ビルドスクリプトでは、`@OptIn(ExperimentalKotlinGradlePluginApi::class)` でオプトインする必要があります。

詳細については、[階層的なプロジェクト構造](https://kotlinlang.org/docs/multiplatform/multiplatform-hierarchy.html#default-hierarchy-template) を参照してください。

#### フィードバックの送信 {id="leave-feedback"}

これはマルチプラットフォームプロジェクトに対する大きな変更です。さらに良いものにするため、皆さまからの [フィードバック](https://kotl.in/issue) をお待ちしております。

### Kotlin Multiplatform における Gradle 複合ビルドサポートのプレビュー {id="preview-of-gradle-composite-builds-support-in-kotlin-multiplatform"}

> この機能は Kotlin Gradle プラグイン 1.8.20 から Gradle ビルドでサポートされています。IDE サポートについては、IntelliJ IDEA 2023.1 Beta 2 (231.8109.2) 以降と、任意の Kotlin IDE プラグインを含む Kotlin Gradle プラグイン 1.8.20 を使用してください。
>
{style="note"}

1.8.20 より、Kotlin Multiplatform は [Gradle 複合ビルド (composite builds)](https://docs.gradle.org/current/userguide/composite_builds.html) をサポートします。複合ビルドを使用すると、別個のプロジェクトのビルドや同じプロジェクトのパーツを単一のビルドに含めることができます。

技術的な課題により、Kotlin Multiplatform での Gradle 複合ビルドの使用は部分的にしかサポートされていませんでした。Kotlin 1.8.20 には、より多様なプロジェクトで機能する、改善されたサポートのプレビューが含まれています。
これを試すには、`gradle.properties` に以下のオプションを追加してください。

```none
kotlin.mpp.import.enableKgpDependencyResolution=true
```

このオプションにより、新しいインポートモードのプレビューが有効になります。複合ビルドのサポートに加えて、インポートをより安定させるための主要なバグ修正と改善が含まれているため、マルチプラットフォームプロジェクトでのインポート体験がよりスムーズになります。

#### 既知の問題 {id="known-issues"}

これはまだプレビューバージョンであり、さらなる安定化が必要です。インポートの過程でいくつかの問題が発生する可能性があります。Kotlin 1.8.20 の最終リリースまでに修正を予定している既知の問題は以下のとおりです。

* IntelliJ IDEA 2023.1 EAP 用の Kotlin 1.8.20 プラグインはまだ利用できません。それにもかかわらず、Kotlin Gradle プラグインのバージョンを 1.8.20 に設定し、この IDE で複合ビルドを試すことは可能です。
* プロジェクトに `rootProject.name` が指定されたビルドが含まれている場合、複合ビルドが Kotlin メタデータの解決に失敗することがあります。回避策と詳細については、この [YouTrack の課題](https://youtrack.jetbrains.com/issue/KT-56536) を参照してください。

ぜひ試してみて、Kotlin 1.9.0 でデフォルト化できるよう [YouTrack](https://kotl.in/issue) にすべてのレポートをお寄せください。

### Xcode における Gradle エラー出力の改善 {id="improved-output-for-gradle-errors-in-xcode"}

Xcode でマルチプラットフォームプロジェクトをビルドする際に問題が発生した場合、「Command PhaseScriptExecution failed with a nonzero exit code」というエラーに遭遇したことがあるかもしれません。
このメッセージは Gradle の呼び出しが失敗したことを示していますが、問題を特定しようとする際にはあまり役立ちません。

Kotlin 1.8.20 以降、Xcode は Kotlin/Native コンパイラからの出力をパースできるようになりました。さらに、Gradle ビルドが失敗した場合は、Xcode に根本原因となった例外からの追加のエラーメッセージが表示されます。ほとんどの場合、これにより根本的な問題を特定しやすくなります。

![Xcode における Gradle エラー出力の改善](xcode-gradle-output.png){width=700}

この新しい動作は、マルチプラットフォームプロジェクトの iOS フレームワークを Xcode 内の iOS アプリケーションに接続する `embedAndSignAppleFrameworkForXcode` など、Xcode 統合用の標準 Gradle タスクでデフォルトで有効になっています。また、`kotlin.native.useXcodeMessageStyle` Gradle プロパティを使用して有効（または無効）にすることもできます。

## Kotlin/JavaScript {id="kotlin-javascript"}

Kotlin 1.8.20 では、TypeScript 定義の生成方法が変更されました。また、デバッグ体験を向上させるための変更も含まれています。

* [Gradle プラグインからの Dukat 連携の削除](#removal-of-dukat-integration-from-gradle-plugin)
* [ソースマップ内の Kotlin 変数名および関数名](#kotlin-variable-and-function-names-in-source-maps)
* [TypeScript 定義ファイル生成のオプトイン化](#opt-in-for-generation-of-typescript-definition-files)

### Gradle プラグインからの Dukat 連携の削除 {id="removal-of-dukat-integration-from-gradle-plugin"}

Kotlin 1.8.20 では、Kotlin/JavaScript Gradle プラグインから [実験的 (Experimental)](components-stability.md#stability-levels-explained) な Dukat 連携を削除しました。Dukat 連携は、TypeScript 宣言ファイル（`.d.ts`）を Kotlin の外部宣言（external declarations）へ自動変換することをサポートしていました。

代わりに [Dukat ツール](https://github.com/Kotlin/dukat) を使用することで、引き続き TypeScript 宣言ファイル（`.d.ts`）を Kotlin の外部宣言に変換できます。

> Dukat ツールは [実験的 (Experimental)](components-stability.md#stability-levels-explained) です。
> いつでも削除または変更される可能性があります。
>
{style="warning"}

### ソースマップ内の Kotlin 変数名および関数名 {id="kotlin-variable-and-function-names-in-source-maps"}

デバッグを支援するため、Kotlin コードで宣言した変数や関数の名前をソースマップに追加する機能が導入されました。1.8.20 より前はこれらがソースマップに含まれていなかったため、デバッガでは常に生成された JavaScript の変数名と関数名が表示されていました。

Gradle ファイル `build.gradle.kts` の `sourceMapNamesPolicy`、またはコンパイラオプション `-source-map-names-policy` を使用して、追加する内容を設定できます。以下の表に設定可能な値を示します。

| 設定                     | 説明                                                           | 出力例                            |
|-------------------------|----------------------------------------------------------------|-----------------------------------|
| `simple-names`          | 変数名と単純関数名が追加されます。（デフォルト）               | `main`                            |
| `fully-qualified-names` | 変数名と完全修飾関数名が追加されます。                         | `com.example.kjs.playground.main` |
| `no`                    | 変数名や関数名は追加されません。                               | N/A                               |

`build.gradle.kts` ファイルでの設定例を以下に示します。

```kotlin
tasks.withType<org.jetbrains.kotlin.gradle.tasks.Kotlin2JsCompile>().configureEach {
    compilercompileOptions.sourceMapNamesPolicy.set(org.jetbrains.kotlin.gradle.dsl.JsSourceMapNamesPolicy.SOURCE_MAP_NAMES_POLICY_FQ_NAMES) // または SOURCE_MAP_NAMES_POLICY_NO、SOURCE_MAP_NAMES_POLICY_SIMPLE_NAMES
}
```
{validate="false"}

Chromium ベースのブラウザで提供されているようなデバッグツールは、ソースマップから元の Kotlin の名前を取得し、スタックトレースの可読性を向上させることができます。快適なデバッグをお楽しみください！

> ソースマップへの変数名および関数名の追加は [実験的 (Experimental)](components-stability.md#stability-levels-explained) です。
> いつでも削除または変更される可能性があります。
>
{style="warning"}

### TypeScript 定義ファイル生成のオプトイン化 {id="opt-in-for-generation-of-typescript-definition-files"}

以前は、実行可能ファイルを生成するプロジェクト（`binaries.executable()`）がある場合、Kotlin/JS IR コンパイラは `@JsExport` とマークされたすべてのトップレベル宣言を収集し、自動的に `.d.ts` ファイル内に TypeScript 定義を生成していました。

これはすべてのプロジェクトにとって有用なわけではないため、Kotlin 1.8.20 で動作を変更しました。TypeScript 定義を生成したい場合は、Gradle ビルドファイルで明示的に設定する必要があります。`build.gradle.kts` ファイルの [`js` セクション](js-project-setup.md#execution-environments) に `generateTypeScriptDefinitions()` を追加してください。例:

```kotlin
kotlin {
    js {
        binaries.executable()
        browser {
        }
        generateTypeScriptDefinitions()
    }
}
```
{validate="false"}

> TypeScript 定義（`d.ts`）の生成は [実験的 (Experimental)](components-stability.md#stability-levels-explained) です。いつでも削除または変更される可能性があります。
>
{style="warning"}

## Gradle {id="gradle"}

Kotlin 1.8.20 は、[Multiplatform プラグインの一部の特殊ケース](https://youtrack.jetbrains.com/issue/KT-55751) を除き、Gradle 6.8 から 7.6 までと完全に互換性があります。
最新の Gradle リリースまでのバージョンも使用できますが、その場合は非推奨の警告が表示されたり、一部の新しい Gradle 機能が動作しなかったりする可能性があることに留意してください。

本バージョンでは以下の変更が行われています。

* [Gradle プラグインのバージョンアライメントの刷新](#new-gradle-plugins-versions-alignment)
* [Gradle における JVM インクリメンタルコンパイルのデフォルト有効化](#new-jvm-incremental-compilation-by-default-in-gradle)
* [コンパイルタスク出力の精密なバックアップ](#precise-backup-of-compilation-tasks-outputs)
* [すべての Gradle バージョンにおける Kotlin/JVM タスクの遅延作成](#lazy-kotlin-jvm-tasks-creation-for-all-gradle-versions)
* [コンパイルタスクの destinationDirectory の非デフォルトロケーション対応](#non-default-location-of-compile-tasks-destinationdirectory)
* [HTTP 統計サービスへのコンパイラ引数報告をオプトアウトする機能](#ability-to-opt-out-from-reporting-compiler-arguments-to-an-http-statistics-service)

### Gradle プラグインのバージョンアライメントの刷新 {id="new-gradle-plugins-versions-alignment"}

Gradle は、連携して動作する必要がある依存関係の [バージョンが常に一致（アライン）する](https://docs.gradle.org/current/userguide/dependency_version_alignment.html#aligning_versions_natively_with_gradle) ことを保証する方法を提供しています。
Kotlin 1.8.20 もこのアプローチを採用しました。デフォルトで動作するため、有効にするための設定の変更や更新は必要ありません。また、[Kotlin Gradle プラグインの間接的な依存関係を解決するための回避策](whatsnew18.md#resolution-of-kotlin-gradle-plugins-transitive-dependencies) に頼る必要もなくなりました。

この機能に関するフィードバックは、[YouTrack](https://youtrack.jetbrains.com/issue/KT-54691) までお寄せください。

### Gradle における JVM インクリメンタルコンパイルのデフォルト有効化 {id="new-jvm-incremental-compilation-by-default-in-gradle"}

[Kotlin 1.7.0 から利用可能だった](whatsnew17.md#a-new-approach-to-incremental-compilation) インクリメンタルコンパイルへの新しいアプローチが、デフォルトで動作するようになりました。有効にするために `gradle.properties` で `kotlin.incremental.useClasspathSnapshot=true` を指定する必要はもうありません。

これに関するフィードバックをお待ちしております。YouTrack で [問題を報告](https://kotl.in/issue) できます。

### コンパイルタスク出力の精密なバックアップ {id="precise-backup-of-compilation-tasks-outputs"}

> コンパイルタスク出力の精密なバックアップは [実験的 (Experimental)](components-stability.md#stability-levels-explained) です。
> 使用するには、`gradle.properties` に `kotlin.compiler.preciseCompilationResultsBackup=true` を追加してください。
> フィードバックは [YouTrack](https://kotl.in/issue/experimental-ic-optimizations) までお寄せください。
>
{style="warning"}

Kotlin 1.8.20 以降、[インクリメンタルコンパイル](gradle-compilation-and-caches.md#incremental-compilation) において Kotlin が再コンパイルするクラスのみをバックアップする「精密バックアップ（precise backup）」を有効にできます。
完全バックアップと精密バックアップのどちらも、コンパイルエラーの後に再度インクリメンタルビルドを実行するのに役立ちます。また、精密バックアップは完全バックアップと比較してビルド時間を節約できます。完全バックアップは、大規模なプロジェクトや多くのタスクがバックアップを作成している場合、特にプロジェクトが低速な HDD 上にある場合に、**目に見える** ほどのビルド時間を消費することがあります。

この最適化は実験的です。`gradle.properties` ファイルに `kotlin.compiler.preciseCompilationResultsBackup` Gradle プロパティを追加することで有効にできます。

```none
kotlin.compiler.preciseCompilationResultsBackup=true
```

#### JetBrains における精密バックアップの使用例 {initial-collapse-state="collapsed" collapsible="true" id="example-of-precise-backup-usage-in-jetbrains"}

以下のグラフは、完全バックアップと比較した精密バックアップの使用例を示しています。

![完全バックアップと精密バックアップの比較](comparison-of-full-and-precise-backups.png){width=700}

1番目と2番目のグラフは、Kotlin プロジェクトにおいて精密バックアップが Kotlin Gradle プラグインのビルドにどのように影響するかを示しています。

1. 多くのモジュールが依存しているモジュールに対して、小さな [ABI](https://ja.wikipedia.org/wiki/Application_Binary_Interface) 変更（新しいパブリックメソッドの追加）を行った後。
2. 他のモジュールが依存していないモジュールに対して、小さな非 ABI 変更（プライベート関数の追加）を行った後。

3番目のグラフは、[Space](https://www.jetbrains.com/space/) プロジェクトにおいて、多くのモジュールが依存している Kotlin/JS モジュールに対して小さな非 ABI 変更（プライベート関数の追加）を行った後の、Web フロントエンドのビルドへの精密バックアップの影響を示しています。

これらの測定は Apple M1 Max CPU を搭載したコンピュータで実行されました。異なるコンピュータでは多少異なる結果が得られます。パフォーマンスに影響を与える要因には、以下が含まれますがこれらに限定されません。

* [Kotlin デーモン](gradle-compilation-and-caches.md#the-kotlin-daemon-and-how-to-use-it-with-gradle) および [Gradle デーモン](https://docs.gradle.org/current/userguide/gradle_daemon.html) がどれだけウォームアップされているか。
* ディスクの速度。
* CPU モデルとその使用率。
* 変更によって影響を受けるモジュールと、それらのモジュールの大きさ。
* 変更が ABI か非 ABI か。

#### ビルドレポートによる最適化の評価 {initial-collapse-state="collapsed" collapsible="true" id="evaluating-optimizations-with-build-reports"}

自分のコンピュータ上で、自分のプロジェクトやシナリオに対する最適化の影響を見積もるには、[Kotlin ビルドレポート](gradle-compilation-and-caches.md#build-reports) を使用できます。
`gradle.properties` ファイルに以下のプロパティを追加して、テキストファイル形式のレポートを有効にします。

```none
kotlin.build.report.output=file
```

精密バックアップを有効にする前のレポートの関連部分の例を以下に示します。

```none
Task ':kotlin-gradle-plugin:compileCommonKotlin' finished in 0.59 s
<...>
Time metrics:
 Total Gradle task time: 0.59 s
 Task action before worker execution: 0.24 s
  Backup output: 0.22 s // この数値に注目してください
<...>
```

そして、精密バックアップを有効にした後のレポートの関連部分の例は以下のとおりです。

```none
Task ':kotlin-gradle-plugin:compileCommonKotlin' finished in 0.46 s
<...>
Time metrics:
 Total Gradle task time: 0.46 s
 Task action before worker execution: 0.07 s
  Backup output: 0.05 s // 時間が短縮されました
 Run compilation in Gradle worker: 0.32 s
  Clear jar cache: 0.00 s
  Precise backup output: 0.00 s // 精密バックアップ関連
  Cleaning up the backup stash: 0.00 s // 精密バックアップ関連
<...>
```

### すべての Gradle バージョンにおける Kotlin/JVM タスクの遅延作成 {id="lazy-kotlin-jvm-tasks-creation-for-all-gradle-versions"}

Gradle 7.3 以上で `org.jetbrains.kotlin.gradle.jvm` プラグインを使用しているプロジェクトにおいて、Kotlin Gradle プラグインは `compileKotlin` タスクを即時（eagerly）に作成および構成しなくなりました。下位の Gradle バージョンでは、単にすべてのタスクを登録するだけで、ドライラン時にそれらを構成しません。Gradle 7.3 以上を使用する場合でも、同様の動作が行われるようになりました。

### コンパイルタスクの destinationDirectory の非デフォルトロケーション対応 {id="non-default-location-of-compile-tasks-destinationdirectory"}

以下のいずれかを行っている場合は、ビルドスクリプトにいくつかのコードを追加して更新してください。

* Kotlin/JVM の `KotlinJvmCompile`/`KotlinCompile` タスクの `destinationDirectory` の場所をオーバーライドしている。
* 非推奨の Kotlin/JS/Non-IR [バリアント](gradle-plugin-variants.md) を使用し、`Kotlin2JsCompile` タスクの `destinationDirectory` をオーバーライドしている。

JAR ファイル内で `sourceSets.main.kotlin.classesDirectories` を `sourceSets.main.outputs` に明示的に追加する必要があります。

```groovy
tasks.jar(type: Jar) {
    from sourceSets.main.outputs
    from sourceSets.main.kotlin.classesDirectories
}
```

### HTTP 統計サービスへのコンパイラ引数報告をオプトアウトする機能 {id="ability-to-opt-out-from-reporting-compiler-arguments-to-an-http-statistics-service"}

Kotlin Gradle プラグインが HTTP [ビルドレポート](gradle-compilation-and-caches.md#build-reports) にコンパイラ引数を含めるかどうかを制御できるようになりました。
プロジェクトに多数のモジュールが含まれている場合、レポート内のコンパイラ引数は非常に肥大化し、それほど役に立たないことがあるため、プラグインがこれらの引数を報告する必要がない場合があります。これを無効にしてメモリを節約できるようになりました。
`gradle.properties` または `local.properties` で、`kotlin.build.report.include_compiler_arguments=(true|false)` プロパティを使用してください。

この機能に関するフィードバックは [YouTrack](https://youtrack.jetbrains.com/issue/KT-55323/) までお寄せください。

## 標準ライブラリ {id="standard-library"}

Kotlin 1.8.20 ではさまざまな新機能が追加されており、その中には Kotlin/Native 開発に特に役立つものも含まれています。

* [AutoCloseable インターフェースのサポート](#support-for-the-autocloseable-interface)
* [Base64 エンコーディングおよびデコーディングのサポート](#support-for-base64-encoding)
* [Kotlin/Native での @Volatile のサポート](#support-for-volatile-in-kotlin-native)
* [Kotlin/Native で正規表現使用時のスタックオーバーフローに関するバグ修正](#bug-fix-for-stack-overflow-when-using-regex-in-kotlin-native)

### AutoCloseable インターフェースのサポート {id="support-for-the-autocloseable-interface"}

> 新しい `AutoCloseable` インターフェースは [実験的 (Experimental)](components-stability.md#stability-levels-explained) です。使用するには `@OptIn(ExperimentalStdlibApi::class)` またはコンパイラ引数 `-opt-in=kotlin.ExperimentalStdlibApi` によるオプトインが必要です。
>
{style="warning"}

共通の標準ライブラリに `AutoCloseable` インターフェースが追加され、すべてのライブラリでリソースをクローズするための共通インターフェースを1つ使用できるようになりました。Kotlin/JVM では、`AutoCloseable` インターフェースは [`java.lang.AutoCloseable`](https://docs.oracle.com/javase/8/docs/api/java/lang/AutoCloseable.html) のエイリアスです。

さらに、例外がスローされたかどうかに関係なく、選択したリソースに対して指定されたブロック関数を実行し、適切にクローズする拡張関数 `use()` が含まれるようになりました。

共通標準ライブラリには、`AutoCloseable` インターフェースを実装するパブリッククラスはありません。以下の例では、`XMLWriter` インターフェースを定義し、それを実装するリソースが存在すると仮定しています。たとえば、このリソースはファイルを開き、XML コンテンツを書き込み、クローズするクラスなどが考えられます。

```kotlin
interface XMLWriter : AutoCloseable {
    fun document(encoding: String, version: String, content: XMLWriter.() -> Unit)
    fun element(name: String, content: XMLWriter.() -> Unit)
    fun attribute(name: String, value: String)
    fun text(value: String)
}

fun writeBooksTo(writer: XMLWriter) {
    writer.use { xml ->
        xml.document(encoding = "UTF-8", version = "1.0") {
            element("bookstore") {
                element("book") {
                    attribute("category", "fiction")
                    element("title") { text("Harry Potter and the Prisoner of Azkaban") }
                    element("author") { text("J. K. Rowling") }
                    element("year") { text("1999") }
                    element("price") { text("29.99") }
                }
                element("book") {
                    attribute("category", "programming")
                    element("title") { text("Kotlin in Action") }
                    element("author") { text("Dmitry Jemerov") }
                    element("author") { text("Svetlana Isakova") }
                    element("year") { text("2017") }
                    element("price") { text("25.19") }
                }
            }
        }
    }
}
```
{validate="false"}

### Base64 エンコーディングのサポート {id="support-for-base64-encoding"}

> 新しいエンコードおよびデコード機能は [実験的 (Experimental)](components-stability.md#stability-levels-explained) です。使用するには `@OptIn(ExperimentalEncodingApi::class)` またはコンパイラ引数 `-opt-in=kotlin.io.encoding.ExperimentalEncodingApi` によるオプトインが必要です。
>
{style="warning"}

Base64 のエンコーディングおよびデコーディングのサポートが追加されました。それぞれ異なるエンコーディングスキームを使用し、異なる動作を示す3つのクラスインスタンスを提供しています。標準の [Base64 エンコーディングスキーム](https://www.rfc-editor.org/rfc/rfc4648#section-4) には `Base64.Default` インスタンスを使用してください。

["URL and Filename safe"](https://www.rfc-editor.org/rfc/rfc4648#section-5) エンコーディングスキームには `Base64.UrlSafe` インスタンスを使用してください。

[MIME](https://www.rfc-editor.org/rfc/rfc2045#section-6.8) エンコーディングスキームには `Base64.Mime` インスタンスを使用してください。`Base64.Mime` インスタンスを使用すると、すべてのエンコード関数が76文字ごとに改行セパレータを挿入します。デコードの場合、不正な文字はスキップされ、例外はスローされません。

> `Base64.Default` インスタンスは `Base64` クラスのコンパニオンオブジェクトです。そのため、`Base64.Default.encode()` や `Base64.Default.decode()` の代わりに `Base64.encode()` および `Base64.decode()` 経由でその関数を呼び出すことができます。
>
{style="tip"}

```kotlin
val foBytes = "fo".map { it.code.toByte() }.toByteArray()
Base64.Default.encode(foBytes) // "Zm8="
// または以下のように記述可能:
// Base64.encode(foBytes)

val foobarBytes = "foobar".map { it.code.toByte() }.toByteArray()
Base64.UrlSafe.encode(foobarBytes) // "Zm9vYmFy"

Base64.Default.decode("Zm8=") // foBytes
// または以下のように記述可能:
// Base64.decode("Zm8=")

Base64.UrlSafe.decode("Zm9vYmFy") // foobarBytes
```
{validate="false"}

既存のバッファへのバイトのエンコード/デコードを行う追加の関数や、提供された `Appendable` 型オブジェクトにエンコード結果を追加する関数も利用できます。

Kotlin/JVM では、入力ストリームおよび出力ストリームを使用して Base64 エンコーディングおよびデコーディングを実行できるようにする拡張関数 `encodingWith()` および `decodingWith()` も追加されました。

### Kotlin/Native での @Volatile のサポート {id="support-for-volatile-in-kotlin-native"}

> Kotlin/Native における `@Volatile` は [実験的 (Experimental)](components-stability.md#stability-levels-explained) です。
> いつでも削除または変更される可能性があります。オプトインが必要です（詳細は後述）。
> 評価目的でのみ使用してください。[YouTrack](https://kotl.in/issue) でのフィードバックをお待ちしております。
>
{style="warning"}

`var` プロパティに `@Volatile` をアノテーションすると、バッキングフィールドがマークされ、このフィールドに対する読み取りや書き込みがアトミックになり、書き込みが常に他のスレッドから可視になります。

1.8.20 より前は、共通標準ライブラリで [`kotlin.jvm.Volatile` アノテーション](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.jvm/-volatile/) が利用可能でした。しかし、このアノテーションは JVM でのみ有効でした。Kotlin/Native で使用しても無視され、エラーにつながる可能性がありました。

1.8.20 では、JVM と Kotlin/Native の両方で使用できる共通アノテーション `kotlin.concurrent.Volatile` を導入しました。

#### 有効にする方法 {id="how-to-enable"}

この機能を試すには、`@OptIn(ExperimentalStdlibApi)` でオプトインし、`-language-version 1.9` コンパイラオプションを有効にします。Gradle プロジェクトでは、`build.gradle(.kts)` ファイルに以下を追加することで設定できます。

<tabs group="build-script">
<tab title="Kotlin" group-key="kotlin">

```kotlin
tasks
    .withType<org.jetbrains.kotlin.gradle.tasks.KotlinCompilationTask<*>>()
    .configureEach {
        compilerOptions
            .languageVersion
            .set(
                org.jetbrains.kotlin.gradle.dsl.KotlinVersion.KOTLIN_1_9
            )
    }
```

</tab>
<tab title="Groovy" group-key="groovy">

```groovy
tasks
    .withType(org.jetbrains.kotlin.gradle.tasks.KotlinCompilationTask.class)
    .configureEach {
        compilerOptions.languageVersion =
            org.jetbrains.kotlin.gradle.dsl.KotlinVersion.KOTLIN_1_9
    }
```

</tab>
</tabs>

### Kotlin/Native で正規表現使用時のスタックオーバーフローに関するバグ修正 {id="bug-fix-for-stack-overflow-when-using-regex-in-kotlin-native"}

以前のバージョンの Kotlin では、正規表現パターンが非常に単純であっても、正規表現の入力に大量の文字が含まれている場合にクラッシュが発生することがありました。1.8.20 では、この問題が解決されました。
詳細については、[KT-46211](https://youtrack.jetbrains.com/issue/KT-46211) を参照してください。

## シリアライゼーションのアップデート {id="serialization-updates"}

Kotlin 1.8.20 には、[Kotlin K2 コンパイラの Alpha サポート](#prototype-serialization-compiler-plugin-for-kotlin-k2-compiler) が付属しており、[コンパニオンオブジェクトを介したシリアライザのカスタマイズが禁止](#prohibit-implicit-serializer-customization-via-companion-object) されます。

### Kotlin K2 コンパイラ向けプロトタイプシリアライゼーションコンパイラプラグイン {id="prototype-serialization-compiler-plugin-for-kotlin-k2-compiler"}

> K2 向けシリアライゼーションコンパイラプラグインのサポートは [Alpha](components-stability.md#stability-levels-explained) です。使用するには、[Kotlin K2 コンパイラを有効](#how-to-enable-the-kotlin-k2-compiler) にしてください。
>
{style="warning"}

1.8.20 より、シリアライゼーションコンパイラプラグインが Kotlin K2 コンパイラで動作するようになりました。ぜひ試してみて、[フィードバックをお寄せください](#leave-your-feedback-on-the-new-k2-compiler)！

### コンパニオンオブジェクトを介した暗黙的なシリアライザカスタマイズの禁止 {id="prohibit-implicit-serializer-customization-via-companion-object"}

現在、クラスを `@Serializable` アノテーションでシリアライズ可能として宣言すると同時に、そのコンパニオンオブジェクトで `@Serializer` アノテーションを使用してカスタムシリアライザを宣言することが可能です。

例:

```kotlin
import kotlinx.serialization.*

@Serializable
class Foo(val a: Int) {
    @Serializer(Foo::class)
    companion object {
        // KSerializer<Foo> のカスタム実装
    }
}
```

この場合、`@Serializable` アノテーションからはどのシリアライザが使用されているかが明確ではありません。実際には、クラス `Foo` はカスタムシリアライザを持っています。

このような混乱を防ぐため、Kotlin 1.8.20 ではこのシナリオが検出された場合にコンパイラ警告を導入しました。この警告には、この問題を解決するための移行パスが含まれています。

コードでこのような構造を使用している場合は、以下のように更新することを推奨します。

```kotlin
import kotlinx.serialization.*

@Serializable(Foo.Companion::class)
class Foo(val a: Int) {
    // @Serializer(Foo::class) を使用しているかどうかは関係ありません
    companion object: KSerializer<Foo> {
        // KSerializer<Foo> のカスタム実装
    }
}
```

このアプローチにより、`Foo` クラスがコンパニオンオブジェクトで宣言されたカスタムシリアライザを使用していることが明確になります。詳細については、[YouTrack チケット](https://youtrack.jetbrains.com/issue/KT-54441) を参照してください。

> Kotlin 2.0 では、このコンパイル警告をコンパイルエラーに引き上げる予定です。この警告が表示された場合は、コードを移行することを推奨します。
>
{style="tip"}

## ドキュメントのアップデート {id="documentation-updates"}

Kotlin のドキュメントにいくつかの注目すべき変更が加えられました。

* [Spring Boot と Kotlin を使い始める](jvm-get-started-spring-boot.md) – データベースを備えたシンプルなアプリケーションを作成し、Spring Boot と Kotlin の機能について詳しく学びます。
* [スコープ関数](scope-functions.md) – 標準ライブラリの便利なスコープ関数を使用してコードを簡素化する方法を学びます。
* [CocoaPods 連携](https://kotlinlang.org/docs/multiplatform/multiplatform-cocoapods-overview.html) – CocoaPods で作業するための環境をセットアップします。

## Kotlin 1.8.20 のインストール {id="install-kotlin-1-8-20"}

### IDE バージョンの確認 {id="check-the-ide-version"}

[IntelliJ IDEA](https://www.jetbrains.com/idea/download/) 2022.2 および 2022.3 は、Kotlin プラグインをバージョン 1.8.20 に更新することを自動的に提案します。IntelliJ IDEA 2023.1 には、Kotlin プラグイン 1.8.20 が組み込まれています。

Android Studio Flamingo (222) および Giraffe (223) は、今後のリリースで Kotlin 1.8.20 をサポートする予定です。

新しいコマンドラインコンパイラは、[GitHub のリリースページ](https://github.com/JetBrains/kotlin/releases/tag/v1.8.20) からダウンロードできます。

### Gradle 設定の構成 {id="configure-gradle-settings"}

Kotlin のアーティファクトと依存関係を適切にダウンロードするには、Maven Central リポジトリを使用するように `settings.gradle(.kts)` ファイルを更新してください。

```kotlin
pluginManagement {
    repositories {
        mavenCentral()
        gradlePluginPortal()
    }
}
```

リポジトリが指定されていない場合、Gradle は廃止予定の JCenter リポジトリを使用するため、Kotlin アーティファクトで問題が発生する可能性があります。