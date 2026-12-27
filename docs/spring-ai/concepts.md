# AI 概念

本页介绍了构建 Spring AI 所基于的核心理念。
每个小节都会先以通用的方式描述一个概念，然后指明 Spring AI 中实现该概念的具体部分。
即使没有机器学习背景，您也可以轻松理解本文内容。

## 模型 {#_models}

AI 模型是一种从海量数据中学习规律，并利用这些规律针对新的输入生成输出的程序。
Spring AI 所使用的模型都是预训练模型：提供商已经对其完成了训练，您只需通过 API 使用它们，无需自行训练任何模型。

不同模型在接收的输入和返回的输出上有所不同：

![Spring AI 的模型类型及其输入与输出](/spring-ai/spring-ai-model-types.svg)

聊天模型也称为大型语言模型 (LLM)，是通用性最强的模型，Spring AI 的大部分功能都围绕它们构建。
其他类型的模型则各自专注于单一任务，并且在处理该任务时往往速度更快、成本更低。

**在 Spring AI 中：** 每种模型类型都有一个可移植的 API，例如 `ChatModel` 或 `EmbeddingModel`，并针对众多提供商进行了实现。
请参阅[模型 API](./models/index.md) 和[模型提供商](./integrations/models/index.md)。

## 消息与角色 {#_messages_and_roles}

聊天模型接收的并非单个字符串。
它接收的是一个消息列表，并且每条消息都有一个角色：

- **系统 (System)** 消息用于告知模型应如何行事，例如使用何种语气或遵循哪些规则。
- **用户 (User)** 消息包含用户提出的问题或要求。
- **助手 (Assistant)** 消息包含模型先前的回答，以便其能够继续对话。
- **工具 (Tool)** 消息包含模型请求的工具调用结果。

消息所包含的内容可以不仅仅是文本。
对于[多模态](./multimodality.md)模型，用户消息可以包含图像、音频或文档。
助手消息可以包含推理过程（某些模型在回答前会生成该过程）以及调用工具的请求。
Spring AI 将这些内容作为有序的部分 (parts) 列表保存在每条消息中。

