<contribute-url>https://github.com/Kotlin/kotlinx.coroutines/edit/master/docs/topics/</contribute-url> <show-structure depth="2"/>

[//]: # (title: channelFlow を使用した値の並行送出 – チュートリアル)

<web-summary>Kotlin コルーチンと Flow のチュートリアルの第 5 部では、channelFlow() を使って値を並行して送出する方法を学びます。</web-summary>

チュートリアルの前のパートでは、Flow を使用して、コメントが読み込まれるにつれて記事を表示しました。
しかし、アプリケーションは依然として一度に 1 つの記事のコメントをリクエストしていました。

このパートでは、`channelFlow()` を使用して、記事のコメントを並行して読み込みます。
これにより、アプリケーションはコメントが利用可能になり次第、結果の各 `Article` オブジェクトをすぐに表示できるようになります。

## `channelFlow()` 関数を使用した値の並行送出 {id="emit-values-concurrently-with-the-channelflow-function"}

`flow()` ビルダー関数は、単一のコルーチンから順次値を送出する Flow に対してシンプルで効率的です。
複数のコルーチンから並行して値を生成するには、[`channelFlow()`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines.flow/channel-flow.html) ビルダー関数を使用します。

`flow()` と同様に、`channelFlow()` はコールド Flow を作成しますが、複数のコルーチンから値を送信するために[チャネル](channels.md)（channel）を使用します。
そのブロックは、子コルーチンを開始するための `CoroutineScope` と、それらのコルーチンから値を送信するための [`SendChannel`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines.channels/-send-channel/) を提供します。

`channelFlow()` ブロック内では：

* `.launch()` コルーチンビルダー関数を使用して子コルーチンを開始します。
* 値を生成するには、`emit()` の代わりに [`send()`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines.channels/-send-channel/send.html) 関数を使用します。

例えば、次の関数は同じ Flow に値を送信する 2 つの子コルーチンを開始します。

```kotlin
fun messageFlow(): Flow<String> = channelFlow {
    launch {
        send("Hello")
    }

    launch {
        send("World")
    }
}
```

子コルーチンは並行して実行されるため、コレクターがそれらの値を受信する順序は保証されません。

### タスク – 並行進捗レポートの実装 {id="task-implement-concurrent-progress-reporting"}

`desktop-client/src/jvmMain/.../articles/tasks/Task5AsyncProgress.kt` ファイルを開きます。
ここには、`TODO()` プレースホルダーを含む `observeArticlesConcurrently()` 関数が含まれています。

```kotlin
// Task: Implement concurrent loading of comments using flows
fun observeArticlesConcurrently(service: BlogService): Flow<Article> {
    TODO()
}
```

次の動作を行うように関数を実装してください。

* 利用可能な記事のリストをリクエストする。
* 各 `ArticleInfo` オブジェクトに対して子コルーチンを開始する。
* 記事のコメントを並行して読み込む。
* コメントが読み込まれたら、結果の各 `Article` オブジェクトを送信する。

#### 並行進捗レポートのヒント {initial-collapse-state="collapsed" collapsible="true" id="concurrent-progress-tip"}

`channelFlow()` 関数を使用して Flow を作成します。
そのブロック内で、`for` ループを使用して各 `ArticleInfo` オブジェクトに対して子コルーチンを開始します。

```kotlin
for (articleInfo in list) {
    launch {
        send(/* Create an Article object */)
    }
}
```

各子コルーチンはサスペンド関数 `getComments()` を呼び出し、結果の `Article` オブジェクトを個別に送信できます。

#### 並行進捗レポートの解答 {initial-collapse-state="collapsed" collapsible="true" id="concurrent-progress-solution"}

1. `channelFlow()` ビルダー関数を使用して Flow を作成します。
2. `getArticleInfoList()` 関数を呼び出し、返されたリストを保持します。
3. `for` ループを使用して各 `ArticleInfo` オブジェクトを処理します。
4. 各オブジェクトに対して `.launch()` コルーチンビルダー関数を呼び出し、そのコメントを読み込む子コルーチンを開始します。
5. 各子コルーチン内で：
    * `getComments()` 関数を呼び出します。
    * 記事情報とコメントから `Article` オブジェクトを作成します。
    * `send()` 関数を使用して `Article` オブジェクトを送信します。

```kotlin
// Task: Implement concurrent loading of comments using flows
fun observeArticlesConcurrently(service: BlogService): Flow<Article> = channelFlow {
    val list = service.getArticleInfoList()
    for (articleInfo in list) {
        launch {
            send(Article(articleInfo, service.getComments(articleInfo)))
        }
    }
}
```

各 `.launch()` の呼び出しにより、1 つの記事のコメントをリクエストする子コルーチンが開始されます。
`getComments()` 関数がコメントを返した後、コルーチンは対応する `Article` オブジェクトを作成して送信します。

### 並行進捗の観察 {id="observe-concurrent-progress"}

アプリケーションを実行し、**Loading Mode** メニューから **CONCURRENT_WITH_PROGRESS** を選択して、**Load comments** をクリックします。

このモードでは、`ArticlesViewModel.loadComments()` 関数が `observeArticlesConcurrently()` を呼び出し、返された `Flow<Article>` を `updateResultsWithProgress()` に渡します。

```kotlin
CONCURRENT_WITH_PROGRESS -> {
    val articleFlow = observeArticlesConcurrently(service)
    updateResultsWithProgress(articleFlow, startTime)
}
```

`updateResultsWithProgress()` 関数が Flow をコレクトし、これにより `channelFlow()` ブロックとその子コルーチンが開始されます。

子コルーチンはコメントを並行してリクエストし、コメントが利用可能になった時点で各 `Article` オブジェクトを送信します。
アプリケーションは、各オブジェクトを受信した後に表示されている記事リストを更新します。

読み込みには約 2 秒かかり、記事が順次表示されます。
コメントのリクエストにかかる時間はそれぞれ異なるため、表示される記事の順序は保証されません。

![channelFlow がコメントを並行して読み込む間に順次表示される記事](concurrent-channelflow-loading.png){width="700"}

### 任意のタスク – 並行読み込みのテストの作成 {initial-collapse-state="collapsed" collapsible="true" id="concurrent-loading-tests-exercise"}

この演習は、チュートリアルの[前のパート](coroutines-tutorial-loading-progress-with-flow.md)の任意のテスト作成演習に基づいています。
前の演習と同様に、`.test()`、`awaitItem()`、`awaitComplete()`、`runTest()`、`.measureTime()` を使用して、同じテスト構造で Turbine ライブラリを使用します。

> よりシンプルなアプローチとして、Flow に対して [`.toSet()`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines.flow/to-set.html)
> 拡張関数を呼び出し、その値を直接 Set にコレクトすることもできます。
>
{style="tip"}

順次読み込みとは異なり、並行読み込みでは Flow が値を送出する順序は保証されません。
特定の順序を必要とせずに結果を検証するには、比較する前に [`.toSet()`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.collections/to-set.html) 拡張関数を使用して期待されるリストと収集されたリストを Set に変換します。

前回と同様に、`testScheduler.timeSource.measureTime()` 関数を使用して経過した仮想時間を測定できます。
これは `Duration` を返すため、`ArticlesFakeDataResults.expectedConcurrentList.duration` と直接比較できます。

経過時間が期待される上限を超えていないことを検証するには、[`assertTrue()`](https://kotlinlang.org/api/core/kotlin-test/kotlin.test/assert-true.html) 関数を使用します。

`desktop-client/src/jvmTest/.../articles/exercises/AsyncProgressTurbineTest.kt` ファイルを開きます。
これには、`TODO()` プレースホルダーを含む次のテスト関数が含まれています。

```kotlin
class AsyncProgressTurbineTest {
    @Test
    fun `test observeArticlesConcurrently Result`() = runTest {
        TODO()
    }

    @Test
    fun `test observeArticlesConcurrently Duration`() = runTest {
        TODO()
    }
}
```

次のようになるようにテストを実装してください。

* `test observeArticlesConcurrently Result()` 関数で、順序に関係なく、`observeArticlesConcurrently()` が期待されるすべての `Article` オブジェクトを送出することを検証する。
* `test observeArticlesConcurrently Duration()` 関数で、Flow のコレクトが期待される並行読み込み時間内に完了することを検証する。

`MockBlogService` オブジェクトを `observeArticlesConcurrently()` 関数に渡します。
次のテストデータを使用してください。

* `ArticlesFakeDataResults.expectedConcurrentList.list`: 期待される `Article` オブジェクトが含まれています。
* `ArticlesFakeDataResults.expectedConcurrentList.duration`: 読み込み時間の上限が含まれています。
* `ArticlesFakeData.getArticles().size`: Flow から取得する値の数を提供します。

#### 並行読み込みテストの解答 {initial-collapse-state="collapsed" collapsible="true" id="concurrent-loading-tests-solution"}

`test observeArticlesConcurrently Result()` 関数の場合：

1. 送出された `Article` オブジェクトを格納するための可変リストを作成します。
2. `MockBlogService` を引数に `observeArticlesConcurrently()` 関数を呼び出し、返された Flow に対して `.test()` 拡張関数を呼び出します。
3. `ArticlesFakeData.getArticles().size` を指定して `repeat()` 関数を使用します。
4. 各イテレーション中に `awaitItem()` 関数を呼び出し、返された `Article` オブジェクトを可変リストに追加します。
5. `awaitComplete()` 関数を呼び出して、Flow が正常に完了したことを検証します。
6. `.toSet()` 拡張関数を使用して、期待されるリストと収集されたリストを Set に変換します。
7. `assertEquals()` 関数を使用して Set を比較します。
8. IDE の提案に従って、必要なシンボルをインポートします。

```kotlin
import app.cash.turbine.test
import org.example.articles.data.ArticlesFakeDataResults
import org.example.articles.data.MockBlogService
import org.example.articles.model.Article
import org.example.data.ArticlesFakeData
import kotlin.test.assertEquals

@Test
fun `test observeArticlesConcurrently Result`() = runTest {
    val results = mutableListOf<Article>()
    observeArticlesConcurrently(MockBlogService).test {
        repeat(ArticlesFakeData.getArticles().size) {
            results += awaitItem()
        }
        awaitComplete()
    }
    assertEquals(
        expected = ArticlesFakeDataResults.expectedConcurrentList.list.toSet(),
        actual = results.toSet(),
        message = "Wrong set of emitted articles for 'observeArticlesConcurrently' " +
                "(order isn't guaranteed when loading concurrently, but all articles should still arrive)"
    )
}
```

`test observeArticlesConcurrently Duration()` テストを実装するには：

1. `testScheduler.timeSource.measureTime()` ブロック内で Flow をコレクトし、それが返す `Duration` を格納します。
2. `MockBlogService` を引数に `observeArticlesConcurrently()` 関数を呼び出し、返された Flow に対して `.test()` 拡張関数を呼び出します。
3. `ArticlesFakeData.getArticles().size` を指定して `repeat()` 関数を使用し、各イテレーション中に `awaitItem()` 関数を呼び出します。
4. `awaitComplete()` 関数を呼び出して、Flow が正常に完了したことを検証します。
5. `ArticlesFakeDataResults.expectedConcurrentList.duration` を期待される上限として格納します。
6. `assertTrue()` 関数を使用して、経過時間が期待される上限を超えていないことを検証します。
7. `kotlin.test` から `assertTrue()` 関数を、`kotlin.time` から `.measureTime()` 関数をインポートします。

```kotlin
import kotlin.test.assertTrue
import kotlin.time.measureTime

@Test
fun `test observeArticlesConcurrently Duration`() = runTest {
    val totalTime = testScheduler.timeSource.measureTime {
        observeArticlesConcurrently(MockBlogService).test {
            repeat(ArticlesFakeData.getArticles().size) { awaitItem() }
            awaitComplete()
        }
    }
    val upperBound = ArticlesFakeDataResults.expectedConcurrentList.duration
    assertTrue(
        totalTime <= upperBound,
        "Concurrent loading took $totalTime of virtual time, expected at most $upperBound"
    )
}
```

### 実装のテスト {id="test-your-implementation"}

任意のテスト作成演習を完了した場合は、`desktop-client/src/jvmTest/.../articles/exercises/AsyncProgressTurbineTest.kt` ファイルのテストを実行します。
そうでない場合は、`desktop-client/src/jvmTest/.../articles/tasks/Task5AsyncProgressKtTest.kt` ファイルのテストを実行します。

テストは Turbine ライブラリを使用して Flow をコレクトし、`observeArticlesConcurrently()` 関数が次の条件を満たしているかチェックします。

* 順序に関係なく、期待されるすべての `Article` オブジェクトを送信すること。
* すべてのオブジェクトを送信した後に完了すること。
* 期待される並行読み込み時間内に完了すること。

並行読み込みでは送出されるオブジェクトの順序が保証されないため、結果テストではリストではなく Set を比較します。

チュートリアルの次のパートでは、ネットワークが不安定なためにリクエストが失敗した場合の例外処理を行います。

## 次のステップ {id="next-step"}

<list columns="2" id="tour-nav">
  <li>
    <a as="button" href="coroutines-tutorial-loading-progress-with-flow.md" mode="outline" icon="arrow-left" icon-position="left">前のステップ</a>
  </li>
  <li>
    <a as="button" href="coroutines-tutorial-exceptions.md" mode="classic" icon="arrow-right" icon-position="right">次のステップ</a>
  </li>
</list>