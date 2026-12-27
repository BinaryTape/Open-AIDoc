---
title: "術語表"
---

# 術語表 {#_title}

- **Advisor**

  圍繞模型呼叫的攔截器，能夠變更請求與回應。
  Advisor 實作了諸如記憶體、檢索與工具呼叫等重複出現的模式。
  請參閱 [Advisors](../advisors/index.md)。

- **Agent**

  由模型決定下一步該做什麼的應用程式，通常透過迴圈呼叫工具直到任務完成。
  請參閱 [Agents](../agents/index.md)。

- **Agent harness**

  Agent 中除了模型以外的所有內容：迴圈、工具、上下文與記憶體管理，以及圍繞每次呼叫的檢查，即 Agent = Model + Harness。
  對於建置在 `ChatClient` 上的 Agent，其骨幹是客戶端的 Advisor 鏈；而對於 [`ModelGraphAgent`](../agents/graph.md#model-graph-agent)，則是一個圖 (graph)。
  請參閱 [The Agent Harness](../agents/index.md#agent-harness)。

- **ChatClient**

  用於向聊天模型傳送提示並讀取回應的流暢 API (fluent API)。
  請參閱 [ChatClient](../chatclient/index.md)。

- **Chat model**

  接收訊息清單並產生回應的模型。
  請參閱 [Chat Models](../models/chat.md)。

- **Compaction**

  壓縮過長的對話以符合上下文視窗的限制，例如透過摘要較舊的訊息。
  請參閱 [Compaction](../memory/session/compaction.md)。

- **Context window**

  模型在單一請求中最多能處理的 Token 數量，包含輸入與產生的輸出。

- **Document**

  帶有元資料的內容片段，是儲存在向量存儲庫並從中檢索的單位。
  請參閱 [ETL Pipeline](../rag/etl/index.md)。

- **Embedding**

  代表內容意義的數值向量，使相似的內容具有相似的向量。
  請參閱 [Embedding Models](../models/embeddings.md)。

- **ETL pipeline**

  讀取文件、轉換文件並將其寫入向量存儲庫的處理程序。
  請參閱 [ETL Pipeline](../rag/etl/index.md)。

- **Evaluator**

  為模型回應評分的組建，例如評估相關性或事實準確性。
  請參閱 [Evaluators](../evaluation/evaluators.md)。

- **Guardrail**

  在內容到達模型或使用者之前對其進行的檢查。
  請參閱 [Guardrails](../resilience/guardrails.md)。

- **Metadata filter**

  一種可攜式運算式，用於將相似度搜尋限制在元資料相符的文件內。
  請參閱 [Metadata Filters](../rag/vector-store/filters.md)。

- **Model Context Protocol (MCP)**

  一項開放協定，讓 AI 應用程式能以標準化方式連接到外部工具、資源與提示。
  請參閱 [Model Context Protocol](../mcp/index.md)。

- **Multimodality**

  模型處理多種輸入類型的能力，例如文字、影像、音訊與影片。
  請參閱 [Multimodality](../multimodality.md)。

- **Prompt**

  傳送給模型的輸入，由一則或多則帶有系統、使用者及助理等角色的訊息所構成。
  請參閱 [Prompts and Templates](../prompts/index.md)。

- **Prompt template**

  帶有占位符號的提示，在執行時會填入具體內容。
  請參閱 [Prompts and Templates](../prompts/index.md)。

- **Retrieval augmented generation (RAG)**

  一種從自己的資料中檢索相關內容並將其加入提示的技術，以便模型能根據該內容進行回答。
  請參閱 [Retrieval Augmented Generation](../rag/index.md)。

- **Session**

  單次對話的儲存記錄，以僅能附加（append-only）的事件記錄形式保存。
  請參閱 [Session API](../memory/session/index.md)。

- **Structured output**

  映射至 Java 型別而非以任意文字傳回的模型輸出。
  請參閱 [Structured Output](../structured-output/index.md)。

- **Token**

  模型讀取與寫入文字的單位。
  服務提供者以 Token 計量限制與費用。
  請參閱 [AI Concepts](../concepts.md)。

- **Tool calling**

  模型請求應用程式執行函式並傳回結果的一種機制。
  請參閱 [Tool Calling](../tools/index.md)。

- **Vector store**

  儲存 Embedding 並尋找與查詢最相似項目的資料庫。
  請參閱 [Vector Store API](../rag/vector-store/index.md)。