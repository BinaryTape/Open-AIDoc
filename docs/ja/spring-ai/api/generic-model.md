---
title: "Generic Model API"
---

# Generic Model API {#_title}

すべてのAIモデルの基盤を提供するために、Generic Model APIが作成されました。
これにより、共通のパターンに従うことで、新しいAIモデルのサポートをSpring AIへ簡単に追加（コントリビュート）できるようになります。
以下のセクションでは、このAPIについて詳しく説明します。

## クラス図 {#_class_diagram}

![spring ai generic model api](/spring-ai/spring-ai-generic-model-api.jpg)

## Model {#_model}

`Model` インターフェースは、AIモデルを呼び出すための汎用APIを提供します。リクエストの送信とレスポンスの受信プロセスを抽象化することで、さまざまなタイプのAIモデルとのやり取りを処理できるように設計されています。このインターフェースはJavaのジェネリクスを使用してさまざまなタイプのリクエストとレスポンスに対応し、異なるAIモデルの実装間での柔軟性と適応性を高めています。

このインターフェースは以下のように定義されています。

```java
public interface Model<TReq extends ModelRequest<?>, TRes extends ModelResponse<?>> {

	/**
	 * AIモデルへのメソッド呼び出しを実行します。
	 * @param request AIモデルに送信されるリクエストオブジェクト
	 * @return AIモデルからのレスポンス
	 */
	TRes call(TReq request);

}
```

## StreamingModel {#_streamingmodel}

`StreamingModel` インターフェースは、ストリーミングレスポンスを使用してAIモデルを呼び出すための汎用APIを提供します。リクエストの送信とストリーミングレスポンスの受信プロセスを抽象化します。このインターフェースはJavaのジェネリクスを使用してさまざまなタイプのリクエストとレスポンスに対応し、異なるAIモデルの実装間での柔軟性と適応性を高めています。

```java
public interface StreamingModel<TReq extends ModelRequest<?>, TResChunk extends ModelResponse<?>> {

	/**
	 * AIモデルへのメソッド呼び出しを実行します。
	 * @param request AIモデルに送信されるリクエストオブジェクト
	 * @return AIモデルからのストリーミングレスポンス
	 */
	Flux<TResChunk> stream(TReq request);

}
```

## ModelRequest {#_modelrequest}

`ModelRequest` インターフェースは、AIモデルへのリクエストを表します。指示や入力（ジェネリック型 `T`）および追加のモデルオプションなど、AIモデルとやり取りするために必要な情報をカプセル化します。AIモデルにリクエストを送信するための標準化された方法を提供し、必要なすべての詳細が含まれ、簡単に管理できるようにします。

```java
public interface ModelRequest<T> {

	/**
	 * AIモデルが必要とする指示または入力を取得します。
	 * @return AIモデルが必要とする指示または入力
	 */
	T getInstructions(); // 必須の入力

	/**
	 * AIモデルのインタラクション向けにカスタマイズ可能なオプションを取得します。
	 * @return AIモデルのインタラクション向けにカスタマイズ可能なオプション
	 */
	ModelOptions getOptions();

}
```

## ModelOptions {#_modeloptions}

`ModelOptions` インターフェースは、AIモデルとのやり取りにおけるカスタマイズ可能なオプションを表します。このマーカーインターフェースにより、AIモデルの動作や出力に影響を与えるさまざまな設定やパラメータを指定できます。さまざまなAIシナリオにおいて柔軟性と適応性を提供し、特定の要件に応じてAIモデルを微調整できるように設計されています。

```java
public interface ModelOptions {

}
```

## ModelResponse {#_modelresponse}

`ModelResponse` インターフェースは、AIモデルから受信したレスポンスを表します。このインターフェースは、AIモデルによって生成されたメインの結果または結果のリストにアクセスするためのメソッドと、レスポンスのメタデータを提供します。AIモデルからの出力をカプセル化して管理するための標準化された方法として機能し、生成された情報を簡単に取得および処理できるようにします。

```java
public interface ModelResponse<T extends ModelResult<?>> {

	/**
	 * AIモデルの結果を取得します。
	 * @return AIモデルによって生成された結果
	 */
	T getResult();

	/**
	 * AIモデルによって生成された出力のリストを取得します。
	 * @return 生成された出力のリスト
	 */
	List<T> getResults();

	/**
	 * AIモデルのレスポンスに関連付けられたレスポンスメタデータを取得します。
	 * @return レスポンスメタデータ
	 */
	ResponseMetadata getMetadata();

}
```

## ModelResult {#_modelresult}

`ModelResult` インターフェースは、AIモデルのメインの出力と、この結果に関連付けられたメタデータにアクセスするためのメソッドを提供します。AIモデルによって生成された出力を処理および解釈するための、標準化された包括的な方法を提供するように設計されています。

```java
public interface ModelResult<T> {

	/**
	 * AIモデルによって生成された出力を取得します。
	 * @return AIモデルによって生成された出力
	 */
	T getOutput();

	/**
	 * AIモデルの結果に関連付けられたメタデータを取得します。
	 * @return 結果に関連付けられたメタデータ
	 */
	ResultMetadata getMetadata();

}
```