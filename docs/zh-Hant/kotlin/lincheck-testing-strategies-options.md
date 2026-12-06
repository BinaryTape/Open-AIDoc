[//]: # (title: 設定測試策略)
[//]: # (description: 了解 Lincheck 為模型檢查和壓力測試提供的各種選項。)

Lincheck 支援多種測試策略的設定選項，包括情境產生、停滯執行偵測、驗證等。

## 如何啟用選項 {id="how-to-enable-options"}

在 `LincheckSettings` 中配置選項，並將設定傳遞給 `Lincheck.runConcurrentTest()`。

```kotlin
@Test
fun testWithRandomScenarios() = Lincheck.runConcurrentTest(LincheckSettings {
    modelChecking()
    scenarioGeneration {
        randomScenarios = 100 // 指定產生的情境數量
    }
}, this::class)
```

## 情境輸出 {id="scenario-output"}

在基於資料結構的測試中，Lincheck 預設會將執行情境與最小化進度列印到標準輸出。
設定 `LincheckSettings { scenarioGeneration { printExecutionScenarios = false } }` 可停用此輸出。

## 情境最小化 {id="scenario-minimization"}

預設情況下，Lincheck 會透過移除不影響測試行為的操作，嘗試將失敗的情境最小化。

在 `scenarioGeneration` 中設定 `minimizeFailedScenario = false` 可以查看完整的失敗情境。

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

## 情境產生 {id="scenario-generation"}

| 選項 | 預設值 | 說明 |
|--------------------------|---------------|---------------------------------------------------------------------------------------------------------------------------------------------|
| `randomScenarios`        | `100`         | 產生的並行情境數量。 |
| `invocationsPerScenario` | `10_000`      | 每個並行情境的調用次數。 |
| `threads`                | `2`           | 每個情境中的執行緒數量。 |
| `operationsBefore`       | `5`           | 在情境的並行區段之前呼叫的操作數量。 |
| `operationsPerThread`    | `5`           | 在情境的並行區段中，每個執行緒的操作數量。 |
| `operationsAfter`        | `5`           | 在情境的並行區段之後呼叫的操作數量。 |
| `customScenarios`        | –             | [自訂並行情境](#defining-a-custom-scenario)清單。自訂情境會在隨機產生的情境之前執行。 |

### 定義自訂情境 {id="defining-a-custom-scenario"}

Lincheck 使用[領域特定語言](https://kotlinlang.org/docs/type-safe-builders.html)來定義自訂情境：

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

每個情境由三個可選區段組成：

* `initial` – 在並行部分之前執行的操作。
* `parallel` – 執行緒定義。執行緒使用 `thread` 區塊定義。並行區段可以包含多個 `thread` 區塊。
* `post` – 在並行部分之後執行的操作。

操作使用 `actor(function, arg1, arg2, ...)` 函式定義。單一區塊內的操作會循序執行。

## 停滯執行偵測 {id="stalled-execution-detection"}

在 `LincheckSettings` 上設定 `invocationTimeoutMs`。在 `modelChecking` 內的 `loopDetection` 區塊中設定迴圈界限。

<table>
<tr><td>選項</td><td>預設值</td><td>說明</td></tr>
<tr>
    <td><code>invocationTimeoutMs</code></td>
    <td><code>30_000</code></td>
    <td>調用逾時時間（毫秒），超過該時間後 Lincheck 會回報停滯執行。</td></tr>
<tr>
    <td><code>loopBound</code></td>
    <td><code>50</code></td>
    <td>迴圈迭代次數，超過該次數後 Lincheck 會回報停滯執行。<br/>
        如果 Lincheck 對長迴圈誤報停滯執行，請增加 <code>loopBound</code> 的值。<br/><br/>
        此選項僅適用於<a href="lincheck-testing-strategies.md#model-checking">模型檢查</a>。</td></tr>
<tr>
    <td><code>recursionBound</code></td>
    <td><code>20</code></td>
    <td>遞迴呼叫次數，超過該次數後 Lincheck 會回報停滯執行。<br/>
        <code>loopIterationsBeforeThreadSwitch</code> 的值應小於 <code>loopBound</code>。<br/><br/>
        此選項僅適用於<a href="lincheck-testing-strategies.md#model-checking">模型檢查</a>。</td></tr>
</table>

## 迴圈中的執行緒切換 {id="thread-switching-in-loops"}

<table><tr><td>選項</td><td>預設值</td><td>說明</td></tr>
<tr>
    <td><code>loopIterationsBeforeThreadSwitch</code></td>
    <td><code>10</code></td>
    <td>執行緒在嘗試切換到另一個執行緒之前可以執行的迴圈反覆運算次數。<br/>
        <code>loopIterationsBeforeThreadSwitch</code> 的值應小於 
        <a href="#stalled-execution-detection"><code>loopBound</code></a>。<br/><br/>
        此選項僅適用於<a href="lincheck-testing-strategies.md#model-checking">模型檢查</a>。</td></tr>
</table>

## 驗證 {id="verification"}

在 `scenarioGeneration` 中設定這些選項。

<table>
<tr><td>選項</td><td>預設值</td><td>說明</td></tr>
<tr>
    <td><code>verifier</code></td>
    <td><code>LinearizabilityVerifier</code></td>
    <td>在<a href="lincheck-results-validation.md#verification-models">驗證過程</a>中使用的驗證器類別：
        <list>
            <li><code>LinearizabilityVerifier</code></li>
            <li><code>SerializabilityVerifier</code></li>
            <li><code>QuiescentConsistencyVerifier</code></li>
        </list></td></tr>
<tr>
    <td><code>sequentialSpecification</code></td>
    <td>與受測資料結構相同。</td>
    <td>受測資料結構的循序版本。該結構用於<a href="lincheck-results-validation.md">驗證過程</a>。</td>
</tr>
</table>

## 進展保證 {id="progress-guarantees"}

<table><tr><td>選項</td><td>預設值</td><td>說明</td></tr>
<tr>
    <td><code>checkObstructionFreedom</code></td>
    <td><code>false</code></td>
    <td>將此選項設為 <code>true</code> 以驗證資料結構操作的<a href="lincheck-progress-guarantees.md">無障礙性保證</a>（obstruction-freedom guarantee）。<br/><br/>
        此選項僅適用於<a href="lincheck-testing-strategies.md#model-checking">模型檢查</a>。</td></tr>
</table>

## 程式庫分析 {id="library-analysis"}

在 `modelChecking` 中設定這些選項。

<table>
<tr><td>選項</td><td>預設值</td><td>說明</td></tr>
<tr>
    <td><code>analyzeStdLib</code></td>
    <td><code>true</code></td>
    <td>控制 Lincheck 是否分析標準庫並行集合的內部實作。
        將此選項設為 <code>false</code> 可減少這些集合內部的執行緒切換。<br/><br/>
        此選項僅適用於<a href="lincheck-testing-strategies.md#model-checking">模型檢查</a>。</td></tr>
<tr>
    <td><code>addGuarantee</code></td>
    <td>–</td>
    <td>使用 <code>addGuarantee</code> 選項為執行緒安全或與分析無關的方法<a href="#defining-a-guarantee">定義保證</a>，以將它們從模型檢查中排除。<br/><br/>
        此選項僅適用於<a href="lincheck-testing-strategies.md#model-checking">模型檢查</a>。</td></tr>
</table>

### 定義保證 {id="defining-a-guarantee"}

若要定義保證，請使用建構器鏈（builder chain）：選取類別，接著選取方法，最後選取保證類型。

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

1. 使用 `forClasses` 多載之一選取類別：

   * `forClasses(vararg fullClassNames: String)` — 若類別的完整類名存在於 `fullClassNames` 字串中，則匹配該類別。
   * `forClasses(vararg classes: KClass<*>)` — 依參照匹配類別。
   * `forClasses(classPredicate: (fullClassName: String) -> Boolean)` — 使用針對完整類名的述詞來匹配類別。

2. 選取要套用保證的方法：

   * `methods(methodNames: String)` – 若方法名稱存在於 `methodNames` 字串中，則匹配該方法。
   * `methods(methodPredicate: (methodName: String) -> Boolean)` – 使用述詞匹配方法。
   * `allMethods()` – 匹配所選類別的所有方法。

3. 選擇保證類型：

   * `treatAsAtomic()` — 將每個方法視為不可分割的原子操作（atomic operation）。Lincheck 不會在方法呼叫內部插入切換點，但可能會在呼叫前後新增切換點。

     對已知為執行緒安全的方法使用 `treatAsAtomic()`。
   * `ignore()` — 從分析中排除這些方法。Lincheck 不會在方法呼叫內部、之前或之後插入切換點。

     > 如果方法在內部使用了同步基語（例如 `synchronized` 區塊），忽略該方法可能會導致 Lincheck 發生死結。
     >
     {style="warning"}

     對與分析無關的方法使用 `ignore()`，例如記錄或偵錯公用程式。

## 下一步 {id="what-s-next"}

了解如何為 Lincheck 執行情境中使用的操作[設定引數產生](lincheck-argument-generation-constraints.md)。

## 另請參閱 {id="see-also"}

* [設定操作執行選項](lincheck-operation-execution-options.md)
* [檢查非阻塞進展保證](lincheck-progress-guarantees.md)
* [定義演算法的循序規格](lincheck-results-validation.md)