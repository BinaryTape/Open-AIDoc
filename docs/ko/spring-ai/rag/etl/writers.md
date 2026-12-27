# Document Writers

## File {#_file}

`FileDocumentWriter`는 `Document` 객체 목록의 내용을 파일에 작성하는 `DocumentWriter` 구현체입니다.

### 사용법 {#_usage}

```java
@Component
class MyDocumentWriter {

    public void writeDocuments(List<Document> documents) {
        FileDocumentWriter writer = new FileDocumentWriter("output.txt", true, MetadataMode.ALL, false);
        writer.accept(documents);
    }
}
```

### 생성자 {#_constructors}

`FileDocumentWriter`는 세 가지 생성자를 제공합니다:

1. `FileDocumentWriter(String fileName)`
2. `FileDocumentWriter(String fileName, boolean withDocumentMarkers)`
3. `FileDocumentWriter(String fileName, boolean withDocumentMarkers, MetadataMode metadataMode, boolean append)`

### 매개변수 {#_parameters}

- `fileName`: 문서를 작성할 파일의 이름입니다.
- `withDocumentMarkers`: 출력에 문서 마커(document marker)를 포함할지 여부입니다 (기본값: false).
- `metadataMode`: 파일에 작성할 문서 내용을 지정합니다 (기본값: MetadataMode.NONE).
- `append`: true인 경우 파일의 시작 부분이 아닌 파일 끝에 데이터를 추가합니다 (기본값: false).

### 동작 방식 {#_behavior}

`FileDocumentWriter`는 다음과 같이 문서를 처리합니다:

1. 지정된 파일 이름에 대해 FileWriter를 엽니다.
2. 입력 목록의 각 문서에 대해 다음을 수행합니다:

   1. `withDocumentMarkers`가 true이면 문서 인덱스와 페이지 번호를 포함하는 문서 마커를 작성합니다.
   2. 지정된 `metadataMode`를 기반으로 포맷팅된 문서 내용을 작성합니다.

3. 모든 문서가 작성된 후 파일을 닫습니다.

### 문서 마커 {#_document_markers}

`withDocumentMarkers`가 true로 설정되면, writer는 다음 형식으로 각 문서에 대한 마커를 포함합니다:

```
### Doc: [index], pages:[start_page_number,end_page_number]
```

### 메타데이터 처리 {#_metadata_handling}

이 writer는 다음과 같은 두 가지 특정 메타데이터 키를 사용합니다:

- `page_number`: 문서의 시작 페이지 번호를 나타냅니다.
- `end_page_number`: 문서의 끝 페이지 번호를 나타냅니다.

이 값들은 문서 마커를 작성할 때 사용됩니다.

### 예제 {#_example}

```java
List<Document> documents = // 문서 초기화
FileDocumentWriter writer = new FileDocumentWriter("output.txt", true, MetadataMode.ALL, true);
writer.accept(documents);
```

이렇게 하면 문서 마커를 포함하고, 사용 가능한 모든 메타데이터를 사용하여 모든 문서를 "output.txt"에 작성하며, 파일이 이미 존재하는 경우 파일 끝에 덧붙여 작성합니다.

### 참고 사항 {#_notes}

- 이 writer는 `FileWriter`를 사용하므로 운영체제의 기본 문자 인코딩으로 텍스트 파일을 작성합니다.
- 작성 중에 오류가 발생하면 원본 예외를 원인(cause)으로 하는 `RuntimeException`이 발생합니다.
- `metadataMode` 매개변수를 사용하면 기존 메타데이터가 작성되는 내용에 통합되는 방식을 제어할 수 있습니다.
- 이 writer는 디버깅을 수행하거나 문서 컬렉션에서 사람이 읽을 수 있는 출력을 생성할 때 특히 유용합니다.

## VectorStore {#_vectorstore}

다양한 벡터 저장소와의 연동을 제공합니다.
전체 목록은 [Vector DB 문서](../vector-store/index.md)를 참조하세요.