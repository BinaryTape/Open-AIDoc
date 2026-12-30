# Perplexity Chat

[Perplexity](https://perplexity.ai/) は、自社の言語モデルとリアルタイムの Web 検索を組み合わせ、OpenAI 互換の API を通じて提供しています。
Spring AI は [OpenAI チャットモデル](../openai/chat.md) を通じて Perplexity を使用します。OpenAI モジュールの接続先を Perplexity のエンドポイントに向け、Perplexity モデルを選択します。

## 設定 {#_configuration}

OpenAI スターターを追加します。

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-openai</artifactId>
</dependency>
```

[Getting Started with Perplexity](https://docs.perplexity.ai/guides/getting-started) の説明に従って API キーを作成し、ベース URL、キー、および [Perplexity models](https://docs.perplexity.ai/guides/model-cards) からモデルを設定します。

```properties
spring.ai.openai.base-url=https://api.perplexity.ai
spring.ai.openai.api-key=${PERPLEXITY_API_KEY}
spring.ai.openai.chat.model=sonar
```

他のサービスとは異なり、Perplexity の API にはバージョンパスがないため、ベース URL はホスト名で終わります。

その他のすべてのプロパティおよびオプションは OpenAI チャットモデルのものと同じです。[OpenAI Chat](../openai/chat.md) を参照してください。

## OpenAI との違い {#_differences_from_openai}

- Perplexity はツール呼び出し（tool calling）をサポートしていません。
- Perplexity は画像やその他のメディアを受け付けません。
- 回答は、Perplexity がリクエストごとに実行する Web 検索に基づいています。

## 例 {#_example}

[PerplexityWithOpenAiChatModelIT](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-openai/src/test/java/org/springframework/ai/openai/chat/proxy/PerplexityWithOpenAiChatModelIT.java) テストでは、Perplexity を使用したチャットおよびストリーミングを示しています。