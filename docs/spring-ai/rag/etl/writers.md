# Document Writers

## File {#_file}

`FileDocumentWriter` 是一个 `DocumentWriter` 实现，用于将 `Document` 对象列表的内容写入文件。

### 用法 {#_usage}

```java
@Component
class MyDocumentWriter {

    public void writeDocuments(List<Document> documents) {
        FileDocumentWriter writer = new FileDocumentWriter("output.txt", true, MetadataMode.ALL, false);
        writer.accept(documents);
    }
}
```

### 构造函数 {#_constructors}

`FileDocumentWriter` 提供了三个构造函数：

1. `FileDocumentWriter(String fileName)`
2. `FileDocumentWriter(String fileName, boolean withDocumentMarkers)`
3. `FileDocumentWriter(String fileName, boolean withDocumentMarkers, MetadataMode metadataMode, boolean append)`

### 形参 {#_parameters}

- `fileName`：要将文档写入的目标文件名称。
- `withDocumentMarkers`：是否在输出中包含文档标记（默认：false）。
- `metadataMode`：指定写入文件的文档内容（默认：MetadataMode.NONE）。
- `append`：若为 true，数据将写入文件末尾而不是开头（默认：false）。

### 行为 {#_behavior}

`FileDocumentWriter` 按以下方式处理文档：

1. 针对指定的文件名打开一个 FileWriter。
2. 针对输入列表中的每个文档：

   1. 如果 `withDocumentMarkers` 为 true，它会写入包含文档索引和页码的文档标记。
   2. 根据指定的 `metadataMode` 写入文档的格式化内容。

3. 所有文档写入完成后关闭文件。

### 文档标记 {#_document_markers}

当 `withDocumentMarkers` 设置为 true 时，写入器会按以下格式为每个文档包含标记：

```
### Doc: [index], pages:[start_page_number,end_page_number]
```

### 元数据处理 {#_metadata_handling}

写入器使用两个特定的元数据键：

- `page_number`：表示文档的起始页码。
- `end_page_number`：表示文档的结束页码。

这些键在写入文档标记时使用。

### 示例 {#_example}

```java
List<Document> documents = // 初始化文档
FileDocumentWriter writer = new FileDocumentWriter("output.txt", true, MetadataMode.ALL, true);
writer.accept(documents);
```

这会将所有文档写入 "output.txt"，包含文档标记，使用所有可用的元数据，并在文件已存在时追加内容。

### 注意事项 {#_notes}

- 写入器使用 `FileWriter`，因此会使用操作系统的默认字符编码写入文本文件。
- 如果在写入过程中发生错误，将抛出 `RuntimeException`，并将原始异常作为其原因。
- `metadataMode` 形参允许控制如何将现有元数据整合到写入的内容中。
- 该写入器对于调试或生成文档集合的可读输出特别有用。

## VectorStore {#_vectorstore}

提供与各种向量存储的集成。
完整列表请参阅 [Vector DB 文档](../vector-store/index.md)。