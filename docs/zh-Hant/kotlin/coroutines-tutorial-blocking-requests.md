<contribute-url>https://github.com/Kotlin/kotlinx.coroutines/edit/master/docs/topics/</contribute-url>
<show-structure depth="2"/>

[//]: # (title: 以掛起函式取代阻塞呼叫 – 教學)

<web-summary>Kotlin 協同程式與 Flow 教學的第一部分，你將在此了解阻塞呼叫與掛起函式之間的差異。</web-summary>

在本教學的這個部分中，你將實作兩種載入文章及其留言的策略。
首先，你將從負責更新介面和處理使用者輸入的執行緒（也稱為 _UI 執行緒_）同步發送請求。

你將觀察阻塞此執行緒如何對應用程式產生負面影響。
接著，你將使用掛起函式發送相同的請求，使應用程式在等待資料時仍能保持回應。

## 探索載入文章任務 {id="explore-the-article-loading-task"}

開啟 `desktop-client/src/jvmMain/kotlin/org/example/articles/tasks/Task1BlockVsSuspend.kt` 檔案。
它包含兩個帶有 `TODO()` 占位符號的 `loadArticles()` 函式：

```kotlin
fun loadArticles(serviceBlocking: BlogServiceBlocking): List<Article> {
    TODO()
}

suspend fun loadArticles(service: BlogService): List<Article> {
    TODO()
}
```

應用程式會根據所選的載入模式叫用對應的 `loadArticles()` 函式：

* **BLOCKING** 會叫用帶有 `BlogServiceBlocking` 參數的函式。
* **SUSPENDING** 會叫用帶有 `BlogService` 參數的掛起函式。

> 該檔案還包含 `main0()` 與 `main()` 函式，但你不需要使用它們來執行應用程式。
> 請改為[執行 **Articles** 應用程式](coroutines-and-flows-tutorial.md#run-the-application)。
>
{style="note"}

`loadArticles()` 函式會建立並傳回 `Article` 資料類別的執行個體。
每個執行個體結合了一個 `ArticleInfo` 物件與 `Comment` 資料類別的執行個體清單。
這些資料類別宣告於下列檔案中：

* `shared/src/main/kotlin/org/example/blog/ArticleInfo.kt` 檔案包含：
    * `ArticleInfo`：儲存文章的 ID、作者與標題。
    * `Comment`：儲存留言的作者與內容。
* `desktop-client/src/jvmMain/kotlin/org/example/articles/model/Article.kt` 檔案包含 `Article` 資料類別，該類別結合了 `ArticleInfo` 物件及其留言：`Article(info: ArticleInfo, comments: List<Comment>)`。

## 阻塞請求 {id="blocking-requests"}

當應用程式必須等待某項操作完成才能處理其他工作時，可能會變得無法回應。

在 JVM 上，應用程式使用執行緒來執行工作。
如果負責處理使用者互動的執行緒必須等待某項操作完成，這段期間它就無法處理其他工作。
以這種方式導致執行緒等待的操作稱為_阻塞操作_。

`network/BlogServiceBlocking.kt` 檔案中的 `BlogServiceBlocking` 類別使用來自 [Retrofit](https://github.com/lysine-dev/retrofit) 程式庫的阻塞 API 來執行 HTTP 請求。

對於阻塞實作，你將使用下列函式：

* `getArticleInfoList()`：請求可用文章的清單。
* `getComments(articleInfo: ArticleInfo)`：請求指定 `ArticleInfo` 的留言。

例如，其 `getArticleInfoList()` 函式包含下列程式碼：

```kotlin
fun getArticleInfoList(): List<ArticleInfo> {
    log("Started loading articles (blocking)")
    return retrofitService.getArticlesCall()
        .execute()
        .body()
        .orEmpty()
        .also {
            log("Loaded articles (blocking)")
        }
}
```

`getArticlesCall()` 函式準備一個 HTTP 請求。
`execute()` 函式發送該請求並阻塞當前執行緒，直到伺服器傳回回應。

### 任務 – 實作阻塞函式 {id="task-implement-the-blocking-function"}

在 `Task1BlockVsSuspend.kt` 檔案中，找到以下 `TODO()` 占位符號函式：

```kotlin
fun loadArticles(serviceBlocking: BlogServiceBlocking): List<Article> {
    TODO()
}
```

> 在實作函式之前，開啟 `desktop-client/src/jvmMain/.../articles/network/BlogServiceBlocking.kt` 並檢查可用於載入文章與留言的函式。
> 
{style="tip"}

將 `TODO()` 占位符號替換為符合以下動作的程式碼：

* 載入可用的 `ArticleInfo` 物件。
* 載入每篇文章的留言。
* 將每個 `ArticleInfo` 物件與其留言結合。
* 傳回產生的 `Article` 物件。

#### 阻塞函式的解決方案 {initial-collapse-state="collapsed" collapsible="true" id="blocking-function-solution"}

1. 呼叫 `getArticleInfoList()` 函式並儲存傳回的清單。
2. 使用 [`.map()`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.collections/map.html) 擴充函式處理每個 `ArticleInfo` 物件：
    * 呼叫 `getComments()` 函式載入其留言。
    * 將 `ArticleInfo` 物件與其留言組合成 `Article` 物件。
3. 傳回由 `.map()` 產生的清單。

```kotlin
fun loadArticles(serviceBlocking: BlogServiceBlocking): List<Article> {
    val articleInfoList = serviceBlocking.getArticleInfoList()
    return articleInfoList.map { articleInfo: ArticleInfo ->
        Article(
            articleInfo,
            serviceBlocking.getComments(articleInfo)
        )
    }
}
```

### 觀察阻塞行為 {id="observe-the-blocking-behavior"}

[執行應用程式](coroutines-and-flows-tutorial.md#run-the-application)，從 **Loading Mode** 下拉式功能表中選取 **BLOCKING**，然後點擊 **Load comments**。

為了模擬真實世界的網路延遲，本機伺服器會將每個留言請求的回應延遲 0.25 到 2 秒。
阻塞實作一次只載入一篇文章的留言，因此這些延遲累計可達約 10 秒。

應用程式會在 UI 執行緒上叫用阻塞的 `loadArticles()` 函式。
為了載入文章與留言，`BlogServiceBlocking` 會針對每個 HTTP 請求叫用 Retrofit 的 `execute()` 函式。
在 `loadArticles()` 傳回之前，UI 執行緒無法更新視窗或處理輸入。
結果，旋轉的 Emoji 會停止轉動，且應用程式在所有文章與留言載入完成前都會保持未回應狀態。
透過這種行為，你可以清楚了解為什麼阻塞操作不適合 UI 執行緒，以及為什麼在實際應用程式中載入資料需要不同的做法。

![執行阻塞函式的結果](blocking-function.png){width="700"}

## 掛起函式 {id="suspending-functions"}

作為替代方案，Kotlin 提供了[_掛起函式_](coroutines-basics.md#suspending-functions)，它們可以在_掛起點_暫停而不會阻塞執行緒，並在稍後從該點繼續執行。
你只能從另一個掛起函式中呼叫掛起函式。

若要宣告掛起函式，請使用 `suspend` 關鍵字：

```kotlin
suspend fun suspendableComputation() { /* ... */ }
```

`network/BlogService.kt` 檔案中的 `BlogService` 介面將 `getArticleInfoList()` 與 `getComments()` 宣告為掛起函式。
私有的 `BlogServiceImpl` 類別使用 Ktor 實作這些函式，例如在 `getArticleInfoList()` 函式中：

```kotlin
override suspend fun getArticleInfoList(): List<ArticleInfo> {
    log("Started loading articles")
    return client.get(articlesEndpoint)
        .body<List<ArticleInfo>>()
        .also {
            log("Loaded articles")
        }
}
```

Ktor 的掛起擴充函式 [`.get()`](https://api.ktor.io/ktor-client-core/io.ktor.client.request/get.html) 會發送 HTTP 請求。
在等待回應時，`getArticleInfoList()` 函式可以掛起其執行而不阻塞執行緒。
當伺服器傳回回應時，該函式會繼續執行。

僅有 `suspend` 關鍵字本身並不會讓阻塞程式碼變成非阻塞。
它將函式宣告為掛起函式，從而允許該函式呼叫其他掛起函式。
因為 `getArticleInfoList()` 與 `getComments()` 是掛起函式，所以第二個 `loadArticles()` 函式也使用了 `suspend` 關鍵字。

### 協同程式 {id="coroutines"}

[_協同程式_](coroutines-overview.md)是一種可掛起的運算，能夠暫停與恢復執行。
在 JVM 上，協同程式執行於執行緒之上，並且可以被掛起。
當協同程式被掛起時，對應的運算會暫停、從執行緒中移除，並儲存在記憶體中。
與此同時，該執行緒可以自由執行其他任務：

![掛起協同程式](suspension-process.gif){width="700"}

新的協同程式是在 [`CoroutineScope`](coroutines-basics.md#coroutine-scope-and-structured-concurrency) 中啟動。
`CoroutineScope` 定義了其協同程式執行的上下文，並管理它們的生命週期。

若要啟動協同程式，請使用[_協同程式建構函式_](coroutines-basics.md#coroutine-builder-functions)，例如
[`.launch()`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines/launch.html)。
`.launch()` 建構函式接受一個掛起 Lambda，其中包含新協同程式的程式碼。
在這個 Lambda 內，你可以呼叫掛起函式。

在此專案中，`loadingScope` 是用於載入文章的 `CoroutineScope`。
每次你點擊 **Load comments** 時，`desktop-client/src/jvmMain/.../articles/ui/ArticlesViewModel.kt` 檔案中的 `ArticlesViewModel.loadComments()` 函式都會呼叫
`.launch()` 協同程式建構函式，並在其中執行所選的載入模式：

```kotlin
loadingJob = loadingScope.launch(coroutineExceptionHandler) {
    when (loadingMode) {
        BLOCKING -> {
            val articleList = loadArticles(blockingService)
            // ...
        }

        SUSPENDING -> {
            val articleList = loadArticles(service)
            // ...
        }

        // ...
    }
}
```

因為 `.launch()` 接受掛起 Lambda，所以它可以呼叫掛起函式 `loadArticles(service)`。

### 任務 — 實作掛起函式 {id="task-implement-the-suspending-function"}

在 `Task1BlockVsSuspend.kt` 檔案中，替換下列函式中的 `TODO()` 占位符號：

```kotlin
suspend fun loadArticles(service: BlogService): List<Article> {
    TODO()
}
```

> 在實作函式之前，開啟 `desktop-client/src/jvmMain/.../articles/network/BlogService.kt` 檔案，並檢查可用於載入文章與留言的掛起函式。
> 
{style="tip"}

使用與阻塞實作相同的載入流程，將 `TODO()` 占位符號替換為符合以下動作的程式碼：

* 載入可用的 `ArticleInfo` 物件。
* 載入每篇文章的留言。
* 將每個 `ArticleInfo` 物件與其留言結合。
* 傳回產生的 `Article` 物件。

#### 掛起函式的解決方案 {initial-collapse-state="collapsed" collapsible="true" id="suspending-function-solution"}

1. 呼叫掛起函式 `getArticleInfoList()` 並儲存傳回的清單。
2. 使用 `.map()` 擴充函式處理每個 `ArticleInfo` 物件：
   * 呼叫掛起函式 `getComments()` 載入其留言。
   * 將 `ArticleInfo` 物件與其留言組合成 `Article` 物件。
3. 傳回由 `.map()` 產生的清單。

```kotlin
suspend fun loadArticles(service: BlogService): List<Article> {
    val articleInfoList = service.getArticleInfoList()
    return articleInfoList.map { articleInfo: ArticleInfo ->
        Article(
            articleInfo,
            service.getComments(articleInfo)
        )
    }
}
```

### 觀察掛起行為 {id="observe-the-suspending-behavior"}

執行應用程式，從 **Loading Mode** 下拉式功能表中選取 **SUSPENDING**，然後點擊 **Load comments**。

儘管掛起函式 `loadArticles()` 遵循與阻塞版本相同的載入邏輯，但它在等待回應時不會阻塞 UI 執行緒。
其對 `getArticleInfoList()` 與 `getComments()` 的呼叫可以掛起，從而讓應用程式保持回應。
你可以在應用程式中看到這一點：在載入文章與留言時，Emoji 會繼續旋轉。
載入仍需大約 10 秒，因為應用程式是循序請求留言，一次處理一篇文章。

![觀察掛起載入模式](suspending-loading.png){width="700"}

## 測試你的實作 {id="test-your-implementation"}

執行 `desktop-client/src/jvmTest/.../articles/tasks/Task1BlockVsSuspendKtTest.kt` 檔案中的測試。

在 IntelliJ IDEA 中，點擊測試類別宣告旁邊欄中的 **Run** 圖示。

> 若要了解更多資訊，請參閱[執行測試](jvm-test-using-junit.md#run-tests)。
>
{style="tip"}

這些測試會檢查掛起函式 `loadArticles()` 是否傳回預期的 `Article` 物件並循序載入其留言。
它們使用虛擬時間，因此你不需要等待模擬的延遲。

恭喜！你已完成本教學的第一部分。

透過改用基於掛起函式的實作，你在未改變載入邏輯的情況下釋放了 UI 執行緒，使其能執行其他有意義的工作。

在教學的下一部分中，你將並行發送留言請求以減少總載入時間。

## 下一步 {id="next-step"}

<list columns="2" id="tour-nav">
  <li>
    <a as="button" href="coroutines-and-flows-tutorial.md" mode="outline" icon="arrow-left" icon-position="left">上一步</a>
  </li>
  <li>
    <a as="button" href="coroutines-tutorial-concurrent-loading.md" mode="classic" icon="arrow-right" icon-position="right">下一步</a>
  </li>
</list>