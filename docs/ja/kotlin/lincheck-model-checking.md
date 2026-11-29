[//]: # (title: モデル検査)
[//]: # (description: Lincheckにおけるモデル検査の仕組みとその制限事項について学びます。)

モデル検査（Model checking）戦略を使用してコードをテストするため、Lincheckは共有メモリアクセス（`read` および `write`）の箇所や、ロックの取得・解放、`park`/`unpark`、`wait`/`notify` などの同期ポイントに明示的なスレッド切り替え命令を挿入します。このアプローチにより、Lincheckはプログラムの実行スケジュールを制御しながら探索し、誤った結果につながるスケジュールを発見できます。

モデル検査を使用して並行コードをテストする際、Lincheckは実行スケジュールの探索が以下の要件を満たすようにします。
* [決定論的（Deterministic）であること](#deterministic-exploration)：入力データが変更されていない場合、モデル検査テストの各呼び出しは同じ結果を返します。
* [有界（Bounded）であること](#bounded-exploration)：各テストは限られた数の実行スケジュールのみを探索します。可能な実行スケジュールの数はプログラムの規模に応じて指数関数的に増加するため、常にすべてを探索するとテスト時間が大幅に増加します。この上限は、[`invocationsPerScenario`](lincheck-testing-strategies-options.md#scenario-generation) の値を変更することで調整できます。

ストレステストと比較して、モデル検査ではLincheckが実行トレースを収集できるため、失敗したテストに対するバグの再現が保証されます。より詳細な比較については、[テスト戦略](lincheck-testing-strategies.md) の記事にある表を参照してください。

## 決定論的探索 {id="deterministic-exploration"}

Lincheckのモデル検査では、同一の入力データと実行スケジュールが与えられた場合、テスト対象コードが同じ結果を生成する必要があります。モデル検査における決定論的な実行によって、Lincheckは実行トレースを収集し、失敗したテストのバグ再現を保証できるようになります。つまり、非決定論的なコードが存在すると、モデル検査が適切に機能しなくなります。

実行によって非決定論的な結果が生じた場合、Lincheckはエラーを報告します。

```text
Non-determinism found. Probably caused by non-deterministic code (WeakHashMap, Object.hashCode, etc).
== Reporting the first execution without execution trace ==
= Invalid execution results =
| -------- |
| Thread 1 |
| -------- |
| inc(): 2 |
| -------- |

== Reporting the second execution ==
= Invalid execution results =
| -------- |
| Thread 1 |
| -------- |
| inc(): 3 |
| -------- |
```

非決定性の原因の中にはLincheckによって制御されるものもありますが、使用が制限されているものや、予期しないテスト失敗を引き起こす可能性があるものもあります。

### 制御される非決定性の原因 {id="controlled-sources-of-non-determinism"}

モデル検査戦略でテストを実行する際、Lincheckは以下の非決定性の原因を制御します。

* **スレッドの切り替え**：スレッドの切り替えをJVMに依存する代わりに、Lincheckは共有メモリアクセス（`read` および `write`）の箇所や、ロックの取得・解放、`park`/`unpark`、`wait`/`notify` などの同期ポイントに明示的なスレッド切り替え命令を挿入します。
* **乱数ジェネレーター**：Lincheckは乱数のシードを固定します。
* **IDハッシュコード**：Lincheckはオブジェクトの[IDハッシュコード（identity hash code）](https://docs.oracle.com/javase/8/docs/api/java/lang/System.html#identityHashCode-java.lang.Object) を固定します。
* **Time APIの呼び出し**：Lincheckは時刻APIの呼び出しをインターセプトし、[決定論的な結果を返します](#time-api-calls)。
* **トップレベルおよび `companion object` のプロパティ**：Lincheckは、モデル検査テストの呼び出し間で、トップレベルの `var` プロパティおよび `companion object` のプロパティ（グローバル変数に相当するKotlinの機能）の値をリセットします。

  ```kotlin
  ```
  { src="kotlinx-lincheck/VariableResetTest.kt" include-symbol="VariableResetTest" }

### 制御されない非決定性の原因 {id="uncontrolled-sources-of-non-determinism"}

Lincheckは[一部の非決定性の原因を制御します](#controlled-sources-of-non-determinism)が、すべてを制御できるわけではありません。Lincheckが制御できない方法で非決定論的なコードを使用すると、コードのその特定の部分でLincheckが使用できなくなるか、回避策が必要になります。

制御されない非決定性の原因については、それぞれ専用のセクションで詳しく説明しています。

* [スレッドローカル変数](#thread-local-variables)
* [弱参照（Weak references）](#weak-references)
* [I/O APIの呼び出し](#i-o-api-calls)

## 有界探索 {id="bounded-exploration"}

並行コードをテストする際、Lincheckは各実行シナリオを複数回実行します。各シナリオの呼び出しで、プログラムの異なる実行スケジュールが探索されます。可能な実行スケジュールの数はプログラムの規模に応じて指数関数的に増加するため、テスト時間を短縮するために単一の実行シナリオテストに対する[呼び出し回数](lincheck-testing-strategies-options.md#scenario-generation) には上限が設けられています。
すべての実行スケジュールを探索するために必要な呼び出し回数が指定された制限を超えた場合、Lincheckは探索を停止します。

Lincheckは_すべて_の実行スケジュールを分析できない場合、論理的に異なるスケジュールを均等に分析しようと試みます。
* Lincheckはまず、プリエンプティブなスレッド切り替えが1回だけのスケジュールをすべて探索し、次に2回のスケジュールをすべて探索し、というように進めます。
* 次に探索するスケジュールを選択する際、Lincheckは新しい場所でスレッド切り替えが発生するスケジュールを優先します。

### 例：スレッド切り替えが1回のスケジュール {id="example-schedules-with-one-thread-switch"}

2スレッドのシナリオにおいて、Lincheckが1回のプリエンプティブなスレッド切り替えを含む実行スケジュールをどのようにモデル化するかを示します。

![同じ2スレッドシナリオに対して、スレッド間の切り替えが1回発生する、Lincheckによってモデル化された4つの実行スケジュールの図。](model-checking.svg){width=700}

Lincheckは最初のスレッドでスレッド切り替えが発生するスケジュールのモデル化から開始するため、次にモデル化されるスケジュールは2番目のスレッドでスレッド切り替えが発生する可能性が高くなります。これは、Lincheckが探索スケジュールの制限に達するか、すべての可能なスケジュールを使い果たすまで続きます。

## 既知の制限事項と回避策 {id="known-limitations-and-workarounds"}

モデル検査戦略には、以下の既知の制限事項があります。

### 緩和されたJavaメモリモデル {id="relaxed-java-memory-model"}

モデル検査を行うには、Lincheckが実行の[順序一貫性メモリモデル（sequentially consistent memory model）](https://en.wikipedia.org/wiki/Sequential_consistency) を前提とする必要があります。

Javaで使用されている[緩和されたメモリモデル（relaxed memory model）](https://en.wikipedia.org/wiki/Java_memory_model) は、命令の並べ替え（instruction reordering）やメモリキャッシュの動作、およびその他の同様の影響に関連するバグを引き起こす可能性があります。モデル検査では、Lincheckはそのような影響をシミュレートできず、それらに関連するバグを検出できません。

> 関連する課題に投票し、[GitHub](https://github.com/JetBrains/lincheck/issues/370) で進捗状況を確認してください。
>
{style="tip"}

ほとんどの並行性バグは、順序一貫性メモリモデルの前提下でも検出できます。ただし、Lincheckは低レベルの影響によって引き起こされる一部のバグを見逃す可能性があります。たとえば、`@Volatile` 修飾子の欠落により、ストアバッファやコンパイラの並べ替えに起因するバグが発生する可能性がありますが、これはLincheckのモデルチェッカーでは検出できません。

```kotlin
```
{ src="kotlinx-lincheck/RelaxedMemoryModelTest.kt" include-symbol="RelaxedMemoryModelTest" }

#### 回避策 {id="workaround-relaxed-java-memory-model"}

順序一貫性メモリモデルを前提とせずに並行コードをテストしたい場合、Lincheckは並行データ構造向けの[ストレステスト戦略](lincheck-testing-strategies.md#stress-testing) を提供しています。

### シナリオ外で作成されたスレッド {id="threads-created-outside-the-scenario"}

Lincheckは、並行シナリオの内部で作成されたスレッドのみを追跡できます。[コルーチンのデフォルトディスパッチャ](https://kotlinlang.org/docs/coroutine-context-and-dispatchers.html) や、Javaの [`ForkJoinPool`](https://docs.oracle.com/javase/8/docs/api/java/util/concurrent/ForkJoinPool.html) の共通スレッドプールを使用する場合など、外部で作成されたスレッドで発生するバグは見逃す可能性があります。

> 関連する課題に投票し、[GitHub](https://github.com/JetBrains/lincheck/issues/388) で進捗状況を確認してください。
>
{style="tip"}

#### 回避策 {id="workaround-externally-created-threads"}

固定スレッドプール（fixed thread pool）を使用してください。

* ローカルコルーチンディスパッチャとして使用する
* `ForkJoinPool` で使用される共通スレッドプールの代わりに使用する

これにより、Lincheckが並行シナリオにおけるスレッドのライフサイクルとアクティビティを確実に追跡できるようになります。

<tabs>
 <tab id="coroutines" title="ローカルコルーチンディスパッチャとして使用する場合">
     <code-block lang="kotlin"
                 src="kotlinx-lincheck/FixedThreadPoolTests.kt"
                 include-symbol="FixedThreadPoolDispatcherTest"/>
 </tab>
 <tab id="forkjoinpool" title="共通スレッドプールの代わりに使用する場合">
     <code-block lang="kotlin"
                 src="kotlinx-lincheck/FixedThreadPoolTests.kt"
                 include-symbol="FixedThreadPoolExecutorServiceTest"/>
 </tab>
</tabs>

### スレッドローカル変数 {id="thread-local-variables"}

Lincheckは、同じシナリオを複数回呼び出す間にスレッドローカル変数をリセットしません（[トップレベルの `var` プロパティや `companion object` のプロパティ](#controlled-sources-of-non-determinism) のようにリセットされることはありません）。
これにより、同じテストの実行間で不整合が発生します。

> 関連する課題に投票し、[GitHub](https://github.com/JetBrains/lincheck/issues/571) で進捗状況を確認してください。
>
{style="tip"}

例:

```kotlin
```
{ src="kotlinx-lincheck/ThreadLocalVariableTest.kt" include-symbol="ThreadLocalVariableTest,localCounter" }

カウンタの値がシナリオの呼び出しをまたいで累積されるため、このテストはエラーで失敗します。

```text
| ---------------------------------------------------------------------------------------- |
|                   Main Thread                   |                Thread 1                |
| ---------------------------------------------------------------------------------------- |
| getLocalCounter(): AtomicInteger#1              |                                        |
| thread(block = Lambda#1): Thread#1              |                                        |
| switch (reason: waiting for Thread 1 to finish) |                                        |
|                                                 | run()                                  |
|                                                 |   counter ➜ AtomicInteger#1            |
|                                                 |   AtomicInteger#1.getAndIncrement(): 2 |
| Thread#1.join()                                 |                                        |
| counter.element ➜ AtomicInteger#1               |                                        |
| AtomicInteger#1.get(): 3                        |                                        |
| ---------------------------------------------------------------------------------------- |
```

#### 回避策 {id="workaround-thread-local-variables"}

スレッドIDをキーとして `ConcurrentHashMap` に値を格納することにより、スレッドローカル変数を手動で作成します。

```kotlin
```
{ src="kotlinx-lincheck/ThreadLocalVariableTest.kt" include-symbol="ThreadLocalVariableWorkaroundTest" }

`threadLocalCounters` は[トップレベルの `var` プロパティ](#controlled-sources-of-non-determinism) であるため、Lincheckは呼び出し間でこれをリセットし、値の累積問題を回避します。

### 弱参照（Weak references） {id="weak-references"}

Lincheckは、弱参照によってのみ参照されているオブジェクトをガベージコレクタがいつ削除するかを制御しません。
このようなオブジェクトに対して `get()` を呼び出すと、非決定論的な結果が生じます。弱参照が使用されていてもテストが正常にパスすることもありますが、Lincheckが[同じテストの実行間での不整合](#deterministic-exploration) を検出した場合、非決定性エラーを発生させます。

> 関連する課題に投票し、[GitHub](https://github.com/JetBrains/lincheck/issues/279) で進捗状況を確認してください。
>
{style="tip"}

### Time APIの呼び出し {id="time-api-calls"}

Lincheckは、[同じテストの実行間での不整合を防ぐ](#deterministic-exploration) ために、常に事前定義された定数を返すことで `java.lang.System.nanoTime()` および `java.lang.System.currentTimeMillis()` の呼び出しをシミュレートします。

このアプローチでは、タイムアウト、経過時間の比較、レートリミット、または経過時間に依存するその他のロジックを正しくシミュレートできない場合があります。

> 関連する課題に投票し、[GitHub](https://github.com/JetBrains/lincheck/issues/390) で進捗状況を確認してください。
>
{style="tip"}

### I/O APIの呼び出し {id="i-o-api-calls"}

Lincheckは、[同じテストの実行間での不整合を防ぐ](#deterministic-exploration) ために、ファイルやソケットに対する操作を含むI/O APIの呼び出しをサポートしていません。

> 関連する課題に投票し、[GitHub](https://github.com/JetBrains/lincheck/issues/1027) で進捗状況を確認してください。
>
{style="tip"}

I/O APIを呼び出すと、`java.lang.IllegalStateException` が発生します。

```kotlin
```
{ src="kotlinx-lincheck/FilesCreateTempFileTest.kt" include-symbol="FilesCreateTempFileTest" }

### 仮想スレッド {id="virtual-threads"}

[仮想スレッド（Virtual threads）](https://docs.oracle.com/en/java/javase/21/core/virtual-threads.html) のサポートは検証されておらず、保証されていません。サポートが検証されるまでは、モデル検査を必要とするシナリオにはプラットフォームスレッドの使用を検討してください。

> 関連する課題に投票し、[GitHub](https://github.com/JetBrains/lincheck/issues/261) で進捗状況を確認してください。
>
{style="tip"}

## 関連項目 {id="see-also"}

* モデル検査を使用した[任意の並行コードのテスト](lincheck-testing-arbitrary-code.md)
* モデル検査を使用した[並行データ構造のテスト](lincheck-how-to-test-data-structures.md)
* [Lincheckテスト戦略の設定](lincheck-testing-strategies-options.md)
* [モデル検査とストレステストの比較](lincheck-testing-strategies.md)