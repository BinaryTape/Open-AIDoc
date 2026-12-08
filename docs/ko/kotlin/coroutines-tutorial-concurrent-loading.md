<contribute-url>https://github.com/Kotlin/kotlinx.coroutines/edit/master/docs/topics/</contribute-url>

[//]: # (title: 동시 로딩 – 튜토리얼)

<web-summary>Kotlin 코루틴 및 플로우 튜토리얼의 두 번째 파트로, 코루틴을 사용하여 데이터를 동시에 로드하는 방법을 알아봅니다.</web-summary>

이전 파트에서는 기사를 로드하는 동안 애플리케이션의 반응성을 유지했지만, 댓글 요청은 여전히 한 번에 하나씩 순차적으로 실행되었습니다.

코루틴은 다른 코루틴과 동시에(concurrently), 그리고 잠재적으로는 병렬로(in parallel) 실행될 수 있습니다.
이 튜토리얼 파트에서는 여러 코루틴을 사용하여 댓글을 동시에 요청하고 전체 로딩 시간을 단축해 봅니다.

## 동시성 코루틴 (Concurrent coroutines) {id="concurrent-coroutines"}

한 작업이 다른 작업이 끝나기 전에 시작될 수 있다면 두 작업은 동시에 실행된다고 합니다.
JVM에서 코루틴은 동일한 스레드 상에서 동시에 실행될 수 있습니다.
코루틴이 중단(suspend)되면 작업을 계속할 수 있을 때까지 스레드 사용을 멈추며, 그동안 다른 코루틴이 해당 스레드에서 실행될 수 있습니다.

![두 개의 코루틴과 다른 작업이 단일 스레드를 공유합니다. 각 코루틴은 시작되고 중단되었다가 나중에 재개되므로, 스레드가 그사이에 다른 작업을 수행할 수 있습니다.](concurrent-coroutines.svg){width="700"}

댓글을 동시에 로드하기 위해 작성할 구현은 `getArticleInfoList()` 함수에서 반환된 각 `ArticleInfo` 객체마다 별도의 코루틴을 시작합니다.
각 코루틴은 `getComments(articleInfo)` 함수를 호출하여 해당 기사의 댓글을 요청합니다.
한 코루틴이 응답을 기다리는 동안 중단되면, UI 스레드는 다른 코루틴을 실행하고 다음 HTTP 요청이 실행되도록 예약할 수 있습니다.

이를 통해 코루틴들이 UI 스레드에서 한 번에 하나씩 실행되더라도 여러 HTTP 요청이 동시에 진행 중인 상태를 유지할 수 있습니다.

## 코루틴 스코프와 구조화된 동시성 {id="coroutine-scopes-and-structured-concurrency"}

여러 코루틴을 시작할 때는 이들을 하나의 그룹으로 관리할 방법이 필요합니다.
구조화된 동시성(_structured concurrency_) 원칙은 각 자식 코루틴을 해당 코루틴이 시작된 스코프와 연결하여 함께 관리할 수 있도록 해 줍니다.

[`coroutineScope()`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines/coroutine-scope.html) 코루틴 빌더 함수를 사용하면 `CoroutineScope`를 생성할 수 있습니다.
이 함수는 중단 람다(suspending lambda)를 인자로 받아 생성된 `CoroutineScope`를 [람다의 수신 객체(receiver)](lambdas.md#function-literals-with-receiver)로 사용하므로, 해당 스코프 내에서 자식 코루틴들을 시작할 수 있습니다.

예를 들어 다음 함수는 이 스코프에서 [`.launch()`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines/launch.html) 코루틴 빌더 함수를 두 번 호출하여 두 개의 자식 코루틴을 시작합니다.
각 자식 코루틴은 스레드를 블로킹하지 않고 지정된 `Duration` 동안 자식 코루틴을 중단시키는 [`delay()`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines/delay.html) 함수를 호출합니다.
지연 시간을 초 단위로 표현하려면 `kotlin.time` 패키지에서 `seconds` 확장 프로퍼티를 임포트합니다.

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

첫 번째 자식 코루틴이 먼저 재개되어 `Hello`를 출력한 후, 두 번째 코루틴이 재개되어 `World`를 출력합니다.
`printMessages()` 함수는 두 자식 코루틴이 모두 완료된 후에만 반환됩니다.

## 코루틴의 반환값 {id="return-values-from-coroutines"}

`.launch()` 코루틴 빌더 함수 외에도 [`.async()`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines/async.html) 함수를 사용하여 코루틴을 시작할 수 있습니다.

두 함수 모두 `CoroutineScope`의 확장 함수이므로, `coroutineScope()` 블록 내에서 둘 중 어느 함수든 호출하여 자식 코루틴을 시작할 수 있습니다.

각 함수는 서로 다른 목적으로 사용됩니다.

* 코루틴이 결과를 반환할 필요가 없을 때는 `.launch()`를 사용합니다. 이 함수는 코루틴을 나타내는 [`Job`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines/-job/) 핸들을 반환합니다.
* 코루틴이 결과를 생성해야 할 때는 `.async()`를 사용합니다. 이 함수는 코루틴이 완료될 때 사용할 수 있는 결과를 나타내는 [`Deferred`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines/-deferred/) 핸들을 반환합니다.

`.async()` 함수로 시작된 코루틴의 결과를 가져오려면 [`await()`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines/await.html) 함수를 사용합니다.
결과가 아직 준비되지 않은 경우 `await()` 함수는 코루틴이 완료될 때까지 중단되었다가 결과를 반환합니다.

```kotlin
suspend fun calculateAnswer(): Int = coroutineScope {
    val deferredAnswer: Deferred<Int> = async {
        6 * 7
    }

    deferredAnswer.await()
}
```

또한 [`.awaitAll()`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines/await-all.html) 확장 함수를 사용하여 여러 `Deferred` 핸들에서 결과를 가져올 수도 있습니다.
`.awaitAll()` 함수는 모든 코루틴이 완료될 때까지 중단된 후 그 결과를 리스트로 반환합니다.

```kotlin
suspend fun calculateAnswers(): List<Int> = coroutineScope {
    val deferredAnswers: List<Deferred<Int>> = listOf(
        async { 6 * 7 },
        async { 7 * 8 }
    )

    deferredAnswers.awaitAll()
}
```

### 과제 – 동시 로딩 구현하기 {id="task-implement-concurrent-loading"}

`desktop-client/src/jvmMain/.../articles/tasks/Task2SequentialVsAsynchronous.kt` 파일을 엽니다.

이 파일에는 `TODO()` 플레이스홀더가 포함된 `loadArticlesConcurrently()` 함수가 있습니다.

```kotlin
// Task: Implement concurrent loading of articles
suspend fun loadArticlesConcurrently(service: BlogService): List<Article> = coroutineScope {
    TODO()
}
```

`Task1BlockVsSuspend.kt` 파일의 중단 함수 `loadArticles()`를 응용하여 이 함수를 구현해 보세요.
서로 다른 `ArticleInfo` 객체에 대한 댓글을 동시에 로드하고, 모든 HTTP 요청이 완료된 후 결과 `Article` 객체들을 반환합니다.

#### 동시 로딩 팁 {initial-collapse-state="collapsed" collapsible="true" id="concurrent-loading-tip"}

`loadArticlesConcurrently()` 함수는 이미 `coroutineScope()` 함수를 통해 `CoroutineScope`를 생성하고 있습니다.
중단 함수 `loadArticles()`의 로딩 로직을 이 블록 안으로 복사한 다음, 각 `ArticleInfo` 객체마다 `.async()`를 사용하여 자식 코루틴을 시작합니다.

다음과 같은 구조를 바탕으로 해결해 보세요.

```kotlin
val deferredArticles: List<Deferred<Article>> = articleInfoList.map { article ->
    async {
        // Request the comments and create an Article object
    }
}
deferredArticles.awaitAll() // List<Article>
```

#### 동시 로딩 솔루션 {initial-collapse-state="collapsed" collapsible="true" id="concurrent-loading-solution"}

예시 솔루션은 다음과 같습니다.

1. `getArticleInfoList()` 함수를 호출하여 사용 가능한 `ArticleInfo` 객체들을 요청합니다.
2. `.map()` 확장 함수를 사용하여 각 `ArticleInfo` 객체를 `Deferred<Article>` 핸들로 변환합니다.
    * `.async()` 함수를 호출하여 자식 코루틴을 시작합니다.
    * 코루틴 내에서 `getComments()` 함수를 호출하고 기사 정보와 댓글을 사용해 `Article` 객체를 생성합니다.
3. 생성된 `Deferred<Article>` 핸들 리스트에 대해 `.awaitAll()` 확장 함수를 호출합니다.
4. 모든 자식 코루틴이 완료된 후 `.awaitAll()`이 생성한 `List<Article>`을 반환합니다.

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

### 동시 로딩 확인하기 {id="observe-concurrent-loading"}

애플리케이션을 실행하고 **Loading Mode** 메뉴에서 **CONCURRENT**를 선택한 다음 **Load comments**를 클릭합니다.

애플리케이션은 이전 응답을 기다리지 않고 각 HTTP 요청을 전송합니다.
한 코루틴이 응답을 기다리는 동안 다른 코루틴이 다른 `ArticleInfo` 객체에 대해 `getComments()` 함수를 호출할 수 있습니다.

이제 로딩에 10초 대신 약 2초 정도가 소요됩니다.
요청들이 동시에 진행되기 때문에 모든 지연 시간의 합이 아닌, 시뮬레이션된 지연 시간 중 가장 긴 시간이 전체 로딩 시간을 결정합니다.

![동시 로딩](concurrent-loading.png){width="700"}

### 구현 테스트하기 {id="test-your-implementation"}

`desktop-client/src/jvmTest/.../articles/tasks/Task2SequentialVsAsynchronousKtTest.kt` 파일에 있는 테스트를 실행합니다.

이 테스트는 `loadArticlesConcurrently()` 함수가 예상된 `Article` 객체들을 반환하는지 확인합니다.
또한 가능한 최대 시뮬레이션 지연 시간과 일치하는 2초의 가상 시간(virtual time)이 로딩에 소요되는지 확인합니다.

튜토리얼의 다음 파트에서는 구조화된 동시성을 통해 동시 로딩을 취소 가능하게 유지하는 방법을 알아봅니다.

## 다음 단계 {id="next-step"}

<list columns="2" id="tour-nav">
  <li>
    <a as="button" href="coroutines-tutorial-blocking-requests.md" mode="outline" icon="arrow-left" icon-position="left">이전 단계</a>
  </li>
  <li>
    <a as="button" href="coroutines-tutorial-cancel-coroutines.md" mode="classic" icon="arrow-right" icon-position="right">다음 단계</a>
  </li>
</list>