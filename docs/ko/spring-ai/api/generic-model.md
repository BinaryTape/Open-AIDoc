---
title: "Generic Model API"
---

# Generic Model API {#_title}

모든 AI 모델의 기반을 제공하기 위해 Generic Model API가 만들어졌습니다.
이를 통해 공통 패턴을 따라 Spring AI에 새로운 AI 모델 지원을 쉽게 기여할 수 있습니다.
다음 섹션에서는 이 API에 대해 자세히 살펴봅니다.

## 클래스 다이어그램 {#_class_diagram}

![spring ai generic model api](/spring-ai/spring-ai-generic-model-api.jpg)

## Model {#_model}

`Model` 인터페이스는 AI 모델을 호출하기 위한 제네릭(Generic) API를 제공합니다. 이 인터페이스는 요청 전송 및 응답 수신 과정을 추상화하여 다양한 유형의 AI 모델과의 상호작용을 처리하도록 설계되었습니다. 또한 자바 제네릭(Java generics)을 사용하여 서로 다른 유형의 요청과 응답을 수용함으로써, 다양한 AI 모델 구현체 전반에 걸친 유연성과 적응성을 향상시킵니다.

인터페이스 정의는 다음과 같습니다.

```java
public interface Model<TReq extends ModelRequest<?>, TRes extends ModelResponse<?>> {

	/**
	 * AI 모델에 대한 메서드 호출을 실행합니다.
	 * @param request AI 모델로 전송할 요청 객체
	 * @return AI 모델로부터의 응답
	 */
	TRes call(TReq request);

}
```

## StreamingModel {#_streamingmodel}

`StreamingModel` 인터페이스는 스트리밍 응답을 통해 AI 모델을 호출하기 위한 제네릭 API를 제공합니다. 요청 전송 및 스트리밍 응답 수신 과정을 추상화합니다. 이 인터페이스는 자바 제네릭을 사용하여 다양한 유형의 요청과 응답을 수용하므로, 여러 AI 모델 구현체 전반에 걸쳐 유연성과 적응성을 높여줍니다.

```java
public interface StreamingModel<TReq extends ModelRequest<?>, TResChunk extends ModelResponse<?>> {

	/**
	 * AI 모델에 대한 메서드 호출을 실행합니다.
	 * @param request AI 모델로 전송할 요청 객체
	 * @return AI 모델로부터의 스트리밍 응답
	 */
	Flux<TResChunk> stream(TReq request);

}
```

## ModelRequest {#_modelrequest}

`ModelRequest` 인터페이스는 AI 모델에 대한 요청을 나타냅니다. 지시사항 또는 입력(제네릭 타입 `T`)과 추가 모델 옵션을 포함하여 AI 모델과 상호작용하는 데 필요한 정보를 캡슐화합니다. 이는 AI 모델에 요청을 전송하는 표준화된 방법을 제공하여 필요한 모든 세부 정보가 누락 없이 포함되고 쉽게 관리될 수 있도록 합니다.

```java
public interface ModelRequest<T> {

	/**
	 * AI 모델에 필요한 지시사항 또는 입력을 조회합니다.
	 * @return AI 모델에 필요한 지시사항 또는 입력
	 */
	T getInstructions(); // required input

	/**
	 * AI 모델 상호작용을 위한 사용자 정의 가능한 옵션을 조회합니다.
	 * @return AI 모델 상호작용을 위한 사용자 정의 가능한 옵션
	 */
	ModelOptions getOptions();

}
```

## ModelOptions {#_modeloptions}

`ModelOptions` 인터페이스는 AI 모델 상호작용을 위해 사용자 정의할 수 있는 옵션을 나타냅니다. 이 마커 인터페이스(marker interface)를 통해 AI 모델의 동작과 출력에 영향을 줄 수 있는 다양한 설정 및 파라미터를 지정할 수 있습니다. 다양한 AI 시나리오에서 유연성과 적응성을 제공하도록 설계되어, 특정 요구사항에 맞춰 AI 모델을 세부 조정(fine-tuning)할 수 있도록 보장합니다.

```java
public interface ModelOptions {

}
```

## ModelResponse {#_modelresponse}

`ModelResponse` 인터페이스는 AI 모델로부터 수신한 응답을 나타냅니다. 이 인터페이스는 AI 모델에 의해 생성된 주요 결과 또는 결과 목록에 접근하는 메서드와 함께 응답 메타데이터를 제공합니다. AI 모델의 출력을 캡슐화하고 관리하기 위한 표준화된 방법으로 기능하여 생성된 정보를 쉽게 검색하고 처리할 수 있도록 돕습니다.

```java
public interface ModelResponse<T extends ModelResult<?>> {

	/**
	 * AI 모델의 결과를 조회합니다.
	 * @return AI 모델에 의해 생성된 결과
	 */
	T getResult();

	/**
	 * AI 모델에 의해 생성된 출력 목록을 조회합니다.
	 * @return 생성된 출력 목록
	 */
	List<T> getResults();

	/**
	 * AI 모델 응답과 연관된 응답 메타데이터를 조회합니다.
	 * @return 응답 메타데이터
	 */
	ResponseMetadata getMetadata();

}
```

## ModelResult {#_modelresult}

`ModelResult` 인터페이스는 AI 모델의 주요 출력과 이 결과에 연관된 메타데이터에 접근하는 메서드를 제공합니다. AI 모델이 생성한 출력을 처리하고 해석할 수 있는 표준화되고 포괄적인 방법을 제공하도록 설계되었습니다.

```java
public interface ModelResult<T> {

	/**
	 * AI 모델에 의해 생성된 출력을 조회합니다.
	 * @return AI 모델에 의해 생성된 출력
	 */
	T getOutput();

	/**
	 * AI 모델의 결과와 연관된 메타데이터를 조회합니다.
	 * @return 결과와 연관된 메타데이터
	 */
	ResultMetadata getMetadata();

}
```