[//]: # (title: 結果の検証とバリデーション)
[//]: # (description: Lincheckが並行実行の結果をどのように検証するかを学びます。)

並行データ構造に対して生成されたシナリオを実行した後、Lincheckは指定された検証モデル（例えば線形化可能性（linearizability）など）に照らし合わせて結果を検証し、オプションとしてユーザーが提供したバリデーション関数に照らし合わせてデータ構造の最終状態をチェックします。

## 検証（Verification） {id="verification"}

検証プロセスの間、Lincheckは並行シナリオ内の操作について、並行実行と同じ結果をもたらす逐次実行（sequential execution）を見つけようと試みます。

![Lincheckにおける検証プロセスの図。Lincheckは並行実行をさまざまな逐次実行と比較します。](verification-process.svg){width=700}

[検証モデル](#verification-models)によっては、逐次実行に対して追加の制約が存在する場合があります。検証プロパティに一致する逐次実行が観測された結果を再現できない場合、Lincheckはエラーを報告します。

### 逐次仕様（Sequential specification） {id="sequential-specification"}

デフォルトでは、検証プロセスの間、Lincheckは*並行*データ構造の操作を使用して逐次実行を構築します。

一致する操作を持つ逐次データ構造を指定することで、以下が可能になります。
* 並行データ構造が逐次データ構造と同じ結果を提供することを確認する。

  通常、シングルスレッド実装はスレッドセーフな実装よりも単純であるため、正確性の検証がはるかに容易です（例えば、`HashMap` と `ConcurrentHashMap`、`LinkedList` と `ConcurrentLinkedQueue` など）。

  ある構造の2つのバージョンの実行結果を比較することで、より複雑な並行構造が、シングルスレッド環境において単純な構造と同様に動作することを確認できます。

* 逐次的な正確性と並行処理の安全性の両方を単一のテストで検証する。

![Lincheckにおける検証プロセスの図。Lincheckは並行実行をさまざまな逐次実行と比較します。逐次実行は、指定された逐次バージョンの構造の操作を使用します。](verification-process-seq.svg){width=700}

データ構造の逐次バージョンを指定するには:

1. Lincheckによってテストされるすべての並行関数の逐次バージョンを持つデータ構造を実装します。
2. `scenarioGeneration` で `sequentialSpecification` オプションを設定します。

   ```kotlin
   ```
   { src="kotlinx-lincheck/SequentialSpecificationTest.kt" include-symbol="ConcurrentLinkedQueueTest.stressTest" }

`ConcurrentLinkedQueue` の逐次仕様としてシングルスレッドの `LinkedList` を使用するLincheckテストの例:

```kotlin
```
{ src="kotlinx-lincheck/SequentialSpecificationTest.kt" include-symbol="ConcurrentLinkedQueueTest,SequentialQueue" }

### 検証モデル {id="verification-models"}

デフォルトでは、Lincheckは並行実行の結果を線形化可能性（linearizability）モデルに照らし合わせて検証します。
別の検証モデルを適用するには、`verifier` オプションを使用します。

```kotlin
```
{ src="kotlinx-lincheck/LinearizabilitySerializabilityTest.kt" include-symbol="ConcurrentQueueTest.customVerifierTest" }

Lincheckは以下の検証（verifier）クラスを提供しています。

* `LinearizabilityVerifier` – デフォルトのオプションです。並行実行における操作間の["happens-before"（先行発生）](https://en.wikipedia.org/wiki/Happened-before)関係を保持する逐次実行が存在する場合、並行実行は有効と判定されます。
* `QuiescentConsistencyVerifier` – *静止整合性（quiescent consistency）*モデルを使用します。これは線形化可能性モデルと同様に機能しますが、`@QuiescentConsistent` アノテーションが付いた操作には "happens-before" の制約が適用されません。

   ```kotlin
   @Operation
   @QuiescentConsistent
   fun someOperation() = { ... }
   ```

   > `QuiescentConsistencyVerifier` は実際の[静止点（quiescent points）](https://bura.brunel.ac.uk/bitstream/2438/9717/1/Fulltext.pdf)を追跡しません。
   > そのため、検証器は静止点の境界をまたいで発生するバグを見逃す可能性があります。
   >
   {style="note"}

* `SerializabilityVerifier` – *直列化可能性（serializability）*モデルを使用します。"happens-before" 制約に関係なく、並行実行と同じ結果に至る何らかの逐次実行（任意の順序）が存在する場合、並行実行は有効と判定されます。並行操作の相対的な順序が重要ではない構造に使用できます。

#### 直列化可能性と線形化可能性の比較 {id="compare-serializability-and-linearizability"}

2つのモデルの違いを理解するために、データ構造が直列化可能（serializable）であっても線形化可能（linearizable）ではないケースを見てみましょう。

1. 次のようなデータ構造を考えます。

   ```kotlin
   ```
   { src="kotlinx-lincheck/LinearizabilitySerializabilityTest.kt" include-symbol="ConcurrentQueue" }

   この並行構造は誤った動作をします。通常のキューのように要素を格納しますが、それらをランダムに返します。

2. 要素を正しく格納して返す、キューの逐次バージョンを実装します。

   ```kotlin
   ```
   { src="kotlinx-lincheck/LinearizabilitySerializabilityTest.kt" include-symbol="CorrectSequentialQueue" }

3. テストクラスを作成し、`put()` および `poll()` 操作を宣言します。

   ```kotlin
   ```
   { src="kotlinx-lincheck/LinearizabilitySerializabilityTest.kt" include-lines="35-43,84" }

4. 直列化可能性テストを宣言して実行します。

   ```kotlin
   ```
   { src="kotlinx-lincheck/LinearizabilitySerializabilityTest.kt" include-symbol="ConcurrentQueueTest.serializabilityTest" }

   これは正常にパスするはずです。

5. 線形化可能性テストを宣言して実行します。

   ```kotlin
   ```
   { src="kotlinx-lincheck/LinearizabilitySerializabilityTest.kt" include-symbol="ConcurrentQueueTest.linearizabilityTest" }

   テストは失敗し、次のようなレポートが出力されます。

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

   直列化可能性テストがパスするため、`poll(): 1` を生成する `SequentialQueue` 操作の*何らかの*逐次順序が存在します。例えば以下のようになります。

   ![シングルスレッドのシナリオに並べ替えられた、2スレッドのシナリオにおける操作のアニメーション。スレッド2が最初に実行され、`put(2)`、次に `put(1)` の2つの操作があります。スレッド1が2番目に実行され、`put(3)`、次に `poll(): 1` の2つの操作があります。シングルスレッドのシナリオでは、`put(1)`、`put(2)`、`put(3)`、`poll(): 1` の順序で操作が行われます。`put(1)` が最初の操作になったため、`poll()` は値 `1` を正しく返します。](reorder.gif){width=500}

   しかし、線形化可能性は操作の順序をさらに制限します。並行実行において操作 `A` が操作 `B` の開始前に終了した場合、逐次実行でも `A` は `B` の前に実行されなければなりません。線形化可能な実行の例は次のようになります。

   ![シングルスレッドのシナリオに並べ替えられた、2スレッドのシナリオにおける操作のアニメーション。スレッド1が最初に実行され、`put(1)`、次に `put(2)` の2つの操作があります。スレッド2が2番目に実行され、`poll(): 1`、次に `poll(): 2` の2つの操作があります。シングルスレッドのシナリオでは、`put(1)`、`put(2)`、`poll(): 1`、`poll(): 2` の順序で操作が行われます。すべての `poll()` 操作が正しい値を返します。](reorderLin.gif){width=500}

   検証中、Lincheckは `put()` 操作を並べ替えることができないため、線形化可能性の制約に適合する逐次実行を見つけることができません。その結果、テストが失敗します。

## バリデーション（Validation） {id="validation"}

デフォルトでは、Lincheckは生成されたシナリオの実行後に並行データ構造の状態をバリデーションしません。
最終状態をチェックするには、テストクラスのバリデーション関数に `@Validate` アノテーションを付与します。

```kotlin
```
{ src="kotlinx-lincheck/ValidationTest.kt" include-symbol="ValidationTest.validate" }

バリデーション関数の要件:
* 引数を受け取らないこと。
* データ構造が無効な状態にある場合は例外をスローすること。

## 次のステップ {id="what-s-next"}

* [引数生成制約の設定](lincheck-argument-generation-constraints.md)
* [操作実行の設定](lincheck-operation-execution-options.md)
* [ノンブロッキング進行保証のチェック](lincheck-progress-guarantees.md)