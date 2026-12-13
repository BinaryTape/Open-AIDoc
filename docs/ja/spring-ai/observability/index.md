# 可観測性 (Observability)

Spring AI は、Spring エコシステムの可観測性（Observability）機能をベースにして構築されており、AI 関連の操作に関するインサイトを提供します。コアコンポーネントである `ChatClient`（`Advisor` を含む）、`ChatModel`、`EmbeddingModel`、`ImageModel`、および `VectorStore` に対して、メトリクスとトレーシング機能を提供します。

アプリケーションでメトリクスとトレーシングのサポートを有効にする方法については、[Spring Boot Metrics](https://docs.spring.io/spring-boot/reference/actuator/metrics.html) および [Spring Boot Tracing](https://docs.spring.io/spring-boot/reference/actuator/tracing.html) のドキュメントを参照してください。

::: info
低カーディナリティ（Low-cardinality）のキーはメトリクスとトレースの両方に追加されますが、高カーディナリティ（High-cardinality）のキーはトレースにのみ追加されます。
:::

## Chat Client {#_chat_client}

`spring.ai.chat.client` のオブザベーションは、ChatClient の `call()` または `stream()` 操作が呼び出されたときに記録されます。
これらは呼び出しの実行に費やされた時間を測定し、関連するトレーシング情報を伝播します。

**低カーディナリティキー (Low Cardinality Keys)**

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

Spring AI におけるフレームワーク API の種類: `chat_client`。

</td>
</tr>
</tbody>
</table>

**高カーディナリティキー (High Cardinality Keys)**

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

チャットメモリ使用時における会話の識別子。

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

`ChatClient` のプロンプト（Prompt）および補完（Completion）データは通常サイズが大きく、機密情報が含まれている可能性があります。
そのため、デフォルトではエクスポートされません。

Spring AI は、デバッグやトラブルシューティングを支援するために、プロンプトおよび補完データのログ出力をサポートしています。

| プロパティ | 説明 | デフォルト値 |
| --- | --- | --- |
| `spring.ai.chat.client.observations.log-prompt` | チャットクライアントのプロンプト内容をログ出力するかどうか。 | `false` |
| `spring.ai.chat.client.observations.log-completion` | チャットクライアントの補完内容をログ出力するかどうか。 | `false` |

::: warning
チャットクライアントのプロンプトおよび補完データのログ出力を有効にすると、機密情報や個人情報が漏洩するリスクがあります。取り扱いには十分注意してください。
:::

### チャットクライアントアドバイザー {#_chat_client_advisors}

`spring.ai.advisor` のオブザベーションは、アドバイザーが実行されたときに記録されます。
これらはアドバイザー内で費やされた時間（内部のアドバイザーで費やされた時間を含む）を測定し、関連するトレーシング情報を伝播します。

**低カーディナリティキー (Low Cardinality Keys)**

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

Spring AI におけるフレームワーク API の種類: `advisor`。

</td>
</tr>
</tbody>
</table>

**高カーディナリティキー (High Cardinality Keys)**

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
OpenAI と Anthropic の両方のチャットモデルは、HTTP レイヤーのオブザベーション（チャットモデルレイヤー + HTTP レイヤー）を***出力します***が、OpenAI のストリーミング呼び出しには特定の制限が1つあります。
HTTP レイヤーのオブザベーションには、HTTP メソッド、URI、ステータスコードが含まれ、ダウンストリームサービス（AI ゲートウェイ、プロキシ、OpenAI 互換推論サーバー）へワイヤ上で `traceparent` を伝播します。

同期呼び出しおよび Anthropic のストリーミング呼び出しの場合、`okhttp.requests` スパンは正しく `gen_ai.client.operation` スパンの下にネストされます。
OpenAI のストリーミング呼び出しの場合、HTTP スパンは記録されますが、チャットモデルスパンを親として***持ちません***。SDK の非同期ストリーミングパスが Spring AI の HTTP クライアントを呼び出す前に `ForkJoinPool.commonPool()` に切り替わるため、その境界で呼び出し元スレッドのオブザベーションコンテキストが失われます。

詳細については、[OpenAI チャットドキュメント](../api/chat/openai-chat.md#_observability) および [Anthropic チャットドキュメント](../api/chat/anthropic-chat.md#_observability) を参照してください。
:::

`gen_ai.client.operation` のオブザベーションは、ChatModel の `call` または `stream` メソッドを呼び出したときに記録されます。
これらはメソッドの完了までに費やされた時間を測定し、関連するトレーシング情報を伝播します。

::: warning
`gen_ai.client.token.usage` メトリクスは、1 回のモデル呼び出しで使用された入力トークンと出力トークンの数を測定します。
:::

**低カーディナリティキー (Low Cardinality Keys)**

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

クライアントの計装（Instrumentation）によって識別されるモデルプロバイダー。

</td>
</tr>
<tr>
<td>

`gen_ai.request.model`

</td>
<td>

リクエストの対象となっているモデルの名前。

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

**高カーディナリティキー (High Cardinality Keys)**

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

モデルリクエストの frequency_penalty 設定。

</td>
</tr>
<tr>
<td>

`gen_ai.request.max_tokens`

</td>
<td>

モデルがリクエストに対して生成する最大トークン数。

</td>
</tr>
<tr>
<td>

`gen_ai.request.presence_penalty`

</td>
<td>

モデルリクエストの presence_penalty 設定。

</td>
</tr>
<tr>
<td>

`gen_ai.request.stop_sequences`

</td>
<td>

モデルがそれ以降のトークン生成を停止するために使用するシーケンスのリスト。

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

モデルリクエストの temperature 設定。

</td>
</tr>
<tr>
<td>

`gen_ai.request.top_k`

</td>
<td>

モデルリクエストの top_k サンプリング設定。

</td>
</tr>
<tr>
<td>

`gen_ai.request.top_p`

</td>
<td>

モデルリクエストの top_p サンプリング設定。

</td>
</tr>
<tr>
<td>

`gen_ai.response.finish_reasons`

</td>
<td>

受信した各生成結果に対応する、モデルがトークン生成を停止した理由。

</td>
</tr>
<tr>
<td>

`gen_ai.response.id`

</td>
<td>

AI レスポンスの一意の識別子。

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

モデルの入力（プロンプト）で使用されたトークン数。

</td>
</tr>
<tr>
<td>

`gen_ai.usage.output_tokens`

</td>
<td>

モデルの出力（補完）で使用されたトークン数。

</td>
</tr>
<tr>
<td>

`gen_ai.usage.total_tokens`

</td>
<td>

モデルとのやり取りで使用されたトークンの総数。

</td>
</tr>
<tr>
<td>

`spring.ai.model.request.tool.names`

</td>
<td>

リクエスト内でモデルに提供されたツール定義のリスト。

</td>
</tr>
</tbody>
</table>

::: info
ユーザートークンを測定するために、前の表にはオブザベーショントレースに存在する値がリストされています。
`ChatModel` から提供されるメトリクス名 `gen_ai.client.token.usage` を使用してください。
:::

### チャットプロンプトと補完データ {#_chat_prompt_and_completion_data}

チャットプロンプトおよび補完データは通常サイズが大きく、機密情報が含まれている可能性があります。
そのため、デフォルトではエクスポートされません。

Spring AI は、トラブルシューティングのシナリオで役立つチャットプロンプトおよび補完データのログ出力をサポートしています。トレーシングが利用可能な場合、ログには関連付けを容易にするトレース情報が含まれます。

| プロパティ | 説明 | デフォルト値 |
| --- | --- | --- |
| `spring.ai.chat.observations.log-prompt` | プロンプトの内容をログ出力するかどうか。`true` または `false` | `false` |
| `spring.ai.chat.observations.log-completion` | 補完の内容をログ出力するかどうか。`true` または `false` | `false` |
| `spring.ai.chat.observations.include-error-logging` | オブザベーションにエラーログを含めるかどうか。`true` または `false` | `false` |

::: warning
チャットプロンプトおよび補完データのログ出力を有効にすると、機密情報や個人情報が漏洩するリスクがあります。取り扱いには十分注意してください。
:::

## ツール呼び出し (Tool Calling) {#_tool_calling}

`spring.ai.tool` のオブザベーションは、チャットモデルとの対話のコンテキスト内でツール呼び出しを実行するときに記録されます。これらはツール呼び出しの完了に費やされた時間を測定し、関連するトレーシング情報を伝播します。

**低カーディナリティキー (Low Cardinality Keys)**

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

Spring AI によって実行される操作の種類。常に `tool_call`。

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

**高カーディナリティキー (High Cardinality Keys)**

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

チャットモデルによって識別されるツール呼び出しの ID。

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

ツール呼び出し実行の結果。（有効化されている場合のみ）

</td>
</tr>
</tbody>
</table>

### ツール呼び出しの引数と結果データ {#_tool_call_arguments_and_result_data}

ツール呼び出しの入力引数と結果は、機密情報となる可能性があるため、デフォルトではエクスポートされません。

Spring AI は、ツール呼び出しの引数および結果データをスパン属性としてエクスポートすることをサポートしています。

| プロパティ | 説明 | デフォルト値 |
| --- | --- | --- |
| `spring.ai.tools.observations.include-content` | オブザベーションにツール呼び出しの内容を含めるかどうか。`true` または `false` | `false` |

::: warning
オブザベーションにツール呼び出しの引数と結果を含める設定を有効にすると、機密情報や個人情報が漏洩するリスクがあります。取り扱いには十分注意してください。
:::

## EmbeddingModel {#_embeddingmodel}

::: info
可観測性機能は現在、以下の AI モデルプロバイダーの `EmbeddingModel` 実装でのみサポートされています: Mistral AI、Ollama、OpenAI。
追加の AI モデルプロバイダーは、将来のリリースでサポートされる予定です。
:::

`gen_ai.client.operation` のオブザベーションは、埋め込みモデルのメソッド呼び出し時に記録されます。
これらはメソッドの完了までに費やされた時間を測定し、関連するトレーシング情報を伝播します。

::: warning
`gen_ai.client.token.usage` メトリクスは、1 回のモデル呼び出しで使用された入力トークンと出力トークンの数を測定します。
:::

**低カーディナリティキー (Low Cardinality Keys)**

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

リクエストの対象となっているモデルの名前。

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

**高カーディナリティキー (High Cardinality Keys)**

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

出力される結果の埋め込みが持つ次元数。

</td>
</tr>
<tr>
<td>

`gen_ai.usage.input_tokens`

</td>
<td>

モデルの入力で使用されたトークン数。

</td>
</tr>
<tr>
<td>

`gen_ai.usage.total_tokens`

</td>
<td>

モデルとのやり取りで使用されたトークンの総数。

</td>
</tr>
</tbody>
</table>

::: info
ユーザートークンを測定するために、前の表にはオブザベーショントレースに存在する値がリストされています。
`EmbeddingModel` から提供されるメトリクス名 `gen_ai.client.token.usage` を使用してください。
:::

## Image Model {#_image_model}

::: info
可観測性機能は現在、以下の AI モデルプロバイダーの `ImageModel` 実装でのみサポートされています: OpenAI、Stability AI。
追加の AI モデルプロバイダーは、将来のリリースでサポートされる予定です。
:::

`gen_ai.client.operation` のオブザベーションは、画像モデルのメソッド呼び出し時に記録されます。
これらはメソッドの完了までに費やされた時間を測定し、関連するトレーシング情報を伝播します。

::: warning
`gen_ai.client.token.usage` メトリクスは、1 回のモデル呼び出しで使用された入力トークンと出力トークンの数を測定します。
:::

**低カーディナリティキー (Low Cardinality Keys)**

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

リクエストの対象となっているモデルの名前。

</td>
</tr>
</tbody>
</table>

**高カーディナリティキー (High Cardinality Keys)**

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

モデルの入力で使用されたトークン数。

</td>
</tr>
<tr>
<td>

`gen_ai.usage.output_tokens`

</td>
<td>

モデルの出力で使用されたトークン数。

</td>
</tr>
<tr>
<td>

`gen_ai.usage.total_tokens`

</td>
<td>

モデルとのやり取りで使用されたトークンの総数。

</td>
</tr>
</tbody>
</table>

### 画像プロンプトデータ {#_image_prompt_data}

画像プロンプトデータは通常サイズが大きく、機密情報が含まれている可能性があります。
そのため、デフォルトではエクスポートされません。

Spring AI は、トラブルシューティングのシナリオで役立つ画像プロンプトデータのログ出力をサポートしています。トレーシングが利用可能な場合、ログには関連付けを容易にするトレース情報が含まれます。

| プロパティ | 説明 | デフォルト値 |
| --- | --- | --- |
| `spring.ai.image.observations.log-prompt` | 画像プロンプトの内容をログ出力するかどうか。`true` または `false` | `false` |

::: warning
画像プロンプトデータのログ出力を有効にすると、機密情報や個人情報が漏洩するリスクがあります。取り扱いには十分注意してください。
:::

## Text-to-Speech Model {#_text_to_speech_model}

::: info
可観測性機能は現在、以下の AI モデルプロバイダーの `TextToSpeechModel` 実装でのみサポートされています: OpenAI、ElevenLabs、Google GenAI。
:::

`gen_ai.client.operation` のオブザベーションは、`call` および `stream` を問わずテキスト読み上げモデルのメソッド呼び出し時に記録されます（ストリーミング呼び出しは、購読からストリームの終了までが 1 つのオブザベーションとなります）。
これらはメソッドの完了までに費やされた時間を測定し、関連するトレーシング情報を伝播します。

::: warning
`gen_ai.client.token.usage` メトリクスは、1 回のモデル呼び出しで使用された入力トークンと出力トークンの数を測定します。
:::

**低カーディナリティキー (Low Cardinality Keys)**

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

リクエストの対象となっているモデルの名前。

</td>
</tr>
</tbody>
</table>

**高カーディナリティキー (High Cardinality Keys)**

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

音声を合成するための声（ボイス）。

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

### 音声合成テキストデータ {#_text_to_speech_text_data}

モデルに渡されるテキストには機密情報が含まれる可能性があるため、デフォルトではエクスポートされません。
返される音声データがエクスポートされることは決してありません。

Spring AI は、トラブルシューティングのシナリオで役立つテキストのログ出力をサポートしています。
トレーシングが利用可能な場合、ログには関連付けを容易にするトレース情報が含まれます。

| プロパティ | 説明 | デフォルト値 |
| --- | --- | --- |
| `spring.ai.audio.speech.observations.log-text` | テキスト読み上げモデルに渡されたテキストをログ出力するかどうか。`true` または `false` | `false` |

::: warning
テキスト読み上げテキストのログ出力を有効にすると、機密情報や個人情報が漏洩するリスクがあります。取り扱いには十分注意してください。
:::

## Transcription Model {#_transcription_model}

::: info
可観測性機能は現在、以下の AI モデルプロバイダーの `TranscriptionModel` 実装でのみサポートされています: OpenAI、Google GenAI。
:::

`gen_ai.client.operation` のオブザベーションは、`call` および `stream` を問わず文字起こしモデルのメソッド呼び出し時に記録されます。
これらはメソッドの完了までに費やされた時間を測定し、関連するトレーシング情報を伝播します。

::: warning
`gen_ai.client.token.usage` メトリクスは、1 回のモデル呼び出しで使用された入力トークンと出力トークンの数を測定します。
:::

**低カーディナリティキー (Low Cardinality Keys)**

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

リクエストの対象となっているモデルの名前。

</td>
</tr>
</tbody>
</table>

**高カーディナリティキー (High Cardinality Keys)**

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

モデルに渡される音声については記述されることはなく（その名前は呼び出し元のマシン上のパスになります）、また、モデルが一度消費するストリームである可能性があるため、オブザベーションハンドラーによって読み取られることもありません。

### 文字起こしデータ {#_transcript_data}

文字起こしモデルが返すトランスクリプト（文字起こし結果）は原則として個人データであるため、デフォルトではエクスポートされません。

Spring AI は、トラブルシューティングのシナリオで役立つトランスクリプトのログ出力をサポートしています。
トレーシングが利用可能な場合、ログには関連付けを容易にするトレース情報が含まれます。

| プロパティ | 説明 | デフォルト値 |
| --- | --- | --- |
| `spring.ai.audio.transcription.observations.log-transcript` | 文字起こしモデルによって返されたトランスクリプトをログ出力するかどうか。`true` または `false` | `false` |

::: warning
トランスクリプトのログ出力を有効にすると、機密情報や個人情報が漏洩するリスクがあります。取り扱いには十分注意してください。
:::

## Decision Model {#_decision_model}

`gen_ai.client.operation` のオブザベーションは、`decision` という操作名でディシジョンモデルのメソッド呼び出し時に記録されます。
これらはメソッドの完了までに費やされた時間を測定し、関連するトレーシング情報を伝播します。
複数の質問を含むリクエストは 1 つの操作として扱われ、その所要時間とトークン使用量は 1 回だけ記録されます。
ディシジョンリクエストには生成パラメーターが含まれないため、それらは記録されません。

**低カーディナリティキー (Low Cardinality Keys)**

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

リクエストの対象となっているモデルの名前。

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

**高カーディナリティキー (High Cardinality Keys)**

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

プロバイダーが報告した場合の、AI レスポンスの一意の識別子。

</td>
</tr>
<tr>
<td>

`gen_ai.usage.input_tokens`

</td>
<td>

モデルの入力で使用されたトークン数。

</td>
</tr>
<tr>
<td>

`gen_ai.usage.output_tokens`

</td>
<td>

モデルの出力で使用されたトークン数。

</td>
</tr>
<tr>
<td>

`gen_ai.usage.total_tokens`

</td>
<td>

モデルとのやり取りで使用されたトークンの総数。

</td>
</tr>
</tbody>
</table>

## ベクターストア (Vector Stores) {#_vector_stores}

Spring AI のすべてのベクターストア実装は、Micrometer を介してメトリクスと分散トレーシングデータを提供するように計装されています。

`db.vector.client.operation` のオブザベーションは、ベクターストアとやり取りするときに記録されます。
これらは `query`、`add`、`upsert`、および `delete` 操作に費やされた時間を測定し、関連するトレーシング情報を伝播します。

**低カーディナリティキー (Low Cardinality Keys)**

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

実行されている操作またはコマンドの名前。`add`、`upsert`、`delete`、または `query` のいずれか。

</td>
</tr>
<tr>
<td>

`db.system`

</td>
<td>

クライアントの計装によって識別されるデータベース管理システム（DBMS）製品。`pg_vector`、`azure`、`cassandra`、`chroma`、`elasticsearch`、`milvus`、`neo4j`、`opensearch`、`qdrant`、`redis`、`typesense`、`weaviate`、`pinecone`、`oracle`、`mongodb`、`gemfire`、`simple` のいずれか。

</td>
</tr>
<tr>
<td>

`spring.ai.kind`

</td>
<td>

Spring AI におけるフレームワーク API の種類: `vector_store`。

</td>
</tr>
</tbody>
</table>

**高カーディナリティキー (High Cardinality Keys)**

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

データベース内のコレクション（テーブル、コンテナー）の名前。

</td>
</tr>
<tr>
<td>

`db.namespace`

</td>
<td>

サーバーのアドレスとポート内で完全修飾されたデータベースの名前。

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

ベクトルのフィールド名（例: フィールド名）。

</td>
</tr>
<tr>
<td>

`db.vector.query.content`

</td>
<td>

実行されている検索クエリのコンテンツ。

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

`db.vector.query.response.documents`

</td>
<td>

類似度検索クエリから返されたドキュメント。オプション。

</td>
</tr>
<tr>
<td>

`db.vector.query.similarity_threshold`

</td>
<td>

すべての検索スコアを受け入れる類似度のしきい値。しきい値 0.0 は、任意の類似度を受け入れるか、類似度しきい値フィルタリングを無効にすることを意味します。しきい値 1.0 は、完全一致が必要であることを意味します。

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

ベクトル検索のレスポンスデータは通常サイズが大きく、機密情報が含まれている可能性があります。
そのため、デフォルトではエクスポートされません。

Spring AI は、トラブルシューティングのシナリオで役立つベクトル検索レスポンスデータのログ出力をサポートしています。トレーシングが利用可能な場合、ログには関連付けを容易にするトレース情報が含まれます。

| プロパティ | 説明 | デフォルト値 |
| --- | --- | --- |
| `spring.ai.vectorstore.observations.log-query-response` | ベクターストアクエリレスポンスの内容をログ出力するかどうか。`true` または `false` | `false` |

::: warning
ベクトル検索レスポンスデータのログ出力を有効にすると、機密情報や個人情報が漏洩するリスクがあります。取り扱いには十分注意してください。
:::

## その他のメトリクスリファレンス {#_more_metrics_reference}

このセクションでは、Spring AI コンポーネントによって出力され、Prometheus に表示されるメトリクスについて説明します。

### メトリクスの命名規則 {#_metric_naming_conventions}

Spring AI は Micrometer を使用しています。ベースとなるメトリクス名にはドット（例: `gen_ai.client.operation`）が使用され、Prometheus はこれをアンダースコアと標準のサフィックスを付けてエクスポートします。

- ***Timer*** → `<base>_seconds_count`、`<base>_seconds_sum`、`<base>_seconds_max`、および（サポートされている場合）`<base>_active_count`
- ***Counter*** → `<base>_total`（単調増加）

::: info
以下は、ベースメトリクス名が Prometheus の時系列にどのように展開されるかを示しています。

| ベースメトリクス名 | エクスポートされる時系列 |
| --- | --- |
| `gen_ai.client.operation` | `gen_ai_client_operation_seconds_count`<br> `gen_ai_client_operation_seconds_sum`<br> `gen_ai_client_operation_seconds_max`<br> `gen_ai_client_operation_active_count` |
| `db.vector.client.operation` | `db_vector_client_operation_seconds_count`<br> `db_vector_client_operation_seconds_sum`<br> `db_vector_client_operation_seconds_max`<br> `db_vector_client_operation_active_count` |
:::

#### 関連ドキュメント {#_references}

- OpenTelemetry — [Semantic Conventions for Generative AI (overview)](https://opentelemetry.io/docs/specs/semconv/gen-ai/)
- Micrometer — [Naming Meters](https://docs.micrometer.io/micrometer/reference/concepts/naming.html)

### Chat Client メトリクス {#_chat_client_metrics}

| メトリクス名 | タイプ | 単位 | 説明 |
| --- | --- | --- | --- |
| `gen_ai_chat_client_operation_seconds_sum` | Timer | seconds | ChatClient 操作（call/stream）に費やされた合計時間 |
| `gen_ai_chat_client_operation_seconds_count` | Counter | count | 完了した ChatClient 操作の数 |
| `gen_ai_chat_client_operation_seconds_max` | Gauge | seconds | 観測された ChatClient 操作の最大所要時間 |
| `gen_ai_chat_client_operation_active_count` | Gauge | count | 現在実行中の ChatClient 操作の数 |

**アクティブ vs 完了**: `***active_count` は実行中の呼び出しを示し、`_seconds***` シリーズは完了した呼び出しのみを反映します。

### Chat Model メトリクス（モデルプロバイダーの実行） {#_chat_model_metrics_model_provider_execution}

| メトリクス名 | タイプ | 単位 | 説明 |
| --- | --- | --- | --- |
| `gen_ai_client_operation_seconds_sum` | Timer | seconds | チャットモデル操作の実行に費やされた合計時間 |
| `gen_ai_client_operation_seconds_count` | Counter | count | 完了したチャットモデル操作の数 |
| `gen_ai_client_operation_seconds_max` | Gauge | seconds | チャットモデル操作で観測された最大所要時間 |
| `gen_ai_client_operation_active_count` | Gauge | count | 現在実行中のチャットモデル操作の数 |

#### トークン使用量 {#_token_usage}

| メトリクス名 | タイプ | 単位 | 説明 |
| --- | --- | --- | --- |
| `gen_ai_client_token_usage_total` | Counter | tokens | 消費された総トークン数。トークンタイプでラベル付けされます |

#### ラベル {#_labels}

| ラベル | 意味 |
| --- | --- |
| `gen_ai_token_type=input` | モデルに送信されたプロンプトトークン |
| `gen_ai_token_type=output` | モデルによって返された補完トークン |
| `gen_ai_token_type=total` | 入力 + 出力 |

### ベクターストアメトリクス {#_vector_store_metrics}

| メトリクス名 | タイプ | 単位 | 説明 |
| --- | --- | --- | --- |
| `db_vector_client_operation_seconds_sum` | Timer | seconds | ベクターストア操作（add/upsert/delete/query）に費やされた合計時間 |
| `db_vector_client_operation_seconds_count` | Counter | count | 完了したベクターストア操作の数 |
| `db_vector_client_operation_seconds_max` | Gauge | seconds | ベクターストア操作で観測された最大所要時間 |
| `db_vector_client_operation_active_count` | Gauge | count | 現在実行中のベクターストア操作の数 |

#### ラベル {#_labels_2}

| ラベル | 意味 |
| --- | --- |
| `db_operation_name` | 操作タイプ（`add`、`upsert`、`delete`、`query`） |
| `db_system` | ベクター DB/プロバイダー（`redis`、`chroma`、`pgvector`、…） |
| `spring_ai_kind` | `vector_store` |

### アクティブと完了の理解 {#_understanding_active_vs_completed}

- ***Active (`*_active_count`)*** — 進行中の操作（並行性/負荷）の瞬間的なゲージ。
- ***Completed (`*_seconds_sum|count|max`)*** — 完了した操作の統計情報:
- `_seconds_sum / _seconds_count` → 平均レイテンシー
- `_seconds_max` → 前回のスクレイプ以降の最高記録（レジストリの動作に依存）