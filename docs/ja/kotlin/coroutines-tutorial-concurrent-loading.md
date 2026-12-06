<contribute-url>https://github.com/Kotlin/kotlinx.coroutines/edit/master/docs/topics/</contribute-url>

[//]: # (title: 並行読み込み – チュートリアル)

<web-summary>KotlinのコルーチンとFlowチュートリアルの第2部。コルーチンを使用してデータを並行して読み込む方法を学びます。</web-summary>

前のパートでは、記事を読み込んでいる間もアプリケーションの応答性を維持できるようにしましたが、コメントのリクエストは依然として1件ずつ順次実行されていました。

コルーチンは他のコルーチンと並行（concurrently）に、そして場合によっては並列（in parallel）に実行できます。
このチュートリアルのパートでは、複数のコルーチンを使用してコメントを並行してリクエストし、総読み込み時間を短縮します。

## 並行コルーチン {id="concurrent-coroutines"}

一方の処理が終了する前にもう一方の処理を開始できる場合、これら2つの操作は並行（concurrently）して実行されているといいます。
JVM上では、コルーチンは同一のスレッド上で並行して実行できます。
コルーチンが中断（サスペンド）すると、再開できるようになるまでそのスレッドの使用を一時停止し、別のコルーチンがそのスレッド上で実行できるようになります。

![2つのコルーチンとその他の作業が単一のスレッドを共有します。各コルーチンは開始、中断、そして後で再開し、その間にスレッドが他の作業を実行できるようにします。](concurrent-coroutines.svg){width="700"}

コメントを並行して読み込むために、これから実装する処理では、`getArticleInfoList()` 関数によって返された各 `ArticleInfo` オブジェクトに対して個別のコルーチンを開始します。
各コルーチンは `getComments(articleInfo)` 関数を呼び出してその記事のコメントをリクエストします。
あるコルーチンがレスポンス待ちで中断すると、UIスレッドは別のコルーチンを実行し、次のHTTPリクエストの実行をスケジュールできます。

これにより、コルーチン自体はUIスレッド上で1つずつ実行されるものの、複数のHTTPリクエストが同時に処理中（in progress）の状態を維持できるようになります。

## コルーチンスコープと構造化された並行性 {id="coroutine-scopes-and-structured-concurrency"}

複数のコルーチンを開始する場合、それらをグループとして管理する方法が必要です。
*構造化された並行性（structured concurrency）* の原則は、各子コルーチンを開始元のスコープに関連付けることで、まとめて管理できるようにします。

[`coroutineScope()`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines/coroutine-scope.html) コルーチンビルダー関数を使用して、`CoroutineScope` を作成できます。
この関数は中断ラムダを受け取り、作成された `CoroutineScope` を[ラムダのレシーバー](lambdas.md#function-literals-with-receiver)として使用するため、そのスコープ内で子コルーチンを開始できるようになります。

例えば、次の関数はこのスコープ上で [`.launch()`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines/launch.html) コルーチンビルダー関数を2回呼び出し、2つの子コルーチンを開始します。
各子コルーチンは [`delay()`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines/delay.html) 関数を呼び出します。この関数は、スレッドをブロックすることなく、指定された `Duration` だけ子コルーチンを中断します。
秒単位で期間を表すには、`kotlin.time` パッケージから `seconds` 拡張プロパティをインポートします。

```kotlin
import kotlinx.coroutines.delay
import kotlin.time.Duration.Companion.seconds

suspend fun printMessages() = coroutineScope {
    launch {
        delay(1.seconds)
        println("Hello")
    }

    launch {
        delay(2.seconds)
        println("World")
    }
}
```

1つ目の子コルーチンが再開して `Hello` と出力した後に、2つ目の子コルーチンが再開して `World` と出力します。
`printMessages()` 関数は、両方の子コルーチンが完了した後にのみリターンします。

## コルーチンからの戻り値 {id="return-values-from-coroutines"}

`.launch()` コルーチンビルダー関数に加えて、[`.async()`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines/async.html) 関数を使用してコルーチンを開始することもできます。

どちらも `CoroutineScope` の拡張関数であるため、`coroutineScope()` ブロック内でいずれかの関数を呼び出して子コルーチンを開始できます。

それぞれの関数は異なる目的で使用されます。

* `.launch()` は、コルーチンが結果を返す必要がない場合に使用します。コルーチンを表す [`Job`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines/-job/) ハンドルを返します。
* `.async()` は、コルーチンが結果を返す必要がある場合に使用します。コルーチンが完了したときに利用可能になる結果を表す [`Deferred`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines/-deferred/) ハンドルを返します。

`.async()` 関数で開始したコルーチンの結果を取得するには、[`await()`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines/await.html) 関数を使用します。
結果がまだ利用できない場合、`await()` 関数はコルーチンが完了するまで中断し、その後に結果を返します。

```kotlin
suspend fun calculateAnswer(): Int = coroutineScope {
    val deferredAnswer: Deferred<Int> = async {
        6 * 7
    }

    deferredAnswer.await()
}
```

[`.awaitAll()`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines/await-all.html) 拡張関数を使用して、複数の `Deferred` ハンドルから結果を取得することもできます。
`.awaitAll()` 関数は、すべてのコルーチンが完了するまで中断し、それらの結果をリストとして返します。

```kotlin
suspend fun calculateAnswers(): List<Int> = coroutineScope {
    val deferredAnswers: List<Deferred<Int>> = listOf(
        async { 6 * 7 },
        async { 7 * 8 }
    )

    deferredAnswers.awaitAll()
}
```

### タスク – 並行読み込みの実装 {id="task-implement-concurrent-loading"}

`desktop-client/src/jvmMain/.../articles/tasks/Task2SequentialVsAsynchronous.kt` ファイルを開きます。

このファイルには、`TODO()` プレースホルダーが含まれた `loadArticlesConcurrently()` 関数があります。

```kotlin
// Task: Implement concurrent loading of articles
suspend fun loadArticlesConcurrently(service: BlogService): List<Article> = coroutineScope {
    TODO()
}
```

`Task1BlockVsSuspend.kt` ファイルの中断関数 `loadArticles()` を適応させて、この関数を実装してください。
異なる `ArticleInfo` オブジェクトのコメントを並行して読み込み、すべてのHTTPリクエストが完了した後に結果の `Article` オブジェクトを返します。

#### 並行読み込みのヒント {initial-collapse-state="collapsed" collapsible="true" id="concurrent-loading-tip"}

`loadArticlesConcurrently()` 関数は、すでに `coroutineScope()` 関数によって `CoroutineScope` を作成しています。
中断関数 `loadArticles()` から読み込みロジックをそのブロック内にコピーし、各 `ArticleInfo` オブジェクトに対して `.async()` を使って子コルーチンを開始します。

以下の構造をベースに解決策を作成してください。

```kotlin
val deferredArticles: List<Deferred<Article>> = articleInfoList.map { article ->
    async {
        // コメントをリクエストして Article オブジェクトを作成
    }
}
deferredArticles.awaitAll() // List<Article>
```

#### 並行読み込みの解答例 {initial-collapse-state="collapsed" collapsible="true" id="concurrent-loading-solution"}

解答例は次のとおりです。

1. `getArticleInfoList()` 関数を呼び出して、利用可能な `ArticleInfo` オブジェクトをリクエストします。
2. `.map()` 拡張関数を使用して、各 `ArticleInfo` オブジェクトを `Deferred<Article>` ハンドルに変換します。
    * `.async()` 関数を呼び出して子コルーチンを開始します。
    * コルーチン内で `getComments()` 関数を呼び出し、記事情報とコメントから `Article` オブジェクトを作成します。
3. 得られた `Deferred<Article>` ハンドルのリストに対して `.awaitAll()` 拡張関数を呼び出します。
4. すべての子コルーチンが完了した後に、`.awaitAll()` によって生成された `List<Article>` を返します。

```kotlin
suspend fun loadArticlesConcurrently(service: BlogService): List<Article> = coroutineScope {
    service.getArticleInfoList()
        .map { article ->
            async {
                Article(
                    article,
                    service.getComments(article)
                )
            }
        }
        .awaitAll()
}
```

### 並行読み込みの確認 {id="observe-concurrent-loading"}

アプリケーションを実行し、**Loading Mode** メニューから **CONCURRENT** を選択して、**Load comments** をクリックします。

アプリケーションは、前のレスポンスを待つことなく各HTTPリクエストを送信します。
あるコルーチンがレスポンスを待っている間に、別のコルーチンが別の `ArticleInfo` オブジェクトに対する `getComments()` 関数を呼び出すことができます。

これで、読み込みにかかる時間は約10秒から約2秒に短縮されます。
リクエストが並行して処理中となるため、すべての遅延の合計ではなく、シミュレートされた最長の遅延時間によって合計読み込み時間が決まります。

![並行読み込み](concurrent-loading.png){width="700"}

### 実装のテスト {id="test-your-implementation"}

`desktop-client/src/jvmTest/.../articles/tasks/Task2SequentialVsAsynchronousKtTest.kt` ファイル内のテストを実行します。

このテストでは、`loadArticlesConcurrently()` 関数が期待通りの `Article` オブジェクトを返すことを検証します。
また、シミュレートされた最長遅延と一致する、仮想時間で2秒かかることも検証します。

チュートリアルの次のパートでは、構造化された並行性によって並行読み込みのキャンセル可能性がどのように維持されるかを探ります。

## 次のステップ {id="next-step"}

<list columns="2" id="tour-nav">
  <li>
    <a as="button" href="coroutines-tutorial-blocking-requests.md" mode="outline" icon="arrow-left" icon-position="left">前のステップ</a>
  </li>
  <li>
    <a as="button" href="coroutines-tutorial-cancel-coroutines.md" mode="classic" icon="arrow-right" icon-position="right">次のステップ</a>
  </li>
</list>