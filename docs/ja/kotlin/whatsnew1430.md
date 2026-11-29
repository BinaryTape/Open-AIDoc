[//]: # (title: Kotlin 1.4.30 の新機能)

<web-summary>Kotlin 1.4.30 リリースノート：新しい言語機能、Kotlin Multiplatform、JVM、Native、JSのアップデート、およびGradleとMavenのビルドツールサポートについて説明します。</web-summary>

_[リリース日: 2021年2月3日](releases.md#release-history)_

Kotlin 1.4.30 では、新しい言語機能のプレビュー版の提供、Kotlin/JVM コンパイラの新しい IR バックエンドの Beta への昇格、そして様々なパフォーマンスおよび機能の改善が行われています。

新機能については、[こちらのブログ記事](https://blog.jetbrains.com/kotlin/2021/02/kotlin-1-4-30-released/)でも確認できます。

> Kotlin のリリースサイクルに関する情報は、[Kotlin のリリースプロセス](releases.md)を参照してください。
>
{style="tip"}

## 言語機能 {id="language-features"}

Kotlin 1.5.0 では、JVM レコード（records）のサポート、シールドインターフェース（sealed interfaces）、安定版（Stable）のインラインクラスといった新しい言語機能が提供される予定です。Kotlin 1.4.30 では、これらの機能や改善をプレビューモードで試すことができます。対応する YouTrack チケットでフィードバックを共有していただければ、1.5.0 のリリース前に対処できるため非常に助かります。

* [JVM レコードのサポート](#jvm-records-support)
* [シールドインターフェース](#sealed-interfaces)と[シールドクラスの改善](#package-wide-sealed-class-hierarchies)
* [インラインクラスの改善](#improved-inline-classes)

これらの言語機能や改善をプレビューモードで有効にするには、特定のコンパイラオプションを追加してオプトインする必要があります。詳細については以下のセクションを参照してください。

新機能のプレビューに関する詳細は、[こちらのブログ記事](https://blog.jetbrains.com/kotlin/2021/02/new-language-features-preview-in-kotlin-1-4-30/)をご覧ください。

### JVM レコードのサポート {id="jvm-records-support"}

> JVM レコード機能は[実験的（Experimental）](components-stability.md)です。いつでも変更または削除される可能性があります。
> オプトインが必要です（詳細は以下を参照）。評価目的でのみ使用してください。フィードバックは [YouTrack](https://youtrack.jetbrains.com/issue/KT-42430) にお寄せください。
>
{style="warning"}

[JDK 16 リリース](https://openjdk.java.net/projects/jdk/16/) には、[record](https://openjdk.java.net/jeps/395) と呼ばれる新しい Java クラス型を安定化させる計画が含まれています。Kotlin のすべての利点を提供し、Java との相互運用性を維持するために、Kotlin では実験的なレコードクラスのサポートを導入しています。

Java で宣言されたレコードクラスは、Kotlin 内のプロパティを持つクラスと同様に使用できます。追加の手順は必要ありません。

1.4.30 以降では、[データクラス](data-classes.md)に `@JvmRecord` アノテーションを使用することで、Kotlin でレコードクラスを宣言できます。

```kotlin
@JvmRecord
data class User(val name: String, val age: Int)
```

JVM レコードのプレビュー版を試すには、コンパイラオプション `-Xjvm-enable-preview` と `-language-version 1.5` を追加してください。

JVM レコードのサポートに関する作業は継続中であり、この [YouTrack チケット](https://youtrack.jetbrains.com/issue/KT-42430) からフィードバックを共有していただければ幸いです。

実装、制限事項、構文の詳細については、[KEEP](https://github.com/Kotlin/KEEP/blob/master/proposals/jvm-records.md) を参照してください。

### シールドインターフェース {id="sealed-interfaces"}

> シールドインターフェースは[実験的（Experimental）](components-stability.md)です。いつでも変更または削除される可能性があります。
> オプトインが必要です（詳細は以下を参照）。評価目的でのみ使用してください。フィードバックは [YouTrack](https://youtrack.jetbrains.com/issue/KT-42433) にお寄せください。
>
{style="warning"}

Kotlin 1.4.30 では、_シールドインターフェース（sealed interfaces）_ のプロトタイプを提供します。これらはシールドクラスを補完し、より柔軟に制限されたクラス階層を構築できるようにします。

シールドインターフェースは、同一モジュール外では実装できない「内部的（internal）」なインターフェースとして機能します。たとえば、この性質を利用して網羅的な（exhaustive）`when` 式を書くことができます。

```kotlin
sealed interface Polygon

class Rectangle(): Polygon
class Triangle(): Polygon

// モジュールのコンパイル後に他の polygon 実装が現れることはないため、
// when() は網羅的になります
fun draw(polygon: Polygon) = when (polygon) {
    is Rectangle -> // ...
    is Triangle -> // ...
}

```

もう1つのユースケースとして、シールドインターフェースを使用することで、クラスを2つ以上のシールドスーパークラスから継承させることができます。

```kotlin
sealed interface Fillable {
   fun fill()
}
sealed interface Polygon {
   val vertices: List<Point>
}

class Rectangle(override val vertices: List<Point>): Fillable, Polygon {
   override fun fill() { /*...*/ }
}
```

シールドインターフェースのプレビュー版を試すには、コンパイラオプション `-language-version 1.5` を追加してください。このバージョンに切り替えると、インターフェースで `sealed` 修飾子を使用できるようになります。フィードバックがある場合は、この [YouTrack チケット](https://youtrack.jetbrains.com/issue/KT-42433) から共有していただければ幸いです。

[シールドインターフェースについて詳しくはこちら](sealed-classes.md)。

### パッケージ全体でのシールドクラス階層 {id="package-wide-sealed-class-hierarchies"}

> パッケージ全体でのシールドクラス階層は[実験的（Experimental）](components-stability.md)です。いつでも変更または削除される可能性があります。
> オプトインが必要です（詳細は以下を参照）。評価目的でのみ使用してください。フィードバックは [YouTrack](https://youtrack.jetbrains.com/issue/KT-42433) にお寄せください。
>
{style="warning"}

シールドクラスでより柔軟な階層を形成できるようになりました。同じコンパイル単位かつ同じパッケージ内であれば、すべてのファイルにサブクラスを持つことができます。以前は、すべてのサブクラスが同じファイル内に存在する必要がありました。

直接のサブクラスは、トップレベルに配置することも、任意の数の名前付きクラス、名前付きインターフェース、名前付きオブジェクトの内部にネストすることもできます。シールドクラスのサブクラスには、適切に修飾された名前が必要です。ローカルオブジェクトや匿名オブジェクトにすることはできません。

パッケージ全体でのシールドクラス階層を試すには、コンパイラオプション `-language-version 1.5` を追加してください。フィードバックがある場合は、この [YouTrack チケット](https://youtrack.jetbrains.com/issue/KT-42433) から共有していただければ幸いです。

[パッケージ全体でのシールドクラス階層について詳しくはこちら](sealed-classes.md#inheritance)。

### インラインクラスの改善 {id="improved-inline-classes"}

> インライン値クラス（Inline value classes）は [Beta](components-stability.md) です。ほぼ安定していますが、将来的に移行手順が必要になる可能性があります。必要な変更を最小限に抑えるよう最善を尽くします。インラインクラス機能へのフィードバックは [YouTrack](https://youtrack.jetbrains.com/issue/KT-42434) にお寄せください。
>
{style="warning"}

Kotlin 1.4.30 では、[インラインクラス](inline-classes.md)が [Beta](components-stability.md) に昇格し、以下の機能と改善が導入されます。

* インラインクラスは[値ベース（value-based）](https://docs.oracle.com/en/java/javase/15/docs/api/java.base/java/lang/doc-files/ValueBased.html)であるため、`value` 修飾子を使用して定義できるようになりました。`inline` 修飾子と `value` 修飾子は現在、互いに等価です。将来の Kotlin バージョンでは、`inline` 修飾子を非推奨にする予定です。

  今後、JVM バックエンド向けのクラス宣言の前には `@JvmInline` アノテーションが必要になります。
  
  ```kotlin
  inline class Name(private val s: String)
  
  value class Name(private val s: String)
  
  // JVM バックエンド向け
  @JvmInline
  value class Name(private val s: String)
  ```

* インラインクラスに `init` ブロックを含めることができるようになりました。クラスがインスタンス化された直後に実行されるコードを追加できます。
  
  ```kotlin
  @JvmInline
  value class Negative(val x: Int) {
    init {
        require(x < 0) { }
    }
  }
  ```

* Java コードからのインラインクラスを持つ関数の呼び出し：Kotlin 1.4.30 より前は、マングリング（mangling）のため、Java からインラインクラスを受け取る関数を呼び出すことができませんでした。
  今後は、手動でマングリングを無効にすることができます。Java コードからそのような関数を呼び出すには、関数宣言の前に `@JvmName` アノテーションを追加します。

  ```kotlin
  inline class UInt(val x: Int)
  
  fun compute(x: Int) { }
  
  @JvmName("computeUInt")
  fun compute(x: UInt) { }
  ```

* このリリースでは、不正な動作を修正するために関数のマングリングスキームが変更されました。この変更により ABI に変更が生じます。

  1.4.30 以降、Kotlin コンパイラはデフォルトで新しいマングリングスキームを使用します。コンパイラに以前の 1.4.0 のマングリングスキームを強制的に使用させ、バイナリ互換性を維持するには、`-Xuse-14-inline-classes-mangling-scheme` コンパイラフラグを使用してください。

Kotlin 1.4.30 ではインラインクラスが Beta に昇格しており、将来のリリースで Stable にする予定です。この [YouTrack チケット](https://youtrack.jetbrains.com/issue/KT-42434) からフィードバックを共有していただければ幸いです。

インラインクラスのプレビュー版を試すには、コンパイラオプション `-Xinline-classes` または `-language-version 1.5` を追加してください。

マングリングアルゴリズムの詳細については、[KEEP](https://github.com/Kotlin/KEEP/blob/master/proposals/inline-classes.md) を参照してください。

[インラインクラスについて詳しくはこちら](inline-classes.md)。

## Kotlin/JVM {id="kotlin-jvm"}

### JVM IR コンパイラバックエンドが Beta に到達 {id="jvm-ir-compiler-backend-reaches-beta"}

1.4.0 で [Alpha](components-stability.md) として提供された Kotlin/JVM 向けの [IR ベースのコンパイラバックエンド](whatsnew14.md#unified-backends-and-extensibility)が Beta に到達しました。これは、IR バックエンドが Kotlin/JVM コンパイラのデフォルトになる前の最後のプレスタブルレベルです。

IR コンパイラによって生成されたバイナリの利用に関する制限は解除されました。以前は、新しい JVM IR バックエンドでコンパイルされたコードを使用できるのは、自身も新しいバックエンドを有効にしている場合のみでした。1.4.30 からはそのような制限がなくなったため、新しいバックエンドを使用してライブラリなどのサードパーティ向けコンポーネントをビルドできます。新しいバックエンドの Beta 版を試して、[課題トラッカー（issue tracker）](https://kotl.in/issue)でフィードバックを共有してください。

新しい JVM IR バックエンドを有効にするには、プロジェクトの設定ファイルに以下の行を追加します。
* Gradle の場合:

  <tabs group="build-script">
  <tab title="Kotlin" group-key="kotlin">

  ```kotlin
  tasks.withType(org.jetbrains.kotlin.gradle.dsl.KotlinJvmCompile::class) {
    kotlinOptions.useIR = true
  }
  ```
  
  </tab>
  <tab title="Groovy" group-key="groovy">
  
  ```groovy
  tasks.withType(org.jetbrains.kotlin.gradle.dsl.KotlinJvmCompile) {
    kotlinOptions.useIR = true
  }
  ```

  </tab>
  </tabs>

* Maven の場合:

  ```xml
  <configuration>
      <args>
          <arg>-Xuse-ir</arg>
      </args>
  </configuration>
  ```

JVM IR バックエンドがもたらす変更の詳細については、[こちらのブログ記事](https://blog.jetbrains.com/kotlin/2021/02/the-jvm-backend-is-in-beta-let-s-make-it-stable-together/)を参照してください。

## Kotlin/Native {id="kotlin-native"}

### パフォーマンスの向上 {id="performance-improvements"}

Kotlin/Native は 1.4.30 でさまざまなパフォーマンス改善を受け、コンパイル時間が短縮されました。たとえば、[Networking and data storage with Kotlin Multiplatform Mobile](https://github.com/kotlin-hands-on/kmm-networking-and-data-storage/tree/final) サンプルにおけるフレームワークの再ビルドにかかる時間は、9.5秒（1.4.10）から4.5秒（1.4.30）に短縮されました。

### Apple watchOS 64ビットシミュレータターゲット {id="apple-watchos-64-bit-simulator-target"}

バージョン 7.0 以降、watchOS の x86 シミュレータターゲットは非推奨となりました。最新の watchOS バージョンに対応するため、Kotlin/Native には 64ビットアーキテクチャ上でシミュレータを実行するための新しいターゲット `watchosX64` が追加されました。

### Xcode 12.2 ライブラリのサポート {id="support-for-xcode-12-2-libraries"}

Xcode 12.2 で提供された新しいライブラリのサポートを追加しました。Kotlin コードからこれらを使用できるようになりました。

## Kotlin/JS {id="kotlin-js"}

### トップレベルプロパティの遅延初期化 {id="lazy-initialization-of-top-level-properties"}

> トップレベルプロパティの遅延初期化は[実験的（Experimental）](components-stability.md)です。いつでも変更または削除される可能性があります。
> オプトインが必要です（詳細は以下を参照）。評価目的でのみ使用してください。フィードバックは [YouTrack](https://youtrack.jetbrains.com/issue/KT-44320) にお寄せください。
>
{style="warning"}

Kotlin/JS の [IR バックエンド](js-ir-compiler.md)に、トップレベルプロパティの遅延初期化のプロトタイプ実装が導入されました。これにより、アプリケーションの起動時にすべてのトップレベルプロパティを初期化する必要性が減り、アプリケーションの起動時間が大幅に改善されます。

遅延初期化の取り組みは今後も継続されます。現在のプロトタイプを試して、この [YouTrack チケット](https://youtrack.jetbrains.com/issue/KT-44320) または公式 [Kotlin Slack](https://kotlinlang.slack.com) の [`#javascript`](https://kotlinlang.slack.com/archives/C0B8L3U69) チャンネル（招待の取得は[こちら](https://surveys.jetbrains.com/s3/kotlin-slack-sign-up)）でご意見や結果を共有してください。

遅延初期化を使用するには、JS IR コンパイラでコードをコンパイルする際に `-Xir-property-lazy-initialization` コンパイラオプションを追加してください。

## Gradle プロジェクトの改善 {id="gradle-project-improvements"}

### Gradle コンフィグレーションキャッシュのサポート {id="support-the-gradle-configuration-cache"}

1.4.30 以降、Kotlin Gradle プラグインは[コンフィグレーションキャッシュ（configuration cache）](https://docs.gradle.org/current/userguide/configuration_cache.html)機能をサポートします。これによりビルドプロセスが高速化されます。コマンドを実行すると、Gradle は設定フェーズ（configuration phase）を実行してタスクグラフを計算します。Gradle はその結果をキャッシュし、以降のビルドで再利用します。

この機能の使用を開始するには、[Gradle コマンドを使用する](https://docs.gradle.org/current/userguide/configuration_cache.html#config_cache:usage)か、[IntelliJ ベースの IDE をセットアップ](https://docs.gradle.org/current/userguide/configuration_cache.html#config_cache:ide:intellij)してください。

## 標準ライブラリ {id="standard-library"}

### 大文字/小文字変換用のロケールに依存しない API {id="locale-agnostic-api-for-upper-lowercasing-text"}

> ロケールに依存しない API 機能は[実験的（Experimental）](components-stability.md)です。いつでも変更または削除される可能性があります。
> 評価目的でのみ使用してください。
> フィードバックは [YouTrack](https://youtrack.jetbrains.com/issue/KT-42437) にお寄せください。
>
{style="warning"}

このリリースでは、文字列や文字の大文字・小文字を変更するための、実験的なロケール非依存（locale-agnostic）API が導入されました。従来の `toLowerCase()`、`toUpperCase()`、`capitalize()`、`decapitalize()` API 関数はロケールに依存していました。つまり、プラットフォームのロケール設定の違いによってコードの挙動が変わる可能性がありました。たとえばトルコ語のロケールでは、文字列 "kotlin" を `toUpperCase` で変換すると、"KOTLIN" ではなく "KOTLİN" になります。

```kotlin
// 従来の API
println("Needs to be capitalized".toUpperCase()) // NEEDS TO BE CAPITALIZED

// 新しい API
println("Needs to be capitalized".uppercase()) // NEEDS TO BE CAPITALIZED
```

Kotlin 1.4.30 では、以下の代替機能が提供されます。

* `String` 関数向け:

  |**以前のバージョン**|**1.4.30 の代替**| 
  | --- | --- |
  |`String.toUpperCase()`|`String.uppercase()`|
  |`String.toLowerCase()`|`String.lowercase()`|
  |`String.capitalize()`|`String.replaceFirstChar { it.uppercase() }`|
  |`String.decapitalize()`|`String.replaceFirstChar { it.lowercase() }`|

* `Char` 関数向け:

  |**以前のバージョン**|**1.4.30 の代替**| 
  | --- | --- |
  |`Char.toUpperCase()`|`Char.uppercaseChar(): Char`<br/>`Char.uppercase(): String`|
  |`Char.toLowerCase()`|`Char.lowercaseChar(): Char`<br/>`Char.lowercase(): String`|
  |`Char.toTitleCase()`|`Char.titlecaseChar(): Char`<br/>`Char.titlecase(): String`|

> Kotlin/JVM の場合、明示的な `Locale` パラメータを持つ `uppercase()`、`lowercase()`、`titlecase()` 関数のオーバーロードも用意されています。
>
{style="note"}

テキスト処理関数の変更点に関する完全なリストは、[KEEP](https://github.com/Kotlin/KEEP/blob/master/proposals/stdlib/locale-agnostic-string-conversions.md) を参照してください。

### Char からコード値および数値への明確な変換 {id="clear-char-to-code-and-char-to-digit-conversions"}

> 明確な `Char` 変換 API 機能は[実験的（Experimental）](components-stability.md)です。いつでも変更または削除される可能性があります。
> 評価目的でのみ使用してください。
> フィードバックは [YouTrack](https://youtrack.jetbrains.com/issue/KT-44333) にお寄せください。
>
{style="warning"}

現在提供されている `Char` から数値への変換関数（異なる数値型で表された UTF-16 コードを返す）は、文字列の数値を返す同様の String から Int への変換と混同されることがよくありました。

```kotlin
"4".toInt() // 4 を返す
'4'.toInt() // 52 を返す
// また、Char '4' に対して数値 4 を返す共通の関数はありませんでした
```

この混乱を避けるため、`Char` の変換を以下の2つの明確に命名された関数群に分離することにしました。

* `Char` の整数コードを取得する関数、および指定されたコードから `Char` を構築する関数:
 
  ```kotlin
  fun Char(code: Int): Char
  fun Char(code: UShort): Char
  val Char.code: Int
  ```

* `Char` をそれが表す数字の数値に変換する関数:

  ```kotlin
  fun Char.digitToInt(radix: Int): Int
  fun Char.digitToIntOrNull(radix: Int): Int?
  ```
* `Int` が表す非負の1桁の数字を対応する `Char` 表現に変換する、`Int` の拡張関数:

  ```kotlin
  fun Int.digitToChar(radix: Int): Char
  ```

詳細については [KEEP](https://github.com/Kotlin/KEEP/blob/master/proposals/stdlib/char-int-conversions.md) を参照してください。

## シリアライゼーションの更新 {id="serialization-updates"}

Kotlin 1.4.30 と併せて、いくつかの新機能を含む `kotlinx.serialization` [1.1.0-RC](https://github.com/Kotlin/kotlinx.serialization/releases/tag/v1.1.0-RC) をリリースします。

* インラインクラスのシリアライズサポート
* 符号なしプリミティブ型のシリアライズサポート

### インラインクラスのシリアライズサポート {id="inline-classes-serialization-support"}

Kotlin 1.4.30 以降、インラインクラスを[シリアライズ可能（serializable）](serialization.md)にすることができます。

```kotlin
@Serializable
inline class Color(val rgb: Int)
```

> この機能には新しい 1.4.30 IR コンパイラが必要です。
>
{style="note"}

シリアライゼーションフレームワークは、シリアライズ可能なインラインクラスが他のシリアライズ可能なクラスで使用される場合でも、ボックス化を行いません。

詳細については `kotlinx.serialization` の[ドキュメント](https://github.com/Kotlin/kotlinx.serialization/blob/master/docs/inline-classes.md#serializable-inline-classes)を参照してください。

### 符号なしプリミティブ型のシリアライズサポート {id="unsigned-primitive-type-serialization-support"}

1.4.30 以降、符号なしプリミティブ型（`UInt`、`ULong`、`UByte`、`UShort`）に対して [kotlinx.serialization](https://github.com/Kotlin/kotlinx.serialization) の標準 JSON シリアライザーを使用できるようになりました。

```kotlin
@Serializable
class Counter(val counted: UByte, val description: String)
fun main() {
   val counted = 239.toUByte()
   println(Json.encodeToString(Counter(counted, "tries")))
}
```

詳細については `kotlinx.serialization` の[ドキュメント](https://github.com/Kotlin/kotlinx.serialization/blob/master/docs/inline-classes.md#unsigned-types-support-json-only)を参照してください。