---
title: "jitLLM"
---

# jitLLM {#_title}

::: info 社群維護
jitLLM 的 Spring AI 整合由社群於 Spring AI 專案之外獨立維護，並依其自身的排程發布。
其[文件](https://github.com/beehive-lab/jitllm/tree/main/spring-ai)為權威依據，相關疑問與問題請提交至其[問題追蹤器](https://github.com/beehive-lab/jitllm/issues)。
與所有社群專案相同，它不受 Spring AI 支援與安全政策涵蓋：請參閱[支援與安全性](../../community/index.md#community-support)。
:::

[jitLLM](https://github.com/beehive-lab/jitllm) 可在應用程式的 JVM 內執行 GGUF 模型，無需獨立的推論伺服器。
模型可直接在 CPU 上執行，或透過 [TornadoVM](https://github.com/beehive-lab/TornadoVM) 在 GPU 上執行：透過同一個 jar 檔即可支援 NVIDIA (CUDA)、Intel 與 AMD (OpenCL) 以及 Apple 晶片 (Metal)。

該整合由 jitLLM 專案維護並隨 jitLLM 發布，其構件發布於 Maven Central 的 `io.github.beehive-lab` 群組下。

| 模型類型 | 涵蓋範疇 |
| --- | --- |
| [Chat](./chat.md) | 在 CPU 或 GPU 上進行對話與串流處理、工具呼叫、推論 (thinking) 控制、從 Hugging Face 下載模型，以及裝置記憶體預檢。 |