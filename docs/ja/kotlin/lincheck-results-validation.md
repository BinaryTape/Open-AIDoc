[//]: # (title: 結果の検証とバリデーション)
[//]: # (description: Lincheckが並行実行の結果を検証する方法について学びます。)

並行データ構造に対して生成されたシナリオを実行した後、Lincheckは指定された検証モデル（例えば線形化可能性（linearizability））に照らして結果を検証し、オプションとしてユーザーが提供したバリデーション関数に照らしてデータ構造の最終状態をチェックします。

## 検証（Verification） {id="verification"}

検証プロセスの間、Lincheckは並行シナリオ内の各操作について、並行実行と同じ結果をもたらす逐次実行（sequential execution）を見つけようと試みます:

![Lincheckにおける検証プロセスの図。Lincheckは並行実行をさまざまな逐次実行と比較します。](verification-process.svg){width=700}

[検証モデル](#verification-models)によっては、逐次実行に追加の制約が課される場合があります。検証プロパティを満たし、かつ観測された結果を再現できる逐次実行が見つからない場合、Lincheckはエラーを報告します。

### 逐次仕様（Sequential specification） {id="sequential-specification"}

デフォルトでは、検証プロセス中にLincheckは対象となる*並行*データ構造の操作を使用して逐次実行を構築します。

対応する操作を持つ逐次データ構造を指定することも可能です。これにより以下のメリットがあります:
* 並行データ構造が逐次データ構造と同じ結果を提供することを確認できる。

  通常、シングルスレッド実装はスレッドセーフな実装よりもシンプルであるため、正当性の検証がはるかに容易です（例えば、`HashMap` と `ConcurrentHashMap`、`LinkedList` と `ConcurrentLinkedQueue` など）。

  2つのバージョンの構造の実行結果を比較することで、より複雑な並行構造がシングルスレッド環境においてシンプルな構造と同様に動作することを確認できます。

* 1つのテストで、逐次的な正当性と並行性の安全性の両方を検証できる。

![Lincheckにおける検証プロセスの図。Lincheckは並行実行をさまざまな逐次実行と比較します。逐次実行では、指定されたデータ構造の逐次バージョンの操作が使用されます。](verification-process-seq.svg){width=700}

データ構造の逐次バージョンを指定するには:

1. Lincheckでテストするすべての並行関数の逐次バージョンを持つデータ構造を実装します。
2. `scenarioGeneration` で `sequentialSpecification` オプションを設定します:

   ```kotlin
   @Test
   fun stressTest() = Lincheck.runConcurrentTest(LincheckSettings {
       stress()
       scenarioGeneration {
           sequentialSpecification = SequentialQueue::class.java
       }
   }, this::class)
   ```

以下は、`ConcurrentLinkedQueue` の逐次仕様としてシングルスレッドの `LinkedList` を使用するLincheckテストの例です:

```kotlin
class ConcurrentLinkedQueueTest {
    private val s = ConcurrentLinkedQueue<Int>()

    @Operation
    fun add(value: Int) = s.add(value)

    @Operation
    fun poll(): Int? = s.poll()

    @Test
    fun stressTest() = Lincheck.runConcurrentTest(LincheckSettings {
        stress()
        scenarioGeneration {
            sequentialSpecification = SequentialQueue::class.java
        }
    }, this::class)
}

class SequentialQueue {
    private val s = LinkedList<Int>()

    fun add(x: Int) = s.add(x)
    fun poll(): Int? = s.poll()
}
```

### 検証モデル {id="verification-models"}

デフォルトでは、Lincheckは並行実行の結果を線形化可能性（linearizability）モデルに照らして検証します。
別の検証モデルを適用するには、`verifier` オプションを使用します:

```kotlin
@Test
fun customVerifierTest() = Lincheck.runConcurrentTest(LincheckSettings {
    modelChecking()
    scenarioGeneration {
        verifier = SerializabilityVerifier::class.java
    }
}, this::class)
```

Lincheckは以下の検証クラス（verifier classes）を提供しています:

* `LinearizabilityVerifier` – デフォルトのオプションです。並行実行内の各操作間の ["happens-before"](https://en.wikipedia.org/wiki/Happened-before)（先行発生）関係を保持する逐次実行が存在する場合、並行実行は妥当（valid）とみなされます。
* `QuiescentConsistencyVerifier` – _静止整合性（quiescent consistency）_ モデルを使用します。これは線形化可能性モデルと同様に機能しますが、`@QuiescentConsistent` でアノテーションされた操作には "happens-before" の制約が適用されません:

   ```kotlin
   @Operation
   @QuiescentConsistent
   fun someOperation() = { ... }
   ```

   > `QuiescentConsistencyVerifier` は実際の [静止ポイント（quiescent points）](https://bura.brunel.ac.uk/bitstream/2438/9717/1/Fulltext.pdf) を追跡しません。
   > そのため、静止ポイントの境界をまたいで発生するバグを見逃す可能性があります。
   >
   {style="note"}

* `SerializabilityVerifier` – _直列化可能性（serializability）_ モデルを使用します。このモデルでは、"happens-before" 制約にかかわらず、並行実行と同じ結果をもたらす逐次実行（任意の順序）が存在する場合に並行実行が妥当とみなされます。並行操作の相対的な順序が重要ではない構造に使用できます。

#### 直列化可能性と線形化可能性の比較 {id="compare-serializability-and-linearizability"}

これら2つのモデルの違いを理解するために、データ構造が直列化可能（serializable）であっても線形化可能（linearizable）ではないケースを見てみましょう:

1. 次のようなデータ構造を考えます:

   ```kotlin
   class ConcurrentQueue {
       private val elements: MutableList<Int> = ArrayList()
   
       fun put(x: Int) = synchronized(this) {
           elements += x
       }
   
       fun poll(): Int? = synchronized(this) {
           if (elements.isEmpty()) return null
           elements.shuffle()
           elements.removeAt(0)
       }
   }
   ```

   この並行構造は誤った動作をします。典型的なキューのように要素を格納しますが、要素をランダムに返します。

2. 要素を正しく格納して返すキューの逐次バージョンを実装します:

   ```kotlin
   class CorrectSequentialQueue {
       private val elements: MutableList<Int> = ArrayList()
   
       fun put(x: Int) {
           elements += x
       }
   
       fun poll(): Int? = if (elements.isEmpty()) null else elements.removeAt(0)
   }
   ```

3. テストクラスを作成し、`put()` および `poll()` 操作を宣言します:

   ```kotlin
   @Param(name = "value", gen = IntGen::class, conf = "1:2")
   class ConcurrentQueueTest {
       private val q = ConcurrentQueue()
   
       @Operation
       fun put(@Param(name = "value") x: Int) = q.put(x)
   
       @Operation
       fun poll(): Int? = q.poll()
   }
   ```

4. 直列化可能性テストを宣言して実行します:

   ```kotlin
   @Test
   fun serializabilityTest() = Lincheck.runConcurrentTest(LincheckSettings {
       modelChecking()
       scenarioGeneration {
           operationsBefore = 0
           operationsAfter = 0
           operationsPerThread = 2
           threads = 2
           // `SerializabilityVerifier` を使用
           verifier = SerializabilityVerifier::class.java
           // 構造の逐次バージョンを指定
           sequentialSpecification = CorrectSequentialQueue::class.java
       }
   }, this::class)
   ```

   このテストは成功するはずです。

5. 線形化可能性テストを宣言して実行します:

   ```kotlin
   @Test
   fun linearizabilityTest() = Lincheck.runConcurrentTest(LincheckSettings {
       modelChecking()
       scenarioGeneration {
           randomScenarios = 100
           invocationsPerScenario = 10_000
           operationsBefore = 0
           operationsAfter = 0
           operationsPerThread = 2
           threads = 2
           // 失敗したシナリオ全体を表示
           minimizeFailedScenario = false
           // 構造の逐次バージョンを指定
           sequentialSpecification = CorrectSequentialQueue::class.java
       }
   }, this::class)
   ```

   このテストは失敗し、次のようなレポートが出力されます:

   ```text
   | -------------------- |
   | Thread 1  | Thread 2 |
   | -------------------- |
   |           | put(2)   |
   |           | put(1)   |
   | put(3)    |          |
   | poll(): 1 |          |
   | -------------------- |
   ```

6. 結果を分析します。

   直列化可能性テストが成功したということは、`poll(): 1` を生成する `SequentialQueue` 操作の逐次順序が*何らかの形で*存在するということです。例えば次のようになります:

   ![2スレッドのシナリオにおける操作がシングルスレッドのシナリオに並べ替えられるアニメーション。スレッド2が最初に実行され、`put(2)`、続いて `put(1)` の2つの操作を行います。スレッド1が2番目に実行され、`put(3)`、続いて `poll(): 1` の2つの操作を行います。シングルスレッドシナリオでは操作が `put(1)`、`put(2)`、`put(3)`、`poll(): 1` の順序になります。`put(1)` が最初の操作になったため、`poll()` は正しく値 `1` を返します。](reorder.gif){width=500}

   しかし、線形化可能性では操作の順序にさらなる制約が課されます。並行実行において操作 `A` が操作 `B` の開始前に終了した場合、逐次実行においても `A` は `B` より前に実行されなければなりません。線形化可能な実行の例は次のようになります:

   ![2スレッドのシナリオにおける操作がシングルスレッドのシナリオに並べ替えられるアニメーション。スレッド1が最初に実行され、`put(1)`、続いて `put(2)` の2つの操作を行います。スレッド2が2番目に実行され、`poll(): 1`、続いて `poll(): 2` の2つの操作を行います。シングルスレッドシナリオでは操作が `put(1)`、`put(2)`、`poll(): 1`、`poll(): 2` の順序になります。すべての `poll()` 操作が正しい値を返します。](reorderLin.gif){width=500}

   Lincheckは検証中に `put()` 操作の順序を勝手に並べ替えることができないため、線形化可能性の制約を満たす逐次実行を見つけることができません。その結果、テストは失敗します。

## バリデーション（Validation） {id="validation"}

デフォルトでは、Lincheckは生成されたシナリオの実行後に並行データ構造の状態を検証（バリデーション）しません。
最終状態をチェックするには、テストクラス内のバリデーション関数に `@Validate` アノテーションを使用します:

```kotlin
@Validate
fun validate() {
    // データ構造の特定のプロパティをチェックする
    // チェックに違反した場合は例外をスローする
    check(storage.size >= 2) { "Size must be at least 2, but was ${storage.size}" }
}
```

バリデーション関数は以下の要件を満たす必要があります:
* 引数を取らないこと。
* データ構造が無効な状態にある場合は例外をスローすること。

## 次のステップ {id="what-s-next"}

* [引数生成の制約を設定する](lincheck-argument-generation-constraints.md)
* [操作の実行を設定する](lincheck-operation-execution-options.md)
* [ノンブロッキング進捗保証のチェック](lincheck-progress-guarantees.md)