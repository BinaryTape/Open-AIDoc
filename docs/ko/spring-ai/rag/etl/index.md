# ETL 파이프라인 (ETL Pipeline)

추출, 변환, 적재(ETL, Extract, Transform, and Load) 프레임워크는 검색 증강 생성(RAG, Retrieval Augmented Generation) 유스케이스에서 데이터 처리의 근간 역할을 합니다.

ETL 파이프라인은 원시 데이터 소스에서 구조화된 벡터 저장소(vector store)로의 흐름을 조율하여, AI 모델이 검색하기에 최적화된 형식으로 데이터를 준비하도록 보장합니다.

RAG 유스케이스는 데이터 집합에서 관련 정보를 검색하여 생성 모델의 역량을 보강함으로써, 생성된 결과물의 품질과 관련성을 향상시키는 것입니다.

## API 개요 {#_api_overview}

ETL 파이프라인은 `Document` 인스턴스를 생성, 변환 및 저장합니다.

![Spring AI Message API](/spring-ai/spring-ai-document1-api.jpg)

`Document` 클래스는 텍스트, 메타데이터, 그리고 선택적으로 이미지, 오디오, 비디오와 같은 추가 미디어 타입을 포함합니다.

ETL 파이프라인에는 다음과 같은 세 가지 주요 컴포넌트가 있습니다.

- `Supplier<List<Document>>`를 구현하는 `DocumentReader`
- `Function<List<Document>, List<Document>>`를 구현하는 `DocumentTransformer`
- `Consumer<List<Document>>`를 구현하는 `DocumentWriter`

`Document` 클래스의 콘텐츠는 `DocumentReader`의 도움을 받아 PDF, 텍스트 파일 및 기타 문서 유형으로부터 생성됩니다.

간단한 ETL 파이프라인을 구축하려면 각 유형의 인스턴스를 서로 체이닝(연결)하면 됩니다.

![etl pipeline](/spring-ai/etl-pipeline.jpg)

이 세 가지 ETL 유형의 인스턴스가 다음과 같이 준비되어 있다고 가정해 보겠습니다.

- `DocumentReader` 구현체인 `PagePdfDocumentReader`
- `DocumentTransformer` 구현체인 `TokenTextSplitter`
- `DocumentWriter` 구현체인 `VectorStore`

검색 증강 생성 패턴과 함께 사용하기 위해 벡터 데이터베이스로의 기본적인 데이터 로드를 수행하려면, Java 함수형 스타일 구문인 다음 코드를 사용합니다.

```java
vectorStore.accept(tokenTextSplitter.apply(pdfReader.get()));
```

또는 해당 도메인을 보다 자연스럽게 표현하는 메서드 이름을 사용할 수도 있습니다.

```java
vectorStore.write(tokenTextSplitter.split(pdfReader.read()));
```

## ETL 인터페이스 {#_etl_interfaces}

ETL 파이프라인은 다음과 같은 인터페이스와 구현체로 구성됩니다.
자세한 ETL 클래스 다이어그램은 [ETL 클래스 다이어그램](#etl-class-diagram) 섹션에 나와 있습니다.

### DocumentReader {#_documentreader}

다양한 출처로부터 문서를 읽어오는 소스를 제공합니다.

```java
public interface DocumentReader extends Supplier<List<Document>> {

    default List<Document> read() {
		return get();
	}
}
```

### DocumentTransformer {#_documenttransformer}

처리 워크플로의 일부로서 여러 문서를 일괄 변환(Transform)합니다.

```java
public interface DocumentTransformer extends Function<List<Document>, List<Document>> {

    default List<Document> transform(List<Document> transform) {
		return apply(transform);
	}
}
```

### DocumentWriter {#_documentwriter}

문서를 저장할 수 있도록 준비하는 ETL 프로세스의 최종 단계를 관리합니다.

```java
public interface DocumentWriter extends Consumer<List<Document>> {

    default void write(List<Document> documents) {
		accept(documents);
	}
}
```

### ETL 클래스 다이어그램 {#etl-class-diagram}

다음 클래스 다이어그램은 ETL 인터페이스와 구현체를 보여줍니다.

![etl class diagram](/spring-ai/etl-class-diagram.jpg)

## 이 섹션의 내용 {#_in_this_section}

- [Transformers](./transformers.md)
- [Writers](./writers.md)