# モデルにツールを提供する

モデルは、自身のトレーニングデータとプロンプトからしか回答できません。
ツールを使用すると、それ以上のことが可能になります。モデルはアプリケーションに Java メソッドの実行を要求し、その結果を利用して処理を続行します。
このチュートリアルでは、[クイックスタート](../get-started/quickstart.md)のアプリケーションに2つのツールを追加します。

## ツールの定義 {#_define_the_tools}

ツールとは、`@Tool` でアノテーションが付けられたメソッドのことです。
`description` はモデルにそのツールの用途を伝えるため、慎重に記述してください。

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

1つ目のツールは、モデルが持っていない情報をモデルに提供します。
2つ目のツールは、アクションを実行します。

## ChatClient へのツールの受け渡し {#_pass_the_tools_to_chatclient}

リクエストの `tools` メソッドにクラスのインスタンスを渡します。

```java
@RestController
class AssistantController {

    private final ChatClient chatClient;

    AssistantController(ChatClient.Builder chatClientBuilder) {
        this.chatClient = chatClientBuilder.build();
    }

    @GetMapping("/assistant")
    String assistant(@RequestParam String message) {
        return this.chatClient.prompt()
            .user(message)
            .tools(new DateTimeTools())
            .call()
            .content();
    }
}
```

すべてのリクエストでツールを利用できるようにするには、代わりに `ChatClient.Builder` の `defaultTools` を使用して一度だけ登録します。

## 実行とテスト {#_run_and_test}

両方のツールを必要とする質問をします。

```shell
curl 'http://localhost:8080/assistant?message=Can+you+set+an+alarm+10+minutes+from+now'
```

モデルは `getCurrentDateTime()` の呼び出しを決定し、次に計算した時間を使って `setAlarm(…)` を呼び出します。
アプリケーションログに `Alarm set for …` が表示され、レスポンスによってアラームが設定されたことが確認できます。

## 何が起きたのか {#_what_happened}

`ChatClient` は、ユーザーのメッセージとともにツールの定義をモデルに送信しました。
モデルはツールの呼び出しリクエストで応答しました。
Spring AI はそのメソッドを実行して結果を送り返し、モデルが最終的な回答を生成するまでこれを繰り返しました。
この一連の往復処理が[ツール呼び出しループ（tool calling loop）](../tools/loop.md)であり、Spring AI がこれを自動的に実行します。

## 次のステップ {#_next_steps}

- [ツールの定義](../tools/defining.md): パラメーター、説明、およびプログラムによるツールの定義方法について説明しています。
- [ツール呼び出しの確認](../tools/confirmation.md): ツールが実行される前に人間に承認を求める方法について説明しています。
- [MCP ツールの使用](../tools/mcp.md): MCP サーバーのツールをモデルで利用できるようにします。
- [ツール検索](../tools/tool-search.md): アプリケーションに多数のツールが存在する場合に役立ちます。