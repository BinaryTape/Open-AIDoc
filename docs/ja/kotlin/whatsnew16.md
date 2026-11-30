[//]: # (title: Kotlin 1.6.0 の新機能)

<web-summary>新しい言語機能、Kotlin Multiplatform、JVM、Native、JS へのアップデート、Gradle および Maven のビルドツールサポートを網羅した Kotlin 1.6.0 リリースノートをお読みください。</web-summary>

_[リリース日: 2021年11月16日](releases.md#release-history)_

Kotlin 1.6.0 では、新しい言語機能、既存機能の最適化と改善、そして Kotlin 標準ライブラリへの多数の改善が導入されています。

変更点の概要は、[リリースのブログ記事](https://blog.jetbrains.com/kotlin/2021/11/kotlin-1-6-0-is-released/)でも確認できます。

> Kotlin のリリースサイクルに関する情報は、[Kotlin のリリースプロセス](releases.md)を参照してください。
>
{style="tip"}

## 言語 (Language) {id="language"}

Kotlin 1.6.0 では、前回の 1.5.30 リリースでプレビューとして導入されたいくつかの言語機能が安定化（Stable）しました。
* [enum、sealed、Boolean を対象とする網羅的な when 文の安定化](#stable-exhaustive-when-statements-for-enum-sealed-and-boolean-subjects)
* [スーパータイプとしての中断関数の安定化](#stable-suspending-functions-as-supertypes)
* [suspend 変換の安定化](#stable-suspend-conversions)
* [アノテーションクラスのインスタンス化の安定化](#stable-instantiation-of-annotation-classes)

また、さまざまな型推論の改善やクラスの型パラメータに対するアノテーションのサポートも含まれています。
* [再帰的ジェネリック型の型推論の改善](#improved-type-inference-for-recursive-generic-types)
* [ビルダー推論の変更](#changes-to-builder-inference)
* [クラスの型パラメータに対するアノテーションのサポート](#support-for-annotations-on-class-type-parameters)

### enum、sealed、Boolean を対象とする網羅的な when 文の安定化 {id="stable-exhaustive-when-statements-for-enum-sealed-and-boolean-subjects"}

_網羅的（exhaustive）_ な [`when`](control-flow.md#when-expressions-and-statements) 文とは、対象の取り得るすべての型や値に対する分岐、あるいは一部の型に加えて `else` 分岐を含んでいるものです。起こり得るすべてのケースを網羅するため、コードがより安全になります。

`when` 式との挙動の一貫性を持たせるため、網羅的でない `when` 文は近日中に禁止される予定です。
スムーズな移行を実現するため、Kotlin 1.6.0 では enum、sealed、または Boolean を対象とする網羅的でない `when` 文に対して警告を出力します。
これらの警告は将来のリリースでエラーになります。

```kotlin
sealed class Contact {
    data class PhoneCall(val number: String) : Contact()
    data class TextMessage(val number: String) : Contact()
}

fun Contact.messageCost(): Int =
    when(this) { // エラー: 'when' 式は網羅的でなければなりません
        is Contact.PhoneCall -> 42
    }

fun sendMessage(contact: Contact, message: String) {
    // 1.6.0 以降

    // 警告: Boolean に対する網羅的でない 'when' 文は 1.7 で禁止されます。
    // 代わりに 'false' 分岐または 'else' 分岐を追加してください
    when(message.isEmpty()) {
        true -> return
    }
    // 警告: sealed クラス/インターフェースに対する網羅的でない 'when' 文は 1.7 で禁止されます。
    // 代わりに 'is TextMessage' 分岐または 'else' 分岐を追加してください
    when(contact) {
        is Contact.PhoneCall -> TODO()
    }
}
```

この変更とその影響についての詳細は、[こちらの YouTrack チケット](https://youtrack.jetbrains.com/issue/KT-47709)を参照してください。

### スーパータイプとしての中断関数の安定化 {id="stable-suspending-functions-as-supertypes"}

Kotlin 1.6.0 で中断関数型（suspending functional types）の実装が[安定（Stable）](components-stability.md)になりました。
プレビューは [1.5.30 で利用可能](whatsnew1530.md#suspending-functions-as-supertypes)でした。

この機能は、Kotlin コルーチンを使用し、中断関数型を受け取る API を設計する際に役立ちます。
中断関数型を実装した独立したクラスに期待する振る舞いをカプセル化することで、コードを整理できるようになりました。

```kotlin
class MyClickAction : suspend () -> Unit {
    override suspend fun invoke() { TODO() }
}

fun launchOnClick(action: suspend () -> Unit) {}
```

以前はラムダや中断関数の参照しか許可されていなかった場所で、このクラスのインスタンスを使用できます: `launchOnClick(MyClickAction())`。

現在、実装上の理由により2つの制限事項があります:
* スーパータイプのリストで、通常の関数型と中断関数型を混在させることはできません。
* 複数の中断関数型をスーパータイプとして使用することはできません。

### suspend 変換の安定化 {id="stable-suspend-conversions"}

Kotlin 1.6.0 では、通常の関数型から中断関数型への[安定（Stable）](components-stability.md)した変換が導入されました。
1.4.0 以降、この機能は関数リテラルと呼び出し可能参照（callable references）をサポートしていました。
1.6.0 では、あらゆる形式の式で動作するようになりました。呼び出し引数として、中断関数型が期待される場所に、適切な通常の関数型の任意の式を渡すことができます。
コンパイラは暗黙的な変換を自動的に実行します。

```kotlin
fun getSuspending(suspending: suspend () -> Unit) {}

fun suspending() {}

fun test(regular: () -> Unit) {
    getSuspending { }           // OK
    getSuspending(::suspending) // OK
    getSuspending(regular)      // OK
}
```

### アノテーションクラスのインスタンス化の安定化 {id="stable-instantiation-of-annotation-classes"}

Kotlin 1.5.30 では、JVM プラットフォーム向けにアノテーションクラスのインスタンス化の実験的サポートが[導入されました](whatsnew1530.md#instantiation-of-annotation-classes)。
1.6.0 では、この機能が Kotlin/JVM と Kotlin/JS の両方でデフォルトで使用可能になりました。

アノテーションクラスのインスタンス化に関する詳細は、[この KEEP](https://github.com/Kotlin/KEEP/blob/master/proposals/annotation-instantiation.md) を参照してください。

### 再帰的ジェネリック型の型推論の改善 {id="improved-type-inference-for-recursive-generic-types"}

Kotlin 1.5.30 では、再帰的ジェネリック型（recursive generic types）に対する型推論の改善が導入され、対応する型パラメータの上限境界（upper bounds）のみに基づいて型引数を推論できるようになりました。
この改善はコンパイラオプション経由で利用可能でしたが、バージョン 1.6.0 以降ではデフォルトで有効になります。

```kotlin
// 1.5.30 より前
val containerA = PostgreSQLContainer<Nothing>(DockerImageName.parse("postgres:13-alpine")).apply {
  withDatabaseName("db")
  withUsername("user")
  withPassword("password")
  withInitScript("sql/schema.sql")
}

// 1.5.30 でコンパイラオプションを指定した場合、または 1.6.0 以降デフォルト
val containerB = PostgreSQLContainer(DockerImageName.parse("postgres:13-alpine"))
  .withDatabaseName("db")
  .withUsername("user")
  .withPassword("password")
  .withInitScript("sql/schema.sql")
```

### ビルダー推論の変更 {id="changes-to-builder-inference"}

ビルダー推論（Builder inference）は、ジェネリックなビルダー関数を呼び出す際に役立つ型推論の一種です。ラムダ引数内の呼び出しから得られる型情報を利用して、呼び出しの型引数を推論できます。

完全なビルダー推論の安定化に向けて、複数の変更を行っています。1.6.0 以降:
* [1.5.30 で導入された](whatsnew1530.md#eliminating-builder-inference-restrictions) `-Xunrestricted-builder-inference` コンパイラオプションを指定することなく、ビルダーラムダ内でまだ推論されていない型のインスタンスを返す呼び出しを行うことができます。
* `-Xenable-builder-inference` を指定することで、[`@BuilderInference`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin/-builder-inference/) アノテーションを付与せずに独自のビルダーを記述できます。

    > これらのビルダーの利用側でも、同じ `-Xenable-builder-inference` コンパイラオプションを指定する必要があることに注意してください。
    >
    {style="warning"}

* `-Xenable-builder-inference` を指定すると、通常の型推論で型に関する十分な情報が得られない場合に、ビルダー推論が自動的に有効になります。

[カスタムジェネリックビルダーの作成方法を学ぶ](using-builders-with-builder-inference.md)。

### クラスの型パラメータに対するアノテーションのサポート {id="support-for-annotations-on-class-type-parameters"}

クラスの型パラメータに対するアノテーションのサポートは以下のようになります:

```kotlin
@Target(AnnotationTarget.TYPE_PARAMETER)
annotation class BoxContent

class Box<@BoxContent T> {}
```

すべての型パラメータに対するアノテーションは JVM バイトコードに出力されるため、アノテーションプロセッサがそれらを利用できます。

動機となったユースケースについては、こちらの [YouTrack チケット](https://youtrack.jetbrains.com/issue/KT-43714) をお読みください。

[アノテーション](annotations.md)についての詳細はこちらをご覧ください。

## 過去の API バージョンの長期サポート {id="supporting-previous-api-versions-for-a-longer-period"}

Kotlin 1.6.0 より、現在の安定版に加えて、これまでの2つではなく3つ前までの API バージョンに対する開発をサポートします。現在は、バージョン 1.3、1.4、1.5、および 1.6 をサポートしています。

## Kotlin/JVM {id="kotlin-jvm"}

Kotlin/JVM では、1.6.0 より、JVM 17 に対応するバイトコードバージョンのクラスを生成できるようになりました。また、ロードマップに記載されていた委譲プロパティの最適化や反復可能アノテーション（Repeatable annotations）も新しい言語バージョンに含まれています。
* [1.8 JVM ターゲット向けのランタイムリテンションを持つ反復可能アノテーション](#repeatable-annotations-with-runtime-retention-for-1-8-jvm-target)
* [指定された KProperty インスタンスの get/set を呼び出す委譲プロパティの最適化](#optimize-delegated-properties-which-call-get-set-on-the-given-kproperty-instance)

### 1.8 JVM ターゲット向けのランタイムリテンションを持つ反復可能アノテーション {id="repeatable-annotations-with-runtime-retention-for-1-8-jvm-target"}

Java 8 では、単一のコード要素に複数回適用できる[反復可能アノテーション（repeatable annotations）](https://docs.oracle.com/javase/tutorial/java/annotations/repeating.html)が導入されました。
この機能には、Java コード内に2つの宣言が存在する必要があります。[`@java.lang.annotation.Repeatable`](https://docs.oracle.com/javase/8/docs/api/java/lang/annotation/Repeatable.html) でマークされた反復可能アノテーション自体と、その値を保持するコンテナアノテーション（containing annotation）です。

Kotlin にも反復可能アノテーションがありますが、反復可能にするために必要なのはアノテーション宣言に [`@kotlin.annotation.Repeatable`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.annotation/-repeatable/) が付いていることだけです。
1.6.0 より前では、この機能は `SOURCE` リテンションしかサポートしておらず、Java の反復可能アノテーションとの互換性はありませんでした。
Kotlin 1.6.0 はこれらの制限を取り除きました。`@kotlin.annotation.Repeatable` は任意のリテンションを受け入れるようになり、Kotlin と Java の両方でアノテーションを反復可能にします。
また、Java の反復可能アノテーションも Kotlin 側からサポートされるようになりました。

コンテナアノテーションを宣言することもできますが、必須ではありません。例えば:
* アノテーション `@Tag` に `@kotlin.annotation.Repeatable` が付いている場合、Kotlin コンパイラは自動的に `@Tag.Container` という名前でコンテナアノテーションクラスを生成します:

    ```kotlin
    @Repeatable 
    annotation class Tag(val name: String)

    // コンパイラはコンテナアノテーション @Tag.Container を生成します
    ```

* コンテナアノテーションにカスタム名を設定するには、[`@kotlin.jvm.JvmRepeatable`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.jvm/-jvmrepeatable/) メタアノテーションを適用し、明示的に宣言したコンテナアノテーションクラスを引数として渡します:

    ```kotlin
    @JvmRepeatable(Tags::class)
    annotation class Tag(val name: String)
    
    annotation class Tags(val value: Array<Tag>)
    ```

Kotlin リフレクションは、新しい関数 [`KAnnotatedElement.findAnnotations()`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.reflect.full/find-annotations.html) を介して、Kotlin と Java の両方の反復可能アノテーションをサポートするようになりました。

Kotlin の反復可能アノテーションについての詳細は、[この KEEP](https://github.com/Kotlin/KEEP/blob/master/proposals/repeatable-annotations.md) を参照してください。

### 指定された KProperty インスタンスの get/set を呼び出す委譲プロパティの最適化 {id="optimize-delegated-properties-which-call-get-set-on-the-given-kproperty-instance"}

`$delegate` フィールドを省略し、参照されるプロパティへの直接アクセスを生成することで、生成される JVM バイトコードを最適化しました。

例えば、次のコードにおいて:

```kotlin
class Box<T> {
    private var impl: T = ...

    var content: T by ::impl
}
```

Kotlin はもはや `content$delegate` フィールドを生成しません。
`content` 変数のプロパティアクセサは `impl` 変数を直接呼び出し、委譲プロパティの `getValue`/`setValue` 演算子をスキップするため、[`KProperty`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.reflect/-k-property/index.html) 型のプロパティ参照オブジェクトが不要になります。

実装してくれた Google の同僚に感謝します！

[委譲プロパティ](delegated-properties.md)についてさらに詳しく知る。

## Kotlin/Native {id="kotlin-native"}

Kotlin/Native には複数の改善とコンポーネントのアップデートが導入されており、その一部はプレビュー段階です。
* [新しいメモリマネージャーのプレビュー](#preview-of-the-new-memory-manager)
* [Xcode 13 のサポート](#support-for-xcode-13)
* [任意のホストでの Windows ターゲットのコンパイル](#compilation-of-windows-targets-on-any-host)
* [LLVM およびリンカーのアップデート](#llvm-and-linker-updates)
* [パフォーマンスの向上](#performance-improvements)
* [JVM および JS IR バックエンドとのコンパイラプラグイン ABI の統一](#unified-compiler-plugin-abi-with-jvm-and-js-ir-backends)
* [klib リンケージ失敗時の詳細なエラーメッセージ](#detailed-error-messages-for-klib-linkage-failures)
* [刷新された未処理例外ハンドリング API](#reworked-unhandled-exception-handling-api)

### 新しいメモリマネージャーのプレビュー {id="preview-of-the-new-memory-manager"}

> 新しい Kotlin/Native メモリマネージャーは[実験的（Experimental）](components-stability.md)です。
> いつでも廃止または変更される可能性があります。オプトインが必要です（詳細は下記参照）。評価目的でのみ使用してください。
> [YouTrack](https://youtrack.jetbrains.com/issue/KT-48525) でのフィードバックをお待ちしております。
>
{style="warning"}

Kotlin 1.6.0 では、新しい Kotlin/Native メモリマネージャーの開発プレビューを試すことができます。
これにより、JVM と Native プラットフォーム間の違いを解消し、マルチプラットフォームプロジェクトで一貫した開発者体験を提供することに一歩近づきます。

注目すべき変更点の1つは、Kotlin/JVM と同様のトップレベルプロパティの遅延初期化です。トップレベルプロパティは、同じファイルのトップレベルプロパティまたは関数に初めてアクセスされたときに初期化されます。
このモードには、冗長な初期化チェックを排除するグローバルなプロシージャ間最適化（リリースバイナリでのみ有効）も含まれています。

最近、新しいメモリマネージャーに関する[ブログ記事](https://blog.jetbrains.com/kotlin/2021/08/try-the-new-kotlin-native-memory-manager-development-preview/)を公開しました。
新しいメモリマネージャーの現在の状況やデモプロジェクトについて読むか、ご自身で試すためにすぐに[移行手順](https://github.com/JetBrains/kotlin/blob/master/kotlin-native/NEW_MM.md)に進んでください。
プロジェクトで新しいメモリマネージャーがどのように動作するか確認し、課題トラッカーの [YouTrack](https://youtrack.jetbrains.com/issue/KT-48525) でフィードバックを共有してください。

### Xcode 13 のサポート {id="support-for-xcode-13"}

Kotlin/Native 1.6.0 は、最新バージョンの Xcode である Xcode 13 をサポートしています。遠慮なく Xcode をアップデートし、Apple オペレーティングシステム向けの Kotlin プロジェクトでの作業を続けてください。

> Xcode 13 で追加された新しいライブラリは Kotlin 1.6.0 ではまだ使用できませんが、今後のバージョンでサポートを追加する予定です。
>
{style="note"}

### 任意のホストでの Windows ターゲットのコンパイル {id="compilation-of-windows-targets-on-any-host"}

1.6.0 より、Windows ターゲットの `mingwX64` および `mingwX86` をコンパイルするために Windows ホストを用意する必要がなくなりました。Kotlin/Native をサポートする任意のホストでコンパイルできます。

### LLVM およびリンカーのアップデート {id="llvm-and-linker-updates"}

Kotlin/Native が内部で使用している LLVM 依存関係を再構築しました。これにより、以下のようなさまざまなメリットがもたらされます:
* LLVM バージョンを 11.1.0 にアップデート。
* 依存関係サイズの縮小。例えば macOS では、前のバージョンの約 1200 MB から約 300 MB になりました。
* 現代の Linux ディストリビューションでは利用できない [`ncurses5` ライブラリへの依存関係を除外](https://youtrack.jetbrains.com/issue/KT-42693)。

LLVM のアップデートに加えて、Kotlin/Native は MinGW ターゲットに対して [LLD](https://lld.llvm.org/) リンカー（LLVM プロジェクトのリンカー）を使用するようになりました。
これにより、以前使用されていた ld.bfd リンカーに対してさまざまな利点が得られ、生成されるバイナリの実行時パフォーマンスの向上や MinGW ターゲットのコンパイラキャッシュのサポートが可能になります。
なお、LLD は [DLL リンク用のインポートライブラリを必要とします](whatsnew1530.md#deprecation-of-linkage-against-dlls-without-import-libraries-for-mingw-targets)。
詳細は[こちらの Stack Overflow スレッド](https://stackoverflow.com/questions/3573475/how-does-the-import-library-work-details/3573527/#3573527)をご覧ください。

### パフォーマンスの向上 {id="performance-improvements"}

Kotlin/Native 1.6.0 は以下のパフォーマンス向上を提供します:

* コンパイル時間: `linuxX64` および `iosArm64` ターゲットでコンパイラキャッシュがデフォルトで有効になりました。
これにより、デバッグモードでのほとんどのコンパイルが高速化されます（初回のコンパイルを除く）。測定では、テストプロジェクトで約 200% の速度向上が見られました。
コンパイラキャッシュは Kotlin 1.5.0 以降、[追加の Gradle プロパティ](whatsnew15.md#performance-improvements)を指定することでこれらのターゲットで利用可能でしたが、それらは削除して構いません。
* 実行時: 生成される LLVM コードの最適化により、`for` ループによる配列の反復処理が最大 12% 高速化されました。

### JVM および JS IR バックエンドとのコンパイラプラグイン ABI の統一 {id="unified-compiler-plugin-abi-with-jvm-and-js-ir-backends"}

> Kotlin/Native 向けに共通 IR コンパイラプラグイン ABI を使用するオプションは[実験的（Experimental）](components-stability.md)です。
> いつでも廃止または変更される可能性があります。オプトインが必要です（詳細は下記参照）。評価目的でのみ使用してください。
> [YouTrack](https://youtrack.jetbrains.com/issue/KT-48595) でのフィードバックをお待ちしております。
>
{style="warning"}

以前のバージョンでは、ABI の違いにより、コンパイラプラグインの作成者は Kotlin/Native 用に個別の成果物（アーティファクト）を提供する必要がありました。

1.6.0 より、Kotlin Multiplatform Gradle プラグインは、Kotlin/Native に対して組み込みコンパイラ jar（JVM および JS IR バックエンドで使用されているもの）を使用できるようになりました。
これにより、Native およびその他のサポートされているプラットフォームで同一のコンパイラプラグイン成果物を使用できるようになるため、コンパイラプラグイン開発体験の統一に向けた一歩となります。

これはプレビューバージョンであり、オプトインが必要です。
Kotlin/Native 向けに汎用のコンパイラプラグイン成果物の使用を開始するには、`gradle.properties` に `kotlin.native.useEmbeddableCompilerJar=true` という行を追加してください。

将来的には Kotlin/Native でもデフォルトで組み込みコンパイラ jar を使用することを計画しているため、このプレビューがどのように機能したかをお知らせいただくことが非常に重要です。

コンパイラプラグインの作成者の方は、ぜひこのモードを試してプラグインで動作するかどうか確認してください。
プラグインの構造によっては、移行手順が必要になる場合があることに注意してください。移行手順については [こちらの YouTrack 課題](https://youtrack.jetbrains.com/issue/KT-48595) を参照し、コメントでフィードバックを残してください。

### klib リンケージ失敗時の詳細なエラーメッセージ {id="detailed-error-messages-for-klib-linkage-failures"}

Kotlin/Native コンパイラは、klib のリンクエラーに関する詳細なエラーメッセージを提供するようになりました。
メッセージには明確なエラーの説明が含まれるようになり、考えられる原因や修正方法に関する情報も含まれるようになりました。

例:
* 1.5.30:

    ```text
    e: java.lang.IllegalStateException: IrTypeAliasSymbol expected: Unbound public symbol for public kotlinx.coroutines/CancellationException|null[0]
    <stack trace>
    ```

* 1.6.0:

    ```text
    e: The symbol of unexpected type encountered during IR deserialization: IrClassPublicSymbolImpl, kotlinx.coroutines/CancellationException|null[0].
    IrTypeAliasSymbol is expected.
    
    This could happen if there are two libraries, where one library was compiled against the different version of the other library than the one currently used in the project.
    Please check that the project configuration is correct and has consistent versions of dependencies.
    
    The list of libraries that depend on "org.jetbrains.kotlinx:kotlinx-coroutines-core (org.jetbrains.kotlinx:kotlinx-coroutines-core-macosx64)" and may lead to conflicts:
    <list of libraries and potential version mismatches>
    
    Project dependencies:
    <dependencies tree>
    ```

### 刷新された未処理例外ハンドリング API {id="reworked-unhandled-exception-handling-api"}

Kotlin/Native ランタイム全体での未処理の例外の処理を統一し、`kotlinx.coroutines` などのカスタム実行環境で使用できるように、デフォルトの処理を関数 `processUnhandledException(throwable: Throwable)` として公開しました。
この処理は、`Worker.executeAfter()` での操作から抜け出た例外にも適用されますが、新しい[メモリマネージャー](#preview-of-the-new-memory-manager)でのみ有効です。

API の改善は、`setUnhandledExceptionHook()` で設定されたフックにも影響しました。以前は、Kotlin/Native ランタイムが未処理の例外でフックを呼び出すと、そのようなフックはリセットされ、プログラムはその後常に直ちに終了していました。
現在では、これらのフックを複数回使用できるようになりました。未処理の例外が発生したときに常にプログラムを終了させたい場合は、未処理例外フックを設定しない（`setUnhandledExceptionHook()` を呼び出さない）か、フックの最後で必ず `terminateWithUnhandledException()` を呼び出すようにしてください。
これにより、サードパーティのクラッシュレポートサービス（Firebase Crashlytics など）に例外を送信してからプログラムを終了させることができます。
`main()` から抜け出た例外や相互運用（interop）の境界を越える例外は、フックが `terminateWithUnhandledException()` を呼び出さなかった場合でも、常にプログラムを終了させます。

## Kotlin/JS {id="kotlin-js"}

Kotlin/JS コンパイラの IR バックエンドの安定化作業を継続して進めています。
Kotlin/JS に [Node.js と Yarn のダウンロードを無効化するオプション](#option-to-use-pre-installed-node-js-and-yarn) が追加されました。

### 事前インストールされた Node.js と Yarn を使用するオプション {id="option-to-use-pre-installed-node-js-and-yarn"}

Kotlin/JS プロジェクトのビルド時に Node.js と Yarn のダウンロードを無効にし、ホストにすでにインストールされているインスタンスを使用できるようになりました。
これは、CI サーバーなど、インターネット接続のないサーバー上でビルドする場合に便利です。

外部コンポーネントのダウンロードを無効にするには、`build.gradle(.kts)` に以下の行を追加します:

* Yarn:

    <tabs group="build-script">
    <tab title="Kotlin" group-key="kotlin">
    
    ```kotlin
    rootProject.plugins.withType<org.jetbrains.kotlin.gradle.targets.js.yarn.YarnPlugin> {
        rootProject.the<org.jetbrains.kotlin.gradle.targets.js.yarn.YarnRootExtension>().download = false // デフォルトの動作にする場合は true
    }
    ```
    
    </tab>
    <tab title="Groovy" group-key="groovy">
    
    ```groovy
    rootProject.plugins.withType(org.jetbrains.kotlin.gradle.targets.js.yarn.YarnPlugin) {
        rootProject.extensions.getByType(org.jetbrains.kotlin.gradle.targets.js.yarn.YarnRootExtension).download = false
    }
    ```
    
    </tab>
    </tabs>

* Node.js:

    <tabs group="build-script">
    <tab title="Kotlin" group-key="kotlin">
    
    ```kotlin
    rootProject.plugins.withType<org.jetbrains.kotlin.gradle.targets.js.nodejs.NodeJsRootPlugin> {
        rootProject.the<org.jetbrains.kotlin.gradle.targets.js.nodejs.NodeJsRootExtension>().download = false // デフォルトの動作にする場合は true
    }
     
    ```
    
    </tab>
    <tab title="Groovy" group-key="groovy">
    
    ```groovy
    rootProject.plugins.withType(org.jetbrains.kotlin.gradle.targets.js.nodejs.NodeJsRootPlugin) {
        rootProject.extensions.getByType(org.jetbrains.kotlin.gradle.targets.js.nodejs.NodeJsRootExtension).download = false
    }
    ```
    
    </tab>
    </tabs>

## Kotlin Gradle プラグイン {id="kotlin-gradle-plugin"}

Kotlin 1.6.0 では、`KotlinGradleSubplugin` クラスの非推奨レベルを「ERROR」に変更しました。
このクラスはコンパイラプラグインを記述するために使用されていました。今後のリリースで、このクラスは削除されます。代わりに `KotlinCompilerPluginSupportPlugin` クラスを使用してください。

ビルドオプション `kotlin.useFallbackCompilerSearch` と、コンパイラオプション `noReflect` および `includeRuntime` を削除しました。
コンパイラオプション `useIR` は非表示となり、今後のリリースで削除される予定です。

Kotlin Gradle プラグインで[現在サポートされているコンパイラオプション](gradle-compiler-options.md)の詳細をご確認ください。

## 標準ライブラリ {id="standard-library"}

標準ライブラリの新しい 1.6.0 バージョンでは、実験的機能の安定化、新機能の導入、およびプラットフォーム間での動作の統一が行われています:

* [新しい readline 関数](#new-readline-functions)
* [typeOf() の安定化](#stable-typeof)
* [コレクションビルダーの安定化](#stable-collection-builders)
* [Duration API の安定化](#stable-duration-api)
* [Regex をシークエンスへ分割](#splitting-regex-into-a-sequence)
* [整数に対するビット回転演算](#bit-rotation-operations-on-integers)
* [JS における replace() と replaceFirst() の変更](#changes-for-replace-and-replacefirst-in-js)
* [既存 API の改善](#improvements-to-the-existing-api)
* [非推奨化（Deprecations）](#deprecations)

### 新しい readline 関数 {id="new-readline-functions"}

Kotlin 1.6.0 では、標準入力を処理するための新しい関数 [`readln()`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.io/readln.html) および [`readlnOrNull()`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.io/readln-or-null.html) が提供されています。

> 現在のところ、新しい関数は JVM および Native ターゲットプラットフォームでのみ利用可能です。
>
{style="note"}

|**以前のバージョン**|**1.6.0 の代替**|**使用法**|
| --- | --- | --- |
|`readLine()!!`|`readln()`| 標準入力から1行を読み取ってそれを返す。EOF に達した場合は `RuntimeException` をスローする。 |
|`readLine()`|`readlnOrNull()`| 標準入力から1行を読み取ってそれを返す。EOF に達した場合は `null` を返す。 |

1行読み取る際に `!!` を使用する必要をなくすことで、初心者にとっての体験が向上し、Kotlin の教育が簡素化されると考えています。
行の読み取り操作の名前を対応する `println()` と揃えるため、新しい関数の名前を「ln」に短縮することにしました。

```kotlin
println("What is your nickname?")
val nickname = readln()
println("Hello, $nickname!")
```

```kotlin
fun main() {
//sampleStart
    var sum = 0
    while (true) {
        val nextLine = readlnOrNull().takeUnless { 
            it.isNullOrEmpty() 
        } ?: break
        sum += nextLine.toInt()
    }
    println(sum)
//sampleEnd
}
```
{kotlin-runnable="true" kotlin-min-compiler-version="1.6"}

IDE のコード補完において、既存の `readLine()` 関数は `readln()` や `readlnOrNull()` よりも優先度が低くなります。
IDE インスペクションも、レガシーな `readLine()` の代わりに新しい関数を使用することを推奨します。

今後のリリースで、`readLine()` 関数を徐々に非推奨にしていく予定です。

### typeOf() の安定化 {id="stable-typeof"}

バージョン 1.6.0 では [`typeOf()`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.reflect/type-of.html) 関数が[安定（Stable）](components-stability.md)し、[主要なロードマップ項目の1つ](https://youtrack.jetbrains.com/issue/KT-45396)が完了しました。

[1.3.40 以降](https://blog.jetbrains.com/kotlin/2019/06/kotlin-1-3-40-released/)、`typeOf()` は JVM プラットフォーム上で実験的 API として利用可能でした。
今後は任意の Kotlin プラットフォームで使用でき、コンパイラが推論できる任意の Kotlin 型の [`KType`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.reflect/-k-type/#kotlin.reflect.KType) 表現を取得できます:

```kotlin
inline fun <reified T> renderType(): String {
    val type = typeOf<T>()
    return type.toString()
}

fun main() {
    val fromExplicitType = typeOf<Int>()
    val fromReifiedType = renderType<List<Int>>()
}
```

### コレクションビルダーの安定化 {id="stable-collection-builders"}

Kotlin 1.6.0 では、コレクションビルダー関数が[安定（Stable）](components-stability.md)に昇格しました。コレクションビルダーから返されるコレクションは、読み取り専用状態においてシリアライズ可能になりました。

オプトインアノテーションなしで、[`buildMap()`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.collections/build-map.html)、
[`buildList()`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.collections/build-list.html)、および [`buildSet()`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.collections/build-set.html)
を使用できるようになりました:

```kotlin
fun main() {
//sampleStart
    val x = listOf('b', 'c')
    val y = buildList {
        add('a')
        addAll(x)
        add('d')
    }
    println(y)  // [a, b, c, d]
//sampleEnd
}
```
{kotlin-runnable="true" kotlin-min-compiler-version="1.5" validate="false"}

### Duration API の安定化 {id="stable-duration-api"}

異なる時間単位で期間の量を表現するための [Duration](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.time/-duration/) クラスが[安定（Stable）](components-stability.md)に昇格しました。1.6.0 では、Duration API に以下の変更が加えられました:

* 期間を日、時間、分、秒、ナノ秒に分解する [`toComponents()`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.time/-duration/to-components.html) 関数の第1コンポーネントの型が、`Int` ではなく `Long` になりました。
  以前は、値が `Int` の範囲に収まらない場合、その範囲内に強制的に収められていました。`Long` 型になったことで、`Int` に収まらない値を切り捨てることなく、期間の範囲内の任意の値を分解できます。

* `DurationUnit` enum は独立したものになり、JVM 上で `java.util.concurrent.TimeUnit` の型エイリアスではなくなりました。
  `typealias DurationUnit = TimeUnit` とすることが有用である納得のいくケースは見つかりませんでした。また、型エイリアスを介して `TimeUnit` API が露出することは、`DurationUnit` のユーザーを混乱させる可能性がありました。

* コミュニティからのフィードバックに応え、`Int.seconds` のような拡張プロパティを復活させました。ただし、その適用範囲を制限したいため、これらを `Duration` クラスのコンパニオンオブジェクト内に配置しました。
  IDE はコード補完で拡張を提案し、コンパニオンからのインポートを自動的に挿入できますが、将来的にはこの動作を `Duration` 型が期待される場合に限定する予定です。

  ```kotlin
  import kotlin.time.Duration.Companion.seconds
  
  fun main() {
  //sampleStart
      val duration = 10000
      println("There are ${duration.seconds.inWholeMinutes} minutes in $duration seconds")
      // There are 166 minutes in 10000 seconds
  //sampleEnd
  }
  ```
  {kotlin-runnable="true" kotlin-min-compiler-version="1.5" validate="false"}
  
  以前に導入された `Duration.seconds(Int)` などのコンパニオン関数や、非推奨となった `Int.seconds` などのトップレベル拡張を、`Duration.Companion` 内の新しい拡張に置き換えることを推奨します。

  > このような置き換えを行うと、古いトップレベル拡張と新しいコンパニオン拡張との間で曖昧さ（ambiguity）が生じる可能性があります。
  > 自動移行を行う前に、`kotlin.time` パッケージのワイルドカードインポート（`import kotlin.time.*`）を使用していることを確認してください。
  >
  {style="note"}

### Regex をシークエンスへ分割 {id="splitting-regex-into-a-sequence"}

`Regex.splitToSequence(CharSequence)` および `CharSequence.splitToSequence(Regex)` 関数が[安定（Stable）](components-stability.md)に昇格しました。
これらは指定された正規表現の一致箇所で文字列を分割しますが、結果を [Sequence](sequences.md) として返すため、この結果に対するすべての操作は遅延評価されます:

```kotlin
fun main() {
//sampleStart
    val colorsText = "green, red, brown&blue, orange, pink&green"
    val regex = "[,\\s]+".toRegex()
    val mixedColor = regex.splitToSequence(colorsText)
    // または
    // val mixedColor = colorsText.splitToSequence(regex)
        .onEach { println(it) }
        .firstOrNull { it.contains('&') }
    println(mixedColor) // "brown&blue"
//sampleEnd
}
```
{kotlin-runnable="true" kotlin-min-compiler-version="1.5" validate="false"}

### 整数に対するビット回転演算 {id="bit-rotation-operations-on-integers"}

Kotlin 1.6.0 では、ビット操作用の `rotateLeft()` および `rotateRight()` 関数が[安定（Stable）](components-stability.md)になりました。
これらの関数は、数値の2進表現を指定されたビット数だけ左右に回転（ローテート）させます:

```kotlin
fun main() {
//sampleStart
    val number: Short = 0b10001
    println(number
        .rotateRight(2)
        .toString(radix = 2)) // 100000000000100
    println(number
        .rotateLeft(2)
        .toString(radix = 2))  // 1000100
//sampleEnd
}
```
{kotlin-runnable="true" kotlin-min-compiler-version="1.6"}

### JS における replace() と replaceFirst() の変更 {id="changes-for-replace-and-replacefirst-in-js"}

Kotlin 1.6.0 より前は、置換文字列にグループ参照が含まれている場合、[`replace()`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.text/-regex/replace.html)
および [`replaceFirst()`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.text/-regex/replace-first.html) の Regex 関数は Java と JS で動作が異なっていました。
すべてのターゲットプラットフォームで動作の一貫性を持たせるため、JS での実装を変更しました。

置換文字列内の `${name}` または `$index` の出現箇所は、指定されたインデックスまたは名前を持つキャプチャグループに対応する部分シーケンスに置換されます:
* `$index` – '$' の直後の最初の数字は、常にグループ参照の一部として扱われます。後続の数字は、有効なグループ参照を形成する場合にのみ `index` に組み込まれます。グループ参照の潜在的な構成要素と見なされるのは、数字 '0'〜'9' のみです。キャプチャグループのインデックスは '1' から始まることに注意してください。
  インデックス '0' のグループはマッチ全体を表します。
* `${name}` – `name` はラテン文字 'a'〜'z'、'A'〜'Z'、または数字 '0'〜'9' で構成できます。最初の文字はアルファベットでなければなりません。

    > 置換パターンにおける名前付きグループは、現在のところ JVM でのみサポートされています。
    >
    {style="note"}

* 後続の文字をリテラルとして置換文字列に含めるには、バックスラッシュ文字 `\` を使用します:

    ```kotlin
    fun main() {
    //sampleStart
        println(Regex("(.+)").replace("Kotlin", """\$ $1""")) // $ Kotlin
        println(Regex("(.+)").replaceFirst("1.6.0", """\\ $1""")) // \ 1.6.0
    //sampleEnd
    }
    ```
    {kotlin-runnable="true" kotlin-min-compiler-version="1.6"}

    置換文字列をリテラル文字列として扱う必要がある場合は、[`Regex.escapeReplacement()`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.text/-regex/escape-replacement.html) を使用できます。

### 既存 API の改善 {id="improvements-to-the-existing-api"}

* バージョン 1.6.0 では、`Comparable.compareTo()` に対する中置（infix）拡張関数が追加されました。2つのオブジェクトの順序を比較するために中置記法を使用できるようになりました:

    ```kotlin
     class WrappedText(val text: String) : Comparable<WrappedText> {
         override fun compareTo(other: WrappedText): Int =
             this.text compareTo other.text
    }
    ```

* 全プラットフォームでの実装を統一するため、JS における `Regex.replace()` もインライン関数ではなくなりました。
* 文字列の `compareTo()` および `equals()` 関数、ならびに CharSequence の `isBlank()` 関数は、JS においても JVM とまったく同じように動作するようになりました。
  以前は、非 ASCII 文字に関して差異がありました。

### 非推奨化（Deprecations） {id="deprecations"}

Kotlin 1.6.0 では、一部の JS 専用 stdlib API に対する警告を伴う非推奨化サイクルを開始します。

#### 文字列関数 concat()、match()、および matches() {id="concat-match-and-matches-string-functions"}

* 指定された他のオブジェクトの文字列表現と文字列を連結するには、`concat()` ではなく `plus()` を使用してください。
* 入力内の正規表現のすべての一致箇所を見つけるには、`String.match(regex: String)` ではなく Regex クラスの `findAll()` を使用してください。
* 正規表現が入力全体と一致するかどうかを確認するには、`String.matches(regex: String)` ではなく Regex クラスの `matches()` を使用してください。

#### 比較関数を受け取る配列の sort() {id="sort-on-arrays-taking-comparison-functions"}

比較関数によって渡された順序に従って配列をソートしていた `Array<out T>.sort()` 関数、およびインライン関数 `ByteArray.sort()`、`ShortArray.sort()`、
`IntArray.sort()`、`LongArray.sort()`、`FloatArray.sort()`、`DoubleArray.sort()`、`CharArray.sort()` を非推奨にしました。
配列のソートには、他の標準ライブラリ関数を使用してください。

参考として[コレクションの順序付け](collection-ordering.md)セクションを参照してください。

## ツール {id="tools"}

### Kover – Kotlin 向けコードカバレッジツール {id="kover-a-code-coverage-tool-for-kotlin"}

> Kover Gradle プラグインは実験的（Experimental）です。[GitHub](https://github.com/Kotlin/kotlinx-kover/issues) でのフィードバックをお待ちしております。
>
{style="warning"}

Kotlin 1.6.0 では、[IntelliJ](https://github.com/JetBrains/intellij-coverage) および [JaCoCo](https://github.com/jacoco/jacoco) の Kotlin コードカバレッジエージェント向け Gradle プラグインである Kover を導入します。
これは、インライン関数を含むすべての言語構成要素で機能します。

Kover の詳細については、その [GitHub リポジトリ](https://github.com/Kotlin/kotlinx-kover) またはこちらの動画をご覧ください:

<video src="https://www.youtube.com/v/jNu5LY9HIbw" title="Kover – The Code Coverage Plugin"/>

## Coroutines 1.6.0-RC {id="coroutines-1-6-0-rc"}

複数の機能と改善を備えた `kotlinx.coroutines` [1.6.0-RC](https://github.com/Kotlin/kotlinx.coroutines/releases/tag/1.6.0-RC) がリリースされました:

* [新しい Kotlin/Native メモリマネージャー](#preview-of-the-new-memory-manager)のサポート
* 追加のスレッドを作成することなく並行性を制限できるディスパッチャ _ビュー（views）_ API の導入
* Java 6 から Java 8 ターゲットへの移行
* 新しく刷新された API とマルチプラットフォームサポートを備えた `kotlinx-coroutines-test`
* コルーチンに [`ThreadLocal`](https://docs.oracle.com/en/java/javase/11/docs/api/java.base/java/lang/ThreadLocal.html) 変数へのスレッドセーフな書き込みアクセスを提供する [`CopyableThreadContextElement`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines/-copyable-thread-context-element/index.html) の導入

詳細は[変更履歴](https://github.com/Kotlin/kotlinx.coroutines/releases/tag/1.6.0-RC)をご覧ください。

## Kotlin 1.6.0 への移行 {id="migrating-to-kotlin-1-6-0"}

IntelliJ IDEA と Android Studio は、利用可能になり次第 Kotlin プラグインを 1.6.0 にアップデートするよう提案します。

既存のプロジェクトを Kotlin 1.6.0 に移行するには、Kotlin のバージョンを `1.6.0` に変更し、Gradle または Maven プロジェクトを再インポートします。[Kotlin 1.6.0 へのアップデート方法を学ぶ](releases.md#update-to-a-new-kotlin-version)。

Kotlin 1.6.0 で新しいプロジェクトを開始するには、Kotlin プラグインを更新し、**File** | **New** | **Project** からプロジェクトウィザードを実行します。

新しいコマンドラインコンパイラは、[GitHub のリリースページ](https://github.com/JetBrains/kotlin/releases/tag/v1.6.0)からダウンロード可能です。

Kotlin 1.6.0 は機能リリースであるため、以前のバージョンの言語向けに書かれたコードと互換性のない変更をもたらす可能性があります。
そのような変更の詳細なリストは、[Kotlin 1.6 互換性ガイド](compatibility-guide-16.md)で確認してください。