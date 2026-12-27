# 문서 삭제

Vector Store 인터페이스는 문서를 삭제하는 다양한 메서드를 제공하므로, 특정 문서 ID를 지정하거나 필터 표현식(filter expression)을 사용하여 데이터를 삭제할 수 있습니다.

## 문서 ID로 삭제 {#_delete_by_document_ids}

문서를 삭제하는 가장 간단한 방법은 문서 ID 목록을 전달하는 것입니다.

```java
void delete(List<String> idList);
```

이 메서드는 제공된 목록의 ID와 일치하는 모든 문서를 삭제합니다.
목록에 있는 ID가 저장소에 존재하지 않는 경우 해당 ID는 무시됩니다.

**사용 예시**

```java
// 문서 생성 및 추가
Document document = new Document("The World is Big",
    Map.of("country", "Netherlands"));
vectorStore.add(List.of(document));

// ID로 문서 삭제
vectorStore.delete(List.of(document.getId()));
```

## 필터 표현식으로 삭제 {#_delete_by_filter_expression}

더 복잡한 삭제 조건에는 필터 표현식을 사용할 수 있습니다.

```java
void delete(Filter.Expression filterExpression);
```

이 메서드는 삭제할 문서의 기준을 정의하는 `Filter.Expression` 객체를 받습니다.
메타데이터 프로퍼티를 기반으로 문서를 삭제해야 할 때 특히 유용합니다.

**사용 예시**

```java
// 서로 다른 메타데이터를 가진 테스트 문서 생성
Document bgDocument = new Document("The World is Big",
    Map.of("country", "Bulgaria"));
Document nlDocument = new Document("The World is Big",
    Map.of("country", "Netherlands"));

// 저장소에 문서 추가
vectorStore.add(List.of(bgDocument, nlDocument));

// 필터 표현식을 사용하여 불가리아 문서 삭제
Filter.Expression filterExpression = new Filter.Expression(
    Filter.ExpressionType.EQ,
    new Filter.Key("country"),
    new Filter.Value("Bulgaria")
);
vectorStore.delete(filterExpression);

// 검색을 통해 삭제 확인
SearchRequest request = SearchRequest.builder()
    .query("World")
    .filterExpression("country == 'Bulgaria'")
    .build();
List<Document> results = vectorStore.similaritySearch(request);
// 불가리아 문서가 삭제되었으므로 results는 비어 있습니다.
```

## 문자열 필터 표현식으로 삭제 {#_delete_by_string_filter_expression}

편의를 위해 문자열 기반 필터 표현식을 사용하여 문서를 삭제할 수도 있습니다.

```java
void delete(String filterExpression);
```

이 메서드는 전달된 문자열 필터를 내부적으로 `Filter.Expression` 객체로 변환합니다.
필터 조건이 문자열 형식으로 되어 있을 때 유용합니다.

**사용 예시**

```java
// 문서 생성 및 추가
Document bgDocument = new Document("The World is Big",
    Map.of("country", "Bulgaria"));
Document nlDocument = new Document("The World is Big",
    Map.of("country", "Netherlands"));
vectorStore.add(List.of(bgDocument, nlDocument));

// 문자열 필터를 사용하여 불가리아 문서 삭제
vectorStore.delete("country == 'Bulgaria'");

// 남아있는 문서 확인
SearchRequest request = SearchRequest.builder()
    .query("World")
    .topK(5)
    .build();
List<Document> results = vectorStore.similaritySearch(request);
// results에는 네덜란드 문서만 포함됩니다.
```

## 삭제 API 호출 시 오류 처리 {#_error_handling_when_calling_the_delete_api}

모든 삭제 메서드는 오류가 발생할 경우 예외를 던질 수 있습니다.

가장 좋은 방법은 삭제 작업을 try-catch 블록으로 감싸는 것입니다.

**사용 예시**

```java
try {
    vectorStore.delete("country == 'Bulgaria'");
}
catch (Exception  e) {
    logger.error("Invalid filter expression", e);
}
```

## 문서 버전 관리 사용 사례 {#_document_versioning_use_case}

일반적인 시나리오 중 하나는 이전 버전의 문서를 제거하면서 새 버전의 문서를 업로드해야 하는 문서 버전 관리입니다.
필터 표현식을 사용하여 이를 처리하는 방법은 다음과 같습니다.

**사용 예시**

```java
// 버전 메타데이터를 포함한 초기 문서(v1) 생성
Document documentV1 = new Document(
    "AI and Machine Learning Best Practices",
    Map.of(
        "docId", "AIML-001",
        "version", "1.0",
        "lastUpdated", "2024-01-01"
    )
);

// 벡터 저장소에 v1 추가
vectorStore.add(List.of(documentV1));

// 동일한 문서의 업데이트된 버전(v2) 생성
Document documentV2 = new Document(
    "AI and Machine Learning Best Practices - Updated",
    Map.of(
        "docId", "AIML-001",
        "version", "2.0",
        "lastUpdated", "2024-02-01"
    )
);

// 먼저 필터 표현식을 사용하여 이전 버전을 삭제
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

// 새 버전 추가
vectorStore.add(List.of(documentV2));

// v2만 존재하는지 확인
SearchRequest request = SearchRequest.builder()
    .query("AI and Machine Learning")
    .filterExpression("docId == 'AIML-001'")
    .build();
List<Document> results = vectorStore.similaritySearch(request);
// results에는 문서의 v2만 포함됩니다.
```

문자열 필터 표현식을 사용해도 동일한 작업을 수행할 수 있습니다.

**사용 예시**

```java
// 문자열 필터를 사용하여 이전 버전 삭제
vectorStore.delete("docId == 'AIML-001' AND version == '1.0'");

// 새 버전 추가
vectorStore.add(List.of(documentV2));
```

## 문서 삭제 시 성능 고려 사항 {#_performance_considerations_while_deleting_documents}

- 삭제할 문서를 정확히 알고 있는 경우 일반적으로 ID 목록으로 삭제하는 것이 더 빠릅니다.
- 필터 기반 삭제는 일치하는 문서를 찾기 위해 인덱스를 스캔해야 할 수 있으나, 이는 벡터 저장소의 구현 방식에 따라 다릅니다.
- 대규모 삭제 작업은 시스템에 과부하를 주지 않도록 배치(batch) 단위로 처리해야 합니다.
- ID를 먼저 조회하여 수집하기보다는 문서 프로퍼티를 기준으로 삭제할 때 필터 표현식을 사용하는 것을 고려하세요.