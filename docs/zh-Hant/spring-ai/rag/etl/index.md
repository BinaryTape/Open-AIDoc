# ETL 管線

擷取、轉換與載入 (ETL) 架構是檢索增強生成 (RAG) 使用案例中資料處理的核心骨幹。

ETL 管線協調從原始資料來源到結構化向量儲存庫的流程，確保資料處於適合 AI 模型檢索的最佳格式。

RAG 使用案例是透過從資料主體中檢索相關資訊來增強生成模型的能力，以提高生成輸出的品質與相關性。

## API 概覽 {#_api_overview}

ETL 管線負責建立、轉換並儲存 `Document` 執行個體。

![Spring AI Message API](/spring-ai/spring-ai-document1-api.jpg)

`Document` 類別包含文字、元資料，以及可選的其他媒體類型（例如圖片、音訊與影片）。

ETL 管線有三個主要組建：

- 實作了 `Supplier<List<Document>>` 的 `DocumentReader`
- 實作了 `Function<List<Document>, List<Document>>` 的 `DocumentTransformer`
- 實作了 `Consumer<List<Document>>` 的 `DocumentWriter`

在 `DocumentReader` 的協助下，可以從 PDF、文字檔及其他文件類型建立 `Document` 類別的內容。

若要建構一個簡單的 ETL 管線，你可以將各種類型的執行個體串聯在一起。

![etl pipeline](/spring-ai/etl-pipeline.jpg)

假設我們有以下三種 ETL 類型的執行個體：

- `PagePdfDocumentReader`：`DocumentReader` 的實作
- `TokenTextSplitter`：`DocumentTransformer` 的實作
- `VectorStore`：`DocumentWriter` 的實作

若要執行將資料基本載入至向量資料庫以搭配檢索增強生成模式使用，可以使用以下 Java 函式樣式語法的程式碼：

```java
vectorStore.accept(tokenTextSplitter.apply(pdfReader.get()));
```

或者，你也可以使用在該領域中表達更自然的方法名稱：

```java
vectorStore.write(tokenTextSplitter.split(pdfReader.read()));
```

## ETL 介面 {#_etl_interfaces}

ETL 管線由以下介面與實作所組成。
詳細的 ETL 類別圖展示於 [ETL 類別圖](#etl-class-diagram) 章節中。

### DocumentReader {#_documentreader}

提供來自多種來源的文件來源。

```java
public interface DocumentReader extends Supplier<List<Document>> {

    default List<Document> read() {
		return get();
	}
}
```

### DocumentTransformer {#_documenttransformer}

作為處理工作流程的一部分，負責轉換一批文件。

```java
public interface DocumentTransformer extends Function<List<Document>, List<Document>> {

    default List<Document> transform(List<Document> transform) {
		return apply(transform);
	}
}
```

### DocumentWriter {#_documentwriter}

管理 ETL 流程的最後階段，為文件儲存做好準備。

```java
public interface DocumentWriter extends Consumer<List<Document>> {

    default void write(List<Document> documents) {
		accept(documents);
	}
}
```

### ETL 類別圖 {#etl-class-diagram}

以下類別圖展示了 ETL 介面與實作。

![etl class diagram](/spring-ai/etl-class-diagram.jpg)

## 本節內容 {#_in_this_section}

- [Transformers](./transformers.md)
- [Writers](./writers.md)