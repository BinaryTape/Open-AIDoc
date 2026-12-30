# 為模型提供工具

模型只能根據其訓練資料和提示詞（prompt）來回答。
工具能讓它做到更多：模型會請求你的應用程式執行一個 Java 方法，並利用其結果繼續處理。
本教學會在 [快速入門 (Quickstart)](../get-started/quickstart.md) 的應用程式中新增兩個工具。

## 定義工具 {#_define_the_tools}

工具是一個以 `@Tool` 註解的方法。
描述內容會告訴模型該工具的用途，因此請謹慎撰寫：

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

第一個工具為模型提供它原本欠缺的資訊。
第二個工具則會執行一項操作。

## 將工具傳遞給 ChatClient {#_pass_the_tools_to_chatclient}

將該類別的執行個體傳遞給請求的 `tools` 方法：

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

若要讓每個請求都能使用這些工具，改為在 `ChatClient.Builder` 上透過 `defaultTools` 註冊一次即可。

## 執行與測試 {#_run_and_test}

提出一個需要同時使用這兩個工具的問題：

```shell
curl 'http://localhost:8080/assistant?message=Can+you+set+an+alarm+10+minutes+from+now'
```

模型會決定呼叫 `getCurrentDateTime()`，接著使用它計算出的時間來呼叫 `setAlarm(…)`。
你會在應用程式記錄中看到 `Alarm set for …`，而且回應也會確認鬧鐘已設定。

## 背後發生了什麼事 {#_what_happened}

`ChatClient` 會將工具定義與你的訊息一同傳送給模型。
模型回覆了一個呼叫工具的請求。
Spring AI 執行該方法，將結果回傳，並重複這個過程，直到模型產生最終回答。
這種來回流程就是[工具呼叫迴圈 (tool calling loop)](../tools/loop.md)，Spring AI 會為你處理這些運作。

## 後續步驟 {#_next_steps}

- [定義工具](../tools/defining.md) 介紹了參數、描述以及以程式化方式定義工具的做法。
- [工具呼叫確認](../tools/confirmation.md) 會在工具呼叫執行前要求人員核准。
- [使用 MCP 工具](../tools/mcp.md) 讓模型可以使用來自 MCP 伺服器的工具。
- [工具搜尋](../tools/tool-search.md) 可在應用程式擁有大量工具時提供協助。