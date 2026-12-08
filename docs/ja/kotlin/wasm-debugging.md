[//]: # (title: Kotlin/Wasm コードのデバッグ)

<web-summary>IntelliJ IDEA またはブラウザで Kotlin/Wasm アプリをデバッグします。ブレークポイントの設定、Kotlin コードのステップ実行、変数の調査を行います。</web-summary>

このチュートリアルでは、IntelliJ IDEA およびブラウザを使用して、Kotlin/Wasm で構築された [Compose Multiplatform](https://www.jetbrains.com/lp/compose-multiplatform/) アプリケーションをデバッグする方法を説明します。

## 始める前に {id="before-you-start"}

1. [Kotlin Multiplatform 開発のための環境をセットアップします](https://kotlinlang.org/docs/multiplatform/quickstart.html#set-up-the-environment)。
2. 手順に従って [Kotlin/Wasm をターゲットとする Kotlin Multiplatform プロジェクトを作成します](wasm-get-started.md#create-a-project)。

> IntelliJ IDEA で Kotlin/Wasm コードをデバッグするには、JavaScript Debugger プラグインがインストールされている必要があります。[プラグインの詳細とインストール方法については、こちらを参照してください。](https://www.jetbrains.com/help/idea/debugging-javascript-in-chrome.html#ws_js_debugging_chrome_before_you_start)
>
{style="note"}

## IntelliJ IDEA でのデバッグ {id="debug-in-intellij-idea"}

作成した Kotlin Multiplatform プロジェクトには、Kotlin/Wasm を利用した Compose Multiplatform アプリケーションが含まれています。追加の設定を行うことなく、すぐに IntelliJ IDEA でこのアプリケーションをデバッグできます。

1. IntelliJ IDEA で、デバッグする Kotlin ファイルを開きます。このチュートリアルでは、Kotlin Multiplatform プロジェクトの以下のディレクトリにある `Greeting.kt` ファイルを使用します:

   `WasmDemo/composeApp/src/wasmJsMain/kotlin/wasm.project.demo.wasmdemo`

2. 行番号をクリックして、調査したいコードにブレークポイントを設定します。

   ![ブレークポイントの設定](wasm-breakpoints-intellij.png){width=650}

3. 実行構成のリストで **composeApp[wasmJs]** を選択します。
4. 画面上部のデバッグアイコンをクリックして、デバッグモードでコードを実行します。

   ![デバッグモードでの実行](wasm-debug-run-configurations.png){width=600}

   アプリケーションが起動すると、新しいブラウザウィンドウで開きます。

   ![ブラウザでの Compose アプリ](wasm-composeapp-browser.png){width=600}

   また、IntelliJ IDEA 内で **Debug** パネルが自動的に開きます。

   ![Compose アプリのデバッガー](wasm-debug-pane.png){width=600}

### アプリケーションの調査 {id="inspect-your-application"}

> [ブラウザでデバッグしている](#debug-in-your-browser)場合も、同様の手順でアプリケーションを調査できます。
>
{style="note"}

1. アプリケーションのブラウザウィンドウで、**Click me!** ボタンをクリックしてアプリケーションを操作します。このアクションによりコードの実行がトリガーされ、ブレークポイントに到達するとデバッガーが一時停止します。

2. デバッグペインで、デバッグ制御ボタンを使用してブレークポイントでの変数とコードの実行を調査します:
    * ![Step over](wasm-debug-step-over.png){width=30}{type="joined"} Step over: 現在の行を実行し、次の行で一時停止します。
    * ![Step into](wasm-debug-step-into.png){width=30}{type="joined"} Step into: 関数の内部に入って詳しく調査します。
    * ![Step out](wasm-debug-step-out.png){width=30}{type="joined"} Step out: 現在の関数を抜けるまでコードを実行します。

3. **Threads & Variables** ペインを確認します。これにより、関数呼び出しのシーケンスをトレースし、エラーの場所を特定できます。

   ![Threads & Variables の確認](wasm-debug-panes-intellij.png){width=700}

4. コードに変更を加え、アプリケーションを再実行して動作を確認します。
5. デバッグが完了したら、ブレークポイントがある行番号をクリックしてブレークポイントを解除します。

## ブラウザでのデバッグ {id="debug-in-your-browser"}

追加の設定なしで、ブラウザ内でこの Compose Multiplatform アプリケーションをデバッグすることもできます。

開発用 Gradle タスク（`*DevRun`）を実行すると、Kotlin はソースファイルをブラウザに自動的に提供するため、ブレークポイントの設定、変数の調査、Kotlin コードのステップ実行が可能になります。

Kotlin/Wasm プロジェクトのソースをブラウザに提供する設定は、現在 Kotlin Gradle プラグインに含まれています。以前この設定を `build.gradle.kts` ファイルに追加していた場合は、競合を避けるために削除してください。

> このチュートリアルでは Chrome ブラウザを使用していますが、他のブラウザでも同様の手順で実行できます。詳細については、[ブラウザのバージョン](wasm-faq.md#which-browsers-support-kotlin-wasm)を参照してください。
>
{style="tip"}

1. 手順に従って [Compose Multiplatform アプリケーションを実行します](wasm-get-started.md#run-the-application)。

2. アプリケーションのブラウザウィンドウで右クリックし、**検証**（Inspect）アクションを選択して開発者ツールにアクセスします。または、**F12** ショートカットを使用するか、**表示** | **開発 / 管理** | **デベロッパー ツール**（View | Developer | Developer Tools）を選択します。

3. **Sources** タブに切り替え、デバッグする Kotlin ファイルを選択します。このチュートリアルでは、`Greeting.kt` ファイルを使用します。

4. 行番号をクリックして、調査したいコードにブレークポイントを設定します。濃い色の番号が付いている行にのみブレークポイントを設定できます（この例では 4、7、8、9 行目）。

   ![ブレークポイントの設定](wasm-breakpoints-browser.png){width=700}

5. [IntelliJ IDEA でのデバッグ](#inspect-your-application)と同様にアプリケーションを調査します。

    ブラウザでデバッグする場合、関数呼び出しのシーケンスをトレースし、エラーを特定するためのペインは **Scope** と **Call Stack** です。

   ![コールスタックの確認](wasm-debug-scope.png){width=450}

### カスタムフォーマッターの使用 {id="use-custom-formatters"}

カスタムフォーマッターを使用すると、ブラウザで Kotlin/Wasm コードをデバッグする際に、変数の値をよりわかりやすく直感的な形式で表示および確認できます。

カスタムフォーマッターは Kotlin/Wasm の開発用ビルドではデフォルトで有効になっていますが、ブラウザの開発者ツール側でもカスタムフォーマッターが有効になっていることを確認する必要があります:

* Chrome DevTools では、**Settings | Preferences | Console** にある **Custom formatters** チェックボックスをオンにします:

  ![Chrome でカスタムフォーマッターを有効にする](wasm-custom-formatters-chrome.png){width=400}

* Firefox DevTools では、**Settings | Advanced settings** にある **Enable custom formatters** チェックボックスをオンにします:

  ![Firefox でカスタムフォーマッターを有効にする](wasm-custom-formatters-firefox.png){width=400}

この機能は [Custom Formatters API](https://firefox-source-docs.mozilla.org/devtools-user/custom_formatters/index.html) を使用しており、Firefox および Chromium ベースのブラウザでサポートされています。

カスタムフォーマッターはデフォルトでは Kotlin/Wasm の開発用ビルドでのみ動作するため、本番用ビルドでも使用したい場合は Gradle 設定を調整する必要があります。`wasmJs {}` ブロックに以下のコンパイラオプションを追加してください:

```kotlin
// build.gradle.kts
kotlin {
    wasmJs {
        // ...

        compilerOptions {
            freeCompilerArgs.add("-Xwasm-debugger-custom-formatters")
        }
    }
}
```

## フィードバックの送信 {id="leave-feedback"}

デバッグ体験に関するフィードバックをお待ちしています！

* ![Slack](slack.svg){width=25}{type="joined"} Slack: [Slack の招待を受け取り](https://surveys.jetbrains.com/s3/kotlin-slack-sign-up)、[#webassembly](https://kotlinlang.slack.com/archives/CDFP59223) チャンネルで開発者に直接フィードバックを提供してください。
* [YouTrack](https://youtrack.jetbrains.com/issue/KT-56492) でフィードバックを報告してください。

## 次のステップ {id="what-s-next"}

* この [YouTube 動画](https://www.youtube.com/watch?v=t3FUWfJWrjU&t=2703s) で Kotlin/Wasm デバッグの実際の動作を確認してください。
* その他の Kotlin/Wasm サンプルもお試しください:
  * [KotlinConf アプリケーション](https://github.com/JetBrains/kotlinconf-app)
  * [Compose 画像ビューアー](https://github.com/JetBrains/compose-multiplatform/tree/master/examples/imageviewer)
  * [Node.js サンプル](https://github.com/Kotlin/kotlin-wasm-nodejs-template)
  * [WASI サンプル](https://github.com/Kotlin/kotlin-wasm-wasi-template)
  * [Compose サンプル](https://github.com/Kotlin/kotlin-wasm-compose-template)