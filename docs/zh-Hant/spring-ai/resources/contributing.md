---
title: "貢獻準則"
---

# 貢獻準則 {#_title}

## 程式碼格式化與 Javadoc {#_code_formatting_and_javadoc}

在提交拉取請求 (PR) 之前，請先格式化原始碼並檢查 Javadoc：

```
./mvnw process-sources
./mvnw javadoc:javadoc
```

本機組建也會自動地格式化原始碼。
請參閱 [CONTRIBUTING.md](https://github.com/spring-projects/spring-ai/blob/main/CONTRIBUTING.md) 以了解程式碼風格與其他組建指令。

## 貢獻新的 AI 模型實作 {#_contributing_a_new_ai_model_implementation}

本節概述了貢獻新 AI 模型實作的步驟。
AI 模型之間存在顯著差異，具有多樣化的輸入與輸出——從將文字輸入轉換為文字輸出的聊天模型，到根據文字描述產生圖像的文字轉圖像模型。
複雜的模型甚至可以處理多種類型的輸入與輸出，例如結合文字、圖像和影片以產生混合媒體輸出。

若要貢獻新模型，請遵循以下步驟：

1. **建立低階用戶端 API 類別**：若現有的 Java 用戶端均不適合該 AI 模型，
   您將需要開發一個低階用戶端 API 類別。
   這通常涉及使用 Spring Framework 中的
   `RestClient` 類別，類似於 `MistralAiApi` 類別。
2. **建立模型實作**
   確保您的用戶端符合 [Generic Model API](../models/generic-model.md)。
   若支援您模型的輸入與輸出，請使用現有的請求和回應類別。
   若不支援，請為 Generic Model API 建立新類別並建立新的 Java 套件。
   預設情況下，請勿記錄可能包含個人資料的提示 (prompts)、補全 (completions) 或其他內容。
3. **實作自動配置 (Auto-Configuration) 與 Spring Boot Starter**：此步驟涉及建立
   必要的自動配置與 Spring Boot Starter，以便在 Spring Boot 應用程式中輕鬆具現化新模型。
4. **撰寫測試**：所有新類別都應附帶全面的測試。
   現有測試可作為建構與實作測試的實用參考。
5. **為您的貢獻撰寫文件**：請確保您的文件遵循現有格式，
   建議的結構與格式範例請參閱
   [Open AI Chat 文件](../integrations/models/openai/chat.md)。

遵循這些準則，我們就能在遵循通用的實作與文件模式的同時，大幅擴展此架構所支援的模型範圍。