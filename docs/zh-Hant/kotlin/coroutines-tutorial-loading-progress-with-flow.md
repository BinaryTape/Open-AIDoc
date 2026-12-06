<contribute-url>https://github.com/Kotlin/kotlinx.coroutines/edit/master/docs/topics/</contribute-url> <show-structure depth="2"/>

[//]: # (title: 使用 Flow 顯示載入進度 – 教學)

<web-summary>Kotlin 協同程式與 Flow 教學的第四部分，在此部分中，你將學習如何使用 Flow 回報載入進度。</web-summary>

到目前為止你所實作的載入函式，都只會在所有文章的留言都載入完成後才傳回文章。

在教學的這一部分中，你將使用 [flow](coroutines-flow.md) 來載入每篇文章的留言，並產生對應的 `Article` 物件。
這讓應用程式能夠漸進式地顯示文章，而不需要等待完整清單載入完畢。

## Flow {id="flows"}

_flow_ 代表一個可以非同步產生的循序數值串流。
與只傳回單一數值的 suspending 函式不同，flow 可以在一段時間內循序產生多個數值。

在 flow 中，產生數值的程式碼稱為 _發射器 (emitter)_，而取用這些數值的程式碼則稱為 _收集器 (collector)_。

[`flow()`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines.flow/flow.html) 建構函式會建立一個[_冷流 (cold flow)_](coroutines-flow.md#cold-flows)。
冷流只有在收集器收集它時才會開始產生數值。
每個收集器都會啟動該 flow 的一次全新且獨立的執行。

在 `flow()` 區塊內部，使用 [`emit()`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines.flow/-flow-collector/emit.html) 函式來發射數值：

```kotlin
fun messageFlow(): Flow<String> = flow {
    emit("Loading")
    emit("Finished")
}
```

> 你可以在 `flow()` 區塊內呼叫 suspending 函式。
> 
{style="tip"}

若要收集發射的數值，請使用 [`collect()`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines.flow/collect.html) 函式。
傳遞給 `collect()` 的 Lambda 運算式會接收每個數值：

```kotlin
suspend fun printMessages() {
    messageFlow().collect { message ->
        println(message)
    }
}
```

### 任務 – 實作進度回報 {id="task-implement-progress-reporting"}

開啟 `desktop-client/src/jvmMain/.../articles/tasks/Task4Progress.kt` 檔案。
它包含帶有 `TODO()` 占位符號的 `observeArticlesLoading()` 函式：

```kotlin
// Task: Implement loading of articles and comments using flows (with progress!)
fun observeArticlesLoading(service: BlogService): Flow<Article> = flow {
    TODO()
}
```

透過改編 `desktop-client/src/jvmMain/.../articles/tasks/Task1BlockVsSuspend.kt` 檔案中 suspending 函式 `loadArticles()` 的循序載入邏輯來實作此函式。
一次載入一篇文章的留言，並在留言載入完成時立即發射產生的每個 `Article` 物件。

#### 進度回報提示 {initial-collapse-state="collapsed" collapsible="true" id="progress-reporting-tip"}

呼叫 `service.getArticleInfoList()` 並將傳回的清單儲存在名為 `list` 的變數中。
接著使用 `for` 迴圈來改編來自 suspending 函式 `loadArticles()` 的 `Article` 建構邏輯：

```kotlin
val list = service.getArticleInfoList()
for (articleInfo in list) {
    emit(/* Create an Article object */)
}
```

#### 進度回報解決方案 {initial-collapse-state="collapsed" collapsible="true" id="progress-reporting-solution"}

1. 呼叫 `getArticleInfoList()` 函式並儲存傳回的清單。
2. 使用 `for` 迴圈處理每個 `ArticleInfo` 物件。
3. 針對每個物件：
    * 呼叫 `getComments()` 函式。
    * 根據文章資訊與留言建立一個 `Article` 物件。
    * 使用 `emit()` 函式發射 `Article` 物件。

```kotlin
// Task: Implement loading of articles and comments using flows (with progress!)
fun observeArticlesLoading(service: BlogService): Flow<Article> = flow {
    val list = service.getArticleInfoList()
    for (articleInfo in list) {
        emit(Article(articleInfo, service.getComments(articleInfo)))
    }
}
```

每次呼叫 `getComments()` 完成後，flow 都會發射一個 `Article` 物件。
收集器會立即收到該物件並更新顯示的結果。

### 觀察載入進度 {id="observe-loading-progress"}

執行應用程式，從 **Loading Mode** 功能表中選取 **WITH_PROGRESS**，然後點擊 **Load comments**。

在此模式下，`ArticlesViewModel.loadComments()` 函式會呼叫 `observeArticlesLoading()` 並將傳回的 `Flow<Article>` 傳遞給 `updateResultsWithProgress()`：

```kotlin
WITH_PROGRESS -> {
    val articleFlow = observeArticlesLoading(service)
    updateResultsWithProgress(articleFlow, startTime)
}
```

`observeArticlesLoading()` 函式傳回的是一個冷流，因此在 `updateResultsWithProgress()` 收集它之前，應用程式不會開始載入文章。

![Flow 收集會啟動文章載入並更新顯示的結果](flow-tutorial-progress.svg){width="700"}

一旦開始收集，應用程式會依序請求留言，因此載入所有文章仍然大約需要 10 秒鐘。
然而，只要 flow 發射出 `Article` 物件，應用程式就會立即將其新增到顯示的結果中。

![載入進行中時部分載入的文章清單](load-progress.png){width="700"}

### 選用任務 – 建立循序載入的測試 {initial-collapse-state="collapsed" collapsible="true" id="sequential-loading-tests-exercise"}

[Turbine](https://github.com/cashapp/turbine) 是一個用於測試 Kotlin flow 的程式庫，包括其發射的數值以及如何完成。
若要了解 Turbine 的實際運作方式，你將在此任務中使用它來逐一擷取發射的數值，並驗證 flow 是否成功完成。

> 作為一種更簡單的方法，你可以對 flow 呼叫 [`.toList()`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines.flow/to-list.html) 擴充函式，將其數值收集到清單中。
> 
{style="tip"}

若要在 Turbine 測試中收集 flow，請對其呼叫 [`.test()`](https://cashapp.github.io/turbine/docs/1.x/-turbine/app.cash.turbine/test.html) 擴充函式。
在傳遞給 `.test()` 的 Lambda 運算式內部，使用：

* [`awaitItem()`](https://cashapp.github.io/turbine/docs/1.x/-turbine/app.cash.turbine/await-item.html) 函式來暫停執行，直到 flow 發射下一個數值並擷取它。
* [`awaitComplete()`](https://cashapp.github.io/turbine/docs/1.x/-turbine/app.cash.turbine/await-complete.html) 函式來驗證 flow 在發射預期數值後是否成功完成。

`.test()` 函式是 suspending 函式。
若要從測試中呼叫它，請使用 [`runTest()`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-test/kotlinx.coroutines.test/run-test.html) 函式，該函式會在協同程式中執行測試主體。

`runTest()` 函式會推進虛擬時間，以跳過由其測試排程器控制的延遲。
這使測試能夠快速完成，同時保留模擬的載入持續時間。

例如，下列測試驗證了 flow 發射 `1`、使用 `delay()` 函式等待一秒、發射 `2`，並成功完成：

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

若要測量收集 flow 時經過了多少虛擬時間，請搭配 [`testScheduler.timeSource`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-test/kotlinx.coroutines.test/-test-coroutine-scheduler/time-source.html) 屬性使用 [`.measureTime()`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.time/measure-time.html) 函式。
在 `runTest()` 區塊內部，此屬性代表測試排程器的虛擬時間，且 `.measureTime()` 函式會以 `Duration` 形式傳回經過的時間：

```kotlin
val totalTime = testScheduler.timeSource.measureTime {
    // 收集 flow
}
```

開啟 `desktop-client/src/jvmTest/.../articles/exercises/SequentialTest.kt` 檔案。
它包含下列帶有 `TODO()` 占位符號的測試函式：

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

實作測試以達成：

* `test observeArticlesLoading Result()` 函式驗證 `observeArticlesLoading()` 是否依序發射預期的 `Article` 物件。
* `test observeArticlesLoading Duration()` 函式驗證收集 flow 是否花費了預期的虛擬時間量。

將 `MockBlogService` 物件傳遞給 `observeArticlesLoading()` 函式。
使用下列測試資料：

* `ArticlesFakeDataResults.expectedSequentialList.list` 包含預期的 `Article` 物件。
* `ArticlesFakeDataResults.expectedSequentialList.duration` 包含預期的載入時間。
* `ArticlesFakeData.getArticles().size` 提供要從 flow 中擷取的數值數量。

#### 循序載入測試解決方案 {initial-collapse-state="collapsed" collapsible="true" id="sequential-loading-tests-solution"}

針對 `test observeArticlesLoading Result()` 函式：

1. 建立一個可變清單來儲存發射的 `Article` 物件。
2. 傳入 `MockBlogService` 呼叫 `observeArticlesLoading()` 函式，然後對傳回的 flow 呼叫 `.test()` 擴充函式。
3. 搭配 `ArticlesFakeData.getArticles().size` 使用 `repeat()` 函式。
4. 在每次反覆運算期間，呼叫 `awaitItem()` 函式並將傳回的 `Article` 物件新增到可變清單中。
5. 呼叫 `awaitComplete()` 函式以驗證 flow 是否成功完成。
6. 使用 `assertEquals()` 函式將收集到的物件與 `ArticlesFakeDataResults.expectedSequentialList.list` 進行比較。
7. 依照 IDE 的建議匯入必要的符號。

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

若要實作 `test observeArticlesLoading Duration()` 測試：

1. 從 `kotlin.time` 套件匯入 `measureTime()` 函式。
2. 在 `testScheduler.timeSource.measureTime()` 區塊內收集 flow，並儲存其傳回的 `Duration`。
3. 傳入 `MockBlogService` 呼叫 `observeArticlesLoading()` 函式，然後對傳回的 flow 呼叫 `.test()` 擴充函式。
4. 搭配 `ArticlesFakeData.getArticles().size` 使用 `repeat()` 函式，並在每次反覆運算期間呼叫 `awaitItem()` 函式。
5. 呼叫 `awaitComplete()` 函式以驗證 flow 是否成功完成。
6. 使用 `assertEquals()` 函式將持續時間與 `ArticlesFakeDataResults.expectedSequentialList.duration` 進行比較。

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

### 測試你的實作 {id="test-your-implementation"}

如果你完成了選用的編寫測試練習，請執行 `desktop-client/src/jvmTest/.../articles/exercises/SequentialTest.kt` 檔案中的測試。
否則，請執行 `desktop-client/src/jvmTest/.../articles/tasks/Task4ProgressKtTest.kt` 檔案中提供的測試。

這些測試使用 [Turbine 程式庫](https://github.com/cashapp/turbine) 來收集並檢查 flow 發射的內容。
它們會檢查 `observeArticlesLoading()` 函式是否：

* 依序發射預期的 `Article` 物件。
* 在發射所有物件後完成。
* 花費預期的循序載入時間。

測試使用的是虛擬時間，因此你不需要等待模擬的延遲。

在教學的下一個部分中，你將使用 `channelFlow()` 來並行載入留言，並在每個 `Article` 物件可用時立即將其發射。

## 下一步 {id="next-step"}

<list columns="2" id="tour-nav">
  <li>
    <a as="button" href="coroutines-tutorial-cancel-coroutines.md" mode="outline" icon="arrow-left" icon-position="left">上一步</a>
  </li>
  <li>
    <a as="button" href="coroutines-tutorial-channelflow.md" mode="classic" icon="arrow-right" icon-position="right">下一步</a>
  </li>
</list>