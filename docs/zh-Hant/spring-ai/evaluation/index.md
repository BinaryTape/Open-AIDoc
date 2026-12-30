# 評估與測試

模型的輸出並非確定性的，因此測試 AI 應用程式意味著既要評估答案，也要對其進行斷言。
Spring AI 在兩方面提供協助。

## 評估回應 {#_evaluating_responses}

- [Evaluators](./evaluators.md) 描述了 `Evaluator` 介面以及 Spring AI 隨附的評估器，這些評估器會檢查回應的相關性與事實準確性。
- [LLM as a Judge](./llm-as-judge.md) 展示了如何使用一個模型來為另一個模型的答案評分。

## 在本機執行模型與儲存庫 {#_running_models_and_stores_locally}

- [Testcontainers](./testcontainers.md) 為整合測試提供服務連線。
- [Docker Compose Dev Services](./docker-compose.md) 在開發階段啟動應用程式所需的服務。