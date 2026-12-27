# Chat Client API

`ChatClient` 提供了用于与 AI 模型通信的 fluent API。
它同时支持同步和流式（streaming）编程模型。

::: info
请参阅本文档底部的[实现说明](./index.md#_implementation_notes)，了解关于在 `ChatClient` 中结合使用命令式与响应式编程模型的相关内容
:::

该 fluent API 提供了用于构建 [Prompt](../prompts/index.md#_prompt) 各组成部分的方法，Prompt 将作为输入传递给 AI 模型。
`Prompt` 包含用于引导 AI 模型输出与行为的指导性文本。
从 API 的角度来看，Prompt 由消息集合组成。

AI 模型主要处理两种类型的消息：用户消息（来自用户的直接输入）和系统消息（由系统生成以引导对话）。

这些消息通常包含占位符，这些占位符会在运行时根据用户输入进行替换，以便针对用户输入定制 AI 模型的响应。

此外还可以指定 Prompt 选项，例如要使用的 AI 模型的名称，以及控制生成输出的随机性或创造性的 temperature 设置。

## 实现说明 {#_implementation_notes}

在 `ChatClient` 中结合使用命令式和响应式编程模型是该 API 的一个独特之处。
通常，应用程序要么是响应式的，要么是命令式的，而不会兼而有之。

- 基于 Spring 的 `RestClient` 和 `WebClient` 构建的 Provider（例如 Ollama 和 Mistral AI），使用 `RestClient` 进行调用，使用 `WebClient` 进行流式传输。
  自定义其 HTTP 客户端时，请同时配置这两者。
  通过这些 Provider 使用流式传输的命令式应用程序需要响应式技术栈（例如 `spring-boot-starter-webflux`）。
  它们的非流式调用会产生阻塞，在响应式应用程序中也是如此。
- 基于供应商 SDK 构建的 Provider（例如 OpenAI、Anthropic 和 Google GenAI），使用 SDK 自身的 HTTP 客户端进行调用和流式传输，既不需要 `RestClient` 也不需要 `WebClient`。
- 工具调用是命令式的：工具以阻塞方式运行，而在流式调用中，它们运行在 Reactor 的弹性有界调度器（bounded elastic scheduler）上。
- 内置 Advisor 对标准调用执行阻塞操作，对流式调用执行非阻塞操作。
  用于 Advisor 流式调用的 Reactor Scheduler 可以通过每个 Advisor 类上的 Builder 进行配置。

## 本节内容 {#_in_this_section}

- [创建与调用客户端](./basics.md)
- [响应与流式传输](./responses.md)
- [默认设置与变更](./defaults.md)
- [使用多个聊天模型](./multiple-models.md)
- [消息元数据](./metadata.md)
- [Advisor 与记忆](./advisors.md)
- [响应元数据与 Token 使用量](./response-metadata.md)

要在 `ChatClient` 上构建 Agent，请参阅 [Agents](../agents/index.md) 章节中的 [基于 ChatClient 构建 Agent](../agents/chat-client.md)。