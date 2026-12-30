---
title: "定义工具"
---

# 定义工具 {#_title}

## 定义工具 {#defining-tools}

Spring AI 提供了三种定义工具的方式，从最高层级的抽象到最显式的实现：

| 方式 | 适用场景 | 章节 |
| --- | --- | --- |
| 声明式 `@Tool` | 你拥有该方法且希望样板代码最少 | [声明式](#declarative-tool) |
| `MethodToolCallback` | 你需要对基于方法的工具进行编程式控制 | [编程式：方法](#method-tool-callback) |
| `FunctionToolCallback` | 你希望公开 `Function` / `Supplier` / `Consumer` lambda表达式或方法引用 | [编程式：函数](#function-tool-callback) |

这三种方式都会生成在同一循环中流转的 `ToolCallback` 实例。
你可以自由混用这些方式。

### 声明式：`@Tool` {#declarative-tool}

可以使用 `@Tool` 为任何方法添加注解——无论是 public、包私有 (package-private)、private，还是 static 方法或实例方法：

```java
class WeatherTools {

    @Tool(description = "Get the current weather for a given city")
    public String getWeather(String city) {
        return weatherService.fetch(city);
    }
}
```

`@Tool` 注解支持：

- `name` — 工具名称。
  默认为方法名。
  在提供给模型的工具集中必须唯一。
- `description` — 工具的功能以及何时使用它。
  强烈推荐填写；如果不填写，描述将使用方法名，而方法名通常无法告知模型何时调用该工具。
- `returnDirect` — 将结果直接返回给调用方，而不是将其反馈给模型。
  请参阅[直接返回](./reference.md#return-direct)。
- `requiresConfirmation` — 在工具调用运行前暂停工具调用循环，以便人工允许或拒绝该调用。
  请参阅[工具调用确认](./confirmation.md)。
- `resultConverter` — 要使用的 `ToolCallResultConverter`。
  请参阅[结果转换](./reference.md#result-conversion)。

::: info
对于 AOT 编译（GraalVM 原生镜像），包含 `@Tool` 方法的类必须是 Spring Bean（例如 `@Component`）。
否则，请为其添加 `@RegisterReflection(memberCategories = MemberCategory.INVOKE_DECLARED_METHODS)` 注解。
:::

添加 `@ToolParam` 可以描述各个形参：

```java
class WeatherTools {

    @Tool(description = "Get the weather for a city at a specific time")
    public String getWeather(
            @ToolParam(description = "City name") String city,
            @ToolParam(description = "Time in ISO-8601 format", required = false) String at) {
        return weatherService.fetch(city, at);
    }
}
```

默认情况下，所有形参均为必填项。
使用 `@ToolParam(required = false)` 或 `@Nullable` 可将形参设为可选。
有关完整的模式自定义选项，请参阅 [JSON Schema](./reference.md#json-schema)。

### 编程式：`MethodToolCallback` {#method-tool-callback}

对于动态工具注册——当你无法控制源码类，或者希望在运行时构建工具定义时——请使用 `MethodToolCallback`：

```java
Method method = ReflectionUtils.findMethod(WeatherTools.class, "getWeather", String.class);

MethodToolCallback callback = MethodToolCallback.builder()
    .toolDefinition(ToolDefinitions.builder(method)
        .description("Get the current weather for a given city")
        .build())
    .toolMethod(method)
    .toolObject(new WeatherTools())
    .build();
```

对于实例方法，`toolObject` 是必需的；对于 static 方法则是可选的。
有关完整的 Builder API，请参阅[工具规范参考](./reference.md#tool-specification-reference)。

### 编程式：`FunctionToolCallback` {#function-tool-callback}

对于基于 `Function`、`Supplier`、`Consumer` 或 `BiFunction` 的工具（包括 lambda表达式和方法引用），请使用 `FunctionToolCallback`：

```java
FunctionToolCallback callback = FunctionToolCallback.builder("currentWeather", weatherService::getWeather)
    .description("Get the weather in location")
    .inputType(WeatherRequest.class)
    .build();
```

该工厂方法接收一个名称和函数引用。
Builder 用于设置描述和输入类型（用于生成 JSON Schema）。

### `ToolCallback` Bean {#tool-callback-beans}

只需将工具定义一次为 `ToolCallback` Bean，并在需要的地方进行注入，随后通过 `.tools(…)` 传递即可。
Spring AI 还会将 `ToolCallback` Bean 注册到 `ToolCallbackResolver` 中，当启用[解析回退](./reference.md#tool-resolution)时，它会按名称解析工具：

```java
@Configuration(proxyBeanMethods = false)
class WeatherToolsConfig {

    @Bean
    ToolCallback currentWeather(WeatherService weatherService) {
        return FunctionToolCallback.builder("currentWeather", weatherService::getWeather)
            .description("Get the weather in location")
            .inputType(WeatherRequest.class)
            .build();
    }
}
```

注入并将该 Bean 传递给 `ChatClient`：

```java
@Autowired ToolCallback currentWeather;

ChatClient.create(chatModel)
    .prompt("What's the weather in Copenhagen?")
    .tools(currentWeather)
    .call()
    .content();
```

::: info
Spring AI 2.0 移除了 `SpringBeanToolCallbackResolver` 模式（该模式曾支持通过 `toolNames(&#8230;&#8203;)` 按名称解析单纯的 `Function` Bean）。
现在工具必须显式注册为 `ToolCallback` Bean。
请参阅[将工具调用从 1.x 升级到 2.0](../upgrading/spring-ai-2-0.md#tool-calling-1x-to-2x)。
:::

## 将工具传递给 ChatClient {#passing-tools}

`ChatClient` 提供了两种提供工具的方法：

```java
// 单次调用 — 工具仅对该次请求可用
chatClient.prompt(...)
    .tools(new WeatherTools(), currentWeather)
    .call();

// 作为默认工具 — 工具对由此客户端构建的每个请求均可用
ChatClient client = ChatClient.builder(chatModel)
    .defaultTools(new WeatherTools(), currentWeather)
    .build();
```

这两种方法都是***异构***的：它们支持接收带有 `@Tool` 注解的 POJO 实例、`ToolCallback` 实例、`ToolCallbackProvider` 实例，以及上述任意类型的数组或集合。
你可以在单次调用中混用不同的方式。

单次调用的 `.tools(…)` 会***追加***到客户端的默认工具中——并不会替换它们。
发送给模型的最终工具列表是 `.defaultTools(…)` 与在调用站点添加的任意 `.tools(…)` 的并集。

::: warning
默认工具在通过同一个 `ChatClient.Builder` 构建的每个请求之间共享。
它们对于应该始终可用的工具非常有用，但如果使用不当也可能会带来危险——具有风险等级和破坏性的工具通常应当按单次调用添加，而不是作为默认工具。
:::

::: info
在底层 `ChatModel` 上通过 `ToolCallingChatOptions.toolCallbacks(&#8230;&#8203;)` 注册的工具***会被***请求级别的工具列表覆盖。
有关优先级规则，请参阅 [ChatModel 工具调用](./chatmodel.md)。
:::