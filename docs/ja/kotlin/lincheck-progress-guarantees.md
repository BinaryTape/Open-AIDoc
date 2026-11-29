[//]: # (title: 進行保証（Progress guarantees）)
[//]: # (description: Lincheckでアルゴリズムの障害フリー性（obstruction-freedom）を検証する方法を学びます。)

多くの並行アルゴリズムは、ウェイトフリー（wait-freedom）、ロックフリー（lock-freedom）、障害フリー（obstruction-freedom）などの[ノンブロッキング進行保証（non-blocking progress guarantees）](https://en.wikipedia.org/wiki/Non-blocking_algorithm)を提供します。

Lincheckは障害フリー（obstruction-freedom）の検証のみをサポートしています。ただし、ロックフリーやウェイトフリーのアルゴリズムは障害フリーでもあるため、障害フリー性の違反は、それらのより強力な保証の違反も意味します。

プログラムの障害フリー性の保証を検証するには、`modelChecking` で `checkObstructionFreedom = true` を設定します。

```kotlin
```
{ src="kotlinx-lincheck/NonBlockingGuaranteesTests.kt" include-symbol="ConcurrentSkipListMapTest.modelCheckingTest" }

> `checkObstructionFreedom` オプションは、[モデル検査（model checking）](lincheck-testing-strategies.md#model-checking)戦略でのみ利用可能です。
>
{style="warning"}

Lincheckは、他のすべてのスレッドが一時停止しているときにスレッドが処理を進められるかどうかをチェックすることで、障害フリー性を検証します。スレッドの実行が[ループでスタックした](lincheck-testing-strategies-options.md#stalled-execution-detection)場合、Lincheckはアクティブなロックを報告します。

特定の関数が意図的にブロッキングである場合は、[`@Operation(blocking = true)`](lincheck-operation-execution-options.md#blocking-operations) でマークして誤検知を防ぐことができます。

## 例: `ConcurrentHashMap` の障害フリー性をテストする {id="example-test-concurrenthashmap-for-obstruction-freedom"}

この例では、`ConcurrentHashMap` 構造の `put()` 関数をテストします。

1. `ConcurrentHashMapTest.kt` ファイルを作成します。
2. `ConcurrentHashMap` のテストクラスを作成し、`put()` 関数と、`checkObstructionFreedom` オプションを有効にしたテスト関数を宣言します。

   ```kotlin
   ```
   { src="kotlinx-lincheck/NonBlockingGuaranteesTests.kt" include-symbol="ConcurrentHashMapTest" }
   
   [`threads`](lincheck-testing-strategies-options.md#scenario-generation) および [`operationsPerThread`](lincheck-testing-strategies-options.md#scenario-generation) オプションは、潜在的な実行シナリオの数を減らすために使用されます。これらのオプションによってテストの合否結果が変わることはありませんが、テスト時間を大幅に短縮できます。

3. テストを実行します。テストは失敗し、次のようなレポートが出力されます。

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
   ```
   { src="kotlinx-lincheck/NonBlockingGuaranteesTests.kt" include-symbol="ConcurrentHashMapWithBlockingTest.put" }

5. テストを再実行します。今度は正常にパスするはずです。

## 例: `ConcurrentSkipListMap` の障害フリー性をテストする {id="example-test-concurrentskiplistmap-for-obstruction-freedom"}

この例では、ノンブロッキングな `ConcurrentSkipListMap` 構造の `put()` 関数をテストします。

1. `ConcurrentSkipListMapTest.kt` ファイルを作成します。
2. `ConcurrentSkipListMap` のテストクラスを作成し、`put()` 関数と、`checkObstructionFreedom` オプションを有効にしたテスト関数を宣言します。

   ```kotlin
   ```
   { src="kotlinx-lincheck/NonBlockingGuaranteesTests.kt" include-symbol="ConcurrentSkipListMapTest" }

3. テストを実行します。正常にパスするはずです。

## 関連項目 {id="see-also"}

* [引数生成制約の設定](lincheck-argument-generation-constraints.md)
* [オペレーション実行の設定](lincheck-operation-execution-options.md)
* [実行結果の検証](lincheck-results-validation.md)