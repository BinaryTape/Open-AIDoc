[//]: # (title: テスト戦略)
[//]: # (description: Lincheckにおけるモデル検査とストレステストの違いについて学びます。)

Lincheckは並行データ構造をテストするための2つの戦略を提供します：モデル検査（model checking）とストレステスト（stress testing）。

本記事では、これらの戦略の違いと、テスト戦略を選択する際の注意点について学びます。

## モデル検査 {id="model-checking"}

モデル検査では、Lincheckは発生し得るスレッドのインターリーブ（交互実行）をシミュレートし、不正な動作を引き起こすものを報告します。

データ構造のテストにモデル検査を使用するには、`LincheckSettings` で `modelChecking()` を選択します。

```kotlin
@Test
fun modelCheckingTest() = Lincheck.runConcurrentTest(LincheckSettings { modelChecking() }, this::class)
```

モデル検査戦略を使用する場合、Lincheckは共有メモリアクセス（`read` および `write`）の箇所や、ロックの取得と解放、`park`/`unpark`、`wait`/`notify` などの同期ポイントに、明示的なスレッド切り替え命令を挿入します。

スレッドの切り替えを制御することで、Lincheckは以下を行えるようになります：

* プログラムで発生し得るさまざまな実行スケジュールを決定論的に探索する。
* 詳細な実行トレースを提供する。

現在、モデル検査を行うには、Lincheckが実行時に[シーケンシャルコンシステンシ（順序一貫性）メモリモデル](https://en.wikipedia.org/wiki/Sequential_consistency)を前提とする必要があります。これは、緩和された[Javaメモリモデル](https://en.wikipedia.org/wiki/Java_memory_model)下での命令の並べ替え（リオーダリング）、メモリキャッシュの動作、その他同様の影響に関連するバグについて、Lincheckはシミュレートせず、検出できないことを意味します。

> 詳細については、[モデル検査](lincheck-model-checking.md)を参照してください。
>
{style="tip"}

## ストレステスト {id="stress-testing"}

ストレステストでは、Lincheckはエラーを見つける可能性を高めるために、各シナリオを複数回実行します。

Lincheckはデータ構造のテストでデフォルトとしてストレステストを使用します。
明示的に選択するには、`LincheckSettings` で `stress()` を使用します。

```kotlin
@Test
fun stressTest() = Lincheck.runConcurrentTest(LincheckSettings { stress() }, this::class)
```

モデル検査とは異なり、Lincheckはスレッドの切り替えを制御したり追跡したりしません。これによりストレステストは高速になり、Lincheckがメモリモデルについての前提を置く必要もありません。
しかし、ストレステストではテストの再現性がなく、Lincheckは実行トレースを提供できません。

## 戦略の選択 {id="choose-a-strategy"}

戦略を選択する際は、次の点を考慮してください：

<table style="both">
    <tr>
        <td></td>
        <td><b>モデル検査</b></td>
        <td><b>ストレステスト</b></td>
    </tr>
    <tr>
        <td><b>速度</b></td>
        <td>より遅い。</td>
        <td>より高速。</td>
    </tr>
    <tr>
        <td><b>再現性</b></td>
        <td>入力データが変更されていなければ、テストはまったく同じ結果を返します。</td>
        <td>実行ごとにスレッドスケジュールが変わる可能性があるため、テストが異なる結果を返す場合があります。</td>
    </tr>
    <tr>
        <td><b>前提条件</b></td>
        <td><list>
            <li>シーケンシャルコンシステンシメモリモデルを前提とします。</li>
            <li>そのモデル外の不正な動作によって引き起こされるバグは見逃します。</li>
        </list></td>
        <td><list>
            <li>メモリモデルに関する前提を置きません。</li>
            <li>根本原因に関係なく、あらゆる不正な動作を検出できる可能性があります。</li>
        </list></td>
    </tr>
    <tr>
        <td><b>詳細度</b></td>
        <td>並行シナリオと、不正な動作につながった実行トレースの両方を報告します。</td>
        <td>並行シナリオのみを報告します。</td>
    </tr>
    <tr>
        <td><b>標準ライブラリのカバレッジ</b></td>
        <td><list>
            <li>弱参照など、一部の標準ライブラリ機能の動作をシミュレートしません。</li>
            <li>そのような機能に起因するバグは見逃します。</li>
        </list></td>
        <td>任意の機能の使用に起因するバグを検出できる可能性があります。</td>
    </tr>
</table>

## 次のステップ {id="what-s-next"}

シナリオ生成のカスタマイズ、実行の停滞（ストール）検出の有効化、ライブラリへのスレッドセーフ保証の提供によって、[テスト戦略を設定する](lincheck-testing-strategies-options.md)方法を学びます。

## 関連項目 {id="see-also"}

* [操作の引数生成](lincheck-argument-generation-constraints.md)
* [操作実行オプションの設定](lincheck-operation-execution-options.md)
* [ノンブロッキング進行保証のチェック](lincheck-progress-guarantees.md)
* [アルゴリズムの逐次仕様の定義](lincheck-results-validation.md)