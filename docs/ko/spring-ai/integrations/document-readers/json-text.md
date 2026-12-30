# JSON 및 텍스트 문서 리더 (JSON and Text Document Readers)

## JSON {#_json}

`JsonReader`는 JSON 문서를 처리하여 `Document` 객체 목록으로 변환합니다.

### 예제 {#_example}

```java
@Component
class MyJsonReader {

	private final Resource resource;

    MyJsonReader(@Value("classpath:bikes.json") Resource resource) {
        this.resource = resource;
    }

	List<Document> loadJsonAsDocuments() {
        JsonReader jsonReader = new JsonReader(this.resource, "description", "content");
        return jsonReader.get();
	}
}
```

### 생성자 옵션 {#_constructor_options}

`JsonReader`는 다음과 같은 몇 가지 생성자 옵션을 제공합니다:

1. `JsonReader(Resource resource)`
2. `JsonReader(Resource resource, String… jsonKeysToUse)`
3. `JsonReader(Resource resource, JsonMetadataGenerator jsonMetadataGenerator, String… jsonKeysToUse)`

### 파라미터 {#_parameters}

- `resource`: JSON 파일을 가리키는 스프링 `Resource` 객체입니다.
- `jsonKeysToUse`: 결과 `Document` 객체의 텍스트 콘텐츠로 사용해야 하는 JSON의 키 배열입니다.
- `jsonMetadataGenerator`: 각 `Document`의 메타데이터를 생성하기 위한 선택적 `JsonMetadataGenerator`입니다.

### 동작 방식 {#_behavior}

`JsonReader`는 다음과 같이 JSON 콘텐츠를 처리합니다:

- JSON 배열과 단일 JSON 객체를 모두 처리할 수 있습니다.
- 각 JSON 객체(배열 내부 객체 또는 단일 객체)에 대해 다음을 수행합니다:

  - 객체에 포함된 `jsonKeysToUse`의 각 키에 대해 `key: value` 라인을 콘텐츠에 추가합니다.
  - 키를 지정하지 않았거나 객체에 해당 키가 전혀 포함되어 있지 않은 경우, 콘텐츠는 `{id=1, brand=Trek, description=…}`과 같이 Java `Map` 문자열로 렌더링된 전체 객체가 됩니다.
  - 제공된 `JsonMetadataGenerator`를 사용하여 메타데이터를 생성합니다(제공되지 않은 경우 빈 메타데이터 생성).
  - 추출된 콘텐츠와 메타데이터로 `Document` 객체를 생성합니다.

### JSON Pointer 사용하기 {#_using_json_pointers}

이제 `JsonReader`는 JSON Pointer를 사용하여 JSON 문서의 특정 부분을 조회하는 기능을 지원합니다.
이 기능을 사용하면 복잡한 JSON 구조에서 중첩된 데이터를 쉽게 추출할 수 있습니다.

#### `get(String pointer)` 메서드 {#_the_getstring_pointer_method}

```java
public List<Document> get(String pointer)
```

이 메서드를 사용하면 JSON Pointer를 사용하여 JSON 문서의 특정 부분을 가져올 수 있습니다.

##### 파라미터 {#_parameters_2}

- `pointer`: JSON 구조 내에서 원하는 요소를 찾기 위한 JSON Pointer 문자열(RFC 6901에 정의됨)입니다.

##### 반환값 {#_return_value}

- 포인터로 위치를 지정한 JSON 요소로부터 파싱된 문서들을 포함하는 `List<Document>`를 반환합니다.

##### 동작 방식 {#_behavior_2}

- 이 메서드는 제공된 JSON Pointer를 사용하여 JSON 구조 내의 특정 위치로 이동합니다.
- 포인터가 유효하고 기존 요소를 가리키는 경우:

  - JSON 객체의 경우: 단일 Document를 포함하는 목록을 반환합니다.
  - JSON 배열의 경우: 배열의 각 요소에 대해 하나씩 매핑된 Document 목록을 반환합니다.

- 포인터가 유효하지 않거나 존재하지 않는 요소를 가리키는 경우 `IllegalArgumentException`을 던집니다.

##### 예제 {#_example_2}

```java
JsonReader jsonReader = new JsonReader(resource, "description");
List<Document> documents = this.jsonReader.get("/store/books/0");
```

