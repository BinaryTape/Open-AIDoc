<contribute-url>https://github.com/Kotlin/kotlinx.coroutines/edit/master/docs/topics/</contribute-url> <show-structure depth="2"/>

[//]: # (title: 使用 channelFlow 並行發送值 – 教學)

<web-summary>Kotlin 協同程式與 Flow 教學的第五部分，您將在此學習如何使用 channelFlow() 並行發送值。</web-summary>

在教學的前一部分中，您使用 flow 在文章評論載入時顯示文章。
然而，應用程式仍然是一次為一篇文章請求評論。

在這一部分中，您將使用 `channelFlow()` 並行載入文章的評論。
如此一來，應用程式就可以在每篇文章的評論準備就緒時，立即顯示該 `Article` 物件。

## 使用 `channelFlow()` 函式並行發送值 {id="emit-values-concurrently-with-the-channelflow-function"}

對於從單個協同程式循序發送值的 flow 而言，`flow()` 建構函式既簡單又有效率。
若要從多個協同程式並行產生值，請使用 [`channelFlow()`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines.flow/channel-flow.html) 建構函式。

與 `flow()` 類似，`channelFlow()` 會建立一個冷（cold）flow，但它使用 [_channel_](channels.md) 來從多個協同程式傳送值。
其區塊提供了一個用於啟動子協同程式的 `CoroutineScope`，以及一個用於從中傳送值的 [`SendChannel`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines.channels/-send-channel/)。

在 `channelFlow()` 區塊內部：

* 使用 `.launch()` 協同程式建構函式來啟動子協同程式。
* 使用 [`send()`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines.channels/-send-channel/send.html) 函式代替 `emit()` 來產生值。

例如，以下函式啟動了兩個向同一個 flow 傳送值的子協同程式：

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

由於子協同程式是並行執行的，因此收集器接收其值的順序無法保證。

### 任務 – 實作並行進度回報 {id="task-implement-concurrent-progress-reporting"}

開啟 `desktop-client/src/jvmMain/.../articles/tasks/Task5AsyncProgress.kt` 檔案。
它包含帶有 `TODO()` 占位符號的 `observeArticlesConcurrently()` 函式：

```kotlin
// 任務：使用 flow 實作並行載入評論
fun observeArticlesConcurrently(service: BlogService): Flow<Article> {
    TODO()
}
```

實作該函式以使其：

* 請求可用文章清單。
* 為每個 `ArticleInfo` 物件啟動一個子協同程式。
* 並行載入文章的評論。
* 在評論載入完成時傳送每個產生的 `Article` 物件。

#### 並行進度回報提示 {initial-collapse-state="collapsed" collapsible="true" id="concurrent-progress-tip"}

使用 `channelFlow()` 函式建立 flow。
在其區塊內，使用 `for` 迴圈為每個 `ArticleInfo` 物件啟動一個子協同程式：

```kotlin
for (articleInfo in list) {
    launch {
        send(/* 建立 Article 物件 */)
    }
}
```

每個子協同程式都可以呼叫掛起函式 `getComments()` 並獨立傳送產生的 `Article` 物件。

#### 並行進度回報解答 {initial-collapse-state="collapsed" collapsible="true" id="concurrent-progress-solution"}

1. 使用 `channelFlow()` 建構函式建立 flow。
2. 呼叫 `getArticleInfoList()` 函式並儲存回傳的清單。
3. 使用 `for` 迴圈處理每個 `ArticleInfo` 物件。
4. 對於每個物件，呼叫 `.launch()` 協同程式建構函式以啟動載入其評論的子協同程式。
5. 在每個子協同程式中：
    * 呼叫 `getComments()` 函式。
    * 根據文章資訊與評論建立 `Article` 物件。
    * 使用 `send()` 函式傳送 `Article` 物件。

```kotlin
// 任務：使用 flow 實作並行載入評論
fun observeArticlesConcurrently(service: BlogService): Flow<Article> = channelFlow {
    val list = service.getArticleInfoList()
    for (articleInfo in list) {
        launch {
            send(Article(articleInfo, service.getComments(articleInfo)))
        }
    }
}
```

每個 `.launch()` 呼叫都會啟動一個子協同程式來請求單篇文章的評論。
在 `getComments()` 函式回傳評論後，協同程式會建立並傳送相應的 `Article` 物件。

### 觀察並行進度 {id="observe-concurrent-progress"}

執行應用程式，從 **Loading Mode** 選單中選取 **CONCURRENT_WITH_PROGRESS**，然後點擊 **Load comments**。

在此模式下，`ArticlesViewModel.loadComments()` 函式會呼叫 `observeArticlesConcurrently()`，並將回傳的 `Flow<Article>` 傳遞給 `updateResultsWithProgress()`：

```kotlin
CONCURRENT_WITH_PROGRESS -> {
    val articleFlow = observeArticlesConcurrently(service)
    updateResultsWithProgress(articleFlow, startTime)
}
```

`updateResultsWithProgress()` 函式收集該 flow，進而啟動 `channelFlow()` 區塊及其子協同程式。

子協同程式並行請求評論，並在每篇文章的評論可用時傳送 `Article` 物件。
應用程式在收到每個物件後會更新顯示的文章清單。

載入大約需要兩秒鐘，文章會逐步顯示。
由於評論請求所需的時間不同，顯示文章的順序無法保證。

![channelFlow 並行載入評論時文章逐步顯示](concurrent-channelflow-loading.png){width="700"}

### 選用任務 – 為並行載入建立測試 {initial-collapse-state="collapsed" collapsible="true" id="concurrent-loading-tests-exercise"}

本練習建立在教學[前一部分](coroutines-tutorial-loading-progress-with-flow.md)的選用編寫測試練習之上。
與先前的練習一樣，使用具備相同測試結構的 Turbine 程式庫，使用 `.test()`、`awaitItem()`、`awaitComplete()`、`runTest()` 和 `.measureTime()`。

> 作為一種更簡單的方法，您可以在 flow 上呼叫 [`.toSet()`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines.flow/to-set.html)
> 擴充函式，直接將其值收集到一個 set 中。
>
{style="tip"}

與循序載入不同，並行載入無法保證 flow 發送其值的順序。
若要在不要求特定順序的情況下驗證結果，請在比較之前使用 [`.toSet()`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.collections/to-set.html) 擴充函式將預期與收集到的清單轉換為 set。

與之前一樣，您可以使用 `testScheduler.timeSource.measureTime()` 函式來測量經過的虛擬時間。
它會回傳一個 `Duration`，因此您可以直接將其與 `ArticlesFakeDataResults.expectedConcurrentList.duration` 進行比較。

若要驗證經過的時間未超過預期的上限，請使用 [`assertTrue()`](https://kotlinlang.org/api/core/kotlin-test/kotlin.test/assert-true.html) 函式。

開啟 `desktop-client/src/jvmTest/.../articles/exercises/AsyncProgressTurbineTest.kt` 檔案。
它包含以下帶有 `TODO()` 占位符號的測試函式：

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

實作測試以使：

* `test observeArticlesConcurrently Result()` 函式驗證 `observeArticlesConcurrently()` 發送了所有預期的 `Article` 物件，無論其順序為何。
* `test observeArticlesConcurrently Duration()` 函式驗證收集 flow 在預期的並行載入時間內完成。

將 `MockBlogService` 物件傳遞給 `observeArticlesConcurrently()` 函式。
使用以下測試資料：

* `ArticlesFakeDataResults.expectedConcurrentList.list` 包含預期的 `Article` 物件。
* `ArticlesFakeDataResults.expectedConcurrentList.duration` 包含載入時間的上限。
* `ArticlesFakeData.getArticles().size` 提供要從 flow 中擷取的值數量。

#### 並行載入測試解答 {initial-collapse-state="collapsed" collapsible="true" id="concurrent-loading-tests-solution"}

針對 `test observeArticlesConcurrently Result()` 函式：

1. 建立一個可變清單來儲存發送的 `Article` 物件。
2. 使用 `MockBlogService` 呼叫 `observeArticlesConcurrently()` 函式，然後在回傳的 flow 上呼叫 `.test()` 擴充函式。
3. 配合 `ArticlesFakeData.getArticles().size` 使用 `repeat()` 函式。
4. 在每次反覆運算中，呼叫 `awaitItem()` 函式並將回傳的 `Article` 物件新增到可變清單中。
5. 呼叫 `awaitComplete()` 函式以驗證 flow 成功完成。
6. 使用 `.toSet()` 擴充函式將預期與收集到的清單轉換為 set。
7. 使用 `assertEquals()` 函式比較這些 set。
8. 遵循 IDE 的建議匯入必要的符號。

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

若要實作 `test observeArticlesConcurrently Duration()` 測試：

1. 在 `testScheduler.timeSource.measureTime()` 區塊內收集 flow，並儲存其回傳的 `Duration`。
2. 使用 `MockBlogService` 呼叫 `observeArticlesConcurrently()` 函式，然後在回傳的 flow 上呼叫 `.test()` 擴充函式。
3. 配合 `ArticlesFakeData.getArticles().size` 使用 `repeat()` 函式，並在每次反覆運算中呼叫 `awaitItem()` 函式。
4. 呼叫 `awaitComplete()` 函式以驗證 flow 成功完成。
5. 將 `ArticlesFakeDataResults.expectedConcurrentList.duration` 儲存為預期上限。
6. 使用 `assertTrue()` 函式驗證經過的時間未超過預期上限。
7. 從 `kotlin.test` 匯入 `assertTrue()` 函式，並從 `kotlin.time` 匯入 `.measureTime()` 函式。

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

### 測試您的實作 {id="test-your-implementation"}

如果您完成了選用的編寫測試練習，請執行 `desktop-client/src/jvmTest/.../articles/exercises/AsyncProgressTurbineTest.kt` 檔案中的測試。
否則，請執行 `desktop-client/src/jvmTest/.../articles/tasks/Task5AsyncProgressKtTest.kt` 檔案中的測試。

這些測試使用 Turbine 程式庫來收集 flow 並檢查 `observeArticlesConcurrently()` 函式是否：

* 發送所有預期的 `Article` 物件，無論其順序為何。
* 在傳送所有物件後完成。
* 在預期的並行載入時間內完成。

結果測試比較的是 set 而非清單，因為並行載入無法保證發送物件的順序。

在教學的下一部分中，您將處理當請求因網路不穩定而失敗時的例外情況。

## 下一步 {id="next-step"}

<list columns="2" id="tour-nav">
  <li>
    <a as="button" href="coroutines-tutorial-loading-progress-with-flow.md" mode="outline" icon="arrow-left" icon-position="left">上一步</a>
  </li>
  <li>
    <a as="button" href="coroutines-tutorial-exceptions.md" mode="classic" icon="arrow-right" icon-position="right">下一步</a>
  </li>
</list>