[//]: # (title: npmの依存関係を使用する)

Kotlin/JSプロジェクトでは、すべての依存関係をGradleプラグインを通じて管理できます。これには、`kotlinx.coroutines`、`kotlinx.serialization`、`ktor-client`などのKotlinマルチプラットフォームライブラリが含まれます。

[npm](https://www.npmjs.com/)のJavaScriptパッケージに依存するために、Gradle DSLはnpmからインポートしたいパッケージを指定できる`npm()`関数を提供しています。ここでは、[`is-sorted`](https://www.npmjs.com/package/is-sorted)というnpmパッケージのインポートを考えてみましょう。

Gradleビルドファイル内で、対応するソースセットの`dependencies {}`ブロックにnpm依存関係を宣言します。

<tabs group="npm-dsl">
<tab title="Kotlin 2.5.0以降" group-key="new-dsl">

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

新しいDSLはKotlin 2.5.0以降で利用可能です。詳細については、[npmの依存関係](js-project-setup.md#npm-dependencies)を参照してください。

</tab>
<tab title="Kotlin 2.4.21以前" group-key="old-npm">

```kotlin
kotlin {
    sourceSets {
        jsMain {
            dependencies {
                // ...
                implementation(npm("is-sorted", "^1.0.5"))
            }
        }
    }
}
```

</tab>
</tabs>

JavaScriptモジュールは通常動的型付けであり、Kotlinは静的型付け言語であるため、ある種のアダプターを提供する必要があります。Kotlinでは、このようなアダプターを*外部宣言（external declaration）*と呼びます。1つの関数しか提供しない`is-sorted`パッケージの場合、この宣言の記述量はごくわずかです。ソースフォルダー内に`is-sorted.kt`という名前の新しいファイルを作成し、以下の内容を記述します。

```kotlin
@JsModule("is-sorted")
@JsNonModule
external fun <T> sorted(a: Array<T>): Boolean
```

ターゲットとしてCommonJSを使用している場合は、それに応じて`@JsModule`および`@JsNonModule`アノテーションを調整する必要がある点に注意してください。

これで、このJavaScript関数を通常のKotlin関数と同じように使用できるようになります。（パラメーターと戻り値の型を単に`dynamic`として定義するのではなく）ヘッダーファイルで型情報を提供したため、適切なコンパイラサポートと型チェックも利用できます。

```kotlin
console.log("Hello, Kotlin/JS!")
console.log(sorted(arrayOf(1,2,3)))
console.log(sorted(arrayOf(3,1,2)))
```

ブラウザーまたはNode.jsでこれら3行を実行すると、`sorted`の呼び出しが`is-sorted`パッケージによってエクスポートされた関数に正しくマッピングされたことが出力から確認できます。

```kotlin
Hello, Kotlin/JS!
true
false
```

JavaScriptエコシステムにはパッケージ内の関数を公開する方法が複数あるため（例えば、名前付きエクスポートやデフォルトエクスポートなど）、他のnpmパッケージでは外部宣言の構造を少し変更する必要がある場合があります。

宣言の記述方法の詳細については、[KotlinからJavaScriptを呼び出す](js-interop.md)を参照してください。