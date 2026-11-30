[//]: # (title: 測試策略)
[//]: # (description: 了解 Lincheck 中模型檢查與壓力測試的差異。)

Lincheck 提供了兩種測試並行資料結構的策略：模型檢查（model checking）與壓力測試（stress testing）。

在本文中，你將了解這些策略之間的差異，以及在選擇測試策略時需要注意的事項。

## 模型檢查 {id="model-checking"}

透過模型檢查，Lincheck 會模擬可能的執行緒交錯情況，並回報導致不正確行為的交錯情況。

若要使用模型檢查來測試資料結構，請在 `LincheckSettings` 中選取 `modelChecking()`：

```kotlin
```
{ src="kotlinx-lincheck/TreiberStackTest.kt" include-symbol="TreiberStackTest.modelCheckingTest" }

使用模型檢查策略時，Lincheck 會在共用記憶體存取點（`read` 與 `write`）或同步點（例如鎖的取得與釋放、`park`/`unpark`、`wait`/`notify` 等）插入明確的執行緒切換指令。

控制執行緒切換使 Lincheck 能夠：

* 確定性地探索程式不同的可能執行排程。
* 提供詳細的執行追蹤。

目前，模型檢查要求 Lincheck 假設執行的[循序一致性記憶體模型 (sequentially consistent memory model)](https://en.wikipedia.org/wiki/Sequential_consistency)。這表示 Lincheck 不會模擬且無法捕捉在寬鬆的 [Java 記憶體模型](https://en.wikipedia.org/wiki/Java_memory_model)下與指令重新排序、記憶體快取行為及其他類似效應相關的錯誤。

> 如需更多資訊，請參閱[模型檢查](lincheck-model-checking.md)。
>
{style="tip"}

## 壓力測試 {id="stress-testing"}

透過壓力測試，Lincheck 會多次執行每個情境，以增加發現錯誤的機會。

Lincheck 在資料結構測試中預設使用壓力測試。
若要明確選取它，請在 `LincheckSettings` 中使用 `stress()`。

```kotlin
```
{ src="kotlinx-lincheck/CounterStructureTest.kt" include-symbol="CounterStructureTest.stressTest" }

與模型檢查不同，Lincheck 不會控制或追蹤執行緒切換。這使得壓力測試速度更快，且不需要 Lincheck 對記憶體模型做出任何假設。
然而，在壓力測試下，測試是不可重現的，且 Lincheck 無法提供執行追蹤。

## 選擇策略 {id="choose-a-strategy"}

選擇策略時，請考量以下幾點：

<table style="both">
    <tr>
        <td></td>
        <td><b>模型檢查</b></td>
        <td><b>壓力測試</b></td>
    </tr>
    <tr>
        <td><b>速度</b></td>
        <td>較慢。</td>
        <td>較快。</td>
    </tr>
    <tr>
        <td><b>可重現性</b></td>
        <td>如果輸入資料沒有變更，測試將傳回完全相同的結果。</td>
        <td>由於執行緒排程可能會因每次執行而異，因此測試可能會傳回不同的結果。</td>
    </tr>
    <tr>
        <td><b>假設</b></td>
        <td><list>
            <li>假設循序一致性記憶體模型。</li>
            <li>將會遺漏因該模型之外的不正確行為所導致的錯誤。</li>
        </list></td>
        <td><list>
            <li>不對記憶體模型做任何假設。</li>
            <li>有機會捕捉到任何不正確的行為，無論其根本原因為何。</li>
        </list></td>
    </tr>
    <tr>
        <td><b>詳細程度</b></td>
        <td>同時回報並行情境以及導致不正確行為的執行追蹤。</td>
        <td>僅回報並行情境。</td>
    </tr>
    <tr>
        <td><b>標準程式庫涵蓋範圍</b></td>
        <td><list>
            <li>不模擬某些標準程式庫特性的行為，例如弱引用（weak references）。</li>
            <li>將會遺漏由此類特性引起的錯誤。</li>
        </list></td>
        <td>有機會捕捉因使用任何特性而引起的錯誤。</td>
    </tr>
</table>

## 後續步驟 {id="what-s-next"}

了解如何透過自訂情境產生、啟用停滯執行偵測，以及為程式庫提供執行緒安全保證來[設定測試策略](lincheck-testing-strategies-options.md)。

## 另請參閱 {id="see-also"}

* [產生操作引數](lincheck-argument-generation-constraints.md)
* [設定操作執行選項](lincheck-operation-execution-options.md)
* [檢查非阻塞進度保證](lincheck-progress-guarantees.md)
* [定義演算法的循序規格](lincheck-results-validation.md)