### JSON 구조 예시 {#_example_json_structure}

```json
[
  {
    "id": 1,
    "brand": "Trek",
    "description": "A high-performance mountain bike for trail riding."
  },
  {
    "id": 2,
    "brand": "Cannondale",
    "description": "An aerodynamic road bike for racing enthusiasts."
  }
]
```

이 예제에서 `JsonReader`가 `jsonKeysToUse`로 `"description"`을 사용하도록 구성된 경우, 배열의 각 자전거당 하나의 `Document`를 생성합니다.
첫 번째 문서의 콘텐츠는 `description: A high-performance mountain bike for trail riding.`이며 줄 바꿈 구분자가 뒤따릅니다.

### 참고 사항 {#_notes}

- `JsonReader`는 JSON 파싱에 Jackson을 사용합니다.
- 문서를 생성하기 전에 전체 JSON 리소스를 메모리로 읽어 들입니다.
- `jsonKeysToUse`에 여러 키를 지정하면, 콘텐츠에는 `jsonKeysToUse` 순서대로 키당 하나의 `key: value` 라인이 포함됩니다.
- 이 리더는 유연하며 `jsonKeysToUse`와 `JsonMetadataGenerator`를 커스터마이징하여 다양한 JSON 구조에 맞게 조정할 수 있습니다.

## 텍스트 {#_text}

`TextReader`는 일반 텍스트(plain text) 문서를 처리하여 `Document` 객체 목록으로 변환합니다.

### 예제 {#_example_3}

```java
@Component
class MyTextReader {

    private final Resource resource;

    MyTextReader(@Value("classpath:text-source.txt") Resource resource) {
        this.resource = resource;
    }

	List<Document> loadText() {
		TextReader textReader = new TextReader(this.resource);
		textReader.getCustomMetadata().put("filename", "text-source.txt");

		return textReader.read();
    }
}
```

### 생성자 옵션 {#_constructor_options_2}

`TextReader`는 두 가지 생성자 옵션을 제공합니다:

1. `TextReader(String resourceUrl)`
2. `TextReader(Resource resource)`

### 파라미터 {#_parameters_3}

- `resourceUrl`: 읽어올 리소스의 URL을 나타내는 문자열입니다.
- `resource`: 텍스트 파일을 가리키는 스프링 `Resource` 객체입니다.

### 설정 {#_configuration}

- `setCharset(Charset charset)`: 텍스트 파일을 읽는 데 사용할 문자 집합을 설정합니다. 기본값은 UTF-8입니다.
- `getCustomMetadata()`: 문서에 커스텀 메타데이터를 추가할 수 있는 변경 가능한(mutable) 맵을 반환합니다.

### 동작 방식 {#_behavior_3}

`TextReader`는 다음과 같이 텍스트 콘텐츠를 처리합니다:

- 텍스트 파일의 전체 내용을 단일 `Document` 객체로 읽어 들입니다.
- 파일의 내용이 해당 `Document`의 콘텐츠가 됩니다.
- 메타데이터가 `Document`에 자동으로 추가됩니다:

  - `charset`: 파일을 읽는 데 사용된 문자 집합 (기본값: "UTF-8").
  - `source`: 소스 텍스트 파일의 파일명.

- `getCustomMetadata()`를 통해 추가된 모든 커스텀 메타데이터가 `Document`에 포함됩니다.

### 참고 사항 {#_notes_2}

- `TextReader`는 전체 파일 내용을 메모리로 읽어 들이므로 매우 큰 파일에는 적합하지 않을 수 있습니다.
- 텍스트를 더 작은 청크로 분할해야 하는 경우 문서를 읽은 후 `TokenTextSplitter`와 같은 텍스트 스플리터(text splitter)를 사용할 수 있습니다:

```java
List<Document> documents = textReader.get();
List<Document> splitDocuments = TokenTextSplitter.builder().build().apply(this.documents);
```

- 이 리더는 스프링의 `Resource` 추상화를 사용하므로 다양한 소스(클래스패스, 파일 시스템, URL 등)에서 읽을 수 있습니다.
- `getCustomMetadata()` 메서드를 사용하여 리더가 생성한 모든 문서에 커스텀 메타데이터를 추가할 수 있습니다.