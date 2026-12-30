# NVIDIA Chat

[NVIDIA LLM API](https://docs.api.nvidia.com/nim/reference/llm-apis) は、OpenAI 互換の API を通じて多くのプロバイダーのモデルを提供しています。
Spring AI はこれを [OpenAI チャットモデル](../openai/chat.md) を介して利用します。OpenAI モジュールが NVIDIA のエンドポイントを指すように設定し、モデルを選択します。

## 設定 {#_configuration}

OpenAI スターターを追加します。

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-openai</artifactId>
</dependency>
```

[build.nvidia.com](https://build.nvidia.com/explore/discover) でアカウントを作成し、モデルを選択して、そのページから API キーを取得します。
次に、ベース URL、API キー、モデル、および最大トークン数を設定します。

```properties
spring.ai.openai.base-url=https://integrate.api.nvidia.com/v1
spring.ai.openai.api-key=${NVIDIA_API_KEY}
spring.ai.openai.chat.model=meta/llama-3.1-70b-instruct
spring.ai.openai.chat.max-tokens=2048
```

::: warning
NVIDIA LLM API では最大トークン数の設定が必須であり、設定しない場合は失敗します。
:::

OpenAI モジュールはベース URL をそのまま OpenAI SDK に渡すため、`/v1` パスを含める必要があります。

その他のプロパティおよびオプションはすべて OpenAI チャットモデルのものと同じです。[OpenAI Chat](../openai/chat.md) を参照してください。

## OpenAI との違い {#_differences_from_openai}

ツール呼び出し（Tool calling）は、選択したモデルがサポートしている場合に動作します。
その他のどの OpenAI 機能が動作するかは、モデルによって異なります。

## 例 {#_example}

[NvidiaWithOpenAiChatModelIT](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-openai/src/test/java/org/springframework/ai/openai/chat/proxy/NvidiaWithOpenAiChatModelIT.java) テストでは、NVIDIA LLM API を使用したチャット、ストリーミング、およびツール呼び出しを示しています。