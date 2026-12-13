---
title: "通用模型 API"
---

# 通用模型 API {#_title}

为了给所有 AI 模型提供统一基础，创建了通用模型 API（Generic Model API）。
这使得通过遵循通用模式为 Spring AI 贡献新的 AI 模型支持变得十分容易。
以下各节将详细介绍该 API。

## 类图 {#_class_diagram}

![spring ai generic model api](/spring-ai/spring-ai-generic-model-api.jpg)

## Model {#_model}

`Model` 接口为调用 AI 模型提供了通用 API。它旨在通过抽象发送请求和接收响应的过程，处理与各类 AI 模型的交互。该接口使用 Java 泛型来容纳不同类型的请求和响应，从而提升了在不同 AI 模型实现中的灵活性和适应性。

该接口的定义如下：

```java
public interface Model<TReq extends ModelRequest<?>, TRes extends ModelResponse<?>> {

	/**
	 * 对 AI 模型执行方法调用。
	 * @param request 发送给 AI 模型的请求对象
	 * @return 来自 AI 模型的响应
	 */
	TRes call(TReq request);

}
```

## StreamingModel {#_streamingmodel}

`StreamingModel` 接口为支持流式响应的 AI 模型调用提供了通用 API。它抽象了发送请求和接收流式响应的过程。该接口使用 Java 泛型来容纳不同类型的请求和响应，从而提升了在不同 AI 模型实现中的灵活性和适应性。

```java
public interface StreamingModel<TReq extends ModelRequest<?>, TResChunk extends ModelResponse<?>> {

	/**
	 * 对 AI 模型执行方法调用。
	 * @param request 发送给 AI 模型的请求对象
	 * @return 来自 AI 模型的流式响应
	 */
	Flux<TResChunk> stream(TReq request);

}
```

## ModelRequest {#_modelrequest}

`ModelRequest` 接口表示向 AI 模型发起的请求。它封装了与 AI 模型交互所需的信息，包括指令或输入（泛型类型 `T`）以及附加的模型选项。它提供了向 AI 模型发送请求的标准化方式，确保包含所有必需的详细信息且易于管理。

```java
public interface ModelRequest<T> {

	/**
	 * 获取 AI 模型所需的指令或输入。
	 * @return AI 模型所需的指令或输入
	 */
	T getInstructions(); // 必需的输入

	/**
	 * 获取用于 AI 模型交互的可自定义选项。
	 * @return 用于 AI 模型交互的可自定义选项
	 */
	ModelOptions getOptions();

}
```

## ModelOptions {#_modeloptions}

`ModelOptions` 接口表示用于 AI 模型交互的可自定义选项。该标记接口允许指定能够影响 AI 模型行为和输出的各种设置与形参。它旨在为不同的 AI 场景提供灵活性和适应性，确保可以根据具体需求对 AI 模型进行微调。

```java
public interface ModelOptions {

}
```

## ModelResponse {#_modelresponse}

`ModelResponse` 接口表示从 AI 模型接收到的响应。该接口提供了访问由 AI 模型生成的主要结果或结果列表以及响应元数据的方法。它作为一种标准化方式来封装和管理 AI 模型的输出，确保能够轻松检索和处理生成的信息。

```java
public interface ModelResponse<T extends ModelResult<?>> {

	/**
	 * 获取 AI 模型的结果。
	 * @return AI 模型生成的结果
	 */
	T getResult();

	/**
	 * 获取 AI 模型生成的输出列表。
	 * @return 生成的输出列表
	 */
	List<T> getResults();

	/**
	 * 获取与 AI 模型响应关联的响应元数据。
	 * @return 响应元数据
	 */
	ResponseMetadata getMetadata();

}
```

## ModelResult {#_modelresult}

`ModelResult` 接口提供了访问 AI 模型的主要输出以及与该结果关联的元数据的方法。它旨在提供一种标准化且全面的方式来处理和解析 AI 模型生成的输出。

```java
public interface ModelResult<T> {

	/**
	 * 获取 AI 模型生成的输出。
	 * @return AI 模型生成的输出
	 */
	T getOutput();

	/**
	 * 获取与 AI 模型结果关联的元数据。
	 * @return 与结果关联的元数据
	 */
	ResultMetadata getMetadata();

}
```