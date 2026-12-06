<contribute-url>https://github.com/Kotlin/kotlinx.coroutines/edit/master/docs/topics/</contribute-url> <show-structure depth="2"/>

[//]: # (title: Flow로 로딩 진행 상황 표시하기 – 튜토리얼)

<web-summary>Kotlin 코루틴 및 플로우 튜토리얼의 네 번째 파트로, 플로우를 사용하여 로딩 진행 상황을 보고하는 방법을 알아봅니다.</web-summary>

지금까지 구현한 로딩 함수는 모든 댓글이 로드된 후에만 게시글 목록을 반환합니다.

이 튜토리얼 파트에서는 [플로우(flow)](coroutines-flow.md)를 사용하여 각 게시글의 댓글을 로드하고 그에 해당하는 `Article` 객체를 생성합니다.
이렇게 하면 전체 목록을 기다리는 대신 애플리케이션에서 게시글을 점진적으로 표시할 수 있습니다.

## 플로우(Flow) {id="flows"}

_플로우(flow)_는 비동기적으로 생성될 수 있는 값들의 순차적인 스트림을 나타냅니다.
하나의 값만 반환하는 중단 함수(suspending function)와 달리, 플로우는 시간이 지남에 따라 여러 값을 순차적으로 생성할 수 있습니다.

플로우에서 값을 생성하는 코드를 _방출자(emitter)_라 부르고, 이를 소비하는 코드를 _수집기(collector)_라고 부릅니다.

[`flow()`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines.flow/flow.html) 빌더 함수는 [_콜드 플로우(cold flow)_](coroutines-flow.md#cold-flows)를 생성합니다.
콜드 플로우는 수집기가 이를 수집할 때만 값을 생성하기 시작합니다.
각 수집기는 플로우의 독립적인 새로운 실행을 시작합니다.

`flow()` 블록 내부에서는 [`emit()`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines.flow/-flow-collector/emit.html) 함수를 사용하여 값을 방출합니다:

```kotlin
fun messageFlow(): Flow<String> = flow {
    emit("Loading")
    emit("Finished")
}
```

> `flow()` 블록 내에서 중단 함수를 호출할 수 있습니다.
> 
{style="tip"}

방출된 값을 수집하려면 [`collect()`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines.flow/collect.html) 함수를 사용합니다.
`collect()`에 전달된 람다는 각 값을 전달받습니다:

```kotlin
suspend fun printMessages() {
    messageFlow().collect { message ->
        println(message)
    }
}
```

### 과제 – 진행 상황 보고 구현하기 {id="task-implement-progress-reporting"}

`desktop-client/src/jvmMain/.../articles/tasks/Task4Progress.kt` 파일을 엽니다.
이 파일에는 `TODO()` 플레이스홀더가 있는 `observeArticlesLoading()` 함수가 포함되어 있습니다:

```kotlin
// Task: Implement loading of articles and comments using flows (with progress!)
fun observeArticlesLoading(service: BlogService): Flow<Article> = flow {
    TODO()
}
```

`desktop-client/src/jvmMain/.../articles/tasks/Task1BlockVsSuspend.kt` 파일에 있는 중단 함수 `loadArticles()`의 순차적 로딩 로직을 적용하여 이 함수를 구현하세요.
한 번에 게시글 하나의 댓글을 로드하고, 댓글이 로드되는 즉시 결과 `Article` 객체를 방출합니다.

#### 진행 상황 보고를 위한 팁 {initial-collapse-state="collapsed" collapsible="true" id="progress-reporting-tip"}

`service.getArticleInfoList()`를 호출하고 반환된 목록을 `list`라는 이름의 변수에 저장합니다.
그런 다음 `for` 루프를 사용하여 중단 함수 `loadArticles()`의 `Article` 생성 로직을 적용합니다:

```kotlin
val list = service.getArticleInfoList()
for (articleInfo in list) {
    emit(/* Create an Article object */)
}
```

#### 진행 상황 보고 정답 {initial-collapse-state="collapsed" collapsible="true" id="progress-reporting-solution"}

1. `getArticleInfoList()` 함수를 호출하고 반환된 목록을 저장합니다.
2. `for` 루프를 사용하여 각 `ArticleInfo` 객체를 처리합니다.
3. 각 객체에 대해:
    * `getComments()` 함수를 호출합니다.
    * 게시글 정보와 댓글로부터 `Article` 객체를 생성합니다.
    * `emit()` 함수를 사용하여 `Article` 객체를 방출합니다.

```kotlin
// Task: Implement loading of articles and comments using flows (with progress!)
fun observeArticlesLoading(service: BlogService): Flow<Article> = flow {
    val list = service.getArticleInfoList()
    for (articleInfo in list) {
        emit(Article(articleInfo, service.getComments(articleInfo)))
    }
}
```

플로우는 `getComments()` 호출이 완료될 때마다 하나의 `Article` 객체를 방출합니다.
수집기는 해당 객체를 즉시 전달받아 화면에 표시된 결과를 업데이트합니다.

### 로딩 진행 상황 관찰하기 {id="observe-loading-progress"}

애플리케이션을 실행하고 **Loading Mode** 메뉴에서 **WITH_PROGRESS**를 선택한 후 **Load comments**를 클릭합니다.

이 모드에서는 `ArticlesViewModel.loadComments()` 함수가 `observeArticlesLoading()`을 호출하고 반환된 `Flow<Article>`을 `updateResultsWithProgress()`로 전달합니다:

```kotlin
WITH_PROGRESS -> {
    val articleFlow = observeArticlesLoading(service)
    updateResultsWithProgress(articleFlow, startTime)
}
```

`observeArticlesLoading()` 함수는 콜드 플로우를 반환하므로, 애플리케이션은 `updateResultsWithProgress()`가 이를 수집할 때까지 게시글 로딩을 시작하지 않습니다.

![플로우 수집이 시작되면 게시글 로딩이 시작되고 표시된 결과가 업데이트됩니다](flow-tutorial-progress.svg){width="700"}

수집이 시작되면 애플리케이션은 댓글을 순차적으로 요청하므로 모든 게시글을 로드하는 데 여전히 약 10초가 소요됩니다.
하지만 플로우가 각 `Article` 객체를 방출하는 즉시 표시 결과에 추가합니다.

![로딩이 진행되는 동안 부분적으로 로드된 게시글 목록](load-progress.png){width="700"}

### 선택 과제 – 순차 로딩을 위한 테스트 작성하기 {initial-collapse-state="collapsed" collapsible="true" id="sequential-loading-tests-exercise"}

[Turbine](https://github.com/cashapp/turbine)은 방출되는 값과 완료 방식을 포함하여 Kotlin 플로우를 테스트하기 위한 라이브러리입니다.
Turbine의 동작 방식을 살펴보기 위해, 이 과제에서는 Turbine을 사용하여 방출된 값을 한 번에 하나씩 가져오고 플로우가 성공적으로 완료되는지 검증합니다.

> 더 간단한 방법으로는 플로우에 [`.toList()`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines.flow/to-list.html) 확장 함수를 호출하여 값을 리스트로 수집할 수도 있습니다.
> 
{style="tip"}

Turbine 테스트에서 플로우를 수집하려면 해당 플로우에서 [`.test()`](https://cashapp.github.io/turbine/docs/1.x/-turbine/app.cash.turbine/test.html) 확장 함수를 호출합니다.
`.test()`에 전달된 람다 내부에서는 다음을 사용합니다:

* [`awaitItem()`](https://cashapp.github.io/turbine/docs/1.x/-turbine/app.cash.turbine/await-item.html) 함수: 플로우가 다음 값을 방출할 때까지 일시 중단하고 해당 값을 가져옵니다.
* [`awaitComplete()`](https://cashapp.github.io/turbine/docs/1.x/-turbine/app.cash.turbine/await-complete.html) 함수: 예상된 값을 방출한 후 플로우가 성공적으로 완료되는지 검증합니다.

`.test()` 함수는 중단 함수입니다.
테스트에서 이를 호출하려면 테스트 본문을 코루틴에서 실행하는 [`runTest()`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-test/kotlinx.coroutines.test/run-test.html) 함수를 사용하세요.

`runTest()` 함수는 가상 시간을 진행시켜 테스트 스케줄러가 제어하는 지연 시간을 건너뜁니다.
이를 통해 시뮬레이션된 로딩 시간은 그대로 유지하면서도 테스트를 빠르게 완료할 수 있습니다.

예를 들어, 다음 테스트는 플로우가 `1`을 방출하고, `delay()` 함수를 사용하여 1초 동안 대기한 후, `2`를 방출하고 성공적으로 완료되는지 검증합니다:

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

플로우를 수집하는 동안 얼마나 많은 가상 시간이 흐르는지 측정하려면, [`testScheduler.timeSource`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-test/kotlinx.coroutines.test/-test-coroutine-scheduler/time-source.html) 프로퍼티와 함께 [`.measureTime()`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.time/measure-time.html) 함수를 사용하세요.
`runTest()` 블록 내부에서 이 프로퍼티는 테스트 스케줄러의 가상 시간을 나타내며, `.measureTime()` 함수는 경과된 시간을 `Duration`으로 반환합니다:

```kotlin
val totalTime = testScheduler.timeSource.measureTime {
    // Collect the flow
}
```

`desktop-client/src/jvmTest/.../articles/exercises/SequentialTest.kt` 파일을 엽니다.
이 파일에는 `TODO()` 플레이스홀더가 있는 다음과 같은 테스트 함수가 포함되어 있습니다:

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

다음과 같이 동작하도록 테스트를 구현하세요:

* `test observeArticlesLoading Result()` 함수는 `observeArticlesLoading()`이 예상된 `Article` 객체들을 순서대로 방출하는지 검증합니다.
* `test observeArticlesLoading Duration()` 함수는 플로우를 수집하는 데 예상된 양의 가상 시간이 걸리는지 검증합니다.

`observeArticlesLoading()` 함수에 `MockBlogService` 객체를 전달하세요.
다음 테스트 데이터를 사용합니다:

* `ArticlesFakeDataResults.expectedSequentialList.list`: 예상되는 `Article` 객체들을 포함합니다.
* `ArticlesFakeDataResults.expectedSequentialList.duration`: 예상 로딩 시간을 포함합니다.
* `ArticlesFakeData.getArticles().size`: 플로우에서 가져올 값의 개수를 제공합니다.

#### 순차 로딩 테스트 정답 {initial-collapse-state="collapsed" collapsible="true" id="sequential-loading-tests-solution"}

`test observeArticlesLoading Result()` 함수의 경우:

1. 방출된 `Article` 객체를 저장할 가변 리스트(mutable list)를 생성합니다.
2. `MockBlogService`를 전달하여 `observeArticlesLoading()` 함수를 호출한 다음, 반환된 플로우에서 `.test()` 확장 함수를 호출합니다.
3. `ArticlesFakeData.getArticles().size`와 함께 `repeat()` 함수를 사용합니다.
4. 각 반복마다 `awaitItem()` 함수를 호출하고 반환된 `Article` 객체를 가변 리스트에 추가합니다.
5. `awaitComplete()` 함수를 호출하여 플로우가 성공적으로 완료되는지 검증합니다.
6. `assertEquals()` 함수를 사용하여 수집된 객체를 `ArticlesFakeDataResults.expectedSequentialList.list`와 비교합니다.
7. IDE의 제안에 따라 필요한 심볼을 임포트합니다.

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

`test observeArticlesLoading Duration()` 테스트를 구현하려면:

1. `kotlin.time` 패키지에서 `measureTime()` 함수를 임포트합니다.
2. `testScheduler.timeSource.measureTime()` 블록 내부에서 플로우를 수집하고 반환되는 `Duration`을 저장합니다.
3. `MockBlogService`를 전달하여 `observeArticlesLoading()` 함수를 호출한 다음, 반환된 플로우에서 `.test()` 확장 함수를 호출합니다.
4. `ArticlesFakeData.getArticles().size`로 `repeat()` 함수를 사용하고 각 반복마다 `awaitItem()` 함수를 호출합니다.
5. `awaitComplete()` 함수를 호출하여 플로우가 성공적으로 완료되는지 검증합니다.
6. `assertEquals()` 함수를 사용하여 소요 시간을 `ArticlesFakeDataResults.expectedSequentialList.duration`과 비교합니다.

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

### 구현 테스트하기 {id="test-your-implementation"}

선택 과제인 테스트 작성을 완료했다면 `desktop-client/src/jvmTest/.../articles/exercises/SequentialTest.kt` 파일의 테스트를 실행하세요.
그렇지 않다면 `desktop-client/src/jvmTest/.../articles/tasks/Task4ProgressKtTest.kt` 파일에 제공된 테스트를 실행하세요.

이 테스트들은 [Turbine 라이브러리](https://github.com/cashapp/turbine)를 사용하여 플로우의 방출값을 수집하고 확인합니다.
테스트는 `observeArticlesLoading()` 함수가 다음을 만족하는지 확인합니다:

* 예상된 `Article` 객체들을 순서대로 방출하는지.
* 모든 객체를 방출한 후 완료되는지.
* 예상된 순차 로딩 시간이 걸리는지.

테스트는 가상 시간을 사용하므로 시뮬레이션된 지연 시간을 기다릴 필요가 없습니다.

튜토리얼의 다음 파트에서는 `channelFlow()`를 사용하여 댓글을 동시에 로드하고, 각 `Article` 객체가 준비되는 즉시 방출하는 방법을 알아봅니다.

## 다음 단계 {id="next-step"}

<list columns="2" id="tour-nav">
  <li>
    <a as="button" href="coroutines-tutorial-cancel-coroutines.md" mode="outline" icon="arrow-left" icon-position="left">이전 단계</a>
  </li>
  <li>
    <a as="button" href="coroutines-tutorial-channelflow.md" mode="classic" icon="arrow-right" icon-position="right">다음 단계</a>
  </li>
</list>