[//]: # (title: K2コンパイラ移行ガイド)

Kotlin言語とそのエコシステムが進化を続ける中で、Kotlinコンパイラも同様に進化を遂げてきました。その最初のステップは、ロジックを共有し、異なるプラットフォーム向けのコード生成を簡素化する新しいJVMおよびJSのIR（Intermediate Representation：中間表現）バックエンドの導入でした。そして現在、その進化の次なる段階として、K2と呼ばれる新しいフロントエンドが登場しました。

![Kotlin K2コンパイラのアーキテクチャ](k2-compiler-architecture.svg){width=700}

K2コンパイラの登場により、Kotlinフロントエンドは完全に書き直され、より効率的な新しいアーキテクチャを備えるようになりました。新しいコンパイラがもたらす根本的な変更点は、より多くのセマンティック（意味論的）情報を含む単一の統一されたデータ構造を使用することです。このフロントエンドは、セマンティック解析、呼び出し解決（call resolution）、型推論を担当します。

新しいアーキテクチャと強化されたデータ構造により、K2コンパイラは以下の利点を提供します。

* **呼び出し解決と型推論の改善**。コンパイラの一貫性が向上し、コードをより正確に理解できるようになります。
* **新しい言語機能のためのシンタックスシュガーの導入が容易に**。今後、新機能が導入された際により簡潔で読みやすいコードが書けるようになります。
* **コンパイル時間の短縮**。コンパイル時間を[大幅に高速化](#performance-improvements)できます。
* **IDEパフォーマンスの向上**。IntelliJ IDEAとAndroid StudioはKotlinコードの解析にK2コンパイラを使用しており、安定性の向上とパフォーマンスの改善をもたらします。詳細については、[IDEでのサポート](#support-in-ides)を参照してください。

このガイドの内容:

* 新しいK2コンパイラの利点を説明します。
* 移行時に発生する可能性のある変更点と、それに応じてコードを適応させる方法を明らかにします。
* 以前のバージョンにロールバックする方法を説明します。

> 新しいK2コンパイラは、2.0.0以降デフォルトで有効になっています。Kotlin 2.0.0で提供される新機能や新しいK2コンパイラの詳細については、[Kotlin 2.0.0の新機能](whatsnew20.md)を参照してください。
>
{style="note"}

## パフォーマンスの改善 {id="performance-improvements"}

K2コンパイラのパフォーマンスを評価するために、2つのオープンソースプロジェクト（[Anki-Android](https://github.com/ankidroid/Anki-Android)と[Exposed](https://github.com/JetBrains/Exposed)）でパフォーマンステストを実施しました。主なパフォーマンス向上の結果は以下のとおりです。

* K2コンパイラは最大94%のコンパイル速度向上をもたらします。例えば、Anki-Androidプロジェクトでは、クリーンビルドの時間がKotlin 1.9.23の57.7秒からKotlin 2.0.0では29.7秒に短縮されました。
* K2コンパイラでは初期化フェーズが最大488%高速化されます。例えば、Anki-Androidプロジェクトでは、インクリメンタルビルドの初期化フェーズがKotlin 1.9.23の0.126秒からKotlin 2.0.0ではわずか0.022秒に短縮されました。
* Kotlin K2コンパイラは、以前のコンパイラと比較して解析フェーズが最大376%高速です。例えば、Anki-Androidプロジェクトでは、インクリメンタルビルドの解析時間がKotlin 1.9.23の0.581秒からKotlin 2.0.0ではわずか0.122秒へと大幅に削減されました。

これらの改善の詳細や、K2コンパイラのパフォーマンスをどのように分析したかについては、[ブログ記事](https://blog.jetbrains.com/kotlin/2024/04/k2-compiler-performance-benchmarks-and-how-to-measure-them-on-your-projects/)を参照してください。

## 言語機能の改善 {id="language-feature-improvements"}

Kotlin K2コンパイラは、[スマートキャスト](#smart-casts)および[Kotlin Multiplatform](#kotlin-multiplatform)に関する言語機能を改善します。

### スマートキャスト {id="smart-casts"}

Kotlinコンパイラは特定のケースにおいてオブジェクトをある型へと自動的にキャストできるため、明示的にキャストを指定する手間を省くことができます。これは[スマートキャスト](typecasts.md#smart-casts)と呼ばれます。Kotlin K2コンパイラは、従来よりもさらに多くのシナリオでスマートキャストを実行できるようになりました。

Kotlin 2.0.0では、以下の領域でスマートキャストに関する改善が行われました。

* [ローカル変数と以降のスコープ](#local-variables-and-further-scopes)
* [論理和（`or`）演算子による型チェック](#type-checks-with-the-logical-or-operator)
* [インライン関数](#inline-functions)
* [関数型を持つプロパティ](#properties-with-function-types)
* [例外処理](#exception-handling)
* [インクリメントおよびデクリメント演算子](#increment-and-decrement-operators)

#### ローカル変数と以降のスコープ {id="local-variables-and-further-scopes"}

以前は、変数が`if`条件内で`null`でないと評価された場合、その変数はスマートキャストされました。この変数に関する情報は、`if`ブロックのスコープ内へと共有されていました。

しかし、変数を`if`条件の**外**で宣言した場合、`if`条件内ではその変数に関する情報が利用できず、スマートキャストされませんでした。この動作は`when`式や`while`ループでも見られました。

Kotlin 2.0.0以降では、`if`、`when`、または`while`の条件で使用する前に変数を宣言した場合でも、コンパイラによって収集されたその変数に関する情報が対応するブロック内でアクセス可能となり、スマートキャストが行われます。

これは、boolean条件を変数に抽出したい場合などに便利です。変数に意味のある名前を付けることでコードの可読性が向上し、後でコード内でその変数を再利用できるようになります。例えば:

```kotlin
class Cat {
    fun purr() {
        println("Purr purr")
    }
}

fun petAnimal(animal: Any) {
    val isCat = animal is Cat
    if (isCat) {
        // Kotlin 2.0.0では、コンパイラがisCatの情報にアクセスできるため、
        // animalがCat型にスマートキャストされたことを認識できます。
        // したがって、purr()関数を呼び出すことができます。
        // Kotlin 1.9.20では、コンパイラはスマートキャストを認識しないため、
        // purr()関数の呼び出しはエラーを引き起こします。
        animal.purr()
    }
}

fun main(){
    val kitty = Cat()
    petAnimal(kitty)
    // Purr purr
}
```
{kotlin-runnable="true" kotlin-min-compiler-version="2.0" id="kotlin-smart-casts-k2-local-variables" validate="false"}

#### 論理和演算子による型チェック {id="type-checks-with-the-logical-or-operator"}

Kotlin 2.0.0では、オブジェクトの型チェックを`or`演算子（`||`）で組み合わせると、最も近い共通のスーパータイプにスマートキャストされます。この変更前は、常に`Any`型へのスマートキャストが行われていました。

以前は、プロパティへのアクセスや関数の呼び出しを行う前に、その後で手動でオブジェクトの型を再チェックする必要がありました。例えば:

```kotlin
interface Status {
    fun signal() {}
}

interface Ok : Status
interface Postponed : Status
interface Declined : Status

fun signalCheck(signalStatus: Any) {
    if (signalStatus is Postponed || signalStatus is Declined) {
        // signalStatusは共通のスーパータイプであるStatusにスマートキャストされる
        signalStatus.signal()
        // Kotlin 2.0.0より前では、signalStatusはAny型にスマートキャストされていたため、
        // signal()関数を呼び出すとUnresolved referenceエラーが発生していました。
        // 別の型チェックを行った後にのみ、signal()関数を正常に呼び出すことができました:
        
        // check(signalStatus is Status)
        // signalStatus.signal()
    }
}
```

> 共通のスーパータイプは、[ユニオン型 (Union type)](https://en.wikipedia.org/wiki/Union_type)の**近似**です。ユニオン型は[現在Kotlinではサポートされていません](https://youtrack.jetbrains.com/issue/KT-13108/Denotable-union-and-intersection-types)。
>
{style="note"}

#### インライン関数 {id="inline-functions"}

Kotlin 2.0.0では、K2コンパイラはインライン関数を従来とは異なる方法で処理し、他のコンパイラ解析と組み合わせてスマートキャストが安全かどうかを判断できるようになりました。

具体的には、インライン関数は暗黙的な[`callsInPlace`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.contracts/-contract-builder/calls-in-place.html)コントラクトを持つものとして扱われるようになりました。これにより、インライン関数に渡されたラムダ関数はその場で（in placeで）呼び出されることになります。ラムダ関数がその場で呼び出されるため、コンパイラはラムダ関数がその関数本体内に含まれる変数への参照をリークさせないことを認識できます。

コンパイラはこの知識を他のコンパイラ解析とともに使用し、キャプチャされた変数をスマートキャストしても安全かどうかを判断します。例えば:

```kotlin
interface Processor {
    fun process()
}

inline fun inlineAction(f: () -> Unit) = f()

fun nextProcessor(): Processor? = null

fun runProcessor(): Processor? {
    var processor: Processor? = null
    inlineAction {
        // Kotlin 2.0.0では、コンパイラはprocessorがローカル変数であり、
        // inlineAction()がインライン関数であることを認識しているため、
        // processorへの参照がリークすることはありません。
        // したがって、processorをスマートキャストしても安全です。
      
        // processorがnullでなければ、processorはスマートキャストされる
        if (processor != null) {
            // コンパイラはprocessorがnullでないことを認識しているため、
            // セーフコールは不要
            processor.process()

            // Kotlin 1.9.20では、セーフコールを行う必要がありました:
            // processor?.process()
        }

        processor = nextProcessor()
    }

    return processor
}
```

#### 関数型を持つプロパティ {id="properties-with-function-types"}

以前のバージョンのKotlinには、関数型を持つクラスプロパティがスマートキャストされないというバグがありました。Kotlin 2.0.0およびK2コンパイラでは、この動作を修正しました。例えば:

```kotlin
class Holder(val provider: (() -> Unit)?) {
    fun process() {
        // Kotlin 2.0.0では、providerがnullでなければスマートキャストされる
        if (provider != null) {
            // コンパイラはproviderがnullでないことを認識している
            provider()

            // 1.9.20では、コンパイラはproviderがnullでないことを認識しないため、エラーが発生していました:
            // Reference has a nullable type '(() -> Unit)?', use explicit '?.invoke()' to make a function-like call instead
        }
    }
}
```

この変更は、`invoke`演算子をオーバーロードしている場合にも適用されます。例えば:

```kotlin
interface Provider {
    operator fun invoke()
}

interface Processor : () -> String

class Holder(val provider: Provider?, val processor: Processor?) {
    fun process() {
        if (provider != null) {
            provider() 
            // 1.9.20では、コンパイラがエラーを出力していました: 
            // Reference has a nullable type 'Provider?', use explicit '?.invoke()' to make a function-like call instead
        }
    }
}
```

#### 例外処理 {id="exception-handling"}

Kotlin 2.0.0では、例外処理の改善が行われ、スマートキャストの情報が`catch`ブロックおよび`finally`ブロックへ引き継がれるようになりました。コンパイラがオブジェクトがnullable型であるかどうかを追跡するため、コードがより安全になります。例えば:

```kotlin
//sampleStart
fun testString() {
    var stringInput: String? = null
    // stringInputはString型にスマートキャストされる
    stringInput = ""
    try {
        // コンパイラはstringInputがnullでないことを認識している
        println(stringInput.length)
        // 0

        // コンパイラはstringInputの以前のスマートキャスト情報を破棄する。
        // これによりstringInputはString?型になる。
        stringInput = null

        // 例外を発生させる
        if (2 > 1) throw Exception()
        stringInput = ""
    } catch (exception: Exception) {
        // Kotlin 2.0.0では、コンパイラはstringInputがnullになり得ることを
        // 認識しているため、stringInputはnullableのまま維持される。
        println(stringInput?.length)
        // null

        // Kotlin 1.9.20では、コンパイラはセーフコールが不要であると誤って判断していました。
    }
}
//sampleEnd
fun main() {
    testString()
}
```
{kotlin-runnable="true" kotlin-min-compiler-version="2.0" id="kotlin-smart-casts-k2-exception-handling"}

#### インクリメントおよびデクリメント演算子 {id="increment-and-decrement-operators"}

Kotlin 2.0.0より前では、コンパイラはインクリメントまたはデクリメント演算子を使用した後にオブジェクトの型が変わり得ることを認識していませんでした。コンパイラがオブジェクトの型を正確に追跡できなかったため、コードで未解決の参照（unresolved reference）エラーが発生することがありました。Kotlin 2.0.0では、これが修正されました。

```kotlin
interface Rho {
    operator fun inc(): Sigma = TODO()
}

interface Sigma : Rho {
    fun sigma() = Unit
}

interface Tau {
    fun tau() = Unit
}

fun main(input: Rho) {
    var unknownObject: Rho = input

    // unknownObjectがTauインターフェースを継承しているかチェック
    // 注: unknownObjectがRhoとTauの両方のインターフェースを継承している可能性もある
    if (unknownObject is Tau) {

        // インターフェースRhoでオーバーロードされたinc()演算子を使用
        // Kotlin 2.0.0では、unknownObjectの型がSigmaにスマートキャストされる
        ++unknownObject

        // Kotlin 2.0.0では、コンパイラはunknownObjectがSigma型であることを認識しているため、
        // sigma()関数を正常に呼び出すことができる
        unknownObject.sigma()

        // Kotlin 1.9.20では、inc()が呼び出されたときにスマートキャストが実行されないため、
        // コンパイラは依然としてunknownObjectをTau型と認識する。
        // sigma()関数の呼び出しはコンパイル時エラーをスローする。
        
        // Kotlin 2.0.0では、コンパイラはunknownObjectがSigma型であることを認識しているため、
        // tau()関数を呼び出すとコンパイル時エラーが発生する。
        unknownObject.tau()
        // Unresolved reference 'tau'

        // Kotlin 1.9.20では、コンパイラが誤ってunknownObjectをTau型とみなすため、
        // tau()関数を呼び出すことができるが、ClassCastExceptionがスローされる。
    }
}
```
{kotlin-runnable="true" kotlin-min-compiler-version="2.0" id="kotlin-smart-casts-k2-increment-decrement-operators" validate="false"}

### Kotlin Multiplatform {id="kotlin-multiplatform"}

Kotlin Multiplatformに関連して、K2コンパイラでは以下の領域で改善が行われています。

* [コンパイル時における共通ソースとプラットフォームソースの分離](#separation-of-common-and-platform-sources-during-compilation)
* [expected宣言とactual宣言の可視性レベルの相違](#different-visibility-levels-of-expected-and-actual-declarations)

#### コンパイル時における共通ソースとプラットフォームソースの分離 {id="separation-of-common-and-platform-sources-during-compilation"}

以前は、Kotlinコンパイラの設計上、コンパイル時に共通ソースセットとプラットフォームソースセットを分離しておくことができませんでした。その結果、共通コードからプラットフォームコードにアクセスできてしまい、プラットフォーム間で動作が異なる原因となっていました。さらに、共通コードの一部のコンパイラ設定や依存関係がプラットフォームコードに漏れ出すこともありました。

Kotlin 2.0.0では、新しいKotlin K2コンパイラの実装においてコンパイルスキームが再設計され、共通ソースセットとプラットフォームソースセットの厳格な分離が保証されるようになりました。この変更は、[expected関数とactual関数](https://kotlinlang.org/docs/multiplatform/multiplatform-expect-actual.html#expected-and-actual-functions)を使用する際に最も顕著に現れます。以前は、共通コード内の関数呼び出しがプラットフォームコード内の関数へと解決される場合がありました。例えば:

<table>
   <tr>
       <td>共通コード</td>
       <td>プラットフォームコード</td>
   </tr>
   <tr>
<td>

```kotlin
fun foo(x: Any) = println("common foo")

fun exampleFunction() {
    foo(42)
}
```

</td>
<td>

```kotlin
// JVM
fun foo(x: Int) = println("platform foo")

// JavaScript
// JavaScriptプラットフォームにはfoo()関数のオーバーロードが存在しない
```

</td>
</tr>
</table>

この例では、共通コードが実行されるプラットフォームによって動作が異なっていました。

* JVMプラットフォームでは、共通コードで`foo()`関数を呼び出すとプラットフォームコードの`foo()`関数が解決され、`platform foo`が呼び出されていました。
* JavaScriptプラットフォームでは、プラットフォームコードにそのような関数が存在しないため、共通コードで`foo()`関数を呼び出すと共通コードの`foo()`関数が解決され、`common foo`が呼び出されていました。

Kotlin 2.0.0では、共通コードからプラットフォームコードへアクセスできないため、両プラットフォームともに`foo()`関数は共通コードの`foo()`関数へと正常に解決され、`common foo`となります。

プラットフォーム間の動作の一貫性向上に加えて、IntelliJ IDEAまたはAndroid Studioとコンパイラとの間で動作が矛盾していたケースの修正にも取り組みました。例えば、[expectedクラスとactualクラス](https://kotlinlang.org/docs/multiplatform/multiplatform-expect-actual.html#expected-and-actual-classes)を使用した場合、以前は次のようなことが起こっていました。

<table>
   <tr>
       <td>共通コード</td>
       <td>プラットフォームコード</td>
   </tr>
   <tr>
<td>

```kotlin
expect class Identity {
    fun confirmIdentity(): String
}

fun common() {
    // 2.0.0より前では、IDEのみでエラーが発生していた
    Identity().confirmIdentity()
    // RESOLUTION_TO_CLASSIFIER : Expected class Identity has no default constructor.
}
```

</td>
<td>

```kotlin
actual class Identity {
    actual fun confirmIdentity() = "expect class fun: jvm"
}
```

</td>
</tr>
</table>

この例では、expectedクラス`Identity`にデフォルトコンストラクタがないため、共通コードから正常に呼び出すことはできません。以前はIDEでのみエラーが報告され、JVM上ではコードが正常にコンパイルされていました。しかし現在では、コンパイラが正しくエラーを報告します。

```none
Expected class 'expect class Identity : Any' does not have default constructor
```

##### 解決の動作が変わらない場合 {id="when-resolution-behavior-doesn-t-change"}

新しいコンパイルスキームへの移行は現在も進行中であるため、同じソースセット内に存在しない関数を呼び出す場合、解決動作は以前のままです。この違いは、主にマルチプラットフォームライブラリのオーバーロードを共通コードで使用する場合に見られます。

異なるシグネチャを持つ2つの`whichFun()`関数を提供するライブラリがあるとします。

```kotlin
// サンプルライブラリ

// モジュール: common
fun whichFun(x: Any) = println("common function") 

// モジュール: JVM
fun whichFun(x: Int) = println("platform function")
```

共通コードから`whichFun()`関数を呼び出すと、ライブラリ内で最も関連性の高い引数型を持つ関数が解決されます。

```kotlin
// JVMターゲットにサンプルライブラリを使用するプロジェクト

// モジュール: common
fun main(){
    whichFun(2) 
    // platform function
}
```

一方、同じソースセット内で`whichFun()`のオーバーロードを宣言した場合、コードがプラットフォーム固有のバージョンにアクセスできないため、共通コードの関数が解決されます。

```kotlin
// サンプルライブラリを使用しない場合

// モジュール: common
fun whichFun(x: Any) = println("common function") 

fun main(){
    whichFun(2) 
    // common function
}

// モジュール: JVM
fun whichFun(x: Int) = println("platform function")
```

マルチプラットフォームライブラリと同様に、`commonTest`モジュールは別のソースセットにあるため、依然としてプラットフォーム固有のコードにアクセスできます。したがって、`commonTest`モジュール内の関数呼び出しの解決は、古いコンパイルスキームと同じ動作を示します。

将来的には、これらの残りのケースも新しいコンパイルスキームとより整合性の取れたものになる予定です。

#### expected宣言とactual宣言の可視性レベルの相違 {id="different-visibility-levels-of-expected-and-actual-declarations"}

Kotlin 2.0.0より前では、Kotlin Multiplatformプロジェクトで[expected宣言とactual宣言](https://kotlinlang.org/docs/multiplatform/multiplatform-expect-actual.html)を使用する場合、それらは同じ[可視性レベル](visibility-modifiers.md)を持つ必要がありました。Kotlin 2.0.0では異なる可視性レベルもサポートされるようになりましたが、これはactual宣言がexpected宣言よりも**寛容（より公開的）**である場合に**限られます**。例えば:

```kotlin
expect internal class Attribute // 可視性はinternal
actual class Attribute          // デフォルトで可視性はpublic、
                                // つまりより寛容
```

同様に、actual宣言で[型エイリアス](type-aliases.md)を使用している場合、**基底となる型（underlying type）**の可視性は、expected宣言と同じか、それ以上に寛容である必要があります。例えば:

```kotlin
expect internal class Attribute                 // 可視性はinternal
internal actual typealias Attribute = Expanded

class Expanded                                  // デフォルトで可視性はpublic、
                                                // つまりより寛容
```

## Kotlin K2コンパイラを有効にする方法 {id="how-to-enable-the-kotlin-k2-compiler"}

Kotlin 2.0.0以降、Kotlin K2コンパイラはデフォルトで有効になっています。

Kotlinバージョンをアップグレードするには、[Gradle](gradle-configure-project.md#apply-the-plugin)および[Maven](maven-configure-project.md)のビルドスクリプトでバージョンを2.0.0以降のリリースに変更します。

### GradleでKotlinビルドレポートを使用する {id="use-kotlin-build-reports-with-gradle"}

Kotlinの[ビルドレポート](gradle-compilation-and-caches.md#build-reports)は、Kotlinコンパイラタスクのさまざまなコンパイルフェーズで費やされた時間、使用されたコンパイラとKotlinのバージョン、およびコンパイルがインクリメンタルであったかどうかに関する情報を提供します。これらのビルドレポートは、ビルドパフォーマンスを評価するのに役立ちます。すべてのGradleタスクのパフォーマンスの概要が得られるため、[Gradle build scan](https://scans.gradle.com/)よりもKotlinのコンパイルパイプラインに関する詳細な洞察が得られます。

#### ビルドレポートを有効にする方法 {id="how-to-enable-build-reports"}

ビルドレポートを有効にするには、`gradle.properties`ファイルでビルドレポートの出力先を指定します。

```none
kotlin.build.report.output=file
```

出力には以下の値およびその組み合わせが利用可能です。

| オプション | 説明 |
|---|---|
| `file` | 人間が読める形式でビルドレポートをローカルファイルに保存します。デフォルトは `${project_folder}/build/reports/kotlin-build/${project_name}-timestamp.txt` です。 |
| `single_file` | ビルドレポートをオブジェクト形式で指定されたローカルファイルに保存します。 |
| `build_scan` | [build scan](https://scans.gradle.com/)の`custom values`セクションにビルドレポートを保存します。Gradle Enterpriseプラグインはカスタム値の数とその長さを制限していることに注意してください。大規模なプロジェクトでは一部の値が失われる可能性があります。 |
| `http` | HTTP(S)を使用してビルドレポートを送信します。POSTメソッドによりメトリクスがJSON形式で送信されます。送信されるデータの現在のバージョンは、[Kotlinリポジトリ](https://github.com/JetBrains/kotlin/blob/master/libraries/tools/kotlin-gradle-plugin/src/common/kotlin/org/jetbrains/kotlin/gradle/report/data/GradleCompileStatisticsData.kt)で確認できます。HTTPエンドポイントのサンプルは[このブログ記事](https://blog.jetbrains.com/kotlin/2022/06/introducing-kotlin-build-reports/?_gl=1*1a7pghy*_ga*MTcxMjc1NzE5Ny4xNjY1NDAzNjkz*_ga_9J976DJZ68*MTcxNTA3NjA2NS4zNzcuMS4xNzE1MDc2MDc5LjQ2LjAuMA..&_ga=2.265800911.1124071296.1714976764-1712757197.1665403693#enable_build_reports)にあります。 |
| `json` | ビルドレポートをJSON形式でローカルファイルに保存します。`kotlin.build.report.json.directory`でビルドレポートの場所を設定します。デフォルトの名前は `${project_name}-build-<date-time>-<index>.json` です。 |

ビルドレポートで可能なことの詳細については、[ビルドレポート](gradle-compilation-and-caches.md#build-reports)を参照してください。

## IDEでのサポート {id="support-in-ides"}

IntelliJ IDEAとAndroid StudioはどちらもK2コンパイラを完全にサポートしており、コード解析、コード補完、シンタックスハイライトを改善するためにデフォルトで使用しています。設定を行う必要はありません。最新バージョンにアップデートして、その利点を体感してください。

## Kotlin PlaygroundでKotlin K2コンパイラを試す {id="try-the-kotlin-k2-compiler-in-the-kotlin-playground"}

Kotlin PlaygroundはKotlin 2.0.0以降のリリースをサポートしています。[ぜひお試しください！](https://pl.kotl.in/czuoQprce)

## 以前のコンパイラにロールバックする方法 {id="how-to-roll-back-to-the-previous-compiler"}

Kotlin 2.0.0〜2.3.21で以前のコンパイラを使用するには、以下のいずれかを行います。

* `build.gradle.kts`ファイルで、[言語バージョンを1.9に設定](gradle-compiler-options.md#example-of-setting-languageversion)します。

  または
* コンパイラオプション `-language-version 1.9` を使用します。

Kotlin 2.4.0以降では、以前のコンパイラにロールバックすることはできません。

## 変更点 {id="changes"}

新しいフロントエンドの導入に伴い、Kotlinコンパイラにはいくつかの変更が加えられました。まず、コードに影響を与える最も重要な変更点を挙げ、何が変わったのか、今後のベストプラクティスは何かを詳しく説明します。詳細を知りたい方のために、さらに読み進めやすいようこれらの変更を[分野別](#per-subject-area)に整理しています。

このセクションでは、以下の変更点を取り上げます。

* [バッキングフィールドを持つopenプロパティの即時初期化](#immediate-initialization-of-open-properties-with-backing-fields)
* [射影されたレシーバでの合成セッターの非推奨化](#deprecated-synthetics-setter-on-a-projected-receiver)
* [アクセス不可能なジェネリック型の使用禁止](#forbidden-use-of-inaccessible-generic-types)
* [同名のKotlinプロパティとJavaフィールドの解決順序の一貫性](#consistent-resolution-order-of-kotlin-properties-and-java-fields-with-the-same-name)
* [Javaプリミティブ配列のnull安全性の向上](#improved-null-safety-for-java-primitive-arrays)
* [expectedクラス内の抽象メンバに関するより厳格なルール](#stricter-rules-for-abstract-members-in-expected-classes)

### バッキングフィールドを持つopenプロパティの即時初期化 {id="immediate-initialization-of-open-properties-with-backing-fields"}

**何が変わったのか？**

Kotlin 2.0では、バッキングフィールドを持つすべての`open`プロパティを即座に初期化する必要があります。そうしないと、コンパイルエラーが発生します。以前は`open var`プロパティのみが即時初期化を必要としていましたが、バッキングフィールドを持つ`open val`プロパティにもこれが適用されるようになりました。

```kotlin
open class Base {
    open val a: Int
    open var b: Int
    
    init {
        // Kotlin 2.0以降ではエラー（以前は正常にコンパイルされていた）
        this.a = 1 //Error: open val must have initializer
        // 常にエラー
        this.b = 1 // Error: open var must have initializer
    }
}

class Derived : Base() {
    override val a: Int = 2
    override var b = 2
}
```

この変更により、コンパイラの動作の予測可能性が高まります。例えば、`open val`プロパティがカスタムセッターを持つ`var`プロパティによってオーバーライドされるケースを考えてみてください。

カスタムセッターが使用されている場合、遅延初期化を行うと、バッキングフィールドを初期化したいのか、セッターを呼び出したいのかが不明瞭になり、混乱を招く可能性があります。従来はセッターを呼び出したい場合でも、古いコンパイラはそのセッターがバッキングフィールドを確実に初期化することを保証できませんでした。

**今後のベストプラクティスは？**

バッキングフィールドを持つopenプロパティは常に即座に初期化することを推奨します。この方法のほうが効率的でエラーが発生しにくいためです。

ただし、プロパティをすぐに初期化できない場合は、以下を行うことができます。

* プロパティを`final`にする。
* 遅延初期化を可能にするプライベートなバッキングプロパティを使用する。

詳細については、[YouTrackの対応する課題](https://youtrack.jetbrains.com/issue/KT-57555)を参照してください。

### 射影されたレシーバでの合成セッターの非推奨化 {id="deprecated-synthetics-setter-on-a-projected-receiver"}

**何が変わったのか？**

Javaクラスの合成セッター（synthetic setter）を使用して、そのクラスの射影型（projected type）と競合する型を代入しようとすると、エラーが発生します。

`getFoo()`メソッドと`setFoo()`メソッドを含む`Container`というJavaクラスがあるとします。

```java
public class Container<E> {
    public E getFoo() {
        return null;
    }
    public void setFoo(E foo) {}
}
```

`Container`クラスのインスタンスが型射影されている以下のKotlinコードがある場合、`setFoo()`メソッドを使用すると常にエラーが発生します。しかし、合成プロパティ`foo`がエラーをトリガーするようになるのはKotlin 2.0.0からです。

```kotlin
fun exampleFunction(starProjected: Container<*>, inProjected: Container<in Number>, sampleString: String) {
    starProjected.setFoo(sampleString)
    // Kotlin 1.0以降エラー

    // 合成セッター`foo`は`setFoo()`メソッドに解決される
    starProjected.foo = sampleString
    // Kotlin 2.0.0以降エラー

    inProjected.setFoo(sampleString)
    // Kotlin 1.0以降エラー

    // 合成セッター`foo`は`setFoo()`メソッドに解決される
    inProjected.foo = sampleString
    // Kotlin 2.0.0以降エラー
}
```

**今後のベストプラクティスは？**

この変更によってコードにエラーが発生した場合は、型宣言の構造を見直すことを検討してください。型射影を使用する必要がないか、あるいはコードから代入処理を削除する必要があるかもしれません。

詳細については、[YouTrackの対応する課題](https://youtrack.jetbrains.com/issue/KT-54309)を参照してください。

### アクセス不可能なジェネリック型の使用禁止 {id="forbidden-use-of-inaccessible-generic-types"}

**何が変わったのか？**

K2コンパイラの新しいアーキテクチャにより、アクセス不可能なジェネリック型の処理方法が変更されました。一般に、アクセス不可能なジェネリック型に依存するべきではありません。これはプロジェクトのビルド設定に問題があり、コンパイルに必要な情報へのコンパイラのアクセスが妨げられていることを示しているためです。Kotlin 2.0.0では、アクセス不可能なジェネリック型を持つ関数リテラルを宣言または呼び出すことも、アクセス不可能なジェネリック型引数を持つジェネリック型を使用することもできません。この制限により、コードの後続部分でコンパイラエラーが発生するのを回避できます。

例えば、あるモジュールでジェネリッククラスを宣言したとします。

```kotlin
// モジュール 1
class Node<V>(val value: V)
```

モジュール1への依存関係が設定された別のモジュール（モジュール2）がある場合、コードは`Node<V>`クラスにアクセスし、関数型の中で型として使用できます。

```kotlin
// モジュール 2
fun execute(func: (Node<Int>) -> Unit) {}
// 関数は正常にコンパイルされる
```

しかし、プロジェクトの設定が不適切で、第3のモジュール（モジュール3）がモジュール2にのみ依存している場合、Kotlinコンパイラはモジュール3をコンパイルする際に**モジュール1**の`Node<V>`クラスにアクセスできません。Kotlin 2.0.0では、モジュール3内で`Node<V>`型を使用するラムダや無名関数はエラーをトリガーするようになり、コード内で後から発生し得るコンパイルエラー、クラッシュ、実行時例外を防ぎます。

```kotlin
// モジュール 3
fun test() {
    // 暗黙のラムダパラメータ (it) の型がアクセス不可能なNodeに
    // 解決されるため、Kotlin 2.0.0ではエラーとなる
    execute {}

    // 未使用のラムダパラメータ (_) の型がアクセス不可能なNodeに
    // 解決されるため、Kotlin 2.0.0ではエラーとなる
    execute { _ -> }

    // 未使用の無名関数パラメータ (_) の型がアクセス不可能なNodeに
    // 解決されるため、Kotlin 2.0.0ではエラーとなる
    execute(fun (_) {})
}
```

関数リテラルがアクセス不可能なジェネリック型の値パラメータを含む場合にエラーが発生するだけでなく、型がアクセス不可能なジェネリック型引数を持っている場合にもエラーが発生します。

例えば、モジュール1に同じジェネリッククラスの宣言があるとします。モジュール2では、別のジェネリッククラス`Container<C>`を宣言します。さらに、モジュール2でジェネリッククラス`Node<V>`を型引数として持つ`Container<C>`を使用する関数を宣言します。

<table>
   <tr>
       <td>モジュール 1</td>
       <td>モジュール 2</td>
   </tr>
   <tr>
<td>

```kotlin
// モジュール 1
class Node<V>(val value: V)
```

</td>
<td>

```kotlin
// モジュール 2
class Container<C>(vararg val content: C)

// ジェネリッククラス型の引数を持つ
// ジェネリッククラス型の関数
fun produce(): Container<Node<Int>> = Container(Node(42))
fun consume(arg: Container<Node<Int>>) {}
```

</td>
</tr>
</table>

モジュール3からこれらの関数を呼び出そうとすると、モジュール3からはジェネリッククラス`Node<V>`にアクセスできないため、Kotlin 2.0.0ではエラーが発生します。

```kotlin
// モジュール 3
fun test() {
    // ジェネリッククラスNode<V>にアクセスできないため、
    // Kotlin 2.0.0ではエラーが発生する
    consume(produce())
}
```

今後のリリースでは、アクセス不可能な型の全般的な使用についても非推奨化を進める予定です。Kotlin 2.0.0ではすでに、非ジェネリック型を含むアクセス不可能な型に関するいくつかのシナリオで警告の追加を開始しています。

例えば、前述の例と同じモジュール構成を使用しますが、ジェネリッククラス`Node<V>`を非ジェネリッククラス`IntNode`に変更し、すべての関数をモジュール2で宣言してみましょう。

<table>
   <tr>
       <td>モジュール 1</td>
       <td>モジュール 2</td>
   </tr>
   <tr>
<td>

```kotlin
// モジュール 1
class IntNode(val value: Int)
```

</td>
<td>

```kotlin
// モジュール 2
// `IntNode`型のラムダパラメータを含む関数
fun execute(func: (IntNode) -> Unit) {}

class Container<C>(vararg val content: C)

// `IntNode`を型引数として持つ
// ジェネリッククラス型の関数
fun produce(): Container<IntNode> = Container(IntNode(42))
fun consume(arg: Container<IntNode>) {}
```

</td>
</tr>
</table>

モジュール3でこれらの関数を呼び出すと、いくつかの警告が発生します。

```kotlin
// モジュール 3
fun test() {
    // クラスIntNodeにアクセスできないため、
    // Kotlin 2.0.0で警告が発生する

    execute {}
    // Class 'IntNode' of the parameter 'it' is inaccessible.

    execute { _ -> }
    execute(fun (_) {})
    // Class 'IntNode' of the parameter '_' is inaccessible.

    // IntNodeにアクセスできないため、将来のKotlinリリースで
    // 警告が発生する予定
    consume(produce())
}
```

**今後のベストプラクティスは？**

アクセス不可能なジェネリック型に関する新しい警告が発生した場合は、ビルドシステムの設定に問題がある可能性が非常に高いです。ビルドスクリプトと設定を確認することをお勧めします。

最終手段として、モジュール3からモジュール1への直接の依存関係を設定することができます。または、同じモジュール内で型にアクセスできるようにコードを変更することもできます。

詳細については、[YouTrackの対応する課題](https://youtrack.jetbrains.com/issue/KT-64474)を参照してください。

### 同名のKotlinプロパティとJavaフィールドの解決順序の一貫性 {id="consistent-resolution-order-of-kotlin-properties-and-java-fields-with-the-same-name"}

**何が変わったのか？**

Kotlin 2.0.0より前では、互いに継承関係にあり同名のKotlinプロパティとJavaフィールドを含むJavaクラスとKotlinクラスを扱う際、重複した名前の解決動作に一貫性がありませんでした。また、IntelliJ IDEAとコンパイラの間で動作の矛盾もありました。Kotlin 2.0.0の新しい解決動作を開発するにあたり、ユーザーへの影響が最小限になるよう努めました。

例えば、Javaクラス`Base`があるとします。

```java
public class Base {
    public String a = "a";

    public String b = "b";
}
```

そして、前述の`Base`クラスを継承するKotlinクラス`Derived`があるとします。

```kotlin
class Derived : Base() {
    val a = "aa"

    // カスタムget()関数を宣言
    val b get() = "bb"
}

fun main() {
    // Derived.aに解決される
    println(a)
    // aa

    // Base.bに解決される
    println(b)
    // b
}
```

Kotlin 2.0.0より前では、`a`はKotlinクラス`Derived`内のKotlinプロパティに解決されますが、`b`はJavaクラス`Base`内のJavaフィールドに解決されていました。

Kotlin 2.0.0では、この例における解決動作が一貫したものになり、Kotlinプロパティが同名のJavaフィールドよりも優先されるようになります。現在では、`b`は`Derived.b`に解決されます。

> Kotlin 2.0.0より前では、IntelliJ IDEAを使用して`a`の宣言や使用箇所にジャンプしようとすると、本来Kotlinプロパティに移動すべきところを、誤ってJavaフィールドに移動していました。
> 
> Kotlin 2.0.0以降、IntelliJ IDEAはコンパイラと同じ場所に正しく移動するようになりました。
>
{style="note"}

一般的なルールとして、サブクラスが優先されます。上の例では、`Derived`がJavaクラス`Base`のサブクラスであるため、`Derived`クラスのKotlinプロパティ`a`が解決されることでこれが実証されています。

継承関係が逆で、JavaクラスがKotlinクラスを継承している場合は、サブクラス内のJavaフィールドが同名のKotlinプロパティよりも優先されます。

次の例を考えてみましょう。

<table>
   <tr>
       <td>Kotlin</td>
       <td>Java</td>
   </tr>
   <tr>
<td>

```kotlin
open class Base {
    val a = "aa"
}
```

</td>
<td>

```java
public class Derived extends Base {
    public String a = "a";
}
```

</td>
</tr>
</table>

この場合、以下のコードでは次のようになります。

```kotlin
fun main() {
    // Derived.aに解決される
    println(a)
    // a
}
```

**今後のベストプラクティスは？**

この変更がコードに影響を与える場合は、重複した名前を使用する必要が本当にあるかどうかを検討してください。それぞれが同名のフィールドまたはプロパティを含み、互いに継承し合うJavaクラスまたはKotlinクラスを作成したい場合は、サブクラスのフィールドまたはプロパティが優先される点に留意してください。

詳細については、[YouTrackの対応する課題](https://youtrack.jetbrains.com/issue/KT-55017)を参照してください。

### Javaプリミティブ配列のnull安全性の向上 {id="improved-null-safety-for-java-primitive-arrays"}

**何が変わったのか？**

Kotlin 2.0.0以降、コンパイラはKotlinにインポートされたJavaプリミティブ配列のnullability（null許容性）を正しく推論するようになりました。Javaプリミティブ配列で使用されている`TYPE_USE`アノテーションのネイティブなnullabilityが保持されるようになり、それらの値がアノテーションに従って使用されていない場合にエラーを出力します。

通常、`@Nullable`および`@NotNull`アノテーションを持つJava型がKotlinから呼び出されると、適切なネイティブnullabilityが付与されます。

```java
interface DataService {
    @NotNull ResultContainer<@Nullable String> fetchData();
}
```
```kotlin
val dataService: DataService = ... 
dataService.fetchData() // -> ResultContainer<String?>
```

しかし従来は、Javaプリミティブ配列がKotlinにインポートされると、すべての`TYPE_USE`アノテーションが失われ、プラットフォームnullability（platform nullability）となって安全でないコードにつながる可能性がありました。

```java
interface DataProvider {
    int @Nullable [] fetchData();
}
```

```kotlin
val dataService: DataProvider = ...
dataService.fetchData() // -> IntArray .. IntArray?
// アノテーションによれば `dataService.fetchData()` は `null` の可能性があるにもかかわらず、エラーにならない
// これにより NullPointerException が発生する可能性がある
dataService.fetchData()[0]
```
なお、この問題は宣言自体のアノテーションには影響せず、`TYPE_USE`アノテーションのみに影響していました。

**今後のベストプラクティスは？**

Kotlin 2.0.0ではJavaプリミティブ配列のnull安全性が標準となったため、それらを使用している場合は新しい警告やエラーがないかコードを確認してください。

* 明示的なnullチェックを行わずに`@Nullable`のJavaプリミティブ配列を使用しているコードや、非nullのプリミティブ配列を期待するJavaメソッドに`null`を渡そうとするコードは、コンパイルに失敗するようになります。
* `@NotNull`のプリミティブ配列に対してnullチェックを行うと、「Unnecessary safe call（不要なセーフコール）」や「Comparison with null always false（nullとの比較は常にfalse）」といった警告が出力されるようになります。

詳細については、[YouTrackの対応する課題](https://youtrack.jetbrains.com/issue/KT-54521)を参照してください。

### expectedクラス内の抽象メンバに関するより厳格なルール {id="stricter-rules-for-abstract-members-in-expected-classes"}

> expectedクラスおよびactualクラスは[ベータ版](components-stability.md#stability-levels-explained)です。ほぼ安定していますが、将来的に移行手順の実施が必要になる可能性があります。必要な変更を最小限に抑えるよう最善を尽くします。
>
{style="warning"}

**何が変わったのか？**

K2コンパイラにおけるコンパイル時の共通ソースとプラットフォームソースの分離に伴い、expectedクラス内の抽象メンバに対してより厳格なルールを導入しました。

以前のコンパイラでは、expectedな非抽象クラスが、[関数をオーバーライド](inheritance.md#overriding-rules)することなく抽象関数を継承することが可能でした。コンパイラが共通コードとプラットフォームコードに同時にアクセスできたため、actualクラス側に対応するオーバーライドと定義が存在するかどうかをコンパイラが確認できたためです。

現在では共通ソースとプラットフォームソースが別々にコンパイルされるため、コンパイラが関数が非抽象であることを認識できるように、継承された関数はexpectedクラス内で明示的にオーバーライドされる必要があります。そうしないと、コンパイラは`ABSTRACT_MEMBER_NOT_IMPLEMENTED`エラーを報告します。

例えば、共通ソースセットで抽象関数`listFiles()`を持つ`FileSystem`という抽象クラスを宣言しているとします。この`listFiles()`関数は、プラットフォームソースセットでactual宣言の一部として定義します。

共通コードで、`FileSystem`クラスを継承する`PlatformFileSystem`というexpectedな非抽象クラスがある場合、`PlatformFileSystem`クラスは抽象関数`listFiles()`を継承します。しかし、Kotlinでは非抽象クラスに抽象関数を持たせることはできません。`listFiles()`関数を非抽象にするには、`abstract`キーワードを付けずにオーバーライドとして宣言する必要があります。

<table>
   <tr>
       <td>共通コード</td>
       <td>プラットフォームコード</td>
   </tr>
   <tr>
<td>

```kotlin
abstract class FileSystem {
    abstract fun listFiles()
}
expect open class PlatformFileSystem() : FileSystem {
    // Kotlin 2.0.0では明示的なオーバーライドが必要
    expect override fun listFiles()
    // Kotlin 2.0.0より前はオーバーライドは不要だった
}
```

</td>
<td>

```kotlin
actual open class PlatformFileSystem : FileSystem {
    actual override fun listFiles() {}
}
```

</td>
</tr>
</table>

**今後のベストプラクティスは？**

expectedな非抽象クラスで抽象関数を継承している場合は、非抽象のオーバーライドを追加してください。

詳細については、[YouTrackの対応する課題](https://youtrack.jetbrains.com/issue/KT-59739/K2-MPP-reports-ABSTRACTMEMBERNOTIMPLEMENTED-for-inheritor-in-common-code-when-the-implementation-is-located-in-the-actual)を参照してください。

### 分野別の変更点 {id="per-subject-area"}

以下の分野別リストには、コードに影響を与える可能性は低いものの、詳細を確認できるように関連するYouTrack課題へのリンクを掲載しています。課題IDの横にアスタリスク（*）が付いている変更は、このセクションの冒頭で解説されています。

#### 型推論 {initial-collapse-state="collapsed" collapsible="true" id="type-inference"}

| 課題ID | タイトル |
|---|---|
| [KT-64189](https://youtrack.jetbrains.com/issue/KT-64189) | Incorrect type in compiled function signature of property reference if the type is Normal explicitly |
| [KT-47986](https://youtrack.jetbrains.com/issue/KT-47986) | Forbid implicit inferring a type variable into an upper bound in the builder inference context |
| [KT-59275](https://youtrack.jetbrains.com/issue/KT-59275) | K2: Require explicit type arguments for generic annotation calls in array literals |
| [KT-53752](https://youtrack.jetbrains.com/issue/KT-53752) | Missed subtyping check for an intersection type |
| [KT-59138](https://youtrack.jetbrains.com/issue/KT-59138) | Change Java type parameter based types default representation in Kotlin |
| [KT-57178](https://youtrack.jetbrains.com/issue/KT-57178) | Change inferred type of prefix increment to return type of getter instead of return type of inc() operator |
| [KT-57609](https://youtrack.jetbrains.com/issue/KT-57609) | K2: Stop relying on the presence of @UnsafeVariance using for contravariant parameters |
| [KT-57620](https://youtrack.jetbrains.com/issue/KT-57620) | K2: Forbid resolution to subsumed members for raw types |
| [KT-64641](https://youtrack.jetbrains.com/issue/KT-64641) | K2: Properly inferred type of callable reference to a callable with extension-function parameter |
| [KT-57011](https://youtrack.jetbrains.com/issue/KT-57011) | Make real type of a destructuring variable consistent with explicit type when specified |
| [KT-38895](https://youtrack.jetbrains.com/issue/KT-38895) | K2: Fix inconsistent behavior with integer literals overflow |
| [KT-54862](https://youtrack.jetbrains.com/issue/KT-54862) | Anonymous type can be exposed from anonymous function from type argument |
| [KT-22379](https://youtrack.jetbrains.com/issue/KT-22379) | Condition of while-loop with break can produce unsound smartcast |
| [KT-62507](https://youtrack.jetbrains.com/issue/KT-62507) | K2: Prohibit smart cast in common code for expect/actual top-level property |
| [KT-65750](https://youtrack.jetbrains.com/issue/KT-65750) | Increment and plus operators that change return type must affect smart casts |
| [KT-65349](https://youtrack.jetbrains.com/issue/KT-65349) | [LC] K2: specifying variable types explicitly breaks bound smart casts in some cases that worked in K1 |

#### ジェネリクス {initial-collapse-state="collapsed" collapsible="true" id="generics"}

| 課題ID | タイトル |
|---|---|
| [KT-54309](https://youtrack.jetbrains.com/issue/KT-54309)* | [射影されたレシーバでの合成セッターの使用を非推奨化](#deprecated-synthetics-setter-on-a-projected-receiver) |
| [KT-57600](https://youtrack.jetbrains.com/issue/KT-57600) | Forbid overriding of Java method with raw-typed parameter with generic typed parameter |
| [KT-54663](https://youtrack.jetbrains.com/issue/KT-54663) | Forbid passing possibly nullable type parameter to \`in\` projected DNN parameter |
| [KT-54066](https://youtrack.jetbrains.com/issue/KT-54066) | Deprecate upper bound violation in typealias constructors |
| [KT-49404](https://youtrack.jetbrains.com/issue/KT-49404) | Fix type unsoundness for contravariant captured type based on Java class |
| [KT-61718](https://youtrack.jetbrains.com/issue/KT-61718) | Forbid unsound code with self upper bounds and captured types |
| [KT-61749](https://youtrack.jetbrains.com/issue/KT-61749) | Forbid unsound bound violation in generic inner class of generic outer class |
| [KT-62923](https://youtrack.jetbrains.com/issue/KT-62923) | K2: Introduce PROJECTION_IN_IMMEDIATE_ARGUMENT_TO_SUPERTYPE for projections of outer super types of inner class |
| [KT-63243](https://youtrack.jetbrains.com/issue/KT-63243) | Report MANY_IMPL_MEMBER_NOT_IMPLEMENTED when inheriting from collection of primitives with an extra specialized implementation from another supertype |
| [KT-60305](https://youtrack.jetbrains.com/issue/KT-60305) | K2: Prohibit constructor call and inheritance on type alias that has variance modifiers in expanded type |
| [KT-64965](https://youtrack.jetbrains.com/issue/KT-64965) | Fix type hole caused by improper handling of captured types with self-upper bounds |
| [KT-64966](https://youtrack.jetbrains.com/issue/KT-64966) | Forbid generic delegating constructor calls with wrong type for generic parameter |
| [KT-65712](https://youtrack.jetbrains.com/issue/KT-65712) | Report missing upper bound violation when upper bound is captured type |

#### 解決 {initial-collapse-state="collapsed" collapsible="true" id="resolution"}

| 課題ID | タイトル |
|---|---|
| [KT-55017](https://youtrack.jetbrains.com/issue/KT-55017)* | [基底クラスのJavaフィールドとのオーバーロード解決時に派生クラスのKotlinプロパティを選択する](#consistent-resolution-order-of-kotlin-properties-and-java-fields-with-the-same-name) |
| [KT-58260](https://youtrack.jetbrains.com/issue/KT-58260) | Make invoke convention works consistently with expected desugaring |
| [KT-62866](https://youtrack.jetbrains.com/issue/KT-62866) | K2: Change qualifier resolution behavior when companion object is preferred against static scope |
| [KT-57750](https://youtrack.jetbrains.com/issue/KT-57750) | Report ambiguity error when resolving types and having the same-named classes star imported |
| [KT-63558](https://youtrack.jetbrains.com/issue/KT-63558) | K2: migrate resolution around COMPATIBILITY_WARNING |
| [KT-51194](https://youtrack.jetbrains.com/issue/KT-51194) | False negative CONFLICTING_INHERITED_MEMBERS when dependency class contained in two different versions of the same dependency |
| [KT-37592](https://youtrack.jetbrains.com/issue/KT-37592) | Property invoke of a functional type with receiver is preferred over extension function invoke |
| [KT-51666](https://youtrack.jetbrains.com/issue/KT-51666) | Qualified this: introduce/prioritize this qualified with type case |
| [KT-54166](https://youtrack.jetbrains.com/issue/KT-54166) | Confirm unspecified behavior in case of FQ name conflicts in classpath |
| [KT-64431](https://youtrack.jetbrains.com/issue/KT-64431) | K2: forbid using typealiases as qualifier in imports |
| [KT-56520](https://youtrack.jetbrains.com/issue/KT-56520) | K1/K2: incorrect work of resolve tower for type references with ambiguity at lower level |

#### 可視性 {initial-collapse-state="collapsed" collapsible="true" id="visibility"}

| 課題ID | タイトル |
|---|---|
| [KT-64474](https://youtrack.jetbrains.com/issue/KT-64474/)* | [アクセス不可能な型の使用を未規定の動作として宣言](#forbidden-use-of-inaccessible-generic-types) |
| [KT-55179](https://youtrack.jetbrains.com/issue/KT-55179) | False negative PRIVATE_CLASS_MEMBER_FROM_INLINE on calling private class companion object member from internal inline function |
| [KT-58042](https://youtrack.jetbrains.com/issue/KT-58042) | Make synthetic property invisible if equivalent getter is invisible even when overridden declaration is visible |
| [KT-64255](https://youtrack.jetbrains.com/issue/KT-64255) | Forbid accessing internal setter from a derived class in another module |
| [KT-33917](https://youtrack.jetbrains.com/issue/KT-33917) | Prohibit to expose anonymous types from private inline functions |
| [KT-54997](https://youtrack.jetbrains.com/issue/KT-54997) | Forbid implicit non-public-API accesses from public-API inline function |
| [KT-56310](https://youtrack.jetbrains.com/issue/KT-56310) | Smart casts should not affect visibility of protected members |
| [KT-65494](https://youtrack.jetbrains.com/issue/KT-65494) | Forbid access to overlooked private operator functions from public inline function |
| [KT-65004](https://youtrack.jetbrains.com/issue/KT-65004) | K1: Setter of var, which overrides protected val, is generates as public |
| [KT-64972](https://youtrack.jetbrains.com/issue/KT-64972) | Forbid overriding by private members in link-time for Kotlin/Native |

#### アノテーション {initial-collapse-state="collapsed" collapsible="true" id="annotations"}

| 課題ID | タイトル |
|---|---|
| [KT-58723](https://youtrack.jetbrains.com/issue/KT-58723) | Forbid annotating statements with an annotation if it has no EXPRESSION target |
| [KT-49930](https://youtrack.jetbrains.com/issue/KT-49930) | Ignore parentheses expression during \`REPEATED_ANNOTATION\` checking |
| [KT-57422](https://youtrack.jetbrains.com/issue/KT-57422) | K2: Prohibit use-site 'get' targeted annotations on property getters |
| [KT-46483](https://youtrack.jetbrains.com/issue/KT-46483) | Prohibit annotation on type parameter in where clause |
| [KT-64299](https://youtrack.jetbrains.com/issue/KT-64299) | Companion scope is ignored for resolution of annotations on companion object |
| [KT-64654](https://youtrack.jetbrains.com/issue/KT-64654) | K2: Introduced ambiguity between user and compiler-required annotations |
| [KT-64527](https://youtrack.jetbrains.com/issue/KT-64527) | Annotations on enum values shouldn't be copied to enum value classes |
| [KT-63389](https://youtrack.jetbrains.com/issue/KT-63389) | K2: \`WRONG_ANNOTATION_TARGET\` is reported on incompatible annotations of a type wrapped into \`()?\` |
| [KT-63388](https://youtrack.jetbrains.com/issue/KT-63388) | K2: \`WRONG_ANNOTATION_TARGET\` is reported on catch parameter type's annotations |

#### Null安全性 {initial-collapse-state="collapsed" collapsible="true" id="null-safety"}

| 課題ID | タイトル |
|---|---|
| [KT-54521](https://youtrack.jetbrains.com/issue/KT-54521)* | [JavaでNullableと注釈された配列型の安全でない使用を非推奨化](#improved-null-safety-for-java-primitive-arrays) |
| [KT-41034](https://youtrack.jetbrains.com/issue/KT-41034) | K2: Change evaluation semantics for combination of safe calls and convention operators |
| [KT-50850](https://youtrack.jetbrains.com/issue/KT-50850) | Order of supertypes defines nullability parameters of inherited functions |
| [KT-53982](https://youtrack.jetbrains.com/issue/KT-53982) | Keep nullability when approximating local types in public signatures |
| [KT-62998](https://youtrack.jetbrains.com/issue/KT-62998) | Forbid assignment of a nullable to a not-null Java field as a selector of unsafe assignment |
| [KT-63209](https://youtrack.jetbrains.com/issue/KT-63209) | Report missing errors for error-level nullable arguments of warning-level Java types |

#### Java相互運用性 {initial-collapse-state="collapsed" collapsible="true" id="java-interoperability"}

| 課題ID | タイトル |
|---|---|
| [KT-53061](https://youtrack.jetbrains.com/issue/KT-53061) | Forbid Java and Kotlin classes with the same FQ name in sources |
| [KT-49882](https://youtrack.jetbrains.com/issue/KT-49882) | Classes inherited from Java collections have inconsistent behavior depending on order of supertypes |
| [KT-66324](https://youtrack.jetbrains.com/issue/KT-66324) | K2: unspecified behavior in case of Java class inheritance from a Kotlin private class |
| [KT-66220](https://youtrack.jetbrains.com/issue/KT-66220) | Passing java vararg method to inline function leads to array of arrays in runtime instead of just an array |
| [KT-66204](https://youtrack.jetbrains.com/issue/KT-66204) | Allow to override internal members in K-J-K hierarchy |

#### プロパティ {initial-collapse-state="collapsed" collapsible="true" id="properties"}

| 課題ID | タイトル |
|---|---|
| [KT-57555](https://youtrack.jetbrains.com/issue/KT-57555)* | [[LC] バッキングフィールドを持つopenプロパティの遅延初期化を禁止](#immediate-initialization-of-open-properties-with-backing-fields) |
| [KT-58589](https://youtrack.jetbrains.com/issue/KT-58589) | Deprecate missed MUST_BE_INITIALIZED when no primary constructor is presented or when class is local |
| [KT-64295](https://youtrack.jetbrains.com/issue/KT-64295) | Forbid recursive resolve in case of potential invoke calls on properties |
| [KT-57290](https://youtrack.jetbrains.com/issue/KT-57290) | Deprecate smart cast on base class property from invisible derived class if base class is from another module |
| [KT-62661](https://youtrack.jetbrains.com/issue/KT-62661) | K2: Missed OPT_IN_USAGE_ERROR for data class properties |

#### 制御フロー {initial-collapse-state="collapsed" collapsible="true" id="control-flow"}

| 課題ID | タイトル |
|---|---|
| [KT-56408](https://youtrack.jetbrains.com/issue/KT-56408) | Inconsistent rules of CFA in class initialization block between K1 and K2 |
| [KT-57871](https://youtrack.jetbrains.com/issue/KT-57871) | K1/K2 inconsistency on if-conditional without else-branch in parenthesis |
| [KT-42995](https://youtrack.jetbrains.com/issue/KT-42995) | False negative "VAL_REASSIGNMENT" in try/catch block with initialization in scope function |
| [KT-65724](https://youtrack.jetbrains.com/issue/KT-65724) | Propagate data flow information from try block to catch and finally blocks |

#### Enumクラス {initial-collapse-state="collapsed" collapsible="true" id="enum-classes"}

| 課題ID | タイトル |
|---|---|
| [KT-57608](https://youtrack.jetbrains.com/issue/KT-57608) | Prohibit access to the companion object of enum class during initialization of enum entry |
| [KT-34372](https://youtrack.jetbrains.com/issue/KT-34372) | Report missed error for virtual inline method in enum classes |
| [KT-52802](https://youtrack.jetbrains.com/issue/KT-52802) | Report ambiguity resolving between property/field and enum entry |
| [KT-47310](https://youtrack.jetbrains.com/issue/KT-47310) | Change qualifier resolution behavior when companion property is preferred against enum entry |

#### 関数型（SAM）インターフェース {initial-collapse-state="collapsed" collapsible="true" id="functional-sam-interfaces"}

| 課題ID | タイトル |
|---|---|
| [KT-52628](https://youtrack.jetbrains.com/issue/KT-52628) | Deprecate SAM constructor usages which require OptIn without annotation |
| [KT-57014](https://youtrack.jetbrains.com/issue/KT-57014) | Prohibit returning values with incorrect nullability from lambda for SAM constructor of JDK function interfaces |
| [KT-64342](https://youtrack.jetbrains.com/issue/KT-64342) | SAM conversion of parameter types of callable references leads to CCE |

#### コンパニオンオブジェクト {initial-collapse-state="collapsed" collapsible="true" id="companion-object"}

| 課題ID | タイトル |
|---|---|
| [KT-54316](https://youtrack.jetbrains.com/issue/KT-54316) | Out-of-call reference to companion object's member has invalid signature |
| [KT-47313](https://youtrack.jetbrains.com/issue/KT-47313) | Change (V)::foo reference resolution when V has a companion |

#### その他 {initial-collapse-state="collapsed" collapsible="true" id="miscellaneous"}

| 課題ID | タイトル |
|---|---|
| [KT-59739](https://youtrack.jetbrains.com/issue/KT-59739)* | 実装がactual側にある場合に共通コードの継承者に対してK2/MPPが[ABSTRACT_MEMBER_NOT_IMPLEMENTED]を報告する |
| [KT-49015](https://youtrack.jetbrains.com/issue/KT-49015) | Qualified this: change behavior in case of potential label conflicts |
| [KT-56545](https://youtrack.jetbrains.com/issue/KT-56545) | Fix incorrect functions mangling in JVM backend in case of accidental clashing overload in a Java subclass |
| [KT-62019](https://youtrack.jetbrains.com/issue/KT-62019) | [LC issue] Prohibit suspend-marked anonymous function declarations in statement positions |
| [KT-55111](https://youtrack.jetbrains.com/issue/KT-55111) | OptIn: forbid constructor calls with default arguments (parameters with default values) under marker |
| [KT-61182](https://youtrack.jetbrains.com/issue/KT-61182) | Unit conversion is accidentally allowed to be used for expressions on variables + invoke resolution |
| [KT-55199](https://youtrack.jetbrains.com/issue/KT-55199) | Forbid promoting callable references with adaptations to KFunction |
| [KT-65776](https://youtrack.jetbrains.com/issue/KT-65776) | [LC] K2 breaks \`false && ...\` and \`false &VerticalLine;&VerticalLine; ...\` |
| [KT-65682](https://youtrack.jetbrains.com/issue/KT-65682) | [LC] Deprecate \`header\`/\`impl\` keywords |
| [KT-45375](https://youtrack.jetbrains.com/issue/KT-45375) | Generate all Kotlin lambdas via invokedynamic + LambdaMetafactory by default |

## 各Kotlinリリースとの互換性 {id="compatibility-with-kotlin-releases"}

以下のKotlinリリースで新しいK2コンパイラがサポートされています。

| Kotlinリリース | 安定性レベル |
|---|---|
| 2.0.0–%kotlinVersion% | Stable（安定版） |
| 1.9.20–1.9.25 | Beta |
| 1.9.0–1.9.10 | JVMはBeta |
| 1.7.0–1.8.22 | Alpha |

## Kotlinライブラリとの互換性 {id="compatibility-with-kotlin-libraries"}

Kotlin/JVMを使用している場合、K2コンパイラは任意のバージョンのKotlinでコンパイルされたライブラリと連動します。

Kotlin Multiplatformを使用している場合、K2コンパイラはKotlinバージョン1.9.20以降でコンパイルされたライブラリとの動作が保証されています。

## コンパイラプラグインのサポート {id="compiler-plugins-support"}

現在、Kotlin K2コンパイラは以下のKotlinコンパイラプラグインをサポートしています。

* [`all-open`](all-open-plugin.md)
* [AtomicFU](https://github.com/Kotlin/kotlinx-atomicfu)
* [`jvm-abi-gen`](https://github.com/JetBrains/kotlin/tree/master/plugins/jvm-abi-gen)
* [`js-plain-objects`](https://github.com/JetBrains/kotlin/tree/master/plugins/js-plain-objects)
* [kapt](whatsnew1920.md#preview-kapt-compiler-plugin-with-k2)
* [Lombok](lombok.md)
* [`no-arg`](no-arg-plugin.md)
* [Parcelize](https://plugins.gradle.org/plugin/org.jetbrains.kotlin.plugin.parcelize)
* [Power-assert](power-assert.md)
* [SAM with receiver](sam-with-receiver-plugin.md)
* [Serialization](serialization.md)

さらに、Kotlin K2コンパイラは以下もサポートしています。

* [Jetpack Compose](https://developer.android.com/jetpack/compose) 1.5.0以降のコンパイラプラグイン。
* [KSP2](https://android-developers.googleblog.com/2023/12/ksp2-preview-kotlin-k2-standalone.html)以降の[Kotlin Symbol Processing (KSP)](ksp-overview.md)。

> その他のコンパイラプラグインを使用している場合は、それらのドキュメントでK2との互換性を確認してください。
>
{style="tip"}

### カスタムコンパイラプラグインのアップグレード {id="upgrade-your-custom-compiler-plugins"}

> カスタムコンパイラプラグインは、[試験的（Experimental）](components-stability.md#stability-levels-explained)なプラグインAPIを使用しています。そのため、APIは予告なく変更される可能性があり、後方互換性は保証されません。
>
{style="warning"}

アップグレード手順は、作成したカスタムプラグインの種類に応じて2つのパスがあります。

#### バックエンドのみのコンパイラプラグイン {id="backend-only-compiler-plugins"}

プラグインが`IrGenerationExtension`拡張ポイントのみを実装している場合、手順は他の新しいコンパイラリリースの場合と同じです。使用しているAPIに変更があるかどうかを確認し、必要に応じて変更を加えます。

#### バックエンドとフロントエンドの両方を使用するコンパイラプラグイン {id="backend-and-frontend-compiler-plugins"}

プラグインがフロントエンド関連の拡張ポイントを使用している場合は、新しいK2コンパイラAPIを使用してプラグインを書き直す必要があります。新しいAPIの概要については、[FIR Plugin API](https://github.com/JetBrains/kotlin/blob/master/docs/fir/fir-plugins.md)を参照してください。

> カスタムコンパイラプラグインのアップグレードについて質問がある場合は、[#compiler](https://kotlinlang.slack.com/archives/C7L3JB43G) Slackチャンネルに参加してください。サポートに全力を尽くします。
>
{style="note"}

## 新しいK2コンパイラに関するフィードバックの共有 {id="share-your-feedback-on-the-new-k2-compiler"}

皆様からのフィードバックをお待ちしております。

* 新しいK2コンパイラへの移行時に発生した問題は、[課題トラッカー](https://youtrack.jetbrains.com/newIssue?project=KT&summary=K2+release+migration+issue&description=Describe+the+problem+you+encountered+here.&c=tag+k2-release-migration)に報告してください。
* [使用統計情報の送信（Send usage statistics）オプションを有効](https://www.jetbrains.com/help/idea/settings-usage-statistics.html)にして、JetBrainsがK2の使用状況に関する匿名データを収集できるようにご協力をお願いします。