[//]: # (title: npm の依存関係を使用する)

Kotlin/JS プロジェクトでは、すべての依存関係を Gradle プラグイン経由で管理できます。これには、`kotlinx.coroutines`、`kotlinx.serialization`、`ktor-client` などの Kotlin/Multiplatform ライブラリも含まれます。

[npm](https://www.npmjs.com/) の JavaScript パッケージに依存させる場合、Gradle DSL は npm からインポートしたいパッケージを指定できる `npm()` 関数を提供しています。ここでは、[`is-sorted`](https://www.npmjs.com/package/is-sorted) という名前の npm パッケージをインポートする例を考えてみましょう。

Gradle ビルドファイルで、対応するソースセットの `dependencies {}` ブロック内に npm の依存関係を宣言します。

```kotlin
kotlin {
    sourceSets {
        jsMain.dependencies {
            // ...
            npm("is-sorted", "^1.0.5")
        }
    }
}
```

JavaScript モジュールは通常動的型付けであるのに対し、Kotlin は静的型付け言語であるため、一種のアダプターを提供する必要があります。Kotlin では、このようなアダプターを*外部宣言 (external declaration)* と呼びます。1 つの関数のみを提供する `is-sorted` パッケージの場合、この宣言の記述量はわずかです。ソースフォルダー内に `is-sorted.kt` という名前の新しいファイルを作成し、以下の内容を記述します。

```kotlin
@JsModule("is-sorted")
@JsNonModule
external fun <T> sorted(a: Array<T>): Boolean
```

CommonJS をターゲットとして使用している場合は、それに応じて `@JsModule` および `@JsNonModule` アノテーションを調整する必要がある点にご注意ください。

これで、この JavaScript 関数を通常の Kotlin 関数とまったく同じように使用できるようになります。（パラメータや戻り値の型を単に `dynamic` として定義するのではなく）ヘッダーファイルで型情報を提供したため、適切なコンパイラサポートと型チェックも利用できます。

```kotlin
console.log("Hello, Kotlin/JS!")
console.log(sorted(arrayOf(1,2,3)))
console.log(sorted(arrayOf(3,1,2)))
```

ブラウザまたは Node.js のいずれかでこれら 3 行を実行すると、出力結果から `sorted` の呼び出しが `is-sorted` パッケージによってエクスポートされた関数へ適切にマッピングされたことがわかります。

```kotlin
Hello, Kotlin/JS!
true
false
```

JavaScript エコシステムには、パッケージ内の関数を公開する方法が複数存在するため（名前付きエクスポートやデフォルトエクスポートなど）、他の npm パッケージでは外部宣言の構造を少し変更する必要がある場合があります。

宣言の作成方法について詳しくは、[Kotlin から JavaScript を呼び出す](js-interop.md) を参照してください。