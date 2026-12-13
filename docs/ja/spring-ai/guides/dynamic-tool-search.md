# Tool Search Toolによる動的ツールディスカバリー

AIエージェントがSlack、GitHub、Jira、MCPサーバーなどのより多くのサービスと接続するにつれて、ツールライブラリは急速に増大します。典型的なマルチサーバー環境では、会話が始まる前から50個以上のツールが大量のトークンを消費することが容易に起こり得ます。さらに悪いことに、モデルが似た名前の30個以上のツールに直面すると、ツールの選択精度が低下します。

[Anthropicによって提唱された](https://www.anthropic.com/engineering/advanced-tool-use) ***Tool Search Tool*** パターンは、この課題を解決します。すべてのツール定義を最初からロードする代わりに、モデルはオンデマンドでツールをディスカバリー（探索）します。モデルは最初は検索ツールのみを受け取り、機能が必要になったときにクエリを実行し、関連するツールの定義をコンテキストへと展開します。

Spring AIの実装は、数百ものツールへの完全なアクセスを維持しながら、OpenAI、Anthropic、Geminiモデル全体で***34〜64%のトークン削減***を達成します。

## はじめに {#_introduction}

Tool Search Toolは、Spring AIの[Recursive Advisors](../api/advisors-recursive.md)を拡張し、Spring AIがサポートする***任意のLLMプロバイダー***で動作する動的ツールディスカバリーを実装しています。

***主なメリット:***

- ***トークンの節約*** - ディスカバリーされたツール定義のみがLLMに送信されます
- ***精度の向上*** - モデルは関連性の高い小規模なセットからツールをより確実に選択できます
- ***スケーラビリティ*** - コンテキストを肥大化させることなく数百のツールを管理できます
- ***ポータビリティ*** - OpenAI、Anthropic、Gemini、Ollamaなどで動作します

## ブログ記事 {#_blog_post}

📖 ***完全なチュートリアル:*** [Smart Tool Selection: Achieving 34-64% Token Savings with Spring AI’s Dynamic Tool Discovery](https://spring.io/blog/2025/12/11/spring-ai-tool-search-tools-tzolov)

ブログ記事では、完全な実装の詳細、パフォーマンスベンチマーク、および高度なユースケースを取り上げています。

## クイックスタート {#_quick_start}

### 依存関係 {#_dependencies}

最もシンプルなセットアップにはSpring Bootスターターを使用します（Luceneと自動構成が含まれています）:

::: code-group

```xml [Maven]
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-tool-search-advisor</artifactId>
</dependency>
```

```gradle [Gradle]
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-tool-search-advisor'
}
```

:::

スターターを使用すると、`application.properties` でアドバイザーを有効にするだけでよく、Javaの設定は不要です:

```properties
spring.ai.chat.client.tool-search-advisor.enabled=true
```

設定プロパティの全リストおよびToolIndexの選択オプションについては、[Tool Search Toolの自動構成](../api/tools.md#tool-search-tool)を参照してください。

あるいは、手動で `@Bean` 設定を行うためにライブラリのみを追加します:

::: code-group

```xml [Maven]
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-tool-search-advisor</artifactId>
</dependency>
```

```gradle [Gradle]
dependencies {
    implementation 'org.springframework.ai:spring-ai-tool-search-advisor'
}
```

:::

### 基本的な使用方法 {#_basic_usage}

```java
@SpringBootApplication
public class Application {

    @Bean
    CommandLineRunner demo(ChatClient.Builder builder, ToolIndex toolIndex) {
        return args -> {
            var advisor = ToolSearchToolCallingAdvisor.builder()
                .toolIndex(toolIndex)
                .build();

            ChatClient chatClient = builder
                .defaultTools(new MyTools())  // 数百のツールが登録されているが、最初はLLMに送信されない
                .defaultAdvisors(advisor)     // Tool Search Toolをアクティブ化
                .build();

            var answer = chatClient.prompt("""
                Help me plan what to wear today in Amsterdam.
                Please suggest clothing shops that are open right now.
                """).call().content();

            System.out.println(answer);
        };
    }

    static class MyTools {
        @Tool(description = "Get the weather for a given location at a given time")
        public String weather(String location,
            @ToolParam(description = "YYYY-MM-DDTHH:mm") String atTime) {
            // 実装
        }

        @Tool(description = "Get clothing shop names for a given location at a given time")
        public List<String> clothing(String location,
                @ToolParam(description = "YYYY-MM-DDTHH:mm") String openAtTime) {
            // 実装
        }

        @Tool(description = "Current date and time for a given location")
        public String currentTime(String location) {
            // 実装
        }

        // ... 必要に応じてさらに数百のツール
    }
}
```

## 仕組み {#_how_it_works}

`ToolSearchToolCallingAdvisor` は、Spring AIの `ToolCallingAdvisor` を拡張して動的ツールディスカバリーを実装します:

![Tool Search Tool Flow](https://raw.githubusercontent.com/spring-io/spring-io-static/refs/heads/main/blog/tzolov/20251208/spring-ai-tool-search-tool-calling-flow.png)

1. ***インデックス作成***: 会話の開始時に、登録されているすべてのツールが `ToolIndex` にインデックスされます（ただしLLMには送信されません）
2. ***初期リクエスト***: ***Tool Search Tool*** の定義のみがLLMに送信されます
3. ***ディスカバリー呼び出し***: LLMが機能を必要とするとき、クエリを指定して検索ツールを呼び出します
4. ***検索と展開***: `ToolIndex` が一致するツールを検索し、それらの定義が次のリクエストに追加されます
5. ***ツール呼び出し***: LLMは検索ツールとディスカバリーされたツール定義の両方を認識できるようになります
6. ***ツール実行***: ディスカバリーされたツールが実行され、結果が返されます
7. ***レスポンス***: LLMが最終的な回答を生成します

## 検索戦略 {#_search_strategies}

`ToolIndex` インターフェースは、複数の検索実装をサポートしています:

| 戦略 | 実装 | 最適な用途 |
| --- | --- | --- |
| ***セマンティック*** | `VectorToolIndex` | 自然言語クエリ、あいまい一致 |
| ***キーワード*** | `LuceneToolIndex` | 完全一致検索、既知のツール名 |
| ***正規表現*** | `RegexToolIndex` | ツール名パターン（`get_*_data`） |

利用可能なすべての実装と設定オプションについては、[Tool Search Tool](../api/tools.md#tool-search-tool)を参照してください。

## パフォーマンス {#_performance}

28個のツールを使用した予備ベンチマークでは、大幅なトークン削減が示されています:

| モデル | Tool Searchあり | なし | 削減率 |
| --- | --- | --- | --- |
| Gemini | 2,165トークン | 5,375トークン | ***60%*** |
| OpenAI | 4,706トークン | 7,175トークン | ***34%*** |
| Anthropic | 6,273トークン | 17,342トークン | ***64%*** |

## 適用すべきケース {#_when_to_use}

| Tool Search Toolアプローチ | 従来のアプローチ |
| --- | --- |
| システム内に20個以上のツールがある | 小規模なツールライブラリ（20個未満のツール） |
| ツール定義が5Kトークン以上を消費している | すべてのツールがすべてのセッションで頻繁に使用される |
| 複数のサーバーを持つMCP対応システムを構築している | ツール定義が非常にコンパクトである |
| ツールの選択精度に問題が発生している |  |

## 関連ドキュメント {#_related_documentation}

- [Tool Calling](../api/tools.md)
- [Recursive Advisors](../api/advisors-recursive.md)
- [ChatClient](../api/chatclient.md)

## 参考資料 {#_references}

- [Anthropic Advanced Tool Use](https://www.anthropic.com/engineering/advanced-tool-use) - 元のパターンの解説
- [Spring AI Recursive Advisors Blog](https://spring.io/blog/2025/11/04/spring-ai-recursive-advisors) - ツール検索実装の基盤