<contribute-url>https://github.com/Kotlin/kotlinx.coroutines/edit/master/docs/topics/</contribute-url>

[//]: # (title: 處理例外 – 教學)

<web-summary>Kotlin 協同程式與 Flow 教學的最後一部分，你將在此學習如何在協同程式與 Flow 中處理例外。</web-summary>

到目前為止你所實作的載入函式都假設每個 HTTP 請求都會成功。

在教學的這個部分中，你將從不穩定的網路請求文章與留言，並處理因不成功的回應所引起的例外。
你將探討例外如何在協同程式階層中傳播，以及如何保持各個獨立的載入嘗試互不影響。

## 在協同程式中處理例外 {id="handle-exceptions-in-coroutines"}

若要在協同程式中處理例外，請使用 [`try` 與 `catch` 區塊](exceptions.md#handle-exceptions-using-try-catch-blocks)。
將可能拋出例外的程式碼放在 `try` 區塊中，並在 `catch` 區塊中處理該例外。

以下是使用應用程式自訂的 `NetworkException` 的範例：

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

在這個範例中，`updateResultsWithFailures()` 會收集 `observeArticlesUnstable()` 所回傳的 flow。
如果該 flow 在收集過程中拋出 `NetworkException`，`catch` 區塊會透過印出其堆疊追蹤來進行處理。

此外，你可以使用 `finally` 區塊來編寫清理程式碼，它會在 `try` 區塊以及任何 `catch` 區塊之後執行。
無論 `try` 中的程式碼是正常完成、拋出例外，還是因為協同程式被取消而停止，這項清理工作都會執行。
若要了解更多資訊，請參閱 [The `finally` block](exceptions.md#the-finally-block)。

### 協同程式階層中的例外傳播 {id="exception-propagation-in-coroutine-hierarchies"}

在結構化並行中，協同程式會形成父協同程式與子協同程式的階層結構。
如果子協同程式沒有處理例外，該例外預設會傳播至其父協同程式，除非它是 `CancellationException`。
傳播的例外會取消父協同程式，進而取消其其他的子協同程式。
這可確保當某項操作需要所有子協同程式都成功時，不會繼續執行任何不必要的工作。

以下是子協同程式中拋出的例外傳播至其父協同程式的範例：

```kotlin
loadingScope.launch { // 父協同程式
    launch { // 第一個子協同程式
        delay(1.seconds)
        // 此訊息不會被印出，因為父協同程式
        // 取消了此子協同程式
        println("Coroutine completed")
    }

    launch { // 第二個子協同程式
        // 例外傳播至父協同程式並將其取消
        throw NetworkException("Loading articles was unsuccessful.")
    }
}
```

在此範例中，沒有 `catch` 區塊來處理子協同程式內部拋出的 `NetworkException`。
該例外會傳播至父協同程式並將其取消。

以下是相同的範例，但在第二個子協同程式內部處理了例外：

```kotlin
loadingScope.launch { // 父協同程式
    launch { // 第一個子協同程式
        delay(1.seconds)
        // 此訊息會被印出，因為
        // 父協同程式保持作用狀態
        println("Coroutine completed")
    }

    launch { // 第二個子協同程式
        try {
            throw NetworkException("Loading articles was unsuccessful.")
        } catch (e: NetworkException) {
            // 例外不會傳播至父協同程式
            e.printStackTrace()
        }
    }
}
```

在這個範例中，`catch` 區塊處理了例外，因此例外不會傳播，且父協同程式也不會被取消。
當應用程式需要繼續執行各個獨立的操作，並在即使其中一個操作失敗時仍能提供有用結果時，你可以使用此方法。

### 使用 `SupervisorJob` 隔離失敗 {id="isolate-failures-with-supervisorjob"}

子協同程式並不總是代表應該一起失敗的工作。
當它們代表獨立的操作時，某個子協同程式中的例外不應該取消父協同程式或影響其其他的子協同程式。

當子協同程式代表獨立的操作時，你可以使用 [`SupervisorJob`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines/-supervisor-job.html) 來代替一般的 `Job`。
與 `Job` 不同，`SupervisorJob` 不會在其中一個子協同程式失敗時被取消。
其他的子協同程式可以繼續執行，而且你可以在同一個協同程式作用域中啟動新的子協同程式。

> 取消 `SupervisorJob` 會取消其所有的子協同程式。
> 
{style="note"}

### 觀察失敗的載入嘗試 {id="observe-a-failed-loading-attempt"}

開啟 `desktop-client/src/jvmMain/.../articles/tasks/Task6Exceptions.kt` 檔案。

此檔案宣告了 `ArticleResult` 型別，用以表示載入單篇文章的結果：

```kotlin
sealed interface ArticleResult {
    data class Success(val article: Article) : ArticleResult
    data class Failure(val articleInfo: ArticleInfo, val exception: Throwable) : ArticleResult
}
```

一個 `Success` 物件包含已載入的 `Article` 物件。
一個 `Failure` 物件則包含文章資訊以及中斷請求的例外。

初始的 `observeArticlesUnstable()` 函式一次載入一篇文章的留言，且不處理例外：

```kotlin
fun observeArticlesUnstable(service: BlogService): Flow<ArticleResult> = flow {
    val articleInfoList = service.getArticleInfoListUnstable()
    articleInfoList.forEach { articleInfo ->
        val comments = service.getCommentsUnstable(articleInfo)
        emit(ArticleResult.Success(Article(articleInfo, comments)))
    }
}
```

執行應用程式，從 **Loading Mode** 下拉式功能表中選取 **UNSTABLE_NETWORK**，然後點擊 **Load comments**。

第一個不成功的回應會拋出 `NetworkException`，這會停止該次載入嘗試。
隨後應用程式會顯示 **Loading status: failed** 以及 **Loading failed: HTTP 500**。

`desktop-client/src/jvmMain/.../articles/ui/ArticlesViewModel.kt` 檔案中的 `loadingScope` 屬性目前使用的是一般的 `Job`：

```kotlin
private val loadingScope =
    CoroutineScope(Job(viewModelScope.coroutineContext.job) + Dispatchers.Main)
```

每次載入嘗試都在一個協同程式中執行，該協同程式的 `Job` 是此 `Job` 的子項。
來自第一個不成功回應的 `NetworkException` 會傳播至父 `Job` 並將其取消。

如果你再次點擊 **Load comments**，應用程式無法在 `loadingScope` 中執行另一次載入嘗試，因為其 `Job` 已經被取消。

### 任務 – 實作獨立的載入嘗試 {id="task-implement-independent-loading-attempts"}

開啟 `desktop-client/src/jvmMain/.../articles/ui/ArticlesViewModel.kt` 檔案並找到 `loadingScope` 屬性：

```kotlin
private val loadingScope =
    CoroutineScope(Job(viewModelScope.coroutineContext.job) + Dispatchers.Main)
```

更新此屬性，使某次載入嘗試所產生的例外不會取消 `loadingScope` 或阻止後續的嘗試執行。
同時，確保取消 `viewModelScope` 仍會取消 `loadingScope`。

#### 獨立載入嘗試的提示 {initial-collapse-state="collapsed" collapsible="true" id="independent-loading-tip"}

使用以 `viewModelScope.coroutineContext.job` 作為其父項的 `SupervisorJob`。

#### 獨立載入嘗試的解答 {initial-collapse-state="collapsed" collapsible="true" id="independent-loading-solution"}

將一般的 `Job` 替換為 `SupervisorJob`：

```kotlin
private val loadingScope =
    CoroutineScope(
        SupervisorJob(viewModelScope.coroutineContext.job) + Dispatchers.Main
    )
```

來自某次載入嘗試的例外不再會取消 `loadingScope`，因此應用程式可以啟動另一次嘗試。
如果 `viewModelScope` 被取消，取消操作仍會傳播至 `loadingScope` 及其子協同程式。

### 觀察獨立的載入嘗試 {id="observe-independent-loading-attempts"}

再次執行應用程式，選取 **UNSTABLE_NETWORK**，然後點擊 **Load comments**。

`observeArticlesUnstable()` 函式仍然不處理例外，因此不成功的回應會導致該次載入嘗試失敗。

[`CoroutineExceptionHandler`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines/-coroutine-exception-handler/)
會處理協同程式無法傳播給父項的例外。
在此處，應用程式將 `CoroutineExceptionHandler` 傳遞給 `.launch()`，因為 `SupervisorJob` 不會處理來自其子協同程式的例外。
該處理常式會接收 `NetworkException` 並更新載入狀態。

然而，該例外不再會取消 `loadingScope`。
如果你再次點擊 **Load comments**，應用程式會在新的協同程式中啟動另一次載入嘗試。

## 從不穩定的網路載入留言 {id="load-comments-from-an-unstable-network"}

到目前為止，單一不成功的留言請求就會終止整個載入嘗試。
讓我們分別處理這些失敗，以便其餘的請求可以繼續進行。

`desktop-client/src/jvmMain/.../articles/network/BlogService.kt` 檔案宣告了 `getArticleInfoListUnstable()`
與 `getCommentsUnstable()` 掛起函式，用於在模擬網路失敗的情況下請求資料：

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

每個函式都會發送一個有 30% 機率回傳不成功回應的 HTTP 請求。
當回應不成功時，共用的 `throwIfUnsuccessful()` 函式會拋出 `NetworkException`：

```kotlin
private fun HttpResponse.throwIfUnsuccessful(failureLog: String) {
    if (!status.isSuccess()) {
        log(failureLog)
        throw NetworkException("HTTP ${status.value}")
    }
}
```

同一個檔案宣告了這個例外型別：

```kotlin
class NetworkException(message: String) : Exception(message)
```

`getArticleInfoListUnstable()` 呼叫會在任何留言請求之前執行。
如果它拋出 `NetworkException`，該例外會從 flow 中傳播出來並停止該次載入嘗試。
初始的 `observeArticlesUnstable()` 函式也會讓來自各個留言請求的例外向外傳播。
結果，即使其餘文章的留言仍可載入，單一不成功的留言回應也會終止整個載入嘗試。

留言請求彼此是獨立的，因此在下一個任務中，你將分別處理每個失敗。

### 任務 – 實作從不穩定網路載入文章 {id="task-implement-article-loading-from-an-unstable-network"}

再次開啟 `desktop-client/src/jvmMain/.../articles/tasks/Task6Exceptions.kt` 檔案。
它包含以下 `observeArticlesUnstable()` 函式：

```kotlin
fun observeArticlesUnstable(service: BlogService): Flow<ArticleResult> = flow {
    val articleInfoList = service.getArticleInfoListUnstable()
    articleInfoList.forEach { articleInfo ->
        val comments = service.getCommentsUnstable(articleInfo)
        emit(ArticleResult.Success(Article(articleInfo, comments)))
    }
}
```

更新此函式，使其：

* 使用 `getArticleInfoListUnstable()` 函式請求可用文章清單。
* 為每個 `ArticleInfo` 物件啟動一個子協同程式。
* 使用 `getCommentsUnstable()` 函式並行載入文章的留言。
* 當某篇文章的留言載入完成時，發送 `ArticleResult.Success` 物件。
* 當某篇文章的留言請求拋出 `NetworkException` 時，發送 `ArticleResult.Failure` 物件。

將 `getArticleInfoListUnstable()` 呼叫保留在 `try` 區塊之外，這樣它拋出的任何例外都會從 flow 中傳播出來並終止該次載入嘗試。

#### 從不穩定網路載入文章的提示 {initial-collapse-state="collapsed" collapsible="true" id="unstable-loading-tip"}

改編 `desktop-client/src/jvmMain/.../articles/tasks/Task5AsyncProgress.kt` 檔案中 `observeArticlesConcurrently()` 函式的 `channelFlow()` 結構。
在每個子協同程式中，對 `getCommentsUnstable()` 呼叫使用 `try` 區塊，並對 `NetworkException` 使用 `catch` 區塊：

```kotlin
launch {
    val result = try {
        /* 建立 ArticleResult.Success 物件 */
    } catch (exception: NetworkException) {
        /* 建立 ArticleResult.Failure 物件 */
    }
    send(result)
}
```

#### 從不穩定網路載入文章的解答 {initial-collapse-state="collapsed" collapsible="true" id="unstable-loading-solution"}

1. 使用 `channelFlow()` 建構函式建立 flow。
2. 呼叫 `getArticleInfoListUnstable()` 函式並儲存回傳的清單。
3. 使用 `.forEach()` 函式處理每個 `ArticleInfo` 物件。
4. 從 `kotlinx.coroutines` 套件匯入 `.launch()` 協同程式建構函式。
5. 針對每個物件，呼叫 `.launch()` 協同程式建構函式啟動一個子協同程式來載入其留言。
6. 在每個子協同程式中：
    * 在 `try` 區塊中呼叫 `getCommentsUnstable()` 函式，並根據文章資訊與留言建立 `ArticleResult.Success` 物件。
    * 在 `catch` 區塊中根據文章資訊與例外建立 `ArticleResult.Failure` 物件。
    * 使用 `send()` 函式發送結果。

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

`catch` 區塊會在子協同程式內部處理 `NetworkException`，因此該例外不會傳播到 `channelFlow()` 區塊或影響其他子協同程式。
由於 `getArticleInfoListUnstable()` 呼叫位於 try 區塊之外，
因此來自此呼叫的例外會從 flow 中傳播出來並停止該次載入嘗試。

### 觀察從不穩定網路進行的載入 {id="observe-loading-from-an-unstable-network"}

執行應用程式，從 **Loading Mode** 下拉式功能表中選取 **UNSTABLE_NETWORK**，然後點擊 **Load comments**。

應用程式會顯示每篇成功載入的文章，並以紅色列出失敗的留言請求。
失敗的留言請求不會中斷其餘請求，且當載入結束時，應用程式會顯示 **Loading status: completed with errors**。

![不穩定網路請求失敗後的文章清單，顯示已載入的文章並以紅色標示失敗的請求](unstable-network-failure.png){width="700"}

如果你再次點擊 **Load comments**，應用程式可以開始新的載入嘗試，因為先前的例外並未取消 `loadingScope`。

模擬的失敗是隨機的，因此載入嘗試也可能在沒有任何失敗請求的情況下完成，或者在一開始就失敗。

### 測試你的實作 {id="test-your-implementation"}

執行 `desktop-client/src/jvmTest/.../articles/tasks/Task6ExceptionsKtTest.kt` 檔案中的測試。

測試使用 Turbine 程式庫來收集 flow，並檢查 `observeArticlesUnstable()` 函式是否：

* 為每篇留言載入成功的文章發送 `ArticleResult.Success` 物件。
* 為每篇留言載入失敗的文章發送帶有 `NetworkException` 的 `ArticleResult.Failure` 物件。
* 在為每篇文章發送結果後完成。
* 在預期的並行載入時間內完成。
* 在文章清單請求失敗時傳播 `NetworkException`。

測試使用 `UnstableMockBlogService` 代替 `MockBlogService`，以模擬特定留言請求或文章清單請求的失敗。
這使得模擬的失敗具備可預測性，以便測試可以將結果與預期結果進行比對。

## 後續內容 {id="what-s-next"}

恭喜完成協同程式與 Flow 教學！

在此過程中，你探討了廣泛的協同程式概念，從掛起函式與並行協同程式，到結構化並行、取消、Flow 以及例外傳播。
你應用了這些概念來保持應用程式的回應性、並行載入留言、漸進式顯示結果，並處理不穩定的網路請求。

如果你對協同程式有任何疑問或回饋：

* **Kotlin Slack**：取得[邀請](https://surveys.jetbrains.com/s3/kotlin-slack-sign-up)並加入 [#coroutines](https://kotlinlang.slack.com/archives/C1CFAFJSK) 頻道。
* **Kotlin 問題追蹤器**：[回報新問題](https://youtrack.jetbrains.com/newIssue?project=KT)。

如果你想更深入了解協同程式，請探索以下主題：

* [協同程式基礎](coroutines-basics.md)
* [協同程式取消](coroutines-cancellation.md)
* [Flow](coroutines-flow.md)

<list id="tour-nav">
  <li>
    <a as="button" href="coroutines-tutorial-channelflow.md" mode="outline" icon="arrow-left" icon-position="left">上一步</a>
  </li>
</list>