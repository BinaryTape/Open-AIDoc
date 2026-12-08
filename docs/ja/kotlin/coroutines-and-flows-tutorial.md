<contribute-url>https://github.com/Kotlin/kotlinx.coroutines/edit/master/docs/topics/</contribute-url>

[//]: # (title: コルーチンとFlow – チュートリアル)

<web-summary>ステップバイステップのチュートリアルで、KotlinのコルーチンとFlowの使い方を学びます。</web-summary>

IntelliJ IDEAでこのハンズオンチュートリアルを進めながら、KotlinのコルーチンとFlowの使い方を学びましょう。

> コルーチンの事前知識は不要ですが、基本的なKotlinの構文を理解している必要があります。
>
> Kotlinを初めて学ぶ場合は、まず[Kotlinツアー](kotlin-tour-welcome.md)をチェックして、この言語の基礎を把握してください。
>
{style="tip"}

このチュートリアルを通して、ローカルサーバーから記事とそのコメントを読み込むアプリケーションを作成します。
チュートリアルを進めるにつれて、さまざまな読み込み戦略を実装し、それぞれを通じてKotlinのコルーチンとFlowの新しい側面を探求します。
最終的には、UIの応答性を維持したまま、データの並行読み込み、進捗の報告、キャンセルのサポート、エラーの処理を行えるアプリケーションが完成します。

これらの読み込み戦略を実装するために、以下のステップを進めていきます：

<p>
   <img src="icon-1.svg" width="20" alt="第1ステップ"/> <a href="coroutines-tutorial-blocking-requests.md">ブロッキング呼び出しをサスペンディング関数に置き換える</a><br/>
   <img src="icon-2.svg" width="20" alt="第2ステップ"/> <a href="coroutines-tutorial-concurrent-loading.md">記事を並行して読み込む</a><br/>
   <img src="icon-3.svg" width="20" alt="第3ステップ"/> <a href="coroutines-tutorial-cancel-coroutines.md">構造化された並行性で並行読み込みをキャンセルする</a><br/>
   <img src="icon-4.svg" width="20" alt="第4ステップ"/> <a href="coroutines-tutorial-loading-progress-with-flow.md">Flowで読み込み進捗を表示する</a><br/>
   <img src="icon-5.svg" width="20" alt="第5ステップ"/> <a href="coroutines-tutorial-channelflow.md"><code>channelFlow()</code>で値を並行して放出する</a><br/>
   <img src="icon-6.svg" width="20" alt="第6ステップ"/> <a href="coroutines-tutorial-exceptions.md">記事の読み込み中に例外を処理する</a><br/>
</p>

> 初心者向けの動画コースをお探しの場合は、Sebastian Aignerによる[Kotlin Coroutines: Full 4-Hour Course](https://www.youtube.com/watch?v=2kkvXR-J45E)をご覧ください。
> このチュートリアルと同じトピックの多くをカバーしており、同じ付属プロジェクトを使用しています。
> 
{style="tip"}

## 始める前に {id="before-you-start"}

チュートリアルを始める前に、以下を完了してください：

1. [JetBrains Toolbox App](https://www.jetbrains.com/toolbox-app/)を使用して、IntelliJ IDEAの最新バージョンをインストールします。または、[スタンドアロンインストーラー](https://www.jetbrains.com/idea/download/)をダウンロードしてください。
2. [JDK 17以降](https://www.oracle.com/java/technologies/downloads/)がインストールされ、[Gradle用に構成](https://www.jetbrains.com/help/idea/gradle-jvm-selection.html)されていることを確認します。
3. IntelliJ IDEAで、**File | New | Get from Version Control** を選択し、以下のURLを使用して[プロジェクトテンプレート](https://github.com/kotlin-hands-on/intro-coroutines-flows)をクローンします：

   ```text
   https://github.com/kotlin-hands-on/intro-coroutines-flows
   ```
  
4. 未完了のタスクが含まれている `main` ブランチをチェックアウトします。

### プロジェクトの構成を確認する {id="explore-the-project"}

`desktop-client/src/jvmMain/kotlin/org/example/articles/tasks` ディレクトリには、チュートリアル全体で作業するタスクファイルが含まれています。
これらのファイル内には、完成させるべき `TODO()` プレースホルダーがあります。

![コルーチンとFlowチュートリアルのプロジェクト構造](coroutines-tutorial-project-structure.png){width="700"}

Flowのテストを書く練習をしたい場合、`desktop-client/src/jvmTest/kotlin/org/example/articles/exercises` ディレクトリにオプションの演習が含まれています。

タスクがアプリケーションとどのように連携しているかを理解するために、以下のディレクトリやモジュールを確認できます。また、チュートリアルの後半でこれらの一部のファイルを変更します：

`desktop-client` モジュールには以下が含まれています：

* `src/jvmMain/kotlin/org/example/articles/ui`：タスク関数を呼び出す**Compose UIとViewModel**
* `src/jvmMain/kotlin/org/example/articles/network`：記事とコメントを読み込むための**ブロッキングおよびサスペンディングネットワーククライアント**
* `src/jvmTest/kotlin/org/example/articles/tasks`：各タスクの後に参照される**チュートリアルのテスト**
* `src/jvmTest/kotlin/org/example/articles/data`：テストで使用されるモックサービスと期待される結果を含む**テストデータ**

プロジェクトには以下も含まれています：

* `server` モジュール：レスポンスの遅延や失敗したHTTPレスポンスをシミュレートする**ローカルKtorサーバー**
* `shared` モジュール：クライアントとサーバーで共有される**記事データとローカルサーバー設定**

すべてのタスクの解答は、[プロジェクトのリポジトリ](https://github.com/kotlin-hands-on/intro-coroutines-flows/tree/solutions)の `solutions` ブランチで確認できます。

### アプリケーションの実行 {id="run-the-application"}

アプリケーションを実行する前に、ローカルサーバー用にポート `9020` が利用可能であることを確認してください。

1. IntelliJ IDEAで **Articles** 実行構成を選択し、**Run** ![実行アイコン](run-icon.png){width=20}{type="joined"} をクリックします：

   ![articles実行構成を選択し、実行をクリック](run-articles-app.png){width="600"}

   または、コマンドラインから以下を実行してアプリケーションを起動します：

    ```bash
    ./gradlew :desktop-client:run
    ```

2. ローカルサーバーが起動するのを待ちます。準備ができると、記事ローダーアプリケーションが別のウィンドウで起動します。

各タスクを完了したら、**Loading Mode** メニューから対応するオプションを選択して、実装がどのように動作するかを確認してください：

![Loading Modeメニューが表示されたArticlesアプリケーション](articles-app.png){width="700"}

チュートリアルの最初のパートでは、ブロッキングネットワーク呼び出しについて学び、UIの応答性を維持するためにそれらをサスペンディング関数に置き換える方法を学びます。

## 次のステップ {id="next-step"}

<list id="tour-nav">
  <li>
    <a as="button" href="coroutines-tutorial-blocking-requests.md" mode="classic" icon="arrow-right" icon-position="right">開始</a>
  </li>
</list>