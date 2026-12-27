# ETL 流水线

抽取、转换和加载（ETL）框架是检索增强生成（RAG）用例中数据处理的核心支柱。

ETL 流水线编排了从原始数据源到结构化向量存储的数据流，确保数据以最适合 AI 模型检索的最佳格式呈现。

RAG 用例通过从数据集中检索相关信息来增强生成模型的能力，从而提升生成输出的质量与相关性。

## API 概览 {#_api_overview}

ETL 流水线负责创建、转换和存储 `Document` 实例。

![Spring AI Message API](/spring-ai/spring-ai-document1-api.jpg)

`Document` 类包含文本、元数据，以及图像、音频和视频等可选的附加媒体类型。

ETL 流水线包含三个主要组件：

- 实现 `Supplier<List<Document>>` 的 `DocumentReader`
- 实现 `Function<List<Document>, List<Document>>` 的 `DocumentTransformer`
- 实现 `Consumer<List<Document>>` 的 `DocumentWriter`

借助 `DocumentReader`，可以从 PDF、文本文件及其他文档类型中创建 `Document` 类内容。

要构建一个简单的 ETL 流水线，可以将每种类型的一个实例串联在一起。

![etl pipeline](/spring-ai/etl-pipeline.jpg)

假设我们拥有以下三种 ETL 类型的实例：

- `PagePdfDocumentReader`：`DocumentReader` 的一个实现
- `TokenTextSplitter`：`DocumentTransformer` 的一个实现
- `VectorStore`：`DocumentWriter` 的一个实现

若要执行将数据加载到向量数据库的基本操作以配合检索增强生成模式使用，可以使用以下 Java 函数式风格语法的代码：

```java
vectorStore.accept(tokenTextSplitter.apply(pdfReader.get()));
```

或者，也可以使用更符合领域自然表达的方法名：

```java
vectorStore.write(tokenTextSplitter.split(pdfReader.read()));
```

## ETL 接口 {#_etl_interfaces}

ETL 流水线由以下接口和实现组成。
详细的 ETL 类图参见 [ETL 类图](#etl-class-diagram) 部分。

### DocumentReader {#_documentreader}

提供来自不同来源的文档源。

```java
public interface DocumentReader extends Supplier<List<Document>> {

    default List<Document> read() {
		return get();
	}
}
```

### DocumentTransformer {#_documenttransformer}

作为处理工作流的一部分，对一批文档进行转换。

```java
public interface DocumentTransformer extends Function<List<Document>, List<Document>> {

    default List<Document> transform(List<Document> transform) {
		return apply(transform);
	}
}
```

### DocumentWriter {#_documentwriter}

管理 ETL 过程的最终阶段，准备将文档进行存储。

```java
public interface DocumentWriter extends Consumer<List<Document>> {

    default void write(List<Document> documents) {
		accept(documents);
	}
}
```

### ETL 类图 {#etl-class-diagram}

以下类图展示了 ETL 接口与实现。

![etl class diagram](/spring-ai/etl-class-diagram.jpg)

## 本节内容 {#_in_this_section}

- [Transformers](./transformers.md)
- [Writers](./writers.md)