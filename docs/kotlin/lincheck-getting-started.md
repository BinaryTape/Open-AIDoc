[//]: # (title: Lincheck 入门)
[//]: # (description: 本快速入门指南将引导你配置 Lincheck、编写你的第一个 Lincheck 测试，)
[//]: # (并解读测试报告。)

本快速入门指南将引导你配置 Lincheck、编写你的第一个 Lincheck 测试，并解读测试报告。

你将：
* 创建一个新的 IntelliJ IDEA 项目并安装 Lincheck。
* 编写你的第一个并发测试并使用 Lincheck 运行。
* 创建一个并发数据结构，并使用两种测试策略通过 Lincheck 对其进行测试。

## 创建项目 {id="create-a-project"}

在 IntelliJ IDEA 中打开现有的 Kotlin 项目，或[创建一个新项目](https://kotlinlang.org/docs/jvm-get-started.html)。

## 添加依赖项 {id="add-dependencies"}

要在项目中使用 Lincheck，请将对应的依赖项添加到你的构建配置中：

<tabs group="build-script">
<tab title="Kotlin" group-key="kotlin">

```kotlin
// build.gradle.kts
repositories {
    mavenCentral()
}

dependencies {
    testImplementation("org.jetbrains.lincheck:lincheck:%lincheckVersion%")
    testImplementation(kotlin("test"))
}
```

</tab>
<tab title="Groovy" group-key="groovy">

```groovy
// build.gradle
repositories {
    mavenCentral()
}

dependencies {
    testImplementation "org.jetbrains.lincheck:lincheck:%lincheckVersion%"
    testImplementation "org.jetbrains.kotlin:kotlin-test"
}
```

</tab>
<tab title="Maven" group-key="maven">

```xml
<!-- pom.xml -->
<project>
    <dependencies>
         <dependency>
             <groupId>org.jetbrains.lincheck</groupId>
             <artifactId>lincheck</artifactId>
             <version>%lincheckVersion%</version>
             <scope>test</scope>
         </dependency>
         <dependency>
             <groupId>org.jetbrains.kotlin</groupId>
             <artifactId>kotlin-test</artifactId>
             <scope>test</scope>
         </dependency>
    </dependencies>
    ...
</project>
```

</tab>
</tabs>

## 编写你的第一个测试 {id="write-your-first-test"}

对于基础并发测试，创建一个测试函数来描述每个线程中应执行的操作以及预期的断言。Lincheck 使用[模型检验](lincheck-testing-strategies.md#model-checking)来探索程序所有可能的线程交错，并在出现不正确行为时提供错误报告。

1. 在 `src/test` 目录下，创建一个 `CounterTest.kt` 文件。
2. 导入 `org.jetbrains.lincheck`、`kotlinx.concurrent` 和 `kotlin.test` 库： 

   ```kotlin
   ```
   { src="kotlinx-lincheck/CounterTest.kt" include-lines="3-5" }

3. 编写一个测试，创建一个变量以及操作该变量的两个线程：

   ```kotlin
   ```
   { src="kotlinx-lincheck/CounterTest.kt" include-symbol="CounterTest" }

4. 运行测试。Lincheck 会生成一份报告，其中显示导致不正确行为的线程交错：

    > 安装 [Lincheck 插件](https://plugins.jetbrains.com/plugin/24171-lincheck)以可视化错误跟踪。
    > 
    {style="note"}
   
    ```text
    | ------------------------------------------------------------------------------- |
    |                   Main Thread                   |   Thread 1    |   Thread 2    |
    | ------------------------------------------------------------------------------- |
    | thread(block = Lambda#2): Thread#1              |               |               |
    | thread(block = Lambda#3): Thread#2              |               |               |
    | switch (reason: waiting for Thread 1 to finish) |               |               |
    |                                                 |               | run()         |
    |                                                 |               |   counter ➜ 0 |
    |                                                 |               |   switch      |
    |                                                 | run()         |               |
    |                                                 |   counter ➜ 0 |               |
    |                                                 |   counter = 1 |               |
    |                                                 |               |   counter = 1 |
    | Thread#1.join()                                 |               |               |
    | Thread#2.join()                                 |               |               |
    | counter.element ➜ 1                             |               |               |
    | assertEquals(2, 1): threw AssertionFailedError  |               |               |
    | ------------------------------------------------------------------------------- |
    ```

    Lincheck 发现了一种线程交错情况，其中一个 `inc()` 操作覆盖了 `counter` 的值。
    <deflist collapsible="true">
        <def title="报告逐步详解" default-state="collapsed">
        <list type="decimal">
            <li> 在 Thread 2 中，JVM 读取 <code>counter</code> 的初始值。</li>
            <li> 执行从 Thread 2 切换到 Thread 1。</li>
            <li> 在 Thread 1 中，JVM 递增计数器。<code>inc()</code> 操作的所有步骤均不中断地执行：从变量中读取值、递增该值、然后将值写回变量。</li>
            <li> 执行切换回 Thread 2。</li>
            <li> 在 Thread 2 中，JVM 递增在第 1 步中获取的值，并将结果写入 <code>counter</code> 变量。</li>
            </list>
            </def>
    </deflist>

## 为数据结构编写测试 {id="write-a-test-for-a-data-structure"}

除了基础并发测试之外，Lincheck 还支持使用[声明式方法](lincheck-how-to-test-data-structures.md)来测试并发数据结构。

要在 Lincheck 中测试数据结构，你只需要声明该结构的并发方法和一个测试函数。Lincheck 会生成并运行随机并发场景，并提供错误报告。

在本节中，你将测试一个简单的计数器：

1. 在 `src/test` 目录下，创建一个 `CounterStructureTest.kt` 文件。
2. 导入 `lincheck.datastructures` 和 `kotlin.test` 库：

   ```kotlin
   ```
   { src="kotlinx-lincheck/CounterStructureTest.kt" include-lines="3,5-6" }

3. 创建一个 `Counter` 结构：

   ```kotlin
   ```
   { src="kotlinx-lincheck/CounterStructureTest.kt" include-symbol="Counter" }
   
4. 创建一个 `CounterStructureTest` 类。设置该结构的初始状态，并使用 `@Operation` 注解标记该结构的并发操作：

   ```kotlin
   ```
   { src="kotlinx-lincheck/CounterStructureTest.kt" include-lines="15-22,37" }

5. 在 `CounterStructureTest` 类中，声明一个调用 `Lincheck.runConcurrentTest()` 的测试函数。

   ```kotlin
   ```
   { src="kotlinx-lincheck/CounterStructureTest.kt" include-symbol="CounterStructureTest.test" }

6. 运行测试。如果 Lincheck 检测到不正确的行为，它将报告暴露该错误的并发场景。

    ```text
    | ------------------- |
    | Thread 1 | Thread 2 |
    | ------------------- |
    | inc(): 1 | inc(): 1 |
    | ------------------- |
    ```

## 后续步骤 {id="what-s-next"}

了解 Lincheck 中[测试并发数据结构的声明式方法](lincheck-how-to-test-data-structures.md)。