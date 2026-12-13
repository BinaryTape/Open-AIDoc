# チャットモデルの比較

この表では、Spring AI でサポートされているさまざまなチャットモデルを比較し、それぞれの機能の詳細を示します。

- [マルチモーダル性 (Multimodality)](../multimodality.md): モデルが処理できる入力の種類（例: テキスト、画像、音声、動画）。
- [ツール / 関数呼び出し (Tools/Function Calling)](../tools.md): モデルが関数呼び出しまたはツールの使用をサポートしているかどうか。
- ストリーミング (Streaming): モデルがストリーミングレスポンスを提供しているかどうか。
- リトライ (Retry): リトライメカニズムのサポート。
- [可観測性 (Observability)](../../observability/index.md): モニタリングおよびデバッグのための機能。
- [組み込み JSON (Built-in JSON)](../structured-output/native.md#_provider_built_in_json_mode): JSON 出力のネイティブサポート。
- ローカルデプロイ: モデルをローカルで実行できるかどうか。
- OpenAI API 互換性: モデルが OpenAI の API と互換性があるかどうか。

<table>
<thead>
<tr>
<th>

プロバイダー

</th>
<th>

マルチモーダル

</th>
<th>

ツール / 関数

</th>
<th>

ストリーミング

</th>
<th>

リトライ

</th>
<th>

可観測性

</th>
<th>

組み込み JSON

</th>
<th>

ローカル

</th>
<th>

OpenAI API 互換

</th>
</tr>
</thead>
<tbody>
<tr>
<td>

[Anthropic Claude](./anthropic-chat.md)

</td>
<td>

text, pdf, image

</td>
<td>

![yes](/spring-ai/yes.svg)

</td>
<td>

![yes](/spring-ai/yes.svg)

</td>
<td>

![yes](/spring-ai/yes.svg)

</td>
<td>

![yes](/spring-ai/yes.svg)

</td>
<td>

![no](/spring-ai/no.svg)

</td>
<td>

![no](/spring-ai/no.svg)

</td>
<td>

![no](/spring-ai/no.svg)

</td>
</tr>
<tr>
<td>

[DeepSeek (OpenAI-proxy)](./deepseek-chat.md)

</td>
<td>

text

</td>
<td>

![yes](/spring-ai/yes.svg)

</td>
<td>

![yes](/spring-ai/yes.svg)

</td>
<td>

![yes](/spring-ai/yes.svg)

</td>
<td>

![yes](/spring-ai/yes.svg)

</td>
<td>

![yes](/spring-ai/yes.svg)

</td>
<td>

![yes](/spring-ai/yes.svg)

</td>
<td>

![yes](/spring-ai/yes.svg)

</td>
</tr>
<tr>
<td>

[Google GenAI](./google-genai-chat.md)

</td>
<td>

text, pdf, image, audio, video

</td>
<td>

![yes](/spring-ai/yes.svg)

</td>
<td>

![yes](/spring-ai/yes.svg)

</td>
<td>

![yes](/spring-ai/yes.svg)

</td>
<td>

![yes](/spring-ai/yes.svg)

</td>
<td>

![yes](/spring-ai/yes.svg)

</td>
<td>

![no](/spring-ai/no.svg)

</td>
<td>

![no](/spring-ai/no.svg)

</td>
</tr>
<tr>
<td>

[Groq (OpenAI-proxy)](./groq-chat.md)

</td>
<td>

text, image

</td>
<td>

![yes](/spring-ai/yes.svg)

</td>
<td>

![yes](/spring-ai/yes.svg)

</td>
<td>

![yes](/spring-ai/yes.svg)

</td>
<td>

![yes](/spring-ai/yes.svg)

</td>
<td>

![no](/spring-ai/no.svg)

</td>
<td>

![no](/spring-ai/no.svg)

</td>
<td>

![yes](/spring-ai/yes.svg)

</td>
</tr>
<tr>
<td>

[Mistral AI](./mistralai-chat.md)

</td>
<td>

text, image, audio

</td>
<td>

![yes](/spring-ai/yes.svg)

</td>
<td>

![yes](/spring-ai/yes.svg)

</td>
<td>

![yes](/spring-ai/yes.svg)

</td>
<td>

![yes](/spring-ai/yes.svg)

</td>
<td>

![yes](/spring-ai/yes.svg)

</td>
<td>

![no](/spring-ai/no.svg)

</td>
<td>

![yes](/spring-ai/yes.svg)

</td>
</tr>
<tr>
<td>

[MiniMax (Anthropic-proxy)](./minimax-chat.md)

</td>
<td>

text, image

</td>
<td>

![yes](/spring-ai/yes.svg)

</td>
<td>

![yes](/spring-ai/yes.svg)

</td>
<td>

![yes](/spring-ai/yes.svg)

</td>
<td>

![yes](/spring-ai/yes.svg)

</td>
<td>

![no](/spring-ai/no.svg)

</td>
<td>

![no](/spring-ai/no.svg)

</td>
<td>

![yes](/spring-ai/yes.svg)

</td>
</tr>
<tr>
<td>

[NVIDIA (OpenAI-proxy)](./nvidia-chat.md)

</td>
<td>

text, image

</td>
<td>

![yes](/spring-ai/yes.svg)

</td>
<td>

![yes](/spring-ai/yes.svg)

</td>
<td>

![yes](/spring-ai/yes.svg)

</td>
<td>

![yes](/spring-ai/yes.svg)

</td>
<td>

![no](/spring-ai/no.svg)

</td>
<td>

![no](/spring-ai/no.svg)

</td>
<td>

![yes](/spring-ai/yes.svg)

</td>
</tr>
<tr>
<td>

[Ollama](./ollama-chat.md)

</td>
<td>

text, image

</td>
<td>

![yes](/spring-ai/yes.svg)

</td>
<td>

![yes](/spring-ai/yes.svg)

</td>
<td>

![yes](/spring-ai/yes.svg)

</td>
<td>

![yes](/spring-ai/yes.svg)

</td>
<td>

![yes](/spring-ai/yes.svg)

</td>
<td>

![yes](/spring-ai/yes.svg)

</td>
<td>

![yes](/spring-ai/yes.svg)

</td>
</tr>
<tr>
<td>

[OpenAI](./openai-chat.md)

</td>
<td>

In: text, image, audio
Out: text, audio

</td>
<td>

![yes](/spring-ai/yes.svg)

</td>
<td>

![yes](/spring-ai/yes.svg)

</td>
<td>

![yes](/spring-ai/yes.svg)

</td>
<td>

![yes](/spring-ai/yes.svg)

</td>
<td>

![yes](/spring-ai/yes.svg)

</td>
<td>

![no](/spring-ai/no.svg)

</td>
<td>

![yes](/spring-ai/yes.svg)

</td>
</tr>
<tr>
<td>

[OpenAI Responses API](./openai-responses-chat.md)

</td>
<td>

In: text, image, pdf
Out: text, image

</td>
<td>

![yes](/spring-ai/yes.svg)

</td>
<td>

![yes](/spring-ai/yes.svg)

</td>
<td>

![yes](/spring-ai/yes.svg)

</td>
<td>

![yes](/spring-ai/yes.svg)

</td>
<td>

![yes](/spring-ai/yes.svg)

</td>
<td>

![no](/spring-ai/no.svg)

</td>
<td>

![no](/spring-ai/no.svg)

</td>
</tr>
<tr>
<td>

[Perplexity (OpenAI-proxy)](./perplexity-chat.md)

</td>
<td>

text

</td>
<td>

![no](/spring-ai/no.svg)

</td>
<td>

![yes](/spring-ai/yes.svg)

</td>
<td>

![yes](/spring-ai/yes.svg)

</td>
<td>

![yes](/spring-ai/yes.svg)

</td>
<td>

![no](/spring-ai/no.svg)

</td>
<td>

![no](/spring-ai/no.svg)

</td>
<td>

![yes](/spring-ai/yes.svg)

</td>
</tr>
<tr>
<td>

[Qxotic jinfer](./jinfer-chat.md)

</td>
<td>

text, image, audio, video (モデル依存)

</td>
<td>

![yes](/spring-ai/yes.svg)

</td>
<td>

![yes](/spring-ai/yes.svg)

</td>
<td>

![no](/spring-ai/no.svg)

</td>
<td>

![yes](/spring-ai/yes.svg)

</td>
<td>

![yes](/spring-ai/yes.svg)

</td>
<td>

![yes](/spring-ai/yes.svg)

</td>
<td>

![no](/spring-ai/no.svg)

</td>
</tr>
<tr>
<td>

[Amazon Bedrock Converse](./bedrock-converse.md)

</td>
<td>

text, image, video, docs (pdf, html, md, docx …)

</td>
<td>

![yes](/spring-ai/yes.svg)

</td>
<td>

![yes](/spring-ai/yes.svg)

</td>
<td>

![yes](/spring-ai/yes.svg)

</td>
<td>

![yes](/spring-ai/yes.svg)

</td>
<td>

![no](/spring-ai/no.svg)

</td>
<td>

![no](/spring-ai/no.svg)

</td>
<td>

![no](/spring-ai/no.svg)

</td>
</tr>
</tbody>
</table>