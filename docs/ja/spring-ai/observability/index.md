# オブザーバビリティ (Observability)

Spring AIは、すべてのAI操作に対して[Micrometer observation](https://docs.micrometer.io/micrometer/reference/observation.html)を記録します。
Spring Bootは各observationをタイマーメトリクスに変換し、トレーシングが有効な場合はスパン (span) に変換します。
また、モデルの呼び出しでは使用されたトークン数もカウントされます。

## 観測される対象 {#_what_is_observed}

| コンポーネント | Observation名 | ログ出力またはエクスポート可能なコンテンツ |
| --- | --- | --- |
| [ChatClient](#_chat_client) | `spring.ai.chat.client` | プロンプトと補完 (completion) |
| [Advisors](#_chat_client_advisors) | `spring.ai.advisor`（アドバイザーごとに1つ） | なし |
| [Chat](#_chat_model)、[embedding](#_embeddingmodel)、[image](#_image_model)、[text-to-speech](#_text_to_speech_model)、[transcription](#_transcription_model)、[decision](#_decision_model) モデル | `gen_ai.client.operation`（`gen_ai.operation.name` キーで識別） | チャットプロンプトと補完、画像プロンプト、テキスト読み上げのテキスト、文字起こし |
| [ツール呼び出し](#_tool_calling) | `spring.ai.tool` | ツール呼び出しの引数と結果 |
| [ベクターストア](#_vector_stores) | `db.vector.client.operation` | クエリのレスポンス |

また、モデル呼び出しによって `gen_ai.client.token.usage` カウンターがインクリメントされます。
Prometheusでこれらのobservationが生成する時系列の一覧については、[メトリクスリファレンス](./metrics.md)を参照してください。

各observationには、メトリクスのタグやスパンの属性となる低カーディナリティ (low-cardinality) キーと、スパンの属性にのみなる高カーディナリティ (high-cardinality) キーがあります。
プロンプト、補完、ツールの引数などのコンテンツは、サイズが大きくなる可能性があり、個人データが含まれることもあるため、デフォルトでは記録されません。
後述の各セクションにあるプロパティを設定することで、それらのコンテンツのログ記録を有効にできます。

## ChatClient呼び出しのトレース {#_the_trace_of_a_chatclient_call}

`ChatClient` の呼び出しは[アドバイザーのチェーン](../advisors/index.md)であり、そのトレースにはそのチェーンが表示されます。
`spring.ai.chat.client` スパンには、アドバイザーが実行される順序でネストされた、各アドバイザーごとの `spring.ai.advisor` スパンが1つずつ含まれます。
モデル呼び出しは、最後のアドバイザーである `ChatModelCallAdvisor` 内の `gen_ai.client.operation` スパンとなります。

以下のトレースは、[`QuestionAnswerAdvisor`](../rag/index.md#_questionansweradvisor) と1つのツール呼び出しを含む呼び出しの例です。
`ToolCallingAdvisor` の後のアドバイザーはツールループのラウンドごとに実行されるため、ベクターストアのクエリとモデルの呼び出しが2回現れます。

![ChatClient呼び出しのスパン](/spring-ai/spring-ai-trace.svg)

## メトリクスとトレーシングの有効化 {#_enabling_metrics_and_tracing}

Spring AIは、`ObservationRegistry` が利用可能になるとすぐにobservationを作成します。
レジストリとメトリクスを取得するにはSpring Boot Actuatorを追加し、スパンを取得するにはトレーシングブリッジとエクスポーターを追加します。

```xml
<dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-actuator</artifactId>
</dependency>

<!-- Prometheus形式のメトリクス（/actuator/prometheus） -->
<dependency>
    <groupId>io.micrometer</groupId>
    <artifactId>micrometer-registry-prometheus</artifactId>
</dependency>

<!-- OpenTelemetry (OTLP) を介したトレースとメトリクス -->
<dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-opentelemetry</artifactId>
</dependency>
```

エクスポーターとその設定については、[Spring Boot Metrics](https://docs.spring.io/spring-boot/reference/actuator/metrics.html) および [Spring Boot Tracing](https://docs.spring.io/spring-boot/reference/actuator/tracing.html) を参照してください。
Spring Bootはデフォルトでトレースを10%サンプリングします。開発中にすべての呼び出しを確認したい場合は、`management.tracing.sampling.probability=1.0` を設定してください。

::: tip
observationのキーを変更するには、`ChatModelObservationConvention` などの規約タイプのBean、または `ObservationFilter` を定義します。
:::

## Chat Client {#_chat_client}

`spring.ai.chat.client` observationは、ChatClientの `call()` または `stream()` 操作が呼び出されたときに記録されます。
これらは呼び出しの実行にかかった時間を測定し、関連するトレーシング情報を伝播します。

**低カーディナリティキー**

<table>
<thead>
<tr>
<th>

名前

</th>
<th>

説明

</th>
</tr>
</thead>
<tbody>
<tr>
<td>

`gen_ai.operation.name`

</td>
<td>

常に `framework`。

</td>
</tr>
<tr>
<td>

`gen_ai.system`

</td>
<td>

常に `spring_ai`。

</td>
</tr>
<tr>
<td>

`spring.ai.chat.client.stream`

</td>
<td>

チャットモデルのレスポンスがストリームかどうか - `true` または `false`。

</td>
</tr>
<tr>
<td>

`spring.ai.kind`

</td>
<td>

Spring AIにおけるフレームワークAPIの種類: `chat_client`。

</td>
</tr>
</tbody>
</table>

**高カーディナリティキー**

<table>
<tbody>
<tr>
<td>

名前

</td>
<td>

説明

</td>
</tr>
<tr>
<td>

`spring.ai.chat.client.advisors`

</td>
<td>

設定されたチャットクライアントアドバイザーのリスト。

</td>
</tr>
<tr>
<td>

`spring.ai.chat.client.conversation.id`

</td>
<td>

会話の識別子: チャットメモリの会話ID、またはセッションメモリのセッションID。

</td>
</tr>
<tr>
<td>

`spring.ai.chat.client.tool.names`

</td>
<td>

チャットクライアントに渡されたツールの名前。

</td>
</tr>
</tbody>
</table>

### プロンプトと補完データ {#_prompt_and_completion_data}

`ChatClient` のプロンプトと補完データは一般的にサイズが大きく、機密情報が含まれる可能性があります。
そのため、デフォルトではエクスポートされません。

Spring AIは、デバッグやトラブルシューティングに役立てるために、プロンプトと補完データのログ出力をサポートしています。

| プロパティ | 説明 | デフォルト |
| --- | --- | --- |
| `spring.ai.chat.client.observations.log-prompt` | チャットクライアントのプロンプト内容をログに出力するかどうか。 | `false` |
| `spring.ai.chat.client.observations.log-completion` | チャットクライアントの補完内容をログに出力するかどうか。 | `false` |

::: warning
チャットクライアントのプロンプトおよび補完データのログ記録を有効にすると、機密情報や個人情報が漏洩するリスクがあります。
取り扱いには十分注意してください。
:::

### チャットクライアントアドバイザー {#_chat_client_advisors}

`spring.ai.advisor` observationは、アドバイザーが実行されたときに記録されます。
これらはアドバイザー内で費やされた時間（内部アドバイザーで費やされた時間を含む）を測定し、関連するトレーシング情報を伝播します。

**低カーディナリティキー**

<table>
<thead>
<tr>
<th>

名前

</th>
<th>

説明

</th>
</tr>
</thead>
<tbody>
<tr>
<td>

`gen_ai.operation.name`

</td>
<td>

常に `framework`。

</td>
</tr>
<tr>
<td>

`gen_ai.system`

</td>
<td>

常に `spring_ai`。

</td>
</tr>
<tr>
<td>

`spring.ai.advisor.name`

</td>
<td>

アドバイザーの名前。

</td>
</tr>
<tr>
<td>

`spring.ai.kind`

</td>
<td>

Spring AIにおけるフレームワークAPIの種類: `advisor`。

</td>
</tr>
</tbody>
</table>

**高カーディナリティキー**

<table>
<thead>
<tr>
<th>

名前

</th>
<th>

説明

</th>
</tr>
</thead>
<tbody>
<tr>
<td>

`spring.ai.advisor.order`

</td>
<td>

アドバイザーチェーン内でのアドバイザーの順序。

</td>
</tr>
</tbody>
</table>

## Chat Model {#_chat_model}

::: info
OpenAIとAnthropicの両方のチャットモデルは、HTTPレイヤーのobservation（チャットモデルレイヤー + HTTPレイヤー）を***発行します***が、OpenAIのストリーミング呼び出しに固有の制限が1つあります。
HTTPレイヤーのobservationはHTTPメソッド、URI、ステータスコードを保持し、ダウンストリームサービス（AIゲートウェイ、プロキシ、OpenAI互換推論サーバー）へネットワーク越しに `traceparent` を伝播します。

同期呼び出しおよびAnthropicのストリーミング呼び出しの場合、`okhttp.requests` スパンは `gen_ai.client.operation` スパンの下に正しくネストされます。
OpenAIのストリーミング呼び出しの場合、HTTPスパンは記録されますが、チャットモデルスパンの配下には***配置されません***。これは、SDKの非同期ストリーミングパスがSpring AIのHTTPクライアントを呼び出す前に `ForkJoinPool.commonPool()` に切り替わり、その境界で呼び出し元スレッドのobservationコンテキストが失われるためです。

詳細については、[OpenAIチャットのドキュメント](../integrations/models/openai/chat.md#_observability)および[Anthropicチャットのドキュメント](../integrations/models/anthropic/chat.md#_observability)を参照してください。
:::

`gen_ai.client.operation` observationは、ChatModelの `call` または `stream` メソッドを呼び出したときに記録されます。
これらはメソッドの完了にかかった時間を測定し、関連するトレーシング情報を伝播します。

::: warning
`gen_ai.client.token.usage` メトリクスは、単一のモデル呼び出しで使用された入力および出力トークンの数を測定します。
:::

**低カーディナリティキー**

<table>
<thead>
<tr>
<th>

名前

</th>
<th>

説明

</th>
</tr>
</thead>
<tbody>
<tr>
<td>

`gen_ai.operation.name`

</td>
<td>

実行されている操作の名前。

</td>
</tr>
<tr>
<td>

`gen_ai.system`

</td>
<td>

クライアントの計装 (instrumentation) によって識別されるモデルプロバイダー。

</td>
</tr>
<tr>
<td>

`gen_ai.request.model`

</td>
<td>

リクエストの送信先となるモデルの名前。

</td>
</tr>
<tr>
<td>

`gen_ai.response.model`

</td>
<td>

レスポンスを生成したモデルの名前。

</td>
</tr>
</tbody>
</table>

**高カーディナリティキー**

<table>
<thead>
<tr>
<th>

名前

</th>
<th>

説明

</th>
</tr>
</thead>
<tbody>
<tr>
<td>

`gen_ai.request.frequency_penalty`

</td>
<td>

モデルリクエストのfrequency penalty設定。

</td>
</tr>
<tr>
<td>

`gen_ai.request.max_tokens`

</td>
<td>

リクエストに対してモデルが生成する最大トークン数。

</td>
</tr>
<tr>
<td>

`gen_ai.request.presence_penalty`

</td>
<td>

モデルリクエストのpresence penalty設定。

</td>
</tr>
<tr>
<td>

`gen_ai.request.stop_sequences`

</td>
<td>

モデルがそれ以上のトークン生成を停止するために使用するシーケンスのリスト。

</td>
</tr>
<tr>
<td>

`gen_ai.request.stream`

</td>
<td>

リクエストがストリーミングモードで行われたかどうか。`true` の場合にのみ存在。

</td>
</tr>
<tr>
<td>

`gen_ai.request.temperature`

</td>
<td>

モデルリクエストのtemperature設定。

</td>
</tr>
<tr>
<td>

`gen_ai.request.top_k`

</td>
<td>

モデルリクエストのtop_kサンプリング設定。

</td>
</tr>
<tr>
<td>

`gen_ai.request.top_p`

</td>
<td>

モデルリクエストのtop_pサンプリング設定。

</td>
</tr>
<tr>
<td>

`gen_ai.response.finish_reasons`

</td>
<td>

受信した各生成に対応する、モデルがトークンの生成を停止した理由。

</td>
</tr>
<tr>
<td>

`gen_ai.response.id`

</td>
<td>

AIレスポンスの一意の識別子。

</td>
</tr>
<tr>
<td>

`gen_ai.usage.cache_creation.input_tokens`

</td>
<td>

プロバイダー管理のキャッシュに書き込まれた入力トークンの数。

</td>
</tr>
<tr>
<td>

`gen_ai.usage.cache_read.input_tokens`

</td>
<td>

プロバイダー管理のキャッシュから提供された入力トークンの数。

</td>
</tr>
<tr>
<td>

`gen_ai.usage.input_tokens`

</td>
<td>

モデルの入力（プロンプト）で使用されたトークンの数。

</td>
</tr>
<tr>
<td>

`gen_ai.usage.output_tokens`

</td>
<td>

モデルの出力（補完）で使用されたトークンの数。

</td>
</tr>
<tr>
<td>

`gen_ai.usage.total_tokens`

</td>
<td>

モデルのやり取りで使用されたトークンの総数。

</td>
</tr>
<tr>
<td>

`spring.ai.model.request.tool.names`

</td>
<td>

リクエストでモデルに提供されたツール定義のリスト。

</td>
</tr>
</tbody>
</table>

::: info
ユーザートークンを測定するための値については、前述の表にobservationトレース内に存在する値が記載されています。
`ChatModel` から提供されるメトリクス名 `gen_ai.client.token.usage` を使用してください。
:::

### チャットプロンプトと補完データ {#_chat_prompt_and_completion_data}

チャットのプロンプトと補完データは一般的にサイズが大きく、機密情報が含まれる可能性があります。
そのため、デフォルトではエクスポートされません。

Spring AIは、トラブルシューティングのシナリオで役立つチャットプロンプトおよび補完データのログ出力をサポートしています。
トレーシングが利用可能な場合、より優れた相関付けのためにログにトレース情報が含まれます。

| プロパティ | 説明 | デフォルト |
| --- | --- | --- |
| `spring.ai.chat.observations.log-prompt` | プロンプトの内容をログに出力するかどうか。`true` または `false` | `false` |
| `spring.ai.chat.observations.log-completion` | 補完の内容をログに出力するかどうか。`true` または `false` | `false` |
| `spring.ai.chat.observations.include-error-logging` | observationにエラーログを含めるかどうか。`true` または `false` | `false` |

::: warning
チャットのプロンプトおよび補完データのログ記録を有効にすると、機密情報や個人情報が漏洩するリスクがあります。
取り扱いには十分注意してください。
:::

## ツール呼び出し {#_tool_calling}

`spring.ai.tool` observationは、チャットモデルとの対話のコンテキストでツール呼び出しを実行するときに記録されます。
これらはツール呼び出しの完了にかかった時間を測定し、関連するトレーシング情報を伝播します。

**低カーディナリティキー**

<table>
<thead>
<tr>
<th>

名前

</th>
<th>

説明

</th>
</tr>
</thead>
<tbody>
<tr>
<td>

`gen_ai.operation.name`

</td>
<td>

実行されている操作の名前。常に `execute_tool`。

</td>
</tr>
<tr>
<td>

`gen_ai.system`

</td>
<td>

操作を担当するプロバイダー。常に `spring_ai`。

</td>
</tr>
<tr>
<td>

`spring.ai.kind`

</td>
<td>

Spring AIによって実行された操作の種類。常に `tool_call`。

</td>
</tr>
<tr>
<td>

`spring.ai.tool.definition.name`

</td>
<td>

ツールの名前。

</td>
</tr>
<tr>
<td>

`spring.ai.tool.type`

</td>
<td>

ツールのタイプ。デフォルトは `function`。

</td>
</tr>
</tbody>
</table>

**高カーディナリティキー**

<table>
<tbody>
<tr>
<td>

名前

</td>
<td>

説明

</td>
</tr>
<tr>
<td>

`spring.ai.tool.definition.description`

</td>
<td>

ツールの説明。

</td>
</tr>
<tr>
<td>

`spring.ai.tool.definition.schema`

</td>
<td>

ツールの呼び出しに使用されるパラメーターのスキーマ。

</td>
</tr>
<tr>
<td>

`spring.ai.tool.call.id`

</td>
<td>

チャットモデルによって識別されたツール呼び出しのID。

</td>
</tr>
<tr>
<td>

`spring.ai.tool.call.arguments`

</td>
<td>

ツール呼び出しへの入力引数。（有効化されている場合のみ）

</td>
</tr>
<tr>
<td>

`spring.ai.tool.call.result`

</td>
<td>

ツール呼び出しの実行結果。（有効化されている場合のみ）

</td>
</tr>
</tbody>
</table>

### ツール呼び出しの引数と結果データ {#_tool_call_arguments_and_result_data}

ツール呼び出しの入力引数と結果は、機密情報である可能性があるため、デフォルトではエクスポートされません。

Spring AIは、ツール呼び出しの引数と結果データをスパン属性としてエクスポートすることをサポートしています。

| プロパティ | 説明 | デフォルト |
| --- | --- | --- |
| `spring.ai.tools.observations.include-content` | observationにツール呼び出しの内容を含めるかどうか。`true` または `false` | `false` |

::: warning
ツール呼び出しの引数と結果のobservationへの含有を有効にすると、機密情報や個人情報が漏洩するリスクがあります。
取り扱いには十分注意してください。
:::

## EmbeddingModel {#_embeddingmodel}

::: info
Google GenAI、Mistral AI、Ollama、OpenAI、Transformers (ONNX)、Google Vertex AIの `EmbeddingModel` 実装は、observationを記録します。
:::

`gen_ai.client.operation` observationは、埋め込みモデルのメソッド呼び出し時に記録されます。
これらはメソッドの完了にかかった時間を測定し、関連するトレーシング情報を伝播します。

::: warning
`gen_ai.client.token.usage` メトリクスは、単一のモデル呼び出しで使用された入力および出力トークンの数を測定します。
:::

**低カーディナリティキー**

<table>
<thead>
<tr>
<th>

名前

</th>
<th>

説明

</th>
</tr>
</thead>
<tbody>
<tr>
<td>

`gen_ai.operation.name`

</td>
<td>

実行されている操作の名前。

</td>
</tr>
<tr>
<td>

`gen_ai.system`

</td>
<td>

クライアントの計装によって識別されるモデルプロバイダー。

</td>
</tr>
<tr>
<td>

`gen_ai.request.model`

</td>
<td>

リクエストの送信先となるモデルの名前。

</td>
</tr>
<tr>
<td>

`gen_ai.response.model`

</td>
<td>

レスポンスを生成したモデルの名前。

</td>
</tr>
</tbody>
</table>

**高カーディナリティキー**

<table>
<thead>
<tr>
<th>

名前

</th>
<th>

説明

</th>
</tr>
</thead>
<tbody>
<tr>
<td>

`gen_ai.request.embedding.dimensions`

</td>
<td>

結果として得られる出力埋め込みの次元数。

</td>
</tr>
<tr>
<td>

`gen_ai.usage.input_tokens`

</td>
<td>

モデルの入力で使用されたトークンの数。

</td>
</tr>
<tr>
<td>

`gen_ai.usage.total_tokens`

</td>
<td>

モデルのやり取りで使用されたトークンの総数。

</td>
</tr>
</tbody>
</table>

::: info
ユーザートークンを測定するための値については、前述の表にobservationトレース内に存在する値が記載されています。
`EmbeddingModel` から提供されるメトリクス名 `gen_ai.client.token.usage` を使用してください。
:::

## Image Model {#_image_model}

::: info
Google GenAI、OpenAI、Stability AIの `ImageModel` 実装は、observationを記録します。
:::

`gen_ai.client.operation` observationは、画像モデルのメソッド呼び出し時に記録されます。
これらはメソッドの完了にかかった時間を測定し、関連するトレーシング情報を伝播します。

::: warning
`gen_ai.client.token.usage` メトリクスは、単一のモデル呼び出しで使用された入力および出力トークンの数を測定します。
:::

**低カーディナリティキー**

<table>
<thead>
<tr>
<th>

名前

</th>
<th>

説明

</th>
</tr>
</thead>
<tbody>
<tr>
<td>

`gen_ai.operation.name`

</td>
<td>

実行されている操作の名前。

</td>
</tr>
<tr>
<td>

`gen_ai.system`

</td>
<td>

クライアントの計装によって識別されるモデルプロバイダー。

</td>
</tr>
<tr>
<td>

`gen_ai.request.model`

</td>
<td>

リクエストの送信先となるモデルの名前。

</td>
</tr>
</tbody>
</table>

**高カーディナリティキー**

<table>
<thead>
<tr>
<th>

名前

</th>
<th>

説明

</th>
</tr>
</thead>
<tbody>
<tr>
<td>

`gen_ai.request.image.response_format`

</td>
<td>

生成された画像が返される形式。

</td>
</tr>
<tr>
<td>

`gen_ai.request.image.size`

</td>
<td>

生成する画像のサイズ（例: `1024x1024`）。

</td>
</tr>
<tr>
<td>

`gen_ai.request.image.style`

</td>
<td>

生成する画像のスタイル。

</td>
</tr>
<tr>
<td>

`gen_ai.usage.input_tokens`

</td>
<td>

モデルの入力で使用されたトークンの数。

</td>
</tr>
<tr>
<td>

`gen_ai.usage.output_tokens`

</td>
<td>

モデルの出力で使用されたトークンの数。

</td>
</tr>
<tr>
<td>

`gen_ai.usage.total_tokens`

</td>
<td>

モデルのやり取りで使用されたトークンの総数。

</td>
</tr>
</tbody>
</table>

### 画像プロンプトデータ {#_image_prompt_data}

画像プロンプトデータは一般的にサイズが大きく、機密情報が含まれる可能性があります。
そのため、デフォルトではエクスポートされません。

Spring AIは、トラブルシューティングのシナリオで役立つ画像プロンプトデータのログ出力をサポートしています。
トレーシングが利用可能な場合、より優れた相関付けのためにログにトレース情報が含まれます。

| プロパティ | 説明 | デフォルト |
| --- | --- | --- |
| `spring.ai.image.observations.log-prompt` | 画像プロンプトの内容をログに出力するかどうか。`true` または `false` | `false` |

::: warning
画像プロンプトデータのログ記録を有効にすると、機密情報や個人情報が漏洩するリスクがあります。
取り扱いには十分注意してください。
:::

## Text-to-Speech Model {#_text_to_speech_model}

::: info
現在、オブザーバビリティ機能は、OpenAI、ElevenLabs、Google GenAIの各AIモデルプロバイダーの `TextToSpeechModel` 実装でのみサポートされています。
:::

`gen_ai.client.operation` observationは、テキスト読み上げモデルのメソッド呼び出し（`call` と `stream` の両方）時に記録されます（ストリーミング呼び出しは、購読からストリームの終了までが1つのobservationになります）。
これらはメソッドの完了にかかった時間を測定し、関連するトレーシング情報を伝播します。

::: warning
`gen_ai.client.token.usage` メトリクスは、単一のモデル呼び出しで使用された入力および出力トークンの数を測定します。
:::

**低カーディナリティキー**

<table>
<thead>
<tr>
<th>

名前

</th>
<th>

説明

</th>
</tr>
</thead>
<tbody>
<tr>
<td>

`gen_ai.operation.name`

</td>
<td>

実行されている操作の名前: `text_to_speech`。

</td>
</tr>
<tr>
<td>

`gen_ai.system`

</td>
<td>

クライアントの計装によって識別されるモデルプロバイダー。

</td>
</tr>
<tr>
<td>

`gen_ai.request.model`

</td>
<td>

リクエストの送信先となるモデルの名前。

</td>
</tr>
</tbody>
</table>

**高カーディナリティキー**

<table>
<thead>
<tr>
<th>

名前

</th>
<th>

説明

</th>
</tr>
</thead>
<tbody>
<tr>
<td>

`gen_ai.request.audio.voice`

</td>
<td>

音声を合成するための声 (voice)。

</td>
</tr>
<tr>
<td>

`gen_ai.request.audio.response_format`

</td>
<td>

合成された音声が返される形式。

</td>
</tr>
<tr>
<td>

`gen_ai.request.audio.speed`

</td>
<td>

合成音声の速度。

</td>
</tr>
<tr>
<td>

`gen_ai.request.stream`

</td>
<td>

リクエストがストリーミングモードで行われたかどうか。`true` の場合にのみ存在。

</td>
</tr>
</tbody>
</table>

### テキスト読み上げのテキストデータ {#_text_to_speech_text_data}

モデルに渡されたテキストには機密情報が含まれる可能性があるため、デフォルトではエクスポートされません。
返される音声データは一切エクスポートされません。

Spring AIは、トラブルシューティングのシナリオで役立つテキストのログ出力をサポートしています。
トレーシングが利用可能な場合、より優れた相関付けのためにログにトレース情報が含まれます。

| プロパティ | 説明 | デフォルト |
| --- | --- | --- |
| `spring.ai.audio.speech.observations.log-text` | テキスト読み上げモデルに渡されたテキストをログに出力するかどうか。`true` または `false` | `false` |

::: warning
テキスト読み上げのテキストのログ記録を有効にすると、機密情報や個人情報が漏洩するリスクがあります。
取り扱いには十分注意してください。
:::

## Transcription Model {#_transcription_model}

::: info
現在、オブザーバビリティ機能は、OpenAIおよびGoogle GenAIのAIモデルプロバイダーの `TranscriptionModel` 実装でのみサポートされています。
:::

`gen_ai.client.operation` observationは、文字起こしモデルのメソッド呼び出し（`call` と `stream` の両方）時に記録されます。
これらはメソッドの完了にかかった時間を測定し、関連するトレーシング情報を伝播します。

::: warning
`gen_ai.client.token.usage` メトリクスは、単一のモデル呼び出しで使用された入力および出力トークンの数を測定します。
:::

**低カーディナリティキー**

<table>
<thead>
<tr>
<th>

名前

</th>
<th>

説明

</th>
</tr>
</thead>
<tbody>
<tr>
<td>

`gen_ai.operation.name`

</td>
<td>

実行されている操作の名前: `transcription`。

</td>
</tr>
<tr>
<td>

`gen_ai.system`

</td>
<td>

クライアントの計装によって識別されるモデルプロバイダー。

</td>
</tr>
<tr>
<td>

`gen_ai.request.model`

</td>
<td>

リクエストの送信先となるモデルの名前。

</td>
</tr>
</tbody>
</table>

**高カーディナリティキー**

<table>
<thead>
<tr>
<th>

名前

</th>
<th>

説明

</th>
</tr>
</thead>
<tbody>
<tr>
<td>

`gen_ai.request.stream`

</td>
<td>

リクエストがストリーミングモードで行われたかどうか。`true` の場合にのみ存在。

</td>
</tr>
</tbody>
</table>

モデルに渡された音声データに関する記述は一切行われず（その名前は呼び出し元のマシン上のパスになるため）、モデルが一度だけ消費するストリームである可能性があるため、observationハンドラーによって読み取られることもありません。

### 文字起こしデータ {#_transcript_data}

文字起こしモデルが返す文字起こしテキストは原則として個人データであるため、デフォルトではエクスポートされません。

Spring AIは、トラブルシューティングのシナリオで役立つ文字起こしのログ出力をサポートしています。
トレーシングが利用可能な場合、より優れた相関付けのためにログにトレース情報が含まれます。

| プロパティ | 説明 | デフォルト |
| --- | --- | --- |
| `spring.ai.audio.transcription.observations.log-transcript` | 文字起こしモデルによって返された文字起こしをログに出力するかどうか。`true` または `false` | `false` |

::: warning
文字起こしのログ記録を有効にすると、機密情報や個人情報が漏洩するリスクがあります。
取り扱いには十分注意してください。
:::

## Decision Model {#_decision_model}

`gen_ai.client.operation` observationは、`decision` という操作名で決定モデル (decision model) のメソッド呼び出し時に記録されます。
これらはメソッドの完了にかかった時間を測定し、関連するトレーシング情報を伝播します。
複数の質問を含むリクエストは1つの操作となり、その所要時間とトークン使用量は1回だけ記録されます。
決定リクエストには生成パラメーターが含まれないため、それらは記録されません。

**低カーディナリティキー**

<table>
<thead>
<tr>
<th>

名前

</th>
<th>

説明

</th>
</tr>
</thead>
<tbody>
<tr>
<td>

`gen_ai.operation.name`

</td>
<td>

実行されている操作の名前。常に `decision`。

</td>
</tr>
<tr>
<td>

`gen_ai.system`

</td>
<td>

クライアントの計装によって識別されるモデルプロバイダー。

</td>
</tr>
<tr>
<td>

`gen_ai.request.model`

</td>
<td>

リクエストの送信先となるモデルの名前。

</td>
</tr>
<tr>
<td>

`gen_ai.response.model`

</td>
<td>

レスポンスを生成したモデルの名前。

</td>
</tr>
</tbody>
</table>

**高カーディナリティキー**

<table>
<thead>
<tr>
<th>

名前

</th>
<th>

説明

</th>
</tr>
</thead>
<tbody>
<tr>
<td>

`gen_ai.response.id`

</td>
<td>

AIレスポンスの一意の識別子（プロバイダーから報告された場合）。

</td>
</tr>
<tr>
<td>

`gen_ai.usage.input_tokens`

</td>
<td>

モデルの入力で使用されたトークンの数。

</td>
</tr>
<tr>
<td>

`gen_ai.usage.output_tokens`

</td>
<td>

モデルの出力で使用されたトークンの数。

</td>
</tr>
<tr>
<td>

`gen_ai.usage.total_tokens`

</td>
<td>

モデルのやり取りで使用されたトークンの総数。

</td>
</tr>
</tbody>
</table>

## ベクターストア {#_vector_stores}

Spring AIにおけるすべてのベクターストア実装は、[Amazon Bedrock Knowledge Base](../integrations/vector-stores/bedrock-knowledge-base.md) ストアを除き、Micrometerを通じてメトリクスと分散トレーシングデータを提供するよう計装されています。

`db.vector.client.operation` observationは、ベクターストアと対話するときに記録されます。
これらは `query`、`add`、`upsert`、`delete` 操作にかかった時間を測定し、関連するトレーシング情報を伝播します。

**低カーディナリティキー**

<table>
<thead>
<tr>
<th>

名前

</th>
<th>

説明

</th>
</tr>
</thead>
<tbody>
<tr>
<td>

`db.operation.name`

</td>
<td>

実行されている操作またはコマンドの名前。`add`、`upsert`、`delete`、`query` のいずれか。

</td>
</tr>
<tr>
<td>

`db.system`

</td>
<td>

クライアントの計装によって識別されるデータベース管理システム (DBMS) 製品。`VectorStoreProvider` の値のいずれか: `azure`、`cassandra`、`chroma`、`couchbase`、`elasticsearch`、`gemfire`、`mariadb`、`milvus`、`mongodb`、`neo4j`、`opensearch`、`oracle`、`pg_vector`、`pinecone`、`qdrant`、`redis`、`s3_vector`、`simple`、`typesense`、`weaviate`。

</td>
</tr>
<tr>
<td>

`spring.ai.kind`

</td>
<td>

Spring AIにおけるフレームワークAPIの種類: `vector_store`。

</td>
</tr>
</tbody>
</table>

**高カーディナリティキー**

<table>
<thead>
<tr>
<th>

名前

</th>
<th>

説明

</th>
</tr>
</thead>
<tbody>
<tr>
<td>

`db.collection.name`

</td>
<td>

データベース内のコレクション（テーブル、コンテナ）の名前。

</td>
</tr>
<tr>
<td>

`db.namespace`

</td>
<td>

サーバーのアドレスとポートを含めて完全修飾されたデータベースの名前。

</td>
</tr>
<tr>
<td>

`db.search.similarity_metric`

</td>
<td>

類似度検索で使用されるメトリック。

</td>
</tr>
<tr>
<td>

`db.vector.dimension_count`

</td>
<td>

ベクトルの次元数。

</td>
</tr>
<tr>
<td>

`db.vector.field_name`

</td>
<td>

ベクトルの名前フィールド（例: フィールド名）。

</td>
</tr>
<tr>
<td>

`db.vector.query.content`

</td>
<td>

実行されている検索クエリの内容。

</td>
</tr>
<tr>
<td>

`db.vector.query.filter`

</td>
<td>

検索クエリで使用されるメタデータフィルター。

</td>
</tr>
<tr>
<td>

`db.vector.query.similarity_threshold`

</td>
<td>

すべての検索スコアを受け入れる類似度のしきい値。しきい値が 0.0 の場合は、すべての類似度が受け入れられるか、類似度しきい値フィルタリングが無効になります。しきい値が 1.0 の場合は、完全一致が必要です。

</td>
</tr>
<tr>
<td>

`db.vector.query.top_k`

</td>
<td>

クエリによって返される最も類似した上位 k 個のベクトル。

</td>
</tr>
</tbody>
</table>

### レスポンスデータ {#_response_data}

ベクトル検索のレスポンスデータは一般的にサイズが大きく、機密情報が含まれる可能性があります。
そのため、デフォルトではエクスポートされません。

Spring AIは、トラブルシューティングのシナリオで役立つように、クエリが返したドキュメントを `INFO` レベルでログ出力することをサポートしています。
ドキュメントはログにのみ書き込まれ、observationに追加されることはありません。
トレーシングが利用可能な場合、より優れた相関付けのためにログにトレース情報が含まれます。

| プロパティ | 説明 | デフォルト |
| --- | --- | --- |
| `spring.ai.vectorstore.observations.log-query-response` | ベクターストアのクエリレスポンス内容をログに出力するかどうか。`true` または `false` | `false` |

::: warning
ベクトル検索のレスポンスデータのログ記録を有効にすると、機密情報や個人情報が漏洩するリスクがあります。
取り扱いには十分注意してください。
:::

## このセクションの内容 {#_in_this_section}

- [メトリクスリファレンス](./metrics.md)