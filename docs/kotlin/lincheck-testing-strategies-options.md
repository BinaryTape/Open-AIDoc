[//]: # (title: 配置测试策略)
[//]: # (description: 了解 Lincheck 为模型检查和压力测试提供的不同选项。)

Lincheck 支持针对测试策略的多种配置选项，包括场景生成、停滞执行检测、验证等。

## 如何启用选项 {id="how-to-enable-options"}

在 `LincheckSettings` 中配置选项并将设置传递给 `Lincheck.runConcurrentTest()`。

```kotlin
@Test
fun testWithRandomScenarios() = Lincheck.runConcurrentTest(LincheckSettings {
    modelChecking()
    scenarioGeneration {
        randomScenarios = 100 // 指定生成的场景数量
    }
}, this::class)
```

## 场景输出 {id="scenario-output"}

在基于数据结构的测试中，Lincheck 默认会将执行场景和最小化进度输出到标准输出。
设置 `LincheckSettings { scenarioGeneration { printExecutionScenarios = false } }` 可禁用此输出。

## 场景最小化 {id="scenario-minimization"}

默认情况下，Lincheck 会尝试通过移除不改变测试行为的操作来最小化失败的场景。

在 `scenarioGeneration` 中设置 `minimizeFailedScenario = false` 可查看完整的失败场景。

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

## 场景生成 {id="scenario-generation"}

| 选项 | 默认值 | 描述 |
|--------------------------|---------------|---------------------------------------------------------------------------------------------------------------------------------------------|
| `randomScenarios` | `100` | 生成的并发场景数量。 |
| `invocationsPerScenario` | `10_000` | 每个并发场景的调用次数。 |
| `threads` | `2` | 每个场景中的线程数。 |
| `operationsBefore` | `5` | 在场景的并行部分之前调用的操作数。 |
| `operationsPerThread` | `5` | 场景并行部分中每个线程的操作数。 |
| `operationsAfter` | `5` | 在场景的并行部分之后调用的操作数。 |
| `customScenarios` | – | [自定义并发场景](#defining-a-custom-scenario)列表。自定义场景会在随机生成的场景之前执行。 |

### 定义自定义场景 {id="defining-a-custom-scenario"}

Lincheck 使用[领域专用语言](https://kotlinlang.org/docs/type-safe-builders.html)来定义自定义场景：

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

每个场景由三个可选部分组成：

* `initial` – 在并行部分之前执行的操作。
* `parallel` – 线程定义。使用 `thread` 块定义线程。并行部分可以包含多个 `thread` 块。
* `post` – 在并行部分之后执行的操作。

操作使用 `actor(function, arg1, arg2, ...)` 函数定义。单个块内的操作按顺序执行。

## 停滞执行检测 {id="stalled-execution-detection"}

在 `LincheckSettings` 上设置 `invocationTimeoutMs`。在 `modelChecking` 内的 `loopDetection` 块中设置循环边界。

<table>
<tr><td>选项</td><td>默认值</td><td>描述</td></tr>
<tr>
    <td><code>invocationTimeoutMs</code></td>
    <td><code>30_000</code></td>
    <td>调用超时（以毫秒为单位），超过该时间后 Lincheck 会报告执行停滞。</td></tr>
<tr>
    <td><code>loopBound</code></td>
    <td><code>50</code></td>
    <td>循环迭代次数，超过该次数后 Lincheck 会报告执行停滞。<br/>
        如果 Lincheck 对长循环误报执行停滞，请增大 <code>loopBound</code> 的值。<br/><br/>
        此选项仅适用于<a href="lincheck-testing-strategies.md#model-checking">模型检查</a>。</td></tr>
<tr>
    <td><code>recursionBound</code></td>
    <td><code>20</code></td>
    <td>递归调用次数，超过该次数后 Lincheck 会报告执行停滞。<br/>
        <code>loopIterationsBeforeThreadSwitch</code> 的值应小于 <code>loopBound</code>。<br/><br/>
        此选项仅适用于<a href="lincheck-testing-strategies.md#model-checking">模型检查</a>。</td></tr>
</table>

## 循环中的线程切换 {id="thread-switching-in-loops"}

<table><tr><td>选项</td><td>默认值</td><td>描述</td></tr>
<tr>
    <td><code>loopIterationsBeforeThreadSwitch</code></td>
    <td><code>10</code></td>
    <td>一个线程在尝试切换到另一个线程之前可以执行的循环迭代次数。<br/>
        <code>loopIterationsBeforeThreadSwitch</code> 的值应小于 
        <a href="#stalled-execution-detection"><code>loopBound</code></a>。<br/><br/>
        此选项仅适用于<a href="lincheck-testing-strategies.md#model-checking">模型检查</a>。</td></tr>
</table>

## 验证 {id="verification"}

在 `scenarioGeneration` 中设置这些选项。

<table>
<tr><td>选项</td><td>默认值</td><td>描述</td></tr>
<tr>
    <td><code>verifier</code></td>
    <td><code>LinearizabilityVerifier</code></td>
    <td>在<a href="lincheck-results-validation.md#verification-models">验证过程</a>中使用的验证器类：
        <list>
            <li><code>LinearizabilityVerifier</code></li>
            <li><code>SerializabilityVerifier</code></li>
            <li><code>QuiescentConsistencyVerifier</code></li>
        </list></td></tr>
<tr>
    <td><code>sequentialSpecification</code></td>
    <td>与测试的数据结构相同。</td>
    <td>被测试数据结构的顺序版本。该结构在<a href="lincheck-results-validation.md">验证过程</a>中使用。</td>
</tr>
</table>

## 进度保证 {id="progress-guarantees"}

<table><tr><td>选项</td><td>默认值</td><td>描述</td></tr>
<tr>
    <td><code>checkObstructionFreedom</code></td>
    <td><code>false</code></td>
    <td>将此选项设置为 <code>true</code> 以验证数据结构操作的<a href="lincheck-progress-guarantees.md">无妨碍保证</a>。<br/><br/>
        此选项仅适用于<a href="lincheck-testing-strategies.md#model-checking">模型检查</a>。</td></tr>
</table>

## 库分析 {id="library-analysis"}

在 `modelChecking` 中设置这些选项。

<table>
<tr><td>选项</td><td>默认值</td><td>描述</td></tr>
<tr>
    <td><code>analyzeStdLib</code></td>
    <td><code>true</code></td>
    <td>控制 Lincheck 是否分析标准库并发集合的内部结构。
        将此选项设置为 <code>false</code> 可减少这些集合内部的线程切换。<br/><br/>
        此选项仅适用于<a href="lincheck-testing-strategies.md#model-checking">模型检查</a>。</td></tr>
<tr>
    <td><code>addGuarantee</code></td>
    <td>–</td>
    <td>使用 <code>addGuarantee</code> 选项为线程安全或与分析无关的方法<a href="#defining-a-guarantee">定义保证</a>，以将其从模型检查中排除。<br/><br/>
        此选项仅适用于<a href="lincheck-testing-strategies.md#model-checking">模型检查</a>。</td></tr>
</table>

### 定义保证 {id="defining-a-guarantee"}

要定义保证，请使用构建器链：依次选择类、方法，然后选择保证类型。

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

1. 使用 `forClasses` 重载之一选择类：

   * `forClasses(vararg fullClassNames: String)` — 如果类的完整类名出现在 `fullClassNames` 字符串中，则匹配这些类。
   * `forClasses(vararg classes: KClass<*>)` — 按引用匹配类。
   * `forClasses(classPredicate: (fullClassName: String) -> Boolean)` — 使用针对完整类名的谓词匹配类。

2. 选择要应用保证的方法：

   * `methods(methodNames: String)` – 如果方法名称出现在 `methodNames` 字符串中，则匹配这些方法。
   * `methods(methodPredicate: (methodName: String) -> Boolean)` – 使用谓词匹配方法。
   * `allMethods()` – 匹配所选类的所有方法。

3. 选择保证类型：

   * `treatAsAtomic()` — 将每个方法视为原子操作。Lincheck 不会在方法调用内部插入切换点，但可能会在调用之前或之后添加。

     对已知线程安全的方法使用 `treatAsAtomic()`。
   * `ignore()` — 从分析中排除这些方法。Lincheck 不会在方法调用内部、之前或之后插入切换点。 

     > 如果方法在内部使用了同步原语（例如 `synchronized` 块），忽略该方法可能会导致 Lincheck 死锁。
     >
     {style="warning"}

     对与分析无关的方法（例如日志记录或调试实用工具）使用 `ignore()`。

## 下一步 {id="what-s-next"}

了解如何为 Lincheck 执行场景中使用的操作[配置实参生成](lincheck-argument-generation-constraints.md)。

## 另请参阅 {id="see-also"}

* [配置操作执行选项](lincheck-operation-execution-options.md)
* [检查非阻塞进度保证](lincheck-progress-guarantees.md)
* [定义算法的顺序规范](lincheck-results-validation.md)