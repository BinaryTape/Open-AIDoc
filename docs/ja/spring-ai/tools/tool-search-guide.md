# ガイド: 動的なツール検出 (Dynamic Tool Discovery)

エージェントが Slack、GitHub、Jira、または複数の MCP サーバーなど、より多くのサービスに接続するにつれて、そのツールライブラリは肥大化します。
リクエストごとにすべてのツール定義がモデルに送信されるため、トークンが消費されるだけでなく、似たようなツールが多数ある場合にモデルの選択精度が低下します。

[Anthropic によって説明されている](https://www.anthropic.com/engineering/advanced-tool-use)ツール検索パターン（Tool Search Pattern）は、この問題を解決します。モデルは最初、検索ツールのみを受け取り、必要な機能を検索した上で、見つかったツールの定義のみを受け取ります。
Spring AI はこれを `ToolSearchToolCallingAdvisor` で実装しており、ツール呼び出し（Tool Calling）をサポートするすべてのチャットモデルで動作します。

このガイドでは、セットアップの手順を順を追って説明します。
すべてのオプションのリファレンスについては、[Tool Search](./tool-search.md) を参照してください。

## 仕組み {#_how_it_works}

`ToolSearchToolCallingAdvisor` は [`ToolCallingAdvisor`](./tool-calling-advisor.md) を拡張しているため、ツール呼び出しループも実行します。

![Tool search flow](/spring-ai/tools/spring-ai-tool-search-tool-calling-flow.png)

1. **インデックス作成（Indexing）:** リクエストのツールは、セッションごとに一度、`ToolIndex` にインデックスされます。
   ツールのセットが変更された場合にのみ、再インデックスされます。
2. **初回リクエスト（First request）:** モデルは検索ツールの定義のみを受け取ります。
3. **検索（Search）:** モデルは機能が必要になると、必要な内容の説明とともに検索ツールを呼び出します。
4. **展開（Expansion）:** `ToolIndex` が一致するツールを返し、アドバイザーがそれらのツールの定義を次のリクエストのツールに追加します。
5. **ツール呼び出し（Tool calls）:** モデルは見つかったツールを呼び出し、モデルが回答するまでループが継続します。

## Spring Boot でのセットアップ {#_setup_with_spring_boot}

スターターを追加します:

```xml
<dependency>
	<groupId>org.springframework.ai</groupId>
	<artifactId>spring-ai-starter-tool-search-advisor</artifactId>
</dependency>
```

アドバイザーを有効にします:

```properties
spring.ai.chat.client.tool-search-advisor.enabled=true
```

自動構成された `ChatClient.Builder` は、デフォルトのツール呼び出しアドバイザーの代わりに `ToolSearchToolCallingAdvisor` を使用するようになります（デフォルトでは正規表現インデックスを使用）。
通常通りツールを登録します:

```java
@Bean
ChatClient chatClient(ChatClient.Builder builder) {
	return builder
		.defaultTools(new MyTools()) // インデックスされますが、事前にはモデルに送信されません
		.build();
}
```

## Spring Boot を使用しないセットアップ {#_setup_without_spring_boot}

`spring-ai-tool-search-advisor` を追加し、`ToolIndex` を選択して、手動でアドバイザーを登録します:

```java
var advisor = ToolSearchToolCallingAdvisor.builder()
	.toolIndex(new LuceneToolIndex())
	.build();

ChatClient chatClient = ChatClient.builder(chatModel)
	.defaultTools(new MyTools())
	.defaultAdvisors(advisor) // デフォルトの ToolCallingAdvisor を置き換えます
	.build();
```

`LuceneToolIndex` はクラスパスに `lucene-core` が必要であり、`VectorToolIndex` は `spring-ai-vector-store` が必要です。このモジュールはこれらをオプションの依存関係として宣言しています。
`RegexToolIndex` は追加の依存関係を必要としません。

## モデルの呼び出し {#_calling_the_model}

アドバイザーはセッションごとにインデックスを保持するため、すべての呼び出しにセッション ID が必要です。
セッション ID は、メモリアドバイザーと同じパラメーターから読み取られます:

```java
String answer = chatClient.prompt()
	.user("""
		Help me plan what to wear today in Amsterdam.
		Please suggest clothing shops that are open right now.
		""")
	.advisors(a -> a.param(MemoryAdvisor.CONVERSATION_ID, "session-42"))
	.call()
	.content();
```

[セッションメモリ](../memory/session/chat-client.md) を使用する場合、`SessionAdvisors.session(sessionId)` が同じパラメーターを設定します。
セッション ID なしの呼び出しは `IllegalArgumentException` で失敗します。

この例で使用されるツール:

```java
class MyTools {

	@Tool(description = "Get the weather for a given location at a given time")
	String weather(String location, @ToolParam(description = "YYYY-MM-DDTHH:mm") String atTime) {
		return weatherService.forecast(location, atTime);
	}

	@Tool(description = "Get the names of clothing shops in a location that are open at a given time")
	List<String> clothingShops(String location, @ToolParam(description = "YYYY-MM-DDTHH:mm") String openAt) {
		return shopDirectory.openShops(location, openAt);
	}

	@Tool(description = "Get the current date and time in a location")
	String currentTime(String location) {
		return clock.now(location);
	}
}
```

## インデックスの選択 {#_choosing_an_index}

| インデックス | 実装 | ツールの検索方法 |
| --- | --- | --- |
| 正規表現（スターターのデフォルト） | `RegexToolIndex` | 検索クエリの単語を、ツールの名前と説明にマッチさせます。追加の依存関係は不要です。 |
| キーワード | `LuceneToolIndex` | ツールの名前と説明に対する全文検索。 |
| セマンティック（意味検索） | `VectorToolIndex` | `VectorStore` を使用した、クエリとツールの説明との類似度。 |
| 判定（Decision） | `DecisionToolIndex` | どのツールがクエリに適用されるかを判断する[判定モデル（decision model）](../models/decision.md)。 |

各インデックスの詳細については、[Tool Search](./tool-search.md) を参照してください。

## ツール検索をいつ使用すべきか {#_when_to_use_tool_search}

ツール検索は、数十個のツールや複数の MCP サーバーが存在する場合のように、リクエストの他の部分と比較してツールの定義が大きい場合や、多数の類似ツールの中からモデルが誤ったツールを選択してしまう場合に効果を発揮します。
すべてのセッションで使用されるコンパクトなツールが少数しかない場合、追加の検索ラウンドによって節約される分よりもコストがかかってしまいます。

[発表ブログ記事](https://spring.io/blog/2025/12/11/spring-ai-tool-search-tools-tzolov) の 28 個のツールを使用したベンチマークによると、ツール検索によってリクエストあたりのトークン数が OpenAI で 34%、Gemini で 60%、Anthropic で 64% 削減されたと報告されています。
得られる結果は、使用するツールやモデルによって異なります。

## 関連ドキュメント {#_related_documentation}

- [Tool Search](./tool-search.md)
- [Recursive Advisors](../advisors/recursive.md)
- [Spring AI Recursive Advisors](https://spring.io/blog/2025/11/04/spring-ai-recursive-advisors) (ブログ記事)