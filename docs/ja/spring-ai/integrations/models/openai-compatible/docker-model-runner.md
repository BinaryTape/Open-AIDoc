# Docker Model Runner チャット

[Docker Model Runner](https://docs.docker.com/ai/model-runner/) は、[Docker Hub](https://hub.docker.com/u/ai) のモデルをローカルマシン上で実行し、OpenAI 互換の API 経由で提供します。
Spring AI は [OpenAI チャットモデル](../openai/chat.md) を介してこれを利用します。OpenAI モジュールの接続先を Model Runner に向け、モデルを選択します。

## 設定 {#_configuration}

ポート 12434 への TCP アクセスを有効にして、Docker Desktop で Model Runner を有効化します。

```shell
docker desktop enable model-runner --tcp 12434
```

OpenAI スターターを追加します。

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-openai</artifactId>
</dependency>
```

続いて、ベース URL とモデルを設定します。
Model Runner は API キーの検証を行いませんが、OpenAI モジュール側で必須となっているため、任意のアたいを設定してください。

```properties
spring.ai.openai.base-url=http://localhost:12434/engines/v1
spring.ai.openai.api-key=unused
spring.ai.openai.chat.model=ai/gemma3
```

OpenAI モジュールはベース URL をそのまま OpenAI SDK に渡すため、`/v1` パスを含める必要があります。

その他のすべてのプロパティおよびオプションは OpenAI チャットモデルと同一です。[OpenAI チャット](../openai/chat.md) を参照してください。

## Testcontainers の使用 {#_using_testcontainers}

テストでは、Testcontainers の `DockerModelRunnerContainer` を使用して Docker ホストの Model Runner にアクセスできます。
その `getOpenAIEndpoint()` は `/engines` までの URL を返すため、`/v1` を追加してください。

```java
@Container
static DockerModelRunnerContainer dmr = new DockerModelRunnerContainer("alpine/socat:1.7.4.3-r0");

@Bean
OpenAiChatModel chatModel() {
	return OpenAiChatModel.builder()
		.options(OpenAiChatOptions.builder()
			.baseUrl(dmr.getOpenAIEndpoint() + "/v1")
			.apiKey("unused")
			.model("ai/gemma3")
			.build())
		.build();
}
```

## OpenAI との違い {#_differences_from_openai}

ツール呼び出し（Tool calling）は、選択したモデルがそれをサポートしている場合に機能します。
それ以外の OpenAI 機能が動作するかどうかはモデルによって異なります。

## 例 {#_example}

[DockerModelRunnerWithOpenAiChatModelIT](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-openai/src/test/java/org/springframework/ai/openai/chat/proxy/DockerModelRunnerWithOpenAiChatModelIT.java) テストでは、Docker Model Runner を使用したチャット、ストリーミング、ツール呼び出しの実装例を示しています。