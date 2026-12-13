---
title: "貢獻指南"
---

# 貢獻指南 {#_title}

## 程式碼格式化與 Javadoc {#_code_formatting_and_javadoc}

在提交拉取請求 (PR) 之前，請執行以下指令以確保正確的格式化和 Javadoc 處理

```
./mvnw spring-javaformat:apply javadoc:javadoc -Pjavadoc
```

`-Pjavadoc` 是一個設定檔，用於啟用 Javadoc 處理，以避免在開發時耗費過長的組建時間。

## 貢獻新的 AI 模型實作 {#_contributing_a_new_ai_model_implementation}

本節概述了貢獻新的 AI 模型實作的步驟。
AI 模型之間差異甚大，具有多樣化的輸入與輸出——從將文字輸入轉換為文字輸出的聊天模型，到從文字描述產生圖片的文字轉圖片模型。
複雜的模型甚至可以處理多種類型的輸入與輸出，例如結合文字、圖片和影片以產生多媒體混合輸出。

若要貢獻新模型，請遵循以下步驟：

1. **建立低階用戶端 API 類別**：如果現有的 Java 用戶端都不適合該 AI 模型，您需要開發一個低階用戶端 API 類別。這通常涉及使用 Spring Framework 的 `RestClient` 類別，類似於 `MistralAiApi` 類別。
2. **建立模型實作**
   確保您的用戶端符合 [Generic Model API](https://docs.spring.io/spring-ai/reference/api/generic-model.html)。
   如果您的模型輸入與輸出已受支援，請使用現有的請求與回應類別。
   如果不受支援，請為 Generic Model API 建立新類別並建立新的 Java 套件。
   記錄個人識別資訊 (PII) 時，請使用 [`PII_MARKER`](https://github.com/spring-projects/spring-ai/tree/main/spring-ai-core/src/main/java/org/springframework/ai/util/LoggingMarkers.java) Slf4j 標記進行標記。
3. **實作自動設定與 Spring Boot Starter**：此步驟包括建立必要的自動設定與 Spring Boot Starter，以便在 Spring Boot 應用程式中輕鬆具現化新模型。
4. **撰寫測試**：所有新類別都應附帶完整的測試。現有測試可作為建構與實作測試時的有用參考。
5. **記錄您的貢獻**：確保您的文件遵循現有格式。有關建議結構與格式的範例，請參閱 [Open AI Chat 文件](https://docs.spring.io/spring-ai/reference/api/chat/openai-chat.html)。

遵循這些指引，我們可以在遵循通用實作與文件模式的同時，大幅擴展架構支援的模型範圍。