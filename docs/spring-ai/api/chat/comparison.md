# 聊天模型对比

本表对比了 Spring AI 支持的各种聊天模型，并详细说明了它们的功能：

- [多模态](../multimodality.md)：模型可以处理的输入类型（例如文本、图像、音频、视频）。
- [工具/函数调用](../tools.md)：模型是否支持函数调用或工具使用。
- 流式传输：模型是否提供流式响应。
- 重试：对重试机制的支持。
- [可观测性](../../observability/index.md)：用于监控和调试的功能。
- [内置 JSON](../structured-output/native.md#_provider_built_in_json_mode)：对 JSON 输出的原生支持。
- 本地部署：模型是否可以在本地运行。
- OpenAI API 兼容性：模型是否兼容 OpenAI 的 API。

<table>
<thead>
<tr>
<th>

提供商

</th>
<th>

多模态

</th>
<th>

工具/函数

</th>
<th>

流式传输

</th>
<th>

重试

</th>
<th>

可观测性

</th>
<th>

内置 JSON

</th>
<th>

本地

</th>
<th>

兼容 OpenAI API

</th>
</tr>
</thead>
<tbody>
<tr>
<td>

[Anthropic Claude](./anthropic-chat.md)

</td>
<td>

文本、pdf、图像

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

文本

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

文本、pdf、图像、音频、视频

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

文本、图像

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

文本、图像、音频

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

文本、图像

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

文本、图像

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

文本、图像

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

输入：文本、图像、音频
输出：文本、音频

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

输入：文本、图像、pdf
输出：文本、图像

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

文本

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

文本、图像、音频、视频（取决于模型）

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

文本、图像、视频、文档（pdf、html、md、docx …）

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