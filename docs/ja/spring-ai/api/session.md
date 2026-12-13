# セッションメモリ

セッションメモリは、会話を一連のイベントの追加専用（append-only）ログとして保持し、そのログのビューからモデルが認識するプロンプトを構築します。
[Chat Memory](./chat-memory.md) が会話IDごとにメッセージのフラットなリストを保存するのに対し、セッションはエージェントが長い会話で必要とする機能を追加します。

- **構造化されたイベント**
  すべてのメッセージは、ID、タイムスタンプ、所属するセッション、およびメタデータを持つ `SessionEvent` です。他のイベントタイプも何が起きたかを同じログに記録します。
- **ターンを意識したコンパクション**
  トリガーが履歴が大きくなりすぎたタイミングを判断し、ストラテジーが何がビューから外れるかを常にターン境界（turn boundary）で決定します。これにより、モデルが結果のないツール呼び出しや、質問のない回答を目にすることはありません。
  コンパクションがログ自体を変更することはなく、それ以降のビューを定義する境界を追加するだけです。
- **リポジトリ SPI**
  `SessionRepository` には、テスト用のインメモリ実装と本番環境用の JDBC 実装が用意されています。独自のストアを実装しても、同一のコントラクトテスト（契約テスト）にパスできます。

セッションは状態（ステート）であり、その上で実行されるものは状態ではありません。
セッションアドバイザーを備えた `ChatClient` はそのようなランタイム（ハーネス）の1つです。ビューを読み取り、モデルを呼び出し、発生したことを追記し、それ自身の状態は保持しません。そのため、あるインスタンスでターンを実行し、次のターンを別のインスタンスで実行することができます。
例えば独自のループなど、別のハーネスも同じ `SessionService` を通じて同じセッション上で実行されます。
今後の機能拡張はこの分離を前提に構築されます。セッションはそのステータス、実行中のターン、判断待ちのターンを保持し、あらゆるハーネスが同じ方法でそれを読み取り、設定します。

## モジュール {#session-modules}

| モジュール | アーティファクト | 内容 |
| --- | --- | --- |
| Session | `spring-ai-session` | コア機能: `Session`、`SessionEvent`、`SessionService`、`InMemorySessionRepository` を含む `SessionRepository`、`EventFilter`、およびコンパクション（`ChatModelSummarizer` を含む）。`ChatClient` への依存関係はありません。 |
| Session Advisor | `spring-ai-session-advisor` | `ChatClient` との統合: `SessionMemoryAdvisor`、`SessionTurnAdvisor`、および `SessionAdvisors`。 |
| JDBC Session | `spring-ai-session-jdbc` | PostgreSQL、MySQL、MariaDB、Microsoft SQL Server、および H2 向けの `JdbcSessionRepository`（スキーマスクリプト付き）。 |
| Auto-configuration | `spring-ai-autoconfigure-model-session`, `spring-ai-autoconfigure-model-session-jdbc` | `SessionService` および `JdbcSessionRepository` の Bean とそのプロパティ。 |
| Starter | `spring-ai-starter-model-session-jdbc` | 上記のすべてと Spring Boot の JDBC スターター。 |

## クイックスタート {#_quick_start}

スターターを追加します。

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-session-jdbc</artifactId>
</dependency>
```

クラスパス上に `DataSource` が存在する場合、Spring Boot は `JdbcSessionRepository` と `SessionService` の Bean を作成し、データベースのメタデータから SQL ダイアレクトを検出し、組み込みデータベースのスキーマを初期化します。
開発環境で PostgreSQL または MySQL を使用する場合は、`spring.ai.session.repository.jdbc.initialize-schema=always` でスキーマを初期化してください。

アドバイザーを `ChatClient` に組み込み、呼び出しごとにセッションIDを渡します。

```java
@Bean
ChatClient chatClient(ChatModel chatModel, SessionService sessionService) {
    return ChatClient.builder(chatModel)
        .defaultAdvisors(SessionAdvisors.builder(sessionService)
            .compaction(new TurnCountTrigger(20), WindowCompactionStrategy.builder().lastTurns(10).build())
            .build())
        .build();
}

String answer = chatClient.prompt()
    .user("Hello!")
    .advisors(SessionAdvisors.session("session-abc"))
    .call()
    .content();
```

まだ存在しないセッションは、初回使用時に作成されます。
すべての呼び出しでセッションIDが必須です。共有のデフォルトセッションを使用すると、異なるユーザーの履歴が意図せず統合されてしまうため、フォールバックはありません。

Spring Boot を使用しない場合やテスト環境では、インメモリリポジトリをベースにサービスを構築します。

```java
SessionService sessionService = DefaultSessionService.builder()
    .sessionRepository(InMemorySessionRepository.builder().build())
    .build();
```

::: info
`InMemorySessionRepository` はテストおよびデモ用です。再起動時にセッションは失われ、インスタンス間で共有されることはありません。
:::

## 次のステップ {#_where_to_go_next}

- [コンセプト](./session/concepts.md): セッション、イベント、ターン、アクティブビュー、および `SessionService` API。
- [イベントフィルタリング](./session/event-filter.md): 読み取りが何を返すか、そしてウィンドウがなぜターンをそのままの形で保持するのか。
- [コンパクション](./session/compaction.md): トリガー、ウィンドウストラテジー、要約、およびパスの記録方法。
- [リコール（Recall）](./session/recall.md): ログに対するキーワード検索と、それをモデルに提供する `conversation_search` ツール。
- [システムメッセージ](./session/system-messages.md): システムプロンプトが設定（configuration）である理由と、それを保存するためのオプトイン。
- [ChatClient との統合](./session/chat-client.md): アドバイザー、そのコンテキストキー、および保存される内容。
- [JDBC リポジトリ](./session/jdbc.md): テーブル、ダイアレクト、自動設定プロパティ、および独自リポジトリの作成方法。
- [拡張ポイント](./session/extending.md): 独自のイベントタイプ、ログから派生する状態、セッションアドバイザーをラップするアドバイザー、およびデコレートされたサービス。