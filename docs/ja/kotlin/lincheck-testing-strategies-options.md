[//]: # (title: テスト戦略の設定)
[//]: # (description: モデル検査やストレステスト向けにLincheckが提供するさまざまなオプションについて説明します。)

Lincheckは、シナリオ生成、実行ストールの検出、検証など、テスト戦略に関するさまざまな設定オプションをサポートしています。

## オプションの有効化方法 {id="how-to-enable-options"}

`LincheckSettings` でオプションを設定し、その設定を `Lincheck.runConcurrentTest()` に渡します。

```kotlin
```
{ src="kotlinx-lincheck/CounterStructureTest.kt" include-symbol="CounterStructureTest.testWithRandomScenarios" }

## シナリオの出力 {id="scenario-output"}

データ構造ベースのテストでは、Lincheckはデフォルトで実行シナリオと最小化の進行状況を標準出力に出力します。
この出力を無効にするには、`LincheckSettings { scenarioGeneration { printExecutionScenarios = false } }` を設定します。

## シナリオの最小化 {id="scenario-minimization"}

デフォルトでは、Lincheckはテストの振る舞いを変化させない操作を削除することで、失敗したシナリオの最小化を試みます。

失敗した完全なシナリオを確認するには、`scenarioGeneration` で `minimizeFailedScenario = false` を設定します。

<compare first-title="Full" second-title="Minimized">
<code-block lang="text">
| ------------------------- |
|    Thread 1    | Thread 2 |
| --------------------------|
| inc(): 1       |          |
| get(): 1       |          |
| get(): 1       |          |
| --------------------------|
| inc(): 4 [0,1] | inc(): 2 |
| get(): 4 [1,1] | inc(): 4 |
| get(): 4 [2,1] | get(): 4 |
| --------------------------|
| get(): 4       |          |
| get(): 4       |          |
| get(): 4       |          |
| --------------------------|
</code-block>
<code-block lang="text">
| ------------------- |
| Thread 1 | Thread 2 |
| ------------------- |
| inc(): 1 | inc(): 1 |
| ------------------- |
</code-block>
</compare>

## シナリオ生成 {id="scenario-generation"}

| オプション | デフォルト値 | 説明 |
|--------------------------|---------------|---------------------------------------------------------------------------------------------------------------------------------------------|
| `randomScenarios`        | `100`         | 生成される並行シナリオの数。 |
| `invocationsPerScenario` | `10_000`      | 各並行シナリオの呼び出し回数。 |
| `threads`                | `2`           | 各シナリオにおけるスレッド数。 |
| `operationsBefore`       | `5`           | シナリオの並行セクションの前に呼び出される操作の数。 |
| `operationsPerThread`    | `5`           | シナリオの並行セクションにおける各スレッドの操作数。 |
| `operationsAfter`        | `5`           | シナリオの並行セクションの後に呼び出される操作の数。 |
| `customScenarios`        | –             | [カスタム並行シナリオ](#defining-a-custom-scenario)のリスト。カスタムシナリオは、ランダムに生成されたシナリオの前に実行されます。 |

### カスタムシナリオの定義 {id="defining-a-custom-scenario"}

Lincheckでは、カスタムシナリオを定義するために[ドメイン固有言語（DSL）](https://kotlinlang.org/docs/type-safe-builders.html)を使用します。

```kotlin
```
{ src="kotlinx-lincheck/CustomScenarioTest.kt" include-symbol="Structure.test" }

各シナリオは、以下の3つのオプショナルなセクションで構成されます。

* `initial` – 並行部分の前に実行される操作。
* `parallel` – スレッドの定義。スレッドは `thread` ブロックを使用して定義されます。並行セクションには複数の `thread` ブロックを含めることができます。
* `post` – 並行部分の後に実行される操作。

操作は `actor(function, arg1, arg2, ...)` 関数を使用して定義します。同一ブロック内の操作は順次実行されます。

## 実行ストールの検出 {id="stalled-execution-detection"}

`LincheckSettings` で `invocationTimeoutMs` を設定します。ループの境界値は、`modelChecking` 内の `loopDetection` ブロックで設定します。

<table>
<tr><td>Option</td><td>Default value</td><td>Description</td></tr>
<tr>
    <td><code>invocationTimeoutMs</code></td>
    <td><code>30_000</code></td>
    <td>Lincheckが実行ストールを報告するまでの呼び出しタイムアウト（ミリ秒単位）。</td></tr>
<tr>
    <td><code>loopBound</code></td>
    <td><code>50</code></td>
    <td>Lincheckが実行ストールを報告するまでのループ反復回数。<br/>
        長いループに対してLincheckが誤って実行ストールを報告する場合は、<code>loopBound</code> の値を増やしてください。<br/><br/>
        このオプションは<a href="lincheck-testing-strategies.md#model-checking">モデル検査</a>にのみ適用できます。</td></tr>
<tr>
    <td><code>recursionBound</code></td>
    <td><code>20</code></td>
    <td>Lincheckが実行ストールを報告するまでの再帰呼び出し回数。<br/>
        <code>loopIterationsBeforeThreadSwitch</code> の値は <code>loopBound</code> より小さくする必要があります。<br/><br/>
        このオプションは<a href="lincheck-testing-strategies.md#model-checking">モデル検査</a>にのみ適用できます。</td></tr>
</table>

## ループ内でのスレッド切り替え {id="thread-switching-in-loops"}

<table><tr><td>Option</td><td>Default value</td><td>Description</td></tr>
<tr>
    <td><code>loopIterationsBeforeThreadSwitch</code></td>
    <td><code>10</code></td>
    <td>別のスレッドへの切り替えを試行するまでに、スレッドが実行できるループ反復回数。<br/>
        <code>loopIterationsBeforeThreadSwitch</code> の値は 
        <a href="#stalled-execution-detection"><code>loopBound</code></a> より小さくする必要があります。<br/><br/>
        このオプションは<a href="lincheck-testing-strategies.md#model-checking">モデル検査</a>にのみ適用できます。</td></tr>
</table>

## 検証 {id="verification"}

これらのオプションは `scenarioGeneration` で設定します。

<table>
<tr><td>Option</td><td>Default value</td><td>Description</td></tr>
<tr>
    <td><code>verifier</code></td>
    <td><code>LinearizabilityVerifier</code></td>
    <td><a href="lincheck-results-validation.md#verification-models">検証プロセス</a>で使用される検証器（verifier）クラス:
        <list>
            <li><code>LinearizabilityVerifier</code></li>
            <li><code>SerializabilityVerifier</code></li>
            <li><code>QuiescentConsistencyVerifier</code></li>
        </list></td></tr>
<tr>
    <td><code>sequentialSpecification</code></td>
    <td>Same as the tested data structure.</td>
    <td>テスト対象データ構造のシーケンシャルバージョン。<a href="lincheck-results-validation.md">検証プロセス</a>中にこの構造が使用されます。</td>
</tr>
</table>

## プログレス保証 {id="progress-guarantees"}

<table><tr><td>Option</td><td>Default value</td><td>Description</td></tr>
<tr>
    <td><code>checkObstructionFreedom</code></td>
    <td><code>false</code></td>
    <td>データ構造の操作の<a href="lincheck-progress-guarantees.md">オブストラクションフリー保証（obstruction-freedom guarantee）</a>を検証するには、このオプションを <code>true</code> に設定します。<br/><br/>
        このオプションは<a href="lincheck-testing-strategies.md#model-checking">モデル検査</a>にのみ適用できます。</td></tr>
</table>

## ライブラリの解析 {id="library-analysis"}

これらのオプションは `modelChecking` で設定します。

<table>
<tr><td>Option</td><td>Default value</td><td>Description</td></tr>
<tr>
    <td><code>analyzeStdLib</code></td>
    <td><code>true</code></td>
    <td>Lincheckが標準ライブラリの並行コレクションの内部を解析するかどうかを制御します。これらのコレクション内部でのスレッド切り替えを減らすには、このオプションを <code>false</code> に設定します。<br/><br/>
        このオプションは<a href="lincheck-testing-strategies.md#model-checking">モデル検査</a>にのみ適用できます。</td></tr>
<tr>
    <td><code>addGuarantee</code></td>
    <td>–</td>
    <td>スレッドセーフなメソッドや解析に関係のないメソッドに対して、<code>addGuarantee</code> オプションを使用して<a href="#defining-a-guarantee">保証を定義</a>し、モデル検査から除外します。<br/><br/>
        このオプションは<a href="lincheck-testing-strategies.md#model-checking">モデル検査</a>にのみ適用できます。</td></tr>
</table>

### 保証の定義 {id="defining-a-guarantee"}

保証を定義するには、ビルダーチェーンを使用します。クラスを選択し、次にメソッドを選択し、最後に保証のタイプを選択します。

```kotlin
```
{ src="kotlinx-lincheck/CustomGuaranteeTest.kt" include-symbol="CustomGuaranteeTest.modelCheckingWithGuaranteesTest" }

1. いずれかの `forClasses` オーバーロードを使用してクラスを選択します。

   * `forClasses(vararg fullClassNames: String)` — `fullClassNames` 文字列に完全名が含まれている場合にクラスを一致させます。
   * `forClasses(vararg classes: KClass<*>)` — 参照によってクラスを一致させます。
   * `forClasses(classPredicate: (fullClassName: String) -> Boolean)` — 完全修飾名に対する述語を使用してクラスを一致させます。

2. 保証を適用するメソッドを選択します。

   * `methods(methodNames: String)` – `methodNames` 文字列にメソッド名が含まれている場合にメソッドを一致させます。
   * `methods(methodPredicate: (methodName: String) -> Boolean)` – 述語を使用してメソッドを一致させます。
   * `allMethods()` – 選択したクラスのすべてのメソッドを一致させます。

3. 保証のタイプを選択します。

   * `treatAsAtomic()` — 各メソッドをアトミックな操作として扱います。Lincheckはメソッド呼び出しの内部にはスイッチポイントを挿入しませんが、呼び出しの前後にスイッチポイントを追加する場合があります。

     スレッドセーフであることが分かっているメソッドには `treatAsAtomic()` を使用してください。
   * `ignore()` — メソッドを解析から除外します。Lincheckはメソッド呼び出しの内部、前、後のいずれにもスイッチポイントを挿入しません。

     > メソッドが内部で同期プリミティブ（例えば `synchronized` ブロックなど）を使用している場合、そのメソッドを無視するとLincheckがデッドロックを起こす可能性があります。
     >
     {style="warning"}

     ロギングやデバッグ用ユーティリティなど、解析に関係のないメソッドには `ignore()` を使用してください。

## 次のステップ {id="what-s-next"}

Lincheckの実行シナリオで使用される操作の[引数生成を設定する](lincheck-argument-generation-constraints.md)方法を学びます。

## 関連項目 {id="see-also"}

* [操作の実行オプションの設定](lincheck-operation-execution-options.md)
* [ノンブロッキングプログレス保証の確認](lincheck-progress-guarantees.md)
* [アルゴリズムのシーケンシャル仕様の定義](lincheck-results-validation.md)