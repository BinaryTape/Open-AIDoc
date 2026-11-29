[//]: # (title: サポートされているバージョンと設定)

<primary-label ref="beta"/> 

このページでは、[WebAssembly proposals（プロポーザル）](https://webassembly.org/roadmap/)、サポートされているブラウザ、およびKotlin/Wasmで効率的に開発するための推奨設定について詳しく説明します。

## ブラウザのバージョン {id="browser-versions"}

Kotlin/Wasmは、WebAssembly内での改善や新機能を導入するために、[ガベージコレクション (WasmGC)](#garbage-collection-proposal) や[例外処理](#exception-handling-proposal)などの最新のWebAssemblyプロポーザルに依存しています。

これらの機能が正しく動作することを確認するために、最新のプロポーザルをサポートする環境を用意してください。
お使いのブラウザバージョンがデフォルトで新しいWasmGCをサポートしているか、環境に変更を加える必要があるかを確認してください。

### Chrome {id="chrome"}

* **バージョン119以降の場合:**

  デフォルトで動作します。

* **それより古いバージョンの場合:**

  > 古いブラウザでアプリケーションを実行するには、1.9.20より古いKotlinバージョンが必要です。
  >
  {style="note"}

  1. ブラウザで `chrome://flags/#enable-webassembly-garbage-collection` にアクセスします。
  2. **WebAssembly Garbage Collection** を有効化（Enable）します。
  3. ブラウザを再起動します。

### Chromiumベース {id="chromium-based"}

Edge、Brave、Opera、Samsung InternetなどのChromiumベースのブラウザを含みます。

* **バージョン119以降の場合:**

  デフォルトで動作します。

* **それより古いバージョンの場合:**

   > 古いブラウザでアプリケーションを実行するには、1.9.20より古いKotlinバージョンが必要です。
   >
   {style="note"}

  アプリケーションを `--js-flags=--experimental-wasm-gc` コマンドライン引数を指定して実行します。

### Firefox {id="firefox"}

* **バージョン120以降の場合:**

  デフォルトで動作します。

* **バージョン119の場合:**

  1. ブラウザで `about:config` にアクセスします。
  2. `javascript.options.wasm_gc` オプションを有効にします。
  3. ページを更新します。

### Safari/WebKit {id="safari-webkit"}

* **バージョン18.2以降の場合:**

  デフォルトで動作します。

* **それより古いバージョンの場合:**

   サポートされていません。

> Safari 18.2は、iOS 18.2、iPadOS 18.2、visionOS 2.2、macOS 15.2、macOS Sonoma、およびmacOS Venturaで利用可能です。
> iOSおよびiPadOSでは、Safari 18.2はOSにバンドルされています。利用するには、デバイスをバージョン18.2以降にアップデートしてください。
>
> 詳細については、[Safariリリースノート](https://developer.apple.com/documentation/safari-release-notes/safari-18_2-release-notes#Overview)を参照してください。
>
{style="note"}

## Wasmプロポーザルのサポート {id="wasm-proposals-support"}

Kotlin/Wasmの改善は[WebAssembly proposals](https://webassembly.org/roadmap/)に基づいています。ここでは、WebAssemblyのガベージコレクションおよび（レガシーな）例外処理プロポーザルに対するサポートの詳細について説明します。

### ガベージコレクションプロポーザル {id="garbage-collection-proposal"}

Kotlin 1.9.20以降、Kotlinツールチェーンは[Wasmガベージコレクション](https://github.com/WebAssembly/gc)（WasmGC）プロポーザルの最新バージョンを使用しています。

このため、Wasmプロジェクトを最新バージョンのKotlinに更新することを強く推奨します。また、Wasm環境を備えた最新バージョンのブラウザを使用することも推奨します。

### 例外処理プロポーザル {id="exception-handling-proposal"}

Kotlinツールチェーンは、例外処理プロポーザルの[レガシー（legacy）](https://github.com/WebAssembly/exception-handling/blob/master/proposals/exception-handling/legacy/Exceptions.md)および[新（new）](https://github.com/WebAssembly/exception-handling/blob/main/proposals/exception-handling/Exceptions.md)バージョンの両方をサポートしています。これにより、Kotlinが生成したWasmバイナリをより幅広い環境で実行できます。

[`wasmJs` ターゲット](wasm-overview.md#kotlin-wasm-and-compose-multiplatform)は、デフォルトでレガシー例外処理プロポーザルを使用します。
`wasmJs` ターゲットで新しい例外処理プロポーザルを有効にするには、`-Xwasm-use-new-exception-proposal` コンパイラオプションを使用します。

対照的に、[`wasmWasi` ターゲット](wasm-overview.md#kotlin-wasm-and-wasi)はデフォルトで新しいプロポーザルを使用し、最新のWebAssemblyランタイムとのより良い互換性を確保します。
レガシープロポーザルに切り替えるには、`-Xwasm-use-new-exception-proposal=false` コンパイラオプションを使用します。

`wasmWasi` ターゲットでは、新しい例外処理プロポーザルを導入しても安全です。
この環境を対象とするアプリケーションは、通常、多様性の低いランタイム環境（多くの場合、特定の単一VM上）で実行され、通常はユーザーによって制御されているため、互換性の問題が発生するリスクが低減されます。

> プロジェクトのセットアップ、依存関係の使用、その他のタスクについての詳細は、[Kotlin/Wasmのサンプル](https://github.com/Kotlin/kotlin-wasm-examples#readme)を参照してください。
>
{style="tip"}

## デフォルトインポートの使用 {id="use-default-import"}

[Kotlin/WasmコードのJavaScriptへのインポート](wasm-js-interop.md)は、デフォルトエクスポート（default export）から名前付きエクスポート（named export）へと移行しました。

引き続きデフォルトインポート（default import）を使用したい場合は、新しいJavaScriptラッパーモジュールを生成してください。以下のスニペットを含む `.mjs` ファイルを作成します。

```Javascript
// メインの .mjs ファイルへのパスを指定します
import * as moduleExports from "./wasm-test.mjs";

export { moduleExports as default };
```

新しい `.mjs` ファイルをresourcesフォルダに配置すると、ビルドプロセス中に自動的にメインの `.mjs` ファイルの隣に配置されます。

また、`.mjs` ファイルをカスタムの場所に配置することもできます。この場合は、手動でメインの `.mjs` ファイルの隣に移動するか、インポート文内のパスを配置場所に合わせて調整する必要があります。

## Kotlin/Wasmのインクリメンタルコンパイル {id="kotlin-wasm-incremental-compilation"}

Kotlin/Wasmターゲットはインクリメンタルコンパイル（増分コンパイル）をサポートしており、コンパイラが直近の変更の影響を受けたファイルのみを再コンパイルできます。これにより、コンパイル時間を短縮できます。

Wasmターゲットのインクリメンタルコンパイルはデフォルトで有効になっています。
無効にするには、プロジェクトの `local.properties` または `gradle.properties` ファイルに次の行を追加します。

```text
kotlin.incremental.wasm=false
```

## 完全修飾クラス名に関する診断 {id="diagnostics-in-fully-qualified-class-names"}

Kotlin/Wasmでは、アプリケーションサイズの増大を防ぐため、コンパイラはデフォルトでクラスの完全修飾名（FQN: Fully Qualified Name）を生成されたバイナリに保持しません。

このため、完全修飾名機能を明示的に有効にしない限り、Kotlin/Wasmプロジェクトで `KClass::qualifiedName` プロパティを呼び出すと、コンパイラはエラーを報告します。

この診断はデフォルトで有効になっており、エラーが自動的に報告されます。この診断を無効にしてKotlin/Wasmで `qualifiedName` を許可するには、`build.gradle.kts` ファイルに次のオプションを追加して、コンパイラにすべてのクラスの完全修飾名を保持するよう指示します。

```kotlin
// build.gradle.kts
kotlin {
   wasmJs {
       ...
       compilerOptions {
           freeCompilerArgs.add("-Xwasm-kclass-fqn")
       }
   }
}
```

このオプションを有効にするとアプリケーションサイズが増加することに注意してください。

### 完全修飾名 {id="fully-qualified-names"}

Kotlin/Wasmターゲットでは、追加の設定なしで完全修飾名（FQN）を実行時に利用できます。
これは、`KClass.qualifiedName` プロパティがデフォルトで有効であることを意味します。

FQNを使用することで、JVMからWasmターゲットへのコードの移植性が向上し、完全修飾名を表示することでランタイムエラーの有用な情報が増えます。

## 配列の範囲外アクセスとトラップ {id="array-out-of-bounds-access-and-traps"}

Kotlin/Wasmでは、配列の境界外のインデックスで配列にアクセスすると、通常のKotlin例外ではなくWebAssemblyトラップ（trap）が発生します。このトラップは現在の実行スタックを直ちに停止します。

JavaScript環境で実行している場合、これらのトラップは `WebAssembly.RuntimeError` として現れ、JavaScript側でキャッチできます。

実行可能ファイルをリンクする際にコマンドラインで次のコンパイラオプションを使用することで、Kotlin/Wasm環境でこのようなトラップを回避できます。

```
-Xwasm-enable-array-range-checks
```

または、Gradleビルドファイルの `compilerOptions {}` ブロックに追加します。

```kotlin
// build.gradle.kts
kotlin {
    compilerOptions {
        freeCompilerArgs.add("-Xwasm-enable-array-range-checks")
    }
}
```

このコンパイラオプションを有効にすると、トラップの代わりに `IndexOutOfBoundsException` がスローされます。

詳細の確認やフィードバックの共有については、こちらの[YouTrack issue](https://youtrack.jetbrains.com/issue/KT-73452/K-Wasm-turning-on-range-checks-by-default)を参照してください。

## 実験的アノテーション {id="experimental-annotations"}

Kotlin/Wasmは、一般的なWebAssemblyとの相互運用性のためのいくつかの実験的アノテーションを提供しています。

[`@WasmImport`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.wasm/-wasm-import/) および [`@WasmExport`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.wasm/-wasm-export/) により、それぞれKotlin/Wasmモジュールの外部で定義された関数を呼び出したり、Kotlin関数をホストや他のWasmモジュールに公開したりできます。

これらの仕組みは現在も発展中であるため、すべてのアノテーションは実験的（experimental）としてマークされています。使用するには明示的に[オプトイン](opt-in-requirements.md)する必要があり、将来のKotlinバージョンで設計や動作が変更される可能性があります。

## デバッグ中のリロード {id="reloads-during-debugging"}

[モダンブラウザ](#browser-versions)でのアプリケーションの[デバッグ](wasm-debugging.md)は、設定なしでそのまま動作します。
開発用のGradleタスク（`*DevRun`）を実行すると、Kotlinはブラウザに対してソースファイルを自動的に提供します。

ただし、デフォルトでソースを提供すると、[Kotlinのコンパイルとバンドルが完了する前にブラウザでアプリケーションのリロードが繰り返される](https://youtrack.jetbrains.com/issue/KT-80582/Multiple-reloads-when-using-webpack-dev-server-after-2.2.20-Beta2#focus=Comments-27-12596427.0-0)原因となる場合があります。
回避策として、Kotlinソースファイルを無視し、提供される静的ファイルの監視を無効にするようwebpack設定を調整します。プロジェクトのルートにある `webpack.config.d` ディレクトリに、以下の内容の `.js` ファイルを追加してください。

```javascript
config.watchOptions = config.watchOptions || {
    ignored: ["**/*.kt", "**/node_modules"]
}

if (config.devServer) {
    config.devServer.static = config.devServer.static.map(file => {
        if (typeof file === "string") {
            return {
                directory: file,
                watch: false,
            }
        } else {
            return file
        }
    })
}
```