---
title: "リトライ"
---

# リトライ {#_title}

モデルプロバイダーへの呼び出しは、レート制限や一時的な停止など、時間が経てば自然に解消する原因によって失敗することがあります。
Spring AI は、このような呼び出しを指数バックオフ（exponential backoff）を用いてリトライします。
呼び出しがどのようにリトライされるかはモデル統合によって異なります。一部の統合では Spring AI のリトライサポートが使用され、他の統合ではベースとなっているプロバイダー SDK のリトライサポートが使用されます。

## 使用している統合 {#_which_integrations_use_it}

Spring AI のリトライサポートは、Spring Framework の `RetryTemplate`（`org.springframework.core.retry.RetryTemplate`）と、HTTP エラーレスポンスを例外に変換する `ResponseErrorHandler` で構成されています。
以下の統合でこれらが使用されており、`spring.ai.retry` プロパティが適用されます。

- [DeepSeek](../integrations/models/deepseek.md) チャット
- [ElevenLabs](../integrations/models/elevenlabs.md) テキスト読み上げ（Text-to-Speech）
- [Google GenAI](../integrations/models/google-genai/index.md) チャット、埋め込み（Embedding）、画像、音声、文字起こし（Transcription）モデル
- [Mistral AI](../integrations/models/mistral-ai/index.md) チャット、埋め込み、モデレーションモデル
- [Ollama](../integrations/models/ollama/index.md) チャット
- [Google Vertex AI](../integrations/models/vertex-ai/text-embeddings.md) テキスト埋め込み

Google GenAI および Google Vertex AI 統合は Google SDK を介してプロバイダーを呼び出すため、`RetryTemplate` のみを使用し、`ResponseErrorHandler` は使用しません。
`RetryTemplate` は[例外](#_exceptions)にリストされている例外のみをリトライし、これらの統合は Google SDK のエラーをそれらの例外に変換しないため、`RetryTemplate` は失敗した Google SDK の呼び出しをリトライしません。
以下の HTTP ステータスコードプロパティは、Spring の `RestClient` または `WebClient` 経由でプロバイダーを呼び出す統合（DeepSeek、ElevenLabs、Mistral AI、Ollama）にのみ適用されます。

その他の統合では `spring.ai.retry` プロパティは使用されません。

- [OpenAI](../integrations/models/openai/index.md) は、OpenAI Java SDK のリトライサポートを使用します。
  リトライ回数は `spring.ai.openai.max-retries`（デフォルトは `3`）で設定するか、モデル単位（例: `spring.ai.openai.chat.max-retries`）で設定します。
- [Anthropic](../integrations/models/anthropic/index.md) は、Anthropic Java SDK のリトライサポートを使用します。
  リトライ回数は `spring.ai.anthropic.max-retries` で設定します。
  設定されていない場合は、SDK のデフォルト値である `2` が適用されます。
- [Amazon Bedrock](../integrations/models/bedrock/index.md) は、AWS SDK のリトライ戦略を使用します。
- [System One](../integrations/models/systemone.md) は、`spring.ai.systemone.retry` 配下に独自のリトライ設定を持っています。

## 例外 {#_exceptions}

`ResponseErrorHandler` は、失敗した HTTP 呼び出しを次の 2 つの例外のいずれかとして報告します。

- `TransientAiException`: リトライする価値のある一時的なエラーの場合。
- `NonTransientAiException`: 無効なリクエストなど、リトライしても解決しないエラーの場合。

`RetryTemplate` は、`TransientAiException` または `ResourceAccessException` で失敗した呼び出しをリトライします。
Spring は、接続拒否や読み取りタイムアウトなどの I/O エラーに対して `ResourceAccessException` をスローします。
`NonTransientAiException` を含むその他の例外が発生した場合、呼び出しは直ちに終了します。

## 構成プロパティ {#_configuration_properties}

`spring-ai-autoconfigure-retry` モジュールは、`spring.ai.retry` プレフィックスを持つプロパティから `RetryTemplate` および `ResponseErrorHandler` を構成します。
これを使用するモデル統合の各ドキュメントページにも、同じプロパティが記載されています。

| プロパティ | 説明 | デフォルト値 |
| --- | --- | --- |
| `spring.ai.retry.max-attempts` | 初回呼び出し後の最大リトライ回数。デフォルトの場合、呼び出しは最大 11 回行われます。 | 10 |
| `spring.ai.retry.backoff.initial-interval` | 指数バックオフポリシーの初期待機時間。 | 2 sec. |
| `spring.ai.retry.backoff.multiplier` | バックオフ間隔の乗数。 | 5 |
| `spring.ai.retry.backoff.max-interval` | 最大バックオフ待機時間。 | 3 min. |
| `spring.ai.retry.on-client-errors` | `false` の場合、`4xx` クライアントエラーコードに対して `NonTransientAiException` をスローし、リトライしません。`true` の場合、`TransientAiException` をスローしてリトライします。 | false |
| `spring.ai.retry.exclude-on-http-codes` | リトライをトリガーすべきではない HTTP ステータスコードのリスト。 | 空 |
| `spring.ai.retry.on-http-codes` | リトライをトリガーすべき HTTP ステータスコードのリスト。このリストに含まれるコードは、`4xx` コードであってもリトライされます。 | 空 |

## 例 {#_example}

リトライを早めに諦め、試行間の待機時間を短くするには、次のように設定します。

```properties
spring.ai.retry.max-attempts=3
spring.ai.retry.backoff.initial-interval=1s
spring.ai.retry.backoff.multiplier=2
spring.ai.retry.backoff.max-interval=10s
```

## Bean の置き換え {#_replacing_the_beans}

アプリケーション側で独自の Bean を定義すると、自動構成された `RetryTemplate` および `ResponseErrorHandler` の Bean は適用されなくなります。
他の例外をリトライしたい場合や、一部のステータスコードを異なる方法で処理したい場合などは、いずれかの型の Bean を定義してデフォルトを置き換えます。

```java
@Bean
RetryTemplate retryTemplate() {
    RetryPolicy retryPolicy = RetryPolicy.builder()
        .maxRetries(3)
        .includes(TransientAiException.class)
        .includes(ResourceAccessException.class)
        .delay(Duration.ofSeconds(1))
        .multiplier(2)
        .maxDelay(Duration.ofSeconds(10))
        .build();
    return new RetryTemplate(retryPolicy);
}
```

独自に定義した Bean には、`spring.ai.retry` プロパティは適用されません。
Spring Boot を使わずにモデルを構築する場合は、ビルダーに `RetryTemplate` を渡します（例: `OllamaChatModel.builder().retryTemplate(…)`）。
指定しない場合、モデルはプロパティと同じデフォルト値を持つ `RetryUtils.DEFAULT_RETRY_TEMPLATE` を使用します。