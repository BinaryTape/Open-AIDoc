# 召回 (Recall)

压缩（Compaction）通过将较旧的消息从活动视图中移出，以保持 prompt 精简。
它们仍保留在日志中。
召回（Recall）则是重新找到它们的方法：对会话的消息进行关键字搜索，供你的代码使用，并通过工具供模型使用。

## 搜索会话 {#_searching_a_session}

`SessionService.searchEvents(id, query)` 返回 `EventQuery` 找到的消息事件，按时间从旧到新排序，一次返回一页。

```java
// 包含 "invoice" 的消息的第一页，忽略大小写
List<SessionEvent> found = sessionService.searchEvents(id, EventQuery.keyword("invoice"));

// 同时包含这两个词、来自过去一周的消息，每页 20 条中的第二页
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
| `keywords` | 一个或多个关键字，最多 20 个，每个最多 200 个字符。当消息文本包含该关键字时即匹配（忽略大小写）。它被视为纯文本：`%`、`_` 和 `[` 不是通配符。 |
| `matchMode` | `ANY`（默认值），匹配包含其中任一关键字的消息；`ALL` 则匹配包含所有关键字的消息。 |
| `messageTypes` | 要搜索的消息类型；默认搜索所有类型。 |
| `since` | 仅匹配该时刻（精确到微秒）或之后的事件。 |
| `page`, `pageSize` | 匹配结果从零开始的页码及其大小，默认为 10，最大为 100。搜索仅在前 1000 条匹配项内进行分页；超出该范围的页面将被拒绝。 |

这些边界限制了单次搜索的开销：存储会读取从第一个匹配项直到所请求页面的所有匹配项。

搜索覆盖的范围与用于服务 prompt 的 [`EventFilter`](./event-filter.md) 读取有所不同：

- **整个日志。**
  搜索会查找压缩所覆盖的事件。
  它不查看活动视图。
- **仅限消息，按其文本。**
  不会搜索其他类型的事件。
  工具结果的数据位于消息文本之外，因此不会被检索到。
- **绝不包含合成事件。**
  摘要仅重复日志中仍保留的内容。
- **单个会话。**
  搜索绝不会读取其他会话。
  要搜索某个用户的会话，可以使用 `findByMetadata(SessionAttributes.PRINCIPAL_NAME, name)` 列出这些会话并逐个搜索。
- **ASCII 以外的字母取决于存储。**
  ASCII 文本在各处的匹配方式均相同。
  对于其他文本，数据库根据其排序规则（collation）决定：例如 MySQL 和 MariaDB 默认忽略重音符号，因此在这些数据库上 `cafe` 可以匹配到 `café`，而在 PostgreSQL 上则不行。
  数据库会对关键字和文本同时进行大小写折叠（case folding），因此消息始终能匹配其自身的词语。

`JdbcSessionRepository` 在 SQL 中执行搜索。
未实现该接口的仓库则会读取会话的日志并在内存中进行匹配，这也就是 `EventQuery.apply(events)` 所做的事情。

## `conversation_search` 工具 {#session-recall-tool}

`SessionRecallTools` 以工具的形式为模型提供相同的搜索功能。
当模型需要不在其上下文中的内容时，就会调用它。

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

1. 工具从工具上下文（tool context）中读取要搜索的会话。
   非 `String` 类型的值（例如 `UUID`）会取其文本表示。
   Advisor 形参不会传递给工具，因此会话 ID 需要传递两次：分别传给 Advisor 和工具上下文。
   两者使用相同的键。
   [为工具提供会话 ID](#session-recall-session-id) 说明了如何仅传递一次。

该工具从模型接收以下实参：

| 实参 | 含义 |
| --- | --- |
| `query` | 一个或多个关键字，以逗号分隔。关键字为纯文本：`invoice, refund` 查找这两个词，`invoice refund` 则查找该确切短语。 |
| `match` | `any`（默认值）或 `all`。传入其他值将返回错误文本。 |
| `page` | 匹配项的页码，从 0 开始。 |

它以 JSON 格式返回一页匹配项，按时间从旧到新排序：

```json
{
  "results": [
    { "timestamp": "2026-11-11T09:30:00Z", "type": "user", "text": "Where is my invoice?" }
  ],
  "nextPage": 1
}
```

当页面已满时会包含 `nextPage`，表示后续可能还有更多匹配项，且搜索仍然可以读取该页面。
没有匹配项时，工具会返回 "No results found."；在后续页面中则返回 "No more results."。
超出上述边界的查询将返回错误文本，模型可以据此采取行动。

构建器的两个选项限制了单次调用放入 prompt 的内容：

- `pageSize(n)`：每页的匹配项数量，默认值为 10。
- `maxTextLength(n)`：单个结果的最大文本长度，默认值为 1000 个字符。
  较长的消息会被截断为包含第一个关键字的摘录，截断处以 `…` 标记。
  如果没有此限制，搜索可能会将压缩移出的内容重新放回 prompt 中。

搜索覆盖整个日志，包括当前轮次（turn），因此提出问题的消息也可能出现在其自身的匹配结果中。

模型绝不会指定会话名称。
工具仅搜索工具上下文中的会话，且仅执行读取操作。

## 为工具提供会话 ID {#session-recall-session-id}

工具需要在调用的工具上下文中获取会话 ID。
有两种方式将其放入其中。

### 在每次调用时传递 {#_pass_it_on_every_call}

这是默认方式，如上所示：在 `advisors(SessionAdvisors.session(sessionId))` 旁传入 `toolContext(Map.of(SessionRecallTools.SESSION_ID_CONTEXT_KEY, sessionId))`。
你的代码未放入工具上下文的任何内容都不会到达工具上下文。

遗漏该参数的调用会在以下两种情况下出错，且仅在模型决定搜索时发生：

- 如果工具上下文中未包含会话 ID，工具将不搜索任何内容，并告知模型搜索不可用。
- 如果完全没有工具上下文，调用将因 `IllegalArgumentException` 而失败：Spring AI 此时不会调用接收 `ToolContext` 的工具。

### 让轮次 Advisor 添加它 {#_let_the_turn_advisor_add_it}

设置 `sessionIdInToolContext(true)` 后，`SessionTurnAdvisor` 会将其所增强（advise）的每次调用的会话 ID 放入工具上下文中。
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

你的代码在工具上下文中设置的会话 ID 依然有效，并且工具上下文中的其他条目也会保留。
该选项位于轮次 Advisor 上，因此需要使用 `SessionAdvisors` 或你自定义的 `SessionTurnAdvisor`；仅使用 memory advisor 不会添加该 ID。

该选项默认处于关闭状态，因为工具上下文并不是会话工具私有的。
它会传递给调用的每个工具。
启用该选项会产生以下后果：

- **每个接收 `ToolContext` 的工具都会看到会话 ID**，而不仅仅是 `conversation_search`。
- **MCP 服务器会接收到它。**
  Spring AI 将工具上下文中的条目作为工具调用的元数据发送给 MCP 服务器。
  启用该选项后，模型调用的每个 MCP 工具都会将该会话 ID 携带至其服务器。
  若要将其排除，请声明一个排除该键的 `ToolContextToMcpMetaConverter` Bean：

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

- **接收 `ToolContext` 的工具不再会因缺失工具上下文而被拒绝。**
  如果不启用该选项，当调用到达此类工具且没有工具上下文时，Spring AI 将导致调用失败。
  启用该选项后，工具上下文绝不会为空，因此工具得以运行，但其上下文中只包含会话 ID，而不包含工具可能预期的其他条目。

前两个后果同样适用于第一种方式（从你的代码将会话 ID 放入工具上下文那一刻起）。
区别在于，在第一种方式下，这是你的代码在每次调用时主动做出的选择。