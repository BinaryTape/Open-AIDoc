[//]: # (title: Kotlin 1.5.0 の新機能)

<web-summary>新しい言語機能、Kotlin Multiplatform、JVM、Native、JS へのアップデート、Gradle および Maven のビルドツールサポートなどを網羅した Kotlin 1.5.0 リリースノートをお読みください。</web-summary>

_[リリース日: 2021年5月5日](releases.md#release-history)_

Kotlin 1.5.0 では、新しい言語機能、安定版の IR ベース JVM コンパイラバックエンド、パフォーマンスの向上に加え、実験的機能の安定化や旧機能の非推奨化といった発展的な変更が導入されています。

変更の概要については、[リリースブログ記事](https://blog.jetbrains.com/kotlin/2021/05/kotlin-1-5-0-released/)でも確認できます。

> Kotlin のリリースサイクルの詳細については、[Kotlin リリースプロセス](releases.md)を参照してください。
>
{style="tip"}

## 言語機能 {id="language-features"}

Kotlin 1.5.0 では、[1.4.30 でプレビューとして提供された](whatsnew1430.md#language-features)新しい言語機能の安定版が提供されます。
* [JVM レコードのサポート](#jvm-records-support)
* [シールドインターフェース](#sealed-interfaces)と[シールドクラスの改善](#package-wide-sealed-class-hierarchies)
* [インラインクラス](#inline-classes)

これらの機能の詳細については、[こちらのブログ記事](https://blog.jetbrains.com/kotlin/2021/02/new-language-features-preview-in-kotlin-1-4-30/)および Kotlin ドキュメントの該当ページを参照してください。

### JVM レコードのサポート {id="jvm-records-support"}

Java は急速に進化しており、Kotlin が Java との相互運用性を維持できるように、Java の最新機能の1つである[レコードクラス（record classes）](https://openjdk.java.net/jeps/395)のサポートを導入しました。

Kotlin による JVM レコードのサポートには、双方向の相互運用性が含まれます。
* Kotlin コード内では、通常のプロパティを持つクラスと同じように Java のレコードクラスを使用できます。
* Kotlin クラスを Java コード内でレコードとして使用するには、そのクラスを `data` クラスにして `@JvmRecord` アノテーションを付与します。

```kotlin
@JvmRecord
data class User(val name: String, val age: Int)
```

[Kotlin での JVM レコードの使用についての詳細はこちら](jvm-records.md)。

<video src="https://www.youtube.com/v/iyEWXyuuseU" title="Kotlin 1.5.0 における JVM レコードのサポート"/>

### シールドインターフェース {id="sealed-interfaces"}

Kotlin のインターフェースで `sealed` 修飾子を使用できるようになりました。これはクラスの場合と同様に動作し、シールドインターフェース（sealed interface）のすべての実装はコンパイル時に認識されます。

```kotlin
sealed interface Polygon
```

この事実を利用して、例えば網羅的な `when` 式を記述できます。

```kotlin
fun draw(polygon: Polygon) = when (polygon) {
   is Rectangle -> // ...
   is Triangle -> // ...
   // すべての可能な実装がカバーされているため else は不要
}

```

さらに、シールドインターフェースにより、1つのクラスが複数のシールドインターフェースを直接継承できるようになるため、より柔軟に制限されたクラス階層を構築できます。

```kotlin
class FilledRectangle: Polygon, Fillable
```

[シールドインターフェースについての詳細はこちら](sealed-classes.md)。

<video src="https://www.youtube.com/v/d_Mor21W_60" title="シールドインターフェースとシールドクラスの改善"/>

### パッケージ全体にわたるシールドクラス階層 {id="package-wide-sealed-class-hierarchies"}

シールドクラス（sealed class）は、同じコンパイル単位および同じパッケージ内のすべてのファイルでサブクラスを持つことができるようになりました。これまでは、すべてのサブクラスが同じファイル内に記述されている必要がありました。

直接のサブクラスは、トップレベルに配置することも、任意の数の名前付きクラス、名前付きインターフェース、名前付きオブジェクトの中にネストすることもできます。

シールドクラスのサブクラスには適切に修飾された名前が必要であり、ローカルオブジェクトや匿名オブジェクトにすることはできません。

[シールドクラス階層についての詳細はこちら](sealed-classes.md#inheritance)。

### インラインクラス {id="inline-classes"}

インラインクラス（inline class）は、値のみを保持する[値ベース（value-based）](https://github.com/Kotlin/KEEP/blob/master/notes/value-classes.md)クラスのサブセットです。メモリ割り当てによる追加のオーバーヘッドを発生させることなく、特定の値の型のラッパーとして使用できます。

インラインクラスは、クラス名の前に `value` 修飾子を付けて宣言できます。

```kotlin
value class Password(val s: String)
```

JVM バックエンドでは、特別な `@JvmInline` アノテーションも必要です。

```kotlin
@JvmInline
value class Password(val s: String)
```

従来の `inline` 修飾子は警告付きで非推奨（deprecated）になりました。

[インラインクラスについての詳細はこちら](inline-classes.md)。

<video src="https://www.youtube.com/v/LpqvtgibbsQ" title="インラインクラスから値クラスへ"/>

## Kotlin/JVM {id="kotlin-jvm"}

Kotlin/JVM には、内部的な改善とユーザー向けの機能の両面で多くの改良が加えられました。主なものは以下のとおりです。

* [安定した JVM IR バックエンド](#stable-jvm-ir-backend)
* [新しいデフォルト JVM ターゲット: 1.8](#new-default-jvm-target-1-8)
* [invokedynamic 経由の SAM アダプター](#sam-adapters-via-invokedynamic)
* [invokedynamic 経由のラムダ](#lambdas-via-invokedynamic)
* [@JvmDefault および古い Xjvm-default モードの非推奨化](#deprecation-of-jvmdefault-and-old-xjvm-default-modes)
* [null可能性アノテーションの処理の改善](#improvements-to-handling-nullability-annotations)

### 安定した JVM IR バックエンド {id="stable-jvm-ir-backend"}

Kotlin/JVM コンパイラ向けの [IR ベースのバックエンド](whatsnew14.md#new-jvm-ir-backend)が[安定版（Stable）](components-stability.md)となり、デフォルトで有効になりました。

[Kotlin 1.4.0](whatsnew14.md) 以降、IR ベースのバックエンドの初期バージョンがプレビューとして利用可能でしたが、言語バージョン `1.5` ではこれがデフォルトになりました。それ以前の言語バージョンでは、引き続き古いバックエンドがデフォルトで使用されます。

IR バックエンドの利点や今後の開発の詳細については、[こちらのブログ記事](https://blog.jetbrains.com/kotlin/2021/02/the-jvm-backend-is-in-beta-let-s-make-it-stable-together/)を参照してください。

Kotlin 1.5.0 で古いバックエンドを使用する必要がある場合は、プロジェクトの設定ファイルに以下の行を追加できます。

* Gradle の場合:

 <tabs group="build-script">
 <tab title="Kotlin" group-key="kotlin">

 ```kotlin
 tasks.withType<org.jetbrains.kotlin.gradle.dsl.KotlinJvmCompile> {
   kotlinOptions.useOldBackend = true
 }
 ```

 </tab>
 <tab title="Groovy" group-key="groovy">

 ```groovy
 tasks.withType(org.jetbrains.kotlin.gradle.dsl.KotlinJvmCompile) {
  kotlinOptions.useOldBackend = true
 }
 ```

 </tab>
 </tabs>

* Maven の場合:

 ```xml
 <configuration>
     <args>
         <arg>-Xuse-old-backend</arg>
     </args>
 </configuration>
 ```

### 新しいデフォルト JVM ターゲット: 1.8 {id="new-default-jvm-target-1-8"}

Kotlin/JVM コンパイルのデフォルトのターゲットバージョンが `1.8` になりました。ターゲット `1.6` は非推奨です。

JVM 1.6 向けのビルドが必要な場合は、引き続きこのターゲットに切り替えることができます。切り替え方法については以下を参照してください。

* [Gradle の場合](gradle-compiler-options.md#attributes-specific-to-jvm)
* [Maven の場合](maven-kotlin-compiler.md#attributes-specific-to-jvm)
* [コマンドラインコンパイラの場合](compiler-reference.md#jvm-target-version)

### invokedynamic 経由の SAM アダプター {id="sam-adapters-via-invokedynamic"}

Kotlin 1.5.0 では、SAM（Single Abstract Method）変換のコンパイルに動的呼び出し（`invokedynamic`）を使用するようになりました。
* SAM 型が [Java インターフェース](java-interop.md#sam-conversions)である場合、任意の式に適用
* SAM 型が [Kotlin 関数型インターフェース](fun-interfaces.md#sam-conversions)である場合、ラムダ式に適用

新しい実装では [`LambdaMetafactory.metafactory()`](https://docs.oracle.com/javase/8/docs/api/java/lang/invoke/LambdaMetafactory.html#metafactory-java.lang.invoke.MethodHandles.Lookup-java.lang.String-java.lang.invoke.MethodType-java.lang.invoke.MethodType-java.lang.invoke.MethodHandle-java.lang.invoke.MethodType-) を使用し、コンパイル時に補助的なラッパークラスが生成されなくなりました。これにより、アプリケーションの JAR サイズが削減され、JVM の起動パフォーマンスが向上します。

匿名クラスの生成に基づく以前の実装スキームに戻すには、コンパイラオプション `-Xsam-conversions=class` を追加してください。

コンパイラオプションの追加方法については、[Gradle](gradle-compiler-options.md)、[Maven](maven-kotlin-compiler.md#specify-compiler-options)、および[コマンドラインコンパイラ](compiler-reference.md#compiler-options)を参照してください。

### invokedynamic 経由のラムダ {id="lambdas-via-invokedynamic"}

> 通常の Kotlin ラムダを invokedynamic にコンパイルする機能は[実験的（Experimental）](components-stability.md)です。いつでも削除または変更される可能性があります。
> オプトインが必要です（詳細は以下を参照）。評価目的でのみ使用してください。[YouTrack](https://youtrack.jetbrains.com/issue/KT-45375) にてフィードバックをお待ちしております。
>
{style="warning"}

Kotlin 1.5.0 では、（関数型インターフェースのインスタンスに変換されない）通常の Kotlin ラムダを動的呼び出し（`invokedynamic`）にコンパイルする実験的サポートが導入されています。この実装では [`LambdaMetafactory.metafactory()`](https://docs.oracle.com/javase/8/docs/api/java/lang/invoke/LambdaMetafactory.html#metafactory-java.lang.invoke.MethodHandles.Lookup-java.lang.String-java.lang.invoke.MethodType-java.lang.invoke.MethodType-java.lang.invoke.MethodHandle-java.lang.invoke.MethodType-) を使用して実行時に必要なクラスを効率的に生成するため、より軽量なバイナリが生成されます。現在、通常のラムダコンパイルと比較して3つの制限があります。

* invokedynamic にコンパイルされたラムダはシリアライズできません。
* そのようなラムダで `toString()` を呼び出すと、可読性の低い文字列表現が生成されます。
* 実験的な [`reflect`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.reflect.jvm/reflect.html) API は、`LambdaMetafactory` で作成されたラムダをサポートしていません。

この機能を試すには、コンパイラオプション `-Xlambdas=indy` を追加してください。この [YouTrack チケット](https://youtrack.jetbrains.com/issue/KT-45375)でフィードバックを共有していただけると幸いです。

コンパイラオプションの追加方法については、[Gradle](gradle-compiler-options.md)、[Maven](maven-kotlin-compiler.md#specify-compiler-options)、および[コマンドラインコンパイラ](compiler-reference.md#compiler-options)を参照してください。

### @JvmDefault および古い Xjvm-default モードの非推奨化 {id="deprecation-of-jvmdefault-and-old-xjvm-default-modes"}

Kotlin 1.4.0 より前には、`-Xjvm-default=enable` および `-Xjvm-default=compatibility` モードとともに `@JvmDefault` アノテーションが存在していました。これらは、Kotlin インターフェース内の特定の非抽象メンバーに対して JVM のデフォルトメソッドを作成する役割を果たしていました。

Kotlin 1.4.0 では、プロジェクト全体でデフォルトメソッドの生成を有効にする[新しい `Xjvm-default` モードを導入しました](https://blog.jetbrains.com/kotlin/2020/07/kotlin-1-4-m3-generating-default-methods-in-interfaces/)。

Kotlin 1.5.0 では、`@JvmDefault` および古い Xjvm-default モード（`-Xjvm-default=enable` と `-Xjvm-default=compatibility`）を非推奨とします。

[Java 相互運用におけるデフォルトメソッドについての詳細はこちら](java-to-kotlin-interop.md#default-methods-in-interfaces)。

### null可能性アノテーションの処理の改善 {id="improvements-to-handling-nullability-annotations"}

Kotlin は、[null可能性アノテーション（nullability annotations）](java-interop.md#nullability-annotations)を使用して Java からの型の null 可能性情報の処理をサポートしています。Kotlin 1.5.0 では、この機能に関して多くの改善が導入されています。

* 依存関係として使用されているコンパイル済み Java ライブラリ内の型引数に対する null 可能性アノテーションを読み取ります。
* 以下の項目に対して `TYPE_USE` ターゲットを持つ null 可能性アノテーションをサポートします。
  * 配列
  * 可変長引数（Varargs）
  * フィールド
  * 型パラメータとその境界
  * ベースクラスおよびインターフェースの型引数
* null 可能性アノテーションが型に適用可能な複数のターゲットを持ち、そのターゲットの1つが `TYPE_USE` である場合、`TYPE_USE` が優先されます。
  例えば、`@Nullable` が `TYPE_USE` と `METHOD` の両方をターゲットとしてサポートしている場合、メソッドシグネチャ `@Nullable String[] f()` は `fun f(): Array<String?>!` と解釈されます。

これら新しくサポートされたケースについて、Kotlin から Java を呼び出す際に誤った型の null 可能性を使用すると警告が生成されます。これらのケースに対して（エラー報告を伴う）厳格モードを有効にするには、コンパイラオプション `-Xtype-enhancement-improvements-strict-mode` を使用してください。

[null 安全性とプラットフォーム型についての詳細はこちら](java-interop.md#null-safety-and-platform-types)。

## Kotlin/Native {id="kotlin-native"}

Kotlin/Native のパフォーマンスと安定性が向上しました。主な変更点は以下のとおりです。
* [パフォーマンスの向上](#performance-improvements)
* [メモリリークチェッカーの無効化](#deactivation-of-the-memory-leak-checker)

### パフォーマンスの向上 {id="performance-improvements"}

1.5.0 では、Kotlin/Native にコンパイルと実行の両方を高速化する一連のパフォーマンス改善が加えられています。

[コンパイラキャッシュ](https://blog.jetbrains.com/kotlin/2020/03/kotlin-1-3-70-released/#kotlin-native)が、`linuxX64`（Linux ホスト上のみ）および `iosArm64` ターゲットのデバッグモードでサポートされるようになりました。コンパイラキャッシュを有効にすると、最初のコンパイルを除いて、ほとんどのデバッグコンパイルが大幅に高速化されます。私たちのテストプロジェクトでの測定では、約 200% の速度向上が見られました。

新しいターゲットでコンパイラキャッシュを使用するには、プロジェクトの `gradle.properties` に以下の行を追加してオプトインします。
* `linuxX64` の場合: `kotlin.native.cacheKind.linuxX64=static`
* `iosArm64` の場合: `kotlin.native.cacheKind.iosArm64=static`

コンパイラキャッシュを有効にした後に問題が発生した場合は、JetBrains の課題トラッカー [YouTrack](https://kotl.in/issue) に報告してください。

その他の改善点により、Kotlin/Native コードの実行が高速化されます。
* 単純なプロパティアクセサーがインライン化されます。
* 文字列リテラルに対する `trimIndent()` がコンパイル時に評価されます。

### メモリリークチェッカーの無効化 {id="deactivation-of-the-memory-leak-checker"}

Kotlin/Native の組み込みメモリリークチェッカーがデフォルトで無効になりました。

これは元々内部利用向けに設計されたものであり、すべてのリークではなく限られたケースのリークしか検出できませんでした。さらに、後になってアプリケーションのクラッシュを引き起こす可能性のある問題があることが判明したため、メモリリークチェッカーを無効にすることを決定しました。

メモリリークチェッカーは、単体テストなどの特定のケースでは依然として有用です。これらのケースでは、以下のコード行を追加することで有効化できます。

```kotlin
Platform.isMemoryLeakCheckerActive = true
```

なお、アプリケーションのランタイムでこのチェッカーを有効にすることは推奨されません。

## Kotlin/JS {id="kotlin-js"}

Kotlin/JS には 1.5.0 で発展的な変更が加えられています。[JS IR コンパイラバックエンド](js-ir-compiler.md)の安定化に向けた取り組みを継続しつつ、その他のアップデートも提供しています。

* [webpack バージョン 5 へのアップグレード](#upgrade-to-webpack-5)
* [IR コンパイラ用のフレームワークとライブラリ](#frameworks-and-libraries-for-the-ir-compiler)

### webpack 5 へのアップグレード {id="upgrade-to-webpack-5"}

Kotlin/JS Gradle プラグインは、ブラウザターゲット向けに webpack 4 ではなく webpack 5 を使用するようになりました。これは非互換な変更を伴うメジャーな webpack のアップグレードです。カスタムの webpack 設定を使用している場合は、必ず [webpack 5 リリースノート](https://webpack.js.org/blog/2020-10-10-webpack-5-release/)を確認してください。

[webpack を使用した Kotlin/JS プロジェクトのバンドルについての詳細はこちら](js-project-setup.md#webpack-bundling)。

### IR コンパイラ用のフレームワークとライブラリ {id="frameworks-and-libraries-for-the-ir-compiler"}

> Kotlin/JS IR コンパイラは [アルファ版（Alpha）](components-stability.md) です。将来的に互換性のない変更が行われ、手動での移行が必要になる可能性があります。[YouTrack](https://youtrack.jetbrains.com/issues/KT) にてフィードバックをお待ちしております。
>
{style="warning"}

Kotlin/JS コンパイラ用の IR ベースのバックエンドの開発と並行して、ライブラリの作者に対してプロジェクトを `both` モードでビルドすることを推奨し、支援しています。これにより、両方の Kotlin/JS コンパイラ向けに成果物を生成できるようになり、新しいコンパイラ向けのエコシステムが拡大します。

多くの著名なフレームワークやライブラリが、すでに IR バックエンドで利用可能です: [KVision](https://kvision.io/)、[fritz2](https://www.fritz2.dev/)、[doodle](https://github.com/nacular/doodle) など。プロジェクトでこれらを使用している場合は、すでに IR バックエンドでビルドして、その恩恵を実感することができます。

自身のライブラリを作成している場合は、利用者が新しいコンパイラでも使用できるように、`both` モードでコンパイルしてください。

## Kotlin Multiplatform {id="kotlin-multiplatform"}

Kotlin 1.5.0 では、[各プラットフォームに応じたテスト依存関係の選択が簡素化](#simplified-test-dependencies-usage-in-multiplatform-projects)され、Gradle プラグインによって自動的に行われるようになりました。

また、[マルチプラットフォームプロジェクトで文字カテゴリを取得するための新しい API が利用可能](#new-api-for-getting-a-char-category-now-available-in-multiplatform-code)になりました。

## 標準ライブラリ {id="standard-library"}

標準ライブラリには、実験的機能の安定化から新機能の追加まで、さまざまな変更と改善が加えられました。

* [安定した符号なし整数型](#stable-unsigned-integer-types)
* [大文字/小文字変換用のロケール非依存の安定版 API](#stable-locale-agnostic-api-for-upper-lowercasing-text)
* [安定した Char から整数への変換 API](#stable-char-to-integer-conversion-api)
* [安定した Path API](#stable-path-api)
* [切り捨て除算（Floored division）と mod 演算子](#floored-division-and-the-mod-operator)
* [Duration API の変更](#duration-api-changes)
* [マルチプラットフォームコードで文字カテゴリを取得する新しい API の導入](#new-api-for-getting-a-char-category-now-available-in-multiplatform-code)
* [新しいコレクション関数 firstNotNullOf()](#new-collections-function-firstnotnullof)
* [String?.toBoolean() の厳格バージョン](#strict-version-of-string-toboolean)

標準ライブラリの変更点について詳しくは、[こちらのブログ記事](https://blog.jetbrains.com/kotlin/2021/04/kotlin-1-5-0-rc-released)を参照してください。

<video src="https://www.youtube.com/v/MyTkiT2I6-8" title="標準ライブラリの新機能"/>

### 安定した符号なし整数型 {id="stable-unsigned-integer-types"}

`UInt`、`ULong`、`UByte`、`UShort` の各符号なし整数型が[安定版（Stable）](components-stability.md)になりました。これらの型に対する演算、範囲（range）、プログレッション（progression）も同様に安定版です。符号なし配列およびその演算はベータ版（Beta）のままとなります。

[符号なし整数型についての詳細はこちら](unsigned-integer-types.md)。

### 大文字/小文字変換用のロケール非依存の安定版 API {id="stable-locale-agnostic-api-for-upper-lowercasing-text"}

本リリースでは、大文字/小文字テキスト変換用の新しいロケール非依存 API が導入されました。これは、ロケールに影響される `toLowerCase()`、`toUpperCase()`、`capitalize()`、`decapitalize()` API 関数の代替手段を提供します。新しい API は、ロケール設定の違いによるエラーを回避するのに役立ちます。

Kotlin 1.5.0 では、以下の完全に[安定（Stable）](components-stability.md)な代替関数が提供されます。

* `String` 関数:

  |**以前のバージョン**|**1.5.0 の代替関数**|
  | --- | --- |
  |`String.toUpperCase()`|`String.uppercase()`|
  |`String.toLowerCase()`|`String.lowercase()`|
  |`String.capitalize()`|`String.replaceFirstChar { it.uppercase() }`|
  |`String.decapitalize()`|`String.replaceFirstChar { it.lowercase() }`|

* `Char` 関数:

  |**以前のバージョン**|**1.5.0 の代替関数**|
  | --- | --- |
  |`Char.toUpperCase()`|`Char.uppercaseChar(): Char`<br/>`Char.uppercase(): String`|
  |`Char.toLowerCase()`|`Char.lowercaseChar(): Char`<br/>`Char.lowercase(): String`|
  |`Char.toTitleCase()`|`Char.titlecaseChar(): Char`<br/>`Char.titlecase(): String`|

> Kotlin/JVM では、明示的な `Locale` パラメータを持つオーバーロードされた `uppercase()`、`lowercase()`、`titlecase()` 関数も利用可能です。
>
{style="note"}

古い API 関数は非推奨としてマークされ、将来のリリースで削除される予定です。

テキスト処理機能に関する変更の完全なリストは、[KEEP](https://github.com/Kotlin/KEEP/blob/master/proposals/stdlib/locale-agnostic-case-conversions.md) を参照してください。

### 安定した Char から整数への変換 API {id="stable-char-to-integer-conversion-api"}

Kotlin 1.5.0 より、新しい文字コード変換（char-to-code）および数字変換（char-to-digit）関数が[安定版（Stable）](components-stability.md)になりました。これらの関数は、類似する文字列から Int への変換と混同されやすかった従来の API 関数を置き換えるものです。

新しい API ではこの命名の混乱を解消し、コードの挙動をより透明で明確なものにしています。

本リリースでは、明確に命名された以下の関数セットに分割された `Char` 変換が導入されています。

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

* `Int` が表す非負の1桁の数値を対応する `Char` 表現に変換する拡張関数:

 ```kotlin
 fun Int.digitToChar(radix: Int): Char
 ```

`Int.toChar()` を除くすべての `Number.toChar()` の実装や、`Char.toInt()` などの数値型への変換用 `Char` 拡張関数を含む古い変換 API は非推奨になりました。

[Char から整数への変換 API についての詳細は KEEP を参照してください](https://github.com/Kotlin/KEEP/blob/master/proposals/stdlib/char-int-conversions.md)。

### 安定した Path API {id="stable-path-api"}

`java.nio.file.Path` の拡張関数を備えた[実験的 Path API](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.io.path/java.nio.file.-path/) が[安定版（Stable）](components-stability.md)になりました。

```kotlin
// div (/) 演算子を使用してパスを構築
val baseDir = Path("/base")
val subDir = baseDir / "subdirectory"

// ディレクトリ内のファイルを一覧表示
val kotlinFiles: List<Path> = Path("/home/user").listDirectoryEntries("*.kt")
```

[Path API についての詳細はこちら](whatsnew1420.md#extensions-for-java-nio-file-path)。

### 切り捨て除算と mod 演算子 {id="floored-division-and-the-mod-operator"}

剰余演算のための新しい演算が標準ライブラリに追加されました。
* `floorDiv()` は[切り捨て除算（floored division）](https://en.wikipedia.org/wiki/Floor_and_ceiling_functions)の結果を返します。これは整数型で利用できます。
* `mod()` は切り捨て除算の余り（_剰余・modulus_）を返します。これはすべての数値型で利用できます。

これらの演算は、既存の[整数の除算](numbers.md#integer-division)や [rem()](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin/-int/rem.html) 関数（または `%` 演算子）とよく似ていますが、負の数に対する動作が異なります。
* `a.floorDiv(b)` は通常の `/` と異なり、結果をより小さい整数に向かって切り捨てる（負の無限大方向への丸め）のに対し、`/` は 0 に近いほうの整数へ切り捨てます（ゼロ方向への切り捨て）。
* `a.mod(b)` は `a` と `a.floorDiv(b) * b` の差です。結果はゼロになるか、`b` と同じ符号を持ちます。一方、`a % b` は異なる符号を持つ場合があります。

```kotlin
fun main() {
//sampleStart
    println("Floored division -5/3: ${(-5).floorDiv(3)}")
    println( "Modulus: ${(-5).mod(3)}")
    
    println("Truncated division -5/3: ${-5 / 3}")
    println( "Remainder: ${-5 % 3}")
//sampleEnd    
}
```
{kotlin-runnable="true" kotlin-min-compiler-version="1.5"}

### Duration API の変更 {id="duration-api-changes"}

> Duration API は[実験的（Experimental）](components-stability.md)です。いつでも削除または変更される可能性があります。
> 評価目的でのみ使用してください。[YouTrack](https://youtrack.jetbrains.com/issues/KT) にてフィードバックをお待ちしております。
>
{style="warning"}

異なる時間単位での期間の量を表す実験的な [Duration](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.time/-duration/) クラスがあります。1.5.0 では、Duration API に以下の変更が加えられました。

* 精度を向上させるため、内部の値表現に `Double` ではなく `Long` を使用するようになりました。
* 特定の時間単位へ `Long` として変換するための新しい API が導入されました。これは `Double` 値を扱う古い API（現在は非推奨）を置き換えるものです。例えば、[`Duration.inWholeMinutes`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.time/-duration/in-whole-minutes.html) は期間の値を `Long` として返し、`Duration.inMinutes` を置き換えます。
* 数値から `Duration` を構築するための新しいコンパニオン関数が追加されました。例えば、[`Duration.seconds(Int)`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.time/-duration/seconds.html) は整数値の秒数を表す `Duration` オブジェクトを作成します。`Int.seconds` などの古い拡張プロパティは非推奨になりました。

```kotlin
import kotlin.time.Duration
import kotlin.time.ExperimentalTime

@ExperimentalTime
fun main() {
//sampleStart
    val duration = Duration.milliseconds(120000)
    println("There are ${duration.inWholeSeconds} seconds in ${duration.inWholeMinutes} minutes")
//sampleEnd
}
```
{validate="false"}

### マルチプラットフォームコードで文字カテゴリを取得する新しい API の導入 {id="new-api-for-getting-a-char-category-now-available-in-multiplatform-code"}

Kotlin 1.5.0 では、マルチプラットフォームプロジェクトにおいて Unicode に従った文字のカテゴリを取得する新しい API が導入されました。いくつかの関数が、すべてのプラットフォームおよび共通コードで利用可能になりました。

文字が文字（letter）か数字（digit）かを判定する関数:
* [`Char.isDigit()`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.text/is-digit.html)
* [`Char.isLetter()`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.text/is-letter.html)
* [`Char.isLetterOrDigit()`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.text/is-letter-or-digit.html)

```kotlin
fun main() {
//sampleStart
    val chars = listOf('a', '1', '+')
    val (letterOrDigitList, notLetterOrDigitList) = chars.partition { it.isLetterOrDigit() }
    println(letterOrDigitList) // [a, 1]
    println(notLetterOrDigitList) // [+]
//sampleEnd    
}
```
{kotlin-runnable="true" kotlin-min-compiler-version="1.5"}

文字の大文字/小文字を判定する関数:
* [`Char.isLowerCase()`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.text/is-lower-case.html)
* [`Char.isUpperCase()`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.text/is-upper-case.html)
* [`Char.isTitleCase()`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.text/is-title-case.html)

```kotlin
fun main() {
//sampleStart
    val chars = listOf('ǅ', 'ǈ', 'ǋ', 'ǲ', '1', 'A', 'a', '+')
    val (titleCases, notTitleCases) = chars.partition { it.isTitleCase() }
    println(titleCases) // [ǅ, ǈ, ǋ, ǲ]
    println(notTitleCases) // [1, A, a, +]
//sampleEnd    
}
```
{kotlin-runnable="true" kotlin-min-compiler-version="1.5"}

その他の関数:
* [`Char.isDefined()`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.text/is-defined.html)
* [`Char.isISOControl()`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.text/is-i-s-o-control.html)

Unicode に従った文字の一般的なカテゴリを示すプロパティ [`Char.category`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.text/category.html) と、その戻り値の型である enum クラス [`CharCategory`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.text/-char-category/) も、マルチプラットフォームプロジェクトで利用できるようになりました。

[文字（characters）についての詳細はこちら](characters.md)。

### 新しいコレクション関数 firstNotNullOf() {id="new-collections-function-firstnotnullof"}

新しい [`firstNotNullOf()`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.collections/first-not-null-of.html) および [`firstNotNullOfOrNull()`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.collections/first-not-null-of-or-null.html) 関数は、[`mapNotNull()`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.collections/map-not-null.html) を [`first()`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.collections/first.html) または [`firstOrNull()`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.collections/first-or-null.html) と組み合わせたものです。
これらは元のコレクションをカスタムセレクター関数でマッピングし、最初の非 null 値を返します。そのような値が存在しない場合、`firstNotNullOf()` は例外をスローし、`firstNotNullOfOrNull()` は null を返します。

```kotlin
fun main() {
//sampleStart
    val data = listOf("Kotlin", "1.5")
    println(data.firstNotNullOf(String::toDoubleOrNull))
    println(data.firstNotNullOfOrNull(String::toIntOrNull))
//sampleEnd
}
```
{kotlin-runnable="true" kotlin-min-compiler-version="1.5"}

### String?.toBoolean() の厳格バージョン {id="strict-version-of-string-toboolean"}

既存の [String?.toBoolean()](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.text/to-boolean.html) の大文字と小文字を区別する厳格なバージョンとして、2つの新しい関数が導入されました。
* [`String.toBooleanStrict()`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.text/to-boolean-strict.html) は、リテラル `true` および `false` 以外のすべての入力に対して例外をスローします。
* [`String.toBooleanStrictOrNull()`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.text/to-boolean-strict-or-null.html) は、リテラル `true` および `false` 以外のすべての入力に対して null を返します。

```kotlin
fun main() {
//sampleStart
    println("true".toBooleanStrict())
    println("1".toBooleanStrictOrNull())
    // println("1".toBooleanStrict()) // Exception
//sampleEnd    
}
```
{kotlin-runnable="true" kotlin-min-compiler-version="1.5"}

## kotlin-test ライブラリ {id="kotlin-test-library"}
[kotlin-test](https://kotlinlang.org/api/latest/kotlin.test/) ライブラリにはいくつかの新機能が導入されています。
* [マルチプラットフォームプロジェクトにおけるテスト依存関係の使用の簡素化](#simplified-test-dependencies-usage-in-multiplatform-projects)
* [Kotlin/JVM ソースセット用のテストフレームワークの自動選択](#automatic-selection-of-a-testing-framework-for-kotlin-jvm-source-sets)
* [アサーション関数のアップデート](#assertion-function-updates)

### マルチプラットフォームプロジェクトにおけるテスト依存関係の使用の簡素化 {id="simplified-test-dependencies-usage-in-multiplatform-projects"}

`kotlin-test` 依存関係を使用することで `commonTest` ソースセットにテスト用の依存関係を追加できるようになり、Gradle プラグインが各テストソースセットに対応するプラットフォーム依存関係を自動的に推論します。
* JVM ソースセット用には `kotlin-test-junit`（[Kotlin/JVM ソースセット用のテストフレームワークの自動選択](#automatic-selection-of-a-testing-framework-for-kotlin-jvm-source-sets)を参照）
* Kotlin/JS ソースセット用には `kotlin-test-js`
* 共通ソースセット用には `kotlin-test-common` および `kotlin-test-annotations-common`
* Kotlin/Native ソースセット用の追加成果物はありません

さらに、共有ソースセットやプラットフォーム固有のソースセットでも `kotlin-test` 依存関係を使用できます。

明示的な依存関係を設定した既存の kotlin-test の構成は、Gradle と Maven の両方で引き続き機能します。

[テストライブラリへの依存関係の設定](gradle-configure-project.md#set-dependencies-on-test-libraries)について詳しくはこちらを参照してください。

### Kotlin/JVM ソースセット用のテストフレームワークの自動選択 {id="automatic-selection-of-a-testing-framework-for-kotlin-jvm-source-sets"}

Gradle プラグインがテストフレームワークへの依存関係を自動的に選択して追加するようになりました。共通ソースセットに依存関係 `kotlin-test` を追加するだけで済みます。

Gradle はデフォルトで JUnit 4 を使用します。そのため、`kotlin("test")` の依存関係は JUnit 4 向けのバリアント、すなわち `kotlin-test-junit` に解決されます。

<tabs group="build-script">
<tab title="Kotlin" group-key="kotlin">

```kotlin
kotlin {
    sourceSets {
        val commonTest by getting {
            dependencies {
                implementation(kotlin("test")) // これにより JUnit 4 への依存関係が
                                               // 推移的に取り込まれます
            }
        }
    }
}
```

</tab>
<tab title="Groovy" group-key="groovy">

```groovy
kotlin {
    sourceSets {
        commonTest {
            dependencies {
                implementation kotlin("test") // これにより JUnit 4 への依存関係が
                                              // 推移的に取り込まれます
            }
        }
    }
}
```

</tab>
</tabs>

テストタスク内で [`useJUnitPlatform()`](https://docs.gradle.org/current/javadoc/org/gradle/api/tasks/testing/Test.html#useJUnitPlatform) または [`useTestNG()`](https://docs.gradle.org/current/javadoc/org/gradle/api/tasks/testing/Test.html#useTestNG) を呼び出すことで、JUnit 5 または TestNG を選択できます。

```groovy
tasks {
    test {
        // TestNG のサポートを有効化
        useTestNG()
        // または
        // JUnit Platform (JUnit 5) のサポートを有効化
        useJUnitPlatform()
    }
}
```

プロジェクトの `gradle.properties` に `kotlin.test.infer.jvm.variant=false` という行を追加することで、テストフレームワークの自動選択を無効にできます。

[テストライブラリへの依存関係の設定](gradle-configure-project.md#set-dependencies-on-test-libraries)について詳しくはこちらを参照してください。

### アサーション関数のアップデート {id="assertion-function-updates"}

本リリースでは、新しいアサーション関数が追加され、既存の関数も改善されました。

`kotlin-test` ライブラリに以下の機能が追加されました。

* **値の型のチェック**

  値の型をチェックするために新しい `assertIs<T>` および `assertIsNot<T>` を使用できます。

  ```kotlin
  @Test
  fun testFunction() {
      val s: Any = "test"
      assertIs<String>(s)  // アサーションに失敗した場合、s の実際の型を示す AssertionError をスロー
      // assertIs のコントラクトにより、s.length を出力できるようになる
      println("${s.length}")
  }
  ```

  型消去のため、次の例におけるこのアサート関数は `value` が `List` 型であるかどうかのみをチェックし、特定の `String` 要素型のリストであるかどうかはチェックしません: `assertIs<List<String>>(value)`。

* **配列、シーケンス、および任意の反復可能オブジェクトに対するコンテナ内容の比較**

  [構造的一致（structural equality）](equality.md#structural-equality)を実装していないさまざまなコレクションの内容を比較するための、オーバーロードされた新しい `assertContentEquals()` 関数群が追加されました。

  ```kotlin
  @Test
  fun test() {
      val expectedArray = arrayOf(1, 2, 3)
      val actualArray = Array(3) { it + 1 }
      assertContentEquals(expectedArray, actualArray)
  }
  ```

* **`Double` および `Float` 数値用の `assertEquals()` と `assertNotEquals()` の新しいオーバーロード**

  2つの `Double` または `Float` の数値を絶対精度で比較できるようにする `assertEquals()` 関数の新しいオーバーロードが追加されました。精度値は関数の第3パラメータとして指定します。

  ```kotlin
   @Test
  fun test() {
      val x = sin(PI)

      // 精度パラメータ
      val tolerance = 0.000001

      assertEquals(0.0, x, tolerance)
  }
  ```

* **コレクションと要素の内容をチェックするための新しい関数**

  `assertContains()` 関数を使用して、コレクションや要素に特定の内容が含まれているかどうかをチェックできるようになりました。
  この関数は、Kotlin のコレクションや、`IntRange`、`String` などの `contains()` 演算子を持つ要素で使用できます。

  ```kotlin
  @Test
  fun test() {
      val sampleList = listOf<String>("sample", "sample2")
      val sampleString = "sample"
      assertContains(sampleList, sampleString)  // コレクション内の要素
      assertContains(sampleString, "amp")       // 文字列内の部分文字列
  }
  ```

* **`assertTrue()`、`assertFalse()`、`expect()` 関数がインライン化**

  今後、これらはインライン関数として使用できるため、ラムダ式内で[中断関数（suspend functions）](composing-suspending-functions.md)を呼び出すことが可能になります。

  ```kotlin
  @Test
  fun test() = runBlocking<Unit> {
      val deferred = async { "Kotlin is nice" }
      assertTrue("Kotlin substring should be present") {
          deferred.await() .contains("Kotlin")
      }
  }
  ```

## kotlinx ライブラリ {id="kotlinx-libraries"}

Kotlin 1.5.0 のリリースに伴い、kotlinx ライブラリの新しいバージョンもリリースされます。
* `kotlinx.coroutines` [1.5.0-RC](#coroutines-1-5-0-rc)
* `kotlinx.serialization` [1.2.1](#serialization-1-2-1)
* `kotlinx-datetime` [0.2.0](#datetime-0-2-0)

### Coroutines 1.5.0-RC {id="coroutines-1-5-0-rc"}

`kotlinx.coroutines` [1.5.0-RC](https://github.com/Kotlin/kotlinx.coroutines/releases/tag/1.5.0-RC) では以下が提供されます。
* [新しい Channels API](channels.md)
* 安定したリアクティブ統合
* その他多数

Kotlin 1.5.0 以降、[実験的コルーチン](whatsnew14.md#exclusion-of-the-deprecated-experimental-coroutines)は無効化され、`-Xcoroutines=experimental` フラグはサポートされなくなりました。

詳細については、[チェンジログ](https://github.com/Kotlin/kotlinx.coroutines/releases/tag/1.5.0-RC)および [`kotlinx.coroutines` 1.5.0 リリースのブログ記事](https://blog.jetbrains.com/kotlin/2021/05/kotlin-coroutines-1-5-0-released/)を参照してください。

<video src="https://www.youtube.com/v/EVLnWOcR0is" title="kotlinx.coroutines 1.5.0"/>

### Serialization 1.2.1 {id="serialization-1-2-1"}

`kotlinx.serialization` [1.2.1](https://github.com/Kotlin/kotlinx.serialization/releases/tag/v1.2.1) では以下が提供されます。
* JSON シリアライゼーションのパフォーマンス向上
* JSON シリアライゼーションにおける複数名のサポート
* `@Serializable` クラスからの実験的な .proto スキーマ生成
* その他多数

詳細については、[チェンジログ](https://github.com/Kotlin/kotlinx.serialization/releases/tag/v1.2.1)および [`kotlinx.serialization` 1.2.1 リリースのブログ記事](https://blog.jetbrains.com/kotlin/2021/05/kotlinx-serialization-1-2-released/)を参照してください。

<video src="https://www.youtube.com/v/698I_AH8h6s" title="kotlinx.serialization 1.2.1"/>

### dateTime 0.2.0 {id="datetime-0-2-0"}

`kotlinx-datetime` [0.2.0](https://github.com/Kotlin/kotlinx-datetime/releases/tag/v0.2.0) では以下が提供されます。
* `@Serializable` な Datetime オブジェクト
* `DateTimePeriod` と `DatePeriod` の正規化された API
* その他多数

詳細については、[チェンジログ](https://github.com/Kotlin/kotlinx-datetime/releases/tag/v0.2.0)および [`kotlinx-datetime` 0.2.0 リリースのブログ記事](https://blog.jetbrains.com/kotlin/2021/05/kotlinx-datetime-0-2-0-is-out/)を参照してください。

## Kotlin 1.5.0 への移行 {id="migrating-to-kotlin-1-5-0"}

IntelliJ IDEA および Android Studio では、利用可能になり次第、Kotlin プラグインを 1.5.0 にアップデートするよう提案されます。

既存のプロジェクトを Kotlin 1.5.0 に移行するには、Kotlin のバージョンを `1.5.0` に変更し、Gradle または Maven プロジェクトを再インポートするだけです。[Kotlin 1.5.0 へのアップデート方法についての詳細はこちら](releases.md#update-to-a-new-kotlin-version)。

Kotlin 1.5.0 で新規プロジェクトを開始するには、Kotlin プラグインを更新し、**File** | **New** | **Project** からプロジェクトウィザードを実行してください。

新しいコマンドラインコンパイラは、[GitHub のリリースページ](https://github.com/JetBrains/kotlin/releases/tag/v1.5.0)からダウンロードできます。

Kotlin 1.5.0 はフィーチャーリリースであるため、言語に互換性のない変更がもたらされる可能性があります。そのような変更の詳細なリストについては、[Kotlin 1.5 互換性ガイド](compatibility-guide-15.md)を参照してください。