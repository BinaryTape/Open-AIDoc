# Quixotic AI Jinfer

::: info 社区维护
jinfer Spring AI 集成由社区在 Spring AI 项目之外独立维护，并按其自身的发布周期发布。
其[文档](https://github.com/qxoticai/qxotic/tree/main/jinfer/jinfer-spring-ai)为权威来源，如有疑问和问题，请提交至其[问题跟踪器](https://github.com/qxoticai/qxotic/issues)。
与所有社区项目一样，它不受 Spring AI 支持和安全策略的涵盖：请参阅[支持与安全](../../community/index.md#community-support)。
:::

[jinfer](https://github.com/qxoticai/qxotic/tree/main/jinfer)（“JVM 推理”）是来自 [Quixotic AI](https://qxotic.ai) 项目的纯 JVM 推理引擎。
它在应用程序的 JVM 内部运行 GGUF 模型，无需独立的推理服务器。

该集成由 Quixotic AI 项目维护，其构建工件发布在 Maven Central 的 `com.qxotic` 组下。

| 模型类型 | 涵盖内容 |
| --- | --- |
| [Chat](./chat.md) | 支持图像、音频和视频输入的聊天、语音回复、工具调用、基于语法约束的结构化输出、推理、Prompt 缓存和推测解码。从这里开始：本页面还涵盖了其他页面共享的先决条件、模型参考和设置。 |
| [Embeddings](./embeddings.md) | 文本和媒体嵌入，为您自动应用查询和文档 Prompt，以及面向 RAG 流水线的重排 (reranking)。 |
| [Text to Speech](./speech.md) | 使用 Inflect 和 Kokoro 进行语音合成，可生成 WAV 文件或流式 PCM。 |
| [Transcription](./transcription.md) | 使用 NVIDIA Parakeet 进行语音识别，包含词级时间戳和置信度。 |
| [Decision](./decision.md) | 使用 Liquid AI d1 和 vLLM Semantic Router d3 进行决策：提供“是/否”、选择和评分回答及其概率，无需生成文本。 |