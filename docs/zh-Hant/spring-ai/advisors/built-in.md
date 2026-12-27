---
title: "內建 Advisor"
---

# 內建 Advisor {#_title}

Spring AI 提供以下 Advisor。
每個 Advisor 都在其所實作功能的對應頁面中有詳細說明。

| Advisor | 模組 | 預設順序 | 作用說明 |
| --- | --- | --- | --- |
| `SimpleLoggerAdvisor` | `spring-ai-client-chat` | `0` | 記錄 `ChatClient` 呼叫的請求與回應。請參閱 [ChatClient 中的 Advisor 與記憶體 (Advisors and Memory in ChatClient)](../chatclient/advisors.md)。 |
| `SafeGuardAdvisor` | `spring-ai-client-chat` | `0` | 當使用者輸入包含敏感詞清單中的字詞時，阻止對模型的呼叫。請參閱 [護欄 (Guardrails)](../resilience/guardrails.md)。 |
| `StructuredOutputValidationAdvisor` | `spring-ai-client-chat` | `LOWEST_PRECEDENCE - 2000` | 根據預期的架構 (schema) 驗證模型輸出，並在不符合時重試。請參閱 [結構結構驗證與自我修正 (Schema Validation and Self-Correction)](../structured-output/validation.md)。 |
| `ToolCallingAdvisor` | `spring-ai-client-chat` | `HIGHEST_PRECEDENCE + 300` | 執行工具呼叫迴圈。請參閱 [ToolCallingAdvisor](../tools/tool-calling-advisor.md)。 |
| `ToolSearchToolCallingAdvisor` | `spring-ai-tool-search-advisor` | `HIGHEST_PRECEDENCE + 300` | 一種工具呼叫 Advisor，允許模型按需求搜尋工具，而不是在每次請求時接收所有工具。請參閱 [工具搜尋 (Tool Search)](../tools/tool-search.md)。 |
| `SessionMemoryAdvisor`, `SessionTurnAdvisor` | `spring-ai-session-advisor` | `HIGHEST_PRECEDENCE + 1000` 與 `+ 200` | 將 `ChatClient` 呼叫連接至 [工作階段記憶體](../memory/session/index.md)。請參閱 [ChatClient 整合](../memory/session/chat-client.md)。 |
| `MessageChatMemoryAdvisor` | `spring-ai-client-chat` | `HIGHEST_PRECEDENCE + 200` | 將來自 `ChatMemory` 的對話歷程記錄新增至提示詞中。屬於已棄用的 [對話記憶體 (Chat Memory)](../memory/chat-memory.md) API 的一部分。 |
| `VectorStoreChatMemoryAdvisor` | `spring-ai-vector-store-advisor` | `HIGHEST_PRECEDENCE + 200` | 在向量儲存庫中儲存並檢索對話記憶體。請參閱 [對話記憶體 (Chat Memory)](../memory/chat-memory.md)。 |
| `QuestionAnswerAdvisor` | `spring-ai-vector-store-advisor` | `0` | 從向量儲存庫檢索文件並將其新增至提示詞中。請參閱 [檢索增強生成 (Retrieval Augmented Generation)](../rag/index.md)。 |
| `RetrievalAugmentationAdvisor` | `spring-ai-rag` | `0` | 透過可組合模組實作檢索增強生成。請參閱 [模組化 RAG (Modular RAG)](../rag/modules.md)。 |
| `SemanticCacheAdvisor` | `spring-ai-redis-semantic-cache` | `HIGHEST_PRECEDENCE + 200` | 當先前已回答過語意相似的問題時，傳回快取的回應。請參閱 [語意快取 (Semantic Caching)](../rag/semantic-cache.md)。 |

此鏈結始終以順序為 `LOWEST_PRECEDENCE` 的 `ChatModelCallAdvisor` 或 `ChatModelStreamAdvisor` 結尾，負責將請求傳送給對話模型。
`ChatClient` 會自動為你新增它們，同時也會新增 `ToolCallingAdvisor`，請參閱 [Advisor 鏈 (The Advisor Chain)](./index.md#_the_advisor_chain)。
每個內建 Advisor 都允許你透過其 builder 或建構函式來變更其順序。

若要撰寫自己的 Advisor，請參閱 [撰寫 Advisor (Writing an Advisor)](./custom.md)。