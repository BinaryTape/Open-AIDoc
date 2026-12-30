---
title: "メタデータフィルター"
---

# メタデータフィルター {#_title}

このセクションでは、クエリの結果に対して使用できるさまざまなフィルターについて説明します。

## フィルター文字列 {#_filter_string}

SQL ライクなフィルター式を `String` として `SearchRequest.Builder.filterExpression(String)` や `VectorStore.delete(String)` に渡すことや、RAG アドバイザーの `FILTER_EXPRESSION` パラメーターとして渡すことができます。
`similaritySearch` には `String` フィルターのオーバーロードがないため、`SearchRequest` を構築します。

```java
List<Document> results = vectorStore.similaritySearch(SearchRequest.builder()
    .query("A story about a family")
    .filterExpression("genre == 'drama' && year >= 2020")
    .build());
```

以下の例を参考にしてください。

- `"country == 'BG'"`
- `"genre == 'drama' && year >= 2020"`
- `"genre in ['comedy', 'documentary', 'drama']"`
- `"genre not in ['comedy', 'documentary']"`
- `"(genre == 'drama' || genre == 'thriller') && year >= 2020"`
- `"not (year < 2020)"`
- `"author is not null"`

テキスト構文は以下をサポートしています。

- 比較: `==`、`!=`、`>`、`>=`、`<`、`<=`。
- リスト所属: `in […]`、および `nin […]` または `not in […]`。
- Null チェック: `is null` および `is not null`。
- 論理演算子: グループ化のための丸括弧を含む `&&` (`and`)、`||` (`or`)、`not`。
- 値: シングルクォートまたはダブルクォートで囲まれた文字列、整数、小数、および `true` または `false`。
  `1700000000000L` のようにサフィックス `L` を持つ整数は `Long` であり、`int` に収まらない大きな整数も同様です。
- キー: 単純な識別子、`meta.country` のようなドット区切りのキー、`’release-year'` のようなクォートされたキー。

キーワードは大文字と小文字のどちらでも受け入れられます（例: `AND` や `and`）。

## Filter.Expression {#_filter_expression}

fluent API を提供する `FilterExpressionBuilder` を使用して、`Filter.Expression` のインスタンスを作成できます。
簡単な例を以下に示します。

```java
FilterExpressionBuilder b = new FilterExpressionBuilder();
Expression expression = b.eq("country", "BG").build();
```

以下の演算子を使用して、高度な式を構築できます。

```text
EQUALS: '=='
GT: '>'
GE: '>='
LT: '<'
LE: '<='
NE: '!='
```

以下の演算子を使用して、式を組み合わせることができます。

```text
AND: 'AND' | 'and' | '&&';
OR: 'OR' | 'or' | '||';
```

次の例を参考にしてください。

```java
Expression exp = b.and(b.eq("genre", "drama"), b.gte("year", 2020)).build();
```

以下の演算子も使用できます。

```text
IN: 'IN' | 'in';
NIN: 'NIN' | 'nin' | 'NOT IN' | 'not in';
NOT: 'NOT' | 'not';
```

次の例を参考にしてください。

```java
Expression exp = b.and(b.in("genre", "drama", "documentary"), b.not(b.lt("year", 2020))).build();
```

以下の演算子も使用できます。

```text
IS: 'IS' | 'is';
NULL: 'NULL' | 'null';
NOT NULL: 'NOT NULL' | 'not null';
```

次の例を参考にしてください。

```java
Expression nullYear = b.isNull("year").build();
Expression withYear = b.isNotNull("year").build();
```

::: info
`IS NULL` および `IS NOT NULL` は、まだすべてのベクターストアで実装されているわけではありません。
:::

テキスト構文の丸括弧と同様に、サブ式をまとめるには `group()` を使用します。

```java
Expression exp = b.and(
        b.group(b.or(b.eq("genre", "drama"), b.eq("genre", "thriller"))),
        b.gte("year", 2020)).build();
```

## 共有インデックスのパーティショニング {#_partitioning_a_shared_index}

単一のベクターストアは、ドキュメントの多くの論理グループによって共有されることがよくあります（例えば、複数の顧客、プロジェクト、またはナレッジベースのコンテンツを保持する 1 つのインデックスなど）。
`VectorStore` はインデックス全体に対して動作し、類似度と指定されたフィルターに基づいてドキュメントを返したり削除したりするため、操作対象のグループを選択するのがフィルター式です。

このアプローチでは、書き込み時に各ドキュメントにそのグループを識別するメタデータを付与し、検索時および削除時に一致するフィルターを適用します。

```java
// 書き込み時に、ドキュメントが属するグループを記録します。
Document document = new Document(content, Map.of("group", groupId));
vectorStore.add(List.of(document));

// 検索時に、そのグループのドキュメントを選択します。
List<Document> results = vectorStore.similaritySearch(SearchRequest.builder()
    .query(query)
    .filterExpression("group == '" + groupId + "'")
    .build());

// フィルターで削除する場合、同じグループを対象にします。
Filter.Expression scoped = new FilterExpressionBuilder().eq("group", groupId).build();
vectorStore.delete(scoped);
```

グループを明確に分離しておくためのいくつかのプラクティスがあります。

- 書き込み時にすべてのドキュメントに識別用メタデータを追加し、後からいつでもフィルターできるようにします。
- 操作が意図したグループにのみ影響するように、検索および削除時に対応するフィルターを一貫して適用します。