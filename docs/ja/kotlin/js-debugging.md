[//]: # (title: Kotlin/JS コードのデバッグ)

JavaScript のソースマップ（source map）は、バンドラーやミニファイアによって生成された縮小（minify）コードと、開発者が実際に作業する元のソースコードとの間のマッピングを提供します。これにより、ソースマップによってコードの実行中にデバッグを行うことが可能になります。

Kotlin Multiplatform Gradle プラグインは、プロジェクトのビルド時にソースマップを自動的に生成するため、追加の設定なしでソースマップを利用できます。

## ブラウザでのデバッグ {id="debug-in-browser"}

ほとんどのモダンブラウザには、ページコンテンツの検査やそこで実行されるコードのデバッグを行えるツールが用意されています。詳細については、お使いのブラウザのドキュメントを参照してください。

ブラウザで Kotlin/JS をデバッグするには：

1. 使用可能な _run_ Gradle タスクのいずれか（例えば `jsBrowserDevelopmentRun`）を呼び出してプロジェクトを実行します。[Kotlin/JS の実行](running-kotlin-js.md#run-the-browser-target)の詳細をご覧ください。
2. ブラウザで該当ページにアクセスし、開発者ツールを起動します（例えば、右クリックして **検証**（Inspect）アクションを選択します）。一般的なブラウザでの[開発者ツールの開き方](https://balsamiq.com/support/faqs/browserconsole/)をご覧ください。
3. プログラムがコンソールに情報を出力している場合は、**Console** タブに移動してその出力を確認します。ブラウザによっては、これらのログが出力元の Kotlin ソースファイルと行番号を参照している場合があります：

    ![Chrome DevTools console](devtools-console.png){width="600"}

4. 右側のファイル参照をクリックすると、該当するコード行に移動できます。
   または、手動で **Sources** タブに切り替えて、ファイルツリーから必要なファイルを探すこともできます。Kotlin ファイルに移動すると、（縮小された JavaScript ではなく）通常の Kotlin コードが表示されます：

![Debugging in Chrome DevTools](devtools-sources.png){width="600"}

これでプログラムのデバッグを開始できます。行番号のいずれかをクリックしてブレークポイントを設定します。
開発者ツールでは、ステートメント（文）内にブレークポイントを設定することもサポートされています。通常の JavaScript コードと同様に、設定されたブレークポイントはページをリロードしても維持されます。これにより、スクリプトが最初にロードされたときに実行される Kotlin の `main()` メソッドをデバッグすることも可能になります。

## IDE でのデバッグ {id="debug-in-the-ide"}

Ultimate サブスクリプションを持つ [IntelliJ IDEA](https://www.jetbrains.com/idea/) は、開発中のコードをデバッグするための強力なツールセットを提供します。

IntelliJ IDEA で Kotlin/JS をデバッグするには、**JavaScript Debug** の実行/デバッグ構成が必要です。このようなデバッグ構成を追加するには：

1. **Run | Edit Configurations** に移動します。
2. **+** をクリックし、**JavaScript Debug** を選択します。
3. 構成の **Name** を指定し、プロジェクトが実行される **URL**（デフォルトは `http://localhost:8080`）を入力します。

    ![JavaScript debug configuration](debug-config.png){width=700}

4. 構成を保存します。

[JavaScript デバッグ構成のセットアップ](https://www.jetbrains.com/help/idea/configuring-javascript-debugger.html)についての詳細をご覧ください。

これでプロジェクトをデバッグする準備が整いました！

1. 使用可能な _run_ Gradle タスクのいずれか（例えば `jsBrowserDevelopmentRun`）を呼び出してプロジェクトを実行します。[Kotlin/JS の実行](running-kotlin-js.md#run-the-browser-target)の詳細をご覧ください。
2. 先ほど作成した JavaScript デバッグ構成を実行して、デバッグセッションを開始します：

    ![JavaScript debug configuration](debug-config-run.png){width=700}

3. IntelliJ IDEA の **Debug** ウィンドウで、プログラムのコンソール出力を確認できます。出力項目には、出力元の Kotlin ソースファイルと行番号が参照されています：

    ![JavaScript debug output in the IDE](ide-console-output.png){width=700}

4. 右側のファイル参照をクリックすると、該当するコード行に移動できます。

これで、IDE が提供するすべてのツール（ブレークポイント、ステップ実行、式の評価など）を使用してプログラムのデバッグを開始できます。[IntelliJ IDEA でのデバッグ](https://www.jetbrains.com/help/idea/debugging-javascript-in-chrome.html)の詳細をご覧ください。

> IntelliJ IDEA における現在の JavaScript デバッガーの制限により、ブレークポイントで実行を停止させるために JavaScript デバッグを再実行する必要がある場合があります。
>
{style="note"}

## Node.js でのデバッグ {id="debug-in-node-js"}

プロジェクトが Node.js をターゲットにしている場合は、このランタイムでデバッグできます。

Node.js をターゲットとする Kotlin/JS アプリケーションをデバッグするには：

1. `build` Gradle タスクを実行してプロジェクトをビルドします。
2. プロジェクトディレクトリ内の `build/js/packages/your-module/kotlin/` ディレクトリにある、生成された Node.js 用の `.js` ファイルを見つけます。
3. [Node.js デバッグガイド](https://nodejs.org/en/learn/getting-started/debugging/#jetbrains-webstorm-2017-1-and-other-jetbrains-ides)の説明に従って、Node.js でデバッグします。

## 次のステップ {id="what-s-next"}

Kotlin/JS プロジェクトでデバッグセッションを開始する方法がわかったので、デバッグツールを効率的に活用する方法を学びましょう：

* [Google Chrome で JavaScript をデバッグする方法](https://developer.chrome.com/docs/devtools/javascript/)を学ぶ
* [IntelliJ IDEA JavaScript デバッガー](https://www.jetbrains.com/help/idea/debugging-javascript-in-chrome.html)の使い方を把握する
* [Node.js でデバッグする方法](https://nodejs.org/en/learn/getting-started/debugging/)を学ぶ

## 問題が発生した場合 {id="if-you-run-into-any-problems"}

Kotlin/JS のデバッグで問題が発生した場合は、課題トラッカーである [YouTrack](https://kotl.in/issue) に報告してください。