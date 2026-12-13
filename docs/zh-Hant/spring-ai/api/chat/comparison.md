# 聊天模型比較

本表比較了 Spring AI 支援的各種聊天模型，詳細說明其功能特性：

- [多模態](../multimodality.md)：模型可以處理的輸入類型（例如：文字、圖片、音訊、影片）。
- [工具／函式呼叫](../tools.md)：模型是否支援函式呼叫或工具使用。
- 串流：模型是否提供串流回應。
- 重試：是否支援重試機制。
- [可觀測性](../../observability/index.md)：用於監控與偵錯的功能。
- [內建 JSON](../structured-output/native.md#_provider_built_in_json_mode)：對 JSON 輸出的原生支援。
- 本機部署：模型是否可以在本機執行。
- OpenAI API 相容性：模型是否相容於 OpenAI API。

<table>
<thead>
<tr>
<th>

提供者

</th>
<th>

多模態

</th>
<th>

工具／函式

</th>
<th>

串流

</th>
<th>

重試

</th>
<th>

可觀測性

</th>
<th>

內建 JSON

</th>
<th>

本機

</th>
<th>

相容 OpenAI API

</th>
</tr>
</thead>
<tbody>
<tr>
<td>

[Anthropic Claude](./anthropic-chat.md)

</td>
<td>

文字、pdf、圖片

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

文字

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

文字、pdf、圖片、音訊、影片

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

文字、圖片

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

文字、圖片、音訊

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

文字、圖片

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

文字、圖片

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

文字、圖片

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

輸入：文字、圖片、音訊
輸出：文字、音訊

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

輸入：文字、圖片、pdf
輸出：文字、圖片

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

文字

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

文字、圖片、音訊、影片（取決於模型）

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

文字、圖片、影片、文件（pdf、html、md、docx …）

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