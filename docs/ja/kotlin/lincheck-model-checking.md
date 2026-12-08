[//]: # (title: モデル検査)
[//]: # (description: Lincheck におけるモデル検査の仕組みとその制限事項について学びます。)

モデル検査（Model checking）戦略を使用してコードをテストするため、Lincheck は共有メモリアクセス（`read` および `write`）のポイントや、ロックの取得・解放、`park`/`unpark`、`wait`/`notify` などの同期ポイントに明示的なスレッド切り替え命令を挿入します。このアプローチにより、Lincheck はプログラムの実行スケジュールを制御しながら探索し、誤った結果につながるスケジュールを見つけ出すことができます。

モデル検査を使用して並行コードをテストする際、Lincheck は実行スケジュールの探索が以下の特性を持つことを保証します：
* [決定論的であること](#deterministic-exploration)（Deterministic）。入力データが変更されていない場合、モデル検査テストの各呼び出しは同じ結果を返します。
* [有界であること](#bounded-exploration)（Bounded）。各テストは限られた数の実行スケジュールのみを探索します。可能な実行スケジュールの数はプログラムの規模に応じて指数関数的に増加するため、常にすべてを探索するとテスト時間が大幅に増加してしまいます。この制限は、[`invocationsPerScenario`](lincheck-testing-strategies-options.md#scenario-generation) の値を変更することで調整できます。

ストレステストと比較して、モデル検査では Lincheck が実行トレースを収集できるため、失敗したテストのバグ再現性が保証されます。より詳細な比較については、[テスト戦略](lincheck-testing-strategies.md)の記事にある表を参照してください。

## 決定論的な探索 {id="deterministic-exploration"}

Lincheck のモデル検査では、同一の入力データと実行スケジュールが与えられた場合、テスト対象コードが同じ結果を生成することが求められます。モデル検査における決定論的な実行こそが、Lincheck による実行トレースの収集を可能にし、失敗したテストのバグ再現性を保証します。つまり、コード内に非決定論的な部分が存在すると、モデル検査が正常に機能しなくなります。

実行によって非決定論的な結果が生じた場合、Lincheck はエラーを報告します：

```text
Non-determinism found. Probably caused by non-deterministic code (WeakHashMap, Object.hashCode, etc).
== Reporting the first execution without execution trace ==
= Invalid execution results =
| -------- |
| Thread 1 |
| -------- |
| inc(): 2 |
| -------- |

== Reporting the second execution ==
= Invalid execution results =
| -------- |
| Thread 1 |
| -------- |
| inc(): 3 |
| -------- |
```

非決定性の要因の中には Lincheck によって制御されるものもありますが、使用が制限されているものや、予期しないテスト失敗を引き起こす可能性があるものもあります。

### 制御される非決定性の要因 {id="controlled-sources-of-non-determinism"}

モデル検査戦略でテストを実行する際、Lincheck は以下の非決定性の要因を制御します：

* **スレッドの切り替え**。Lincheck はスレッドの切り替えを JVM に依存するのではなく、共有メモリアクセス（`read` および `write`）のポイントや、ロックの取得・解放、`park`/`unpark`、`wait`/`notify` などの同期ポイントに明示的なスレッド切り替え命令を挿入します。
* **乱数ジェネレーター**。Lincheck は乱数のシードを固定します。
* **アイデンティティハッシュコード**。Lincheck はオブジェクトの[アイデンティティハッシュコード](https://docs.oracle.com/javase/8/docs/api/java/lang/System.html#identityHashCode-java.lang.Object)を固定します。
* **時間 API の呼び出し**。Lincheck は時間 API の呼び出しをインターセプトし、[決定論的な結果を返します](#time-api-calls)。
* **トップレベルおよび `companion object` のプロパティ**。Lincheck は、モデル検査テストの呼び出し間で、トップレベルの `var` プロパティおよび `companion object` のプロパティ（Kotlin におけるグローバル変数に相当）の値をリセットします：

  ```kotlin
  @TestMethodOrder(MethodOrderer.OrderAnnotation::class)
  class VariableResetTest {
      companion object {
          private var atomicInt = AtomicInteger(0)
      }
  
      @Test
      @Order(1)
      fun modelCheckingTest() = Lincheck.runConcurrentTest {
          val t1 = thread { atomicInt.getAndIncrement() }
          val t2 = thread { atomicInt.getAndIncrement() }
  
          t1.join()
          t2.join()
  
          check(atomicInt.get() == 2)
      }
  
      @Test
      @Order(2)
      fun resetAfterModelCheckingTest() {
          // Verify `atomicInt` has been reset to 0 after `modelCheckingTest()`
          check(atomicInt.get() == 0)
      }
  
      @Test
      @Order(3)
      fun regularIncTest() {
          atomicInt.getAndIncrement()
          check(atomicInt.get() == 1)
      }
  
      @Test
      @Order(4)
      fun valuePersistsAfterRegularIncTest() {
          // Verify `atomicInt` still holds 1 after `regularIncTest()`
          check(atomicInt.get() == 1)
      }
  }
  ```

### 制御されない非決定性の要因 {id="uncontrolled-sources-of-non-determinism"}

Lincheck は[一部の非決定性の要因](#controlled-sources-of-non-determinism)を制御しますが、すべてではありません。Lincheck が制御できない方法で非決定論的なコードを使用すると、コードのその特定の部分で Lincheck を使用できなくなるか、回避策が必要になります。

制御されない非決定性の各要因については、専用のセクションで詳しく説明されています：

* [スレッドローカル変数](#thread-local-variables)
* [弱参照](#weak-references)
* [I/O API の呼び出し](#i-o-api-calls)

## 有界な探索 {id="bounded-exploration"}

並行コードをテストする際、Lincheck は各実行シナリオを複数回実行します。シナリオが呼び出されるたびに、プログラムの異なる実行スケジュールが探索されます。可能な実行スケジュールの数はプログラムの規模に応じて指数関数的に増加するため、テスト時間を短縮するために単一の実行シナリオテストに対する[呼び出し回数](lincheck-testing-strategies-options.md#scenario-generation)は制限されています。すべての実行スケジュールを探索するために必要な呼び出し回数が指定された制限を超えると、Lincheck は探索を停止します。

Lincheck は*すべて*の実行スケジュールを解析できない場合、論理的に異なるスケジュールを均等に解析しようとします：
* Lincheck はまず、単一のプリエンプティブなスレッド切り替えを伴うすべてのスケジュールを探索し、次に2回の切り替えを伴うすべてのスケジュールを探索する、というように進めます。
* 次に探索するスケジュールを選択する際、Lincheck は新しい場所でのスレッド切り替えを伴うスケジュールを優先します。

### 例：1回のスレッド切り替えを伴うスケジュール {id="example-schedules-with-one-thread-switch"}

2スレッドのシナリオにおいて、Lincheck が単一のプリエンプティブなスレッド切り替えを伴う実行スケジュールをどのようにモデル化するかを確認してください：

![スレッド間の単一のスレッド切り替えを伴う同一の2スレッドシナリオに対して Lincheck がモデル化した4つの実行スケジュールの図。](model-checking.svg){width=700}

Lincheck は最初のスレッドでのスレッド切り替えを含むスケジュールのモデル化から開始するため、次にモデル化されるスケジュールは2番目のスレッドでのスレッド切り替えを含む可能性が高くなります。これは、Lincheck が探索スケジュールの制限に達するか、すべての可能なスケジュールを使い果たすまで続きます。

## 既知の制限事項と回避策 {id="known-limitations-and-workarounds"}

モデル検査戦略には、以下の既知の制限事項があります。

### 緩和されたJavaメモリモデル {id="relaxed-java-memory-model"}

モデル検査を行うには、Lincheck が実行の[逐次一貫性メモリモデル](https://en.wikipedia.org/wiki/Sequential_consistency)（Sequentially consistent memory model）を前提とする必要があります。

Java で使用されている[緩和されたメモリモデル](https://en.wikipedia.org/wiki/Java_memory_model)（Relaxed memory model）は、命令の並べ替え（reordering）、メモリキャッシュの動作、およびその他の同様の影響に関連するバグを引き起こす可能性があります。モデル検査では、Lincheck はそのような影響をシミュレートできず、それらに関連するバグを検出できません。

> 関連する Issue に投票し、[GitHub](https://github.com/JetBrains/lincheck/issues/370) で進捗を確認してください。
>
{style="tip"}

ほとんどの並行性バグは、逐次一貫性メモリモデルの前提下でも検出できます。ただし、Lincheck は低レベルの影響によって引き起こされる一部のバグを見逃す可能性があります。例えば、`@Volatile` 修飾子の欠落により、ストアバッファやコンパイラの並べ替えによって引き起こされるバグが発生する可能性がありますが、これは Lincheck のモデルチェッカーでは検出できません：

```kotlin
class RelaxedMemoryModelTest {
    var x = 0 // Not @Volatile
    var y = 0 // Not @Volatile

    @Test
    fun modelCheckingTest() = Lincheck.runConcurrentTest {
        thread {
            x = 1
            y = 1
        }
        thread {
            if (y == 1 && x == 0) {
                // Code in this block might be executed on real hardware because of
                // store buffer and compiler reordering.
                // Lincheck cannot model this behavior with model checking.
                error("Unreachable under sequential consistency")
            }
        }
    }
}
```

#### 回避策 {id="workaround-relaxed-java-memory-model"}

逐次一貫性メモリモデルを前提とせずに並行コードをテストしたい場合、Lincheck は並行データ構造向けの[ストレステスト戦略](lincheck-testing-strategies.md#stress-testing)を提供しています。

### シナリオ外で作成されたスレッド {id="threads-created-outside-the-scenario"}

Lincheck は、並行シナリオの内部で作成されたスレッドのみを追跡できます。[コルーチンでデフォルトのディスパッチャ](https://kotlinlang.org/docs/coroutine-context-and-dispatchers.html)を使用している場合や、Java の [`ForkJoinPool`](https://docs.oracle.com/javase/8/docs/api/java/util/concurrent/ForkJoinPool.html) の共通スレッドプールを使用している場合など、外部で作成されたスレッドで発生したバグは見逃す可能性があります。

> 関連する Issue に投票し、[GitHub](https://github.com/JetBrains/lincheck/issues/388) で進捗を確認してください。
>
{style="tip"}

#### 回避策 {id="workaround-externally-created-threads"}

固定スレッドプール（Fixed thread pool）を使用してください：

* ローカルのコルーチンディスパッチャとして
* `ForkJoinPool` で使用される共通スレッドプールの代わりに

これにより、Lincheck は並行シナリオにおけるスレッドのライフサイクルとアクティビティを確実に追跡できるようになります：

<tabs>
 <tab id="coroutines" title="ローカルのコルーチンディスパッチャとして">
     <code-block lang="kotlin" code="class FixedThreadPoolDispatcherTest {&#10;    @Test&#10;    fun test() = Lincheck.runConcurrentTest {&#10;        val dispatcher = Executors.newFixedThreadPool(nThreads).asCoroutineDispatcher()&#10;        dispatcher.use {&#10;            runBlocking(dispatcher) {&#10;                val counter = AtomicInteger(0)&#10;                val coro = launch {&#10;                    while (isActive) { counter.getAndIncrement() }&#10;                }&#10;                coro.cancel()&#10;                coro.join()&#10;            }&#10;        }&#10;    }&#10;}"/>
 </tab>
 <tab id="forkjoinpool" title="共通スレッドプールの代わりに">
     <code-block lang="kotlin" code="class FixedThreadPoolExecutorServiceTest {&#10;    @Test&#10;    fun test() = Lincheck.runConcurrentTest {&#10;        val executorService = Executors.newFixedThreadPool(nThreads)&#10;        try {&#10;            val counter = AtomicInteger(0)&#10;            val task = Runnable { counter.getAndIncrement() }&#10;            val future1 = executorService.submit(task)&#10;            val future2 = executorService.submit(task)&#10;            future1.get()&#10;            future2.get()&#10;        } finally {&#10;            executorService.shutdown()&#10;        }&#10;    }&#10;}"/>
 </tab>
</tabs>

### スレッドローカル変数 {id="thread-local-variables"}

Lincheck は、同じシナリオの複数回の呼び出しの間でスレッドローカル変数をリセットしません（[トップレベルの `var` プロパティおよび `companion object` のプロパティ](#controlled-sources-of-non-determinism)で行うようなリセットは行われません）。これにより、同じテストの実行間で不整合が生じます。

> 関連する Issue に投票し、[GitHub](https://github.com/JetBrains/lincheck/issues/571) で進捗を確認してください。
>
{style="tip"}

例：

```kotlin
class ThreadLocalVariableTest {
    @Test
    fun modelCheckingTest() = Lincheck.runConcurrentTest {
        var counter = getLocalCounter()
        var t = thread { counter.getAndIncrement() }
        t.join()
        check(counter.get() == 1)
    }

    private fun getLocalCounter() = localCounter.get()
}

// Using ThreadLocal to create a variable leads to a failed test
private val localCounter: ThreadLocal<AtomicInteger> = ThreadLocal.withInitial {
    AtomicInteger(0)
}
```

このテストは、シナリオの呼び出しをまたいでカウンターの値が蓄積されるため、エラーで失敗します：

```text
| ---------------------------------------------------------------------------------------- |
|                   Main Thread                   |                Thread 1                |
| ---------------------------------------------------------------------------------------- |
| getLocalCounter(): AtomicInteger#1              |                                        |
| thread(block = Lambda#1): Thread#1              |                                        |
| switch (reason: waiting for Thread 1 to finish) |                                        |
|                                                 | run()                                  |
|                                                 |   counter ➜ AtomicInteger#1            |
|                                                 |   AtomicInteger#1.getAndIncrement(): 2 |
| Thread#1.join()                                 |                                        |
| counter.element ➜ AtomicInteger#1               |                                        |
| AtomicInteger#1.get(): 3                        |                                        |
| ---------------------------------------------------------------------------------------- |
```

#### 回避策 {id="workaround-thread-local-variables"}

スレッド ID をキーとして値を `ConcurrentHashMap` に格納することにより、スレッドローカル変数を手動で作成します：

```kotlin
class ThreadLocalVariableWorkaroundTest {
    var threadLocalCounters = ConcurrentHashMap<Long, AtomicInteger>()

    @Test
    fun modelCheckingTest() = Lincheck.runConcurrentTest {
        var counter = getLocalCounter()
        var t = thread { counter.getAndIncrement() }
        t.join()
        check(counter.get() == 1)
    }

    private fun getLocalCounter() = threadLocalCounters.computeIfAbsent(Thread.currentThread().id) {
        AtomicInteger(0)
    }
}
```

`threadLocalCounters` は[トップレベルの `var` プロパティ](#controlled-sources-of-non-determinism)であるため、Lincheck は呼び出しの合間にこれをリセットし、値の蓄積問題を回避します。

### 弱参照 {id="weak-references"}

Lincheck は、弱参照でのみ参照されているオブジェクトをガベージコレクターがいつ削除するかを制御しません。そのようなオブジェクトに対して `get()` を呼び出すと、非決定論的な結果が生じます。弱参照を使用していてもテストが正常にパスすることはありますが、Lincheck が[同じテストの実行間で不整合](#deterministic-exploration)を検出した場合、非決定性エラーを発生させます。

> 関連する Issue に投票し、[GitHub](https://github.com/JetBrains/lincheck/issues/279) で進捗を確認してください。
>
{style="tip"}

### 時間 API の呼び出し {id="time-api-calls"}

Lincheck は、[同じテストの実行間での不整合を防ぐため](#deterministic-exploration)、常に事前定義された定数を返すことで `java.lang.System.nanoTime()` および `java.lang.System.currentTimeMillis()` の呼び出しをシミュレートします。

このアプローチでは、タイムアウト、経過時間の比較、レート制限、または経過時間に依存するその他のロジックを正しくシミュレートできない場合があります。

> 関連する Issue に投票し、[GitHub](https://github.com/JetBrains/lincheck/issues/390) で進捗を確認してください。
>
{style="tip"}

### I/O API の呼び出し {id="i-o-api-calls"}

Lincheck は、[同じテストの実行間での不整合を防ぐため](#deterministic-exploration)、ファイルやソケットに対する操作を含む I/O API の呼び出しをサポートしていません。

> 関連する Issue に投票し、[GitHub](https://github.com/JetBrains/lincheck/issues/1027) で進捗を確認してください。
>
{style="tip"}

I/O API を呼び出すと `java.lang.IllegalStateException` が発生します：

```kotlin
class FilesCreateTempFileTest {
    @Operation
    fun operation(): List<String> = List(10) {
        val tempFile = Files.createTempFile("test-prefix", ".txt")
        require(Files.exists(tempFile)) { "File was not created: $tempFile" }
        tempFile.toString()
    }

    // The test fails with the following error message:
    // "java.lang.IllegalStateException: File operations are not supported in Lincheck"
    @Test
    fun modelChecking() = Lincheck.runConcurrentTest(LincheckSettings { modelChecking() }, this::class)
}
```

### 仮想スレッド {id="virtual-threads"}

[仮想スレッド](https://docs.oracle.com/en/java/javase/21/core/virtual-threads.html)（Virtual threads）のサポートは検証されておらず、保証されません。サポートが検証されるまでは、モデル検査を必要とするシナリオにはプラットフォームスレッドの使用を検討してください。

> 関連する Issue に投票し、[GitHub](https://github.com/JetBrains/lincheck/issues/261) で進捗を確認してください。
>
{style="tip"}

## 関連項目 {id="see-also"}

* モデル検査を使用して[任意の並行コードをテストする](lincheck-testing-arbitrary-code.md)
* モデル検査を使用して[並行データ構造をテストする](lincheck-how-to-test-data-structures.md)
* [Lincheck テスト戦略を設定する](lincheck-testing-strategies-options.md)
* [モデル検査とストレステストの比較](lincheck-testing-strategies.md)