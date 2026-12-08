<contribute-url>https://github.com/Kotlin/kotlinx.coroutines/edit/master/docs/topics/</contribute-url> <show-structure depth="2"/>

[//]: # (title: フローで読み込みの進捗状況を表示する – チュートリアル)

<web-summary>Kotlinコルーチンとフローに関するチュートリアルの第4部です。フローを使用して読み込みの進捗状況を通知する方法を学びます。</web-summary>

これまでに実装した読み込み関数は、すべてのコメントの読み込みが完了した後にのみ記事を返していました。

チュートリアルのこのパートでは、[フロー (flow)](coroutines-flow.md) を使用して各記事のコメントを読み込み、対応する `Article` オブジェクトを生成します。
これにより、アプリケーションは完全なリストを待つことなく、記事を段階的に表示できるようになります。

## フロー (Flows) {id="flows"}

_フロー (flow)_ は、非同期で生成可能な値のシーケンシャルなストリームを表します。
単一の値を返すサスペンド関数とは異なり、フローは時間の経過とともに複数の値を順番に生成できます。

フローにおいて、値を生成するコードは _エミッター (emitter)_ と呼ばれ、それらを消費するコードは _コレクター (collector)_ と呼ばれます。

[`flow()`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines.flow/flow.html) ビルダー関数は、[_コールドフロー (cold flow)_](coroutines-flow.md#cold-flows) を作成します。
コールドフローは、コレクターがそれを収集 (collect) して初めて値の生成を開始します。
各コレクターは、フローの新しい独立した実行を開始します。

`flow()` ブロック内では、[`emit()`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines.flow/-flow-collector/emit.html) 関数を使用して値を送出 (emit) します:

```kotlin
fun messageFlow(): Flow<String> = flow {
    emit("Loading")
    emit("Finished")
}
```

> `flow()` ブロック内ではサスペンド関数を呼び出すことができます。
> 
{style="tip"}

送出された値を収集するには、[`collect()`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines.flow/collect.html) 関数を使用します。
`collect()` に渡されたラムダは、それぞれの値を受け取ります:

```kotlin
suspend fun printMessages() {
    messageFlow().collect { message ->
        println(message)
    }
}
```

### タスク – 進捗通知の実装 {id="task-implement-progress-reporting"}

`desktop-client/src/jvmMain/.../articles/tasks/Task4Progress.kt` ファイルを開きます。
このファイルには、`TODO()` プレースホルダーが含まれた `observeArticlesLoading()` 関数があります:

```kotlin
// Task: Implement loading of articles and comments using flows (with progress!)
fun observeArticlesLoading(service: BlogService): Flow<Article> = flow {
    TODO()
}
```

`desktop-client/src/jvmMain/.../articles/tasks/Task1BlockVsSuspend.kt` ファイルにあるサスペンド関数 `loadArticles()` の順次読み込みロジックを適合させて、この関数を実装してください。
一度に1つの記事のコメントを読み込み、コメントの読み込みが完了するごとに、生成された `Article` オブジェクトを送出します。

#### 進捗通知のヒント {initial-collapse-state="collapsed" collapsible="true" id="progress-reporting-tip"}

`service.getArticleInfoList()` を呼び出し、返されたリストを変数名 `list` に格納します。
次に、`for` ループを使用してサスペンド関数 `loadArticles()` から `Article` の構築処理を適用します:

```kotlin
val list = service.getArticleInfoList()
for (articleInfo in list) {
    emit(/* Create an Article object */)
}
```

#### 進捗通知の解答 {initial-collapse-state="collapsed" collapsible="true" id="progress-reporting-solution"}

1. `getArticleInfoList()` 関数を呼び出し、返されたリストを格納します。
2. `for` ループを使用して各 `ArticleInfo` オブジェクトを処理します。
3. 各オブジェクトに対して以下を行います:
    * `getComments()` 関数を呼び出します。
    * 記事情報とコメントから `Article` オブジェクトを作成します。
    * `emit()` 関数を使用して `Article` オブジェクトを送出します。

```kotlin
// Task: Implement loading of articles and comments using flows (with progress!)
fun observeArticlesLoading(service: BlogService): Flow<Article> = flow {
    val list = service.getArticleInfoList()
    for (articleInfo in list) {
        emit(Article(articleInfo, service.getComments(articleInfo)))
    }
}
```

フローは、`getComments()` の各呼び出しが完了した後に1つの `Article` オブジェクトを送出します。
コレクターはそのオブジェクトをすぐに受け取り、表示されている結果を更新します。

### 読み込みの進捗を観察する {id="observe-loading-progress"}

アプリケーションを実行し、**Loading Mode** メニューから **WITH_PROGRESS** を選択して、**Load comments** をクリックします。

このモードでは、`ArticlesViewModel.loadComments()` 関数が `observeArticlesLoading()` を呼び出し、返された `Flow<Article>` を `updateResultsWithProgress()` に渡します:

```kotlin
WITH_PROGRESS -> {
    val articleFlow = observeArticlesLoading(service)
    updateResultsWithProgress(articleFlow, startTime)
}
```

`observeArticlesLoading()` 関数はコールドフローを返すため、`updateResultsWithProgress()` がそれを収集するまで、アプリケーションは記事の読み込みを開始しません。

![フローの収集により記事の読み込みが開始され、表示結果が更新される](flow-tutorial-progress.svg){width="700"}

収集が開始されると、アプリケーションはコメントを順次要求するため、すべての記事の読み込みには依然として約10秒かかります。
ただし、フローが `Article` オブジェクトを送出するとすぐに、表示結果にそれが追加されます。

![読み込みの進行中に部分的に読み込まれた記事リスト](load-progress.png){width="700"}

### オプションのタスク – 順次読み込みのテストを作成する {initial-collapse-state="collapsed" collapsible="true" id="sequential-loading-tests-exercise"}

[Turbine](https://github.com/cashapp/turbine) は、送出される値や完了方法を含め、Kotlinのフローをテストするためのライブラリです。
Turbineの動作を確認するために、このタスクではTurbineを使用して送出された値を1つずつ取得し、フローが正常に完了することを検証します。

> よりシンプルなアプローチとして、フローで [`.toList()`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines.flow/to-list.html) 拡張関数を呼び出して、その値をリストに収集することもできます。
> 
{style="tip"}

Turbineテストでフローを収集するには、そのフローで [`.test()`](https://cashapp.github.io/turbine/docs/1.x/-turbine/app.cash.turbine/test.html) 拡張関数を呼び出します。
`.test()` に渡されたラムダ内では、以下を使用します:

* [`awaitItem()`](https://cashapp.github.io/turbine/docs/1.x/-turbine/app.cash.turbine/await-item.html) 関数: フローが次の値を送出するまでサスペンドし、その値を取得します。
* [`awaitComplete()`](https://cashapp.github.io/turbine/docs/1.x/-turbine/app.cash.turbine/await-complete.html) 関数: 期待される値を送出した後、フローが正常に完了することを検証します。

`.test()` 関数はサスペンド関数です。
テストからこれを呼び出すには、テスト本体をコルーチン内で実行する [`runTest()`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-test/kotlinx.coroutines.test/run-test.html) 関数を使用します。

`runTest()` 関数は、テストスケジューラによって制御される遅延をスキップするために仮想時間を進めます。
これにより、シミュレートされた読み込み時間を維持しながら、テストを迅速に完了させることができます。

たとえば、次のテストは、フローが `1` を送出し、`delay()` 関数を使用して1秒待機し、`2` を送出して、正常に完了することを検証します:

```kotlin
@Test
fun `test a delayed flow`() = runTest {
    flow {
        emit(1)
        delay(1.seconds)
        emit(2)
    }.test {
        assertEquals(1, awaitItem())
        assertEquals(2, awaitItem())
        awaitComplete()
    }
}
```

フローの収集中に経過する仮想時間を測定するには、[`.measureTime()`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.time/measure-time.html) 関数を
[`testScheduler.timeSource`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-test/kotlinx.coroutines.test/-test-coroutine-scheduler/time-source.html) プロパティとともに使用します。
`runTest()` ブロック内では、このプロパティはテストスケジューラの仮想時間を表し、`.measureTime()` 関数は経過時間を `Duration` として返します:

```kotlin
val totalTime = testScheduler.timeSource.measureTime {
    // フローを収集する
}
```

`desktop-client/src/jvmTest/.../articles/exercises/SequentialTest.kt` ファイルを開きます。
このファイルには、`TODO()` プレースホルダーが含まれた以下のテスト関数が含まれています:

```kotlin
class SequentialTest {
    @Test
    fun `test observeArticlesLoading Result`() = runTest {
        TODO()
    }

    @Test
    fun `test observeArticlesLoading Duration`() = runTest {
        TODO()
    }
}
```

以下を満たすようにテストを実装してください:

* `test observeArticlesLoading Result()` 関数は、`observeArticlesLoading()` が期待通りの `Article` オブジェクトを順番通りに送出することを検証します。
* `test observeArticlesLoading Duration()` 関数は、フローの収集にかかる仮想時間が期待通りであることを検証します。

`MockBlogService` オブジェクトを `observeArticlesLoading()` 関数に渡します。
以下のテストデータを使用してください:

* `ArticlesFakeDataResults.expectedSequentialList.list` には、期待される `Article` オブジェクトが含まれています。
* `ArticlesFakeDataResults.expectedSequentialList.duration` には、期待される読み込み時間が含まれています。
* `ArticlesFakeData.getArticles().size` は、フローから取得する値の数を提供します。

#### 順次読み込みテストの解答 {initial-collapse-state="collapsed" collapsible="true" id="sequential-loading-tests-solution"}

`test observeArticlesLoading Result()` 関数の場合:

1. 送出された `Article` オブジェクトを格納するための可変リストを作成します。
2. `MockBlogService` を指定して `observeArticlesLoading()` 関数を呼び出し、返されたフローで `.test()` 拡張関数を呼び出します。
3. `ArticlesFakeData.getArticles().size` を指定して `repeat()` 関数を使用します。
4. 各イテレーション中に `awaitItem()` 関数を呼び出し、返された `Article` オブジェクトを可変リストに追加します。
5. `awaitComplete()` 関数を呼び出して、フローが正常に完了することを検証します。
6. `assertEquals()` 関数を使用して、収集されたオブジェクトを `ArticlesFakeDataResults.expectedSequentialList.list` と比較します。
7. IDEの候補に従って、必要なシンボルをインポートします。

```kotlin
import app.cash.turbine.test
import org.example.articles.data.ArticlesFakeDataResults
import org.example.articles.data.MockBlogService
import org.example.articles.model.Article
import org.example.data.ArticlesFakeData
import kotlin.test.assertEquals

@Test
fun `test observeArticlesLoading Result`() = runTest {
    val results = mutableListOf<Article>()
    observeArticlesLoading(MockBlogService).test {
        repeat(ArticlesFakeData.getArticles().size) {
            results += awaitItem()
        }
        awaitComplete()
    }
    assertEquals(
        expected = ArticlesFakeDataResults.expectedSequentialList.list,
        actual = results,
        message = "Wrong emission order/result for 'observeArticlesLoading' " +
                "(loading is sequential, so articles should arrive in list order)"
    )
}
```

`test observeArticlesLoading Duration()` テストを実装する場合:

1. `kotlin.time` パッケージから `measureTime()` 関数をインポートします。
2. `testScheduler.timeSource.measureTime()` ブロック内でフローを収集し、それが返す `Duration` を格納します。
3. `MockBlogService` を指定して `observeArticlesLoading()` 関数を呼び出し、返されたフローで `.test()` 拡張関数を呼び出します。
4. `ArticlesFakeData.getArticles().size` を指定して `repeat()` 関数を使用し、各イテレーション中に `awaitItem()` 関数を呼び出します。
5. `awaitComplete()` 関数を呼び出して、フローが正常に完了することを検証します。
6. `assertEquals()` 関数を使用して、所要時間を `ArticlesFakeDataResults.expectedSequentialList.duration` と比較します。

```kotlin
import kotlin.time.measureTime

@Test
fun `test observeArticlesLoading Duration`() = runTest {
    val totalTime = testScheduler.timeSource.measureTime {
        observeArticlesLoading(MockBlogService).test {
            repeat(ArticlesFakeData.getArticles().size) { awaitItem() }
            awaitComplete()
        }
    }
    assertEquals(
        expected = ArticlesFakeDataResults.expectedSequentialList.duration,
        actual = totalTime,
        message = "Wrong total virtual time for 'observeArticlesLoading'"
    )
}
```

### 実装をテストする {id="test-your-implementation"}

オプションのテスト作成演習を完了した場合は、`desktop-client/src/jvmTest/.../articles/exercises/SequentialTest.kt` ファイル内のテストを実行します。
そうでない場合は、`desktop-client/src/jvmTest/.../articles/tasks/Task4ProgressKtTest.kt` ファイルに用意されているテストを実行します。

これらのテストは、[Turbineライブラリ](https://github.com/cashapp/turbine) を使用してフローの送出を収集およびチェックします。
これらは、`observeArticlesLoading()` 関数が以下を満たしていることを検証します:

* 期待通りの `Article` オブジェクトを順番通りに送出すること。
* すべてのオブジェクトを送出した後に完了すること。
* 期待通りの順次読み込み時間がかかること。

テストは仮想時間を使用するため、シミュレートされた遅延を待つ必要はありません。

チュートリアルの次のパートでは、`channelFlow()` を使用してコメントを並行して読み込み、各 `Article` オブジェクトが利用可能になった時点で送出します。

## 次のステップ {id="next-step"}

<list columns="2" id="tour-nav">
  <li>
    <a as="button" href="coroutines-tutorial-cancel-coroutines.md" mode="outline" icon="arrow-left" icon-position="left">前のステップ</a>
  </li>
  <li>
    <a as="button" href="coroutines-tutorial-channelflow.md" mode="classic" icon="arrow-right" icon-position="right">次のステップ</a>
  </li>
</list>