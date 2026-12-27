# Session API

Session APIは、会話内で発生した出来事を追記専用（append-only）のイベントログとして保持します。
その主な用途はセッションメモリです。モデルに渡されるプロンプトは、そのログのビューから構築されます。
ログに記録されるのは会話のメッセージだけに限りません。[Extension Points](./extending.md)で説明されているように、アプリケーションやライブラリは独自イベント（例えばエージェントハーネスの状態など）を記録することもできます。
[Chat Memory](../chat-memory.md)が会話IDごとにメッセージのフラットなリストを保存するのに対し、セッションは長時間の会話においてエージェントが必要とする機能を追加します。

- **構造化イベント**
  すべてのメッセージは、ID、タイムスタンプ、所属セッション、メタデータを持つ`SessionEvent`であり、他のイベントタイプも同じログに何が起きたかを記録します。
- **ターンを意識したコンパクション（Turn-aware compaction）**
  トリガーによって履歴が肥大化しすぎたタイミングを判断し、ストラテジーによってビューから何を除外するかを決定します。これは常にターンの境界で行われるため、モデルが結果のないツール呼び出しや、質問のない回答を参照することはありません。
  コンパクションがログ自体を変更することはなく、それ以降のビューを定義する境界を追記します。
- **リポジトリ SPI**
  `SessionRepository`にはテスト用のインメモリ実装と本番環境用のJDBC実装が用意されています。独自のリポジトリ実装も同じコントラクトテスト（契約テスト）にパスします。

セッションは状態（ステート）であり、その上で実行されるものは状態を持ちません。
セッションアドバイザーを備えた`ChatClient`はそのようなランタイム（ハーネス）の1つです。ビューを読み取り、モデルを呼び出し、発生した内容を追記し、クライアント自身には何も保持しません。そのため、あるターンを任意のインスタンスで実行し、次のターンを別のインスタンスで実行することができます。
独自のループなど、別のハーネスも同じ`SessionService`を介して同じセッション上で実行できます。

## モジュール {#session-modules}

| モジュール | アーティファクト | 内容 |
| --- | --- | --- |
| Session | `spring-ai-session` | コア機能: `Session`、`SessionEvent`、`SessionService`、`InMemorySessionRepository`を含む`SessionRepository`、`EventFilter`およびコンパクション（`ChatModelSummarizer`を含む）。`ChatClient`への依存はありません。 |
| Session Advisor | `spring-ai-session-advisor` | `ChatClient`統合: `SessionMemoryAdvisor`、`SessionTurnAdvisor`、`SessionAdvisors`。 |
| JDBC Session | `spring-ai-session-jdbc` | PostgreSQL、MySQL、MariaDB、Microsoft SQL Server、H2、HSQLDB向けの`JdbcSessionRepository`とスキーマスクリプト。 |
| Auto-configuration | `spring-ai-autoconfigure-model-session`, `spring-ai-autoconfigure-model-session-jdbc` | `SessionService`および`JdbcSessionRepository` Beanとそのプロパティ。 |
| Starter | `spring-ai-starter-model-session-jdbc` | 上記のすべてとSpring BootのJDBCスターター。 |

## クイックスタート {#_quick_start}

スターターを追加します。

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-session-jdbc</artifactId>
</dependency>
```

アプリケーションに単一の`DataSource` Bean、または`@Primary`が付与されたBeanが存在する場合、Spring Bootは`JdbcSessionRepository`および`SessionService` Beanを作成し、データベースのメタデータからSQLダイアレクトを検出して、組み込みデータベースのスキーマを初期化します。
同様に、`SessionService` Beanにも単一の（またはプライマリの）`SessionRepository` Beanが必要です。
JDBCスターターがない場合、ご自身で`SessionRepository` Beanを宣言しない限り`SessionService` Beanは作成されません。
開発環境でPostgreSQLやMySQLを使用する場合は、`spring.ai.session.repository.jdbc.initialize-schema=always`を指定してスキーマを初期化してください。

アドバイザーを`ChatClient`に組み込み、呼び出しごとにセッションIDを渡します。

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
呼び出しごとにセッションIDが必須となります。共有のデフォルトセッションを使用すると、異なるユーザーの履歴が知らず知らずのうちに統合されてしまう恐れがあるため、フォールバックはありません。

Spring Bootを使用しない場合やテスト環境では、インメモリリポジトリをベースにサービスを構築します。

```java
SessionService sessionService = DefaultSessionService.builder()
    .sessionRepository(InMemorySessionRepository.builder().build())
    .build();
```

::: info
`InMemorySessionRepository`はテストおよびデモ用です。再起動時にセッションは失われ、インスタンス間で共有されません。
:::

## 次のステップ {#_where_to_go_next}

- [Concepts](./concepts.md): セッション、イベント、ターン、アクティブビュー、および`SessionService` API。
- [Event Filtering](./event-filter.md): 読み取りが何を返すか、およびウィンドウがターンを完全に保つ理由。
- [Compaction](./compaction.md): トリガー、ウィンドウストラテジー、要約、およびパスの記録方法。
- [Recall](./recall.md): ログに対するキーワード検索、およびそれをモデルに提供する`conversation_search`ツール。
- [System Messages](./system-messages.md): システムプロンプトが設定である理由と、それを保存するためのオプトイン。
- [ChatClient Integration](./chat-client.md): アドバイザー、そのコンテキストキー、およびアドバイザーが保存するもの。
- [JDBC Repository](../../integrations/stores/session-jdbc.md): テーブル、ダイアレクト、自動設定プロパティ、および独自リポジトリの作成方法。
- [Extension Points](./extending.md): 独自のイベントタイプ、ログから導出される状態、セッションアドバイザーをラップするアドバイザー、およびデコレートされたサービス。