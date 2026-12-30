# 评估与测试

模型的输出是非确定性的，因此测试 AI 应用程序不仅需要对回答进行断言，还需要对其进行评估。
Spring AI 在两个方面提供了支持。

## 评估响应 {#_evaluating_responses}

- [评估器](./evaluators.md) 介绍了 `Evaluator` 接口以及 Spring AI 随附的评估器，这些评估器可用于检查响应的相关性和事实准确性。
- [LLM as a Judge](./llm-as-judge.md) 展示了如何使用一个模型为另一个模型的回答进行评分。

## 在本地运行模型与存储 {#_running_models_and_stores_locally}

- [Testcontainers](./testcontainers.md) 为集成测试提供服务连接。
- [Docker Compose Dev Services](./docker-compose.md) 在开发期间启动应用程序所需的服务。