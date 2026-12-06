<contribute-url>https://github.com/Kotlin/kotlinx.coroutines/edit/master/docs/topics/</contribute-url> <show-structure depth="2"/>

[//]: # (title: channelFlow로 값을 동시에 방출하기 – 튜토리얼)

<web-summary>channelFlow()를 사용하여 값을 동시에 방출하는 방법을 배우는 Kotlin 코루틴 및 Flow 튜토리얼의 다섯 번째 파트입니다.</web-summary>

튜토리얼의 이전 파트에서는 Flow를 사용하여 댓글이 로드되는 대로 기사를 표시했습니다.
하지만 애플리케이션은 여전히 한 번에 하나의 기사에 대한 댓글만 요청했습니다.

이번 파트에서는 `channelFlow()`를 사용하여 여러 기사의 댓글을 동시에(concurrently) 로드해 봅니다.
이렇게 하면 애플리케이션은 각 `Article` 객체의 댓글이 준비되는 즉시 해당 객체를 화면에 표시할 수 있습니다.

## `channelFlow()` 함수로 값을 동시에 방출하기 {id="emit-values-concurrently-with-the-channelflow-function"}

`flow()` 빌더 함수는 단일 코루틴에서 순차적으로 값을 방출하는 Flow에 단순하고 효율적입니다.
여러 코루틴에서 동시에 값을 생성하려면 [`channelFlow()`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines.flow/channel-flow.html) 빌더 함수를 사용하세요.

`flow()`와 마찬가지로 `channelFlow()`도 콜드 플로우(cold flow)를 생성하지만, 여러 코루틴에서 값을 보내기 위해 [채널(channel)](channels.md)을 사용합니다.
해당 블록은 자식 코루틴을 시작하기 위한 `CoroutineScope`와 자식 코루틴에서 값을 전송하기 위한 [`SendChannel`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines.channels/-send-channel/)을 제공합니다.

`channelFlow()` 블록 내부에서는 다음을 수행합니다:

* `.launch()` 코루틴 빌더 함수를 사용하여 자식 코루틴을 시작합니다.
* `emit()` 대신 [`send()`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines.channels/-send-channel/send.html) 함수를 사용하여 값을 생성합니다.

예를 들어, 다음 함수는 동일한 Flow로 값을 보내는 두 개의 자식 코루틴을 시작합니다:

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

자식 코루틴이 동시에 실행되므로, 수집기(collector)가 값을 수신하는 순서는 보장되지 않습니다.

### 실습 – 동시 진행 상황 보고 구현 {id="task-implement-concurrent-progress-reporting"}

`desktop-client/src/jvmMain/.../articles/tasks/Task5AsyncProgress.kt` 파일을 엽니다.
이 파일에는 `TODO()` 플레이스홀더가 있는 `observeArticlesConcurrently()` 함수가 포함되어 있습니다:

```kotlin
// Task: Implement concurrent loading of comments using flows
fun observeArticlesConcurrently(service: BlogService): Flow<Article> {
    TODO()
}
```

다음과 같이 동작하도록 함수를 구현하세요:

* 사용 가능한 기사 목록을 요청합니다.
* 각 `ArticleInfo` 객체마다 자식 코루틴을 시작합니다.
* 기사의 댓글을 동시에 로드합니다.
* 댓글 로드가 완료되면 결과 `Article` 객체를 각각 전송합니다.

#### 동시 진행 상황 보고 팁 {initial-collapse-state="collapsed" collapsible="true" id="concurrent-progress-tip"}

`channelFlow()` 함수를 사용하여 Flow를 생성하세요.
해당 블록 내부에서 `for` 루프를 사용하여 각 `ArticleInfo` 객체마다 자식 코루틴을 시작합니다:

```kotlin
for (articleInfo in list) {
    launch {
        send(/* Article 객체 생성 */)
    }
}
```

각 자식 코루틴은 중단 함수(suspending function)인 `getComments()`를 호출하고 결과 `Article` 객체를 독립적으로 전송할 수 있습니다.

#### 동시 진행 상황 보고 솔루션 {initial-collapse-state="collapsed" collapsible="true" id="concurrent-progress-solution"}

1. `channelFlow()` 빌더 함수를 사용하여 Flow를 생성합니다.
2. `getArticleInfoList()` 함수를 호출하고 반환된 목록을 저장합니다.
3. `for` 루프를 사용하여 각 `ArticleInfo` 객체를 처리합니다.
4. 각 객체에 대해 `.launch()` 코루틴 빌더 함수를 호출하여 해당 댓글을 로드하는 자식 코루틴을 시작합니다.
5. 각 자식 코루틴 내에서 다음을 수행합니다:
    * `getComments()` 함수를 호출합니다.
    * 기사 정보와 댓글로부터 `Article` 객체를 생성합니다.
    * `send()` 함수를 사용하여 `Article` 객체를 전송합니다.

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

각 `.launch()` 호출은 한 기사에 대한 댓글을 요청하는 자식 코루틴을 시작합니다.
`getComments()` 함수가 댓글을 반환한 후, 코루틴은 해당하는 `Article` 객체를 생성하여 전송합니다.

### 동시 진행 상황 관찰하기 {id="observe-concurrent-progress"}

애플리케이션을 실행하고 **Loading Mode** 메뉴에서 **CONCURRENT_WITH_PROGRESS**를 선택한 다음 **Load comments**를 클릭합니다.

이 모드에서 `ArticlesViewModel.loadComments()` 함수는 `observeArticlesConcurrently()`를 호출하고 반환된 `Flow<Article>`을 `updateResultsWithProgress()`로 전달합니다:

```kotlin
CONCURRENT_WITH_PROGRESS -> {
    val articleFlow = observeArticlesConcurrently(service)
    updateResultsWithProgress(articleFlow, startTime)
}
```

`updateResultsWithProgress()` 함수가 Flow를 수집(collect)하면 `channelFlow()` 블록과 그 자식 코루틴들이 시작됩니다.

자식 코루틴들은 댓글을 동시에 요청하고, 각 댓글이 준비되는 즉시 `Article` 객체를 전송합니다.
애플리케이션은 각 객체를 수신할 때마다 표시되는 기사 목록을 업데이트합니다.

로딩에는 약 2초가 소요되며, 기사가 순차적으로 점진적(progressively)으로 나타납니다.
댓글 요청에 걸리는 시간이 저마다 다르기 때문에, 기사가 표시되는 순서는 보장되지 않습니다.

![channelFlow가 댓글을 동시에 로드하는 동안 점진적으로 표시되는 기사들](concurrent-channelflow-loading.png){width="700"}

### 선택 과제 – 동시 로딩 테스트 작성 {initial-collapse-state="collapsed" collapsible="true" id="concurrent-loading-tests-exercise"}

이 연습 문제는 튜토리얼의 [이전 파트](coroutines-tutorial-loading-progress-with-flow.md)에 나왔던 선택적 테스트 작성 연습을 기반으로 합니다.
이전 연습과 마찬가지로 동일한 테스트 구조로 Turbine 라이브러리를 사용하며, `.test()`, `awaitItem()`, `awaitComplete()`, `runTest()`, `.measureTime()`을 사용합니다.

> 더 간단한 방법으로, Flow에 [`.toSet()`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines.flow/to-set.html)
> 확장 함수를 호출하여 값을 세트(Set)로 직접 수집할 수도 있습니다.
>
{style="tip"}

순차 로딩과 달리 동시 로딩은 Flow가 값을 방출하는 순서를 보장하지 않습니다.
특정 순서에 의존하지 않고 결과를 검증하려면, 비교하기 전에 [`.toSet()`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.collections/to-set.html) 확장 함수를 사용하여 기대하는 목록과 수집된 목록을 세트로 변환하세요.

이전과 마찬가지로 `testScheduler.timeSource.measureTime()` 함수를 사용하여 경과된 가상 시간을 측정할 수 있습니다.
이 함수는 `Duration`을 반환하므로 `ArticlesFakeDataResults.expectedConcurrentList.duration`과 직접 비교할 수 있습니다.

경과 시간이 예상 상한선을 초과하지 않는지 확인하려면 [`assertTrue()`](https://kotlinlang.org/api/core/kotlin-test/kotlin.test/assert-true.html) 함수를 사용하세요.

`desktop-client/src/jvmTest/.../articles/exercises/AsyncProgressTurbineTest.kt` 파일을 엽니다.
이 파일에는 `TODO()` 플레이스홀더가 있는 다음과 같은 테스트 함수들이 포함되어 있습니다:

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

다음과 같이 테스트를 구현하세요:

* `test observeArticlesConcurrently Result()` 함수는 순서에 관계없이 `observeArticlesConcurrently()`가 기대되는 모든 `Article` 객체를 방출하는지 검증합니다.
* `test observeArticlesConcurrently Duration()` 함수는 Flow 수집이 예상되는 동시 로딩 시간 내에 완료되는지 검증합니다.

`observeArticlesConcurrently()` 함수에 `MockBlogService` 객체를 전달하세요.
다음 테스트 데이터를 사용합니다:

* `ArticlesFakeDataResults.expectedConcurrentList.list`에는 기대되는 `Article` 객체들이 포함되어 있습니다.
* `ArticlesFakeDataResults.expectedConcurrentList.duration`에는 로딩 시간에 대한 상한선이 포함되어 있습니다.
* `ArticlesFakeData.getArticles().size`는 Flow에서 가져올 값의 개수를 제공합니다.

#### 동시 로딩 테스트 솔루션 {initial-collapse-state="collapsed" collapsible="true" id="concurrent-loading-tests-solution"}

`test observeArticlesConcurrently Result()` 함수의 경우:

1. 방출된 `Article` 객체를 저장할 가변 리스트(mutable list)를 생성합니다.
2. `MockBlogService`를 인자로 전달하여 `observeArticlesConcurrently()` 함수를 호출한 다음, 반환된 Flow에서 `.test()` 확장 함수를 호출합니다.
3. `ArticlesFakeData.getArticles().size`를 횟수로 하여 `repeat()` 함수를 사용합니다.
4. 반복할 때마다 `awaitItem()` 함수를 호출하고 반환된 `Article` 객체를 가변 리스트에 추가합니다.
5. `awaitComplete()` 함수를 호출하여 Flow가 성공적으로 완료되었는지 확인합니다.
6. `.toSet()` 확장 함수를 사용하여 기대 목록과 수집된 목록을 세트로 변환합니다.
7. `assertEquals()` 함수를 사용하여 두 세트를 비교합니다.
8. IDE의 안내에 따라 필요한 심볼들을 임포트(import)합니다.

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

`test observeArticlesConcurrently Duration()` 테스트를 구현하는 방법:

1. `testScheduler.timeSource.measureTime()` 블록 내부에서 Flow를 수집하고 반환되는 `Duration`을 저장합니다.
2. `MockBlogService`를 전달하여 `observeArticlesConcurrently()` 함수를 호출한 다음, 반환된 Flow에서 `.test()` 확장 함수를 호출합니다.
3. `ArticlesFakeData.getArticles().size`와 함께 `repeat()` 함수를 사용하고, 매 반복마다 `awaitItem()` 함수를 호출합니다.
4. `awaitComplete()` 함수를 호출하여 Flow가 성공적으로 완료되는지 확인합니다.
5. `ArticlesFakeDataResults.expectedConcurrentList.duration`을 예상 상한선으로 저장합니다.
6. `assertTrue()` 함수를 사용하여 경과 시간이 예상 상한선을 초과하지 않는지 확인합니다.
7. `kotlin.test`에서 `assertTrue()` 함수를, `kotlin.time`에서 `.measureTime()` 함수를 임포트합니다.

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

### 구현 결과 테스트하기 {id="test-your-implementation"}

선택 과제인 테스트 작성 실습을 완료했다면 `desktop-client/src/jvmTest/.../articles/exercises/AsyncProgressTurbineTest.kt` 파일의 테스트를 실행하세요.
그렇지 않다면 `desktop-client/src/jvmTest/.../articles/tasks/Task5AsyncProgressKtTest.kt` 파일의 테스트를 실행합니다.

이 테스트들은 Turbine 라이브러리를 사용하여 Flow를 수집하고 `observeArticlesConcurrently()` 함수가 다음을 충족하는지 확인합니다:

* 순서와 상관없이 기대되는 모든 `Article` 객체를 전송하는지 여부
* 모든 객체를 전송한 후 완료되는지 여부
* 예상되는 동시 로딩 시간 내에 완료되는지 여부

동시 로딩에서는 방출되는 객체의 순서가 보장되지 않으므로, 결과 테스트에서는 리스트 대신 세트를 비교합니다.

튜토리얼의 다음 파트에서는 불안정한 네트워크로 인해 요청이 실패할 때 발생하는 예외를 처리하는 방법을 알아봅니다.

## 다음 단계 {id="next-step"}

<list columns="2" id="tour-nav">
  <li>
    <a as="button" href="coroutines-tutorial-loading-progress-with-flow.md" mode="outline" icon="arrow-left" icon-position="left">이전 단계</a>
  </li>
  <li>
    <a as="button" href="coroutines-tutorial-exceptions.md" mode="classic" icon="arrow-right" icon-position="right">다음 단계</a>
  </li>
</list>