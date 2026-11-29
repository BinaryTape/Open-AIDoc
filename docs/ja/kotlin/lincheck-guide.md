[//]: # (title: 概要)
[//]: # (description: LincheckはJVM上で並行処理コードをテストするためのフレームワークです。Lincheckはコード内の潜在的な) 
[//]: # (スレッドのインターリーブを探索し、誤った動作につながるものを検出します。)

Lincheckは、JVM上で並行処理コードをテストするためのフレームワークです。テスト実行時、Lincheckはプログラムの潜在的なスレッドのインターリーブ（thread interleaving）を探索し、誤った動作を引き起こすものを報告します。

> [Kotlin Multiplatform](https://kotlinlang.org/docs/multiplatform/get-started.html)プロジェクトでは、Lincheckを使用してテストできるのはJVM上のコードのみです。
> 
{style="note"}

Lincheckでの並行処理テストでは、各スレッドに対する操作と期待されるアサーションをリストアップするだけで十分です。残りの処理はLincheckが自動で行います。

```kotlin
```
{ src="kotlinx-lincheck/CounterTest.kt" include-symbol="CounterTest" }

テストが失敗した場合、Lincheckはエラーにつながったスレッドのインターリーブとスレッド切り替えポイント（thread switch points）を提示します。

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

## Lincheckの仕組み {id="how-lincheck-works"}

JVMが並行処理コードを実行するたびに、スレッド間での操作の実行順序が変わる可能性があります。
たとえば、ある操作が別のスレッドの操作によって割り込まれることがあります。これ自体はエラーではありませんが、コードに並行処理のバグがある場合はエラーにつながる可能性があります。

![プログラムの実行シナリオを実行スケジュールと比較した図。最初の実行スケジュールでは、操作が順番に実行されます。2番目の実行スケジュールでは、最初の操作が2番目の操作によって割り込まれます。](scenario-vs-schedule.png){ width="700" }

> _実行シナリオ（execution scenario）_ は、操作が各スレッドにどのように分散されるか、および各スレッド内での実行順序を定義します。
> 
> _実行スケジュール（execution schedule）_（_スレッドのインターリーブ（thread interleaving）_ とも呼ばれます）は、すべてのスレッドにわたるすべての操作の実行順序を定義します。
>
{style="tip"}

Lincheckは、誤った動作につながる実行スケジュールを見つけるために、2つのテスト戦略を実装しています。
* **モデル検査（Model checking）**：Lincheckは、プログラムに明示的なスレッド切り替え命令を挿入することでスケジューリングを制御します。これらの命令は、同期ポイントや共有メモリアクセスに配置されます。モデル検査により、Lincheckはエラーにつながる正確な実行トレースを生成できます。
* **ストレステスト（Stress testing）**：オペレーティングシステムがスケジューリングを制御します。Lincheckは各シナリオを複数回実行し、エラーが見つかる可能性を高めます。

## Lincheckをさらに詳しく {id="explore-lincheck"}

* [Lincheck入門](lincheck-getting-started.md)で、Lincheckの機能をステップバイステップで学びます。
* Lincheckにおける[並行データ構造をテストするための宣言的アプローチ](lincheck-how-to-test-data-structures.md)について学びます。

## 関連情報 {id="learn-more"}

* Nikita Koval による「How we test concurrent algorithms in Kotlin Coroutines」: [動画](https://youtu.be/jZqkWfa11Js)。KotlinConf 2023
* Maria Sokolova によるワークショップ「Lincheck: Testing concurrency on the JVM」: [Part 1](https://www.youtube.com/watch?v=YNtUK9GK4pA)、[Part 2](https://www.youtube.com/watch?v=EW7mkAOErWw)。Hydra 2021
* Nikita Koval 他による「Lincheck: A Practical Framework for Testing Concurrent Data Structures on JVM」: [論文](https://nikitakoval.org/publications/cav23-lincheck.pdf)。2023