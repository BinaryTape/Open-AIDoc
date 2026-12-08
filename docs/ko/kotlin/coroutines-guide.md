<contribute-url>https://github.com/Kotlin/kotlinx.coroutines/edit/master/docs/topics/</contribute-url>

[//]: # (title: 코루틴 가이드)

Kotlin은 다른 라이브러리들이 코루틴을 활용할 수 있도록 표준 라이브러리에서 최소한의 저수준 API만을 제공합니다. 유사한 기능을 가진 다른 여러 언어들과 달리, `async`와 `await`는 Kotlin에서 키워드가 아니며 표준 라이브러리의 일부조차 아닙니다. 또한 Kotlin의 _일시 중단 함수(suspending function)_ 개념은 비동기 작업에 대해 Future 및 Promise보다 더 안전하고 오류 발생 가능성이 적은 추상화를 제공합니다.

`kotlinx.coroutines`는 JetBrains에서 개발한 코루틴용 풍부한 라이브러리입니다. 이 가이드에서 다루는 `.launch()`, `.async()` 등을 비롯하여 코루틴을 지원하는 다양한 고수준 프리미티브를 포함하고 있습니다.

이 가이드는 여러 주제로 나뉘어 있으며 일련의 예제를 통해 `kotlinx.coroutines`의 핵심 기능을 설명합니다.
비디오를 통한 학습을 선호하신다면 [Kotlin Coroutines: Full 4-Hour Course from Sebastian Aigner](https://www.youtube.com/watch?v=2kkvXR-J45E)를 시청해 보세요.
이 영상에서는 구조화된 동시성(structured concurrency), 취소, 예외 처리, Flow에 대한 실용적인 예제 및 실습과 함께 코루틴의 기초를 다룹니다.

코루틴을 사용하려면 `kotlinx-coroutines-core` 모듈에 대한 [의존성을 추가](coroutines-basics.md#add-the-kotlinx-coroutines-library-to-your-project)하세요.

## 목차 {id="table-of-contents"}

* [코루틴 기초](coroutines-basics.md)
* [튜토리얼: 코루틴 및 Flow 입문](coroutines-and-flows-tutorial.md)
* [취소와 타임아웃](coroutines-cancellation.md)
* [Flow](coroutines-flow.md)
* [일시 중단 함수 구성하기](composing-suspending-functions.md)
* [코루틴 컨텍스트와 디스패처](coroutine-context-and-dispatchers.md)
* [코루틴 디버깅](coroutines-debugging.md)
* [채널](channels.md)
* [코루틴 예외 처리](exception-handling.md)
* [공유 가변 상태와 동시성](shared-mutable-state-and-concurrency.md)
* [Select 표현식(실험적 기능)](select-expression.md)
* [튜토리얼: IntelliJ IDEA를 사용한 코루틴 디버깅](debug-coroutines-with-idea.md)
* [튜토리얼: IntelliJ IDEA를 사용한 Kotlin Flow 디버깅](debug-flow-with-idea.md)

## 추가 참고 자료 {id="additional-references"}

* [코루틴을 활용한 UI 프로그래밍 가이드](https://github.com/Kotlin/kotlinx.coroutines/blob/master/ui/coroutines-guide-ui.md)
* [코루틴 설계 문서 (KEEP)](https://github.com/Kotlin/KEEP/blob/master/proposals/coroutines.md)
* [kotlinx.coroutines 전체 API 레퍼런스](https://kotlinlang.org/api/kotlinx.coroutines/)
* [Android의 코루틴 권장사항](https://developer.android.com/kotlin/coroutines/coroutines-best-practices)
* [Kotlin 코루틴 및 Flow 관련 Android 추가 리소스](https://developer.android.com/kotlin/coroutines/additional-resources)