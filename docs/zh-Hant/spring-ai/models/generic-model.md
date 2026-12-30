---
title: "通用模型 API"
---

# 通用模型 API {#_title}

為了替所有 AI 模型奠定基礎，通用模型 API（Generic Model API）應運而生。
這讓開發者能夠遵循通用模式，輕鬆為 Spring AI 貢獻新的 AI 模型支援。
以下章節將逐步介紹此 API。

## 類別圖 {#_class_diagram}

![通用 Model API](/spring-ai/spring-ai-generic-model-api.svg)

## Model {#_model}

`Model` 介面提供了用於呼叫 AI 模型的通用 API。
它的設計旨在透過抽象化發送請求與接收回應的流程，處理與各種類型 AI 模型的互動。
該介面使用 Java 泛型來容納不同類型的請求與回應，進而提升跨不同 AI 模型實作時的彈性與適應能力。

介面定義如下：

```java
public interface Model<TReq extends ModelRequest<?>, TRes extends ModelResponse<?>> {

	/**
	 * 執行對 AI 模型的方法呼叫。
	 * @param request 要發送給 AI 模型的請求物件
	 * @return 來自 AI 模型的回應
	 */
	TRes call(TReq request);

}
```

## StreamingModel {#_streamingmodel}

`StreamingModel` 介面提供了以串流回應呼叫 AI 模型的通用 API。
它抽象化了發送請求並接收串流回應的流程。
該介面使用 Java 泛型來容納不同類型的請求與回應，進而提升跨不同 AI 模型實作時的彈性與適應能力。

```java
public interface StreamingModel<TReq extends ModelRequest<?>, TResChunk extends ModelResponse<?>> {

	/**
	 * 執行對 AI 模型的方法呼叫。
	 * @param request 要發送給 AI 模型的請求物件
	 * @return 來自 AI 模型的串流回應
	 */
	Flux<TResChunk> stream(TReq request);

}
```

## ModelRequest {#_modelrequest}

`ModelRequest` 介面代表對 AI 模型的請求。
它封裝了與 AI 模型互動所需的必要資訊，包括指示或輸入（泛型型別 `T`）以及額外的模型選項。
它提供了向 AI 模型發送請求的標準化方式，確保包含所有必要細節且易於管理。

```java
public interface ModelRequest<T> {

	/**
	 * 取得 AI 模型所需的指示或輸入。
	 * @return AI 模型所需的指示或輸入
	 */
	T getInstructions(); // 必要輸入

	/**
	 * 取得用於 AI 模型互動的可自訂選項。
	 * @return 用於 AI 模型互動的可自訂選項
	 */
	ModelOptions getOptions();

}
```

## ModelOptions {#_modeloptions}

`ModelOptions` 介面代表 AI 模型互動的可自訂選項。
此標記介面（marker interface）允許指定能影響 AI 模型行為與輸出的各種設定與參數。
其設計旨在提供在不同 AI 情境下的彈性與適應能力，確保 AI 模型能夠依據特定需求進行微調。

```java
public interface ModelOptions {

}
```

## ModelResponse {#_modelresponse}

`ModelResponse` 介面代表從 AI 模型接收到的回應。
此介面提供了存取 AI 模型產生的主要結果或結果清單的方法，以及回應的元資料。
它作為封裝與管理 AI 模型輸出的標準化方式，確保能輕鬆檢索與處理產生的資訊。

```java
public interface ModelResponse<T extends ModelResult<?>> {

	/**
	 * 取得 AI 模型的結果。
	 * @return AI 模型產生的結果
	 */
	T getResult();

	/**
	 * 取得 AI 模型產生的輸出清單。
	 * @return 產生的輸出清單
	 */
	List<T> getResults();

	/**
	 * 取得與 AI 模型回應關聯的回應元資料。
	 * @return 回應元資料
	 */
	ResponseMetadata getMetadata();

}
```

## ModelResult {#_modelresult}

`ModelResult` 介面提供了存取 AI 模型的主要輸出以及與該結果關聯的元資料之方法。
其設計旨在提供標準化且全面的方式，用以處理與解讀 AI 模型產生的輸出。

```java
public interface ModelResult<T> {

	/**
	 * 取得 AI 模型產生的輸出。
	 * @return AI 模型產生的輸出
	 */
	T getOutput();

	/**
	 * 取得與 AI 模型結果關聯的元資料。
	 * @return 與結果關聯的元資料
	 */
	ResultMetadata getMetadata();

}
```