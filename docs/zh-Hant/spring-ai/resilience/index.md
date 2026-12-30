# 韌性與安全性

模型提供者可能會發生失敗、限流與逾時，且使用者與模型雙方也都可能產生您不希望傳遞的內容。
本節將介紹有助於應用程式應對這些情況的功能。

- [重試 (Retry)](./retry.md) 說明模型呼叫失敗時如何重試，以及如何對其進行微調。
- [安全護欄 (Guardrails)](./guardrails.md) 說明如何在不想要的輸入傳遞至模型之前將其封鎖，以及如何使用審核模型檢查內容。

相關主題：

- [架構驗證與自我修正](../structured-output/validation.md) 會在模型傳回與預期架構不符的輸出時進行重試。
- [工具呼叫確認](../tools/confirmation.md) 會在執行工具呼叫之前，要求人員進行核准。
- [可觀測性](../observability/index.md) 顯示應用程式與模型正在執行的作業。
- [Spring AI Agent Utils](../agents/agent-utils.md)（社群）會在 Docker 容器中執行代理 (agent) 的 Shell 指令，並在收到訊號時停止正在執行的代理。