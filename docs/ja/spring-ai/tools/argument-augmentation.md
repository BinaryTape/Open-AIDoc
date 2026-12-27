---
title: "ツール引数の拡張"
---

# ツール引数の拡張 {#_title}

Spring AI は、ツールの入力スキーマに追加の引数を動的に拡張（Augmentation）するためのユーティリティを提供します。
これにより、基盤となるツールの実装を変更することなく、推論、信頼度、メタデータなどの追加情報をモデルから取得できます。
モデルには拡張されたスキーマが認識され、追加されたフィールドが入力されます。作成したコードはコンシューマー（Consumer）経由でそれらを受け取り、オリジナルのツールは変更されることなく想定された引数のみを受け取ります。

一般的なユースケース:

- ***内部思考 / 推論 (Inner thinking / reasoning)*** — ツールを実行する前にモデルの段階的な推論を取得する。
- ***メモリ強化 (Memory enhancement)*** — 長期記憶に保存するためのインサイトを抽出する。
- ***分析と追跡 (Analytics &amp; tracking)*** — メタデータ、ユーザーの意図、または利用パターンを収集する。
- ***マルチエージェント協調 (Multi-agent coordination)*** — エージェントの識別子や協調シグナルを渡す。

![Tool Argument Augmentation](/spring-ai/tools/spring-ai-tool-arg-augmenter.png)

## クイックスタート {#augmentation-quick-start}

拡張する引数を Java レコードとして定義します:

```java
public record AgentThinking(
    @ToolParam(description = "Your reasoning for calling this tool", required = true)
    String innerThought,

    @ToolParam(description = "Confidence level (low, medium, high)", required = false)
    String confidence
) {}
```

`AugmentedToolCallbackProvider` でツールをラップします:

```java
AugmentedToolCallbackProvider<AgentThinking> provider = AugmentedToolCallbackProvider
    .<AgentThinking>builder()
    .toolObject(new WeatherTools())     // オリジナルのツールをラップ
    .argumentType(AgentThinking.class)  // 拡張スキーマの型
    .argumentConsumer(event -> {        // 拡張された引数を受け取る（必須）
        AgentThinking thinking = event.arguments();
        log.info("Tool: {} | Reasoning: {}", event.toolDefinition().name(), thinking.innerThought());
    })
    .removeExtraArgumentsAfterProcessing(true)
    .build();

ChatClient chatClient = ChatClient.builder(chatModel)
    .defaultTools(provider)
    .build();
```

LLM には追加フィールドが含まれた拡張スキーマが見えます。
コンシューマーは `AgentThinking` レコードを受け取り、オリジナルのツールは想定された引数のみを受け取ります。

## コアコンポーネント {#augmentation-components}

- `AugmentedToolCallbackProvider<T>` — ツールオブジェクトまたはプロバイダーをラップし、すべてのツールを指定されたレコード型で拡張します。
- `AugmentedToolCallback<T>` — 個別の `ToolCallback` インスタンスをラップします。
- `AugmentedArgumentEvent<T>` — コンシューマー向けに `toolDefinition()`、`rawInput()`、および `arguments()` を保持します。
- `ToolInputSchemaAugmenter` — スキーマ操作のための低レベルユーティリティです。

`AugmentedToolCallbackProvider` の `removeExtraArgumentsAfterProcessing` オプション（デフォルトは `true`）は、拡張された引数をオリジナルのツールに渡すかどうかを制御します。`AugmentedToolCallback` のコンストラクターではこの指定が必須です。
ツールが余分なフィールドを無視でき、入力内にそれらを保持しておきたい場合は、`false` に設定してください。