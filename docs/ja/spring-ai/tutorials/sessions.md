# セッションを使用した会話型アプリケーション

モデルは以前のリクエストを記憶しません。
このチュートリアルでは、各ユーザーが会話を継続できるように、[クイックスタート](../get-started/quickstart.md)のアプリケーションに[セッションメモリ](../memory/session/index.md)を追加します。

## 依存関係の追加 {#_add_the_dependencies}

セッションスターターとデータベースを追加します。
このチュートリアルでは、組み込みデータベースである H2 を使用します。

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-session-jdbc</artifactId>
</dependency>
<dependency>
    <groupId>com.h2database</groupId>
    <artifactId>h2</artifactId>
    <scope>runtime</scope>
</dependency>
```

`DataSource` が利用可能な場合、Spring Boot は `JdbcSessionRepository` と `SessionService` の Bean を作成し、組み込みデータベースのスキーマを初期化します。

## ChatClient へのセッションの組み込み {#_wire_sessions_into_chatclient}

セッションアドバイザーを `ChatClient` に追加します。

```java
@Bean
ChatClient chatClient(ChatModel chatModel, SessionService sessionService) {
    return ChatClient.builder(chatModel)
        .defaultAdvisors(SessionAdvisors.builder(sessionService)
            .compaction(new TurnCountTrigger(20), WindowCompactionStrategy.builder().lastTurns(10).build())
            .build())
        .build();
}
```

アドバイザーは会話のすべてのメッセージをセッションに保存し、次のリクエストでそこからプロンプトを構築します。
コンパクション（圧縮）設定により、会話が長くなってもモデルのコンテキストウィンドウを超えないように制限します。モデルに送信される会話部分が20ターンに達すると、直近の10ターンに縮小されます。
古いメッセージは保存されたセッション内にそのまま残ります。

## すべての呼び出しでセッションIDを渡す {#_pass_a_session_id_with_every_call}

セッションIDは1つの会話を識別します。
リクエストからセッションIDを取得し、アドバイザーに渡します。

```java
@RestController
class ConversationController {

    private final ChatClient chatClient;

    ConversationController(ChatClient chatClient) {
        this.chatClient = chatClient;
    }

    @GetMapping("/chat/{sessionId}")
    String chat(@PathVariable String sessionId, @RequestParam String message) {
        return this.chatClient.prompt()
            .user(message)
            .advisors(SessionAdvisors.session(sessionId))
            .call()
            .content();
    }
}
```

まだ存在しないセッションは、初回使用時に作成されます。
セッションIDはすべての呼び出しで必須です。
セッションを共有すると異なるユーザーの履歴が混ざってしまうため、デフォルトのセッションは存在しません。

## 実行とテスト {#_run_and_test}

モデルに何かを伝えてから、同じセッションIDを使用して2回目のリクエストでそれについて質問します。

```shell
curl 'http://localhost:8080/chat/alice?message=My+name+is+Alice'
curl 'http://localhost:8080/chat/alice?message=What+is+my+name'
```

2回目の回答に名前が含まれています。
`/chat/bob` などの異なるセッションIDを使用したリクエストは、別の会話を開始します。

## 次のステップ {#_next_steps}

- [セッションの概念](../memory/session/concepts.md): セッション、イベント、ターン、ビューについて説明します。
- [コンパクション](../memory/session/compaction.md): 長い会話に対するトリガーと戦略について説明します。
- [JDBC セッションリポジトリ](../integrations/stores/session-jdbc.md): サポートされているデータベースとスキーマオプションの一覧を示します。
- [ChatClient の統合](../memory/session/chat-client.md): アドバイザーについて詳しく解説します。