[//]: # (title: テスト戦略)
[//]: # (description: Lincheckにおけるモデル検査とストレステストの違いについて学びます。)

Lincheckは、並行データ構造をテストするための2つの戦略を提供しています：モデル検査（Model checking）とストレステスト（Stress testing）です。

この記事では、各戦略の違いと、テスト戦略を選択する際に考慮すべき点について説明します。

## モデル検査 {id="model-checking"}

モデル検査では、Lincheckは発生し得るスレッドのインターリーブ（交互実行）をシミュレートし、不正な動作を引き起こすものを報告します。

データ構造のテストにモデル検査を使用するには、`LincheckSettings` で `modelChecking()` を選択します。

```kotlin
```
{ src="kotlinx-lincheck/TreiberStackTest.kt" include-symbol="TreiberStackTest.modelCheckingTest" }

モデル検査戦略を使用する場合、Lincheckは共有メモリアクセス（`read` および `write`）のポイントや、ロックの取得と解放、`park`/`unpark`、`wait`/`notify` などの同期ポイントに、明示的なスレッド切り替え命令を挿入します。

スレッドの切り替えを制御することで、Lincheckは以下のことが可能になります：

* プログラムのさまざまな実行スケジュールを決定論的に探索する。
* 詳細な実行トレースを提供する。

現在、モデル検査を行うには、Lincheckが実行環境の[逐次一貫性メモリモデル](https://en.wikipedia.org/wiki/Sequential_consistency)を前提とする必要があります。
これは、Lincheckが、緩和された[Javaメモリモデル](https://en.wikipedia.org/wiki/Java_memory_model)における命令の並べ替え（リオーダー）やメモリキャッシュの動作、およびその他の同様の影響に関連するバグをシミュレートせず、検出できないことを意味します。

> 詳細については、[モデル検査](lincheck-model-checking.md)を参照してください。
>
{style="tip"}

## ストレステスト {id="stress-testing"}

ストレステストでは、Lincheckは各シナリオを複数回実行して、エラーを発見する確率を高めます。

Lincheckは、データ構造のテストにおいてデフォルトでストレステストを使用します。
明示的に選択するには、`LincheckSettings` で `stress()` を使用します。

```kotlin
```
{ src="kotlinx-lincheck/CounterStructureTest.kt" include-symbol="CounterStructureTest.stressTest" }

モデル検査とは異なり、Lincheckはスレッドの切り替えを制御したり追跡したりしません。これによりストレステストは高速になり、Lincheckがメモリモデルに関する前提を置く必要もなくなります。
ただし、ストレステストではテストの再現性がなく、Lincheckは実行トレースを提供できません。

## 戦略の選択 {id="choose-a-strategy"}

戦略を選択する際は、以下を考慮してください：

<table style="both">
    <tr>
        <td></td>
        <td><b>モデル検査</b></td>
        <td><b>ストレステスト</b></td>
    </tr>
    <tr>
        <td><b>速度</b></td>
        <td>遅い。</td>
        <td>速い。</td>
    </tr>
    <tr>
        <td><b>再現性</b></td>
        <td>入力データが変更されていない場合、テストは完全に同じ結果を返します。</td>
        <td>実行ごとにスレッドのスケジュールが変わる可能性があるため、テストが異なる結果を返す可能性があります。</td>
    </tr>
    <tr>
        <td><b>前提条件</b></td>
        <td><list>
            <li>逐次一貫性メモリモデルを前提とします。</li>
            <li>そのモデルの対象外となる不正な動作によって引き起こされるバグは見逃されます。</li>
        </list></td>
        <td><list>
            <li>メモリモデルに関する前提を置きません。</li>
            <li>根本的な原因にかかわらず、あらゆる不正な動作を検出できる可能性があります。</li>
        </list></td>
    </tr>
    <tr>
        <td><b>詳細度</b></td>
        <td>不正な動作につながった並行シナリオと実行トレースの両方を報告します。</td>
        <td>並行シナリオのみを報告します。</td>
    </tr>
    <tr>
        <td><b>標準ライブラリのカバレッジ</b></td>
        <td><list>
            <li>弱参照（Weak reference）など、一部の標準ライブラリ機能の動作はシミュレートしません。</li>
            <li>そのような機能によって引き起こされるバグは見逃されます。</li>
        </list></td>
        <td>あらゆる機能の使用によって引き起こされるバグを検出できる可能性があります。</td>
    </tr>
</table>

## 次のステップ {id="what-s-next"}

シナリオ生成のカスタマイズ、実行停止（ストール）の検出の有効化、ライブラリのスレッドセーフ性の保証を行うことによる、[テスト戦略の設定方法](lincheck-testing-strategies-options.md)を学びましょう。

## 関連項目 {id="see-also"}

* [操作の引数生成](lincheck-argument-generation-constraints.md)
* [操作実行オプションの設定](lincheck-operation-execution-options.md)
* [ノンブロッキング進行保証の検証](lincheck-progress-guarantees.md)
* [アルゴリズムの逐次仕様の定義](lincheck-results-validation.md)