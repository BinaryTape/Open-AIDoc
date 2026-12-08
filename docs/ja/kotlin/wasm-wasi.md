[//]: # (title: Kotlin/Wasm と WASI 入門)

<web-summary>WebAssembly System Interface (WASI) を使用する Kotlin/Wasm アプリケーションのビルド、実行、テストを行います。Node.js、Wasmtime、Deno、WasmEdge の例を含みます。</web-summary>

このチュートリアルでは、さまざまな WebAssembly 仮想マシンで [WebAssembly System Interface (WASI)](https://wasi.dev/) を使用したシンプルな [Kotlin/Wasm](wasm-overview.md) アプリケーションを実行する方法を説明します。

[Node.js](https://nodejs.org/en)、[Wasmtime](https://docs.wasmtime.dev)、[Deno](https://deno.com/)、[WasmEdge](https://wasmedge.org/) の各仮想マシン上で動作するアプリケーションの例が用意されています。結果として出力されるのは、標準の WASI API を使用したシンプルなアプリケーションです。

現在、Kotlin/Wasm は Preview 1 としても知られる WASI 0.1 をサポートしています。WASI 0.2 のサポートは今後のリリースで予定されています。
[WASI 0.2 サポートの最新情報については、この YouTrack イシューをご確認ください](https://youtrack.jetbrains.com/issue/KT-64568)。 

[`wasmWasi`](wasm-overview.md#kotlin-wasm-and-wasi) ターゲットは[デフォルトで新しい例外処理プロポーザルを使用し](wasm-faq.md#how-do-i-choose-the-exception-handling-version)、最新の WebAssembly ランタイムとのより優れた互換性を確保します。

## 始める前に {id="before-you-start"}

1. 最新バージョンの [IntelliJ IDEA](https://www.jetbrains.com/idea/) をダウンロードしてインストールします。

2. IntelliJ IDEA で **File | New | Project from Version Control** を選択して、[Kotlin/Wasm WASI テンプレートリポジトリ](https://github.com/Kotlin/kotlin-wasm-wasi-template) をクローンします。

   コマンドラインからクローンすることもできます:
   
   ```bash
   git clone git@github.com:Kotlin/kotlin-wasm-wasi-template.git
   ```

## アプリケーションの実行 {id="run-the-application"}

1. **View** | **Tool Windows** | **Gradle** を選択して **Gradle** ツールウィンドウを開きます。 
   
   プロジェクトが読み込まれると、**Gradle** ツールウィンドウ内の **kotlin-wasm-wasi-example** の下に Gradle タスクが表示されます。

   > タスクを正常に読み込むには、Gradle JVM として Java 17 以上が必要です。
   >
   {style="note"}

2. **kotlin-wasm-wasi-example** | **Tasks** | **kotlin node** から、以下のいずれかの Gradle タスクを選択して実行します:

   * **wasmWasiNodeDevelopmentRun**: Node.js でアプリケーションを実行します。
   * **wasmWasiWasmtimeDevelopmentRun**: Wasmtime でアプリケーションを実行します。
   * **wasmWasiDenoDevelopmentRun**: Deno でアプリケーションを実行します。
   * **wasmWasiWasmEdgeDevelopmentRun**: WasmEdge でアプリケーションを実行します。

     > Windows プラットフォームで Deno を使用する場合は、`deno.exe` がインストールされていることを確認してください。詳細については、
     > [Deno のインストールドキュメント](https://docs.deno.com/runtime/manual/getting_started/installation) を参照してください。
     >
     {style="tip"}

   ![Kotlin/Wasm and WASI tasks](wasm-wasi-gradle-task.png){width=600}
   
または、` kotlin-wasm-wasi-template` ルートディレクトリからターミナルで以下のいずれかのコマンドを実行します:

* Node.js でアプリケーションを実行する場合:

  ```bash
  ./gradlew wasmWasiNodeDevelopmentRun
  ```

* Wasmtime でアプリケーションを実行する場合:

  ```bash
  ./gradlew wasmWasiWasmtimeDevelopmentRun
  ```

* Deno でアプリケーションを実行する場合:

  ```bash
  ./gradlew wasmWasiDenoDevelopmentRun
  ```

* WasmEdge でアプリケーションを実行する場合:

  ```bash
  ./gradlew wasmWasiWasmEdgeDevelopmentRun
  ```

アプリケーションのビルドが成功すると、ターミナルにメッセージが表示されます:

![Kotlin/Wasm and WASI app](wasm-wasi-app-terminal.png){width=600}

## アプリケーションのテスト {id="test-the-application"}

Kotlin/Wasm アプリケーションがさまざまな仮想マシンで正しく動作するかテストすることもできます。

Gradle ツールウィンドウで、**kotlin-wasm-wasi-example** | **Tasks** | **verification** から以下のいずれかの Gradle タスクを実行します:

* **wasmWasiNodeTest**: Node.js でアプリケーションをテストします。
* **wasmWasiWasmtimeTest**: Wasmtime でアプリケーションをテストします。
* **wasmWasiDenoTest**: Deno でアプリケーションをテストします。
* **wasmWasiWasmEdgeTest**: WasmEdge でアプリケーションをテストします。

![Kotlin/Wasm and WASI test tasks](wasm-wasi-testing-task.png){width=600}

または、`kotlin-wasm-wasi-template` ルートディレクトリからターミナルで以下のいずれかのコマンドを実行します:
    
* Node.js でアプリケーションをテストする場合:

  ```bash
  ./gradlew wasmWasiNodeTest
  ```

* Wasmtime でアプリケーションをテストする場合:

  ```bash
  ./gradlew wasmWasiWasmtimeTest
  ```
   
* Deno でアプリケーションをテストする場合:
   
  ```bash
  ./gradlew wasmWasiDenoTest
  ```

* WasmEdge でアプリケーションをテストする場合:

  ```bash
  ./gradlew wasmWasiWasmEdgeTest
  ```

## 次のステップ {id="what-s-next"}

Kotlin Slack の Kotlin/Wasm コミュニティに参加してください:

<a href="https://slack-chats.kotlinlang.org/c/webassembly" as="button" mode="rock" icon="arrow-right" icon-position="right">Kotlin/Wasm コミュニティに参加する</a>

その他の Kotlin/Wasm の例も試してみてください:

* [Compose 画像ビューアー](https://github.com/JetBrains/compose-multiplatform/tree/master/examples/imageviewer)
* [Node.js の例](https://github.com/Kotlin/kotlin-wasm-nodejs-template)
* [Compose の例](https://github.com/Kotlin/kotlin-wasm-compose-template)