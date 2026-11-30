[//]: # (title: Kotlin/Wasm と WASI を使ってみる)

<primary-label ref="beta"/> 

このチュートリアルでは、さまざまな WebAssembly 仮想マシンで [WebAssembly System Interface (WASI)](https://wasi.dev/) を使用してシンプルな [Kotlin/Wasm](wasm-overview.md) アプリケーションを実行する方法を説明します。

[Node.js](https://nodejs.org/en)、[Wasmtime](https://docs.wasmtime.dev)、[Deno](https://deno.com/)、および [WasmEdge](https://wasmedge.org/) 仮想マシンで実行されるアプリケーションの例が用意されています。実行結果は、標準の WASI API を使用したシンプルなアプリケーションです。

現在、Kotlin/Wasm は Preview 1 としても知られる WASI 0.1 をサポートしています。WASI 0.2 のサポートは将来のリリースで予定されています。
[WASI 0.2 サポートの最新情報については、この YouTrack 課題をご確認ください](https://youtrack.jetbrains.com/issue/KT-64568)。 

[`wasmWasi`](wasm-overview.md#kotlin-wasm-and-wasi) ターゲットは[デフォルトで新しい例外処理プロポーザル（提案）を使用しており](wasm-configuration.md#exception-handling-proposal)、最新の WebAssembly ランタイムとの優れた互換性を確保しています。

> Kotlin/Wasm ツールチェーンは、Node.js タスク（`wasmWasiNode*`）および Wasmtime タスク（`wasmWasiWasmtime*`）を標準で提供しています。
> Deno や WasmEdge を利用するものなど、プロジェクト内のその他のタスクバリアントは、カスタムタスクとして含まれています。
>
{style="tip"}

## 始める前に {id="before-you-start"}

1. [IntelliJ IDEA](https://www.jetbrains.com/idea/) の最新バージョンをダウンロードしてインストールします。

2. IntelliJ IDEA で **File | New | Project from Version Control** を選択し、[Kotlin/Wasm WASI テンプレートリポジトリ](https://github.com/Kotlin/kotlin-wasm-wasi-template) をクローンします。

   コマンドラインからクローンすることもできます：
   
   ```bash
   git clone git@github.com:Kotlin/kotlin-wasm-wasi-template.git
   ```

## アプリケーションの実行 {id="run-the-application"}

1. **View** | **Tool Windows** | **Gradle** を選択して **Gradle** ツールウィンドウを開きます。 
   
   プロジェクトが読み込まれると、**Gradle** ツールウィンドウ内の **kotlin-wasm-wasi-example** の下に Gradle タスクが表示されます。

   > タスクが正常に読み込まれるには、Gradle JVM として少なくとも Java 11 が必要です。
   >
   {style="note"}

2. **kotlin-wasm-wasi-example** | **Tasks** | **kotlin node** から、以下の Gradle タスクのいずれかを選択して実行します：

   * Node.js でアプリケーションを実行する場合は **wasmWasiNodeDevelopmentRun**。
   * Wasmtime でアプリケーションを実行する場合は **wasmWasiWasmtimeDevelopmentRun**。
   * Deno でアプリケーションを実行する場合は **wasmWasiDenoDevelopmentRun**。
   * WasmEdge でアプリケーションを実行する場合は **wasmWasiWasmEdgeDevelopmentRun**。

     > Windows プラットフォームで Deno を使用する場合は、`deno.exe` がインストールされていることを確認してください。詳細については、[Deno のインストールドキュメント](https://docs.deno.com/runtime/manual/getting_started/installation) を参照してください。
     >
     {style="tip"}

   ![Kotlin/Wasm and WASI tasks](wasm-wasi-gradle-task.png){width=600}
   
または、ターミナルで ` kotlin-wasm-wasi-template` ルートディレクトリから以下のいずれかのコマンドを実行します：

* Node.js でアプリケーションを実行する場合：

  ```bash
  ./gradlew wasmWasiNodeDevelopmentRun
  ```

* Wasmtime でアプリケーションを実行する場合：

  ```bash
  ./gradlew wasmWasiWasmtimeDevelopmentRun
  ```

* Deno でアプリケーションを実行する場合：

  ```bash
  ./gradlew wasmWasiDenoDevelopmentRun
  ```

* WasmEdge でアプリケーションを実行する場合：

  ```bash
  ./gradlew wasmWasiWasmEdgeDevelopmentRun
  ```

アプリケーションが正常にビルドされると、ターミナルにメッセージが表示されます：

![Kotlin/Wasm and WASI app](wasm-wasi-app-terminal.png){width=600}

## アプリケーションのテスト {id="test-the-application"}

Kotlin/Wasm アプリケーションがさまざまな仮想マシンで正しく動作するかテストすることもできます。

Gradle ツールウィンドウで、**kotlin-wasm-wasi-example** | **Tasks** | **verification** から以下のいずれかの Gradle タスクを実行します：

* Node.js でアプリケーションをテストする場合は **wasmWasiNodeTest**。
* Wasmtime でアプリケーションをテストする場合は **wasmWasiWasmtimeTest**。
* Deno でアプリケーションをテストする場合は **wasmWasiDenoTest**。
* WasmEdge でアプリケーションをテストする場合は **wasmWasiWasmEdgeTest**。

![Kotlin/Wasm and WASI test tasks](wasm-wasi-testing-task.png){width=600}

または、ターミナルで `kotlin-wasm-wasi-template` ルートディレクトリから以下のいずれかのコマンドを実行します：
    
* Node.js でアプリケーションをテストする場合：

  ```bash
  ./gradlew wasmWasiNodeTest
  ```

* Wasmtime でアプリケーションをテストする場合：

  ```bash
  ./gradlew wasmWasiWasmtimeTest
  ```
   
* Deno でアプリケーションをテストする場合：
   
  ```bash
  ./gradlew wasmWasiDenoTest
  ```

* WasmEdge でアプリケーションをテストする場合：

  ```bash
  ./gradlew wasmWasiWasmEdgeTest
  ```

## 次のステップ {id="what-s-next"}

Kotlin Slack の Kotlin/Wasm コミュニティに参加しましょう：

<a href="https://slack-chats.kotlinlang.org/c/webassembly" as="button" mode="rock" icon="arrow-right" icon-position="right">Join the Kotlin/Wasm community</a>

その他の Kotlin/Wasm サンプルもお試しください：

* [Compose image viewer](https://github.com/JetBrains/compose-multiplatform/tree/master/examples/imageviewer)
* [Node.js のサンプル](https://github.com/Kotlin/kotlin-wasm-nodejs-template)
* [Compose のサンプル](https://github.com/Kotlin/kotlin-wasm-compose-template)