# 刪除文件

Vector Store 介面提供了多種刪除文件的方法，讓您可以透過指定的文件 ID 或使用篩選運算式來移除資料。

## 依文件 ID 刪除 {#_delete_by_document_ids}

刪除文件最簡單的方法是提供一份文件 ID 清單：

```java
void delete(List<String> idList);
```

此方法會移除 ID 與所提供清單相符的所有文件。
如果清單中的任何 ID 不存在於存放區中，該 ID 將會被忽略。

**使用範例**

```java
// 建立並新增文件
Document document = new Document("The World is Big",
    Map.of("country", "Netherlands"));
vectorStore.add(List.of(document));

// 依 ID 刪除文件
vectorStore.delete(List.of(document.getId()));
```

## 依篩選運算式刪除 {#_delete_by_filter_expression}

若要使用更複雜的刪除條件，您可以使用篩選運算式：

```java
void delete(Filter.Expression filterExpression);
```

此方法接受一個 `Filter.Expression` 物件，該物件定義了應刪除哪些文件的條件。
當您需要根據文件的元資料屬性進行刪除時，這特別有用。

**使用範例**

```java
// 建立具有不同元資料的測試文件
Document bgDocument = new Document("The World is Big",
    Map.of("country", "Bulgaria"));
Document nlDocument = new Document("The World is Big",
    Map.of("country", "Netherlands"));

// 將文件新增至存放區
vectorStore.add(List.of(bgDocument, nlDocument));

// 使用篩選運算式刪除來自保加利亞的文件
Filter.Expression filterExpression = new Filter.Expression(
    Filter.ExpressionType.EQ,
    new Filter.Key("country"),
    new Filter.Value("Bulgaria")
);
vectorStore.delete(filterExpression);

// 透過搜尋驗證刪除結果
SearchRequest request = SearchRequest.builder()
    .query("World")
    .filterExpression("country == 'Bulgaria'")
    .build();
List<Document> results = vectorStore.similaritySearch(request);
// results 將為空，因為保加利亞的文件已遭刪除
```

## 依字串篩選運算式刪除 {#_delete_by_string_filter_expression}

為了方便起見，您也可以使用基於字串的篩選運算式來刪除文件：

```java
void delete(String filterExpression);
```

此方法會在內部將提供的字串篩選條件轉換為 `Filter.Expression` 物件。
當您的篩選條件為字串格式時，這非常實用。

**使用範例**

```java
// 建立並新增文件
Document bgDocument = new Document("The World is Big",
    Map.of("country", "Bulgaria"));
Document nlDocument = new Document("The World is Big",
    Map.of("country", "Netherlands"));
vectorStore.add(List.of(bgDocument, nlDocument));

// 使用字串篩選器刪除保加利亞的文件
vectorStore.delete("country == 'Bulgaria'");

// 驗證剩餘的文件
SearchRequest request = SearchRequest.builder()
    .query("World")
    .topK(5)
    .build();
List<Document> results = vectorStore.similaritySearch(request);
// results 將僅包含荷蘭的文件
```

## 呼叫 Delete API 時的錯誤處理 {#_error_handling_when_calling_the_delete_api}

所有刪除方法在發生錯誤時都可能會擲出例外狀況：

最佳實務是將刪除操作包裝在 try-catch 區塊中：

**使用範例**

```java
try {
    vectorStore.delete("country == 'Bulgaria'");
}
catch (Exception  e) {
    logger.error("Invalid filter expression", e);
}
```

## 文件版本控制使用案例 {#_document_versioning_use_case}

常見的情境是管理文件版本，您需要在上傳新版本文件的同時移除舊版本。
以下說明如何使用篩選運算式處理此情況：

**使用範例**

```java
// 建立包含版本元資料的初始文件 (v1)
Document documentV1 = new Document(
    "AI and Machine Learning Best Practices",
    Map.of(
        "docId", "AIML-001",
        "version", "1.0",
        "lastUpdated", "2024-01-01"
    )
);

// 將 v1 新增至向量存放區
vectorStore.add(List.of(documentV1));

// 建立同一份文件的更新版本 (v2)
Document documentV2 = new Document(
    "AI and Machine Learning Best Practices - Updated",
    Map.of(
        "docId", "AIML-001",
        "version", "2.0",
        "lastUpdated", "2024-02-01"
    )
);

// 首先，使用篩選運算式刪除舊版本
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

// 新增新版本
vectorStore.add(List.of(documentV2));

// 驗證僅存在 v2
SearchRequest request = SearchRequest.builder()
    .query("AI and Machine Learning")
    .filterExpression("docId == 'AIML-001'")
    .build();
List<Document> results = vectorStore.similaritySearch(request);
// results 將僅包含該文件的 v2 版本
```

您也可以使用字串篩選運算式達成相同的目的：

**使用範例**

```java
// 使用字串篩選器刪除舊版本
vectorStore.delete("docId == 'AIML-001' AND version == '1.0'");

// 新增新版本
vectorStore.add(List.of(documentV2));
```

## 刪除文件時的效能考量 {#_performance_considerations_while_deleting_documents}

- 當您明確知道要移除哪些文件時，依 ID 清單刪除通常會更快。
- 基於篩選條件的刪除可能需要掃描索引以尋找相符的文件；不過，這取決於向量存放區的具體實作。
- 大規模的刪除操作應採批次處理，以避免系統不堪負荷。
- 根據文件屬性進行刪除時，建議考慮使用篩選運算式，而不是先收集 ID。