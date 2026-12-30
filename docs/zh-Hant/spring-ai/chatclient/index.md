# Chat Client API

`ChatClient` 提供了用於與 AI 模型進行通訊的 fluent API。
它同時支援同步與串流程式設計模型。

::: info
請參閱本文件底部的[實作注意事項](./index.md#_implementation_notes)，以了解在 `ChatClient` 中結合使用命令式與反應式（reactive）程式設計模型的相關說明。
:::

此 fluent API 提供了建構 [Prompt](../prompts/index.md#_prompt) 各組成部分的方法，該 Prompt 會作為輸入傳遞給 AI 模型。
`Prompt` 包含引導 AI 模型輸出與行為的指示文字。
從 API 的角度來看，Prompt 是由一系列訊息所組成的集合。

AI 模型主要處理兩種類型的訊息：來自使用者直接輸入的使用者訊息（user message），以及由系統產生以引導對話的系統訊息（system message）。

這些訊息通常包含占位符號，會在執行期根據使用者輸入進行替換，以便針對使用者的輸入客製化 AI 模型的回答。

此外也可以指定 Prompt 選項，例如要使用的 AI 模型名稱，以及控制生成輸出之隨機性或創造力的溫度（temperature）設定。

## 實作注意事項 {#_implementation_notes}

在 `ChatClient` 中結合使用命令式與反應式程式設計模型，是該 API 的一個獨特之處。
通常應用程式只會是反應式或命令式其中之一，而不會兩者兼具。

- 建構於 Spring 的 `RestClient` 與 `WebClient` 之上的提供者（例如 Ollama 和 Mistral AI），使用 `RestClient` 進行一般呼叫，並使用 `WebClient` 進行串流。
  當你自訂其 HTTP 用戶端時，兩者都需要進行配置。
  使用這些提供者進行串流的命令式應用程式需要反應式技術堆疊（例如 `spring-boot-starter-webflux`）。
  它們的非串流呼叫會產生阻塞，在反應式應用程式中亦是如此。
- 建構於廠商 SDK 之上的提供者（例如 OpenAI、Anthropic 與 Google GenAI），使用 SDK 自帶的 HTTP 用戶端進行呼叫與串流，既不需要 `RestClient` 也不需要 `WebClient`。
- 工具呼叫（Tool calling）是命令式的：工具會以阻塞方式執行，在串流呼叫中則會運行在 Reactor 的 bounded elastic 排程器上。
- 內建的 Advisor 在標準呼叫中執行阻塞操作，在串流呼叫中則執行非阻塞操作。
  用於 Advisor 串流呼叫的 Reactor 排程器，可以透過各個 Advisor 類別上的 Builder 進行配置。

## 本節內容 {#_in_this_section}

- [建立並呼叫用戶端](./basics.md)
- [回應與串流](./responses.md)
- [預設值與變異](./defaults.md)
- [使用多個 Chat 模型](./multiple-models.md)
- [訊息元資料](./metadata.md)
- [Advisor 與記憶體](./advisors.md)
- [回應元資料與 Token 使用量](./response-metadata.md)

若要在 `ChatClient` 上建構 Agent，請參閱 [Agents](../agents/index.md) 章節中的 [透過 ChatClient 建立 Agent](../agents/chat-client.md)。