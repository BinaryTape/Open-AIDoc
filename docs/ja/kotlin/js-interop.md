[//]: # (title: Kotlin から JavaScript コードを使用する)

Kotlin は元々、Java プラットフォームと簡単に相互運用できるように設計されました。Kotlin は Java のクラスを Kotlin のクラスとして認識し、Java は Kotlin のクラスを Java のクラスとして認識します。

しかし、JavaScript は動的型付け言語であり、コンパイル時に型チェックを行いません。Kotlin からは [dynamic](dynamic-type.md) 型を介して自由に JavaScript と通信できます。Kotlin の型システムの能力を最大限に活用したい場合は、Kotlin コンパイラや周辺ツールが解釈できる、JavaScript ライブラリ用の外部宣言（external declaration）を作成できます。

## インライン JavaScript {id="inline-javascript"}

[`js()`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.js/js.html) 関数を使用すると、Kotlin コード内に JavaScript コードをインライン展開できます。

```kotlin
fun jsTypeOf(o: Any): String {
    return js("typeof o")
}
```

JavaScript コードのインライン展開は、以下を含む [ES2015 の機能](js-project-setup.md#set-an-ecmascript-target) を完全にサポートしています：

* `const` および `let` 変数宣言
* ES クラス
* ジェネレーター
* ラムダ（[アロー関数](whatsnew21.md#support-for-generating-es2015-arrow-functions)）
* スプレッドおよびレスト演算子
* テンプレート文字列

`js` のパラメーターはコンパイル時にパースされ、JavaScript コードへ「そのまま」変換されるため、文字列定数である必要があります。したがって、次のコードは正しくありません：

```kotlin
fun jsTypeOf(o: Any): String {
    return js(getTypeof() + " o") // エラー: 引数は文字列定数である必要があります
    // コンパイラは文字列連結を評価できません
}

fun getTypeof() = "typeof"
```

代わりに、例えばレスト演算子をインライン展開する場合は、文字列定数を使用します：

```kotlin
fun runSumExample() {
    val sum = js("(...nums) => nums.reduce((a, b) => a + b, 0)")
    println(sum(1, 2, 3, 4))
}
```

> `js()` の呼び出しは [`dynamic`](dynamic-type.md) 型の結果を返すため、コンパイル時の型安全性は提供されません。
>
{style="note"}

## `external` 修飾子 {id="external-modifier"}

ある宣言が純粋な JavaScript で書かれていることを Kotlin に伝えるには、`external` 修飾子を付けます。
コンパイラはこのような宣言を見つけると、対応するクラス、関数、プロパティの実装が外部から（開発者によって、または [npm 依存関係](js-project-setup.md#npm-dependencies) 経由で）提供されると見なし、その宣言から JavaScript コードを生成しようとしません。これが、`external` 宣言が本体（body）を持てない理由でもあります。例：

```kotlin
external fun alert(message: Any?): Unit

external class Node {
    val firstChild: Node

    fun append(child: Node): Node

    fun removeChild(child: Node): Node

    // その他
}

external val window: Window
```

`external` 修飾子はネストされた宣言にも継承される点に注意してください。このため、サンプルの `Node` クラスでは、メンバー関数やプロパティの前に `external` 修飾子が付いていません。

`external` 修飾子はパッケージレベルの宣言でのみ使用できます。非 `external` クラスのメンバーを `external` として宣言することはできません。

### クラスの（静的）メンバーを宣言する {id="declare-static-members-of-a-class"}

JavaScript では、プロトタイプまたはクラス自体のいずれかにメンバーを定義できます：

``` javascript
function MyClass() { ... }
MyClass.sharedMember = function() { /* implementation */ };
MyClass.prototype.ownMember = function() { /* implementation */ };
```

Kotlin にはこのような構文はありません。しかし、Kotlin には [`companion`](object-declarations.md#companion-objects) オブジェクトがあります。Kotlin は `external` クラスのコンパニオンオブジェクトを特別な方法で処理します。オブジェクトを期待する代わりに、コンパニオンオブジェクトのメンバーをクラス自体のメンバーと見なします。上記のサンプルの `MyClass` は次のように記述できます：

```kotlin
external class MyClass {
    companion object {
        fun sharedMember()
    }

    fun ownMember()
}
```

### デフォルト値を持つパラメーターを宣言する {id="declare-parameters-with-default-values"}

デフォルト値を持つパラメーターがある JavaScript 関数の外部宣言を記述する場合は、`definedExternally` を使用します。
これにより、デフォルト値の生成が JavaScript 関数自体に委譲されます：

```kotlin
external fun myFunWithOptionalArgs(
    x: Int,
    y: String = definedExternally,
    z: String = definedExternally
)
```

この外部宣言を使用すると、1 つの必須引数と 2 つのオプショナル引数を指定して `myFunWithOptionalArgs` を呼び出すことができます。オプショナル引数のデフォルト値は、`myFunWithOptionalArgs` の JavaScript 実装によって計算されます。

### JavaScript クラスを継承する {id="extend-javascript-classes"}

JavaScript のクラスは、Kotlin のクラスであるかのように簡単に継承できます。`external open` クラスを定義し、それを非 `external` クラスで継承するだけです。例：

```kotlin
open external class Foo {
    open fun run()
    fun stop()
}

class Bar : Foo() {
    override fun run() {
        window.alert("Running!")
    }

    fun restart() {
        window.alert("Restarting")
    }
}
```

いくつかの制限事項があります：

- 外部基底クラスの関数がシグネチャによってオーバーロードされている場合、派生クラスでそれをオーバーライドすることはできません。
- デフォルト値を持つパラメーターを含む関数をオーバーライドすることはできません。
- 非 external クラスを external クラスで継承することはできません。

### external インターフェース {id="external-interfaces"}

JavaScript にはインターフェースの概念がありません。関数がパラメーターに対して `foo` と `bar` という 2 つのメソッドをサポートすることを想定している場合、実際にそれらのメソッドを持つオブジェクトを渡すだけです。

静的型付けされた Kotlin では、インターフェースを使用してこの概念を表現できます：

```kotlin
external interface HasFooAndBar {
    fun foo()

    fun bar()
}

external fun myFunction(p: HasFooAndBar)
```

external インターフェースの典型的な使用例は、設定オブジェクトの記述です。例：

```kotlin
external interface JQueryAjaxSettings {
    var async: Boolean

    var cache: Boolean

    var complete: (JQueryXHR, String) -> Unit

    // その他
}

fun JQueryAjaxSettings(): JQueryAjaxSettings = js("{}")

external class JQuery {
    companion object {
        fun get(settings: JQueryAjaxSettings): JQueryXHR
    }
}

fun sendQuery() {
    JQuery.get(JQueryAjaxSettings().apply {
        complete = { (xhr, data) ->
            window.alert("Request complete")
        }
    })
}
```

external インターフェースにはいくつかの制限があります：

- `is` チェックの右辺で使用することはできません。
- reified 型引数として渡すことはできません。
- クラスリテラル式（`I::class` など）で使用することはできません。
- external インターフェースへの `as` キャストは常に成功します。
    external インターフェースへのキャストは、コンパイル時に "Unchecked cast to external interface" 警告を発生させます。この警告は `@Suppress("UNCHECKED_CAST_TO_EXTERNAL_INTERFACE")` アノテーションで抑制できます。

    IntelliJ IDEA はこの `@Suppress` アノテーションを自動生成することもできます。電球アイコンまたは Alt-Enter からインテンションメニューを開き、"Unchecked cast to external interface" インスペクションの横にある小さな矢印をクリックします。ここで抑制スコープを選択すると、IDE がそれに応じてファイルにアノテーションを追加します。

### キャスト {id="casts"}

キャストが不可能な場合に `ClassCastException` をスローする [「安全でない」キャスト演算子](typecasts.md#unsafe-cast-operator) `as` に加えて、Kotlin/JS は [`unsafeCast<T>()`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.js/unsafe-cast.html) も提供しています。`unsafeCast` を使用する場合、実行時に _型チェックは一切行われません_。例として、次の 2 つのメソッドを考えてみます：

```kotlin
fun usingUnsafeCast(s: Any) = s.unsafeCast<String>()
fun usingAsOperator(s: Any) = s as String
```

これらはそれぞれ次のようにコンパイルされます：

```javascript
function usingUnsafeCast(s) {
    return s;
}

function usingAsOperator(s) {
    var tmp$;
    return typeof (tmp$ = s) === 'string' ? tmp$ : throwCCE();
}
```

## 同等性（Equality） {id="equality"}

Kotlin/JS では、他のプラットフォームと比較して同等性のチェックに関する固有のセマンティクスがあります。

Kotlin/JS では、Kotlin の [参照同等性](equality.md#referential-equality) 演算子（`===`）は、常に JavaScript の [厳格等価](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Strict_equality) 演算子（`===`）に変換されます。

JavaScript の `===` 演算子は、2 つの値が等しいことだけでなく、それら 2 つの値の型が等しいこともチェックします：

```kotlin
fun main() {
    val name = "kotlin"
    val value1 = name.substring(0, 1)
    val value2 = name.substring(0, 1)

    println(value1 === value2)
    // Kotlin/JS では 'true' を出力
    // 他のプラットフォームでは 'false' を出力
}
```

また、Kotlin/JS では、[`Byte`、`Short`、`Int`、`Float`、および `Double`](js-to-kotlin-interop.md#kotlin-types-in-javascript) の数値型はすべて、実行時に JavaScript の `Number` 型で表現されます。そのため、これら 5 つの型の値は区別されません：

```kotlin
fun main() {
    println(1.0 as Any === 1 as Any)
    // Kotlin/JS では 'true' を出力
    // 他のプラットフォームでは 'false' を出力
}
```

> Kotlin における同等性の詳細については、[同等性（Equality）](equality.md) のドキュメントを参照してください。
> 
{style="tip"}