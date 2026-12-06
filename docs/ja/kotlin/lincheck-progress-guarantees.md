[//]: # (title: 進行保証)
[//]: # (description: Lincheck でアルゴリズムのオブストラクションフリー性をチェックする方法を学びます。)

多くの並行アルゴリズムは、ウェイトフリー（wait-freedom）、ロックフリー（lock-freedom）、オブストラクションフリー（obstruction-freedom）などの[ノンブロッキング進行保証](https://en.wikipedia.org/wiki/Non-blocking_algorithm)を提供します。

Lincheck はオブストラクションフリー性の検証のみをサポートしています。ただし、ロックフリーおよびウェイトフリーのアルゴリズムはオブストラクションフリーでもあるため、オブストラクションフリー性の違反は、それらのより強い保証の違反も意味します。

プログラムのオブストラクションフリー性の保証を検証するには、`modelChecking` で `checkObstructionFreedom = true` を設定します。

```kotlin
@Test
fun modelCheckingTest() = Lincheck.runConcurrentTest(LincheckSettings {
    modelChecking { checkObstructionFreedom = true }
}, this::class)
```

> `checkObstructionFreedom` オプションは、[モデル検査 (model checking)](lincheck-testing-strategies.md#model-checking) 戦略でのみ利用可能です。
>
{style="warning"}

Lincheck は、他のすべてのスレッドが一時停止しているときにスレッドが進行できるかどうかをチェックすることで、オブストラクションフリー性を検証します。スレッドの実行が[ループでスタック](lincheck-testing-strategies-options.md#stalled-execution-detection)した場合、Lincheck はアクティブロックを報告します。

特定の関数が意図的にブロッキングである場合は、誤検出を防ぐために [`@Operation(blocking = true)`](lincheck-operation-execution-options.md#blocking-operations) でマークできます。

## 例: `ConcurrentHashMap` のオブストラクションフリー性をテストする {id="example-test-concurrenthashmap-for-obstruction-freedom"}

この例では、`ConcurrentHashMap` 構造の `put()` 関数をテストします。

1. `ConcurrentHashMapTest.kt` ファイルを作成します。
2. `ConcurrentHashMap` のテストクラスを作成し、`put()` 関数と、`checkObstructionFreedom` オプションを有効にしたテスト関数を宣言します。

   ```kotlin
   class ConcurrentHashMapTest {
       private val map = ConcurrentHashMap<Int, Int>()
   
       @Operation
       fun put(key: Int, value: Int) = map.put(key, value)
   
       @Test
       fun modelCheckingTest() = Lincheck.runConcurrentTest(LincheckSettings {
           modelChecking { checkObstructionFreedom = true }
           scenarioGeneration {
               threads = 2
               operationsPerThread = 1
           }
       }, this::class)
   }
   ```
   
   [`threads`](lincheck-testing-strategies-options.md#scenario-generation) および [`operationsPerThread`](lincheck-testing-strategies-options.md#scenario-generation) オプションは、潜在的な実行シナリオの数を減らすために使用されます。これらのオプションはテストの合否結果を変えることはありませんが、テスト時間を大幅に短縮します。

3. テストを実行します。次のようなレポートを出力して失敗するはずです。

   ```text
   = The algorithm should be non-blocking, but an active lock is detected =
   | --------------------- |
   | Thread 1  | Thread 2  |
   | --------------------- |
   | put(1, 0) | put(1, 1) |
   | --------------------- |
   
   The following interleaving leads to the error:
   | -------------------------------------------------------------------------------------------------------------- |
   |                                          Thread 1                                          |     Thread 2      |
   | -------------------------------------------------------------------------------------------------------------- |
   | put(1, 0): <hung>                                                                          |                   |
   |   map.put(1, 0)                                                                            |                   |
   |     putVal(1, 0, false)                                                                    |                   |
   |       spread(1): 1                                                                         |                   |
   |       table ➜ null                                                                         |                   |
   |       loop(1 iterations) at ConcurrentHashMap.putVal(ConcurrentHashMap.java:1016)          |                   |
   |         <iteration 1>                                                                      |                   |
   |           initTable()                                                                      |                   |
   |             loop(1 iterations) at ConcurrentHashMap.initTable(ConcurrentHashMap.java:2293) |                   |
   |             table ➜ null                                                                   |                   |
   |             switch                                                                         |                   |
   |                                                                                            | put(1, 1): <hung> |
   | -------------------------------------------------------------------------------------------------------------- |
   ```

4. `put()` 関数のアノテーションに `blocking = true` オプションを追加します。

   ```kotlin
   @Operation(blocking = true)
   fun put(key: Int, value: Int) = map.put(key, value)
   ```

5. テストを再実行します。正常に合格するはずです。

## 例: `ConcurrentSkipListMap` のオブストラクションフリー性をテストする {id="example-test-concurrentskiplistmap-for-obstruction-freedom"}

この例では、ノンブロッキングな `ConcurrentSkipListMap` 構造の `put()` 関数をテストします。

1. `ConcurrentSkipListMapTest.kt` ファイルを作成します。
2. `ConcurrentSkipListMap` のテストクラスを作成し、`put()` 関数と、`checkObstructionFreedom` オプションを有効にしたテスト関数を宣言します。

   ```kotlin
   class ConcurrentSkipListMapTest {
       private val map = ConcurrentSkipListMap<Int, Int>()
   
       @Operation
       fun put(key: Int, value: Int) = map.put(key, value)
   
       @Test
       fun modelCheckingTest() = Lincheck.runConcurrentTest(LincheckSettings {
           modelChecking { checkObstructionFreedom = true }
       }, this::class)
   }
   ```

3. テストを実行します。正常に合格するはずです。

## 関連項目 {id="see-also"}

* [引数生成制約の設定](lincheck-argument-generation-constraints.md)
* [オペレーション実行の設定](lincheck-operation-execution-options.md)
* [実行結果の検証](lincheck-results-validation.md)