**在 Spring AI 中：** 对应 `SystemMessage`、`UserMessage`、`AssistantMessage` 与 `ToolResponseMessage`，以及它们的[消息组成部分](./models/chat.md#message-parts)。

## 提示词与提示词模板 {#_prompts_and_prompt_templates}

提示词 (Prompt) 是指在单次请求中发送给模型的所有内容：包括消息以及模型名称、温度 (temperature) 等选项。

提示词的措辞对回答有很大影响。
编写效果良好的提示词被称为提示工程 (Prompt Engineering)，且随着模型的改进，相关技术也在不断演变。
一个著名的例子是，在问题中添加“让我们一步一步思考 (Let’s think step by step)”能让模型在推理任务中表现得更好（[Kojima 等人，2022 年](https://arxiv.org/abs/2205.11916)）。

大多数提示词都由固定部分和随每次请求变化的部分组成。
提示词模板包含固定部分，并为其余部分留出占位符：

```text
Tell me a {adjective} joke about {topic}.
```

模板类似于 Spring MVC 中的视图：由一个包含值的 Map 填充占位符，生成的结果即为发送给模型的文本。

**在 Spring AI 中：** 对应 `PromptTemplate`，由 `TemplateRenderer` 进行渲染，默认基于 [StringTemplate](https://www.stringtemplate.org/)。
请参阅[提示词与模板](./prompts/index.md)以及[提示工程模式](./prompts/patterns.md)。

## Token 与上下文窗口 {#_tokens_and_the_context_window}

模型读取的不是完整的单词，而是 Token：即词的片段。
在英文中，一个 Token 平均约为四分之三个单词，因此 100 个单词大约是 130 个 Token。

![拆分为 Token 的句子](/spring-ai/spring-ai-tokens.svg)

Token 之所以重要，原因有两点：

- **成本。** 托管模型会根据输入和输出的 Token 数量进行计费。
- **上下文窗口。** 模型在单次请求中只能接收有限数量的 Token。
  该上限取决于具体的模型，范围从几千到上百万个 Token 不等。

冗长的对话、庞大的文档或大量的工具都会占满上下文窗口。
此时应用程序必须做出取舍：是发送文档的相关部分、对话的最新部分，还是任务所需的工具。

**在 Spring AI 中：** 每次调用的 Token 使用量可在[响应元数据](./chatclient/response-metadata.md)和[指标](./observability/index.md)中查看。
[压缩](./memory/session/compaction.md)可将对话保持在上下文窗口限制之内，[检索](./rag/index.md)用于挑选文档的相关部分，而[工具搜索](./tools/tool-search.md)则用于筛选相关工具。

## 流式传输 {#_streaming}

聊天模型是逐个 Token 生成回答的，较长的回答可能需要耗费数秒。
应用程序无需等待整个回答生成完毕，而是可以采用流式传输：在生成回答的小片段时即时接收，并立即展示给用户。

**在 Spring AI 中：** `ChatClient` 除了 `call()` 之外还提供了 `stream()` 方法，该方法返回响应式 `Flux`。
聊天模型、文本转语音模型和转录模型均支持流式传输。
请参阅[响应与流式传输](./chatclient/responses.md)。

## 嵌入 (Embeddings) {#_embeddings}

嵌入 (Embedding) 是一个数字列表，即向量，用于表示一段文本或图像的语义。
它由嵌入模型计算得出。

语义相似的文本所对应的向量在距离上也更接近。
通过度量两个向量之间的距离，应用程序可以判断两段文本的相似程度，即使它们使用了不同的词汇。
这是语义搜索、推荐系统以及检索增强生成的基础。

![文本、对应的嵌入以及在向量空间中的距离](/spring-ai/spring-ai-embeddings.svg)

使用嵌入时，您不需要了解这些数字是如何计算出来的。
只需知道向量越接近，代表语义越相似即可。

**在 Spring AI 中：** 由 [`EmbeddingModel`](./models/embeddings.md) 计算嵌入，并由 [`VectorStore`](./rag/vector-store/index.md) 存储这些向量并找出与查询最接近的项。

## 结构化输出 {#_structured_output}

聊天模型以文本形式进行回答。
但应用程序通常需要数据：一个 Java 对象、一个列表或一个 Map。

从模型获取数据有两种方式：

- **格式说明 (Format instructions)。** 应用程序在提示词中添加预期格式的描述（例如 JSON 架构），并将回答的文本进行转换。
  这种方式适用于任何模型，但模型仍有可能以其他格式回答。
- **原生结构化输出 (Native structured output)。** 许多提供商自身就能够将回答严格约束在指定的 JSON 架构内。

在这两种情况下，应用程序都可以对照架构验证回答，并在回答无效时要求模型进行修正。

![使用格式说明的结构化输出](/spring-ai/spring-ai-structured-output.svg)

**在 Spring AI 中：** `ChatClient` 可通过 `.entity(…)` 返回 Java 类型。
请参阅[结构化输出](./structured-output/index.md)、[提供商原生结构化输出](./structured-output/native.md)以及[架构验证与自我修正](./structured-output/validation.md)。

## 将数据与 API 引入模型 {#_bringing_your_data_apis_to_the_ai_model}

模型仅掌握其训练数据中包含的内容。
它的知识截止于训练截止日期，并且从未见过非公开数据，例如您企业内部的文档和数据库。
此外，它无法自主行动：不能主动查询内容或修改任何信息。

改变这种现状有三种方式：

- **微调 (Fine-tuning)** 使用您的数据对模型进行进一步训练。
  这需要机器学习专业知识和大量的算力，且许多模型并不提供该功能。
- **在提示词中添加上下文** 在发送请求的同时，将该请求所需的信息一并提供给模型。
  这是最常见的方法，而检索增强生成是其主要技术。
- **工具调用 (Tool calling)** 允许模型请求您的应用程序执行代码，以获取信息或执行操作。

### 检索增强生成 {#concept-rag}

检索增强生成 (RAG) 会将与问题相关的文档部分添加到提示词中。
它包含两个阶段：

1. **摄取 (Ingestion)**，提前完成。
   读取文档，将其拆分为块 (chunk)，计算每个块的嵌入，并将这些块存储在向量存储中。
   一个块应保持相关内容的完整性（例如整个段落或整个表格），并且相较于上下文窗口应当足够小。
2. **检索 (Retrieval)**，针对每个问题执行。
   查找嵌入与问题最接近的块，将其添加到提示词中，并让模型基于这些内容进行回答。

![检索增强生成：摄取与检索](/spring-ai/spring-ai-rag.svg)

**在 Spring AI 中：** [ETL 流水线](./rag/etl/index.md)负责摄取，而 `QuestionAnswerAdvisor` 和 `RetrievalAugmentationAdvisor` 负责检索。
请参阅[检索增强生成](./rag/index.md)与[与您的文档对话](./tutorials/rag.md)教程。

### 工具调用 {#concept-fc}

工具调用允许模型使用您的代码。
应用程序向模型描述其拥有的工具：包括每个工具的名称、描述以及形参的架构。
当模型需要使用工具时，它不会直接作答，而是请求调用该工具，并附带它选定的实参。
应用程序执行该工具并将结果返回，模型在此基础上继续运行，直到能够给出最终回答。

![工具调用循环](/spring-ai/spring-ai-tool-calling.svg)

模型本身从不执行代码。
它只发出请求，由您的应用程序决定运行什么。

**在 Spring AI 中：** 工具是使用 `@Tool` 注解的方法，通过 `.tools(…)` 传递给 `ChatClient`。
`ToolCallingAdvisor` 会自动为您运行调用循环。
请参阅[工具调用](./tools/index.md)以及[为模型提供工具](./tutorials/tools.md)教程。

### 模型上下文协议 {#concept-mcp}

模型上下文协议 (MCP) 是一套用于向 AI 应用程序提供工具、资源与提示词的开放标准。
提供这些能力的服务端程序称为 MCP 服务器，而 AI 应用程序通过 MCP 客户端来使用它们。
借助 MCP，工具只需编写一次，即可被任何支持该协议的应用程序使用。

**在 Spring AI 中：** MCP 客户端将 MCP 服务器的工具转换为 Spring AI 工具，而 MCP 服务器则公开您自己的工具、资源和提示词。
请参阅[模型上下文协议](./mcp/index.md)，以及 Spring AI 应用程序中客户端和服务器的[架构图](./mcp/index.md#mcp-architecture)。

## Advisor {#_advisors}

许多应用程序在进行模型调用时都需要相同的处理步骤：添加对话历史、添加检索到的文档、运行工具、记录请求日志或检查回答。
Advisor 是一种在模型调用之前和之后运行的组件，能够修改请求和响应。
Advisor 可以像 Servlet 过滤器一样串联成链，从而让每个 Advisor 只关注单一职责。

**在 Spring AI 中：** 内存、RAG、工具调用和护栏均实现为 Advisor，您也可以编写自定义 Advisor。
请参阅 [Advisor](./advisors/index.md)。

## 内存与会话 {#_memory_and_sessions}

模型是无状态的：它不会记住先前的请求。
为了维持对话，应用程序会存储已交流的内容，并在每次发送新请求时带上相关的部分。

会话 (Session) 维护着一次对话，记录了其中发生的消息与事件日志。
当对话过长超出上下文窗口时，应用程序会对其进行压缩，例如仅保留最近的几轮对话，或对较早的对话进行总结。

**在 Spring AI 中：** [会话内存](./memory/session/index.md)负责存储对话、压缩对话，并允许模型搜索对话。
请参阅[内存](./memory/index.md)以及[包含会话的对话型应用](./tutorials/sessions.md)教程。

## Agent {#_agents}

Agent 是一种由模型决定下一步操作的应用程序。
它在循环中调用工具、读取结果并决定下一步行动，直到任务完成。
由于模型能够执行操作，Agent 通常会请求人工来审批关键操作。
围绕模型使其运转的一切组件——从循环和工具到内存与检查机制——构成了 Agent 的控制框架 (*harness*)：Agent = Model + Harness。

工作流则是相反的方法：由应用程序决定执行步骤，并在固定节点调用模型。
许多应用程序会将两者结合使用。

**在 Spring AI 中：** Agent 是基于本页所列的各个组件构建的。
对于基于 `ChatClient` 构建的 Agent，其 Harness 的核心骨架就是客户端的 Advisor 链。
借助孵化中的 [`Agent<I, O>`](./agents/foundations.md) API，`ModelGraphAgent` 将 Harness 构建为类型安全图，而 `GraphAgent` 则在工作流中编排多个 Agent。
请参阅 [Agent Harness](./agents/index.md#agent-harness)、[图形式的 Agent](./agents/graph.md)、[工作流模式示例](./agents/patterns.md)以及[工具调用确认](./tools/confirmation.md)。

## 评估与防护输出 {#concept-evaluating-ai-responses}

模型的回答具有非确定性，并且可能会出现错误。
有两种实践可以对此提供帮助：

- **评估 (Evaluation)** 用于检查回答的质量，通常在测试阶段进行。
  一种常见的技术是让另一个模型判断回答是否与问题相关，或者是否有检索到的文档作为依据。
- **护栏 (Guardrails)** 在应用程序运行期间检查输入与输出，并拦截不应通过的内容，例如提示词注入或有害内容。
  审查模型或决策模型执行此类检查的速度通常比聊天模型更快，成本也更低。

**在 Spring AI 中：** 提供了 `Evaluator` API，包含 `RelevancyEvaluator` 和 `FactCheckingEvaluator`，请参阅[评估与测试](./evaluation/index.md)。
关于护栏，请参阅[护栏](./resilience/guardrails.md)。

## 可观测性 {#_observability}

AI 应用程序比大多数应用程序更难理解：回答各不相同，调用耗时且产生费用，并且 Agent 可能会执行多个步骤。
可观测性使这些过程变得可见，它提供了诸如每次调用的耗时与 Token 使用量等指标，并通过跟踪来记录请求穿过模型、Advisor、工具及向量存储的全过程。

**在 Spring AI 中：** 通过 Micrometer 为 `ChatClient`、Advisor、模型、工具及向量存储提供指标与跟踪支持。
请参阅[可观测性](./observability/index.md)。