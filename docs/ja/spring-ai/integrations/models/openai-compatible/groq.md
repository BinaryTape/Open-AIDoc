# Groq Chat

[Groq](https://groq.com/) は、独自の推論ハードウェア上でオープンモデルを実行し、OpenAI 互換 API を通じて提供しています。
Spring AI は [OpenAI チャットモデル](../openai/chat.md) を介して Groq を利用します。OpenAI モジュールの接続先として Groq のエンドポイントを指定し、Groq のモデルを選択します。

## 設定 {#_configuration}

OpenAI スターターを追加します:

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-openai</artifactId>
</dependency>
```

[Groq コンソール](https://console.groq.com/keys) で API キーを作成し、ベース URL、API キー、および [Groq モデルリスト](https://console.groq.com/docs/models) から選択したモデルを設定します:

```properties
spring.ai.openai.base-url=https://api.groq.com/openai/v1
spring.ai.openai.api-key=${GROQ_API_KEY}
spring.ai.openai.chat.model=llama-3.1-8b-instant
```

OpenAI モジュールはベース URL をそのまま OpenAI SDK に渡すため、URL には `/v1` パスを含める必要があります。

その他のすべてのプロパティとオプションは OpenAI チャットモデルのものと同じです。[OpenAI Chat](../openai/chat.md) を参照してください。

## OpenAI との違い {#_differences_from_openai}

Groq はこの API を通じてチャット、ストリーミング、およびツール呼び出し（tool calling）をサポートしていますが、OpenAI のすべての機能をサポートしているわけではありません。
サポートされていないパラメータについては、Groq の [OpenAI compatibility notes](https://console.groq.com/docs/openai) を参照してください。

`OpenAiChatOptions` に含まれていないパラメータを送信するには、`extraBody` を使用します。[OpenAI-Compatible Endpoints](./index.md) を参照してください。

## 例 {#_example}

[GroqWithOpenAiChatModelIT](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-openai/src/test/java/org/springframework/ai/openai/chat/proxy/GroqWithOpenAiChatModelIT.java) テストでは、Groq を使用したチャット、ストリーミング、ツール呼び出し、および構造化出力（structured output）の例が示されています。