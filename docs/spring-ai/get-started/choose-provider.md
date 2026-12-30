# 选择模型提供商

Spring AI 代码是面向可移植接口编写的，因此提供商的选择更多是一种部署层面的选择，而非设计决策。
本页面将帮助你选择一个作为入门。

## 托管还是本地 {#_hosted_or_local}

- **托管提供商**，例如 [OpenAI](../integrations/models/openai/index.md)、[Anthropic](../integrations/models/anthropic/index.md)、[Google GenAI](../integrations/models/google-genai/index.md)、[Mistral AI](../integrations/models/mistral-ai/index.md) 以及 [Amazon Bedrock](../integrations/models/bedrock/index.md)，只需要帐户和凭据，无需安装其他任何内容。
- **本地模型**运行在你自己的计算机上。
  [Ollama](../integrations/models/ollama/index.md) 通过本地 HTTP API 提供模型服务，而 [Transformers (ONNX)](../integrations/models/transformers.md) 则在 JVM 内部计算嵌入。
  由社区维护的 [Quixotic AI Jinfer](../integrations/models/jinfer/index.md) 在 JVM 内部运行聊天、嵌入、音频和决策模型。
  它们都不需要 API 密钥。

## 各提供商支持的功能 {#_what_each_provider_supports}

不同的提供商所提供的模型类型以及其聊天模型支持的功能各有不同。

- [模型提供商](../integrations/models/index.md) 列出了提供聊天、嵌入、图像、音频、审核和决策模型的提供商。
- [聊天模型对比](../integrations/models/comparison.md) 在多模态、工具调用、流式传输、结构化输出等方面对聊天模型进行了对比。

## 兼容 OpenAI 的服务器 {#_openai_compatible_servers}

许多服务和本地服务器都公开了与 OpenAI 兼容的 API。
你可以使用 OpenAI 模块，通过更改基础 URL 和模型名称来访问它们。
请参阅[兼容 OpenAI 的端点](../integrations/models/openai-compatible/index.md)。

## 后续切换 {#_switching_later}

要更改提供商，只需替换 starter 依赖项以及 `spring.ai.<provider>.*` 属性。
使用 `ChatClient`、`ChatModel` 或 `EmbeddingModel` 的代码无需更改，除非代码中使用了特定于提供商的选项。

应用程序还可以同时使用多个模型。
请参阅[使用多个聊天模型](../chatclient/multiple-models.md)。