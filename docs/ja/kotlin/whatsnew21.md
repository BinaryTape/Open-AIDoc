[//]: # (title: Kotlin 2.1.0 の新機能)

<web-summary>新しい言語機能、Kotlin Multiplatform、JVM、Native、JS、Wasm のアップデート、Gradle および Maven のビルドツールサポートを網羅した Kotlin 2.1.0 リリースノートをお読みください。</web-summary>

_[リリース日: 2024年11月27日](releases.md#release-history)_

Kotlin 2.1.0 がリリースされました！主なハイライトは以下のとおりです。

* **プレビュー版の新言語機能**: [引数を伴う `when` のガード条件](#guard-conditions-in-when-with-a-subject)、
  [非ローカルな `break` と `continue`](#non-local-break-and-continue)、[マルチドル文字列補間（Multi-dollar string interpolation）](#multi-dollar-string-interpolation)。
* **K2 コンパイラのアップデート**: [コンパイラチェックの柔軟性向上](#extra-compiler-checks)および [kapt 実装の改善](#improved-k2-kapt-implementation)。
* **Kotlin Multiplatform**: [Swift エクスポートの基本的なサポート](#basic-support-for-swift-export)の導入、
  [コンパイラオプション向け Gradle DSL の安定化](#new-gradle-dsl-for-compiler-options-in-multiplatform-projects-promoted-to-stable)など。
* **Kotlin/Native**: [`iosArm64` サポートの強化](#iosarm64-promoted-to-tier-1)およびその他のアップデート。
* **Kotlin/Wasm**: [インクリメンタルコンパイルのサポート](#support-for-incremental-compilation)を含む複数のアップデート。
* **Gradle サポート**: [新しいバージョンの Gradle および Android Gradle プラグインとの互換性向上](#gradle-improvements)、
  ならびに [Kotlin Gradle プラグイン API のアップデート](#new-api-for-kotlin-gradle-plugin-extensions)。
* **ドキュメント**: [Kotlin ドキュメントの大幅な改善](#documentation-updates)。

> Kotlin のリリースサイクルの詳細については、[Kotlin のリリースプロセス](releases.md)を参照してください。
>
{style="tip"}

## IDE サポート {id="ide-support"}

2.1.0 をサポートする Kotlin プラグインは、最新の IntelliJ IDEA および Android Studio にバンドルされています。
IDE の Kotlin プラグインを手動でアップデートする必要はありません。
ビルドスクリプトで Kotlin のバージョンを 2.1.0 に変更するだけで利用可能です。

詳細は [新しい Kotlin バージョンへのアップデート](releases.md#update-to-a-new-kotlin-version) を参照してください。

## 言語機能 {id="language"}

K2 コンパイラを搭載した Kotlin 2.0.0 のリリース後、JetBrains チームは新機能による言語の改善に注力しています。
本リリースでは、言語設計におけるいくつかの新しい改善を発表できることを嬉しく思います。

これらの機能はプレビュー版として提供されており、ぜひお試しいただき、フィードバックをお寄せください。

* [引数を伴う `when` のガード条件](#guard-conditions-in-when-with-a-subject)
* [非ローカルな `break` と `continue`](#non-local-break-and-continue)
* [マルチドル補間: 文字列リテラルにおける `$` の取り扱いの改善](#multi-dollar-string-interpolation)

> すべての機能は、K2 モードを有効にした最新の IntelliJ IDEA 2024.3 で IDE サポートが提供されています。
>
> 詳細は [IntelliJ IDEA 2024.3 のブログ投稿](https://blog.jetbrains.com/idea/2024/11/intellij-idea-2024-3/) を参照してください。
>
{style="tip"}

[Kotlin の言語設計機能と提案の完全なリストを見る](kotlin-language-features-and-proposals.md)。

また、本リリースでは以下の言語アップデートも行われています。

* [](#support-for-requiring-opt-in-to-extend-apis)
* [](#improved-overload-resolution-for-functions-with-generic-types)
* [](#improved-exhaustiveness-checks-for-when-expressions-with-sealed-classes)

### 引数を伴う when のガード条件 {id="guard-conditions-in-when-with-a-subject"}

> この機能は[プレビュー中](kotlin-evolution-principles.md#pre-stable-features)であり、
> オプトインが必要です（詳細は以下を参照）。
> 
> フィードバックは [YouTrack](https://youtrack.jetbrains.com/issue/KT-71140) にてお待ちしております。
>
{style="warning"}

2.1.0 以降、引数（subject）を伴う `when` 式または文でガード条件（guard conditions）を使用できるようになりました。

ガード条件を使用すると、`when` 式の分岐に複数の条件を含めることができ、
複雑な制御フローをより明示的かつ簡潔にし、コード構造をフラットに保つことができます。

分岐にガード条件を含めるには、主条件の後に `if` で区切って記述します。

```kotlin
sealed interface Animal {
    data class Cat(val mouseHunter: Boolean) : Animal {
        fun feedCat() {}
    }

    data class Dog(val breed: String) : Animal {
        fun feedDog() {}
    }
}

fun feedAnimal(animal: Animal) {
    when (animal) {
        // 主条件のみの分岐。`animal` が `Dog` の場合に `feedDog()` を呼び出す
        is Animal.Dog -> animal.feedDog()
        // 主条件とガード条件の両方を持つ分岐。`animal` が `Cat` かつ `mouseHunter` でない場合に `feedCat()` を呼び出す
        is Animal.Cat if !animal.mouseHunter -> animal.feedCat()
        // 上記のいずれにも一致しない場合、"Unknown animal" を出力
        else -> println("Unknown animal")
    }
}
```

単一の `when` 式の中で、ガード条件を持つ分岐と持たない分岐を混在させることができます。
ガード条件を持つ分岐のコードは、主条件とガード条件の両方が `true` の場合にのみ実行されます。
主条件が一致しない場合、ガード条件は評価されません。
さらに、ガード条件は `else if` もサポートしています。

プロジェクトでガード条件を有効にするには、コマンドラインで以下のコンパイラオプションを使用します。

```bash
kotlinc -Xwhen-guards main.kt
```

または、Gradle ビルドファイルの `compilerOptions {}` ブロックに追加します。

```kotlin
// build.gradle.kts
kotlin {
    compilerOptions {
        freeCompilerArgs.add("-Xwhen-guards")
    }
}
```

### 非ローカルな break と continue {id="non-local-break-and-continue"}

> この機能は[プレビュー中](kotlin-evolution-principles.md#pre-stable-features)であり、
> オプトインが必要です（詳細は以下を参照）。
> 
> フィードバックは [YouTrack](https://youtrack.jetbrains.com/issue/KT-1436) にてお待ちしております。
>
{style="warning"}

Kotlin 2.1.0 では、長らく待ち望まれていたもう1つの機能である、非ローカルな `break` と `continue` のプレビューが追加されました。
この機能により、インライン関数のスコープ内で使用できるツールセットが拡張され、プロジェクト内のボイラープレートコードが削減されます。

これまでは、非ローカルな return のみを使用できました。
今回のアップデートにより、Kotlin は `break` と `continue` の[ジャンプ式](returns.md)も非ローカルにサポートするようになりました。
これにより、ループを囲むインライン関数に引数として渡されたラムダ内から、これらを適用できるようになります。

```kotlin
fun processList(elements: List<Int>): Boolean {
    for (element in elements) {
        val variable = element.nullableMethod() ?: run {
            log.warning("Element is null or invalid, continuing...")
            continue
        }
        if (variable == 0) return true // variable が 0 の場合、true を返す
    }
    return false
}
```

プロジェクトでこの機能を試すには、コマンドラインで `-Xnon-local-break-continue` コンパイラオプションを使用します。

```bash
kotlinc -Xnon-local-break-continue main.kt
```

または、Gradle ビルドファイルの `compilerOptions {}` ブロックに追加します。

```kotlin
// build.gradle.kts
kotlin {
    compilerOptions {
        freeCompilerArgs.add("-Xnon-local-break-continue")
    }
}
```

今後の Kotlin リリースで、この機能を安定版（Stable）にする予定です。
非ローカルな `break` や `continue` を使用する際に問題が発生した場合は、
[課題トラッカー](https://youtrack.jetbrains.com/issue/KT-1436) までご報告ください。

### マルチドル文字列補間 {id="multi-dollar-string-interpolation"}

> この機能は[プレビュー中](kotlin-evolution-principles.md#pre-stable-features)であり、
> オプトインが必要です（詳細は以下を参照）。
> 
> フィードバックは [YouTrack](https://youtrack.jetbrains.com/issue/KT-2425) にてお待ちしております。
>
{style="warning"}

Kotlin 2.1.0 ではマルチドル文字列補間（multi-dollar string interpolation）のサポートが導入され、
文字列リテラル内でのドル記号（`$`）の取り扱いが改善されました。
この機能は、テンプレートエンジン、JSON スキーマ、その他のデータ形式など、
複数のドル記号を必要とするコンテキストで役立ちます。

Kotlin の通常の文字列補間には単一のドル記号が使用されます。
しかし、財務データやテンプレートシステムで一般的なリテラルのドル記号を文字列内で使用する場合、
`${'$'}` のような回避策が必要でした。
マルチドル補間機能を有効にすると、いくつのドル記号で補間をトリガーするかを設定でき、
それより少ないドル記号は通常の文字列リテラルとして扱われます。

以下は、`$` をプレースホルダーとして使用する JSON スキーマの複数行文字列を生成する例です。

```kotlin
val KClass<*>.jsonSchema : String
    get() = $$"""
    {
      "$schema": "https://json-schema.org/draft/2020-12/schema",
      "$id": "https://example.com/product.schema.json",
      "$dynamicAnchor": "meta"
      "title": "$${simpleName ?: qualifiedName ?: "unknown"}",
      "type": "object"
    }
    """
```

この例では、先頭の `$$` により、補間をトリガーするために **2つのドル記号**（`$$`）が必要であることを意味しています。
これにより、`$schema`、`$id`、`$dynamicAnchor` が補間マーカーとして解釈されるのを防ぎます。

このアプローチは、プレースホルダー構文にドル記号を使用するシステムを扱う際に特に便利です。

この機能を有効にするには、コマンドラインで以下のコンパイラオプションを使用します。

```bash
kotlinc -Xmulti-dollar-interpolation main.kt
```

または、Gradle ビルドファイルの `compilerOptions {}` ブロックを更新します。

```kotlin
// build.gradle.kts
kotlin {
    compilerOptions {
        freeCompilerArgs.add("-Xmulti-dollar-interpolation")
    }
}
```

コードがすでに単一のドル記号を使用する標準的な文字列補間を使用している場合は、変更は不要です。
文字列内でリテラルのドル記号が必要になったときはいつでも `$$` を使用できます。

### API 拡張に対するオプトイン要求のサポート {id="support-for-requiring-opt-in-to-extend-apis"}

Kotlin 2.1.0 では [`@SubclassOptInRequired`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin/-subclass-opt-in-required/) アノテーションが導入されました。
これによりライブラリの作成者は、ユーザーが実験的なインターフェースを実装したり、実験的なクラスを継承したりする前に、明示的なオプトインを要求できるようになります。

この機能は、ライブラリ API が利用する分には十分に安定しているものの、将来的に新しい抽象関数が追加される可能性があり、
継承に対してはまだ不安定である場合に有用です。

API 要素にオプトイン要件を追加するには、アノテーションクラスへの参照を指定して `@SubclassOptInRequired` アノテーションを使用します。

```kotlin
@RequiresOptIn(
level = RequiresOptIn.Level.WARNING,
message = "Interfaces in this library are experimental"
)
annotation class UnstableApi()

@SubclassOptInRequired(UnstableApi::class)
interface CoreLibraryApi
```

この例では、`CoreLibraryApi` インターフェースを実装する前に、ユーザーにオプトインを要求しています。
ユーザーは次のようにオプトインできます。

```kotlin
@OptIn(UnstableApi::class)
interface MyImplementation: CoreLibraryApi
```

> `@SubclassOptInRequired` アノテーションを使用してオプトインを要求した場合、
> その要件は[インナークラスやネストしたクラス](nested-classes.md)には伝播しません。
>
{style="note"}

API で `@SubclassOptInRequired` アノテーションを使用する実践的な例については、
`kotlinx.coroutines` ライブラリの [`SharedFlow`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines.flow/-shared-flow/)
インターフェースを参照してください。

### ジェネリック型を持つ関数のオーバーロード解決の改善 {id="improved-overload-resolution-for-functions-with-generic-types"}

以前は、同じ位置にある値パラメータとしてジェネリック型を持つものと、関数型を持つものが混在する関数のオーバーロードが複数ある場合、
解決の挙動が不整合になることがありました。

これにより、オーバーロードがメンバー関数か拡張関数かによって異なる挙動が発生していました。
例えば以下のとおりです。

```kotlin
class KeyValueStore<K, V> {
    fun store(key: K, value: V) {} // 1
    fun store(key: K, lazyValue: () -> V) {} // 2
}

fun <K, V> KeyValueStore<K, V>.storeExtension(key: K, value: V) {} // 1 
fun <K, V> KeyValueStore<K, V>.storeExtension(key: K, lazyValue: () -> V) {} // 2

fun test(kvs: KeyValueStore<String, Int>) {
    // メンバー関数
    kvs.store("", 1)    // 1 に解決される
    kvs.store("") { 1 } // 2 に解決される

    // 拡張関数
    kvs.storeExtension("", 1)    // 1 に解決される
    kvs.storeExtension("") { 1 } // 解決されない
}
```

この例では、`KeyValueStore` クラスに `store()` 関数の 2 つのオーバーロードがあり、
一方のオーバーロードにはジェネリック型 `K` および `V` を持つ関数パラメータがあり、
もう一方にはジェネリック型 `V` を返すラムダ関数があります。
同様に、拡張関数 `storeExtension()` にも 2 つのオーバーロードがあります。

ラムダ関数の有無にかかわらず `store()` 関数が呼び出された場合、
コンパイラは正しいオーバーロードを適切に解決できていました。
しかし、拡張関数 `storeExtension()` がラムダ関数を伴って呼び出された場合、
コンパイラは両方のオーバーロードが適用可能であると誤って判断し、正しいオーバーロードを解決できませんでした。

この問題を修正するために新しいヒューリスティックが導入され、
別の引数からの情報に基づいて、ジェネリック型を持つ関数パラメータがラムダ関数を受け入れられない場合に、
コンパイラが候補となるオーバーロードを破棄できるようになりました。
この変更によりメンバー関数と拡張関数の挙動が一貫するようになり、Kotlin 2.1.0 ではデフォルトで有効になっています。

### sealed クラスを含む when 式の網羅性チェックの改善 {id="improved-exhaustiveness-checks-for-when-expressions-with-sealed-classes"}

以前のバージョンの Kotlin では、`sealed class` 階層内のすべてのケースが網羅されている場合であっても、
シールドされた上限バウンド（sealed upper bounds）を持つ型パラメータに対する `when` 式で `else` 分岐が必要とされていました。
Kotlin 2.1.0 ではこの挙動が見直されて改善され、
網羅性チェック（exhaustiveness check）がより強力になり、冗長な `else` 分岐を削除できるようになりました。
これにより、`when` 式をよりクリーンで直感的な状態に保つことができます。

以下は、この変更を示す例です。

```kotlin
sealed class Result
object Error: Result()
class Success(val value: String): Result()

fun <T : Result> render(result: T) = when (result) {
    Error -> "Error!"
    is Success -> result.value
    // else 分岐は不要
}
```

## Kotlin K2 コンパイラ {id="kotlin-k2-compiler"}

Kotlin 2.1.0 により、K2 コンパイラは[コンパイラチェック](#extra-compiler-checks)および[警告](#global-warning-suppression)の処理に関して[より高い柔軟性](#extra-compiler-checks)を提供するようになり、[kapt プラグインのサポートも改善](#improved-k2-kapt-implementation)されました。

### 追加のコンパイラチェック {id="extra-compiler-checks"}

Kotlin 2.1.0 では、K2 コンパイラで追加のチェックを有効にできるようになりました。
これらは通常のコンパイルには不可欠ではないものの、以下のケースを検証したい場合に有用な宣言、式、型の追加チェックです。

| チェックの種類 | 説明 |
|---|---|
| `REDUNDANT_NULLABLE` | `Boolean?` の代わりに `Boolean??` が使用されている |
| `PLATFORM_CLASS_MAPPED_TO_KOTLIN` | `kotlin.String` の代わりに `java.lang.String` が使用されている |
| `ARRAY_EQUALITY_OPERATOR_CAN_BE_REPLACED_WITH_EQUALS` | `arrayOf("").contentEquals(arrayOf(""))` の代わりに `arrayOf("") == arrayOf("")` が使用されている |
| `REDUNDANT_CALL_OF_CONVERSION_METHOD` | `42` の代わりに `42.toInt()` が使用されている |
| `USELESS_CALL_ON_NOT_NULL` | `""` の代わりに `"".orEmpty()` が使用されている |
| `REDUNDANT_SINGLE_EXPRESSION_STRING_TEMPLATE` | `string` の代わりに `"$string"` が使用されている |
| `UNUSED_ANONYMOUS_PARAMETER` | ラムダ式に渡されたパラメータが一度も使用されていない |
| `REDUNDANT_VISIBILITY_MODIFIER` | `class Klass` の代わりに `public class Klass` が使用されている |
| `REDUNDANT_MODALITY_MODIFIER` | `class Klass` の代わりに `final class Klass` が使用されている |
| `REDUNDANT_SETTER_PARAMETER_TYPE` | `set(value)` の代わりに `set(value: Int)` が使用されている |
| `CAN_BE_VAL` | `var local = 0` と定義されているが再代入されておらず、代わりに `val local = 42` にできる |
| `ASSIGNED_VALUE_IS_NEVER_READ` | `val local = 42` と定義されているが、その後のコードで一度も読み取られていない |
| `UNUSED_VARIABLE` | `val local = 0` と定義されているが、コード内で一度も使用されていない |
| `REDUNDANT_RETURN_UNIT_TYPE` | `fun foo() {}` の代わりに `fun foo(): Unit {}` が使用されている |
| `UNREACHABLE_CODE` | コードステートメントが存在するが、決して実行されない |

チェックに該当する場合、問題の修正方法の提案を含むコンパイラ警告が表示されます。

追加のチェックはデフォルトで無効になっています。
有効にするには、コマンドラインで `-Wextra` コンパイラオプションを使用するか、
Gradle ビルドファイルの `compilerOptions {}` ブロックで `extraWarnings` を指定します。

```kotlin
// build.gradle.kts
kotlin {
    compilerOptions {
        extraWarnings.set(true)
    }
}
```

コンパイラオプションの定義および使用方法に関する詳細は、
[Kotlin Gradle プラグインのコンパイラオプション](gradle-compiler-options.md) を参照してください。

### グローバルな警告の抑制 {id="global-warning-suppression"}

2.1.0 では、Kotlin コンパイラに要望の多かった機能である、警告をグローバルに抑制する機能が追加されました。

コマンドラインで `-Xsuppress-warning=WARNING_NAME` 構文を使用するか、
ビルドファイルの `compilerOptions {}` ブロック内の `freeCompilerArgs` 属性を使用することで、
プロジェクト全体で特定の警告を抑制できるようになりました。

例えば、プロジェクトで[追加のコンパイラチェック](#extra-compiler-checks)を有効にしているものの、そのうちの1つを抑制したい場合は、次のように記述します。

```kotlin
// build.gradle.kts
kotlin {
    compilerOptions {
        extraWarnings.set(true)
        freeCompilerArgs.add("-Xsuppress-warning=CAN_BE_VAL")
    }
}
```

警告を抑制したいもののその警告名が分からない場合は、要素を選択して電球アイコンをクリックします（または <shortcut>Cmd + Enter</shortcut>/<shortcut>Alt + Enter</shortcut> を使用します）。

![警告名のインテンション](warning-name-intention.png){width=500}

この新しいコンパイラオプションは現在[実験的（Experimental）](components-stability.md#stability-levels-explained)です。
また、以下の点にも注意してください。

* エラーの抑制は許可されていません。
* 不明な警告名を渡すと、コンパイルエラーになります。
* 一度に複数の警告を指定できます。
  
   <tabs>
   <tab title="コマンドライン">

   ```bash
   kotlinc -Xsuppress-warning=NOTHING_TO_INLINE -Xsuppress-warning=NO_TAIL_CALLS_FOUND main.kt
   ```

   </tab>
   <tab title="ビルドファイル">

   ```kotlin
   // build.gradle.kts
   kotlin {
       compilerOptions {
           freeCompilerArgs.addAll(
               listOf(
                   "-Xsuppress-warning=NOTHING_TO_INLINE",
                   "-Xsuppress-warning=NO_TAIL_CALLS_FOUND"
               )
           )
       }
   }
   ```

   </tab>
   </tabs>

### K2 kapt 実装の改善 {id="improved-k2-kapt-implementation"}

> K2 コンパイラ向け kapt プラグイン（K2 kapt）は [Alpha](components-stability.md#stability-levels-explained) です。
> いつでも変更される可能性があります。
> 
> フィードバックは [YouTrack](https://youtrack.jetbrains.com/issue/KT-71439/K2-kapt-feedback) にてお待ちしております。
>
{style="warning"}

現在、[kapt](kapt.md) プラグインを使用しているプロジェクトはデフォルトで K1 コンパイラで動作し、
最大で Kotlin 1.9 までのバージョンをサポートしています。

Kotlin 1.9.20 において、K2 コンパイラを使用した kapt プラグイン（K2 kapt）の実験的実装を開始しました。
今回、技術的およびパフォーマンス上の問題を軽減するために、K2 kapt の内部実装を改善しました。

新しい K2 kapt 実装には新機能は導入されていませんが、以前の K2 kapt 実装と比較してパフォーマンスが大幅に向上しています。
さらに、K2 kapt プラグインの動作は K1 kapt の動作に大幅に近づきました。

新しい K2 kapt プラグイン実装を使用するには、以前の K2 kapt プラグインと同様に有効化します。
プロジェクトの `gradle.properties` ファイルに以下のオプションを追加してください。

```kotlin
kapt.use.k2=true
```

今後のリリースでは、K1 kapt に代わって K2 kapt 実装がデフォルトで有効になるため、手動で有効にする必要はなくなります。

新しい実装が安定化する前に、皆様からの[フィードバック](https://youtrack.jetbrains.com/issue/KT-71439/K2-kapt-feedback)を心よりお待ちしております。

### 符号なし型と非プリミティブ型間のオーバーロード競合の解決 {id="resolution-for-overload-conflicts-between-unsigned-and-non-primitive-types"}

本リリースでは、以下の例のように、関数が符号なし型と非プリミティブ型に対してオーバーロードされていた場合に、
以前のバージョンで発生する可能性があったオーバーロード競合の解決の問題に対処しました。

#### オーバーロードされた拡張関数 {id="overloaded-extension-functions"}

```kotlin
fun Any.doStuff() = "Any"
fun UByte.doStuff() = "UByte"

fun main() {
    val uByte: UByte = UByte.MIN_VALUE
    uByte.doStuff() // Kotlin 2.1.0 より前ではオーバーロード解決の曖昧さが発生
}
```

以前のバージョンでは、`Any` と `UByte` の両方の拡張が適用可能であったため、`uByte.doStuff()` の呼び出しで曖昧さ（ambiguity）が生じていました。

#### オーバーロードされたトップレベル関数 {id="overloaded-top-level-functions"}

```kotlin
fun doStuff(value: Any) = "Any"
fun doStuff(value: UByte) = "UByte"

fun main() {
    val uByte: UByte = UByte.MIN_VALUE
    doStuff(uByte) // Kotlin 2.1.0 より前ではオーバーロード解決の曖昧さが発生
}
```

同様に、コンパイラが `Any` バージョンと `UByte` バージョンのどちらを使用すべきか決定できなかったため、`doStuff(uByte)` の呼び出しも曖昧でした。
2.1.0 では、コンパイラはこれらのケースを正しく処理し、より具体的な型（この場合は `UByte`）を優先することで曖昧さを解決するようになりました。

## Kotlin/JVM {id="kotlin-jvm"}

バージョン 2.1.0 以降、コンパイラは Java 23 バイトコードを含むクラスを生成できるようになりました。

### JSpecify の null 許容性不一致診断の重大度を strict に変更 {id="change-of-jspecify-nullability-mismatch-diagnostics-severity-to-strict"}

Kotlin 2.1.0 では `org.jspecify.annotations` からの null 許容性アノテーションの厳密な処理を強制し、
Java 相互運用の型安全性を向上させています。

以下の null 許容性アノテーションが影響を受けます。

* `org.jspecify.annotations.Nullable`
* `org.jspecify.annotations.NonNull`
* `org.jspecify.annotations.NullMarked`
* `org.jspecify.nullness` にあるレガシーアノテーション（JSpecify 0.2 以前）

Kotlin 2.1.0 以降、null 許容性の不一致はデフォルトで警告からエラーに引き上げられます。
これにより、型チェック時に `@NonNull` や `@Nullable` などのアノテーションが強制され、
実行時における予期せぬ null 関連の問題が防止されます。

また、`@NullMarked` アノテーションはそのスコープ内のすべてのメンバーの null 許容性にも影響を与えるため、
アノテーションが付与された Java コードを扱う際の動作がより予測しやすくなります。

以下は、新しいデフォルトの動作を示す例です。

```java
// Java
import org.jspecify.annotations.*;
public class SomeJavaClass {
    @NonNull
    public String foo() { //...
    }

    @Nullable
    public String bar() { //...
    }
}
```

```kotlin
// Kotlin
fun test(sjc: SomeJavaClass) {
    // non-null の結果にアクセス（許可される）
    sjc.foo().length

    // 結果が nullable であるため、デフォルトの strict モードではエラーが発生する
    // エラーを回避するには、代わりに ?.length を使用する
    sjc.bar().length
}
```

これらのアノテーションに関する診断の重大度は手動で制御できます。
制御するには、`-Xnullability-annotations` コンパイラオプションを使用してモードを選択します。

* `ignore`: null 許容性の不一致を無視します。
* `warning`: null 許容性の不一致に対して警告を報告します。
* `strict`: null 許容性の不一致に対してエラーを報告します（デフォルトモード）。

詳細は [Null 許容性アノテーション](java-interop.md#nullability-annotations) を参照してください。

## Kotlin Multiplatform {id="kotlin-multiplatform"}

Kotlin 2.1.0 では、[Swift エクスポートの基本的なサポート](#basic-support-for-swift-export)が導入され、
[Kotlin Multiplatform ライブラリの公開がより容易](#ability-to-publish-kotlin-libraries-from-any-host)になりました。
また、[コンパイラオプション設定用の新しい DSL の安定化](#new-gradle-dsl-for-compiler-options-in-multiplatform-projects-promoted-to-stable)や、
[Isolated Projects 機能のプレビュー](#preview-gradle-s-isolated-projects-in-kotlin-multiplatform)など、Gradle まわりの改善にも注力しています。

### マルチプラットフォームプロジェクトにおけるコンパイラオプション向け新しい Gradle DSL が安定版（Stable）へ昇格 {id="new-gradle-dsl-for-compiler-options-in-multiplatform-projects-promoted-to-stable"}

Kotlin 2.0.0 では、マルチプラットフォームプロジェクト全体でコンパイラオプションの設定を簡素化するために、
[新しい実験的な Gradle DSL を導入しました](whatsnew20.md#new-gradle-dsl-for-compiler-options-in-multiplatform-projects)。
Kotlin 2.1.0 では、この DSL が安定版（Stable）に昇格しました。

プロジェクト全体の設定は、現在 3 つの階層に分かれています。最上位は拡張レベル（extension level）、
次がターゲットレベル（target level）、そして最下位がコンパイルユニット（通常はコンパイルタスク）です。

![Kotlin コンパイラオプションの階層](compiler-options-levels.svg){width=700}

異なるレベルの詳細と、それらの間でコンパイラオプションをどのように設定できるかについては、
[Compiler options](https://kotlinlang.org/docs/multiplatform/multiplatform-dsl-reference.html#compiler-options) を参照してください。

### Kotlin Multiplatform における Gradle の Isolated Projects のプレビュー {id="preview-gradle-s-isolated-projects-in-kotlin-multiplatform"}

> この機能は[実験的（Experimental）](components-stability.md#stability-levels-explained)であり、現在 Gradle においてプレ Alpha の状態です。
> Gradle バージョン 8.10 でのみ使用し、評価目的でのみ利用してください。この機能はいつでも削除または変更される可能性があります。
> 
> フィードバックは [YouTrack](https://youtrack.jetbrains.com/issue/KT-57279/Support-Gradle-Project-Isolation-Feature-for-Kotlin-Multiplatform) にてお待ちしております。
> オプトインが必要です（詳細は以下を参照）。
>
{style="warning"}

Kotlin 2.1.0 では、マルチプラットフォームプロジェクトで Gradle の [Isolated Projects](https://docs.gradle.org/current/userguide/isolated_projects.html) 機能をプレビューできます。

Gradle の Isolated Projects 機能は、個々の Gradle プロジェクトの構成（configuration）を相互に「分離」することで、ビルドパフォーマンスを向上させます。
各プロジェクトのビルドロジックは、他のプロジェクトの可変な状態に直接アクセスすることが制限され、
安全に並列実行できるようになります。
この機能をサポートするために、Kotlin Gradle プラグインのモデルにいくつかの変更を加えました。
このプレビューフェーズにおける皆様のご感想をお待ちしています。

Kotlin Gradle プラグインの新しいモデルを有効にするには、2 つの方法があります。

* 選択肢 1: **Isolated Projects を有効にせずに互換性をテストする** –
  Isolated Projects 機能を有効にせずに Kotlin Gradle プラグインの新しいモデルとの互換性を確認するには、
  プロジェクトの `gradle.properties` ファイルに以下の Gradle プロパティを追加します。

  ```none
  # gradle.properties
  kotlin.kmp.isolated-projects.support=enable
  ```

* 選択肢 2: **Isolated Projects を有効にしてテストする** –
  Gradle で Isolated Projects 機能を有効にすると、Kotlin Gradle プラグインは自動的に新しいモデルを使用するように設定されます。
  Isolated Projects 機能を有効にするには、[システムプロパティを設定します](https://docs.gradle.org/current/userguide/isolated_projects.html#how_do_i_use_it)。
  この場合、プロジェクトに Kotlin Gradle プラグイン用の Gradle プロパティを追加する必要はありません。

### Swift エクスポートの基本的なサポート {id="basic-support-for-swift-export"}

> この機能は現在、開発の初期段階にあります。いつでも削除または変更される可能性があります。
> オプトインが必要であり（詳細は以下を参照）、評価目的でのみ使用してください。
> フィードバックは [YouTrack](https://kotl.in/issue) にてお待ちしております。
> 
{style="warning"}

バージョン 2.1.0 では、Kotlin における Swift エクスポートのサポートに向けた第一歩を踏み出しました。
これにより、Objective-C ヘッダーを使用せずに、Kotlin ソースを直接 Swift インターフェースへエクスポートできるようになります。
これにより、Apple ターゲット向けのマルチプラットフォーム開発が容易になるはずです。

現在の基本的なサポートには、以下の機能が含まれています。

* Kotlin から複数の Gradle モジュールを Swift に直接エクスポート。
* `moduleName` プロパティを使用したカスタム Swift モジュール名の定義。
* `flattenPackage` プロパティを使用したパッケージ構造のフラット化（collapse）ルールの設定。

Swift エクスポートの設定を始めるにあたり、プロジェクト内で以下のビルドファイルを出発点として使用できます。

```kotlin
// build.gradle.kts 
kotlin {

    iosX64()
    iosArm64()
    iosSimulatorArm64()

    @OptIn(ExperimentalSwiftExportDsl::class)
    swiftExport {
        // ルートモジュール名
        moduleName = "Shared"

        // フラット化ルール
        // 生成される Swift コードからパッケージプレフィックスを削除する
        flattenPackage = "com.example.sandbox"

        // 外部モジュールのエクスポート
        export(project(":subproject")) {
            // エクスポートされるモジュール名
            moduleName = "Subproject"
            // エクスポートされる依存関係のフラット化ルール
            flattenPackage = "com.subproject.library"
        }
    }
}
```

また、Swift エクスポートがすでにセットアップされている [公開サンプル](https://github.com/Kotlin/swift-export-sample) をクローンすることもできます。

コンパイラは必要なすべてのファイル（`swiftmodule` ファイル、静的ライブラリ `a`、ヘッダー、および `modulemap` ファイルを含む）を自動的に生成し、
アプリのビルドディレクトリにコピーします。これらは Xcode からアクセス可能です。

#### Swift エクスポートの有効化方法 {id="how-to-enable-swift-export"}

この機能は現在、開発の初期段階にあることに留意してください。

Swift エクスポートは現在、iOS フレームワークを Xcode プロジェクトに接続するために
[直接統合（direct integration）](https://kotlinlang.org/docs/multiplatform/multiplatform-direct-integration.html) を使用しているプロジェクトで機能します。
これは、Android Studio または [Web ウィザード](https://kmp.jetbrains.com/) を介して作成された Kotlin Multiplatform プロジェクトの標準構成です。

プロジェクトで Swift エクスポートを試すには:

1. `gradle.properties` ファイルに以下の Gradle オプションを追加します。

   ```none
   # gradle.properties
   kotlin.experimental.swift-export.enabled=true
   ```

2. Xcode でプロジェクト設定を開きます。
3. **Build Phases** タブで、`embedAndSignAppleFrameworkForXcode` タスクを含む **Run Script** フェーズを見つけます。
4. Run Script フェーズで、スクリプトを調整して代わりに `embedSwiftExportForXcode` タスクを実行するようにします。

   ```bash
   ./gradlew :<Shared module name>:embedSwiftExportForXcode
   ```

   ![Swift エクスポートスクリプトを追加](xcode-swift-export-run-script-phase.png){width=700}

#### Swift エクスポートに関するフィードバック {id="leave-feedback-on-swift-export"}

今後の Kotlin リリースにおいて、Swift エクスポートのサポートを拡張し、安定化させていく予定です。
フィードバックは [こちらの YouTrack 課題](https://youtrack.jetbrains.com/issue/KT-64572) にお寄せください。

### 任意のホストから Kotlin ライブラリを公開可能に {id="ability-to-publish-kotlin-libraries-from-any-host"}

> この機能は現在[実験的（Experimental）](components-stability.md#stability-levels-explained)です。
> オプトインが必要であり（詳細は以下を参照）、評価目的でのみ使用してください。
> フィードバックは [YouTrack](https://youtrack.jetbrains.com/issue/KT-71290) にてお待ちしております。
>
{style="warning"}

Kotlin コンパイラは、Kotlin ライブラリを公開するために `.klib` アーティファクトを生成します。
以前は、Mac マシンを必要とする Apple プラットフォームのターゲットを除き、任意のホストから必要なアーティファクトを取得できました。
このため、iOS、macOS、tvOS、および watchOS ターゲットを対象とする Kotlin Multiplatform プロジェクトには特別な制約が課されていました。

Kotlin 2.1.0 ではこの制限が解除され、クロスコンパイルのサポートが追加されました。
これで、任意の[サポート対象ホスト](native-target-support.md#hosts)を使用して `.klib` アーティファクトを生成できるようになり、
Kotlin および Kotlin Multiplatform ライブラリの公開プロセスが大幅に簡素化されます。

#### 任意のホストからのライブラリ公開を有効にする方法 {id="how-to-enable-publishing-libraries-from-any-host"}

プロジェクトでクロスコンパイルを試すには、`gradle.properties` ファイルに以下のバイナリオプションを追加します。

```none
# gradle.properties
kotlin.native.enableKlibsCrossCompilation=true
```

この機能は現在実験的であり、いくつかの制限事項があります。以下の場合には、依然として Mac マシンを使用する必要があります。

* ライブラリに [cinterop の依存関係](native-c-interop.md) がある場合。
* プロジェクトに [CocoaPods 連携](https://kotlinlang.org/docs/multiplatform/multiplatform-cocoapods-overview.html) が設定されている場合。
* Apple ターゲット向けの[最終バイナリ](https://kotlinlang.org/docs/multiplatform/multiplatform-build-native-binaries.html)をビルドまたはテストする必要がある場合。

#### 任意のホストからのライブラリ公開に関するフィードバック {id="leave-feedback-on-publishing-libraries-from-any-host"}

今後の Kotlin リリースにおいて、この機能を安定化させ、ライブラリ公開をさらに改善していく予定です。
課題トラッカーである [YouTrack](https://youtrack.jetbrains.com/issue/KT-71290) までフィードバックをお寄せください。

詳細は [マルチプラットフォームライブラリの公開](https://kotlinlang.org/docs/multiplatform/multiplatform-publish-lib-setup.html) を参照してください。

### パックされていない klib のサポート {id="support-for-non-packed-klibs"}

Kotlin 2.1.0 では、パックされていない（non-packed）`.klib` ファイルアーティファクトの生成が可能になりました。
これにより、klib を最初に解凍することなく、直接依存関係として構成する選択肢が得られます。

この変更により、パフォーマンスの向上も期待でき、
Kotlin/Wasm、Kotlin/JS、および Kotlin/Native プロジェクトにおけるコンパイル時間とリンク時間を短縮できます。

例えば、当社のベンチマークによると、リンクタスク 1 つとコンパイルタスク 10 個を持つプロジェクト
（9 つの簡略化されたプロジェクトに依存する単一のネイティブ実行可能バイナリをビルドするプロジェクト）において、総ビルド時間が約 3% 向上しました。
ただし、ビルド時間への実際の影響は、サブプロジェクトの数とそのサイズの両方に依存します。

#### プロジェクトのセットアップ方法 {id="how-to-set-up-your-project"}

デフォルトでは、Kotlin のコンパイルおよびリンクタスクは、新しいパックされていないアーティファクトを使用するように構成されています。

klib を解決するためのカスタムビルドロジックを設定しており、新しいアンパックされたアーティファクトを使用したい場合は、
Gradle ビルドファイルで klib パッケージ解決の優先バリアントを明示的に指定する必要があります。

```kotlin
// build.gradle.kts
import org.jetbrains.kotlin.gradle.plugin.attributes.KlibPackaging
// ...
val resolvableConfiguration = configurations.resolvable("resolvable") {

    // 新しいパックされていない構成の場合:
    attributes.attribute(KlibPackaging.ATTRIBUTE, project.objects.named(KlibPackaging.NON_PACKED))

    // 以前のパックされた構成の場合:
    attributes.attribute(KlibPackaging.ATTRIBUTE, project.objects.named(KlibPackaging.PACKED))
}
```

パックされていない `.klib` ファイルは、以前パックされたものが生成されていたのと同じ、プロジェクトのビルドディレクトリ内のパスに生成されます。
一方、パックされた klib は `build/libs` ディレクトリに配置されるようになりました。

属性が指定されていない場合は、パックされたバリアントが使用されます。
利用可能な属性とバリアントのリストは、以下のコンソールコマンドで確認できます。

```shell
./gradlew outgoingVariants
```

この機能に関するフィードバックを [YouTrack](https://kotl.in/issue) でお待ちしております。

### 古い `android` ターゲットのさらなる非推奨化 {id="further-deprecation-of-old-android-target"}

Kotlin 2.1.0 では、古い `android` ターゲット名に対する非推奨の警告がエラーに引き上げられました。

現在、Android をターゲットとする Kotlin Multiplatform プロジェクトでは、`androidTarget` オプションを使用することが推奨されます。
これは、Google から今後提供される Android/KMP プラグインのために `android` という名前を解放するために必要な一時的な対応です。

新しいプラグインが利用可能になった際に、さらなる移行手順を提供する予定です。
Google による新しい DSL が、Kotlin Multiplatform における Android ターゲットサポートの推奨オプションとなります。

詳細は、[Kotlin Multiplatform 互換性ガイド](https://kotlinlang.org/docs/multiplatform/multiplatform-compatibility-guide.html#rename-of-android-target-to-androidtarget) を参照してください。

### 同じタイプのターゲットの複数宣言サポートを終了 {id="dropped-support-for-declaring-multiple-targets-of-the-same-type"}

Kotlin 2.1.0 より前は、マルチプラットフォームプロジェクトで同じタイプの複数のターゲットを宣言することができました。
しかし、これによりターゲット間の区別や共有ソースセットの効果的なサポートが困難になっていました。
ほとんどの場合、個別の Gradle プロジェクトを使用するなど、よりシンプルな構成のほうが適切に機能します。
詳しいガイダンスと移行方法の例については、Kotlin Multiplatform 互換性ガイドの [同種のターゲットを複数宣言する](https://kotlinlang.org/docs/multiplatform/multiplatform-compatibility-guide.html#declaring-several-similar-targets) を参照してください。

Kotlin 1.9.20 では、マルチプラットフォームプロジェクトで同じタイプのターゲットを複数宣言した場合に非推奨の警告が出力されていました。
Kotlin 2.1.0 では、Kotlin/JS ターゲットを除くすべてのターゲットで、この非推奨警告がエラーになりました。
Kotlin/JS ターゲットが除外されている理由については、[YouTrack のこちらの課題](https://youtrack.jetbrains.com/issue/KT-47038/KJS-MPP-Split-JS-target-into-JsBrowser-and-JsNode) を参照してください。

## Kotlin/Native {id="kotlin-native"}

Kotlin 2.1.0 には、[`iosArm64` ターゲットサポートのアップグレード](#iosarm64-promoted-to-tier-1)、
[cinterop キャッシュプロセスの改善](#changes-to-caching-in-cinterop)、およびその他のアップデートが含まれています。

### iosArm64 が Tier 1 に昇格 {id="iosarm64-promoted-to-tier-1"}

[Kotlin Multiplatform](https://kotlinlang.org/docs/multiplatform/get-started.html) 開発において極めて重要である `iosArm64` ターゲットが Tier 1 に昇格しました。これは Kotlin/Native コンパイラにおける最高レベルのサポートです。

これは、コンパイルと実行が可能であることを保証するために、このターゲットが CI パイプラインで定期的にテストされることを意味します。
また、このターゲット向けにコンパイラリリース間でのソースおよびバイナリ互換性も提供します。

ターゲット Tier の詳細については、[Kotlin/Native ターゲットサポート](native-target-support.md) を参照してください。

### LLVM を 11.1.0 から 16.0.0 へアップデート {id="llvm-update-from-11-1-0-to-16-0-0"}

Kotlin 2.1.0 では、LLVM をバージョン 11.1.0 から 16.0.0 に更新しました。
新しいバージョンにはバグ修正とセキュリティアップデートが含まれています。
特定の場合において、コンパイラの最適化とコンパイルの高速化も提供されます。

プロジェクトに Linux ターゲットがある場合、Kotlin/Native コンパイラがすべての Linux ターゲットに対してデフォルトで `lld` リンカーを使用するようになった点にご注意ください。

このアップデートがコードに影響を与えることはないはずですが、問題が発生した場合は [課題トラッカー](http://kotl.in/issue) までご報告ください。

### cinterop におけるキャッシュの変更 {id="changes-to-caching-in-cinterop"}

Kotlin 2.1.0 では、cinterop のキャッシュ処理を変更しています。
[`CacheableTask`](https://docs.gradle.org/current/javadoc/org/gradle/api/tasks/CacheableTask.html) アノテーションタイプは使用されなくなりました。
新しい推奨アプローチは、[`cacheIf`](https://docs.gradle.org/current/kotlin-dsl/gradle/org.gradle.api.tasks/-task-outputs/cache-if.html) 出力タイプを使用してタスクの結果をキャッシュすることです。

これにより、[定義ファイル](native-definition-file.md)で指定されたヘッダーファイルの変更を `UP-TO-DATE` チェックが検出できず、
ビルドシステムによるコードの再コンパイルが妨げられていた問題が解決されるはずです。

### mimalloc メモリアロケータの非推奨化 {id="deprecation-of-the-mimalloc-memory-allocator"}

Kotlin 1.9.0 において新しいメモリアロケータを導入し、Kotlin 1.9.20 でデフォルトとして有効にしました。
新しいアロケータは、ガベージコレクションをより効率的にし、
Kotlin/Native メモリマネージャーの実行時パフォーマンスを向上させるように設計されています。

新しいメモリアロケータは、以前のデフォルトアロケータであった [mimalloc](https://github.com/microsoft/mimalloc) を置き換えました。
そして今回、Kotlin/Native コンパイラにおいて mimalloc を非推奨（deprecated）とする運びとなりました。

ビルドスクリプトから `-Xallocator=mimalloc` コンパイラオプションを削除できるようになりました。
問題が発生した場合は、[課題トラッカー](http://kotl.in/issue) までご報告ください。

Kotlin におけるメモリアロケータおよびガベージコレクションの詳細については、
[Kotlin/Native メモリ管理](native-memory-manager.md) を参照してください。

## Kotlin/Wasm {id="kotlin-wasm"}

Kotlin/Wasm には、[インクリメンタルコンパイルのサポート](#support-for-incremental-compilation)をはじめとする複数のアップデートが加えられました。

### インクリメンタルコンパイルのサポート {id="support-for-incremental-compilation"}

以前は、Kotlin コードの一部を変更しただけでも、Kotlin/Wasm ツールチェーンはコードベース全体を再コンパイルする必要がありました。

2.1.0 以降、Wasm ターゲットでインクリメンタルコンパイル（増分コンパイル）がサポートされるようになりました。
開発タスクにおいて、コンパイラは前回のコンパイルからの変更に関連するファイルのみを再コンパイルするようになり、
コンパイル時間が大幅に短縮されます。

この変更により、現時点でコンパイル速度が 2 倍になっており、今後のリリースでさらに改善していく予定です。

現在のセットアップでは、Wasm ターゲットのインクリメンタルコンパイルはデフォルトで無効になっています。
インクリメンタルコンパイルを有効にするには、プロジェクトの `local.properties` または `gradle.properties` ファイルに以下の行を追加します。

```none
# gradle.properties
kotlin.incremental.wasm=true
```

ぜひ Kotlin/Wasm のインクリメンタルコンパイルを試し、[フィードバックを共有してください](https://youtrack.jetbrains.com/issue/KT-72158/Kotlin-Wasm-incremental-compilation-feedback)。
皆様からのご意見は、この機能をより早く安定化させ、デフォルトで有効にするのに役立ちます。

### ブラウザ API を単独の kotlinx-browser ライブラリへ移動 {id="browser-apis-moved-to-the-kotlinx-browser-stand-alone-library"}

以前は、Web API および関連するターゲットユーティリティの宣言は Kotlin/Wasm 標準ライブラリの一部でした。

本リリースでは、`org.w3c.*` の宣言が Kotlin/Wasm 標準ライブラリから新しい [kotlinx-browser ライブラリ](https://github.com/kotlin/kotlinx-browser) に移動されました。
このライブラリには、`org.khronos.webgl`、`kotlin.dom`、`kotlinx.browser` などの他の Web 関連パッケージも含まれています。

この分離によってモジュール性がもたらされ、Kotlin のリリースサイクル外で Web 関連の API を個別にアップデートできるようになります。
また、Kotlin/Wasm 標準ライブラリには、あらゆる JavaScript 環境で利用可能な宣言のみが含まれるようになります。

移動されたパッケージの宣言を使用するには、プロジェクトのビルド設定ファイルに `kotlinx-browser` の依存関係を追加する必要があります。

```kotlin
// build.gradle.kts
val wasmJsMain by getting {
    dependencies {
        implementation("org.jetbrains.kotlinx:kotlinx-browser:0.3")
    }
}
```

### Kotlin/Wasm のデバッグ体験の向上 {id="improved-debugging-experience-for-kotlin-wasm"}

以前は、Web ブラウザで Kotlin/Wasm コードをデバッグする際、
デバッグインターフェースに変数プロパティの低レベルな内部表現が表示されることがありました。
そのため、アプリケーションの現在の状態を追跡するのが困難になることがよくありました。

![Kotlin/Wasm の以前のデバッガー](wasm-old-debugger.png){width=700}

この体験を改善するため、変数ビューにカスタムフォーマッター（custom formatters）が追加されました。
この実装には、Firefox や Chromium ベースの主要なブラウザでサポートされている [カスタムフォーマッター API](https://firefox-source-docs.mozilla.org/devtools-user/custom_formatters/index.html) を使用しています。

この変更により、変数の値をよりわかりやすく直感的な方法で表示・特定できるようになりました。

![Kotlin/Wasm の改善されたデバッガー](wasm-debugger-improved.png){width=700}

新しいデバッグ体験を試すには:

1. `wasmJs {}` のコンパイラオプションに以下のコンパイラオプションを追加します。

   ```kotlin
   // build.gradle.kts
   kotlin {
       wasmJs {
           // ...
   
           compilerOptions {
               freeCompilerArgs.add("-Xwasm-debugger-custom-formatters")
           }
       }
   }
   ```

2. ブラウザでカスタムフォーマッターを有効にします。

   * Chrome DevTools の場合、**Settings | Preferences | Console** から有効にできます。

     ![Chrome でカスタムフォーマッターを有効にする](wasm-custom-formatters-chrome.png){width=700}

   * Firefox DevTools の場合、**Settings | Advanced settings** から有効にできます。

     ![Firefox でカスタムフォーマッターを有効にする](wasm-custom-formatters-firefox.png){width=700}

### Kotlin/Wasm バイナリサイズの削減 {id="reduced-size-of-kotlin-wasm-binaries"}

製品向けビルド（production builds）で生成される Wasm バイナリのサイズが最大 30% 削減され、
パフォーマンスの向上が見られる場合があります。
これは、Binaryen の `--closed-world`、`--type-ssa`、`--type-merging` オプションが
すべての Kotlin/Wasm プロジェクトで安全に使用できると判断され、デフォルトで有効になったためです。

### Kotlin/Wasm における JavaScript 配列の相互運用性の改善 {id="improved-javascript-array-interoperability-in-kotlin-wasm"}

Kotlin/Wasm の標準ライブラリには JavaScript 配列用の `JsArray<T>` 型が用意されていますが、
`JsArray<T>` を Kotlin ネイティブの `Array` や `List` 型に変換する直接的なメソッドはありませんでした。

このギャップにより、配列変換用のカスタム関数を作成する必要があり、Kotlin コードと JavaScript コード間の相互運用が複雑になっていました。

本リリースでは、`JsArray<T>` と `Array<T>` を相互に自動変換するアダプター関数が導入され、
配列操作が簡素化されました。

以下は、ジェネリック型間の変換の例です（Kotlin の `List<T>` および `Array<T>` と JavaScript の `JsArray<T>`）。

```kotlin
val list: List<JsString> =
    listOf("Kotlin", "Wasm").map { it.toJsString() }

// .toJsArray() を使用して List または Array を JsArray に変換
val jsArray: JsArray<JsString> = list.toJsArray()

// .toArray() および .toList() を使用して Kotlin 型に戻す
val kotlinArray: Array<JsString> = jsArray.toArray()
val kotlinList: List<JsString> = jsArray.toList()
```

型付き配列（TypedArray）を Kotlin の対応する型に変換するための同様のメソッドも用意されています
（例: `IntArray` と `Int32Array`）。詳細な情報と実装については、
[`kotlinx-browser` リポジトリ](https://github.com/Kotlin/kotlinx-browser/blob/dfbdceed314567983c98f1d66e8c2e10d99c5a55/src/wasmJsMain/kotlin/arrayCopy.kt) を参照してください。

以下は、型付き配列間の変換の例です（Kotlin の `IntArray` と JavaScript の `Int32Array`）。

```kotlin
import org.khronos.webgl.*

    // ...

    val intArray: IntArray = intArrayOf(1, 2, 3)
    
    // .toInt32Array() を使用して Kotlin の IntArray を JavaScript の Int32Array に変換
    val jsInt32Array: Int32Array = intArray.toInt32Array()
    
    // toIntArray() を使用して JavaScript の Int32Array を Kotlin の IntArray に戻す
    val kotlinIntArray: IntArray = jsInt32Array.toIntArray()
```

### Kotlin/Wasm における JavaScript 例外の詳細へのアクセスサポート {id="support-for-accessing-javascript-exception-details-in-kotlin-wasm"}

以前は、Kotlin/Wasm で JavaScript の例外が発生した際、
`JsException` 型は元の JavaScript エラーの詳細を含まない汎用的なメッセージしか提供していませんでした。

Kotlin 2.1.0 以降では、特定のコンパイラオプションを有効にすることで、
元のエラーメッセージとスタックトレースを含めるように `JsException` を構成できるようになりました。
これにより、JavaScript に起因する問題の診断に役立つコンテキストがより多く提供されます。

この動作は `WebAssembly.JSTag` API に依存しており、特定のブラウザでのみ利用可能です。

* **Chrome**: バージョン 115 以降でサポート
* **Firefox**: バージョン 129 以降でサポート
* **Safari**: 現時点では未サポート

デフォルトで無効になっているこの機能を有効にするには、
`build.gradle.kts` ファイルに以下のコンパイラオプションを追加します。

```kotlin
// build.gradle.kts
kotlin {
    wasmJs {
        compilerOptions {
            freeCompilerArgs.add("-Xwasm-attach-js-exception")
        }
    }
}
```

以下は、新しい動作を示す例です。

```kotlin
external object JSON {
    fun <T: JsAny> parse(json: String): T
}

fun main() {
    try {
        JSON.parse("an invalid JSON")
    } catch (e: JsException) {
        println("Thrown value is: ${e.thrownValue}")
        // SyntaxError: Unexpected token 'a', "an invalid JSON" is not valid JSON

        println("Message: ${e.message}")
        // Message: Unexpected token 'a', "an invalid JSON" is not valid JSON

        println("Stacktrace:")
        // Stacktrace:

        // 完全な JavaScript スタックトレースを出力
        e.printStackTrace()
    }
}
```

`-Xwasm-attach-js-exception` オプションを有効にすると、`JsException` は JavaScript エラーの具体的な詳細を提供します。
このオプションを指定しない場合、`JsException` には JavaScript コードの実行中に例外がスローされたことを示す一般的なメッセージのみが含まれます。

### デフォルトエクスポートの非推奨化 {id="deprecation-of-default-exports"}

名前付きエクスポートへの移行の一環として、
以前は JavaScript における Kotlin/Wasm のエクスポートに対してデフォルトインポート（default import）が使用された場合、コンソールにエラーが出力されていました。

2.1.0 では、名前付きエクスポートを完全にサポートするために、デフォルトインポートが完全に削除されました。

Kotlin/Wasm ターゲット向けに JavaScript でコーディングする場合、デフォルトインポートの代わりに対応する名前付きインポートを使用する必要があります。

この変更は、名前付きエクスポートへの移行サイクルの最終フェーズとなります。

**バージョン 2.0.0:** デフォルトエクスポート経由でのエンティティのエクスポートが非推奨であることを説明する警告メッセージがコンソールに出力されていました。

**バージョン 2.0.20:** 対応する名前付きインポートの使用を求めるエラーが発生していました。

**バージョン 2.1.0:** デフォルトインポートの使用が完全に削除されました。

### サブプロジェクト固有の Node.js 設定 {id="subproject-specific-node-js-settings"}

`rootProject` に対する `NodeJsRootPlugin` クラスのプロパティを定義することで、プロジェクトの Node.js 設定を構成できます。
2.1.0 では、新しいクラス `NodeJsPlugin` を使用して、サブプロジェクトごとにこれらの設定を構成できるようになりました。
以下は、サブプロジェクトに対して特定の Node.js バージョンを設定する方法を示す例です。

```kotlin
// build.gradle.kts
project.plugins.withType<org.jetbrains.kotlin.gradle.targets.js.nodejs.NodeJsPlugin> {
    project.the<org.jetbrains.kotlin.gradle.targets.js.nodejs.NodeJsEnvSpec>().version = "22.0.0"
}
```

プロジェクト全体に対してこの新しいクラスを使用するには、`allprojects {}` ブロックに同じコードを追加します。

```kotlin
// build.gradle.kts
allprojects {
    project.plugins.withType<org.jetbrains.kotlin.gradle.targets.js.nodejs.NodeJsPlugin> {
        project.the<org.jetbrains.kotlin.gradle.targets.js.nodejs.NodeJsEnvSpec>().version = "your Node.js version"
    }
}
```

また、Gradle コンベンションプラグインを使用して、サブプロジェクトの特定のセットに設定を適用することもできます。

## Kotlin/JS {id="kotlin-js"}

### プロパティにおける非識別子文字のサポート {id="support-for-non-identifier-characters-in-properties"}

Kotlin/JS ではこれまで、バッククォートで囲まれたスペースを含む[テストメソッド名](coding-conventions.md#names-for-test-methods)を使用できませんでした。

同様に、ハイフンやスペースなど、Kotlin の識別子として許可されていない文字を含む JavaScript オブジェクトのプロパティにアクセスすることもできませんでした。

```kotlin
external interface Headers {
    var accept: String?

    // ハイフンのため Kotlin 識別子として無効
    var `content-length`: String?
}

val headers: Headers = TODO("value provided by a JS library")
val accept = headers.accept
// プロパティ名に含まれるハイフンのためエラーが発生
val length = headers.`content-length`
```

この挙動は、非識別子文字を使用してそのようなプロパティへのアクセスを許可している JavaScript や TypeScript とは異なっていました。

Kotlin 2.1.0 以降、この機能はデフォルトで有効になっています。
Kotlin/JS でバッククォート（``）および `@JsName` アノテーションを使用して、
非識別子文字を含む JavaScript プロパティとやり取りしたり、テストメソッド名に使用したりできるようになりました。

さらに、`@JsName` および `@JsQualifier` アノテーションを使用して、Kotlin のプロパティ名を対応する JavaScript のプロパティにマッピングできます。

```kotlin
object Bar {
    val `property example`: String = "bar"
}

@JsQualifier("fooNamespace")
external object Foo {
    val `property example`: String
}

@JsExport
object Baz {
    val `property example`: String = "bar"
}

fun main() {
    // JavaScript では、これは Bar.property_example_HASH にコンパイルされる
    println(Bar.`property example`)
    // JavaScript では、これは fooNamespace["property example"] にコンパイルされる
    println(Foo.`property example`)
    // JavaScript では、これは Baz["property example"] にコンパイルされる
    println(Baz.`property example`)
}
```

### ES2015 アロー関数の生成サポート {id="support-for-generating-es2015-arrow-functions"}

Kotlin 2.1.0 では、Kotlin/JS において無名関数の代わりに `(a, b) => expression` のような ES2015 アロー関数を生成するサポートが導入されました。

アロー関数を使用することで、特に実験的な `-Xir-generate-inline-anonymous-functions` モードを使用している場合に、
プロジェクトのバンドルサイズを削減できます。
また、生成されるコードがモダンな JS により適合するようになります。

この機能は、ES2015 をターゲットにしている場合にデフォルトで有効になります。
あるいは、`-Xes-arrow-functions` コマンドライン引数を使用して有効にすることもできます。

ES2015 の詳細については、[公式ドキュメントの ES2015 (ECMAScript 2015, ES6)](https://262.ecma-international.org/6.0/) を参照してください。

## Gradle の改善 {id="gradle-improvements"}

Kotlin 2.1.0 は、Gradle 7.6.3 から 8.6 までと完全な互換性があります。
1 つの例外を除き、Gradle バージョン 8.7 から 8.10 もサポートされています。
Kotlin Multiplatform Gradle プラグインを使用している場合、
JVM ターゲットで `withJava()` 関数を呼び出しているマルチプラットフォームプロジェクトにおいて、非推奨の警告が表示されることがあります。
この問題はできる限り早く修正する予定です。

詳細については、[YouTrack の関連課題](https://youtrack.jetbrains.com/issue/KT-66542) を参照してください。

最新の Gradle リリースまでのバージョンを使用することも可能ですが、
その場合は非推奨の警告が発生したり、一部の新しい Gradle 機能が動作しなかったりする可能性があることに留意してください。

### サポートされる最小 AGP バージョンが 7.3.1 に引き上げ {id="minimum-supported-agp-version-bumped-to-7-3-1"}

Kotlin 2.1.0 以降、サポートされる Android Gradle プラグインの最小バージョンは 7.3.1 になりました。

### サポートされる最小 Gradle バージョンが 7.6.3 に引き上げ {id="minimum-supported-gradle-version-bumped-to-7-6-3"}

Kotlin 2.1.0 以降、サポートされる Gradle の最小バージョンは 7.6.3 になりました。

### Kotlin Gradle プラグイン拡張向けの新しい API {id="new-api-for-kotlin-gradle-plugin-extensions"}

Kotlin 2.1.0 では、Kotlin Gradle プラグインを構成するための独自のプラグインをより簡単に作成できるようにする新しい API が導入されました。
この変更により `KotlinTopLevelExtension` および `KotlinTopLevelExtensionConfig` インターフェースが非推奨となり、
プラグイン作成者向けに以下のインターフェースが導入されました。

| 名前 | 説明 |
|---|---|
| `KotlinBaseExtension` | プロジェクト全体に対する共通の Kotlin JVM、Android、および Multiplatform プラグインオプションを構成するためのプラグイン DSL 拡張タイプ:<list><li>`org.jetbrains.kotlin.jvm`</li><li>`org.jetbrains.kotlin.android`</li><li>`org.jetbrains.kotlin.multiplatform`</li></list> |
| `KotlinJvmExtension` | プロジェクト全体に対する Kotlin **JVM** プラグインオプションを構成するためのプラグイン DSL 拡張タイプ。 |
| `KotlinAndroidExtension` | プロジェクト全体に対する Kotlin **Android** プラグインオプションを構成するためのプラグイン DSL 拡張タイプ。 |

例えば、JVM プロジェクトと Android プロジェクトの両方にコンパイラオプションを設定したい場合は、`KotlinBaseExtension` を使用します。

```kotlin
configure<KotlinBaseExtension> {
    if (this is HasConfigurableKotlinCompilerOptions<*>) {
        with(compilerOptions) {
            if (this is KotlinJvmCompilerOptions) {
                jvmTarget.set(JvmTarget.JVM_17)
            }
        }
    }
}
```

これにより、JVM プロジェクトと Android プロジェクトの両方で JVM ターゲットが 17 に設定されます。

JVM プロジェクト専用にコンパイラオプションを設定するには、`KotlinJvmExtension` を使用します。

```kotlin
configure<KotlinJvmExtension> {
    compilerOptions {
        jvmTarget.set(JvmTarget.JVM_17)
    }

    target.mavenPublication {
        groupId = "com.example"
        artifactId = "example-project"
        version = "1.0-SNAPSHOT"
    }
}
```

この例でも同様に、JVM プロジェクトの JVM ターゲットを 17 に設定しています。
また、出力が Maven リポジトリに公開されるように、プロジェクトの Maven パブリケーションも構成しています。

`KotlinAndroidExtension` もまったく同じ方法で使用できます。

### Kotlin Gradle プラグイン API からコンパイラシンボルを不可視化 {id="compiler-symbols-hidden-from-the-kotlin-gradle-plugin-api"}

以前は、KGP のランタイム依存関係に `org.jetbrains.kotlin:kotlin-compiler-embeddable` が含まれていたため、
ビルドスクリプトのクラスパスで内部コンパイラシンボルが利用可能になっていました。
これらのシンボルは、内部での使用のみを意図したものでした。

Kotlin 2.1.0 以降、KGP は自身の JAR ファイル内に `org.jetbrains.kotlin:kotlin-compiler-embeddable` のクラスファイルのサブセットをバンドルし、それらを段階的に削除しています。
この変更は、互換性の問題を防止し、KGP のメンテナンスを簡素化することを目的としています。

ビルドロジックの他の部分（`kotlinter` などのプラグインなど）が、KGP にバンドルされているバージョンとは異なるバージョンの
`org.jetbrains.kotlin:kotlin-compiler-embeddable` に依存している場合、競合や実行時例外が発生する可能性があります。

このような問題を防ぐため、KGP と並んでビルドクラスパスに `org.jetbrains.kotlin:kotlin-compiler-embeddable` が存在する場合、KGP は警告を表示するようになりました。

長期的な解決策として、`org.jetbrains.kotlin:kotlin-compiler-embeddable` のクラスを使用しているプラグイン作成者の方には、それらを分離されたクラスローダー（isolated classloader）で実行することをお勧めします。
例えば、クラスローダー分離またはプロセス分離を備えた [Gradle Workers API](https://docs.gradle.org/current/userguide/worker_api.html) を使用してこれを実現できます。

#### Gradle Workers API の使用 {id="using-the-gradle-workers-api"}

この例は、Gradle プラグインを生成するプロジェクトにおいて Kotlin コンパイラを安全に使用する方法を示しています。
まず、ビルドスクリプトに compile-only の依存関係を追加します。
これにより、コンパイル時にのみシンボルが利用可能になります。

```kotlin
// build.gradle.kts
dependencies {
    compileOnly("org.jetbrains.kotlin:kotlin-compiler-embeddable:%kotlinVersion%")
}
```

次に、Kotlin コンパイラのバージョンを出力する Gradle ワークアクションを定義します。

```kotlin
import org.gradle.workers.WorkAction
import org.gradle.workers.WorkParameters
import org.jetbrains.kotlin.config.KotlinCompilerVersion
abstract class ActionUsingKotlinCompiler : WorkAction<WorkParameters.None> {
    override fun execute() {
        println("Kotlin compiler version: ${KotlinCompilerVersion.getVersion()}")
    }
}
```

次に、クラスローダー分離を使用してこのアクションをワーカーエグゼキューターに送信するタスクを作成します。

```kotlin
import org.gradle.api.DefaultTask
import org.gradle.api.file.ConfigurableFileCollection
import org.gradle.api.tasks.Classpath
import org.gradle.api.tasks.TaskAction
import org.gradle.workers.WorkerExecutor
import javax.inject.Inject
abstract class TaskUsingKotlinCompiler: DefaultTask() {
    @get:Inject
    abstract val executor: WorkerExecutor

    @get:Classpath
    abstract val kotlinCompiler: ConfigurableFileCollection

    @TaskAction
    fun compile() {
        val workQueue = executor.classLoaderIsolation {
            classpath.from(kotlinCompiler)
        }
        workQueue.submit(ActionUsingKotlinCompiler::class.java) {}
    }
}
```

最後に、Gradle プラグインで Kotlin コンパイラのクラスパスを構成します。

```kotlin
import org.gradle.api.Plugin
import org.gradle.api.Project
abstract class MyPlugin: Plugin<Project> {
    override fun apply(target: Project) {
        val myDependencyScope = target.configurations.create("myDependencyScope")
        target.dependencies.add(myDependencyScope.name, "$KOTLIN_COMPILER_EMBEDDABLE:$KOTLIN_COMPILER_VERSION")
        val myResolvableConfiguration = target.configurations.create("myResolvable") {
            extendsFrom(myDependencyScope)
        }
        target.tasks.register("myTask", TaskUsingKotlinCompiler::class.java) {
            kotlinCompiler.from(myResolvableConfiguration)
        }
    }

    companion object {
        const val KOTLIN_COMPILER_EMBEDDABLE = "org.jetbrains.kotlin:kotlin-compiler-embeddable"
        const val KOTLIN_COMPILER_VERSION = "%kotlinVersion%"
    }
}
```

## Compose コンパイラのアップデート {id="compose-compiler-updates"}

### 複数の安定性設定ファイルのサポート {id="support-for-multiple-stability-configuration-files"}

Compose コンパイラは複数の安定性設定ファイル（stability configuration files）を解釈できますが、以前の Compose Compiler Gradle プラグインの `stabilityConfigurationFile` オプションでは単一のファイルしか指定できませんでした。
Kotlin 2.1.0 ではこの機能が改修され、単一のモジュールに対して複数の安定性設定ファイルを使用できるようになりました。

* `stabilityConfigurationFile` オプションは非推奨（deprecated）になりました。
* `ListProperty<RegularFile>` 型を持つ新しいオプション `stabilityConfigurationFiles` が追加されました。

新しいオプションを使用して Compose コンパイラに複数のファイルを渡す方法は以下のとおりです。

```kotlin
// build.gradle.kt
composeCompiler {
    stabilityConfigurationFiles.addAll(
        project.layout.projectDirectory.file("configuration-file1.conf"),
        project.layout.projectDirectory.file("configuration-file2.conf"),
    )
}
```

### 一時停止可能なコンポジション（Pausable composition） {id="pausable-composition"}

Pausable composition は、コンパイラがスキップ可能な関数を生成する方法を変更する新しい実験的（Experimental）な機能です。
この機能を有効にすると、実行時のスキップポイントでコンポジションを中断（suspend）できるようになり、時間のかかるコンポジション処理を複数のフレームに分割できます。
Pausable composition は、遅延リスト（lazy lists）やその他のパフォーマンス重視のコンポーネントでコンテンツを先読み（prefetch）し、ブロッキング方式で実行された場合に発生する可能性のあるフレーム落ち（drop frames）を防ぐために使用されます。

Pausable composition を試すには、Compose コンパイラの Gradle 設定に以下の機能フラグを追加してください。

```kotlin
// build.gradle.kts
composeCompiler {
    featureFlags = setOf(
        ComposeFeatureFlag.PausableComposition
    )
}
```

> この機能のランタイムサポートは、`androidx.compose.runtime` のバージョン 1.8.0-alpha02 で追加されました。
> これより古いランタイムバージョンで使用した場合、この機能フラグは効果がありません。
>
{style="note"}

### open および override された @Composable 関数の変更 {id="changes-to-open-and-overridden-composable-functions"}

仮想関数（virtual: open、abstract、および override された関数）である `@Composable` 関数は、再起動（restartable）できなくなりました。
再起動可能なグループ用のコード生成において、継承関係がある場合に[正しく動作しない](https://issuetracker.google.com/329477544)呼び出しが生成され、実行時クラッシュを引き起こしていました。

これにより、仮想関数は再起動（restart）やスキップ（skip）が行われなくなります。
状態が無効化されると、ランタイムは代わりにその親コンポーザブルを再コンポーズ（recompose）します。
コードが再コンポジションに敏感な場合、実行時の動作の変化に気づく可能性があります。

### パフォーマンスの向上 {id="performance-improvements"}

Compose コンパイラは以前、`@Composable` 型を変換するためにモジュールの IR の完全なコピーを作成していました。
Compose に関連しない要素をコピーすることによるメモリ消費量の増加だけでなく、この動作は[特定のコーナーケース](https://issuetracker.google.com/365066530)においてダウンストリームのコンパイラプラグインを破損させていました。

このコピー操作が削除されたため、コンパイル時間の高速化が期待できます。

## 標準ライブラリ {id="standard-library"}

### 標準ライブラリ API の非推奨レベル（deprecation severity）の変更 {id="changes-to-the-deprecation-severity-of-standard-library-apis"}

Kotlin 2.1.0 では、いくつかの標準ライブラリ API の非推奨レベルを警告（warning）からエラー（error）に引き上げます。
コードがこれらの API に依存している場合は、互換性を確保するためにアップデートする必要があります。
主な変更点は以下のとおりです。

* **`Char` および `String` のロケール依存ケース変換関数が非推奨に:**
  `Char.toLowerCase()`、`Char.toUpperCase()`、`String.toUpperCase()`、`String.toLowerCase()` などの関数は非推奨となり、使用するとエラーになります。
  これらはロケールに依存しない代替関数や、他のケース変換メカニズムに置き換えてください。
  デフォルトロケールを引き続き使用したい場合は、ロケールを明示的に指定して `String.toLowerCase()` などの呼び出しを `String.lowercase(Locale.getDefault())` に置き換えます。
  ロケールに依存しない変換を行う場合は、デフォルトでインバリアントロケールを使用する `String.lowercase()` に置き換えてください。

* **Kotlin/Native の freezing API が非推奨に:**
  以前 `@FreezingIsDeprecated` アノテーションが付けられていたフリーズ（freezing）関連の宣言を使用すると、エラーが発生するようになりました。
  この変更は、スレッド間でオブジェクトを共有するためにオブジェクトのフリーズが必要だった Kotlin/Native のレガシーメモリマネージャーからの移行を反映したものです。
  新しいメモリモデルにおいてフリーズ関連の API から移行する方法については、[Kotlin/Native 移行ガイド](native-migration-guide.md#update-your-code)を参照してください。
  詳細については、[フリーズの非推奨に関する告知](whatsnew1720.md#freezing)を参照してください。

* **`appendln()` が非推奨になり `appendLine()` が推奨に:**
  `StringBuilder.appendln()` および `Appendable.appendln()` 関数は非推奨となり、使用するとエラーになります。
  これらを置き換えるには、代わりに `StringBuilder.appendLine()` または `Appendable.appendLine()` 関数を使用してください。
  `appendln()` 関数が非推奨になったのは、Kotlin/JVM において OS ごとにデフォルト値が異なる `line.separator` システムプロパティを使用していたためです。Kotlin/JVM では、このプロパティのデフォルトは Windows では `\r\n` (CR LF) であり、他のシステムでは `\n` (LF) です。
  一方、`appendLine()` 関数は改行文字として一貫して `\n` (LF) を使用するため、プラットフォーム間で一貫した動作が保証されます。

このリリースで影響を受ける API の完全なリストについては、YouTrack の課題 [KT-71628](https://youtrack.jetbrains.com/issue/KT-71628) を参照してください。

### java.nio.file.Path 用の安定版ファイルツリー走査拡張関数 {id="stable-file-tree-traversal-extensions-for-java-nio-file-path"}

Kotlin 1.7.20 では、ファイルツリーを走査できる `java.nio.file.Path` クラス用の実験的（Experimental）な[拡張関数](extensions.md#extension-functions)が導入されました。
Kotlin 2.1.0 では、以下のファイルツリー走査拡張が[安定版（Stable）](components-stability.md#stability-levels-explained)になりました。

* `walk()`: 指定されたパスをルートとするファイルツリーを遅延走査します。
* `fileVisitor()`: `FileVisitor` を個別に作成できるようにします。
  `FileVisitor` は、走査中にディレクトリやファイルに対して実行されるアクションを指定します。
* `visitFileTree(fileVisitor: FileVisitor, ...)`: ファイルツリーを走査し、検出された各エントリに対して指定された `FileVisitor` を呼び出します。内部的には `java.nio.file.Files.walkFileTree()` 関数を使用します。
* `visitFileTree(..., builderAction: FileVisitorBuilder.() -> Unit)`: 指定された `builderAction` で `FileVisitor` を作成し、`visitFileTree(fileVisitor, ...)` 関数を呼び出します。
* `sealed interface FileVisitorBuilder`: カスタムの `FileVisitor` 実装を定義できるようにします。
* `enum class PathWalkOption`: `Path.walk()` 関数の走査オプションを提供します。

以下の例では、これらのファイル走査 API を使用してカスタムの `FileVisitor` の動作を作成し、ファイルやディレクトリのアクセスに対する特定のアクションを定義する方法を示しています。

たとえば、明示的に `FileVisitor` を作成して後で使用できます。

```kotlin
val cleanVisitor = fileVisitor {
    onPreVisitDirectory { directory, attributes ->
        // プレースホルダー: ディレクトリ訪問時のロジックを追加
        FileVisitResult.CONTINUE
    }

    onVisitFile { file, attributes ->
        // プレースホルダー: ファイル訪問時のロジックを追加
        FileVisitResult.CONTINUE
    }
}

// プレースホルダー: 走査前の一般的なセットアップ用のロジックをここに追加
projectDirectory.visitFileTree(cleanVisitor)
```

また、`builderAction` で `FileVisitor` を作成し、走査のためにすぐに使用することもできます。

```kotlin
projectDirectory.visitFileTree {
    // builderAction を定義:
    onPreVisitDirectory { directory, attributes ->
        // ディレクトリ訪問時のロジック
        FileVisitResult.CONTINUE
    }

    onVisitFile { file, attributes ->
        // ファイル訪問時のロジック
        FileVisitResult.CONTINUE
    }
}
```

さらに、`walk()` 関数を使用して指定されたパスをルートとするファイルツリーを走査することもできます。

```kotlin
fun traverseFileTree() {
    val cleanVisitor = fileVisitor {
        onPreVisitDirectory { directory, _ ->
            if (directory.name == "build") {
                directory.toFile().deleteRecursively()
                FileVisitResult.SKIP_SUBTREE
            } else {
                FileVisitResult.CONTINUE
            }
        }

        // .class 拡張子を持つファイルを削除
        onVisitFile { file, _ ->
            if (file.extension == "class") {
                file.deleteExisting()
            }
            FileVisitResult.CONTINUE
        }
    }

    // ルートディレクトリとファイルをセットアップ
    val rootDirectory = createTempDirectory("Project")

    // A.kt ファイルと A.class ファイルを含む src ディレクトリを作成
    rootDirectory.resolve("src").let { srcDirectory ->
        srcDirectory.createDirectory()
        srcDirectory.resolve("A.kt").createFile()
        srcDirectory.resolve("A.class").createFile()
    }

    // Project.jar ファイルを含む build ディレクトリを作成
    rootDirectory.resolve("build").let { buildDirectory ->
        buildDirectory.createDirectory()
        buildDirectory.resolve("Project.jar").createFile()
    }

    // walk() 関数を使用:
    val directoryStructure = rootDirectory.walk(PathWalkOption.INCLUDE_DIRECTORIES)
        .map { it.relativeTo(rootDirectory).toString() }
        .toList().sorted()
    println(directoryStructure)
    // "[, build, build/Project.jar, src, src/A.class, src/A.kt]"
  
    // cleanVisitor でファイルツリーを走査し、rootDirectory.visitFileTree(cleanVisitor) のクリーンアップルールを適用
    val directoryStructureAfterClean = rootDirectory.walk(PathWalkOption.INCLUDE_DIRECTORIES)
        .map { it.relativeTo(rootDirectory).toString() }
        .toList().sorted()
    println(directoryStructureAfterClean)
    // "[, src, src/A.kt]"
}
```

## ドキュメントの更新 {id="documentation-updates"}

Kotlin ドキュメントにいくつかの注目すべき変更が行われました。

### 言語コンセプト {id="language-concepts"}

* [Null 安全性](null-safety.md)ページの改善 – コード内で `null` 値を安全に処理する方法を学びます。
* [オブジェクト宣言と式](object-declarations.md)ページの改善 – クラスを定義し、単一のステップでインスタンスを作成する方法を学びます。
* [when 式と文](control-flow.md#when-expressions-and-statements)セクションの改善 – `when` 条件分岐とその使用方法について学びます。
* [Kotlin ロードマップ](roadmap.md)、[Kotlin の進化の原則](kotlin-evolution-principles.md)、および [Kotlin の言語機能と提案](kotlin-language-features-and-proposals.md)ページの更新 – Kotlin の計画、進行中の開発、および基本原則について学びます。

### Compose コンパイラ {id="compose-compiler"}

* [Compose コンパイラドキュメント](compose-compiler-migration-guide.md)が「コンパイラとプラグイン」セクションに配置 – Compose コンパイラ、コンパイラオプション、および移行手順について学びます。

### API リファレンス {id="api-references"}

* 新しい [Kotlin Gradle プラグイン API リファレンス](https://kotlinlang.org/api/kotlin-gradle-plugin) – Kotlin Gradle プラグインおよび Compose Compiler Gradle プラグインの API リファレンスを確認できます。

### マルチプラットフォーム開発 {id="multiplatform-development"}

* 新しい [マルチプラットフォーム向け Kotlin ライブラリの構築](https://kotlinlang.org/docs/api-guidelines-build-for-multiplatform.html)ページ – Kotlin Multiplatform 向けの Kotlin ライブラリを設計する方法を学びます。
* 新しい [Kotlin Multiplatform 入門](https://kotlinlang.org/docs/multiplatform/get-started.html)ページ – Kotlin Multiplatform の主要なコンセプト、依存関係、ライブラリなどについて学びます。
* 新しい [iOS との統合](https://kotlinlang.org/docs/multiplatform/multiplatform-ios-integration-overview.html)セクション – Kotlin Multiplatform の共有モジュールを iOS アプリに統合する方法を学びます。
* 新しい [Kotlin/Native の定義ファイル](native-definition-file.md)ページ – C および Objective-C ライブラリを使用するための定義ファイルを作成する方法を学びます。
* [WASI 入門](wasm-wasi.md) – さまざまな WebAssembly 仮想マシンで WASI を使用してシンプルな Kotlin/Wasm アプリケーションを実行する方法を学びます。

### ツール {id="tooling"}

* [新しい Dokka 移行ガイド](dokka-migration.md) – Dokka Gradle プラグイン v2 への移行方法を学びます。

## Kotlin 2.1.0 互換性ガイド {id="compatibility-guide-for-kotlin-2-1-0"}

Kotlin 2.1.0 は機能リリース（feature release）であるため、以前のバージョンの言語で記述されたコードと互換性のない変更が含まれる可能性があります。
これらの変更の詳細なリストについては、[Kotlin 2.1.0 互換性ガイド](compatibility-guide-21.md)を参照してください。

## Kotlin 2.1.0 のインストール {id="install-kotlin-2-1-0"}

IntelliJ IDEA 2023.3 および Android Studio Iguana (2023.2.1) Canary 15 以降、Kotlin プラグインは IDE に含まれるバンドルプラグインとして配布されています。つまり、JetBrains Marketplace からプラグインをインストールすることはできなくなりました。

新しい Kotlin バージョンにアップデートするには、ビルドスクリプトで [Kotlin バージョンを 2.1.0 に変更](releases.md#update-to-a-new-kotlin-version)してください。