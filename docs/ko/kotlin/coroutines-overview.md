[//]: # (title: 코루틴(Coroutines))

애플리케이션은 사용자 입력에 응답하거나, 데이터를 로드하거나, 화면을 업데이트하는 등 여러 작업을 동시에 수행해야 하는 경우가 많습니다.
이를 지원하기 위해 애플리케이션은 서로를 차단(블로킹)하지 않고 작업이 독립적으로 실행될 수 있도록 하는 동시성(concurrency)에 의존합니다.

작업을 동시에 실행하는 가장 일반적인 방법은 운영체제가 관리하는 독립적인 실행 경로인 스레드(thread)를 사용하는 것입니다.
하지만 스레드는 비교적 무겁기 때문에, 스레드를 너무 많이 생성하면 성능 문제가 발생할 수 있습니다.

효율적인 동시성을 지원하기 위해 Kotlin은 일시 중단 함수(suspending functions)를 사용하여 자연스러운 순차적 스타일로 비동기 코드를 작성할 수 있는 **코루틴(coroutines)** 기반의 비동기 프로그래밍을 사용합니다.
코루틴은 스레드를 대체하는 가벼운 대안입니다.
시스템 리소스를 차단하지 않고 일시 중단될 수 있으며 리소스 친화적이므로, 세분화된(fine-grained) 동시성 작업에 훨씬 더 적합합니다.

대부분의 코루틴 기능은 [`kotlinx.coroutines`](https://github.com/Kotlin/kotlinx.coroutines) 라이브러리를 통해 제공되며,
이 라이브러리에는 코루틴 시작, 동시성 처리, 비동기 스트림 작업 등을 위한 도구가 포함되어 있습니다.

Kotlin의 코루틴을 처음 접한다면 더 복잡한 주제를 살펴보기 전에 [코루틴 기초(Coroutine basics)](coroutines-basics.md) 가이드부터 시작해 보세요.
이 가이드에서는 간단한 예제를 통해 일시 중단 함수, 코루틴 빌더, 구조화된 동시성의 핵심 개념을 소개합니다.

<a href="coroutines-basics.md" as="button" mode="rock" icon="arrow-right" icon-position="right">코루틴 시작하기</a>

> 코루틴이 실제로 어떻게 사용되는지 확인해 보려면 샘플 프로젝트인 [KotlinConf 앱](https://github.com/JetBrains/kotlinconf-app)을 확인해 보세요.
> 
{style="tip"}

## 코루틴 개념 {id="coroutine-concepts"}

`kotlinx.coroutines` 라이브러리는 작업을 동시에 실행하고, 코루틴 실행을 구조화하며, 공유 상태를 관리하기 위한 핵심 빌딩 블록을 제공합니다.

### 일시 중단 함수 및 코루틴 빌더 {id="suspending-functions-and-coroutine-builders"}

Kotlin의 코루틴은 스레드를 차단하지 않고 코드를 일시 중단하고 재개할 수 있는 일시 중단 함수를 기반으로 구축되었습니다.
`suspend` 키워드는 오래 실행되는 작업을 비동기적으로 수행할 수 있는 함수를 표시합니다.

새로운 코루틴을 시작하려면 [`.launch()`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines/launch.html) 및 [`.async()`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines/async.html)와 같은 코루틴 빌더를 사용합니다.
이러한 빌더는 코루틴의 수명 주기를 정의하고 코루틴 컨텍스트를 제공하는 [`CoroutineScope`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines/-coroutine-scope/)의 확장 함수입니다.

이러한 빌더에 대한 자세한 내용은 [코루틴 기초](coroutines-basics.md) 및 [일시 중단 함수 합성](composing-suspending-functions.md)에서 확인할 수 있습니다.

### 코루틴 컨텍스트 및 동작 {id="coroutine-context-and-behavior"}

`CoroutineScope`에서 코루틴을 시작하면 코루틴의 실행을 제어하는 컨텍스트가 생성됩니다.
`.launch()` 및 `.async()`와 같은 빌더 함수는 코루틴의 동작 방식을 정의하는 여러 요소를 자동으로 생성합니다.

* [`Job`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines/-job/) 인터페이스는 코루틴의 수명 주기를 추적하고 구조화된 동시성을 지원합니다.
* [`CoroutineDispatcher`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines/-coroutine-dispatcher/)는 백그라운드 스레드나 UI 애플리케이션의 메인 스레드 등 코루틴이 실행되는 위치를 제어합니다.
* [`CoroutineExceptionHandler`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines/-coroutine-exception-handler/)는 처리되지 않은 예외를 처리합니다.

이러한 요소들과 기타 여러 요소가 모여 [_코루틴 컨텍스트(coroutine context)_](coroutine-context-and-dispatchers.md)를 구성하며, 이는 기본적으로 부모 코루틴으로부터 상속됩니다.
이 컨텍스트는 계층 구조를 형성하여 구조화된 동시성을 가능하게 하므로, 관련된 코루틴들을 함께 [취소](coroutines-cancellation.md)하거나 그룹 단위로 [예외를 처리](exception-handling.md)할 수 있습니다.

### 비동기 플로우 및 공유 가변 상태 {id="asynchronous-flow-and-shared-mutable-state"}

Kotlin은 코루틴 간 통신을 위한 여러 가지 방법을 제공합니다.
코루틴 간에 값을 공유하려는 방식에 따라 다음 옵션 중 하나를 사용하세요.

* [`Flow`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines.flow/-flow/)는 코루틴이 활성 상태로 값을 수집(collect)할 때만 값을 생성합니다.
* [`Channel`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines.channels/-channel/)은 여러 코루틴이 값을 보내고 받을 수 있도록 하며, 각 값은 정확히 하나의 코루틴에만 전달됩니다.
* [`SharedFlow`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines.flow/-shared-flow/)는 활성 상태로 수집 중인 모든 코루틴에 모든 값을 지속적으로 공유합니다.

여러 코루틴이 동일한 데이터에 접근하거나 업데이트해야 할 때, 이들은 **공유 가변 상태(shared mutable state)**를 갖게 됩니다.
적절한 조정이 없으면 작업이 예측할 수 없는 방식으로 서로를 방해하는 경쟁 상태(race condition)가 발생할 수 있습니다.
공유 가변 상태를 안전하게 관리하려면 [`StateFlow`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines.flow/-state-flow/#)를 사용하여 공유 데이터를 래핑하세요.
그러면 한 코루틴에서 데이터를 업데이트하고 다른 코루틴에서 최신 값을 수집할 수 있습니다.
<!-- Learn more in [Shared mutable state and concurrency](shared-mutable-state-and-concurrency.md). -->

자세한 내용은 [Flow](coroutines-flow.md), [Channel](channels.md) 및 [코루틴과 플로우 튜토리얼](coroutines-and-flows-tutorial.md)을 참조하세요.

## 다음 단계 {id="what-s-next"}

* [코루틴 기초 가이드](coroutines-basics.md)에서 코루틴, 일시 중단 함수, 빌더의 기본 사항을 알아보세요.
* [일시 중단 함수 합성](coroutine-context-and-dispatchers.md)에서 일시 중단 함수를 결합하고 코루틴 파이프라인을 구축하는 방법을 살펴보세요.
* IntelliJ IDEA의 기본 제공 도구를 사용하여 [코루틴을 디버깅하는 방법](debug-coroutines-with-idea.md)을 알아보세요.
* Flow 전용 디버깅 방법은 [IntelliJ IDEA를 사용한 Kotlin Flow 디버깅](debug-flow-with-idea.md) 튜토리얼을 참조하세요.
* [코루틴을 활용한 UI 프로그래밍 가이드](https://github.com/Kotlin/kotlinx.coroutines/blob/master/ui/coroutines-guide-ui.md)를 읽고 코루틴 기반의 UI 개발에 대해 알아보세요.
* [Android의 코루틴 권장사항](https://developer.android.com/kotlin/coroutines/coroutines-best-practices)을 확인해 보세요.
* [`kotlinx.coroutines` API 레퍼런스](https://kotlinlang.org/api/kotlinx.coroutines/)를 확인해 보세요.