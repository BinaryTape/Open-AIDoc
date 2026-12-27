---
title: "메타데이터 필터"
---

# 메타데이터 필터 {#_title}

이 섹션에서는 쿼리 결과에 대해 사용할 수 있는 다양한 필터를 설명합니다.

## 필터 문자열 (Filter String) {#_filter_string}

SQL과 유사한 필터 표현식을 `String` 형태로 `SearchRequest.Builder.filterExpression(String)`, `VectorStore.delete(String)`에 전달하거나 RAG 어드바이저의 `FILTER_EXPRESSION` 매개변수로 전달할 수 있습니다.
`similaritySearch`에는 `String` 필터 오버로드가 없으므로 다음과 같이 `SearchRequest`를 빌드해야 합니다.

```java
List<Document> results = vectorStore.similaritySearch(SearchRequest.builder()
    .query("A story about a family")
    .filterExpression("genre == 'drama' && year >= 2020")
    .build());
```

다음 예제를 살펴보세요.

- `"country == 'BG'"`
- `"genre == 'drama' && year >= 2020"`
- `"genre in ['comedy', 'documentary', 'drama']"`
- `"genre not in ['comedy', 'documentary']"`
- `"(genre == 'drama' || genre == 'thriller') && year >= 2020"`
- `"not (year < 2020)"`
- `"author is not null"`

텍스트 구문에서 지원하는 항목은 다음과 같습니다.

- 비교 연산자: `==`, `!=`, `>`, `>=`, `<` 및 `<=`.
- 목록 포함 여부: `in […]`, 그리고 `nin […]` 또는 `not in […]`.
- Null 확인: `is null` 및 `is not null`.
- 불리언(Boolean) 연산자: `&&` (`and`), `||` (`or`), `not`, 그리고 그룹화를 위한 괄호.
- 값: 작은따옴표나 큰따옴표로 묶인 문자열, 정수, 소수 및 `true` 또는 `false`.
  `1700000000000L`과 같이 `L` 접미사가 붙은 정수나 `int` 범위를 초과하는 정수는 `Long`으로 처리됩니다.
- 키: 일반 식별자, `meta.country`와 같은 점 표기법 키, 그리고 `'release-year'`와 같이 따옴표로 묶인 키.

키워드는 `AND` 또는 `and`처럼 대소문자를 구분하지 않고 사용할 수 있습니다.

## Filter.Expression {#_filter_expression}

Fluent API를 제공하는 `FilterExpressionBuilder`를 사용하여 `Filter.Expression` 인스턴스를 생성할 수 있습니다.
간단한 예는 다음과 같습니다.

```java
FilterExpressionBuilder b = new FilterExpressionBuilder();
Expression expression = b.eq("country", "BG").build();
```

다음 연산자들을 사용하여 정교한 표현식을 구성할 수 있습니다.

```text
EQUALS: '=='
GT: '>'
GE: '>='
LT: '<'
LE: '<='
NE: '!='
```

다음 연산자들을 사용하여 표현식을 결합할 수 있습니다.

```text
AND: 'AND' | 'and' | '&&';
OR: 'OR' | 'or' | '||';
```

다음 예제를 살펴보세요.

```java
Expression exp = b.and(b.eq("genre", "drama"), b.gte("year", 2020)).build();
```

또한 다음 연산자들도 사용할 수 있습니다.

```text
IN: 'IN' | 'in';
NIN: 'NIN' | 'nin' | 'NOT IN' | 'not in';
NOT: 'NOT' | 'not';
```

다음 예제를 살펴보세요.

```java
Expression exp = b.and(b.in("genre", "drama", "documentary"), b.not(b.lt("year", 2020))).build();
```

또한 다음 연산자들도 사용할 수 있습니다.

```text
IS: 'IS' | 'is';
NULL: 'NULL' | 'null';
NOT NULL: 'NOT NULL' | 'not null';
```

다음 예제를 살펴보세요.

```java
Expression nullYear = b.isNull("year").build();
Expression withYear = b.isNotNull("year").build();
```

::: info
`IS NULL` 및 `IS NOT NULL`은 아직 모든 벡터 스토어에 구현되어 있지는 않습니다.
:::

텍스트 구문에서 괄호를 사용하는 것처럼, 하위 표현식을 하나로 묶으려면 `group()`을 사용합니다.

```java
Expression exp = b.and(
        b.group(b.or(b.eq("genre", "drama"), b.eq("genre", "thriller"))),
        b.gte("year", 2020)).build();
```

## 공유 인덱스 파티셔닝 {#_partitioning_a_shared_index}

단일 벡터 스토어는 여러 논리적 문서 그룹에서 공유되는 경우가 많습니다. 예를 들어 하나의 인덱스에 여러 고객, 프로젝트 또는 지식 베이스(knowledge base)의 콘텐츠가 함께 보관될 수 있습니다.
`VectorStore`는 전체 인덱스를 대상으로 동작하며 유사도와 제공된 필터를 기반으로 문서를 반환하거나 제거하므로, 필터 표현식을 통해 작업하려는 대상 그룹을 선택하게 됩니다.

이 방식은 각 문서를 저장할 때 해당 문서의 그룹을 식별하는 메타데이터를 태그로 지정한 다음, 검색 및 삭제 시 일치하는 필터를 적용하는 것입니다.

```java
// 저장할 때 문서가 속한 그룹을 기록합니다.
Document document = new Document(content, Map.of("group", groupId));
vectorStore.add(List.of(document));

// 검색할 때 해당 그룹의 문서를 선택합니다.
List<Document> results = vectorStore.similaritySearch(SearchRequest.builder()
    .query(query)
    .filterExpression("group == '" + groupId + "'")
    .build());

// 필터로 삭제할 때 동일한 그룹을 대상으로 지정합니다.
Filter.Expression scoped = new FilterExpressionBuilder().eq("group", groupId).build();
vectorStore.delete(scoped);
```

그룹을 깔끔하게 분리하여 유지하기 위한 몇 가지 권장 사례는 다음과 같습니다.

- 작성 시점에 모든 문서에 식별 메타데이터를 추가하여 나중에 항상 필터링에 사용할 수 있도록 합니다.
- 검색 및 삭제 시 해당 필터를 일관되게 적용하여 작업이 의도한 그룹에만 영향을 미치도록 합니다.