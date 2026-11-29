# 参与贡献

为了保持该库的轻巧与稳定，请尽量将贡献限制在错误修复、文档改进和测试改进方面。

标记为 [help wanted](https://github.com/coil-kt/coil/labels/help%20wanted) 的问题是开始向 Coil 贡献代码的绝佳切入点。

如果您有新功能的想法，请[创建改进请求 (enhancement request)](https://github.com/coil-kt/coil/issues/new?assignees=&labels=enhancement&template=feature_request.md&title=) 以便共同讨论，或者直接在外部库中实现。

如果您发现了错误，请提交一个能够复现失败的测试用例，以便我们进行研究和修复。

如果您想要贡献代码，可以在 GitHub 上复刻仓库并提交拉取请求。

提交代码时，请尽一切努力遵循现有的约定与代码样式，以保持代码尽可能具备高可读性。此外，请运行 `./test.sh` 确保您的代码通过所有测试。

如果您更改了 API，请运行 `./gradlew updateKotlinAbi`，并将所有变更的文件一并包含在您的拉取请求中。

*修改自 OkHttp 的 [Contributing](https://lysine.dev/okhttp/contributing/) 章节。*

## 生成式 AI {id="generative-ai"}

使用生成式 AI 辅助编码是可以接受的，前提是始终有人工参与全流程，理解所提出的变更，并在提交之前完成审查。

敷衍草率的拉取请求将不会被审查或接受，例如直接将 Claude 或 Codex 对准 GitHub 问题，且在完全不理解修改内容的情况下直接创建并提交拉取请求。

严禁提交 AI 生成的评论。