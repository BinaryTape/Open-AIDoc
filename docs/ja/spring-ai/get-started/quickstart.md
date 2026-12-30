---
title: "クイックスタート"
---

# クイックスタート {#_title}

このガイドでは、チャットモデルに質問を送信して回答を返す小さなWebアプリケーションを構築します。
OpenAIを使用し、最後に同じコードをローカルモデルに対して実行する方法を紹介します。

## プロジェクトの生成 {#_generate_the_project}

[start.spring.io](https://start.spring.io/) にアクセスし、**Spring Web** と **OpenAI** の依存関係を追加したプロジェクトを作成します。

既存のプロジェクトに Spring AI を追加する場合は、[Dependency Management](./project-setup.md#dependency-management) の説明に従って Spring AI BOM をインポートし、OpenAI スターターを追加します。

::: code-group

```xml [Maven]
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-openai</artifactId>
</dependency>
```

```groovy [Gradle]
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-model-openai'
}
```

:::

## APIキーの追加 {#_add_your_api_key}

OpenAI アカウントで API キーを作成し、環境変数として設定します。

```shell
export OPENAI_API_KEY=<your key>
```

次に、`src/main/resources/application.properties` でそれを参照します。

```properties
spring.ai.openai.api-key=${OPENAI_API_KEY}
```

## ChatClient 呼び出しの記述 {#_write_a_chatclient_call}

スターターによって、インジェクション可能な `ChatClient.Builder` が自動設定されます。
`ChatClient` をビルドして使用するコントローラーを追加します。

```java
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
class ChatController {

    private final ChatClient chatClient;

    ChatController(ChatClient.Builder chatClientBuilder) {
        this.chatClient = chatClientBuilder.build();
    }

    @GetMapping("/ai")
    String ask(@RequestParam(defaultValue = "Tell me a joke") String message) {
        return this.chatClient.prompt()
            .user(message)
            .call()
            .content();
    }
}
```

`user` メソッドはユーザーメッセージを設定し、`call` はモデルにリクエストを送信し、`content` はレスポンスを `String` として返します。

## 実行とテスト {#_run_and_test}

アプリケーションを起動します。

```shell
./mvnw spring-boot:run
```

次に、エンドポイントを呼び出します。

```shell
curl 'http://localhost:8080/ai?message=Why+is+the+sky+blue'
```

## ローカルモデルでの実行 {#_run_against_a_local_model}

コントローラーは OpenAI に依存していません。
マシン上の [Ollama](https://ollama.com) で提供されるモデルを使用するには、スターターを `spring-ai-starter-model-ollama` に置き換え、API キーのプロパティをモデル名に置き換えます。

```properties
spring.ai.ollama.chat.model=<a model you have pulled>
```

Java コードはそのままで動作します。
詳細については [Ollama Chat](../integrations/models/ollama/chat.md) を参照してください。

## 次のステップ {#_next_steps}

- [ChatClient](../chatclient/index.md): システムプロンプト、ストリーミング、およびレスポンスの Java 型へのマッピングについて説明しています。
- [Tool Calling](../tools/index.md): モデルから Java メソッドを呼び出せるようにします。
- [Retrieval Augmented Generation](../rag/index.md): 独自のドキュメントに基づいて質問に回答します。
- [Memory](../memory/index.md): 複数のリクエストにわたって会話を継続させます。
- [Choosing a Model Provider](./choose-provider.md): OpenAI の代替となる選択肢を一覧で紹介しています。