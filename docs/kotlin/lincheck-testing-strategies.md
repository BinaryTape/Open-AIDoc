[//]: # (title: 测试策略)
[//]: # (description: 了解 Lincheck 中模型检查与压力测试之间的区别。)

Lincheck 提供了两种测试并发数据结构的策略：模型检查和压力测试。

在本文中，你将了解这两种策略之间的区别，以及在选择测试策略时的注意事项。

## 模型检查 {id="model-checking"}

通过模型检查，Lincheck 会模拟可能的线程交错，并报告导致不正确行为的交错情况。

若要在测试数据结构时使用模型检查，请在 `LincheckSettings` 中选择 `modelChecking()`：

```kotlin
@Test
fun modelCheckingTest() = Lincheck.runConcurrentTest(LincheckSettings { modelChecking() }, this::class)
```

使用模型检查策略时，Lincheck 会在访问共享内存的点（`read` 与 `write`）或同步点（例如锁的获取与释放、`park`/`unpark`、`wait`/`notify` 等）插入显式线程切换指令。

控制线程切换使 Lincheck 能够：

* 确定性地探索程序的不同可能执行调度。
* 提供详细的执行跟踪。

目前，模型检查要求 Lincheck 假定执行遵循[顺序一致性内存模型](https://en.wikipedia.org/wiki/Sequential_consistency)。这意味着 Lincheck 不会模拟且无法捕获在宽松的 [Java 内存模型](https://en.wikipedia.org/wiki/Java_memory_model)下与指令重排、内存缓存行为及其他类似效应相关的错误。

> 要了解更多信息，请参阅[模型检查](lincheck-model-checking.md)。
>
{style="tip"}

## 压力测试 {id="stress-testing"}

通过压力测试，Lincheck 会多次执行每个场景，以增加发现错误的机会。

Lincheck 默认对数据结构测试使用压力测试。
若要显式选择它，请在 `LincheckSettings` 中使用 `stress()`。

```kotlin
@Test
fun stressTest() = Lincheck.runConcurrentTest(LincheckSettings { stress() }, this::class)
```

与模型检查不同，Lincheck 不会控制或跟踪线程切换。这使得压力测试速度更快，并且不需要 Lincheck 对内存模型做出任何假设。
但是，使用压力测试时，测试是不可复现的，且 Lincheck 无法提供执行跟踪。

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
        <td>如果输入数据未发生变化，测试将返回完全相同的结果。</td>
        <td>测试可能会返回不同的结果，因为线程调度可能在每次运行之间发生变化。</td>
    </tr>
    <tr>
        <td><b>假设</b></td>
        <td><list>
            <li>假定采用顺序一致性内存模型。</li>
            <li>会遗漏超出该模型范围的不正确行为所导致的错误。</li>
        </list></td>
        <td><list>
            <li>不对内存模型做任何假设。</li>
            <li>无论根本原因是什么，都有机会捕获任何不正确行为。</li>
        </list></td>
    </tr>
    <tr>
        <td><b>详细程度</b></td>
        <td>同时报告并发场景以及导致不正确行为的执行跟踪。</td>
        <td>仅报告并发场景。</td>
    </tr>
    <tr>
        <td><b>标准库覆盖范围</b></td>
        <td><list>
            <li>不会模拟某些标准库功能（例如弱引用）的行为。</li>
            <li>会遗漏由这类功能引起的错误。</li>
        </list></td>
        <td>有机会捕获因使用任何功能而导致的错误。</td>
    </tr>
</table>

## 后续步骤 {id="what-s-next"}

详细了解如何通过自定义场景生成、启用停滞执行检测以及为库提供线程安全保证来[配置测试策略](lincheck-testing-strategies-options.md)。

## 另请参阅 {id="see-also"}

* [生成操作实参](lincheck-argument-generation-constraints.md)
* [配置操作执行选项](lincheck-operation-execution-options.md)
* [检查非阻塞进度保证](lincheck-progress-guarantees.md)
* [定义算法的顺序规范](lincheck-results-validation.md)