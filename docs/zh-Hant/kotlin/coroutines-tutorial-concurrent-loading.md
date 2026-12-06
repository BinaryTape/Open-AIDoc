<contribute-url>https://github.com/Kotlin/kotlinx.coroutines/edit/master/docs/topics/</contribute-url>

[//]: # (title: 並行載入 – 教學)

<web-summary>Kotlin 協同程式與 Flow 教學的第二部分，在此部分中你將學習如何使用協同程式並行載入資料。</web-summary>

在上一部分中，你在載入文章時保持了應用程式的回應性，但評論請求仍然是一次執行一個。

協同程式可以與其他協同程式並行執行，並且有可能以平行方式執行。
在本教學的這個部分中，你將使用多個協同程式來並行請求評論，以縮短總載入時間。

## 並行協同程式 {id="concurrent-coroutines"}

當一個操作可以在另一個操作完成之前開始時，這兩個操作即為並行執行。
在 JVM 上，協同程式可以在同一個執行緒上並行執行。
當一個協同程式暫停（suspend）時，它會停止使用該執行緒，直到它可以繼續執行為止，從而允許另一個協同程式在該執行緒上執行。

![兩個協同程式與其他工作共享單一執行緒。每個協同程式啟動、暫停並在稍後恢復，允許執行緒在此期間執行其他工作。](concurrent-coroutines.svg){width="700"}

為了並行載入評論，你將編寫的實作會為 `getArticleInfoList()` 函式傳回的每個 `ArticleInfo` 物件啟動一個單獨的協同程式。
每個協同程式都會呼叫 `getComments(articleInfo)` 函式來請求該文章的評論。
當一個協同程式在等待回應而暫停時，UI 執行緒可以執行另一個協同程式，並排程下一個 HTTP 請求進行執行。

這使得多個 HTTP 請求可以同時保持進行中，即使協同程式在 UI 執行緒上是一次執行一個。

## 協同程式作用域與結構化並行 {id="coroutine-scopes-and-structured-concurrency"}

當你啟動多個協同程式時，你需要一種將它們作為一個群組進行管理的方法。
_結構化並行_（Structured concurrency）的原則將每個子協同程式與啟動它的作用域連接起來，因此你可以將它們一起管理。

你可以使用 [`coroutineScope()`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines/coroutine-scope.html) 協同程式建構器函式來建立一個 `CoroutineScope`。
該函式接受一個掛起 Lambda，並將建立的 `CoroutineScope` 作為 [Lambda 的接收者](lambdas.md#function-literals-with-receiver)，讓你在該作用域中啟動子協同程式。

例如，以下函式在此作用域上呼叫了兩次 [`.launch()`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines/launch.html) 協同程式建構器函式，以啟動兩個子協同程式。
每個子協同程式呼叫 [`delay()`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines/delay.html) 函式，該函式會將子協同程式暫停指定的 `Duration`，而不會阻塞執行緒。
若要以秒為單位表示持續時間，請從 `kotlin.time` 套件匯入 `seconds` 擴充屬性：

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

第一個子協同程式會恢復並印出 `Hello`，隨後第二個子協同程式才會恢復並印出 `World`。
`printMessages()` 函式僅在兩個子協同程式都完成後才會返回。

## 協同程式的傳回值 {id="return-values-from-coroutines"}

除了 `.launch()` 協同程式建構器函式之外，你還可以使用 [`.async()`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines/async.html) 函式來啟動協同程式。

由於它們都是 `CoroutineScope` 上的擴充函式，因此你可以在 `coroutineScope()` 區塊中呼叫任一函式來啟動子協同程式。

每個函式都有不同的用途：

* 當協同程式不需要產生結果時，請使用 `.launch()`。它會傳回一個代表該協同程式的 [`Job`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines/-job/) 控制代碼。
* 當協同程式需要產生結果時，請使用 `.async()`。它會傳回一個 [`Deferred`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines/-deferred/) 控制代碼，代表在協同程式完成時可用的結果。

若要擷取使用 `.async()` 函式啟動的協同程式的結果，請使用 [`await()`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines/await.html) 函式。
如果結果尚不可用，`await()` 函式會暫停，直到協同程式完成並傳回結果：

```kotlin
suspend fun calculateAnswer(): Int = coroutineScope {
    val deferredAnswer: Deferred<Int> = async {
        6 * 7
    }

    deferredAnswer.await()
}
```

你也可以使用 [`.awaitAll()`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines/await-all.html) 擴充函式從多個 `Deferred` 控制代碼擷取結果。
`.awaitAll()` 函式會暫停，直到所有協同程式完成，並將它們的結果作為清單傳回：

```kotlin
suspend fun calculateAnswers(): List<Int> = coroutineScope {
    val deferredAnswers: List<Deferred<Int>> = listOf(
        async { 6 * 7 },
        async { 7 * 8 }
    )

    deferredAnswers.awaitAll()
}
```

### 任務 – 實作並行載入 {id="task-implement-concurrent-loading"}

開啟 `desktop-client/src/jvmMain/.../articles/tasks/Task2SequentialVsAsynchronous.kt` 檔案。

其中包含帶有 `TODO()` 占位符號的 `loadArticlesConcurrently()` 函式：

```kotlin
// Task: Implement concurrent loading of articles
suspend fun loadArticlesConcurrently(service: BlogService): List<Article> = coroutineScope {
    TODO()
}
```

透過改寫 `Task1BlockVsSuspend.kt` 檔案中的掛起函式 `loadArticles()` 來實作此函式。
並行載入不同 `ArticleInfo` 物件的評論，並在所有 HTTP 請求完成後傳回產生的 `Article` 物件。

#### 並行載入提示 {initial-collapse-state="collapsed" collapsible="true" id="concurrent-loading-tip"}

`loadArticlesConcurrently()` 函式已經透過 `coroutineScope()` 函式建立了一個 `CoroutineScope`。
將掛起函式 `loadArticles()` 中的載入邏輯複製到其區塊中，然後使用 `.async()` 為每個 `ArticleInfo` 物件啟動一個子協同程式。

將你的解決方案建立在以下結構之上：

```kotlin
val deferredArticles: List<Deferred<Article>> = articleInfoList.map { article ->
    async {
        // Request the comments and create an Article object
    }
}
deferredArticles.awaitAll() // List<Article>
```

#### 並行載入解決方案 {initial-collapse-state="collapsed" collapsible="true" id="concurrent-loading-solution"}

以下是一個範例解決方案：

1. 呼叫 `getArticleInfoList()` 函式以請求可用的 `ArticleInfo` 物件。
2. 使用 `.map()` 擴充函式將每個 `ArticleInfo` 物件轉換為 `Deferred<Article>` 控制代碼：
    * 呼叫 `.async()` 函式以啟動子協同程式。
    * 在協同程式中，呼叫 `getComments()` 函式，並根據文章資訊與評論建立 `Article` 物件。
3. 在產生的 `Deferred<Article>` 控制代碼清單上呼叫 `.awaitAll()` 擴充函式。
4. 在所有子協同程式完成後，傳回由 `.awaitAll()` 產生的 `List<Article>`。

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

### 觀察並行載入 {id="observe-concurrent-loading"}

執行應用程式，從 **Loading Mode** 下拉式功能表中選取 **CONCURRENT**，然後點擊 **Load comments**。

應用程式會發送每個 HTTP 請求，而無需等待上一個回應。
當一個協同程式等待回應時，另一個協同程式可以為另一個 `ArticleInfo` 物件呼叫 `getComments()` 函式。

現在載入大約需要兩秒鐘，而不是十秒鐘。
由於請求是並行進行的，因此由最長的模擬延遲時間決定總載入時間，而不是所有延遲的總和。

![並行載入](concurrent-loading.png){width="700"}

### 測試你的實作 {id="test-your-implementation"}

執行 `desktop-client/src/jvmTest/.../articles/tasks/Task2SequentialVsAsynchronousKtTest.kt` 檔案中的測試。

這些測試會檢查 `loadArticlesConcurrently()` 函式是否傳回預期的 `Article` 物件。
它們還會檢查載入是否花費了兩秒鐘的虛擬時間，這與可能的最長模擬延遲時間相符。

在教學的下一部分中，你將探索結構化並行如何保持並行載入的可取消性。

## 下一步 {id="next-step"}

<list columns="2" id="tour-nav">
  <li>
    <a as="button" href="coroutines-tutorial-blocking-requests.md" mode="outline" icon="arrow-left" icon-position="left">上一步</a>
  </li>
  <li>
    <a as="button" href="coroutines-tutorial-cancel-coroutines.md" mode="classic" icon="arrow-right" icon-position="right">下一步</a>
  </li>
</list>