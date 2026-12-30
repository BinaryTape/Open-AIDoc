# Quixotic AI Jinfer

::: info 社群維護
jinfer Spring AI 整合是由社群在 Spring AI 專案之外獨立維護，並依其自身的時程發布。
其[官方文件](https://github.com/qxoticai/qxotic/tree/main/jinfer/jinfer-spring-ai)為權威資訊來源，若有疑問與問題請回報至其[問題追蹤器](https://github.com/qxoticai/qxotic/issues)。
如同所有社群專案，它不受 Spring AI 支援與安全政策的涵蓋：請參閱[支援與安全](../../community/index.md#community-support)。
:::

[jinfer](https://github.com/qxoticai/qxotic/tree/main/jinfer)（「JVM 推論」）是來自 [Quixotic AI](https://qxotic.ai) 專案的純 JVM 推論引擎。
它可以在您的應用程式 JVM 內部執行 GGUF 模型，無需獨立的推論伺服器。

此整合由 Quixotic AI 專案維護，其產物發布於 Maven Central 的 `com.qxotic` 群組下。

| 模型類型 | 涵蓋內容 |
| --- | --- |
| [Chat](./chat.md) | 支援影像、音訊和影片輸入的對話、語音回覆、工具呼叫、受文法限制的結構化輸出、推理、提示詞快取以及投機解碼。由此開始：此頁面亦涵蓋了其他頁面共用的前置需求、模型參考與設定。 |
| [Embeddings](./embeddings.md) | 文字與媒體嵌入，會為您套用查詢和文件提示詞，並提供適用於 RAG 管線的重排功能。 |
| [Text to Speech](./speech.md) | 使用 Inflect 和 Kokoro 進行語音合成，支援 WAV 檔案或串流 PCM 格式。 |
| [Transcription](./transcription.md) | 使用 NVIDIA Parakeet 進行語音辨識，提供單詞時間戳記與信賴度。 |
| [Decision](./decision.md) | 使用 Liquid AI d1 和 vLLM Semantic Router d3 進行決策：取得「是/否」、選擇題與評分答案及其機率，無需生成文字。 |