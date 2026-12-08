[//]: # (title: 任意のコードのテスト)
[//]: # (description: Lincheck の `runConcurrentTest()` 関数を使用して、任意の並行処理コードをテストする方法を学びます。)

Lincheck は、任意の並行処理コードをテストするための `runConcurrentTest()` 関数を提供しています。

`runConcurrentTest()` 関数は並行処理コードのブロックを複数回実行し、モデル検査（Model Checking）を使用して潜在的な実行スケジュールを探索します。

Lincheck で並行処理コードをテストするには:

1. テストクラスを作成します。

   ```kotlin
   class CounterTestWithInvocations {
   }
   ```

2. `runConcurrentTest()` を使用して、メンバ関数としてテスト関数を作成します。

   ```kotlin
   @Test
   fun test() = Lincheck.runConcurrentTest(100_000) {
       var counter = 0
   
       // カウンタを並行してインクリメントします
       val t1 = thread { counter++ }
       val t2 = thread { counter++ }
   
       // スレッドの完了を待ちます
       t1.join()
       t2.join()
   
       // 両方のインクリメントが適用されたことを確認します
       assertEquals(2, counter)
   }
   ```

   > 関数のパラメータはオプションです。探索する実行スケジュールの数を指定します。
   > デフォルト値は `10_000` です。
   >
   {style="tip"}

3. テストを実行します。テストが失敗した場合、Lincheck は不正な動作につながる実行スケジュールを含むレポートを生成します。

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

## 例: `ConcurrentHashMap` 関数のテスト {id="example-test-concurrenthashmap-functions"}

`ConcurrentHashMap` 関数に対する次のテストを考えてみましょう:

```kotlin
package org.lincheck.docs

import org.jetbrains.lincheck.*
import kotlin.test.Test
import java.util.concurrent.*
import kotlin.concurrent.*

// このテストは、2つのスレッドが逆の順序でネストされた
// `computeIfAbsent` 呼び出しを実行することによって引き起こされるデッドロックを示しています。
class ConcurrentHashMapDeadlockTest {
    @Test
    fun test() = Lincheck.runConcurrentTest {
        val map = ConcurrentHashMap<String, String>()

        // `key1` をロックしながら `key2` を更新します。
        val thread1 = thread {
            map.computeIfAbsent("key1") {
                map.computeIfAbsent("key2") { "value2" }
                "value1"
            }
        }
        
        // `key2` をロックしながら `key1` を更新します。
        val thread2 = thread {
            map.computeIfAbsent("key2") {
                map.computeIfAbsent("key1") { "value1" }
                "value2"
            }
        }

        // 両方のスレッドが完了するまで待ちます。
        thread1.join()
        thread2.join()
    }
}
```

Lincheck がデッドロックを引き起こす実行スケジュールを検出するため、テストは失敗します:

1. Thread 2 は `key2` をインデックス 1 のバケットにマッピングし、このバケットにロックをかけて、`computeIfAbsent("key1")` の実行を開始します。Thread 2 が `key1` をマッピングして `key1` を持つバケットをロックする**前**に、実行が Thread 2 から Thread 1 に切り替わります。
2. Thread 1 は `key1` をインデックス 0 のバケットにマッピングし、このバケットにロックをかけて、`computeIfAbsent("key2")` の実行を開始します。Thread 1 は `key2` をインデックス 1 のバケットにマッピングしてそのバケットをロックしようとしますが、すでに Thread 2 によってロックされています。実行が Thread 1 から Thread 2 に切り替わります。
3. Thread 2 は `key1` を持つバケットをロックしようとしますが、すでに Thread 1 によってロックされています。

両方のスレッドがロックされたため、実行でデッドロックが発生しました。

![失敗したテストの Lincheck レポートのスクリーンショット。](concurrenthashmapdeadlock.png){thumbnail="true" width=700}

## 次のステップ {id="what-s-next"}

[Lincheck を使用してデータ構造をテストする](lincheck-how-to-test-data-structures.md)方法を学びましょう。

## 関連項目 {id="see-also"}

* [Lincheck におけるモデル検査](lincheck-model-checking.md)
* [Kotlin Multiplatform プロジェクトにおける Lincheck](lincheck-kmp.md)