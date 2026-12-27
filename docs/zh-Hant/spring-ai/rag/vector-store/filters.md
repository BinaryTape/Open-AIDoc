---
title: "元資料篩選器"
---

# 元資料篩選器 {#_title}

本節說明可用於查詢結果的各種篩選器。

## 篩選器字串 {#_filter_string}

您可以將類似 SQL 的篩選運算式作為 `String` 傳遞至 `SearchRequest.Builder.filterExpression(String)`、`VectorStore.delete(String)`，或作為 RAG advisor 的 `FILTER_EXPRESSION` 參數。
`similaritySearch` 沒有 `String` 篩選器的多載，因此請建構一個 `SearchRequest`：

```java
List<Document> results = vectorStore.similaritySearch(SearchRequest.builder()
    .query("A story about a family")
    .filterExpression("genre == 'drama' && year >= 2020")
    .build());
```

請參考以下範例：

- `"country == 'BG'"`
- `"genre == 'drama' && year >= 2020"`
- `"genre in ['comedy', 'documentary', 'drama']"`
- `"genre not in ['comedy', 'documentary']"`
- `"(genre == 'drama' || genre == 'thriller') && year >= 2020"`
- `"not (year < 2020)"`
- `"author is not null"`

文字語法支援：

- 比較：`==`、`!=`、`>`、`>=`、`<` 和 `<=`。
- 清單成員判斷：`in […]`，以及 `nin […]` 或 `not in […]`。
- null 檢查：`is null` 和 `is not null`。
- 布林運算子：`&&`（`and`）、`||`（`or`）和 `not`，並使用圓括號進行分組。
- 值：單引號或雙引號包裹的字串、整數、小數以及 `true` 或 `false`。
  帶有 `L` 後綴的整數（例如 `1700000000000L`）為 `Long`，超過 `int` 範圍的整數也是如此。
- 鍵（Key）：純識別符號、帶點號的鍵（例如 `meta.country`）以及帶引號的鍵（例如 `'release-year'`）。

關鍵字接受大寫或小寫，例如 `AND` 或 `and`。

## Filter.Expression {#_filter_expression}

您可以使用提供流暢 API 的 `FilterExpressionBuilder` 來建立 `Filter.Expression` 的執行個體。
簡單範例如下：

```java
FilterExpressionBuilder b = new FilterExpressionBuilder();
Expression expression = b.eq("country", "BG").build();
```

您可以使用以下運算子建構複雜的運算式：

```text
EQUALS: '=='
GT: '>'
GE: '>='
LT: '<'
LE: '<='
NE: '!='
```

您可以使用以下運算子組合運算式：

```text
AND: 'AND' | 'and' | '&&';
OR: 'OR' | 'or' | '||';
```

請參考以下範例：

```java
Expression exp = b.and(b.eq("genre", "drama"), b.gte("year", 2020)).build();
```

您也可以使用以下運算子：

```text
IN: 'IN' | 'in';
NIN: 'NIN' | 'nin' | 'NOT IN' | 'not in';
NOT: 'NOT' | 'not';
```

請參考以下範例：

```java
Expression exp = b.and(b.in("genre", "drama", "documentary"), b.not(b.lt("year", 2020))).build();
```

您也可以使用以下運算子：

```text
IS: 'IS' | 'is';
NULL: 'NULL' | 'null';
NOT NULL: 'NOT NULL' | 'not null';
```

請參考以下範例：

```java
Expression nullYear = b.isNull("year").build();
Expression withYear = b.isNotNull("year").build();
```

::: info
`IS NULL` 與 `IS NOT NULL` 尚未在所有向量存儲庫中實作。
:::

使用 `group()` 將子運算式組合在一起，就像文字語法中使用圓括號一樣：

```java
Expression exp = b.and(
        b.group(b.or(b.eq("genre", "drama"), b.eq("genre", "thriller"))),
        b.gte("year", 2020)).build();
```

## 分割共用索引 {#_partitioning_a_shared_index}

單一向量存儲庫通常由許多邏輯文件群組共用——例如，一個索引包含多個客戶、專案或知識庫的內容。
`VectorStore` 會對整個索引進行操作，並根據相似度以及您提供的篩選器傳回或移除文件，因此篩選運算式就是用來選取您要操作的群組。

此方法是在寫入文件時為每份文件加上識別其所屬群組的元資料標記，然後在搜尋和刪除時套用相符的篩選器：

```java
// 寫入時，記錄文件所屬的群組。
Document document = new Document(content, Map.of("group", groupId));
vectorStore.add(List.of(document));

// 搜尋時，選取該群組中的文件。
List<Document> results = vectorStore.similaritySearch(SearchRequest.builder()
    .query(query)
    .filterExpression("group == '" + groupId + "'")
    .build());

// 依篩選器刪除時，鎖定相同的群組。
Filter.Expression scoped = new FilterExpressionBuilder().eq("group", groupId).build();
vectorStore.delete(scoped);
```

有幾種最佳實務可以保持群組之間的完全隔離：

- 在寫入時為每份文件新增識別元資料，以便日後始終可用於篩選。
- 在搜尋和刪除時一致地套用相應的篩選器，確保操作僅影響預期的群組。