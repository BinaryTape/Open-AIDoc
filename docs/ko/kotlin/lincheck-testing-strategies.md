[//]: # (title: 테스팅 전략)
[//]: # (description: Lincheck의 모델 검사(model checking)와 스트레스 테스트(stress testing)의 차이점을 알아봅니다.)

Lincheck은 동시성 자료구조(concurrent data structures)를 테스트하기 위해 모델 검사(model checking)와 스트레스 테스트(stress testing)라는 두 가지 전략을 제공합니다.

이 문서에서는 두 전략의 차이점과 테스팅 전략을 선택할 때 고려해야 할 사항을 알아봅니다.

## 모델 검사 (Model checking) {id="model-checking"}

모델 검사를 사용할 때 Lincheck은 가능한 스레드 인터리빙(thread interleaving, 교차 실행)을 시뮬레이션하고 잘못된 동작을 유발하는 인터리빙을 보고합니다.

자료구조 테스트에 모델 검사를 사용하려면 `LincheckSettings`에서 `modelChecking()`을 선택합니다.

```kotlin
```
{ src="kotlinx-lincheck/TreiberStackTest.kt" include-symbol="TreiberStackTest.modelCheckingTest" }

모델 검사 전략을 사용하는 경우, Lincheck은 공유 메모리 접근(`read` 및 `write`) 지점이나 락(lock) 획득 및 해제, `park`/`unpark`, `wait`/`notify` 등의 동기화 지점에 명시적인 스레드 전환 명령어를 삽입합니다.

스레드 전환을 제어함으로써 Lincheck은 다음 작업을 수행할 수 있습니다.

* 프로그램의 다양한 가능한 실행 스케줄을 결정론적으로 탐색합니다.
* 상세한 실행 트레이스(execution trace)를 제공합니다.

현재 모델 검사를 수행하려면 Lincheck이 실행에 대해 [순차 일관성 메모리 모델(sequentially consistent memory model)](https://en.wikipedia.org/wiki/Sequential_consistency)을 가정해야 합니다. 이는 Lincheck이 완화된 [자바 메모리 모델(Java memory model)](https://en.wikipedia.org/wiki/Java_memory_model)에서의 명령어 재정렬, 메모리 캐시 동작 및 기타 유사한 효과와 관련된 버그를 시뮬레이션하지 않으며 잡아낼 수 없음을 의미합니다.

> 자세한 내용은 [모델 검사](lincheck-model-checking.md)를 참고하세요.
>
{style="tip"}

## 스트레스 테스트 (Stress testing) {id="stress-testing"}

스트레스 테스트를 사용할 때 Lincheck은 오류를 발견할 가능성을 높이기 위해 각 시나리오를 여러 번 실행합니다.

Lincheck은 자료구조 테스트에 기본적으로 스트레스 테스트를 사용합니다.
이를 명시적으로 선택하려면 `LincheckSettings`에서 `stress()`를 사용합니다.

```kotlin
```
{ src="kotlinx-lincheck/CounterStructureTest.kt" include-symbol="CounterStructureTest.stressTest" }

모델 검사와 달리 Lincheck은 스레드 전환을 제어하거나 추적하지 않습니다. 덕분에 스트레스 테스트는 더 빠르며 Lincheck이 메모리 모델에 대해 어떤 가정도 할 필요가 없습니다.
하지만 스트레스 테스트를 사용할 경우 테스트를 재현할 수 없으며, Lincheck이 실행 트레이스를 제공할 수 없습니다.

## 전략 선택하기 {id="choose-a-strategy"}

전략을 선택할 때는 다음 사항을 고려하세요.

<table style="both">
    <tr>
        <td></td>
        <td><b>모델 검사(Model checking)</b></td>
        <td><b>스트레스 테스트(Stress testing)</b></td>
    </tr>
    <tr>
        <td><b>속도</b></td>
        <td>더 느립니다.</td>
        <td>더 빠릅니다.</td>
    </tr>
    <tr>
        <td><b>재현성</b></td>
        <td>입력 데이터가 변경되지 않았다면 완전히 동일한 결과를 반환합니다.</td>
        <td>실행할 때마다 스레드 스케줄이 달라질 수 있으므로 다른 결과가 반환될 수 있습니다.</td>
    </tr>
    <tr>
        <td><b>가정</b></td>
        <td><list>
            <li>순차 일관성 메모리 모델을 가정합니다.</li>
            <li>해당 모델을 벗어난 잘못된 동작으로 인해 발생하는 버그는 놓칠 수 있습니다.</li>
        </list></td>
        <td><list>
            <li>메모리 모델에 대해 어떠한 가정도 하지 않습니다.</li>
            <li>근본적인 원인과 관계없이 모든 잘못된 동작을 포착할 가능성이 있습니다.</li>
        </list></td>
    </tr>
    <tr>
        <td><b>상세도</b></td>
        <td>동시성 시나리오와 잘못된 동작으로 이어진 실행 트레이스를 모두 보고합니다.</td>
        <td>동시성 시나리오만 보고합니다.</td>
    </tr>
    <tr>
        <td><b>표준 라이브러리 지원 범위</b></td>
        <td><list>
            <li>약한 참조(weak references)와 같은 일부 표준 라이브러리 기능의 동작은 시뮬레이션하지 않습니다.</li>
            <li>이러한 기능으로 인해 발생하는 버그는 놓칠 수 있습니다.</li>
        </list></td>
        <td>어떤 기능을 사용하든 그로 인해 발생하는 버그를 포착할 가능성이 있습니다.</td>
    </tr>
</table>

## 다음 단계 {id="what-s-next"}

시나리오 생성을 커스터마이징하고, 중단된 실행 감지를 활성화하며, 라이브러리에 대한 스레드 안전성 보장을 제공하여 [테스팅 전략을 구성](lincheck-testing-strategies-options.md)하는 방법을 알아보세요.

## 관련 문서 {id="see-also"}

* [작업 인자 생성](lincheck-argument-generation-constraints.md)
* [작업 실행 옵션 구성](lincheck-operation-execution-options.md)
* [넌블로킹 진행 보장 검사](lincheck-progress-guarantees.md)
* [알고리즘의 순차 명세 정의](lincheck-results-validation.md)