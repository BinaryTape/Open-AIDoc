# 召回 (Recall)

压缩操作通过将较旧的消息移出活动视图来保持 prompt 的小体积。
这些消息仍会保留在日志中。
召回则是重新找到它们的方式：针对会话消息进行关键字搜索，既可供你的代码使用，也可通过工具供模型调用。

## 搜索会话 {#_searching_a_session}

`SessionService.searchEvents(id, query)` 返回 `EventQuery` 查找到的消息事件，按时间从旧到新排序，一次返回一页。

```java
// 包含 "invoice" 的消息的第一页，忽略大小写
List<SessionEvent> found = sessionService.searchEvents(id, EventQuery.keyword("invoice"));

// 包含这两个词、来自上周的消息，每页 20 条的第二页
EventQuery query = EventQuery.builder()
    .keywords("invoice", "refund")
    .matchMode(EventQuery.MatchMode.ALL)
    .since(Instant.now().minus(7, ChronoUnit.DAYS))
    .page(1)
    .pageSize(20)
    .build();
```

| 选项 | 含义 |
| --- | --- |
| `keywords` | 一个或多个关键字，最多 20 个，每个最多 200 个字符。当消息文本包含该关键字（忽略大小写）时即视为匹配。它被视为纯文本：`%`、`_` 和 `[` 不是通配符。 |
| `matchMode` | `ANY` 为默认值，匹配包含任意一个关键字的消息；`ALL` 匹配包含所有关键字的消息。 |
| `messageTypes` | 要搜索的消息类型；默认搜索所有类型。 |
| `since` | 仅返回该时间点或之后（精确到微秒）的事件。 |
| `page`, `pageSize` | 从零开始的匹配结果页码及每页大小，默认大小为 10，最大为 100。搜索仅在前 1000 个匹配项内分页；超出范围的页码请求将被拒绝。 |

这些约束限制了单次搜索的开销：存储实现会从第一个匹配项一直读取到所请求的页面。

搜索所涵盖的范围与用于支持 prompt 的 [`EventFilter`](./event-filter.md) 读取有所不同：

- **整个日志。**
  搜索能找到被压缩覆盖的事件。
  它不会查看活动视图。
- **仅限消息，按其文本搜索。**
  不会搜索其他类型的事件。
  工具结果的数据携带在消息文本之外，因此无法被检索到。
- **绝不包含合成事件。**
  摘要只是重复日志中仍保留的内容。
- **单个会话。**
  搜索绝不会读取其他会话。
  若要搜索某个用户的所有会话，可以使用 `findByMetadata(SessionAttributes.PRINCIPAL_NAME, name)` 列出它们并逐一搜索。
- **ASCII 之外的字母取决于存储实现。**
  ASCII 文本在所有环境下的匹配方式一致。
  对于其他文本，由数据库根据其排序规则（collation）决定：例如 MySQL 和 MariaDB 默认忽略重音符号，因此在这些数据库上 `cafe` 可以匹配到 `café`，而在 PostgreSQL 上则不行。
  数据库会对关键字和文本统一进行大小写折叠，因此消息始终可以匹配自身包含的词。

`JdbcSessionRepository` 在 SQL 中执行搜索。
未实现该功能的仓库会读取会话日志并在内存中进行匹配，这也正是 `EventQuery.apply(events)` 所做的事情。

## `conversation_search` 工具 {#session-recall-tool}

`SessionRecallTools` 以工具的形式为模型提供相同的搜索功能。
当模型需要某些已不在其上下文中的内容时，就会调用该工具。

```java
ChatClient client = ChatClient.builder(chatModel)
    .defaultAdvisors(SessionAdvisors.builder(sessionService).build())
    .defaultTools(SessionRecallTools.builder(sessionService).build())
    .build();

String reply = client.prompt()
    .user(text)
    .advisors(SessionAdvisors.session(sessionId))
    .toolContext(Map.of(SessionRecallTools.SESSION_ID_CONTEXT_KEY, sessionId)) // (1)
    .call()
    .content();
```

