<contribute-url>https://github.com/Kotlin/kotlinx.coroutines/edit/master/docs/topics/</contribute-url>

[//]: # (title: 구조화된 동시성을 통한 동시 로딩 취소하기 – 튜토리얼)

<web-summary>Kotlin 코루틴 및 Flow 튜토리얼의 3부로, 구조화된 동시성을 통해 코루틴을 취소할 수 있게 만드는 방법을 알아봅니다.</web-summary>

동시 로딩은 댓글을 요청하기 위해 여러 자식 코루틴을 시작합니다.
로딩이 더 이상 필요하지 않게 되면, 애플리케이션은 이러한 코루틴들을 하나의 그룹으로서 중단할 수 있어야 합니다.
예를 들어, 사용자가 창을 닫거나, 다른 화면으로 이동하거나, 오래 걸리는 로딩 작업이 끝나기 전에 취소하기로 결정할 수 있습니다.
각각의 경우에서 애플리케이션은 작업이 백그라운드에서 계속 실행되도록 두는 대신, 남아 있는 작업을 중단할 수 있습니다.

튜토리얼의 이번 파트에서는 코루틴의 취소 동작을 살펴봅니다.

## 코루틴 취소하기 {id="cancel-coroutines"}

코루틴의 `Job` 핸들은 코루틴의 수명 주기(lifecycle)와 부모-자식 관계를 나타냅니다.
이를 사용하여 코루틴이 완료되기 전에 중단을 요청할 수 있습니다.

`.launch()` 코루틴 빌더 함수는 `Job`을 반환합니다.
`.async()` 코루틴 빌더 함수는 `Job`을 구현하고 동일한 취소 동작을 지원하는 `Deferred`를 반환합니다.

취소를 요청하려면 코루틴의 `Job` 핸들에서 [`cancel()`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines/-job/cancel.html) 함수를 호출합니다.

Articles 애플리케이션에서 `ArticlesViewModel.loadComments()` 함수는 `loadingScope.launch()`가 반환한 `Job`을 `loadingJob` 프로퍼티에 저장합니다.
**Cancel**을 클릭하면 `ArticlesViewModel.cancelLoading()` 함수가 이 `Job`의 `cancel()`을 호출합니다.

## 취소 전파 {id="cancellation-propagation"}

튜토리얼의 이전 파트에서 `loadArticlesConcurrently()` 함수는 각 자식 코루틴을 부모 로딩 코루틴에 연결하기 위해 `coroutineScope()`를 사용했습니다.
구조화된 동시성은 코루틴을 취소하면 모든 자식 코루틴도 함께 취소되도록 보장합니다.
이러한 동작을 _취소 전파(cancellation propagation)_라고 합니다.

**CONCURRENT** 모드에서 각 `.async()` 호출은 `ArticleInfo` 객체에 대한 댓글을 요청하는 자식 코루틴을 시작합니다.
애플리케이션이 부모 로딩 코루틴을 취소하면, 취소가 이들 자식 코루틴으로 전파되어 자식 코루틴의 작업 역시 중단됩니다.

### 중단 지점과 취소 {id="suspension-points-and-cancellation"}

Kotlin에서 코루틴 취소는 _협동적(cooperative)_입니다.
코루틴은 중단되거나 명시적으로 취소 여부를 확인할 때 취소에 반응합니다.

코루틴이 취소되면, 중단될 수 있는 지점(이를 _중단 지점(suspension point)_이라고도 함)에 도달할 때까지 계속 실행됩니다.
코루틴이 그 지점에서 중단되면, 중단 함수는 해당 코루틴이 취소되었는지 확인합니다.
취소된 경우 코루틴은 실행을 멈추고 `CancellationException`을 던집니다.

`loadArticlesConcurrently()`의 각 자식 코루틴은 중단 함수인 `getComments()`를 호출합니다.
이 함수는 HTTP 응답을 기다리는 동안 중단될 수 있으므로, 코루틴이 취소에 반응할 수 있는 중단 지점을 제공합니다.

HTTP 응답을 기다리는 도중 코루틴이 취소되면, Ktor 클라이언트는 요청을 취소합니다.
이 프로젝트에서 로컬 서버는 해당 요청을 처리하는 코루틴을 취소하도록 Ktor의 [`HttpRequestLifecycle`](https://api.ktor.io/ktor-server-core/io.ktor.server.http/-http-request-lifecycle.html)을 구성하고 있습니다.

### `GlobalScope`에서 코루틴 시작하기 {id="start-coroutines-in-globalscope"}

때로는 다른 코루틴과 독립적으로 애플리케이션의 전체 수명 동안 계속 실행되는 코루틴을 시작하고 싶을 수 있습니다.
[`GlobalScope`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines/-global-scope/) 객체는 부모 로딩 코루틴과 연결되지 않는 스코프를 제공합니다.

`GlobalScope.async()`로 시작된 코루틴은 로딩 코루틴의 자식이 아닙니다.
따라서 로딩 코루틴을 취소하더라도 이 코루틴은 자동으로 취소되지 않습니다.

이 코루틴 역시 자체 `Deferred` 핸들에서 `cancel()`을 호출하여 취소할 수는 있습니다.
그러나 `GlobalScope`에서 코루틴을 시작하면 구조화된 동시성이 깨지기 때문에 취소 전파를 통해 자동으로 취소되지는 않습니다.

> `GlobalScope`는 주의해서 다뤄야 하는 delicate API이므로 프로덕션 애플리케이션에서는 사용을 피하세요.
>
> 애플리케이션의 전체 수명 동안 활성 상태를 유지해야 하는 작업이라 하더라도, 애플리케이션의 수명 주기에 바인딩된 전용 `CoroutineScope`를 사용하는 것이 더 나은 해결책입니다.
> 이렇게 하면 애플리케이션 전반의 코루틴이 구조화된 동시성을 통해 계속 연결되어 그룹 단위로 관리할 수 있습니다.
> 
> 이 과제에서는 구조화된 동시성으로 연결되지 않은 코루틴을 실행할 때 발생하는 위험을 보여주기 위해 `GlobalScope`를 사용합니다.
>
{style="warning"}

### 과제 – `GlobalScope`를 사용한 로딩 구현하기 {id="task-implement-loading-with-globalscope"}

`desktop-client/src/jvmMain/.../articles/tasks/Task3StructuredConcurrency.kt` 파일을 엽니다.
이 파일에는 `TODO()` 플레이스홀더가 포함된 `loadArticlesNonCancelable()` 함수가 있습니다.

```kotlin
// Run both versions and try to cancel
suspend fun loadArticlesNonCancelable(service: BlogService): List<Article> {
    TODO()
}
```

> **Loading Mode** 메뉴에서 **NON_CANCELABLE**을 선택하면 애플리케이션이 이 함수를 호출합니다.
> 
{style="tip"}

이전 과제의 `loadArticlesConcurrently()` 함수를 수정하여 이 함수를 구현해 보세요.
댓글을 요청하는 코루틴을 `GlobalScope`에서 시작하고, 모든 코루틴이 완료된 후 결과로 나온 `Article` 객체들을 반환합니다.

#### `GlobalScope`를 사용한 로딩 솔루션 {initial-collapse-state="collapsed" collapsible="true" id="global-scope-loading-solution"}

1. `getArticleInfoList()` 함수를 호출하고 반환된 리스트를 저장합니다.
2. `.map()` 확장 함수를 사용하여 각 `ArticleInfo` 객체를 처리합니다.
3. `.map()` 내부에서 `GlobalScope.async()`를 호출합니다.
    * `getComments()` 함수를 호출합니다.
    * 기사 정보와 댓글로부터 `Article` 객체를 생성합니다.
4. 결과 리스트에 대해 `.awaitAll()` 확장 함수를 호출하고 완료된 `Article` 객체들을 반환합니다.

```kotlin
suspend fun loadArticlesNonCancelable(
    service: BlogService
): List<Article> {
    val articleInfoList = service.getArticleInfoList()
    val deferreds = articleInfoList.map { article ->
        GlobalScope.async {
            Article(article, service.getComments(article))
        }
    }
    return deferreds.awaitAll()
}
```

### 취소 동작 비교하기 {id="compare-the-cancellation-behavior"}

먼저 애플리케이션을 실행하고 **Loading Mode** 메뉴에서 **CONCURRENT**를 선택합니다.
**Load comments**를 클릭한 다음, 로딩이 완료되기 전에 **Cancel**을 클릭합니다.

**Cancel**을 클릭하면 `desktop-client/src/jvmMain/.../articles/ui/ArticlesViewModel.kt` 파일의 `ArticlesViewModel.cancelLoading()` 함수가 `loadingJob`에 대해 `cancel()`을 호출합니다.
이 프로퍼티는 `loadComments()`의 `.launch()` 호출이 반환한 `Job`을 저장하고 있습니다.

**CONCURRENT** 모드에서는 취소가 코루틴 계층 구조를 따라 `loadArticlesConcurrently()` 함수 내부에서 시작된 자식 코루틴으로 전파됩니다.
Ktor 클라이언트는 대기 중인 HTTP 요청을 취소하며, 서버는 각 요청에 대해 `CANCELLED` 메시지를 기록합니다.

![CONCURRENT 모드에서 대기 중인 댓글 요청이 취소되었음을 보여주는 서버 로그 콘솔 출력](cancelable-scope.png){width="700"}

다음으로 **NON_CANCELABLE**을 선택하고 **Load comments**를 클릭한 후, 다시 **Cancel**을 클릭합니다.

애플리케이션은 여전히 부모 로딩 코루틴을 취소합니다.
그러나 `GlobalScope.async()`로 시작된 코루틴은 자식이 아니므로 취소가 해당 코루틴으로 전파되지 않습니다.
그 결과, 부모 로딩 코루틴이 취소된 후에도 계속 댓글을 요청하여 리소스를 낭비하게 됩니다.

![GlobalScope에서 시작된 코루틴이 취소 후에도 댓글 요청을 계속 전송함을 보여주는 콘솔 출력](globalscope-cancel.png){width="700"}

### 구현 테스트하기 {id="test-your-implementation"}

`desktop-client/src/jvmTest/.../articles/tasks/Task3StructuredConcurrencyKtTest.kt` 파일의 테스트를 실행합니다.

IntelliJ IDEA에서는 테스트 클래스 선언 옆의 거터(gutter)에 있는 **Run** 아이콘을 클릭하여 실행할 수 있습니다.
자세한 내용은 [테스트 실행(Run tests)](https://www.jetbrains.com/help/idea/performing-tests.html)을 참조하세요.

이 테스트는 로딩이 완료되었을 때 `loadArticlesNonCancelable()` 함수가 예상된 `Article` 객체를 반환하는지 확인합니다.
또한 `loadArticlesConcurrently()` 함수가 취소에 반응하는지도 확인합니다.
`test loadArticlesConcurrently Cancellation()` 함수는 코루틴 내에서 `loadArticlesConcurrently()`를 시작하고 가상 시간으로 1초 동안 대기한 후 코루틴의 `Job`을 취소합니다.
그런 다음 `Job`이 취소되었는지, 그리고 가상 시간으로 2초가 지나기 전에 취소가 완료되는지 확인합니다.

이 테스트는 `GlobalScope`에서 시작된 코루틴이 부모 로딩 코루틴이 취소된 후에도 계속 실행되는지는 검사하지 않습니다.

튜토리얼의 다음 파트에서는 각 기사를 사용할 수 있게 될 때마다 Flow를 사용하여 로딩 진행률을 보고하는 방법을 알아봅니다.

## 다음 단계 {id="next-step"}

<list columns="2" id="tour-nav">
  <li>
    <a as="button" href="coroutines-tutorial-concurrent-loading.md" mode="outline" icon="arrow-left" icon-position="left">이전 단계</a>
  </li>
  <li>
    <a as="button" href="coroutines-tutorial-loading-progress-with-flow.md" mode="classic" icon="arrow-right" icon-position="right">다음 단계</a>
  </li>
</list>