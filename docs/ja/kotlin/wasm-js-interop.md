[//]: # (title: Kotlin/WasmとJavaScriptの相互運用性)

<web-summary>Kotlin/WasmからJavaScriptを呼び出し、Kotlin関数をJavaScriptにエクスポートします。型のマッピング方法や、例外が言語の境界を越える仕組みについて学びます。</web-summary>

Kotlin/Wasmでは、Kotlin内でJavaScriptコードを使用することも、JavaScript内でKotlinコードを使用することも可能です。

[Kotlin/JS](js-overview.md)と同様に、Kotlin/WasmコンパイラもJavaScriptとの相互運用性を備えています。Kotlin/JSの相互運用性に精通している方であれば、Kotlin/Wasmの相互運用性も似ていることに気づくでしょう。ただし、考慮すべき重要な違いがいくつか存在します。

> Kotlin/Wasmは[安定版（Stable）](components-stability.md)ですが、JavaScript相互運用性の設計は現在も進化中であり、今後のリリースで変更される可能性があります。変更が必要になった場合は、スムーズな移行パスを提供し、互換性に影響が出る前にコードを更新できるよう十分な時間を設けます。
>
{style="warning"} 

## KotlinでJavaScriptコードを使用する {id="use-javascript-code-in-kotlin"}

`external`宣言、JavaScriptコードスニペットを含む関数、および`@JsModule`アノテーションを使用して、Kotlin内でJavaScriptコードを扱う方法を学びます。

### external宣言 {id="external-declarations"}

外部のJavaScriptコードは、デフォルトではKotlinから参照できません。
KotlinでJavaScriptコードを使用するには、そのAPIを`external`宣言で記述します。

#### JavaScriptの関数 {id="javascript-functions"}

次のようなJavaScript関数を考えます：

```javascript
function greet (name) {
    console.log("Hello, " + name + "!");
}
```

これをKotlinでは`external`関数として宣言できます：

```kotlin
external fun greet(name: String)
```

external関数には関数本体（ボディ）がなく、通常のKotlin関数と同じように呼び出すことができます：

```kotlin
fun main() {
    greet("Alice")
}
```

#### JavaScriptのプロパティ {id="javascript-properties"}

次のようなJavaScriptのグローバル変数を考えます：

```javascript
let globalCounter = 0;
```

これをKotlinではexternalな`var`または`val`プロパティを使って宣言できます：

```kotlin
external var globalCounter: Int
```

これらのプロパティは外部で初期化されます。そのため、Kotlinコード内で`= value`のような初期化子を持たせることはできません。

#### JavaScriptのクラス {id="javascript-classes"}

次のようなJavaScriptクラスを考えます：

```javascript
class Rectangle {
    constructor (height, width) {
        this.height = height;
        this.width = width;
    }

    area () {
        return this.height * this.width;
    }
}
```

これをKotlinではexternalクラスとして使用できます：

```kotlin
external class Rectangle(height: Double, width: Double) : JsAny {
    val height: Double
    val width: Double
    fun area(): Double
}
```

`external`クラス内のすべての宣言は、暗黙的にexternalとみなされます。

#### externalインターフェース {id="external-interfaces"}

JavaScriptオブジェクトの形状（shape）をKotlinで表現できます。次のJavaScript関数とその戻り値を考えてみましょう：

```javascript
function createUser (name, age) {
    return { name: name, age: age };
}
```

この形状は、Kotlinで`external interface User`型として次のように記述できます：

```kotlin
external interface User : JsAny {
    val name: String
    val age: Int
}

external fun createUser(name: String, age: Int): User
```

externalインターフェースは実行時型情報を持たず、コンパイル時のみの概念です。
そのため、通常のインターフェースと比較して、externalインターフェースにはいくつかの制限があります：
* `is`チェックの右辺には使用できません。
* クラスリテラル式（`User::class`など）では使用できません。
* 実体化された型引数（reified type arguments）として渡すことはできません。
* `as`によるexternalインターフェースへのキャストは常に成功します。

#### externalオブジェクト {id="external-objects"}

オブジェクトを保持する次のようなJavaScript変数を考えます：

```javascript
let Counter = {
    value: 0,
    step: 1,
    increment () {
        this.value += this.step;
    }
};
```

これをKotlinではexternalオブジェクトとして使用できます：

```kotlin
external object Counter : JsAny {
    fun increment()
    val value: Int
    var step: Int
}
```

#### external型の階層構造 {id="external-type-hierarchy"}

通常のクラスやインターフェースと同様に、他のexternalクラスを継承したり、externalインターフェースを実装したりするexternal宣言を記述できます。
ただし、同じ型階層内にexternal宣言と非external宣言を混在させることはできません。

#### `@nativeInvoke`を用いた呼び出し可能なJavaScriptオブジェクト {id="callable-javascript-objects-with-nativeinvoke"}
<primary-label ref="experimental-opt-in"/>

`external`宣言（クラスまたはインターフェース）のKotlinメンバ関数に`@nativeInvoke`アノテーションを付与することで、それをJavaScript関数として呼び出せるようにすることができます。

このアノテーションを付けると、Kotlin内でのその関数への呼び出しが、JavaScriptオブジェクトへの直接の関数呼び出しへと変換されます：

```kotlin
import kotlin.js.nativeInvoke

@OptIn(ExperimentalWasmJsInterop::class)
external class JsAction {
    @nativeInvoke
    operator fun invoke(data: String)
}

fun main() {
    val action = JsAction() 
    action("Run task")
}
```

> `@nativeInvoke`アノテーションは、安定した相互運用性の設計が確立されるまでの一時的なソリューションです。
> 現在、`@nativeInvoke`を使用すると、コンパイラは警告を出力します。
>
> {style="note"}

### JavaScriptコードを含むKotlin関数 {id="kotlin-functions-with-javascript-code"}

`= js("code")`をボディに持つ関数を定義することで、Kotlin/Wasmコード内にJavaScriptスニペットを追加できます：

```kotlin
fun getCurrentURL(): String =
    js("window.location.href")
```

一連のJavaScript文のブロックを実行したい場合は、文字列内のコードを波括弧`{}`で囲みます：

```kotlin
fun setLocalSettings(value: String): Unit = js(
    """{
        localStorage.setItem('settings', value);
}"""
)
```

オブジェクトを返したい場合は、波括弧`{}`を丸括弧`()`で囲みます：

```kotlin
fun createJsUser(name: String, age: Int): JsAny =
    js("({ name: name, age: age })")
```

Kotlin/Wasmは`js()`関数の呼び出しを特別に扱い、その実装にはいくつかの制限があります：
* `js()`関数の呼び出しには、文字列リテラルの引数を指定する必要があります。
* `js()`関数の呼び出しは、関数本体の唯一の式でなければなりません。
* `js()`関数は、パッケージレベルの関数からのみ呼び出すことができます。
* 関数の戻り値の型は明示的に指定する必要があります。
* `external fun`と同様に、[型](#type-correspondence)に制限があります。

Kotlinコンパイラは、生成されたJavaScriptファイル内の関数にコード文字列を配置し、それをWebAssembly形式にインポートします。
KotlinコンパイラはこれらのJavaScriptスニペットを検証しません。
JavaScriptの構文エラーがある場合は、JavaScriptコードを実行した際に報告されます。

> `@JsFun`アノテーションも同様の機能を持ちますが、非推奨（deprecated）となる予定です。
>
{style="note"}

### JavaScriptモジュール {id="javascript-modules"}

デフォルトでは、external宣言はJavaScriptのグローバルスコープに対応します。Kotlinファイルに
[`@JsModule`アノテーション](js-modules.md#jsmodule-annotation)を付けると、そのファイル内のすべてのexternal宣言が指定されたモジュールからインポートされます。

次のJavaScriptコードの例を考えます：

```javascript
// users.mjs
export let maxUsers = 10;

export class User {
    constructor (username) {
        this.username = username;
    }
}
```

`@JsModule`アノテーションを使用して、このJavaScriptコードをKotlinで利用します：

```kotlin
// Kotlin
@file:JsModule("./users.mjs")

external val maxUsers: Int

external class User : JsAny {
    constructor(username: String)

    val username: String
}
```

### 配列の相互運用性 {id="array-interoperability"}

JavaScriptの`JsArray<T>`をKotlinネイティブの`Array`型や`List`型にコピーできます。同様に、
これらのKotlinの型を`JsArray<T>`にコピーすることもできます。

`JsArray<T>`を`Array<T>`に変換したり、その逆を行ったりするには、提供されている[アダプター関数](https://github.com/Kotlin/kotlinx-browser/blob/dfbdceed314567983c98f1d66e8c2e10d99c5a55/src/wasmJsMain/kotlin/arrayCopy.kt)のいずれかを使用します。

以下は、ジェネリック型間の変換例です：

```kotlin
val list: List<JsString> =
    listOf("Kotlin", "Wasm").map { it.toJsString() }

// .toJsArray()を使用してListまたはArrayをJsArrayに変換
val jsArray: JsArray<JsString> = list.toJsArray()

// .toArray()と.toList()を使用してKotlinの型に戻す
val kotlinArray: Array<JsString> = jsArray.toArray()
val kotlinList: List<JsString> = jsArray.toList()
```

型付き配列（Typed Array）をそれらに対応するKotlinの型（例えば、`IntArray`と`Int32Array`）に変換するための同様のアダプター関数も用意されています。詳細な情報と実装については、
[`kotlinx-browser`リポジトリ](https://github.com/Kotlin/kotlinx-browser/blob/dfbdceed314567983c98f1d66e8c2e10d99c5a55/src/wasmJsMain/kotlin/arrayCopy.kt)を参照してください。

以下は、型付き配列間の変換例です：

```kotlin
import org.khronos.webgl.*

    // ...

    val intArray: IntArray = intArrayOf(1, 2, 3)
    
    // .toInt32Array()を使用してKotlinのIntArrayをJavaScriptのInt32Arrayに変換
    val jsInt32Array: Int32Array = intArray.toInt32Array()
    
    // toIntArray()を使用してJavaScriptのInt32ArrayをKotlinのIntArrayに戻す
    val kotlinIntArray: IntArray = jsInt32Array.toIntArray()
```

## JavaScriptでKotlinコードを使用する {id="use-kotlin-code-in-javascript"}

`@JsExport`アノテーションを使用して、JavaScript内でKotlinコードを利用する方法を学びます。

### @JsExportアノテーション付きの関数 {id="functions-with-the-jsexport-annotation"}

Kotlin/Wasm関数をJavaScriptコードから利用できるようにするには、`@JsExport`アノテーションを使用します：

```kotlin
// Kotlin/Wasm

@JsExport
fun addOne(x: Int): Int = x + 1
```

`@JsExport`アノテーションが付けられたKotlin/Wasm関数は、生成された`.mjs`モジュールの`default`エクスポートのプロパティとして参照できるようになります。
これにより、JavaScriptからこの関数を使用できます：

```javascript
// JavaScript

import exports from "./module.mjs"

exports.addOne(10)
```

Kotlin/Wasmコンパイラは、Kotlinコード内の任意の`@JsExport`宣言からTypeScript定義を生成する機能を備えています。
これらの定義は、IDEやJavaScriptツールでコード補完の提供、型チェックの補助、およびJavaScriptやTypeScriptからのKotlinコードの利用を容易にするために役立ちます。

Kotlin/Wasmコンパイラは、`@JsExport`アノテーションが付けられたすべてのトップレベル関数を収集し、自動的に`.d.ts`ファイル内にTypeScript定義を生成します。

TypeScript定義を生成するには、`build.gradle.kts`ファイルの`wasmJs{}`ブロック内に`generateTypeScriptDefinitions()`関数を追加します：

```kotlin
kotlin {
    wasmJs {
        binaries.executable()
        browser {
        }
        generateTypeScriptDefinitions()
    }
}
```

> Kotlin/WasmでのTypeScript宣言ファイルの生成は[実験的（Experimental）](components-stability.md#stability-levels-explained)です。
> 将来的に廃止または変更される可能性があります。
>
{style="warning"}

## 型の対応関係 {id="type-correspondence"}

Kotlin/Wasmでは、JavaScript相互運用宣言のシグネチャにおいて特定の型のみが許可されます。
これらの制限は、`external`、`= js("code")`、または`@JsExport`を持つ宣言に一律で適用されます。

Kotlinの型がJavaScriptの型とどのように対応しているかを以下に示します：

| Kotlin                                                     | JavaScript                        |
|------------------------------------------------------------|-----------------------------------|
| `Byte`, `Short`, `Int`, `Char`, `UByte`, `UShort`, `UInt`, | `Number`                          |
| `Float`, `Double`,                                         | `Number`                          |
| `Long`, `ULong`,                                           | `BigInt`                          |
| `Boolean`,                                                 | `Boolean`                         |
| `String`,                                                  | `String`                          |
| 戻り値の位置にある`Unit`                                    | `undefined`                       |
| 関数型（例: `(String) -> Int`）                            | 関数 (Function)                   |
| `JsAny`およびそのサブタイプ                                | 任意のJavaScript値                |
| `JsReference`                                              | Kotlinオブジェクトへの不透明な参照 |
| その他の型                                                 | サポートされていません            |

これらの型のnullableバージョンも使用できます。

### JsAny型 {id="jsany-type"}

JavaScriptの値は、Kotlin内では`JsAny`型およびそのサブタイプを使用して表現されます。

Kotlin/Wasm標準ライブラリは、これらの型のうち一部の表現を提供しています：
* パッケージ`kotlin.js`:
    * `JsAny`
    * `JsBoolean`、`JsNumber`、`JsString`
    * `JsArray`
    * `Promise`

また、`external`インターフェースやクラスを宣言することで、カスタムの`JsAny`サブタイプを作成することもできます。

### JsReference型 {id="jsreference-type"}

`JsReference`型を使用することで、Kotlinの値を不透明な参照（opaque reference）としてJavaScriptに渡すことができます。

例えば、次のKotlinクラス`User`をJavaScriptに公開したいとします：

```kotlin
class User(var name: String)
```

`toJsReference()`関数を使用して`JsReference<User>`を作成し、JavaScriptに返すことができます：

```kotlin
@JsExport
fun createUser(name: String): JsReference<User> {
    return User(name).toJsReference()
}
```

これらの参照はJavaScript内で直接操作することはできず、空の凍結された（frozen）JavaScriptオブジェクトのように振る舞います。
これらのオブジェクトを操作するには、参照の値をアンラップする`get()`メソッドを使用した関数をさらにJavaScriptにエクスポートする必要があります：

```kotlin
@JsExport
fun setUserName(user: JsReference<User>, name: String) {
    user.get().name = name
}
```

これにより、JavaScript側からクラスを作成し、その名前を変更できるようになります：

```javascript
import UserLib from "./userlib.mjs"

let user = UserLib.createUser("Bob");
UserLib.setUserName(user, "Alice");
```

### 型パラメータ {id="type-parameters"}

JavaScript相互運用の宣言には、上限境界（upper bound）として`JsAny`またはそのサブタイプが指定されている場合に限り、型パラメータを持たせることができます。例えば：

```kotlin
external fun <T : JsAny> processData(data: JsArray<T>): T
```

## 例外処理 {id="exception-handling"}

Kotlinの`try-catch`式を使用して、Kotlin/Wasmコード内でJavaScriptの例外をキャッチできます。
例外処理は以下のように機能します：

* JavaScriptからスローされた例外：Kotlin側で詳細な情報を取得できます。
  このような例外がJavaScript側に伝播して戻る場合、WebAssemblyでラップされることはなくなりました。

* Kotlinからスローされた例外：JavaScript側で通常のJSエラーとしてキャッチできます。

以下は、Kotlin側でJavaScriptの例外をキャッチする例です：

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

        // 完全なJavaScriptスタックトレースを出力
        e.printStackTrace()
    }
}
```

この例外処理は、[`WebAssembly.JSTag`](https://webassembly.github.io/exception-handling/js-api/#dom-webassembly-jstag)機能をサポートする最新のブラウザで自動的に機能します：

* Chrome 115以降
* Firefox 129以降
* Safari 18.4以降

## Kotlin/WasmとKotlin/JSの相互運用性の違い {id="kotlin-wasm-and-kotlin-js-interoperability-differences"}

Kotlin/Wasmの相互運用性はKotlin/JSの相互運用性と多くの類似点を共有していますが、考慮すべき重要な違いがあります：

|                         | **Kotlin/Wasm**                                                                                                                                                                                                     | **Kotlin/JS**                                                                                                                                       |
|-------------------------|---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|-----------------------------------------------------------------------------------------------------------------------------------------------------|
| **external enum**       | external enumクラスをサポートしていません。                                                                                                                                                                         | external enumクラスをサポートしています。                                                                                                           |
| **型の継承・拡張**      | 非external型がexternal型を継承・拡張することをサポートしていません。                                                                                                                                                | 非external型による拡張をサポートしています。                                                                                                        |
| **`JsName`アノテーション** | external宣言にアノテーションを付ける場合にのみ効果があります。                                                                                                                                                      | 通常の非external宣言の名前を変更するためにも使用できます。                                                                                          |
| **`js()`関数**          | `js("code")`関数の呼び出しは、パッケージレベル関数の単一の式ボディとしてのみ許可されます。                                                                                                                         | `js("code")`関数は任意のコンテキストで呼び出すことができ、`dynamic`値を返します。                                                                  |
| **モジュールシステム**  | ESモジュール（ESM）のみをサポートしています。`@JsNonModule`アノテーションに相当するものはありません。エクスポートは`default`オブジェクトのプロパティとして提供されます。パッケージレベルの関数のみエクスポート可能です。 | ESモジュールおよびレガシーなモジュールシステムをサポートしています。名前付きESMエクスポートを提供します。クラスやオブジェクトのエクスポートが可能です。 |
| **型**                  | `external`、`= js("code")`、`@JsExport`のすべての相互運用宣言に対して一律でより厳格な型制限を適用します。限られた数の[組み込みKotlin型および`JsAny`サブタイプ](#type-correspondence)のみを許可します。          | `external`宣言ではすべての型を許可します。[`@JsExport`で使用できる型](js-to-kotlin-interop.md#kotlin-types-in-javascript)には制限があります。        |
| **Long**                | JavaScriptの`BigInt`に対応します。                                                                                                                                                                                  | JavaScriptではカスタムクラスとして表示されます。                                                                                                    |
| **配列**                | 相互運用において直接のサポートはまだありません。代わりに新しい`JsArray`型を使用できます。                                                                                                                           | JavaScriptの配列として実装されます。                                                                                                                |
| **その他の型**          | KotlinオブジェクトをJavaScriptに渡すには`JsReference<>`が必要です。                                                                                                                                               | external宣言で非externalなKotlinクラス型を使用することを許可します。                                                                                |
| **例外処理**            | `JsException`型および`Throwable`型を使用して、あらゆるJavaScript例外をキャッチできます。                                                                                                                           | `Throwable`型を使用してJavaScriptの`Error`をキャッチできます。`dynamic`型を使用して任意のJavaScript例外をキャッチできます。                        |
| **動的型付け（Dynamic）** | `dynamic`型をサポートしていません。代わりに`JsAny`を使用してください（下記のサンプルコードを参照）。                                                                                                                | `dynamic`型をサポートしています。                                                                                                                   |

> 型付けされていないオブジェクトや緩やかに型付けされたオブジェクトと相互運用するためのKotlin/JSの[動的型付け（dynamic型）](dynamic-type.md)は、Kotlin/Wasmではサポートされていません。`dynamic`型の代わりに、`JsAny`型を使用できます：
>
> ```kotlin
> // Kotlin/JS
> fun processUser(user: dynamic, age: Int) {
>     // ...
>     user.profile.updateAge(age)
>     // ...
> }
>
> // Kotlin/Wasm
> private fun updateUserAge(user: JsAny, age: Int): Unit =
>     js("{ user.profile.updateAge(age); }")
>
> fun processUser(user: JsAny, age: Int) {
>     // ...
>     updateUserAge(user, age)
>     // ...
> }
> ```
>
{style="note"}

## Web関連のブラウザAPI {id="web-related-browser-apis"}

[`kotlinx-browser`ライブラリ](https://github.com/kotlin/kotlinx-browser)は、以下を含むJavaScriptブラウザAPIを提供するスタンドアロンのライブラリです：
* パッケージ`org.khronos.webgl`:
  * `Int8Array`などの型付き配列。
  * WebGLの型。
* パッケージ`org.w3c.dom.*`:
  * DOM APIの型。
* パッケージ`kotlinx.browser`:
  * `window`や`document`などのDOM APIグローバルオブジェクト。

`kotlinx-browser`ライブラリの宣言を使用するには、プロジェクトのビルド設定ファイルに依存関係として追加します：

```kotlin
val wasmJsMain by getting {
    dependencies {
        implementation("org.jetbrains.kotlinx:kotlinx-browser:%kotlinxBrowserVersion%")
    }
}
```