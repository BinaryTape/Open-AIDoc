# 弹性与安全

模型提供商可能会发生故障、限流以及超时，并且用户与模型都可能生成您不希望传递的内容。
本节介绍了帮助应用程序应对这些情况的功能。

- [重试](./retry.md) 介绍了失败的模型调用如何进行重试以及如何进行调优。
- [护栏](./guardrails.md) 介绍了如何在不需要的输入到达模型之前将其拦截，以及如何使用审查模型来检查内容。

相关主题：

- [架构验证与自我修正](../structured-output/validation.md)：当模型返回与预期架构不匹配的输出时进行重试。
- [工具调用确认](../tools/confirmation.md)：在工具调用运行之前要求人工批准。
- [可观测性](../observability/index.md)：展示应用程序和模型正在执行的操作。
- [Spring AI Agent Utils](../agents/agent-utils.md)（社区）：在 Docker 容器中运行 Agent 的 shell 命令，并在收到信号时停止正在运行的 Agent。