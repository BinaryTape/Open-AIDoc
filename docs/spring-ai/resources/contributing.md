---
title: "贡献指南"
---

# 贡献指南 {#_title}

## 代码格式设置与 Javadoc {#_code_formatting_and_javadoc}

在提交拉取请求 (PR) 之前，请格式化源代码并检查 Javadoc：

```
./mvnw process-sources
./mvnw javadoc:javadoc
```

本地构建也会自动格式化源代码。
有关代码样式以及其他构建命令，请参阅 [CONTRIBUTING.md](https://github.com/spring-projects/spring-ai/blob/main/CONTRIBUTING.md)。

## 贡献新的 AI 模型实现 {#_contributing_a_new_ai_model_implementation}

本节概述了贡献新的 AI 模型实现所需的步骤。
AI 模型差异很大，具有多样化的输入和输出——从将文本输入转换为文本输出的聊天模型，到根据文本描述生成图像的文生图模型。
复杂的模型甚至可以处理多种类型的输入和输出，例如结合文本、图像和视频来生成混合媒体输出。

要贡献新模型，请遵循以下步骤：

1. **创建底层客户端 API 类**：如果没有适合该 AI 模型的现有 Java 客户端，你需要开发一个底层客户端 API 类。这通常涉及使用 Spring Framework 中的 `RestClient` 类，类似于 `MistralAiApi` 类。
2. **创建模型实现**
   确保你的客户端符合 [Generic Model API](../models/generic-model.md)。如果支持该模型的输入和输出，请使用现有的请求与响应类。如果不支持，请为 Generic Model API 创建新类，并建立一个新的 Java 软件包。默认情况下，请勿记录 prompt、completion 或其他可能包含个人数据的内容。
3. **实现自动配置和 Spring Boot Starter**：该步骤涉及创建必要的自动配置和 Spring Boot Starter，以便在 Spring Boot 应用程序中轻松实例化新模型。
4. **编写测试**：所有新类都应配有全面的测试。现有测试可以作为组织和实现你的测试的有用参考。
5. **编写贡献文档**：确保你的文档遵循现有格式。有关建议的结构和格式设置示例，请参阅 [Open AI Chat documentation](../integrations/models/openai/chat.md)。

通过遵循这些指导原则，我们可以在遵循通用实现和文档模式的同时，极大地扩展该框架支持的模型范围。