1. 该工具从工具上下文中读取要搜索的会话。
   非 `String` 类型的值（例如 `UUID`）会按其文本内容处理。
   Advisor 参数不会传递给工具，因此会话 ID 需要传递两次：一次给 Advisor，一次给工具上下文。
   两者使用相同的键。
   [为工具提供会话 ID](#session-recall-session-id) 展示了如何仅传递一次。

该工具从模型接收以下实参：

| 实参 | 含义 |
| --- | --- |
| `query` | 一个或多个以逗号分隔的关键字。关键字为字面文本：`invoice, refund` 会查找这两个词，而 `invoice refund` 则会查找完全相同的短语。 |
| `match` | `any`（默认值）或 `all`。传入其他值将返回错误文本。 |
| `page` | 匹配结果的页码，从 0 开始。 |

它以 JSON 格式返回一页匹配结果，按时间从旧到新排序：

```json
{
  "results": [
    { "timestamp": "2026-11-11T09:30:00Z", "type": "user", "text": "Where is my invoice?" }
  ],
  "nextPage": 1
}
```

当当前页已满且后续可能还有更多匹配项时，就会返回 `nextPage`，搜索仍然可以继续读取该页。
如果没有匹配项，工具会回复 "No results found."；如果在后续页面没有更多结果，则回复 "No more results."。
超出上述边界的查询将返回模型可以据此采取行动的错误文本。

两个 Builder 选项限定了单次调用放入 prompt 的内容：

- `pageSize(n)`：每页的匹配项数，默认值为 10。
- `maxTextLength(n)`：单个结果的最大文本长度，默认值为 1000 个字符。
  超出长度的消息会被截取为围绕其包含的第一个关键字的摘要，并在截断处显示 `…`。
  如果没有此限制，搜索可能会把压缩移出的内容重新放回 prompt 中。

搜索涵盖整个日志，包括当前轮次，因此提出问题的消息本身也可能出现在其自身的匹配结果中。

模型绝不会指定会话。
该工具仅搜索工具上下文中的会话，不搜索其他内容，并且仅执行读取操作。

## 为工具提供会话 ID {#session-recall-session-id}

该工具需要在调用的工具上下文中获取会话 ID。
有两种方法可以将其放入其中。

### 在每次调用时传递 {#_pass_it_on_every_call}

这是默认方式，如上所示：在 `advisors(SessionAdvisors.session(sessionId))` 旁添加 `toolContext(Map.of(SessionRecallTools.SESSION_ID_CONTEXT_KEY, sessionId))`。
凡是你的代码未放入工具上下文的内容，都不会进入工具上下文。

遗漏该参数的调用会出现以下两种错误之一，且仅在模型决定执行搜索时发生：

- 如果工具上下文未包含该会话 ID，工具将不会执行任何搜索，并告知模型搜索不可用。
- 如果完全没有提供工具上下文，调用将因 `IllegalArgumentException` 失败：Spring AI 在这种情况下不会调用接收 `ToolContext` 的工具。

### 让轮次 Advisor 自动添加 {#_let_the_turn_advisor_add_it}

配置 `sessionIdInToolContext(true)` 后，`SessionTurnAdvisor` 会将会话 ID 放入其增强的每次调用的工具上下文中。
这样会话 ID 就只需传递一次：

```java
ChatClient client = ChatClient.builder(chatModel)
    .defaultAdvisors(SessionAdvisors.builder(sessionService)
        .sessionIdInToolContext(true)
        .build())
    .defaultTools(SessionRecallTools.builder(sessionService).build())
    .build();

String reply = client.prompt()
    .user(text)
    .advisors(SessionAdvisors.session(sessionId))
    .call()
    .content();
```

你的代码在工具上下文中显式设置的会话 ID 依然有效，并且工具上下文中的其他条目也会被保留。
该选项位于轮次 Advisor 上，因此需要使用 `SessionAdvisors` 或你自定义的 `SessionTurnAdvisor`；仅单独使用内存 Advisor 不会添加该 ID。

该选项默认处于关闭状态，因为工具上下文并不是会话工具专有的。
它会传递给本次调用的每一个工具。
启用该选项会产生以下影响：

- **每个接收 `ToolContext` 的工具都能看到该会话 ID**，而不仅仅是 `conversation_search`。
- **MCP 服务器会接收到该 ID。**
  Spring AI 会将工具上下文中的条目作为工具调用的元数据发送给 MCP 服务器。
  启用该选项后，模型调用的每个 MCP 工具都会将该会话 ID 携带传递给其服务器。
  若要避免传递该 ID，可以声明一个排除该键的 `ToolContextToMcpMetaConverter` bean：

  ```java
  @Bean
  ToolContextToMcpMetaConverter toolContextToMcpMetaConverter() {
      ToolContextToMcpMetaConverter defaults = ToolContextToMcpMetaConverter.defaultConverter();
      return toolContext -> {
          Map<String, Object> meta = new HashMap<>(defaults.convert(toolContext));
          meta.remove(SessionRecallTools.SESSION_ID_CONTEXT_KEY);
          return meta;
      };
  }
  ```

- **接收 `ToolContext` 的工具不再会因为缺失工具上下文而被拒绝调用。**
  若不启用该选项，当 Spring AI 在没有工具上下文的情况下调用此类工具时会导致调用失败。
  启用后，工具上下文绝不会为空，因此工具能够运行，只是其上下文中包含会话 ID，而不包含该工具可能预期的其他条目。

只要你的代码将会话 ID 放进工具上下文中，前两种影响同样适用于第一种方式。
不同之处在于，在第一种方式中，这是你的代码在每次调用时主动做出的选择。