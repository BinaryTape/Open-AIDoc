---
title: "元数据筛选器"
---

# 元数据筛选器 {#_title}

本节介绍可用于针对查询结果进行筛选的各类筛选器。

## 筛选器字符串 {#_filter_string}

您可以将类似 SQL 的筛选表达式作为 `String` 传递给 `SearchRequest.Builder.filterExpression(String)`、`VectorStore.delete(String)`，或作为 RAG advisor 的 `FILTER_EXPRESSION` 参数。
`similaritySearch` 没有 `String` 筛选器重载，因此请构建一个 `SearchRequest`：

```java
List<Document> results = vectorStore.similaritySearch(SearchRequest.builder()
    .query("A story about a family")
    .filterExpression("genre == 'drama' && year >= 2020")
    .build());
```

参考以下示例：

- `"country == 'BG'"`
- `"genre == 'drama' && year >= 2020"`
- `"genre in ['comedy', 'documentary', 'drama']"`
- `"genre not in ['comedy', 'documentary']"`
- `"(genre == 'drama' || genre == 'thriller') && year >= 2020"`
- `"not (year < 2020)"`
- `"author is not null"`

文本语法支持：

- 比较运算符：`==`、`!=`、`>`、`>=`、`<` 和 `<=`。
- 列表成员关系：`in […]`，以及 `nin […]` 或 `not in […]`。
- null 检查：`is null` 和 `is not null`。
- 布尔运算符：`&&`（`and`）、`||`（`or`）和 `not`，使用圆括号进行分组。
- 值：单引号或双引号括起来的字符串、整数、小数以及 `true` 或 `false`。
  带有 `L` 后缀的整数（例如 `1700000000000L`）为 `Long`，超出 `int` 范围的整数亦同。
- 键：普通标识符、带点键（例如 `meta.country`）以及加引号的键（例如 `'release-year'`）。

关键字支持大写或小写，例如 `AND` 或 `and`。

## Filter.Expression {#_filter_expression}

您可以通过提供了 Fluent API 的 `FilterExpressionBuilder` 创建 `Filter.Expression` 实例。
简单示例如下：

```java
FilterExpressionBuilder b = new FilterExpressionBuilder();
Expression expression = b.eq("country", "BG").build();
```

您可以使用以下运算符构建复杂的表达式：

```text
EQUALS: '=='
GT: '>'
GE: '>='
LT: '<'
LE: '<='
NE: '!='
```

您可以使用以下运算符组合表达式：

```text
AND: 'AND' | 'and' | '&&';
OR: 'OR' | 'or' | '||';
```

参考以下示例：

```java
Expression exp = b.and(b.eq("genre", "drama"), b.gte("year", 2020)).build();
```

您还可以使用以下运算符：

```text
IN: 'IN' | 'in';
NIN: 'NIN' | 'nin' | 'NOT IN' | 'not in';
NOT: 'NOT' | 'not';
```

参考以下示例：

```java
Expression exp = b.and(b.in("genre", "drama", "documentary"), b.not(b.lt("year", 2020))).build();
```

您还可以使用以下运算符：

```text
IS: 'IS' | 'is';
NULL: 'NULL' | 'null';
NOT NULL: 'NOT NULL' | 'not null';
```

参考以下示例：

```java
Expression nullYear = b.isNull("year").build();
Expression withYear = b.isNotNull("year").build();
```

::: info
`IS NULL` 和 `IS NOT NULL` 尚未在所有向量存储中实现。
:::

使用 `group()` 将子表达式组合在一起，就像文本语法中使用圆括号一样：

```java
Expression exp = b.and(
        b.group(b.or(b.eq("genre", "drama"), b.eq("genre", "thriller"))),
        b.gte("year", 2020)).build();
```

## 划分共享索引 {#_partitioning_a_shared_index}

单个向量存储通常由许多文档逻辑组共享——例如，一个索引保存了来自多个客户、项目或知识库的内容。
`VectorStore` 在整个索引上执行操作，并根据相似度以及您提供的筛选器返回或删除文档，因此筛选表达式就是用于选定您希望处理的目标组的方式。

其方法是在写入文档时为其标记用于标识其所属组的元数据，然后在搜索和删除时应用匹配的筛选器：

```java
// 写入时，记录文档所属的组。
Document document = new Document(content, Map.of("group", groupId));
vectorStore.add(List.of(document));

// 搜索时，从该组中选择文档。
List<Document> results = vectorStore.similaritySearch(SearchRequest.builder()
    .query(query)
    .filterExpression("group == '" + groupId + "'")
    .build());

// 按筛选器删除时，以相同的组为目标。
Filter.Expression scoped = new FilterExpressionBuilder().eq("group", groupId).build();
vectorStore.delete(scoped);
```

以下做法有助于保持各组之间的清晰隔离：

- 在写入时为每个文档添加标识元数据，以便后续始终可用于筛选。
- 在搜索和删除操作中始终一致地应用对应的筛选器，以确保操作仅影响预期的组。