# 删除文档

Vector Store 接口提供了多种删除文档的方法，允许您通过特定的文档 ID 或使用筛选表达式来移除数据。

## 按文档 ID 删除 {#_delete_by_document_ids}

删除文档最简单的方法是提供文档 ID 列表：

```java
void delete(List<String> idList);
```

此方法会删除 ID 与所提供列表中匹配的所有文档。
如果列表中存在存储中不存在的 ID，该 ID 将被忽略。

**用法示例**

```java
// 创建并添加文档
Document document = new Document("The World is Big",
    Map.of("country", "Netherlands"));
vectorStore.add(List.of(document));

// 按 ID 删除文档
vectorStore.delete(List.of(document.getId()));
```

## 按筛选表达式删除 {#_delete_by_filter_expression}

对于更复杂的删除条件，您可以使用筛选表达式：

```java
void delete(Filter.Expression filterExpression);
```

此方法接收一个 `Filter.Expression` 对象，该对象定义了应删除哪些文档的条件。
当您需要根据文档的元数据属性删除文档时，此方法尤其有用。

**用法示例**

```java
// 创建包含不同元数据的测试文档
Document bgDocument = new Document("The World is Big",
    Map.of("country", "Bulgaria"));
Document nlDocument = new Document("The World is Big",
    Map.of("country", "Netherlands"));

// 将文档添加到存储
vectorStore.add(List.of(bgDocument, nlDocument));

// 使用筛选表达式删除来自保加利亚的文档
Filter.Expression filterExpression = new Filter.Expression(
    Filter.ExpressionType.EQ,
    new Filter.Key("country"),
    new Filter.Value("Bulgaria")
);
vectorStore.delete(filterExpression);

// 通过搜索验证删除
SearchRequest request = SearchRequest.builder()
    .query("World")
    .filterExpression("country == 'Bulgaria'")
    .build();
List<Document> results = vectorStore.similaritySearch(request);
// 结果将为空，因为保加利亚的文档已被删除
```

## 按字符串筛选表达式删除 {#_delete_by_string_filter_expression}

为方便起见，您还可以使用基于字符串的筛选表达式来删除文档：

```java
void delete(String filterExpression);
```

该方法会在内部将提供的字符串筛选条件转换为 `Filter.Expression` 对象。
当您拥有字符串格式的筛选条件时，这非常有用。

**用法示例**

```java
// 创建并添加文档
Document bgDocument = new Document("The World is Big",
    Map.of("country", "Bulgaria"));
Document nlDocument = new Document("The World is Big",
    Map.of("country", "Netherlands"));
vectorStore.add(List.of(bgDocument, nlDocument));

// 使用字符串筛选器删除保加利亚文档
vectorStore.delete("country == 'Bulgaria'");

// 验证剩余文档
SearchRequest request = SearchRequest.builder()
    .query("World")
    .topK(5)
    .build();
List<Document> results = vectorStore.similaritySearch(request);
// 结果中将仅包含荷兰文档
```

## 调用删除 API 时的错误处理 {#_error_handling_when_calling_the_delete_api}

发生错误时，所有删除方法都可能会抛出异常：

最佳做法是将删除操作包装在 try-catch 块中：

**用法示例**

```java
try {
    vectorStore.delete("country == 'Bulgaria'");
}
catch (Exception  e) {
    logger.error("Invalid filter expression", e);
}
```

## 文档版本控制用例 {#_document_versioning_use_case}

一种常见的场景是管理文档版本，在此场景中，您需要在上传文档新版本的同时移除旧版本。
以下说明如何使用筛选表达式处理此情况：

**用法示例**

```java
// 创建包含版本元数据的初始文档 (v1)
Document documentV1 = new Document(
    "AI and Machine Learning Best Practices",
    Map.of(
        "docId", "AIML-001",
        "version", "1.0",
        "lastUpdated", "2024-01-01"
    )
);

// 将 v1 添加到向量存储
vectorStore.add(List.of(documentV1));

// 创建同一文档的更新版本 (v2)
Document documentV2 = new Document(
    "AI and Machine Learning Best Practices - Updated",
    Map.of(
        "docId", "AIML-001",
        "version", "2.0",
        "lastUpdated", "2024-02-01"
    )
);

// 首先，使用筛选表达式删除旧版本
Filter.Expression deleteOldVersion = new Filter.Expression(
    Filter.ExpressionType.AND,
    new Filter.Expression(
        Filter.ExpressionType.EQ,
        new Filter.Key("docId"),
        new Filter.Value("AIML-001")
    ),
    new Filter.Expression(
        Filter.ExpressionType.EQ,
        new Filter.Key("version"),
        new Filter.Value("1.0")
    )
);
vectorStore.delete(deleteOldVersion);

// 添加新版本
vectorStore.add(List.of(documentV2));

// 验证仅存在 v2
SearchRequest request = SearchRequest.builder()
    .query("AI and Machine Learning")
    .filterExpression("docId == 'AIML-001'")
    .build();
List<Document> results = vectorStore.similaritySearch(request);
// 结果将仅包含该文档的 v2 版本
```

您还可以使用字符串筛选表达式实现相同的操作：

**用法示例**

```java
// 使用字符串筛选器删除旧版本
vectorStore.delete("docId == 'AIML-001' AND version == '1.0'");

// 添加新版本
vectorStore.add(List.of(documentV2));
```

## 删除文档时的性能考量 {#_performance_considerations_while_deleting_documents}

- 如果明确知道要移除哪些文档，按 ID 列表删除通常更快。
- 基于筛选器的删除可能需要扫描索引以查找匹配的文档；不过，这取决于具体的向量存储实现。
- 大规模删除操作应当分批处理，以避免系统不堪重负。
- 当基于文档属性进行删除时，建议使用筛选表达式，而不是先收集 ID。