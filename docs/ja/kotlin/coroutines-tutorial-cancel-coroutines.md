<contribute-url>https://github.com/Kotlin/kotlinx.coroutines/edit/master/docs/topics/</contribute-url>

[//]: # (title: 構造化並行性による並行読み込みのキャンセル – チュートリアル)

<web-summary>KotlinコルーチンとFlowのチュートリアルの第3部です。構造化並行性によってコルーチンをキャンセル可能にする方法を学びます。</web-summary>

並行読み込みでは、コメントをリクエストするために複数の子コルーチンを開始します。
読み込みが不要になった場合、アプリケーションはこれらのコルーチンをまとめて停止できなければなりません。
例えば、ユーザーがウィンドウを閉じたり、画面から離れたり、長時間実行されている読み込み処理が完了する前にキャンセルを決定したりすることがあります。
いずれの場合も、アプリケーションはバックグラウンドで処理を継続させる代わりに、残りの処理を停止できます。

このチュートリアルのパートでは、コルーチンのキャンセル動作について詳しく見ていきます。

## コルーチンのキャンセル {id="cancel-coroutines"}

コルーチンの `Job` ハンドルは、そのライフサイクルと親子関係を表します。
これを使用して、コルーチンが完了する前に停止を要求できます。

`.launch()` コルーチンビルダー関数は `Job` を返します。
`.async()` コルーチンビルダー関数は、`Job` を実装し同じキャンセル動作をサポートする `Deferred` を返します。

キャンセルを要求するには、コルーチンの `Job` ハンドルに対して [`cancel()`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines/-job/cancel.html) 関数を呼び出します。

Articles アプリケーションでは、`ArticlesViewModel.loadComments()` 関数が `loadingScope.launch()` によって返された `Job` を `loadingJob` プロパティに保存します。
**Cancel** をクリックすると、`ArticlesViewModel.cancelLoading()` 関数がこの `Job` に対して `cancel()` を呼び出します。

## キャンセルの伝播 {id="cancellation-propagation"}

チュートリアルの前のパートでは、`loadArticlesConcurrently()` 関数が `coroutineScope()` を使用して各子コルーチンを親の読み込みコルーチンに関連付けました。
構造化並行性（structured concurrency）により、あるコルーチンをキャンセルすると、そのすべての子コルーチンも確実にキャンセルされます。
この動作は*キャンセルの伝播（cancellation propagation）*として知られています。

**CONCURRENT** モードでは、各 `.async()` 呼び出しが `ArticleInfo` オブジェクトのコメントをリクエストする子コルーチンを開始します。
アプリケーションが親の読み込みコルーチンをキャンセルすると、キャンセルがこれらの子コルーチンに伝播し、それらの処理も停止します。

### 中断点とキャンセル {id="suspension-points-and-cancellation"}

Kotlinでは、コルーチンのキャンセルは*協調的（cooperative）*です。
コルーチンは、中断するか、明示的にキャンセルをチェックしたときにキャンセルに応答します。

コルーチンがキャンセルされても、中断する可能性がある箇所（*中断点（suspension point）*とも呼ばれます）に到達するまで実行を継続します。
コルーチンがそこで中断する場合、中断関数（suspending function）は自身がキャンセルされているかどうかを確認します。
キャンセルされている場合、コルーチンは停止し、`CancellationException` をスローします。

`loadArticlesConcurrently()` 内の各子コルーチンは、中断関数である `getComments()` を呼び出します。
この関数は HTTP レスポンスを待機している間に中断できるため、コルーチンがキャンセルに応答できる中断点を提供します。

HTTP レスポンスの待機中にコルーチンがキャンセルされると、Ktor クライアントはそのリクエストをキャンセルします。
このプロジェクトでは、ローカルサーバーが Ktor の [`HttpRequestLifecycle`](https://api.ktor.io/ktor-server-core/io.ktor.server.http/-http-request-lifecycle.html) を設定して、そのリクエストを処理しているコルーチンをキャンセルするようにしています。

### `GlobalScope` でのコルーチンの開始 {id="start-coroutines-in-globalscope"}

他のコルーチンとは無関係に、アプリケーションのライフタイム全体にわたって実行を継続するコルーチンを開始したい場合があります。
[`GlobalScope`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines/-global-scope/) オブジェクトは、親の読み込みコルーチンに関連付けられていないスコープを提供します。

`GlobalScope.async()` で開始されたコルーチンは、読み込みコルーチンの子ではありません。
そのため、読み込みコルーチンをキャンセルしても、このコルーチンは自動的にはキャンセルされません。

自身の `Deferred` ハンドルに対して `cancel()` を呼び出すことで、このコルーチンをキャンセルすることは可能です。
しかし、`GlobalScope` でコルーチンを開始すると構造化並行性が壊れてしまうため、キャンセルの伝播を通じて自動的に行われることはありません。

> `GlobalScope` はデリケートな API であるため、プロダクションアプリケーションでの使用は避けてください。
>
> アプリケーションのライフタイム全体にわたってアクティブであり続ける必要がある処理であっても、アプリケーションのライフサイクルに紐づいた専用の `CoroutineScope` を使用する方が優れた解決策です。
> これにより、アプリケーション全体のコルーチンが構造化並行性を介して接続されたままとなり、それらをグループとして管理できます。
> 
> このタスクでは、構造化並行性を通じて接続されていないコルーチンを実行するリスクを実証するために `GlobalScope` を使用します。
>
{style="warning"}

### タスク – `GlobalScope` を使用した読み込みの実装 {id="task-implement-loading-with-globalscope"}

`desktop-client/src/jvmMain/.../articles/tasks/Task3StructuredConcurrency.kt` ファイルを開きます。
ここには、`TODO()` プレースホルダーが含まれた `loadArticlesNonCancelable()` 関数があります。

```kotlin
// Run both versions and try to cancel
suspend fun loadArticlesNonCancelable(service: BlogService): List<Article> {
    TODO()
}
```

> アプリケーションは、**Loading Mode** メニューから **NON_CANCELABLE** を選択したときにこの関数を呼び出します。
> 
{style="tip"}

前のタスクの `loadArticlesConcurrently()` 関数を適応させて、この関数を実装してください。
コメントをリクエストするコルーチンを `GlobalScope` で開始し、すべてのコルーチンが完了した後に結果の `Article` オブジェクトを返します。

#### `GlobalScope` を使用した読み込みの解答 {initial-collapse-state="collapsed" collapsible="true" id="global-scope-loading-solution"}

1. `getArticleInfoList()` 関数を呼び出し、返されたリストを保存します。
2. `.map()` 拡張関数を使用して各 `ArticleInfo` オブジェクトを処理します。
3. `.map()` の内部で `GlobalScope.async()` を呼び出します:
    * `getComments()` 関数を呼び出します。
    * 記事情報とコメントから `Article` オブジェクトを作成します。
4. 結果のリストに対して `.awaitAll()` 拡張関数を呼び出し、完了した `Article` オブジェクトを返します。

```kotlin
suspend fun loadArticlesNonCancelable(
    service: BlogService
): List<Article> {
    val articleInfoList = service.getArticleInfoList()
    val deferreds = articleInfoList.map { article ->
        GlobalScope.async {
            Article(article, service.getComments(article))
        }
    }
    return deferreds.awaitAll()
}
```

### キャンセル動作の比較 {id="compare-the-cancellation-behavior"}

まず、アプリケーションを実行し、**Loading Mode** メニューから **CONCURRENT** を選択します。
**Load comments** をクリックし、読み込みが終了する前に **Cancel** をクリックします。

**Cancel** をクリックすると、`desktop-client/src/jvmMain/.../articles/ui/ArticlesViewModel.kt` ファイル内の `ArticlesViewModel.cancelLoading()` 関数が `loadingJob` に対して `cancel()` を呼び出します。
このプロパティには、`loadComments()` 内の `.launch()` 呼び出しによって返された `Job` が保存されています。

**CONCURRENT** モードでは、コルーチンの階層構造を通じて、`loadArticlesConcurrently()` 関数の内部で開始された子コルーチンへとキャンセルが伝播します。
Ktor クライアントは保留中の HTTP リクエストをキャンセルし、サーバーは各リクエストに対して `CANCELLED` メッセージをログに出力します。

![CONCURRENT モードで保留中のコメントリクエストがキャンセルされたことを示すサーバーログのコンソール出力](cancelable-scope.png){width="700"}

次に、**NON_CANCELABLE** を選択し、**Load comments** をクリックして、再度 **Cancel** をクリックします。

アプリケーションは引き続き親の読み込みコルーチンをキャンセルします。
しかし、`GlobalScope.async()` で開始されたコルーチンはその子ではないため、それらにはキャンセルが伝播しません。
その結果、親の読み込みコルーチンがキャンセルされた後もコメントのリクエストを継続し、その過程でリソースを無駄に消費してしまいます。

![GlobalScope で開始されたコルーチンがキャンセル後もコメントリクエストを送信し続けていることを示すコンソール出力](globalscope-cancel.png){width="700"}

### 実装のテスト {id="test-your-implementation"}

`desktop-client/src/jvmTest/.../articles/tasks/Task3StructuredConcurrencyKtTest.kt` ファイル内のテストを実行します。

IntelliJ IDEA では、テストクラス宣言の横にあるガターの **Run** アイコンをクリックして実行できます。
詳細については、[テストの実行 (Run tests)](https://www.jetbrains.com/help/idea/performing-tests.html) を参照してください。

テストでは、読み込み完了時に `loadArticlesNonCancelable()` 関数が期待される `Article` オブジェクトを返すことを検証します。
また、`loadArticlesConcurrently()` 関数がキャンセルに応答することも検証します。
`test loadArticlesConcurrently Cancellation()` 関数は、コルーチン内で `loadArticlesConcurrently()` を開始し、仮想時間で 1 秒待機した後に、コルーチンの `Job` をキャンセルします。
その後、`Job` がキャンセルされたこと、および仮想時間の 2 秒が経過する前にキャンセルが完了したことを確認します。

テストでは、親の読み込みコルーチンがキャンセルされた後も `GlobalScope` で開始されたコルーチンが継続するかどうかはチェックしません。

チュートリアルの次のパートでは、各記事が利用可能になった時点で読み込みの進捗状況をレポートするために Flow を使用します。

## 次のステップ {id="next-step"}

<list columns="2" id="tour-nav">
  <li>
    <a as="button" href="coroutines-tutorial-concurrent-loading.md" mode="outline" icon="arrow-left" icon-position="left">前のステップ</a>
  </li>
  <li>
    <a as="button" href="coroutines-tutorial-loading-progress-with-flow.md" mode="classic" icon="arrow-right" icon-position="right">次のステップ</a>
  </li>
</list>