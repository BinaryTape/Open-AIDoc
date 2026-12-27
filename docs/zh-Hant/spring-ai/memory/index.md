---
title: "記憶"
---

# 記憶 {#_title}

大型語言模型是無狀態的：它們不會記住先前的請求。
為了進行對話，應用程式必須儲存先前的對話內容，並在每次發送新請求時附帶其中的相關部分。

Spring AI 為此提供了兩種 API。

| API | 狀態 |
| --- | --- |
| [Session API](./session/index.md) | 推薦使用的 API。Session 會將對話保留為僅限附加（append-only）的事件記錄檔，而 Session 記憶則會從該記錄檔的檢視中建構 prompt。 |
| [Chat Memory](./chat-memory.md) | 自 2.1.0 起已棄用，並預計於 3.0.0 中移除。[`VectorStoreChatMemoryAdvisor`](./chat-memory.md#_vectorstorechatmemoryadvisor) 則未被棄用。 |

新應用程式請使用 Session 記憶。
如果你已經在使用 `ChatMemory` API，[遷移至 Session 記憶](../upgrading/session-memory.md) 提供了兩個 API 之間的對應說明。

對話持久化儲存的位置詳述於 [Session 與記憶儲存庫](../integrations/stores/index.md)。

## 長期記憶 {#_long_term_memory}

這兩種 API 都會保留單一對話。
若要跨對話記住某些事實（例如使用者的偏好設定），應用程式必須自行將其儲存，例如存放在資料庫、向量儲存庫（vector store）或檔案中。

::: tip 社群：Spring AI Agent Utils
由社群維護的 [Spring AI Agent Utils](../agents/agent-utils.md#_long_term_memory) 程式庫將長期記憶作為工具提供：模型會自行決定要記住什麼並將其保存在檔案中，這些檔案會在背景進行統整。
:::