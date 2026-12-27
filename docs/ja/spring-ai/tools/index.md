# ツール呼び出し (Tool Calling)

*ツール呼び出し（Tool calling）* — AIモデルがアプリケーション定義の関数を呼び出し、その結果に基づいて動作する機能 — は、エージェント型AIシステム（agentic AI systems）の不可欠な構成要素です。
テキストを生成することしかできないモデルはチャットボットですが、情報を探索し、アクションを実行し、目標が達成されるまでループを繰り返すことができるモデルはエージェントです。

![The agent loop](/spring-ai/tools/spring-ai-agent-loop.png)

ツールは大きく分けて2つの目的で使用されます。

- ***情報検索（Information retrieval）*** — データベース、Webサービス、ファイルシステム、検索エンジンからのデータを用いてモデルの知識を補強します。
  例：現在の天気の取得、顧客レコードの照会、最新ニュースの検索。
- ***アクションの実行（Taking action）*** — システム内で操作を実行します。
  例：メールの送信、フライトの予約、レコードの更新、ワークフローのトリガー。

「ツール呼び出し」をモデルの機能として表現することが一般的ですが、ツール呼び出しのロジックを保持しているのはアプリケーションです。
モデルはツール呼び出しをリクエストし、入力引数を提供できますが、ツールの実行と結果の返却はアプリケーションが担当します。
モデルがツールの背後にあるAPIへ直接アクセスすることは決してありません — これは極めて重要なセキュリティ上の考慮事項です。

## アーキテクチャの概要 {#_architecture_overview}

Spring AI 2.0 では、ツール呼び出しループが `ChatClient` のAdvisorチェーンの第一級（ファーストクラス）で構成可能なコンポーネントになりました。
フローの概要は以下のとおりです。

1. ツールを定義し（[ツールの定義](./defining.md#defining-tools)）、`ChatClient` に渡します。
2. `ChatClient` は、ループを駆動する `ToolCallingAdvisor`（[ツール呼び出しループ](./loop.md#the-tool-calling-loop)）を自動登録します。
3. モデルは呼び出すツールを決定し、`ToolCallingManager` がそれらを実行します。このループは、モデルがツール呼び出しを含まないレスポンスを生成するまで継続します。
4. チェーン内の他のAdvisor（メモリ、オブザーバビリティ、リトライ、カスタムロジックなど）は、単一の調整ダイヤルである***Advisorの順序付け（advisor ordering）***（[メモリとツールループ](./loop.md#memory-and-the-tool-loop)）によってループと組み合わされます。

::: info
このアーキテクチャは、Spring AI 1.x の `ChatModel` ごとのツール実行ループを置き換えるものです。
低レベルなユースケース向けに `ChatModel` を直接呼び出すことも引き続きサポートされています — [ChatModelのツール呼び出し](./chatmodel.md)を参照してください。
:::

::: tip
どのモデルがツール呼び出しをサポートしているかについては、[Chat Modelの比較](../integrations/models/comparison.md)を確認してください。
:::

## クイックスタート {#quick-start}

メソッドに `@Tool` アノテーションを付与してツールを定義します。

```java
import org.springframework.ai.tool.annotation.Tool;
import org.springframework.context.i18n.LocaleContextHolder;

class DateTimeTools {

    @Tool(description = "Get the current date and time in the user's timezone")
    String getCurrentDateTime() {
        return LocalDateTime.now().atZone(LocaleContextHolder.getTimeZone().toZoneId()).toString();
    }

    @Tool(description = "Set a user alarm for the given time, provided in ISO-8601 format")
    void setAlarm(String time) {
        LocalDateTime alarmTime = LocalDateTime.parse(time, DateTimeFormatter.ISO_DATE_TIME);
        System.out.println("Alarm set for " + alarmTime);
    }
}
```

`.tools()` を介してツールを `ChatClient` に渡し、それらを必要とする質問を投げかけます。

```java
ChatModel chatModel = ...

String response = ChatClient.create(chatModel)
        .prompt("Can you set an alarm 10 minutes from now?")
        .tools(new DateTimeTools())
        .call()
        .content();
```

モデルは `getCurrentDateTime()` の呼び出しを決定し、次に計算された時間を使用して `setAlarm(…)` を呼び出します。
Spring AI は完全な往復処理（ラウンドトリップ）を自動的に処理します。

## 数百のツールへのスケーリング {#scaling-to-hundreds-of-tools}

デフォルトの `ToolCallingAdvisor` は、すべての登録されたツール定義をリクエストごとにモデルへ送信します。
少数のツールライブラリであればこれで問題ありません。
しかし、30個以上のツールが存在する場合、またはセッションが数百のツール定義を集約するマルチサーバーMCP環境では、コンテキストの肥大化、精度の低下、不要なトークンコストが発生します。

`ToolSearchToolCallingAdvisor` は、**プログレッシブツール開示（progressive tool disclosure）**パターンを実装したドロップインの代替手段です。セッションごとにツールセット全体を一度インデックス化し、モデルが自然言語クエリによって関連ツールを取得するために使用する組み込みの `toolSearchTool` のみを注入します。
発見されたツールのみが後続のリクエストに含まれます。

単一のプロパティで有効化できます。

```properties
spring.ai.chat.client.tool-search-advisor.enabled=true
```

完全な設定、インデックス作成戦略、セッションIDのセマンティクス、およびチューニングオプションについては、[Tool Search Tool](./tool-search.md)を参照してください。

## ChatModelのツール呼び出し {#chatmodel-tool-calling}

`ChatClient` や `ToolCallingAdvisor` を使わずに `ChatModel` を直接駆動したいユーザーのために、Spring AI は低レベルのツール呼び出しパスをサポートしています。
これは、リクエスト/レスポンスサイクルを完全に制御する必要があり、Advisorチェーンの合成機能が不要な場合に最適な選択肢です。

API、デフォルトツールとランタイムツール間の優先順位ルール、および実例については、[ChatModelのツール呼び出し](./chatmodel.md)を参照してください。

::: info
Spring AI 1.x の `ChatModel` ごとの内部ツール実行ループは削除されました。
ツールを指定して `ChatModel` を呼び出すと、ツール定義がモデルに送信され、モデルのレスポンスが返されます — そのレスポンス内のツール呼び出しは自動的には実行***されません***。
ご自身でループを駆動するか、`ChatClient`（`ToolCallingAdvisor` が自動登録されます）を使用してください。
:::

## すぐに使えるツール {#_ready_made_tools}

::: tip コミュニティ: Spring AI Agent Utils
[Spring AI Agent Utils](../agents/agent-utils.md) は、エージェント向けにすぐに使えるツールを提供しています：ファイルシステム、grep、glob、シェル、WebフェッチおよびWeb検索ツール、タスクリスト、エージェントスキル（Agent Skills）。
:::

## このセクションの内容 {#_in_this_section}

- [ツールの定義](./defining.md)
- [ツール呼び出しループ](./loop.md)
- [ToolCallingAdvisor](./tool-calling-advisor.md)
- [ツール呼び出しの確認](./confirmation.md)
- [ツール検索](./tool-search.md)
- [ツール引数の拡張](./argument-augmentation.md)
- [MCPツールの使用](./mcp.md)
- [ChatModelでのツール呼び出し](./chatmodel.md)
- [ツール仕様リファレンス](./reference.md)