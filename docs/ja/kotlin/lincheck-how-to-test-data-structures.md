[//]: # (title: データ構造のテスト方法)
[//]: # (description: Lincheck を使用して並行データ構造をテストする方法を学びます:)
[//]: # (テストをセットアップし、テストプロセスの内部動作を理解します。)

Lincheck は、並行データ構造をテストするための宣言型インターフェースを提供します。
テストの実行方法を記述する代わりに、テストする必要があるすべての操作を宣言するだけで、Lincheck が並行実行シナリオを生成して実行し、その結果を分析します。

この `Counter` データ構造を Lincheck でテストしてみましょう:

```kotlin
class Counter {
    var value = 0

    fun inc(): Int = ++value
    fun dec(): Int = --value
}
```

1. テストクラスを作成します:

    ```kotlin
    class CounterTest {
    }
    ```

2. 対象の構造のインスタンスを保持するクラスプロパティを作成します:

   ```kotlin
   private val c = Counter()
   ```

3. テストしたい操作をメンバ関数として宣言し、`@Operation` アノテーションを付加します:

   ```kotlin
   @Operation
   fun inc() = c.inc()
   
   @Operation
   fun dec() = c.dec()
   ```

   このアノテーションは、実行シナリオを生成する際にどのメソッドを含めるかを Lincheck に指示します。

4. `Lincheck.runConcurrentTest()` を使用してテスト関数を宣言し、`@Test` アノテーションを付加します。

   ```kotlin
   @Test
   fun test() = Lincheck.runConcurrentTest(this::class)
   ```

   > モデル検査（model checking）とストレステスト（stress testing）の違いについては、
   > [テスト戦略](lincheck-testing-strategies.md)の記事を参照してください。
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

この `Counter` データ構造を考えてみましょう:

![2つのメソッド `inc()` と `dec()` を持つ `Counter` データ構造の図](counter_structure.svg){width=150}

これをテストするために、Lincheck は次のステップを実行します:

1. 宣言された操作を異なるスレッド間にランダムに配置することで、ランダムな実行シナリオのリストを生成します:

   ![4つの実行シナリオの図。各シナリオでは、2つのスレッドで操作が異なる順序で配置されています。](execution_scenarios.svg){width=400}

   Lincheck が提供する[設定オプション](lincheck-testing-strategies-options.md#scenario-generation)を使用して、スレッド数やスレッドあたりの操作数を指定できます。

2. 指定されたテスト戦略（[モデル検査またはストレステスト](lincheck-testing-strategies.md)）を使用して、生成されたシナリオを実行します。さまざまな実行スケジュールを調べるために、生成された各シナリオが複数回実行されます:

   ![4つの実行スケジュールの図。すべてのスケジュールは単一の実行シナリオに対応しています。各スケジュールにおいて、操作は異なるタイミングで互いに割り込みます。](execution_schedules.svg){width=400}

3. 正確性の特性に照らして実行結果を検証します。デフォルトでは[線形化可能性（Linearizability）](https://en.wikipedia.org/wiki/Linearizability)です。

   ![検証プロセスの図。1つの実行スケジュールの結果が、順次に実行された同じ操作の結果と比較されます。](verification.svg){width=300}

   このステップにおいて、[検証関数](lincheck-results-validation.md)が提供されていれば、Lincheck はデータ構造を検証することもできます。

## 例: Treiber スタック構造の実装をテストする {id="example-test-an-implementation-of-a-treiber-stack-structure"}

[Treiber スタック（Treiber Stack）](https://en.wikipedia.org/wiki/Treiber_stack)の*正しくない*実装を考えてみましょう:

```kotlin
class TreiberStack<E> {
    private val top = AtomicReference<Node<E>?>(null)

    fun push(item: E) {
        val newHead = Node(item)
        var oldHead: Node<E>?

        do {
            oldHead = top.get()
            newHead.next = oldHead
        } while (!top.compareAndSet(oldHead, newHead))
    }

    fun pop(): E? {
        val oldHead = top.get()

        if (oldHead == null) {
            return null
        }

        val newHead = oldHead.next
        top.compareAndSet(oldHead, newHead)

        // バグ: `pop()` の実行が終了するまでに、
        // 別のスレッドがすでにこのアイテムを pop している可能性があります。
        return oldHead.item
    }

    private class Node<E>(
        val item: E,
        var next: Node<E>? = null
    )
}
```

この構造を Lincheck でテストして、混入したバグがプログラムの動作にどのように影響するかを調べることができます:

1. テスト構造を作成します:

   ```kotlin
   class TreiberStackTest {
       private val stack = TreiberStack<Int>()
   
       @Operation
       fun push(value: Int) = stack.push(value)
   
       @Operation
       fun pop(): Int? = stack.pop()
   
       @Test
       fun modelCheckingTest() = Lincheck.runConcurrentTest(LincheckSettings { modelChecking() }, this::class)
   }
   ```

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

   この図は、操作が異なるスレッドにどのように配置されているか、および操作の戻り値を示しています。Lincheck はまた、不正な結果につながる特定のスレッドのインターリーブ（交互実行）も提供します:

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

   この実装では別のスレッドが `pop()` 関数に割り込むことを考慮していないため、本来あり得ないはずの `1` が `pop()` から2回返されています。

3. データ構造を修正します。正しい実装では、結果を返す前に `oldHead` 変数を最新の値に更新します:

   ```kotlin
   fun pop(): E? {
       var oldHead: Node<E>?
       var newHead: Node<E>?
   
       do {
           oldHead = top.get()
           if (oldHead == null) return null
           newHead = oldHead.next
       } while (!top.compareAndSet(oldHead, newHead))
   
       return oldHead.item
    }
   ```

## 次のステップ {id="what-s-next"}

Lincheck で利用可能な[テスト戦略](lincheck-testing-strategies.md)について学びましょう。

## 関連項目 {id="see-also"}

* [操作の引数の生成](lincheck-argument-generation-constraints.md)
* [操作の実行オプションの設定](lincheck-operation-execution-options.md)
* [ノンブロッキング進行保証の検証](lincheck-progress-guarantees.md)
* [アルゴリズムの順次仕様の定義](lincheck-results-validation.md)