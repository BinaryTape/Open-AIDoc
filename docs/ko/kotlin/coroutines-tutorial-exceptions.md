<contribute-url>https://github.com/Kotlin/kotlinx.coroutines/edit/master/docs/topics/</contribute-url>

[//]: # (title: 예외 처리 – 튜토리얼)

<web-summary>코루틴과 플로우에서 예외를 처리하는 방법을 배우는 Kotlin 코루틴 및 플로우 튜토리얼의 마지막 파트입니다.</web-summary>

지금까지 구현한 로딩 함수들은 모든 HTTP 요청이 성공한다고 가정했습니다.

이 튜토리얼 파트에서는 불안정한 네트워크에서 기사와 댓글을 요청하고, 실패한 응답으로 인해 발생하는 예외를 처리해 봅니다.
예외가 코루틴 계층 구조를 통해 어떻게 전파되는지, 그리고 서로 다른 로딩 시도를 독립적으로 유지하는 방법을 살펴봅니다.

## 코루틴에서 예외 처리하기 {id="handle-exceptions-in-coroutines"}

코루틴에서 예외를 처리하려면 [`try` 및 `catch` 블록](exceptions.md#handle-exceptions-using-try-catch-blocks)을 사용합니다.
예외를 던질 가능성이 있는 코드를 `try` 블록에 배치하고 `catch` 블록에서 예외를 처리합니다.

다음은 애플리케이션의 커스텀 `NetworkException`을 사용하는 예시입니다.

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

이 예제에서 `updateResultsWithFailures()`는 `observeArticlesUnstable()`이 반환한 플로우를 수집(collect)합니다.
수집 도중 플로우에서 `NetworkException`이 발생하면 `catch` 블록에서 스택 트레이스를 출력하여 처리합니다.

추가로, `try` 블록 및 모든 `catch` 블록 이후에 실행되는 정리(cleanup) 코드를 위해 `finally` 블록을 사용할 수 있습니다.
이 정리 작업은 `try`의 코드가 정상적으로 완료되거나, 예외를 던지거나, 코루틴이 취소되어 중단되는지에 관계없이 항상 실행됩니다.
자세한 내용은 [`finally` 블록](exceptions.md#the-finally-block)을 참고하세요.

### 코루틴 계층 구조에서의 예외 전파 {id="exception-propagation-in-coroutine-hierarchies"}

구조화된 동시성(Structured concurrency)을 통해 코루틴은 부모와 자식 코루틴의 계층 구조를 형성합니다.
자식 코루틴이 예외를 처리하지 않으면, `CancellationException`을 제외하고 해당 예외는 기본적으로 부모 코루틴으로 전파됩니다.
전파된 예외는 부모를 취소시키고, 부모는 다시 다른 자식 코루틴들을 취소합니다.
이를 통해 어떤 작업이 모든 자식 코루틴의 성공을 필요로 할 때 불필요한 작업이 계속 진행되지 않도록 보장합니다.

다음은 자식 코루틴에서 발생한 예외가 부모로 전파되는 예시입니다.

```kotlin
loadingScope.launch { // 부모 코루틴
    launch { // 첫 번째 자식 코루틴
        delay(1.seconds)
        // 부모 코루틴이 이 자식을 취소하므로
        // 이 메시지는 출력되지 않습니다
        println("Coroutine completed")
    }

    launch { // 두 번째 자식 코루틴
        // 예외가 부모 코루틴으로 전파되어 부모를 취소시킵니다
        throw NetworkException("Loading articles was unsuccessful.")
    }
}
```

이 예제에는 자식 코루틴 내부에서 발생한 `NetworkException`을 처리할 `catch` 블록이 없습니다.
따라서 예외가 부모 코루틴으로 전파되어 부모 코루틴이 취소됩니다.

다음은 두 번째 자식 코루틴 내부에서 예외를 처리하도록 수정한 동일한 예시입니다.

```kotlin
loadingScope.launch { // 부모 코루틴
    launch { // 첫 번째 자식 코루틴
        delay(1.seconds)
        // 부모 코루틴이 활성 상태를 유지하므로
        // 이 메시지가 출력됩니다
        println("Coroutine completed")
    }

    launch { // 두 번째 자식 코루틴
        try {
            throw NetworkException("Loading articles was unsuccessful.")
        } catch (e: NetworkException) {
            // 예외가 부모 코루틴으로 전파되지 않습니다
            e.printStackTrace()
        }
    }
}
```

이 예제에서는 `catch` 블록이 예외를 처리하므로 예외가 전파되지 않고 부모 코루틴도 취소되지 않습니다.
애플리케이션이 독립적인 작업을 계속 진행해야 하고 한 작업이 실패하더라도 유용한 결과를 제공해야 할 때 이 방식을 사용할 수 있습니다.

### `SupervisorJob`으로 실패 격리하기 {id="isolate-failures-with-supervisorjob"}

자식 코루틴들이 항상 함께 실패해야 하는 작업을 나타내는 것은 아닙니다.
독립적인 작업을 나타내는 경우라면 한 자식 코루틴의 예외가 부모를 취소하거나 다른 자식 코루틴에 영향을 미쳐서는 안 됩니다.

자식 코루틴이 독립적인 작업을 나타낼 때는 일반 `Job` 대신 [`SupervisorJob`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines/-supervisor-job.html)을 사용할 수 있습니다.
`Job`과 달리 `SupervisorJob`은 자식 코루틴 중 하나가 실패해도 취소되지 않습니다.
다른 자식 코루틴은 계속 실행될 수 있으며 동일한 코루틴 스코프에서 새로운 자식 코루틴을 시작할 수도 있습니다.

> `SupervisorJob`을 취소하면 모든 자식 코루틴이 취소됩니다.
> 
{style="note"}

### 실패한 로딩 시도 관찰하기 {id="observe-a-failed-loading-attempt"}

`desktop-client/src/jvmMain/.../articles/tasks/Task6Exceptions.kt` 파일을 엽니다.

이 파일에는 기사 한 건의 로딩 결과를 나타내는 `ArticleResult` 타입이 선언되어 있습니다.

```kotlin
sealed interface ArticleResult {
    data class Success(val article: Article) : ArticleResult
    data class Failure(val articleInfo: ArticleInfo, val exception: Throwable) : ArticleResult
}
```

`Success` 객체는 로드된 `Article` 객체를 담습니다.
`Failure` 객체는 기사 정보와 요청을 중단시킨 예외를 담습니다.

초기 `observeArticlesUnstable()` 함수는 한 번에 하나의 기사에 대한 댓글을 로드하며 예외를 처리하지 않습니다.

```kotlin
fun observeArticlesUnstable(service: BlogService): Flow<ArticleResult> = flow {
    val articleInfoList = service.getArticleInfoListUnstable()
    articleInfoList.forEach { articleInfo ->
        val comments = service.getCommentsUnstable(articleInfo)
        emit(ArticleResult.Success(Article(articleInfo, comments)))
    }
}
```

애플리케이션을 실행하고 **Loading Mode** 메뉴에서 **UNSTABLE_NETWORK**를 선택한 후 **Load comments**를 클릭합니다.

첫 번째 실패 응답에서 `NetworkException`이 발생하여 로딩 시도가 중단됩니다.
그런 다음 애플리케이션에 **Loading status: failed** 및 **Loading failed: HTTP 500**이 표시됩니다.

`desktop-client/src/jvmMain/.../articles/ui/ArticlesViewModel.kt` 파일의 `loadingScope` 프로퍼티는 현재 일반 `Job`을 사용하고 있습니다.

```kotlin
private val loadingScope =
    CoroutineScope(Job(viewModelScope.coroutineContext.job) + Dispatchers.Main)
```

각 로딩 시도는 이 `Job`의 자식인 `Job`을 가진 코루틴에서 실행됩니다.
첫 번째 실패 응답에서 발생한 `NetworkException`이 부모 `Job`으로 전파되어 부모를 취소시킵니다.

**Load comments**를 다시 클릭해도 애플리케이션은 `loadingScope`의 `Job`이 이미 취소되었기 때문에 해당 스코프에서 다른 로딩 시도를 실행할 수 없습니다.

### 과제 – 독립적인 로딩 시도 구현하기 {id="task-implement-independent-loading-attempts"}

`desktop-client/src/jvmMain/.../articles/ui/ArticlesViewModel.kt` 파일을 열고 `loadingScope` 프로퍼티를 찾습니다.

```kotlin
private val loadingScope =
    CoroutineScope(Job(viewModelScope.coroutineContext.job) + Dispatchers.Main)
```

한 로딩 시도에서 발생한 예외가 `loadingScope`를 취소하거나 이후의 시도가 실행되는 것을 방지하지 않도록 이 프로퍼티를 업데이트합니다.
동시에 `viewModelScope`를 취소하면 여전히 `loadingScope`도 취소되도록 해야 합니다.

#### 독립적인 로딩 시도를 위한 힌트 {initial-collapse-state="collapsed" collapsible="true" id="independent-loading-tip"}

`viewModelScope.coroutineContext.job`을 부모로 갖는 `SupervisorJob`을 사용하세요.

#### 독립적인 로딩 시도를 위한 정답 {initial-collapse-state="collapsed" collapsible="true" id="independent-loading-solution"}

일반 `Job`을 `SupervisorJob`으로 교체합니다.

```kotlin
private val loadingScope =
    CoroutineScope(
        SupervisorJob(viewModelScope.coroutineContext.job) + Dispatchers.Main
    )
```

이제 한 로딩 시도에서 예외가 발생해도 `loadingScope`가 취소되지 않으므로 애플리케이션이 다른 시도를 시작할 수 있습니다.
`viewModelScope`가 취소되면 취소 신호는 여전히 `loadingScope`와 그 자식 코루틴으로 전파됩니다.

### 독립적인 로딩 시도 관찰하기 {id="observe-independent-loading-attempts"}

애플리케이션을 다시 실행하고 **UNSTABLE_NETWORK**를 선택한 뒤 **Load comments**를 클릭합니다.

`observeArticlesUnstable()` 함수는 여전히 예외를 처리하지 않으므로, 실패한 응답이 발생하면 해당 로딩 시도가 실패합니다.

[`CoroutineExceptionHandler`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines/-coroutine-exception-handler/)는 코루틴이 부모에게 전파할 수 없는 예외를 처리합니다.
여기서 애플리케이션은 `SupervisorJob`이 자식 코루틴의 예외를 직접 처리하지 않기 때문에 `.launch()`에 `CoroutineExceptionHandler`를 전달합니다.
핸들러는 `NetworkException`을 받아 로딩 상태를 업데이트합니다.

그러나 이제 이 예외가 `loadingScope`를 취소하지는 않습니다.
**Load comments**를 다시 클릭하면 애플리케이션은 새 코루틴에서 다른 로딩 시도를 시작합니다.

## 불안정한 네트워크에서 댓글 로드하기 {id="load-comments-from-an-unstable-network"}

지금까지는 한 번의 댓글 요청 실패로 전체 로딩 시도가 중단되었습니다.
나머지 요청은 계속 진행될 수 있도록 이러한 실패들을 개별적으로 처리해 보겠습니다.

`desktop-client/src/jvmMain/.../articles/network/BlogService.kt` 파일에는 시뮬레이션된 네트워크 실패와 함께 데이터를 요청하는 일시 중단 함수(suspending function)인 `getArticleInfoListUnstable()` 및 `getCommentsUnstable()`이 선언되어 있습니다.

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

각 함수는 30%의 확률로 실패 응답을 반환하는 HTTP 요청을 전송합니다.
응답이 실패하면 공유 함수인 `throwIfUnsuccessful()`이 `NetworkException`을 던집니다.

```kotlin
private fun HttpResponse.throwIfUnsuccessful(failureLog: String) {
    if (!status.isSuccess()) {
        log(failureLog)
        throw NetworkException("HTTP ${status.value}")
    }
}
```

동일한 파일에 이 예외 타입이 선언되어 있습니다.

```kotlin
class NetworkException(message: String) : Exception(message)
```

`getArticleInfoListUnstable()` 호출은 모든 댓글 요청보다 먼저 실행됩니다.
여기서 `NetworkException`이 발생하면 예외가 플로우 밖으로 전파되어 로딩 시도가 중단됩니다.
초기 `observeArticlesUnstable()` 함수 역시 개별 댓글 요청에서 발생한 예외를 그대로 전파시킵니다.
그 결과, 나머지 기사에 대한 댓글은 정상적으로 로드될 수 있음에도 불구하고 단 하나의 실패한 댓글 응답 때문에 전체 로딩 시도가 중단됩니다.

각 댓글 요청은 독립적이므로 다음 과제에서는 각 실패를 개별적으로 처리해 보겠습니다.

### 과제 – 불안정한 네트워크에서의 기사 로딩 구현하기 {id="task-implement-article-loading-from-an-unstable-network"}

`desktop-client/src/jvmMain/.../articles/tasks/Task6Exceptions.kt` 파일을 다시 엽니다.
이 파일에는 다음과 같은 `observeArticlesUnstable()` 함수가 포함되어 있습니다.

```kotlin
fun observeArticlesUnstable(service: BlogService): Flow<ArticleResult> = flow {
    val articleInfoList = service.getArticleInfoListUnstable()
    articleInfoList.forEach { articleInfo ->
        val comments = service.getCommentsUnstable(articleInfo)
        emit(ArticleResult.Success(Article(articleInfo, comments)))
    }
}
```

이 함수를 다음과 같이 동작하도록 업데이트합니다.

* `getArticleInfoListUnstable()` 함수를 사용하여 사용 가능한 기사 목록을 요청합니다.
* 각 `ArticleInfo` 객체마다 자식 코루틴을 시작합니다.
* `getCommentsUnstable()` 함수를 사용하여 기사의 댓글을 동시에(concurrently) 로드합니다.
* 기사의 댓글이 로드되면 `ArticleResult.Success` 객체를 방출(send)합니다.
* 기사의 댓글 요청에서 `NetworkException`이 발생하면 `ArticleResult.Failure` 객체를 방출합니다.

`getArticleInfoListUnstable()` 호출은 `try` 블록 외부에 두어 여기서 발생하는 예외는 플로우 밖으로 전파되어 로딩 시도가 중단되도록 유지합니다.

#### 불안정한 네트워크에서의 기사 로딩을 위한 힌트 {initial-collapse-state="collapsed" collapsible="true" id="unstable-loading-tip"}

`desktop-client/src/jvmMain/.../articles/tasks/Task5AsyncProgress.kt` 파일의 `observeArticlesConcurrently()` 함수에 사용된 `channelFlow()` 구조를 활용하세요.
각 자식 코루틴에서 `getCommentsUnstable()` 호출에는 `try` 블록을 사용하고, `NetworkException`에는 `catch` 블록을 사용합니다.

```kotlin
launch {
    val result = try {
        /* ArticleResult.Success 객체 생성 */
    } catch (exception: NetworkException) {
        /* ArticleResult.Failure 객체 생성 */
    }
    send(result)
}
```

#### 불안정한 네트워크에서의 기사 로딩을 위한 정답 {initial-collapse-state="collapsed" collapsible="true" id="unstable-loading-solution"}

1. `channelFlow()` 빌더 함수를 사용하여 플로우를 생성합니다.
2. `getArticleInfoListUnstable()` 함수를 호출하고 반환된 목록을 저장합니다.
3. `.forEach()` 함수를 사용하여 각 `ArticleInfo` 객체를 처리합니다.
4. `kotlinx.coroutines` 패키지에서 `.launch()` 코루틴 빌더 함수를 임포트합니다.
5. 각 객체에 대해 `.launch()` 코루틴 빌더 함수를 호출하여 해당 댓글을 로드하는 자식 코루틴을 시작합니다.
6. 각 자식 코루틴에서:
    * `try` 블록 내에서 `getCommentsUnstable()` 함수를 호출하고 기사 정보 및 댓글로부터 `ArticleResult.Success` 객체를 생성합니다.
    * `catch` 블록에서 기사 정보와 예외로부터 `ArticleResult.Failure` 객체를 생성합니다.
    * `send()` 함수를 사용하여 결과를 전송합니다.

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

`catch` 블록이 자식 코루틴 내부에서 `NetworkException`을 처리하므로 예외가 `channelFlow()` 블록으로 전파되거나 다른 자식 코루틴에 영향을 주지 않습니다.
`getArticleInfoListUnstable()` 호출은 `try` 블록 외부에 있으므로,
이 호출에서 발생한 예외는 플로우 밖으로 전파되어 로딩 시도를 중단시킵니다.

### 불안정한 네트워크에서의 로딩 관찰하기 {id="observe-loading-from-an-unstable-network"}

애플리케이션을 실행하고 **Loading Mode** 메뉴에서 **UNSTABLE_NETWORK**를 선택한 뒤 **Load comments**를 클릭합니다.

애플리케이션은 성공적으로 로드된 각 기사를 표시하고 실패한 댓글 요청은 빨간색으로 표시합니다.
댓글 요청이 실패해도 나머지 요청은 중단되지 않으며, 로딩이 완료되면 애플리케이션에 **Loading status: completed with errors**가 표시됩니다.

![불안정한 네트워크 요청이 실패한 후의 기사 목록으로, 로드된 기사와 실패한 요청이 빨간색으로 표시됨](unstable-network-failure.png){width="700"}

이전 예외가 `loadingScope`를 취소하지 않았기 때문에 **Load comments**를 다시 클릭하면 애플리케이션이 새로운 로딩 시도를 시작할 수 있습니다.

시뮬레이션된 실패는 무작위로 발생하므로 로딩 시도가 실패한 요청 없이 완료될 수도 있고, 처음부터 실패할 수도 있습니다.

### 구현 테스트하기 {id="test-your-implementation"}

`desktop-client/src/jvmTest/.../articles/tasks/Task6ExceptionsKtTest.kt` 파일의 테스트를 실행합니다.

이 테스트들은 Turbine 라이브러리를 사용하여 플로우를 수집하고 `observeArticlesUnstable()` 함수가 다음 사항을 만족하는지 확인합니다.

* 댓글이 성공적으로 로드된 각 기사에 대해 `ArticleResult.Success` 객체를 방출하는지 여부
* 댓글 로드에 실패한 각 기사에 대해 `NetworkException`이 포함된 `ArticleResult.Failure` 객체를 방출하는지 여부
* 모든 기사에 대한 결과를 방출한 후 완료되는지 여부
* 예상되는 동시 로딩 시간 내에 완료되는지 여부
* 기사 목록 요청이 실패할 때 `NetworkException`을 전파하는지 여부

이 테스트는 `MockBlogService` 대신 `UnstableMockBlogService`를 사용하여 특정 댓글 요청이나 기사 목록 요청에 대한 실패를 시뮬레이션합니다.
이를 통해 시뮬레이션된 실패를 예측할 수 있으므로 테스트에서 예상 결과와 실제 결과를 비교할 수 있습니다.

## 다음 단계 {id="what-s-next"}

코루틴 및 플로우 튜토리얼을 완료하신 것을 축하합니다!

튜토리얼을 진행하면서 일시 중단 함수와 동시 코루틴부터 구조화된 동시성, 취소, 플로우, 예외 전파에 이르기까지 폭넓은 코루틴 개념을 살펴보았습니다.
또한 이러한 개념을 적용하여 애플리케이션의 반응성을 유지하고, 댓글을 동시에 로드하며, 결과를 점진적으로 표시하고, 불안정한 네트워크 요청을 처리해 보았습니다.

코루틴에 대한 질문이나 피드백이 있으시다면:

* **Kotlin Slack**: [초대 링크](https://surveys.jetbrains.com/s3/kotlin-slack-sign-up)를 받아 [#coroutines](https://kotlinlang.slack.com/archives/C1CFAFJSK) 채널에 참여하세요.
* **Kotlin 이슈 트래커**: [새로운 이슈를 등록하세요](https://youtrack.jetbrains.com/newIssue?project=KT).

코루틴에 대해 더 깊이 알아보고 싶다면 다음 주제들을 살펴보세요.

* [코루틴 기초](coroutines-basics.md)
* [코루틴 취소](coroutines-cancellation.md)
* [플로우](coroutines-flow.md)

<list id="tour-nav">
  <li>
    <a as="button" href="coroutines-tutorial-channelflow.md" mode="outline" icon="arrow-left" icon-position="left">이전 단계</a>
  </li>
</list>