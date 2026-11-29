[//]: # (title: データ構造のテスト方法)
[//]: # (description: Lincheck を使用して並行データ構造をテストする方法を学びます:)
[//]: # (テストを設定し、テストプロセスの内部動作を理解します。)

Lincheck は、並行データ構造をテストするための宣言的なインターフェースを提供します。
テストをどのように実行するかを記述する代わりに、テストする必要があるすべての操作を宣言するだけで、Lincheck が並行実行シナリオを生成し、実行して、その結果を分析します。

Lincheck を使用して、この `Counter` データ構造をテストしてみましょう:

```kotlin
```
{ src="kotlinx-lincheck/CounterStructureTest.kt" include-symbol="Counter" }

1. テストクラスを作成します:

    ```kotlin
    class CounterTest {
    }
    ```

2. データ構造のインスタンスを保持するクラスプロパティを作成します:

   ```kotlin
   private val c = Counter()
   ```

3. テストしたい操作をメンバ関数として宣言し、`@Operation` アノテーションを付加します:

   ```kotlin
   ```
   { src="kotlinx-lincheck/CounterStructureTest.kt" include-symbol="CounterStructureTest.inc,CounterStructureTest.dec" }

   このアノテーションは、実行シナリオを生成する際にどのメソッドを含めるかを Lincheck に伝えます。    

4. `Lincheck.runConcurrentTest()` を使用してテスト関数を宣言し、`@Test` アノテーションを付加します。

   ```kotlin
   ```
   { src="kotlinx-lincheck/CounterStructureTest.kt" include-symbol="CounterStructureTest.test" }

   > モデル検査（model checking）とストレステスト（stress testing）の違いについては、[テスト戦略](lincheck-testing-strategies.md)の記事を参照してください。
   >
   {style="tip"}

5. テストを実行します。テストが失敗した場合、Lincheck は不正な動作につながったシナリオを含むエラーレポートを生成します:

    ```text
    = Invalid execution results =
    | -------------------- |
    | Thread 1  | Thread 2 |
    | -------------------- |
    | dec(): -1 | inc(): 1 |
    | -------------------- |
    ```

## テストプロセス {id="the-testing-process"}

データ構造をテストする際、Lincheck は実行シナリオのリストを生成し、それらを実行して結果を分析します。

次の `Counter` データ構造について考えてみましょう:

![inc() と dec() の2つのメソッドを持つ Counter データ構造の図](counter_structure.svg){width=150}

これをテストするために、Lincheck は次のステップを実行します:

1. 宣言された操作を異なるスレッド間でランダムに配置することにより、ランダムな実行シナリオのリストを生成します:

   ![4つの実行シナリオの図。各シナリオでは、2つのスレッド内で操作が異なる順序で配置されています。](execution_scenarios.svg){width=400}

   Lincheck が提供する[設定オプション](lincheck-testing-strategies-options.md#scenario-generation)を使用して、スレッド数やスレッドごとの操作数を指定できます。

2. 指定されたテスト戦略（[モデル検査またはストレステスト](lincheck-testing-strategies.md)）を使用して、生成されたシナリオを実行します。生成された各シナリオは複数回実行され、異なる実行スケジュールが調査されます:

   ![4つの実行スケジュールの図。すべてのスケジュールは1つの実行シナリオに対応しています。各スケジュールにおいて、操作は異なるタイミングで相互に割り込みます。](execution_schedules.svg){width=400}

3. 正当性特性（correctness property）に照らして実行結果を検証します。デフォルトでは[線形化可能性（linearizability）](https://en.wikipedia.org/wiki/Linearizability)です。

   ![検証プロセスの図。1つの実行スケジュールの結果が、同じ操作を順次実行した結果と比較されます。](verification.svg){width=300}

   このステップにおいて、Lincheck は[検証関数](lincheck-results-validation.md)が提供されている場合、データ構造の検証を行うこともできます。

## 例: Treiber スタック構造の実装をテストする {id="example-test-an-implementation-of-a-treiber-stack-structure"}

[Treiber スタック（Treiber Stack）](https://en.wikipedia.org/wiki/Treiber_stack)の*誤った*実装について考えてみましょう:

```kotlin
```
{ src="kotlinx-lincheck/TreiberStackTest.kt" include-symbol="TreiberStack" }

Lincheck でこの構造をテストし、混入されたバグがプログラムの動作にどのように影響するかを調べることができます:

1. テスト構造を作成します:

   ```kotlin
   ```
   { src="kotlinx-lincheck/TreiberStackTest.kt" include-symbol="TreiberStackTest" }

2. テストを実行します。Lincheck はエラーレポートを生成し、不正な動作を引き起こす実行シナリオを提示します:

   ```text
   | ------------------------------ |
   |   Thread 1    |    Thread 2    |
   | ------------------------------ |
   | push(1): void |                |
   | ------------------------------ |
   | pop(): 1      | push(-1): void |
   | ------------------------------ |
   | pop(): -1     |                |
   | pop(): 1      |                |
   | ------------------------------ |
   ```

   この図は、操作が異なるスレッド間でどのように配置されているかと、各操作の戻り値を示しています。また、Lincheck は誤った結果につながる具体的なスレッドのインターリーブ（交互実行）も提示します:

   ```text
   | ----------------------------------------------------- |
   |                  Thread 1                  | Thread 2 |
   | ----------------------------------------------------- |
   | push(1)                                    |          |
   | ----------------------------------------------------- |
   | pop(): 1                                   |          |
   |   stack.pop(): 1                           |          |
   |     top.get(): Node#1                      |          |
   |     switch                                 |          |
   |                                            | push(-1) |
   |     oldHead.getNext(): null                |          |
   |     top.compareAndSet(Node#1, null): false |          |
   |     oldHead.getItem(): 1                   |          |
   |   result: 1                                |          |
   | ----------------------------------------------------- |
   | pop(): -1                                  |          |
   | pop(): 1                                   |          |
   | ----------------------------------------------------- |
   ```

   この実装では別のスレッドが `pop()` 関数に割り込むことを考慮していないため、本来あり得ないはずの `1` が `pop()` から2回返されてしまいます。

3. データ構造を修正します。正しい実装では、結果を返す前に `oldHead` 変数を最新の値に更新します:

   ```kotlin
   ```
   { src="kotlinx-lincheck/TreiberStackTest.kt" include-symbol="TreiberStackCorrect.pop" }

## 次のステップ {id="what-s-next"}

Lincheck で利用可能な[テスト戦略](lincheck-testing-strategies.md)について学びます。

## 関連項目 {id="see-also"}

* [操作引数の生成](lincheck-argument-generation-constraints.md)
* [操作実行オプションの設定](lincheck-operation-execution-options.md)
* [ノンブロッキング進行保証のチェック](lincheck-progress-guarantees.md)
* [アルゴリズムの順次仕様の定義](lincheck-results-validation.md)