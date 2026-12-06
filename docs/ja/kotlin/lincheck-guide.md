[//]: # (title: 概要)
[//]: # (description: Lincheck は JVM 上で並行コードをテストするためのフレームワークです。Lincheck はコード内の潜在的なスレッドのインターリーブを探索し、不正な動作を引き起こすものを検出します。)

Lincheck は、JVM 上で並行コードをテストするためのフレームワークです。テストを実行すると、Lincheck はプログラムの潜在的なスレッドのインターリーブ（thread interleaving）を探索し、不正な動作を引き起こすものをレポートします。

> [Kotlin Multiplatform](https://kotlinlang.org/docs/multiplatform/get-started.html) プロジェクトでは、Lincheck を使用して JVM 上のコードのみをテストできます。
> 
{style="note"}

Lincheck による並行性テストでは、各スレッドの操作と期待されるアサーションをリストアップするだけで済みます。残りの処理は Lincheck が行います。

```kotlin
class CounterTest {
    @Test // テスト関数の宣言
    fun test() = Lincheck.runConcurrentTest {
        var counter = 0

        // カウンターを並行してインクリメント
        val t1 = thread { counter++ }
        val t2 = thread { counter++ }

        // スレッドの終了を待機
        t1.join()
        t2.join()

        // 両方のインクリメントが適用されたことを確認
        assertEquals(2, counter)
    }
}
```

テストが失敗した場合、Lincheck はエラーを引き起こしたスレッドのインターリーブとスレッド切り替えポイントを提供します。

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

## Lincheck の仕組み {id="how-lincheck-works"}

JVM が並行コードを実行する際、スレッド間での操作の実行順序が変化する可能性があります。
例えば、あるスレッドの操作が別のスレッドの操作によって割り込まれることがあります。これ自体はエラーではありませんが、コードに並行処理のバグが存在する場合、エラーにつながる可能性があります。

![プログラムの実行シナリオと実行スケジュールを比較した図。1つ目の実行スケジュールでは、操作が順番に実行されます。2つ目の実行スケジュールでは、1つ目の操作が2つ目の操作によって割り込まれます。](scenario-vs-schedule.png){ width="700" }

> **実行シナリオ（execution scenario）**は、操作がスレッド間でどのように分散されるか、および各スレッド内での実行順序を定義します。
> 
> **実行スケジュール（execution schedule）**（**スレッドのインターリーブ**とも呼ばれます）は、すべてのスレッドにおけるすべての操作の実行順序を定義します。
>
{style="tip"}

Lincheck は、不正な動作を引き起こす実行スケジュールを見つけるために、2つのテスト戦略を実装しています。
* **モデル検査（Model checking）**: Lincheck はプログラムに明示的なスレッド切り替え命令を挿入することでスケジューリングを制御します。これらの命令は、同期ポイントや共有メモリアクセスに配置されます。モデル検査により、Lincheck はエラーにつながる正確な実行トレースを生成できます。
* **ストレステスト（Stress testing）**: オペレーティングシステムがスケジューリングを制御します。Lincheck は各シナリオを複数回実行し、エラーを発見する確率を高めます。

## Lincheck を詳しく調べる {id="explore-lincheck"}

* [Lincheck 入門](lincheck-getting-started.md)で、Lincheck の機能をステップバイステップで学びます。
* Lincheck における[並行データ構造をテストするための宣言的アプローチ](lincheck-how-to-test-data-structures.md)について学びます。

## 詳細情報 {id="learn-more"}

* Nikita Koval による「How we test concurrent algorithms in Kotlin Coroutines」: [動画](https://youtu.be/jZqkWfa11Js)（KotlinConf 2023）
* Maria Sokolova によるワークショップ「Lincheck: Testing concurrency on the JVM」: [パート 1](https://www.youtube.com/watch?v=YNtUK9GK4pA)、[パート 2](https://www.youtube.com/watch?v=EW7mkAOErWw)（Hydra 2021）
* Nikita Koval らによる「Lincheck: A Practical Framework for Testing Concurrent Data Structures on JVM」: [論文](https://nikitakoval.org/publications/cav23-lincheck.pdf)（2023年）