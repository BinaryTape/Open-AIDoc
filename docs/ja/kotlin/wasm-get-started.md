[//]: # (title: Kotlin/Wasm と Compose Multiplatform を使ってみる)

<web-summary>IntelliJ IDEA で Kotlin/Wasm と Compose Multiplatform を使用して Web アプリを作成・実行し、ビルドして Web サイトとして公開します。</web-summary>

このチュートリアルでは、IntelliJ IDEA で [](wasm-overview.md) を使用した [Compose Multiplatform](https://www.jetbrains.com/lp/compose-multiplatform/) アプリを実行し、Web サイトとして公開可能なアーティファクトを生成する方法を説明します。

## プロジェクトの作成 {id="create-a-project"}

1. [Kotlin Multiplatform 開発のための環境をセットアップ](https://kotlinlang.org/docs/multiplatform/quickstart.html#set-up-the-environment)します。
2. IntelliJ IDEA で、**File | New | Project** を選択します。
3. プロジェクトテンプレートのリストから、**Kotlin Multiplatform** を選択します。

   > Kotlin Multiplatform IDE プラグインを使用していない場合は、[KMP Web ウィザード](https://kmp.jetbrains.com/?web=true&webui=compose&includeTests=true)を使用して同じプロジェクトを生成できます。
   >
   {style="tip"}

4. **New Project** ウィンドウで以下のフィールドを指定します:

   * **Name:** WasmDemo
   * **Project ID:** wasm.project.demo

   > このチュートリアルでは、一貫性を保つために Project ID として `wasm.project.demo` を使用しています。
   > ただし、`org.example` などの通常のグループ ID を維持することをお勧めします。
   > ここで入力した内容は、今後のプロジェクトでデフォルトとして提案されます。
   >
   {style="note"}

5. **Web** ターゲットと **Share UI** タブを選択します。他のオプションが選択されていないことを確認してください。
6. **Create** をクリックします。

   ![Kotlin Multiplatform wizard](wasm-kmp-wizard.png){width=600}

## アプリケーションの実行 {id="run-the-application"}

1. プロジェクトが読み込まれたら、実行構成のリストで **webApp [wasmJs]** を選択し、**Run** をクリックします。

    ![Run the Compose Multiplatform app on web](compose-run-web-light.png){width=300}
    
    Web アプリケーションがブラウザで自動的に開きます。
    または、ビルドが完了した後に、次の URL を手動で開くこともできます:
    
    ```shell
       http://localhost:8080/
    ```
    
    ポート `8080` が既に使用されている場合、ポート番号が異なる場合があります。
    実際のポート番号は Gradle ビルドの出力で確認できます。

2. **Click me!** ボタンをクリックします。Compose Multiplatform のロゴが表示されます:
    
    ![Compose app in browser](wasm-composeapp-browser.png){width=600}

## アーティファクトの生成 {id="generate-artifacts"}

Web サイトで公開するためにプロジェクトのアーティファクトを生成します:

1. **View** | **Tool Windows** | **Gradle** を選択して **Gradle** ツールウィンドウを開きます。
2. **WasmDemo** | **Tasks** | **kotlin browser** で、**wasmJsBrowserDistribution** タスクを選択して実行します。

   > タスクを正常にロードするには、Gradle JVM として少なくとも Java 17 が必要です。
   >
   {style="note"}

   ![Run the Gradle task](wasm-gradle-task-window-compose.png){width=400}

   または、`WasmDemo` のルートディレクトリからターミナルで次のコマンドを実行することもできます:

    ```bash
    ./gradlew wasmJsBrowserDistribution
    ```

タスクが完了すると、生成されたアーティファクトが `webApp/build/dist/wasmJs/productionExecutable` ディレクトリに配置されます:

![Artifacts directory](wasm-composeapp-directory.png){width=400}

## アプリケーションの公開 {id="publish-the-application"}

生成されたアーティファクトを使用して、Kotlin/Wasm アプリケーションをデプロイします。
お好みの公開方法を選択し、手順に従ってください:

* [GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/creating-a-github-pages-site#creating-your-site)
* [Cloudflare](https://developers.cloudflare.com/workers/)
* [Apache HTTP Server](https://httpd.apache.org/docs/2.4/getting-started.html)

サイトが作成されたら、ブラウザを開いてプラットフォームのページドメインに移動します。たとえば、GitHub Pages の場合:

   ![Navigate to GitHub pages](wasm-composeapp-github-clickme.png){width=600}

   おめでとうございます！アーティファクトが公開されました。

## 次のステップ {id="what-s-next"}

* [Compose Multiplatform を使用して iOS と Android 間で UI を共有する方法を学ぶ](https://kotlinlang.org/docs/multiplatform/compose-multiplatform-create-first-app.html)
* 他の Kotlin/Wasm のサンプルを試す:

  * [KotlinConf アプリケーション](https://github.com/JetBrains/kotlinconf-app)
  * [Compose イメージビューア](https://github.com/JetBrains/compose-multiplatform/tree/master/examples/imageviewer)
  * [Node.js のサンプル](https://github.com/Kotlin/kotlin-wasm-nodejs-template)
  * [WASI のサンプル](https://github.com/Kotlin/kotlin-wasm-wasi-template)
  * [Compose のサンプル](https://github.com/Kotlin/kotlin-wasm-compose-template)

* Kotlin Slack の Kotlin/Wasm コミュニティに参加する:

  <a href="https://slack-chats.kotlinlang.org/c/webassembly" as="button" mode="rock" icon="arrow-right" icon-position="right">Kotlin/Wasm コミュニティに参加する</a>