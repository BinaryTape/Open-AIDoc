---
title: "jitLLM"
---

# jitLLM {#_title}

::: info 社区维护
jitLLM Spring AI 集成由社区在 Spring AI 项目之外独立维护，并按照其自身的节奏进行发布。
其[文档](https://github.com/beehive-lab/jitllm/tree/main/spring-ai)为权威信息源，疑问和问题请提交至其[问题跟踪器](https://github.com/beehive-lab/jitllm/issues)。
与所有社区项目一样，它不在 Spring AI 支持和安全策略的覆盖范围内：请参阅[支持与安全](../../community/index.md#community-support)。
:::

[jitLLM](https://github.com/beehive-lab/jitllm) 可以在应用程序的 JVM 内部运行 GGUF 模型，而无需单独的推理服务器。
模型可以在 CPU 上运行，也可以通过 [TornadoVM](https://github.com/beehive-lab/TornadoVM) 在 GPU 上运行：同一个 jar 即可支持 NVIDIA (CUDA)、Intel 和 AMD (OpenCL) 以及 Apple 芯片 (Metal)。

该集成由 jitLLM 项目维护并随 jitLLM 一同发布，其构件以 `io.github.beehive-lab` 分组发布至 Maven Central。

| 模型类型 | 涵盖内容 |
| --- | --- |
| [Chat](./chat.md) | 在 CPU 或 GPU 上的聊天和流式传输、工具调用、推理（思考）控制、从 Hugging Face 下载模型以及设备内存预检。 |