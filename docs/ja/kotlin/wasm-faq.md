[//]: # (title: Kotlin/Wasm FAQ)

<web-summary>Kotlin/Wasm におけるブラウザの互換性、WebAssembly 機能、コンパイラ設定、トラブルシューティングに関するよくある質問の回答を見つけることができます。</web-summary>

## ライブラリはどの Kotlin/Wasm ターゲットをサポートすべきですか？ {id="which-kotlin-wasm-targets-should-my-library-support"}

ライブラリの機能と依存関係が許す限り、`wasmJs` と `wasmWasi` の両方をサポートすることをお勧めします。
これにより、JavaScript 環境と WASI 互換のランタイムの両方でライブラリが利用可能になります。

Kotlin/Wasm のサポートを1つのターゲットずつ追加する場合は、次の順序で行ってください：

1. より成熟しており、幅広いツールのサポートがある `wasmJs` を追加します。
2. プラットフォームに依存しない機能を JavaScript 環境外でも利用できるようにするため、`wasmWasi` のサポートを追加します。

利用可能な API やランタイム環境が異なる場合があるため、サポートする各ターゲットでライブラリをテストしてください。

## どのブラウザが Kotlin/Wasm をサポートしていますか？ {id="which-browsers-support-kotlin-wasm"}

WebAssembly 上で Kotlin の言語機能をサポートするために、Kotlin/Wasm はガベージコレクション（WasmGC）や例外処理などの [WebAssembly 機能](#which-webassembly-features-does-kotlin-wasm-use)に依存しています。

以下のバージョンでは、ブラウザの追加設定なしでアプリケーションが動作します：

| ブラウザ        | サポートされる最小バージョン |
|----------------|---------------------------|
| Chrome         | 119                       |
| Chromium ベース | 119                       |
| Firefox        | 120                       |
| Safari         | 18.2                      |

> 最高のパフォーマンスと開発体験を得るには、利用可能な最新のブラウザバージョンを使用してください。
> 
{style="tip"}

## Kotlin/Wasm はどの WebAssembly 機能を使用していますか？ {id="which-webassembly-features-does-kotlin-wasm-use"}

Kotlin/Wasm は、以下を含む [WebAssembly 機能](https://webassembly.org/features/)に依存しています：

* [ガベージコレクション (WasmGC)](https://github.com/WebAssembly/gc): WebAssembly でマネージドオブジェクトをサポートします。
* 例外処理: ツールチェーンは[レガシー](https://github.com/WebAssembly/exception-handling/blob/main/proposals/exception-handling/legacy/Exceptions.md)バージョンと[新しい](https://github.com/WebAssembly/exception-handling/blob/main/proposals/exception-handling/Exceptions.md)バージョンの両方をサポートしています。

> 最新のサポートによる恩恵を受けるには、最新の Kotlin バージョンと互換性のあるブラウザまたはランタイムを使用してください。
>
{style="tip"}

## 例外処理のバージョンはどのように選択すればよいですか？ {id="how-do-i-choose-the-exception-handling-version"}

デフォルトの例外処理バージョンはターゲットによって異なります：

| ターゲット | デフォルトのバージョン     |
|------------|---------------------------|
| `wasmJs`   | レガシー例外処理          |
| `wasmWasi` | 新しい例外処理            |

`wasmJs` で新しい例外処理バージョンを有効にするには、`build.gradle.kts` ファイルに以下を追加します：

```kotlin
kotlin {
    wasmJs {
        compilerOptions {
            freeCompilerArgs.add("-Xwasm-use-new-exception-proposal")
        }
    }
}
```

`wasmWasi` では、新しいバージョンがデフォルトで有効になっています。ランタイムがレガシープロポーザルを必要とする場合は、次のように設定します：

```kotlin
kotlin {
    wasmWasi {
        compilerOptions {
            freeCompilerArgs.add("-Xwasm-use-new-exception-proposal=false")
        }
    }
}
```

## JavaScript のデフォルトインポート（default import）を使用するにはどうすればよいですか？ {id="how-can-i-use-a-default-javascript-import"}

Kotlin/Wasm は名前付きエクスポート（named export）を使用します。デフォルトインポートを使用するには、それらを単一のオブジェクトとして再エクスポートする JavaScript ラッパーモジュールを作成します：

1. 次の内容で `.mjs` ファイルを作成します：

   ```javascript
   import * as moduleExports from "./wasm-test.mjs";

   export { moduleExports as default };
   ```
2. `wasm-test.mjs` を生成されたモジュールのファイル名に置き換えます。

ラッパーをソースセットの resources ディレクトリに配置します。これにより、ビルド時に生成された `.mjs` ファイルの隣にコピーされます。
ラッパーを別の場所に配置する場合は、インポートパスを調整するか、生成されたモジュールの隣にラッパーをコピーしてください。

## Kotlin/Wasm はインクリメンタルコンパイルをサポートしていますか？ {id="does-kotlin-wasm-support-incremental-compilation"}

はい。Kotlin/Wasm ターゲットでは、インクリメンタルコンパイルがデフォルトで有効になっています。変更の影響を受けるファイルのみを再コンパイルすることで、コンパイル時間を短縮します。

無効にするには、プロジェクトの `gradle.properties` または `local.properties` ファイルに以下を追加します：

```properties
kotlin.incremental.wasm=false
```

## 実行時に完全修飾クラス名（FQCN）にアクセスできますか？ {id="can-i-access-fully-qualified-class-names-at-runtime"}

はい。Kotlin 2.3.0 以降、Kotlin/Wasm ターゲットでは `KClass.qualifiedName` がデフォルトで有効になっています。

完全修飾名にはパッケージ名が含まれます。これにより、ランタイムエラーの情報がより分かりやすくなり、この情報に依存するコードの再利用が容易になります。

それより前の Kotlin バージョンの場合は、`build.gradle.kts` ファイルで明示的にサポートを有効にします：

```kotlin
kotlin {
    wasmJs {
        compilerOptions {
            freeCompilerArgs.add("-Xwasm-kclass-fqn")
        }
    }
}
```

以前の Kotlin バージョンでこのオプションを有効にすると、アプリケーションのサイズが増加します。

## Kotlin/Wasm は配列の範囲外アクセスをどのように処理しますか？ {id="how-does-kotlin-wasm-handle-out-of-bounds-array-access"}

Kotlin/Wasm では、配列の境界チェックがデフォルトで有効になっています。範囲外のインデックスで配列にアクセスしようとすると、コンパイラは `IndexOutOfBoundsException` をスローします。

ただし、明示的な境界チェックはパフォーマンスのオーバーヘッドを伴う場合があります。これらを無効にするには、`build.gradle.kts` ファイルに `-Xwasm-enable-array-range-checks=false` オプションを追加します。

これにより、範囲外アクセス時に WebAssembly のトラップがトリガーされるようになります。トラップは現在の実行スタックを停止します。JavaScript 環境では、これらのトラップは `WebAssembly.RuntimeError` として現れ、JavaScript 側でキャッチできます。

## Wasm モジュール間で関数を直接インポートおよびエクスポートするにはどうすればよいですか？ {id="how-can-i-import-and-export-functions-directly-between-wasm-modules"}

実験的な WebAssembly 相互運用アノテーションを使用します：

* [`@WasmImport`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.wasm/-wasm-import/): ホスト環境または別の Wasm モジュールから関数をインポートします。
* [`@WasmExport`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.wasm/-wasm-export/): Kotlin の関数をホスト環境または他の Wasm モジュールにエクスポートします。

これらのアノテーションは、JavaScript 型アダプターを介さずに、Wasm モジュールの境界で直接動作します。

これらの設計と動作は将来の Kotlin バージョンで変更される可能性があります。使用するには明示的に[オプトイン](opt-in-requirements.md)する必要があります。

## デバッグ中にアプリケーションが繰り返しリロードされるのはなぜですか？ {id="why-does-my-application-reload-repeatedly-during-debugging"}

開発用の Gradle タスク（`*DevRun`）を実行すると、Kotlin はデバッグのためにブラウザへソースファイルを自動的に提供（serve）します。
これらのファイルを監視（watch）していると、コンパイルとバンドルが完了する前にブラウザがリロードされてしまうことがあります。

これを回避するには、Kotlin ソースファイルを無視し、提供される静的ファイルの監視を停止するように webpack を設定します。プロジェクトのルートにある `webpack.config.d` ディレクトリに `.js` ファイルを作成します：

```javascript
config.watchOptions = config.watchOptions || {
    ignored: ["**/*.kt", "**/node_modules"]
};

if (config.devServer) {
    config.devServer.static = config.devServer.static.map(file => {
        if (typeof file === "string") {
            return {
                directory: file,
                watch: false,
            };
        } else {
            return file;
        }
    });
}
```

デバッグの詳細については、[Kotlin/Wasm コードのデバッグ](wasm-debugging.md)を参照してください。

## Kotlin/Wasm の設定例はどこにありますか？ {id="where-can-i-find-kotlin-wasm-configuration-examples"}

サンプルプロジェクト、依存関係の設定、およびインテグレーションについては、[Kotlin/Wasm のサンプル集](https://github.com/Kotlin/kotlin-wasm-examples)を参照してください。