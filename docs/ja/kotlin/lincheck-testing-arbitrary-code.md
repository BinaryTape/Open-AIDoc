[//]: # (title: 任意のコードのテスト)
[//]: # (description: Lincheckの `runConcurrentTest()` 関数を使用して任意の並行コードをテストする方法を学びます。)

Lincheckは、任意の並行コードをテストするための `runConcurrentTest()` 関数を提供しています。

`runConcurrentTest()` 関数は並行コードのブロックを複数回実行し、モデル検査（model checking）を使用して潜在的な実行スケジュールを探索します。

Lincheckで並行コードをテストするには：

1. テストクラスを作成します：

   ```kotlin
   ```
   { src="kotlinx-lincheck/CounterTestWithInvocations.kt" include-lines="8,24" }

2. `runConcurrentTest()` を使用して、メンバー関数としてテスト関数を作成します：

   ```kotlin
   ```
   { src="kotlinx-lincheck/CounterTestWithInvocations.kt" include-symbol="CounterTestWithInvocations.test" }

   > 関数のパラメーターは省略可能です。探索する実行スケジュールの数を指定します。
   > デフォルト値は `10_000` です。
   >
   {style="tip"}

3. テストを実行します。テストが失敗した場合、Lincheckは誤った動作を引き起こす実行スケジュールを含むレポートを生成します。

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

## 例：`ConcurrentHashMap` 関数のテスト {id="example-test-concurrenthashmap-functions"}

`ConcurrentHashMap` 関数の以下のテストについて考えてみます：

```kotlin
```
{ src="kotlinx-lincheck/ConcurrentHashMapDeadlockTest.kt" }

Lincheckがデッドロックを引き起こす実行スケジュールを見つけるため、このテストは失敗します：

1. スレッド2が `key2` をインデックス1のバケットにマッピングし、このバケットにロックをかけて、`computeIfAbsent("key1")` の実行を開始します。スレッド2が `key1` をマッピングして `key1` のバケットをロックする**前に**、実行がスレッド2からスレッド1へと切り替わります。
2. スレッド1が `key1` をインデックス0のバケットにマッピングし、このバケットにロックをかけて、`computeIfAbsent("key2")` の実行を開始します。スレッド1は `key2` をインデックス1のバケットにマッピングしてロックを試みますが、そのバケットはすでにスレッド2によってロックされています。実行がスレッド1からスレッド2へと切り替わります。
3. スレッド2が `key1` のバケットをロックしようとしますが、すでにスレッド1によってロックされています。

両方のスレッドがロックされたため、実行時にデッドロックが発生しました。

![失敗したテストのLincheckレポートのスクリーンショット。](concurrenthashmapdeadlock.png){thumbnail="true" width=700}

## 次のステップ {id="what-s-next"}

[Lincheckを使用したデータ構造のテスト方法](lincheck-how-to-test-data-structures.md)を学びましょう。

## 関連項目 {id="see-also"}

* [Lincheckにおけるモデル検査](lincheck-model-checking.md)
* [Kotlin MultiplatformプロジェクトにおけるLincheck](lincheck-kmp.md)