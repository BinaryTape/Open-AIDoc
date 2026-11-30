[//]: # (title: 测试策略)
[//]: # (description: 了解 Lincheck 中模型检查与压力测试之间的区别。)

Lincheck 提供了两种用于测试并发数据结构的策略：模型检查（model checking）与压力测试（stress testing）。

在本文中，你将了解这些策略之间的区别，以及在选择测试策略时需要注意的事项。

## 模型检查 {id="model-checking"}

通过模型检查，Lincheck 可以模拟可能的线程交错执行情况，并报告导致不正确行为的交错。

要使用模型检查来测试数据结构，请在 `LincheckSettings` 中选择 `modelChecking()`：

```kotlin
```
{ src="kotlinx-lincheck/TreiberStackTest.kt" include-symbol="TreiberStackTest.modelCheckingTest" }

当使用模型检查策略时，Lincheck 会在共享内存访问（`read` 和 `write`）处或同步点（例如锁的获取与释放、`park`/`unpark`、`wait`/`notify` 等）插入显式的线程切换指令。

控制线程切换使 Lincheck 能够：

* 确定性地探索程序各种可能的执行调度。
* 提供详细的执行跟踪。

目前，模型检查要求 Lincheck 假定执行采用[顺序一致的内存模型](https://en.wikipedia.org/wiki/Sequential_consistency)。这意味着 Lincheck 不会模拟也无法捕获在宽松的 [Java 内存模型](https://en.wikipedia.org/wiki/Java_memory_model)下由指令重排、内存缓存行为及其他类似效应所导致的错误。

> 欲了解更多信息，请参阅[模型检查](lincheck-model-checking.md)。
>
{style="tip"}

## 压力测试 {id="stress-testing"}

通过压力测试，Lincheck 会多次执行每个场景，以增加发现错误的机会。

对于数据结构测试，Lincheck 默认使用压力测试。
若要显式选择它，请在 `LincheckSettings` 中使用 `stress()`。

```kotlin
```
{ src="kotlinx-lincheck/CounterStructureTest.kt" include-symbol="CounterStructureTest.stressTest" }

与模型检查不同，Lincheck 不会控制或跟踪线程切换。这使得压力测试速度更快，并且不需要 Lincheck 对内存模型做任何假设。
然而，在压力测试下，测试是不可复现的，且 Lincheck 无法提供执行跟踪。

## 选择策略 {id="choose-a-strategy"}

在选择策略时，请考虑以下几点：

<table style="both">
    <tr>
        <td></td>
        <td><b>模型检查</b></td>
        <td><b>压力测试</b></td>
    </tr>
    <tr>
        <td><b>速度</b></td>
        <td>较慢。</td>
        <td>较快。</td>
    </tr>
    <tr>
        <td><b>可复现性</b></td>
        <td>若输入数据未发生改变，测试将返回完全相同的结果。</td>
        <td>测试可能会返回不同的结果，因为线程调度可能在每次运行时发生变化。</td>
    </tr>
    <tr>
        <td><b>假设</b></td>
        <td><list>
            <li>假定顺序一致的内存模型。</li>
            <li>会遗漏由该模型之外的不正确行为所导致的错误。</li>
        </list></td>
        <td><list>
            <li>不对内存模型做任何假设。</li>
            <li>有机会捕获任何不正确行为，无论其底层原因是什么。</li>
        </list></td>
    </tr>
    <tr>
        <td><b>详细程度</b></td>
        <td>同时报告并发场景以及导致不正确行为的执行跟踪。</td>
        <td>仅报告并发场景。</td>
    </tr>
    <tr>
        <td><b>标准库覆盖率</b></td>
        <td><list>
            <li>不模拟某些标准库功能（如弱引用）的行为。</li>
            <li>会遗漏由这些功能导致的错误。</li>
        </list></td>
        <td>有机会捕获由使用任何功能所引起的错误。</td>
    </tr>
</table>

## 后续步骤 {id="what-s-next"}

了解如何通过自定义场景生成、启用停滞执行检测以及为库提供线程安全保证来[配置测试策略](lincheck-testing-strategies-options.md)。

## 相关参考 {id="see-also"}

* [生成操作实参](lincheck-argument-generation-constraints.md)
* [配置操作执行选项](lincheck-operation-execution-options.md)
* [检查非阻塞进度保证](lincheck-progress-guarantees.md)
* [定义算法的顺序规约](lincheck-results-validation.md)