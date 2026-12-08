[//]: # (title: 테스트 전략 구성)
[//]: # (description: 모델 검사 및 스트레스 테스트를 위해 Lincheck에서 제공하는 다양한 옵션에 대해 알아봅니다.)

Lincheck은 시나리오 생성, 멈춘 실행(stalled execution) 감지, 검증 등을 포함하여 테스트 전략을 위한 다양한 구성 옵션을 지원합니다.

## 옵션 활성화 방법 {id="how-to-enable-options"}

`LincheckSettings`에서 옵션을 구성하고 해당 설정을 `Lincheck.runConcurrentTest()`에 전달합니다.

```kotlin
@Test
fun testWithRandomScenarios() = Lincheck.runConcurrentTest(LincheckSettings {
    modelChecking()
    scenarioGeneration {
        randomScenarios = 100 // 생성할 시나리오 수 지정
    }
}, this::class)
```

## 시나리오 출력 {id="scenario-output"}

데이터 구조 기반 테스트에서 Lincheck은 기본적으로 실행 시나리오와 최소화 진행 상황을 표준 출력(standard output)에 출력합니다.
이 출력을 비활성화하려면 `LincheckSettings { scenarioGeneration { printExecutionScenarios = false } }`를 설정하세요.

## 시나리오 최소화 {id="scenario-minimization"}

기본적으로 Lincheck은 테스트의 동작을 변경하지 않는 연산을 제거하여 실패한 시나리오를 최소화하려고 시도합니다.

실패한 전체 시나리오를 확인하려면 `scenarioGeneration`에서 `minimizeFailedScenario = false`로 설정하세요.

<compare first-title="Full" second-title="Minimized">
<code-block lang="text">
| ------------------------- |
|    Thread 1    | Thread 2 |
| --------------------------|
| inc(): 1       |          |
| get(): 1       |          |
| get(): 1       |          |
| --------------------------|
| inc(): 4 [0,1] | inc(): 2 |
| get(): 4 [1,1] | inc(): 4 |
| get(): 4 [2,1] | get(): 4 |
| --------------------------|
| get(): 4       |          |
| get(): 4       |          |
| get(): 4       |          |
| --------------------------|
</code-block>
<code-block lang="text">
| ------------------- |
| Thread 1 | Thread 2 |
| ------------------- |
| inc(): 1 | inc(): 1 |
| ------------------- |
</code-block>
</compare>

## 시나리오 생성 {id="scenario-generation"}

| 옵션 | 기본값 | 설명 |
|--------------------------|---------------|---------------------------------------------------------------------------------------------------------------------------------------------|
| `randomScenarios`        | `100`         | 생성할 동시성 시나리오의 수입니다. |
| `invocationsPerScenario` | `10_000`      | 각 동시성 시나리오의 호출 횟수입니다. |
| `threads`                | `2`           | 각 시나리오의 스레드 수입니다. |
| `operationsBefore`       | `5`           | 시나리오의 병렬 섹션 전에 호출되는 연산의 수입니다. |
| `operationsPerThread`    | `5`           | 시나리오의 병렬 섹션에서 각 스레드가 수행하는 연산의 수입니다. |
| `operationsAfter`        | `5`           | 시나리오의 병렬 섹션 이후에 호출되는 연산의 수입니다. |
| `customScenarios`        | –             | [커스텀 동시성 시나리오](#defining-a-custom-scenario) 목록입니다. 커스텀 시나리오는 무작위로 생성된 시나리오보다 먼저 실행됩니다. |

### 커스텀 시나리오 정의 {id="defining-a-custom-scenario"}

Lincheck은 커스텀 시나리오를 정의하기 위해 [도메인 특화 언어(DSL)](https://kotlinlang.org/docs/type-safe-builders.html)를 사용합니다.

```kotlin
@Test
fun test() = Lincheck.runConcurrentTest(LincheckSettings {
    stress()
    scenarioGeneration {
        addCustomScenario {
            initial {
                actor(Structure::noArgsOp)
            }
            parallel {
                thread {
                    actor(Structure::argsOp, 1)
                    actor(Structure::argsOp, 2)
                }
                thread {
                    actor(Structure::argsOp, 3)
                }
            }
            post {
                actor(Structure::noArgsOp)
            }
        }
    }
}, this::class)
```

각 시나리오는 세 가지 선택적 섹션으로 구성됩니다.

* `initial` – 병렬 파트 이전에 실행되는 연산입니다.
* `parallel` – 스레드 정의입니다. 스레드는 `thread` 블록을 사용하여 정의됩니다.
  병렬 섹션에는 여러 `thread` 블록이 포함될 수 있습니다.
* `post` – 병렬 파트 이후에 실행되는 연산입니다.

연산은 `actor(function, arg1, arg2, ...)` 함수를 사용하여 정의합니다. 단일 블록 내의 연산은 순차적으로 실행됩니다.

## 멈춘 실행 감지 {id="stalled-execution-detection"}

`LincheckSettings`에서 `invocationTimeoutMs`를 설정하세요. 루프 바운드는 `modelChecking` 내부의 `loopDetection` 블록에서 설정합니다.

<table>
<tr><td>옵션</td><td>기본값</td><td>설명</td></tr>
<tr>
    <td><code>invocationTimeoutMs</code></td>
    <td><code>30_000</code></td>
    <td>Lincheck이 멈춘 실행으로 보고하기까지의 호출 타임아웃(밀리초)입니다.</td></tr>
<tr>
    <td><code>loopBound</code></td>
    <td><code>50</code></td>
    <td>Lincheck이 멈춘 실행으로 보고하기까지의 루프 반복 횟수입니다.<br/>
        긴 루프에 대해 Lincheck이 멈춘 실행으로 잘못 보고하는 경우 <code>loopBound</code> 값을 늘리세요.<br/><br/>
        이 옵션은 <a href="lincheck-testing-strategies.md#model-checking">모델 검사(model checking)</a>에만 적용할 수 있습니다.</td></tr>
<tr>
    <td><code>recursionBound</code></td>
    <td><code>20</code></td>
    <td>Lincheck이 멈춘 실행으로 보고하기까지의 재귀 호출 횟수입니다.<br/>
        <code>loopIterationsBeforeThreadSwitch</code>의 값은 <code>loopBound</code>보다 작아야 합니다.<br/><br/>
        이 옵션은 <a href="lincheck-testing-strategies.md#model-checking">모델 검사(model checking)</a>에만 적용할 수 있습니다.</td></tr>
</table>

## 루프 내 스레드 전환 {id="thread-switching-in-loops"}

<table><tr><td>옵션</td><td>기본값</td><td>설명</td></tr>
<tr>
    <td><code>loopIterationsBeforeThreadSwitch</code></td>
    <td><code>10</code></td>
    <td>다른 스레드로 전환을 시도하기 전까지 한 스레드가 수행할 수 있는 루프 반복 횟수입니다.<br/>
        <code>loopIterationsBeforeThreadSwitch</code>의 값은 
        <a href="#stalled-execution-detection"><code>loopBound</code></a>보다 작아야 합니다.<br/><br/>
        이 옵션은 <a href="lincheck-testing-strategies.md#model-checking">모델 검사(model checking)</a>에만 적용할 수 있습니다.</td></tr>
</table>

## 검증 {id="verification"}

이 옵션들은 `scenarioGeneration`에서 설정합니다.

<table>
<tr><td>옵션</td><td>기본값</td><td>설명</td></tr>
<tr>
    <td><code>verifier</code></td>
    <td><code>LinearizabilityVerifier</code></td>
    <td><a href="lincheck-results-validation.md#verification-models">검증 과정</a>에서 사용되는 검증기(verifier) 클래스입니다:
        <list>
            <li><code>LinearizabilityVerifier</code></li>
            <li><code>SerializabilityVerifier</code></li>
            <li><code>QuiescentConsistencyVerifier</code></li>
        </list></td></tr>
<tr>
    <td><code>sequentialSpecification</code></td>
    <td>테스트 대상 데이터 구조와 동일합니다.</td>
    <td>테스트 대상 데이터 구조의 순차적 버전입니다. 이 구조는
        <a href="lincheck-results-validation.md">검증 과정</a>에서 사용됩니다.</td>
</tr>
</table>

## 진행 보장 {id="progress-guarantees"}

<table><tr><td>옵션</td><td>기본값</td><td>설명</td></tr>
<tr>
    <td><code>checkObstructionFreedom</code></td>
    <td><code>false</code></td>
    <td>데이터 구조 연산의 <a href="lincheck-progress-guarantees.md">방해 배제(obstruction-freedom) 보장</a>을 검증하려면 이 옵션을 <code>true</code>로 설정하세요.<br/><br/>
        이 옵션은 <a href="lincheck-testing-strategies.md#model-checking">모델 검사(model checking)</a>에만 적용할 수 있습니다.</td></tr>
</table>

## 라이브러리 분석 {id="library-analysis"}

이 옵션들은 `modelChecking`에서 설정합니다.

<table>
<tr><td>옵션</td><td>기본값</td><td>설명</td></tr>
<tr>
    <td><code>analyzeStdLib</code></td>
    <td><code>true</code></td>
    <td>Lincheck이 표준 라이브러리 동시성 컬렉션의 내부를 분석할지 여부를 제어합니다.
        해당 컬렉션 내부에서의 스레드 전환을 줄이려면 이 옵션을 <code>false</code>로 설정하세요.<br/><br/>
        이 옵션은 <a href="lincheck-testing-strategies.md#model-checking">모델 검사(model checking)</a>에만 적용할 수 있습니다.</td></tr>
<tr>
    <td><code>addGuarantee</code></td>
    <td>–</td>
    <td>스레드 안전하거나 분석과 무관한 메서드에 대해 <code>addGuarantee</code> 옵션을 사용하여 <a href="#defining-a-guarantee">보장(guarantee)을 정의</a>함으로써 모델 검사에서 제외합니다.<br/><br/>
        이 옵션은 <a href="lincheck-testing-strategies.md#model-checking">모델 검사(model checking)</a>에만 적용할 수 있습니다.</td></tr>
</table>

### 보장 정의 {id="defining-a-guarantee"}

보장을 정의하려면 빌더 체인을 사용합니다. 즉, 클래스를 선택한 다음 메서드를 선택하고 보장 유형을 선택합니다.

```kotlin
@Test
fun modelCheckingWithGuaranteesTest() = Lincheck.runConcurrentTest(LincheckSettings {
    modelChecking {
        addGuarantee(
            forClasses("java.util.concurrent.ConcurrentHashMap")
                .allMethods()
                .treatAsAtomic()
        )
    }
}, this::class)
```

1. 다음 `forClasses` 오버로드 중 하나를 사용하여 클래스를 선택합니다.

   * `forClasses(vararg fullClassNames: String)` — 클래스의 전체 이름(FQCN)이 `fullClassNames` 문자열에 있는 경우 클래스를 매칭합니다.
   * `forClasses(vararg classes: KClass<*>)` — 참조를 통해 클래스를 매칭합니다.
   * `forClasses(classPredicate: (fullClassName: String) -> Boolean)` — 전체 클래스 이름에 대한 서술어(predicate)를 사용하여 클래스를 매칭합니다.

2. 보장을 적용할 메서드를 선택합니다.

   * `methods(methodNames: String)` – 메서드 이름이 `methodNames` 문자열에 있는 경우 메서드를 매칭합니다.
   * `methods(methodPredicate: (methodName: String) -> Boolean)` – 서술어를 사용하여 메서드를 매칭합니다.
   * `allMethods()` – 선택한 클래스의 모든 메서드를 매칭합니다.

3. 보장 유형을 선택합니다.

   * `treatAsAtomic()` — 각 메서드를 원자적(atomic) 연산으로 취급합니다. Lincheck은 메서드 호출 내부에 전환 지점(switch point)을 삽입하지 않지만, 호출 전후에는 추가할 수 있습니다.

     스레드 안전한 것으로 알려진 메서드에 `treatAsAtomic()`을 사용하세요.
   * `ignore()` — 분석에서 해당 메서드를 제외합니다. Lincheck은 메서드 호출 내부, 이전 또는 이후에 전환 지점을 삽입하지 않습니다.

     > 메서드가 내부적으로 동기화 프리미티브(예: `synchronized` 블록)를 사용하는 경우, 해당 메서드를 무시하면 Lincheck에서 데드락이 발생할 수 있습니다.
     >
     {style="warning"}

     로깅이나 디버깅 유틸리티와 같이 분석과 무관한 메서드에 `ignore()`를 사용하세요.

## 다음 단계 {id="what-s-next"}

Lincheck의 실행 시나리오에 사용되는 연산에 대해 [인자 생성을 구성하는 방법](lincheck-argument-generation-constraints.md)을 알아보세요.

## 관련 항목 {id="see-also"}

* [연산 실행 옵션 구성](lincheck-operation-execution-options.md)
* [비차단(non-blocking) 진행 보장 확인](lincheck-progress-guarantees.md)
* [알고리즘의 순차적 명세(sequential specification) 정의](lincheck-results-validation.md)