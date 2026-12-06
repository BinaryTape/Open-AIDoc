[//]: # (title: JavaScriptからKotlinコードを使用する)

選択された[JavaScriptモジュール](js-modules.md)システムに応じて、Kotlin/JSコンパイラは異なる出力を生成します。
しかし一般的に、Kotlinコンパイラは通常のJavaScriptクラス、関数、プロパティを生成するため、JavaScriptコードから自由に使用できます。
ただし、注意すべき微妙な点がいくつかあります。

## plainモードで宣言を個別のJavaScriptオブジェクトに分離する {id="isolating-declarations-in-a-separate-javascript-object-in-plain-mode"}

モジュールの種類を明示的に `plain` に設定している場合、Kotlinは現在のモジュールのすべてのKotlin宣言を含むオブジェクトを作成します。これはグローバルオブジェクトを汚染しないようにするためです。つまり、モジュール `myModule` の場合、すべての宣言は `myModule` オブジェクトを介してJavaScriptから利用可能になります。例えば：

```kotlin
fun foo() = "Hello"
```

この関数はJavaScriptから次のように呼び出すことができます：

```javascript
alert(myModule.foo());
```

Kotlinモジュールを[UMD](https://github.com/umdjs/umd)（`browser` と `nodejs` ターゲットの両方のデフォルト設定）、[ESM](https://tc39.es/ecma262/#sec-modules)、[CommonJS](https://nodejs.org/api/modules.html#modules-commonjs-modules)、または[AMD](https://github.com/amdjs/amdjs-api/wiki/AMD)のようなJavaScriptモジュールにコンパイルする場合、このように関数を直接呼び出すことはできません。
これらの場合、宣言は選択されたJavaScriptモジュールシステムに従って公開されます。
例えば、UMD、ESM、またはCommonJSを使用する場合、呼び出し側は次のようになります：

```javascript
alert(require('myModule').foo());
```

JavaScriptモジュールシステムについての詳細は、[JavaScriptモジュール](js-modules.md)を参照してください。

## パッケージ構造 {id="package-structure"}

ほとんどのモジュールシステム（CommonJS、Plain、UMD）において、Kotlinはそのパッケージ構造をJavaScriptに公開します。
ルートパッケージで宣言を定義していない限り、JavaScriptでは完全修飾名を使用する必要があります。
例えば：

```kotlin
package my.qualified.packagename

fun foo() = "Hello"
```

例えば、UMDまたはCommonJSを使用する場合、呼び出し側は次のようになります：

```javascript
alert(require('myModule').my.qualified.packagename.foo())
```

モジュールシステムの設定として `plain` を使用する場合、呼び出し側は次のようになります：

```javascript
alert(myModule.my.qualified.packagename.foo());
```

ECMAScriptモジュール（ESM）をターゲットにする場合、アプリケーションのバンドルサイズを改善し、ESMパッケージの典型的なレイアウトに合わせるため、パッケージ情報は保持されません。
この場合、ESモジュールでのKotlin宣言の使用は次のようになります：

```javascript
import { foo } from 'myModule';

alert(foo());
```

### `@JsName` アノテーション {id="jsname-annotation"}

場合によっては（例えばオーバーロードをサポートするため）、KotlinコンパイラはJavaScriptコード内で生成される関数や属性の名前をマングル（修飾）します。生成される名前を制御するには、`@JsName` アノテーションを使用できます：

```kotlin
// モジュール 'kjs'
class Person(val name: String) {
    fun hello() {
        println("Hello $name!")
    }

    @JsName("helloWithGreeting")
    fun hello(greeting: String) {
        println("$greeting $name!")
    }
}
```

これで、JavaScriptからこのクラスを次のように使用できます：

```javascript
// 選択したモジュールシステムに応じて、必要なら 'kjs' をインポート
var person = new kjs.Person("Dmitry");   // モジュール 'kjs' を参照
person.hello();                          // "Hello Dmitry!" を出力
person.helloWithGreeting("Servus");      // "Servus Dmitry!" を出力
```

`@JsName` アノテーションを指定しなかった場合、対応する関数の名前には関数のシグネチャから計算されたサフィックス（例えば `hello_61zpoe$`）が含まれます。

Kotlinコンパイラがマングリングを適用しない場合もあることに注意してください：
- `external` 宣言はマングルされません。
- `external` クラスを継承した非 `external` クラス内のオーバーライドされた関数はマングルされません。

`@JsName` のパラメータは、有効な識別子である定数文字列リテラルである必要があります。
識別子ではない文字列を `@JsName` に渡そうとすると、コンパイラはエラーを報告します。
次の例はコンパイル時エラーを発生させます：

```kotlin
@JsName("new C()")   // ここでエラー
external fun newC()
```

### `@JsExport` アノテーション {id="jsexport-annotation"}
<primary-label ref="experimental-general"/>

トップレベルの宣言（クラス、インターフェース、関数など）に `@JsExport` アノテーションを適用することで、Kotlinの宣言をJavaScriptまたはTypeScriptから利用できるようにすることができます。このアノテーションは、ネストされたすべての宣言をKotlinで付けられた名前でエクスポートします。

例えば、ネストされたクラスと名前付きコンパニオンオブジェクトを持つKotlinインターフェースをエクスポートする方法は次のとおりです：

```kotlin
@JsExport
interface Identity {
     class Metadata(val tag: String)

    companion object Registry {
        val defaultTag = "GUEST"
    }
}
```

現在、`@JsExport` アノテーションはKotlinから関数を公開する唯一の方法です。

`@JsExport` アノテーションは以下でも利用できます：

* マルチプラットフォームプロジェクトの共通コード内。JavaScriptターゲット向けにコンパイルする場合にのみ効果があり、プラットフォーム固有ではないKotlin宣言もエクスポートできます。
* 生成およびエクスポートされる関数の名前を指定するための [`@JsName` アノテーション](#jsname-annotation) との併用。これは、エクスポートにおけるあいまいさ（同名の関数のオーバーロードなど）を解決するのに役立ちます。
* `@file:JsExport` を使用したファイルレベル。

#### バリュークラスのエクスポート {id="export-value-classes"}

Kotlinの[インラインバリュークラス](inline-classes.md)を通常のTypeScriptクラスとしてエクスポートできます。

バリュークラスをエクスポートするには、Kotlin側で `@JsExport` アノテーションを付与します：

```kotlin
// Kotlin
@JsExport
@JvmInline
value class Email(val address: String) {
    init { require(address.contains("@")) { "Invalid email" } }
}

@JsExport
class AuthService {
    suspend fun login(email: Email): String = ...
}
```

TypeScript側では、通常のクラスのように見えます：

```typescript
// TypeScript
import { AuthService, Email } from "..."
const auth = new AuthService();

console.log(await auth.login(new Email("jane@example.com"))); 
// "Welcome, jane@example.com!"
console.log(await auth.login(new Email("not-an-email"))); 
// "Invalid email"
```

#### suspendラムダのエクスポート {id="export-suspending-lambdas"}

Kotlinの[suspendラムダ式](lambdas.md#lambda-expressions-and-anonymous-functions)をJavaScriptの[async関数](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/async_function)としてエクスポートできます：

1. この機能を有効にするには、`build.gradle.kts` ファイルに次のコンパイラオプションを追加します：

    ```kotlin
    kotlin {
        js {
            compilations.all {
                compileTaskProvider.configure {
                    compilerOptions {
                        freeCompilerArgs.add("-Xsuspend-lambda-exporting")
                    }
                }
            }
        }
    }
    ```

2. 該当するKotlin宣言に `@JsExport` アノテーションを付与します：

    ```kotlin
    // Kotlin
    @JsExport
    class TaskRunner {
        suspend fun runTask(task: suspend () -> String): String {
            return task()
        }
    }
    ```

3. TypeScript側では、`suspend` ラムダは通常の `async` 関数にマッピングされます：

    ```typescript
    // TypeScript
    import { TaskRunner } from "..."
    
    const runner = new TaskRunner();
    const result = await runner.runTask(async () => "done");
    console.log(result); // "done"
    ```

#### 型エイリアスのエクスポート {id="export-type-aliases"}

参照先の型がエクスポート可能である場合、Kotlinの[型エイリアス](type-aliases.md)をTypeScriptにエクスポートできます。
コンパイラは一致するTypeScriptの型エイリアスを生成します。

型エイリアスをエクスポートするには、Kotlin側で `@JsExport` アノテーションを付与します：

```kotlin
// Kotlin
@JsExport
class Product(val id: String, val title: String)

@JsExport
typealias Catalog = Array<Product>

@JsExport
fun firstProduct(catalog: Catalog): Product = catalog.first()
```

TypeScript側では、`Catalog` 型エイリアスの名前がそのまま維持されます：

```typescript
// TypeScript
declare type Catalog = Array<Product>;
declare function firstProduct(catalog: Catalog): Product;
```

### `@JsNoRuntime` アノテーション {id="jsnoruntime-annotation"}

`@JsNoRuntime` アノテーションを使用すると、KotlinのインターフェースをJavaScript/TypeScriptにエクスポートできます。
これにより、通常のTypeScriptインターフェースへの直接的なマッピングが可能になります。

例えば、Kotlin MultiplatformプロジェクトからKotlinインターフェースをエクスポートするには：

1. 共通コード内のKotlinインターフェースに `@JsNoRuntime` を付与します：

    ```kotlin
    // commonMain
    import kotlin.js.JsNoRuntime
    
    @JsNoRuntime
    expect interface DataProcessor {
        fun process(data: String): Int 
    }
    ```

2. JS固有のソースコードで、`@JsNoRuntime` を付けて実際の（actual）実装を提供します：

    ```kotlin
    // jsMain
    import kotlin.js.JsNoRuntime
    
    @JsNoRuntime
    actual interface DataProcessor {
        actual fun process(data: String): Int
    } 
    ```
    
3. TypeScript側では、インターフェースは通常のTypeScriptインターフェースにマッピングされます：
    
    ```typescript
    // 生成された .d.ts
    export interface DataProcessor {
        process(data: string): number;
    }
    ```

Kotlin Multiplatformプロジェクトにおける一般的なルールは次のとおりです：

* `expect` と `actual` の両方のインターフェース宣言に `@JsNoRuntime` をアノテーションする必要があります。唯一の例外は、`actual` 側のプラットフォーム固有コードにある `external` 実装であり、これにはアノテーションは不要です。
* `expect` 側の共通コードで `external` インターフェース宣言を使用することは禁止されています。代わりに、`@JsNoRuntime` でアノテーションされた通常のインターフェースを使用してください。

`@JsNoRuntime` を使用したKotlinインターフェースのエクスポートには、いくつかの制限があります。このアノテーションは以下では使用できません：

* `external` インターフェース（デフォルトですでに `@JsNoRuntime` があるかのように動作するため）。追加するとコンパイラの警告が発生します。
* `is` および `as` による型チェック。
* [`::class` 構文](js-reflection.md)を使用するクラス参照。
* [具象化された型引数（reified type argument）](inline-functions.md#reified-type-parameters)として渡されるインターフェース。

### `@JsStatic` {id="jsstatic"}
<primary-label ref="experimental-general"/>

`@JsStatic` アノテーションは、対象の宣言に対して追加の静的メソッドを生成するようコンパイラに指示します。
これにより、Kotlinコードの静的メンバーをJavaScriptから直接使用できるようになります。

`@JsStatic` アノテーションは、名前付きオブジェクトで定義された関数、およびクラスやインターフェースの内部で宣言されたコンパニオンオブジェクト内の関数に適用できます。このアノテーションを使用すると、コンパイラはそのオブジェクトの静的メソッドと、オブジェクト自体のインスタンスメソッドの両方を生成します。例えば：

```kotlin
// Kotlin
class C {
    companion object {
        @JsStatic
        fun callStatic() {}
        fun callNonStatic() {}
    }
}
```

これで、JavaScriptにおいて `callStatic()` 関数は静的になりますが、`callNonStatic()` 関数は静的になりません：

```javascript
// JavaScript
C.callStatic();              // 動作する。静的関数にアクセス
C.callNonStatic();           // エラー。生成されたJavaScriptでは静的関数ではない
C.Companion.callStatic();    // インスタンスメソッドは残る
C.Companion.callNonStatic(); // これが動作する唯一の方法
```

オブジェクトまたはコンパニオンオブジェクトのプロパティに `@JsStatic` アノテーションを適用することも可能で、そのgetterおよびsetterメソッドをそのオブジェクトまたはコンパニオンオブジェクトを含むクラスの静的メンバーにすることができます。

この機能は[実験的（Experimental）](components-stability.md#stability-levels-explained)です。フィードバックは課題トラッカーの [YouTrack](https://youtrack.jetbrains.com/issue/KT-18891/JS-provide-a-way-to-declare-static-members-JsStatic) で共有してください。

### Kotlinの `Long` 型を表すために `BigInt` 型を使用する {id="use-bigint-type-to-represent-kotlin-s-long-type"}
<primary-label ref="experimental-general"/>

Kotlin/JSは、モダンなJavaScript（ES2020）にコンパイルする際、Kotlinの `Long` 値を表すためにJavaScriptの組み込み `BigInt` 型を使用します。

`BigInt` 型のサポートを有効にするには、`build.gradle(.kts)` ファイルに次のコンパイラオプションを追加する必要があります：

```kotlin
// build.gradle.kts
kotlin {
    js {
        ...
        compilerOptions {
            freeCompilerArgs.add("-Xes-long-as-bigint")
        }
    }
}
```

この機能は[実験的（Experimental）](components-stability.md#stability-levels-explained)です。フィードバックは課題トラッカーの [YouTrack](https://youtrack.jetbrains.com/issue/KT-57128/KJS-Use-BigInt-to-represent-Long-values-in-ES6-mode) で共有してください。

#### エクスポートされた宣言での `Long` の使用 {id="use-long-in-exported-declarations"}

Kotlinの `Long` 型はJavaScriptの `BigInt` 型にコンパイルできるため、Kotlin/JSは `Long` 値のJavaScriptへのエクスポートをサポートしています。

この機能を有効にするには：

1. Kotlin/JSでの `Long` のエクスポートを許可します。`build.gradle(.kts)` ファイル内の `freeCompilerArgs` 属性に次のコンパイラオプションを追加します：

     ```kotlin
    // build.gradle.kts
    kotlin {
        js {
            ...
            compilerOptions { 
                freeCompilerArgs.add("-XXLanguage:+JsAllowLongInExportedDeclarations")
            }
        }
    }
    ```

2. `BigInt` 型を有効にします。有効化の方法については、[Kotlinの `Long` 型を表すために `BigInt` 型を使用する](#use-bigint-type-to-represent-kotlin-s-long-type)を参照してください。

### Kotlinの `LongArray` 型を表すために `BigInt64Array` 型を使用する {id="use-bigint64array-type-to-represent-kotlin-s-longarray-type"}
<primary-label ref="experimental-general"/>

Kotlin/JSは、JavaScriptへのコンパイル時にKotlinの `LongArray` 値を表すためにJavaScriptの組み込み `BigInt64Array` 型を使用できます。

`BigInt64Array` 型のサポートを有効にするには、`build.gradle(.kts)` ファイルに次のコンパイラオプションを追加します：

```kotlin
// build.gradle.kts
kotlin {
    js {
        ...
        compilerOptions {
            freeCompilerArgs.add("-Xes-long-as-bigint")
        }
    }
}
```

この機能は[実験的（Experimental）](components-stability.md#stability-levels-explained)です。フィードバックは課題トラッカーの [YouTrack](https://youtrack.jetbrains.com/issue/KT-79284/Use-BigInt64Array-for-LongArray) で共有してください。

## suspend関数インターフェースの実装 {id="implement-suspend-function-interfaces"}

Kotlin/JSは、`suspend () -> Unit` などのsuspend関数インターフェースを実装するクラスを完全にはサポートしていません。コンパイラはそのようなクラスに対して警告を報告します。

インスタンスを直接呼び出すと期待通りに動作しますが、suspend関数インターフェースにアップキャストすると、JavaScriptはその値を通常の関数として扱うため、呼び出し時に実行時エラー `TypeError` がスローされます：

```kotlin
class BackgroundTask : suspend () -> Unit {
    override suspend fun invoke() {
        println("Running")
    }
}

suspend fun execute(task: suspend () -> Unit) {
    // TypeError: task is not a function がスローされる
    task()
}

suspend fun main() {
    val task = BackgroundTask()
    task()                     // 正常に動作する
    execute(BackgroundTask())  // 失敗する。suspend () -> Unit にアップキャストされる
}
```

代わりに、通常のメソッドを持つ通常のクラスまたはsuspendラムダを使用してください。コードでインスタンスをアップキャストすることが決してない場合は、警告を抑制してください：

```kotlin
@Suppress("IMPLEMENTING_SUSPEND_FUNCTION_INTERFACE")
class BackgroundTask : suspend () -> Unit {
    override suspend fun invoke() {
        println("Running")
    }
}
```

## JavaScriptにおけるKotlinの型 {id="kotlin-types-in-javascript"}

Kotlinの型がJavaScriptの型にどのようにマッピングされるかを確認してください：

| Kotlin                                                           | JavaScript                | 説明                                                                                                          |
|------------------------------------------------------------------|---------------------------|----------------------------------------------------------------------------------------------------------------|
| `Byte`, `Short`, `Int`, `Float`, `Double`                        | `Number`                  |                                                                                                                |
| `Char`                                                           | `Number`                  | この数値は文字コードを表します。                                                                                |
| `Long`                                                           | `BigInt`                  | [`target = "es2020"`](js-project-setup.md#set-an-ecmascript-target) を設定するか、[`-Xes-long-as-bigint` コンパイラオプション](compiler-reference.md#xes-long-as-bigint) を設定します。          |
| `Boolean`                                                        | `Boolean`                 |                                                                                                                |
| `String`                                                         | `String`                  |                                                                                                                |
| `Array`                                                          | `Array`                   |                                                                                                                |
| `ByteArray`                                                      | `Int8Array`               |                                                                                                                |
| `ShortArray`                                                     | `Int16Array`              |                                                                                                                |
| `IntArray`                                                       | `Int32Array`              |                                                                                                                |
| `CharArray`                                                      | `UInt16Array`             | プロパティ `$type$ == "CharArray"` を持ちます。                                                                  |
| `FloatArray`                                                     | `Float32Array`            |                                                                                                                |
| `DoubleArray`                                                    | `Float64Array`            |                                                                                                                |
| `LongArray`                                                      | `BigInt64Array`           | [`target = "es2020"`](js-project-setup.md#set-an-ecmascript-target) を設定するか、[`-Xes-long-as-bigint` コンパイラオプション](compiler-reference.md#xes-long-as-bigint) を設定します。          |
| `BooleanArray`                                                   | `Int8Array`               | プロパティ `$type$ == "BooleanArray"` を持ちます。                                                               |
| `List`, `MutableList`                                            | `KtList`, `KtMutableList` | `KtList.asJsReadonlyArrayView` または `KtMutableList.asJsArrayView` を介して `Array` を公開します。                        |
| `Map`, `MutableMap`                                              | `KtMap`, `KtMutableMap`   | `KtMap.asJsReadonlyMapView` または `KtMutableMap.asJsMapView` を介してES2015の `Map` を公開します。                         |
| `Set`, `MutableSet`                                              | `KtSet`, `KtMutableSet`   | `KtSet.asJsReadonlySetView` または `KtMutableSet.asJsSetView` を介してES2015の `Set` を公開します。                         |
| `Unit`                                                           | `undefined`                 | 戻り値の型として使用する場合はエクスポート可能ですが、パラメータの型として使用する場合はエクスポートできません。                                      |
| `Any`                                                            | `Object`                  |                                                                                                                |
| `Throwable`                                                      | `Error`                   |                                                                                                                |
| `enum class Type`                                                | `Type`                    | Enumエントリは静的クラスプロパティ（`Type.ENTRY`）として公開されます。                                            |
| Null許容の `Type?`                                               | `Type`, ` null`, または `undefined` |                                                                                                                |
| `@JsExport` でマークされたものを除く、その他すべてのKotlin型   | サポートされていません    | Kotlinの[符号なし整数型](unsigned-integer-types.md)を含みます。                                                              |

さらに、以下の点を知っておくことも重要です：

* Kotlinは `kotlin.Int`、`kotlin.Byte`、`kotlin.Short`、`kotlin.Char`、`kotlin.Long` のオーバーフローセマンティクスを保持します。
* Kotlinは実行時に（`kotlin.Long` を除いて）数値型を区別できないため、次のコードは動作します：
  
  ```kotlin
  fun f() {
      val x: Int = 23
      val y: Any = x
      println(y as Float)
  }
  ```

* KotlinはJavaScriptにおいてもオブジェクトの遅延初期化を維持します。