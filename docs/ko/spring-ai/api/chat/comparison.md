# 챗 모델 비교 (Chat Models Comparison)

이 표는 Spring AI에서 지원하는 다양한 챗 모델(Chat Model)을 비교하고 각 모델의 주요 기능을 설명합니다:

- [멀티모달리티(Multimodality)](../multimodality.md): 모델이 처리할 수 있는 입력 유형(예: 텍스트, 이미지, 오디오, 비디오).
- [도구/함수 호출(Tools/Function Calling)](../tools.md): 모델의 함수 호출 또는 도구 사용 지원 여부.
- 스트리밍(Streaming): 모델의 스트리밍 응답 제공 여부.
- 재시도(Retry): 재시도 메커니즘 지원 여부.
- [관찰 가능성(Observability)](../../observability/index.md): 모니터링 및 디버깅을 위한 기능.
- [내장 JSON(Built-in JSON)](../structured-output/native.md#_provider_built_in_json_mode): JSON 출력에 대한 네이티브 지원 여부.
- 로컬 배포(Local deployment): 모델을 로컬 환경에서 실행할 수 있는지 여부.
- OpenAI API 호환성(OpenAI API Compatibility): 모델이 OpenAI의 API와 호환되는지 여부.

<table>
<thead>
<tr>
<th>

Provider

</th>
<th>

멀티모달리티

</th>
<th>

도구/함수

</th>
<th>

스트리밍

</th>
<th>

재시도

</th>
<th>

관찰 가능성

</th>
<th>

내장 JSON

</th>
<th>

로컬

</th>
<th>

OpenAI API 호환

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

text, image, audio, video (모델에 따라 상이)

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