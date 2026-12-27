# メトリクスリファレンス

このページでは、Spring AI のオブザベーションによって生成されるメトリクスを、Prometheus での名前とともにリストアップしています。
[オブザーバビリティ](./index.md) では、オブザベーションとそのキーについて説明しています。

## オブザベーションがメトリクスになる仕組み {#_how_observations_become_metrics}

Spring Boot は、すべてのオブザベーションに対して2つのタイマーを記録します。

- 完了した操作に対する、オブザベーション名を持つタイマー。
  オブザベーションの各低カーディナリティ（low-cardinality）キーのタグと、例外クラス名（操作が成功した場合は `none`）を持つ `error` タグが含まれます。
- まだ実行中の操作に対する、オブザベーション名の後ろに `.active` が付いたロングタスクタイマー。

Prometheus は、名前のドットをアンダースコアに置き換え、単位とサフィックスを追加します。
`gen_ai.client.operation` オブザベーションの場合、シリーズは次のようになります。

| シリーズ | 意味 |
| --- | --- |
| `gen_ai_client_operation_seconds_count` | 完了した操作の数 |
| `gen_ai_client_operation_seconds_sum` | 完了した操作の合計時間 |
| `gen_ai_client_operation_seconds_max` | 最近のタイムウィンドウで最も長かった完了操作の時間 |
| `gen_ai_client_operation_active_seconds_count` | 現在実行中の操作の数 |
| `gen_ai_client_operation_active_seconds_sum` | 実行中の操作がこれまでに要した時間 |
| `gen_ai_client_operation_active_seconds_max` | 最も長く実行されている操作がこれまでに要した時間 |

他のオブザベーションも同じパターンに従います。
他のレジストリでは独自の方法でシリーズに名前を付けます。たとえば OTLP では、タイマーはオブザベーションの名前をそのまま維持します。

## タイマー {#_timers}

| シリーズのプレフィックス | 記録内容 | タグ（`error` を除く） |
| --- | --- | --- |
| `spring_ai_chat_client` | `ChatClient` の呼び出し（`call()` および `stream()`） | `gen_ai_operation_name` (`framework`)、`gen_ai_system` (`spring_ai`)、`spring_ai_kind` (`chat_client`)、`spring_ai_chat_client_stream` |
| `spring_ai_advisor` | `ChatClient` 呼び出しの各アドバイザー（それが呼び出すアドバイザーを含む） | `gen_ai_operation_name` (`framework`)、`gen_ai_system` (`spring_ai`)、`spring_ai_kind` (`advisor`)、`spring_ai_advisor_name` |
| `gen_ai_client_operation` | チャット、埋め込み（embedding）、画像、Text-to-Speech、文字起こし（transcription）、判定（decision）モデルの呼び出し | `gen_ai_operation_name` (`chat`、`embedding`、`image`、`text_to_speech`、`transcription`、または `decision`)、`gen_ai_system`（プロバイダー。例: `openai`）、`gen_ai_request_model`、およびチャット・埋め込み・判定モデル用の `gen_ai_response_model` |
| `spring_ai_tool` | ツール呼び出し | `gen_ai_operation_name` (`execute_tool`)、`gen_ai_system` (`spring_ai`)、`spring_ai_kind` (`tool_call`)、`spring_ai_tool_definition_name`、`spring_ai_tool_type` |
| `db_vector_client_operation` | ベクターストアの操作 | `db_operation_name` (`add`、`upsert`、`delete`、または `query`)、`db_system`（ストア。例: `pg_vector`）、`spring_ai_kind` (`vector_store`) |

タイマーは[トレース](./index.md#_the_trace_of_a_chatclient_call)のスパンのようにネストします。
呼び出しの `spring_ai_chat_client` タイマーにはそのアドバイザーの時間が含まれ、各 `spring_ai_advisor` タイマーにはそれが呼び出すアドバイザーの時間が含まれるため、その内部で行われるモデル呼び出しやツール呼び出しの時間も含まれます。
モデル内で費やされた時間を測定するには、`gen_ai_client_operation` を使用してください。

## トークン使用量 {#_token_usage}

モデル呼び出しにより、プロバイダーから報告されたトークン数だけ `gen_ai.client.token.usage` カウンターがインクリメントされ、`gen_ai_client_token_usage_total` としてエクスポートされます。

| タグ | 意味 |
| --- | --- |
| `gen_ai_token_type` | プロンプトトークンには `input`、補完（completion）トークンには `output`、その両方には `total` |
| `gen_ai_operation_name`, `gen_ai_system`, `gen_ai_request_model`, `gen_ai_response_model` | `gen_ai_client_operation` タイマーと同様の、モデル呼び出しの低カーディナリティキー |

呼び出しに対してトークン使用量を報告しないプロバイダーは、カウンターに何も追加しません。
`input` と `output` を合算するか、`total` を合算するかのいずれかにし、3つすべてを合算しないようにしてください。

## クエリの例 {#_example_queries}

モデルおよびトークンタイプごとの、1分あたりのトークン数:

```promql
sum by (gen_ai_request_model, gen_ai_token_type) (
  rate(gen_ai_client_token_usage_total{gen_ai_token_type!="total"}[5m])
) * 60
```

プロバイダーごとの、チャットモデル呼び出しの平均所要時間:

```promql
sum by (gen_ai_system) (rate(gen_ai_client_operation_seconds_sum{gen_ai_operation_name="chat"}[5m]))
/
sum by (gen_ai_system) (rate(gen_ai_client_operation_seconds_count{gen_ai_operation_name="chat"}[5m]))
```

ツールごとの、失敗したツール呼び出しの割合:

```promql
sum by (spring_ai_tool_definition_name) (rate(spring_ai_tool_seconds_count{error!="none"}[5m]))
/
sum by (spring_ai_tool_definition_name) (rate(spring_ai_tool_seconds_count[5m]))
```

進行中のモデル呼び出し:

```promql
sum by (gen_ai_system) (gen_ai_client_operation_active_seconds_count)
```

パーセンタイルを計算するにはヒストグラムバケットが必要ですが、Spring Boot はデフォルトではこれを公開しません。
プロパティを使用して、タイマーに対して有効にします。

```properties
management.metrics.distribution.percentiles-histogram.gen_ai.client.operation=true
```

これにより、モデル呼び出し所要時間の95パーセンタイルは次のようになります。

```promql
histogram_quantile(0.95,
  sum by (le, gen_ai_system) (rate(gen_ai_client_operation_seconds_bucket[5m])))
```

## 参考資料 {#_references}

- [Spring Boot Metrics](https://docs.spring.io/spring-boot/reference/actuator/metrics.html)
- [Micrometer: Naming Meters](https://docs.micrometer.io/micrometer/reference/concepts/naming.html)
- [OpenTelemetry Semantic Conventions for Generative AI](https://opentelemetry.io/docs/specs/semconv/gen-ai/)