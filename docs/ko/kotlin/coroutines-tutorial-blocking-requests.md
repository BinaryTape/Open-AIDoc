<contribute-url>https://github.com/Kotlin/kotlinx.coroutines/edit/master/docs/topics/</contribute-url>
<show-structure depth="2"/>

[//]: # (title: 블로킹 호출을 일시 중단 함수로 대체하기 – 튜토리얼)

<web-summary>블로킹 호출과 일시 중단 함수가 어떻게 다른지 알아보는 Kotlin 코루틴 및 Flow 튜토리얼의 첫 번째 파트입니다.</web-summary>

튜토리얼의 이번 파트에서는 기사(article)와 해당 댓글을 불러오는 두 가지 전략을 구현해 봅니다.
먼저 인터페이스를 업데이트하고 사용자 입력을 처리하는 스레드, 즉 _UI 스레드_에서 동기적으로 요청을 전송합니다.

이 스레드를 블로킹(차단)하는 것이 애플리케이션에 어떤 부정적인 영향을 미치는지 살펴보겠습니다.
그런 다음 동일한 요청을 일시 중단 함수(suspending functions)로 전송하여, 데이터를 기다리는 동안에도 애플리케이션이 반응성을 유지하도록 만듭니다.

## 기사 불러오기 작업 살펴보기 {id="explore-the-article-loading-task"}

`desktop-client/src/jvmMain/kotlin/org/example/articles/tasks/Task1BlockVsSuspend.kt` 파일을 엽니다.
이 파일에는 `TODO()` 플레이스홀더가 포함된 두 개의 `loadArticles()` 함수가 있습니다.

```kotlin
fun loadArticles(serviceBlocking: BlogServiceBlocking): List<Article> {
    TODO()
}

suspend fun loadArticles(service: BlogService): List<Article> {
    TODO()
}
```

애플리케이션은 선택된 로딩 모드에 따라 해당하는 `loadArticles()` 함수를 호출합니다.

* **BLOCKING**은 `BlogServiceBlocking` 매개변수가 있는 함수를 호출합니다.
* **SUSPENDING**은 `BlogService` 매개변수가 있는 일시 중단 함수를 호출합니다.

> 파일에는 `main0()` 및 `main()` 함수도 포함되어 있지만, 애플리케이션을 실행하기 위해 이를 사용할 필요는 없습니다.
> 대신 [**Articles** 애플리케이션 실행](coroutines-and-flows-tutorial.md#run-the-application)을 수행하세요.
>
{style="note"}

`loadArticles()` 함수는 `Article` 데이터 클래스의 인스턴스를 생성하여 반환합니다.
각 인스턴스는 `ArticleInfo` 객체와 `Comment` 데이터 클래스 인스턴스의 리스트를 결합합니다.
이 데이터 클래스들은 다음 파일에 선언되어 있습니다.

* `shared/src/main/kotlin/org/example/blog/ArticleInfo.kt` 파일:
    * `ArticleInfo`: 기사의 ID, 작성자 및 제목을 저장합니다.
    * `Comment`: 댓글의 작성자와 내용을 저장합니다.
* `desktop-client/src/jvmMain/kotlin/org/example/articles/model/Article.kt` 파일: `ArticleInfo` 객체와 해당 댓글을 결합하는 `Article` 데이터 클래스를 포함합니다: `Article(info: ArticleInfo, comments: List<Comment>)`.

## 블로킹 요청 {id="blocking-requests"}

애플리케이션은 다른 작업을 처리하기 전에 어떤 작업이 완료되기를 기다려야 할 때 응답하지 않는 상태(unresponsive)가 될 수 있습니다.

JVM에서 애플리케이션은 스레드를 사용하여 작업을 수행합니다.
사용자 인터랙션을 처리하는 스레드가 작업이 끝날 때까지 기다려야 한다면, 그동안 다른 작업을 수행할 수 없습니다.
이처럼 스레드를 대기 상태로 만드는 작업을 _블로킹 작업(blocking operation)_이라고 합니다.

`network/BlogServiceBlocking.kt` 파일의 `BlogServiceBlocking` 클래스는 [Retrofit](https://github.com/lysine-dev/retrofit) 라이브러리의 블로킹 API를 사용하여 HTTP 요청을 수행합니다.

블로킹 구현을 위해 다음 함수를 사용합니다.

* `getArticleInfoList()`: 사용 가능한 기사 목록을 요청합니다.
* `getComments(articleInfo: ArticleInfo)`: 지정된 `ArticleInfo`에 대한 댓글을 요청합니다.

예를 들어, 해당 클래스의 `getArticleInfoList()` 함수에는 다음과 같은 코드가 포함되어 있습니다.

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

`getArticlesCall()` 함수는 HTTP 요청을 준비합니다.
`execute()` 함수는 요청을 전송하고 서버가 응답을 반환할 때까지 현재 스레드를 블로킹합니다.

### 과제 – 블로킹 함수 구현하기 {id="task-implement-the-blocking-function"}

`Task1BlockVsSuspend.kt` 파일에서 다음 `TODO()` 플레이스홀더 함수를 찾습니다.

```kotlin
fun loadArticles(serviceBlocking: BlogServiceBlocking): List<Article> {
    TODO()
}
```

> 함수를 구현하기 전에 `desktop-client/src/jvmMain/.../articles/network/BlogServiceBlocking.kt`를 열고 기사와 댓글을 로드하는 데 사용할 수 있는 함수를 살펴보세요.
> 
{style="tip"}

`TODO()` 플레이스홀더를 다음 작업을 수행하는 코드로 대체합니다.

* 사용 가능한 `ArticleInfo` 객체를 로드합니다.
* 각 기사에 대한 댓글을 로드합니다.
* 각 `ArticleInfo` 객체를 해당 댓글과 결합합니다.
* 결과로 생성된 `Article` 객체들을 반환합니다.

#### 블로킹 함수 솔루션 {initial-collapse-state="collapsed" collapsible="true" id="blocking-function-solution"}

1. `getArticleInfoList()` 함수를 호출하고 반환된 리스트를 저장합니다.
2. [`.map()`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.collections/map.html) 확장 함수를 사용하여 각 `ArticleInfo` 객체를 처리합니다.
    * `getComments()` 함수를 호출하여 해당 댓글을 로드합니다.
    * `ArticleInfo` 객체와 해당 댓글을 `Article` 객체로 결합합니다.
3. `.map()`이 생성한 리스트를 반환합니다.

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

### 블로킹 동작 관찰하기 {id="observe-the-blocking-behavior"}

[애플리케이션을 실행](coroutines-and-flows-tutorial.md#run-the-application)하고, **Loading Mode** 메뉴에서 **BLOCKING**을 선택한 다음 **Load comments**를 클릭합니다.

실제 네트워크 지연 시간을 시뮬레이션하기 위해 로컬 서버는 각 댓글 요청에 대한 응답을 0.25초에서 2초까지 지연시킵니다.
블로킹 구현은 한 번에 한 기사씩 댓글을 불러오므로 이러한 지연 시간이 누적되어 대략 10초까지 늘어날 수 있습니다.

애플리케이션은 UI 스레드에서 블로킹 `loadArticles()` 함수를 호출합니다.
기사와 댓글을 불러오기 위해 `BlogServiceBlocking`은 각 HTTP 요청마다 Retrofit의 `execute()` 함수를 호출합니다.
UI 스레드는 `loadArticles()`가 반환될 때까지 창을 업데이트하거나 입력을 처리할 수 없습니다.
그 결과 회전하는 이모지가 멈추고 모든 기사와 댓글이 로드될 때까지 애플리케이션이 무응답 상태로 유지됩니다.
이러한 동작을 통해 블로킹 작업이 왜 UI 스레드에 적합하지 않은지, 그리고 실제 애플리케이션에서 데이터를 불러올 때 왜 다른 접근 방식이 필요한지 명확히 알 수 있습니다.

![블로킹 함수 실행 결과](blocking-function.png){width="700"}

## 일시 중단 함수 {id="suspending-functions"}

이에 대한 대안으로 Kotlin은 스레드를 블로킹하지 않고 _일시 중단 지점(suspension point)_에서 일시 정지했다가 나중에 해당 지점부터 재개할 수 있는 [_일시 중단 함수(suspending functions)_](coroutines-basics.md#suspending-functions)를 제공합니다.
일시 중단 함수는 다른 일시 중단 함수 내에서만 호출할 수 있습니다.

일시 중단 함수를 선언하려면 `suspend` 키워드를 사용합니다.

```kotlin
suspend fun suspendableComputation() { /* ... */ }
```

`network/BlogService.kt` 파일의 `BlogService` 인터페이스는 `getArticleInfoList()`와 `getComments()`를 일시 중단 함수로 선언합니다.
비공개 `BlogServiceImpl` 클래스는 `getArticleInfoList()` 함수에서 볼 수 있듯이 Ktor를 사용하여 이러한 함수들을 구현합니다.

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

Ktor의 일시 중단 확장 함수인 [`.get()`](https://api.ktor.io/ktor-client-core/io.ktor.client.request/get.html)이 HTTP 요청을 전송합니다.
응답을 기다리는 동안 `getArticleInfoList()` 함수는 스레드를 블로킹하지 않고 실행을 일시 중단할 수 있습니다.
서버가 응답을 반환하면 함수가 재개됩니다.

`suspend` 키워드 자체만으로 블로킹 코드가 논블로킹 코드로 바뀌는 것은 아닙니다.
이 키워드는 함수를 일시 중단 함수로 선언하여 다른 일시 중단 함수를 호출할 수 있도록 해 줍니다.
`getArticleInfoList()`와 `getComments()`가 일시 중단 함수이므로, 두 번째 `loadArticles()` 함수 역시 `suspend` 키워드를 사용합니다.

### 코루틴 {id="coroutines"}

[_코루틴(coroutine)_](coroutines-overview.md)은 실행을 일시 중단했다가 재개할 수 있는 중단 가능한 연산(suspendable computation)입니다.
JVM에서 코루틴은 스레드 위에서 실행되며 일시 중단될 수 있습니다.
코루틴이 일시 중단되면 해당 연산은 일시 정지되고 스레드에서 제거되어 메모리에 저장됩니다.
그동안 스레드는 다른 작업을 자유롭게 실행할 수 있습니다.

![코루틴 일시 중단](suspension-process.gif){width="700"}

새로운 코루틴은 [`CoroutineScope`](coroutines-basics.md#coroutine-scope-and-structured-concurrency) 내에서 시작(launch)됩니다.
`CoroutineScope`는 코루틴이 실행되는 컨텍스트를 정의하고 코루틴의 수명 주기를 관리합니다.

코루틴을 시작하려면 [`.launch()`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines/launch.html)와 같은 [_코루틴 빌더 함수_](coroutines-basics.md#coroutine-builder-functions)를 사용합니다.
`.launch()` 빌더 함수는 새 코루틴의 코드가 포함된 일시 중단 람다를 인수로 받습니다.
이 람다 내부에서 일시 중단 함수를 호출할 수 있습니다.

이 프로젝트에서 `loadingScope`는 기사를 로드하는 데 사용되는 `CoroutineScope`입니다.
**Load comments**를 클릭할 때마다 `desktop-client/src/jvmMain/.../articles/ui/ArticlesViewModel.kt` 파일의 `ArticlesViewModel.loadComments()` 함수가 `.launch()` 코루틴 빌더 함수를 호출하고 그 안에서 선택된 로딩 모드를 실행합니다.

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

`.launch()`는 일시 중단 람다를 받으므로 일시 중단 함수인 `loadArticles(service)`를 호출할 수 있습니다.

### 과제 — 일시 중단 함수 구현하기 {id="task-implement-the-suspending-function"}

`Task1BlockVsSuspend.kt` 파일에서 다음 함수의 `TODO()` 플레이스홀더를 대체합니다.

```kotlin
suspend fun loadArticles(service: BlogService): List<Article> {
    TODO()
}
```

> 함수를 구현하기 전에 `desktop-client/src/jvmMain/.../articles/network/BlogService.kt` 파일을 열고 기사와 댓글을 로드하는 데 사용할 수 있는 일시 중단 함수를 살펴보세요.
> 
{style="tip"}

블로킹 구현과 동일한 로딩 프로세스를 사용하여 `TODO()` 플레이스홀더를 다음 작업을 수행하는 코드로 대체합니다.

* 사용 가능한 `ArticleInfo` 객체를 로드합니다.
* 각 기사에 대한 댓글을 로드합니다.
* 각 `ArticleInfo` 객체를 해당 댓글과 결합합니다.
* 결과로 생성된 `Article` 객체들을 반환합니다.

#### 일시 중단 함수 솔루션 {initial-collapse-state="collapsed" collapsible="true" id="suspending-function-solution"}

1. 일시 중단 함수 `getArticleInfoList()`를 호출하고 반환된 리스트를 저장합니다.
2. `.map()` 확장 함수를 사용하여 각 `ArticleInfo` 객체를 처리합니다.
   * 일시 중단 함수 `getComments()`를 호출하여 해당 댓글을 로드합니다.
   * `ArticleInfo` 객체와 해당 댓글을 `Article` 객체로 결합합니다.
3. `.map()`이 생성한 리스트를 반환합니다.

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

### 일시 중단 동작 관찰하기 {id="observe-the-suspending-behavior"}

애플리케이션을 실행하고, **Loading Mode** 메뉴에서 **SUSPENDING**을 선택한 다음 **Load comments**를 클릭합니다.

일시 중단 `loadArticles()` 함수가 블로킹 버전과 동일한 로딩 로직을 따르더라도, 응답을 기다리는 동안 UI 스레드를 블로킹하지 않습니다.
`getArticleInfoList()` 및 `getComments()` 호출이 일시 중단될 수 있으므로 애플리케이션은 계속 반응성을 유지합니다.
기사와 댓글이 로드되는 동안 이모지가 계속 회전하는 애플리케이션 화면에서 이를 확인할 수 있습니다.
애플리케이션이 한 번에 한 기사씩 순차적으로 댓글을 요청하기 때문에 로드에는 여전히 약 10초가 소요됩니다.

![일시 중단 로딩 모드 관찰](suspending-loading.png){width="700"}

## 구현 테스트하기 {id="test-your-implementation"}

`desktop-client/src/jvmTest/.../articles/tasks/Task1BlockVsSuspendKtTest.kt` 파일의 테스트를 실행합니다.

IntelliJ IDEA의 테스트 클래스 선언 옆 거터(gutter)에 있는 **Run** 아이콘을 클릭합니다.

> 자세한 내용은 [테스트 실행](jvm-test-using-junit.md#run-tests)을 참조하세요.
>
{style="tip"}

테스트는 일시 중단 `loadArticles()` 함수가 예상된 `Article` 객체를 반환하고 댓글을 순차적으로 로드하는지 확인합니다.
가상 시간(virtual time)을 사용하므로 시뮬레이션된 지연 시간을 기다릴 필요가 없습니다.

축하합니다! 이 튜토리얼의 첫 번째 파트를 마쳤습니다.

일시 중단 함수 기반의 구현으로 전환함으로써 로딩 로직을 변경하지 않고도 UI 스레드가 다른 유의미한 작업을 수행할 수 있도록 여유를 확보했습니다.

튜토리얼의 다음 파트에서는 댓글 요청을 동시에(동시성으로) 전송하여 전체 로딩 시간을 줄여 봅니다.

## 다음 단계 {id="next-step"}

<list columns="2" id="tour-nav">
  <li>
    <a as="button" href="coroutines-and-flows-tutorial.md" mode="outline" icon="arrow-left" icon-position="left">이전 단계</a>
  </li>
  <li>
    <a as="button" href="coroutines-tutorial-concurrent-loading.md" mode="classic" icon="arrow-right" icon-position="right">다음 단계</a>
  </li>
</list>