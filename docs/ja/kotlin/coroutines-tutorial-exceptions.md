<contribute-url>https://github.com/Kotlin/kotlinx.coroutines/edit/master/docs/topics/</contribute-url>

[//]: # (title: 例外の処理 – チュートリアル)

<web-summary>KotlinのコルーチンとFlowチュートリアルの最終パートでは、コルーチンとFlowにおける例外の処理方法を学びます。</web-summary>

これまでに実装した読み込み関数は、すべてのHTTPリクエストが成功することを前提としていました。

チュートリアルのこのパートでは、不安定なネットワークから記事とコメントをリクエストし、失敗したレスポンスによって発生する例外を処理します。
コルーチンの階層構造を通じて例外がどのように伝播するのか、また、個別の読み込みの試行を独立した状態に保つ方法について学びます。

## コルーチンでの例外処理 {id="handle-exceptions-in-coroutines"}

コルーチンで例外を処理するには、[`try` と `catch` ブロック](exceptions.md#handle-exceptions-using-try-catch-blocks)を使用します。
例外をスローする可能性のあるコードを `try` ブロック内に配置し、`catch` ブロックで例外を処理します。

アプリケーションのカスタム例外 `NetworkException` を使用した例を以下に示します。

```kotlin
loadingScope.launch {
    val startTime = TimeSource.Monotonic.markNow()
    try {
        val articleResults = observeArticlesUnstable(service)
        updateResultsWithFailures(articleResults, startTime)
    } catch (e: NetworkException) {
        e.printStackTrace()
    }
}
```

この例では、`updateResultsWithFailures()` が `observeArticlesUnstable()` から返されたFlowを収集（collect）します。
Flowの収集処理中に `NetworkException` がスローされた場合、`catch` ブロックがスタックトレースを出力して例外を処理します。

さらに、`try` ブロックおよびすべての `catch` ブロックの後に実行されるクリーンアップコードには `finally` ブロックを使用できます。
このクリーンアップ処理は、`try` 内のコードが正常に完了したか、例外をスローしたか、あるいはコルーチンがキャンセルされて停止したかにかかわらず実行されます。
詳細については、[`finally` ブロック](exceptions.md#the-finally-block)を参照してください。

### コルーチン階層における例外の伝播 {id="exception-propagation-in-coroutine-hierarchies"}

構造化された並行性（structured concurrency）により、コルーチンは親と子のコルーチンの階層を形成します。
子コルーチンが例外を処理しない場合、それが `CancellationException` でない限り、例外はデフォルトで親に伝播します。
伝播した例外は親をキャンセルし、親は他の子コルーチンをキャンセルします。
これにより、すべての操作が成功することを前提としている場合に、不要な処理が継続されないようになります。

以下は、子コルーチンでスローされた例外が親に伝播する例です。

```kotlin
loadingScope.launch { // 親コルーチン
    launch { // 1つ目の子コルーチン
        delay(1.seconds)
        // 親コルーチンがこの子をキャンセルするため、
        // このメッセージは出力されません
        println("Coroutine completed")
    }

    launch { // 2つ目の子コルーチン
        // 例外が親コルーチンに伝播し、親をキャンセルします
        throw NetworkException("Loading articles was unsuccessful.")
    }
}
```

この例では、子コルーチン内でスローされた `NetworkException` を処理する `catch` ブロックがありません。
そのため、例外は親コルーチンに伝播してそれをキャンセルします。

以下は、2つ目の子コルーチンの内部で例外を処理するようにした同じ例です。

```kotlin
loadingScope.launch { // 親コルーチン
    launch { // 1つ目の子コルーチン
        delay(1.seconds)
        // 親コルーチンがアクティブなままであるため、
        // このメッセージは出力されます
        println("Coroutine completed")
    }

    launch { // 2つ目の子コルーチン
        try {
            throw NetworkException("Loading articles was unsuccessful.")
        } catch (e: NetworkException) {
            // 例外は親コルーチンに伝播しません
            e.printStackTrace()
        }
    }
}
```

この例では、`catch` ブロックが例外を処理するため、親への伝播は発生せず、親コルーチンもキャンセルされません。
このアプローチは、1つの操作が失敗した場合でも、アプリケーションが独立した他の操作を継続し、有用な結果を提供し続ける必要がある場合に使用できます。

### `SupervisorJob` による障害の分離 {id="isolate-failures-with-supervisorjob"}

子コルーチンは、常に運命を共にして失敗すべき処理を表すとは限りません。
それらが互いに独立した操作を表している場合、1つの子コルーチンで例外が発生しても、親をキャンセルしたり、他の子コルーチンに影響を与えたりすべきではありません。

子コルーチンが独立した操作を表す場合、通常の `Job` の代わりに [`SupervisorJob`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines/-supervisor-job.html) を使用できます。
`Job` とは異なり、`SupervisorJob` は子コルーチンの1つが失敗してもキャンセルされません。
他の子コルーチンは実行を継続でき、同じコルーチンスコープ内で新しい子コルーチンを開始することも可能です。

> `SupervisorJob` をキャンセルすると、そのすべての子コルーチンがキャンセルされます。
> 
{style="note"}

### 読み込み試行の失敗を確認する {id="observe-a-failed-loading-attempt"}

`desktop-client/src/jvmMain/.../articles/tasks/Task6Exceptions.kt` ファイルを開きます。

このファイルでは、1つの記事の読み込み結果を表す `ArticleResult` 型が宣言されています。

```kotlin
sealed interface ArticleResult {
    data class Success(val article: Article) : ArticleResult
    data class Failure(val articleInfo: ArticleInfo, val exception: Throwable) : ArticleResult
}
```

`Success` オブジェクトは読み込まれた `Article` オブジェクトを保持します。
`Failure` オブジェクトは、記事情報とリクエストを停止させた例外を保持します。

最初の `observeArticlesUnstable()` 関数は、一度に1つの記事のコメントを読み込み、例外を処理しません。

```kotlin
fun observeArticlesUnstable(service: BlogService): Flow<ArticleResult> = flow {
    val articleInfoList = service.getArticleInfoListUnstable()
    articleInfoList.forEach { articleInfo ->
        val comments = service.getCommentsUnstable(articleInfo)
        emit(ArticleResult.Success(Article(articleInfo, comments)))
    }
}
```

アプリケーションを実行し、**Loading Mode** メニューから **UNSTABLE_NETWORK** を選択して、**Load comments** をクリックします。

最初の失敗レスポンスで `NetworkException` がスローされ、読み込みの試行が停止します。
その後、アプリケーションには **Loading status: failed** および **Loading failed: HTTP 500** と表示されます。

`desktop-client/src/jvmMain/.../articles/ui/ArticlesViewModel.kt` ファイルの `loadingScope` プロパティは、現在通常の `Job` を使用しています。

```kotlin
private val loadingScope =
    CoroutineScope(Job(viewModelScope.coroutineContext.job) + Dispatchers.Main)
```

各読み込み試行は、この `Job` の子である `Job` を持つコルーチンで実行されます。
最初の失敗レスポンスからの `NetworkException` が親の `Job` に伝播し、親をキャンセルしてしまいます。

再度 **Load comments** をクリックしても、`loadingScope` の `Job` はすでにキャンセルされているため、アプリケーションは `loadingScope` 内で別の読み込み試行を実行できません。

### 課題 – 独立した読み込み試行の実装 {id="task-implement-independent-loading-attempts"}

`desktop-client/src/jvmMain/.../articles/ui/ArticlesViewModel.kt` ファイルを開き、`loadingScope` プロパティを見つけます。

```kotlin
private val loadingScope =
    CoroutineScope(Job(viewModelScope.coroutineContext.job) + Dispatchers.Main)
```

1つの読み込み試行からの例外によって `loadingScope` がキャンセルされたり、その後の試行の実行が妨げられたりしないように、このプロパティを更新してください。
同時に、`viewModelScope` のキャンセルによって引き続き `loadingScope` がキャンセルされることも確認してください。

#### 独立した読み込み試行のヒント {initial-collapse-state="collapsed" collapsible="true" id="independent-loading-tip"}

`viewModelScope.coroutineContext.job` を親とする `SupervisorJob` を使用します。

#### 独立した読み込み試行の解答 {initial-collapse-state="collapsed" collapsible="true" id="independent-loading-solution"}

通常の `Job` を `SupervisorJob` に置き換えます。

```kotlin
private val loadingScope =
    CoroutineScope(
        SupervisorJob(viewModelScope.coroutineContext.job) + Dispatchers.Main
    )
```

これで、ある読み込み試行で例外が発生しても `loadingScope` がキャンセルされなくなるため、アプリケーションは次の試行を開始できるようになります。
また、`viewModelScope` がキャンセルされた場合は、そのキャンセルが引き続き `loadingScope` およびその子コルーチンへと伝播します。

### 独立した読み込み試行の確認 {id="observe-independent-loading-attempts"}

アプリケーションを再度実行し、**UNSTABLE_NETWORK** を選択して、**Load comments** をクリックします。

`observeArticlesUnstable()` 関数はまだ例外を処理していないため、レスポンスが失敗すると読み込み試行は失敗します。

[`CoroutineExceptionHandler`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines/-coroutine-exception-handler/)
は、コルーチンが親に伝播できない例外を処理します。
ここでは、`SupervisorJob` は子コルーチンからの例外を処理しないため、アプリケーションは `CoroutineExceptionHandler` を `.launch()` に渡しています。
このハンドラーが `NetworkException` を受け取り、読み込みステータスを更新します。

ただし、この例外によって `loadingScope` がキャンセルされることはなくなりました。
もう一度 **Load comments** をクリックすると、アプリケーションは新しいコルーチンで別の読み込み試行を開始します。

## 不安定なネットワークからのコメントの読み込み {id="load-comments-from-an-unstable-network"}

これまでは、コメントのリクエストが1回失敗すると読み込み試行全体が停止していました。
残りのリクエストを継続できるように、これらの失敗を個別に処理してみましょう。

`desktop-client/src/jvmMain/.../articles/network/BlogService.kt` ファイルでは、シミュレートされたネットワーク障害を伴うデータリクエスト用のサスペンド関数 `getArticleInfoListUnstable()` および `getCommentsUnstable()` が宣言されています。

```kotlin
override suspend fun getArticleInfoListUnstable(): List<ArticleInfo> {
    log("Started loading articles")
    val response = client.get(articlesUnstableEndpoint)
    response.throwIfUnsuccessful("Loaded articles failure: ${response.status}")
    return response.body<List<ArticleInfo>>()
        .also { 
            log("Loaded articles unstable") 
        }
}

override suspend fun getCommentsUnstable(articleInfo: ArticleInfo): List<Comment> {
    log("Started loading comments for article ${articleInfo.title}")
    val response = client.get(commentsUnstableEndpoint(articleInfo.id))
    response.throwIfUnsuccessful("Loaded comments failure for article ${articleInfo.title}: ${response.status}")
    return response.body<List<Comment>>()
        .also {
            log("Loaded comments unstable for article ${articleInfo.title}")
        }
}
```

各関数は、30%の確率で失敗レスポンスを返すHTTPリクエストを送信します。
レスポンスが失敗した場合、共通の `throwIfUnsuccessful()` 関数が `NetworkException` をスローします。

```kotlin
private fun HttpResponse.throwIfUnsuccessful(failureLog: String) {
    if (!status.isSuccess()) {
        log(failureLog)
        throw NetworkException("HTTP ${status.value}")
    }
}
```

同じファイル内で、この例外の型が宣言されています。

```kotlin
class NetworkException(message: String) : Exception(message)
```

`getArticleInfoListUnstable()` の呼び出しは、コメントのリクエストよりも前に実行されます。
これが `NetworkException` をスローした場合、その例外はFlowから伝播して読み込みの試行を停止させます。
また、最初の `observeArticlesUnstable()` 関数も個々のコメントリクエストからの例外を伝播させてしまいます。
その結果、残りの記事のコメントはまだ読み込める可能性があるにもかかわらず、1つのコメントレスポンスが失敗するだけで読み込み試行全体が停止してしまいます。

コメントのリクエストはそれぞれ独立しているため、次の課題では個々の失敗を個別に処理します。

### 課題 – 不安定なネットワークからの記事読み込みの実装 {id="task-implement-article-loading-from-an-unstable-network"}

もう一度 `desktop-client/src/jvmMain/.../articles/tasks/Task6Exceptions.kt` ファイルを開きます。
これには以下の `observeArticlesUnstable()` 関数が含まれています。

```kotlin
fun observeArticlesUnstable(service: BlogService): Flow<ArticleResult> = flow {
    val articleInfoList = service.getArticleInfoListUnstable()
    articleInfoList.forEach { articleInfo ->
        val comments = service.getCommentsUnstable(articleInfo)
        emit(ArticleResult.Success(Article(articleInfo, comments)))
    }
}
```

この関数を更新して、以下の動作をするようにしてください。

* `getArticleInfoListUnstable()` 関数を使用して利用可能な記事のリストをリクエストする。
* 各 `ArticleInfo` オブジェクトに対して子コルーチンを開始する。
* `getCommentsUnstable()` 関数を使用して記事のコメントを並行して読み込む。
* 記事のコメントが読み込まれたら `ArticleResult.Success` オブジェクトを送信する。
* 記事のコメントのリクエストが `NetworkException` をスローした場合は、`ArticleResult.Failure` オブジェクトを送信する。

`getArticleInfoListUnstable()` の呼び出しは `try` ブロックの外側に配置したままにし、例外がスローされた場合はFlowから伝播して読み込みの試行を停止するようにしてください。

#### 不安定なネットワークからの記事読み込みのヒント {initial-collapse-state="collapsed" collapsible="true" id="unstable-loading-tip"}

`desktop-client/src/jvmMain/.../articles/tasks/Task5AsyncProgress.kt` ファイルにある `observeArticlesConcurrently()` 関数の `channelFlow()` 構造を応用してください。
各子コルーチン内で、`getCommentsUnstable()` の呼び出しには `try` ブロックを、`NetworkException` には `catch` ブロックを使用します。

```kotlin
launch {
    val result = try {
        /* ArticleResult.Success オブジェクトを作成 */
    } catch (exception: NetworkException) {
        /* ArticleResult.Failure オブジェクトを作成 */
    }
    send(result)
}
```

#### 不安定なネットワークからの記事読み込みの解答 {initial-collapse-state="collapsed" collapsible="true" id="unstable-loading-solution"}

1. Flowを作成するために `channelFlow()` ビルダー関数を使用します。
2. `getArticleInfoListUnstable()` 関数を呼び出し、返されたリストを保持します。
3. 各 `ArticleInfo` オブジェクトを処理するために `.forEach()` 関数を使用します。
4. `kotlinx.coroutines` パッケージから `.launch()` コルーチンビルダー関数をインポートします。
5. 各オブジェクトに対して `.launch()` コルーチンビルダー関数を呼び出し、コメントを読み込む子コルーチンを開始します。
6. 各子コルーチン内で次の処理を行います。
    * `try` ブロック内で `getCommentsUnstable()` 関数を呼び出し、記事情報とコメントから `ArticleResult.Success` オブジェクトを作成します。
    * `catch` ブロック内で、記事情報と例外から `ArticleResult.Failure` オブジェクトを作成します。
    * `send()` 関数を使用して結果を送信します。

```kotlin
import kotlinx.coroutines.launch

fun observeArticlesUnstable(service: BlogService): Flow<ArticleResult> = channelFlow {
    val articleInfoList = service.getArticleInfoListUnstable()
    articleInfoList.forEach { articleInfo ->
        launch {
            val result = try {
                ArticleResult.Success(Article(articleInfo, service.getCommentsUnstable(articleInfo)))
            } catch (exception: NetworkException) {
                ArticleResult.Failure(articleInfo, exception)
            }
            send(result)
        }
    }
}
```

`catch` ブロックが子コルーチン内部で `NetworkException` を処理するため、この例外が `channelFlow()` ブロックに伝播したり、他の子コルーチンに影響を与えたりすることはありません。
また、`getArticleInfoListUnstable()` の呼び出しは try ブロックの外にあるため、
この呼び出しからの例外はFlowから伝播し、読み込みの試行を停止させます。

### 不安定なネットワークからの読み込みの確認 {id="observe-loading-from-an-unstable-network"}

アプリケーションを実行し、**Loading Mode** メニューから **UNSTABLE_NETWORK** を選択して、**Load comments** をクリックします。

アプリケーションには正常に読み込まれた各記事が表示され、失敗したコメントリクエストは赤字でリストされます。
コメントリクエストが失敗しても残りのリクエストは停止せず、読み込みが完了するとアプリケーションには **Loading status: completed with errors** と表示されます。

![不安定なネットワークリクエストが失敗した後の記事リスト。読み込まれた記事と失敗したリクエストが赤色で表示されている](unstable-network-failure.png){width="700"}

もう一度 **Load comments** をクリックした場合、前回の例外によって `loadingScope` がキャンセルされていないため、アプリケーションは新しい読み込み試行を開始できます。

シミュレートされた障害はランダムに発生するため、1つの読み込み試行がリクエストの失敗なしに完了することもあれば、最初に失敗することもあります。

### 実装のテスト {id="test-your-implementation"}

`desktop-client/src/jvmTest/.../articles/tasks/Task6ExceptionsKtTest.kt` ファイルのテストを実行します。

これらのテストは Turbine ライブラリを使用してFlowを収集し、`observeArticlesUnstable()` 関数が以下の動作を行うことを検証します。

* コメントが正常に読み込まれた各記事に対して `ArticleResult.Success` オブジェクトを送信する。
* コメントの読み込みに失敗した各記事に対して `NetworkException` を伴う `ArticleResult.Failure` オブジェクトを送信する。
* すべての記事に対する結果を送信した後に完了する。
* 想定される並行読み込み時間内に完了する。
* 記事リストのリクエストが失敗したときに `NetworkException` を伝播する。

このテストでは、`MockBlogService` の代わりに `UnstableMockBlogService` を使用して、特定のコメントリクエストや記事リストリクエストのエラーをシミュレートしています。
これによりシミュレートされる障害が予測可能になり、テストは結果を期待値と比較できるようになります。

## 次のステップ {id="what-s-next"}

コルーチンとFlowのチュートリアルの修了、お疲れ様でした！

サスペンド関数や並行コルーチンから、構造化された並行性、キャンセル、Flow、そして例外の伝播に至るまで、コルーチンの幅広い概念を学習しました。
これらの概念を適用して、アプリケーションの応答性を維持し、コメントを並行して読み込み、結果をプログレッシブに表示し、不安定なネットワークリクエストに対処しました。

コルーチンに関する質問やフィードバックがある場合：

* **Kotlin Slack**: [招待](https://surveys.jetbrains.com/s3/kotlin-slack-sign-up)を取得して、[#coroutines](https://kotlinlang.slack.com/archives/C1CFAFJSK) チャンネルに参加してください。
* **Kotlin issue tracker**: [新しい課題を報告](https://youtrack.jetbrains.com/newIssue?project=KT)してください。

コルーチンについてさらに深く学びたい場合は、以下のトピックを参照してください。

* [コルーチンの基礎](coroutines-basics.md)
* [コルーチンのキャンセル](coroutines-cancellation.md)
* [Flow](coroutines-flow.md)

<list id="tour-nav">
  <li>
    <a as="button" href="coroutines-tutorial-channelflow.md" mode="outline" icon="arrow-left" icon-position="left">前のステップ</a>
  </li>
</list>