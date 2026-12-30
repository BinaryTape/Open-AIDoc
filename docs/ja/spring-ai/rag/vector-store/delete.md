# ドキュメントの削除

Vector Store インターフェースはドキュメントを削除するための複数のメソッドを提供しており、特定のドキュメントIDまたはフィルター式（Filter Expression）のいずれかを使用してデータを削除できます。

## ドキュメントIDによる削除 {#_delete_by_document_ids}

ドキュメントを削除する最も簡単な方法は、ドキュメントIDのリストを指定することです。

```java
void delete(List<String> idList);
```

このメソッドは、指定されたリスト内のIDと一致するすべてのドキュメントを削除します。
リスト内のIDがストアに存在しない場合は無視されます。

**使用例**

```java
// ドキュメントを作成して追加
Document document = new Document("The World is Big",
    Map.of("country", "Netherlands"));
vectorStore.add(List.of(document));

// IDによってドキュメントを削除
vectorStore.delete(List.of(document.getId()));
```

## フィルター式による削除 {#_delete_by_filter_expression}

より複雑な削除条件には、フィルター式を使用できます。

```java
void delete(Filter.Expression filterExpression);
```

このメソッドは、どのドキュメントを削除するかという条件を定義する `Filter.Expression` オブジェクトを受け取ります。
メタデータプロパティに基づいてドキュメントを削除する必要がある場合に特に便利です。

**使用例**

```java
// 異なるメタデータを持つテスト用ドキュメントを作成
Document bgDocument = new Document("The World is Big",
    Map.of("country", "Bulgaria"));
Document nlDocument = new Document("The World is Big",
    Map.of("country", "Netherlands"));

// ストアにドキュメントを追加
vectorStore.add(List.of(bgDocument, nlDocument));

// フィルター式を使用してブルガリアのドキュメントを削除
Filter.Expression filterExpression = new Filter.Expression(
    Filter.ExpressionType.EQ,
    new Filter.Key("country"),
    new Filter.Value("Bulgaria")
);
vectorStore.delete(filterExpression);

// 検索で削除を確認
SearchRequest request = SearchRequest.builder()
    .query("World")
    .filterExpression("country == 'Bulgaria'")
    .build();
List<Document> results = vectorStore.similaritySearch(request);
// ブルガリアのドキュメントは削除されたため、resultsは空になります
```

## 文字列フィルター式による削除 {#_delete_by_string_filter_expression}

利便性の向上として、文字列ベースのフィルター式を使用してドキュメントを削除することもできます。

```java
void delete(String filterExpression);
```

このメソッドは、指定された文字列フィルターを内部で `Filter.Expression` オブジェクトに変換します。
文字列形式のフィルター条件がある場合に便利です。

**使用例**

```java
// ドキュメントを作成して追加
Document bgDocument = new Document("The World is Big",
    Map.of("country", "Bulgaria"));
Document nlDocument = new Document("The World is Big",
    Map.of("country", "Netherlands"));
vectorStore.add(List.of(bgDocument, nlDocument));

// 文字列フィルターを使用してブルガリアのドキュメントを削除
vectorStore.delete("country == 'Bulgaria'");

// 残っているドキュメントを確認
SearchRequest request = SearchRequest.builder()
    .query("World")
    .topK(5)
    .build();
List<Document> results = vectorStore.similaritySearch(request);
// resultsにはオランダのドキュメントのみが含まれます
```

## 削除API呼び出し時のエラーハンドリング {#_error_handling_when_calling_the_delete_api}

すべての削除メソッドは、エラー発生時に例外をスローする可能性があります。

ベストプラクティスは、削除操作を try-catch ブロックで囲むことです。

**使用例**

```java
try {
    vectorStore.delete("country == 'Bulgaria'");
}
catch (Exception  e) {
    logger.error("Invalid filter expression", e);
}
```

## ドキュメントのバージョニングのユースケース {#_document_versioning_use_case}

一般的なシナリオとして、古いバージョンを削除しながら新しいバージョンのドキュメントをアップロードするような、ドキュメントのバージョン管理があります。
フィルター式を使用してこれを処理する方法は以下のとおりです。

**使用例**

```java
// バージョンメタデータを持つ初期ドキュメント (v1) を作成
Document documentV1 = new Document(
    "AI and Machine Learning Best Practices",
    Map.of(
        "docId", "AIML-001",
        "version", "1.0",
        "lastUpdated", "2024-01-01"
    )
);

// ベクターストアにv1を追加
vectorStore.add(List.of(documentV1));

// 同じドキュメントの更新バージョン (v2) を作成
Document documentV2 = new Document(
    "AI and Machine Learning Best Practices - Updated",
    Map.of(
        "docId", "AIML-001",
        "version", "2.0",
        "lastUpdated", "2024-02-01"
    )
);

// まず、フィルター式を使用して古いバージョンを削除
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

// 新しいバージョンを追加
vectorStore.add(List.of(documentV2));

// v2のみが存在することを確認
SearchRequest request = SearchRequest.builder()
    .query("AI and Machine Learning")
    .filterExpression("docId == 'AIML-001'")
    .build();
List<Document> results = vectorStore.similaritySearch(request);
// resultsにはドキュメントのv2のみが含まれます
```

文字列フィルター式を使用しても同様のことを行えます。

**使用例**

```java
// 文字列フィルターを使用して古いバージョンを削除
vectorStore.delete("docId == 'AIML-001' AND version == '1.0'");

// 新しいバージョンを追加
vectorStore.add(List.of(documentV2));
```

## ドキュメント削除時のパフォーマンスに関する考慮事項 {#_performance_considerations_while_deleting_documents}

- 削除するドキュメントが明確に分かっている場合は、IDリストによる削除の方が一般的に高速です。
- フィルターベースの削除では、一致するドキュメントを見つけるためにインデックスのスキャンが必要になる場合がありますが、これはベクターストアの実装に依存します。
- システムへの過度な負荷を避けるため、大規模な削除操作はバッチ処理で行う必要があります。
- 事前にIDを収集するのではなく、ドキュメントのプロパティに基づいて削除する場合は、フィルター式の使用を検討してください。