---
title: "贡献指南"
---

# 贡献指南 {#_title}

## 代码格式设置与 Javadoc {#_code_formatting_and_javadoc}

在提交拉取请求 (PR) 之前，请运行以下命令以确保正确的格式设置与 Javadoc 处理：

```
./mvnw spring-javaformat:apply javadoc:javadoc -Pjavadoc
```

`-Pjavadoc` 是一个用于启用 Javadoc 处理的配置文件，以此避免在开发期间耗费过长的构建时间。

## 贡献新的 AI 模型实现 {#_contributing_a_new_ai_model_implementation}

本节概述了贡献新的 AI 模型实现的步骤。
AI 模型之间差异很大，输入和输出也各不相同——从将文本输入转换为文本输出的聊天模型，到根据文本描述生成图像的文本生成图像模型。
复杂的模型甚至可以处理多种类型的输入和输出，例如结合文本、图像和视频来生成混合媒体输出。

要贡献新模型，请遵循以下步骤：

1. **创建底层客户端 API 类**：如果没有适合该 AI 模型的现有 Java 客户端，你需要开发一个底层客户端 API 类。这通常涉及使用 Spring 框架中的 `RestClient` 类，类似于 `MistralAiApi` 类。
2. **创建模型实现**
   确保你的客户端符合 [Generic Model API](https://docs.spring.io/spring-ai/reference/api/generic-model.html)。
   如果你的模型的输入和输出受支持，请使用现有的请求与响应类。
   如果不受支持，请为 Generic Model API 创建新类并建立新的 Java 软件包。
   在记录个人身份信息 (PII) 日志时，请使用 [`PII_MARKER`](https://github.com/spring-projects/spring-ai/tree/main/spring-ai-core/src/main/java/org/springframework/ai/util/LoggingMarkers.java) Slf4j 标记进行标注。
3. **实现自动配置与 Spring Boot Starter**：此步骤涉及创建必要的自动配置和 Spring Boot Starter，以便在 Spring Boot 应用程序中轻松实例化新模型。
4. **编写测试**：所有新类都应附带全面的测试。现有的测试可以作为组织和实现你的测试的实用参考。
5. **编写贡献文档**：确保你的文档遵循现有格式。有关建议结构和格式设置的示例，请参阅 [Open AI Chat 文档](https://docs.spring.io/spring-ai/reference/api/chat/openai-chat.html)。

遵循这些准则，我们可以在遵循通用实现和文档模式的同时，大幅扩展框架支持的模型范围。